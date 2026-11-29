# Cave run demo plan (working title: **Deepdelve**)

A demo of a run-based cave platformer. Every run is a new set of generated levels. You go down through them with a
melee swing, bombs and ropes, and one death ends the run. It is a game **in the genre**, not a remake of any game in
it. Its creatures, items, characters, areas, names, art and secrets are our own (see section 9).

Status: plan only (2026-11-29). Nothing is built. The owner's questions are in section 10.
Sister plan: `Plans/SANDBOX_DEMO_PLAN.md`. Both games run on the shared 2D tile engine `site/plat/` (sandbox plan,
section 3), which is built once, first.

## 1. What the demo is

One area, **the Rootworks** (overgrown old mine tunnels), of **4 levels**, then a short **boss level**. A good run
takes 8–12 minutes, and a first run usually dies on level 1 or 2.

### Levels
- Each level is a **4 × 4 grid of rooms**. A room is 10 × 8 tiles of 16 px, so a level is 40 × 32 tiles.
- **The generator** (the well-known room-grid method, built from our own templates):
  1. Walk a **solution path** from an entrance in the top row to an exit in the bottom row. At each step the walk
     goes left, right or down.
  2. Each room on the path gets a template with openings that match: left-right, left-right-down, or landing from
     above.
  3. Rooms off the path get side templates.
  4. Each template has a few **chunk slots**, filled at random with small 5 × 3 obstacles. The same template rarely
     looks the same twice.
  5. A check pass confirms that a player without bombs or ropes can walk from the entrance to the exit. A node test
     runs 1,000 seeds through it.
- **Templates:** about 40 written for the demo as strings of characters (tile, ladder, spikes, chest, chance-of-block).
  They live in `deepdelve/js/rooms.js` as data.

### The player
- Run, jump (variable height, coyote time, a jump buffer), **ledge grab** and climb up, climb ladders and ropes,
  crouch, and look up or down to pan the camera.
- **Swing:** a short melee arc in front of you. It breaks pots and hits creatures.
- **Bombs:** start with 4. A bomb has a 3 s fuse and destroys a radius of 2 tiles. It hurts everything, you included.
  The level's border is unbreakable.
- **Ropes:** start with 4. A rope is thrown up and hangs down as far as 7 tiles, and you climb it.
- **Health:** 4 hearts. Falling more than 8 tiles costs a heart. Spikes and lava kill outright.
- **Carry:** pick up a pot, a rock, a creature that is stunned, or an item, and throw it. Thrown things hurt what they
  hit.

### The world
- **Loot:** gold nuggets in the walls (bomb them out), gems, chests, and pots that may hold gold or a creature.
- **Items:** 8 kinds, found in chests or bought:
  - Climbing claws: grip walls.
  - Spring soles: jump higher.
  - A lantern: light radius.
  - A grapple pick: pulls you to a wall.
  - A bomb satchel: +6 bombs.
  - A rope coil: +6 ropes.
  - A sticky glove: bombs stick to walls.
  - A spare heart: +1 max heart.
- **Creatures:** 6 kinds, all ours, each with one simple rule:
  - **Tunnel rat:** walks and turns at walls.
  - **Drip bat:** hangs, then dives at you.
  - **Root snake:** a slow walker that bites from the side.
  - **Pot mimic:** a pot that lunges at you.
  - **Lantern grub:** hurts to touch, and gives light when killed.
  - **Shaft spider:** drops on its thread.
- **Traps:** spike floors, an arrow block that fires on sight, a crumbling ledge, and a rolling stone.
- **The trader:** one level in two has a **trader's alcove** that sells 3 items for gold.
  - The trader is peaceful. **There is no stealing or angry shopkeeper in the demo** (question 4).
- **Level exit:** a door on the bottom row. Between levels a tally card shows gold, kills and time, and a "go down"
  button.
- **Boss level, the Gearmaw:** an old mining drill that has woken up, in an arena with crumbling floors you can bomb.
  It has two phases. Beating it ends the demo with the run summary.
- **Death:** the run ends with a summary: depth reached, gold, kills, what killed you, time. "Again" starts a new seed
  at once.
- **Not in the demo:** more areas, shortcuts that unlock, rescuing characters, a hidden route or secret area, a timer
  that chases you, a daily seed, co-op, and characters to unlock. Each is a question for after the demo, not a
  default.

## 2. How each house rule is met (`Plans/NEW_GAME_RULES.md`)

