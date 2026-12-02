# b333ps simulator — plan (round 1, for the owner to mark up)

You are **Beeps**. You deliver food orders by car around **Pawtucket, Providence and East Providence, Rhode Island**.
It is a 3D game that takes its **career and its look from Schedule I** and its **driving from Crazy Taxi**.

Status (2026-12-01): planning, and **stage 0 is built for the owner to try**: one car on a test lot at
`/b333ps/lot.html` (not linked from anywhere). Its panel changes every number that decides the feel while you drive.
**Beeps is modelled** (from the owner's photo, by code: `/b333ps/beeps.html` turns him round, standing, walking and driving), for the owner to correct.
The owner said "keep going" (2026-12-01), so stage 1 has begun: **Pawtucket can be driven** at `/b333ps/city.html` (its real streets from OpenStreetMap, compressed by the road tool; about 2,000 buildings laid along them; the river, its banks and bridges; a corner map). **Traffic is in** (traffic.js: about 26 cars near you, on the right-hand side, braking for you). **Measured** (tools/b333ps_perf.mjs, a phone-sized page with the processor four times slower): a tick of the whole city's rules has a median of 2.5 ms, and the city is 31 draw calls and 91,000 triangles. The graphics chip's time can not be measured in a headless test, so stage 1's proof ("30 fps on a phone") still needs a real phone: the owner's. The driving is still the owner's to tune. Next: stage 2 (Beeps on foot, getting in and out, restaurants, doors, people). Section 13 lists the decisions made and the ones still open.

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
- **The day's last order is Maggie's.** When you have had enough, press **Call it a day** on the phone: an order
  comes in for Beeps's girlfriend. Finish what you are carrying, deliver hers, then drive home. The longer she
  waits, the angrier her texts and the smaller the day's bonus.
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
- **Police: tickets only** (owner, 2026-12-01). Speed cameras flash and send a fine; parking where you should not
  while you run a bag to a door can earn a ticket. No chases.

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
- **No replays and no bets** (the owner's word).

## 9. House rules

- The site's UI kit and button sounds for every menu and for the phone.
- **Keyboard, controller and touch, all three.** Controller follows the Nintendo layout. Touch: a steering pad, gas
  and brake, and a button for each action.
- **Stars** are the site's one currency. In-game dollars are the career's own score; at the end of each day a part
  is banked as stars (rate to be set). See section 13.
- **Saves:** on the device and on the account, never wiped without a backup.
- The Games switcher, a gate lane of its own, a design wiki page and a Learn Magepunk section.
- **Exceptions this game has from the house-rules test, by the owner's word:** no replays (and no clips), and no
  bets.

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

**Made (owner, 2026-12-01, second round):**
- **Maggie's order comes when the player chooses:** a "Call it a day" button on the phone brings it. Beeps finishes
  what he is carrying, delivers hers, then drives home.
- **Late to Maggie: she gets madder.** Her texts get angrier and the day's bonus shrinks. The day cannot end until
  she has her food.
- **Every order has a countdown.** Speedy, Normal or Slow decides the pay and the customer's rating; very late and
  the order is cancelled.
- **Maggie gets her own model** from an image the owner will send, as Beeps does.
- **The relay:** I may add one message type to it and redeploy it, when co-op is built.
- **No bets.** Watching live only. With "no replays", that is two named exceptions in the house-rules test, as
  Flatlands has.
- **Money:** dollars in the game; a part is banked as site stars at the end of each day (rate to be tuned).
- **Police: tickets only.** Speed cameras and parking tickets: fines, no chases.
- **Tone: all the way.** Rhode Island jokes on every block.
- **Address:** `/b333ps/`, named "b333ps simulator".
- **Businesses:** I propose a list (section 14) and the owner edits it.
- **Next:** build the driving prototype (stage 0) on a hidden test page.

**Made (owner, 2026-12-01, third round):**
- **The driving: "Good, keep it."** The car's numbers stay as they are.
- **Maggie wears blue jeans and trainers** below the sweatshirt.
- **Beeps and Maggie live together, in Pawtucket.** One home: her order, the day's last, is the drive back to it.
- **Hitting traffic: they crash and stop.** A car you hit spins out and sits in the road for a while, blocking it.
- **Next: stage 2**, Beeps on foot.

**Stage 2 is built (2026-12-01):**
- **On foot** (walker.js, PR 1678): get out when stopped (V / Y / Out), walk, Act (Z / A) gets back in beside the car.
- **An order, counter to door** (orders.js, brands.js, PR 1680): fourteen restaurants with their names on signs, the shared home on Cross Street, one order at a time: pick up at the restaurant door, hand over at the customer door, rated by the clock and paid by the distance. Every real name is in brands.js and a test keeps it so.
- **People on the pavements** (peds.js, PR 1681): twenty-four near you; they leap clear of the car and shout.
- **Found and fixed:** Beeps sank 20 cm into the ground in the city (one huge ground slab); the ground is laid in 100 m tiles.
- **Not built in stage 2:** interiors (the counter is the door); solid pedestrians; traffic stopping for pedestrians at corners.
- **Not measured:** whether the pay and the Speedy times feel right. Nobody has played an order yet.
- **Next: stage 3**, the phone: several orders offered, accept or refuse, countdowns on each, ratings and tips.

**Stage 3 is built (2026-12-02):** the phone (phone.js; rules in orders.js).
- **Offers:** up to three on the phone, a new one every 8 s, each waits 35 to 55 s and then goes. Accept one (one in hand at a time) or refuse. E / right shoulder / the Phone button. The world does not stop while the phone is out.
- **Countdown:** Speedy (pays 1.5x, 5 stars), Normal to 1.5 times the Speedy time (1x, 4 stars), Slow to 2.2 times (0.6x, 2 stars, half the tip), then cancelled (1 star; with the bag in hand you pay half its fare).
- **Rating:** the average of the last twenty customers' stars. It gates nothing yet.
- **Tips:** with the bag in the car, a near miss ($0.50), a drift or a jump add to the tip, to $10 an order; a crash spills it and costs nothing else.
- **Not built in stage 3:** stacked orders (gear, stage 5); the rating gating the best orders; "Call it a day" (stage 4).
- **Not measured:** every number above is a first guess; nobody has played it.
- **Next: stage 4**, the day: Call it a day, Maggie's order, home, sleep, ranks, saves.

**Stage 4 is built (2026-12-02):** the day (day.js; the rules of its end in orders.js).
- **Call it a day** is at the foot of the phone, pressed twice. The offers stop; the order in hand is finished first; then Maggie texts her order, from a restaurant to home.
- **Maggie:** her order is never cancelled. Her mood turns at 1, 1.5 and 2.2 times its Speedy time (Happy, Annoyed, Mad, Furious), with a text each time. The bonus is a quarter of the day's earnings times 1, 0.6, 0.3 or 0. She stands at the door of home.
- **Home** ends the day: a screen adds it up; Sleep saves and starts the next day.
- **Rank:** experience 10 / 6 / 3 for a Speedy / Normal / Slow delivery, 2 more with a tip, 5 for getting home; 24 steps, the first needs 40 and each later one 15 more. Rank unlocks nothing yet.
- **The save** is in this browser only (`b333ps_save_v1`: day, dollars, experience, deliveries, the last twenty stars), written on sleeping. A day left unfinished is lost on leaving the page.
- **Not built in stage 4:** banking dollars as stars (the rate is the owner's to set); the save on the account; an apartment to walk into; unlocks by rank.
- **Not measured:** all the numbers above are first guesses.
- **Next: stage 5**, vehicles and gear.

**Owner, 2026-12-02:** $10 of the day banks one star; a new save starts in the tired hatchback (the skateboard, bicycle and moped are cheap side rides, better cars come with rank); rank puts a thing in the shop and dollars buy it.

**Stage 5 is built (2026-12-02):** vehicles and gear (garage.js).
- **The garage** is on the day's screen, before Sleep: buy, or choose tomorrow's ride. Nothing is kept until Sleep.
- **Vehicles** (rank step, price, top speed): Skateboard (New Driver 1, $20, 20 mph), Bicycle (New Driver 2, $60, 31), Moped (Regular 1, $250, 51), Tired Hatchback (yours, 85), Nana's Sedan (Reliable 1, $900, 94), Hot Hatch (Hustler 2, $2,500, 103), Cranston Cruiser (Top Dasher 1, $6,000, 116), The Quahog (Local Legend 3, $15,000, 130). Each is the same car physics with other numbers and another size. The hatchback changes no number: it is the car as approved.
- **Open vehicles** show Beeps riding. The app allows a skateboard 2.6 times the drive time, a bicycle 1.9, a moped 1.35.
- **Gear:** Hot Bag (New Driver 3, $80: Slow and cancelled come a quarter later), Phone Mount (Regular 2, $150: a second order may be accepted and waits behind the first), Bungee Cords (Reliable 2, $300: a crash spills half the tip).
- **The save** now also holds what is owned, ridden and carried. A save from before the garage owns the hatchback.
- **Not built in stage 5:** crediting stars to the account (the rate is set and `starsFor` computes it; the crediting is stage 9); the Tune panel does not edit another vehicle's own numbers; the two-wheelers are four-wheel physics drawn on two wheels and do not lean; no engine sounds.
- **Not measured:** every price, rank and vehicle number is a first guess. Nobody has ridden any of them.
- **Next: stage 6**, Providence and East Providence.

**Stage 6 is built (2026-12-02):** Providence and East Providence (regions.js; data/providence.json, data/eastprov.json).
- **Each region is a map of its own**, about a mile and a half across, made by the same road tool. One map is loaded at a time.
- **The roads between them:** a sign over the road and a green mark on it. Driving onto the mark loads the next region. Pawtucket to Providence is I-95; Providence to East Providence is I-195; Pawtucket to East Providence is Route 114.
- **Rank opens a region:** Providence at Regular 1 (step 3), East Providence at Reliable 1 (step 6). A shut road says which rank.
- **The day crosses with you** (money, deliveries, rating). An order in hand is for that region's doors, so the road is refused until it is done.
- **Home stays in Pawtucket.** Every morning starts there. Maggie's order, called in another region, is picked up there and carried home by the road; its time allows 75 s more.
- **Providence:** tall downtown, 36 cars, 32 people, 26 restaurants (15 its own; Al Forno pays 2.5 times). Landmarks: the State House, the Superman Building, the mall, the station, Brown, the Big Blue Bug, the arch on Atwells Avenue.
- **East Providence:** low and wide, 18 cars, 17 restaurants (6 its own), and 46 potholes (Pawtucket has 10, Providence 8). A pothole at speed knocks the car back and shakes 50 cents out of the tip.
- **Not built in stage 6:** hills (the maps are flat, so College Hill is not steep); an order from one region to a door in another; the highway itself (the road ends at the mark); a rotary; the save does not remember which region you were in (loading the page again is the morning in Pawtucket, and the day so far is lost, as before).
- **Approximate:** three landmark positions were placed from memory (the mall, the arch, Weaver Library). The restaurants are put in shops by code, not at their real addresses. The restaurant list is still the draft in section 14.
- **Not measured:** the ranks, counts, the 75 s and the pothole's cost are first guesses. Nobody has driven either region. Phone performance in Providence (2,700 buildings) is not tried.

**Stage 7 is built (2026-12-02):** tickets, weather and events (law.js, sky.js).
- **Speed cameras:** a yellow box on a pole by a main street, a yellow square on the map. Pawtucket has 3, Providence 7, East Providence 2. Past one faster than about 36 mph the screen flashes and a fine is taken: $4 plus 20 cents for each mph over 25, at most $15. One fine a pass.
- **Parking:** a car left in the travel lanes of a main street, or on the highway, while Beeps walks: warned at once, a $8 ticket after 15 s, once. The kerb strip and every side street are free. A skateboard or bicycle is never ticketed.
- **Fines come out of the day:** a "Tickets" row on the day's screen, off the total that is saved. Maggie's bonus is on what was earned. Money never goes below zero. Fines cross between regions with the day.
- **Weather** runs on the day's own ticks and is decided by the day's number. Day 1 is dry; about 3 days in 10 are dry; a wet day has one kind (rain half the time, fog and snow a quarter each) in spells of 60 to 110 s with 70 to 160 s clear between.
  - Rain: tyres hold 0.5, you see 300 m, orders pay 1.25 times, the app allows 1.1 times the drive.
  - Fog: you see 115 m, pay 1.1 times, 1.15 times the drive.
  - Snow: tyres hold 0.3, you see 220 m, pay 1.5 times, 1.3 times the drive.
  - Wet tyres are measured: the stop from 56 mph is 13 m dry, 18.5 m in rain, 24 m in snow; full lock at 45 mph turns 1.57, 1.22 and 0.75 rad/s. The car's own numbers are not changed: the wet lies over them.
- **Events**, 60 to 90 s each with 100 to 200 s between: a **dinner rush** (pay 1.5 times, the next offer in 3.2 s not 8) and a **speed trap** (a cruiser by a main street, announced with its street, blinking blue on the map; it fines like a camera).
- **Each begins and ends cleanly:** when a spell ends the fog, light, sky colour and tyres are exactly what they were (tested); sleeping ends whatever was on.
- **Not built in stage 7:** chases (owner: never); a rotary; road works or closed streets; traffic and people do not react to weather; no sound for rain; the cruiser is not solid; night.
- **Not measured:** every fine, limit, length and multiplier above is a first guess. Nobody has played with any of it.

**Stage 8 is built (2026-12-02):** played together (coop.js, coopmode.js; the relay's new `say` message).
- **The door:** "Play together" on the panel, or `/b333ps/city.html?coop=1`. Signed-in players make a room or join one by its code or link. 2 to 4 players, each on their own screen.
- **No "start":** whoever is in the room is in the city. Anyone comes or goes at any time. A Room button beside the map shows the code, the link and who is here.
- **One city:** each browser runs its own vehicle and says where it is 15 times a second; the others are drawn a moment behind, smoothed. Each has a name overhead and a light blue dot on the map. Other players' vehicles are solid, and traffic brakes for them.
- **The orders are shared:** in each region the lowest seat still taking orders makes the offers; the others see the same list and ask for one, and it is given once. "Someone else took that one" is the answer to a lost race. Refusing while following only hides the offer on your own phone.
- **The sky is shared:** everyone has the host's day number and clock, so weather, rushes and speed traps happen for all at once.
- **Your own:** money, rating, rank, save, tickets, and the end of your day (Maggie's order is yours alone).
- **Regions:** driving to another region reloads the page, which joins the room again by itself. Players in other regions are not drawn; the room panel says where they are.
- **A drop:** the page joins again by itself.
- **The relay:** one message added, `say`: passed on as it is to the other members (at most 6,000 characters, 60 a second each). Descent and Flatlands do not use it and are unchanged. It needs its redeploy before co-op works on the live site.
- **Not built in stage 8:** traffic and people on the pavement are each browser's own (two players do not see the same other cars); a crash between two players is felt differently on each screen (on yours the other's vehicle is the solid one, and it can shove you); no shared pot or team bonus; no chat; Beeps's model is not drawn for other players (a plain figure is).
- **Not measured:** how it feels on a slow connection. Only two browsers on one machine have been tried.

**Stage 9 is built (2026-12-02):** watching live, stars, the account's save, the house rules.
- **Owner, 2026-12-02:** the game goes public with the real business names as they are (the trademark point was raised once more and this was the answer). Banked stars do not spend the dollars: both are kept.
- **Public:** in the Games switcher, on the home page and in the sitemap. `/b333ps/` is the door (it leads to `city.html` and passes on what it was asked). The page has the site's gear; leaving with a day unslept asks first.
- **Stars:** sleeping banks one star for every $10 of the day (the day's screen says how many), and the dollars stay in the game. Signed in, the wallet goes to the account.
- **The account's save:** signed in, sleeping keeps the career on the account (`b3:<user>:save`, with the one before it kept one step back). On loading, a device that is behind takes the account's save up and keeps what it held under `b333ps_save_prev_v1`. The account never takes an older save. Further on means more experience, then a later day.
- **Watched live:** a signed-in player's drive is on friends' Watch lists ("Driving in b333ps simulator, Pawtucket, 3 delivered"). The watcher's page shows the player's vehicle where it was a moment ago, with the player's dashboard line, money, green mark and weather; the player on foot is a plain figure. It follows the player to another region. Friends only. Nothing on the watcher's page can be pressed, and none of the watcher's own career is touched.
- **No replays and no bets** (owner, 2026-12-01): held by `OWNER_OFF` in the house-rules test, as Flatlands is.
- **Signed out:** none of the account's code is fetched; stars stay on the device.
- **Not built in stage 9:** the camera stays on the parked vehicle while the watched player walks; a watcher sees their own traffic and pedestrians, not the player's; a watcher does not see the player's co-op partners; a day in progress is still lost on reloading (only slept days are saved); the Tune panel still says "send the numbers to me", which is a leftover from the prototype.

**Stage 10, the pages, is built (2026-12-02):**
- **Design wiki:** `/designwiki/#/b333ps`, built from the game's own modules: orders, regions, ranks, vehicles, gear, Maggie, tickets, weather and events, the numbers. It says the numbers are first guesses.
- **Learn Magepunk:** a b333ps simulator section (a day, driving, trouble, the career, playing together). Its numbers are held against the game by a test.
- No real business name is written in either page's source: the wiki reads them from brands.js.
- The game page's panel no longer says "send the numbers to me".
- **Not done: tuning from play.** Nobody has played. Every price, rank, fine, pay rate, clock and count is still a first guess, and phone performance has not been tried. This is the one part of the plan that needs the owner or testers.

**After the plan (2026-12-02), from the owner playing on an iPhone:**
- **A held pedal no longer selects its word**, and the brake pedal says "Reverse" when the car is stopped (PR 1692).
- **The day in hand is kept.** Every two seconds, when the page is hidden or left, and before another game is gone to, this browser keeps the day (`b333ps_day_v1`: the region, where the vehicle is, the money, the day's counts, the order in hand and the one stacked behind it, Maggie's order, a day's screen not yet slept on). A page that is reloaded, closed or dropped by a phone opens there. It is for the save's own day: sleeping, or a further save from another device, drops it. What was bought on the day's screen is still not kept until Sleep. On foot when it was kept, Beeps is back in the vehicle. The phone's offers are not kept: new ones come.
- **A watcher's camera goes with the player on foot** (it stayed on the parked vehicle).

- **Businesses:** build with the draft list in section 14; the owner corrects it on seeing the names in the city.
- **Landmarks:** looked up and fixed (done: 12 of them, at their real coordinates), with more the owner would know.
- **The phone:** not tried yet.

**Still open:**
1. Which street the home is on.
2. The rate at which dollars become stars.
3. How it runs on a real phone.

## 14. Businesses: a first list for the owner to edit

Written from what I know of the area, not checked against today's listings: some may have closed or moved. Cross out
what you do not want and add what is missing. Each is a pickup; customers are homes, dorms, offices and the hospitals.

- **Everywhere:** Dunkin' (several: it would not be Rhode Island otherwise), McDonald's, Wendy's, Taco Bell, Popeyes,
  Chipotle, Domino's, Honey Dew Donuts, Newport Creamery, a Del's Lemonade cart that moves.
- **Pawtucket:** Modern Diner, Garden Grille, Rasoi, Stanley's Famous Hamburgers (Central Falls, just over the
  line), a Chinese takeout and a pizza shop on Main Street (which ones is yours to say).
- **Providence:** Olneyville New York System (hot wieners), Haven Brothers (the truck by City Hall), Caserta
  Pizzeria and Angelo's on Federal Hill, Antonio's Pizza and East Side Pockets on Thayer Street, Baja's, Harry's
  Bar & Burger, PVDonuts, Knead Doughnuts, Seven Stars Bakery, Den Den Korean Fried Chicken, Kabob and Curry,
  Wes' Rib House, Al Forno (the fancy order with the big tip).
- **East Providence:** Madeira and O Dinis (Portuguese), Uncle Tony's Pizza, Miller's Roast Beef, Chelo's, Avenue N.

## Sources

- Schedule I: [Steam](https://store.steampowered.com/app/3164500/Schedule_I/), [OpenCritic](https://opencritic.com/game/19422/schedule-i), [PC Gamer](https://www.pcgamer.com/games/sim/you-may-act-like-walter-white-and-look-like-rick-and-morty-but-this-drug-dealer-sim-blowing-up-on-steam-isnt-just-a-goofy-meme-game), [80.lv](https://80.lv/articles/an-action-simulation-game-where-you-build-a-drug-empire-tops-several-steam-charts), [ranks: Dot Esports](https://dotesports.com/indies/news/schedule-1-ranks-in-order-all-ranks-listed), [ranks: Prima Games](https://primagames.com/tips/what-does-each-level-unlock-in-schedule-1)
- Crazy Taxi: [Sega Retro](https://segaretro.org/Crazy%20Taxi), [Wikipedia](https://en.wikipedia.org/wiki/Crazy_Taxi_(video_game)), [the PS2 manual](https://www.segaretro.org/images/e/eb/CrazyTaxi_PS2_US_Manual.pdf), [MobyGames](https://www.mobygames.com/game/3575/crazy-taxi/)
- Rapier: [the vehicle controller](https://rapier.rs/javascript3d/classes/DynamicRayCastVehicleController.html), [determinism](https://rapier.rs/docs/user_guides/javascript/determinism), [the snapshot restore report](https://github.com/dimforge/rapier/issues/910)
- Assets: [Kenney Car Kit](https://www.kenney.nl/assets/car-kit), [Kenney City Kit Suburban](https://kenney-assets.itch.io/city-kit-suburban), [Quaternius](https://gamefromscratch.com/quaternius-free-3d-assets/)
- Map data: [OpenStreetMap copyright and licence](https://www.openstreetmap.org/copyright/en.html)
