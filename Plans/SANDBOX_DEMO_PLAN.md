# Sandbox demo plan (working title: **Underroot**)

A demo of a 2D dig-and-build sandbox: a side-on world of tiles you mine, build in and fight through, with crafting
stations, ore tiers, day and night, and one boss that ends the demo. It is a game **in the genre**, not a remake of any
game in it. Its world, creatures, items, names, art and progression are our own (see section 9).

Status: plan only (2026-11-29). Nothing is built. The owner's questions are in section 10.

**Owner's answers (2026-11-29):**
- **Theme:** generic fantasy RPG, for both demos.
- **Art:** a fairly abstract aesthetic, shared with the cave demo (`Plans/CAVE_DEMO_PLAN.md` section 4b). Here it means
  terrain as soft merged masses of flat colour, creatures as simple geometric shapes, and light as soft glows over the
  dark.
- **Resume:** the cave demo resumes at the exact moment you left. This demo does the same (section 4).
Sister plan: `Plans/CAVE_DEMO_PLAN.md` (the run-based cave platformer). The two games share one 2D tile engine
(section 3), which is built once, first.

## 1. What the demo is

A generic fantasy RPG setting: you are a wandering adventurer settling a wild frontier valley, with forest above,
old dwarf-cut stone below and something bound in the deep. One seeded world. A player can finish the demo in about 2–3 hours, or reach the boss in about 45 minutes if they
know what to do.

- **The loop:** dig, gather, craft better tools, which reach deeper ore, which makes better gear, which lets you
  summon and beat the boss.
- **The world:** 1,200 × 400 tiles of 16 px. That is about 75 screens wide and 22 deep. There are four layers from
  top to bottom:
  - **Surface:** grass, trees, hills and a pond.
  - **Soil:** dirt and stone, with small caves.
  - **Deep caverns:** big open caves and an underground lake.
  - **Ember floor:** hot rock and magma pools, where the boss altar sits.
- **Tiles:** about 30 kinds, such as dirt, stone, three ores, wood, planks, glass, torch, a door, a platform, sand
  that falls, and magma.
- **Background walls:** a second layer of walls behind the tiles. A wall stops enemies spawning there, and you can see
  it behind a tunnel.
- **Crafting:** about 40 recipes at four stations: by hand, the Workbench, the Kiln and the Forge. A recipe shows only
  when you hold its ingredients, and you craft it from a list.
- **Ore tiers:** copperleaf, then ironbark, then emberite. Each pick tier mines the next ore, and each ore gives a
  sword, a pick and an armour set.
- **Day and night:** a 20-minute cycle. Night brings harder surface creatures.
- **Light:** tiles hold light. Torches, magma and the sky light the world by flood fill, and the dark is really dark.
  This is what makes digging feel like digging.
- **Creatures:** 6 kinds, all ours. Each has a simple behaviour:
  - **Mossback:** a hopper.
  - **Gloom moth:** a flyer that only comes out at night.
  - **Burrower:** digs through soil toward you.
  - **Cave lurker:** waits on the ceiling and drops on you.
  - **Cinder imp:** throws fireballs.
  - **Rattleshell:** walks on the ember floor.
- **The boss:** the Hollow Warden. You craft a summoning item from emberite and use it at the altar. The fight has two
  phases in an arena you can build in before you summon it. Beating it ends the demo and shows the end screen with
  stars and time.
- **Death:** you drop half your loose coins where you died and wake at your bed (or the spawn point). Items stay with
  you. Deaths are counted.
- **Not in the demo:** NPC towns, liquids that flow (water and magma are still pools; the owner can ask for flowing
  liquids later), more than one world per account, multiplayer building, hardmode, and wiring.

## 2. How each house rule is met (`Plans/NEW_GAME_RULES.md`)

1. **The Balatro look and button sounds:**
   - Menus, the inventory, the crafting list, the end screen and the pause screen use the kit (`.bal-panel`,
     `.bal-btn`). The in-game HUD uses `site/ui/canvas.js`. Every button clicks (`sfx.wire`).
   - The world canvas redraws every frame, so the page sets `html body.bal-page { background: var(--bal-bg) }` and
     goes in `site_ui_gamebg_test` `PAGES`.
   - There is no music. Sound effects for the world (dig, place, hit) are short and are switched by the shared 🔊
     switch.
