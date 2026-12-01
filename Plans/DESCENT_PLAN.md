# Descent — plan (round 2)

A run-based cave platformer in a generic fantasy RPG world. Each run is new levels, everything in them is physical
and interacts with everything else, and one death ends the run. You get better by **knowing more**, not by carrying
power from run to run. It is a game **in the genre** of procedural cave platformers. Its creatures, characters, items,
areas, names, secrets and art are our own (section 15).

Status (2026-11-30): stages 0 to 10 are built and live at /descent/ (co-op: section 18). Stage 6 keeps three winning
replays as test fixtures: the first slice, the whole game, and the secret route to the Hidden Archive (the Cisterns' way;
`node tools/descent_solve.mjs --secret` finds such a run). There is no kept run by the Forge's way.
Round 1 was the "Deepdelve" demo plan. Round 2 (owner, 2026-11-29) renamed it, and pushed it **further from
Flatlands** (`Plans/FLATLANDS_PLAN.md`, whose section 0 compares the two) and **closer to the pillars of its genre**.

Already decided by the owner:
- **Theme:** generic fantasy RPG.
- **Art:** fairly abstract.
- **Resume:** at the exact moment you left.

## 1. Pillars (what the genre is about, and what the demo must deliver)

1. **Everything interacts:**
   - Fire spreads.
   - Water carries and drowns, and magma burns.
   - Thrown things hurt.
   - Creatures hurt each other.
   - Explosions move everything.
   - You can be stunned and knocked around like anything else.

   The best stories come from chains no one planned.
2. **Precise, honest controls:** every death is your fault and you can see why.
3. **Permadeath, with knowledge as progression:** a skilled player can win from a fresh start. Unlocks widen choice;
   they never add power.
4. **Risk and greed:** gold is score. Every shortcut, theft, offering and side room is a bet with your life.
5. **Secrets:** a hidden route through the run that most players never find. Finding it is the long game.
6. **Variety from systems:** generated levels from hand-made rooms, plus random level features, so no two runs are
   the same.

## 2. The run

```
            Camp (hub)
               │
      Area 1: the Rootworks (4 levels)
          ┌────┴────┐
 Area 2a: Drowned    Area 2b: the Ember
 Cisterns (3)        Forge (3)
          └────┬────┘
      Area 3: the Vaults (3 levels)
               │
     the Gearmaw (boss level) ── win
               ┊
     (secret route: the Hidden Archive, section 8)
```

- **A full run:** 10 levels + the boss. A winning run takes 15–25 minutes, and most runs end well before.
- **The branch:** after area 1, the exit lets you pick which way to go. Each branch has its own creatures, hazards
  and a signature system:

  | Area | Signature system | Hazards |
  |---|---|---|
  | **Rootworks** | the basics, plus a back layer | spikes, arrow traps, crumbling ledges |
  | **Drowned Cisterns** | **water**: swimming, a breath meter, currents, rising floods | eels, things that drag you under |
  | **Ember Forge** | **fire and magma**: spreading fire, magma that flows when you dig under it, forge machinery | flame vents, a press that crushes |
  | **The Vaults** | **locks and treasure**: key-and-vault puzzles, guardian statues, trapped gold | rolling stones, falling blocks, animated armour |

- **Level shape:** levels are **grids of rooms**, and the grid size varies by area (4×4, 4×5, or 5×3 for wide levels).
  Generation:
  1. Walk a solution path.
  2. Fill rooms from templates.
  3. Fill obstacle chunks into slots.
  4. Run a reachability check.

  A node test covers 1,000 seeds per area. There are about 40 templates per area, all new.
- **The back layer:** every level has 1–3 **layer doors** to a smaller space behind it, such as a cramped tunnel, a
  hidden vault, a merchant's den or a creature nest.
  - Things in one layer can't touch the other, but explosions and sound carry through faintly.
  - The engine holds two grids per level, and each thing records which layer it is in.
- **Level features:** each level may roll one: **dark** (only your light), **flooded**, **infested** (twice the
  creatures), **a merchant's caravan**, or **the guild's vault** (section 5).
  - The level's title card names its feature, so the player knows what they're walking into.

## 3. The player

- **Moves:** run, variable jump with a short coyote time, ledge grab and climb up, hang and drop, crawl through
  1-tile gaps, climb ladders, vines and ropes, swim (in the Cisterns), and look up and down.
- **Attacks:**
  - **Stomp:** landing on most creatures hurts them, and you bounce off.
  - **Swing:** a short sword arc in front of you.
  - **Throw:** anything you carry.
