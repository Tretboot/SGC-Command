'use strict';
// ============================================================================
// SGC COMMAND v0.41 — UNIFIED SOUND ENGINE (game/soundengine.js)
// Lizenz: AGPL-3.0-or-later
//
// HUGE THANKS & CREDITS:
//   ♥ Switch Angel — for pioneering live-coded Strudel techniques (acidenv,
//     rlpf, trancegate, blockArrange, dly, glide, glitch, strum, bend), the
//     community Strudel Prebake, and 4 curated homage tracks incl.
//     "In The Beginning". Without Switch Angel's open creative work, SGC
//     Command's live-coding audio engine would not exist!
//   ♥ Strudel / TidalCycles & Superdough Contributors
//   ♥ Solo Wing 1990 — Amiga Paula 4-Channel ProTracker (.mod) Engine &
//     Multi-Instrumentation Shuffle inspiration
//   ♥ David Arnold & Joel Goldsmith — timeless Stargate musical inspiration
// ============================================================================

const SOUNDENGINE_CREDITS = {
  primaryThanks: 'Switch Angel',
  message: 'Riesiges Dankeschön an Switch Angel für die inspirierende Strudel-Prebake-Bibliothek, Live-Coding-Techniken & 4 kuratierte Tracks (inkl. „In The Beginning“) — sowie an Strudel/TidalCycles & die Solo-Wing-1990 Amiga-MOD-Engine!',
  messageEn: 'Huge thanks to Switch Angel for the inspiring Strudel Prebake library, live-coding techniques & 4 curated tracks (incl. "In The Beginning") — plus Strudel/TidalCycles & the Solo Wing 1990 Amiga MOD engine!',
  license: 'AGPL-3.0-or-later'
};

