'use strict';
// ===================== SGC COMMAND v0.54 – MOD-Sample-Mischer & Mashup (Feedback-Pass) =====================
// Rechtebefund (ROADMAP 6.11): klassische kommerzielle Samples (Lost Patrol, Lotus, WC-Transkripte)
// sind fremdes Werk und werden NICHT gebundelt. Quellen hier:
//   (a) deterministisch synthetisierte Paula-Style-One-Shots (eigene Synthese, 8-bit-quantisiert),
//   (b) Original-Chiptune-MOD aus soundengine.js (playBuiltinStargateMod),
//   (c) vom Nutzer geladene .mod via File-Dialog (keine Redistribution im Repo).
// Die „Hommages" (Lost-Patrol-/Lotus-Anmutung) sind EIGENE Kompositionen im Amiga-Tracker-Stil
// (Präzedenz: hit-tracks.js Stil-Hommagen mit eigenen Noten).
const SGC_MOD_MIX = (function () {
  const LANES = ['kick', 'snare', 'hat', 'stab', 'vox'];
  const DURS = { kick: 0.20, snare: 0.16, hat: 0.06, stab: 0.26, vox: 0.34 };
  const state = {};
  let ctx = null, gainNode = null;

  function lcg(seed) { let s = (seed >>> 0) || 1; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); }
  function q8(v) { return Math.round(v * 127) / 127; }

  function ensureCtx() {
    // Cache NUR mit vollem Guard übernehmen — sonst setzt ein fremder/mock-ctx
    // (z. B. Test-Rest SFX.ctx={currentTime:0}) sich fest und crasht später.
    if (ctx && typeof ctx.createBuffer === 'function' && typeof ctx.createGain === 'function') return ctx;
    ctx = null;
    if (typeof SFX === 'undefined') return null;
    try { if (typeof SFX.init === 'function') SFX.init(); } catch (e) { return null; }
    const c = (typeof SFX !== 'undefined' && SFX.ctx) ? SFX.ctx : null;
    if (!c || typeof c.createBuffer !== 'function' || typeof c.createGain !== 'function') return null;
    ctx = c;
    if (!gainNode) {
      gainNode = ctx.createGain();
      gainNode.gain.value = 0.5;
      gainNode.connect((typeof SFX !== 'undefined' && SFX.master) ? SFX.master : ctx.destination);
    }
    return ctx;
  }

  // Paula-Feeling: 8-bit-quantisierte Ein-Shots aus eigener Synthese (deterministisch per LCG)
  function synthSample(kind) {
    const c = ensureCtx();
    const sr = (c && c.sampleRate) || 22050;
    const n = Math.max(64, Math.floor(sr * (DURS[kind] || 0.2)));
    const d = new Float32Array(n);
    const rnd = lcg(kind.length * 7919 + n);
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      const env = Math.pow(1 - i / n, kind === 'stab' ? 1.6 : 2.2);
      let v = 0;
      if (kind === 'kick') {
        const f = 150 - 105 * Math.min(1, t / 0.09);
        v = Math.sin(2 * Math.PI * f * t) * env + (t < 0.006 ? (rnd() * 2 - 1) * 0.6 : 0);
      } else if (kind === 'snare') {
        v = ((rnd() * 2 - 1) * 0.8 + Math.sin(2 * Math.PI * 180 * t) * 0.5) * env;
      } else if (kind === 'hat') {
        v = (rnd() * 2 - 1) * env * 0.7;
      } else if (kind === 'stab') {
        const f = 220;
        v = (Math.sign(Math.sin(2 * Math.PI * f * t)) * 0.5 + Math.sign(Math.sin(2 * Math.PI * f * 1.5 * t)) * 0.3 +
             Math.sign(Math.sin(2 * Math.PI * f * 2 * t)) * 0.25 + Math.sign(Math.sin(2 * Math.PI * f * 3 * t)) * 0.15) * env * 0.5;
      } else {
        const f = 320 + 40 * Math.sin(2 * Math.PI * 6 * t);
        v = (Math.sin(2 * Math.PI * f * t) + 0.5 * Math.sin(2 * Math.PI * f * 2.02 * t) + (rnd() * 2 - 1) * 0.15) * env * 0.6;
      }
      d[i] = q8(Math.max(-1, Math.min(1, v)));
    }
    return d;
  }

  function init() {
    LANES.forEach(k => {
      if (!state[k]) state[k] = { gain: 0.8, muted: false, source: 'synth', buffer: synthSample(k) };
    });
    return laneState();
  }

  function bufferFor(lane) {
    const st = state[lane];
    if (!st || !st.buffer || !st.buffer.length) return null;
    const c = ensureCtx();
    if (!c || typeof c.createBuffer !== 'function') return null;
    const b = c.createBuffer(1, st.buffer.length, c.sampleRate);
    b.getChannelData(0).set(st.buffer);
    return b;
  }

  function trigger(lane, when, vel) {
    const st = state[lane];
    if (!st || st.muted) return false;
    const c = ensureCtx();
    if (!c || typeof c.createBuffer !== 'function') return false;
    const b = bufferFor(lane);
    if (!b) return false;
    const src = c.createBufferSource();
    src.buffer = b;
    const g = c.createGain();
    g.gain.value = st.gain * (vel === undefined ? 1 : vel);
    src.connect(g); g.connect(gainNode);
    src.start(when || c.currentTime);
    return true;
  }
  // Groove-Stile: EIGENE Kompositionen im Amiga-Tracker-Stil (keine Samples fremder Werke)
  const STYLES = {
    groove:     { kick: [0, 2, 2.75], snare: [1, 3], hat: 0.5, stab: [0.5, 2.5], vox: [0] },
    lostpatrol: { kick: [0, 1, 2, 3], snare: [1.5, 3.5], hat: 1, stab: [3], vox: [0] },
    lotus:      { kick: [0, 1.5, 2.5], snare: [1, 3], hat: 0.25, stab: [0.5, 1.5, 2.5, 3.5], vox: [2] }
  };

  function playGrid(bpm, bars, style) {
    const c = ensureCtx();
    if (!c) return { ok: false, msg: 'Kein AudioContext (stumm/Headless).' };
    const st = STYLES[style] || STYLES.groove;
    const spb = 60 / (bpm || 125);
    const t0 = (typeof c.currentTime === 'number' ? c.currentTime : 0) + 0.08;
    let hits = 0;
    for (let bar = 0; bar < (bars || 2); bar++) {
      const base = t0 + bar * 4 * spb;
      st.kick.forEach(b => { if (trigger('kick', base + b * spb)) hits++; });
      st.snare.forEach(b => { if (trigger('snare', base + b * spb, 0.9)) hits++; });
      const hatStep = st.hat || 0.5;
      for (let h = 0; h < 4 / hatStep; h++) if (trigger('hat', base + h * hatStep * spb, h % 2 ? 0.55 : 0.8)) hits++;
      (st.stab || []).forEach(b => { if (trigger('stab', base + b * spb, 0.7)) hits++; });
      (st.vox || []).forEach(b => { if (trigger('vox', base + b * spb, 0.8)) hits++; });
    }
    return { ok: true, hits, style: style || 'groove' };
  }

  function mashup(bpm, style) {
    const r = playGrid(bpm, 2, style);
    if (r.ok && typeof toast === 'function') toast('🎛 Mashup: ' + r.style + ' · ' + r.hits + ' Hits · ' + Math.round(bpm || 125) + ' BPM');
    return r;
  }

  // Nutzer-eigene .mod als Sample-Quelle (Redistribution bleibt out — nur lokaler Import)
  function loadUserSamples(arrayBuffer) {
    if (typeof SGC_MOD_PLAYER === 'undefined' || typeof SGC_MOD_PLAYER.parseMod !== 'function') return { ok: false, count: 0, msg: 'MOD-Engine fehlt.' };
    const mod = SGC_MOD_PLAYER.parseMod(arrayBuffer);
    if (!mod) return { ok: false, count: 0, msg: 'Ungültige .MOD.' };
    let count = 0;
    for (let i = 0; i < mod.samples.length && count < 4; i++) {
      const smp = mod.samples[i];
      if (!smp || !smp.data || smp.data.length < 8) continue;
      const f = new Float32Array(smp.data.length);
      for (let k = 0; k < smp.data.length; k++) f[k] = smp.data[k] / 128;
      const prev = state[LANES[count]];
      state[LANES[count]] = { gain: prev ? prev.gain : 0.8, muted: false, source: 'user:' + (smp.name || ('s' + (i + 1))), buffer: f };
      count++;
    }
    return { ok: count > 0, count, msg: count ? (count + ' Sample(s) aus „' + (mod.title || 'MOD') + '“ geladen.') : 'Keine Samples in der .MOD.' };
  }

  function loadUserFile(file) {
    if (!file) return Promise.resolve({ ok: false, msg: 'Keine Datei.' });
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(loadUserSamples(reader.result));
      reader.onerror = () => resolve({ ok: false, msg: 'Dateifehler.' });
      reader.readAsArrayBuffer(file);
    });
  }

  function setLane(id, patch) {
    const st = state[id];
    if (!st) return null;
    if (patch && typeof patch.gain === 'number') st.gain = Math.max(0, Math.min(1, patch.gain));
    if (patch && typeof patch.muted === 'boolean') st.muted = patch.muted;
    return { gain: st.gain, muted: st.muted, source: st.source };
  }

  function laneState() {
    const out = {};
    LANES.forEach(k => { const st = state[k]; out[k] = st ? { gain: st.gain, muted: st.muted, source: st.source } : null; });
    return out;
  }

  init();
  return {
    LANES, STYLES, init, synthSample, setLane, laneState, trigger,
    playGrid, mashup, playHomage: (id, bpm) => playGrid(bpm, 4, id),
    loadUserSamples, loadUserFile
  };
})();

if (typeof globalThis !== 'undefined') globalThis.SGC_MOD_MIX = SGC_MOD_MIX;
if (typeof module !== 'undefined' && module.exports) module.exports = SGC_MOD_MIX;