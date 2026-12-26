"""OyunMola 3D toy kit: small building blocks for Blender (bpy). x right, y away from the camera, z up."""
import bpy, math, random
from mathutils import Vector, Euler, Matrix
R = math.radians
_m = {}
def reset(bg='#1a1020', amb=.5):
    bpy.ops.wm.read_factory_settings(use_empty=True); _m.clear()
    s = bpy.context.scene; w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True
    n = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground')
    n.inputs[0].default_value = lin(bg); n.inputs[1].default_value = amb
    s.render.engine = 'CYCLES'; s.cycles.use_denoising = True; s.cycles.max_bounces = 5; s.cycles.sample_clamp_indirect = 4
    s.view_settings.view_transform = 'Khronos PBR Neutral'
def lin(h, a=1):
    c = [int(h[i:i+2], 16)/255 for i in (1, 3, 5)]
    return tuple(x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c) + (a,)
def mat(c, rough=.38, metal=0, emit=0, coat=0):
    k = (c, rough, metal, emit, coat)
    if k in _m: return _m[k]
    m = bpy.data.materials.new(str(k)); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF'].inputs
    b['Base Color'].default_value = lin(c); b['Roughness'].default_value = rough; b['Metallic'].default_value = metal
    if coat: b['Coat Weight'].default_value = coat; b['Coat Roughness'].default_value = .08
    if emit: b['Emission Color'].default_value = lin(c); b['Emission Strength'].default_value = emit
    _m[k] = m; return m
def _fin(o, m, bevel=0, seg=4, smooth=True, par=None):
    o.data.materials.append(m if not isinstance(m, str) else mat(m))
    if bevel:
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'
    if smooth: bpy.ops.object.shade_smooth()
    if par: o.parent = par
    return o
def box(p, s, m, r=(0, 0, 0), bevel=.06, par=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=p, rotation=[R(a) for a in r]); o = bpy.context.object; o.scale = s
    return _fin(o, m, min(bevel, min(s)*.49), par=par)
def ball(p, r, m, s=(1, 1, 1), par=None, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=p, segments=40, ring_count=24, rotation=[R(a) for a in rot]); o = bpy.context.object; o.scale = s
    return _fin(o, m, par=par)
def cyl(p, r, h, m, rot=(0, 0, 0), bevel=.03, par=None, n=40, r2=None):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, vertices=n, location=p, rotation=[R(a) for a in rot])
    else: bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=h, vertices=n, location=p, rotation=[R(a) for a in rot])
    return _fin(bpy.context.object, m, bevel, 3, smooth=n > 12, par=par)
def ring(p, r, t, m, rot=(0, 0, 0), par=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=t, major_segments=56, minor_segments=14, location=p, rotation=[R(a) for a in rot]); return _fin(bpy.context.object, m, par=par)
def rod(a, b, r, m, par=None):
    a, b = Vector(a), Vector(b); d = b-a
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d.length, vertices=20, location=(a+b)/2, rotation=d.to_track_quat('Z', 'Y').to_euler()); return _fin(bpy.context.object, m, par=par)
def empty(p=(0, 0, 0), yaw=0, rot=None, s=1):
    e = bpy.data.objects.new('e', None); bpy.context.collection.objects.link(e); e.location = p; e.rotation_euler = [R(a) for a in (rot or (0, 0, yaw))]; e.scale = (s, s, s); return e
def floor(c, rough=.6, z=0, size=200):
    bpy.ops.mesh.primitive_plane_add(size=size, location=(0, 0, z)); return _fin(bpy.context.object, mat(c, rough), smooth=False)
def cam(p, t, lens=50, fstop=None, focus=None):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o); o.location = p
    o.rotation_euler = (Vector(t)-Vector(p)).to_track_quat('-Z', 'Y').to_euler(); c.lens = lens; bpy.context.scene.camera = o
    if fstop: c.dof.use_dof = True; c.dof.aperture_fstop = fstop; c.dof.focus_distance = (Vector(focus or t)-Vector(p)).length
