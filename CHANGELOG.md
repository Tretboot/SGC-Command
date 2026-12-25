# Changelog — SGC Command

## v0.67 (25. Dezember 2026)

### N27 — „Chevron 16: Wachwechsel & Kriegsmärsche" (Sequenz, Basis-Leben, Fraktionen, Strudel-Learnings)

#### Sequenz-Fix: Das Gate kommt jetzt VOR der Reise
- **Narrative Reihenfolge korrigiert:** Journey-Missionen (2-1, 3-1, 4-1, 2-16, 4-11) spielen zuerst die **Gate-Animation** (Dialing → Wurmloch → Landung), dann die **Reiseebene** (Zwischenkarte mit Marsch, Wetter & Encounters) und zuletzt das Gefecht. Vorher stand die Reisekarte VOR der Gate-Sequenz — narrativ rückwärts.
- **Technik:** `launchMission(mission, teamIds, startWithAuto, skipJourney, skipGate)` — bei Journey-Missionen läuft `playGate(...)` mit `startJourney` als Callback; `activateMission` verbraucht das `skipGate`-Flag (kein zweites Gate nach der Reise). Beide Post-Journey-Pfade (`journeyBeginMission` + Hinterhalts-Abort) setzen das Flag; **Recon-Pfad dichtet es ab** (`applyReconChoice`/`closeRecon` löschen es — kein Leak in folgende Missionen). Nicht-Journey-Missionen & Korridor-Cutscenes (N24) bleiben unverändert.

#### Basis-Wuselfaktor & größeres Roster
- **8 unbenannte Garnison-Soldaten** (`BASE_NPC_POOLS` in `base.js`) laufen deterministisch über eigene Ebenen in `drawBasePeople` — sichtbar im **Pixel- UND 3D-Basen-View** (GL3D.renderBase ruft dieselbe Funktion): neben der namhaften Crew (O'Neill, Carter, Teal'c & 27 weitere Rekruten) läuft jetzt die normale Mannschaft durch die Korridore — andere Ebenen, Tempi, Richtungen.
- **Roster wächst auf 45** (15 Namhafte + **30** generierte Rekruten, Seeds 100–129 — Namen/Looks/Akten via `registerRecruit`).

#### Fraktionsvielfalt: Mehr als nur Jaffa
- **3 neue Gegnertypen** mit eigenen Attributen, Gesichtern (art2-Pixelkunst), Kampf-Körpern (Detail: Kull-Helmplatte, Unas-Kriegsbemalung), Moral- & Schock-Werten:
  - **Unas** (70 HP, Moral 85) — primitive Krieger der P3X-888, Knochen-Schultern, wildes Haar
  - **Kull-Krieger** (95 HP, Moral 105) — Anubis' unstoppbare Schwerpanzer mit Visor-Glut
  - **Replikatoren-Block** (80 HP, Moral 120) — geometrische Silber-Riesen mit Sensoren
- **Verdrahtung:** 3-8 (Tartarus) mit 3 Kull-Wächtern; **neue Mission 3-14 „Die Wilden von P3X-888"** (Unas-Heimatwelt, 5 Unas + 4 Veteranen); 4-10/4-11 mit Replikatoren-Blöcken; **P3X-888 Profil → Fraktion `unas`** (Patrouillen spawnen jetzt Unas).

#### Strudel-Learnings (Recherche: Codeberg `uzu/strudel` + strudel.cc, CHANGELOG 2025/26)
- **Native Compiler-Features** (Eigeneimplementierung — keine AGPL-Codeübernahme, Zero-Dependency-Regel hält):
  - **`trem(rate, depth)`** — Tremolo-LFO (Sine-Oszillator → Gain-Modulation) hinter dem Envelope-Gain in `_scheduleNote`
  - **`euclid(k, n)`** — Euclid-Rhythmus (`_euclidMask`, Bresenham-artige Maximalverteilung von k Onsets über n Schritte; Learning aus Strudels `euclidish`)
  - **`gtk` Goa-Trance-Kick** — langer Pitch-Sweep (210→44 Hz) + Click-Transient + Distortion (Learning aus Strudels `goabd`-Synth, Dez. 2026)
