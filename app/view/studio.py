"""The photograph beside the model: Blender (4.5) keeps running and takes a picture whenever the viewer asks.

The one file here that is not Blood, because Blender is told what to do in Python alone. It reads the model as pkg/show writes it.
    blender --background --factory-startup --python app/view/studio.py -- FOLDER DESIGN
FOLDER/render.ask says what to take, FOLDER/render.jpg is the picture and FOLDER/render.done says which one it is.
"""
import json, os, random, struct, sys, time
from math import cos, pi, radians, sin, tau
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector

FOLDER, DESIGN = Path(sys.argv[-2]), sys.argv[-1]
PARENT = os.getppid()
MM = .001
LIBRARY = FOLDER.parent / 'view-room'  # what scripts/get-view-room.sh fetched
LENS = 32  # degrees from top to bottom, as in the page
GLOW = 1.8  # watts of the lamp
# Samples of a picture taken while the view turns, which is half as large, of the first one after that and of the last.
QUICK, DRAFT, FINE = 4, 4, 32


# ---- materials
class Mat:
    """A material built from nodes. A value is a number, a colour or the output of another node."""
    def __init__(self, name, colour, rough=.5, metal=0):
        self.m = bpy.data.materials.new(name); self.m.use_nodes = True
        self.t = self.m.node_tree; self.p = self.t.nodes['Principled BSDF']; self.out = self.t.nodes['Material Output']
        self.put(self.p, 'Base Color', colour); self.put(self.p, 'Roughness', rough); self.put(self.p, 'Metallic', metal)
        self.xyz = self.node('TexCoord').outputs['Object']

    def node(self, kind, **settings):
        n = self.t.nodes.new('ShaderNode' + kind)
        for k, v in settings.items(): setattr(n, k, v)
        return n

    def put(self, n, key, x):
        slot = n.inputs[key]
        if isinstance(x, bpy.types.NodeSocket): self.t.links.new(x, slot)
        else: slot.default_value = (*x, 1) if slot.type == 'RGBA' and len(x) == 3 else x
        return n

    def with_(self, n, *values):
        for i, v in enumerate(values): self.put(n, i, v)
        return n.outputs[0]

    def sum(self, op, a, b): return self.with_(self.node('Math', operation=op), a, b)
    def along(self, way): return self.with_(self.node('VectorMath', operation='MULTIPLY'), self.xyz, way)
    def span(self, x, a, b, c=0., d=1.): return self.with_(self.node('MapRange', clamp=True), x, a, b, c, d)
    def blend(self, a, b, f): return self.with_(self.node('MixShader'), f, a, b)

    def noise(self, scale, detail=3, at=None, twist=0.):
        n = self.node('TexNoise')
        for k, v in (('Vector', at or self.xyz), ('Scale', scale), ('Detail', detail), ('Distortion', twist)): self.put(n, k, v)
        return n.outputs[0]

    def ramp(self, x, stops):
        n = self.node('ValToRGB'); self.put(n, 0, x); e = n.color_ramp.elements; e.remove(e[1])
        for i, (at, colour) in enumerate(stops):
            s = e.new(at) if i else e[0]; s.position = at; s.color = (*colour, 1)
        return n.outputs[0]

    def bump(self, x, depth, strength, under=None):
        n = self.node('Bump'); self.put(n, 'Height', x); self.put(n, 'Distance', depth); self.put(n, 'Strength', strength)
        if under: self.put(n, 'Normal', under)
        return n.outputs[0]


