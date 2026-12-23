# Captain's Log 047 — Questketten, Benchmark-Logbuch & v0.46

**Status:** Quality-Pass + Benchmark-Integration (Vollzug des Handoffs aus `G:\LocalAI\UPDATE_HANDOVER.md`)
**Nächster priorisierter Arbeitspunkt:** Phase 6.5 — Entscheidungen/Konsequenzen + zweisprachige Quest-Texte

## Änderungen

- **Questketten (Phase 6.5):** `game/engine.js` erhält `requires`-Gate in `checkQuests()` + `nextQuestId`-Kettenaktivierung in `advanceQuests()` (neu: `questById()`, `activateQuestTemplate()`). Beispiel `q-tealc` → `q-ryac`; kein Soft-Lock (Gates-Fallback über `checkQuests()`). Muster aus dem Suite-v2-M1-Kandidaten (Qwen4-35B-A3B MTP3, 19/20) — der Kandidat selbst wurde wegen CharId-Drift & Kanon-Kollisionen **nicht** übernommen.
- **Neuer Quest `q-ronan`** („Stimmen von Sateda", charId 7, Mission 4-7): schließt die letzte Dossier-Hook-Lücke unter den 15 benannten Figuren.
- **Kanon-Politur:** `LOOKS['Apophis']`-Alias in `game/art.js` (bebt Krone/Glüh-Porträt nach dem POOL-Rename „Apophis (Ra)" → „Apophis"); `q-apophis`-Belohnung heißt jetzt „Systemlord-Charisma" (konsistent zum Talent).
- **Konsistenz-Guards (test-browser.js, 7 neue Checks):** jede Quest verweist auf den passenden POOL-Eintrag (CharId-Drift-Schutz), jede `missionId` existiert in CHAPTERS (Tot-Content-Schutz), Ketten-Laufzeitverhalten, `q-ronan`-Integrität.
- **Doku:** `QUEST-ENGINE-SPEC.md` auf „Implementiert" mit IST-Abschnitt 0 (Architektur, Ketten, Abnahme, offene Punkte); `ROADMAP.md` (6.5/6.6 Fortschritt + v0.46-Zeile); `HANDOFF.md` (Release-Zeile, Backlog, Test-Zahl 391→508); `?v=0.46`-Cache-Busts (engine/art/art2/ui/quests + Portal-Iframe 0.34→0.46).
- **Benchmark-Integration:** Neues Logbuch `references/BENCHMARK-LOG.md` — Workflow-Regeln für den lokalen Qwen4-Subagenten, Modell-Profile, Lauf-Historie (Suite v2 + No-Truncation-Reruns + temp-0.5-A/B), Kandidaten-Artefakte mit Integrations-Entscheidungen. D1-Kandidat (21/28 korrigiert, Qwen4 @0.6) → vetted für Phase 6.5; P1-Kandidat (19/23, Qwen4 @0.5) → vetted für Phase 6.6.
- **Git-Hygiene:** Der vollständige Charakterakten-Pass (v0.46-WIP: Dossiers DE/EN, Kanon-Korrekturen, i18n-Akten-UI, Tests, Log 046) wurde als eigener Commit gesichert; `personas/` (private Nutzerdaten, „KONFIDENTIELL — nur lokal/UNI") wurde via `.gitignore` von jedem Push geschützt.

## Benchmark-Kurzbefund (Details: `references/BENCHMARK-LOG.md`)

- No-Truncation-Reruns auf der GTX 1080: **D1 & P1 enden jetzt mit `finish_reason: stop`** (Budget 6144/8192 → 12288 Token; Truncation war Test-Design, nicht Modell-Limit).
- Qwen4 MTP3 @ temp 0.6: D1 **21/28** (nach Verifier-Fixes), P1 15/23 · @ temp 0.5: D1 19/28, P1 **19/23** (bester P1-Wert bisher; generateLevel funktioniert).
- Empfohlene Einstellungen: temp 0.6 für Dialog/Branching, temp 0.5 für Level-/Generator-Aufgaben; `--temp`-Override ist im Suite-Runner integriert.
- Ein Lauf crashte transient (`CUDA illegal memory access` bei 7.5/8 GiB VRAM, Pascal/WDDM) — Retry mit identischer Config verlief clean; dokumentiert inkl. Mitigationspfad.

## Verifikation

- `node test-browser.js`: **508 Prüfungen, 0 Fehler** (inkl. 7 neuer v0.46-Checks).
- `node --check` für alle geänderten JS-Dateien: bestanden.
- Benchmark-Runs abgeschlossen, Server/Ports sauber freigegeben (keine Orphan-Prozesse, GPU idle).
- Kein Release-ZIP in diesem Pass gebaut (Konvention seit v0.40: ZIP-Ritual ausgesetzt; `release/` bleibt historisch).