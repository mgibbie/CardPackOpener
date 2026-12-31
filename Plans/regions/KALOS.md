# Kalos: research notes (X and Y)

Written for building the region by hand in the look of a Game Boy Advance game: tiles of 16 px, one screen 15 x 10 tiles.
Everything here is told in our own words from the pages listed at the end. A second pass held every place and join, and a large sample of facts, against three other wikis (section 16). **"unsure"** marks what no page confirmed;
**"est."** marks a size worked out from pictures and from the walk described, never a measured one.

## Decisions we made
Ours, not the games'. Where one of them is still the owner's to make it says so, and the list at the end of this section gathers those.
1. **Getting in and out.** Kalos opens with all the other later regions when SINNOH's League is won, and it may be the first of them you see or the last. The S.S. ANNE brings you. Vaniville has no water, so nothing is drawn there but a **captain to talk to**, by the gate at the N end of the street; he takes you back to KANTO at any time. (The docks at Coumarine stay scenery.)
2. **Who you are.** You come with your whole team as a known CHAMPION, a guest of the professor. GRACE is your **host**, not your mother: you sleep in her spare room, and she does what the mother does in the games.
3. **Your Kalos starter** is still the story's first scene: TIERNO's box at Aquacorde, sent by Professor SYCAMORE; CHESPIN, FENNEKIN or FROAKIE. The KANTO three follow at the lab.
4. **Levels.** No level in this file is used. Every trainer, leader and wild fight follows the strongest of your team as the plan says; the numbers only show which place is harder than its neighbour. The same goes for gifts, trades and legendaries. The notes on how high a level "obeys" with each badge are the source's; a CHAMPION's team always obeys.
5. **"CHAMPION" means Kalos's own League.** You are a CHAMPION elsewhere before you arrive, so every gate below that asks for one (the train to Kiloude, the Unknown Dungeon, ZYGARDE, LOOKER, the Mega Stones) looks at DIANTHA being beaten, never at the title alone. In the same way the badges named are Kalos's eight, whatever others you hold, and a team that already knows CUT or SURF still waits for the Kalos badge that allows it.
6. **Both versions in one game.** Things found in X only or Y only are all here, at half the rate each; XERNEAS **and** YVELTAL can both be had (section 9).
7. **No other later region is needed.** LOOKER, the masked pair, and the rewards tied to KYUREM, GENESECT, SHAYMIN and the genies explain themselves or are extras you may never see; no scene waits for them. LOOKER, SINA and DEXIO turn up in ALOLA too: here as there they introduce themselves and never say you have met. LYSANDRE's end is told only here; the LYSANDRE in ALOLA's castle is another world's.
8. **Wild POKéMON.** The lists stand as in the source and stay the common part. Each place with a list gets at least one fakemon, and the Kalos species the games never put in the grass get a rare slot: both are laid out in **section 14**.
9. **The map to build** is X and Y's, not the cartoon's. Fire Ash's maps are a first draft; its story is not used, and it is credited.
10. **The fly map** is one page with seventeen towns and the League; where you land is in section 14. Vaniville, Aquacorde and Pokémon Village have no CENTER, so they have a tile of their own.
11. **For the last audit:** the 59 places in the join table of section 2 and the 15 inside places of section 4c are the full list. Nothing on them may be missing from the built region.
12. **One path inside (owner).** The later regions may be seen in any order, but inside Kalos there is one road. After every gym, and after every fight that counts as one, stands one choke point: a named spot on the road on that nobody passes until that step is done, with no way round. The section **Choke points** lists all of them, with what shuts each other way. Side places hang behind the step they belong to and have no order among themselves.

## What stands (30 December 2026)
Built, and played from VERMILION's pier to the HALL OF FAME and home again by four walks (`overworld/tests/kalos_walk_1..4_test.mjs`). Whoever
asks what the game has looks here first; the sections below are the source games', not ours.
- **Ground and people:** 324 maps from `tools/regions/KALOS` (87 places, written in the words of `tools/regionkit/GUIDE.md`), all 23 steps of the table
  "Choke points", 8 badges, 18 places to FLY to, 77 maps with wild POKéMON, all with a fakemon.
- **Its shops are furnished with what they sell:** the BICYCLE SHOP at CYLLAGE, and in LUMIOSE the STONE EMPORIUM, the HERBORISTE, the LOTO-ID CENTER, the
  JUICE SHOPPE, the GALETTE STAND, COIFFURE CLIPS and FRISEUR FURFROU.
- **Told another way, because the game has no such thing:** no clothes, hair, eye lenses or FURFROU trims (the shops wash, talk and sell other things), no Style and
  no tenth off, no O-Powers, no Battle Points (the BATTLE MAISON and the Institute pay in things), no horde, triple, rotation or inverse
  fight (single and double fights stand in; INVER draws one of four teams), no camera, no galettes (one Lava Cookie a day).
- **Its five legendaries are at home:** XERNEAS, YVELTAL, ZYGARDE, DIANCIE and VOLCANION have left HOOPA's rings. Whoever caught one in a ring does not meet it
  here again (at the climax it knows your own and goes without a fight, and the story goes on); whoever only knocked it out there does. One that faints here is back
  after the next HALL OF FAME. A battle saved before the move does not give a second one.
  CORALIE, the reactor's SCIENTIST and the woman at the planks have other words when theirs is not there: those are in the game's code, not in the place files.
  `overworld/ow_kalos_legends.js`.
- **To the live site** go the files made from `tools/regions/KALOS`; until the site serves them nothing of KALOS shows (`needs` in `overworld/regions_extra.json`).

