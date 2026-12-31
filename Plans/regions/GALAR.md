# Galar: notes

SWORD and SHIELD, with the Wild Area, the Isle of Armor and the Crown Tundra. Researched on 2026-12-28 and 29.
Everything here is told in our own words. What we could not confirm says **unsure**.

## Decisions we made
What the owner has settled is marked **(owner)**. The rest are our defaults: a builder can work from them, and the owner may change any. The open ones are listed last.

- **Any order (owner).** Galar opens with all the other later regions when SINNOH's League is won. Nothing here needs, names or counts on another of them.
- **One path inside (owner).** Inside Galar there is one set order, and after every gym stands a choke point that cannot be passed until its leader is beaten, with no way round. The open Wild Area is cut at one spot, the bridge N of NORTH LAKE MILOCH. All of them are in the table "Choke points" below.
- **Arrival (the ship is the owner's, the town ours):** by the S.S. ANNE at **HULBURY**, Galar's true harbour, with your whole team. Her captain stands on the docks and sails back to KANTO. At first the only way on is the train to WEDGEHURST: GALAR MINE NO. 2, ROUTE 5 and the stadium are shut, and the train sells no other stop.
- **Starter:** MAGNOLIA, with SONIA beside her, gives GROOKEY, SCORBUNNY or SOBBLE in the laboratory in **WEDGEHURST**.
- **Why you are here:** LEON gives the visiting CHAMPION a wild card into the Gym Challenge. HOP is the one who starts out new. The retold scenes are at the head of part 6.
- **Order of play (fixed):** WEDGEHURST, POSTWICK, the WEALD, ROUTE 2, the south Wild Area, MOTOSTOKE, ROUTE 3, TURFFIELD, HULBURY, GALAR MINE NO. 2, MOTOSTOKE's gym, the north Wild Area, HAMMERLOCKE, STOW-ON-SIDE, BALLONLEA, CIRCHESTER, SPIKEMUTH, HAMMERLOCKE's gym, WYNDON and the Cup, then ETERNATUS and LEON; after that the giants and the two wolves, then the Isle of Armor, then the Crown Tundra.
- **The Isle of Armor and the Crown Tundra** are the last two stretches of the one path. The Isle opens after HOP's last battle in the WEALD: SONIA hands you the ARMOR PASS. The Tundra opens after MUSTARD's battle in earnest: he hands you the CROWN PASS [ours: who gives them]. Nothing is bought.
- **No levels are set (owner).** Foes are level with your strongest or 1 or 2 above. The numbers here are the game's own and only show who is the stronger. The badge caps on catching are dropped.
- **Wild POKéMON:** the source's tables are the common part. Each place also has its fakemon **(owner: at least one everywhere)**, written "Fakemon (ours, rare)". Natives the game only gives or evolves have places of ours (part 8, "Natives with no wild home").
- **Both versions:** one game, so what only Sword or only Shield has is all here.
- **Legendaries live here:** ETERNATUS, ZACIAN, ZAMAZENTA, KUBFU and URSHIFU, ZARUDE (FOREST OF FOCUS), REGIELEKI, REGIDRAGO, GLASTRIER, SPECTRIER, CALYREX and the three Galarian birds.
- **Legends whose home is elsewhere are fought here, never kept.** One home for each: REGIROCK, REGICE and REGISTEEL are HOENN's, REGIGIGAS is SINNOH's, COBALION, TERRAKION, VIRIZION and KELDEO are UNOVA's, and so on for all 47 behind the MAX LAIR's last door. They wake, fight, and go back to sleep or run off; the scene counts and its prize is an item. COSMOG, POIPOLE and TYPE: NULL are ALOLA's, so those three gifts become something else. What to change is under part 8, "Us".

**For the owner to decide** (our default in brackets)
- Dynamax as a full system or only a bigger battle at set moments (a bigger battle).
- How much of the Wild Area's weather, WATTS, dens, curry and the DYNAMAX ADVENTURES is built (the zones, their weather and standing strong ones first; dens and the lair as single battles; curry last).
- Who holds the shared gyms, BEA or ALLISTER and GORDIE or MELONY, and which rival trains at the dojo, KLARA or AVERY (BEA and GORDIE lead, ALLISTER and MELONY take the rematches; both rivals).
- ZACIAN and ZAMAZENTA, GLASTRIER and SPECTRIER, REGIELEKI and REGIDRAGO: one of each pair or both (both, the second once the first is done).
- Whether legends from other regions stay "fought, not kept" here, and what is given in place of COSMOG, POIPOLE and TYPE: NULL (yes; the presents in part 8, "Us").
- What stands in for SPIRITOMB's "speak to 32 other players" (speak to 32 different people in the Wild Area and the Crown Tundra).
- The locks marked [ours] in the table "Choke points", and the order of PEONY's clues: the king, the titans, the birds (as written there).

## What stands
The people, trainers and story are written: `tools/regions/GALAR` (132 places, 261 maps, 242 trainers, 53 story steps). The region is shut to
players (`open: false`). `galar_story_test`, `galar_ground_test` and `galar_legends_test` hold it. Where these notes left a choice open:

- **Journey.** You arrive by ship in HULBURY. "Your home" is a guest house that DOT keeps. Trains end at the MEETUP SPOT until you are signed up. The first visit's wolf is ZACIAN; ZAMAZENTA goes with HOP.
- **Gyms.** BEA and GORDIE lead, ALLISTER and MELONY come after the League. BEDE takes over BALLONLEA, MARNIE SPIKEMUTH. The CHAMPION CUP is one match at a time. The BATTLE TOWER is four trainers and then LEON, daily.
- **Giants.** Dynamax is a bigger battle at set moments. Dens are single battles that come again. WATTS are money and gifts instead.
- **Legendaries.** ZACIAN, ETERNATUS, ZARUDE, REGIELEKI, REGIDRAGO, GLASTRIER, SPECTRIER, CALYREX and the three birds come along whether caught or beaten. Both of each pair can be had. REGIGIGAS, the swords, the ULTRA BEASTS and other regions' legendaries in the MAX LAIR are fought, not kept. ZAMAZENTA keeps its ring, because nobody could get one here.
- **Isle of Armor.** KUBFU becomes URSHIFU at the scroll; a second KUBFU waits at the other tower. One DIGLETT to a zone, and DAN and DORA pay for them.
- **Crown Tundra.** You plant one carrot, in the snow or by the graves, and later both horses can be had. CALYREX joins after the ride.
- **Gifts.** MASTER BALLS from MAGNOLIA, PEONY and SONIA; EEVEE at the MEETUP SPOT, TOXEL on ROUTE 5, SPIRITOMB at 108 caught.

Still to do when it opens: the seven rows of HOOPA's rings leave `legendaries_postgame.js` (and join RETIRED there), `open: true`, the credits.

## Choke points
The one path, step by step. Fights the region is built round are in bold. `tools/regions/GALAR/chokes.json` says the same with every road, and `node tools/regions/chokes.mjs GALAR` proves that nobody gets past. **[ours]** marks what we invented.

- **What you bring opens nothing.** Field moves learned elsewhere do nothing here. Galar has one of its own, the bike on water, from ROUTE 9 on (after step 12). A bicycle from elsewhere rides on land only. An ESCAPE ROPE goes back to the mouth you came in by.
- **Taxi and trains.** The Flying Taxi goes only to towns where you have been in play. **[ours]** Trains sell only stations you have reached: WEDGEHURST from the first day, the MEETUP SPOT and MOTOSTOKE with the endorsement, HAMMERLOCKE and WYNDON once you have walked in.
- **Never shut in.** HULBURY, its CENTER, the captain and the train to WEDGEHURST are open from the first day to the last. The trains back from the Isle and the Tundra always run.
- **A place met twice** in another state (the altar, the pitch in WYNDON, the summit, the dojo's back court) has a name of its own in the table.

| After whom | Shut road | What stands there | What opens it | Other ways round, and what shuts them |
|---|---|---|---|---|
| 1 MAGNOLIA and SONIA: the starter (WEDGEHURST) | POSTWICK to SLUMBERING WEALD | The wooden gate W of POSTWICK, with a WOOLOO butting at it and HOP's family watching it | HOP's first battle in the garden; then the gate is found broken | None: the wood joins POSTWICK only |
| 2 the wolf in the fog (SLUMBERING WEALD) | WEDGEHURST to ROUTE 2 | SONIA's YAMPER sits across the foot of the N stair: her grandmother is not at the lake house yet [ours] | Coming back out of the wood with LEON | None: ROUTE 2 joins WEDGEHURST only |
| 3 MAGNOLIA, HOP and LEON at the lake house (ROUTE 2) | WEDGEHURST to MEETUP SPOT | The ticket gate in WEDGEHURST station: no seat inland without a letter for the Gym Challenge | LEON's letter | HULBURY station asks for the same letter and sells only WEDGEHURST before it; no road leaves the S valley on foot (mountains and lake) |
| 4 signing up and the opening ceremony (MOTOSTOKE) | MOTOSTOKE to ROUTE 3 | The W gate of MOTOSTOKE, kept shut by League staff until the season is open | The ceremony in the stadium | The E gate to the OUTSKIRTS waits for NESSA, the bridge N of NORTH LAKE MILOCH for KABU |
| 5 BEDE in GALAR MINE (GALAR MINE) | GALAR MINE to ROUTE 4 | BEDE stands in the N mouth of the mine | Beating him | None: the ledge over ROUTE 3 only drops back S; TURFFIELD's other road, ROUTE 5, waits for MILO at both ends |
| 6 **MILO** (TURFFIELD) | TURFFIELD to ROUTE 5 | League staff with a barrier on the stone bridge E of TURFFIELD | The GRASS BADGE | The HULBURY end of ROUTE 5 has the same barrier under its arch. HULBURY itself can be reached by train, but the doors of its stadium stay shut until the GRASS BADGE, and its mine until NESSA is beaten |
| 7 **NESSA** (HULBURY STADIUM) | HULBURY to GALAR MINE NO. 2 | TEAM YELL stand in the mine's mouth on the E side of HULBURY | The WATER BADGE and the dinner with ROSE | The mine's other end: MOTOSTOKE's E gate is shut until the WATER BADGE. By train you can be in MOTOSTOKE early, but KABU is not in his gym: he is in this mine |
| 8 BEDE, TEAM YELL and KABU in the mine (GALAR MINE NO. 2) | MOTOSTOKE to MOTOSTOKE STADIUM | The challengers' door in MOTOSTOKE STADIUM is locked; a card says that KABU is training in the mine [ours] | Driving TEAM YELL off with KABU | None: his hall and the pitch have that one door |
| 9 **KABU** (MOTOSTOKE STADIUM) | NORTH LAKE MILOCH to MOTOSTOKE RIVERBANK | A barred timber gate at the S end of the wooden bridge, with League staff: the N half of the Wild Area is for three badges [ours] | Three badges; MILO, NESSA and KABU swing it open and wave you off | The river beside it: the bike does not float before ROUTE 9, and a weir under the bridge stops a swimmer anyway [ours]. ROUTE 5's bridge passes high over with no way down. The railway sells no ticket to HAMMERLOCKE before you have walked in. HAMMERLOCKE's S gate has a guard who wants the same three badges |
| 10 **BEA or ALLISTER, then BEDE at the mural** (STOW-ON-SIDE) | STOW-ON-SIDE to GLIMWOOD TANGLE | A steward and a rope across the path right of the stadium: stone is falling from the old mural [ours: the steward] | The badge, then beating BEDE at the mural; the wall has come down and the path is safe | None: canyon cliffs on both sides, and GLIMWOOD TANGLE and BALLONLEA are a dead end with no other road |
| 11 **OPAL** (BALLONLEA) | HAMMERLOCKE to ROUTE 7 | A crowd packed under the E gate of HAMMERLOCKE | Five badges: OPAL walks through it to fetch BEDE and it parts | ROUTE 7 joins else only ROUTE 8, which lies behind it, and the ROUTE 9 TUNNEL, which is shut at both ends until PIERS is beaten |
| 12 **GORDIE or MELONY** (CIRCHESTER) | CIRCHESTER to ROUTE 9 | A snowdrift as high as the roofs fills the SE gate of CIRCHESTER [ours] | The badge: the leader's own POKéMON clears it after the match | The ROUTE 9 TUNNEL is shut at both ends until PIERS is beaten, and TEAM YELL hold the E half of ROUTE 7. No water leads to the bay from anywhere but ROUTE 9, and the bike floats only from there on |
| 13 **PIERS** (SPIKEMUTH) | SPIKEMUTH to ROUTE 9 TUNNEL | The great shutter of SPIKEMUTH, down across the tunnel's E end | The DARK BADGE: PIERS has it raised | Back over the bay and by CIRCHESTER you can walk to HAMMERLOCKE, but the doors of its stadium stay shut until seven badges. The tunnel's mouth on ROUTE 9 is behind the same shutter, and TEAM YELL sit before its W end on ROUTE 7 |
| 14 **RAIHAN** (HAMMERLOCKE STADIUM) | HAMMERLOCKE to WHITE HILL STATION | The platform gate for the N train in HAMMERLOCKE station | Eight badges | None on foot: no road leaves HAMMERLOCKE N. No station sells WYNDON before you have walked in from ROUTE 10, and the taxi flies only where you have been |
| 15 **MARNIE and HOP: the semi-finals, then ERIC** (WYNDON STADIUM) | WYNDON to ROSE TOWER | The monorail is stopped on OLEANA's order | Winning both matches; only that evening is ERIC in town with the key, and he gives it up when he is beaten the third time | None: the tower's hill has no path |
| 16 **OLEANA on the roof** (ROSE TOWER) | WYNDON STADIUM to WYNDON STADIUM, the finals | The doors to the pitch: no finals before the Champion is back | Beating OLEANA; LEON comes back with you and the finals are called | None: the pitch has the one tunnel |
| 17 **BEDE, NESSA, BEA or ALLISTER, RAIHAN: the finals** (WYNDON STADIUM, the finals) | SLUMBERING WEALD to SLUMBERING WEALD, the altar | The gate at POSTWICK, nailed up since the first visit, and behind it the fog, which turns everybody round | The Darkest Day: HOP has the gate open and the fog lets you two through | None: the wood is a dead end |
| 18 the RUSTED SWORD and the RUSTED SHIELD (SLUMBERING WEALD, the altar) | HAMMERLOCKE STADIUM to ENERGY PLANT | RAIHAN and his people hold the stadium's lift and let nobody down | Coming back with HOP and the two relics | None: the plant has only that lift and the one up to the summit |
| 19 **ROSE** (ENERGY PLANT) | ENERGY PLANT to TOWER SUMMIT | ROSE stands before the second lift and has it locked | Beating him | None: nothing else climbs the tower, and the taxi does not land there |
| 20 **ETERNATUS** (TOWER SUMMIT) | WYNDON STADIUM, the finals to WYNDON STADIUM, LEON's match | The pitch in WYNDON is closed: no final while the sky is red and LEON is hurt | ETERNATUS caught, and three days gone | None: the match is only there |
| 21 **LEON** (WYNDON STADIUM, LEON's match) | SLUMBERING WEALD to SLUMBERING WEALD, after the League | The gate at POSTWICK is barred again and HOP has the key [ours: the key] | Being CHAMPION: HOP asks you to bring the relics back with him | None: the wood is a dead end |
| 22 to 29 SORDWARD and SHIELBERT at the altar, then the giants one by one | the pitch doors of TURFFIELD, HULBURY, MOTOSTOKE, then the laboratory in WEDGEHURST, then the pitch doors of STOW-ON-SIDE, BALLONLEA, CIRCHESTER, HAMMERLOCKE | The doors are shut; nothing goes on behind them before its turn [ours: the fixed order] | Each one done; HOP rings and names the next (after MOTOSTOKE it is SONIA who calls) | None: no giant wakes before its turn |
| 30 the giant of HAMMERLOCKE, and a stop at SPIKEMUTH (HAMMERLOCKE STADIUM, the giant) | ENERGY PLANT to TOWER SUMMIT, the brothers | The brothers have locked the lift from the plant to the summit | Calming the giant of HAMMERLOCKE; PIERS and MARNIE come along from SPIKEMUTH and the lift is opened | None: nothing else climbs the tower |
| 31 **SORDWARD, SHIELBERT and the first wolf** (TOWER SUMMIT, the brothers) | SLUMBERING WEALD to SLUMBERING WEALD, the other wolf | The other wolf's fog lies over the inner wood and turns everybody round | The wolf on the roof caught; HOP runs after the other one and calls you | None: the wood is a dead end |
| 32 **HOP, his best** (SLUMBERING WEALD, the other wolf) | WEDGEHURST to ARMOR STATION | A SLOWPOKE lies in the ticket gate of the Isle's platform in WEDGEHURST station and cannot be shifted | The ARMOR PASS: when the gate clicks the SLOWPOKE wakes, and runs or is caught | None: the Isle's sea touches no other water of Galar, and the taxi flies there only after a first visit |
| 33 **KLARA or AVERY at the station** (ARMOR STATION) | ARMOR STATION to FIELDS OF HONOR | KLARA or AVERY in the station's only door | Beating her or him | None: the station has the one door; the train back is free |
| 34 **MUSTARD tries you out** (MASTER DOJO) | FIELDS OF HONOR to SOOTHING WETLANDS | A student of the dojo with a white rope across the N bridge [ours] | The dojo's uniform | The river mouth W to COURAGEOUS CAVERN has the same rope until the third trial; off the beach a pack of SHARPEDO turns you back until a tower is climbed |
| 35 **the first trial: the three SLOWPOKE** (SOOTHING WETLANDS) | SOOTHING WETLANDS to FOREST OF FOCUS | A student's white rope between the first trees of the FOREST [ours] | Bringing HONEY the three uniforms | The river W to CHALLENGE BEACH, the cave mouth and BRAWLERS' CAVE are roped until the third trial; the sea has its SHARPEDO |
| 36 **the second trial: MAX MUSHROOMS and the rival** (WARM-UP TUNNEL) | MASTER DOJO to MASTER DOJO, the back court | The back doors of the dojo hall are barred | The three MAX MUSHROOMS in HONEY's pot | None: a cliff stands round the court. On the road itself the tunnel's N mouth to POTBOTTOM DESERT is choked with fallen rock until this trial is done [ours] |
| 37 **the third trial: KLARA or AVERY on the court** (MASTER DOJO, the back court) | SOOTHING WETLANDS to CHALLENGE BEACH | A white rope over the river path W of the WETLANDS [ours] | KUBFU at your side: MUSTARD has all the ropes taken in | The FOREST's W edge, both mouths of COURAGEOUS CAVERN and its river mouth in the FIELDS, BRAWLERS' CAVE, and the way up from TRAINING LOWLANDS to CHALLENGE ROAD are all roped; the sea has its SHARPEDO |
| 38 **KUBFU and MUSTARD in one of the towers** (TOWER OF WATERS) | CHALLENGE BEACH to HONEYCALM SEA | A pack of SHARPEDO turns every rider back a few squares off the shore, all round the Isle [ours: that no one gets past them] | URSHIFU at your side: the pack gives way | The same pack lies off the FIELDS, LOOP LAGOON, both sides of CHALLENGE BEACH and TRAINING LOWLANDS, so no shore lets you out |
| 39 HOP and the lost PETILIL (FOREST OF FOCUS) | HONEYCALM SEA to HONEYCALM ISLAND | COMBEE swarm round the landing of HONEYCALM ISLAND and let no one ashore [ours] | The sweet scent of the APPLIN tree on you | The island has the one landing; cliffs elsewhere |
| 40 the giant VESPIQUEN (HONEYCALM ISLAND) | none needed | - | - | Leads straight to 41: MUSTARD keeps his jacket on until URSHIFU has eaten the soup with MAX HONEY in it |
| 41 **MUSTARD in earnest** (MASTER DOJO, the back court) | WEDGEHURST to CROWN TUNDRA STATION | The ticket gate of the Tundra's platform in WEDGEHURST station | The CROWN PASS, which MUSTARD gives you [ours: that it is he] | None: the mountains S of POSTWICK have no way through, and the taxi flies there only after a first visit |
| 42 **PEONY** (CROWN TUNDRA STATION) | CROWN TUNDRA STATION to SLIPPERY SLOPE | PEONY and PEONIA quarrel in the station's only door | Battling him | None: the station has the one door; the train back is free |
| 43 the first adventure: SUICUNE (MAX LAIR) | SLIPPERY SLOPE to FREEZINGTON | PEONY has left his baggage sledge across the path S and wants to see the lair first [ours] | One trip into the lair, won or lost | None: a snow cliff on both sides of the path |
| 44 **CALYREX in the village** (FREEZINGTON) | FREEZINGTON to FROSTPOINT FIELD | The mayor keeps the barriers down at the ways out: something eats the fields at night [ours] | The wooden crown on the statue and the battle with CALYREX, who asks to be taken to the old plots | The S way and the E way both have the barrier; nothing else leaves the village but the path back N |
| 45 **GLASTRIER or SPECTRIER** (FREEZINGTON) | SNOWSLIDE SLOPE to TUNNEL TO THE TOP | A wall of old ice in the mouth of the TUNNEL [ours] | The horse breaks it as it runs home; you follow with the REINS | The side mouth in the alcove of SNOWSLIDE SLOPE is frozen shut the same way |
| 46 **CALYREX on its horse** (CROWN SHRINE) | GIANT'S BED to ROCK PEAK RUINS | The door of the ROCK PEAK RUINS is a blank slab with no riddle on it [ours] | The king is back, and the old writing on the first door shines; then its riddle | None: every temple has the one door, and the doors wake one after another |
| 47 **REGIROCK** (ROCK PEAK RUINS) | GIANT'S BED to IRON RUINS | The blank door of the IRON RUINS [ours] | REGIROCK beaten; then its riddle | None: one door |
| 48 **REGISTEEL** (IRON RUINS) | SNOWSLIDE SLOPE to ICEBERG RUINS | The blank door of the ICEBERG RUINS [ours] | REGISTEEL beaten; then its riddle | None: one door |
| 49 **REGICE** (ICEBERG RUINS) | GIANT'S BED to GIANT'S FOOT | Boulders marked with the titans' dots fill the gap E of GIANT'S BED [ours] | REGICE beaten: they roll aside | None: FRIGID SEA, ROARING-SEA CAVES and THREE-POINT PASS all lie behind GIANT'S FOOT, and none of them touches BALLIMERE LAKE; the boulders stand in the river as well |
| 50 **REGIELEKI or REGIDRAGO** (SPLIT-DECISION RUINS) | GIANT'S BED to GIANT'S BED, the great den | The great den in the ring of rocks is dark and closed | The first of the two caught; the other one's pattern may be lit afterwards | None: it is one pit |
| 51 **REGIGIGAS** (GIANT'S BED, the great den) | GIANT'S BED to BALLIMERE LAKE | The giant's sleep has tipped great slabs over the path and the river S [ours] | REGIGIGAS beaten: it lifts them before it goes back to sleep | Path and river are shut by the same slabs; OLD CEMETERY has only its N way; LAKESIDE CAVE and DYNA TREE HILL lie behind the lake |
| 52 **ARTICUNO, ZAPDOS and MOLTRES** (DYNA TREE HILL) | MAX LAIR to MAX LAIR, the wormholes | The lair's inner door: the scientist keeps it shut, and there is no note under PEONY's doormat yet | All three clues done; then the note | None: the lair has the one inner door |
| 53 the ULTRA BEASTS and NECROZMA (MAX LAIR, the wormholes) | the end of the path | - | - | Nothing lies behind it |

**Also shut by the same steps**
- By 3: the railway's inland stops, from HULBURY and WEDGEHURST alike.
- By 6: the E arch of ROUTE 5 in HULBURY; the doors of HULBURY STADIUM.
- By 7: the E gate of MOTOSTOKE to the OUTSKIRTS.
- By 9: the S gate of HAMMERLOCKE (three badges); tickets to HAMMERLOCKE.
- By 12: every water in Galar, because the bike floats only from ROUTE 9 on: AXEW'S EYE, LAKE OF OUTRAGE, the islands in the lakes, the lake and far shore of ROUTE 2, CIRCHESTER BAY.
- By 13: the doors of HAMMERLOCKE STADIUM (seven badges); both ends of the ROUTE 9 TUNNEL.
- By 14: tickets to WYNDON.
- By 21: the BATTLE TOWER.
- By 36: POTBOTTOM DESERT. By 37: BRAWLERS' CAVE, CHALLENGE ROAD, COURAGEOUS CAVERN, LOOP LAGOON, both towers. By 38: the four seas round the Isle.
- By 44: OLD CEMETERY and SNOWSLIDE SLOPE. By 49: ROARING-SEA CAVES, FRIGID SEA, THREE-POINT PASS. By 51: LAKESIDE CAVE and DYNA TREE HILL.

**Side things** hang behind the place they are in and have no order among themselves: ZARUDE in the FOREST OF FOCUS (from 35), VIRIZION in GIANT'S BED (from 44), COBALION at FRIGID SEA (from 49), TERRAKION in LAKESIDE CAVE (from 51), then KELDEO, the dens, the guardians, the second of each pair.

## Fly map: three pages
Each town's landing tile is in front of its CENTER. The taxi goes only to places where you have been.

| Page | Landing places |
|---|---|
| **GALAR** | WEDGEHURST, MOTOSTOKE (S CENTER), TURFFIELD, HULBURY, HAMMERLOCKE (S CENTER), STOW-ON-SIDE, BALLONLEA, CIRCHESTER, SPIKEMUTH, WYNDON (S CENTER); POSTWICK has no CENTER: before HOP's house |
| **ISLE OF ARMOR** | ARMOR STATION; the MASTER DOJO |
| **CROWN TUNDRA** | CROWN TUNDRA STATION; the MAX LAIR; FREEZINGTON has no CENTER: before PEONY's house, whose stove heals you |

The pictures: the main land is a tall page, N up, with the Wild Area in its middle; the Isle and the Tundra each have their own.

## How to read this
- **Sizes are our own estimates.** The real games are in 3D and no source gives squares. A "screen" is what a GBA shows:
  15 squares wide and 10 tall. A size written "3x5" is 3 screens wide and 5 tall, judged from the region map, the
  walkthroughs and pictures. Treat them as proposals for our maps, not facts.
- **Joins** are facts, from the location pages and the region map. Where those two disagree the map picture wins and the
  note says so.
- **Regional forms.** In the base game every ZIGZAGOON, LINOONE, PONYTA, RAPIDASH, WEEZING, STUNFISK, DARUMAKA,
  DARMANITAN, FARFETCH'D, CORSOLA, YAMASK, MEOWTH and MR. MIME below is the **Galarian** one. SLOWPOKE is Galarian on the
  Isle of Armor. Unsure: whether each of these in the Isle's and Tundra's dens or trades is the plain form.
- **Sword / Shield.** Where the two games differ both are given. We are one game, so we can use both.
- **"Bike on water"** means the ROTOM BIKE after its second upgrade (given on ROUTE 9, so after CIRCHESTER's badge). It is Galar's SURF. There is no
  other field move in the region: no CUT, no STRENGTH, no FLASH. FLY is the Flying Taxi (a CORVIKNIGHT with a cab).
- **Levels** are the game's own. In our post-game foes are level with your strongest, or 1 or 2 above, so read them only
  as "who is stronger than whom".
- **Fire Ash:** each place says whether the fan game has a map of it. The table is near the end.
- Items: a number after an item is how many lie there. "Hidden" ones need the ITEMFINDER's kind of searching.

### Kinds of place
| Part | Places |
|---|---|
| Towns and cities | POSTWICK, WEDGEHURST, MOTOSTOKE, TURFFIELD, HULBURY, HAMMERLOCKE, STOW-ON-SIDE, BALLONLEA, CIRCHESTER, SPIKEMUTH, WYNDON (11), and FREEZINGTON in the Tundra |
| Routes | 1 to 10, and ROUTE 9 TUNNEL |
| Caves, woods | SLUMBERING WEALD, GALAR MINE, GALAR MINE NO. 2, GLIMWOOD TANGLE, MOTOSTOKE OUTSKIRTS |
| Buildings of note | MEETUP SPOT, WHITE HILL STATION, WYNDON STADIUM, ROSE TOWER / BATTLE TOWER, the ENERGY PLANT and TOWER SUMMIT |
| Wild Area | 17 zones (and the MEETUP SPOT) |
| Isle of Armor | 16 zones, MASTER DOJO, the TOWER OF DARKNESS and the TOWER OF WATERS |
| Crown Tundra | 15 zones, FREEZINGTON, MAX LAIR and four temples |

## Galar at a glance
- A long, thin land modelled on Great Britain **turned upside down**: the farm country is in the south, the capital in the
  far north. North is up on our grid. You walk from the bottom to the top, with two loops west and two east.
- One **railway** runs the length of it: WEDGEHURST, the Wild Area's MEETUP SPOT, MOTOSTOKE, HULBURY, HAMMERLOCKE,
  WHITE HILL, WYNDON, and, in the DLC, the ARMOR STATION and the CROWN TUNDRA STATION from WEDGEHURST.
- **POKéMON battling is the national sport.** The Gym Challenge is a season with sponsors, uniforms with a number,
  stadiums full of a singing crowd, and a Champion Cup instead of an ELITE FOUR. You need a letter of endorsement.
- **Dynamax:** at a power spot (stadiums and dens) a POKéMON grows to a giant for three turns. Some have a Gigantamax
  form. The energy comes up from the ground, from ETERNATUS under HAMMERLOCKE.
- Every town has a CENTER with the shop inside it, a second counter, a move reminder and name rater, and a Rotomi machine
  (boxes, ID lottery, jobs for POKéMON called Poke Jobs).
- What gives it its look: stone walls and hedges, sheep (WOOLOO) on green hills, brick mills with cogwheels, castle walls,
  half-timbered houses, brass bands, tea, curry, football scarves, red phone and letter boxes.


# Part 1: the main land

## The shop every CENTER has
All CENTERS sell the same first list, which grows with your badges: POKé BALL 200, GREAT BALL 600, ULTRA BALL 800, POTION
200, SUPER POTION 700, HYPER POTION 1500, MAX POTION 2500, FULL RESTORE 3000, the five one-status cures 200 each, FULL
HEAL 400, REVIVE 2000, REPEL 400, SUPER REPEL 700, MAX REPEL 900, POKé DOLL 300. Below, "second counter" means what a town
has besides it. Stadium lobbies and stations sell smaller parts of the same list, and stations have a drinks machine (FRESH
WATER 200, SODA POP 300, LEMONADE 350). Camp food for curry is sold in lobbies and by people in the Wild Area.

## POSTWICK
**Joins:** N to ROUTE 1; W, through a broken gate, to SLUMBERING WEALD. Nothing else.
**Size (our estimate):** 3x3. Two big homes and a lane, with fields between.
**Look:** the greenest corner of Galar. Ploughed and walled fields, WOOLOO grazing, moss on dry-stone walls, a windmill, a
barn with a silo, red-roofed houses of brick and stone, haystacks. A dirt lane runs from your house in the west, east to
HOP's bigger house, and turns N there. The wooden gate to the Weald stands on the W side with a WOOLOO butting at it.
**Buildings:** your home (hall and kitchen with your mother;
your bedroom upstairs with the TV that shows LEON's match). HOP and LEON's home (bigger, with a garden that holds a small battle
court; the rest of the family lives here too). LEON's room holds the CHARMANDER you are given after you are Champion.
**People:** your mother; HOP; LEON on a visit; HOP's family.
**Trainers**
- Hop: Wooloo Lv3, Sobble Lv5 or Grookey Lv5 or Scorbunny Lv5
**Wild:** none.
**Items:** three MAX REVIVE from SONIA on the way to the Weald at the end; the MASTER BALL from PROFESSOR MAGNOLIA after you are Champion.
**Gate:** the Weald opens after HOP's first battle. It is shut off again after the first scene there until the Darkest Day (scene 31), once more until you are Champion (35), and its inner wood until the wolf on the roof is done (39).
**Fire Ash:** no map.

## SLUMBERING WEALD
**Joins:** E to POSTWICK only. A dead end with the shrine at its heart.
**Size:** first visit, a strip of 2x5. Whole forest, 5x5 with side paths and the shrine glade (2x2) beyond.
**Look:** a cold wood in blue fog, tall bare trunks, roots, ferns, logs you walk under or over. The fog thickens as you go in
until the screen is almost white. The shrine glade is the opposite: golden light, a still pond with a stone causeway or
stream, a broken stone arch over a round altar where the RUSTED SWORD and SHIELD lie.
**Paths (later visit):** in from the gate to a wider clearing. A path N: its first turning on the left ends at the MISTY
SEED, and it goes on to a fishing spot. W of the clearing there is a hidden FULL RESTORE, and against the west wall the
MENTAL HERB. At the N junction a fallen tree bridges the way to TM86 Phantom Force. Back and right is a V: the right arm ends at the
SMOKE BALL, the left goes to the shrine.
**Trainers** (all at the shrine, all after you are Champion)
- *Gravesite*
  - Hop: Dubwool Lv59, Corviknight Lv59, Pincurchin Lv58, Snorlax Lv58, Cramorant Lv58, Inteleon Lv60 or Rillaboom Lv60 or Cinderace Lv60
  - Sordward: Sirfetch'd Lv60, Golisopod Lv60, Doublade Lv60, Bisharp Lv60
  - Shielbert: Sirfetch'd Lv60, Bronzong Lv60, Falinks Lv60, Klinklang Lv60
  - Hop: Dubwool Lv69, Snorlax Lv68, Pincurchin Lv68, Corviknight Lv69, Inteleon Lv70 or Rillaboom Lv70 or Cinderace Lv70, Zamazenta Lv70 @Rusted Shield
- *Gravesite*
  - Hop: Dubwool Lv69, Snorlax Lv68, Pincurchin Lv68, Corviknight Lv69, Inteleon Lv70 or Rillaboom Lv70 or Cinderace Lv70, Zacian Lv70 @Rusted Sword
**Wild**
- *Main Area*
  - Seen walking about (Lv2-3): Skwovet, Rookidee, Blipbug, Grubbin
  - Grass (Lv2-3): Skwovet, Rookidee, Hoothoot, Blipbug, Grubbin
  - Strong, one that stands or roams (Lv2-3): Skwovet, Rookidee
- *Deep*
  - Seen walking about (Lv45-47): Weezing, Munna, Orbeetle, Corviknight
  - Grass (Lv45-47): Weezing, Munna, Corviknight, Orbeetle, Butterfree, Stunfisk
  - Strong, one that stands or roams (Lv48): Stunfisk
  - Fishing (Lv45-47): Whiscash, Barboach, Magikarp
- Fakemon (ours, rare): Nupin, Mumbao
- Rates and weather: appendix A.
**Items:** FULL RESTORE hidden in the grass near the way in; MENTAL HERB on the small far-W path, past the grass where WEEZING live;
MISTY SEED up the right-hand path and then left; ELIXIR hidden and TM86 Phantom Force at the cliff, both over the log in the
NE; SMOKE BALL just N of that log; LIFE ORB on a small islet to the SE (bike on water). At the altar the RUSTED SWORD
or SHIELD; SONIA's book from SONIA after HOP is beaten there.
**First visit:** nothing can be caught or fought but the legend itself, which every move passes through (see the story).
**Fire Ash:** yes, 422, 50x64, a winding path N to a small shrine on a rise (974 is a second version).

## ROUTE 1
**Joins:** S to POSTWICK, N to WEDGEHURST (over the bridge).
**Size:** 2x4.
**Look:** a dirt lane going N between low stone walls, lawns full of daisies, a lilac-painted gate, a WOOLOO or two on the
road. WEDGEHURST's station can be seen from its top end. Two patches of tall grass.
**Trainers:** none.
**Wild**
- Seen walking about (Lv3-6): Skwovet, Rookidee, Wooloo, Nickit
- Grass (Lv2-5): Skwovet, Blipbug, Caterpie, Grubbin, Hoothoot
- Fakemon (ours, rare): Chyinmunk, Sparruff
- Rates and weather: appendix A.
**Items:** POTION between the two grass patches; 2 PARALYZE HEAL in the NE grass.
**Gate:** you may not enter the grass before you have a POKéMON; HOP walks with you.
**Fire Ash:** no map.

## WEDGEHURST
**Joins:** S to ROUTE 1 (bridge over a stream), ROUTE 2 by a stair at the N end of town, after which the road turns E; and the railway.
**Size:** 3x3.
**Look:** a pretty country town on a slope. Pink-grey cobbles climbing to the station, brick houses with flower boxes, the
station the first big building you see, half-timbered fronts, a stream with small bridges.
**Buildings:** the STATION (trains; later the platform for the Isle of Armor and the Crown Tundra); the POKéMON RESEARCH LAB with
its purple roof (bookcases to the ceiling, stairs, plants, SONIA's desk; her YAMPER); the CENTER to the N, the first you are
shown round; a BERRY GROCER's stall beside it (ORAN, CHERI, PECHA, 80 each); a boutique; two or three houses.
**People:** SONIA, PROFESSOR MAGNOLIA's granddaughter, once LEON's rival; a man outside the lab who gives a POTION once you
have the POKéDEX; a crowd at the station when LEON arrives.
**Trainers** (all after you are Champion)
- Hop: Dubwool Lv61, Corviknight Lv61, Inteleon Lv62 or Rillaboom Lv62 or Cinderace Lv62
- Sordward: Golisopod Lv62, Doublade Lv62, Bisharp Lv62
- Shielbert: Bronzong Lv62, Falinks Lv62, Klinklang Lv62
**Items:** RARE CANDY E of the laboratory; REVIVE hidden in a rock by the N way out; TM40 Swift from HOP at the station; CAMPING GEAR from your mother as you board;
POKé DOLL in the bushes by the boutique.
**Gates:** the stair N to ROUTE 2 has SONIA's YAMPER lying across it until you are back from the WEALD [ours]. The train inland is what you need the endorsement for. The Isle of Armor's line is blocked by a SLOWPOKE (Lv12) lying at the ticket
gate until you hold the ARMOR PASS (after HOP's last battle): then it runs or is caught. The line to the Crown Tundra opens with the CROWN PASS (after MUSTARD's battle in earnest).
**Fire Ash:** yes, 985 (50x45), with a house, CENTER and lab interiors (986-988). A good first draft.

## ROUTE 2
**Joins:** W to WEDGEHURST; ends at PROFESSOR MAGNOLIA's house by the lake. Three parts: the road, the LAKE, the LAKESIDE beyond it.
**Size:** 3x3 for the road, 3x2 of lake, 2x3 of far shore.
**Look:** a dirt road on terraces, red-framed notice board, colourful conifers, and at the end a dark lake with a spit of land.
MAGNOLIA's house is purple-roofed and half-timbered with a garden of flowerpots, and a boathouse on the water.
**Buildings:** MAGNOLIA's house (one big warm room, tea table, books, stairs).
**Trainers**
- *Main Area*
  - Youngster Jake: Skwovet Lv6
  - Lass Lauren: Chewtle Lv6
  - Youngster Benjamin: Blipbug Lv5, Nickit Lv7
  - Hop: Wooloo Lv6, Rookidee Lv5, Sobble Lv8 or Grookey Lv8 or Scorbunny Lv8
**Wild**
- *Main Area*
  - Seen walking about (Lv5-7): Skwovet, Rookidee, Nickit, Chewtle, Yamper, Zigzagoon
  - Grass (Lv4-6): Blipbug, Rookidee, Seedot, Purrloin, Hoothoot, Lotad
  - Strong, one that stands or roams (Lv8): Chewtle, Yamper
  - Fishing (Lv4-6): Magikarp, Chewtle, Arrokuda
- *Lake*
  - Strong, one that stands or roams (Lv50-55): Drednaw, Lapras
  - Water (Lv38-40): Arrokuda, Barraskewda, Gyarados
- *Lakeside*
  - Seen walking about (Lv40-43): Zigzagoon, Blipbug, Nickit, Yamper
  - Grass (Lv37-40): Gossifleur, Purrloin, Seedot, Blipbug, Chewtle, Lotad
  - Strong, one that stands or roams (Lv50): Obstagoon
  - Fishing (Lv37-40): Magikarp, Chewtle, Feebas
- Fakemon (ours, rare): Kitling, Floatoy (water)
- Rates and weather: appendix A.
**Items, the road:** 20 POKé BALLS from LEON; 2 POTIONS on the N ledge E of JAKE; 3 POKé BALLS on a ledge in the far E; REPEL in
the grass E of the house's gate; TM57 Payback behind the house; GREAT BALL on the house's W side; FRESH WATER hidden in a flowerpot; CHOICE BAND
hidden down the river (bike).
**Items, by bike on water:** RARE CANDY hidden by the tree on the middle island; PP MAX on top of the island; PRISM SCALE hidden in
the lake; TM69 Psycho Cut in the far-left alcove by the sign; PSYCHIC SEED on a spit down the river S of the lake; WATER STONE hidden by
the bridge halfway down that river; MAX ETHER hidden in the NW bushes.
**Gates:** the road opens once you are back from the WEALD. The lake needs the bike's second upgrade.
**Fire Ash:** no map.

## MEETUP SPOT (WILD AREA STATION)
**Joins:** N to ROLLING FIELDS. The railway stops here.
**Size:** 1x1 square with the station house.
**Look:** a square of packed earth before a half-timbered station house, flags, wide green country beyond.
**Inside:** a small shop with a counter, one person who gives a PIKACHU or an EEVEE that can Gigantamax if you hold
a save of the two LET'S GO games (for us: a gift, or leave out), and one who hands on lost POKéMON.
**Watt trader:** see ROLLING FIELDS.
**Story:** the train stops here because a flock of WOOLOO is on the line. Later ZAPDOS is first seen running from here.
**Trainers, wild:** none. **Items:** 5 POKé DOLL from a backpacker by the station's way out.
**Fire Ash:** no map.

## MOTOSTOKE
**Joins:** S, down great steps, to EAST LAKE AXEWELL; E to MOTOSTOKE OUTSKIRTS; W to ROUTE 3; railway.
**Size:** 5x5 on two levels, plus the canal side. The biggest town before HAMMERLOCKE.
**Look:** the mill town. Brown and red brick, chimneys, steam, huge iron cogwheels turning in the walls, a gatehouse like a
drawbridge at the top of the S steps, paving, red letter boxes, a canal at the bottom W. A big platform **lift driven by gears**
takes you from the lower streets up to the stadium terrace, which has two fountains.
**Layout:** in by the S gate: S CENTER, CAFé, record shop, salon, boutique, uniform shop, then the gear lift. Upper terrace:
the stadium with a fountain each side. W of it the BUDEW DROP INN, the second CENTER, the fire station, then the W road.
Stairs SE of the fire station lead down to the docks and containers on the canal.
**Buildings**
- **MOTOSTOKE STADIUM** (Fire gym; see the gyms): lobby with reception, changing rooms, pitch.
- **BUDEW DROP INN:** lobby with a statue of the hero of old (one hero, with sword and shield), rooms on the lift; all
  challengers sleep here. In the far-left room upstairs a man gives a STAR PIECE.
- **BATTLE CAFé:** the owner DWIGHT battles you two against two once a day for a sweet or a snack.
- Record shop; clothes boutique; hair salon; the uniform shop (gym uniforms); fire station.
- Two CENTERS. S second counter: HEAL 300, NET and NEST BALLS 1000, X ATTACK and X SP. ATK 1000, X DEFENSE and X SP. DEF
  2000. W second counter: TM94 False Swipe, TM76 Round, TM17 Light Screen, TM18 Reflect, TM19 Safeguard, TM25 Protect, TM41 Helping Hand at 10,000 each.
- On the docks a man teaches STEEL BEAM.
**People:** a boy by the fire station who has lost his MINCCINO: whistle at the left-hand fountain, and he gives a THROAT
SPRAY. A man hides in the other fountain (whistle: FRESH WATER). In a CENTER someone swaps a SKWOVET for your BUNNELBY.
The BALL GUY in the gym (POKé BALL).
**Trainers**
- *Main Area*
  - Team Yell Grunt: Zigzagoon Lv9 or Nickit Lv9
  - Hop: Wooloo Lv10, Rookidee Lv11, Sobble Lv12 or Grookey Lv12 or Scorbunny Lv12
  - Team Yell Grunt: Nickit Lv9 or Zigzagoon Lv9
  - Hop: Wooloo Lv11, Rookidee Lv12, Sobble Lv14 or Grookey Lv14 or Scorbunny Lv14
  - Marnie: Croagunk Lv24, Scraggy Lv24, Morpeko Lv26
  - Café Master Dwight: Combee Lv10
  - Café Master Dwight: Swirlix Lv24, Milcery Lv24
- *Gym*
  - Gym Trainer Darren: Rolycoly Lv24, Growlithe Lv24
  - Gym Trainer Chaka: Sizzlipede Lv24, Salandit Lv24
  - Gym Trainer Elle: Salandit Lv24
- *Stadium*
  - Gym Leader Kabu: Ninetales Lv25, Arcanine Lv25, Centiskorch Lv27
  - Gym Leader Kabu: Centiskorch Lv62
  - Piers: Obstagoon Lv62
  - Hop: Inteleon Lv60 or Rillaboom Lv60 or Cinderace Lv60
**Wild** (in the gym's mission and nearby water)
- *Main Area*
  - Fishing (Lv7-11): Magikarp, Chewtle, Barboach
- *Gym*
  - Strong, one that stands or roams (Lv24-25): Vulpix, Litwick, Sizzlipede
- Fakemon (ours, rare): Flager (the gym's mission), Privatyke (water)
- Rates and weather: appendix A.
**Items:** HI-TECH EARBUDS and TR13 Focus Energy from two men by the record shop; CHARCOAL, MYSTIC WATER or MIRACLE SEED (the one that suits
your starter) from LEON at the lift; SILK SCARF by a container and POKé DOLL hidden by a bench, both near the fire
station; TM02 Pay Day on the canal side; X ACCURACY hidden by a container in the W; NUGGET hidden at the end of the alley below the stairs W of the
S CENTER; REVIVAL HERB hidden at a hedged tree by the uniform shop; 2 PARALYZE HEAL hidden right of the lift; 3 BURN
HEAL above the left fountain, REPEL hidden at the right one; two POKé BALLS hidden by bins in the SE; BLACK GLASSES and 3 GREAT BALL (one walkthrough; exact spot unsure); 2 BURN HEAL from MARNIE.
**Gates:** on the first visit you may leave only W, to ROUTE 3, after the opening ceremony (and back S into the south Wild Area). The E gate opens with NESSA's badge. KABU's door in the stadium opens after GALAR MINE NO. 2, where he is until then; the ceremony uses only the hall and the pitch.
**Fire Ash:** no map. A town we must build: the gear lift, two levels and chimneys are what make it.

## ROUTE 3
**Joins:** E to MOTOSTOKE, NW to GALAR MINE.
**Size:** 4x3, a long climb W.
**Look:** rocky tan hills with patches of green, factory chimneys on the skyline behind, wooden rails, ledges. SONIA points
out CHAIRMAN ROSE's great tower far away in the N.
**Layout:** road W from the town; an optional spur left holds KAYLEIGH, a berry tree halfway and TM37 Beat Up at its end; the postman walks a beat;
BECCA's camp (you can camp here); last a hill up to the mine mouth, where a woman heals your team. A ledge above
the mouth is reached only from inside the mine.
**Trainers**
- Lass Rei: Vulpix Lv12
- Schoolgirl Hannah: Pancham Lv13
- Schoolboy Marvin: Budew Lv12, Gossifleur Lv12
- Schoolgirl Kayleigh: Purrloin Lv12, Skwovet Lv13
- Postman Tad: Delibird Lv14
- Schoolboy Peter: Sizzlipede Lv13, Dottler Lv14
**Wild**
- Seen walking about (Lv10-14): Zigzagoon, Gossifleur, Vulpix, Stunky, Trubbish, Tyrogue, Growlithe
- Grass (Lv8-13): Rookidee, Machop, Pancham, Mudbray, Klink, Sizzlipede
- Strong, one that stands or roams (Lv18): Corvisquire
- Berry tree (Lv8-13): Skwovet, Cherubi
- From underground (Lv10-13): Rolycoly, Trubbish
- Fakemon (ours, rare): Smogecko, Scratchet
- Rates and weather: appendix A.
**Items:** 3 HEAL BALL in the grass behind REI; BURN HEAL hidden by the sign left of HANNAH; REVIVE hidden in a rock W of
MARVIN; ESCAPE ROPE from SONIA; TM37 Beat Up on the ledge past KAYLEIGH; CHERI BERRY from BECCA; SUPER POTION in the grass S of the mine; BIG
MUSHROOM hidden by a tree in the far E; 2 X DEFENSE hidden in the rocks at the mouth; TM54 Rock Blast on the ledge over the
mouth. Berry tree: ORAN, PERSIM, RAWST.
**Fire Ash:** no map.

## GALAR MINE
**Joins:** S (E end) to ROUTE 3, N (W end) to ROUTE 4.
**Size:** 4x4.
**Look:** a warm brown working mine: timber props, lanterns, rails with carts, coloured crystals in the walls.
**Layout:** in; a side path climbs back to a ledge with 3 GREAT BALLS and out to the ledge over ROUTE 3; the main way
passes KEITH, a dead end W of GEORGIA (TM26 Scary Face), SANDRA, then RUSSEL who stands before the HEAVY-DUTY BOOTS; BEDE blocks the N exit.
**Trainers**
- Worker Keith: Roggenrola Lv14
- Worker Georgia: Timburr Lv14, Timburr Lv14, Timburr Lv14
- Worker Sandra: Diglett Lv14, Drilbur Lv15
- Worker Russel: Rolycoly Lv15
- Bede: Solosis Lv13, Gothita Lv15, Hatenna Lv16
**Wild**
- Seen walking about (Lv11-14): Rolycoly, Timburr, Woobat, Diglett, Drilbur, Roggenrola
- Strong, one that stands or roams (Lv18): Carkol
- Fakemon (ours, rare): Rebble, Tactite
- Rates and weather: appendix A.
**Items:** REVIVE by a cart; 3 GREAT BALL W of KEITH; TM26 Scary Face and hidden STARDUST W of GEORGIA; HEAVY-DUTY BOOTS and a hidden REVIVE
by RUSSEL, ETHER hidden W of him; 2 SUPER POTION on the way; STAR PIECE hidden by a cart; STARDUST hidden near the N exit.
**Later:** after the story OLEANA works here as community service.
**Fire Ash:** no map.

## ROUTE 4
**Joins:** S to GALAR MINE, N to TURFFIELD.
**Size:** 3x4.
**Look:** open farm terraces of golden wheat with a brown road through, rail fences, wheelbarrows and crates, a stream to the
E, TURFFIELD's stadium in view. MILO herds WOOLOO here when you first pass.
**Layout:** two big fields, S and N, with the road between; MOLLY's camp to the W with a berry tree before it; a smaller W field.
**Trainers** (SHANE and MIA wear PIKACHU and EEVEE suits)
- Pokémon Breeder Jaime: Meowth Lv14, Seedot Lv14, Butterfree Lv15
- Poké Kid Shane: Pikachu Lv15
- Pokémon Breeder Bradley: Electrike Lv15, Lotad Lv15
- Poké Kid Mia: Eevee Lv15
- Poké Kid Rhys: Joltik Lv14, Grubbin Lv14
- Poké Kid Sunny: Milcery Lv15
**Wild**
- Seen walking about (Lv14-16): Electrike, Meowth, Yamper, Pumpkaboo, Pikachu, Eevee
- Grass (Lv13-15): Meowth, Wooloo, Milcery, Joltik, Cutiefly, Budew, Ferroseed
- Strong, one that stands or roams (Lv17): Diglett
- Berry tree (Lv13-15): Skwovet
- Fishing (Lv13-15): Magikarp, Chewtle, Goldeen
- Fakemon (ours, rare): Woolam, Orchynx
- Rates and weather: appendix A.
**Items:** *S field:* RARE CANDY hidden by a rock SE; 2 ENERGY POWDER hidden by a box E; ETHER hidden NW; CLEANSE TAG behind a pillar
at its top. *Road and E:* SHARP BEAK by the water; 3 NEST BALL by a rock and PARALYZE HEAL hidden, both E of SHANE; PARALYZE HEAL
hidden on a post by MIA. *N field:* TM07 Pin Missile behind RHYS; REVIVAL HERB hidden SW. *W:* ENERGY POWDER hidden at the box by the berry tree;
REPEL hidden by the wheelbarrow; 2 X ACCURACY hidden by a box N of SUNNY; SILVER POWDER by a tree and ENERGY ROOT hidden, NW. Berry
tree: CHERI, PECHA, ORAN, LEPPA.
**Fire Ash:** no map.

## TURFFIELD
**Joins:** S to ROUTE 4, E to ROUTE 5 over a stone bridge.
**Size:** 4x4.
**Look:** an old farming town in a green valley. On the hill to the W a giant **figure cut in the turf**: a huge creature under a
storm, with people below. **Standing stones** all over the town. A flower shop with a red roof, stone cottages, streams, a
round green stadium in the N, an overlook where you first see it all.
**Buildings:** CENTER at the way in; flower shop; TURFFIELD STADIUM (Grass gym); houses; lookout.
**People:** SONIA at the hill figure (her YAMPER leads you to her); MILO; in the stadium MATTIA swaps a Kantonian MEOWTH for a
Galarian one; a man with a riddle about the stones.
**The stones' riddle:** touch three marked stones in the order Grass, Water, Fire: Grass on the lower level left of the flower shop,
Water at the first right going down, Fire past the CENTER by the river. Prize: EXPERT BELT.
**Trainers** (the last ones are the Dynamax trouble after the League)
- *Gym*
  - Gym Trainer Samuel: Gossifleur Lv16
  - Gym Trainer Mark: Budew Lv16, Oddish Lv17
  - Gym Trainer Leah: Bounsweet Lv17, Oddish Lv17
- *Stadium*
  - Gym Leader Milo: Gossifleur Lv19, Eldegoss Lv20
  - Gym Leader Milo: Flapple Lv62 or Appletun Lv62
  - Piers: Obstagoon Lv62
  - Hop: Inteleon Lv60 or Rillaboom Lv60 or Cinderace Lv60
**Wild**
- *Main Area*
  - Strong, one that stands or roams (Lv50): Crawdaunt
- Fakemon (ours, rare): Sprocko, Cubbug
- Rates and weather: appendix A.
**Items:** FRESH WATER hidden in the fountain on the hill; 3 X ATTACK at the pillars in the W; LEAF STONE hidden far W, S of the hill; 2 REVIVE from SONIA; EVERSTONE hidden SE of the
stadium; TM97 Brutal Swing E of its doors; MAX REVIVE W of the flower shop by the stadium; ENERGY ROOT by a bush on the E road; TM11 Solar Beam
on a small island down the river (bike on water). BALL GUY: FRIEND BALL.
**Gate:** ROUTE 5 is open only with MILO's badge (checked on a second walkthrough): League staff and a barrier on the stone bridge E of town [ours: what stands there].
**Fire Ash:** no map.

## ROUTE 5
**Joins:** W to TURFFIELD, E to HULBURY. Both ends are shut until MILO is beaten. No way leads from the viaduct down to BRIDGE FIELD.
**Size:** 7x2, a third of it bridge.
**Look:** a broad dirt road, dark iron fences, blue-green conifers; the POKéMON NURSERY of stone with a mossy roof; then a **huge
stone viaduct** that crosses high over the Wild Area, with a view both ways; last a great arch before HULBURY.
**Layout:** two TV people at the start; the NURSERY; a field with a berry tree, a camp at the top and STUART; a slope up to the bridge; Team
Yell and the bike man at its foot; HOP in the middle of the bridge; a wide grass field; the arch.
**Buildings:** the NURSERY: a woman outside keeps two POKéMON for you (eggs), and inside a woman gives you a baby
TOXEL she cannot keep, with 5 EXP. CANDY XS.
**Trainers** (GILLIAN with CAM, and the two GRUNTS with HOP at your side, are double battles)
- Reporter Gillian: Helioptile Lv18
- Cameraman Cam: Klink Lv18
- Cook Stuart: Applin Lv20
- Pokémon Breeder Debra: Minccino Lv17, Steenee Lv19
- Pokémon Breeder Adrian: Stufful Lv17, Cutiefly Lv18, Ralts Lv19
- Team Yell Grunt: Zigzagoon Lv17, Thievul Lv18
- Team Yell Grunt: Sableye Lv18
- Hop: Wooloo Lv18, Corvisquire Lv19, Drizzile Lv21 or Thwackey Lv21 or Raboot Lv21
- Pokémon Breeder Denise: Cherubi Lv18, Woobat Lv19
- Office Worker Gabrielle: Croagunk Lv19
**Wild**
- Seen walking about (Lv19-21): Stufful, Swirlix, Minccino, Wobbuffet, Farfetch'd, Drifloon, Spritzee
- Grass (Lv16-18): Dottler, Espurr, Nuzleaf, Swirlix, Dewpider, Applin, Nincada, Lombre, Spritzee
- Strong, one that stands or roams (Lv22): Eldegoss
- Berry tree (Lv16-18): Skwovet
- Fishing (Lv16-18): Magikarp, Chewtle, Goldeen
- Fakemon (ours, rare): Birbie, Berryum
- Rates and weather: appendix A.
**Items:** the **ROTOM BIKE** from the man you save; 3 HEAL BALL by a tree S of the TV pair; SHED SHELL behind the nursery's
fence; 2 BIG MUSHROOM hidden left of the tent; TM31 Attract behind a rock in the SE; GENIUS FEATHER hidden on the bridge, and other feathers
that come back; REVIVE from HOP; 3 X SP. ATK by DENISE; ABSORB BULB in the far E grass. Berry tree: CHESTO, CHILAN,
CHERI, PERSIM.
**Fire Ash:** no map.

## HULBURY
**Joins:** W to ROUTE 5, GALAR MINE NO. 2 (its mouth is on the E side, down the road past the restaurant and the market, and leads S), railway.
**Size:** 4x4, falling from W to the sea in the E.
**Look:** Galar's fishing port. White and pastel houses on a steep street with a tram line, masts, cranes, crates of fish, a
market on the front, long wooden docks, a blue stadium on piles by the water, and a red-and-white lighthouse on the NE point.
**Buildings**
- CENTER by the W way in; station; HULBURY STADIUM (Water gym).
- **THE CAPTAIN'S TABLE**, a seafood restaurant. ROSE dines here. Its cook asks you to carry a dish hot to a house by the station:
  5 NUGGET and an EXP. CANDY L the first time, then one delivery a day (BIG NUGGET or LUCKY EGG among the prizes).
- **INCENSE SHOP** (in the market): ROSE, SEA, WAVE, ROCK, ODD 2000; LAX, FULL 5000; PURE 6000; LUCK 11,000.
- **HERB SHOP:** ENERGY POWDER 500, ENERGY ROOT 1200, HEAL POWDER 300, REVIVAL HERB 2800.
- Market stalls: one trader swaps a COTTONEE for your MINCCINO.
**People:** NESSA at the lighthouse (you must fetch her before the gym will open); ROSE and OLEANA; fishermen; the BALL GUY (LURE BALL).
**The captain for us:** this is Galar's true harbour, so the S.S. ANNE ties up at these docks, and her captain stands on them and sails you back to KANTO.
**Trainers**
- *Gym*
  - Gym Trainer Julia: Tympole Lv21
  - Gym Trainer Heather: Krabby Lv20, Corphish Lv20
  - Gym Trainer Lynn: Remoraid Lv20, Chewtle Lv21
- *Stadium*
  - Gym Leader Nessa: Goldeen Lv22, Arrokuda Lv23, Drednaw Lv24
  - Gym Leader Nessa: Drednaw Lv62
  - Piers: Obstagoon Lv62
  - Hop: Inteleon Lv60 or Rillaboom Lv60 or Cinderace Lv60
**Wild**
- *Main Area*
  - Fishing (Lv20-24): Arrokuda, Chewtle, Chinchou, Basculin, Wishiwashi
- Fakemon (ours, rare): Finjoy (rod), Sandray (rod)
- Rates and weather: appendix A.
**Items:** X SP. DEF hidden (one walkthrough); SHELL BELL on the SE docks; MAGNET S of the market; 5 NET BALL on the dock under the stadium; FULL HEAL hidden by the W stairs; 2
SUPER POTION by bins in the E; TM82 Electroweb behind the lighthouse; TM79 Retaliate from SONIA after the gym.
**Gates:** the stadium's doors and the arch to ROUTE 5 stay shut until MILO is beaten, though you landed here first. Then the gym waits for NESSA; the mine opens after dinner with ROSE; until then TEAM YELL stand before it.
**Fire Ash:** no map.

## GALAR MINE NO. 2
**Joins:** N to HULBURY, W to MOTOSTOKE OUTSKIRTS. Shut at both ends until NESSA is beaten.
**Size:** 4x3.
**Look:** a dark blue cave, wet, with shining pools and rainbow crystals; rails and carts; a cooler, stranger place than the first mine.
**Layout:** BEDE near the start; FRANCIS; YVONNE; the Team Yell pair teasing a CARKOL; VINCENT; KABU at the far end.
**Trainers**
- Bede: Solosis Lv21, Gothita Lv22, Ponyta Lv22, Hatenna Lv23
- Worker Francis: Carkol Lv21
- Worker Yvonne: Roggenrola Lv20, Timburr Lv21
- Hop: Wooloo Lv22, Corvisquire Lv21, Drizzile Lv24 or Thwackey Lv24 or Raboot Lv24
- Team Yell Grunt: Thievul Lv21, Liepard Lv22
- Team Yell Grunt: Linoone Lv22, Pancham Lv21
- Rail Staff Vincent: Drilbur Lv22, Onix Lv23
**Wild**
- Seen walking about (Lv20-24): Shellos, Wimpod, Binacle, Scraggy, Chewtle, Shuckle, Noibat, Croagunk
- Strong, one that stands or roams (Lv24-50): Stunfisk, Gastrodon, Drednaw
- Fishing (Lv20-24): Barboach, Chewtle, Corphish
- Fakemon (ours, rare): Glaslug, Comite
- Rates and weather: appendix A.
**Items:** 3 DUSK BALL by FRANCIS; GRIP CLAW behind YVONNE; TM49 Sand Tomb E of VINCENT; SOFT SAND and STAR PIECE hidden by the far-left cart;
TM53 Mud Shot in the far right behind the pool where GASTRODON is (bike on water).
**Fire Ash:** no map.

## MOTOSTOKE OUTSKIRTS
**Joins:** W to MOTOSTOKE, E to GALAR MINE NO. 2.
**Size:** 3x1.
**Look:** brick paving turning into a dirt path, rope between posts, a bridge, and a long view S over the Wild Area.
**Trainers**
- Madame Caroline: Yamper Lv22, Swoobat Lv24
- Police Officer Raymond: Growlithe Lv23
**Wild**
- Seen walking about (Lv22-26): Noctowl, Sudowoodo, Koffing, Hatenna, Sawk, Throh, Salandit
- Grass (Lv21-24): Scraggy, Roggenrola, Pawniard, Chewtle, Impidimp, Croagunk
- Fakemon (ours, rare): Nezutama, Cardiwing
- Rates and weather: appendix A.
**Items:** AMULET COIN behind the sign at the mine; 3 GREAT BALL S of the mine's mouth; PP UP hidden by a rock in the corner NW of them; HEALTH, GENIUS and CLEVER FEATHER hidden on the E part of the
bridge.
**Fire Ash:** no map.


## HAMMERLOCKE
**Joins:** S, by a gatehouse, to HAMMERLOCKE HILLS in the Wild Area; W to ROUTE 6; E to ROUTE 7; railway. The hub of the north.
**Size:** 7x4. A long city, W to E.
**Look:** a medieval castle town. Grey-gold curtain walls with towers, red and white banners, dragon-headed gate with a portcullis,
dark stone houses, cobbles, drawbridge over a dry moat. The **stadium is the castle itself**, on the N side in the middle, with a tall
tower on it: this tower is the head of the ENERGY PLANT below.
**Layout**
- *Middle:* S gate, straight road N to the stadium doors; the S CENTER.
- *West:* CAFé, boutique, salon, a hopscotch square and a small open battle court, then a bridge with the W CENTER. Stone stairs N
  climb the wall to the **vault**. The bridge W is the way to ROUTE 6.
- *East:* BRIAN's house, a row of houses, the E CENTER, a statue of a POKé BALL, steps up to the station in the NE, and the E gate to ROUTE 7.
**Buildings**
- **HAMMERLOCKE STADIUM** (Dragon gym): lobby, a lift down to the plant for staff, pitch.
- **The vault:** one tall treasure room up the stairs. Its upper hall has **four tapestries** that tell of two young heroes, the
  Wishing Stars, the black storm and the crown. The gym's mission is held in this room.
- BATTLE CAFé (BERNARD). Boutique. Salon.
- BRIAN's house: beat him and get a FOCUS SASH.
- House E of the CENTER: a child tells how friendly your POKéMON is, a woman gives the EFFORT RIBBON, a mother gives a SOOTHE BELL.
- Second house on the way to the station: a man gives HEAT, DAMP, ICY and SMOOTH ROCK, then the UTILITY UMBRELLA. One walkthrough says simply
  one gift a day; others tie each gift to a kind of weather (which is right: unsure).
- Down the steps before the W bridge: a man teaches the pledge moves.
- Three CENTERS. *S second counter:* DIVE, DUSK, TIMER BALLS 1000, X SPEED, X ACCURACY, DIRE HIT 1000, GUARD SPEC. 1500, and a
  counter for BATTLE POINTS: RARE CANDY 20; PP UP, the six POWER training items, MACHO BRACE, DESTINY KNOT, RAZOR CLAW, PROTECTOR, REAPER
  CLOTH, WHIPPED DREAM, SACHET 10; vitamins 2. *E:* TM00 Mega Punch 10,000, TM01 Mega Kick 40,000, TM66 Thunder Fang, TM67 Ice Fang, TM68 Fire Fang, TM46 Weather Ball 30,000, TM88 Grassy Terrain, TM89 Misty Terrain, TM90 Electric Terrain,
  TM91 Psychic Terrain 20,000. *W:* TM50 Bullet Seed, TM13 Fire Spin, TM55 Brine, TM23 Thief, TM32 Sandstorm, TM33 Rain Dance, TM34 Sunny Day, TM35 Hail 10,000.
**People:** a boy at the W way out who wants to see an APPLIN and gives the apple that evolves it (TART in Sword, SWEET in Shield); a girl
(PAULA) in the NE with an OLD LETTER for FRANK in BALLONLEA; at the corner of a garden opposite the vault someone swaps a TOGEPI for a TOXEL; the BALL GUY (LEVEL BALL).
**Trainers**
- *Main Area*
  - Café Master Bernard: Slurpuff Lv37, Alcremie Lv37
  - Black Belt Brian: Cottonee Lv2 @Focus Sash
- *Gym*
  - Gym Trainer Sebastian: Pelipper Lv45, Sliggoo Lv45
  - Gym Trainer Camilla: Ninetales Lv45, Turtonator Lv45
  - Gym Trainer Aria: Abomasnow Lv45, Hakamo-o Lv45
- *Stadium*
  - Gym Leader Raihan: Gigalith Lv46, Flygon Lv47, Sandaconda Lv46, Duraludon Lv48
**Wild:** none.
**Items:** NUGGET hidden in the yard of the house E of the stadium; 2 HYPER POTION on the hopscotch square; MUSCLE BAND behind a bench at the battle court; TM29 Charm on the vault stairs;
2 REVIVE from SONIA in the vault; 2 X ATTACK hidden by the W CENTER; SUPER REPEL hidden by a pillar at the salon; STRAWBERRY SWEET by
the POKé BALL statue and RARE CANDY hidden by the wall N of it; WISE GLASSES by the NE building; DIRE HIT hidden round the corner
to the station.
**Gates:** the S gate's guard wants three badges. E is blocked by a crowd until you have five (after BALLONLEA). The stadium's doors want seven (after SPIKEMUTH). The N train wants eight. The lift down to the ENERGY PLANT is held by RAIHAN until you come with the sword and the shield.
**Fire Ash:** yes, 440 (104x38), with house, CENTER, stadium and arena. The best of its Galar maps.

## ROUTE 6
**Joins:** E to HAMMERLOCKE, N to STOW-ON-SIDE.
**Size:** 5x5, many levels.
**Look:** a red-orange canyon with dry golden grass, steel ladders bolted to the cliff, a red notice board, a deep pit with a
pool, and near the W end big **old sculptures shaped like DIGLETT** in the rock.
**Layout:** in from the E: Team Yell round a sleeping SILICOBRA; ANITA; the two DOCTORS; then three ladders along the cliff. The far
right goes down to a fishing spot, the middle one up towards the town, the far left to DIANE; behind her another ladder up to a camp. CARA LISS
stands up the W slope. Then NICOLA, a corner with a berry tree and RUTH, grass and a path down (TM30 Steel Wing), a tunnel, and DUNCAN.
**People:** **CARA LISS**, who joins two half fossils into one creature: BIRD with DRAKE is DRACOZOLT, BIRD with DINO ARCTOZOLT, FISH with DRAKE
DRACOVISH, FISH with DINO ARCTOVISH.
**Trainers** (IWAN with EVELYN is a double)
- Team Yell Grunt: Stunky Lv29, Linoone Lv30
- Team Yell Grunt: Liepard Lv30
- Beauty Anita: Clefairy Lv29, Clefable Lv30
- Doctor Iwan: Pawniard Lv31
- Doctor Evelyn: Togetic Lv31
- Backpacker Diane: Sawk Lv31
- Model Nicola: Skorupi Lv30, Pawniard Lv30
- Backpacker Ruth: Throh Lv31
- Artist Duncan: Koffing Lv29, Sudowoodo Lv31
**Wild**
- Seen walking about (Lv29-33): Yamask, Helioptile, Dugtrio, Maractus, Axew, Trapinch
- Grass (Lv28-30): Silicobra, Durant, Duskull, Skorupi, Hippopotas, Heatmor, Torkoal, Hawlucha
- Berry tree (Lv28-30): Greedent
- Fishing (Lv28-30): Magikarp, Drednaw, Goldeen
- Fakemon (ours, rare): Sheebit, Saharascal
- Rates and weather: appendix A.
**Items:** 3 ULTRA BALL under the E ledge; LIGHT CLAY on the ledge left of DIANE; 2 FOSSILIZED DINO (Sword) or FISH (Shield) hidden in the rock
up from her; TM15 Dig by the tent; TM30 Steel Wing on the ledge in the far E; RARE CANDY hidden by the pool, far right; 2 RARE BONE hidden by NICOLA. Berry
tree: SITRUS, RAWST, LEPPA, PERSIM.
**Fire Ash:** yes, 520 (73x58): levels, steps, pool, gatehouse. Good draft; needs its colour and ladders.

## STOW-ON-SIDE
**Joins:** SE, over a bridge, to ROUTE 6; N to GLIMWOOD TANGLE, by a path right of the stadium.
**Size:** 4x4, climbing in steps.
**Look:** a dry hill town in the canyon. Orange clay houses stacked up the slope, flat roofs you can walk on by ladder, bunting, washing
lines, pots, parasols over market stalls, a wide stair up the middle to the stadium. Up in the NW are the **ruins**: a round court and a big
**mural** painted on a wall. After BEDE breaks it, a stone group stands there: two heroes, a sword, a shield and two wolves.
**Buildings:** CENTER at the E way in; the market beside it; the BARGAIN SHOP stall (one thing cheap a day, CRACKED POT 3000 at times; its owner
gives a BEAST BALL after you are Champion); a buyer of treasures; an ANTIQUE SELLER who hands out the form items (DNA SPLICERS, the two NECROZMA
ones, the ZYGARDE CUBE, GENESECT's drives, the three orbs, SOUL DEW, REVEAL GLASS) when you show the right legend; the taxi driver's
house left of the stair (TM06 Fly); STOW-ON-SIDE STADIUM (Fighting in Sword, Ghost in Shield).
**People:** a man in the CENTER gives 2 FOSSILIZED BIRD (Sword) or DRAKE (Shield); on the far-left roof someone swaps a HATENNA (Sword) or an IMPIDIMP (Shield) for your
MARACTUS; the BALL GUY (HEAVY BALL).
**Trainers**
- *Main Area*
  - Hop: Cramorant Lv28, Toxel Lv29, Silicobra Lv30, Drizzile Lv33
  - Hop: Cramorant Lv29, Toxel Lv29, Silicobra Lv30, Thwackey Lv33 or Raboot Lv33
  - Bede: Duosion Lv32, Gothorita Lv32, Ponyta Lv33, Hattrem Lv35
- *Gym*
  - Gym Trainer Ian: Stufful Lv31, Bewear Lv32
  - Gym Trainer Claire: Farfetch'd Lv32
  - Gym Trainer Simon: Hitmonlee Lv33, Hitmonchan Lv33
  - Gym Trainer Clive: Pumpkaboo Lv31, Phantump Lv31, Pumpkaboo Lv31
  - Gym Trainer Roy: Haunter Lv33, Drifblim Lv33
  - Gym Trainer Lynne: Corsola Lv32
- *Stadium*
  - Gym Leader Bea: Hitmontop Lv34, Pangoro Lv34, Sirfetch'd Lv35, Machamp Lv36
  - Gym Leader Allister: Yamask Lv34, Mimikyu Lv34, Cursola Lv35, Gengar Lv36
**Wild:** none.
**Items:** on the SW roofs, by ladder: TM74 Venoshock and hidden METAL COAT; 2 X SP. ATK hidden by a pot, SW; down the S ladder: ROCKY HELMET, 3 RARE
BONE hidden by pots; CRACKED POT up the NE ladder; DUSK STONE behind the CENTER; MAX REVIVE hidden in the round court; REVIVE from SONIA.
**Gate:** the way N needs this town's badge and the mural scene. Until then a steward keeps a rope across the path: stone is falling from the old wall [ours: the steward].
**Fire Ash:** yes, 526 (55x55) with house and stadium.

## GLIMWOOD TANGLE
**Joins:** S to STOW-ON-SIDE, N to BALLONLEA.
**Size:** 4x4.
**Look:** a black fairy wood under huge trees, lit only by **mushrooms that glow** green, blue and pink, and glow brighter when you touch them. Very dark
between them; no FLASH, the mushrooms are the lamps.
**Layout:** right at a red mushroom with an IMPIDIMP by it; then a T. Left: DEREK, and S of him BRIGHT POWDER. Right: BIG ROOT, TM24 Snore. On past
ROBERT and JACQUELINE a side path climbs to 2 HYPER POTION behind JUDY; round to the left at the top is TM56 U-turn; then N out.
**Trainers** (ROBERT and JACQUELINE are a double)
- Cook Derek: Milcery Lv33, Sinistea Lv33, Shiinotic Lv34
- Rail Staff Robert: Ninetales Lv34
- Beauty Jacqueline: Kirlia Lv34
- Madame Judy: Indeedee Lv33, Indeedee Lv33
**Wild** (many come only when they rustle or trip you)
- Grass (Lv34-36): Morgrem, Shiinotic, Hattrem, Sinistea, Phantump, Swirlix, Passimian, Indeedee, Ponyta, Spritzee, Oranguru
- Strong, one that stands or roams (Lv31-38): Impidimp, Morgrem
- Fakemon (ours, rare): Nohface, Kiricorn, Miasmite
- Rates and weather: appendix A.
**Items:** 2 FULL HEAL hidden E of the crossroads; BIG ROOT by a mushroom on the E path; TM24 Snore on the dark path SW of the couple; 2 HYPER POTION
behind JUDY; LUMINOUS MOSS hidden on a ledge far left; TM56 U-turn on the left; BRIGHT POWDER S of the cook.
**Fire Ash:** yes, 567 (90x64), a maze of trees; half of it blank hedges. Weak draft, no mushrooms.

## BALLONLEA
**Joins:** S to GLIMWOOD TANGLE. A dead end.
**Size:** 3x3.
**Look:** a village in permanent violet dusk inside the wood: half-timbered houses with blue-purple roofs among **mushrooms as big as houses**, glowing
caps, steps cut from logs, a stream. The stadium stands at the N end.
**Buildings:** CENTER facing the way in; FRANK's house, SW; a second house, where a woman gives TM77 Hex (Sword) or TM42 Revenge (Shield), the one your own STOW-ON-SIDE leader did not give; ELENA's house; BALLONLEA STADIUM (Fairy),
whose inside is a small old **theatre**.
**People:** FRANK, an old man: bring the OLD LETTER and get a CHOICE SCARF. The girl who gave it, PAULA, wrote it when he was young: she is a ghost. Go back to where she stood in HAMMERLOCKE for a REAPER CLOTH (most pages; one reader found only that she was gone). A man by the NW house wants to
see a fire-coloured outfit: TM78 Acrobatics. In the gym an Unovan YAMASK is swapped for a Galarian one. The BALL GUY (LOVE BALL).
**Trainers**
- *Main Area*
  - Gym Leader Bede: Mawile Lv61, Gardevoir Lv61, Rapidash Lv62, Hatterene Lv63
  - Pokémon Breeder Elena: Dottler Lv30 @Eviolite
- *Gym*
  - Gym Trainer Annette: Spritzee Lv34, Slurpuff Lv34
  - Gym Trainer Teresa: Swirlix Lv34, Aromatisse Lv34
  - Gym Trainer Theodora: Morgrem Lv35, Gardevoir Lv35
- *Stadium*
  - Gym Leader Opal: Weezing Lv36, Mawile Lv36, Togekiss Lv37, Alcremie Lv38
**Wild:** none.
**Items:** BIG MUSHROOM hidden by a yellow mushroom between two houses; TM21 Rest by the great green ones in the E; BALM MUSHROOM hidden by the
CENTER; EVIOLITE for beating ELENA.
**Fire Ash:** yes, 586 (38x40), with house and stadium. Lacks the giant mushrooms.

## ROUTE 7
**Joins:** W to HAMMERLOCKE, N to ROUTE 8, E to ROUTE 9 TUNNEL.
**Size:** 4x2.
**Look:** green upland under a **crenellated stone viaduct** with an arch, and mountains behind; a small bridge and a hollow in the S.
**Layout:** W bridge with HOP; MILA; BRUCE; a berry tree by the N way out; the E half, shut off by Team Yell until PIERS is beaten, has RENEE's camp at the top.
**Trainers**
- Hop: Trevenant Lv34, Heatmor Lv34, Snorlax Lv35, Boltund Lv35, Inteleon Lv37 or Rillaboom Lv37 or Cinderace Lv37
- Model Mila: Ribombee Lv35, Vespiquen Lv36
- Cabbie Bruce: Corvisquire Lv35, Rufflet Lv36
- Gentleman Caden: Doublade Lv44, Passimian Lv44 @Hard Stone, Polteageist Lv44
**Wild**
- Seen walking about (Lv37-41): Perrserker, Thievul, Galvantula, Liepard, Inkay, Morpeko
- Grass (Lv36-40): Toxel, Karrablast, Corviknight, Liepard, Meowstic, Seismitoad, Shelmet
- Berry tree (Lv36-40): Greedent, Seismitoad, Karrablast, Liepard, Meowstic, Corviknight, Toxel, Shelmet
- Fakemon (ours, rare): Skowl, Minicorn
- Rates and weather: appendix A.
**Items:** 3 QUICK BALL in the grass E of the berry tree, by the tunnel (two sources; a third says one); SAFETY GOGGLES down the hill by the bridge, S; ETHER hidden by a rock S of MILA; BALM MUSHROOM
hidden between two trees NE of where HOP fights you; TM58 Assurance by the fence near the tents. N berry tree: ASPEAR, FIGY, GANLON, LIECHI. S berry tree: POMEG, KELPSY, QUALOT, HONDEW,
GREPA, TAMATO, LUM.
**Fire Ash:** yes, 975 (60x38).

## ROUTE 8 and STEAMDRIFT WAY
**Joins:** S to ROUTE 7, N to CIRCHESTER.
**Size:** 5x4 for the ruins, 2x3 for the snowy end.
**Look:** the ruins of an ancient place of orange brick, sunk in pits, golden grass on top, ladders, crates of diggers' tools, old carved
walls. Then the ground turns white: **STEAMDRIFT WAY**, a snow road with a stone arched bridge and steam from the town ahead.
**Layout:** down the stairs. Left ladder: only a notice board. Right ladder: JOANNA. Next ladder, right end: SHINY STONE. A sunk part:
TM96 Smart Strike. A small grass pit: 3 HYPER POTION. A larger pit with a slope: 3 LUXURY BALL. W past FALINKS that charge out of holes: MAX REVIVE in a corner. W
stairs to BARBARA, BIG NUGGET at the path's end; CHARLES; the FALINKS pit with KING'S ROCK in its middle; ALISON and JORDAN; LISA's camp;
a CRUSTLE stands in the left way to TM43 Brick Break; a tunnel to STEAMDRIFT WAY with BOBBY.
**Trainers**
- *Main Area*
  - Doctor Joanna: Roselia Lv36, Hattrem Lv36
  - Backpacker Barbara: Dreepy Lv36, Vullaby Lv37
  - Musician Charles: Togedemaru Lv37
  - Office Worker Jordan: Excadrill Lv36, Lucario Lv37
  - Office Worker Alison: Hippowdon Lv36, Perrserker Lv37
- *Steamdrift Way*
  - Police Officer Bobby: Arcanine Lv37, Boltund Lv37
**Wild**
- *Main Area*
  - Seen walking about (Lv39-41): Golett, Gurdurr, Pawniard, Boldore, Togedemaru, Rufflet, Solrock, Vullaby, Lunatone
  - Grass (Lv38-40): Sandaconda, Rhyhorn, Dusclops, Haunter, Bronzong, Hippowdon, Drapion, Falinks
  - Strong, one that stands or roams (Lv40): Crustle, Falinks
- *Steamdrift Way*
  - Seen walking about (Lv39-43): Snom, Snorunt, Sneasel, Vanillish, Sawk, Throh
  - Grass (Lv38-41): Snom, Sneasel, Snover, Delibird, Darumaka
- Fakemon (ours, rare): Geomoss, Fafurr (snow)
- Rates and weather: appendix A.
**Items:** SHINY STONE on the SE ledge; TM96 Smart Strike up the W ladder; 2 X DEFENSE hidden by the E stairs; 3 HYPER POTION and 3 LUXURY BALL as above;
ELIXIR hidden between the two ramps; PIXIE PLATE hidden in a nook halfway; MAX REVIVE; BIG NUGGET hidden above BARBARA; NUGGET hidden, top
right of the FALINKS pit; KING'S ROCK; TM43 Brick Break W of the N way out; TERRAIN EXTENDER E of the tent; 2 STAR PIECE hidden in the NW of the first
grass in STEAMDRIFT WAY.
**Fire Ash:** no map.

## CIRCHESTER
**Joins:** SW to ROUTE 8, SE to ROUTE 9. **Gate:** the SE gate to ROUTE 9 lies under a snowdrift as high as the roofs until the badge is won; the leader's own POKéMON clears it [ours].
**Size:** 4x4.
**Look:** a fine old spa town in deep snow: curved terraces of brown-pink stone, tall windows, wide stairs, yellow flags, snowmen, and in the
middle of a round square the **HERO'S BATH**, a great steaming basin of hot water. The stadium stands above it in the N.
**Buildings**
- CENTER on the left at the S way in. First house on the left: a man gives TM27 Icy Wind.
- **HOTEL IONIA**, two houses NW and NE of the square. *West:* the game's DIRECTOR (room 1: CATCHING CHARM, and the SHINY CHARM for a full
  POKéDEX), MORIMOTO (room 2: a battle once you are Champion, OVAL CHARM). *East:* HOWSES the detective (room 2: who ate the berries? find it out
  for a WIDE LENS), a HIKER (room 3: TM16 Screech), a musician (room 4: TM47 Fake Tears).
- **BOB'S YOUR UNCLE**, a steak house on the W side, with an old tapestry of the two heroes looking sad on its wall.
- Boutique; salon far E; an ice-cream stall SE where VANILLISH is swapped for THROH (Sword) or SAWK (Shield).
- CIRCHESTER STADIUM (Rock in Sword, Ice in Shield).
**People:** a man in a pink sweater teaches DRACO METEOR; GORDIE and MELONY, son and mother; the BALL GUY (MOON BALL).
**Trainers**
- *Main Area*
  - Hop: Dubwool Lv40, Corviknight Lv40, Pincurchin Lv39, Snorlax Lv39, Inteleon Lv41 or Rillaboom Lv41 or Cinderace Lv41
  - GAME FREAK's Morimoto: Cursola Lv65, Grapploct Lv65, Stonjourner Lv65, Dragapult Lv65, Coalossal Lv65, Snorlax Lv65
- *Gym*
  - Gym Trainer Abigail: Boldore Lv38
  - Gym Trainer Kiera: Crustle Lv38
  - Gym Trainer Oliver: Carkol Lv39
  - Gym Trainer Wendy: Sudowoodo Lv39
  - Gym Trainer Lewis: Snom Lv38
  - Gym Trainer Liana: Cloyster Lv38
  - Gym Trainer Alexander: Beartic Lv39
  - Gym Trainer Micah: Avalugg Lv39
- *Stadium*
  - Gym Leader Gordie: Barbaracle Lv40, Shuckle Lv40, Stonjourner Lv41, Coalossal Lv42
  - Gym Leader Melony: Frosmoth Lv40, Darmanitan Lv40, Eiscue Lv41, Lapras Lv42
**Wild:** none.
**Items:** TM51 Icicle Spear at a pillar on the E side of the bath (two sources; a third writes the left). Hidden, each from one walkthrough: LEMONADE SW of the bath
(another page puts it to the right of TM51), SNOWBALL on the SW stairs, POKé DOLL on the SE stairs, 2 X SP. ATK left of the stadium.
**Fire Ash:** no map.

## ROUTE 9, CIRCHESTER BAY and OUTER SPIKEMUTH
**Joins:** N to CIRCHESTER, W to ROUTE 9 TUNNEL, E to SPIKEMUTH.
**Size:** the snow road 3x2; the bay 5x5, mostly water; OUTER SPIKEMUTH 2x2.
**Look:** snow blue with evening; a wooden bridge; then a cold **bay with ice floes**, black rocks and small beaches; then muddy green ground,
a crooked signpost, crates and a fence of scrap metal below the shut-up town.
**Layout:** ZOE; the bike man and his GRUNTS at the shore, where the **bike is made to ride on water**; the bay: ZOOM LENS far left before you
turn; two sunbathers under an umbrella on the W beach; CARTER's beach N of it; MAX REVIVE at the E end; S between two rocks (REECE); a small beach with TM22 Rock Slide; E the swimmers and
a sign (PROTECTOR); a berry tree; WAILMER waters; S beach. Then MARNIE at the S fence, and the hidden way in.
**Trainers**
- *Main Area*
  - Fisher Harriet: Barraskewda Lv39, Lanturn Lv39
  - Dancer Zoe: Darumaka Lv39, Bellossom Lv39
- *Circhester Bay*
  - Team Yell Grunt: Linoone Lv39, Pangoro Lv40
  - Fisher Marina: Qwilfish Lv39, Pyukumuku Lv40
  - Swimmer Jacob: Cloyster Lv39
  - Swimmer Logan: Wishiwashi Lv40, Wailord Lv40
  - Black Belt Carter: Grapploct Lv41
  - Swimmer Scarlett: Remoraid Lv39, Octillery Lv40, Mantine Lv40
  - Swimmer Layla: Toxapex Lv39
  - Black Belt Reece: Sawk Lv41, Throh Lv41
- *Outer Spikemuth*
  - Musician Owen: Toxtricity Lv41
  - Dancer Andrea: Maractus Lv41
  - Marnie: Liepard Lv42, Toxicroak Lv43, Scrafty Lv43, Morpeko Lv44
**Wild**
- *Main Area*
  - Seen walking about (Lv41-44): Pelipper, Mareanie, Gastrodon, Jellicent, Pyukumuku
  - Grass (Lv38-42): Cramorant, Octillery, Kingler, Pincurchin
  - Strong, one that stands or roams (Lv55): Glalie
  - Fishing (Lv38-42): Octillery, Wishiwashi, Pyukumuku
  - Water (Lv39-43): Pelipper, Qwilfish, Mantyke, Jellicent
- *Circhester Bay*
  - Seen walking about (Lv39-43): Clobbopus, Octillery, Toxapex, Barbaracle, Bergmite, Dhelmise
  - Grass (Lv39-43): Cramorant, Gastrodon, Inkay, Pincurchin
  - Strong, one that stands or roams (Lv50): Grapploct
  - Berry tree (Lv39-43): Greedent
  - Fishing (Lv39-43): Mantyke, Wailmer, Mantine, Wailord, Lapras
  - Water (Lv39-43): Wailmer, Remoraid, Mantyke, Mantine
- *Outer Spikemuth*
  - Grass (Lv40-44): Perrserker, Thievul, Liepard, Morpeko
  - Berry tree (Lv40-44): Greedent
  - Seen walking about (Lv40-44): Bergmite, Clobbopus, Mareanie, Toxapex, Dhelmise, Jellicent
- Fakemon (ours, rare): Narpoon (bay), Frosulo, Rabbish (OUTER SPIKEMUTH)
- Rates and weather: appendix A.
**Items, road (one walkthrough):** 3 FULL HEAL hidden by the way out of CIRCHESTER; NEVER-MELT ICE; NORMAL GEM; 2 PEARL; RARE CANDY by STEPHAN's camp.
**Items, road:** MAX POTION in the N grass; TM64 Avalanche in a nook NW (bike); PP UP hidden SE; TM45 Dive from a sunbather.
**Items, bay (all by bike):** ZOOM LENS, NW; BIG PEARL hidden in the water, NE; PEARL STRING hidden in the S channel; TM22 Rock Slide on the SW beach; 3 DIVE BALL behind the
sunbathers; BLACK BELT on CARTER's beach; MAX REVIVE on the middle island; PROTECTOR on the SE one; ICE STONE hidden in the water; MAX ELIXIR and BIG PEARL on the S
beach. Berry tree: WIKI, AGUAV, IAPAPA, PETAYA, APICOT.
**Items, OUTER SPIKEMUTH:** SCOPE LENS in the small fenced corner N; 3 DIRE HIT hidden by crates SE; 3 GUARD SPEC. hidden by boxes at the hidden way in. Berry tree: LUM,
ROSELI, CHOPLE, TANGA, SALAC.
**Gate:** bike on water, given here. The way in from CIRCHESTER needs its badge; the TUNNEL's mouth stays shut until PIERS is beaten.
**Fire Ash:** 976 (66x45) is named so but shows grass, no snow and no bay. Not usable for the bay.

## ROUTE 9 TUNNEL
**Joins:** W to ROUTE 7, E to ROUTE 9 and SPIKEMUTH's big door.
**Size:** 3x1.
**Look:** a plain round road tunnel with lamps. LEON runs through it.
**Gate:** all its mouths open once PIERS is beaten. Its W end comes out on the E half of ROUTE 7 (SAFETY GOGGLES, TM58).
**Trainers, wild, items:** none listed.
**Fire Ash:** no map.

## SPIKEMUTH
**Joins:** W to ROUTE 9 and the tunnel by the great shutter; a hidden way in from OUTER SPIKEMUTH.
**Size:** 5x1 and a stage: one covered street.
**Look:** a dying town in a roofed arcade. Dark, wet concrete, shut-up shops, neon signs in pink and green, posters of MARNIE, a striped stall, Team Yell
everywhere. The street ends in a **stage with a wire fence, amplifiers and a spotlight**: that is the whole gym. It stands on no power spot, so there
is no Dynamax here.
**Buildings:** CENTER by the way in; houses behind shutters; MARNIE and PIERS's own (unsure).
**People:** PIERS, singer and leader; MARNIE, his sister, leader after him; Team Yell, who are the gym's trainers; at the last stall a man who swaps a Kantonian
MR. MIME for an OBSTAGOON.
**Trainers**
- Team Yell Grunt: Linoone Lv42 or Thievul Lv42 or Scrafty Lv42 or Weavile Lv43 or Liepard Lv43
- Gym Trainer Joshua: Drapion Lv43
- Gym Leader Piers: Scrafty Lv44, Malamar Lv45, Skuntank Lv45, Obstagoon Lv46
- Marnie: Liepard Lv59, Toxicroak Lv59, Scrafty Lv59, Morpeko Lv60, Grimmsnarl Lv60
**Wild:** none.
**Items:** MAX REVIVE halfway along; CHOICE SPECS S of the stage.
**Fire Ash:** yes, 977 (90x30), and a CENTER.

## ROUTE 10 and WHITE HILL STATION
**Joins:** S to WHITE HILL STATION (the train from HAMMERLOCKE ends here), N to WYNDON.
**Size:** the station 1x1; the road 3x6.
**Look:** a brick station deep in snow with a "10" on its sign, blizzard, blue frosted grass, rocks, a mountain to climb. Over the peak the weather clears and
the lights of WYNDON lie below.
**Layout:** a notice board left; the first trainer; a big rock with a way round each side, a trainer on both; on the left a long strip of grass, then a sharp way down
to the POWER HERB; far left TRISTAN's camp; the next hill with three trainers in a row; at the top, in the right-hand wall, a hidden side path with
TM98 Stomping Tantrum; down to the wall gate of WYNDON.
**Trainers**
- *Main Area*
  - Doctor Graham: Gardevoir Lv45
  - Hiker Douglas: Steelix Lv45, Mudsdale Lv45
  - Office Worker Ronald: Weavile Lv45, Claydol Lv45
  - Cabbie Geoffrey: Corviknight Lv45, Flygon Lv46
  - Postman Harper: Pelipper Lv46, Noctowl Lv46
  - Hiker Donald: Gigalith Lv46, Rhydon Lv46
  - Gentleman Glenn: Darmanitan Lv46, Falinks Lv46, Grapploct Lv46
  - Reporter Gillian: Heliolisk Lv46, Noivern Lv47
  - Cameraman Cam: Klinklang Lv46, Togedemaru Lv47
**Wild**
- *White Hill Station*
  - Seen walking about (Lv45-48): Mr. Mime, Cubchoo, Snover, Glalie, Vanilluxe
  - Grass (Lv43-46): Klang, Vanillish, Rhydon, Snom, Darumaka
- *Main Area*
  - Seen walking about (Lv45-48): Mr. Mime, Snover, Cubchoo, Sneasel, Duraludon
  - Grass (Lv44-46): Vanillish, Abomasnow, Beartic, Snom, Darumaka, Stonjourner, Eiscue
  - Strong, one that stands or roams (Lv55): Abomasnow, Beartic
- Fakemon (ours, rare): Terundra, Ruffski
- Rates and weather: appendix A.
**Items:** 2 X ATTACK hidden by a cart at the station; MAX REVIVE in the SE grass; COMET SHARD in the NE grass; POWER HERB; PP UP hidden at the cliff W of the tent; TM98 Stomping Tantrum.
**Shop:** the station has a small one.
**Gate:** eight badges, for the train in HAMMERLOCKE. No station sells WYNDON before you have walked in by this road.
**Fire Ash:** no map.

## WYNDON
**Joins:** S to ROUTE 10 by the wall gate; railway; monorail to ROSE TOWER.
**Size:** 6x7, in four quarters: S town, canal and N bank, E park, stadium hill.
**Look:** the capital. Red-paved squares, a fountain with a winged statue, a station roofed in glass, clock tower, big Ferris wheel, screens with
advertisements, red phone boxes, black cabs, a canal with two bridges, brick terraces, a pink-lit stadium far NE, and over everything the tall green-glass
ROSE TOWER on its own island N.
**Layout:** in from the S gate to the square with the fountain; S CENTER top left; W road: CAFé, salon, boutique, then a bridge N to the hotel. E street N with houses
(ISAAC's is the second on the left; the trade is in another), the park SE with a small stair in its NE corner; the road on NE to the stadium with the N CENTER. The monorail
stop is by the station.
**Buildings**
- **ROSE OF THE RONDELANDS,** the grand hotel, NW bank: lobby, rooms for the challengers.
- BATTLE CAFé (RICHARD, the hardest). Boutique. Salon.
- ISAAC's house: beat his three ROTOM and get the ROTOM CATALOG, which changes ROTOM's form.
- *S CENTER second counter:* LUXURY BALL 3000, QUICK and REPEAT 1000, vitamins 10,000. *N CENTER:* TM03 Fire Punch, TM04 Ice Punch, TM05 Thunder Punch, TM63 Drain Punch, TM12 Solar Blade, TM08 Hyper Beam, TM09 Giga Impact
  50,000; TM60 Power Swap, TM61 Guard Swap, TM62 Speed Swap 30,000.
- WYNDON STADIUM and the TOWER: below.
**People:** in one of the houses on the E road (our sources count them differently: which one is unsure) a DURALUDON is swapped for a FROSMOTH; a man by the small battle court at the top of the park teaches the starters'
strongest move; a man gives legends' clothes after the STAR TOURNAMENT.
**Trainers** (ERIC is fought three times in the key hunt)
- *Main Area*
  - Café Master Richard: Slurpuff Lv47, Alcremie Lv47
  - League Staff Isaac: Rotom Lv34, Rotom Lv34, Rotom Lv34
  - Macro Cosmos's Eric: Meowth Lv47, Durant Lv47
  - Macro Cosmos's Eric: Mawile Lv47, Excadrill Lv47
  - Macro Cosmos's Eric: Ferroseed Lv47, Steelix Lv47
**Wild:** none.
**Items:** MAX REVIVE hidden by a bin left of the phone box; AIR BALLOON by the phone box right of the hotel; BLACK SLUDGE hidden on a manhole at the canal, near the
hotel; X SPEED hidden in a parking space by the N CENTER; GRASSY SEED in the middle of the park's hedge maze, RARE CANDY hidden at its bottom left.
Hidden, from one walkthrough: BALM MUSHROOM in the park, BIG NUGGET W of the hotel's square; NUGGET, PP UP and a RARE CANDY round the yard of ROSE TOWER.
**Fire Ash:** yes, 171 (71x58) with house, CENTER and two stadium maps. Correct its N bank: tower and hotel are out of place.

## WYNDON STADIUM (POKéMON LEAGUE HQ)
**Joins:** S to WYNDON's NE road.
**Size:** outside 2x2; lobby 2x1; changing room 1x1; pitch 2x2.
**Look:** the biggest stadium, pink and gold lights; a lobby with a round desk, red and blue carpet, six big screens and balconies.
**What it is for:** the Champion Cup (see the League), its rematches, the STAR TOURNAMENT. The BALL GUY gives a DREAM BALL, and after each cup won, once a day, a prize:
a WISHING PIECE the first time, then special BALLS, a RARE CANDY, NUGGETS, a LIFE, TOXIC or FLAME ORB, an IRON BALL or a BEAST BALL.
**Trainers:** see "The League".
**Fire Ash:** 177 (40x40) outside and pitch, 274 (25x35) inside.

## ROSE TOWER, later the BATTLE TOWER
**Joins:** monorail S to WYNDON. A courtyard with hedges, pink tiles, and a great sign.
**Size:** courtyard 2x2; hall 2x1; lift hall 1x1; the lift itself (fights while it rises) 1x1; roof 2x2.
**Look:** glass and green steel, the tallest building in Galar. The hall is dark at night with a flower bed; three lifts; the roof is blue glass under
the sky. As the BATTLE TOWER the same hall has two counters, red and blue sofas and a lift in the middle.
**People:** LEON runs the BATTLE TOWER after he loses. A judge of a POKéMON's gifts, a trainer who does hyper training (BOTTLE CAPS), and a man who readies old
POKéMON for ranked battles. TYPE: NULL is given here with all its memories after you are Champion (ours: another gift, part 8, "Us").
**Trainers, story**
- *1F*
  - Macro Cosmos's Elijah: Durant Lv48
- *Lift*
  - Hop: Dubwool Lv49, Corviknight Lv49, Inteleon Lv50 or Rillaboom Lv50 or Cinderace Lv50
  - Macro Cosmos's Jane: Cufant Lv48
  - Macro Cosmos's Mateo: Bronzong Lv48
  - Macro Cosmos's Kevin: Klang Lv48
  - Macro Cosmos's Carla: Mawile Lv48
  - Macro Cosmos's Adalyn: Steelix Lv49
  - Macro Cosmos's Justin: Stunfisk Lv49
- *Roof*
  - Macro Cosmos's Oleana: Froslass Lv50, Tsareena Lv50, Salazzle Lv50, Milotic Lv51, Garbodor Lv52
**BATTLE TOWER:** single and double battles against ten ranks of trainers; LEON waits before each new class. Ranks and prizes: part 7, "The BATTLE TOWER".
**Items, courtyard:** RARE CANDY SW, ELECTRIC SEED NW, CELL BATTERY NE, TM93 Eerie Impulse hidden behind the sign.
**Gate:** the monorail needs the key that ERIC has, and he is in town only on the evening after both semi-finals. The BATTLE TOWER opens once you are Champion.
**Fire Ash:** no map.

## The ENERGY PLANT and TOWER SUMMIT
**Joins:** by lift down from HAMMERLOCKE STADIUM; by another lift up to the top of the tower on its roof. **Gates:** the first lift opens with the sword and the shield, the second when ROSE is beaten. After the League the second is locked again until the giant of HAMMERLOCKE is calmed.
**Size:** plant 2x2, a round hall; summit 2x2, a round roof.
**Look:** below, glowing tubes full of red light round a dark dais where the great core hung; above, a broken ring of a parapet under a black and red sky.
**Trainers**
- *Plant*
  - Macro Cosmos's Rose: Escavalier Lv55, Ferrothorn Lv55, Perrserker Lv55, Klinklang Lv56, Copperajah Lv57
  - Sordward: Sirfetch'd Lv64, Golisopod Lv64, Doublade Lv64, Bisharp Lv64
  - Shielbert: Sirfetch'd Lv64, Bronzong Lv64, Falinks Lv64, Klinklang Lv64
**Wild**
- *Tower Summit*
  - Special (Lv60-70): Zacian, Eternatus, Zamazenta
- Rates and weather: appendix A.
**Fire Ash:** 508 (32x20) is a rooftop with a railing, near to the summit. No plant.


# Part 2: the Wild Area

One open country between the south and HAMMERLOCKE, about a third of the main land. MOTOSTOKE's walls stand in its middle on the W side and cut it in two: the
**south half** (seven or so zones round two lake systems) and the **north half**, reached by the river under the town. A high
**stone bridge (ROUTE 5)** and a **railway viaduct** cross over it. No walls between zones, but for **one gate**; you see the next one's landmark from each.
**The gate [ours]:** the wooden bridge from NORTH LAKE MILOCH to MOTOSTOKE RIVERBANK is the only join of the two halves. A barred timber gate with League staff stands at its S end until you have three badges (KABU). The river beside it cannot be ridden before ROUTE 9, and a weir under the bridge stops a rider afterwards too. So the south half is open from the endorsement on, the north half from KABU on, and the zones over water (AXEW'S EYE, LAKE OF OUTRAGE) from ROUTE 9 on.

**How it works in the real game**
- Weather is set by zone and changes daily: clear, cloud, rain, thunder, snow, blizzard, sun, sandstorm, fog. It decides which POKéMON are out.
- Three layers of POKéMON: in tall grass, small ones walking about, and **a few big strong ones** that stand in the open far above your level. You cannot catch
  one above your badges' cap (25, 30, 35 ... to 55, then all). We have no such cap.
- After you are Champion everything here is Lv60 or more.
- **Each zone has one guardian,** a Lv65 POKéMON that stands there in every weather: ROLLING FIELDS DUBWOOL, DAPPLED GROVE ORBEETLE, WATCHTOWER CORVIKNIGHT, EAST LAKE WEEZING (Galarian), WEST LAKE DREDNAW, AXEW'S EYE CRAMORANT, SOUTH LAKE THIEVUL, GIANT'S SEAT DURALUDON,
  NORTH LAKE BOLTUND, RIVERBANK ELDEGOSS, BRIDGE FIELD OBSTAGOON, STONY WILDERNESS GRIMMSNARL, DUSTY BOWL SANDACONDA, GIANT'S MIRROR PERRSERKER, HAMMERLOCKE HILLS COPPERAJAH, GIANT'S CAP COALOSSAL, LAKE OF OUTRAGE HATTERENE.
- **Weather that never changes, by the game's own data:** ROUTE 6 sun; STEAMDRIFT WAY, ROUTE 9 and CIRCHESTER BAY snow; OUTER SPIKEMUTH cloud; ROUTE 10 blizzard.
- **Which POKéMON stands where:** appendix B (the strong ones, with level and weather) and appendix C (the dens).
- **Dens:** pits with a red light where a Dynamaxed POKéMON waits for up to four people. An empty one gives 30 to 200 WATTS, a full one 300 to 2000 (Serebii). They come alight daily, or
  with a WISHING PIECE (3000 W).
- **WATTS** are the Wild Area's money. **Watt traders** (League Staff under a parasol) sell five TECHNICAL RECORDS a day, WISHING PIECES, some BALLS (from 50 W), and make
  the bike faster for 1000, 3000 and 5000 W. Traders named in our sources: ROLLING FIELDS and DAPPLED GROVE. The other ones' exact places: unsure.
- **ROTOM RALLY:** a race by bike from one trader to another, past balloons (white: speed; red: 15 more seconds). First time: TM14 Thunder Wave; 20,000 points: TM80 Volt Switch (as the page has it); 11
  races: a FAST BALL.
- **DIGGING DUO,** two brothers in BRIDGE FIELD: 500 W a go; the older digs until he tires, the younger finds rarer things.
- Fishermen, hikers and a BREEDER walk about: they sell you a found thing for 100 W, or fight again and again.
- A camp can be put up almost anywhere: curry, playing with the team.

**For our maps:** 17 zones at about 3x3 screens make a country of roughly 12x24. The lakes, the bridges and the landmark of each zone carry it; keep
no screen without a rock, tree clump, den, ruin, shore or slope.

## ROLLING FIELDS
**Joins:** S to MEETUP SPOT; N to WEST and EAST LAKE AXEWELL; E to SOUTH LAKE MILOCH; W to DAPPLED GROVE. **Size:** 4x3. **Dens:** 16 on its page (an upper
number for all these: some may be shared or listed twice).
**Look:** soft green hills with purple and yellow flowers, single round trees, a cliff E and S; MOTOSTOKE's chimneys on the N sky. ONIX by the trees is the first thing that scares people.
**People:** watt trader by the station; an ingredient seller (staples 150, better 400, fine 950, by the day).
**Wild**
- *Main Area*
  - Berry tree (Lv7-10): Skwovet, Cherubi
  - Seen walking about (Lv7-10): Combee, Bunnelby, Metapod, Tyrogue, Ralts, Wingull, Electrike, Vanillite, Delibird, Vulpix, Growlithe, Baltoy
  - Grass (Lv7-9): Bunnelby, Minccino, Bounsweet, Metapod, Oddish, Budew, Nuzleaf, Wingull, Lotad, Joltik, Electrike, Vanillite, Swinub, Delibird, Snorunt, Baltoy, Mudbray, Vulpix, Growlithe, Dwebble, Golett, Munna, Natu
  - Strong, one that stands or roams (Lv15-65): Onix, Roselia, Pangoro, Vespiquen, Ninjask, Diggersby, Mudsdale, Dubwool, Pelipper, Haunter, Pikachu, Manectric, Piloswine, Mime Jr., Crustle, Gardevoir, Kirlia
  - Strong too, by the game's own data: the roaming ZAPDOS 70, once its scene in the Tundra is done
  - Sky (Lv7-10): Butterfree, Pidove
  - From underground (Lv8-10): Diglett, Roggenrola
- *Area 2*
  - Seen walking about (Lv7-10): Pancham, Combee, Metapod, Tyrogue, Ralts, Wingull, Electrike, Vanillite, Vulpix, Growlithe, Baltoy
- Fakemon (ours, rare): Fawnifer, Kangaloop
- Rates and weather: appendix A.
**Items:** HONEY in the flowers by the station; TINY MUSHROOM under a tree towards the bridge; TM84 Tail Slap hidden at a tree in a nook of the S wall; ENERGY ROOT hidden at the E cliff;
TINY MUSHROOM hidden by the grass where WINGULL are.
**Come back daily, hidden:** 4 TINY MUSHROOM, 2 POKE BALL, HONEY.
**Berry trees:** N of Meetup Spot: ORAN, PECHA, CHERI; by Dappled Grove: ORAN, PERSIM, CHERI, KELPSY.

## DAPPLED GROVE
**Joins:** E to ROLLING FIELDS, N to WEST LAKE AXEWELL and WATCHTOWER RUINS. **Size:** 2x3. **Dens:** 7.
**Look:** a dark wood of broad trees in the SW corner, light in spots on the ground, berry trees everywhere.
**People:** a watt trader; a man by a tree who sells a WISHING PIECE for 100 W, once.
**Wild**
- Berry tree (Lv11-15): Skwovet, Cherubi
- Seen walking about (Lv13-15): Oddish, Hoothoot, Bunnelby, Nuzleaf, Lombre, Tyrogue, Tympole, Electrike, Delibird, Vanillite, Baltoy, Vulpix, Growlithe, Purrloin, Ralts
- Grass (Lv11-15): Seedot, Budew, Bunnelby, Bounsweet, Lotad, Stufful, Stunky, Tympole, Grubbin, Joltik, Snover, Vanillite, Snorunt, Klink, Vulpix, Mudbray, Growlithe, Baltoy, Golett, Ralts, Purrloin
- Strong, one that stands or roams (Lv32-65): Vileplume, Bewear, Shiftry, Ludicolo, Seismitoad, Vanillish, Pangoro, Claydol
- Strong too, by the game's own data: Orbeetle 65, the roaming ZAPDOS 70, once its scene in the Tundra is done
- Fakemon (ours, rare): Cubblfly, Embirch
- Rates and weather: appendix A.
**Come back daily, hidden:** 9 FANCY APPLE, 3 TINY MUSHROOM, BALM MUSHROOM, PRETTY FEATHER, HONEY, BIG MUSHROOM.
**Berry trees:** S of Watt Trader: ORAN, CHESTO, PECHA, PERSIM; N of Watt Trader: ORAN, CHESTO, RAWST, POMEG, PECHA; in N E of area: CHESTO, RAWST, LEPPA, CHILAN, GREPA; at the very N: PECHA, RAWST, ORAN, CHILAN, APICOT.

## WATCHTOWER RUINS
**Joins:** S to WEST LAKE AXEWELL and DAPPLED GROVE. EAST LAKE AXEWELL lies E on the map, but the game's data has no creature crossing between the two as it has for its other neighbours: unsure whether you can walk it. **Size:** 2x2. **Dens:** 4.
**Look:** a hill in the NW corner with the stump of a **round stone tower**, broken walls, thin mist; ghosts and bats.
**Wild**
- Berry tree (Lv11-14): Skwovet, Cherubi
- Seen walking about (Lv26-29): Golett, Duskull, Drifloon, Gastly, Oddish, Wingull, Purrloin, Delibird, Vulpix, Shuckle, Growlithe, Ralts
- Grass (Lv11-14): Golett, Drifloon, Bounsweet, Pidove, Duskull, Machop, Gastly, Tympole, Wingull, Electrike, Grubbin, Snorunt, Snover, Vulpix, Growlithe, Dwebble, Purrloin
- Strong, one that stands or roams (Lv34-65): Drifblim, Golurk, Corviknight, Haunter, Dusclops, Glalie
- Strong too, by the game's own data: the roaming ZAPDOS 70, once its scene in the Tundra is done
- Sky (Lv26-29): Woobat, Noibat
- Fakemon (ours, rare): Linkite, Voodoll
- Rates and weather: appendix A.
**Items:** MAX REVIVE behind the ruin; WHITE HERB by a tree at the SW cliff.
**Come back daily, hidden:** TINY MUSHROOM, POKE BALL, REVIVE.
**Berry trees:** by ruins: SITRUS, LEPPA, ORAN, CHERI, RAWST, LIECHI.

## WEST LAKE AXEWELL
**Joins:** S to ROLLING FIELDS and DAPPLED GROVE, N to WATCHTOWER RUINS, E to EAST LAKE AXEWELL. **Size:** 3x3. **Dens:** 8.
**Look:** a long lake from N to S with grassy banks and a **wooden bridge** at its N end on the E side.
**People:** an ingredient seller.
**Wild**
- Fishing (Lv7-11): Magikarp, Goldeen, Remoraid, Wishiwashi
- Seen walking about (Lv8-14): Tympole, Wooper, Krabby, Purrloin, Seedot, Budew, Lotad, Wingull, Electrike, Snorunt, Vanillite, Klink, Dwebble, Vulpix, Bunnelby, Growlithe, Natu
- Grass (Lv7-11): Wooper, Krabby, Wingull, Bounsweet, Pancham, Tyrogue, Tympole, Electrike, Joltik, Vanillite, Snorunt, Delibird, Klink, Bunnelby, Vulpix, Baltoy, Growlithe, Nincada, Mudbray, Natu, Ralts
- Strong, one that stands or roams (Lv15-65): Quagsire, Kingler, Drednaw, Palpitoad, Pelipper, Diggersby
- Strong too, by the game's own data: Dusclops 40, Glalie 40, Golurk 40, the roaming ZAPDOS 70, once its scene in the Tundra is done
- Water (Lv38-40): Frillish, Goldeen, Remoraid, Magikarp, Chinchou, Vanillite, Shellder
- Seen swimming (Lv46-56): Gyarados, Seaking, Cloyster, Grapploct, Lapras, Jellicent, Lanturn, Vanilluxe
- Fakemon (ours, rare): Bubbalo (water), Scurley
- Rates and weather: appendix A.
**Come back daily, hidden:** 2 PUNGENT ROOT, 2 BIG PEARL, BIG MUSHROOM, PEARL.
**Berry trees:** none listed.

## EAST LAKE AXEWELL
**Joins:** N up the great steps to MOTOSTOKE; W to WEST LAKE; S to ROLLING FIELDS; E to NORTH LAKE MILOCH (SOUTH LAKE MILOCH only at a corner, if at all: unsure); AXEW'S EYE in its water. **Size:** 3x3. **Dens:** 8.
**Look:** steep green banks over a round lake with one islet (AXEW'S EYE); MOTOSTOKE's wall and gate stairs fill the N.
**Wild**
- Fishing (Lv8-12): Magikarp, Goldeen, Shellder, Wishiwashi
- Sky (Lv8-15): Pidove, Butterfree
- Seen walking about (Lv10-15): Stufful, Oddish, Bounsweet, Pancham, Wingull, Grubbin, Electrike, Snover, Snorunt, Mudbray, Vulpix, Growlithe, Baltoy, Munna
- Grass (Lv8-12): Oddish, Bunnelby, Pidove, Stufful, Budew, Minccino, Wingull, Grubbin, Joltik, Electrike, Snorunt, Snover, Vanillite, Mudbray, Vulpix, Onix, Growlithe, Dwebble, Baltoy, Purrloin, Munna
- Strong, one that stands or roams (Lv26-65): Garbodor, Xatu, Weezing, Pelipper, Piloswine, Mudsdale, Bronzong
- Strong too, by the game's own data: the roaming ZAPDOS 70, once its scene in the Tundra is done
- Water (Lv40-43): Wingull, Frillish, Shellder, Goldeen, Chinchou, Vanillite
- Seen swimming (Lv46-56): Pelipper, Gyarados, Seaking, Cloyster, Lanturn, Jellicent, Vanilluxe
- Fakemon (ours, rare): Selkid (water), Wingale
- Rates and weather: appendix A.
**Items:** REVIVE hidden at the water by the den nearest the town.
**Come back daily, hidden:** 2 PEARL, BIG PEARL, PUNGENT ROOT, ENERGY ROOT, TINY MUSHROOM.
**Berry trees:** none listed.

## AXEW'S EYE
**Joins:** an island in EAST LAKE AXEWELL, by bike on water only. **Size:** 1x1. **Dens:** 2. That means after CIRCHESTER's badge.
**Look:** a round grassy island with one great tree, the pupil in the eye of the lake. Rare, strong things live here.
**Wild**
- Berry tree (Lv35-40): Greedent, Cherubi
- Fishing (Lv35-40): Magikarp, Octillery, Wishiwashi, Gyarados
- Seen walking about (Lv36-40): Bewear, Kingler, Axew, Machoke, Crawdaunt, Seismitoad, Snover, Vanillish, Delibird, Bronzong, Crustle, Mudsdale, Vulpix, Growlithe, Claydol, Drifblim
- Grass (Lv35-40): Unfezant, Diggersby, Bewear, Steenee, Roselia, Gloom, Pelipper, Charjabug, Crawdaunt, Manectric, Snover, Vanillish, Klink, Delibird, Vulpix, Mudsdale, Growlithe, Baltoy, Crustle, Munna, Liepard
- Strong, one that stands or roams (Lv60-65): Haxorus 60, Cramorant 65, Seismitoad 60, Abomasnow 60
- Fakemon (ours, rare): Luminay, Barand
- Rates and weather: appendix A.
**Items:** TM95 Air Slash on the island (checked).
**Come back daily, hidden:** SWEET APPLE, TART APPLE, FANCY APPLE, RARE CANDY, BIG PEARL, PEARL.
**Berry trees:** the one tree: SALAC, LUM, KEE, MARANGA, KEBIA, COLBUR.

## SOUTH LAKE MILOCH
**Joins:** W to ROLLING FIELDS, E to GIANT'S SEAT, N to NORTH LAKE MILOCH. **Size:** 3x3. **Dens:** 8.
**Look:** a lake curving round from NE to S with sandy shores and a small bridge.
**Wild**
- *Main Area*
  - Fishing (Lv11-13): Magikarp, Remoraid, Barboach, Pyukumuku
  - Sky (Lv14-16): Wingull, Drifloon, Corphish, Stunky, Machop, Lombre, Krabby
  - Grass (Lv11-13): Machop, Wingull, Tympole, Corphish, Roselia, Tyrogue, Electrike, Joltik, Snorunt, Vanillite, Klink, Snover, Baltoy, Vulpix, Nincada, Growlithe, Wooper, Natu, Ralts
  - Strong, one that stands or roams (Lv26-65): Galvantula, Machoke, Skuntank, Kingler, Crawdaunt, Thievul, Palpitoad, Crustle, Drifblim
  - Strong too, by the game's own data: Lapras 56
  - Water (Lv41-44): Goldeen, Wingull, Drifloon, Barboach, Vanillite
  - Seen swimming (Lv46-56): Drifblim, Gyarados, Seaking, Octillery, Whiscash, Pelipper, Jellicent, Lanturn, Vanilluxe, Milotic
  - Seen walking about (Lv14-16): Machop, Stunky, Corphish, Nuzleaf, Krabby, Lombre, Tympole, Magikarp, Joltik, Pyukumuku, Vanillite, Snover, Klink, Delibird, Vulpix, Mudbray, Growlithe, Dwebble, Drifloon, Bronzor, Ralts
- *Area 2*
  - Seen walking about (Lv14-16): Machop, Stunky, Tyrogue, Snover, Vulpix, Growlithe, Dwebble, Bronzor
- Fakemon (ours, rare): Caimanoe (water), Talkoo
- Rates and weather: appendix A.
**Come back daily, hidden:** PEARL, BIG PEARL, TINY MUSHROOM, BIG MUSHROOM, POKE BALL, PRISM SCALE.
**Berry trees:** none listed.

## GIANT'S SEAT
**Joins:** W to SOUTH LAKE MILOCH, N to NORTH LAKE MILOCH. **Size:** 2x3. **Dens:** 8.
**Look:** rocky ground at the E edge with a **huge leaning standing stone** shaped like a seat, and a hill.
**Wild**
- Berry tree (Lv30-35): Greedent, Cherubi
- Fishing (Lv30-35): Shellder, Pyukumuku, Gyarados, Cloyster
- Seen walking about (Lv33-38): Bronzor, Nuzleaf, Machoke, Stufful, Lombre, Machop, Gastly, Tyrogue, Wooper, Electrike, Palpitoad, Snover, Snorunt, Delibird, Mudbray, Vulpix, Growlithe, Golett, Duskull, Natu, Munna
- Grass (Lv30-35): Bewear, Diggersby, Tranquill, Bronzor, Onix, Machoke, Haunter, Quagsire, Nuzleaf, Lombre, Manectric, Crawdaunt, Delibird, Swinub, Dwebble, Mudsdale, Xatu, Liepard
- Strong, one that stands or roams (Lv46-65): Steelix, Rhydon, Bisharp, Vikavolt, Duraludon, Bronzong, Galvantula, Abomasnow, Glalie, Mudsdale, Golurk, Dusclops, Musharna
- Fakemon (ours, rare): Barewl, Mountam
- Rates and weather: appendix A.
**Items:** TM81 Bulldoze by the wall behind the great stone; LEFTOVERS by a tree in the NE corner.
**Come back daily, hidden:** 2 ENERGY ROOT, BIG PEARL, REVIVAL HERB, BALM MUSHROOM, PRETTY FEATHER, MAX REVIVE.
**Berry trees:** S of the large rock: SITRUS, CHESTO, ASPEAR, LEPPA, QUALOT, GANLON.

## NORTH LAKE MILOCH
**Joins:** S to SOUTH LAKE MILOCH and GIANT'S SEAT, W to EAST LAKE AXEWELL, N by a wooden bridge to MOTOSTOKE RIVERBANK (**gate: three badges**). **Size:** 3x2. **Dens:** 6.
**Look:** the lake's upper arm, reeds, a cliff that looks down on GIANT'S SEAT, the river coming in from the N.
**Wild**
- Berry tree (Lv14-16): Skwovet, Cherubi
- Fishing (Lv14-16): Magikarp, Barboach, Basculin
- Seen walking about (Lv26-28): Stunky, Bunnelby, Gloom, Purrloin, Palpitoad, Vanillite, Snorunt, Delibird, Klink, Dwebble, Vulpix, Growlithe, Golett, Drifloon, Ralts
- Grass (Lv14-16): Stunky, Stufful, Pidove, Diggersby, Machop, Gastly, Tympole, Grubbin, Joltik, Snorunt, Snover, Delibird, Mudbray, Baltoy, Dwebble, Natu, Ralts
- Strong, one that stands or roams (Lv26-65): Corviknight, Lucario, Xatu, Liepard, Boltund, Seismitoad, Skuntank, Pelipper, Vanillish, Drifblim
- Strong too, by the game's own data: Vanilluxe 47
- Water (Lv42-45): Frillish, Wingull, Drifloon, Barboach, Goldeen, Vanillite
- Seen swimming (Lv36-56): Lapras, Whiscash, Jellicent, Gyarados, Pelipper, Seaking, Vanillish
- Fakemon (ours, rare): Feloam (water), Tricwe
- Rates and weather: appendix A.
**Items:** THUNDER STONE on the cliff over GIANT'S SEAT.
**Come back daily, hidden:** 3 BIG MUSHROOM, 2 PEARL, GREAT BALL, REVIVE.
**Berry trees:** by river in the N: RAWST, PERSIM, HONDEW, ASPEAR, PETAYA.

## MOTOSTOKE RIVERBANK
**Joins:** S over the bridge to NORTH LAKE MILOCH (**gate: three badges**), N to BRIDGE FIELD. **Size:** 2x3. **Dens:** 8.
**Look:** a narrow green valley between the town's brick wall and the cliff, with the river and the tall brown pillars of the **railway viaduct** overhead, big pipes out of
the wall.
**Wild**
- Berry tree (Lv26-28): Greedent, Skwovet, Cherubi
- Fishing (Lv26-28): Arrokuda, Basculin, Barraskewda, Mareanie
- Seen walking about (Lv26-28): Skorupi, Gossifleur, Wooloo, Munchlax, Purrloin, Koffing, Cutiefly, Rookidee, Sawk, Throh, Wimpod, Chewtle, Dewpider, Yamper, Mareanie, Toxel, Sneasel, Vanillite, Pawniard, Rhyhorn, Torkoal, Rolycoly, Salandit, Sudowoodo, Clefairy, Wobbuffet, Duskull
- Grass (Lv26-28): Corvisquire, Noctowl, Eldegoss, Dubwool, Sigilyph, Skorupi, Karrablast, Binacle, Shelmet, Shellos, Wimpod, Boltund, Sneasel, Vanillite, Pawniard, Ferroseed, Rhyhorn, Litwick, Onix, Espurr, Elgyem
- Strong, one that stands or roams (Lv36-65): Snorlax, Drapion, Sigilyph, Conkeldurr, Eldegoss, Ribombee, Corviknight, Rhydon, Clefable
- Strong too, by the game's own data: Bewear 40, Bisharp 52, Linoone 40
- Water (Lv40-43): Basculin, Arrokuda, Mantyke, Vanillite
- Seen swimming (Lv56): Wailmer
- Fakemon (ours, rare): Germuck, Volchik
- Rates and weather: appendix A.
**Items:** FIRE STONE up the hill against the town wall; TM39 Facade left, up a hill by a berry tree and the pipes; LEFTOVERS may fall from the trees.
**Come back daily, hidden:** WISHING PIECE, PRETTY FEATHER, ENERGY ROOT, GREAT BALL, BALM MUSHROOM.
**Berry trees:** on the S by the river: SITRUS, LEPPA, TANGA, COBA, SALAC, LEFTOVERS; up by walls of Motostoke to the N: POMEG, GREPA, QUALOT, KELPSY, HONDEW, TAMATO, LEFTOVERS.

## BRIDGE FIELD
**Joins:** S to MOTOSTOKE RIVERBANK, N to STONY WILDERNESS. **Size:** 4x4. **Dens:** 18.
**Look:** long grass, a pond with an island, and the giant legs of the ROUTE 5 bridge marching across it; under them a second **POKéMON NURSERY** (which side is disputed).
**People:** the Nursery lady; the DIGGING DUO near by; a watt trader near the Nursery (Rotom Rally starts there).
**Wild**
- Berry tree (Lv26-28): Greedent, Cherubi
- Fishing (Lv26-28): Drednaw, Lanturn, Qwilfish, Gyarados, Magikarp
- Seen walking about (Lv27-29): Cutiefly, Zigzagoon, Wobbuffet, Toxel, Noibat, Elgyem, Cufant, Scraggy, Sawk, Croagunk, Throh, Stufful, Cramorant, Bronzor, Frillish, Cubchoo, Sneasel, Maractus, Baltoy, Bonsly, Munna
- Grass (Lv26-28): Thievul, Wobbuffet, Inkay, Liepard, Palpitoad, Ferroseed, Togepi, Karrablast, Diggersby, Shelmet, Binacle, Shellos, Wimpod, Noibat, Sneasel, Vanillite, Cubchoo, Mawile, Litwick, Carkol, Rhyhorn, Rufflet, Sudowoodo, Vullaby, Milcery, Elgyem
- Strong, one that stands or roams (Lv36-65): Garbodor, Ribombee, Golisopod, Linoone, Bewear, Seismitoad, Ferrothorn, Greedent, Drapion, Pangoro, Bronzong, Vanilluxe, Beheeyem, Rhydon, Claydol, Mimikyu
- Strong too, by the game's own data: Beartic 60, Gallade 60, Musharna 60, Noctowl 50, Noivern 50, Obstagoon 65, Weavile 60
- Water (Lv40-43): Goldeen, Qwilfish, Inkay, Vanillite
- Seen swimming (Lv46-56): Seaking, Gyarados, Jellicent, Lanturn, Vanilluxe, Pelipper
- Sky (Lv27-29): Noibat, Woobat, Tranquill, Vanillite
- Fakemon (ours, rare): Monohm, Aveden
- Rates and weather: appendix A.
**Items:** WATER STONE round the back of MOTOSTOKE (W).
**Come back daily, hidden:** 2 BALM MUSHROOM, PUNGENT ROOT, ULTRA BALL, TINY MUSHROOM, GREAT BALL, BIG MUSHROOM.
**Berry trees:** eastern tree under the N bridge: KELPSY, QUALOT, SITRUS, PASSHO, WIKI, LEFTOVERS; middle tree under the N bridge: POMEG, TAMATO, SITRUS, OCCA, FIGY, LEFTOVERS; western tree under the N bridge: HONDEW, GREPA, SITRUS, RINDO, AGUAV, LEFTOVERS; on small island: GANLON, LIECHI, ROSELI, BABIRI, CHOPLE, KASIB, LEFTOVERS.

## STONY WILDERNESS
**Joins:** S to BRIDGE FIELD; N to GIANT'S CAP, DUSTY BOWL and GIANT'S MIRROR. **Size:** 3x3. **Dens:** 23, the most.
**Look:** dry grass, boulders and standing rocks, brown-yellow after the green S.
**Wild**
- *Main Area*
  - Seen walking about (Lv28-30): Zigzagoon, Ninjask, Tyrogue, Baltoy, Golett, Machoke, Scraggy, Croagunk, Dewpider, Cramorant, Bronzor, Yamper, Toxel, Pikachu, Cubchoo, Sneasel, Ferroseed, Maractus, Salandit, Bonsly, Dwebble, Hatenna, Munna, Nickit
  - Grass (Lv26-29): Gurdurr, Ribombee, Impidimp, Eldegoss, Boldore, Cottonee, Swirlix, Spritzee, Barboach, Shellos, Pikachu, Toxel, Applin, Cubchoo, Sneasel, Pawniard, Carkol, Drilbur, Rhyhorn, Shuckle, Thievul, Dottler, Togetic
  - Strong, one that stands or roams (Lv34-65): Claydol, Tsareena, Rhydon, Dusknoir, Golurk, Crustle, Sigilyph, Grimmsnarl, Unfezant, Bronzong, Araquanid
  - Strong too, by the game's own data: Ferrothorn 40
  - Sky (Lv28-30): Tranquill, Sigilyph
- *Area 2*
  - Seen walking about (Lv28-30): Dwebble, Ninjask, Tyrogue, Rufflet, Vullaby, Machoke, Scraggy, Toxicroak, Dewpider, Yamper, Toxel, Pikachu, Cubchoo, Sneasel, Ferroseed, Maractus, Roggenrola, Salandit, Bonsly, Hatenna, Munna, Nickit
- *Area 3*
  - Seen walking about (Lv28-30): Bounsweet, Machop, Tyrogue, Scraggy, Croagunk, Dewpider, Cramorant, Toxel, Pikachu, Cubchoo, Sneasel, Ferroseed, Maractus, Salandit, Bonsly, Dwebble, Hatenna, Munna, Nickit
- Berry tree (Lv26-28): Greedent, Cherubi (from the game's data; which tree is unsure)
- Fakemon (ours, rare): Dialith, Cragoat
- Rates and weather: appendix A.
**Come back daily, hidden:** 3 STARDUST, 3 STAR PIECE, 2 POKE BALL, REVIVE, BALM MUSHROOM, MAX REVIVE.
**Berry trees:** none listed.

## DUSTY BOWL
**Joins:** S to STONY WILDERNESS, E to GIANT'S MIRROR, N to HAMMERLOCKE HILLS, W to GIANT'S CAP (open ground on the map; the game's own list does not join these two: unsure). **Size:** 3x3. **Dens:** 16.
**Look:** a sunken square of red-brown sand with a **stone arch**, two big pillars, dead trees and a small pool. Often a sandstorm.
**Special:** a YAMASK (Galarian) that has lost 49 or more HP becomes RUNERIGUS when you walk under the arch.
**Wild**
- Fishing (Lv40-45): Barraskewda, Lanturn, Qwilfish, Gyarados
- Seen walking about (Lv42-47): Nickit, Koffing, Scraggy, Croagunk, Hitmonlee, Hitmonchan, Electrike, Palpitoad, Cubchoo, Sneasel, Vanillish, Delibird, Snover, Mawile, Swinub, Hippopotas, Growlithe, Drilbur, Vulpix, Shuckle, Wobbuffet, Duskull, Gothorita, Sableye, Duosion
- Grass (Lv40-45): Eldegoss, Dubwool, Hattrem, Applin, Skuntank, Roselia, Pelipper, Barbaracle, Drednaw, Boltund, Charjabug, Piloswine, Abomasnow, Corviknight, Gurdurr, Bronzong, Klang, Ferrothorn, Rhydon, Stunfisk, Coalossal, Mudsdale, Dugtrio, Sudowoodo, Meowstic, Gardevoir
- Strong, one that stands or roams (Lv34-65): Sudowoodo, Bronzong, Kommo-o, Shuckle, Flygon, Mudsdale, Gigalith, Sandaconda, Tyranitar, Claydol, Barbaracle, Sigilyph, Skuntank, Golurk, Rhydon, Seismitoad, Piloswine
- Strong too, by the game's own data: Dusclops 41
- Water (Lv41-45): Shellos, Frillish, Vanillite, Inkay
- Seen swimming (Lv46-56): Gyarados, Gastrodon
- Sky (Lv54): Braviary, Mandibuzz, Togekiss
- Fakemon (ours, rare): Dorsoil, Justyke, Revenankh
- Rates and weather: appendix A.
**Items:** MOON STONE by a rock E; SUN STONE between a rock and the big pillar; TM73 Cross Poison by a tree over the water (bike).
**Come back daily, hidden:** 2 STARDUST, RARE BONE, RAZOR CLAW, TINY MUSHROOM, BIG MUSHROOM, FOSSILIZED BIRD, FOSSILIZED FISH, FOSSILIZED DRAKE, FOSSILIZED DINO.
**Berry trees:** none listed.

## GIANT'S MIRROR
**Joins:** W to DUSTY BOWL, S to STONY WILDERNESS, N to HAMMERLOCKE HILLS. **Size:** 3x3. **Dens:** 10.
**Look:** golden grass round a still pond with a **stone leaning over it**, as if looking at itself.
**Wild**
- *Main Area*
  - Berry tree (Lv26-28): Greedent, Cherubi
  - Fishing (Lv26-28): Drednaw, Mareanie, Chinchou, Gyarados
  - Sky (Lv28-30): Tranquill, Corvisquire
  - Seen walking about (Lv28-30): Woobat, Pumpkaboo, Tranquill, Nickit, Gloom, Butterfree, Sawk, Farfetch'd, Throh, Corsola, Wimpod, Palpitoad, Natu, Chewtle, Helioptile, Joltik, Yamper, Vanillite, Cubchoo, Delibird, Pawniard, Durant, Heatmor, Rhyhorn, Drilbur, Swirlix, Morelull, Cutiefly, Spritzee
  - Grass (Lv26-29): Koffing, Skorupi, Dottler, Budew, Machop, Roselia, Shellos, Joltik, Applin, Swinub, Cubchoo, Snover, Diglett, Torkoal, Hippowdon, Diggersby, Impidimp, Milcery, Mimikyu
  - Strong, one that stands or roams (Lv41-65): Steelix, Machamp, Bellossom, Unfezant, Perrserker, Vileplume, Seismitoad, Xatu, Abomasnow, Vikavolt, Sudowoodo
  - Water (Lv41-45): Shellos, Frillish, Vanillite, Inkay
  - Seen swimming (Lv56): Gastrodon
  - From underground (Lv31-34): Dugtrio, Boldore, Excadrill
- *Area 2* (the edge towards DUSTY BOWL: these are DUSTY BOWL's own POKéMON, seen from here; the game's data gives them to that zone)
  - Seen walking about (Lv42-47): Nickit, Koffing, Scraggy, Croagunk, Hitmonlee, Hitmonchan, Electrike, Palpitoad, Cubchoo, Sneasel, Vanillish, Delibird, Snover, Mawile, Swinub, Hippopotas, Growlithe, Drilbur, Vulpix, Shuckle, Wobbuffet, Duskull, Gothorita, Sableye, Duosion
- Fakemon (ours, rare): Masking, Starphin (water)
- Rates and weather: appendix A.
**Come back daily, hidden:** BIG MUSHROOM, GREAT BALL, PUNGENT ROOT.
**Berry trees:** by pond: KELPSY, HONDEW, TAMATO, POMEG, QUALOT, GREPA, LEFTOVERS.

## GIANT'S CAP
**Joins:** E to DUSTY BOWL (unsure, see there), S to STONY WILDERNESS, W over water to LAKE OF OUTRAGE, N to HAMMERLOCKE HILLS. **Size:** 3x3. **Dens:** 10.
**Look:** a hill crowned with a **rock shaped like a mushroom or a cap**.
**Wild**
- *Main Area*
  - Berry tree (Lv26-28): Greedent, Cherubi
  - Fishing (Lv26-28): Goldeen, Krabby, Corphish, Gyarados
  - Seen walking about (Lv28-30): Noctowl, Linoone, Liepard, Scraggy, Minccino, Croagunk, Gloom, Drednaw, Quagsire, Manectric, Vanillite, Sneasel, Riolu, Carkol, Diggersby, Torkoal, Shuckle, Gothita, Clefairy, Solosis
  - Grass (Lv26-29): Nuzleaf, Dottler, Eldegoss, Stunky, Lombre, Munna, Karrablast, Shelmet, Palpitoad, Shellos, Joltik, Toxel, Snover, Snorunt, Delibird, Pawniard, Golett, Baltoy, Drilbur, Dugtrio, Mudbray, Duskull
  - Strong, one that stands or roams (Lv36-65): Doublade, Drednaw, Orbeetle, Cinccino, Gengar, Corviknight, Coalossal, Seismitoad, Golisopod, Galvantula, Glalie, Beartic, Excadrill, Aegislash
  - From underground (Lv31-34): Rolycoly, Boldore, Rhyhorn
- *Area 2*
  - From underground (Lv41-44): Solrock, Lunatone
  - Seen walking about (Lv28-30): Dottler, Blipbug, Hoothoot, Scraggy, Croagunk, Gloom, Wooper, Chewtle, Vanillite, Sneasel, Riolu, Rolycoly, Torkoal, Bunnelby, Shuckle, Gothita, Clefairy, Solosis
- *Area 3*
  - Seen walking about (Lv29-32): Chewtle, Blipbug, Zigzagoon, Scraggy, Croagunk, Gloom, Wooper, Vanillite, Sneasel, Riolu, Rolycoly, Torkoal, Bunnelby, Shuckle, Gothorita, Clefairy, Solosis
- Fakemon (ours, rare): Stratagem, Miasmite
- Rates and weather: appendix A.
**Items:** DAWN STONE in the grass by the LAKE OF OUTRAGE side where DOTTLER are.
**Come back daily, hidden:** STAR PIECE, LARGE LEEK, POKE BALL, PUNGENT ROOT, REVIVAL HERB.
**Berry trees:** on high cliff by Lake of outrage: GANLON, TAMATO, QUALOT, APICOT, LUM, LEFTOVERS.

## HAMMERLOCKE HILLS
**Joins:** N to HAMMERLOCKE's gate (three badges), S to GIANT'S CAP, DUSTY BOWL and GIANT'S MIRROR, W over a strip of water to LAKE OF OUTRAGE. **Size:** 5x2. **Dens:** 14.
**Look:** steps and slopes below the castle wall.
**People:** a seller of fine foods, one a day at 2200 (BOILED EGG, FRUIT BUNCH, MOOMOO CHEESE, SMOKE-POKE TAIL).
**Wild**
- Berry tree (Lv28-30): Greedent, Cherubi
- Sky (Lv36-39): Unfezant, Corvisquire
- Seen walking about (Lv29-31): Wobbuffet, Stufful, Sudowoodo, Machoke, Pumpkaboo, Palpitoad, Wimpod, Cubchoo, Snorunt, Sneasel, Maractus, Axew, Trapinch, Honedge, Morelull, Gastly
- Grass (Lv28-30): Espurr, Inkay, Corvisquire, Dubwool, Klink, Machoke, Thievul, Hawlucha, Pelipper, Karrablast, Shelmet, Toxel, Charjabug, Swinub, Delibird, Snorunt, Vanillite, Honedge, Growlithe, Baltoy, Vulpix, Dugtrio, Dwebble, Drilbur, Hatenna, Impidimp
- Strong, one that stands or roams (Lv36-65): Hawlucha, Corviknight, Vileplume, Klang, Gourgeist, Copperajah, Roserade, Klinklang, Abomasnow
- Fakemon (ours, rare): Sharmor, Pahar
- Rates and weather: appendix A.
**Come back daily, hidden:** GREAT BALL, REVIVE, REVIVAL HERB, BIG MUSHROOM, STAR PIECE, ENERGY ROOT.
**Berry trees:** S of Hammerlocke entrance: SITRUS, KELPSY, HONDEW, IAPAPA, MAGO, LEFTOVERS; in N W: LEPPA, POMEG, GREPA, WACAN, PETAYA, LEFTOVERS, PAYAPA.

## LAKE OF OUTRAGE
**Joins:** E, over a strip of water, to GIANT'S CAP and HAMMERLOCKE HILLS. **Size:** 3x4. **Dens:** 8. By bike on water only. That means after CIRCHESTER's badge.
**Look:** a wild NW corner: green hills, a **ring of stones**, a big lone tree, a lake and an islet. The strongest POKéMON of the main land.
**Wild**
- Berry tree (Lv50-52): Greedent, Cherubi
- Fishing (Lv50-52): Barraskewda, Lanturn, Qwilfish, Gyarados
- Seen walking about (Lv55-58): Beheeyem, Golurk, Braviary, Sigilyph, Ditto, Mandibuzz, Garbodor, Drapion, Weezing, Hitmontop, Drakloak, Seismitoad, Araquanid, Golisopod, Rotom, Galvantula, Noivern, Haxorus, Morpeko, Glalie, Vanilluxe, Abomasnow, Bergmite, Klinklang, Bisharp, Copperajah, Ninetales, Durant, Lampent, Heatmor, Flygon, Arcanine, Excadrill, Boldore, Zweilous, Pupitar, Wobbuffet, Hatterene, Gothitelle, Reuniclus
- Grass (Lv50-52): Corviknight, Obstagoon, Bewear, Orbeetle, Ditto, Skuntank, Grimmsnarl, Pangoro, Falinks, Dreepy, Jangmo-o, Larvitar, Pelipper, Cramorant, Quagsire, Barbaracle, Deino, Goomy, Boltund, Drednaw, Jellicent, Zweilous, Hakamo-o, Drampa, Sliggoo, Snom, Piloswine, Mr. Mime, Eiscue, Perrserker, Doublade, Togedemaru, Duraludon, Rhydon, Coalossal, Sandaconda, Turtonator, Stonjourner, Dugtrio, Hippowdon, Stunfisk, Pupitar, Claydol, Bronzong, Indeedee, Gardevoir
- Strong, one that stands or roams (Lv46-65): Leafeon, Gardevoir, Hatterene, Grapploct, Espeon, Shiinotic, Vaporeon, Jolteon, Glaceon, Avalugg, Flareon, Chandelure, Umbreon, Rhydon, Sylveon
- Water (Lv40-43): Mantyke, Mantine, Barraskewda, Vanillite
- Seen swimming (Lv46-60): Seaking, Gyarados, Lapras, Lanturn, Jellicent, Vanilluxe, Pelipper, Milotic
- Fakemon (ours, rare): Solotl, Aqualisk (water)
- Rates and weather: appendix A.
**Items:** ASSAULT VEST by the tree NW; TM65 Shadow Claw in the corner by a tree and a den at the big hill; FOCUS SASH at the cliff over the lake.
**Come back daily, hidden:** 2 PEARL, PEARL STRING, BIG PEARL, REVIVE, BIG MUSHROOM, DAWN STONE, SHINY STONE, DUSK STONE, FIRE STONE, THUNDER STONE, WATER STONE, LEAF STONE, ICE STONE.
**Berry trees:** on small island: APICOT, PETAYA, HABAN, YACHE, CHARTI, SHUCA, LEFTOVERS.

**Fire Ash and the Wild Area:** six maps called only "Wild Area", none named by zone, most with no exits. Our guesses (**unsure**): 222 (50x58) the MILOCH lakes with the bridge; 259 (58x58) the
RIVERBANK or BRIDGE FIELD; 397 (58x27) the DUSTY BOWL; 187 (52x32) STONY WILDERNESS; 232 (49x27) ROLLING FIELDS with WEST LAKE; 183 (55x32) none. All bare and half tree wall: use them for
ideas only.


# Part 3: the Isle of Armor

A warm, wild island E of the main land, once bought and wrapped round by one man: MUSTARD, an old Champion, who built his dojo there. You come by train from WEDGEHURST with the
ARMOR PASS, after HOP's last battle in the WEALD. The whole island is like the Wild Area: zones without walls, weather, dens, POKéMON that walk behind you. **No Fire Ash maps of any of it.**

**The Isle opens in rings [ours].** MUSTARD's students stretch **white ropes** where a new pupil may not go yet, and take them in trial by trial: the N bridge with the uniform; the FOREST OF FOCUS, the LOWLANDS and WARM-UP TUNNEL after the first trial; POTBOTTOM DESERT after the second (fallen rock);
CHALLENGE BEACH, the caves, CHALLENGE ROAD and the towers after the third. Off every shore a **pack of SHARPEDO** turns the bike back until URSHIFU is at your side. The spots are in the table "Choke points".

**Things of the whole island**
- **151 lost DIGLETT** (Alolan): only three hairs show above the ground. The DIGLETT TRAINER at the station marks how many are left in each zone and rewards you with Alolan POKéMON: 5 MEOWTH, 10
  SLOWPOKE (Galarian), 20 VULPIX, 30 SANDSHREW, 40 RAICHU, 50 MAROWAK, 75 EXEGGUTOR, 100 the Alolan starter that matches your own (GROOKEY: ROWLET; SCORBUNNY: LITTEN; SOBBLE: POPPLIO), 150
  a DIGLETT. By zone: FIELDS OF HONOR 18 (one source 19), WETLANDS 20, FOREST 8, CHALLENGE BEACH 9, BRAWLERS' CAVE 7, CHALLENGE ROAD 8, COURAGEOUS CAVERN 7, LOOP LAGOON 7, LOWLANDS 15, WARM-UP
  TUNNEL 3, POTBOTTOM 10, WORKOUT SEA 11, STEPPING-STONE SEA 7, INSULAR SEA 6, HONEYCALM SEA 3, HONEYCALM ISLAND 11. For a tile map: hidden spots on sand and bare earth.
- **GALARICA TWIGS** under trees: 8 make a CUFF (SLOWPOKE to SLOWBRO), at the lady on the big island in WORKOUT SEA. 15 make a WREATH (SLOWKING), in the Tundra.
- **ARMORITE ORE,** from dens and rocks: pays the dojo's move tutor (5), DIGGING PA (7 for 800 to 8000 W), LADY CLEAR (10, sets a POKéMON's training back to nothing).
- **MAX MUSHROOMS** grow on cave walls after dens are cleared; three make MAX SOUP, which gives or takes the Gigantamax gift.
- **Weather:** clear, cloud, rain, thunder, sun and fog. Never snow. In POTBOTTOM DESERT sand in place of thunder.
- **REGINA,** the girl who swaps: near the caves, a new wish each time (how often: unsure); she gives the other form of the Galarian POKéMON you show, always Lv15: MEOWTH, MR. MIME, ZIGZAGOON, STUNFISK and WEEZING in their old forms, EXEGGUTOR and MAROWAK in their Alolan ones; FARFETCH'D and DARUMAKA in Sword only, CORSOLA and PONYTA in Shield only.
- **Levels** come in two sets: about 10 to 30 if you come early, 58 to 75 if you are Champion. With us you always come as Champion, so the second set is the one that tells.

## ARMOR STATION and FIELDS OF HONOR
**Joins:** N to SOOTHING WETLANDS over a bridge (rope until the uniform); S to WORKOUT SEA (SHARPEDO until a tower); MASTER DOJO in its middle; COURAGEOUS CAVERN by a river mouth W (rope until the third trial). **Size:** 5x3. **Dens:** 20 on its page.
**Look:** a white beach under low cliffs with flowers, the round station house and crates; a slope up to green lawns and the dojo; a bridge over the river; ledges that look over the WETLANDS and the sea.
**Buildings:** the STATION: a scientist (MARK CHARM for the full Isle POKéDEX), a woman who sells clothes (3000 W), trains.
**People:** KLARA or AVERY at the door; the DIGLETT TRAINER; berry seller (ORAN, CHERI, CHESTO, PECHA 80); two ingredient sellers; a watt trader (POKé BALL 10 W, GREAT 30, ULTRA 40, POTION 10, SUPER 40,
HYPER 80, X SP. DEF 20, WISHING PIECE 3000, and records).
**Trainers**
- Klara: Venipede Lv10, Slowpoke Lv12
- Klara: Venipede Lv58, Slowpoke Lv60
- Avery: Abra Lv10, Slowpoke Lv12
- Avery: Abra Lv58, Slowpoke Lv60
**Wild**
- Berry tree (Lv13-18): Skwovet, Applin
- Fishing (Lv13-18): Magikarp, Remoraid, Octillery
- From underground (Lv10-15): Slowpoke
- Seen walking about (Lv10-15): Buneary, Jigglypuff, Abra, Klefki, Chansey, Inkay, Krabby, Fomantis, Ralts, Blissey
- Grass (Lv13-18): Blipbug, Buneary, Jigglypuff, Happiny, Inkay, Krabby, Fomantis, Ralts
- Strong, one that stands or roams (Lv15-27): Kingler, Rockruff, Lopunny, Starmie, Toxapex, Comfey, Zorua, Malamar, Marill, Pikachu, Luxio, Drednaw, Fletchinder, Wigglytuff, Kadabra
- Strong too, by the game's own data: the roaming MOLTRES 70, once its scene in the Tundra is done
- Water (Lv40-45): Tentacool, Wingull, Mantyke, Tentacruel, Pelipper, Drifloon
- Fakemon (ours, rare): Minyan, Squick
- Rates and weather: appendix A.
**Items:** STYLE CARD after the first battle; PEARL STRING hidden, MAX REVIVE at the coast SW of the station; SUN STONE on the cliff over the river; EXPERT BELT at a crate by the dojo; NUGGET hidden behind a
dojo pillar; TR64 Focus Blast by crates E of it; FANCY APPLE under trees; HP UP by a tree on the E cliff. *Hidden on the beach:* PEARL, BIG PEARL, STARDUST, SOFT SAND. *Hidden by rocks:* 2 REVIVE, WISHING PIECE. *Under trees:* GALARICA TWIG,
ENERGY ROOT, mushrooms, LARGE LEEK, GREAT BALL.
**Berry trees:** by Train Station: RAWST, RED APRICORN; on W coast: PINK APRICORN, PECHA; by large rock: KASIB, YELLOW APRICORN; by Dojo: COBA, LEPPA, BLACK APRICORN.

## MASTER DOJO
**Joins:** inside FIELDS OF HONOR. **Size:** outside 2x2; hall 2x2; back court 2x1.
**Look:** a long wooden house with a **yellow tiled roof**, red lanterns, a vegetable patch, crates; a blue court floor inside with yellow pillars and scrolls. Doors at the back open on a **battle court under the cliff**.
**Rooms:** hall with the court; kitchen with the MAX SOUP pot; HYDE's corner with the CRAM-O-MATIC; beds (you may rest); vending machine (FRESH WATER 100, SODA POP 150, LEMONADE 250), later one for vitamins.
**People:** MUSTARD; his wife HONEY, who runs the place; their son HYDE, an inventor; students in yellow; KLARA or AVERY.
**What it offers:** move tutor; **CRAM-O-MATIC** (four items in, one out; 500 W to start it, after the second trial); **RESTRICTED SPARRING** (three POKéMON of one type, five fights, 30 BP);
**upgrades HONEY asks WATTS for:** hair stylist 5000, Rotomi 10,000 and 20,000, drinks 30,000, 40,000 and 50,000, more ingredients 100,000, vitamins 200,000, 300,000 and 400,000, a card background 500,000, her League Card
800,000, a battle with her 1,000,000, and her rare card 3,280,000.
**Gifts:** EXP. CHARM (HYDE); BULBASAUR or SQUIRTLE that can Gigantamax (first trial); KUBFU Lv10 (after the third); PORYGON Lv25 (HYDE).
**Gate:** the back court's doors are barred until the MAX SOUP is cooked (second trial).
**Trainers** (the games' first sets are for an early visit, the second as Champion; with us the visit is always as Champion; MUSTARD's last team in full after HONEYCALM ISLAND)
- Dojo Master Mustard: Mienfoo Lv13, Shinx Lv13
- Dojo Master Mustard: Mienfoo Lv61, Shinx Lv61
- Klara: Skorupi Lv23, Weezing Lv24, Whirlipede Lv24, Slowbro Lv25
- Klara: Skorupi Lv65, Weezing Lv66, Whirlipede Lv66, Slowbro Lv67
- Avery: Ponyta Lv23, Swoobat Lv24, Kadabra Lv24, Slowbro Lv25
- Avery: Ponyta Lv65, Swoobat Lv66, Kadabra Lv66, Slowbro Lv67
- Avery: Rapidash Lv65, Swoobat Lv66, Alakazam Lv66, Slowbro Lv67
- Klara: Drapion Lv65, Weezing Lv66, Scolipede Lv66, Slowbro Lv67
- Dojo Master Mustard: Mienshao Lv73, Luxray Lv73, Lycanroc Lv75, Corviknight Lv74, Kommo-o Lv75, Urshifu Lv75
- Dojo Matron Honey: Blissey Lv60, Gallade Lv59, Salazzle Lv58, Darmanitan Lv58, Togekiss Lv60, Blastoise Lv60
- Dojo Matron Honey: Blissey Lv60, Gallade Lv59, Salazzle Lv58, Darmanitan Lv58, Togekiss Lv60, Venusaur Lv60
- Dojo Matron Honey: Blissey Lv75, Gallade Lv74, Salazzle Lv73, Darmanitan Lv73, Togekiss Lv75, Blastoise Lv75 or Venusaur Lv75
- Gym Leader Avery: Slowbro Lv68, Swoobat Lv68, Rapidash Lv68, Alakazam Lv69, Slowking Lv70
- Gym Leader Klara: Slowking Lv68, Weezing Lv68, Drapion Lv68, Scolipede Lv69, Slowbro Lv70
- Dojo Master Mustard: Mienshao Lv78, Luxray Lv78, Lycanroc Lv80, Corviknight Lv79, Kommo-o Lv80, Urshifu Lv80

## SOOTHING WETLANDS
**Joins:** S to FIELDS OF HONOR; N to FOREST OF FOCUS; W along the river to CHALLENGE BEACH and a cave mouth of COURAGEOUS CAVERN; E to BRAWLERS' CAVE. **Size:** 4x4. **Dens:** 18. Ropes: N until the first trial is done; W, the cave mouth and E until the third.
**Look:** shallow pools in yellow grass with orange flowers, logs, mud; a small lake with DREDNAW; a pond with a one-tree island; a river bank W.
**Wild**
- Berry tree (Lv13-18): Skwovet, Applin
- Fishing (Lv13-18): Magikarp, Barboach, Whiscash
- Swamp (Lv10-15): Wooper, Chewtle
- Seen walking about (Lv10-15): Skorupi, Dunsparce, Wooper, Bouffalant, Lickitung, Chansey, Pawniard, Croagunk, Corphish, Goomy, Fomantis, Blissey
- Grass (Lv13-18): Shelmet, Skorupi, Dunsparce, Happiny, Pawniard, Corphish, Fomantis
- Strong, one that stands or roams (Lv15-42): Bouffalant, Lickilicky, Lopunny, Rockruff, Quagsire, Drapion, Drednaw, Comfey, Malamar, Zorua, Scraggy, Croagunk, Marill, Poliwhirl, Politoed, Luxray, Luxio, Raichu, Pikachu, Talonflame, Lilligant, Fletchinder, Kadabra, Wigglytuff, Blissey, Azumarill
- Strong too, by the game's own data: Barraskewda 42, Emolga 20, the roaming MOLTRES 70, once its scene in the Tundra is done
- Fakemon (ours, rare): Fortog, Gorgarden, Snugglow
- Rates and weather: appendix A.
**Items:** POKé DOLL by a tree at the river, S; TR77 Grass Knot at the tree NW; BLACK SLUDGE in the small N marsh; PROTEIN by a tree near the N cave; DAMP ROCK by the log in the great marsh; TR45 Muddy Water in a log towards the cave; TR26 Endure on the
cliff at COURAGEOUS CAVERN; hidden in the plants by the river MINTS of every nature; GALARICA TWIG.
**Berry trees:** next to marsh in S: PINK APRICORN, SALAC, MAGO; by N wall: GANLON, YELLOW APRICORN, IAPAPA; next to N wall: GREEN APRICORN, AGUAV, APICOT; by river: LIECHI, RED APRICORN, FIGY.

## FOREST OF FOCUS
**Joins:** S to SOOTHING WETLANDS; N over a bridge to TRAINING LOWLANDS; W to CHALLENGE BEACH. **Size:** 4x3. **Dens:** 12. The W edge is roped until the third trial is done.
**Look:** a dark, damp jungle of tall trees, vines and ferns, cut by a stream with small wooden bridges; two paths, S and N of the water; a dead end with a berry tree. It rains a lot.
**Wild**
- Berry tree (Lv13-18): Skwovet, Applin, Emolga
- Fishing (Lv13-18): Magikarp, Goldeen, Arrokuda
- Water (Lv40-45): Corphish, Arrokuda, Cramorant
- Seen walking about (Lv10-15): Venipede, Foongus, Tangela, Pikachu, Passimian, Chansey, Oranguru, Pawniard, Croagunk, Corphish, Goomy, Fomantis, Silicobra, Zorua, Blissey
- Grass (Lv13-18): Karrablast, Venipede, Foongus, Happiny, Pawniard, Corphish, Fomantis, Silicobra, Zorua
- Strong, one that stands or roams (Lv15-42): Passimian, Pikachu, Tangrowth, Amoonguss, Cramorant, Emolga, Oranguru, Scolipede, Crawdaunt, Shelmet, Accelgor, Golduck, Goomy, Raichu, Luxray, Pichu, Pinsir, Lurantis, Larvesta, Comfey, Heracross, Sandslash, Escavalier, Cubone, Wigglytuff, Zorua, Azumarill, Gardevoir, Jigglypuff
- Seen swimming (Lv42): Whiscash, Barraskewda
- Fakemon (ours, rare): Mumbao, Bamboon, Necturine
- Rates and weather: appendix A.
**Items:** HYPER POTION by the berry tree; LEAF STONE far SE; TR78 Sludge Wave by a tree and a den (bike); SHED SHELL by a tree at the river; MIRACLE SEED near the way to the beach (walkthrough); STICKY BARB hidden at the S way in. Under trees: APRICORNS of every colour,
mushrooms, OLD GATEAU, WISHING PIECE, GALARICA TWIG.
**Berry trees:** behind tree in South of forest: MIRACLE SEED; by Challenge Beach entrance: BLACK APRICORN, RED APRICORN, BLUE APRICORN, YELLOW APRICORN; by Soothing Wetlands Entrance: WHITE APRICORN, SITRUS; in alcove by Passimian/Oranguru: SITRUS, PINK APRICORN; in northern alcove: BLUE APRICORN, BLACK APRICORN; by river: BLUE APRICORN, SITRUS, WHITE APRICORN, YELLOW APRICORN; near river by grass: YELLOW APRICORN, SITRUS, BLACK APRICORN; by bridge: GREEN APRICORN.

## CHALLENGE BEACH and the TOWER OF WATERS
**Joins:** E to SOOTHING WETLANDS and FOREST OF FOCUS; N to HONEYCALM SEA; W, past the tower, to STEPPING-STONE SEA; a cave mouth to COURAGEOUS CAVERN. The tower stands on a sandbar W. **Size:** 4x3. **Dens:** 16. Every way in is roped until the third trial is done; the seas have SHARPEDO until a tower is climbed.
**Look:** a wide yellow beach, two rocks with a gap, a river mouth, and a **plank bridge with lanterns** to a tall **blue tower** of five floors.
**Wild**
- Berry tree (Lv13-18): Skwovet, Applin
- Fishing (Lv13-18): Magikarp, Wishiwashi, Dhelmise
- From underground (Lv10-15): Staryu
- Seen walking about (Lv10-15): Magnemite, Psyduck, Dedenne, Morpeko, Chansey, Inkay, Shinx, Fomantis, Blissey
- Grass (Lv13-18): Blipbug, Buneary, Jigglypuff, Happiny, Inkay, Shinx, Fomantis
- Strong, one that stands or roams (Lv15-50): Lopunny, Comfey, Pelipper, Drednaw, Morpeko, Dedenne, Marill, Cramorant, Drapion, Malamar, Crawdaunt, Drifblim, Swoobat, Golisopod, Magneton, Raichu, Golduck, Luxray, Magnezone, Lilligant, Lurantis, Fletchinder, Volcarona, Kingler, Starmie, Wigglytuff, Azumarill, Toxapex
- Strong too, by the game's own data: the roaming MOLTRES 70, once its scene in the Tundra is done
- Water (Lv40-45): Tentacool, Wingull, Tentacruel, Pelipper, Cloyster, Lanturn, Jellicent, Barraskewda
- Seen swimming (Lv42-50): Tentacruel, Gyarados, Octillery, Barraskewda, Crawdaunt, Jellicent, Cloyster, Lanturn
- Also in the water (Lv40-45, the game's data): Corphish, Arrokuda, Drifloon
- Fakemon (ours, rare): Shrimputy, Sponaree (water)
- Rates and weather: appendix A.
**Items:** TR98 Liquidation and MYSTIC WATER behind the tower; ZINC by the grass E of it; CELL BATTERY in the far corner by a den; TR80 Electro Ball in the corner towards the forest. By the river: mints, LARGE LEEK, REVIVAL HERB. Beach: pearls, SOFT SAND, DIVE BALL.
**Berry trees:** on Southern Beach: BLUE APRICORN, WIKI, PETAYA; in grass near river: BLACK APRICORN, MARANGA.
**TOWER OF WATERS:** five floors, each 1x1: a small court with candles, a stair up; the top has lanterns and the **scroll of water**. KUBFU alone may fight.
- *1F*
  - Master Dojo Student: Psyduck Lv23 or Psyduck Lv65
- *2F*
  - Master Dojo Student: Krabby Lv24 or Krabby Lv66
- *3F*
  - Master Dojo Student: Marill Lv25 or Marill Lv67
- *4F*
  - Master Dojo Student: Poliwhirl Lv26 or Poliwhirl Lv68
- *5F*
  - Dojo Master Mustard: Kubfu Lv30 @Focus Sash or Kubfu Lv70 @Focus Sash

## COURAGEOUS CAVERN
**Joins:** N to SOOTHING WETLANDS and CHALLENGE BEACH; E to FIELDS OF HONOR by the river; SW to LOOP LAGOON. **Size:** 5x4. **Dens:** 12. All its mouths are roped until the third trial is done.
**Look:** a big brown cave with a river running through it (bike). A first round room with a den; down the river to a hall with a great pillar; one path slopes down to a room with three dens (TR37 Taunt), the other over the water to the LAGOON.
**People:** a girl high up in the cave wants to swap for a FARFETCH'D.
**Wild**
- Fishing (Lv16-21): Magikarp, Shellder, Cloyster
- Water (Lv40-45): Tentacool, Clobbopus
- From underground (Lv13-16): Chewtle
- Seen walking about (Lv13-18): Chewtle, Woobat, Wimpod, Pincurchin, Dwebble, Chansey, Blissey
- Strong, one that stands or roams (Lv28-42): Crustle, Druddigon, Golisopod, Swoobat, Drednaw
- Strong too, by the game's own data: Barraskewda 42
- Seen swimming (Lv42): Tentacruel, Whiscash
- Fakemon (ours, rare): Moreel (water), Slothohm
- Rates and weather: appendix A.
**Items:** TR37 Taunt behind a rock at the bottom by three dens; ICY ROCK high up by the girl; under rocks STARDUST, DUSK, QUICK and GREAT BALLS, ARMORITE ORE, MAX REVIVE; OVAL STONE hidden in the water; MAX MUSHROOMS on the walls.

## LOOP LAGOON
**Joins:** E to COURAGEOUS CAVERN, W to STEPPING-STONE SEA. **Size:** 3x3. **Dens:** 8.
**Look:** a **ring of cliffs round blue water**, two small beaches, a middle island with a path up to a berry tree.
**Wild**
- Berry tree (Lv19-24): Skwovet, Applin
- Fishing (Lv19-24): Magikarp, Shellder, Cloyster
- From underground (Lv16-21): Sandygast
- Seen walking about (Lv16-21): Clobbopus, Wingull, Mareanie, Pincurchin, Dwebble, Chansey, Inkay, Krabby, Fletchling, Drifloon, Blissey
- Grass (Lv19-24): Blipbug, Clobbopus, Wingull, Happiny, Inkay, Krabby, Fletchling, Drifloon
- Strong, one that stands or roams (Lv22-50): Drednaw, Pincurchin, Grapploct, Alakazam, Rockruff, Malamar, Toxapex, Palossand, Zoroark, Pelipper, Luxio, Magnezone, Luxray, Larvesta, Talonflame, Wigglytuff
- Strong too, by the game's own data: the roaming MOLTRES 70, once its scene in the Tundra is done
- Seen swimming (Lv42-50): Gyarados, Tentacruel, Octillery, Jellicent, Cloyster, Lanturn
- Also in the water and over it (Lv40-45, the game's data): Tentacool, Fletchinder
- Fakemon (ours, rare): Swirlpool (water), Corsoreef (water)
- Rates and weather: appendix A.
**Items:** HEAT ROCK by a tree at the cave; TR25 Psyshock by logs on the beach; SEA INCENSE by the big rock on the island; on the beaches pearls, STARDUST, SOFT SAND, WISHING PIECE; HONEY in plants; GALARICA TWIG.
**Berry trees:** on central Island: QUALOT.

## BRAWLERS' CAVE
**Joins:** W to SOOTHING WETLANDS, N and up to CHALLENGE ROAD. **Size:** 3x4. **Dens:** 2. Roped until the third trial is done.
**Look:** a tall brown cave; a stream at the bottom; the path climbs round a giant pillar, over a bridge, out at the top.
**Wild**
- Water (Lv40-45): Poliwag, Barboach
- Seen walking about (Lv13-18): Whismur, Woobat, Poliwag, Azurill, Lickitung, Chansey, Psyduck, Blissey
- Strong, one that stands or roams (Lv22-42): Poliwrath, Loudred, Swoobat, Druddigon, Golduck, Gigalith
- Strong too, by the game's own data: Crustle 26, Rockruff 22, Scrafty 26, Toxicroak 26
- Seen swimming (Lv42): Whiscash
- Fakemon (ours, rare): Jungore, Tactite
- Rates and weather: appendix A.
**Items:** RARE BONE by the pillar; TR31 Iron Tail by the den halfway up; IRON near the top way out; NORMAL GEM hidden there; under rocks MOON STONE, HARD STONE, MAX REVIVE, STAR PIECE, several BALLS; in a nook ARMORITE ORE, NUGGET, RARE CANDY.

## CHALLENGE ROAD and the TOWER OF DARKNESS
**Joins:** S to BRAWLERS' CAVE, W to TRAINING LOWLANDS. **Size:** 3x5, a climb. **Dens:** 8.
**Look:** dry yellow cliffs, a rock arch, tall grass on slopes, then a long stair to a **red tower** of five floors on the highest ground of the island.
**Wild**
- Seen walking about (Lv16-21): Roggenrola, Mienfoo, Salandit, Skarmory, Rockruff, Chansey, Pawniard, Jangmo-o, Shinx, Fletchling, Silicobra, Scraggy, Blissey
- Grass (Lv19-24): Blipbug, Roggenrola, Mienfoo, Happiny, Pawniard, Shinx, Fletchling, Silicobra
- Strong, one that stands or roams (Lv22-40): Mienshao, Lycanroc, Rockruff, Skarmory, Bisharp, Braviary, Mandibuzz, Scrafty, Toxicroak, Magneton, Salazzle, Pinsir, Jangmo-o, Heracross, Crustle, Scizor, Gallade, Drifblim
- Strong too, by the game's own data: Herdier 28
- Fakemon (ours, rare): Empirilla, Ratsy
- Rates and weather: appendix A.
**Items:** METAL COAT above the grass by the cave; EVERSTONE hidden on the right-hand path; MUSCLE BAND W of the foot of the stairs; BLACK GLASSES and TR95 Throat Chop behind the tower; under rocks ARMORITE ORE, HARD STONE, NUGGETS.
**Berry trees:** none listed.
**TOWER OF DARKNESS:** built like the other, red, with the **scroll of darkness**.
- *1F*
  - Master Dojo Student: Zorua Lv23 or Zorua Lv65
- *2F*
  - Master Dojo Student: Scraggy Lv24 or Scraggy Lv66
- *3F*
  - Master Dojo Student: Inkay Lv25 or Inkay Lv67
- *4F*
  - Master Dojo Student: Krokorok Lv26 or Krokorok Lv68
- *5F*
  - Dojo Master Mustard: Kubfu Lv30 @Focus Sash or Kubfu Lv70 @Focus Sash

## TRAINING LOWLANDS
**Joins:** S to FOREST OF FOCUS; NE to WARM-UP TUNNEL; E to CHALLENGE ROAD and by it to BRAWLERS' CAVE; W to HONEYCALM SEA. **Size:** 5x3. **Dens:** 14. The ways E are roped until the third trial is done; the sea has SHARPEDO until a tower is climbed.
**Look:** a big sunny meadow in a ring, wide trees, mounds, red flowers, a small lake with an island, a beach W, the plateau's brown wall N. TAUROS, MILTANK and KANGASKHAN herds.
**People:** DIGGING PA by the tunnel (one source puts him by LOOP LAGOON).
**Wild**
- Berry tree (Lv16-21): Skwovet, Applin
- Fishing (Lv16-21): Magikarp, Carvanha, Sharpedo
- Water (Lv40-45): Corphish, Arrokuda, Cramorant
- From underground (Lv13-18): Staryu
- Seen walking about (Lv13-18): Lillipup, Tauros, Miltank, Scyther, Pinsir, Chansey, Heracross, Inkay, Shinx, Fomantis, Silicobra, Blissey
- Grass (Lv16-21): Lillipup, Blipbug, Happiny, Inkay, Shinx, Fomantis, Silicobra
- Strong, one that stands or roams (Lv22-42): Stoutland, Kangaskhan, Scyther, Pinsir, Tauros, Herdier, Golduck, Miltank, Heracross, Bisharp, Drapion, Swoobat, Karrablast, Kingler, Pelipper, Malamar, Shelmet, Scrafty, Toxicroak, Luxray, Luxio, Magneton, Accelgor, Lilligant, Fletchinder, Talonflame, Scizor, Crustle, Skarmory, Escavalier, Jangmo-o, Wigglytuff, Comfey, Drifblim, Azumarill, Gardevoir
- Seen swimming (Lv42): Barraskewda, Crawdaunt
- Fakemon (ours, rare): Tracton, Feleng
- Rates and weather: appendix A.
**Items:** UPGRADE and MOOMOO MILK along the cliff up to the cave; CARBOS by a tree at its mouth; TR49 Calm Mind in a river nook SW; RARE CANDY hidden at the tip of the lake island, another on the beach; ABSORB BULB hidden in the red flowers; plants: REVIVAL HERB,
ETHER, LARGE LEEK; beach: pearls.
**Berry trees:** by Brawlers' Cave: COBA, WHITE APRICORN; in lake: GREPA.

## WARM-UP TUNNEL
**Joins:** S to TRAINING LOWLANDS, N to POTBOTTOM DESERT. **Size:** 2x2, one fork. The N mouth is choked with rock until the second trial is done.
**Look:** a short warm brown cave with roots; left ends at TR76 Stealth Rock, right at the MAX MUSHROOMS of the second trial.
**Trainers**
- Klara: Slowpoke Lv18, Koffing Lv18, Whirlipede Lv19
- Klara: Slowpoke Lv62, Koffing Lv62, Whirlipede Lv63
- Avery: Slowpoke Lv18, Woobat Lv18, Kadabra Lv19
- Avery: Slowpoke Lv62, Woobat Lv62, Kadabra Lv63
**Wild**
- Seen walking about (Lv16-21): Sandshrew, Cubone, Torkoal, Kangaskhan, Chansey, Blissey
- Fakemon (ours, rare): Rebble, Swabone
- Rates and weather: appendix A.
**Items:** TR76 Stealth Rock W; THICK CLUB hidden by a rock at the fork; HEAL BALL hidden.

## POTBOTTOM DESERT
**Joins:** S to WARM-UP TUNNEL. **Size:** 5x2. **Dens:** 6.
**Look:** a long bowl of **orange sand** on the N plateau with a wall all round, one great dune in the middle, a few dry trees. Sandstorms.
**Wild**
- Seen walking about (Lv19-24): Sandile, Rhyhorn, Torkoal, Rufflet, Chansey, Vullaby, Pawniard, Jangmo-o, Shinx, Fletchling, Silicobra, Scraggy, Blissey
- Strong, one that stands or roams (Lv42-50): Rhyperior, Marowak, Rhydon, Sandaconda, Braviary, Mandibuzz, Krookodile, Krokorok, Torkoal, Volcarona, Sandslash
- Fakemon (ours, rare): Terrabbit, Saharaja
- Rates and weather: appendix A.
**Items:** SMOOTH ROCK E of the way in and ROCKY HELMET N of it; FIRE STONE by a tree at the N wall; TR21 Reversal in the rocks there; TR81 Foul Play by a rock E; PROTECTOR NE; FLAME ORB by the trees in the middle; RARE BONE hidden on top of the dune, BOTTLE CAP in it;
hidden in sand: ARMORITE ORE, SHINY STONE, SUN STONE, STARDUST, WISHING PIECE, MAX REPEL, QUICK and ULTRA BALL.

## WORKOUT SEA
**Joins:** N to FIELDS OF HONOR; runs W to STEPPING-STONE SEA. **Size:** 7x3, S and E of the island. **Dens:** 14. Opens when a tower is climbed.
**Look:** bright open sea with islands: a beach W, a large green one S, sandy ones with a rock, a grassy one NE with a big tree. SHARPEDO rush at you. A **WAILORD (Lv80) as big as a house** swims here.
**People:** the TWIG lady on the largest island; LADY CLEAR on another.
**Wild**
- Grass (Lv43-48): Blipbug, Ditto, Exeggcute, Happiny
- Berry tree (Lv43-48): Skwovet, Applin
- Fishing (Lv43-48): Magikarp, Remoraid, Octillery
- Sharpedo (Lv40-45): Sharpedo
- Seen walking about (Lv40-45): Ditto, Exeggcute, Chansey, Blissey
- Strong, one that stands or roams (Lv50-80): Exeggutor, Ditto, Rotom
- Strong too, by the game's own data: the roaming MOLTRES 70, once its scene in the Tundra is done
- Water (Lv40-45): Mantyke, Wingull, Tentacool, Clauncher, Gyarados, Clawitzer, Skrelp, Dragalge, Tentacruel, Jellicent, Pelipper, Chinchou, Lanturn, Fletchinder, Drifloon
- Fakemon (ours, rare): Sharfin, Chompal
- Rates and weather: appendix A.
**Items:** TR43 Overheat on the big SW island; RARE CANDY on a small S island; CALCIUM on the one near FIELDS OF HONOR; DUBIOUS DISC on the southernmost; DESTINY KNOT behind a rock by the berry tree on the largest, REPEAT BALL and AGUAV BERRY hidden with it;
GALARICA CUFF for 8 TWIGS; feathers hidden in the sea.
**Berry trees:** from tree: KELPSY; on E Island: TAMATO.

## STEPPING-STONE SEA
**Joins:** E to LOOP LAGOON, WORKOUT SEA and CHALLENGE BEACH; N to INSULAR SEA. **Size:** 4x4. **Dens:** 18.
**Look:** a row of rocks and islets like stones across a stream: a long thin one N, a small round one, tall rocks no one can climb, a bigger one S with tall grass and a big tree.
**Wild**
- *Main Area*
  - Grass (Lv43-48): Blipbug, Skwovet, Exeggcute, Happiny
  - Berry tree (Lv43-48): Skwovet, Applin, Flapple, Appletun
  - Fishing (Lv43-48): Magikarp, Wishiwashi
  - Sharpedo (Lv40-45): Sharpedo
  - Seen walking about (Lv40-45): Wingull, Exeggcute, Chansey, Blissey
  - Water (Lv40-45): Wingull, Tentacool, Frillish, Mantyke, Clauncher, Gyarados, Clawitzer, Skrelp, Dragalge, Tentacruel, Jellicent, Pelipper, Chinchou, Lanturn, Fletchinder, Drifloon
- *Area 2*
  - Seen walking about (Lv40-45): Skwovet, Exeggcute, Chansey, Blissey
  - Strong too, by the game's own data: the roaming MOLTRES 70, once its scene in the Tundra is done
- Fakemon (ours, rare): Frynai, Birbie (on the islets)
- Rates and weather: appendix A.
**Items:** TR89 Hurricane and hidden PSYCHIC SEED at the cliff of the N island; TOXIC ORB on the southernmost; the other three SEEDS under trees; pearls, ARMORITE ORE; feathers in the sea.
**Berry trees:** on large island: HONDEW.

## INSULAR SEA
**Joins:** S to STEPPING-STONE SEA, E to HONEYCALM SEA. **Size:** 3x3. **Dens:** 10.
**Look:** one round island full of flowers with a berry tree, and a small one by it.
**Wild**
- Grass (Lv43-48): Blipbug, Wingull, Exeggcute, Happiny
- Berry tree (Lv43-48): Skwovet, Applin
- Fishing (Lv43-48): Magikarp, Wishiwashi
- Sharpedo (Lv40-45): Sharpedo
- Strong, one that stands or roams (Lv45-50): Exeggutor, Zoroark, Pelipper, Magnezone, Volcarona, Alakazam, Comfey
- Strong too, by the game's own data: the roaming MOLTRES 70, once its scene in the Tundra is done
- Water (Lv40-45): Wingull, Tentacool, Horsea, Mantyke, Clauncher, Gyarados, Clawitzer, Skrelp, Dragalge, Tentacruel, Jellicent, Pelipper, Chinchou, Lanturn, Fletchinder, Drifloon
- Also on the islets (Lv40-45, the game's data): Chansey, Blissey
- Fakemon (ours, rare): Eletux, Cotylit (on the island)
- Rates and weather: appendix A.
**Items:** TR62 Dragon Pulse behind the tree; TR19 Tri Attack in a nook beside the main island; DRAGON SCALE hidden on the beach; every MINT, HONEY, WISHING PIECE in the plants; GALARICA TWIG; feathers in the sea.
**Berry trees:** the one tree: POMEG.

## HONEYCALM SEA
**Joins:** S to CHALLENGE BEACH, E to TRAINING LOWLANDS, W to INSULAR SEA; holds HONEYCALM ISLAND. **Size:** 4x3. **Dens:** 10. Opens when a tower is climbed.
**Look:** calm green-blue water, an inlet E with a den, a small sandbank S.
**Wild**
- Grass (Lv43-48): Tentacool
- Fishing (Lv43-48): Magikarp, Wishiwashi
- Sharpedo (Lv40-45): Sharpedo
- Water (Lv40-45): Wingull, Tentacool, Wailmer, Mantyke, Clauncher, Gyarados, Clawitzer, Skrelp, Dragalge, Tentacruel, Jellicent, Pelipper, Chinchou, Lanturn, Fletchinder, Drifloon
- Seen swimming (Lv45-60): Seadra, Kingdra
- Strong too, by the game's own data: the roaming MOLTRES 70, once its scene in the Tundra is done
- Fakemon (ours, rare): Blubbark, Brailip
- Rates and weather: appendix A.
**Items:** DRAGON SCALE on the sandbank; pearls, STAR PIECE on beaches; feathers in the sea.
**Berry trees:** none listed.

## HONEYCALM ISLAND
**Joins:** by water from HONEYCALM SEA. **Size:** 3x3. **Dens:** 2. COMBEE let no one land until you carry the scent of the APPLIN tree [ours].
**Look:** **six small islands round a middle one like a honeycomb**, all flowers, and in the centre one huge round tree full of honey.
**Wild**
- Grass (Lv43-48): Blipbug, Combee, Petilil, Happiny
- Fishing (Lv43-48): Magikarp, Wishiwashi
- Seen walking about (Lv40-45): Combee, Petilil, Chansey, Blissey
- Strong, one that stands or roams (Lv40-50): Lilligant, Combee, Comfey
- Water (Lv40-45): Wingull, Tentacool, Wailmer, Mantyke, Clauncher, Gyarados, Clawitzer, Skrelp, Dragalge, Tentacruel, Jellicent, Pelipper, Chinchou, Lanturn, Fletchinder, Drifloon
- Fakemon (ours, rare): Tricwe, Lepiterros, Nimflora
- Rates and weather: appendix A.
**Special:** touch the tree with HOP: a Dynamax VESPIQUEN.
**Items:** TR96 Pollen Puff at the great tree; HONEY and EXP. CANDY XS to L hidden in the flowers and by the den.
**Berry trees:** none listed.


# Part 4: the Crown Tundra

The cold S end of Galar, below the main land. You come by train from WEDGEHURST with the CROWN PASS, after MUSTARD's battle in earnest. Mountains in the middle, snow W, a frozen sea E, green lake country S. Again no
walls between zones but for the choke points, weather, dens, POKéMON walking behind you. Wild levels are 60 and up on any visit (tables in appendix A); a few of the big ones are higher.

**Things of the whole land**
- **PEONY's three clues** come one after another: the lost king, the titans, the birds [ours: the games leave them free]. Each opens the ground of the next. See part 6 and "Choke points".
- **Footprints** of three beasts, 50 each, for SONIA.
- **GALARICA TWIGS** again: 15 for the WREATH, in the N end of ROARING-SEA CAVES.
- **DYNITE ORE:** the Tundra's money, won in the MAX LAIR.
- **Old bricks:** broken walls and four sealed temples show that a kingdom stood here.
- **Weather:** clear, cloud, sun, snow, blizzard, fog in the W and middle; never sun by the FRIGID SEA; cloud always inside TUNNEL TO THE TOP, ROARING-SEA CAVES and LAKESIDE CAVE.

**Fire Ash:** map 983 (70x50) is one snow field for the whole Tundra; 981 (50x36) is FREEZINGTON; 982 (60x30) a house in it; 989 (35x25) the SPLIT-DECISION RUINS. Nothing else.

## SLIPPERY SLOPE
**Joins:** the train station at its W end; MAX LAIR at its E end; S down to FREEZINGTON. **Size:** 4x2. **Dens:** 10 on its page. PEONY's sledge lies across the way S until the first trip into the lair [ours].
**Look:** a snowy hill with big blue-green spruces and teal grass poking through the snow; a track between fences; the first view over the whole valley.
**Building:** CROWN TUNDRA STATION, small and wooden, with a shop and a scientist (full Tundra POKéDEX: 50 RARE CANDY, 3 GOLD BOTTLE CAPS and a copy of the crown).
**People:** PEONY and his daughter PEONIA, quarrelling at the station door.
**Trainers**
- Peony: Copperajah Lv70, Aggron Lv70 @Sitrus Berry
**Wild**
- Berry tree (Lv60-65): Skwovet, Greedent
- Seen walking about (Lv60-65): Dubwool, Snom, Piloswine, Jynx, Amaura, Audino, Swablu, Sneasel, Phantump, Cryogonal, Magmar, Hatenna, Impidimp, Gothorita, Mimikyu, Duosion
- Grass (Lv60-65): Mime Jr., Snom, Smoochum, Swinub, Wooloo, Swablu, Magby, Hatenna, Gothita, Solosis
- Strong, one that stands or roams (Lv60-65): Mamoswine, Snom, Dubwool, Snorlax, Audino, Swablu, Trevenant, Weavile, Amaura, Jynx, Cryogonal, Abomasnow, Glalie, Froslass, Magmar, Magmortar, Mimikyu, Hattrem, Grimmsnarl, Gothitelle, Reuniclus
- Fakemon (ours, rare): Fafurr, Fawniler
- Rates and weather: appendix A.
**Items:** FULL RESTORE at the station fence; ODD INCENSE between trees in the grass near it; TR44 Cosmic Power by a tree on the way to FREEZINGTON; hidden under trees NEVER-MELT ICE, SNOWBALL, STAR PIECE, REVIVE, AWAKENING, EXP. CANDY XS to M, GALARICA TWIG.
**Berry trees:** by cliff near tree by Train Station: ULTRA BALL; by station: MICLE, ASPEAR, SITRUS, LEPPA; hidden alongside rock by tree: HYPER POTION.

## MAX LAIR
**Joins:** E end of SLIPPERY SLOPE. **Size:** outside a cave mouth with a door, 1x1; lobby 2x1; the paths inside are drawn as a branching map, no walking.
**Look:** a cave made into a research post: desks, screens, crates, a glowing pink den behind a gate.
**People:** scientists who start the DYNAMAX ADVENTURES; one who takes DYNITE ORE; later PEONIA, who sells known paths for 5 ORE, and PEONY.
**Shop (DYNITE ORE):** ARMORITE ORE 3, WISHING PIECE 3, EXP. CANDY L 1, XL 3, DYNAMAX CANDY 2, vitamins 2, PREMIER BALL 1, BOTTLE CAP 25, ABILITY CAPSULE 50, BEAST BALL 150, ABILITY PATCH 200.
**Dynamax Adventures:** up to four players with lent POKéMON; three raids on forking paths, then a legendary. On the way a scientist swaps your loan, a backpacker gives a held item, berries heal half. Beaten ones
can be caught, but you keep only one at the end. After three wins there is an endless kind.
**For us:** a legend beaten behind the last door goes back through it and leaves its prize (part 8, "Us"); the ordinary ones on the way may be kept.
**Which legendaries:** the 47 in part 8. The first adventure always ends at SUICUNE. The ordinary ones on the way are Lv65, about 226 kinds; the last is Lv70.
**Trainer:** PEONY, after NECROZMA has been met: PERRSERKER 74, SCIZOR 73, BRONZONG 73, AGGRON 74, COPPERAJAH 74; prize ABILITY PATCH and BEAST BALL.

## FREEZINGTON
**Joins:** N to SLIPPERY SLOPE, S to FROSTPOINT FIELD; the S and E ways lead to it too, both behind the mayor's barriers until the battle with CALYREX [ours]. **Size:** 3x3 (Fire Ash 50x36 tiles).
**Look:** a poor, quiet village: a handful of half-timbered houses with steep snowy roofs, three fenced carrot plots with little growing in them, a weathered **stone statue of a king on a horse without its head-dress**
by a vegetable patch, a low cliff with the mayor's house.
**Buildings:** no Center, no Mart. PEONY's rented house (a bed, a table with the wooden "pillow", a stove that heals you); the MAYOR's house on the hill with old picture books; three or four homes.
**People:** the MAYOR; old folk who barely recall the king; an old man at the fields who sells CARROT SEEDS (8 DYNITE ORE); an old woman who, after the horse has been, asks you to take her small starry friend (COSMOG,
"FWOOFY"); a **peddler** (MOOMOO MILK 600, LAVA COOKIE 350, BIG PEARL 8000).
**Wild:** none.
**Items:** TR73 Gunk Shot by the tree behind the mayor's house; BLUNDER POLICY and TR17 Amnesia behind houses; UTILITY UMBRELLA in the carrot patch by the N way out and a NUGGET hidden in the crate there; CHARCOAL behind a patch, reached from
the fields; hidden: BOTTLE CAP by the SW house's tree, WISHING PIECE by the spade at PEONY's house, LARGE LEEK, ENERGY ROOT, EXP. CANDY S. From people: MASTER BALL and the three clues (PEONY), candies from SONIA.
**Fire Ash:** 981, good plan: blue-roofed houses, fenced plots in the middle, a statue E, the mayor's house on a low N cliff.

## FROSTPOINT FIELD
**Joins:** N to FREEZINGTON, S to GIANT'S BED (its NW corner). **Size:** 3x3. **Dens:** 10.
**Look:** deep snow under red-brown cliffs, few trees, frozen puddles.
**Wild**
- Berry tree (Lv60-65): Skwovet, Greedent
- Seen walking about (Lv60-65): Abomasnow, Dubwool, Jynx, Amaura, Audino, Swablu, Sneasel, Cryogonal, Vanillish, Magmar, Hattrem, Gothorita, Mimikyu, Duosion
- Grass (Lv60-65): Mime Jr., Snover, Smoochum, Wooloo, Swablu, Vanillite, Magby, Hatenna, Gothita, Solosis
- Strong, one that stands or roams (Lv60-65): Nidoran♀, Amaura, Dubwool, Abomasnow, Snorlax, Audino, Nidoran♂, Weavile, Swablu, Jynx, Vanilluxe, Cryogonal, Absol, Eevee, Magmar, Mimikyu, Hatterene, Gothitelle, Reuniclus
- Strong too, by the game's own data: Bronzong 65, Nidoking 65, Nidorina 63, the roaming ARTICUNO 70, once its scene in the Tundra is done
- Fakemon (ours, rare): Pufluff, Alpico
- Rates and weather: appendix A.
**Items:** FOCUS SASH by a tree at the W wall; MAX REVIVE by a tree near GIANT'S BED; WISE GLASSES hidden by the E way into the village; BIG ROOT, ENERGY ROOT, ANTIDOTE, EXP. CANDY hidden under trees.
**Berry trees:** the one tree: PETAYA, LIECHI, YACHE, CHARTI, MICLE.

## GIANT'S BED
**Joins:** N to FROSTPOINT FIELD (NW) and SNOWSLIDE SLOPE (NE); S to OLD CEMETERY and by river to BALLIMERE LAKE; E to GIANT'S FOOT. Holds the IRON RUINS (W wall) and the ROCK PEAK RUINS (SE). **Size:** 6x5, the largest. **Dens:** 32. **Gates [ours]:** the gap E is full of marked boulders until REGICE is beaten; the path and the river S lie under fallen slabs until REGIGIGAS is.
**Look:** a wide yellow-green meadow with lone spruces, a stream and ponds, broken brick walls, a farm plot in the middle, a **ring of four rocks round one den** in the N.
**People:** CALYREX by the farm plot during the story.
**Wild**
- Berry tree (Lv60-65): Skwovet, Greedent
- Fishing (Lv60-65): Magikarp, Barboach, Basculin, Gyarados, Whiscash, Lileep
- Seen walking about (Lv60-65): Nidoran♀, Nidoran♂, Stonjourner, Dubwool, Bronzong, Gurdurr, Eevee, Audino, Swablu, Linoone, Lampent, Araquanid, Electabuzz, Galvantula, Cryogonal, Vanillish, Snorunt, Absol, Magmar, Heatmor, Durant, Hattrem, Morgrem, Mimikyu, Clefairy
- Grass (Lv60-65): Mime Jr., Nidoran♀, Nidoran♂, Shelmet, Wooloo, Swablu, Dewpider, Elekid, Vanillite, Magby, Hatenna
- Strong, one that stands or roams (Lv60-70): Bronzong, Nidorina, Nidoking, Nidorino, Dubwool, Eevee, Conkeldurr, Stonjourner, Snorlax, Nidoqueen, Obstagoon, Umbreon, Chandelure, Araquanid, Greedent, Electabuzz, Galvantula, Cryogonal, Vanilluxe, Espeon, Glalie, Absol, Glaceon, Magmar, Heatmor, Durant, Flareon, Grimmsnarl, Clefable, Mimikyu
- Strong too, by the game's own data: Aerodactyl 65, Altaria 65, Claydol 65, Dragapult 65, Electivire 65, Froslass 65, Hatterene 65, Jolteon 63, Leafeon 63, Magmortar 63, Polteageist 63, Sylveon 63, Trevenant 63, Vaporeon 63, Virizion 70, the roaming ARTICUNO 70, once its scene in the Tundra is done
- Water (Lv60-67): Barboach, Basculin, Magikarp, Feebas, Vanillish, Whiscash, Gyarados, Milotic
- Seen swimming (Lv65-67): Whiscash, Gyarados
- Fakemon (ours, rare): Mawribou, Fawnlora
- Rates and weather: appendix A.
**Items:** CRACKED POT by the NW ruins; ELECTIRIZER at the small N pond; TR70 Flash Cannon outside the IRON RUINS and MAX POTION at the den near; LIFE ORB on the islet down the S river; TR30 Encore up a small cliff in the water; PEARL STRING before a grave;
TR75 Stone Edge, ASSAULT VEST at the ROCK PEAK RUINS; RAZOR CLAW by a tree in the SE grass; hidden: every MINT, FLOAT STONE by an empty den, HARD STONE, MIRACLE SEED, RARE CANDY, REVIVAL HERB, GALARICA TWIG, roots.
**Berry trees:** by Iron Temple: APICOT, BABIRI, PETAYA, CHILAN, MICLE; by tree in Northern Ruins: ROOM SERVICE; in Northern Ruins: TANGA, PAYAPA, KEBIA, SALAC, JABOCA, ROWAP; in lake on N side: HABAN, LUM, ROSELI, JABOCA, ROWAP, MICLE; by Southern river: COLBUR, MICLE, COBA, SHUCA, WACAN, JABOCA, ROWAP.

## OLD CEMETERY
**Joins:** N to GIANT'S BED. **Size:** 2x2. **Dens:** 4.
**Look:** leaning gravestones in dark grass inside a broken wall, bare trees, mist, a farm plot of poor soil. At night OLEANA may stand here (unsure when).
**Wild**
- Seen walking about (Lv60-65): Nidoran♀, Nidoran♂, Sinistea, Drakloak, Audino, Lampent, Phantump, Araquanid, Galvantula, Electabuzz, Cryogonal, Vanillish, Absol, Magmar, Heatmor, Durant, Hattrem, Mimikyu, Ponyta
- Grass (Lv60-65): Mime Jr., Nidoran♀, Nidoran♂, Karrablast, Sinistea, Phantump, Dewpider, Elekid, Vanillite, Magby, Hatenna
- Strong, one that stands or roams (Lv62-67): Polteageist, Dragapult, Trevenant, Froslass, Mimikyu, Rapidash
- Strong too, by the game's own data: the roaming ARTICUNO 70, once its scene in the Tundra is done
- Fakemon (ours, rare): Spookaye, Abyssoul, Brokenstein
- Rates and weather: appendix A.
**Items:** SOOTHE BELL before a grave by a tree; POKé DOLL by a S grave; TR33 Shadow Ball E of the plot; NET BALL hidden at the S wall; ENERGY ROOT, TINY MUSHROOM. SHADEROOT CARROT if you plant the seeds here.
**Berry trees:** none listed.

## SNOWSLIDE SLOPE
**Joins:** S to GIANT'S BED, N to TUNNEL TO THE TOP; ICEBERG RUINS on its W side. **Size:** 4x4, climbing. **Dens:** 18. The TUNNEL waits for the horse, the temple for REGISTEEL.
**Look:** snow with **white birches** and brick ruins, blizzards; a farm plot; a path that winds up a cliff over the temple.
**People:** a watt trader at the foot: every TR at 1000 to 8000 W, HYPER POTION 80, BALLS 20 to 100, one ARMORITE ORE a day 2980.
**Wild**
- Fishing (Lv60-65): Magikarp, Basculin, Gyarados
- Seen walking about (Lv60-65): Snom, Beldum, Dubwool, Amaura, Druddigon, Audino, Phantump, Sneasel, Cryogonal, Snorunt, Vanillish, Beartic, Delibird, Darumaka, Absol, Magmar, Morgrem, Mimikyu, Clefairy
- Grass (Lv60-65): Mime Jr., Beldum, Snom, Wooloo, Phantump, Vanillite, Magby
- Strong, one that stands or roams (Lv62-68): Snom, Amaura, Druddigon, Dubwool, Metang, Aurorus, Metagross, Weavile, Trevenant, Cryogonal, Glalie, Beartic, Vanilluxe, Froslass, Absol, Darmanitan, Magmar, Magmortar, Clefable, Mimikyu, Grimmsnarl
- Strong too, by the game's own data: Bronzong 63, the roaming ARTICUNO 70, once its scene in the Tundra is done
- Fakemon (ours, rare): Snopach, Arblizen
- Rates and weather: appendix A.
**Items:** FULL HEAL by the grass at the S end; TR53 Close Combat by a tree in the S ruins; THROAT SPRAY and DUSK STONE S of the ICEBERG RUINS; TR05 Ice Beam by a pillar near them; PP UP hidden on their door; FULL RESTORE on the path above; EJECT PACK by a tree by the tunnel; TR83 Ally Switch, with a hidden
WISHING PIECE and REVIVE, at the den in the alcove you reach from inside the tunnel. ICEROOT CARROT if you plant here.
**Berry trees:** none listed.

## TUNNEL TO THE TOP
**Joins:** S to SNOWSLIDE SLOPE, N to PATH TO THE PEAK; a side mouth to an alcove of SNOWSLIDE SLOPE. **Size:** 3x4 on two levels. Both its S mouths are frozen shut until the horse has run home through them [ours].
**Look:** a tall icy blue cave round a pit with **steaming hot springs** far below; ledges along the wall; a loop from the upper path back down.
**Wild**
- Seen walking about (Lv60-65): Zubat, Carbink, Snorunt, Bagon, Clefairy, Audino, Gible
- Strong, one that stands or roams (Lv63-68): Zubat, Bagon, Froslass, Salamence, Carbink, Golbat, Clefable, Druddigon, Gible, Garchomp
- Strong too, by the game's own data: Metang 63
- Fakemon (ours, rare): Mousummit, Cometeor
- Rates and weather: appendix A.
**Items:** MOON STONE and DRAGON FANG near the S end over the springs; TR15 Fire Blast and SAFETY GOGGLES on the cliff half way; PP UP on a detour right; MAGMARIZER on the way back down; HEAVY-DUTY BOOTS in a small cave at the N end; hidden NORMAL GEM, NUGGET, MAX REVIVE, RARE CANDY.

## PATH TO THE PEAK
**Joins:** S to the TUNNEL, N to CROWN SHRINE. **Size:** 2x4. **Dens:** 6.
**Look:** a steep snow path with **old stone stairs** and fallen pillars, wind and sky on both sides.
**Wild**
- Seen walking about (Lv60-65): Frosmoth, Snom, Druddigon, Audino, Swablu, Absol
- Strong, one that stands or roams (Lv65-68): Frosmoth, Druddigon, Altaria, Absol, Salamence, Garchomp
- Fakemon (ours, rare): Titanice, Terundra
- Rates and weather: appendix A.
**Items:** ICE STONE half way up at the left wall; hidden EXP. CANDY S, M, L.
**Berry trees:** none listed.

## CROWN SHRINE
**Joins:** S to PATH TO THE PEAK. **Size:** outside 2x2, inside 2x2. **Dens:** 2.
**Look:** the top of the world: a roofless temple of pale stone round a **giant white tree**, steps to a small altar with a place for a basket. Snow all round.
**Wild**
- Special: Calyrex
- Fakemon (ours, rare): Colarva, Orbitalon
- Rates and weather: appendix A.
**Items:** TR11 Psychic by the outer wall; MAX REVIVE far left of the door; BOTTLE CAP hidden right of it.

## GIANT'S FOOT
**Joins:** W to GIANT'S BED, N to ROARING-SEA CAVES (a river runs out of them). **Size:** 3x3. **Dens:** 10. Opens after REGICE.
**Look:** a meadow with a river, brick ruins E and W, a farm plot, fences.
**Wild**
- Berry tree (Lv60-65): Skwovet, Greedent
- Fishing (Lv60-65): Magikarp, Barboach, Basculin, Whiscash, Gyarados, Lileep
- Seen walking about (Lv60-65): Copperajah, Bronzong, Stonjourner, Centiskorch, Archen, Claydol, Gurdurr, Audino, Swablu, Phantump, Araquanid, Galvantula, Electabuzz, Cryogonal, Vanillish, Snorunt, Absol, Magmar, Hattrem, Morgrem, Mimikyu
- Grass (Lv60-65): Mime Jr., Cufant, Bronzor, Sizzlipede, Phantump, Dewpider, Elekid, Vanillite, Magby, Hatenna
- Strong, one that stands or roams (Lv62-67): Centiskorch, Bronzong, Conkeldurr, Archen, Audino, Copperajah, Altaria, Claydol, Araquanid, Electabuzz, Cryogonal, Absol, Magmar, Mimikyu
- Water (Lv60-65): Barboach, Basculin, Magikarp, Omanyte, Feebas, Kabuto, Vanillish
- Seen swimming (Lv63): Omanyte, Kabuto
- Fakemon (ours, rare): Ruffski, Slothohm
- Rates and weather: appendix A.
**Items:** BINDING BAND at the ruins W of the river; TR58 Dark Pulse in the NE corner of the ruins; POISON BARB behind a fence E; IRON BALL by a den in the E ruins; hidden MAX POTION by the tools at the plot, ULTRA BALL, EVERSTONE.
**Berry trees:** by W ruins: GREEN APRICORN, YELLOW APRICORN, PERSIM; by river - W: KEE, WHITE APRICORN, MARANGA; by river - E: BLUE APRICORN, RED APRICORN, ORAN; in E ruins: PINK APRICORN, BLACK APRICORN, CHESTO.

## ROARING-SEA CAVES
**Joins:** S to GIANT'S FOOT, E to FRIGID SEA; a N part and a cliff ledge that you reach only from FRIGID SEA and THREE-POINT PASS. **Size:** 3x5.
**Look:** a reddish sea cave with a river down the middle; daylight and wave noise at the E end.
**People:** a lady in the N part makes the **GALARICA WREATH** for 15 twigs.
**Wild**
- Seen walking about (Lv60-65): Zubat, Carbink, Piloswine, Deino, Riolu, Audino, Larvitar
- Strong, one that stands or roams (Lv63-68): Zubat, Lucario, Golbat, Hydreigon, Omastar, Tyranitar, Kabutops
- Water (Lv60-65): Barboach, Basculin, Magikarp, Omanyte, Feebas, Kabuto, Vanillish
- Fakemon (ours, rare): Glaslug, Coribalis (water)
- Rates and weather: appendix A.
**Items:** RARE CANDY on a small path W of the S mouth; BIG NUGGET in a nook; TR18 Leech Life near the S way out; TR92 Dazzling Gleam at the big rock by the WREATH lady; TR10 Earthquake on the ledge from THREE-POINT PASS; hidden at the walls STARDUST, RARE BONE, SOFT SAND, stones.

## FRIGID SEA
**Joins:** W to ROARING-SEA CAVES, S to THREE-POINT PASS. **Size:** 6x5. **Dens:** 24.
**Look:** grey-blue sea with **ice floes and spires of rock**, a pebble beach at the caves, snowy islets, one middle island. LAPRAS, DEWGONG, WAILORD.
**Wild**
- Fishing (Lv60-65): Magikarp, Basculin, Wailmer, Gyarados, Dhelmise
- Seen walking about (Lv60-65): Spheal, Avalugg, Tirtouga, Audino, Eiscue, Swablu, Sneasel, Araquanid, Electabuzz, Pincurchin, Vanillish, Beartic, Absol, Hattrem, Mimikyu
- Grass (Lv60-65): Bergmite, Mime Jr., Spheal, Dewpider, Elekid, Vanillite, Hatenna
- Strong, one that stands or roams (Lv63-70): Tirtouga, Spheal, Sealeo, Walrein, Avalugg, Carracosta, Altaria, Electivire, Pincurchin, Beartic, Hatterene
- Strong too, by the game's own data: Cobalion 70, Golurk 65, Magmortar 68
- Water (Lv60-65): Avalugg, Wailmer, Tirtouga, Eiscue, Pincurchin, Cryogonal, Vanillish, Lapras
- Seen swimming (Lv65): Avalugg, Eiscue
- Fakemon (ours, rare): Narpoon, Snaelstrom
- Rates and weather: appendix A.
**Items:** TR03 Hydro Pump by a tree on the middle island and a DIVE BALL on its beach; SHELL BELL before a tree at the alcove by THREE-POINT PASS; hidden pearls, STAR PIECE; NEVER-MELT ICE and feathers in the water.
**Berry trees:** none listed.

## THREE-POINT PASS
**Joins:** N to FRIGID SEA by water; the SPLIT-DECISION RUINS at its end; a cliff ledge into ROARING-SEA CAVES. **Size:** 2x2. **Dens:** 4.
**Look:** a snowy cape with **three rock arches** and pillars.
**Wild**
- Seen walking about (Lv60-65): Bronzong, Avalugg, Dubwool, Claydol, Golurk, Audino, Swablu, Phantump, Araquanid, Galvantula, Electabuzz, Cryogonal, Vanillish, Absol, Magmar, Druddigon, Heatmor, Durant, Hattrem, Mimikyu
- Grass (Lv60-65): Mime Jr., Bronzor, Bergmite, Wooloo, Phantump, Dewpider, Elekid, Vanillite, Magby, Hatenna
- Strong, one that stands or roams (Lv65-68): Golurk, Dragapult, Electivire
- Strong too, by the game's own data: Beartic 67
- Fakemon (ours, rare): Frosulo, Kobblegon
- Rates and weather: appendix A.
**Items:** TR09 Thunder and TR24 Outrage outside the temple, ULTRA BALL at its door; RARE BONE, STAR PIECE and REVIVAL HERB hidden by pillars.
**Berry trees:** none listed.

## BALLIMERE LAKE
**Joins:** N by river and path to GIANT'S BED; NE to LAKESIDE CAVE; DYNA TREE HILL on a neck of land. **Size:** 6x5. **Dens:** 30. Opens after REGIGIGAS.
**Look:** the warm green S end: bright grass, a big clear lake with islets, cliffs, broken walls S, a **single gravestone** SE.
**Special:** the lone grave: SPIRITOMB (Lv72) once you have spoken to enough other players (32: four sources agree). Speak to the grave, go out of the zone and come back: it stands there. For us: another count. A cooking pot behind a tree on a small islet: KELDEO.
**Wild**
- Berry tree (Lv60-65): Skwovet, Greedent, Munchlax
- Fishing (Lv60-65): Magikarp, Basculin, Barboach, Gyarados, Whiscash, Feebas, Dratini
- Seen walking about (Lv60-65): Skwovet, Boltund, Tyrunt, Gossifleur, Cottonee, Corvisquire, Shuckle, Eevee, Indeedee, Audino, Swablu, Linoone, Morpeko, Noivern, Araquanid, Galvantula, Electabuzz, Cryogonal, Vanillish, Carkol, Magmar, Hattrem, Mimikyu
- Grass (Lv60-65): Mime Jr., Skwovet, Yamper, Gossifleur, Cottonee, Munchlax, Dewpider, Elekid, Vanillite, Magby, Hatenna
- Strong, one that stands or roams (Lv62-72): Corviknight, Whimsicott, Tyrunt, Shuckle, Boltund, Greedent, Tyrantrum, Indeedee, Obstagoon, Altaria, Morpeko, Noivern, Aron, Araquanid, Dragonite, Electivire, Galvantula, Electabuzz, Cryogonal, Vanilluxe, Coalossal, Magmortar, Eldegoss, Magmar, Hatterene, Mimikyu
- Strong too, by the game's own data: Armaldo 67, Milotic 67
- Water (Lv60-65): Barboach, Magikarp, Basculin, Anorith, Dratini, Relicanth, Vanillish
- Seen swimming (Lv63-65): Anorith, Relicanth, Dratini, Dragonair
- Fakemon (ours, rare): Tubjaw (water), Cocaran, Luxi
- Rates and weather: appendix A.
**Items:** PRISM SCALE by the river far W; DAWN STONE by a tree W; RARE CANDY on the SW cliff; CHIPPED POT in shrubs by the SW ruins; BOTTLE CAP and hidden SUN STONE in the S ruins; TR65 Energy Ball by a tree on the lake island; METRONOME on the cliff above it; PP UP at the SE cliff; TR20 Substitute by the grave;
hidden: MENTAL HERB, APRICORNS, FANCY APPLE, STICKY BARB, REVIVAL HERB, HARD STONE, HONEY, RARE CANDY, GALARICA TWIG.
**Berry trees:** in N E: POMEG; hidden in foliage by tree: MENTAL HERB; by river: TAMATO; by cave entrance: GREPA; by path to Dyna Tree Hill: IAPAPA, SITRUS, ENIGMA, CUSTAP; in S E: KASIB, OCCA, RINDO, CHOPLE, PASSHO; towards Spiritomb grave: HONDEW; s in ruins on S: ENIGMA, AGUAV, MAGO, CUSTAP; in W cliff: QUALOT; in N W cliff: FIGY, WIKI, CUSTAP.

## LAKESIDE CAVE
**Joins:** two mouths, both on BALLIMERE LAKE, in its NE corner. **Size:** 2x2.
**Look:** a small brown cave with a pool; a tree at one mouth.
**Wild**
- Seen walking about (Lv60-65): Zubat, Aron, Carbink, Carkol, Ferroseed, Mawile, Noivern, Audino, Sableye
- Strong, one that stands or roams (Lv63-70): Aggron, Ferrothorn, Coalossal, Lairon, Noivern
- Special: Terrakion
- Fakemon (ours, rare): Dialith, Kitsunoh
- Rates and weather: appendix A.
**Items:** SHINY STONE between two big rocks at the tree; hidden STARDUST, STAR PIECE, DUSK BALL.

## DYNA TREE HILL
**Joins:** a round hill in BALLIMERE LAKE, by a neck of land from the E. **Size:** 2x2. **Dens:** 2.
**Look:** one **giant tree with glowing red leaves**, roots over the whole hill, berries on the ground.
**Special:** first time: the three birds meet here (part 6). Shake the tree daily: a Dynamax GREEDENT may drop; beating it gives heaps of berries (30 ORAN, 20 TAMATO, 15 HONDEW, 10 SITRUS, 5 CHOPLE, 1 LANSAT, 1 STARF).
**Wild**
- Strong, one that stands or roams (Lv68): Greedent
- Fakemon (ours, rare): Berryum, Cardiwing (when the tree is shaken)
- Rates and weather: appendix A.
**Items:** TR66 Brave Bird behind the tree; APRICORNS hidden.

## The four temples
All one room, 1x1 to 2x1: brick walls, a tall statue on the N wall, a floor of round **plates in the pattern of dots** on that titan's face. A riddle is cut in the door. Light every plate by stepping on it and the statue wakes (Lv70). No Fire Ash map but for the last.

| Temple | Where | Colour | What opens it | Inside |
|---|---|---|---|---|
| ROCK PEAK RUINS | SE of GIANT'S BED | orange | the first of your team holds an EVERSTONE | REGIROCK |
| ICEBERG RUINS | W of SNOWSLIDE SLOPE | green | CRYOGONAL walks at your side or leads the team | REGICE |
| IRON RUINS | W wall of GIANT'S BED | grey | whistle at the door | REGISTEEL |
| SPLIT-DECISION RUINS | THREE-POINT PASS | yellow left, magenta right | all three titans in the team | REGIELEKI or REGIDRAGO, by the pattern you light: only one, for good |

**Order [ours]:** ROCK PEAK RUINS after CALYREX is king again, IRON RUINS after REGIROCK, ICEBERG RUINS after REGISTEEL, then the way E to the SPLIT-DECISION RUINS after REGICE, and REGIGIGAS last. A door whose turn has not come is blank: no riddle can be read on it. Then its riddle is asked as in the table.
**For us:** the first three titans have their home in HOENN. Here each wakes, is fought, and turns back to stone with its eyes alight; it is not caught. The SPLIT-DECISION RUINS ask for all three to have been **beaten**, not for three in the team. REGIELEKI and REGIDRAGO live here and are caught.
**Fire Ash:** 989 is a roofless brick court with two statues: right for the last.


# Part 5: how it all joins

## The main land, as a list
| Place | N | E | S | W | Other |
|---|---|---|---|---|---|
| POSTWICK | ROUTE 1 | - | - | SLUMBERING WEALD (gate) | |
| SLUMBERING WEALD | - | POSTWICK | - | - | dead end at the altar |
| ROUTE 1 | WEDGEHURST | - | POSTWICK | - | |
| WEDGEHURST | ROUTE 2 (stairs N, then the road runs E) | - | ROUTE 1 | - | train, also to ARMOR STATION and CROWN TUNDRA STATION |
| ROUTE 2 | - | - | - | WEDGEHURST | ends at MAGNOLIA's house by the lake |
| MEETUP SPOT | ROLLING FIELDS | - | - | - | train |
| MOTOSTOKE | - | OUTSKIRTS | EAST LAKE AXEWELL | ROUTE 3 | train |
| ROUTE 3 | GALAR MINE (W end) | MOTOSTOKE | - | - | |
| GALAR MINE | ROUTE 4 | - | ROUTE 3 | - | |
| ROUTE 4 | TURFFIELD | - | GALAR MINE | - | |
| TURFFIELD | - | ROUTE 5 | ROUTE 4 | - | |
| ROUTE 5 | - | HULBURY | - | TURFFIELD | bridge over BRIDGE FIELD |
| HULBURY | - | the sea | GALAR MINE NO. 2 (its mouth on the E side of town) | ROUTE 5 | train |
| GALAR MINE NO. 2 | HULBURY | - | - | OUTSKIRTS | |
| MOTOSTOKE OUTSKIRTS | - | GALAR MINE NO. 2 | - | MOTOSTOKE | |
| HAMMERLOCKE | ENERGY PLANT, TOWER SUMMIT (lifts in the stadium) | ROUTE 7 | HAMMERLOCKE HILLS | ROUTE 6 | train, N to WHITE HILL STATION |
| ROUTE 6 | STOW-ON-SIDE | HAMMERLOCKE | - | - | |
| STOW-ON-SIDE | GLIMWOOD TANGLE | - | ROUTE 6 | - | |
| GLIMWOOD TANGLE | BALLONLEA | - | STOW-ON-SIDE | - | |
| BALLONLEA | - | - | GLIMWOOD TANGLE | - | dead end; taxi out |
| ROUTE 7 | ROUTE 8 | ROUTE 9 TUNNEL | - | HAMMERLOCKE | |
| ROUTE 8 | CIRCHESTER | - | ROUTE 7 | - | |
| CIRCHESTER | - | ROUTE 9 (SE) | - | ROUTE 8 | |
| ROUTE 9 | CIRCHESTER | SPIKEMUTH | - | TUNNEL | bay by bike |
| ROUTE 9 TUNNEL | - | ROUTE 9 / SPIKEMUTH | - | ROUTE 7 | opens once PIERS is beaten |
| SPIKEMUTH | - | - | - | ROUTE 9; the ROUTE 9 TUNNEL by its shutter | |
| WHITE HILL STATION | ROUTE 10 | - | - | - | train from HAMMERLOCKE |
| ROUTE 10 | WYNDON | - | WHITE HILL STATION | - | |
| WYNDON | ROSE TOWER / BATTLE TOWER (monorail) | WYNDON STADIUM (NE) | ROUTE 10 | - | train |
| WYNDON STADIUM | - | - | WYNDON | - | |
| ROSE TOWER | - | - | WYNDON (monorail) | - | hall, lift, roof |
| ENERGY PLANT | - | - | - | - | lift up to HAMMERLOCKE STADIUM; lift to TOWER SUMMIT |
| TOWER SUMMIT | - | - | - | - | lift down to the ENERGY PLANT; under it HAMMERLOCKE STADIUM |

**Rings:** MOTOSTOKE - 3 - mine - 4 - TURFFIELD - 5 - HULBURY - mine 2 - OUTSKIRTS - MOTOSTOKE is the first. HAMMERLOCKE - 7 - 8 - CIRCHESTER - 9 - SPIKEMUTH - TUNNEL - 7 is the second.
HAMMERLOCKE to BALLONLEA is a dead-end branch. The Wild Area is the only walk from S to N.
No ring can be walked the wrong way round: the first is shut at ROUTE 5, the mine and the OUTSKIRTS until its leaders are beaten, the second at CIRCHESTER's SE gate and at the TUNNEL. HAMMERLOCKE's E gate opens after the branch to BALLONLEA. The table "Choke points" has each.

## The main land as a rough grid
North is up. One row is about 32 pixels of the game's own map; "=" is rail only.
```
        W edge       W           middle          E            E coast
 1                             ROSE TOWER
 2                                         WYNDON STADIUM
 3                             WYNDON
 4                             ROUTE 10
 5                             WHITE HILL ST.
 6   BALLONLEA                    =         ROUTE 8 (top) -- CIRCHESTER
 7   GLIMWOOD TANGLE              =         ROUTE 8          ROUTE 9
 8   STOW-ON-SIDE                 =         ROUTE 8          ROUTE 9 (bay)
 9      `-------- ROUTE 6 ---- HAMMERLOCKE - ROUTE 7 - TUNNEL - SPIKEMUTH    ~ ISLE OF ARMOR (E, over the sea)
10                             WILD AREA north
11   TURFFIELD --- ROUTE 5 ----(bridge)------------- HULBURY
12   ROUTE 4                   WILD AREA north          |
13   GALAR MINE                (Riverbank)        GALAR MINE NO. 2
14   ROUTE 3 ----------------- MOTOSTOKE - OUTSKIRTS ---'
15                             WILD AREA south
16                             MEETUP SPOT
17                                =         ROUTE 2 (lake)
18                             WEDGEHURST ----'
19                             ROUTE 1
20            SLUMBERING WEALD - POSTWICK
21                             ( mountains; no way through )
22                             CROWN SHRINE ... the CROWN TUNDRA
```
**Rooms the game names that have no section of their own here:** a station in each of WEDGEHURST, MOTOSTOKE, HULBURY, HAMMERLOCKE and WYNDON, and the LOCKER ROOM of every stadium. Each is one screen or less, inside its town.

**Middles on the 728 x 1420 picture (x, y), for exact placing:** POSTWICK 200,973; WEALD 125,970; WEDGEHURST 200,905; ROUTE 2 from 234,889 to 271,860; MEETUP SPOT 178,815; Wild Area S 116-245 by 700-825; MOTOSTOKE 190,657; OUTSKIRTS 245,657;
ROUTE 3 66-186,657; GALAR MINE 66,630; ROUTE 4 66,606; TURFFIELD 90,580; ROUTE 5 y 580; HULBURY 279,580; MINE NO. 2 285,625; Wild Area N 170-235 by 510-650; HAMMERLOCKE 190,495; ROUTE 6 110,483; STOW 92,450; GLIMWOOD 92,368; BALLONLEA 75,348;
ROUTE 7 257,495; TUNNEL 287,495; SPIKEMUTH 343,495; ROUTE 8 257,490 up to 281,378; CIRCHESTER 315,378; ROUTE 9 348,378 by 330,445 to 319,490; WHITE HILL 192,329; ROUTE 10 190,285; WYNDON 190,195; WYNDON STADIUM 260,165; ROSE TOWER 190,125.

## The Wild Area as a rough grid
```
                    HAMMERLOCKE (gate)
 LAKE OF     | HAMMERLOCKE HILLS ------------
 OUTRAGE     |      |                |
   (water)---- GIANT'S CAP - DUSTY BOWL - GIANT'S MIRROR
                    `------------|---------------'
                          STONY WILDERNESS
   ROUTE 5 ==== bridge overhead ================= to HULBURY
                          BRIDGE FIELD  (Nursery, Digging Duo)
                                 |
   MOTOSTOKE (walls)       MOTOSTOKE RIVERBANK  (rail viaduct overhead)
        | steps                  | wooden bridge
 WATCHTOWER   EAST LAKE AXEWELL - NORTH LAKE MILOCH
 RUINS          (AXEW'S EYE)        |          `-- GIANT'S SEAT
   |                 |          SOUTH LAKE MILOCH ----'
 WEST LAKE AXEWELL --+               |
   |                 |               |
 DAPPLED GROVE -- ROLLING FIELDS ----'
                     |
                MEETUP SPOT (train)
```
| Zone | Joins |
|---|---|
| ROLLING FIELDS | N WEST and EAST LAKE AXEWELL; E SOUTH LAKE MILOCH; W DAPPLED GROVE; S MEETUP SPOT |
| DAPPLED GROVE | N WEST LAKE AXEWELL, WATCHTOWER RUINS; E ROLLING FIELDS |
| WATCHTOWER RUINS | S WEST LAKE AXEWELL, DAPPLED GROVE; E EAST LAKE AXEWELL (unsure) |
| WEST LAKE AXEWELL | N WATCHTOWER RUINS; E EAST LAKE AXEWELL; S ROLLING FIELDS, DAPPLED GROVE |
| EAST LAKE AXEWELL | N MOTOSTOKE; E NORTH LAKE MILOCH; S ROLLING FIELDS; W WEST LAKE; holds AXEW'S EYE; WATCHTOWER RUINS (unsure) |
| AXEW'S EYE | all round: EAST LAKE AXEWELL (water) |
| SOUTH LAKE MILOCH | N NORTH LAKE MILOCH; E GIANT'S SEAT; W ROLLING FIELDS |
| GIANT'S SEAT | N NORTH LAKE MILOCH; W SOUTH LAKE MILOCH |
| NORTH LAKE MILOCH | N MOTOSTOKE RIVERBANK; S SOUTH LAKE MILOCH, GIANT'S SEAT; W EAST LAKE |
| MOTOSTOKE RIVERBANK | N BRIDGE FIELD; S NORTH LAKE MILOCH |
| BRIDGE FIELD | N STONY WILDERNESS; S MOTOSTOKE RIVERBANK; ROUTE 5 passes overhead on its bridge (no way up) |
| STONY WILDERNESS | N GIANT'S CAP, DUSTY BOWL, GIANT'S MIRROR; S BRIDGE FIELD |
| DUSTY BOWL | N HAMMERLOCKE HILLS; W GIANT'S CAP (unsure); E GIANT'S MIRROR; S STONY WILDERNESS |
| GIANT'S CAP | N HAMMERLOCKE HILLS; W LAKE OF OUTRAGE; E DUSTY BOWL (unsure); S STONY WILDERNESS |
| GIANT'S MIRROR | N HAMMERLOCKE HILLS; W DUSTY BOWL; S STONY WILDERNESS |
| LAKE OF OUTRAGE | E GIANT'S CAP, HAMMERLOCKE HILLS (water) |
| HAMMERLOCKE HILLS | N HAMMERLOCKE; S GIANT'S CAP, DUSTY BOWL, GIANT'S MIRROR; W LAKE OF OUTRAGE (water) |
| MEETUP SPOT | N ROLLING FIELDS; train |

**Middles on the in-game picture (640 x 1440):** LAKE OF OUTRAGE 222,200; HAMMERLOCKE HILLS 433,175 (gate 365,130); GIANT'S CAP 283,290; DUSTY BOWL 385,290; GIANT'S MIRROR 460,290; STONY WILDERNESS 450,370; ROUTE 5 bridge y 400; BRIDGE FIELD 475,572; RIVERBANK 512,783; bridge
505,845; NORTH LAKE MILOCH 525,943; MOTOSTOKE steps 343,890; EAST LAKE AXEWELL 343,968; WATCHTOWER 145,970; WEST LAKE 140,1103 (bridge 187,1075); AXEW'S EYE 275,1115; SOUTH LAKE MILOCH 470,1165; GIANT'S SEAT 557,1197; DAPPLED GROVE 123,1287; ROLLING FIELDS 230,1262; MEETUP SPOT 311,1407.

## The Isle of Armor as a rough grid
```
        INSULAR SEA      HONEYCALM SEA            POTBOTTOM DESERT (plateau)
             |          (HONEYCALM ISLAND)               |
             |                 |     \            WARM-UP TUNNEL
             |                 |      TRAINING LOWLANDS ---- CHALLENGE ROAD - TOWER OF DARKNESS
             |        CHALLENGE BEACH -- FOREST OF FOCUS          |
 STEPPING-   |      (TOWER OF WATERS)       |               BRAWLERS' CAVE
 STONE SEA --'                 `---- SOOTHING WETLANDS -----------'
     |      LOOP LAGOON - COURAGEOUS CAVERN  |
     |                              `--- FIELDS OF HONOR (MASTER DOJO, ARMOR STATION)
     `--------------- WORKOUT SEA -----------'---- round the E coast
```
| Zone | Joins |
|---|---|
| FIELDS OF HONOR | N SOOTHING WETLANDS; S WORKOUT SEA; W COURAGEOUS CAVERN by river; train; holds the MASTER DOJO and ARMOR STATION |
| SOOTHING WETLANDS | N FOREST OF FOCUS; E BRAWLERS' CAVE; S FIELDS OF HONOR; W CHALLENGE BEACH, COURAGEOUS CAVERN |
| FOREST OF FOCUS | N TRAINING LOWLANDS (bridge); S SOOTHING WETLANDS; W CHALLENGE BEACH |
| CHALLENGE BEACH | N HONEYCALM SEA; E SOOTHING WETLANDS, FOREST; S COURAGEOUS CAVERN; W the TOWER OF WATERS, STEPPING-STONE SEA |
| COURAGEOUS CAVERN | N SOOTHING WETLANDS, CHALLENGE BEACH; E FIELDS OF HONOR; SW LOOP LAGOON |
| LOOP LAGOON | E COURAGEOUS CAVERN; W STEPPING-STONE SEA |
| BRAWLERS' CAVE | W SOOTHING WETLANDS; N CHALLENGE ROAD |
| CHALLENGE ROAD | S BRAWLERS' CAVE; W TRAINING LOWLANDS; top TOWER OF DARKNESS |
| TRAINING LOWLANDS | NE WARM-UP TUNNEL; E CHALLENGE ROAD; S FOREST; W HONEYCALM SEA |
| WARM-UP TUNNEL | N POTBOTTOM DESERT; S TRAINING LOWLANDS |
| WORKOUT SEA | N FIELDS OF HONOR; W STEPPING-STONE SEA |
| STEPPING-STONE SEA | N INSULAR SEA; E LOOP LAGOON, WORKOUT SEA, CHALLENGE BEACH |
| INSULAR SEA | S STEPPING-STONE SEA; E HONEYCALM SEA |
| HONEYCALM SEA | E TRAINING LOWLANDS; S CHALLENGE BEACH; W INSULAR SEA; holds HONEYCALM ISLAND |
| HONEYCALM ISLAND | all round: HONEYCALM SEA (water) |
| POTBOTTOM DESERT | S WARM-UP TUNNEL |
| MASTER DOJO | inside FIELDS OF HONOR |
| ARMOR STATION | inside FIELDS OF HONOR; train to WEDGEHURST |
| TOWER OF WATERS | E CHALLENGE BEACH |
| TOWER OF DARKNESS | S CHALLENGE ROAD |

## The Crown Tundra as a rough grid
```
                         CROWN SHRINE
                              |
                       PATH TO THE PEAK
                              |
                      TUNNEL TO THE TOP
                              |
 STATION - SLIPPERY      SNOWSLIDE SLOPE           ROARING-SEA ---- FRIGID SEA
           SLOPE - MAX   (ICEBERG RUINS W)           CAVES              |
             |     LAIR        |                       |         THREE-POINT PASS
         FREEZINGTON           |                 GIANT'S FOOT    (SPLIT-DECISION RUINS)
             |                 |                       |
     FROSTPOINT FIELD ---- GIANT'S BED ----------------'
                 (IRON RUINS W, ROCK PEAK RUINS SE)
                         OLD CEMETERY
                              |  river
                       BALLIMERE LAKE ----- LAKESIDE CAVE
                       (DYNA TREE HILL)
```
| Zone | Joins |
|---|---|
| SLIPPERY SLOPE | W the station; E MAX LAIR; S FREEZINGTON |
| FREEZINGTON | N SLIPPERY SLOPE; S FROSTPOINT FIELD |
| FROSTPOINT FIELD | N FREEZINGTON; S GIANT'S BED |
| GIANT'S BED | N FROSTPOINT FIELD, SNOWSLIDE SLOPE; E GIANT'S FOOT; S OLD CEMETERY, BALLIMERE LAKE; W IRON RUINS; SE ROCK PEAK RUINS |
| SNOWSLIDE SLOPE | N TUNNEL TO THE TOP; S GIANT'S BED; W ICEBERG RUINS |
| TUNNEL TO THE TOP | N PATH TO THE PEAK; S SNOWSLIDE SLOPE |
| PATH TO THE PEAK | N CROWN SHRINE; S the TUNNEL |
| GIANT'S FOOT | N ROARING-SEA CAVES; W GIANT'S BED |
| ROARING-SEA CAVES | E FRIGID SEA; S GIANT'S FOOT; a ledge from THREE-POINT PASS |
| FRIGID SEA | W ROARING-SEA CAVES; S THREE-POINT PASS |
| THREE-POINT PASS | N FRIGID SEA; SPLIT-DECISION RUINS; a ledge down to ROARING-SEA CAVES |
| BALLIMERE LAKE | N GIANT'S BED; NE LAKESIDE CAVE (twice); middle DYNA TREE HILL |
| LAKESIDE CAVE | SW BALLIMERE LAKE, by both mouths |
| DYNA TREE HILL | all round: BALLIMERE LAKE; a neck of land E |
| OLD CEMETERY | N GIANT'S BED |
| CROWN SHRINE | S PATH TO THE PEAK |
| MAX LAIR | W SLIPPERY SLOPE |
| CROWN TUNDRA STATION | E SLIPPERY SLOPE; train to WEDGEHURST |
| IRON RUINS, ROCK PEAK RUINS | GIANT'S BED (W wall; SE) |
| ICEBERG RUINS | E SNOWSLIDE SLOPE |
| SPLIT-DECISION RUINS | THREE-POINT PASS |

**Middles on the 728 x 1420 picture:** CROWN SHRINE 200,1053; PATH 215,1080; TUNNEL 228,1110; SNOWSLIDE 207,1160; SLIPPERY SLOPE 98-143,1160; FREEZINGTON 115,1190; FROSTPOINT 131,1219; GIANT'S BED 187,1240; OLD CEMETERY 187,1265; GIANT'S FOOT 263,1245; ROARING-SEA 271,1180;
FRIGID SEA 355,1182; THREE-POINT PASS 323,1220; BALLIMERE 166-240 by 1300-1375; DYNA TREE HILL 200,1330; LAKESIDE CAVE 257,1311.


# Part 6: the story, scene by scene

Our own telling, in order. **For us** the player comes as a visiting CHAMPION, so scenes 1 to 6 are played as in "Our opening" just below; from scene 7 on the main story runs as told.

**Unsure** (remembered, not on any page we read): LEON's ten years as Champion (written: ROSE endorsed him when he was ten, and nobody has beaten him since), that HOP cries after the semi-final, that CALYREX speaks through a floating PEONY, that RAIHAN keeps the crowd out in scene 32.

## Our opening: scenes 1 to 6 for a visiting CHAMPION
1. **The docks of HULBURY.** The S.S. ANNE ties up near the lighthouse. Her captain says he will wait: he sails to KANTO whenever you ask. A poster of LEON hangs over the market. SONIA has come to meet the ship with her YAMPER: her grandmother has asked for you by name. The gym is shut, and the mine and ROUTE 5 are closed, so the way on is the train, which sells only WEDGEHURST to a guest without a letter.
2. **WEDGEHURST.** At the station a crowd is round LEON, who came to meet you and went to the wrong platform. HOP, his younger brother, wants to see your team and never stops asking questions. He has not started out yet.
3. **The welcome.** In the laboratory MAGNOLIA sets three BALLS on SONIA's desk: GROOKEY, SCORBUNNY, SOBBLE. One is yours, as a guest's gift. HOP takes the one yours beats, LEON the third. HOP's first battle is with you, in the garden in POSTWICK.
4. **The wood.** As in the source: the broken gate, the lost WOOLOO, the fog of the SLUMBERING WEALD, the wolf no attack can touch. Your team's strength makes no difference to it, and that is what frightens HOP. Only after this does SONIA's YAMPER get up from the stair to ROUTE 2.
5. **The lake house.** On ROUTE 2 MAGNOLIA tells what Dynamax is. HOP battles you to show he is ready. LEON writes two letters: HOP's endorsement, and a guest's wild card for you, a CHAMPION from abroad who will walk the Gym Challenge from its first gym.
6. **Two falling stars.** As in the source: two WISHING STARS, two bands.

No scene names another of the later regions or counts on one having been seen. HULBURY is met again in its turn (scene 13).

## The main story
1. **The match on the screen.** LEON, Champion of ten years, beats RAIHAN before a roaring stadium. Chairman ROSE says a new season is about to start. HOP, LEON's younger brother and your neighbour in POSTWICK, runs over: his brother is coming home today.
2. **The gate.** A WOOLOO keeps butting the gate to the forbidden wood. HOP scolds it. You meet LEON at WEDGEHURST station, posing for a crowd; he is known for getting lost on the way to anywhere.
3. **Three starters.** In HOP's garden LEON lets three POKéMON out: GROOKEY drums, SCORBUNNY runs, SOBBLE hides in the pond. You choose; HOP takes the one yours beats; LEON keeps the third. A barbecue; next morning a first battle with HOP.
4. **The wood.** The gate is broken and the WOOLOO gone. In the fog of the SLUMBERING WEALD a large quiet wolf bars your way; no attack touches it and you black out. LEON, for once, has found the way. The WOOLOO is safe.
5. **The professor's house.** SONIA, once LEON's rival, gives you the POKéDEX in WEDGEHURST. At the lake on ROUTE 2 her grandmother MAGNOLIA, who studies Dynamax, puts the question whether you are ready; you beat HOP and LEON endorses you both.
6. **Wishing stars.** Two stones fall from the sky. MAGNOLIA makes DYNAMAX BANDS of them.
7. **The train stops.** WOOLOO on the line: you must cross the Wild Area on foot. SONIA is there on her own first field trip. You camp, catch and reach MOTOSTOKE's great steps.
8. **MOTOSTOKE.** You sign up, choose a number, and meet BEDE, the Chairman's proud protege. At the inn SONIA shows a statue of one hero and tells of the Darkest Day, long ago, when the sky went dark over the land and POKéMON grew huge and lost their heads. TEAM YELL, loud fans of a girl called MARNIE, bother guests; you and HOP throw them out; MARNIE says sorry for them.
9. **The opening ceremony.** Seven of eight gym leaders walk out on the grass; the eighth, PIERS, did not come. ROSE welcomes all.
10. **West.** HOP battles you outside the town. In GALAR MINE BEDE is gathering WISHING STARS for ROSE and fights you for the way.
11. **TURFFIELD.** YAMPER leads you to SONIA on a hill: the giant drawn in the grass shows the Dynamax storm. MILO's GRASS BADGE.
12. **The bike.** On ROUTE 5 TEAM YELL want a man's new bicycle. You help; it is yours. HOP on the bridge, bruised from a loss to BEDE.
13. **HULBURY.** ROSE and his secretary OLEANA hold court. NESSA is not in her gym but at the lighthouse; fetch her; WATER BADGE. Dinner with ROSE, who asks SONIA to look into the legend.
14. **GALAR MINE NO. 2.** BEDE again; then TEAM YELL picking on CARKOL; KABU himself, who has been training here, helps drive them off and goes back to his gym.
15. **MOTOSTOKE again.** MARNIE battles you at the inn. KABU, where most challengers give up; FIRE BADGE. The three leaders open the gate on the bridge N of NORTH LAKE MILOCH and wave you off into the north Wild Area.
16. **HAMMERLOCKE.** The gate opens for three badges. ROSE and OLEANA speak with BEDE about WISHING STARS; the stadium is also a power plant. RAIHAN lets SONIA and you into the vault: four tapestries show two young people, a falling star, a storm, and a sword and shield. So there were **two heroes**.
17. **The desert road.** TEAM YELL sit round a sleeping SILICOBRA on ROUTE 6.
18. **STOW-ON-SIDE.** HOP tries out a new team and loses. BEA's or ALLISTER's badge. A crash: BEDE, with ROSE's COPPERAJAH, is breaking the old mural for WISHING STARS. You beat him; ROSE sees it and **throws him out of the Challenge**. The wall falls and behind it is an ancient statue: two heroes **and two wolves**.
19. **BALLONLEA.** Through the glowing wood to OPAL, 88 years old, who quizzes you. FAIRY BADGE. She is looking for an heir with the right sort of pink; at HAMMERLOCKE she sees sulking BEDE and takes him home.
20. **A shake at HAMMERLOCKE.** Red light and a boom from the plant. LEON goes in and sends you on. HOP, with yet another team, on ROUTE 7.
21. **CIRCHESTER.** GORDIE's or MELONY's badge. In the restaurant a last tapestry: the heroes grieving for their wolves. HOP battles you by the bath, his real team back and his heart settled.
22. **Over the water.** The bicycle man upgrades your bike for the bay. SPIKEMUTH's shutter is down: TEAM YELL are the town's own people, helping MARNIE by stopping everyone else. MARNIE beats a path round for you after a battle.
23. **PIERS.** The leader without Dynamax, singing on a rusty stage. He is MARNIE's brother. DARK BADGE. A tremor; LEON runs by.
24. **RAIHAN.** LEON has brought down a wild giant at HAMMERLOCKE. Your eighth badge. SONIA is made professor by her grandmother.
25. **North.** Train to WHITE HILL, a snowy walk with HOP, WYNDON's lights.
26. **The semi-finals.** First MARNIE, then HOP. HOP, beaten, cries, then cheers for you.
27. **The missing Champion.** LEON does not come to dinner: ROSE is keeping him talking. OLEANA has shut the monorail and given the key to a man in dark glasses. You and HOP hunt him through the town (three hiding places, a fight at each) while PIERS and TEAM YELL sing to cover you.
28. **ROSE TOWER.** Staff in the lift, OLEANA on the roof. ROSE explains: Galar will run out of energy in a thousand years, and he wants to act tonight. LEON says: after the final. ROSE seems to agree.
29. **The finals.** BEDE runs onto the grass, now in pink, and stakes his career on one battle. Then NESSA, BEA or ALLISTER, RAIHAN.
30. **The Darkest Day.** As you face LEON, ROSE takes every screen: he has woken what sleeps under HAMMERLOCKE because LEON would not help. Red light over all Galar.
31. **The sword and the shield.** You and HOP go back to the WEALD. Past the fog, on an altar in a pond, lie a RUSTED SWORD and a RUSTED SHIELD. One each.
32. **The plant.** RAIHAN keeps the crowd out. OLEANA, frightened now, begs you to stop her master. You beat ROSE, who is sure he was right.
33. **ETERNATUS.** On top of the tower LEON's ball breaks and he shields you from the blast. You fight ETERNATUS (Lv60). It takes in all the energy and becomes a hand the size of the sky. Nothing works, until the rusted things shine and **ZACIAN and ZAMAZENTA** come. Together with HOP you bring it down and catch it.
34. **Three days later.** ROSE has given himself up. The final: LEON. You win; fireworks; Champion of Galar. Credits.

## After the League
35. **The altar again.** You and HOP bring the sword and shield back. HOP asks for a battle. SONIA comes with her book. Two men with hair like a sword and a shield, **SORDWARD and SHIELBERT**, say they are the heroes' true heirs and that her book lies; they take the relics.
36. **Giants in the stadiums.** They feed WISHING STARS to POKéMON. At TURFFIELD (TSAREENA), HULBURY (GYARADOS) and MOTOSTOKE (TORKOAL), in this order, you calm giants with the leaders, HOP and PIERS. HOP rings before each.
37. **The laboratory.** They break in on WEDGEHURST; SONIA's new assistant was their spy. Then STOW (CONKELDURR in Sword, DUSKNOIR in Shield), BALLONLEA (BEDE, now leader, wants a battle first), CIRCHESTER (GIGALITH in Sword, FROSLASS in Shield), HAMMERLOCKE (HAXORUS), and a stop at MARNIE's SPIKEMUTH, in this order too.
38. **The roof.** In the plant you beat the brothers one after another. They shower ZAMAZENTA (Sword) or ZACIAN (Shield) with energy to prove it a brute; it rages; the other wolf comes to your side. When it is over **the one of your game stays to be caught** (Lv70).
39. **HOP's answer.** HOP follows the other wolf into the WEALD and calms it; it goes with him. One last battle with him, his best. He finds out what he wants: to be a professor. The brothers say sorry. SONIA hands you an ARMOR PASS that came for the new Champion [ours]: the way to the Isle.
40. **Life goes on.** LEON runs the BATTLE TOWER in ROSE TOWER; MARNIE leads SPIKEMUTH, BEDE BALLONLEA; the Champion Cup can be entered again and again; OLEANA helps out in GALAR MINE.

## The Isle of Armor
Always after scene 39.
1. At WEDGEHURST station a SLOWPOKE gets in your way. **KLARA** (Sword, a failed singer) or **AVERY** (Shield, vain, from a family of psychics) takes you for a rival, battles you, and tells you the dojo is closed. It is not.
2. DIGLETT TRAINER by the bridge: one of his 151 is before your feet.
3. The dojo. An old man in tracksuit trousers slides about like a boy: **MUSTARD**, LEON's teacher and Champion for 18 years. He tests you, laughs, and HONEY gives you the uniform.
4. **First trial: speed.** Three SLOWPOKE have eaten the uniforms and run off, very fast. Corner them in SOOTHING WETLANDS. Prize: BULBASAUR or SQUIRTLE.
5. **Second trial: mushrooms.** Three MAX MUSHROOMS, in WARM-UP TUNNEL. Your rival waits there and loses. HONEY cooks MAX SOUP.
6. **Third trial: a battle** in the back court. KLARA or AVERY has rigged the floor (TOXIC SPIKES or PSYCHIC TERRAIN). You win anyway and MUSTARD gives you **KUBFU**, shy and small. The rival is ashamed and stays to train.
7. Show KUBFU the island: friendship grows at viewpoints.
8. **The towers.** Choose one: WATERS or DARKNESS. KUBFU climbs alone, five floors, MUSTARD at the top with a KUBFU of his own. It reads the scroll and becomes **URSHIFU**, Rapid or Single Strike.
9. Once KUBFU has become URSHIFU: HOP comes looking for MAX HONEY that will let URSHIFU eat the soup. In the FOREST OF FOCUS a lost PETILIL must be led to its LILLIGANT, on foot, slowly; they know where the APPLIN tree is. On HONEYCALM ISLAND the honey tree wakes a giant VESPIQUEN.
10. When URSHIFU has eaten, MUSTARD takes his jacket off and battles you in earnest. Beaten, he gives you the CROWN PASS [ours]: the way to the Tundra. Later the rival, grown honest, has become a gym leader and battles once a day, as MUSTARD does.

## The Crown Tundra
Always after MUSTARD's battle in earnest. The clues are done in their order.
Arrival: **PEONY,** a loud, kind, armoured man (ROSE's younger brother, once a Champion himself) wants an expedition with his daughter **PEONIA;** she wants the MAX LAIR. He takes you instead, after a battle. In the MAX LAIR you go on a first adventure (SUICUNE); won or lost, the way to FREEZINGTON is open after it. In FREEZINGTON he hands you three clues, an expedition uniform and a MASTER BALL.
- **Clue 1, the king.** (a) PEONY's odd wooden pillow is a wooden crown: put it on the headless statue. (b) **CALYREX** appears, small, with a huge head and no strength, and speaks through PEONY while he floats in a trance. A test battle (Lv80, cannot be caught). (c) Nobody believes in him any more. Ask round the village, find him by the plots in GIANT'S BED, look in the mayor's books: king and horse, bound by a carrot.
(d) Buy seeds, and **choose**: ICEROOT in the snow of SNOWSLIDE SLOPE calls GLASTRIER, SHADEROOT in the OLD CEMETERY calls SPECTRIER. (e) The horse raids the village fields. You beat it (Lv75); it runs, leaving hair. (f) The mayor weaves REINS OF UNITY from the hair and a shining petal. (g) At CROWN SHRINE you lay a carrot in the basket;
the horse comes; CALYREX holds the reins; an old quarrel ends. (h) King on horse, it asks to be caught: Lv80. The village fields grow again.
- **Clue 2, the titans.** After the king. Four temples in their order (part 4) and a last giant under GIANT'S BED. When it stirs, the way S to BALLIMERE LAKE is free.
- **Clue 3, the birds.** After the last giant. At DYNA TREE HILL three birds that look like the KANTO ones fight over the fruit, see you and scatter: ARTICUNO (Psychic/Flying) in the snow, which splits in three (the one with its wings raised is real; choose wrong and it flees); ZAPDOS (Fighting/Flying) runs on the plains of the Wild Area; MOLTRES (Dark/Flying) circles the ISLE OF ARMOR.
- **Clue 4.** When all three are done, a note under PEONY's doormat. In the MAX LAIR wormholes have opened: ULTRA BEASTS, and at the last **NECROZMA**. PEONIA at last goes with her father. PEONY can be battled in the lair, and LEON rings: the Galarian Star Tournament is on.
- **SONIA's footprints** (from the tree SE of FREEZINGTON): 50 of each send you to COBALION, TERRAKION, VIRIZION; cook a curry with all three and KELDEO comes.
- **For us:** in clues 2 and 4, the first adventure and the footprints, the legends of other regions are met and fought, not kept, and nobody says where else they live (part 8, "Us").


# Part 7: gyms, the League, rivals and villains

Each gym: a **mission** (a sports event before a crowd) and then the leader on a grass stadium pitch, 11 to 13 squares wide on our maps, stands on all sides. Prize: a badge (one eighth of a ring), a TECHNICAL MACHINE, a gym uniform, and the right to catch higher levels. A leader's last POKéMON Dynamaxes for three turns (G-Max: Gigantamax).
Moves are in brackets after each POKéMON. A second leader line at Lv62 is the partner team from the raids after the League.

## 1. TURFFIELD: MILO, Grass
**Mission:** herd 20 WOOLOO up a walled field to the hay bales at the far end, in four stretches: the first is plain, in the second one YAMPER runs about and scatters them, in the third stand SAMUEL and MARK with a YAMPER, in the last LEAH with two that run in circles. Beating a trainer quiets the dogs. **Map idea:** sheep that step away from you, one square at a time.
**Prize:** GRASS BADGE, TM10 Magical Leaf; catch to Lv25.
- Gym Trainer Samuel: Gossifleur Lv16 (Leafage, Rapid Spin)
- Gym Trainer Mark: Budew Lv16 (Absorb, Growth), Oddish Lv17 (Stun Spore, Absorb, Growth)
- Gym Trainer Leah: Bounsweet Lv17 (Razor Leaf, Rapid Spin), Oddish Lv17 (Acid, Growth, Poison Powder)
- Gym Leader Milo: Gossifleur Lv19 (Magical Leaf, Round, Rapid Spin), Eldegoss Lv20 (Magical Leaf, Leafage, Round)
- Gym Leader Milo: Flapple Lv62 (Grav Apple, Dragon Pulse, Dragon Dance, Seed Bomb)
- Gym Leader Milo: Appletun Lv62 (Apple Acid, Dragon Pulse, Round, Iron Defense)
**Note:** ELDEGOSS Dynamaxes.

## 2. HULBURY: NESSA, Water
**Mission:** a maze of pipes that pour water across the way; red, yellow and blue valves turn each colour on and off. Three trainers. First fetch NESSA from the lighthouse.
**Prize:** WATER BADGE, TM36 Whirlpool; catch to Lv30.
- Gym Trainer Julia: Tympole Lv21 (Echoed Voice, Growl, Mud Shot, Round)
- Gym Trainer Heather: Krabby Lv20 (Whirlpool, Harden), Corphish Lv20 (Whirlpool, Leer, Bubble Beam)
- Gym Trainer Lynn: Remoraid Lv20 (Whirlpool, Psybeam, Focus Energy, Bubble Beam), Chewtle Lv21 (Tackle, Water Gun, Bite)
- Gym Leader Nessa: Goldeen Lv22 (Water Pulse, Whirlpool, Horn Attack, Agility), Arrokuda Lv23 (Aqua Jet, Bite, Whirlpool, Fury Attack), Drednaw Lv24 (Razor Shell, Water Gun, Bite, Headbutt)
- Gym Leader Nessa: Drednaw Lv62 (Liquidation, Jaw Lock, Body Slam, Rock Tomb)
**Note:** she Dynamaxes DREDNAW: the ordinary giant in this first battle, the Gigantamax form in the Cup's finals.

## 3. MOTOSTOKE: KABU, Fire
**Mission:** a hall of tall grass with VULPIX, LITWICK and SIZZLIPEDE. You need 5 points: beat a wild one 1, catch it 2 (three pages; Serebii alone says 3). The ones in the grass by the game's data: VULPIX 24, LITWICK 25, SIZZLIPEDE 25. A rival trainer fights beside you and may steal the kill.
**Prize:** FIRE BADGE, TM38 Will-O-Wisp; catch to Lv35.
- Gym Trainer Darren: Rolycoly Lv24 (Tackle, Rapid Spin, Smack Down), Growlithe Lv24 (Bite, Flame Wheel, Ember)
- Gym Trainer Chaka: Sizzlipede Lv24 (Smokescreen, Wrap, Bite, Fire Spin), Salandit Lv24 (Poison Fang, Ember, Will-O-Wisp, Scratch)
- Gym Trainer Elle: Salandit Lv24 (Fake Out, Sand Attack, Will-O-Wisp)
- Gym Leader Kabu: Ninetales Lv25 (Will-O-Wisp, Fire Spin, Quick Attack, Ember), Arcanine Lv25 (Will-O-Wisp, Flame Wheel, Bite, Agility), Centiskorch Lv27 (Flame Wheel, Coil, Bug Bite, Smokescreen)
- Gym Leader Kabu: Centiskorch Lv62 (Fire Spin, Crunch, X-Scissor)

## 4. STOW-ON-SIDE: BEA, Fighting (Sword) / ALLISTER, Ghost (Shield)
**Mission:** you sit in a spinning cup and slide down a pinball table: bumpers, punching gloves, spinners; you steer by turning. Three slopes, three trainers. **Map idea:** ice-slide floors with bumpers.
**Prize:** FIGHTING or GHOST BADGE, TM42 Revenge / TM77 Hex; catch to Lv40.
- Gym Trainer Ian: Stufful Lv31 (Take Down, Strength, Leer), Bewear Lv32 (Brutal Swing, Strength, Take Down, Bind)
- Gym Trainer Claire: Farfetch'd Lv32 (Detect, Brutal Swing, Rock Smash, Sand Attack)
- Gym Trainer Simon: Hitmonlee Lv33 (Double Kick, Revenge), Hitmonchan Lv33 (Mach Punch, Bullet Punch)
- Gym Trainer Clive: Pumpkaboo Lv31 (Trick-or-Treat, Bullet Seed, Shadow Sneak), Phantump Lv31 (Horn Leech, Growth, Hex), Pumpkaboo Lv31 (Confuse Ray, Bullet Seed, Scary Face)
- Gym Trainer Roy: Haunter Lv33 (Night Shade, Payback, Mean Look), Drifblim Lv33 (Phantom Force, Shadow Ball, Stockpile)
- Gym Trainer Lynne: Corsola Lv32 (Hex, Ancient Power, Disable)
- Gym Leader Bea: Hitmontop Lv34 (Triple Kick, Quick Attack, Counter, Revenge), Pangoro Lv34 (Bullet Punch, Circle Throw, Night Slash, Work Up), Sirfetch'd Lv35 (Detect, Swords Dance, Brutal Swing, Revenge), Machamp Lv36 (Scary Face, Revenge, Knock Off, Strength)
- Gym Leader Allister: Yamask Lv34 (Brutal Swing, Hex, Disable), Mimikyu Lv34 (Shadow Sneak, Baby-Doll Eyes, Hone Claws, Slash), Cursola Lv35 (Ancient Power, Curse, Hex), Gengar Lv36 (Venoshock, Hex, Hypnosis, Payback)
**Us:** both can live here; for example BEA leads and ALLISTER takes the rematch, or the player picks.

## 5. BALLONLEA: OPAL, Fairy
**Mission:** a play on a stage. Three battles; in the middle of each OPAL asks a question. Right raises your POKéMON's stats, wrong lowers them. *What is Fairy weak to?* Poison, Steel. *What was the last trainer called?* ANNETTE. *What do I have for breakfast?* Omelettes. What a right answer raises: ANNETTE's ATTACK and SP. ATK by 1, TERESA's SPEED by 1, THEODORA's DEFENSE and SP. DEF by 1. In OPAL's own battle each is worth 2: her nickname (the wizard) SPEED, her favourite colour (purple, though pink is the trap) both defences, her age (say 16; she is 88) both attacks.
**Prize:** FAIRY BADGE, TM87 Draining Kiss; catch to Lv45.
- Gym Trainer Annette: Spritzee Lv34 (Draining Kiss, Psychic, Echoed Voice, Sweet Kiss), Slurpuff Lv34 (Draining Kiss, Energy Ball, Cotton Spore, Fake Tears)
- Gym Trainer Teresa: Swirlix Lv34 (Draining Kiss, Energy Ball, Cotton Spore, Fake Tears), Aromatisse Lv34 (Draining Kiss, Psychic, Echoed Voice, Sweet Kiss)
- Gym Trainer Theodora: Morgrem Lv35 (Fake Out, False Surrender, Flatter, Draining Kiss), Gardevoir Lv35 (Dazzling Gleam, Mystical Fire, Charm, Reflect)
- Gym Leader Opal: Weezing Lv36 (Sludge, Fairy Wind, Tackle), Mawile Lv36 (Draining Kiss, Crunch, Iron Defense, Astonish), Togekiss Lv37 (Air Slash, Draining Kiss, Ancient Power), Alcremie Lv38 (Draining Kiss, Acid Armor, Sweet Kiss)

## 6. CIRCHESTER: GORDIE, Rock (Sword) / MELONY, Ice (Shield)
**Mission:** a white field with hidden pits; a rod in your hand shakes harder the nearer one is. Three rooms, the last in a sandstorm or snowfall that hides the way. A fall takes you back. **Map idea:** the cracked-floor puzzle with a warning sound.
**Prize:** ROCK or ICE BADGE, TM48 Rock Tomb / TM27 Icy Wind; catch to Lv50. GORDIE is MELONY's son.
- Gym Trainer Abigail: Boldore Lv38 (Smack Down, Rock Blast, Mud-Slap)
- Gym Trainer Kiera: Crustle Lv38 (Stealth Rock, Rock Slide, X-Scissor)
- Gym Trainer Oliver: Carkol Lv39 (Stealth Rock, Flame Charge, Ancient Power)
- Gym Trainer Wendy: Sudowoodo Lv39 (Block, Rock Slide, Wood Hammer, Sucker Punch)
- Gym Trainer Lewis: Snom Lv38 (Powder Snow, Struggle Bug)
- Gym Trainer Liana: Cloyster Lv38 (Icicle Spear, Shell Smash, Razor Shell)
- Gym Trainer Alexander: Beartic Lv39 (Swagger, Blizzard, Icicle Crash, Thrash)
- Gym Trainer Micah: Avalugg Lv39 (Ice Fang, Rapid Spin, Body Slam, Crunch)
- Gym Leader Gordie: Barbaracle Lv40 (Shell Smash, Rock Tomb, Razor Shell), Shuckle Lv40 (Power Split, Stone Edge, Struggle Bug, Rock Tomb), Stonjourner Lv41 (Stealth Rock, Rock Tomb, Body Slam, Wonder Room), Coalossal Lv42 (Tar Shot, Stealth Rock, Heat Crash, Rock Tomb)
- Gym Leader Melony: Frosmoth Lv40 (Icy Wind, Feather Dance, Bug Buzz, Hail), Darmanitan Lv40 (Icicle Crash, Headbutt, Taunt, Fire Fang), Eiscue Lv41 (Amnesia, Freeze-Dry, Hail, Icy Wind), Lapras Lv42 (Icy Wind, Ice Beam, Surf, Sing)
**A way through** (steps of the real one, if we want it): room 1: up 2, right 3 to the rock, up 3, left 3, up 3, trainer; left 3, up 3, right to the rock, out. Room 2: up 5, left to the rock, up 2, left 1, up to the rock, right 1, trainer; up 1, right 2, up 1, right, trainer; right, up level with him, right to the wall, up to the rock,
left to the rock, up 1, left to the end.

## 7. SPIKEMUTH: PIERS, Dark
**Mission:** no stadium. The one street is full of TEAM YELL with MR. MIME-style barriers: fight through eastward to a rusty stage. One jumps from a window, one does backflips, two wait in a store room.
**Prize:** DARK BADGE, TM85 Snarl; catch to Lv55. PIERS never Dynamaxes.
- Gym Trainer Joshua: Drapion Lv43 (Poison Fang, Venoshock, Toxic Spikes, Bug Bite)
- Gym Leader Piers: Scrafty Lv44 (Fake Out, Sand Attack, Brick Break, Payback), Malamar Lv45 (Night Slash, Foul Play, Psycho Cut, Payback), Skuntank Lv45 (Sucker Punch, Screech, Toxic, Snarl), Obstagoon Lv46 (Obstruct, Throat Chop, Counter, Shadow Claw)
- Marnie: Liepard Lv59 (Fake Out, Torment, Nasty Plot, Snarl), Toxicroak Lv59 (Drain Punch, Gunk Shot, Earthquake, Poison Jab), Scrafty Lv59 (Ice Punch, Thunder Punch, Drain Punch, Crunch), Morpeko Lv60 (Aura Wheel, Seed Bomb, Torment, Quick Attack), Grimmsnarl Lv60 (Spirit Break, Darkest Lariat, Bulk Up, Play Rough)

## 8. HAMMERLOCKE: RAIHAN, Dragon
**Mission:** three double battles in the castle vault, each with its own weather. RAIHAN's too is a **double battle**.
**Prize:** DRAGON BADGE, TM99 Breaking Swipe; catch any level.
- Gym Trainer Sebastian: Pelipper Lv45 (Tailwind, Water Pulse, Supersonic, Air Slash), Sliggoo Lv45 (Water Pulse, Dragon Pulse, Acid Spray, Dragon Breath)
- Gym Trainer Camilla: Ninetales Lv45 (Will-O-Wisp, Flamethrower, Disable, Extrasensory), Turtonator Lv45 (Flamethrower, Dragon Pulse, Shell Trap, Rock Tomb)
- Gym Trainer Aria: Abomasnow Lv45 (Icy Wind, Razor Leaf, Ingrain, Aurora Veil), Hakamo-o Lv45 (Dragon Claw, Shadow Claw, Brick Break, Noble Roar)
- Gym Leader Raihan: Gigalith Lv46 (Stealth Rock, Sand Tomb, Rock Blast, Body Press), Flygon Lv47 (Thunder Punch, Breaking Swipe, Crunch, Steel Wing), Sandaconda Lv46 (Protect, Glare, Fire Fang, Earth Power), Duraludon Lv48 (Breaking Swipe, Body Press, Stone Edge, Iron Head)

## The Champion Cup
No ELITE FOUR: matches on the pitch of WYNDON STADIUM (inside: lobby with a CENTER counter and shop, changing room, tunnel, pitch). You can leave between matches. HOP's last POKéMON is the final form of the starter that yours beats; so is LEON's from the one that beats yours, and his team's fourth changes with it.
**Semi-finals**
- Marnie: Liepard Lv47 (Fake Out, Torment, Nasty Plot, Snarl), Toxicroak Lv47 (Venoshock, Sucker Punch, Swagger, Toxic), Scrafty Lv47 (Swagger, Scary Face, Brick Break, Crunch), Morpeko Lv48 (Bullet Seed, Torment, Spark, Bite), Grimmsnarl Lv49 (Spirit Break, Darkest Lariat, Bulk Up, Torment)
- Hop: Dubwool Lv48 (Cotton Guard, Reversal, Body Slam, Zen Headbutt), Corviknight Lv48 (Steel Wing, Drill Peck, Scary Face, Swagger), Pincurchin Lv47 (Thunderbolt, Poison Jab, Curse), Snorlax Lv47 (Heavy Slam, High Horsepower, Hammer Arm), Inteleon Lv49 (Snipe Shot, Mud Shot, Icy Wind, Dark Pulse)
- Hop: Dubwool Lv48 (Cotton Guard, Reversal, Body Slam, Zen Headbutt), Corviknight Lv48 (Steel Wing, Drill Peck, Scary Face, Swagger), Pincurchin Lv47 (Thunderbolt, Poison Jab, Curse), Snorlax Lv47 (Heavy Slam, High Horsepower, Hammer Arm), Rillaboom Lv49 (Drum Beating, High Horsepower, Snarl, Uproar)
- Hop: Dubwool Lv48 (Cotton Guard, Reversal, Body Slam, Zen Headbutt), Corviknight Lv48 (Steel Wing, Drill Peck, Scary Face, Swagger), Pincurchin Lv47 (Thunderbolt, Poison Jab, Curse), Snorlax Lv47 (Heavy Slam, High Horsepower, Hammer Arm), Cinderace Lv49 (Pyro Ball, Counter, Gunk Shot, Bounce)
**Finals.** BEDE walks in uninvited (in the real one he gives up being a trainer if he loses), then the leaders:
- Gym Leader Bede: Mawile Lv51 (Play Rough, Iron Head, Crunch), Gardevoir Lv51 (Dazzling Gleam, Psychic, Calm Mind, Wish), Rapidash Lv52 (Psycho Cut, Take Down, Dazzling Gleam, Quick Attack), Hatterene Lv53 (Psychic, Dazzling Gleam, Calm Mind, Mystical Fire)
- Gym Leader Nessa: Golisopod Lv51 (First Impression, Liquidation, Swords Dance, Shadow Claw), Pelipper Lv51 (Roost, Air Slash, Water Pulse, Tailwind), Barraskewda Lv52 (Liquidation, Throat Chop, Ice Fang, Drill Run), Seaking Lv52 (Smart Strike, Megahorn, Aqua Ring, Waterfall), Drednaw Lv53 (Liquidation, Jaw Lock, Rock Tomb, Crunch)
- Gym Leader Bea: Hawlucha Lv52 (Flying Press, High Jump Kick, Bounce), Grapploct Lv52 (Octolock, Submission, Bind, Mega Punch), Sirfetch'd Lv53 (Leaf Blade, Slam, Brick Break, Brutal Swing), Falinks Lv53 (No Retreat, Bulk Up, Close Combat, Rock Tomb), Machamp Lv54 (Cross Chop, Revenge, Fire Punch, Strength)
- Gym Leader Allister: Dusknoir Lv52 (Shadow Punch, Thunder Punch, Rock Tomb, Disable), Chandelure Lv52 (Shadow Ball, Mystical Fire, Will-O-Wisp), Cursola Lv53 (Hex, Strength Sap, Ancient Power, Amnesia), Polteageist Lv53 (Shadow Ball, Protect, Nasty Plot, Giga Drain), Gengar Lv54 (Shadow Ball, Sludge Bomb, Dark Pulse, Hypnosis)
- Gym Leader Raihan: Torkoal Lv53 (Lava Plume, Body Press, Solar Beam, Yawn), Goodra Lv54 (Rain Dance, Surf, Thunder, Muddy Water), Turtonator Lv54 (Sunny Day, Dragon Pulse, Shell Trap, Fire Blast), Flygon Lv54 (Sandstorm, Dragon Claw, Earthquake, Crunch), Duraludon Lv55 (Dragon Claw, Body Press, Stone Edge, Iron Head)
**The final, against LEON**
- Champion Leon: Aegislash Lv62 (King's Shield, Shadow Ball, Sacred Sword, Flash Cannon), Dragapult Lv62 (Shadow Ball, Flamethrower, Thunderbolt, Dragon Breath), Haxorus Lv63 (Poison Jab, Iron Tail, Outrage, Earthquake), Seismitoad Lv64 (Toxic, Drain Punch, Liquidation, Earthquake), Cinderace Lv64 (Pyro Ball, Feint, Acrobatics, Quick Attack), Charizard Lv65 (Fire Blast, Air Slash, Solar Beam, Ancient Power)
- Champion Leon: Aegislash Lv62 (King's Shield, Shadow Ball, Sacred Sword, Flash Cannon), Dragapult Lv62 (Shadow Ball, Flamethrower, Thunderbolt, Dragon Breath), Haxorus Lv63 (Poison Jab, Iron Tail, Outrage, Earthquake), Mr. Rime Lv64 (Teeter Dance, Psychic, Freeze-Dry, Thunderbolt), Inteleon Lv64 (Snipe Shot, Dark Pulse, Mud Shot, Tearful Look), Charizard Lv65 (Fire Blast, Air Slash, Solar Beam, Ancient Power)
- Champion Leon: Aegislash Lv62 (King's Shield, Shadow Ball, Sacred Sword, Flash Cannon), Dragapult Lv62 (Shadow Ball, Flamethrower, Thunderbolt, Dragon Breath), Haxorus Lv63 (Poison Jab, Iron Tail, Outrage, Earthquake), Rhyperior Lv64 (Earthquake, Stone Edge, Megahorn, Heat Crash), Rillaboom Lv64 (Drum Beating, Knock Off, High Horsepower, Endeavor), Charizard Lv65 (Fire Blast, Air Slash, Solar Beam, Ancient Power)

**Rematches.** Any time after: three rounds against leaders you may invite (Lv60 to 62; MARNIE and BEDE among them), named challengers one of each type (Lv56 to 58), then LEON (Lv70, later 80); after more wins the leaders come at Lv68 to 76. The BALL GUY gives a ball or prize daily. All teams:
- *Stadium*
  - Marnie: Liepard Lv47, Toxicroak Lv47, Scrafty Lv47, Morpeko Lv48, Grimmsnarl Lv49
  - Hop: Dubwool Lv48, Corviknight Lv48, Pincurchin Lv47, Snorlax Lv47, Inteleon Lv49 or Rillaboom Lv49 or Cinderace Lv49
  - Gym Leader Bede: Mawile Lv51, Gardevoir Lv51, Rapidash Lv52, Hatterene Lv53
  - Gym Leader Nessa: Golisopod Lv51, Pelipper Lv51, Barraskewda Lv52, Seaking Lv52, Drednaw Lv53
  - Gym Leader Bea: Hawlucha Lv52, Grapploct Lv52, Sirfetch'd Lv53, Falinks Lv53, Machamp Lv54
  - Gym Leader Allister: Dusknoir Lv52, Chandelure Lv52, Cursola Lv53, Polteageist Lv53, Gengar Lv54
  - Gym Leader Raihan: Torkoal Lv53, Goodra Lv54, Turtonator Lv54, Flygon Lv54, Duraludon Lv55
- *Stadium*
  - Champion Leon: Aegislash Lv62, Dragapult Lv62, Haxorus Lv63, Seismitoad Lv64 or Mr. Rime Lv64 or Rhyperior Lv64, Cinderace Lv64 or Inteleon Lv64 or Rillaboom Lv64, Charizard Lv65
  - Hop: Dubwool Lv69, Snorlax Lv68, Inteleon Lv70 or Rillaboom Lv70 or Cinderace Lv70, Corviknight Lv70, Zamazenta Lv70 @Rusted Shield or Zacian Lv70 @Rusted Sword
  - Gym Leader Milo: Shiftry Lv60, Eldegoss Lv60, Bellossom Lv61, Cherrim Lv61, Flapple Lv62
  - Gym Leader Milo: Ludicolo Lv60, Eldegoss Lv60, Bellossom Lv61, Cherrim Lv61, Appletun Lv62
  - Gym Leader Nessa: Golisopod Lv60, Pelipper Lv60, Quagsire Lv61, Toxapex Lv61, Drednaw Lv62
  - Gym Leader Kabu: Torkoal Lv60, Ninetales Lv60, Arcanine Lv61, Salazzle Lv61, Centiskorch Lv62
  - Gym Leader Bea: Hawlucha Lv60, Grapploct Lv60, Sirfetch'd Lv61, Falinks Lv61, Machamp Lv62
  - Gym Leader Allister: Dusknoir Lv60, Chandelure Lv60, Cursola Lv61, Runerigus Lv61, Gengar Lv62
  - Gym Leader Gordie: Barbaracle Lv60, Shuckle Lv60, Stonjourner Lv61, Tyranitar Lv61, Coalossal Lv62
  - Gym Leader Melony: Frosmoth Lv60, Mr. Rime Lv60, Eiscue Lv61, Darmanitan Lv61, Lapras Lv62
  - Piers: Scrafty Lv60, Malamar Lv60, Skuntank Lv61, Toxtricity Lv61, Obstagoon Lv62
  - Gym Leader Raihan: Torkoal Lv60, Goodra Lv60, Turtonator Lv61, Flygon Lv61, Duraludon Lv62
  - Gym Leader Marnie: Liepard Lv59, Toxicroak Lv59, Scrafty Lv59, Morpeko Lv60, Grimmsnarl Lv60
  - Gym Leader Bede: Mawile Lv61, Gardevoir Lv61, Rapidash Lv62, Sylveon Lv62, Hatterene Lv63
  - Gym Challenger Cher: Gigalith Lv56, Stonjourner Lv56, Shuckle Lv57, Sudowoodo Lv57, Barbaracle Lv58
  - Gym Challenger Corvin: Boltund Lv56, Raichu Lv56, Lanturn Lv57, Toxtricity Lv57, Dracozolt Lv58
  - Gym Challenger Deneb: Falinks Lv56, Grapploct Lv56, Hawlucha Lv57, Lucario Lv57, Sirfetch'd Lv58
  - Gym Challenger Dunne: Sandaconda Lv56, Dugtrio Lv56, Claydol Lv57, Mudsdale Lv57, Flygon Lv58
  - Gym Challenger Icla: Toxicroak Lv56, Drapion Lv56, Garbodor Lv57, Weezing Lv57, Toxapex Lv58
  - Gym Challenger Izar: Vanilluxe Lv56, Frosmoth Lv56, Beartic Lv57, Mr. Rime Lv57, Mamoswine Lv58
  - Gym Challenger Kent: Sigilyph Lv56, Unfezant Lv56, Mandibuzz Lv57, Cramorant Lv57, Braviary Lv58
  - Gym Challenger Phoebus: Torkoal Lv56, Heatmor Lv56, Rotom Lv57, Chandelure Lv57, Arcanine Lv58
  - Gym Challenger Pia: Shiinotic Lv56, Eldegoss Lv56, Ferrothorn Lv57, Vileplume Lv57, Tsareena Lv58
  - Gym Challenger Polaire: Ribombee Lv56, Golisopod Lv56, Crustle Lv57, Orbeetle Lv57, Vikavolt Lv58
  - Gym Challenger Terry: Drampa Lv56, Noivern Lv56, Turtonator Lv57, Dracovish Lv57, Haxorus Lv58
  - Gym Challenger Theemin: Perrserker Lv56, Mawile Lv56, Bronzong Lv57, Steelix Lv57, Copperajah Lv58
  - Gym Challenger Vega: Pelipper Lv56, Barraskewda Lv56, Seismitoad Lv57, Araquanid Lv57, Gyarados Lv58
  - Gym Challenger Wei: Polteageist Lv56, Froslass Lv56, Trevenant Lv57, Golurk Lv57, Jellicent Lv58
  - Gym Challenger Yue: Greedent Lv56, Cinccino Lv56, Diggersby Lv57, Dubwool Lv57, Snorlax Lv58
  - Leon: Aegislash Lv70, Dragapult Lv68, Seismitoad Lv69 or Mr. Rime Lv69 or Rhyperior Lv69, Cinderace Lv70 or Inteleon Lv70 or Rillaboom Lv70, Charizard Lv70
  - Gym Leader Milo: Shiftry Lv72, Eldegoss Lv72, Tsareena Lv73, Cherrim Lv73, Flapple Lv74
  - Gym Leader Nessa: Golisopod Lv72, Pelipper Lv72, Quagsire Lv73, Toxapex Lv73, Drednaw Lv74
  - Gym Leader Kabu: Torkoal Lv72, Ninetales Lv72, Arcanine Lv73, Salazzle Lv73, Centiskorch Lv74
  - Gym Leader Bea: Hawlucha Lv72, Grapploct Lv72, Sirfetch'd Lv73, Falinks Lv73, Machamp Lv74
  - Gym Leader Allister: Dusknoir Lv72, Chandelure Lv72, Cursola Lv73, Runerigus Lv73, Gengar Lv74
  - Gym Leader Gordie: Barbaracle Lv72, Shuckle Lv72, Stonjourner Lv73, Tyranitar Lv73, Coalossal Lv74
  - Gym Leader Melony: Frosmoth Lv72, Mr. Rime Lv72, Eiscue Lv73, Darmanitan Lv73, Lapras Lv74
  - Piers: Scrafty Lv72, Malamar Lv72, Skuntank Lv73, Toxtricity Lv73, Obstagoon Lv74
  - Gym Leader Raihan: Torkoal Lv74, Goodra Lv74, Turtonator Lv75, Flygon Lv75, Duraludon Lv76
  - Gym Leader Marnie: Liepard Lv73, Toxicroak Lv72, Scrafty Lv72, Morpeko Lv73, Grimmsnarl Lv74
  - Gym Challenger Yue: Greedent Lv68, Cinccino Lv68, Diggersby Lv69, Dubwool Lv69, Snorlax Lv70
  - Gym Challenger Polaire: Ribombee Lv68, Golisopod Lv68, Crustle Lv69, Orbeetle Lv69, Vikavolt Lv70
  - Gym Challenger Kent: Sigilyph Lv68, Unfezant Lv68, Mandibuzz Lv69, Cramorant Lv69, Braviary Lv70
  - Gym Challenger Vega: Pelipper Lv68, Barraskewda Lv68, Seismitoad Lv69, Araquanid Lv69, Gyarados Lv70
  - Gym Challenger Cher: Gigalith Lv68, Stonjourner Lv68, Shuckle Lv69, Sudowoodo Lv69, Barbaracle Lv70
  - Gym Challenger Deneb: Falinks Lv68, Grapploct Lv68, Hawlucha Lv69, Lucario Lv69, Sirfetch'd Lv70
  - Gym Challenger Icla: Toxicroak Lv68, Drapion Lv68, Garbodor Lv69, Weezing Lv69, Toxapex Lv70
  - Gym Challenger Wei: Polteageist Lv68, Froslass Lv68, Trevenant Lv69, Golurk Lv69, Jellicent Lv70
  - Gym Challenger Izar: Vanilluxe Lv68, Frosmoth Lv68, Beartic Lv69, Mr. Rime Lv69, Mamoswine Lv70
  - Gym Challenger Dunne: Sandaconda Lv68, Dugtrio Lv68, Claydol Lv69, Mudsdale Lv69, Flygon Lv70
  - Gym Challenger Pia: Shiinotic Lv68, Eldegoss Lv68, Ferrothorn Lv69, Vileplume Lv69, Tsareena Lv70
  - Gym Challenger Corvin: Boltund Lv68, Raichu Lv68, Lanturn Lv69, Toxtricity Lv69, Dracozolt Lv70
  - Gym Challenger Terry: Drampa Lv68, Noivern Lv68, Turtonator Lv69, Dracovish Lv69, Haxorus Lv70
  - Gym Challenger Theemin: Perrserker Lv68, Mawile Lv68, Bronzong Lv69, Steelix Lv69, Copperajah Lv70
  - Gym Challenger Phoebus: Torkoal Lv68, Heatmor Lv68, Rotom Lv69, Chandelure Lv69, Arcanine Lv70
  - Gym Leader Bede: Mawile Lv72, Gardevoir Lv72, Rapidash Lv73, Sylveon Lv73, Hatterene Lv74
  - Leon: Aegislash Lv80, Dragapult Lv78, Seismitoad Lv79 or Mr. Rime Lv79 or Rhyperior Lv79, Cinderace Lv80 or Inteleon Lv80 or Rillaboom Lv80, Charizard Lv80
  - Hop: Dubwool Lv69, Zamazenta Lv70 @Rusted Shield or Zacian Lv70 @Rusted Sword, Inteleon Lv70 or Rillaboom Lv70 or Cinderace Lv70
  - Master Dojo Student: Krokorok Lv26
  - Dojo Master Mustard: Mienshao Lv80, Kommo-o Lv80, Urshifu Lv80
  - Gym Leader Bede: Mawile Lv72, Rapidash Lv73, Hatterene Lv74
  - Gym Leader Marnie: Morpeko Lv73, Scrafty Lv72, Grimmsnarl Lv74
  - Leon: Aegislash Lv80, Dragapult Lv78, Charizard Lv80
  - Gym Leader Kabu: Torkoal Lv72, Arcanine Lv73, Centiskorch Lv74
  - Gym Leader Nessa: Golisopod Lv72, Toxapex Lv73, Drednaw Lv74
  - Piers: Skuntank Lv73, Toxtricity Lv73, Obstagoon Lv74
  - Gym Leader Allister: Dusknoir Lv72, Cursola Lv73, Gengar Lv74
  - Gym Leader Raihan: Flygon Lv75, Goodra Lv74, Duraludon Lv76
  - Gym Leader Bea: Hawlucha Lv72, Falinks Lv73, Machamp Lv74
  - Shielbert: Sirfetch'd Lv65, Bronzong Lv65, Klinklang Lv65
  - Gym Leader Melony: Mr. Rime Lv72, Darmanitan Lv73, Lapras Lv74
  - Gym Leader Gordie: Shuckle Lv72, Tyranitar Lv73, Coalossal Lv74
  - Gym Leader Avery: Slowbro Lv68, Alakazam Lv69, Slowking Lv70
  - Gym Leader Klara: Slowking Lv68, Scolipede Lv69, Slowbro Lv70
  - Peony: Perrserker Lv74, Aggron Lv74, Copperajah Lv74
  - Sordward: Sirfetch'd Lv65, Golisopod Lv65, Bisharp Lv65
  - Gym Leader Milo: Ludicolo Lv72, Cherrim Lv73, Appletun Lv74
  - Opal: Weezing Lv68, Togekiss Lv69, Alcremie Lv70
  - Gym Leader Milo: Shiftry Lv72, Cherrim Lv73, Flapple Lv74

## The Galarian Star Tournament
At WYNDON STADIUM once the main story, the Isle and the Tundra are done. **Multi battles**, three rounds, three POKéMON each, with a partner you choose; the first time from the gym leaders, then from a list that grows by one or two with each win. First win 1,000,000, later 50,000 to 100,000 and the BALL GUY's prize. After 15 wins SORDWARD and SHIELBERT come.
Pairs that enter together: MILO with NESSA, KABU, PIERS; NESSA with GORDIE, KABU, BEA; KABU with PEONY; BEA with GORDIE, MUSTARD; BEDE with OPAL, KLARA, HOP, SHIELBERT, AVERY; OPAL with HOP, MUSTARD, PIERS; GORDIE with RAIHAN, KLARA; MARNIE with PIERS, HOP, SORDWARD, KLARA; PIERS with RAIHAN; RAIHAN with LEON; LEON with MUSTARD, PEONY, HOP; MUSTARD with KLARA, AVERY, PEONY; the two brothers.

## The BATTLE TOWER
In ROSE TOWER after the League: singles with three POKéMON or doubles with four, all set to Lv50. TYPE: NULL is a gift in the lobby (ours: another gift); a TM shop and shops that take BP are there too.
- **Classes:** Beginner (ranks 1 to 3), POKé BALL (4 to 6), GREAT BALL (7 to 9), ULTRA BALL (10), MASTER BALL (the top). Winning lifts you, losing sets you back. Each win pays 2 BP.
- **LEON** battles you before each new class, with a CHARIZARD that Gigantamaxes.
- **Prizes,** once each for singles and for doubles:

| Rank reached | BP | RARE CANDY | Else |
|---|---|---|---|
| 2, 3 | 3 | 1 | |
| 4 | 5 | 2 | a mint, BOTTLE CAP |
| 5, 6 | 5 | 2 | a mint |
| 7 | 10 | 3 | a mint, BOTTLE CAP |
| 8, 9 | 10 | 3 | a mint |
| 10 | 20 | 5 | a mint, 2 BOTTLE CAP, ABILITY CAPSULE |
| the top | 50 | 10 | a mint, 3 BOTTLE CAP, ABILITY CAPSULE, GOLD BOTTLE CAP |

- **By wins at the top:** 10 PP UP, 20 a mint, 30 BOTTLE CAP, 40 PP MAX, 50 GOLD BOTTLE CAP, 100 LANSAT BERRY, 200 STARF BERRY; then in every hundred: 10 a mint, 20 PP MAX, 30 BOTTLE CAP, 40 ABILITY CAPSULE, 50 LANSAT, 75 GOLD BOTTLE CAP, 100 STARF.
- The teams of the ordinary trainers there: not gathered.

## Rivals: every fight
**HOP** (friend, brother of the Champion; loses heart after BEDE beats him, finds it again, becomes a professor)
| # | Where | Team (last: the starter weak to yours) |
|---|---|---|
| 1 | POSTWICK, his garden | WOOLOO 3, starter 5 |
| 2 | ROUTE 2, MAGNOLIA's house | WOOLOO 6, ROOKIDEE 5, starter 8 |
| 3 | MOTOSTOKE, W way | WOOLOO 11, ROOKIDEE 12, starter 14 |
| 4 | ROUTE 5, the bridge | WOOLOO 18, CORVISQUIRE 19, starter 21 |
| 5 | STOW-ON-SIDE | CRAMORANT 28, TOXEL 29, SILICOBRA 30, starter 33 |
| 6 | ROUTE 7 | TREVENANT 34, HEATMOR 34, SNORLAX 35, BOLTUND 35, starter 37 |
| 7 | CIRCHESTER, HERO'S BATH | DUBWOOL 40, CORVIKNIGHT 40, PINCURCHIN 39, SNORLAX 39, starter 41 |
| 8 | WYNDON STADIUM, semi-final | above |
| 9 | SLUMBERING WEALD, after the League | DUBWOOL 59, CORVIKNIGHT 59, PINCURCHIN 58, SNORLAX 58, CRAMORANT 58, starter 60 |
| 10 | SLUMBERING WEALD, at the end | DUBWOOL 69, SNORLAX 68, PINCURCHIN 68, CORVIKNIGHT 69 or 70, starter 70, the other legend 70 |

**BEDE** (cold, polite, an orphan raised by ROSE's favour; Psychic, then Fairy)
| # | Where | Team |
|---|---|---|
| 1 | GALAR MINE | SOLOSIS 13, GOTHITA 15, HATENNA 16 |
| 2 | GALAR MINE NO. 2 | SOLOSIS 21, GOTHITA 22, PONYTA 22, HATENNA 23 |
| 3 | STOW-ON-SIDE, the mural | DUOSION 32, GOTHORITA 32, PONYTA 33, HATTREM 35 |
| 4 | WYNDON STADIUM | MAWILE 51, GARDEVOIR 51, RAPIDASH 52, HATTERENE 53 (G-Max) |
| 5 | BALLONLEA, as leader | MAWILE 61, GARDEVOIR 61, RAPIDASH 62, HATTERENE 63 |

**MARNIE** (quiet, kind, wants to win for SPIKEMUTH; Dark; a MORPEKO on her shoulder)
| # | Where | Team |
|---|---|---|
| 1 | MOTOSTOKE inn | CROAGUNK 24, SCRAGGY 24, MORPEKO 26 |
| 2 | OUTER SPIKEMUTH | LIEPARD 42, TOXICROAK 43, SCRAFTY 43, MORPEKO 44 |
| 3 | WYNDON STADIUM, semi-final | LIEPARD, TOXICROAK, SCRAFTY 47, MORPEKO 48, GRIMMSNARL 49 (G-Max) |
| 4 | SPIKEMUTH, as leader | LIEPARD, TOXICROAK, SCRAFTY 59, MORPEKO, GRIMMSNARL 60 |

**KLARA / AVERY** (Isle of Armor; second set as Champion)
- Klara: Venipede Lv10, Slowpoke Lv12
- Klara: Venipede Lv58, Slowpoke Lv60
- Avery: Abra Lv10, Slowpoke Lv12
- Avery: Abra Lv58, Slowpoke Lv60
- Klara: Slowpoke Lv18, Koffing Lv18, Whirlipede Lv19
- Klara: Slowpoke Lv62, Koffing Lv62, Whirlipede Lv63
- Avery: Slowpoke Lv18, Woobat Lv18, Kadabra Lv19
- Avery: Slowpoke Lv62, Woobat Lv62, Kadabra Lv63
- Klara: Skorupi Lv23, Weezing Lv24, Whirlipede Lv24, Slowbro Lv25
- Klara: Skorupi Lv65, Weezing Lv66, Whirlipede Lv66, Slowbro Lv67
- Avery: Ponyta Lv23, Swoobat Lv24, Kadabra Lv24, Slowbro Lv25
- Avery: Ponyta Lv65, Swoobat Lv66, Kadabra Lv66, Slowbro Lv67
- Avery: Rapidash Lv65, Swoobat Lv66, Alakazam Lv66, Slowbro Lv67
- Klara: Drapion Lv65, Weezing Lv66, Scolipede Lv66, Slowbro Lv67
- Gym Leader Avery: Slowbro Lv68, Swoobat Lv68, Rapidash Lv68, Alakazam Lv69, Slowking Lv70
- Gym Leader Klara: Slowking Lv68, Weezing Lv68, Drapion Lv68, Scolipede Lv69, Slowbro Lv70

## Villains: every fight
**TEAM YELL** (black and pink, horns, faces painted, a silly and loyal fan club; NICKIT, ZIGZAGOON, LINOONE, SCRAGGY, STUNKY and the like). Met at MOTOSTOKE's inn, ROUTE 5, GALAR MINE NO. 2, ROUTE 6, ROUTE 7, ROUTE 9, OUTER SPIKEMUTH, SPIKEMUTH; levels under each place.
**MACRO COSMOS** (suits, dark glasses, Steel POKéMON; ROSE's company runs trains, taxis, power and TV). LEAGUE STAFF in WYNDON and the lift of ROSE TOWER:
- *1F*
  - Macro Cosmos's Elijah: Durant Lv48
- *Lift*
  - Hop: Dubwool Lv49, Corviknight Lv49, Inteleon Lv50 or Rillaboom Lv50 or Cinderace Lv50
  - Macro Cosmos's Jane: Cufant Lv48
  - Macro Cosmos's Mateo: Bronzong Lv48
  - Macro Cosmos's Kevin: Klang Lv48
  - Macro Cosmos's Carla: Mawile Lv48
  - Macro Cosmos's Adalyn: Steelix Lv49
  - Macro Cosmos's Justin: Stunfisk Lv49
- *Roof*
  - Macro Cosmos's Oleana: Froslass Lv50, Tsareena Lv50, Salazzle Lv50, Milotic Lv51, Garbodor Lv52
OLEANA and ROSE:
- Macro Cosmos's Oleana: Froslass Lv50 (Hex, Icy Wind, Will-O-Wisp, Double Team), Tsareena Lv50 (Trop Kick, Stomp, Attract, Acrobatics), Salazzle Lv50 (Venoshock, Incinerate, Poison Gas, Dragon Pulse), Milotic Lv51 (Surf, Safeguard, Aqua Ring, Recover), Garbodor Lv52 (Gunk Shot, Stomping Tantrum, Rock Blast, Toxic Spikes)
- Macro Cosmos's Rose: Escavalier Lv55 (Drill Run, Iron Head, Megahorn, Swords Dance), Ferrothorn Lv55 (Gyro Ball, Power Whip, Body Press, Curse), Perrserker Lv55 (Iron Head, Screech, Shadow Claw, Throat Chop), Klinklang Lv56 (Gear Grind, Shift Gear, Wild Charge, Assurance), Copperajah Lv57 (Heavy Slam, Iron Head, High Horsepower, Zen Headbutt)
**SORDWARD and SHIELBERT** (celebrity brothers with absurd hair, "of royal blood")
- *Gravesite*
  - Sordward: Sirfetch'd Lv60, Golisopod Lv60, Doublade Lv60, Bisharp Lv60
  - Shielbert: Sirfetch'd Lv60, Bronzong Lv60, Falinks Lv60, Klinklang Lv60
- *Plant*
  - Sordward: Sirfetch'd Lv64, Golisopod Lv64, Doublade Lv64, Bisharp Lv64
  - Shielbert: Sirfetch'd Lv64, Bronzong Lv64, Falinks Lv64, Klinklang Lv64
More of theirs stand under WEDGEHURST and the towns in their trainer lists.

**Giants to calm after the League** (with partners): TURFFIELD TSAREENA; HULBURY GYARADOS; MOTOSTOKE TORKOAL; STOW-ON-SIDE CONKELDURR (Sword), DUSKNOIR (Shield); CIRCHESTER GIGALITH (Sword), FROSLASS (Shield); HAMMERLOCKE HAXORUS.

# Part 8: legendaries, starters, gifts, trades

## Legendaries
| POKéMON | Lv | Where | How |
|---|---|---|---|
| ETERNATUS | 60 | HAMMERLOCKE, TOWER SUMMIT | story; caught always |
| ZACIAN (Sword) / ZAMAZENTA (Shield) | 70 | TOWER SUMMIT, above HAMMERLOCKE STADIUM | after the brothers. The other one goes with HOP |
| TYPE: NULL | 50 | BATTLE TOWER lobby | gift after the League, with every MEMORY |
| KUBFU | 10 | MASTER DOJO | after the third trial; URSHIFU at a tower |
| REGIROCK, REGICE, REGISTEEL | 70 | three temples | see part 4: in this order ROCK PEAK, IRON, ICEBERG, after CALYREX is king again |
| REGIELEKI or REGIDRAGO | 70 | SPLIT-DECISION RUINS | one of the two; after REGICE |
| REGIGIGAS | 100 (the game's data too) | GIANT'S BED, den in the ring of rocks | in the games all five titans in the team; with us when the four temples are done; a giant battle alone |
| ARTICUNO (Galar) | 70 | first DYNA TREE HILL, then roams SNOWSLIDE SLOPE, FROSTPOINT FIELD, GIANT'S BED, OLD CEMETERY | find the true one of three; flees |
| ZAPDOS (Galar) | 70 | first DYNA TREE HILL, then ROLLING FIELDS, DAPPLED GROVE, WATCHTOWER RUINS, WEST and EAST LAKE AXEWELL | chase it by bike, head it off |
| MOLTRES (Galar) | 70 | first DYNA TREE HILL, then over FIELDS OF HONOR, SOOTHING WETLANDS, CHALLENGE BEACH, LOOP LAGOON, WORKOUT, STEPPING-STONE, INSULAR and HONEYCALM SEA | flies in rings; whistle, or meet it over the water |
| GLASTRIER or SPECTRIER | 75 | fields of FREEZINGTON, then CROWN SHRINE | by the carrot you grow |
| CALYREX | 80 | CROWN SHRINE | as Champion, on its horse; first met at FREEZINGTON |
| COBALION, TERRAKION, VIRIZION | 70 | FRIGID SEA; LAKESIDE CAVE; GIANT'S BED | 50 footprints each; from the day their ground is open |
| KELDEO | 65 | islet in BALLIMERE LAKE | curry with the three |
| COSMOG | 5 | FREEZINGTON | gift after the horse |
| POIPOLE | 20 | MAX LAIR | gift after five ULTRA BEASTS |
| SPIRITOMB (not a legendary, but one of a kind) | 72 | BALLIMERE LAKE, the grave | after speaking to 32 other players |
| the 47 of the DYNAMAX ADVENTURES, listed below | 70 | MAX LAIR | SUICUNE is the first; one of each |
| ZARUDE | - | nowhere in the game (event only) | its home is the FOREST OF FOCUS (ours) |

**The 47 behind the last door of the MAX LAIR** (two sources agree on the list; all Lv70)
- KANTO: ARTICUNO, ZAPDOS, MOLTRES, MEWTWO. JOHTO: RAIKOU, ENTEI, SUICUNE, LUGIA, HO-OH. HOENN: LATIAS, LATIOS, KYOGRE, GROUDON, RAYQUAZA.
- SINNOH: UXIE, MESPRIT, AZELF, DIALGA, PALKIA, HEATRAN, GIRATINA, CRESSELIA. UNOVA: TORNADUS, THUNDURUS, RESHIRAM, ZEKROM, LANDORUS, KYUREM. KALOS: XERNEAS, YVELTAL, ZYGARDE.
- ALOLA: TAPU KOKO, TAPU LELE, TAPU BULU, TAPU FINI, SOLGALEO, LUNALA, NECROZMA; and once the wormholes open NIHILEGO, BUZZWOLE, PHEROMOSA, XURKITREE, CELESTEELA, KARTANA, GUZZLORD, STAKATAKA, BLACEPHALON.
- Only when the host plays Sword: HO-OH, LATIOS, GROUDON, DIALGA, TORNADUS, RESHIRAM, XERNEAS, SOLGALEO. Only Shield: LUGIA, LATIAS, KYOGRE, PALKIA, THUNDURUS, ZEKROM, YVELTAL, LUNALA.

**Us.** The table and the 47 above are the source's. By the plan each legendary has one home, so in our game:

| In the source | In ours |
|---|---|
| REGIROCK, REGICE, REGISTEEL in their temples | Fought, then stone again. Prize: HARD STONE, NEVER-MELT ICE, METAL COAT and a TECHNICAL RECORD each. The three beaten open the SPLIT-DECISION RUINS |
| REGIGIGAS under GIANT'S BED | Woken by the pillars once the four temples are done; a giant battle; it sinks back. Prize: ABILITY PATCH |
| COBALION, TERRAKION, VIRIZION by footprints; KELDEO by curry | SONIA wants to know what makes the prints. You catch up with each, it tests you and runs on; KELDEO comes to the pot, fights once, eats and leaves. Prize: SONIA's, a MASTER BALL at the end |
| the 47 behind the last door | The same fights, one of each, for DYNITE ORE and a mark in the lair's book. Not kept. The beasts and NECROZMA are the climax of clue 4 in the same way |
| COSMOG from the old woman of FREEZINGTON | Her small friend is one of the village's fakemon |
| POIPOLE after five beasts | A BEAST BALL and a strong fakemon that came through the hole |
| TYPE: NULL in the BATTLE TOWER | A strong fakemon as the tower's own gift |

None of it depends on what the player has caught or where they have been. The gifts are suggestions.
**Galar's own legends:** here ETERNATUS, ZACIAN, ZAMAZENTA, KUBFU, URSHIFU, ZARUDE, REGIELEKI, REGIDRAGO, GLASTRIER, SPECTRIER, CALYREX and the three Galarian birds. ZARUDE's place is the FOREST OF FOCUS (ours). The others the MAX LAIR holds have homes in other regions; the lair is nobody's home.

## Starters and professors
- **LEON** gives them, not a professor: GROOKEY, SCORBUNNY, SOBBLE, Lv5, POSTWICK. For us MAGNOLIA hands over the welcome starter, SONIA beside her, in the laboratory in WEDGEHURST.
- **MAGNOLIA:** old, strict, knows Dynamax; house by the lake on ROUTE 2. **SONIA:** her granddaughter, red hair in a side tail, heart-shaped glasses, YAMPER at her feet; professor from scene 24; laboratory in WEDGEHURST. HOP her assistant at the end.
- Final moves for starters: a tutor in WYNDON's park. DRACO METEOR: a man in CIRCHESTER.

## Gifts
The starter; TOXEL egg at the ROUTE 5 nursery; fossils joined by CARA LISS on ROUTE 6 (DRACOZOLT, ARCTOZOLT, DRACOVISH, ARCTOVISH, Lv10; see ROUTE 6); PIKACHU and EEVEE at the MEETUP SPOT for owners of older games (us: a free gift or nothing); CHARMANDER in LEON's room after the League; BULBASAUR or SQUIRTLE Lv5, KUBFU Lv10,
PORYGON Lv25 at the dojo; Alolan POKéMON from the DIGLETT TRAINER (MEOWTH, VULPIX, SANDSHREW and the three starters Lv5, SLOWPOKE Lv10, DIGLETT Lv20, RAICHU, MAROWAK and EXEGGUTOR Lv30); TYPE: NULL, COSMOG, POIPOLE above (ours: other gifts, see "Us").

## Trades inside the game
| Where | Give | Get |
|---|---|---|
| MOTOSTOKE, CENTER | BUNNELBY | SKWOVET 10 |
| TURFFIELD, stadium | MEOWTH (Galarian) | MEOWTH (Kantonian) 18 |
| HULBURY, market | MINCCINO | COTTONEE 23 |
| HAMMERLOCKE, by the vault court | TOXEL | TOGEPI 25 |
| STOW-ON-SIDE, far-left roof | MARACTUS | HATENNA (Sword) / IMPIDIMP (Shield) 30 |
| BALLONLEA, stadium | YAMASK (Galarian) | YAMASK (Unovan) 35 |
| CIRCHESTER, ice-cream stall | VANILLISH | THROH (Sword) / SAWK (Shield) 37 |
| SPIKEMUTH, end stall | OBSTAGOON | MR. MIME (Kantonian) 40 |
| WYNDON, a house on the E road (which: unsure) | FROSMOTH | DURALUDON 50 |
| ISLE OF ARMOR, REGINA, who moves about near caves | a Galarian form she names | the same POKéMON's other form, 15 (the list is in part 3) |

## Natives with no wild home
Our count over every wild table: each Galar native line stands in the wild somewhere but for the three starters and the four fossils, and some last forms come only by evolving. By the plan's rule each gets a place. All of these are **ours**, and rare; the gifts and the fossil joiner on ROUTE 6 stay as well.

| Native | Its place | Why there |
|---|---|---|
| GROOKEY; THWACKEY; RILLABOOM | DAPPLED GROVE; SLUMBERING WEALD; AXEW'S EYE | trees |
| SCORBUNNY; RABOOT; CINDERACE | ROLLING FIELDS; MOTOSTOKE OUTSKIRTS; HAMMERLOCKE HILLS | open ground, the Fire town |
| SOBBLE; DRIZZILE; INTELEON | SOUTH LAKE MILOCH; NORTH LAKE MILOCH; LAKE OF OUTRAGE | lakes, the stronger the farther north |
| DRACOZOLT; DRACOVISH | DUSTY BOWL; LAKE OF OUTRAGE | old ground; water |
| ARCTOZOLT; ARCTOVISH | SNOWSLIDE SLOPE; FRIGID SEA | snow; ice water |
| FLAPPLE, APPLETUN | STEPPING-STONE SEA | in the source they fall from its berry tree |
| SIRFETCH'D, CURSOLA, ALCREMIE | GIANT'S MIRROR | their earlier forms walk there |
| TOXTRICITY | GIANT'S CAP | TOXEL does |
| MR. RIME | ROUTE 10 | MR. MIME does |
| RUNERIGUS | DUSTY BOWL | by the arch that makes one |

URSHIFU comes from KUBFU at the two towers, one for each style.


# Part 9: what makes Galar itself
- **Sport.** Crowds, numbers on shirts, sponsors, ROSE's posters, LEAGUE CARDS to swap, a mascot (BALL GUY) handing out balls. A stadium in every gym town, never a small hall.
- **Dynamax** in stadiums, dens and at the end. For us: a battle that is bigger, not a new system, unless the owner wants one.
- **Camping and curry.** A tent and a pot anywhere outside. Berries and an ingredient make one of about 150 curries. KELDEO, KUBFU's friendship and the HONEY upgrades lean on it.
- **The Wild Area:** open ground, one weather for each zone each day, strong ones you should not touch yet, WATTS from glowing dens spent with traders in ball-shaped helmets.
- **The ROTOM BIKE:** given on ROUTE 5, sails after ROUTE 9, a boost bought with WATTS.
- **Trains and the Flying Taxi** (a cab under a CORVIKNIGHT) instead of FLY.
- **Fossils** wrongly joined, halves of four beasts: a joke of the region.
- **WATT and other collectors:** 151 DIGLETT on the Isle, the DIGGING DUO, DIGGING PA and MA, ARMORITE and DYNITE ORE, 50 footprints times three, Max Mushrooms.
- **Clothes:** boutiques in WEDGEHURST, MOTOSTOKE, HAMMERLOCKE, CIRCHESTER and WYNDON; hair salons in the last four.
- **BATTLE CAFES** at MOTOSTOKE, HAMMERLOCKE and WYNDON: a double battle a day for a cake.
- **Gates.** One after every gym and every great fight: the table "Choke points" near the top has them all. By badge in the games: ROUTE 5 (first), HAMMERLOCKE from the Wild Area (three), the rest by story. By bike on water: islands in lakes, ROUTE 9's bay. By level: you cannot catch above your badge's cap (not for us). Nothing is cut, pushed or lit.

## Fire Ash: every Galar map it has
| Our place | Map | Size | Use |
|---|---|---|---|
| WYNDON | 171 | 71x58 | draft; N bank to correct |
| - house, CENTER | 172, 173 | | yes |
| - WYNDON STADIUM | 177, inside 274 | 40x40, 25x35 | yes |
| HAMMERLOCKE | 440 | 104x38 | the best one |
| - house, CENTER | 448, 452 | 70x30 | yes |
| - STADIUM, arena | 457, 980 | 50x30, 20x20 | yes |
| - a Game Corner | | | not in the real town |
| STOW-ON-SIDE | 526 | 55x55 | yes |
| - house, stadium, CENTER | 535, 544 (972), 555 | 40x30, 50x30 | yes |
| BALLONLEA | 586 | 38x40 | yes, add mushrooms |
| - house, stadium, CENTER | 596, 602 (636: 75x20), 599 | 30x25, 50x30 | yes |
| SPIKEMUTH, its CENTER | 977, 978 | 90x30 | yes |
| WEDGEHURST | 985 | 50x45 | yes |
| - house, CENTER, laboratory | 986, 987, 988 | 40x20, -, 20x15 | yes |
| SLUMBERING WEALD | 422 (974) | 50x64 | yes |
| ROUTE 6 | 520 | 73x58 | yes |
| GLIMWOOD TANGLE | 567 | 90x64 | weak |
| ROUTE 7 | 975 | 60x38 | yes |
| ROUTE 9 | 976 | 66x45 | no snow, no bay: not usable |
| TOWER SUMMIT | 508 | 32x20 | a rooftop; close |
| FREEZINGTON, house | 981, 982 | 50x36, 60x30 | good plan |
| CROWN TUNDRA | 983 | 70x50 | one snow field for all of it |
| SPLIT-DECISION RUINS | 989 | 35x25 | right |
| Wild Area | 183, 187, 222, 232, 259, 397 | about 50x58 | names our guess: see part 2 |
| "Safari Zone Galar" | 984 | 51x34 | not a real place |

**No map in Fire Ash, to be built by hand:** POSTWICK, MOTOSTOKE, TURFFIELD, HULBURY, CIRCHESTER; ROUTES 1, 2, 3, 4, 5, 8, 10; GALAR MINE, GALAR MINE NO. 2, MOTOSTOKE OUTSKIRTS, ROUTE 9 TUNNEL, ROUTE 9's bay; MEETUP SPOT, WHITE HILL STATION, ROSE TOWER, the ENERGY PLANT;
about 11 of the 17 Wild Area zones; the whole ISLE OF ARMOR; all of the CROWN TUNDRA but FREEZINGTON, one snow field and the SPLIT-DECISION RUINS.

# Part 10: what we do not know

## Unsure
- Whether these touch: DUSTY BOWL and GIANT'S CAP; WATCHTOWER RUINS and EAST LAKE AXEWELL; EAST LAKE AXEWELL and SOUTH LAKE MILOCH. The one path does not hang on it: the proof takes all three as open.
- Whether the weather-rock man of HAMMERLOCKE gives by the day or by the weather.
- Which house in WYNDON swaps the DURALUDON.
- Items marked "one walkthrough": seen on one page only.
- Where MARNIE and PIERS live in SPIKEMUTH; when OLEANA stands in the OLD CEMETERY.
- Which form (Galarian or not) stands in some DLC tables.
- Which Fire Ash "Wild Area" map is which zone.
- The points of the story listed as remembered at the head of part 6.
- Whether to win against SUICUNE's adventure is needed in the games before the three clues, or only to try it. With us one trip, won or lost, is needed and enough.

## Thin (known gap, worth another look)
- **Sizes and shapes** are our proposals everywhere, drawn from the region map, zone maps and walkthroughs. Squares are not published.
- **Dens:** appendix C has the species by zone, not den by den: which pit holds which is still open.
- **DYNAMAX ADVENTURES:** the ordinary POKéMON on the way (about 226 kinds, Lv65) are counted, not listed.
- **BATTLE TOWER:** the teams of its trainers.
- **What ordinary people say,** and the furniture inside houses: only the ones who give, trade or teach something are noted. Unnamed houses are counted, not described.
- **WATT TRADERS:** exact spots of most, and their daily RECORDS.
- **Curry** recipes and ingredients; clothes and prices; Poke Jobs in full.
- **Colours and ground** of the smaller Isle and Tundra zones are told from short descriptions, not pictures of every corner.
- **Move sets** are given for gyms, League, rivals and bosses here; for route trainers only species and level.

## Checked a second time (2026-12-29)
Against sources the first writer had not used. **Places:** the game's own list of place names holds nothing that is missing here but the stations and locker rooms, now noted in part 5. **Wild tables:** every zone compared, species by species; four had gaps (STONY WILDERNESS, CHALLENGE BEACH, LOOP LAGOON, INSULAR SEA), now filled.
**Standing strong POKéMON:** all 675 compared; 91 were missing (most in BRIDGE FIELD and GIANT'S BED) and some 30 levels differed, so appendix B now gives the game's own.

| Fact | Was | Now |
|---|---|---|
| The giant of STOW-ON-SIDE in Shield | unsure | DUSKNOIR |
| SOLGALEO and LUNALA in the DYNAMAX ADVENTURES | unsure | Sword; Shield |
| When ROUTE 9 TUNNEL opens | unsure | once PIERS is beaten |
| NESSA's DREDNAW, first battle | unsure | ordinary Dynamax |
| Joins written on one side only | nine | written on both sides |
| Places against another list (92 names) | - | none missing |
| Places with wild POKéMON and no fakemon | all | none (the ENERGY PLANT and TOWER SUMMIT have only their legends) |
| Starters Lv5 at POSTWICK; CHARMANDER Lv5 | same | right |
| TYPE: NULL Lv50 in the BATTLE TOWER | same | right |
| TOXEL egg on ROUTE 5; fossils Lv10 on ROUTE 6 | same | right |
| PIKACHU and EEVEE Lv10 at the MEETUP SPOT | same | right |
| KUBFU Lv10, PORYGON Lv25 at the dojo | same | right |
| COSMOG Lv5 FREEZINGTON, POIPOLE Lv20 MAX LAIR | same | right |
| GLASTRIER or SPECTRIER Lv75, CALYREX Lv80 | same | right |
| ETERNATUS Lv60 at TOWER SUMMIT | same | right |
| ZACIAN and ZAMAZENTA Lv70 | stadium roof | TOWER SUMMIT |
| REGIGIGAS Lv100 | one source | confirmed |
| Five titans, three swords Lv70, KELDEO Lv65 | same | right, places too |
| Where the three birds roam | roughly | zone by zone |
| SPIRITOMB's count | 32 or 40 | 32 |
| Unovan YAMASK from the trade | Lv36 | **Lv35** |
| The other eight town trades and their levels | same | right |
| MILO's, NESSA's and KABU's teams and TMs | same | right |
| OPAL's and RAIHAN's teams and TMs, BALLONLEA's quiz | same | right; the stat gains added |
| Points in MOTOSTOKE's gym for a catch | 2 or 3 | 2 |
| MILO's mission | three pens | four stretches |
| ROUTE 5 shut until the first badge | unsure | confirmed |
| TM95 Air Slash | two places | AXEW'S EYE only |
| The woman's TM in BALLONLEA | TM77 | TM77 in Sword, TM42 in Shield |
| FRANK's letter | recalled | the writer is a ghost, PAULA |
| WATCHTOWER RUINS touch EAST LAKE AXEWELL, and EAST LAKE touches SOUTH LAKE MILOCH | yes | no sign of it in the game's data: unsure |
| DUSTY BOWL touches HAMMERLOCKE HILLS | no | yes |
| TRAINING LOWLANDS touch SOOTHING WETLANDS | yes | no: the FOREST lies between |
| MUSTARD's 18 years, OPAL's 88, PEONY once Champion | recalled | confirmed |
| Trainers' names, teams and levels, POSTWICK to WYNDON | same | right on every page read |

## Pages used
Read on 2026-12-28 and 29. Facts only; no text of theirs is copied.
- **serebii.net, pokearth/galar:** a page for every place named in parts 1 to 4 (87), and wildarea. **serebii.net, swordshield:** gyms, championcup, championcuprematch, galarianstartournament, dynamaxadventures, dailyevent, diggingduo, diggingpadiggingma, diglett, dojoupgrades, footprints, gift, ingametrade, interactable pokemon, increased spawns, legendary, movetutors, isleofarmormovetutors,
restrictedsparring, cram-o-matic, maxsoup, berrytrees, new items, tm, tr, pokejobs, customisation, evolution, transfer only, version differences, characters, hop, bede, marnie, klara and avery, mustard, team yell, macro cosmos, sordward and shielbert, the isle of armor, the crown tundra and its four clue pages.
- **pokemondb.net:** location lists for Galar, evolution and dex pages.
- **gamesradar.com:** the Sword and Shield walkthrough and the Isle's DIGLETT guide. **us.millenium.gg:** walkthrough, 19 parts. **samurai-gamers.com:** walkthrough parts for HAMMERLOCKE, STOW-ON-SIDE, SPIKEMUTH, the Isle.
- **gamewith.net:** Isle and Tundra story, KUBFU, legendaries. **pocketgamer.com, gameranx.com, imore.com:** footprints, titans, DIGLETT, clues.
- The region and Wild Area map pictures, looked at only to place things.
- Fire Ash's own map files, for the table above.
- **The second check, 2026-12-29,** used sources the first one did not: the public data tables of the PKHeX project on GitHub (`kwsch/PKHeX`: place names, wild tables, standing POKéMON, dens, gifts, trades, DYNAMAX ADVENTURES) and PokeAPI's species list; **thonky.com**, its walkthrough page for every town, route, mine and gym of the main land; **serebii.net** swordshield/battletower; **rpgsite.net** on the DYNAMAX ADVENTURES;
en.wikipedia.org on the games' characters. Search summaries only, not the pages: game8, gamewith, gamerguides, dotesports, powerpyx.
- **Refused or not allowed, so not used:** Bulbapedia, StrategyWiki, IGN, Fandom, Game8, Gamer Guides, Serebii's page of dens.

# Appendix A: wild tables, with rates and weather
"Sword:" and "Shield:" mark what only one game has. Where a level under "Roaming strong" differs from appendix B, B is right: it is the game's own.

### AXEW'S EYE
- **Berry tree**
  - Greedent 75, Cherubi 25 [Lv35-40]
- **Fishing**
  - Magikarp 50, Octillery 25, Wishiwashi 20, Gyarados 5 [Lv35-40]
- **Overworld**
  - clear: Bewear 60, Kingler 25, Axew 10, Machoke 5 [Lv36-40]
  - overcast: Bewear 60, Machoke 25, Axew 10, Kingler 5 [Lv36-40]
  - rain: Crawdaunt 60, Bewear 25, Axew 10, Seismitoad 5 [Lv36-40]
  - thunder: Seismitoad 60, Crawdaunt 25, Kingler 10, Bewear 5 [Lv36-40]
  - snow: Snover 60, Vanillish 25, Bewear 10, Delibird 5 [Lv36-40]
  - blizzard: Snover 60, Bronzong 25, Bewear 10, Vanillish 5 [Lv36-40]
  - sun: Sword: Crustle 60, Bewear 25, Mudsdale 10, Vulpix 5 [Lv36-40] / Shield: Crustle 60, Bewear 25, Mudsdale 10, Growlithe 5 [Lv36-40]
  - sand: Mudsdale 60, Bewear 25, Crustle 10, Claydol 5 [Lv36-40]
  - fog: Drifblim 60, Claydol 25, Axew 10, Bewear 5 [Lv36-40]
- **Grass**
  - clear: Unfezant 40, Diggersby 30, Bewear 20, Steenee 10 [Lv35-40]
  - overcast: Roselia 40, Gloom 30, Diggersby 20, Unfezant 10 [Lv35-40]
  - rain: Pelipper 40, Charjabug 30, Diggersby 20, Unfezant 10 [Lv35-40]
  - thunder: Crawdaunt 40, Manectric 30, Diggersby 20, Unfezant 10 [Lv35-40]
  - snow: Snover 40, Vanillish 30, Diggersby 20, Unfezant 10 [Lv35-40]
  - blizzard: Klink 40, Snover 30, Delibird 20, Diggersby 10 [Lv35-40]
  - sun: Sword: Vulpix 40, Unfezant 30, Diggersby 20, Mudsdale 10 [Lv35-40] / Shield: Growlithe 40, Unfezant 30, Diggersby 20, Mudsdale 10 [Lv35-40]
  - sand: Baltoy 40, Crustle 30, Mudsdale 20, Diggersby 10 [Lv35-40]
  - fog: Munna 40, Liepard 30, Diggersby 20, Unfezant 10 [Lv35-40]
- **Roaming strong**
  - clear/overcast/rain/sun/sand/fog: Haxorus, Cramorant [Lv?]
  - thunder: Seismitoad, Cramorant [Lv?]
  - snow/blizzard: Abomasnow, Cramorant [Lv?]

### BALLIMERE LAKE
- **Berry tree**
  - Skwovet 60, Greedent 30, Munchlax 10 [Lv60-65]
- **Fishing**
  - Magikarp 20, Basculin 20, Barboach 20, Gyarados 15, Whiscash 15, Feebas 5, Dratini 5 [Lv60-65]
- **Overworld**
  - clear: Skwovet 20, Boltund 19, Tyrunt 10, Gossifleur 10, Cottonee 10, Corvisquire 10, Shuckle 10, Eevee 5, Indeedee 5, Audino 1 [Lv60-65]
  - overcast: Skwovet 20, Boltund 19, Swablu 15, Linoone 15, Tyrunt 10, Morpeko 10, Noivern 10, Audino 1 [Lv60-65]
  - rain: Skwovet 25, Boltund 24, Araquanid 20, Tyrunt 10, Cottonee 10, Noivern 10, Audino 1 [Lv60-65]
  - thunder: Skwovet 20, Boltund 19, Araquanid 15, Galvantula 15, Tyrunt 10, Electabuzz 10, Morpeko 10, Audino 1 [Lv60-65]
  - snow: Skwovet 25, Boltund 24, Cryogonal 15, Vanillish 15, Tyrunt 10, Corvisquire 10, Audino 1 [Lv60-65]
  - sun: Skwovet 20, Carkol 20, Boltund 19, Tyrunt 10, Magmar 10, Gossifleur 10, Shuckle 10, Audino 1 [Lv60-65]
  - fog: Skwovet 30, Boltund 29, Hattrem 20, Tyrunt 10, Mimikyu 5, Indeedee 5, Audino 1 [Lv60-65]
- **Grass**
  - clear: Mime Jr. 19, Skwovet 19, Yamper 19, Gossifleur 19, Cottonee 19, Munchlax 5 [Lv60-65]
  - overcast: Skwovet 32, Yamper 32, Mime Jr. 31, Munchlax 5 [Lv60-65]
  - rain: Mime Jr. 19, Skwovet 19, Yamper 19, Dewpider 19, Cottonee 19, Munchlax 5 [Lv60-65]
  - thunder: Mime Jr. 19, Skwovet 19, Yamper 19, Dewpider 19, Elekid 19, Munchlax 5 [Lv60-65]
  - snow: Skwovet 24, Yamper 24, Vanillite 24, Mime Jr. 23, Munchlax 5 [Lv60-65]
  - sun: Mime Jr. 19, Skwovet 19, Yamper 19, Gossifleur 19, Magby 19, Munchlax 5 [Lv60-65]
  - fog: Skwovet 24, Yamper 24, Hatenna 24, Mime Jr. 23, Munchlax 5 [Lv60-65]
- **Roaming strong**
  - clear: Corviknight (Lv68), Whimsicott (Lv65), Tyrunt (Lv63), Shuckle (Lv65), Boltund (Lv67), Greedent (Lv68), Tyrantrum (Lv69), Indeedee (Lv65)
  - overcast: Obstagoon (Lv68), Altaria (Lv65), Tyrunt (Lv63), Greedent (Lv68), Morpeko (Lv65), Noivern (Lv67), Tyrantrum (Lv69), Aron (Lv63)
  - rain: Noivern (Lv67), Whimsicott (Lv65), Tyrunt (Lv63), Greedent (Lv68), Boltund (Lv67), Araquanid (Lv67), Dragonite (Lv70), Tyrantrum (Lv69)
  - thunder: Electivire (Lv68), Boltund (Lv67), Tyrunt (Lv63), Greedent (Lv68), Galvantula (Lv67), Electabuzz (Lv65), Dragonite (Lv70), Tyrantrum (Lv69)
  - snow: Corviknight (Lv68), Cryogonal (Lv65), Tyrunt (Lv63), Greedent (Lv68), Vanilluxe (Lv67), Boltund (Lv67), Tyrantrum (Lv69), Coalossal (Lv68)
  - sun: Magmortar (Lv68), Eldegoss (Lv65), Tyrunt (Lv63), Shuckle (Lv65), Magmar (Lv65), Coalossal (Lv68), Tyrantrum (Lv69), Greedent (Lv68)
  - fog: Sword: Hatterene (Lv67), Mimikyu (Lv65), Tyrunt (Lv63), Indeedee (Lv65), Greedent (Lv68), Boltund (Lv67), Tyrantrum (Lv69), Coalossal (Lv68) / Shield: Hatterene (Lv67), Mimikyu (Lv65), Tyrunt (Lv63), Indeedee (Lv65), Greedent (Lv68), Boltund (Lv67), Tyrantrum (Lv69)
- **Water**
  - clear/overcast/rain/thunder/sun/fog: Barboach 27, Magikarp 27, Basculin 26, Anorith 10, Dratini 5, Relicanth 5 [Lv60-65]
  - snow: Basculin 20, Barboach 20, Magikarp 20, Vanillish 20, Anorith 10, Dratini 5, Relicanth 5 [Lv60-65]
- **In the Water - Wandering**
  - clear/overcast/snow/sun: Anorith (Lv63), Relicanth (Lv65)
  - rain: Relicanth (Lv65), Dratini (Lv63), Anorith (Lv63)
  - thunder: Relicanth (Lv65), Anorith (Lv63), Dragonair (Lv65)
  - fog: Anorith (Lv63), Dratini (Lv63), Dragonair (Lv65)

### BRAWLERS' CAVE
- **Water**
  - Poliwag 50, Barboach 50 [Lv40-45]
- **Overworld**
  - clear/overcast/rain/thunder/sun: Whismur 56, Woobat 16, Poliwag 16, Azurill 5, Lickitung 5, Chansey 2 [Lv13-18]
  - sand: Whismur 56, Woobat 16, Psyduck 16, Azurill 5, Lickitung 5, Chansey 2 [Lv13-18]
  - fog: Whismur 56, Woobat 16, Psyduck 16, Azurill 5, Lickitung 5, Blissey 2 [Lv13-18]
- **Roaming strong**
  - clear/overcast/rain/thunder/sun/sand/fog: Poliwrath (Lv36), Loudred (Lv26), Swoobat (Lv26), Druddigon (Lv36), Golduck (Lv26), Gigalith (Lv42)
- **In the Water - Wandering**
  - clear/overcast/rain/thunder/sun/sand/fog: Whiscash [Lv42]

### BRIDGE FIELD
- **Berry tree**
  - Greedent 75, Cherubi 25 [Lv26-28]
- **Fishing**
  - Drednaw 30, Lanturn 25, Qwilfish 10, Gyarados 5, Magikarp 30 [Lv26-28]
- **Overworld**
  - clear: Cutiefly 30, Zigzagoon 34, Wobbuffet 10, Toxel 5, Noibat 10, Elgyem 10, Cufant 1 [Lv27-29]
  - overcast: Sword: Zigzagoon 35, Cutiefly 25, Scraggy 10, Sawk 5, Noibat 10, Elgyem 10, Cufant 5 [Lv27-29] / Shield: Zigzagoon 35, Cutiefly 25, Croagunk 10, Throh 5, Noibat 10, Elgyem 10, Cufant 5 [Lv27-29]
  - rain: Zigzagoon 33, Stufful 30, Toxel 15, Cramorant 2, Noibat 10, Bronzor 10 [Lv27-29]
  - thunder: Stufful 35, Zigzagoon 30, Frillish 10, Toxel 5, Noibat 10, Bronzor 10 [Lv27-29]
  - snow: Cubchoo 40, Zigzagoon 35, Sneasel 10, Stufful 5, Noibat 10 [Lv27-29]
  - blizzard: Sneasel 40, Cubchoo 35, Zigzagoon 10, Cufant 10, Noibat 5 [Lv27-29]
  - sun: Maractus 35, Cutiefly 20, Wobbuffet 15, Zigzagoon 5, Noibat 10, Baltoy 10, Cufant 5 [Lv27-29]
  - sand: Sword: Bonsly 40, Zigzagoon 25, Stufful 10, Scraggy 5, Noibat 10, Baltoy 10 [Lv27-29] / Shield: Bonsly 40, Zigzagoon 25, Stufful 10, Croagunk 5, Noibat 10, Baltoy 10 [Lv27-29]
  - fog: Cutiefly 30, Munna 25, Zigzagoon 10, Stufful 5, Noibat 10, Elgyem 20 [Lv27-29]
- **Grass**
  - clear: Thievul 28, Wobbuffet 25, Inkay 20, Liepard 10, Palpitoad 10, Ferroseed 5, Togepi 2 [Lv26-28]
  - overcast: Karrablast 30, Thievul 23, Diggersby 20, Shelmet 10, Palpitoad 10, Ferroseed 5, Togepi 2 [Lv26-28]
  - rain: Binacle 30, Shellos 25, Inkay 10, Wimpod 10, Palpitoad 20, Ferroseed 5 [Lv26-28]
  - thunder: Noibat 20, Binacle 25, Shellos 20, Inkay 10, Palpitoad 20, Ferroseed 5 [Lv26-28]
  - snow: Sword: Sneasel 30, Thievul 25, Vanillite 20, Inkay 10, Palpitoad 10, Ferroseed 5 [Lv26-28] / Shield: Sneasel 30, Thievul 25, Cubchoo 20, Inkay 10, Palpitoad 10, Ferroseed 5 [Lv26-28]
  - blizzard: Sword: Sneasel 30, Cubchoo 25, Inkay 20, Mawile 10, Palpitoad 10, Ferroseed 5 [Lv26-28] / Shield: Sneasel 30, Cubchoo 25, Inkay 20, Vanillite 10, Palpitoad 10, Ferroseed 5 [Lv26-28]
  - sun: Inkay 30, Litwick 25, Thievul 20, Carkol 10, Palpitoad 10, Ferroseed 5 [Lv26-28]
  - sand: Sword: Rhyhorn 30, Rufflet 25, Sudowoodo 20, Inkay 10, Palpitoad 10, Ferroseed 5 [Lv26-28] / Shield: Rhyhorn 30, Vullaby 25, Sudowoodo 20, Inkay 10, Palpitoad 10, Ferroseed 5 [Lv26-28]
  - fog: Milcery 30, Litwick 25, Elgyem 20, Thievul 5, Palpitoad 10, Ferroseed 5, Togepi 5 [Lv26-28]
- **Roaming strong**
  - clear: Garbodor (Lv40), Ribombee (Lv40), Golisopod (Lv50), Linoone (Lv40), Bewear (Lv42), Seismitoad (Lv46), Ferrothorn (Lv40), Greedent (Lv42)
  - overcast: Garbodor (Lv40), Ribombee (Lv40), Drapion (Lv50), Linoone (Lv40), Pangoro (Lv42), Seismitoad (Lv46), Ferrothorn (Lv40), Greedent (Lv42)
  - rain: Garbodor (Lv40), Linoone (Lv40), Golisopod (Lv50), Bewear (Lv42), Seismitoad (Lv46), Ferrothorn (Lv40), Greedent (Lv42)
  - thunder: Garbodor (Lv40), Bewear (Lv40), Golisopod (Lv50), Linoone (Lv40), Seismitoad (Lv46), Ferrothorn (Lv40), Greedent (Lv42), Bronzong (Lv42)
  - snow/blizzard: Garbodor (Lv40), Linoone (Lv40), Vanilluxe (Lv50), Bewear (Lv42), Ferrothorn (Lv40), Greedent (Lv42), Beheeyem (Lv42)
  - sun: Garbodor (Lv40), Ribombee (Lv40), Rhydon (Lv50), Linoone (Lv40), Pangoro (Lv42), Bewear (Lv46), Ferrothorn (Lv40), Greedent (Lv42)
  - sand: Garbodor (Lv40), Linoone (Lv40), Bewear (Lv50), Rhydon (Lv46), Ferrothorn (Lv40), Greedent (Lv42), Claydol (Lv42)
  - fog: Garbodor (Lv40), Ribombee (Lv40), Mimikyu (Lv50), Linoone (Lv40), Bewear (Lv42), Seismitoad (Lv46), Ferrothorn (Lv40), Greedent (Lv42)
- **Water**
  - clear: Goldeen 55, Qwilfish 30, Inkay 15 [Lv40-43]
  - overcast/fog: Goldeen 40, Qwilfish 45, Inkay 15 [Lv40-43]
  - rain: Goldeen 45, Qwilfish 40, Inkay 15 [Lv40-43]
  - thunder: Qwilfish 55, Goldeen 30, Inkay 15 [Lv40-43]
  - snow: Vanillite 50, Goldeen 20, Qwilfish 15, Inkay 15 [Lv40-43]
  - blizzard: Vanillite 55, Qwilfish 20, Goldeen 10, Inkay 15 [Lv40-43]
  - sun: Qwilfish 60, Goldeen 25, Inkay 15 [Lv40-43]
  - sand: Qwilfish 50, Goldeen 35, Inkay 15 [Lv40-43]
- **In the Water - Wandering**
  - clear/overcast/sand: Seaking (Lv46), Gyarados (Lv56)
  - rain/fog: Jellicent (Lv46), Gyarados (Lv56)
  - thunder: Lanturn (Lv46), Gyarados (Lv56)
  - snow/blizzard: Vanilluxe (Lv46), Gyarados (Lv56)
  - sun: Pelipper (Lv46), Gyarados (Lv56)
- **Sky**
  - clear: Noibat 60, Woobat 35, Tranquill 5 [Lv27-29]
  - overcast: Noibat 50, Woobat 35, Tranquill 15 [Lv27-29]
  - rain: Noibat 45, Tranquill 35, Woobat 20 [Lv27-29]
  - thunder: Noibat 70, Woobat 25, Tranquill 5 [Lv27-29]
  - snow: Vanillite 50, Woobat 30, Tranquill 15, Noibat 5 [Lv27-29]
  - blizzard: Vanillite 50, Tranquill 35, Noibat 10, Woobat 5 [Lv27-29]
  - sun: Tranquill 50, Noibat 35, Woobat 15 [Lv27-29]
  - sand: Tranquill 55, Woobat 35, Noibat 10 [Lv27-29]
  - fog: Woobat 65, Noibat 25, Tranquill 10 [Lv27-29]

### CHALLENGE BEACH
- **Water, more** (the game's data; rates and weather unsure)
  - Corphish, Arrokuda, Drifloon [Lv40-45]
- **Berry tree**
  - Skwovet 70, Applin 30 [Lv13-18]
- **Fishing**
  - Magikarp 50, Wishiwashi 40, Dhelmise 10 [Lv13-18]
- **From underground**
  - Staryu 100 [Lv10-15]
- **Overworld**
  - clear/sand: Magnemite 56, Psyduck 32, Dedenne 5, Morpeko 5, Chansey 2 [Lv10-15]
  - overcast: Magnemite 36, Psyduck 32, Inkay 20, Dedenne 5, Morpeko 5, Chansey 2 [Lv10-15]
  - rain/thunder: Magnemite 36, Psyduck 32, Shinx 20, Dedenne 5, Morpeko 5, Chansey 2 [Lv10-15]
  - sun: Magnemite 36, Psyduck 32, Fomantis 20, Dedenne 5, Morpeko 5, Chansey 2 [Lv10-15]
  - fog: Magnemite 56, Psyduck 32, Dedenne 5, Morpeko 5, Blissey 2 [Lv10-15]
- **Grass**
  - clear/sand/fog: Blipbug 30, Buneary 30, Jigglypuff 30, Happiny 10 [Lv13-18]
  - overcast: Blipbug 30, Buneary 30, Jigglypuff 15, Inkay 15, Happiny 10 [Lv13-18]
  - rain/thunder: Blipbug 30, Buneary 30, Jigglypuff 15, Shinx 15, Happiny 10 [Lv13-18]
  - sun: Blipbug 30, Buneary 30, Jigglypuff 15, Fomantis 15, Happiny 10 [Lv13-18]
- **Roaming strong**
  - clear: Lopunny (Lv27), Comfey (Lv25), Pelipper (Lv26), Drednaw (Lv26), Morpeko (Lv25), Dedenne (Lv25), Marill (Lv15), Cramorant (Lv24)
  - overcast: Drapion (Lv27), Malamar (Lv29), Morpeko (Lv25), Pelipper (Lv26), Drednaw (Lv26), Crawdaunt (Lv27), Drifblim (Lv26), Swoobat (Lv27)
  - rain: Malamar (Lv29), Crawdaunt (Lv27), Morpeko (Lv25), Pelipper (Lv26), Golisopod (Lv36), Cramorant (Lv24), Dedenne (Lv25), Drapion (Lv27)
  - thunder: Magneton (Lv26), Raichu (Lv29), Pelipper (Lv26), Drednaw (Lv26), Golduck (Lv27), Luxray (Lv36), Magnezone (Lv36), Dedenne (Lv25)
  - sun: Lilligant (Lv26), Lurantis (Lv27), Comfey (Lv25), Fletchinder (Lv26), Drednaw (Lv26), Golduck (Lv27), Volcarona (Lv42), Cramorant (Lv24)
  - sand: Lopunny (Lv27), Pelipper (Lv26), Drednaw (Lv26), Cramorant (Lv24), Dedenne (Lv25), Marill (Lv15), Kingler (Lv26), Starmie (Lv26)
  - fog: Wigglytuff (Lv29), Comfey (Lv25), Lopunny (Lv27), Drifblim (Lv26), Azumarill (Lv27), Cramorant (Lv24), Starmie (Lv26), Toxapex (Lv26)
- **Water**
  - clear/sun/sand: Tentacool 50, Wingull 50 [Lv40-45]
  - overcast: Wingull 45, Tentacool 40, Tentacruel 15 [Lv40-45]
  - rain/thunder: Wingull 50, Tentacool 35, Pelipper 15 [Lv40-45]
  - fog: Sword: - / Shield: Cloyster, Lanturn, Jellicent, Barraskewda [Lv42]
- **In the Water - Wandering**
  - clear/sun/sand: Tentacruel (Lv42), Gyarados (Lv50), Octillery (Lv45), Barraskewda (Lv42)
  - overcast: Tentacruel, Crawdaunt, Jellicent [Lv42]
  - rain: Tentacruel (Lv42), Cloyster (Lv42), Gyarados (Lv50), Jellicent (Lv42), Barraskewda (Lv42)
  - thunder: Lanturn, Barraskewda [Lv42]

### CHALLENGE ROAD
- **Overworld**
  - clear: Roggenrola 56, Mienfoo 16, Salandit 16, Skarmory 5, Rockruff 5, Chansey 2 [Lv16-21]
  - overcast: Sword: Roggenrola 36, Mienfoo 16, Salandit 16, Pawniard 10, Jangmo-o 10, Skarmory 5, Rockruff 5, Chansey 2 [Lv16-21] / Shield: Roggenrola 36, Pawniard 20, Mienfoo 16, Salandit 16, Skarmory 5, Rockruff 5, Chansey 2 [Lv10-15]
  - rain/thunder: Roggenrola 36, Shinx 20, Mienfoo 16, Salandit 16, Skarmory 5, Rockruff 5, Chansey 2 [Lv16-21]
  - sun: Roggenrola 36, Fletchling 20, Mienfoo 16, Salandit 16, Skarmory 5, Rockruff 5, Chansey 2 [Lv16-21]
  - sand: Sword: Roggenrola 36, Mienfoo 16, Salandit 16, Silicobra 10, Scraggy 10, Skarmory 5, Rockruff 5, Chansey 2 [Lv16-21] / Shield: Roggenrola 36, Silicobra 20, Mienfoo 16, Salandit 16, Skarmory 5, Rockruff 6 [Lv10-15]
  - fog: Roggenrola 56, Mienfoo 16, Salandit 16, Skarmory 5, Rockruff 5, Blissey 2 [Lv16-21]
- **Grass**
  - clear/fog: Blipbug 30, Roggenrola 30, Mienfoo 30, Happiny 10 [Lv19-24]
  - overcast: Blipbug 30, Roggenrola 30, Mienfoo 15, Pawniard 15, Happiny 10 [Lv19-24]
  - rain/thunder: Blipbug 30, Roggenrola 30, Mienfoo 15, Shinx 15, Happiny 10 [Lv19-24]
  - sun: Blipbug 30, Roggenrola 30, Mienfoo 15, Fletchling 15, Happiny 10 [Lv19-24]
  - sand: Blipbug 30, Roggenrola 30, Mienfoo 15, Silicobra 15, Happiny 10 [Lv19-24]
- **Roaming strong**
  - clear: Mienshao (Lv28), Lycanroc (Lv32), Rockruff (Lv22), Skarmory (Lv26)
  - overcast: Sword: Bisharp (Lv36), Lycanroc (Lv32), Rockruff (Lv22), Braviary (Lv26) / Shield: Bisharp (Lv36), Lycanroc (Lv32), Rockruff (Lv22), Mandibuzz (Lv26)
  - rain: Sword: Scrafty, Skarmory [Lv26] / Shield: Toxicroak, Skarmory [Lv26]
  - thunder: Sword: Scrafty, Magneton [Lv26] / Shield: Toxicroak, Magneton [Lv26]
  - sun: Sword: Salazzle (Lv28), Pinsir (Lv26), Jangmo-o (Lv22), Skarmory (Lv26) / Shield: Salazzle (Lv28), Heracross (Lv26), Rockruff (Lv22), Skarmory (Lv26)
  - sand: Sword: Crustle (Lv26), Scizor (Lv40), Jangmo-o (Lv22), Skarmory (Lv26) / Shield: Crustle (Lv26), Scizor (Lv40), Skarmory (Lv26)
  - fog: Sword: Gallade (Lv32), Jangmo-o (Lv22), Drifblim (Lv26) / Shield: Gallade (Lv32), Rockruff (Lv22), Drifblim (Lv26)

### COURAGEOUS CAVERN
- **Fishing**
  - Magikarp 50, Shellder 40, Cloyster 10 [Lv16-21]
- **Water**
  - Tentacool 60, Clobbopus 40 [Lv40-45]
- **From underground**
  - Chewtle 100 [Lv13-16]
- **Overworld**
  - clear/rain/thunder/sun/sand: Chewtle 56, Woobat 16, Wimpod 16, Pincurchin 5, Dwebble 5, Chansey 2 [Lv13-18]
  - overcast: Chewtle 56, Pincurchin 5, Dwebble 5, Chansey 2 [Lv13-18]
  - fog: Chewtle 56, Woobat 16, Wimpod 16, Pincurchin 5, Dwebble 5, Blissey 2 [Lv13-18]
- **Roaming strong**
  - clear/overcast/rain/thunder/sun/sand/fog: Crustle (Lv28), Druddigon (Lv42), Golisopod (Lv32), Swoobat (Lv28), Drednaw (Lv28)
- **In the Water - Wandering**
  - clear/overcast/rain/thunder/sun/sand/fog: Tentacruel, Whiscash [Lv42]

### CROWN SHRINE
- **Interactable Pokémon**
  - Sword: - / Shield: Calyrex 7.41 [Lv?]

### DAPPLED GROVE
- **Berry tree**
  - Sword: Skwovet 70 [Lv11-15] / Shield: Skwovet 70, Cherubi 30 [Lv11-15]
- **Overworld**
  - clear: Sword: Oddish 60, Hoothoot 25, Bunnelby 10, Nuzleaf 5 [Lv13-15] / Shield: Oddish 60, Hoothoot 25, Bunnelby 10, Lombre 5 [Lv13-15]
  - overcast: Sword: Oddish 60, Hoothoot 28, Nuzleaf 10, Tyrogue 2 [Lv13-15] / Shield: Oddish 60, Hoothoot 28, Lombre 10, Tyrogue 2 [Lv13-15]
  - rain: Sword: Tympole 60, Oddish 25, Bunnelby 10, Nuzleaf 5 [Lv13-15] / Shield: Tympole 60, Oddish 25, Bunnelby 10, Lombre 5 [Lv13-15]
  - thunder: Sword: Tympole 60, Electrike 25, Oddish 10, Nuzleaf 5 [Lv13-15] / Shield: Tympole 60, Electrike 25, Oddish 10, Lombre 5 [Lv13-15]
  - snow: Sword: Delibird 60, Bunnelby 25, Hoothoot 10, Nuzleaf 5 [Lv13-15] / Shield: Delibird 60, Bunnelby 25, Hoothoot 10, Lombre 5 [Lv13-15]
  - blizzard: Sword: Delibird 60, Vanillite 25, Bunnelby 10, Nuzleaf 5 [Lv13-15] / Shield: Delibird 60, Vanillite 25, Bunnelby 10, Lombre 5 [Lv13-15]
  - sun: Sword: Baltoy 60, Bunnelby 28, Nuzleaf 10, Vulpix 2 [Lv13-15] / Shield: Baltoy 60, Bunnelby 28, Lombre 10, Growlithe 2 [Lv13-15]
  - sand: Sword: Baltoy 60, Bunnelby 25, Hoothoot 10, Nuzleaf 5 [Lv13-15] / Shield: Baltoy 60, Bunnelby 25, Hoothoot 10, Lombre 5 [Lv13-15]
  - fog: Sword: Purrloin 60, Ralts 25, Hoothoot 10, Nuzleaf 5 [Lv13-15] / Shield: Purrloin 60, Ralts 25, Hoothoot 10, Lombre 5 [Lv13-15]
- **Grass**
  - clear: Sword: Seedot 40, Budew 35, Bunnelby 20, Bounsweet 5 [Lv11-15] / Shield: Lotad 40, Budew 35, Bunnelby 20, Bounsweet 5 [Lv11-15]
  - overcast: Sword: Stufful 40, Stunky 35, Seedot 20, Budew 5 [Lv11-15] / Shield: Stufful 40, Stunky 35, Lotad 20, Budew 5 [Lv11-15]
  - rain: Sword: Tympole 40, Grubbin 35, Seedot 20, Budew 5 [Lv11-15] / Shield: Tympole 40, Grubbin 35, Lotad 20, Budew 5 [Lv11-15]
  - thunder: Sword: Joltik 40, Grubbin 35, Seedot 20, Budew 5 [Lv11-15] / Shield: Joltik 40, Grubbin 35, Lotad 20, Budew 5 [Lv11-15]
  - snow: Snover 40, Vanillite 35, Snorunt 20, Bunnelby 5 [Lv11-15]
  - blizzard: Snorunt 40, Vanillite 35, Klink 20, Bunnelby 5 [Lv11-15]
  - sun: Sword: Vulpix 40, Mudbray 35, Bunnelby 20, Budew 5 [Lv11-15] / Shield: Growlithe 40, Mudbray 35, Bunnelby 20, Budew 5 [Lv11-15]
  - sand: Baltoy 40, Golett 35, Bunnelby 20, Bounsweet 5 [Lv11-15]
  - fog: Sword: Ralts 40, Seedot 35, Purrloin 20, Budew 5 [Lv11-15] / Shield: Ralts 40, Lotad 35, Purrloin 20, Budew 5 [Lv11-15]
- **Roaming strong**
  - clear/overcast/fog: Sword: Vileplume (Lv36), Bewear (Lv34), Shiftry (Lv34) / Shield: Vileplume (Lv36), Bewear (Lv34), Ludicolo (Lv34)
  - rain/thunder: Sword: Seismitoad (Lv36), Bewear (Lv34), Shiftry (Lv34) / Shield: Seismitoad (Lv36), Bewear (Lv34), Ludicolo (Lv34)
  - snow/blizzard: Vanillish (Lv36), Bewear (Lv34), Pangoro (Lv34)
  - sun/sand: Claydol (Lv36), Bewear (Lv34), Pangoro (Lv34)

### DUSTY BOWL
- **Fishing**
  - Barraskewda 50, Lanturn 35, Qwilfish 10, Gyarados 5 [Lv40-45]
- **Overworld**
  - clear: Sword: Nickit 50, Koffing 35, Scraggy 15 [Lv42-47] / Shield: Nickit 50, Koffing 35, Croagunk 15 [Lv42-47]
  - overcast: Sword: Scraggy 60, Nickit 35, Hitmonlee 5 [Lv42-47] / Shield: Croagunk 60, Nickit 35, Hitmonchan 5 [Lv42-47]
  - rain: Electrike 50, Palpitoad 35, Nickit 10, Koffing 5 [Lv42-47]
  - thunder: Electrike 50, Nickit 35, Palpitoad 15 [Lv42-47]
  - snow: Cubchoo 50, Sneasel 35, Vanillish 10, Delibird 5 [Lv42-47]
  - blizzard: Sword: Snover 50, Mawile 35, Cubchoo 15 [Lv42-47] / Shield: Snover 50, Swinub 35, Cubchoo 15 [Lv42-47]
  - sun: Sword: Hippopotas 55, Growlithe 30, Drilbur 10, Nickit 5 [Lv42-47] / Shield: Hippopotas 55, Vulpix 30, Drilbur 10, Nickit 5 [Lv42-47]
  - sand: Hippopotas 60, Drilbur 35, Shuckle 5 [Lv42-47]
  - fog: Sword: Wobbuffet 55, Duskull 35, Gothorita 10 [Lv42-47] / Shield: Wobbuffet 55, Sableye 35, Duosion 10 [Lv42-47]
- **Grass**
  - clear: Eldegoss 40, Dubwool 30, Hattrem 20, Applin 10 [Lv40-45]
  - overcast: Skuntank 40, Eldegoss 30, Hattrem 20, Roselia 10 [Lv40-45]
  - rain: Pelipper 40, Barbaracle 30, Eldegoss 20, Hattrem 10 [Lv40-45]
  - thunder: Drednaw 40, Boltund 30, Charjabug 20, Eldegoss 10 [Lv40-45]
  - snow: Piloswine 40, Abomasnow 30, Corviknight 20, Gurdurr 10 [Lv40-45]
  - blizzard: Bronzong 40, Klang 30, Hattrem 20, Ferrothorn 10 [Lv40-45]
  - sun: Rhydon 58, Stunfisk 30, Coalossal 2, Mudsdale 10 [Lv40-45]
  - sand: Dugtrio 40, Sudowoodo 30, Eldegoss 20, Hattrem 10 [Lv40-45]
  - fog: Meowstic 45, Hattrem 30, Eldegoss 20, Gardevoir 5 [Lv40-45]
- **Roaming strong**
  - clear: Sword: Sudowoodo (Lv41), Bronzong (Lv41), Kommo-o (Lv60), Shuckle (Lv34), Flygon (Lv51), Mudsdale (Lv41), Gigalith (Lv51), Sandaconda (Lv65) / Shield: Sudowoodo (Lv41), Bronzong (Lv41), Tyranitar (Lv60), Shuckle (Lv34), Flygon (Lv51), Mudsdale (Lv41), Gigalith (Lv51), Sandaconda (Lv65)
  - overcast: Sudowoodo (Lv41), Claydol (Lv41), Barbaracle (Lv60), Shuckle (Lv34), Sigilyph (Lv51), Skuntank (Lv41), Golurk (Lv51), Sandaconda (Lv65)
  - rain/thunder: Rhydon (Lv41), Bronzong (Lv41), Barbaracle (Lv60), Shuckle (Lv34), Sigilyph (Lv51), Seismitoad (Lv41), Golurk (Lv51), Sandaconda (Lv65)
  - snow: Sword: Rhydon (Lv41), Bronzong (Lv41), Kommo-o (Lv60), Shuckle (Lv34), Sigilyph (Lv51), Piloswine (Lv41), Golurk (Lv51), Sandaconda (Lv65) / Shield: Rhydon (Lv41), Bronzong (Lv41), Tyranitar (Lv60), Shuckle (Lv34), Sigilyph (Lv51), Piloswine (Lv41), Golurk (Lv51), Sandaconda (Lv65)
  - blizzard: Sword: Sudowoodo (Lv41), Bronzong (Lv41), Kommo-o (Lv60), Shuckle (Lv34), Sigilyph (Lv51), Piloswine (Lv41), Golurk (Lv51), Sandaconda (Lv65) / Shield: Sudowoodo (Lv41), Bronzong (Lv41), Tyranitar (Lv60), Shuckle (Lv34), Sigilyph (Lv51), Piloswine (Lv41), Golurk (Lv51), Sandaconda (Lv65)
  - sun: Sword: Sudowoodo (Lv41), Claydol (Lv41), Kommo-o (Lv60), Shuckle (Lv34), Sigilyph (Lv51), Mudsdale (Lv41), Gigalith (Lv51), Sandaconda (Lv65) / Shield: Sudowoodo (Lv41), Claydol (Lv41), Tyranitar (Lv60), Shuckle (Lv34), Sigilyph (Lv51), Mudsdale (Lv41), Gigalith (Lv51), Sandaconda (Lv65)
  - sand: Sword: Sudowoodo (Lv41), Claydol (Lv41), Kommo-o (Lv60), Shuckle (Lv34), Flygon (Lv51), Mudsdale (Lv41), Gigalith (Lv51), Sandaconda (Lv65) / Shield: Sudowoodo (Lv41), Claydol (Lv41), Tyranitar (Lv60), Shuckle (Lv34), Flygon (Lv51), Mudsdale (Lv41), Gigalith (Lv51), Sandaconda (Lv65)
  - fog: Sword: Sudowoodo (Lv41), Claydol (Lv41), Kommo-o (Lv60), Shuckle (Lv34), Sigilyph (Lv51), Mudsdale (Lv41), Golurk (Lv51), Sandaconda (Lv65) / Shield: Sudowoodo (Lv41), Claydol (Lv41), Tyranitar (Lv60), Shuckle (Lv34), Sigilyph (Lv51), Mudsdale (Lv41), Golurk (Lv51), Sandaconda (Lv65)
- **Water**
  - clear/thunder: Shellos 65, Frillish 35 [Lv41-45]
  - overcast/fog: Frillish 50, Shellos 50 [Lv41-45]
  - rain: Shellos 55, Frillish 45 [Lv41-45]
  - snow: Vanillite 50, Shellos 30, Inkay 20 [Lv41-45]
  - blizzard: Vanillite 65, Shellos 20, Frillish 15 [Lv41-42]
  - sun: Shellos 70, Frillish 30 [Lv41-45]
  - sand: Shellos 60, Frillish 40 [Lv41-45]
- **In the Water - Wandering**
  - clear/overcast/rain/thunder/snow/blizzard/sun/sand/fog: Gyarados (Lv46), Gastrodon (Lv56)
- **Sky**
  - clear/overcast/rain/thunder/snow/blizzard/sun/sand: Sword: Braviary 100 [Lv54] / Shield: Mandibuzz 100 [Lv54]
  - fog: Sword: Braviary 98, Togekiss 2 [Lv54] / Shield: Mandibuzz 98, Togekiss 2 [Lv54]

### DYNA TREE HILL
- **Roaming strong**
  - clear/overcast/rain/thunder/snow/blizzard/sun/fog: Greedent [Lv68]

### EAST LAKE AXEWELL
- **Fishing**
  - Magikarp 50, Goldeen 25, Shellder 20, Wishiwashi 5 [Lv8-12]
- **Sky**
  - Pidove 70, Butterfree 30 [Lv12-15]
  - clear/rain/thunder/snow/blizzard/sun/sand: Butterfree 75, Pidove 25 [Lv8-11]
  - overcast/fog: Pidove 75, Butterfree 25 [Lv8-11]
- **Overworld**
  - clear: Stufful 50, Oddish 35, Bounsweet 15 [Lv10-15]
  - overcast: Stufful 50, Pancham 35, Oddish 15 [Lv10-15]
  - rain: Wingull 50, Stufful 35, Grubbin 15 [Lv10-15]
  - thunder: Electrike 60, Stufful 25, Oddish 10, Pancham 5 [Lv10-15]
  - snow: Snover 60, Stufful 25, Pancham 10, Snorunt 5 [Lv10-15]
  - blizzard: Snorunt 60, Stufful 25, Pancham 15 [Lv10-15]
  - sun: Sword: Mudbray 60, Vulpix 25, Stufful 10, Pancham 5 [Lv10-15] / Shield: Mudbray 60, Growlithe 25, Stufful 10, Pancham 5 [Lv10-15]
  - sand: Baltoy 60, Mudbray 25, Stufful 10, Pancham 5 [Lv10-15]
  - fog: Munna 60, Stufful 25, Oddish 15 [Lv10-15]
- **Grass**
  - clear: Oddish 45, Bunnelby 30, Pidove 20, Stufful 5 [Lv8-12]
  - overcast: Budew 45, Oddish 30, Minccino 20, Stufful 5 [Lv8-12]
  - rain: Wingull 45, Grubbin 30, Oddish 20, Stufful 5 [Lv8-12]
  - thunder: Joltik 45, Electrike 30, Oddish 20, Stufful 5 [Lv8-12]
  - snow: Snorunt 45, Snover 30, Minccino 20, Stufful 5 [Lv8-12]
  - blizzard: Vanillite 45, Snover 30, Minccino 20, Stufful 5 [Lv8-12]
  - sun: Sword: Mudbray 40, Vulpix 30, Minccino 15, Stufful 5, Onix 10 [Lv8-12] / Shield: Mudbray 40, Growlithe 30, Minccino 15, Stufful 5, Onix 10 [Lv8-12]
  - sand: Dwebble 40, Baltoy 30, Minccino 15, Stufful 5, Onix 10 [Lv8-12]
  - fog: Purrloin 45, Munna 30, Minccino 20, Stufful 5 [Lv8-12]
- **Roaming strong**
  - clear/overcast: Garbodor (Lv36), Xatu (Lv26), Weezing (Lv65)
  - rain/thunder: Garbodor (Lv36), Pelipper (Lv26), Weezing (Lv65)
  - snow/blizzard: Piloswine (Lv36), Xatu (Lv26), Weezing (Lv65)
  - sun/sand: Mudsdale (Lv36), Xatu (Lv26), Weezing (Lv65)
  - fog: Bronzong (Lv36), Xatu (Lv26), Weezing (Lv65)
- **Water**
  - clear: Wingull 55, Frillish 25, Shellder 15, Goldeen 5 [Lv40-43]
  - overcast: Frillish 55, Goldeen 25, Shellder 15, Wingull 5 [Lv40-43]
  - rain: Shellder 45, Frillish 35, Goldeen 15, Wingull 5 [Lv40-43]
  - thunder: Chinchou 70, Wingull 15, Shellder 10, Goldeen 5 [Lv40-43]
  - snow: Vanillite 40, Frillish 30, Shellder 20, Wingull 10 [Lv40-43]
  - blizzard: Vanillite 75, Goldeen 15, Shellder 5, Wingull 5 [Lv40-43]
  - sun: Wingull 70, Frillish 15, Shellder 10, Goldeen 5 [Lv40-43]
  - sand: Goldeen 55, Shellder 30, Frillish 10, Wingull 5 [Lv40-43]
  - fog: Frillish 60, Wingull 25, Goldeen 10, Shellder 5 [Lv40-43]
- **In the Water - Wandering**
  - clear: Pelipper (Lv46), Gyarados (Lv56), Seaking (Lv46), Cloyster (Lv46), Lanturn (Lv46), Jellicent (Lv46)
  - overcast: Pelipper (Lv46), Gyarados (Lv56), Seaking (Lv46), Jellicent (Lv46)
  - rain: Pelipper (Lv46), Gyarados (Lv56), Jellicent (Lv46)
  - thunder: Pelipper (Lv46), Gyarados (Lv56), Lanturn (Lv46), Jellicent (Lv46)
  - snow/blizzard: Vanilluxe (Lv47), Gyarados (Lv56)
  - sun: Pelipper (Lv46), Gyarados (Lv56), Seaking (Lv46)
  - sand: Gyarados (Lv56), Seaking (Lv46)
  - fog: Gyarados (Lv56), Cloyster (Lv46), Lanturn (Lv46), Jellicent (Lv46)

### ENERGY PLANT
  - [Tower Summit]
- **Interactable Pokémon**
  - Sword: Zacian 100 (Lv70), Eternatus 100 (Lv60) / Shield: Zamazenta 100 (Lv70), Eternatus 100 (Lv60)

### FIELDS OF HONOR
- **Berry tree**
  - Skwovet 70, Applin 30 [Lv13-18]
- **Fishing**
  - Magikarp 50, Remoraid 40, Octillery 10 [Lv13-18]
- **From underground**
  - Slowpoke 100 [Lv10-15]
- **Overworld**
  - clear/sand: Buneary 56, Jigglypuff 32, Abra 5, Klefki 5, Chansey 2 [Lv10-15]
  - overcast: Buneary 36, Jigglypuff 32, Inkay 20, Abra 5, Klefki 5, Chansey 2 [Lv10-15]
  - rain/thunder: Buneary 36, Jigglypuff 32, Krabby 20, Abra 5, Klefki 5, Chansey 2 [Lv10-15]
  - sun: Buneary 36, Jigglypuff 32, Fomantis 20, Abra 5, Klefki 5, Chansey 2 [Lv10-15]
  - fog: Buneary 36, Jigglypuff 32, Ralts 20, Abra 5, Klefki 5, Blissey 2 [Lv10-15]
- **Grass**
  - clear/sand: Blipbug 30, Buneary 30, Jigglypuff 30, Happiny 10 [Lv13-18]
  - overcast: Blipbug 30, Buneary 30, Jigglypuff 15, Inkay 15, Happiny 10 [Lv13-18]
  - rain/thunder: Blipbug 30, Buneary 30, Jigglypuff 15, Krabby 15, Happiny 10 [Lv13-18]
  - sun: Blipbug 30, Buneary 30, Jigglypuff 15, Fomantis 15, Happiny 10 [Lv13-18]
  - fog: Blipbug 30, Buneary 30, Jigglypuff 15, Ralts 15, Happiny 10 [Lv13-18]
- **Roaming strong**
  - clear: Kingler (Lv20), Rockruff (Lv15), Lopunny (Lv22), Starmie (Lv20), Toxapex (Lv20), Comfey (Lv15)
  - overcast: Toxapex (Lv20), Zorua (Lv15), Malamar (Lv26), Starmie (Lv20), Kingler (Lv20)
  - rain: Starmie (Lv20), Marill (Lv15), Malamar (Lv26), Kingler (Lv20)
  - thunder: Starmie (Lv20), Pikachu (Lv15), Luxio (Lv20), Kingler (Lv20)
  - sun: Kingler (Lv20), Rockruff (Lv15), Lopunny (Lv22), Drednaw (Lv20), Starmie (Lv20), Fletchinder (Lv20)
  - sand: Starmie (Lv20), Comfey (Lv15), Lopunny (Lv22), Kingler (Lv20)
  - fog: Starmie (Lv20), Zorua (Lv15), Wigglytuff (Lv27), Toxapex (Lv20), Kadabra (Lv20)
- **Water**
  - clear/sand: Tentacool 35, Wingull 35, Mantyke 30 [Lv40-45]
  - overcast: Tentacool 35, Wingull 35, Tentacruel 15, Mantyke 15 [Lv40-45]
  - rain/thunder: Tentacool 35, Wingull 35, Pelipper 15, Mantyke 15 [Lv40-45]
  - sun: Tentacool 50, Wingull 35, Mantyke 15 [Lv40-45]
  - fog: Tentacool 35, Wingull 35, Drifloon 15, Mantyke 15 [Lv40-45]

### FOREST OF FOCUS
- **Berry tree**
  - Skwovet 60, Applin 30, Emolga 10 [Lv13-18]
- **Fishing**
  - Magikarp 40, Goldeen 40, Arrokuda 20 [Lv13-18]
- **Water**
  - Corphish 45, Arrokuda 45, Cramorant 10 [Lv40-45]
- **Overworld**
  - clear: Sword: Venipede 56, Foongus 16, Tangela 16, Pikachu 5, Passimian 5, Chansey 2 [Lv10-15] / Shield: Venipede 56, Foongus 16, Tangela 16, Pikachu 5, Oranguru 5, Chansey 2 [Lv10-15]
  - overcast: Sword: Venipede 36, Pawniard 20, Foongus 16, Tangela 16, Pikachu 5, Passimian 5, Chansey 2 [Lv10-15] / Shield: Venipede 36, Foongus 16, Tangela 16, Pawniard 10, Croagunk 10, Pikachu 5, Oranguru 5, Chansey 2 [Lv10-15]
  - rain: Sword: Venipede 36, Corphish 20, Foongus 16, Tangela 16, Pikachu 5, Passimian 5, Chansey 2 [Lv10-15] / Shield: Venipede 36, Corphish 20, Foongus 16, Tangela 16, Pikachu 5, Oranguru 5, Chansey 2 [Lv10-15]
  - thunder: Sword: Venipede 36, Corphish 20, Foongus 16, Tangela 16, Pikachu 5, Passimian 5, Chansey 2 [Lv10-15] / Shield: Venipede 36, Foongus 16, Tangela 16, Corphish 10, Goomy 10, Pikachu 5, Oranguru 5, Chansey 2 [Lv10-15]
  - sun: Sword: Venipede 36, Fomantis 20, Foongus 16, Tangela 16, Pikachu 5, Passimian 5, Chansey 2 [Lv10-15] / Shield: Venipede 36, Fomantis 20, Foongus 16, Tangela 16, Pikachu 5, Oranguru 5, Chansey 2 [Lv10-15]
  - sand: Sword: Venipede 46, Foongus 16, Tangela 16, Silicobra 10, Pikachu 5, Passimian 5, Chansey 2 [Lv10-15] / Shield: Venipede 46, Foongus 16, Tangela 16, Silicobra 10, Pikachu 5, Oranguru 5, Chansey 2 [Lv10-15]
  - fog: Sword: Venipede 46, Foongus 16, Tangela 16, Zorua 10, Pikachu 5, Passimian 5, Blissey 2 [Lv10-15] / Shield: Venipede 46, Foongus 16, Tangela 16, Zorua 10, Pikachu 5, Oranguru 5, Blissey 2 [Lv10-15]
- **Grass**
  - clear: Karrablast 30, Venipede 30, Foongus 30, Happiny 10 [Lv13-18]
  - overcast: Karrablast 30, Venipede 30, Foongus 15, Pawniard 15, Happiny 10 [Lv13-18]
  - rain/thunder: Karrablast 30, Venipede 30, Foongus 15, Corphish 15, Happiny 10 [Lv13-18]
  - sun: Karrablast 30, Venipede 30, Foongus 15, Fomantis 15, Happiny 10 [Lv13-18]
  - sand: Karrablast 30, Venipede 30, Foongus 15, Silicobra 15, Happiny 10 [Lv13-18]
  - fog: Karrablast 30, Venipede 30, Foongus 15, Zorua 15, Happiny 10 [Lv13-18]
- **Roaming strong**
  - clear: Sword: Passimian (Lv26), Pikachu (Lv22), Tangrowth (Lv36), Amoonguss (Lv26), Cramorant (Lv20), Emolga (Lv20) / Shield: Oranguru (Lv26), Pikachu (Lv22), Tangrowth (Lv36), Amoonguss (Lv26), Cramorant (Lv20), Emolga (Lv20)
  - overcast: Amoonguss (Lv26), Scolipede (Lv32), Pikachu (Lv22), Crawdaunt (Lv26), Emolga (Lv20)
  - rain: Sword: Crawdaunt (Lv26), Shelmet (Lv20), Accelgor (Lv32), Golduck (Lv26), Pikachu (Lv22), Cramorant (Lv20), Amoonguss (Lv26), Emolga (Lv20) / Shield: Crawdaunt (Lv26), Goomy (Lv20), Accelgor (Lv32), Golduck (Lv26), Pikachu (Lv22), Cramorant (Lv20), Amoonguss (Lv26), Emolga (Lv20)
  - thunder: Sword: Raichu (Lv26), Luxray (Lv32), Pichu (Lv20), Shelmet (Lv20), Crawdaunt (Lv26), Pikachu (Lv22), Emolga (Lv20) / Shield: Raichu (Lv26), Luxray (Lv32), Pichu (Lv20), Goomy (Lv20), Crawdaunt (Lv26), Pikachu (Lv22), Emolga (Lv20)
  - sun: Sword: Pinsir (Lv26), Tangrowth (Lv36), Lurantis (Lv27), Larvesta (Lv15), Comfey (Lv22), Amoonguss (Lv26), Cramorant (Lv20), Emolga (Lv20) / Shield: Heracross (Lv26), Tangrowth (Lv36), Lurantis (Lv27), Larvesta (Lv15), Comfey (Lv22), Amoonguss (Lv26), Cramorant (Lv20), Emolga (Lv20)
  - sand: Sandslash (Lv26), Escavalier (Lv32), Cubone (Lv20), Emolga (Lv20)
  - fog: Wigglytuff (Lv26), Zorua (Lv22), Comfey (Lv22), Azumarill (Lv21), Gardevoir (Lv36), Cramorant (Lv20), Jigglypuff (Lv20)
- **In the Water - Wandering**
  - clear/overcast/sun/sand: Whiscash [Lv42]
  - rain/thunder/fog: Barraskewda [Lv42]

### FRIGID SEA
- **Fishing**
  - Magikarp 30, Basculin 30, Wailmer 20, Gyarados 15, Dhelmise 5 [Lv60-65]
- **Overworld**
  - clear: Sword: Spheal 45, Avalugg 44, Tirtouga 10, Audino 1 [Lv60-65] / Shield: Spheal 37, Avalugg 37, Eiscue 15, Tirtouga 10, Audino 1 [Lv60-65]
  - overcast: Sword: Spheal 30, Avalugg 29, Swablu 15, Sneasel 15, Tirtouga 10, Audino 1 [Lv60-65] / Shield: Spheal 22, Avalugg 22, Swablu 15, Sneasel 15, Eiscue 15, Tirtouga 10, Audino 1 [Lv60-65]
  - rain: Sword: Spheal 30, Araquanid 30, Avalugg 29, Tirtouga 10, Audino 1 [Lv60-65] / Shield: Araquanid 30, Spheal 22, Avalugg 22, Eiscue 15, Tirtouga 10, Audino 1 [Lv60-65]
  - thunder: Sword: Spheal 25, Avalugg 24, Araquanid 20, Tirtouga 10, Electabuzz 10, Pincurchin 10, Audino 1 [Lv60-65] / Shield: Araquanid 20, Spheal 17, Avalugg 17, Eiscue 15, Tirtouga 10, Electabuzz 10, Pincurchin 10, Audino 1 [Lv60-65]
  - snow: Sword: Spheal 30, Avalugg 29, Vanillish 15, Beartic 15, Tirtouga 10, Audino 1 [Lv60-65] / Shield: Spheal 22, Avalugg 22, Vanillish 15, Beartic 15, Eiscue 15, Tirtouga 10, Audino 1 [Lv60-65]
  - blizzard: Sword: Spheal 27, Avalugg 27, Vanillish 15, Beartic 15, Tirtouga 10, Absol 5, Audino 1 [Lv60-65] / Shield: Spheal 20, Avalugg 19, Vanillish 15, Beartic 15, Eiscue 15, Tirtouga 10, Absol 5, Audino 1 [Lv60-65]
  - fog: Sword: Spheal 32, Avalugg 32, Hattrem 20, Tirtouga 10, Mimikyu 5, Audino 1 [Lv60-65] / Shield: Spheal 25, Avalugg 24, Hattrem 20, Eiscue 15, Tirtouga 10, Mimikyu 5, Audino 1 [Lv60-65]
- **Grass**
  - clear/overcast: Bergmite 34, Mime Jr. 33, Spheal 33 [Lv60-65]
  - rain: Mime Jr. 25, Spheal 25, Bergmite 25, Dewpider 25 [Lv60-65]
  - thunder: Mime Jr. 20, Spheal 20, Bergmite 20, Dewpider 20, Elekid 20 [Lv60-65]
  - snow/blizzard: Mime Jr. 25, Spheal 25, Bergmite 25, Vanillite 25 [Lv60-65]
  - fog: Mime Jr. 25, Spheal 25, Bergmite 25, Hatenna 25 [Lv60-65]
- **Roaming strong**
  - clear: Tirtouga (Lv63), Spheal (Lv63), Sealeo (Lv65), Walrein (Lv68), Avalugg (Lv65), Carracosta (Lv67)
  - overcast: Tirtouga (Lv63), Spheal (Lv63), Altaria (Lv65), Sealeo (Lv65), Walrein (Lv68)
  - rain: Tirtouga (Lv63), Spheal (Lv63), Avalugg (Lv65), Sealeo (Lv65), Carracosta (Lv67)
  - thunder: Tirtouga (Lv63), Spheal (Lv63), Electivire (Lv68), Pincurchin (Lv65), Sealeo (Lv65), Carracosta (Lv67)
  - snow: Spheal (Lv63), Beartic (Lv67), Sealeo (Lv65), Walrein (Lv68)
  - blizzard: Spheal (Lv63), Avalugg (Lv65), Sealeo (Lv65), Walrein (Lv68), Beartic (Lv67)
  - fog: Tirtouga (Lv63), Spheal (Lv63), Hatterene (Lv67), Sealeo (Lv65), Walrein (Lv68)
- **Water**
  - clear/overcast/rain/fog: Sword: Avalugg 45, Wailmer 45, Tirtouga 10 [Lv60-65] / Shield: Avalugg 38, Wailmer 37, Eiscue 15, Tirtouga 10 [Lv60-65]
  - thunder: Sword: Avalugg 35, Wailmer 35, Pincurchin 20, Tirtouga 10 [Lv60-65] / Shield: Avalugg 28, Wailmer 27, Pincurchin 20, Eiscue 15, Tirtouga 10 [Lv60-65]
  - snow/blizzard: Sword: Avalugg 30, Wailmer 29, Cryogonal 15, Vanillish 15, Tirtouga 10, Lapras 1 [Lv60-65] / Shield: Avalugg 22, Wailmer 22, Cryogonal 15, Vanillish 15, Eiscue 15, Tirtouga 10, Lapras 1 [Lv60-65]
- **In the Water - Wandering**
  - clear/overcast/rain/thunder/snow/blizzard/fog: Sword: Avalugg [Lv65] / Shield: Eiscue [Lv65]

### FROSTPOINT FIELD
- **Berry tree**
  - Skwovet 70, Greedent 30 [Lv60-65]
- **Overworld**
  - clear: Abomasnow 49, Dubwool 30, Jynx 10, Amaura 10, Audino 1 [Lv60-65]
  - overcast: Abomasnow 49, Swablu 20, Jynx 10, Amaura 10, Sneasel 10, Audino 1 [Lv60-65]
  - snow/blizzard: Abomasnow 39, Cryogonal 20, Vanillish 20, Jynx 10, Amaura 10, Audino 1 [Lv60-65]
  - sun: Abomasnow 49, Dubwool 20, Jynx 10, Amaura 10, Magmar 10, Audino 1 [Lv60-65]
  - fog: Sword: Abomasnow 49, Hattrem 15, Jynx 10, Amaura 10, Gothorita 10, Mimikyu 5, Audino 1 [Lv60-65] / Shield: Abomasnow 49, Hattrem 15, Jynx 10, Amaura 10, Duosion 10, Mimikyu 5, Audino 1 [Lv60-65]
- **Grass**
  - clear: Mime Jr. 25, Snover 25, Smoochum 25, Wooloo 25 [Lv60-65]
  - overcast: Mime Jr. 25, Snover 25, Smoochum 25, Swablu 25 [Lv60-65]
  - snow/blizzard: Mime Jr. 25, Snover 25, Smoochum 25, Vanillite 25 [Lv60-65]
  - sun: Mime Jr. 20, Snover 20, Smoochum 20, Wooloo 20, Magby 20 [Lv60-65]
  - fog: Sword: Mime Jr. 20, Snover 20, Smoochum 20, Hatenna 20, Gothita 20 [Lv60-65] / Shield: Mime Jr. 20, Snover 20, Smoochum 20, Hatenna 20, Solosis 20 [Lv60-65]
- **Roaming strong**
  - clear: Nidoran♀ (Lv60), Amaura (Lv60), Dubwool (Lv63), Abomasnow (Lv65), Snorlax (Lv65), Audino (Lv62), Nidoran♂ (Lv60)
  - overcast: Nidoran♂ (Lv60), Weavile (Lv63), Swablu (Lv60), Snorlax (Lv65), Abomasnow (Lv65), Audino (Lv62), Nidoran♀ (Lv60)
  - snow: Nidoran♂ (Lv60), Jynx (Lv62), Amaura (Lv60), Abomasnow (Lv65), Vanilluxe (Lv65), Cryogonal (Lv62), Audino (Lv62), Nidoran♀ (Lv60)
  - blizzard: Nidoran♂ (Lv60), Vanilluxe (Lv65), Cryogonal (Lv62), Amaura (Lv60), Absol (Lv62), Eevee (Lv60), Audino (Lv62), Nidoran♀ (Lv60)
  - sun: Nidoran♀ (Lv60), Snorlax (Lv65), Magmar (Lv62), Dubwool (Lv63), Abomasnow (Lv65), Audino (Lv62), Nidoran♂ (Lv60)
  - fog: Sword: Mimikyu (Lv62), Jynx (Lv62), Hatterene (Lv65), Gothitelle (Lv65), Audino (Lv62) / Shield: Mimikyu (Lv62), Jynx (Lv62), Hatterene (Lv65), Reuniclus (Lv65), Audino (Lv62)

### GALAR MINE
- **Overworld**
  - Sword: Rolycoly 35, Timburr 25, Woobat 15, Diglett 10, Drilbur 10, Roggenrola 5 [Lv11-14] / Shield: Rolycoly 35, Roggenrola 25, Woobat 15, Diglett 10, Drilbur 10, Timburr 5 [Lv11-14]
- **Roaming strong**
  - Carkol [Lv18]

### GALAR MINE NO. 2
- **Overworld**
  - Sword: Shellos 25, Wimpod 25, Binacle 15, Scraggy 15, Chewtle 5, Shuckle 5, Noibat 10 [Lv20-24] / Shield: Shellos 25, Wimpod 25, Chewtle 20, Croagunk 15, Shuckle 5, Noibat 10 [Lv20-24]
- **Roaming strong**
  - Stunfisk (Lv25), Gastrodon (Lv50), Drednaw (Lv24)
- **Fishing**
  - Barboach 55, Chewtle 30, Corphish 15 [Lv20-24]

### GIANT'S BED
- **Berry tree**
  - Skwovet 80, Greedent 20 [Lv60-65]
- **Fishing**
  - Magikarp 20, Barboach 20, Basculin 20, Gyarados 15, Whiscash 15, Lileep 10 [Lv60-65]
- **Overworld**
  - clear: Sword: Nidoran♀ 21, Nidoran♂ 21, Stonjourner 15, Dubwool 15, Bronzong 12, Gurdurr 10, Eevee 5, Audino 1 [Lv60-65] / Shield: Nidoran♀ 26, Nidoran♂ 26, Bronzong 17, Dubwool 15, Gurdurr 10, Eevee 5, Audino 1 [Lv60-65]
  - overcast: Sword: Nidoran♀ 21, Nidoran♂ 21, Stonjourner 15, Swablu 15, Bronzong 12, Linoone 10, Lampent 5, Audino 1 [Lv60-65] / Shield: Nidoran♀ 26, Nidoran♂ 26, Bronzong 17, Swablu 15, Linoone 10, Lampent 5, Audino 1 [Lv60-65]
  - rain: Sword: Araquanid 30, Nidoran♀ 21, Nidoran♂ 21, Stonjourner 15, Bronzong 12, Audino 1 [Lv60-65] / Shield: Araquanid 30, Nidoran♀ 26, Nidoran♂ 26, Bronzong 17, Audino 1 [Lv60-65]
  - thunder: Sword: Nidoran♀ 21, Nidoran♂ 21, Stonjourner 15, Bronzong 12, Araquanid 10, Electabuzz 10, Galvantula 10, Audino 1 [Lv60-65] / Shield: Nidoran♀ 26, Nidoran♂ 26, Bronzong 17, Galvantula 10, Araquanid 10, Electabuzz 10, Audino 1 [Lv60-65]
  - snow: Sword: Nidoran♀ 21, Nidoran♂ 21, Stonjourner 15, Bronzong 12, Cryogonal 10, Vanillish 10, Snorunt 10, Audino 1 [Lv60-65] / Shield: Nidoran♀ 26, Nidoran♂ 26, Bronzong 17, Snorunt 10, Cryogonal 10, Vanillish 10, Audino 1 [Lv60-65]
  - blizzard: Sword: Nidoran♀ 19, Nidoran♂ 19, Stonjourner 15, Bronzong 11, Cryogonal 10, Vanillish 10, Snorunt 10, Absol 5, Audino 1 [Lv60-65] / Shield: Nidoran♀ 24, Nidoran♂ 24, Bronzong 16, Cryogonal 10, Vanillish 10, Snorunt 10, Absol 5, Audino 1 [Lv60-65]
  - sun: Sword: Nidoran♀ 19, Nidoran♂ 19, Stonjourner 15, Dubwool 15, Bronzong 11, Magmar 10, Heatmor 5, Durant 5, Audino 1 [Lv60-65] / Shield: Nidoran♀ 24, Nidoran♂ 24, Bronzong 16, Dubwool 15, Magmar 10, Durant 5, Heatmor 5, Audino 1 [Lv60-65]
  - fog: Sword: Nidoran♀ 17, Nidoran♂ 17, Stonjourner 15, Bronzong 10, Hattrem 10, Morgrem 10, Lampent 10, Mimikyu 5, Clefairy 5, Audino 1 [Lv60-65] / Shield: Nidoran♀ 22, Nidoran♂ 22, Bronzong 15, Hattrem 10, Morgrem 10, Lampent 10, Clefairy 5, Mimikyu 5, Audino 1 [Lv60-65]
- **Grass**
  - clear: Mime Jr. 20, Nidoran♀ 20, Nidoran♂ 20, Shelmet 20, Wooloo 20 [Lv60-65]
  - overcast: Mime Jr. 20, Nidoran♀ 20, Nidoran♂ 20, Shelmet 20, Swablu 20 [Lv60-65]
  - rain: Mime Jr. 20, Nidoran♀ 20, Nidoran♂ 20, Shelmet 20, Dewpider 20 [Lv60-65]
  - thunder: Dewpider 18, Elekid 18, Mime Jr. 16, Nidoran♀ 16, Nidoran♂ 16, Shelmet 16 [Lv60-65]
  - snow/blizzard: Mime Jr. 20, Nidoran♀ 20, Nidoran♂ 20, Shelmet 20, Vanillite 20 [Lv60-65]
  - sun: Wooloo 18, Magby 18, Mime Jr. 16, Nidoran♀ 16, Nidoran♂ 16, Shelmet 16 [Lv60-65]
  - fog: Mime Jr. 20, Nidoran♀ 20, Nidoran♂ 20, Shelmet 20, Hatenna 20 [Lv60-65]
- **Roaming strong**
  - clear: Sword: Bronzong (Lv63), Nidorina (Lv63), Nidoking (Lv65), Nidorino (Lv63), Dubwool (Lv63), Eevee (Lv60), Conkeldurr (Lv65), Stonjourner (Lv63) / Shield: Bronzong (Lv63), Nidorina (Lv63), Nidoking (Lv65), Nidorino (Lv63), Dubwool (Lv63), Eevee (Lv60), Conkeldurr (Lv65), Snorlax (Lv65)
  - overcast: Sword: Bronzong (Lv63), Nidorino (Lv63), Nidoqueen (Lv65), Nidorina (Lv63), Obstagoon (Lv65), Umbreon (Lv63), Chandelure (Lv65), Stonjourner (Lv63) / Shield: Bronzong (Lv63), Nidorino (Lv63), Nidoqueen (Lv65), Nidorina (Lv63), Obstagoon (Lv65), Umbreon (Lv63), Chandelure (Lv65), Snorlax (Lv65)
  - rain: Sword: Bronzong (Lv63), Nidorino (Lv63), Nidoqueen (Lv65), Nidorina (Lv63), Araquanid (Lv65), Stonjourner (Lv63), Greedent (Lv65), Obstagoon (Lv65) / Shield: Bronzong (Lv63), Nidorino (Lv63), Nidoqueen (Lv65), Nidorina (Lv63), Araquanid (Lv65), Snorlax (Lv65), Greedent (Lv65), Obstagoon (Lv65)
  - thunder: Sword: Bronzong (Lv63), Nidorino (Lv63), Electabuzz (Lv63), Galvantula (Lv63), Nidorina (Lv63), Stonjourner (Lv63), Greedent (Lv65), Araquanid (Lv65) / Shield: Bronzong (Lv63), Nidorino (Lv63), Electabuzz (Lv63), Galvantula (Lv63), Nidorina (Lv63), Snorlax (Lv65), Greedent (Lv65), Araquanid (Lv65)
  - snow: Sword: Bronzong (Lv63), Nidorina (Lv63), Nidoking (Lv65), Cryogonal (Lv62), Vanilluxe (Lv65), Espeon (Lv63), Glalie (Lv65), Stonjourner (Lv63) / Shield: Bronzong (Lv63), Nidorina (Lv63), Nidoking (Lv65), Cryogonal (Lv62), Vanilluxe (Lv65), Espeon (Lv63), Glalie (Lv65), Snorlax (Lv65)
  - blizzard: Sword: Bronzong (Lv63), Nidorino (Lv63), Absol (Lv65), Cryogonal (Lv62), Glalie (Lv65), Glaceon (Lv63), Stonjourner (Lv63), Greedent (Lv65) / Shield: Nidorino (Lv63), Absol (Lv65), Cryogonal (Lv62), Glalie (Lv65), Glaceon (Lv63), Snorlax (Lv65), Bronzong (Lv63), Greedent (Lv65)
  - sun: Sword: Bronzong (Lv63), Nidorina (Lv63), Magmar (Lv62), Heatmor (Lv63), Durant (Lv63), Stonjourner (Lv63), Flareon (Lv63), Nidorino (Lv63) / Shield: Bronzong (Lv63), Nidorina (Lv63), Magmar (Lv62), Heatmor (Lv63), Durant (Lv63), Snorlax (Lv65), Flareon (Lv63), Nidorino (Lv63)
  - fog: Sword: Bronzong (Lv63), Nidorina (Lv63), Grimmsnarl (Lv65), Nidorino (Lv63), Clefable (Lv63), Mimikyu (Lv62), Stonjourner (Lv63), Greedent (Lv65) / Shield: Bronzong (Lv63), Nidorina (Lv63), Grimmsnarl (Lv65), Nidorino (Lv63), Clefable (Lv63), Mimikyu (Lv62), Snorlax (Lv65), Greedent (Lv65)
- **Water**
  - clear/overcast/rain/thunder/sun: Barboach 33, Basculin 33, Magikarp 33, Feebas 1 [Lv60-65]
  - snow: Barboach 25, Basculin 25, Magikarp 25, Vanillish 24, Feebas 1 [Lv60-65]
  - blizzard: Sword: Barboach 25, Basculin 25, Magikarp 25, Vanillish 24, Feebas 1 [Lv60-65] / Shield: Whiscash (Lv65), Gyarados (Lv67)
  - fog: Sword: Barboach 33, Basculin 33, Magikarp 33, Feebas 1 [Lv60-65] / Shield: Whiscash (Lv65), Milotic (Lv67)
- **In the Water - Wandering**
  - clear/overcast/rain/thunder/snow/sun: Whiscash (Lv65), Gyarados (Lv67)

### GIANT'S CAP
  - [Main Area]
- **Berry tree**
  - Greedent 75, Cherubi 25 [Lv26-28]
- **Fishing**
  - Goldeen 50, Krabby 35, Corphish 10, Gyarados 5 [Lv26-28]
- **Overworld**
  - clear: Sword: Noctowl 40, Linoone 35, Liepard 10, Scraggy 5, Minccino 10 [Lv28-30] / Shield: Noctowl 40, Linoone 35, Liepard 10, Croagunk 5, Minccino 10 [Lv28-30]
  - overcast: Sword: Linoone 40, Scraggy 35, Gloom 10, Noctowl 5, Minccino 10 [Lv28-30] / Shield: Linoone 40, Croagunk 35, Gloom 10, Noctowl 5, Minccino 10 [Lv28-30]
  - rain: Drednaw 40, Quagsire 35, Noctowl 10, Linoone 5, Minccino 10 [Lv28-30]
  - thunder: Quagsire 40, Drednaw 35, Manectric 10, Noctowl 5, Minccino 10 [Lv28-30]
  - snow: Vanillite 40, Sneasel 35, Linoone 10, Noctowl 5, Minccino 10 [Lv28-30]
  - blizzard: Sneasel 40, Vanillite 35, Linoone 10, Riolu 5, Minccino 10 [Lv28-30]
  - sun: Carkol 40, Diggersby 35, Torkoal 10, Noctowl 5, Minccino 10 [Lv28-30]
  - sand: Carkol 40, Diggersby 35, Noctowl 10, Shuckle 5, Minccino 10 [Lv28-30]
  - fog: Sword: Gothita 40, Clefairy 35, Noctowl 10, Linoone 5, Minccino 10 [Lv28-30] / Shield: Solosis 40, Clefairy 35, Noctowl 10, Linoone 5, Minccino 10 [Lv28-30]
- **Grass**
  - clear: Sword: Nuzleaf 40, Dottler 30, Eldegoss 20, Stunky 10 [Lv27-29] / Shield: Lombre 40, Dottler 30, Eldegoss 20, Stunky 10 [Lv27-29]
  - overcast: Sword: Eldegoss 40, Dottler 30, Munna 20, Karrablast 10 [Lv27-29] / Shield: Eldegoss 40, Dottler 30, Munna 20, Shelmet 10 [Lv27-29]
  - rain: Palpitoad 40, Shellos 30, Dottler 20, Eldegoss 10 [Lv26-28]
  - thunder: Joltik 40, Toxel 30, Shellos 20, Dottler 10 [Lv26-28]
  - snow: Snover 40, Snorunt 30, Delibird 20, Dottler 10 [Lv26-28]
  - blizzard: Snorunt 40, Pawniard 30, Delibird 20, Dottler 10 [Lv26-28]
  - sun: Golett 40, Baltoy 30, Drilbur 20, Dugtrio 10 [Lv26-28]
  - sand: Golett 40, Drilbur 30, Mudbray 20, Dottler 10 [Lv26-28]
  - fog: Munna 40, Dottler 30, Duskull 20, Eldegoss 10 [Lv26-28]
- **Roaming strong**
  - clear/overcast: Doublade (Lv56), Drednaw (Lv36), Orbeetle (Lv41), Cinccino (Lv46), Gengar (Lv60), Corviknight (Lv40), Coalossal (Lv65)
  - rain: Doublade (Lv56), Drednaw (Lv36), Orbeetle (Lv41), Seismitoad (Lv46), Golisopod (Lv60), Corviknight (Lv40), Coalossal (Lv65)
  - thunder: Doublade (Lv56), Drednaw (Lv36), Orbeetle (Lv41), Galvantula (Lv46), Gengar (Lv60), Corviknight (Lv40), Coalossal (Lv65)
  - snow: Doublade (Lv56), Drednaw (Lv36), Orbeetle (Lv41), Glalie (Lv46), Beartic (Lv60), Corviknight (Lv40), Coalossal (Lv65)
  - blizzard: Doublade (Lv56), Drednaw (Lv36), Orbeetle (Lv41), Glalie (Lv46), Gengar (Lv60), Corviknight (Lv40), Coalossal (Lv65)
  - sun/sand: Doublade (Lv56), Drednaw (Lv36), Orbeetle (Lv41), Excadrill (Lv46), Gengar (Lv60), Corviknight (Lv40), Coalossal (Lv65)
  - fog: Aegislash (Lv56), Drednaw (Lv36), Orbeetle (Lv41), Cinccino (Lv46), Gengar (Lv60), Corviknight (Lv40), Coalossal (Lv65)
- **From underground**
  - clear/overcast/sun/sand/fog: Sword: - / Shield: Rolycoly 60, Boldore 30, Rhyhorn 10 [Lv31-34]
  - rain/thunder/snow/blizzard: Sword: - / Shield: Rhyhorn 60, Boldore 30, Rolycoly 10 [Lv31-34]
  - [Area 2]
- **From underground**
  - Sword: Solrock 100 [Lv41-44] / Shield: Lunatone 100 [Lv41-44]
- **Overworld**
  - clear: Sword: Dottler 50, Blipbug 35, Hoothoot 10, Scraggy 5 [Lv28-30] / Shield: Dottler 50, Blipbug 35, Hoothoot 10, Croagunk 5 [Lv28-30]
  - overcast: Sword: Dottler 50, Scraggy 35, Gloom 10, Hoothoot 5 [Lv28-30] / Shield: Dottler 50, Croagunk 35, Gloom 10, Hoothoot 5 [Lv28-30]
  - rain: Dottler 50, Wooper 35, Hoothoot 10, Chewtle 5 [Lv28-30]
  - thunder: Dottler 50, Chewtle 35, Wooper 10, Hoothoot 5 [Lv28-30]
  - snow: Vanillite 50, Dottler 35, Sneasel 10, Hoothoot 5 [Lv28-30]
  - blizzard: Sneasel 50, Dottler 35, Vanillite 10, Riolu 5 [Lv28-30]
  - sun: Rolycoly 50, Dottler 35, Torkoal 10, Hoothoot 5 [Lv28-30]
  - sand: Bunnelby 50, Dottler 35, Hoothoot 10, Shuckle 5 [Lv28-30]
  - fog: Sword: Gothita 50, Dottler 35, Clefairy 10, Hoothoot 5 [Lv28-30] / Shield: Solosis 50, Dottler 35, Clefairy 10, Hoothoot 5 [Lv28-30]
  - [Area 3]
- **Overworld**
  - clear: Sword: Chewtle 50, Blipbug 35, Zigzagoon 10, Scraggy 5 [Lv29-32] / Shield: Chewtle 50, Blipbug 35, Zigzagoon 10, Croagunk 5 [Lv29-32]
  - overcast: Sword: Chewtle 50, Scraggy 35, Gloom 10, Zigzagoon 5 [Lv29-32] / Shield: Chewtle 50, Croagunk 35, Gloom 10, Zigzagoon 5 [Lv29-32]
  - rain: Chewtle 50, Wooper 35, Zigzagoon 10, Gloom 5 [Lv29-32]
  - thunder: Chewtle 50, Gloom 35, Wooper 10, Zigzagoon 5 [Lv29-32]
  - snow: Vanillite 50, Chewtle 35, Sneasel 10, Zigzagoon 5 [Lv29-32]
  - blizzard: Sneasel 50, Chewtle 35, Vanillite 10, Riolu 5 [Lv29-32]
  - sun: Rolycoly 50, Chewtle 35, Torkoal 10, Zigzagoon 5 [Lv29-32]
  - sand: Bunnelby 50, Chewtle 35, Zigzagoon 10, Shuckle 5 [Lv29-32]
  - fog: Sword: Gothorita 50, Chewtle 35, Clefairy 10, Zigzagoon 5 [Lv29-32] / Shield: Solosis 50, Chewtle 35, Clefairy 10, Zigzagoon 5 [Lv28-32]

### GIANT'S FOOT
- **Berry tree**
  - Skwovet 80, Greedent 20 [Lv60-65]
- **Fishing**
  - Magikarp 20, Barboach 20, Basculin 20, Whiscash 15, Gyarados 15, Lileep 10 [Lv60-65]
- **Overworld**
  - clear: Sword: Copperajah 24, Bronzong 15, Stonjourner 15, Centiskorch 15, Archen 10, Claydol 10, Gurdurr 10, Audino 1 [Lv60-65] / Shield: Copperajah 31, Bronzong 23, Centiskorch 15, Archen 10, Claydol 10, Gurdurr 10, Audino 1 [Lv60-65]
  - overcast: Sword: Copperajah 24, Bronzong 15, Stonjourner 15, Swablu 15, Archen 10, Claydol 10, Phantump 10, Audino 1 [Lv60-65] / Shield: Copperajah 31, Bronzong 23, Swablu 15, Archen 10, Claydol 10, Phantump 10, Audino 1 [Lv60-65]
  - rain: Sword: Araquanid 25, Copperajah 24, Bronzong 15, Stonjourner 15, Archen 10, Claydol 10, Audino 1 [Lv60-65] / Shield: Copperajah 31, Araquanid 25, Bronzong 23, Archen 10, Claydol 10, Audino 1 [Lv60-65]
  - thunder: Sword: Copperajah 19, Stonjourner 15, Araquanid 15, Bronzong 10, Archen 10, Claydol 10, Galvantula 10, Electabuzz 10, Audino 1 [Lv60-65] / Shield: Copperajah 26, Bronzong 18, Araquanid 15, Archen 10, Claydol 10, Electabuzz 10, Galvantula 10, Audino 1 [Lv60-65]
  - snow: Sword: Copperajah 22, Stonjourner 15, Bronzong 12, Archen 10, Claydol 10, Cryogonal 10, Vanillish 10, Snorunt 10, Audino 1 [Lv60-65] / Shield: Copperajah 29, Bronzong 20, Archen 10, Claydol 10, Snorunt 10, Cryogonal 10, Vanillish 10, Audino 1 [Lv60-65]
  - blizzard: Sword: Copperajah 19, Stonjourner 15, Bronzong 10, Archen 10, Claydol 10, Cryogonal 10, Vanillish 10, Snorunt 10, Absol 5, Audino 1 [Lv60-65] / Shield: Copperajah 26, Bronzong 18, Archen 10, Claydol 10, Cryogonal 10, Vanillish 10, Snorunt 10, Absol 5, Audino 1 [Lv60-65]
  - sun: Sword: Copperajah 24, Bronzong 15, Stonjourner 15, Centiskorch 15, Archen 10, Claydol 10, Magmar 10, Audino 1 [Lv60-65] / Shield: Copperajah 31, Bronzong 23, Centiskorch 15, Archen 10, Claydol 10, Magmar 10, Audino 1 [Lv60-65]
  - fog: Sword: Copperajah 24, Bronzong 15, Stonjourner 15, Archen 10, Claydol 10, Hattrem 10, Morgrem 10, Mimikyu 5, Audino 1 [Lv60-65] / Shield: Copperajah 31, Bronzong 23, Archen 10, Claydol 10, Hattrem 10, Morgrem 10, Mimikyu 5, Audino 1 [Lv60-65]
- **Grass**
  - clear: Mime Jr. 25, Cufant 25, Bronzor 25, Sizzlipede 25 [Lv60-65]
  - overcast: Mime Jr. 25, Cufant 25, Bronzor 25, Phantump 25 [Lv60-65]
  - rain: Mime Jr. 25, Cufant 25, Bronzor 25, Dewpider 25 [Lv60-65]
  - thunder: Mime Jr. 20, Cufant 20, Bronzor 20, Dewpider 20, Elekid 20 [Lv60-65]
  - snow/blizzard: Mime Jr. 25, Cufant 25, Bronzor 25, Vanillite 25 [Lv60-65]
  - sun: Mime Jr. 20, Cufant 20, Bronzor 20, Sizzlipede 20, Magby 20 [Lv60-65]
  - fog: Mime Jr. 25, Cufant 25, Bronzor 25, Hatenna 25 [Lv60-65]
- **Roaming strong**
  - clear: Centiskorch (Lv67), Bronzong (Lv65), Conkeldurr (Lv67), Archen (Lv63), Audino (Lv62)
  - overcast: Copperajah (Lv67), Bronzong (Lv65), Altaria (Lv65), Archen (Lv63), Claydol (Lv65), Audino (Lv62)
  - rain: Copperajah (Lv67), Claydol (Lv65), Araquanid (Lv67), Archen (Lv63), Audino (Lv62)
  - thunder: Copperajah (Lv67), Claydol (Lv65), Electabuzz (Lv65), Archen (Lv63), Audino (Lv62)
  - snow: Copperajah (Lv67), Claydol (Lv65), Cryogonal (Lv65), Archen (Lv63), Audino (Lv62)
  - blizzard: Copperajah (Lv67), Claydol (Lv65), Absol (Lv67), Archen (Lv63), Cryogonal (Lv65), Audino (Lv62)
  - sun: Centiskorch (Lv67), Claydol (Lv65), Magmar (Lv65), Archen (Lv63), Audino (Lv62)
  - fog: Copperajah (Lv67), Claydol (Lv65), Mimikyu (Lv65), Archen (Lv63), Audino (Lv62)
- **Water**
  - clear/overcast/rain/thunder/sun/fog: Sword: Barboach 25, Basculin 25, Magikarp 25, Omanyte 24, Feebas 1 [Lv60-65] / Shield: Barboach 25, Basculin 25, Magikarp 25, Kabuto 24, Feebas 1 [Lv60-65]
  - snow/blizzard: Sword: Barboach 20, Basculin 20, Magikarp 20, Omanyte 20, Vanillish 19, Feebas 1 [Lv60-65] / Shield: Barboach 20, Basculin 20, Magikarp 20, Kabuto 20, Vanillish 19, Feebas 1 [Lv60-65]
- **In the Water - Wandering**
  - clear/overcast/rain/thunder/snow/blizzard/sun/fog: Sword: Omanyte [Lv63] / Shield: Kabuto [Lv63]

### GIANT'S MIRROR
(What stands under "Area 2" are DUSTY BOWL's POKéMON seen over the edge.)
  - [Main Area]
- **Berry tree**
  - Greedent 75, Cherubi 25 [Lv26-28]
- **Fishing**
  - Drednaw 50, Mareanie 35, Chinchou 10, Gyarados 5 [Lv26-28]
- **Sky**
  - Tranquill 60, Corvisquire 40 [Lv28-30]
- **Overworld**
  - clear: Woobat 35, Pumpkaboo 41, Tranquill 10, Nickit 4, Gloom 10 [Lv28-30]
  - overcast: Sword: Butterfree 40, Tranquill 35, Sawk 10, Farfetch'd 5, Gloom 10 [Lv28-30] / Shield: Butterfree 40, Tranquill 35, Throh 10, Corsola 5, Gloom 10 [Lv28-30]
  - rain: Wimpod 40, Palpitoad 35, Natu 10, Chewtle 5, Gloom 10 [Lv28-30]
  - thunder: Helioptile 40, Joltik 35, Yamper 10, Natu 5, Gloom 10 [Lv28-30]
  - snow: Vanillite 50, Cubchoo 35, Natu 10, Delibird 5 [Lv28-30]
  - blizzard: Pawniard 50, Vanillite 35, Cubchoo 10, Natu 5 [Lv28-30]
  - sun: Sword: Durant 40, Tranquill 45, Heatmor 5, Gloom 10 [Lv28-30] / Shield: Heatmor 40, Tranquill 45, Durant 5, Gloom 10 [Lv28-30]
  - sand: Rhyhorn 50, Drilbur 35, Tranquill 15 [Lv28-30]
  - fog: Sword: Swirlix 40, Morelull 35, Natu 10, Cutiefly 5, Gloom 10 [Lv28-30] / Shield: Spritzee 40, Morelull 35, Natu 10, Cutiefly 5, Gloom 10 [Lv28-30]
- **Grass**
  - clear: Koffing 30, Skorupi 30, Dottler 20, Budew 10, Machop 10 [Lv27-29]
  - overcast: Skorupi 30, Koffing 30, Roselia 20, Dottler 10, Machop 10 [Lv27-29]
  - rain: Shellos 30, Skorupi 30, Koffing 20, Dottler 10, Machop 10 [Lv26-28]
  - thunder: Joltik 30, Applin 30, Skorupi 20, Koffing 10, Machop 10 [Lv26-28]
  - snow: Swinub 30, Cubchoo 30, Snover 20, Koffing 10, Machop 10 [Lv26-28]
  - blizzard: Cubchoo 30, Swinub 30, Snover 20, Koffing 10, Machop 10 [Lv26-28]
  - sun: Diglett 30, Skorupi 30, Koffing 20, Torkoal 10, Machop 10 [Lv26-28]
  - sand: Hippowdon 30, Diggersby 30, Dottler 20, Koffing 10, Machop 10 [Lv26-28]
  - fog: Impidimp 35, Milcery 32, Koffing 20, Mimikyu 3, Machop 10 [Lv26-28]
- **Roaming strong**
  - clear: Steelix (Lv50), Machamp (Lv60), Bellossom (Lv41), Unfezant (Lv41), Perrserker (Lv65)
  - overcast: Steelix (Lv50), Machamp (Lv60), Vileplume (Lv41), Unfezant (Lv41), Perrserker (Lv65)
  - rain: Steelix (Lv50), Seismitoad (Lv60), Vileplume (Lv41), Xatu (Lv41), Perrserker (Lv65)
  - thunder: Steelix (Lv50), Machamp (Lv60), Vileplume (Lv41), Xatu (Lv41), Perrserker (Lv65)
  - snow: Steelix (Lv50), Abomasnow (Lv60), Vileplume (Lv41), Xatu (Lv41), Vikavolt (Lv46), Perrserker (Lv65)
  - blizzard/sand: Steelix (Lv50), Machamp (Lv60), Vileplume (Lv41), Xatu (Lv41), Vikavolt (Lv46), Perrserker (Lv65)
  - sun: Steelix (Lv50), Machamp (Lv60), Sudowoodo (Lv41), Unfezant (Lv41), Vikavolt (Lv46), Perrserker (Lv65)
  - fog: Steelix (Lv50), Machamp (Lv60), Sudowoodo (Lv41), Xatu (Lv41), Vikavolt (Lv46), Perrserker (Lv65)
- **Water**
  - clear/thunder: Shellos 65, Frillish 35 [Lv41-45]
  - overcast/fog: Frillish 50, Shellos 50 [Lv41-45]
  - rain: Shellos 55, Frillish 45 [Lv41-45]
  - snow: Vanillite 50, Shellos 30, Inkay 20 [Lv41-45]
  - blizzard: Vanillite 65, Shellos 20, Frillish 15 [Lv41-42]
  - sun: Shellos 70, Frillish 30 [Lv41-45]
  - sand: Shellos 60, Frillish 40 [Lv41-45]
- **In the Water - Wandering**
  - clear/overcast/rain/thunder/snow/blizzard/sun/sand/fog: Gastrodon [Lv56]
- **From underground**
  - clear/overcast/rain/thunder/fog: Sword: - / Shield: Dugtrio 50, Boldore 30, Excadrill 20 [Lv31-34]
  - snow/blizzard/sun/sand: Sword: - / Shield: Excadrill 50, Boldore 30, Dugtrio 20 [Lv31-34]
  - [Area 2]
- **Overworld**
  - clear: Sword: Nickit 50, Koffing 35, Scraggy 15 [Lv42-47] / Shield: Nickit 50, Koffing 35, Croagunk 15 [Lv42-47]
  - overcast: Sword: Scraggy 60, Nickit 35, Hitmonlee 5 [Lv42-47] / Shield: Croagunk 60, Nickit 35, Hitmonchan 5 [Lv42-47]
  - rain: Electrike 50, Palpitoad 35, Nickit 10, Koffing 5 [Lv42-47]
  - thunder: Electrike 50, Nickit 35, Palpitoad 15 [Lv42-47]
  - snow: Cubchoo 50, Sneasel 35, Vanillish 10, Delibird 5 [Lv42-47]
  - blizzard: Sword: Snover 50, Mawile 35, Cubchoo 15 [Lv42-47] / Shield: Snover 50, Swinub 35, Cubchoo 15 [Lv42-47]
  - sun: Sword: Hippopotas 55, Growlithe 30, Drilbur 10, Nickit 5 [Lv42-47] / Shield: Hippopotas 55, Vulpix 30, Drilbur 10, Nickit 5 [Lv42-47]
  - sand: Hippopotas 60, Drilbur 35, Shuckle 5 [Lv42-47]
  - fog: Sword: Wobbuffet 55, Duskull 35, Gothorita 10 [Lv42-47] / Shield: Wobbuffet 55, Sableye 35, Duosion 10 [Lv42-47]

### GIANT'S SEAT
- **Berry tree**
  - Greedent 70, Cherubi 30 [Lv30-35]
- **Fishing**
  - Shellder 60, Pyukumuku 25, Gyarados 10, Cloyster 5 [Lv30-35]
- **Overworld**
  - clear: Sword: Bronzor 60, Nuzleaf 25, Machoke 10, Stufful 5 [Lv33-38] / Shield: Bronzor 60, Lombre 25, Machop 10, Stufful 5 [Lv33-38]
  - overcast: Machop 60, Gastly 28, Bronzor 10, Tyrogue 2 [Lv33-38]
  - rain: Sword: Nuzleaf 60, Bronzor 25, Gastly 10, Wooper 5 [Lv33-38] / Shield: Lombre 60, Bronzor 25, Gastly 10, Wooper 5 [Lv33-38]
  - thunder: Electrike 60, Bronzor 28, Palpitoad 12 [Lv33-38]
  - snow: Snover 60, Snorunt 25, Machop 10, Bronzor 5 [Lv33-38]
  - blizzard: Snover 60, Snorunt 25, Bronzor 10, Delibird 5 [Lv33-38]
  - sun: Sword: Mudbray 60, Gastly 25, Bronzor 10, Vulpix 5 [Lv33-38] / Shield: Mudbray 60, Gastly 25, Bronzor 10, Growlithe 5 [Lv33-38]
  - sand: Golett 60, Bronzor 25, Machop 10, Stufful 5 [Lv33-38]
  - fog: Duskull 60, Natu 28, Gastly 10, Munna 2 [Lv33-38]
- **Grass**
  - clear: Bewear 40, Diggersby 20, Tranquill 15, Bronzor 5, Onix 20 [Lv30-35]
  - overcast: Machoke 40, Bewear 20, Haunter 15, Bronzor 5, Onix 20 [Lv30-35]
  - rain: Sword: Quagsire 50, Bewear 30, Nuzleaf 15, Bronzor 5 [Lv30-35] / Shield: Quagsire 50, Bewear 30, Lombre 15, Bronzor 5 [Lv30-35]
  - thunder: Manectric 50, Bewear 30, Crawdaunt 15, Bronzor 5 [Lv30-35]
  - snow: Delibird 50, Bewear 30, Swinub 15, Bronzor 5 [Lv30-35]
  - blizzard: Delibird 50, Bronzor 30, Swinub 15, Bewear 5 [Lv30-35]
  - sun: Dwebble 40, Bewear 20, Mudsdale 15, Bronzor 5, Onix 20 [Lv30-35]
  - sand: Mudsdale 40, Bewear 20, Dwebble 15, Bronzor 5, Onix 20 [Lv30-35]
  - fog: Sword: Xatu 50, Bewear 30, Liepard 15, Bronzor 5 [Lv30-35] / Shield: Xatu 50, Bronzor 30, Liepard 15, Bewear 5 [Lv30-35]
- **Roaming strong**
  - clear: Steelix (Lv50), Rhydon (Lv46), Bisharp (Lv52), Vikavolt (Lv46), Duraludon (Lv65)
  - overcast: Steelix (Lv50), Bronzong (Lv46), Bisharp (Lv52), Vikavolt (Lv46), Duraludon (Lv65)
  - rain/thunder: Steelix (Lv50), Bronzong (Lv46), Bisharp (Lv52), Galvantula (Lv46), Duraludon (Lv65)
  - snow/blizzard: Steelix (Lv50), Abomasnow (Lv46), Bisharp (Lv52), Glalie (Lv46), Duraludon (Lv65)
  - sun: Steelix (Lv50), Mudsdale (Lv46), Bisharp (Lv52), Vikavolt (Lv46), Duraludon (Lv65)
  - sand: Steelix (Lv50), Golurk (Lv46), Bisharp (Lv52), Vikavolt (Lv46), Duraludon (Lv65)
  - fog: Steelix (Lv50), Dusclops (Lv46), Bisharp (Lv52), Musharna (Lv46), Duraludon (Lv65)

### GLIMWOOD TANGLE
- **Grass**
  - Sword: Morgrem 20, Shiinotic 20, Hattrem 15, Sinistea 11, Phantump 10, Swirlix 10, Passimian 9, Indeedee 5 [Lv34-36] / Shield: Morgrem 20, Shiinotic 15, Ponyta 10, Hattrem 10, Phantump 10, Spritzee 10, Sinistea 11, Oranguru 9, Indeedee 5 [Lv34-36]
- **Roaming strong**
  - Impidimp (Lv31), Morgrem (Lv38)

### HAMMERLOCKE HILLS
- **Berry tree**
  - Greedent 75, Cherubi 25 [Lv28-30]
- **Sky**
  - Unfezant 60, Corvisquire 40 [Lv36-39]
- **Overworld**
  - clear: Wobbuffet 45, Stufful 29, Sudowoodo 10, Machoke 5, Pumpkaboo 11 [Lv29-31]
  - overcast: Stufful 45, Wobbuffet 29, Machoke 15, Pumpkaboo 11 [Lv29-31]
  - rain: Palpitoad 45, Wobbuffet 29, Machoke 15, Pumpkaboo 11 [Lv29-31]
  - thunder: Pumpkaboo 36, Wimpod 35, Wobbuffet 24, Machoke 5 [Lv29-31]
  - snow: Cubchoo 40, Snorunt 34, Sneasel 10, Wobbuffet 5, Pumpkaboo 11 [Lv29-31]
  - blizzard: Sneasel 40, Snorunt 34, Wobbuffet 10, Machoke 5, Pumpkaboo 11 [Lv29-31]
  - sun: Sudowoodo 40, Maractus 34, Machoke 10, Wobbuffet 5, Pumpkaboo 11 [Lv29-31]
  - sand: Sword: Sudowoodo 40, Machoke 34, Wobbuffet 13, Axew 2, Pumpkaboo 11 [Lv29-31] / Shield: Sudowoodo 40, Machoke 34, Wobbuffet 13, Trapinch 2, Pumpkaboo 11 [Lv29-31]
  - fog: Honedge 44, Morelull 35, Gastly 10, Pumpkaboo 11 [Lv29-31]
- **Grass**
  - clear: Espurr 40, Inkay 25, Corvisquire 15, Dubwool 10, Klink 10 [Lv28-30]
  - overcast: Inkay 35, Machoke 25, Thievul 15, Espurr 10, Hawlucha 5, Klink 10 [Lv28-30]
  - rain: Sword: Pelipper 40, Karrablast 30, Inkay 15, Shelmet 5, Klink 10 [Lv28-30] / Shield: Pelipper 40, Shelmet 30, Inkay 15, Karrablast 5, Klink 10 [Lv28-30]
  - thunder: Sword: Toxel 40, Charjabug 25, Karrablast 15, Espurr 10, Klink 10 [Lv28-30] / Shield: Toxel 40, Charjabug 25, Shelmet 15, Espurr 10, Klink 10 [Lv28-30]
  - snow: Swinub 40, Inkay 25, Delibird 15, Espurr 10, Klink 10 [Lv28-30]
  - blizzard: Snorunt 40, Vanillite 25, Honedge 15, Inkay 10, Klink 10 [Lv28-30]
  - sun: Sword: Growlithe 40, Baltoy 25, Inkay 15, Espurr 10, Klink 10 [Lv28-30] / Shield: Vulpix 40, Baltoy 25, Inkay 15, Espurr 10, Klink 10 [Lv28-30]
  - sand: Dugtrio 40, Dwebble 25, Drilbur 15, Espurr 10, Klink 10 [Lv28-30]
  - fog: Espurr 40, Hatenna 25, Inkay 15, Impidimp 10, Klink 10 [Lv28-30]
- **Roaming strong**
  - clear/rain: Hawlucha (Lv36), Corviknight (Lv38), Vileplume (Lv41), Klang (Lv46), Gourgeist (Lv41), Copperajah (Lv65)
  - overcast: Hawlucha (Lv36), Corviknight (Lv38), Roserade (Lv41), Klang (Lv46), Gourgeist (Lv41), Copperajah (Lv65)
  - thunder/sun/sand: Hawlucha (Lv36), Corviknight (Lv38), Vileplume (Lv41), Klinklang (Lv46), Gourgeist (Lv41), Copperajah (Lv65)
  - snow: Hawlucha (Lv36), Corviknight (Lv38), Abomasnow (Lv41), Klang (Lv46), Gourgeist (Lv41), Copperajah (Lv65)
  - blizzard: Hawlucha (Lv36), Corviknight (Lv38), Abomasnow (Lv41), Klinklang (Lv46), Gourgeist (Lv41), Copperajah (Lv65)
  - fog: Hawlucha (Lv36), Corviknight (Lv38), Roserade (Lv41), Klinklang (Lv46), Gourgeist (Lv41), Copperajah (Lv65)

### HONEYCALM ISLAND
- **Grass**
  - Blipbug 30, Combee 30, Petilil 30, Happiny 10 [Lv43-48]
- **Fishing**
  - Magikarp 60, Wishiwashi 40 [Lv43-48]
- **Overworld**
  - clear/overcast/rain/thunder/sun/sand: Combee 82, Petilil 16, Chansey 2 [Lv40-45]
  - fog: Combee 82, Petilil 16, Blissey 2 [Lv40-45]
- **Roaming strong**
  - clear/sun/sand: Lilligant [Lv45]
  - overcast/rain/thunder: Combee [Lv40]
  - fog: Comfey [Lv50]
- **Water**
  - clear/sand: Sword: Wingull 30, Tentacool 28, Wailmer 20, Mantyke 15, Clauncher 5, Gyarados 1, Clawitzer 1 [Lv40-45] / Shield: Wingull 30, Tentacool 28, Wailmer 20, Mantyke 15, Skrelp 5, Gyarados 1, Dragalge 1 [Lv40-45]
  - overcast: Sword: Wingull 30, Tentacool 27, Wailmer 20, Tentacruel 15, Clauncher 5, Gyarados 1, Jellicent 1, Clawitzer 1 [Lv40-45] / Shield: Wingull 30, Tentacool 27, Wailmer 20, Tentacruel 15, Skrelp 5, Gyarados 1, Jellicent 1, Dragalge 1 [Lv40-45]
  - rain: Sword: Wingull 30, Tentacool 28, Wailmer 20, Pelipper 15, Clauncher 5, Gyarados 1, Clawitzer 1 [Lv40-45] / Shield: Wingull 30, Tentacool 28, Wailmer 20, Pelipper 15, Skrelp 5, Gyarados 1, Dragalge 1 [Lv40-45]
  - thunder: Sword: Wingull 30, Tentacool 21, Wailmer 16, Pelipper 15, Chinchou 10, Clauncher 5, Gyarados 1, Lanturn 1, Clawitzer 1 [Lv40-45] / Shield: Wingull 30, Tentacool 21, Wailmer 16, Pelipper 15, Chinchou 10, Skrelp 5, Gyarados 1, Lanturn 1, Dragalge 1 [Lv40-45]
  - sun: Sword: Wingull 30, Tentacool 28, Wailmer 20, Fletchinder 15, Clauncher 5, Gyarados 1, Clawitzer 1 [Lv40-45] / Shield: Wingull 30, Tentacool 28, Wailmer 20, Fletchinder 15, Skrelp 5, Gyarados 1, Dragalge 1 [Lv40-45]
  - fog: Sword: Wingull 30, Tentacool 27, Wailmer 20, Drifloon 15, Clauncher 5, Gyarados 1, Jellicent 1, Clawitzer 1 [Lv40-45] / Shield: Wingull 30, Tentacool 27, Wailmer 20, Drifloon 15, Skrelp 5, Gyarados 1, Jellicent 1, Dragalge 1 [Lv40-45]

### HONEYCALM SEA
- **Grass**
  - Tentacool 100 [Lv43-48]
- **Fishing**
  - Magikarp 60, Wishiwashi 40 [Lv43-48]
- **Sharpedo**
  - Sharpedo 100 [Lv40-45]
- **Water**
  - clear/sand: Sword: Wingull 30, Tentacool 28, Wailmer 20, Mantyke 15, Clauncher 5, Gyarados 1, Clawitzer 1 [Lv40-45] / Shield: Wingull 30, Tentacool 28, Wailmer 20, Mantyke 15, Skrelp 5, Gyarados 1, Dragalge 1 [Lv40-45]
  - overcast: Sword: Wingull 30, Tentacool 27, Wailmer 20, Tentacruel 15, Clauncher 5, Gyarados 1, Jellicent 1, Clawitzer 1 [Lv40-45] / Shield: Wingull 30, Tentacool 27, Wailmer 20, Tentacruel 15, Skrelp 5, Gyarados 1, Jellicent 1, Dragalge 1 [Lv40-45]
  - rain: Sword: Wingull 30, Tentacool 28, Wailmer 20, Pelipper 15, Clauncher 5, Gyarados 1, Clawitzer 1 [Lv40-45] / Shield: Wingull 30, Tentacool 28, Wailmer 20, Pelipper 15, Skrelp 5, Gyarados 1, Dragalge 1 [Lv40-45]
  - thunder: Sword: Wingull 30, Tentacool 21, Wailmer 16, Pelipper 15, Chinchou 10, Clauncher 5, Gyarados 1, Lanturn 1, Clawitzer 1 [Lv40-45] / Shield: Wingull 30, Tentacool 21, Wailmer 16, Pelipper 15, Chinchou 10, Skrelp 5, Gyarados 1, Lanturn 1, Dragalge 1 [Lv40-45]
  - sun: Sword: Wingull 30, Tentacool 28, Wailmer 20, Fletchinder 15, Clauncher 5, Gyarados 1, Clawitzer 1 [Lv40-45] / Shield: Wingull 30, Tentacool 28, Wailmer 20, Fletchinder 15, Skrelp 5, Gyarados 1, Dragalge 1 [Lv40-45]
  - fog: Sword: Wingull 30, Tentacool 27, Wailmer 20, Drifloon 15, Clauncher 5, Gyarados 1, Jellicent 1, Clawitzer 1 [Lv40-45] / Shield: Wingull 30, Tentacool 27, Wailmer 20, Drifloon 15, Skrelp 5, Gyarados 1, Jellicent 1, Dragalge 1 [Lv40-45]
- **In the Water - Wandering**
  - clear/overcast/rain/sun/sand/fog: Seadra [Lv45]
  - thunder: Kingdra [Lv60]

### HULBURY
  - [Main Area]
- **Fishing**
  - Arrokuda 50, Chewtle 15, Chinchou 20, Basculin 10, Wishiwashi 5 [Lv20-24]

### INSULAR SEA
- **Islets, more** (the game's data; rates and weather unsure)
  - Chansey, Blissey [Lv40-45]
- **Grass**
  - Blipbug 30, Wingull 30, Exeggcute 30, Happiny 10 [Lv43-48]
- **Berry tree**
  - Skwovet 70, Applin 30 [Lv43-48]
- **Fishing**
  - Magikarp 60, Wishiwashi 40 [Lv43-48]
- **Sharpedo**
  - Sharpedo 100 [Lv40-45]
- **Roaming strong**
  - clear/sand: Exeggutor [Lv50]
  - overcast: Zoroark (Lv50), Pelipper (Lv45)
  - rain: Exeggutor (Lv50), Pelipper (Lv45)
  - thunder: Magnezone (Lv50), Pelipper (Lv45)
  - sun: Volcarona, Exeggutor [Lv50]
  - fog: Alakazam, Comfey [Lv50]
- **Water**
  - clear/sand: Sword: Wingull 30, Tentacool 28, Horsea 20, Mantyke 15, Clauncher 5, Gyarados 1, Clawitzer 1 [Lv40-45] / Shield: Wingull 30, Tentacool 28, Horsea 20, Mantyke 15, Skrelp 5, Gyarados 1, Dragalge 1 [Lv40-45]
  - overcast: Sword: Wingull 30, Tentacool 27, Horsea 20, Tentacruel 15, Clauncher 5, Gyarados 1, Jellicent 1, Clawitzer 1 [Lv40-45] / Shield: Wingull 30, Tentacool 27, Horsea 20, Tentacruel 15, Skrelp 5, Gyarados 1, Jellicent 1, Dragalge 1 [Lv40-45]
  - rain: Sword: Wingull 30, Tentacool 28, Horsea 20, Pelipper 15, Clauncher 5, Gyarados 1, Clawitzer 1 [Lv40-45] / Shield: Wingull 30, Tentacool 28, Horsea 20, Pelipper 15, Skrelp 5, Gyarados 1, Dragalge 1 [Lv40-45]
  - thunder: Sword: Wingull 30, Tentacool 21, Horsea 16, Pelipper 15, Chinchou 10, Clauncher 5, Gyarados 1, Lanturn 1, Clawitzer 1 [Lv40-45] / Shield: Wingull 30, Tentacool 21, Horsea 16, Pelipper 15, Chinchou 10, Skrelp 5, Gyarados 1, Lanturn 1, Dragalge 1 [Lv40-45]
  - sun: Sword: Wingull 30, Tentacool 28, Horsea 20, Fletchinder 15, Clauncher 5, Gyarados 1, Clawitzer 1 [Lv40-45] / Shield: Wingull 30, Tentacool 28, Horsea 20, Fletchinder 15, Skrelp 5, Gyarados 1, Dragalge 1 [Lv40-45]
  - fog: Sword: Wingull 30, Tentacool 27, Horsea 20, Drifloon 15, Clauncher 5, Gyarados 1, Jellicent 1, Clawitzer 1 [Lv40-45] / Shield: Wingull 30, Tentacool 27, Horsea 20, Drifloon 15, Skrelp 5, Gyarados 1, Jellicent 1, Dragalge 1 [Lv40-45]

### LAKE OF OUTRAGE
- **Berry tree**
  - Greedent 95, Cherubi 5 [Lv50-52]
- **Fishing**
  - Barraskewda 50, Lanturn 35, Qwilfish 10, Gyarados 5 [Lv50-52]
- **Overworld**
  - clear: Sword: Beheeyem 32, Golurk 20, Braviary 25, Sigilyph 13, Ditto 10 [Lv55-58] / Shield: Beheeyem 32, Golurk 20, Mandibuzz 25, Sigilyph 13, Ditto 10 [Lv55-58]
  - overcast: Garbodor 30, Drapion 24, Golurk 20, Weezing 13, Hitmontop 2, Ditto 10, Drakloak 1 [Lv55-58]
  - rain: Seismitoad 30, Araquanid 25, Golurk 20, Golisopod 12, Drakloak 1, Ditto 10, Rotom 2 [Lv55-58]
  - thunder: Sword: Galvantula 30, Noivern 27, Golurk 20, Drakloak 2, Haxorus 5, Morpeko 4, Rotom 2, Ditto 10 [Lv55-58] / Shield: Galvantula 32, Noivern 29, Golurk 20, Drakloak 2, Morpeko 4, Haxorus 1, Rotom 2, Ditto 10 [Lv55-58]
  - snow: Glalie 25, Vanilluxe 25, Golurk 20, Abomasnow 15, Bergmite 5, Ditto 10 [Lv55-58]
  - blizzard: Klinklang 30, Bisharp 25, Vanilluxe 20, Golurk 13, Copperajah 2, Ditto 10 [Lv55-58]
  - sun: Sword: Ninetales 25, Durant 25, Golurk 20, Lampent 14, Heatmor 5, Flygon 1, Ditto 10 [Lv55-58] / Shield: Arcanine 25, Heatmor 25, Golurk 20, Lampent 10, Durant 5, Flygon 5, Ditto 10 [Lv55-58]
  - sand: Sword: Excadrill 35, Boldore 30, Golurk 23, Zweilous 2, Ditto 10 [Lv55-58] / Shield: Excadrill 35, Boldore 30, Golurk 23, Pupitar 2, Ditto 10 [Lv55-58]
  - fog: Sword: Wobbuffet 30, Hatterene 25, Golurk 20, Gothitelle 13, Drakloak 2, Ditto 10 [Lv55-58] / Shield: Wobbuffet 30, Hatterene 25, Golurk 20, Reuniclus 13, Drakloak 2, Ditto 10 [Lv55-58]
- **Grass**
  - clear: Corviknight 40, Obstagoon 25, Bewear 20, Orbeetle 13, Ditto 2 [Lv50-52]
  - overcast: Sword: Skuntank 33, Grimmsnarl 25, Corviknight 20, Pangoro 10, Falinks 6, Dreepy 1, Jangmo-o 5 [Lv50-52] / Shield: Skuntank 30, Grimmsnarl 25, Corviknight 20, Pangoro 13, Falinks 6, Dreepy 1, Larvitar 5 [Lv50-52]
  - rain: Sword: Pelipper 38, Cramorant 25, Corviknight 20, Quagsire 13, Barbaracle 2, Deino 2 [Lv50-52] / Shield: Pelipper 38, Cramorant 25, Corviknight 20, Quagsire 13, Barbaracle 2, Goomy 2 [Lv50-52]
  - thunder: Sword: Boltund 35, Drednaw 23, Corviknight 20, Jellicent 16, Zweilous 2, Dreepy 2, Hakamo-o 2 [Lv50-52] / Shield: Boltund 38, Drednaw 25, Corviknight 15, Jellicent 16, Drampa 2, Sliggoo 2, Dreepy 2 [Lv50-52]
  - snow: Sword: Snom 40, Piloswine 25, Corviknight 20, Mr. Mime 13, Obstagoon 2 [Lv50-52] / Shield: Snom 40, Piloswine 25, Corviknight 20, Mr. Mime 13, Eiscue 2 [Lv50-52]
  - blizzard: Sword: Perrserker 40, Doublade 25, Corviknight 20, Togedemaru 13, Duraludon 2 [Lv50-52] / Shield: Perrserker 40, Doublade 25, Corviknight 15, Togedemaru 13, Duraludon 2, Eiscue 5 [Lv50-52]
  - sun: Sword: Rhydon 33, Coalossal 25, Corviknight 20, Sandaconda 13, Turtonator 2, Stonjourner 2, Jangmo-o 5 [Lv50-52] / Shield: Rhydon 35, Coalossal 25, Corviknight 20, Sandaconda 15, Larvitar 5 [Lv50-52]
  - sand: Sword: Dugtrio 40, Hippowdon 25, Corviknight 20, Stunfisk 10, Stonjourner 5 [Lv50-52] / Shield: Dugtrio 40, Hippowdon 25, Corviknight 21, Stunfisk 10, Obstagoon 2, Pupitar 2 [Lv50-52]
  - fog: Claydol 35, Bronzong 25, Corviknight 23, Indeedee 14, Gardevoir 1, Dreepy 2 [Lv50-52]
- **Roaming strong**
  - clear: Sword: Leafeon (Lv56), Gardevoir (Lv56), Hatterene (Lv65), Grapploct (Lv56) / Shield: Leafeon, Gardevoir, Hatterene [Lv?]
  - overcast: Sword: Espeon (Lv56), Shiinotic (Lv56), Hatterene (Lv65), Grapploct (Lv56) / Shield: Espeon, Shiinotic, Hatterene [Lv?]
  - rain: Sword: Vaporeon (Lv56), Shiinotic (Lv56), Hatterene (Lv65), Grapploct (Lv56) / Shield: Vaporeon, Shiinotic, Hatterene [Lv?]
  - thunder: Sword: Jolteon (Lv56), Gardevoir (Lv56), Hatterene (Lv65), Grapploct (Lv56), Shiinotic (Lv56) / Shield: Jolteon, Gardevoir, Hatterene [Lv?]
  - snow/blizzard: Sword: Glaceon (Lv56), Avalugg (Lv56), Hatterene (Lv65), Grapploct (Lv56) / Shield: Glaceon, Avalugg, Hatterene [Lv?]
  - sun: Sword: Flareon (Lv56), Chandelure (Lv56), Hatterene (Lv65), Grapploct (Lv56) / Shield: Flareon, Chandelure, Hatterene [Lv?]
  - sand: Sword: Umbreon (Lv56), Rhydon (Lv56), Hatterene (Lv65), Grapploct (Lv56) / Shield: Umbreon, Rhydon, Hatterene [Lv?]
  - fog: Sylveon, Gardevoir, Hatterene [Lv?]
- **Water**
  - clear/thunder: Mantyke 65, Mantine 30, Barraskewda 5 [Lv40-43]
  - overcast/fog: Mantyke 50, Mantine 45, Barraskewda 5 [Lv40-43]
  - rain: Mantyke 55, Mantine 40, Barraskewda 5 [Lv40-43]
  - snow: Vanillite 50, Mantyke 30, Mantine 15, Barraskewda 5 [Lv40-43]
  - blizzard: Vanillite 65, Mantyke 20, Mantine 10, Barraskewda 5 [Lv40-43]
  - sun: Mantyke 70, Mantine 25, Barraskewda 5 [Lv40-43]
  - sand: Mantyke 60, Mantine 35, Barraskewda 5 [Lv40-43]
- **In the Water - Wandering**
  - clear/thunder: Seaking (Lv46), Gyarados (Lv60), Lapras (Lv56), Lanturn (Lv46), Jellicent (Lv46)
  - overcast: Seaking (Lv46), Gyarados (Lv60), Jellicent (Lv46)
  - rain: Gyarados (Lv60), Lapras (Lv56), Jellicent (Lv46)
  - snow/blizzard: Gyarados (Lv60), Lapras (Lv56), Vanilluxe (Lv56)
  - sun: Seaking (Lv46), Gyarados (Lv60), Pelipper (Lv56), Jellicent (Lv46)
  - sand: Seaking (Lv46), Gyarados (Lv60)
  - fog: Milotic (Lv60), Lapras (Lv56), Seaking (Lv46)

### LAKESIDE CAVE
- **Overworld**
  - Sword: Zubat 20, Aron 20, Carbink 15, Carkol 15, Ferroseed 10, Mawile 10, Noivern 9, Audino 1 [Lv60-65] / Shield: Zubat 20, Aron 20, Carbink 15, Carkol 15, Ferroseed 10, Sableye 10, Noivern 9, Audino 1 [Lv60-65]
- **Roaming strong**
  - clear/overcast/rain/thunder/snow/blizzard/sun/fog: Aggron (Lv68), Ferrothorn (Lv67), Coalossal (Lv68), Lairon (Lv63), Noivern (Lv67)
- **Interactable Pokémon**
  - Sword: - / Shield: Terrakion 7.41 [Lv?]

### LOOP LAGOON
- **Water and air, more** (the game's data; rates and weather unsure)
  - Tentacool, Fletchinder [Lv40-45]
- **Berry tree**
  - Skwovet 70, Applin 30 [Lv19-24]
- **Fishing**
  - Magikarp 50, Shellder 40, Cloyster 10 [Lv19-24]
- **From underground**
  - Sandygast 100 [Lv16-21]
- **Overworld**
  - clear/sand: Clobbopus 56, Wingull 16, Mareanie 16, Pincurchin 5, Dwebble 5, Chansey 2 [Lv16-21]
  - overcast: Clobbopus 36, Inkay 20, Wingull 16, Mareanie 16, Pincurchin 5, Dwebble 5, Chansey 2 [Lv16-21]
  - rain/thunder: Clobbopus 36, Krabby 20, Wingull 16, Mareanie 16, Pincurchin 5, Dwebble 5, Chansey 2 [Lv16-21]
  - sun: Clobbopus 36, Fletchling 20, Wingull 16, Mareanie 16, Pincurchin 5, Dwebble 5, Chansey 2 [Lv16-21]
  - fog: Clobbopus 36, Drifloon 20, Wingull 16, Mareanie 16, Pincurchin 5, Dwebble 5, Blissey 2 [Lv16-21]
- **Grass**
  - clear/sand: Blipbug 30, Clobbopus 30, Wingull 30, Happiny 10 [Lv19-24]
  - overcast: Blipbug 30, Clobbopus 30, Wingull 15, Inkay 15, Happiny 10 [Lv19-24]
  - rain/thunder: Blipbug 30, Clobbopus 30, Wingull 15, Krabby 15, Happiny 10 [Lv19-24]
  - sun: Blipbug 30, Clobbopus 30, Wingull 15, Fletchling 15, Happiny 10 [Lv19-24]
  - fog: Blipbug 30, Clobbopus 30, Wingull 15, Drifloon 15, Happiny 10 [Lv19-24]
- **Roaming strong**
  - clear: Drednaw (Lv30), Pincurchin (Lv22), Grapploct (Lv32), Alakazam (Lv50), Rockruff (Lv40)
  - overcast: Malamar (Lv32), Toxapex (Lv26), Grapploct (Lv32), Palossand (Lv32), Zoroark (Lv50)
  - rain: Malamar (Lv32), Toxapex (Lv26), Pincurchin (Lv22), Alakazam (Lv50), Pelipper (Lv42)
  - thunder: Luxio (Lv30), Pincurchin (Lv22), Magnezone (Lv50), Luxray (Lv50)
  - sun: Drednaw (Lv30), Grapploct (Lv32), Larvesta (Lv40), Talonflame (Lv50)
  - sand: Drednaw (Lv30), Grapploct (Lv32), Palossand (Lv32), Alakazam (Lv50), Larvesta (Lv40)
  - fog: Wigglytuff (Lv32), Toxapex (Lv26), Grapploct (Lv32), Pincurchin (Lv22), Palossand (Lv32), Zoroark (Lv50)
- **In the Water - Wandering**
  - clear: Gyarados (Lv50), Tentacruel (Lv42), Octillery (Lv45)
  - overcast: Tentacruel, Jellicent [Lv42]
  - rain: Cloyster (Lv42), Tentacruel (Lv42), Gyarados (Lv50)
  - thunder: Lanturn (Lv42), Gyarados (Lv50)
  - sun/sand: Tentacruel (Lv42), Octillery (Lv45), Gyarados (Lv50)
  - fog: Jellicent [Lv42]

### MOTOSTOKE
  - [Main Area]
- **Fishing**
  - Magikarp 50, Chewtle 40, Barboach 10 [Lv7-11]
  - [Gym]
- **Roaming strong**
  - Vulpix (Lv24), Litwick (Lv25), Sizzlipede (Lv25)

### MOTOSTOKE OUTSKIRTS
- **Overworld**
  - Sword: Noctowl 40, Sudowoodo 30, Koffing 15, Hatenna 10, Sawk 5 [Lv22-26] / Shield: Noctowl 35, Sudowoodo 30, Koffing 15, Hatenna 10, Throh 5, Salandit 5 [Lv22-26]
- **Grass**
  - Sword: Scraggy 35, Roggenrola 30, Pawniard 20, Chewtle 10, Impidimp 5 [Lv21-24] / Shield: Croagunk 35, Roggenrola 30, Pawniard 20, Chewtle 10, Impidimp 5 [Lv21-24]

### MOTOSTOKE RIVERBANK
- **Berry tree**
  - Greedent 50, Skwovet 35, Cherubi 15 [Lv26-28]
- **Fishing**
  - Arrokuda 50, Basculin 35, Barraskewda 10, Mareanie 5 [Lv26-28]
- **Overworld**
  - clear: Skorupi 40, Gossifleur 25, Wooloo 10, Munchlax 5, Purrloin 20 [Lv26-28]
  - overcast: Sword: Koffing 40, Cutiefly 25, Rookidee 10, Sawk 5, Purrloin 20 [Lv26-28] / Shield: Koffing 40, Cutiefly 25, Rookidee 10, Throh 5, Purrloin 20 [Lv28-30]
  - rain: Skorupi 40, Wimpod 25, Chewtle 10, Dewpider 5, Purrloin 20 [Lv26-28]
  - thunder: Sword: Yamper 40, Mareanie 25, Skorupi 10, Toxel 5, Purrloin 20 [Lv26-28] / Shield: Yamper 40, Skorupi 25, Chewtle 10, Toxel 5, Purrloin 20 [Lv28-30]
  - snow: Sneasel 40, Cutiefly 25, Vanillite 10, Wooloo 5, Purrloin 20 [Lv26-28]
  - blizzard: Sneasel 40, Vanillite 25, Cutiefly 10, Pawniard 5, Purrloin 20 [Lv26-28]
  - sun: Sword: Rhyhorn 40, Skorupi 25, Torkoal 10, Rolycoly 5, Purrloin 20 [Lv26-28] / Shield: Skorupi 30, Salandit 25, Torkoal 20, Rolycoly 10, Rhyhorn 5, Purrloin 10 [Lv28-30]
  - sand: Skorupi 20, Sudowoodo 25, Rolycoly 10, Rhyhorn 25, Purrloin 20 [Lv26-28]
  - fog: Clefairy 40, Wobbuffet 25, Cutiefly 10, Duskull 5, Purrloin 20 [Lv26-28]
- **Grass**
  - clear: Corvisquire 35, Noctowl 30, Eldegoss 20, Dubwool 10, Sigilyph 5 [Lv26-28]
  - overcast: Skorupi 35, Corvisquire 30, Noctowl 20, Dubwool 10, Sigilyph 5 [Lv26-28]
  - rain: Sword: Karrablast 35, Binacle 30, Corvisquire 20, Shelmet 10, Sigilyph 5 [Lv26-28] / Shield: Shelmet 35, Binacle 30, Corvisquire 20, Karrablast 10, Sigilyph 5 [Lv26-28]
  - thunder: Shellos 35, Wimpod 30, Boltund 20, Corvisquire 10, Sigilyph 5 [Lv26-28]
  - snow: Sneasel 35, Vanillite 30, Corvisquire 20, Noctowl 10, Sigilyph 5 [Lv26-28]
  - blizzard: Pawniard 35, Sneasel 30, Corvisquire 20, Ferroseed 10, Sigilyph 5 [Lv26-28]
  - sun: Rhyhorn 35, Litwick 30, Corvisquire 20, Noctowl 10, Sigilyph 5 [Lv26-28]
  - sand: Rhyhorn 35, Onix 30, Noctowl 20, Corvisquire 10, Sigilyph 5 [Lv26-28]
  - fog: Espurr 35, Elgyem 30, Corvisquire 20, Noctowl 10, Sigilyph 5 [Lv26-28]
- **Roaming strong**
  - clear: Snorlax (Lv36), Drapion (Lv40), Sigilyph (Lv36), Conkeldurr (Lv55), Eldegoss (Lv65)
  - overcast: Snorlax (Lv36), Ribombee (Lv40), Sigilyph (Lv36), Conkeldurr (Lv55), Eldegoss (Lv65)
  - rain/thunder: Snorlax (Lv36), Drapion (Lv40), Sigilyph (Lv36), Corviknight (Lv40), Conkeldurr (Lv55), Eldegoss (Lv65)
  - snow/blizzard: Snorlax (Lv36), Ribombee (Lv40), Sigilyph (Lv36), Corviknight (Lv40), Conkeldurr (Lv55), Eldegoss (Lv65)
  - sun: Snorlax (Lv36), Drapion (Lv40), Sigilyph (Lv36), Corviknight (Lv40), Rhydon (Lv55), Eldegoss (Lv65)
  - sand: Snorlax (Lv36), Ribombee (Lv40), Sigilyph (Lv36), Corviknight (Lv40), Rhydon (Lv55), Eldegoss (Lv65)
  - fog: Clefable (Lv36), Ribombee (Lv40), Sigilyph (Lv36), Conkeldurr (Lv55), Eldegoss (Lv65)
- **Water**
  - clear: Basculin 65, Arrokuda 30, Mantyke 5 [Lv40-43]
  - overcast/fog: Basculin 50, Arrokuda 45, Mantyke 5 [Lv40-43]
  - rain: Basculin 55, Arrokuda 40, Mantyke 5 [Lv40-43]
  - thunder: Arrokuda 65, Basculin 30, Mantyke 5 [Lv40-43]
  - snow: Vanillite 50, Basculin 30, Arrokuda 15, Mantyke 5 [Lv40-43]
  - blizzard: Vanillite 65, Arrokuda 20, Basculin 10, Mantyke 5 [Lv40-43]
  - sun: Basculin 70, Arrokuda 25, Mantyke 5 [Lv40-43]
  - sand: Arrokuda 60, Basculin 35, Mantyke 5 [Lv40-43]
- **In the Water - Wandering**
  - clear/overcast/rain/thunder/snow/blizzard/sun/sand/fog: Wailmer [Lv56]

### NORTH LAKE MILOCH
- **Berry tree**
  - Skwovet 50, Cherubi 50 [Lv14-16]
- **Fishing**
  - Magikarp 58, Barboach 40, Basculin 2 [Lv14-16]
- **Overworld**
  - clear: Stunky 50, Bunnelby 30, Gloom 20 [Lv26-28]
  - overcast: Stunky 55, Purrloin 35, Gloom 10 [Lv26-28]
  - rain: Palpitoad 50, Purrloin 30, Gloom 20 [Lv26-28]
  - thunder: Palpitoad 60, Gloom 30, Purrloin 10 [Lv26-28]
  - snow: Vanillite 60, Purrloin 25, Snorunt 10, Delibird 5 [Lv26-28]
  - blizzard: Vanillite 60, Klink 25, Snorunt 10, Purrloin 5 [Lv26-28]
  - sun: Sword: Stunky 60, Bunnelby 25, Dwebble 10, Vulpix 5 [Lv26-28] / Shield: Stunky 60, Bunnelby 25, Dwebble 10, Growlithe 5 [Lv26-28]
  - sand: Golett 60, Stunky 25, Bunnelby 10, Dwebble 5 [Lv26-28]
  - fog: Drifloon 60, Stunky 28, Purrloin 10, Ralts 2 [Lv26-28]
- **Grass**
  - clear: Stunky 40, Stufful 30, Pidove 20, Diggersby 10 [Lv14-16]
  - overcast: Stunky 40, Machop 30, Stufful 20, Gastly 10 [Lv14-16]
  - rain: Tympole 40, Grubbin 30, Stunky 20, Stufful 10 [Lv14-16]
  - thunder: Grubbin 40, Joltik 30, Stunky 20, Stufful 10 [Lv14-16]
  - snow: Snorunt 40, Snover 30, Stunky 20, Stufful 10 [Lv14-16]
  - blizzard: Delibird 40, Snover 30, Stunky 20, Snorunt 10 [Lv14-15]
  - sun: Mudbray 40, Stunky 30, Baltoy 20, Stufful 10 [Lv14-16]
  - sand: Dwebble 40, Baltoy 30, Stunky 20, Mudbray 10 [Lv14-16]
  - fog: Natu 45, Stufful 30, Stunky 20, Ralts 5 [Lv14-16]
- **Roaming strong**
  - clear: Corviknight (Lv50), Lucario (Lv36), Xatu (Lv26), Liepard (Lv28), Boltund (Lv65)
  - overcast: Corviknight (Lv50), Seismitoad (Lv36), Xatu (Lv26), Liepard (Lv28), Boltund (Lv65)
  - rain: Corviknight (Lv50), Skuntank (Lv36), Pelipper (Lv26), Liepard (Lv28), Boltund (Lv65)
  - thunder: Corviknight (Lv50), Seismitoad (Lv36), Pelipper (Lv26), Liepard (Lv28), Boltund (Lv65)
  - snow/blizzard: Corviknight (Lv50), Vanillish (Lv36), Xatu (Lv26), Liepard (Lv28), Boltund (Lv65)
  - sun/sand: Corviknight (Lv50), Skuntank (Lv36), Xatu (Lv26), Liepard (Lv28), Boltund (Lv65)
  - fog: Corviknight (Lv50), Drifblim (Lv36), Xatu (Lv26), Liepard (Lv28), Boltund (Lv65)
- **Water**
  - clear: Frillish 60, Wingull 25, Drifloon 10, Barboach 5 [Lv42-45]
  - overcast: Wingull 60, Frillish 25, Barboach 10, Drifloon 5 [Lv42-45]
  - rain: Barboach 60, Goldeen 28, Wingull 10, Frillish 2 [Lv42-45]
  - thunder: Goldeen 60, Drifloon 25, Frillish 10, Barboach 5 [Lv42-45]
  - snow: Vanillite 60, Frillish 25, Wingull 10, Drifloon 5 [Lv42-45]
  - blizzard: Vanillite 60, Drifloon 25, Frillish 10, Barboach 5 [Lv42-45]
  - sun: Barboach 60, Drifloon 25, Frillish 10, Wingull 5 [Lv42-45]
  - sand: Barboach 60, Goldeen 25, Frillish 10, Drifloon 5 [Lv42-45]
  - fog: Frillish 60, Barboach 25, Drifloon 10, Wingull 5 [Lv42-45]
- **In the Water - Wandering**
  - clear: Lapras (Lv56), Whiscash (Lv46), Jellicent (Lv46)
  - overcast: Gyarados (Lv56), Whiscash (Lv46), Jellicent (Lv46)
  - rain: Lapras (Lv56), Pelipper (Lv36), Seaking (Lv46), Jellicent (Lv46)
  - thunder: Lapras (Lv56), Seaking (Lv46), Whiscash (Lv46), Jellicent (Lv46)
  - snow/blizzard: Lapras (Lv56), Vanillish (Lv36)
  - sun: Pelipper (Lv36), Pelipper (Lv56), Whiscash (Lv46)
  - sand: Gyarados (Lv56), Seaking (Lv46), Whiscash (Lv46)
  - fog: Lapras (Lv56), Jellicent (Lv46)

### OLD CEMETERY
- **Overworld**
  - clear: Nidoran♀ 35, Nidoran♂ 35, Sinistea 20, Drakloak 9, Audino 1 [Lv60-65]
  - overcast: Nidoran♀ 20, Nidoran♂ 20, Sinistea 20, Lampent 15, Phantump 15, Drakloak 9, Audino 1 [Lv60-65]
  - rain: Nidoran♀ 25, Nidoran♂ 25, Araquanid 20, Sinistea 20, Drakloak 9, Audino 1 [Lv60-65]
  - thunder: Nidoran♀ 20, Nidoran♂ 20, Sinistea 20, Araquanid 10, Galvantula 10, Electabuzz 10, Drakloak 9, Audino 1 [Lv60-65]
  - snow: Nidoran♀ 20, Nidoran♂ 20, Sinistea 20, Cryogonal 15, Vanillish 15, Drakloak 9, Audino 1 [Lv60-65]
  - blizzard: Nidoran♀ 20, Nidoran♂ 20, Sinistea 21, Cryogonal 12, Vanillish 12, Drakloak 9, Absol 5, Audino 1 [Lv60-65]
  - sun: Nidoran♀ 25, Nidoran♂ 25, Sinistea 20, Magmar 10, Drakloak 9, Heatmor 5, Durant 5, Audino 1 [Lv60-65]
  - fog: Sword: Nidoran♀ 22, Nidoran♂ 22, Sinistea 21, Hattrem 10, Lampent 10, Drakloak 9, Mimikyu 5, Audino 1 [Lv60-65] / Shield: Sinistea 21, Nidoran♀ 17, Nidoran♂ 17, Hattrem 10, Lampent 10, Ponyta 10, Drakloak 9, Mimikyu 5, Audino 1 [Lv60-65]
- **Grass**
  - clear: Mime Jr. 20, Nidoran♀ 20, Nidoran♂ 20, Karrablast 20, Sinistea 20 [Lv60-65]
  - overcast: Phantump 18, Sinistea 18, Mime Jr. 16, Nidoran♀ 16, Nidoran♂ 16, Karrablast 16 [Lv60-65]
  - rain: Dewpider 18, Sinistea 18, Mime Jr. 16, Nidoran♀ 16, Nidoran♂ 16, Karrablast 16 [Lv60-65]
  - thunder: Dewpider 15, Elekid 15, Mime Jr. 14, Nidoran♀ 14, Nidoran♂ 14, Karrablast 14, Sinistea 14 [Lv60-65]
  - snow/blizzard: Vanillite 18, Sinistea 18, Mime Jr. 16, Nidoran♀ 16, Nidoran♂ 16, Karrablast 16 [Lv60-65]
  - sun: Magby 18, Sinistea 18, Mime Jr. 16, Nidoran♀ 16, Nidoran♂ 16, Karrablast 16 [Lv60-65]
  - fog: Hatenna 18, Sinistea 18, Mime Jr. 16, Nidoran♀ 16, Nidoran♂ 16, Karrablast 16 [Lv60-65]
- **Roaming strong**
  - clear/rain/sun: Polteageist (Lv63), Dragapult (Lv65)
  - overcast: Trevenant (Lv63), Dragapult (Lv65)
  - thunder: Dragapult (Lv65), Polteageist (Lv63)
  - snow: Froslass, Dragapult [Lv65]
  - blizzard: Polteageist (Lv63), Froslass (Lv65)
  - fog: Sword: Mimikyu (Lv62), Polteageist (Lv63) / Shield: Rapidash (Lv67), Polteageist (Lv63), Mimikyu (Lv62)

### PATH TO THE PEAK
- **Overworld**
  - clear/sun: Frosmoth 70, Snom 19, Druddigon 10, Audino 1 [Lv60-65]
  - overcast: Frosmoth 70, Snom 19, Swablu 10, Audino 1 [Lv60-65]
  - snow/fog: Frosmoth 80, Snom 19, Audino 1 [Lv60-65]
  - blizzard: Frosmoth 70, Snom 19, Absol 10, Audino 1 [Lv60-65]
- **Roaming strong**
  - clear: Frosmoth, Druddigon [Lv65]
  - overcast: Frosmoth, Altaria [Lv65]
  - snow/fog: Frosmoth [Lv65]
  - blizzard: Frosmoth (Lv65), Absol (Lv67)
  - sun: Sword: Frosmoth (Lv65), Salamence (Lv68) / Shield: Frosmoth (Lv65), Garchomp (Lv68)

### POTBOTTOM DESERT
- **Overworld**
  - clear/thunder: Sword: Sandile 56, Rhyhorn 32, Torkoal 5, Rufflet 5, Chansey 2 [Lv19-24] / Shield: Sandile 56, Rhyhorn 32, Torkoal 5, Vullaby 5, Chansey 2 [Lv10-15]
  - overcast: Sword: Sandile 36, Rhyhorn 32, Pawniard 10, Jangmo-o 10, Torkoal 5, Rufflet 5, Chansey 2 [Lv19-24] / Shield: Sandile 36, Rhyhorn 32, Pawniard 20, Torkoal 5, Vullaby 5, Chansey 2 [Lv10-15]
  - rain: Sword: Sandile 36, Rhyhorn 32, Shinx 20, Torkoal 5, Rufflet 5, Chansey 2 [Lv19-24] / Shield: Sandile 36, Rhyhorn 32, Shinx 20, Torkoal 5, Vullaby 5, Chansey 2 [Lv10-15]
  - sun: Sword: Sandile 36, Rhyhorn 32, Fletchling 20, Torkoal 5, Rufflet 5, Chansey 2 [Lv19-24] / Shield: Sandile 36, Rhyhorn 32, Fletchling 20, Torkoal 5, Vullaby 5, Chansey 2 [Lv10-15]
  - sand: Sword: Sandile 36, Rhyhorn 32, Silicobra 10, Scraggy 10, Torkoal 5, Rufflet 5, Chansey 2 [Lv19-24] / Shield: Sandile 36, Rhyhorn 32, Silicobra 20, Torkoal 5, Vullaby 5, Chansey 2 [Lv10-15]
  - fog: Sword: Sandile 56, Rhyhorn 32, Torkoal 5, Rufflet 5, Blissey 2 [Lv19-24] / Shield: Sandile 56, Rhyhorn 32, Torkoal 5, Vullaby 5, Blissey 2 [Lv10-15]
- **Roaming strong**
  - clear: Sword: Rhyperior (Lv50), Marowak (Lv42), Rhydon (Lv42), Sandaconda (Lv42), Braviary (Lv42) / Shield: Rhyperior (Lv50), Marowak (Lv42), Rhydon (Lv42), Sandaconda (Lv42), Mandibuzz (Lv42)
  - overcast/rain/thunder: Sword: Krookodile (Lv50), Krokorok (Lv42), Braviary (Lv42) / Shield: Krookodile (Lv50), Krokorok (Lv42), Mandibuzz (Lv42)
  - sun: Sword: Rhyperior (Lv50), Marowak (Lv42), Torkoal (Lv42), Sandaconda (Lv42), Rhydon (Lv42), Braviary (Lv42), Volcarona (Lv42) / Shield: Rhyperior (Lv50), Marowak (Lv42), Torkoal (Lv42), Sandaconda (Lv42), Rhydon (Lv42), Mandibuzz (Lv42), Volcarona (Lv42)
  - sand: Sword: Rhyperior (Lv50), Sandslash (Lv42), Rhydon (Lv42), Braviary (Lv42) / Shield: Rhyperior (Lv50), Sandslash (Lv42), Rhydon (Lv42), Mandibuzz (Lv42)
  - fog: Sword: Rhyperior (Lv50), Marowak (Lv42), Torkoal (Lv42), Sandaconda (Lv42), Braviary (Lv42) / Shield: Rhyperior (Lv50), Marowak (Lv42), Torkoal (Lv42), Sandaconda (Lv42), Mandibuzz (Lv42)

### ROARING-SEA CAVES
- **Overworld**
  - Sword: Zubat 40, Carbink 24, Piloswine 20, Deino 10, Riolu 5, Audino 1 [Lv60-65] / Shield: Zubat 40, Carbink 24, Piloswine 20, Larvitar 10, Riolu 5, Audino 1 [Lv60-65]
- **Roaming strong**
  - clear/overcast/rain/thunder/snow/blizzard/sun/fog: Sword: Zubat (Lv63), Lucario (Lv67), Golbat (Lv65), Hydreigon (Lv68), Omastar (Lv68) / Shield: Zubat (Lv63), Lucario (Lv67), Golbat (Lv65), Tyranitar (Lv68), Kabutops (Lv68)
- **Water**
  - clear/overcast/rain/thunder/sun/fog: Sword: Barboach 25, Basculin 25, Magikarp 25, Omanyte 24, Feebas 1 [Lv60-65] / Shield: Barboach 25, Basculin 25, Magikarp 25, Kabuto 24, Feebas 1 [Lv60-65]
  - snow/blizzard: Sword: Barboach 20, Basculin 20, Magikarp 20, Omanyte 20, Vanillish 19, Feebas 1 [Lv60-65] / Shield: Barboach 20, Basculin 20, Magikarp 20, Kabuto 20, Vanillish 19, Feebas 1 [Lv60-65]

### ROLLING FIELDS
  - [Main Area]
- **Berry tree**
  - Skwovet 80, Cherubi 20 [Lv7-10]
- **Overworld**
  - clear: Combee 60, Bunnelby 25, Metapod 10, Tyrogue 5 [Lv7-10]
  - overcast: Bunnelby 60, Tyrogue 28, Metapod 10, Ralts 2 [Lv7-10]
  - rain: Wingull 60, Bunnelby 25, Metapod 10, Tyrogue 5 [Lv7-10]
  - thunder: Electrike 60, Wingull 25, Metapod 10, Tyrogue 5 [Lv7-10]
  - snow: Vanillite 60, Bunnelby 25, Metapod 10, Tyrogue 5 [Lv7-10]
  - blizzard: Delibird 60, Vanillite 25, Metapod 10, Tyrogue 5 [Lv7-10]
  - sun: Sword: Vulpix 60, Bunnelby 25, Metapod 10, Tyrogue 5 [Lv7-10] / Shield: Growlithe 60, Bunnelby 25, Metapod 10, Tyrogue 5 [Lv7-10]
  - sand: Baltoy 60, Bunnelby 25, Metapod 10, Tyrogue 5 [Lv7-10]
  - fog: Ralts 60, Bunnelby 25, Metapod 10, Tyrogue 5 [Lv7-10]
- **Grass**
  - clear: Sword: Bunnelby 40, Minccino 35, Bounsweet 20, Metapod 5 [Lv7-9] / Shield: Bunnelby 40, Minccino 40, Bounsweet 20 [Lv7-10]
  - overcast: Oddish 40, Budew 35, Bunnelby 20, Metapod 5 [Lv7-9]
  - rain: Sword: Nuzleaf 40, Wingull 35, Bunnelby 20, Metapod 5 [Lv7-9] / Shield: Lotad 40, Wingull 35, Bunnelby 20, Metapod 5 [Lv7-10]
  - thunder: Joltik 40, Electrike 35, Bunnelby 20, Metapod 5 [Lv7-9]
  - snow: Vanillite 40, Swinub 35, Bunnelby 20, Minccino 5 [Lv7-9]
  - blizzard: Swinub 40, Delibird 35, Snorunt 20, Bunnelby 5 [Lv7-9]
  - sun: Sword: Baltoy 40, Mudbray 35, Vulpix 20, Bunnelby 5 [Lv7-9] / Shield: Baltoy 40, Mudbray 35, Growlithe 20, Bunnelby 5 [Lv7-10]
  - sand: Dwebble 40, Baltoy 35, Golett 20, Bunnelby 5 [Lv7-9]
  - fog: Munna 40, Natu 35, Bunnelby 20, Metapod 5 [Lv7-9]
- **Roaming strong**
  - clear: Onix (Lv26), Roselia (Lv15), Pangoro (Lv32), Vespiquen (Lv26), Ninjask (Lv15), Diggersby (Lv15), Mudsdale (Lv31), Dubwool (Lv36)
  - overcast: Onix (Lv26), Roselia (Lv15), Pangoro (Lv32), Ninjask (Lv15), Diggersby (Lv15), Mudsdale (Lv31), Dubwool (Lv36)
  - rain: Onix (Lv26), Roselia (Lv15), Pangoro (Lv32), Pelipper (Lv26), Ninjask (Lv15), Diggersby (Lv15), Haunter (Lv31), Dubwool (Lv36)
  - thunder: Onix (Lv26), Pikachu (Lv15), Pangoro (Lv32), Manectric (Lv26), Ninjask (Lv15), Diggersby (Lv15), Haunter (Lv31), Dubwool (Lv36)
  - snow: Onix (Lv26), Roselia (Lv15), Piloswine (Lv32), Diggersby (Lv26), Ninjask (Lv15), Dubwool (Lv36)
  - blizzard: Onix (Lv26), Mime Jr. (Lv15), Piloswine (Lv32), Diggersby (Lv26), Ninjask (Lv15), Dubwool (Lv36)
  - sun: Onix (Lv26), Roselia (Lv15), Pangoro (Lv32), Diggersby (Lv26), Ninjask (Lv15), Mudsdale (Lv31), Dubwool (Lv36)
  - sand: Onix (Lv26), Roselia (Lv15), Crustle (Lv34), Diggersby (Lv26), Ninjask (Lv15), Mudsdale (Lv31), Dubwool (Lv36)
  - fog: Onix (Lv26), Roselia (Lv15), Gardevoir (Lv32), Kirlia (Lv26), Ninjask (Lv15), Diggersby (Lv15), Mudsdale (Lv31), Dubwool (Lv36)
- **Sky**
  - clear/overcast/fog: Butterfree 75, Pidove 25 [Lv7-10]
  - rain/thunder/snow/blizzard/sun/sand: Pidove 75, Butterfree 25 [Lv7-10]
- **From underground**
  - clear/rain/thunder/snow/blizzard/fog: Sword: - / Shield: Diglett 80, Roggenrola 20 [Lv8-10]
  - overcast/sun/sand: Sword: - / Shield: Roggenrola 80, Diglett 20 [Lv8-10]
  - [Area 2]
- **Overworld**
  - clear: Pancham 60, Combee 25, Metapod 10, Tyrogue 5 [Lv7-10]
  - overcast: Pancham 60, Tyrogue 28, Metapod 10, Ralts 2 [Lv7-10]
  - rain: Pancham 60, Wingull 25, Metapod 10, Tyrogue 5 [Lv7-10]
  - thunder: Pancham 60, Electrike 25, Metapod 10, Tyrogue 5 [Lv7-10]
  - snow/blizzard: Pancham 60, Vanillite 25, Metapod 10, Tyrogue 5 [Lv7-10]
  - sun: Sword: Pancham 60, Vulpix 25, Metapod 10, Tyrogue 5 [Lv7-10] / Shield: Pancham 60, Growlithe 25, Metapod 10, Tyrogue 5 [Lv7-10]
  - sand: Pancham 60, Baltoy 25, Metapod 10, Tyrogue 5 [Lv7-10]
  - fog: Pancham 60, Ralts 25, Metapod 10, Tyrogue 5 [Lv7-10]

### ROUTE 1
- **Overworld**
  - Skwovet 50, Rookidee 30, Wooloo 15, Nickit 5 [Lv3-6]
- **Grass**
  - Skwovet 40, Blipbug 30, Caterpie 15, Grubbin 10, Hoothoot 5 [Lv2-5]

### ROUTE 10
  - [White Hill Station]
- **Overworld**
  - Mr. Mime 30, Cubchoo 30, Snover 20, Glalie 10, Vanilluxe 10 [Lv45-48]
- **Grass**
  - Sword: Klang 30, Vanillish 30, Rhydon 25, Snom 10, Darumaka 5 [Lv43-46] / Shield: Klang 30, Vanillish 35, Rhydon 25, Snom 10 [Lv44-49]
  - [Main Area]
- **Overworld**
  - Mr. Mime 40, Snover 30, Cubchoo 15, Sneasel 14, Duraludon 1 [Lv45-48]
- **Grass**
  - Sword: Vanillish 30, Abomasnow 28, Beartic 25, Snom 10, Darumaka 5, Stonjourner 2 [Lv44-46] / Shield: Vanillish 35, Abomasnow 28, Beartic 25, Snom 10, Eiscue 2 [Lv44-46]
- **Roaming strong**
  - Abomasnow, Beartic [Lv55]

### ROUTE 2
  - [Main Area]
- **Overworld**
  - Skwovet 38, Rookidee 30, Nickit 15, Chewtle 10, Yamper 5, Zigzagoon 2 [Lv5-7]
- **Grass**
  - Sword: Blipbug 40, Rookidee 25, Seedot 20, Purrloin 10, Hoothoot 5 [Lv4-6] / Shield: Blipbug 40, Rookidee 25, Lotad 20, Purrloin 10, Hoothoot 5 [Lv4-6]
- **Roaming strong**
  - Chewtle, Yamper [Lv8]
- **Fishing**
  - Magikarp 80, Chewtle 15, Arrokuda 5 [Lv4-6]
  - [Lake]
- **Roaming strong**
  - Drednaw (Lv50), Lapras (Lv55)
- **Water**
  - Arrokuda 70, Barraskewda 28, Gyarados 2 [Lv38-40]
  - [Lakeside]
- **Overworld**
  - Zigzagoon 50, Blipbug 30, Nickit 15, Yamper 5 [Lv40-43]
- **Grass**
  - Sword: Gossifleur 35, Purrloin 30, Seedot 20, Blipbug 10, Chewtle 5 [Lv37-40] / Shield: Gossifleur 35, Purrloin 30, Lotad 20, Blipbug 10, Chewtle 5 [Lv37-40]
- **Roaming strong**
  - Obstagoon [Lv50]
- **Fishing**
  - Magikarp 59, Chewtle 40, Feebas 1 [Lv37-40]

### ROUTE 3
- **Overworld**
  - Sword: Zigzagoon 38, Gossifleur 30, Vulpix 15, Stunky 10, Trubbish 5, Tyrogue 2 [Lv10-14] / Shield: Zigzagoon 38, Gossifleur 30, Growlithe 15, Stunky 10, Trubbish 5, Tyrogue 2 [Lv10-14]
- **Grass**
  - Rookidee 35, Machop 20, Pancham 20, Mudbray 15, Klink 9, Sizzlipede 1 [Lv8-13]
- **Roaming strong**
  - Corvisquire [Lv18]
- **Berry tree**
  - Skwovet 80, Cherubi 20 [Lv8-13]
- **From underground**
  - Rolycoly 99, Trubbish 1 [Lv10-13]

### ROUTE 4
- **Overworld**
  - Sword: Electrike 30, Meowth 23, Yamper 20, Pumpkaboo 21, Pikachu 5, Eevee 1 [Lv14-16] / Shield: Electrike 30, Meowth 23, Yamper 20, Pumpkaboo 21, Eevee 5, Pikachu 1 [Lv14-16]
- **Grass**
  - Meowth 35, Wooloo 25, Milcery 20, Joltik 10, Cutiefly 5, Budew 4, Ferroseed 1 [Lv13-15]
- **Roaming strong**
  - Diglett [Lv17]
- **Berry tree**
  - Skwovet 100 [Lv13-15]
- **Fishing**
  - Magikarp 70, Chewtle 20, Goldeen 10 [Lv13-15]

### ROUTE 5
- **Overworld**
  - Sword: Stufful 35, Swirlix 30, Minccino 15, Wobbuffet 10, Farfetch'd 5, Drifloon 5 [Lv19-21] / Shield: Stufful 35, Spritzee 30, Minccino 20, Wobbuffet 10, Drifloon 5 [Lv19-21]
- **Grass**
  - Sword: Dottler 26, Espurr 20, Nuzleaf 20, Swirlix 14, Dewpider 5, Applin 10, Nincada 5 [Lv16-18] / Shield: Dottler 26, Espurr 20, Lombre 20, Spritzee 14, Dewpider 5, Applin 10, Nincada 5 [Lv16-18]
- **Roaming strong**
  - Eldegoss [Lv22]
- **Berry tree**
  - Skwovet 100 [Lv16-18]
- **Fishing**
  - Magikarp 70, Chewtle 20, Goldeen 10 [Lv16-18]

### ROUTE 6
- **Overworld**
  - Sword: Yamask 35, Helioptile 29, Dugtrio 20, Maractus 10, Axew 5, Trapinch 1 [Lv29-33] / Shield: Yamask 35, Helioptile 29, Dugtrio 20, Maractus 10, Trapinch 5, Axew 1 [Lv29-33]
- **Grass**
  - Sword: Silicobra 30, Durant 20, Duskull 18, Skorupi 10, Hippopotas 10, Heatmor 5, Torkoal 5, Hawlucha 2 [Lv28-30] / Shield: Silicobra 30, Heatmor 20, Duskull 18, Skorupi 10, Hippopotas 10, Durant 5, Torkoal 5, Hawlucha 2 [Lv28-30]
- **Berry tree**
  - Greedent 100 [Lv28-30]
- **Fishing**
  - Magikarp 70, Drednaw 20, Goldeen 10 [Lv28-30]

### ROUTE 7
- **Overworld**
  - Perrserker 30, Thievul 20, Galvantula 20, Liepard 15, Inkay 10, Morpeko 5 [Lv37-41]
- **Grass**
  - Sword: Toxel 25, Karrablast 25, Corviknight 20, Liepard 10, Meowstic 10, Seismitoad 5, Shelmet 5 [Lv36-40] / Shield: Toxel 25, Shelmet 25, Corviknight 20, Liepard 10, Meowstic 10, Seismitoad 5, Karrablast 5 [Lv36-40]
- **Berry tree**
  - Sword: Greedent 100 [Lv36-40] / Shield: Seismitoad 17.44, Karrablast 17.44, Liepard 15.5, Meowstic 15.5, Corviknight 12.4, Toxel 10.85, Shelmet 10.85 [Lv36-40]

### ROUTE 8
  - [Main Area]
- **Overworld**
  - Sword: Golett 25, Gurdurr 25, Pawniard 20, Boldore 10, Togedemaru 5, Rufflet 10, Solrock 5 [Lv39-41] / Shield: Golett 25, Boldore 25, Pawniard 20, Gurdurr 10, Togedemaru 5, Vullaby 10, Lunatone 5 [Lv39-41]
- **Grass**
  - Sandaconda 30, Rhyhorn 20, Dusclops 15, Haunter 10, Bronzong 10, Hippowdon 8, Drapion 5, Falinks 2 [Lv38-40]
- **Roaming strong**
  - Crustle, Falinks [Lv40]
  - [Steamdrift Way]
- **Overworld**
  - Sword: Snom 40, Snorunt 25, Sneasel 20, Vanillish 10, Sawk 5 [Lv39-43] / Shield: Snom 40, Snorunt 25, Sneasel 20, Vanillish 10, Throh 5 [Lv39-43]
- **Grass**
  - Sword: Snom 40, Sneasel 25, Snover 20, Delibird 10, Darumaka 5 [Lv38-41] / Shield: Snom 40, Sneasel 25, Snover 20, Delibird 15 [Lv38-41]

### ROUTE 9
  - [Main Area]
- **Overworld**
  - Sword: Pelipper 40, Mareanie 35, Gastrodon 15, Jellicent 5, Pyukumuku 5 [Lv41-44] / Shield: Pelipper 40, Jellicent 35, Gastrodon 15, Mareanie 5, Pyukumuku 5 [Lv41-44]
- **Grass**
  - Cramorant 40, Octillery 30, Kingler 25, Pincurchin 5 [Lv38-42]
- **Roaming strong**
  - Glalie [Lv55]
- **Fishing**
  - Octillery 60, Wishiwashi 30, Pyukumuku 10 [Lv38-42]
- **Water**
  - Pelipper 40, Qwilfish 30, Mantyke 25, Jellicent 5 [Lv39-43]
  - [Circhester Bay]
- **Overworld**
  - Sword: Clobbopus 30, Octillery 24, Toxapex 20, Barbaracle 10, Bergmite 15, Dhelmise 1 [Lv39-43] / Shield: Clobbopus 30, Octillery 24, Barbaracle 20, Bergmite 20, Toxapex 5, Dhelmise 1 [Lv39-43]
- **Grass**
  - Cramorant 40, Gastrodon 30, Inkay 25, Pincurchin 5 [Lv39-43]
- **Roaming strong**
  - Grapploct [Lv50]
- **Berry tree**
  - Greedent 100 [Lv39-43]
- **Fishing**
  - Mantyke 50, Wailmer 34, Mantine 10, Wailord 5, Lapras 1 [Lv39-43]
- **Water**
  - Wailmer 40, Remoraid 15, Mantyke 35, Mantine 10 [Lv39-43]
  - [Outer Spikemuth]
- **Grass**
  - Perrserker 40, Thievul 30, Liepard 25, Morpeko 5 [Lv40-44]
- **Berry tree**
  - Greedent 100 [Lv40-44]
- **Overworld**
  - clear: Bergmite 40, Clobbopus 30, Mareanie 24, Toxapex 5, Dhelmise 1 [Lv40-44]
  - overcast/rain/thunder/snow/blizzard/sun/sand/fog: Bergmite 40, Clobbopus 30, Mareanie 24, Jellicent 5, Dhelmise 1 [Lv40-44]

### SLIPPERY SLOPE
- **Berry tree**
  - Skwovet 70, Greedent 30 [Lv60-65]
- **Overworld**
  - clear: Dubwool 30, Snom 25, Piloswine 24, Jynx 10, Amaura 10, Audino 1 [Lv60-65]
  - overcast: Snom 22, Piloswine 22, Swablu 15, Jynx 10, Amaura 10, Sneasel 10, Phantump 10, Audino 1 [Lv60-65]
  - snow/blizzard: Snom 30, Piloswine 29, Cryogonal 20, Jynx 10, Amaura 10, Audino 1 [Lv60-65]
  - sun: Snom 25, Piloswine 24, Dubwool 20, Jynx 10, Amaura 10, Magmar 10, Audino 1 [Lv60-65]
  - fog: Sword: Snom 22, Piloswine 22, Jynx 10, Amaura 10, Hatenna 10, Impidimp 10, Gothorita 10, Mimikyu 5, Audino 1 [Lv60-65] / Shield: Snom 22, Piloswine 22, Jynx 10, Amaura 10, Hatenna 10, Impidimp 10, Duosion 10, Mimikyu 5, Audino 1 [Lv60-65]
- **Grass**
  - clear: Mime Jr. 20, Snom 20, Smoochum 20, Swinub 20, Wooloo 20 [Lv60-65]
  - overcast: Mime Jr. 20, Snom 20, Smoochum 20, Swinub 20, Swablu 20 [Lv60-65]
  - snow/blizzard: Mime Jr. 25, Snom 25, Smoochum 25, Swinub 25 [Lv60-65]
  - sun: Wooloo 18, Magby 18, Mime Jr. 16, Snom 16, Smoochum 16, Swinub 16 [Lv60-65]
  - fog: Sword: Hatenna 18, Gothita 18, Mime Jr. 16, Snom 16, Smoochum 16, Swinub 16 [Lv60-65] / Shield: Hatenna 18, Solosis 18, Mime Jr. 16, Snom 16, Smoochum 16, Swinub 16 [Lv60-65]
- **Roaming strong**
  - clear: Mamoswine (Lv65), Snom (Lv60), Dubwool (Lv63), Snorlax (Lv65), Audino (Lv62)
  - overcast: Swablu (Lv60), Trevenant (Lv63), Weavile (Lv63), Mamoswine (Lv65), Amaura (Lv60), Audino (Lv62)
  - snow: Amaura (Lv60), Jynx (Lv62), Cryogonal (Lv62), Mamoswine (Lv65), Abomasnow (Lv65), Swablu (Lv60), Audino (Lv62)
  - blizzard: Mamoswine (Lv65), Cryogonal (Lv62), Jynx (Lv62), Amaura (Lv60), Glalie (Lv63), Froslass (Lv63), Audino (Lv62)
  - sun: Snorlax (Lv65), Dubwool (Lv63), Magmar (Lv62), Mamoswine (Lv65), Magmortar (Lv65), Audino (Lv62)
  - fog: Sword: Mimikyu (Lv62), Hattrem (Lv62), Grimmsnarl (Lv65), Jynx (Lv62), Gothitelle (Lv65), Snom (Lv60), Audino (Lv62) / Shield: Mimikyu (Lv62), Hattrem (Lv62), Grimmsnarl (Lv65), Jynx (Lv62), Reuniclus (Lv65), Snom (Lv60), Audino (Lv62)

### SLUMBERING WEALD
  - [Main Area]
- **Overworld**
  - Skwovet 40, Rookidee 30, Blipbug 20, Grubbin 10 [Lv2-3]
- **Grass**
  - Skwovet 50, Rookidee 20, Hoothoot 15, Blipbug 10, Grubbin 5 [Lv2-3]
- **Roaming strong**
  - Skwovet (Lv2-3), Rookidee (Lv2)
  - [Deep]
- **Overworld**
  - Weezing 50, Munna 30, Orbeetle 15, Corviknight 5 [Lv45-47]
- **Grass**
  - Weezing 30, Munna 25, Corviknight 20, Orbeetle 15, Butterfree 5, Stunfisk 5 [Lv45-47]
- **Roaming strong**
  - Stunfisk [Lv48]
- **Fishing**
  - Whiscash 60, Barboach 20, Magikarp 20 [Lv45-47]

### SNOWSLIDE SLOPE
- **Fishing**
  - Magikarp 45, Basculin 40, Gyarados 15 [Lv60-65]
- **Overworld**
  - clear: Snom 35, Beldum 24, Dubwool 20, Amaura 10, Druddigon 10, Audino 1 [Lv60-65]
  - overcast: Snom 35, Beldum 24, Phantump 20, Amaura 10, Sneasel 10, Audino 1 [Lv60-65]
  - snow: Snom 25, Beldum 19, Amaura 10, Cryogonal 10, Snorunt 10, Vanillish 10, Beartic 10, Delibird 5, Audino 1 [Lv60-65]
  - blizzard: Sword: Snom 20, Beldum 14, Amaura 10, Cryogonal 10, Snorunt 10, Vanillish 10, Beartic 10, Darumaka 10, Absol 5, Audino 1 [Lv60-65] / Shield: Snom 25, Beldum 19, Amaura 10, Cryogonal 10, Snorunt 10, Vanillish 10, Beartic 10, Absol 5, Audino 1 [Lv60-65]
  - sun: Snom 30, Beldum 24, Dubwool 15, Amaura 10, Druddigon 10, Magmar 10, Audino 1 [Lv60-65]
  - fog: Snom 35, Beldum 24, Morgrem 20, Amaura 10, Mimikyu 5, Clefairy 5, Audino 1 [Lv60-65]
- **Grass**
  - clear: Mime Jr. 25, Beldum 25, Snom 25, Wooloo 25 [Lv60-65]
  - overcast: Mime Jr. 25, Beldum 25, Snom 25, Phantump 25 [Lv60-65]
  - snow/blizzard: Mime Jr. 25, Beldum 25, Snom 25, Vanillite 25 [Lv60-65]
  - sun: Mime Jr. 20, Beldum 20, Snom 20, Wooloo 20, Magby 20 [Lv60-65]
  - fog: Snom 34, Mime Jr. 33, Beldum 33 [Lv60-65]
- **Roaming strong**
  - clear: Snom (Lv62), Amaura (Lv62), Druddigon (Lv65), Dubwool (Lv65), Metang (Lv63), Aurorus (Lv65), Metagross (Lv68)
  - overcast: Amaura (Lv62), Snom (Lv62), Weavile (Lv65), Trevenant (Lv65), Metang (Lv63), Aurorus (Lv65), Metagross (Lv68)
  - snow: Cryogonal (Lv65), Glalie (Lv67), Beartic (Lv67), Metang (Lv63), Vanilluxe (Lv67), Froslass (Lv65), Aurorus (Lv65), Metagross (Lv68)
  - blizzard: Sword: Cryogonal (Lv65), Vanilluxe (Lv67), Absol (Lv67), Glalie (Lv67), Metang (Lv63), Froslass (Lv65), Beartic (Lv67), Darmanitan (Lv67) / Shield: Cryogonal (Lv65), Vanilluxe (Lv67), Absol (Lv67), Glalie (Lv67), Metang (Lv63), Froslass (Lv65), Beartic (Lv67), Aurorus (Lv65)
  - sun: Dubwool (Lv65), Magmar (Lv65), Druddigon (Lv65), Metang (Lv63), Magmortar (Lv67), Metagross (Lv68)
  - fog: Amaura (Lv62), Clefable (Lv65), Mimikyu (Lv65), Metang (Lv63), Grimmsnarl (Lv67), Metagross (Lv68), Aurorus (Lv65)

### SOOTHING WETLANDS
- **Berry tree**
  - Skwovet 70, Applin 30 [Lv13-18]
- **Fishing**
  - Magikarp 50, Barboach 40, Whiscash 10 [Lv13-18]
- **Swamp**
  - Wooper, Chewtle [Lv10-15]
- **Overworld**
  - clear/sand: Skorupi 56, Dunsparce 16, Wooper 16, Bouffalant 5, Lickitung 5, Chansey 2 [Lv10-15]
  - overcast: Sword: Skorupi 36, Pawniard 20, Dunsparce 16, Wooper 16, Bouffalant 5, Lickitung 5, Chansey 2 [Lv10-15] / Shield: Skorupi 36, Dunsparce 16, Wooper 16, Pawniard 10, Croagunk 10, Bouffalant 5, Lickitung 5, Chansey 2 [Lv10-15]
  - rain/thunder: Sword: Skorupi 36, Corphish 20, Dunsparce 16, Wooper 16, Bouffalant 5, Lickitung 5, Chansey 2 [Lv10-15] / Shield: Skorupi 36, Dunsparce 16, Wooper 16, Corphish 10, Goomy 10, Bouffalant 5, Lickitung 5, Chansey 2 [Lv10-15]
  - sun: Skorupi 36, Fomantis 20, Dunsparce 16, Wooper 16, Bouffalant 5, Lickitung 5, Chansey 2 [Lv10-15]
  - fog: Skorupi 56, Dunsparce 16, Wooper 16, Bouffalant 5, Lickitung 5, Blissey 2 [Lv10-15]
- **Grass**
  - clear/sand/fog: Shelmet 30, Skorupi 30, Dunsparce 30, Happiny 10 [Lv13-18]
  - overcast: Shelmet 30, Skorupi 30, Dunsparce 15, Pawniard 15, Happiny 10 [Lv13-18]
  - rain: Shelmet 30, Skorupi 30, Dunsparce 15, Corphish 15, Happiny 10 [Lv13-18]
  - thunder: Sword: Shelmet 30, Skorupi 30, Dunsparce 15, Corphish 15, Happiny 10 [Lv13-18] / Shield: Shelmet 30, Skorupi 15, Dunsparce 15, Corphish 15, Happiny 10 [Lv13-18]
  - sun: Shelmet 30, Skorupi 30, Dunsparce 15, Fomantis 15, Happiny 10 [Lv13-18]
- **Roaming strong**
  - clear: Bouffalant (Lv20), Lickilicky (Lv27), Lopunny (Lv22), Rockruff (Lv15), Quagsire (Lv20), Drapion (Lv22), Drednaw (Lv20), Comfey (Lv15)
  - overcast: Sword: Bouffalant (Lv20), Drapion (Lv22), Malamar (Lv26), Zorua (Lv15), Quagsire (Lv20), Drednaw (Lv20), Scraggy (Lv20) / Shield: Bouffalant (Lv20), Drapion (Lv22), Malamar (Lv26), Zorua (Lv15), Quagsire (Lv20), Drednaw (Lv20), Croagunk (Lv20)
  - rain: Bouffalant (Lv20), Drapion (Lv22), Malamar (Lv26), Quagsire (Lv20), Lickilicky (Lv27), Marill (Lv15), Poliwhirl (Lv20), Politoed (Lv32)
  - thunder: Bouffalant (Lv20), Luxray (Lv32), Luxio (Lv20), Raichu (Lv26), Pikachu (Lv15), Poliwhirl (Lv20), Politoed (Lv32)
  - sun: Bouffalant (Lv20), Talonflame (Lv32), Lilligant (Lv22), Fletchinder (Lv20), Comfey (Lv15), Drednaw (Lv20), Quagsire (Lv20)
  - sand: Bouffalant (Lv20), Lickilicky (Lv27), Lopunny (Lv22), Comfey (Lv15), Quagsire (Lv20), Drapion (Lv22), Drednaw (Lv20)
  - fog: Kadabra (Lv20), Wigglytuff (Lv27), Blissey (Lv22), Zorua (Lv15), Quagsire (Lv20), Azumarill (Lv21), Comfey (Lv15), Poliwhirl (Lv20)

### SOUTH LAKE MILOCH
  - [Main Area]
- **Fishing**
  - Magikarp 50, Remoraid 40, Barboach 9, Pyukumuku 1 [Lv11-13]
- **Sky**
  - Sword: Wingull 85, Drifloon 15 [Lv14-16] / Shield: Corphish 30, Stunky 25, Machop 10, Lombre 5, Krabby 30 [Lv14-15]
- **Grass**
  - clear: Machop 40, Wingull 30, Tympole 20, Corphish 10 [Lv11-13]
  - overcast: Corphish 40, Roselia 30, Machop 20, Tyrogue 10 [Lv11-13]
  - rain: Tympole 40, Corphish 30, Machop 20, Wingull 10 [Lv11-13]
  - thunder: Electrike 40, Joltik 30, Corphish 20, Machop 10 [Lv11-13]
  - snow: Snorunt 40, Vanillite 30, Corphish 20, Machop 10 [Lv11-13]
  - blizzard: Klink 40, Snover 30, Corphish 20, Machop 10 [Lv11-13]
  - sun: Sword: Baltoy 40, Vulpix 30, Roselia 20, Nincada 10 [Lv11-13] / Shield: Baltoy 40, Growlithe 30, Roselia 20, Nincada 10 [Lv11-13]
  - sand: Nincada 40, Wooper 30, Baltoy 20, Tympole 10 [Lv11-13]
  - fog: Natu 40, Corphish 30, Machop 20, Ralts 10 [Lv11-13]
- **Roaming strong**
  - clear: Galvantula (Lv46), Machoke (Lv26), Skuntank (Lv34), Kingler (Lv31), Crawdaunt (Lv31), Thievul (Lv65)
  - overcast/snow/blizzard/sand: Galvantula (Lv46), Machoke (Lv26), Skuntank (Lv34), Thievul (Lv65)
  - rain: Galvantula (Lv46), Machoke (Lv26), Palpitoad (Lv34), Thievul (Lv65)
  - thunder: Galvantula (Lv46), Machoke (Lv26), Palpitoad (Lv34), Kingler (Lv31), Crawdaunt (Lv31), Thievul (Lv65)
  - sun: Galvantula (Lv46), Machoke (Lv26), Crustle (Lv34), Thievul (Lv65)
  - fog: Galvantula (Lv46), Machoke (Lv26), Skuntank (Lv34), Drifblim (Lv31), Thievul (Lv65)
- **Water**
  - clear: Goldeen 60, Wingull 25, Drifloon 10, Barboach 5 [Lv41-44]
  - overcast/fog: Drifloon 60, Barboach 25, Wingull 10, Goldeen 5 [Lv41-44]
  - rain: Goldeen 60, Drifloon 25, Barboach 10, Wingull 5 [Lv41-44]
  - thunder: Barboach 60, Goldeen 25, Drifloon 10, Wingull 5 [Lv41-44]
  - snow: Vanillite 60, Goldeen 25, Barboach 10, Drifloon 5 [Lv41-44]
  - blizzard: Vanillite 60, Drifloon 25, Goldeen 10, Barboach 5 [Lv41-44]
  - sun: Barboach 60, Drifloon 25, Goldeen 10, Wingull 5 [Lv41-44]
  - sand: Barboach 60, Wingull 25, Goldeen 10, Drifloon 5 [Lv41-44]
- **In the Water - Wandering**
  - clear: Drifblim (Lv46), Gyarados (Lv56), Seaking (Lv46), Octillery (Lv46), Whiscash (Lv46)
  - overcast: Pelipper (Lv46), Drifblim (Lv46), Gyarados (Lv56), Seaking (Lv46)
  - rain: Pelipper (Lv46), Gyarados (Lv56), Seaking (Lv46), Jellicent (Lv46)
  - thunder: Pelipper (Lv46), Gyarados (Lv56), Seaking (Lv46), Lanturn (Lv46), Whiscash (Lv46)
  - snow: Vanilluxe (Lv46), Gyarados (Lv56)
  - blizzard: Vanilluxe (Lv46), Drifblim (Lv46), Gyarados (Lv56)
  - sun: Pelipper (Lv46), Gyarados (Lv56), Octillery (Lv46), Whiscash (Lv46)
  - sand: Gyarados (Lv56), Seaking (Lv46), Octillery (Lv46), Whiscash (Lv46)
  - fog: Drifblim (Lv46), Octillery (Lv46), Milotic (Lv56), Jellicent (Lv46)
- **Overworld**
  - overcast: Sword: Machop 50, Stunky 25, Corphish 10, Nuzleaf 5, Krabby 10 [Lv14-16] / Shield: Machop 50, Stunky 25, Corphish 10, Lombre 5, Krabby 10 [Lv14-16]
  - rain: Tympole 45, Magikarp 25, Machop 10, Corphish 10, Krabby 10 [Lv14-16]
  - thunder: Corphish 30, Tympole 28, Joltik 10, Pyukumuku 2, Krabby 30 [Lv14-16]
  - snow: Vanillite 45, Snover 25, Machop 10, Corphish 10, Krabby 10 [Lv14-16]
  - blizzard: Vanillite 60, Klink 25, Machop 10, Delibird 5 [Lv14-16]
  - sun: Sword: Machop 60, Vulpix 25, Mudbray 10, Stunky 5 [Lv14-16] / Shield: Machop 60, Growlithe 25, Mudbray 10, Stunky 5 [Lv14-16]
  - sand: Mudbray 55, Dwebble 25, Machop 15, Stunky 5 [Lv14-16]
  - fog: Drifloon 60, Bronzor 25, Corphish 10, Ralts 5 [Lv14-16]
  - [Area 2]
- **Overworld**
  - clear: Machop 80, Stunky 15, Tyrogue 5 [Lv14-16]
  - overcast/thunder: Machop 60, Stunky 35, Tyrogue 5 [Lv14-16]
  - rain: Machop 70, Stunky 25, Tyrogue 5 [Lv14-16]
  - snow: Machop 80, Snover 15, Tyrogue 5 [Lv14-16]
  - blizzard: Snover 60, Machop 35, Tyrogue 5 [Lv14-16]
  - sun: Sword: Machop 80, Vulpix 15, Tyrogue 5 [Lv14-16] / Shield: Machop 80, Growlithe 15, Tyrogue 5 [Lv14-16]
  - sand: Machop 60, Dwebble 35, Tyrogue 5 [Lv14-16]
  - fog: Machop 60, Bronzor 35, Tyrogue 5 [Lv14-16]

### STEPPING-STONE SEA
  - [Main Area]
- **Grass**
  - Blipbug 30, Skwovet 30, Exeggcute 30, Happiny 10 [Lv43-48]
- **Berry tree**
  - Sword: Skwovet 60, Applin 30, Flapple 10 [Lv43-48] / Shield: Skwovet 60, Applin 30, Appletun 10 [Lv43-48]
- **Fishing**
  - Magikarp 60, Wishiwashi 40 [Lv43-48]
- **Sharpedo**
  - Sharpedo 100 [Lv40-45]
- **Overworld**
  - clear/overcast/rain/thunder/sun/sand: Wingull 82, Exeggcute 16, Chansey 2 [Lv40-45]
  - fog: Wingull 82, Exeggcute 16, Blissey 2 [Lv40-45]
- **Water**
  - clear/sand: Sword: Wingull 30, Tentacool 28, Frillish 20, Mantyke 15, Clauncher 5, Gyarados 1, Clawitzer 1 [Lv40-45] / Shield: Wingull 30, Tentacool 28, Frillish 20, Mantyke 15, Skrelp 5, Gyarados 1, Dragalge 1 [Lv40-45]
  - overcast: Sword: Wingull 30, Tentacool 27, Frillish 20, Tentacruel 15, Clauncher 5, Gyarados 1, Jellicent 1, Clawitzer 1 [Lv40-45] / Shield: Wingull 30, Tentacool 27, Frillish 20, Tentacruel 15, Skrelp 5, Gyarados 1, Jellicent 1, Dragalge 1 [Lv40-45]
  - rain: Sword: Wingull 30, Tentacool 28, Frillish 20, Pelipper 15, Clauncher 5, Gyarados 1, Clawitzer 1 [Lv40-45] / Shield: Wingull 30, Tentacool 28, Frillish 20, Pelipper 15, Skrelp 5, Gyarados 1, Dragalge 1 [Lv40-45]
  - thunder: Sword: Wingull 30, Tentacool 21, Frillish 16, Pelipper 15, Chinchou 10, Clauncher 5, Gyarados 1, Lanturn 1, Clawitzer 1 [Lv40-45] / Shield: Wingull 30, Tentacool 21, Frillish 16, Pelipper 15, Chinchou 10, Skrelp 5, Gyarados 1, Lanturn 1, Dragalge 1 [Lv40-45]
  - sun: Sword: Wingull 30, Tentacool 28, Frillish 20, Fletchinder 15, Clauncher 5, Gyarados 1, Clawitzer 1 [Lv40-45] / Shield: Wingull 30, Tentacool 28, Frillish 20, Fletchinder 15, Skrelp 5, Gyarados 1, Dragalge 1 [Lv40-45]
  - fog: Sword: Wingull 30, Tentacool 27, Frillish 20, Drifloon 15, Clauncher 5, Gyarados 1, Jellicent 1, Clawitzer 1 [Lv40-45] / Shield: Wingull 30, Tentacool 27, Frillish 20, Drifloon 15, Skrelp 5, Gyarados 1, Jellicent 1, Dragalge 1 [Lv40-45]
  - [Area 2]
- **Overworld**
  - clear/overcast/rain/thunder/sun/sand: Skwovet 82, Exeggcute 16, Chansey 2 [Lv40-45]
  - fog: Skwovet 82, Exeggcute 16, Blissey 2 [Lv40-45]

### STONY WILDERNESS
- **Berry tree** (the game's data; rates unsure)
  - Greedent, Cherubi [Lv26-28]
  - [Main Area]
- **Overworld**
  - clear: Zigzagoon 35, Ninjask 30, Tyrogue 15, Baltoy 10, Golett 10 [Lv28-30]
  - overcast: Sword: Machoke 35, Scraggy 30, Zigzagoon 15, Baltoy 10, Golett 10 [Lv28-30] / Shield: Machoke 35, Croagunk 30, Zigzagoon 15, Baltoy 10, Golett 10 [Lv28-30]
  - rain: Sword: Ninjask 35, Dewpider 30, Zigzagoon 10, Cramorant 5, Baltoy 10, Golett 10 [Lv28-30] / Shield: Ninjask 35, Dewpider 30, Zigzagoon 10, Cramorant 5, Bronzor 10, Golett 10 [Lv28-30]
  - thunder: Sword: Yamper 35, Dewpider 30, Toxel 10, Pikachu 5, Baltoy 10, Golett 10 [Lv28-30] / Shield: Yamper 35, Dewpider 30, Toxel 10, Pikachu 5, Bronzor 10, Golett 10 [Lv28-30]
  - snow: Sword: Cubchoo 35, Zigzagoon 30, Sneasel 15, Baltoy 10, Golett 10 [Lv28-30] / Shield: Cubchoo 35, Zigzagoon 30, Sneasel 15, Bronzor 10, Golett 10 [Lv28-30]
  - blizzard: Sword: Sneasel 35, Cubchoo 30, Zigzagoon 10, Ferroseed 5, Baltoy 10, Golett 10 [Lv28-30] / Shield: Sneasel 35, Cubchoo 30, Zigzagoon 10, Ferroseed 5, Bronzor 10, Golett 10 [Lv28-30]
  - sun: Maractus 35, Zigzagoon 30, Salandit 15, Baltoy 10, Golett 10 [Lv28-30]
  - sand: Bonsly 35, Zigzagoon 30, Dwebble 15, Baltoy 10, Golett 10 [Lv28-30]
  - fog: Sword: Hatenna 35, Munna 30, Zigzagoon 10, Nickit 5, Baltoy 10, Golett 10 [Lv28-30] / Shield: Hatenna 35, Munna 30, Zigzagoon 10, Nickit 5, Bronzor 10, Golett 10 [Lv28-30]
- **Grass**
  - clear: Sword: Gurdurr 40, Ribombee 30, Impidimp 20, Eldegoss 10 [Lv27-29] / Shield: Boldore 40, Ribombee 30, Impidimp 20, Eldegoss 10 [Lv27-29]
  - overcast: Sword: Cottonee 40, Swirlix 30, Ribombee 20, Impidimp 10 [Lv27-29] / Shield: Cottonee 40, Spritzee 30, Ribombee 20, Impidimp 10 [Lv27-29]
  - rain: Barboach 40, Shellos 30, Impidimp 20, Pikachu 10 [Lv26-28]
  - thunder: Sword: Toxel 40, Gurdurr 30, Impidimp 20, Applin 10 [Lv26-28] / Shield: Toxel 40, Boldore 30, Impidimp 20, Applin 10 [Lv26-28]
  - snow: Sword: Cubchoo 40, Sneasel 30, Impidimp 20, Gurdurr 10 [Lv26-28] / Shield: Cubchoo 40, Sneasel 30, Impidimp 20, Boldore 10 [Lv26-28]
  - blizzard: Sneasel 40, Pawniard 30, Cubchoo 20, Impidimp 10 [Lv26-28]
  - sun: Sword: Carkol 40, Gurdurr 30, Impidimp 20, Drilbur 10 [Lv26-28] / Shield: Carkol 40, Boldore 30, Impidimp 20, Drilbur 10 [Lv26-28]
  - sand: Sword: Rhyhorn 40, Drilbur 30, Boldore 20, Shuckle 10 [Lv26-28] / Shield: Boldore 40, Drilbur 30, Rhyhorn 20, Shuckle 10 [Lv26-28]
  - fog: Thievul 40, Dottler 30, Impidimp 20, Togetic 10 [Lv26-28]
- **Roaming strong**
  - clear/sand: Claydol (Lv42), Tsareena (Lv36), Rhydon (Lv41), Dusknoir (Lv60), Golurk (Lv43), Crustle (Lv34), Sigilyph (Lv40), Grimmsnarl (Lv65)
  - overcast: Claydol (Lv42), Tsareena (Lv36), Rhydon (Lv41), Dusknoir (Lv60), Golurk (Lv43), Crustle (Lv34), Unfezant (Lv40), Grimmsnarl (Lv65)
  - rain/thunder: Bronzong (Lv42), Araquanid (Lv36), Rhydon (Lv41), Dusknoir (Lv60), Golurk (Lv43), Sigilyph (Lv40), Grimmsnarl (Lv65)
  - snow/blizzard/fog: Bronzong (Lv42), Tsareena (Lv36), Rhydon (Lv41), Dusknoir (Lv60), Golurk (Lv43), Crustle (Lv34), Sigilyph (Lv40), Grimmsnarl (Lv65)
  - sun: Claydol (Lv42), Tsareena (Lv36), Rhydon (Lv41), Dusknoir (Lv60), Golurk (Lv43), Crustle (Lv34), Sigilyph (Lv40), Grimmsnarl (Lv65-55)
- **Sky**
  - clear/overcast/rain/thunder/snow/blizzard: Tranquill 60, Sigilyph 40 [Lv28-30]
  - sun/sand/fog: Sigilyph 60, Tranquill 40 [Lv28-30]
  - [Area 2]
- **Overworld**
  - clear: Sword: Dwebble 45, Ninjask 35, Tyrogue 15, Rufflet 5 [Lv28-30] / Shield: Dwebble 45, Ninjask 35, Tyrogue 15, Vullaby 5 [Lv28-30]
  - overcast: Sword: Machoke 45, Scraggy 35, Dwebble 15, Rufflet 5 [Lv28-30] / Shield: Machoke 45, Toxicroak 35, Dwebble 15, Vullaby 5 [Lv28-30]
  - rain: Sword: Dewpider 45, Dwebble 35, Ninjask 15, Rufflet 5 [Lv28-30] / Shield: Dewpider 45, Dwebble 35, Ninjask 15, Vullaby 5 [Lv28-30]
  - thunder: Sword: Yamper 45, Dewpider 35, Toxel 10, Pikachu 5, Rufflet 5 [Lv28-30] / Shield: Yamper 45, Dewpider 35, Toxel 10, Pikachu 5, Vullaby 5 [Lv28-30]
  - snow: Sword: Cubchoo 45, Dwebble 35, Sneasel 15, Rufflet 5 [Lv28-30] / Shield: Cubchoo 45, Dwebble 35, Sneasel 15, Vullaby 5 [Lv28-30]
  - blizzard: Sword: Sneasel 45, Cubchoo 35, Dwebble 10, Ferroseed 5, Rufflet 5 [Lv28-30] / Shield: Sneasel 45, Cubchoo 35, Dwebble 10, Ferroseed 5, Vullaby 5 [Lv28-30]
  - sun: Sword: Maractus 45, Dwebble 35, Roggenrola 15, Rufflet 5 [Lv28-30] / Shield: Maractus 45, Dwebble 35, Salandit 15, Vullaby 5 [Lv28-30]
  - sand: Sword: Bonsly 45, Dwebble 35, Roggenrola 15, Rufflet 5 [Lv28-30] / Shield: Bonsly 45, Dwebble 35, Roggenrola 15, Vullaby 5 [Lv28-30]
  - fog: Sword: Hatenna 45, Munna 35, Dwebble 10, Nickit 5, Rufflet 5 [Lv28-30] / Shield: Hatenna 45, Munna 35, Dwebble 10, Nickit 5, Vullaby 5 [Lv28-30]
  - [Area 3]
- **Overworld**
  - clear: Bounsweet 50, Machop 35, Tyrogue 15 [Lv28-30]
  - overcast: Sword: Bounsweet 50, Machop 35, Scraggy 15 [Lv28-30] / Shield: Bounsweet 50, Machop 35, Croagunk 15 [Lv28-30]
  - rain: Bounsweet 60, Dewpider 35, Cramorant 5 [Lv28-30]
  - thunder: Sword: Dewpider 45, Bounsweet 35, Toxel 10, Pikachu 10 [Lv28-30] / Shield: Dewpider 50, Bounsweet 35, Toxel 10, Pikachu 5 [Lv28-30]
  - snow: Cubchoo 50, Bounsweet 35, Sneasel 15 [Lv28-30]
  - blizzard: Sneasel 50, Bounsweet 35, Cubchoo 10, Ferroseed 5 [Lv28-30]
  - sun: Sword: Maractus 50, Bounsweet 45, Salandit 5 [Lv28-30] / Shield: Maractus 50, Bounsweet 35, Salandit 15 [Lv28-30]
  - sand: Bonsly 50, Bounsweet 35, Dwebble 15 [Lv28-30]
  - fog: Hatenna 50, Bounsweet 35, Munna 10, Nickit 5 [Lv28-30]

### THREE-POINT PASS
- **Overworld**
  - clear: Bronzong 27, Avalugg 27, Dubwool 20, Claydol 15, Golurk 10, Audino 1 [Lv60-65]
  - overcast: Bronzong 27, Avalugg 27, Claydol 15, Swablu 15, Phantump 15, Audino 1 [Lv60-65]
  - rain: Araquanid 30, Bronzong 27, Avalugg 27, Claydol 15, Audino 1 [Lv60-65]
  - thunder: Bronzong 27, Avalugg 27, Claydol 15, Araquanid 10, Galvantula 10, Electabuzz 10, Audino 1 [Lv60-65]
  - snow: Bronzong 27, Avalugg 27, Claydol 15, Cryogonal 15, Vanillish 15, Audino 1 [Lv60-65]
  - blizzard: Bronzong 30, Avalugg 20, Audino 20, Claydol 15, Cryogonal 10, Vanillish 4, Absol 1 [Lv60-65]
  - sun: Bronzong 22, Avalugg 22, Claydol 15, Dubwool 10, Magmar 10, Druddigon 10, Heatmor 5, Durant 5, Audino 1 [Lv60-65]
  - fog: Bronzong 30, Avalugg 29, Claydol 15, Hattrem 10, Golurk 10, Mimikyu 5, Audino 1 [Lv60-65]
- **Grass**
  - clear: Mime Jr. 25, Bronzor 25, Bergmite 25, Wooloo 25 [Lv60-65]
  - overcast: Mime Jr. 25, Bronzor 25, Bergmite 25, Phantump 25 [Lv60-65]
  - rain: Mime Jr. 25, Bronzor 25, Bergmite 25, Dewpider 25 [Lv60-65]
  - thunder: Mime Jr. 20, Bronzor 20, Bergmite 20, Dewpider 20, Elekid 20 [Lv60-65]
  - snow/blizzard: Mime Jr. 25, Bronzor 25, Bergmite 25, Vanillite 25 [Lv60-65]
  - sun: Mime Jr. 20, Bronzor 20, Bergmite 20, Wooloo 20, Magby 20 [Lv60-65]
  - fog: Mime Jr. 25, Bronzor 25, Bergmite 25, Hatenna 25 [Lv60-65]
- **Roaming strong**
  - clear/overcast/rain/snow/blizzard/sun/fog: Golurk (Lv65), Dragapult (Lv68)
  - thunder: Golurk (Lv65), Electivire (Lv68)

### TRAINING LOWLANDS
- **Berry tree**
  - Skwovet 70, Applin 30 [Lv16-21]
- **Fishing**
  - Magikarp 50, Carvanha 40, Sharpedo 10 [Lv16-21]
- **Water**
  - Corphish 45, Arrokuda 45, Cramorant 10 [Lv40-45]
- **From underground**
  - Staryu 100 [Lv13-18]
- **Overworld**
  - clear: Sword: Lillipup 56, Tauros 16, Miltank 16, Scyther 5, Pinsir 5, Chansey 2 [Lv13-18] / Shield: Lillipup 56, Tauros 16, Miltank 16, Scyther 5, Heracross 5, Chansey 2 [Lv10-15]
  - overcast: Sword: Lillipup 36, Inkay 20, Tauros 16, Miltank 16, Scyther 5, Pinsir 5, Chansey 2 [Lv13-18] / Shield: Lillipup 36, Tauros 16, Miltank 16, Scyther 5, Heracross 5, Chansey 2 [Lv10-15]
  - rain/thunder: Sword: Lillipup 36, Shinx 20, Tauros 16, Miltank 16, Scyther 5, Pinsir 5, Chansey 2 [Lv13-18] / Shield: Lillipup 36, Shinx 20, Tauros 16, Miltank 16, Scyther 5, Heracross 5, Chansey 2 [Lv10-15]
  - sun: Sword: Lillipup 36, Fomantis 20, Tauros 16, Miltank 16, Scyther 5, Pinsir 5, Chansey 2 [Lv13-18] / Shield: Lillipup 36, Fomantis 20, Tauros 16, Miltank 16, Scyther 5, Heracross 5, Chansey 2 [Lv10-15]
  - sand: Sword: Lillipup 36, Silicobra 20, Tauros 16, Miltank 16, Scyther 5, Pinsir 5, Chansey 2 [Lv13-18] / Shield: Lillipup 36, Silicobra 20, Tauros 16, Miltank 16, Scyther 5, Heracross 5, Chansey 2 [Lv10-15]
  - fog: Sword: Lillipup 56, Tauros 16, Miltank 16, Scyther 5, Pinsir 5, Blissey 2 [Lv13-18] / Shield: Lillipup 56, Tauros 16, Miltank 16, Scyther 5, Heracross 5, Blissey 2 [Lv10-15]
- **Grass**
  - clear/fog: Lillipup 60, Blipbug 30, Happiny 10 [Lv16-21]
  - overcast: Lillipup 45, Blipbug 30, Inkay 15, Happiny 10 [Lv16-21]
  - rain/thunder: Lillipup 45, Blipbug 30, Shinx 15, Happiny 10 [Lv16-21]
  - sun: Lillipup 45, Blipbug 30, Fomantis 15, Happiny 10 [Lv16-21]
  - sand: Lillipup 45, Blipbug 30, Silicobra 15, Happiny 10 [Lv16-21]
- **Roaming strong**
  - clear: Sword: Stoutland (Lv42), Kangaskhan (Lv32), Scyther (Lv28), Pinsir (Lv28), Tauros (Lv28), Herdier (Lv28), Golduck (Lv26), Miltank (Lv28) / Shield: Stoutland (Lv42), Kangaskhan (Lv32), Scyther (Lv28), Heracross (Lv28), Tauros (Lv28), Herdier (Lv28), Golduck (Lv26), Miltank (Lv28)
  - overcast: Bisharp (Lv36), Drapion (Lv28), Swoobat (Lv28), Kangaskhan (Lv32), Karrablast (Lv26), Tauros (Lv28), Golduck (Lv26), Miltank (Lv28)
  - rain: Sword: Kingler (Lv28), Pelipper (Lv28), Malamar (Lv28), Shelmet (Lv26), Tauros (Lv28), Scrafty (Lv26), Golduck (Lv26) / Shield: Kingler (Lv28), Pelipper (Lv28), Malamar (Lv28), Shelmet (Lv26), Tauros (Lv28), Toxicroak (Lv26), Golduck (Lv26)
  - thunder: Sword: Luxray (Lv36), Luxio (Lv28), Magneton (Lv28), Accelgor (Lv36), Tauros (Lv28), Scrafty (Lv26), Golduck (Lv26), Kingler (Lv28) / Shield: Luxray (Lv36), Luxio (Lv28), Magneton (Lv28), Accelgor (Lv36), Tauros (Lv28), Toxicroak (Lv26), Golduck (Lv26), Kingler (Lv28)
  - sun: Sword: Lilligant (Lv28), Scyther (Lv28), Fletchinder (Lv28), Pinsir (Lv28), Talonflame (Lv36), Tauros (Lv28), Drapion (Lv28), Golduck (Lv26) / Shield: Lilligant (Lv28), Scyther (Lv28), Fletchinder (Lv28), Heracross (Lv28), Talonflame (Lv36), Tauros (Lv28), Drapion (Lv28), Golduck (Lv26)
  - sand: Sword: Scizor (Lv42), Crustle (Lv26), Skarmory (Lv26), Escavalier (Lv36), Tauros (Lv28), Jangmo-o (Lv22), Kingler (Lv28) / Shield: Scizor (Lv42), Crustle (Lv26), Skarmory (Lv26), Escavalier (Lv36), Tauros (Lv28), Kingler (Lv28)
  - fog: Wigglytuff (Lv30), Comfey (Lv28), Drifblim (Lv28), Herdier (Lv28), Tauros (Lv28), Azumarill (Lv26), Gardevoir (Lv36)
- **In the Water - Wandering**
  - clear/rain/thunder/sun/sand/fog: Barraskewda [Lv42]
  - overcast: Crawdaunt [Lv42]

### TUNNEL TO THE TOP
- **Overworld**
  - Sword: Zubat 40, Carbink 24, Snorunt 20, Bagon 10, Clefairy 5, Audino 1 [Lv60-65] / Shield: Zubat 40, Carbink 24, Snorunt 20, Gible 10, Clefairy 5, Audino 1 [Lv60-65]
- **Roaming strong**
  - clear/overcast/rain/thunder/snow/blizzard/sun/fog: Sword: Zubat (Lv63), Bagon (Lv65), Froslass (Lv65), Salamence (Lv68), Carbink (Lv65), Golbat (Lv65), Clefable (Lv65), Druddigon (Lv65) / Shield: Zubat (Lv63), Gible (Lv65), Froslass (Lv65), Garchomp (Lv68), Carbink (Lv65), Golbat (Lv65), Clefable (Lv65), Druddigon (Lv65)

### TURFFIELD
  - [Main Area]
- **Roaming strong**
  - Crawdaunt [Lv50]

### WARM-UP TUNNEL
- **Overworld**
  - clear/overcast/rain/thunder/sun/sand: Sandshrew 56, Cubone 32, Torkoal 5, Kangaskhan 5, Chansey 2 [Lv16-21]
  - fog: Sandshrew 56, Cubone 32, Torkoal 5, Kangaskhan 5, Blissey 2 [Lv16-21]

### WATCHTOWER RUINS
- **Berry tree**
  - Skwovet 50, Cherubi 50 [Lv11-14]
- **Overworld**
  - clear: Golett 60, Duskull 25, Drifloon 15 [Lv26-29]
  - overcast: Duskull 60, Gastly 25, Oddish 10, Drifloon 5 [Lv26-29]
  - rain: Duskull 50, Gastly 35, Wingull 10, Purrloin 5 [Lv26-29]
  - thunder: Gastly 50, Duskull 35, Drifloon 10, Purrloin 5 [Lv26-29]
  - snow: Drifloon 60, Delibird 25, Duskull 15 [Lv26-29]
  - blizzard: Delibird 60, Gastly 25, Purrloin 15 [Lv26-29]
  - sun: Sword: Drifloon 60, Duskull 28, Vulpix 10, Shuckle 2 [Lv26-29] / Shield: Drifloon 60, Duskull 28, Growlithe 10, Shuckle 2 [Lv26-29]
  - sand: Gastly 60, Shuckle 25, Purrloin 15 [Lv26-29]
  - fog: Gastly 60, Duskull 25, Ralts 10, Purrloin 5 [Lv26-29]
- **Grass**
  - clear: Golett 40, Drifloon 30, Bounsweet 20, Pidove 10 [Lv11-14]
  - overcast: Sword: Duskull 40, Machop 30, Bounsweet 20, Gastly 10 [Lv11-14] / Shield: Duskull 40, Gastly 30, Bounsweet 20, Machop 10 [Lv11-14]
  - rain: Duskull 40, Tympole 30, Wingull 20, Pidove 10 [Lv11-14]
  - thunder: Electrike 40, Grubbin 30, Duskull 20, Pidove 10 [Lv11-14]
  - snow: Snorunt 40, Duskull 30, Snover 20, Drifloon 10 [Lv11-14]
  - blizzard: Snover 40, Snorunt 30, Duskull 20, Drifloon 10 [Lv11-14]
  - sun: Sword: Golett 40, Duskull 30, Vulpix 20, Drifloon 10 [Lv11-14] / Shield: Golett 40, Duskull 30, Growlithe 20, Drifloon 10 [Lv11-14]
  - sand: Golett 40, Dwebble 30, Duskull 20, Pidove 10 [Lv11-14]
  - fog: Duskull 60, Purrloin 30, Pidove 10 [Lv11-14]
- **Roaming strong**
  - clear/sun: Drifblim (Lv34), Golurk (Lv40), Corviknight (Lv65)
  - overcast/rain/thunder/sand: Haunter (Lv34), Dusclops (Lv40), Corviknight (Lv65)
  - snow: Drifblim (Lv34), Glalie (Lv40), Corviknight (Lv65)
  - blizzard: Haunter (Lv34), Glalie (Lv40), Corviknight (Lv65)
  - fog: Haunter (Lv34), Golurk (Lv40), Corviknight (Lv65)
- **Sky**
  - clear/rain/snow/blizzard/sun/sand/fog: Woobat 60, Noibat 40 [Lv26-29]
  - overcast/thunder: Noibat 60, Woobat 40 [Lv26-29]

### WEST LAKE AXEWELL
- **Fishing**
  - Magikarp 50, Goldeen 35, Remoraid 10, Wishiwashi 5 [Lv7-11]
- **Overworld**
  - clear: Tympole 60, Wooper 25, Krabby 10, Purrloin 5 [Lv8-14]
  - overcast: Sword: Seedot 60, Tympole 25, Purrloin 10, Budew 5 [Lv8-14] / Shield: Lotad 60, Tympole 25, Purrloin 10, Budew 5 [Lv8-14]
  - rain: Wooper 50, Wingull 35, Krabby 10, Tympole 5 [Lv8-14]
  - thunder: Wooper 50, Wingull 35, Electrike 10, Tympole 5 [Lv8-14]
  - snow: Snorunt 60, Tympole 25, Vanillite 10, Purrloin 5 [Lv8-14]
  - blizzard: Vanillite 60, Klink 25, Tympole 10, Krabby 5 [Lv8-14]
  - sun: Sword: Dwebble 40, Vulpix 35, Bunnelby 20, Purrloin 5 [Lv8-14] / Shield: Dwebble 40, Growlithe 35, Bunnelby 20, Purrloin 5 [Lv8-14]
  - sand: Dwebble 60, Bunnelby 25, Purrloin 15 [Lv8-14]
  - fog: Purrloin 60, Tympole 25, Natu 10, Wooper 5 [Lv8-14]
- **Grass**
  - clear: Wooper 40, Krabby 30, Wingull 20, Bounsweet 10 [Lv7-11]
  - overcast: Krabby 40, Wooper 30, Pancham 25, Tyrogue 5 [Lv7-11]
  - rain: Wooper 40, Tympole 30, Krabby 20, Wingull 10 [Lv7-11]
  - thunder: Electrike 40, Tympole 30, Krabby 20, Joltik 10 [Lv7-11]
  - snow: Vanillite 40, Snorunt 30, Wingull 20, Delibird 10 [Lv7-11]
  - blizzard: Klink 40, Delibird 30, Vanillite 20, Bunnelby 10 [Lv7-11]
  - sun: Sword: Vulpix 40, Baltoy 30, Bunnelby 20, Pancham 10 [Lv7-11] / Shield: Growlithe 40, Baltoy 30, Bunnelby 20, Pancham 10 [Lv7-11]
  - sand: Wooper 40, Nincada 30, Baltoy 20, Mudbray 10 [Lv7-11]
  - fog: Natu 40, Krabby 30, Wingull 20, Ralts 10 [Lv7-11]
- **Roaming strong**
  - clear: Quagsire (Lv15), Kingler (Lv28), Drednaw (Lv65)
  - overcast/fog: Quagsire (Lv15), Palpitoad (Lv28), Drednaw (Lv65)
  - rain/thunder: Quagsire (Lv15), Pelipper (Lv28), Drednaw (Lv65)
  - snow/blizzard/sand: Diggersby (Lv15), Palpitoad (Lv28), Drednaw (Lv65)
  - sun: Diggersby (Lv15), Drednaw (Lv65)
- **Water**
  - clear/rain: Frillish 60, Goldeen 25, Remoraid 10, Magikarp 5 [Lv38-40]
  - overcast: Goldeen 60, Remoraid 25, Magikarp 10, Frillish 5 [Lv38-40]
  - thunder: Chinchou 60, Magikarp 25, Goldeen 10, Remoraid 5 [Lv38-40]
  - snow: Vanillite 60, Shellder 25, Magikarp 10, Frillish 5 [Lv38-40]
  - blizzard: Vanillite 70, Magikarp 15, Frillish 10, Goldeen 5 [Lv38-40]
  - sun: Magikarp 60, Frillish 25, Goldeen 10, Remoraid 5 [Lv38-40]
  - sand: Magikarp 60, Goldeen 25, Remoraid 10, Frillish 5 [Lv38-40]
  - fog: Magikarp 60, Goldeen 25, Frillish 10, Remoraid 5 [Lv38-40]
- **In the Water - Wandering**
  - clear: Gyarados (Lv56), Seaking (Lv46), Cloyster (Lv46), Grapploct (Lv56), Lapras (Lv56)
  - overcast: Gyarados (Lv56), Seaking (Lv46), Jellicent (Lv46), Grapploct (Lv56)
  - rain: Gyarados (Lv56), Jellicent (Lv46), Lapras (Lv56)
  - thunder: Gyarados (Lv56), Lanturn (Lv46), Lapras (Lv56)
  - snow/blizzard: Vanilluxe (Lv46), Gyarados (Lv56), Grapploct (Lv56), Lapras (Lv56)
  - sun: Gyarados, Grapploct [Lv56]
  - sand: Gyarados (Lv56), Seaking (Lv46), Grapploct (Lv56)
  - fog: Gyarados (Lv56), Cloyster (Lv46), Jellicent (Lv46), Grapploct (Lv56), Lapras (Lv56)

### WORKOUT SEA
- **Grass**
  - Blipbug 30, Ditto 30, Exeggcute 30, Happiny 10 [Lv43-48]
- **Berry tree**
  - Skwovet 70, Applin 30 [Lv43-48]
- **Fishing**
  - Magikarp 50, Remoraid 40, Octillery 10 [Lv43-48]
- **Sharpedo**
  - Sharpedo 100 [Lv40-45]
- **Overworld**
  - clear/overcast/rain/thunder/sun/sand: Ditto 82, Exeggcute 16, Chansey 2 [Lv40-45]
  - fog: Ditto 82, Exeggcute 16, Blissey 2 [Lv40-45]
- **Roaming strong**
  - clear/sun: Exeggutor, Ditto, Rotom [Lv50]
  - overcast/rain/thunder/sand/fog: Ditto, Rotom [Lv50]
- **Water**
  - clear/sand: Sword: Mantyke 35, Wingull 30, Tentacool 28, Clauncher 5, Gyarados 1, Clawitzer 1 [Lv40-45] / Shield: Mantyke 35, Wingull 30, Tentacool 28, Skrelp 5, Gyarados 1, Dragalge 1 [Lv40-45]
  - overcast: Sword: Wingull 30, Tentacool 27, Mantyke 20, Tentacruel 15, Clauncher 5, Gyarados 1, Jellicent 1, Clawitzer 1 [Lv40-45] / Shield: Wingull 30, Tentacool 27, Mantyke 20, Tentacruel 15, Skrelp 5, Gyarados 1, Jellicent 1, Dragalge 1 [Lv40-45]
  - rain: Sword: Wingull 30, Tentacool 28, Mantyke 20, Pelipper 15, Clauncher 5, Gyarados 1, Clawitzer 1 [Lv40-45] / Shield: Wingull 30, Tentacool 28, Mantyke 20, Pelipper 15, Skrelp 5, Gyarados 1, Dragalge 1 [Lv40-45]
  - thunder: Sword: Wingull 30, Tentacool 21, Mantyke 16, Pelipper 15, Chinchou 10, Clauncher 5, Gyarados 1, Lanturn 1, Clawitzer 1 [Lv40-45] / Shield: Wingull 30, Tentacool 21, Mantyke 16, Pelipper 15, Chinchou 10, Skrelp 5, Gyarados 1, Lanturn 1, Dragalge 1 [Lv40-45]
  - sun: Sword: Wingull 30, Tentacool 28, Mantyke 20, Fletchinder 15, Clauncher 5, Gyarados 1, Clawitzer 1 [Lv40-45] / Shield: Wingull 30, Tentacool 28, Mantyke 20, Fletchinder 15, Skrelp 5, Gyarados 1, Dragalge 1 [Lv40-45]
  - fog: Sword: Wingull 30, Tentacool 27, Mantyke 20, Drifloon 15, Clauncher 5, Gyarados 1, Jellicent 1, Clawitzer 1 [Lv40-45] / Shield: Wingull 30, Tentacool 27, Mantyke 20, Drifloon 15, Skrelp 5, Gyarados 1, Jellicent 1, Dragalge 1 [Lv40-45]

# Appendix B: the strong POKéMON that stand or roam in each zone
The game's own data: name, level, and the weather it comes out in ("always" in any weather that zone has; caves have none). "(Sword)" or "(Shield)" marks what only one game has. The birds of the Tundra (ARTICUNO, ZAPDOS, MOLTRES, 70) come only after their scene at DYNA TREE HILL. Before you are Champion these are the levels; after it the ones of the main land and the Isle rise to 60 and more.
"(old form)" is the form from before Galar.

### ROLLING FIELDS (strong)
- always: Zapdos (Galar) 70, Dubwool 65, Onix 26, Diggersby 15, Ninjask 15
- any but thunder or blizzard: Roselia 15
- blizzard: Mime Jr. 15
- clear: Vespiquen 26
- fog: Gardevoir 32, Kirlia 26
- sand: Crustle 34
- thunder: Manectric 26, Pikachu 15
- rain, thunder: Haunter 31, Pelipper 26
- snow, blizzard: Piloswine 33
- clear, cloud, rain, thunder, sun: Pangoro 32
- clear, cloud, sun, sand, fog: Mudsdale 31
- cloud, sun, snow, blizzard, sand: Diggersby 26

### DAPPLED GROVE (strong)
- always: Zapdos (Galar) 70, Orbeetle 65, Bewear 34
- rain, thunder: Seismitoad 36
- snow, blizzard: Vanillish 36
- sun, sand: Claydol 36
- clear, cloud, fog: Vileplume 36
- sun, snow, blizzard, sand: Pangoro 32
- clear, cloud, rain, thunder, fog: Ludicolo (Shield) 34, Shiftry (Sword) 34

### WATCHTOWER RUINS (strong)
- always: Zapdos (Galar) 70, Corviknight 65
- snow, blizzard: Glalie 40
- clear, sun, sand: Golurk 40
- clear, sun, snow: Drifblim 34
- cloud, rain, thunder, fog: Dusclops 40
- cloud, rain, thunder, blizzard, sand, fog: Haunter 34

### EAST LAKE AXEWELL (strong)
- always: Zapdos (Galar) 70, Weezing (Galar) 65, Gyarados 56
- any but rain or thunder: Xatu 26
- fog: Bronzong 36
- clear, fog: Cloyster 46
- rain, thunder: Pelipper 26
- snow, blizzard: Vanilluxe 47, Piloswine 36
- sun, sand: Mudsdale 36
- clear, thunder, fog: Lanturn 46
- clear, cloud, rain, thunder: Garbodor 36
- clear, cloud, sun, sand: Seaking 46
- clear, cloud, rain, thunder, fog: Jellicent 46
- clear, cloud, rain, thunder, sun: Pelipper 46

### WEST LAKE AXEWELL (strong)
- always: Zapdos (Galar) 70, Drednaw 65, Gyarados 56
- any but rain or thunder: Grapploct 56
- clear: Kingler 28
- sun: Diggersby 28
- clear, fog: Cloyster 46
- rain, thunder: Pelipper 28
- snow, blizzard: Vanilluxe 47, Glalie 40
- clear, cloud, sand: Seaking 46
- clear, sun, sand: Golurk 40
- cloud, rain, fog: Jellicent 46
- cloud, rain, thunder, fog: Dusclops 40
- sun, snow, blizzard, sand: Diggersby 15
- clear, cloud, rain, thunder, fog: Quagsire 15
- cloud, snow, blizzard, sand, fog: Palpitoad 28
- clear, rain, thunder, snow, blizzard, fog: Lapras 56

### AXEW'S EYE (strong)
- always: Cramorant 65
- thunder: Seismitoad 60
- snow, blizzard: Abomasnow 60
- clear, cloud, rain, sun, sand, fog: Haxorus 60

### SOUTH LAKE MILOCH (strong)
- always: Thievul 65, Galvantula 46, Machoke 26
- any but fog: Gyarados 60
- fog: Milotic 60, Drifblim 31
- sun: Crustle 34
- thunder: Lanturn 46
- clear, thunder: Crawdaunt 31, Kingler 31
- rain, fog: Jellicent 46
- rain, thunder: Palpitoad 34
- snow, blizzard: Vanilluxe 47
- clear, cloud, blizzard, fog: Drifblim 46
- clear, sun, sand, fog: Octillery 46
- clear, thunder, sun, sand: Whiscash 46
- clear, cloud, rain, thunder, sand: Seaking 46
- cloud, sun, snow, blizzard, sand: Machoke 31
- clear, cloud, snow, blizzard, sand, fog: Skuntank 34
- clear, rain, thunder, snow, blizzard, fog: Lapras 56

### GIANT'S SEAT (strong)
- always: Duraludon 65, Bisharp 52, Steelix 50
- clear: Rhydon 46
- fog: Dusclops 46, Musharna 46
- rain: Galvantula 46
- sand: Golurk 46
- sun: Mudsdale 46
- cloud, rain: Bronzong 46
- snow, blizzard: Abomasnow 46, Glalie 46
- clear, cloud, sun, sand: Vikavolt 46

### NORTH LAKE MILOCH (strong)
- always: Boltund 65, Corviknight 50, Liepard 28
- any but fog: Gyarados 60
- any but rain or thunder: Xatu 26
- clear: Lucario 36
- fog: Drifblim 36
- cloud, thunder: Seismitoad 36
- rain, thunder: Pelipper 26
- snow, blizzard: Vanilluxe 47, Vanillish 36
- cloud, sun, sand: Gyarados 56
- rain, sun, sand: Skuntank 36
- rain, thunder, sand: Seaking 46
- clear, cloud, blizzard, fog: Drifblim 46
- clear, cloud, rain, thunder, fog: Jellicent 46
- clear, cloud, thunder, sun, sand: Whiscash 46
- clear, rain, thunder, snow, blizzard, fog: Lapras 56

### MOTOSTOKE RIVERBANK (strong)
- always: Eldegoss 65, Wailmer 56, Linoone (Galar) 40, Sigilyph 36
- any but fog: Snorlax 36
- blizzard: Bisharp 52
- fog: Clefable 36
- sun, sand: Rhydon 55
- thunder, sand: Bewear 40
- clear, cloud, fog: Sigilyph 40
- cloud, snow, blizzard, fog: Ribombee 40
- clear, rain, thunder, sun, sand: Drapion 40
- clear, cloud, rain, thunder, snow, fog: Conkeldurr 55
- rain, thunder, sun, snow, blizzard, sand: Corviknight 40

### BRIDGE FIELD (strong)
- always: Obstagoon 65, Gyarados 56, Greedent 42, Ferrothorn 40, Garbodor 40, Linoone (Galar) 40
- any but cloud or sun: Bewear 42
- any but snow: Noivern 50
- blizzard: Weavile 60
- cloud: Drapion 50
- fog: Musharna 60, Mimikyu 50
- snow: Beartic 60, Noctowl 50
- sun: Pelipper 46
- cloud, sun: Pangoro 42
- rain, fog: Jellicent 46
- rain, thunder: Bronzong 42
- snow, blizzard: Vanilluxe 50, Vanilluxe 47
- sun, sand: Rhydon 50, Bewear 46, Claydol 42
- thunder, sand: Bewear 40
- clear, cloud, sand: Seaking 46
- clear, rain, thunder: Golisopod 50
- clear, cloud, sun, fog: Ribombee 40
- clear, cloud, rain, thunder, fog: Seismitoad 46, Seismitoad 36
- clear, cloud, snow, blizzard, fog: Beheeyem 42
- clear, cloud, rain, thunder, sun, sand: Gallade 60

### STONY WILDERNESS (strong)
- always: Grimmsnarl 65, Dusknoir 60, Golurk 43, Rhydon 41, Ferrothorn 40
- any but cloud: Sigilyph 40
- any but rain or thunder: Tsareena 36, Crustle 34
- cloud: Unfezant 40
- rain: Araquanid 34
- clear, cloud, sun, sand: Claydol 42
- rain, thunder, snow, blizzard, fog: Bronzong 42

### DUSTY BOWL (strong)
- always: Sandaconda 65, Gastrodon 56, Gyarados 56, Shuckle 34
- any but clear or sand: Sigilyph 51
- any but clear or sun: Golurk 51
- any but rain or thunder: Sudowoodo 41
- cloud: Skuntank 41
- fog: Dusclops 41
- clear, sand: Flygon 51
- clear, sun: Gigalith 51
- rain, thunder: Seismitoad 41
- snow, blizzard: Piloswine 41
- clear, sun, sand: Mudsdale 41
- cloud, rain, thunder: Barbaracle 60
- cloud, sun, sand: Claydol 41
- clear, rain, thunder, snow, blizzard, fog: Bronzong 41
- clear, sun, snow, blizzard, sand, fog: Kommo-o (Sword) 60, Tyranitar (Shield) 60

### GIANT'S MIRROR (strong)
- always: Perrserker 65, Machamp 60, Gastrodon 56, Steelix 50
- rain: Seismitoad 60
- snow: Abomasnow 60
- clear, cloud, sun: Unfezant 41
- clear, sun, fog: Bellossom 41
- rain, snow, blizzard, sand, fog: Xatu 41
- cloud, rain, thunder, snow, blizzard, sand: Vileplume 41

### HAMMERLOCKE HILLS (strong)
- always: Copperajah 65, Gourgeist 41, Corviknight 38, Hawlucha 36
- cloud, fog: Roserade 41
- snow, blizzard: Abomasnow 41
- clear, cloud, rain, snow: Klang 46
- thunder, sun, blizzard, sand, fog: Klinklang 49
- cloud, rain, thunder, snow, blizzard, sand: Vileplume 41

### GIANT'S CAP (strong)
- always: Coalossal 65, Orbeetle 41, Corviknight 39, Drednaw 36
- any but fog: Doublade 56
- any but rain or snow: Gengar 60
- fog: Aegislash 58
- rain: Golisopod 60, Seismitoad 46
- snow: Beartic 60
- snow, blizzard: Glalie 46
- sun, sand: Excadrill 46
- clear, cloud, fog: Cinccino 46

### LAKE OF OUTRAGE (strong)
- always: Hatterene 65, Grapploct 56
- any but fog: Gyarados 60
- clear: Leafeon 56
- cloud: Espeon 56
- fog: Milotic 60, Sylveon 56
- rain: Vaporeon 56
- sand: Rhydon 60, Umbreon 56
- sun: Chandelure 60, Flareon 56
- thunder: Jolteon 56
- clear, fog: Gardevoir 60
- snow, blizzard: Avalugg 60, Glaceon 56
- clear, thunder, fog: Lanturn 46
- cloud, rain, thunder: Shiinotic 60
- cloud, sun, sand: Gyarados 56, Seaking 46
- clear, cloud, rain, thunder, fog: Jellicent 46
- clear, rain, thunder, snow, blizzard, fog: Lapras 56

### FIELDS OF HONOR (strong)
- always: Moltres (Galar) 70, Starmie 20
- any but fog: Kingler 20
- clear: Comfey 15
- fog: Wigglytuff 27, Kadabra 20
- rain: Marill 15
- sun: Drednaw 20, Fletchinder 20
- thunder: Luxio 20, Pikachu 15
- clear, fog: Toxapex 20
- clear, sun: Lopunny 22, Rockruff 15
- cloud, fog: Zorua 15
- cloud, rain: Malamar 26

### SOOTHING WETLANDS (strong)
- always: Moltres (Galar) 70, Emolga 20
- any but cloud: Barraskewda 42
- any but fog: Bouffalant 20
- any but thunder: Quagsire 20
- clear: Lopunny 22, Rockruff 15
- cloud: Croagunk (Shield) 20, Scraggy (Sword) 20
- fog: Wigglytuff 27, Blissey 22, Azumarill 21, Kadabra 20
- rain: Marill 15
- sun: Talonflame 32, Lilligant 22, Fletchinder 20
- thunder: Luxray 32, Raichu 26, Luxio 20, Pikachu 15
- clear, rain: Lickilicky 27
- cloud, fog: Zorua 15
- cloud, rain: Malamar 26
- rain, thunder: Politoed 32
- clear, cloud, rain: Drapion 22
- clear, sun, fog: Comfey 15
- rain, thunder, fog: Poliwhirl 20
- clear, cloud, sun, sand: Drednaw 20

### FOREST OF FOCUS (strong)
- always: Emolga 20
- any but cloud or thunder: Cramorant 20
- any but sun or fog: Pikachu 22
- any but thunder or fog: Amoonguss 26
- clear: Oranguru (Shield) 26, Passimian (Sword) 26
- cloud: Scolipede 32
- fog: Gardevoir 36, Wigglytuff 26, Zorua 22, Azumarill 21, Jigglypuff 20
- rain: Accelgor 32, Golduck 26
- sand: Escavalier 32, Sandslash 26, Cubone 20
- sun: Tangrowth 36, Lurantis 27, Heracross (Shield) 26, Pinsir (Sword) 26, Larvesta 15
- thunder: Raichu 26, Pichu 20
- rain, thunder: Goomy (Shield) 20, Shelmet (Sword) 20
- sun, fog: Comfey 22
- cloud, rain, thunder: Crawdaunt 26
- rain, thunder, fog: Barraskewda 42
- clear, cloud, sun, sand: Whiscash 42

### CHALLENGE BEACH (strong)
- always: Moltres (Galar) 70, Pelipper 26, Starmie 26
- any but clear or sun: Toxapex 26
- any but cloud: Barraskewda 42
- any but rain or fog: Drednaw 26
- any but sun or fog: Morpeko 25
- any but thunder: Cramorant 24
- clear: Marill 15
- cloud: Crawdaunt 42, Swoobat 27
- fog: Wigglytuff 29, Azumarill 27
- rain: Golisopod 36
- sun: Volcarona 42, Lurantis 27, Fletchinder 26, Lilligant 26
- thunder: Luxray 36, Magnezone 36, Raichu 29, Magneton 26
- clear, sun: Octillery 45
- cloud, fog: Drifblim 26
- cloud, rain: Malamar 29, Crawdaunt 27, Drapion 27
- rain, fog: Cloyster 42
- thunder, fog: Lanturn 42
- thunder, sun: Golduck 27
- clear, rain, sun: Gyarados 50
- clear, rain, thunder: Dedenne 25
- clear, sand, fog: Lopunny 27
- clear, sun, fog: Comfey 25
- cloud, rain, fog: Jellicent 42
- clear, rain, sun, sand: Kingler 26

### BRAWLERS' CAVE (strong)
- always: Gigalith 42, Whiscash 42, Druddigon 36, Poliwrath 36, Crustle 26, Golduck 26, Loudred 26, Scrafty (Sword) 26, Swoobat 26, Toxicroak (Shield) 26, Rockruff (Shield) 22, Rockruff (Sword) 22

### CHALLENGE ROAD (strong)
- any but rain or thunder: Rockruff (Shield) 22
- clear: Mienshao 28
- clear; cloud: Lycanroc 32
- cloud: Bisharp 36, Braviary (Sword) 26, Mandibuzz (Shield) 26
- fog: Gallade 32, Drifblim 26
- sand: Scizor 40, Crustle 26
- sun: Salazzle 28, Heracross (Shield) 26, Pinsir (Sword) 26
- thunder: Magneton 26
- clear, cloud: Rockruff (Sword) 22
- clear, fog: Herdier 28
- rain, thunder: Scrafty (Sword) 26, Toxicroak (Shield) 26
- sun, sand, fog: Jangmo-o (Sword) 22
- clear, rain, sun, sand: Skarmory 26

### COURAGEOUS CAVERN (strong)
- always: Barraskewda 42, Druddigon 42, Tentacruel 42, Whiscash 42, Golisopod 32, Crustle 28, Drednaw 28, Swoobat 28

### LOOP LAGOON (strong)
- always: Moltres (Galar) 70
- any but cloud or fog: Gyarados 50
- any but cloud or sun: Pincurchin 22
- any but rain or thunder: Grapploct 32
- clear: Rockruff 40
- fog: Wigglytuff 32
- rain: Pelipper 42
- sun: Talonflame 50, Larvesta 40
- thunder: Luxray 50, Magnezone 50, Luxio 30
- clear, rain: Alakazam 50
- clear, sun: Drednaw 30
- cloud, fog: Zoroark 50, Jellicent 42, Palossand 32
- cloud, rain: Malamar 32
- cloud, rain, fog: Toxapex 26

### TRAINING LOWLANDS (strong)
- always: Tauros 28
- any but fog: Golduck 26
- clear: Stoutland 42
- cloud: Crawdaunt 42, Bisharp 36, Swoobat 28, Karrablast 26
- fog: Gardevoir 36, Wigglytuff 30, Comfey 28, Drifblim 28, Azumarill 26
- rain: Pelipper 28, Shelmet 26
- sand: Scizor 42, Escavalier 36, Crustle 26, Skarmory 26, Jangmo-o (Sword) 22
- sun: Talonflame 36, Fletchinder 28, Lilligant 28
- thunder: Accelgor 36, Luxray 36, Luxio 28, Magneton 28
- clear, cloud: Kangaskhan 32
- clear, fog: Herdier 28
- clear, sun: Heracross (Shield) 28, Pinsir (Sword) 28, Scyther 28
- cloud, rain: Malamar 28
- cloud, sun: Drapion 28
- rain, thunder: Scrafty (Sword) 26, Toxicroak (Shield) 26
- clear, cloud, sun: Miltank 28
- clear, cloud, rain, thunder, sun, sand: Kingler 28
- clear, rain, thunder, sun, sand, fog: Barraskewda 42

### POTBOTTOM DESERT (strong)
- sand: Sandslash 42
- sun: Volcarona 50
- cloud, rain: Krookodile 50, Krokorok 42
- sun, fog: Torkoal 42
- clear, sun, fog: Marowak 42, Sandaconda 42
- clear, sun, sand: Rhydon 42
- clear, sun, sand, fog: Rhyperior 50
- clear, cloud, rain, sun, sand, fog: Braviary (Sword) 42, Mandibuzz (Shield) 42

### WORKOUT SEA (strong)
- always: Wailord 80, Moltres (Galar) 70
- any but cloud: Rotom 50
- clear: Ditto 50
- clear, sun: Exeggutor 50

### STEPPING-STONE SEA (strong)
- always: Moltres (Galar) 70

### INSULAR SEA (strong)
- always: Moltres (Galar) 70
- cloud: Zoroark 50
- fog: Alakazam 50, Comfey 50
- sun: Volcarona 50
- thunder: Magnezone 50
- clear, rain, sun: Exeggutor 50
- cloud, rain, thunder: Pelipper 45

### HONEYCALM SEA (strong)
- always: Moltres (Galar) 70, Seadra 45
- thunder: Kingdra 60

### HONEYCALM ISLAND (strong)
- fog: Comfey 50
- clear, sun: Lilligant 45
- cloud, rain, thunder: Combee 40

### SLIPPERY SLOPE (strong)
- always: Audino 62
- any but fog: Mamoswine 65
- any but sun or fog: Amaura 60
- blizzard: Froslass 63, Glalie 63
- cloud: Trevenant 63, Weavile 63
- fog: Gothitelle (Sword) 65, Grimmsnarl 65, Reuniclus (Shield) 65, Hattrem 62, Mimikyu 62
- snow: Abomasnow 65
- sun: Magmortar 65, Magmar 62
- clear, fog: Snom 60
- clear, sun: Snorlax 65, Dubwool 63
- cloud, snow: Swablu 60
- snow, blizzard: Cryogonal 62
- snow, blizzard, fog: Jynx 62

### FROSTPOINT FIELD (strong)
- always: Articuno (Galar) 70, Nidorina 63, Audino 62
- any but blizzard or fog: Abomasnow 65
- any but fog: Nidoran♀ 60, Nidoran♂ 60
- any but sun or sand: Nidoking 65
- blizzard: Absol 62, Eevee 60
- cloud: Weavile 63, Swablu 60
- fog: Gothitelle (Sword) 65, Hatterene 65, Reuniclus (Shield) 65, Mimikyu 62
- clear, cloud: Bronzong 65
- clear, sun: Dubwool 63
- snow, blizzard: Vanilluxe 65, Cryogonal 62
- snow, fog: Jynx 62
- clear, snow, blizzard: Amaura 60
- clear, cloud, rain, thunder, sun: Snorlax 65

### GIANT'S BED (strong)
- always: Articuno (Galar) 70, Virizion 70, Aerodactyl 65, Snorlax (Shield) 65, Whiscash 65, Bronzong 63, Nidorina 63, Nidorino 63, Stonjourner (Sword) 63, Audino 62
- any but sun or sand: Greedent 65, Nidoking 65
- blizzard: Absol 65, Glaceon 63
- clear: Conkeldurr 65, Dubwool 63, Leafeon 63, Eevee 60
- cloud: Altaria 65, Trevenant 63, Umbreon 63, Swablu 60
- fog: Milotic 67, Grimmsnarl 65, Hatterene 65, Clefable 63, Sylveon 63, Mimikyu 62
- rain: Vaporeon 63
- snow: Espeon 63
- sun: Durant 63, Flareon 63, Heatmor 63, Magmortar 63, Magmar 62
- thunder: Electivire 65, Electabuzz 63, Galvantula 63, Jolteon 63
- cloud, fog: Chandelure 65
- cloud, rain: Obstagoon 65
- rain, thunder: Araquanid 65
- snow, blizzard: Froslass 65, Glalie 65, Vanilluxe 65, Cryogonal 62
- clear, rain, thunder, sun: Nidoran♀ 60
- clear, cloud, rain, thunder, sun, snow: Dragapult 65
- clear, rain, thunder, sun, blizzard, fog: Polteageist 63
- clear, cloud, rain, sun, snow, blizzard, fog: Nidoqueen 65
- clear, cloud, rain, thunder, sun, snow, blizzard: Gyarados 67
- cloud, rain, thunder, sun, snow, blizzard, fog: Claydol 65

### OLD CEMETERY (strong)
- always: Articuno (Galar) 70
- cloud: Trevenant 63
- fog: Rapidash (Galar) (Shield) 67, Mimikyu 62
- snow, blizzard: Froslass 65
- clear, cloud, rain, thunder, sun, snow: Dragapult 65
- clear, rain, thunder, sun, blizzard, fog: Polteageist 63

### SNOWSLIDE SLOPE (strong)
- always: Articuno (Galar) 70, Metagross 68, Bronzong 63, Metang 63
- any but sun: Aurorus 65
- blizzard: Absol 67, Darmanitan (Galar) (Sword) 67
- cloud: Trevenant 65, Weavile 65
- fog: Grimmsnarl 67, Clefable 65, Mimikyu 65
- sun: Magmortar 67, Magmar 65
- clear, cloud: Snom 62
- clear, sun: Druddigon 65, Dubwool 65
- snow, blizzard: Beartic 67, Glalie 67, Vanilluxe 67, Cryogonal 65, Froslass 65, Glalie 65
- clear, cloud, rain, thunder, fog: Amaura 62

### TUNNEL TO THE TOP (strong)
- always: Golbat 65, Metang 63
- cloud: Garchomp (Shield) 68, Salamence (Sword) 68, Bagon (Sword) 65, Carbink 65, Clefable 65, Druddigon 65, Froslass 65, Gible (Shield) 65, Zubat 63

### PATH TO THE PEAK (strong)
- always: Frosmoth 65
- blizzard: Absol 67
- clear: Druddigon 65
- cloud: Altaria 65
- sun: Garchomp (Shield) 68, Salamence (Sword) 68

### GIANT'S FOOT (strong)
- always: Archen 63, Kabuto (Shield) 63, Omanyte (Sword) 63, Audino 62
- blizzard: Absol 67
- clear: Conkeldurr 67
- cloud: Altaria 65
- fog: Mimikyu 65
- rain: Araquanid 67
- sun: Magmar 65
- thunder: Electabuzz 65
- clear, cloud: Bronzong 65
- clear, sun: Centiskorch 67
- snow, blizzard: Cryogonal 65
- cloud, rain, thunder, snow, blizzard, fog: Copperajah 67
- cloud, rain, thunder, sun, snow, blizzard, fog: Claydol 65

### ROARING-SEA CAVES (strong)
- any but sun or sand: Hydreigon (Sword) 68, Tyranitar (Shield) 68
- cloud: Kabutops (Shield) 68, Omastar (Sword) 68, Lucario 67, Golbat 65, Zubat 63

### FRIGID SEA (strong)
- always: Golurk 65
- any but sun: Walrein 68
- any but sun or sand: Cobalion 70, Avalugg 65, Eiscue (Shield) 65, Sealeo 65, Spheal 63
- cloud: Altaria 65
- fog: Hatterene 67
- sun: Magmortar 68
- thunder: Electivire 68, Pincurchin 65
- snow, blizzard: Beartic 67
- clear, rain, thunder, sun: Carracosta 67
- clear, cloud, rain, thunder, fog: Tirtouga 63

### THREE-POINT PASS (strong)
- always: Golurk 65
- thunder: Electivire 68
- snow, blizzard: Beartic 67
- clear, cloud, rain, sun, snow, blizzard, fog: Dragapult 68

### BALLIMERE LAKE (strong)
- always: Spiritomb 72, Tyrantrum 69, Greedent 68, Keldeo (Resolute form) 65, Anorith 63, Aron 63, Tyrunt 63, Audino 62
- cloud: Obstagoon 68, Altaria 65
- fog: Hatterene 67, Milotic 67, Audino 65, Mimikyu 65
- rain: Araquanid 67
- snow: Vanilluxe 67
- sun: Magmortar 68, Magmar 65
- thunder: Electivire 68, Galvantula 67, Electabuzz 65
- clear, fog: Indeedee (Shield) 65, Indeedee (Sword) 65
- clear, rain: Whimsicott 65
- clear, sun: Shuckle 65
- cloud, rain: Noivern 67
- cloud, thunder: Morpeko 65
- rain, fog: Dratini 63
- rain, sun: Eldegoss 65
- rain, thunder: Dragonite 70, Armaldo 67
- snow, blizzard: Cryogonal 65
- thunder, fog: Dragonair 65
- clear, snow, blizzard: Corviknight 68
- clear, rain, thunder, snow, fog: Boltund 67
- clear, thunder, sun, snow, fog: Coalossal 68
- clear, cloud, rain, thunder, sun, snow: Relicanth 65
- clear, cloud, rain, thunder, sun, snow, blizzard: Gyarados 67

### LAKESIDE CAVE (strong)
- always: Ferrothorn 67
- cloud: Terrakion 70, Aggron 68, Coalossal 68, Noivern 67, Lairon 63

### DYNA TREE HILL (strong)
- always: Greedent 68

# Appendix C: who sits in the dens, zone by zone
From the game's own den tables. "Small": seen in dens of one or two stars. "Big": three to five stars only. "G-Max": can come as a Gigantamax giant. "[Sword]" or "[Shield]": only when that game is the host. Which pit of a zone holds which: not gathered. Dens changed by the events of 2019 to 2022 are not in it.

### ROLLING FIELDS (dens)
- Small: Caterpie, Metapod, Clefairy, Diglett, Machop, Machoke, Onix, Rhyhorn, Eevee, Hoothoot, Cleffa, Togepi, Togetic, Natu, Sudowoodo, Wooper, Quagsire, Tyrogue, Ralts, Nincada, Trapinch, Vibrava, Barboach, Bonsly, Riolu, Pidove, Tranquill, Roggenrola, Boldore, Woobat, Drilbur, Timburr, Gurdurr, Palpitoad, Dwebble, Scraggy [Sword], Yamask (Galar), Minccino, Karrablast, Joltik, Axew, Fraxure, Shelmet, Golett, Rufflet [Sword], Durant, Bunnelby, Swirlix [Sword], Binacle, Helioptile, Noibat, Grubbin, Cutiefly, Mudbray, Dewpider, Morelull, Shiinotic, Stufful, Bewear, Wimpod, Jangmo-o [Sword], Skwovet, Blipbug, Wooloo, Rolycoly, Carkol, Applin, Impidimp, Falinks, Dreepy, Larvitar [Shield], Croagunk [Shield], Vullaby [Shield], Spritzee [Shield], Goomy [Shield]
- Big: Butterfree, Clefable, Dugtrio, Machamp, Hitmonlee, Hitmonchan, Rhydon, Snorlax, Noctowl, Xatu, Steelix, Shuckle, Hitmontop, Gardevoir, Ninjask, Shedinja, Mawile [Sword], Flygon, Whiscash, Gastrodon, Lucario, Rhyperior, Togekiss, Gallade, Unfezant, Gigalith, Swoobat, Excadrill, Conkeldurr, Seismitoad, Crustle, Scrafty [Sword], Sigilyph, Cinccino, Escavalier [Sword], Galvantula, Haxorus, Stunfisk (Galar), Golurk, Braviary [Sword], Diggersby, Slurpuff [Sword], Barbaracle, Heliolisk, Charjabug, Vikavolt, Ribombee, Mudsdale, Araquanid, Passimian [Sword], Golisopod, Turtonator [Sword], Mimikyu, Hakamo-o [Sword], Kommo-o [Sword], Dottler, Orbeetle, Dubwool, Coalossal, Morgrem, Grimmsnarl, Runerigus, Stonjourner [Sword], Indeedee, Drakloak, Dragapult, Rapidash (Galar) [Shield], Pupitar [Shield], Tyranitar [Shield], Toxicroak [Shield], Accelgor [Shield], Mandibuzz [Shield], Aromatisse [Shield], Hawlucha [Shield], Sliggoo [Shield], Goodra [Shield], Oranguru [Shield], Drampa [Shield]
- G-Max: Butterfree

### DAPPLED GROVE (dens)
- Small: Caterpie, Metapod, Oddish, Seedot [Sword], Nuzleaf [Sword], Nincada, Roselia, Budew, Cherubi, Cottonee, Dwebble, Karrablast, Joltik, Ferroseed, Shelmet, Durant, Phantump, Pumpkaboo, Grubbin, Dewpider, Morelull, Bounsweet, Wimpod, Blipbug, Gossifleur, Applin, Lotad [Shield], Lombre [Shield]
- Big: Butterfree, Gloom, Vileplume, Bellossom, Shiftry [Sword], Ninjask, Roserade, Cherrim, Whimsicott, Maractus, Escavalier [Sword], Galvantula, Ferrothorn, Trevenant, Gourgeist, Charjabug, Vikavolt, Araquanid, Shiinotic, Steenee, Tsareena, Golisopod, Dhelmise, Dottler, Orbeetle, Eldegoss, Flapple [Sword], Ludicolo [Shield], Accelgor [Shield], Appletun [Shield]
- G-Max: Orbeetle, Flapple [Sword], Appletun [Shield]

### WATCHTOWER RUINS (dens)
- Small: Gastly, Mr. Mime (Galar), Ralts, Kirlia, Duskull, Drifloon, Munna, Woobat, Yamask (Galar), Gothita [Sword], Frillish, Elgyem, Espurr, Honedge, Doublade, Inkay, Phantump, Pumpkaboo, Sinistea, Hatenna, Hattrem, Corsola (Galar) [Shield], Solosis [Shield]
- Big: Haunter, Gardevoir, Solrock [Sword], Dusclops, Drifblim, Musharna, Swoobat, Gothorita [Sword], Gothitelle [Sword], Jellicent, Meowstic, Aegislash, Malamar, Trevenant, Gourgeist, Polteageist, Hatterene, Mr. Rime, Runerigus, Sableye [Shield], Lunatone [Shield], Duosion [Shield], Reuniclus [Shield], Cursola [Shield]

### EAST LAKE AXEWELL (dens)
- Small: Butterfree, Oddish, Koffing, Eevee, Hoothoot, Natu, Wingull, Roselia, Stunky, Skorupi, Pidove, Tranquill, Woobat, Trubbish, Minccino, Rufflet [Sword], Bunnelby, Helioptile, Mareanie, Stufful, Skwovet, Rookidee, Corvisquire, Wooloo, Toxel, Vullaby [Shield], Salandit [Shield]
- Big: Vileplume, Weezing (Galar), Gyarados, Lapras, Snorlax, Noctowl, Lanturn, Xatu, Qwilfish, Octillery, Delibird, Mantine, Pelipper, Wailmer, Wailord, Milotic, Skuntank, Drapion, Unfezant, Swoobat, Basculin, Sigilyph, Garbodor, Cinccino, Braviary [Sword], Diggersby, Heliolisk, Hawlucha, Wishiwashi, Toxapex, Bewear, Pyukumuku, Corviknight, Dubwool, Toxtricity, Indeedee, Mandibuzz [Shield], Salazzle [Shield], Oranguru [Shield]
- G-Max: Garbodor

### WEST LAKE AXEWELL (dens)
- Small: Shellder, Krabby, Magikarp, Wooper, Sneasel, Zigzagoon (Galar), Linoone (Galar), Barboach, Corphish, Stunky, Purrloin, Liepard, Tympole, Palpitoad, Basculin, Scraggy [Sword], Pawniard, Inkay, Wishiwashi, Mareanie, Dewpider, Nickit, Chewtle, Arrokuda, Vullaby [Shield]
- Big: Cloyster, Kingler, Gyarados, Lapras, Lanturn, Quagsire, Qwilfish, Octillery, Mantine, Shiftry [Sword], Wailmer, Wailord, Whiscash, Crawdaunt, Milotic, Gastrodon, Skuntank, Weavile, Seismitoad, Scrafty [Sword], Jellicent, Bisharp, Hydreigon [Sword], Pangoro, Malamar, Barbaracle, Toxapex, Araquanid, Pyukumuku, Thievul, Drednaw, Obstagoon, Tyranitar [Shield], Sableye [Shield], Mandibuzz [Shield]
- G-Max: Kingler

### AXEW'S EYE (dens)
- Small: Trapinch, Axew, Fraxure [Sword], Jangmo-o [Sword], Applin, Dreepy, Vibrava [Shield], Goomy [Shield]
- Big: Haxorus [Sword], Noivern, Turtonator [Sword], Hakamo-o [Sword], Kommo-o [Sword], Flapple [Sword], Drakloak, Dragapult, Flygon [Shield], Sliggoo [Shield], Goodra [Shield], Drampa [Shield], Appletun [Shield]

### SOUTH LAKE MILOCH (dens)
- Small: Caterpie, Metapod, Machop, Machoke, Gastly, Haunter, Krabby, Tyrogue, Corphish, Duskull, Combee, Riolu, Timburr, Gurdurr, Basculin, Dwebble, Scraggy [Sword], Yamask (Galar), Karrablast, Joltik, Shelmet, Pumpkaboo [Sword], Cutiefly, Mareanie, Dewpider, Stufful, Bewear, Wimpod, Blipbug, Chewtle, Arrokuda, Sinistea, Falinks, Corsola (Galar) [Shield], Croagunk [Shield]
- Big: Butterfree, Machamp, Cloyster, Gengar, Kingler, Hitmonlee, Hitmonchan, Gyarados, Lapras, Lanturn, Qwilfish, Octillery, Mantine, Hitmontop, Shedinja, Wailmer, Wailord, Crawdaunt, Dusclops, Vespiquen, Gastrodon, Lucario, Gallade, Dusknoir, Conkeldurr, Seismitoad, Scrafty [Sword], Escavalier [Sword], Galvantula, Gourgeist [Sword], Ribombee, Wishiwashi, Toxapex, Araquanid, Passimian [Sword], Golisopod, Pyukumuku, Dottler, Orbeetle, Drednaw, Barraskewda, Polteageist [Sword], Runerigus, Sableye [Shield], Toxicroak [Shield], Accelgor [Shield], Hawlucha [Shield], Cursola [Shield]
- G-Max: Kingler

### GIANT'S SEAT (dens)
- Small: Meowth (Galar), Onix, Sudowoodo [Sword], Bronzor, Bronzong, Bonsly, Riolu, Roggenrola, Boldore, Dwebble, Ferroseed, Klink, Klang, Pawniard, Durant, Honedge, Binacle, Rolycoly, Carkol, Cufant, Mr. Mime (Galar) [Shield], Delibird [Shield], Larvitar [Shield], Snorunt [Shield], Vanillite [Shield], Cubchoo [Shield], Bergmite [Shield]
- Big: Steelix, Mawile [Sword], Lucario, Rhyperior, Gigalith, Crustle, Ferrothorn, Klinklang, Stunfisk (Galar), Bisharp, Barbaracle, Togedemaru, Coalossal, Perrserker, Stonjourner [Sword], Copperajah, Duraludon, Pupitar [Shield], Tyranitar [Shield], Glalie [Shield], Vanilluxe [Shield], Avalugg [Shield], Mr. Rime [Shield], Eiscue [Shield]
- G-Max: Coalossal [Sword], Duraludon, Lapras [Shield]

### NORTH LAKE MILOCH (dens)
- Small: Oddish, Machop, Farfetch'd (Galar) [Sword], Koffing, Tyrogue, Roselia, Stunky, Riolu, Skorupi, Sawk [Sword], Scraggy [Sword], Trubbish, Pancham, Mareanie, Stufful, Bewear, Toxel, Clobbopus, Falinks, Croagunk [Shield], Throh [Shield], Salandit [Shield]
- Big: Vileplume, Machoke, Machamp, Cloyster, Krabby, Kingler, Weezing (Galar), Lanturn, Qwilfish, Octillery, Mantine, Wailord, Skuntank, Lucario, Drapion, Gallade, Seismitoad, Basculin, Scrafty [Sword], Garbodor, Pangoro, Hawlucha, Wishiwashi, Toxapex, Passimian [Sword], Pyukumuku, Arrokuda, Barraskewda, Toxtricity, Grapploct, Sirfetch'd [Sword], Toxicroak [Shield], Salazzle [Shield]

### MOTOSTOKE RIVERBANK (dens)
- Small: Pikachu, Oddish, Gloom, Gastly, Haunter, Koffing, Mr. Mime (Galar), Eevee, Chinchou, Lanturn, Pichu, Natu, Zigzagoon (Galar), Ralts, Electrike, Baltoy, Wynaut, Stunky, Bronzor, Mime Jr., Munchlax, Skorupi, Pidove, Tranquill, Woobat, Trubbish, Joltik, Bunnelby, Inkay, Charjabug, Mareanie [Sword], Skwovet, Greedent, Wooloo, Yamper, Toxel, Hatenna, Hattrem, Indeedee, Salandit [Shield]
- Big: Raichu, Vileplume, Weezing (Galar), Snorlax, Xatu, Wobbuffet, Qwilfish, Linoone (Galar), Kirlia, Gardevoir, Manectric, Roselia, Claydol, Skuntank, Drapion, Unfezant, Swoobat, Sigilyph, Garbodor, Galvantula, Braviary [Sword], Diggersby, Malamar, Vikavolt, Toxapex [Sword], Togedemaru, Dubwool, Boltund, Toxtricity, Hatterene, Mr. Rime, Pincurchin, Morpeko, Salazzle [Shield], Oranguru [Shield]

### BRIDGE FIELD (dens)
- Small: Caterpie, Metapod, Clefairy, Diglett, Onix, Eevee, Togepi, Togetic, Natu, Wooper, Quagsire, Sneasel, Zigzagoon (Galar), Linoone (Galar), Seedot [Sword], Nuzleaf [Sword], Ralts, Kirlia, Nincada, Roselia, Barboach, Budew, Combee, Cherubi, Mime Jr., Munchlax, Purrloin, Liepard, Pidove, Tranquill, Drilbur, Palpitoad, Cottonee, Dwebble, Scraggy [Sword], Yamask (Galar), Karrablast, Joltik, Shelmet, Golett, Durant, Deino [Sword], Bunnelby, Swirlix [Sword], Grubbin, Cutiefly, Mudbray, Dewpider, Morelull, Shiinotic, Wimpod, Skwovet, Greedent, Blipbug, Dottler, Nickit, Thievul, Gossifleur, Wooloo, Applin, Hatenna, Hattrem, Impidimp, Morgrem, Milcery, Indeedee, Ponyta (Galar) [Shield], Lotad [Shield], Lombre [Shield], Vullaby [Shield], Spritzee [Shield]
- Big: Butterfree, Clefable, Dugtrio, Gyarados, Lapras, Snorlax, Xatu, Steelix, Qwilfish, Shiftry [Sword], Gardevoir, Ninjask, Shedinja, Mawile [Sword], Wailmer, Wailord, Whiscash, Milotic, Vespiquen, Cherrim, Gastrodon, Weavile, Rhyperior, Togekiss, Unfezant, Excadrill, Seismitoad, Whimsicott, Basculin, Scrafty [Sword], Sigilyph, Escavalier [Sword], Galvantula, Ferroseed, Ferrothorn, Stunfisk (Galar), Golurk, Braviary [Sword], Zweilous [Sword], Hydreigon [Sword], Diggersby, Pangoro, Slurpuff [Sword], Charjabug, Vikavolt, Ribombee, Wishiwashi, Mareanie, Toxapex, Mudsdale, Araquanid, Golisopod, Pyukumuku, Dhelmise, Orbeetle, Eldegoss, Dubwool, Drednaw, Flapple [Sword], Barraskewda, Hatterene, Grimmsnarl, Obstagoon, Runerigus, Alcremie, Rapidash (Galar) [Shield], Tyranitar [Shield], Ludicolo [Shield], Accelgor [Shield], Mandibuzz [Shield], Aromatisse [Shield], Oranguru [Shield], Appletun [Shield]
- G-Max: Orbeetle, Hatterene, Alcremie

### STONY WILDERNESS (dens)
- Small: Vulpix [Sword], Meowth (Galar), Machop, Machoke, Farfetch'd (Galar) [Sword], Gastly, Haunter, Rhyhorn, Mr. Mime (Galar), Ditto, Natu, Sudowoodo, Sneasel, Swinub, Piloswine, Delibird, Tyrogue, Zigzagoon (Galar), Linoone (Galar), Seedot [Sword], Nuzleaf [Sword], Ralts, Kirlia, Roselia, Baltoy, Duskull, Wynaut, Snorunt, Budew, Cherubi, Drifloon, Stunky, Bronzor, Bronzong, Bonsly, Mime Jr., Munchlax, Riolu [Sword], Purrloin, Liepard, Munna, Roggenrola, Boldore, Woobat, Timburr, Gurdurr, Cottonee, Darumaka (Galar) [Sword], Dwebble, Scraggy [Sword], Yamask (Galar), Gothita [Sword], Vanillite, Frillish, Ferroseed, Klink, Elgyem, Litwick, Lampent, Cubchoo, Pawniard, Heatmor, Espurr, Honedge, Inkay, Binacle, Phantump, Pumpkaboo, Bergmite, Morelull, Salandit, Salazzle, Stufful [Sword], Bewear [Sword], Skwovet, Greedent, Nickit, Gossifleur, Wooloo, Rolycoly, Carkol, Applin, Sizzlipede, Sinistea, Hatenna, Hattrem, Snom, Indeedee, Growlithe [Shield], Corsola (Galar) [Shield], Larvitar [Shield], Lotad [Shield], Lombre [Shield], Croagunk [Shield], Solosis [Shield], Vullaby [Shield], Doublade [Shield]
- Big: Ninetales [Sword], Machamp, Cloyster, Gengar, Onix, Hitmonlee, Hitmonchan, Rhydon, Lapras, Snorlax, Xatu, Wobbuffet, Steelix, Shuckle, Hitmontop, Shiftry [Sword], Gardevoir, Mawile [Sword], Torkoal, Solrock [Sword], Crawdaunt, Claydol, Dusclops, Glalie, Cherrim, Drifblim, Skuntank, Lucario [Sword], Weavile, Mamoswine, Gallade [Sword], Dusknoir, Musharna, Gigalith, Swoobat, Conkeldurr, Whimsicott, Darmanitan (Galar) [Sword], Crustle, Scrafty [Sword], Sigilyph, Gothorita [Sword], Gothitelle [Sword], Vanilluxe, Jellicent, Ferrothorn, Chandelure, Beartic, Stunfisk (Galar), Bisharp, Braviary [Sword], Hydreigon [Sword], Diggersby, Pangoro, Meowstic, Malamar, Barbaracle, Hawlucha [Sword], Trevenant, Gourgeist, Avalugg, Shiinotic, Turtonator [Sword], Togedemaru, Dhelmise, Thievul, Eldegoss, Dubwool, Coalossal, Flapple [Sword], Centiskorch, Polteageist, Hatterene, Obstagoon, Perrserker, Sirfetch'd [Sword], Mr. Rime, Runerigus, Falinks [Sword], Frosmoth, Stonjourner [Sword], Duraludon, Arcanine [Shield], Pupitar [Shield], Tyranitar [Shield], Ludicolo [Shield], Sableye [Shield], Lunatone [Shield], Toxicroak [Shield], Duosion [Shield], Reuniclus [Shield], Mandibuzz [Shield], Oranguru [Shield], Appletun [Shield], Cursola [Shield], Eiscue [Shield]
- G-Max: Machamp [Sword], Centiskorch, Copperajah, Gengar [Shield]

### DUSTY BOWL (dens)
- Small: Vulpix [Sword], Meowth (Galar), Machop, Farfetch'd (Galar) [Sword], Shellder, Gastly, Haunter, Krabby, Mr. Mime (Galar), Magikarp, Wooper, Quagsire, Swinub, Piloswine, Delibird, Tyrogue, Zigzagoon (Galar), Linoone (Galar), Roselia, Torkoal, Trapinch, Barboach, Corphish, Duskull, Snorunt, Bronzor, Bronzong, Riolu, Hippopotas, Snover, Purrloin, Liepard, Roggenrola, Boldore, Tympole, Palpitoad, Sawk [Sword], Darumaka (Galar) [Sword], Dwebble, Scraggy [Sword], Yamask (Galar), Vanillite, Vanillish, Ferroseed, Klink, Litwick, Lampent, Golett, Pawniard, Heatmor, Deino [Sword], Pancham, Honedge, Binacle, Phantump, Pumpkaboo, Bergmite, Wishiwashi, Dewpider, Morelull, Salandit, Salazzle, Stufful, Bewear, Nickit, Thievul, Chewtle, Rolycoly, Carkol, Silicobra, Sizzlipede, Clobbopus, Sinistea, Impidimp, Falinks, Cufant, Growlithe [Shield], Corsola (Galar) [Shield], Croagunk [Shield], Throh [Shield], Cubchoo [Shield], Vullaby [Shield]
- Big: Ninetales [Sword], Machoke, Machamp, Cloyster, Gengar, Onix, Kingler, Gyarados, Lapras, Qwilfish, Vibrava, Flygon, Whiscash, Crawdaunt, Dusclops, Glalie, Gastrodon, Lucario, Hippowdon, Abomasnow, Rhyperior, Gallade, Dusknoir, Gigalith, Seismitoad, Darmanitan (Galar) [Sword], Maractus, Crustle, Scrafty [Sword], Vanilluxe, Ferrothorn, Klang, Klinklang, Chandelure, Stunfisk (Galar), Golurk, Bisharp, Zweilous [Sword], Hydreigon [Sword], Pangoro, Barbaracle, Hawlucha, Trevenant, Gourgeist, Avalugg, Araquanid, Shiinotic, Passimian [Sword], Pyukumuku, Turtonator [Sword], Dhelmise, Drednaw, Coalossal, Sandaconda, Centiskorch, Grapploct, Polteageist [Sword], Morgrem, Grimmsnarl, Obstagoon, Perrserker, Sirfetch'd [Sword], Mr. Rime, Runerigus, Copperajah, Duraludon, Arcanine [Shield], Tyranitar [Shield], Sableye [Shield], Toxicroak [Shield], Mandibuzz [Shield], Cursola [Shield], Eiscue [Shield]
- G-Max: Sandaconda, Grimmsnarl

### GIANT'S MIRROR (dens)
- Small: Pikachu, Gastly, Haunter, Chinchou, Lanturn, Zigzagoon (Galar), Linoone (Galar), Roselia, Duskull, Budew, Cherubi, Purrloin, Liepard, Cottonee, Yamask (Galar), Ferroseed, Pawniard, Deino [Sword], Inkay, Helioptile, Phantump, Pumpkaboo, Morelull, Bounsweet, Steenee, Nickit, Thievul, Gossifleur, Yamper, Applin, Toxel, Sinistea, Impidimp, Corsola (Galar) [Shield], Vullaby [Shield]
- Big: Gengar, Kingler, Lapras, Vaporeon, Jolteon, Umbreon, Mantine, Crawdaunt, Dusclops, Cherrim, Gastrodon, Leafeon, Dusknoir, Whimsicott, Basculin, Maractus, Jellicent, Ferrothorn, Bisharp, Zweilous [Sword], Hydreigon [Sword], Pangoro, Malamar, Barbaracle, Heliolisk, Trevenant, Gourgeist, Vikavolt, Mareanie, Toxapex, Shiinotic, Tsareena, Pyukumuku, Togedemaru, Dhelmise, Eldegoss, Drednaw, Boltund, Flapple [Sword], Toxtricity, Polteageist [Sword], Morgrem, Grimmsnarl, Obstagoon, Runerigus, Pincurchin, Morpeko, Tyranitar [Shield], Sableye [Shield], Mandibuzz [Shield], Appletun [Shield], Cursola [Shield]

### HAMMERLOCKE HILLS (dens)
- Small: Charmander, Charmeleon, Butterfree, Pikachu, Clefairy, Vulpix [Sword], Ninetales [Sword], Oddish, Gloom, Gastly, Haunter, Onix, Mr. Mime (Galar), Hoothoot, Pichu, Cleffa, Togepi, Togetic, Natu, Sneasel, Delibird, Wingull, Ralts, Electrike, Baltoy, Wynaut, Snorunt, Drifloon, Bronzor, Mime Jr., Riolu, Skorupi, Snover, Woobat, Darumaka (Galar) [Sword], Vanillite, Vanillish, Joltik, Ferroseed, Klink, Klang, Litwick, Lampent, Pawniard, Heatmor, Durant, Swirlix [Sword], Inkay, Helioptile, Bergmite, Noibat, Cutiefly, Morelull, Shiinotic, Salandit, Salazzle, Rookidee, Corvisquire, Toxel, Sizzlipede, Hatenna, Hattrem, Impidimp, Snom, Growlithe [Shield], Spritzee [Shield]
- Big: Charizard, Clefable, Vileplume, Koffing, Weezing (Galar), Noctowl, Xatu, Espeon, Wobbuffet, Steelix, Qwilfish, Pelipper, Gardevoir, Mawile [Sword], Roselia, Torkoal, Claydol, Glalie, Drifblim, Bronzong, Lucario, Abomasnow, Togekiss, Glaceon, Froslass, Rotom, Swoobat, Darmanitan (Galar) [Sword], Sigilyph, Vanilluxe, Ferrothorn, Klinklang, Chandelure, Bisharp, Slurpuff [Sword], Malamar, Hawlucha, Avalugg, Ribombee, Turtonator [Sword], Togedemaru, Mimikyu, Corviknight, Cramorant, Toxtricity, Centiskorch, Hatterene, Morgrem, Grimmsnarl, Mr. Rime, Frosmoth, Indeedee, Arcanine [Shield], Rapidash (Galar) [Shield], Aromatisse [Shield], Eiscue [Shield]

### GIANT'S CAP (dens)
- Small: Butterfree, Pikachu, Vulpix [Sword], Oddish, Gloom, Gastly, Haunter, Krabby, Koffing, Mr. Mime (Galar), Magikarp, Hoothoot, Chinchou, Pichu, Natu, Sneasel, Delibird, Wingull, Electrike, Snorunt, Drifloon, Stunky, Skorupi, Snover, Basculin, Darumaka (Galar) [Sword], Trubbish, Vanillite, Joltik, Litwick, Lampent, Heatmor, Bergmite, Noibat, Charjabug, Mareanie [Sword], Salandit, Salazzle, Pyukumuku, Rookidee, Corvisquire, Chewtle, Carkol, Arrokuda, Toxel, Sizzlipede, Snom, Growlithe [Shield], Cubchoo [Shield]
- Big: Raichu, Ninetales, Vileplume, Arcanine, Kingler, Weezing (Galar), Gyarados, Lapras, Flareon, Noctowl, Lanturn, Xatu, Qwilfish, Pelipper, Manectric, Roselia, Torkoal, Glalie, Gastrodon, Drifblim, Skuntank, Drapion, Abomasnow, Froslass, Darmanitan (Galar) [Sword], Sigilyph, Garbodor, Vanilluxe, Galvantula, Chandelure, Hawlucha, Avalugg, Vikavolt, Wishiwashi, Toxapex [Sword], Corviknight, Cramorant, Toxtricity, Centiskorch, Mr. Rime, Frosmoth, Eiscue [Shield]
- G-Max: Corviknight, Drednaw

### LAKE OF OUTRAGE (dens)
- Small: Pikachu, Clefairy, Vulpix [Sword], Chinchou, Lanturn, Ralts, Kirlia, Mime Jr., Darumaka (Galar) [Sword], Joltik, Litwick, Lampent, Heatmor, Helioptile, Salandit, Salazzle, Yamper, Toxel, Sizzlipede, Impidimp, Milcery, Growlithe [Shield]
- Big: Charmeleon, Clefable, Ninetales [Sword], Gyarados, Lapras, Togetic, Qwilfish, Gardevoir, Mawile [Sword], Wailmer, Wailord, Torkoal, Milotic, Gastrodon, Togekiss, Basculin, Darmanitan (Galar) [Sword], Galvantula, Slurpuff [Sword], Heliolisk, Sylveon, Wishiwashi, Mareanie, Toxapex, Araquanid, Pyukumuku, Togedemaru, Drednaw, Boltund, Barraskewda, Toxtricity, Centiskorch, Morgrem, Grimmsnarl, Alcremie, Pincurchin, Morpeko, Arcanine [Shield], Rapidash (Galar) [Shield], Aromatisse [Shield]
- G-Max: Charizard

### FIELDS OF HONOR (dens)
- Small: Pikachu, Clefairy, Jigglypuff, Poliwag, Poliwhirl, Tentacool, Magnemite, Shellder, Krabby, Rhyhorn, Tangela, Goldeen, Scyther, Pinsir [Sword], Pichu, Cleffa, Igglybuff, Marill, Wooper, Shuckle, Remoraid, Azurill, Corphish, Shinx, Buneary, Bonsly, Lillipup, Roggenrola, Boldore, Sawk [Sword], Whirlipede, Petilil, Dwebble, Scraggy [Sword], Foongus, Litwick, Mienfoo, Mienshao, Larvesta, Fletchling, Binacle, Dedenne, Rockruff, Mareanie, Dewpider, Fomantis, Lurantis, Morelull, Salandit, Stufful, Comfey, Dottler, Clobbopus, Pincurchin, Morpeko, Heracross [Shield], Croagunk [Shield], Throh [Shield]
- Big: Charizard, Raichu, Clefable, Ninetales [Sword], Wigglytuff, Poliwrath, Tentacruel, Magneton, Cloyster, Kingler, Rhydon, Chansey, Seaking, Azumarill, Sudowoodo, Politoed, Quagsire, Dunsparce, Scizor, Octillery, Mantine, Blissey, Kirlia, Gardevoir, Manectric, Torkoal, Crawdaunt, Luxio, Luxray, Lopunny, Abomasnow, Magnezone, Rhyperior, Tangrowth, Herdier, Stoutland, Gigalith, Scolipede, Lilligant, Maractus, Crustle, Scrafty [Sword], Escavalier, Amoonguss, Chandelure, Accelgor, Volcarona, Fletchinder, Talonflame, Barbaracle, Klefki, Lycanroc, Wishiwashi, Toxapex, Araquanid, Shiinotic, Salazzle, Bewear, Passimian [Sword], Pyukumuku, Orbeetle, Dubwool, Boltund, Grapploct, Sirfetch'd [Sword], Falinks, Arcanine [Shield], Toxicroak [Shield]

### SOOTHING WETLANDS (dens)
- Small: Clefairy, Jigglypuff, Psyduck, Poliwag, Poliwhirl, Abra, Kadabra, Tentacool, Slowpoke (Galar), Exeggcute, Lickitung, Tangela, Goldeen, Tauros, Cleffa, Igglybuff, Marill, Wooper, Qwilfish, Miltank, Ralts, Whismur, Loudred, Azurill, Carvanha, Barboach, Corphish, Buneary, Skorupi, Lillipup, Tympole, Palpitoad, Venipede, Whirlipede, Petilil, Zorua, Foongus, Elgyem, Pawniard, Inkay, Mareanie, Dewpider, Fomantis, Lurantis, Morelull, Stufful, Comfey, Chewtle, Arrokuda
- Big: Clefable, Wigglytuff, Golduck, Poliwrath, Alakazam, Tentacruel, Exeggutor, Weezing (Galar), Chansey, Seaking, Starmie, Gyarados, Azumarill, Politoed, Quagsire, Dunsparce, Blissey, Kirlia, Gardevoir, Exploud, Sharpedo, Whiscash, Crawdaunt, Lopunny, Drapion, Abomasnow, Lickilicky, Tangrowth, Herdier, Stoutland, Liepard, Musharna, Seismitoad, Scolipede, Lilligant, Basculin, Krokorok, Krookodile, Maractus, Zoroark, Cinccino, Amoonguss, Beheeyem, Bisharp, Bouffalant, Meowstic, Malamar, Klefki, Toxapex, Araquanid, Shiinotic, Bewear, Thievul, Dubwool, Drednaw, Cramorant, Barraskewda, Indeedee, Oranguru [Shield]

### FOREST OF FOCUS (dens)
- Small: Pikachu, Clefairy, Jigglypuff, Psyduck, Tentacool, Magnemite, Exeggcute, Tangela, Scyther, Pinsir [Sword], Pichu, Cleffa, Igglybuff, Marill, Qwilfish, Shuckle, Azurill, Roselia, Barboach, Shinx, Skorupi, Tympole, Palpitoad, Venipede, Whirlipede, Dwebble, Foongus, Dedenne, Mareanie, Fomantis, Morelull, Comfey, Dottler, Chewtle, Arrokuda, Pincurchin, Morpeko, Heracross [Shield]
- Big: Venusaur, Raichu, Clefable, Wigglytuff, Golduck, Tentacruel, Magneton, Exeggutor, Weezing (Galar), Chansey, Gyarados, Azumarill, Scizor, Blissey, Kirlia, Gardevoir, Manectric, Whiscash, Luxio, Luxray, Roserade, Drapion, Magnezone, Tangrowth, Seismitoad, Scolipede, Basculin, Crustle, Escavalier, Amoonguss, Accelgor, Klefki, Toxapex, Lurantis, Shiinotic, Orbeetle, Drednaw, Boltund, Cramorant, Barraskewda
- G-Max: Venusaur

### CHALLENGE BEACH (dens)
- Small: Pikachu, Sandshrew, Psyduck, Abra, Kadabra, Tentacool, Slowpoke (Galar), Magnemite, Shellder, Krabby, Exeggcute, Cubone, Pichu, Remoraid, Ralts, Trapinch, Barboach, Shinx, Drifloon, Tympole, Palpitoad, Sawk [Sword], Sandile, Scraggy [Sword], Frillish, Elgyem, Litwick, Mienfoo, Mienshao, Larvesta, Fletchling, Binacle, Dedenne, Mareanie, Salandit, Sandygast, Chewtle, Arrokuda, Clobbopus, Pincurchin, Morpeko, Croagunk [Shield], Throh [Shield]
- Big: Charizard, Raichu, Sandslash, Ninetales [Sword], Golduck, Alakazam, Tentacruel, Magneton, Cloyster, Kingler, Exeggutor, Marowak, Chansey, Kangaskhan, Starmie, Gyarados, Octillery, Mantine, Blissey, Kirlia, Gardevoir, Manectric, Torkoal, Flygon, Whiscash, Luxio, Luxray, Drifblim, Magnezone, Musharna, Seismitoad, Basculin, Krokorok, Krookodile, Scrafty [Sword], Jellicent, Beheeyem, Chandelure, Golurk, Volcarona, Fletchinder, Talonflame, Meowstic, Barbaracle, Gourgeist, Wishiwashi, Toxapex, Salazzle, Passimian [Sword], Palossand, Pyukumuku, Drednaw, Boltund, Sandaconda, Cramorant, Barraskewda, Grapploct, Sirfetch'd [Sword], Falinks, Indeedee, Arcanine [Shield], Toxicroak [Shield], Oranguru [Shield], Cursola [Shield]

### BRAWLERS' CAVE (dens)
- Small: Meowth (Galar), Magnemite, Skarmory, Bronzor, Pawniard, Klefki
- Big: Magneton, Chansey, Blissey, Bronzong, Lucario, Magnezone, Klinklang, Bisharp, Perrserker

### CHALLENGE ROAD (dens)
- Small: Hoothoot, Carvanha, Pidove, Tranquill, Woobat, Sawk [Sword], Scraggy [Sword], Zorua, Emolga, Mienfoo, Mienshao, Pawniard, Rufflet [Sword], Fletchling, Inkay, Rockruff, Clobbopus, Croagunk [Shield], Throh [Shield], Vullaby [Shield]
- Big: Chansey, Noctowl, Blissey, Sharpedo, Drapion, Liepard, Unfezant, Swoobat, Krokorok, Krookodile, Scrafty [Sword], Zoroark, Bisharp, Braviary [Sword], Fletchinder, Talonflame, Malamar, Rockruff (Own Tempo), Lycanroc, Passimian [Sword], Thievul, Grapploct, Sirfetch'd [Sword], Falinks, Toxicroak [Shield], Mandibuzz [Shield]

### COURAGEOUS CAVERN (dens)
- Small: Sandshrew, Meowth (Galar), Psyduck, Poliwag, Poliwhirl, Magnemite, Cubone, Lickitung, Goldeen, Tauros, Wooper, Skarmory, Miltank, Whismur, Loudred, Trapinch, Barboach, Corphish, Drifloon, Bronzor, Basculin, Sandile, Frillish, Pawniard, Klefki, Dewpider, Sandygast, Chewtle, Arrokuda
- Big: Sandslash, Golduck, Poliwrath, Magneton, Marowak, Chansey, Kangaskhan, Seaking, Politoed, Quagsire, Blissey, Exploud, Flygon, Whiscash, Crawdaunt, Drifblim, Bronzong, Lucario, Magnezone, Lickilicky, Krokorok, Krookodile, Cinccino, Jellicent, Klinklang, Golurk, Bisharp, Bouffalant, Gourgeist, Araquanid, Palossand, Drednaw, Sandaconda, Cramorant, Barraskewda, Perrserker, Cursola [Shield]
- G-Max: Drednaw

### LOOP LAGOON (dens)
- Small: Tentacool, Shellder, Krabby, Seadra, Hoothoot, Remoraid, Pidove, Tranquill, Woobat, Emolga, Litwick, Rufflet [Sword], Larvesta, Fletchling, Binacle, Mareanie, Salandit, Vullaby [Shield]
- Big: Charizard, Ninetales [Sword], Tentacruel, Cloyster, Kingler, Chansey, Gyarados, Noctowl, Octillery, Mantine, Kingdra, Blissey, Torkoal, Cherubi, Unfezant, Swoobat, Chandelure, Druddigon, Braviary [Sword], Volcarona, Fletchinder, Talonflame, Barbaracle, Wishiwashi, Toxapex, Salazzle, Steenee, Tsareena, Pyukumuku, Hakamo-o [Sword], Kommo-o [Sword], Greedent, Applin, Flapple [Sword], Arcanine [Shield], Mandibuzz [Shield], Sliggoo [Shield], Goodra [Shield], Appletun [Shield]
- G-Max: Flapple [Sword], Appletun [Shield]

### TRAINING LOWLANDS (dens)
- Small: Abra, Kadabra, Tentacool, Slowpoke (Galar), Exeggcute, Lickitung, Rhyhorn, Tangela, Pinsir [Sword], Tauros, Qwilfish, Miltank, Ralts, Whismur, Loudred, Roselia, Bonsly, Skorupi, Roggenrola, Boldore, Venipede, Whirlipede, Petilil, Dwebble, Foongus, Joltik, Elgyem, Cutiefly, Rockruff, Mareanie, Fomantis, Lurantis, Blipbug, Dottler, Heracross [Shield]
- Big: Venusaur, Alakazam, Tentacruel, Exeggutor, Weezing (Galar), Rhydon, Chansey, Starmie, Scyther, Sudowoodo, Scizor, Shuckle, Blissey, Kirlia, Gardevoir, Ninjask, Exploud, Roserade, Drapion, Abomasnow, Lickilicky, Rhyperior, Tangrowth, Musharna, Gigalith, Scolipede, Lilligant, Maractus, Crustle, Cinccino, Amoonguss, Galvantula, Beheeyem, Bouffalant, Meowstic, Ribombee, Lycanroc, Toxapex, Orbeetle, Indeedee, Oranguru [Shield]
- G-Max: Venusaur, Orbeetle

### POTBOTTOM DESERT (dens)
- Small: Sandshrew, Cubone, Rhyhorn, Bonsly, Roggenrola, Boldore, Drilbur, Sandile, Litwick, Larvesta, Fletchling, Rockruff, Salandit, Silicobra
- Big: Charizard, Sandslash, Ninetales [Sword], Marowak, Rhydon, Chansey, Kangaskhan, Sudowoodo, Shuckle, Blissey, Torkoal, Rhyperior, Gigalith, Excadrill, Krokorok, Krookodile, Crustle, Chandelure, Volcarona, Fletchinder, Talonflame, Lycanroc, Salazzle, Sandaconda, Arcanine [Shield]
- G-Max: Sandaconda

### WORKOUT SEA (dens)
- Small: Shellder, Seadra, Scyther, Pinsir [Sword], Hoothoot, Shuckle, Carvanha, Pidove, Tranquill, Woobat, Whirlipede, Dwebble, Zorua, Emolga, Pawniard, Rufflet [Sword], Fletchling, Inkay, Dottler, Heracross [Shield], Vullaby [Shield]
- Big: Blastoise, Tentacruel, Cloyster, Chansey, Staryu, Starmie, Gyarados, Ditto, Noctowl, Lanturn, Scizor, Kingdra, Blissey, Pelipper, Sharpedo, Wailmer, Wailord, Drapion, Liepard, Unfezant, Swoobat, Scolipede, Krokorok, Krookodile, Crustle, Zoroark, Escavalier, Accelgor, Druddigon, Bisharp, Braviary [Sword], Fletchinder, Talonflame, Malamar, Binacle, Barbaracle, Clauncher [Sword], Clawitzer [Sword], Noivern, Wishiwashi, Turtonator [Sword], Jangmo-o [Sword], Hakamo-o [Sword], Kommo-o [Sword], Orbeetle, Thievul, Applin, Flapple [Sword], Mandibuzz [Shield], Skrelp [Shield], Dragalge [Shield], Goomy [Shield], Sliggoo [Shield], Goodra [Shield], Drampa [Shield], Appletun [Shield]
- G-Max: Blastoise

### STEPPING-STONE SEA (dens)
- Small: Sandshrew, Jigglypuff, Meowth (Galar), Abra, Kadabra, Tentacool, Slowpoke (Galar), Magnemite, Shellder, Exeggcute, Cubone, Hoothoot, Igglybuff, Qwilfish, Skarmory, Ralts, Trapinch, Drifloon, Buneary, Bronzor, Skorupi, Lillipup, Pidove, Tranquill, Woobat, Venipede, Whirlipede, Sandile, Emolga, Frillish, Elgyem, Pawniard, Rufflet [Sword], Fletchling, Klefki, Mareanie, Stufful, Sandygast, Vullaby [Shield]
- Big: Blastoise, Sandslash, Wigglytuff, Alakazam, Tentacruel, Magneton, Cloyster, Exeggutor, Marowak, Weezing (Galar), Chansey, Kangaskhan, Seadra, Staryu, Starmie, Gyarados, Noctowl, Lanturn, Dunsparce, Blissey, Pelipper, Kirlia, Gardevoir, Sharpedo, Wailmer, Wailord, Flygon, Drifblim, Lopunny, Bronzong, Lucario, Drapion, Magnezone, Herdier, Stoutland, Musharna, Unfezant, Swoobat, Scolipede, Krokorok, Krookodile, Amoonguss, Jellicent, Klinklang, Beheeyem, Golurk, Bisharp, Braviary [Sword], Fletchinder, Talonflame, Meowstic, Binacle, Barbaracle, Clauncher [Sword], Clawitzer [Sword], Gourgeist, Wishiwashi, Toxapex, Bewear, Palossand, Dubwool, Sandaconda, Perrserker, Indeedee, Mandibuzz [Shield], Skrelp [Shield], Dragalge [Shield], Oranguru [Shield], Cursola [Shield]
- G-Max: Blastoise

### INSULAR SEA (dens)
- Small: Clefairy, Jigglypuff, Tentacool, Krabby, Tangela, Cleffa, Igglybuff, Marill, Remoraid, Azurill, Buneary, Lillipup, Petilil, Foongus, Fomantis, Lurantis, Morelull, Stufful, Comfey
- Big: Clefable, Wigglytuff, Tentacruel, Cloyster, Kingler, Chansey, Seadra, Staryu, Starmie, Lanturn, Azumarill, Dunsparce, Octillery, Mantine, Blissey, Pelipper, Kirlia, Gardevoir, Sharpedo, Wailmer, Wailord, Lopunny, Abomasnow, Tangrowth, Herdier, Stoutland, Lilligant, Maractus, Amoonguss, Beartic, Clauncher [Sword], Clawitzer [Sword], Klefki, Avalugg, Wishiwashi, Shiinotic, Bewear, Dubwool, Skrelp [Shield], Dragalge [Shield]
- G-Max: Kingler

### HONEYCALM SEA (dens)
- Small: Pikachu, Magnemite, Seadra, Pichu, Carvanha, Shinx, Sawk [Sword], Scraggy [Sword], Zorua, Mienfoo, Mienshao, Pawniard, Inkay, Dedenne, Clobbopus, Pincurchin, Morpeko, Croagunk [Shield], Throh [Shield]
- Big: Raichu, Magneton, Chansey, Staryu, Starmie, Gyarados, Lanturn, Kingdra, Blissey, Pelipper, Manectric, Sharpedo, Wailmer, Wailord, Luxio, Luxray, Drapion, Magnezone, Liepard, Krokorok, Krookodile, Scrafty [Sword], Zoroark, Druddigon, Bisharp, Malamar, Clauncher [Sword], Clawitzer [Sword], Noivern, Wishiwashi, Passimian [Sword], Turtonator [Sword], Jangmo-o [Sword], Hakamo-o [Sword], Kommo-o [Sword], Thievul, Boltund, Applin, Flapple [Sword], Grapploct, Sirfetch'd [Sword], Falinks, Toxicroak [Shield], Skrelp [Shield], Dragalge [Shield], Goomy [Shield], Sliggoo [Shield], Goodra [Shield], Drampa [Shield], Appletun [Shield]

### HONEYCALM ISLAND (dens)
- Big: Chansey, Blissey, Combee, Vespiquen

### SLIPPERY SLOPE (dens)
- Small: Haunter [Sword], Smoochum, Mawile [Sword], Aron, Lairon, Swablu, Lileep, Anorith, Snorunt, Munchlax, Darumaka (Galar) [Sword], Amaura, Phantump, Mimikyu, Skwovet, Greedent, Gossifleur, Wooloo, Stonjourner [Sword], Dreepy, Swinub [Shield], Corsola (Galar) [Shield], Sableye [Shield], Rolycoly [Shield], Carkol [Shield]
- Big: Butterfree, Gengar [Sword], Jynx, Snorlax, Shuckle, Piloswine, Delibird, Aggron, Altaria, Cradily, Armaldo, Glalie, Abomasnow, Mamoswine, Froslass, Audino, Darmanitan (Galar) [Sword], Ferrothorn, Aurorus, Carbink, Trevenant, Araquanid, Eldegoss, Dubwool, Coalossal, Frosmoth, Drakloak, Dragapult, Cursola [Shield]
- G-Max: Butterfree, Snorlax, Coalossal [Sword], Gengar [Shield]

### FROSTPOINT FIELD (dens)
- Small: Clefairy, Zubat, Golbat, Farfetch'd (Galar) [Sword], Cleffa, Sneasel, Tyrogue, Elekid, Swablu, Absol, Woobat, Timburr, Gurdurr, Cottonee, Joltik, Galvantula, Golett, Dedenne, Carbink, Noibat, Corvisquire, Carkol, Hatenna, Impidimp, Morgrem, Falinks, Pincurchin
- Big: Clefable, Hitmonlee [Sword], Weezing (Galar), Electabuzz, Aerodactyl, Crobat, Delibird, Hitmontop, Linoone (Galar), Altaria, Weavile, Electivire, Liepard, Swoobat, Audino, Conkeldurr, Whimsicott, Golurk, Noivern, Mimikyu, Corviknight, Thievul, Boltund, Coalossal, Toxtricity, Hattrem, Hatterene, Grimmsnarl, Obstagoon, Sirfetch'd [Sword], Machamp [Shield], Hitmonchan [Shield]
- G-Max: Machamp [Sword], Corviknight, Toxtricity, Hatterene, Grimmsnarl

### GIANT'S BED (dens)
- Small: Nidoran♀, Nidorina, Nidoran♂, Nidorino, Clefairy, Zubat, Golbat, Meowth (Galar), Slowpoke (Galar), Farfetch'd (Galar) [Sword], Mr. Mime (Galar), Magmar, Omanyte [Sword], Cleffa, Sneasel, Tyrogue, Elekid, Magby, Mawile [Sword], Aron, Lairon, Swablu, Baltoy [Sword], Lileep, Anorith, Feebas, Absol, Relicanth, Bagon [Sword], Beldum, Bronzor, Mime Jr., Munchlax, Woobat, Timburr, Gurdurr, Cottonee, Trubbish, Gothita [Sword], Joltik, Galvantula, Druddigon, Golett, Heatmor, Durant, Tyrunt, Dedenne, Carbink, Noibat, Turtonator [Sword], Skwovet, Greedent, Corvisquire, Gossifleur, Wooloo, Carkol, Sizzlipede, Sinistea, Sinistea (antique), Hatenna, Impidimp, Morgrem, Falinks, Pincurchin, Stonjourner [Sword], Indeedee, Duraludon, Ponyta (Galar) [Shield], Kabuto [Shield], Sableye [Shield], Gible [Shield], Solosis [Shield], Drampa [Shield], Rolycoly [Shield]
- Big: Butterfree, Nidoqueen, Nidoking, Clefable, Ninetales [Sword], Kingler, Hitmonlee [Sword], Weezing (Galar), Electabuzz, Gyarados, Lapras, Omastar [Sword], Aerodactyl, Snorlax, Dratini, Dragonite, Crobat, Shuckle, Delibird, Hitmontop, Linoone (Galar), Aggron, Altaria, Whiscash, Claydol, Cradily, Armaldo, Milotic, Spheal, Sealeo, Walrein, Shelgon [Sword], Salamence [Sword], Metang, Metagross, Bronzong, Weavile, Electivire, Magmortar, Liepard, Swoobat, Audino, Conkeldurr, Whimsicott, Basculin, Garbodor, Gothorita [Sword], Gothitelle [Sword], Vanilluxe, Ferrothorn, Lampent, Chandelure, Beartic, Cryogonal, Golurk, Tyrantrum, Bergmite [Sword], Avalugg, Noivern, Araquanid, Mimikyu, Corviknight, Thievul, Eldegoss, Dubwool, Boltund, Coalossal, Toxtricity, Centiskorch, Polteageist, Polteageist (antique), Hattrem, Hatterene, Grimmsnarl, Obstagoon, Perrserker, Sirfetch'd [Sword], Mr. Rime, Copperajah, Arcanine [Shield], Machamp [Shield], Rapidash (Galar) [Shield], Hitmonchan [Shield], Kabutops [Shield], Gabite [Shield], Garchomp [Shield], Duosion [Shield], Reuniclus [Shield], Alcremie [Shield], Eiscue [Shield]
- G-Max: Butterfree, Machamp [Sword], Kingler, Snorlax, Garbodor, Corviknight, Coalossal [Sword], Toxtricity, Centiskorch, Hatterene, Grimmsnarl, Alcremie, Copperajah, Duraludon, Lapras [Shield]

### OLD CEMETERY (dens)
- Small: Haunter [Sword], Snorunt, Phantump, Mimikyu, Sinistea, Sinistea (antique), Dreepy, Corsola (Galar) [Shield]
- Big: Gengar [Sword], Delibird, Mawile [Sword], Glalie, Froslass, Audino, Trevenant, Polteageist, Polteageist (antique), Drakloak, Dragapult, Sableye [Shield], Cursola [Shield], Alcremie [Shield]
- G-Max: Alcremie, Gengar [Shield]

### SNOWSLIDE SLOPE (dens)
- Small: Clefairy, Meowth (Galar), Slowpoke (Galar), Farfetch'd (Galar) [Sword], Mr. Mime (Galar), Magmar, Omanyte [Sword], Cleffa, Sneasel, Tyrogue, Smoochum, Magby, Mawile [Sword], Aron, Lairon, Baltoy [Sword], Anorith [Sword], Absol, Snorunt, Beldum, Bronzor, Mime Jr., Timburr, Gurdurr, Cottonee, Darumaka (Galar) [Sword], Gothita [Sword], Golett, Heatmor, Durant, Tyrunt, Amaura, Carbink, Carkol, Sizzlipede, Hatenna, Impidimp, Morgrem, Falinks, Stonjourner [Sword], Indeedee, Ponyta (Galar) [Shield], Kabuto [Shield], Swinub [Shield], Sableye [Shield], Lileep [Shield], Solosis [Shield], Rolycoly [Shield]
- Big: Clefable, Ninetales [Sword], Hitmonlee [Sword], Weezing (Galar), Jynx, Omastar [Sword], Aerodactyl, Shuckle, Piloswine, Delibird, Hitmontop, Linoone (Galar), Aggron, Claydol, Cradily, Armaldo, Glalie, Metang, Metagross, Bronzong, Abomasnow, Weavile, Magmortar, Mamoswine, Liepard, Audino, Conkeldurr, Whimsicott, Darmanitan (Galar) [Sword], Gothorita [Sword], Gothitelle [Sword], Lampent, Chandelure, Golurk, Tyrantrum, Aurorus, Corviknight, Thievul, Coalossal, Centiskorch, Hattrem, Hatterene, Grimmsnarl, Obstagoon, Perrserker, Sirfetch'd [Sword], Mr. Rime, Frosmoth, Copperajah, Dracozolt, Arctozolt, Dracovish, Arctovish, Arcanine [Shield], Machamp [Shield], Rapidash (Galar) [Shield], Hitmonchan [Shield], Kabutops [Shield], Duosion [Shield], Reuniclus [Shield]
- G-Max: Machamp [Sword], Coalossal [Sword], Centiskorch, Hatterene, Grimmsnarl, Copperajah

### PATH TO THE PEAK (dens)
- Small: Meowth (Galar), Slowpoke (Galar), Mr. Mime (Galar), Aron, Lairon, Baltoy [Sword], Bagon [Sword], Beldum, Bronzor, Mime Jr., Gothita [Sword], Druddigon, Durant, Tyrunt, Turtonator [Sword], Indeedee, Duraludon, Ponyta (Galar) [Shield], Gible [Shield], Solosis [Shield], Drampa [Shield]
- Big: Dratini, Dragonite, Delibird, Aggron, Claydol, Shelgon [Sword], Salamence [Sword], Metang, Metagross, Bronzong, Audino, Gothorita [Sword], Gothitelle [Sword], Tyrantrum, Corviknight, Perrserker, Mr. Rime, Copperajah, Rapidash (Galar) [Shield], Gabite [Shield], Garchomp [Shield], Duosion [Shield], Reuniclus [Shield]
- G-Max: Copperajah, Duraludon

### CROWN SHRINE (dens)
- Small: Lileep, Anorith, Gossifleur
- Big: Butterfree, Delibird, Cradily, Armaldo, Audino, Ferrothorn, Araquanid, Eldegoss
- G-Max: Butterfree

### GIANT'S FOOT (dens)
- Small: Haunter [Sword], Magmar, Omanyte [Sword], Sneasel, Magby, Swablu, Lileep, Anorith, Feebas, Absol, Snorunt, Relicanth, Munchlax, Heatmor, Phantump, Mimikyu, Skwovet, Greedent, Gossifleur, Wooloo, Sizzlipede, Impidimp, Morgrem, Dreepy, Kabuto [Shield], Corsola (Galar) [Shield]
- Big: Butterfree, Ninetales [Sword], Gengar [Sword], Kingler, Gyarados, Omastar [Sword], Snorlax, Delibird, Linoone (Galar), Mawile [Sword], Altaria, Whiscash, Cradily, Armaldo, Milotic, Glalie, Weavile, Magmortar, Froslass, Liepard, Audino, Basculin, Ferrothorn, Lampent, Chandelure, Trevenant, Araquanid, Thievul, Eldegoss, Dubwool, Centiskorch, Grimmsnarl, Obstagoon, Drakloak, Dragapult, Arcanine [Shield], Kabutops [Shield], Sableye [Shield], Cursola [Shield]
- G-Max: Butterfree, Kingler, Snorlax, Centiskorch, Grimmsnarl, Gengar [Shield]

### FRIGID SEA (dens)
- Small: Nidoran♀, Nidorina, Nidoran♂, Nidorino, Clefairy, Zubat, Golbat, Meowth (Galar), Slowpoke (Galar), Farfetch'd (Galar) [Sword], Haunter [Sword], Omanyte [Sword], Cleffa, Sneasel, Tyrogue, Smoochum, Elekid, Aron, Lairon, Swablu, Feebas, Absol, Snorunt, Relicanth, Bagon [Sword], Beldum, Woobat, Timburr, Gurdurr, Cottonee, Darumaka (Galar) [Sword], Trubbish, Joltik, Galvantula, Druddigon, Golett, Durant, Tyrunt, Amaura, Dedenne, Carbink, Phantump, Noibat, Turtonator [Sword], Mimikyu, Corvisquire, Carkol, Hatenna, Impidimp, Morgrem, Falinks, Pincurchin, Duraludon, Dreepy, Kabuto [Shield], Swinub [Shield], Corsola (Galar) [Shield], Gible [Shield], Drampa [Shield]
- Big: Nidoqueen, Nidoking, Clefable, Gengar [Sword], Kingler, Hitmonlee [Sword], Weezing (Galar), Jynx, Electabuzz, Gyarados, Lapras, Omastar [Sword], Aerodactyl, Dratini, Dragonite, Crobat, Piloswine, Delibird, Hitmontop, Linoone (Galar), Mawile [Sword], Aggron, Altaria, Whiscash, Milotic, Glalie, Spheal, Sealeo, Walrein, Shelgon [Sword], Salamence [Sword], Metang, Metagross, Abomasnow, Weavile, Electivire, Mamoswine, Froslass, Liepard, Swoobat, Audino, Conkeldurr, Whimsicott, Basculin, Darmanitan (Galar) [Sword], Garbodor, Vanilluxe, Beartic, Cryogonal, Golurk, Tyrantrum, Aurorus, Trevenant, Bergmite [Sword], Avalugg, Noivern, Corviknight, Thievul, Boltund, Coalossal, Toxtricity, Hattrem, Hatterene, Grimmsnarl, Obstagoon, Perrserker, Sirfetch'd [Sword], Frosmoth, Copperajah, Drakloak, Dragapult, Machamp [Shield], Hitmonchan [Shield], Kabutops [Shield], Sableye [Shield], Gabite [Shield], Garchomp [Shield], Cursola [Shield], Eiscue [Shield]
- G-Max: Machamp [Sword], Kingler, Garbodor, Corviknight, Toxtricity, Hatterene, Grimmsnarl, Copperajah, Duraludon, Gengar [Shield], Lapras [Shield]

### THREE-POINT PASS (dens)
- Small: Elekid, Bagon [Sword], Joltik, Galvantula, Druddigon, Tyrunt, Dedenne, Turtonator [Sword], Pincurchin, Duraludon, Gible [Shield], Drampa [Shield]
- Big: Electabuzz, Dratini, Dragonite, Delibird, Shelgon [Sword], Salamence [Sword], Electivire, Audino, Tyrantrum, Mimikyu, Boltund, Toxtricity, Gabite [Shield], Garchomp [Shield]
- G-Max: Toxtricity, Duraludon

### BALLIMERE LAKE (dens)
- Small: Nidoran♀, Nidorina, Nidoran♂, Nidorino, Clefairy, Zubat, Golbat, Slowpoke (Galar), Farfetch'd (Galar) [Sword], Haunter [Sword], Mr. Mime (Galar), Magmar, Omanyte [Sword], Cleffa, Tyrogue, Elekid, Magby, Mawile [Sword], Aron, Lairon, Swablu, Baltoy [Sword], Lileep, Anorith, Feebas, Snorunt, Relicanth, Bagon [Sword], Bronzor, Mime Jr., Munchlax, Woobat, Timburr, Gurdurr, Cottonee, Trubbish, Gothita [Sword], Joltik, Galvantula, Druddigon, Golett, Heatmor, Tyrunt, Dedenne, Carbink, Phantump, Noibat, Turtonator [Sword], Mimikyu, Skwovet, Greedent, Corvisquire, Gossifleur, Wooloo, Carkol, Sizzlipede, Sinistea, Sinistea (antique), Hatenna, Falinks, Pincurchin, Stonjourner [Sword], Indeedee, Duraludon, Dreepy, Ponyta (Galar) [Shield], Kabuto [Shield], Corsola (Galar) [Shield], Sableye [Shield], Gible [Shield], Solosis [Shield], Drampa [Shield], Rolycoly [Shield]
- Big: Butterfree, Nidoqueen, Nidoking, Clefable, Ninetales [Sword], Gengar [Sword], Kingler, Hitmonlee [Sword], Weezing (Galar), Electabuzz, Gyarados, Eevee, Vaporeon, Jolteon, Flareon, Omastar [Sword], Aerodactyl, Snorlax, Dratini, Dragonite, Crobat, Espeon, Umbreon, Shuckle, Delibird, Hitmontop, Aggron, Altaria, Whiscash, Claydol, Cradily, Armaldo, Milotic, Glalie, Shelgon [Sword], Salamence [Sword], Metang, Metagross, Bronzong, Electivire, Magmortar, Leafeon, Glaceon, Froslass, Swoobat, Audino, Conkeldurr, Whimsicott, Basculin, Garbodor, Gothorita [Sword], Gothitelle [Sword], Ferrothorn, Lampent, Chandelure, Golurk, Tyrantrum, Sylveon, Trevenant, Noivern, Araquanid, Corviknight, Eldegoss, Dubwool, Boltund, Coalossal, Toxtricity, Centiskorch, Polteageist, Polteageist (antique), Hattrem, Hatterene, Sirfetch'd [Sword], Mr. Rime, Drakloak, Dragapult, Arcanine [Shield], Machamp [Shield], Rapidash (Galar) [Shield], Hitmonchan [Shield], Kabutops [Shield], Gabite [Shield], Garchomp [Shield], Duosion [Shield], Reuniclus [Shield], Cursola [Shield], Alcremie [Shield]
- G-Max: Butterfree, Machamp [Sword], Kingler, Snorlax, Garbodor, Corviknight, Coalossal [Sword], Toxtricity, Centiskorch, Hatterene, Alcremie, Duraludon, Gengar [Shield]

### DYNA TREE HILL (dens)
- Small: Zubat, Golbat, Swablu, Woobat, Noibat, Corvisquire
- Big: Aerodactyl, Crobat, Delibird, Altaria, Swoobat, Audino, Noivern, Corviknight
- G-Max: Corviknight