const SWITCH_ANGEL_PREBAKE = "//TODO: find a better way to do this\nwindow.registerFunc = (name, func) => {\n  //ensures it will work in mondo notation\n  strudelScope[name] = func\n  //ensures it will work in mini notation\n  window[name] = func\n}\n\nwindow.DX = (env=8, fm = 2, harm = 2) => s(\"sine\")\n  .fm(fm).fmenv(env).fmh(harm).fmdecay(.2)\n\n// tb303 style filter envelope control between 0 & 1 values for useful range\nregister('acidenv', (x, pat) => pat.lpf(100)\n  .lpenv(x * 9).lps(.2).lpd(.12).lpq(2)\n)\n\nsetGainCurve(x => Math.pow(x, 2))\n\nwindow.soloedOrbits = []\nwindow.soloOrbit = (...orbits) => {\n  window.soloedOrbits = orbits\n}\nwindow.mutedOrbits = []\nwindow.solo = (...orbits) => {\n  window.soloedOrbits = orbits\n}\nwindow.mute = (...orbits) => {\n  window.mutedOrbits = orbits\n}\nregister('o', (orbit, pat) => {\n  pat = pat.orbit(orbit)\n  if (mutedOrbits.includes(orbit)) {\n    return pat.hush()\n  }\n  if (!soloedOrbits.length || soloedOrbits.includes(orbit)) {\n    return pat\n  }\n  return pat.hush()\n  \n})\n\n//tracker style arrangement\nwindow.track = function(...input) {\n  const patterns = input.shift()\n  let mods = Array.isArray(input.at(-1)) ? input.pop() : undefined\n  if (input.length % 2 !== 0) {\n    throw new Error('Arrange needs a length paramter for each pattern (length, pattern, length, pattern)');\n  }\n  let sects = [];\n  let total = 0;\n  for (let i = 0; i < input.length; i += 2) {\n    let inp = [input.at(i)].flat()\n    let cycles = inp.at(0);\n    let start = inp.at(1) ?? 0\n    \n    total += cycles;\n    \n    let cpat = input.at(i + 1).innerBind((str, pat) => {\n\n      const pats = []\n      str.split(/-+/).forEach((val, index) => {\n        if (val == false ){\n        return\n        }\n        let newPat = patterns.at(index)\n         mods?.forEach(([mod, callback]) => {\n            if (val != mod) {\n              return\n            }\n            newPat = callback(newPat)\n         })\n        \n          pats.push(newPat)\n      })\n      return stack(...pats)\n    });\n   \n    sects.push([cycles, cpat.ribbon(start, cycles).fast(cycles)]);\n  }\n  return stepcat(...sects).slow(total);\n}\n/**\n$: track(\n   [bd,     sd,     hat,    clap,    bass], \n 2, \"--------0------1-------1--------0\",\n 2, \"1-------0------1-------D--------0\",\n 4, \"1-------0------1-------1--------1\",\n  [['D' ,(x) => x.delay(.5)]] //Optional modifiers\n)\n*/\n\n\n/**\n * Quick Arrange\n * Allows to arrange multiple patterns together over multiple cycles.\n * Takes a variable number of arrays with two elements specifying the number of cycles and the pattern to use.\n *\n * @return {Pattern}\n * @example\n * ar(\n *   4, \"<c a f e>(3,8)\",\n *   2, \"<g a>(5,8)\"\n * ).note()\n */\nwindow.ar = function(...input) {\n\n  if (input.length % 2 !== 0) {\n    throw new Error('Arrange needs a length paramter for each pattern (length, pattern, length, pattern)');\n  }\n  let sects = [];\n  let total = 0;\n  for (let i = 0; i < input.length; i += 2) {\n    let inp = [input.at(i)].flat()\n    let cycles = inp.at(0);\n    let start = inp.at(1) ?? 0\n    total += cycles;\n    \n    let pattern = input.at(i + 1);\n    sects.push([cycles, pattern.ribbon(start, cycles).fast(cycles)]);\n  }\n  return stepcat(...sects).slow(total);\n}\n\n\nwindow.p = stack\n\nwindow.blockArrange = function (patArr, modifiers = []) {\n  return stack(\n    ...patArr.map(([pat, maskPat]) => {\n      pat = [pat].flat()\n\n      return maskPat.fmap(m => {\n        return stack(...pat.map(p => {\n\n          if (m == 0) {\n            return\n          }\n          const ms = m.toString()\n          let newPat = p\n\n          if (ms.includes('R')) {\n            newPat = newPat.restart(1)\n          }\n          if (ms.includes('B')) {\n            newPat = newPat.rev().speed(-1)\n          }\n          modifiers.forEach(([mod, callback]) => {\n            if (mod(ms)) {\n              newPat = callback(newPat)\n            }\n          })\n          return newPat\n        }).filter(Boolean))\n      }).innerJoin()\n    }).flat()\n  )\n}\n\n// example:\n// $: blockArrange(\n//     [ \n//       [[bd],       \"<F F F F F F F F F 0>\"],\n//       [[bass],     \"<0 0 F F F S F F F B>\"],\n//       [[hat],      \"<0 F F F F F F F F F>\"],    \n//     ],\n//     //ADD CUSTOM BINDINGS\n//     [[(m) => m.includes('S') , (x) => x.stretch(1)]]\n//   )._scope()\n\n// fill in gaps between events\nregister('fill', function (pat) {\n  return new Pattern(function (state) {\n    const lookbothways = 1;\n    // Expand the query window\n    const haps = pat.query(state.withSpan(span => new TimeSpan(span.begin.sub(lookbothways), span.end.add(lookbothways))));\n    const onsets = haps.map(hap => hap.whole.begin)\n      // sort fractions\n      .sort((a, b) => a.compare(b))\n      // make unique\n      .filter((x, i, arr) => i == (arr.length - 1) || x.ne(arr[i + 1]));\n    const newHaps = [];\n    for (const hap of haps) {\n      // Ingore if the part starts after the original query\n      if (hap.part.begin.gte(state.span.end)) {\n        continue;\n      }\n\n      // Find the next onset, to use as an offset\n      const next = onsets.find(onset => onset.gte(hap.whole.end));\n\n      // If there is no next onset, the query window is not large enough.\n      // We bail out to avoid a crash.\n      if (next === undefined) {\n        continue;\n      }\n\n      // Ignore if the part ended before the original query, and hasn't expanded inside\n      if (next.lte(state.span.begin)) {\n        continue;\n      }\n\n      const whole = new TimeSpan(hap.whole.begin, next);\n      // Constrain part to original query\n      const part = new TimeSpan(hap.part.begin.max(state.span.begin), next.min(state.span.end));\n      newHaps.push(new Hap(whole, part, hap.value, hap.context, hap.stateful));\n    }\n    return newHaps;\n  });\n});\n\nregister('trancegate', (density, seed, length, x) => {\n  density = reify(density).add(.5)\n  return x.struct(rand.mul(density).round().seg(16).rib(seed, length)).fill().clip(.7)\n})\n\n//Better trancegate\nregister('tgate', (amt, cycle,length, pat) => {\n  const cycleSubstitute = new Map([\n    [0, 45],\n    [1, 116],\n    [2, 99],\n    [3, 100],\n    [4, 107],\n    [5, 53],\n    [6, 57],\n    [7, 58],\n    [8, 67],\n    [9, 81],\n    [10, 89],\n    [11, 115],\n    [12, 8],\n    [13, 118],\n    [14, 120],\n    [15, 144],\n    [16, 149],\n    [17, 161],\n    [18, 197],\n    [19, 206],\n    [20, 209],\n    [21, 230],\n    [22, 269],\n    [23, 274],\n    [24, 293],\n    [24, 295],\n    [25, 308],\n    [31, 37],\n    [32, 40],\n    [33, 59],\n    [34, 63],\n    [35, 65],\n    [36, 68],\n    [37, 70],\n    [37, 225],\n  ])\n  cycle = reify(cycle)\n    .withValue(v => {\n      console.info(v)\n    return cycleSubstitute.get(v) ?? v\n  })\n  amt = reify(amt)\n  return pat.seg(16).degradeBy(amt.mul(-1).add(1))\n    .rib(cycle,length).fill().clip(.7)\n})\n\n//increasing the delay increases the feedback as well\nregister('dly', (amt, x) =>{ \n  amt = reify(amt)\n  return  x.delay(amt.mul(.8)).delayfeedback(amt.pow(2)).mask(amt.floor().inv()) \n})\n\nregister('colorparty', (p, pat) => {\n const colors = ['blue', 'yellow', 'violet', 'green', 'orange', 'cyan', 'magenta', 'white']\n   return pat.color(colors.at(Math.floor(p * colors.length)))\n})\n\n// quantize notes to given values: pat.grab(\"e:f#:c\")\nregister('grab', function (scale, pat) {\n  // Supports ':' list syntax in mininotation\n  scale = (Array.isArray(scale) ? scale.flat() : [scale]).flatMap((val) =>\n    typeof val === 'number' ? val : noteToMidi(val) - 48\n  );\n\n  return pat.withHap((hap) => {\n    const isObject = typeof hap.value === 'object';\n    let note = isObject ? hap.value.n : hap.value;\n    if (typeof note === 'number') {\n      note = note;\n    }\n    if (typeof note === 'string') {\n      note = noteToMidi(note);\n    }\n\n    if (isObject) {\n      delete hap.value.n; // remove n so it won't cause trouble\n    }\n    const octave = (note / 12) >> 0;\n    const transpose = octave * 12;\n\n    const goal = note - transpose;\n    note =\n      scale.reduce((prev, curr) => {\n        return Math.abs(curr - goal) < Math.abs(prev - goal) ? curr : prev;\n      }) + transpose;\n\n    return hap.withValue(() => (isObject ? { ...hap.value, note } : note));\n  });\n});\n\nsetDefault('gain', 1)\n\n// multi orbit pan for quad setups etc.\n// ex: s(\"bd!4\").mpan(\"3:4\", slider(0.761))\nregister('mpan', (orbits, amount, pat) => {\n  const index = Math.round(amount * (orbits.length - 1))\n  const orbit = orbits[index]\n  const pamt = (amount * orbits.length) % 1\n  return pat.orbit(orbit).pan(pamt)\n})\n\n// lpf between 0 and 1\nregister('rlpf', (x, pat) => { return pat.lpf(pure(x).mul(12).pow(4)) })\n\n//hpf between 0 and 1\nregister('rhpf', (x, pat) => { return pat.hpf(pure(x).mul(12).pow(4)) })\n\n//@title velocity structure @by Switch Angel\nregister('vstruct', (ipat,pat) => {\n  return ipat.outerBind(vel => {\n    return pat.keepif.out(Math.ceil(vel)).velocity(vel)\n  })\n},false)\n\n// sets my Ableton vocoder CC key to the specified value, probably only useful for me\n\nregister('voc', (key, x) => {\n  let value;\n  switch (key.toLowerCase()) {\n    case 'c': value = 0; break;\n    case 'c#': value = 0.2; break;\n    case 'd': value = 0.25; break;\n    case 'd#': value = 0.3; break;\n    case 'e': value = 0.4; break;\n    case 'f': value = 0.5; break;\n    case 'f#': value = 0.6; break;\n    case 'g': value = 0.7; break;\n    case 'g#': value = 0.75; break;\n    case 'a': value = 0.8; break;\n    case 'a#': value = 0.9; break;\n    case 'b': value = 1; break;\n    default: value = 0; // fallback value if key is not recognized\n  }\n\n  return x.ccn(34).ccv(value).midi('tout');\n});\n\nregister('fmtime', (start,length, pat) => {\n  let modu = time.mod(length).add(start)\n  return pat.fm(modu).fmh(modu)\n})\n\nwindow.irando = (ipat) => reify(ipat).fmap(_irand).outerJoin()\n\nwindow.randm = (division) => irand(division).div(16)\nwindow.pk = function (...args) {\n  const control = args.length > 2 ? args.pop() : 0\n  return pick(args, control)\n}\n\n\nregister('acid', (pat) => {\n  return pat.s('supersaw')\n    .detune(.5)\n    .unison(1)\n    .lpf(100)\n    .lpsustain(0.2).lpd(.2).lpenv(2)\n    .lpq(12)\n})\n\n//stext\n//transform text input into synthesis!\nregister('stxt', (text, pat) => {\n  const RANGE = 'range'\n  const SELECTION = 'selection'\n\n  const params = {\n    lpf: {\n      type: RANGE,\n      val: [100, 3000]\n    },\n    room: {\n      type: RANGE,\n      val: [0, 1]\n    },\n    vib: {\n      type: RANGE,\n      val: [0, 16]\n    },\n    vibmod: {\n      type: RANGE,\n      val: [0, .3]\n    },\n    wt: {\n      type: RANGE,\n      val: [0, 1]\n    },\n    note: {\n      type: RANGE,\n      transform: x => Math.round(x),\n      val: [-12, 8]\n    },\n\n    wtrate: {\n      type: RANGE,\n      val: [0, 3]\n    },\n    wtdepth: {\n      type: RANGE,\n      val: [0, 1]\n    },\n\n    delay: {\n      type: RANGE,\n      val: [0, 1]\n    },\n\n\n    delaytime: {\n      type: RANGE,\n      val: [0, .66]\n    },\n\n\n    delayfeedback: {\n      type: RANGE,\n      val: [0, .6]\n    },\n\n    decay: {\n      type: RANGE,\n      val: [.1, 1]\n    },\n\n    attack: {\n      type: RANGE,\n      val: [0, .1]\n    },\n\n    wtrate: {\n      type: RANGE,\n      val: [0, 5]\n    },\n\n    lpenv: {\n      type: RANGE,\n      val: [0, 8]\n    },\n\n    lpd: {\n      type: RANGE,\n      val: [0, 1]\n    },\n\n    lpa: {\n      type: RANGE,\n      val: [0, .5]\n    },\n\n    detune: {\n      type: RANGE,\n      val: [0, .8]\n    },\n\n\n\n    // penv: {\n    //   type: RANGE,\n    //   transform: x => Math.round(x),\n    //   val: [0, 48]\n    // },\n    // pdec: {\n    //   type: RANGE,\n    //   val: [0, .1]\n    // },\n\n\n    s: {\n      type: SELECTION,\n      val: [\n        'sawtooth',\n        'supersaw',\n        'wt_digital',\n        'wt_digital_bad_day',\n        'wt_digital_basique',\n        'wt_digital_echoes',\n        'sine',\n        'triangle',\n        'pulse'\n      ]\n    }\n  };\n  // Encode the text into a Uint8Array of UTF-8 bytes\n  const encoder = new TextEncoder('utf-8');\n  const utf8Bytes = encoder.encode(text);\n\n  // Convert each byte to a two-digit hexadecimal string and join them\n  const byteArray = Array.from(utf8Bytes)\n\n\n  const byteSize = 255\n  let acc = 0\n  Object.keys(params).forEach((p, i) => {\n    const { type, transform = (x) => x, val } = params[p]\n\n    let byteVal = byteArray[i % byteArray.length];\n    acc += byteVal\n    byteVal = [byteVal + acc] % byteSize\n\n    if (type === SELECTION) {\n\n      pat = pat[p](transform(val[byteVal % val.length]))\n\n\n    } else {\n      const min = val.at(0)\n      const max = val.at(-1)\n      const pTotal = max - min\n      const valAdjusted = ((pTotal / byteSize) * byteVal) + min\n\n      pat = pat[p](transform(valAdjusted))\n\n    }\n  })\n\n  return pat\n})\n\n/* Oldschool timestretching function \n@example\n$: s(\"brk\").sf(2)\n*/\nregister('sf', (cycles,x) => {\n  const segments = 16;\n  cycles = reify(cycles)\n  return x.scrub(saw.seg(cycles.mul(segments)).slow(cycles))\n})\n\n/* swap one value with another\n@example\n s(\"bd bd sd bd\".fast(4).swap(\"bd\", \"<lt bd:3>\").swap(\"sd\", \"hh sd:2\"))\n */\nregister('swap', (find, rep, x) => {\n  return x.withValue(v => {\n    if (v === find) {\n      return rep\n    }\n    return v\n  })\n})\n\n/*\n@example\n$: s(\"piano\").over(\n  n(\"<0 3 2 1 5>*8\"),\n  n(\"<-5 -2 -3 -4 0>*2\")\n).scale(\"g:major:pentatonic\")\n*/\nPattern.prototype.over = function(...inp) {\n  return this.set.out(stack(...inp))\n}\n\nPattern.prototype.overin = function(...inp) {\n  return this.set.in(stack(...inp))\n}\n\nwindow.sb = register('sb', (p, cb, pat) => {\n return pat.sometimesBy(p, cb);\n})\n\n\nwindow.SCALE = 'e:minor'\n\nwindow.setScale = (sc) => {\n  window.SCALE = sc\n}\n\nregister('sc', (pat) => {\n   return pat.scale(window.SCALE)\n})\n\nregister('ifit', (cycles, pat) => {\n  return pat.inside(cycles,fit)\n})\n\n\n//FX\n\nwindow._comb = register('comb', (inp, pat) => {\n  let [delay, feedback = .6] = [inp].flat()\n  delay = reify(delay).div(100)\n  \n  return pat.FX(K(() => {\n    const d = S(delay);\n    const q = S(feedback);\n    return audioin()\n      .add(x => x.delay(d).mul(q))\n      .add(x => x.delay(2 * d).mul(q * q))\n      .add(x => x.delay(3 * d).mul(q * q * q))\n      .add(x => x.delay(4 * d).mul(q * q * q * q))\n      .out();\n  })).fxr(1)\n});\n\n// SOUNDS\n\n\nregisterFunc('noisehat', (seg = 16, modu = tri, speed = 4, min = .05, max = .12) => s('white').seg(seg).dec(modu.fast(4).range(min,max)))\nregisterFunc('zap', (amount = .8, speed = .1,note = 'c3', ) => s(\"sine\").penv(reify(amount).mul(120)).note(note).pdec(speed).dec(speed).o(8))\nwindow.roller = (wt = 0) => s(\"wt_digi\")\n  .wt(wt).wtenv(0).wtdecay(.2).warp(0).warpmode(7).warpenv(.5).warpdec(.1)\n  .dec(.2).lpq(0).dly(.8).room(.7).roomsize(4).diode(\"1\").acidenv(.44)\n\n//THANKS GLOSSING\nwindow.spinor = (alive = 1, dead = 0) => s(\"wt_digital\").lfo({ dr: 0.05 })\n  .wtrate(alive).unison(3).detune(alive).compressor(-20)\n  .fm(dead).fmh(4)\n  .FX(lpf(200).lpe(4).lpa(0.5).lps(1).K(() => {\n    audioin().sub(x => x.bpf(sine(0.13).mul(S(rand)))).out()\n  }).asym(\"0.3\".mul(dead)), diode(0.7), gain(0.3)).fxr(1)\n\n\nwindow.roller2 = (acidenv = .5) => {\n  return s(\"bstab:1:.6,supersaw:1:.6,white:0:.3\").detune(rand)\n    .begin(\"<0 .02>/4\").room(.5).acidenv(acidenv).lpq(0).postgain(1.2).diode([2.5,.6])\n  .sustain(.45).dec(.2)\n}\n\n// GLOSSING FUNCTIONS <3 these are pulled from Glossing's repo: \n// https://codeberg.org/glossing/Strudel_Scripts\n\n\n/* Similar to set.mix but won't write over values that `vals` does not contain.\n  This lets you do things like\n\n  $: s(\"bd\").n(5).room(0.1).rlp(1800).up(`<\n    1 0.5 ~ 0.7:4\n    1 0.5 ~ ~\n    1 0.5 ~ [0.4:4 0.6:4]\n    1 0.5 1:22:sd:1 ~\n  >*8`.as(\"velocity:n:s:room\"))\n\n  to do Elektron-style parameter locks ++ set the rhythm of an element (similar to `struct`)\n  at the same time\n*/\nregister(\n  'up',\n  (vals, pat) =>\n    pat\n      .withValue(\n        (v) => (vNew) =>\n          Object.assign(v, Object.fromEntries(Object.entries(vNew).filter(([_, val]) => val !== undefined))),\n      )\n      .appBoth(vals),\n  false,\n);\n\n/* Plays a sound once (when the REPL is updated) but locked to a provided grid/quantize\n\nSo doing\n\ns(\"downlifter\").oneshot(4)\n\nwill play it, but only at the next 4-divisible cycle (t = 0, 4, 8, etc)\nUseful for locking it into relevant parts of the arrangement\n\n*/\nregister('oneshot', (grid, pat) => {\n  const t = getTime();\n  const qt = Math.ceil(t / grid) * grid;\n  return pat.filterWhen((t) => t >= qt && t < qt + 1);\n});\n\n/* Executes a function when a specific control key matches a specific value. For example\n\n$: s(\"bd hh sd hh\").filtval(\"s\", \"bd\", x => x.duck(2))\n\nTo only have the kicks trigger the sidechain\n\n*/\nregister('filtval', (key, val, func, pat) => {\n  return pat.when(\n    pat.fmap((v) => v[key] === val),\n    func,\n  );\n});\n\n/* Polyphonic non-legato glide\n\nThis also has the nice feature of glide persisting across notes, so if you have a very long glide\nit'll actually slowly drift between those targets rather than starting its glide over on\nevery new note\n\n*/\nregister(\n  'glide',\n  (time, pat) => {\n    let curr = [],\n      prev = [],\n      lastT = null;\n    const query = (state) => {\n      const trig = !!state.controls._cps; // an actual trigger as opposed to lookahead\n      const haps = pat.query(state);\n      const output = [];\n      haps.map((hap) => {\n        const { value, whole } = hap;\n        const t = Number(whole.begin);\n        if (trig && (lastT == null || lastT !== t)) {\n          prev = curr;\n          curr = [];\n          lastT = t;\n        }\n        const glideHaps = time.query(state.setSpan(hap.wholeOrPart()));\n        glideHaps.map((glideHap) => {\n          const part = hap.part.intersection(glideHap.part);\n          if (!part) return;\n          const context = hap.combineContext(glideHap);\n          const glideT = glideHap.value;\n          const freqF = getFrequencyFromValue(value, value.s === 'sbd' ? 29 : 36); // target\n          const freqI = prev.length\n            ? prev.reduce((closest, v) => {\n                const phase = glideT > 0 ? Math.min((t - v.t) / glideT, 1) : 1;\n                const cand = v.freqI + phase * (v.freqF - v.freqI);\n                if (closest == null) return cand;\n                return Math.abs(cand - freqF) < Math.abs(closest - freqF) ? cand : closest;\n              }, null)\n            : freqF;\n          if (trig) {\n            curr.push({ freqI, freqF, t });\n          }\n          let newVal = value;\n          if (Math.abs(freqF - freqI) > 1e-6) {\n            newVal = {\n              ...value,\n              panchor: 0,\n              psustain: 0,\n              pattack: 0,\n              pdecay: glideT,\n              penv: -12 * Math.log2(freqF / freqI),\n            };\n          }\n          output.push(new Hap(whole, part, newVal, context));\n        });\n      });\n      return output;\n    };\n    return new Pattern(query);\n  },\n  false,\n);\n\n/* Try all(x => x.glitch(rand)) to absolutely destroy your patterns :p <3\n\nFun to trigger at the end of bars for weird glitchy fills\n\n*/\nregister('glitch', (amt, pat) => {\n  return pat.fmap((v) => {\n    const keys = Object.keys(v);\n    const numKeys = keys.length;\n    for (let i = 0; i < numKeys; i++) {\n      const k = keys[i];\n      if (['orbit', 'duckorbit'].includes(k)) continue;\n      const rand = 2 * Math.random() - 1;\n      const val = v[k];\n      const isNumber = typeof val === 'number';\n      if (k === 'note' && !isNumber) {\n        const midi = noteToMidi(val);\n        v[k] = Math.round(Math.max(midi * (1 + amt * 0.5 * Math.random()), 24));\n      } else if (isNumber) {\n        v[k] *= 1 + rand * amt;\n      }\n    }\n    return v;\n  });\n});\n\n/* Square ⬜️. Useful for making knobs / sliders feel smoother\n*/\nregister('sq', (pat) => pat.fmap((v) => v * v));\n\n/* Strums chords\n\n$: s(\"gm_slap_bass_2\")\n  .note(\"a1,c2,e3,g4\").clip(0.125).decay(0.2).delay(0.3)\n  .strum(slider(0.0849, 0, 0.1))._pianoroll()\n\n*/\nregister('strum', (amt, pat) => {\n  return pat\n    .collect()\n    .withHaps((haps) => {\n      return flatten(\n        haps.map((hap) => {\n          const collected = hap.value;\n          if (collected.length <= 1) {\n            return group;\n          }\n          const l = collected.length - 1;\n          return collected.map((hap, idx) => {\n            const offset = amt * (2 * idx / l - 1);\n            return hap.withSpan((span) => span.withTime((t) => t + offset));\n          });\n        })\n      );\n    });\n});\n\n/* Moves hits off the grid and adds velocity variation\n\n$: s(\"bd hh sd hh\").humanize(slider(0.0328, 0, 1))\n  .bank(\"tr909\")\n  ._pianoroll()\nmetronome: s(\"hh*8\").n(9).dec(0.3)\n\n*/\nregister('humanize', (amt, pat) => {\n  const amtC = clamp(amt, 0, 1);\n  return pat.withHaps((haps) => {\n    return haps.map((hap) => {\n      const offset = 0.1 * amtC * (2 * Math.random() - 1);\n      return hap.withSpan((span) => span.withTime(t => t + offset));\n    })\n  }).withValue((v) => ({ ...v, velocity: (v.velocity ?? 1) + 0.5 * amtC * (2 * Math.random() - 1) }));\n});\n\n\n/* Pitchbend your sounds! Importantly, the bending (`bends`) pattern can have events\noccurring _between_ events of the main pattern, which distinguishes it from the normal\npitch bend (`penv`).\n\n@example\n$: s(\"supersaw\").detune(0.4).room(0.4).note(\"F1\")\n  .bend(\"<0 2 12@2 24 0 7 36>*16\", \"0 0.3\", \"0.3 0\")\n*/\nconst __semitoneBend = Math.pow(2, 1 / 12);\nPattern.prototype.bend = function (bends = 0, speedUp = 0.05, speedDown = 0.05) {\n  window.__legatoBusID ??= 0;\n  const uuid = window.__legatoBusID++;\n  bends = reify(bends);\n  speedUp = reify(speedUp);\n  speedDown = reify(speedDown);\n  // Create the bending pattern and make it play by tagging it with `p`\n  bends.fmap((b) => (su) => (sd) => ({\n      s: 'one',\n      attack: su,\n      release: sd,\n      bus: uuid,\n      sustain: 1,\n      dry: 0,\n      gain: __semitoneBend ** b - 1,\n      dc: 0,\n    })).appBoth(speedUp).appBoth(speedDown)\n    .p('bend_' + uuid);\n  // Modulate the original pattern\n  return this.bmod({ c: 's', b: uuid, dr: 1 });\n}\n\n";

