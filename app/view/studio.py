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


def wood(name, colour, way):
    """Oiled, with the grain along `way`."""
    g = Mat(name, colour, .42)
    long = [.05 if k == way else 1 for k in range(3)]
    ring, pore = g.noise(48, 7, g.along(long), .5), g.noise(620, 2, g.along([.03 if k == way else 1 for k in range(3)]))
    g.put(g.p, 'Base Color', g.ramp(g.sum('ADD', g.sum('MULTIPLY', ring, .8), g.sum('MULTIPLY', pore, .2)), [(at, tuple(c * k for c in colour)) for at, k in ((.3, .42), (.45, .85), (.55, 1.1), (.7, 1.7))]))
    g.put(g.p, 'Roughness', g.span(pore, .3, .7, .5, .33)); g.put(g.p, 'Normal', g.bump(pore, .0001, .5))
    return g.m


def leaf():
    """Waxy above, and the light comes through."""
    g = Mat('Leaf', (.03, .1, .028), .3)
    tint = g.ramp(g.noise(9, 3), [(.3, (.014, .058, .018)), (.55, (.034, .115, .03)), (.75, (.085, .19, .045))])
    g.put(g.p, 'Base Color', tint); through = g.node('BsdfTranslucent'); g.put(through, 'Color', (.16, .36, .05))
    g.put(g.p, 'Normal', g.bump(g.noise(70, 2), .0006, .35)); g.put(g.out, 0, g.blend(g.p.outputs[0], through.outputs[0], .22))
    return g.m


