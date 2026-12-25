# Changelog — SGC Command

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