- **2 neue Fraktions-Showcases (je 4 Stages, compile-verifiziert):** `sgc_kull_march · Children of Anubis` (B-phrygisch, Euclid-Kriegstrommel, Tremolo-Metall, 112 BPM) & `sgc_unas_rites · Primal Rhythms` (e-Moll, zwei Euclid-Ebenen, Knochenflöte, 88 BPM). Playlist-Pools combat/boss erweitert. **Situations-Musik-Hooks:** Missionen mit Kull-Gegnern → Kull-Marsch, mit Unas → Unas-Riten. Katalog: **21 Themes × 4 Stages = 84 Arrangements**.

#### Release-Ritual
- **Branding-Bump 0.62 → 0.67 „Chevron 16"** in 9 Sprachen (portal.html, i18n-portal.js, i18n-languages.js — 72 Ersetzungen) + **neues wiederverwendbares Tool `tools/bump-brand.js`**; stale PT/AR-Footer (seit v0.40) mitgezogen; Portal-Branding-Test aktualisiert.
- Release-ZIP + SHA-256 + Tag `v0.67` + GitHub-Release mit ausführlichen Notes (`release/RELEASE-NOTES-v0.67.md`).

### Tests
- **+34 Headless-Assertions (1596 → 1630/0):** N27-Block A–E — Sequenz-Logik (Gate-first + skipGate-Kette + Flag-Consumption), Basis-NPCs + Roster-Größe, Gegner-Stats/Spawns/Patrouillen, Euclid-Maske + Trem-/Euclid-Voice-Methoden + 8 Stage-Compiles + Musik-Hooks, Gegner-Gesichter. **N16/S6-Journey-Tests an die neue Reihenfolge adaptiert** (Gate → skipGate → Zwischenkarte → Recon-Vignette → Intel → Gefecht). Theme-Zähltest 19 → 21 (84 Arrangements).

---

## v0.66 (25. Dezember 2026)

### N26 — „Zwei neue Welten, eine Zitadelle" (schönere Level)
- **2 neue Planeten + Biome:** **Solenne (Polarlichtwelt, Biom `aurora`)** & **Vyra (Kristallwelt, Biom `crystal`)** — Sternenkarten-Einträgen, Planetenprofile (Vyra = Replikatoren-Fraktion → Patrouillen spawnen Drohnen/Replikatoren), Journey-Biome mit neuen Deko-Render-Zweigen (Polarlicht-Vorhänge + Eisfunken / Kristallnadeln + Funk) und eigenem Wetter (`aurorawind` −2, `shardfall` −3 Treffer als Kampfunter-Modifier).
- **3 handgebaute 24×16-Taktik-Level** über den neuen `tilesFromSketch`-Konverter ('.' offen / 'c' behbare Deckung / 'L' Riss-Lava-Pool / 'X' Gebäude): **Solenne** „Terrassen des Polarlichts" (Gletscherterrassen, Goa'uld-Himmelswerft, **Eispalast-Grotte** als Section), **Vyra** „Das Kristallgewölbe" (Kristallfelder, antikes Gewölbe als **Vault-Section** mit Drone/Replikatoren-Besatzung), **Delmak** „Die Zitadelle" (Lavaschluchten, **Kasernen-Section**) — Mission **3-7** damit von der generischen `volcanic`-Karte auf die handgebaute Festung upgraded.
- **2 neue Missionen:** **2-16 „Licht über Solenne"** (Journey + Assault) & **4-11 „Das Kristallgewölbe"** (Journey + Assault) — beide mit Reiseebene über dem neuen Biom.
- **2 neue 4-Stage-Strudel-Tracks:** `planet_solenne` „Aurora Cantos" (F-Dur, 96 BPM — Shimmer-Arpeggios & Gletscher-Glocken) & `planet_vyra` „Crystal Litany" (e-Moll, 90 BPM — Geoden & Kristall-Glocken); alle 8 Stages `STRUDEL.compile`-verifiziert (**76 Arrangements** gesamt), BIOME_TO_THEME-Mapping + Basis-Playlist.
- **Renderer-Polish:** Iso-Paletten (`_ISO_PAL.aurora` Gletscher-Blaugrau / `.crystal` Amethyst) + Höhen-Gruppen (aurora in der Staffel-Gruppe, crystal in den Terrassen-Gruppen); 3D-SkyMap (Polarlicht-Nacht / Amethyst-Gründämmerung) + Biome-Partikel (Aurora-Moten teal/violett, aufsteigender Kristall-Funk, pCount 48 für aurora); `expandBattleMap`-Landschaftsgenerierung (Gletschriffe/Frostspalten bzw. Kristallnadeln/Energieadern); Kampf-Backdrops + Cine-Titelzeilen für beide Themes.
- **Validierung:** `validateLevel`-Biome-Whitelist um `aurora`/`crystal`/`volcanic` erweitert; alle neuen Level bestehen `validateLevel` + `validateConnectivity` (Level vom Spawn, Sections zwischen Link-Kacheln, MAPS-Zeilen mit GG-Gate-Anker; Objectives/Hazards/Doors begehbar & erreichbar).

