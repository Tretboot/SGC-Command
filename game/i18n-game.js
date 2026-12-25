/* =====================================================================
   SGC Command · i18n-game.js (v0.30)
   DE/EN-Tabellen für die Spiel-UI (game/index.html).

   Voraussetzungen:  i18n.js (Engine)
   Schlüsselraum:    game.*
   Bindung:          data-i18n / data-i18n-html / data-i18n-title /
                     data-i18n-aria im HTML
   Regel:            Jeder Key muss in DE und EN existieren (Key-Parität
                     wird von `node test-browser.js` erzwungen).

   Hinweis: Die JS-gerenderten Ansichten (renderBaseSide, renderMedbayView,
   renderCombatUI, …) wechseln in R3/R4 von DE-Literalen auf I18N.T() —
   diese Datei trägt dann auch ihre game.*-Keys.
   Hinweis: Die JS-gerenderten Ansichten (renderBaseSide, renderMedbayView,
   renderCombatUI, …) wechseln in R3/R4 von DE-Literalen auf I18N.T() —
   diese Datei trägt dann auch ihre game.*-Keys.
   
   Mehrsprachigkeit-Plan (v0.30+):
   - i18n-fra.js (Französisch)
   - i18n-es.js (Spanisch)
   - i18n-ja.js (Japanisch)
   - i18n-ru.js (Russisch)
   - i18n-zh.js (Chinesisch)
   
   Sprachen priorisiert nach Stargate-Viewership:
   1. Englisch (Basis)
   2. Spanisch (Lateinamerika, USA)
   3. Chinesisch (Asien)
   4. Japanisch (Asien)
   5. Russisch (Europa/Asien)
   
   Vorgehen für neue Sprache:
   1. Neue Datei game/i18n-{lang}.js erstellen
   2. I18N.add('{lang}', { 'game.key': 'Übersetzung', ... })
   3. I18N.tables in i18n.js erweitern
   4. validLang() in i18n.js um '{lang}' erweitern
   5. test-browser.js um Key-Paritätstest erweitern
   ===================================================================== */
