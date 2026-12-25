/* =====================================================================
   SGC Command · tools/playtest.js — Headless-Balancing-Simulation
   Startet frische Kampagnen (newGame) und spielt sie auto-resolve-getrieben
   durch (N Tage), sammelt Ressourcen-/Erfolgs-/Verletzungskurven und
   schreibt einen Report nach scratch/playtest-report.json.
   Nutzung: node tools/playtest.js [days] [seeds]
   ===================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');

/* ---------- Harness-Bootstrap (spiegel test-browser.js, leise) ---------- */
function ctx2d() {
  const noop = () => {};
  return new Proxy({ canvas: { width: 960, height: 720 } }, {
    get(t, p) {
      if (p === 'canvas') return t.canvas;
      if (p === 'measureText') return () => ({ width: 10 });
      if (p === 'createLinearGradient' || p === 'createRadialGradient') return () => ({ addColorStop: noop });
      return typeof p === 'string' ? noop : undefined;
    },
    set() { return true; }
  });
}
const els = {};
function makeEl(id) {
  if (els[id]) return els[id];
  const el = {
    id, style: {}, dataset: {}, innerHTML: '', textContent: '',
    width: 960, height: 720, disabled: false, value: '',
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    addEventListener() {}, removeEventListener() {}, insertAdjacentHTML() {},
    querySelectorAll: () => [],
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 720 }),
    getContext: () => ctx2d(), toDataURL: () => 'data:,'
  };
  els[id] = el; return el;
}
const loadFns = [];
global.window = { innerWidth: 1280, innerHeight: 800, addEventListener: (ev, fn) => { if (ev === 'load') loadFns.push(fn); } };
const i18nDomRegistry = [];
function i18nMakeEl(attrs) {
  return { _attrs: attrs || {}, textContent: '', innerHTML: '', title: '',
    getAttribute(n) { return Object.prototype.hasOwnProperty.call(this._attrs, n) ? this._attrs[n] : null; } };
}
global.__i18nDom = { registry: i18nDomRegistry, make: i18nMakeEl, clear: () => { i18nDomRegistry.length = 0; } };
global.document = {
  body: { style: {} }, activeElement: null, documentElement: { lang: 'de' },
  createElement: () => makeEl('_t' + Math.random()),
  getElementById: id => makeEl(id),
  querySelectorAll: sel => {
    if (typeof sel === 'string' && sel.startsWith('[') && sel.endsWith(']')) {
      const attr = sel.slice(1, -1);
      return i18nDomRegistry.filter(el => Object.prototype.hasOwnProperty.call(el._attrs, attr));
    }
    return [];
  },
  addEventListener() {}
};
const storageStore = {};
global.localStorage = {
  getItem: k => (k in storageStore ? storageStore[k] : null),
  setItem: (k, v) => { storageStore[k] = String(v); },
  removeItem: k => { delete storageStore[k]; },
  clear: () => { for (const k in storageStore) delete storageStore[k]; }
};
let now = 1000;
global.performance = { now: () => now };
global.requestAnimationFrame = () => 1;
global.cancelAnimationFrame = () => {};
globalThis.__SGC_NO_EVENTS = true;
if (global.window) global.window.__SGC_NO_EVENTS = true;

const files = [
  'i18n.js', 'i18n-portal.js', 'i18n-game.js', 'i18n-game-extra.js', 'i18n-languages.js',
  'soundengine.js', 'mod-mixer.js', 'planet-themes.js', 'planet-backdrops.js', 'midi-data.js',
  'sound.js', 'room-ambience.js', 'hit-tracks.js', 'q4-album.js', 'music-progress.js',
  'midi.js', 'midi-controller.js', 'art.js', 'art2.js',
  '../content/quests.js', '../content/intros.js', '../content/scenes.js', '../content/dialogue-trees.js',
  '../content/planet-levels.js', '../content/room-scenes.js', '../content/content-i18n.js',
  '../content/scientists.js', '../content/vn-arcs.js', '../content/npcs.js', '../content/briefing-decisions.js',
  'engine.js', 'quotes.js', 'iso.js', 'voxel-assets.js', 'gl3d.js', 'combat.js', 'base.js',
  'cinematic.js', 'ui.js', 'space-combat.js', 'departments.js', 'onboarding.js', 'day-sequence.js',
  'recruits.js', 'outpost.js'
];
for (const f of files) {
  const full = path.join(__dirname, '..', 'game', f);
  const src = fs.readFileSync(full, 'utf8');
  try { vm.runInThisContext(src, { filename: f }); }
  catch (e) { console.error('LOAD FAIL ' + f + ': ' + e.message); process.exit(1); }
}
for (const fn of loadFns) { try { fn(); } catch (e) { /* headless */ } }
console.log('HARNESS_OK loaded ' + files.length + ' files');

