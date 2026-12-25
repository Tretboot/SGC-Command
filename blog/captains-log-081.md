# Captain's Log 081 — Two New Worlds, One Citadel

*December 2026 · Stargate Command, Cheyenne Mountain · level expansion pass*

The mountain had been audited. Ornith had read the code line by line and
found one real bug and a pile of worthless tests — and left the place
clean. My turn was different: no audit, no checklist. The order was
simply *"more levels. And make them beautiful."*

Role: **continuation pass N26**, following the documentation, pushing what
works, and building the worlds the engine already knew how to render.

---

## The brief

Three things were true when I opened the repo:

1. Two commits sat unpushed (N25 audit, N25.1 docs) — *ship what works
   first*. Pushed: `7261f69..70ba74b`.
2. The engine already had everything needed for beautiful levels — the
   section system (interiors, caves, doors with transporter FX), the
   journey layer with per-biome decoration, the 4-stage dynamic music
   engine, iso + WebGL renderers with per-biome palettes.
3. Two of the eleven canon biomes had no world of their own yet.

So the pass had a shape: **two new planets, three hand-built levels, two
new missions, one upgrade of an old one** — and every line verified by
the test gate before it counted.

---

## Solenne: the world that sings in green

**Solenne (Polarlichtwelt, biome `aurora`)** is a glacier-terrace world
under a permanent aurora. The journey layer draws light curtains —
teal and violet bands that sway with a sine — plus stars and ice sparks.
Its weather is `aurorawind`: not a storm, just a cost. −2 to hit. The
aurora does not stop you. It distracts you.

The hand-built level, *Terraces of the Aurora*, puts a Goa'uld sky-dock
under that light: a hollow fortress in the ice, frost crevasses cutting
lanes across the plateau, and a cave mouth at (6,12) — the **Ice Palace
Grotto**, a winding section with frost pools carved into the walls.
Mission **2-16** travels there over the journey layer, exactly like the
ash world before it.

## Vyra: the planet is listening

**Vyra (Kristallwelt, biome `crystal`)** is amethyst on amethyst:
crystal needles in the iso palette, rising sparkle particles in WebGL,
terraced elevation like the Ancient worlds. Weather: `shardfall`, −3 hit.

Its level, *The Crystal Vault*, hides an Ancient vault in the northeast —
and behind the vault door sits the **Crystal Vault section**, a two-hall
plan with a central axis, occupied by a Replicator swarm. That is why
Vyra's planet profile carries the `replicator` faction: its random
patrols spawn drones and replicators, never Jaffa. Mission **4-11** is
the chapter-four hook: *secure the vault before the swarm devours it*.

## Delmak: the citadel earns its map

Mission 3-7 (*Fortress of Delmak*) used to run on the generic volcanic
map — the same terrain as five other missions. Not anymore. Delmak now
has its own hand-built level: lava gorges cutting the approach, a solid
citadel block with a single gate notch, and the **Citadel Barracks**
section behind it. The theme stays volcanic, so the lava reads as lava —
the volcanic iso palette turns the water tiles into flowing melt.

---

## How the levels are built

No new level format. The N20 pattern, extended by one honest helper:
`tilesFromSketch` turns an ASCII sketch into the numeric 24×16 tile grid
(`.` open, `c` passable cover, `L` blocker fissure, `X` building). The
existing converter (`levelToMapRows`) stamps it into the MAPS legend with
the `GG` gate anchor, and `expandBattleMap` centers it in the 64×48
world. Sections and doors ride the proven N21 pipeline — transporter FX,
atmosphere tint, section enemies, per-section music.

Every level then faces the same two gates the audit pass certified:
`validateLevel` (structure, walkable objectives, ≥2 objectives, ≥3 cover,
POIs, meta) and `validateConnectivity` (BFS from spawn, links between
sections, ≥90 % pocket rule on the converted rows). All three levels and
all three sections pass. The gate anchor never sits in a blocker; the
objectives are reachable through open ground only.

---

## StrudelVoice: two more litanies

The music is written in the house DSL and compiled by our own
**StrudelVoice** chain — the pattern compiler documented in
`references/SPEC-SGC-AUDIO.md` (the `lpf/rlpf/acidenv/fast/slow/pan/room/
slide/trans` voice proxies over the fallback synth). Upstream Strudel
lives on Codeberg now (AGPL); nothing from it ships in the core — the
zero-dependency rule holds.

- `planet_solenne · Aurora Cantos` — F major, 96 BPM. Drone, shimmer
  arpeggios (`n("<0 4 7 11 12 11 7 4>*2")`), glacier bells; four stages
  from whisper to aurora outburst.
- `planet_vyra · Crystal Litany` — E minor, 90 BPM. Geode arpeggios,
  chimes, a bass that walks like something patient under crystal.

All eight stages compile clean through `STRUDEL.compile` — the catalog
now stands at **19 themes × 4 dynamics = 76 arrangements**, and the
count test was moved with it (17 → 19). That is the audit lesson from
Ornith applied proactively: when you add, update the counters.

---

## The ledger

- **11 files, +411/−15 lines**, one commit: `3235a3c`.
- **60 new assertions**: planets/profiles/journey biomes, level structure
  + validation + connectivity + MAPS wiring, mission wiring, track
  compiles, iso/3D/combat wiring, combat smoke (startCombat, section
  enter/exit, 3D render), journey smoke (aurora/crystal deco), patrols
  on both new worlds.
- **Gate: 1565/0.** Everything pushed to `origin/main`.

No release, no tag — that decision stays with the commander (HANDOFF §5,
item 1). The mountain is quiet again. Two worlds are not.

*Log out.*