(function () {
  'use strict';
  if (typeof I18N === 'undefined') throw new Error('i18n-game.js benötigt i18n.js');

  /* ---------- Statische Spiel-UI (game/index.html) ---------- */
  I18N.add('de', {
    'game.clipboard.title': 'Hammonds Klemmbrett & Büro (Personalübersicht)',
    'game.research.header_title': 'SGC Labor & Forschung (Ebene 19)',
    'game.save.title': 'Speicherstände & Import/Export (Cookie-Clicker Stil)',
    'game.gfx.title': 'Grafikmodus wechseln: Pixel-Voxel / ASCII-3D / 2D (Taste V)',
    'game.strudel.title': 'Strudel Core Sound-Engine & Live-Coding',
    'game.help.title': 'Anleitung',
    'game.sound.title': 'Sound an/aus',
    'game.go': '▶ Tag beenden',
    'game.lang.btn': 'EN',
    'game.lang.title': 'Sprache wechseln (Switch to English)',
    'game.nav.base': '🏗 Basis',
    'game.nav.map': '🗺 Sternenkarte',
    'game.nav.colonies': '🪐 Kolonien',
    'game.nav.medbay': '🏥 Krankenstation',
    'game.nav.roster': '👥 Roster & Arsenal',
    'game.nav.log': '📜 Protokoll',
    'game.gate.skip': 'Überspringen <span>ESC / Klick</span>',
    'game.boot.sublevel': 'CHEYENNE MOUNTAIN COMPLEX · SUB-EBENE 28',
    'game.boot.status': 'TORRAUM-STATUS: ENERGIE BEREIT<br>AUDIO-SUBSYSTEM & WEBAUDIO-SYNTHESIZER INITIALISIERT',
    'game.boot.btn': '▶ KLICKEN / TASTE DRÜCKEN ZUM EINWÄHLEN',
    'game.intro.audio': '🔊 Ton aktivieren',
    'game.intro.skip': 'Überspringen <span>ESC</span>',
    'game.combat.aria.map': 'Taktische Einsatzkarte',
    'game.combat.aria.minimap': 'Minimap: anklicken, um die Kartenansicht zu verschieben',
    'game.combat.continue': 'Weiter',
    'game.menu.sub': 'PAUSE & SYSTEM-KONFIGURATION',
    'game.menu.resume': '▶ Weiterspielen',
    'game.menu.gfx': '🖥 Grafik-Engine',
    'game.menu.advanced': '⚙ Erweitert · Grafik-Engine (Standard: 3D-Voxel WebGL)',
    'game.menu.gfx.webgl3d': '3D-Voxel WebGL (Standard)',
    'game.menu.gfx.pixel': 'Isometrisch Voxel (Pixel-Art)',
    'game.menu.gfx.ascii': 'ASCII-3D (asciiid / asciicker)',
    'game.menu.gfx.topdown': 'Klassisch 2D Top-Down',
    'game.menu.tutorial': '🎓 Interaktives SGC-Tutorial starten',
    'game.menu.diff': '⚔ Schwierigkeit',
    'game.menu.diff.easy': 'Leicht',
    'game.menu.diff.normal': 'Normal',
    'game.menu.diff.hard': 'Hart',
    'game.menu.strudel': '🎵 Strudel Sound-Engine & Live-Code',
    'game.menu.midi': '🎛 MIDI Controller (Akai Setup)',
    'game.menu.keybinds': '⌨ Tastatur & Tastenbelegung',
    'game.menu.clipboard': '📋 Hammonds Klemmbrett (Personal)',
    'game.menu.saves': '💾 Speicherstände & Import/Export',
    'game.menu.help': '📖 Anleitung',
    'game.menu.replay': '🎬 Intro erneut ansehen',
    'game.menu.sound': '🔊 Sound an/aus',
    'game.menu.newgame': '⟲ Neues Spiel',
    'game.menu.reset': '⏏ Zurücksetzen (ohne Frage)',
    'game.menu.foot': 'ESC = Menü · V = Pixel/ASCII · Q/E = Kamera · TAB = Nächstes Mitglied'
  });
  I18N.add('en', {
    'game.clipboard.title': 'Hammond\'s Clipboard & Office (Personnel Overview)',
    'game.research.header_title': 'SGC Lab & Research (Level 19)',
    'game.save.title': 'Savegames & Import/Export (Cookie-Clicker Style)',
    'game.gfx.title': 'Switch graphics mode: Pixel-Voxel / ASCII-3D / 2D (Key V)',
    'game.strudel.title': 'Strudel Core Sound Engine & Live-Coding',
    'game.help.title': 'Help',
    'game.sound.title': 'Sound on/off',
    'game.go': '▶ End Day',
    'game.lang.btn': 'DE',
    'game.lang.title': 'Switch language (Zu Deutsch)',
    'game.nav.base': '🏗 Base',
    'game.nav.map': '🗺 Starmap',
    'game.nav.colonies': '🪐 Colonies',
    'game.nav.medbay': '🏥 Medbay',
    'game.nav.roster': '👥 Roster & Arsenal',
    'game.nav.log': '📜 Log',
    'game.gate.skip': 'Skip <span>ESC / Click</span>',
    'game.boot.sublevel': 'CHEYENNE MOUNTAIN COMPLEX · SUB-LEVEL 28',
    'game.boot.status': 'GATE ROOM STATUS: ENERGY READY<br>AUDIO SUBSYSTEM & WEBAUDIO SYNTHESIZER INITIALIZED',
    'game.boot.btn': '▶ CLICK / PRESS KEY TO DIAL IN',
    'game.intro.audio': '🔊 Enable Sound',
    'game.intro.skip': 'Skip <span>ESC</span>',
    'game.combat.aria.map': 'Tactical mission map',
    'game.combat.aria.minimap': 'Minimap: click to move the map view',
    'game.combat.continue': 'Continue',
    'game.menu.sub': 'PAUSE & SYSTEM CONFIGURATION',
    'game.menu.resume': '▶ Resume',
    'game.menu.gfx': '🖥 Graphics Engine',
    'game.menu.advanced': '⚙ Advanced · Graphics Engine (Default: 3D-Voxel WebGL)',
    'game.menu.gfx.webgl3d': '3D-Voxel WebGL (Default)',
    'game.menu.gfx.pixel': 'Isometric Voxel (Pixel-Art)',
    'game.menu.gfx.ascii': 'ASCII-3D (asciiid / asciicker)',
    'game.menu.gfx.topdown': 'Classic 2D Top-Down',
    'game.menu.tutorial': '🎓 Start Interactive SGC Tutorial',
    'game.menu.diff': '⚔ Difficulty',
    'game.menu.diff.easy': 'Easy',
    'game.menu.diff.normal': 'Normal',
    'game.menu.diff.hard': 'Hard',
    'game.menu.strudel': '🎵 Strudel Sound Engine & Live-Code',
    'game.menu.midi': '🎛 MIDI Controller (Akai Setup)',
    'game.menu.keybinds': '⌨ Keyboard & Keybindings',
    'game.menu.clipboard': '📋 Hammond\'s Clipboard (Personnel)',
    'game.menu.saves': '💾 Savegames & Import/Export',
    'game.menu.help': '📖 Help',
    'game.menu.replay': '🎬 Replay Intro',
    'game.menu.sound': '🔊 Sound on/off',
    'game.menu.newgame': '⟲ New Game',
    'game.menu.reset': '⏏ Reset (without asking)',
    'game.menu.foot': 'ESC = Menu · V = Pixel/ASCII · Q/E = Camera · TAB = Next Member',
     /* Krankenstation */
     'game.medbay.title': '🏥 Medbay · Level 21',
     'game.medbay.chief': 'CHIEF MEDICAL OFFICER DR. JANET FRAISER · CHEYENNE MOUNTAIN COMPLEX',
     'game.medbay.status': 'BIO-TELEMETRY: ♥ 72 BPM · NORMAL SINUS RHYTHM · SIGNAL STABLE',
     'game.medbay.healrate': 'Station Healing: <b style="color:#4ade80">+{0} HP/Day</b> {1}',
     'game.medbay.noPatients': '✔ No Patients on Ward',
     'game.medbay.allhealthy': 'All SG-1 and support team members are fully operational with 100% HP.',
     'game.medbay.patients': '🩺 Patient Records & Ward Occupancy ({0} Wounded)',
     'game.medbay.inbed': '🛏 In Hospital Bed',
     'game.medbay.outpatient': 'Outpatient',
     'game.medbay.health': 'Health (HP):',
     'game.medbay.injuries': 'Injuries:',
     'game.medbay.fatigue': 'Fatigue:',
     'game.medbay.morale': 'Morale:',
     'game.medbay.btn.treat_all': '💊 Treat All Wounded (-15 ✚ per Soldier)',
     'game.medbay.btn.incident': '☣ Simulate Stargate Medical Incident (Broca / Symbiote / Healing Device)',
     'game.medbay.btn.back': '🏢 Return to Base View (Expand Level 21)',
     /* Forschung */
     'game.research.title': '🔬 SGC Research Laboratory',
     'game.research.subtitle': 'CHIEF SCIENTIST DR. SARAH CARTER · NAQUADAH ANALYSIS & TECHNOLOGY DEVELOPMENT',
     'game.research.points': 'Research Points: <b style="color:#38bdf8">{0}</b>',
     'game.research.done': 'Completed',
     'game.research.locked': '🔒 Requires: {0}',
     'game.research.btn.research': '🔬 Research ({0} RP)',
     'game.research.btn.complete': '✔ Completed',
     'game.research.btn.next': 'Next Technology',
     'game.research.cat.weapons': '🔫 Weapon Technology',
     'game.research.cat.defense': '🛡 Defense & Shields',
     'game.research.cat.space': '🚀 Spaceflight & Propulsion',
     'game.research.cat.medical': '🏥 Medicine & Biotechnology',
     'game.research.cat.comms': '📡 Communication & Sensors',
     /* Tag-Loop & Events */
     'game.day.next': 'End Day & Start Next Day ›',
     'game.day.report': 'SGC Daily Report · Day {0}',
     'game.day.chapter': 'Chapter',
     'game.day.leadership': 'Leadership:',
     'game.day.status_ready': 'GATE: READY',
     'game.day.achievements': 'ACHIEVEMENTS',
     'game.day.enemies': 'ENEMIES DEFEATED',
     'game.day.discovered': 'DISCOVERED',
     'game.day.personnel': 'PERSONNEL',
     'game.day.colonies': 'OUTPOSTS',
     'game.day.log': '📋 DAILY LOG & REWARDS',
     'game.day.story': '☕ SGC LOGBOOK NOTE & INCIDENT',
     'game.day.quiet': 'A quiet day at the Cheyenne Mountain Complex.',
     /* Stargate Events */
     'game.event.wormhole': '🌀 Incoming Wormhole: Unauthorized Gate Activation from Omega Sector!',
     'game.event.tokra': '📡 Tok’ra Alert: Secret Message Transmitted Through the Stargate!',
     'game.event.alarm': '⚠️ Gate Alarm: Chevron 5 Unlocked Without Authorization!',
     'game.event.pulse': '🌌 Stargate Pulse: Energy Anomaly Detected in Naquadah Core!',
     'game.event.contact': '🛸 Alien Contact: Unusual Signal from P3X-888!',

  });

  /* ---------- R3: Dynamische Views (ui.js rendert via I18N.T) ---------- */
  I18N.add('de', {
    /* Header */
    'game.dyn.day': 'Tag',
    'game.dyn.res.research': 'Forschungspunkte',
    'game.dyn.go.over': 'Spiel beendet',
    'game.dyn.go.combat': 'Einsatz läuft',
    'game.dyn.go.gate': 'Sternentor aktiv',
    'game.dyn.go.day': 'Tag abschließen und Ressourcen generieren',
    'game.dyn.diff.tooltip': 'Schwierigkeit (im Pause-Menü änderbar)',
    'game.dyn.power.tooltip': 'Power',
    /* Basis-Seitenleiste */
    'game.dyn.mountain.news': 'NACHRICHTEN',
    'game.dyn.mountain.issue': 'AUSGABE',
    'game.dyn.mountain.staff': 'PERSONAL',
    'game.dyn.mountain.gfx': 'GRAFIK',
    'game.dyn.headline.0': 'Kantine meldet: Blauer Wackelpudding stabil. O’Neill zufrieden.',
    'game.dyn.headline.1': 'Aufzugverkehr normal. Niemand hat den Knopf zum 28. Stock gefunden.',
    'game.dyn.headline.2': 'Forschung testet neue Strudel-Subraum-Harmonien im Labor.',
    'game.dyn.headline.3': 'Sicherheitsstufe bleibt gleich. Die Formulare wurden trotzdem verdoppelt.',
    'game.dyn.headline.4': 'Wurmloch-Team bittet darum, den blauen Ereignishorizont nicht anzufassen.',
    'game.dyn.btn.hammond': '📋 Hammonds Büro &amp; Klemmbrett',
    'game.dyn.btn.sandwich': '🥪 Sandwich',
    'game.dyn.sandwich.title': '1× pro Kapitel: +20 Moral, −20 Erschöpfung',
    'game.dyn.power': 'Power-Budget',
    'game.dyn.power.prod': 'Produktion',
    'game.dyn.power.cons': 'Verbrauch',
    'game.dyn.power.offline': '⚠ OFFLINE',
    'game.dyn.build': 'Bau',
    'game.dyn.build.mode': 'Baumodus: <b>{0}</b> – klicke auf ein freies Feld.',
    'game.dyn.btn.cancel': 'Abbrechen',
    'game.dyn.arsenal': '🔧 Arsenal &amp; Werkbank',
    'game.dyn.stock': 'Lager: {0}',
    'game.dyn.rooms': 'Räume',
    'game.dyn.rooms.hint': '(Klick = Innenansicht)',
    'game.dyn.room.staff': 'Personal {0}/{1}',
    'game.dyn.btn.medbay_open': '🏥 Krankenstation öffnen (Ebene 21)',
    'game.dyn.btn.lab_open': '🔬 Labor & Forschung öffnen (Ebene 19)',
    'game.dyn.research': 'Forschung',
    'game.dyn.research.current': 'Aktuell: <b>{0}</b>',
    'game.dyn.research.none': 'Keine Forschung gewählt.',
    'game.dyn.branch.g': 'Gate-Netz',
    'game.dyn.branch.w': 'Waffentechnik',
    'game.dyn.branch.s': 'Schilde',
    'game.dyn.branch.a': 'Antiker-Wissen',
    'game.dyn.memorial': 'Gedenktafel',
    'game.dyn.btn.funeral_play': '🕊 Trauermusik abspielen',
     'game.medbay.title': '🏥 Krankenstation · Ebene 21',
     'game.medbay.chief': 'CHEFÄRZTIN DR. JANET FRAISER · CHEYENNE MOUNTAIN KOMPLEX',
     'game.medbay.status': 'BIO-TELEMETRIE: ♥ 72 BPM · NORMALER SINUSRHYTHMUS · SCHWINGUNG STABIL',
     'game.medbay.healrate': 'Stations-Heilung: <b style="color:#4ade80">+{0} HP/Tag</b> {1}',
     'game.medbay.noPatients': '✔ Keine Patienten auf Station',
     'game.medbay.allhealthy': 'Alle Teammitglieder von SG-1 und den Unterstützungseinheiten sind voll einsatzfähig und haben 100% HP.',
     'game.medbay.patients': '🩺 Patientenakte & Stationäre Belegung ({0} Verwundete)',
     'game.medbay.inbed': '🛏 Im Krankenbett',
     'game.medbay.outpatient': 'Ambulant',
     'game.medbay.health': 'Gesundheit (HP):',
     'game.medbay.injuries': 'Verletzungen:',
     'game.medbay.fatigue': 'Erschöpfung:',
     'game.medbay.morale': 'Moral:',
     'game.medbay.btn.treat_all': '💊 Alle Verwundeten erstversorgen (-15 ✚ pro Soldat)',
     'game.medbay.btn.incident': '☣ Stargate-Medizinvorfall simulieren (Broca / Symbiont / Heilwürfel)',
     'game.medbay.btn.back': '🏢 Zur Basisansicht (Ebene 21 ausbauen)',
     'game.research.title': '🔬 SGC Forschungslabor',
     'game.research.subtitle': 'CHEFWISSENSCHAFTLERIN DR. SARAH CARTER · NAQUADAH-ANALYSE & TECHNOLOGIE-ENTWICKLUNG',
     'game.research.points': 'Forschungspunkte: <b style="color:#38bdf8">{0}</b>',
     'game.research.done': 'Fertiggestellt',
     'game.research.locked': '🔒 Erfordert: {0}',
     'game.research.btn.research': '🔬 Forschen ({0} RP)',
     'game.research.btn.complete': '✔ Fertiggestellt',
     'game.research.btn.next': 'Nächste Technologie',
     'game.research.cat.weapons': '🔫 Waffentechnologie',
     'game.research.cat.defense': '🛡 Verteidigung & Schilde',
     'game.research.cat.space': '🚀 Raumfahrt & Antriebe',
     'game.research.cat.medical': '🏥 Medizin & Biotechnologie',
     'game.research.cat.comms': '📡 Kommunikation & Sensorik',
     'game.day.next': 'Tag abschließen & Nächster Tag ›',
     'game.day.report': 'SGC Tagesbericht · Tag {0}',
     'game.day.chapter': 'Kapitel',
     'game.day.leadership': 'Leitung:',
     'game.day.status_ready': 'TOR: BEREITSCHAFT',
     'game.day.achievements': 'ERFOLGE',
     'game.day.enemies': 'FEINDE BESIEGT',
     'game.day.discovered': 'ERFORSCHT',
     'game.day.personnel': 'PERSONAL',
     'game.day.colonies': 'AUSSENPOSTEN',
     'game.day.log': '📋 TAGES-PROTOKOLL & ERTRÄGE',
     'game.day.story': '☕ SGC LOGBUCH-NOTIZ & BEGEBENHEIT',
     'game.day.quiet': 'Ein ruhiger Tag im Cheyenne Mountain Komplex.',
     'game.event.wormhole': '🌀 Incoming Wormhole: Unautorisierte Toraktivierung aus dem Omega-Sektor!',
     'game.event.tokra': '📡 Tok\'ra Alert: Geheime Nachricht durch das Sternentor übermittelt!',
     'game.event.alarm': '⚠️ Gate Alarm: Chevron 5 hat sich ohne Befehl entsperrt!',
     'game.event.pulse': '🌌 Stargate Pulse: Energieanomalie im Naquadah-Kern detected!',
     'game.event.contact': '🛸 Alien Contact: Ungewöhnliches Signal von P3X-888!',

     'game.medbay.title': '🏥 Krankenstation · Ebene 21',
     'game.medbay.chief': 'CHEFÄRZTIN DR. JANET FRAISER · CHEYENNE MOUNTAIN KOMPLEX',
     'game.medbay.status': 'BIO-TELEMETRIE: ♥ 72 BPM · NORMALER SINUSRHYTHMUS · SCHWINGUNG STABIL',
     'game.medbay.healrate': 'Stations-Heilung: <b style="color:#4ade80">+{0} HP/Tag</b> {1}',
     'game.medbay.noPatients': '✔ Keine Patienten auf Station',
     'game.medbay.allhealthy': 'Alle Teammitglieder von SG-1 und den Unterstützungseinheiten sind voll einsatzfähig und haben 100% HP.',
     'game.medbay.patients': '🩺 Patientenakte & Stationäre Belegung ({0} Verwundete)',
     'game.medbay.inbed': '🛏 Im Krankenbett',
     'game.medbay.outpatient': 'Ambulant',
     'game.medbay.health': 'Gesundheit (HP):',
     'game.medbay.injuries': 'Verletzungen:',
     'game.medbay.fatigue': 'Erschöpfung:',
     'game.medbay.morale': 'Moral:',
     'game.medbay.btn.treat_all': '💊 Alle Verwundeten erstversorgen (-15 ✚ pro Soldat)',
     'game.medbay.btn.incident': '☣ Stargate-Medizinvorfall simulieren (Broca / Symbiont / Heilwürfel)',
     'game.medbay.btn.back': '🏢 Zur Basisansicht (Ebene 21 ausbauen)',
     'game.research.title': '🔬 SGC Forschungslabor',
     'game.research.subtitle': 'CHEFWISSENSCHAFTLERIN DR. SARAH CARTER · NAQUADAH-ANALYSE & TECHNOLOGIE-ENTWICKLUNG',
     'game.research.points': 'Forschungspunkte: <b style="color:#38bdf8">{0}</b>',
     'game.research.done': 'Fertiggestellt',
     'game.research.locked': '🔒 Erfordert: {0}',
     'game.research.btn.research': '🔬 Forschen ({0} RP)',
     'game.research.btn.complete': '✔ Fertiggestellt',
     'game.research.btn.next': 'Nächste Technologie',
     'game.research.cat.weapons': '🔫 Waffentechnologie',
     'game.research.cat.defense': '🛡 Verteidigung & Schilde',
     'game.research.cat.space': '🚀 Raumfahrt & Antriebe',
     'game.research.cat.medical': '🏥 Medizin & Biotechnologie',
     'game.research.cat.comms': '📡 Kommunikation & Sensorik',
     'game.day.next': 'Tag abschließen & Nächster Tag ›',
     'game.day.report': 'SGC Tagesbericht · Tag {0}',
     'game.day.chapter': 'Kapitel',
     'game.day.leadership': 'Leitung:',
     'game.day.status_ready': 'TOR: BEREITSCHAFT',
     'game.day.achievements': 'ERFOLGE',
     'game.day.enemies': 'FEINDE BESIEGT',
     'game.day.discovered': 'ERFORSCHT',
     'game.day.personnel': 'PERSONAL',
     'game.day.colonies': 'AUSSENPOSTEN',
     'game.day.log': '📋 TAGES-PROTOKOLL & ERTRÄGE',
     'game.day.story': '☕ SGC LOGBUCH-NOTIZ & BEGEBENHEIT',
     'game.day.quiet': 'Ein ruhiger Tag im Cheyenne Mountain Komplex.',
     'game.event.wormhole': '🌀 Incoming Wormhole: Unautorisierte Toraktivierung aus dem Omega-Sektor!',
     'game.event.tokra': '📡 Tok\'ra Alert: Geheime Nachricht durch das Sternentor übermittelt!',
     'game.event.alarm': '⚠️ Gate Alarm: Chevron 5 hat sich ohne Befehl entsperrt!',
     'game.event.pulse': '🌌 Stargate Pulse: Energieanomalie im Naquadah-Kern detected!',
     'game.event.contact': '🛸 Alien Contact: Ungewöhnliches Signal von P3X-888!',

    /* Sternenkarte */
    'game.dyn.legend.hostile': 'feindlich',
    'game.dyn.legend.neutral': 'neutral',
    'game.dyn.legend.empty': 'unbewohnt',
    'game.dyn.legend.space': 'Orbit',
    'game.dyn.map.unknown': 'Unbekannt',
    'game.dyn.map.title': 'Sternenkarte',
    'game.dyn.map.hint': 'Klicke auf einen Planeten. „!“ = offene Mission. „?“ = unentdeckt.',
    'game.dyn.map.open': 'Offene Missionen',
    'game.dyn.map.unk_signal': 'Unbekanntes Signal',
    'game.dyn.map.unk_text': 'Ein ungewähltes Gate-Signal.',
    'game.dyn.map.probe': '🛰 Sonde senden',
    'game.dyn.map.no_missions': 'Keine offenen Missionen auf diesem Planeten.',
    'game.dyn.map.enemy_count': 'Gegner',
    'game.dyn.map.none': 'keine',
    'game.dyn.map.contact_type': 'Missionstyp: Friedlicher Erstkontakt · keine Feinde',
    'game.dyn.map.contact_do': 'Zivilisten ansprechen und den Dialog abschließen.',
    'game.dyn.map.tutorial': 'Tutorial: Bewegung · Deckung · Schießen · Aktionspunkte · Teal’c',
    'game.dyn.map.extract': 'Ende: Sieg (100%) oder Extraktion am Gate (50%)',
    'game.dyn.map.loot': 'Beute',
    'game.dyn.map.team': 'Team-Auswahl',
    'game.dyn.map.team_max': '(max 6)',
    'game.dyn.btn.launch': '▶ Mission starten',
    'game.dyn.map.toast.select': 'Wähle mindestens ein Team-Mitglied.',
  });
  I18N.add('de', {
    /* Kampf-UI */
    'game.dyn.cui.none_sel': 'Keine Einheit ausgewählt',
    'game.dyn.cui.none_hint': 'Klicke auf einen Agenten (Q/E = Kamera · V = Pixel/ASCII)',
    'game.dyn.cui.shield': '🛡 SCHILD',
    'game.dyn.cui.light': 'Leicht',
    'game.dyn.cui.end_turn': '⏭ Runde beenden [Enter]',
    'game.dyn.cui.end_turn.title': 'Spielerzug beenden und Feindphase einleiten (Enter)',
    'game.dyn.cui.next': '⇥ Nächstes SG-Mitglied [TAB]',
    'game.dyn.cui.next.title': 'Nächstes Team-Mitglied auswählen [TAB]',
    'game.dyn.cui.wait': '⏳ Warten',
    'game.dyn.cui.wait.title': 'Aktionspunkte abgeben',
    'game.dyn.cui.overwatch': '🎯 Wache & Reaktionsfeuer',
    'game.dyn.cui.overwatch.title': 'Wache & Reaktionsfeuer: Feuert auf feindliche Bewegung und verleiht +15% Ausweichen (Taste O)',
    'game.dyn.cui.overwatch_badge': '🎯 WACHE & REAKTIONSFEUER',
    'game.dyn.combat.overwatch_set': '🎯 {0} bezieht Wachstellung (Reaktionsfeuer & +15% Ausweichen)!',
    'game.dyn.combat.reaction_fire_triggered': '⚡ REAKTIONSFEUER! {0} feuert auf {1}!',
    'game.dyn.cui.autobattle': '🤖 Auto-Kampf',
    'game.dyn.cui.autobattle.title': 'Autonomer Kampfeinsatz für den aktuellen Zug',
    'game.dyn.cui.autobattle_on': '🤖 Auto-Kampf aktiviert: SG-Einheiten agieren taktisch.',
    'game.dyn.cui.autobattle_off': '🤖 Auto-Kampf pausiert.',
    'game.dyn.btn.autoresolve': 'Schnellkampf',
    'game.dyn.autoresolve.hint': 'Automatischer Kampfeinsatz mit Erfolgs-Prognose (-25% Belohnung)',
    'game.dyn.autoresolve.forecast': 'Prognose: {0}% Sieg · Verletzungsrisiko: {1}',
    'game.dyn.autoresolve.boss_locked': 'Story- und Bossmissionen erfordern manuelle Einsatzleitung.',
    'game.dyn.autoresolve.no_team': 'Kein Team ausgewählt.',
    'game.dyn.autoresolve.win': '⚡ Schnellkampf siegreich! Das SG-Team kehrt mit 75% Beute zurück.',
    'game.dyn.autoresolve.defeat': '💀 Schnellkampf abgewehrt! Das Team musste sich unter schwerem Feindfeuer zurückziehen.',
    'game.dyn.base.gate_click': 'Torraum: Sternenkarte für Wurmloch-Anwahl geöffnet.',
    'game.dyn.base.walter_quote': 'Chief Walter Harriman: „Chevron 7 verriegelt! Wurmloch etabliert, Iris bleibt offen.“',
    'game.dyn.base.briefing_click': 'Besprechungsraum: Einsatzbesprechung für SG-1 aktiv.',
    'game.dyn.cui.reselect': '🔄 Neu wählen',
    'game.dyn.cui.no_ap': '0 AP übrig',
    'game.dyn.cui.rotate_l': 'Kamera links drehen (Q)',
    'game.dyn.cui.rotate_r': 'Kamera rechts drehen (E)',
    'game.dyn.cui.gfx': 'Zwischen Pixel-Voxel und 3D-ASCII wechseln (V)',
    'game.dyn.cui.first_contact': '🤝 Erstkontakt:',
    'game.dyn.cui.contact_done': 'hergestellt',
    'game.dyn.cui.contact_todo': 'goldene Person ansprechen',
    'game.dyn.cui.tutorial_goal': '🎯 Ziel: Teal’c sicher herausbringen',
    'game.dyn.cui.gate': '🌀 Gate:',
    'game.dyn.cui.ready': 'bereit',
    'game.dyn.cui.at_gate': 'am Gate',
    'game.dyn.cui.extract_btn': '🌀 Extrahieren (50%)',
    'game.dyn.cui.retreat': '🚨 Not-Rückzug',
    'game.dyn.cui.retreat.confirm': 'Not-Rückzug einleiten? Team evakuiert die Verwundeten sofort durch das Sternentor.',
    /* Roster & Arsenal */
    'game.dyn.roster.quests': '📋 Quests',
    'game.dyn.roster.chapter': 'Kap.',
    'game.dyn.roster.inv_unlim_w': 'Standardwaffen unbegrenzt',
    'game.dyn.roster.inv_unlim_a': 'Leichte Weste unbegrenzt',
    'game.dyn.roster.inv_none_s': 'Keine Spezial-Items',
    'game.dyn.roster.arsenal': '🎒 SGC-Waffenkammer &amp; Team-Ausrüstung',
    'game.dyn.btn.clipboard_open': '📋 Hammonds Klemmbrett öffnen',
    'game.dyn.roster.inv.weapons': 'Waffen-Lager:',
    'game.dyn.roster.inv.armor': 'Rüstungs-Lager:',
    'game.dyn.roster.inv.special': 'Spezial-Items:',
    'game.dyn.roster.st.station': 'Station / Raum',
    'game.dyn.roster.st.team': 'SG-Team',
    'game.dyn.roster.st.weapon': 'Primärwaffe',
    'game.dyn.roster.st.armor': 'Rüstung',
    'game.dyn.roster.st.special': 'Spezial-Item',
    'game.dyn.roster.st.no_item': '🎒 Kein Item',
    'game.dyn.btn.dossier': '📋 Akte',
    'game.dyn.btn.dossier.title': 'Personalakte öffnen',
    'game.dyn.btn.medbay_treat': '🏥 In Krankenstation behandeln ({0}/{1} HP)',
    'game.dyn.roster.waiting': '📋 Rekrutierungsbüro – {0} Kandidaten warten auf ihre Episode',
    'game.dyn.roster.waiting.tag': 'wird in einer Mission rekrutiert',
    'game.dyn.standby': 'Bereitschaft',
    /* Personalakte */
    'game.dyn.dos.title': '📋 Personalakte · {0}',
    'game.dyn.dos.recruit': 'Rekrut',
    'game.dyn.dos.bio': 'Biografie:',
    'game.dyn.dos.trait': 'Besonderheit:',
    'game.dyn.dos.relatives': 'Verwandte',
    'game.dyn.dos.quest_hook': 'Quest-Hook:',
    'game.dyn.btn.close': 'Schließen',
  });
  I18N.add('de', {
    /* Krankenstation (Ebene 21) */
    'game.dyn.med.title': '🏥 KRANKENSTATION · EBENE 21',
    'game.dyn.med.sub': 'CHEFÄRZTIN DR. JANET FRAISER · CHEYENNE MOUNTAIN KOMPLEX',
    'game.dyn.med.telemetry': 'BIO-TELEMETRIE: ♥ 72 BPM · NORMALER SINUSRHYTHMUS · SCHWINGUNG STABIL',
    'game.dyn.med.healing': 'Stations-Heilung:',
    'game.dyn.med.doctors': '(Ärzte: {0})',
    'game.dyn.med.no_doctor': '(Kein Arzt zugewiesen)',
    'game.dyn.fraiser.emergency': '„NOTFALL AUF EBENE 21! {0} schwebt in Lebensgefahr. Wir müssen sofort operieren oder das Antike Heilgerät einsetzen!“',
    'game.dyn.fraiser.wounded': '„Willkommen auf Ebene 21, Commander. Wir haben {0} verwundete Soldaten auf Station. Die Betten sind vorbereitet – eine Erstversorgung mit Medizin oder Bettruhe wird sie schnell wieder auf die Beine bringen.“',
    'game.dyn.fraiser.healthy': '„Gute Nachrichten, Commander: Alle SG-Teams sind vollkommen gesund und diensttauglich! Unsere Bestände an Verbandsmaterial und Tretonin sind aufgestockt.“',
    'game.dyn.btn.heal_all': '💊 Alle Verwundeten erstversorgen (-15 ✚ pro Soldat)',
    'game.dyn.btn.sim_incident': '☣ Stargate-Medizinvorfall simulieren (Broca / Symbiont / Heilwürfel)',
    'game.dyn.btn.to_base': '🏢 Zur Basisansicht (Ebene 21 ausbauen)',
    'game.dyn.med.patients': '🩺 Patientenakte &amp; Stationäre Belegung ({0} Verwundete)',
    'game.dyn.med.no_patients': '✔ Keine Patienten auf Station',
    'game.dyn.med.no_patients.sub': 'Alle Teammitglieder von SG-1 und den Unterstützungseinheiten sind voll einsatzfähig und haben 100% HP.',
    'game.dyn.med.tag.bed': '🛏 Im Krankenbett',
    'game.dyn.med.tag.ambulant': 'Ambulant',
    'game.dyn.med.lbl.hp': 'Gesundheit (HP):',
    'game.dyn.med.lbl.injuries': 'Verletzungen:',
    'game.dyn.med.lbl.fatigue': 'Erschöpfung:',
    'game.dyn.med.lbl.morale': 'Moral:',
    'game.dyn.btn.discharge': '🚶 Aus dem Krankenbett entlassen',
    'game.dyn.btn.admit': '🛏 Stationär aufnehmen (+{0} HP/Tag)',
    'game.dyn.btn.first_aid': '💊 Erstversorgung (15 ✚)',
    'game.dyn.btn.first_aid.title': '15 ✚ Medizin: +35 HP, 1 Verletzung heilen',
    'game.dyn.btn.heal_device': '✨ Heilgerät (20⚙, 15⛏)',
    'game.dyn.btn.heal_device.title': '20 ⚙ Tech, 15 ⛏ Erz: 100% HP &amp; alle Verletzungen entfernen',
    'game.dyn.btn.tretonin': '🧪 Tretonin (10✚, 10⚙)',
    'game.dyn.btn.tretonin.title': '10 ✚, 10 ⚙: +50 HP, +5 MaxHP, +15 Moral',
    'game.dyn.btn.surgery': '💉 Not-OP Fraiser (25✚)',
    'game.dyn.btn.surgery.title': '25 ✚, 10 ⚙: Not-Operation durch Dr. Fraiser (HP auf 85%, alle Wunden heilen)',
    'game.dyn.med.healthy': '🎖 Diensttaugliches Personal ({0} Soldaten einsatzbereit)',
    'game.dyn.med.fit': '✔ Voll einsatzbereit ({0}/{1} HP)',
  });
  I18N.add('de', {
    /* Kolonien */
    'game.dyn.col.title': '🪐 PLANETARE KOLONIE',
    'game.dyn.col.nofound': 'Auf <b>{0}</b> ist noch kein Außenposten errichtet.',
    'game.dyn.col.found_cost': 'Gründungskosten:',
    'game.dyn.col.found_btn': '🪐 Außenposten gründen',
    'game.dyn.col.power': 'Energie:',
    'game.dyn.col.defense': 'Abwehr:',
    'game.dyn.col.yield': 'Tagesertrag:',
    'game.dyn.col.inspection': 'Sektor ({0}, {1}) Inspektion',
    'game.dyn.col.level': 'Stufe',
    'game.dyn.col.integrity': 'Integrität',
    'game.dyn.col.upgrade': '⬆ Aufwerten (⛏{0} ⚙{1})',
    'game.dyn.col.demolish': '🔨 Abreißen',
    'game.dyn.col.free': 'Sektor ist frei. Gebäude errichten:',
    /* Tagesbericht */
    'game.dyn.rep.title': 'SGC Tagesbericht · Tag {0}',
    'game.dyn.rep.command': 'Leitung:',
    'game.dyn.rep.gate': 'TOR: BEREITSCHAFT',
    'game.dyn.rep.success': 'ERFOLGE',
    'game.dyn.rep.missions': 'Einsätze',
    'game.dyn.rep.kills': 'FEINDE BESIEGT',
    'game.dyn.rep.explored': 'ERFORSCHT',
    'game.dyn.rep.worlds': 'Welten',
    'game.dyn.rep.personnel': 'PERSONAL',
    'game.dyn.rep.soldiers': 'Soldaten',
    'game.dyn.rep.outposts': 'AUSSENPOSTEN',
    'game.dyn.rep.colonies': 'Kolonien',
    'game.dyn.rep.protocol': '📋 TAGES-PROTOKOLL &amp; ERTRÄGE',
    'game.dyn.rep.calm': 'Ein ruhiger Tag im Cheyenne Mountain Komplex.',
    'game.dyn.rep.lognote': '☕ SGC LOGBUCH-NOTIZ &amp; BEGEBENHEIT',
    'game.dyn.rep.finish': 'Tag abschließen &amp; Weiter ›',
    /* Klemmbrett */
    'game.dyn.clip.title': '📋 KOMMANDO-KLEMMBRETT · LEVEL 27 BÜRO',
    'game.dyn.clip.commander': 'Kommandant:',
    'game.dyn.clip.bonus': 'Bonus:',
    'game.dyn.clip.memorial': '🕊 GEDENKTAFEL FÜR GEFALLENE HELDEN:',
    'game.dyn.btn.funeral_music': '🕊 Trauermusik',
    'game.dyn.clip.teams': '🎖 Aktive SG-Teams',
    'game.dyn.clip.none': 'Keine Zuweisung',
    'game.dyn.clip.overview': '👥 Vollständige Personalübersicht ({0} aktiv)',
    'game.dyn.clip.th.name': 'Name',
    'game.dyn.clip.th.class': 'Klasse',
    'game.dyn.clip.th.team': 'SG-Team',
    'game.dyn.clip.th.station': 'Station (Raum)',
    'game.dyn.clip.th.status': 'Status',
    'game.dyn.clip.th.equip': 'Ausrüstung',
    'game.dyn.btn.sandwich_clip': '🥪 Hammonds Sandwich (+20 Moral)',
    'game.dyn.btn.close_clip': 'Klemmbrett schließen',
    'game.dyn.toast.promoted': '🎖 Zeremonie: Neuer Kommandant ernannt!',
    'game.dyn.toast.funeral': '🕊 Gedenkzeremonie: Daniel’s Farewell',
    /* Sonstiges (Toasts, Bestätigungen, Game-Over) */
    'game.dyn.toast.combat_running': '⚠ Ein Kampfeinsatz läuft noch!',
    'game.dyn.confirm.new_game': 'Neues Spiel starten? Der Spielstand geht verloren.',
    'game.dyn.sound.menu_on': '🔊 Sound an/aus',
    'game.dyn.sound.menu_off': '🔇 Sound (Stumm)',
    'game.dyn.over.win': '🏆 Kampagne gewonnen',
    'game.dyn.over.win.text': 'SG-1 verliert nie. Der Papierkram wird dennoch Jahre dauern.',
    'game.dyn.over.lose': '💀 SGC verloren',
    'game.dyn.over.lose.text': 'Die Integrität des SGC ist erschöpft.',
    'game.dyn.btn.new_game': 'Neues Spiel',
  });
  I18N.add('de', {
    /* Tastatur & Tastenbelegung */
    'game.dyn.kb.title': '⌨ TASTATUR &amp; TASTENBELEGUNG',
    'game.dyn.kb.hint': 'Klicke auf „Ändern“, um eine Taste frei neu zuzuweisen. Gespeichert im Profil.',
    'game.dyn.kb.th.action': 'Aktion',
    'game.dyn.kb.th.key': 'Aktuelle Taste',
    'game.dyn.kb.press': 'Taste drücken...',
    'game.dyn.kb.change': 'Ändern',
    'game.dyn.kb.reset': '↺ Standard wiederherstellen',
    'game.dyn.kb.done': 'Fertig',
    'game.dyn.kb.act.moveUp': 'Kamera nach oben',
    'game.dyn.kb.act.moveDown': 'Kamera nach unten',
    'game.dyn.kb.act.moveLeft': 'Kamera nach links',
    'game.dyn.kb.act.moveRight': 'Kamera nach rechts',
    'game.dyn.kb.act.rotateLeft': 'Kamera links drehen (Q)',
    'game.dyn.kb.act.rotateRight': 'Kamera rechts drehen (E)',
    'game.dyn.kb.act.cycleGfx': 'Grafikmodus umschalten (V)',
    'game.dyn.kb.act.nextUnit': 'Nächstes SG-Mitglied (TAB)',
    'game.dyn.kb.act.endTurn': 'Runde beenden / Dialog weiter (Space)',
    'game.dyn.kb.act.pause': 'Pause-Menü (ESC)',
    'game.dyn.kb.act.zoomIn': 'Kamera Zoom In (+)',
    'game.dyn.kb.act.zoomOut': 'Kamera Zoom Out (-)',
    'game.dyn.kb.act.overwatch': 'Reaktionsfeuer / Overwatch (O)',
    'game.dyn.toast.keyset': 'Taste ‘{0}’ für ‘{1}’ festgelegt.',
    'game.dyn.toast.keybinds_reset': 'Tastenbelegung auf Standard zurückgesetzt.',
  });
  I18N.add('de', {
    /* Anleitung */
    'game.dyn.help.title': '📖 ANLEITUNG · ISOMETRISCH VOXEL &amp; ASCII EDITION',
    'game.dyn.help.h1': '🖥 GRAFIK-MODI (PIXEL-VOXEL &amp; ASCII-3D)',
    'game.dyn.help.t1': 'Schalte jederzeit oben über <b>🖥 PIXEL / ⌨ ASCII</b>, mit der Taste <b>V</b> oder im Pause-Menü (ESC) zwischen der <b>Isometrischen Voxel-Pixel-Grafik</b> und dem <b>3D-ASCII-Modus</b> (inspiriert von <code>asciiid</code> / <code>asciicker</code>) um. Mit <b>Q</b> und <b>E</b> drehst du die isometrische Kamera um 90°!',
    'game.dyn.help.h2': '🏗 BASIS &amp; OFFWORLD-BASENBAU (C&amp;C / SimCity)',
    'game.dyn.help.t2': 'Im Cheyenne Mountain baust du Räume, fertigst in der <b>Waffenkammer/Werkbank</b> neue Ausrüstung (P90, Zat, Rüstungen, Medkits, Schilde, EMP) und klickst Räume für die <b>begehbare Innenansicht</b> an. Auf Offworld-Missionen kannst du im Kampf über <b>🏗 Feld-Bau</b> direkt <b>Barrikaden, Auto-Geschütztürme, Naquadah-Feldreaktoren und Bunker</b> errichten!',
    'game.dyn.help.h3': '⚔ KAMPF (Syndicate / X-COM / Jagged Alliance)',
    'game.dyn.help.s1': '<b>1.</b> Klicke auf eine deiner Einheiten → <span style="color:#4fc3f7">BLAU</span> = Bewegungsfelder.',
    'game.dyn.help.s2': '<b>2.</b> Klicke ein <span style="color:#4fc3f7">BLAUES FELD</span> → Bewegung (1 AP).',
    'game.dyn.help.s3': '<b>3.</b> Klicke einen <span style="color:#ef4444">ROTEN GEGNER (✛)</span> → Schießen (1 AP).',
    'game.dyn.help.s4': '<b>4.</b> Nutze <b>💊/🛡/💨/⚡ Spezial-Items</b> oder <b>⏸ Warten</b>.',
    'game.dyn.help.h4': '🎵 STRUDEL SOUND-ENGINE',
    'game.dyn.help.t4': 'Klicke oben auf <b>🎵</b>, um die integrierte Strudel-Live-Coding-Konsole zu öffnen, eigene Synth-Patterns zu schreiben oder zwischen den 6 dynamischen Soundtracks zu wechseln.',
    'game.dyn.help.understood': 'Verstanden',
  });

  /* ---------- R3: EN dynamic views ---------- */
  I18N.add('en', {
    /* Header */
    'game.dyn.day': 'Day',
    'game.dyn.res.research': 'Research points',
    'game.dyn.go.over': 'Game over',
    'game.dyn.go.combat': 'Operation in progress',
    'game.dyn.go.gate': 'Stargate active',
    'game.dyn.go.day': 'End day and generate resources',
    'game.dyn.diff.tooltip': 'Difficulty (changeable in the pause menu)',
    'game.dyn.power.tooltip': 'Power',
    /* Base sidebar */
    'game.dyn.mountain.news': 'NEWS',
    'game.dyn.mountain.issue': 'ISSUE',
    'game.dyn.mountain.staff': 'STAFF',
    'game.dyn.mountain.gfx': 'GRAPHICS',
    'game.dyn.headline.0': 'Canteen reports: blue wobble pudding stable. O’Neill satisfied.',
    'game.dyn.headline.1': 'Elevator traffic normal. Nobody has found the button for the 28th floor.',
    'game.dyn.headline.2': 'Research is testing new Strudel subspace harmonics in the lab.',
    'game.dyn.headline.3': 'Security level unchanged. The forms were doubled anyway.',
    'game.dyn.headline.4': 'The wormhole team asks you not to touch the blue event horizon.',
    'game.dyn.btn.hammond': '📋 Hammond’s Office &amp; Clipboard',
    'game.dyn.btn.sandwich': '🥪 Sandwich',
    'game.dyn.sandwich.title': '1× per chapter: +20 morale, −20 fatigue',
    'game.dyn.power': 'Power Budget',
    'game.dyn.power.prod': 'Production',
    'game.dyn.power.cons': 'Consumption',
    'game.dyn.power.offline': '⚠ OFFLINE',
    'game.dyn.build': 'Construction',
    'game.dyn.build.mode': 'Build mode: <b>{0}</b> – click on an empty field.',
    'game.dyn.btn.cancel': 'Cancel',
    'game.dyn.arsenal': '🔧 Arsenal &amp; Workbench',
    'game.dyn.stock': 'Stock: {0}',
    'game.dyn.rooms': 'Rooms',
    'game.dyn.rooms.hint': '(click = interior view)',
    'game.dyn.room.staff': 'Staff {0}/{1}',
    'game.dyn.btn.medbay_open': '🏥 Open Medbay (Level 21)',
    'game.dyn.btn.lab_open': '🔬 Open Research Lab (Level 19)',
    'game.dyn.research': 'Research',
    'game.dyn.research.current': 'Currently: <b>{0}</b>',
    'game.dyn.research.none': 'No research selected.',
    'game.dyn.branch.g': 'Gate Network',
    'game.dyn.branch.w': 'Weapon Tech',
    'game.dyn.branch.s': 'Shields',
    'game.dyn.branch.a': 'Ancient Knowledge',
    'game.dyn.memorial': 'Memorial Plaque',
    'game.dyn.btn.funeral_play': '🕊 Play funeral music',
    /* Starmap */
    'game.dyn.legend.hostile': 'hostile',
    'game.dyn.legend.neutral': 'neutral',
    'game.dyn.legend.empty': 'uninhabited',
    'game.dyn.legend.space': 'Orbit',
    'game.dyn.map.unknown': 'Unknown',
    'game.dyn.map.title': 'Starmap',
    'game.dyn.map.hint': 'Click on a planet. „!“ = open mission. „?“ = undiscovered.',
    'game.dyn.map.open': 'Open Missions',
    'game.dyn.map.unk_signal': 'Unknown Signal',
    'game.dyn.map.unk_text': 'An undialed gate signal.',
    'game.dyn.map.probe': '🛰 Send probe',
    'game.dyn.map.no_missions': 'No open missions on this planet.',
    'game.dyn.map.enemy_count': 'Enemies',
    'game.dyn.map.none': 'none',
    'game.dyn.map.contact_type': 'Mission type: peaceful first contact · no enemies',
    'game.dyn.map.contact_do': 'Talk to the civilians and finish the dialogue.',
    'game.dyn.map.tutorial': 'Tutorial: movement · cover · shooting · action points · Teal’c',
    'game.dyn.map.extract': 'End: victory (100%) or extraction at the gate (50%)',
    'game.dyn.map.loot': 'Loot',
    'game.dyn.map.team': 'Team Selection',
    'game.dyn.map.team_max': '(max 6)',
    'game.dyn.btn.launch': '▶ Launch Mission',
    'game.dyn.map.toast.select': 'Select at least one team member.',
  });
  I18N.add('en', {
    /* Combat UI */
    'game.dyn.cui.none_sel': 'No unit selected',
    'game.dyn.cui.none_hint': 'Click on an agent (Q/E = camera · V = Pixel/ASCII)',
    'game.dyn.cui.shield': '🛡 SHIELD',
    'game.dyn.cui.light': 'Light',
    'game.dyn.cui.end_turn': '⏭ End Round [Enter]',
    'game.dyn.cui.end_turn.title': 'End the player turn and start the enemy phase (Enter)',
    'game.dyn.cui.next': '⇥ Next SG Member [TAB]',
    'game.dyn.cui.next.title': 'Select the next team member [TAB]',
    'game.dyn.cui.wait': '⏳ Wait',
    'game.dyn.cui.wait.title': 'Spend action points',
    'game.dyn.cui.overwatch': '🎯 Overwatch & Guard',
    'game.dyn.cui.overwatch.title': 'Overwatch & Guard: Fires on enemy movement and grants +15% evasion (Key O)',
    'game.dyn.cui.overwatch_badge': '🎯 OVERWATCH & GUARD',
    'game.dyn.combat.overwatch_set': '🎯 {0} assumes guard stance (Overwatch & +15% evasion)!',
    'game.dyn.combat.reaction_fire_triggered': '⚡ REACTION FIRE! {0} fires at {1}!',
    'game.dyn.cui.autobattle': '🤖 Auto-Battle',
    'game.dyn.cui.autobattle.title': 'Autonomous combat turns for current phase',
    'game.dyn.cui.autobattle_on': '🤖 Auto-Battle enabled: SG squad units acting autonomously.',
    'game.dyn.cui.autobattle_off': '🤖 Auto-Battle paused.',
    'game.dyn.btn.autoresolve': 'Auto-Resolve',
    'game.dyn.autoresolve.hint': 'Automated combat simulation with win forecast (-25% reward)',
    'game.dyn.autoresolve.forecast': 'Forecast: {0}% victory · Injury risk: {1}',
    'game.dyn.autoresolve.boss_locked': 'Story and boss missions require manual tactical command.',
    'game.dyn.autoresolve.no_team': 'No team selected.',
    'game.dyn.autoresolve.win': '⚡ Auto-resolve victory! SG team returns with 75% loot.',
    'game.dyn.autoresolve.defeat': '💀 Auto-resolve defeated! Team was forced to fall back under heavy fire.',
    'game.dyn.base.gate_click': 'Gateroom: Starmap opened for wormhole dialing.',
    'game.dyn.base.walter_quote': 'Chief Walter Harriman: "Chevron 7 locked! Wormhole established, iris open."',
    'game.dyn.base.briefing_click': 'Briefing Room: SG-1 mission briefing active.',
    'game.dyn.cui.reselect': '🔄 Reselect',
    'game.dyn.cui.no_ap': '0 AP left',
    'game.dyn.cui.rotate_l': 'Rotate camera left (Q)',
    'game.dyn.cui.rotate_r': 'Rotate camera right (E)',
    'game.dyn.cui.gfx': 'Toggle between pixel-voxel and 3D-ASCII (V)',
    'game.dyn.cui.first_contact': '🤝 First contact:',
    'game.dyn.cui.contact_done': 'established',
    'game.dyn.cui.contact_todo': 'talk to the golden figure',
    'game.dyn.cui.tutorial_goal': '🎯 Objective: get Teal’c out safely',
    'game.dyn.cui.gate': '🌀 Gate:',
    'game.dyn.cui.ready': 'ready',
    'game.dyn.cui.at_gate': 'at the gate',
    'game.dyn.cui.extract_btn': '🌀 Extract (50%)',
    'game.dyn.cui.retreat': '🚨 Emergency Retreat',
    'game.dyn.cui.retreat.confirm': 'Initiate emergency retreat? The team evacuates the wounded through the gate immediately.',
    /* Roster & Arsenal */
    'game.dyn.roster.quests': '📋 Quests',
    'game.dyn.roster.chapter': 'Ch.',
    'game.dyn.roster.inv_unlim_w': 'Standard weapons unlimited',
    'game.dyn.roster.inv_unlim_a': 'Light vest unlimited',
    'game.dyn.roster.inv_none_s': 'No special items',
    'game.dyn.roster.arsenal': '🎒 SGC Armory &amp; Team Equipment',
    'game.dyn.btn.clipboard_open': '📋 Open Hammond’s Clipboard',
    'game.dyn.roster.inv.weapons': 'Weapon stock:',
    'game.dyn.roster.inv.armor': 'Armor stock:',
    'game.dyn.roster.inv.special': 'Special items:',
    'game.dyn.roster.st.station': 'Station / Room',
    'game.dyn.roster.st.team': 'SG Team',
    'game.dyn.roster.st.weapon': 'Primary weapon',
    'game.dyn.roster.st.armor': 'Armor',
    'game.dyn.roster.st.special': 'Special item',
    'game.dyn.roster.st.no_item': '🎒 No item',
    'game.dyn.btn.dossier': '📋 File',
    'game.dyn.btn.dossier.title': 'Open personnel file',
    'game.dyn.btn.medbay_treat': '🏥 Treat in medbay ({0}/{1} HP)',
    'game.dyn.roster.waiting': '📋 Recruiting office – {0} candidates waiting for their episode',
    'game.dyn.roster.waiting.tag': 'being recruited in a mission',
    'game.dyn.standby': 'Standby',
    /* Personnel file */
    'game.dyn.dos.title': '📋 Personnel File · {0}',
    'game.dyn.dos.recruit': 'Recruit',
    'game.dyn.dos.bio': 'Biography:',
    'game.dyn.dos.trait': 'Distinguishing trait:',
    'game.dyn.dos.relatives': 'Relatives',
    'game.dyn.dos.quest_hook': 'Quest hook:',
    'game.dyn.btn.close': 'Close',
  });
  I18N.add('en', {
    /* Medbay (Level 21) */
    'game.dyn.med.title': '🏥 MEDBAY · LEVEL 21',
    'game.dyn.med.sub': 'CHIEF MEDIC DR. JANET FRAISER · CHEYENNE MOUNTAIN COMPLEX',
    'game.dyn.med.telemetry': 'BIO-TELEMETRY: ♥ 72 BPM · NORMAL SINUS RHYTHM · STABLE OSCILLATION',
    'game.dyn.med.healing': 'Ward healing:',
    'game.dyn.med.doctors': '(Doctors: {0})',
    'game.dyn.med.no_doctor': '(No doctor assigned)',
    'game.dyn.fraiser.emergency': '“EMERGENCY ON LEVEL 21! {0} is in life-threatening danger. We have to operate immediately or use the Ancient healing device!”',
    'game.dyn.fraiser.wounded': '“Welcome to Level 21, Commander. We have {0} wounded soldiers inpatient. The beds are ready — first aid with medicine or bed rest will have them on their feet quickly.”',
    'game.dyn.fraiser.healthy': '“Good news, Commander: All SG teams are perfectly healthy and fit for duty! Our stocks of bandage material and Tretonin have been restocked.”',
    'game.dyn.btn.heal_all': '💊 First-aid all wounded (-15 ✚ per soldier)',
    'game.dyn.btn.sim_incident': '☣ Simulate stargate medical incident (Broca / symbiote / healing cube)',
    'game.dyn.btn.to_base': '🏢 To base view (build out level 21)',
    'game.dyn.med.patients': '🩺 Patient Files &amp; Inpatient Occupancy ({0} wounded)',
    'game.dyn.med.no_patients': '✔ No inpatients',
    'game.dyn.med.no_patients.sub': 'All SG-1 team members and support units are fully operational at 100% HP.',
    'game.dyn.med.tag.bed': '🛏 In hospital bed',
    'game.dyn.med.tag.ambulant': 'Outpatient',
    'game.dyn.med.lbl.hp': 'Health (HP):',
    'game.dyn.med.lbl.injuries': 'Injuries:',
    'game.dyn.med.lbl.fatigue': 'Fatigue:',
    'game.dyn.med.lbl.morale': 'Morale:',
    'game.dyn.btn.discharge': '🚶 Discharge from hospital bed',
    'game.dyn.btn.admit': '🛏 Admit to ward (+{0} HP/day)',
    'game.dyn.btn.first_aid': '💊 First aid (15 ✚)',
    'game.dyn.btn.first_aid.title': '15 ✚ medicine: +35 HP, heal 1 injury',
    'game.dyn.btn.heal_device': '✨ Healing device (20⚙, 15⛏)',
    'game.dyn.btn.heal_device.title': '20 ⚙ tech, 15 ⛏ ore: 100% HP &amp; remove all injuries',
    'game.dyn.btn.tretonin': '🧪 Tretonin (10✚, 10⚙)',
    'game.dyn.btn.tretonin.title': '10 ✚, 10 ⚙: +50 HP, +5 MaxHP, +15 morale',
    'game.dyn.btn.surgery': '💉 Emergency surgery Fraiser (25✚)',
    'game.dyn.btn.surgery.title': '25 ✚, 10 ⚙: emergency operation by Dr. Fraiser (HP to 85%, heal all wounds)',
    'game.dyn.med.healthy': '🎖 Fit Personnel ({0} soldiers ready)',
    'game.dyn.med.fit': '✔ Fully operational ({0}/{1} HP)',
  });
  I18N.add('en', {
    /* Colonies */
    'game.dyn.col.title': '🪐 PLANETARY COLONY',
    'game.dyn.col.nofound': 'No outpost has been built on <b>{0}</b> yet.',
    'game.dyn.col.found_cost': 'Founding cost:',
    'game.dyn.col.found_btn': '🪐 Found outpost',
    'game.dyn.col.power': 'Energy:',
    'game.dyn.col.defense': 'Defense:',
    'game.dyn.col.yield': 'Daily yield:',
    'game.dyn.col.inspection': 'Sector ({0}, {1}) inspection',
    'game.dyn.col.level': 'Level',
    'game.dyn.col.integrity': 'Integrity',
    'game.dyn.col.upgrade': '⬆ Upgrade (⛏{0} ⚙{1})',
    'game.dyn.col.demolish': '🔨 Demolish',
    'game.dyn.col.free': 'Sector is free. Construct buildings:',
    /* Daily report */
    'game.dyn.rep.title': 'SGC Daily Report · Day {0}',
    'game.dyn.rep.command': 'Command:',
    'game.dyn.rep.gate': 'GATE: READY',
    'game.dyn.rep.success': 'SUCCESS',
    'game.dyn.rep.missions': 'missions',
    'game.dyn.rep.kills': 'ENEMIES DEFEATED',
    'game.dyn.rep.explored': 'EXPLORED',
    'game.dyn.rep.worlds': 'worlds',
    'game.dyn.rep.personnel': 'PERSONNEL',
    'game.dyn.rep.soldiers': 'soldiers',
    'game.dyn.rep.outposts': 'OUTPOSTS',
    'game.dyn.rep.colonies': 'colonies',
    'game.dyn.rep.protocol': '📋 DAILY PROTOCOL &amp; YIELDS',
    'game.dyn.rep.calm': 'A quiet day at the Cheyenne Mountain complex.',
    'game.dyn.rep.lognote': '☕ SGC LOGBOOK NOTE &amp; EVENT',
    'game.dyn.rep.finish': 'Finish day &amp; continue ›',
    /* Clipboard */
    'game.dyn.clip.title': '📋 COMMAND CLIPBOARD · LEVEL 27 OFFICE',
    'game.dyn.clip.commander': 'Commander:',
    'game.dyn.clip.bonus': 'Bonus:',
    'game.dyn.clip.memorial': '🕊 MEMORIAL FOR FALLEN HEROES:',
    'game.dyn.btn.funeral_music': '🕊 Funeral music',
    'game.dyn.clip.teams': '🎖 Active SG Teams',
    'game.dyn.clip.none': 'No assignment',
    'game.dyn.clip.overview': '👥 Full Personnel Overview ({0} active)',
    'game.dyn.clip.th.name': 'Name',
    'game.dyn.clip.th.class': 'Class',
    'game.dyn.clip.th.team': 'SG Team',
    'game.dyn.clip.th.station': 'Station (room)',
    'game.dyn.clip.th.status': 'Status',
    'game.dyn.clip.th.equip': 'Equipment',
    'game.dyn.btn.sandwich_clip': '🥪 Hammond’s Sandwich (+20 Morale)',
    'game.dyn.btn.close_clip': 'Close clipboard',
    'game.dyn.toast.promoted': '🎖 Ceremony: new commander appointed!',
    'game.dyn.toast.funeral': '🕊 Memorial ceremony: Daniel’s Farewell',
    /* Misc (toasts, confirms, game over) */
    'game.dyn.toast.combat_running': '⚠ A combat operation is still running!',
    'game.dyn.confirm.new_game': 'Start a new game? The current save will be lost.',
    'game.dyn.sound.menu_on': '🔊 Sound on/off',
    'game.dyn.sound.menu_off': '🔇 Sound (muted)',
    'game.dyn.over.win': '🏆 Campaign won',
    'game.dyn.over.win.text': 'SG-1 never loses. The paperwork will still take years.',
    'game.dyn.over.lose': '💀 SGC lost',
    'game.dyn.over.lose.text': 'The integrity of the SGC has been exhausted.',
    'game.dyn.btn.new_game': 'New Game',
  });
  I18N.add('en', {
    /* Keyboard & keybindings */
    'game.dyn.kb.title': '⌨ KEYBOARD &amp; KEYBINDINGS',
    'game.dyn.kb.hint': 'Click “Change” to freely reassign a key. Saved to the profile.',
    'game.dyn.kb.th.action': 'Action',
    'game.dyn.kb.th.key': 'Current Key',
    'game.dyn.kb.press': 'Press a key...',
    'game.dyn.kb.change': 'Change',
    'game.dyn.kb.reset': '↺ Restore defaults',
    'game.dyn.kb.done': 'Done',
    'game.dyn.kb.act.moveUp': 'Camera up',
    'game.dyn.kb.act.moveDown': 'Camera down',
    'game.dyn.kb.act.moveLeft': 'Camera left',
    'game.dyn.kb.act.moveRight': 'Camera right',
    'game.dyn.kb.act.rotateLeft': 'Rotate camera left (Q)',
    'game.dyn.kb.act.rotateRight': 'Rotate camera right (E)',
    'game.dyn.kb.act.cycleGfx': 'Toggle graphics mode (V)',
    'game.dyn.kb.act.nextUnit': 'Next SG member (TAB)',
    'game.dyn.kb.act.endTurn': 'End round / continue dialog (Space)',
    'game.dyn.kb.act.pause': 'Pause menu (ESC)',
    'game.dyn.kb.act.zoomIn': 'Camera zoom in (+)',
    'game.dyn.kb.act.zoomOut': 'Camera zoom out (-)',
    'game.dyn.kb.act.overwatch': 'Overwatch / Reaction Fire (O)',
    'game.dyn.toast.keyset': 'Key ‘{0}’ assigned to ‘{1}’.',
    'game.dyn.toast.keybinds_reset': 'Keybindings reset to defaults.',
  });
  I18N.add('en', {
    /* Help */
    'game.dyn.help.title': '📖 MANUAL · ISOMETRIC VOXEL &amp; ASCII EDITION',
    'game.dyn.help.h1': '🖥 GRAPHICS MODES (PIXEL-VOXEL &amp; ASCII-3D)',
    'game.dyn.help.t1': 'Switch at any time at the top via <b>🖥 PIXEL / ⌨ ASCII</b>, with the <b>V</b> key or in the pause menu (ESC) between the <b>isometric voxel pixel graphics</b> and the <b>3D ASCII mode</b> (inspired by <code>asciiid</code> / <code>asciicker</code>). With <b>Q</b> and <b>E</b> you rotate the isometric camera by 90°!',
    'game.dyn.help.h2': '🏗 BASE &amp; OFFWORLD BASE BUILDING (C&amp;C / SimCity)',
    'game.dyn.help.t2': 'In Cheyenne Mountain you build rooms, craft new equipment in the <b>armory/workbench</b> (P90, Zat, armor, medkits, shields, EMP) and click rooms for the <b>walkable interior view</b>. On offworld missions you can build <b>barricades, auto-turrets, naquadah field reactors and bunkers</b> directly in combat via <b>🏗 field build</b>!',
    'game.dyn.help.h3': '⚔ COMBAT (Syndicate / X-COM / Jagged Alliance)',
    'game.dyn.help.s1': '<b>1.</b> Click one of your units → <span style="color:#4fc3f7">BLUE</span> = movement fields.',
    'game.dyn.help.s2': '<b>2.</b> Click a <span style="color:#4fc3f7">BLUE FIELD</span> → move (1 AP).',
    'game.dyn.help.s3': '<b>3.</b> Click a <span style="color:#ef4444">RED ENEMY (✛)</span> → shoot (1 AP).',
    'game.dyn.help.s4': '<b>4.</b> Use <b>💊/🛡/💨/⚡ special items</b> or <b>⏸ wait</b>.',
    'game.dyn.help.h4': '🎵 STRUDEL SOUND ENGINE',
    'game.dyn.help.t4': 'Click <b>🎵</b> at the top to open the integrated Strudel live-coding console, write your own synth patterns, or switch between the 6 dynamic soundtracks.',
    'game.dyn.help.understood': 'Understood',
  });
})();