def brass(name, turned):
    g = Mat(name, (.55, .33, .11), .3, 1)
    near = g.put(g.node('AmbientOcclusion', samples=4), 'Distance', .006).outputs['AO']
    bloom, tarnish = g.noise(56, 6, twist=.24), g.noise(355, 4)
    hair = g.noise(8000, 1.4, g.along((.014, .014, 1) if turned else (1, .024, 1)))
    wear = g.sum('ADD', g.sum('ADD', g.sum('MULTIPLY', bloom, .395), g.sum('MULTIPLY', tarnish, .257)), .225 if turned else .17)
    wear = g.sum('SUBTRACT', wear, g.sum('MULTIPLY', g.sum('SUBTRACT', 1, near), .6))
    g.put(g.p, 'Base Color', g.ramp(wear, [(.12, (.044, .024, .013)), (.275, (.156, .086, .038)), (.34, (.31, .181, .077)), (.462, (.542, .372, .19)), (.56, (.758, .566, .302)), (.78, (.92, .747, .444))]))
    g.put(g.p, 'Metallic', g.span(wear, .1, .37, .32, .99))
    g.put(g.p, 'Roughness', g.sum('ADD', g.span(wear, .22, .68, .44, .13 if turned else .19), g.span(hair, .23, .72, -.08, .08)))
    g.put(g.p, 'Normal', g.bump(hair, .000016, .42, g.bump(tarnish, .00003, .3, g.bump(g.noise(147, 3, twist=.19), .0002, .6))))
    return g.m


def glass():
    """Polished outside, milky within: about half of the light goes through, scattered."""
    g = Mat('Opal glass', (.62, .6, .56), .4)
    drawn = g.noise(43, 4, g.along((1, 1, .76)), .12)
    normal = g.bump(g.noise(390, 2), .000037, .4, g.bump(drawn, .0004, .6))
    milk = g.node('BsdfTranslucent'); g.put(milk, 'Color', (.995, .966, .923))
    g.put(g.p, 'Roughness', .06); g.put(g.p, 'IOR', 1.53); g.put(g.p, 'Normal', normal)
    deep = g.node('BsdfRefraction'); g.put(deep, 'Roughness', .6); g.put(deep, 'IOR', 1.15); g.put(deep, 'Color', (1, .93, .84))
    g.put(g.out, 0, g.blend(g.blend(g.p.outputs[0], milk.outputs[0], .55), deep.outputs[0], .3))
    return g.m


def lit():
    g = Mat('Lamp', (.74, .72, .65), .35)
    g.put(g.p, 'Emission Color', (1, .5, .19)); g.put(g.p, 'Emission Strength', 130.)
    return g.m


def paint(name, colour, rough, brushed):
    g = Mat(name, colour, rough)
    cloud, sand = g.noise(7.8, 6, g.along((1.25, 1, .68)), .19), g.noise(1050, 3)
    g.put(g.p, 'Base Color', g.ramp(cloud, [(at, tuple(c * k for c in colour)) for at, k in ((.21, .68), (.51, .96), (.75, 1.31))]))
    fine = g.noise(1800, 3, g.along((1, 1, .026))) if brushed else g.noise(151, 5, twist=.25)
    g.put(g.p, 'Normal', g.bump(sand, .0002, .5, g.bump(fine, .0001 if brushed else .0004, .7)))
    return g.m


FINISHES = {
    'satin': lambda: brass('Brass, drawn', False), 'brass': lambda: brass('Brass, turned', True), 'glass': glass, 'lamp': lit,
    'white': lambda: Mat('Porcelain', (.79, .75, .66), .2).m, 'steel': lambda: Mat('Steel', (.56, .57, .58), .28, 1).m, 'rubber': lambda: Mat('Rubber', (.02, .02, .02), .6).m,
}
made = {}


def finish_of(part):
    key = part['finish'] if part['finish'] in FINISHES else str(part['colour'])
    if key not in made: made[key] = FINISHES[key]() if key in FINISHES else Mat(key, [c ** 2.2 for c in part['colour']], .4).m
    return made[key]


# ---- the room. Like the model it has the wall at y = 0 and looks along +y.
def thing(name, data, *materials):
    o = bpy.data.objects.new(name, data); bpy.context.scene.collection.objects.link(o)
    for m in materials: data.materials.append(m)
    return o


def mesh(name, points, faces):
    m = bpy.data.meshes.new(name); m.from_pydata(points, [], faces); m.update()
    return m


