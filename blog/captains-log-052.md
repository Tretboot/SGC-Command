# Captain's Log 052 — Chevron 14: Drei Welten, drei Karten (v0.51)

**Status:** Phase-6.6-Pass (taktische Level aus dem P1-Kandidaten) + Release v0.51
**Nächster priorisierter Arbeitspunkt:** Phase 6.7/6.8 + Benchmark-Backlog (`references/BENCHMARK-LOG.md` §5), was Kapazität lässt

## Die Geschichte

Der P1-Kandidat (Qwen4 @0.5, Run `20261223-201535`, **19/23 — bester P1-Wert bisher**) hatte zwei Dinge, die das Projekt wirklich brauchte: handgebaute Einsatzkarten mit Objective-/Hazard-Platzierung, die ein Validator prüfen kann, und einen deterministischen Generator obendrauf. Der Handoff verlangte eine ehrliche **Fit-Prüfung** (taktisches Raster vs. visuelle Planeten-Dateien) statt blinder Übernahme — und genau die hat einen interessanten Befund zutage gebracht.

## Fit-Prüfung (Befund)

- **Raster:** Die Kandidaten-Level sind 24×16-Numeric-Grids. Das Spiel baut aus MAPS-Zeilen per `expandBattleMap()` eine feste **64×48-World** (Template zentriert, Außenring prozedural) — `GW/GH` sind dynamisch. **Ein 24×16-Template passt also unverändert hinein.** Fit: ✅.
- **Tile-Semantik:** Kandidat `isWalk = 0||2`; Spiel: `isWalkable = 0,1,2,6,9,10`. Mapping daher: `0→'.'`, `1→'H'` (passable **schwere Deckung** statt Blocking — die Spielfläche wird dadurch eine Übermenge der Kandidaten-Konnektivität, nie eine Teilmenge), `2/3→'~'` (Wasser/Spalte, blocking), `4→'#'` (Gebäude). Cover-Liste → `l`/`H`-Overlay auf offene Tiles; Spawns → `GG`-Gate-Anker (im Spiel nicht begehbar, Spawn sucht benachbarte Tiles).
- **Visuelle Planeten-Dateien** (`planet-backdrops`/`planet-themes`) bleiben unangetastet: die taktische Karte ist Geometrie, die Kulisse bleibt Shader-Kunst. Keine Kollision.

## Objective-/Hazard-Fixes (nach BENCHMARK-LOG §4)

Vier Platzierungen lagen auf Struktur-Tiles (`t=4`, blocking) — der Kandidaten-Validator meldete sie zu Recht:

| Level | Field | Alt (blocking) | Neu |
|---|---|---|---|
| chulak | obj2 „Teal'c's Gegenstände" | (4,11) | (6,11) |
| chulak | hazard „radiation" | (12,7) | (12,9) |
| cimmeria | obj1 „Asgard-Datenkristall" | (8,2) | (6,2) |
| cimmeria | obj2 „Thors Waffensystem" | (20,10) | (18,10) |

Danach: `validateLevel` grün für alle drei Level **und** BFS-Erreichbarkeit aller Objectives + Cover-Kacheln von der Gate-Nachbarzelle aus auf der *konvertierten* Spielkarte (stärkerer Check als der Kandidaten-Validator).

## Integration

- **`content/planet-levels.js`** (neu): die gefixten Level als Single Source of Truth + `levelToMapRows()`/`mapRowsForPlanet()`-Konverter + `generateLevel`/`validateLevel`/`getLevelForPlanet` unverändert aus dem Kandidaten.
- **`game/engine.js`:** `MAPS.p1_abydos/p1_chulak/p1_cimmeria` werden beim Laden aus `PLANET_LEVELS` gespiesst; drei neue Missionen mit Biome-passenden Themes: **1-11** „Ras Jaffa am Nil-Fluss" (Abydos/desert), **2-13** „Die Asgard-Basis im Eis" (Cimmeria/nordic), **3-11** „Apophis' Außenposten" (Chulak/jungle) — mit Gegnerkomposition, Timer, Ressourcen-Belohnung und DE/EN-Texten.
- **Cache-Busts:** `?v=0.51` (planet-levels neu, engine, Titel, Portal-Iframe).

## Verifikation

- `node test-browser.js`: **577 Prüfungen, 0 Fehler** (565 + 12 Zeilen: 11 neue Regressionstests + 1 LOAD-Check für planet-levels.js).
- `node --check` für alle geänderten Dateien bestanden.
- Zero-Dependency & Offline: unverändert — Level sind reines Code-Asset; der Generator ist seeded (mulberry32+FNV) und damit reproduzierbar.

## Ausblick

- **Phase 6.7/6.8:** REXPaint/CP437-Importer & mehrteilige Boss-Kämpfe; modulare SGC-Audio-Engine.
- **Benchmark-Backlog (§5):** Varianz-Quantifizierung (3× pro temp), M1-Rerun bei 0.5, Runner-Härtung.