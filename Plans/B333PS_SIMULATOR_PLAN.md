# b333ps simulator — plan (round 1, for the owner to mark up)

You are **Beeps**. You deliver food orders by car around **Pawtucket, Providence and East Providence, Rhode Island**.
It is a 3D game that takes its **career and its look from Schedule I** and its **driving from Crazy Taxi**.

Status (2026-12-01): planning. Nothing is built. Section 13 lists the decisions made and the ones still open.

Already decided by the owner (2026-12-01):
- **3D**, in an art style matching Schedule I.
- **Physics:** Rapier is the likely engine, for the ease of the driving.
- **Multiplayer:** yes. **Watching live:** yes. **Replays:** no.
- **Graphics:** made by code, or from free asset packs. Beeps is modelled from an image the owner will send.
- **Names:** real ones: Uber Eats, and real local businesses (section 12).
- **The map:** the real roads and landmarks, compressed.
- **Camera:** third person, on foot and in the car.
- **The day:** no shift clock. The day ends when an order comes in for **Maggie, Beeps's girlfriend**; Beeps
  delivers it and then goes home.

## 1. What the two games do (research)

### Schedule I (TVGS, early access since March 2025)
- **The loop:** make a product, deliver it by hand to customers around a small open town, and avoid the police. You
  drive a car or ride a skateboard to do it.
- **The career:** it never resets. Experience comes from completed deals. There are 10 ranks of 5 tiers each, and a
  rank is only awarded when you **sleep**, so a day is a natural unit of play. Ranks unlock items and **regions** of
  the town, one after another.
- **Growth:** you buy properties, hire people to deliver for you, and discover recipes.
- **Co-op** from day one, in one shared town.
- **The look:** low-poly, flat colours, caricatured people with big heads, big eyes and no noses. Reviews call it
  "goofy" and note that the simple look hides a deep game. I found no source on how its shaders are built.
- **What makes it work,** by the reviews: a constant sense of progress, a town that runs like clockwork, and a
  supply-and-demand loop that is satisfying to feed.

### Crazy Taxi (Sega, 1999)
- **The loop:** pick a customer, drive them to where they point, as fast as you can. It is a score attack.
- **Two clocks:** a master clock for the whole session, and a countdown on each fare. If the fare's countdown runs
  out, the customer leaves without paying.
- **Ratings:** each delivery is Speedy, Normal, Slow or Bad. Speedy and Normal add time to the master clock.
- **Reading the street:** a customer's marker colour says how far they want to go (green far and rich, red short).
  A big arrow points the way.
- **Tips:** jumps, drifts and near misses with traffic add tips to the fare while the customer is aboard.
- **The car:** takes no damage, so the game always says "go faster". Two skill moves (a dash and a drift) reward
  practice; a drift is also the way to stop dead on the mark.

### What I take from each
| From Schedule I | From Crazy Taxi |
|---|---|
| A career that never resets: ranks, tiers, regions | The driving: fast, forgiving, no damage |
| A day as the unit: deliver, go home, sleep, rank up | A countdown on every order (if you want one: section 13) |
| The phone as the way orders arrive | Speedy / Normal / Slow, and what it pays |
| Getting out of the car and walking to the door | Tips for stunts while food is aboard |
| Co-op in one shared town | Colour says distance; a big arrow says where |
| The low-poly caricature look | A skill move for speed and one for stopping |

## 2. The game in one page

- **A day** has no clock. Your phone offers orders. You accept one, drive to the restaurant, walk in and take the
  bag, drive to the customer, and walk it to their door. Take as many as you like.
- **The day's last order is Maggie's.** At some point the phone rings with an order for Beeps's girlfriend. Deliver
  it to her, then drive home. (When it comes, and whether you can put it off, is an open question: section 13.)
- **Each order has a countdown** (the food gets cold). Speedy, Normal or Slow decides the pay and the customer's
  stars for you. Late enough and the order is cancelled and you eat the cost.