- **Stun:** big hits, long falls and explosions knock you flat for about 1.2 s. While flat you can be hit again and
  thrown around. Creatures get stunned the same way. This is what makes chains of events dangerous.
- **Health:** 4 hearts.
  - Poison drains a heart every 12 s until cured.
  - A **curse** halves gold pickups until lifted at a shrine.
  - Falling more than 8 tiles hurts and stuns.
  - Spikes, crushing and deep magma kill outright.
- **Bombs and ropes:** start with 4 of each.
  - Bombs destroy terrain, push everything, set fire to things that burn, and hurt everyone.
  - Ropes hang 7 tiles from where they catch.
- **Carry:** pots, rocks, skulls, creatures (stunned or dead), keys, idols, companions and items. Everything carried
  can be thrown, and everything thrown has weight.

## 4. Everything interacts (the systems)

- **Every thing** (the player, creatures, items, rocks, pots) is one kind of object with:
  - Mass, health, and stun.
  - Whether it burns and whether it floats.
  - Whether it is wet.
  - Its layer.

  One set of rules moves them all.
- **Fire:**
  - It spreads on grass, wood, rope, webs and anything that burns.
  - Being wet puts it out, and water kills it.
  - A burning creature panics and spreads it further.
- **Liquids** are **particles**, not tiles. Water and magma are many small drops that splash, pour down shafts and pool.
  - Water makes things wet, carries light things, slows falls, and drowns you if you run out of breath.
  - Magma burns. Magma meeting water turns to stone in place.
  - Liquids move by a cheap particle method with an integer grid hash, capped per level. Determinism uses the same
    integer math as everything else.
- **Creatures react to each other and to the world:**
  - A frightened creature flees fire.
  - A hunter eats a smaller creature.
  - A thrown creature hurts the one it hits.
  - Guards hear explosions.
