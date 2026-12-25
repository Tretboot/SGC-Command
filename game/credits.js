/* =====================================================================
   SGC Command · game/credits.js (v0.62 / N18)
   Abspann im Solo-Wing-Stil: scrollender Crawl, der alle erwähnt, die
   am Projekt mitgewirkt haben — Modell-Schichten, Forschungsrahmen,
   Engine-Erbe, Assets & Lizenz. Zugang: ESC-Menü → 🎬 Abspann, oder der
   Sieger-Bildschirm nach der Kampagne. Stil-Hommage an Solo Wing 1990
   (MIT) — reiner Eigenbau, keine fremden Assets.
   ===================================================================== */
(function () {
  'use strict';
  function L(de, en) {
    const lang = (typeof I18N !== 'undefined' && I18N.lang) || 'de';
    return lang !== 'de' ? en : de;
  }
  let _styleInjected = false;
  function injectStyle() {
    if (_styleInjected || typeof document === 'undefined' || !document.head) return;
    try {
      const st = document.createElement('style');
      st.id = 'sgc-credits-style';
      st.textContent = '@keyframes sgcCrawl{from{transform:translateY(105%)}to{transform:translateY(-160%)}}'
        + '.sgc-credits-box{max-width:760px;width:94vw;margin:4vh auto;background:#000;border:1px solid #facc15;border-radius:10px;padding:14px;font-family:monospace;color:#e2e8f0;overflow:hidden;height:82vh;position:relative}'
        + '.sgc-credits-crawl{animation:sgcCrawl 75s linear forwards;will-change:transform}'
        + '.sgc-credits-crawl h3{color:#facc15;font-size:15px;letter-spacing:2px;margin:26px 0 8px;text-align:center}'
        + '.sgc-credits-crawl h2{color:#7dd3fc;font-size:20px;letter-spacing:3px;margin:30px 0 6px;text-align:center}'
        + '.sgc-credits-crawl .role{color:#facc15;font-size:12px;text-align:center;margin-top:10px}'
        + '.sgc-credits-crawl p{color:#cbd5e1;font-size:12.5px;line-height:1.55;margin:3px 0;text-align:center}'
        + '.sgc-credits-crawl .dim{color:#64748b;font-size:11px}'
        + '.sgc-credits-crawl .big{color:#fff;font-size:14px;letter-spacing:1px}'
        + '.sgc-credits-close{position:absolute;top:8px;right:10px;z-index:2}';
      document.head.appendChild(st);
      _styleInjected = true;
    } catch (e) { /* noop */ }
  }
  function showCredits() {
    injectStyle();
    const m = (typeof $ === 'function') ? $('modal') : (typeof document !== 'undefined' ? document.getElementById('modal') : null);
    if (!m) return;
    const rows = [
      ['h2', L('◎ SGC COMMAND', '◎ SGC COMMAND')],
      ['p dim', L('Stargate Command · Cheyenne Mountain Complex · Ebene 28', 'Stargate Command · Cheyenne Mountain Complex · Level 28')],
      ['p dim', L('Ein Multi-Agenten-Pair-Programming-Feldversuch', 'A multi-agent pair-programming field trial')],
      ['h3', L('PROJEKTLEITUNG & KOMMANDEUR', 'PROJECT LEAD & COMMANDER')],
      ['big', 'Tretboot'],
      ['p dim', L('Vision, Orders, Playtest-Feedback & die Hand am Berg', 'Vision, orders, playtest feedback & the hand on the mountain')],
      ['h3', L('FORSCHUNGSRAHMEN', 'RESEARCH FRAME')],
      ['p', L('Universität Osnabrück — Kognitionswissenschaft & Informatik', 'University of Osnabrück — Cognitive Science & Computer Science')],
      ['p dim', L('Studie zu LLM-Agenten im iterativen Software-Engineering', 'Study of LLM agents in iterative software engineering')],
      ['h3', L('MODELL-SCHICHTEN & IHRE MEILENSTEINE', 'MODEL LAYERS & THEIR MILESTONES')],
      ['role', 'Gemini 4 Argon'],
      ['p dim', L('Initial-Engine, 2:1-Voxel-Projektion, „Chevron 8: Die dritte Dimension“', 'Initial engine, 2:1 voxel projection, "Chevron 8: The Third Dimension"')],
      ['role', 'Claude Opus 5.5'],
      ['p dim', L('Krankenstation Ebene 21, SGC-Inzidenten, i18n-Architektur-Refactoring', 'Medbay Level 21, SGC incidents, i18n architecture refactoring')],
      ['role', 'Gemini 3.8 Flash (High)'],
      ['p dim', L('MIDI/Strudel-Sound-Engine, SGC-AMP Winamp-Player, Oszilloskop', 'MIDI/Strudel sound engine, SGC-AMP Winamp player, oscilloscope')],
      ['role', 'Qwen 3.8 27b · Qwen 3.5 122b · Commander Qwen'],
      ['p dim', L('Fundament, Dokumentations-Audits, Repository-Hygiene, i18n-Grundlage', 'Foundation, documentation audits, repo hygiene, i18n groundwork')],
      ['role', 'Qwen4'],
      ['p dim', L('Balancing-Simulation, Planeten-Reiseebene, GfxLock & Polishing', 'Balancing simulation, planet journey layer, GfxLock & polishing')],
      ['h3', L('ENGINE-ERBE & INSPIRATION', 'ENGINE HERITAGE & INSPIRATION')],
      ['big', 'Solo Wing 1990 (MIT)'],
      ['p dim', L('Respekt für Code & MOD-Ökonomie — dieser Abspann ist eine Hommage', 'Respect for code & MOD economy — this credits roll is a homage')],
      ['p', 'Wing Commander · X-COM/TFTD · Stargate SG-1'],
      ['p dim', L('Taktik-Formate, 90er-Sound-Charakter & der Erzählstil, dem wir folgen', 'Tactical formats, 90s sound character & the narrative style we follow')],
      ['h3', L('ASSETS & TECHNOLOGIE', 'ASSETS & TECHNOLOGY')],
      ['p', 'NASA (gemeinfreie Weltraum-Bilder) · Blender · Strudel/TidalCycles'],
      ['p dim', L('Zero-Dependency: Vanilla JS, WebAudio, WebGL & CP437 — passt auf eine Floppy', 'Zero-dependency: vanilla JS, WebAudio, WebGL & CP437 — fits a floppy')],
      ['h3', L('LIZENZ', 'LICENSE')],
      ['p', 'AGPL-3.0-or-later'],
      ['h3', L('DANK', 'THANKS')],
      ['p', L('An alle Playtest-Seeds, SG-1-Fans & die Teeküche von Ebene 28', 'To all playtest seeds, SG-1 fans & the level-28 kitchenette')],
      ['p dim', L('„Ich gehe. Ihr werdet gleich explodieren.“ — Teal\'c', '"I am leaving. You are about to explode." — Teal\'c')],
      ['p big', L('SG-1 VERLIERT NIE.', 'SG-1 NEVER LOSES.')],
      ['p dim', L('… dieses Dokument regelt nur, wie.', '… this document only regulates how.')],
      ['p', '◎ IN DER TAT. / IN FACT.']
    ];
    let html = '<div class="sgc-credits-box"><button class="small sgc-credits-close" onclick="closeCredits()">✖ ' + L('Schließen', 'Close') + '</button><div class="sgc-credits-crawl">';
    for (const r of rows) {
      if (r[0] === 'h2') html += '<h2>' + r[1] + '</h2>';
      else if (r[0] === 'h3') html += '<h3>' + r[1] + '</h3>';
      else if (r[0] === 'role') html += '<p class="role">' + r[1] + '</p>';
      else if (r[0] === 'big') html += '<p class="big">' + r[1] + '</p>';
      else if (r[0] === 'p dim') html += '<p class="dim">' + r[1] + '</p>';
      else html += '<p>' + r[1] + '</p>';
    }
    html += '</div></div>';
    m.innerHTML = html;
    m.style.display = 'flex';
    m.onclick = e => { if (e.target === m) closeCredits(); };
  }
  function closeCredits() {
    const m = (typeof $ === 'function') ? $('modal') : (typeof document !== 'undefined' ? document.getElementById('modal') : null);
    if (m) { m.style.display = 'none'; m.innerHTML = ''; m.onclick = null; }
  }
  globalThis.showCredits = showCredits;
  globalThis.closeCredits = closeCredits;
  if (typeof window !== 'undefined') { window.showCredits = showCredits; window.closeCredits = closeCredits; }
})();