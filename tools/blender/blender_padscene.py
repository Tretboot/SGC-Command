# =====================================================================
# SGC Command · SZENE „Pyramiden-Landeplattform"
# Gestufte Sandstein-Pyramide mit Landeplatz oben: goldener Zielkreis,
# Ansteuerfeuer, Führungslinien — eine F-302 steht auf dem Deckel,
# zwei Boxel-Soldaten bewachen den Fuß. Render + Blend für die Bibliothek.
# =====================================================================
import bpy, math, os, bmesh
from mathutils import Vector

OUT_DIR = r'G:/AgentHome/blender-scenes'
SHOT_DIR = r'G:/AgentHome/SGC-Command/blog/screenshots'
os.makedirs(OUT_DIR, exist_ok=True); os.makedirs(SHOT_DIR, exist_ok=True)

# nur F30 behalten (gelandetes Schiff), Rest aufräumen
for cn in ('HATK', 'GLD', 'ALK', 'BC3', 'PROMO'):
    c = bpy.data.collections.get(cn)
    if c: bpy.data.collections.remove(c)
for o in list(bpy.data.objects):
    if not (o.name.startswith('SHOT_') or o.type in ('CAMERA', 'LIGHT') or o.name.startswith('F30_')):
        bpy.data.objects.remove(o, do_unlink=True)

col = bpy.data.collections.new('PAD')
bpy.context.scene.collection.children.link(col)

_M = {}
def mat(name, hexcol, emit=0.0, alpha=1.0):
    key = name + hexcol + str(emit) + str(alpha)
    if key in _M: return _M[key]
    m = bpy.data.materials.get('PD_' + key) or bpy.data.materials.new('PD_' + key)
    m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    b = nt.nodes.new('ShaderNodeBsdfPrincipled')
    r = int(hexcol[0:2],16)/255; g = int(hexcol[2:4],16)/255; bl = int(hexcol[4:6],16)/255
    b.inputs['Base Color'].default_value = (r, g, bl, 1)
    b.inputs['Roughness'].default_value = 0.7
    if emit > 0:
        b.inputs['Emission Color'].default_value = (r, g, bl, 1)
        b.inputs['Emission Strength'].default_value = emit
    if alpha < 1.0:
        b.inputs['Alpha'].default_value = alpha
        m.blend_method = 'BLEND'
    nt.links.new(b.outputs[0], out.inputs[0])
    _M[key] = m
    return m

def box(name, x0, y0, z0, x1, y1, z1, hexcol, emit=0.0, alpha=1.0):
    m = mat('m_' + name, hexcol, emit, alpha)
    mesh = bpy.data.meshes.new('PD_' + name)
    obj = bpy.data.objects.new('PD_' + name, mesh)
    col.objects.link(obj)
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bm.to_mesh(mesh); bm.free()
    obj.scale = (x1 - x0, y1 - y0, z1 - z0)
    obj.location = ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)
    obj.data.materials.append(m)
    return obj

# --- Boden + Gitter ---
box('floor', -14, -14, -0.3, 14, 14, 0.0, '20293a')
for i in range(-6, 7):
    box('gl' + str(i), i * 2 - 0.04, -14, 0.0, i * 2 + 0.04, 14, 0.03, '2b3850')
    box('gh' + str(i), -14, i * 2 - 0.04, 0.0, 14, i * 2 + 0.04, 0.03, '2b3850')

# --- Gestufte Pyramide (Sandstein-Terrassen) ---
tiers = [(5.2, 1.1, 'a8815a'), (4.2, 1.0, 'c2a071'), (3.4, 0.9, 'b08d5f'), (2.7, 0.8, '9a7a4e')]
z = 0.0
for i, (hw, h, colhex) in enumerate(tiers):
    box('tier%d' % i, -hw, -hw, z, hw, hw, z + h, colhex)
    # Glühende Führungslinie an der Vorderkante jeder Stufe
    box('guide%d' % i, -hw, -hw - 0.06, z + h - 0.10, hw, -hw + 0.06, z + h - 0.02, '22d3ee', 0.9)
    z += h
