# SGC Command v0.67 — „Chevron 16: Wachwechsel & Kriegsmärsche"

**Release-Datum:** 25. Dezember 2026 · **Vorversion:** v0.62 („Chevron 15") — die Dev-Pässe v0.63–v0.66 wurden jetzt gesammelt ausgeliefert · **Zero-Dependency:** 100 % offline, kein einziger externer Loader, ein Doppelklick auf `index.html` genügt.

---

## Was diese Lieferung besonders macht

Die letzten Releases waren wortkarg — dieser hier nicht. V0.67 bündelt
**vier ganze Entwicklungspass-Eras** (v0.63 Qualität & Audit, v0.64
Cutscenes & Anthems, v0.65 Ornith-Audit, v0.66 Level-Expansion, v0.67
Sequenz/Basis/Fraktionen) in einem ausgelieferten Stand: **1630/0 Tests
grün, 57 Planeten, 65 Missionen, 84 Musik-Arrangements, 9 Sprachen.**

---

## 🌀 Die Reihenfolge war verkehrt — jetzt ist sie richtig

Ihr hattet es richtig erkannt: **Erst die Karte, dann das Gate?**
Genau umgekehrt lief es bei den Journey-Missionen (2-1, 3-1, 4-1, 2-16,
4-11) — das Team marschierte über einen fremden Planeten, bevor es
überhaupt durchs Gate gekommen war.

**Jetzt ist die Story in sich schlüssig:**

1. **Dialing & Wurmloch** — die Gate-Animation kommt zuerst (Chevrons,
   Einschaltsystem, Hyperraum-Tunnel, Landung).
2. **Ankunft & Reiseebene** — dann die Zwischenkarte: Marsch durchs
   Biom mit Wetter (Sandsturm bis Polarlicht-Flimmern), Encounter-Events
   mit Entscheidungen und dem Marsch-Tempo des Terrains.
3. **Taktikkarte** — am Ziel öffnet sich das Gefechtsraster: klicken,
   wohin das Team soll, Deckung nutzen, Extraktion zum Gate.

Technisch läuft das über ein `skipGate`-Flag, das genau einmal
verbraucht wird — der Recon-Pfad schließt es ausdrücklich ab, damit kein
Gate in die nächste Mission sickert. Alle Pfade (einschließlich
Hinterhalts-Abort und Beobachtungs-Vignette) sind getestet.

---

## 🏔️ Cheyenne Mountain atmet jetzt

Die Basis hatte immer schon die namhafte Crew laufen — O'Neill, Carter,
Teal'c und die Rekruten mit Namen, Antlitz und Akte. Aber eine Basis mit
nur berühmten Leuten ist ein Museum.

**Jetzt läuft die Garnison mit:** acht unbenannte Soldaten, deterministisch
erzeugt, auf eigenen Ebenen, in eigenem Takt und eigener Richtung —
sichtbar im Pixel- **und** im 3D-Basen-View (beide Renderpfade teilen
sich dieselbe Zeichen-Routine). Kein Per-Frame-Allokieren, kein neuer
Renderer: nur ein NPC-Pool und der bestehende Lauf-Cyklus.

**Das Roster wächst auf 45 Personen** — 15 namhafte Charaktere plus
**30 generierte Rekruten** (Seeds 100–129), jeder mit Name, Antlitz und
Dossier. Und wer immer wissen will, welcher Rekrut welche Weste trägt:
die Akte verzeichnet es jetzt für alle dreißig.

---

## ⚔️ Mehr als nur Jaffa

Die Gegnerliste war eine Fraktion mit drei HP-Stufen. Das Galaxy
drückt jetzt in drei neuen Geschmack:

| Fraktion | HP | Moral | Wiedererkennung | Einsatz |
|----------|----|----|------------------|---------|
| **Unas** (P3X-888) | 70 | 85 | Kriegsbemalung, Knochen-Schultern, wildes Haar | **Neue Mission 3-14** „Die Wilden von P3X-888" + Patrouillen |
| **Kull-Krieger** (Anubis) | 95 | 105 | Schwerpanzer, Helmplatte, Visor-Glut | 3-8 Tartarus (Schildgenerator-Wächter) |
| **Replikatoren-Block** | 80 | 120 | Geometrische Silber-Riesen, Sensoren | 4-10 Nemesis-Schwarm, 4-11 Kristallgewölbe |

Jeder Typ mit eigenem Pixel-Gesicht (art2-Stil), Kampf-Körper mit
Details, Moral- und Schock-Werten — und eigener Kampfmusik (siehe unten).

---

## 🎵 Von Strudel gelernt — ohne von Strudel zu nehmen

Das Strudel-Repo ist nach Codeberg gezogen; sein CHANGELOG 2025/26 ist
eine Speisekarte. Drei Gerichte wurden **nativ in unserem eigenen
Compiler** gekocht — die AGPL-Linie bleibt, wo sie ist:

- **`trem(rate, depth)`** — Tremolo-LFO hinter dem Envelope-Gain.
  Strudel hat Tremolo/Modulation bekommen; unsere Stimmen schimmern jetzt auch.
- **`euclid(k, n)`** — Euclid-Rhythmus per Bresenham-Maximalverteilung
  (`_euclidMask`). Drei Onsets über acht Schritte landen exakt dreimal,
  gleichmäßig, für immer.
- **`gtk` — der Goa-Kick.** langer Pitch-Sweep 210→44 Hz mit
  Click-Transient und Distortion — gelernt aus Strudels neuem `goabd`
  Synth (Goa-Trance-Kick, Dezember 2026). Passend: die Goa'uld bekommen
  ihren eigenen Trance-Kick.

**Zwei neue Fraktions-Showcases (je 4 dynamische Stages):**
- **`sgc_kull_march · Children of Anubis`** — B-phrygisch, 112 BPM:
  Euclid-Kriegstrommel, Tremolo-Metall-Stabs, Panzerkolonnen-Bass.
- **`sgc_unas_rites · Primal Rhythms`** — e-Moll, 88 BPM: zwei
  Euclid-Ebenen (Herzschlag + Laufschritt), Knochenflöte, Kriegstanz-Frenzy.

**Situations-Musik:** Trifft ihr auf Kull, läuft der Kull-Marsch; auf
Unas, laufen die Unas-Riten. Der Katalog steht jetzt bei
**21 Themes × 4 Stages = 84 Arrangements** — alle offline
compile-verifiziert.

---

## 🗺️ Die Level-Erweiterung (v0.66, mitgeliefert)

Weil sich Wortkargheit rächt — hier der vollständige Gehalt von v0.66:

- **Zwei neue Welten:** **Solenne** (Polarlichtwelt `aurora` —
  Gletscherterrassen unter Nordlicht, Eispalast-Grotte als Innenraum-
  Section) und **Vyra** (Kristallwelt `crystal` — Amethyst-Felder,
  antikes Kristall-Gewölbe als Replikatoren-Nest).
- **Drei handgebaute 24×16-Taktik-Levels** über den neuen
  `tilesFromSketch`-Konverter — alle mit `validateLevel` +
  `validateConnectivity` geprüft (Konnektivität, Gate-Anker,
  Objective-Erreichbarkeit).
- **Delmak-Zitadelle:** Mission 3-7 (Festung von Delmak) läuft nicht
  mehr auf der generischen Vulkan-Karte, sondern auf der handgebauten
  Festung mit Lavaschluchten und Kasernen-Innenraum.
- **Zwei neue Missionen:** 2-16 „Licht über Solenne" und 4-11 „Das
  Kristallgewölbe" — beide mit Reiseebene über dem neuen Biom.
- **Feinschliff-Pass (N26.2):** Die Palette-Lücken der früheren Pässe
  geschlossen — Vesta und Pelagos kampften bisher auf *Wüsten*-Boden;
  jetzt haben alle Biome eigene Iso-/Top-Down-/3D-Sky-Paletten, und
  das Journey-Wetter (Aschefall, Böen, Polarlicht, Splitterregen)
  lebt endlich auch auf dem Schlachtfeld.

---

## 🔍 Das Audit-Erbe (v0.65, Ornith 1.5)

Der Audit-Pass von Ornith lebt in jeder Zeile weiter: der i18n-Bug
(`game.dyn.vn.done` fehlte in DE/EN) ist behoben, die Paritätsprüfung
deckt jetzt alle 8 Nicht-EN-Sprachen ab, und die fünf Kommentar-Grep-
Tests wurden durch echte Render-Code-Marker ersetzt. Wer neue Tests
schreibt, folgt seitdem der Regel: **Verhalten prüfen, nicht Kommentare.**

---

## 🎬 Kino & Musik (v0.64, mitgeliefert)

- **Korridor-Run-Cutscene:** Basenverteidigung → Cheyenne-Mountain-
  Lauf durch Ebenen-Türen, Gänge und zum Gate-Ring; Boarding →
  Ha'tak-Umgebung. Mit `drawSoldier`-Charakteren (Klasse, Weste,
  Name, Lauf-Animation) — keine Farb-Blöcke mehr.