// v0.50 (Phase 6.5): Branching-Dialog-UI & Quest-Entscheidungen/Ketten-Hinweis
(function(){
  if (typeof I18N === 'undefined' || typeof I18N.add !== 'function') return;
  I18N.add('de', {
    'game.dyn.quest.chain_next': '→ Nächste Quest: {0}',
    'game.dyn.quest.decision': 'Entscheidung',
    'game.dyn.dialogue.title': 'Branching-Dialog',
    'game.dyn.dialogue.locked': 'Voraussetzung fehlt',
    'game.dyn.dialogue.skip': '⏭ Dialog überspringen'
  });
  I18N.add('en', {
    'game.dyn.quest.chain_next': '→ Next quest: {0}',
    'game.dyn.quest.decision': 'Decision',
    'game.dyn.dialogue.title': 'Branching Dialogue',
    'game.dyn.dialogue.locked': 'Requirement missing',
    'game.dyn.dialogue.skip': '⏭ Skip dialogue'
  });
})();

// v0.53 (UX-Pass): Missionsbericht-Aktionen & Kolonie-Besuchs-Hinweis
(function(){
  if (typeof I18N === 'undefined' || typeof I18N.add !== 'function') return;
  I18N.add('de', {
    'game.dyn.report.to_base': '📋 Zurück zur Basis',
    'game.dyn.report.end_day': '🌙 Tag beenden',
    'game.dyn.colony.needs_visit': 'Planet noch nicht besucht — fliege erst eine Mission dorthin.'
  });
  I18N.add('en', {
    'game.dyn.report.to_base': '📋 Back to base',
    'game.dyn.report.end_day': '🌙 End day',
    'game.dyn.colony.needs_visit': 'Planet not yet visited — fly a mission there first.'
  });
})();