2. **Controls (all three, always):** `startInput({ pad: true })`.

   | Action | Keyboard | Controller (Nintendo layout) | Touch |
   |---|---|---|---|
   | Move | arrows / WASD | left stick / d-pad | left thumb pad |
   | Jump | Z (A) | right face button (A) | jump button |
   | Use the held item (swing, dig, place) | X (B) | B | tap a tile in reach, or the use button |
   | Next item on the hotbar | E | R | swipe the hotbar |
   | Previous item on the hotbar | Q | L | swipe the hotbar |
   | Inventory and crafting | C (X) | X | 🎒 button |
   | Map | V (Y) | Y | 🗺 button |
   | Menu | Enter | Start | ⚙️ |

   - **Aiming the cursor:** on the keyboard and pad it is "smart" by default: it picks the nearest minable tile in the
     direction you hold, or the nearest empty spot for placing. The right stick moves the cursor freely. A mouse
     aims directly. Touch aims where you tap.
   - **Phone layouts:** landscape is the main one. In portrait the world takes the top 60% and the controls the rest.
     Both are tested.
   - **Games switcher:** an unsaved world sets `mpLeaveGuard`. The world saves every 30 s, so this guard is rarely
     up.
3. **Stars are the currency:**
   - The world's coins are in-world loot, not a currency. Stars are paid for milestones, **once per account**, so a
     second world doesn't pay again:

     | Milestone | Stars |
     |---|---|
     | First Workbench | 10 |
     | First ironbark | 20 |
     | Reach the caverns | 20 |
     | Reach the ember floor | 30 |
     | Beat the Warden | 120 |
     | Total | 200 (two packs at `STARS_PER_PACK` = 100) |

   - The HUD shows a star toast on each milestone, and the end screen shows the total. A guest's stars stay on their
     device.
   - Nothing is tradeable in the demo, so `site/values.js` gets no entries.
4. **Watch live, replay, clip, bet:** see section 5.

## 3. The shared 2D engine (built once, used by both demos)

`site/plat/`: a small set of pure modules. Neither demo has its own physics.