FINISHES = {
    'satin': lambda: brass('Brass, drawn', False), 'brass': lambda: brass('Brass, turned', True), 'glass': glass, 'lamp': lit,
    'white': lambda: Mat('Porcelain', (.79, .75, .66), .2).m, 'rubber': lambda: Mat('Rubber', (.02, .02, .02), .6).m,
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


def turned(name, at, outline, material, around=48):
    """A shape from the lathe: `outline` is (radius, height) from the bottom to the top."""
    points = [(q * cos(k * tau / around), q * sin(k * tau / around), z) for q, z in outline for k in range(around)]
    m = mesh(name, points, [(n * around + k, n * around + (k + 1) % around, (n + 1) * around + (k + 1) % around, (n + 1) * around + k) for n in range(len(outline) - 1) for k in range(around)])
    m.polygons.foreach_set('use_smooth', np.ones(len(m.polygons), bool)); m.set_sharp_from_angle(angle=radians(35))
    o = thing(name, m, material); o.location = at
    return o


TOP, FLOOR = -.47, -1.22  # the desk stands right under the rail


def desk():
    along, up = wood('Walnut', (.098, .052, .029), 0), wood('Walnut, upright', (.088, .046, .026), 2)
    slab('Desk top', (0, .335, TOP - .014), (1.36, .6, .028), along, .004)
    slab('Desk frame', (0, .335, TOP - .088), (1.22, .5, .12), along, .002)
    knob = brass('Brass, knobs', True)
    for side in (-1, 1):
        slab('Drawer', (side * .3, .589, TOP - .088), (.56, .012, .096), along, .002)
        o = turned('Knob', (side * .3, .595, TOP - .088), [(0, 0), (.006, 0), (.005, .01), (.011, .016), (.012, .021), (.008, .026), (0, .027)], knob, 32); o.rotation_euler.x = -pi / 2
        for y in (.095, .575):
            # A leg gets thinner towards the floor.
            a, b, high = .024, .014, TOP - .028
            thing('Leg', mesh('Leg', [(side * .605 + i * w, y + j * w, z) for w, z in ((b, FLOOR), (a, high)) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(3, 2, 1, 0), (4, 5, 6, 7), *((k, (k + 1) % 4, (k + 1) % 4 + 4, k + 4) for k in range(4))]), up)


def plant(at):
    """A rubber plant in a glazed pot: three stems, with leaves that go round them."""
    r = random.Random(12); pot = Mat('Glaze', (.62, .57, .48), .28)
    pot.put(pot.p, 'Base Color', pot.ramp(pot.noise(60, 4), [(.3, (.42, .37, .29)), (.55, (.66, .61, .52)), (.8, (.74, .7, .62))]))
    turned('Pot', at, [(0, 0), (.058, 0), (.063, .004), (.074, .05), (.083, .11), (.088, .15), (.092, .152), (.0925, .163), (.088, .166), (.081, .164), (.079, .14), (0, .14)], pot.m)
    turned('Soil', at + Vector((0, 0, .001)), [(.0805, .147), (.05, .152), (0, .154)], Mat('Soil', (.022, .014, .009), .95).m)
    points, faces, stem, tubes = [], [], [], []
    for s in range(3):
        turn = s * tau / 3 + .5; foot = at + Vector((.022 * cos(turn), .022 * sin(turn), .148)); lean = Vector((cos(turn), sin(turn), 0)) * (.09 + .03 * s); high = (.36, .3, .24)[s]
        line = lambda t: foot + lean * t * t + Vector((0, 0, high * t))
        first = len(stem)
        for k in range(9): stem += [line(k / 8) + Vector((cos(q * tau / 8), sin(q * tau / 8), 0)) * (.0048 - .0028 * k / 8) for q in range(8)]
        tubes += [(first + k * 8 + q, first + k * 8 + (q + 1) % 8, first + k * 8 + 8 + (q + 1) % 8, first + k * 8 + 8 + q) for k in range(8) for q in range(8)]
        count = (17, 14, 12)[s]
        for n in range(count):
            t = .2 + .8 * n / (count - 1); way = turn + n * 2.4 + r.uniform(-.25, .25); long = (.18 - .06 * t) * r.uniform(.88, 1.12); wide = long * .28
            out, across = Vector((cos(way), sin(way), 0)), Vector((-sin(way), cos(way), 0)); rise = .45 + .75 * t + r.uniform(-.12, .12); p = line(t); k0 = len(points)
            # From the stem to the tip it bends down, and its two halves stand up from the middle.
            for k in range(13):
                u = k / 12; half = wide * max(0, sin(pi * min(1, max(0, (u - .14) / .86)) ** .82)) if u > .14 else .0012
                bend = rise - 1.25 * u; p = p + (out * cos(bend) + Vector((0, 0, sin(bend)))) * long / 12
                over = Vector((0, 0, cos(bend))) - out * sin(bend)
                points += [p + across * half * q + over * abs(q) ** 1.4 * half * .3 for q in (-1, -.5, 0, .5, 1)]
            faces += [(k0 + k * 5 + q, k0 + k * 5 + q + 1, k0 + k * 5 + q + 6, k0 + k * 5 + q + 5) for k in range(12) for q in range(4)]
    for name, m, material in (('Stems', mesh('Stems', stem, tubes), Mat('Stem', (.07, .06, .025), .6).m), ('Foliage', mesh('Foliage', points, faces), leaf())):
        m.polygons.foreach_set('use_smooth', np.ones(len(m.polygons), bool)); thing(name, m, material)


def room():
    """Everything hangs on one empty thing, so that the wall can step back."""
    first = set(bpy.data.objects)
    wall, trim, ridge = paint('Wall', (.041, .071, .067), .69, False), paint('Trim', (.025, .049, .051), .38, True), paint('Ridges', (.035, .062, .062), .34, True)
    slab('Wall', (0, -.045, .12), (60, .09, 40), wall)
    moulding('Panel', 0, .3, .62, 1.3, ridge)
    for side in (-1, 1):
        slab('Stile', (side * .365, .006, .3), (.056, .012, 1.42), trim, .001); moulding('Panel', side * .76, .3, .68, 1.3, trim)
    slab('Rail', (0, .01, -.42), (60, .021, .07), trim, .002); slab('Cap', (0, .021, -.385), (60, .042, .013), ridge, .002)
    slab('Floor', (0, 10, FLOOR - .02), (60, 20.2, .04), wood('Floor', (.13, .078, .045), 0)); slab('Skirting', (0, .011, FLOOR + .07), (60, .022, .14), trim, .004)
    desk(); plant(Vector((-.45, .3, TOP)))
    sun = Vector((1, .7, .36))
    light('SUN', sun, (0, 0, 0), 8, (1, .68, .37))
    leaves(sun, trim)
    # Two tall windows of six panes, seen in what shines.
    for side, energy, colour in ((1, 26, (.6, .8, 1)), (-1, 34, (.73, .87, 1))):
        at = Vector((side * 1.7, 1.1, .3)); way = (Vector((0, .2, .2)) - at).normalized(); right = way.cross(Vector((0, 0, 1))).normalized(); up = right.cross(way)
        for i in (-.375, .375):
            for k in (-.66, 0, .66): pane = at + right * i + up * k; light('AREA', pane, pane + way, energy / 6, colour, (.71, .62))
    world = bpy.context.scene.world = bpy.data.worlds.new('Sky'); world.use_nodes = True
    sky = world.node_tree.nodes['Background']; sky.inputs[0].default_value = (.45, .62, .8, 1); sky.inputs[1].default_value = .55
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
    data = file.read_bytes(); long, = struct.unpack_from('<I', data); parts = json.loads(data[4:4 + long])['parts']
    at, where = 4 + long, {}
    for key, size in (('corners', 16), ('tris', 12), ('lines', 24)):
        for p in parts: where[p['name'], key] = at; at += p[key] * size
    if at != len(data): raise ValueError('the model is cut short')
    for name in set(shown) - {p['name'] for p in parts}: bpy.data.meshes.remove(shown.pop(name)[1].data)
    for p in parts:
        name = p['name']
        if name in shown and shown[name][0] == p['mark']: continue
        corners = np.frombuffer(data, '<f4', p['corners'] * 4, where[name, 'corners']).reshape(-1, 4)[:, :3] * MM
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
                s.render.filepath = str((FOLDER / 'render.new.jpg').absolute()); bpy.ops.render.render(write_still=True)
                os.replace(FOLDER / 'render.new.jpg', FOLDER / 'render.jpg')
                say(id=done, fine=samples == FINE or bool(ask.get('quick')), ms=round((time.monotonic() - began) * 1000), trouble='')
                if (asked() or ask).get('id') != done: break
        except Exception as e: say(id=done, fine=True, ms=0, trouble=f'The photograph failed: {e}')


main()
