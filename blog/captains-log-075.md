# Captain's Log 075 — Chevron 15: Ehrennadel & Stahlrack (v0.61)

**Status:** Dienstbericht (📊) + Boxel-Flotte mit 3D-Hangar + Promo-Screenshots
**Nächster priorisierter Arbeitspunkt:** Emoji→Art-Coverage-Pass (Basis-/Kolonie-Icons) & Loop-Feinschliff (Wochendossier, Bedrohungseskalation)

## Die Geschichte

Zwei Nutzerwünsche prägten diesen Pass: Erstens stand im Missionsbericht nur noch ein
Stubborn-Hinweis („Tag beenden sitzt oben rechts im Header") dort, wo einmal der Button war —
„witzig, aber sinnlos". Zweitens sollten die Schiffe nicht nur Datenzeilen bleiben, sondern
Außenansichten bekommen, die man im 3D-Hangar drehen kann — und die Website endlich
schönere Bilder als Emojis.

## Slice 1 — Dienstbericht: XP-Log, Ränge, Medaillen

- `awardXp(id, amount, source)` in `engine.js` vergibt XP zentral und loggt jedes Ereignis
  mit Quelle (`mission` / `firstblood` / `training`) in das rollierende `S.xpLog` (max. 80).
  Level-Ups laufen jetzt sofort beim Ereignis, nicht erst am Tag-Ende.
- Kill-Attribution: `lastHitBy` wird bei Treffer (Schuss, Nahkampf, EMP, C4) gesetzt;
  `killUnit` verbucht den Abschuss beim letzten Angreifer.
- Rang-Leiter (Rekrut → Oberst aus dem Level) und abgeleitete Medaillen
  (Gold/Silber-Stern, Kampagnen-Ehrung, Veteranen-Abzeichen, Einsatzkette) — nichts zu
  speichern, nie zu desynchronisieren.
- 📊 **Dienstbericht-Modal**: pro Soldat Portrait, Rang, Level, XP-Balken, die vier
  Fertigkeiten, Lebenslauf (Abschüsse/Einsätze) und Medaillen; dazu die letzten
  XP-Ereignisse („wer hat wieviel für was bekommen").
- Der Bericht bekommt wieder den 🌙 **Tag-Ende-Button** plus den Statistik-Button;
  der Header trägt einen 📊-Knopf. Alle Strings in **9 Sprachen**.
- Alt-Spielstände migrieren (`kills`/`missions`/`xpLog`-Backfill in `load()`).

## Slice 2 — Boxel-Flotte & 3D-Hangar (Blender-MCP-Schleife)

- Neue Toolchain: `tools/blender-mcp.js` (Node-Client für den MCP-Server, Port 9876) und
  `tools/gen_ships_js.js` (aus Blender-JSON-Exporten werden `SHIP_VOX` + Voxel-Kits).
- Fünf Schiffe in Blender modelliert, per Viewport-Render geprüft und korrigiert
  (v1: Zahnkanten-Silhouette → v2: grobe Boxel-Slices → v3: gedämpfter Naquadah-Glow):
  Ha'tak (36 Boxen), Death Glider (14), Al'kesh (12), F-302 (11), BC-304 (20).
- `GL3D.renderHangar()` zeichnet die Kits auf ein Landeplatz-Gitter mit Orbit-Kamera;
  das Space-Command-Modal öffnet pro Flotten-Schiff und pro feindlicher Signatur einen
  🛠 Hangar-3D-Betrachter (Ziehen = Drehen, Auto-Kreislauf).
- Promo-Szene „SG-1 vor dem Sternentor" (Ring, 9 Chevrons, Wormhole, 4 Boxel-Soldaten)
  als 1600×900-Render für README & Portal; Flotten-Lineup + Hangar-Hero-Shot dazu.
- Nutzer-Bibliothek unter `G:/AgentHome/blender-scenes/` (zwei .blend + Skripte + README)
  zum manuellen Weitermodellieren.

## Qualität

- `node test-browser.js`: **1167 Prüfungen, 0 Fehler** (1145 → 1167).
- Cache-Busts `?v=0.61` für alle geänderten Module; Portal-Galerie in `index.html`.
- Zero-Dependency & Offline bleiben heilig: alles bleibt Code-Asset, keine Binärdateien
  im Spiel-Paket (die Renders liegen nur in `blog/screenshots/` für die Doku).

## Ausblick

- Emoji→Art-Pass: `drawRoomIcon`-Coverage in Basis-Sidebar & Kolonien konsequent machen.
- Loop-Pass: Wochendossier, Bedrohungseskalation sichtbar auf der Sternenkarte,
  Beute-Aufschlüsselung im Missionsbericht (ROADMAP 6.6-Rest).