### Tests
- **+60 Headless-Assertions (1505 → 1565/0):** N26-Block A–H — Planeten/Profile/Journey-Biome, Level-Struktur (16×24) + Validierung + Konnektivität + MAPS-Wiring, Missions-Wiring (2-16/4-11/3-7), Track-Existenz + 8 Stage-Compiles, Iso/3D/Kampf-Verdrahtung, Combat-Smoke (startCombat + Section-Wechsel + 3D-Render), Journey-Smoke (aurora/crystal-Deko), Patrouillen auf beiden neuen Welten. Theme-Zähltest 17 → 19 (68 → 76 Arrangements).

### Feinschliff (N26.2) — Quality-Pass nach der Level-Expansion
- **Palette-Lücken geschlossen (bestehend seit N18/N20):** `_ISO_PAL` kannte kein `ash`/`ocean` → Vesta (2-14) & Pelagos (3-12) wurden im Iso-Renderer mit der *Wüsten*-Palette gezeichnet; die Top-Down-`PAL` (hex-render.js) kannte `ash`/`ocean`/`aurora`/`crystal` ebenso wenig → gleicher Desert-Fallback in der Top-Down-Ansicht. Alle fünf Themes (inkl. `temple` als Future-Proofing für `theme:'temple'`) haben jetzt eigene Paletten — kein Desert-Fallback mehr.
- **Journey-Wetter lebt jetzt auch auf dem Schlachtfeld:** `drawCombatAtmosphere` bekam Zweige für `ashfall` (sinkende Ascheflocken + aufsteigende Glut), `squall` (windgetriebener Regen), `aurorawind` (ruhiges Polarlicht-Flimmern teal/violett) & `shardfall` (fallende Kristallplitter) — bisher hatten nur sandstorm/rain/blizzard/mist Partikel.
- **3D-Sky + Partikel:** skyMap-Einträge für `ash`/`ocean`/`langara`/`hebridan`/`temple` (fielen bisher auf Desert-Sky), Ash-Ember-Partikel (pCount 48), `langara` teilt sich die Desert-Sand-Motes.
- **Geometrie & Kino:** `slopeThemesN23` enthält jetzt `aurora` (Gletscher-Slopes); **Cine-Titelzeilen** für `ash`/`ocean`/`langara`/`hebridan` (DE/EN).
- **Audit-Befund:** Journey-Wetter wird pro Einsatz verbraucht (`combat.js:1910`) — keine Modifier-Lecks; `ch`-Feld informativ; gl3d hat keine separate Terrain-Palette (nur Sky/Fog) — alle Paletten-Karten sind damit komplett.

### Tests (N26.2)
- **+31 Headless-Assertions (1565 → 1596/0):** Palette-Fallback-Checks (verhaltensbasiert via `_isoBiomePalette`), Top-Down-PAL- & skyMap-Registrierung, Wetter-Partikel-Zweige, Slope-Theme, Biom→Track-Kette für alle sechs nachgereichten Themes (`startBiomeTheme` verhaltenstest), Render-Regression ash (2-14) & ocean (3-12) mit neuen Paletten. Lehrstunde: Palette-Regex toleriert Alignments-Whitespace (`\s*`) — Whitespace ist Konvention, kein Vertrag.

---

## v0.65 (25. Dezember 2026)

