# Captain's Log 056 — Progressions-Pass: Erst entschlüsseln, dann bauen (v0.55)

**Status:** Progressions-Pass aus Spieler-Feedback (leere Karte zum Start, Waffen/Rezepte erst finden & erforschen) + Release v0.55
**Nächster priorisierter Arbeitspunkt:** Onboarding-Tour (geführte Anfängertour), danach Tagesende-Teaser, MedBay-DnD/Ausrüstung, Forschung+Basispersonal, Blender-Referenzrecherche

## Das Feedback

„Wir sehen ja schon ganz viele Planeten auf der Karte am Anfang — die müssen wir erst entdecken & entschlüsseln. Zum Spielstart muss das alles recht leer sein. Auch die Waffen, die wir bauen und entdecken können, haben wir zum Start noch gar nicht — finden erst, erforschen, bevor sie in Dropdown-Menüs vorkommen."

## Was jetzt anders ist (v0.55)

- **Karte fast leer:** `newGame()` entdeckt nur **SGC + Chulak** (kanonische Erstadresse der Pilotfolge). Alle weiteren 50+ Welten sind graue „?"-Signale.
- **Keine Auto-Discovery mehr** beim Chaptersprung (der alte Loop war die Hauptquelle für „plötzlich überall Planeten"). Missionen auf unbekannten Welten bleiben über die Missionsliste anwählbar — das Sonden-Panel erklärt den Weg, damit niemand feststeckt.
- **Entdecken via Einsatz:** Missionssieg entdeckt den Planeten (`applyCombatResult` → `discover`) — wer dort war, kennt die Adresse.
- **MALP-Sondierung kostet:** Adress-Entschlüsselung via SONDE-Knopf jetzt ⛏ 40 / ⚙ 20 (vorher gratis & überall); ohne Ressourcen Ablehnung mit i18n-Hinweis.
- **Missionslisten-Klick** setzt kein `disc` mehr (früher: Klick = Gratis-Entdeckung).
- **Baupläne mit Freischaltung:** `RECIPES` tragen `unlockMission` (shotgun←1-3, staff←1-7, medium←2-1, c4←1-6, gdo←2-6, emp←2-9, tretonin←3-10) bzw. `req` (Forschung: zat/karaKesh/kull←W2, asgardPulse←W3, shield/heavy←S1). `isRecipeOpen()` gate't `craftItem`, das Armory (Lock-Karte mit Forschungs- oder Mission-Hinweis) **und** alle Equip-Dropdowns (Armory-Loadout + Roster: Waffen/Rüstung/Spezials filtern via `isWeaponOpen/isArmorOpen/isSpecialOpen`).
- **Start-Inventar ehrlich:** nur P90 (rifle×1) + Sidearm (pistol×2) + light/medkit/smoke — Shotguns & Co. fallen erst ein oder werden gebaut, sobald freigeschaltet. Beute-Drops bleiben der spontane Fund-Kanal.
- **Alt-Saves:** `S.done` steuert die Freischaltung direkt — erledigte Missionen behalten ihre Baupläne; unerledigte sind künftig gesperrt, bis man sie nachholt (bewusste Progressions-Entscheidung, im Log dokumentiert).
- **Bestehende Gates bleiben:** `minChap` (z. B. Zat erst ab Kapitel 2) wirkt zusätzlich zur Forschung.

## Verifikation

- `node test-browser.js`: **614 Prüfungen, 0 Fehler** (602 + 12 neue v0.55-Checks: leere Karte, kein Auto-Disc, Sonden-Kosten, Sieg-Discovery, Craft-Gates + minChap, Dropdown-Filter, Armory-Hinweis, 9-Sprachen-Keys).
- `node --check` für engine/combat/ui/test-browser bestanden.
- `?v=0.55`-Busts (engine/combat/ui/i18n-game/i18n-languages + Titel + Portal-Iframe).

## Ausblick

- **Onboarding:** geführte Tour durch alle Systeme (nächster Durchgang).
- Danach: Tagesende-Teaser + Zufalls-Serienevents, MedBay-Drag&Drop + Ausrüstungsbildschirm, Forschungsoverhaul + kanonisches Basispersonal, Referenz-Recherche (Folgen/Objekte/Planeten) für Blender-Nachbauten.