// v0.54 (Feedback-Pass): MOD-Sample-Mischer & Mashup
(function(){
  if (typeof I18N === 'undefined' || typeof I18N.add !== 'function') return;
  I18N.add('de', {
    'game.dyn.mix.title': '🎛 MOD-Sample-Mischer',
    'game.dyn.mix.hint': 'Hommages = eigene Kompositionen im Amiga-Look; kommerzielle Klassik-Samples sind urheberrechtlich gesperrt. Eigene .mod lädst du lokal.',
    'game.dyn.mix.test': '▶ Grid-Test',
    'game.dyn.mix.user': '📂 Eigene .mod als Samples'
  });
  I18N.add('en', {
    'game.dyn.mix.title': '🎛 MOD Sample Mixer',
    'game.dyn.mix.hint': 'Homages = original compositions in Amiga look; commercial classic samples are rights-locked. Load your own .mod locally.',
    'game.dyn.mix.test': '▶ Grid test',
    'game.dyn.mix.user': '📂 Load own .mod as samples'
  });
})();

// v0.55 (Progressions-Pass): Bauplan-Freischaltung & MALP-Sondierung
(function(){
  if (typeof I18N === 'undefined' || typeof I18N.add !== 'function') return;
  I18N.add('de', {
    'game.dyn.craft.locked': '🔒 Bauplan gesperrt — erst erforschen oder die zugehörige Mission abschließen.',
    'game.dyn.craft.mission_lock': 'Mission {0} abschließen',
    'game.dyn.map.probe_need': 'MALP-Sondierung braucht ⛏ {0} Erz & ⚙ {1} Tech.',
    'game.dyn.map.probe_ok': '📡 Adresse entschlüsselt: {0} auf der Sternenkarte!' 
  });
  I18N.add('en', {
    'game.dyn.craft.locked': '🔒 Blueprint locked — research it or complete its mission first.',
    'game.dyn.craft.mission_lock': 'Complete mission {0}',
    'game.dyn.map.probe_need': 'MALP probe needs ⛏ {0} ore & ⚙ {1} tech.',
    'game.dyn.map.probe_ok': '📡 Address decoded: {0} on the star map!' 
  });
})();