**Still the owner's to decide** (built the way we suggest, until he says otherwise)
- What waits in the **Unknown Dungeon** and the **Sea Spirit's Den**. MEWTWO and the three birds live in KANTO in our game already, so here they would be seconds. Our suggestion: build both caves, keep the two Mewtwonites in the first, and give each one strong fakemon that is met only once. *Built so: KAIJUPITER in the first, MERMEIDON in the second.*
- Whether **ZYGARDE** lives here, in Terminus Cave (our suggestion: Kalos is its own region), or in ALOLA's Resolution Cave, where the later games also show it. *Built here.*
- Whether trainers who carry just-born POKéMON in the source (SHAUNA's first fight) should show them grown when the player's team is near level 100.

## How to read it
- **FA** = Fire Ash. "FA yes, 804, 40x58" means it has a map with that id and that size in tiles. Its tiles are 32 px, exactly
  twice ours, so 40x58 of theirs is 40x58 of ours. Its maps follow the cartoon: a first draft, never the layout to trust.
- Levels are the source games' and are not used by ours (decision 4): they only show the **order**, and how strong a foe is beside its
  neighbours.
- **X only / Y only**: ours is one game, so both belong in it, at half the rate each.
- In the wild lists: *flowers* are walked through like tall grass, each colour with its own table; *horde* = five weak ones at once; *ambush* =
  something that jumps out (a shaking bush, a shadow, a fall from the roof, a chase). Where a list says "the shaking lists" no rate was given.
- "(hidden)" = found with the item finder only (here called the Dowsing Machine). "needs CUT" and so on = what you must have to reach it.
- Teams are written NAME LEVEL. Where three lines differ only in the last one or two, they follow the starter you took.
- Sizes in screens are wide x tall.

## 1. The region in short
- A land shaped like a five-pointed star, drawn after northern France: a round capital in the middle, a sea coast in the west,
  mountains and snow in the east. Three thirds: **Central** (Vaniville to Camphrier, Lumiose, Routes 1-7 and 22), **Coastal**
  (Connecting Cave to Coumarine, Routes 8-13 and Azure Bay) and **Mountain** (Laverre to Snowbelle, Routes 14-21, Victory Road).
  The Pokédex is split the same way, and SINA and DEXIO, the professor's helpers, hand over each next part.
- Tone: elegance, fashion, food, gardens, castles, and an old war nobody quite remembers. Every route has a second, French name on its sign.
- New to the series here, and worth keeping: roller skates, riding POKéMON, clothes and hair, hordes, sky battles, the FAIRY type,
  Mega Evolution, the Exp. Share for the whole team, O-Powers, a city with taxis.
- **Arriving.** The first town of the story, Vaniville, is inland and has no water, so the captain of the S.S. ANNE there is only somebody to talk to, by the gate at the N end of its street.
  (The region's docks are at Coumarine; Shalour and Ambrette also lie on the sea. All three come mid-story.)
- The story runs in one line. The road has no branches, only side places (see **Choke points**): Vaniville, Santalune, Lumiose, Camphrier, Ambrette, Cyllage, Geosenge, Shalour, Coumarine,
  the Power Plant, Lumiose, Laverre, Dendemille, Anistar, LYSANDRE's labs, Geosenge's hidden base, Couriway, Snowbelle, Victory Road, the League. Kiloude is for after it.

### Counts
- **59 places** with an entry of their own: 9 cities (Santalune City, Lumiose City, Cyllage City, Shalour City, Coumarine City, Laverre City, Anistar City, Snowbelle City, Kiloude City), 8 towns (Vaniville Town, Aquacorde Town, Camphrier Town, Ambrette Town, Geosenge Town, Dendemille Town, Couriway Town, Pokémon Village), 22 routes, one forest, one stretch of sea (Azure Bay), 9 caves (Connecting Cave, Glittering Cave, Reflection Cave, Sea Spirit's Den, Frost Cavern, Terminus Cave, Unknown Dungeon, Victory Road, Chamber of Emptiness) and 9 buildings or grounds with an entry of their own (Shabboneau Castle, Parfum Palace, Battle Chateau, Team Flare Secret HQ, Tower of Mastery, Kalos Power Plant, Poké Ball Factory, Lost Hotel, Pokémon League).
- Inside those: Lysandre Labs and its café count as part of Lumiose here; Friend Safari and the Battle Maison as part of Kiloude; the Day Care and the berry field as part of Route 7. Fifteen such places inside places have short entries of their own in section 4c.
- 8 gyms, 1 League with 4 chambers and a champion, 1 battle hall, 1 battle institute, 1 battle chateau, 4 roads or grounds crossed on a POKéMON's back.
- **Fire Ash has a map for 34 of them**, 25 are to be built from nothing (section 11).

## 2. The map
### Positions
Read off the boxes of a clickable Kalos picture map about 320 wide and 210 high (x to the right, y down). Good for the town map and for which side things join.

| Place | Kind | x | y | | Place | Kind | x | y |
|---|---|---|---|---|---|---|---|---|
| Vaniville Town | town | 212 | 181 | | Azure Bay | sea | 95 | 50 |
| Route 1 | route | 212 | 168 | | Sea Spirit's Den | cave | 80 | 38 |
| Aquacorde Town | town | 212 | 157 | | Coumarine City | city | 110 | 63 |
| Route 2 | route | 212 | 145 | | Route 13 | route | 133 | 69 |
| Santalune Forest | forest | 212 | 135 | | Kalos Power Plant | building | 122 | 85 |
| Route 3 | route | 203 | 128 | | Route 14 | route | 165 | 46 |
| Santalune City | city | 198 | 118 | | Laverre City | city | 165 | 24 |
| Route 4 | route | 182 | 102 | | Poké Ball Factory | building | 164 | 11 |
| Lumiose City | city | 166 | 78 | | Route 15 | route | 192 | 43 |
| Route 5 | route | 145 | 103 | | Lost Hotel | building | 191 | 55 |
| Camphrier Town | town | 131 | 121 | | Route 16 | route | 196 | 70 |
| Shabboneau Castle | building | 131 | 112 | | Dendemille Town | town | 219 | 63 |
| Route 6 | route | 111 | 106 | | Frost Cavern | cave | 232 | 68 |
| Parfum Palace | building | 95 | 94 | | Route 17 | route | 250 | 72 |
| Route 7 | route | 100 | 120 | | Anistar City | city | 281 | 80 |
| Battle Chateau | building | 100 | 112 | | Route 18 | route | 290 | 88 |
| Connecting Cave | cave | 70 | 120 | | Terminus Cave | cave | 307 | 78 |
| Cyllage City | city | 56 | 120 | | Couriway Town | town | 298 | 96 |
| Route 8 | route | 62 | 140 | | Route 19 | route | 284 | 107 |
| Ambrette Town | town | 72 | 159 | | Snowbelle City | city | 271 | 117 |
| Route 9 | route | 94 | 159 | | Route 20 | route | 264 | 138 |
| Glittering Cave | cave | 116 | 158 | | Pokémon Village | town | 258 | 158 |
| Route 10 | route | 42 | 110 | | Unknown Dungeon | cave | 246 | 158 |
| Geosenge Town | town | 29 | 100 | | Route 21 | route | 252 | 116 |
| Team Flare Secret HQ | building | 20 | 92 | | Victory Road | cave | 235 | 110 |
| Route 11 | route | 33 | 90 | | Pokémon League | building | 234 | 90 |
| Reflection Cave | cave | 41 | 84 | | Route 22 | route | 216 | 117 |
| Shalour City | city | 47 | 76 | | Chamber of Emptiness | cave | 221 | 125 |
| Tower of Mastery | building | 47 | 62 | | Kiloude City | city | 240 | 194 |
| Route 12 | route | 78 | 69 | |  |  |  |  |

A route is given by its middle. Placed by us, not read off the map: Shabboneau Castle, Tower of Mastery, Battle Chateau, Unknown Dungeon and the secret HQ (each beside its neighbour).

### A rough grid
Every place in its true place against the others. One cell is about 11 x 9 of the units above; where two fell on one cell, one of them is moved to the nearest free one.

```
.  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .
.  .  .  .  .  .  .  .  .  .  .  .  .  .  PB .  .  .  .  .  .  .  .  .  .  .  .  .  .
.  .  .  .  .  .  .  .  .  .  .  .  .  .  LA .  .  .  .  .  .  .  .  .  .  .  .  .  .
.  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .
.  .  .  .  .  .  SD .  .  .  .  .  .  .  14 .  15 .  .  .  .  .  .  .  .  .  .  .  .
.  .  .  .  .  .  .  AZ .  .  .  .  .  .  .  .  LH .  .  .  .  .  .  .  .  .  .  .  .
.  .  .  TM .  .  .  .  .  CO .  .  .  .  .  .  .  .  .  DE .  .  .  .  .  .  .  .  .
.  .  .  .  .  .  12 .  .  .  .  13 .  .  .  .  .  16 .  .  FC 17 .  .  .  .  .  .  .
.  .  .  SH .  .  .  .  .  .  .  .  .  .  LU .  .  .  .  .  .  .  .  .  AN .  .  TC .
.  .  11 RC .  .  .  .  .  .  KP .  .  .  .  .  .  .  .  .  PL .  .  .  .  18 .  .  .
HQ GE .  .  .  .  .  PP .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  CW .  .
.  .  .  .  .  .  .  .  .  R6 .  .  R5 .  .  R4 .  .  .  .  .  .  .  .  .  19 .  .  .
.  .  .  10 .  .  .  .  BC .  .  SC .  .  .  .  .  SA 22 .  VR .  21 SN .  .  .  .  .
.  .  .  .  CY CC .  .  R7 .  .  CA .  .  .  .  .  .  .  CE .  .  .  .  .  .  .  .  .
.  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  R3 SF .  .  .  .  .  .  .  .  .  .
.  .  .  .  R8 .  .  .  .  .  .  .  .  .  .  .  .  .  R2 .  .  .  .  20 .  .  .  .  .
.  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .
.  .  .  .  .  AM .  R9 .  GC .  .  .  .  .  .  .  .  AQ .  .  UD PV .  .  .  .  .  .
.  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  R1 .  .  .  .  .  .  .  .  .  .
.  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  VV .  .  .  .  .  .  .  .  .  .
.  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .
.  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  KI .  .  .  .  .  .  .
```
Key: VV Vaniville Town, R1 Route 1, AQ Aquacorde Town, R2 Route 2, SF Santalune Forest, R3 Route 3, SA Santalune City, R4 Route 4, LU Lumiose City, R5 Route 5, CA Camphrier Town, SC Shabboneau Castle, R6 Route 6, PP Parfum Palace, R7 Route 7, BC Battle Chateau, CC Connecting Cave, CY Cyllage City, R8 Route 8, AM Ambrette Town, R9 Route 9, GC Glittering Cave, 10 Route 10, GE Geosenge Town, HQ Team Flare Secret HQ, 11 Route 11, RC Reflection Cave, SH Shalour City, TM Tower of Mastery, 12 Route 12, AZ Azure Bay, SD Sea Spirit's Den, CO Coumarine City, 13 Route 13, KP Kalos Power Plant, 14 Route 14, LA Laverre City, PB Poké Ball Factory, 15 Route 15, LH Lost Hotel, 16 Route 16, DE Dendemille Town, FC Frost Cavern, 17 Route 17, AN Anistar City, 18 Route 18, TC Terminus Cave, CW Couriway Town, 19 Route 19, SN Snowbelle City, 20 Route 20, PV Pokémon Village, UD Unknown Dungeon, 21 Route 21, VR Victory Road, PL Pokémon League, 22 Route 22, CE Chamber of Emptiness, KI Kiloude City.

### How it all joins
| From | Side | To | What is in the way the first time |
|---|---|---|---|
| Vaniville Town | N | Route 1 | the gate at the edge of town; you must have dressed and gone down |
| Route 1 | N | Aquacorde Town | nothing |
| Aquacorde Town | N, over the bridge | Route 2 | you need a Kalos starter, and must have shown it to your host; your neighbour stands on the bridge till then |
| Route 2 | N | Santalune Forest | nothing |
| Santalune Forest | N | Route 3 | nothing |
| Route 3 | N | Santalune City | nothing |
| Santalune City | N | Route 4 | the BUG BADGE (ALEXA, a reporter, stands at the north exit and sends you to VIOLA first) |
| Santalune City | E | Route 22 | open from the start, and a dead end until eight badges |
| Route 22 | E | Victory Road's gate house | eight badges; the guard turns you back at the W door |
| Route 22 | by water and up a fall | Chamber of Emptiness | SURF, WATERFALL (so the ICEBERG BADGE) |
| Route 4 | N, gate house (the city's south-east gate) | Lumiose City (South Boulevard) | nothing |
| Lumiose City | SW, gate house | Route 5 | the visit to the lab |
| Lumiose City | W, gate house | Route 13 | the power cut, until the Power Plant is freed |
| Lumiose City | N, gate house | Route 14 | the VOLTAGE BADGE and the talk with LYSANDRE |
| Lumiose City | E, gate house | Route 16 | the city's shut north half, then a guard at the gate until the Poké Ball Factory is free [ours]; the gate is in the north-east |
| Lumiose Station | train | Kiloude City | the League, then the TMV Pass |
| Route 5 | SW | Camphrier Town | nothing |
| Camphrier Town | N, a drawbridge | Shabboneau Castle | nothing |
| Camphrier Town | W | Route 7 | nothing |
| Route 7 | N, a fork at its east end | Route 6 | nothing |
| Route 6 | NW | Parfum Palace | a toll of 1000 at the golden gate |
| Route 7 | W, two cave mouths | Connecting Cave | SNORLAX on the bridge; the north mouth is a dead end until STRENGTH (CLIFF BADGE) |
| Connecting Cave | W | Route 8 (the clifftop) | nothing |
| Connecting Cave | NW | Cyllage City | STRENGTH (CLIFF BADGE) |
| Route 8, clifftop | S | Ambrette Town | nothing |
| Route 8, beach | S | Ambrette's aquarium | the back door is locked until TEAM FLARE is beaten in Glittering Cave [ours] |
| Route 8, beach | N | Cyllage City | nothing |
| Ambrette Town | E, gate house | Route 9 | nothing |
| Route 9 | E | Glittering Cave | only on a RHYHORN's back |
| Cyllage City | NW, over a bridge | Route 10 | the CLIFF BADGE; two climbers mend the bridge till then [ours] |
| Route 10 | N | Geosenge Town | nothing |
| Geosenge Town | E, then N | Route 11 | two backpackers, until you fight KORRINA |
| Geosenge Town | NW, a door in the old stones | TEAM FLARE's secret base | shut until the button in Lysandre Labs is pressed; the climax, once only |
| Route 11 | N | Reflection Cave | nothing |
| Reflection Cave | N | Shalour City | nothing |
| Shalour City | N, a sandbank | Tower of Mastery | nothing |
| Shalour City | E, gate house | Route 12 | the RUMBLE BADGE; then SURF is given in the gate |
| Route 12 | N, by sea | Azure Bay | SURF |
| Azure Bay | a cave in its north islet | Sea Spirit's Den | nothing is in it until the roaming bird settles |
| Route 12 | E | Coumarine City, coast half | SURF, over a strait on Route 12 |
| Coumarine, coast half | monorail | Coumarine, cliff half | nothing; it is free |
| Coumarine, cliff half | E, gate house | Route 13 | the PLANT BADGE; a hiker holds the door [ours] |
| Route 13 | S, bridges | Kalos Power Plant | the pass a grunt drops |
| Route 13 | E | Lumiose City | the power cut |
| Route 14 | N | Laverre City | nothing |
| Laverre City | N | Poké Ball Factory | three factory hands across the way [ours: the hands], until the FAIRY BADGE brings the news |
| Laverre City | E, gate house | Route 15 | a gate man, until the factory is free |
| Route 15 | E | Dendemille Town | nothing |
| Route 15 | S | Route 16 | STRENGTH (CLIFF BADGE, long had by now); neither road can be reached before the factory is free |
| Route 15, Route 16 | stairs down in ruined houses | Lost Hotel | nothing; two halves that do not meet |
| Dendemille Town | N, a stone bridge by the windmill | Frost Cavern | nothing |
| Dendemille Town | E, the south-east corner | Route 17 | MAMOSWINE has gone off to Frost Cavern |
| Route 17 | E | Anistar City | only on a MAMOSWINE's back |
| Anistar City | S, gate house | Route 18 | workmen, until the base under Geosenge falls |
| Route 18 | a cave door | Terminus Cave | nothing |
| Route 18 | S | Couriway Town | nothing |
| Couriway Town | SW | Route 19 | nothing |
| Route 19 | SW | Snowbelle City | your three friends, on the bridge |
| Snowbelle City | S | Route 20 | nothing |
| Route 20 | SW, by the sunlit opening in the west | Pokémon Village | a maze of woods |
| Pokémon Village | W, over the river | Unknown Dungeon | CHAMPIONS only |
| Snowbelle City | W | Route 21 | the ICEBERG BADGE; a guard and a barrier fill the gate |
| Route 21 | W | Victory Road's gate house | nothing |
| Victory Road's gate house | N | Victory Road | a hall that checks each of eight badges; from Snowbelle's side you hold them all by then |
| Victory Road | N | Pokémon League | nothing |

### Gates, in the order they open
1. The starter, at Aquacorde: Route 2. 2. BUG BADGE: Route 4. 3. The lab: Route 5; of Lumiose, the south half only. 4. The Poké Flute: SNORLAX. 5. TEAM FLARE in Glittering Cave: the beach and Cyllage.
6. CLIFF BADGE: Route 10, and STRENGTH, which GRANT gives before his gym. 7. KORRINA at Geosenge: Route 11. 8. Your rival at the tower: KORRINA's gym. 9. RUMBLE BADGE: SURF, Route 12. 10. PLANT BADGE: Route 13 (in the games FLY too; ours works from the first day).
11. The Power Plant: Lumiose's north half. 12. VOLTAGE BADGE: Route 14. 13. FAIRY BADGE: the factory. 14. The factory: Route 15, and Lumiose's gate to Route 16. 15. ABOMASNOW freed: MAMOSWINE, Route 17.
16. PSYCHIC BADGE: LYSANDRE's broadcast, his labs. 17. The button in the labs: the base under Geosenge. 18. The base falls: Route 18. 19. Your three friends on Route 19: Snowbelle, and HM05 WATERFALL. 20. WULFRIC fetched: his gym.
21. ICEBERG BADGE: Route 21, WATERFALL, and with eight badges Victory Road. 22. Your rival on the ledge. 23. CHAMPION: the train, Unknown Dungeon, ZYGARDE, the birds. The exact spots are under **Choke points**.

**Field moves.** CUT (HM01, Parfum Palace; BUG BADGE), STRENGTH (HM04, GRANT; CLIFF BADGE), SURF (HM03, your rival; RUMBLE BADGE), FLY (HM02, SYCAMORE at Coumarine; the PLANT BADGE in the games, but ours works from the first day, to towns seen in play),
WATERFALL (HM05, SHAUNA; ICEBERG BADGE), ROCK SMASH (TM94, Ambrette; no badge named, so the gift itself allows it [ours]), FLASH (TM70, TIERNO in Reflection Cave; no cave here needs it).

## Choke points
The one path, step by step. Gyms and the fights that count as one are in bold. `tools/regions/KALOS/chokes.json` says the same with every road, and `node tools/regions/chokes.mjs KALOS` proves that nobody gets past. **[ours]** marks what we invented. Numbers in brackets are tiles (x, y) on the map named.

- **What you bring opens nothing.** A field move learned elsewhere waits for the Kalos badge: CUT for the BUG, STRENGTH for the CLIFF, SURF for the RUMBLE, WATERFALL for the ICEBERG BADGE. ROCK SMASH works once the woman at Ambrette has given you TM94 [ours]; it opens no road. FLASH is needed nowhere. DIVE and ROCK CLIMB have nothing to do here. A bicycle opens nothing. An ESCAPE ROPE goes back to the mouth you came in by.
- **FLY** works from the first day, but only to towns where you have been in play, so it goes round nothing. In Lumiose it lands at the south CENTER, never in the dark half. Lumi Cabs and the GOGOAT Shuttle stay in the lit south half until the Power Plant is free [ours].
- **Never shut in.** Every choke point looks ahead, none behind. The road back to Vaniville and the captain is open at every step, and a CENTER lies on the open side of each. RHYHORN and MAMOSWINE wait at both ends of their roads. One place is met once only, the base under Geosenge; its door lets you out again until LYSANDRE has fallen [ours].
- **Stand in the way.** Where a way is wider than the person in it, he steps up and turns you back on every tile of the row named, never only on his own.

| After whom | Shut road and exact spot | What stands there | What opens it | Other ways round, and what shuts them |
|---|---|---|---|---|
| 1 the starter (Aquacorde) | Aquacorde to Route 2: the stone bridge, KalosAquacordeTown (14-17, 2) | Your neighbour, who wants all five to set out together | The starter chosen, SHAUNA beaten, the letter shown to GRACE | None: the river fills the rest, and SURF waits for the RUMBLE BADGE |
| **2 VIOLA** (Santalune, BUG BADGE) | Santalune to Route 4: the N exit, KalosSantaluneCity (12-15, 2) | ALEXA, who comes over from (16, 5) and sends you to her sister | The BUG BADGE | Route 22 is open but a dead end: its gate house wants eight badges, its falls SURF and WATERFALL |
| 3 SYCAMORE (Lumiose, the lab) | Lumiose to Route 5: the gate house, KalosLumioseCitySouthBoulevardWest (6, 24) before the door (6, 23) | The gate guard: the professor is waiting for you | SYCAMORE beaten in the lab, then the talk in Café Soleil | The dark north half: see 11 |
| 4 the FURFROU (Parfum Palace) | Route 7, E bank to W bank: the bridge, KalosRoute7 (57-59, 12-13) | SNORLAX asleep over the whole width | The Poké Flute, then the fight | The river needs SURF. Route 6 is a dead end |
| 5 TEAM FLARE (Glittering Cave) | Ambrette to the beach of Route 8: the aquarium's back door, KalosAmbretteAquarium_B1F (2-3, 13) | A locked door; the keeper has seen red suits on the beach [ours] | TEAM FLARE beaten and the fossil man home | No way down from the clifftop. The sea needs SURF. Connecting Cave's N passage needs STRENGTH at the boulder (12, 7) |
| **6 GRANT** (Cyllage, CLIFF BADGE) | Cyllage to Route 10: the bridge, KalosCyllageCity (11-12, 8) | Two of GRANT's climbers mending the planks [ours] | The CLIFF BADGE | The sea by the bridge needs SURF |
| 7 KORRINA, the street fight (Geosenge) | Geosenge to Route 11: the E exit, KalosGeosengeTown (43, 11-16) | Two backpackers across the way | KORRINA beaten | None: the stone door in the NW is shut until 17 |
| 8 your rival (Tower of Mastery) | KORRINA's gym in Shalour: its own door (43, 28) | A shut skate rink: she is at the tower with GURKINN | Your rival beaten for the Mega Ring | None needed: the road on is shut by 9 |
| **9 KORRINA** (Shalour, RUMBLE BADGE) | Shalour to Route 12: the gate house, KalosShalourCity (52, 27) before the door (52, 26) | The gate keeper | The RUMBLE BADGE; your rival is inside with SURF | The sea N of town and the strait on Route 12 need SURF, so the same badge |
| **10 RAMOS** (Coumarine, PLANT BADGE) | Coumarine to Route 13: the gate house, KalosCoumarineCityCliff (39, 30) before the door (39, 29) | A hiker who holds the door against the hard wind [ours] | The PLANT BADGE | None: the coast half and the monorail lead nowhere else |
| 11 ALIANA (Kalos Power Plant) | Route 13 to Lumiose: the gate house, KalosRoute13 (68-70, 20) before the door (69, 19) | Three workmen; no light, no way in | ALIANA beaten; the lights come back | From the south half: shutters on every way N. KalosLumioseCitySouthBoulevardWest (14-17, 1) and (48-51, 1), KalosLumioseCitySouthBoulevardEast (70-73, 1), the hub end of VERNAL AVENUE on CENTRICO PLAZA (15-18, 38), and MAGENTA PLAZA (6, 51). They lift with the same step |
| **12 CLEMONT** (PRISM TOWER, VOLTAGE BADGE) | Lumiose to Route 14: the gate house, KalosLumioseCityRougePlaza (18, 7) before the door (18, 6) | The gate guard | The VOLTAGE BADGE, and the talk with LYSANDRE in his café | The gate to Route 16, KalosLumioseCityJaunePlaza (32, 51) before the door (32, 50), has a guard until 14 [ours]. Without him Route 16 and the STRENGTH boulder would lead round by Route 15 |
| **13 VALERIE** (Laverre, FAIRY BADGE) | Laverre to the Poké Ball Factory: the N way, KalosLaverreCity (25-27, 1) | Three factory hands arm in arm, who say all is well [ours] | The FAIRY BADGE; then SHAUNA and TREVOR bring the news | The E gate house is shut until 14, and so is Lumiose's gate to Route 16 |
| 14 CELOSIA and BRYONY (Poké Ball Factory) | Laverre to Route 15: the gate house, KalosLaverreCity (50, 25) before the door (50, 24) | A gate man: nobody goes out while TEAM FLARE is about | Both beaten | Lumiose's gate to Route 16 opens with the same step [ours] |
| 15 MABLE and the ABOMASNOW (Frost Cavern) | Dendemille to Route 17: the E exit, KalosDendemilleTown (44, 32-35) | Deep snow, an empty stall and MAMOSWINE's keeper | ABOMASNOW freed; MAMOSWINE comes home | None: Route 17 is one trench, and no move melts snow |
| **16 OLYMPIA** (Anistar, PSYCHIC BADGE) | Lumiose to Lysandre Labs: the bookcase, KalosLysandreLabs_Cafe (9-10, 1) | A bookcase that does not move, and a waiter who shows you back to your table | The PSYCHIC BADGE brings the broadcast; then the waiter and waitress fight | On the road out of Anistar itself the workmen of 18 already stand, so you cannot go on that way either. The stone door at Geosenge is shut until 17 |
| 17 XEROSIC (Lysandre Labs) | Geosenge to TEAM FLARE's base: the stone door, KalosGeosengeTown (6, 4) before (6, 5) | Old stone nobody can move | The button pressed; the ground shakes and the door stands open | None: it is the only way in |
| **18 LYSANDRE** (the base) | Anistar to Route 18: the S gate house, KalosAnistarCity (10, 36) before the door (10, 35) | Workmen: the ground shakes and the valley road is shut | LYSANDRE beaten and the base fallen in | None: the strand below Anistar joins no other water, and Terminus Cave opens on Route 18 only |
| 19 SHAUNA, TIERNO and TREVOR (Route 19) | Route 19, Couriway side to Snowbelle side: the long bridge, KalosRoute19 (25-40, 7-8) | Your three friends, one after another, each across both rows | All three beaten; SHAUNA gives WATERFALL | The swamp below comes up on the Couriway side only |
| 20 WULFRIC in the woods (Pokémon Village) | WULFRIC's gym in Snowbelle: its own door (30, 17) | A guard: the leader is out walking | WULFRIC met in Pokémon Village | None needed: the road on is shut by 21 |
| **21 WULFRIC** (Snowbelle, ICEBERG BADGE) | Snowbelle to Route 21: the W gate, KalosSnowbelleCity (2, 18-21) | A guard and a barrier over the whole gap | The ICEBERG BADGE | From Route 22 the badge guard turns you back just inside the W door of KalosVictoryRoad_Gate (column 3), so nobody walks through it to Route 21 without eight badges |
| 22 your rival (Victory Road) | Up to the ledge, and above it: KalosVictoryRoad_OutsideEast (15, 10-16) | Your rival, who calls you wherever you cross | Your rival beaten | None: the ledge is the only way from Room 2 to Room 3 |
| **23 the League**: the four in any order, then DIANTHA | Lumiose to Kiloude: the ticket gates in KalosLumioseStation | No train without the TMV Pass | DIANTHA beaten | None: Kiloude has no road, and FLY goes only where you have been. The Unknown Dungeon's guard, ZYGARDE's room and the labs' hidden floor wait for the same step |

**Side places, and the step they hang behind.** After 1: Route 22 (its best things need later badges). After 3: Shabboneau Castle, Route 6. After 4: the Day Care, the berry field, the Battle Chateau. After 9: Azure Bay, the ranch, the empty Sea Spirit's Den. After 11: the museum, Hotel Richissime, the station hall. After 14: Route 16, both halves of the Lost Hotel. After 18: Terminus Cave, Couriway Station. After 21: the Chamber of Emptiness. After 23: Kiloude with the Battle Maison and the Friend Safari, the Unknown Dungeon.

### The Mart
Every POKéMON CENTER here has the Mart inside: the nurse in the middle, a **fitting room** to change clothes on her left, the **counters** on her right. The first counter is the same everywhere
and grows with badges; with all eight it holds Poké Ball 200, Great Ball 600, Ultra Ball 1200, Potion 300, Super Potion 700, Hyper Potion 1200, Max Potion 2500, Full Restore 3000, Revive 1500,
Antidote 100, Paralyze Heal 200, Awakening 250, Burn Heal 250, Ice Heal 250, Full Heal 600, Escape Rope 550, Repel 350, Super Repel 500, Max Repel 700. What the badges add: **none** Poké Ball, Potion; **1** Great Ball, Super Potion, Antidote, Paralyze Heal, Awakening, Burn Heal, Ice Heal, Repel, Escape Rope; **2** Hyper Potion, Revive, Super Repel; **3** Ultra Ball, Full Heal, Max Repel; **4** Max Potion; **5** Full Restore.
Cities have a second counter, listed with each. No CENTER or Mart: Vaniville, Aquacorde (two small shops instead), Parfum Palace, Pokémon Village.

## 3. Central Kalos
### Vaniville Town
*Town. FA no.*
- **Joins:** N to Route 1, through a gate in the town wall. Nothing else. FLY lands here.
- **Size and shape:** est. 2 x 2 screens. One short cobbled street runs down from the gate to a small square with your host's house (yours, in the games) and the next-door house side by side: your rival's at the far east, your host's between it and the gate. A third house stands to the west with a small garage. Small gardens in the south.
- **Look:** grey cobbles, low brick planters with white and yellow flowers, hedges, stone cottages with steep roofs, a fence round your yard.
- **Buildings:** *GRACE's house, where you lodge*: downstairs an open kitchen, a living room with a fireplace and a big television, her room at the back; upstairs the guest room, yours (bed, television, game console, PC, and a mirror you must use to get out of your pyjamas). *Your rival's house* next door: a living and dining room, the kitchen at the back, a bedroom upstairs, the family at home. *The west house*: a family with two sons who want to travel.
- **People:** GRACE, your host (your mother in the games), once a RHYHORN racer; her RHYHORN in the yard, which you can ride a few steps round the garden; the FLETCHLING that wakes you. About 11 people in all, and ours adds the captain. GRACE gives a Potion, the Town Map and the Holo Caster (a picture telephone; news and friends call you on it through the whole story) once she has read the professor's letter.
- **Scenes:** the start; the letter; the morning after the credits (SHAUNA at the door, who swaps you the starter she took, level 5, for anything at all).
- **Wild, trainers, shops:** none.
- Items: Your host hands you: Potion, Town Map, Holo Caster.

### Route 1 (Vaniville Pathway)
*Route. FA no.*
- **Joins:** S Vaniville, N Aquacorde.
- **Size and shape:** est. 1 x 2 screens: one straight lane that ends in a stone arch. The shortest route in the region.
- **Look:** pale grey gravel, thick leafy trees both sides, round clipped bushes, a few flowers.
- **People, items, wild, trainers:** none.

### Aquacorde Town
*Town. FA no.*
- **Joins:** S Route 1, N Route 2 by a stone bridge over the river.
- **Size and shape:** est. 2 x 2 screens. From the arch in the south a paved square opens, with café tables to the south-west; broad steps lead on past the shops to the bridge at the top.
- **Look:** peach-coloured stone paving, wide shallow steps, iron lamps, awnings, a river along the north edge, low walls. Blue roofs, a fountain in the middle of the square, a look-out just east of where the bridge starts. A **Photo Spot**.
- **Buildings:** a **Poké Ball shop** (green awning, west side of the upper square); a **Potion shop** (east side); north of that a shop whose keeper heals your team for nothing, which stands in for a CENTER.
- **People:** at the café table SHAUNA, TIERNO, TREVOR and your neighbour (CALEM or SERENA). By the fountain, near a blue sign at the steps, a man with a free Potion. About 17 people.
- **Scenes:** the four choose a nickname for you; TIERNO sets three Poké Balls on the table; SHAUNA takes the starter weak to yours, your neighbour the one strong against it; TREVOR gives the Pokédex, TIERNO the professor's letter for your host. SHAUNA asks for the first fight as you leave.
- Trainers:
  - Pokémon Trainer Shauna: Froakie 5
  - Pokémon Trainer Shauna: Chespin 5
  - Pokémon Trainer Shauna: Fennekin 5
- Items: Given: Prof's Letter (your rival), Potion (the man by the Potion shop).
- PokéBall Shop: Poké Ball 200.
- Potion Shop: Potion 300.

### Route 2 (Avance Trail)
*Route. FA no.*
- **Joins:** S Aquacorde (over the bridge), N Santalune Forest.
- **Size and shape:** est. 2 x 2 screens. A dirt path winds north through lawns with a few patches of tall grass; low ledges to hop back south; a small pond in the north-west.
- **Look:** pale earth, bright grass, light woods.
- **Scenes:** your neighbour shows how to catch one, with SHAUNA looking on, and gives ten Poké Balls. YOUNGSTER AUSTIN at the north end is the first trainer. Nothing lies about.
- Wild:
  - tall grass / cave floor: Bunnelby 20% (L2-3), Fletchling 20% (L2-3), Scatterbug 20% (L2-3), Zigzagoon 15% (L3-4), Pidgey 14% (L3-4); **X only** Weedle 11% (L3-4); **Y only** Caterpie 11% (L3-4)
- Trainers:
  - Youngster Austin: Zigzagoon 5

### Santalune Forest
*Forest. FA no.*
- **Joins:** S Route 2, N Route 3.
- **Size and shape:** est. 3 x 3 screens. A bow to VIRIDIAN FOREST, and it feels like it: in from the south, right, up the east side, then west across the middle, a little south, and north out at the top. The dead ends west and north-west hold items.
- **Look:** deep green, a blue-grey path, big trunks, shafts of light, tall grass in the clearings.
- **People:** SHAUNA walks behind you all the way and heals your team; TIERNO, TREVOR and your neighbour turn up near the exit.
- **After the League:** the Mega Stone of PINSIR (X) or HERACROSS (Y) glints near the south end between 8 and 9 in the evening.
- Wild:
  - tall grass / cave floor: Scatterbug 20% (L2-3), Pansage 10% (L4), Pansear 10% (L4), Panpour 10% (L4), Fletchling 10% (L4), Pikachu 6% (L3-4); **X only** Weedle 20% (L2-3), Caterpie 10% (L2), Kakuna 4% (L4); **Y only** Caterpie 20% (L2-3), Weedle 10% (L2), Metapod 4% (L4)
- Trainers:
  - Youngster Joey: Scatterbug 3, Fletchling 3
  - Lass Anna: Pikachu 5
  - Lass Lise: Weedle 2, Bunnelby 4
- Items: Given: Poké Ball (your rival), Paralyze Heal (SHAUNA). On the ground: Potion, Antidote in a corner, Poké Ball just E of the LASS, and by the entrance Pinsirite (X only) or Heracronite (Y only).

### Route 3 (Ouvert Way)
*Route. FA no.*
- **Joins:** S Santalune Forest, N Santalune City.
- **Size and shape:** est. 2 x 3 screens. The path climbs north from the woods by a stone stair; a ledge above a shelf of grass; a pond on the east side whose far bank needs SURF; a thorn tree (CUT) beside the north exit.
- **Look:** lawns, ponds, neat hedges as the city nears.
- **Scenes:** the friends part at the south end; your neighbour hands you a small book of advice for travellers.
- Wild:
  - tall grass / cave floor: Bidoof 20% (L3-4), Bunnelby 20% (L3-4), Fletchling 20% (L3-5), Pidgey 10% (L4), Azurill 10% (L5), Burmy 10% (L5), Pikachu 5% (L4-5), Dunsparce 5% (L5)
  - surfing: Masquerain 66% (L25-27), Marill 34% (L25-27)
  - fishing - Old Rod: Magikarp 100% (L15)
  - fishing - Good Rod: Goldeen 65% (L25), Corphish 35% (L25)
  - fishing - Super Rod: Gyarados 65% (L35), Seaking 30% (L35), Crawdaunt 5% (L35)
- Trainers:
  - Preschooler Oliver: Caterpie 2, Azurill 4
  - Preschooler Ella: Pichu 5
  - Schoolgirl Bridget: Bidoof 6
  - Schoolboy Brighton: Pansage 3, Pansear 3, Panpour 3
- Items: Given: Adventure Rules (your rival). On the ground: Super Potion under the ledge below Santalune City. SURF over the pond: Dawn Stone. CUT at the N end: Revive.

### Santalune City
*City, 1st gym. FA yes: id 799, 60x50 tiles, about 4 x 5 screens; 800 a house, 801 the CENTER, 802 the Gym (40x40).*
- **Joins:** S Route 3, N Route 4 (a dirt path past the school), E Route 22. FLY.
- **Size and shape:** est. 3 x 3 screens: a round street of brick about a fountain, short streets out of it to the three gates, a few steps up on the west side.
- **Look:** cream walls, green roofs, brick laid in rings, flower tubs, lamps, a **fountain with a ROSELIA-like statue**.
- **Buildings:** *CENTER* just north of the south gate. *Boutique* (hats and bags) east of it. *A girl's house* west of it: she tells how much a POKéMON likes you. *East of the fountain* a boy with a Great Ball; *west of it* HIKER CLIFF, who swaps his FARFETCH'D for a BUNNELBY. *Trainers' School* north of the fountain: pupils who explain types and status, a teacher with three X Attacks and three X Defenses. *Gym* east of the school. *Café* tables outside with three hidden items.
- **People:** ROLLER SKATER RINKA outside the gym: beat her for the **Roller Skates**. ALEXA, a reporter from Lumiose and VIOLA's elder sister, west of the school; after the badge she gives the **Exp. Share**.

**Main Area**

- Trainers:
  - Roller Skater Rinka: Zigzagoon 7
- Items: Given: Roller Skates (RINKA), Exp. Share (ALEXA, once the badge is won), X Attack and X Defense (the school's teacher), Great Ball (a boy next door to the café). Hidden at the W café: Antidote in a lamp post, Super Potion in the flowerpots, Great Ball by the chairs.
- Mart - Left Counter: the standard Mart list (see "The Mart").
- Mart - Right Counter: X Speed 350, X Attack 500, X Defense 550, Guard Spec. 700, Dire Hit 650, X Accuracy 950, X Sp. Atk 350, X Sp. Def 350.

**Gym**

- Trainers:
  - Youngster David: Ledyba 10
  - Youngster Zachary: Spewpa 10
  - Lass Charlotte: Kakuna 7, Combee 9
  - Leader Viola: Surskit 10, Vivillon 12
- Items: Given: TM83 (VIOLA, for winning).

**The Gym (Bug, VIOLA).** Upstairs, a gallery of framed insect photographs. Slide down a pole into a dark hall where a **giant spider's web** hangs over nothing. You walk on its threads: many thin ones are cut off, only the thick ones join up, so it is a small maze of lines with three trainers on it and VIOLA at the far end. Past her tent you come out from behind a large photograph upstairs. VIOLA is a photographer.
Prize: BUG BADGE (levels to 30 obey), TM83 INFESTATION.

### Route 22 (Détourner Way)
*Route. FA yes: id 868, 70x40 tiles, about 4.7 x 4 screens.*
- **Joins:** W Santalune City, E Victory Road's gate house; by water to the Chamber of Emptiness.
- **Size and shape:** est. 5 x 3 screens, wider than tall. The main path runs along the middle with ledges and lawns; in the north a fenced dirt course like a small **racing track**; water and a fall on the south-east side.
- **Look:** very bright lawn, green lattice fences and white rails, yellow flowers, clipped trees. Schoolchildren train at the west end, two ACE TRAINERS deeper in.
- **Gates:** the gate house at the east end lets nobody by until eight badges: the guard turns you back at its W door, so there is no way through to Route 21 either. The best items need CUT, SURF, STRENGTH and WATERFALL.
- Wild:
  - tall grass / cave floor: Azurill 20% (L7), Bunnelby 20% (L5-6), Litleo 20% (L5-6), Psyduck 10% (L6), Farfetch'd 10% (L6-7), Bidoof 10% (L6), Dunsparce 5% (L7), Riolu 5% (L6-7)
  - yellow Flowers: Psyduck 20% (L25-27), Azumarill 20% (L25-26), Bibarel 20% (L26-27), Farfetch'd 10% (L25-26), Diggersby 10% (L27), Litleo 10% (L25), Dunsparce 5% (L26), Riolu 5% (L25-26)
  - surfing: Psyduck 95% (L25-27), Azumarill 5% (L26-27)
  - fishing - Old Rod: Magikarp 100% (L15)
  - fishing - Good Rod: Goldeen 70% (L25), Carvanha 30% (L25)
  - fishing - Super Rod: Gyarados 65% (L35), Seaking 30% (L35), Sharpedo 5% (L35)
- Trainers:
  - Rising Star Louise: Psyduck 6, Litleo 7
  - Lass Elin: Goldeen 6, Marill 6
  - Rising Star Loic: Riolu 9
  - Schoolboy Rabbie: Pidgey 7, Metapod 5
  - Schoolgirl Mackenzie: Bunnelby 8
  - Lass Elsa: Flabébé 8
  - Ace Trainer Hilde: Sharpedo 29, Gardevoir 30
  - Ace Trainer Adelbert: Lucario 31
- Items: On the ground: Super Potion between the two ledges at the top. CUT, N of the W end: Elixir. SURF and WATERFALL: Draco Plate, on the far side of the Chamber of Emptiness; Full Restore, hidden in a rock below the falls. With STRENGTH as well: TM26, S of the Chamber; Max Elixir, hidden in a rock SE of the falls. Tree: Tanga Berry.

### Chamber of Emptiness
*Cave, optional. FA no.*
- **Joins:** Route 22 (SURF, then up the WATERFALL).
- **Size and shape:** est. 1 x 2 screens: one bare rock room.
- **What is there:** nobody, and nothing wild. A Spooky Plate in the middle; BANETTE's Mega Stone at the top end after the League (evenings).
- Items: On the ground: Spooky Plate in the middle, Banettite at the top end.

### Route 4 (Parterre Way)
*Route. FA yes: id 798, 60x71 tiles, about 4 x 7.1 screens.*
- **Joins:** S Santalune City, N Lumiose City (its south-east gate house, on South Boulevard).
- **Size and shape:** est. 3 x 4 screens; FA's draft is taller. A formal French garden, much the same left and right of a middle walk: hedge mazes west and east, a **sunken round fountain** in the middle with steps down and skaters circling it, square beds of flowers and more small mazes to the north.
- **Look:** clipped ball bushes and cones, red beds and yellow beds, pale stone kerbs, broad steps.
- **Scenes:** at the north end SINA and DEXIO tell you about the FAIRY type, give TM27 RETURN and take you into Lumiose.
- Wild:
  - red Flowers: Ledyba 30% (L6-8), Flabébé 30% (L6-8), Skitty 10% (L8), Budew 10% (L8), Combee 10% (L8), Ralts 5% (L8), Flabébé (orange flower) 4% (L7), Flabébé (white flower) 1% (L8)
  - yellow Flowers: Combee 30% (L6-8), Flabébé (yellow flower) 30% (L6-8), Ledyba 10% (L8), Skitty 10% (L8), Budew 10% (L8), Ralts 5% (L8), Flabébé (orange flower) 4% (L7), Flabébé (white flower) 1% (L8)
- Trainers:
  - Gardener Wheaton: Corphish 10
  - Roller Skater Calida: Fletchling 10
  - Roller Skater Roland: Pidgey 10
  - Poké Fan Agnes: Burmy 7, Burmy 7, Burmy 7
  - Preschooler Adrian: Magikarp 9
  - Preschooler Mia: Budew 9
  - Poké Fan Gabe: Pichu 7, Pikachu 9
  - Gardener Fabian: Corphish 10
  - Gardener Rover: Corphish 10
- Items: Given: TM27 (DEXIO, at the city gate). On the ground: Super Potion and Great Ball in the E maze, Repel and Antidote in the W maze, Poison Barb among the N flowers, Ether in the NE, Net Ball in the NW. Hidden: Honey three times (S part of the W maze; the bush above the fountain; the heart of the NW maze), Super Potion above the NE maze.

### Lumiose City
*City, 5th gym, the capital. FA yes, twice: id 793, 80x80 tiles, about 5.3 x 8 screens and 876 (80x80); 794 a house, 795 the CENTER, 796 SYCAMORE's lab (20x15), 797 a gate house, 833 and 877 the Gym (50x55), 878 Prism Tower (32x20). Its 869 to 875 are the cartoon's League stadium and rooms, which the games do not have.*
- **Joins:** SE Route 4, SW Route 5, W Route 13, N Route 14, E (north-east) Route 16; the station's train to Kiloude. FLY.
- **Size and shape:** a **wheel**. The rim is one long curved street, SOUTH BOULEVARD below and NORTH BOULEVARD above. Four **avenues** (VERNAL, ESTIVAL, AUTUMNAL, HIBERNAL) run from the rim to the hub, CENTRICO PLAZA, where **PRISM TOWER** stands; street-name signs lie in the pavement there. Five small round plazas (VERT, BLEU, MAGENTA, ROUGE, JAUNE) hang on the spokes, joined by alleys. Est. 8 x 8 screens at the least; FA's 80 x 80 tiles (5 x 8) is small for so many doors.
- **Look:** cream stone terraces several floors high with grey-blue roofs and iron balconies, cafés with awnings, plane trees, brick plazas each with a monument of its own colour, and a lattice tower that lights up at night.
- **Order round the wheel**, clockwise from the north (from a second source): ROUGE PLAZA (gate to Route 14), HIBERNAL AVENUE, JAUNE PLAZA (Route 16), the canal, VERT PLAZA (Route 4), VERNAL AVENUE, BLEU PLAZA (Route 5), ESTIVAL AVENUE, MAGENTA PLAZA (Route 13; the canal crosses it), AUTUMNAL AVENUE, and ROUGE again. The **canal** runs east to west through the city. Each plaza has an obelisk of its own colour. SOUTH BOULEVARD has the gates to Routes 4 and 5, NORTH BOULEVARD those to 13, 14 and 16. The lab stands just west of the Route 4 gate; the central CENTER is near MAGENTA PLAZA.
- **Two halves:** on the first visit a **power cut** has shut the north; you may walk only SOUTH BOULEVARD between the gates of Routes 4 and 5, and VERNAL AVENUE as well once you have been to Café Soleil. After the Power Plant everything is open but two gates: Route 14 waits for the VOLTAGE BADGE, Route 16 for the Poké Ball Factory [ours].
- **CENTERS:** three (one in the south, one by MAGENTA PLAZA, one on NORTH BOULEVARD).

**On SOUTH BOULEVARD**
- *Professor SYCAMORE's lab*, just west of the south gate: a grand old house of three floors with a lift. 1F: a hall; LYSANDRE is first met here. 2F: a researcher with Luxury Balls; after the League another gives the **Poké Radar** and names one species a day to look for. 3F: SYCAMORE's office; a researcher at the shelves gives TM54 FALSE SWIPE for 30 species seen (20 in another source: unsure). A finished Pokédex earns the Oval Charm and the Shiny Charm.
- *PR Video Studio* (short films of you; a pink-haired girl gives a case of coloured eye lenses). *Coiffure Clips* (hair, 1500 or 3000). *Restaurant Le Nah*, with an alley beside it (the children of LOOKER's story). *Café Introversion* (Mr. BONDING's hatching power, for a visitor with a style of 190 or more). *Café Soleil* (LYSANDRE and the film star DIANTHA; after the League she swaps you a RALTS with its Mega Stone for anything). *Café Shutterbug*: better camera lenses (zoom, wide) in return for photographs you have taken.

**On VERNAL AVENUE**
- *Stone Emporium*: Fire, Water and Leaf Stones; an old man in the corner sells the Mega Stones of the other KANTO starters, 500,000 falling to 10,000 as your style grows. *Herboriste*: the bitter medicines. *Friseur Furfrou*: trims for a FURFROU, more kinds with style. *Boutique Couture*: dear clothes, shut to the unstylish. The gate house to Route 5 is at this end of the city; Mr. BONDING in it gives the first four O-Powers. A FURFROU that keeps one cut for 15 days earns a Max Revive in its café.

**On ESTIVAL AVENUE**
- *Lumiose Press*: ALEXA's office; take the tour with her. *Loto-ID Center*: one draw a day against your POKéMON's numbers (Moomoo Milk, PP Up, PP Max, Rare Candy, Master Ball). *Café Rouleau*: the skaters' café.

**On AUTUMNAL AVENUE**
- *Poké Ball Boutique* (special balls; a girl gives three Heal or Luxury Balls). *Juice Shoppe*. *Restaurant Le Yeah*. In the alley between this avenue and MAGENTA PLAZA hides **Café Lysandre**, red inside and out: TEAM FLARE's front door (next entry).

**On HIBERNAL AVENUE**
- *Restaurant Le Wow*. *Café Ultimo* is near its rim end.

**On NORTH BOULEVARD**
- *Hotel Richissime*: tall and black, a SKIDDO asleep outside; floors by lift; one job a day (rooms, lost things, the desk) for money and style; 5F a girl in the bathroom with TM49 ECHOED VOICE; Mr. BONDING's bargain power. *Lumiose Museum*: white, columns, three floors of pictures, an audio guide; TM82 DRAGON TAIL from a purple-haired man on 2F. *Galette Stand*: Lumiose Galettes at 80, a new batch at 3, 9, 15 and 21 o'clock. *Lumiose Station*: light brown brick, an arched door. *Battle Institute* (after the League). *Cafés Triste and Action*. *Office buildings* with lifts: in the black one by the Galette Stand a silent girl on 2F who glides past and is gone when the lights blink (never explained), an Expert Belt on 3F and a BATTLE GIRL with a Protein; in the cafés' office opposite Café Ultimo a Star Piece for a POKéMON with a scent ability and a Prism Scale on 4F. Three back alleys.

**ROUGE PLAZA**: *Sushi High Roller*; in the side street across from it the *Looker Bureau*. **MAGENTA PLAZA**: a small monument. **CENTRICO PLAZA**: *Prism Tower* and the Gym; BONNIE, who gives a ribbon to a POKéMON that loves you dearly.

**Getting about:** *Lumi Cabs* and the *Gogoat Shuttle* (200) carry you to any named place; a cab costs from about 710, and a driver whose fare you cannot pay fights you instead (levels 33, 55 or 66, rising through the story). The people in the back alleys fight at levels 30 to 34. With style, restaurants take about a tenth off. *Skaters* teach tricks: the back flip on NORTH BOULEVARD, the running start at VERT PLAZA, the parallel swizzle on SOUTH BOULEVARD, the 360 on ESTIVAL AVENUE; the fifth, the cosmic flip, in the Lost Hotel.
**Mart, extra counters:** TM11 SUNNY DAY, TM18 RAIN DANCE, TM75, TM76 and TM78 are sold in the **south** CENTER, where the man who changes Poké Miles also stands. The **north** CENTER has the extra Poké Balls; the one by MAGENTA PLAZA only the standard list. The TMs' prices are unsure.
**Style** is a hidden number that grows as you spend and take part, and opens doors and prices (section 13).

**The Gym (Electric, CLEMONT), inside PRISM TOWER.** A lift and quiz floors run by CLEMONT's little sister BONNIE like a game show. Each floor shows a POKéMON's dark shape and asks which it is; three trainers stand for the answers; the right one, once beaten, sends the lift up, and a wrong one is only another fight. The right answers are the 3rd, 1st, 3rd and 2nd.
- Trainers, floor by floor: ARNO (PACHIRISU 34), SHERLOCK (STUNFISK 34), FINNIAN (DEDENNE 34); ESTEL (RAICHU 35), NELLY (MAGNETON 35), HELEN (MANECTRIC 35); MATHIS (LANTURN 36), MAXIM (ELECTRODE 36), RICO (AMPHAROS 36); ABIGAIL (MINUN 34), LYDIE (PLUSLE 34), TARA (PIKACHU 34). This is the order of the floors: Schoolboys, then Rising Stars, then Ace Trainers, then Poké Fans. The shapes asked are PIKACHU, FLETCHLING, PANPOUR and VIVILLON.
- Leader CLEMONT: EMOLGA 35, MAGNETON 35, HELIOLISK 37. A young inventor with a mechanical arm on his back. Prize: VOLTAGE BADGE, TM24 THUNDERBOLT.

**Scenes here:** the lab and the KANTO starter; Café Soleil; the lights of PRISM TOWER come back on; LYSANDRE's café; his broadcast; the raid; the parade, its medal (the Honor of Kalos) and AZ (section 5). After the League: LOOKER (section 8), the station, the institute.
- Trainers after the League: AZ, at the parade: TORKOAL 60, SIGILYPH 60, GOLURK 60 (each knows RETURN). XEROSIC again, later: CROBAT 73, MALAMAR 75.

### Lysandre Café and Lysandre Labs
*Building, story. FA no.*
- **Joins:** the alley off AUTUMNAL AVENUE. A bookcase in the café opens on the stairs down, but only after LYSANDRE's broadcast (PSYCHIC BADGE).
- **Café** (est. 1 x 1): walls, floor and tables all red. The waiter and the waitress fight you.
- **B1F** (est. 4 x 4): black polished tiles, pipes with orange light, **cyan arrow tiles** that carry you along and green or grey **warp discs**: a maze of small rooms (offices, a room with beds that heals you, a library about AZ, stores). LYSANDRE stops you first, then the grunts, then the four scientists; MABLE drops the lift key. Two masked heroes (SINA and DEXIO) bring Revives.
- **B2F** (est. 1 x 2): dark concrete, a stair, cells. **AZ**, a ragged man twice your height, tells his tale; LYSANDRE has taken the key he wore round his neck.
- **B3F** (est. 1 x 2): black and red; XEROSIC, and two buttons, red and blue. Whichever you press, the weapon rises at Geosenge.
- **The hidden floor** (est. 2 x 2; after the League): opened by LOOKER's story, section 8.
- Trainers:
  - Team Flare Grunt: Scrafty 46
  - Team Flare Grunt: Liepard 46

**B1F**

- Trainers:
  - Team Flare Lysandre: Mienfoo 45, Gyarados 49, Pyroar 47, Murkrow 45
  - Team Flare Grunt: Swalot 46
  - Team Flare Aliana: Mightyena 46, Druddigon 48
  - Team Flare Grunt: Swalot 45, Liepard 43
  - Team Flare Grunt: Liepard 44, Mightyena 44
  - Team Flare Grunt: Houndoom 44, Toxicroak 44
  - Team Flare Grunt: Manectric 43, Scrafty 45
  - Team Flare Grunt: Mightyena 43, Toxicroak 45
  - Team Flare Grunt: Golbat 46
  - Team Flare Grunt: Toxicroak 44, Liepard 44
  - Team Flare Celosia: Manectric 46, Drapion 48
  - Team Flare Bryony: Liepard 46, Bisharp 48
  - Team Flare Mable: Houndoom 46, Weavile 48
- Items: Given: TM12 (a grunt), Elevator Key (MABLE). On the ground: Revive among the beds, Hyper Potion under a warp, Black Glasses in the low corner by a warp, Rare Candy at the far end of an office.

**B3F**

- Trainers:
  - Team Flare Xerosic: Crobat 46, Malamar 48

### Route 5 (Versant Road)
*Route. FA yes: id 803, 110x75 tiles, about 7.3 x 7.5 screens.*
- **Joins:** NE Lumiose, SW Camphrier.
- **Size and shape:** est. 5 x 3 screens; FA's draft is far bigger. A hillside stepping down from the city: a small **skate park** at the Lumiose end, stairs, a slope of purple flowers, and rails to grind along that lead to shelves you cannot reach on foot.
- **Look:** paving, then dirt; orange and blue painted ground, cones and a half-pipe in the skate park; stone steps; long lilac slopes.
- **Scenes:** KORRINA skates up with her two LUCARIO, and one of them takes a liking to you. TIERNO wants a fight; TREVOR gives Honey and compares Pokédexes.
- Wild:
  - tall grass / cave floor: Bunnelby 30% (L8-10), Furfrou 20% (L8-9), Doduo 10% (L10), Gulpin 10% (L10), Skiddo 10% (L10), Pancham 10% (L10), Abra 5% (L10); **X only** Plusle 5% (L9); **Y only** Minun 5% (L10)
  - purple Flowers: Skiddo 30% (L8-9), Pancham 20% (L8-9), Doduo 10% (L10), Gulpin 10% (L10), Bunnelby 10% (L8-10), Furfrou 10% (L10), Abra 5% (L10); **X only** Plusle 5% (L9-10); **Y only** Minun 5% (L9-10)
  - horde of five: Plusle (L6), Minun (L6), Gulpin (L5), Scraggy (L5)
- Trainers:
  - Pokémon Trainer Tierno: Corphish 12
  - Twins Faith & Joy [double]: Plusle 11, Minun 11
  - Rising Star Hamish: Kadabra 13
  - Roller Skater Winnie: Bunnelby 9, Skiddo 11
  - Roller Skater Florin: Doduo 12
  - Rising Star Tyson: Bidoof 12, Oddish 12
  - Backpacker Heike: Sentret 12
  - Youngster Keita: Pansage 12
  - Youngster Anthony: Carvanha 10, Pancham 10
- Items: Given: Honey (TREVOR). On the ground: Great Ball under the TWINS, X Attack below the purple flowers. By grinding a rail: Super Potion, Super Potion again near the E gate, Oran Berry (tree, S end), TM01 up the hill. CUT, past a thorn bush: Sharp Beak. Hidden: Paralyze Heal in the skate park, Super Potion in a rock beside the rail.

### Camphrier Town
*Town. FA yes: id 804, 40x58 tiles, about 2.7 x 5.8 screens; 805 a house (40x55), 806 the CENTER (20x15).*
- **Joins:** E Route 5, W Route 7, N Shabboneau Castle. FLY.
- **Size and shape:** 3 x 4 screens or so. A main street east to west; a round old **well-fountain** in the middle; north of it a lane to the drawbridge; an overgrown passage to the south.
- **Look:** rough cobbles, old grey stone, a lawn: a place that was important long ago.
- **Buildings:** *CENTER* (with the Name Rater); *CASSIUS's house* north of it, near the Route 5 end: he runs the PC boxes, and a girl there gives TM46 THIEF; *Hotel Camphrier* on the west side (a sky trainer with a Full Heal; Mr. BONDING's Sp. Atk power; on Tuesdays the ribbon woman); *a house* in the north-west where a maid gives a Sweet Heart and a man trades a berry a day for a look at the type he names.

**Main Area**

- Items: Given: TM46 (CASSIUS's helper, house N of the CENTER), Ultra Ball (somebody by the CENTER), Berry Juice (somebody W of it), Full Heal (a sky trainer in the hotel), Lava Cookie (upstairs in the hotel, W room), Sweet Heart (a maid, NW house). On the ground: Star Piece and, down a bushy path, Ether, both S of town; Potion by the way out; X Attack in the SW. Hidden: Antidote in a bush in mid-town.
- Mart: the standard Mart list (see "The Mart").

### Shabboneau Castle
*Castle. FA no (its Castle of Chivalry, 616, 70x50, is a cartoon place that could lend stone tiles).*
- **Joins:** S Camphrier, over a drawbridge.
- **Size and shape:** est. 2 x 2 screens outside, two floors of 1 x 1 inside and a side bedroom upstairs. Pale grey stone, small and square, and **almost empty**: a table, a glass case.
- **Scenes:** SHAUNA is here, asking a BLACK BELT about Mega Evolution. He knows nothing of it, but tells how the lords of the castle gave everything away until nothing was left. Somebody runs in: it is that time of year on Route 7, and SNORLAX lies across the bridge.
- Items: Both upstairs: Mawilite, Escape Rope.

### Route 7 (Rivière Walk)
*Route. FA yes: id 810, 48x35 tiles, about 3.2 x 3.5 screens; 811 the Day Care (20x15).*
- **Joins:** E Camphrier, N Route 6, W Connecting Cave (two mouths); the Battle Chateau, the Day Care and, to the south, the berry field open off it.
- **Size and shape:** est. 6 x 2 screens, long and flat beside a **river** on the north side. East end: the fork to Route 6 and the way down to the farm. Middle: a bridge with **SNORLAX** across it, the Day Care west of it. West: big beds of purple and yellow flowers, the **Battle Chateau** built out into the river, then the two cave mouths.
- **Look:** lilac and yellow flower beds, easels and painters, a pale chateau with blue flags on the water. A **Photo Spot**.
- **Buildings:** *Berry farm* to the south: a woman gives Oran and Pecha Berries, a watering can and the use of a field of 36 plots; two bins make mulch. *Day Care*: two POKéMON, eggs. *Battle Chateau*: next entry.
- **Scenes:** SNORLAX asleep, then woken with the Flute (level 15; catch it or drive it off); a doubles match, your neighbour and you against TIERNO and TREVOR.
- Wild:
  - tall grass / cave floor: Smeargle 10% (L14), Volbeat 10% (L13), Illumise 10% (L13), Roselia 10% (L14), Ducklett 10% (L14), Flabébé (orange flower) 4% (L7), Flabébé (white flower) 1% (L8); **X only** Croagunk 40% (L12-14), Swirlix 5% (L14); **Y only** Croagunk 40% (L12-14), Spritzee 5% (L14)
  - yellow Flowers: Flabébé (yellow flower) 30% (L12-14), Smeargle 10% (L14), Volbeat 10% (L13), Illumise 10% (L13), Roselia 10% (L14), Ducklett 10% (L14), Croagunk 5% (L14), Flabébé (orange flower) 4% (L13), Flabébé (white flower) 1% (L14); **X only** Swirlix 10% (L14); **Y only** Spritzee 10% (L14)
  - purple Flowers: Flabébé (blue flower) 30% (L12-14), Smeargle 10% (L14), Volbeat 10% (L13), Illumise 10% (L13), Roselia 10% (L14), Ducklett 10% (L14), Croagunk 5% (L14), Flabébé (orange flower) 4% (L13), Flabébé (white flower) 1% (L14); **X only** Swirlix 10% (L14); **Y only** Spritzee 10% (L14)
  - ambush (shaking bush, shadow or falling from the roof): Ledyba, Volbeat, Illumise, Burmy, Combee, Spewpa
  - horde of five: Psyduck (L8), Hoppip (L7), Roselia (L8)
  - standing on the map: Snorlax (L15)
- Trainers:
  - Artist Georgia: Smeargle 16
  - Artist Mona & Paolo [double]: Smeargle 16, Smeargle 16
  - Artist Pierre: Smeargle 16
  - Pokémon Trainer Tierno: Corphish 14
  - Pokémon Trainer Trevor: Pikachu 16, Flabébé 14
- Items: Given: Oran Berry and Pecha Berry (with the field, when it becomes yours), Rich Mulch, Surprise Mulch and Boost Mulch (out of the composter); the Sprinklotad stands there. On the ground: Miracle Seed in the field's SW corner, Heal Ball over the bridge, X Sp. Def where yellow flowers meet purple, PP Up in the yellow flowers by the cave, Tiny Mushroom below the cave's S mouth. CUT, by the cave: Silver Powder. Tree: Persim Berry.

### Battle Chateau
*Building, battles. FA no.*
- **Joins:** Route 7, by the river near its west end (north side as drawn here; unsure).
- **Size and shape:** est. 3 x 2 screens: a lounge with a green and brown parquet floor, sofas and columns, and side rooms. Butlers and maids.
- **What happens:** nobles wait to be challenged and new ones come through the day. You begin as BARON or BARONESS; VIOLA greets you on the first visit and explains.

| Rank | Wins to reach it | Most trainers at once | Their level | Gift |
|---|---|---|---|---|
| Baron, Baroness | the start | 6 | 15 | Pearl |
| Viscount, Viscountess | 5 | 7 | 20 | Stardust |
| Earl, Countess | 20 | 8 | 25 | Big Pearl |
| Marquis, Marchioness | 40 | 9 | 35 (gym leaders 40) | Star Piece (leaders: Pearl String) |
| Duke, Duchess | 140 | 10 | 45 (leaders 50, Elite Four 55) | Nugget (Elite Four: Big Nugget) |
| Grand Duke, Grand Duchess | everyone beaten | 10 | DIANTHA 60 | Comet Shard |

- **Writs**, good until midnight, each kind sold from a certain rank up. The first source gives 50,000 for all; the second prices them apart: plain invitation 50,000 (from Baron), silver 100,000 (Marquis), gold 100,000 (Earl), plain challenge 50,000 (Viscount), blue 10,000 (Duke), red 100,000 (Duke), black 300,000 (Grand Duke). Invitations bring more people, and the gold one more money; challenges change levels: plain +5, blue -5 (-10 in the second source: unsure), red +10, black +20.
- The list below is the source's, names as it spells them. The ones with only AUDINO are the easy experience.
- Trainers:
  - Baroness Francine: Flabébé 15
  - Baroness Estelle: Hoppip 15
  - Baroness Renée: Scatterbug 15
  - Baroness Cadette: Burmy 15
  - Baroness Maelys: Spoink 15
  - Baroness Camilles: Bidoof 15
  - Baroness Maryline: Ledyba 15
  - Baron Moray: Fletchling 15
  - Baron Herisson: Horsea 15
  - Baron Denis: Riolu 15
  - Baron Marseille: Clauncher 15
  - Baron Evran: Budew 15
  - Baron Orvault: Psyduck 15
  - Baron Lyon: Ralts 15
  - Viscount Braine: Skrelp 20
  - Viscount Herault: Litleo 20
  - Viscount Ardmore: Espurr 20
  - Viscount Cullinan: Pancham 20
  - Viscount Tolkowsky: Axew 20
  - Viscount Orloff: Mienfoo 20
  - Viscount Gourdon: Oddish 20
  - Viscountess Beatrice: Tentacool 20
  - Viscountess Ayla: Swirlix 20
  - Viscountess Anne-Laurie: Flabébé 20
  - Viscountess Regine: Dwebble 20
  - Viscountess Danielle: Kecleon 20
  - Viscountess Mathilde: Croagunk 20
  - Viscountess Julia: Skiddo 20
  - Countess Patricia: Torkoal 25, Honedge 25
  - Countess Anita: Ledian 25, Mr. Mime 25
  - Countess Edith: Whirlipede 25, Graveler 25
  - Countess Eliane: Lairon 25, Sudowoodo 25
  - Countess Adele: Shelgon 25, Magcargo 25
  - Countess Ida: Marill 25, Loudred 25
  - Countess Mira: Sandslash 25, Skarmory 25
  - Earl Glen: Dedenne 25, Staravia 25
  - Earl Lesotho: Machoke 25, Fraxure 25
  - Earl Gruosi: Weepinbell 25, Gurdurr 25
  - Earl Royan: Haunter 25, Vanillish 25
  - Earl Nassak: Zangoose 25, Pupitar 25
  - Marquis Grant: Tyrantrum 40, Aurorus 40
  - Marquis Arran: Accelgor 35, Aerodactyl 35
  - Marchioness Armandine: Leafeon 35, Avalugg 35
  - Marchioness Alyssa: Altaria 35, Sylveon 35
  - Marchioness Keira: Audino 35, Audino 35
  - Marchioness Fiona: Audino 35, Audino 35
  - Marchioness Amelie: Wailord 35, Kangaskhan 35
  - Marchioness Meriel: Audino 35, Audino 35
  - Marchioness Viola: Masquerain 40, Vivillon 40
  - Marchioness Korrina: Hawlucha 40, Machamp 40
  - Marchioness Olympia: Sigilyph 40, Meowstic 40
  - Marquis Wulfric: Cryogonal 40, Avalugg 40
  - Duke Wikstrom: Scizor 55, Probopass 55, Aegislash 55
  - Duchess Malva: Pyroar 55, Talonflame 55, Chandelure 55
  - Duchess Ione: Audino 45, Audino 45, Audino 45
  - Marquis Clemont: Magneton 40, Heliolisk 40
  - Duchess Elise: Azumarill 45, Nidoqueen 45, Exploud 45
  - Marquis Wulfric: Abomasnow 50, Avalugg 50
  - Duchess Odelle: Golem 45, Poliwrath 45, Aggron 45
  - Duchess Nicolette: Audino 45, Audino 45, Audino 45
  - Duke Lormont: Roserade 45, Alakazam 45, Magnezone 45
  - Duchess Robin: Bellossom 45, Florges 45, Goodra 45
  - Marquis Caen: Sigilyph 35, Glaceon 35
  - Marchioness Korrina: Hawlucha 50, Lucario 50 {holds: Lucarionite}
  - Duke Turner: Scolipede 45, Jumpluff 45, Raichu 45
  - Marchioness Yolande: Audino 35, Audino 35
  - Duke Hennessy: Staraptor 50, Nidoking 50, Haxorus 50
  - Earl Nizam: Carnivine 25, Rhydon 25
  - Marquis Grisognono: Yanmega 35, Pangoro 35
  - Marchioness Valerie: Mawile 50, Sylveon 50
  - Marchioness Olympia: Slowking 50, Meowstic 50
  - Marchioness Viola: Masquerain 50, Vivillon 50
  - Duchess Drasna: Dragalge 55, Noivern 55, Altaria 55
  - Marquis Clemont: Magnezone 50, Heliolisk 50
  - Marquis Ramos: Victreebel 50, Gogoat 50
  - Duchess Sabine: Audino 45, Audino 45, Audino 45
  - Duke Siebold: Clawitzer 55, Barbaracle 55, Starmie 55
  - Marquis Grant: Aurorus 50, Tyrantrum 50
  - Grand Duchess Diantha: Hawlucha 60, Goodra 60, Gourgeist 60, Gardevoir 60 {holds: Gardevoirite}

### Route 6 (Palais Lane)
*Route. FA yes: id 807, 65x65 tiles, about 4.3 x 6.5 screens.*
- **Joins:** S (its south-east corner) Route 7, NW Parfum Palace.
- **Size and shape:** est. 4 x 4 screens: one straight dirt **avenue of tall pale trees** climbing north-west, hedged on both sides. Beyond the hedges are two long strips of very tall grass, east and west, entered only from the palace end, with trainers standing inside.
- **Look:** dark earth, grey trunks in rows, low trimmed hedges that shake, grass over your head.
- **People:** tourists on the avenue; four trainers in each strip.
- Wild:
  - Tall Grass: Oddish 30% (L10-12), Sentret 20% (L10-11), Espurr 20% (L11-12), Honedge 15% (L11-12), Nincada 10% (L12), Kecleon 5% (L11-12)
  - ambush (shaking bush, shadow or falling from the roof): Audino, Venipede
- Trainers:
  - Tourist Hiroko: Pikachu 11, Pidgey 11, Psyduck 11
  - Tourist Eriko: Zigzagoon 11, Ralts 11, Gulpin 11
  - Backpacker Jerome: Fletchling 14
  - Tourist Takemi: Volbeat 14
  - Tourist Mari: Illumise 14
  - Youngster Jacob: Croagunk 13, Beedrill 13
  - PokéFan Family Jan & Erin [double]: Furfrou 14, Furfrou 14
  - Beauty Brigitte: Espurr 12, Butterfree 12
  - Youngster Tyler: Venipede 12, Scraggy 12
  - Backpacker Roderick: Bunnelby 14
- Items: On the ground, E half: Antidote, X Speed and Paralyze Heal beside the tall grass, TM09 in the SW. W half: Awakening on a bare patch in the N, Ultra Ball in the SW. X Sp. Atk just W of the S gate, Antidote in a bush by the N gate. Hidden: Tiny Mushroom on the NE hill. Tree, W half: Aguav Berry.

### Parfum Palace
*Palace. FA yes: id 808, 65x36 tiles, about 4.3 x 3.6 screens and 809 (70x50) (which is the front and which the garden is unsure).*
- **Joins:** SE Route 6.
- **Size and shape:** est. 4 x 5 screens in all: a forecourt with a patterned drive and lawns; the palace, two floors; a garden behind it as big again.
- **Look:** gold and cream, a **golden gate**, mirrors and statues, patterned grey paving; at the back a bridge, a fountain and **four hedge mazes**.
- **Buildings:** a gatekeeper takes 1000. Ground floor: a hall, state rooms, a bedroom where your team can rest. Upstairs: a west-wing library with books about Mega Evolution and about the king of long ago; a balcony over the garden. **Photo Spot** in the south-east of the forecourt; a woman there has an Oran Berry.
- **People:** the owner, rich and vain; his butler; his lost FURFROU.
- **Scenes and puzzle:** the FURFROU hides in the garden's north-west maze and bolts when you come near. SHAUNA helps: ask her to stand in the gap at the bottom of the maze, then come round from the other side and drive it into the dead end. The owner has fireworks let off, which you and SHAUNA watch from the balcony; then he parts with the **Poké Flute** and the butler with TM17 PROTECT. HM01 CUT lies in the south-west maze.
- Wild:
  - fishing - Old Rod: Magikarp 100% (L15)
  - fishing - Good Rod: Goldeen 95% (L25), Corphish 5% (L25)
  - fishing - Super Rod: Gyarados 65% (L35), Seaking 30% (L35), Crawdaunt 5% (L35)
- Items: Given: Poké Flute and TM17 (after the fireworks). In the garden: HM01 and Super Potion inside the maze, Antidote in the E, Guard Spec. in the NW. Indoors: Amulet Coin in the back room. Hidden: X Sp. Atk (SW maze), Pretty Wing (a tree, NE maze), Rare Candy (up on the fountain).

## 4. Coastal Kalos
### Connecting Cave (Zubat Roost)
*Cave. FA no.*
- **Joins:** E Route 7, by two mouths (north and south); W Route 8's clifftop; NW Cyllage City.
- **Size and shape:** est. 3 x 2 screens, two passages that meet only by STRENGTH. **South**: the one you use first, short, straight through to Route 8. **North**: a dead end from the Route 7 side until a boulder can be pushed; beyond it the way to Cyllage.
- **Look:** plain brown rock, dim, low ledges.
- **People:** a BREEDER near the north mouth; somebody in the south passage who heals your team; a hiker or backpacker by the boulder with a TM.
- Wild:
  - tall grass / cave floor: Zubat 30% (L13-15), Whismur 30% (L13-15), Meditite 30% (L13-15), Axew 10% (L14)
  - horde of five: Zubat (L8), Whismur (L7), Axew (L8)
- Trainers:
  - Pokémon Breeder Mercy: Ducklett 12, Pikachu 12, Litleo 12, Oddish 12
- Items: Given: TM21 (listed twice: a HIKER, and a BACKPACKER by the heavy block). STRENGTH, near the Cyllage end: TM40.

### Route 8 (Muraille Coast)
*Route. FA yes: id 812, 48x54 tiles, about 3.2 x 5.4 screens.*
- **Joins:** N Cyllage (beach), E Connecting Cave (clifftop), S Ambrette (clifftop, and the beach behind the aquarium). There is no way between clifftop and beach.
- **Size and shape:** est. 3 x 5 screens, **two roads one above the other**. The clifftop road runs south from the cave: ledges, stairs, tall grass, a rocky pit crossed by jumping from pillar to pillar on skates. Below it a long beach runs north from the aquarium to Cyllage, with rock pools and one islet to the west (SURF).
- **Look:** brown cliffs, white sand, deep blue water, wild flowers on top.
- **Scenes:** SINA and DEXIO on the clifftop hand over the Coastal Pokédex. On the beach a swimmer gives the **Dowsing Machine**.
- **Also:** a Mago Berry tree; three sky trainers on the heights.
- Wild:
  - tall grass / cave floor: Drifloon 30% (L13-15), Spoink 20% (L13-14), Inkay 15% (L14-15), Absol 10% (L15), Mienfoo 10% (L15), Bagon 5% (L14-15); **X only** Zangoose 10% (L14); **Y only** Seviper 10% (L14)
  - yellow Flowers: Mienfoo 30% (L13-15), Absol 20% (L13-14), Inkay 15% (L14-15), Spoink 10% (L15), Drifloon 10% (L15), Bagon 5% (L14-15); **X only** Zangoose 10% (L14); **Y only** Seviper 10% (L14)
  - Rock Smash: Dwebble 66% (L13-15), Binacle 34% (L13-15)
  - horde of five: Taillow (L7), Wingull (L7), Zangoose (L8), Seviper (L8)
  - surfing: Tentacool 69% (L25-27), Wailmer 31% (L25-27)
  - fishing - Old Rod: Luvdisc 100% (L15)
  - fishing - Good Rod: **X only** Clauncher 70% (L25), Staryu 30% (L25); **Y only** Skrelp 70% (L25), Shellder 30% (L25)
  - fishing - Super Rod: Qwilfish 65% (L35); **X only** Clawitzer 30% (L35), Starmie 5% (L35); **Y only** Dragalge 30% (L35), Cloyster 5% (L35)
- Trainers:
  - Rising Star Paulette: Axew 19
  - Rising Star Rhys: Pancham 17, Skiddo 17, Goldeen 17
  - Black Belt Cadoc: Machop 20
  - Sky Trainer Howe [sky battle]: Drifloon 15, Pidgeotto 18
  - Swimmer F Genevieve: Wingull 19, Psyduck 21
  - Sky Trainer Aveza [sky battle]: Skiploom 19, Swoobat 22
  - Fisherman Wharton: Tentacool 19, Tentacool 19, Tentacool 19
  - Fisherman Shad: Shellder 20, Staryu 20
  - Swimmer F Marissa: Masquerain 22
  - Sky Trainer Colm [sky battle]: Mantyke 28, Jumpluff 29
  - Swimmer M Estaban: Skrelp 28, Horsea 28
  - Swimmer M Ramses: Tentacool 30
- Items: Given: Dowsing Machine (a SWIMMER). On the ground: Leaf Stone in the SE past the stepping pillars, HP Up on the ledges round the cave mouth, Heart Scale along the cliff path that starts behind Ambrette's CENTER. SURF, the islet in the W: TM19, and hidden in a rock Heart Scale. STRENGTH, the cliff below the cave: Water Stone. Hidden: Super Potion in a rock by the cave mouth, Escape Rope at the cliff's edge across from the BLACK BELT; on the beach Pearl, Ultra Ball (in a rock), Heart Scale and Stardust. Tree: Mago Berry.

### Ambrette Town
*Town. FA no.*
- **Joins:** N Route 8, E Route 9 (gate house). The aquarium's back door opens on the beach; it is locked until TEAM FLARE is beaten in Glittering Cave [ours]. FLY.
- **Size and shape:** est. 3 x 3 screens on **two levels**: the CENTER and the aquarium above, the hotel and the lab below, joined by stairs down the cliff; the ground falls from north-east to south-west.
- **Look:** tan earth, blue roofs, bare rock, the sea below.
- **Buildings:** *CENTER*; outside it a woman gives TM94 ROCK SMASH, and a punk swaps a Poké Ball for a better one each day. *Aquarium* beside it (white walls, blue roof): tanks upstairs and down, a big gold MAGIKARP, a man downstairs with the Old Rod, a door to the beach. *Fossil Lab*: two scientists, one of whom brings fossils back to life at level 20; meteorites there change DEOXYS from one form to another; the same lab gives AERODACTYL's Mega Stone. *Hotel Ambrette* in the south: TM96, Mr. BONDING's Sp. Def power, the ribbon woman on Mondays. *House west of the lab*: a girl who rewards a fast POKéMON. *Gate house to Route 9*: a Rocky Helmet.
- **Scenes:** the lab's assistant asks you to find his colleague, who is in Glittering Cave.
- Wild:
  - Rock Smash: Dwebble 66% (L13-15), Binacle 34% (L13-15)
  - surfing: Tentacool 66% (L25-27), Wailmer 34% (L25-27)
  - fishing - Old Rod: Luvdisc 100% (L15)
  - fishing - Good Rod: Horsea 30% (L25); **X only** Clauncher 70% (L25); **Y only** Skrelp 70% (L25)
  - fishing - Super Rod: Relicanth 65% (L35), Seadra 5% (L35); **X only** Clawitzer 30% (L35); **Y only** Dragalge 30% (L35)
- Items: Given: Old Rod (the aquarium), Aerodactylite (the lab, right side), TM94 (a girl outside the CENTER), TM96 (a girl in the hotel), Rocky Helmet (the gate house to Route 9), Dive Ball (a PUNK GUY, for a Poké Ball), Health Wing (house W of the lab: let the girl see a fast POKéMON); Douse Drive, Chill Drive, Shock Drive and Burn Drive (a HIKER in the lab, if you own a GENESECT; optional). On the beach, reached from Route 8: Pearl, Rare Candy. Hidden: X Attack outside the hotel.
- Mart: the standard Mart list (see "The Mart").

### Route 9 (Spikes Passage)
*Route. FA no.*
- **Joins:** W Ambrette (gate house), E Glittering Cave.
- **Size and shape:** est. 4 x 2 screens. A strip of sharp stones nobody can walk on: you **ride a RHYHORN** kept at the west end, which steps over the jagged ground and butts cracked boulders to bits. You climb down at a patch of flat ground to pick things up. One ledged road with side shelves.
- **Look:** brown spiked rock, thin dust, a forest far below on the south side.
- **People:** a healer near the cave; a sky trainer.
- Wild:
  - tall grass / cave floor: Hippopotas 40% (L15-17), Sandile 40% (L15-17), Helioptile 20% (L15-17)
- Trainers:
  - Sky Trainer Orion [sky battle]: Ledian 21
- Items: On the ground: X Defense (first ledge), Paralyze Heal (second ledge), Fire Stone just past it at the fork, Dusk Ball below the sky trainer. Hidden: Super Repel by the cave.

### Glittering Cave
*Cave. FA no.*
- **Joins:** W Route 9. No other way out.
- **Size and shape:** est. 3 x 4 screens in two parts. **The winding part**: narrow one-tile passages with sharp corners and short dead ends, seen in the original from behind the player's shoulder; things attack as a **shadow** on the wall. **The open part**: a wide mine with **cart rails**, rocks to smash, TEAM FLARE.
- **Look:** red-brown rock, green and blue crystals and patches of moss that give the only light.
- **For our top-down maps:** make the first part a dark maze lit only round the player and round the moss; keep the moving shadows.
- **Scenes:** the first meeting with TEAM FLARE, in red suits and dark glasses, digging for fossils to sell. The last two fight you and your rival side by side. The scientist they had cornered lets you pick one fossil: JAW or SAIL.
- **After the League:** the old fossils of every region turn up in the smashed rocks.

**3D Area**

- Wild:
  - ambush (shaking bush, shadow or falling from the roof): Machop 30% (L15-17), Cubone 20% (L15-16), Rhyhorn 10% (L16-17), Onix 10% (L16-17), Lunatone 10% (L15-17), Solrock 10% (L15-17), Kangaskhan 5% (L17), Mawile 5% (L15-16)
- Items: At the dead ends, in order: Kangaskhanite (evenings from 8 to 9 only, with the stronger Mega Ring), Hard Stone, TM65. ROCK SMASH: Revive.

**1F**

- Wild:
  - ambush (shaking bush, shadow or falling from the roof): Woobat 85% (L15-17), Ferroseed 15% (L15-17)
  - Rock Smash: Dwebble 65% (L15-17), Onix 35% (L15-17)
- Trainers:
  - Team Flare Grunt: Houndour 18, Zubat 18
  - Team Flare Grunt: Gulpin 18, Electrike 18
  - Team Flare Grunt: Scraggy 20
  - Team Flare Grunt: Croagunk 20
- Items: Given: Jaw Fossil or Sail Fossil (the scientist, once TEAM FLARE is beaten). On the ground: Escape Rope beside him. ROCK SMASH: Old Amber; after the League Armor Fossil, Skull Fossil, Cover Fossil, Plume Fossil, and Root Fossil and Claw Fossil (X only) or Dome Fossil and Helix Fossil (Y only).

### Cyllage City
*City, 2nd gym. FA yes: id 813, 72x66 tiles, about 4.8 x 6.6 screens; 814 a house (40x50), 815 the CENTER (20x15), 816 the Gym (50x45).*
- **Joins:** S Route 8's beach, E (south-east) Connecting Cave, NW Route 10 by a bridge. FLY.
- **Size and shape:** est. 5 x 5 screens, a town on a cliff over a bay. A **cycle road** coils up the hill from the shore to the gym; houses stand on the terraces between.
- **Look:** dark asphalt with painted lines, blue roofs, bare pale rock, beach at the foot.
- **Buildings:** *CENTER* on the hill (HIKER FARRIS swaps STEELIX for LUVDISC). *Bicycle shop* east of it: you are its ten thousand and first customer and, after a small quiz, get a **bicycle** for nothing. *House north of the CENTER*: a girl's quiz for a Persim Berry. *Massage house* (once a day, a POKéMON likes you more). *Boutique*. *Hotel Cyllage*: TM44 REST, a maid's Destiny Knot, Mr. BONDING's prize-money power, the ribbon woman on Saturdays, sometimes TM88. *Healing café*. *House in the south-east*: a Whipped Dream or a Sachet. *A house out on the water*: a child with a Charti Berry.
- **People:** GRANT, tall, in climbing gear, waits on the cycle road; race him if you like. He gives **HM04 STRENGTH** before you have even seen his gym.

**Main Area**

- Wild:
  - Rock Smash: **X only** Dwebble 65% (L13-15), Onix 35% (L13-15); **Y only** Dwebble 66% (L13-15), Binacle 34% (L13-15)
  - surfing: Tentacool 66% (L25-27), Wailmer 34% (L25-27)
  - fishing - Old Rod: Luvdisc 100% (L15)
  - fishing - Good Rod: Horsea 30% (L25); **X only** Clauncher 70% (L25); **Y only** Skrelp 70% (L25)
  - fishing - Super Rod: Relicanth 65% (L35), Seadra 5% (L35); **X only** Clawitzer 30% (L35); **Y only** Dragalge 30% (L35)
- Items: Given: HM04 (GRANT), TM44 and Destiny Knot (a gentleman and a maid, both in the hotel), Charti Berry (a child in the house on the water), Persim Berry (a quiz, house N of the CENTER), Whipped Dream (X only) or Sachet (Y only) (a man in the SE house). On the ground: Super Potion past a bench in the NE, X Defense down the slope from the gym, X Sp. Atk on the cliff half way down the cycle hill, X Speed where the race begins. Hidden in rocks: Ether (SE), Protein (before the gym).
- Mart - Left Counter: the standard Mart list (see "The Mart").
- Mart - Right Counter: Net Ball 1000, Nest Ball 1000, Dusk Ball 1000.

**Gym**

- Trainers:
  - Rising Star Didier: Dwebble 21, Relicanth 23
  - Hiker Craig: Roggenrola 24
  - Rising Star Manon: Lunatone 22, Solrock 22
  - Hiker Bernard: Rhyhorn 21, Nosepass 21, Onix 21
  - Leader Grant: Tyrunt 25, Amaura 25
- Items: Given: TM39 (GRANT, for winning). At the far wall: Tyranitarite (X only) or Aggronite (Y only).

**The Gym (Rock, GRANT).** One great hall holding an **indoor cliff** with a waterfall down its middle. You climb by coloured holds: some lead on, some to a dead end or behind the water, some you must drop from. The gym's four trainers stand on ledges, GRANT on top. HIKER BERNARD at the start teaches the climb. In our top-down view: ledges one above the other joined by ladders of holds, with one-way drops.
Prize: CLIFF BADGE (levels to 40, STRENGTH outside battle), TM39 ROCK TOMB.

### Route 10 (Menhir Trail)
*Route. FA yes: id 817, 50x67 tiles, about 3.3 x 6.7 screens.*
- **Joins:** S and SE Cyllage (bridge), N Geosenge (stone arch).
- **Size and shape:** est. 3 x 6 screens, long and narrow, climbing north-west.
- **Look:** **rows and rows of grey standing stones** in green grass, two low broken walls across the way, a sky with nothing in it. After the story one learns they are the graves of those the weapon killed.
- **Scenes:** TEAM FLARE grunts poke about among the stones. A STRENGTH puzzle on the east side guards TM73.
- Wild:
  - tall grass / cave floor: Golett 30% (L19-21), Sigilyph 20% (L19-20), Hawlucha 20% (L19-20), Snubbull 10% (L21), Eevee 5% (L21), Emolga 5% (L19-20); **X only** Houndour 10% (L21); **Y only** Electrike 10% (L21)
  - yellow Flowers: Snubbull 30% (L19-21), Eevee 20% (L19-20), Sigilyph 10% (L21), Golett 10% (L21), Emolga 5% (L19-20), Hawlucha 5% (L21); **X only** Houndour 20% (L19-20); **Y only** Electrike 20% (L19-20)
  - horde of five: Yanma (L10); **X only** Houndour (L10), Nosepass (L11); **Y only** Nosepass (L10), Electrike (L11)
- Trainers:
  - Psychic Robert: Solosis 22
  - Tourist Fumiko: Skiploom 19, Dunsparce 19, Azumarill 19
  - Psychic Sayid: Meditite 19, Kirlia 21
  - Tourist Tomoko: Drifloon 19, Pachirisu 19, Hippopotas 19
  - Team Flare Grunt: Houndour 21, Golbat 23
  - Team Flare Grunt: Electrike 23, Croagunk 23
  - Team Flare Grunt: Gulpin 24
- Items: On the ground: Thunder Stone among the stones, X Accuracy on their W side, Mind Plate at their SE end. STRENGTH: TM73 in the NE, Revive hidden in a rock in the SE. Hidden on the E side of the stones: Burn Heal, Paralyze Heal. Tree: Iapapa Berry.

### Geosenge Town
*Town. FA yes: id 818, 54x50 tiles, about 3.6 x 5 screens; 819 a house (40x15), 820 the CENTER (20x15).*
- **Joins:** S Route 10, E and N Route 11, and a hidden stone door in the north-west. FLY.
- **Size and shape:** est. 3 x 3 screens. One plain road through a small town with old stones between the houses. A ring of three great stones in the north; a dead end lined with stones in the north-west.
- **Look:** bare dirt, lawns, café tables, grey megaliths. **Photo Spot**. During the climax a huge **crystal flower** stands open in the middle of the town and houses are broken under it. Afterwards there is a great hole where the three stones stood, and most houses in the middle of town are shut.
- **Buildings:** *CENTER* (a man with TM66). *Hotel Marine Snow*, east: Mr. BONDING's speed power, the ribbon woman on Wednesdays. *A cabin*, west: a scientist with an Everstone. Houses with talk about the stones.
- **Scenes:** a FLARE grunt walks into the dead end and is gone. Two backpackers block the way east until KORRINA, on skates, asks for a fight with her two LUCARIO. TREVOR stands here after the League with a daily question about your Pokédex, and asks about MEWTWO. Later the weapon, then the base (section 5).
- Trainers:
  - Leader Korrina: Lucario 25, Lucario 25
  - Team Flare Grunt: Manectric 45, Scrafty 45, Golbat 45
- Items: Given: TM66 (a man in the CENTER), Everstone (a scientist, first house from the left). On the ground: Timer Ball behind the last house on the right, Soft Sand W of the CENTER.
- Mart: the standard Mart list (see "The Mart").

### Route 11 (Miroir Way)
*Route. FA yes: id 821, 46x45 tiles, about 3.1 x 4.5 screens.*
- **Joins:** S Geosenge, N Reflection Cave (two mouths; one is only reached from inside).
- **Size and shape:** est. 3 x 3 screens. The road climbs in **green terraces** by long stone stairs to the cave.
- **Look:** green shelves edged with brown ledges, and pale crystals sticking out of the ground that glow and mirror.
- **Scenes:** SYCAMORE rings about Mega Evolution. A Sitrus Berry tree. A thorn tree hides TM69. **SAWK (X) or THROH (Y)** live here.
- Wild:
  - tall grass / cave floor: Hariyama 20% (L22-23), Staravia 20% (L22-23), Chingling 10% (L21), Stunky 10% (L21), Dedenne 5% (L21-22); **X only** Sawk 20% (L22-23), Nidorino 10% (L21), Nidorina 5% (L21); **Y only** Throh 20% (L22-23), Nidorina 10% (L21), Nidorino 5% (L21)
  - horde of five: Nidoran♀ (L11), Nidoran♂ (L11), Starly (L12), Stunky (L11)
- Trainers:
  - Psychic Emanuel: Solosis 24, Sigilyph 24
  - Battle Girl Gerardine: Mienfoo 28
  - Brains & Brawn Frank & Sly [double]: Mr. Mime 28, Machoke 26
  - Sky Trainer Yvette [sky battle]: Emolga 23, Staravia 24, Wingull 23
- Items: On the ground: Hyper Potion near Reflection Cave. CUT, by the way in: TM69. Hidden in rocks: Super Potion near the berry tree, Thunder Stone near the sky trainer. Tree: Sitrus Berry.

### Reflection Cave
*Cave. FA yes: id 822, 71x70 tiles, about 4.7 x 7 screens (one floor only).*
- **Joins:** S Route 11, N Shalour City.
- **Size and shape:** four floors, est. 4 x 3 screens each and less as you go down. **Walls of polished crystal are mirrors**, and that is the puzzle: people and doors on the hidden side are seen only as reflections.
- **Look:** dark blue rock, blue-white glass walls. The lowest floor has a shaft of light and leaning crystals.
- **The way through:** *1F*: a great mirror just inside with BACKPACKER LANE; a Nest Ball to the north; a Revive on the east ledge; stairs in the south to a Moon Stone; ACE TRAINER MONIQUE before a mirror; stairs in the east go down. *B1F*: a girl by the stairs heals you; BLACK BELT IGOR can be seen only in the glass; **TIERNO** gives TM70 FLASH; on past the PSYCHIC and the tourists, YUU and AMI, EMIL; south of him a slope back out to Route 11; stairs in the south-west go down. *B2F*: a mirror along the north wall shows a **door that cannot be seen on your own side**: it leads to TM74; the Earth Plate; then up again to the far part of B1F (Iron) and of *1F* (HIKER DUNSTAN; a STRENGTH boulder that opens a short cut to Route 11; a man who gives the Reveal Glass for a genie), and out to Shalour. *B3F*: the deepest pool of light, no trainers.
- ALAKAZAM's Mega Stone is on **B2F**, in the hidden room with TM74 (between 8 and 9 in the evening, after the Mega Ring is made stronger). Trainers also see you through the mirrors. **Unsure:** the lowest floor. The first source counts four, the second three (1F, B1F, B2F); B3F may be no more than the foot of the shaft of light.

**1F**

- Wild:
  - tall grass / cave floor: Mr. Mime 20% (L22-23), Roggenrola 20% (L21-22), Solosis 20% (L22-23), Chingling 15% (L21-22), Wobbuffet 10% (L22), Carbink 10% (L23), Sableye 5% (L22-23)
  - ambush (shaking bush, shadow or falling from the roof): Woobat, Ferroseed
  - horde of five: Mime Jr. (L11), Roggenrola (L11), Carbink (L11)
- Trainers:
  - Backpacker Lane: Linoone 26
  - Battle Girl Hedvig: Throh 25, Hawlucha 26
  - Ace Trainer Monique: Doduo 24, Helioptile 25, Granbull 24
  - Hiker Dunstan: Sandile 22, Dwebble 23, Diggersby 24
- Items: Given: Reveal Glass (a man, if he may see TORNADUS, THUNDURUS or LANDORUS; optional). On the ground: Revive next to a mirror, Nest Ball at the top, Moon Stone at the bottom right.

**B1F**

- Wild:
  - tall grass / cave floor: Mr. Mime 20% (L22-23), Roggenrola 20% (L21-22), Solosis 20% (L22-23), Chingling 15% (L21-22), Wobbuffet 10% (L22), Carbink 10% (L23), Sableye 5% (L22-23)
  - horde of five: Mime Jr. (L11), Roggenrola (L11), Carbink (L11)
- Trainers:
  - Tourist Monami: Nidorina 26
  - Black Belt Igor: Sawk 28
  - Psychic Franz: Chimecho 24, Golett 24
  - Tourist Haruto: Nidorino 26
  - Honeymooners Yuu & Ami [double]: Vespiquen 26, Combee 26
  - Ace Trainer Emil: Absol 26, Pinsir 25
- Items: Given: TM70 (TIERNO). On the ground: Escape Rope by a mirror, Black Belt near TOURIST MONAMI, Hyper Potion near YUU & AMI, Iron at the foot of the stairs.

**B2F**

- Wild: as in B1F.
- Items: In the closed room no door leads to: TM74, and Alakazite in its pool of light. Elsewhere on the floor: Earth Plate.

**B3F**

- Wild: as in B1F.

### Shalour City
*City, 3rd gym. FA yes: id 823, 90x66 tiles, about 6 x 6.6 screens; 824 a house (50x50), 825 the CENTER (20x15), 826 the Gym (60x60).*
- **Joins:** S Reflection Cave, E Route 12 (gate house), N the Tower of Mastery over a sandbank. FLY.
- **Size and shape:** est. 4 x 4 screens on a slope down to the shore: stairs from the cave, a paved middle, stairs down to a beach and the causeway.
- **Look:** soft grey paving, lawns, cream houses; always the tower out in the water, after Mont-Saint-Michel. **Photo Spot** in the north.
- **Buildings:** *CENTER* (Mr. BONDING's critical-hit power). *East house*: an Eviolite for enough of the coastal Pokédex. *West house*: a Soothe Bell. *Next west*: the man of the Footprint Ribbon; a girl who gives Stardust for a named type. *North-west*: a berry trader. *Gym*.
- **People:** TIERNO with an Intriguing Stone he cannot place; the hikers by the signs trade you onward till it proves to be a Sun Stone.

**Main Area**

- Wild:
  - surfing: Tentacool 84% (L25-27), Mantyke 16% (L25-27)
  - fishing - Old Rod: Luvdisc 100% (L15)
  - fishing - Good Rod: Remoraid 70% (L25), Chinchou 30% (L25)
  - fishing - Super Rod: Alomomola 65% (L35), Octillery 30% (L35), Lanturn 5% (L35)
- Items: Given: Intriguing Stone (TIERNO), Sun Stone (a HIKER, in exchange for it), HM03 (your rival), Eviolite (a scientist next to the CENTER, for a look at your Pokédex), Leppa Berry (for a Sitrus Berry, NW house); in the SW house Stardust (bring a flying or psychic POKéMON) and Soothe Bell (a very happy one). On the ground: Max Ether on the E side of the tower's gate. Hidden: X Sp. Atk past the gym's bench, Stardust in a rock by the tower.
- Mart - Left Counter: the standard Mart list (see "The Mart").
- Mart - Right Counter: TM28 10000, TM84 10000, TM20 30000, TM07 50000, TM37 50000.

**Gym**

- Trainers:
  - Roller Skater Shun: Pancham 27, Throh 27, Machoke 27
  - Roller Skater Dash: Heracross 30
  - Roller Skater Kate: Meditite 28, Mienfoo 28
  - Roller Skater Rolanda: Sawk 29, Hariyama 29
  - Leader Korrina: Mienfoo 29, Hawlucha 32, Machoke 28
- Items: Given: TM98 (KORRINA, for winning).

**The Gym (Fighting, KORRINA).** A dark **roller rink** with bright rails and banks. The four skaters circle the floor; once all four are beaten the rail to the middle can be ridden and KORRINA comes down to you.
Prize: RUMBLE BADGE (levels to 50, SURF outside battle), TM98 POWER-UP PUNCH. Outside, your rival is waiting in the Route 12 gate house with **HM03 SURF**.

### Tower of Mastery
*Building, story. FA no.*
- **Joins:** S Shalour, over sand that the tide leaves bare.
- **Size and shape:** a round tower on its own small island. A great hall (est. 2 x 2 screens), then a **spiral ramp** with a room off each turn (1 x 1), and an open round roof (1 x 1).
- **Look:** white stone; in the hall a **giant grey statue of a mega LUCARIO**.
- **People:** GURKINN, an old man, KORRINA's grandfather, the keeper of Mega Evolution. A room about past masters' names, a room of LUCARIO, TM47 on the third turn, BLACK BELTS and skaters.
- **Scenes:** first visit, before KORRINA's gym opens: five friends, one Mega Ring; your rival fights you for the right to it, and you win it for the one who can also beat KORRINA. After the badge: up to the roof, where she gives the **Mega Ring**; one LUCARIO chooses you and you fight her with it, both mega; the LUCARIO asks to stay (level 32, with its stone).
- Trainers:
  - Pokémon Trainer Calem or Serena: Meowstic 28, Quilladin 30, Absol 28
  - Pokémon Trainer Calem or Serena: Meowstic 28, Braixen 30, Absol 28
  - Pokémon Trainer Calem or Serena: Meowstic 28, Frogadier 30, Absol 28
  - Successor Korrina: Lucario 32 {holds: Lucarionite}
- Items: Given: Mega Ring (KORRINA). On the third floor: TM47.

### Route 12 (Fourrage Road)
*Route. FA yes: id 827, 70x60 tiles, about 4.7 x 6 screens.*
- **Joins:** W Shalour (gate house), E Coumarine, N Azure Bay by sea.
- **Size and shape:** est. 5 x 4 screens. From the gate: a fenced field to the north, a thorn tree and an Aspear tree to the south; stairs down to a beach; a **strait to SURF**; another beach; stairs up to a cattle farm; stairs down to the last beach before Coumarine.
- **Look:** pasture behind wooden fences above a brown ledge, sand, blue sea.
- **Buildings:** **Baa de Mer Ranch**: SKIDDO that you may ride inside the fences and jump over low rails; a farmhouse with a girl who gives TM45 ATTRACT.
- **People:** near the first sign a man in green who gives you **LAPRAS**, level 30.
- **Puzzle:** on SKIDDO over three ramps to the north-east for a Shiny Stone; a broken fence in the south-east lets you down to the beach.
- Wild:
  - tall grass / cave floor: Slowpoke 30% (L23-25), Chatot 30% (L23-25), Exeggcute 10% (L24), Tauros 10% (L25), Miltank 10% (L25), Pachirisu 5% (L23-24); **X only** Pinsir 5% (L25); **Y only** Heracross 5% (L25)
  - yellow Flowers: Tauros 30% (L25-27), Miltank 30% (L25-27), Exeggcute 10% (L24), Chatot 10% (L27), Pachirisu 5% (L23-24); **X only** Slowpoke 10% (L27), Pinsir 5% (L25); **Y only** Slowpoke 10% (L24), Heracross 5% (L25)
  - Rock Smash: Dwebble 66% (L23-25), Binacle 34% (L23-25)
  - horde of five: Tauros (L14), Mareep (L13), Miltank (L14), Wingull (L13)
  - surfing: Tentacool 84% (L25-27), Mantyke 15% (L27), Lapras 1% (L27)
  - fishing - Old Rod: Luvdisc 100% (L15)
  - fishing - Good Rod: Remoraid 70% (L25), Clamperl 30% (L25)
  - fishing - Super Rod: Corsola 65% (L35), Octillery 30% (L35); **X only** Huntail 5% (L35); **Y only** Gorebyss 5% (L35)
- Trainers:
  - Swimmer M Alessandro: Qwilfish 29, Binacle 29
  - Backpacker Joren: Linoone 28
  - Pokémon Breeder Amala: Seviper 27, Miltank 29
  - Youngster Aidan: Yanma 27, Whirlipede 27, Mothim 27
  - Pokémon Breeder Foster: Zangoose 27, Tauros 29
  - Fisherman Murray: Magikarp 24, Magikarp 24, Magikarp 24, Magikarp 24, Magikarp 24, Magikarp 24
- Items: Given: TM45 (a girl in the farm house). Riding a SKIDDO: Shiny Stone E of the ranch, Whipped Dream by the farm. CUT: Sachet behind the farm house, Leftovers SW of the first yellow flowers. SURF: Water Stone, far over the water N of FISHERMAN MURRAY. On the E beach: Ice Heal. Hidden: Honey in the grass above the W gate, Net Ball in a rock S of the river.

### Azure Bay
*Sea. FA no.*
- **Joins:** S Route 12. In its north islet, the Sea Spirit's Den.
- **Size and shape:** est. 5 x 5 screens of open water and islands: a tiny one with a pier and an old man near the entrance (**Photo Spot**), a grassy one with a Big Pearl, a sandy one in the west with a sign, a big one in the south-west you enter from its west side, and a rocky one in the north middle.
- **Look:** bright water, pale sandbanks, pink rock. EXEGGCUTE, INKAY and SLOWPOKE in the island grass.
- **People:** the old man gives AMPHAROS's Mega Stone for a talk.
- Wild:
  - tall grass / cave floor: Slowpoke 40% (L25-27), Chatot 35% (L25-27), Inkay 15% (L26-27), Exeggcute 10% (L26)
  - Rock Smash: Dwebble 66% (L23-25), Binacle 34% (L23-25)
  - horde of five: Slowpoke (L13), Exeggcute (L14), Wingull (L13)
  - surfing: Tentacool 84% (L25-27), Mantyke 15% (L27), Lapras 1% (L27)
  - fishing - Old Rod: Luvdisc 100% (L15)
  - fishing - Good Rod: Remoraid 70% (L25), Chinchou 30% (L25)
  - fishing - Super Rod: Alomomola 65% (L35), Octillery 30% (L35), Lanturn 5% (L35)
- Trainers:
  - Swimmer M Kieran: Remoraid 27, Skrelp 27, Wailmer 27
  - Swimmer F Romy: Slowpoke 30
  - Fisherman Ewan: Clauncher 27, Carvanha 29
  - Sky Trainer Indra [sky battle]: Sigilyph 31
  - Swimmer F Islad: Corsola 28, Lanturn 28
  - Sky Trainer Elata [sky battle]: Fletchinder 28, Pelipper 29
- Items: Given: Ampharosite (the man on the little island). On the ground: Big Pearl on the big island, Splash Plate deep in the cave, Dive Ball on the W islet, Deep Sea Tooth and Deep Sea Scale in the S island's grass, TM81 at the S end of the SW island. Hidden: Heart Scale on the W islet.
- Also hidden: a Star Piece in the north-east, a Hyper Potion on the big south-west island.

### Sea Spirit's Den
*Cave, legendary. FA no.*
- **Joins:** the front of Azure Bay's north islet.
- **Size and shape:** one bare round room, est. 1 x 1.
- **What is there:** nothing, until the roaming bird tires (section 9). Then it waits here at level 70.
- Wild:
  - standing on the map: Articuno (L70), Zapdos (L70), Moltres (L70)

### Coumarine City
*City, 4th gym. FA yes: id 828, 56x94 tiles, about 3.7 x 9.4 screens; 829 a house (40x55), 830 the CENTER (20x15), 831 the Gym (50x40).*
- **Joins:** W Route 12 (coast half), E Route 13 (cliff half, gate house); the two halves meet only by the monorail. FLY.
- **Size and shape:** **two halves joined by a monorail**, est. 3 x 3 screens each. The coast: a harbour, a station, a hotel, stalls. The cliff: a slope of lawns with the CENTER, houses, and at the top a giant tree that is the gym. **No road joins them on foot**: the monorail is the only way.
- **Look:** the coast blue-grey cobbles, yachts, bollards; the cliff green steps, benches, a single rail on tall legs.
- **Coast:** *Seaside Station*. *Hotel Coumarine* (Lucky Egg for a POKéMON that loves you; the ribbon woman on Sundays and Thursdays). *Incense stall*, *berry stall* (one free berry a day), a docks house with an old man and a Silk Scarf, a fisherman with the Good Rod, a girl on the hill with a TM quiz each day.
- **Cliff:** *Hillcrest Station* (a Metronome). *CENTER* (Mr. BONDING's befriending power). *House south of it*: guess the cry, win a Poké Toy. *Gate house*: a punk with Black Sludge.
- **Scenes:** at the station SYCAMORE presents you to DIANTHA, the film star, and gives **HM02 FLY**. On the cliff your rival fights you before the gym. After the badge LYSANDRE calls; SINA and DEXIO in the gate give the Mountain Pokédex.

**Coastal**

- Items: Given: HM02 (SYCAMORE), Good Rod (an angler), TM92 (a woman on the docks), TM63 and TM62 (a girl N of the monorail), TM100 (a girl by the hotel), Lucky Egg (a girl in the hotel, for the best of friends), Silk Scarf (an old man by the docks); from the stall one berry a day: Cheri Berry, Rawst Berry, Pecha Berry or Aspear Berry. Hidden: Elixir on the docks, Awakening by the stall.
- Incense Stall: Sea Incense 9600, Lax Incense 9600, Rose Incense 9600, Pure Incense 9600, Rock Incense 9600, Odd Incense 9600, Luck Incense 9600, Full Incense 9600, Wave Incense 9600.

**Cliff**

- Trainers:
  - Pokémon Trainer Calem or Serena: Meowstic 31, Absol 31, Quilladin 33
  - Pokémon Trainer Calem or Serena: Meowstic 31, Absol 31, Braixen 33
  - Pokémon Trainer Calem or Serena: Meowstic 31, Absol 31, Frogadier 33
- Items: Given: Metronome (a man in the station), Black Sludge (a punk in the gate house to Route 13), Heart Scale (TIERNO, for a POKéMON that knows SWORDS DANCE), Poké Toy (a quiz, house S of the CENTER). On the ground: Sky Plate NE of the gym.
- Mart - Left Counter: the standard Mart list (see "The Mart").
- Mart - Right Counter: Quick Ball 1000, Timer Ball 1000, Repeat Ball 1000.

**Gym**

- Trainers:
  - Pokémon Ranger Chase: Simisage 32
  - Pokémon Ranger Maurice: Ferroseed 29, Lombre 29, Carnivine 29
  - Pokémon Ranger Brooke: Roselia 30, Wormadam 30
  - Pokémon Ranger Twiggy: Gloom 29, Exeggutor 31
  - Leader Ramos: Jumpluff 30, Gogoat 34, Weepinbell 31
- Items: Given: TM86 (RAMOS, for winning).

**The Gym (Grass, RAMOS).** Inside a **giant tree**: green-lit platforms round a trunk, **ropes** to swing by from footprint marks. Which way you swing depends on the mark you start from; wrong ones drop you back. RAMOS, a very old gardener with shears, on the top platform. A slide takes you down.
Prize: PLANT BADGE (levels to 60, FLY outside battle), TM86 GRASS KNOT.

### Route 13 (Lumiose Badlands)
*Route. FA yes: id 832, 60x60 tiles, about 4 x 6 screens.*
- **Joins:** W Coumarine (gate house), E Lumiose (gate house), S the Power Plant's three buildings, by bridges.
- **Size and shape:** est. 5 x 5 screens of flat desert cut by low mesas.
- **Look:** orange-red sand, pipes, fences; far off, white spires.
- **What it does:** a **hard wind** blows across and slows or shoves you, and leaves you standing when it drops; **dust mounds run after you** and are POKéMON; rails for skaters go over the gullies.
- **Scenes:** a FLARE grunt on a bridge loses the **Power Plant Pass**: it lies nine steps east on a boulder. After the plant is free, **AZ** walks by, speaks a few words of a flower POKéMON, and goes. MAGNETON and NOSEPASS evolve on this route.
- Wild:
  - dust Clouds: Dugtrio 40% (L26-28), Trapinch 40% (L26-28), Gible 20% (L26-28)
  - Rock Smash: Graveler 66% (L26-28), Slugma 34% (L26-28)
- Trainers:
  - Team Flare Grunt: Houndoom 31, Golbat 33
- Items: On skates: PP Up along the rails W of the gate, Smooth Rock E of the N gate. ROCK SMASH: Hyper Potion and TM57 in the W, Rare Candy E of the S gate, Stardust and Burn Heal in the sand outside Lumiose; with skates too, Thunder Stone in the NW. On the ground: Power Plant Pass at the great rock before the bridge, Flame Plate at the S door of the plant, X Accuracy in a rock across from the middle door, Sun Stone on the sand before the plant. Hidden: Nest Ball in the sand near the gate, Guard Spec. by the E buildings, Fire Stone.

### Kalos Power Plant
*Building, story. FA no.*
- **Joins:** N Route 13, by one door that opens with the pass. (Of the five doors in the route's three buildings only this one ever opens.)
- **Size and shape:** four rooms in a line: a hall (1 x 1), a corridor with an office at its side (2 x 1), another with cubicles (2 x 1), and a **round reactor hall** (est. 2 x 2) with a walk round the edge and a bridge to the middle.
- **Look:** blue and teal metal, thick cables; the reactor glows yellow.
- **Scenes:** TEAM FLARE is drawing off the city's power. Through the grunts to an ADMIN and the scientist ALIANA; two masked heroes, plainly SINA and DEXIO, heal you. The lights of Lumiose come back.
- **Later:** the staff are back at work: TM43, a Magnet, a man with Fresh Water.

**Room 2**

- Trainers:
  - Team Flare Grunt: Scraggy 32, Croagunk 32
  - Team Flare Grunt: Croagunk 31, Golbat 33

**Room 3**

- Items: Given: TM43 (a worker), Magnet (a scientist). On the ground: Zap Plate in the last cubicle on the right.

**Room 4**

- Trainers:
  - Team Flare Grunt: Mightyena 34
  - Team Flare Grunt: Scraggy 32, Golbat 32
  - Team Flare Grunt: Golbat 32, Mightyena 32
  - Team Flare Grunt: Swalot 34
  - Team Flare Grunt: Liepard 31, Swalot 33
  - Team Flare Grunt: Croagunk 31, Scraggy 31, Liepard 31
  - Team Flare Admin: Houndoom 36
  - Team Flare Aliana: Mightyena 38
- Items: Given: Full Restore x5 (DEXIO).

## 4b. Mountain Kalos, the League and Kiloude
### Route 14 (Laverre Nature Trail)
*Route. FA yes: id 834, 60x82 tiles, about 4 x 8.2 screens.*
- **Joins:** S Lumiose (gate house), N Laverre.
- **Size and shape:** est. 4 x 6 screens. A deserted **playground** at the south end (a swing, a sand box, a slide), then a **swamp** with planks and puddles, broken fences, stumps, a pond to SURF, and the Scary House in the north.
- **Look:** dull yellow and olive, dark water, mist, rain now and then.
- **Buildings:** the **Scary House**: one bare room. A man tells you and your friends a ghost story in the dark, then asks for a tip.
- **Scenes:** your rival fights you at the south end; SHAUNA, TIERNO and TREVOR dare you to go in with them. A Roseli Berry tree. Something hidden in the swing and in the sand box.
- Wild:
  - tall grass / cave floor: Weepinbell 20% (L31-32), Skorupi 20% (L30-31), Carnivine 15% (L30-32), Quagsire 10% (L30), Karrablast 10% (L30), Shelmet 10% (L30), Goomy 10% (L30-32), Haunter 5% (L31)
  - Shallow Water: Quagsire 30% (L30-32), Stunfisk 20% (L31-32), Goomy 20% (L31-32), Karrablast 10% (L30), Shelmet 10% (L30), Haunter 5% (L31), Carnivine 5% (L31-32)
  - horde of five: Ekans (L17), Bellsprout (L16), Skorupi (L16)
  - surfing: Quagsire 50% (L30), Stunfisk 35% (L30-32), Goomy 15% (L31)
  - fishing - Old Rod: Poliwag 100% (L15)
  - fishing - Good Rod: Barboach 70% (L35), Poliwhirl 30% (L35)
  - fishing - Super Rod: Poliwhirl 65% (L35), Whiscash 35% (L35)
- Trainers:
  - Pokémon Trainer Calem or Serena: Meowstic 35, Absol 35, Chesnaught 37
  - Pokémon Trainer Calem or Serena: Meowstic 35, Absol 35, Delphox 37
  - Pokémon Trainer Calem or Serena: Meowstic 35, Absol 35, Greninja 37
  - Pokémon Ranger Melina: Arbok 35, Pyroar 37
  - Pokémon Ranger Nash: Goomy 38
  - Hex Maniac Anina: Litwick 34, Haunter 34
  - Pokémon Ranger Reed: Poliwhirl 35, Fraxure 36, Loudred 34
  - Fairy Tale Girl Imogen: Floette 33, Slurpuff 35
- Items: Given: TM06 (a HEX MANIAC). On the ground: Cleanse Tag and Big Mushroom on the E and W sides of the swamp, Hyper Potion in its N part, Spell Tag below the spooky house, Rare Candy above the playground. SURF, in the swamp over the HEX MANIAC: Damp Rock. CUT, S of IMOGEN and SE of the spooky house: TM61. ROCK SMASH, in the S: Tiny Mushroom. Hidden: Super Potion in the sandpit W of the Lumiose gate, Revive in a grave by the spooky house. Tree: Roseli Berry.

### Laverre City
*City, 6th gym. FA yes: id 835, 50x60 tiles, about 3.3 x 6 screens; 836 a house, 839 the CENTER, 837 a Pokémon Fan Club, 129 a scarf shop, 840 the Gym (33x33).*
- **Joins:** S Route 14, E Route 15 (gate house, shut until the factory is free), N the Poké Ball Factory (after the FAIRY BADGE). FLY.
- **Size and shape:** est. 4 x 4 screens round a pond with a wooden bridge.
- **Look:** autumn-yellow grass, pink flowers, huge mushrooms, houses of wood and some inside trees, log fences, a **tree said to be 1500 years old** behind the gym.
- **Buildings:** *CENTER* (Mr. BONDING's encounter power). *Boutique* (dark and frilly). *Healing café*. *Effort Ribbon house*. *House east of the gym*: teaches the starters' joint moves. *The well*, in front of which MEDICHAM's Mega Stone shows after the League.
- **People:** a ghostly HEX MANIAC in the north with GENGAR's Mega Stone; a man and a girl who give Poké Dolls for a very small and a very large POKéMON; one who has left TEAM FLARE, with a Dusk Stone.

**Main Area**

- Wild:
  - fishing - Old Rod: Poliwag 100% (L15)
  - fishing - Good Rod: Poliwhirl 30% (L25); **X only** Basculin (blue stripe) 70% (L25); **Y only** Basculin (red stripe) 70% (L25)
  - fishing - Super Rod: Poliwhirl 65% (L35); **X only** Basculin (red stripe) 35% (L35); **Y only** Basculin (blue stripe) 35% (L35)
- Items: Given: TM41 (a YOUNGSTER by the way in), Gengarite (a HEX MANIAC in the N), Dusk Stone (somebody who has left TEAM FLARE), Poké Doll twice (one girl NE of the gym likes huge POKéMON, about 3 m and up; a man at the E gate likes tiny ones, 30 cm at most). On the ground: Ether behind the clothes shop; after the League Medichamite at the well. Hidden: Ultra Ball at the well and another NW of it, Leaf Stone in the mushroom by the café, Tiny Mushroom in the one W of the big house.
- Mart - Left Counter: the standard Mart list (see "The Mart").
- Mart - Right Counter: Protein 9800, Iron 9800, Calcium 9800, Zinc 9800, Carbos 9800, HP Up 9800.

**Gym**

- Trainers:
  - Furisode Girl Kali: Dedenne 38, Azumarill 38
  - Furisode Girl Linnea: Aromatisse 40
  - Furisode Girl Blossom: Klefki 37, Kirlia 37, Granbull 37
  - Furisode Girl Katherine: Slurpuff 40
  - Leader Valerie: Mawile 38, Mr. Mime 39, Sylveon 42
- Items: Given: TM99 (VALERIE, for winning).

**The Gym (Fairy, VALERIE).** A life-size **dolls' house**: nine small rooms (parlour, bath, bedroom, kitchen...) joined only by golden **warp panels**. Four FURISODE GIRLS sit among the furniture; three are on the way, LINNEA is off it. VALERIE, a dress designer from Johto in butterfly robes, in the last room.
Prize: FAIRY BADGE (levels to 80), TM99 DAZZLING GLEAM.

### Poké Ball Factory
*Building, story. FA yes: id 838, 32x22 tiles, about 2.1 x 2.2 screens.*
- **Joins:** S Laverre.
- **Size and shape:** a forecourt (est. 2 x 2 screens) with a green gate, giant Poké Balls and a small **hedge maze on each side**; inside, one big hall (est. 3 x 3) of machines with offices behind.
- **Look:** grey drive; red steel, yellow and black belts, balls rolling by.
- **Puzzle:** **conveyor belts** carry you; a switch turns some of them round. A room on the way where a worker heals you.
- **Scenes:** SHAUNA and TREVOR draw the guard off; you go in; four grunts, an ADMIN; then your rival joins you against CELOSIA and BRYONY together. The president thanks you with a **Master Ball** and a Big Nugget.

**Outside**

- Items: In the maze: Max Ether on the W side, Max Revive on the E side. Hidden: Burn Heal and Poké Ball in its left part, Hyper Potion in its right part, Dusk Ball at the rear of the factory.

**Factory**

- Trainers:
  - Team Flare Grunt: Toxicroak 37
  - Team Flare Grunt: Golbat 36, Mightyena 36
  - Team Flare Grunt: Scraggy 36, Mightyena 36
  - Team Flare Grunt: Swalot 37
  - Team Flare Admin: Scraggy 37, Houndoom 38
  - Team Flare Celosia: Manectric 41
  - Team Flare Bryony: Liepard 41
- Items: On the ground: Quick Ball in the upper corner, Timer Ball in the upper right one, Metal Coat tucked in next to a belt.

### Route 15 (Brun Way)
*Route. FA yes: id 841, 90x70 tiles, about 6 x 7 screens.*
- **Joins:** W Laverre (gate house), E Dendemille, S Route 16 (STRENGTH), and stairs down in a ruined house to the Lost Hotel's north half.
- **Size and shape:** est. 5 x 5 screens of woods with a river and one bridge; ruined buildings in the east and west; a waterfall corner.
- **Look:** brown and gold leaves, orange bushes, crumbling walls.
- **What it does:** **heaps of leaves** hide items and RANGERS who leap out.
- **Scenes:** LYSANDRE speaks to the whole land by Holo Caster as you cross the bridge.
- Wild:
  - tall grass / cave floor: Skorupi 20% (L34-35), Foongus 20% (L34-35), Watchog 10% (L36), Pawniard 10% (L36), Klefki 10% (L34-36); **X only** Mightyena 30% (L34-36); **Y only** Liepard 30% (L34-36)
  - red Flowers: Watchog 30% (L34-36), Foongus 20% (L34-35), Pawniard 20% (L34-35), Skorupi 10% (L36), Klefki 10% (L34-36); **X only** Mightyena 10% (L36); **Y only** Liepard 10% (L36)
  - horde of five: Murkrow (L18), Foongus (L18), Klefki (L19)
  - surfing: Lombre 66% (L34-36), Floatzel 34% (L34-36)
  - fishing - Old Rod: Poliwag 100% (L15)
  - fishing - Good Rod: Poliwhirl 30% (L25); **X only** Basculin (blue stripe) 70% (L25); **Y only** Basculin (red stripe) 70% (L25)
  - fishing - Super Rod: Poliwhirl 65% (L35); **X only** Basculin (red stripe) 35% (L35); **Y only** Basculin (blue stripe) 35% (L35)
- Trainers:
  - Pokémon Ranger Silas: Quagsire 39, Beartic 39
  - Hex Maniac Luna: Chimecho 40
  - Pokémon Ranger Dean: Watchog 39, Swoobat 39, Seadra 39
  - Pokémon Ranger Keith: Gabite 41
  - Pokémon Ranger Pedro: Vileplume 41
  - Mysterious Sisters Rune & Rime [double]: Drifblim 40, Floette 40
  - Fairy Tale Girl Mahalyn: Dedenne 37, Aromatisse 39
  - Hex Maniac Carrie: Litwick 38, Duosion 38
- Items: In piles of leaves: Revive below the W gate, Net Ball above HEX MANIAC LUNA, Dire Hit W of the bridge. SURF: Full Heal down the river past RUNE & RIME, PP Up in the leaves where the river ends, Pretty Wing on the cliff by the falls. ROCK SMASH: Protein behind the sisters' wall, Macho Brace in the ruined building. Up the falls (SURF, WATERFALL; the way in is from Route 16): TM97; with ROCK SMASH Stone Plate and, hidden, HP Up. Hidden: Antidote by the berry tree, Tiny Mushroom under leaves SE of it (SURF), X Defense over the Lost Hotel's door. Tree: Leppa Berry.

### Lost Hotel
*Building, optional. FA no.*
- **Joins:** Route 15 (north half) and Route 16 (south half). The halves do not meet.
- **Size and shape:** est. 3 x 3 screens each: corridors and rooms of a fallen-in hotel, underground.
- **Look:** black and white tiles, torn red carpet, fallen bookcases, green bins, graffiti. Punks and skaters have moved in.
- **People and puzzle:** *North*: SID, JEANNE, then ZOYA and ASA; the skaters' boss teaches the fifth trick, the **cosmic flip**, once you know the other four and then TM95 and a Twisted Spoon can be reached. *South*: SLATER, JACQUES, CECILE; TM56, and by ROCK SMASH the Dread Plate and a Protector.
- **Bins:** a shaking one holds something: TRUBBISH and GARBODOR any day, **ROTOM on Tuesdays** (section 13).
- Wild:
  - tall grass / cave floor: Magneton 20% (L37-38), Electrode 20% (L37-38), Litwick 20% (L37-38), Pawniard 20% (L36-37), Klefki 20% (L37-38)
  - ambush (shaking bush, shadow or falling from the roof): Rotom, Trubbish, Garbodor
- Trainers:
  - Punk Guy Sid: Scrafty 39, Pawniard 39, Sharpedo 39
  - Punk Couple Zoya & Asa [double]: Pangoro 42, Garbodor 42
  - Punk Girl Jeanne: Seviper 40, Arbok 40
  - Punk Guy Slater: Dunsparce 42
  - Punk Guy Jacques: Skuntank 40, Crawdaunt 40
  - Punk Girl Cecile: Liepard 40, Liepard 40
- Items: Given: TM56 (a ROLLER SKATER near PUNK GUY SLATER). On the ground: Smoke Ball by PUNK GIRL JEANNE, Iron in a bin. ROCK SMASH: Dread Plate near SLATER, Protector by PUNK GIRL CECILE; with all four skating tricks as well, TM95 and Twisted Spoon.

### Route 16 (Mélancolie Path)
*Route. FA no.*
- **Joins:** N Route 15 (at its east side; boulder), W Lumiose (gate house, shut until the Poké Ball Factory is free [ours]); a ruined house near its north end leads down to the Lost Hotel's south half.
- **Size and shape:** est. 4 x 4 screens: a cliff path in the east, a lake shore with fishing piers in the west.
- **Look:** golden grass taller than you, orange trees, grey water.
- **Buildings:** a **fishing hut** (Super Rod). A Lum Berry tree. Skaters on the paved end near the city; the Mega Stone of HOUNDOOM (Y) or MANECTRIC (X) near them after the League.
- Wild:
  - yellow Flowers: Weepinbell 20% (L35-36), Floatzel 20% (L35-36), Skorupi 20% (L34-35), Foongus 20% (L34-36), Klefki 10% (L34-36), Phantump 10% (L35)
  - Tall Grass: Pumpkaboo 30% (L34-35), Foongus 20% (L34-36), Pumpkaboo (small) 20% (L35-36), Phantump 10% (L35), Pumpkaboo (large) 10% (L36), Klefki 9% (L34-35), Pumpkaboo (super size) 1% (L36)
  - horde of five: Murkrow (L18), Foongus (L18), Klefki (L19)
  - surfing: Lombre 66% (L34-36), Floatzel 34% (L34-36)
  - fishing - Old Rod: Poliwag 100% (L15)
  - fishing - Good Rod: Poliwhirl 30% (L25); **X only** Basculin (blue stripe) 70% (L25); **Y only** Basculin (red stripe) 70% (L25)
  - fishing - Super Rod: Poliwhirl 65% (L35); **X only** Basculin (red stripe) 35% (L35); **Y only** Basculin (blue stripe) 35% (L35)
- Trainers:
  - Sky Trainer Clara [sky battle]: Emolga 38, Swellow 40
  - Roller Skater Jet: Delcatty 37, Swanna 39
  - Roller Skater Olle: Manectric 40
  - Sky Trainer Gavin [sky battle]: Chimecho 37, Vibrava 38, Talonflame 39
  - Pokémon Ranger Lee: Crawdaunt 39, Sandslash 39
  - Hex Maniac Osanna: Pumpkaboo 40
  - Pokémon Ranger Bjorn: Sliggoo 40
  - Mysterious Sisters Achlys & Eos [triple battle; more likely a double: unsure]: Alakazam 40, Gardevoir 40
  - Fairy Tale Girl Alice: Klefki 37, Mawile 39
  - Fisherman Seward: Whiscash 40
  - Fisherman Wade: Poliwhirl 37, Poliwhirl 39
  - Fisherman Finn: Basculin 38, Basculin 38
- Items: Given: Super Rod (the fishing maniac), Dive Ball x20 (from him, for a chain of 8 or more). On the ground: Max Potion SE of HEX MANIAC OSANNA, Dive Ball NW of the fishing spot, and among the skaters in the SE Manectite (X only) or Houndoominite (Y only). CUT, by the Lost Hotel's door: Rare Candy. STRENGTH, S of the hut: Fist Plate, and Rare Candy hidden in a rock. Hidden: Max Revive over the hotel's door, Big Mushroom in leaves E of the stairs, Repel by the angler out in the water. Tree: Lum Berry.

### Dendemille Town
*Town. FA yes: id 842, 49x60 tiles, about 3.3 x 6 screens; 843 a house (40x35), 844 the CENTER (20x15).*
- **Joins:** W Route 15, N Frost Cavern (over a stone bridge by the windmill), E (south-east corner) Route 17. FLY.
- **Size and shape:** est. 3 x 3 screens: a farm village on a slope, a stream with one bridge, a field at the east side.
- **Look:** thin grass and the first frost, grey stone steps, a tall white **windmill** whose sails are solar panels.
- **Buildings:** *CENTER* (accuracy power). *Windmill*, with a Moomoo Milk seller outside; behind it somebody gives a Big Nugget for a GOURGEIST of the largest size. *House of the Move Deleter and the Move Reminder* (both in one house by the river; a Heart Scale a move). *North-east house*: a Shell Bell for 70 of the Mountain Pokédex. *South-west house*: TM42 and a girl with berries. Five houses, about 21 people.
- **Scenes:** SYCAMORE and DEXIO speak of the legendary with the power of life (X) or of ruin (Y). The MAMOSWINE that carries travellers over Route 17 has run to Frost Cavern.
- Items: Given: Sitrus Berry (a girl in the CENTER), Shell Bell (a man, house NE of the windmill), TM42 (a youngster, house SW of it); in that same house Leppa Berry for a POKéMON with FALSE SWIPE; another Leppa Berry from a girl if you own the WILL-O-WISP machine; Big Nugget behind the windmill for a GOURGEIST of the largest size. On the ground: Big Root in the fields. Hidden: Nugget in the fields by the E gate, Heal Ball in the bush at the CENTER, X Speed by the NW house.
- Mart: the standard Mart list (see "The Mart").

### Frost Cavern
*Cave, story. FA yes: 1F id 846, 60x61 tiles, about 4 x 6.1 screens; 2F 847 (65x60); 3F 848 (70x70).*
- **Joins:** S Dendemille.
- **Size and shape:** outside, est. 3 x 3 screens: a river, a bridge, a hill of snow, a waterfall (**Photo Spot**). Inside three floors, est. 4 x 4 each, and one small lower room reached by water.
- **Look:** firs and a rope bridge; inside white ice walls, pale blue slides, a glowing blue rock (EEVEE becomes GLACEON beside it).
- **Puzzle:** **sliding on ice** from rock to rock, on every floor. A camp on 1F where an ACE TRAINER heals you.
- **Scenes:** on the top floor TREVOR runs up; a grunt, then MABLE, are teasing an **ABOMASNOW** for its power. Freed, it gives you its Mega Stone, and MAMOSWINE goes home.

**Outside**

- Wild:
  - surfing: Poliwhirl 66% (L38-40), Floatzel 34% (L38-40)
  - fishing - Old Rod: Poliwag 100% (L15)
  - fishing - Good Rod: Poliwhirl 30% (L25); **X only** Basculin (blue stripe) 70% (L25); **Y only** Basculin (red stripe) 70% (L25)
  - fishing - Super Rod: Poliwhirl 70% (L35); **X only** Basculin (red stripe) 30% (L35); **Y only** Basculin (blue stripe) 30% (L35)
- Trainers:
  - Hiker Ross: Vibrava 44
  - Sky Trainer Celso: Carnivine 41, Swanna 44
  - Sky Trainer Era: Cryogonal 45
  - Artist Salvador: Smeargle 44
- Items: SURF and WATERFALL: TM71 S of the river's far E end, Heart Scale at the foot of the falls. Hidden: X Sp. Def above the ARTIST, Escape Rope W of the cave mouth.

**1F**

- Wild:
  - tall grass / cave floor: Jynx 20% (L39-40), Piloswine 20% (L38-39), Beartic 20% (L39-40), Bergmite 20% (L39-40), Haunter 16% (L38-40), Cryogonal 4% (L40)
  - horde of five: Vanillite 60% (L20), Cubchoo 35% (L20), Smoochum 5% (L21)
- Trainers:
  - Ace Trainer Cordelia: Doublade 46
  - Ace Trainer Neil: Raichu 42, Marowak 43, Golduck 42
  - Hiker Alain: Graveler 40, Graveler 41, Carbink 42
- Items: On the ground: Hyper Potion near the ACE TRAINER who heals. SURF, down the river: Never-Melt Ice. Hidden: Dusk Ball on that trainer's W side, Ice Heal in a rock left of the mouth.

**2F**

- Wild:
  - tall grass / cave floor: Jynx 20% (L39-40), Piloswine 20% (L38-39), Beartic 20% (L39-40), Bergmite 20% (L39-40), Haunter 16% (L38-40), Cryogonal 4% (L40)
  - horde of five: Vanillite 60% (L20), Cubchoo 35% (L20), Smoochum 5% (L21)
  - surfing: Poliwhirl 66% (L38-40), Floatzel 34% (L38-40)
  - fishing - Old Rod: Poliwag 100% (L15)
  - fishing - Good Rod: Poliwhirl 30% (L25); **X only** Basculin (blue stripe) 70% (L25); **Y only** Basculin (red stripe) 70% (L25)
  - fishing - Super Rod: Poliwhirl 70% (L35); **X only** Basculin (red stripe) 30% (L35); **Y only** Basculin (blue stripe) 30% (L35)
- Trainers:
  - Hiker Delmon: Relicanth 42, Rhydon 42
  - Brains & Brawn Eoin & Wolf: Grumpig 44, Hariyama 46
  - Battle Girl Kinsey: Sawk 43, Mienshao 44
  - Black Belt Alonzo: Scrafty 43, Throh 44
- Items: On the ground: Ice Heal above HIKER DELMON, Dire Hit in a rock by the left way in, Max Repel E of the stairs. Hidden in rocks: Ice Heal above the stairs, Super Potion between them, Pearl SW of the BATTLE GIRL.

**3F**

- Wild: as in 1F.
- Trainers:
  - Hiker Brent: Probopass 44
  - Black Belt Kenji: Gurdurr 46
  - Team Flare Grunt: Golbat 42, Manectric 42
  - Team Flare Mable: Houndoom 48
  - Battle Girl Gabrielle: Medicham 46
- Items: Given: Abomasite (the freed ABOMASNOW). On the ground: Ether on the left, Zinc on the right past GABRIELLE, Scizorite behind the ABOMASNOW, TM79 in a side room past GABRIELLE that a slanting slide leads to. Hidden: PP Up SE of the ABOMASNOW, Elixir in a rock by the BATTLE GIRL.

**1F Room 2**

- Items: In the SE room, where the ice rock turns EEVEE into GLACEON: Icy Rock.

### Route 17 (Mamoswine Road)
*Route. FA yes: id 845, 60x48 tiles, about 4 x 4.8 screens.*
- **Joins:** W Dendemille, E Anistar.
- **Size and shape:** est. 5 x 2 screens; one deep trench through the drifts with side pockets.
- **Look:** a blizzard, blue shadows, buried signs.
- **What it does:** only on **MAMOSWINE's back**, which ploughs the snow and smashes the ice boulders. You step down on cleared patches for items.
- Wild:
  - Snow: Delibird 40% (L38-40), Snover 30% (L38-39), Sneasel 29% (L38-39), Abomasnow 1% (L40)
- Trainers:
  - Sky Trainer Anila: Rotom 42, Butterfree 44
- Items: Riding the MAMOSWINE through the blocks, NE: Timer Ball, Icicle Plate. On the ground: Calcium in the SW maze, Rare Candy above the E gate; Snowball, picked from the drifts in a fight. Hidden: Paralyze Heal by the E gate.

### Anistar City
*City, 7th gym. FA yes: id 849, 60x49 tiles, about 4 x 4.9 screens; 850 a house (40x30), 851 the CENTER (20x15), 853 the Gym (20x20), 852 the Sundial (40x40).*
- **Joins:** W Route 17, S Route 18 (gate house; workmen shut it until the base under Geosenge falls). FLY.
- **Size and shape:** est. 4 x 3 screens on a sea cliff, with a headland to the east (west in one source: unsure) where a **great pink crystal sundial**, older than anyone knows and perhaps not of this world, turns in the light.
- **Look:** grey diamond paving, yellow lamps, a wide evening sky, the sea below. **Photo Spot** at the sundial.
- **Buildings:** *CENTER* (experience power; a HEX MANIAC whose TM depends on the hour). *Boutique*. *Healing café* in the north. *House east of the CENTER*: TM10. *House east of the sundial*: a man borrows a POKéMON for three days and pays with a Comet Shard. *An old man* tells the tale of the legendary. *A girl* reads a POKéMON's memories.
- **Scenes:** your rival fights you near the entrance. After the badge every Holo Caster lights up: LYSANDRE means to wipe the land clean.

**Main Area**

- Trainers:
  - Pokémon Trainer Calem or Serena: Meowstic 44, Vaporeon 44, Absol 44, Chesnaught 46
  - Pokémon Trainer Calem or Serena: Meowstic 44, Jolteon 44, Absol 44, Delphox 46
  - Pokémon Trainer Calem or Serena: Meowstic 44, Flareon 44, Absol 44, Greninja 46
- Items: Given: Repeat Ball x10 (SINA, as you come in), TM10 (a boy, house next to the clothes shop), TM77, TM35, TM90 or TM32 (the HEX MANIAC in the CENTER; the hour decides), Comet Shard (house E of the sundial: lend a POKéMON for three days). Hidden: Super Repel by the clothes shop, Escape Rope on the look-out E of the gym, Pretty Wing in a bush at the sundial's gate, Sun Stone E of the sundial.
- Mart - Left Counter: the standard Mart list (see "The Mart").
- Mart - Right Counter: TM14 70000, TM25 70000, TM38 70000, TM52 70000, TM15 90000.

**Gym**

- Trainers:
  - Psychic Paschal: Exeggutor 46
  - Psychic Harry: Medicham 46
  - Psychic Arthur: Reuniclus 46
  - Hex Maniac Arachna: Jynx 46
  - Hex Maniac Melanie: Gardevoir 46
  - Leader Olympia: Sigilyph 44, Slowking 45, Meowstic 48
- Items: Given: TM04 (OLYMPIA, for winning).

**The Gym (Psychic, OLYMPIA).** Step on a sign in the carpet of a plain small room and it falls away: you stand among **stars**, on glowing blue paths over nothing, some curling over themselves, with warp tiles between them. In ours: a black star field with narrow bright paths, warps, five trainers. OLYMPIA reads fortunes.
Prize: PSYCHIC BADGE (levels to 90), TM04 CALM MIND.

### Team Flare Secret HQ
*Building, story; seen once. FA no.*
- **Joins:** a stone hut in Geosenge's north-west, then a lift.
- **Size and shape:** an entrance room (1 x 1), a long **corridor** with side labs (est. 3 x 2), a deep **basement** (est. 2 x 3).
- **Look:** white and grey, bright and clean; below, black, with red cables as thick as trees running to a **white tree (X) or a red cocoon (Y)**.
- **Scenes, in order:** LYSANDRE again; three doubles with your rival at your side; SHAUNA cracks a door code; the four scientists as ADMINS; the legendary wakes, breaks its cables and stands before you; LYSANDRE a last time with a mega GYARADOS; he fires the drained weapon and buries himself. You cannot come back.

**Main Room**

- Trainers:
  - Team Flare Lysandre: Mienshao 48, Pyroar 49, Honchkrow 47, Gyarados 51

**Corridor**

- Trainers:
  - Team Flare Admin [double]: Toxicroak 50
  - Team Flare Grunt [double]: Liepard 48
  - Team Flare Admin [double]: Manectric 50
  - Team Flare Grunt [double]: Mightyena 48
  - Team Flare Admin [double]: Houndoom 50
  - Team Flare Grunt [double]: Scrafty 48

**Basement**

- Wild:
  - other: Xerneas (L50) (X)
  - other: Yveltal (L50) (Y)
- Trainers:
  - Team Flare Admin: Liepard 47, Manectric 48
  - Team Flare Admin: Swalot 50
  - Team Flare Admin: Mightyena 47, Houndoom 48
  - Team Flare Admin: Golbat 50
  - Team Flare Boss Lysandre: Mienshao 49, Pyroar 51, Honchkrow 49, Gyarados 53 {holds: Gyaradosite}

### Route 18 (Vallée Étroite Way)
*Route. FA yes: id 854, 60x64 tiles, about 4 x 6.4 screens; 855 the Inverse Battle house.*
- **Joins:** N Anistar (gate house), S Couriway, and a side door to Terminus Cave.
- **Size and shape:** est. 3 x 5 screens, a narrow valley with a bright quick river and the raised **rails of an old mine**; a plank bridge.
- **Look:** brown rock, red flowers, rusted carts.
- **Buildings:** the **Inverse Battle house**: a PSYCHIC, INVER, fights once a day by a type chart turned round (section 13).
- **Also:** two small side caves (TM31; a Dragon Scale and a Normal Gem), a Wacan tree.
- Wild:
  - tall grass / cave floor: Gurdurr 30% (L44-46), Torkoal 20% (L44-45), Graveler 15% (L45-46), Sandslash 10% (L46), Durant 10% (L44), Heatmor 5% (L45-46); **X only** Lairon 10% (L46); **Y only** Pupitar 10% (L46)
  - red Flowers: Sandslash 20% (L44-45), Graveler 15% (L45-46), Torkoal 10% (L46), Gurdurr 10% (L46-45), Durant 10% (L44), Heatmor 5% (L45-46); **X only** Lairon 30% (L44-46); **Y only** Pupitar 30% (L44-46)
  - ambush (shaking bush, shadow or falling from the roof): Heatmor, Durant
  - Rock Smash: Graveler 95% (L44-46), Shuckle 5% (L44-46)
  - horde of five: Geodude (L23), Heatmor (L23), Durant (L23)
- Trainers:
  - Youngster Jayden: Scolipede 48, Pinsir 48
  - Lass Sara: Granbull 48, Dedenne 48
  - Hiker Orestes: Stunfisk 50
  - Battle Girl Justine: Mienshao 52
  - Black Belt Yanis: Sawk 49, Pangoro 50
  - Sky Trainer Jeremy [sky battle]: Ninjask 46, Drifblim 48, Flygon 50
  - Psychic Inver [inverse battle]: Kecleon 55, Flareon 55, Weavile 55
  - Psychic Inver [inverse battle]: Golurk 65, Probopass 65, Emolga 65
  - Psychic Inver: Bisharp 65, Marowak 65, Pyroar 65
  - Psychic Inver [inverse battle]: Magcargo 65, Jolteon 65, Amoonguss 65
  - Psychic Inver [inverse battle]: Skuntank 65, Granbull 65, Hawlucha 65
- Items: Given: Sitrus Berry or Colbur Berry (INVER), and for beating him, one of Sun Stone, Moon Stone, Fire Stone, Thunder Stone, Water Stone, Leaf Stone, Shiny Stone, Dusk Stone, Dawn Stone, Everstone and Rare Candy. On the ground: Hyper Potion by YOUNGSTER JAYDEN, Ether by INVER's house, X Defense in the BLACK BELT's corner, Super Repel in a rock at the mine track, Honey at the edge of the red flowers, Max Ether outside the cave's upper door. CUT: PP Up, Wacan Berry (tree). Hidden: Poké Ball in the bush at the sign.

### Terminus Cave
*Cave, legendary. FA yes, two parts: id 861, 45x50 tiles, about 3 x 5 screens and 862 (45x50).*
- **Joins:** W Route 18 (the cave lies east of the route), by two doors, a low one and a high one.
- **Size and shape:** a shut **coal mine**: 1F and B1F est. 3 x 4 screens each, two side caves on 2F (1 x 1), B2F (2 x 2), B3F (1 x 1).
- **Look:** brown rock, timber, rails, carts, plank bridges, lamps. Rocks to smash.
- **Scenes:** none in the story. After the League **ZYGARDE** waits on B3F, level 70, on a platform in the middle of its room; four paths lead off to small grassy rooms.

**1F**

- Wild:
  - tall grass / cave floor: Durant 40% (L44-46), Sandslash 20% (L45-46), Graveler 20% (L44-46); **X only** Lairon 20% (L45-46); **Y only** Pupitar 20% (L45-46)
  - ambush (shaking bush, shadow or falling from the roof): Ariados 85%, Noibat 15%
  - Rock Smash: Graveler 95% (L44-46), Shuckle 5% (L44-46)
  - horde of five: Durant 60% (L23), Geodude 35% (L23); **X only** Aron 5% (L24); **Y only** Larvitar 5% (L24)
- Trainers:
  - Worker Narek: Graveler 46, Graveler 47, Golem 48
  - Hiker Aaron: Rhydon 50
  - Worker Dimitri: Octillery 50
  - Hiker Bergin: Boldore 48, Steelix 48
- Items: ROCK SMASH: Moon Stone at the very top, NW of the way down, Heat Rock at the S end, Star Piece E of the narrow bridge; in the rocks themselves Soft Sand and Revive. On the ground: X Attack at the top left, Escape Rope SW of the second bridge. Hidden: Dusk Ball in the SE by the bridge ramp, Hyper Potion on the bridge's W side.

**B1F**

- Wild:
  - tall grass / cave floor: Durant 40% (L44-46), Sandslash 20% (L45-46), Graveler 20% (L44-46); **X only** Lairon 20% (L45-46); **Y only** Pupitar 20% (L45-46)
  - ambush (shaking bush, shadow or falling from the roof): Ariados, Noibat
  - Rock Smash: Graveler 95% (L44-46), Shuckle 5% (L44-46)
  - horde of five: Geodude (L23), Durant (L23); **X only** Aron (L24); **Y only** Larvitar (L24)
- Trainers:
  - Battle Girl Andrea: Throh 49, Conkeldurr 50
  - Black Belt Gunnar: Toxicroak 49, Sawk 50
  - Battle Girl Hailey: Medicham 49, Hawlucha 51
  - Rangers Fern & Lee: Nidoqueen 51, Nidoking 51
  - Worker Yusif: Probopass 50
  - Black Belt Ricardo: Hariyama 52
- Items: ROCK SMASH: Iron near the BATTLE GIRL. On the ground: Iron Plate on the ledge near the stairs, SW of the RANGER pair. Hidden: Dire Hit behind that pair, Max Potion SE of the mine cart.

**2F Left**

- Wild:
  - tall grass / cave floor: Durant 40% (L44-46), Sandslash 20% (L45-46), Graveler 20% (L44-46); **X only** Lairon 20% (L45-46); **Y only** Pupitar 20% (L45-46)
  - ambush (shaking bush, shadow or falling from the roof): Ariados 85%, Noibat 15%
  - horde of five: Durant 60% (L23), Geodude 35% (L23); **X only** Aron 5% (L24); **Y only** Larvitar 5% (L24)

**2F Right**

- Wild: as in 2F Left.
- Items: At the Route 18 doors: TM31 (upper), Dragon Scale (lower). Hidden: Normal Gem just above it.

**B2F**

- Wild: as in B1F.
- Items: On the ground: TM30 in the middle, past BLACK BELT RICARDO, Elixir above the BATTLE GIRL, Dusk Stone in the SW, Full Heal in the upper right corner, Max Repel in a rock E of the top stairs, Reaper Cloth on the ledge W of them.
- In rocks (ROCK SMASH), now and then: Heart Scale, Max Revive, Pearl, Big Pearl, Ether, Max Ether, Soft Sand, Hard Stone.

**B3F**

- Wild:
  - ambush (shaking bush, shadow or falling from the roof): Ariados 85%, Noibat 15%
  - standing on the map: Zygarde (L70)
- Items: One in each corner: Griseous Orb top left, Adamant Orb bottom left, Lustrous Orb bottom right; hidden, top right, Big Nugget.

### Couriway Town
*Town. FA yes: id 856, 60x64 tiles, about 4 x 6.4 screens; 857 a house (40x30), 858 the CENTER (20x15).*
- **Joins:** N Route 18, S (south-west corner) Route 19. FLY.
- **Size and shape:** est. 3 x 3 screens with a river through the middle, **waterfalls on three sides** and one long bridge.
- **Look:** green banks, blue railings, a stone viaduct, spray. **Photo Spot**.
- **Buildings:** *CENTER*. *Hotel Couriway* (a quiz for TM55; stealth power; the ribbon woman on Fridays). *Railway station* up the east stairs: a fine hall with one platform where few trains stop. *South house*: a quiz about your starter, for the item that suits it. *A girl* with a Revive for a POKéMON that knows NUZZLE.
- **Scenes:** SYCAMORE thanks you on the bridge and asks to fight, his team grown.
- Wild:
  - surfing: Lombre 66% (L57-59), Floatzel 34% (L57-59) (both 44-46 in one source: unsure)
  - fishing - Old Rod: Poliwag 100% (L15)
  - fishing - Good Rod: Poliwhirl 30% (L25); **X only** Basculin (blue stripe) 70% (L25); **Y only** Basculin (red stripe) 70% (L25)
  - fishing - Super Rod: Poliwhirl 65% (L35); **X only** Basculin (red stripe) 35% (L35); **Y only** Basculin (blue stripe) 35% (L35)
- Trainers:
  - Pokémon Professor Sycamore: Venusaur 50, Charizard 50, Blastoise 50
- Items: Given: TM89 (a lady at the station), TM55 (a quiz in the hotel), Revive (a girl who wants to see NUZZLE); in the S house, a quiz, by your starter: Miracle Seed (CHESPIN), Charcoal (FENNEKIN), Mystic Water (FROAKIE). On the ground: Rare Candy in the station, Max Potion by the falls, Gyaradosite up the SE stairs. WATERFALL: TM80. Hidden: Poké Ball between the station's benches, Burn Heal before one, Ether at the turn of the station stairs, Pretty Wing in the bush across from the CENTER and another S of it, Prism Scale by the SE falls.
- Mart: the standard Mart list (see "The Mart").

### Route 19 (Grande Vallée Way)
*Route. FA yes: id 859, 75x60 tiles, about 5 x 6 screens.*
- **Joins:** NE Couriway, SW Snowbelle.
- **Size and shape:** est. 5 x 4 screens on two levels: a **very long rope bridge** over a gorge from cliff to cliff, and under it a dark swamp with shelves of grass, reached by ledges and by water.
- **Look:** rain, reeds, black water, yellow flowers.
- **Scenes:** on the bridge SHAUNA, TIERNO and TREVOR fight you one after another; SHAUNA gives **HM05 WATERFALL**. A Yache tree.
- Wild:
  - yellow Flowers: Quagsire 30% (L46-48), Sliggoo 20% (L46-47), Weepinbell 10% (L48), Drapion 10% (L48), Karrablast 10% (L47), Shelmet 10% (L47), Haunter 5% (L47), Carnivine 5% (L46-48)
  - purple Flowers: Drapion 30% (L46-48), Weepinbell 20% (L46-47), Quagsire 10% (L48), Karrablast 10% (L47), Shelmet 10% (L47), Sliggoo 10% (L48), Haunter 5% (L47), Carnivine 5% (L46-48)
  - Shallow Water: Quagsire 30% (L46-48), Stunfisk 20% (L47-48), Sliggoo 20% (L47-48), Karrablast 10% (L47), Shelmet 10% (L47), Haunter 5% (L47), Carnivine 5% (L46-48)
  - horde of five: Arbok (L25), Weepinbell (L24), Skorupi (L24), Gligar (L24)
  - surfing: Quagsire 50% (L46), Stunfisk 34% (L46-48), Sliggoo 16% (L47-48)
  - fishing - Old Rod: Poliwag 100% (L15)
  - fishing - Good Rod: Barboach 70% (L25), Poliwhirl 30% (L25)
  - fishing - Super Rod: Poliwhirl 65% (L50), Whiscash 30% (L50), Politoed 5% (L50)
- Trainers:
  - Hex Maniac Josette: Pumpkaboo 50, Pumpkaboo 50
  - Rangers Ivy & Orrick [double]: Tauros 53, Miltank 53
  - Swimmer F Coral: Stunfisk 52
  - Pokémon Ranger Clementine: Alomomola 54
  - Pokémon Ranger Ambre: Emolga 51, Grumpig 51
  - Pokémon Ranger Shinobu: Zangoose 51, Beartic 51
  - Sky Trainer Sera [sky battle]: Noctowl 52, Aerodactyl 52
  - Fairy Tale Girl Lovelyn: Mr. Mime 49, Aromatisse 49, Azumarill 49
  - Pokémon Trainer Shauna: Delcatty 49, Goodra 49, Greninja 51
  - Pokémon Trainer Shauna: Delcatty 49, Goodra 49, Chesnaught 51
  - Pokémon Trainer Shauna: Delcatty 49, Goodra 49, Delphox 51
  - Pokémon Trainer Tierno: Talonflame 48, Roserade 49, Crawdaunt 52
  - Pokémon Trainer Trevor: Raichu 49, Aerodactyl 49, Florges 51
- Items: Given: HM05 (SHAUNA). On the ground: Max Revive below HEX MANIAC JOSETTE, PP Up under the yellow flowers, HP Up in the purple ones, Rare Bone by SWIMMER CORAL. SURF: TM36 round the loop by the N gate; with STRENGTH, Toxic Plate above RANGER AMBRE. Hidden: Net Ball in a rock by the S gate's HEX MANIAC, Timer Ball and Antidote at the edges of the purple flowers (W of the bridge; near the N gate), and in the swamp (SURF) Damp Rock among leaves and Escape Rope in a grave. Tree: Yache Berry.

### Snowbelle City
*City, 8th gym. FA yes: id 863, 72x60 tiles, about 4.8 x 6 screens; 864 a house, 867 the CENTER, 866 the Gym (20x25).*
- **Joins:** E Route 19, S Route 20, W Route 21. FLY.
- **Size and shape:** est. 4 x 3 screens in a clearing under an ice cliff.
- **Look:** snow on everything, dark firs, log fences, steep roofs, breath in the air. **Photo Spot**.
- **Buildings:** *CENTER* (PP power). *Boutique* (warm coats). *House north of the CENTER*: TM08 upstairs, and the tutor of KELDEO's and MELOETTA's moves. *South-west house*: the tutor of the starters' ultimate moves. *North-west house*: a punk's BISHARP for a JIGGLYPUFF. A girl with a Gracidea.
- **Scenes:** the gym is shut: WULFRIC has gone walking in the Winding Woods. Fetch him from Pokémon Village.

**Main Area**

- Items: Given: TM08 (a girl, house N of the CENTER), Gracidea (a girl, if she may see a SHAYMIN; optional). On the ground: Full Restore down the ledge at the move tutor's. Hidden: Full Heal by the clothes shop, Icy Rock by the house N of the gym, X Sp. Atk in a tree on the cliff SW of it.
- Mart - Left Counter: the standard Mart list (see "The Mart").
- Mart - Right Counter: Heal Ball 300, Net Ball 1000, Nest Ball 1000, Dusk Ball 1000, Quick Ball 1000, Timer Ball 1000, Repeat Ball 1000.

**Gym**

- Trainers:
  - Ace Trainer Imelda: Sneasel 54, Cloyster 55
  - Ace Trainer Viktor: Delibird 54, Mamoswine 55
  - Ace Trainer Shannon: Cryogonal 52, Piloswine 53, Jynx 54
  - Ace Trainer Theo: Beartic 54, Vanilluxe 55
  - Leader Wulfric: Abomasnow 56, Cryogonal 55, Avalugg 59
- Items: Given: TM13 (WULFRIC, for winning).

**The Gym (Ice, WULFRIC).** Coloured **floors of ice that turn**. Switches in pink, blue, yellow and green each swing the bits of path of their colour round a quarter, one bridge joining as another breaks. The floors hang in three great frames. Four trainers stand on the way.
Prize: ICEBERG BADGE (every level obeys, WATERFALL outside battle), TM13 ICE BEAM.

### Route 20 (Winding Woods)
*Forest route, a maze. FA yes: id 865, 60x60 tiles, about 4 x 6 screens.*
- **Joins:** N Snowbelle, SW Pokémon Village (by one way out, the sunlit one).
- **Size and shape:** five or six small glades, est. 1 x 1 to 2 x 2 screens each, whose ways out **do not lead where they look**: walk off one side and you may come in on the same side of another. The **sunlit opening in the west** is the right one.
- **Look:** dark blue-green, thick moss, huge roots; one rock covered in moss (EEVEE becomes LEAFEON beside it).
- **Unsure:** the exact order of the glades. Make our own.
- Wild:
  - tall grass / cave floor: Noctowl 30% (L48-50), Amoonguss 25% (L49-50), Jigglypuff 20% (L48-49), Gothorita 10% (L50), Trevenant 10% (L50), Zoroark 5% (L48-50)
  - red Flowers: Gothorita 30% (L48-50), Amoonguss 25% (L49-50), Trevenant 20% (L48-49), Jigglypuff 10% (L50), Noctowl 10% (L50), Zoroark 5% (L48-50)
  - horde of five: Foongus (L25), Trevenant (L25), Sudowoodo (L25)
- Trainers:
  - Twins Nana & Nina [double]: Aromatisse 53, Slurpuff 53
  - Poké Fan Roisin: Snubbull 51, Granbull 53
  - Fairy Tale Girl Wynne: Klefki 52, Azumarill 52
  - Poké Fan Corey: Dedenne 54
  - Hex Maniac Desdemona: Trevenant 54
- Items: On the ground: TM53 near HEX MANIAC DESDEMONA, Protein in COREY's red flowers, Paralyze Heal by the berry tree, Meadow Plate in a corner two glades in, Antidote in the big tree below the TWINS, Mental Herb in a tree, X Accuracy and Balm Mushroom over the stone stairs, Tiny Mushroom near the way out. CUT: Repeat Ball in a stump by the red flowers. Tree: Kasib Berry.

### Pokémon Village
*Hidden place, optional but for one visit. FA no.*
- **Joins:** NE the Winding Woods; W over the river the Unknown Dungeon.
- **Size and shape:** est. 3 x 3 screens: a round meadow with a stream and a waterfall.
- **Look:** flowers yellow and lilac to the edge of the trees, huts patched together from rubbish, a tyre swing, green bins. No people live here: only **POKéMON who ran from cruel trainers**.
- **People:** WULFRIC, who looks after the peace. He will talk, then go back to open his gym. FURFROU and FLETCHLING who give small presents.
- **Shaking bins:** GARBODOR; **BANETTE on Thursdays**. About half the time a bin holds a thing instead (section 13, Shaking bins).

**Main Area**

- Wild:
  - yellow Flowers: Gothorita 30% (L48-50), Ditto 20% (L48-49), Amoonguss 20% (L49-50), Jigglypuff 10% (L50), Noctowl 10% (L50), Zoroark 10% (L48-50)
  - purple Flowers: Noctowl 30% (L48-50), Jigglypuff 20% (L48-49), Amoonguss 20% (L49-50), Ditto 10% (L50), Zoroark 10% (L48-50), Gothorita 10% (L50)
  - ambush (shaking bush, shadow or falling from the roof): Banette, Garbodor
  - horde of five: Poliwag (L25), Lombre (L25), Foongus (L25)
  - surfing: Lombre 66% (L48-50), Poliwhirl 34% (L48-50)
  - fishing - Old Rod: Poliwag 100% (L15)
  - fishing - Good Rod: Poliwhirl 30% (L25); **X only** Basculin (blue stripe) 70% (L25); **Y only** Basculin (red stripe) 70% (L25)
  - fishing - Super Rod: Poliwhirl 70% (L35); **X only** Basculin (red stripe) 30% (L35); **Y only** Basculin (blue stripe) 30% (L35)
- Items: Given: Chople Berry (the FURFROU), Pretty Wing (the FLETCHLING). On the ground: Full Restore by the bin at the top left, Max Ether at the bottom right. CUT and SURF: Pixie Plate over the river in the W; with WATERFALL, TM29 at the far left. Hidden: Honey in the empty hut, Pretty Wing in the tyre.

### Unknown Dungeon
*Cave, legendary. FA no.*
- **Joins:** E Pokémon Village, over the river; a trainer lets only Kalos's CHAMPION by.
- **Size and shape:** est. 1 x 2 screens. A plain cave, water at its foot. **MEWTWO** stands near the entrance, level 70.
- Wild:
  - standing on the map: Mewtwo (L70)
- Items: Once MEWTWO is caught: Mewtwonite X or Mewtwonite Y. In a rock on the left: Oval Stone.

### Route 21 (Dernière Way)
*Route. FA yes: id 860, 46x60 tiles, about 3.1 x 6 screens.*
- **Joins:** E Snowbelle, W Victory Road's gate house.
- **Size and shape:** est. 4 x 3 screens. The road itself is short; ponds in the north and a **STRENGTH maze of boulders** in the south-west make it big.
- **Look:** orange and red flowers, bare earth, stone steps.
- **Buildings:** the DRACO METEOR tutor's house in the north-east. A Figy tree.
- Wild:
  - red Flowers: Ursaring 40% (L50-52), Spinda 20% (L50-52), Altaria 20% (L50-51), Scyther 10% (L50-52), Floatzel 10% (L52)
  - purple Flowers: Floatzel 40% (L50-52), Spinda 20% (L50-52), Altaria 20% (L50-51), Scyther 10% (L50-52), Ursaring 10% (L52)
  - horde of five: Scyther (L27), Spinda (L26), Swablu (L26)
  - surfing: Lombre 66% (L50-52), Floatzel 34% (L50-52)
  - fishing - Old Rod: Poliwag 100% (L15)
  - fishing - Good Rod: Poliwhirl 35% (L40), Dratini 5% (L40); **X only** Basculin (blue stripe) 60% (L40); **Y only** Basculin (red stripe) 60% (L40)
  - fishing - Super Rod: Poliwhirl 60% (L50-55), Dragonair 5% (L50-55); **X only** Basculin (red stripe) 35% (L50-55); **Y only** Basculin (blue stripe) 35% (L50-55)
- Trainers:
  - Ace Trainer Mireille: Sableye 55, Crustle 56
  - Ace Duo Elina & Sean [double]: Wailord 57, Vileplume 57
  - Veteran Louis: Hippowdon 55, Aurorus 57
  - Ace Trainer Evan: Chandelure 58
  - Veteran Trisha: Tyrantrum 59
- Items: On the ground: TM22. SURF, by the E gate: Insect Plate. STRENGTH and CUT, below the W gate near an ACE TRAINER: Elixir, PP Up. STRENGTH and SURF, over the pond W of the move tutor's: Repeat Ball, and with CUT the Figy Berry tree. Hidden: Guard Spec. in the red flowers by the E gate, Pearl String in the purple ones by the tutor's (STRENGTH).

### Victory Road
*Cave and ruins. FA no.*
- **Joins:** E Route 21, W Route 22, N the League. The W door of the gate house lets nobody in without eight badges.
- **Size and shape:** a gate house, four caves and three open ledges on a mountain, est. 15 to 18 screens in all, climbing north. STRENGTH, SURF, WATERFALL and ROCK SMASH are all needed.
- **Look:** a **black hall** with a glowing banner for each badge; brown caves; outside, mossy ruined castle walls over misty drops; torches and still water in the last cave.
- **The walk:**
  1. *Gate*: ROBBIE in the west part; the north door asks for the badges one by one; stairs up.
  2. *Room 1*: ALANZA in the north, water to the west, stairs north; BENCE, MARKUS, VERONIQUE; out by the west.
  3. *Outside West*: a bridge from north to south, FARID on it.
  4. *Room 2*: SIGRID; stepping stones and ramps; ANDER in the north; a rock to smash; a narrow strip in the south that goes out and in again to TM03; WILLIAM; push the boulder west into its hole; ARMAN and HUGO together; a Rare Candy by the west ledge; the north bridge, stairs, the east door.
  5. *Outside East*: broken stone platforms; CORINNE, RAZIAH; cracked walls; a RANGER who heals; boulders that open short cuts back; your **rival's last fight before the League**.
  6. *Room 3*: ramps and ledges that go one way only: PETRA, INGA, RALF, GERARD.
  7. *Far East ledge*: VINCENT, a bridge, MICHELE; up the waterfall to CORWIN and TM02.
  8. *Room 4*: SURF north between torches: TIMEO, CATRINA, GILLES; out to the League.

**Gate**

- Trainers:
  - Ace Trainer Robbie: Carbink 56, Raichu 56, Kingdra 57

**Room 1**

- Wild:
  - tall grass / cave floor: Gurdurr 30% (L57-59), Graveler 20% (L57-58), Druddigon 20% (L58-59), Lickitung 15% (L58-59), Haunter 10% (L58), Zweilous 5% (L59)
  - ambush (shaking bush, shadow or falling from the roof): from the roof Graveler 50%, Ariados 35%, Noibat 15%; under the open sky Fearow 75%, Skarmory 20%, Hydreigon 5%
  - Rock Smash: Graveler 95% (L57-59), Shuckle 5% (L57-59)
  - horde of five: Geodude 60% (L29), Floatzel 35%, Lickitung 5% (L30)
  - surfing: Poliwhirl 66% (L57-59), Floatzel 34% (L57-59)
  - fishing - Old Rod: Poliwag 100% (L15)
  - fishing - Good Rod: Poliwhirl 30% (L25); **X only** Basculin (blue stripe) 70% (L25); **Y only** Basculin (red stripe) 70% (L25)
  - fishing - Super Rod: Poliwhirl 65% (L35-55); **X only** Basculin (red stripe) 35% (L35-55); **Y only** Basculin (blue stripe) 35% (L35-55)
- Trainers:
  - Ace Trainer Alanza: Weavile 60
  - Ace Trainer Bence: Steelix 56, Electrode 56, Kangaskhan 57
  - Black Belt Markus: Machamp 60
  - Battle Girl Veronique: Hawlucha 57, Mienshao 58
- Items: On the ground: Dusk Ball in the BATTLE GIRL's corner, bottom left. Hidden: X Attack in a rock past the first water.

**Outside West**

- Wild:
  - ambush (shaking bush, shadow or falling from the roof): Fearow, Skarmory, Hydreigon
- Trainers:
  - Backpacker Farid: Haxorus 58
- Items: STRENGTH, a small cliff reached out of Room 2: Rare Candy. Hidden: Hyper Potion in a rock at the bridge's N end, Full Heal in a bush by the N door.

**Room 2**

- Wild:
  - tall grass / cave floor: Gurdurr 30% (L57-59), Graveler 20% (L57-58), Druddigon 20% (L58-59), Lickitung 15% (L58-59), Haunter 10% (L58), Zweilous 5% (L59)
  - ambush (shaking bush, shadow or falling from the roof): from the roof Graveler 50%, Ariados 35%, Noibat 15%; under the open sky Fearow 75%, Skarmory 20%, Hydreigon 5%
  - Rock Smash: Graveler 95% (L57-59), Shuckle 5% (L57-59)
  - horde of five: Geodude 60% (L29), Graveler 35% (L29), Lickitung 5% (L30)
- Trainers:
  - Battle Girl Sigrid: Medicham 60
  - Psychic William: Espeon 58
  - Black Belt Ander: Pangoro 57, Heracross 58
  - Brains & Brawn Arman & Hugo [double]: Medicham 58, Gallade 60
- Items: On the ground: Carbos above BLACK BELT ANDER, TM03 in a closed chamber that a hidden way from the S of 2F reaches by stepping outside. Hidden: Ultra Ball in a rock in the pit of stepping stones, Smooth Rock in the cliff above the BLACK BELT.

**Outside East**

- Wild: as in Outside West.
- Trainers:
  - Fairy Tale Girl Corinne: Azumarill 56, Florges 56
  - Hex Maniac Raziah: Gourgeist 58
  - Pokémon Trainer Calem or Serena: Meowstic 57, Altaria 57, Vaporeon 57, Absol 59, Chesnaught 61
  - Pokémon Trainer Calem or Serena: Meowstic 57, Altaria 57, Jolteon 57, Absol 59, Delphox 61
  - Pokémon Trainer Calem or Serena: Meowstic 57, Altaria 57, Flareon 57, Absol 59, Greninja 61
- Items: Given: Max Revive (your rival). On the ground: Quick Ball by the RANGER who heals, Max Elixir at the E door, PP Up at a pillar by the W door, Pretty Wing in a rock on the cliff reached from Room 3. ROCK SMASH: Garchompite by the NW tower, Zinc behind the wall. STRENGTH: Revive, hidden in a rock by the short cut.

**Room 3**

- Wild:
  - tall grass / cave floor: Gurdurr 30% (L57-59), Graveler 20% (L57-58), Druddigon 20% (L58-59), Lickitung 15% (L58-59), Haunter 10% (L58), Zweilous 5% (L59)
  - ambush (shaking bush, shadow or falling from the roof): Graveler, Noibat, Ariados
  - horde of five: Geodude (L29), Graveler (L29), Lickitung (L30)
- Trainers:
  - Pokémon Ranger Petra: Slowbro 57, Altaria 57
  - Veteran Inga: Talonflame 61
  - Pokémon Ranger Ralf: Crobat 59
  - Veteran Gerard: Banette 57, Leafeon 59
- Items: In the ledge puzzle: Dragon Fang at its right edge and, hidden mid-floor, Escape Rope. Full Restore near the RANGER who circles a pit by the E door. Hidden: Max Repel in a rock below the ACE TRAINER, top right.

**Outside Far East**

- Wild:
  - ambush (shaking bush, shadow or falling from the roof): Fearow, Skarmory, Hydreigon
  - surfing: Lombre 66% (L57-59), Floatzel 34% (L57-59)
  - fishing - Old Rod: Poliwag 100% (L15)
  - fishing - Good Rod: Poliwhirl 30% (L25); **X only** Basculin (blue stripe) 70% (L25); **Y only** Basculin (red stripe) 70% (L25)
  - fishing - Super Rod: Poliwhirl 60% (L35-55), Poliwrath 5% (L35); **X only** Basculin (red stripe) 35% (L35-55); **Y only** Basculin (blue stripe) 35% (L35-55)
- Trainers:
  - Artist Vincent: Smeargle 58
  - Ace Trainer Michele: Magcargo 57, Scizor 58
  - Hiker Corwin: Torkoal 56, Golem 56
- Items: SURF and WATERFALL: TM02, and Max Ether among the trees above the falls, NE of the door. Hidden: X Defense in a rock near the ARTIST.

**Room 4**

- Wild:
  - tall grass / cave floor: Gurdurr 30% (L57-59), Graveler 20% (L57-58), Druddigon 20% (L58-59), Lickitung 15% (L58-59), Haunter 10% (L58), Zweilous 5% (L59)
  - ambush (shaking bush, shadow or falling from the roof): Graveler, Ariados, Noibat
  - horde of five: Floatzel, Geodude (L29), Lickitung (L30)
  - surfing: Poliwhirl 66% (L57-59), Floatzel 34% (L57-59)
  - fishing - Old Rod: Poliwag 100% (L15)
  - fishing - Good Rod: Poliwhirl 30% (L25); **X only** Basculin (blue stripe) 70% (L25); **Y only** Basculin (red stripe) 70% (L25)
  - fishing - Super Rod: Poliwhirl 60% (L55), Poliwrath 5% (L60); **X only** Basculin (red stripe) 35% (L55); **Y only** Basculin (blue stripe) 35% (L55)
- Trainers:
  - Veteran Timeo: Trevenant 57, Gigalith 59
  - Veteran Catrina: Glaceon 57, Snorlax 59
  - Veteran Gilles: Skarmory 55, Alakazam 57, Umbreon 55
- Items: Hidden: Star Piece just below the N door.

### Pokémon League
*Building. FA no (its 869, 40x20, is the cartoon's stadium in Lumiose).*
- **Joins:** S Victory Road. FLY, once reached.
- **Size and shape:** a CENTER at the bottom of a wide lawn; then a **castle like a cathedral** with two towers. Inside, a round hall (est. 2 x 2 screens) with a door at each corner and one in the north.
- **Look:** red spires, blue domes, pale stone; a grey marble hall with a pit of light. **Photo Spot** in front.
- **The rooms, in any order:** *Blazing Chamber*, NE: MALVA, on a floor ringed with fire. *Flood Chamber*, SE: SIEBOLD, a cook, water pouring down the walls. *Ironworks Chamber*, NW: WIKSTROM, a knight in armour, great swords in the floor. *Dragonmark Chamber*, SW: DRASNA, a kindly old lady, dragons on the walls. When the four seals are lit, the north door: the *Radiant Chamber*, flower-like and white, and the CHAMPION.

**League**

- Trainers:
  - Elite Four Malva: Pyroar 63, Torkoal 63, Chandelure 63, Talonflame 65
  - Elite Four Wikstrom: Klefki 63, Probopass 63, Scizor 63, Aegislash 65
  - Elite Four Drasna: Dragalge 63, Altaria 63, Druddigon 63, Noivern 65
  - Elite Four Siebold: Clawitzer 63, Starmie 63, Gyarados 63, Barbaracle 65
  - Champion Diantha: Hawlucha 64, Tyrantrum 65, Aurorus 65, Gourgeist 65, Goodra 66, Gardevoir 68 {holds: Gardevoirite}

### Kiloude City
*City, after the League. FA no (its Safari Zone 883, 51x34, is not the Friend Safari).*
- **Joins:** by train only, from Lumiose Station with the TMV Pass. FLY once visited.
- **Size and shape:** est. 4 x 3 screens.
- **Look:** warm: cream crazy paving, orange roofs, palm trees, long shade.
- **Buildings:** *Station* in the south (west in one source: unsure) (a quiz for a Max Revive, a man with the Vs. Recorder). *CENTER* (a judge who reads a POKéMON's gifts). *Battle Maison*, west (see below). *Friend Safari*, north-east: an orange-roofed hut. Four houses. About 43 people.
- **Scenes:** your rival in the north end: win once at the Maison first, then a daily fight at the edge of town. Beat them and you both get ABSOL's Mega Stone; SYCAMORE then has you hold the Mega Ring to Anistar's sundial, and from then on Mega Stones shine across the land between 8 and 9 in the evening.
- **Also:** a woman in the north who rewards a colourful outfit (a PANCHAM hat, a sundae dress).

**Main Area**

- Trainers:
  - Pokémon Trainer Calem or Serena: Meowstic 66, Clefable 68, Vaporeon 68, Absol 68, Altaria 68, Chesnaught 70 {holds: Absolite}
  - Pokémon Trainer Calem or Serena: Meowstic 66, Clefable 68, Jolteon 68, Absol 68, Altaria 68, Delphox 70 {holds: Absolite}
  - Pokémon Trainer Calem or Serena: Meowstic 66, Clefable 68, Flareon 68, Absol 68, Altaria 68, Greninja 70 {holds: Absolite}
  - Ace Trainer Anton: Weezing 65, Bronzong 65, Eelektross 66
- Items: Given: Vs. Recorder (a man as you come in), Absolite (your rival), TM58 (a girl, house NW of the CENTER), TM91 (a PRESCHOOLER, SE house), Max Revive (a quiz in the station), Revive (a HEX MANIAC W of the CENTER, for PETAL BLIZZARD), DNA Splicers (a PUNK GIRL, NW house, if she may see a KYUREM; optional). On the ground: Nugget E of the Maison. Hidden: PP Up in a bush below the Safari's hut, Max Revive near where your rival stands in the N.
- Mart - Left Counter: the standard Mart list (see "The Mart").
- Mart - Right Counter: TM50 80000, TM93 50000, TM68 90000, TM33 30000, TM16 30000.

**Battle Maison.** A theatre in purple and gold, run by four sisters: NITA (singles), EVELYN (doubles), DANA (triples), MORGAN (rotation); a fifth counter for pairs of friends. Three different POKéMON, level 50, different items, no legendaries of the top rank. You fight on until you stop or lose; each win pays at least one Battle Point. The sister comes at win 20 in the normal run and at 50 in the super run (confirmed); winning the 20 opens the super run of that kind. Battle Points for each win: normal 1 up to the 10th, 2 up to the 19th, 20 for the 20th; super 2, 3, 4, 5, 6 for each ten in turn, 50 for the 50th, then 7. First list below normal, second super.
- Trainers:
  - Battle Chatelaine Nita: Wigglytuff 50, Purugly 50, Grumpig 50
  - Battle Chatelaine Evelyn [double]: Primeape 50, Persian 50, Pachirisu 50, Lumineon 50
  - Battle Chatelaine Dana [triple battle]: Dragalge 50, Whimsicott 50, Magcargo 50, Magneton 50, Piloswine 50, Girafarig 50
  - Battle Chatelaine Morgan [rotation battle]: Sawsbuck 50, Mantine 50, Klefki 50, Swalot 50
  - Battle Chatelaine Nita: Landorus 50, Tornadus 50, Thundurus 50
  - Battle Chatelaine Evelyn [double]: Suicune 50, Entei 50, Raikou 50, Latios 50
  - Battle Chatelaine Dana [triple battle]: Articuno 50, Zapdos 50, Moltres 50, Regirock 50, Regice 50, Registeel 50
  - Battle Chatelaine Morgan [rotation battle]: Cobalion 50, Terrakion 50, Virizion 50, Latias 50
- Left Prize Corner: Protein 2BP, Iron 2BP, Calcium 2BP, Zinc 2BP, Carbos 2BP, HP Up 2BP, Power Bracer 16BP, Power Belt 16BP, Power Lens 16BP, Power Band 16BP, Power Anklet 16BP, Power Weight 16BP, Toxic Orb 16BP, Flame Orb 16BP, White Herb 32BP, Power Herb 32BP, Absorb Bulb 32BP, Cell Battery 32BP, Red Card 32BP, Eject Button 32BP, Weakness Policy 32BP, Ring Target 32BP, Protector 32BP, Whipped Dream 32BP, Sachet 32BP, Electirizer 32BP, Magmarizer 32BP, Dubious Disc 32BP, Up-Grade 32BP, Reaper Cloth 32BP, Wise Glasses 48BP, Choice Specs 48BP, Scope Lens 48BP, Zoom Lens 48BP, Wide Lens 48BP, Muscle Band 48BP, Focus Band 48BP, Choice Band 48BP, Choice Scarf 48BP, Assault Vest 48BP, Focus Sash 48BP, Razor Claw 48BP, Razor Fang 48BP, Bright Powder 48BP, Life Orb 48BP, Iron Ball 48BP, Air Balloon 48BP, Binding Band 48BP, Safety Goggles 48BP, Rare Candy 48BP, Ability Capsule 200BP.
- Right Prize Corner: TM48 16BP, TM59 16BP, TM87 24BP, TM60 24BP, TM05 24BP, TM23 32BP, TM34 32BP, TM51 32BP, TM64 48BP, TM67 48BP, TM72 48BP, TM85 48BP.

**Friend Safari.** Small round meadows of one type each, one for every friend: three kinds of POKéMON live there at level 30, the third only when that friend is a CHAMPION, often with their rare ability. Your own balls, no step limit. For one player alone, the friends can be the story's people. All the possible ones:

| Type | First place | Second place | Third place (the friend is a CHAMPION) |
|---|---|---|---|
| Normal | Aipom, Dunsparce, Teddiursa, Lillipup | Loudred, Kecleon, Audino, Minccino | Chansey, Ditto, Eevee, Smeargle |
| Bug | Butterfree, Paras, Ledyba, Combee | Beautifly, Masquerain, Volbeat, Illumise | Venomoth, Pinsir, Heracross, Vivillon |
| Dark | Mightyena, Nuzleaf, Pawniard, Vullaby | Sneasel, Cacturne, Crawdaunt, Sandile | Sableye, Absol, Liepard, Inkay |
| Dragon | Gabite, Fraxure | Dragonair, Shelgon, Noibat | Druddigon, Sliggoo |
| Electric | Electrode, Pachirisu, Emolga, Dedenne | Pikachu, Electabuzz, Stunfisk, Helioptile | Manectric, Luxio, Zebstrika, Galvantula |
| Fairy | Togepi, Snubbull, Kirlia, Dedenne | Jigglypuff, Mawile, Spritzee, Swirlix | Clefairy, Floette |
| Fighting | Mankey, Machoke, Meditite, Mienfoo | Throh, Sawk, Pancham | Tyrogue, Breloom, Hariyama, Riolu |
| Fire | Growlithe, Ponyta, Magmar, Pansear | Charmeleon, Slugma, Larvesta, Pyroar | Ninetales, Braixen, Fletchinder |
| Flying | Pidgey, Spearow, Farfetch'd, Doduo | Hoothoot, Tranquill, Woobat, Swanna | Tropius, Rufflet, Fletchinder, Hawlucha |
| Ghost | Shuppet, Lampent | Phantump, Pumpkaboo | Dusclops, Drifblim, Spiritomb, Golurk |
| Grass | Oddish, Tangela, Sunkern, Pansage | Ivysaur, Swadloon, Petilil, Sawsbuck | Maractus, Quilladin, Gogoat |
| Ground | Sandshrew, Wooper, Phanpy, Trapinch | Dugtrio, Marowak, Nincada, Camerupt | Gastrodon, Palpitoad, Diggersby |
| Ice | Delibird, Snorunt, Spheal, Snover | Sneasel, Beartic, Bergmite | Dewgong, Cloyster, Lapras, Piloswine |
| Poison | Kakuna, Gloom, Cascoon, Seviper | Venomoth, Ariados, Swalot, Garbodor | Muk, Drapion, Toxicroak, Whirlipede |
| Psychic | Abra, Drowzee, Grumpig, Munna | Wobbuffet, Sigilyph, Espurr | Xatu, Girafarig, Gothorita, Duosion |
| Rock | Nosepass, Boldore, Dwebble | Onix, Magcargo, Corsola, Pupitar | Rhydon, Shuckle, Barbaracle |
| Steel | Magneton, Mawile, Ferroseed | Forretress, Skarmory, Metang, Klang | Bronzong, Excadrill, Klefki |
| Water | Krabby, Octillery, Bibarel, Panpour | Wartortle, Gyarados, Quagsire, Floatzel | Poliwhirl, Azumarill, Frogadier |

## 4c. Places inside places
Checked against three other lists of Kalos's places. The notes named all of these already, but each deserves a map of its own. Who stands in them, what they give and what they sell is told in full in the place they belong to. All sizes but Fire Ash's are estimates.

### Prism Tower
*Tower, 5th gym. FA yes: id 878, 32x20 tiles; the Gym inside it 833 and 877 (50x55).*
- **Joins:** CENTRICO PLAZA, the hub of Lumiose, at its foot; a lift inside.
- **Size and shape:** the foot est. 1 x 1 screen on a round plaza; inside, a small floor for each question, one above the other, and CLEMONT's on top.
- **Look:** a tall lattice tower, dark during the power cut, lit after it.
- **What is there:** BONNIE at the door; the quiz floors (see Lumiose City). Shut until the lights come on in the scene that follows the Power Plant.

### Lumiose Station
*Station. FA no.*
- **Joins:** NORTH BOULEVARD, Lumiose; train to Kiloude City with the TMV Pass (after the League).
- **Size and shape:** est. 2 x 2 screens: a hall, gates, a platform.
- **Look:** light brown brick, an arched door.
- **What is there:** after the League the National Pokédex and the TMV Pass, SINA and DEXIO; the LUMIOSE GANG in LOOKER's third case.

### Lumiose Museum
*Building. FA no.*
- **Joins:** NORTH BOULEVARD, Lumiose.
- **Size and shape:** three floors, est. 2 x 1 screens each.
- **Look:** white, with columns; pictures on every wall.
- **What is there:** an audio guide at the desk; TM82 on 2F; ESSENTIA's paint on the wall in LOOKER's story. Which picture hangs where was not looked into: ours to choose.

### Hotel Richissime
*Building, daily work. FA no.*
- **Joins:** NORTH BOULEVARD, Lumiose.
- **Size and shape:** a lobby est. 2 x 1 screens and guest floors (corridor and rooms, est. 2 x 1 each), by lift.
- **Look:** tall and black outside, a SKIDDO asleep by the door; the inside is ours to draw.
- **What is there:** one paid job a day (rooms, lost things, the front desk); TM49 on 5F; Mr. BONDING; MALVA on 5F and the foreign lady in LOOKER's story. Which guests stay on which day is unsure.

### The Day Care
*House, Route 7. FA yes: id 811, 20x15 tiles.*
- **Joins:** the middle of Route 7, just west of SNORLAX's bridge.
- **Size and shape:** one room, and a fenced yard beside it, est. 1 x 1 screen.
- **What is there:** two POKéMON may be left here; now and then an egg.

### The berry field
*Farm, Route 7. FA no.*
- **Joins:** N Route 7.
- **Size and shape:** est. 2 x 2 screens: six rows of six soft plots, a farmhouse, two compost bins.
- **What is there:** see Route 7 and section 13 (mulch, weeds, bugs). A Miracle Seed lies in the bottom left corner.

### Baa de Mer Ranch
*Ranch, Route 12. FA no.*
- **Joins:** Route 12, inside the route's fences.
- **Size and shape:** est. 2 x 2 screens of pasture with low rails and one farmhouse.
- **Look:** green grass, wooden fences, SKIDDO grazing.
- **What is there:** SKIDDO to ride inside the fences; they jump the low rails. A girl with TM45 ATTRACT in the house.

### Ambrette Aquarium
*Building. FA no.*
- **Joins:** the upper level of Ambrette (front door); the beach of Route 8 (back door, on the lower floor; the keeper unlocks it after Glittering Cave [ours]).
- **Size and shape:** two floors, est. 2 x 1 screens each.
- **Look:** white walls and a blue roof; inside, tanks and a big golden MAGIKARP.
- **What is there:** the man with the Old Rod downstairs.

### Fossil Lab
*Building. FA no.*
- **Joins:** the lower level of Ambrette.
- **Size and shape:** one hall, est. 2 x 1 screens.
- **Look:** machines, stones, and the meteorites that change DEOXYS's form.
- **What is there:** fossils brought to life at level 20; Aerodactylite; the drives for GENESECT.

### Coumarine's monorail: Seaside Station and Hillcrest Station
*Two small stations. FA no.*
- **Joins:** Seaside in the coast half, Hillcrest in the cliff half; each leads only to the other. There is no other way between the halves.
- **Size and shape:** one room and a short platform each, est. 1 x 1 screen; a single rail on tall legs between them.
- **What is there:** SYCAMORE and DIANTHA at Seaside in the story; a Metronome at Hillcrest.

### Anistar sundial
*Landmark. FA yes: id 852, 40x40 tiles, about 2.7 x 4 screens.*
- **Joins:** Anistar City, from the headland (east in one source, west in the other: unsure).
- **Size and shape:** est. 1 x 2 screens; a platform over the sea.
- **Look:** a great pink crystal that turns in the light. **Photo Spot**.
- **What is there:** after the League SYCAMORE has you hold up the Mega Ring here, and from then on Mega Stones show between 8 and 9 in the evening. A hidden Sun Stone lies just east of it.

### Couriway Station
*Station. FA no.*
- **Joins:** Couriway Town, up the stairs in the east.
- **Size and shape:** one hall and a single platform, est. 2 x 1 screens.
- **Look:** grand and nearly empty.
- **What is there:** TM89 from a lady, a Rare Candy, a hidden Poké Ball.

### Battle Maison
*Battle hall, after the League. FA no.*
- **Joins:** the west side of Kiloude City.
- **Size and shape:** a lobby est. 2 x 2 screens with five counters for fights and the prize counters, and one battle stage, est. 1 x 1.
- **Look:** a theatre in purple and gold.
- **What is there:** rules, sisters, points and prizes under "Kiloude City" in section 4b.

### Friend Safari
*Grounds, after the League. FA no (883, "Safari Zone Kalos", 51x34, is the cartoon's own and could lend its ground).*
- **Joins:** Kiloude City, by the orange-roofed hut in the north-east.
- **Size and shape:** one small round meadow for each type, est. 1 x 1 screen.
- **What is there:** the list of species under "Kiloude City" in section 4b.

### Small places that change a POKéMON
The ice rock in Frost Cavern (EEVEE to GLACEON), the mossy rock on Route 20 (EEVEE to LEAFEON), the magnetic field of Route 13 (MAGNETON, NOSEPASS).

### Not in the games
The cartoon and the films have places the games do not: Brackish, Jacore, Joule, Avignon, Fleurrh, Glorie, Dahara, Orsay, Odyssey Village, the Kalos Canyon, a village of ninjas, Pomace Mountain, the mirror world and the summer camp. They are left out on purpose.

## 5. The story, scene by scene
In the source you and your mother have just moved to Kalos and you are one of five children the professor has picked. **For our player**, who arrives a CHAMPION from elsewhere: Professor SYCAMORE has asked for one trainer who has seen the world to travel with four young ones who have not. You lodge with GRACE in Vaniville and are the fifth name on his list. The five are friends and equals; nobody teaches you to catch a POKéMON, they ask how **you** do it.

**Scene 0, the landing.** The S.S. ANNE has put in on the coast and her captain has walked you up to the gate of Vaniville. He tells you he will be there whenever you want to go home, and points out GRACE's door. (Ours.)

### Part one: five friends (to the BUG BADGE)
1. **Vaniville, morning.** A FLETCHLING pecks you awake in GRACE's guest room; you dress before the mirror. Outside, your neighbour (your rival) and cheerful SHAUNA call for you: the professor of a far city has something for each of you.
2. **Aquacorde, the café table.** SHAUNA, big TIERNO who loves to dance, and small shy TREVOR wait with a box of three balls. You choose first, they choose after, TIERNO thinks up a nickname for you and TREVOR brings the Pokédex.
3. **SHAUNA's first fight**, beside the river, with the starter weak to yours. You take the professor's letter to GRACE; she hands you the Town Map and the Holo Caster and sees you off.
4. **Route 2.** Your rival wants to see a CHAMPION catch something, and hands out balls (in the source he teaches you); then all five wander through Santalune Forest, SHAUNA at your side and healing your team.
5. **Santalune.** ROLLER SKATER RINKA, on the steps, gives the **Roller Skates** if you beat her. ALEXA, a reporter, sends you to the gym, where her younger sister VIOLA photographs everything that moves.
6. **VIOLA.** BUG BADGE. ALEXA, at the door, gives the **Exp. Share** and speaks of the capital.

### Part two: the capital, the castle, the coast (to the RUMBLE BADGE)
7. **Route 4.** SINA and DEXIO, two smart helpers of the professor, look you over and lead you to the city.
8. **The lab.** Professor SYCAMORE tests you with the three KANTO starters, then gives you one, with its Mega Stone. He asks you to find the secret of Mega Evolution. Below, a tall man with a mane of red hair, **LYSANDRE**, is glad to meet people chosen for something.
9. **Café Soleil.** Your rival asks you to talk and is measuring himself (or herself) against you. LYSANDRE sits there with DIANTHA the film star, and would have her stay young and beautiful for ever; she likes growing old well enough. When he has gone she says she is a trainer too.
10. **Route 5 to Camphrier.** TIERNO's dancing fight. A great SNORLAX sleeps on the bridge of Route 7; the **Poké Flute** that would wake it is no longer in Shabboneau Castle but has been taken to Parfum Palace.
11. **Parfum Palace.** The owner's FURFROU has slipped into the garden. You and SHAUNA drive it into a corner; he is so happy that he lets off **fireworks** and gives up the flute. You two watch from the balcony: no fight, nothing to win, and worth taking time over.
12. **Route 7.** The flute, SNORLAX, and a double fight, you and your rival against TIERNO and TREVOR.
13. **Ambrette and Glittering Cave.** The fossil men miss a colleague. Down the cave, men and women in red suits dig fossils for money: **TEAM FLARE**, who mean to be the only ones left happy. You and your rival beat them; you get a fossil.
14. **Cyllage.** GRANT rides past, gives STRENGTH and waits on top of his wall. CLIFF BADGE.
15. **Route 10 and Geosenge.** Grunts among the standing stones, looking for something 3,000 years old. In Geosenge one of them vanishes at a dead end.
16. **KORRINA** skates up, sure that her LUCARIO and you share something, and fights you.
17. **Reflection Cave**, with TIERNO, to Shalour.
18. **The tower, first time.** GURKINN tells five children about the bond that lets a POKéMON change in battle, and that he has one ring to give. Your rival wants it as much as you: a fight, and you win.
19. **KORRINA's gym**, RUMBLE BADGE; then the top of the tower, the **Mega Ring**, and LUCARIO against LUCARIO above the sea.

### Part three: the lights go out (to the VOLTAGE BADGE)
20. Your rival brings **SURF**, plainly hurt at having lost, and polite about it.
21. **Coumarine.** SYCAMORE and DIANTHA at the monorail; **FLY**; your rival once more; RAMOS and his PLANT BADGE. LYSANDRE calls to praise you.
22. **Route 13 and the Power Plant.** The capital has been dark since you came. TEAM FLARE is stealing its power. ALIANA, one of their scientists, loses to you; two "heroes of justice" in masks help.
23. **AZ**, a ragged giant with a key round his neck, passes on the road looking for his flower POKéMON.
24. **The lights of PRISM TOWER** come on before the crowd. CLEMONT's little sister BONNIE lets you in; CLEMONT, VOLTAGE BADGE.
25. **LYSANDRE's red café.** He tells you of a king of long ago whose brother was his forefather, gives you a King's Rock, and says the world would be lovelier with fewer people in it.

### Part four: what TEAM FLARE wants (to the PSYCHIC BADGE)
26. **Route 14.** Your rival, then the ghost story in the Scary House.
27. **Laverre.** VALERIE, FAIRY BADGE. News that something is wrong at the **Poké Ball Factory**. In, with your rival; CELOSIA and BRYONY; the Master Ball.
28. **LYSANDRE to everyone**, on Route 15's bridge: a few words, and still of Mega Evolution (its exact content unsure).
29. **Dendemille.** SYCAMORE looks for the old tales of the tree (X) or the cocoon (Y). MAMOSWINE has bolted.
30. **Frost Cavern.** MABLE and the poor ABOMASNOW. Freed.
31. **Anistar.** Your rival has grown. An old man tells what the legendary does: XERNEAS gave its life to all when it died, YVELTAL took all life with it. OLYMPIA reads that a choice is coming. PSYCHIC BADGE.

### Part five: the weapon
32. **The broadcast.** LYSANDRE, as head of TEAM FLARE, tells all Kalos that he will fire the **ultimate weapon** and only his own people will live.
33. **LYSANDRE LABS**, under the café: two trainers in the café, a hidden way at its back, then sliding arrows and warps. LYSANDRE welcomes you with a fight; then grunts, ALIANA, the masked pair with Revives, CELOSIA and BRYONY one after the other, a library about the king, and MABLE, who has the lift key.
34. **AZ in his cell.** Three thousand years ago he was a king. His flower POKéMON, a FLOETTE, died in a war; he built a machine that brought her back, and then, in his rage, fired it and ended the war and everyone in it. She saw what had been paid for her life, and left him. He has not been able to die since.
35. **The bottom floor: XEROSIC and two buttons**, red and blue. Blue is meant to stop it; whichever you press, the weapon wakes. In **Geosenge** a flower of crystal breaks up through the street.
36. **The base under the stones.** LYSANDRE; your rival, and three doubles side by side; SHAUNA at the locked door; the ADMINS; the tied legendary.
37. **It wakes.** The cables fall, it looks at you, you fight and **catch** it (it comes back until you do). Now the weapon has nothing to draw on but what is stored.
38. **LYSANDRE's last fight**, his GYARADOS mega evolved through a machine on his arm. Beaten, he fires all the same: the beam goes up, bends, and comes down on the base. Your friends pull you out. Whether he lives is never told.

### Part six: the last badge and the League
39. **Route 18, Couriway.** The workmen are gone. SYCAMORE says he is ashamed not to have stopped his friend, thanks you, and asks for a fight on the bridge.
40. **Route 19's bridge.** SHAUNA, TIERNO, TREVOR; WATERFALL.
41. **Snowbelle.** No leader. Through the Winding Woods to **Pokémon Village**, where WULFRIC sits among POKéMON that no longer trust people. Then his gym, ICEBERG BADGE.
42. **Victory Road.** Eight doors of light. Your rival, near the top, no longer angry.
43. **The League.** MALVA, SIEBOLD, WIKSTROM, DRASNA in any order. The CHAMPION is **DIANTHA**. Hall of Fame.
44. **The parade.** All Lumiose cheers; the professor hands medals to the five friends. **AZ** steps out of the crowd and asks to fight, to learn what a trainer is (TORKOAL, SIGILYPH, GOLURK, all 60). Beaten, he thanks you; and from the sky, after 3,000 years, his FLOETTE comes down to him.

### After
45. You wake at GRACE's. SHAUNA trades her starter. **Lumiose Station**: the National Pokédex, the TMV Pass, the train to Kiloude.
46. **Kiloude**, your rival, ABSOL's stone; the sundial at Anistar; the hour of the Mega Stones.
47. **LOOKER** (section 8). 48. **ZYGARDE, MEWTWO, the bird** (section 9). 49. The Maison, the safaris, the Battle Institute, the Chateau's upper ranks, Sushi High Roller.

## 6. The eight gyms
| # | City | Leader | Type | Puzzle | Badge: levels, move | TM |
|---|---|---|---|---|---|---|
| 1 | Santalune | VIOLA, photographer | Bug | a hall of photographs, a pole down to a giant **web**; walk only the thick threads | BUG: 30, CUT | TM83 INFESTATION |
| 2 | Cyllage | GRANT, climber | Rock | a **climbing wall** with a fall | CLIFF: 40, STRENGTH | TM39 ROCK TOMB |
| 3 | Shalour | KORRINA, skater | Fighting | a **skate rink**; beat all four | RUMBLE: 50, SURF | TM98 POWER-UP PUNCH |
| 4 | Coumarine | RAMOS, old gardener | Grass | **ropes** in a giant tree | PLANT: 60, FLY | TM86 GRASS KNOT |
| 5 | Lumiose | CLEMONT, inventor | Electric | a **quiz show**, floor by floor: "who is that POKéMON?", asked by his sister BONNIE; right leads up, wrong means another trainer and another try | VOLTAGE: 70, no field move | TM24 THUNDERBOLT |
| 6 | Laverre | VALERIE, dressmaker | Fairy | a **dolls' house** of warps | FAIRY: 80, no field move | TM99 DAZZLING GLEAM |
| 7 | Anistar | OLYMPIA, seer | Psychic | **paths among stars** | PSYCHIC: 90, no field move | TM04 CALM MIND |
| 8 | Snowbelle | WULFRIC, big and calm | Ice | **turning ice floors** | ICEBERG: all, WATERFALL | TM13 ICE BEAM |

Trainers of each gym are with their city. The leaders' full sets:

- **Leader Viola**
  - Surskit 10 (Swift Swim): Bubble, Water Sport, Quick Attack
  - Vivillon 12 (Shield Dust): Harden, Tackle, Infestation
- **Leader Grant**
  - Tyrunt 25 (Strong Jaw): Bite, Rock Tomb, Stomp
  - Amaura 25 (Refrigerate): Thunder Wave, Rock Tomb, Aurora Beam, Take Down
- **Leader Korrina**
  - Mienfoo 29 (Regenerator): Fake Out, Double Slap, Power-up Punch
  - Hawlucha 32 (Unburden): Hone Claws, Flying Press, Power-up Punch
  - Machoke 28 (Guts): Rock Tomb, Power-up Punch, Leer
- **Leader Ramos**
  - Jumpluff 30 (Chlorophyll): Bullet Seed, Acrobatics, Leech Seed
  - Gogoat 34 (Sap Sipper): Bulldoze, Grass Knot, Take Down
  - Weepinbell 31 (Chlorophyll): Grass Knot, Poison Powder, Acid, Gastro Acid
- **Leader Clemont**
  - Emolga 35 (Static): Volt Switch, Quick Attack, Aerial Ace
  - Magneton 35 (Sturdy): Thunderbolt, Electric Terrain, Mirror Shot
  - Heliolisk 37 (Dry Skin): Thunderbolt, Quick Attack, Grass Knot
- **Leader Valerie**
  - Mawile 38 (Hyper Cutter): Feint Attack, Crunch, Iron Defense
  - Mr. Mime 39 (Soundproof): Light Screen, Reflect, Psychic, Dazzling Gleam
  - Sylveon 42 (Cute Charm): Dazzling Gleam, Quick Attack, Swift, Charm
- **Leader Olympia**
  - Sigilyph 44 (Magic Guard): Psychic, Air Slash, Light Screen, Reflect
  - Slowking 45 (Oblivious): Psychic, Calm Mind, Power Gem, Yawn
  - Meowstic 48 (Infiltrator): Psychic, Calm Mind, Fake Out, Shadow Ball
- **Leader Wulfric**
  - Abomasnow 56 (Snow Warning): Ice Beam, Ice Shard, Energy Ball
  - Cryogonal 55 (Levitate): Ice Beam, Confuse Ray, Flash Cannon, Hail
  - Avalugg 59 (Ice Body): Avalanche, Crunch, Curse, Gyro Ball

## 7. The League, your rival, TEAM FLARE
### The League
Four in any order, then the CHAMPION. The hall, and each room, are with the place. The Chateau (section 3) lets you meet leaders and the Elite Four again, stronger.

- **Elite Four Malva**
  - Pyroar 63 (Rivalry): Hyper Voice, Noble Roar, Flamethrower, Wild Charge
  - Torkoal 63 (White Smoke): Curse, Flame Wheel, Stone Edge, Earthquake
  - Chandelure 63 (Flame Body): Flamethrower, Confuse Ray, Confide, Shadow Ball
  - Talonflame 65 (Flame Body): Quick Attack, Brave Bird, Flare Blitz, Flail
- **Elite Four Wikstrom**
  - Klefki 63 (Prankster): Spikes, Torment, Dazzling Gleam, Flash Cannon
  - Probopass 63 (Sturdy): Power Gem, Earth Power, Flash Cannon, Discharge
  - Scizor 63 (Technician): X-Scissor, Iron Head, Bullet Punch, Night Slash
  - Aegislash 65 (Stance Change): Sacred Sword, Iron Head, King's Shield, Shadow Claw
- **Elite Four Drasna**
  - Dragalge 63 (Poison Point): Sludge Bomb, Surf, Thunderbolt, Dragon Pulse
  - Altaria 63 (Natural Cure): Dragon Pulse, Moonblast, Sing, Cotton Guard
  - Druddigon 63 (Rough Skin): Dragon Tail, Revenge, Retaliate, Chip Away
  - Noivern 65 (Frisk): Flamethrower, Boomburst, Air Slash, Dragon Pulse
- **Elite Four Siebold**
  - Clawitzer 63 (Mega Launcher): Dragon Pulse, Water Pulse, Aura Sphere, Dark Pulse
  - Starmie 63 (Illuminate): Psychic, Light Screen, Surf, Dazzling Gleam
  - Gyarados 63 (Intimidate): Waterfall, Ice Fang, Dragon Dance, Earthquake
  - Barbaracle 65 (Tough Claws): Stone Edge, Razor Shell, Cross Chop, X-Scissor
- **Champion Diantha**
  - Hawlucha 64 (Limber): Poison Jab, Flying Press, Swords Dance, X-Scissor
  - Tyrantrum 65 (Strong Jaw): Head Smash, Dragon Claw, Earthquake, Crunch
  - Aurorus 65 (Refrigerate): Thunder, Blizzard, Reflect, Light Screen
  - Gourgeist 65 (Pickup): Trick-or-Treat, Phantom Force, Seed Bomb, Shadow Sneak
  - Goodra 66 (Sap Sipper): Focus Blast, Dragon Pulse, Fire Blast, Muddy Water
  - Gardevoir 68 (Synchronize (Pixilate), holds Gardevoirite): Thunderbolt, Moonblast, Psychic, Shadow Ball

### Your rival
Called CALEM (a boy) if you play a girl and SERENA (a girl) if you play a boy; child of veteran trainers, neat, proud, honest. In ours: whichever the player is not, or a free choice.
The rival takes the starter **strong against yours**: you FROAKIE, they CHESPIN; you CHESPIN, they FENNEKIN; you FENNEKIN, they FROAKIE. The EEVEE's shape goes with it (VAPOREON with CHESPIN's line, JOLTEON with FENNEKIN's, FLAREON with FROAKIE's: three sources agree).

| When | Where | Team |
|---|---|---|
| ally | Route 7, against TIERNO and TREVOR | FLETCHLING 15, starter 16 |
| ally | Glittering Cave, against two grunts | ESPURR 18, ABSOL 18, starter 20 |
| 1 | Tower of Mastery | MEOWSTIC 28, ABSOL 28, starter 30 |
| 2 | Coumarine, the cliff | MEOWSTIC 31, ABSOL 31, starter 33 |
| 3 | Route 14 | MEOWSTIC 35, ABSOL 35, starter 37 |
| ally | Poké Ball Factory, against CELOSIA and BRYONY | MEOWSTIC 37, ABSOL 37 (38 and 39 in two other sources: unsure), starter 39 |
| 4 | Anistar | MEOWSTIC 44, EEVEE's form 44, ABSOL 44, starter 46 |
| ally | under Geosenge, three doubles | MEOWSTIC 45, EEVEE's form 46, ABSOL 46, starter 49 |
| 5 | Victory Road, the ledge | MEOWSTIC 57, ALTARIA 57 (58 in one source: unsure), EEVEE's form 57, ABSOL 59, starter 61 |
| 6, then daily | Kiloude | MEOWSTIC 66, CLEFABLE 68, EEVEE's form 68, ALTARIA 68, ABSOL 68 (mega), starter 70 (a second source has the others between 66 and 68: unsure) |

**The other friends.** SHAUNA: her starter at 5 (Aquacorde), then DELCATTY 49, GOODRA 49, starter 51 (Route 19). TIERNO: CORPHISH 12 (Route 5), 14 (Route 7), then TALONFLAME 48, ROSERADE 49, CRAWDAUNT 52. TREVOR: PIKACHU 16 and FLABÉBÉ 14 (Route 7), then RAICHU 49, AERODACTYL 49, FLORGES 51.

**AZ**, once, after the League: TORKOAL 60, SIGILYPH 60, GOLURK 60. About three metres tall; long white hair, a worn red cap, a long green scarf, a dark ragged coat, patched trousers, a big brown pack, a key hanging at his neck.

### TEAM FLARE
Red suits, red hair, dark glasses; five million to join (from general knowledge; not on the pages read). Not thieves by need but by taste: they want a beautiful world for themselves. Head: **LYSANDRE**, maker of the Holo Caster, giver to good causes, the professor's friend. First scientist: **XEROSIC**. Four women scientists with coloured hair and visors: **ALIANA** (orange), **CELOSIA** (purple), **BRYONY** (green), **MABLE** (blue). **MALVA** of the Elite Four reads the news and is one of them in secret.

| Order | Where | Who | Team |
|---|---|---|---|
| 1 | Glittering Cave | grunts, the last a double | with the place |
| 2 | Route 10 | three grunts | with the place |
| 3 | Route 13, Power Plant | grunts, an ADMIN, ALIANA | ADMIN HOUNDOOM 36; ALIANA MIGHTYENA 38 |
| 4 | Poké Ball Factory | four grunts, an ADMIN, CELOSIA with BRYONY | ADMIN SCRAGGY 37, HOUNDOOM 38; MANECTRIC 41; LIEPARD 41 |
| 5 | Frost Cavern | a grunt, MABLE | MABLE HOUNDOOM 48 |
| 6 | Lysandre Labs | **LYSANDRE 1**, grunts, the four scientists, **XEROSIC** | MIENFOO 45, MURKROW 45, PYROAR 47, GYARADOS 49; ALIANA MIGHTYENA 46, DRUDDIGON 48; CELOSIA MANECTRIC 46, DRAPION 48; BRYONY LIEPARD 46, BISHARP 48; MABLE HOUNDOOM 46, WEAVILE 48; XEROSIC CROBAT 46, MALAMAR 48 |
| 7 | Geosenge, the street | a grunt | with the place |
| 8 | the secret base | **LYSANDRE 2**, three doubles, four ADMINS | HONCHKROW 47, MIENSHAO 48, PYROAR 49, GYARADOS 51 |
| 9 | the secret base, the end | **LYSANDRE 3** | MIENSHAO 49, HONCHKROW 49, PYROAR 51, GYARADOS 53 (mega) |
| 10 | Looker's case | MALVA, those who stayed, XEROSIC's "ESSENTIA" | section 8 |

## 8. LOOKER in Lumiose (after the League)
Opens after Kalos's League, when the Mega Ring has been made stronger at the sundial; a call comes when you next enter the city. Five small cases, one after another, each begun at the **Looker Bureau** by ROUGE PLAZA.
1. **The bureau.** LOOKER, the policeman of other regions, is now a private detective without a client. Test: find **five Looker Tickets** round the city (the central CENTER, PRISM TOWER, the HERBORISTE, HOTEL RICHISSIME, the MUSEUM), a tour of the wheel in disguise.
2. **The girl in the alley.** Off SOUTH BOULEVARD four street kids, NATALIE, LILY, CALLIE and MACON, fight you about a stolen thing. Really it is an ESPURR, **MIMI**, and **EMMA**, sixteen, who has no home. Make friends (dance for her); LOOKER takes both in.
3. **The LUMIOSE GANG** at the station, whose head EMMA used to look after: NIX (DRUDDIGON 56, KROOKODILE 56), ERIS (PANGORO, BOUFFALANT 56), SEDNA (MANDIBUZZ 58). They make peace.
4. **ESSENTIA.** A lithe figure in a black suit who can look like anybody. She paints on the museum's wall and steals POKéMON for somebody: three fights as three people (JELLICENT 58 or VOLCARONA 60; WHIMSICOTT, MAWILE, GRANBULL 57; PERSIAN 60). A rich foreign lady and her butler CHALMERS (BRAVIARY 62) at the hotel have lost theirs. Meanwhile EMMA has a job she will not talk about, and falls asleep at the table.
5. **MALVA** on the fifth floor of HOTEL RICHISSIME (PYROAR 63) knows more, and sends you to the **hidden floor of the Labs**. The gang and some FLARE scientists stand in the way: SONIA (ELGYEM, KLINKLANG 60), ERNST (HELIOLISK 59, WEEZING 61), SEDNA (MANDIBUZZ 62), ERIS (PANGORO, BOUFFALANT 60), JUSTUS (MUK 62), NIX (DRUDDIGON 59, KROOKODILE 61). XEROSIC's notes: a suit that moves its wearer while she sleeps.
6. **EMMA in the suit**, four rounds without a break: JELLICENT 64 or VOLCARONA 66; WHIMSICOTT 63, GRANBULL 63, MAWILE 63 (65 in one list); PERSIAN 66; CROBAT 68, MALAMAR 70. MIMI's voice reaches her. XEROSIC gives himself up, LOOKER goes away with him, and leaves EMMA the bureau and you his own code name.
7. Afterwards EMMA fights you once a day at the bureau, in the suit, of her own will.

(In the source a level given for one of a pair stands for the pair's stronger; the weaker one is a level or two below.)

## 9. Legendary POKéMON
Kalos's own have come home from HOOPA's rings. The levels are the source's; ours are 1 above your strongest, 2 for the mightiest.

**Where each lives in our game**
- **XERNEAS, YVELTAL:** the base under Geosenge; one for the climax, the other afterwards (see below).
- **ZYGARDE:** Terminus Cave, B3F, after Kalos's League (the owner may prefer ALOLA).
- **DIANCIE:** Reflection Cave, B3F, among the CARBINK. **VOLCANION:** the reactor hall of the Power Plant, once the staff are back. Both are our idea: the games gave them away and name no place.
- **HOOPA:** stays with its rings, outside Kalos; it is not met here (the plan's default; the owner may give it a place).
- **MEWTWO, ARTICUNO, ZAPDOS, MOLTRES:** at home in KANTO; what stands in their Kalos caves is the owner's call.

| Who | Level | Where | How |
|---|---|---|---|
| **XERNEAS** (X) | 50 | the secret base | the climax. White tree. Must be caught or beaten back until caught. Moves: GRAVITY, GEOMANCY, MOONBLAST, MEGAHORN |
| **YVELTAL** (Y) | 50 | the secret base | the same. Red cocoon. SNARL, OBLIVION WING, DISABLE, DARK PULSE |
| **ZYGARDE** | 70 | Terminus Cave, B3F | after the League; stands and waits |
| **MEWTWO** | 70 | Unknown Dungeon | Kalos's CHAMPION only; X or Y stone beside it |
| **ARTICUNO** (you took CHESPIN), **ZAPDOS** (FENNEKIN), **MOLTRES** (FROAKIE) | 70 | roams, then **Sea Spirit's Den** | flees at once each time; the Pokédex shows it; after about 11 meetings (one source; unsure) it settles in the den and can be fought |
| DIANCIE, HOOPA, VOLCANION | - | nowhere in the game | gifts at events only; our homes for them are above |

**One game for both.** Both legendaries belong in ours. A way that keeps the story: the tree and the cocoon hang in the same basement; the one the player goes to wakes for the climax, and the other is found later when Kalos's League is won, at the scar in the middle of Geosenge (our idea).

## 10. Professor, starters, gifts, trades
**Professor SYCAMORE**, about thirty-five, blue coat, open shirt, always travelling; his lab is on Lumiose's SOUTH BOULEVARD (lift, three floors). He fights you twice: BULBASAUR 10, CHARMANDER 10, SQUIRTLE 10 at the lab; VENUSAUR 50, CHARIZARD 50, BLASTOISE 50 at Couriway.

**Starters** (level 5, from TIERNO at Aquacorde): **CHESPIN**, grass (TACKLE, GROWL, VINE WHIP), later grass and fighting; **FENNEKIN**, fire (SCRATCH, TAIL WHIP, EMBER), later fire and psychic; **FROAKIE**, water (POUND, GROWL, BUBBLE), later water and dark.

**Second starters** (level 10, the lab): BULBASAUR, CHARMANDER or SQUIRTLE, each with its Mega Stone.

| Gift | Level | Where |
|---|---|---|
| LAPRAS | 30 | a man in green, west end of Route 12 |
| LUCARIO with Lucarionite | 32 | top of the Tower of Mastery |
| SNORLAX (a fight, not a gift) | 15 | Route 7 |
| TYRUNT or AMAURA | 20 | Glittering Cave's fossil, Ambrette's lab |
| AERODACTYL and the older fossils | 20 | Glittering Cave's rocks (most only after the League), same lab |

| Trade | You give | From | Where |
|---|---|---|---|
| FARFETCH'D, level 10 | BUNNELBY | CLIFF | Santalune City |
| STEELIX, level 20 | LUVDISC | FARRIS | Cyllage's CENTER |
| BISHARP, level 50 | JIGGLYPUFF | PUNKY | Snowbelle |
| a starter, level 5 | anything | SHAUNA | Vaniville, after the League |
| RALTS with Gardevoirite, level 5 | anything | DIANTHA | Café Soleil in Lumiose, after the League |
| MAGIKARP, level 5 | GYARADOS | a hiker, CAVEAT | the lobby of a hotel (moves about) |
| EEVEE, level 5, with a Rare Candy | anything | ELENA | the lobby of a hotel (moves about) |

## 11. What Fire Ash already has
Fire Ash is a fan game made in RPG Maker; its maps follow the cartoon's journey, so places the cartoon skipped are missing, and what is there is **bare**: ground, trees, houses, few people, almost no items. Use it for ground tiles and a first outline, never for where the path runs. Its tile counts carry over one to one.

| Place | Map | Ids and sizes (tiles, wide x tall) |
|---|---|---|
| Vaniville Town | no | |
| Route 1 | no | |
| Aquacorde Town | no | |
| Route 2 | no | |
| Santalune Forest | no | |
| Route 3 | no | |
| Santalune City | yes | 799 (60x50); house 800; CENTER 801; Gym 802 (40x40) |
| Route 22 | yes | 868 (70x40) |
| Chamber of Emptiness | no | |
| Route 4 | yes | 798 (60x71) |
| Lumiose City | yes | 793 (80x80) and a second 876 (80x80); lab 796 (20x15); house 794; CENTER 795; gate 797; Gym 833 and 877 (50x55); PRISM TOWER 878 (32x20). None of: the café and Labs, museum, hotel, station, shops |
| Lysandre Labs | no | (counted with Lumiose) |
| Route 5 | yes | 803 (110x75) |
| Camphrier Town | yes | 804 (40x58); house 805 (40x55), CENTER 806 (20x15) |
| Shabboneau Castle | no | |
| Route 6 | yes | 807 (65x65) |
| Parfum Palace | yes | 808 (65x36), 809 (70x50) |
| Route 7 | yes | 810 (48x35); Day Care 811 (20x15) |
| Battle Chateau | no | (616, Castle of Chivalry, 70x50, is a cartoon place that could be dressed as it) |
| Connecting Cave | no | |
| Route 8 | yes | 812 (48x54) |
| Ambrette Town | no | |
| Route 9 | no | |
| Glittering Cave | no | |
| Cyllage City | yes | 813 (72x66); house 814 (40x50), CENTER 815 (20x15); Gym 816 (50x45) |
| Route 10 | yes | 817 (50x67) |
| Geosenge Town | yes | 818 (54x50); house 819 (40x15), CENTER 820 (20x15) |
| Team Flare Secret HQ | no | |
| Route 11 | yes | 821 (46x45) |
| Reflection Cave | yes, one floor of four | 822 (71x70) |
| Shalour City | yes | 823 (90x66); house 824 (50x50), CENTER 825 (20x15); Gym 826 (60x60) |
| Tower of Mastery | no | |
| Route 12 | yes | 827 (70x60) |
| Azure Bay | no | |
| Sea Spirit's Den | no | |
| Coumarine City | yes | 828 (56x94); house 829 (40x55), CENTER 830 (20x15); Gym 831 (50x40) |
| Route 13 | yes | 832 (60x60) |
| Kalos Power Plant | no | |
| Route 14 | yes | 834 (60x82) |
| Laverre City | yes | 835 (50x60); house 836; fan club 837; CENTER 839; scarf shop 129; Gym 840 (33x33) |
| Poké Ball Factory | yes, one hall | 838 (32x22) |
| Route 15 | yes | 841 (90x70) |
| Lost Hotel | no | |
| Route 16 | no | |
| Dendemille Town | yes | 842 (49x60); house 843 (40x35), CENTER 844 (20x15) |
| Frost Cavern | yes | 846 (60x61), 847 (65x60), 848 (70x70); no outside, no lower room |
| Route 17 | yes | 845 (60x48) |
| Anistar City | yes | 849 (60x49); house 850 (40x30), CENTER 851 (20x15); Gym 853 (20x20); sundial 852 (40x40) |
| Route 18 | yes | 854 (60x64); house 855 |
| Terminus Cave | yes, two parts | 861, 862 (45x50 each) |
| Couriway Town | yes | 856 (60x64); house 857 (40x30), CENTER 858 (20x15) |
| Route 19 | yes | 859 (75x60) |
| Snowbelle City | yes | 863 (72x60); house 864; CENTER 867; Gym 866 (20x25) |
| Route 20 | yes, one glade | 865 (60x60) |
| Pokémon Village | no | |
| Unknown Dungeon | no | |
| Route 21 | yes | 860 (46x60) |
| Victory Road | no | |
| Pokémon League | no | its League is a stadium in Lumiose, 869 (40x20) with rooms 870-875 (20x15) |
| Kiloude City | no | (nor the Maison, nor the Friend Safari) |

The ids and sizes above were checked a second time against its map files. In its own list Frost Cavern hangs under Route 17 and Terminus Cave under Route 19; in the games they belong to Dendemille and Route 18.

**Places inside places (section 4c):** Fire Ash has the Day Care (811), PRISM TOWER (878; its Gym 833 and 877) and the sundial (852). It has none of the others: no stations or monorail, museum, Hotel Richissime, berry field, ranch, aquarium, Fossil Lab, Battle Maison or Friend Safari.

Also in Fire Ash and not in the games: Safari Zone Kalos 883 (51x34); Castle of Chivalry 616 (70x50). Maps 879 and 880 are only pictures behind trainer cards.

## 12. The people
| Who | What they are | Where met |
|---|---|---|
| CALEM / SERENA | your rival and neighbour; keen, tidy, hates to lose, learns not to mind | everywhere |
| SHAUNA | bubbly, wants memories more than wins | Aquacorde, forest, Palace, factory, base, Route 19, home |
| TIERNO | large, light on his feet, looking for a dance team | Routes 5, 7, 19; Reflection Cave; Coumarine |
| TREVOR | tiny, exact, wants a full Pokédex | Routes 5, 7, 19; Frost Cavern; Geosenge after the League |
| SYCAMORE | the professor | the lab; Coumarine, Dendemille, Couriway |
| SINA and DEXIO | his helpers; also two masked heroes with a pose | Routes 4 and 8, Coumarine's gate, Power Plant, Labs, Lumiose Station |
| ALEXA | reporter of the Lumiose Press, VIOLA's elder sister | Santalune; the Press |
| DIANTHA | film star; the CHAMPION; wears a Key Stone in her necklace | Café Soleil, Coumarine's station, the League |
| LYSANDRE | head of the Labs and of TEAM FLARE | the lab, cafés, Holo Caster, base |
| XEROSIC; ALIANA, BRYONY, CELOSIA, MABLE | FLARE's scientists | section 7 |
| MALVA | newsreader, Elite Four, FLARE in secret | the League; LOOKER's case |
| AZ and his FLOETTE | the king of 3,000 years ago | Route 13, Labs, the parade |
| GURKINN and KORRINA | keepers of Mega Evolution | Shalour |
| BONNIE | CLEMONT's little sister, quizmaster | PRISM TOWER |
| CASSIUS | keeps the POKéMON storage | Camphrier |
| MR. BONDING | gives O-Powers, one in each hotel and CENTER | below |
| GRACE | your host (your mother in the games), once a RHYHORN racer | Vaniville |
| the captain of the S.S. ANNE | ours: back to KANTO | Vaniville, by the gate |
| LOOKER, EMMA, MIMI | detective, orphan, ESPURR | Lumiose, after the League |
| NITA, EVELYN, DANA, MORGAN | the four ladies of the Battle Maison | Kiloude |
| INVER | the upside-down fighter | Route 18 |
| PHIL | the photo man, comes when called | the Photo Spots |

## 13. What makes Kalos itself
### Getting about
- **Roller Skates** from Santalune on: faster than running, slow to stop. **Rails** to grind (some with dips that throw you off if you are slow) lead to items on Routes 4, 5, 8, 12, 13 and 16. Five tricks: back flip, running start, parallel swizzle, the 360 (all in Lumiose), cosmic flip (Lost Hotel).
- **Bicycle**: free, Cyllage. **Riding**: GOGOAT in Lumiose, RHYHORN on Route 9 (and GRACE's in her yard), SKIDDO at the ranch on Route 12, MAMOSWINE on Route 17. **Lumi Cab**, **monorail** at Coumarine, **TMV** to Kiloude.

### Style, in Lumiose
A hidden count that begins low; shops, cabs and people treat you better as it grows.
- *A little:* the PR Video Studio, FURFROU's trimming, the hair salon, the museum's audio guide, the lottery. *Some:* each separate purchase at the Herboriste, the Stone Emporium, the Boutique, the Ball Boutique, the Juice Shoppe, the galette stand, a restaurant, a ride on a GOGOAT, a cab or the TMV. *A lot:* a hotel job, ALEXA's tour of the Press, the Battle Institute.
- *It opens:* **Boutique Couture**, more haircuts and FURFROU trims, more juices, lower prices; a Mega Stone at the Stone Emporium falls step by step from hundreds of thousands to 10,000 (the top price is unsure).

### Restaurants
Fights at the table; finish each in just the asked number of turns, losing nobody, for more mushrooms.

| House | Price | Level | Fights | You get (perfect: more) |
|---|---|---|---|---|
| Le Nah | about 3,000 | 10 | doubles, 3 | Tiny Mushrooms, up to 15 |
| Le Yeah | about 15,000 | 31 | triples and rotation, 4 | Big Mushrooms, up to 20 |
| Le Wow | about 100,000 | 63 | mixed, 3 cooks | Balm Mushrooms, up to 25 |
| Sushi High Roller (CHAMPION, after LOOKER) | 500,000 | 65 | 5 | Big Nuggets, up to 25 |

Teams: *Le Nah* CHEF ROGER, pairs of PANSAGE, PANSEAR, PANPOUR, two turns each. *Le Yeah* TALIA (MANTINE, EMOLGA, SIGILYPH, 3 turns), GEORGES (SHUCKLE, PIDGEOTTO, DUGTRIO, 4), YANNICK (three ZANGOOSE, 3), ALBERN (SIMISAGE, SIMISEAR, SIMIPOUR, 3). *Le Wow* CHRISTOPHE (DRUDDIGON, FERROTHORN, ALOMOMOLA, AMOONGUSS, QWILFISH, AUDINO), MORRIS (WOBBUFFET, MILOTIC, LUCARIO, FLOATZEL, BASTIODON, TOGEKISS), PAULA (AURORUS, EXPLOUD, CHATOT). *Sushi High Roller* GWYNETH (NINETALES, TROPIUS, CHERRIM), INVA (HIPPOWDON, GLISCOR, SCIZOR), THALASSA (POLITOED, BEARTIC, LUDICOLO), NERISSA (ABOMASNOW, MAMOSWINE, FROSLASS), KAZU (BRONZONG, COFAGRIGUS, SLOWKING).

### Juice, berries, mulch
- **Juice Shoppe**, one a day from each counter. A colourful shake: friendship. Purple, red, yellow, blue, green, pink: training in HP, ATTACK, DEFENSE, SP. ATK, SP. DEF, SPEED. Rare soda (Lansat with Starf): one to four levels. Ultra rare (Enigma with Roseli): five levels. Perilous soup (Kee with Maranga): wipes all training.
- **The berry field** (south of Route 7): six rows of six plots, two composters that turn three berries into mulch: three colours, *Rich*; one colour, *Surprise* (odd crossings); two of a colour and one other, *Boost*; Kee or Maranga and two others, *Amaze*. Weeds to pull; bugs come to eat and must be fought.
- **Crossings** (neighbours in the field): Kelpsy = Chesto + Persim; Pomeg = Iapapa + Mago; Qualot = Oran + Pecha; Hondew = Aspear + Leppa; Grepa = Aguav + Figy; Tamato = Sitrus + Lum; Liechi = Hondew + Yache; Ganlon = Qualot + Tanga; Salac = Grepa + Roseli; Petaya = Pomeg + Kasib; Apicot = Kelpsy + Wacan; Kee = Liechi + Ganlon; Maranga = Salac + Petaya.
- **Trees:** Oran Routes 5 and 7, Pecha 7, Persim 7 (and a gift in Cyllage), Aguav 6, Mago 8, Iapapa 10, Sitrus 11, 18 and Dendemille, Aspear 12, Roseli 14, Leppa 15, Lum 16, Wacan 18, Yache 19, Kasib 20, Figy 21, Tanga 22.

### Every day
| Where | What |
|---|---|
| Camphrier | a maid's Sweet Heart; a man who names a type and gives a berry for it |
| Lumiose | the lottery (1 number Moomoo Milk, 2 PP Up, 3 PP Max, 4 Rare Candy, 5 Master Ball); three balls from the girl at the Ball Boutique; galettes baked at 3 and 9, morning and evening; the radar man; hotel jobs; after LOOKER, a fight with EMMA |
| Ambrette | the punk's ball swap (a Dive Ball in one source); a feather for a fast POKéMON, in the house west of the lab |
| Cyllage | a massage |
| Coumarine | a free berry; a quiz for TM62, TM63, TM92 or TM100 |
| Laverre | Poké Dolls for the very small and the very large |
| Route 18 | INVER |
| Geosenge, Coumarine | TREVOR and TIERNO, after the League |
| Kiloude | your rival |
| Pokémon Village | gifts from the POKéMON |
| the cafés | guests who show a different POKéMON each day (it counts as seen) |
| a hotel lobby | the **ribbon woman**: Mon Ambrette (Alert), Tue Camphrier (Shock), Wed Geosenge (Downcast), Thu Coumarine (Careless), Fri Couriway (Relax), Sat Cyllage (Snooze), Sun Coumarine (Smile) |

Other ribbons: Effort (Laverre), Footprint (Shalour), Best Friends (BONNIE), Training (a café in Lumiose), two from the Maison, one from the CHAMPION's hall.

### O-Powers
Little blessings that last three minutes, paid with energy that comes back as you walk. MR. BONDING: ATTACK, DEFENSE, HP and CAPTURE in the gate house of Route 5; SP. ATK Camphrier's hotel; SP. DEF Ambrette's hotel; PRIZE MONEY Cyllage's hotel; SPEED Geosenge's hotel; CRITICAL Shalour's CENTER; BEFRIENDING Coumarine's CENTER; ENCOUNTER Laverre's CENTER; ACCURACY Dendemille's CENTER; EXP. POINTS Anistar's CENTER; STEALTH Couriway's hotel; PP Snowbelle's CENTER; BARGAIN Hotel Richissime; HATCHING Café Introversion (all the others and the best style first).

### Mega Stones
With the ring made stronger, most shine only between 8 and 9 in the evening. (Ours: any hour, or dusk by our own clock.)

| Stone for | Where | Stone for | Where |
|---|---|---|---|
| VENUSAUR, CHARIZARD (X, Y), BLASTOISE | SYCAMORE; the others at the Stone Emporium | ALAKAZAM | Reflection Cave |
| GENGAR | Laverre, the HEX MANIAC | KANGASKHAN | Glittering Cave |
| PINSIR (X), HERACROSS (Y) | Santalune Forest | GYARADOS | Couriway, south-east |
| AERODACTYL | Ambrette's lab | MEWTWO (X, Y) | Unknown Dungeon |
| AMPHAROS | Azure Bay, the old man | SCIZOR | Frost Cavern |
| MANECTRIC (X), HOUNDOOM (Y) | Route 16, the skaters | TYRANITAR (X), AGGRON (Y) | Cyllage's Gym |
| GARDEVOIR | on DIANTHA's RALTS | MAWILE | Shabboneau Castle, upstairs |
| MEDICHAM | Laverre, the well | BANETTE | Chamber of Emptiness |
| ABSOL | your rival, Kiloude | GARCHOMP | Victory Road |
| LUCARIO | with KORRINA's LUCARIO | ABOMASNOW | Frost Cavern |
| BLAZIKEN, LATIAS, LATIOS | events only | | |

### Kinds of fights
- **Hordes**: five at once, called by Honey or SWEET SCENT. Some are four and one old enemy: PLUSLE and MINUN (Route 5), ZANGOOSE and SEVIPER (8), the two NIDORAN (11), TAUROS and MILTANK (12), DURANT and HEATMOR (18), TREVENANT and SUDOWOODO (20), ROGGENROLA and CARBINK (Reflection Cave).
- **Sky battles**: only things that fly or float, against a man in a wing suit, once each: HOWE, AVEZA, COLM (Route 8), ORION (9), YVETTE (11), INDRA, ELATA (Azure Bay), CLARA, GAVIN (16), CELSO, ERA (Frost Cavern), ANILA (17), JEREMY (18), SERA (19).
- **Inverse battle** (Route 18): INVER, three from about 34, the chart turned round. Count one up for each hit of yours that lands hard, one down for each of his: 0 Oran, 1-3 Sitrus, 4-6 a berry against a type, 7-9 an evolution stone, 10 or more a Rare Candy.
- **Battle Institute** (Lumiose, NORTH BOULEVARD; after the League): five trainers in a row whether you win or lose, three POKéMON (four in doubles), marks from under 1,000 to 6,000 and seven ranks, Battle Points and vitamins.
- **Battle Chateau**: section 3.

### Other finds
- **Chain fishing**: one hook after another from the same spot brings odd colours; the fisherman on Route 16 starts you on it. **Poké Radar**: SYCAMORE's second floor after the League; a chain of 1, 11, 21, 31 earns an Ultra Ball, a PP Up, a PP Max, a Rare Candy.
- **Smashed rocks**: Heart Scale, Hard Stone, Soft Sand, Pearl, Big Pearl, Star Piece, Ether, Max Ether, Revive, Max Revive.
- **Shaking bins.** *Lost Hotel*: TRUBBISH 35, GARBODOR 36-38, Tuesdays ROTOM 38 (very rarely in one of its five other shapes); Dusk Ball, Escape Rope, Super Repel, HP Up, Iron, Protein, rarely Max Elixir (Tuesdays Max Repel, Nugget, Calcium, Carbos, Zinc, rarely Big Nugget). *Pokémon Village*: GARBODOR, Thursdays BANETTE; Honey, Pretty Feather, Tiny and Big Mushroom, Max Revive, Poké Toy, rarely Mental Herb (Thursdays Prism Scale, Balm Mushroom, Heal Powder, Revival Herb, rarely Eviolite).
- **Photo Spots** (a sign; PHIL comes running): Aquacorde, Lumiose, Parfum Palace, Route 7, Geosenge, Shalour, Azure Bay, Frost Cavern, Anistar, Couriway, Snowbelle, the League.
- **Move teachers**: Dendemille (forget, remember), Laverre (the starters' joint moves), Snowbelle (their ultimate moves; KELDEO's and MELOETTA's), Route 21 (DRACO METEOR).

### Technical machines, all of them
| | Move | Where | | | Move | Where |
|---|---|---|---|---|---|---|
| TM01 | Hone Claws | Route 5 | | TM54 | False Swipe | Lumiose City |
| TM02 | Dragon Claw | Victory Road | | TM55 | Scald | Couriway Town |
| TM03 | Psyshock | Victory Road | | TM56 | Fling | Lost Hotel |
| TM04 | Calm Mind | Anistar City Gym | | TM57 | Charge Beam | Route 13 |
| TM05 | Roar | Battle Maison Prize | | TM58 | Sky Drop | Kiloude City |
| TM06 | Toxic | Route 14 | | TM59 | Incinerate | Battle Maison Prize |
| TM07 | Hail | Shalour City Mart | | TM60 | Quash | Battle Maison Prize |
| TM08 | Bulk Up | Snowbelle City | | TM61 | Will-O-Wisp | Route 14 |
| TM09 | Venoshock | Route 6 | | TM62 | Acrobatics | Coumarine City |
| TM10 | Hidden Power | Anistar City | | TM63 | Embargo | Coumarine City |
| TM11 | Sunny Day | Lumiose City Mart | | TM64 | Explosion | Battle Maison Prize |
| TM12 | Taunt | Lysandre Labs | | TM65 | Shadow Claw | Glittering Cave |
| TM13 | Ice Beam | Snowbelle City Gym | | TM66 | Payback | Geosenge Town |
| TM14 | Blizzard | Anistar City Mart | | TM67 | Retaliate | Battle Maison Prize |
| TM15 | Hyper Beam | Anistar City Mart | | TM68 | Giga Impact | Kiloude City Mart |
| TM16 | Light Screen | Kiloude City Mart | | TM69 | Rock Polish | Route 11 |
| TM17 | Protect | Parfum Palace | | TM70 | Flash | Reflection Cave |
| TM18 | Rain Dance | Lumiose City Mart | | TM71 | Stone Edge | Frost Cavern |
| TM19 | Roost | Route 8 | | TM72 | Volt Switch | Battle Maison Prize |
| TM20 | Safeguard | Shalour City Mart | | TM73 | Thunder Wave | Route 10 |
| TM21 | Frustration | Connecting Cave | | TM74 | Gyro Ball | Reflection Cave |
| TM22 | Solar Beam | Route 21 | | TM75 | Swords Dance | Lumiose City Mart |
| TM23 | Smack Down | Battle Maison Prize | | TM76 | Struggle Bug | Lumiose City Mart |
| TM24 | Thunderbolt | Lumiose City Gym | | TM77 | Psych Up | Anistar City Mart 7pm |
| TM25 | Thunder | Anistar City Mart | | TM78 | Bulldoze | Lumiose City Mart |
| TM26 | Earthquake | Route 22 | | TM79 | Frost Breath | Frost Cavern |
| TM27 | Return | Route 4 | | TM80 | Rock Slide | Couriway Town |
| TM28 | Dig | Shalour City Mart | | TM81 | X-Scissor | Azure Bay |
| TM29 | Psychic | Pokémon Village | | TM82 | Dragon Tail | Lumiose City Museum |
| TM30 | Shadow Ball | Terminus Cave | | TM83 | Infestation | Santalune City Gym |
| TM31 | Brick Break | Terminus Cave | | TM84 | Poison Jab | Shalour City Mart |
| TM32 | Double Team | Anistar City Pokémon Center (9am) | | TM85 | Dream Eater | Battle Maison Prize |
| TM33 | Reflect | Kiloude City Mart | | TM86 | Grass Knot | Coumarine City Gym |
| TM34 | Sludge Wave | Battle Maison Prize | | TM87 | Swagger | Battle Maison Prize |
| TM35 | Flamethrower | Anistar City Pokémon Center | | TM88 | Sleep Talk | Random hotel |
| TM36 | Sludge Bomb | Route 19 | | TM89 | U-turn | Couriway Town |
| TM37 | Sandstorm | Shalour City Mart | | TM90 | Substitute | Anistar City Pokémon Center |
| TM38 | Fire Blast | Anistar City Mart | | TM91 | Flash Cannon | Kiloude City |
| TM39 | Rock Tomb | Cyllage City Gym | | TM92 | Trick Room | Coumarine City |
| TM40 | Aerial Ace | Connecting Cave | | TM93 | Wild Charge | Kiloude City Mart |
| TM41 | Torment | Laverre City | | TM94 | Rock Smash | Ambrette Town |
| TM42 | Facade | Dendemille Town | | TM95 | Snarl | Lost Hotel |
| TM43 | Flame Charge | Kalos Power Plant | | TM96 | Nature Power | Ambrette Town Hotel |
| TM44 | Rest | Cyllage City | | TM97 | Dark Pulse | Route 15, up the waterfall, entered from Route 16 |
| TM45 | Attract | Route 12 | | TM98 | Power-Up Punch | Shalour City Gym |
| TM46 | Thief | Camphrier Town | | TM99 | Dazzling Gleam | Laverre City Gym |
| TM47 | Low Sweep | Tower of Mastery | | TM100 | Confide | Coumarine City |
| TM48 | Round | Battle Maison Prize | | HM01 | Cut | Parfum Palace - In Maze |
| TM49 | Echoed Voice | Lumiose City North Boulevard - Hotel Richissime | | HM02 | Fly | Coumarine City - From Professor Sycamore |
| TM50 | Overheat | Kiloude City Mart | | HM03 | Surf | Shalour City - From Calem/Serena |
| TM51 | Steel Wing | Battle Maison Prize | | HM04 | Strength | Cyllage City - From Grant |
| TM52 | Focus Blast | Anistar City Mart | | HM05 | Waterfall | Route 19 - From Shauna |
| TM53 | Energy Ball | Route 20 | |  |  |  |

### The two versions
- **X only:** Mega Charizard X, Staryu, Starmie, Pinsir, Mega Mewtwo X, Houndour, Houndoom, Poochyena, Mightyena, Aron, Lairon, Aggron, Lileep, Cradily, Anorith, Armaldo, Sawk, Swirlix, Slurpuff, Clauncher, Clawitzer, Xerneas.
- **Y only:** Mega Charizard Y, Shellder, Cloyster, Omanyte, Omastar, Kabuto, Kabutops, Mega Mewtwo Y, Heracross, Larvitar, Pupitar, Tyranitar, Electrike, Manectric, Purrloin, Liepard, Throh, Spritzee, Aromatisse, Skrelp, Dragalge, Yveltal.

## 14. Our additions: fakemon, the species with no grass of their own, the fly map
All of this is **ours** and may be swapped freely, like for like in type.

### Fakemon, place by place
At least one for every place that has a wild list. They share the rarer part of each table (5 to 10% each); where a place has several kinds of ground the list follows the same order.

| Place | Where | Our suggestion |
|---|---|---|
| Route 2 | grass | BIRBIE, CUBBUG |
| Santalune Forest | grass | NIMFLORA, BERRYUM |
| Route 3 | grass; water | POGOROO; FLOATOY |
| Route 22 | grass; water | ORCHYNX; PUPSEA |
| Route 4 | flowers | CUBBLFLY, MINICORN |
| Route 5 | grass | AVEDEN, KITLING |
| Route 7 | flowers; water | WINGALE; TUBJAW |
| Route 6 | tall grass | SPLENDIFOWL, VOLCHIK |
| Parfum Palace | garden pond | SELKID |
| Connecting Cave | cave floor | MODRILLE |
| Route 8 | grass; sea | COTYLIT; STARPHIN |
| Ambrette Town | sea, rod | FINJOY |
| Route 9 | rocks; ambush | HOPPOLAT, ARIDART |
| Glittering Cave | cave floor | GEOMOSS, REBBLE |
| Cyllage City | sea, rod | PRIVATYKE |
| Route 10 | flowers | RUFFEN, SNUGGLOW |
| Route 11 | grass | CUPRA, SPARRUFF |
| Reflection Cave | cave floor | DIALITH, COSTRAW |
| Shalour City | sea, rod | TUBAREEL |
| Route 12 | grass; sea | FAWNLORA; FRYNAI |
| Azure Bay | grass; sea | BUBBALO; CORSOREEF |
| Route 13 | dust shadows | JERBOLTA, LUNAPUP |
| Route 14 | swamp grass; swamp water | FORTOG; MOREEL |
| Laverre City | pond, rod | BRAILIP |
| Route 15 | grass; leaves | TRICWE, RATSY |
| Lost Hotel | hotel floor | RABBISH, HAGOOP |
| Route 16 | grass; pond | MUMBAO; DARSCALE |
| Frost Cavern | cave floor; water | SNOPACH, COLARVA; GLASLUG |
| Route 17 | snow | FAFURR, ARBLIZEN |
| Route 18 | grass | CRAGOAT, SHEEBIT |
| Terminus Cave | cave floor | DRILGANN, BAREWL |
| Couriway Town | water, rod | BULLFOUNT |
| Route 19 | marsh grass; water | MIASMEDIC; CASSNAIL |
| Route 20 | forest grass | BOTANEER, HARYLECT |
| Pokémon Village | grass; water | GREMLEAF, ALPALAINE; SYRENTIDE |
| Route 21 | flowers; water | YUVIRRO, FORELK; BLUBBARK |
| Victory Road | cave floor; water | MOUNTAM, GROZARD; THRASHARK |
| Friend Safari | one more name in each type's list | KANGALOOP (normal), FLARELM (fire), HYDROTAUR (water), BOTANEER (grass), SHOCKATOO (electric), SIBERIZEN (ice), JACKDEARY (fighting), NEEDLION (poison), TERLARD (ground), ESHOUTEN (flying), PROTAURI (psychic), SPONAREE (bug), TACTITE (rock), CHAINITE (ghost), LUXI (dragon), RAFFITI (dark), CAWDET (steel), MINICORN (fairy) |

No list, so no fakemon needed: Route 1, the towns without water, the Unknown Dungeon, the Sea Spirit's Den, TEAM FLARE's base, the Power Plant, the factory. (The first two caves are the owner's question above.)

### Kalos species the games never put in the wild
Each needs a place where it can be **caught**. Species in the Friend Safari have that already, but only after the League; the slots below are open from the first visit to the place. Rare (1 to 5%).

| Species | Place |
|---|---|
| CHESPIN; QUILLADIN, CHESNAUGHT | Santalune Forest; Route 20 |
| FENNEKIN; BRAIXEN, DELPHOX | Route 22, grass; Route 10, flowers |
| FROAKIE; FROGADIER, GRENINJA | Route 3, water; Route 14, swamp |
| FLETCHINDER; TALONFLAME | Route 8; Route 21 |
| VIVILLON | Route 4, flowers |
| PYROAR | Route 18 |
| FLOETTE; FLORGES | Route 7, flowers; Route 21, flowers |
| GOGOAT | Route 12, by the ranch |
| PANGORO | Route 20 |
| MEOWSTIC | Route 15 |
| DOUBLADE; AEGISLASH | Lost Hotel; Victory Road |
| AROMATISSE, SLURPUFF | Route 16, yellow flowers |
| MALAMAR | Azure Bay |
| BARBARACLE | Azure Bay, under rocks |
| HELIOLISK | Route 13, dust |
| TYRUNT, AMAURA | Glittering Cave, very rare, beside the fossils |
| TYRANTRUM; AURORUS | Terminus Cave; Frost Cavern |
| SYLVEON | Pokémon Village |
| GOODRA | Route 19, marsh |
| GOURGEIST | Route 16, tall grass |
| AVALUGG | Frost Cavern |
| NOIVERN | Victory Road |

Everything else of Kalos's own (650 to 718) is in one of the lists above it in this file; the legends are in section 9.

### The fly map: where you land
In front of the POKéMON CENTER at **Santalune, Lumiose (the south one), Camphrier, Ambrette, Cyllage, Geosenge, Shalour, Coumarine, Laverre, Dendemille, Anistar, Couriway, Snowbelle, Kiloude** and the **League**. Without a CENTER: **Vaniville**, beside the captain; **Aquacorde**, before the shop that heals; **Pokémon Village**, at the bridge by the way in (not a landing place in the source; the plan wants every town on the map).
In the source FLY comes with RAMOS's badge. A visitor brings the move along, and it only reaches towns already seen, so nothing breaks if it works from the start: it goes round no choke point, and in Lumiose it lands in the south half.

## 15. Unsure, and thin
**Unsure** (the pages disagreed or were silent):
- **Sizes**: only Fire Ash's are measured, and they follow the cartoon. The rest are judged from pictures and from the walk.
- Lumiose: which side first opens the gate to Route 16 in the source (ours is decided: see **Choke points**, 12 and 14); the prices of the south CENTER's TMs; the top price of the Mega Stones; TM54 at 20 or 30 species seen; which guests are in the hotel on which day.
- What blocks the beach of Route 8 before the fossils in the source (ours is decided: see **Choke points**, 5). On which side of Route 7's river the chateau's door is.
- Reflection Cave: whether there is a fourth floor at all, and what is on it. Winding Woods: how the glades join (no source tells it).
- Anistar: the sundial's headland east or west. Kiloude: its station south or west.
- Levels where two sources differ: the rival's ABSOL at the factory (37, 38 or 39), ALTARIA in Victory Road (57 or 58), the rival's team in Kiloude, SURF in Couriway (57-59 or 44-46), BATTLE GIRL HAILEY's MEDICHAM in Terminus Cave (49 or 48), a few on Route 8. Where they do, the place's own list is the first source's.
- The Good Rod's shares: 70 and 30 here, 65 and 35 in another source.
- The Battle Chateau's writs: the two sources price them differently, and the blue one lowers levels by 5 or by 10.
- How many meetings make the legendary bird settle (about 11 in one source). TEAM FLARE's price of five million is from general knowledge.
- Whether MYSTERIOUS SISTERS ACHLYS and EOS on Route 16 are a true triple fight: they have two POKéMON between them, and the like pairs on Route 15 turned out to be plain doubles.

**Thin** (little to go on; ours to invent):
- What townspeople say and who lives in the plain houses, everywhere; the pages name only those who give something.
- Insides: hotels above the lobby, the museum's pictures, the Press, the lab's lower floors, houses in Kiloude.
- Exact paths of Victory Road's rooms, Terminus Cave, Frost Cavern's ice floors, the factory's belts, the Labs' arrows and Wulfric's floors: the kind of puzzle is clear, the tiles are not. Draw our own.
- Route 1, Sea Spirit's Den, Chamber of Emptiness, Unknown Dungeon: there is really almost nothing there.
- Weather by day and the French names' signs were not looked into. Each town has a tune of its own in the original.

## 16. Pages used
All read in December 2026; facts only, retold.
- **serebii.net**, Pokéarth Kalos: the index and the pages for ambrettetown, anistarcity, aquacordetown, azurebay, battlechateau, battlemaison, camphriertown, chamberofemptiness, connectingcave, coumarinecity, couriwaytown, cyllagecity, dendemilletown, flarecafe, frostcavern, geosengetown, glitteringcave, kalospowerplant, kiloudecity, laverrecity, losthotel, lysandrelabs, parfumpalace, pokeballfactory, pokemonleague, pokemonvillage, reflectioncave, route1 to route22, santalunecity, santaluneforest, seaspiritsden, shalourcity, snowbellecity, teamflarehq, terminuscave, towerofmastery, vanivilletown, victoryroad.
- **serebii.net/xy/**: attractions, az, battlechateau, battleinstitute, berryfields, cafe, characters, dailyevent, elitefour, exclusives, fishchain, friendsafari, gift, gyms, holocaster, hordes, ingametrade, interactable, inverse, juiceshoppe, legendary, looker, lumiosestyle, megaevolutions, movetutor, opowers, photospots, pokeradar, restaurants, ribbons, rideablepokemon, rocktrash, rollerskates, skybattles, supertraining, teamflare, tmhm.
- **thonky.com/pokemon-x-y/**: the whole walkthrough, place by place; also the style guide, the LOOKER story, Mega Evolutions, the list of places, after the League.
- **pokemondb.net/location** (the list only). Search summaries for Lumiose's shape, the legendary birds, the Friend Safari and the Mega Stones (among them projectpokemon.org and rankedboost.com).
- Refused automatic reading and so not used: Bulbapedia, StrategyWiki, Fandom, gamesbeat. Serebii's newer Lumiose pages describe another game (Legends: Z-A) and were left out.
- Fire Ash's own map files.

### The third pass (29 December 2026)
The list of places was held against PokémonDB's (61 entries; none missing here) and the joins read from both sides. More than 30 facts were taken at random (all eight leaders, their types, badges and teams, the League, wild lists, cave joins) and agreed. The item lists were written afresh in our own words and sorted by how each thing is got. Section 14 and the decisions at the top are new.

### The second pass (29 December 2026)
Read to check the notes, and not used by the first pass:
- **pokewiki.de**: the list of Kalos's places; the pages of the towns and cities; Routes 4, 8, 9, 14, 15, 16, 20, 21; Glittering Cave, Reflection Cave, Terminus Cave, Victory Road, Frost Cavern, Tower of Mastery, TEAM FLARE's base, Lost Hotel, Azure Bay, Power Plant, Poké Ball Factory, Battle Chateau, Pokémon Village.
- **wikidex.net**: the list of places; towns; Lysandre Labs; Pokémon Village; Route 20.
- **pokepedia.fr**: the list of places only.
- Bulbapedia only through search summaries.

**Corrected:** Super Potion 700; Awakening 250; the hotel in Geosenge is the Marine Snow; the HEX MANIAC in Anistar has TM90 and TM32, not TM92; BLACK BELT RICARDO's HARIYAMA is 52; the rival's starter is strong against yours, not weak to it; SHUCKLE under the rocks is 5%, not 10%; the fishing lists that did not add up to 100; Lumiose's gates and the order of its plazas; Alakazite and the Earth Plate on B2F; TM97 on Route 15; the writs' prices; the Route 15 pairs are doubles; Pokémon Village lies south-west of the woods; no road on foot between Coumarine's halves.

**Filled in:** what each badge adds to the Mart; what blocks Route 4; EEVEE's form for each rival; the rival's teams as a partner on Route 7 and in Glittering Cave; AZ's team and looks; BASCULIN's stripes; TM79; the Maison's points; which Fire Ash map is the CENTER in eight towns; items missing in Vaniville, Camphrier, Route 9, Glittering Cave, Route 14, the factory, Dendemille and Couriway.

**Checked and right:** the 59 places; how every place joins its neighbours; the trainers' teams in the caves and buildings listed above; the gyms of Lumiose and Snowbelle; the Labs' fourteen fights.