def slab(name, at, size, material, round_=0):
    x, y, z = (s / 2 for s in size)
    o = thing(name, mesh(name, [(i * x, j * y, k * z) for k in (-1, 1) for j in (-1, 1) for i in (-1, 1)], [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (1, 3, 7, 5), (3, 2, 6, 7), (2, 0, 4, 6)]), material)
    o.location = at
    if round_: b = o.modifiers.new('Round', 'BEVEL'); b.width = round_; b.segments = 3
    return o


def moulding(name, x, z, wide, high, material):
    """A panel's frame: how far out from the panel's edge, and how far from the wall."""
    cut = [(0, 0), (0, .002), (.002, .0033), (.0042, .0024), (.0048, .00525), (.007, .00525), (.0083, .0076), (.011, .01035), (.0135, .0109), (.0144, .0129),
           (.0162, .0129), (.0176, .01085), (.0195, .01096), (.0218, .01335), (.0224, .0159), (.026, .0165), (.0268, .0148), (.028, .0138), (.029, .0138), (.029, 0)]
    points = [(x + i * (wide / 2 + out), up, z + k * (high / 2 + out)) for out, up in cut for i, k in ((1, -1), (-1, -1), (-1, 1), (1, 1))]
    thing(name, mesh(name, points, [(4 * n + j, 4 * n + (j + 1) % 4, 4 * n + 4 + (j + 1) % 4, 4 * n + 4 + j) for n in range(len(cut) - 1) for j in range(4)]), material)


def facing(o, target): o.rotation_euler = (Vector(target) - o.location).to_track_quat('-Z', 'Y').to_euler()


def light(kind, at, target, energy, colour, size=(0, 0)):
    d = bpy.data.lights.new(kind, kind); d.energy = energy; d.color = colour
    if kind == 'AREA': d.shape = 'RECTANGLE'; d.size, d.size_y = size
    else: d.angle = radians(4)
    o = thing(kind, d); o.location = at; facing(o, target)
    return o


def leaves(towards, material):
    """Boughs outside the window. Only their shadow is seen."""
    r = random.Random(3940); points, faces = [], []
    for middle in [(-.62, .5), (.5, -.05), (-.4, -.42), (.7, .55), (-.1, .8)]:
        for _ in range(150):
            p = Vector((middle[0] + r.gauss(0, .16), 0, middle[1] + r.gauss(0, .14))) + towards * r.uniform(1.9, 2.3)
            a = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized(); b = a.orthogonal().normalized() * .3
            long, n = r.uniform(.05, .12), len(points)
            points += [p, p + (a * .4 + b) * long, p + a * long, p + (a * .4 - b) * long]; faces.append((n, n + 1, n + 2, n + 3))
    o = thing('Leaves', mesh('Leaves', points, faces), material)
    o.visible_camera = o.visible_glossy = o.visible_transmission = False


# ---- what stands in it, from the library. Metres, and the front of a thing looks along +y.
FLOOR, TOP = -1.44, -.491  # the console's top is .949 above the floor


def photo(name, dull=None, tint=None):
    """A material from photographs, laid out by a mesh's own UVs in metres."""
    g = Mat(name, (.5, .5, .5)); wide = {'green_rough_planks': 1.5, 'wood_floor_worn': 2.}.get(name, .284); uv = g.node('TexCoord').outputs['UV']
    at = g.with_(g.node('VectorMath', operation='SCALE'), uv); at.node.inputs['Scale'].default_value = 1 / wide
    def picture(kind, colour=False):
        file = next((LIBRARY / name / 'textures').glob(f'{name}_{kind}_2k.jpg'), None)
        if not file: return None
        n = g.node('TexImage', image=bpy.data.images.load(str(file.absolute()))); n.image.colorspace_settings.name = 'sRGB' if colour else 'Non-Color'
        g.put(n, 'Vector', at); return n.outputs[0]
    colour = picture('diff', True)
    for how, by in (('DARKEN', dull), ('MULTIPLY', tint)):
        if by: n = g.node('MixRGB', blend_type=how); g.put(n, 0, .93); g.put(n, 1, colour); g.put(n, 2, by); colour = n.outputs[0]
    g.put(g.p, 'Base Color', colour); arm = picture('arm')
    if arm: n = g.node('SeparateColor'); g.put(n, 0, arm); g.put(g.p, 'Roughness', n.outputs[1])
    else: g.put(g.p, 'Roughness', picture('rough'))
    n = g.node('NormalMap'); g.put(n, 'Color', picture('nor_gl')); g.put(g.p, 'Normal', n.outputs[0])
    return g.m


