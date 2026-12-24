# Captain's Log 074 — N13 (Slice 2): NPC-Plaudern in 7 Sprachen (v0.60)

**Status:** i18n-Backfill-Welle, Slice 2
**Nächster Punkt:** Slice 3 (Wissenschaftler-Quirks & -Zeilen), Slice 4 (VN-Arcs & Events)

## Was übersetzt wurde

Die sechs Plauder-Zeilen von **Major Tannen, CWO Raman und Captain Voss** liegen jetzt in ES/FR/ZH/JA/RU/PT/AR vor (`npc.<id>.<n>` im Content-i18n-Layer); `showNPCChat()` läuft über `ctext()` mit sauberem DE/EN-Fallback. IDs wurden in `content/npcs.js` nachgetragen.

## Verifikation

- `node test-browser.js`: **1145 Prüfungen, 0 Fehler** (FR/JA-Rendereierungen im Plauder-Modal + Vollständigkeits-Check beider Slices).