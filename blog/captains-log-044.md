# Captain's Log 044 — SGC Command 0.44 („Timekeepers-Lehren: Null verlorene Klicks, 3D-Animationen, Cineastischer Auto-Kampf & 4-Betten-Krankenstation“)

**Datum:** 2026-11-29  
**Release:** `v0.44` · **Tests:** 477/477 grün (`node test-browser.js`, 2× in Folge, 0 Fehler) · **Floppy-Budget:** `< 1,44 MB` (`release/SGC-Command-044.zip`)

---

## Lehren aus *Stargate: Timekeepers* & XCOM & Indie-Taktik-Best-Practices

Nach Auswertung der negativen Reviews von *Stargate: Timekeepers* (unzuverlässige Klicks, steife Animationen, Softlocks/Blockaden, unübersichtliche Menüs) und XCOM- & Indie-Taktik-Designregeln wurde das gesamte Spiel gezielt gehärtet und aufpoliert:

### 1. 🖱️ Null verlorene Klicks & Reaktionsschnelle UI (`game/ui.js`, `game/space-combat.js`, `game/window-manager.js`)
- **Ursache 1 (3D-Canvas Drag-Jitter):** Die Drag-Schwelle lag bei nur 6 px Manhattan-Distanz und setzte sofort `setPointerCapture`, wodurch leichte Mausbewegungen beim Klicken Klicks schluckten (`C.justPanned`). Neu: **14 px euklidische Drag-Schwelle**, `setPointerCapture` erst nach echtem Drag-Start und zeitbegrenztes `C._justPannedAt`.
- **Ursache 2 (60-FPS-`innerHTML`-Kill im Space-HUD & Combat-UI):** `updateSpaceCombatHud()` ersetzte bisher 60× pro Sekunde sämtliche Buttons im DOM — Klicks zwischen `mousedown` und `mouseup` gingen ins Leere. Jetzt trennt das Space-HUD statische Steuerbuttons (`_lastSpaceHudKey`) von `#space-telemetry` (`textContent`). Ebenso schützt `_uiPointerDownInCombatBar` die Taktikleiste vor Hintergrund-Rebuilds während eines Klicks.
- **Ursache 3 (Modal-Backdrop & Drag-Offset):** Modals schließen bei Klick auf den Hintergrund nur noch, wenn sowohl `pointerdown` als auch `click` direkt auf dem Backdrop stattfanden (`_modalBackdropDown`). Der `window-manager.js`-Verschiebe-Offset wird beim Schließen sauber zurückgesetzt.

### 2. 🎬 Deadlock-freier, cineastischer Auto-Kampf (`game/combat.js`, `game/gl3d.js`, `game/ui.js`)
- **Ursache des Festfressens behoben:** Früher starteten `nextUnit()` und `runAutoBattleTurn()` konkurrierende `setTimeout`-Ketten, und MALP-1 oder blockierte Laufwege konnten ohne AP-Verbrauch endlos steckenbleiben.
- **Neuer Auto-Battler:** Ein einziger zentraler Timer (`C._autoTimer`), harter **AP-Fortschritts-Watchdog**, BFS-Wegfindung (`pathStep`) um Wände, Anti-Oszillation (`_lastPos`), smarte MALP-Aufklärungs-KI (Radar-Scan + PoIs) sowie automatisches Weiterblättern bei Feld-Banter.
- **Cineastische Präsentation:** Breites taktisches **Aktions-Banner** oben im 3D-Viewport (`🎬 COL. JACK O'NEILL · FN P90 → JAFFA`), flüssige Kamera-Verfolgung mit sanftem 3D-Zoom-Impuls bei Schüssen und Geschwindigkeits-Schalter **`⏩ 1× / 2×`**.

### 3. 🧍 Echte 3D-Blickrichtung & Figuren-Animationen (`game/gl3d.js`, `game/voxel-assets.js`, `game/combat.js`)
- `GL3D.rotateBatchAroundY()` dreht sämtliche 3D-Voxel-Vertices und Lichtnormalen jeder Figur und des MALP-Rovers **geschmeidig in ihre tatsächliche Lauf-/Zielrichtung (`unit.facing`)**, inklusive Richtungs-Chevron am Sockelring.
- Neue prozedurale 3D-Animationen: gegenläufiger Bein- & Arm-Schritt-Schwung, **Waffen-Rückstoß + 3D-Mündungsfeuer** (`_fireT0`), **Treffer-Zucken** (`_hitT0`) und angehobene Overwatch-Anschlaghaltung.

### 4. 🛠 Überarbeitetes Crafting & Waffenkammer (`game/ui.js`)
- Neue **Kategorie-Filter** (`Alle`, `✔ Baufertig`, `🔫 Waffen`, `🛡 Rüstungen`, `✚ Taktik`), grün/rot markierte **Ressourcen-Pills** mit eigenem Bestand, klare Waffenwerte (DMG / Treffer-% / Reichweite), **Direkt-Ausrüsten-Dropdown** direkt auf jeder hergestellten Bauplan-Karte sowie **1-Klick-Sprung zur fehlenden Forschung (`🔬 Forschung öffnen`)**.

### 5. 🏥 Visuelle 4-Betten-Krankenstation & Bidirektionale Roster ⇄ Raum-Zuweisung (`game/engine.js`, `game/ui.js`)
- **4 Betten pro gebauter Krankenstation (`ROOMS.medbay.staff = 4`):** Jeder gebaute MedBay-Raum stellt ein visuelles 4-Betten-Stationsraster dar. Belegte Betten zeigen den **liegenden Patienten mit Portrait, Decke, EKG-Puls, HP-/Erschöpfungs-Balken** sowie 1-Klick-Behandlung & Entlassung; freie Betten bieten ein direktes **`+ SG-Mitglied ins Bett legen`**-Dropdown.
- **Bidirektionale Zuweisung:** Personal und Patienten können ab sofort **sowohl im Roster** (Raum-Dropdown mit freier Kapazität + Schnellbuttons `🛏 Ins Krankenbett` / `🎓 Training`) **als auch direkt in jedem Basis-Raum** (`+ Personal zuweisen` / `✕ Abziehen`) stationiert werden.