def flat(name, corners, uvs, material):
    m = mesh(name, corners, [(0, 1, 2, 3)]); layer = m.uv_layers.new()
    for k, at in enumerate(uvs): layer.data[k].uv = at
    return thing(name, m, material)


def fetch(name):
    """The pieces of one item, each by the end of its name."""
    first = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=str((LIBRARY / name / f'{name}_2k.gltf').absolute()))
    found = sorted(set(bpy.data.objects) - first, key=lambda o: o.name); bpy.context.view_layer.update()
    for o in found:
        o['at'] = [x for row in o.matrix_world for x in row]
        for m in o.data.materials:
            # Leaves are cut out, not blended: that is quicker, and they hide each other rightly.
            m.surface_render_method = 'DITHERED'
            if m.get('seen'): continue
            m['seen'] = True; t = m.node_tree; p, out = t.nodes['Principled BSDF'], t.nodes['Material Output']; colour = p.inputs['Base Color'].links[0].from_node
            mask = LIBRARY / name / 'textures' / f'{name}_mask_2k.png'
            if mask.exists():
                # The masks of the leaves come apart from the model. Light goes through a leaf.
                n = t.nodes.new('ShaderNodeTexImage'); n.image = bpy.data.images.load(str(mask.absolute())); n.image.colorspace_settings.name = 'Non-Color'
                t.links.new(n.outputs[0], p.inputs['Alpha']); p.inputs['Specular IOR Level'].default_value = .3
            if 'flame' in m.name:
                # What is dark in the picture of a flame is air.
                glow, air, both, bright = (t.nodes.new('ShaderNode' + k) for k in ('Emission', 'BsdfTransparent', 'MixShader', 'MapRange'))
                glow.inputs[1].default_value = 9; bright.inputs[2].default_value = .25; t.links.new(colour.outputs[0], glow.inputs[0]); t.links.new(colour.outputs[0], bright.inputs[0])
                for a, b in ((bright, 0), (air, 1), (glow, 2)): t.links.new(a.outputs[0], both.inputs[b])
                t.links.new(both.outputs[0], out.inputs[0])
    return found


def put(o, at, turn=0., lean=(0, 0), size=1., foot=None, again=False):
    """Stands a piece at a place. `foot` is the point of it that comes there, `lean` tips it over, in degrees."""
    kept = o['at']; own = Matrix([kept[k * 4:k * 4 + 4] for k in range(4)])
    if again: o = o.copy(); bpy.context.scene.collection.objects.link(o)
    o.matrix_world = Matrix.Translation(at) @ Matrix.Rotation(radians(lean[0]), 4, 'X') @ Matrix.Rotation(radians(lean[1]), 4, 'Y') @ Matrix.Rotation(radians(turn), 4, 'Z') @ Matrix.Scale(size, 4) @ Matrix.Translation(-Vector(foot or (0, 0, 0))) @ own
    return o


def foot_of(o):
    kept = o['at']; own = Matrix([kept[k * 4:k * 4 + 4] for k in range(4)]); c = [own @ Vector(b) for b in o.bound_box]
    return Vector([(min(p[i] for p in c) + max(p[i] for p in c)) / 2 for i in (0, 1)] + [min(p.z for p in c)])


