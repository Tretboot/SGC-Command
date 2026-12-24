<!-- Aktueller Stand & Release-Historie: siehe HANDOFF.md, ROADMAP.md und das aktuelle blog/captains-log-*.md (Titel bewusst ohne Versionsnummer). -->
> **Legal notice:** This is a strictly non-commercial fan project. Stargate is a registered trademark of MGM Studios / Amazon. No copyright infringement intended. This project is unofficial and is not affiliated with, endorsed by, or sponsored by MGM Studios, Amazon, or any Stargate rights holder.
>
> **License scope:** The AGPL-3.0-or-later license in this repository applies to the program code identified in [LICENSE](LICENSE). It does not grant any rights to Stargate, its universe, names, characters, settings, story elements, dialogue, trademarks, or any artwork, audio, screenshots, or other non-code material. Rights to third-party materials remain with their respective owners.

### SGC Command

An experimental, non-commercial fan-made tactical strategy game prototype. Manage the 28 subterranean levels of the Cheyenne Mountain Complex, assign room staff, lead SG teams through the Stargate to canonical planets, establish offworld colonies, research alien technology, fight turn-based tactical battles on hex/3D-voxel grids, and shape the story through branching dialogues and quest decisions — all in nine languages.

The project is built entirely with vanilla HTML5, CSS3, and modern JavaScript. It has **zero build steps** and requires **zero package installations** (`node_modules`), maintaining 100% offline portability: the release ritual ships a single ZIP package plus SHA-256 checksum (see `release/` and the GitHub Releases).

---

## 🎵 Live-Coding & The "Low Entry Barrier" Philosophy

At the heart of *SGC Command* is the belief that game audio should not be an inaccessible, pre-rendered black box. In this release, the Strudel live-coding sound engine is placed front and center:

* **Transparent & Visible Code:** The actual algorithmic code generating the drum grooves, acid basslines, and orchestral themes is displayed directly in the retro Winamp/SGC-AMP workstation.
* **Low Entry Barrier (*Niedrige Einstiegshürde*):** You do not need to be an expert audio engineer or a seasoned programmer to make music. By exposing readable mini-notation and providing real-time sliders, anyone can tweak sound parameters on the fly.
* **Algorithmic Mutation (`🧬`):** With a single click on the Mutation button, the underlying Strudel pattern mutates its rhythm and pitch vectors while preserving musical structure. It invites players to be creative, play with code as a creative medium, and build custom remixes tailored to their mission.
* **Hardware WebMIDI Learn:** Plug in any physical MIDI controller (such as an Akai MPK Mini or Novation Launchkey) and turn hardware knobs to tweak resonance, filter cutoff, or tempo live as your squad dials through the gate.

---

## Quick Start / Play

Open [`index.html`](index.html) or [`game/index.html`](game/index.html) directly in any modern web browser. No server, node environment, or build tool is required:

```text
Double-click index.html (or game/index.html)
```

If your browser restricts local file operations or you prefer a local HTTP server:

```powershell
python -m http.server 8080 --directory game
```

Then navigate to <http://localhost:8080> in your browser.

The opening cinematic starts upon first launch and can be replayed anytime via the menu (`ESC`). All campaign progress, customized keybindings, language settings, and window positions are saved locally in the browser's `localStorage`.

**Download & Releases:** The current offline package is `release/SGC-Command-0.57.zip` (checksum: `release/SGC-Command-0.57.zip.sha256`), linked from the portal's download panel. Every release is additionally published as a GitHub Release with ZIP + checksum attached: <https://github.com/Tretboot/SGC-Command/releases>.

---

## 📸 Screenshots & Promo Art

