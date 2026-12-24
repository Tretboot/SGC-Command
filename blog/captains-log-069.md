# Captain's Log 069 — N9: Story um jeden — VN-Arcs, Zähler-Quests, neue Planeten, Charakter-Grafiken (v0.60)

**Status:** Nacht-Pass N9 (Content-Ausbau auf Auftrag: „Story um jeden, VN-Storylines, mehr Questlines, Planeten, Char-Grafiken")
**Nächster Punkt:** N6-Texte in 7 Sprachen nachziehen; danach Outpost P2/P3

## VN-Storylines (`content/vn-arcs.js` + Viewer)

Drei Arcs mit je **3 Scenes à 3 Zeilen** (de/en), kanon-nah mit Serien-Humor:

- **McKay:** „Die kalibrierte Stunde" / „Zelenka-Protocol" / „Ein bekanntes Faktum (Fortsetzung)" — inclusive Zelenka-Dynamik („Nichts. Deshalb funktioniert es ja.").
- **Beckett:** „Grundsätze" / „Tretonin" / „Das Mikroskop" — Beckett as principle medic, with Beale cameo.
- **Wallace:** „Terminal-Prinzipien" / „Das brennende Ding" / „Abkürzungen" — the restart-first philosophy and the coffee-machine promise.

**Mechanik:** Scenes sperren progressiv (`S.vnSeen`), der Entry-point ist die **Bewohner-Zeile im Raum-View** (Namen sind jetzt Buttons). Pro abgeschlossener Scene zählt `qCount.scene_talk` — und schaltet Quests frei (unten).

## Zähler-Questketten (6 neue Quests, `content/quests.js`)

Neues Engine-Konzept `cond:{key,need}` + `advanceRoomQuests()` im Tag-Ende:

- **Labor:** q-lab-1 (2 Forschungsabschlüsse), q-lab-2 (5) — Carter & McKay-Kontext.
- **MedBay:** q-med-1 (3 Heilungs-Tage), q-med-2 (7 Tretonin-Kohorte) — Beckett-Kontext.
- **VN:** q-vn-1 (3 Gespräche), q-vn-2 (6 Stimmen) — Daniel dokumentiert die Basis-Stimmen fürs Archiv.

`checkQuests()` aktiviert cond-Quests ohne Char-Gate; alle 6 Quests sind vollständig zweisprachig (titleEn/introEn/goalEn/failEn/epilogueEn) — die Alt-Invarianten (POOL-Konsistenz, Zweisprachigkeit) bleiben grün.

## Neue Planeten

**Kheb** (ch 2, Oma Desalas Welt, mystic-Jungle-Patrouillen) und **Orilla** (ch 3, antiker Mondposten mit stillen Ringsystemen — idealer Outpost-Standort) inkl. `PLANET_PROFILES`-Einträge und Patrol-Mission-Generierung.

## Charakter-Grafiken

`LOOK_OVR` in `art.js`: Look-Overwrites für die Wissenschaftler (McKay messy+Brille, Zelenka sleek-dark, Lam bob, Beckett Bart, Beale grey+Brille, Wallace fringe) — `lookOf()` merged sie, `drawFace()` rendert Brille & Bart als Pixel-Details. Portraits für NPCs funktionieren jetzt über `portrait({name,…})`.

## Verifikation

- `node test-browser.js`: **1103 Prüfungen, 0 Fehler** (Arc-Struktur, VN-Flow mit Sperren & Zähler, Quest-Abschluss via Zähler, Planeten-Descri, Portrait-Render).
- Ein Zwischenfall dokumentiert: vier nahte Patch-Runden an `quests.js` hinterließen Feld-Müll; der Block wurde sauber per Region-Replace neu gesetzt — Gate danach grün.