const SWITCH_ANGEL_TRACKS = {
  "sa_in_the_beginning": {
    "id": "sa_in_the_beginning",
    "file": "25.1.20.IN_THE_BEGINNING.txt",
    "title": "In The Beginning",
    "role": "gate",
    "bpm": 130,
    "style": "DX Bass / Event Horizon",
    "artist": "Switch Angel",
    "code": "\nsamples('github:switchangel/beginningtrance')\n\nfunction blockArrange(patArr, modifiers = []) {\n  return stack(\n    ...patArr.map(([pat, maskPat]) => {\n      pat = [pat].flat()\n\n      return maskPat.fmap(m => {\n        return stack(...pat.map(p => {\n\n          if (m == 0) {\n            return\n          }\n          const ms = m.toString()\n          let newPat = p\n\n          if (ms.includes('R')) {\n            newPat = newPat.restart(1)\n          }\n          if (ms.includes('B')) {\n            newPat = newPat.rev().mul(speed(-1))\n          }\n          modifiers.forEach(([mod, callback]) => {\n            if (mod(ms)) {\n              newPat = callback(newPat)\n            }\n          })\n          return newPat\n        }).filter(Boolean))\n      }).innerJoin()\n    }).flat()\n  )\n}\n\n// @TITLE In the Beginning There was Trance @By Switch Angel\nsetCpm(136/4) \nregister('acidenv', (x, pat) => pat.lpf(100)\n  .lpenv(x * 9).lps(.2).lpd(.12)\n)\nregister('o', (orb, pat) => pat.orbit(orb))\nconst sc = 'g:minor'\n\n\nconst energy = slider(0.527)\n\n\n//   ░██████                     ░██   ░██               ░██              ░███                                     ░██ \n//  ░██   ░██                          ░██               ░██             ░██░██                                    ░██ \n// ░██         ░██    ░██    ░██ ░██░████████  ░███████  ░████████      ░██  ░██  ░████████   ░████████  ░███████  ░██ \n//  ░████████  ░██    ░██    ░██ ░██   ░██    ░██    ░██ ░██    ░██    ░█████████ ░██    ░██ ░██    ░██ ░██    ░██ ░██ \n//         ░██  ░██  ░████  ░██  ░██   ░██    ░██        ░██    ░██    ░██    ░██ ░██    ░██ ░██    ░██ ░█████████ ░██ \n//  ░██   ░██    ░██░██ ░██░██   ░██   ░██    ░██    ░██ ░██    ░██    ░██    ░██ ░██    ░██ ░██   ░███ ░██        ░██ \n//   ░██████      ░███   ░███    ░██    ░████  ░███████  ░██    ░██    ░██    ░██ ░██    ░██  ░█████░██  ░███████  ░██ \n//                                                                                                  ░██                \n//                                                                                            ░███████        \n\nconst lead =  n(\"<0 4 0 9 7>*16\").add(\"<0>*2\").scale(sc).trans(-12)\n.o(3).acidenv(.4).room(.3)\n\nconst lead2 =  n(\"<0 4 0 9 7>*16\").add(\"<0>*2\").scale(sc).trans(-12)\n.o(3).s(\"sawtooth\").acidenv(energy).lpq(0.1).room(.3)\n\nconst lead3 =  n(\"<0 4 0 9 7>*16\").add(\"<7 _ _ 6 5 _ _ 6>*2\").scale(sc).trans(-12)\n.o(3).s('sawtooth').acidenv(energy).lpq(0.1)\n\nconst lead4 =  n(\"<0 4 0 9 7>*16\").add(\"<7 _ _ 6 5 _ _ 6>*2\").scale(sc).trans(-12)\n.o(3).s('sawtooth').acidenv(energy).lpq(0.1)\n  .delay(.3).pan(rand).diode(\"1:.7\")\n  .fm(.5).fmwave('white')\n\n         \n                                                                                                                    \nconst bass =  n(\"<0>*2\").scale(\"g:minor\").trans(-24)\n.detune(rand)\n.seg(16).clip(.9)\n.o(4).s(\"supersaw\").acidenv(energy)\n\nconst bass2 =  n(\"<7 _ _ 6 5 _ < 3 5> < 4 6>>*2\").scale(sc).trans(-24)\n.detune(rand)\n.seg(16).clip(.9)\n.o(4).s(\"supersaw\").acidenv(energy).diode(\"2:.4\")\n\n\nconst riser = s(\"white!4\").att(.3).o(6).gain(.06).hpf(900)\n\nconst clap =  s(\"cp!4\").o(8).gain(.5).diode(\"2:.2\").hpf(800).bank('tr909').room(.8)\n\nconst top = s(\"<- oh:2>*8\").delay(.5).o(5).hpf(400).gain(.6)\n\nconst kick = s(\"sbd!4\").sometimesBy(.01, x => x.ply(\"2\"))\n  .duck(\"3:4:5:6\").dec(.3)\n  .duckdepth(.8).penv(36).pdec(.2)\n  .duckattack(.16)\n\n\n\nconst vox = s(\"ctvox\").o(7).gain(.8).room(.4)\n              .n(\"<0 - - -  - - - 1  - - 2 -  - - 3 -  - 4 - -  - - - -  - - - 6  - - - -  - - 8 -  - - - -  - - - 5  - - - -  - - 9 -  - - - -  - - 10 -  - - - - - - - -  - - - -  - - - 13 - - - -  - - - 17  - - - -  - - - 16  - - - -  - - - 16  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - ->\")\n              \n$B: blockArrange(\n  [ \n    [[vox],      \"<F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F>\"],\n    [[kick],     \"<- - - -  - - - -  - - - -  - - - -  - - - -  F F F F  F F F -  F F F F  F F F -  F F F F  F F F F  F F F F  F F F F  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  F F F F  F F F F  F F F F  F F F -  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  - - - -  - - - -  - - - -  - - - ->\"],\n    [[lead],     \"<- - - -  T T T T  F F F F  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - ->\"],\n    [[lead2],    \"<- - - -  - - - -  - - - -  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  D D D D  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F>\"],\n    [[lead3],    \"<- - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  F F F F  F F F F  F F F F  F F F D  D D D D  D D D D  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - ->\"],     \n    [[lead4],    \"<- - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  - - - -  - - - -  - - - -  - - - -  - - - -  - - - ->\"],     \n    [[bass],     \"<- - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  F F F F  F F F F  - - - -  - - - -  - - - -  - - - ->\"],\n   [[bass2],     \"<- - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  - - - -  - - - -  - - - -  - - - -  - - - -  - - - ->\"],    \n    [[top],      \"<- - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  F F F F  F F F F  F F F F  F F F B  - - - -  - - - -  - - - -  - - - -  F F F F  F F F -  F F F F  F F F F  F F F F  F F F B  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F  F F F F>\"],\n  [[riser],      \"<- - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  F F F F  F F F F  - - - -  - - - -  - - - -  - - - -  - - - -  F F F -  - - - -  - - - -  - - - -  - - - -  F F F F  F F F F  F F F F  F F F F  - - - -  F F F F  - - - -  - - - -  - - - -  - - - ->\"],    \n  [[clap],       \"<- - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  - - - -  F F F F  F F F F  F F F F  F F F F  - - - -  - - - -  - - - -  - - - -  - - - -  - - - ->\"],    \n  ],\n  //ADD CUSTOM BINDINGS\n  [[(m) => m.includes('S') , (x) => x.stretch(1)],\n   [(m) => m.includes('T') , (x) => x.transpose(12)],\n   [(m) => m.includes('D') , (x) => x.delay(.15)]\n  ]\n)\n  //TURN THIS ON TO LOOP FOREVER\n  // .ribbon(116,16)\n  //VOLUME CONTROL\n  .mul(postgain(1))\n"
  },
  "sa_autotomatone": {
    "id": "sa_autotomatone",
    "file": "25.11.12.AUTOTOMATONE.txt",
    "title": "Autotomatone",
    "role": "combat",
    "bpm": 160,
    "style": "Acid Lead / Breakbeat",
    "artist": "Switch Angel",
    "code": "//@title Autotomatone @by Switch Angel\nsetCpm(160/4)\nconst volume = slider(0.812)\nall(x => x.mul(postgain(volume)))\n\n$DRUMS: stack(\n  s(\"bd:1!4\")\n).duck(\"3\")\n\n$LEAD: n(\"<0 <6 6 8 9> 0 2 4>*16\").seg(16).rib(15,2).sub(2)\n  .scale(\"f:minor\").delay(.5).gain(1.3)\n  .s(\"pulse\").pwrate(2).pan(rand)\n\n$CHORDS: n(\"<6 3 7 6>/2\").chord(\"<F-7>/2\").voicing().trans(-12)\n.sound(\"supersaw\")\n\n$HAT: s(\"white!16\").dec(tri.fast(4).range(0.05,.1))\n\n$SNARES: s(\"sd!8\").n(irand(16).seg(8)).hpf(500)\n  .rib(5,.5).bank('mc303')\n  .dec(.2).delay(rand)\n  .delaytime(rand.fast(3))"
  },
  "sa_amen_infinity": {
    "id": "sa_amen_infinity",
    "file": "25.12.18.AMEN_INFINITY.txt",
    "title": "Amen Infinity",
    "role": "combat",
    "bpm": 160,
    "style": "Amen Break Jungle",
    "artist": "Switch Angel",
    "code": "//@title Amen Infinity @By Switch Angel\nsetCpm(170/4)\nsamples('github:switchangel/pad')\n\n$BREAK: s(\"brk/2\").fit().scrub(irand(16).div(16).seg(8))\n  .almostNever(ply(\"2 | 4\"))\n  .room(.3).ir(\"swpad:3\").irbegin(.5)\n  .roomsize(.4)\n\n$BASS: n(\"<5 -1 0@2>\").sub(7)\n  .scale(\"C:minor\").s(\"triangle\")\n  .trancegate(1.3,3,2)\n  .sometimesBy(.2, x => x.trans(\"12\"))\n  .slow(2).penv(24).pdec(.05).clip(.94).dec(2)"
  },
  "sa_extra_slippy": {
    "id": "sa_extra_slippy",
    "file": "25.12.3.extra_slippy.txt",
    "title": "Extra Slippy",
    "role": "combat",
    "bpm": 140,
    "style": "Breakbeat Supersaw",
    "artist": "Switch Angel",
    "code": "//@title Extra Slippy @by Switch Angel\nsetCpm(140/4)\nconst volume = slider(0.9)\nall(x => x.mul(postgain(volume)))\n\n$KICK: s(\"sbd!4\").delay(.4)\n  .duck(\"3:4:5\").duckdepth(.8)\n\n$BREAK: s(\"brk/2\").fit().hpf(0).scrub(\"0!4\").diode(\"2:.5\").delay(.4)\n  .delay(3/8) \n\n$HAT: s(\"white!16\").dec(tri.range(0.05,.1).fast(4)).gain(.5)\n\n$BASS: n(\"-14\").seg(16)\n  .scale(\"e:minor\").o(5).lpenv(4).unison(2).wt(\"<.5 1>/2\").clip(.85).lpd(.1)\n  .s(\"supersaw,wt_digital:3\").rlpf(slider(0.245)).lpq(0).diode(\"2:.7\")\n\n"
  }
};