// v0.57 (Sprach-Pass): Kampf-HUD, Roster-Aktionen, Basis-Zuweisung, MedBay, Speicher-Modal
(function(){
  if (typeof I18N === 'undefined' || typeof I18N.add !== 'function') return;
  I18N.add('de', {
    'game.dyn.combat.phase_player': '▶ SPIELER',
    'game.dyn.combat.phase_enemy': '⚔ GEGNER',
    'game.dyn.combat.hold_rounds': 'Halte {0} Runden',
    'game.dyn.combat.end_turn_btn': 'RUNDE BEENDEN',
    'game.dyn.roster.to_bed': 'Ins Krankenbett',
    'game.dyn.roster.to_medbay': 'Krankenstation',
    'game.dyn.roster.ready': 'Bereit',
    'game.dyn.base.assign_bed_ph': 'Patient ins Bett legen...',
    'game.dyn.base.assign_staff_ph': 'Personal zuweisen...',
    'game.dyn.medbay.blanket': 'DECKE',
    'game.dyn.save.title': 'SGC SPEICHERSTAND-VERWALTUNG (DATEN-CARTRIDGE)',
    'game.dyn.save.save': 'Speichern',
    'game.dyn.save.load': 'Laden',
    'game.dyn.save.del': 'Löschen',
    'game.dyn.save.copy': 'In Zwischenablage kopieren',
    'game.dyn.save.import': 'Aus Textfeld importieren',
    'game.dyn.save.json_dl': 'Als .json herunterladen',
    'game.dyn.save.json_ul': '.json-Datei hochladen'
  });
  I18N.add('en', {
    'game.dyn.combat.phase_player': '▶ PLAYER',
    'game.dyn.combat.phase_enemy': '⚔ ENEMY',
    'game.dyn.combat.hold_rounds': 'Hold {0} rounds',
    'game.dyn.combat.end_turn_btn': 'END TURN',
    'game.dyn.roster.to_bed': 'To infirmary bed',
    'game.dyn.roster.to_medbay': 'Infirmary',
    'game.dyn.roster.ready': 'Ready',
    'game.dyn.base.assign_bed_ph': 'Place patient in bed...',
    'game.dyn.base.assign_staff_ph': 'Assign personnel...',
    'game.dyn.medbay.blanket': 'BLANKET',
    'game.dyn.save.title': 'SGC SAVE MANAGEMENT (DATA CARTRIDGE)',
    'game.dyn.save.save': 'Save',
    'game.dyn.save.load': 'Load',
    'game.dyn.save.del': 'Delete',
    'game.dyn.save.copy': 'Copy to clipboard',
    'game.dyn.save.import': 'Import from text field',
    'game.dyn.save.json_dl': 'Download as .json',
    'game.dyn.save.json_ul': 'Upload .json file'
  });
})();

