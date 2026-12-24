/* =====================================================================
   SGC Command · tools/gen_ships_js.js — Generiert JS-Voxel-Kits aus
   Blender-MCP-Exporten (scratch/*_vox.json) und fügt sie game/voxel-assets.js
   hinzu (Kennzeichen-Marker ersetzt alten Block).
   Nutzung: node tools/gen_ships_js.js
   ===================================================================== */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

const SHIPS = [
  { json: 'hatak_vox.json',  key: 'hatak',  fn: 'pushShipHatak3D',  title: "Ha'tak Mutterschiff", note: 'Delta-Pyramide, Brückenkuppel, 4 Naquadah-Motoren' },
  { json: 'glider_vox.json', key: 'glider', fn: 'pushShipGlider3D', title: "Goa'uld Todesgleiter", note: 'Sweep-Deltaflügel, goldene Nase, Cockpit-Canopy' },
  { json: 'alkesh_vox.json', key: 'alkesh', fn: 'pushShipAlkesh3D', title: "Al'kesh Bomber", note: 'Klobiger Rumpf, Bridge-Höcker, Doppel-Heckglows' },
  { json: 'f302_vox.json',   key: 'f302',   fn: 'pushShipF302_3D',  title: 'F-302 Interceptor', note: 'Erd-Jäger: Railgun-Pods, Canopy, blau-weiße Streifen' },
  { json: 'bc304_vox.json',  key: 'bc304',  fn: 'pushShipBC304_3D', title: 'BC-304 Daedalus', note: 'Flaggschiff: Bridge-Turm, 4 Glows, Dorsal-Rippe' },
];

function center(rows) {
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (const r of rows) { x0 = Math.min(x0, r[0]); x1 = Math.max(x1, r[3]); z0 = Math.min(z0, r[1]); z1 = Math.max(z1, r[4]); }
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  return rows.map(r => [+(r[0] - cx).toFixed(3), +r[1].toFixed(3), +r[2].toFixed(3), +(r[3] - cx).toFixed(3), +(r[4] - cz).toFixed(3), +r[5].toFixed(3), r[6], r[7], r[8]]);
}
// v0.61 (S5): Farbkorrektur nach Referenz-Bildern (references/*.png → tools/img-palette.ps1):
// Ha'tak grauer Bronze-Ton, Glider Stahl-Blau, Earth-Ships Slate-Blau/Teal.
const SHIP_COLOR_FIX = {
  hatak: { '#6b5a44': '#6f675a', '#7d6a50': '#837b6c', '#57493a': '#55504a', '#5f4f3c': '#5d564b' },
  glider: { '#6b5a44': '#5d7fa3', '#5f4f3c': '#46617f' },
  alkesh: { '#6b5a44': '#66788c', '#5f4f3c': '#4c5a6b' },
  f302: { '#94a3b8': '#5b6b82', '#cbd5e1': '#8194ab', '#64748b': '#46536b', '#1e40af': '#2f4f4f' },
  bc304: { '#94a3b8': '#5b6b82', '#cbd5e1': '#8194ab', '#64748b': '#46536b', '#475569': '#37455c', '#1e40af': '#2f4f4f' },
};
function applyColorFix(key, rows) {
  const fix = SHIP_COLOR_FIX[key];
  if (!fix) return rows;
  return rows.map(r => (fix[r[7]] ? [r[0], r[1], r[2], r[3], r[4], r[5], r[6], fix[r[7]], r[8]] : r));
}

function darken(hex, d) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) + d, g = ((n >> 8) & 255) + d, b = (n & 255) + d;
  r = Math.max(0, Math.min(255, r)); g = Math.max(0, Math.min(255, g)); b = Math.max(0, Math.min(255, b));
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

