# Captain's Log 051 — Chevron 13: Ehre ist eine Wahl (v0.50)

**Status:** Phase-6.5-Pass (Branching-Dialoge, zweisprachige Quests, Entscheidungen) + Release v0.50
**Nächster priorisierter Arbeitspunkt:** Phase 6.6 — taktische Level aus dem P1-Kandidaten (Fit-Prüfung + Objective-Fixes) in CHAPTERS/MAPS integrieren

## Die Geschichte

„Ehre ist keine Gabe, sie ist eine Wahl." — dieser Satz aus dem D1-Benchmark-Kandidaten (Qwen4 @0.6, 21/28) war der Maßstab für diesen Pass: Nicht der Kandidat selbst wurde übernommen, sondern das **Muster** — verzweigte Briefings, in denen der Spieler Entscheidungen mit Konsequenzen trifft. Der Handoff aus v0.48 zeigte genau dafür den Weg: Cleanup-Liste in `references/BENCHMARK-LOG.md` §4 abarbeiten, dann als `content/dialogue-trees.js` + UI-Konsument ins Spiel.

## Cleanup des D1-Kandidaten (nach BENCHMARK-LOG §4)

- **Bridge-Nodes auf 2+ Choices:** Alle 25 Knoten der 4 Szenen sind jetzt echte Entscheidungen (die 7 Single-Choice-Bridge-Nodes bekommen zweite Choices mit eigenen Flag-Konsequenzen, z. B. `model_priority`, `telemetry_archived`, `jaffa_cover`).
- **Conditions ergänzt:** `chevron-9` (n2-c: Naquadah-Sensor-Resonanz) und `cimmeria-hammer` (n4-c: Jaffa-Perimeter) führen jetzt konditionierte Zusatz-Choices; die Bestands-Conditions (`prisoner_trusts_tealc`, `jac_disclosed_subraum_trace`) werden über Dialog-Flags bzw. die neue Quest-Entscheidung von `q-onell` gesetzt — keine toten Gates mehr.
- **Sprach-Lecks entfernt:** Das CJK-Leck „Das ist首要." wurde durch „Das hat Vorrang." ersetzt; dazu „Deine knowledge" → „Dein Wissen", „Wiriren den Korridor zu" → „Wir klappen den Korridor zu", und die nicht-kanonische „Federation" → „die Sicherheit der Erde" bzw. „das SGC". „Sara" → kanonisches „Sarah".
- **Validator härtet:** `validate()` prüft jetzt Bridge-Regel, Condition-Pflicht je Szene, CJK-frei und BFS-Erreichbarkeit (inkl. Vereinigung über konditionierte Kanten) — und der ordnungsabhängige Dangling-False-Positive des Kandidaten ist behoben (Node-IDs werden in Pass 1 gesammelt).

## UI: Branching im Briefing-Flow

- **`showDialogueModal()` / `dlgChoose()` / `dlgSkip()`** (`game/ui.js`): Modal mit Sprecher, Rolle, zweisprachigem Text und Choice-Buttons; gesperrte Choices zeigen 🔒 + i18n-Hinweis statt zu verschwinden; gewählte Flags landen in `S.dlgFlags` und schalten konditionierte Choices frei; `DIALOGUE_MAP` mappt Missionen auf Szenen (1-7, 2-1, 3-2, 3-3).
- **`launchMission()`-Hook:** gemappte Missionen öffnen zuerst den Branching-Dialog; nach Ende (oder Skip) läuft der klassische Briefing-/Gate-Flow unverändert weiter.

## Phase 6.5: Quests in zwei Sprachen + Entscheidungen

- **Zweisprachige Quest-Texte:** Alle 24 Quests tragen jetzt `titleEn/introEn/goalEn/epilogueEn/failEn`; der neue Helper `qT(obj, field)` (`game/engine.js`) liefert je nach Sprache das passende Feld (Fallback DE). Das Quest-Panel rendert über `qT`.
- **Entscheidungen & Konsequenzen:** Drei Quests (`q-onell`, `q-vala`, `q-tealc`) tragen ein `decision`-Feld mit zwei Alternativen und sofortiger Wirkung (Ressourcen/Moral/Flags) — `resolveQuestDecision()` (`game/engine.js`) + Buttons im Quest-Panel + ✔-Quittung + Log-Eintrag. Die `q-onell`-Entscheidung setzt `jac_disclosed_subraum_trace` und steht damit auch den Dialog-Zweig in `sara-rescue`.
- **Ketten-UI-Hinweis:** Das Quest-Panel zeigt bei `nextQuestId` „→ Nächste Quest: …" (i18n in 9 Sprachen).
- **i18n:** 5 neue Keys (`game.dyn.quest.chain_next/decision`, `game.dyn.dialogue.title/locked/skip`) in **allen 9 Sprachen** (DE+EN manuell, ES/FR/ZH/JA/RU/PT/AR als eigene Pakete; `syncLanguageFallbacks` bleibt als Netz).

## Verifikation

- `node test-browser.js`: **564 Prüfungen, 0 Fehler** (536 + 28 neue v0.50-Checks: Validator, Bridge-Regel, Conditions, CJK-frei, Mapping, Modal-Flow inkl. Lock/Skip/onDone, launchMission-Hook, qT DE/EN, 24× zweisprachig, Ketten-Hinweis, Entscheidungs-Konsequenz + Gates, 9-Sprachen-Coverage).
- `node --check` für alle geänderten Dateien bestanden; `?v=0.50`-Cache-Busts (quests/dialogue-trees/engine/ui/i18n-game/i18n-languages + Titel + Portal-Iframe).
- Zero-Dependency & Offline: unverändert — Dialogbäume sind reines Code-Asset.

## Ausblick

- **Phase 6.6:** P1-Kandidat `planet-levels.js` (Qwen4 @0.5, 19/23) — Fit-Prüfung taktisches Raster vs. visuelle Planeten-Dateien + Objective-/Hazard-Fixes in den beiden Handcrafted-Leveln (chulak/cimmeria), dann Integration in CHAPTERS/MAPS.