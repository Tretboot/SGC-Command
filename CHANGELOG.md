# Changelog — SGC Command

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