# Captain's Log 076 — Chevron 15b: Welt-Items & die Pyramiden-Landeplattform (v0.61)

**Status:** 14 neue Boxel-Props-Kits + Pyramiden-Landeplattform (In-Game & Blender-Szene)
**Nächster priorisierter Arbeitspunkt:** Emoji→Art-Coverage-Pass (Basis-/Kolonie-Icons), Loop-Pass (Wochendossier, Bedrohungseskalation)

## Die Geschichte

„Wir brauchen viele Items auch für die Welt und Level — etwas detalierter im Voxelstil,
mit schönen Farben — und eine Szene, wo so eine Pyramide als Landeplattform benutzt wird."

## Slice 4 — Props-Kits & Landeplattform

- **14 handgeschriebene Boxel-Kits** in `game/voxel-assets.js` (Marker `V061-PROPS`):
  Palme, Fels, Urne, Brazier (flackernd), Dschungelbaum, Busch, Eisspitze,
  Naquadah-Kristall (pulsierend), Säule, Fass, **Jumper**, Zelt — plus
  `pushPyramidLandingPad3D` (vier Sandstein-Terrassen, Deckel mit goldenem Zielkreis,
  vier Ansteuerfeuer, glühende Führungslinien) und `pushThemeProp3D` als Biom-Dispatcher.
- **Verdrahtet in die Kampagnen-Maps** (`game/gl3d.js`): propSeed 9 setzt in Wüste/Antik
  die Pyramiden-Landeplattform, Seeds 2/7 biom-passende Items (3 Varianten),
  Seed 4 den Jumper in Wüste/Dschungel.
- **Blender-Szene „Pyramiden-Landeplattform"**: Terrassen + Zielkreis + Ansteuerfeuer,
  eine auf dem Deckel stehende F-302 (per world_to_camera_view numerisch geprüft:
  Schiff kontaktiert den Deckel, alle Key-Punkte im Frame), zwei Wachsoldaten.
  Render 1600×900 → `blog/screenshots/scene_pyramiden_landeplattform.png`;
  Blend + Skript in der Nutzer-Bibliothek (`SGC_Pyramid_LandingPad_v1.blend`).
- Tools: `tools/blender/blender_padscene.py`, `tools/png2jpg.ps1` nimmt jetzt Dateilisten
  per Parameter entgegen.

## Qualität

- `node test-browser.js`: **1181 Prüfungen, 0 Fehler** (1167 → 1181: 14 Kit-Checks +
  11 Theme-Checks + Verdrahtungs-Check).
- Zero-Dependency bleibt heilig: alle Items sind reines Code-Asset.

## Ausblick

- Emoji→Art-Coverage (Basis-Sidebar, Kolonien), Loop-Pass (Wochendossier etc.).