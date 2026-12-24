# Captain's Log 054 — UX- & Logik-Pass: Der Tag gehört wieder uns (v0.53)

**Status:** Bug-/UX-Pass aus Spieler-Feedback (Savegame-Report + Screenshot) · Release v0.53
**Nächster priorisierter Arbeitspunkt:** Backlog aus dem Feedback (ROADMAP 6.11): Mod-Sample-Mischer/Mutieren, Onboarding, Tagesende-Teaser, DnD/Ausrüstung, Forschung + Basispersonal

## Die Bugs, die der Savegame-Report aufgedeckt hat

1. **Der Tag sprang nie hoch:** Der „Weiter"-Button im Missionsbericht (und der Backdrop-Klick) rief `startNextDay()` auf — die Funktion blendet nur Modal/Event aus, **ohne `endDay()`**. Folge: Tag-Zähler still, Produktion/Heilung/Forschung liefen nie → „Tagesende klappt nicht, Forschung bleibt hängen". Fix: der Bericht bietet jetzt zwei ehrliche Aktionen — **📋 Zurück zur Basis** (schließt nur, Tag bleibt) und **🌙 Tag beenden** (`doDay()` = Vorfälle + `endDay()` + Forschung). Backdrop-Klick schließt nur.
2. **Klick-Diebstahl:** Einoffener Feld-Dialog beim Einsatzende blieb als Overlay stehen und verschluckte Klicks. `combatEnd()` räumt `#story-dialogue` jetzt zwangs auf.
3. **Vollbild-Rand:** Canvas-HUD-Leiste (Runde/Phase/Ziel) saß bei F11 exakt am oberen Rand, das Vorstoss-Banner direkt darunter. Safe-Inset: HUD 10px eingerückt, Banner auf y=52, Audio-Bar (Zoom/SGC-AMP) auf top:52px.
4. **Kolonie auf unbesuchtem Planeten:** Der Chaptersprung markiert zwar Future-Planeten auf der Karte (`disc`), aber gründen konnte man trotzdem überall. Neu: `S.visited[planet]` wird bei jedem Einsatz (`startCombat`) gesetzt; `foundColony` verlangt `disc && visited`; das Kolonie-Dropdown listet nur erforschte **und** besuchte Welten; Migration für Alt-Saves via `load()`.

## Feedback-Queue ( ROADMAP 6.11, Reihenfolge der nächsten Durchgänge)

- **Mod-Sample-Mischer & Mutieren-Button:** Solo-Wing-1990-Mods liegen lokal unter `G:\AgentHome\solo_wing_1990\audio\mod\` (wing_commander_*.mod) — Lizenz-/Rechte-Check über `G:\AgentHome\docs\SOLO-WING-WC-MOD-FEASIBILITY.md`; Ziel: Samples als Strudel-Mashup-Quelle, Mischer in den Mutieren-Button integrieren.
- **Onboarding:** geführte Tour durch alle Systeme (kolonie-/forschungs-/basis-logik bewusst erklärt).
- **Tagesende-Teaser:** kleine Folge-Vorspann-Animation + zufällige Serien-Events beim Tageswechsel.
- **MedBay:** Drag&Drop-Bettzuweisung + Ausrüstungsbildschirm (Klassiker-Inspiration (XCOM & Co.), bewusst micromanagement-arm).
- **Forschung + Basispersonal:** Overhaul mit SG-1-Kanon — kanonisches Basispersonal mit Skills (Wissenschaft/Verteidigung) für Raum-Zuweisungen.
- **Referenz-Recherche:** gute Referenzbilder (Folgen/Objekte/Planeten) fürs Nachbauen in Blender.

## Verifikation

- `node test-browser.js`: **589 Prüfungen, 0 Fehler** (577 + 12 neue v0.53-Checks; Alt-Test #7 auf Visit-Logik erweitert).
- `node --check` für ui/combat/engine/gl3d/test-browser bestanden.
- `?v=0.53`-Busts (style/i18n-game/i18n-languages/engine/gl3d/combat/ui + Titel + Portal-Iframe).

## Ausblick

- Nächster Durchgang: Mod-Sample-Mischer/Mutieren-Integration (Feedback-Priorität 1), danach Onboarding.