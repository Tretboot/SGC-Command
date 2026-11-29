# Captain's Log 040 — SGC Command 0.40 („Chevron 9: 3D-Kanon & Planeten-Biome“)

**Datum:** 2026-11-29  
**Modell-Schicht:** Gemini 4 Neon (High) · Pair-Programming mit Kapitän Tretboot  
**Tests:** **391/391 grün** (`node test-browser.js`, +14 neue v0.40-Prüfungen) · **Zero-Dependency · 100 % Offline · < 1,44 MB Floppy-Budget**

---

## Was neu ist in 0.40 („Chevron 9: 3D-Kanon & Planeten-Biome“)

### 1. WebGL-3D-Engine massiv aufgewertet (`game/gl3d.js` + `game/iso.js`)
- **Kritischer 3D-Bug gefixt:** `gl3d.js` rief `_isoBiomePalette(C.theme)` auf, das bisher gar nicht existierte — dadurch fielen im 3D-WebGL-Modus *alle* Planeten auf generisches grünes Gras zurück! Jetzt existiert `_isoBiomePalette()` in `game/iso.js` und bedient **alle 11 Serien-Kanon-Biome** konsistent in Pixel-Voxel, ASCII-3D und WebGL-3D.
- **Echte 3D-Prozedural-Meshes im GPU-VBO (`pushPyramid`, `pushCylinder`, `pushStargateMesh`):**
  - **Extrudiertes 3D-Stargate** mit Tiefe, rotierendem innerem Glyphenring, **9 einzeln einrastenden 3D-Chevrons** beim Gate-Emergence-Intro, Stufenpodest, **3D-DHD-Konsole mit leuchtender roter Mitte** und animiertem 3D-Ereignishorizont/Kawoosh-Kegel!
  - **Biom-spezifische 3D-Architektur & Natur:** Abydos-Sandsteinpyramiden & Obelisken, Ha'tak-Goldpyramiden, Proclarush-Obsidianspitzen & pulsierende **Magmaflüsse**, Cimmeria/Chulak-3D-Nadel-/Dschungelbäume (Stamm + Pyramidenkrone), Kheb-Zen-Pagodendächer, Tollana-Kristalltürme & Ionenkanonen, Dakara-Stufenzikkurate!
- **Aufgewerteter WebGL-Fragment-Shader:** Dual-Light (Sonne + Rim + Hemisphären-Ambient) + **Biom-getönter atmosphärischer Entfernungsnebel** (`uFogColor`, `uFogDensity`) + Biom-Wetterpartikel (aufsteigende Vulkanglut, Wüstensand, Cimmeria-Schnee, Kheb-Glühwürmchen, Sternenfeld).
- **Kanon-Waffen-FX in 3D:** gezackte cyanfarbene **Zat'nik'tel-Blitze**, leuchtende orange **Ma'Tok-Stabwaffen-Plasmabolzen**, violette/goldene **Disruptor-Wellenringe** und expandierende **C4-Explosions-Druckwellen**.

### 2. Alle 55 Planeten & Level-Generierung an den SG-1-Serien-Kanon angepasst (`game/engine.js`, `game/combat.js`)
- **5 neue Kanon-Biome:** `volcanic` (Proclarush Taonas, Vorash, Delmak, Tartarus, Erebus), `nordic` (Cimmeria, Madrona, Camelot), `mystic` (Kheb, Nox, P7J-989), `tollan` (Tollana, Hebridan, Langara), `ancient` (Dakara, Vis Uban, P3R-272, P4X-639, Velona).
- **3 neue Kanon-Map-Templates (`MAPS`):** `volcanic` (Magmaflüsse + Basaltbrücken + Antiker-Kuppel), `temple` (Dakara-/Kheb-/Cimmeria-Tempelhof), `tollan` (symmetrische High-Tech-Plaza).
- **`PLANET_PROFILES` für alle 55 Planeten:** Jede Welt hat jetzt ihr eigenes Biom, Template, Fraktion (`jaffa`, `kull`, `replicator`), Seed und Kanon-Beutestück. 15 ikonische Story-Missionen (u. a. Cimmeria, Tollana, Vorash, Delmak, Tartarus, Kheb, Dakara, Camelot, Proclarush Taonas) sowie `getPlanetPatrolMission()` nutzen nun ihre authentischen Planetenlandschaften.
- **Kanon-Text-Korrekturen:** `Kheb` (`Oma Desala` statt `Grandma Desala`), `Ori-Welt` (`Priors` statt `Preta`), `Camelot` (`PX1-767`), `Vorash` (Vulkanödnis + Tok'ra-Kristalltunnel).

### 3. Erweitertes SG-1-Kanon-Arsenal (`game/engine.js`, `game/combat.js`)
- **Kanon-Waffennamen & 3 neue Waffen (+ Crafting-Rezepte):** `FN P90`, `SPAS-12 Shotgun`, `Beretta M9`, `Ma'Tok Stabwaffe`, plus neu **`Kull-Disruptor (TER)`** (+35 % vs Elites/Goa'uld), **`Kara Kesh (Handgerät)`** (ignoriert Deckung) und **`Asgard-Disruptor (ARG)`** (+45 % vs Replikatoren/Drohnen).
- **Zat'nik'tel Kanon-Regel:** 1. Treffer betäubt (`−1 AP`), **2. Treffer verursacht +50 % tödlichen Bonus!**
- **3 neue Kanon-Spezialitems (+ Rezepte):** **`💣 C4-Sprengladung`** (18 AoE-Schaden + sprengt Deckung + 3D-Blast-FX), **`📡 GDO & Iris-Code`** (+1 AP & +20 % Team-Trefferchance für 2 Runden), **`💉 Tretonin-Injektor`** (+25 HP & +1 Bewegung für 2 Runden).

---

## Verifikation & Release-Paket
- `node --check` für alle `game/*.js` + `test-browser.js`: **0 Fehler**
- `node test-browser.js`: **391/391 Prüfungen grün** (inkl. 9-Sprachen-i18n-Coverage 100 %)
- Release-Archiv: `release/SGC-Command-040.zip` (+ `.sha256`), unter dem 1,44-MB-Floppy-Budget.
