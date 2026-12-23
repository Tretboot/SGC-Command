# Captain's Log 060 — Feedback-Pass: Klickbare Tour, ehrliche Karte, kopfzeilen-freies README (v0.59)

**Status:** Nutzer-Feedback-Durchgang (Screenshot-Bericht)
**Nächster priorisierter Arbeitspunkt:** Tagesende-Teaser (Folge-Vorspann + zufällige Serien-Events)

## 1. Onboarding: „Weiter" tat nichts — fixed

Ursache: `render()` hatte ein **rekursives `requestAnimationFrame`** (Re-Vermessung nach Tab-Wechsel) und baute dabei jede Frame die Karten-`innerHTML` neu auf — die Button-Knoten wurden unter dem Mauszeiger ersetzt, `click` feuerte nie. Fix:

- **One-Shot-Reposition:** ein token-guards `requestAnimationFrame` ruft nur `reposition()` (nur Style-Koordinaten, kein DOM-Rebuild) — Klicks überleben.
- **Backdrop blockt** Hintergrund-Klicks (`pointer-events:auto` auf dem Container) — die Tour ist modal.
- **`ESC`** überspringt die Tour.
- Test: `renders`-Zähler beweist: start rendert exakt einmal, der gespeicherte rAF-Callback repositioniert ohne Re-Render und scheduled nichts Neues.

## 2. Sternenkarte: keine grauen „?"-Planeten mehr

- Unentdeckte Planeten **ohne** Missionssignal werden auf Canvas und in den Klick-Nodes gar nicht mehr gezeichnet (vorher: graue gestrichelte Kreise mit „?").
- Unentdeckte Planeten **mit** aktivem Story-Missionssignal („Adresse") erscheinen als dezenter grauer gestrichelter Punkt — anklickbar für die MALP-Sondierung (entdeckter Flow aus v0.55).
- Die Map-Side teilt jetzt: **„Offene Missionen"** nur für entdeckte Planeten/SGC, darunter **„📡 Signale (unentdeckt)"** mit grauen Karten-Einträgen. Die Karte füllt sich sichtbar mit der Spielzeit.
- Neuer Key `game.dyn.map.signals` × 9 Sprachen.

## 3. README-Kopfzeile

- Versionsnummer raus: `### SGC Command 0.44 (…)` → `### SGC Command`; der Versions-Kommentar oben zeigt jetzt auf HANDOFF/ROADMAP/Logs.
- Intro-Text auf aktuellen Stand: Personal-Zuweisung, 9 Sprachen, Branching-Dialoge, Hex/3D-Voxel-Taktik, ZIP+SHA-256-Release-Ritual statt veralteter Floppy-Aussage.
- Abschnitt 4: „Dual-Language (DE/EN)" → 9 Sprachen.

## 4. Backlog

- **Single-Window-Modus** (Idee aus dem Feedback): Fenster-um-Fenster-Öffnungen abbauen, UI-Inhalte ins Main-Fenster integrieren — ROADMAP 6.11.

## Verifikation

- `node test-browser.js`: **976 Prüfungen, 0 Fehler** (+15: signals-Keys ×9 + Quell-Checks + One-Shot-rAF-Check).
- Cache-Busts `?v=0.59` (ui, onboarding, i18n-game/-languages, Portal-/Hub-Iframes).
