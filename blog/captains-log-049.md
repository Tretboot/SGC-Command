# Captain's Log 049 — Chevron 11: Local Dreams (v0.48)

**Status:** Musik-Pass + Release v0.48
**Nächster priorisierter Arbeitspunkt:** Grafischer Feinschliff via Blender MCP (Setup steht: Addon aktiv, Server-Konfiguration getestet — Neustart von Cline + „Connect to MCP Server" in Blender genügt)

## Die Geschichte

Zwei Zeilen Feedback genügten: „Der Musik-Player öffnet so klein, dass man gar nicht sieht, dass es unten mehr Titel gibt — die Soundengine ist aber sehr geil, i like! Tob dich creative aus." Also wurde beides angegangen: das Player-Fenster skaliert jetzt vernünftig, und das Berg-eigene Musik-System bekommt sein erstes **eigenes Album** — komponiert im lokalen Subagent-Workflow, den v0.46 auf der GTX 1080 etabliert hat (Qwen4-35B-A3B MTP3 + Cline-Kuration, dokumentiert in `references/BENCHMARK-LOG.md`).

## Das Album: „Local Dreams" (5 Tracks, `game/q4-album.js`)

| # | Track | Stimmung | BPM | Freischaltung |
|---|---|---|---|---|
| 1 | **Chevron 10 – Qwen4 im Berg** (Album-Opener) | Tor-Ritual als Musik: Chevron-Arpeggios, Subraum-Shimmer, warmer Cheyenne-Bass | 112 | ⭐ sofort |
| 2 | **Abydos – Dünen der Sonne** | Phrygischer Wüsten-Groove: Oud-Arpeggios, Sandwind, Kasuf-Trommeln | 120 | 🪐 Abydos entdeckt |
| 3 | **Chulak – Trommeln der Freien** | Tribal-Marsch: Trommelpulse, dunkler Drone, Stabwaffen-Glanz | 126 | 🪐 Chulak entdeckt |
| 4 | **Cimmeria – Stille unter Thors Hammer** | Eis-Ambient: ferne Glocken, Nordlicht-Schimmer, gemessener Puls | 84 | 🪐 Cimmeria entdeckt |
| 5 | **Kheb – Nebel der Aufsteiger** | Zen für Oma Desalas Tempel: aufsteigende Quinten, Nebelflächen, große Stille | 72 | 🪐 Kheb entdeckt |

**Kompositions-Notizen (fair & transparent):** Die Tracks nutzen das im Projekt bewährte Strudel-Hausvokabular — Mini-Notation (`<a b> [c d] ~ *2 !4`), `$Voices`, `setScale`/`.sc()` (Abydos in D-Phrygisch), Drum-Samples (`sbd/sd/hh/rim`), `supersaw`+`trancegate`, `duck`-Sidechain, `dly/room` — gespickt mit den Erfahrungswerten aus den Core-, Planeten- und Hit-Tracks (u. a. dem 4-Stufen-Drum-Design der Planeten-Themes). Recherche-Honestie: Die Strudel-REPL-Doku war als JS-App nicht maschinell lesbar — die maßgebliche Referenz wurde daher der **eigene Compiler** (`STRUDEL.compile`) sein: jeder Track ist testverifiziert kompiliert (5-6 Voices), und das Album hat einen neuen Winamp-Tab „🎼 Qwen4 Album" mit Unlock-Zähler. Die Planeten-Songs schalten sich über ein explizites `MUSIC_PROGRESS`-Mapping frei: wer Abydos durch das Stargate entdeckt, hört Abydos.

## Player-Fenster (die eigentliche Beschwerde)

- **Playlist:** `max-height:220px` (≈5 Titel) → `min(48vh,430px)` (≈10-13 Titel) + **sichtbarer blauer Scrollbar** — „es gibt mehr Titel" erkennt man jetzt auf den ersten Blick.
- **Chassis:** breiter (660→720px) & höherer Default (`min-height:min(620px,88vh)` statt 360px) — Deck, Tabs und Playlist passen zusammen ins Fenster.
- Bestehende resize-Handle & gespeicherte Fenstergröße bleiben unangetastet.

## Verifikation

- **11 neue Regressionstests** (Album-Registration, Compilation aller 5 Tracks, Opener-Default-Unlock, Planeten-Mapping, `unlockForPlanet`-Flow, Tab-Listen) — `node test-browser.js`: **531 Prüfungen, 0 Fehler**.
- Ein Alt-Test („Codevault-Planetenmappe enthält nur sa_/hit_") wurde bewusst auf die neue Reality erweitert (q4_*-Mapping).
- `?v=0.48`-Cache-Busts gesetzt (style/music-progress/ui/engine + q4-album neu + Titel + Portal-Iframe).

## Ausblick

- **Grafik:** Blender-MCP-Pass (Voxel-Kits, Planeten-Meshes) — als Nächstes, sobald Cline neu gestartet ist.
- **Phase 6.5/6.6:** Branching-Dialogue-UI (D1-Kandidat 21/28) & taktische Level (P1-Kandidat 19/23) — Artefakte in `references/BENCHMARK-LOG.md`.