// ===================== 1. Studio Mastering Chain (Warmth + Glue Limiter) =====================
const SGC_MASTERING = {
  installed: false,
  lowShelf: null,
  highShelf: null,
  compressor: null,
  enhance(ctx, master, analyser) {
    if (this.installed || !ctx || !master || !analyser) return false;
    try {
      const low = ctx.createBiquadFilter();
      low.type = 'lowshelf';
      low.frequency.value = 88;
      low.gain.value = 2.6;

      const high = ctx.createBiquadFilter();
      high.type = 'highshelf';
      high.frequency.value = 7400;
      high.gain.value = 1.6;

      const comp = typeof ctx.createDynamicsCompressor === 'function' ? ctx.createDynamicsCompressor() : null;
      if (comp) {
        comp.threshold.value = -14;
        comp.knee.value = 16;
        comp.ratio.value = 4.0;
        comp.attack.value = 0.006;
        comp.release.value = 0.14;
      }

      try { master.disconnect(analyser); } catch (e) {}
      master.connect(low);
      low.connect(high);

      // v0.43 Stereo Spatial Delay / Warm Room Send Bus (gives lush 90s SC-55 / studio depth!)
      const outNode = comp || high;
      if (comp) high.connect(comp);
      outNode.connect(analyser);
      if (typeof ctx.createDelay === 'function') {
        try {
          const dly = ctx.createDelay(1.0);
          dly.delayTime.value = 0.215;
          const fb = ctx.createGain();
          fb.gain.value = 0.24;
          const damp = ctx.createBiquadFilter();
          damp.type = 'lowpass';
          damp.frequency.value = 2400;
          const wet = ctx.createGain();
          wet.gain.value = 0.16;
          high.connect(dly);
          dly.connect(damp);
          damp.connect(fb);
          fb.connect(dly);
          damp.connect(wet);
          wet.connect(analyser);
          this.spatialDelay = dly;
          this.spatialWet = wet;
        } catch (e) {}
      }
      this.lowShelf = low;
      this.highShelf = high;
      this.compressor = comp;
      this.installed = true;
      return true;
    } catch (e) {
      return false;
    }
  }
};

