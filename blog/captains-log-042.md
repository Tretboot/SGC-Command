# Captain's Log 042 — SGC Command 0.42 („Tactical Overhaul: 3D-Hex, Zerstörbare Voxels, MALP & XCOM-Feel“)

**Datum:** 2026-11-29  
**Modell-Schicht:** Gemini 4 Neon (High) · Pair-Programming mit Kapitän Tretboot  
**Tests:** **441/441 grün** (`node test-browser.js`, +15 neue v0.42-Prüfungen) · **Zero-Dependency · 100 % Offline · < 1,44 MB Floppy-Budget**

---

## Was neu ist in 0.42 (Game-Design-, Architektur- & UX-Pass)

### 1. Echtes WebGL-3D für BEIDE Raster — Hex (`H`) UND Quadrat (`game/gl3d.js`, `game/hex-render.js`, `game/iso.js`)
- **Kritischen Hex-3D-Blocker behoben:** Bisher fing `hex-render.js` im Hex-Modus `renderCombat()` ab und zeichnete 2D-Hexes, wodurch WebGL 3D beim Einschalten von Hex verschwand.
- **Echte 3D-WebGL-Hex-Prismen (`GL3D.pushHexPrism` + `GL3D.tileToWorld`):** `GL3D.renderCombat()` rendert jetzt **6-eckige 3D-WebGL-Hex-Prismen** im Hex-Modus UND **4-eckige 3D-Voxels** im Quadrat-Modus — live per Taste **`H`** umschaltbar inklusive pixelgenauem 6-Eck-/4-Eck-Polygon-Picking (`_pointInPoly`).

### 2. 3D-Voxel-Architektur-Baukasten (`game/voxel-assets.js`)
Mehrteilige, prozedurale 3D-Voxel-Modelle ohne MB-schwere Texturen:
- **Wikinger-Langhäuser** (Cimmeria / Nordic): Steinsockel, Holzwände, Spitzdach mit Firstbalken, warme Fenster, Kamin.
- **Mittelalter-Burgen & Zinnen-Türme** (Camelot / Nordic): Grauer Wehrturm, Schießscharten, 4 Zinnen und wehendes Banner.
- **Stufen-Pyramiden & Goa'uld-Tempel** (Abydos): 3-stufige Sandstein-/Gold-Terrassen, Pyramidion-Spitze & flackernde Feuerschalen.
- **Raumschiff-Inneres** (Ha'tak, Asgard, SGC): Goldgerippte Goa'uld-Schotten mit leuchtenden Hieroglyphen-Konsolen, kristalline Asgard-Pylonen, NORAD-Panzerstahlschotten mit Warnstreifen.
- **Kheb Zen-Pagoden, Tollaner Kristall-Türme & Antiker-Monolithe**.
- **Abgestürzte Goa'uld-Wracks (`pushCrashedWreck3D`):** Rauchender Krater, zerbrochener Gleiter-/Al'kesh-Rumpf, flackerndes 3D-Feuer & leuchtender bergbarer Naquadah-Kern.

### 3. Zerstörbare Voxel-Landschaft, 3-Stufen Fog of War & Steuerbarer 🤖 MALP-1 (`game/combat.js`)
- **Progressive Voxel-Zerstörung (`damageVoxelTile`):** Gebäude (`t=3`) brechen unter Beschuss/C4 in **Ruinen (`t=2`)** ein → zerbröseln zu **Schutt (`t=6`)** → werden zu **offenen Kratern (`t=0`)** mit fliegenden **3D-Voxel-Trümmern (`C.debris`)**, Screen-Shake und sofortiger Sichtlinien-/Deckungs-Neuberechnung. Auch verfehlte Schüsse schlagen ins umliegende Voxel-Terrain ein!
- **3-Stufen Fog of War (`updateFogOfWar`):** Unbekannt (dunkler Nebel) → Erkundet (gedimmtes Gedächtnis) → Aktive Sichtlinie (voll beleuchtet). Gegner bleiben im Nebel verborgen, bis SG-1 oder der MALP sie aufspürt!
- **Steuerbarer 🤖 MALP-1 Aufklärungs-Rover:** Spawnt auf jeder Gefechtsmission am Stargate (`3 AP`, `Bewegung 7`, `Sicht 8`), blockiert nie die Extraktion und besitzt **`[S] 📡 MALP-Radar-Scan`** (Radius 10: deckt Nebel, versteckte PoIs und Gegner auf + gewährt **`+15 % Trefferchance`** für 2 Runden!).
- **Entdecker-PoIs & Absturzstellen-Beute:** Gefixtes `spawnBattlefieldLoot` nach Kartenerstellung + fette Bergungsbeute am 3D-Wrackkern (`+110 Erz, +75 Tech, +35 RP` + seltene Waffe).

### 4. XCOM 2 / Into-the-Breach UI/UX & „Game Feel“ Juice (`game/gl3d.js`, `game/ui.js`)
- **Prädiktive Hover-Vorschau (Nie wieder blind klicken!):**
  - Hover auf Bewegungsfeld → leuchtender **Bewegungspfad** + **Deckungs-Schild-Vorschau** (`🛡🛡 VOLLE DECKUNG +40%` / `🛡 HALBE DECKUNG +20%` / `⚠ OFFENES FELD`).
  - Hover auf Gegner → **Laser-Sichtlinie** + schwebende Trefferkarte (`74% TREFFER · 11–16 DMG`, `FLANKIERT +15%`, `📡 +15%`, `⚡ 2. ZAT TÖDLICH!`).
  - Hover auf zerstörbare Wand/Deckung → `💥 ZERSTÖRBAR (XX HP) · KLICK`.
- **Sanfte Bewegungs-Interpolation** (`_animFrom` Cubic-Ease-Out), **Screen-Shake**, **3D-Trümmer** und **schwebende Welt-Popups** (`-16`, `DANEBEN`, `💥 BRESCHE!`, `📡 MARKIERT`).
- **Entschlackte XCOM-Kommandoleiste (`renderCombatUI`):** Klickbare Squad-Chips inkl. `🤖 MALP-1` mit Live-AP-Punkten, Deckungs-Status-Pill, nummerierte Hotkeys **`[1] Wache`, `[2] Spezial`, `[S] MALP-Scan`, `[3] Feldbau`, `[4] Warten`, `[H] ⬡ 3D-Hex`** und markanter **`RUNDE BEENDEN`**-Button.