- **Tips** grow while the bag is in the car: near misses, drifts, jumps and shortcuts. Crashing spills the tip.
- **Home** ends the day: you sleep, rank is awarded and the game saves.
- **Rank unlocks** the next part of the map, better vehicles, gear (a hot bag keeps food warm longer, a phone mount
  lets you take stacked orders) and a better apartment.
- **Together:** 2 to 4 players in the same city on the same day, each taking their own orders, or racing for the
  same ones.

## 3. The map: Rhode Island, compressed

- **Three regions, unlocked in this order:** Pawtucket (start), Providence, East Providence.
- **Compressed, not to scale.** The real area is roughly 10 km across. Driving that takes too long and is too much
  to draw on a phone. I propose about **2 km by 2.5 km** of game world: the real road shapes and the real
  landmarks, with the dull stretches cut out.
- **Landmarks to anchor each region** (a first list; you know the area, so correct it):
  - *Pawtucket:* Main Street and the falls, McCoy's old site, Slater Mill, the I-95 S-curves.
  - *Providence:* Downtown and Kennedy Plaza, the State House, Federal Hill and its arch, College Hill (the steep
    streets are a gift for jumps), Thayer Street, the river and its bridges, the mall.
  - *East Providence:* the Henderson and Washington bridges, Waterman Avenue, Taunton Avenue, the waterfront.
- **How the roads are made:** a tool reads an OpenStreetMap extract once and writes our own simplified road graph,
  which I then edit by hand. OpenStreetMap's licence (ODbL) requires a visible credit; that goes on the title
  screen and the credits. Buildings are placed by code along the roads from a kit of parts.
- **Rhode Island flavour** (yours to veto): potholes, a rotary nobody yields in, coffee milk, hot wieners, Del's-style
  frozen lemonade carts, the Big Blue Bug as a landmark. All under our own names (section 12).

## 4. Driving (the Crazy Taxi half)

- **Arcade, not simulation.** High grip, fast steering, instant reverse, no damage. Hitting a wall costs speed and
  spills tips, nothing more.
- **Two skill moves:** a **boost start** (a burst from a standstill or out of a drift) and a **drift** (hold to
  slide; release to boost; also the way to stop exactly on a mark).
- **Tips for style** while food is aboard: near misses, drift length, air time, shortcuts through parks and lots.
- **Traffic** drives the roads on simple rules and gets out of nobody's way.
- **Vehicles by rank:** skateboard, bicycle, moped, a tired hatchback, then better cars. Each has its own feel.
- **Police:** speeding past a cruiser starts a short chase; being caught is a fine. This is Schedule I's "avoid the
  police" in a form that fits a delivery driver. (Optional; see section 13.)

**Rapier.** It has a ready-made ray-cast vehicle controller (`DynamicRayCastVehicleController`), which is the right
tool: four rays for wheels, suspension and friction per wheel, on one rigid body. Two cautions from the research:
- Its documentation is thin (there is an open request for docs). I will prototype it first, and fall back to my own
  ray-cast car on a Rapier body if it fights the arcade feel.
- Rapier's browser build is documented as giving identical results on every machine, but restoring from a snapshot
  has a reported bug. So I will **not** build multiplayer on "everyone simulates everything identically" (section 8).

## 5. On foot (the Schedule I half)

- Get out of the car, walk into the restaurant, take the bag from the counter, walk to the customer's door, ring.
- **Camera:** third person behind Beeps on foot and behind the car when driving, so Beeps is always on screen.
  (Schedule I is first person. See section 13.)
- **People** are low-poly caricatures: customers at doors, staff at counters, walkers on pavements. They react
  (a wave, a shout, a jump out of the way).
- **Home:** your apartment. Sleep to end the day. Your rank, cash and gear are shown here.

## 6. The career

- **Experience** from completed orders; more for Speedy and for five-star customers.
- **Ranks:** 8 ranks of 3 tiers (24 steps), awarded on sleeping. A first guess at the ladder: New Driver, Regular,
  Reliable, Hustler, Pro, Top Dasher, Local Legend, King of the 401.
