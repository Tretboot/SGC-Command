<!-- 0.40 "Chevron 9: 3D-Kanon & Planeten-Biome": siehe blog/captains-log-040.md, HANDOFF.md.
Aktueller Roadmap-Stand weiter unten (N19+ in Section 13). Metadaten/Headline hier nur auf v0.65 aktualisiert 2026-12-25 (Audit-Stand); vollständige Detail-Passes N1-N24 in CHANGELOG.md, HANDOFF.md §5 und blog/captains-log-061…080.md. -->
# 🗺 ROADMAP – SGC COMMAND v0.67 („Chevron 16: Wachwechsel & Kriegsmärsche")

**Stand:** v0.67 · 80s/90s Hit Jukebox (7 Vault-Tracks) · Zero-Dependency 3D-WebGL Engine (`PIXEL ⇄ ASCII ⇄ 3D-GL ⇄ 2D`) · Cheyenne Mountain Doppeltunnel & 2×2 Torraum · 9 Sprachen (DE, EN, ES, FR, ZH, JA, RU, PT, AR) · Jukebox-Progression · 57 Planeten / 65 Missionen · **1630 Prüfungen grün** · Release `v0.67` (ZIP + Tag + GitHub-Release).
**Zweck:** Klare Prioritäten und technischer Fahrplan für die Weiterentwicklung von SGC Command.

---

## Legende

| Priorität | Bedeutung |
|---|---|
| ✅ Erledigt | Implementiert, im Browser & `node test-browser.js` verifiziert |
| 🔴 Hoch | Nächster logischer Meilenstein |
| 🟡 Mittel | Wichtige Erweiterung / Skalierung |
| 🟢 Niedrig | Nice-to-have / Feinschliff |

**Regel:** Nach jedem Durchgang → `Captain's Log` + `HANDOFF.md` + `node test-browser.js` grün.

---

## Phase 1: Gerüst & Taktik-Kern (KOMPLETT ERLEDIGT ✅)

### 1.1 Inventar-, Waffenkammer- & Crafting-System (ERLEDIGT ✅)
- [x] `S.inventory` mit Waffen (`rifle`, `shotgun`, `pistol`, `zat`, `staff`, `staffLong`), Rüstungen (`light` −10%, `medium` −20%, `heavy` −30% / −1 Move) und Spezial-Items (`medkit`, `shield`, `smoke`, `emp`)
- [x] `craftItem()` in `game/engine.js` + Werkbank in der Basis-Seitenleiste
- [x] `equipItem()` im Roster & auf Hammonds Klemmbrett
- [x] `useSpecial(unit)` im Kampf (`game/combat.js`) + automatische Beute-Drops in `applyCombatResult()`

### 1.2 Mehrere SG-Teams (`SG-1` bis `SG-5`) (ERLEDIGT ✅)
- [x] 5 SG-Teams (`SG-1` Flaggschiff, `SG-2` Sturmtrupp, `SG-3` Marines, `SG-4` Medizin & Diplomatie, `SG-5` Spezialeinheit)
- [x] Team-Zuweisung im Roster & auf Hammonds Klemmbrett (`assignTeam()`)
- [x] Schnellwahl-Buttons für komplette SG-Teams vor Missionsstart auf der Sternenkarte

### 1.3 Rekruten, Verwundete & Raum-Innenansichten (ERLEDIGT ✅)
- [x] Rekruten einteilbar, Gedenktafel bei Tod, Heilung in der MedBay
- [x] 28-Level-Ansicht des Cheyenne Mountain Complex mit animierten Raum-Innenansichten in Pixel- und ASCII-Grafik
- [x] Hammonds Klemmbrett-Modal (`📋`) mit wechselbaren Kommandanten (Hammond, Weir, Landry)

---

## Phase 2: Dual-Engine: Isometrisch Voxel ⇄ 3D-ASCII (KOMPLETT ERLEDIGT ✅)

### 2.1 2:1 Pixel-Voxel Engine (`game/iso.js`) (ERLEDIGT ✅)
- [x] Echte isometrische 2:1 Projektion (`tileW: 64`, `tileH: 32`, `zStep: 14`) mit Höhenstufen (`baseZ` + `blockH`)
- [x] 4-Wege-Kameradrehung in 90°-Schritten (`Q`/`E`), Zoom und analytisches Ray-to-Diamond Mouse-Picking
- [x] Biome für Wüste/Abydos, Wald/Chulak, Asgard, Ha'tak-Schiff und mehrstöckige Städte (`city`) im Syndicate / SimCity-Look

### 2.2 3D-ASCII Modus (`asciiid` / `asciicker` Style) (ERLEDIGT ✅)
- [x] Jederzeit im Menü (`ESC`), über den Header-Button (`🖥 PIXEL` / `⌨ ASCII`) oder per Hotkey **`V`** live umschaltbar
- [x] CP437/ASCII-3D-Renderer mit Höhenkonturen (`─`), Schattierungen (`█`, `▓`, `▒`, `░`), ASCII-Stargate und mehrzelligen Sprites

### 2.3 Offworld-Basenbau im Gefecht (ERLEDIGT ✅)
- [x] Taktischer Feldbau (`OFFWORLD_BUILDINGS`): Sandsäcke, Auto-Geschütztürme, Naquadah-Generatoren, Bunker

---

## Phase 3: Persistente Planeten-Kolonien (Civ / SimCity Layer) (ERLEDIGT ✅)

### 3.1 Kolonie-Verwaltung (`S.colonies`) (ERLEDIGT ✅)
- [x] Kolonie-Gründung auf befreiten Welten (`foundColony(planetId)`)
- [x] 6×5 Sektoren-Raster mit Gebäuden: Naquadah-Mine, Naquadah-Reaktor, Forschungslabor, Schutzschild-Kuppel, UAV-Hangar
- [x] Tägliche Rohstoff- und Forschungsausbeute (`tickColonies()`)
- [x] Automatische Goa'uld-Angriffssimulation gegen Verteidigungswert

---

## Phase 4: High-Octane Sound-Engine & Winamp Player (KOMPLETT ERLEDIGT ✅)

### 4.1 SGC-AMP v2.80 (Winamp Retro Player) (ERLEDIGT ✅)
- [x] Titan-Chassis mit grünem Phosphor-LCD (Marquee, Spielzeit, BPM/CPS)
- [x] Status-Badges: `[ ▶ PLAYING ]`, `[ ⏸ PAUSED ]`, `[ ⏹ STOPPED ]`
- [x] Live-Oszilloskop & 28-Band-Spektrumanalysator (HTML5-Canvas an `AnalyserNode`)
- [x] Reparierter Master-Lautstärkeregler mit linear-to-exponential Scaling & `localStorage`-Persistenz

### 4.2 ReBirth-338 Synthesizer-Rack & Roland Soundbanks (ERLEDIGT ✅)
- [x] TB-303 Acid Bass Rack mit 7 Soundbanks (`303 Saw`, `303 Sq`, `SH-101`, `Sub`, `Slap`, `8-Bit`, `Reese`) und Drehreglern
- [x] Roland TR Drum Machine (`TR-909`, `TR-808`, `TR-707`, `LinnDrum`, `8-Bit`, `Acoustic`, `Acid`)
- [x] Hot-Patching in den Code (`[ ✍ SOUNDBANKS ANWENDEN ]`)

### 4.3 Stargate Theme Remixes & MIDI Bridge (ERLEDIGT ✅)
- [x] Standard-MIDI-Parser für Stargate Main Theme (165 BPM, G-Dur, 1.380 Events)
- [x] **🪖 Stargate × C&C Hell March Industrial Remix (`theme_remix_cnc`):** 132 BPM, 909-Kick, verzerrter Bass-Chug, Fanfare
- [x] **☕ Stargate × Midnight Lo-Fi Chillhop Remix (`theme_remix_lofi`):** 84 BPM, Rhodes E-Piano, warme Subs, Vinyl-Dust
- [x] 4x Theme × Switch Angel Remixes + dedicated Strudel Voices ($MELODY, $BASS, $HARMONY, $DRUMS)

### 4.4 Switch Angel Live-Coding Bibliothek & Audio-Fixes (ERLEDIGT ✅)
- [x] AST-Normalisierung für alle 20 Switch-Angel-Tracks (HTML `String.sub` Fix, `postgain` Entflechtung)
- [x] Automatischer 8-Bit Chiptune-Modus gekoppelt an ASCII-3D (Taste `V`)
- [x] Audio-reaktives Spielfeld-Tanzen (`ISO.beatPulse`) & Gamepad Dual-Rumble Feedback

---

## Phase 5: Polishing, Entschlackung & Portal-Restrukturierung (ERLEDIGT ✅)

### 5.1 Combat-UI Layout-Fix (ERLEDIGT ✅)
- [x] `#combat-ui` direkt im `#combat-overlay` per Flexbox verankert; kein Abschneiden in Iframes oder niedrigen Auflösungen mehr
- [x] Dynamische Viewport-Berechnung in `resizeCombatViewport()`
- [x] Einheiten bleiben während Ankunftsdialogen auswählbar; Angriffs- und Bewegungsaktionen setzen erst nach dem Dialog ein
- [x] Responsives, scrollbar gehaltenes Aktionspanel für niedrige Viewports
- [x] Intro-Soundtrack vorbereitet und in autoplay-gesperrten Browsern per eigenem Button ohne Skip aktivierbar

### 5.2 Hub-Navigation aufgeräumt (ERLEDIGT ✅)
- [x] Aufdringliche Uni-Badges im Header entfernt; 4 aufgeräumte Hauptreiter: `[ 🎮 Spiel ]`, `[ 📚 Datenbank & Lore ]`, `[ 📜 Captain's Log ]`, `[ ℹ️ Über & Labor ]`
- [x] Dezent integriertes Untermenü für Strudel & Winamp Lab, Forschungsnotizen, Downloads und Lizenzen
- [x] Manuelle Kommandantenauswahl aus dem Pause-Menü entfernt (bleibt rein im Quest-System)