// ===================== 2. Instrument Shuffle Engine (8 Curated Racks) =====================
const INSTRUMENT_RACKS = {
  orchestral: {
    id: 'orchestral', name: '🎺 Stargate Symphonic', icon: '🎺',
    leadWave: 'sawtooth', bassWave: 'triangle', chordWave: 'sawtooth',
    detuneCents: 7, filterHz: 2300, filterQ: 1.6, attack: 0.025, release: 0.24,
    strudelLead: 'sawtooth', strudelBass: 'triangle', paulaFilterHz: 11000
  },
  synthwave: {
    id: 'synthwave', name: '🌆 1997 Cheyenne Synthwave', icon: '🌆',
    leadWave: 'sawtooth', bassWave: 'sawtooth', chordWave: 'triangle',
    detuneCents: 12, filterHz: 3200, filterQ: 2.2, attack: 0.012, release: 0.18,
    strudelLead: 'supersaw', strudelBass: 'sawtooth', paulaFilterHz: 14000
  },
  amiga_paula: {
    id: 'amiga_paula', name: '🕹 Amiga Paula Tracker', icon: '🕹',
    leadWave: 'square', bassWave: 'triangle', chordWave: 'square',
    detuneCents: 4, filterHz: 4600, filterQ: 1.2, attack: 0.005, release: 0.10,
    strudelLead: 'square', strudelBass: 'triangle', paulaFilterHz: 5200
  },
  tb303_acid: {
    id: 'tb303_acid', name: '🧪 Acid 303 & Goa\'uld', icon: '🧪',
    leadWave: 'sawtooth', bassWave: 'sawtooth', chordWave: 'square',
    detuneCents: 5, filterHz: 1450, filterQ: 7.5, attack: 0.006, release: 0.12,
    strudelLead: 'sawtooth', strudelBass: 'sawtooth', paulaFilterHz: 3600
  },
  asgard_crystal: {
    id: 'asgard_crystal', name: '💠 Asgard Crystalline FM', icon: '💠',
    leadWave: 'sine', bassWave: 'sine', chordWave: 'triangle',
    detuneCents: 9, filterHz: 5400, filterQ: 1.0, attack: 0.018, release: 0.34,
    strudelLead: 'sine', strudelBass: 'sine', paulaFilterHz: 16000
  },
  chiptune_nes: {
    id: 'chiptune_nes', name: '👾 8-Bit Retro Chiptune', icon: '👾',
    leadWave: 'square', bassWave: 'triangle', chordWave: 'square',
    detuneCents: 0, filterHz: 6200, filterQ: 0.8, attack: 0.003, release: 0.06,
    strudelLead: 'square', strudelBass: 'square', paulaFilterHz: 6800
  },
  cyber_metal: {
    id: 'cyber_metal', name: '🎸 Hell March Industrial', icon: '🎸',
    leadWave: 'sawtooth', bassWave: 'square', chordWave: 'sawtooth',
    detuneCents: 16, filterHz: 2600, filterQ: 3.4, attack: 0.004, release: 0.10,
    strudelLead: 'sawtooth', strudelBass: 'square', paulaFilterHz: 7500
  },
  lofi_bunker: {
    id: 'lofi_bunker', name: '📼 Midnight Bunker Lo-Fi', icon: '📼',
    leadWave: 'triangle', bassWave: 'sine', chordWave: 'triangle',
    detuneCents: 6, filterHz: 1350, filterQ: 1.1, attack: 0.022, release: 0.28,
    strudelLead: 'piano', strudelBass: 'sine', paulaFilterHz: 3400
  },
  xcom_sc55: {
    id: 'xcom_sc55', name: '🛸 Roland SC-55 X-COM (1994)', icon: '🛸',
    leadWave: 'sawtooth', bassWave: 'sawtooth', chordWave: 'triangle',
    detuneCents: 9, filterHz: 2150, filterQ: 2.2, attack: 0.014, release: 0.24,
    strudelLead: 'square', strudelBass: 'sawtooth', paulaFilterHz: 5400
  },
  tftd_sonar: {
    id: 'tftd_sonar', name: '🌊 TFTD Abyssal Sonar (1995)', icon: '🌊',
    leadWave: 'sine', bassWave: 'triangle', chordWave: 'sine',
    detuneCents: 11, filterHz: 1550, filterQ: 2.8, attack: 0.032, release: 0.36,
    strudelLead: 'sine', strudelBass: 'triangle', paulaFilterHz: 3800
  }
};

