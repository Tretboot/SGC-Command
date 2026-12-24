# Captain's Log 068 — N8-P1: Outpost-Modus als spielbarer Vertikal-Slice (v0.60)

**Status:** Nacht-Pass N8 (P1 von P0–P4 der Basenbau-Vision)
**Nächster Punkt:** Outpost P2 (Ökonomie-Ketten) bzw. N6-Texte in 7 Sprachen

## Was der Slice kann (`game/outpost.js` + 🏕-Modal)

- **Bei 0 anfangen:** eigener Save-Slot `sgc_outpost_v1`, Grid 12×8, eine Landeplattform vorbuilt — genau der „wirklich bei 0 anfangen"-Gedanke aus dem Auftrag.
- **Drei Raumtypen** (P1-Scope): ⛏ Mine (+8 Ore/Tag), 🌾 Farm (+6 Food/Tag), 🔬 Lab (+4 RP/Tag) — Kosten in Ore/Food, Kosten-Gates, Belegungs-Regeln.
- **Tag-Tick:** „▶ Tag bauen" produziert, zählt den Tag hoch und schreibt in ein kurzes Outpost-Log; Canvas-Grid-Ansicht mit Icon-Feldern, Klick baut die gewählte Raumart.
- **Wiring:** 🏕-Button im Header, Keys ×9 (Tag/Build/Title), Test-Suite lädt `outpost.js`.

## Was bewusst NICHT drin ist (P2–P4)

Power-Limit & Produktionsketten (P2), Defense-Wellen + aus dem Layout generierte Taktik-Map (P3), Kampagne-Brücke & Voxel-Polish (P4). Der Slice bleibt damit ehrlich klein und testbar.

## Verifikation

- `node test-browser.js`: **1092 Prüfungen, 0 Fehler** (Pad-Start, Bau-Regeln, Kosten, Tick-Produktion, Save/Load-Roundtrip, Modal-Render, UI-Tick, Keys ×9).