/* ---------- Seeded RNG & Kampagnen-Simulation ---------- */
function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const DAYS = parseInt(process.argv[2] || '40', 10);
const SEEDS = parseInt(process.argv[3] || '6', 10);

function runCampaign(seed, difficulty) {
  Math.random = mulberry32(seed);
  newGame();
  S.difficulty = difficulty;
  const st = { wins: 0, losses: 0, missions: 0, probes: 0, foodShort: 0, stuck: 0, injDelta: 0, snap: [] };
  let lastToast = '';
  const origToast = globalThis.toast;
  globalThis.toast = m => { lastToast = String(m); };
  const injSum = () => S.roster.reduce((a, m) => a + (m.injuries || 0), 0);
  let prevInj = injSum();
  for (let day = 1; day <= DAYS; day++) {
    // v0.61/N15 Sim-Politik: Verletzte gehen ins Krankenbett (wie echte Spieler)
    const medRoom = Object.values(S.base.rooms).find(r => r.type === 'medbay');
    if (medRoom) S.roster.forEach(m => { if (m.recruited && !m.dead && m.hp < m.maxHp * 0.8 && m.room !== medRoom.id) m.room = medRoom.id; });
    // v0.61/N15 Sim-Politik: Nachrüstung wie echte Spieler — Pistolen → P90 (15 Erz), Research queuen
    for (const mm of S.roster) {
      if (!mm.recruited || mm.dead) continue;
      if ((!mm.weapon || mm.weapon === 'pistol') && (S.res.ore || 0) >= 15) {
        const cr = craftItem('rifle');
        if (cr && cr.ok) equipItem(mm.id, 'weapon', 'rifle');
      }
    }
    if (!S.research.queue && typeof TECH !== 'undefined') {
      const t = TECH.find(x => !S.research.done.includes(x[0]));
      if (t) S.research.queue = t[0];
    }
    const missions = openMissions();
    const healthy = S.roster.filter(m => m.recruited && !m.dead && m.hp >= m.maxHp * 0.75).map(m => m.id);
    let acted = false;
    if (healthy.length >= 2) {
      const team = healthy.slice(0, 4);
      const att = st.att || (st.att = {});
      let best = null, bestFc = null;
      for (const m of missions) {
        if ((att[m.id] || 0) >= 2) continue; // keine 3. Fehlversuche mehr
        const fc = getAutoResolveForecast(m, team);
        if (fc && fc.eligible && (!bestFc || fc.winChance > bestFc.winChance)) { best = m; bestFc = fc; }
      }
      if (best) {
        att[best.id] = (att[best.id] || 0) + 1;
        st.fcSum = (st.fcSum || 0) + bestFc.winChance; st.fcN = (st.fcN || 0) + 1;
        autoResolveMission(best, team);
        st.missions++;
        if (/siegreich|victory/i.test(lastToast)) st.wins++;
        else if (/abgewehrt|defeat/i.test(lastToast)) st.losses++;
        acted = true;
      }
    }
    if (!acted) {
      const und = Object.keys(PLANETS).filter(id => S.planets[id] && !S.planets[id].disc);
      const attN = st.att || {};
      const retryable = healthy.length >= 2 && openMissions().some(m => (attN[m.id] || 0) < 2 && getAutoResolveForecast(m, healthy.slice(0, 4)).eligible);
      // v0.61/N15: Sonden nur wenn kein Einsatz "frisch" ist & Kontingert bleibt — kein Sonden-Spam-Tag
      if (und.length && !retryable && st.probes < 8 && S.res.ore >= 40 && S.res.tech >= 20) { probeDiscover(und[0]); st.probes++; acted = true; }
      else st.stuck++;
    }
    const popBefore = S.roster.filter(m => m.recruited && !m.dead).length + Object.keys(S.colonies || {}).length;
    if (S.res.food < popBefore) st.foodShort++;
    endDay();
    const inj = injSum();
    st.injDelta += Math.max(0, inj - prevInj); prevInj = inj;
    let last = st.snap[st.snap.length - 1];
    if (!last || last.d !== day) { last = { d: day }; st.snap.push(last); }
    Object.assign(last, { ore: S.res.ore, tech: S.res.tech, med: S.res.medicine, food: S.res.food, rp: S.research.rp, integ: S.integrity, team: S.roster.filter(m => m.recruited).length, chapter: S.chapter });
  }
  globalThis.toast = origToast;
  st.deaths = S.roster.filter(m => m.dead).length;
  st.final = st.snap[st.snap.length - 1] || {};
  st.day = S.day; st.chapter = S.chapter;
  return st;
}