// v0.58 (Onboarding-Tour): Spotlight-Tour durch alle Systeme
(function(){
  if (typeof I18N === 'undefined' || typeof I18N.add !== 'function') return;
  I18N.add('de', {
    'onb.s1.t': 'Basis & Ressourcen', 'onb.s1.b': 'Credits, Food, Supplies, Tech — oben im Header. Klicke Räume im Basis-Grid, um sie zu betreten.',
    'onb.s2.t': 'Räume & Personal', 'onb.s2.b': 'Weise Personal zu: Raum anklicken, Besatzung wählen. Jeder Raum arbeitet nur mit zugewiesenem Personal.',
    'onb.s3.t': 'Forschung', 'onb.s3.b': 'Investiere RP, um Baupläne freizuschalten — erst Forschung, dann Bauen & Ausrüsten.',
    'onb.s4.t': 'Sternenkarte & Missionen', 'onb.s4.b': 'Starte Missionen zu entdeckten Planeten. Siege entdecken neue Systeme; MALP-Sonden kosten Rohstoffe.',
    'onb.s5.t': 'Quests & Trupp', 'onb.s5.b': 'Quests, Trupp und Krankenstation lebten hier. Quest-Entscheidungen formen die Story.',
    'onb.s6.t': 'Tag beenden', 'onb.s6.b': 'Nach der Mission: Bericht lesen, dann "Tag beenden" für Erholung, Forschung und neue Events.',
    'onb.next': 'Weiter →', 'onb.back': '← Zurück', 'onb.skip': 'Tour überspringen', 'onb.done': '✓ Tour abschließen', 'onb.step': 'Schritt {0}/{1}', 'onb.btn': '🎓 Tour'
  });
  I18N.add('en', {
    'onb.s1.t': 'Base & Resources', 'onb.s1.b': 'Credits, food, supplies, tech — in the header. Click rooms in the base grid to enter them.',
    'onb.s2.t': 'Rooms & Personnel', 'onb.s2.b': 'Assign personnel: click a room, pick a crew member. Rooms only work with staff assigned.',
    'onb.s3.t': 'Research', 'onb.s3.b': 'Spend RP to unlock blueprints — research first, then craft and equip.',
    'onb.s4.t': 'Star Map & Missions', 'onb.s4.b': 'Launch missions to discovered planets. Victories reveal new systems; MALP probes cost raw materials.',
    'onb.s5.t': 'Quests & Squad', 'onb.s5.b': 'Quests, squad and medbay live here. Quest decisions shape the story.',
    'onb.s6.t': 'End Day', 'onb.s6.b': 'After a mission: read the report, then end the day for recovery, research and new events.',
    'onb.next': 'Next →', 'onb.back': '← Back', 'onb.skip': 'Skip tour', 'onb.done': '✓ Finish tour', 'onb.step': 'Step {0}/{1}', 'onb.btn': '🎓 Tour'
  });
})();

