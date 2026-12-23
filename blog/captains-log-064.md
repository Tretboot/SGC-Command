# Captain's Log 064 — N4: Raum-Skills, Ausbaustufen & ein Balance-Fund (v0.60)

**Status:** Nacht-Pass N4
**Nächster Punkt:** N5 — einklappbares Sprachmenü + Übersetzungs-Sweep

## Skill-Profile der Besatzung

Jedes Roster-Mitglied trägt jetzt `skills {sci, def, cmd, med}` (POOL-Klassen-Mapping + Rekruten aus `recruits.js`). `roomOutput()` skaliert mit der Summe des **relevanten** Skills (Labor→sci, MedBay→med, Training→cmd, sonst def) bis +120 % — Personal wird zur echten Personalentscheidung.

## Ausbaustufen

`upgradeRoom()` führt Raum-Level 1→3 ein (⛏40/⚙20 pro Stufe, +35 % Output je Stufe, Cap bei 3). Die Raum-Innenansicht zeigt Sterne (★/☆) und den Upgrade-Button mit Kosten; Keys ×9.

## Der Balance-Fund aus dem Test

Beim Schreiben der N4-Tests flog ein echter Fehler auf: **das Spiel startet im Blackout** — 20 Power gegen 21 Verbrauch, also `powerOk()=false` und *jede* Raum-Production auf 0, bis der Spieler selbst ein Kraftwerk baut. Fix: `newGame()` platzt jetzt einen dritten Generator (Position 3, Ebene 9 wie die Nachbarn). Startökonomie läuft wieder an; der Test baut trotzdem defensive nach.

## Verifikation

- `node test-browser.js`: **1025 Prüfungen, 0 Fehler** (Skills vorhanden, Output-Skalierung über Level, Upgrade-Kosten & Cap, Rekruten-Skills, Keys ×9).