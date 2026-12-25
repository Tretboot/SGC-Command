'use strict';
// ===================== SGC COMMAND v0.41 – Original Dynamic Planet-Biome Themes =====================
// 8 eigenständige, vom Stargate-Serienkanon inspirierte Strudel-Kompositionen.
// Jedes Planeten-Theme besitzt 4 echte dynamische Eskalationsstufen:
//   Stage 0: Recon / Landung (Atmosphäre, Skalen-Motiv, minimaler Puls)
//   Stage 1: Tension / Kontakt (Basslinie & leichte Percussion setzen ein)
//   Stage 2: Combat / Feuergefecht (volle Drums, treibende Leads & Filteröffnung)
//   Stage 3: Climax / Boss / Kritisch (Overdrive, Acid/Breakbeat-Eskalation)
// Lizenz: AGPL-3.0-or-later (Originalkompositionen für SGC Command).

const PLANET_THEMES = {
  planet_abydos: {
    id: 'planet_abydos',
    title: 'Abydos · Dunes of Ra',
    role: 'planet',
    bpm: 122,
    biomes: ['desert'],
    style: 'Phrygian Desert Synth (Dynamic 4-Stage)',
    artist: 'SGC Original',
    stages: [
      `// Abydos · Stage 0: Wüstenwind & Pyramiden-Horizont (D Phrygian)
setCpm(104/4)
setScale("d:phrygian")
$DRONE: note("<d2 d2 eb2 d2>").s("sine").attack(0.18).decay(0.8).sustain(0.6).lpf(420).gain(0.75)
$OUD: n("<0 1 3 4 3 1 0 ~>").sc().s("triangle").lpf(1600).decay(0.28).delay(0.42).room(0.55).gain(0.58)
$WIND: s("pink*4").lpf(900).decay(0.18).gain(0.16)`,
      `// Abydos · Stage 1: Jaffa-Spuren im Sand
setCpm(116/4)
setScale("d:phrygian")
$KICK: s("bd:1 ~ ~ bd:1").gain(0.72)
$BASS: note("<d2 d2 eb2 c2>*2").s("sawtooth").lpf(680).decay(0.22).sustain(0.28).gain(0.76)
$OUD: n("<0 1 3 4> <7 4 3 1>").sc().s("triangle").lpf(2100).decay(0.22).delay(0.38).room(0.45).gain(0.64)
$PERC: s("~ rim ~ [hh rim]").lpf(3200).gain(0.32)`,
      `// Abydos · Stage 2: Feuergefecht an der Oase
setCpm(128/4)
setScale("d:phrygian")
$KICK: s("bd:2!4").gain(0.86)
$SNARE: s("~ sd:2 ~ sd:3").room(0.35).gain(0.68)
$HAT: s("hh*8").decay(0.06).gain(0.36)
$BASS: note("[d2 d2 eb2 d2] [f2 eb2 d2 c2]").s("sawtooth").lpf(1150).decay(0.18).sustain(0.32).gain(0.84)
$LEAD: n("<0 1 4 3 7 4 1 0>*2").sc().s("square").lpf(2400).decay(0.16).delay(0.32).gain(0.66)`,
      `// Abydos · Stage 3: Zorn des Sonnengottes (Climax)
setCpm(138/4)
setScale("d:phrygian")
$KICK: s("sbd!4").gain(0.92)
$SNARE: s("~ sd:4 ~ [sd:4 cp]").room(0.45).gain(0.76)
$HAT: s("hh*16").decay(0.045).gain(0.42)
$BASS: note("[d2 eb2 d2 d2] [g2 f2 eb2 d2]").s("sawtooth").lpf(1850).decay(0.14).sustain(0.35).gain(0.88)
$LEAD: n("<0 1 3 4 7 8 7 4>*4").sc().s("sawtooth").lpf(3200).decay(0.12).delay(0.35).room(0.4).gain(0.72)`
    ]
  },

  planet_chulak: {
    id: 'planet_chulak',
    title: 'Chulak · March of the Free Jaffa',
    role: 'combat',
    bpm: 126,
    biomes: ['jungle', 'chulak'],
    style: 'Tribal Forest Percussion (Dynamic 4-Stage)',
    artist: 'SGC Original',
    stages: [
      `// Chulak · Stage 0: Wälder von Chulak (E Minor)
setCpm(108/4)
setScale("e:minor")
$DRONE: note("<e2 e2 c2 d2>").s("triangle").attack(0.12).decay(0.65).sustain(0.5).lpf(520).gain(0.74)
$HORN: note("<e3 ~ g3 b3> <a3 ~ f#3 e3>").s("sawtooth").lpf(920).attack(0.08).decay(0.48).room(0.6).gain(0.54)
$MIST: s("pink*4").lpf(1400).decay(0.12).gain(0.18)`,
      `// Chulak · Stage 1: Aufmarsch der Schlangengarde
setCpm(120/4)
setScale("e:minor")
$KICK: s("bd:3 ~ bd:3 ~").gain(0.80)
$TOM: s("~ lt ~ [lt ~]").gain(0.52)
$BASS: note("<e2 e2 g2 d2>*2").s("sawtooth").lpf(760).decay(0.20).sustain(0.30).gain(0.80)
$MOTIF: n("<0 2 4 3> <4 5 4 2>").sc().s("triangle").lpf(2200).decay(0.20).delay(0.30).gain(0.62)`,
      `// Chulak · Stage 2: Befreiungskampf (Kree!)
setCpm(132/4)
setScale("e:minor")
$KICK: s("bd:3!4").gain(0.88)
$SNARE: s("~ sd:1 ~ [sd:2 rim]").gain(0.70)
$HAT: s("oh*4 hh*8").decay(0.07).gain(0.36)
$BASS: note("[e2 e2 g2 e2] [c2 d2 e2 b1]").s("sawtooth").lpf(1280).decay(0.16).sustain(0.34).gain(0.86)
$LEAD: n("<0 2 4 7 6 4 2 0>*2").sc().s("square").lpf(2500).decay(0.15).delay(0.28).gain(0.68)`,
      `// Chulak · Stage 3: Aufstand der Freien Jaffa (Climax)
setCpm(142/4)
setScale("e:minor")
$KICK: s("sbd!4").gain(0.94)
$SNARE: s("~ sd:4 ~ [sd:4 cp:1]").room(0.4).gain(0.78)
$HAT: s("hh*16").decay(0.04).gain(0.42)
$BASS: note("[e2 g2 e2 e2] [a2 g2 f#2 d2]").s("sawtooth").lpf(2100).decay(0.14).sustain(0.36).gain(0.90)
$LEAD: n("<0 4 7 9 7 4 2 4>*4").sc().s("sawtooth").lpf(3400).decay(0.12).delay(0.32).gain(0.74)`
    ]
  },

  planet_cimmeria: {
    id: 'planet_cimmeria',
    title: "Cimmeria · Thor's Hammer",
    role: 'planet',
    bpm: 118,
    biomes: ['nordic', 'asgard'],
    style: 'Nordic Asgard Synth (Dynamic 4-Stage)',
    artist: 'SGC Original',
    stages: [
      `// Cimmeria · Stage 0: Runenstein & Nordlicht (A Minor)
setCpm(98/4)
setScale("a:minor")
$PAD: note("<a2 f2 g2 e2>").s("sine").attack(0.15).decay(0.75).sustain(0.62).lpf(720).room(0.65).gain(0.76)
$BELL: n("<0 4 7 4> <2 5 7 9>").sc().s("sine").lpf(3400).decay(0.38).delay(0.48).room(0.6).gain(0.56)`,
      `// Cimmeria · Stage 1: Hallen von Asgard
setCpm(112/4)
setScale("a:minor")
$KICK: s("bd:0 ~ ~ bd:0").gain(0.74)
$BASS: note("<a1 a1 f1 g1>*2").s("triangle").lpf(680).decay(0.24).sustain(0.36).gain(0.78)
$HARP: n("<0 2 4 7 4 2 0 4>").sc().s("triangle").lpf(2600).decay(0.22).delay(0.40).room(0.5).gain(0.64)
$HAT: s("~ hh ~ hh").decay(0.05).gain(0.26)`,
      `// Cimmeria · Stage 2: Sturm über den Fjorden
setCpm(124/4)
setScale("a:minor")
$KICK: s("bd:1!4").gain(0.84)
$SNARE: s("~ sd:0 ~ sd:2").room(0.4).gain(0.66)
$HAT: s("hh*8").decay(0.06).gain(0.34)
$BASS: note("[a1 a1 c2 a1] [f1 g1 a1 e1]").s("sawtooth").lpf(1180).decay(0.18).sustain(0.32).gain(0.84)
$LEAD: n("<0 4 7 9 7 5 4 2>*2").sc().s("triangle").lpf(2900).decay(0.16).delay(0.34).gain(0.68)`,
      `// Cimmeria · Stage 3: Biliskner Orbitalschlag (Climax)
setCpm(134/4)
setScale("a:minor")
$KICK: s("sbd!4").gain(0.92)
$SNARE: s("~ sd:3 ~ [sd:3 cp]").room(0.48).gain(0.76)
$HAT: s("oh*4 hh*12").decay(0.05).gain(0.40)
$BASS: note("[a1 c2 d2 a1] [f1 g1 a1 b1]").s("sawtooth").lpf(1950).decay(0.14).sustain(0.35).gain(0.88)
$LEAD: n("<7 9 11 9 7 4 5 7>*4").sc().s("square").lpf(3500).decay(0.12).delay(0.36).gain(0.72)`
    ]
  },

  planet_kheb: {
    id: 'planet_kheb',
    title: 'Kheb · Temple of Ascension',
    role: 'peaceful',
    bpm: 96,
    biomes: ['mystic'],
    style: 'Zen Pentatonic Ambient (Dynamic 4-Stage)',
    artist: 'SGC Original',
    stages: [
      `// Kheb · Stage 0: Nebeltempel der Oma Desala (G Major Pentatonic)
setCpm(84/4)
setScale("g:major:pentatonic")
$PAD: note("<g2 d2 e2 c2>").s("sine").attack(0.22).decay(0.85).sustain(0.65).lpf(620).room(0.75).gain(0.74)
$CHIME: n("<0 ~ 2 4> <~ 3 2 0>").sc().s("sine").lpf(3600).decay(0.46).delay(0.55).room(0.7).gain(0.54)`,
      `// Kheb · Stage 1: Pfad der Erleuchtung
setCpm(96/4)
setScale("g:major:pentatonic")
$BASS: note("<g2 e2 c2 d2>").s("triangle").lpf(580).decay(0.38).sustain(0.45).gain(0.74)
$BELL: n("<0 2 4 5 4 2 1 0>").sc().s("piano").lpf(2800).decay(0.32).delay(0.48).room(0.6).gain(0.62)
$SHAKER: s("pink*8").lpf(2400).decay(0.04).gain(0.18)`,
      `// Kheb · Stage 2: Wächter im Nebel
setCpm(110/4)
setScale("g:major:pentatonic")
$KICK: s("bd:0 ~ bd:0 ~").gain(0.76)
$RIM: s("~ rim ~ [rim cp]").room(0.45).gain(0.54)
$BASS: note("[g2 g2 e2 d2] [c2 d2 e2 g2]").s("triangle").lpf(980).decay(0.22).sustain(0.36).gain(0.80)
$LEAD: n("<0 2 4 7 5 4 2 0>*2").sc().s("triangle").lpf(2900).decay(0.20).delay(0.42).room(0.55).gain(0.66)`,
      `// Kheb · Stage 3: Licht des Aufstiegs (Climax)
setCpm(122/4)
setScale("g:major:pentatonic")
$KICK: s("bd:2!4").gain(0.86)
$SNARE: s("~ sd:1 ~ sd:2").room(0.5).gain(0.68)
$HAT: s("hh*12").decay(0.05).gain(0.34)
$BASS: note("[g2 d2 e2 c2]*2").s("sawtooth").lpf(1450).decay(0.18).sustain(0.34).gain(0.84)
$LEAD: n("<4 5 7 9 7 5 4 2>*4").sc().s("sine").lpf(4200).decay(0.16).delay(0.45).room(0.65).gain(0.72)`
    ]
  },

  planet_tollana: {
    id: 'planet_tollana',
    title: 'Tollana · Crystalline Ion Grid',
    role: 'planet',
    bpm: 124,
    biomes: ['tollan', 'city', 'sgc'],
    style: 'Futuristic Arpeggio Electro (Dynamic 4-Stage)',
    artist: 'SGC Original',
    stages: [
      `// Tollana · Stage 0: Kristalline Architektur (F# Minor)
setCpm(110/4)
setScale("f#:minor")
$PAD: note("<f#2 d2 e2 c#2>").s("triangle").attack(0.12).decay(0.65).sustain(0.52).lpf(880).room(0.55).gain(0.72)
$ARP: n("<0 2 4 6 4 2 0 4>").sc().s("sine").lpf(3200).decay(0.18).delay(0.44).gain(0.58)`,
      `// Tollana · Stage 1: Phasenverschiebungs-Scan
setCpm(120/4)
setScale("f#:minor")
$KICK: s("bd:1 ~ bd:1 ~").gain(0.78)
$BASS: note("<f#2 f#2 d2 e2>*2").s("sawtooth").lpf(840).decay(0.18).sustain(0.28).gain(0.78)
$ARP: n("<0 2 4 7 6 4 2 0>*2").sc().s("triangle").lpf(2800).decay(0.15).delay(0.36).gain(0.64)
$HAT: s("hh*8").decay(0.04).gain(0.28)`,
      `// Tollana · Stage 2: Ionenkanonen-Abwehr
setCpm(132/4)
setScale("f#:minor")
$KICK: s("bd:2!4").gain(0.86)
$SNARE: s("~ cp ~ sd:2").room(0.32).gain(0.68)
$HAT: s("hh*16").decay(0.045).gain(0.36)
$BASS: note("[f#2 f#2 a2 f#2] [d2 e2 f#2 c#2]").s("sawtooth").lpf(1450).decay(0.16).sustain(0.30).gain(0.84)
$LEAD: n("<0 4 7 6 4 2 3 4>*2").sc().s("square").lpf(2800).decay(0.14).delay(0.30).gain(0.66)`,
      `// Tollana · Stage 3: Orbitales Schild-Maximum (Climax)
setCpm(144/4)
setScale("f#:minor")
$KICK: s("sbd!4").gain(0.92)
$SNARE: s("~ sd:4 ~ [sd:4 cp:2]").room(0.38).gain(0.76)
$HAT: s("oh*4 hh*16").decay(0.04).gain(0.42)
$BASS: note("[f#2 a2 b2 f#2] [d2 e2 c#2 f#2]").s("sawtooth").lpf(2300).decay(0.12).sustain(0.34).gain(0.90)
$LEAD: n("<4 7 9 7 6 4 2 7>*4").sc().s("sawtooth").lpf(3600).decay(0.11).delay(0.32).gain(0.74)`
    ]
  },

  planet_proclarush: {
    id: 'planet_proclarush',
    title: 'Proclarush Taonas · Lost in Fire',
    role: 'boss',
    bpm: 132,
    biomes: ['volcanic', 'hatak'],
    style: 'Volcanic Industrial Acid (Dynamic 4-Stage)',
    artist: 'SGC Original',
    stages: [
      `// Proclarush · Stage 0: Magmakammer unter der Kuppel (C Phrygian)
setCpm(112/4)
setScale("c:phrygian")
$RUMBLE: note("<c2 db2 c2 g1>").s("sawtooth").lpf(380).attack(0.14).decay(0.75).sustain(0.58).gain(0.80)
$EMBER: n("<0 1 4 3> <1 0 ~ 4>").sc().s("triangle").lpf(1500).decay(0.26).delay(0.42).room(0.5).gain(0.56)`,
      `// Proclarush · Stage 1: Obsidian-Sturm
setCpm(124/4)
setScale("c:phrygian")
$KICK: s("bd:4 ~ bd:4 ~").gain(0.84)
$BASS: note("[c2 c2 db2 c2] [c2 g1 ab1 g1]").s("sawtooth").lpf(880).decay(0.18).sustain(0.32).gain(0.84)
$ACID: n("<0 1 3 4 1 0 3 1>*2").sc().s("sawtooth").lpf(1650).decay(0.16).delay(0.28).gain(0.64)
$HAT: s("white*8").lpf(3200).decay(0.04).gain(0.26)`,
      `// Proclarush · Stage 2: Feuerkampf am ZPM-Sitz
setCpm(136/4)
setScale("c:phrygian")
$KICK: s("sbd!4").gain(0.90)
$SNARE: s("~ sd:4 ~ [sd:4 rim]").gain(0.74)
$HAT: s("hh*12").decay(0.05).gain(0.38)
$BASS: note("[c2 db2 c2 g1] [ab1 g1 f1 g1]").s("sawtooth").lpf(1600).decay(0.15).sustain(0.34).gain(0.88)
$LEAD: n("<0 1 4 5 4 3 1 0>*2").sc().s("square").lpf(2600).decay(0.14).delay(0.25).gain(0.70)`,
      `// Proclarush · Stage 3: Vulkan-Eruption & Overdrive (Climax)
setCpm(148/4)
setScale("c:phrygian")
$KICK: s("sbd!4").gain(0.96)
$SNARE: s("~ sd:5 ~ [sd:5 cp:2]").room(0.35).gain(0.80)
$HAT: s("oh*4 hh*16").decay(0.04).gain(0.44)
$BASS: note("[c2 c2 db2 g1] [c2 eb2 db2 c2]").s("sawtooth").lpf(2400).decay(0.12).sustain(0.38).gain(0.92)
$LEAD: n("<0 1 4 7 5 4 1 7>*4").sc().s("sawtooth").lpf(3800).decay(0.10).delay(0.28).gain(0.76)`
    ]
  },

  planet_dakara: {
    id: 'planet_dakara',
    title: 'Dakara · Ancient Superweapon',
    role: 'combat',
    bpm: 128,
    biomes: ['ancient'],
    style: 'Ancient Monolith Breakbeat (Dynamic 4-Stage)',
    artist: 'SGC Original',
    stages: [
      `// Dakara · Stage 0: Heiliger Tempel der Antiker (B Minor)
setCpm(106/4)
setScale("b:minor")
$MONOLITH: note("<b1 g1 a1 f#1>").s("sine").attack(0.18).decay(0.8).sustain(0.6).lpf(560).room(0.65).gain(0.78)
$GLYPH: n("<0 2 4 6> <4 2 0 ~>").sc().s("triangle").lpf(2400).decay(0.32).delay(0.48).room(0.6).gain(0.58)`,
      `// Dakara · Stage 1: Aktivierung der Wählringe
setCpm(120/4)
setScale("b:minor")
$KICK: s("bd:2 ~ ~ [bd:2 ~]").gain(0.80)
$BASS: note("<b1 b1 g1 a1>*2").s("sawtooth").lpf(780).decay(0.20).sustain(0.32).gain(0.80)
$SEQ: n("<0 2 4 7 6 4 2 0>*2").sc().s("triangle").lpf(2300).decay(0.16).delay(0.34).gain(0.64)
$PERC: s("~ rim hh [rim hh]").gain(0.34)`,
      `// Dakara · Stage 2: Schlacht um den Tempel
setCpm(134/4)
setScale("b:minor")
$KICK: s("bd:3!4").gain(0.88)
$SNARE: s("~ sd:2 ~ sd:3").room(0.35).gain(0.72)
$HAT: s("hh*12").decay(0.05).gain(0.36)
$BASS: note("[b1 b1 d2 b1] [g1 a1 b1 f#1]").s("sawtooth").lpf(1420).decay(0.16).sustain(0.34).gain(0.86)
$LEAD: n("<0 4 7 6 4 2 4 7>*2").sc().s("square").lpf(2700).decay(0.14).delay(0.30).gain(0.68)`,
      `// Dakara · Stage 3: Molekular-Welle Entladung (Climax)
setCpm(146/4)
setScale("b:minor")
$KICK: s("sbd!4").gain(0.94)
$SNARE: s("~ sd:4 ~ [sd:4 cp]").room(0.45).gain(0.78)
$HAT: s("oh*4 hh*16").decay(0.04).gain(0.42)
$BASS: note("[b1 d2 e2 b1] [g1 a1 f#1 b1]").s("sawtooth").lpf(2250).decay(0.12).sustain(0.36).gain(0.90)
$LEAD: n("<4 7 9 11 9 7 4 2>*4").sc().s("sawtooth").lpf(3600).decay(0.11).delay(0.34).gain(0.74)`
    ]
  },

  planet_space_combat: {
    id: 'planet_space_combat',
    title: 'Earth Orbit · F-302 Scramble',
    role: 'boss',
    bpm: 144,
    biomes: ['space', 'orbit'],
    style: 'Tactical Orbital Interception (Dynamic 4-Stage)',
    artist: 'SGC Original',
    stages: [
      `// Orbit · Stage 0: Tiefraum-Radar & Abfangkurs (D Minor)
setCpm(124/4)
setScale("d:minor")
$RADAR: note("<d4 ~ a4 ~> <f4 ~ e4 ~>").s("sine").lpf(3200).decay(0.24).delay(0.48).gain(0.56)
$SUB: note("<d2 d2 bb1 c2>").s("triangle").lpf(540).decay(0.35).sustain(0.48).gain(0.78)
$PULSE: s("hh*8").decay(0.04).gain(0.24)`,
      `// Orbit · Stage 1: F-302 Nachbrenner Zündung
setCpm(136/4)
setScale("d:minor")
$KICK: s("bd:2!4").gain(0.84)
$BASS: note("[d2 d2 f2 d2] [bb1 c2 d2 a1]").s("sawtooth").lpf(1100).decay(0.16).sustain(0.30).gain(0.84)
$ARP: n("<0 2 4 7 4 2 0 4>*2").sc().s("square").lpf(2200).decay(0.14).delay(0.30).gain(0.64)
$HAT: s("hh*12").decay(0.05).gain(0.34)`,
      `// Orbit · Stage 2: Raketen-Aufschaltung & Dogfight
setCpm(146/4)
setScale("d:minor")
$KICK: s("sbd!4").gain(0.90)
$SNARE: s("~ sd:3 ~ [sd:3 cp]").room(0.32).gain(0.74)
$HAT: s("oh*4 hh*16").decay(0.045).gain(0.40)
$BASS: note("[d2 f2 g2 d2] [bb1 c2 a1 d2]").s("sawtooth").lpf(1850).decay(0.14).sustain(0.34).gain(0.88)
$LEAD: n("<0 4 7 5 4 2 3 7>*2").sc().s("sawtooth").lpf(3000).decay(0.12).delay(0.28).gain(0.70)`,
      `// Orbit · Stage 3: Ha'tak Flaggschiff-Duell (Climax)
setCpm(156/4)
setScale("d:minor")
$KICK: s("sbd!4").gain(0.96)
$SNARE: s("~ sd:5 ~ [sd:5 cp:2]").room(0.4).gain(0.80)
$HAT: s("oh*8 hh*16").decay(0.035).gain(0.45)
$BASS: note("[d2 d2 f2 g2] [bb1 a1 g1 f1]").s("sawtooth").lpf(2600).decay(0.11).sustain(0.38).gain(0.92)
$LEAD: n("<7 9 10 9 7 5 4 7>*4").sc().s("sawtooth").lpf(4000).decay(0.10).delay(0.30).gain(0.76)`
    ]
  },
  // v0.62 (N18): Zwei neue Welten-Tracks — Langara (Glassplitter-Wüste) & Hebridan (Serrakin-Tech)
  planet_langara: {
    id: 'planet_langara',
    title: 'Langara · Glass Shard Rain',
    role: 'planet',
    bpm: 126,
    biomes: ['langara'],
    style: 'Naquadria Glasswork (Dynamic 4-Stage)',
    artist: 'SGC Original',
    stages: [
      `// Langara · Stage 0: Kalte Wüste & Glasschollen (E Phrygian)
setCpm(100/4)
setScale("e:phrygian")
$DRONE: note("<e2 b2 e2 gs2>").s("sine").attack(0.3).decay(1.0).sustain(0.5).lpf(380).gain(0.7)
$GLASS: n("<0 4 7 4 ~ 0 5 4>").s("triangle").lpf(2600).decay(0.14).delay(0.5).room(0.7).gain(0.4)
$WIND: s("pink*2").lpf(700).decay(0.22).gain(0.13)`,
      `// Langara · Stage 1: Kelownas Reaktor quietscht
setCpm(112/4)
setScale("e:phrygian")
$KICK: s("bd:3 ~ ~ bd:3").gain(0.66)
$BASS: note("<e1 e1 g1 e1 d1 e1 ~ cs2>").s("sawtooth").lpf(520).decay(0.2).gain(0.55)
$GLASS: n("<7 4 2 4 7 ~ 9 7>").s("triangle").lpf(3000).decay(0.12).delay(0.45).gain(0.42)`,
      `// Langara · Stage 2: Adlons Jagd (Kampf-Groove)
setCpm(126/4)
setScale("e:phrygian")
$KICK: s("bd*4").gain(0.8)
$SNARE: s("~ sd ~ sd").gain(0.6)
$HAT: s("ht*8").gain(0.3)
$BASS: note("<e1 e1 e2 g1 e1 d1 e1 cs2>").s("sawtooth").lpf(700).decay(0.16).gain(0.6)
$STAB: note("<e3+gs3 b3>").s("square").lpf(1800).decay(0.3).gain(0.34)`,
      `// Langara · Stage 3: Naquadria-Overdrive (Glassplitter-Regen)
setCpm(138/4)
setScale("e:phrygian")
$KICK: s("bd*4").gain(0.85)
$BASS: note("<e1 e2 g1 e2 d2 e2 cs2 e1>").s("sawtooth").lpf(900).decay(0.12).gain(0.66)
$ARP: n("<0 4 7 11 14 11 7 4>").s("triangle").lpf(3400).decay(0.1).delay(0.35).gain(0.44)
$STAB: note("<e3+gs3 b3 e4>").s("square").lpf(2200).decay(0.24).gain(0.36)`
    ]
  },
  planet_hebridan: {
    id: 'planet_hebridan',
    title: 'Hebridan · Serrakin Drift',
    role: 'planet',
    bpm: 118,
    biomes: ['hebridan'],
    style: 'Sleek Tech-Ambient (Dynamic 4-Stage)',
    artist: 'SGC Original',
    stages: [
      `// Hebridan · Stage 0: Orbitaler Drift (Aeolisch, Pad-Shimmer)
setCpm(96/4)
setScale("a:aeolian")
$PAD: note("<a2 e3 c4 e3>").s("sine").attack(0.6).decay(1.4).sustain(0.7).lpf(900).gain(0.6)
$PING: n("<0 ~ 7 ~ 4 ~ ~ ~>").s("triangle").lpf(3200).decay(0.2).delay(0.6).room(0.8).gain(0.34)
$SUB: note("a1").s("sine").lpf(200).gain(0.5)`,
      `// Hebridan · Stage 1: Ionentriebwerk hochgefahren
setCpm(108/4)
setScale("a:aeolian")
$KICK: s("bd:3 ~ ~ ~").gain(0.6)
$BASS: note("<a1 a1 c2 a1 g1 a1 ~ e2>").s("sawtooth").lpf(480).decay(0.22).gain(0.5)
$PING: n("<0 4 7 11 ~ 7 4 ~>").s("triangle").lpf(3400).decay(0.16).delay(0.5).gain(0.36)`,
      `// Hebridan · Stage 2: Replikator-Alarm (taktischer Puls)
setCpm(122/4)
setScale("a:aeolian")
$KICK: s("bd*4").gain(0.78)
$SNARE: s("~ sd ~ sd").gain(0.58)
$HAT: s("ht*8").gain(0.28)
$BASS: note("<a1 a2 c2 a1 g1 a2 e2 a1>").s("sawtooth").lpf(650).decay(0.14).gain(0.58)
$STAB: note("<a3 c4 e4>").s("square").lpf(1700).decay(0.26).gain(0.3)`,
      `// Hebridan · Stage 3: Serrakin-Aufstieg (Vollstoß)
setCpm(132/4)
setScale("a:aeolian")
$KICK: s("bd*4").gain(0.84)
$BASS: note("<a1 c2 e2 g2 a2 g2 e2 c2>").s("sawtooth").lpf(850).decay(0.12).gain(0.62)
$ARP: n("<0 3 7 10 12 10 7 3>").s("triangle").lpf(3600).decay(0.1).delay(0.3).gain(0.4)
$STAB: note("<a3 c4 e4 a4>").s("square").lpf(2100).decay(0.22).gain(0.32)`
    ]
  },
  // v0.62 (N20): Neue Planeten-Tracks — Vesta Prime & Pelagos
  planet_vesta: {
    id: 'planet_vesta',
    title: 'Vesta Prime · Ashfall Canticle',
    role: 'planet',
    bpm: 104,
    biomes: ['ash'],
    style: 'Ashfall-Orgel & Ember-Drums (Dynamic 4-Stage)',
    artist: 'SGC Original',
    stages: [
      `// Vesta · Stage 0: Ascheregen & tiefe Orgel (D phrygisch)
setCpm(88/4)
setScale("d:phrygian")
$DRONE: note("<d2 a1 d2 c2>").s("sine").attack(0.4).decay(1.2).sustain(0.6).lpf(300).gain(0.72)
$ASH: s("pink*2").lpf(520).decay(0.3).gain(0.12)
$EMBER: n("<12 ~ 15 ~ ~ 10 ~>").s("triangle").lpf(2400).decay(0.2).delay(0.55).room(0.6).gain(0.3)`,
      `// Vesta · Stage 1: Jaffa-Marsch im Aschegrau
setCpm(96/4)
setScale("d:phrygian")
$DRONE: note("<d2 d2 a1 c2>").s("sine").attack(0.2).decay(0.8).sustain(0.5).lpf(340).gain(0.66)
$KICK: s("bd:3 ~ ~ bd:3").gain(0.5)
$BASS: note("<d1 d1 f1 e1 d1 a1 ~ c2>").s("sawtooth").lpf(480).decay(0.24).gain(0.5)
$EMBER: n("<12 15 12 10 ~ 15 17 ~>").s("triangle").lpf(2600).decay(0.14).delay(0.45).gain(0.36)`,
      `// Vesta · Stage 2: Vulkanausbruch — Kampf-Groove
setCpm(104/4)
setScale("d:phrygian")
$KICK: s("bd ~ bd:3 ~ bd ~ bd:3 ~").gain(0.72)
$BASS: note("<d1 d1 d2 c2 d1 a1 d1 f1>").s("sawtooth").lpf(620).decay(0.16).gain(0.6)
$STAB: note("<d3 f3 a3 d4>").s("square").lpf(1800).decay(0.2).gain(0.3)
$ASH: s("pink*4").lpf(900).decay(0.12).gain(0.14)
$EMBER: n("<12 10 7 10 12 ~ 15 17>").s("triangle").lpf(3000).decay(0.1).delay(0.4).gain(0.4)`,
      `// Vesta · Stage 3: Kaldera-Ausbruch — Overdrive
setCpm(112/4)
setScale("d:phrygian")
$KICK: s("bd bd:3 ~ bd ~ bd bd:3 ~").gain(0.8)
$BASS: note("<d1 d2 d1 a1 c2 d2 d1 f1>").s("sawtooth").lpf(780).decay(0.12).gain(0.66)
$STAB: note("<d4 a3 d4 f4>").s("square").lpf(2400).decay(0.14).gain(0.36)
$EMBER: n("<12 15 17 15 12 10 7 10>").s("triangle").lpf(3400).decay(0.08).delay(0.3).gain(0.46)
$ASH: s("pink*8").lpf(1100).decay(0.08).gain(0.16)`
    ]
  },
  planet_pelagos: {
    id: 'planet_pelagos',
    title: 'Pelagos · Tides of Salt',
    role: 'planet',
    bpm: 92,
    biomes: ['ocean'],
    style: 'Gezeiten-Arpeggios & Sonar-Glocken (Dynamic 4-Stage)',
    artist: 'SGC Original',
    stages: [
      `// Pelagos · Stage 0: Ebbe & Sonar (A dorisch)
setCpm(80/4)
setScale("a:dorian")
$WAVE: s("pink*2").lpf(820).decay(0.4).gain(0.14)
$ARP: n("<0 7 12 7 3 10 7 3>").s("triangle").lpf(3200).decay(0.16).delay(0.5).room(0.7).gain(0.38)
$BELL: note("<a4 ~ ~ e5 ~ ~ c5 ~>").s("sine").lpf(4200).decay(0.6).gain(0.2)`,
      `// Pelagos · Stage 1: Symbionten-Patrouille im Riff
setCpm(86/4)
setScale("a:dorian")
$WAVE: s("pink*2").lpf(880).decay(0.35).gain(0.15)
$KICK: s("bd ~ ~ bd:3 ~ ~").gain(0.42)
$BASS: note("<a1 e2 a1 g1 d2 e2 ~ c2>").s("sawtooth").lpf(560).decay(0.2).gain(0.48)
$ARP: n("<0 3 7 10 12 10 7 3>").s("triangle").lpf(3400).decay(0.12).delay(0.4).gain(0.4)`,
      `// Pelagos · Stage 2: Gezeiten-Sturm — Kampf-Groove
setCpm(92/4)
setScale("a:dorian")
$KICK: s("bd ~ bd:3 ~ bd ~ bd:3 ~").gain(0.6)
$BASS: note("<a1 a1 c2 e2 g2 e2 c2 a1>").s("sawtooth").lpf(700).decay(0.14).gain(0.56)
$HAT: s("white*8").lpf(6000).decay(0.04).gain(0.1)
$ARP: n("<12 10 7 3 0 3 7 10>").s("triangle").lpf(3800).decay(0.09).delay(0.35).gain(0.44)
$BELL: note("<e5 ~ a4 ~ c5 ~ ~ ~>").s("sine").lpf(4400).decay(0.5).gain(0.22)`,
      `// Pelagos · Stage 3: Zyklonbrüche — Overdrive
setCpm(100/4)
setScale("a:dorian")
$KICK: s("bd ~ bd:3 bd ~ bd ~ bd:3 ~").gain(0.66)
$BASS: note("<a1 a2 g1 g2 e2 e2 d2 d2>").s("sawtooth").lpf(820).decay(0.11).gain(0.6)
$ARP: n("<0 3 7 12 10 7 3 0>").s("triangle").lpf(4200).decay(0.07).delay(0.28).gain(0.48)
$BELL: note("<e5 a4 c5 e5 ~ a4 ~ e5>").s("sine").lpf(4600).decay(0.4).gain(0.26)
$HAT: s("white*8").lpf(6800).decay(0.03).gain(0.12)`
    ]
  },
  // v0.66 (N26): Neue Planeten-Tracks — Solenne (Polarlicht) & Vyra (Kristall)
  planet_solenne: {
    id: 'planet_solenne',
    title: 'Solenne · Aurora Cantos',
    role: 'planet',
    bpm: 96,
    biomes: ['aurora'],
    style: 'Polarlicht-Arpeggios & Gletscher-Glocken (Dynamic 4-Stage)',
    artist: 'SGC Original',
    stages: [
      `// Solenne · Stage 0: Nordlicht-Flüstern (F-Dur)
setCpm(80/4)
setScale("f:major")
$DRONE: note("<f2 c3 f2 bb2>").s("sine").attack(0.5).decay(1.4).sustain(0.5).lpf(380).gain(0.66)
$SHIMMER: n("<0 4 7 11 12 11 7 4>*2").s("triangle").lpf(4200).decay(0.18).delay(0.6).room(0.7).gain(0.3)
$BELL: note("<f5 ~ c6 ~ a5 ~ ~ g5>").s("sine").lpf(4600).decay(0.7).gain(0.18)`,
      `// Solenne · Stage 1: Eismarsch unter dem Licht
setCpm(88/4)
setScale("f:major")
$DRONE: note("<f2 f2 c3 bb2>").s("sine").attack(0.25).decay(0.9).sustain(0.45).lpf(420).gain(0.6)
$KICK: s("bd ~ ~ bd:3 ~ ~").gain(0.4)
$BASS: note("<f1 c2 f1 bb1 c2 f2 ~ ab1>").s("sawtooth").lpf(520).decay(0.22).gain(0.46)
$SHIMMER: n("<0 4 7 11 12 11 7 4>").s("triangle").lpf(4400).decay(0.12).delay(0.5).gain(0.34)`,
      `// Solenne · Stage 2: Himmelswerft unter Beschuss — Kampf-Groove
setCpm(96/4)
setScale("f:major")
$KICK: s("bd ~ bd:3 ~ bd ~ bd:3 ~").gain(0.6)
$BASS: note("<f1 f1 ab1 c2 f2 c2 ab1 f1>").s("sawtooth").lpf(700).decay(0.13).gain(0.56)
$STAB: note("<f3 c4 f4 a4>").s("square").lpf(2000).decay(0.18).gain(0.28)
$SHIMMER: n("<12 11 7 4 0 4 7 11>*2").s("triangle").lpf(4800).decay(0.08).delay(0.35).gain(0.4)
$BELL: note("<c6 ~ f5 ~ a5 ~ ~ c6>").s("sine").lpf(4800).decay(0.5).gain(0.2)`,
      `// Solenne · Stage 3: Polarlicht-Ausbruch — Overdrive
setCpm(104/4)
setScale("f:major")
$KICK: s("bd bd:3 ~ bd ~ bd bd:3 ~").gain(0.72)
$BASS: note("<f1 f2 c2 f2 c2 ab1 f1 c2>").s("sawtooth").lpf(820).decay(0.1).gain(0.62)
$STAB: note("<f4 c4 f4 a4>").s("square").lpf(2600).decay(0.12).gain(0.34)
$SHIMMER: n("<0 4 7 11 12 16 12 11>*2").s("triangle").lpf(5200).decay(0.06).delay(0.28).gain(0.46)
$BELL: note("<f5 a5 c6 f6 ~ c6 a5 f5>").s("sine").lpf(5000).decay(0.4).gain(0.24)`
    ]
  },
  planet_vyra: {
    id: 'planet_vyra',
    title: 'Vyra · Crystal Litany',
    role: 'planet',
    bpm: 90,
    biomes: ['crystal'],
    style: 'Kristall-Glocken & Gezeiten-Bass (Dynamic 4-Stage)',
    artist: 'SGC Original',
    stages: [
      `// Vyra · Stage 0: Gewölbe-Atmen (e-Moll)
setCpm(76/4)
setScale("e:minor")
$DRONE: note("<e2 b2 e2 d2>").s("sine").attack(0.6).decay(1.5).sustain(0.5).lpf(340).gain(0.68)
$GEODE: n("<0 3 7 10 12 10 7 3>*2").s("sine").lpf(3800).decay(0.24).delay(0.65).room(0.8).gain(0.3)
$CHIME: note("<e5 ~ b5 ~ g5 ~ d5 ~>").s("triangle").lpf(4200).decay(0.8).gain(0.16)`,
      `// Vyra · Stage 1: Kristalladern pulsieren
setCpm(84/4)
setScale("e:minor")
$DRONE: note("<e2 e2 b2 d2>").s("sine").attack(0.3).decay(1.0).sustain(0.45).lpf(380).gain(0.62)
$KICK: s("bd ~ ~ bd:3 ~ ~").gain(0.42)
$BASS: note("<e1 b1 e1 d1 g1 b1 ~ a1>").s("sawtooth").lpf(540).decay(0.2).gain(0.48)
$GEODE: n("<0 3 7 10 12 10 7 3>").s("sine").lpf(4000).decay(0.14).delay(0.5).gain(0.32)`,
      `// Vyra · Stage 2: Schwarmangriff im Gewölbe — Kampf-Groove
setCpm(90/4)
setScale("e:minor")
$KICK: s("bd ~ bd:3 ~ bd ~ bd:3 ~").gain(0.6)
$BASS: note("<e1 e1 g1 a1 b1 a1 g1 e1>").s("sawtooth").lpf(700).decay(0.13).gain(0.56)
$HAT: s("white*8").lpf(6000).decay(0.04).gain(0.1)
$GEODE: n("<12 10 7 3 0 3 7 10>*2").s("sine").lpf(4400).decay(0.08).delay(0.35).gain(0.4)
$CHIME: note("<b5 ~ e5 ~ g5 ~ ~ b5>").s("triangle").lpf(4600).decay(0.5).gain(0.2)`,
      `// Vyra · Stage 3: Gewölbe-Kollaps — Overdrive
setCpm(98/4)
setScale("e:minor")
$KICK: s("bd ~ bd:3 bd ~ bd ~ bd:3 ~").gain(0.66)
$BASS: note("<e1 e2 d1 d2 b1 b1 g1 g1>").s("sawtooth").lpf(820).decay(0.11).gain(0.6)
$GEODE: n("<0 3 7 12 10 7 3 0>*2").s("sine").lpf(4800).decay(0.06).delay(0.28).gain(0.46)
$CHIME: note("<e5 g5 b5 e6 ~ b5 g5 e5>").s("triangle").lpf(5000).decay(0.4).gain(0.24)
$HAT: s("white*8").lpf(6800).decay(0.03).gain(0.12)`
    ]
  },
  // v0.62 (N21): Boarding-Track (Ha'tak-Innenraum) & Höhlen-Ambient (Lavacröhle)
  planet_ship: {
    id: 'planet_ship',
    title: 'Ha\'tak · Boarding Actions',
    role: 'planet',
    bpm: 120,
    biomes: ['ship', 'hatak'],
    style: 'Ha\'tak Boarding — Metall & Transporter-Hum (Dynamic 4-Stage)',
    artist: 'SGC Original',
    stages: [
      `// Ha'tak · Stage 0: Transporter-Hum & Korridor-Lüften (E phrygisch)
setCpm(100/4)
setScale("e:phrygian")
$HUM: note("<e2 b1 e2 gs2>").s("sine").attack(0.5).decay(1.4).sustain(0.6).lpf(260).gain(0.7)
$SHIM: n("<12 ~ ~ 15 ~ 12 ~ ~>").s("triangle").lpf(3800).decay(0.3).delay(0.6).room(0.8).gain(0.22)
$AIR: s("pink*2").lpf(600).decay(0.4).gain(0.1)`,
      `// Ha'tak · Stage 1: Korridor-Tension — Schritte auf Metall
setCpm(110/4)
setScale("e:phrygian")
$HUM: note("<e2 e2 b1 gs2>").s("sine").attack(0.2).decay(0.9).sustain(0.5).lpf(300).gain(0.6)
$KICK: s("bd:3 ~ ~ bd:3").gain(0.5)
$BASS: note("<e1 e1 g1 f1 e1 b1 ~ gs2>").s("sawtooth").lpf(460).decay(0.22).gain(0.52)
$PING: n("<12 ~ 15 ~ ~ 17 ~ ~>").s("sine").lpf(4200).decay(0.4).delay(0.5).gain(0.26)`,
      `// Ha'tak · Stage 2: Boarding-Groove — Gefecht in den Gängen
setCpm(120/4)
setScale("e:phrygian")
$KICK: s("bd ~ bd:3 ~ bd ~ bd:3 ~").gain(0.7)
$BASS: note("<e1 e1 e2 gs2 f1 e1 b1 d2>").s("sawtooth").lpf(600).decay(0.15).gain(0.58)
$STAB: note("<e3 b2 e3 gs3>").s("square").lpf(1900).decay(0.18).gain(0.3)
$AIR: s("pink*4").lpf(900).decay(0.1).gain(0.12)`,
      `// Ha'tak · Stage 3: Brücken-Sturm — Overdrive
setCpm(132/4)
setScale("e:phrygian")
$KICK: s("bd bd:3 ~ bd ~ bd bd:3 ~").gain(0.8)
$BASS: note("<e1 e2 e1 gs1 f1 f2 e1 b1>").s("sawtooth").lpf(760).decay(0.11).gain(0.64)
$STAB: note("<e4 b3 gs3 e4>").s("square").lpf(2400).decay(0.14).gain(0.36)
$SHIM: n("<12 15 12 17 ~ 15 12 10>").s("triangle").lpf(4200).decay(0.09).delay(0.3).gain(0.34)`
    ]
  },
  planet_cave: {
    id: 'planet_cave',
    title: 'Vesta · Lavacröhle',
    role: 'planet',
    bpm: 76,
    biomes: ['cave', 'ash'],
    style: 'Lava Tube Ambience — Tropfen & Glimmen (Dynamic 4-Stage)',
    artist: 'SGC Original',
    stages: [
      `// Höhle · Stage 0: Tropfen & Glimmen (D phrygisch, weit)
setCpm(64/4)
setScale("d:phrygian")
$DRONE: note("<d1 a1 d2 c2>").s("sine").attack(0.8).decay(2.0).sustain(0.7).lpf(220).gain(0.7)
$DRIP: n("<15 ~ ~ ~ 12 ~ 17 ~ ~ ~>").s("sine").lpf(5200).decay(0.08).delay(0.7).room(0.9).gain(0.2)
$RUMBLE: s("pink*2").lpf(180).decay(0.6).gain(0.16)`,
      `// Höhle · Stage 1: Etwas bewegt sich im Dunkeln
setCpm(72/4)
setScale("d:phrygian")
$DRONE: note("<d1 d1 a1 c2>").s("sine").attack(0.4).decay(1.2).sustain(0.6).lpf(260).gain(0.64)
$TAP: s("~ bd:3 ~ ~ ~ ~ bd:3 ~").gain(0.3)
$DRIP: n("<12 ~ 15 ~ ~ 17 ~ 12 ~>").s("sine").lpf(5600).decay(0.07).delay(0.6).gain(0.24)`,
      `// Höhle · Stage 2: Lavaglut steigt — Spannung
setCpm(76/4)
setScale("d:phrygian")
$DRONE: note("<d1 a1 c2 d2>").s("sawtooth").attack(0.2).decay(0.8).sustain(0.5).lpf(300).gain(0.5)
$BASS: note("<d1 ~ a1 ~ c2 ~ d2 ~>").s("sawtooth").lpf(420).decay(0.3).gain(0.44)
$RUMBLE: s("pink*4").lpf(240).decay(0.4).gain(0.2)
$DRIP: n("<17 ~ 15 12 ~ 15 ~ 17 ~>").s("sine").lpf(5800).decay(0.06).delay(0.5).gain(0.26)`,
      `// Höhle · Stage 3: Kollaps — Überdrive
setCpm(84/4)
setScale("d:phrygian")
$KICK: s("bd ~ ~ bd:3 ~ bd ~ ~").gain(0.6)
$BASS: note("<d1 d2 a1 c2 d1 f1 a1 c2>").s("sawtooth").lpf(560).decay(0.14).gain(0.56)
$RUMBLE: s("pink*8").lpf(320).decay(0.2).gain(0.26)
$DRIP: n("<12 15 17 15 12 10 7 10>").s("sine").lpf(6000).decay(0.05).delay(0.35).gain(0.28)`
    ]
  },
  // v0.62 (N22): Situations-Tracks (iMuse-style) — Verteidigung & Replikator-Schwarm
  planet_bastion: {
    id: 'planet_bastion',
    title: 'Bastion · Defense Protocol',
    role: 'planet',
    bpm: 108,
    biomes: ['bastion', 'defense'],
    style: 'Trench Drums & Brass Stabs (Dynamic 4-Stage)',
    artist: 'SGC Original',
    stages: [
      `// Bastion · Stage 0: Alarm-Puls — Die Wache wird geweckt (E-Moll)
setCpm(96/4)
setScale("e:minor")
$ALERT: note("<e2 e3 e2 e3>").s("square").lpf(820).decay(0.34).gain(0.3)
$HUM: note("<e1 b1>").s("sine").attack(0.5).decay(1.2).sustain(0.6).lpf(240).gain(0.6)
$RADAR: n("<12 ~ ~ ~ 15 ~ ~ ~>").s("sine").lpf(4600).decay(0.2).delay(0.55).gain(0.18)`,
      `// Bastion · Stage 1: Brace — Stellungen beziehen
setCpm(104/4)
setScale("e:minor")
$KICK: s("bd:3 ~ ~ bd:3").gain(0.55)
$BASS: note("<e1 e1 g1 e1 d1 e1 ~ b1>").s("sawtooth").lpf(440).decay(0.22).gain(0.54)
$STAB: note("<e3 g3 b3 e4>").s("square").lpf(1700).decay(0.2).gain(0.28)`,
      `// Bastion · Stage 2: Volley — das Tor wird gehalten
setCpm(112/4)
setScale("e:minor")
$KICK: s("bd ~ bd:3 ~ bd ~ bd:3 ~").gain(0.72)
$BASS: note("<e1 e2 e1 g1 d1 e2 b1 d2>").s("sawtooth").lpf(620).decay(0.14).gain(0.6)
$STAB: note("<e4 g3 b3 e4>").s("square").lpf(2000).decay(0.16).gain(0.32)
$SNARE: s("~ sd:3 ~ ~ ~ sd:3 ~ ~").gain(0.3)`,
      `// Bastion · Stage 3: Last Stand — Überdrive
setCpm(120/4)
setScale("e:minor")
$KICK: s("bd bd:3 ~ bd ~ bd bd:3 ~").gain(0.82)
$BASS: note("<e1 e2 g2 e1 d2 d1 b1 e2>").s("sawtooth").lpf(780).decay(0.11).gain(0.66)
$STAB: note("<e4 b3 g4 e4>").s("square").lpf(2400).decay(0.13).gain(0.36)
$RADAR: n("<12 15 12 17 ~ 15 12 10>").s("sine").lpf(5200).decay(0.08).delay(0.3).gain(0.22)`
    ]
  },
  planet_abyss: {
    id: 'planet_abyss',
    title: 'Abyss · Replicator Swarm',
    role: 'planet',
    bpm: 134,
    biomes: ['abyss', 'nexus'],
    style: 'Chrome Arps & Hive Drones (Dynamic 4-Stage)',
    artist: 'SGC Original',
    stages: [
      `// Abyss · Stage 0: Hive-Hum — etwas fräßt sich fest (A phrygisch)
setCpm(110/4)
setScale("a:phrygian")
$DRONE: note("<a1 e2 a1 g1>").s("sawtooth").attack(0.6).decay(1.4).sustain(0.7).lpf(200).gain(0.66)
$SHIM: n("<12 ~ 13 ~ 12 ~ 18 ~>").s("square").lpf(5200).decay(0.06).delay(0.5).room(0.7).gain(0.14)`,
      `// Abyss · Stage 1: Swarm — chrome Arpeggien beschleunigen
setCpm(122/4)
setScale("a:phrygian")
$ARP: n("<0 1 7 1 0 6 7 12>").s("square").lpf(3400).decay(0.07).delay(0.3).gain(0.3)
$KICK: s("bd:3 ~ ~ bd:3 ~ ~").gain(0.5)
$BASS: note("<a1 a1 a1 g1 a1 e2 ~ g1>").s("sawtooth").lpf(500).decay(0.16).gain(0.5)`,
      `// Abyss · Stage 2: Breach — die Hülle reißt auf
setCpm(128/4)
setScale("a:phrygian")
$KICK: s("bd ~ bd:3 ~ bd ~ bd:3 ~").gain(0.74)
$BASS: note("<a1 a2 g1 g2 a1 e2 a1 b1>").s("sawtooth").lpf(680).decay(0.12).gain(0.6)
$ARP: n("<12 13 12 7 6 7 12 18>").s("square").lpf(4000).decay(0.06).delay(0.25).gain(0.32)`,
      `// Abyss · Stage 3: Overrun — Überdrive
setCpm(134/4)
setScale("a:phrygian")
$KICK: s("bd bd:3 ~ bd bd:3 ~ bd ~").gain(0.84)
$BASS: note("<a1 a1 b1 b2 a1 g1 e2 a2>").s("sawtooth").lpf(820).decay(0.1).gain(0.68)
$ARP: n("<0 6 12 13 18 13 12 6>").s("square").lpf(4600).decay(0.05).delay(0.22).gain(0.34)
$HIVE: s("pink*8").lpf(300).decay(0.2).gain(0.16)`
    ]
  },
  // v0.64 (N24): Feature-Showcase — „The Works": Pads, Brass, Acid, Kits, Panning, Delay (4 Stages)
  sgc_anthem: {
    id: 'sgc_anthem',
    title: 'SGC Anthem · The Works (Feature Showcase)',
    role: 'planet',
    bpm: 126,
    biomes: ['sgc', 'anthem'],
    style: 'Feature-Showcase: SwPad·CtVox·Acid·Rev·Pan·Kits (Dynamic 4-Stage)',
    artist: 'SGC Original',
    stages: [
      `// SGC Anthem · Stage 0 — Cheyenne-Prelude (E-Moll, breiter Raum)
setCpm(88/4)
setScale("e:minor")
$PAD: chord("<e3 g3 b3 d4>").s("swpad").lpf(820).attack(0.8).decay(1.6).sustain(0.7).gain(0.3).room(0.75)
$RADIO: n("<12 ~ 15 ~ ~ 17 ~ ~ ~>").s("ctvox").lpf(2400).decay(0.5).delay(0.5).room(0.6).gain(0.22).pan(-0.3)
$SUB: note("<e1 ~ ~ ~ b1 ~ ~ ~>").s("sine").lpf(200).decay(0.9).gain(0.5)
$TICK: s("hh:2").lpf(7200).decay(0.03).gain(0.09).pan(0.35).delay(0.4)`,
      `// SGC Anthem · Stage 1 — Marsch der SG-1 (Groove kommt)
setCpm(104/4)
setScale("e:minor")
$KICK: s("bd:3 ~ ~ bd:3 ~ ~ bd:1 ~").gain(0.7)
$SNARE: s("~ sd:5 ~ ~ ~ sd:5 ~ ~").gain(0.4)
$RIM: s("rim").lpf(3000).decay(0.05).gain(0.2).pan(-0.4)
$HATS: s("tr909_hh:1*8").lpf(8000).decay(0.03).gain(0.12).pan(0.3)
$BASS: note("<e1 e1 g1 e1 d1 e1 b1 cs2>").s("sawtooth").lpf(480).decay(0.18).gain(0.55)
$BRASS: note("<e4 ~ g4 ~ b4 ~ e5 ~>").s("square").lpf(2200).decay(0.22).gain(0.26).delay(0.3).fast(2)`,
      `// SGC Anthem · Stage 2 — Ereignishorizont (Volle Anthologie)
setCpm(118/4)
setScale("e:minor")
$CHORDS: chord("<e3 b3 e4 g4>").s("triangle").lpf(1800).decay(0.5).sustain(0.4).gain(0.3).room(0.5)
$ACID: n("<0 0 7 0 3 0 10 7>").s("sawtooth").lpf(1400).acidenv(0.7).decay(0.12).gain(0.4).delay(0.25)
$RIFF: note("<e4 g4 b4 e5 b4 g4 e4 d4>").s("square").lpf(2600).decay(0.14).gain(0.3).fast(2)
$ECHO: rev(note("<b3 d4 e4 g4>")).s("triangle").lpf(2000).decay(0.3).gain(0.18).delay(0.6).pan(-0.5)
$KIT: s("bd:0 ~ cp:1 ~ bd:2 ~ sd:6 ~").gain(0.65)
$SHINE: s("oh:1").lpf(6000).decay(0.25).gain(0.14).pan(0.45)`,
      `// SGC Anthem · Stage 3 — Stargate-Finale (Überdrive, alles zusammen)
setCpm(126/4)
setScale("e:minor")
$KICK: s("bd:0 bd:3 ~ bd:1 ~ bd:0 bd:4 ~ sd:2").gain(0.8)
$POWER: chord("<e3 b3 e4 b4>").s("sawtooth").lpf(2400).decay(0.2).gain(0.34).room(0.4)
$LEAD: note("<e5 ~ b4 e5 g5 ~ e5 d5>").s("square").lpf(3200).decay(0.16).gain(0.3).fast(2).delay(0.35)
$ACID2: n("<0 3 7 10 12 10 7 3>").s("sawtooth").lpf(1600).acidenv(0.8).decay(0.1).gain(0.36).pan(-0.35)
$HATRUN: s("hh:3*16").lpf(9000).decay(0.02).gain(0.1).pan(0.4)
$FINAL: chord("<e2 b2 e3>").s("swpad").lpf(900).attack(0.3).decay(2.2).sustain(0.8).gain(0.4).room(0.8)`
    ]
  },
  // v0.67 (N27): Fraktions-Showcases — Kull-Marsch & Unas-Riten (Strudel-Recherche: goabd-Kick, euclidish, Tremolo)
  sgc_kull_march: {
    id: 'sgc_kull_march',
    title: "Children of Anubis · Kull March (Faction Showcase)",
    role: 'planet',
    bpm: 112,
    biomes: ['kull', 'tartarus'],
    style: 'Euclid-Kriegstrommel · Goa-Trance-Kick · Tremolo-Metall (Dynamic 4-Stage)',
    artist: 'SGC Original',
    stages: [
      `// Kull-Marsch · Stage 0: Ferne Kriegstrommel (B phrygisch)
setCpm(96/4)
setScale("b:phrygian")
$DRONE: note("<b1 f#2 b1 g1>").s("sine").attack(0.7).decay(1.8).sustain(0.55).lpf(280).trem(0.5,0.4).gain(0.66)
$WAR: s("gtk ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~").euclid(3,16).gain(0.4).room(0.5)
$SHIMMER: n("<7 4 2 4 7 9 7 4>*2").s("triangle").lpf(3600).decay(0.22).delay(0.6).room(0.7).gain(0.26)`,
      `// Kull-Marsch · Stage 1: Panzerkolonne im Anmarsch
setCpm(104/4)
setScale("b:phrygian")
$DRONE: note("<b1 b1 d2 g1>").s("sine").attack(0.3).decay(1.0).sustain(0.5).lpf(320).trem(0.6,0.35).gain(0.6)
$KICK: s("gtk ~ ~ ~ ~ ~ ~ ~").euclid(3,8).gain(0.5)
$BASS: note("<b1 b1 d2 e2 b1 f#2 ~ g1>").s("sawtooth").lpf(520).decay(0.2).gain(0.5)
$METAL: note("<b3 d4 e4 f#4>").s("square").lpf(2400).decay(0.16).trem(6,0.5).gain(0.24).room(0.4)`,
      `// Kull-Marsch · Stage 2: Angriff auf den Schildgenerator — Kampf-Groove
setCpm(112/4)
setScale("b:phrygian")
$KICK: s("gtk ~ ~ ~ ~ ~ ~ ~").euclid(5,8).gain(0.62)
$BASS: note("<b1 b1 d2 e2 f#2 e2 d2 b1>").s("sawtooth").lpf(700).decay(0.12).gain(0.58)
$STAB: note("<b3 f#4 b4 d5>").s("square").lpf(2800).decay(0.14).gain(0.3)
$HAT: s("white*8").lpf(6400).decay(0.04).gain(0.1)
$TREM: n("<0 3 4 7 9 7 4 3>*2").s("triangle").lpf(4000).decay(0.1).trem(8,0.45).gain(0.3).delay(0.35)`,
      `// Kull-Marsch · Stage 3: Kull-Overdrive — unaufhaltsam
setCpm(120/4)
setScale("b:phrygian")
$KICK: s("gtk ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~").euclid(7,16).gain(0.72)
$BASS: note("<b1 b2 d2 e2 f#2 f#2 e2 d2>").s("sawtooth").lpf(840).decay(0.1).gain(0.64)
$STAB: note("<b4 d5 f#5 b5>").s("square").lpf(3200).decay(0.1).gain(0.36)
$TREM: n("<7 9 12 9 7 4 2 0>*2").s("triangle").lpf(4600).decay(0.07).trem(10,0.5).gain(0.38).delay(0.3).room(0.5)
$DRONE: note("<b1 f#2>").s("sine").attack(0.2).decay(0.8).sustain(0.6).lpf(300).trem(1.2,0.5).gain(0.5)`
    ]
  },
  sgc_unas_rites: {
    id: 'sgc_unas_rites',
    title: 'Primal Rhythms · Unas Rites (Faction Showcase)',
    role: 'planet',
    bpm: 88,
    biomes: ['unas', 'p3x888'],
    style: 'Euclid-Stammestrommel · Knochenflöte · Goa-Kick-Puls (Dynamic 4-Stage)',
    artist: 'SGC Original',
    stages: [
      `// Unas-Riten · Stage 0: Herzschlag des Jagdgrunds (e-Moll)
setCpm(76/4)
setScale("e:minor")
$HEART: s("gtk ~ ~ ~ lt ~ ~ ~ gtk:3 ~ ~ ~").euclid(4,12).gain(0.42).room(0.55)
$WIND: note("<e2 b1 e2 d2>").s("sine").attack(0.9).decay(2.0).sustain(0.5).lpf(260).trem(0.4,0.45).gain(0.6)
$FLUTE: n("<0 4 3 2 0 2 3 4>*2").s("triangle").lpf(3200).decay(0.3).delay(0.5).room(0.7).gain(0.24)`,
      `// Unas-Riten · Stage 1: Die Jagd beginnt
setCpm(84/4)
setScale("e:minor")
$HEART: s("gtk ~ ~ ~ lt ~ ~ ~ gtk:3 ~ ~ ~").euclid(5,12).gain(0.48)
$BASS: note("<e1 e1 g1 a1 e1 b1 ~ d2>").s("sawtooth").lpf(480).decay(0.22).gain(0.46)
$FLUTE: n("<0 3 4 7 4 3 2 0>").s("triangle").lpf(3400).decay(0.24).delay(0.45).gain(0.28)
$SHAKER: s("white*12").lpf(7000).decay(0.03).gain(0.07)`,
      `// Unas-Riten · Stage 2: Die Verfolgungsjagd — zwei Euclid-Ebenen
setCpm(88/4)
setScale("e:minor")
$HEART: s("gtk ~ ~ ~ lt ~ ~ ~ gtk:3 ~ ~ ~").euclid(5,12).gain(0.52)
$RUN: s("lt ~ ~ gtk ~ ~ lt:3 ~ ~ gtk ~ ~").euclid(7,12).gain(0.3).room(0.4)
$BASS: note("<e1 e1 g1 g1 a1 a1 b1 b1>").s("sawtooth").lpf(620).decay(0.14).gain(0.54)
$STAB: note("<e3 g3 b3 e4>").s("square").lpf(2200).decay(0.14).trem(7,0.4).gain(0.24)`,
      `// Unas-Riten · Stage 3: Kriegstanz-Frenzy — Overdrive
setCpm(96/4)
setScale("e:minor")
$HEART: s("gtk ~ ~ ~ lt ~ ~ ~ gtk:3 ~ ~ ~").euclid(7,12).gain(0.62)
$RUN: s("lt ~ ~ gtk ~ ~ lt:3 ~ ~ gtk ~ ~").euclid(5,12).gain(0.4).fast(2)
$BASS: note("<e1 e2 g1 g2 a1 a2 b1 b2>").s("sawtooth").lpf(780).decay(0.1).gain(0.6)
$STAB: note("<e4 g4 b4 e5>").s("square").lpf(3000).decay(0.1).trem(9,0.5).gain(0.3).delay(0.3)
$FLUTE: n("<0 4 7 9 12 9 7 4>*2").s("triangle").lpf(4200).decay(0.08).trem(11,0.4).gain(0.3)`
    ]
  }
};

