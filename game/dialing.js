/* =====================================================================
   SGC Command · game/dialing.js (v0.62 / N19)
   Minispiel „Chevron-Dialing": Eine 5-Symbol-Adresse einprägen und über
   die Chevrons wählen — Serien-Belohnung (FP/Tech), Dial-Meister-Abzeichen
   ab Serie 5. Reines DOM/Modal, Zero-Dependency, headless-sicher über
   dialTestState()/dialHideNow().
   ===================================================================== */
(function () {
  'use strict';
  function L(de, en) {
    const lang = (typeof I18N !== 'undefined' && I18N.lang) || 'de';
    return lang !== 'de' ? en : de;
  }
  const GLYPHS = [
    { sym: '☉', de: 'Sol', en: 'Sol' },
    { sym: '☽', de: 'Luna', en: 'Luna' },
    { sym: '♂', de: 'Mars', en: 'Mars' },
    { sym: '♃', de: 'Jupiter', en: 'Jupiter' },
    { sym: '♄', de: 'Saturn', en: 'Saturn' },
    { sym: '⌬', de: 'Hex', en: 'Hex' },
    { sym: '☍', de: 'Zwilling', en: 'Twins' },
    { sym: '⚹', de: 'Stern', en: 'Star' }
  ];
  const SEQ_LEN = 5;
  let D = null;
  function streak() { try { return (typeof S !== 'undefined' && S) ? (S.dialStreak || 0) : 0; } catch (e) { return 0; } }
  function setStreak(v) {
    try {
      if (typeof S !== 'undefined' && S) { S.dialStreak = v; S.dialBest = Math.max(S.dialBest || 0, v); }
    } catch (e) { /* noop */ }
  }
  function newRound() {
    const seq = [];
    let guard = 0;
    while (seq.length < SEQ_LEN && guard++ < 100) {
      const g = Math.floor(Math.random() * GLYPHS.length);
      if (seq.length === 0 || seq[seq.length - 1] !== g) seq.push(g);
    }
    D.seq = seq; D.step = 0; D.phase = 'show';
  }
  function showDialing() {
    if (typeof S === 'undefined' || !S) return;
    if (!D) D = { seq: [], step: 0, phase: 'idle', timer: 0 };
    if (D.timer && typeof clearTimeout === 'function') clearTimeout(D.timer);
    newRound();
    render();
    if (typeof setTimeout === 'function') D.timer = setTimeout(function () { dialHideNow(); }, 2600);
  }
  function dialHideNow() {
    if (!D || D.phase !== 'show') return;
    if (D.timer && typeof clearTimeout === 'function') clearTimeout(D.timer);
    D.timer = 0; D.phase = 'input';
    render();
  }
  function dialNext() {
    if (!D) D = { seq: [], step: 0, phase: 'idle', timer: 0 };
    if (D.timer && typeof clearTimeout === 'function') clearTimeout(D.timer);
    newRound();
    render();
    if (typeof setTimeout === 'function') D.timer = setTimeout(function () { dialHideNow(); }, 2600);
  }
  function closeDialing() {
    if (D && D.timer && typeof clearTimeout === 'function') clearTimeout(D.timer);
    D = null;
    const m = (typeof $ === 'function') ? $('modal') : (typeof document !== 'undefined' ? document.getElementById('modal') : null);
    if (m) { m.style.display = 'none'; m.innerHTML = ''; m.onclick = null; }
  }
  function dialTestState() { return D; }
  function TT(key, params) { try { if (typeof I18N !== 'undefined') return I18N.T(key, params); } catch (e) { /* noop */ } return key; }
  function dialClick(gi) {
    if (!D || D.phase !== 'input') return;
    if (gi === D.seq[D.step]) {
      D.step++;
      if (typeof SFX !== 'undefined' && SFX.chevronTick) { try { SFX.chevronTick(D.step); } catch (e) { /* noop */ } }
      if (D.step >= SEQ_LEN) winRound();
      else render();
    } else {
      if (typeof SFX !== 'undefined' && SFX.dialBad) { try { SFX.dialBad(); } catch (e) { /* noop */ } }
      failRound();
    }
  }
  function winRound() {
    D.phase = 'done';
    const st = streak() + 1;
    setStreak(st);
    const rpGain = Math.min(20, 4 + st * 2);
    try {
      if (typeof S !== 'undefined' && S) {
        if (S.research) S.research.rp = (S.research.rp || 0) + rpGain;
        if (S.res) S.res.tech = (S.res.tech || 0) + 2;
      }
    } catch (e) { /* noop */ }
    if (typeof note === 'function') note(TT('game.dyn.dial.win_note', [rpGain, st]));
    if (st === 5 && typeof note === 'function') note(TT('game.dyn.dial.meister_note'));
    if (typeof toast === 'function') toast('✔ ' + TT('game.dyn.dial.success'));
    render();
  }
  function failRound() {
    D.phase = 'fail';
    setStreak(0);
    if (typeof note === 'function') note(TT('game.dyn.dial.fail_note'));
    if (typeof toast === 'function') toast('✘ ' + TT('game.dyn.dial.fail'));
    render();
  }
  function render() {
    const m = (typeof $ === 'function') ? $('modal') : (typeof document !== 'undefined' ? document.getElementById('modal') : null);
    if (!m || !D) return;
    const st = streak();
    let html = '<div style="max-width:640px;margin:5vh auto;background:#0d1522;border:1px solid #38bdf8;border-radius:10px;padding:16px;font-family:monospace;color:#e2e8f0">';
    html += '<div style="color:#7dd3fc;font-size:14px;margin-bottom:4px">🌀 ' + TT('game.dyn.dial.title') + '</div>';
    html += '<div style="font-size:11px;color:#94a3b8;margin-bottom:10px">' + TT('game.dyn.dial.hint') + '</div>';
    html += '<div style="display:flex;gap:4px;justify-content:center;margin-bottom:12px">';
    for (let i = 0; i < 9; i++) {
      const lit = D.phase === 'done' ? true : i < D.step;
      html += '<div style="width:26px;height:14px;border-radius:3px;border:1px solid ' + (lit ? '#ff8a1f' : '#334155') + ';background:' + (lit ? 'rgba(255,138,31,0.35)' : '#0a111c') + ';box-shadow:' + (lit ? '0 0 6px rgba(255,138,31,0.6)' : 'none') + '"></div>';
    }
    html += '</div>';
    if (D.phase === 'show') {
      html += '<div style="text-align:center;font-size:30px;letter-spacing:14px;margin:10px 0;color:#8ad8ff">' + D.seq.map(g => GLYPHS[g].sym).join('') + '</div>';
      html += '<div style="text-align:center;font-size:12px;color:#facc15">' + TT('game.dyn.dial.memorize') + '</div>';
    } else if (D.phase === 'input') {
      html += '<div style="text-align:center;font-size:24px;letter-spacing:12px;margin:10px 0;color:#475569">▢▢▢▢▢</div>';
    } else if (D.phase === 'done') {
      html += '<div style="text-align:center;font-size:13px;color:#4ade80;margin:10px 0">✔ ' + TT('game.dyn.dial.success') + '</div>';
    } else if (D.phase === 'fail') {
      html += '<div style="text-align:center;font-size:13px;color:#ef4444;margin:10px 0">✘ ' + TT('game.dyn.dial.fail') + '</div>';
    }
    html += '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:10px 0">';
    GLYPHS.forEach((g, i) => {
      const dis = D.phase !== 'input';
      html += '<button class="small" style="padding:10px 4px;font-size:20px;' + (dis ? 'opacity:.35;' : '') + '"' + (dis ? ' disabled' : '') + ' onclick="dialClick(' + i + ')">' + g.sym + '<div style="font-size:9px;color:#94a3b8">' + L(g.de, g.en) + '</div></button>';
    });
    html += '</div>';
    html += '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;gap:8px">';
    html += '<span style="font-size:11px;color:#facc15">🔥 ' + TT('game.dyn.dial.streak') + ': ' + st + (st >= 5 ? ' · 🏅 ' + TT('game.dyn.dial.meister') : '') + '</span>';
    html += '<span style="display:flex;gap:6px">';
    if (D.phase === 'show') html += '<button class="small" onclick="dialHideNow()">⏩ ' + L('Vorbei', 'Skip') + '</button>';
    if (D.phase === 'done' || D.phase === 'fail') html += '<button class="small" onclick="dialNext()">🌀 ' + L('Neue Adresse', 'New address') + '</button>';
    html += '<button class="small" onclick="closeDialing()">✖ ' + L('Schließen', 'Close') + '</button>';
    html += '</span></div></div>';
    m.innerHTML = html;
    m.style.display = 'flex';
    m.onclick = e => { if (e.target === m) closeDialing(); };
  }
  globalThis.showDialing = showDialing;
  globalThis.closeDialing = closeDialing;
  globalThis.dialHideNow = dialHideNow;
  globalThis.dialClick = dialClick;
  globalThis.dialNext = dialNext;
  globalThis.dialTestState = dialTestState;
  if (typeof window !== 'undefined') {
    window.showDialing = showDialing; window.closeDialing = closeDialing;
    window.dialHideNow = dialHideNow; window.dialClick = dialClick;
    window.dialNext = dialNext; window.dialTestState = dialTestState;
  }
})();