- **Showcase-Track `sgc_anthem · The Works`** — vier Stages von der
  Cheyenne-Prelude bis zum Stargate-Finale, voller Feature-Wortschatz.

---

## 📊 Die Zahlen von v0.67

| Kennzahl | Wert |
|----------|------|
| Headless-Assertions | **1630/0 grün** (+34 gegen v0.66) |
| Planeten | 57 (Sternenkarte, 9 Sprachen) |
| Missionen | 65 (Kampagne + Patrouillen + Hommagen) |
| Musik-Arrangements | 84 (21 Themes × 4 Stages, compile-verifiziert) |
| Roster | 45 (15 namhaft + 30 Rekruten) |
| Gegner-Typen | 10 (Jaffa/Veteran/Elite/Goa'uld/Repl/Drone/Königin + **Unas/Kull/Repl-Block**) |
| Basen-NPCs | 8 Garnison-Wanderer + Crew-Karussell |
| Sprachen | 9 (DE/EN/ES/FR/ZH/JA/RU/PT/AR) — Portal-Branding vollständig auf 0.67 |
| Dependencies | **0** — prozedurale Audio-/Pixel-/Voxel-Grafik, ein Doppelklick |

---

## 🚀 Installation & Start

1. **Offline-ZIP:** `release/SGC-Command-0.67.zip` entpacken
   (SHA-256 liegt daneben: `SGC-Command-0.67.zip.sha256`).
2. **`index.html`** doppelklicken — Instant-Start-Redirector ins Spiel.
3. **Oder direkt aus dem Repo:** `game/index.html` öffnen.
4. Saves liegen im Browser (localStorage); Mehrslot-Saves & Cookie-
   Clicker I/O sind dabei, wie immer.

---

## 🔭 Ausblick (Kandidaten für N28)

- **Ally/NPC-Einheiten im Kampf** — Tok'ra-Rebellen & freie Jaffa als
  verbündete Units (Seiten-System für KI-Zielung).
- **Weitere Handbau-Levels** — Tartarus-Zitadelle, P3X-888-Jagdgrund.
- **`duck`/Sidechain** als nächstes Strudel-Learning (Pump-Effekt).
- **Kull/Unas-Bosse** im Systemlord-Rang.
- Journey-Texte i18n-Backfill (ES/FR/ZH/JA/RU/PT/AR).

---

## 🙏 Dank & Credits

Universität Osnabrück (Kognitionswissenschaft/Informatik) —
KI-Pair-Programming-Studie. Modell-Schichten: Gemini 4 Argon,
Claude Opus 5.5, Gemini 3.8 Flash, Qwen 3.8/3.5/Commander, Qwen4,
Ornith 1.5 (Audit). Sound-Design-Learnings: [Strudel](https://strudel.cc/)
(Codeberg, AGPL — nur Ideen, kein Code). Solo Wing 1990 (MIT),
Wing Commander, X-COM, SG-1 — danke für die Inspiration.

**SG-1 verliert nie. Chevron 16 ist versiegelt.**