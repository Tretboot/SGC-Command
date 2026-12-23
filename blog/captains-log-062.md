# Captain's Log 062 — N2: Der Tag geht zur Ruhe — End-Turn-Sequenz & Ressourcen-Balance (v0.60)

**Status:** Nacht-Pass N2
**Nächster Punkt:** N3 — Rekruten für SG-2…SG-5

## Die End-Turn-Sequenz (`game/day-sequence.js`)

Wie gewünscht kein harter Cut mehr: Beim „Tag beenden" läuft eine 2,6-Sekunden-Zwischensequenz über den Bildschirm —

1. **Sunset:** Himmel kippt von Tag in Dämmerung, Sonne sinkt,
2. **Nachtwache:** Sterne, Fensterlichter gehen an, kleine Figuren laufen durch die Korridore,
3. **Sunrise:** Sonne steigt, Lichter aus, Caption „Ein neuer Tag über Cheyenne Mountain…".

Skippbar per Klick (Finish-Callback sofort). Danach fasst ein Toast die letzte Produktions-/Versorgungszeile zusammen. In Mock-/Test-Umgebungen (kein `HTMLCanvasElement`) läuft der Callback synchron — keine Hänger.

## Balance des Tages-Ticks

- **Verbrauch kommt:** jeder lebende, rekrutierte TeamMember + jede Kolonie kostet **1 Ration/Tag** (`🍞 Verbrauch: −N Rationen`).
- **Rationierung:** reicht der Vorrat nicht, halbiert die Produktion des Tages ×0.5 (sichtbar im Log).
- **Passive Versorgung skaliert:** ⛏ 40 + 8 pro Kolonie (vorher fix 50), 🍞 nur noch +10 (vorher +15) — Food wird dadurch zur echten Entscheidungsressource (Missions-Beute vs. Mäuler).
- Tech/Medizin unverändert (+15/+10), damit die frühe Ökonomie nicht kippt.

## Verifikation

- `node test-browser.js`: **990 Prüfungen, 0 Fehler** (alter Passive-Income-Test auf 40+8/Kolonie uminterpretiert; N2-Block prüft Sequenz-Guard, doDay-Hook, Verbrauch, Clamp-Formel).