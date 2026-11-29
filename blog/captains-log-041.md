# Captain's Log 041 — SGC Command 0.41 („Voxel-3D, Raumkämpfe, SGC-Abteilungen & Unified SoundEngine“)

**Datum:** 2026-11-29  
**Modell-Schicht:** Gemini 4 Neon (High) · Pair-Programming mit Kapitän Tretboot  
**Tests:** **426/426 grün** (`node test-browser.js`, +35 neue v0.41-Prüfungen) · **Zero-Dependency · 100 % Offline · < 1,44 MB Floppy-Budget**

---

## Was neu ist in 0.41

### 1. 3D-Voxel WebGL als Standard + Terrassiertes Gelände + 3D-Wurmloch-Intro (`game/gl3d.js`, `game/iso.js`, `game/cinematic.js`)
- **3D-Voxel WebGL (`webgl3d`) ist ab sofort überall Standard** (`newGame()`, `getGfxMode()`). Alternative Modi (Pixel-Isometrisch, ASCII-3D, 2D Top-Down) sind sauber unter **ESC → ⚙ Erweitert · Grafik-Engine** aufgeräumt (Hotkey `V` funktioniert weiterhin).
- **Voxel-Pixel „Happy Medium“:** Alle 11 Planeten-Biome erzeugen jetzt echte **terrassierte Voxel-Höhenstufen (`baseZ`)** (Dünen, Vulkankalderen, nordische Fjord-Hügel, Dakara-Zikkuratstufen, Tollaner-Terrassen) mit feiner Pixel-Bevel-Kante, Kontaktschatten & erhöhten Einheiten-Projektionen.
- **Neues 3D-WebGL Stargate Opening Intro (`GL3D.renderIntroFrame`):** Kamerafahrt über die SGC-Rampe auf ein extrudiertes 3D-Stargate mit 7 einrastenden Chevrons, dramatischem **Kawoosh-Plasma-Flash** und anschließendem Flug durch einen **3D-Voxel-Wurmlochtunnel** (im ASCII-Modus bleibt das klassische ASCII-3D-Intro als Hommage erhalten).

### 2. Taktische Raumkämpfe im Xenonauts-2-Stil & Erdflotten-Hangar (`game/space-combat.js`)
- **Erdflotte (`S.fleet`) & Area-51-Hangar:** Start mit **2× F-302 Abfangjägern**, erweiterbar um **BC-303 Prometheus** (Asgard-Schilde) und **BC-304 Daedalus** (Asgard-Plasmastrahlen). Schiffe lassen sich bauen und reparieren.
- **Echtzeit-mit-Pause (RTwP):** Mit **`Leertaste`** jederzeit pausieren, per Klick taktische Wegpunkte setzen, Energie-Modus umschalten (*Balance / Antrieb / Waffen / Schilde*), mit **`R`** die **Ausweichrolle** (1,4 s Ausweich-Frames auf Cooldown, Treibstoffkosten) zünden und mit **`M`** oder Auto-Lock **Naquadah-Raketen** im 90°-Vorwärtskegel abfeuern!
- **Auto-Gefecht & Absturzstellen-Loop:** Routine-Kontakte (Todesgleiter, Al'kesh, Ha'tak) lassen sich per **Auto-Gefecht** abwickeln. Jedes abgeschossene Goa'uld-Schiff erzeugt eine **Absturzstellen-Bodenmission (`S.crashSites`)**, zu der SG-1 per Stargate ausrücken kann!

### 3. 5 SGC-Abteilungen, Hammonds Schreibtisch, Briefing Room & 5-Schritte-Tutorial (`game/departments.js`)
- **5 kanonische Abteilungen (`getDepartmentStatus()`):** Torraum/Ops (Harriman) · Wissenschaft/Labor (Carter) · Technik/Waffenkammer (Siler) · Krankenstation (Dr. Fraiser) · Weltraum-Kommando (Col. Pendergast).
- **Hammonds Tagesmappe (`🗂` & vor `▶ Tag beenden`):** Zeigt vor dem Tageswechsel übersichtlich alle offenen Posten der 5 Abteilungen mit 1-Klick-Sprung – genau wie der tägliche Aktenstapel auf General Hammonds Schreibtisch.
- **Ebene-27 Briefing Room (`showMissionBriefingRoom`):** Jede Story-, Patrouillen- und Absturzstellen-Mission startet mit einer Einsatzbesprechung inkl. Porträts und **3 echten taktischen Einsatzbefehlen** (*Direkter Vorstoß +12 % Schaden* / *MALP-Aufklärung +15 % Ausweichen* / *Stealth-Infiltration +1 Start-AP*).
- **Interaktives 5-Schritte-SGC-Tutorial (`showTutorialStep`):** Führt neue Kommandanten kompakt durch Abteilungen, Basenbau, Forschung/Arsenal, 3D-Voxel-Kampf und Raumkämpfe (jederzeit im ESC-Menü abrufbar).

### 4. Unified SoundEngine (`game/soundengine.js`), 8 dynamische Planeten-Themes (`game/planet-themes.js`) & MIDI/MOD-Shuffle
- **`game/switch-angel.js` abgelöst durch `game/soundengine.js`** – mit **riesigem, prominentem Dankeschön an Switch Angel** in Credits, SGC-AMP und README! Der Codevault-Anteil wurde respektvoll von 20 auf **4 kuratierte Tracks** (*In The Beginning*, *Autotomatone*, *Amen Infinity*, *Extra Slippy*) verschlankt.
- **8 originale 4-Stufen-Planeten-Themes (`game/planet-themes.js`):** Abydos, Chulak, Cimmeria, Kheb, Tollana, Proclarush Taonas, Dakara und Earth Orbit — jedes mit **4 echten dynamischen Eskalationsstufen** (Recon → Kontakt → Gefecht → Climax), die sich im Einsatz automatisch entwickeln.
- **Solo-Wing-1990-Port & Live-Instrument-Shuffle:**
  - **Studio-Mastering-Bus (`SGC_MASTERING`):** Warmer Low-/High-Shelf-EQ + DynamicsCompressor-Glue-Limiter für satten, verzerrungsfreien Sound.
  - **3 eingebettete Stargate-MIDIs (`game/midi-data.js`):** *Stargate SG-1 Main Theme*, *Stargate Atlantis Pegasus Overture* (BitMidi) und *Stargate 1994 Main March* (BitMidi) im neuen **Multi-Timbral WebAudio MIDI Player (`SGC_MIDI_PLAYER`)** mit Dual-Oscillator-Unisono.
  - **Amiga ProTracker 4-Kanal `.MOD` Engine (`SGC_MOD_PLAYER`):** Portiert aus *Solo Wing 1990* inkl. prozeduralem *SGC Cheyenne Gate .MOD*, Paula-Filter, Sample-Shuffle und **Dateiupload für eigene `.mid`- & `.mod`-Dateien**!
  - **8 Live-Instrumenten-Racks (`SGC_SHUFFLE`):** *Stargate Symphonic, Cheyenne Synthwave, Amiga Paula, Acid 303, Asgard Crystal, 8-Bit Chiptune, Hell March Industrial, Midnight Bunker Lo-Fi* — per Klick oder **Auto-Shuffle alle 4 Takte** live während MIDI, MOD & Strudel umschaltbar!

---

## Verifikation & Release-Paket
- `node --check` für alle `game/*.js`: **0 Fehler**
- `node test-browser.js`: **100 % grün** (inkl. 9-Sprachen-i18n-Coverage 100 %)
- Release-Archiv: `release/SGC-Command-041.zip` (+ `.sha256`), klar unter dem **1,44-MB-Floppy-Budget**.
