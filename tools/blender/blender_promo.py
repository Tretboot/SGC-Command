# =====================================================================
# SGC Command · PROMO-SZENE „SG-1 vor dem Sternentor"
# Stargate-Ring (24 Boxel-Segmente + 9 Chevrons), Wormhole-Glow-Scheibe,
# Hangar-Boden, 4 Boxel-Soldaten. Render 1600×900 für README/Website.
# Blends werden nach G:/AgentHome/blender-scenes/ gespeichert (Nutzer-Assets).
# =====================================================================
import bpy, math, os, json, bmesh
from mathutils import Vector

OUT_DIR = r'G:/AgentHome/blender-scenes'
os.makedirs(OUT_DIR, exist_ok=True)
SHOT_DIR = r'G:/AgentHome/SGC-Command/blog/screenshots'
os.makedirs(SHOT_DIR, exist_ok=True)

# --- 1) Aktuellen Stand (Schiffe + Ha'tak) als Nutzer-Asset sichern ---
try:
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT_DIR, 'SGC_Ship_Voxel_Library_v1.blend'))
    print('SAVED library blend')
except Exception as e:
    print('SAVE library fail', e)

# --- Scene für Promo aufräumen (Kamera/Licht behalten) ---
for o in list(bpy.data.objects):
    if not (o.name.startswith('SHOT_') or o.type in ('CAMERA', 'LIGHT')):
        bpy.data.objects.remove(o, do_unlink=True)
for c in list(bpy.data.collections):
    if c.name in ('GLD', 'ALK', 'F30', 'BC3', 'HATK'):
        bpy.data.collections.remove(c)

col = bpy.data.collections.new('PROMO')
bpy.context.scene.collection.children.link(col)

_M = {}
def mat(name, hexcol, emit=0.0, alpha=1.0):
    key = name + hexcol + str(emit) + str(alpha)
    if key in _M: return _M[key]
    m = bpy.data.materials.get('PR_' + key) or bpy.data.materials.new('PR_' + key)
    m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    b = nt.nodes.new('ShaderNodeBsdfPrincipled')
    r = int(hexcol[0:2],16)/255; g = int(hexcol[2:4],16)/255; bl = int(hexcol[4:6],16)/255
    b.inputs['Base Color'].default_value = (r, g, bl, 1)
    b.inputs['Roughness'].default_value = 0.65
    if emit > 0:
        b.inputs['Emission Color'].default_value = (r, g, bl, 1)
        b.inputs['Emission Strength'].default_value = emit
    if alpha < 1.0:
        b.inputs['Alpha'].default_value = alpha
        m.blend_method = 'BLEND'
    nt.links.new(b.outputs[0], out.inputs[0])
    _M[key] = m
    return m

def box(name, x0, y0, z0, x1, y1, z1, hexcol, emit=0.0, alpha=1.0, rotY=0.0, loc=None):
    m = mat('m_' + name, hexcol, emit, alpha)
    mesh = bpy.data.meshes.new('PR_' + name)
    obj = bpy.data.objects.new('PR_' + name, mesh)
    col.objects.link(obj)
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bm.to_mesh(mesh); bm.free()
    obj.scale = (x1 - x0, y1 - y0, z1 - z0)
    if loc: obj.location = loc
    else: obj.location = ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)
    if rotY: obj.rotation_euler = (0, rotY, 0)
    obj.data.materials.append(m)
    return obj

# --- Boden (Hangar-Platte) ---
box('floor', -9, -6, -0.2, 9, 8, 0.0, '1a2230')
for i in range(-4, 5):
    box('gl' + str(i), i * 2 - 0.03, -6, 0.0, i * 2 + 0.03, 8, 0.02, '233046')
    box('gh' + str(i), -9, i * 1.6 - 0.03, 0.0, 9, i * 1.6 + 0.03, 0.02, '233046')

# --- Stargate-Ring: 24 Segmente im X-Z-Plane (vertikal, Blickrichtung +Y) ---
R = 2.3
GATE_CZ = R + 0.15
for i in range(24):
    a = (i / 24) * math.pi * 2
    cx = R * math.cos(a); cz = GATE_CZ + R * math.sin(a)
    seg = 2 * math.pi * R / 24
    box('ring%02d' % i, -seg / 2 - 0.02, -0.18, -0.17, seg / 2 + 0.02, 0.18, 0.17,
        '64748b' if i % 2 == 0 else '475569', rotY=-(a + math.pi / 2), loc=(cx, 0, cz))
# 9 Chevrons (gold-grau, leicht überstehend)
for i in range(9):
    a = (i / 9) * math.pi * 2 + 0.35
    cx = R * math.cos(a); cz = GATE_CZ + R * math.sin(a)
    box('chev%02d' % i, -0.16, -0.26, -0.24, 0.16, 0.26, 0.24,
        '8f7115' if i % 2 == 0 else '64748b', rotY=-(a + math.pi / 2), loc=(cx, 0, cz))
    box('chevg%02d' % i, -0.07, -0.30, -0.10, 0.07, 0.30, 0.10,
        'facc15', emit=0.8, rotY=-(a + math.pi / 2), loc=(cx, 0, cz))