### Audit-Pass (Ornith 1.5 35B-A3B)
- **Echter i18n-Bug gefixt:** `game.dyn.vn.done` (letzter-Nachrichtendruck-Label in Räumen-VN, `game/ui.js:4035`) war in 7 Mintsprachen (`es/fr/zh/ja/ru/pt/ar`) definiert, **fehlte aber in Deutsch (Standard) und Englisch**. Die bisherigen Paritätstests prüften nur DE↔EN und fängten das nicht ab → ein deutscher Spieler sah sonst die nackte Schlüsselkette statt „Geschichte beendet". Key in `game/i18n-game.js` (DE/EN) ergänzt.
- **i18n-Paritätstcap erweitert** (`test-browser.js`): Referenz-Schlüssel = EN; alle 8 Nicht-EN-Sprachen tragen jetzt denselben Keyspace (1 kompakter Check mit Fehlerliste). Fängt genau die soeben gefixte Bug-Klasse zukünftig ab.
- **Tests bereinigt:** 5 reine Kommentar-Grep-Tests aus `test-browser.js` entfernt (`iso.js.includes('natürlichere Schrägen')`, `sound.js.includes('Sub-Layer')`, `sound.js.includes('One-Pole-Tiefpass')`, `sound.js.includes('NES-Stil')`, `art.js.includes('Cute-Sprite-Upgrade')` — alle prüften `//`-Kommentare, kein Verhalten). Top-Down-Flecktarn-Lücke durch echten Render-Code-Marker (`globalAlpha = 0.08`) ersetzt.

### Performance
- Hot-Pfade geprüft (Combat-Render, Iso-Renderer, Animationsschleifen): kein pro-Frame-Regex, kein per-Frame-`JSON.stringify`, keine `setInterval`-Leaks. Befund: sauber — kein Eingreifen nötig.

### Tests
- **1505 Headless-Assertions, 0 Fehler** (vorher 1508/0; -3 netto, höhere Abdeckungsqualität). 52/52 game-Dateien + `test-browser.js` syntax-clean (`node --check`).

---

## v0.64 (25. Dezember 2026)

### Neu
- **Korridor-Run-Cutscene** (`playCorridorRunIntro`): Basenverteidigung (1-6/2-3) → **Cheyenne Mountain** (Ebenen-Türen → Gänge/Tunnel mit Parallax-Türen, Rohren & Lampen zum Gate-Ring); Boarding (5-11, hatak/asgard/flag) → **Ha'tak-Umgebung**.
- **Showcase-Track `sgc_anthem · The Works`** (4 Stages: Cheyenne-Prelude → Marsch der SG-1 → Ereignishorizont → Stargate-Finale), 68 Strudel-Arrangements offline compile-verifiziert.
- **Barracks-Sprite-Upgrade**: `drawSoldier`-Charaktere statt Farb-Blöcke (Klasse/Weste/Name/Lauf-Animation).

### Tests
- **+8 Tests (1500 → 1508/0).**

---

## v0.63 (24./25. Dezember 2026)

### Qualität & Gameplay (N22–N23)
- **Qualitäts-Pass (N23):** Gate-Animation auf den bewährten alten Stil zurück (Barracks-Marsch bleibt als Story-Moment), `GR.sub='· ENTSATZ ·'`-Statuszeile bei Defense; **Walker = echte Charaktere** (`drawSoldier` defensiv gegen fehlende Roster-Einträge — Crash-Fix), Panzer-Weste je Rüstungsstufe + Namensschild; **Iso-Slope-Geometrie** (`drawIsoSlopeN23`); **Sound fetter** (`SFX.tone` Sub-Layer Oktave tiefer, Snare One-Pole-Tiefpass, NES-Chiptune-Rewrite); **Minispiel-Stings** (`chevronTick`, `glyphChime`, `dialBad`).
- **N22 (v0.63-dev):** Sound-Qualitäts-Pass (`SFX.roomMotif` iMuse-RaumMotive); Barracks-Intro (`playBarracksIntro`) + Situations-Musik (`planet_bastion`/`planet_abyss`); Terrain-Naturalismus (Iso-Flecktarn Dreifarbig, feinere Höhenstaffelung, ash/ocean Landschaftsgenerierung); **Level-Konnektivität** — `validateConnectivity()` (BFS über Level/Sections/MAPS; Vesta-Kontrollraum repariert, MAPS.sgc-Door (7,10) geöffnet, 75 Pockets → 0); 5 Serien-Hommage-Missionen (1-12 Babel, 2-15 Zeitschleife, 3-13 Omas Garten, 4-10 Nemesis, 5-12 Urgo) + urg-Planet.