### 5.3 Entschlackung des Release-Pakets (ERLEDIGT ✅)
- [x] 7.6 MB ungenutzte PNG-Screenshots gelöscht
- [x] Release-Paket auf `SGC-Command-v023.zip` aktualisiert; Tests und aktuelle Dokumentation enthalten
- [x] Danksagung an Switch Angel und Dokumentation der Tracks als Bildungs-/Entwicklungs-Platzhalter in `README.md` und `LICENSE`
- [x] Gemeinfreie NASA-Assets (Mars-Dünen, Eye of the Sahara, Webb Cosmic Cliffs, Cassini-Eiswelten) in `references/NASA-ASSETS.md` katalogisiert

### 5.4 Kampffluss, Performance-Tuning & Musik-Dramaturgie (v0.24 – ERLEDIGT ✅)
- [x] **"Weiter"-Button am Missionsende**: Konflikt mit Strudels globaler `window.note`-Parserfunktion durch isoliertes `gameNote()` und intelligenten Proxy gelöst; zusätzliche Tastatur-Hotkeys (Enter/Space/Esc).
- [x] **10-facher Performance-Boost im Kampf**: Beseitigung von Layout-Thrashing (`resizeCombatViewport` aus der 60-FPS-Schleife verbannt), Dirty-State-Caching für die Combat-DOM-Elemente und wiederverwendbare TypedArrays für die Audio-Visualisierung.
- [x] **Musik-Ablauf**: Intro (Stargate Thema) → Basis (Remix 1, `theme_remix_0`) → Sternenkarte (Remix 3, `theme_remix_2`) → Basis (Remix 1).
- [x] **Mutieren-Engine repariert**: Setter für `STRUDEL.currentCode` ergänzt; sichere Algorithmus-Transformationen für Noten- und Skalenmodulation ohne Syntaxfehler.

---

## Phase 6: Hex-Feld-Kampfsystem & Taktik (v0.31 – KOMPLETT ERLEDIGT ✅)

### 6.1 Hex-Grid Engine & Bewegung (ERLEDIGT ✅)
- [x] **Hex-Grid-Datenstruktur**: Umstellung von quadratischem zu hexagonalem Raster mit Odd-R Offset-Koordinaten (`combatDistance`, 6 hexagonale Nachbarn)
- [x] **Hex-Renderer**: Isometrische 2:1-Projektion und 3D-ASCII-Rasterdarstellung
- [x] **Taktische Beute-Caches & Feldbau**: Beute-Kisten auf dem Schlachtfeld mit Naquadah- und Trinium-Loot, Offworld-Geschütztürme und Sandsäcke

---

## Phase 7: SGC Krankenstation (Ebene 21), Vorfälle & Tages-Loop (v0.28-v0.30 – ERLEDIGT ✅)

### 7.1 Krankenstation (Sub-Level 21) & Fraiser-Behandlungen (ERLEDIGT ✅)
- [x] Eigene Navigationsansicht `🏥 Krankenstation` mit Leitender Chefärztin Dr. Janet Fraiser
- [x] 5 Behandlungspfade: Bettruhe, Feldmedizin, Tretonin, Fraiser-Chirurgie, Antikes Heilgerät
- [x] Taktische Verwundeten-Bergung (`extract()` mit Downed-Comrades durchs Tor, Not-Rückzug)
- [x] SGC-Krisen & Zwischenfälle beim Tagesabschluss (`SGC_INCIDENTS`, Woolsey-Inspektion, Replikatoren-Subspace-Bug)

---

## Phase 8: Internationalisierung (i18n) & Forschungs-Labor (v0.30-v0.34 – ERLEDIGT ✅)

### 8.1 100% Dual-Language System DE / EN (ERLEDIGT ✅)
- [x] Modulare i18n-Architektur (`game/i18n.js`, `game/i18n-game.js`, `game/i18n-portal.js`) mit 528+ Keys
- [x] 1-Klick-Sprachwechsler im Header (`🌐 EN / DE`), automatische DOM-Übersetzung und `localStorage`-Persistenz
- [x] Vollständige Key-Parität DE ⇄ EN ohne Lücken, automatisierter DOM-Coverage-Gate im Testsuite

