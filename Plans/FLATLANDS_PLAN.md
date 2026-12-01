# Flatlands — plan (round 2)

A 2D dig-and-build sandbox in a generic fantasy RPG world. You mine, build and fight across one big persistent world,
and your progress is gear: new gear lets you beat bosses, and bosses open new parts of the world. It is a game **in
the genre** of open-world dig-and-build sandboxes. Its world, creatures, bosses, items, names and art are our own
(section 15).

Status (2026-12-01): **the first slice is built and listed** (the Games switcher, the home page). **Stage 1 is built** and can be played at /flatlands/ (first built unlisted, no
stars, saved on the device only): the world generator, the controller, mining and building with the hammer's cuts,
light, and the page with keyboard, mouse, controller and touch. **Stage 2 is built** too: 71 recipes, the
pack and its screen, chests with loot, armour, doors, walls and furniture. **Stage 3 is built**: health and harm,
death and waking at your bed, the day and night, 9 creatures, blades and bows, life shards and mana stars, 6
accessories whose movement stacks, and 2 grappling hooks. **Stage 4 is built**: water, magma and honeysap flow
and settle (liquid.js), water on magma makes glassrock, honeysap heals. **Stage 5, part 1 is built**: rooms that are
homes (room.js, every failing reason named) and the Wayfarer, the Trader and the Herbalist moving in (npc.js). **Part 2 is built** too:
six herbs grow, Use on a person talks to them, the Trader and the Herbalist buy and sell (shop.js), the Wayfarer gives
tips and says what a thing is made into, and draughts are brewed at the Herbalist's pot. Stage 5 is done for the
first slice (the Smith and the Tinkerer come with later stages). **The Bramble Hart is built** (boss.js): it comes by
night at 200 health or to an antler charm; it walks, charges, is stunned by walls, and throws thorns. **Stage 8, part 1 is built**: stars for milestones once per account (marks.js), replays kept on the device with a viewer and clips (replay.js, watch.js), live watching, and a market on each fight with the Hart. The world is kept on the account too (worldsave.js, fl:<user>:world). It is listed: the switcher, the home page, and its row in game_rules.mjs with no waiver. **Stage 6, part 1 is built**: beating the Hart shows moonsilver in the Underdeep and brings the Smith; the moonsilver tier of gear. **Part 2**: weapon modifiers (mods.js) and the Smith's reforging. **Part 3**: the Staff style (three staffs, bolts for mana, mana that comes back). **Part 4**: the Summoning style (two rods, familiars in pets.js). All four styles are in. **Part 5**: the Blight Heart (boss 2: break the Withering's three hearts), blightsteel, the gilded wings. **Part 6**: the Ashen Wyrm (boss 3: an ember idol in the Ashen Depths) and the emberite tier. Stage 6 is built (no blightsteel gear: one Heart leaves 18, and the wings and the idol take 10). **Stage 7, part 1**: the Turning (dawnstone, harder nights, the end screen, 60 stars) and the Red Moon. **Parts 2 to 4**: the Withering spreads (wither.js) and purify powder; the Raider Warband and the Mercenary (raid.js); weather (weather.js) and fishing (fish.js). **Stage 7 is built.** **The loose ends are built** (owner, 2026-12-01): the map; the Blight Heart woken again with a censer, and blightsteel gear (tier 5); the Withering five times faster; the magma charm (emberite needs it); the Tinkerer. **Stage 9 is built**: the design wiki page (#/flatlands, every table from the engine's data), the Learn Magepunk section, and the phone profile measured (2.8 ms a frame at 4x slowdown). **Stage 10 is built** (owner said continue, 2026-12-01): co-op for 2 to 4 in the host's world. The rules hold several bodies (seats.js); the wire is lockstep over Descent's relay, unchanged (colock.js: a word crosses as two numbers); the page's room is coopmode.js (?coop=1, ?room=CODE). The host's device keeps the world, a guest's keeps their character in their own world. Not built: joining a session under way, watching / replays / bets of a co-op session, sharing a world whose save is over 600,000 characters. **Owner, 2026-12-01: no betting and no replays for Flatlands.** Both are taken out of the whole game, solo and co-op (the recorder, the viewer, clips, the replay library's entries, the bets list); section 10's lines on replays and bets no longer hold. It is watched live only, and a co-op session can be too. Also built since: joining a session under way, worlds packed to cross the wire, and each device's world sent to its account during a session. What is left: tuning from play. And tuning from play.

Calls made while building, for the owner to overrule: heal is on Select on a controller (the d-pad is movement, so
the table in section 8 could not hold); the map (M / d-pad up) is not built yet; a healing draught is found in
chests until the Herbalist brews them (stage 5); creature and damage numbers are first guesses, not tuned by play.
Round 1 was the "Underroot" demo plan. Round 2 (owner, 2026-11-29) renamed it, and pushed it **further from Descent**
(`Plans/DESCENT_PLAN.md`) and **closer to the pillars of its genre**.

Already decided by the owner:
- **Theme:** generic fantasy RPG.
- **Art:** fairly abstract.
- **Resume:** at the exact moment you left.

## 0. Flatlands vs Descent: two different games

| | Flatlands | Descent |
|---|---|---|
| Session | hours, one persistent world | 10–20 minute runs; death ends the run |
| Progress | your gear and your base, kept forever | your knowledge, plus unlocks at camp |
| The world | one hand-shaped-feeling world you change | new levels every run, gone when you leave |
| Verb | build | survive |
| Movement | floaty and generous; movement upgrades stack up to flight | snappy and exact; you never get more than you start with, apart from items found in the run |
| Combat | many weapons, 4 styles, numbers going up, boss fights | stomp, swing, throw; 4 hearts; everything can kill you |
| Camera | zoomed out (640 × 360 view), wide horizons | zoomed in (400 × 225 view), tight tunnels |
| Look | soft, rounded, bright: sunlit plains, big skies | sharp, angular, dark: lantern light on near-black |
| Main input | cursor (mouse, right stick or tap) + movement | pad / keys only, no cursor |
| Liquids | flowing liquid tiles that pool and drain | particle liquids that splash and carry things |

The two share only low-level code (section 12). Each has its **own movement controller and its own renderer
style**.

## 1. Pillars (what the genre is about, and what the demo must deliver)

1. **Freedom:** any tile can be mined and any space built in. The world is yours to reshape.
2. **Gear progression gated by bosses:** each boss opens new ore and areas, and new ore means new gear.
3. **A world that lives:** people move into the homes you build, nights and events bring danger, and a blight spreads
   if you leave it.
4. **Breadth:** lots of items, so finding a new one keeps happening for hours.
5. **Movement that grows:** double jumps, dashes, hooks, and in the end flight. Getting around gets better as you
   play.

## 2. The world

- **Size:** one world per save, 1,800 × 500 tiles of 16 px, generated from a seed. The surface is wide, rolling
  plains, which is where the name comes from. You can walk a long way, with a far horizon.
- **Regions:** left to right on the surface, and in layers going down.

  | Region | Where | What's there |
  |---|---|---|
  | **The Greenreach** | the centre, where you start | grassland, scattered trees, gentle hills, a lake |
  | **Saltdunes** | one side | sand that falls, buried ruins, cacti, sandstorms |
  | **Frostmere** | the other side | snow and ice (slippery), frozen lakes, a sunken tower |
  | **The Mirewood** | beyond Frostmere | dense, damp forest; thick vines; dangerous at any hour |
  | **The Withering** | one patch, placed at random | a blight that spreads slowly into grass and sand nearby |
  | **Sky isles** | 3–5, high above | floating islands with a small house, a chest and rare loot |
  | **The Underdeep** | below everything | big caverns, a crystal grotto, underground lakes |
  | **The Ashen Depths** | the bottom 60 rows | magma lakes, ash, ruined towers, where the last boss sleeps |

- **Generation** works in passes, each one pure from the seed:
  1. Terrain.
  2. Regions.
  3. Caves (noise plus random-walk worms).
  4. Ore by depth.
  5. Liquids.
  6. Structures (ruins, the sunken tower, sky isles, ruined towers in the Ashen Depths).
  7. Chests with loot tables by depth.
  8. A check pass: every boss can be reached and every required ore exists.

  A node test generates 200 worlds and checks each one.
- **Tiles:** about 60 kinds, plus **background walls**. Some are shaped:
  - A **hammer** turns a block into a slope or a half block. The physics supports slopes (section 7).
  - Platforms, ropes and chains can be climbed.
- **Liquids:** water, magma and honeysap are liquid tiles that **flow**, with a level of 0–8 per tile.
  - They spread, fall and settle by simple cellular rules, updated only around changes.
  - Water meeting magma makes **glassrock**.
  - Honeysap is slow and sticky, and standing in it heals you.

## 3. Progression (the demo's spine)

- **Five ore tiers:**

  | Tier | Ore |
  |---|---|
  | 1 | copperleaf |
  | 2 | ironbark |
  | 3 | moonsilver |
  | 4 | emberite |
  | 5 | blightsteel |

  Each tier needs a pick of the tier before it. Emberite also needs magma resistance to mine it, and blightsteel drops
  only from boss 2.
- **Three bosses in the demo.** Each can be summoned with a crafted item at any time, and some also come on their own:

  | # | Boss | How it comes | What it opens |
  |---|---|---|---|
  | 1 | **The Bramble Hart**, a giant stag of thorns | on its own on a night once you have 200 health, or summoned with a crafted antler charm | the Smith moves in (reforging); moonsilver shows up in the Underdeep |
  | 2 | **The Blight Heart**, a pulsing heart deep in the Withering | break 3 smaller hearts in the Withering | blightsteel; the Withering's spread slows |
  | 3 | **The Ashen Wyrm**, a long segmented dragon that swims through ash | summoned with a crafted ember idol at the bottom of the world | the **Turning** (below) |

- **Health and mana:**
  - **Life shards** found underground raise max health from 100 to 300, by 20 each.
  - **Mana stars** raise max mana from 20 to 200.
- **The Turning:** beating the Ashen Wyrm changes the world.
  - Two new ores seed into existing stone, and the Withering speeds up.
  - Night creatures are replaced by tougher ones.
  - The demo ends there with its end screen. After the screen you can keep playing in the changed world, with a
    small taste of it (one new ore, two creatures). The full post-Turning game is beyond the demo.

## 4. Combat, gear and classes

- **Four styles**, all open to everyone; gear leans you toward one:

  | Style | Weapons | How it plays |
  |---|---|---|
  | **Blade** | swords, spears, flails | close range, big swings |
  | **Bow** | bows, slings, and later crossbows | ammo crafted from wood and ore |
  | **Staff** | wands and tomes | costs mana |
  | **Summoning** | rods that call familiars | familiars fight beside you and count against a familiar limit |

- **Armour sets:** each set has a **set bonus** (for example, moonsilver plus a staff gives mana regeneration while
  standing still).
- **Modifiers:** every crafted or found weapon rolls a modifier (for example Keen, Heavy, Swift, Arcane or Broken).
  The Smith **reforges** it for coins to roll again.
- **Accessories:** 5 slots. Highlights:
  - Movement: cloud-in-a-jar double jump, dash boots, swift boots, floaty cape (slow fall).
  - Utility: magma charm (resistance), a lantern pendant (light), a fishing lure.
  - Combining: the **Tinkerer** combines two accessories into one (for example dash boots + swift boots = stormstriders).
    This frees slots.
  - The demo's top movement item is **gilded wings**: short flight that recharges on landing, crafted after boss 2.
- **Grappling hooks:** one hook slot. You can fire at any solid tile within range and reel in.
- **Numbers:**
  - Damage, defence, knockback and crit chance are on every item's tooltip.
  - Enemies show damage numbers when hit.
  - There are brief invincibility frames after a hit.
- **Death** (normal difficulty): you drop half your coins where you fell and respawn at your bed. Items stay with you.
  A **hard difficulty**, where you drop everything you carry, is beyond the demo.

## 5. People and housing

- People move in when there is an empty **valid room** and their condition is met. A valid room is enclosed, has a
  background wall, a door, a light, a table, a chair, and is at least 6 × 10 tiles.
- Valid rooms get a banner when you check them with the **housing menu**, which shows why a room fails.

| Person | Moves in when | Does |
|---|---|---|
| **The Wayfarer** | from the start | tips; shows every recipe an item is used in |
| **The Trader** | you carry 50 silver | sells torches, rope, basic potions, seeds |
| **The Herbalist** | you have gathered 5 kinds of herb | sells potions and plant seeds; brews |
| **The Smith** | boss 1 is beaten | reforging; sells ammo |
| **The Tinkerer** | you rescue them from the sunken tower | combines accessories |

- People wander their home by day and stay in at night. Creatures can hurt them, and a person who dies comes back the
  next morning.

## 6. A living world

- **Day and night:** a 24-minute cycle. Night brings tougher surface creatures; beds skip the night.
- **Weather:** rain (more creatures, and fishing improves), wind (arrows drift; sky isles have stronger wind), and
  sandstorms in Saltdunes.
- **Events:**
  - **Red Moon:** 1 night in 8, many more creatures, and some come to your doors.
  - **Raider Warband:** once you have 3 people, a horn sounds and waves come from one side of the map. Beating it pays
    loot and moves in a sixth person, the Mercenary, who sells a bow-style tier.
- **The Withering spreads:** its tiles convert nearby grass, sand and stone slowly.
  - Purify powder (from the Herbalist) or digging a trench stops it.
  - It never spreads closer than 30 tiles to the starting point, so a new player isn't overrun.
- **Fishing:** a rod plus bait. Each region and depth has its own catch table: food, potion ingredients, crates of
  loot, and one quest fish a day for the Wayfarer.

## 7. Feel and physics (Flatlands' own controller)

- **Generous and floaty:**
  - Acceleration up to a run speed that boots raise.
  - A tall jump with a lot of air control.
  - Fall damage only past 25 tiles.
  - Knockback that throws you, then a short invincibility time.
- **Slopes and half blocks:** you walk up them without jumping, and walk over 1-tile steps automatically.
- **Movement stacks:** double jumps, dash, hook and wings combine. Getting a new one feels like a new game.
- **Cursor work:**
  - Mining speed depends on pick power and tile hardness.
  - A **smart cursor** picks the right tile; holding it down mines a line.
  - Placing furniture snaps to valid spots and shows a ghost of where it will go.
- **Positions are integer subpixels** (1/256 px) with integer math, so replays and resume are exact on every
  browser.

## 8. Controls (house rule: keyboard, controller and touch, always)

| Action | Keyboard (+ mouse) | Controller (Nintendo layout) | Touch |
|---|---|---|---|
| Move / climb | arrows / WASD | left stick | left thumb pad |
| Jump (hold to fly with wings) | Z (A), or Space | A (right face button) | jump button |
| Use the held item at the cursor | X (B), or left click | B, or the right trigger | tap or hold a tile or spot |
| Aim the cursor | mouse; or smart cursor by default | right stick (smart cursor by default) | where you tap |
| Grappling hook | C (X) | X | hook button |
| Inventory, crafting, housing | V (Y) | Y | 🎒 |
| Hotbar previous / next | Q / E, or the mouse wheel | L / R | swipe the hotbar |
| Quick heal potion | H | d-pad down | ❤ button |
| Map | M | d-pad up | 🗺 |
| Menu | Enter | Start | ⚙️ |

- **Mouse:** with a mouse, the cursor is free. This is the genre's own way to play, and keyboard + mouse is the main
  desktop scheme.
- **Inventory:** 50 slots + a 10-slot hotbar. Chests hold 40 each. "Quick stack to nearby chests" puts matching
  items away in one press.
- **Phones:** landscape is the main layout, with portrait supported and tested. On touch, auto-aim targets the
  nearest creature when a weapon is held.

## 9. Look: soft, bright, wide (Flatlands' half of the abstract style)

- **Shapes:** flat, rounded, soft-cornered. Creatures are simple friendly-looking shapes that squash and stretch,
  even the dangerous ones. Tiles of one kind merge into soft masses.
- **The sky does the work:**
  - Big skies with layered parallax hills as flat colour bands.
  - A sun and moon disc.
  - Sky colour that moves through the day in soft gradients.
  - Clouds as rounded blobs.
- **Each region has its own palette** (Greenreach greens, Saltdunes peach and ochre, Frostmere pale blues, the
  Withering bruised purples), so you know where you are at a glance.
- **Underground:** soft radial glows from torches, crystals and magma over darkness.
- **The UI** is the kit's Balatro look, as the house rules require. Item icons are drawn in the same soft shapes.

## 10. Stars, watching, replays and bets (house rules)

> **Owner, 2026-12-01: no replays and no bets for Flatlands.** The two bullets on them below were built and then taken out. Watching live stays.

- **Stars are paid for milestones once per account.** Coins are in-world money only.

  | Milestone | Stars |
  |---|---|
  | First home with a person in it | 10 |
  | Each boss's first kill (3 bosses) | 40 each |
  | Reaching the Ashen Depths | 20 |
  | Beating the Raider Warband | 30 |
  | The Turning | 60 |
  | Total | 240 |

- **Live:** keyframes every 2 s plus the input tape about 4 times a second. The viewer runs the same engine on the
  same inputs. A spectator sees what the player sees.
- **Replays:** a session's start state + its input tape, capped at the last 30 minutes. Each boss fight is saved as
  its own replay. Device list, `?replay=`, and `&t=` clips.
- **Bets:** a market opens on each **boss summon**.
  - `prog` is the boss's lost health in tenths, and `MARK` is 2.
  - `res` is `win` if the boss dies and `lose` if the player dies or flees.

## 11. Saves: characters and worlds are separate (as the genre does it)

- **A character file** (`fl:<user>:char`) holds inventory, health, mana, accessories and appearance.
- **A world file** (`fl:<user>:world`) holds the seed + the changed tiles by chunk + liquids + chests + people + bosses
  beaten.
- **The demo has one character and one world.** The format allows more, so carrying a character into a new world is
  ready when the owner wants it.
- **Resume is exact:** both files save every 30 s and on leaving. In between, the input tape is saved locally about
  every second. On reload the game loads the save, fast-forwards the tape headless, and opens **paused** on the exact
  frame. A snapshot check every 10 s guards against drift.
- **Safety:** the previous saves are kept (`:prev`), and a save from a newer format is refused. Any format change
  ships with a migration that backs up first and can be rolled back.

## 12. Engine: what's shared with Descent, and what isn't

- **Shared** (`site/plat/`):
  - `grid.js`: chunked tile arrays.
  - `rng.js`: seeded streams.
  - `tape.js`: input tapes.
  - `light.js`: flood-fill light.
  - `canvas.js`: a chunk-cached renderer core.
  - `fixed.js`: integer subpixel math.
- **Flatlands' own:**
  - `flatlands/js/move.js`: the floaty controller with slopes and movement stacks.
  - `liquid.js`: cellular liquids.
  - `world.js`: generation.
  - `craft.js`: about 250 recipes as data.
  - `npc.js`: housing and people.
  - `events.js`
  - `bosses.js`
  - `draw.js`: the soft style.
- **The rules engine:** `step(state, input)`, `view()`, `label()`, `snapshot()`. It is pure and deterministic.

## 13. Stages (one PR each, each through the quick gate, auto-merge)

| # | Stage | Done when |
|---|---|---|
| 0 | `site/plat/` core (shared) | grid, rng, tape and fixed-point tests; a renderer test page |
| 1 | World gen, regions, light, mining and placing, hammer slopes, the Flatlands controller | 200-world test; walking slopes; 60 fps on the phone profile with a full screen of tiles |
| 2 | Inventory, chests, crafting (about 100 recipes), ore tiers 1–2, tools and armour | a recipe-graph test: everything reachable |
| 3 | Creatures, health, day/night, death, life shards, accessories (movement), hooks | each creature's rule tested; movement stacking tested |
| 4 | Liquids | flow, settle, glassrock; a 10-minute soak test that stays within its frame budget |
| 5 | People + housing + shops + Smith reforging | the room-validity test (every failing reason named) |
| 6 | Bosses 1–3, ore tiers 3–5, the four styles and their gear, modifiers | seeded bot fights: with the right gear it wins, without it loses |
| 7 | Events (Red Moon, Raider Warband), the Withering, weather, fishing, the Turning | each event triggers and ends; the spread stays out of the starting area |
| 8 | House rules: switcher, top bar, all three control schemes, stars, saves + exact resume, live, replays, clips, bets, registration | `game_rules_test` passes with no waiver; keyboard-only, pad-only and touch-only play; spectate e2e; resume at 50 random ticks |
| 9 | Polish, How to Play, design wiki page, Learn Magepunk section | phone performance; the wiki built from the engine's data |
| 10 | **After the demo:** online co-op for 2–4 players in one world. The host runs the world, guests send inputs, and tile and chest changes are sent to everyone. | two browsers build in one world; the world save stays the host's; a guest's character file stays their own |

**The first slice** (owner, 2026-11-29) is stages 0–5, then the Bramble Hart, then stage 8's house rules. It ships,
is played, and then grows through stages 6–9.

## 14. Tests (lane `flatlands_*`, plus `plat_*`)

- `plat_engine_test`
- `flatlands_world_test`
- `flatlands_move_test`
- `flatlands_craft_test`
- `flatlands_liquid_test`
- `flatlands_npc_test`
- `flatlands_boss_test`
- `flatlands_events_test`
- `flatlands_save_test`: exact resume.
- `flatlands_ui_test`
- `flatlands_controls_test`
- `flatlands_spectate_test`
- `flatlands_replay_test`

## 15. Staying our own game

The genre's mechanics are fair game: digging and building, ore tiers, summoned bosses, people moving into houses, a
spreading blight, movement accessories, modifiers, and a world that turns after a boss. A specific game's names,
items, creatures, bosses, regions, art, music, recipes and exact numbers are not. So:

- Every name here is new.
- The recipe tree is designed from our own ore tiers.
- The bosses are our own designs.
- The art is our own soft abstract style.
- No menu is drawn after another game's.

## 16. The owner's answers (2026-11-29)

1. **Co-op:** yes, as a stage **after the demo** (stage 10).
2. **Size:** **a small slice first**, and then grow it. The first version stops after **boss 1, the Bramble Hart**:
   - **Stages:** 0–5, plus the Hart and the house rules from stage 8.
   - **Gear:** ore tiers 1–2 and the Blade and Bow styles.
   - **People:** the Wayfarer, the Trader and the Herbalist.

   Everything else follows in the stage order.
3. **Stars:** **keep as planned** (240 in total, once per account). Tune later from what testers earn.
4. **Characters and worlds:** **one of each** in the demo. The save format allows more later.
5. **Build order:** **Descent is built first** and builds the shared `site/plat/` core. Flatlands starts after
   Descent's first slice ships.
