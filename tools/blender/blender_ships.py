# =====================================================================
# SGC Command · Flotten-Boxel-Kits Teil 1 — Death Glider / Al'kesh
# Gleiche Boxel-Sprache wie die Ha'tak (scratch/blender_hatak.py):
# achsenausgerichtete Boxen, JSON-Export pro Collection für den JS-Port.
# Koordinaten: Z=up, Bug=-Y, Heck=+Y. 1 Einheit = 1 Blender-Unit.
# =====================================================================
import bpy, json

def ensure_col(name):
    for c in list(bpy.data.collections):
        if c.name == name:
            bpy.data.collections.remove(c)
    col = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(col)
    return col

_MATS = {}
def mat(name, hexcol, emit=0.0):
    key = name + hexcol + str(emit)
    if key in _MATS: return _MATS[key]
    m = bpy.data.materials.get('SH_' + key) or bpy.data.materials.new('SH_' + key)
    m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    b = nt.nodes.new('ShaderNodeBsdfPrincipled')
    r = int(hexcol[0:2],16)/255; g = int(hexcol[2:4],16)/255; bl = int(hexcol[4:6],16)/255
    b.inputs['Base Color'].default_value = (r,g,bl,1)
    b.inputs['Roughness'].default_value = 0.7
    if emit > 0:
        b.inputs['Emission Color'].default_value = (r,g,bl,1)
        b.inputs['Emission Strength'].default_value = emit
    nt.links.new(b.outputs[0], out.inputs[0])
    _MATS[key] = m
    return m

def maker(col, prefix):
    import bmesh
    def box(name, x0,y0,z0, x1,y1,z1, matname, hexcol, emit=0.0):
        m = mat(prefix + matname, hexcol, emit)
        mesh = bpy.data.meshes.new(prefix + name)
        obj = bpy.data.objects.new(prefix + name, mesh)
        col.objects.link(obj)
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bm.to_mesh(mesh); bm.free()
        obj.scale = (x1-x0, y1-y0, z1-z0)
        obj.location = ((x0+x1)/2, (y0+y1)/2, (z0+z1)/2)
        obj.data.materials.append(m)
        obj['vox'] = json.dumps([round(x0,3),round(y0,3),round(z0,3),round(x1,3),round(y1,3),round(z1,3),matname,'#'+hexcol,emit])
        return obj
    return box

def export(col, path):
    rows = []
    for o in col.objects:
        v = o.get('vox')
        if v: rows.append(json.loads(v))
    rows.sort(key=lambda r: (r[6], r[2]))
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(rows, f)
    return len(rows)

# ============ DEATH GLIDER: Sweep-Deltaflügel, langer Bug, Cockpit-Canopy ============
cG = ensure_col('GLD')
b = maker(cG, 'GLD_')
b('fus',      -0.7, -4.5, 0.3,  0.7,  3.5, 1.1, 'hull', '6b5a44')
b('nose',     -0.45,-6.5, 0.45, 0.45,-4.5, 0.95,'gold', 'd4af37')
b('cockpit',  -0.5, -2.6, 1.1,  0.5, -0.6, 1.55,'glow', '38bdf8', 0.9)
b('wingL',    -4.6, -1.0, 0.35,-0.7,  2.6, 0.75,'hull', '5f4f3c')
b('wingR',     0.7, -1.0, 0.35, 4.6,  2.6, 0.75,'hull', '5f4f3c')
b('wingLt',   -3.4,  0.6, 0.75,-0.7,  2.4, 1.05,'hull', '6b5a44')
b('wingRt',    0.7,  0.6, 0.75, 3.4,  2.4, 1.05,'hull', '6b5a44')
b('nacL',     -3.9,  1.6, 0.5, -2.7,  4.2, 1.3, 'hull', '5f4f3c')
b('nacR',      2.7,  1.6, 0.5,  3.9,  4.2, 1.3, 'hull', '5f4f3c')
b('glowL',    -3.7,  4.2, 0.65,-2.9,  4.7, 1.15,'glow', '38bdf8', 1.1)
b('glowR',     2.9,  4.2, 0.65, 3.7,  4.7, 1.15,'glow', '38bdf8', 1.1)
b('fin',      -0.18, 1.8, 1.1,  0.18, 3.4, 2.0, 'hull', '5f4f3c')
b('goldedge', -4.6, -1.0, 0.72,-0.7, -0.7, 0.8, 'gold', '8f7115')
b('goldedge2', 0.7, -1.0, 0.72, 4.6, -0.7, 0.8, 'gold', '8f7115')
print('GLD', export(cG, r'G:/AgentHome/SGC-Command/scratch/glider_vox.json'))

