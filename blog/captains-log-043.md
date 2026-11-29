# Captain's Log 043 — SGC Command 0.43 („OpenXcom Overhaul: 3D-Spielfiguren, X-COM/TFTD-Klassiker, Full-Bleed-Start & Forschung“)

**Datum:** 2026-11-29  
**Release:** `v0.43` · **Tests:** 466/466 grün (`node test-browser.js`, 2× in Folge, 0 Fehler) · **Floppy-Budget:** `< 1,44 MB` (`release/SGC-Command-043.zip`)

---

## Was in v0.43 neu ist (Direktes Playtest-Feedback umgesetzt)

### 1. 🔬 Forschungsauswahl repariert & verbessert (`game/engine.js`, `game/ui.js`)
- **Ursache behoben:** `getTech(tOrId)` gab `{ id: undefined, prereq: undefined }` zurück, sobald ein bereits aufgelöstes Tech-Objekt übergeben wurde (was sowohl `techAvailable(t)` im Forschungslabor als auch Voraussetzungs-Checks aushebelte). Zusätzlich stellt `ensureResearchState()` + `load()` nun sicher, dass auch ältere Spielstände immer ein gültiges `S.research`-Objekt besitzen.
- **Bessere Bedienbarkeit:** Ganze verfügbare Forschungs-Karten sind nun direkt anklickbar (`selectResearchProject`), zeigen den täglichen RP-Ertrag der Labore (`+X RP/Tag`), den Klarnamen fehlender Voraussetzungen sowie einen grünen Button **„⚡ Sofort abschließen“**, sobald genügend RP vorliegen.

### 2. 🧍 Echte 3D-WebGL-Voxel-Spielfiguren (`game/voxel-assets.js`, `game/gl3d.js`)
- Statt kleiner flacher 2D-Sprites stehen SG-1, Jaffa, Goa'uld-Systemlords, Replikatoren und Zivilisten jetzt als **echte, tiefengepufferte 3D-Voxel-Figuren** in der WebGL-Welt:
  - **SG-1 & Rekruten (`pushSoldier3D`):** Animierte Beine/Schritte, gepanzerte Westen, Schulterpolster, Rucksäcke, kanonische Details (O'Neills Cap, Carters USAF-Blau, Daniels Brille, Teal'cs goldenes Stirn-Emblem) und **3D-Waffen in der Hand** (FN P90, Zat'nik'tel, Ma'Tok Stabwaffe, Kull-Disruptor, Asgard-ARG) auf einem leuchtenden taktischen Sockelring.
  - **Gegner (`pushEnemy3D`):** Jaffa-Schlangengarden mit hohem Helm-Kamm & glühender Stabwaffe, Goa'uld-Systemlords mit goldener Krone, rotem Umhang & Kara Kesh sowie mehrbeinige silberne **Replikator-Spinnen** mit leuchtenden Optik-Sensoren.
  - **Taktische Einheiten-Plaketten:** Schwebende HP-Balken mit AP-Punkten, Deckungs-Schilden (`🛡` / `🛡🛡`) und Status-Badges (`😱 PANIK`, `👁 OW`, `📡 +15%`).

### 3. 🛸 OpenXcom-Taktik unter der Haube & 6 neue Kanon-Quests (`game/combat.js`, `content/quests.js`)
- **Alien Pod-Aktivierung (`patrol` → `alert`):** Gegner patrouillieren zunächst statt ab Runde 1 allwissend durch den Nebel zu stürmen. Sichtkontakt oder Gefechtslärm weckt den Trupp mit dramatischem Ruf (**`⚔ JAFFA, KREE!`** / **`🕷 SCHWARM-ALARM!`**).
- **Moral-Schock & Panik (`applyMoraleShock`):** Fällt ein Goa'uld-Boss oder Jaffa-Veteran, verlieren nahe Feinde Moral und geraten in Panik (`😱 PANIK!` — Flucht oder −25 % Zielgenauigkeit).
- **3D-Feuer- & Rauchfelder (`igniteTile`, `deploySmokeCloud`):** Sprengungen und C4 entzünden flackernde 3D-Flammen-Voxel (5 Brandschaden/Runde); Rauchgranaten erzeugen eine 3×3-Nebelwand aus 3D-Rauchwolken (+25 % Ausweichen).
- **Dynamische Missions-Bonusziele (`C.secondaryObj`):** Jeder Kampfeinsatz bietet ein optionales Sekundärziel (MALP-Scan, Deckungs-Sprengung, PoI-Bergung oder Moral-Schock) mit `+25..30 RP & Tech` Belohnung.
- **6 neue Serien-Kanon-Quests (`content/quests.js`, jetzt 23 Quests):** *Der Hammer von Thor (Cimmeria)*, *Die Prüfung auf Kheb (Oma Desala)*, *Tollana unter Belagerung*, *Wettlauf auf Proclarush Taonas*, *Die Superwaffe von Dakara*, *Notruf der BC-303 Prometheus*.

### 4. 🎵 Klassischer X-COM (1994) & Terror from the Deep (1995) Sound + Stereo-DSP (`game/planet-themes.js`, `game/soundengine.js`, `game/sound.js`)
- **6 neue 4-stufige X-COM / TFTD Strudel-Klassiker (24 Arrangements):**
  - `xcom_geoscape` (*Geoscape Command*), `xcom_battlescape` (*Night Battlescape*), `xcom_interceptor` (*Interceptor Dogfight*), `tftd_deep_terror` (*Terror From The Deep — Aquatic Sonar*), `tftd_geoscape` (*Ocean Geoscape Radar*), `xcom_alien_base` (*Alien Base / T'leth Assault*) — mit eigenem **`🛸 X-COM / TFTD`**-Tab im SGC-AMP!
- **Studio Stereo-Raum-Bus & 10 Live-Shuffle-Racks:** `SGC_MASTERING` ergänzt einen warmen Stereo-Delay-/Raum-Send-Bus; `INSTRUMENT_RACKS` wächst um `🛸 Roland SC-55 X-COM (1994)` und `🌊 TFTD Abyssal Sonar (1995)`.
- **Markante X-COM-Taktik-SFX:** 3-Schuss-P90-Salve (`shoot`), wuchtiger Plasma-/Stabwaffen-Donner (`staff`), Schritte (`step`), TFTD-Sonar-Ping (`radarPing`) und der klassische düstere **Alien-Turn-Stinger (`alienTurn`)**!
- **Switch Angel Danksagung:** Bleibt prominent in `game/soundengine.js`, im SGC-AMP und in der Dokumentation verankert.

### 5. 🖥️ Rahmenloser Full-Bleed-Startbildschirm & NORAD/X-COM UI-Stil (`game/index.html`, `game/title-screen.js`, `game/theme-90s.css`)
- Das verschachtelte kleine Start-Popup-Fenster wurde entfernt. Stattdessen begrüßt ein **rahmenloser Full-Bleed Cheyenne-Mountain-Startbildschirm** mit live animiertem Stargate-Ring, Sternenfeld, Sprachwahl, direktem **`▶ Weiterspielen`**-Einstieg (ohne Zwangs-Popup-Kette) sowie optionalem Intro-Start.
- Vereinheitlichtes NORAD/X-COM-Farbschema (Stahlblau, Cyan-Telemetrie, Messing-Gold) ohne den alten Grün-auf-Blau-Stilbruch.