| | |
|---|---|
| ![SG-1 before the Stargate](blog/screenshots/promo_sg1_vor_dem_tor.png) | ![Ha'tak hangar](blog/screenshots/ship_hatak_hangar.png) |
| **SG-1 before the active Stargate** — Blender boxel promo shoot | **Ha'tak mothership** — boxel kit with Blender-verified proportions |
| ![Fleet lineup](blog/screenshots/ship_fleet_lineup.png) | ![Portal](blog/screenshots/ui_portal.png) |
| **Fleet lineup** — F-302 · Death Glider · Al'kesh · Ha'tak · BC-304 | **The web portal** — game player, database, sound lab, downloads |

All ship art is generated from a **Blender-MCP modelling loop** (model in Blender → viewport screenshot → proportion fix → port to `game/voxel-assets.js` boxel kits). The same loop powers the in-game **3D hangar** (🛠 button per ship in Department 5 / Space Command): orbit camera, drag-to-rotate, pulsing naquadah glows — pure code, zero binary assets.

## Features & Subsystems

### 1. Retro Winamp SGC-AMP & Roland TR-808 Live Studio (`game/sound.js`, `game/ui.js`)
* **SGC-AMP v2.80 Chassis:** Authentic 90s titanium-bevel audio deck with green phosphor LCD display, live WebAudio oscilloscope waveform, and 28-band spectrum visualizer.
* **Compact & Resizable Window:** Starts at a tidy, ergonomic width and features smooth CSS resize handles (`resize: both`) with automatic persistence in `localStorage`.
* **Roland TR-808 Engine:** Dedicated deep kick drum, crisp snare, and snappy hi-hats integrated with a Roland TB-303 acid bassline synthesizer.
* **16-Step Sequencer LEDs & Voice Badges:** Real-time visual feedback with sweeping step lights and neon indicator badges (`$KICK`, `$HAT`, `$SNARE`, `$BASS`, `$MELODY`).
* **DJ Sound Styles & Master FX Pad:** 1-click sound style presets (*Lo-Fi, Industrial Hard, Ambient Chill, Acid 303, Psytrance*) and interactive X/Y filter-delay pad.

### 2. SGC Laboratory & Research Tech Tree (Sub-Level 19)
* **Dedicated Research Window:** Accessible via the top header (`🔬`) or from the Level 19 Laboratory in base view.
* **Four Specialized Branches:**
  * 🌀 **Tor-Technologie (Gate):** Dial buffer optimizations, gate stabilization, and extraction speed.
  * ⚡ **Waffen & Taktik (Weapons):** Stunners, Zat'nik'tel, armor-piercing trinium munitions.
  * 🛡 **Schutzschilde & Panzerung (Shields):** Personal energy shields, squad shields, and Naquadah alloy reinforcements.
  * 🏛 **Antiker & Alien-Wissen (Ancient/Alien):** Crystal databases, healing matrix interfaces, and ZPM power conduits.
* **Mission RP Integration:** Completing tactical missions awards Research Points (+RP) directly to your scientific team.

### 3. SGC Infirmary & Medical Recovery Loop (Sub-Level 21)
* **Dr. Janet Fraiser's Sickbay:** Complete hospital screen on canonical Level 21 managing wounded squad members.
* **Five Distinct Treatment Pathways:** Bed Rest, Standard Medicine, Tretonin, Trauma Surgery, and Goa'uld/Ancient Cellular Regeneration.
* **Tactical Evacuation:** Downed teammates can be physically carried through the open Stargate (`extract()`) or saved via emergency withdrawal.
* **Hospital Crisis Events:** Canonical medical emergencies (viral outbreaks, nanite infections) requiring immediate triage decisions.

### 4. Internationalization & 9-Language Architecture (DE / EN / ES / FR / ZH / JA / RU / PT / AR)
* **Instant 1-Click Toggle:** Switch smoothly between German and English via the header button (`🌐 EN/DE`).
* **100% Comprehensive Coverage:** Every UI label, weapon tooltip, mission brief, tech description, dialogue, and daily debriefing log is localized with zero missing keys.

### 5. Triple-Mode Rendering Engine (`game/iso.js`)
* **Pixel-Voxel Mode:** 2:1 isometric projection with 3D voxel terrain columns, multi-tier city blocks, and 4-way camera rotation (`Q`/`E`).
* **ASCII-3D Mode:** Retro terminal rasterizer inspired by `asciiid` / `asciicker` with automatic 8-Bit chiptune sound mode.
* **Classic 2D Top-Down Mode:** High-contrast tactical overhead view.
* **Cycle Instantly:** Press hotkey **`V`** or click the header button at any time.

### 6. Narrative Integrity & Roster Management
* **Spoiler-Free Roster:** Unrecruited candidate dossiers are hidden from the personnel roster, allowing characters to be discovered organically as NPCs during storyline missions.
* **SG Teams (SG-1 to SG-5):** Assign personnel to specialized exploration and combat teams.
* **Commanders:** Switch between General George Hammond, Dr. Elizabeth Weir, and General Hank Landry, each providing unique base-wide strategic bonuses.

### 7. Rich Canonical Music & Stargate Fanfares
* **Stargate SG-1 Main Theme:** Authentic 165 BPM orchestral arrangement compiled into lightweight Strudel voices.
* **C&C Hell March Industrial Remix:** High-tempo cyber-metal combat track.
* **Midnight Lo-Fi Chillhop Remix:** Warm Rhodes piano and vinyl dust groove for peaceful base building.
* **Stargate Atlantis Theme & Asgard Theme:** Heroic Pegasus galaxy fanfare and ancient mystical flute harmonies.
* **Funeral Memorial & Promotion Fanfares:** Melancholic bugle for fallen heroes and celebratory fanfare for medal recipients.

### 8. Multi-Slot Savegame System & Cookie-Clicker I/O (`game/engine.js`, `game/ui.js`)
* **3 Persistent Slots:** Manage multiple campaigns across Slots 1, 2, and 3 with timestamp, day counter, and commander inspection.
* **Cookie-Clicker Style Base64 Export/Import:** Copy/paste your entire save state as a compact Base64 text string with 1-click clipboard integration.
* **JSON File Backups:** Download and restore `.json` state archives for easy offline backup.
* **Instant Test Presets:** Jump straight into key scenarios without grinding:
  * `fresh`: Day 1 campaign kickoff with General Hammond.
  * `research_lab`: Samantha Carter with Level 19 Lab, 180 RP, and Gate tech unlocked.
  * `medbay_crisis`: Dr. Janet Fraiser triage scenario with wounded soldiers and stocked medicines.
  * `endgame`: General Landry with 9 advanced technologies and colonies on Abydos and Planet Alpha.

### 9. 4×2 Gateroom & Cheyenne Mountain Cutaway (`game/base.js`, `game/engine.js`)
* **Two-Story Gateroom Silo:** Expands to an imposing 4×2 chamber across Level 28 & 27 with concrete blast walls, Naquadah ring, 9 glowing orange chevrons, animated cerulean water event horizon shimmer, and armed SF guards. Clicking opens the Star Map directly.
* **Level 28 Kontrollraum:** Dialing computer with 3 CRT status monitors and Chief Master Sergeant Walter Harriman. Clicking triggers the canonical radio quote (*"Chevron 7 locked!"*).
* **Level 27 Briefing Room:** 8-seat conference table overlooking the gate silo with tactical map projection.
* **Level 28 MALP Staging:** Treaded MALP exploration probes and supply crates.

### 10. Tactical Guard Stance, Auto-Battler & Auto-Resolve (`game/combat.js`, `game/ui.js`)
* **Wache & Reaktionsfeuer (Guard Stance):** SG units can spend remaining AP to assume guard stance (`Key O`), reserving reaction fire for moving enemies and gaining a **+15% defensive evasion bonus** when attacked.
* **In-Combat Auto-Battler:** Toggle `[ 🤖 Auto-Kampf ]` to watch squad members heal with medkits, prioritize enemy targets, flank through cover, or establish overwatch positions autonomously.
* **Mission Auto-Resolve (Schnellkampf mit Prognose):** One-click simulated resolution with squad-vs-enemy win chance forecast (e.g. `78%`) and injury risk display. Includes a -25% loot/XP penalty to reward manual play, with story and boss missions locked out.

---

### 11. Service Record — XP Log, Ranks & Medals (`game/engine.js`, `game/ui.js`)
Every XP event (mission, first blood, training) is logged with its source into a rolling `S.xpLog`; the 📊 **Dienstbericht / Service Record** modal shows per soldier: rank ladder (Recruit → Colonel, from level), XP progress bar, the four skills (command/defense/science/medicine), lifetime kills & missions and derived medals (Gold/Silver Star, Campaign Ribbon, Veteran Badge…). Savegames migrate automatically.

### 12. 3D Hangar & Boxel Fleet (`game/gl3d.js`, `game/space-combat.js`, `game/voxel-assets.js`)
Five ships (Ha'tak, Death Glider, Al'kesh, F-302, BC-304) exist as boxel voxel kits generated from Blender-MCP exports (`SHIP_VOX`). `GL3D.renderHangar()` draws them on a lit landing pad with an orbit camera; the Space Command modal opens a drag-to-rotate 3D hangar viewer per fleet ship and per enemy signature.

## Academic AI Study (Universität Osnabrück)

This repository originated as an empirical research case study exploring iterative pair-programming and autonomous multi-agent software engineering at **Universität Osnabrück** (Cognitive Science & Computer Science). 

The codebase was iteratively developed, architected, and debugged across multiple distinct model generations:
1. **Phase 1 (Gemini 4 Argon):** Mathematical foundations of 2:1 isometric projection, ray-to-diamond tile picking, CP437 ASCII rasterization, and core loop.
2. **Phase 2 (Claude 3.5 / 5.5 Sonnet):** Engine stabilization, procedural WebAudio sample bank synthesis, inventory and crafting systems, and Hammond's clipboard personal management.
3. **Phase 3 (Gemini 3.8 Flash):** Standard MIDI parser, Krumhansl-Schmuckler key detector, live-coding remix bridges, procedural mission song generator (`SONGGEN`), persistent colonies, controller rumble, and web hub.
4. **Phase 4 (Qwen 3.8 27b / Qwen 3.5 122b A10B-FP8 / Commander Qwen):** Early project directives, walk animations, documentation audits, repository hygiene, and foundational i18n architectures via virtUOS Kiwi.
5. **Phase 5 (Claude Opus 5.5):** Infirmary (Ebene 21), medical treatment loop, tactical downed-evacuation, SGC incidents, leveleditor, and complete i18n architecture refactoring.
6. **Phase 6 (Gemini 3.8 Flash High):** Canonical 2×2 Gateroom layout in far-left corner (Level 28 & 27), Walter Harriman control room, briefing room, General's office, Level 28 tactical defense map (`MAPS.sgc`) & Foothold mission, in-combat audio/SGC-AMP access, autobattler watch mode with dynamic camera tracking, canonical expansion to 47 planets & 32 missions, 3 new Strudel remixes, and sticky sidebar polish.
7. **Phase 7 (Gemini 4 Argon · Claude Opus 5.5):** Release 0.37 "Chevron 8: Die dritte Dimension" — zero-dependency 3D-WebGL engine (`game/gl3d.js`, `PIXEL ⇄ ASCII ⇄ 3D-GL ⇄ 2D`), 9-language i18n with 100% key coverage, 55 planets & 51 missions with guaranteed playability, jukebox/codevault progression, armory/workshop/storage quartermaster window, canonical Cheyenne Mountain tunnel entrance, 3D hex tactics with full zoom, free 360° orbit camera and gate-emergence intro.
8. **Phase 8 (Qwen 3.8 / 3.5):** 0.37 finalization pass — release audit, repository hygiene (`.gitattributes`, folder naming), documentation sync and release packaging (captain's log 038 postmortem).
10. **Phase 10:** Release 0.40 „Chevron 9: 3D-Kanon & Planeten-Biome" — WebGL 3D procedural meshes (extruded Stargate + DHD + Kawoosh, pyramids, pines, magma rivers, fog), 11 SG-1 canon planet biomes across all 55 worlds, canon weapons & gear (FN P90, Kull Disruptor, Kara Kesh, Asgard ARG, C4, GDO, Tretonin, Zat 2-shot rule), 391/391 tests green.
11. **Phase 11:** Release 0.41 „Voxel-3D, Raumkämpfe, SGC-Abteilungen & Unified SoundEngine" — **3D-Voxel WebGL default everywhere**, **Xenonauts-2 style Real-Time-With-Pause Space Combat** (`game/space-combat.js`), **5 Canon SGC Departments + Desk Stack + Level-27 Briefing Room + 5-Step Tutorial** (`game/departments.js`), **8 Original 4-Stage Dynamic Planet-Biome Themes** (`game/planet-themes.js`), and the **Unified SoundEngine** (`game/soundengine.js`: warm mastering bus, 8-rack Live Instrument Shuffle, 3 embedded Stargate MIDIs, ported Solo Wing 1990 Amiga 4-Ch `.MOD` engine).
12. **Phase 12:** Release 0.42 „Tactical Overhaul: 3D-Hex, Destructible Voxels, MALP Recon & XCOM Feel" — **Unified WebGL 3D for BOTH Hex (`H`, true 3D Hex Prisms) and Square grids**, multi-part **3D Voxel Architectural Asset Kit** (`game/voxel-assets.js`: Viking longhouses, medieval castles with banners, stepped pyramids, Ha'tak/Asgard/SGC ship interiors, smoking crashed Goa'uld wrecks, 3D MALP rover, glowing discovery PoIs), **progressive destructible voxel terrain & buildings** (`t=3 → 2 → 6 → 0` + flying 3D voxel debris), **3-tier Fog of War**, **controllable MALP-1 Recon Rover** with `[S]` Radar Scan Pulse (`+15%` hit bonus), **XCOM 2 / Into-the-Breach hover tactical forecasts** (movement path, cover shields, exact Hit-% / Damage / Flanking cards), smooth unit interpolation, and a decluttered XCOM-style combat command bar.
13. **Phase 13 (current):** Releases 0.49–0.57 — Blender-MCP asset polish (Death-Glider crash site, Viking longhouse detailing, shaded 3D planet spheres), branching dialogue system (`content/dialogue-trees.js`) with bilingual quest texts and quest decisions, tactical planet levels from the P1 candidate (`content/planet-levels.js`), UX/logic fixes (day-end flow, fullscreen safe insets, colony visits), MOD sample mixer with original Amiga-style patterns and user `.mod` import (`game/mod-mixer.js`, no third-party samples), progression pass (near-empty star map, discovery via mission victory or MALP probing, blueprint gating), release ritual revived (ZIP + SHA-256 + GitHub Releases), and a language pass completing all visible UI in 9 languages (790/790 tests green).

## ♥ Special Thanks & Credits

- **HUGE THANKS TO SWITCH ANGEL** — For pioneering live-coded Strudel synthesis, open community techniques (`acidenv`, `rlpf`, `trancegate`, `blockArrange`, `dly`, `glide`, `strum`, `bend`), and inspiring the entire live-coding audio engine of *SGC Command*! We intentionally trimmed our vault down to 4 curated homage tracks (including *In The Beginning*) while composing 8 original dynamic planet themes, and Switch Angel's inspiration remains at the heart of `game/soundengine.js`.
- **Strudel / TidalCycles & Superdough Contributors** — For making live algorithmic music accessible directly in the browser.
- **Solo Wing 1990** — For the zero-dependency Amiga Paula 4-Channel ProTracker `.MOD` replay engine and multi-instrumentation shuffle concept.
- **David Arnold & Joel Goldsmith** — For the unforgettable musical legacy of Stargate.
9. **Phase 9:** Release 0.39 „Blue Monday" — 80s/90s hit jukebox with 7 unlockable vault tracks (Blue Monday + Confusion ×3 from MIDI transcriptions, 3 style homages), „Stand Orders" generated song struck, `switch-angel/` source folder removed, 391/391 tests (captain's log 039).

For full research notes and documentation, see [`blog/uni-osnabrueck-ai-study.md`](blog/uni-osnabrueck-ai-study.md) and the comprehensive [Captain's Log Series](blog/).

---

## Project Structure

| Directory / File | Description |
|---|---|
| [`index.html`](index.html) / [`hub.html`](hub.html) | Unified Web Hub & Portal (Game launcher, Lore Wiki, Captain's Log archive) |
| [`game/`](game/) | Playable game engine (`index.html`, `engine.js`, `combat.js`, `base.js`, `iso.js`, `sound.js`, `midi.js`, `ui.js`, `window-manager.js`, `gl3d.js`, `voxel-assets.js`, `mod-mixer.js`, `onboarding.js`) |
| [`game/i18n.js`](game/i18n.js) & [`game/i18n-game.js`](game/i18n-game.js) | 9-language internationalization system and string tables (DE / EN / ES / FR / ZH / JA / RU / PT / AR) |
| [`game/vendor/strudel-web.js`](game/vendor/strudel-web.js) | Local, standalone `@strudel/web@1.3.0` live-coding audio bundle |
| [`blog/`](blog/) | Complete Captain's Log development archives (001–059) and university study documentation |
| [`content/`](content/) | Game content modules: quests, branching dialogue trees, planet levels, dynamic i18n strings |
| [`release/`](release/) | Release packages per ritual (ZIP + SHA-256 checksum file) |
| [`tools/leveleditor.html`](tools/leveleditor.html) | Standalone tactical isometric mission and level editor |
| [`wiki/`](wiki/) | SGC lore database, planet telemetry, weapons, and colony specs |
| [`test-browser.js`](test-browser.js) | Comprehensive automated headless browser test suite |

---

## Automated Testing

Run the full automated test suite using Node.js:

```powershell
node test-browser.js
```

All 961 automated tests run in a headless mock DOM environment without any third-party dependencies, verifying math projections, 3D-WebGL rendering (base, colonies, orbit camera, gate intro), 3D hex zoom & picking, audio synthesis, MIDI analysis, combat state transitions, hospital recovery, research tree mechanics, autobattler AI with camera tracking, auto-resolve simulations, Level 28 tactical map, dialogue branching & quest decisions, tactical planet levels, MOD-mixer lanes, progression gating (discovery / blueprint gates) and 9-language string parity across explicit per-language keys.

---

## License

The code in this repository is licensed under the **GNU Affero General Public License v3.0 or later (AGPL-3.0-or-later)**; see [LICENSE](LICENSE). Integrated third-party components (`obelisk.js`, `asciiid`, `asciicker`) remain subject to their respective MIT licenses. Special thanks to the Strudel live-coding community and Switch Angel for inspiring the algorithmic sound engine.
