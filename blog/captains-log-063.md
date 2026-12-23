# Captain's Log 063 — N3: Rekruten für SG-2…SG-5 — Kanon-Kameos & Cannon-Fodder-Pool (v0.60)

**Status:** Nacht-Pass N3
**Nächster Punkt:** N4 — Raum-Skills, Upgrades & Raum-Questketten

## Das Problem

SG-2…SG-5 existieren als Team-Präsets, aber ohne Mannschaft — die Teams waren Deko.

## Die Lösung (`game/recruits.js` + `recruitForTeam` + 👥-Modal)

- **Kanon-Kameos (recherchiert, Wikipedia-Charakterliste):** Janet Fraiser, Carolyn Lam, Walter Davis, Charles Kawalsky, Sly Siler, Chekov — wiederkehrendes SGC-Personal der Serie; jedes nur einmal rekrutierbar (`S.recruitedCanon`).
- **Generierter Pool im Cannon-Fodder-Stil:** 24 Vornamen × 24 Nachnamen, deterministischer LCG-Seed (Tag + Roster-Länge) → jeder neue Rekrut frisch benannt, Klassen Würfel (Soldat/Techniker/Wissenschaftler/Sanitäter).
- **Bewusst schwächer als SG-1:** HP 24–30 (SG-1 hat 30–40+), Pistol, keine Start-Ausrüstung — aber voll auflevelbar über das vorhandene XP-System.
- **Kosten & Gates:** ⛏30 / Nahrung 10, Kaserne-Cap 14 aktive, Team-Freischaltung nach Kapitel wie bei SG_TEAMS.
- **👥-Modal im Header:** listet alle Teams mit Besatzung, Kosten, Chapter-Gates; Rekrutieren-Button je Team; Backdrop/X schließt.
- **7 Keys × 9 Sprachen** für Modal & Buttons.

## Verifikation

- `node test-browser.js`: **1010 Prüfungen, 0 Fehler** (Namens-Uniqueness, Kosten, Schwäche-Gate, Chapter-Gate, Kanon-Kanal, Modal, Keys ×9).
- Ein Zwischenfall ehrlich dokumentiert: ein crashender Einzeiler hat `game/engine.js` einmal auf 0 Bytes truncated — aus dem N2-Commit wiederhergestellt und die N3-Ergänzung ohne Astral-Zeichen neu applied; Gate danach grün.