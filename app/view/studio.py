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
DRAFT, FINE = 24, 160  # samples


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
    edge = g.put(g.node('Bevel', samples=4), 'Radius', .0003 if turned else .0005).outputs[0]
    near = g.put(g.node('AmbientOcclusion', samples=4), 'Distance', .006).outputs['AO']
    bloom, tarnish = g.noise(56, 6, twist=.24), g.noise(355, 4)
    hair = g.noise(8000, 1.4, g.along((.014, .014, 1) if turned else (1, .024, 1)))
    wear = g.sum('ADD', g.sum('ADD', g.sum('MULTIPLY', bloom, .395), g.sum('MULTIPLY', tarnish, .257)), .225 if turned else .17)
    wear = g.sum('SUBTRACT', wear, g.sum('MULTIPLY', g.sum('SUBTRACT', 1, near), .6))
    g.put(g.p, 'Base Color', g.ramp(wear, [(.12, (.044, .024, .013)), (.275, (.156, .086, .038)), (.34, (.31, .181, .077)), (.462, (.542, .372, .19)), (.56, (.758, .566, .302)), (.78, (.92, .747, .444))]))
    g.put(g.p, 'Metallic', g.span(wear, .1, .37, .32, .99))
    g.put(g.p, 'Roughness', g.sum('ADD', g.span(wear, .22, .68, .44, .13 if turned else .19), g.span(hair, .23, .72, -.08, .08)))
    g.put(g.p, 'Normal', g.bump(hair, .000016, .42, g.bump(tarnish, .00003, .3, g.bump(g.noise(147, 3, twist=.19), .0002, .6, edge))))
    return g.m


def glass():
    """Clear outside, etched inside: most of the light goes through scattered."""
    g = Mat('Opal glass', (.84, .827, .79), .4)
    drawn = g.noise(43, 4, g.along((1, 1, .76)), .12)
    normal = g.bump(g.noise(390, 2), .000037, .4, g.bump(drawn, .0004, .6))
    milk = g.node('BsdfTranslucent'); g.put(milk, 'Color', (.995, .966, .923))
    etched = g.node('BsdfRefraction'); g.put(etched, 'Roughness', .6); g.put(etched, 'IOR', 1.2)
    skin = g.node('BsdfGlossy'); g.put(skin, 'Roughness', .035); g.put(skin, 'Normal', normal)
    shine = g.node('Fresnel'); g.put(shine, 'IOR', 1.53); g.put(shine, 'Normal', normal)
    front = g.sum('SUBTRACT', 1, g.node('NewGeometry').outputs['Backfacing'])
    body = g.blend(g.blend(g.p.outputs[0], milk.outputs[0], .8), etched.outputs[0], .62)
    g.put(g.out, 0, g.blend(body, skin.outputs[0], g.sum('MULTIPLY', front, shine.outputs[0])))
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
    else: d.angle = radians(1.1)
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