- **Explosions:** destroy tiles in a radius (the level border can't be broken), push every object outward by mass, and
  trigger other bombs and traps.

## 5. Risk, greed and the guild

- **Gold is the score.** It's in the walls (bomb it out), in pots and chests, and on creatures. Gems are worth more.
  The run's final gold is its score.
- **The Tollkeepers' Guild** runs the merchant stalls. A stall shows items with prices, and you pay by carrying an item
  to the counter.
  - **Robbery:** walk out with an unpaid item, or harm a tollkeeper, and **every guild member is hostile for the rest
    of the run**. A guild enforcer waits at later level exits.
  - Stealing is a real, tempting choice: a rich haul now in exchange for danger the rest of the run.
  - Some levels have the **guild's vault**: a locked room of treasure, guarded.
- **Shrines:** old altars to forgotten gods.
  - **Offering:** offer a dead creature for favour. Enough favour gives a boon: an item, a heart, or a curse lifted.
  - **A bigger offering:** offer a living captive (a companion; section 6) for a great boon and a **heavy curse**. The
    game asks once to confirm.
- **Keys and lockboxes:** some levels have a key and a lockbox far apart. You carry the key there without dropping it
  into magma, past the creatures, to open it.
- **Time pressure:** after 3:00 on a level, **the Hollowing** starts.
  - At 2:30 a warning rumble plays and the screen edges darken.
  - Then a slow drifting shade enters from the level's edge. It moves through walls toward you and kills on touch.
  - It keeps you moving, so no one can farm a level forever.
  - It is our own design: an abstract dark mass that grows, not a ghost.

## 6. Companions, mounts and characters

- **Lost companions:** most levels hide one lost creature: a cave hound, a lamp owl or a burrow cat.
  - Carry it (or lead it) to the exit for **+1 heart**.
  - It can be hurt, thrown, offered at a shrine, or simply left behind.
- **Mounts:** the Rootworks has the **cave strider**, a long-legged ridable beetle. It jumps high and kicks, it takes
  the first hit for you, and you can bail off. One mount in the demo.
- **Playable characters:** 4 in the demo. They play identically: different looks, same moves, as fairness demands.
  - You start with one.
  - You unlock another by finding them **sealed in a crypt** in a level, then reaching the exit with them.
  - Unlocked characters wait at camp.

## 7. Camp, the Codex and shortcuts

- **Camp** is the hub between runs. From it you can:
  - Pick a character.
  - Practise on a **training course** (movement and every interaction, in a safe level).
  - Read the Codex.
  - Take a shortcut, if unlocked.
- **The Codex:** a journal that fills in as you meet things: every creature, item, trap, place, person and secret. It
  shows how each thing behaves once you've seen it, and how many you've found out of the total. It is the visible
  shape of "knowledge as progression".
- **Shortcuts:** a digger at camp asks for gold (across runs) and an item from deep in the run to open a tunnel to
  areas 2 and 3.
  - A shortcut run starts there with a fixed starting kit.
  - It pays **half stars**, and its score goes on a separate board, so a full run stays the real challenge.

## 8. The secret route

A chain of hidden steps across the run. Each step is a strange object or an odd room, and nothing in the game explains
it. Finding it is the long game.

1. **Area 1:** a cracked idol hidden in a back-layer room.
2. **Area 2:**
   - **Cisterns:** wash the idol in a sacred pool.
   - **Forge:** temper it in the great anvil's fire.
   - Either branch works, and each has its own step.
3. **Area 3:** bring the restored idol to a sealed door in the Vaults. It opens on **the Hidden Archive**, a secret
   level with its own rules, its own creature and a unique reward.

The Codex marks each step only once you've done it. The steps are designed to be deducible, not luck.

## 9. Feel and physics (Descent's own controller)

- **Snappy and weighty:**
  - High acceleration and quick stops.
  - A heavy fall and a short coyote time (5 frames).
  - Ledge grab within 4 px.
  - A full jump clears 2 tiles up and 4 across; a tap is a 1-tile hop.
  - Movement doesn't grow over the run except through found items, such as climbing claws or spring soles.
- **Readability:** every hazard shows its danger before it strikes.
  - A spider's thread is visible.
  - An arrow trap has a face.
  - A crumbling ledge shakes for 0.4 s.
  - The guild enforcer is shown at a level exit before you step out.
- **Juice:** 3 frames of hit-stop on a hit, screen shake on explosions (off with reduced motion), and a death recap of
  what killed you, and how (for example "stunned by a rock thrown by a cave rat, then fell on spikes").
- **Positions are integer subpixels** (1/256 px) with integer math, so replays, spectating and resume are exact on
  every browser. Decided before stage 0.

## 10. Controls (house rule: keyboard, controller and touch, always)

There is no cursor. This is a pad-first game.

| Action | Keyboard | Controller (Nintendo layout) | Touch |
|---|---|---|---|
| Move, climb, look, crawl | arrows / WASD | left stick / d-pad | left thumb pad |
| Jump | Z (A) | A (right face button) | jump button |
| Swing / pick up / throw | X (B) | B | swing button |
| Bomb (held down: drop it at your feet) | C (X) | X | 💣 |
| Rope (held down: throw it down) | V (Y) | Y | 🪢 |
| Run toggle (walk is the precise speed) | Q | L | double-tap direction |
| Door / buy / mount | E | R | tap the prompt |
| Pause | Enter | Start | ⚙️ |

- **Phones:** landscape is the main layout; portrait puts the controls under the view. Both are tested.
- **Games switcher:** a run sets `mpLeaveGuard`. Since resume is exact, leaving costs nothing but still asks.

## 11. Look: sharp, dark, close (Descent's half of the abstract style)

- **Shapes:** angular, sharp, faceted.
  - Creatures are wedges, triangles and shards with bright eyes.
  - The adventurer is a hooded triangle with a blade stroke.
  - Walls are jagged polygon masses with hard inner shading.
  - Danger is always sharpest and brightest.
- **Near-black levels** lit by lantern, fire, magma, glow worms and gems. Light is the main mood tool. Each area has
  one accent colour:
  - Rootworks: moss green.
  - Cisterns: cold cyan.
  - Forge: ember orange.
  - Vaults: gold.
- **The camera** is close (400 × 225) so you see little ahead and must look up, down and listen.
- **Sound:** short, punchy world sounds that carry information (a creature behind a wall, a fuse, the Hollowing's hum).
  There is no music, as the house rules say.
- **The UI** is the kit's Balatro look (house rule). HUD icons are drawn in the same angular shapes.

## 12. Stars, watching, replays and bets (house rules)

- **Stars** are paid **once per finished run** (death or win):

  | For | Stars |
  |---|---|
  | Each level cleared | 1 |
  | Each 2,000 gold of final score | 1 |
  | Beating the Gearmaw | 25 |
  | Finding the Hidden Archive | 15 |
  | Unlocking a character (once each) | 5 |

  - A normal run pays about 2–12, and a winning run about 40–55. A shortcut run pays half. An abandoned run pays what
    was banked at the last exit.
- **Scores:** the best scores per account go to a **leaderboard** in D1 (full runs and shortcut runs separately).
- **Live:** seed + level, then the input tape about 4 times a second. The viewer runs the engine a quarter-second
  behind, and a spectator sees exactly the player's screen.
- **Replays:** seed + input tape, about 15–40 KB a run. The last 20 runs are kept on the device. The viewer has 1×, 2×
  and 4× speeds and a scrubber that rebuilds from the nearest level start, and `&t=` clips. The death recap links to
  the moment of death.
- **Bets:** a market opens at each run's start.
  - `prog` is the levels cleared, and `MARK` is 1.
  - `res` is `win` if the Gearmaw dies and `lose` on death.

## 13. Saves and exact resume

- **What's saved:**
  - The run, as seed + a keyframe at the level start + the input tape since then. It saves about every second and on
    `pagehide`.
  - Camp: the Codex, unlocked characters, shortcut progress and the leaderboard best.
- **Resume:** reload, load the keyframe, fast-forward the tape headless (a 3-minute level takes well under a second),
  and open **paused** on the exact frame.
- **The drift guard:** a full `snapshot()` every 10 s. On resume, the fast-forwarded state must match it. A mismatch is
  logged as a determinism bug and the run resumes from the snapshot.
- **Keys:** `ds:<user>:run` and `ds:<user>:camp` in D1, or `localStorage` for a guest.
- **Safety:** the previous saves are kept (`:prev`), and a save from a newer format is refused. Any format change ships
  with a migration that backs up first and can be rolled back.

## 14. Stages (one PR each, through the quick gate, auto-merge)

| # | Stage | Done when |
|---|---|---|
| 0 | `site/plat/` core (shared; whichever game starts first builds it) | grid, rng, tape and fixed-point tests |
| 1 | Descent's controller + the area 1 generator + the back layer + drawing | 1,000-seed reachability; layer doors; the movement numbers in node tests |
| 2 | Objects and interactions: carry, throw, stun, bombs, ropes, fire | a chain test: a bomb's fire burns a rope that drops a pot that stuns a rat |
| 3 | Creatures, traps, health, death and the recap, the run summary, the Hollowing | each rule tested; the recap names the chain |
| 4 | Gold, the guild (shop, robbery, enforcer), shrines, keys and lockboxes, companions, the mount | robbery turns every tollkeeper hostile; an offering gives its boon; a companion gives its heart |
| 5 | Particle liquids + area 2a (Cisterns) and 2b (Forge) + the branch | liquids are deterministic over a 10-minute soak, within their frame budget |
| 6 | Area 3 (Vaults), the Gearmaw, the win, the secret route + the Hidden Archive | a scripted replay that wins; another that finds the Archive (both become test fixtures) |
| 7 | Camp, the Codex, characters, shortcuts, the leaderboard | the Codex fills from play; shortcut runs pay half |
| 8 | House rules: switcher, top bar, all three control schemes, stars, saves + exact resume, live, replays, clips, bets, registration | `game_rules_test` passes with no waiver; keyboard-only, pad-only and touch-only play; spectate e2e; resume at 50 random ticks |
| 9 | Feel pass, phone performance, How to Play, design wiki page, Learn Magepunk section | 60 fps on the phone profile; the tuned numbers recorded |
| 10 | **After the demo:** online co-op for 2–4 players (lockstep inputs, the host's seed, rejoin) | two browsers play the same run tick for tick; a dropped player rejoins |

**The first slice** (owner, 2026-11-29) is stages 0–4, then the Gearmaw at the end of area 1, then stage 8's house
rules. It ships, is played, and then grows through stages 5–9.

## 15. Staying our own game

The genre's mechanics are fair game: room-grid levels, stomping, bombs and ropes, a back layer, robbable shops, offering
altars, a time-pressure hunter, companions, mounts, a secret route, a journal, permadeath. A specific game's
characters, creatures, items, areas, names, art, secrets, exact room layouts, exact numbers and look are not. So:

- Every name here is new.
- The areas and the secret route are our own design.
- The Hollowing is our own creature.
- The rooms are written fresh.
- The art is our own sharp abstract style.

## 16. The owner's answers (2026-11-29)

1. **Online co-op:** yes, as a stage **after the demo** (stage 10). It uses lockstep inputs, which the deterministic
   engine already allows. It is not built before then.
2. **Daily seed:** **no daily runs** (the same answer as Poketactica). Every run is a random seed.
3. **Robbery and the bigger offering:** **keep both**, as section 5 describes.
4. **Size:** **a small slice first**, and then grow it.
   - The first version is **area 1 + the Gearmaw**: stages 0–4, plus the boss and the house rules from stages 6 and 8.
   - The boss moves to the end of area 1 for now, and the run is 4 levels + the boss.
   - The branch, area 3, liquids, camp and the secret route follow as later PRs, in the stage order.
5. **Which first:** **Descent is built first**, and it builds the shared `site/plat/` core.
6. **Stars:** **keep as planned** in section 12, and tune later from what testers actually earn.

## 17. Stage 9: the numbers as tuned (2026-11-30)

**Feel** (pinned by `descent_feel_test.mjs` and `descent_move_test.mjs`):

| What | Number |
|---|---|
| Coyote time | 5 ticks |
| Jump buffer | 5 ticks |
| Ledge grab | within 4 px |
| A full jump | 36 px up (a 2-tile step; 3 tiles with a ledge grab) |
| A crumbling ledge's shake | 24 ticks (0.4 s) |
| Hit-stop | 3 frames, when you are hurt or a creature within 240 px of you is |
| Screen shake | 3 px for a blast, 1 px for a thud; off with reduced motion |

Hit-stop is on the page only (`descent/js/feel.js`): the picture holds, and no tick is skipped or added, so a run, its
replay and its hash are the same with it on or off. Its switch is in How to play, and it is remembered on the device.

**The phone profile** (`node tools/descent_perf.mjs`): the viewer plays the kept full winning run in an 844 x 390
window at 3x, with the processor slowed. Time in the page's own code per frame, of a 16.7 ms frame:

| Level | Slowed 4x: mean | Slowed 4x: 95th percentile |
|---|---|---|
| The Rootworks | 3 ms | 5–6 ms |
| The Drowned Cisterns 3 (1,200 drops, the heaviest) | 6 ms | 8 ms |
| The Vaults | 4 ms | 6–7 ms |
| The Gearmaw | 2–3 ms | 4 ms |

- Slowed 6x (an old phone), the worst level's 95th percentile is 12 ms. Frames arrive 16.7 ms apart throughout.
- The liquid step was the largest cost. It now asks a flat table which tiles are solid (remade when the grid
  changes); the answers are the same, and a tick with 1,024 drops went from 0.25 ms to 0.14 ms.
- **Not measured:** a real phone, and the time the browser spends painting (the probe times the page's code only).
  The Ember Forge is not in the kept run, so it was not profiled.

## 18. Stage 10: co-op as built (2026-11-30)

**The owner's rules** (2026-11-30):

- The connection is a Cloudflare relay: a Worker with one Durable Object per room, over WebSockets.
- One who dies watches a partner until the next level, and comes back there on 1 heart. The run ends when all are out.
- Nothing is shared: hearts, gold, bombs and ropes are each adventurer's own. The run's score is the sum.
- The first to open the way down takes everyone.

**How it works:**

- **The way in:** the camp's menu has Play together (`/descent/?coop=1`). A signed-in player makes a room and sends its
  link (`/descent/?room=<CODE>`), or joins one by its 5-letter code. The host starts the run with whoever is there (2 to 4).
- **The engine** (`descent/js/team.js`): a team run keeps one "adventurer" per seat (body, layer, door timer, buttons,
  camera, hurt history). One seat is seated at a time, so every rule written for one adventurer works on whoever is
  seated. A solo run has no team in it, and its saves and hashes are unchanged.
- **Lockstep** (`descent/js/lockstep.js`, `coop.js`): only buttons are sent. A tick is stepped when every seat's mask
  for it is held. Your own buttons go down at least 6 ticks ahead (0.1 s); on a slow connection that lead grows, to
  45 ticks at most, until no one waits.
- **The relay** (`server/relay/`): `room.mjs` is the lobby and the run's wire; `worker.mjs` wraps it for Cloudflare;
  `dev.mjs` runs the same room on node for tests. It is deployed at `magepunk-relay.mgibbie.workers.dev`
  (`npx wrangler deploy -c server/relay/wrangler.jsonc`). It holds no secret and reads no database: it asks the
  site's API whether a seat's ticket is good.
- **A drop:** the others are told who is away, and play on (the away adventurer stands still). The page joins again
  by itself. It is handed the last keyframe and the buttons since, replays them and is level again. A keyframe is
  sent at each level's start and every 30 s.
- **Out of step:** every 2 s each page sends a hash of its state. If two differ, both are told and the run stops there.
- **Stars:** each player is paid the run's stars in full.

**Limits (not built):**

- No live spectating, replays, clips or bets of a co-op run. The Codex, the camp's counts and the leaderboard do not count one.
- A room lives in the relay's memory. If every player drops at once, the run is lost.
- A rejoin that reaches the others more than about a second late is flagged as broken. It is not repaired.
- A creature or a rolling stone minds the nearest adventurer only.
- The menu does not stop the run. A player whose page is hidden is dropped after 4 s, and rejoins when it is shown again.
- Not measured: play over a real slow connection, and more than 2 players in real browsers (3 are tested in node).