| Module | Job |
|---|---|
| `grid.js` | the tile map as typed arrays (fg tile, bg wall, light, damage), chunked 32×32 for drawing and saving; `get/set`, `solidAt`, ray march |
| `body.js` | AABB vs grid movement, swept per axis, fixed step 1/60 s; ground, walls, ceiling, one-way platforms, ladders/ropes, slopes off in v1 |
| `move.js` | the player controller: run accel/friction, variable jump (jump cut), coyote time, jump buffer, ledge grab (cave demo), fall damage hook |
| `rng.js` | seeded RNG (the same one the engines already use: a 32-bit mulberry / splitmix, named streams so world-gen and combat don't share draws) |
| `tape.js` | input recording: one byte per tick of held buttons + cursor deltas, run-length coded; `play(tape)` replays a run exactly |
| `light.js` | flood-fill light, per chunk, recomputed only around a change |
| `draw.js` | canvas renderer: visible chunks cached to offscreen canvases, integer scaling to a 480×270 view, camera with lookahead and a deadzone, screen shake (off with reduced motion) |
| `sprites.js` | the shared abstract look (cave plan, section 4b): things built from flat rounded shapes with squash-and-stretch, tiles merged into soft masses, soft radial glows; code only, so no outside art is needed |

The controller follows `micasurvivor/m3d/sim.js`: `step(state, input, dt)` is pure, with no DOM and no clock, so node
tests, replays and spectating all run the same code. Physics numbers are first guesses in one `K` table, tuned by feel
on a phone. Positions and speeds are **integer subpixels** (1/256 px) with integer math, so a replay is the same on
every browser (cave plan, section 8). This is decided before stage 0.

## 4. Engine, saves and determinism

- **Code:** `underroot/js/world.js` (generation), `underroot/js/game.js` (the rules: `step`, `view()`, `label()`),
  `underroot/js/craft.js` (recipes as data), `underroot/js/mobs.js` (creatures).
- **World generation** is pure from a seed, in layers:
  1. Height map by 1D noise.
  2. Soil and stone bands.
  3. Caves by 2D noise plus random-walk worms.
  4. Ore veins by depth.
  5. Trees.
  6. The ember floor and the altar.
  7. A check pass: the altar can be reached, and the spawn point is on grass.

  A node test generates 200 seeds and checks each one.
- **Save** = seed + the changed tiles (a diff by chunk, RLE) + the player (inventory, position, health, milestones).
  A changed world is about 20–80 KB.
  - A signed-in player's save goes to D1 as `ur:<user>` through `server/mp.mjs`. A guest's save stays in
    `localStorage`.
  - It saves every 30 s and on leaving. In between, the input tape since the last save is stored locally about every
    second.
  - **Resume is exact:** on reload, the game loads the last save, fast-forwards the tape, and opens paused on the
    exact frame you left, as the cave demo does. Its 10 s snapshot check guards against drift in the same way.
  - It keeps the previous save as `ur:<user>:prev`. A save from a newer format is
    refused, never overwritten.
  - Any later change to the save format ships with a migration that backs up first and can be rolled back (the
    owner's rule).
- **Mobs** spawn from the world's RNG stream, keyed by tick, so a replay sees the same spawns.

## 5. Spectating, replays, clips and bets

- **Live:** `startPublisher` sends a **keyframe** (the player, the mobs near them, and the tiles changed since the last
  keyframe) every 2 s, plus the input tape since then, about 4 times a second. That stays far under the
  `publish-*` limit of 120 per 10 s.
  - The viewer loads the world from the seed and the diff, then runs the same `step` on the inputs, so it moves
    smoothly at 60 fps.
  - A spectator sees what the player sees: the same light and the same fog of the map.
- **Replays:** a session's replay is its starting save + its input tape. It is capped at the last 30 minutes of play,
  about 50–150 KB.
  - The replay is kept on the device (`DEVICE_LISTS`). The final push when the Warden dies carries the boss-fight
    replay.
  - The viewer is `?replay=`. It has a scrubber and reads `&t=` for clips (`site/clip.js`).
- **Bets:** a market opens when the player **summons the Warden**.
  - `prog` is the Warden's lost health in tenths. Betting closes at `MARK` (underroot: 2).
  - `res` is `win` if the Warden dies and `lose` if the player dies during the fight. Before a summon there is no
    market, since an open world has no outcome to bet on.

## 6. Stages (one PR each, each through the quick gate, auto-merge)

| # | Stage | Done when |
|---|---|---|
| 0 | `site/plat/` grid, body, move, rng, tape, draw (shared with the cave demo) | node tests: collisions on every side, one-way platforms, jump heights match `K`, tape round-trip; a test page with a box to run around in |
| 1 | World generation + light + mining and placing + the hotbar | 200-seed test passes; dig to the ember floor in a test world; light falls off in a tunnel |
| 2 | Inventory, crafting, stations, ore tiers, tools and armour | every recipe reachable from the starting world (a graph test); a bot crafts up to emberite gear |
| 3 | Creatures, health, death and respawn, day and night | each mob's behaviour has a test; death drops coins; night spawns differ |
| 4 | The Warden and the end screen | a bot with emberite gear wins and a bot without loses (both seeded); stars paid once |
| 5 | Saves (D1 + guest), resume after a reload | save round-trip test; a reload lands in the same place with the same world |
| 6 | House rules: switcher, top bar, controls on all three, stars, live, replays, clips, bets, registration everywhere | `game_rules_test` passes with no waiver; keyboard-only, pad-only and touch-only play tests; spectate e2e |
| 7 | Polish + wiki + Learn Magepunk sections | phone perf at 60 fps (`tools/perf-snap.cjs`); How to Play; a design wiki page built from the engine's data |

## 7. Tests (lanes in `select-changed.mjs`: `underroot_*`, plus `plat_*` for the shared engine)

- `plat_engine_test`: physics and the tape.
- `underroot_world_test`: generation.
- `underroot_craft_test`: the recipe graph.
- `underroot_mobs_test`
- `underroot_boss_test`
- `underroot_save_test`
- `underroot_ui_test` (puppeteer, desktop and portrait/landscape phones)
- `underroot_controls_test`: keyboard-only, pad-only and touch-only play.
- `underroot_spectate_test`
- `underroot_replay_test`

## 8. Risks

- **Phone performance:** 1,200 × 400 tiles with light. Mitigations: drawing by cached chunk, light recomputed only near
  a change, and a cap on live mobs. It is measured in stage 1, not hoped for.
- **Touch platforming is hard:** a big jump button and smart cursor by default; tuned in stage 6 with the
  portrait/landscape tests.
- **Save size:** a heavily dug world grows its diff. If it passes about 500 KB, the save stores whole chunks instead of
  a diff for the chunks that changed most.

## 9. Staying our own game

The genre is fair game: mining, crafting, ore tiers, a summoned boss, day and night. A specific game's names, items,
creatures, biomes, bosses, art, music and exact numbers are not. So:

- Every name in the demo is new.
- The crafting tree is designed from our own ore tiers, not copied.
- Art is our own abstract, code-drawn style.
- No HUD, inventory grid or crafting menu is drawn after another game's.

## 10. Questions for the owner

1. ~~Theme~~ Answered: generic fantasy RPG, with abstract art.
2. **Name:** keep "Underroot"?
3. **Saves:** one world per account, kept on the server (the default), or device-only for the demo?
4. **Stars:** is 200 total, once per account, right?
5. **Flowing water and magma:** leave them out of the demo (the default), or add them as stage 3b?
