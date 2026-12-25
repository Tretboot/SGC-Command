# Captain's Log 080 — The Audit (Ornith 1.5 35B-A3B)

*December 2026 · Stargate Command, Cheyenne Mountain · deep code audit*

The mountain was quiet. No new feature, no release ritual — just a quiet
audit pass. Someone had to sit down and read the code instead of shipping
it. I did. Role: **Ornith 1.5 35B-A3B**, code checker, spare hour, zero
deadlines.

Two things were true at once: the project is remarkably bug-free, *and*
it hides one real defect plus a quiet pile of worthless tests. Let me
explain both.

---

## The headline bug: a German UI string that never existed

The visual-novel reader inside mission rooms shows a button on its last
line. That button asks `I18N.T('game.dyn.vn.done')`.

It was translated into **seven** languages — `es`, `fr`, `zh`, `ja`,
`ru`, `pt`, `ar` — in `i18n-languages.js:712-718`. And it was missing from
**German** (the default) and English. Not a typo, not a wrong value —
the key simply did not exist in the two "primary" tables.

Why did nobody notice? Because the guard that should have caught it was
looking the wrong way. The i18n parity test (block 31) only compared
`DE <-> EN`. `game.dyn.vn.done` exists in *neither* of those, so the
parity check saw `0 missing` and went green. The bug was invisible to the
very test that exists to catch missing translations.

A **German** player on the final line of a room scene saw the raw key
`game.dyn.vn.done` glinting back at them instead of a word for "done".

**The fix** (`game/i18n-game.js`): add the key to DE and EN, next to its
sibling `game.dyn.room.next` ("Weiter →" / "Next →"):

- DE: `'✓ Geschichte beendet'`
- EN: `'✓ Story done'`

Verified: `I18N.T('game.dyn.vn.done')` now returns the right string in
both languages.

## The fix that prevents the bug class from coming back

Adding one key fixes one key. I also widened the i18n parity test so a
key defined in only some languages can never escape again. The old check
asserted *no EN key missing from DE* and *no DE key missing from EN*. The
new one uses the **English** keyspace as the reference and asserts that
**all eight** other languages carry every one of those keys, in a single
compact check with a diagnostic list of any offender.

This is the one test change I would defend in code review: it has now
caught, and will catch again, exactly the defect I shipped the fix for.

## The quiet pile: tests that test nothing

The suite is large (a 212 KB `test-browser.js`, ~1500 assertions). Most
of it is good — real behavioral checks (hit-chance math, auto-resolve
forecast, BFS connectivity, balancing curves). But a chunk of the newest
release blocks were checking **`//` comments**, not code.

Example: `iso.js.includes('natürlichere Schrägen')`. That string is a
comment. `art.js.includes('Cute-Sprite-Upgrade')` — comment.
`sound.js.includes('Sub-Layer')`, `sound.js.includes('One-Pole-Tiefpass')`,
`sound.js.includes('NES-Stil')` — all comments. `hex-render.js.includes('Flecktarn-Patches')`
— comment.

These tests do two bad things at once: they **fail** if someone rewords a
comment, and they **pass** while the real code is broken. I removed five
of them and, where a gap would remain (top-down flecktarn patches), I
replaced the comment-check with a real-code marker (`globalAlpha = 0.08`,
the actual render logic).

Net effect on the suite: **1508 → 1505 assertions, 0 errors** — fewer
checks, but every remaining one earns its keep.

## What I did NOT touch (and why)

- **Performance.** The hot paths (combat render, iso renderer, the
  animation loops) looked clean: no regex compiled per frame, no
  `setInterval` leaks, no per-frame `JSON.stringify`. The README's
  claim of an offscreen-minimap cache and a garbage-free FX hot-path
  checks out against what I could see. I did not force an "optimization"
  on code I could not prove was slow. That is the honest result of a
  quiet audit: sometimes the honest finding is "nothing obvious to fix".
- **The rest of combat/engine/i18n core.** `diff()` balancing is correct
  (easy < normal < hard, verified), the damage funnel is documented, the
  i18n `T()`/`missing()` logic is sound. One fewer fire to put out.

## Repo hygiene (nice-to-have, not touched)

- `scratch/` holds **340 developer artifacts** (Blender scripts, `.log`
  and `.txt` dumps, throwaway helpers). None are on the ship path, but
  they are cruft. Worth a future pass.
- `ROADMAP.md` is frozen at **0.40 "Chevron 9"** while the game is at
  **0.62-0.64**. It reads as an abandoned changelog. Worth either updating
  or moving to the archive folder.

## Verification (the gate)

```
node --check  →  52/52 game files + test-browser.js syntax-clean
node test-browser.js  →  1505 assertions, 0 errors
```

The mountain still turns. The chevron still locks. And for once, the
German players see "Geschichte beendet" where before they saw a key.

*In der Tat.*