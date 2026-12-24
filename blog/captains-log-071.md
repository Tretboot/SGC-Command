# Captain's Log 071 — N11: Langara & planetenspezifische Voxel-Landmarks (v0.60)

**Status:** Nacht-Pass N11 (Auftrag: „Level schöner & weiter designen, jeden Planeten näher am Serienvorbild")
**Nächster Punkt:** Dialoge/Quests erweitern; danach i18n-Backfill-Welle

## Neuer Planet: Langara

Kanon-Welt aus dem Franchise ( Atlantis-Staffel 1, Ta'el'das/Glassplitter-Regen) zieht ein: `PLANETS.langara` (hostile, Kap. 2, Gate-Adresse) + `PLANET_PROFILES.langara` (Desert-Biome, Jaffa-Fraktion) — Patrol-Missionen generieren automatisch.

## Planeten-Landmarks als Voxel-Skulpturen (`pushPlanetLandmark`)

Statt nur Biome-Generik kennt die taktische Map jetzt **planetspezifische Silhouetten**:

- **Abydos:** Tempel-Obelisk mit Kapitell + Sarkophag-Platte (bei Beschädigung fehlt der Sarg-Deckel).
- **Chulak:** rote Felsspitzen in drei Höhen + Jaffa-Banner-Fleck.
- **Kheb:** Steinzirkel aus fünf Monolithen (Hüter-Anmutung).
- **Orilla:** gebrochene Ringbögen über einem Sockel (antiker Mondposten).
- **Langara:** glassplittrige Spalten in halbtransparentem Blau (Glassplitter-Regen).
- Unbekannte Planeten fallen sauber auf den alten Biome-Landmark zurück.

`gl3d.js` ruft den neuen Builder planet-bewusst auf (`C.mission.planet`), mit Fallback-Guard für Alt-Saves/Tests.

## Verifikation

- `node test-browser.js`: **1125 Prüfungen, 0 Fehler** (Langara+Profil, Geometrie aller fünf Landmarks, Fallback-Spy, gl3d-Wiring).