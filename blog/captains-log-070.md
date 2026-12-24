# Captain's Log 070 — N10: Basis-NPCs mit eigenen Namen & zufälligen Questreihen (v0.60)

**Status:** Nacht-Pass N10 (Auftrag: „NPCs mit interessanten Namen, die bei einem eine Zufalls-Questreihe auslösen")
**Nächster Punkt:** Planeten-/Level-Design näher am Serienvorbild + Dialoge erweitern

## Das NPC-System (`content/npcs.js`)

Drei Basis-Bewohner mit Serien-Steckbriefen und **jeweils einer 2-stufigen Questreihe**:

- **Major Ellis Tannen** (Logistikoffizier, Storage): „Ich zähle Kisten, Soldat…" — Kette über Werkstatt-Bauteile (3 / 8 Crafts).
- **Chief Warrant Officer Priya Raman** (Technikchefin, Werkstatt): „McKay sagt ‚bekanntes Faktum'. Ich sage: Datenblatt lesen." — Kette über Forschungsabschlüsse (4 / 9).
- **Captain Lena Voss** (X-302-Pilotin, Gate): „Ich fliege jede Mission zweimal in meinem Kopf…" — Kette über Missionssiege (2 / 5).

**Mechanik:** `npcDaily()` würfelt jeden Tag ~20 % pro NPC (nur wenn keine Stufen-Quest bekannt ist) und triggert die Kette; `qCount`-Zähler (crafts/lab_research/mission_wins — neu gemappt auf Werkstatt-Erfolg & Missionssieg in `combat.js`) schließen die Stufen; `advanceRoomQuests()` verdrahtet Stufe 1→2 über `nextQuestId`. `checkQuests()` lässt NPC-Quests bewusst **nicht** automatisch starten (zwei Gates gefixt: cond-Loop & Char-Loop).

**Plaudern:** 💬-Button je NPC im Roster-Pane „Basis-Personal" öffnet ein zweizeiliges Plauder-Modal (de/en) — kleine Charakter-Stimmen zwischen den Missionen. Keys ×9.

## Verifikation

- `node test-browser.js`: **1121 Prüfungen, 0 Fehler** (Pool-Struktur, Merge in QUESTS, kein Auto-Start, Trigger, Ketten-Abschluss+Fortsetzung, Plauder-Modal, Sieg-Zähler, Keys ×9).