// v0.59 (Map-Politur): Signal-Sektion fuer unentdeckte Missionssignale
(function(){
  if (typeof I18N === 'undefined' || typeof I18N.add !== 'function') return;
  I18N.add('de', { 'game.dyn.map.signals': 'Signale (unentdeckt)' });
  I18N.add('en', { 'game.dyn.map.signals': 'Signals (undiscovered)' });
})();

// v0.60 (N1): Report-Fenster verweist auf Header-End-Turn
(function(){
  if (typeof I18N === 'undefined' || typeof I18N.add !== 'function') return;
  I18N.add('de', { 'game.dyn.report.header_hint': '▶ „Tag beenden“ sitzt oben rechts im Header — ein Klick, immer.' });
  I18N.add('en', { 'game.dyn.report.header_hint': '▶ “End day” lives top-right in the header — one click, always.' });
})();

// v0.60 (N3): Rekrutierungs-Modal
(function(){
  if (typeof I18N === 'undefined' || typeof I18N.add !== 'function') return;
  I18N.add('de', { 'game.dyn.recruit.title': 'Rekrutierung', 'game.dyn.recruit.cost': 'Kosten: ⛏30 / Nahrung 10', 'game.dyn.recruit.active': '{0}/14 aktiv', 'game.dyn.recruit.team': '{0} im Team', 'game.dyn.recruit.locked': 'ab Kapitel {0}', 'game.dyn.recruit.btn': 'Rekrutieren', 'game.dyn.recruit.close': 'Schließen' });
  I18N.add('en', { 'game.dyn.recruit.title': 'Recruitment', 'game.dyn.recruit.cost': 'Cost: ⛏30 / food 10', 'game.dyn.recruit.active': '{0}/14 active', 'game.dyn.recruit.team': '{0} in team', 'game.dyn.recruit.locked': 'from chapter {0}', 'game.dyn.recruit.btn': 'Recruit', 'game.dyn.recruit.close': 'Close' });
})();

// v0.60 (N4): Raum-Upgrades
(function(){
  if (typeof I18N === 'undefined' || typeof I18N.add !== 'function') return;
  I18N.add('de', { 'game.dyn.room.upgrade': 'Ausbauen auf Stufe {0}', 'game.dyn.room.max': '★ Maximale Ausbaustufe' });
  I18N.add('en', { 'game.dyn.room.upgrade': 'Upgrade to level {0}', 'game.dyn.room.max': '★ Maximum upgrade level' });
})();

