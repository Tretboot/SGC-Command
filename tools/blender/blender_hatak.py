# =====================================================================
# SGC Command · Ha'tak Mothership — Boxel/Voxel-Stil (Blender-MCP-Build)
# Kanonische Silhouette (SG-1): Delta-Pyramide-Rumpf, gestufte Decks,
# hintere Brücken-Pyramide mit Kuppel, 4 Motoren (Naquadah-Glow),
# Gold-Borten. Alles aus achsen ausgerichteten Boxen -> 1:1 als
# pushBox-Kits in game/voxel-assets.js portierbar.
# Koordinaten: Z=up, Nase=-Y, Heck=+Y. 1 Einheit = 1 Spiel-Voxel.
# =====================================================================
import bpy, math

# --- Scene aufräumen (alles außer Kamera/Licht/SHOT_* löschen) ---
for o in list(bpy.data.objects):
    if not (o.name.startswith('SHOT_') or o.type in ('CAMERA','LIGHT')):
        bpy.data.objects.remove(o, do_unlink=True)
for c in list(bpy.data.collections):
    if c.name == 'HATK':
        bpy.data.collections.remove(c)
for m in list(bpy.data.materials):
    if m.name.startswith('HT_'):
        bpy.data.materials.remove(m)

col = bpy.data.collections.new('HATK')
bpy.context.scene.collection.children.link(col)

# --- Material-Helfer (Diffuse-Farbe + optionales Emission-Glow) ---
_mats = {}
def mat(name, hexcol, emit=0.0):
    if name in _mats: return _mats[name]
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    bsdf = nt.nodes.new('ShaderNodeBsdfPrincipled')
    r = int(hexcol[0:2],16)/255; g = int(hexcol[2:4],16)/255; b = int(hexcol[4:6],16)/255
    bsdf.inputs['Base Color'].default_value = (r,g,b,1)
    bsdf.inputs['Roughness'].default_value = 0.75
    if emit > 0:
        bsdf.inputs['Emission Color'].default_value = (r,g,b,1)
        bsdf.inputs['Emission Strength'].default_value = emit
    nt.links.new(bsdf.outputs[0], out.inputs[0])
    _mats[name] = m
    return m

# --- Boxel-Box: (x0,y0,z0)-(x1,y1,z1) + Farben ---
HULL   = '8a7358'   # bronze-grauer Rumpf
HULL_D = '5f4f3c'   # dunkle Unterseite
GOLD   = 'c9a227'   # Gold-Borten/Verzierungen
GOLD_D = '8f7115'
GLOW   = '7dd3fc'   # Naquadah-Motorglow (cyan)
DOME   = 'e8c040'

def box(name, x0,y0,z0, x1,y1,z1, matname, hexcol, emit=0.0):
    m = mat('HT_'+matname, hexcol, emit)
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    col.objects.link(obj)
    import bmesh
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bm.to_mesh(mesh); bm.free()
    obj.scale = ((x1-x0), (y1-y0), (z1-z0))
    obj.location = ((x0+x1)/2, (y0+y1)/2, (z0+z1)/2)
    obj.data.materials.append(m)
    # Port-Daten für den JS-Export (als JSON-String: Blender-Props erlauben keine Strings in Arrays)
    import json as _json
    obj['vox'] = _json.dumps([round(x0,3),round(y0,3),round(z0,3),round(x1,3),round(y1,3),round(z1,3),matname,'#'+hexcol,emit])
    return obj

# --- Delta-Rumpf: 3 gestufte Decks aus GROBEN Boxel-Slices (weniger, größere Boxen) ---
# Slice-Liste: (y0, y1, halbbreite) — Silhouette bleibt ein sauberes Dreieck.
def slices(t, spec, z0, z1, hexcol):
    for (y0, y1, w) in spec:
        box(f'{t}_{y0:.0f}', -w, y0, z0, w, y1, z1, t, hexcol)

# Hauptdeck: Nase (-8) → Heck (+5), Breite wächst stufenweise (v3-Farben)
slices('T1', [(-8.0,-5.0,1.6),(-5.0,-2.0,3.6),(-2.0,1.0,5.6),(1.0,5.0,7.4)], 0.0, 1.4, '6b5a44')
# Zweites Deck
slices('T2', [(-4.0,0.0,2.6),(0.0,3.0,4.6),(3.0,5.0,6.0)], 1.4, 2.6, '7d6a50')
# Oberdeck (dunkler)
slices('T3', [(-1.0,2.0,2.2),(2.0,5.0,3.6)], 2.6, 3.4, '57493a')

# --- Gold-Borten: Längsstreifen auf dem Oberdeck + goldene Nase ---
for gx in (-2.0, 2.0):
    box(f'GOLDstripe_{gx}', gx-0.22, -2.5, 3.4, gx+0.22, 4.6, 3.52, 'gold', 'c9a227')
box('GOLDnose', -0.7, -8.5, 0.4, 0.7, -6.6, 1.3, 'gold', 'd4af37')
# Quer-Borte am Deck-Übergang
box('GOLDcross1', -2.9, -0.2, 2.55, 2.9, 0.2, 2.68, 'gold', '8f7115')
box('GOLDcross2', -3.9, 2.8, 2.55, 3.9, 3.2, 2.68, 'gold', '8f7115')
# Panel-Linien (dünne dunkle Rillen auf dem Hauptdeck)
for px in (-4.5, 0.0, 4.5):
    box(f'PANEL_{px}', px-0.12, -4.0, 1.4, px+0.12, 4.4, 1.48, 'panel', '4e4234')

# --- Brücken-Pyramide hinten (kompakt: 2 Stufen + Kuppel) ---
box('BR1', -1.5, 2.9, 3.4, 1.5, 5.1, 4.15, 'hull', '8a7358')
box('BR2', -0.95, 3.35, 4.15, 0.95, 4.65, 4.8, 'hull', '6e5c46')
box('BRdome', -0.4, 3.7, 4.8, 0.4, 4.3, 5.15, 'dome', 'e8c040', emit=0.5)

# --- 4 Motoren (heckbündig, Glow-Kern ragt nach hinten +Y heraus) ---
for i,(mx) in enumerate([-5.9,-2.7,2.7,5.9]):
    box(f'ENG{i}_body', mx-1.0, 4.2, 0.25, mx+1.0, 6.2, 2.0, 'hull', '5f4f3c')
    box(f'ENG{i}_ring', mx-1.15, 5.9, 0.1, mx+1.15, 6.35, 2.15, 'gold', 'c9a227')
    box(f'ENG{i}_glow', mx-0.75, 6.35, 0.4, mx+0.75, 6.9, 1.85, 'glow', '38bdf8', emit=1.1)
    box(f'ENG{i}_top', mx-0.8, 4.4, 2.0, mx+0.8, 6.0, 2.35, 'hull', '6b5a44')

# --- Boden-Gitter (Hangar-Feel für Screenshots) ---
box('FLOOR', -10, -11, -0.35, 10, 9, -0.05, 'grid', '2a3040')

# --- Export: Box-Daten direkt auf die Platte schreiben (umgeht MCP-Transport-Limits) ---
import json as _j
_rows = []
for _o in col.objects:
    _v = _o.get('vox')
    if _v:
        _rows.append(_j.loads(_v))
_rows.sort(key=lambda r: (r[6], r[2]))
with open(r'G:/AgentHome/SGC-Command/scratch/hatak_vox.json', 'w', encoding='utf-8') as _f:
    _j.dump(_rows, _f)
print('HATK boxes:', len(_rows))