def room():
    """Everything hangs on one empty thing, so that the wall can step back."""
    first = set(bpy.data.objects)
    wall, trim, ridge = paint('Wall', (.041, .071, .067), .69, False), paint('Trim', (.025, .049, .051), .38, True), paint('Ridges', (.035, .062, .062), .34, True)
    slab('Wall', (0, -.045, .12), (60, .09, 40), wall)
    moulding('Panel', 0, .3, .62, 1.3, ridge)
    for side in (-1, 1):
        slab('Stile', (side * .365, .006, .3), (.056, .012, 1.42), trim, .001); moulding('Panel', side * .76, .3, .68, 1.3, trim)
    slab('Rail', (0, .01, -.42), (60, .021, .07), trim, .002); slab('Cap', (0, .021, -.385), (60, .042, .013), ridge, .002)
    sun = Vector((1, .7, .36))
    light('SUN', sun, (0, 0, 0), 8, (1, .68, .37))
    leaves(sun, trim)
    # Two tall windows, seen in what shines. Their bars are dark strips in front.
    dark = Mat('Bars', (.02, .02, .02), .6).m
    for side, energy, colour in ((1, 26, (.6, .8, 1)), (-1, 34, (.73, .87, 1))):
        at = Vector((side * 1.7, 1.1, .3)); light('AREA', at, (0, .2, .2), energy, colour, (1.5, 2))
        way = (Vector((0, .2, .2)) - at).normalized(); right = way.cross(Vector((0, 0, 1))).normalized(); up = right.cross(way)
        for k in (-.25, .25, 0, -.33, .33):
            flat = k in (0, -.33, .33); size = (1.5, .03) if flat else (.03, 2)
            bar = slab('Bar', at + way * .03 + (up * k * 2 if flat else right * k * 1.5), (*size, .01), dark)
            bar.rotation_euler = Matrix((right, up, -way)).transposed().to_euler(); bar.visible_camera = False; bar.visible_shadow = False
    world = bpy.context.scene.world = bpy.data.worlds.new('Sky'); world.use_nodes = True
    sky = world.node_tree.nodes['Background']; sky.inputs[0].default_value = (.45, .62, .8, 1); sky.inputs[1].default_value = .22
    hook = thing('Room', None)
    for o in set(bpy.data.objects) - first - {hook}: o.parent = hook


# ---- the model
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
    read_at = stamp


def aim(ask):
    s, cam = bpy.context.scene, ask['cam']
    wide, high = (min(4096, max(16, int(ask[k]))) for k in ('wide', 'high'))
    s.render.resolution_x, s.render.resolution_y = wide, high
    lens = s.camera.data; lens.sensor_fit = 'VERTICAL'; lens.angle = radians(LENS); lens.clip_start = .004; lens.clip_end = 60
    c = cos(cam['tilt']); back = Vector((c * sin(-cam['turn']), c * cos(cam['turn']), sin(cam['tilt']))); right = Vector((0, 0, 1)).cross(back).normalized()
    s.camera.matrix_world = Matrix.Translation((Vector(cam['focus']) + back * cam['far']) * MM) @ Matrix((right, back.cross(right), back)).transposed().to_4x4()
    for name, (_, o) in shown.items(): o.location = Vector(ask['shifts'].get(name, (0, 0, 0))) * MM; o.hide_render = name in ask['hidden']
    # Parts that are taken off to the back stay in sight: the wall steps back behind them.
    bpy.data.objects['Room'].location.y = min([0] + [low[name] + o.location.y for name, (_, o) in shown.items() if not o.hide_render and o.location.y < 0])


def start():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles
    prefs = bpy.context.preferences.addons['cycles'].preferences
    for kind in ('METAL', 'OPTIX', 'CUDA', 'HIP'):
        try: prefs.compute_device_type = kind
        except TypeError: continue
        prefs.refresh_devices()
        for d in prefs.devices: d.use = d.type == kind
        if any(d.use for d in prefs.devices): c.device = 'GPU'; break
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_use_gpu = True; c.use_adaptive_sampling = True; c.adaptive_threshold = .02
    c.max_bounces = 10; c.diffuse_bounces = 4; c.glossy_bounces = 5; c.transmission_bounces = 9; c.sample_clamp_indirect = 10; c.blur_glossy = .4
    s.render.use_persistent_data = True; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = -.15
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
        if not ask or ask.get('id') == done: time.sleep(.02); continue
        done, began = ask['id'], time.monotonic()
        try:
            for samples in (DRAFT, FINE):
                read(); aim(ask); s.cycles.samples = samples
                s.render.filepath = str((FOLDER / 'render.new.jpg').absolute()); bpy.ops.render.render(write_still=True)
                os.replace(FOLDER / 'render.new.jpg', FOLDER / 'render.jpg')
                say(id=done, fine=samples == FINE, ms=round((time.monotonic() - began) * 1000), trouble='')
                if (asked() or ask).get('id') != done: break
        except Exception as e: say(id=done, fine=True, ms=0, trouble=f'The photograph failed: {e}')


main()
