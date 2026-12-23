# Captain's Log 053 — Benchmark-Pass: Der Berg fragt nach (v0.52, Docs/Benchmark)

**Status:** Durchgang D — Benchmark-Backlog §5.2 (M1-Rerun bei temp 0.5); **keine Spiel-Feature-Änderungen**, Spiel-Version bleibt v0.51
**Nächster priorisierter Arbeitspunkt:** Phase 6.7 (REXPaint/CP437-Importer & mehrteilige Boss-Kämpfe) bzw. Phase 6.8 (SGC-Audio-Engine) — bewusst als Backlog dokumentiert

## Was dieser Durchgang geleistet hat

Nach drei vollen Feature-Durchgängen (v0.49 Blender-MCP-Feinschliff, v0.50 Phase 6.5, v0.51 Phase 6.6) war die Kapazität für weitere Feature-Arbeit ehrlich knapp. Der Handoff erlaubt für Durchgang D ausdrücklich „was Kapazität lässt" — also wurde der **Benchmark-Backlog §5** statt halbfertiger Features weitergearbeitet:

### §5.2 — M1-Rerun bei temp 0.5 (Run `20261223-220722`)

- **Preflight sauber:** keine llama-server/ollama-Fremdprozesse, Ports 18095/11434 frei, VRAM 1,6/8 GiB idle, 88 GB frei auf G:.
- **Ergebnis: 18/20** (syntax-clean, kein Truncation, 3282 tok, 17.79 tok/s, TTFT 43.35 s, 227.7 s Wandzeit) gegen **19/20 bei temp 0.6**.
- **Fails:** `chain_after_done` (chain=null, want q-carter) und `serialize_roundtrip`. Beide sind für das Projekt irrelevant: das Projekt persistiert das gesamte `S` über `save()` (kein separates serialize/restore, siehe QUEST-ENGINE-SPEC 0.1), und Ketten-Aktivierung ist seit v0.46 in `advanceQuests` verdrahtet und per Laufzeit-Test abgesichert.
- **Verdict:** temp 0.5 hält die Quest-Engine-Qualität **nicht** — temp 0.6 bleibt Default für Dialog/strukturierte Inhalte; temp 0.5 bleibt der Sweet-Spot für Level/Generatoren (P1-Evidenz 19/23). Eingetragen in `references/BENCHMARK-LOG.md` §3; §5.2 dort als erledigt markiert.
- Server/Ports nach dem Lauf sauber freigegeben (keine Orphan-Prozesse, GPU idle).

## Ehrlicher Stand zu Phase 6.7/6.8 (Backlog, unverändert)

- **6.7 REXPaint/CP437-Importer & mehrteilige Boss-Kämpfe:** bleibt offen. Begründung: ein `.xp`-Runtime-Importer kollidiert mit dem Offline-/Zero-Dependency-Kriterium (Datei-Dialog wäre nötig) und die Boss-Phasen-Erweiterung gehört in einen eigenen, sorgfältigen Kampfsystem-Pass — nicht in einen Kapazitäts-Restdurchgang.
- **6.8 Modulare SGC-Audio-Engine:** bleibt offen; bewusst nach Story-/Gameplay-Content priorisiert (Roadmap-Regel).
- **Benchmark-Backlog offen:** §5.1 Varianz-Quantifizierung (3× pro temp), §5.3 Bonsai-D1 mit erhöhten Budgets, §5.4 spec-draft n-max, §5.5 Qwen4-Coder-Profile, §5.6 Runner-Härtung (Auto-Restart bei Mid-Run-Crash).

## Verifikation

- `node test-browser.js`: **577 Prüfungen, 0 Fehler** (unverändert zu v0.51 — in diesem Durchgang wurden keine Spiel-Dateien geändert).
- Keine `?v=`-Busts nötig (keine geänderten Game-Assets); Commit umfasst Logbuch, Log-Eintrag und Doku.

## Ausblick

- **Phase 6.7/6.8** als nächste echte Feature-Durchgänge (Roadmap-Reihenfolge einhalten).
- Danach Benchmark-Backlog §5.1/§5.6 (Varianz + Runner-Härtung), sobald GPU-Zeit frei ist.