- **Unlocks by rank:** region 2 at rank 3, region 3 at rank 5; a vehicle about every other rank; gear in between.
- **Customer rating:** your average stars gates the best orders, as on a real delivery app.
- **Later, if it earns its place:** hire other drivers who deliver for you (Schedule I's dealers).

## 7. Look and assets

- **Style:** low-poly, flat colours, soft outlines, big-headed noseless people. I will match the *kind* of look
  Schedule I has with our own models and shaders. Nothing is copied from it.
- **Made by code:** Beeps (from your image), the people, the buildings kit, roads, signs, the phone's screens, the
  sky and weather.
- **Free packs** (all CC0: no credit needed, any use allowed) where they save time:
  - Kenney: Car Kit (45 vehicles, glTF), City Kit Suburban and Roads, Food Kit.
  - Quaternius: low-poly cars, characters and food.
  - Poly Pizza only for models marked CC0 (most there need credit, so each is checked).
- **Rule I will follow:** every outside asset is recorded in a `CREDITS.md` with its source and licence, checked on
  its own page before it is added.
- **Engine:** three.js (the site already ships it) and Rapier's browser build, both kept in the repo so nothing
  loads from another site at run time.
- **Phone target:** 30 frames a second on a mid-range phone. That decides draw distance and how many cars are out.

## 8. Multiplayer and watching

- **Co-op, 2 to 4 players, one city, one day.** Rooms and codes as Descent and Flatlands have.
- **How:** each browser simulates **its own** vehicle and sends where it is about 15 times a second. Others' cars
  are smoothed between updates. The host's browser decides what is shared: which orders exist, who took which, and
  the clock. Traffic is the same for everyone because it runs from the day's seed and the shared clock.
- **Why not the way Descent and Flatlands do it** (everyone simulates everything from the same inputs): that needs
  physics that is identical on every machine *and* can be saved and restored exactly, and Rapier's restore has a
  reported bug. Sending positions is also what makes a 3D driving game feel right on a slow connection.
- **Cost:** the relay passes only button numbers today. It needs one small addition (a message that is passed on
  as it is) and a redeploy. That is the one outside change this game needs.
- **Watching:** a friend watches live through your camera, on the site's existing watch lines, as MicaSurvivor 3D
  does (positions published about once a second and smoothed).
- **No replays** (your word). **Bets:** see section 13.

## 9. House rules

- The site's UI kit and button sounds for every menu and for the phone.
- **Keyboard, controller and touch, all three.** Controller follows the Nintendo layout. Touch: a steering pad, gas
  and brake, and a button for each action.
- **Stars** are the site's one currency. In-game dollars are the career's own score; at the end of each day a part
  is banked as stars (rate to be set). See section 13.
- **Saves:** on the device and on the account, never wiped without a backup.
- The Games switcher, a gate lane of its own, a design wiki page and a Learn Magepunk section.
- **Exceptions this game needs from the house-rules test, by your word:** no replays (and no clips). Whether it
  also has no bets is question 6.

## 10. Stages

| # | What | Proof |
|---|---|---|
| 0 | Prototype: one car on a flat test lot with ramps, Rapier, the two skill moves, on keyboard, controller and touch | It feels good to you. Nothing else starts until it does |
| 1 | The road tool and Pawtucket: roads, buildings from the kit, traffic | Drive the whole region at 30 fps on a phone |
| 2 | Beeps on foot, getting in and out, restaurants, doors, people | Walk an order from counter to door |
| 3 | The phone, orders, ratings, tips | A run of orders, scored |
| 4 | The day: Maggie's order, home, sleep, ranks, saves | A career that resumes |
| 5 | Vehicles and gear | Each unlock changes how you play |
| 6 | Providence, then East Providence | Each region has its own landmarks and hazards |
| 7 | Police, weather, events | Each begins and ends cleanly |
| 8 | Co-op | Two browsers, one city |
| 9 | Watching live, stars, the house rules | The house-rules test passes |
| 10 | Wiki, Learn, tuning from play | |

## 11. Risks

- **The driving feel** is the whole game. Stage 0 exists to find out early.
- **Phones.** A 3D city with traffic and physics is the heaviest thing on the site.
- **Rapier's vehicle controller** is thinly documented. The fallback is my own ray-cast car.
- **The map** is the largest single piece of content. Compressing it is what makes it buildable.

## 12. Names and likenesses

- **Real places are fine:** city names, street names, bridges, the lie of the land.
- **Real brands: the owner chose real names** (2026-12-01): Uber Eats, and real local businesses. My caution
  stands and I will raise it once more before the game is public: these are other companies' trademarks, and a
  company can ask for its name or logo to be taken down. To keep that cheap, every brand name and logo will live
  in **one data file**, so any of them can be swapped for our own in a minute. I will write names as plain text
  and draw signs in our own style; I will not copy a company's logo artwork.
- **Beeps** is modelled from the image you send. I assume Beeps is yours to use.

## 13. Decisions

**Made (owner, 2026-12-01):**
- Brand names: **real ones**.
- The map: **compressed real roads and landmarks**.
- Camera: **third person**.
- Structure: **no shift clock; the day ends with Maggie's order, then home.**

**Still open:**
1. **Maggie's order:** when does it come (after a number of deliveries, at an hour of the in-game day, or at
   random)? Can Beeps finish what he is carrying first? What happens if he ignores it?