def cloth(name, material, size, at, turn, over, held=0., step=.011):
    """Lets a cloth fall on what it lies over, once. Things that stand on it hold its first `held` metres. The folds are kept beside the library."""
    nx, ny = (round(q / step) for q in size); kept = LIBRARY / f'{name}.npy'
    grid = [((i / nx - .5) * size[0], (j / ny - .5) * size[1], 0) for j in range(ny + 1) for i in range(nx + 1)]
    faces = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)]
    o = thing(name, mesh(name, grid, faces), material); m = o.data; layer = m.uv_layers.new()
    for l in m.loops: layer.data[l.index].uv = grid[l.vertex_index][:2]
    if not kept.exists():
        o.matrix_world = Matrix.Translation(at) @ Matrix.Rotation(radians(turn), 4, 'Z'); s = bpy.context.scene
        for b in over: b.modifiers.new('Hit', 'COLLISION'); b.collision.thickness_outer = .004; b.collision.cloth_friction = 25
        c = o.modifiers.new('Cloth', 'CLOTH'); c.settings.quality = 8; c.settings.mass = .25; c.settings.tension_stiffness = c.settings.compression_stiffness = 25
        c.settings.bending_stiffness = .12; c.settings.air_damping = 2; c.collision_settings.use_self_collision = True; c.collision_settings.distance_min = .003; c.collision_settings.self_distance_min = .003
        c.point_cache.frame_end = 110
        if held: o.vertex_groups.new(name='Held').add([k for k, q in enumerate(grid) if q[1] < held - size[1] / 2], 1, 'REPLACE'); c.settings.vertex_group_mass = 'Held'
        for k in range(1, 111): s.frame_set(k)
        done = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); np.save(kept, np.array([done.matrix_world @ v.co for v in done.data.vertices], 'f4'))
        o.modifiers.clear(); s.frame_set(1)
        for b in over: b.modifiers.clear()
        o.matrix_world = Matrix()
    m.vertices.foreach_set('co', np.load(kept).ravel()); m.polygons.foreach_set('use_smooth', np.ones(len(m.polygons), bool)); m.update()
    return o


def fewer(o, part):
    """Every picture sends all faces to the graphics card again, so there are no more of them than one sees."""
    q = o.modifiers.new('Fewer', 'DECIMATE'); q.ratio = part; m = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data = m


def flame(at):
    d = bpy.data.lights.new('Flame', 'POINT'); d.energy = .55; d.color = (1, .46, .16); d.shadow_soft_size = .012; thing('Flame', d).location = at