1. **The Balatro look and button sounds:** the title, the pause screen, the tally cards, the trader and the summary
   use the kit (`.bal-panel`, `.bal-btn`). The HUD (hearts, bombs, ropes, gold) is drawn with `site/ui/canvas.js`. The
   page background is solid (`site_ui_gamebg_test` `PAGES`). It has button sounds and short world sounds, but no
   music.
2. **Controls:** `startInput({ pad: true })`, all three always.

   | Action | Keyboard | Controller (Nintendo layout) | Touch |
   |---|---|---|---|
   | Move, climb, look | arrows / WASD | left stick / d-pad | left thumb pad |
   | Jump | Z (A) | right face button (A) | jump button |
   | Swing (and pick up / throw while held down) | X (B) | B | swing button |
   | Bomb | C (X) | X | 💣 button |
   | Rope | V (Y) | Y | 🪢 button |
   | Run toggle (off by default: walk is the slow precise speed) | Q | L | double-tap direction |
   | Buy, open a door | E | R | tap the prompt |
   | Pause | Enter | Start | ⚙️ |

   - Bomb and rope go **down** when you hold down, as genre players expect.
   - **Touch:** landscape is the main layout, and portrait puts the controls under the view. Both are tested.
   - **Games switcher:** a run in progress sets `mpLeaveGuard`. Leaving mid-run asks first, because the run is kept
     (see saves).
3. **Stars are the currency:**
   - Gold is in-run loot only and goes when the run ends. Stars are **paid once per finished run** (died or won):
     - 1 star per level cleared.
     - 1 star per 1,000 gold banked at a level exit.
     - 25 for beating the Gearmaw.
   - A run pays about 2–10 stars, and a winning run about 35–45. One star pack (100) is roughly 3 wins.
   - An abandoned run pays what was banked at the last exit.
   - The tally card and the summary show the stars, and `window.__deepdelve.wallet` exposes them for tests.
4. **Watch live, replay, clip, bet:** see section 5.

## 3. Engine and determinism

- **Code:**
  - `deepdelve/js/gen.js`: levels from a seed.
  - `deepdelve/js/game.js`: the rules: `step(state, input)`, `view()`, `label()`.
  - `deepdelve/js/things.js`: creatures, items and traps as data plus small behaviour functions.
  - `deepdelve/js/rooms.js`: the templates.
- **The shared engine** (`site/plat/`) gives movement and collision. The cave game adds the ledge grab, ropes and
  carrying in `move.js`, behind flags the sandbox doesn't set.
- **The run seed:** one seed per run. Each level's seed comes from it (`run seed + level`), and each system has its
  own RNG stream (generation, loot, creatures, the trader). A replay therefore reproduces every level, every pot and
  every spawn.
- **Explosions** are tile edits plus impulses on bodies within the radius, in the same tick and in a fixed order (by
  thing id), so they stay deterministic.
- **Resume:** a run in progress is saved at each level start: seed, level, hearts, bombs, ropes, gold, items, stars
  banked.
  - A reload resumes at the start of that level. Mid-level state is not saved; the owner's frame-exact resume rule is
    for run modes that have a snapshot, and this is a question (5).
  - The save key is `dd:<user>` in D1 (signed in) or `localStorage` (a guest). The previous save is kept as
    `dd:<user>:prev`, and a save from a newer format is refused.

## 4. Feel (the part that makes or breaks it)

- **Physics:** the movement numbers in `K` are first guesses, tuned by feel with a debug panel (`?tune=1`). Targets:
  - **Jump:** a full jump clears 2 tiles up and 4 across. A tap is a 1-tile hop.
  - **Ledge grab:** catches any ledge your hands pass within 4 px of, while falling.
  - **Hit-stop:** 3 frames when a swing connects.
  - **Screen shake:** on a bomb, off with reduced motion.
  - **Camera:** looks ahead in the direction you face. Holding up or down for 0.5 s pans 3 tiles.
- **Dark:** levels are lit, but the lantern and grubs matter in the darker side rooms, so light is a reward, not a
  chore.
- **Readability:** every hazard shows its danger before it hits. A spider's thread is visible, an arrow block has a
  face, and a crumbling ledge shakes for 0.4 s.

## 5. Spectating, replays, clips and bets

- **Replays:** seed + the input tape (`site/plat/tape.js`, one byte per tick, run-length coded). A 10-minute run is
  about 10–30 KB.
  - Every run is kept on the device (`DEVICE_LISTS`, the last 20), and the final push carries it.
  - The `?replay=` viewer replays the engine at 1×, 2× or 4×, with a scrubber that rebuilds from the nearest level
    start.
  - Clips use `&t=` and "Copy link to this moment" (`site/clip.js`).
