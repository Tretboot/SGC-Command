# Captain's Log 055 — MOD-Sample-Mischer: Legale Samples, eigene Noten (v0.54)

**Status:** Feedback-Pass (Mod-Samples/Mutieren) + Release v0.54
**Nächster priorisierter Arbeitspunkt:** Progressions-Pass (Karte leer beim Start, Entdecken/Entschlüsseln, Waffen-Freischalten über Forschung/Beute)

## Der Rechtebefund zuerst (wichtig!)

Die Suche nach „legalen klassischen Samples" (Lost Patrol, Lotus, WC-Mods) führte zu einem klaren Ergebnis:
- Die `wing_commander_*.mod` aus Solo Wing 1990 sind laut dessen eigenem Legal-Framework **Transkriptionen der WC1-Amiga-Originalmusik** — fremdes Werk, nicht redistribution-fähig.
- Kommerzielle Amiga-Klassiker (Lost Patrol & Co.) sind likewise urheberrechtlich geschützt; ein Web-Scan lieferte keine vertrauenswürdige CC0/PD-Quelle (Suchmaschinen blockten, Wikipedia referiert nur die Band).
- **Konsequenz:** Der Mischer bundelt keine fremden Samples. Quellen: (a) deterministisch synthetisierte Paula-Style-One-Shots (eigene Synthese, 8-bit-quantisiert, LCG-deterministisch), (b) die eingebaute Original-Chiptune-MOD, (c) **Lost-Patrol-/Lotus-Hommages als EIGENE Kompositionen** im Amiga-Stil (Präzedenz: hit-tracks.js), (d) Nutzer-eigene `.mod` per File-Dialog (lokaler Import, keine Redistribution).

## Was gebaut wurde (v0.54)

- **`game/mod-mixer.js`** (neu): `SGC_MOD_MIX` mit 5 Lanes (Kick/Snare/Hat/Stab/Vox), Gain-Slidern + Mute, Groove-Stile (`groove`, `lostpatrol`, `lotus` — eigene Noten-Muster), `playGrid/mashup/playHomage`, `loadUserSamples/loadUserFile` (parseMod → Float32-Samples in Lanes), Headless-sicher ohne AudioContext.
- **Strudel-Modal:** neue Sektion „🎛 MOD-Sample-Mischer" mit Lane-Slidern/Mute, Grid-Test, beiden Hommages und `.mod`-Upload; Toolbar bekommt **„🎛 MUTIEREN + MASHUP"**: `mutateCurrentSong()` läuft, darüber legt der Mischer seine Grid-Ebene (Stil je Instrumenten-Rack: X-COM-Rack → Lost-Patrol-Hommage), plus Cineastic-Banner.
- **i18n:** 4 Mischer-Keys in allen 9 Sprachen.

## Ein echter Bug, den der Test fing

`ensureCtx()` cached den AudioContext — die alte Fassung schrieb einen fremden/mock-`SFX.ctx` (Test-Rest `{currentTime:0}`) VOR dem Guard in den Cache; der zweite Aufruf holte ihn per Cache-Hit ohne Guard und crashte auf `createBuffer`. Fix: Cache nur mit vollem Guard übernehmen + defended Checks in `bufferFor/trigger` + `currentTime`-Fallback. Der Testblock hätte diesen Bug nie gesehen, wenn er nicht headless gelaufen wäre — genau dafür ist er da.

## Verifikation

- `node test-browser.js`: **601 Prüfungen, 0 Fehler** (589 + 12 Zeilen: 11 neue v0.54-Checks + LOAD für mod-mixer.js).
- `node --check` für mod-mixer/ui/test-browser bestanden.
- `?v=0.54`-Busts (mod-mixer neu, ui + Titel + Portal-Iframe).

## Ausblick

- **Progressions-Pass (nächster Durchgang):** Sternenkarte beim Spielstart fast leer (nur SGC + kanonische Erstadresse Chulak), Entdecken via Missionssieg/MALP-Sonde mit Kosten statt Gratis-Probe, Chaptersprung-Auto-Discovery entfernen; Waffen/Rezepte erst nach Forschung/Entdeckung in Craft- & Equip-Dropdowns.