2. **Order countdowns:** with no shift clock, does each order still have a countdown (food goes cold, pay drops),
   as in Crazy Taxi? I recommend yes: it is where the driving pressure comes from.
3. **Which real businesses:** a list from you of the restaurants and stops you want in each city.
4. **Maggie:** does she get a model from an image too? Where does she live?
5. **The relay:** may I add one message type to it and redeploy it for this game's co-op?
6. **Bets:** the house rules ask for spectator bets on every game. You dropped them for Flatlands. For this game?
7. **Stars:** is "dollars in the game, a part banked as stars each day" right, or should the game pay only stars?
8. **Police:** in, as speeding chases and fines, or out?
9. **Tone:** how far should the Rhode Island jokes go?
10. **The page's address:** `/b333ps/`?

## Sources

- Schedule I: [Steam](https://store.steampowered.com/app/3164500/Schedule_I/), [OpenCritic](https://opencritic.com/game/19422/schedule-i), [PC Gamer](https://www.pcgamer.com/games/sim/you-may-act-like-walter-white-and-look-like-rick-and-morty-but-this-drug-dealer-sim-blowing-up-on-steam-isnt-just-a-goofy-meme-game), [80.lv](https://80.lv/articles/an-action-simulation-game-where-you-build-a-drug-empire-tops-several-steam-charts), [ranks: Dot Esports](https://dotesports.com/indies/news/schedule-1-ranks-in-order-all-ranks-listed), [ranks: Prima Games](https://primagames.com/tips/what-does-each-level-unlock-in-schedule-1)
- Crazy Taxi: [Sega Retro](https://segaretro.org/Crazy%20Taxi), [Wikipedia](https://en.wikipedia.org/wiki/Crazy_Taxi_(video_game)), [the PS2 manual](https://www.segaretro.org/images/e/eb/CrazyTaxi_PS2_US_Manual.pdf), [MobyGames](https://www.mobygames.com/game/3575/crazy-taxi/)
- Rapier: [the vehicle controller](https://rapier.rs/javascript3d/classes/DynamicRayCastVehicleController.html), [determinism](https://rapier.rs/docs/user_guides/javascript/determinism), [the snapshot restore report](https://github.com/dimforge/rapier/issues/910)
- Assets: [Kenney Car Kit](https://www.kenney.nl/assets/car-kit), [Kenney City Kit Suburban](https://kenney-assets.itch.io/city-kit-suburban), [Quaternius](https://gamefromscratch.com/quaternius-free-3d-assets/)
- Map data: [OpenStreetMap copyright and licence](https://www.openstreetmap.org/copyright/en.html)