// Default code = Stage 1 (balanced groove when played directly in SGC-AMP)
for (const k of Object.keys(PLANET_THEMES)) {
  PLANET_THEMES[k].code = PLANET_THEMES[k].stages[1];
}

// ===================== SGC COMMAND v0.43 – Classic X-COM (1994) & Terror from the Deep (1995) Tributes =====================
// Inspiriert von den beliebtesten Tracks der 90er-Taktik-Klassiker (Roland SC-55 / SoundBlaster OPL3 / Abyssal Sonar):
//   1. X-COM Geoscape Command     (Minor-9th Radar-Puls & 90er-Tension-Strings)
//   2. X-COM Night Battlescape    (Dunkle Taktik-Spannung, schleichender Bass & Synth-Bells)
//   3. X-COM Interceptor Dogfight (146 BPM Treibender OPL3-Bass & Abfang-Alarm)
//   4. TFTD Terror From The Deep  (Unterwasser-Sonar-Pings, Tiefsee-Druckbass & düstere Akkorde)
//   5. TFTD Ocean Geoscape        (Hypnotischer Ozean-Radar-Sweep & schimmernde Pads)
//   6. X-COM / TFTD Alien Base    (Klaustrophobischer 4-Stufen-Angriff auf T'leth / Alien-Basis)
const XCOM_CLASSIC_THEMES = {
  xcom_geoscape: {
    id: 'xcom_geoscape',
    title: 'X-COM (1994) · Geoscape Command',
    role: 'map',
    bpm: 112,
    style: '90s Roland SC-55 Geoscape Suspense',
    artist: 'SGC X-COM Tribute',
    stages: [
      `// X-COM Geoscape · Stage 0: Orbital Radar Sweep (D Minor 9)
setCpm(106/4)
setScale("d:minor")
$BASS: note("<d2 d2 bb1 a1> [~ d2] <c2 a1>").s("sawtooth").lpf(560).decay(0.32).sustain(0.42).gain(0.82)
$STRINGS: note("<[d4 f4 a4 e5] [bb3 d4 f4 c5] [c4 e4 g4 d5] [a3 cs4 e4 a4]>").s("triangle").attack(0.14).decay(0.55).sustain(0.45).lpf(1900).room(0.6).gain(0.56)
$RADAR: note("<a5 ~ ~ e5> <~ f5 ~ d5>").s("sine").lpf(3200).decay(0.22).delay(0.45).gain(0.44)`,
      `// X-COM Geoscape · Stage 1: UFO Contact Tracked (Classic 1994 Tension)
setCpm(112/4)
setScale("d:minor")
$KICK: s("bd:1 ~ ~ [~ bd:1]").gain(0.68)
$PERC: s("hh*8").decay(0.045).lpf(3600).gain(0.26)
$BASS: note("[d2 d2 a1 d2] [bb1 bb1 c2 a1]").s("sawtooth").lpf(820).decay(0.22).sustain(0.36).gain(0.84)
$ARP: n("<0 2 4 8 4 2 0 4>*2").sc().s("triangle").lpf(2300).decay(0.18).delay(0.38).room(0.5).gain(0.62)
$BRASS: note("<d4 ~ e4 f4> <~ a4 g4 e4>").s("sawtooth").lpf(1400).attack(0.06).decay(0.36).gain(0.54)`,
      `// X-COM Geoscape · Stage 2: Skyranger Scrambled
setCpm(122/4)
setScale("d:minor")
$KICK: s("bd:2!4").gain(0.80)
$SNARE: s("~ sd:2 ~ [sd:2 rim]").room(0.35).gain(0.62)
$BASS: note("[d2 d2 f2 d2] [bb1 c2 a1 cs2]").s("sawtooth").lpf(1250).decay(0.18).sustain(0.34).gain(0.86)
$LEAD: n("<0 4 5 4 2 0 7 5>*2").sc().s("square").lpf(2400).decay(0.16).delay(0.34).gain(0.66)`,
      `// X-COM Geoscape · Stage 3: Global Terror Alert
setCpm(132/4)
setScale("d:minor")
$KICK: s("sbd!4").gain(0.90)
$SNARE: s("~ sd:4 ~ [sd:4 cp]").room(0.45).gain(0.74)
$HAT: s("hh*16").decay(0.04).gain(0.38)
$BASS: note("[d2 eb2 d2 f2] [bb1 a1 g1 a1]").s("sawtooth").lpf(1800).decay(0.14).sustain(0.38).gain(0.90)
$LEAD: n("<0 2 4 8 7 4 2 1>*4").sc().s("sawtooth").lpf(3100).decay(0.12).delay(0.32).gain(0.70)`
    ]
  },

  xcom_battlescape: {
    id: 'xcom_battlescape',
    title: 'X-COM (1994) · Night Battlescape',
    role: 'combat',
    bpm: 108,
    style: 'Classic Tactical Suspense Synth',
    artist: 'SGC X-COM Tribute',
    stages: [
      `// X-COM Battlescape · Stage 0: Dark Fog & Motion Tracker (C Phrygian)
setCpm(96/4)
setScale("c:phrygian")
$PULSE: note("<c2 ~ c2 db2> <c2 ~ g1 ~>").s("sawtooth").lpf(480).decay(0.28).sustain(0.35).gain(0.82)
$BELL: note("<c5 ~ db5 ~> <~ g4 ~ eb4>").s("sine").lpf(2800).decay(0.42).delay(0.5).room(0.65).gain(0.48)
$NOISE: s("pink*4").lpf(720).decay(0.15).gain(0.18)`,
      `// X-COM Battlescape · Stage 1: Hidden Movement (Iconic Creeping Groove)
setCpm(108/4)
setScale("c:phrygian")
$KICK: s("bd:3 ~ ~ bd:3").gain(0.76)
$TOM: s("~ lt ~ [~ rim]").gain(0.46)
$BASS: note("[c2 c2 ~ db2] [c2 g1 ab1 g1]").s("sawtooth").lpf(760).decay(0.22).sustain(0.32).gain(0.86)
$SYNTH: n("<0 1 4 3 0 ~ 7 4>").sc().s("square").lpf(1650).decay(0.20).delay(0.42).room(0.5).gain(0.58)
$HAT: s("hh*8").decay(0.045).gain(0.28)`,
      `// X-COM Battlescape · Stage 2: Plasma Exchange
setCpm(124/4)
setScale("c:phrygian")
$KICK: s("bd:3!4").gain(0.88)
$SNARE: s("~ sd:2 ~ [sd:3 rim]").room(0.4).gain(0.70)
$HAT: s("hh*12").decay(0.05).gain(0.36)
$BASS: note("[c2 db2 c2 eb2] [f2 eb2 db2 g1]").s("sawtooth").lpf(1400).decay(0.16).sustain(0.35).gain(0.88)
$LEAD: n("<0 1 3 4 7 4 3 1>*2").sc().s("square").lpf(2400).decay(0.15).delay(0.32).gain(0.68)`,
      `// X-COM Battlescape · Stage 3: Chryssalid Panic / Ambush
setCpm(138/4)
setScale("c:phrygian")
$KICK: s("sbd!4").gain(0.94)
$SNARE: s("~ sd:5 ~ [sd:4 cp]").room(0.45).gain(0.78)
$HAT: s("hh*16").decay(0.04).gain(0.42)
$BASS: note("[c2 db2 c2 c2] [ab1 g1 f1 g1]").s("sawtooth").lpf(2200).decay(0.12).sustain(0.36).gain(0.92)
$LEAD: n("<0 1 4 5 7 8 7 1>*4").sc().s("sawtooth").lpf(3400).decay(0.11).delay(0.30).gain(0.74)`
    ]
  },

  xcom_interceptor: {
    id: 'xcom_interceptor',
    title: 'X-COM (1994) · Interceptor Dogfight',
    role: 'space',
    bpm: 146,
    style: '90s OPL3 FM Aerial Interception',
    artist: 'SGC X-COM Tribute',
    stages: [
      `// X-COM Interceptor · Stage 0: Radar Lock (E Minor)
setCpm(134/4)
setScale("e:minor")
$BASS: note("[e2 e2 g2 e2] [d2 e2 b1 d2]").s("sawtooth").lpf(980).decay(0.16).sustain(0.30).gain(0.84)
$ARP: n("<0 2 4 7 4 2 0 4>*2").sc().s("square").lpf(2200).decay(0.14).delay(0.28).gain(0.62)
$HAT: s("hh*8").decay(0.045).gain(0.32)`,
      `// X-COM Interceptor · Stage 1: Full Afterburner Pursuit
setCpm(146/4)
setScale("e:minor")
$KICK: s("bd:2!4").gain(0.88)
$SNARE: s("~ sd:3 ~ [sd:3 rim]").room(0.32).gain(0.72)
$HAT: s("oh*4 hh*16").decay(0.045).gain(0.38)
$BASS: note("[e2 e2 g2 a2] [b1 d2 e2 g2]").s("sawtooth").lpf(1600).decay(0.14).sustain(0.34).gain(0.88)
$BRASS: n("<0 4 7 6 4 2 3 4>*2").sc().s("sawtooth").lpf(2800).decay(0.14).delay(0.24).gain(0.70)`,
      `// X-COM Interceptor · Stage 2: Avalanche Missiles Away
setCpm(152/4)
setScale("e:minor")
$KICK: s("sbd!4").gain(0.92)
$SNARE: s("~ sd:4 ~ [sd:4 cp]").room(0.38).gain(0.76)
$HAT: s("oh*4 hh*16").decay(0.04).gain(0.42)
$BASS: note("[e2 g2 e2 a2] [c2 b1 a1 g1]").s("sawtooth").lpf(2200).decay(0.12).sustain(0.36).gain(0.90)
$LEAD: n("<7 9 11 9 7 6 4 7>*2").sc().s("square").lpf(3300).decay(0.12).delay(0.26).gain(0.74)`,
      `// X-COM Interceptor · Stage 3: Battleship Showdown
setCpm(160/4)
setScale("e:minor")
$KICK: s("sbd!4").gain(0.96)
$SNARE: s("~ sd:5 ~ [sd:5 cp:2]").room(0.42).gain(0.82)
$HAT: s("oh*8 hh*16").decay(0.035).gain(0.46)
$BASS: note("[e2 e2 b1 e2] [c2 d2 e2 f#2]").s("sawtooth").lpf(2800).decay(0.11).sustain(0.38).gain(0.94)
$LEAD: n("<0 4 7 11 9 7 4 2>*4").sc().s("sawtooth").lpf(4200).decay(0.10).delay(0.28).gain(0.76)`
    ]
  },

  tftd_deep_terror: {
    id: 'tftd_deep_terror',
    title: 'TFTD (1995) · Terror From The Deep',
    role: 'combat',
    bpm: 104,
    style: 'Aquatic Sonar & Abyssal Horror',
    artist: 'SGC TFTD Tribute',
    stages: [
      `// TFTD Deep Terror · Stage 0: Submarine Sonar Ping (F# Minor)
setCpm(92/4)
setScale("f#:minor")
$DEPTH: note("<f#1 f#1 d1 c#1>").s("sine").attack(0.22).decay(0.9).sustain(0.65).lpf(320).gain(0.88)
$SONAR: note("<f#5 ~ ~ ~> <~ ~ c#6 ~>").s("sine").lpf(4200).decay(0.38).delay(0.62).room(0.75).gain(0.54)
$CHORD: note("<[f#3 a3 c#4 g#4] [d3 f#3 a3 e4]>").s("triangle").attack(0.18).decay(0.7).lpf(1450).room(0.68).gain(0.52)`,
      `// TFTD Deep Terror · Stage 1: Aquanaut Tactical Advance (Fan Favorite!)
setCpm(104/4)
setScale("f#:minor")
$KICK: s("bd:1 ~ ~ [bd:1 ~]").lpf(380).gain(0.78)
$BASS: note("[f#2 ~ f#2 a2] [g#2 f#2 d2 c#2]").s("triangle").lpf(680).decay(0.26).sustain(0.40).gain(0.86)
$SONAR: note("<f#5 ~ ~ e5> <~ c#5 ~ a4>").s("sine").lpf(3600).decay(0.32).delay(0.55).room(0.68).gain(0.52)
$PAD: n("<0 2 4 6 4 2 1 0>").sc().s("triangle").lpf(1650).decay(0.28).delay(0.42).gain(0.56)
$BUBBLE: s("pink*8").lpf(1100).decay(0.06).gain(0.20)`,
      `// TFTD Deep Terror · Stage 2: Lobsterman Contact in the Trench
setCpm(118/4)
setScale("f#:minor")
$KICK: s("bd:3!4").gain(0.86)
$SNARE: s("~ sd:2 ~ [sd:2 rim]").room(0.55).gain(0.68)
$BASS: note("[f#2 f#2 g2 f#2] [d2 c#2 b1 c#2]").s("sawtooth").lpf(1150).decay(0.20).sustain(0.36).gain(0.88)
$SONAR: note("<f#5 ~ g5 ~> <c#6 ~ a5 ~>").s("sine").decay(0.24).delay(0.5).room(0.6).gain(0.48)
$LEAD: n("<0 1 4 3 7 4 2 0>*2").sc().s("square").lpf(2200).decay(0.18).delay(0.36).gain(0.64)`,
      `// TFTD Deep Terror · Stage 3: Tentaculat Swarm Abyss
setCpm(134/4)
setScale("f#:minor")
$KICK: s("sbd!4").gain(0.94)
$SNARE: s("~ sd:5 ~ [sd:4 cp]").room(0.55).gain(0.76)
$HAT: s("hh*16").decay(0.045).gain(0.40)
$BASS: note("[f#2 g2 f#2 a2] [d2 e2 c#2 f#1]").s("sawtooth").lpf(2100).decay(0.14).sustain(0.38).gain(0.92)
$LEAD: n("<0 2 3 7 8 7 4 1>*4").sc().s("sawtooth").lpf(3300).decay(0.12).delay(0.34).gain(0.72)`
    ]
  },

  tftd_geoscape: {
    id: 'tftd_geoscape',
    title: 'TFTD (1995) · Ocean Geoscape Radar',
    role: 'map',
    bpm: 102,
    style: 'Deep-Sea Radar Ambient & Synth',
    artist: 'SGC TFTD Tribute',
    stages: [
      `// TFTD Geoscape · Stage 0: Bathymetric Globe Scan (A Dorian)
setCpm(96/4)
setScale("a:dorian")
$SUB: note("<a1 a1 f#1 g1>").s("sine").attack(0.16).decay(0.75).sustain(0.6).lpf(420).gain(0.84)
$PING: note("<e5 ~ a5 ~> <~ f#5 ~ d5>").s("sine").lpf(3800).decay(0.32).delay(0.58).room(0.72).gain(0.50)
$ARP: n("<0 2 4 6 4 2>").sc().s("triangle").lpf(1850).decay(0.24).delay(0.44).gain(0.56)`,
      `// TFTD Geoscape · Stage 1: Triton Submersible Patrol
setCpm(102/4)
setScale("a:dorian")
$KICK: s("bd:1 ~ ~ ~").gain(0.62)
$BASS: note("[a1 a1 e2 a1] [f#1 g1 a1 e1]").s("triangle").lpf(720).decay(0.26).sustain(0.42).gain(0.82)
$ARP: n("<0 2 4 5 7 5 4 2>*2").sc().s("triangle").lpf(2100).decay(0.20).delay(0.45).room(0.58).gain(0.62)
$PING: note("<a5 ~ ~ e5> <~ f#5 ~ ~>").s("sine").decay(0.30).delay(0.55).gain(0.46)
$HAT: s("hh*8").decay(0.04).lpf(3200).gain(0.22)`,
      `// TFTD Geoscape · Stage 2: USO Detected on Sonar
setCpm(114/4)
setScale("a:dorian")
$KICK: s("bd:2!4").gain(0.78)
$SNARE: s("~ rim ~ sd:2").room(0.45).gain(0.58)
$BASS: note("[a1 c2 d2 a1] [f#1 g1 e1 a1]").s("sawtooth").lpf(1150).decay(0.20).sustain(0.36).gain(0.86)
$LEAD: n("<0 4 5 7 6 4 2 0>*2").sc().s("square").lpf(2400).decay(0.18).delay(0.36).gain(0.64)`,
      `// TFTD Geoscape · Stage 3: Shipping Lane Terror Mission
setCpm(128/4)
setScale("a:dorian")
$KICK: s("sbd!4").gain(0.88)
$SNARE: s("~ sd:4 ~ [sd:4 cp]").room(0.5).gain(0.74)
$HAT: s("hh*16").decay(0.045).gain(0.36)
$BASS: note("[a1 a1 c2 d2] [g1 f#1 e1 d1]").s("sawtooth").lpf(1750).decay(0.15).sustain(0.38).gain(0.90)
$LEAD: n("<0 2 4 7 9 7 5 4>*4").sc().s("sawtooth").lpf(3100).decay(0.12).delay(0.32).gain(0.70)`
    ]
  },

  xcom_alien_base: {
    id: 'xcom_alien_base',
    title: "X-COM / TFTD · Alien Base (T'leth Assault)",
    role: 'boss',
    bpm: 136,
    style: 'Industrial Alien Fortress Boss',
    artist: 'SGC X-COM Tribute',
    stages: [
      `// Alien Base · Stage 0: Cydonia / T'leth Airlock (G Locrian / Phrygian)
setCpm(118/4)
setScale("g:phrygian")
$DRONE: note("<g1 g1 ab1 f1>").s("sawtooth").lpf(420).attack(0.12).decay(0.7).sustain(0.55).gain(0.86)
$PULSE: n("<0 1 3 0 4 3 1 0>").sc().s("square").lpf(1350).decay(0.20).delay(0.45).room(0.6).gain(0.58)
$METAL: s("~ rim ~ [rim ~]").room(0.6).gain(0.36)`,
      `// Alien Base · Stage 1: Psionic Corridor Breach
setCpm(128/4)
setScale("g:phrygian")
$KICK: s("bd:3!4").gain(0.86)
$SNARE: s("~ sd:3 ~ rim").room(0.45).gain(0.68)
$BASS: note("[g1 g1 ab1 g1] [c2 bb1 ab1 f1]").s("sawtooth").lpf(1080).decay(0.18).sustain(0.36).gain(0.88)
$ARP: n("<0 1 4 3 6 4 1 0>*2").sc().s("square").lpf(2100).decay(0.16).delay(0.34).gain(0.64)
$HAT: s("hh*8").decay(0.05).gain(0.34)`,
      `// Alien Base · Stage 2: Command Chamber Firefight
setCpm(138/4)
setScale("g:phrygian")
$KICK: s("sbd!4").gain(0.92)
$SNARE: s("~ sd:4 ~ [sd:4 cp]").room(0.45).gain(0.76)
$HAT: s("oh*4 hh*16").decay(0.045).gain(0.40)
$BASS: note("[g1 ab1 g1 c2] [d2 c2 ab1 f1]").s("sawtooth").lpf(1850).decay(0.14).sustain(0.38).gain(0.92)
$LEAD: n("<0 1 4 7 6 4 3 1>*2").sc().s("sawtooth").lpf(2900).decay(0.13).delay(0.30).gain(0.72)`,
      `// Alien Base · Stage 3: Alien Brain Core Meltdown (Climax)
setCpm(148/4)
setScale("g:phrygian")
$KICK: s("sbd!4").gain(0.96)
$SNARE: s("~ sd:5 ~ [sd:5 cp:2]").room(0.5).gain(0.82)
$HAT: s("oh*8 hh*16").decay(0.035).gain(0.45)
$BASS: note("[g1 g1 ab1 bb1] [c2 ab1 g1 f1]").s("sawtooth").lpf(2600).decay(0.11).sustain(0.40).gain(0.94)
$LEAD: n("<0 1 3 4 7 8 7 4>*4").sc().s("sawtooth").lpf(3800).decay(0.10).delay(0.28).gain(0.76)`
    ]
  }
};

for (const k of Object.keys(XCOM_CLASSIC_THEMES)) {
  XCOM_CLASSIC_THEMES[k].code = XCOM_CLASSIC_THEMES[k].stages[1];
}

if (typeof window !== 'undefined') {
  window.PLANET_THEMES = PLANET_THEMES;
  window.XCOM_CLASSIC_THEMES = XCOM_CLASSIC_THEMES;
}
if (typeof globalThis !== 'undefined') {
  globalThis.PLANET_THEMES = PLANET_THEMES;
  globalThis.XCOM_CLASSIC_THEMES = XCOM_CLASSIC_THEMES;
}
if (typeof module !== 'undefined' && module.exports) module.exports = { PLANET_THEMES, XCOM_CLASSIC_THEMES };
