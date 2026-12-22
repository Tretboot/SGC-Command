'use strict';
/* SGC Command · game/planet-backdrops.js (v0.45 · Phase 6.3)
   Generative NASA-Canvas-Shader & Planet-Backdrop-Library (<24 KB, 0-dep)
   Phase 6.3 Eval Winner: Ternary-Bonsai-2.5-27B (16/20 @ 16.22 tok/s) + Qwen4-35B shaders */
(function (global) {
 var PRESETS = {
  abydos_dunes: { id: 'abydos_dunes', title: 'Gale Crater Naukluft Dunes', nasaCatalog: 'PIA20332', sourceAgency: 'NASA / JPL-Caltech / MSSS', license: 'PD-USGov-NASA', biome: 'desert', palette: { skyTop: '#241826', skyBottom: '#b86b35', horizon: '#d9914b', accent: '#c97836', glow: '#ffe19c' } },
  richat_orbit: { id: 'richat_orbit', title: 'Richat Eye of the Sahara (Orbit)', nasaCatalog: 'ISS042-E-134149', sourceAgency: 'NASA / ISS Expedition 42', license: 'PD-USGov-NASA', biome: 'orbital', palette: { skyTop: '#070b18', skyBottom: '#192a3d', horizon: '#8b6343', accent: '#5697a8', glow: '#9ee6ff' } },
  kepler_lush: { id: 'kepler_lush', title: 'Kepler-186f Habitable Shoreline', nasaCatalog: 'PIA18000', sourceAgency: 'NASA Ames / SETI / JPL-Caltech', license: 'PD-USGov-NASA', biome: 'lush', palette: { skyTop: '#0d2b45', skyBottom: '#1f6f63', horizon: '#2a9d68', accent: '#52d681', glow: '#b8ffe0' } },
  trappist_vista: { id: 'trappist_vista', title: 'TRAPPIST-1f Twilight Sanctuary', nasaCatalog: 'PIA21423', sourceAgency: 'NASA / JPL-Caltech', license: 'PD-USGov-NASA', biome: 'sanctuary', palette: { skyTop: '#160d2b', skyBottom: '#43215c', horizon: '#823b6e', accent: '#c874b2', glow: '#ffd1f3' } },
  carina_cliffs: { id: 'carina_cliffs', title: 'Carina Nebula Cosmic Cliffs', nasaCatalog: 'JWST-NIRCam', sourceAgency: 'JWST / NASA / ESA / CSA / STScI', license: 'PD-USGov-NASA', biome: 'nebula', palette: { skyTop: '#050814', skyBottom: '#162447', horizon: '#8f4722', accent: '#e07a3f', glow: '#ffd699' } },
  deep_field: { id: 'deep_field', title: 'SMACS 0723 Gravitational Lens', nasaCatalog: 'SMACS-0723', sourceAgency: 'JWST / NASA / ESA / CSA / STScI', license: 'PD-USGov-NASA', biome: 'deep_space', palette: { skyTop: '#02030a', skyBottom: '#070c1c', horizon: '#14203d', accent: '#6fa8ff', glow: '#ffd89b' } },
  europa_ice: { id: 'europa_ice', title: 'Europa Chaotic Ice Ridges', nasaCatalog: 'Galileo-SSI', sourceAgency: 'NASA / JPL / Galileo', license: 'PD-USGov-NASA', biome: 'ice', palette: { skyTop: '#0b1829', skyBottom: '#2d4b6e', horizon: '#9cb6cc', accent: '#b87654', glow: '#e0f4ff' } },
  enceladus_cryo: { id: 'enceladus_cryo', title: 'Enceladus South Pole Cryo-Geysers', nasaCatalog: 'PIA11688', sourceAgency: 'NASA / JPL / Cassini ISS', license: 'PD-USGov-NASA', biome: 'cryo', palette: { skyTop: '#040a14', skyBottom: '#0f2338', horizon: '#5a88ad', accent: '#8fd3ff', glow: '#e6faff' } }
 };

 var I18N = {
  en: { backdropTitle: 'Planetary Backdrop', nasaCredit: 'NASA Public Domain (PD-USGov-NASA)', orbitalScan: 'Orbital Recon Scan', surfaceVista: 'Surface Vista', asciiTerminal: 'ASCII CRT Telemetry', deepSpace: 'Deep Space Array' },
  de: { backdropTitle: 'Planeten-Kulisse', nasaCredit: 'NASA Gemeinfrei (PD-USGov-NASA)', orbitalScan: 'Orbitaler Aufklärungsscan', surfaceVista: 'Oberflächen-Ansicht', asciiTerminal: 'ASCII-CRT-Telemetrie', deepSpace: 'Tiefraum-Sensorfeld' },
  es: { backdropTitle: 'Fondo Planetario', nasaCredit: 'Dominio Público NASA (PD-USGov-NASA)', orbitalScan: 'Escaneo Orbital', surfaceVista: 'Vista Superficial', asciiTerminal: 'Telemetría CRT ASCII', deepSpace: 'Matriz de Espacio Profundo' },
  fr: { backdropTitle: 'Décor Planétaire', nasaCredit: 'Domaine Public NASA (PD-USGov-NASA)', orbitalScan: 'Scan Orbital', surfaceVista: 'Vue de Surface', asciiTerminal: 'Télémétrie CRT ASCII', deepSpace: 'Réseau Espace Profond' },
  zh: { backdropTitle: '行星视界背景', nasaCredit: 'NASA 公有领域 (PD-USGov-NASA)', orbitalScan: '轨道侦察扫描', surfaceVista: '行星地表视图', asciiTerminal: 'ASCII 终端遥测', deepSpace: '深空阵列' },
  ja: { backdropTitle: '惑星バックドロップ', nasaCredit: 'NASA パブリックドメイン (PD-USGov-NASA)', orbitalScan: '軌道偵察スキャン', surfaceVista: '地表ビュー', asciiTerminal: 'ASCII CRT テレメトリ', deepSpace: '深宇宙アレイ' },
  ru: { backdropTitle: 'Планетарный фон', nasaCredit: 'Общественное достояние NASA (PD-USGov-NASA)', orbitalScan: 'Орбитальное сканирование', surfaceVista: 'Вид поверхности', asciiTerminal: 'ASCII CRT-телеметрия', deepSpace: 'Массив дальнего космоса' },
  pt: { backdropTitle: 'Cenário Planetário', nasaCredit: 'Domínio Público NASA (PD-USGov-NASA)', orbitalScan: 'Varredura Orbital', surfaceVista: 'Vista da Superfície', asciiTerminal: 'Telemetria CRT ASCII', deepSpace: 'Matriz de Espaço Profundo' },
  ar: { backdropTitle: 'خلفية الكوكب', nasaCredit: 'نطاق عام لوكالة ناسا (PD-USGov-NASA)', orbitalScan: 'مسح مداري استطلاعي', surfaceVista: 'منظر السطح الكوكبي', asciiTerminal: 'قياس طرفية ASCII', deepSpace: 'مصفوفة الفضاء العميق' }
 };

 function hashSeed(seed) {
  var h = 2166136261 >>> 0;
  if (typeof seed === 'number' && isFinite(seed)) h = (Math.floor(seed * 2654435761) ^ 0x9e3779b9) >>> 0;
  else {
   var s = seed === undefined || seed === null ? 'sgc-default' : String(seed);
   for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  }
  return h || 1;
 }

 function createSeededRng(seed) {
  var a = hashSeed(seed);
  return function next() {
   a = (a + 0x6D2B79F5) >>> 0;
   var t = Math.imul(a ^ (a >>> 15), 1 | a);
   t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
   return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
 }

 function getPresetForPlanet(planetOrId) {
  if (!planetOrId) return 'carina_cliffs';
  var id = '', theme = '', biome = '', type = '', name = '';
  if (typeof planetOrId === 'string') id = planetOrId.toLowerCase();
  else if (typeof planetOrId === 'object') {
   id = String(planetOrId.id || '').toLowerCase();
   theme = String(planetOrId.theme || '').toLowerCase();
   biome = String(planetOrId.biome || '').toLowerCase();
   type = String(planetOrId.type || '').toLowerCase();
   name = String(planetOrId.name || '').toLowerCase();
  }
  if (PRESETS[id]) return id;
  var all = id + ' ' + theme + ' ' + biome + ' ' + type + ' ' + name;
  if (/(cryo|frozen|hazard|enceladus|ice_moon)/.test(all)) return 'enceladus_cryo';
  if (/(cimmeria|othala|asgard|nordic|europa|\bice\b|snow|frost|camelot)/.test(all)) return 'europa_ice';
  if (/(chulak|eden|alpha|kepler|lush|jungle|forest|serenno|hadante)/.test(all)) return 'kepler_lush';
  if (/(nox|mystic|tollan|diplomatic|sanctuary|kheb|trappist|vis_uban|langara)/.test(all)) return 'trappist_vista';
  if (/(abydos|hanka|edora|desert|sand|dune|dakara|vorash|proclarush|volcanic)/.test(all)) {
   if (/(orbital|ruins|ancient|richat)/.test(all) && !/abydos|hanka|edora/.test(id)) return 'richat_orbit';
   return 'abydos_dunes';
  }
  if (/(richat|ancient|ruins|orbital|temple|p3r272)/.test(all)) return 'richat_orbit';
  if (/(orbit1|deep_space|deep|space|pegasus|flag|hatak|ha'tak|kallana|nexus|ori|sgc)/.test(all)) {
   return /(nebula|carina|ori|kallana|pegasus)/.test(all) ? 'carina_cliffs' : 'deep_field';
  }
  return 'carina_cliffs';
 }

 function fit40(s) { s = String(s || ''); return s.length > 40 ? s.slice(0, 40) : s + ' '.repeat(40 - s.length); }
 function badgeRow(txt) {
  var inn = (' ' + txt + ' ').slice(0, 38), pad = 38 - inn.length, l = Math.floor(pad / 2);
  return '+' + '-'.repeat(l) + inn + '-'.repeat(pad - l) + '+';
 }

 function getAsciiBackdrop(presetId, opts) {
  var pid = PRESETS[presetId] ? presetId : 'carina_cliffs', p = PRESETS[pid], o = opts || {};
  var rng = createSeededRng(String(o.seed !== undefined ? o.seed : pid) + ':' + pid);
  var tp = Math.floor((Number(o.timeMs) || 0) / 500);
  var rows = [badgeRow(p.nasaCatalog + ' | ' + pid.toUpperCase())];
  for (var y = 1; y <= 10; y++) {
   var ch = '';
   for (var x = 0; x < 38; x++) {
    var r = rng();
    if (pid === 'abydos_dunes') {
     var dh = 6 + Math.round(Math.sin((x + tp) * 0.24) * 1.6);
     ch += y < 4 ? (x === 30 && y === 2 ? 'O' : r > 0.94 ? '.' : ' ') : y < dh ? (y === dh - 1 ? '~' : ' ') : (y === dh ? '/' : r > 0.65 ? '=' : ':');
    } else if (pid === 'richat_orbit') {
     var dx = (x - 19) * 0.65, dy = (y - 5.5) * 1.4, dist = Math.sqrt(dx * dx + dy * dy), ring = Math.abs((dist % 2.3) - 1.15);
     ch += dist < 6.5 ? (ring < 0.35 ? 'O' : ring < 0.7 ? ':' : '.') : (r > 0.93 ? '*' : ' ');
    } else if (pid === 'kepler_lush') {
     var hi = 5 + Math.round(Math.sin(x * 0.3) * 1.3);
     ch += y < hi ? (r > 0.93 ? '*' : ' ') : y < 8 ? (x % 3 === 0 ? '^' : '#') : ((x + tp) % 4 === 0 ? '~' : '-');
    } else if (pid === 'trappist_vista') {
     ch += (y === 2 && (x === 10 || x === 24)) ? 'O' : (y === 3 && x === 17) ? 'o' : y < 6 ? (r > 0.9 ? '.' : ' ') : y < 8 ? ((x + y) % 5 === 0 ? '~' : '.') : (r > 0.5 ? '=' : '~');
    } else if (pid === 'carina_cliffs') {
     var cl = 5 + Math.round(Math.sin(x * 0.22 + 1) * 2.2);
     ch += y < cl ? (r > 0.88 ? '*' : r > 0.78 ? '.' : ' ') : y === cl ? '^' : (r > 0.55 ? '#' : '%');
    } else if (pid === 'deep_field') {
     var ldx = x - 19, ldy = (y - 5.5) * 2, ld = Math.sqrt(ldx * ldx + ldy * ldy);
     ch += (Math.abs(ld - 6.5) < 0.7 && x % 2 === 0) ? ')' : (r > 0.92 ? '+' : r > 0.82 ? '*' : r > 0.7 ? '.' : ' ');
    } else if (pid === 'europa_ice') {
     var cr = ((x * 3 + y * 5) % 11 === 0) || ((x * 2 - y * 4 + 40) % 13 === 0);
     ch += y < 4 ? (r > 0.92 ? '.' : ' ') : (cr ? '/' : r > 0.6 ? '=' : '-');
    } else {
     var pl = (x === 10 || x === 19 || x === 28) && y >= (2 + ((tp + x) % 2)) && y <= 8;
     ch += pl ? '|' : y > 8 ? '#' : (r > 0.9 ? '*' : ' ');
    }
   }
   rows.push(fit40('|' + ch + '|'));
  }
  rows.push(badgeRow(p.biome.toUpperCase() + ' · PD-USGov-NASA'));
  return rows.map(fit40);
 }

 function renderBackdrop(ctx, presetId, width, height, opts) {
  if (!ctx || !(width > 0) || !(height > 0)) {
   return { ok: false, presetId: presetId || 'carina_cliffs', mode: 'pixel', width: width || 0, height: height || 0, drawCalls: 0 };
  }
  var pid = PRESETS[presetId] ? presetId : 'carina_cliffs', p = PRESETS[pid], o = opts || {};
  var timeMs = Number(o.timeMs) || 0, seed = o.seed !== undefined ? o.seed : pid, lang = o.lang || 'en', dc = 0;

  if (o.asciiMode) {
   var lines = getAsciiBackdrop(pid, o);
   ctx.fillStyle = '#041008'; ctx.fillRect(0, 0, width, height); dc++;
   var fs = Math.max(8, Math.min(13, Math.floor(Math.min(width / 25, height / 13))));
   ctx.font = fs + 'px monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
   ctx.fillStyle = o.alertLevel === 'red' ? '#ff6b6b' : '#4ade80';
   var lh = Math.max(9, Math.floor(height / 12.6)), ox = Math.max(4, Math.floor((width - 40 * fs * 0.6) / 2));
   for (var li = 0; li < lines.length; li++) { ctx.fillText(lines[li], ox, 3 + li * lh); dc++; }
   return { ok: true, presetId: pid, mode: 'ascii', width: width, height: height, drawCalls: dc };
  }

  var rng = createSeededRng(String(seed) + ':' + pid), tSec = timeMs * 0.001, pal = p.palette;
  var sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, pal.skyTop); sky.addColorStop(0.68, pal.skyBottom); sky.addColorStop(1, pal.horizon);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, width, height); dc++;

  var i, x, y, step;
  if (pid === 'abydos_dunes') {
   var sx = width * 0.78 + Math.sin(tSec * 0.25) * 4, sy = height * 0.24;
   var sun = ctx.createRadialGradient(sx, sy, 3, sx, sy, Math.min(width, height) * 0.42);
   sun.addColorStop(0, pal.glow); sun.addColorStop(0.45, pal.accent); sun.addColorStop(1, 'rgba(0,0,0,0)');
   ctx.fillStyle = sun; ctx.fillRect(0, 0, width, height); dc++;
   for (i = 0; i < 5; i++) {
    var by = height * (0.50 + i * 0.095); ctx.beginPath(); ctx.moveTo(0, by);
    step = Math.max(10, Math.floor(width / 18));
    for (x = 0; x <= width + step; x += step) ctx.lineTo(x, by + Math.sin(x * 0.016 + i * 1.4 + tSec * (0.12 + i * 0.03) + rng() * 0.35) * (10 + i * 3));
    ctx.lineTo(width, height); ctx.lineTo(0, height); ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? pal.horizon : pal.accent; ctx.globalAlpha = 0.55 + i * 0.09; ctx.fill(); ctx.globalAlpha = 1; dc++;
   }
   for (i = 0; i < 12; i++) {
    ctx.beginPath(); ctx.arc((rng() * width + tSec * 8) % width, height * (0.45 + rng() * 0.45), 0.8 + rng() * 1.4, 0, Math.PI * 2);
    ctx.fillStyle = pal.glow; ctx.globalAlpha = 0.28; ctx.fill(); ctx.globalAlpha = 1; dc++;
   }
  } else if (pid === 'richat_orbit') {
   var cx = width * 0.52, cy = height * 0.54, maxR = Math.min(width, height) * 0.44;
   for (i = 0; i < 8; i++) {
    ctx.beginPath(); ctx.arc(cx, cy, ((i + 1) / 8) * maxR + Math.sin(tSec + i) * 1.2, 0, Math.PI * 2);
    ctx.strokeStyle = i % 2 === 0 ? pal.accent : pal.glow; ctx.lineWidth = 1.2 + (i % 3) * 0.7;
    ctx.globalAlpha = 0.32 + i * 0.07; ctx.stroke(); ctx.globalAlpha = 1; dc++;
   }
   for (i = 0; i < 16; i++) {
    ctx.beginPath(); ctx.arc(rng() * width, rng() * height * 0.42, 0.6 + rng() * 1.2, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff'; ctx.globalAlpha = 0.4 + 0.3 * Math.sin(tSec * 2 + i); ctx.fill(); ctx.globalAlpha = 1; dc++;
   }
  } else if (pid === 'kepler_lush') {
   var ks = ctx.createRadialGradient(width * 0.25, height * 0.28, 4, width * 0.25, height * 0.28, height * 0.45);
   ks.addColorStop(0, pal.glow); ks.addColorStop(1, 'rgba(0,0,0,0)');
   ctx.fillStyle = ks; ctx.fillRect(0, 0, width, height); dc++;
   for (i = 0; i < 4; i++) {
    var hy = height * (0.48 + i * 0.11); ctx.beginPath(); ctx.moveTo(0, hy);
    step = Math.max(12, Math.floor(width / 16));
    for (x = 0; x <= width + step; x += step) ctx.lineTo(x, hy + Math.sin(x * 0.02 + i * 1.7 + tSec * 0.15) * (9 + i * 2));
    ctx.lineTo(width, height); ctx.lineTo(0, height); ctx.closePath();
    ctx.fillStyle = i < 2 ? pal.horizon : pal.accent; ctx.globalAlpha = 0.65 + i * 0.08; ctx.fill(); ctx.globalAlpha = 1; dc++;
   }
   for (i = 0; i < 14; i++) {
    var tx = rng() * width, ty = height * (0.56 + rng() * 0.25);
    ctx.beginPath(); ctx.moveTo(tx, ty - 11); ctx.lineTo(tx - 4, ty); ctx.lineTo(tx + 4, ty); ctx.closePath();
    ctx.fillStyle = '#0e3b2c'; ctx.fill(); dc++;
   }
  } else if (pid === 'trappist_vista') {
   for (i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.arc(width * (0.18 + i * 0.21), height * (0.20 + (i % 2) * 0.08) + Math.sin(tSec * 0.5 + i) * 1.5, 6 + i * 3.5, 0, Math.PI * 2);
    ctx.fillStyle = i === 1 ? pal.glow : pal.accent; ctx.globalAlpha = 0.55; ctx.fill(); ctx.globalAlpha = 1; dc++;
   }
   var mist = ctx.createLinearGradient(0, height * 0.52, 0, height);
   mist.addColorStop(0, 'rgba(255,209,243,0.18)'); mist.addColorStop(1, pal.skyTop);
   ctx.fillStyle = mist; ctx.fillRect(0, height * 0.52, width, height * 0.48); dc++;
   for (i = 0; i < 14; i++) {
    var ry = height * (0.62 + i * 0.025); ctx.beginPath();
    ctx.moveTo(width * 0.1 + Math.sin(tSec + i) * 10, ry); ctx.lineTo(width * 0.9 - Math.cos(tSec + i) * 10, ry);
    ctx.strokeStyle = pal.glow; ctx.globalAlpha = 0.22; ctx.stroke(); ctx.globalAlpha = 1; dc++;
   }
  } else if (pid === 'carina_cliffs') {
   var neb = ctx.createRadialGradient(width * 0.62, height * 0.36, 4, width * 0.62, height * 0.36, width * 0.55);
   neb.addColorStop(0, pal.glow); neb.addColorStop(0.5, pal.accent); neb.addColorStop(1, 'rgba(0,0,0,0)');
   ctx.fillStyle = neb; ctx.globalAlpha = 0.35; ctx.fillRect(0, 0, width, height); ctx.globalAlpha = 1; dc++;
   for (i = 0; i < 4; i++) {
    var cy0 = height * (0.38 + i * 0.14); ctx.beginPath(); ctx.moveTo(0, cy0);
    step = Math.max(10, Math.floor(width / 20));
    for (x = 0; x <= width + step; x += step) ctx.lineTo(x, cy0 + Math.sin(x * 0.024 + i * 1.9 + tSec * 0.18) * (14 + i * 4));
    ctx.lineTo(width, height); ctx.lineTo(0, height); ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? pal.horizon : pal.accent; ctx.globalAlpha = 0.45 + i * 0.12; ctx.fill(); ctx.globalAlpha = 1; dc++;
   }
   for (i = 0; i < 20; i++) {
    ctx.beginPath(); ctx.arc(rng() * width, rng() * height * 0.65, 0.7 + rng() * 1.5, 0, Math.PI * 2);
    ctx.fillStyle = i % 4 === 0 ? pal.glow : '#ffffff'; ctx.globalAlpha = 0.45 + 0.4 * Math.sin(tSec * 2.3 + i); ctx.fill(); ctx.globalAlpha = 1; dc++;
   }
  } else if (pid === 'deep_field') {
   var lcx = width * 0.5, lcy = height * 0.5;
   for (i = 0; i < 6; i++) {
    var a0 = (i / 6) * Math.PI * 2 + tSec * 0.08;
    ctx.beginPath(); ctx.arc(lcx, lcy, Math.min(width, height) * (0.24 + (i % 3) * 0.09), a0, a0 + 0.55);
    ctx.strokeStyle = i % 2 === 0 ? pal.glow : pal.accent; ctx.lineWidth = 1.6; ctx.globalAlpha = 0.65; ctx.stroke(); ctx.globalAlpha = 1; dc++;
   }
   for (i = 0; i < 8; i++) {
    ctx.beginPath(); var gx = rng() * width, gy = rng() * height;
    if (ctx.ellipse) ctx.ellipse(gx, gy, 5 + rng() * 11, 2 + rng() * 4, rng() * Math.PI, 0, Math.PI * 2);
    else ctx.arc(gx, gy, 4 + rng() * 4, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 === 0 ? pal.accent : pal.glow; ctx.globalAlpha = 0.35; ctx.fill(); ctx.globalAlpha = 1; dc++;
   }
   for (i = 0; i < 24; i++) {
    ctx.beginPath(); ctx.arc(rng() * width, rng() * height, 0.5 + rng() * 1.3, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff'; ctx.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(tSec + i)); ctx.fill(); ctx.globalAlpha = 1; dc++;
   }
  } else if (pid === 'europa_ice') {
   for (i = 0; i < 3; i++) {
    var iy = height * (0.54 + i * 0.14); ctx.beginPath(); ctx.moveTo(0, iy);
    step = Math.max(12, Math.floor(width / 14));
    for (x = 0; x <= width + step; x += step) ctx.lineTo(x, iy + Math.sin(x * 0.018 + i * 2) * 8);
    ctx.lineTo(width, height); ctx.lineTo(0, height); ctx.closePath();
    ctx.fillStyle = i === 0 ? pal.horizon : '#c9e2f2'; ctx.globalAlpha = 0.35 + i * 0.16; ctx.fill(); ctx.globalAlpha = 1; dc++;
   }
   for (i = 0; i < 14; i++) {
    var fx = rng() * width, fy = height * (0.48 + rng() * 0.45);
    ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + (rng() - 0.5) * 70, fy + (rng() - 0.5) * 40); ctx.lineTo(fx + (rng() - 0.5) * 110, fy + (rng() - 0.5) * 60);
    ctx.strokeStyle = i % 3 === 0 ? pal.accent : pal.glow; ctx.lineWidth = 1 + rng() * 1.6;
    ctx.globalAlpha = 0.5 + 0.25 * Math.sin(tSec * 1.4 + i); ctx.stroke(); ctx.globalAlpha = 1; dc++;
   }
  } else {
   for (i = 0; i < 20; i++) {
    ctx.beginPath(); ctx.arc(rng() * width, rng() * height * 0.65, 0.5 + rng() * 1.2, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff'; ctx.globalAlpha = 0.4 + 0.3 * Math.sin(tSec * 2 + i); ctx.fill(); ctx.globalAlpha = 1; dc++;
   }
   for (i = 0; i < 6; i++) {
    var px = width * (0.24 + i * 0.105), ph = height * (0.34 + 0.16 * Math.sin(tSec * 1.8 + i * 1.1) + rng() * 0.12), sp = 6 + Math.abs(Math.cos(tSec + i)) * 8;
    ctx.beginPath(); ctx.moveTo(px, height * 0.86); ctx.lineTo(px - sp, height * 0.86 - ph); ctx.lineTo(px + sp, height * 0.86 - ph); ctx.closePath();
    ctx.fillStyle = pal.glow; ctx.globalAlpha = 0.22 + 0.14 * Math.abs(Math.sin(tSec * 1.5 + i)); ctx.fill(); ctx.globalAlpha = 1; dc++;
   }
   ctx.beginPath(); ctx.arc(width * 0.5, height * 1.32, Math.max(width, height) * 0.58, Math.PI * 1.1, Math.PI * 1.9);
   ctx.fillStyle = pal.horizon; ctx.fill(); ctx.strokeStyle = pal.glow; ctx.lineWidth = 2; ctx.stroke(); dc += 2;
  }

  if (o.scanlines) { ctx.fillStyle = 'rgba(0,0,0,0.12)'; for (y = 0; y < height; y += 4) ctx.fillRect(0, y, width, 1); dc++; }
  if (o.alertLevel === 'yellow' || o.alertLevel === 'red' || o.alertLevel > 0) {
   ctx.strokeStyle = (o.alertLevel === 'red' || o.alertLevel >= 3) ? '#ef4444' : '#f59e0b';
   ctx.lineWidth = 2; ctx.strokeRect(2, 2, width - 4, height - 4); dc++;
  }
  if (o.showHud) {
   ctx.fillStyle = 'rgba(5,10,20,0.62)'; ctx.fillRect(0, height - 18, width, 18);
   ctx.font = '10px monospace'; ctx.fillStyle = pal.glow; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
   ctx.fillText(p.nasaCatalog + ' · ' + p.sourceAgency + ' · ' + t(lang, 'nasaCredit'), 6, height - 9); dc += 2;
  }
  return { ok: true, presetId: pid, mode: 'pixel', width: width, height: height, drawCalls: dc };
 }

 function t(lang, key) {
  var l = (typeof lang === 'string' && I18N[lang.toLowerCase()]) ? lang.toLowerCase() : 'en';
  var tbl = I18N[l] || I18N.en;
  if (tbl && Object.prototype.hasOwnProperty.call(tbl, key)) return tbl[key];
  if (I18N.en && Object.prototype.hasOwnProperty.call(I18N.en, key)) return I18N.en[key];
  return String(key || '');
 }

 var PLANET_BACKDROPS = { PRESETS: PRESETS, createSeededRng: createSeededRng, getPresetForPlanet: getPresetForPlanet, renderBackdrop: renderBackdrop, getAsciiBackdrop: getAsciiBackdrop, I18N: I18N, t: t };
 if (typeof module !== 'undefined' && module.exports) module.exports = PLANET_BACKDROPS;
 if (global) global.PLANET_BACKDROPS = PLANET_BACKDROPS;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this));