- **Live:** `startPublisher` sends the run seed + level once, then the input tape since the last send, about 4 times a
  second. That stays far under the `publish-*` limit of 120 per 10 s.
  - The viewer at `?spectate=<user>` runs the same engine on the same inputs, a quarter-second behind.
  - A spectator sees exactly the player's screen.
- **Bets:** a market opens at the start of each run.
  - `prog` is the levels cleared. `MARK` is 1, so betting closes when level 1 is cleared.
  - `res` is `win` if the Gearmaw is beaten and `lose` on death. Betting on a run is the natural fit for this genre:
    "will they make it?"

## 6. Stages (one PR each, through the quick gate, auto-merge)

| # | Stage | Done when |
|---|---|---|
| 0 | `site/plat/` (shared; whichever demo is built first does this) | the sandbox plan's stage 0 tests |
| 1 | The level generator + rooms + drawing a level; walk it with run and jump | 1,000-seed reachability test; a test page plays a generated level |
| 2 | Ledge grab, ladders, ropes, bombs (tile destruction), carrying and throwing, fall damage | each move has a node test (the ledge grab window, rope length, bomb radius, the fall height that hurts) |
| 3 | Creatures, traps, loot, chests, pots, health and death, the run summary | each creature's and trap's rule tested; a seeded bot run ends in a death on a known tick |
| 4 | Items, the trader, the 4 levels, tally cards, the Gearmaw, the win | a scripted replay that beats the demo (it becomes the replay test fixture) |
| 5 | House rules: switcher, top bar, all three control schemes, stars, saves and resume, live, replays, clips, bets, registration everywhere | `game_rules_test` passes with no waiver; keyboard-only, pad-only and touch-only play; spectate e2e |
| 6 | Feel pass + phone performance + How to Play + design wiki page + Learn Magepunk section | 60 fps on the phone profile; tuned numbers recorded in `K` with what they were |

## 7. Tests (lane `deepdelve_*` in `select-changed.mjs`)

- `deepdelve_gen_test`: reachability over 1,000 seeds, and that templates' openings match.
- `deepdelve_moves_test`
- `deepdelve_things_test`
- `deepdelve_run_test`: seeded runs, and the stars paid.
- `deepdelve_replay_test`: the fixture replays to the same end state, tick for tick.
- `deepdelve_ui_test` (desktop, portrait and landscape phones)
- `deepdelve_controls_test`: keyboard-only, pad-only and touch-only play.
- `deepdelve_spectate_test`
- `deepdelve_save_test`: resume at the level start; the backup is kept.

## 8. Risks

- **Determinism across browsers:** the physics uses floats. Mitigation: positions are kept in **integer subpixels**
  (1/256 px) and the movement math is integer, so a replay is the same on every machine. That is decided now, before
  stage 0, because it is hard to change later.
- **Touch precision:** ledge grabs and rope climbs on glass are hard. Mitigations: walk by default, run as a toggle,
  generous grab windows, and big buttons. Tuned in stage 5 against the touch play test.
- **Fun of the generator:** 40 templates can feel samey. Chunk slots help. More templates are cheap to add later, and
  the generator test keeps every one fair.

## 9. Staying our own game

The genre is fair game: room-grid levels, a whip-like swing, bombs and ropes, permadeath, a trader. A specific game's
characters, creatures, items, areas, names, art, secrets, its angry-shopkeeper rule, its ghost timer and its exact
room layouts are not. So:

- Every name in the demo is new.
- The 40 templates are written fresh.
- Items are designed for our game, not copied.
- Art is code-drawn in our own palette.

## 10. Questions for the owner

1. **Theme:** an original Magepunk cave (the default here), or Pokémon (a trainer and partner, wild Pokémon as the
   creatures)?
2. **Name:** keep "Deepdelve"?
3. **Which demo first:** whichever is first builds `site/plat/`. I'd start with this one: it's smaller, and it proves
   the physics and replays on short runs.
4. **The trader:** peaceful in the demo (the default)? A steal-and-fight rule is a genre staple but very tied to one
   game, so it's left out unless you want an original take on it.
5. **Resume:** at the level start (the default), or frame-exact mid-level like the other run modes? Frame-exact means
   saving the whole level state about every second.
6. **Stars:** are 2–10 a run and about 40 for a win right?