const SGC_SHUFFLE = {
  currentRackId: 'orchestral',
  autoShuffle: true,
  barsPerShuffle: 4,
  shuffleCount: 0,
  _lastShuffleBar: -1,

  getRack() {
    return INSTRUMENT_RACKS[this.currentRackId] || INSTRUMENT_RACKS.orchestral;
  },

  selectRack(rackId, silent) {
    if (!INSTRUMENT_RACKS[rackId]) return this.getRack();
    this.currentRackId = rackId;
    const rack = this.getRack();

    // Sync MOD Paula filter if active
    if (SGC_MOD_PLAYER.filterNode && SGC_MOD_PLAYER.ctx) {
      try {
        SGC_MOD_PLAYER.filterNode.frequency.setTargetAtTime(rack.paulaFilterHz || 5200, SGC_MOD_PLAYER.ctx.currentTime, 0.06);
      } catch (e) {}
    }

    // Sync Strudel active voices seamlessly (re-voices waveforms & filter without restarting)
    if (typeof STRUDEL !== 'undefined' && STRUDEL.playing && Array.isArray(STRUDEL.voices)) {
      STRUDEL.voices.forEach((v, idx) => {
        if (!v || v.kind === 'sound') return;
        v.synth = idx === 0 ? rack.strudelBass : rack.strudelLead;
        v._lpf = Math.min(8000, Math.max(450, rack.filterHz));
      });
    }

    if (!silent && typeof toast === 'function') {
      toast(`🔀 Instrument Shuffle: ${rack.name}`);
    }
    if (typeof updateWinampDisplay === 'function') updateWinampDisplay();
    return rack;
  },

  shuffleNow(silent) {
    const keys = Object.keys(INSTRUMENT_RACKS);
    const others = keys.filter(k => k !== this.currentRackId);
    const next = others[this.shuffleCount % others.length] || keys[0];
    this.shuffleCount++;
    return this.selectRack(next, silent);
  },

  toggleAutoShuffle() {
    this.autoShuffle = !this.autoShuffle;
    if (typeof toast === 'function') {
      toast(this.autoShuffle ? `🔀 Auto-Shuffle AN (alle ${this.barsPerShuffle} Takte)` : '🔀 Auto-Shuffle AUS');
    }
    if (typeof updateWinampDisplay === 'function') updateWinampDisplay();
    return this.autoShuffle;
  },

  onBar(barIndex) {
    if (!this.autoShuffle || barIndex === this._lastShuffleBar) return;
    this._lastShuffleBar = barIndex;
    if (barIndex > 0 && barIndex % Math.max(1, this.barsPerShuffle) === 0) {
      this.shuffleNow(true);
    }
  }
};

// ===================== 3. Real-Time Multi-Timbral Stargate MIDI Player =====================
const SGC_MIDI_PLAYER = {
  playing: false,
  currentKey: null,
  currentTitle: '',
  events: [],
  totalSec: 0,
  bpm: 120,
  cursor: 0,
  startTime: 0,
  timer: null,
  loop: true,

  _buildTimeline(midi) {
    const usPerBeat = (midi.tempos && midi.tempos[0] && midi.tempos[0].usPerBeat) || 500000;
    const secPerTick = (usPerBeat / 1e6) / (midi.division || 480);
    const bpm = Math.round(60000000 / usPerBeat);
    const barSec = (usPerBeat / 1e6) * 4;
    const evs = [];
    (midi.tracks || []).forEach((tr, ti) => {
      (tr.notes || []).forEach(n => {
        evs.push({
          t: n.start * secPerTick,
          dur: Math.max(0.06, Math.min(2.6, n.dur * secPerTick)),
          note: n.note,
          vel: (n.vel || 90) / 127,
          ch: n.ch,
          trackIdx: ti
        });
      });
    });
    evs.sort((a, b) => a.t - b.t);
    const last = evs.length ? (evs[evs.length - 1].t + evs[evs.length - 1].dur) : 4;
    return { evs, totalSec: Math.max(2, last), bpm, barSec: Math.max(0.5, barSec) };
  },

  playLibrary(key) {
    const lib = (typeof SGC_MIDI_LIBRARY !== 'undefined') ? SGC_MIDI_LIBRARY : null;
    const entry = lib && lib[key];
    if (!entry || typeof parseMidi !== 'function') return { ok: false, msg: 'MIDI-Track nicht verfügbar.' };
    const midi = parseMidi(entry.b64);
    return this.playParsed(midi, key, entry.title);
  },

  playParsed(midi, key, title) {
    if (!midi) return { ok: false, msg: 'Ungültige MIDI-Daten.' };
    if (typeof SFX !== 'undefined') SFX.init();
    if (typeof STRUDEL !== 'undefined' && STRUDEL.hush) STRUDEL.hush();
    SGC_MOD_PLAYER.stop();
    this.stop();

    const tl = this._buildTimeline(midi);
    this.events = tl.evs;
    this.totalSec = tl.totalSec;
    this.bpm = tl.bpm;
    this.barSec = tl.barSec;
    this.currentKey = key || 'custom_midi';
    this.currentTitle = title || 'Custom MIDI';
    this.cursor = 0;
    this.playing = true;
    SGC_SHUFFLE._lastShuffleBar = -1;

    const ctx = (typeof SFX !== 'undefined' && SFX.ctx) ? SFX.ctx : null;
    this.startTime = ctx ? (ctx.currentTime + 0.05) : (Date.now() * 0.001);

    if (ctx) {
      if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
      SGC_MASTERING.enhance(ctx, SFX.master, SFX.analyser);
      this.timer = setInterval(() => this._schedule(), 40);
      this._schedule();
    }
    if (typeof updateWinampDisplay === 'function') updateWinampDisplay();
    return { ok: true, title: this.currentTitle, notes: this.events.length, bpm: this.bpm };
  },

  _schedule() {
    if (!this.playing || typeof SFX === 'undefined' || !SFX.ctx || SFX.muted || !SFX.musicEnabled) return;
    const ctx = SFX.ctx;
    const now = ctx.currentTime;
    const lookAhead = 0.14;
    const elapsed = now - this.startTime;

    // Trigger live Instrument Shuffle on bar boundaries!
    const curBar = Math.floor(Math.max(0, elapsed) / (this.barSec || 2.0));
    SGC_SHUFFLE.onBar(curBar);

    while (this.cursor < this.events.length && (this.startTime + this.events[this.cursor].t) < now + lookAhead) {
      const ev = this.events[this.cursor++];
      const when = Math.max(now, this.startTime + ev.t);
      this._triggerVoice(ctx, ev, when);
    }

    if (this.cursor >= this.events.length && elapsed >= this.totalSec) {
      if (this.loop) {
        this.cursor = 0;
        this.startTime = now + 0.08;
        SGC_SHUFFLE.shuffleNow(true);
      } else {
        this.stop();
      }
    }
  },

  _triggerVoice(ctx, ev, when) {
    // Channel 10 (index 9) = Drums
    if (ev.ch === 9) {
      const kind = ev.note <= 36 ? 'bd' : (ev.note === 38 || ev.note === 40) ? 'sd' : (ev.note === 46 ? 'oh' : 'hh');
      if (typeof SFX._playStrudelNoise === 'function') {
        SFX._playStrudelNoise(when, 0.18, ev.vel * 0.24, 3400, kind);
      }
      return;
    }

    const rack = SGC_SHUFFLE.getRack();
    const isBass = ev.note < 52;
    const isHigh = ev.note >= 67;
    const wave = isBass ? rack.bassWave : isHigh ? rack.leadWave : rack.chordWave;
    const freq = 440 * Math.pow(2, (ev.note - 69) / 12);
    const dest = (SFX && SFX.musicGain) ? SFX.musicGain : ctx.destination;

    try {
      const filt = ctx.createBiquadFilter();
      filt.type = 'lowpass';
      const bright = Math.min(10000, rack.filterHz * (0.6 + ev.vel * 0.8));
      filt.frequency.setValueAtTime(bright, when);
      filt.frequency.exponentialRampToValueAtTime(Math.max(220, rack.filterHz * 0.45), when + ev.dur);
      filt.Q.value = rack.filterQ || 1.4;

      const gain = ctx.createGain();
      const peak = Math.min(0.18, ev.vel * (isBass ? 0.14 : 0.095));
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(peak, when + (rack.attack || 0.015));
      gain.gain.exponentialRampToValueAtTime(0.0001, when + ev.dur + (rack.release || 0.15));

      const osc1 = ctx.createOscillator();
      osc1.type = wave;
      osc1.frequency.setValueAtTime(freq, when);
      osc1.connect(filt);
      osc1.start(when);
      osc1.stop(when + ev.dur + (rack.release || 0.15) + 0.04);

      // Warm dual-oscillator unison detune for rich orchestral / synthwave thickness!
      if ((rack.detuneCents || 0) > 0 && !isBass) {
        const osc2 = ctx.createOscillator();
        osc2.type = wave;
        osc2.frequency.setValueAtTime(freq, when);
        osc2.detune.setValueAtTime(rack.detuneCents, when);
        const g2 = ctx.createGain();
        g2.gain.value = 0.6;
        osc2.connect(g2);
        g2.connect(filt);
        osc2.start(when);
        osc2.stop(when + ev.dur + (rack.release || 0.15) + 0.04);
      }

      filt.connect(gain);
      gain.connect(dest);

      if (typeof STRUDEL !== 'undefined' && STRUDEL.onVoiceTrigger) {
        STRUDEL.onVoiceTrigger(isBass ? 'bass' : 'melody', ev.note);
      }
    } catch (e) {}
  },

  stop() {
    this.playing = false;
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
  }
};

