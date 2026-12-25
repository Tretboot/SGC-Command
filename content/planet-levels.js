'use strict';
// ===================== SGC COMMAND v0.51 – Taktische Planeten-Level (Phase 6.6) =====================
// Quelle: Benchmark-Kandidat P1 (Qwen4-35B-A3B MTP3 @ temp 0.5, Run 20261223-201535, 19/23 —
// bester P1-Wert), integriert gemäß references/BENCHMARK-LOG.md §4:
//   - Objective-/Hazard-Fixes: chulak obj2 (4,11)→(6,11), chulak hazard (12,7)→(12,9);
//     cimmeria obj1 (8,2)→(6,2), obj2 (20,10)→(18,10)  (lagen auf Struktur-Tiles = blocking)
//   - Fit-Prüfung: 24×16-Raster passt in expandBattleMap (64×48-World, zentriert);
//     Tile-Mapping 0→'.', 1→'H' (passable schwere Deckung), 2/3→'~', 4→'#';
//     Cover-Overlay l/H; Gate-Anker je Level (GG); generateLevel/validateLevel übernommen.
const PLANET_LEVELS = (function () {
  function hashSeed(s) {
    s = String(s);
    var h = 0;
    for (var i = 0; i < s.length; i++) { h = ((h << 5) - h + s.charCodeAt(i)) | 0; }
    return h >>> 0;
  }
  function mulberry32(a) {
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function ri(rng, lo, hi) { return lo + Math.floor(rng() * (hi - lo + 1)); }
  function isWalk(t) { return t === 0 || t === 2 || t === 14 || t === 15 || t === 16; }
  function bfs(grid, w, h, sx, sy) {
    var vis = [];
    for (var i = 0; i < h; i++) { vis[i] = new Uint8Array(w); }
    var q = [[sx, sy]];
    vis[sy][sx] = 1;
    var dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
    while (q.length > 0) {
      var c = q.shift();
      for (var d = 0; d < 4; d++) {
        var nx = c[0] + dirs[d][0], ny = c[1] + dirs[d][1];
        if (nx >= 0 && nx < w && ny >= 0 && ny < h && !vis[ny][nx] && isWalk(grid[ny][nx])) { vis[ny][nx] = 1; q.push([nx, ny]); }
      }
    }
    return vis;
  }
  // v0.62 (N21): Section-Builder — deterministische Innenraum-Raster (Zeilen-Strings)
  function mkRows(w, h, ch) {
    var g = [];
    for (var y = 0; y < h; y++) { var r = []; for (var x = 0; x < w; x++) r.push(ch); g.push(r.join('')); }
    return g;
  }
  function carveHr(g, x1, x2, y, ch) {
    var lo = Math.max(0, Math.min(x1, x2)), hi = Math.min(g[0].length - 1, Math.max(x1, x2));
    g[y] = g[y].slice(0, lo) + new Array(hi - lo + 2).join(ch) + g[y].slice(hi + 1);
  }
  function carveVr(g, y1, y2, x, ch) {
    var lo = Math.max(0, Math.min(y1, y2)), hi = Math.min(g.length - 1, Math.max(y1, y2));
    for (var y = lo; y <= hi; y++) g[y] = g[y].slice(0, x) + ch + g[y].slice(x + 1);
  }
  function stampR(g, x, y, ch) { if (g[y]) g[y] = g[y].slice(0, x) + ch + g[y].slice(x + 1); }
  // v0.66 (N26): Sketch→Tiles-Konverter für handgebaute Level — '.' offen, 'c' Deckung (begehbar),
  // 'L' tiefer Riss/Lava/Pool (Blocker), 'X' Gebäude (Blocker). Zeilen werden auf 24 Spalten normalisiert.
  function tilesFromSketch(sketch) {
    var map = { '.': 0, 'c': 1, 'L': 3, 'X': 4 };
    return sketch.map(function (line) {
      var row = [];
      for (var x = 0; x < 24; x++) { var t = map[line.charAt(x)]; row.push(t === undefined ? 0 : t); }
      return row;
    });
  }
  // v0.62 (N22): Konnektivitäts-Validierung — keine versperrten Wege.
  // LEVELS (numeric): BFS vom Spawn → alle Objectives/Hazards erreichbar.
  // Zeilen (Sections/MAPS): BFS ab erster Link-Kachel → alle Links erreichbar;
  // dazu Pocket-Check: ≥90% der begehbaren Zellen in einer Komponente.
  function validateConnectivity(src) {
    var errors = [];
    var dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
    try {
      var isLink = function (ch) { return ch === 'D' || ch === 'C' || ch === 'R'; };
      var walkCh = function (ch) { return ch === '.' || ch === 'l' || ch === 'H' || ch === 'b' || ch === '=' || ch === 'p' || isLink(ch); };
      if (src && src.tiles && src.spawns) {
        var w = src.size.w, h = src.size.h, g = src.tiles;
        var s0 = src.spawns[0];
        if (!s0 || !isWalk(g[s0.y][s0.x])) { errors.push('Spawn not walkable'); return { ok: false, errors: errors }; }
        var vis = [], q = [[s0.x, s0.y]];
        for (var i = 0; i < h; i++) vis[i] = new Uint8Array(w);
        vis[s0.y][s0.x] = 1;
        while (q.length) {
          var c = q.shift();
          for (var d = 0; d < 4; d++) {
            var nx = c[0] + dirs[d][0], ny = c[1] + dirs[d][1];
            if (nx >= 0 && ny >= 0 && nx < w && ny < h && !vis[ny][nx] && isWalk(g[ny][nx])) { vis[ny][nx] = 1; q.push([nx, ny]); }
          }
        }
        (src.objectives || []).forEach(function (o) { if (!vis[o.y] || !vis[o.y][o.x]) errors.push('Objective ' + o.x + ',' + o.y + ' unreachable'); });
        (src.hazards || []).forEach(function (hz) { if (isWalk(g[hz.y][hz.x]) && (!vis[hz.y] || !vis[hz.y][hz.x])) errors.push('Hazard ' + hz.x + ',' + hz.y + ' unreachable'); });
        return { ok: errors.length === 0, errors: errors };
      }
      if (Array.isArray(src) && src.length) {
        var W2 = Math.max.apply(null, src.map(function (r) { return r.length; })), H2 = src.length;
        var starts = [], links = [];
        for (var y2 = 0; y2 < H2; y2++) for (var x2 = 0; x2 < src[y2].length; x2++) {
          var ch2 = src[y2][x2];
          if (isLink(ch2)) { starts.push([x2, y2]); links.push([x2, y2]); }
        }
        var start = starts.length ? starts[0] : null;
        if (!start) {
          for (var y3 = 0; y3 < H2 && !start; y3++) for (var x3 = 0; x3 < src[y3].length && !start; x3++) if (walkCh(src[y3][x3])) start = [x3, y3];
        }
        if (!start) { errors.push('No walkable cell'); return { ok: false, errors: errors }; }
        var vis2 = [], q2 = [start];
        for (var j = 0; j < H2; j++) vis2[j] = new Uint8Array(W2);
        vis2[start[1]][start[0]] = 1;
        while (q2.length) {
          var c2 = q2.shift();
          for (var d2 = 0; d2 < 4; d2++) {
            var mx = c2[0] + dirs[d2][0], my = c2[1] + dirs[d2][1];
            if (mx >= 0 && my >= 0 && mx < W2 && my < H2 && mx < src[my].length && !vis2[my][mx] && walkCh(src[my][mx])) { vis2[my][mx] = 1; q2.push([mx, my]); }
          }
        }
        links.forEach(function (lk) { if (!vis2[lk[1]][lk[0]]) errors.push('Link ' + lk[0] + ',' + lk[1] + ' unreachable'); });
        var tot = 0, reach = 0;
        for (var y4 = 0; y4 < H2; y4++) for (var x4 = 0; x4 < src[y4].length; x4++) {
          if (walkCh(src[y4][x4])) { tot++; if (vis2[y4][x4]) reach++; }
        }
        if (tot > 0 && reach / tot < 0.9) errors.push('Disconnected pockets: ' + reach + '/' + tot);
        return { ok: errors.length === 0, errors: errors };
      }
    } catch (e) { errors.push('Exception: ' + e.message); }
    return { ok: errors.length === 0, errors: errors };
  }

  function shipCorridorRows() {
    var g = mkRows(24, 16, '#');
    carveHr(g, 1, 22, 7, '.'); carveHr(g, 1, 22, 8, '.'); carveHr(g, 1, 22, 9, '.');
    carveVr(g, 3, 7, 5, '.'); carveVr(g, 8, 12, 18, '.');
    carveHr(g, 3, 7, 3, '.'); carveHr(g, 16, 20, 12, '.');
    stampR(g, 8, 8, 'l'); stampR(g, 15, 8, 'l'); stampR(g, 12, 7, 'H'); stampR(g, 12, 9, 'H');
    stampR(g, 5, 4, 'H'); stampR(g, 18, 10, 'l');
    stampR(g, 1, 8, 'D'); stampR(g, 22, 8, 'D');
    return g;
  }
  function shipBridgeRows() {
    var g = mkRows(24, 16, '#');
    carveHr(g, 4, 19, 4, '.'); carveHr(g, 4, 19, 5, '.');
    carveHr(g, 5, 18, 8, '.'); carveHr(g, 5, 18, 9, '.'); carveHr(g, 5, 18, 10, '.');
    carveVr(g, 5, 14, 12, '.');
    stampR(g, 6, 4, 'H'); stampR(g, 9, 4, 'H'); stampR(g, 14, 4, 'H'); stampR(g, 17, 4, 'H');
    stampR(g, 7, 9, 'l'); stampR(g, 16, 9, 'l');
    stampR(g, 12, 14, 'D');
    stampR(g, 12, 5, 'R'); // v0.62 (N21): Not-Ringtransporter auf der Brücke
    return g;
  }
  function vestaCaveRows() {
    var g = mkRows(24, 16, '#');
    carveHr(g, 1, 6, 8, '.'); carveVr(g, 4, 8, 6, '.'); carveHr(g, 6, 12, 4, '.');
    carveVr(g, 4, 11, 12, '.'); carveHr(g, 12, 18, 11, '.'); carveVr(g, 8, 11, 18, '.'); carveHr(g, 18, 22, 8, '.');
    carveHr(g, 8, 9, 7, '~'); carveHr(g, 14, 15, 12, '~'); carveHr(g, 19, 20, 5, '~');
    stampR(g, 4, 8, 'l'); stampR(g, 9, 4, 'H'); stampR(g, 15, 11, 'l'); stampR(g, 20, 8, 'l');
    stampR(g, 1, 8, 'C'); stampR(g, 22, 8, 'C');
    return g;
  }
  function vestaPlantRows() {
    var g = mkRows(24, 16, '#');
    carveHr(g, 2, 21, 3, '.'); carveHr(g, 2, 21, 4, '.');   // Upper-Korridor
    carveVr(g, 3, 14, 12, '.');                              // Hauptachse
    carveHr(g, 4, 20, 8, '.'); carveHr(g, 4, 20, 12, '.');   // Säle (über Achse verbunden)
    // Konsolen auf begehbaren Zellen (blockieren nie)
    stampR(g, 6, 8, 'H'); stampR(g, 9, 8, 'H'); stampR(g, 15, 8, 'H'); stampR(g, 18, 8, 'H');
    stampR(g, 7, 12, 'l'); stampR(g, 16, 12, 'l');
    stampR(g, 12, 14, 'D'); stampR(g, 2, 4, 'D');
    return g;
  }
  function pelagosWreckRows() {
    var g = mkRows(24, 16, '#');
    carveVr(g, 4, 14, 12, '.');
    carveHr(g, 4, 11, 6, '.'); carveHr(g, 13, 20, 6, '.');
    carveHr(g, 4, 11, 11, '.'); carveHr(g, 13, 20, 11, '.');
    carveHr(g, 16, 20, 3, '.');
    carveVr(g, 3, 6, 18, '.'); // v0.62 (N22): Nische an den Korridor anschließen (Konnektivität)
    carveHr(g, 5, 8, 3, '~'); carveHr(g, 17, 19, 8, '~'); carveHr(g, 6, 8, 13, '~');
    stampR(g, 9, 6, 'H'); stampR(g, 15, 11, 'H'); stampR(g, 10, 11, 'l'); stampR(g, 14, 6, 'l');
    stampR(g, 12, 14, 'D');
    return g;
  }
  // v0.66 (N26): Solenne — Eispalast-Grotte (gewundener Eis-Canyon mit Frostpools, C-Eingänge)
  function solenneGrottoRows() {
    var g = mkRows(24, 16, '#');
    carveHr(g, 1, 6, 8, '.'); carveVr(g, 4, 8, 5, '.'); carveHr(g, 5, 11, 4, '.');
    carveVr(g, 4, 11, 11, '.'); carveHr(g, 11, 17, 11, '.'); carveVr(g, 8, 11, 17, '.'); carveHr(g, 17, 22, 8, '.');
    carveHr(g, 7, 9, 7, '~'); carveHr(g, 13, 15, 12, '~');
    stampR(g, 3, 8, 'l'); stampR(g, 8, 4, 'H'); stampR(g, 14, 11, 'l'); stampR(g, 20, 8, 'l');
    stampR(g, 1, 8, 'C'); stampR(g, 22, 8, 'C');
    return g;
  }
  // v0.66 (N26): Vyra — Antikes Kristall-Gewölbe (Zwei-Saal-Grundriss mit Mittelachse, D-Eingänge)
  function vyraVaultRows() {
    var g = mkRows(24, 16, '#');
    carveHr(g, 2, 9, 3, '.'); carveHr(g, 14, 21, 3, '.');
    carveVr(g, 3, 12, 6, '.'); carveVr(g, 3, 12, 17, '.');
    carveHr(g, 4, 20, 8, '.');
    carveVr(g, 8, 14, 12, '.');
    carveHr(g, 6, 17, 12, '.');
    stampR(g, 8, 8, 'H'); stampR(g, 15, 8, 'H'); stampR(g, 11, 12, 'l'); stampR(g, 14, 12, 'l');
    stampR(g, 4, 3, 'l'); stampR(g, 19, 3, 'l');
    stampR(g, 12, 14, 'D'); stampR(g, 2, 3, 'D');
    return g;
  }
  // v0.66 (N26): Delmak — Zitadellen-Kasernen (Festungs-Halle mit Seitentrakts, D-Eingang)
  function delmakKeepRows() {
    var g = mkRows(24, 16, '#');
    carveHr(g, 3, 20, 4, '.'); carveHr(g, 3, 20, 5, '.');
    carveVr(g, 4, 14, 12, '.');
    carveHr(g, 5, 9, 9, '.'); carveHr(g, 14, 19, 9, '.');
    carveVr(g, 5, 9, 6, '.'); carveVr(g, 5, 9, 17, '.');
    stampR(g, 8, 4, 'H'); stampR(g, 15, 4, 'H'); stampR(g, 7, 9, 'l'); stampR(g, 16, 9, 'l');
    stampR(g, 12, 14, 'D');
    return g;
  }

  var BIOMES = {
    desert: { name: 'Wüste', nameEn: 'Desert' },
    jungle: { name: 'Dschungel', nameEn: 'Jungle' },
    ice: { name: 'Eiswelt', nameEn: 'Ice World' },
    // v0.62 (N20): Neue Biome
    ash: { name: 'Aschewelt', nameEn: 'Ash World' },
    ocean: { name: 'Archipel', nameEn: 'Archipelago' },
    ship: { name: 'Raumschiff', nameEn: 'Starship' },
    // v0.66 (N26): Neue Biome
    aurora: { name: 'Polarlichtwelt', nameEn: 'Aurora World' },
    crystal: { name: 'Kristallwelt', nameEn: 'Crystal World' },
    volcanic: { name: 'Vulkanwelt', nameEn: 'Volcanic World' }
  };
  var LEVELS = {
    "abydos": {"id":"abydos-village","planetId":"abydos","name":"Das Dorf am Fluss","nameEn":"The Village by the River","biome":"desert","size":{"w":24,"h":16},"tiles":[[0,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,1,1,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,1],[0,0,0,1,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,1,1,0,0,0,0],[0,0,0,0,0,0,0,0,4,4,4,0,0,0,0,0,0,0,1,0,0,0,0,0],[0,0,0,0,0,0,0,0,4,4,4,2,2,0,0,0,0,0,0,0,0,0,0,0],[0,0,1,0,0,0,0,0,4,4,4,2,2,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,2,2,0,1,1,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,2,2,0,1,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,1,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,1,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,1,1,0,0],[0,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,1,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,0]],"spawns":[{"x":1,"y":1,"team":"sg1"},{"x":22,"y":14,"team":"sg1"}],"objectives":[{"x":9,"y":4,"type":"rescue","desc":"Sha're befreien","descEn":"Rescue Sha're"},{"x":5,"y":14,"type":"destroy","desc":"Das Dorf-Depot sprengen","descEn":"Destroy the village depot"}],"hazards":[{"x":15,"y":6,"type":"snake"},{"x":6,"y":12,"type":"quicksand"}],"cover":[{"x":8,"y":8,"level":"half"},{"x":13,"y":3,"level":"full"},{"x":17,"y":10,"level":"half"},{"x":4,"y":5,"level":"full"}],"pois":[{"x":9,"y":6,"name":"Goa'uld-Tempel","nameEn":"Go'uld Temple"},{"x":11,"y":8,"name":"Flussufer","nameEn":"River Bank"},{"x":4,"y":13,"name":"Kasuk's Hütte","nameEn":"Kasuf's Hut"}],"meta":{"faction":"Jaffa (Ra)","threat":4,"desc":"Das Dorf von Kasuf am Nil-Fluss auf Abydos. Ra's Jaffa patrouillieren zwischen Tempel und Dorf.","descEn":"Kasuf's village along the Nile river on Abydos. Ra's Jaffa patrol between temple and village.","address":"27-7-15-32-12-30"},"gate":[1,1]},
    "chulak": {"id":"chulak-outpost","planetId":"chulak","name":"Apophis' Außenposten","nameEn":"Apophis' Outpost","biome":"jungle","size":{"w":24,"h":16},"tiles":[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,1,0,0,0,0,0,1,0,0,1,0,0,4,4,4,4,0,0,0,0],[0,0,0,1,0,0,1,0,0,1,0,0,1,0,0,0,4,4,4,4,0,1,0,0],[0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,4,4,4,4,1,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,1,0,0],[0,0,1,0,0,1,0,0,1,0,0,1,4,4,1,0,0,1,0,0,1,0,0,0],[0,0,0,0,1,0,0,0,0,0,0,0,4,4,0,0,1,0,0,1,0,0,0,0],[0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,1,0,0],[0,0,1,4,4,4,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,0],[0,0,0,4,4,4,0,0,0,0,1,0,0,1,0,0,1,0,0,1,0,0,0,0],[0,0,0,4,4,4,1,0,0,1,0,0,1,0,0,0,0,0,1,0,0,1,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],"spawns":[{"x":1,"y":14,"team":"sg1"}],"objectives":[{"x":17,"y":5,"type":"destroy","desc":"Den Goa'uld-Außenposten sprengen","descEn":"Destroy the Goa'uld outpost"},{"x":6,"y":11,"type":"retrieve","desc":"Teal'cs persönliche Gegenstände bergen","descEn":"Retrieve Teal'c's personal belongings"}],"hazards":[{"x":12,"y":9,"type":"radiation"}],"cover":[{"x":10,"y":6,"level":"half"},{"x":15,"y":9,"level":"full"},{"x":7,"y":13,"level":"half"},{"x":20,"y":3,"level":"full"}],"pois":[{"x":12,"y":12,"name":"Alter Tempel","nameEn":"Ancient Temple"},{"x":17,"y":3,"name":"Apophis' Thronkammer","nameEn":"Apophis' Throne Room"},{"x":4,"y":11,"name":"Teal'cs Heimat","nameEn":"Teal'c's Homestead"}],"meta":{"faction":"Jaffa (Apophis)","threat":4,"desc":"Teal'cs Heimatwelt unter Apophis' Besatzung. Dichter Dschungel und uralte Tempel verdecken den Goa'uld-Außenposten.","descEn":"Teal'c's homeworld under Apophis' occupation. Dense jungle and ancient temples conceal the Goa'uld outpost."},"gate":[1,14]},
    "cimmeria": {"id":"cimmeria-asgard","planetId":"cimmeria","name":"Die Asgard-Basis im Eis","nameEn":"The Asgard Base in Ice","biome":"ice","size":{"w":24,"h":16},"tiles":[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,4,4,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,1,1,1,4,4,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,1,3,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,4,0,0],[0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,4,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],"spawns":[{"x":1,"y":1,"team":"sg1"},{"x":1,"y":14,"team":"sg1"}],"objectives":[{"x":6,"y":2,"type":"retrieve","desc":"Asgard-Datenkristall bergen","descEn":"Retrieve the Asgard data crystal"},{"x":18,"y":10,"type":"destroy","desc":"Thor's Waffensystem zerstören","descEn":"Destroy Thor's weapon system"}],"hazards":[{"x":12,"y":9,"type":"coldsnap"},{"x":5,"y":5,"type":"coldsnap"}],"cover":[{"x":10,"y":4,"level":"full"},{"x":16,"y":9,"level":"half"},{"x":6,"y":13,"level":"full"},{"x":20,"y":1,"level":"half"}],"pois":[{"x":8,"y":3,"name":"Asgard-Labor","nameEn":"Asgard Laboratory"},{"x":20,"y":11,"name":"Thor's Kommandozentrum","nameEn":"Thor's Command Center"},{"x":5,"y":9,"name":"Gefrorener See","nameEn":"Frozen Lake"}],"meta":{"faction":"Asgard vs Goa'uld/Thor","threat":5,"desc":"Eisige Welt im Bündnis mit den Asgard. Thor's Truppen bedrohen die Asgard-Forschungsanlage.","descEn":"Icy world allied with the Asgard. Thor's forces threaten the Asgard research facility."},"gate":[1,1]},
    "vesta": {"id":"vesta-geothermal","planetId":"vesta","name":"Aschestille","nameEn":"Ashen Silence","biome":"ash","size":{"w":24,"h":16},"tiles":[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0],[0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,4,4,4,4,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,4,4,4,4,0,0,0,3,3,0,0,0,0,0,0],[0,0,1,0,0,0,0,0,0,4,4,4,4,0,0,0,3,3,0,0,0,1,0,0],[0,0,1,1,0,0,0,0,0,0,4,4,0,0,0,0,0,0,0,0,1,1,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,3,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,3,3,0,0,0,1,1,0,0,0,1,1,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,1,1,0,0,0,1,1,0,0,0,0,3,3,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,3,0,0],[0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],"spawns":[{"x":1,"y":14,"team":"sg1"},{"x":22,"y":1,"team":"sg1"}],"objectives":[{"x":10,"y":3,"type":"destroy","desc":"Geothermale Steuerung zerstören","descEn":"Destroy the geothermal control"},{"x":19,"y":6,"type":"retrieve","desc":"Tok'ra-Forschungsprobe bergen","descEn":"Recover the Tok'ra research sample"}],"hazards":[{"x":6,"y":10,"type":"radiation"},{"x":18,"y":10,"type":"radiation"},{"x":12,"y":13,"type":"quicksand"}],"cover":[{"x":6,"y":5,"level":"half"},{"x":14,"y":8,"level":"full"},{"x":7,"y":11,"level":"half"},{"x":16,"y":13,"level":"full"}],"pois":[{"x":10,"y":6,"name":"Geothermale Anlage","nameEn":"Geothermal Plant"},{"x":16,"y":6,"name":"Lavasee","nameEn":"Lava Lake"},{"x":4,"y":11,"name":"Aschefelder","nameEn":"Ash Fields"}],"meta":{"faction":"Jaffa (Geothermie-Besatzung)","threat":5,"desc":"Vesta Prime — Aschewelt mit geothermaler Anlage; die Jaffa rüsten sie unbemerkt zur Waffenbasis um.","descEn":"Vesta Prime — ash world with a geothermal plant; the Jaffa are covertly converting it into a weapons base.","address":"6-14-22-3-11-27"},"gate":[1,1],"sections":{"cave":{"name":"Lavacröhle","nameEn":"Lava Tube Cave","rows":vestaCaveRows(),"entry":[2,8],"atmo":{"tint":"#0c0a09","alpha":0.45,"parts":"dust"},"music":"planet_cave","enemies":{"jaffa":4}},"plant":{"name":"Geothermie-Kontrollraum","nameEn":"Geothermal Control Room","rows":vestaPlantRows(),"entry":[12,13],"atmo":{"tint":"#164e63","alpha":0.25,"parts":"steam"},"music":"planet_vesta","enemies":{"jaffa":3,"veteran":1}}},"doors":[{"x":2,"y":10,"to":"cave","kind":"cave"},{"x":10,"y":4,"to":"plant"}]},
    "pelagos": {"id":"pelagos-reef","planetId":"pelagos","name":"Gezeiten aus Salz","nameEn":"Tides of Salt","biome":"ocean","size":{"w":24,"h":16},"tiles":[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,2,2,2,0,0,0,3,3,3,0,0,0,2,2,0,0,0,0,1,1,0,0],[0,2,2,0,0,0,0,3,3,3,3,3,0,2,2,2,2,0,0,0,1,1,0,0],[0,2,0,0,0,0,0,3,3,3,3,3,0,2,2,0,0,0,0,0,0,0,0,0],[0,0,0,0,1,1,0,0,3,3,3,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,1,1,1,0,0,0,0,0,0,0,0,4,4,4,4,0,0,0,0,0,0],[0,0,0,1,1,0,0,0,0,0,0,0,0,0,4,4,4,4,0,0,2,2,0,0],[0,0,0,0,0,0,0,0,0,2,2,2,0,0,4,4,4,4,0,2,2,2,2,0],[0,0,0,0,0,0,0,0,2,2,2,2,2,0,0,0,0,0,0,2,2,0,0,0],[0,0,1,0,0,0,0,0,2,2,0,0,2,2,0,0,0,0,0,0,0,0,0,0],[0,0,1,1,0,0,0,0,0,2,2,2,2,0,0,0,1,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,3,3],[0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,3],[0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],"spawns":[{"x":1,"y":14,"team":"sg1"},{"x":22,"y":1,"team":"sg1"}],"objectives":[{"x":16,"y":10,"type":"retrieve","desc":"Fracht des versenkten Kreuzers bergen","descEn":"Recover the sunken cruiser's cargo"},{"x":19,"y":3,"type":"destroy","desc":"Symbionten-Treiber zum Schweigen bringen","descEn":"Silence the symbiote driver"}],"hazards":[{"x":6,"y":4,"type":"radiation"},{"x":12,"y":9,"type":"quicksand"},{"x":19,"y":12,"type":"radiation"}],"cover":[{"x":5,"y":7,"level":"half"},{"x":13,"y":11,"level":"full"},{"x":17,"y":14,"level":"half"},{"x":6,"y":5,"level":"full"}],"pois":[{"x":15,"y":7,"name":"Versenkter Kreuzer","nameEn":"Sunken Cruiser"},{"x":9,"y":3,"name":"Symbioten-Grube","nameEn":"Symbiote Trench"},{"x":3,"y":13,"name":"Riff-Insel","nameEn":"Reef Island"}],"meta":{"faction":"Goa'uld (Symbionten-Crew)","threat":4,"desc":"Pelagos — Archipel-Welt; ein versenkter Kreuzer liegt im Riff, die Flut steigt.","descEn":"Pelagos — archipelago world; a sunken cruiser lies in the reef, the tide is rising.","address":"12-19-7-26-3-15"},"gate":[1,1],"sections":{"wreck":{"name":"Wrack-Inneres","nameEn":"Wreck Interior","rows":pelagosWreckRows(),"entry":[12,13],"atmo":{"tint":"#082f49","alpha":0.35,"parts":"dust"},"music":"planet_pelagos","enemies":{"repl":3,"jaffa":2}}},"doors":[{"x":16,"y":9,"to":"wreck"}]},
    // v0.66 (N26): Solenne — Polarlicht-Terrassen mit Goa'uld-Himmelswerft & Eispalast-Grotte
    "solenne": {"id":"solenne-aurora-terrace","planetId":"solenne","name":"Terrassen des Polarlichts","nameEn":"Terraces of the Aurora","biome":"aurora","size":{"w":24,"h":16},"tiles":tilesFromSketch([
      "...c......LLLL......c...",
      "............LLLL........",
      "..c.......LLLLLL.....c..",
      "....cc....LLLLLL..cc....",
      "....cc.....LLLL...cc....",
      "..............LL........",
      "..cc................cc..",
      "..cc....XXXXXXXX..cc....",
      "........X......X........",
      "........X......X....cc..",
      "....cc..XXXXXXXX........",
      "....cc...............cc.",
      "......c................c",
      "..cc....................",
      "..cc.......cc.......cc..",
      "..................cc...."]),
      "spawns":[{"x":3,"y":1,"team":"sg1"},{"x":22,"y":14,"team":"sg1"}],
      "objectives":[{"x":11,"y":6,"type":"destroy","desc":"Die Himmelswerft sprengen","descEn":"Destroy the sky-dock"},{"x":17,"y":13,"type":"retrieve","desc":"Eiskern-Probe bergen","descEn":"Recover the ice core sample"}],
      "hazards":[{"x":8,"y":5,"type":"coldsnap"},{"x":16,"y":11,"type":"coldsnap"}],
      "cover":[{"x":16,"y":2,"level":"full"},{"x":7,"y":6,"level":"half"},{"x":6,"y":8,"level":"half"},{"x":9,"y":14,"level":"half"}],
      "pois":[{"x":11,"y":7,"name":"Goa'uld-Himmelswerft","nameEn":"Go'uld Sky-Dock"},{"x":12,"y":2,"name":"Eissee","nameEn":"Ice Lake"},{"x":6,"y":12,"name":"Höhlenmund zum Eispalast","nameEn":"Cave Mouth to the Ice Palace"}],
      "meta":{"faction":"Jaffa (Himmelswerft-Besatzung)","threat":5,"desc":"Solenne — Polarlichtwelt mit Gletscherterrassen; unter dem Nordlicht baut eine Goa'uld-Werft eine Himmelsbasis aus.","descEn":"Solenne — aurora world of glacier terraces; beneath the northern lights a Goa'uld shipyard raises a sky base.","address":"7-14-22-3-11-27"},"gate":[1,1],
      "sections":{"grotto":{"name":"Eispalast-Grotte","nameEn":"Ice Palace Grotto","rows":solenneGrottoRows(),"entry":[2,8],"atmo":{"tint":"#0c1a2a","alpha":0.45,"parts":"dust"},"music":"planet_solenne","enemies":{"jaffa":4}}},
      "doors":[{"x":6,"y":12,"to":"grotto","kind":"cave"}]},
    // v0.66 (N26): Vyra — Kristallwelt mit Antikem Gewölbe (Replikatoren-Nest)
    "vyra": {"id":"vyra-crystal-vault","planetId":"vyra","name":"Das Kristallgewölbe","nameEn":"The Crystal Vault","biome":"crystal","size":{"w":24,"h":16},"tiles":tilesFromSketch([
      "..c.................c...",
      "..c....cc.....cc.....c..",
      "..............XXXXXXXX..",
      "..............X......X..",
      "..............X......X..",
      "..............XXXX.XXX..",
      "..cc.....LL.........cc..",
      "..cc....................",
      "......cc....cc.....cc...",
      "..................LL....",
      "..cc................cc..",
      "..cc....cc........cc....",
      "............cc..........",
      "...cc.................c.",
      "....cc..................",
      "....................c..."]),
      "spawns":[{"x":2,"y":13,"team":"sg1"},{"x":22,"y":2,"team":"sg1"}],
      "objectives":[{"x":18,"y":6,"type":"destroy","desc":"Das Kristallgewölbe versiegeln","descEn":"Seal the crystal vault"},{"x":6,"y":10,"type":"retrieve","desc":"Antike Kristallaufladung bergen","descEn":"Recover the Ancient crystal charge"}],
      "hazards":[{"x":9,"y":7,"type":"radiation"},{"x":18,"y":10,"type":"radiation"}],
      "cover":[{"x":10,"y":2,"level":"full"},{"x":4,"y":7,"level":"half"},{"x":14,"y":8,"level":"full"},{"x":8,"y":13,"level":"half"},{"x":16,"y":11,"level":"full"}],
      "pois":[{"x":17,"y":3,"name":"Antikes Kristallgewölbe","nameEn":"Ancient Crystal Vault"},{"x":18,"y":5,"name":"Gewölbe-Eingang","nameEn":"Vault Entrance"},{"x":9,"y":6,"name":"Energieriss","nameEn":"Energy Fissure"}],
      "meta":{"faction":"Replikatoren (Kristall-Fresser)","threat":5,"desc":"Vyra — Kristallwelt; unterirdisch nistet ein Replikator-Schwarm im antiken Kristallgewölbe und frisst die Adern.","descEn":"Vyra — crystal world; underground a Replicator swarm nests in the Ancient crystal vault and devours the veins.","address":"22-14-8-19-35-12"},"gate":[1,14],
      "sections":{"vault":{"name":"Kristall-Gewölbe","nameEn":"Crystal Vault","rows":vyraVaultRows(),"entry":[12,13],"atmo":{"tint":"#2e1065","alpha":0.28,"parts":"steam"},"music":"planet_vyra","enemies":{"drone":4,"repl":2}}},
      "doors":[{"x":18,"y":5,"to":"vault"}]},
    // v0.66 (N26): Delmak — Sokars Zitadelle zwischen Lavaschluchten (Upgrade von Mission 3-7)
    "delmak": {"id":"delmak-fortress","planetId":"delmak","name":"Die Zitadelle von Delmak","nameEn":"The Citadel of Delmak","biome":"volcanic","size":{"w":24,"h":16},"tiles":tilesFromSketch([
      "cc....................cc",
      ".c......................",
      "...c........XXXX........",
      "..cc........XXXX.....cc.",
      "............XXXX........",
      "............XX.X........",
      "..LL................LL..",
      "..LL....cc......cc.LL...",
      "................LL......",
      "..cc..............LL....",
      "..cc....................",
      "......cc....cc..........",
      "......cc................",
      "................cc......",
      "..cc.........cc.....cc..",
      "....................cc.."]),
      "spawns":[{"x":2,"y":2,"team":"sg1"},{"x":22,"y":14,"team":"sg1"}],
      "objectives":[{"x":14,"y":6,"type":"destroy","desc":"Sokars Kommandozentrale sprengen","descEn":"Destroy Sokar's command center"},{"x":6,"y":13,"type":"retrieve","desc":"Flottenpläne bergen","descEn":"Recover the fleet plans"}],
      "hazards":[{"x":5,"y":8,"type":"radiation"},{"x":19,"y":12,"type":"radiation"}],
      "cover":[{"x":8,"y":2,"level":"half"},{"x":18,"y":7,"level":"full"},{"x":10,"y":10,"level":"half"},{"x":14,"y":13,"level":"full"},{"x":4,"y":14,"level":"half"}],
      "pois":[{"x":13,"y":3,"name":"Sokars Kommandozentrale","nameEn":"Sokar's Command Center"},{"x":14,"y":5,"name":"Festungstor","nameEn":"Fortress Gate"},{"x":2,"y":6,"name":"Lavaschlucht","nameEn":"Lava Gorge"}],
      "meta":{"faction":"Jaffa (Sokar)","threat":5,"desc":"Delmak — Festungswelt des Sokar; zwischen Lavaschluchten thront seine Zitadelle mit der Kommandozentrale.","descEn":"Delmak — Sokar's fortress world; between lava gorges his citadel with the command center looms.","address":"1-18-9-24-31-15"},"gate":[1,1],
      "sections":{"keep":{"name":"Zitadellen-Kasernen","nameEn":"Citadel Barracks","rows":delmakKeepRows(),"entry":[12,13],"atmo":{"tint":"#1c1210","alpha":0.3,"parts":"sparks"},"music":"planet_proclarush","enemies":{"veteran":3,"elite":2}}},
      "doors":[{"x":14,"y":5,"to":"keep"}]},
    // v0.62 (N21): Apophis' Flaggschiff — Boarding-Mission 5-11 mit Korridor- & Brücken-Sections
    "flag": {"id":"flag-ship","planetId":"flag","name":"Apophis' Flaggschiff","nameEn":"Apophis' Flagship","biome":"ship","size":{"w":24,"h":16},"spawns":[{"x":1,"y":14,"team":"sg1"}],"objectives":[],"hazards":[],"cover":[],"pois":[],"meta":{"faction":"Goa'uld (Ha'tak)","threat":6,"desc":"Das Flaggschiff von Apophis — gebeamt vom Transporterraum bis auf die Kommandobrücke.","descEn":"Apophis' flagship — beamed from the transporter room to the command bridge.","address":"1-18-9-24-31-15"},"sections":{"corridor":{"name":"Korridor-Deck","nameEn":"Corridor Deck","rows":shipCorridorRows(),"entry":[2,8],"atmo":{"tint":"#1e293b","alpha":0.22,"parts":"sparks"},"music":"planet_ship","enemies":{"jaffa":3,"veteran":1}},"bridge":{"name":"Kommandobrücke","nameEn":"Command Bridge","rows":shipBridgeRows(),"entry":[12,13],"atmo":{"tint":"#312e81","alpha":0.25,"parts":"sparks"},"music":"planet_ship","enemies":{"jaffa":4,"veteran":2,"elite":1}}},"doors":[{"x":20,"y":5,"to":"corridor"},{"x":42,"y":23,"to":"bridge"}]},
  };

  // Karten-Konverter: Level → MAPS-Zeilen (Legend: . offen, l Deckung, H schwere Deckung,
  // ~ Wasser/Gefahr, # Gebäude; Gate-Anker als GG). engine.js hängt die Zeilen als MAPS.p1_* an.
  function levelToMapRows(lv) {
    if (!lv || !lv.tiles) return null;
    var rows = lv.tiles.map(function (row) { return row.map(function (t) { return t === 0 ? '.' : t === 1 ? 'H' : (t === 2 || t === 3) ? '~' : t === 14 ? 'D' : t === 15 ? 'C' : t === 16 ? 'R' : '#'; }).join(''); });
    (lv.cover || []).forEach(function (c) {
      var ch = c.level === 'full' ? 'H' : 'l';
      if (rows[c.y] && rows[c.y][c.x] === '.') rows[c.y] = rows[c.y].slice(0, c.x) + ch + rows[c.y].slice(c.x + 1);
    });
    if (lv.gate) {
      var gx = lv.gate[0], gy = lv.gate[1];
      rows[gy] = rows[gy].slice(0, gx) + 'GG' + rows[gy].slice(gx + 2);
    }
    return rows;
  }
  function mapRowsForPlanet(planetId) { return levelToMapRows(LEVELS[planetId]); }

  function makeGrid(w, h, fill) {
    var g = [];
    for (var y = 0; y < h; y++) {
      var row = [];
      for (var x = 0; x < w; x++) { row.push(fill); }
      g.push(row);
    }
    return g;
  }

  function carveH(grid, x1, x2, y) {
    var lo = Math.min(x1, x2), hi = Math.max(x1, x2);
    for (var x = lo; x <= hi; x++) { grid[y][x] = 0; }
  }

  function carveV(grid, y1, y2, x) {
    var lo = Math.min(y1, y2), hi = Math.max(y1, y2);
    for (var y = lo; y <= hi; y++) { grid[y][x] = 0; }
  }

  function placeOnWalk(grid, w, h, rng, used) {
    var attempts = 0;
    while (attempts < 200) {
      var x = ri(rng, 0, w - 1), y = ri(rng, 0, h - 1);
      var k = y * w + x;
      if (isWalk(grid[y][x]) && !used[k]) {
        used[k] = 1;
        return { x: x, y: y };
      }
      attempts++;
    }
    for (var yy = 0; yy < h; yy++) {
      for (var xx = 0; xx < w; xx++) {
        var kk = yy * w + xx;
        if (isWalk(grid[yy][xx]) && !used[kk]) { used[kk] = 1; return { x: xx, y: yy }; }
      }
    }
    return { x: 0, y: 0 };
  }

  function generateLevel(planetId, seed) {
    if (planetId !== 'abydos' && planetId !== 'chulak' && planetId !== 'cimmeria') { return null; }
    var rng = mulberry32(hashSeed(String(seed)));
    var w = ri(rng, 16, 32);
    var h = ri(rng, 16, 32);
    var g = makeGrid(w, h, 0);

    var fillTile, blockTile, biome;
    if (planetId === 'abydos') { fillTile = 1; blockTile = 1; biome = 'desert'; }
    else if (planetId === 'chulak') { fillTile = 1; blockTile = 1; biome = 'jungle'; }
    else { fillTile = 1; blockTile = 1; biome = 'ice'; }

    // Scatter terrain features
    var density = planetId === 'chulak' ? 0.35 : 0.25;
    for (var y = 2; y < h - 2; y++) {
      for (var x = 2; x < w - 2; x++) {
        if (rng() < density) {
          if (planetId === 'abydos' && rng() < 0.15) { g[y][x] = 2; }
          else if (planetId === 'cimmeria' && rng() < 0.1) { g[y][x] = 3; }
          else { g[y][x] = fillTile; }
        }
      }
    }

    // Add structures
    var numStruct = ri(rng, 2, 4);
    for (var s = 0; s < numStruct; s++) {
      var sx = ri(rng, 2, w - 4), sy = ri(rng, 2, h - 4);
      var sw = ri(rng, 2, 3), sh = ri(rng, 2, 3);
      for (var dy = 0; dy < sh; dy++) {
        for (var dx = 0; dx < sw; dx++) {
          if (sy + dy < h && sx + dx < w) { g[sy + dy][sx + dx] = 4; }
        }
      }
    }

    // Carve border
    for (var bx = 0; bx < w; bx++) { g[0][bx] = 0; g[h - 1][bx] = 0; }
    for (var by = 0; by < h; by++) { g[by][0] = 0; g[by][w - 1] = 0; }

    // Carve main corridors (guarantee connectivity)
    var numCorr = ri(rng, 4, 7);
    for (var c = 0; c < numCorr; c++) {
      if (rng() < 0.5) {
        var cy = ri(rng, 1, h - 2);
        carveH(g, 0, w - 1, cy);
      } else {
        var cx = ri(rng, 1, w - 2);
        carveV(g, 0, h - 1, cx);
      }
    }

    // Carve additional random corridors
    var extraCorr = ri(rng, 3, 6);
    for (var ec = 0; ec < extraCorr; ec++) {
      var ey = ri(rng, 1, h - 2);
      var ex1 = ri(rng, 0, w - 1), ex2 = ri(rng, 0, w - 1);
      carveH(g, ex1, ex2, ey);
    }
    var extraCorrV = ri(rng, 2, 5);
    for (var ev = 0; ev < extraCorrV; ev++) {
      var exx = ri(rng, 1, w - 2);
      var ey1 = ri(rng, 0, h - 1), ey2 = ri(rng, 0, h - 1);
      carveV(g, ey1, ey2, exx);
    }

    // Place spawn
    var spawnPos = placeOnWalk(g, w, h, rng, {});
    var spawns = [{ x: spawnPos.x, y: spawnPos.y, team: 'sg1' }];

    // Place objectives (ensure reachable via BFS from spawn)
    var vis = bfs(g, w, h, spawnPos.x, spawnPos.y);
    var walkList = [];
    for (var py = 0; py < h; py++) {
      for (var px = 0; px < w; px++) {
        if (isWalk(g[py][px]) && vis[py][px]) { walkList.push([px, py]); }
      }
    }
    var usedSet = {};
    usedSet[spawnPos.y * w + spawnPos.x] = 1;

    var objTypes = ['rescue', 'destroy', 'retrieve', 'escort'];
    var objectives = [];
    for (var oi = 0; oi < 2; oi++) {
      var op = placeOnWalk(g, w, h, rng, usedSet);
      objectives.push({
        x: op.x, y: op.y,
        type: objTypes[oi % objTypes.length],
        desc: 'Ziel ' + (oi + 1),
        descEn: 'Objective ' + (oi + 1)
      });
    }

    // Hazards
    var usedH = {};
    var hazardTypes = ['snake', 'quicksand', 'coldsnap', 'radiation'];
    var hazards = [];
    var hp = placeOnWalk(g, w, h, rng, usedH);
    hazards.push({ x: hp.x, y: hp.y, type: hazardTypes[ri(rng, 0, hazardTypes.length - 1)] });

    // Cover
    var usedC = {};
    var coverLevels = ['half', 'full'];
    var cover = [];
    for (var ci = 0; ci < 3; ci++) {
      var cp = placeOnWalk(g, w, h, rng, usedC);
      cover.push({ x: cp.x, y: cp.y, level: coverLevels[ci % 2] });
    }

    // POIs
    var usedP = {};
    var pois = [];
    var poiNames = [
      ['Landemarker', 'Landing Marker'],
      ['Alte Ruine', 'Ancient Ruin'],
      ['Kampfpunkt', 'Combat Point'],
      ['Ressourcenfund', 'Resource Find'],
      ['Geheimpfad', 'Secret Path']
    ];
    for (var pi = 0; pi < 3; pi++) {
      var pp = placeOnWalk(g, w, h, rng, usedP);
      var nm = poiNames[pi % poiNames.length];
      pois.push({ x: pp.x, y: pp.y, name: nm[0], nameEn: nm[1] });
    }

    var factionMap = { abydos: 'Jaffa (Ra)', chulak: 'Jaffa (Apophis)', cimmeria: 'Asgard vs Goa\'uld/Thor' };
    var threatMap = { abydos: 4, chulak: 4, cimmeria: 5 };

    return {
      id: planetId + '-proc-' + seed,
      planetId: planetId,
      name: planetId + ' Level',
      nameEn: planetId + ' Level',
      biome: biome,
      size: { w: w, h: h },
      tiles: g,
      spawns: spawns,
      objectives: objectives,
      hazards: hazards,
      cover: cover,
      pois: pois,
      meta: {
        faction: factionMap[planetId],
        threat: threatMap[planetId],
        desc: 'Prozedural generiertes Level auf ' + planetId,
        descEn: 'Procedurally generated level on ' + planetId
      }
    };
  }

  // ===== VALIDATION =====
  function validateLevel(level) {
    var errors = [];
    try {
      if (!level || typeof level !== 'object') {
        return { ok: false, errors: ['Level is null or not an object'] };
      }
      var required = ['id', 'planetId', 'name', 'nameEn', 'biome', 'size', 'tiles', 'spawns', 'objectives', 'hazards', 'cover', 'pois', 'meta'];
      for (var r = 0; r < required.length; r++) {
        if (level[required[r]] === undefined || level[required[r]] === null) {
          errors.push('Missing field: ' + required[r]);
        }
      }
      if (errors.length > 0) { return { ok: false, errors: errors }; }

      var validBiomes = ['desert', 'jungle', 'ice', 'ash', 'ocean', 'ship', 'aurora', 'crystal', 'volcanic'];
      if (validBiomes.indexOf(level.biome) === -1) { errors.push('Invalid biome: ' + level.biome); }

      var w = level.size.w, h = level.size.h;
      if (w < 16 || w > 40 || h < 16 || h > 40) { errors.push('Size out of range'); }

      if (!Array.isArray(level.tiles) || level.tiles.length !== h) {
        errors.push('Tiles grid height mismatch');
        return { ok: errors.length === 0, errors: errors };
      }
      for (var ty = 0; ty < h; ty++) {
        if (!Array.isArray(level.tiles[ty]) || level.tiles[ty].length !== w) {
          errors.push('Tiles grid row ' + ty + ' width mismatch');
          return { ok: false, errors: errors };
        }
        for (var tx = 0; tx < w; tx++) {
          var v = level.tiles[ty][tx];
          if (typeof v !== 'number' || v < 0 || v > 4 || v !== Math.floor(v)) {
            errors.push('Invalid tile code at ' + tx + ',' + ty + ': ' + v);
          }
        }
      }

      if (!Array.isArray(level.spawns) || level.spawns.length < 1) { errors.push('Need >= 1 spawn'); }
      if (!Array.isArray(level.objectives) || level.objectives.length < 2) { errors.push('Need >= 2 objectives'); }
      if (!Array.isArray(level.hazards) || level.hazards.length < 1) { errors.push('Need >= 1 hazard'); }
      if (!Array.isArray(level.cover) || level.cover.length < 3) { errors.push('Need >= 3 cover'); }
      if (!Array.isArray(level.pois) || level.pois.length < 3) { errors.push('Need >= 3 pois'); }

      function checkWalkable(arr, label, min) {
        if (!Array.isArray(arr)) { errors.push(label + ' not an array'); return; }
        for (var i = 0; i < arr.length; i++) {
          var p = arr[i];
          if (p.x < 0 || p.x >= w || p.y < 0 || p.y >= h) {
            errors.push(label + '[' + i + '] out of bounds');
            continue;
          }
          if (!isWalk(level.tiles[p.y][p.x])) {
            errors.push(label + '[' + i + '] at (' + p.x + ',' + p.y + ') is not walkable');
          }
        }
      }

      checkWalkable(level.spawns, 'spawns');
      checkWalkable(level.objectives, 'objectives');
      checkWalkable(level.hazards, 'hazards');
      checkWalkable(level.cover, 'cover');

      // BFS reachability from first spawn to all objectives
      if (level.spawns.length > 0 && level.objectives.length > 0 && errors.length === 0) {
        var sp = level.spawns[0];
        var vis = bfs(level.tiles, w, h, sp.x, sp.y);
        for (var oi = 0; oi < level.objectives.length; oi++) {
          var ob = level.objectives[oi];
          if (ob.x >= 0 && ob.x < w && ob.y >= 0 && ob.y < h && !vis[ob.y][ob.x]) {
            errors.push('Objective ' + oi + ' at (' + ob.x + ',' + ob.y + ') unreachable from spawn');
          }
        }
      }

      if (level.meta) {
        if (!level.meta.faction) { errors.push('meta.faction missing'); }
        if (typeof level.meta.threat !== 'number' || level.meta.threat < 1 || level.meta.threat > 5) { errors.push('meta.threat invalid'); }
        if (!level.meta.desc) { errors.push('meta.desc missing'); }
        if (!level.meta.descEn) { errors.push('meta.descEn missing'); }
      }

    } catch (e) {
      errors.push('Validation error: ' + e.message);
    }
    return { ok: errors.length === 0, errors: errors };
  }

  function getLevelForPlanet(planetId) {
    if (planetId === 'abydos') return LEVELS['abydos'];
    if (planetId === 'chulak') return LEVELS['chulak'];
    if (planetId === 'cimmeria') return LEVELS['cimmeria'];
    return null;
  }

  function getLevelForPlanet(planetId) { return LEVELS[planetId] || null; }

  var INFO = { version: '1.4.0', game: 'SGC-Command', planets: 9 };

  return {
    LEVELS: LEVELS,
    BIOMES: BIOMES,
    INFO: INFO,
    generateLevel: generateLevel,
    validateLevel: validateLevel,
    getLevelForPlanet: getLevelForPlanet,
    levelToMapRows: levelToMapRows,
    mapRowsForPlanet: mapRowsForPlanet,
    validateConnectivity: validateConnectivity
  };
})();

if (typeof globalThis !== 'undefined') { globalThis.PLANET_LEVELS = PLANET_LEVELS; }
if (typeof module !== 'undefined' && module.exports) { module.exports = PLANET_LEVELS; }