def area(p, t, size, power, c='#ffffff'):
    l = bpy.data.lights.new('l', 'AREA'); l.size = size; l.energy = power; l.color = lin(c)[:3]; o = bpy.data.objects.new('l', l); bpy.context.collection.objects.link(o); o.location = p
    o.rotation_euler = (Vector(t)-Vector(p)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False
def lights(t=(0, 0, 1), key='#fff0dc', rim='#ffb27a', fill='#8fa8ff', k=900, r=1000, f=260):
    t = Vector(t); area(t+Vector((-5, -6, 7)), t, 4, k, key); area(t+Vector((5, 5, 5)), t, 3, r*.7, rim); area(t+Vector((-6, 5, 3)), t, 3, r*.5, rim); area(t+Vector((6, -6, 2)), t, 5, f, fill)
def kid(p=(0, 0, 0), yaw=0, shirt='#ff6a1a', skin='#f2b48a', hair='#3a2015', pants='#22253a', arms=(20, 20), out=(12, 12), legs=(0, 0), lean=0, s=1, num=None, band=None, gloves=None, mouth='smile', helmet=None, tilt=0):
    """A chunky toy player looking at the camera (yaw 0). arms/legs: forward swing in degrees; out: sideways lift."""
    e = empty(p, yaw, (lean, tilt, yaw), s); sk = mat(skin, .5)
    box((0, 0, .98), (.74, .46, .72), mat(shirt, .5), bevel=.16, par=e)
    h = box((0, -.02, 1.86), (1.06, .92, .94), sk, bevel=.26, par=e)
    if helmet: box((0, .05, 2.02), (1.18, 1.0, .82), mat(helmet, .15, coat=1), bevel=.3, par=e); box((0, -.36, 1.86), (.92, .4, .5), sk, bevel=.14, par=e)
    else:
        box((0, .1, 2.24), (1.12, .86, .36), mat(hair, .6), bevel=.16, par=e); box((0, .36, 1.95), (1.1, .34, .7), mat(hair, .6), bevel=.15, par=e)
        box((.16, -.4, 2.24), (.7, .2, .22), mat(hair, .6), (0, 8, 0), bevel=.09, par=e)
    if band: box((0, -.01, 2.06), (1.12, .97, .13), mat(band, .5), bevel=.05, par=e)
    for sx in (-1, 1):
        ball((sx*.24, -.475 if not helmet else -.55, 1.84), .1, mat('#15101a', .15), (1, .5, 1.35), e); ball((sx*.24+.03, -.53 if not helmet else -.6, 1.89), .03, mat('#ffffff', emit=1), par=e)
        a = empty((sx*.4, 0, 1.22)); a.parent = e; a.rotation_euler = (R(-arms[0 if sx < 0 else 1]), R(-sx*out[0 if sx < 0 else 1]), 0)
        box((sx*.06, 0, -.12), (.27, .28, .34), mat(shirt, .5), bevel=.11, par=a); box((sx*.06, 0, -.4), (.2, .21, .36), sk, bevel=.09, par=a)
        if gloves: box((sx*.06, -.02, -.66), (.42, .44, .42), mat(gloves, .25, coat=.6), bevel=.18, par=a)
        else: ball((sx*.06, 0, -.6), .14, sk, par=a)
        l = empty((sx*.19, 0, .66)); l.parent = e; l.rotation_euler = (R(-legs[0 if sx < 0 else 1]), 0, 0)
        box((0, 0, -.14), (.31, .34, .34), mat(pants, .6), bevel=.09, par=l); box((0, 0, -.38), (.2, .22, .3), sk, bevel=.08, par=l)
        box((0, -.07, -.57), (.29, .46, .2), mat('#ffffff', .4), bevel=.08, par=l)
    if mouth: box((0, -.475 if not helmet else -.555, 1.6), (.2 if mouth == 'smile' else .15, .04, .06 if mouth == 'smile' else .13), mat('#7a2020', .5), bevel=.03, par=e)
    return e
def basketball(p, r):
    ball(p, r, mat('#ff7a1c', .55)); d = mat('#2a1208', .6)
    for q in ((90, 0, 20), (90, 0, 110), (15, 10, 0)): ring(p, r*.995, r*.03, d, q)
def soccer(p, r, rot=(0, 0, 0)):
    e = empty(p, rot=rot); ball((0, 0, 0), r, mat('#f6f6f6', .3, coat=.5), par=e); g = (1+5**.5)/2
    for a, b, c in ((0, 1, g), (1, g, 0), (g, 0, 1)):
        for i in (1, -1):
            for j in (1, -1):
                v = Vector((a*(i if a else 1), b*(i if not a else (j if c == 0 else 1)), c*(j if c and a != 1 else 1)))
                if a == g: v = Vector((g*i, 0, j))
                if a == 1: v = Vector((i, g*j, 0))
                if a == 0: v = Vector((0, i, g*j))
                v.normalize(); o = cyl(v*r*.955, r*.36, r*.12, mat('#17171f', .3), n=5, bevel=r*.02, par=e); o.rotation_euler = v.to_track_quat('Z', 'Y').to_euler()
def wheel(p, r, w, par=None, rim='#e8e8f0'):
    cyl(p, r, w, mat('#17171d', .7), (0, 90, 0), .08, par); cyl(p, r*.58, w*1.06, mat(rim, .25, .6), (0, 90, 0), .03, par); cyl(p, r*.2, w*1.14, mat('#ff7a1c', .3), (0, 90, 0), .02, par)
def racer(p, yaw, c, c2='#ffffff', s=1, tilt=(0, 0)):
    """Open-wheel race car, nose toward -y."""
    e = empty(p, rot=(tilt[0], tilt[1], yaw), s=s); b = mat(c, .2, coat=1); d = mat('#1b1c26', .4)
    box((0, -.2, .42), (.95, 2.5, .42), b, bevel=.17, par=e); box((0, -1.6, .36), (.5, 1.1, .26), b, bevel=.11, par=e); box((0, -.6, .64), (.3, 2.2, .06), mat(c2, .3), bevel=.02, par=e)
    box((0, -2.15, .24), (2.0, .42, .09), d, bevel=.03, par=e); box((0, 1.25, 1.0), (1.9, .46, .09), b, bevel=.03, par=e)
    for x in (-.93, .93): box((x, 1.25, .86), (.07, .52, .5), d, bevel=.03, par=e); box((x*1.04, -2.15, .33), (.07, .5, .3), b, bevel=.03, par=e)
    for x in (-.4, .4): box((x, 1.2, .72), (.08, .2, .5), d, bevel=.02, par=e)
    for x in (-.62, .62): box((x, .25, .4), (.42, 1.3, .4), b, bevel=.15, par=e)
    box((0, .55, .85), (.5, .9, .5), b, bevel=.2, par=e); box((0, .02, .7), (.6, .7, .2), d, bevel=.08, par=e)
    ball((0, .08, .98), .33, mat('#ffffff', .15, coat=1), par=e); box((0, -.16, 1.0), (.46, .24, .17), mat('#10131f', .05, coat=1), bevel=.07, par=e)
    for x in (-.93, .93): wheel((x, -1.35, .42), .42, .42, e); wheel((x, .85, .48), .48, .5, e)
    return e
def tank(p, yaw, c, dark, s=1, up=8):
    """Tank, gun toward -y."""
    e = empty(p, yaw, s=s); b = mat(c, .35, coat=.4); d = mat(dark, .5); k = mat('#1c1c24', .7)
    box((0, 0, .66), (1.5, 2.3, .5), b, bevel=.16, par=e); box((0, -1.0, .6), (1.3, .5, .4), d, (25, 0, 0), .1, e)
    for x in (-.85, .85):
        box((x, 0, .42), (.5, 2.6, .8), k, bevel=.36, par=e); box((x, 0, .87), (.6, 2.5, .1), d, bevel=.04, par=e)
        for y in (-.85, -.28, .28, .85): cyl((x*1.31, y, .4), .24, .06, d, (0, 90, 0), .02, e); cyl((x*1.33, y, .4), .09, .08, mat('#e8c27a', .3, .6), (0, 90, 0), .01, e)
    t = empty((0, .1, 1.18)); t.parent = e; box((0, 0, .0), (1.2, 1.35, .58), b, bevel=.24, par=t); cyl((.25, .2, .34), .27, .14, d, par=t)
    g = empty((0, -.6, .03)); g.parent = t; g.rotation_euler = (R(-up), 0, 0); cyl((0, -.7, 0), .15, 1.5, d, (90, 0, 0), .02, g); cyl((0, -1.5, 0), .22, .34, b, (90, 0, 0), .05, g)
    return e
def coin(p, r, yaw=0): e = empty(p, yaw); cyl((0, 0, 0), r, r*.3, mat('#ffc02a', .2, .85), (90, 0, 0), r*.08, e); cyl((0, 0, 0), r*.68, r*.36, mat('#ffdc6a', .2, .8), (90, 0, 0), r*.04, e)
def tree(p, s=1, c='#2f8f5a'):
    cyl((p[0], p[1], p[2]+.3*s), .14*s, .6*s, mat('#6a4028', .8), n=12); [box((p[0], p[1], p[2]+(.85+i*.42)*s), ((1.2-.32*i)*s,)*2+(.46*s,), mat(c, .7), (0, 0, 20*i), .12*s) for i in range(3)]
def sun(p, r, c='#ffb347', e=3): cyl(p, r, .1, mat(c, .9, emit=.85), (90, 0, 0), 0, n=64)
def crowd(y, x0, x1, z0, rows=4, cols=('#ff7a2a', '#ffb03a', '#d8401f', '#7a2a5a', '#e8d8c8'), seed=1, st=.8):
    r = random.Random(seed)
    for j in range(rows):
        box(((x0+x1)/2, y+j*1.0, z0+j*.62-.4), (x1-x0+1, 1.0, .7), mat('#2a1626', .8), bevel=.02)
        x = x0
        while x < x1: ball((x+r.uniform(-.1, .1), y+j*1.0, z0+j*.62+.32+r.uniform(0, .16)), .27, mat(r.choice(cols), .8)); box((x, y+j*1.0, z0+j*.62-.02), (.5, .4, .4), mat(r.choice(cols), .8), bevel=.1); x += st
def shoot(out, w=480, h=360, scale=2, samples=48):
    s = bpy.context.scene; s.render.resolution_x = w*scale; s.render.resolution_y = h*scale; s.cycles.samples = samples; s.render.filepath = out; s.render.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True)