// ===================== 4. Amiga ProTracker 4-Ch .MOD Engine (Ported from Solo Wing 1990) =====================
const SGC_MOD_PLAYER = {
  ctx: null,
  node: null,
  filterNode: null,
  gainNode: null,
  currentMod: null,
  currentTitle: '',
  paulaFilterEnabled: true,
  samplePermutation: [0, 1, 2, 3],
  state: {
    playing: false, looping: true,
    curOrder: 0, curRow: 0, curTick: 0, speed: 6, bpm: 125,
    samplesPerTick: 882, tickSampleCounter: 0, jumpOrder: null, breakRow: 0,
    channels: Array.from({ length: 4 }, () => ({
      sample: null, pos: 0, period: 0, volume: 0, targetPeriod: 0, portSpeed: 0, vibPos: 0, vibSpeed: 0, vibDepth: 0
    }))
  },

  // Synthesizes a genuine 4-channel binary ProTracker M.K. .MOD (Stargate Cheyenne Chiptune) in RAM!
  buildStargateChiptuneMod() {
    const numSamples = 4;
    const sampleLens = [128, 128, 256, 256]; // 1: Lead Saw, 2: Pulse Brass, 3: Triangle Bass, 4: Snare/Hat Noise
    const headerBytes = 1084;
    const patBytes = 64 * 4 * 4 * 2; // 2 patterns
    const totalPcm = sampleLens.reduce((a, b) => a + b, 0);
    const buf = new ArrayBuffer(headerBytes + patBytes + totalPcm);
    const u8 = new Uint8Array(buf);
    const dv = new DataView(buf);

    const wStr = (off, s) => { for (let i = 0; i < s.length; i++) u8[off + i] = s.charCodeAt(i); };
    wStr(0, 'SGC CHEYENNE GATE');

    const names = ['STARGATE SAW LEAD', 'CHEVRON PULSE', 'NAQUADAH BASS', 'GATE PERCUSSION'];
    const vols = [52, 46, 58, 42];
    let off = 20;
    for (let i = 0; i < 31; i++) {
      if (i < numSamples) {
        wStr(off, names[i]);
        dv.setUint16(off + 22, sampleLens[i] / 2, false);
        u8[off + 24] = 0;
        u8[off + 25] = vols[i];
        dv.setUint16(off + 26, 0, false);
        dv.setUint16(off + 28, i < 3 ? (sampleLens[i] / 2) : 1, false);
      }
      off += 30;
    }
    u8[950] = 2; // songLength = 2 patterns
    u8[951] = 127;
    u8[952] = 0; u8[953] = 1;
    wStr(1080, 'M.K.');

    // ProTracker Amiga periods (D minor / Stargate heroic motif)
    const P = { D2: 762, F2: 640, G2: 570, A2: 508, Bb2: 480, C3: 428, D3: 381, E3: 339, F3: 320, G3: 285, A3: 254, Bb3: 240, C4: 214, D4: 190 };
    const pat0Lead = [P.D3, 0, 0, P.A3, 0, P.G3, P.F3, 0, P.E3, 0, P.F3, 0, P.D3, 0, 0, 0,
                      P.D3, 0, P.F3, P.A3, 0, P.C4, P.Bb3, 0, P.A3, 0, P.G3, 0, P.A3, 0, 0, 0];
    const pat1Lead = [P.A3, 0, P.C4, P.D4, 0, P.C4, P.A3, 0, P.G3, 0, P.A3, 0, P.F3, 0, 0, 0,
                      P.F3, 0, P.G3, P.A3, 0, P.G3, P.F3, 0, P.E3, 0, P.D3, 0, P.D3, 0, 0, 0];
    const bassSeq = [P.D2, P.D2, P.Bb2, P.C3, P.D2, P.F2, P.G2, P.A2];

    const writeCell = (patIdx, row, ch, smp, per, eff, param) => {
      const o = headerBytes + (patIdx * 64 * 16) + (row * 16) + (ch * 4);
      u8[o] = (smp & 0xF0) | ((per >> 8) & 0x0F);
      u8[o + 1] = per & 0xFF;
      u8[o + 2] = ((smp & 0x0F) << 4) | (eff & 0x0F);
      u8[o + 3] = param & 0xFF;
    };

    for (let pi = 0; pi < 2; pi++) {
      const lead = pi === 0 ? pat0Lead : pat1Lead;
      for (let r = 0; r < 64; r++) {
        const lp = lead[Math.floor(r / 2) % lead.length];
        if (r % 2 === 0 && lp) writeCell(pi, r, 0, 1, lp, 0, 0);
        if (r % 4 === 0) writeCell(pi, r, 1, 2, Math.round((lp || P.A3) * 1.5), 0, 0);
        if (r % 4 === 0) writeCell(pi, r, 2, 3, bassSeq[Math.floor(r / 8) % bassSeq.length], 0, 0);
        if (r % 4 === 2) writeCell(pi, r, 3, 4, 214, 0x0C, 34);
        if (pi === 0 && r === 0) writeCell(pi, r, 3, 0, 0, 0x0F, 6);
      }
    }

    // Fill 8-bit signed PCM waveforms
    let pcmOff = headerBytes + patBytes;
    const i8 = new Int8Array(buf);
    for (let i = 0; i < 128; i++) i8[pcmOff++] = Math.round(((i / 64) - 1) * 110); // Saw
    for (let i = 0; i < 128; i++) i8[pcmOff++] = i < 42 ? 100 : -100; // Pulse 33%
    for (let i = 0; i < 256; i++) i8[pcmOff++] = Math.round(Math.sin((i / 256) * Math.PI * 2) * 115); // Warm Bass Sine
    for (let i = 0; i < 256; i++) i8[pcmOff++] = Math.round((Math.random() * 2 - 1) * (1 - i / 256) * 115); // Noise Snare/Hat
    return buf;
  },

  parseMod(buffer) {
    if (!buffer) return null;
    const ab = buffer instanceof ArrayBuffer ? buffer : (ArrayBuffer.isView(buffer) ? buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) : new Uint8Array(buffer).buffer);
    const view = new DataView(ab), u8 = new Uint8Array(ab);
    if (u8.length < 1084) return null;
    let title = '';
    for (let i = 0; i < 20; i++) if (u8[i] > 31 && u8[i] < 127) title += String.fromCharCode(u8[i]);
    const samples = [];
    let offset = 20;
    for (let i = 0; i < 31; i++) {
      let name = '';
      for (let n = 0; n < 22; n++) if (u8[offset + n] > 31 && u8[offset + n] < 127) name += String.fromCharCode(u8[offset + n]);
      const length = view.getUint16(offset + 22, false) * 2;
      const volume = Math.min(64, u8[offset + 25]);
      const repeatOffset = view.getUint16(offset + 26, false) * 2;
      const repeatLength = view.getUint16(offset + 28, false) * 2;
      samples.push({ name: name.trim(), length, volume, repeatOffset, repeatLength, data: null });
      offset += 30;
    }
    const songLength = u8[offset], restartPos = u8[offset + 1];
    offset += 2;
    const order = []; let maxPat = 0;
    for (let i = 0; i < 128; i++) {
      const p = u8[offset + i]; order.push(p);
      if (i < songLength && p > maxPat) maxPat = p;
    }
    offset += 132;
    const patterns = [];
    for (let p = 0; p <= maxPat; p++) {
      const pat = [];
      for (let r = 0; r < 64; r++) {
        const row = [];
        for (let c = 0; c < 4; c++) {
          const b0 = u8[offset], b1 = u8[offset + 1], b2 = u8[offset + 2], b3 = u8[offset + 3];
          offset += 4;
          row.push({ sample: (b0 & 0xF0) | (b2 >> 4), period: ((b0 & 0x0F) << 8) | b1, effect: b2 & 0x0F, param: b3 });
        }
        pat.push(row);
      }
      patterns.push(pat);
    }
    for (let i = 0; i < 31; i++) {
      const smp = samples[i];
      if (smp.length > 0 && offset < u8.length) {
        const end = Math.min(u8.length, offset + smp.length);
        smp.data = new Int8Array(ab, offset, end - offset);
        offset += smp.length;
      } else {
        smp.data = new Int8Array(0);
      }
    }
    return { title: title.trim() || 'Amiga MOD', samples, songLength, restartPos, order, patterns };
  },

  shuffleSamples() {
    // Rotates active tracker samples across channels for playful tracker remixing!
    this.samplePermutation = [
      this.samplePermutation[1],
      this.samplePermutation[2],
      this.samplePermutation[0],
      this.samplePermutation[3]
    ];
    SGC_SHUFFLE.shuffleNow(false);
    return this.samplePermutation;
  },

  playBuffer(arrayBuffer, title) {
    const mod = this.parseMod(arrayBuffer);
    if (!mod) return { ok: false, msg: 'Ungültige ProTracker .MOD Datei.' };
    if (typeof SFX !== 'undefined') SFX.init();
    if (typeof STRUDEL !== 'undefined' && STRUDEL.hush) STRUDEL.hush();
    SGC_MIDI_PLAYER.stop();
    this.stop();

    this.currentMod = mod;
    this.currentTitle = title || mod.title;
    const s = this.state;
    s.playing = true; s.curOrder = 0; s.curRow = 0; s.curTick = 0; s.speed = 6; s.bpm = 125;
    s.channels.forEach(ch => { ch.sample = null; ch.pos = 0; ch.period = 0; ch.volume = 0; });

    const ctx = (typeof SFX !== 'undefined' && SFX.ctx) ? SFX.ctx : null;
    if (ctx && typeof ctx.createScriptProcessor === 'function') {
      this.ctx = ctx;
      if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
      SGC_MASTERING.enhance(ctx, SFX.master, SFX.analyser);
      s.samplesPerTick = Math.round((ctx.sampleRate || 44100) * 2.5 / 125);
      if (!this.filterNode) {
        this.filterNode = ctx.createBiquadFilter();
        this.filterNode.type = 'lowpass';
        this.filterNode.frequency.value = this.paulaFilterEnabled ? 5200 : 18000;
        this.gainNode = ctx.createGain();
        this.gainNode.gain.value = 0.55;
        this.filterNode.connect(this.gainNode);
        this.gainNode.connect(SFX.musicGain || ctx.destination);
      }
      if (!this.node) {
        this.node = ctx.createScriptProcessor(4096, 0, 2);
        this.node.onaudioprocess = (e) => this._onAudioProcess(e);
        this.node.connect(this.filterNode);
      }
    }
    if (typeof updateWinampDisplay === 'function') updateWinampDisplay();
    return { ok: true, title: this.currentTitle, patterns: mod.patterns.length };
  },

  playBuiltinStargateMod() {
    return this.playBuffer(this.buildStargateChiptuneMod(), 'SGC Cheyenne Gate · Amiga 4-Ch .MOD');
  },

  _onAudioProcess(e) {
    const outL = e.outputBuffer.getChannelData(0), outR = e.outputBuffer.getChannelData(1);
    const s = this.state, mod = this.currentMod;
    if (!s.playing || !mod || (typeof SFX !== 'undefined' && (SFX.muted || !SFX.musicEnabled))) {
      outL.fill(0); outR.fill(0); return;
    }
    const sr = (this.ctx && this.ctx.sampleRate) || 44100;
    for (let i = 0; i < outL.length; i++) {
      if (s.tickSampleCounter <= 0) {
        if (s.curTick === 0) {
          const pat = mod.patterns[mod.order[s.curOrder]];
          if (pat && pat[s.curRow]) {
            const row = pat[s.curRow];
            for (let ch = 0; ch < 4; ch++) {
              const n = row[ch], st = s.channels[ch];
              if (n.sample > 0 && n.sample <= 31) {
                const mappedIdx = (n.sample <= 4 && ch < 3) ? (this.samplePermutation[n.sample - 1] % 3) : (n.sample - 1);
                st.sample = mod.samples[mappedIdx] || mod.samples[n.sample - 1];
                st.volume = st.sample ? st.sample.volume : 48;
              }
              if (n.period > 0) { st.period = n.period; st.pos = 0; }
              if (n.effect === 0x0C) st.volume = Math.min(64, n.param);
              else if (n.effect === 0x0F && n.param > 0) {
                if (n.param < 32) s.speed = n.param;
                else { s.bpm = n.param; s.samplesPerTick = Math.round(sr * 2.5 / s.bpm); }
              }
            }
          }
        }
        s.curTick++;
        if (s.curTick >= Math.max(1, s.speed)) {
          s.curTick = 0; s.curRow++;
          if (s.curRow >= 64) {
            s.curRow = 0; s.curOrder = (s.curOrder + 1) % Math.max(1, mod.songLength);
            SGC_SHUFFLE.onBar(s.curOrder * 4);
          }
        }
        s.tickSampleCounter += Math.max(64, s.samplesPerTick || 882);
      }
      s.tickSampleCounter--;
      let mL = 0, mR = 0;
      for (let ch = 0; ch < 4; ch++) {
        const st = s.channels[ch], smp = st.sample;
        if (!smp || !smp.data || !smp.data.length || st.period <= 0 || st.volume <= 0) continue;
        let ip = Math.floor(st.pos);
        if (ip >= smp.length) {
          if (smp.repeatLength > 2) { st.pos = smp.repeatOffset + ((st.pos - smp.length) % smp.repeatLength); ip = Math.floor(st.pos); }
          else continue;
        }
        if (ip < smp.data.length) {
          const raw = (smp.data[ip] / 128.0) * (st.volume / 64.0) * 0.24;
          mL += raw * ((ch === 0 || ch === 3) ? 0.75 : 0.25);
          mR += raw * ((ch === 1 || ch === 2) ? 0.75 : 0.25);
          st.pos += (3546895.0 / st.period) / sr;
        }
      }
      outL[i] = mL; outR[i] = mR;
    }
  },

  stop() {
    this.state.playing = false;
    this.currentMod = null;
  }
};