# --- Wormhole-Scheibe (flacher Zylinder entlang Y, cyan, halbtransparent) ---
mesh = bpy.data.meshes.new('PR_whole')
obj = bpy.data.objects.new('PR_whole', mesh)
col.objects.link(obj)
bm = bmesh.new()
bmesh.ops.create_cone(bm, cap_ends=True, segments=28, radius1=R - 0.25, radius2=R - 0.25, depth=0.10)
bm.to_mesh(mesh); bm.free()
obj.rotation_euler = (math.pi / 2, 0, 0)
obj.location = (0, 0, GATE_CZ)
obj.data.materials.append(mat('m_whole', '38bdf8', 1.6, 0.85))
mesh2 = bpy.data.meshes.new('PR_wholecore')
obj2 = bpy.data.objects.new('PR_wholecore', mesh2)
col.objects.link(obj2)
bm = bmesh.new()
bmesh.ops.create_cone(bm, cap_ends=True, segments=20, radius1=(R - 0.25) * 0.45, radius2=(R - 0.25) * 0.45, depth=0.16)
bm.to_mesh(mesh2); bm.free()
obj2.rotation_euler = (math.pi / 2, 0, 0)
obj2.location = (0, 0, GATE_CZ)
obj2.data.materials.append(mat('m_wholecore', 'bae6fd', 2.2, 0.9))

# --- 4 Boxel-Soldaten vor dem Tor ---
def soldier(idx, x, uniform, skin, hair, hair_h=0.10):
    y = 2.6
    box('legL%d' % idx, x - 0.20, y - 0.11, 0.0, x - 0.04, y + 0.11, 0.55, '2b3644')
    box('legR%d' % idx, x + 0.04, y - 0.11, 0.0, x + 0.20, y + 0.11, 0.55, '2b3644')
    box('torso%d' % idx, x - 0.23, y - 0.13, 0.55, x + 0.23, y + 0.13, 1.15, uniform)
    box('armL%d' % idx, x - 0.35, y - 0.10, 0.60, x - 0.23, y + 0.10, 1.12, '334155')
    box('armR%d' % idx, x + 0.23, y - 0.10, 0.60, x + 0.35, y + 0.10, 1.12, '334155')
    box('head%d' % idx, x - 0.14, y - 0.13, 1.15, x + 0.14, y + 0.13, 1.43, skin)
    if hair:
        box('hair%d' % idx, x - 0.15, y - 0.14, 1.43, x + 0.15, y + 0.14, 1.43 + hair_h, hair)
    box('gun%d' % idx, x + 0.30, y + 0.10, 0.85, x + 0.42, y + 0.55, 0.95, '1e293b')

soldier(0, -1.65, '3d4a2b', 'e3b48e', '6a4a2a')       # O'Neill
soldier(1, -0.55, '4a6a90', 'f0c8a4', 'e8c860', 0.14) # Carter (langes Haar)
soldier(2, 0.55, '7c4a2d', 'c8a060', None)            # Teal'c (kahl, Jaffa-Robe)
soldier(3, 1.65, '8a6a38', 'e8bc9a', '3a2a1a')        # Daniel

# --- Licht & Kamera ---
sun = bpy.data.objects.get('SHOT_sun')
if sun:
    sun.data.energy = 2.6
    sun.rotation_euler = (math.radians(62), 0, math.radians(-30))
cam = bpy.data.objects.get('SHOT_cam')
if not cam:
    cd = bpy.data.cameras.new('SHOT_cam'); cam = bpy.data.objects.new('SHOT_cam', cd)
    bpy.context.scene.collection.objects.link(cam)
cam.data.lens = 40
cam.location = (6.4, 9.8, 3.5)
d = Vector(cam.location) - Vector((0, 1.1, 1.75))   # +Z zeigt VOM Ziel weg (Kamera blickt auf -Z)
cam.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
pl = bpy.data.objects.get('PR_pl')
if not pl:
    ld = bpy.data.lights.new('PR_pl', type='POINT'); pl = bpy.data.objects.new('PR_pl', ld)
    bpy.context.scene.collection.objects.link(pl)
pl.location = (0, 1.2, GATE_CZ); pl.data.energy = 120; pl.data.color = (0.35, 0.75, 1.0)
# Wormhole-Dämpfer (kein Weiß-Overdrive im Render)
for _m in bpy.data.materials:
    if _m.name.startswith('PR_m_wholecore'):
        for _n in _m.node_tree.nodes:
            if _n.type == 'BSDF_PRINCIPLED':
                _n.inputs['Emission Strength'].default_value = 0.6
                _n.inputs['Alpha'].default_value = 0.55
    if _m.name.startswith('PR_m_whole'):
        for _n in _m.node_tree.nodes:
            if _n.type == 'BSDF_PRINCIPLED':
                _n.inputs['Emission Strength'].default_value = 0.8

# --- Render + Blend speichern ---
sc = bpy.context.scene
sc.camera = cam
sc.render.resolution_x = 1600; sc.render.resolution_y = 900
out = os.path.join(SHOT_DIR, 'promo_sg1_vor_dem_tor_v1.png')
sc.render.filepath = out
bpy.ops.render.render(write_still=True)
print('PROMO RENDER', os.path.exists(out))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT_DIR, 'SGC_Promo_Stargate_Gate_v1.blend'))
print('SAVED promo blend')