def furnished():
    """A country house: boards in green, dark carved wood, brass and branches that are too big for their vase."""
    r = random.Random(7); green = photo('green_rough_planks', (.062, .078, .036), (.95, .86, .7))
    flat('Boards', [(-6, 0, FLOOR), (6, 0, FLOOR), (6, 0, 3), (-6, 0, 3)], [(FLOOR, .1), (FLOOR, 12.1), (3, 12.1), (3, .1)], green)
    flat('Floor', [(-6, 0, FLOOR), (-6, 9, FLOOR), (6, 9, FLOOR), (6, 0, FLOOR)], [(0, 0), (0, 9), (12, 9), (12, 0)], photo('wood_floor_worn', None, (.62, .5, .4)))
    slab('Skirting', (0, .012, FLOOR + .085), (12, .024, .17), paint('Skirting', (.034, .04, .018), .4, True), .004)
    console, = fetch('ClassicConsole_01'); put(console, (0, .36, FLOOR), 180)
    chair, = fetch('painted_wooden_chair_02'); put(chair, (-1.2, .52, FLOOR), 155)
    cloth('red cloth', photo('quatrefoil_jacquard_fabric', None, (.3, .22, .26)), (.56, .98), (-.36, .59, TOP + .005), -5, [console], .3)
    cloth('checked cloth', photo('gingham_check'), (.62, .72), (-1.2, .56, FLOOR + .62), 20, [chair])
    # On the console, from the right as one stands before it (-x) to the left.
    vase, = fetch('antique_ceramic_vase_01'); here = Vector((.52, .27, TOP)); put(vase, here, 40)
    shrubs = {o.name.split('_')[2]: o for o in fetch('searsia_lucida')}
    for k in range(14):
        way = k * 137.5 + r.uniform(-15, 15); out = 10 + 4.6 * k if k else 4
        tip = (-out * sin(radians(way)) * .8 - 8, out * cos(radians(way)))
        if tip[1] < -22: tip = (tip[0] - 14, -tip[1] * .6)  # not before the lamp
        o = shrubs['fg'[k % 2]]; put(o, here + Vector((0, 0, .33)), way, tip, r.uniform(.85, 1.2), foot_of(o), True)
    for o in shrubs.values(): bpy.data.objects.remove(o)
    for k, o in enumerate(fetch('periwinkle_plant')[:4]): put(o, here + Vector((0, 0, .36)), k * 95, (-34 + 7 * k, 40 - 27 * k), 1.05, foot_of(o))
    candles = fetch('brass_candleholders'); one, three, five = candles; bpy.data.objects.remove(five)
    put(three, (-.38, .2, TOP + .008), -14, foot=foot_of(three)); put(one, (-.17, .3, TOP + .008), 0, foot=foot_of(one))
    books = fetch('book_encyclopedia_set_01'); up = TOP
    for k, turn in ((0, 96), (12, 83), (15, 101)):
        o = books[k]; f = foot_of(o); thick = o.dimensions.x; flatly = Matrix.Rotation(pi / 2, 4, 'Y')
        put(o, (0, 0, 0), foot=f + Vector((0, 0, .118))); o.matrix_world = Matrix.Translation((.14, .33, up + thick / 2 + .001)) @ Matrix.Rotation(radians(turn), 4, 'Z') @ flatly @ o.matrix_world; up += thick + .001; books[k] = None
    for o in books:
        if o: bpy.data.objects.remove(o)
    shell, = fetch('lambis_shell'); put(shell, (.14, .33, up), 30, size=1.15)
    fruit, = fetch('food_pomegranate_01'); put(fruit, (-.2, .46, TOP + .008), 20, foot=foot_of(fruit), size=.9)
    for o in fetch('food_pears_asian_01'): put(o, (-.4, .43, TOP + .042), 50)
    ewer, = fetch('brass_vase_02'); put(ewer, (-.585, .2, TOP + .008), 120, size=.8)
    branches = fetch('dry_branches_medium_01'); f = foot_of(branches[0]); put(branches[0], (-.93, .17, FLOOR + .64), 0, (84, 0), foot=f + Vector((0, 0, .17)))
    for o in branches[1:]: bpy.data.objects.remove(o)
    frame, canvas = fetch('fancy_picture_frame_02'); fewer(frame, .35)
    for o in (frame, canvas): put(o, (-.62, .002, .42), 180)
    mirror, = fetch('ornate_mirror_01'); put(mirror, (.62, .002, .52), 180); mirror.name = 'Mirror'
    bpy.context.view_layer.update()
    for o in (one, three):
        # The wicks: the highest points of each candle's flame.
        tops = [o.matrix_world @ o.data.vertices[v].co for f in o.data.polygons if 'flame' in o.data.materials[f.material_index].name for v in f.vertices]
        while tops:
            top = max(tops, key=lambda q: q.z); flame(top - Vector((0, 0, .014))); tops = [q for q in tops if (q - top).xy.length > .03]