// ===================== 5. Unified Local .MID / .MOD File Loader =====================
function loadCustomAudioFile(file) {
  if (!file) return;
  const name = String(file.name || 'custom');
  const reader = new FileReader();
  reader.onload = () => {
    const ab = reader.result;
    if (/\.mod$/i.test(name)) {
      const r = SGC_MOD_PLAYER.playBuffer(ab, name);
      if (typeof toast === 'function') toast(r.ok ? `🕹 Amiga .MOD geladen: ${r.title}` : r.msg);
    } else {
      try {
        const midi = parseMidi(new Uint8Array(ab));
        const r = SGC_MIDI_PLAYER.playParsed(midi, 'upload_' + Date.now(), name);
        if (typeof toast === 'function') toast(r.ok ? `🎹 MIDI geladen: ${r.title} (${r.bpm} BPM)` : r.msg);
      } catch (err) {
        if (typeof toast === 'function') toast('⚠ Datei konnte nicht als .MID/.MOD geladen werden: ' + err.message);
      }
    }
  };
  reader.readAsArrayBuffer(file);
}

if (typeof window !== 'undefined') {
  window.SOUNDENGINE_CREDITS = SOUNDENGINE_CREDITS;
  window.SWITCH_ANGEL_PREBAKE = SWITCH_ANGEL_PREBAKE;
  window.SWITCH_ANGEL_TRACKS = SWITCH_ANGEL_TRACKS;
  window.SGC_MASTERING = SGC_MASTERING;
  window.INSTRUMENT_RACKS = INSTRUMENT_RACKS;
  window.SGC_SHUFFLE = SGC_SHUFFLE;
  window.SGC_MIDI_PLAYER = SGC_MIDI_PLAYER;
  window.SGC_MOD_PLAYER = SGC_MOD_PLAYER;
  window.loadCustomAudioFile = loadCustomAudioFile;
}
if (typeof global !== 'undefined') {
  global.SOUNDENGINE_CREDITS = SOUNDENGINE_CREDITS;
  global.SWITCH_ANGEL_PREBAKE = SWITCH_ANGEL_PREBAKE;
  global.SWITCH_ANGEL_TRACKS = SWITCH_ANGEL_TRACKS;
  global.SGC_MASTERING = SGC_MASTERING;
  global.INSTRUMENT_RACKS = INSTRUMENT_RACKS;
  global.SGC_SHUFFLE = SGC_SHUFFLE;
  global.SGC_MIDI_PLAYER = SGC_MIDI_PLAYER;
  global.SGC_MOD_PLAYER = SGC_MOD_PLAYER;
  global.loadCustomAudioFile = loadCustomAudioFile;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    SOUNDENGINE_CREDITS, SWITCH_ANGEL_PREBAKE, SWITCH_ANGEL_TRACKS,
    SGC_MASTERING, INSTRUMENT_RACKS, SGC_SHUFFLE, SGC_MIDI_PLAYER, SGC_MOD_PLAYER
  };
}
