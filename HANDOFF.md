# 📦 HANDOFF – SGC COMMAND (v0.67 — „Chevron 16: Wachwechsel & Kriegsmärsche", Release)

**Projekt:** SGC Command (`g:\AgentHome\SGC-Command`)  
**Forschungsrahmen:** Universität Osnabrück (Kognitionswissenschaft / Informatik) – KI-Pair-Programming-Studie  
**Aktueller Modell-Status:** Der aktuelle Entwicklungszweig ist **v0.63 → v0.65** (N1–N24, lokale Commits ohne Release/Tag/Push). Der 0.37-Evolutions-Pass („Chevron 8" – 3D-WebGL, 9 Sprachen, 55 Planeten) wurde von **Gemini 4 Argon** mit **Claude Opus 5.5** abgeschlossen; die Finalisierungs- und Release-Prüfung (26.10.2026, siehe `blog/captains-log-038.md`) lief im Modell-Wechsel zur Qwen-Schicht.
**Nächster Agent (Qwen4):** Am Ende dieser Datei steht die **Offene Punkte / Next-Steps-Liste** — dort ist dokumentiert, was offen ist und in welcher Reihenfolge weitergebaut werden kann.  
**Nacht-Durchmarsch 23./24. Dez (lokal gecookt, ohne Release/Tag/Push):** Passes N1–N6 mit lokalen Commits — Klick-Zuverlässigkeit, End-Turn-Sequenz + Balance, Rekruten SG-2..5, Raum-Skills/Upgrades, Sprach-Panel + Engine-i18n, Raumszenen + Zufalls-Events; Test-Gate 1057/0 (3× Stabilitätslauf). Details: blog/captains-log-061…066.md; Vision/Phasen: references/BASE-BUILDING-VISION.md. Blender-MCP war offline (N7 vertagt).
**Pass N14 v0.61 „Chevron 15" (24. Dez):** 📊 Dienstbericht (XP-Log/Ränge/Medaillen/9 Sprachen) + Tag-Ende-Button zurück im Report; Boxel-Flotte via Blender-MCP (Ha'tak/Glider/Al'kesh/F-302/BC-304) + `GL3D.renderHangar` + Hangar-3D-Modal; Promo-/Hangar-/Lineup-Renders (blog/screenshots/) für README & Portal; Blender-Nutzer-Bibliothek unter `G:/AgentHome/blender-scenes/` (blends + Skripte + README). Test-Gate 1167/0. Details: blog/captains-log-075.md.
**Pass N15 v0.61 „Release & Politur" (25. Dez):** Qualitäts-Pass nach fehlgeschlagenem Groß-Modell-Editier-Versuch (drei Content-Dateien aus HEAD `63194b5` wiederhergestellt, Gate wieder grün); Portal-/Hub-Branding von 0.40/0.42/0.44 auf **0.61 „Chevron 15"** in 9 Sprachen (Titel/Brand/Footer/Game-Karte + DE/EN-Engine-Text auf Vierfach-Engine) + 5 neue Splash-Slogans; +6 Funksprüche (26 total: McKay/Carter/Daniel/Hammond/Teal'c), +2 Kommandeur-Entscheidungen (10 total: Tok'ra-Asyl, Antik-Prototyp), 3 Briefing-Intros politur; 4 Regressionstests (Branding/Funksprüche/Entscheidungen). Test-Gate **1205/0**. Details: blog/captains-log-079.md.
**Pass N16 v0.62-dev „Balancing" (25. Dez):** Headless-Playtest-Sim `tools/playtest.js` (40 Tage × 6 Seeds × 3 Schwierigkeiten, seeded RNG, Dump-Modus) deckte zwei Kern-Bugs auf: Schnellkampf-Prognose war difficulties-blind (easy==hard!) und die Integrität-Ökonomie lief in den Tod (Niederlage -10 flat, Orbit-Angriffe mit Floor 10 ohne Erholung). Fixes: `diff()` in der Prognose + mildere Kurve, Integrität-Ökonomie (Sieg +2 taktisch & Schnellkampf, Niederlage -5/-10/-15, +1/Tag Regeneration, Orbit-Floor 0 + Skalierung), easy entspannt, Kapitel-0-Gegner reduziert. Sim: easy 76% / normal 42% / hard 35% Siegquote — Prognose == Realität. Tests 1205 → **1210/0**. **Slice-B (gleiches Datum):** Planeten-Reiseebene `game/journey.js` — Canvas-Zwischenkarte pro Biom, Terrain-Tempo (Waldmärsche langsam & encounter-reich), Wetter (Sandsturm/Regen/Blizzard/Nebel mit Kampfunter-Modifier), Random Encounters (Hinterhalt + 4 Entscheidungs-Events), Journey-Verdrahtung für 2-1/3-1/4-1 (`launchMission(...,skipJourney)`). Tests 1210 → **1224/0**. **Slice-C:** Planeten-GfxLock (`gfxLock`+Reason in PLANET_PROFILES: Nox→ASCII, Antik-Welten→WebGL; `activateMission` erzwingt, `cycleGfxMode`/`setGfxMode` gesperrt mit 🔒-Toast, `combatEnd`→`releaseGfxLock`, HUD-Badge) — Tests 1224 → **1232/0**. Nächces: Journey-Texte-Backfill + Fade-Transitions — siehe ROADMAP v0.62-Todo. **N17 Polishing-Pass (25. Dez):** GLSL-Vignette+Grading in `gl3d.js` (uRes), `drawCombatAtmosphere` (Journey-Wetter-Partikel + Vignette) in allen Kampf-Renderern, CRT-Overlay im ASCII-Modus (`#crt-overlay`/`body.gfx-ascii`), Journey-Finesse (Marching Ants/Beacon-Puls/Token-Bobbing/Vignette). Tests 1232 → **1239/0**. **N18 (25. Dez):** Instant-Start (`index.html`→Redirector ins Spiel, Portal→`portal.html`, `hub.html`→Redirector, Ein-Klick-Vollbild am Boot), `credits.js`-Abspann im Solo-Wing-Stil + 📚/🎬-MenüButtons + Sieger-Screen-Button, MALP-1-Sprite in Top-Down/Pixel (war unsichtbar), 2 neue Planeten-Tracks (Langara/Hebridan, Missionen 2-10/4-9 umgezogen), volle Top-Down-PAL-Biome(reife). Tests 1239 → **1254/0**. **N19 Slice-1 (25. Dez):** Chevron-Dialing-Minispiel (`dialing.js`: Serien-Belohnung, Dial-Meister ab Serie 5), +2 Journey-Events & +2 Kommandeur-Entscheidungen (Episode-Hommages „Window of Opportunity"/„Fragile Balance"/„Urgo"/„Babel" via Web-Recherche), GFX-Fade-Transition beim Moduswechsel. Tests 1254 → **1267/0**. **N19 Slice-2 (25. Dez):** Glyphen-Decoder-Minispiel (`decoder.js`: 3 Runden, 8 Glyphen-Paare, Serie-Bonus). Tests 1267 → **1276/0**. **N19 Slice-3 (25. Dez):** Top-Down-Planeten-Deko in `drawTileFlat` (Biom-Markierungen pro Theme). Tests 1267 → **1278/0**. **N19 Slice-4+5 (25. Dez):** i18n-Backfill 7 Sprachen — Journey-Texte via `CONTENT_I18N`/`ctext` (16 IDs) + Minispiel-Chrome via neuem `i18n-n19.js` (15 Keys, FR-Escapes). Roadmap-Item „Journey-Texte-Backfill" erledigt. Tests 1278 → **1293/0**. **N20 Slice-A (25. Dez):** Planeten-Expansion **Vesta Prime + Pelagos** (Sternenkarte, Profile, 2 handgebaute 24×16-Level, Missionen 2-14/3-12, Journey-Biome ash/ocean + Wetter ashfall/squall + Kampfunter-Modifier, 4-Stage-Tracks planet_vesta/planet_pelagos, STRUDEL.compile-verifiziert), PROFILES-Dedupe-Bugfix. Tests 1293 → **1307/0**. **N20 Slice-B (25. Dez):** 2 Kolonie-Gebäude (Antiker Obelisk +3 Tech/Tag, Zat\'nik\'tel-Batterie +25 Def) + 2 Off-World-Gebäude (Antiker Ableiter, Obsidian-Wachturm). Tests 1307 → **1312/0**. **N20 Slice-C (25. Dez):** Journey-Quest-Ketten via `flags` (flag-gater Event-Pool), GfxLock-Pipeline (`applyGfxHintN20` — Event-Lock hat Vorrang vor Planetenprofil), +2 Events (je-beacon mit Feed-Lock, je-echo2 flag-gated), Export-Dedupe. Tests 1312 → **1321/0**. **N20 Slice-D+E (25. Dez):** Emoji→Art: `icons.js` (16 Pixel-Icons, beide Build-Menüs) + WebGL-Shader-Polish (Rim-Puls, Naquadah-Emissions-Schimmer). Tests 1321 → **1336/0**. **N20 Slice-F (25. Dez):** Outpost P2–P4 komplett (Power-Bilanz/Brownout, Rationen & Population, Labor-Abhängigkeit, Skill-Bonus, Wellen-Events + `defenseMap()`, `campaignBridge()` + UI-Verdrahtung). Tests 1336 → **1345/0**. **N20 Slice-G+H (25. Dez):** Raum-Narrativ 4. Zeile ×3 (lab/medbay/gate + 7 Sprachen) & Minispiel-Notes ×7 Sprachen. Tests 1345 → **1349/0**. **N20 Release (25. Dez):** **v0.62 ausgeliefert** — Branding 0.62 (Portal 9 Sprachen + Cache-Buster), `CHANGELOG.md`, `tools/build-zip.py`, `release/SGC-Command-0.62.zip` (1.234 MB, 184 Einträge, Floppy-OK) + SHA-256 + Tag `v0.62`. Tests 1349/0. **N21 Slice-1 (25. Dez, v0.63-dev):** Level-Revolution: Section-System (Tür ▣/Höhle ◉/Ring ⊛ Link-Kacheln + Transporter-Beam-FX + Atmo-Tint/Partikel + Section-Musik + Section-Gegnern), Mission 5-11 „An Board" (Ha'tak-Boarding: Korridor+Brücke+Not-Ring), Vesta-Höhle/Kontrollraum, Pelagos-Wrack, Top-Down-Terrain-2.5D-Überarbeitung (Prismen/Jitter/Wasser-Glanz), 2 neue Tracks (Boarding/Cave), MAPS-Attach-Bugfix. Tests 1349 → **1375/0**. **N21 Slice-2 (25. Dez):** Iso-Geometrie für Link-Kacheln (Höhle gesenkt, Tür/Ring-Podest) + HUD-Section-Badge. Tests 1375 → **1377/0**. **N22 (25. Dez, v0.63-dev):** Sound-Qualität (SFX-Timbres, roomMotif iMuse), Barracks-Intro für Torverteidigung + Gate-Kino-Polish, Situations-Musik (planet_bastion/planet_abyss), Terrain-Naturalismus (Flecktarn, Höhenstaffelung, ash/ocean-Landschaften), Level-Konnektivität (`validateConnectivity`, sgc-Door-Fix, Vesta-Kontrollraum-Fix), 5 Serien-Hommage-Missionen (1-12/2-15/3-13/4-10/5-12) + urg-Planet/Profil-Fix. Tests 1377 → **1492/0**. **N23 (25. Dez, v0.63-dev):** Qualitäts-Pass nach Feedback: Gate-Animation zurückgebaut auf alten Stil (Barracks = Story-Animation), Walker = echte Chars mit Weste+Namensschild (Crash-Fix), Iso-Slope-Geometrie, Sound gefettet (Sub-Layer, Snare-Filter, NES-Chiptune), Minispiel-Stings (Chevron/Chime/Buzz). Tests 1492 → **1500/0**. **N24 (25. Dez, v0.64-dev):** Korridor-Run-Cutscene (Cheyenne-Basenverteidigung / Ha'tak-Boarding, drawSoldier-Sprites, alter Stil), Showcase-Track `sgc_anthem · The Works` (4 Stages, 68 Arrangements compile-verifiziert, Basis-Playlist), Barracks-Sprite-Upgrade, Strudel-Recherche (Codeberg/AGPL). Tests 1500 → **1508/0**.
**Release:** SGC Command **0.61 („Chevron 15: Ehrennadel & Stahlrack" – Dienstbericht, Boxel-Flotte & Hangar-3D, Cine-Direktor, Kommandeur-Entscheidungen)** – lauffähig (Doppelklick auf `index.html` oder `game/index.html`), 100 % offline (Zero-Dependency), alle `node test-browser.js`-Prüfungen grün (1205). Release-ZIP `release/SGC-Command-0.61.zip` + SHA-256, Tag `v0.61`; Portal-/Hub-Branding auf 0.61 in 9 Sprachen; 26 Funksprüche, 10 Kommandeur-Entscheidungen. Onboarding-Tour: One-Shot-Reposition statt rekursivem rAF (Klicks funktionieren), modales Backdrop, ESC-Skip; Sternenkarte verbirgt unentdeckte Planeten ohne Signal, Missionssignal-Planeten bleiben als dezente graue Punkte sondierbar, Map-Side teilt „Offene Missionen" und „📡 Signale (unentdeckt)"; README ohne Versions-Titel, Intro auf aktuellem Stand; Single-Window-Modus als Backlog (`blog/captains-log-060.md`). *(Vorgänger-Release: 0.59 Feedback-Pass, 0.58 Onboarding-Tour, 0.57 Sprach-Pass, 0.56 Release-ZIP.)*

**Beteiligte Modell-Schichten:**  
1. **Gemini 4 Argon:**
   - **Initiale Basis-Engine:** 2:1 isometrische Voxel-Projektion, Obelisk-Mathematik, Diamond-Picking, initialer CP437/ASCII-Renderer, Lizenz-Audit.
   - **Schicht 0.37 Evolutions-Pass („Chevron 8: Die dritte Dimension"):** Zero-Dependency 3D-WebGL-Engine (`game/gl3d.js`, `PIXEL ⇄ ASCII ⇄ 3D-GL ⇄ 2D` via `V`) mit 3D-Taktikfeldern, Astria-Porta-Hologramm-Sternenkarte, 3D-Basis-Cutaway und 3D-Kolonien; kanonischer Cheyenne-Mountain-Tunneleingang & unverdeckter 2×2 Torraum; alle 9 Stargate-Sprachen mit 100% Key-Abdeckung; SGC-Core-Audio-Upgrade mit Codevault-Unlocking; Quartiermeister-Fenster (Waffenkammer/Werkstatt/Hauptlager); 55 Planeten & 51 Missionen mit Durchspielbarkeits-Garantie; 3D-Hex-Taktik mit vollem Zoom, freie 360°-3D-Kamera & Gate-Austritts-Intro.
2. **Claude Opus 5.5:** Krankenstation (Ebene 21), medizinischer Behandlungs-Loop, taktische Downed-Evakuierung, SGC-Inzidentsystem, SGC Tactical Level Editor und das vollständige i18n-Architektur-Refactoring; Revisions-Durchgang für den 0.37-Pass.
3. **Gemini 3.8 Flash (High):** Standard-MIDI-Parser, Krumhansl-Schmuckler-Tonart-Finder, Live-Coding-Remix-Bridges, prozeduraler Missions-Song-Generator (`SONGGEN`), persistente Kolonien, Controller-Rumble, Web-Hub; Ausbau auf 47 Planeten & 32 Missionen (Grundlage für 0.37).
4. **Qwen 3.8 27b / Qwen 3.5 122b A10B-FP8 / Commander Qwen:** initiale Projektvorgaben, Walk-Animationen, Dokumentations-Audits, Repository-Hygiene und die foundational i18n-Architektur via virtUOS Kiwi. **Aktuelle Schicht:** Übergabefinalisierung von 0.37 (Postmortem in `blog/captains-log-038.md`).

---

## 0. Übergabe an Qwen – Status & Regeln (Stand: 26.10.2026)

> [!NOTE]
> **Kurzstatus für die Qwen-Schicht:** Der Spielstand ist auf **0.37 final** fertiggestellt, lauffähig und push-bereit (Git-Historie in Feature-Commits aufgeteilt, Tag `v0.37-final`). Alles, was in Abschnitt 0.3 als „bekannt & gewollt" vermerkt ist, darf so stehen bleiben und muss jetzt **nicht** angefasst werden. Der Backlog in Abschnitt 0.4 ist die Prioritätenliste für die nächste Evolutionsschicht.

### 0.1 Verifikation (vor dem Push durchgeführt)

| Prüfung | Ergebnis |
|---|---|
| `node test-browser.js` | **391/391 Prüfungen, 0 Fehler** |
| `node --check` für alle `game/*.js` + `test-browser.js` | 32/32 Dateien syntax-clean |
| Release-ZIP `SGC-Command-037-final.zip` | offline lauffähig (Doppelklick `index.html`), SHA-256 in `release/SGC-Command-037-final.zip.sha256` |
| Floppy-Budget | ZIP deutlich unter 1,44 MB |
| i18n | 9 Sprachen (DE, EN, ES, FR, ZH, JA, RU, PT, AR), 100% Key-Abdeckung, 0 fehlende Keys |
| Repository | LF-Line-Endings per `.gitattributes`, Ordner-Namen durchgängig klein |

### 0.2 Was jetzt steht (0.37 final in Kürze)

* **Zero-Dependency 3D-WebGL-Engine** (`game/gl3d.js`): 3D-Taktik-Schlachtfelder mit Picking, 3D-Hologramm-Sternenkarte, 3D-Basis-Cutaway (alle vier Kommandoräume), 3D-Kolonien mit Stargate auf Sektor `(2,2)` – umschaltbar via `V` (`PIXEL ⇄ ASCII ⇄ 3D-GL ⇄ 2D`).
* **9 Sprachen komplett** (`game/i18n*.js`): DE/EN/ES/FR/ZH/JA/RU/PT/AR, Sprachwähler in Portal, Hub und In-Game-Header.
* **Kanonischer Cheyenne Mountain** (`game/base.js`): Doppeltunneleingang, 2×2 Torraum unverdeckt, Walter-Kontrollraum, SG-1-Besprechung, Hammond-Büro, MALP-Halle (Pixel + ASCII + 3D-GL-Parität).
* **55 Planeten & 51 Missionen** (`game/engine.js`): automatische Kapitel-Fortschaltung, `getPlanetPatrolMission()` garantiert eine spielbare Mission pro entdecktem Planeten.
* **Jukebox-Progression** (`game/music-progress.js`): Codevault-Tracks (`sa_*` **und** `hit_*`) startverborgen, Freischaltung via Entdeckung/Missionssieg; 2 neue SGC-Core-Songs (`armory`, `cheyenne`).
* **80s/90s Hit Jukebox** (`game/hit-tracks.js`, Pass 039): 7 Vault-Tracks – Blue Monday (New Order 1983), Confusion (New Order 1983), Confusion „Pump Action Panel Version" (138 BPM), Confusion Version III (120 BPM) aus MIDI-Transkriptionen + 3 Stil-Hommagen mit eigenen Noten (Take On Me, Sweet Dreams, Billie Jean); eigener Winamp-Tab „80s/90s Hits".
* **„Stand Orders"-Song gestrichen** (Pass 039): `SONGGEN.fromCombat()` erzeugt für Mission 1-3 keinen generierten Track mehr (Fallback: Standard-Kampfmusik); die Mission selbst bleibt erhalten.
* **`switch-angel/`-Ordner aus dem Repo entfernt** (Pass 039): AGPL-Credit bleibt in `game/switch-angel.js` (eingebettete Codes).
* **Quartiermeister-Fenster** (`game/ui.js`, `showArmoryModal`): dedizierte Fenster für Werkstatt, Waffenkammer & Hauptlager mit Live-Canvas.
* **3D-Hex-Taktik & Kamera** (`game/hex-render.js`, `game/iso.js`): echte 3D-Hex-Prismen, Zoom 50–225%, freie 360°-Orbit-Kamera, Gate-Austritts-Intro.
* **Performance:** Offscreen-Minimap-Cache, FX-Hotpath ohne Idle-Allokationen, Deduplizierung (`drawMap`, `cycleGfxMode`).

### 0.3 Bekannte, bewusst offene Punkte (dürfen so bleiben)

* **Alte Release-ZIPs im Repo-Root** (`SGC-Command-v022.zip` … `SGC-Command-036.zip`): Redundanz zur `release/`-Mappe, rein historisch; kein Funktionsbezug. Aufräumen kann in einem späteren Hygiene-Durchgang passieren.
* **`HANDOFF-NEXT.md` & `HANDOFF-CLAUDE-OPUS.md`** im Root: historische Übergabe-Dokumente früherer Schichten, bewusst erhalten.
* **`showLogEntry()` in `hub.html`:** Restfunktion des entfernten Captain's-Log-Fetchers (Dead Code, harmlos).
* **Leeres `midi/`-Verzeichnis:** nur für lokale, git-ignorierte `.mid`-Quelldateien.
* **`game/README.md`:** kompakte In-Game-Anleitung (im ZIP enthalten); die ausführliche Doku steht in `README.md` und in `blog/`.

### 0.4 Backlog / nächste Schicht (Priorisiert, Details in `ROADMAP.md` Phase 6)

1. **Story- und Quest-Arcs** (Phase 6.5): planetengebundene Nebenquests mit Entscheidungen, Konsequenzen und Belohnungen. *(v0.46: Ketten-Mechanik `requires`/`nextQuestId`, `q-ronan`, Konsistenz-Guards. v0.50 erledigt: Branching-Dialog-UI (`content/dialogue-trees.js` + Briefing-Flow), zweisprachige Quest-Texte (`*En` + `qT`), Entscheidungen/Konsequenzen (3 Quests), Ketten-UI-Hinweis – siehe `ROADMAP.md` 6.5.)*
2. **Taktische Level, Missionen & Items** (Phase 6.6): neue Einsatzkarten und nachvollziehbare Missionsbelohnungen mit Balance- und Browser-Tests. *(v0.51 erledigt: P1-Kandidaten als `content/planet-levels.js` mit Fixes + Konverter; `MAPS.p1_*` + Missionen 1-11/2-13/3-11; Offenes: missionsspezifische Items an Crafting binden. Benchmark-Datenbasis: `references/BENCHMARK-LOG.md`.)*
3. **REXPaint (`.xp`) / CP437 Sprite-Importer & mehrteilige Boss-Kämpfe** (Phase 6.7; offener Backlog — `.xp`-Runtime-Importer kollidiert mit Offline/Zero-Dependency, Boss-Phasen brauchen einen eigenen Kampfsystem-Pass; Stand: Captain's Log 053).
4. **Modulare Standalone Audio-Engine `SGC-Audio`** (Phase 6.8; bewusst nach Story-/Gameplay-Content priorisiert).
5. **Benchmark-Backlog** (`references/BENCHMARK-LOG.md` §5): §5.1 Varianz-Quantifizierung, §5.3 Bonsai-D1, §5.4 spec-draft n-max, §5.5 Coder-Profile, §5.6 Runner-Härtung. (§5.2 M1-Rerun @0.5 erledigt: 18/20 → temp 0.6 bleibt Default für strukturierte Inhalte.)

### 0.5 Regeln für jeden Durchgang (Pflicht)

1. `node test-browser.js` muss am Ende **grün** sein (aktuell 976 Prüfungen – bei neuen Features erweitern).
2. **Captain's Log** (nächste Nummer in `blog/`) **und** dieses `HANDOFF.md` aktualisieren.
3. Neue UI-Strings in **allen 9 Sprachen** anlegen (DE+EN Pflicht; die i18n-Coverage-Prüfungen greifen automatisch).
4. **Zero-Dependency & Offline-Betrieb** bleiben harte Kriterien: kein npm, kein CDN, keine Assets > 1,44 MB.
5. Nach einem Release: neues ZIP bauen, in `release/` ablegen, **SHA-256** erzeugen und den Download-Link in `index.html` aktualisieren.

---

## 1. Feature-Zusammenfassung 0.37 „Chevron 8: Die dritte Dimension"

Die vollständige Beschreibung steht in `blog/captains-log-037.md`; hier die Kernpunkte:

| # | Feature | Dateien |
|---|---|---|
| 1 | Kanonischer Torraum 2×2 (E27/E28, Spalten 0–1) mit Savegame-Migration (`ensureGateLayout`) | `game/base.js`, `game/engine.js` |
| 2 | SGC-Ebene-28-Taktik-Karte `MAPS.sgc` + Mission `1-6: Infiltrationsalarm` (Foothold) | `game/combat.js` |
| 3 | In-Mission SGC-AMP-Zugriff, Autobattler-Watch-Mode, dynamische Kamera | `game/combat.js`, `game/ui.js` |
| 4 | 15 zusätzliche Planeten, 16 Story-Missionen (47→**55 Welten**, 32→**51 Missionen**) | `game/engine.js` |
| 5 | Ikonischer Cheyenne-Mountain-Tunneleingang & Torraum-Tiefenwirkung (2 Zeichen-Pässe, Pixel + ASCII + 3D-GL) | `game/base.js` |
| 6 | Zero-Dependency 3D-WebGL-Engine: 3D-Combat, 3D-Sternenkarte, 3D-Basis-Cutaway, 3D-Kolonien | `game/gl3d.js` |
| 7 | Jukebox-Progression (`S.unlockedTracks`) & On-Screen-Zoom-Buttons + Minimap-Skalierung | `game/music-progress.js`, `game/ui.js` |
| 8 | Code-Auditing: Dead-Code-Entfernung, Offscreen-Minimap-Cache, FX-Hotpath | `game/art.js`, `game/ui.js`, `game/combat.js` |
| 9 | 9 Sprachen mit 100% Key-Abdeckung, 3D-Stargate in der Kolonie, Raum-Parität im 3D-Cutaway | `game/i18n*.js`, `game/gl3d.js` |
| 10 | Quartiermeister-Fenster (Waffenkammer/Werkstatt/Hauptlager, Ebene 4), 2 neue SGC-Core-Songs, 3D-Hex-Zoom, freie 360°-Kamera, Gate-Austritts-Intro | `game/ui.js`, `game/sound.js`, `game/hex-render.js`, `game/iso.js` |

---

## 2. Kern-Architektur & Modul-Übersicht

| Datei | Funktion |
|---|---|
| `game/index.html` | Haupt-Spiel-Shell: 2:1 Canvas, Winamp-Deck, Live-Coding-Drawer, ReBirth-338 Rack, Flexbox-Combat-UI, Zoom-HUD, 9-Sprachen-Dropdown |
| `game/style.css` | Styling für Winamp v2, ReBirth-338, ASCII-Terminal, Flexbox-Docking, Responsivität |
| `game/engine.js` | Spielzustand (`S`), Roster, Inventar (`craftItem`, `equipItem`), Quests (55 Planeten/51 Missionen), Raum-Zuweisungen, Kapitel-Fortschaltung |
| `game/iso.js` | 2:1 Voxel-Projektion, Obelisk-Shading, 3D-ASCII CP437 Renderer, Höhen-Picking, Beat-Bounce, freie 360°-Orbit-Kamera (Bridge zu GL3D) |
| `game/gl3d.js` | **Zero-Dependency 3D-WebGL-Engine:** Float32Array-Matrix-Kernel, WebGL-1.0-Shader-Pipeline + Software-Projection-Fallback, `GL3D.renderCombat/renderStarMap/renderBase/renderColony` |
| `game/hex-render.js` | 3D-Hex-Prismen-Renderer (schattierte Seitenflächen, Hex-Stargate, Zoom 50–225% inkl. Picking) |
| `game/sound.js` | AudioContext, Master-Volume-Routing, Oszilloskop-Analyser, Chiptune-Modus, prozedurale Sample-Synthese, SGC-Core-Lautstärken, Rollen-Pools mit Vault-Filter |
| `game/music-progress.js` | Jukebox-Progression: `S.unlockedTracks`, `MUSIC_PROGRESS.unlockForPlanet()` (sa_+hit_), Sammlungs-Banner |
| `game/hit-tracks.js` | 80s/90s Hit Jukebox (Pass 039): 7 Vault-Tracks aus MIDI-Transkriptionen (Blue Monday, Confusion ×3) + 3 Stil-Hommagen (eigene Noten) |
| `game/midi.js` | MIDI-Parser, Krumhansl Tonart-Finder, C&C-/Lo-Fi-Remixes, Strudel-DSL-Codegeneratoren |
| `game/switch-angel.js` | AST-Normalisierung für Switch-Angel-Tracks, sichere Prototypen, 20 Originalstücke (Codevault) – Quell-Ordner `switch-angel/` wurde aus dem Repo entfernt (Pass 039, Credit bleibt) |
| `game/combat.js` | Rundenbasiertes Taktiksystem, AP-Management, Offworld-Feldbau, Offscreen-Minimap-Cache, Gate-Austritts-Intro |
| `game/base.js` | 28-Level Cheyenne Mountain Cutaway, Tunneleingang, Raum-Innenansichten (Pixel/ASCII/3D-GL), Koloniebau |
| `game/ui.js` | SGC-AMP v2.80 Winamp-Controller, Quartiermeister-Fenster (`showArmoryModal`), Oszilloskop, ReBirth-338, Tastenbelegungs-Modal |
| `index.html` / `hub.html` | Einheitliches Web-Portal mit Spiel-Player, Lore-Wiki, Studien-Doku und Downloads |
| `content/dialogue-trees.js` | Branching-Dialoge (Phase 6.5): 4 Szenen aus dem D1-Kandidaten (gereinigt), DIALOGUE_MAP, Condition-Helfer, Validator |
| `content/planet-levels.js` | Taktische 24×16-Level (Phase 6.6): gefixter P1-Kandidat + Karten-Konverter + deterministischer Generator |
| `game/mod-mixer.js` | MOD-Sample-Mischer (v0.54): 5 Lanes, eigene Paula-Synth-Samples + Hommages, Nutzer-.mod-Import, Mashup-Grid |
| `test-browser.js` | Headless Test-Suite mit **976 Prüfungen** (100% bestanden, ohne NPM-Abhängigkeiten; v0.59-Stand) |
| `references/NASA-ASSETS.md` | Kuratierter Katalog gemeinfreier NASA-Weltraum- und Planetenbilder |

---

## 3. Testen & Qualitätssicherung

```powershell
node test-browser.js
```

Ergebnis: **1505 Prüfungen bestanden (0 Fehler)** (v0.59-Stand; ältere Angaben sind historische Verifikations-Stände).  
Verifiziert u. a.: Voxel-Projektion, 3D-Hex-Zoom & Picking, GL3D-Basis-/Kolonie-Rendering, Orbit-Kamera & Gate-Intro, MIDI-Parsing, Strudel-Instrumente, Jukebox-Lock/Unlock (Codevault `sa_*` + `hit_*` inkl. 80s/90s-Hit-Compilation), SONGGEN-Exklusion für „Stand Orders", SGC-Core-Playlists, 9-Sprachen-Key-Coverage, lokalisierte Krankenstation, 55-Planeten-Katalog, Patrol-Mission-Fallback, Single-Click-`doDay`, Combat-UI, ReBirth-338 DSP, Intro-Audio und Kolonie-Berechnungen; historische Verifikations-Stände (976 = v0.59, 1205 = v0.61, 1508 = v0.64); i18n-Bugfix `game.dyn.vn.done` und Audit-Reinigung (v0.65).

---

## 4. Historisch: Forschungs-Postmortem & Modell-Dynamik (Uni Osnabrück)

> [!NOTE]
> **Postmortem zu Token-Limits & Modell-Wechseln (v0.24):** Im Verlauf des vorherigen Entwicklungsabschnitts wurden die Token-Kontingente der großen Flaggschiff-Modelle erschöpft. In der Folge wurde temporär mit kleineren, schnelleren Modellen weitergearbeitet. Durch diesen Schichtwechsel schlichen sich subtile Regressionen und Instabilitäten ein (z. B. globale Namensraum-Kollision von `window.note`, Syntaxfehler in Strudel-Chains, doppelte Variablen-Deklarationen, unvollständige Setter). Mit dem damaligen Stabilisierungsdurchgang (v0.24) wurden sämtliche Altlasten systematisch aufgedeckt, durch automatisierte Browsertests abgesichert und bereinigt.
>
> **Aktueller Wechsel (0.37 → Qwen, 26.10.2026):** Der 0.37-Pass lief mit erschöpften Flaggschiff-Kontingenten in die Übergabe zur Qwen-Schicht. Der Finalisierungs-Audit (siehe `blog/captains-log-038.md`) deckte die dann offenen Punkte auf (untracked `gl3d.js`, veraltetes ZIP, CRLF-Warnungen, veraltete Test-Zahlen, Ordner-Naming) und hat sie vor dem Push bereinigt.

---

## 5. Stand N27 & Next Steps für den nächsten Agenten

**Aktueller Commit:** `dbeffa6` — „N27 v0.67-dev 'Chevron 16: Wachwechsel & Kriegsmärsche'". Der Entwicklungszweig **v0.63 → v0.67** (N1–N27) liegt auf `main`, ist **zu origin/main gepusht** und wurde als **Release `v0.67`** ausgeliefert (ZIP + SHA-256 + Tag + GitHub-Release mit ausführlichen Notes in `release/RELEASE-NOTES-v0.67.md`). Die folgenden Offene-Punkte sind bewusst priorisiert:

### Offen (Priorität)
1. **Release `v0.67` ist OUT** ✅ — das Release-Ritual (Branding-Bump via `tools/bump-brand.js`, ZIP via `tools/build-zip.py 0.67`, SHA-256, Tag, GitHub-Release) ist durch. Nächster Release-Anlass: wenn wieder ein ganzer Pass (N28+) drin ist.
2. **ROADMAP-Headline:** ✅ stands on v0.67 (57 Planeten / 65 Missionen / 1630 Prüfungen); Section 13 trägt die N27-Einträge.
3. **`scratch/` (340 Artefakte):** Blender-Scripts, `.log`/`.txt`-Dumps, throwaway-Helpers. Kein Ship-Pfad, aber Aufräumkandidat. Gern in einen eigenen „Cleanup"-Durchgang auslagern.
4. **`HANDOFF.md` Section 1** listet die Detail-Passes (N1–N24) nur bis ~N16; die vollständige Historie steht in `blog/captains-log-061…083.md` und im CHANGELOG. Für eine präzise Aufstellung in Section 1 eine Index-Zeile ergänzen.
5. **Journey-Texte i18n:** Die Reise-Ebene nutzt `ctext`/JT mit DE/EN-Inline — ein Backfill auf ES/FR/ZH/JA/RU/PT/AR steht weiter aus (wie seit N16 dokumentiert).
6. **Kandidat N28 (Ideen aus N27):** Ally/NPC-Einheiten im Kampf (Tok'ra-Rebellen, freie Jaffa — Seiten-System für verbündete Units), weitere Handbau-Levels (Tartarus-Zitadelle, P3X-888-Jagdgrund), `duck`/Sidechain als nächstes Strudel-Learning, Kull/Unas-Bosse (Systemlord-Rang).

### Bewährt & nicht anfassen (Richtlinien der Vor-Generationen)
- **Test-Gate vor jedem Durchgang:** `node test-browser.js` (aktuell **1630/0**) und `node --check` über alle `game/*.js` + `content/*.js` + `test-browser.js` (alle syntax-clean).
- **Level-Pflege:** Neue Levels immer über `validateLevel` + `validateConnectivity` (Level/Sections/MAPS-Zeilen) prüfen — `tilesFromSketch`-Skizzen müssen exakt 24 Spalten × 16 Zeilen haben; Objectives/Hazards/Doors auf begehbaren Tiles (0/1), Gate-Anker frei von Blockern.
- **Biome-Vollständigkeit:** Wer ein neues Biom/Theme einführt, muss **vier Karten** bedienen — `_ISO_PAL` (iso.js), Top-Down-`PAL` (hex-render.js), `skyMap` (gl3d.js) + `BIOME_TO_THEME` (music-progress.js); plus Journey-Biom, Wetter-Partikel-Zweig in `drawCombatAtmosphere`, `CINE_THEME_LINES` und ggf. `slopeThemesN23`. (N26.2 hat die Lücken von N18/N20 für ash/ocean/langara/hebridan/temple nachgerüstet.)
- **i18n-Parität:** Die erweiterte Prüf-Logik (`test-browser.js`) verlangt, dass **alle 8 Nicht-EN-Sprachen** denselben EN-Keyspace tragen. Neue i18n-Keys in **mindestens DE + EN** registrieren; Content-Strings (Planeten/Missionen/Biome) folgen dem N20-Muster mit inline `nameEn`/`goalEn`/`descEn`/`labelEn`.
- **Kein pro-Frame-Allokation** in den Hot-Pfaden (Combat/Animation) — die Audit-Verifikation ist sauber, daran nichts „optimieren".
- **Zähl-Tests mitziehen:** Wer Planeten-Themes/Level/Missionen ergänzt, aktualisiert die Zähl-Assertions (zuletzt Theme-Count 17→19, Arrangements 68→76).
- **Dokumentations-Pflicht pro Pass:** `CHANGELOG.md`, `HANDOFF.md` (Section 5 + Test-Zahl) und ein `blog/captains-log-*.md` mitziehen.

### Versions-Historie (für den Kontext)
`v0.63` (N22–N23) → `v0.64` (N24, Korridor-Cutscene + `sgc_anthem`) → `v0.65` (N25, Audit-Pass) → `v0.66` (N26 Level-Expansion + N26.2 Feinschliff: Solenne/Vyra/Delmak, Palette-/Wetter-Lücken) → `v0.67` (N27 „Chevron 16": Gate-vor-Journey, Basis-Wuselfaktor, Unas/Kull/Repl-Block, Strudel-Learnings trem/euclid/gtk, Release). Vollständig: `CHANGELOG.md` + `blog/captains-log-079.md` … `083.md` + `release/RELEASE-NOTES-v0.67.md`.