def room():
    """Everything hangs on one empty thing, so that the wall can step back."""
    first = set(bpy.data.objects)
    trim = paint('Trim', (.025, .049, .051), .38, True)
    if (LIBRARY / 'photo_studio_loft_hall').exists(): furnished()
    else:
        wall, ridge = paint('Wall', (.041, .071, .067), .69, False), paint('Ridges', (.035, .062, .062), .34, True)
        slab('Wall', (0, -.045, .12), (60, .09, 40), wall)
        moulding('Panel', 0, .3, .62, 1.3, ridge)
        for side in (-1, 1):
            slab('Stile', (side * .365, .006, .3), (.056, .012, 1.42), trim, .001); moulding('Panel', side * .76, .3, .68, 1.3, trim)
        slab('Rail', (0, .01, -.42), (60, .021, .07), trim, .002); slab('Cap', (0, .021, -.385), (60, .042, .013), ridge, .002)
    sun = Vector((-1, .7, .36))
    light('SUN', sun, (0, 0, 0), 6, (1, .68, .37))
    leaves(sun, trim)
    # Two tall windows of six panes, seen in what shines.
    for side, energy, colour in ((-1, 26, (.6, .8, 1)), (1, 34, (.73, .87, 1))):
        at = Vector((side * 1.7, 1.1, .3)); way = (Vector((0, .2, .2)) - at).normalized(); right = way.cross(Vector((0, 0, 1))).normalized(); up = right.cross(way)
        for i in (-.375, .375):
            for k in (-.66, 0, .66): pane = at + right * i + up * k; light('AREA', pane, pane + way, energy / 6, colour, (.71, .62))
    if 'Mirror' in bpy.data.objects:
        # The panes are lights without a window round them: a mirror is not to show that.
        blind = bpy.data.collections.new('Blind'); blind.objects.link(bpy.data.objects['Mirror']); blind.collection_objects[0].light_linking.link_state = 'EXCLUDE'
        for o in bpy.data.objects:
            if o.type == 'LIGHT' and o.data.type == 'AREA': o.light_linking.receiver_collection = blind
    world = bpy.context.scene.world = bpy.data.worlds.new('Sky'); world.use_nodes = True
    sky = world.node_tree.nodes['Background']; sky.inputs[0].default_value = (.45, .62, .8, 1); sky.inputs[1].default_value = .55
    file = LIBRARY / 'photo_studio_loft_hall' / 'photo_studio_loft_hall.hdr'
    if file.exists():
        n = world.node_tree.nodes.new('ShaderNodeTexEnvironment'); n.image = bpy.data.images.load(str(file.absolute())); world.node_tree.links.new(n.outputs[0], sky.inputs[0]); sky.inputs[1].default_value = .4
    hook = thing('Room', None)
    for o in set(bpy.data.objects) - first - {hook}: o.parent = hook


# ---- the model
lamps = {}  # name -> the lights in a part that shines
shown = {}  # name -> (mark, object)
low = {}  # name -> how near to the wall it comes
read_at = None


def read():
    """Takes in what changed since the last time."""
    global read_at
    file = FOLDER / f'{DESIGN}.model'; stamp = file.stat().st_mtime_ns
    if stamp == read_at: return
    data = file.read_bytes(); long, = struct.unpack_from('<I', data); heading = json.loads(data[4:4 + long]); parts = heading['parts']
    at, where = 4 + long, {}
    for key, size in (('corners', 16), ('tris', 12), ('lines', 24)):
        for p in parts: where[p['name'], key] = at; at += p[key] * size
    if at != len(data): raise ValueError('the model is cut short')
    for name in set(shown) - {p['name'] for p in parts}: bpy.data.meshes.remove(shown.pop(name)[1].data)
    for p in parts:
        name = p['name']
        if name in shown and shown[name][0] == p['mark']: continue
        corners = np.frombuffer(data, '<f4', p['corners'] * 4, where[name, 'corners']).reshape(-1, 4)[:, :3] * MM
        if heading.get('y_up'): corners = corners[:, (0, 2, 1)] * (-1, 1, 1)
        tris = np.frombuffer(data, '<u4', p['tris'] * 3, where[name, 'tris']).astype('i4')
        m = bpy.data.meshes.new(name); m.vertices.add(p['corners']); m.vertices.foreach_set('co', corners.astype('f4').ravel())
        m.loops.add(len(tris)); m.loops.foreach_set('vertex_index', tris); m.polygons.add(p['tris'])
        m.polygons.foreach_set('loop_start', np.arange(0, len(tris), 3, 'i4')); m.polygons.foreach_set('use_smooth', np.ones(p['tris'], bool)); m.update(calc_edges=True)
        if name in shown:
            o = shown[name][1]; old = o.data; o.data = m; m.materials.append(finish_of(p)); bpy.data.meshes.remove(old)
        else: o = thing(name, m, finish_of(p))
        shown[name] = (p['mark'], o); low[name] = float(corners[:, 1].min())
        if p['finish'] == 'lamp':
            # Eevee lets no light come from what glows, so three small lights stand in the bulb. The glass is no obstacle to them.
            for d in lamps.pop(name, []): bpy.data.objects.remove(d)
            a, b = corners.min(0), corners.max(0); lamps[name] = []; o.visible_shadow = False
            for k in (.34, .48, .62):
                d = bpy.data.lights.new('Glow', 'POINT'); d.energy = GLOW / 3; d.color = (1, .5, .19); d.shadow_soft_size = .014; d.use_shadow = False
                g = thing('Glow', d); g.parent = o; g.location = [float(x) for x in ((a + b) / 2)[:2]] + [float(a[2] + (b[2] - a[2]) * k)]; lamps[name].append(g)
    read_at = stamp