### 8.2 Ebene 19 Forschungs-Labor & Tech-Tree (ERLEDIGT ✅)
- [x] Eigenständiges Labor-Modal (`🔬`) mit Stargate-Wissenschaftsraum (Sub-Level 19)
- [x] 4 Forschungszweige (Tor-Netzwerk, Goa'uld-Waffen & Taktik, Schutzschilde, Antiker/Alien-Wissen)
- [x] Taktische Missions-Forschungspunkte (+12 bis +40 RP) und automatische Fertigstellung bei Tagesabschluss

---

## Phase 9: Multi-Slot Savegames & Cookie-Clicker I/O (v0.35 – ERLEDIGT ✅)

### 9.1 Multi-Slot Speicherstände & Schnelltaste (ERLEDIGT ✅)
- [x] Mehrere unabhängige Speicherslots (`slot1`, `slot2`, `slot3`) mit Zeitstempel, Tageszähler, Kommandant und Credits
- [x] Direkter Zugriff über Header-Button (`💾`) und Pause-Menü (`ESC`)

### 9.2 Cookie-Clicker-Style Base64 Import/Export (ERLEDIGT ✅)
- [x] 1-Klick Text-Export & Import im Cookie-Clicker-Stil via Base64-String (Clipboard-Support)
- [x] JSON-Download und Datei-Upload für Offline-Backups

### 9.3 Entwickler- & Test-Presets (ERLEDIGT ✅)
- [x] 4 vorkonfigurierte Spielstände zum direkten Testen ohne Grinding:
  * `fresh`: Frischer Kampagnenstart (Tag 1, General Hammond, 500 Credits)
  * `research_lab`: Samantha Carter als Kommandantin, Ebene 19 Labor aktiv, 180 RP, G1 erforscht
  * `medbay_crisis`: Dr. Janet Fraiser auf Ebene 21, 2 verwundete Soldaten, Vorräte an Tretonin & Medkits
  * `endgame`: General Hank Landry, Kolonien auf Abydos & Alpha, 9 erforschte Spitzentechnologien

### 9.4 Portal-Modernisierung & Minecraft-Slogans (ERLEDIGT ✅)
- [x] Zufällige, rotierende Minecraft-artige Slogans im Portal-Header beim Laden und Klick
- [x] Vollständiger Captain's Log Viewer mit Markdown-Integration und akademischem Multi-Agenten-Disclaimer
- [x] Wiki-Verknüpfung und Aktualisierung aller Spielsysteme (Hex, 3 Renderstile, Labor, Krankenstation)

---

## Phase 10: Torraum 4×2, Walter im Kontrollraum, Autobattler & Auto-Resolve (0.36 – ERLEDIGT ✅)

### 10.1 Zweistöckiger Gateroom & Cheyenne Mountain Cutaway (ERLEDIGT ✅)
- [x] Torraum-Expansion auf 4×2 Raster (`w: 4, h: 2`, $260 \times 72$ px) auf Ebene 28 & 27 in der unteren linken Ecke
- [x] Naquadah-Ring mit 9 leuchtenden Chevrons, animiertem blauem Wassereffekt-Ereignishorizont (`Math.sin(now / 280)`)
- [x] Geneigte Stahlrampe mit Sicherheitsmarkierungen und 2 bewaffneten Air-Force-Wachposten (SF)
- [x] Klick auf Torraum öffnet sofort die Sternenkarte (`setTab('map')`) zur Toranwahl

### 10.2 Kontrollraum & Besprechungsraum (ERLEDIGT ✅)
- [x] Ebene 28 (Spalten 4–5): Kontrollraum mit Aussichtsfenster, Anwahl-Computer, 3 CRT-Monitoren und Chief Master Sergeant Walter Harriman
- [x] Klick auf Walter löst Funk-Zitat aus (*„Chevron 7 verriegelt! Wurmloch etabliert, Iris bleibt offen.“*) mit Torsound
- [x] Ebene 27 (Spalten 4–5): Besprechungsraum mit Konferenztisch (8 Plätze) und taktischem Wanddisplay
- [x] Ebene 28 (Spalten 6–7): MALP-Tiefensonde und Ausrüstungs-Depot

### 10.3 Taktik: Wache & Reaktionsfeuer (Guard Stance) (ERLEDIGT ✅)
- [x] Wache stellen bei verbleibenden AP via Taste `[O]` oder Button `[ 🎯 Wache & Reaktionsfeuer ]`
- [x] +15 % defensiver Ausweich-/Deckungsbonus gegen feindliche Angriffe in Wachstellung (`target.overwatch`)
- [x] Automatisches Entladen bei feindlicher Bewegung in Sichtlinie und Reichweite

### 10.4 In-Combat Autobattler & Missions-Schnellkampf (ERLEDIGT ✅)
- [x] In-Combat Autobattler: Umschaltbarer KI-Modus `[ 🤖 Auto-Kampf ]` im Action-Panel (`runAutoBattleTurn()`)
- [x] Auto-Resolve: Schnellkampf-Button im Briefing mit Erfolgs-Prognose (z. B. 78% Sieg) und Verletzungsrisiko
- [x] -25% Beute-/XP-Malus zur Belohnung des manuellen Spielens, Boss- und Storymissionen gesperrt

---

- [x] **Neuer Track: 🌌 Melancholic Ambient Phaser Remix**: 74 BPM D-Dorisch mit nativem `.phaser()` DSP-Filter, Supersaw-Pads, Cello-Subbass und einsamer Glocke.

### 5.5 Outro-Fanfare, Web MIDI, Boot-Screen & Wurmloch-Transit (v0.24 – ERLEDIGT ✅)
- [x] **Stargate Outro / Abspann-Thema (`theme_outro` & `theme_outro_ambient`)**: Joel Goldsmith / David Arnold Abspannmelodie (134 BPM, C-Moll/Dur) mit treibendem 16tel-Ostinato, Blechbläser-Fanfare und Pauken-Marsch; ertönt automatisch beim Missions-Debriefing (`showReport()`).
- [x] **Web MIDI API Hardware-Controller & Akai MPK Support (`midi-controller.js`)**: Standard-Presets für Akai MPK mini Plus (CC 70..77) und MPK mini mk2 (CC 1..8), 8 Drum-Pads (Notes 36..43), 25 Live-Keyboard-Tasten, dynamisches MIDI-Learn und Winamp-Dashboard.
- [x] **Cheyenne Mountain Terminal Boot-Screen (`#boot-screen`)**: Garantiert sofortige WebAudio-Aktivierung ab Frame 0 im Intro in allen modernen Browsern.
- [x] **3D Hyperspace-Wurmloch-Tunnelsequenz**: Dynamisch geschwungener 3D-ASCII-Subraumtunnel mit perspektivischen Ringen, Chrono-Partikeln und Rausch-Audio (`SFX.wormhole()`).
- [x] **Level-Editor Toolchain-Spezifikation (`LEVELEDITOR-SPEC.md`)**: Umfassende Spezifikation für 2:1 Isometrie-Voxel-Editor mit RLE-Kompression (< 1,44 MB Floppy-Budget).

---

## Phase 6: Künftige Ausbaustufen (GEPLANT / BACKLOG)

### 6.1 Mission- & Quest-basierte Song-Freischaltung (Jukebox-Progression) (0.37 – ERLEDIGT ✅)
- [x] Songs im SGC-AMP v2.80 / Winamp-Player werden erst freigeschaltet und in die Playlist aufgenommen, wenn das SG-Team sie zum ersten Mal bei einer Mission, einem Tor-Event oder Abschluss einer Quest entdeckt hat (`S.unlockedTracks`, `MUSIC_PROGRESS.unlockForPlanet`).
- [x] Sammlungs-Banner ("🎵 JUKEBOX-SAMMLUNG: X / Y FREIGESCHALTET") und Entdeckungs-Toast ("🎵 Neuer Soundtrack entdeckt!").
- [x] Codevault (20 Switch-Angel-Tracks `sa_*`) startet gesperrt (0/20) und wird dynamisch über Planeten-Erkundung und Missionssiege freigeschaltet.

### 6.2 Detaillierte Raum-Screens & Raum-spezifisches Klang-Ambiente (Hybrid Pixel ⇄ 3D-ASCII) (v0.45 – ERLEDIGT ✅)
- [x] Alle 28 Ebenen des Cheyenne Mountain Complex mit eigenem Tiefengradienten (`176 Hz` auf Ebene 1 → `52 Hz` + `42 Hz` Wurmloch-Subharmonik auf Ebene 28) und modularem WebAudio-Phaser-Ambiente in `game/room-ambience.js` (23,6 KB, Zero-Dependency, 9-Sprachen-i18n).
- [x] Nahtlose Hybrid-Ansicht (`PIXEL ⇄ 3D-ASCII` via `V`) mit exaktem `40×10` ASCII-Terminal-Rahmen und Live-Telemetrie-Badge in der Basis-Seitenleiste (`game/base.js`, `game/ui.js`).

### 6.3 Generative NASA-Grafik unter 1,44 MB Floppy-Budget (v0.45 – ERLEDIGT ✅)
- [x] Prozedurale NASA-Canvas-Shader & Planeten-Kulissenbibliothek (`game/planet-backdrops.js`, 21,0 KB, Zero-Dependency, 9-Sprachen-i18n, 20/20 Verifier-Checks) basierend auf den 8 gemeinfreien NASA-Archetypen aus `references/NASA-ASSETS.md` (`PIA20332`, `ISS042-E-134149`, `PIA18000`, `PIA21423`, `JWST-NIRCam`, `SMACS-0723`, `Galileo-SSI`, `PIA11688`).
- [x] Live-Vorschau-Canvas (`#planet-backdrop-cv`) mit Katalog-Badge und Pixel/ASCII-Parität (`40×12`) direkt in der Sternenkarten-Seitenleiste (`game/ui.js`).
- [x] **v0.45 SG-1-Kanon-Politur & Multi-Model-Dialog-Triage:** 12 bisher unbedeckte ikonische Episoden (`1-6` Foothold, `1-7` Thors Hammer, `1-8` Die Nox, `1-9` Singularity/Cassandra, `1-10` Hundert Tage, `2-8` Tollana, `2-9` Vorash, `3-9` Kheb, `5-7` Kallana-Supergate, `5-8` Dakara, `5-9` Camelot, `5-10` Proclarush Taonas) zweisprachig (DE+EN) in `content/scenes.js` ergänzt, Kanon-Korrekturen in `content/quests.js` (Nick Ballard, General Jacob Carter/Selmak, Ma'Tok-Stabwaffe, Amaunet/Sha're) und `game/quotes.js` auf 20 Funksprüche ausgebaut.

### 6.4 Charakterakten & Backstories (ERLEDIGT ✅)
- [x] Dossiers für die 15 benannten Kernfiguren mit ausführlicheren Biografien, individuellen Feldmerkmalen und persönlichen Quest-Hooks in Deutsch und Englisch (`game/art2.js`).
- [x] Kanon-Korrekturen: Jacob Carter/Selmak statt Richard Carter, Nick Ballard statt Melburn Jackson, Apophis getrennt von Ra; Legacy-Aktenname für bestehende Spielstände beibehalten.
- [x] Akten-UI verwendet Übersetzungsschlüssel und zeigt für die übrigen sieben Spielsprachen den vorhandenen englischen Fallback (`game/ui.js`).

### 6.5 Episodische Story- & Quest-Arcs 🟡
- [x] **v0.46 Questketten-Mechanik:** `requires`/`nextQuestId` in `game/engine.js` (Beispiel `q-tealc` → `q-ryac`); Konsistenz-Guards (POOL-CharId-Drift, toter Content, Ketten-Laufzeit) in `test-browser.js`; neuer Dossier-Hook `q-ronan` („Stimmen von Sateda") schließt die letzte Lücke unter den 15 benannten Figuren.
- [x] **v0.46 benchmark-gefüttert:** Questketten-Muster aus dem Suite-v2-M1-Kandidaten (Qwen4-35B-A3B MTP3, 19/20) übernommen – der Kandidat selbst wurde wegen CharId-Drift & Kanon-Kollisionen verworfen (Details: `references/BENCHMARK-LOG.md`).
- [x] **v0.50 Entscheidungen & Konsequenzen:** Quest-`decision`-Feld mit zwei Alternativen und sofortiger Wirkung (Ressourcen/Moral/Flags) für `q-onell`, `q-vala`, `q-tealc` (`resolveQuestDecision` + Quest-Panel-Buttons + ✔-Quittung + Log); Branching-Dialoge als Briefing-Flow (`content/dialogue-trees.js` + `showDialogueModal`), D1-Kandidat gemäß Cleanup-Liste gereinigt (Bridge-Regel, Conditions, CJK-/Kanon-Fixes).
- [x] **v0.50 Zweisprachigkeit:** alle 24 Quests mit `titleEn/introEn/goalEn/epilogueEn/failEn` + `qT`-UI-Helfer; Ketten-UI-Hinweis („→ nächste Quest: …"); 5 neue UI-Keys in allen neun Spielsprachen.

### 6.6 Taktische Level, Missionen & Items 🟡
- [x] **v0.46 Datenbasis:** Benchmark-Kandidat `planet-levels.js` (Suite v2) + No-Truncation-Rerun von Qwen4 MTP3 evaluiert – Integration nach Fit-Prüfung (taktisches Raster vs. visuelle Planeten-Dateien); Laufergebnisse in `references/BENCHMARK-LOG.md`.
- [x] **v0.51 Einsatzkarten:** P1-Kandidat (Qwen4 @0.5, 19/23) als `content/planet-levels.js` integriert — Fit-Prüfung bestanden (24×16-Template in `expandBattleMap` 64×48), Objective-/Hazard-Fixes (chulak/cimmeria), Karten-Konverter `levelToMapRows` + `MAPS.p1_*`-Wiring; Missionen **1-11** (Abydos-Fluss/desert), **2-13** (Cimmeria-Eis/nordic), **3-11** (Chulak-Außenposten/jungle) mit Gegnerkomposition & DE/EN-Belohnungstexten; BFS-Erreichbarkeits-Tests.
- [x] **v0.66 (N26) Handbau-Level:** `tilesFromSketch`-Konverter + 3 handgebaute 24×16-Levels (**solenne/vyra/delmak**) mit Section-System (Grotte/Gewölbe/Kasernen), Missionen 2-16/4-11 + 3-7-Upgrade; alle bestehen `validateLevel` + `validateConnectivity`.
- [ ] Missionsspezifische Ausrüstung/Belohnungen an Crafting, Inventar und Progression anbinden; Balance- und Browser-Regressionstests ergänzen. *(Offen — Backlog.)*

### 6.7 REXPaint (`.xp`) / CP437 Sprite-Importer & Mehrteilige Boss-Kämpfe 🟢
- Direktes Laden von `.xp`-ASCII-Dateien für detailliertere mehrfarbige Goa'uld-Mutterschiffe (Ha'tak) und Death Glider.
- Spezielle Voxel-Karten für Ha'tak-Brücken, Replikatoren-Mutterschiffe und MALP-/UAV-Drohnensteuerung im Feldeinsatz.

### 6.8 Modulare Standalone Audio-Engine (`SGC-Audio`) 🟡
- Kapselung der Audio-Engine (`game/sound.js`) in ein universell wiederverwendbares Modul für spätere Spiele und Demos.
- Geplante Kompatibilität:
  - Chiptune- und Trackerformate: Amiga ProTracker (`.mod`), Commodore 64 (`.sid`)
  - Streaming- & komprimierte Samples: `.ogg`, `.mp3`
  - ReBirth-338 Synthesizer-Rack & Live-Coding DSL

### 6.9 Gameloop-Qualitätspass (v0.47 „Chevron 10: Der Tag, der einfach endet" – ERLEDIGT ✅)
- [x] **„Tag beenden" blockiert nie mehr:** Die Abteilungs-Checkliste ist kein Tag-Ende-Gate mehr (offene/prioritäre Posten → Toast + 🗂-Badge; das Tagesmappen-Ritual bleibt über den 🗂-Knopf erreichbar).
- [x] **Combat-Self-Heal in `renderHeader`:** Hängendes `C.active` bei verstecktem Overlay hält den Tag-Ende-Knopf nicht mehr für immer disabled.
- [x] **Incident-Behandlung:** `resolveIncident` versteht `.action()` (SGC-Vorfälle) und `.effect()` (Medizin-Vorfälle); Medizinvorfälle toasten ihren Effekt-Text.
- [x] **Dauerhafte Rückmeldung:** Tages-Zusammenfassung landet im Log-Tab (vorher flüchtig); Bett-Zuweisung/Aufnahme/Entlassung quittieren per Toast.
- [x] 11 neue Regressionstests; `node test-browser.js` grün (519 Prüfungen, 0 Fehler).

### 6.10 Qwen4-Album „Local Dreams" & Winamp-Playlist-Skalierung (v0.48 – ERLEDIGT ✅)
- [x] **5 originale Strudel-Tracks** (`game/q4-album.js`): Album-Opener „Chevron 10 – Qwen4 im Berg" (sofort freigeschaltet) + Planeten-Songs Abydos/Chulak/Cimmeria/Kheb (Freischaltung per Planeten-Entdeckung über explizites `MUSIC_PROGRESS`-Mapping).
- [x] **Neuer Winamp-Tab** „🎼 Qwen4 Album" mit Unlock-Zähler (n/5).
- [x] **Playlist-Skalierung:** 220px-Festlimit → `min(48vh,430px)` + sichtbarer blauer Scrollbar + größeres/breiteres Chassis — „es gibt mehr Titel" ist jetzt auf den ersten Blick erkennbar.
- [x] 11 neue Regressionstests (Compilation aller Tracks, Unlock-Flow, Planeten-Mapping, Tab); `node test-browser.js` grün (531 Prüfungen, 0 Fehler).

### 6.11 User-Feedback-Backlog (Stand 23. Dez 2026, nach v0.53) 🟡
- [x] **Mod-Sample-Mischer & Mutieren-Integration (v0.54):** `game/mod-mixer.js` (5 Lanes, Gain/Mute, eigene Groove-Stile + Lost-Patrol-/Lotus-Hommages, Nutzer-.mod-Import), Strudel-Modal-Sektion + „MUTIEREN + MASHUP"-Button; Rechtebefund & Quellen in Captain's Log 055. **Rechtebefund (23.12.):** Die `wing_commander_*.mod` aus `G:\AgentHome\solo_wing_1990\audio\mod\` sind laut `SOLO-WING-BYOA-AND-LEGAL-FRAMEWORK.md` **Transkriptionen der Original-Musik aus Wing Commander 1 (Amiga)** — fremdes Werk, NICHT redistribution-fähig (Solo-Wing-MIT deckt nur Code & eigene Assets). Sample-Quellen für den Mischer daher nur: (a) eingebettete Original-Chiptune-MODs (`buildStargateChiptuneMod`), (b) neu komponierte Amiga-Style-Module als Code-Assets, (c) prozedurale Paula-Samples, (d) optional vom Nutzer geladene .mod via File-Dialog (keine Redistribution). Engine-Credit an Solo Wing 1990 bleibt bestehen.
- [x] **Onboarding/Tutorial-Erweiterung (v0.58):** geführte Anfängertour durch alle Systeme (Basis, Forschung, Kolonien, Quests, Dialogue).
- [ ] **Tagesende-Teaser:** Folge-Vorspann-Animation beim Tageswechsel + zufällige Serien-Events.
- [ ] **MedBay Drag&Drop + Ausrüstungsbildschirm:** Klassiker-Inspiration (XCOM & Co.), bewusst micromanagement-arm (Buttons bleiben).
- [ ] **Forschungsoverhaul + kanonisches Basispersonal:** Räume mit Skills besetzen (Wissenschaftler/Verteidiger aus SG-1-Kanon), Forschungs-Zweige schärfen.
- [ ] **Referenz-Recherche für Blender:** gute Referenzbilder zu Folgen/Objekten/Planeten sammeln und danach Mesh-Nachbauten.
- [x] **Progressions-Pass (v0.55):** Karte startet fast leer (SGC+Chulak), keine Auto-Discovery beim Chaptersprung, Entdeckung via Missionssieg oder kostenpflichtiger MALP-Sondierung (⛏40/⚙20); Baupläne erst nach Forschung/Missionssieg in Craft- & Equip-Dropdowns (`isRecipeOpen`-Gates); Start-Inventar nur P90/Sidearm.
- [ ] **i18n-Politur (Restliste aus v0.57):** transiente Toast-/Confirm-Texte, departments-/Strudel-Fließtext und Tutorial-Prosa in 9 Sprachen führen; sichtbare Chrome ist seit v0.57 vollständig.
- [ ] **Single-Window-Modus (Idee):** Fenster-um-Fenster-Öffnungen abbauen und deren UI-/Info-Inhalte ins Main-Fenster integrieren; Start im einen Fenster statt externem Fenster.

- [x] **Nacht-Pass N1–N6 (24. Dez, lokale Commits ohne Release):** Klick-Zuverlässigkeit (#go nie disabled, Report-Fenster ohne End-Turn), End-Turn-Sequenz + Rationen-Balance, Rekruten SG-2..5 (Kanon+Pool), Raum-Skills + Upgrades + Start-Blackout-Fix, Sprach-Panel mit Coverage-Badges + Engine-i18n, Raumszenen (VN-Stil) + Zufalls-Events.
- [x] **Outpost P1 Vertikal-Slice (fertig: game/outpost.js + Modal)** nach references/BASE-BUILDING-VISION.md (Grid-Bau, Ressourcen-Loop, Defense-Slice).
- [ ] **N6-Texte in ES/FR/ZH/JA/RU/PT/AR nachziehen** (Szenen/Events; UI-Rahmen sind bereits 9-sprachig).
- [x] **N14 v0.61 „Chevron 15" (24. Dez):** 📊 Dienstbericht (awardXp/xpLog, Ränge, Medaillen, 9 Sprachen), Tag-Ende-Button zurück im Report, Boxel-Flotte (Ha'tak/Glider/Al'kesh/F-302/BC-304) via Blender-MCP + `GL3D.renderHangar` + Hangar-3D-Modal, Promo-/Hangar-/Lineup-Renders für README & Portal, Blender-Nutzer-Bibliothek (`G:/AgentHome/blender-scenes/`). Tests 1145 → 1167.
- [x] **N7 Voxel-Polish via Blender-MCP** — Flotte erledigt (N14); verbleiben: Basis-/Kolonie-Voxel-Detail.
- [ ] **Emoji→Art-Coverage-Pass:** drawRoomIcon/Colony-Icons konsequent statt Emoji-Platzhaltern.
- [x] **N14 Slice4 v0.61 (24. Dez):** 14 Boxel-Props-Kits (Palme/Fels/Urne/Brazier/Dschungelbaum/Eis/Kristall/Säule/Fass/Jumper/Zelt…) + `pushPyramidLandingPad3D` + Biom-Dispatcher, verdrahtet in die Kampagnen-Maps; Blender-Szene „Pyramiden-Landeplattform" mit stehender F-302 (Render + Blend in der Nutzer-Bibliothek). Tests 1167 → 1181.
- [x] **N14 Slice5 v0.61 (24. Dez):** VN-Bühne (Kulissen-Canvas + Pixel-Portraits + Namenskarte) für Raum-Szenen/VN-Arcs/NPC-Chat; `TECH_LORE` (13 Zweige, Carter/Siler/McKay/Fraiser, de+en, Lexicon-recherchiert) + 📄 Tech-Dossier-Dokument-Modal; Xenonauts-Erwähnungen aus UI/Doku entfernt (Regressionstest); Schiffspalette nach Referenz-Bildern korrigiert (`SHIP_COLOR_FIX`). Tests 1181 → 1190.
- [ ] **Loop-Pass:** Wochendossier, sichtbare Bedrohungseskalation, Beute-Aufschlüsselung im Bericht (ROADMAP 6.6-Rest).
- [x] **N14 Slice6 v0.61 (24. Dez):** 🎬 Cine-Direktor: Gate-Einzug mit Planeten-Satz + Funk-Spruch + Bullet-Time-Kamerapunch (First Blood/Down/Sieg/Extraktion: Zoom-Punch, Letterbox, Funk-Zitat); Luftkampf-Slow-Mo (0.35×) + Letterbox nach Kills; 🔭 Beobachtungs-Szene am Hang (Recon-Vignette; Wahl Beobachten → +10 % Treffer bzw. Sofortangriff) für Flag-Missionen (2-1/3-1/4-1); 🗂 Kommandeur-Entscheidungen (`content/briefing-decisions.js`, 8 Intermezzi mit Ressourcen-/Moral-Wirkung, Hook an Tagesschluss). Tests 1190 → 1201.
- [ ] **v0.61 Todo (nach S6, priorisiert):** (1) Emoji→Art-Coverage-Pass (Räume/Kolonie/Ressourcen/Outposts mit `drawRoomIcon`/Canvas-Sprites); (2) Loop-Pass: Wochendossier + Bedrohungseskalation + Beute-Breakdown; (3) Schiffs-Formverifikation gegen die Referenz-Bilder + weitere Blender-Assets; (4) Outpost P2–P4 (Wirtschaftsketten, Verteidigungswellen); (5) Recon-Vignetten & Kommandeur-Entscheidungen ausbauen (neue Szenentypen, Quest-Ketten via `flag`); (6) VN-Stage-Räume ausbauen (Gateroom/Mediathek, NPC-Porträts); (7) Cine-Direktor: Slow-Mo auf taktische Krits + Episode-Cold-Open-Karten.
- [x] **N15 v0.61 Release-Pass (25. Dez):** Qualitäts-Reparatur nach fehlgeschlagenem Groß-Modell-Editier-Versuch (room-scenes/briefing-decisions/quotes aus HEAD `63194b5` wiederhergestellt — Gate war temporär defekt, jetzt wieder grün); Portal-/Hub-Branding von 0.40/0.42/0.44 auf **0.61 „Chevron 15"** in 9 Sprachen + 5 neue Splash-Slogans + DE/EN-Engine-Text auf Vierfach-Engine; +6 Funksprüche (26 total) & +2 Kommandeur-Entscheidungen (10 total), 3 Briefing-Intros politur; 4 Regressionstests. Test-Gate **1205/0**; Release-ZIP `SGC-Command-0.61.zip` + Tag `v0.61`. **Hinweis:** Raum-Szenen-Texte bleiben unangetastet (Test fixiert 3 Zeilen/Raum + `content-i18n.js`-Übersetzungen je ID — Narrativ-Pass dort erst mit Test-Anpassung + 7-Sprachen-Update).
- [x] **N16 v0.62-dev Balancing-Pass (25. Dez):** `tools/playtest.js` — Headless-Kampagnen-Simulation (40 Tage × 6 Seeds × 3 Schwierigkeiten, seeded RNG, Auto-Resolve + Sonden + Nachrüstung + Research-Queue + `dump`-Modus für Missions-Prognosen). Befunde & Fixes: Schnellkampf-Prognose war difficulties-blind (easy==hard!) → `diff()` fließt jetzt in squad/enemyPower, mildere Kurve `ratio/(ratio+0.8)`, sanftere Verwundungs-Strafe (Floor 0.35); Integrität-Ökonomie: taktische Niederlage -5/-10/-15 (statt flat -10), Sieg +2 (taktisch & Schnellkampf), +1/Tag Regeneration (Check vor Regen, damit 0 weiterhin verliert), Orbit-Angriffe Floor 0 + Schwierigkeits-Skalierung; easy-Multiplied entspannt (0.65/0.65/0.6/1.25); Kapitel-0-Tuning (1-3: 12→9, 1-4: 8→6, 1-5: 12+2+1→8+1+1, 1-9/1-10/1-11 reduziert). **Sim-Ergebnis:** easy 76% Sieg/Kap.3/Integrität 83 · normal 42%/Kap.1/50 · hard 35%/Kap.1/36 — Prognose == Realität (kalibriert), keine Hungertage/Tode/Stillstands-Probleme. +5 Regressionstests (1205 → **1210/0**).
- [x] **N16 Slice-B v0.62-dev (25. Dez):** **Planeten-Reiseebene** (`game/journey.js`, 406 Zeilen): Canvas-Zwischenkarte pro Biom (10 Biome: Wüste/Dschungel/Nord/Mystik/Antik/Stadt/Asgard/Berg/Chulak/Tempel — prozedurale Deko: Dünen/Kronendach/Eisrisse/Sterne/Blöcke/Ruinen/Nebel), Gate→Ziel-Marsch mit Terrain-Tempo (Dschungel 0.55× & encounter-reich 0.45 = „lange Märsche durch Wälder“), **Wetter-System** (Sandsturm/Regen/Blizzard/Nebel/Staub — Overlay-Partikel + `S.journeyWeather` geht als Kampfuntermodifier in den Einsatz über: Sturm −5 Treffer & −8 Gegner-Treffer auf Spieler, Regen −3, Nebel +5 Spieler; Verbrauch mit dem Einsatz wie `reconIntel`), **Random Encounters** (Hinterhalt → Gefecht oder 60%-Deckung; 4 Entscheidungs-Events: Antik-Täfelchen/Verwundeter/50-50-Notsignal/Falle — mit RP/Ressourcen/Moral/HP-Wirkung), Ankunft → bestehender Missionsflow. Verdrahtet: `launchMission(...,skipJourney)` + `journey:true` für 2-1/3-1/4-1 (einmalig pro Mission via `S.journeyDone`, alt-Save-kompatibel). Texte via `ctext`/JT mit DE/EN inline (7-Sprachen-Backfill offen wie N6-Texte). +13 Tests (1210 → **1224/0**); S6-Recon-Test auf Journey-Flow adapted; N15-Orbit-Test entflakt (id-basiert statt Leer-Array — Spawn ist by design).
- [x] **N16 Slice-C v0.62-dev (25. Dez):** **Planeten-GfxLock** — `PLANET_PROFILES` trägt `gfxLock` + de/en-`gfxLockReason` (Nox → `ascii`: „Nox-Tarnung stört das Photonen-Raster“; P3X-478/P4X-639 → `webgl3d`: antike Marker/Zeitschleifen-Interferenz). `activateMission` erzwingt den Modus (Toast mit Begründung), `setGfxMode(mode,force)`+`cycleGfxMode` sperren manuelles Wechseln (V-Taste/Menü → 🔒-Toast), `combatEnd` ruft `releaseGfxLock()` → vorheriger Modus kehrt zurück; HUD-Badge 🔒 im Basis-Footer. Mission-Level-Override `mission.gfxLock` möglich. Gfx-Persistenz lief bereits über `save()`. +8 Tests (1224 → **1232/0**).
- [x] **N17 v0.62-dev Polishing-Pass (25. Dez):** „Shader“ & Atmosphäre über alle Ebenen — `gl3d.js`: Screen-Space-Vignette + Sättigungs-Grading im Fragment-Shader (`uRes`-Uniform, obendrauf auf das bestehende Fog/Rim/Scanline-Set); `iso.js`: `drawCombatAtmosphere()` = weiche Vignette (gecachte Gradienten) + **Journey-Wetter-Partikel** (Sandsturm/Regen/Blizzard/Nebel — deterministisches Driften, keine Per-Frame-Allokation) in allen drei Kampf-Renderern (Pixel/ASCII/2D-TopDown): Das Wetter der Reise „lebt“ jetzt auch auf dem Schlachtfeld; **CRT-Overlay** für den ASCII-3D-Modus (`#crt-overlay` + `body.gfx-ascii`-Klasse, Scanlines + weiches Flackern; `setGfxMode` schaltet headless-sicher); Journey-Karten-Finesse: Marching-Ants-Pfad (`lineDashOffset`), zeitbasierter Beacon-Puls, Team-Token-Bobbing, Vignette + Terminal-Scanlines. +7 Tests (1232 → **1239/0**).
- [x] **N18 v0.62-dev (25. Dez):** **Instant-Start & Abspann & MALP-Polish** — Root-`index.html` ist jetzt ein reiner Redirector direkt ins Spiel (Portal-Sandwich Geschichte; **Ein-Klick-Vollbild** am Boot-Screen), altes Portal → `portal.html` (Doku/Bonus), `hub.html` → Redirector; Im-Spiel-Untermenü: **📚 Doku-Modal** (bettet `portal.html` als iframe ein) + **🎬 Abspann**; `game/credits.js`: Solo-Wing-artiger Scroll-Crawl — alle Modell-Schichten (Gemini 4 Argon, Claude Opus 5.5, Gemini 3.8 Flash, Qwen 3.8/3.5/Commander, Qwen4), Uni-Osnabrück-Forschungsrahmen, Solo Wing 1990 (MIT)-Hommage, Wing-Commander/X-COM/SG-1-Inspiration, NASA/Blender/Strudel-Credits, AGPL-Lizenz, „SG-1 verliert nie“; Sieger-Screen bekommt Abspann-Button. **MALP-1-Sprite** (`drawMalpSprite`: 6-Rad-Rover mit Kamera-Mast, rotierender Schüssel, Blinklicht, Scan-Puls) in Top-Down- + Pixel-Renderer verdrahtet (MALP war dort unsichtbar — Roster-Lookup-Fehlbranch). **2 neue Planeten-Tracks:** `planet_langara` (Naquadria Glasswork, E-Phrygisch, 4 Stages) + `planet_hebridan` (Serrakin Tech-Ambient, A-Mollisch, 4 Stages); Missionen 2-10/4-9 laufen auf eigenen Themes; Top-Down-`PAL` für ALLE Biome ergänzt (mystic/nordic/tollan/ancient/volcanic/langara/hebridan — kein Desert-Fallback mehr) + `_ISO_PAL` Langara/Hebridan. Test-Migration: Portal-Tests zeigen auf `portal.html`, Theme-Zählung 8→10, 9-Sprachen-Selektor-Test aufs Spielmenü, `shoot-ui.sh` schießt portal.html. +15 Tests (1239 → **1254/0**).
- [x] **N19 v0.62-dev Slice 1 (25. Dez):** **Minispiel „Chevron-Dialing"** (`game/dialing.js`): 5-Symbol-Adresse einprägen & über 9 Chevrons wählen — Serien-Belohnung (bis +20 RP/+2 Tech pro Sieg), Dial-Meister-Abzeichen ab Serie 5, ESC-Menü-Button, de/en-Keys, headless-Test-Hooks. **Content (Web-Recherche-Hommages):** +2 Journey-Events (Zeit-Echo à la „Window of Opportunity" & Frühstücksswap à la „Fragile Balance"), +2 Kommandeur-Entscheidungen (Präventivschlag-Dranger à la „Urgo", Laborleck à la „Babel"). **GFX-Fade** beim Moduswechsel (`#gfx-fade` + CSS-Transition + Hook in `setGfxMode`). Room-Icon-Coverage verifiziert (art2-Selftest deckt alle 11 Raumtypen ab). +13 Tests (1254 → **1267/0**).
- [x] **N19 v0.62-dev Slice 2 (25. Dez):** **Minispiel „Antikes Glyphen-Decoder"** (`game/decoder.js`): 3 Runden — Glyph lesen & Bedeutung zuordnen (8 Glyphen-Paare de/en: Energie/Zeit/Krieg/Wissen/Grenze/Antik-Netz/Brücke/Sternenkarte), +4 RP pro Treffer, Serie-Bonus (+6 RP/+3 Tech), ESC-Menü-Button „⌬ Antikes Glyphen-Decoder", de/en-Keys, headless-Test-Hooks. +9 Tests (1267 → **1276/0**).
- [x] **N19 v0.62-dev Slice 3 (25. Dez):** **Top-Down-Planeten-Deko** — `drawTileFlat` malt biome-spezifische, deterministische Kachel-Markierungen (Wüsten-Dünen, Baumgruppen, Eisrisse, Vulkan-Ember, Runen-Leuchten je `C.theme` via `hash(x,y)`) — mehr „eigener Style" pro Planet ohne neue Assets. +2 Tests (1276 → **1278/0**).
- [x] **N19 v0.62-dev Slice 4 (25. Dez):** **Journey-Texte-Backfill (Roadmap-Item ✔)** — 16 IDs (`journey.title/begin/arrived/amb.info` + `je.echo.*` + `je.swap.*`) in `CONTENT_I18N` für ES/FR/ZH/JA/RU/PT/AR via `ctext`-Layer (`content/content-i18n.js`), Verhaltenstests für ES/JA/AR. +4 Tests (1278 → **1282/0**).
- [x] **N19 v0.62-dev Slice 5 (25. Dez):** **Minispiel-Chrome-i18n** — neues `game/i18n-n19.js`: 15 Keys (Dialing+Decoder+Menü) × ES/FR/PT/ZH/JA/RU/AR (FR-Apostroph-Escapes), Test-Verdrahtung, FR-Verhaltens-Test. +11 Tests (1282 → **1293/0**).
- [x] **N20 v0.62-dev Slice A (25. Dez):** **Planet-Expansion:** 2 neue Planeten — **Vesta Prime (P6X-221, Aschewelt)** & **Pelagos (P7X-410, Archipel)** mit Sternenkarten-Einträgen, Profilen, **2 handgebauten 24×16-Taktik-Levels** (Geothermie-Anlage mit Strahlungs-/Quick-Sand-Hazards; Riff-Wrack mit Flachwasser-Kanälen), **2 neuen Missionen** (2-14 „Aschestille", 3-12 „Gezeiten aus Salz"), **2 neuen Journey-Biomen** (ash/ocean mit ember/waves-Deko + ashfall/squall-Wetter inkl. Kampfunter-Modifier), **2 neuen 4-Stage-Strudel-Tracks** (planet_vesta „Ashfall Canticle" d-phrygisch 104 BPM, planet_pelagos „Tides of Salt" a-dorisch 92 BPM — STRUDEL.compile-verifiziert, 48 Arrangements), BIOME_TO_THEME + Playlist-Mapping. **Bugfix:** PLANET_PROFILES-Duplikate (kheb/langara, last-wins-Überschreibungen) + verwaistes Komma bereinigt. +14 Tests (1293 → **1307/0**).
- [x] **N20 v0.62-dev Slice B+C (25. Dez):** **Gebäude-Expansion:** Kolonie `obelisk` (+3 Tech/Tag, +10 Def) & `zat_battery` (+25 Def), Off-World `aegis` & `obs_tower` (etablierte Render-Typen, generische Menüs). **Journey-Expansion:** Quest-Ketten via `flags` (flag-gater Event-Pool via `req`), **GfxLock-Pipeline** (`gfxLock`-Choice → `gfxLockHint` → `applyGfxHintN20` verriegelt den Einsatz-Feed — Vorrang vor dem Planetenprofil), +2 Events (je-beacon, je-echo2), Test-Hooks, Export-Dedupe. +14 Tests (1307 → **1321/0**).
- [x] **N20 v0.62-dev Slice D+E (25. Dez):** **Emoji→Art (Build-Menüs):** neues `game/icons.js` — 16 handgezeichnete 16×16-Pixel-Icons (Gate/Mine/Obelisk/Zat-Batterie/Turret/Aegis/Obsidian-Wachturm…) als Data-URL-Images; Kolonie- & Off-World-Menü auf `iconImg()` umgestellt (Emoji-Fallback). **WebGL-Shader-Polish:** Rim-Light-Puls + Naquadah-Emissions-Schimmer (smoothstep auf hellen Vertices) im `gl3d.js`-Fragment-Shader — uTime-basiert, keine neuen Uniforms. +15 Tests (1321 → **1336/0**).
- [x] **N21 v0.63-dev Slice 1 (25. Dez):** **Level-Revolution — Section-System:** Innenräume & Höhlen als Level-Abschnitte! Levels definieren `sections` (deterministische 24×16-Builder) + `doors`; Link-Kacheln (14=Tür ▣, 15=Höhle ◉, 16=Ring ⊛) lösen per **Transporter-Beam-FX** (`#transporter-fx` + `playTransporterFx`) den Abschnitts-Wechsel aus — mit **Atmosphäre** (Tint + Partikel Staub/Funk/Glut/Dampf in `drawCombatAtmosphere`), **eigener Musik** (`MP.playTrackKey`) und **Section-Gegnern** (Spawn/Despawn, Positions-Rückkehr). Inhalt: **Mission 5-11 „An Board"** (Apophis' Flaggschiff: Ha'tak-Map + Korridor- & Brücken-Section mit Not-Ringtransporter), **Vesta-Lavacröhle + Geothermie-Kontrollraum**, **Pelagos-Wrack-Inneres**. **Terrain-Überarbeitung Top-Down:** 2.5D-Extrusion (Wände/Deckung als Prismen via `drawHexPrism3D`), Per-Tile-Jitter, Wasser-Glanz, Bodenkörnung, Link-Glyphen; **3D:** Link-Kachel-Visuals (Tür/Höhlen-Ring-Puls). **Bugfixes:** MAPS-Attach für vesta/pelagos (Missionen 2-14/3-12 fielen auf `MAPS.desert` zurück!), Section-Außenraum als Wände (Gegner-Leere), gl3d-Else-If-Kette. **2 neue Tracks:** „Ha'tak · Boarding Actions" (120 BPM) & „Vesta · Lavacröhle" (76 BPM), je 4 Stages — STRUDEL.compile-verifiziert (56 Arrangements). +26 Tests (1349 → **1375/0**).
- [x] **N21 v0.63-dev Slice 2 (25. Dez):** **Lücken-Schluss:** Iso/Pixel-Geometrie für Link-Kacheln (`getVoxelInfo`: Höhlen-Eingang gesenkt baseZ 0.42, Tür-Schwelle/Ring-Podest erhöht) + **HUD-Section-Badge** (🌀 Sections-Name + „▣/◉/⊛ = Transporter zurück" in `drawIsoHudOverlay`). +2 Tests (1375 → **1377/0**).
- [x] **N22 v0.63-dev (25. Dez):** **Spielspaß- & Polish-Pass:** (A) **Sound-Qualität** — SFX.click/build/victory/defeat als weiche Triangle/Sine-Timbres, **SFX.roomMotif** (iMuse-style Departments-Motive), Raum-Klick verdrahtet; Boot-Härtung (Doppel-Navigation → nur noch noscript). (B) **Barracks-Intro für Torverteidigung** — `playBarracksIntro` (Nachthimmel, Cheyenne-Silhouette, Marsch aus den Barracks, Letterbox, Scanlines, Skip) + Gate-Kino-Polish (cinema-Letterbox/Vignette) + **Situations-Musik iMuse-style**: Defense → „Bastion · Defense Protocol", Replikator-Missionen → „Abyss · Replicator Swarm" (2 neue 4-Stage-Tracks, STRUDEL.compile-verifiziert — 64 Arrangements). (C) **Terrain-Naturalismus** — Iso-Flecktarn (Dreifarb-Tönung), feinere Höhenstaffelung (7/5 Stufen — natürlichere Schrägen, ash 포함), Top-Down-Flecktarn-Patches, **ash/ocean Landschaftsgenerierung** (Glutriffe/Obsidiannadeln, Riffe/Lagunen). (D) **Level-Konnektivität** — `validateConnectivity()` (BFS: Level vom Spawn→Objectives, Sections zwischen Link-Kacheln, MAPS-Pockets ≥90%); **Fixes**: Vesta-Kontrollraum (isolierte Konsolen), MAPS.sgc (Door (7,10) — 75 Pockets → 0), Gate↔Spawn-Kanten-Test (1-3/1-1). (E) **Missions-Vielfalt** — 5 Serien-Hommage-Missionen: 1-12 „Babel-Labor", 2-15 „Kein Ende in Sicht" (P4X-639 Zeitschleifen-Defense), 3-13 „Omas Garten" (Kheb Peaceful-Contact), 4-10 „Nemesis-Schwarm" (Replikatoren), 5-12 „Urgos Vermächtnis"; **Fixes**: PLANETS.urg + PROFIL.urg (Test fing fehlenden Eintrag), urg/p3x584-Duplikate bereinigt. Engine-Selbstreparatur nach Kapitel-Anchor-Vertauschung (2-14 korrupt → wiederhergestellt). +115 Tests (1377 → **1492/0**).
- [x] **N23 v0.63-dev (25. Dez):** **Qualitäts-Pass (Feedback-Runde):** (1) **Missionsstart zurück auf die alte Gate-Animation** (Barracks-Marsch war „meh" — bleibt als Story-Moment-Animation in art.js; Cinema-Letterbox nicht mehr aufgeschaltet); Defense bekommt dezente Abwechslung via `GR.sub='· ENTSATZ ·'`-Statuszeile. (2) **Walker = echte Charaktere**: `drawSoldier` defensiv gegen fehlende Roster-Einträge (Crash-Fix — „bei 2 Mitspielern keine Chars"), **Panzer-Weste je Rüstungsstufe + Namensschild**, Klassenhimmel/P90 waren schon da. (3) **Echte Slope-Geometrie**: `drawIsoSlopeN23` — Rampen-Quads von der eigenen Oberkante zur tieferen Nachbarkante (7 Natur-Themes, Brücken-Zufahrten). (4) **Sound fetter**: `SFX.tone` Sub-Layer (Sine eine Oktave tiefer) → mehr Druck; Click mit Noise-Tick; **8-Bit-Politur**: Snare-Sample mit One-Pole-Tiefpass (weniger „Störgeräusch"), Chiptune-Rewrite NES-style (saw→square, sine→triangle statt alles→square). (5) **Minispiel-Stings**: `chevronTick` (Tonhöhe steigt mit Serie), `glyphChime`, `dialBad` — in Dialing & Decoder verdrahtet. +9 Tests (1492 → **1500/0**).
- [x] **N24 v0.64-dev (25. Dez):** **Cutscene- & Musik-Erweiterung (Feedback-Runde 2):** **Korridor-Run-Cutscene** (`playCorridorRunIntro`): Basenverteidigung (1-6/2-3) → **Cheyenne Mountain** — das Team kommt aus Ebenen-Türen (EBENE 28-…), rennt durch Gänge/Tunnel mit Parallax-Türen, Rohren & Lampen zum Gate-Ring; Boarding/Staationen (5-11, hatak/asgard/flag) → **Ha'tak-Umgebung** (Gold-Leisten, cyan Leitungen, Brücken-Tür). Alter Stil: Statusleiste mit %, Skip-Hinweis (Klick/Space/ESC), echte `drawSoldier`-Sprites (Klasse/Weste/Name/Lauf-Animation). Alle anderen Missionen bleiben in der bewährten alten Gate-Animation. **Showcase-Track `sgc_anthem · The Works`** (4 Stages: Cheyenne-Prelude 88 → Marsch der SG-1 104 → Ereignishorizont 118 → Stargate-Finale 126) — voller Feature-Wortschatz: chord/swpad/ctvox-Pads, acidenv-Bass, rev-Echo, fast-Rates, pan/delay/room, Sample-Kits bd:0-5/sd:0-6/hh/oh/cp/rim/lt/tr909/mc303 — offline-compile-verifiziert (**68 Arrangements**) + Basis-Playlist. **Barracks-Intro-Sprite-Upgrade**: Farb-Blöcke → `drawSoldier`-Charaktere. **Strudel-Recherche**: Repo moved to Codeberg (AGPL, dough-samples) + Engine-Analyse (StrudelVoice-Kette: lpf/rlpf/acidenv/fast/slow/pan/room/slide/trans). +8 Tests (1500 → **1508/0**).
- [x] **N26 v0.66-dev (25. Dez):** **Level-Expansion „Zwei neue Welten, eine Zitadelle":** 2 neue Planeten/Biome — **Solenne (Polarlichtwelt `aurora`)** & **Vyra (Kristallwelt `crystal`)** — mit Sternenkarten-Einträgen, Profilen (Vyra = Replikatoren), Journey-Deko (Lichtvorhänge+Eisfunken / Kristallnadeln+Funk), Wetter-Modifiern (aurorawind/shardfall); **3 handgebaute 24×16-Levels** (`tilesFromSketch`-Konverter) mit Sections — Eispalast-Grotte, Kristall-Gewölbe, Delmak-Zitadellen-Kasernen; Missionen **2-16** & **4-11** (beide Journey) + **3-7-Upgrade** auf handgebaute Delmak-Festung; 2 neue 4-Stage-Tracks (`planet_solenne` F-Dur 96 BPM, `planet_vyra` e-Moll 90 BPM — **76 Arrangements** compile-verifiziert); Iso/3D-Paletten, SkyMap, Biome-Partikel, Landschaftsgenerierung, Backdrops, Cine-Zeilen; `validateLevel`-Whitelist erweitert. +60 Tests (1505 → **1565/0**).
- [x] **N27 v0.67-dev (25. Dez):** **„Chevron 16: Wachwechsel & Kriegsmärsche":** (1) **Sequenz-Fix** — Journey-Missionen spielen das Gate VOR der Reise (Dialing→Wurmloch→Landung→Zwischenkarte→Gefecht), `skipGate`-Flag mit Recon-Leak-Close; (2) **Basis-Wuselfaktor** — 8 unbenannte Garnison-Soldaten in `drawBasePeople` (Pixel- + 3D-Pfad), Roster auf 45 (Seeds 100–129); (3) **Fraktionsvielfalt** — Unas/Kull-Krieger/Replikatoren-Block (Stats, Gesichter, Körper-Details, Moral/Schock), Mission 3-14 „Die Wilden von P3X-888", Tartarus/Nemesis/Kristallgewölbe mit neuen Typen, P3X-888 → Fraktion `unas`; (4) **Strudel-Learnings native** — `trem()` (Tremolo-LFO), `euclid(k,n)` (`_euclidMask`, Bresenham), `gtk` Goa-Trance-Kick (Pitch-Sweep+Click, Learning aus `goabd`); Tracks `sgc_kull_march` + `sgc_unas_rites` (je 4 Stages, **84 Arrangements**), Situations-Hooks, Playlist-Pools; (5) **Release-Ritual** — Branding-Bump 0.67 „Chevron 16" in 9 Sprachen via neuem `tools/bump-brand.js`, ZIP+SHA+Tag+GitHub-Release mit reichen Notes. +34 Tests (1596 → **1630/0**).
- [x] **N26.2 v0.66-dev (25. Dez):** **Feinschliff-Pass (Quality/Audit):** Palette-Lücken der N18/N20-Biome geschlossen — `_ISO_PAL.ash/.ocean/.temple` + Top-Down-`PAL` für ash/ocean/aurora/crystal/temple (Vesta/Pelagos liefen bisher mit Desert-Fallback); **Journey-Wetter-Partikel** ashfall/squall/aurorawind/shardfall in `drawCombatAtmosphere`; 3D-SkyMap ash/ocean/langara/hebridan/temple + Ash-Ember-Partikel + Langara-Sand-Motes; `slopeThemesN23` + aurora; Cine-Zeilen ash/ocean/langara/hebridan; Audit: Wetter-Verbrauch (kein Leak), keine weitere Terrain-Palette in gl3d. +31 Tests (1565 → **1596/0**).
- [x] **N20 v0.62-dev Slice F (25. Dez):** **Outpost P2–P4 komplett** (Vision: `references/BASE-BUILDING-VISION.md`): **P2** Power-Bilanz (Reaktor +8 Versorgung, Verbrauch je Typ, Brownout → Produktion halbiert + Log), Rationen (food−pops, Verhungern → −1 Siedler), Populations-Wachstum (Kaserne + Nahrungsüberschuss, Cap 12), Labor-Abhängigkeit (4 Erz → 4 RP; ohne Erz ruht die Forschung), Skill-Bonus (Team ≥3: +1 RP/Labor); **P3** Bedrohung (+1/3 Tage) + Wellen-Events (Tag 5/10/…: Def vs. Wellen-Stärke; Sieg = +15 Erz-Beute, Niederlage = Struktur zerstört + Siedler verloren) + `defenseMap()` (Layout → Taktik-Map: Gebäude='H'-Deckung, Pad='G'); **P4** `campaignBridge()`/`applyCampaignBonus()` (Passiv-Boni in die Kampagne, am opTick verdrahtet) + UI (dynamische Bau-Liste, neue Typ-Farben, 👥/⚠-Header). Alter P1-Test adaptiert (Reaktor statt Brownout). +9 Tests (1336 → **1345/0**).
- [x] **N20 v0.62-dev Slice G+H (25. Dez):** **Raum-Narrativ-Inkrement:** 4. Zeile für lab/medbay/gate (`rs.*.4` — Carter/Fraiser/Hammond-Charakterzeilen) + 7-Sprachen-Backfill via `CONTENT_I18N` (21 Strings); Tests adaptiert (Fortschritt 1/4 · 2/4; Wissenschaftler-Szenen bleiben bei 3 Zeilen). **Minispiel-Notes i18n:** `dial.win/fail/meister_note` + `dec.win/fail_note` × 7 Sprachen (35 Strings) in `i18n-n19.js`. +4 Tests (1345 → **1349/0**).
- [x] **N20 v0.62-release (25. Dez):** **v0.62 ausgeliefert:** Version-Bump (Portal-Branding in 9 Sprachen + Cache-Buster `?v=0.62`), Portal-Branding-Test adaptiert, **`CHANGELOG.md`** neu, reproduzierbarer Build via **`tools/build-zip.py`** (Aussuss: Screenshots/references-PNG/blender+sources/midi/personas) → `release/SGC-Command-0.62.zip` (**1.234 MB — Floppy-Budget OK**, 184 Einträge) + `.sha256` (`19d7828c…`), Tag `v0.62`. Tests: **1349/0**.
- [ ] **v0.62 Todo (nach N16 Slice-C):** (1) Multi-Rendering-Polish (Fade-Transition bei Moduswechsel, Modus-Anzeige im Kampf-HUD); (2) Journey-Texte in ES/FR/ZH/JA/RU/PT/AR nachziehen (ctext-Backfill); (3) Journey auf weitere Missionen/Planeten ausweiten (Quest-Ketten via `flag`); (4) GfxLock-Ausbau (weitere Planeten, Special-Quest-Events mit Lock-Wechsel intra-Mission); (5) Emoji→Art-Coverage & Loop-Pass (Wochendossier/Bedrohungseskalation/Beute-Breakdown) aus der v0.61-Todo bleiben offen.
---

## Version Release Plan

| Version | Fokus | Status |
|---------|-------|--------|
| v0.29 | Studien-Revision (EN), Lizenz-Audit | 25. Okt 2026 ✅ |
| v0.30 | i18n Fundament DE/EN, Tag-Loop Fix | 25. Okt 2026 ✅ |
| v0.31 | Hex-Grid Taktik & Roland TR-808 Engine | 25. Okt 2026 ✅ |
| v0.32 | SGC Krisen-System & Level Editor | 25. Okt 2026 ✅ |
| v0.33 | Krankenstation Ebene 21 & Fraiser Recovery | 25. Okt 2026 ✅ |
| v0.34 | Ebene 19 Forschungs-Labor & Tech-Tree Modal | 25. Okt 2026 ✅ |
| v0.35 | Multi-Slot Saves, Cookie-Clicker I/O, Splash Slogans | 26. Okt 2026 ✅ |
| 0.36 | 4×2 Torraum, Walter, Guard Stance, Autobattler & Auto-Resolve | 26. Okt 2026 ✅ |
| 0.37 | „Chevron 8": 3D-WebGL-Engine, 9 Sprachen, 55 Planeten/51 Missionen, Jukebox & Torraum 2×2 | 26. Okt 2026 ✅ (final) |
| 0.40 | „Chevron 9": 80s/90s Hit Jukebox (7 Vault-Tracks), Stand Orders-Song gestrichen, switch-angel/ entfernt, 377 Tests | 26. Okt 2026 ✅ |
| 0.45 | Phase 6.2 (28-Ebenen Raum-Ambiente), Phase 6.3 (8 NASA-Canvas-Shader), 12 zweisprachige SG-1-Kanon-Episoden, Quest-Kanon-Fixes & 20 Funksprüche (Lokale Multi-Model-Eval & Triage auf GTX 1080) | 22. Dez 2026 ✅ |
| 0.46 | Charakterakten & Backstories (Phase 6.4), Questketten `requires`/`nextQuestId` + Konsistenz-Guards + `q-ronan` (Phase 6.5), Kanon-Politur (Apophis-Look-Alias) & lokales Benchmark-Logbuch `references/BENCHMARK-LOG.md` (Qwen4-35B-A3B MTP3 als Content-Subagent) | 23. Dez 2026 ✅ |
| 0.47 | „Chevron 10: Der Tag, der einfach endet" — Gameloop-Qualitätspass (Phase 6.9): nie-blockierendes Tag-Ende, Combat-Self-Heal, Incident-Fixes (.action/.effect), dauerhafte Log-Persistenz & MedBay-Quittungen (11 neue Tests) | 23. Dez 2026 ✅ |
| 0.48 | „Chevron 11: Local Dreams" — Qwen4-Album (5 originale Strudel-Tracks mit planetgebundener Freischaltung), neuer Winamp-Album-Tab & Playlist-Skalierung mit sichtbarem Scrollbar (11 neue Tests) | 23. Dez 2026 ✅ |
| 0.49 | „Chevron 12: Gehämmerte Silhouetten" — Blender-MCP-Feinschliff: verfeinertes Todesgleiter-Wrack & Langhaus-Detail (`voxel-assets.js`), schattierte Planeten-Kugeln im Sternenkarten-Hologramm (`gl3d.js`), UI-Polish Focus-Ring/Scrollbars (`style.css`) (5 neue Tests) | 23. Dez 2026 ✅ |
| 0.50 | „Chevron 13: Ehre ist eine Wahl" — Phase 6.5: Branching-Dialog-UI (D1-Kandidat gereinigt, 4 Szenen, Briefing-Flow-Hook), zweisprachige Quests (24× `*En` + `qT`), Entscheidungen/Konsequenzen (3 Quests), Ketten-UI-Hinweis, 5 neue i18n-Keys in 9 Sprachen (28 neue Tests) | 23. Dez 2026 ✅ |
| 0.51 | „Chevron 14: Drei Welten, drei Karten" — Phase 6.6: taktische Level aus dem P1-Kandidaten (`content/planet-levels.js` mit Objective-/Hazard-Fixes + Konverter), `MAPS.p1_*`-Wiring, Missionen 1-11/2-13/3-11 (11 neue Tests) | 23. Dez 2026 ✅ |
| 0.53 | UX- & Logik-Pass: Missionsbericht endet Tag nicht mehr (Zwei-Aktionen-Layout), Klick-Diebstahl-Fix (Story-Overlay), Vollbild-Safe-Inset (HUD/Banner/Audio-Bar), Kolonie-Visit-Logik (`S.visited`) (12 neue Tests) | 23. Dez 2026 ✅ |
| 0.54 | MOD-Sample-Mischer & Mashup: `game/mod-mixer.js` (eigene Paula-Synth-Samples + Hommages + Nutzer-.mod-Import), Strudel-Modal-Mischer-Sektion, „MUTIEREN + MASHUP"; Rechtebefund: keine fremden Samples (11 neue Tests) | 23. Dez 2026 ✅ |
| 0.55 | Progressions-Pass: leere Karte zum Start (SGC+Chulak), Discovery via Sieg/Sondierung (⛏40/⚙20), Bauplan-Freischaltung über Forschung/Missionen in Craft- & Dropdown-Gates (12 neue Tests) | 23. Dez 2026 ✅ |
| 0.56 | Release-Pass: Offline-ZIP `release/SGC-Command-0.56.zip` (134 Einträge, 1,1 MB) + SHA-256-Datei, Download-Panel repariert (Link + Meta in 9 Sprachen), Release-Ritual wiederbelebt | 23. Dez 2026 ✅ |
| 0.57 | Sprach-Pass: 18 i18n-Keys × 9 Sprachen (Kampf-HUD, Roster, Basis, MedBay, Speicher-Modal), 9-Sprachen-Selektor in hub.html, ?v=0.57 (+176 Tests → 790) | 23. Dez 2026 ✅ |
| 0.58 | Onboarding-Tour: 6-stufiges Spotlight-Overlay (`game/onboarding.js`), First-Run-Auto-Start, 🎓-Button, 18 Keys × 9 Sprachen (+171 Tests → 961) | 24. Dez 2026 ✅ |
| 0.38 | Vollständige Planetenkarte & alle SG-1 Welten | Geplant (Backlog) 🟡 |
| 0.59 | Feedback-Pass: Onboarding-Klick-Fix (One-Shot-Reposition, modales Backdrop, ESC), Sternenkarte verbirgt Unbekanntes + Signale-Sektion, README ohne Version (+15 Tests → 976) | 24. Dez 2026 ✅ |
| 0.61 | „Chevron 15: Ehrennadel & Stahlrack" — Dienstbericht (XP/Ränge/Medaillen), Boxel-Flotte + Hangar-3D-Modal, 14 Props-Kits + Pyramiden-Landeplattform, VN-Bühne + Tech-Dossiers, Cine-Direktor (Gate-Einzug/Bullet-Time/Slow-Mo), Beobachtungs-Szene am Hang, 10 Kommandeur-Entscheidungen, 26 Funksprüche, Portal-Branding-Fix (0.40–0.44 → 0.61 in 9 Sprachen), Release-ZIP + Tag `v0.61` (+4 Tests → 1205) | 25. Dez 2026 ✅ |
| 0.62 | Sprach-Pass v0.61 „Chevron 15": Portal-/Hub-Branding (0.40–0.44 → 0.61, 9 Sprachen), 5 Splash-Slogans, DE/EN-Engine-Text auf Vierfach-Engine; +6 Funksprüche (26), +2 Kommandeur-Entscheidungen (10); 4 Regressionstests (+4 → 1205) | 25. Dez 2026 ✅ |
| 0.63 | N22/N23 (v0.63-dev): Sound-Qualitäts-Pass (`SFX.roomMotif`), Barracks-Intro (`playBarracksIntro`) + Situations-Musik, Terrain-Flecktarn/Schrägen, **Level-Konnektivität** (`validateConnectivity`, BFS; Vesta-Kontrollraum + MAPS.sgc-Door), 5 Serien-Hommage-Missionen (Babel/Zeitschleife/Omas Garten/Nemesis/Urgo), N23-Qualitäts-Pass (alter Gate-Stil + ENTSATZ-Zeile, Walker echte Chars, Iso-Slope, Sound-Fetter, MinSpiel-Stings) (+46 Tests → 1500) | 24./25. Dez 2026 ✅ |
| 0.64 | N24 (v0.64-dev): **Korridor-Run-Cutscene** (`playCorridorRunIntro`) Cheyenne/Ha'tak; **`drawSoldier`-Sprite-Upgrade**; Showcase-Track `sgc_anthem · The Works` (4 Stages, 68 Arrangements compile-verifiziert) (+8 Tests → 1508) | 25. Dez 2026 ✅ |
| 0.65 | N25 (v0.65-dev): **Audit-Pass** (Ornith 1.5 35B-A3B): i18n-Bugfix `game.dyn.vn.done` (DE/EN) + Parität auf alle 8 Nicht-EN-Sprachen; 5 reine Kommentar-Grep-Tests aus test-browser.js entfernt (echter Render-Code-Marker statt '//'-Prüfung); Performance-Hot-Pfade geprüft (sauber) (−3 Tests → 1505/0) | 25. Dez 2026 ✅ |
| 0.66 | N26 (v0.66-dev): **Level-Expansion** — 2 neue Welten (Solenne/`aurora`, Vyra/`crystal`) + handgebaute Delmak-Zitadelle (Mission 3-7), 3 neue 24×16-Levels mit Sections (Grotte/Gewölbe/Kasernen), Missionen 2-16/4-11, 2 neue 4-Stage-Tracks (76 Arrangements), Iso/3D-Polish (+60 Tests → 1565/0); **N26.2 Feinschliff:** Palette-/Sky-/Wetter-Lücken der N18/N20-Biome geschlossen (+31 Tests → 1596/0) | 25. Dez 2026 ✅ |
| 0.67 | N27 „Chevron 16: Wachwechsel & Kriegsmärsche": **Gate-vor-Journey-Sequenz-Fix**, Basis-Wuselfaktor (8 Garnison-NPCs, Roster 45), Fraktionen **Unas/Kull/Replikatoren-Block** + Mission 3-14, **Strudel-Learnings native** (`trem`/`euclid`/`gtk`-GoaKick) + 2 Fraktions-Showcases (84 Arrangements), Branding 0.67 in 9 Sprachen, Release-ZIP+Tag+GitHub-Release (+34 Tests → 1630/0) | 25. Dez 2026 ✅ (Release `v0.67`) |
**Regel:** Nach jedem Durchgang → `Captain's Log` + `HANDOFF.md` + `node test-browser.js` grün.
---
