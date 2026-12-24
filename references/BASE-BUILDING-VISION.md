# SGC Command — Basenbau-Vision „Outpost" (Spinoff-Qualität, Doku P0)

**Stand:** Nacht-Pass N8, 24. Dez 2026 (lokal, unbenannt/released-frei)
**Auftrag:** „Fast besser als ein eigenes Spinoff — eine Basis, bei der man wirklich bei 0 anfängt, Fallout-Shelter-Style, auf neuem Planeten langsam aufbauen. Basenbau wie Dune 2 / Command & Conquer, aber simpel; der Bau erzeugt dann auch die Map für Missionen; à la UFO base defense."

## 1. Referenzen (Mechanik-DNA)

| Spiel | Was wir übernehmen | Was wir weglassen |
|---|---|---|
| **Fallout Shelter** | Raum-Raster als Kern-Spielfläche, Bewohner-Zuweisung, Rush-/Upgrade-Loop | Echtzeit-Panic, Mikromanagement-Tiefe |
| **Dune 2 / C&C** | Basenbau auf prozeduralem Terrain, Produktionsketten, Power-/Supply-Limit, Radar-Map | Multiplayer, riesige Einheiten-Listen |
| **UFO Defense / Xcom** | Base Defense als Bedrohungsschleife, Terrain-Höhe als Taktik, Gea- / Ressourcennodes | überkomplexe Inventory-Systeme |
| **SG-1 Kanon** | Cheyenne-Logik (Ebenen, Labor/MedBay/Gate), SGC-Personal-Flavour | statische 28-Ebenen-Basis (das ist der Kampagne-Modus) |

## 2. Modus-Konzept „Outpost"

- **Start bei 0:** Spieler wählt einen entdeckten Planeten (Kampagne-Login oder freigeschaltetes New-Game-Plus). Procedural erzeugtes Grid-Terrain (Biome wie `planet-levels.js`), nur Landezone + Gate-Splitter als Startpunkte.
- **Bau-Loop:** Räume auf Terrain stellen (Kosten ⛏/⚙, Power-Limit, Abhängigkeiten: Generator → Labor → Forschung), Bewohner (eigene Rekruten aus `recruits.js`) zuweisen; Skill-Profile wie im Kampagne-Modus wirken.
- **Ökonomie:** Ressourcen aus Terrain-Nodes (Naquadah-Adern, Wasser, Flora) statt Passiv-Versorgung; Rationen-Verbrauch wie N2.
- **Defense:** periodische Bedrohungswellen (Jaffa-Suchtrupp, Replikator-Splitter) — Taktik-Map wird **aus dem gebauten Basen-Layout generiert** (Raumpositionen als Deckung, Korridore als Gegnerpfade): genau der gewünschte „Bau erzeugt die Mission-Map"-Kopplung.
- **Kampagne-Brücke (optional):** Outposts liefern Passiv-Boni in die Hauptkampagne (Beute, RP, Rekruten-Kontingent) — kein hartes Save-Crossover.

## 3. Technik unter Zero-Dependency

- Voxel-Renderer (`gl3d.js` + `voxel-assets.js`) für 3D-Ansicht des Outposts; 2D-Grid-Fallback wie im Kampagne-Modus.
- Terrain-Generierung: wiederverwendete Deterministik aus `planet-levels.js` (Seed = Planet-ID + Outpost-Nr).
- Eigener Save-Slot (`sgc_outpost_v1`), Test-Harness extended wie `test-browser.js`-Module.

## 4. Phasenplan (jeweils eigener Pass mit Test-Gate)

- **P0 ✅ diese Doku** + ROADMAP-Backlog-Einträge.
- **P1 ✅ fertig (game/outpost.js):** Grid-Bau (3 Raumtypen), 1 Ressourcen-Loop, Power-Limit, Slice-Test.
- **P2 Ökonomie-Ketten:** Produktionsabhängigkeiten, Rationen, Skill-Boni.
- **P3 Defense-Slice:** Wave-Event + generierte Taktik-Map aus dem Layout.
- **P4 Meta:** Outpost-Auswahl, Kampagne-Brücke, Polish (Voxel-Detail via Blender, sobald verfügbar).

## 5. Offene Risiken

- Scope-Drift: Outpost darf den Kampagne-Loop nicht verdrängen (Feature-Flag `MODE=outpost`).
- Blender-MCP war in dieser Nacht offline — Voxel-Detail-Pass (N7) vertagt; Canvas-Fallback trägt den Slice.