// v0.60 (N5): Engine-Meldungen (Rekrut/Upgrade/Tages-Log) + Sprach-Panel
(function(){
  if (typeof I18N === 'undefined' || typeof I18N.add !== 'function') return;
  I18N.add('de', {
    'game.dyn.recruit.msg_noid': 'Unbekannte Team-ID.',
    'game.dyn.recruit.msg_chap': '{0} verfügbar erst ab Kapitel {1}.',
    'game.dyn.recruit.msg_full': 'Kaserne überfüllt (max. 14 aktive Mitglieder).',
    'game.dyn.recruit.msg_cost': 'Zu wenig Ressourcen für die Rekrutierung (⛏30 / Nahrung 10).',
    'game.dyn.recruit.msg_nomod': 'Recruit-Modul fehlt.',
    'game.dyn.recruit.msg_ok': '{0} ({1}) schließt sich {2} an.',
    'game.dyn.upgrade.msg_noroom': 'Raum nicht gefunden.',
    'game.dyn.upgrade.msg_max3': '{0} ist bereits auf Stufe 3 ausgebaut.',
    'game.dyn.upgrade.msg_cost3': 'Upgrade benötigt ⛏{0} / ⚙{1}.',
    'game.dyn.upgrade.msg_ok3': '{0} ausgebaut auf Stufe {1} (Output +35%).',
    'game.dyn.log.msg_prod': '🏗 Produktion: 🔬+{0} · ⛏+{1} · ✚+{2} · 🎓+{3}',
    'game.dyn.log.msg_prod_rat': '🏗 Produktion (Rationierung ×0.5): 🔬+{0} · ⛏+{1} · ✚+{2} · 🎓+{3}',
    'game.dyn.log.msg_supply': '📦 Passive Versorgung: ⛏+{0} · ⚙+15 · ✚+10 · 🍞+10',
    'game.dyn.log.msg_consume': '🍞 Verbrauch: −{0} Rationen ({0} Köpfe, {1} Kolonien)',
    'game.dyn.lang.pick': 'Sprache wählen',
    'game.dyn.lang.coverage': 'Abdeckung {0} %'
  });
  I18N.add('en', {
    'game.dyn.recruit.msg_noid': 'Unknown team id.',
    'game.dyn.recruit.msg_chap': '{0} available from chapter {1}.',
    'game.dyn.recruit.msg_full': 'Barracks full (max 14 active members).',
    'game.dyn.recruit.msg_cost': 'Not enough resources to recruit (⛏30 / food 10).',
    'game.dyn.recruit.msg_nomod': 'Recruit module missing.',
    'game.dyn.recruit.msg_ok': '{0} ({1}) joins {2}.',
    'game.dyn.upgrade.msg_noroom': 'Room not found.',
    'game.dyn.upgrade.msg_max3': '{0} is already at level 3.',
    'game.dyn.upgrade.msg_cost3': 'Upgrade needs ⛏{0} / ⚙{1}.',
    'game.dyn.upgrade.msg_ok3': '{0} upgraded to level {1} (output +35%).',
    'game.dyn.log.msg_prod': '🏗 Production: 🔬+{0} · ⛏+{1} · ✚+{2} · 🎓+{3}',
    'game.dyn.log.msg_prod_rat': '🏗 Production (rationing ×0.5): 🔬+{0} · ⛏+{1} · ✚+{2} · 🎓+{3}',
    'game.dyn.log.msg_supply': '📦 Passive supply: ⛏+{0} · ⚙+15 · ✚+10 · 🍞+10',
    'game.dyn.log.msg_consume': '🍞 Consumption: −{0} rations ({0} heads, {1} colonies)',
    'game.dyn.lang.pick': 'Choose language',
    'game.dyn.lang.coverage': 'Coverage {0} %'
  });
})();

// v0.60 (N6): Raumszenen & Events UI-Strings
(function(){
  if (typeof I18N === 'undefined' || typeof I18N.add !== 'function') return;
  I18N.add('de', { 'game.dyn.room.talk': 'Szene', 'game.dyn.room.next': 'Weiter →', 'game.dyn.vn.done': '✓ Geschichte beendet', 'game.dyn.event.title': 'Zufallsereignis', 'game.dyn.event.close': 'Schließen', 'game.dyn.event.scene': 'Interaktion' });
  I18N.add('en', { 'game.dyn.room.talk': 'Scene', 'game.dyn.room.next': 'Next →', 'game.dyn.vn.done': '✓ Story done', 'game.dyn.event.title': 'Random event', 'game.dyn.event.close': 'Close', 'game.dyn.event.scene': 'Interaction' });
})();

// v0.60 (N7a): Bewohner-Zeile im Raum
(function(){
  if (typeof I18N === 'undefined' || typeof I18N.add !== 'function') return;
  I18N.add('de', { 'game.dyn.room.residents': 'Staemme hier' });
  I18N.add('en', { 'game.dyn.room.residents': 'Resident here' });
})();

// v0.60 (N8-P1): Outpost-Modus
(function(){
  if (typeof I18N === 'undefined' || typeof I18N.add !== 'function') return;
  I18N.add('de', { 'game.dyn.op.day': 'Tag {0}', 'game.dyn.op.tick': '▶ Tag bauen', 'game.dyn.op.title': 'Outpost (Demo)' });
  I18N.add('en', { 'game.dyn.op.day': 'Day {0}', 'game.dyn.op.tick': '▶ Build day', 'game.dyn.op.title': 'Outpost (demo)' });
})();

// v0.60 (N10): NPC-Sektion & Plaudern
(function(){
  if (typeof I18N === 'undefined' || typeof I18N.add !== 'function') return;
  I18N.add('de', { 'game.dyn.npc.title': 'Basis-Personal', 'game.dyn.npc.chat': '💬 Plaudern' });
  I18N.add('en', { 'game.dyn.npc.title': 'Base personnel', 'game.dyn.npc.chat': '💬 Chat' });
})();

// v0.61 (S1): Dienstbericht — Statistik-/XP-Modal & Report-Buttons
(function(){
  if (typeof I18N === 'undefined' || typeof I18N.add !== 'function') return;
  I18N.add('de', {
    'game.dyn.report.stats_btn': '📊 Dienstbericht',
    'game.dyn.stats.title': '📊 Dienstbericht · SGC Personalakte',
    'game.dyn.stats.level': 'Level',
    'game.dyn.stats.xp': 'XP',
    'game.dyn.stats.kills': 'Abschüsse',
    'game.dyn.stats.missions': 'Einsätze',
    'game.dyn.stats.medals': 'Auszeichnungen',
    'game.dyn.stats.recent': 'Letzte XP-Ereignisse',
    'game.dyn.stats.empty': 'Noch keine Stats — spiele eine Mission!',
    'game.dyn.stats.skill.cmd': 'Führung',
    'game.dyn.stats.skill.def': 'Verteidigung',
    'game.dyn.stats.skill.sci': 'Wissenschaft',
    'game.dyn.stats.skill.med': 'Medizin'
  });
  I18N.add('en', {
    'game.dyn.report.stats_btn': '📊 Service Record',
    'game.dyn.stats.title': '📊 Service Record · SGC Personnel Files',
    'game.dyn.stats.level': 'Level',
    'game.dyn.stats.xp': 'XP',
    'game.dyn.stats.kills': 'Kills',
    'game.dyn.stats.missions': 'Missions',
    'game.dyn.stats.medals': 'Medals',
    'game.dyn.stats.recent': 'Recent XP events',
    'game.dyn.stats.empty': 'No stats yet — play a mission!',
    'game.dyn.stats.skill.cmd': 'Command',
    'game.dyn.stats.skill.def': 'Defense',
    'game.dyn.stats.skill.sci': 'Science',
    'game.dyn.stats.skill.med': 'Medicine'
  });
  // v0.62 (N16 Slice-C): Planeten-GfxLock
  I18N.add('de', { 'game.dyn.gfx.locked': '🔒 Grafikmodus durch Planetenanomalie gesperrt: {0}', 'game.dyn.gfx.lock_set': '📡 Sensor-Feed: {0} — {1}', 'game.menu.credits': '🎬 Abspann & Credits', 'game.menu.doku': '📚 Doku, Portal & Entwickler-Logs', 'game.dyn.over.credits': '🎬 Abspann abspielen', 'game.menu.dialing': '🌀 Chevron-Dialing-Training', 'game.dyn.dial.title': 'CHEVRON-DIALING · ADRESS-TRAINING', 'game.dyn.dial.hint': 'Merke dir die 5-Symbol-Adresse und wähle sie in richtiger Reihenfolge — jede Serie bringt mehr Forschungspunkte.', 'game.dyn.dial.memorize': 'MERKE DIR DIE ADRESSE…', 'game.dyn.dial.success': 'Adresse verriegelt!', 'game.dyn.dial.fail': 'Falsches Symbol — Serie auf null.', 'game.dyn.dial.streak': 'Serie', 'game.dyn.dial.meister': 'DIAL-MEISTER', 'game.dyn.dial.win_note': '🌀 Adresse verriegelt! +{0} RP · +2 ⚙ · Serie {1}', 'game.dyn.dial.fail_note': '✘ Falsches Chevron — Serie auf null. Walter räuspert sich bedeutungsvoll.', 'game.dyn.dial.meister_note': '🏅 DIAL-MEISTER! Fünf Serien — die Iris verriegelt sich fast von selbst.' });
  I18N.add('de', { 'game.menu.decoder': '⌬ Antikes Glyphen-Decoder', 'game.dyn.dec.title': 'ANTIKES GLYPHEN-DECODER', 'game.dyn.dec.hint': 'Lies das Glyph und wähle die richtige Übersetzung — 3 Runden, Serie = Bonus.', 'game.dyn.dec.round': 'Runde', 'game.dyn.dec.streak': 'Serie', 'game.dyn.dec.win': 'Drei Glyphen entschlüsselt! +6 RP · +3 ⚙', 'game.dyn.dec.fail': 'Falsche Übersetzung — die Inschrift verfärbt sich enttäuscht.', 'game.dyn.dec.win_note': '⌬ Decodier-Serie {0} — McKay notiert „interessant“ und beißt sich in die Lippen.', 'game.dyn.dec.fail_note': '✘ {0} war die Lesart. Daniel seufzt: „Die Antiken haben einen Sinn für Humor.“' });
  I18N.add('en', { 'game.menu.decoder': '⌬ Ancient Glyph Decoder', 'game.dyn.dec.title': 'ANCIENT GLYPH DECODER', 'game.dyn.dec.hint': 'Read the glyph and pick the right translation — 3 rounds, streak = bonus.', 'game.dyn.dec.round': 'Round', 'game.dyn.dec.streak': 'Streak', 'game.dyn.dec.win': 'Three glyphs decoded! +6 RP · +3 ⚙', 'game.dyn.dec.fail': 'Wrong translation — the inscription fades in disappointment.', 'game.dyn.dec.win_note': '⌬ Decode streak {0} — McKay notes "interesting" and bites his lip.', 'game.dyn.dec.fail_note': '✘ {0} was the reading. Daniel sighs: "The Ancients have a sense of humor."' });
  I18N.add('en', { 'game.dyn.gfx.locked': '🔒 Graphics mode locked by planet anomaly: {0}', 'game.dyn.gfx.lock_set': '📡 Sensor feed: {0} — {1}', 'game.menu.credits': '🎬 Credits & End Screen', 'game.menu.doku': '📚 Docs, Portal & Dev Logs', 'game.dyn.over.credits': '🎬 Play credits', 'game.menu.dialing': '🌀 Chevron Dialing Training', 'game.dyn.dial.title': 'CHEVRON DIALING · ADDRESS TRAINING', 'game.dyn.dial.hint': 'Memorize the 5-symbol address and dial it in order — streaks earn more research points.', 'game.dyn.dial.memorize': 'MEMORIZE THE ADDRESS…', 'game.dyn.dial.success': 'Address locked!', 'game.dyn.dial.fail': 'Wrong symbol — streak reset.', 'game.dyn.dial.streak': 'Streak', 'game.dyn.dial.meister': 'DIAL MASTER', 'game.dyn.dial.win_note': '🌀 Address locked! +{0} RP · +2 ⚙ · streak {1}', 'game.dyn.dial.fail_note': '✘ Wrong chevron — streak reset. Walter clears his throat meaningfully.', 'game.dyn.dial.meister_note': '🏅 DIAL MASTER! Five streaks — the iris almost locks itself.' });
})();