# ============ AL'KESH (Bomber): klobiger Rumpf, Bridge-Höcker, 2 Heck-Glows ============
cA = ensure_col('ALK')
b = maker(cA, 'ALK_')
b('fus',      -1.1, -4.0, 0.4,  1.1,  3.8, 1.6, 'hull', '6b5a44')
b('nose',     -0.7, -5.4, 0.6,  0.7, -4.0, 1.3, 'hull', '5f4f3c')
b('bridge',   -0.8, -1.0, 1.6,  0.8,  1.0, 2.3, 'hull', '7d6a50')
b('bridgeg',  -0.5, -0.8, 2.3,  0.5,  0.6, 2.55,'glow', '38bdf8', 0.8)
b('wingL',    -4.2, -0.5, 0.5, -1.1,  2.8, 0.95,'hull', '5f4f3c')
b('wingR',     1.1, -0.5, 0.5,  4.2,  2.8, 0.95,'hull', '5f4f3c')
b('engL',     -2.6,  3.8, 0.6, -1.0,  5.0, 1.7, 'hull', '5f4f3c')
b('engR',      1.0,  3.8, 0.6,  2.6,  5.0, 1.7, 'hull', '5f4f3c')
b('glowL',    -2.3,  5.0, 0.75,-1.3,  5.5, 1.55,'glow', '38bdf8', 1.1)
b('glowR',     1.3,  5.0, 0.75, 2.3,  5.5, 1.55,'glow', '38bdf8', 1.1)
b('gold1',    -1.1, -3.6, 1.6,  1.1, -3.2, 1.72,'gold', 'c9a227')
b('gold2',    -4.2,  2.4, 0.95, 4.2,  2.8, 1.07,'gold', '8f7115')
print('ALK', export(cA, r'G:/AgentHome/SGC-Command/scratch/alkesh_vox.json'))

# ============ F-302 (Earth-Jäger): eckiger Rumpf, Cockpit-Canopy, Twin-Railguns, 1 Glow ============
cF = ensure_col('F30')
b = maker(cF, 'F30_')
b('fus',      -0.6, -3.6, 0.35, 0.6,  3.0, 1.0, 'hull', '94a3b8')
b('nose',     -0.35,-4.8, 0.45, 0.35,-3.6, 0.85,'hull', 'cbd5e1')
b('cockpit',  -0.4, -1.8, 1.0,  0.4,  0.2, 1.4, 'glow', '7dd3fc', 0.9)
b('wingL',    -3.2, -0.6, 0.4, -0.6,  2.2, 0.7, 'hull', '64748b')
b('wingR',     0.6, -0.6, 0.4,  3.2,  2.2, 0.7, 'hull', '64748b')
b('gunL',     -2.6, -2.2, 0.55,-2.2,  0.8, 0.8, 'hull', '334155')
b('gunR',      2.2, -2.2, 0.55, 2.6,  0.8, 0.8, 'hull', '334155')
b('tailL',    -1.4,  2.2, 0.7, -0.6,  3.4, 1.5, 'hull', '64748b')
b('tailR',     0.6,  2.2, 0.7,  1.4,  3.4, 1.5, 'hull', '64748b')
b('glow',     -0.45, 3.0, 0.5,  0.45, 3.6, 0.95,'glow', '38bdf8', 1.2)
b('stripe',   -0.6, -3.0, 1.0,  0.6, -2.6, 1.1, 'stripe','1e40af')
print('F30', export(cF, r'G:/AgentHome/SGC-Command/scratch/f302_vox.json'))

# ============ BC-304 DAEDALUS: langer Rumpf, Bridge-Turm, 4 Glows, Dorsal-Rippe ============
cB = ensure_col('BC3')
b = maker(cB, 'BC3_')
b('fus',      -1.3, -6.0, 0.5,  1.3,  5.5, 1.9, 'hull', '94a3b8')
b('nose',     -0.8, -7.6, 0.7,  0.8, -6.0, 1.5, 'hull', 'cbd5e1')
b('nosegold', -0.5, -7.9, 0.9,  0.5, -7.6, 1.3, 'gold', 'c9a227')
b('bridge',   -1.0, -2.0, 1.9,  1.0,  0.5, 2.9, 'hull', '64748b')
b('bridgeTop',-0.6, -1.4, 2.9,  0.6, -0.2, 3.4, 'hull', '94a3b8')
b('bridgeglow',-0.4,-1.2, 3.4,  0.4, -0.4, 3.6,'glow', '7dd3fc', 0.8)
b('bay',      -1.3,  1.0, 0.5,  1.3,  3.2, 0.9, 'bay',  '1e293b')
b('wingL',    -4.4, -1.5, 0.6, -1.3,  3.0, 1.1, 'hull', '64748b')
b('wingR',     1.3, -1.5, 0.6,  4.4,  3.0, 1.1, 'hull', '64748b')
b('ridge',    -0.25,-5.0, 1.9,  0.25, 4.5, 2.25,'hull', 'cbd5e1')
for i,mx in enumerate([-3.6,-1.4,1.4,3.6]):
    b('eng%d' % i, mx-0.7, 5.5, 0.7, mx+0.7, 7.0, 2.0, 'hull', '475569')
    b('glow%d' % i, mx-0.5, 7.0, 0.85, mx+0.5, 7.5, 1.85,'glow', '38bdf8', 1.2)
b('stripeL',  -4.4, -1.5, 1.1, -1.3, -1.1, 1.2, 'stripe','1e40af')
b('stripeR',   1.3, -1.5, 1.1,  4.4, -1.1, 1.2, 'stripe','1e40af')
print('BC3', export(cB, r'G:/AgentHome/SGC-Command/scratch/bc304_vox.json'))