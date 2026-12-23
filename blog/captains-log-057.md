# Captain's Log 057 — Release 0.56: Der Stand im ZIP (Release-Pass)

**Status:** Release-Pass — aktueller Stand als Offline-ZIP paketiert + Release-Ritual wiederbelebt
**Nächster priorisierter Arbeitspunkt:** Sprach-Vollständigkeits-Pass („alle Sprachen komplett überall, passend verlinkt"), danach Onboarding-Tour

## Warum dieser Pass

Auftrag: „Den aktuellen Stand einmal packen und als Release raushauen." Das Release-Ritual (HANDOFF §0.5 Regel 5) war seit v0.40 ausgesetzt und der Download-Link im Portal zeigte sogar ins Leere (`SGC-Command-042.zip`, existiert im Root nicht mehr). Beides gefixt.

## Das Release-Paket

- **`release/SGC-Command-0.56.zip`** — 134 Einträge, 1,108 MB: Portal (`index.html`, `hub.html`), komplettes Spiel (`game/`), Content (`content/`), Captain's Logs (`blog/`), Referenzen (`references/`), Tools (`tools/`), `test-browser.js` + alle Specs/Dokus (HANDOFF, README, ROADMAP, ART-*, QUEST-ENGINE-SPEC, INVENTAR-SPEC, LEVELEDITOR-SPEC, KONFERENZ, KONZEPT-v3, LICENSE). Doppelklick auf `index.html` oder `game/index.html` läuft offline.
- **`release/SGC-Command-0.56.zip.sha256`** — Prüfsumme `202c16ad1092fd8ef82671dbd012698642195622305621a95f80ab8c1d8c7ecf`; das Portal verlinkt die `.sha256`-Datei statt einen Hash ins HTML zu brennen (keine Zirkularität ZIP↔HTML).
- **Download-Panel repariert:** Link zeigt jetzt auf `release/SGC-Command-0.56.zip`, ZIP-Name + Meta-Zeile aktualisiert — die Meta-Keys (`portal.dl.meta`) wurden in **allen 9 Sprachen** gepflegt (DE/EN in i18n-portal.js, ES/FR/ZH/JA/RU/PT/AR in i18n-languages.js).
- **Ausgeschlossen:** `.git`, `personas/` (konfidentiell!), `release/` selbst, `node_modules`.

## Was das Paket enthält (Reise der letzten Durchgänge)

v0.49 Blender-MCP-Feinschliff (Todesgleiter-Wrack, Langhaus-Detail, schattierte Planeten-Kugeln, UI-Polish) · v0.50 Branching-Dialoge + zweisprachige Quests + Entscheidungen + Ketten-Hinweis · v0.51 taktische Level aus dem P1-Kandidaten · v0.53 UX-/Logik-Fixes (Tag-Ende, Klick-Diebstahl, Vollbild-Rand, Kolonie-Visit) · v0.54 MOD-Sample-Mischer + Mashup (rechtebefest: nur eigene Samples) · v0.55 Progressions-Pass (leere Karte, Entdecken/Entschlüsseln, Bauplan-Gates).

## Verifikation

- `node test-browser.js`: **614 Prüfungen, 0 Fehler** (Stand v0.55, unverändert in diesem Pass außer Portal-Doku).
- ZIP-Inventor & Größe geprüft (134 Einträge / 1,108 MB); SHA-256-Datei neben dem ZIP.
- Tag `v0.56` + Push inklusive ZIP & Prüfsumme (Konvention: Release-ZIPs liegen im Repo).

## Ausblick

- **Sprach-Pass (nächster Durchgang):** Audit der hartkodierten Strings (Canvas-HUD, Roster-Buttons u. a.) → i18n-Keys in 9 Sprachen + Sprach-Verlinkung prüfen (Dropdowns, Persistenz, Portal↔Spiel).
- Danach: Onboarding-Tour, Tagesende-Teaser, MedBay-DnD/Ausrüstung, Forschung+Basispersonal, Blender-Referenzrecherche.