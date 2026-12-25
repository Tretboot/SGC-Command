/* =====================================================================
   SGC Command · game/journey.js (v0.62 / N16)
   Planeten-Reiseebene: Canvas-Zwischenkarte pro Biom, Marsch mit
   Terrain-Tempo (Waldmärsche langsam), Wetter (Sandstürme & Co.) und
   Random Encounters (Hinterhalt/Event). Ankunft startet die Mission.
   Texte über ctext() mit DE/EN-Fallback. Headless-sicher: rAF-Stub im
   Test → journeyForceArrive()/journeySetWeather() als Hooks.
   ===================================================================== */
(function () {
  'use strict';
  const JOURNEY_BIOMES = {
    desert:  { speed: 1.00, encRate: 0.30, weather: 'sandstorm', sky: '#d8b46a', ground: '#c2a05a', accent: '#8a6d3b', deco: 'dunes',  label: 'Wüste',     labelEn: 'Desert' },
    jungle:  { speed: 0.55, encRate: 0.45, weather: 'rain',      sky: '#2d5a2d', ground: '#1e4620', accent: '#3a7d3a', deco: 'canopy', label: 'Dschungel', labelEn: 'Jungle' },
    nordic:  { speed: 0.80, encRate: 0.30, weather: 'blizzard',  sky: '#9fb8cc', ground: '#cddce8', accent: '#6c8ba4', deco: 'ice',    label: 'Nordwelt',  labelEn: 'Nordic' },
    mystic:  { speed: 0.90, encRate: 0.25, weather: 'mist',      sky: '#6b5a8e', ground: '#4a3d6b', accent: '#9d8ac7', deco: 'mist',   label: 'Mystikwelt', labelEn: 'Mystic' },
    ancient: { speed: 1.00, encRate: 0.25, weather: 'dust',      sky: '#8a7a5a', ground: '#6b5d42', accent: '#b0a080', deco: 'ruins',  label: 'Antik',     labelEn: 'Ancient' },
    city:    { speed: 1.10, encRate: 0.20, weather: 'clear',     sky: '#5a6a7a', ground: '#3d4a5a', accent: '#8a9aaa', deco: 'blocks', label: 'Stadt',     labelEn: 'City' },
    asgard:  { speed: 1.20, encRate: 0.10, weather: 'clear',     sky: '#3a5a8a', ground: '#2a4a7a', accent: '#7aa0d0', deco: 'stars',  label: 'Asgard',    labelEn: 'Asgard' },
    sgc:     { speed: 1.20, encRate: 0.05, weather: 'clear',     sky: '#4a5568', ground: '#2d3748', accent: '#a0aec0', deco: 'rock',   label: 'Berg',      labelEn: 'Mountain' },
    chulak:  { speed: 0.60, encRate: 0.40, weather: 'rain',      sky: '#3a5a3a', ground: '#2a4a2a', accent: '#4a7d4a', deco: 'canopy', label: 'Chulak-Dschungel', labelEn: 'Chulak Jungle' },
    temple:  { speed: 0.90, encRate: 0.30, weather: 'dust',      sky: '#7a6a4a', ground: '#5d5138', accent: '#9a8a60', deco: 'ruins',  label: 'Tempel',    labelEn: 'Temple' },
    // v0.62 (N20): Neue Biome — Aschewelt & Archipel
    ash:     { speed: 0.85, encRate: 0.35, weather: 'ashfall',   sky: '#4a3a30', ground: '#33261e', accent: '#8a5a3a', deco: 'ember',  label: 'Aschewelt',  labelEn: 'Ash World' },
    ocean:   { speed: 0.70, encRate: 0.30, weather: 'squall',    sky: '#3a6a8a', ground: '#2a5a7a', accent: '#6aa0c0', deco: 'waves',  label: 'Archipel',   labelEn: 'Archipelago' },
    // v0.66 (N26): Neue Biome — Polarlichtwelt & Kristallwelt
    aurora:  { speed: 0.90, encRate: 0.30, weather: 'aurorawind', sky: '#1a2440', ground: '#243044', accent: '#5eead4', deco: 'aurora', label: 'Polarlichtwelt', labelEn: 'Aurora World' },
    crystal: { speed: 0.85, encRate: 0.35, weather: 'shardfall', sky: '#241a3d', ground: '#33264d', accent: '#c084fc', deco: 'crystal', label: 'Kristallwelt', labelEn: 'Crystal World' }
  };
  function biomeKeyFor(mission) {
    const cand = [mission.theme, mission.map];
    try {
      if (typeof getPlanetProfile === 'function' && mission.planet) {
        const prof = getPlanetProfile(mission.planet);
        if (prof) { cand.unshift(prof.biome, prof.map); }
      }
    } catch (e) { /* headless */ }
    for (const c of cand) { if (c && JOURNEY_BIOMES[c]) return c; }
    return 'desert';
  }
  function hashStr(s) { let h = 2166136261; for (let i = 0; i < (s || '').length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0); }
  function JT(id, de, en) {
    try { if (typeof ctext === 'function') { const v = ctext(id, de, en); if (v) return v; } } catch (e) { /* noop */ }
    const lang = (typeof I18N !== 'undefined' && I18N.lang) || 'de';
    return lang !== 'de' ? en : de;
  }
  function JNote(msg) { try { if (typeof note === 'function') note(msg); } catch (e) { /* noop */ } }
  function JToast(msg) { try { if (typeof toast === 'function') toast(msg); } catch (e) { /* noop */ } }
  /* ---------- Encounter-Events (Entscheidungen unterwegs) ---------- */
  const JOURNEY_EVENTS = [
    { id: 'je-relikt',
      tit: () => JT('je.relikt.t', 'Halb im Sand: ein antikes Täfelchen', 'Half-buried: an Ancient tablet fragment'),
      intro: () => JT('je.relikt.i', 'Es pulsiert schwach im Takt eines unbekannten Stroms. Carters Blick wird glasig-fern.', 'It pulses faintly in the rhythm of an unknown current. Carter\'s gaze turns far-away.'),
      choices: [
        { l: () => JT('je.relikt.a', 'Sichern & analysieren (+14 RP, −4 Moral)', 'Secure & analyze (+14 RP, −4 morale)'), fx: { rp: 14 }, morale: -4,
          res: () => JT('je.relikt.ar', 'Die Inschrift ist unlesbar — aber die Energiesignatur nicht. McKay brummt bereits.', 'The inscription is unreadable — but the energy signature is not. McKay is already humming.') },
        { l: () => JT('je.relikt.b', 'Liegen lassen (+6 Moral)', 'Leave it (+6 morale)'), fx: {}, morale: 6,
          res: () => JT('je.relikt.br', 'Manche Gräber lässt man liegen. Der Trupp atmet auf.', 'Some graves one should leave them. The squad breathes easy.') }
      ] },
    { id: 'je-verwundet',
      tit: () => JT('je.verw.t', 'Verwundeter am Wegrand', 'Wounded by the roadside'),
      intro: () => JT('je.verw.i', 'Ein Kolonist — oder war es ein Jaffa? Die Uniform ist zu schmutzig für eine Antwort.', 'A colonist — or was it a Jaffa? The uniform is too dirty for an answer.'),
      choices: [
        { l: () => JT('je.verw.a', 'Versorgen (−10 Medizin, +8 Moral)', 'Treat him (−10 medicine, +8 morale)'), fx: { medicine: -10 }, morale: 8,
          res: () => JT('je.verw.ar', 'Er flüstert „Danke“ — in einem Dialekt, den Daniel mitschreibt.', 'He whispers "thank you" — in a dialect Daniel writes down.') },
        { l: () => JT('je.verw.b', 'Weiterziehen (−5 Moral)', 'Move on (−5 morale)'), fx: {}, morale: -5,
          res: () => JT('je.verw.br', 'Die Stille hinter Ihnen ist schwer. Niemand spricht vom Marschende-Wetterspruch.', 'The silence behind you is heavy. Nobody speaks of the march-end weather saying.') }
      ] },
    { id: 'je-signal',
      tit: () => JT('je.sig.t', 'Ein Notsignal aus dem Versatz', 'A distress signal from the outback'),
      intro: () => JT('je.sig.i', 'Altes SGC-Funksignal, 50% Rauschen — oder eine Lockpfeife. Hammond würde fragen: Du oder die Moral?', 'Old SGC radio signal, 50% noise — or a bait whistle. Hammond would ask: you or morale?'),
      choices: [
        { l: () => JT('je.sig.a', 'Antworten (50/50: +18 RP oder Hinterhalt)', 'Answer (50/50: +18 RP or ambush)'), gamble: true, res: () => '' },
        { l: () => JT('je.sig.b', 'Ignorieren (+3 Moral, sicher)', 'Ignore (+3 morale, safe)'), fx: {}, morale: 3,
          res: () => JT('je.sig.br', 'Das Signal bricht ab. Vielleicht war es auch nur ein Sturm mit Funkgerät.', 'The signal cuts out. Maybe it was just a storm with a radio.') }
      ] },
    { id: 'je-falle',
      tit: () => JT('je.fall.t', 'Eine zu offensichtliche Falle', 'A too-obvious trap'),
      intro: () => JT('je.fall.i', 'Frische Stabwaffen-Spuren, ein umgestürzter Felsen, kein Vogel singt. Teal\'c bleibt stehen.', 'Fresh staff-weapon tracks, an overturned rock, no birds singing. Teal\'c stops.'),
      choices: [
        { l: () => JT('je.fall.a', 'Weit umgehen (+8 Moral, langsamer Marsch)', 'Wide detour (+8 morale, slower march)'), fx: {}, morale: 8, detour: true,
          res: () => JT('je.fall.ar', 'Teal\'c nickt kurz — das ist von ihm ein Danklied.', 'Teal\'c nods briefly — from him, that is a thank-you hymn.') },
        { l: () => JT('je.fall.b', 'Durchbrechen (−8 HP beim Anführer, +12 Erz)', 'Break through (−8 HP leader, +12 ore)'), fx: { ore: 12 }, hp: -8,
          res: () => JT('je.fall.br', 'Der Felsen fällt — und nimmt einen Splitter der Panzerung mit. Die Beute wiegt nach.', 'The rock falls — and takes an armor splinter with it. The loot weighs heavy.') }
      ] },
  // v0.62 (N19): Zwei neue Encounter-Events — Window-of-Opportunity- & Fragile-Balance-Hommage
  { id: 'je-echo', tit: () => JT('je.echo.t', 'Ein Echo flussaufwärts', 'An echo upstream'),
    intro: () => JT('je.echo.i', 'Deine eigene Stimme ruft vom Fluss — von gestern. Oder von morgen. Die Zeit an P4X-639 lässt grüßen.', 'Your own voice calls from the river — from yesterday. Or from tomorrow. The time at P4X-639 says hello.'),
    choices: [
      { l: () => JT('je.echo.a', 'Antwort zurückschreien (+12 RP)', 'Shout an answer back (+12 RP)'), fx: { rp: 12 },
        res: () => JT('je.echo.ar', 'Das Echo antwortet mit einer Koordinate. Kein Ende in Sicht — aber gute Laune.', 'The echo answers with coordinates. No end in sight — but good mood.') },
      { l: () => JT('je.echo.b', 'Ohrstopfen & weitermarschieren (+5 Moral)', 'Plug ears & keep marching (+5 morale)'), fx: {}, morale: 5,
        res: () => JT('je.echo.br', 'Manche Schleifen betritt man nicht. Der Marsch ist ruhiger.', 'Some loops are better not entered. The march is quieter.') }
    ] },
  { id: 'je-swap', tit: () => JT('je.swap.t', 'Vertauschte Blicke beim Frühstück', 'Swapped looks at breakfast'),
    intro: () => JT('je.swap.i', 'McKay und Teal\'c starren sich seit dem Frühstück an. Wer von beiden trägt hier die Brille — und wer redet da wie Teal\'c?', 'McKay and Teal\'c have been staring at each other since breakfast. Who is wearing the glasses — and who is talking like Teal\'c?'),
    choices: [
      { l: () => JT('je.swap.a', 'Fraiser untersuchen lassen (−8 Medizin, +10 RP)', 'Have Fraiser examine (−8 medicine, +10 RP)'), fx: { medicine: -8, rp: 10 },
        res: () => JT('je.swap.ar', 'Kein Symbiont. Nur zwei stolze Narzissten zur selben Zeit — das Team lacht erstmals seit Wochen.', 'No symbiote. Just two proud narcissists at the same time — the team laughs for the first time in weeks.') },
      { l: () => JT('je.swap.b', 'Beobachten & Notizen machen (+7 Moral)', 'Observe & take notes (+7 morale)'), fx: {}, morale: 7,
        res: () => JT('je.swap.br', 'Daniel diktiert drei Seiten — die Kantine verlangt eine Vorlage.', 'Daniel dictates three pages — the canteen requests a presentation.') }
    ] },
  // v0.62 (N20): Quest-Kette — Beacon (GfxLock-Pipeline) & Echo-Rückkopplung (flag-gated)
  { id: 'je-beacon', tit: () => JT('je.beacon.t', 'Ein antiker Beacon erwacht', 'An ancient beacon awakens'),
    intro: () => JT('je.beacon.i', 'Zwischen den Felsen steht ein Antik-Beacon — er erwacht, wenn ihr näher kommt. Das Sensor-Raster flackert: Die Anomalie könnte den Einsatz-Feed verriegeln.', 'An Ancient beacon stands among the rocks — it wakes as you approach. The sensor grid flickers: the anomaly could lock the mission feed.'),
    choices: [
      { l: () => JT('je.beacon.a', 'Beacon aktivieren (+15 RP, Feed-Lock)', 'Activate the beacon (+15 RP, feed lock)'), fx: { rp: 15 }, gfxLock: 'webgl3d',
        gfxReason: 'Der antike Beacon überlagert das Sensor-Raster — nur der 3D-Kern stabilisiert das Bild.',
        gfxReasonEn: 'The ancient beacon overlays the sensor grid — only the 3D core stabilizes the image.',
        res: () => JT('je.beacon.ar', 'Der Beacon singt in einer Sprache aus Licht. Carter notiert: „Das Tor sieht euch jetzt — und ihr es.“ Der Einsatz-Feed rastet auf 3D ein.', 'The beacon sings in a language of light. Carter notes: "The gate sees you now — and you it." The mission feed snaps to 3D.') },
      { l: () => JT('je.beacon.b', 'Aussitzen & beobachten (+8 Moral)', 'Sit it out & observe (+8 morale)'), fx: {}, morale: 8,
        res: () => JT('je.beacon.br', 'Ihr lasst den Beacon brummen, bis er einschläft. Teal\'c: „Manche Götter muss man nicht wecken.“', 'You let the beacon hum until it sleeps. Teal\'c: "Some gods need not be woken."') }
    ] },
  { id: 'je-echo2', req: 'je-echo:0', tit: () => JT('je.echo2.t', 'Rückkopplung', 'Feedback'),
    intro: () => JT('je.echo2.i', 'Dein zurückgerufener Ruf kehrt als Echo zurück — nur, dass die Stimme jetzt DEINE ist. Die Schleife an P4X-639 spinnt weiter.', 'The call you shouted back returns as an echo — only now the voice is YOURS. The loop at P4X-639 keeps spinning.'),
    choices: [
      { l: () => JT('je.echo2.a', 'Der Stimme folgen (+18 RP)', 'Follow the voice (+18 RP)'), fx: { rp: 18 },
        res: () => JT('je.echo2.ar', 'Du läufst der eigenen Stimme nach — und findest am Ufer eine Nachricht in Gate-Symbolen: „Kein Ende. Noch nicht.“', 'You follow your own voice — and find a message in gate symbols on the bank: "No end. Not yet."') },
      { l: () => JT('je.echo2.b', 'Schleife kappen (+10 Erz)', 'Sever the loop (+10 ore)'), fx: { ore: 10 },
        res: () => JT('je.echo2.br', 'Ein Splitter Antik-Glas im Wasser — die Stimme verstummt. Manchmal muss man die Schleife brechen, um sich selbst zu hören.', 'A shard of Ancient glass in the water — the voice falls silent. Sometimes you have to break the loop to hear yourself.') }
    ] }
  ];
  /* ---------- Reise-Zustand & Start ---------- */
  let J = null;
  function syncState() { try { if (typeof S !== 'undefined') S.journeyState = J; } catch (e) { /* noop */ } }
  function pName(mission) {
    try {
      if (typeof PLANETS !== 'undefined' && PLANETS[mission.planet]) {
        const p = PLANETS[mission.planet];
        const en = (typeof I18N !== 'undefined' && I18N.lang === 'en');
        return (en && p.nameEn) ? p.nameEn : p.name;
      }
    } catch (e) { /* noop */ }
    return mission.planet || '?';
  }
  function missionName(mission) {
    const en = (typeof I18N !== 'undefined' && I18N.lang === 'en');
    return (en && mission.nameEn) ? mission.nameEn : (mission.name || mission.id);
  }
  function startJourney(mission, teamIds, startWithAuto) {
    if (!mission || typeof S === 'undefined') return;
    S.journeyDone = S.journeyDone || {};
    if (S.journeyDone[mission.id]) {
      if (typeof launchMission === 'function') launchMission(mission, teamIds, startWithAuto, true);
      return;
    }
    const bKey = biomeKeyFor(mission);
    J = {
      mission: mission, teamIds: teamIds || [], startWithAuto: !!startWithAuto,
      biome: bKey, cfg: JOURNEY_BIOMES[bKey],
      prog: 0, started: false, paused: false, arrived: false,
      weatherRolled: false, encRolled: false, weather: null,
      pending: null, lastTs: 0, seed: hashStr(mission.planet || mission.id),
      flags: {}, gfxLockHint: null
    };
    syncState();
    renderJourney();
    const lbl = (typeof I18N !== 'undefined' && I18N.lang === 'en') ? JOURNEY_BIOMES[bKey].labelEn : JOURNEY_BIOMES[bKey].label;
    JNote(JT('journey.start', '🪐 Anreise nach ' + pName(mission) + ' (' + lbl + ') — ' + (mission.name || mission.id), '🪐 Journey to ' + pName(mission) + ' (' + lbl + ') — ' + (mission.name || mission.id)));
  }
  function renderJourney() {
    const m = (typeof $ === 'function') ? $('modal') : (typeof document !== 'undefined' ? document.getElementById('modal') : null);
    if (!m || !J) return;
    let html = '<div style="max-width:780px;margin:3vh auto;background:#0d1522;border:1px solid #facc15;border-radius:10px;padding:14px;font-family:monospace;color:#e2e8f0">';
    html += '<div style="color:#facc15;font-size:13px;margin-bottom:6px">🪐 ' + JT('journey.title', 'PLANETEN-ANREISE', 'PLANET JOURNEY') + ' · ' + pName(J.mission) + ' — ' + missionName(J.mission) + '</div>';
    html += '<canvas id="journey-cv" width="740" height="330" style="width:100%;height:auto;background:#000;border:1px solid #334155;border-radius:6px;display:block"></canvas>';
    html += '<div id="journey-info" style="font-size:12px;margin:8px 0;color:#94a3b8;min-height:34px">' + journeyInfoText() + '</div>';
    html += '<div id="journey-actions" style="display:flex;gap:6px;flex-wrap:wrap">' + journeyActionsHtml() + '</div>';
    html += '</div>';
    m.innerHTML = html;
    m.style.display = 'flex';
    drawJourney();
  }
  function journeyInfoText() {
    if (!J) return '';
    if (J.pending) {
      if (J.pending.type === 'ambush') return JT('journey.amb.info', '⚠ HINTERHALT! Feindliche Signale brechen aus dem Terrain — jetzt oder nie.', '⚠ AMBUSH! Hostile signals break from the terrain — now or never.');
      const ev = J.pending.ev;
      return '❓ ' + ev.tit() + ' — ' + ev.intro();
    }
    if (J.arrived) return JT('journey.arrived', '🎯 Ziel erreicht! Das Team sichtet das Einsatzgelände — der Stargate-Strahl wartet auf den Einsatzbefehl.', '🎯 Objective reached! The team scopes the site — the gate beam awaits the launch order.');
    if (!J.started) return JT('journey.hint', '🖇 Klick auf „Marsch starten“. Das Terrain bremst oder beschleunigt — ' + J.cfg.label + ' Tempo ' + J.cfg.speed.toFixed(2) + '×. Wetter & Encounters liegen auf dem Marsch.', '🖇 Click "Start march". Terrain slows or speeds you — ' + J.cfg.labelEn + ' speed ' + J.cfg.speed.toFixed(2) + '×. Weather & encounters lie on the march.');
    if (J.weather) return JT('journey.wxy', '🌪 Wetter: ' + J.weather.toUpperCase() + ' — Sicht & Kampf ändern sich (Modifier geht in den Einsatz über).', '🌪 Weather: ' + J.weather.toUpperCase() + ' — visibility & combat will change (modifier carries into the mission).');
    return JT('journey.march', '🚶 Marsch läuft … ' + Math.round(Math.min(1, J.prog) * 100) + '% — ' + J.cfg.label + ', Tempo ' + J.cfg.speed.toFixed(2) + '×.', '🚶 Marching … ' + Math.round(Math.min(1, J.prog) * 100) + '% — ' + J.cfg.labelEn + ', speed ' + J.cfg.speed.toFixed(2) + '×.');
  }
  function journeyActionsHtml() {
    if (!J) return '';
    const btn = 'style="background:#1e293b;border:1px solid #facc15;color:#facc15;padding:7px 12px;font-family:monospace;font-size:12px;border-radius:6px;cursor:pointer"';
    if (J.pending) {
      if (J.pending.type === 'ambush') {
        return '<button ' + btn + ' onclick="journeyChoice(0)">⚔ ' + JT('je.amb.a', 'Gefecht aufnehmen — Mission jetzt', '⚔ Engage — launch mission now') + '</button>' +
          '<button ' + btn + ' onclick="journeyChoice(1)">🌫 ' + JT('je.amb.b', 'Deckung & Ablenkung (60%)', '🌫 Cover & diversion (60%)') + '</button>';
      }
      return J.pending.ev.choices.map((c, i) => '<button ' + btn + ' onclick="journeyChoice(' + i + ')">' + c.l() + '</button>').join('');
    }
    if (J.arrived) return '<button ' + btn + ' onclick="journeyBeginMission()">▶ ' + JT('journey.begin', 'Einsatz beginnen', 'Begin mission') + '</button>';
    if (!J.started) return '<button ' + btn + ' onclick="journeyStartMarch()">▶ ' + JT('journey.marchbtn', 'Marsch starten', 'Start march') + '</button>';
    return '<span style="color:#64748b;font-size:12px">… ' + JT('journey.running', 'Marsch läuft', 'march in progress') + ' …</span>';
  }
  function updateJourneyHud() {
    try {
      const info = (typeof document !== 'undefined') ? document.getElementById('journey-info') : null;
      const act = (typeof document !== 'undefined') ? document.getElementById('journey-actions') : null;
      if (info) info.innerHTML = journeyInfoText();
      if (act) act.innerHTML = journeyActionsHtml();
    } catch (e) { /* noop */ }
  }
  /* ---------- Marsch, Wetter & Encounters ---------- */
  function journeyStartMarch() {
    if (!J || J.started || J.arrived) return;
    J.started = true;
    J.lastTs = 0;
    updateJourneyHud();
    if (typeof requestAnimationFrame === 'function') J.raf = requestAnimationFrame(marchTick);
  }
  function marchTick(ts) {
    if (!J || J.arrived || J.paused) return;
    const t = ts || 0;
    const dt = J.lastTs ? Math.min(0.06, (t - J.lastTs) / 1000) : 0.016;
    J.lastTs = t;
    J.prog += dt * 0.30 * J.cfg.speed;
    if (!J.weatherRolled && J.prog > 0.35) { J.weatherRolled = true; rollWeather(); }
    if (!J.encRolled && J.prog > 0.70 && !J.paused) { J.encRolled = true; rollEncounter(); }
    if (J.prog >= 1 && !J.paused) { arrive(); return; }
    drawJourney();
    updateJourneyHud();
    if (typeof requestAnimationFrame === 'function') J.raf = requestAnimationFrame(marchTick);
  }
  function rollWeather() {
    if (!J) return;
    const w = J.cfg.weather;
    if (w && w !== 'clear' && Math.random() < 0.4) {
      J.weather = w;
      try { if (typeof S !== 'undefined') S.journeyWeather = w; } catch (e) { /* noop */ }
      JNote(JT('journey.wx', '🌪 Wetterumschwung: ' + w.toUpperCase() + ' — der Marsch wird zäh.', '🌪 Weather shift: ' + w.toUpperCase() + ' — the march turns tough.'));
      JToast(JT('journey.wx.toast', '🌪 ' + w.toUpperCase() + ' — der Modifier geht in den Einsatz über.', '🌪 ' + w.toUpperCase() + ' — the modifier carries into the mission.'));
    }
  }
  function rollEncounter() {
    if (!J) return;
    let rate = J.cfg.encRate;
    if (J.weather === 'sandstorm' || J.weather === 'blizzard' || J.weather === 'ashfall') rate *= 1.5;
    if (Math.random() >= rate) {
      JToast(JT('journey.quiet', '🌲 Der Marsch war still — nur Wind und Fuchsspuren.', '🌲 The march was quiet — only wind and fox tracks.'));
      return;
    }
    if (Math.random() < 0.5) { J.pending = { type: 'ambush' }; }
    else {
      // v0.62 (N20): flag-gater Event-Pool (Quest-Ketten)
      const poolN20 = JOURNEY_EVENTS.filter(e => !e.req || (J.flags && J.flags[e.req]));
      const listN20 = poolN20.length ? poolN20 : JOURNEY_EVENTS;
      J.pending = { type: 'event', ev: listN20[Math.floor(Math.random() * listN20.length)] };
    }
    J.paused = true;
    renderJourney();
  }
  function journeyChoice(i) {
    if (!J || !J.pending) return;
    const p = J.pending;
    if (p.type === 'ambush') {
      if (i === 0) { journeyAbortToMission(); return; }
      if (Math.random() < 0.6) {
        J.pending = null; J.paused = false;
        J.prog = Math.max(0, J.prog - 0.05);
        JNote(JT('journey.esc', '🌫 Deckung & Ablenkung gelungen — die Verfolger verlieren die Spur.', '🌫 Cover & diversion succeeded — the pursuers lose the trail.'));
        renderJourney(); resumeMarch();
      } else { journeyAbortToMission(); }
      return;
    }
    const ev = p.ev, c = ev.choices[i];
    if (!c) return;
    if (c.gamble) {
      if (Math.random() < 0.5) {
        try { if (typeof S !== 'undefined' && S.research) S.research.rp = (S.research.rp || 0) + 18; } catch (e) { /* noop */ }
        JNote(JT('journey.gamble.ok', '📡 Das Signal war echt — ein Tok\'ra-Datencache! +18 RP.', '📡 The signal was real — a Tok\'ra data cache! +18 RP.'));
      } else {
        J.pending = { type: 'ambush' };
        JNote(JT('journey.gamble.bad', '📡 Lockpfeife bestätigt — es war ein Hinterhalt!', '📡 Bait whistle confirmed — it was an ambush!'));
        renderJourney();
        return;
      }
    } else {
      if (c.fx) {
        for (const k in c.fx) {
          const v = c.fx[k];
          if (k === 'rp') { try { if (typeof S !== 'undefined' && S.research) S.research.rp = Math.max(0, (S.research.rp || 0) + v); } catch (e) { /* noop */ } }
          else { try { if (typeof S !== 'undefined') S.res[k] = Math.max(0, (S.res[k] || 0) + v); } catch (e) { /* noop */ } }
        }
      }
      if (typeof c.morale === 'number') {
        try { if (typeof S !== 'undefined') S.roster.forEach(x => { if (x.recruited && !x.dead) x.morale = Math.max(0, Math.min(100, (x.morale || 0) + c.morale)); }); } catch (e) { /* noop */ }
      }
      if (typeof c.hp === 'number') {
        try {
          if (typeof S !== 'undefined') {
            const ids = J.teamIds || [];
            const lead = S.roster.find(x => x.recruited && !x.dead && ids.indexOf(x.id) >= 0) || S.roster.find(x => x.recruited && !x.dead);
            if (lead) lead.hp = Math.max(1, lead.hp + c.hp);
          }
        } catch (e) { /* noop */ }
      }
      if (c.detour) J.prog = Math.max(0, J.prog - 0.08);
      // v0.62 (N20): Quest-Kette — Flag setzen & GfxLock-Hint für den Einsatz übernehmen
      if (!J.flags) J.flags = {};
      J.flags[ev.id + ':' + i] = true;
      if (c.gfxLock) J.gfxLockHint = { mode: c.gfxLock, reason: c.gfxReason || '', reasonEn: c.gfxReasonEn || '' };
      JNote('❓ ' + ev.tit() + ' — ' + (c.res ? c.res() : ''));
    }
    J.pending = null; J.paused = false;
    renderJourney(); resumeMarch();
  }
  function resumeMarch() {
    if (J && J.started && !J.arrived && !J.paused && typeof requestAnimationFrame === 'function') J.raf = requestAnimationFrame(marchTick);
  }
  function journeyAbortToMission() {
    if (!J) return;
    const m = J.mission, t = J.teamIds, sa = J.startWithAuto;
    J = null; syncState();
    JNote(JT('journey.amb.launch', '⚔ Einsatz lokalisiert — das Team bricht direkt ins Gefechts.', '⚔ Mission localized — the team breaks directly into combat.'));
    if (typeof launchMission === 'function') launchMission(m, t, sa, true, true); // v0.67 (N27): Gate lief schon vor der Reise
  }
  function arrive() {
    if (!J || J.arrived) return;
    J.arrived = true; J.prog = 1;
    try { if (typeof S !== 'undefined') { S.journeyDone = S.journeyDone || {}; S.journeyDone[J.mission.id] = 1; } } catch (e) { /* noop */ }
    JNote(JT('journey.arr.note', '🎯 Ziel erreicht auf ' + pName(J.mission) + (J.weather ? ' — Wetter: ' + J.weather.toUpperCase() : '') + '.', '🎯 Objective reached on ' + pName(J.mission) + (J.weather ? ' — weather: ' + J.weather.toUpperCase() : '') + '.'));
    drawJourney(); updateJourneyHud();
  }
  // v0.62 (N20): GfxLock-Hint aus Encounter-Events — hat Vorrang vor dem Planetenprofil
  function applyGfxHintN20(hint) {
    if (!hint || !hint.mode || typeof S === 'undefined' || !S) return;
    S.gfxLockActive = hint.mode;
    S.gfxLockReason = hint.reason || '';
    S.gfxLockReasonEn = hint.reasonEn || '';
    if (typeof setGfxMode === 'function') setGfxMode(hint.mode, true);
    const enN20 = (typeof I18N !== 'undefined' && I18N.lang === 'en');
    JToast(enN20 ? ('📡 Anomaly: sensor feed locked to ' + hint.mode) : ('📡 Anomalie: Sensor-Feed auf ' + hint.mode + ' verriegelt'));
  }
  function journeyBeginMission() {
    if (!J) return;
    const m = J.mission, t = J.teamIds, sa = J.startWithAuto;
    const hintN20 = J.gfxLockHint;
    J = null; syncState();
    if (typeof launchMission === 'function') launchMission(m, t, sa, true, true); // v0.67 (N27): Gate lief schon vor der Reise — skipGate
    applyGfxHintN20(hintN20);
  }
  /* Test-/Skip-Hooks (headless: rAF läuft nicht) */
  function journeyForceArrive() {
    if (!J) return;
    J.started = true; J.prog = 1;
    arrive();
    journeyBeginMission();
  }
  function journeySetWeather(w) {
    if (!J) return;
    J.weather = w;
    try { if (typeof S !== 'undefined') S.journeyWeather = w; } catch (e) { /* noop */ }
    drawJourney(); updateJourneyHud();
  }
  /* ---------- Prozeduraler Karten-Renderer ---------- */
  function drawJourney() {
    if (!J) return;
    let cv = null;
    try { cv = (typeof document !== 'undefined') ? document.getElementById('journey-cv') : null; } catch (e) { /* noop */ }
    if (!cv || typeof cv.getContext !== 'function') return;
    const c = cv.getContext('2d');
    if (!c) return;
    const W = cv.width || 740, H = cv.height || 330;
    const cfg = J.cfg;
    const en = (typeof I18N !== 'undefined' && I18N.lang === 'en');
    const nowJ = (typeof performance !== 'undefined' && performance.now) ? performance.now() : 0;
    c.fillStyle = cfg.sky; c.fillRect(0, 0, W, H);
    c.fillStyle = cfg.ground; c.fillRect(0, H * 0.45, W, H * 0.55);
    let st = (J.seed || 1) >>> 0;
    const rr = () => { st = (Math.imul(st, 1664525) + 1013904223) >>> 0; return st / 4294967296; };
    if (cfg.deco === 'dunes') {
      for (let i = 0; i < 5; i++) {
        c.fillStyle = i % 2 ? cfg.accent : cfg.ground;
        c.beginPath(); const y = H * (0.5 + i * 0.1); c.moveTo(0, y);
        for (let x = 0; x <= W; x += 40) c.lineTo(x, y + Math.sin((x + i * 90) * 0.02) * 8);
        c.lineTo(W, H); c.lineTo(0, H); c.fill();
      }
    } else if (cfg.deco === 'canopy') {
      for (let i = 0; i < 26; i++) {
        const x = rr() * W, y = H * 0.5 + rr() * H * 0.45, r = 10 + rr() * 22;
        c.fillStyle = rr() > 0.5 ? cfg.accent : cfg.ground;
        c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
      }
    } else if (cfg.deco === 'ice') {
      c.strokeStyle = cfg.accent;
      for (let i = 0; i < 14; i++) {
        c.beginPath(); let x = rr() * W, y = H * 0.5 + rr() * H * 0.4; c.moveTo(x, y);
        for (let s = 0; s < 4; s++) { x += (rr() - 0.5) * 60; y += rr() * 20; c.lineTo(x, y); }
        c.stroke();
      }
    } else if (cfg.deco === 'stars') {
      c.fillStyle = '#fff';
      for (let i = 0; i < 40; i++) { c.globalAlpha = 0.3 + rr() * 0.7; c.fillRect(rr() * W, rr() * H * 0.45, 2, 2); }
      c.globalAlpha = 1;
    } else if (cfg.deco === 'blocks') {
      for (let i = 0; i < 12; i++) {
        const x = rr() * W, y = H * 0.5 + rr() * H * 0.35, w2 = 18 + rr() * 30, h2 = 20 + rr() * 50;
        c.fillStyle = rr() > 0.5 ? cfg.accent : '#2a3444'; c.fillRect(x, y - h2, w2, h2);
      }
    } else if (cfg.deco === 'ruins') {
      for (let i = 0; i < 8; i++) {
        const x = rr() * W, y = H * 0.55 + rr() * H * 0.3, h2 = 30 + rr() * 30;
        c.fillStyle = cfg.accent; c.fillRect(x, y - h2, 12, h2);
      }
    } else if (cfg.deco === 'mist') {
      c.globalAlpha = 0.25; c.fillStyle = cfg.accent;
      for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(rr() * W, H * (0.5 + rr() * 0.4), 80 + rr() * 60, 16, 0, 0, 7); c.fill(); }
      c.globalAlpha = 1;
    } else if (cfg.deco === 'ember') {
      // v0.62 (N20): Aschewelt — Glut-Funk & Ascheflocken
      for (let i = 0; i < 26; i++) {
        const x = rr() * W, y = H * 0.4 + rr() * H * 0.5;
        c.fillStyle = i % 5 === 0 ? '#fb923c' : '#6b7280';
        c.globalAlpha = i % 5 === 0 ? 0.8 : 0.4;
        c.fillRect(x, y, 2 + (i % 3), 2 + (i % 2));
      }
      c.globalAlpha = 1;
      for (let i = 0; i < 3; i++) {
        const x = rr() * W, y = H * 0.6 + rr() * H * 0.25, r = 10 + rr() * 14;
        c.fillStyle = '#7c2d12'; c.globalAlpha = 0.5;
        c.beginPath(); c.ellipse(x, y, r, r * 0.3, 0, 0, 7); c.fill();
      }
      c.globalAlpha = 1;
    } else if (cfg.deco === 'waves') {
      // v0.62 (N20): Archipel — Wellenlinien
      c.strokeStyle = cfg.accent; c.globalAlpha = 0.5;
      for (let i = 0; i < 5; i++) {
        const y = H * 0.55 + i * H * 0.09;
        c.beginPath();
        for (let x = 0; x <= W; x += 8) c.lineTo(x, y + Math.sin((x + i * 40) / 22) * 3);
        c.stroke();
      }
      c.globalAlpha = 1;
    } else if (cfg.deco === 'aurora') {
      // v0.66 (N26): Polarlichtwelt — Lichtvorhänge, Sterne & Eisfunken
      for (let i = 0; i < 4; i++) {
        const x0 = rr() * W;
        c.fillStyle = i % 2 ? 'rgba(94,234,212,1)' : 'rgba(167,139,250,1)';
        c.globalAlpha = 0.14 + rr() * 0.14;
        c.beginPath();
        c.moveTo(x0, 0);
        for (let y = 0; y <= H * 0.55; y += 12) c.lineTo(x0 + Math.sin((y + i * 60) * 0.05) * 26, y);
        c.lineTo(x0 + 30 + Math.sin(H * 0.03 + i) * 18, H * 0.55);
        c.lineTo(x0 + 30, 0);
        c.closePath(); c.fill();
      }
      c.globalAlpha = 1;
      c.fillStyle = '#fff';
      for (let i = 0; i < 26; i++) { c.globalAlpha = 0.3 + rr() * 0.6; c.fillRect(rr() * W, rr() * H * 0.4, 2, 2); }
      c.globalAlpha = 1;
    } else if (cfg.deco === 'crystal') {
      // v0.66 (N26): Kristallwelt — schimmernde Kristallnadeln & Funk
      for (let i = 0; i < 9; i++) {
        const x = rr() * W, y = H * 0.55 + rr() * H * 0.35, h2 = 16 + rr() * 34;
        c.fillStyle = i % 3 === 0 ? '#e9d5ff' : cfg.accent;
        c.globalAlpha = 0.45 + rr() * 0.4;
        c.beginPath(); c.moveTo(x, y - h2); c.lineTo(x + 7, y); c.lineTo(x - 7, y); c.closePath(); c.fill();
      }
      c.globalAlpha = 1;
      c.fillStyle = '#f5f3ff';
      for (let i = 0; i < 18; i++) { c.globalAlpha = 0.3 + rr() * 0.5; c.fillRect(rr() * W, H * 0.45 + rr() * H * 0.5, 2, 2); }
      c.globalAlpha = 1;
    } else {
      for (let i = 0; i < 10; i++) {
        const x = rr() * W, y = H * 0.55 + rr() * H * 0.3, r = 8 + rr() * 18;
        c.fillStyle = cfg.accent; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r, y + r); c.lineTo(x - r, y + r); c.fill();
      }
    }
    const gx = W * 0.10, gy = H * 0.72, ox = W * 0.88, oy = H * 0.55, mx = W * 0.5, my = H * 0.42;
    c.strokeStyle = '#facc15'; c.setLineDash([4, 6]); c.globalAlpha = 0.6; c.lineDashOffset = -((nowJ / 40) % 10);
    c.beginPath(); c.moveTo(gx, gy); c.quadraticCurveTo(mx, my, ox, oy); c.stroke();
    c.setLineDash([]); c.globalAlpha = 1;
    c.strokeStyle = '#7dd3fc'; c.lineWidth = 4;
    c.beginPath(); c.ellipse(gx, gy - 14, 16, 22, 0, 0, 7); c.stroke(); c.lineWidth = 1;
    c.fillStyle = '#facc15';
    c.beginPath(); c.moveTo(ox, oy - 26); c.lineTo(ox + 8, oy - 12); c.lineTo(ox - 8, oy - 12); c.fill();
    c.strokeStyle = '#facc15'; c.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(nowJ / 300));
    c.beginPath(); c.arc(ox, oy - 18, 14, 0, 7); c.stroke(); c.globalAlpha = 1;
    const t = Math.max(0, Math.min(1, J.prog || 0));
    const px = (1 - t) * (1 - t) * gx + 2 * (1 - t) * t * mx + t * t * ox;
    const py = (1 - t) * (1 - t) * gy + 2 * (1 - t) * t * my + t * t * oy;
    c.fillStyle = '#4ade80'; c.beginPath(); c.arc(px, py - 6 + Math.sin(nowJ / 180) * 1.5, 6, 0, 7); c.fill();
    c.fillStyle = '#0d1522'; c.fillRect(px - 4, py - 4, 8, 6);
    if (J.weather === 'sandstorm' || J.weather === 'dust') {
      c.strokeStyle = '#e8d9a0'; c.globalAlpha = 0.5;
      for (let i = 0; i < 60; i++) { const x = rr() * W, y = rr() * H; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 14, y + 3); c.stroke(); }
      c.globalAlpha = 1;
    } else if (J.weather === 'rain') {
      c.strokeStyle = '#9fc7ee'; c.globalAlpha = 0.55;
      for (let i = 0; i < 70; i++) { const x = rr() * W, y = rr() * H; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 4, y + 12); c.stroke(); }
      c.globalAlpha = 1;
    } else if (J.weather === 'blizzard') {
      c.fillStyle = '#fff'; c.globalAlpha = 0.7;
      for (let i = 0; i < 80; i++) c.fillRect(rr() * W, rr() * H, 2, 2);
      c.globalAlpha = 1;
    } else if (J.weather === 'mist') {
      c.fillStyle = '#cbb8e8'; c.globalAlpha = 0.18; c.fillRect(0, 0, W, H); c.globalAlpha = 1;
    } else if (J.weather === 'ashfall') {
      // v0.62 (N20): Aschefall — graue Flocken, gelegentliche Glut
      for (let i = 0; i < 70; i++) { const x = rr() * W, y = rr() * H; c.fillStyle = i % 7 === 0 ? '#fb923c' : '#9ca3af'; c.globalAlpha = i % 7 === 0 ? 0.8 : 0.5; c.fillRect(x, y, 2, 2); }
      c.globalAlpha = 1;
    } else if (J.weather === 'squall') {
      // v0.62 (N20): See-Böe — schräge Regenspuren in Teal
      c.strokeStyle = '#7dd3fc'; c.globalAlpha = 0.5;
      for (let i = 0; i < 60; i++) { const x = rr() * W, y = rr() * H; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 10, y + 6); c.stroke(); }
      c.globalAlpha = 1;
    }
    // v0.62 (N17): weiche Vignette + dezente Terminal-Scanlines
    const vKeyJ = W + 'x' + H;
    if (!drawJourney._vig || drawJourney._vig.key !== vKeyJ) {
      const gJ = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.45, W / 2, H / 2, Math.max(W, H) * 0.75);
      gJ.addColorStop(0, 'rgba(0,0,0,0)'); gJ.addColorStop(1, 'rgba(0,0,0,0.3)');
      drawJourney._vig = { key: vKeyJ, g: gJ };
    }
    c.fillStyle = drawJourney._vig.g; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(0,0,0,0.05)';
    for (let sy = 0; sy < H; sy += 4) c.fillRect(0, sy, W, 1);
    c.fillStyle = 'rgba(13,21,34,0.75)'; c.fillRect(0, 0, W, 22);
    c.fillStyle = '#facc15'; c.font = '11px monospace';
    c.fillText((en ? cfg.labelEn : cfg.label) + ' · Tempo ' + cfg.speed.toFixed(2) + '× · ' + (J.weather ? J.weather.toUpperCase() : (en ? 'CLEAR' : 'KLAR')) + ' · ' + Math.round(t * 100) + '%', 8, 15);
  }
  /* ---------- Exports ---------- */
  globalThis.JOURNEY_BIOMES = JOURNEY_BIOMES;
  globalThis.JOURNEY_EVENTS = JOURNEY_EVENTS;
  globalThis.startJourney = startJourney;
  globalThis.journeyStartMarch = journeyStartMarch;
  globalThis.journeyChoice = journeyChoice;
  globalThis.journeyBeginMission = journeyBeginMission;
  globalThis.journeyForceArrive = journeyForceArrive;
  globalThis.journeySetWeather = journeySetWeather;
  globalThis.journeyTestState = function () { return J; };
  globalThis.journeyApplyGfxHint = applyGfxHintN20;
  if (typeof window !== 'undefined') {
    window.JOURNEY_BIOMES = JOURNEY_BIOMES;
    window.startJourney = startJourney;
    window.journeyStartMarch = journeyStartMarch;
    window.journeyChoice = journeyChoice;
    window.journeyBeginMission = journeyBeginMission;
    window.journeyForceArrive = journeyForceArrive;
    window.journeySetWeather = journeySetWeather;
    window.journeyTestState = function () { return J; };
    window.journeyApplyGfxHint = applyGfxHintN20;
  }
})();