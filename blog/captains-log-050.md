# Captain's Log 050 — Chevron 12: Gehämmerte Silhouetten (v0.49)

**Status:** Grafischer Feinschliff via Blender MCP + Release v0.49
**Nächster priorisierter Arbeitspunkt:** Phase 6.5 — Branching-Dialogue-UI für den gegleiteten D1-Kandidaten (Cleanup-Liste in `references/BENCHMARK-LOG.md` §4)

## Die Geschichte

Der Handoff aus v0.48 zeigte auf einen Punkt, den zwei Zeilen Feedback immer wieder verlangten: „Tob dich creative aus." Diesmal war das Werkzeug neues: **Blender MCP** — das Addon im Blender-N-Panel lauscht auf Port 9876, Cline spricht es per JSON-Socket an (`execute_code`, `get_viewport_screenshot`). Damit wurde aus dem Voxel-Kits-Handwerk eine echte Modellier-Schleife: Geometrie in Blender aufbauen, Offscreen-Screenshot prüfen, Proportionen korrigieren, erst dann ins Spiel portieren. Drei Iterationen (Übersicht → Front → Draufsicht) brauchten das Modell — und deckten zwei echte Fehler auf, die der Code-Review nie gesehen hätte.

## Blender-Schleife (drei Iterationen)

1. **Übersicht:** Todesgleiter + Langhaus standen als 40 Box-Objekte in der Szene. Fund: Der Naquadah-Kern **schwebte** als blauer Eimer über dem Rumpf — im Spiel hätte das Kern-Plugin wie ein Fehler ausgesehen. → Kern auf den Kraterboden gesetzt („geretteter Kern").
2. **Front:** Die Schildwand war unsichtbar — die Kamera stand auf der Rückseite. Fund: Ohne korrekten Blickwinkel testet man Graphik gar nicht. → View auf die +Z-Front gedreht; Türe, Türklopfer und die vier Rundschilde (Krimson/Gold mit Stahl-Boss) sitzen jetzt sauber unter der Traufe.
3. **Draufsicht:** Silhouette-Check des Gleiters: Sweep-Deltaflügel, Beegle-Nacelles mit Glow, gestufte goldene Nase, Dorsalkamm — die Form liest sich auch als Voxel. Freigabe.

## Änderungen (v0.49)

- **`game/voxel-assets.js` — `pushCrashedWreck3D`:** Das Crash-Site-Zentrum ist kein Kasten-Wrack mehr, sondern eine **verfeinerte Todesgleiter-Silhouette** (18 Boxen + Kern-Zylinder): Lande-Kufen, dunkelbronzener Rumpf, gestufte goldene Nase, glühendes Cockpit-Canopy, Dorsalkamm, Tail-Boom + Finne, gepaarte Sweep-Deltaflügel mit Beegle-Nacelles und cyanem Glow, flackerndes Feuer am gebrochenen Rumpf — und der **salvagebare Naquadah-Kern liegt jetzt auf dem Kraterboden** statt über dem Wrack.
- **`game/voxel-assets.js` — `pushVikingLonghouse`:** Neue Details nur im unbeschädigten Zustand: geschnitzte Eichentür mit goldenem Türklopfer + **Rundschild-Reihe unter der Traufe** (4 Schilde, Krimson/Gold im Wechsel, Stahl-Boss). Beschädigte Langhäuser bleiben Trümmer.
- **`game/gl3d.js` — `drawPlanetSphere()`:** Die Sternenkarte verlässt den flachen Gradient-Klumpen: **schattierte Planeten-Kugeln** mit Atmosphen-Halo, versater Licht-Highlight, Terminator-Schattierung, driftenden Biombändern, Polkappe und Limb-Rimlicht. Unentdeckte Welten bleiben schlichte Graukugeln — Discovery bleibt sichtbar.
- **`game/style.css` — UI-Polish:** sichtbarer `:focus-visible`-Ring für Tastatur/Navigatoren, sanfte Hover-Transitions für Aktions-Buttons/Tech-Cards/Quest-Items, konsistente schmale Scrollbars in allen Modal-Listen (wie die Winamp-Playlist).
- **Tests (5 neue Regressionstests):** Gleiter-Geometrie-Schwelle, Langhaus-Detail nur unbeschädigt, Kugel-Draw-Calls (entdeckt vs. unentdeckt), Sternenkarten-Smoke-Test.
- **Cache-Busts:** `?v=0.49` für style.css/voxel-assets.js/gl3d.js + Titel + Portal-Iframe.

## Verifikation

- `node test-browser.js`: **536 Prüfungen, 0 Fehler** (531 + 5 neue v0.49-Checks).
- `node --check` für voxel-assets.js/gl3d.js/test-browser.js: bestanden.
- Blender-MCP: Ping ok, 3 Viewport-Screenshots (Übersicht/Front/Draufsicht) als Freigabe; die Blender-Arbeits Szene bleibt dort erhalten, das Repo bleibt davon unberührt.
- Zero-Dependency & Offline: unverändert — alles bleibt reines Code-Asset (keine Binärdateien, kein Build-Step).

## Ausblick

- **Phase 6.5:** Branching-Dialogue-UI für den D1-Kandidaten (21/28 korrigiert): Bridge-Nodes auf 2+ Choices, Conditions in chevron-9/cimmeria-hammer, CJK-Leck entfernen; dazu zweisprachige Quest-Texte (*En-Felder + UI-Helfer), Entscheidungen/Konsequenzen und Ketten-UI-Hinweis.