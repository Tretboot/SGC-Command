# Captain's Log 066 — N6: Raumszenen im VN-Stil & Zufalls-Events mit Entscheidungen (v0.60)

**Status:** Nacht-Pass N6
**Nächster Punkt:** N7 — Voxel-Grafik-Polish (Blender-MCP) bzw. Canvas-Polish, dann N8 Basenbau-Doku

## Das neue Content-Modul `content/room-scenes.js`

- **Raumszenen (Visual-Novel-Stil):** Lab (Dr. Carter), MedBay (Dr. Fraiser) und Gate (General Hammond) bieten je eine Interaktions-Szene mit drei Zeilen — der 💬-Button in der Raum-Innenansicht blättert sie durch. Kanon-nah, aber mit Luft nach oben („Tretonin-Studie: vielversprechend, aber noch nicht für die Truppe.").
- **Zufalls-Events mit Entscheidungen:** Event-Pool (Jaffa-Bettler, Wurmloch-Flüstern, Söldner-Anruf) mit je zwei Optionen und echten Folgen (Ressourcen, RP, Morale). `rollRandomEvent()` würfelt ~35 % pro Tagesende und öffnet das Event-Modal; Entscheidungen landen als 📡-Zeile im Tages-Log.
- **Test-Sicherheit:** `window.__SGC_NO_EVENTS` unterdrückt Auto-Events in der Test-Suite (erzwungene Würfe bleiben möglich).

## Ehrliche Sprach-Note

Die **Spielinhalte** der Szenen/Events sind zweisprachig (de/en) angelegt — die **UI-Rahmen** (Buttons, Titel, Weiter/Schließen) sind in allen 9 Sprachen übersetzt. Der Coverage-Badge im Sprach-Panel zeigt den Stand sichtbar an; das Füllen der Szenen-Texte in ES/FR/ZH/JA/RU/PT/AR ist als eigener nächster Schritt notiert (ROADMAP 6.11).

## Verifikation

- `node test-browser.js`: **1057 Prüfungen, 0 Fehler** (Szenen-Struktur, Event-Pool, Efekteinfluss Ressourcen/Morale, Log-Eintrag, Modal-Flows, Blättern, Hooks, Keys ×9).