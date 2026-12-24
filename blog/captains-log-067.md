# Captain's Log 067 — N7: Kanon-Wissenschaftler mit Quirks & Voxel-Detail-Pass (v0.60)

**Status:** Nacht-Pass N7 (a: Scientists, b: Voxel-Detail)
**Nächster Punkt:** Outpost P1 Vertikal-Slice

## N7a: „Die Wissenschaftler mit Namen" (auftragsgemäß recherchiert)

Recherche (Serien-Personal, Wikipedia/Fandom-Struktur): wiederkehrende Wissenschaftler der SGC/Atlantis-Welt mit Running-Gags — genau das gesuchte „der eine, der immer was machen musste":

- **Dr. Rodney McKay** (Astrophysiker): immer ein Plan, immer Ausführung ohne Frage („Es ist ein bekanntes Faktum…") — das Original unter den „muss immer was machen"-Charakteren, kanon-legal auch in SG-1 (Season 8–10 Crossover).
- **Dr. Radek Zelenka** (Technik-Genie): Apparate, die keiner versteht und trotzdem funktionieren.
- **Dr. Carolyn Lam** (SG-1): Bio+Mathe in einer Person.
- **Dr. Carson Beckett** & **Dr. Beale** (MedBay): Ruhe & Prinzip / der alte Hase.
- **Eli Wallace** (Werkstatt/IT): kennt jedes Terminal — und die Abkürzungen.

Jeder mit Quirk-Text + **3 Zeilen eigener Raumszene** (de/en). Die 💬-Raumszenen rotieren jetzt **pro Tag** durch den Pool (Basis-Szene + Wissenschaftler des Raums) — das Labor erzählt also nie zweimal dieselbe Geschichte. Die Raum-Innenansicht zeigt eine **Bewohner-Zeile** („👥 Stämme hier: …", Key ×9). Zwei neue Zufalls-Events: *McKays Durchbruch* und *Zelenkas Apparat* — mit Choices und Folgen (RP/Tech/Morale).

## N7b: Voxel-Detail-Pass (Blender-MCP war offline; Code-pass trägt)

Blender-lauscht nach Neustart wieder (pong ✓), aber die Voxel-Assets liegen im JS-Renderer — der Detail-Pass ging deshalb code-seitig:

- Neue Builder: **pushCargoCrates** (gestapelte Fracht-Kisten mit Leucht-Kanister), **pushAntennaMast** (Mast mit Querverstrebungen & roter Blink-Spitze), **pushOutpostPad** (Landeplattform mit Eck-Leuchten & H-Markierung — Vorstufe für den Outpost-Modus).
- `gl3d.js` platziert Crates & Maste **deterministisch** über einen Tile-Seed (`(x*7+y*13)%11`) — mehr Leben auf jeder taktischen Map, ohne Performance-Risiko.

## Verifikation

- `node test-browser.js`: **1076 Prüfungen, 0 Fehler** (Scientists-Struktur & Rotation, Bewohner-Zeile, Event-Pool ≥5, Builder-Geometrie via Mock-GL, gl3d-Wiring).