### Tests
- **+46 Tests (1462 → 1500/0)** über die N22-Slices (A–E) und N23.

---

## v0.62 (25. Dezember 2026)

### Neu
- **Zwei neue Planeten:** Vesta Prime (P6X-221, Aschewelt) & Pelagos (P7X-410, Archipel) — mit handgebauten 24×16-Taktik-Levels, Missionen 2-14 „Aschestille" & 3-12 „Gezeiten aus Salz", Journey-Biomen (ash/ocean), Wetter (Aschfall/See-Böe inkl. Kampfunter-Modifier) und **zwei neuen 4-Stage-Soundtracks** („Ashfall Canticle" d-phrygisch / „Tides of Salt" a-dorisch, STRUDEL.compile-verifiziert).
- **Zwei Minispiele** (ESC-Menü): „Chevron-Dialing" (5-Symbol-Adresse einprägen & über 9 Chevrons dialen; Serien-Belohnung bis +20 RP; 🏅 Dial-Meister ab Serie 5) & „Antikes Glyphen-Decoder" (3 Runden, 8 Glyphen-Paare, Serie-Bonus).
- **Journey-Quest-Ketten:** `flags` + flag-gater Encounter-Pool; **GfxLock-Pipeline** (Beacon-Event verriegelt den Einsatz-Feed mit Event-Reason — Vorrang vor dem Planetenprofil); +4 Encounter-Events (Zeit-Echo à la „Window of Opportunity", Frühstücksswap à la „Fragile Balance", Antik-Beacon, Rückkopplung).
- **Zwei neue Kommandeur-Entscheidungen** (Präventivschlag-Dranger à la „Urgo", Laborleck à la „Babel") — insgesamt 12.
- **Sechs neue Gebäude:** Kolonie (Antiker Obelisk +3 Tech/Tag, Zat'nik'tel-Batterie +25 Def) & Off-World (Antiker Ableiter, Obsidian-Wachturm) — mit **eigenen 16×16-Pixel-Icons** (`icons.js`, 16 Icons, Emoji-Fallback).
- **Outpost P2–P4 komplett:** Power-Bilanz mit Brownout, Rationen & Population, Labor-Abhängigkeit (Erz→RP), Skill-Bonus, Bedrohungsskalierung & Verteidigungswellen, `defenseMap()` (Layout → Taktik-Map), `campaignBridge()` (Passiv-Boni in die Kampagne).
- **Engine-Veredelung:** WebGL-Rim-Puls + Naquadah-Emissions-Schimmer, GFX-Fade-Transitions, Top-Down-Biom-Deko (Dünen/Bäume/Eisrisse/Ember/Runen/Wellen), Credits-Abspann im Solo-Wing-Stil, Instant-Start.

### i18n
- Journey- & Minispiel-Texte, Raum-Szenen-Zeilen und Portal-Branding in ES/FR/ZH/JA/RU/PT/AR backfilled (9 Sprachen total).

### Fixes
- `PLANET_PROFILES`-Duplikate (kheb/langara — last-wins-Überschreibungen) & verwaistes Komma bereinigt.
- MALP-1-Sprite in Top-Down/Pixel sichtbar (war unsichtbar).
- Auto-Resolve-Prognose difficulties-bewusst; Integrität-Ökonomie stabil (kein Spiral-Tod mehr).

### Tests
- **1349 Headless-Assertions, 0 Fehler** — inkl. STRUDEL.compile-Verifikation aller 48 Planeten-Arrangements und Level-Struktur-Tests für die neuen Taktik-Levels.

---

## v0.61 (23. Dezember 2026)
- Branding-Fix in 9 Sprachen, +6 Funksprüche (26), +2 Kommandeur-Entscheidungen (10), ZIP + SHA-256.