/* ---------- Dump-Modus: Missions-Prognose für Balancing ---------- */
if (process.argv[2] === 'dump') {
  Math.random = mulberry32(7);
  newGame();
  S.difficulty = process.argv[3] || 'normal';
  const team = S.roster.filter(m => m.recruited).map(m => m.id).slice(0, 4);
  console.log('DUMP difficulty=' + S.difficulty + ' team=' + team.length + ' (frische Rekruten)');
  for (const m of openMissions()) {
    const fc = getAutoResolveForecast(m, team);
    console.log((m.id + '        ').slice(0, 10), '|', (m.name || '').slice(0, 24).padEnd(24), '|Enemies', JSON.stringify(m.enemies || {}),
      '|elig', fc && fc.eligible, '|win%', fc && fc.winChance, '|squadP', fc && fc.squadPower, '|enemyP', fc && fc.enemyPower);
  }
  process.exit(0);
}

/* ---------- Report ---------- */
const DIFFS = ['easy', 'normal', 'hard'];
const report = { days: DAYS, seeds: SEEDS, generated: new Date().toISOString(), diffs: {} };
console.log('Kampagne: ' + DAYS + ' Tage × ' + SEEDS + ' Seeds × 3 Schwierigkeiten\n');
for (const d of DIFFS) {
  const runs = [];
  for (let s = 1; s <= SEEDS; s++) runs.push(runCampaign(seedBase(d) + s * 977, d));
  const avg = k => runs.reduce((a, r) => a + r[k], 0) / runs.length;
  const fin = k => Math.round(runs.reduce((a, r) => a + ((r.final || {})[k] || 0), 0) / runs.length);
  const wr = Math.round(100 * avg('wins') / Math.max(1, avg('wins') + avg('losses')));
  report.diffs[d] = {
    missions: +avg('missions').toFixed(1), wins: +avg('wins').toFixed(1), losses: +avg('losses').toFixed(1),
    winRatePct: wr, probes: +avg('probes').toFixed(1), foodShortDays: +avg('foodShort').toFixed(1),
    stuckDays: +avg('stuck').toFixed(1), injuries: +avg('injDelta').toFixed(1), deaths: +avg('deaths').toFixed(1),
    finalTeam: fin('team'), finalChapter: fin('chapter'), finalOre: fin('ore'), finalTech: fin('tech'),
    finalMed: fin('med'), finalFood: fin('food'), finalRp: fin('rp'), finalIntegrity: fin('integ'),
    perRunWinRate: runs.map(r => Math.round(100 * r.wins / Math.max(1, r.wins + r.losses))),
    avgForecastPct: Math.round(runs.reduce((a, r) => a + (r.fcN ? r.fcSum / r.fcN : 0), 0) / runs.length)
  };
  const R = report.diffs[d];
  console.log('── ' + d.toUpperCase() + ' ── Missionen ' + R.missions + ' | Sieg/ Niederlage ' + R.wins + '/' + R.losses +
    ' (' + R.winRatePct + '%) | Sonden ' + R.probes + ' | Hungertage ' + R.foodShortDays + ' | Stillstand ' + R.stuckDays +
    '\n   Verwundungen ' + R.injuries + ' | Tode ' + R.deaths + ' | Team ' + R.finalTeam + ' | Kap. ' + R.finalChapter + ' | ØPrognose ' + R.avgForecastPct + '%' +
    ' | Integrität ' + R.finalIntegrity + '\n   final: ⛏' + R.finalOre + ' ⚙' + R.finalTech + ' ✚' + R.finalMed + ' 🌾' + R.finalFood + ' RP ' + R.finalRp +
    '\n   Siegquoten pro Lauf: [' + R.perRunWinRate.join(', ') + ']\n');
}
try { fs.mkdirSync(path.join(__dirname, '..', 'scratch'), { recursive: true }); } catch (e) {}
fs.writeFileSync(path.join(__dirname, '..', 'scratch', 'playtest-report.json'), JSON.stringify(report, null, 2));
console.log('REPORT → scratch/playtest-report.json');
function seedBase(d) { return d === 'easy' ? 11000 : d === 'normal' ? 22000 : 33000; }