# Landeplatz-Deckel + Zielkreis
box('pad', -2.2, -2.2, z, 2.2, 2.2, z + 0.5, '6b5a44')
TOP = z + 0.5
import bmesh as _bm
mesh = bpy.data.meshes.new('PD_ring'); obj = bpy.data.objects.new('PD_ring', mesh); col.objects.link(obj)
bm = _bm.new(); _bm.ops.create_cone(bm, cap_ends=True, segments=24, radius1=1.7, radius2=1.7, depth=0.08)
bm.to_mesh(mesh); bm.free()
obj.location = (0, 0, TOP + 0.04); obj.data.materials.append(mat('m_ring', 'facc15', 0.5))
mesh = bpy.data.meshes.new('PD_core'); obj = bpy.data.objects.new('PD_core', mesh); col.objects.link(obj)
bm = _bm.new(); _bm.ops.create_cone(bm, cap_ends=True, segments=16, radius1=0.6, radius2=0.6, depth=0.12)
bm.to_mesh(mesh); bm.free()
obj.location = (0, 0, TOP + 0.08); obj.data.materials.append(mat('m_core', '7dd3fc', 1.4))
# Ansteuerfeuer an den Deckel-Ecken
for i, (ex, ez) in enumerate([(-1.9, -1.9), (1.9, -1.9), (-1.9, 1.9), (1.9, 1.9)]):
    box('post%d' % i, ex - 0.12, ez - 0.12, TOP, ex + 0.12, ez + 0.12, TOP + 0.8, '4e4234')
    box('postglow%d' % i, ex - 0.18, ez - 0.18, TOP + 0.8, ex + 0.18, ez + 0.18, TOP + 1.0, '22d3ee', 1.3)

# --- F-302 auf den Deckel stellen ---
for o in bpy.data.objects:
    if o.name.startswith('F30_'):
        o.location.z += TOP + 0.10

# --- 2 Boxel-Soldaten am Fuß ---
def soldier(idx, x, y, uniform, skin, hair):
    box('legL%d' % idx, x - 0.16, y - 0.09, 0.0, x - 0.03, y + 0.09, 0.45, '2b3644')
    box('legR%d' % idx, x + 0.03, y - 0.09, 0.0, x + 0.16, y + 0.09, 0.45, '2b3644')
    box('torso%d' % idx, x - 0.19, y - 0.11, 0.45, x + 0.19, y + 0.11, 0.95, uniform)
    box('head%d' % idx, x - 0.11, y - 0.11, 0.95, x + 0.11, y + 0.11, 1.18, skin)
    box('hair%d' % idx, x - 0.12, y - 0.12, 1.18, x + 0.12, y + 0.12, 1.26, hair)
soldier(0, -1.2, 6.4, '3d4a2b', 'e3b48e', '6a4a2a')
soldier(1, 1.2, 6.4, '4a6a90', 'f0c8a4', 'e8c860')

# --- Licht & Kamera ---
sun = bpy.data.objects.get('SHOT_sun')
if sun: sun.data.energy = 2.4; sun.rotation_euler = (math.radians(58), 0, math.radians(-35))
cam = bpy.data.objects.get('SHOT_cam')
cam.data.lens = 40
cam.location = (11.5, -13.5, 7.5)
d = Vector(cam.location) - Vector((0, 0, 3.0))
cam.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
sc = bpy.context.scene; sc.camera = cam
sc.render.resolution_x = 1600; sc.render.resolution_y = 900
out = os.path.join(SHOT_DIR, 'scene_pyramiden_landeplattform.png')
sc.render.filepath = out
bpy.ops.render.render(write_still=True)
print('PAD RENDER', os.path.exists(out))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT_DIR, 'SGC_Pyramid_LandingPad_v1.blend'))
print('SAVED pad blend')