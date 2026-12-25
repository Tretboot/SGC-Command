/* =====================================================================
   SGC Command · game/decoder.js (v0.62 / N19)
   Minispiel „Antikes Glyphen-Decoder": Glyphen lesen & ihrer Bedeutung
   zuordnen — 3 Runden, Serie = Bonus. Hommage an das Serien-Motiv
   „Technologie entschlüsseln". Zero-Dependency, headless-sicher über
   decoderTestState()/decoderPick()-Hooks.
   ===================================================================== */
(function () {
  'use strict';
  function L(de, en) {
    const lang = (typeof I18N !== 'undefined' && I18N.lang) || 'de';
    return lang !== 'de' ? en : de;
  }
  const PAIRS = [
    { sym: '☉', de: 'Energie · Sonne', en: 'Energy · Sun' },
    { sym: '☽', de: 'Zeit · Mond', en: 'Time · Moon' },
    { sym: '♂', de: 'Krieg · Waffe', en: 'War · Weapon' },
    { sym: '♃', de: 'Wissen · Lehrtor', en: 'Knowledge · Lore' },
    { sym: '♄', de: 'Grenze · Port', en: 'Boundary · Gate' },
    { sym: '⌬', de: 'Antik-Netz', en: 'Ancient web' },
    { sym: '☍', de: 'Brücke · Tor', en: 'Bridge · Portal' },
    { sym: '⚹', de: 'Sternenkarte', en: 'Star chart' }
  ];
  const ROUNDS = 3;
  let G = null;
  function TT(key, params) { try { if (typeof I18N !== 'undefined') return I18N.T(key, params); } catch (e) { /* noop */ } return key; }
  function streak() { try { return (typeof S !== 'undefined' && S) ? (S.decStreak || 0) : 0; } catch (e) { return 0; } }
  function setStreak(v) {
    try { if (typeof S !== 'undefined' && S) { S.decStreak = v; S.decBest = Math.max(S.decBest || 0, v); } } catch (e) { /* noop */ }
  }
  function shuffle(a) {
    const r = a.slice();
    for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = r[i]; r[i] = r[j]; r[j] = t; }
    return r;
  }
  function newRound() {
    const target = PAIRS[Math.floor(Math.random() * PAIRS.length)];
    const others = shuffle(PAIRS.filter(p => p !== target)).slice(0, 3);
    G.opts = shuffle([target].concat(others));
    G.target = target;
    G.answered = false;
  }
  function showDecoder() {
    if (typeof S === 'undefined' || !S) return;
    G = { round: 1, correct: 0, opts: [], target: null, answered: false, phase: 'play' };
    newRound();
    render();
  }
  function decoderPick(i) {
    if (!G || G.phase !== 'play' || G.answered) return;
    G.answered = true;
    const ok = G.opts[i] === G.target;
    if (ok) {
      G.correct++;
      if (typeof SFX !== 'undefined' && SFX.glyphChime) { try { SFX.glyphChime(); } catch (e) { /* noop */ } }
      try { if (typeof S !== 'undefined' && S && S.research) S.research.rp = (S.research.rp || 0) + 4; } catch (e) { /* noop */ }
      if (typeof note === 'function') note('⌬ ' + L('Glyph entschlüsselt: ', 'Glyph decoded: ') + G.target.sym + ' = ' + L(G.target.de, G.target.en) + ' (+4 RP)');
      if (G.round >= ROUNDS) {
        G.phase = 'won';
        const st = streak() + 1;
        setStreak(st);
        try {
          if (typeof S !== 'undefined' && S) {
            if (S.research) S.research.rp = (S.research.rp || 0) + 6;
            if (S.res) S.res.tech = (S.res.tech || 0) + 3;
          }
        } catch (e) { /* noop */ }
        if (typeof note === 'function') note(TT('game.dyn.dec.win_note', [st]));
        if (typeof toast === 'function') toast('✔ ' + TT('game.dyn.dec.win'));
      } else {
        G.round++;
        newRound();
      }
    } else {
      if (typeof SFX !== 'undefined' && SFX.dialBad) { try { SFX.dialBad(); } catch (e) { /* noop */ } }
      G.phase = 'lost';
      setStreak(0);
      if (typeof note === 'function') note(TT('game.dyn.dec.fail_note', [L(G.target.de, G.target.en)]));
      if (typeof toast === 'function') toast('✘ ' + TT('game.dyn.dec.fail'));
    }
    render();
  }
  function decoderAgain() { showDecoder(); }
  function closeDecoder() {
    G = null;
    const m = (typeof $ === 'function') ? $('modal') : (typeof document !== 'undefined' ? document.getElementById('modal') : null);
    if (m) { m.style.display = 'none'; m.innerHTML = ''; m.onclick = null; }
  }
  function decoderTestState() { return G; }
  function render() {
    const m = (typeof $ === 'function') ? $('modal') : (typeof document !== 'undefined' ? document.getElementById('modal') : null);
    if (!m || !G) return;
    const st = streak();
    let html = '<div style="max-width:600px;margin:5vh auto;background:#0d1522;border:1px solid #a78bfa;border-radius:10px;padding:16px;font-family:monospace;color:#e2e8f0">';
    html += '<div style="color:#c4b5fd;font-size:14px;margin-bottom:4px">⌬ ' + TT('game.dyn.dec.title') + '</div>';
    html += '<div style="font-size:11px;color:#94a3b8;margin-bottom:10px">' + TT('game.dyn.dec.hint') + '</div>';
    html += '<div style="font-size:11px;color:#64748b;margin-bottom:8px">' + TT('game.dyn.dec.round') + ' ' + Math.min(G.round, ROUNDS) + '/' + ROUNDS + ' · 🔥 ' + TT('game.dyn.dec.streak') + ': ' + st + '</div>';
    if (G.phase === 'play') {
      html += '<div style="text-align:center;font-size:52px;margin:14px 0;color:#e9d5ff;text-shadow:0 0 14px rgba(167,139,250,0.55)">' + G.target.sym + '</div>';
      html += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">';
      G.opts.forEach((p, i) => {
        html += '<button class="small" style="padding:9px 6px;font-size:12px" onclick="decoderPick(' + i + ')">' + L(p.de, p.en) + '</button>';
      });
      html += '</div>';
    } else if (G.phase === 'won') {
      html += '<div style="text-align:center;font-size:14px;color:#4ade80;margin:16px 0">✔ ' + TT('game.dyn.dec.win') + '</div>';
    } else if (G.phase === 'lost') {
      html += '<div style="text-align:center;font-size:13px;color:#ef4444;margin:16px 0">✘ ' + TT('game.dyn.dec.fail') + '</div>';
      html += '<div style="text-align:center;font-size:12px;color:#94a3b8;margin-bottom:10px">' + L('Die richtige Lesart war: ', 'The right reading was: ') + G.target.sym + ' = ' + L(G.target.de, G.target.en) + '</div>';
    }
    html += '<div style="display:flex;justify-content:flex-end;gap:6px;margin-top:12px">';
    if (G.phase === 'won' || G.phase === 'lost') html += '<button class="small" onclick="decoderAgain()">⌬ ' + L('Nochmal decodieren', 'Decode again') + '</button>';
    html += '<button class="small" onclick="closeDecoder()">✖ ' + L('Schließen', 'Close') + '</button>';
    html += '</div></div>';
    m.innerHTML = html;
    m.style.display = 'flex';
    m.onclick = e => { if (e.target === m) closeDecoder(); };
  }
  globalThis.showDecoder = showDecoder;
  globalThis.decoderPick = decoderPick;
  globalThis.decoderAgain = decoderAgain;
  globalThis.closeDecoder = closeDecoder;
  globalThis.decoderTestState = decoderTestState;
  if (typeof window !== 'undefined') {
    window.showDecoder = showDecoder; window.decoderPick = decoderPick;
    window.decoderAgain = decoderAgain; window.closeDecoder = closeDecoder;
    window.decoderTestState = decoderTestState;
  }
})();