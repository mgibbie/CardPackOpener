# site/plat — the core the platformers share

Descent (`Plans/DESCENT_PLAN.md`) and Flatlands (`Plans/FLATLANDS_PLAN.md`) are both tile platformers whose runs can
be replayed, watched live and resumed on the exact frame. That only works if a seed and a list of inputs always give
the same game, on every browser. This folder is the part of that both games use. Each game brings its own controller,
generator, rules and look.

| File | What it is |
|---|---|
| `fixed.js` | whole-number subpixel math: 256 subpixels to the pixel, floored division, `isqrt`, a sine table |
| `rng.js` | seeded random streams, by name (`streams(seed)('level:3')`), integer-only |
| `grid.js` | a tile grid in lazy chunks, with a version per chunk, small JSON snapshots and a hash |
| `tape.js` | button masks, run-length input tapes, and `Run`: keyframe + tape + guard = exact resume |
| `light.js` | flood-fill light over a window of the grid |
| `canvas.js` | `ChunkCache` (tiles drawn once per chunk and kept) and a camera `follow()` |

Test: `node overworld/tests/plat_core_test.mjs` (node only).

## The rules for a game's engine

- State is whole numbers. Positions and speeds are subpixels. No `Math.random`, `Math.sin`, `Math.sqrt` or fractions
  in `step()`: use `rng.js` and `fixed.js`. Drawing code may use anything, because it never changes the state.
- The engine is `{ step(state, mask), snapshot(state) -> JSON, restore(json) -> state }`. `snapshot()` must hold
  everything `step()` reads, including the state of every live random stream.
- One tick is one `step()` with one input mask. The page runs a fixed 60 ticks a second and draws between them.

## Exact resume

```js
const run = new Run(engine, state);     // tape.js
run.tick(mask);                         // every tick
run.keyframe();                         // at a level's start: a new keyframe, an empty tape
store(run.save());                      // about once a second, and on pagehide

const { run, drift } = Run.resume(engine, load());   // the exact tick; open the game paused
```

`resume()` loads the keyframe and replays the tape with no drawing. About every 10 seconds `tick()` keeps a full
snapshot, the guard. On resume the replayed state must equal it. If it does not, `drift` says at which tick (log it:
it is a determinism bug) and the run carries on from the guard's snapshot, so the player still gets their run back.
