# Captain's Log 065 — N5: Sprach-Panel mit Abdeckungs-Badge & i18n für die Engine-Meldungen (v0.60)

**Status:** Nacht-Pass N5
**Nächster Punkt:** N6 — Random Events & Visual-Novel-Raumszenen

## Das einklappbare Sprach-Panel

Der 🌐-Button im Header war früher ein Blind-Cycle-Button. Jetzt klappt ein Panel auf: **alle 9 Sprachen mit Eigenname + Endonym + Abdeckungs-Badge in Prozent** (Keys der Tabelle im Verhältnis zur DE-Basis; grün ≥99 %, gelb ≥80 %, rot darunter). Die aktive Sprache ist markiert, ein Klick wechselt sofort (`I18N.setLang` + `renderAll`), ESC oder erneuter Klick schließt. Damit ist der Sprachstand **sichtbar** statt behauptet.

## Engine-Meldungen entdeutscht

Alle neuen N3/N4-Meldungen (Rekrutierung, Upgrades) plus die Tages-Log-Zeilen (Produktion/Rationierung/Versorgung/Verbrauch) laufen jetzt über **16 neue Keys × 9 Sprachen** — die harzkokierten deutschen Toasts/Logs aus den letzten Nächten sind damit Geschichte.

## Verifikation

- `node test-browser.js`: **1038 Prüfungen, 0 Fehler** (Panel öffnet mit Badges & Endonymen, pickLang wechselt & schließt, Keys ×9, Engine-Quell-Check).