let kitJs = '\n// ===================== v0.61 (S2): Flotten-Boxel-Kits (Blender-MCP-verifiziert) =====================\n';
kitJs += '// Generiert aus scratch/*_vox.json via tools/gen_ships_js.js — nicht von Hand editieren.\n';
kitJs += 'const SHIP_VOX = {};\n';
const shipData = {};
for (const s of SHIPS) {
  const p = path.join(ROOT, 'scratch', s.json);
  if (!fs.existsSync(p)) { console.error('Fehlend:', p); process.exit(1); }
  const rows = center(JSON.parse(fs.readFileSync(p, 'utf8'))).filter(r => r[6] !== 'grid');
  shipData[s.key] = applyColorFix(s.key, rows);
  kitJs += `SHIP_VOX.${s.key} = ${JSON.stringify(rows)};\n`;
}
kitJs += '\nfunction _shd(hex, d) {\n  const n = parseInt(hex.slice(1), 16);\n  let r = (n >> 16) + d, g = ((n >> 8) & 255) + d, b = (n & 255) + d;\n  r = Math.max(0, Math.min(255, r)); g = Math.max(0, Math.min(255, g)); b = Math.max(0, Math.min(255, b));\n  return \'#\' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);\n}\n';
kitJs += 'function _pushShipBoxes(gl, rows, cx, y0, cz, s, damaged, now) {\n';
kitJs += '  for (let i = 0; i < rows.length; i++) {\n';
kitJs += '    const b = rows[i];\n';
kitJs += "    if (damaged && (b[6] === 'glow' || b[6] === 'dome')) continue;\n";
kitJs += '    const top = b[7];\n';
kitJs += "    let side = _shd(top, -28);\n";
kitJs += "    if (b[6] === 'glow') {\n";
kitJs += '      const pulse = 0.7 + 0.3 * Math.sin((now || 0) * 0.004 + i * 1.7);\n';
kitJs += "      side = top;\n";
kitJs += '      if (pulse < 0.85) side = _shd(top, -40);\n';
kitJs += '    }\n';
kitJs += '    gl.pushBox(cx + b[0] * s, y0 + b[2] * s, cz + b[1] * s, cx + b[3] * s, y0 + b[5] * s, cz + b[4] * s, top, side, 0.98);\n';
kitJs += '  }\n}\n';
for (const s of SHIPS) {
  kitJs += `\n// ${s.title} — ${s.note} (${shipData[s.key].length} Boxen)\n`;
  kitJs += `function ${s.fn}(gl, cx, y0, cz, s_, damaged, now) { _pushShipBoxes(gl, SHIP_VOX.${s.key}, cx, y0, cz, s_ || 0.16, damaged, now); }\n`;
  kitJs += `if (typeof VOXEL_ASSETS !== 'undefined') VOXEL_ASSETS.${s.fn} = ${s.fn};\n`;
}
kitJs += 'if (typeof window !== \'undefined\') window.SHIP_VOX = SHIP_VOX;\n';
kitJs += 'if (typeof globalThis !== \'undefined\') globalThis.SHIP_VOX = SHIP_VOX;\n';

// In voxel-assets.js einfügen/ersetzen (Marker-Bereich)
const vaPath = path.join(ROOT, 'game', 'voxel-assets.js');
let va = fs.readFileSync(vaPath, 'utf8');
const START = '// ===== V061-SHIPS-START =====';
const END = '// ===== V061-SHIPS-END =====';
const block = START + '\n' + kitJs + END + '\n';
if (va.includes(START)) {
  va = va.slice(0, va.indexOf(START)) + block + va.slice(va.indexOf(END) + END.length + 1);
} else {
  // Vor den window-Export am Dateiende einfügen
  const anchor = "if (typeof window !== 'undefined') window.VOXEL_ASSETS = VOXEL_ASSETS;";
  if (!va.includes(anchor)) { console.error('Anker fehlt in voxel-assets.js'); process.exit(1); }
  va = va.replace(anchor, block + '\n' + anchor);
}
fs.writeFileSync(vaPath, va);
console.log('OK — Kits geschrieben:', SHIPS.map(s => s.key + ':' + shipData[s.key].length).join(' '));