# Captain's Log 073 — N13 (Slice 1): Content-i18n-Layer & Raumszenen in 7 Sprachen (v0.60)

**Status:** i18n-Backfill-Welle, Slice 1
**Nächster Punkt:** Slice 2 (NPC-Plaudern), Slice 3 (Wissenschaftler), Slice 4 (VN-Arcs & Events)

## Der Layer (`content/content-i18n.js`)

`CONTENT_I18N[lang][id]` + `ctext(id, de, en)`: Inhaltstexte bekommen IDs und können jetzt Sprach für Sprach nachgezogen werden — mit sauberem Fallback (fehlende Sprache → EN → DE). Erster Batch: die **9 Raumszenen-Zeilen** (Lab/MedBay/Gate) in ES/FR/ZH/JA/RU/PT/AR.

## Wiring

`renderRoomScene()` (und der VN-Viewer-Fallback) laufen über `ctext(line.id, …)`; die Raumszenen tragen IDs (`rs.lab.1` …). `game/index.html` + Test-Suite laden den Layer.

## Verifikation

- `node test-browser.js`: **1136 Prüfungen, 0 Fehler** (FR/JA/DE-Rendereierungen + Vollständigkeits-Check der 7 Sprach-Tabellen).
