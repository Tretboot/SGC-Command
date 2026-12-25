# Captain's Log 083 — Chevron 16

*December 2026 · Stargate Command, Cheyenne Mountain · the sequence, the garrison, and the war marches*

The order came in as one breathless sentence: the gate animation should
come *first*, the base should *move*, there should be more than Jaffa,
and then — *ship it, with words this time*.

Role: **N27, „Chevron 16: Wachwechsel & Kriegsmärsche"**. Four jobs and
a release ritual. All four done, gate still green: **1630/0**.

---

## The sequence was backwards

You dial the gate. You step through. You *arrive*. Then you look at the
map and decide where to go. That is the order the story promises.

The journey missions had it backwards: the travel map ran first, and the
gate animation only played afterwards — as if the team marched across an
alien world before leaving the Solar System.

Now `launchMission` runs the full gate sequence first — dialing,
chevrons, wormhole, landing — and only then hands over to the journey
layer. When the march ends, `journeyBeginMission` re-enters through a
`skipGate` flag, because dialing twice would be silly. The flag is
consumed exactly once and the recon path closes it explicitly, so it
cannot leak into the next mission. Three tests that grew around the old
order were adapted to the new one; they now assert the sequence itself:
gate first, map second, combat last.

## The mountain breathes

Cheyenne Mountain had crew — the named ones, O'Neill and Carter and the
recruits with their dossiers — walking the corridors in a slow carousel.
But a base with only famous people on it is a museum.

So the garrison moved in. Eight more soldiers, unnamed, deterministic,
on their own floors at their own tempos and directions — drawn by the
same `drawBasePeople` the pixel view *and* the 3D cutaway already call.
No new renderer, no per-frame allocation, just `BASE_NPC_POOLS` and the
walk cycle. The roster itself grew too: thirty generated recruits now
(seeds 100–129), forty-five people in total, every one with a name, a
face and an Akte.

## More than Jaffa

For a long time the enemy roster was one faction with three HP tiers.
Now the galaxy pushes back in three new flavours:

- **The Unas** — primal warriors of P3X-888. Seventy hit points, low
  morale, war paint and bone shoulder pads. Their homeworld's patrol
  profile was converted; mission 3-14 *The Wild Ones of P3X-888* is
  their showcase.
- **The Kull** — Anubis' unstoppable heavy infantry. Ninety-five hit
  points, helmet plate, visor glow. Tartarus (3-8) now guards its shield
  generator with three of them, and a new four-stage march plays when
  you meet them.
- **The Replicator Block** — geometric silver, eighty hit points,
  morale one-twenty. The Nemesis swarm (4-10) and the Crystal Vault
  (4-11) field them.

Each one has a pixel face in the art2 style, a combat body with its own
details, morale and shock values — and a face for the roster portraits.

## Learning from Strudel, without taking from it

The Strudel repo moved to Codeberg; its changelog for 2025/26 is a
menu. Three dishes were worth cooking — natively, in our own compiler,
because the AGPL line stays where it is:

- **`trem(rate, depth)`** — a tremolo LFO behind the envelope gain.
  Strudel grew tremolo/pattern modulation; our voices now shimmer too.
- **`euclid(k, n)`** — Euclidean rhythms via a Bresenham-style maximal
  distribution (`_euclidMask`). Three onsets over eight steps land
  exactly three, evenly, forever.
- **`gtk` — the Goa kick.** A long pitch sweep from 210 to 44 Hz with a
  click transient and distortion, learned from Strudel's new `goabd`
  synth (Goa trance kick, December 2026). Fitting, really: the Goa'uld
  get their own trance kick.

Two four-stage showcases were composed with them — *Children of Anubis*
(Kull march, B phrygian, Euclidean war drums, tremolo metal) and *Primal
Rhythms* (Unas rites, E minor, two Euclid layers, bone flute). Mission
hooks route Kull fights to the march and Unas fights to the rites. The
catalog now stands at **21 themes × 4 dynamics = 84 arrangements**, all
compile-verified.

## Shipping it with words

The last releases were terse. This one is not. The branding went from
0.62 „Chevron 15" to **0.67 „Chevron 16: Wachwechsel & Kriegsmärsche"**
in all nine languages — seventy-two replacements through a new reusable
tool (`tools/bump-brand.js`), including two stale footers that had been
sitting at 0.40 since before the Jukebox. The release ships as ZIP +
SHA-256 + tag + a GitHub release with full notes.

## The ledger

- **13 files, +400/−6** in the code commit (`dbeffa6`), docs + release
  artifacts on top.
- **+34 assertions (1596 → 1630/0)**: sequence logic, base NPCs, roster
  size, enemy stats/spawns/patrols, Euclid mask edge cases, trem/euclid
  voice methods, eight stage compiles, music hooks, enemy faces.
- **Gate: 1630/0.** Tag `v0.67`. Released.

The gate chevrons lock out with a seventh symbol. Somewhere under the
mountain, eight unnamed soldiers walk past the barracks, and the Kull
drum starts its Euclidean march.

*Chevron 16 in a sealed container. Log out.*