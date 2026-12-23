# Captain's Log 058 — Sprach-Pass: Alles in allen neun Sprachen (v0.57)

**Status:** Sprach-Vollständigkeits- & Verlinkungs-Pass
**Nächster priorisierter Arbeitspunkt:** Onboarding-Tour (geführter Einstieg durch alle Systeme)

## Die Frage: „Warum ist das Spiel meistens auf Englisch?"

Audit-Ergebnis: Die Basis steht — `I18N.defaultLang='de'`, Persistenz über `localStorage['sgc_lang']`, **keine** Navigator-Auto-Erkennung. Wer Englisch sieht, hat einmal `sgc_lang='en'` gespeichert (Dropdown-Wechsel) — ein Wechsel zurück auf DE ist überall möglich. Die **reellen** Lücken waren hartkodierte Strings, die in keiner Sprache übersetzt wurden, und eine fehlende Sprach-Verlinkung im Hub.

## Behobene Lücken (18 neue Keys × 9 Sprachen)

- **Kampf-HUD (Canvas):** `▶ SPIELER / ⚔ GEGNER` → `game.dyn.combat.phase_player/phase_enemy`; „Halte X Runden" → `hold_rounds`; Button „RUNDE BEENDEN" → `end_turn_btn`.
- **Roster-Karten:** „🛏 Ins Krankenbett", „🏥 Krankenstation", „🏢 Bereit" → `roster.to_bed/to_medbay/ready`.
- **Basis-Zuweisungs-Dropdowns:** „Patient ins Bett legen… / Personal zuweisen…" → `base.assign_bed_ph/assign_staff_ph`.
- **MedBay-Grafik:** „DECKE"-Label → `medbay.blanket`.
- **Speicher-Modal (komplette Chrome):** Titel, Speichern, Laden, Löschen, Zwischenablage, Import, .json-Download/-Upload → `save.*` (8 Keys).
- Alle 18 Keys **explizit** in DE/EN (i18n-game.js) und ES/FR/ZH/JA/RU/PT/AR (i18n-languages.js) — kein Fallback-Raten, Gate prüft Explicit-Existenz pro Sprache.

## Verlinkung („passend verlinkt")

- **hub.html** hatte nur den DE/EN-Toggle-Button — jetzt wie das Portal ein 9-Sprachen-`<select>` (gleicher Storage-Key `sgc_lang`, `onchange=I18N.setLang`).
- Portal (`index.html`) und In-Game-Header führen bereits 9-Sprachen-Selectoren; alle drei schreiben/lesen denselben Key → Wechsel wirkt sofort in allen Panels (`I18N.onChange(renderAll)` bzw. `data-i18n`-Reapply im Portal).
- Cache-Busts: `?v=0.57` in game/index.html, index.html-iframe und hub-iframe; Versionen ui.js/combat.js 0.57, i18n-portal.js 0.57.

## Verifikation

- `node test-browser.js`: **790 Prüfungen, 0 Fehler** (+176: 9 Sprachen × 19 Explicit-Checks + 6 Quell-Checks für Key-Verwendung in ui/combat/hub).
- `node --check` für ui/combat/i18n-portal/i18n-languages/i18n-game ✓.

## Ehrliche Restliste (ROADMAP 6.11, späterer Politur-Pass)

Transientes Feedback (Toast-/Confirm-Texte wie „Slot X gelöscht?", departments-/Strudel-Fließtext, Tutorial-Prosa) ist teils noch DE/EN-only; die sichtbare Chrome (Buttons, Labels, HUD, Modal-Titel) ist jetzt vollständig. Wird als eigener Politur-Durchgang nachgeführt, damit dieser Pass reviewbar bleibt.