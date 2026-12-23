/* =====================================================================
   SGC Command · q4-album.js (v0.48) – „LOCAL DREAMS" · ein kleines Qwen4-Album
   5 originale Strudel-Kompositionen, komponiert im lokalen Subagent-
   Workflow (Qwen4-35B-A3B MTP3 + Cline-Kuration) — mit dem bewährten
   Vokabular aus Core-/Planeten-/Hit-Tracks: Mini-Notation, $Voices,
   setScale/​.sc(), Drum-Samples (sbd/sd/hh/oh/cp/rim), acidenv,
   supersaw, trancegate, duck, dly/room/delay.
   Album-Logik: q4_theme ist standard-freigeschaltet (Album-Opener);
   die vier Planeten-Songs schalten sich frei, wenn der jeweilige
   Planet entdeckt wird (MUSIC_PROGRESS.planetMap → explizites Mapping).
   Lizenz: AGPL-3.0-or-later (Originalkompositionen für SGC Command).
   ===================================================================== */
(function(){
  'use strict';
  var Q4_ALBUM = {
    "q4_theme": {
      name: 'Chevron 10 – Qwen4 im Berg (Album-Opener)',
      artist: 'Qwen4 Local Subagent',
      role: 'base',
      bpm: 112,
      style: 'SGC Synth / Album Opener',
      code: `//@title Chevron 10 – Qwen4 im Berg @by Qwen4 Local Subagent
// Album-Opener „Local Dreams": das Tor-Ritual als Musik — Chevron-Arpeggios,
// Subraum-Shimmer und warmer Cheyenne-Berg-Bass (112 BPM, G-Moll-Farbe)
setCpm(112/4)
const volume = slider(0.9)
all(x => x.mul(postgain(volume)))
$KICK: s("sbd ~ ~ ~ sd ~ ~ ~").gain(.82).duck("3:4:5").duckdepth(.6).duckattack(.12)
$HAT: s("hh*4").gain(.2).dly(.15)
$BASS: note("<g1 g1 c2 g1> <bb1 bb1 f2 bb1>*2").s("sawtooth").lpf(520).decay(.22).sustain(.3).gain(.8)
$ARP: note("<[c4 e4 g4] [d4 f4 a4] [e4 g4 bb4] [f4 a4 c5]>*2").s("supersaw").detune(.4).lpf(2800).decay(.09).sustain(0).dly(.28).gain(.4)
$LEAD: note("<g5 ~ e5 ~ c5 ~ d5 ~>").s("triangle").attack(.03).decay(.5).delay(.38).room(.55).gain(.32)
$SHIMMER: s("pink*8").lpf(5200).decay(.05).gain(.11).room(.7)`
    },
    "q4_abydos": {
      name: 'Abydos – Dünen der Sonne',
      artist: 'Qwen4 Local Subagent',
      role: 'planet',
      bpm: 120,
      style: 'Phrygian Desert Groove',
      code: `//@title Abydos – Dünen der Sonne @by Qwen4 Local Subagent
// Wüsten-Groove in D-Phrygisch: Oud-Arpeggios über Dünen-Bass,
// Sandwind-Rauschen und Kasuf-Trommeln (120 BPM) — Entdeckung von Abydos
setCpm(120/4)
setScale("d:phrygian")
const volume = slider(0.9)
all(x => x.mul(postgain(volume)))
$KICK: s("sbd ~ ~ bd:1 ~ ~ sbd ~ ~").gain(.85).duck("3:4:5").duckdepth(.7).duckattack(.12)
$PERC: s("~ rim ~ [hh rim]").lpf(3200).gain(.28)
$BASS: note("<d2 d2 eb2 d2> <c2 c2 bb1 c2>*2").s("sawtooth").lpf(640).decay(.2).sustain(.3).gain(.82)
$OUD: n("<0 1 3 4 3 1>").sc().s("triangle").lpf(1800).decay(.24).delay(.4).room(.5).gain(.56)
$FLUTE: note("<a4 ~ bb4 a4 ~ g4 ~>").s("sine").attack(.06).decay(.5).delay(.45).room(.6).gain(.28)
$WIND: s("pink*4").lpf(820).decay(.2).gain(.13)`
    },
    "q4_chulak": {
      name: 'Chulak – Trommeln der Freien',
      artist: 'Qwen4 Local Subagent',
      role: 'combat',
      bpm: 126,
      style: 'Tribal Jaffa Percussion',
      code: `//@title Chulak – Trommeln der Freien @by Qwen4 Local Subagent
// Tribal-Marsch der Freien Jaffa: Trommelpulse, dunkler Drone und
// Stabwaffen-Glanz (126 BPM) — Entdeckung von Chulak
setCpm(126/4)
const volume = slider(0.9)
all(x => x.mul(postgain(volume)))
$DRUMS: s("sbd ~ ~ sbd ~ rim ~ ~ [sbd sbd] ~ ~ rim ~ ~").gain(.88).duck("3:4:5").duckdepth(.75).duckattack(.1)
$RIM: s("~ ~ hh:1 ~ ~ hh:2 ~ ~").gain(.34).room(.35)
$DRONE: note("<d2 d2>").s("sawtooth").lpf(380).decay(.5).sustain(.5).gain(.58)
$BASS: note("<d2 ~ f2 d2> <eb2 ~ d2 c2>").s("square").lpf(700).decay(.18).sustain(.25).gain(.7)
$STAFF: note("<a4 d5 e5 d5>*2").s("triangle").lpf(3000).decay(.14).dly(.3).room(.45).gain(.38)
$CHANT: s("~ ~ white*2 ~").lpf(1400).decay(.3).gain(.15).room(.6)`
    },
    "q4_cimmeria": {
      name: 'Cimmeria – Stille unter Thors Hammer',
      artist: 'Qwen4 Local Subagent',
      role: 'planet',
      bpm: 84,
      style: 'Ice Ambient / Aurora',
      code: `//@title Cimmeria – Stille unter Thors Hammer @by Qwen4 Local Subagent
// Eis-Ambient: ferne Glocken, breiter Raum, Nordlicht-Schimmer und ein
// gemessener Puls (84 BPM) — Entdeckung von Cimmeria
setCpm(84/4)
const volume = slider(0.85)
all(x => x.mul(postgain(volume)))
$PULSE: s("sbd ~ ~ ~ ~ ~ ~ ~").gain(.4).duck("3:4:5").duckdepth(.4).duckattack(.3)
$BELL: note("<f5 ~ a5 ~ c6 ~ a5 ~>").s("sine").attack(.01).decay(.9).delay(.55).room(.8).gain(.38)
$PAD: note("<[d3 f3 a3] [c3 eb3 g3] [bb2 d3 f3] [a2 c3 eb3]>").s("supersaw").trancegate(2.4,6,2).lpf(1400).room(.85).gain(.28)
$ICE: note("<d4 ~ ~ f4 ~ a4 ~ ~>").s("triangle").lpf(2400).decay(.4).delay(.6).room(.7).gain(.26)
$SPARKLE: s("pink*16").lpf(6500).decay(.03).gain(.09).room(.75)`
    },
    "q4_kheb": {
      name: 'Kheb – Nebel der Aufsteiger',
      artist: 'Qwen4 Local Subagent',
      role: 'map',
      bpm: 72,
      style: 'Mystic Zen / Ascension',
      code: `//@title Kheb – Nebel der Aufsteiger @by Qwen4 Local Subagent
// Zen-Ambient für Oma Desalas Tempel: aufsteigende Quinten, Nebelflächen
// und große Stille (72 BPM) — Entdeckung von Kheb
setCpm(72/4)
const volume = slider(0.85)
all(x => x.mul(postgain(volume)))
$ROOT: note("<c2 ~ ~ ~ g1 ~ ~ ~>").s("sine").attack(.1).decay(.9).sustain(.6).gain(.5)
$PAD: note("<[c4 e4 g4] ~ [d4 f#4 a4] ~ [g4 b4 d5] ~>").s("supersaw").trancegate(3.2,4,3).lpf(1800).room(.9).gain(.28)
$QUINT: note("<c5 ~ g5 ~ e5 ~ b5 ~>").s("sine").attack(.08).decay(.8).delay(.6).room(.85).gain(.32)
$BELL: note("~ ~ ~ ~ a6 ~ ~ ~").s("triangle").decay(.7).room(.9).gain(.16)
$MIST: s("white*8").lpf(900).decay(.25).gain(.07).room(.9)`
    },
  };
  if (typeof STRUDEL_TRACKS !== 'undefined') {
    Object.keys(Q4_ALBUM).forEach(function (k) {
      STRUDEL_TRACKS[k] = Q4_ALBUM[k];
      if (typeof STRUDEL !== 'undefined' && STRUDEL.patterns) STRUDEL.patterns[k] = Q4_ALBUM[k].code;
    });
  }
  if (typeof globalThis !== 'undefined') globalThis.Q4_ALBUM = Q4_ALBUM;
})();