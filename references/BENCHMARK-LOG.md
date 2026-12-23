# 📊 BENCHMARK-LOG — Lokale Modell-Benchmarks & Qwen4 als Content-Subagent

**Zweck:** Laufendes Logbuch aller lokalen Benchmark-Läufe auf der GTX-1080-Workstation: Modell-Profile, Lauf-Historie mit Checks & Judge-Fazit, Workflow-Regeln für den lokalen Content-Subagenten und die Entscheidung, was aus Kandidaten ins Projekt wandert (oder nicht).
**Pflege-Regel:** Nach jedem Lauf → Eintrag in Abschnitt 3 (Datum, Run-ID, Config, Checks, Judge-Fazit, Integrations-Entscheidung). Die maschinenlesbare Quelle bleibt `G:\LocalAI\sgc_eval\outputs_suite_v2\history.jsonl` (kumuliert über alle Runs).
**Stand:** 2026-12-23 (v0.46-Pass)

**Hardware:** GTX 1080 8 GB (Pascal sm_61) · Xeon X5670 6C/12T (pure SSE4.2, kein AVX) · 24 GB DDR3 · native Windows
**Engines:** `G:\LocalAI\llama-cuda12\llama-server.exe` (llama.cpp / CUDA 12) · Ollama 0.40.25
**Suite:** `G:\LocalAI\sgc_eval\suite_v2\` — D1 Dialogue-Trees / M1 Quest-Engine / P1 Planet-Levels; Node-Verifier + Cloud-Qwen4-Judge
**Vorgänger-Doku:** `G:\LocalAI\BENCHMARKS-2026-12.md` (Microbenchmarks) · `G:\LocalAI\BENCHMARKS-SGC-SUITE-V2-2026-12.md` (Suite-v2-Vollauswertung) · `G:\LocalAI\UPDATE_HANDOVER.md` (Session-Übergabe)

---

## 1. Workflow — Qwen4-35B-A3B MTP3 als lokaler Content-Subagent

**Rollenverteilung** (Evidenz: Suite v2 + Reruns unten):

| Bedarf | Modell | Begründung |
|---|---|---|
| Strukturierte/spec-getriebene DE-Inhalte (Quest-Engine, State-Maschinen, API-Code) | **Qwen4-35B-A3B MTP3** (llama.cpp) | Bestes Canon-/Deutsch-Niveau (M1 19/20), saubere ES5-Engine |
| Dialogue / Character Voice / bilinguale Kreativtexte | Qwen4 MTP3 (ab v0.46-Rerun) oder Bonsai 2.5 27B | Qwen4 D1 21/28 (korrigiert) = Bonsai-Niveau bei ~2× Geschwindigkeit; Bonsai bleibt die Voice-Referenz |
| Level-Design / prozedurale Generatoren | **Qwen4 MTP3 @ temp 0.5** oder gemma4-e4b | Qwen4@0.5 P1 **19/23** (bester P1-Wert bisher, generateLevel funktioniert); gemma4 15/23 bei ~3× Geschwindigkeit |
| Schneller Prefill / Long-Context-Ingest | qwen4-fast (Ollama) | 92-100 tok/s prefill; aber kein Qualitätsvorteil bei Output |

**Ausführung (lokal):**

```
cd G:\LocalAI\sgc_eval\suite_v2
# Vorflug: kein llama-server/ollama Prozess, Ports 18095/11434 frei (netstat), VRAM idle (nvidia-smi), G: > 20 GB frei
python run_suite_v2.py --models llamacpp_qwen4_ista_mtp3 --tasks D1,P1             # Default temp 0.6
python run_suite_v2.py --models llamacpp_qwen4_ista_mtp3 --tasks D1,P1 --temp 0.5  # A/B-Variante (Neu: v0.46-Pass)
```

- Der Runner besitzt seine eigene Ollama-Instanz und **verweigert** fremde Ollama-Prozesse auf :11434; llama.cpp-Server laufen sequenziell auf :18095 und werden in `finally` beendet.
- Ergebnisse: `outputs_suite_v2\runs\<runid>\` (`results.json`, `outputs\` raw+.js, `logs\`) + `history.jsonl`.
- `--temp X` = Sampling-Override (Neu im v0.46-Pass) für Qualitäts-A/B-Läufe; wirkt pro Task und wird in `results.json`/`history.jsonl` mitgeloggt.
- Struktur-Audit für D1-Kandidaten (unabhängig vom Verifier): `node audit_dialogue_trees.js <file.js>` (Referenz-Validierung + BFS-Erreichbarkeit + Konditions-Zählung; Neu im v0.46-Pass).

**Erfahrungswerte & Cautionary notes:**

- **Budgets (seit 2026-12-23):** D1 = 12288 tok / 30000 B, P1 = 12288 tok / 36000 B (vorher 6144/18000 und 8192/24000). Truncation war **Test-Design, nicht Modell-Limit** — mit erhöhten Budgets enden beide Tasks bei Qwen4 mit `finish_reason: "stop"`. M1 bleibt bei 8192 (alle Modelle komplett, Vergleichbarkeit).
- **Verifier-Fixes (2026-12-23):** `size_limit`-Checks an `tasks.json` angeglichen (18k→30k, 24k→36k); `api_shape`-Erfolgspfad gab das SCENES-Objekt statt `true` zurück (→ Failure "[object Object]"). **Effekt:** Run-193529/D1 korrigiert 19→**21/28**. Verifier-Bugs vor Score-Interpretation prüfen!
- **Pascal/WDDM-Krachtakt:** Attempt `20261223-192950` crashte bei D1 n_gen 2338 mit `CUDA error: illegal memory access` (VRAM 7563/8192 MiB, GPU 49 °C). Identische Config hatte Suite v2 12/12 durchlaufen → **transient**. Retry clean. Falls es sich wiederholt: `-c 24576` statt 32768 testen (kleinerer KV-Cache; Workload braucht max. ~14k Kontext).
- **MTP3-Draft-Acceptance** (draft-mtp n=3): D1 65-72 %, M1 72 %, P1 84-86 % — Prozedural/Code akzeptiert deutlich besser als Dialog.
- **Speed-Regime:** Long-Form-Decode auf dieser Box ist CPU-Experten-gebunden (moe-cache-fit, 6 SSE4.2 Threads): D1 ~13-16 tok/s, P1 ~18-19 tok/s, TTFT 7-30 s. Die Suite-v2-Werte (5.75-6.65 tok/s) kamen aus einem kalten Page-Cache; warme Reruns sind ~2× schneller.
- **Sampling-Variance:** n=1 pro Konfiguration — Einzel-Läufe sind Richtwerte, keine Statistik. Für belastbare A/B-Entscheidungen 3× wiederholen (Backlog, Abschnitt 5).

---

## 2. Modell-Profile (Kurzporträts, Stand 2026-12-23)

| Modell | Backend | Decode | Prefill | TTFT | Stärken | Schwächen |
|---|---|---|---|---|---|---|
| Qwen4-35B-A3B-GSQ-RCO IQ3_XXS + PLE + MTP3 | llama.cpp | 13-19 tok/s (warm) | 41-224 | 7-30 s | Canon, Deutsch, strukturierte JS-Module (M1 19/20); D1/P1 ohne Truncation | MoE-CPU-Experten bremsen; D1: Single-Choice-Nodes, fehlende Conditions; validate()-Eigenprüfung ordnungsabhängig fehlerhaft |
| Ternary-Bonsai-2.5-27B PTQ1_0-mtp | llama.cpp Prism | 4.5-4.8 tok/s | 23-28 | 45-70 s | Dialogue Voice (D1 20/28), M1 18/20 | langsamster; Schema-Disziplin (Over-Size, 1-Choice, Dangling-Refs) |
| qwen4-fast (Qad v2 3bit, qwen4exp MoE 256/8) | Ollama | ~6.5 tok/s | 92-100 | 15-46 s | schnellster 35B-Prefill | M1-Chapter-Gating-Bug (15/20); kein Qualitätsvorteil; D1/P1 truncaten (Budgets jetzt angehoben) |
| gemma4-e4b-opt | Ollama | 14-17 tok/s | 451-568 | 3-20 s | 2.5-3.5× schneller; P1-Skeletons (15/23) | JS-Fluchtgefahr (Apostroph-`'Goa'uld`-Syntaxfehler), M1 9/20 (kein QUEST_LIBRARY) |

---

## 3. Lauf-Logbuch (neueste zuerst)

### 2026-12-23 · Run `20261223-220722` — Qwen4 MTP3, **temp 0.5**, M1 (§5.2-Rerun) — ✅ complete

| Task | Checks | syn | trunc | tok | tg | ttft | wall |
|---|---|---|---|---|---|---|---|
| M1 | **18/20** | ✓ | Nein (stop) | 3282 | 17.79 | 43.35 s | 227.7 s |

- **Fails:** `chain_after_done` (chain=null, want q-carter) und `serialize_roundtrip` (roundtrip differs).
- **Einordnung:** 18/20 < 19/20 @ temp 0.6 → **temp 0.6 bleibt Default für Dialog/strukturierte Inhalte**; temp 0.5 bleibt der Level-/Generator-Sweet-Spot (P1-Evidenz 19/23). Beide Fails sind für das Projekt irrelevant: `serialize_roundtrip` entfällt, weil `save()` das gesamte `S` persistiert (QUEST-ENGINE-SPEC 0.1), und Ketten-Aktivierung deckt unsere `advanceQuests`-Implementierung ab (v0.46-Guards + Laufzeit-Tests).
- Preflight sauber (keine Fremdprozesse, Ports frei, VRAM 1,6/8 GiB idle); Server/Ports nach dem Lauf freigegeben. §5.2 damit **erledigt**.

---

### 2026-12-23 · Run `20261223-201535` — Qwen4 MTP3, **temp 0.5** (A/B), D1+P1 — ✅ complete

| Task | Checks | syn | trunc | Bytes | tok | tg | TTFT | wall | MTP-Accept |
|---|---|---|---|---|---|---|---|---|---|
| D1 | 19/28 | ✓ | Nein (stop) | 25892 | 7514 | 15.96 | 30.1 s | 501 s | 5138/7125 = 72.1 % |
| P1 | **19/23** | ✓ | Nein (stop) | 19546 | 7694 | 18.43 | 7.7 s | 425 s | 5538/6468 = 85.6 % |

- **P1-Bestwert bisher** (19/23 > gemma4 15/23 = Run-193529 15/23): `generateLevel`/Determinism/Valid-Checks **alle grün** (der objDescs-Crash aus temp 0.6 tritt nicht auf); verbleiben 4 Checks: handgebaute chulak/cimmeria-Level mit Objective/Hazard „blocking/OOB" + von Spawn unerreichbar.
- **D1 schwächer als temp 0.6** (19/28 vs 21/28): nur 2 Conditions (0.6: 4), 1× `textEn==text` (faule Übersetzung), 1× speakers_listed-Fehler (General Hammond fehlt in `characters`), weiterhin 4 Single-Choice-Nodes. **0 CJK-Lecks** (0.6 hatte 1× „Das ist首要").
- Struktur-Audit D1: 28 Nodes, 51 Refs, **0 real dangling**, 100 % Erreichbarkeit ab startNode → `validate_self_ok`-Meldung wieder ein False Positive der modulinternen validate() (Vorwärtsreferenzen).
- Judge-Leseprobe: Teal'c bei Cimmeria („Die Asgard-Waffe ist zerstört. Das war notwendig. Trauer ist verständlich, aber sie darf keine Handlung bestimmen.") — stark im Charakter; Bilingualität echt geschrieben.

**Verdict:** temp 0.5 = besserer **Level-/Generator-Sweet-Spot**; temp 0.6 bleibt Default für Dialog/creative Branching (mehr Conditions, sauberere Schema-Disziplin).

---

### 2026-12-23 · Runs `20261223-192950` (Crash) + `20261223-193529` — Qwen4 MTP3, temp 0.6, **No-Truncation-Rerun** D1+P1 — ✅ complete

- **Attempt 1 (`192950`): CRASH** — D1 bei n_gen 2338: `CUDA error: illegal memory access` (VRAM 7563/8192 MiB); P1 folgte als connection-refused. Transient (s. Abschnitt 1); Retry mit identischer Config.
- **Attempt 2 (`193529`): beide Tasks ohne Truncation** (`finish_reason: stop`) — das Handoff-Ziel („Qwen4 endet D1/P1 mit stop, nie length") ist erreicht:

| Task | Checks (roh → korrigiert) | syn | Bytes | tok | tg | TTFT | wall | MTP-Accept |
|---|---|---|---|---|---|---|---|---|
| D1 | 19/28 → **21/28** (Verifier-Fixes) | ✓ | 24188 | 6929 | 12.99 | 23.3 s | 557 s | 4688/6720 = 69.8 % |
| P1 | 15/23 | ✓ | 23048 | 8606 | 18.95 | 7.3 s | 461 s | 6165/7323 = 84.2 % |

- **Judge-Pass D1 (Qwen4, temp 0.6):** Independent Audit: 25 Nodes / 4 Scenes, 43 Refs, **0 real dangling**, 100 % Erreichbarkeit, 4 Conditions. Echte Mängel: 4 Single-Choice-Bridge-Nodes, 2 Szenen ohne Condition (chevron-9, cimmeria-hammer), 1× CJK-Leck („Das ist首要." in sara-rescue n1). Kanon & Stimme: Teal'c-Ehremotiv („Ehre ist keine Gabe, sie ist eine Wahl"), O'Neill-Sarkasmus, Carter-Datenpräzision, Hammond-Go-Aheads; korrekte Apoströphen (`O'Neill`, `Teal'c`, `Goa'uld`, `Tok'ra`); DE/EN beide echt geschrieben (nicht wörtlich übersetzt). Die modulinterne `validate()` meldet „dangling next" für **alle Vorwärtsreferenzen** (ordnungsabhängiger Build von `nodeIds`) — False Positive, dokumentiert via `audit_dialogue_trees.js`.
- **Judge-Pass P1 (Qwen4, temp 0.6):** Export-Vollständigkeit besser als gemma4 (`BIOMES` ✓, `LEVELS` ✓, `generateLevel`/`validateLevel`/`getLevelForPlanet` ✓), mulberry32+FNV-Hash-Determinismus sauber — aber `generateLevel` crasht für **alle** Planeten: `biomeInfo[planetId]` (Keys `desert`/`jungle`/`ice`) → Key-Domain-Mismatch → `bi.objDescs` undefined (4 Checks + Determinism). Handgebaut: abydos ✓, chulak/cimmeria Objective „blocking/OOB" + unerreichbar (4 Checks).
- **Integrations-Entscheidung:** siehe Abschnitt 4.

---

### 2026-12-23 · Suite v2 (Referenz-Baseline, Run `20261223-152537`) — ✅ complete, 12/12

Vollauswertung: `G:\LocalAI\BENCHMARKS-SGC-SUITE-V2-2026-12.md`. Kernwerte (temp 0.6/0.7, alte Budgets):

| Modell | D1 | M1 | P1 |
|---|---|---|---|
| Qwen4 MTP3 | 0/1 (trunc @6144, 21123 B) | **19/20** | 0/1 (trunc @8192, 21651 B) |
| Bonsai 27B | 20/28 (19829 B, over-size) | 18/20 | 0/1 (trunc) |
| qwen4-fast | 0/1 (trunc) | 15/20 (Chapter-Gate-Bug) | 0/1 (trunc) |
| gemma4-e4b | 0/1 (SyntaxError `'Goa'uld`) | 9/20 | **15/23** |

Signal: Truncation war bei den 35B/27B-Modellen ein **Budget-Problem** — bestätigt durch die Reruns oben (beide Tasks jetzt ohne Truncation; D1 21/28 bzw. P1 19/23).

---

## 4. Kandidaten-Artefakte & Integrations-Entscheidungen (v0.46-Pass)

| Kandidat | Quelle | Bewertung | Entscheidung |
|---|---|---|---|
| M1 `quest-engine.js` (Qwen4, 19/20) | Run `152537` · `llamacpp_qwen4_ista_mtp3__M1_quest-engine.js` | Bestes Engine-Design (activateChain/serialize/restore), aber **charId-Drift** (Carter=3/Teal'c=4 vs. Projekt 1/3) + Kanon-Kollisionen (q-apophis, q-cimmeria-hammer) + State-Injection statt globalem `S` | **Muster übernommen** (v0.46): `requires`/`nextQuestId`-Ketten in `engine.js` (verbessert: Auto-Fire bei Abschluss + checkQuests-Fallback; siehe `QUEST-ENGINE-SPEC.md` 0.4). Kandidat selbst **nicht** übernommen; serialize/restore entfällt (`save()` persistiert ganz `S`). Neue Konsistenz-Guards (POOL-Drift, missionId-Existenz) verhindern die Kandidaten-Fehlerklasse automatisch. |
| D1 `sgc-dialogue-trees.js` (Bonsai, 20/28) | Run `152537` | Beste Voice, aber Over-Size + Schema-Slips | **Verworfen für v0.46** — kein branching-Dialogue-Konsument im Projekt; Integration = eigener Phase-6.5-Feature-Pass. Voice-Referenz behalten. |
| D1 `sgc-dialogue-trees.js` (Qwen4 @0.6, **21/28 korrigiert**) | Run `193529` · `outputs\llamacpp_qwen4_ista_mtp3__D1_sgc-dialogue-trees.js` | Struktur sound (Audit), bilingual, kanon-stark; Mängel: 4 Single-Choice-Nodes, 2 Szenen ohne Condition, 1 CJK-Leck, validate()-False-Positive | **Vetted candidate → Phase 6.5.** Cleanup-Liste: Bridge-Nodes auf 2+ Choices, Conditions in chevron-9/cimmeria-hammer ergänzen, „Das ist首要" ersetzen; dann als `content/dialogue-trees.js` + neuer UI-Konsument (Branching im Briefing-Flow). |
| P1 `planet-levels.js` (Qwen4 @0.5, **19/23**) | Run `201535` · `outputs\llamacpp_qwen4_ista_mtp3__P1_planet-levels.js` | Bester P1-Wert bisher; generateLevel deterministisch & funktionsfähig; Mängel: chulak/cimmeria Objective/Hazard-Placement (blocking/OOB + unerreichbar) | **INTEGRIERT in v0.51 (Phase 6.6):** Fit-Prüfung bestanden (24×16-Template passt zentriert in die 64×48-World von `expandBattleMap`; Tile-Mapping 0→'.', 1→'H' passable schwere Deckung, 2/3→'~', 4→'#'); Objective-/Hazard-Fixes (chulak obj2 (4,11)→(6,11), chulak hazard (12,7)→(12,9), cimmeria obj1 (8,2)→(6,2), obj2 (20,10)→(18,10)); als `content/planet-levels.js` + `MAPS.p1_*` + Missionen 1-11/2-13/3-11; BFS-Erreichbarkeits-Tests grün (Details: `blog/captains-log-052.md`). |
| P1 `planet-levels.js` (gemma4, 15/23) | Run `152537` | Schnellstes Skeleton, aber BIOMES fehlen, Reachability-/Garbage-Safety-Bugs | Verworfen — von Qwen4@0.5 überflügelt. |

---

## 5. Offene Benchmark-Ideen (Backlog, nicht beauftragt)

1. **Varianz-Quantifizierung:** D1/P1 je 3× pro temp (0.5/0.6/0.7) — A/B-Siege sind sonst n=1-Anekdoten.
2. ~~**M1-Rerun bei temp 0.5**~~ — ✅ erledigt (Run `20261223-220722`): **18/20** vs 19/20 @0.6 → 0.6 bleibt Default für strukturierte Inhalte (siehe §3).
3. **Bonsai D1 mit erhöhten Budgets** — würde es die 21/28 von Qwen4 knacken? (Langsam: ~20 min/Lauf.)
4. **`--spec-draft-n-max 4/5`** — reiner Durchsatz-Test (spec-decode ist verlustfrei); Acceptance bei n=3 bereits 84-86 % auf P1.
5. **Qwen4-Coder-Expert-Profile** (aus TretiStrata-TODO): 40×256-Profile für Qwen4 statt des 48×256-Flash-Next-Artefakts.
6. **Runner-Härtung:** Auto-Restart des llama-servers bei Mid-Run-Crash (ein Retry hätte Attempt 1 gerettet).

---

*Logbuch gepflegt im v0.46-Pass (Cline + Qwen4-35B-A3B MTP3 als lokaler Subagent). Projekt-Seite: `QUEST-ENGINE-SPEC.md` (IST-Stand), `ROADMAP.md` Phase 6.5/6.6, `blog/captains-log-047.md`.*