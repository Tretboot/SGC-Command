# Captain's Log 072 — N12: Branching-Dialog „Die Hüterin von Kheb" (v0.60)

**Status:** Nacht-Pass N12 (Dialog-/Quest-Erweiterung)
**Nächster Punkt:** i18n-Backfill-Welle (N6/N9/N10-Texte in ES/FR/ZH/JA/RU/PT/AR); danach Outpost P2

## Der neue Dialog

`SCENES['kheb-guardian']` mapped auf `patrol_kheb` (DIALOGUE_MAP): 5 Knoten, 4 Sprecher (Oma Desala, O'Neill, Jackson, Carter), **Bedingungs-Choice** (`flag:kheb_sung` öffnet Carter-Rückwärts-Symphonie-Zweig) und zwei End-Wege (Rat annehmen/Frequenz archivieren). Zwei Pfade durch die Hüterin: „Singen" (Adresse eingeben) vs. „Zuhören" (Rat & Frequenz).

## Validator & Tests

Der erweiterte Validator (v0.50) verlangt Metadaten (id/title/titleEn/planet/characters≥2), ≥5 Knoten und ≥1 konditionierte Choice — die Szene wurde nach den ersten Syntax-Fallen (fehlende Kommas, O'Neill-Apostroph) komplett per Zeilen-Rewrite gesetzt und besteht nun. Der Alt-Test „4 Szenen mit Conditions" wurde auf 5 Szenen erweitert (kheb-guardian zählt jetzt mit).

## Verifikation

- `node test-browser.js`: **1125 Prüfungen, 0 Fehler**.