def aim(ask):
    s, cam = bpy.context.scene, ask['cam']
    wide, high = (min(4096, max(16, int(ask[k]))) for k in ('wide', 'high'))
    s.render.resolution_x, s.render.resolution_y = wide, high
    lens = s.camera.data; lens.sensor_fit = 'VERTICAL'; lens.angle = radians(LENS); lens.clip_start = .004; lens.clip_end = 60
    c = cos(cam['tilt']); back = Vector((c * sin(-cam['turn']), c * cos(cam['turn']), sin(cam['tilt']))); right = Vector((0, 0, 1)).cross(back).normalized()
    s.camera.matrix_world = Matrix.Translation((Vector(cam['focus']) + back * cam['far']) * MM) @ Matrix((right, back.cross(right), back)).transposed().to_4x4()
    for name, (_, o) in shown.items(): o.location = Vector(ask['shifts'].get(name, (0, 0, 0))) * MM; o.hide_render = name in ask['hidden']
    for name, glows in lamps.items():
        for g in glows: g.hide_render = name not in shown or name in ask['hidden']
    # Parts that are taken off to the back stay in sight: the wall steps back behind them.
    bpy.data.objects['Room'].location.y = min([0] + [low[name] + o.location.y for name, (_, o) in shown.items() if not o.hide_render and o.location.y < 0])


def start():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'BLENDER_EEVEE_NEXT'; e = s.eevee
    e.use_raytracing = True; e.ray_tracing_options.resolution_scale = '1'; e.use_shadows = True; e.shadow_ray_count = 2; e.shadow_pool_size = '512'
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = -.15
    s.render.image_settings.file_format = 'JPEG'; s.render.image_settings.quality = 92
    s.camera = thing('Camera', bpy.data.cameras.new('Camera'))
    room()


def say(**words):
    new = FOLDER / 'render.done.new'; new.write_text(json.dumps(words)); os.replace(new, FOLDER / 'render.done')


def asked():
    try: return json.loads((FOLDER / 'render.ask').read_text())
    except (OSError, ValueError): return None


def main():
    # Its reports on every sample are for nobody.
    os.dup2(os.open(os.devnull, os.O_WRONLY), 1)
    start(); s = bpy.context.scene; done = None
    # Without the viewer there is nobody to take pictures for.
    while os.getppid() == PARENT:
        ask = asked()
        if not ask or ask.get('id') == done: time.sleep(.003); continue
        done, began = ask['id'], time.monotonic()
        try:
            for samples in (QUICK,) if ask.get('quick') else (DRAFT, FINE):
                read(); aim(ask); s.eevee.taa_render_samples = samples
                # The soft shadows of the panes and flames cost half of a quick picture and are hardly missed in it.
                for d in bpy.data.lights:
                    if d.type == 'AREA' or d.name.startswith('Flame'): d.use_shadow = not ask.get('quick')
                s.render.filepath = str((FOLDER / 'render.new.jpg').absolute()); bpy.ops.render.render(write_still=True)
                os.replace(FOLDER / 'render.new.jpg', FOLDER / 'render.jpg')
                say(id=done, fine=samples == FINE or bool(ask.get('quick')), ms=round((time.monotonic() - began) * 1000), trouble='')
                if (asked() or ask).get('id') != done: break
        except Exception as e: say(id=done, fine=True, ms=0, trouble=f'The photograph failed: {e}')


main()
