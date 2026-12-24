# Captain's Log 077 — Chevron 15c: VN-Bühne, Tech-Dossiers & Kanon-Lore (v0.61)

**Status:** Raum-Szenen als Visual-Novel-Bühne mit Portraits; Tech-Lore + Dossier-Dokumente; Xenonauts-Erwähnungen entfernt; Schiffspalette nach Referenzbildern
**Nächster priorisierter Arbeitspunkt:** Emoji→Art-Coverage (Basis-/Kolonie-Icons), Loop-Pass, Outpost P2+

## Die Geschichte

Drei Feedbacks aus dem Sesselspiel: Die Raum-Szenen waren „nur ein paar Texte" —
gewünscht war Adventure-/Visual-Novel-Feeling mit Portrait im Raum. Der Luftkampf
nannte sich zu offen „Xenonauts-Modus". Und zu den erforschbaren Dingen fehlte die
Stimme: was erwartet der Wissenschaftler davon, wie hilft es — plus ein Dokument
am Ende, inspiriert von Terminal-/Enzyklopädie-Lore anderer Spiele.

## Slice 5 — VN-Bühne & portraits

- `renderVNStage()` in `game/ui.js`: Kulissen-Canvas (prozedural: Labor-Screens,
  MedBay-Betten, Tor-Ring mit Chevrons, Kasernen, Werkstatt, Kantine, Korridor)
  + 92px-Pixel-Portrait des Sprechers (`vnPortraitData()` skaliert `drawFace` aus
  `art.js`) + Namenskarte + Dialogbox mit Fortschritt.
- `showRoomScene()` & die VN-Arcs laufen darüber; Sprecher-Aliase
  (`VN_SPEAKER_ALIAS`) ordnen „Dr. Carter" → Samantha-Caracter-Look usw.
- NPC-Plaudern (`showNPCChat`) zeigt jetzt ebenfalls ein Portrait.

## Slice 5b — Tech-Lore & 📄 Dossier

- `TECH_LORE` in `game/engine.js`: alle 13 Forschungszweige mit Wissenschaftler
  (Carter/Siler/McKay/Fraiser), Erwartung & Nutzen — zweisprachig, kanonnah
  recherchiert im **Stargate-Lexicon** (rdanderson.com: Death Glider, Ha'tak,
  Al'kesh, Zat'nik'tel, Trinium, ZPM…).
- `showTechDossier(id)`: Dokumenten-Modal im Terminal-/Enzyklopädie-Look —
  Klassifizierungs-Stempel (ENTWURF/FREIGEGEBEN), Abschnitte PRINZIP /
  ERWARTUNG (mit Wissenschaftler-Portrait) / FELD-NUTZEN / FELDNOTIZ,
  Formular-Fußzeile „SGC-CHEYENNE · FORM 27B/6-D".
- 📄-Button auf jeder Tech-Karte; das aktive Projekt zeigt im Labor-Panel
  zusätzlich das Wissenschaftler-Zitat.

## Cleanup & Referenzen

- „Xenonauts" aus sichtbarer UI & Doku entfernt (departments, space-combat,
  README, ROADMAP, Captain's Logs) — neutral als „RTwP-Taktik" formuliert;
  Regressionstest verbietet Rückfälle in den UI-Quellen.
- Referenzbilder `references/{glider,Mothership,earthship}.png` ausgewertet
  (neues Tool `tools/img-palette.ps1` extrahiert dominante Paletten):
  Ha'tak → GraBronze-Ton, Glider → Stahl-Blau, Earth-Ships → Slate-Blau/Teal.
  Farbkorrektur als `SHIP_COLOR_FIX` im Generator, Kits regeneriert.
- Lexicon-Fundstück kanonisiert: „Pyramiden auf Planeten werden als
  Landepedestale für Ha'taks gebaut" — unsere Pyramiden-Landeplattform
  (Slice 4) ist damit lore-korrekt platziert.

## Qualität

- `node test-browser.js`: **1190 Prüfungen, 0 Fehler** (1181 → 1190).
- Zero-Dependency & Offline bleiben heilig.

## Ausblick

- Emoji→Art-Coverage (Basis-Sidebar, Kolonien), Loop-Pass (Wochendossier,
  Bedrohungseskalation), Outpost P2–P4.