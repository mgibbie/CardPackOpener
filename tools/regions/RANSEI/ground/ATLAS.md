# The atlas of Ransei

Written by `tools/regions/RANSEI/ground/atlas_make.py`; do not edit. Sizes and places in tiles (a screen is 15 x 10).

81 maps, 32 under the sky and 49 inside, on 73 plans; 24 joins, 59 doors, 14 necks for 6 chokes, 33 sets.

## Ways that wait for land without maps

- `ash-bridge`: RanseiIgnis, up 29 to 31, worn stone slabs; after `pugilis` to R09 Ash Bridge. the north gate, along the crater's side
- `pugilis-south`: RanseiReedRoadNorth, up 11 to 13, worn stone slabs; after `None` to Pugilis. the causeway into PUGILIS
- `shoals`: RanseiReedRoadSouth, right 9 to 11, water; after `cragspur` to R49 Rainbow Shoals. the boat stage, the one gap in the reef
- `violight-south`: RanseiOrchardBridge, up 8 to 10, worn stone slabs; after `None` to Violight. asphalt with yellow studs, the first lamps of VIOLIGHT

## Chokes

- 1 `raid`: Aurora `choke-raid` (3 wide, border): AURORA's own guards bar the north gate while raiders are about; Aurora `choke-raid-farm` (3 wide, border): the same guards at the farm gate
- 2 `ignis`: Aurora `choke-ignis-west` (3 wide, border): the west gate, barred until the IGNIS CREST; Aurora `choke-ignis-ravine` (3 wide, border): the gate to the ravine, barred until the IGNIS CREST; Ignis `choke-ignis` (3 wide, border): HIDEYOSHI's spearmen in the west gatehouse; Ignis `choke-ignis-lift` (1 wide, door): the chain lift, locked until the crest is held
- 3 `greenleaf`: Aurora `choke-greenleaf-south` (3 wide, border): the south gate, barred until the GREENLEAF CREST; Greenleaf `choke-greenleaf` (3 wide, border): a hedge grown shut over the arch; MOTONARI's gardener has the only shears
- 4 `fontaine`: OrchardRoad `choke-fontaine` (3 wide, border): the toll gate: a tame ONIX lies across the road; Fontaine `choke-fontaine-arch` (3 wide, border): the arch of falling water, too strong to pass; Ignis `choke-fontaine-ignis` (3 wide, border): the east gate beyond the lava bridge, barred until the FONTAINE CREST
- 7 `pugilis`: Ignis `choke-pugilis-north` (3 wide, border): the north gate, barred until the PUGILIS CREST; ReedRoadSouth `choke-pugilis-toll` (3 wide, border): the toll gate on the boardwalk, stakes through the water to both banks
- 10 `cragspur`: ReedRoadSouth `choke-cragspur-stage` (3 wide, border): a chain across the boat stage, the one gap in the reef

## The sets

All drawn by tools/ransei_tiles, which also writes their tables, tools/mapkit/sheets/ransei_*.json. `python -B tools/mapkit letters` and `stamps` show what each has.

- `RanseiAurora`: AURORA: the white castle with its wall and gates, houses under slate and straw, rice in water, rows of crops, pines. On it: Aurora, AuroraCastle_Court.
- `RanseiAuroraFarm`: the farms of AURORA: a red barn, rows of crops, rice in water, log fences, hay. On it: AuroraFarm.
- `RanseiAuroraRavine`: the ravine of AURORA: steps of warm rock, falls, red flowers, flat stones over the stream. On it: AuroraRavine.
- `RanseiPaddyRoad`: the road from AURORA to IGNIS: rice and dykes, a bridge of red posts, ash and warm rock. On it: PaddyRoad.
- `RanseiHedgerowRoad`: the road between AURORA and GREENLEAF: gold grass, clipped hedges, figures cut from them, a brook. On it: HedgerowRoad.
- `RanseiWeirRoad`: the weir between AURORA and FONTAINE: slabs in shallow water, seven stone beasts. On it: WeirRoad.
- `RanseiInAurora`: the castle of AURORA inside: white plaster, pale boards, red and gold. On it: AuroraCastle_Hall, AuroraCastle_Lord.
- `RanseiAuroraField`: the hay field before AURORA's keep: mown grass, ploughed earth, log fences. On it: AuroraCastle_Field.
- `RanseiInHomes`: homes and lodges: straw mats, dark posts, paper lamps, hearths. On it: Aurora_Lodge, Aurora_Mill, Aurora_Farmhouse, Aurora_SoldiersHouse, AuroraFarm_Hayloft, Ignis_Lodge, Ignis_MysterySprings, Ignis_PagesHouse, Ignis_Glassblower.
- `RanseiInShops`: what every kingdom has: a shop, a bank, a smith, PONIGIRI. On it: Aurora_Shop, Aurora_Ponigiri, Aurora_Smith, Aurora_Bank, Ignis_Shop, Ignis_Ponigiri, Ignis_Bank, Greenleaf_Ponigiri, Greenleaf_Bank, Fontaine_Shop, Fontaine_Ponigiri, Fontaine_Bank.
- `RanseiMine`: plain caves: old diggings, hollows behind falls, a ship's hold. On it: AuroraRavine_FallCave, Greenleaf_GoldMine, OldCoast_WreckHold, FontaineRavine_SeaCave.
- `RanseiIgnis`: IGNIS: the keep of black wood and gold, the stair with the red carpet, a cone that runs over, the black bridge, olives. On it: Ignis.
- `RanseiCinderCauseway`: the causeway of cooled lava between IGNIS and GREENLEAF: black pillows, cracks with fire in them, the Half Tree. On it: CinderCauseway.
- `RanseiInIgnis`: the castle of IGNIS inside. On it: IgnisCastle_Hall, IgnisCastle_Lord.
- `RanseiIgnisField`: the battlefield of IGNIS: a cross of black rock in a lake of lava. On it: IgnisCastle_Court, IgnisCastle_Field.
- `RanseiIgnisCave`: the caves under IGNIS: pale rock, a lake of lava, hot springs. On it: IgnisCave_1F, IgnisCave_B1F.
- `RanseiSkyRock`: slabs in a red sky round a pink crystal, ways of light. On it: IgnisFloatingRock.
- `RanseiGreenleaf`: GREENLEAF: the keep under its green dome, clipped hedges, pale flags, the hollow stump, a pool with lotus. On it: Greenleaf, Greenleaf_Woodlands.
- `RanseiOrchardRoad`: the road N from GREENLEAF: pears in rows, a keeper's house, a wood, the toll gate. On it: OrchardRoad.
- `RanseiOrchardBridge`: the long bridge between GREENLEAF's wood and VIOLIGHT: lamps, grey road. On it: OrchardBridge.
- `RanseiOldCoast`: the old coast: a cliff with pines, sand, three huts, a ship's ribs, a square rock with a hole. On it: OldCoastWest, OldCoastEast.
- `RanseiGreenleafFarm`: the farm of GREENLEAF: tea on three steps, a house of glass, white sand and palms. On it: GreenleafFarm.
- `RanseiGreenleafRavine`: the ravine of GREENLEAF: fern, moss, a stream, a rope bridge. On it: GreenleafRavine.
- `RanseiInGreenleaf`: the castle of GREENLEAF inside. On it: GreenleafCastle_Hall, GreenleafCastle_Lord.
- `RanseiGreenleafField`: the court under the dome and the battlefield of GREENLEAF: pale flags, palms, knolls, a bridge of vine. On it: GreenleafCastle_Court, GreenleafCastle_Field.
- `RanseiInGardens`: homes of GREENLEAF, FONTAINE and the coast between: flowers, pages, nets, a ship. On it: Greenleaf_Lodge, Greenleaf_GardenersHouse, Greenleaf_Bookbinder, Greenleaf_Stump, GreenleafFarm_SeedHouse, OrchardRoad_KeepersHouse, OrchardRoad_TollHouse, OldCoastEast_NetLoft, OldCoastEast_CooksHut, OldCoastEast_OldLadysHut, Fontaine_Lodge, Fontaine_Boatbuilder, Fontaine_InstrumentMaker, FontaineFarm_SluiceHouse.
- `RanseiFontaine`: FONTAINE: the white keep with two falls, slabs over shallow water, red bridges, the round fountain. On it: Fontaine.
- `RanseiFallsRoad`: the road of falls N of FONTAINE: a green cliff, fords, the sea, a red gate on a rock. On it: FallsRoadNorth, FallsRoadSouth.
- `RanseiReedRoad`: the road through the reeds: boardwalks over brackish water, a causeway with champions of stone. On it: ReedRoadNorth, ReedRoadSouth.
- `RanseiFontaineFarm`: the farm of FONTAINE: a chequer of water, rice and lotus, dykes between. On it: FontaineFarm.
- `RanseiFontaineRavine`: the ravine of FONTAINE: five pools one under the other, a cave by the sea. On it: FontaineRavine.
- `RanseiInFontaine`: the castle of FONTAINE inside. On it: FontaineCastle_Hall, FontaineCastle_Lord.
- `RanseiFontaineField`: the court with the long basin and the battlefield with the river of FONTAINE. On it: FontaineCastle_Court, FontaineCastle_Field.

## Choices that are the owner's, and what stands here

- a court behind every castle gate: the plan has gate hall, battlefield and lord's room; a court after the picture of each castle stands between hall and field.

## Left out

- a harbour in AURORA: the plan has none; the captain sits on the beach.

## The maps, one sitting after the other

A line that begins with "wild:" says where grass, sand, trees, ore and water must lie; who lives in them is in the tables of `Plans/regions/RANSEI.md` in the section of each land.

### A1. AURORA

- **RanseiAurora** (village, 40 x 40, `RanseiAurora`). Remember: a white castle under blue-black roofs, and rice up to its walls. Shape: a yard with a well below the castle, four lanes from it over the dykes; a round green hill in the NW, shingle in the SW.
  - joins: up to AURORA_FARM, 7 to 9, offset -20, trodden earth; up to PADDY_ROAD, 29 to 31, offset 20, trodden earth; right to AURORA_RAVINE, 21 to 23, offset -20, trodden earth; left to HEDGEROW_ROAD, 9 to 11, offset 0, trodden earth; down to WEIR_ROAD, 29 to 31, offset 20, trodden earth
  - doors: `castle-door` to AURORA_CASTLE_HALL `mat`; `lodge-door` to AURORA_LODGE `mat`; `shop-door` to AURORA_SHOP `mat`; `ponigiri-door` to AURORA_PONIGIRI `mat`; `smith-door` to AURORA_SMITH `mat`; `bank-door` to AURORA_BANK `mat`; `mill-door` to AURORA_MILL `mat`; `farmhouse-door` to AURORA_FARMHOUSE `mat`; `soldiers-house-door` to AURORA_SOLDIERS_HOUSE `mat`
  - holds: the castle on its low terrace in the NE, a white wall and a gatehouse before it; the yard with the well and the red banner (18-24, 16-21); lodge, shop, rice-ball shop, smith, bank, the mill with its wheel, a farmhouse, the old soldier's house; paddies between the lanes, ditches one tile wide; the round hill with one pine and a bench in the NW; the shingle beach in the SW: an upturned boat, the captain on his bench; RARE CANDY on the hill, GREAT BALL x3 behind the mill; hidden LUCKY COIN, SILK SCARF
  - spots: `captain`, `choke-greenleaf-south`, `choke-ignis-ravine`, `choke-ignis-west`, `choke-raid`, `choke-raid-farm`, `fly-landing`, `lodge`, `oichi`, `scholar`, `wake`
  - seams: OLD_COAST_EAST: the sea off AURORA's shingle
- **RanseiAuroraCastle_Court** (roof, 30 x 24, `RanseiAurora`). Remember: a zigzag of white wall round a yard of raked sand. Shape: a yard the wall folds round three times, the keep's foot along its N side.
  - doors: `field-door` to AURORA_CASTLE_FIELD `way-in`; `hall-door` to AURORA_CASTLE_HALL `court-door`
  - holds: the gate of the hall in the S, the way to the field in the W; raked sand, the folded wall, pines, two banners
- **RanseiAuroraCastle_Field** (roof, 24 x 20, `RanseiAuroraField`). Remember: hay stacked as high as a house, and nobody's side yet. Shape: a mown field between log fences, hay in heaps.
  - doors: `lord-door` to AURORA_CASTLE_LORD `mat`; `way-in` to AURORA_CASTLE_COURT `field-door`
  - holds: log fences, hay in heaps, room for a double battle; the way in at the S, the keep's side door in the N
  - spots: `oichi`, `raiders`

### A3. the rooms of AURORA

- **RanseiAuroraCastle_Hall** (hall, 15 x 14, `RanseiInAurora`). Remember: a gate hall with the colours of AURORA hung from its beams, a statue at either hand.
  - doors: `court-door` to AURORA_CASTLE_COURT `hall-door`; `mat` to AURORA `castle-door`
  - holds: two guards, banners, a statue pair, the door to the court in the N
- **RanseiAuroraCastle_Lord** (hall, 15 x 12, `RanseiInAurora`). Remember: an empty dais, and a cushion on it that nobody has sat on for years.
  - doors: `mat` to AURORA_CASTLE_FIELD `lord-door`
  - holds: the dais with the lord's cushion, a painted screen, the page
  - spots: `page`, `seat`
- **RanseiAurora_Lodge** (house, 15 x 10, `RanseiInHomes`). Remember: an old couple who have waited all day to see the new lord.
  - doors: `mat` to AURORA `lodge-door`
  - holds: a counter with the healer, mats with a low table, the PC in an alcove
- **RanseiAurora_Mill** (house, 11 x 9, `RanseiInHomes`). Remember: the great cogs of the mill turning behind the flour sacks.
  - doors: `mat` to AURORA `mill-door`
  - holds: cogs, sacks, the miller
- **RanseiAurora_Farmhouse** (house, 11 x 9, `RanseiInHomes`). Remember: five bowls of rice round one hearth, and a sixth for the MEOWTH.
  - doors: `mat` to AURORA `farmhouse-door`
  - holds: a hearth and six bowls
- **RanseiAurora_SoldiersHouse** (house, 11 x 9, `RanseiInHomes`). Remember: a helmet on a stand, polished every day for nobody.
  - doors: `mat` to AURORA `soldiers-house-door`
  - holds: the helmet, a low table
- **RanseiAuroraFarm_Hayloft** (house, 11 x 9, `RanseiInHomes`, opens after step 1). Remember: a ladder into the hay, and sun through every crack of the boards.
  - doors: `mat` to AURORA_FARM `barn-door`
  - holds: hay, a ladder, MIRACLE SEED

### A4. what all kingdoms have

- **RanseiAurora_Shop** (house, 11 x 9, `RanseiInShops`). Remember: a clerk, and a sack beside him bigger than he is.
  - doors: `mat` to AURORA `shop-door`
  - holds: counter, shelves, the sack
- **RanseiAurora_Ponigiri** (house, 11 x 9, `RanseiInShops`). Remember: a rice ball as big as a child under a glass bell.
  - doors: `mat` to AURORA `ponigiri-door`
  - holds: counter, rice pots, MUNCHLAX
- **RanseiAurora_Smith** (house, 11 x 9, `RanseiInShops`). Remember: a furnace of brick with a mouth like a beast.
  - doors: `mat` to AURORA `smith-door`
  - holds: furnace, anvil, bench
- **RanseiAurora_Bank** (house, 11 x 9, `RanseiInShops`). Remember: a strongbox behind bars, and two scales that never quite agree.
  - doors: `mat` to AURORA `bank-door`
  - holds: counter, scales, strongbox

### A2. the farm, the ravine and the first road

- **RanseiAuroraFarm** (field, 40 x 40, `RanseiAuroraFarm`, opens after step 1). Remember: a scarecrow in a lord's armour. Shape: a loop round a barn, four plots in its corners, a pond in the NE.
  - joins: down to AURORA, 27 to 29, offset 20, trodden earth
  - doors: `barn-door` to AURORA_FARM_HAYLOFT `mat`
  - holds: the barn in the middle, a loop round it, four plots; the scarecrow in armour in the W plot; MIRACLE SEED in the loft, ORAN trees; hidden BIG MUSHROOM; wild: two plots of tall crops, tall grass by the pond; the pond for SURF
  - seams: PADDY_ROAD: a ditch with pines on both banks; HEDGEROW_ROAD: pines
- **RanseiAuroraRavine** (field, 20 x 60, `RanseiAuroraRavine`, opens after step 2). Remember: two falls into one green pool between steps of rock. Shape: a crack in the hills that climbs N on three ledges, a stream down its middle, a pool at the head.
  - joins: left to AURORA, 41 to 43, offset 20, trodden earth
  - doors: `fall-cave` to AURORA_RAVINE_FALL_CAVE `way-out`
  - holds: in from the W at row 42, the path N on three ledges, over the stream twice on flat stones; the pool (5-14, 8-16) under two falls, the cave behind the larger; MYSTIC WATER, HYPER POTION; hidden HEART SCALE; wild: grass on every ledge, water
  - seams: PADDY_ROAD: the wall of the ravine; FALLS_ROAD_NORTH: the green cliff, its top wooded
- **RanseiPaddyRoad** (field, 20 x 60, `RanseiPaddyRoad`, opens after step 1). Remember: a bridge of red posts, one end of it burnt black. Shape: dykes between rice in the S, a strait with a bridge, ash and warm rock in the N.
  - joins: down to AURORA, 9 to 11, offset -20, trodden earth; up to IGNIS, 8 to 10, offset 0, cream rock
  - holds: rice with dykes in the S third, the strait and the bridge (rows 26-32), ash and rock in the N; the soldiers' tent with a fire; POTION x2, POKé BALL x5; hidden ORAN BERRY in the haystack, BURN HEAL; wild: grass on both banks, water
  - spots: `koroku`, `nagayasu`, `naoshige`
  - seams: AURORA_FARM: a ditch with pines on both banks; AURORA_RAVINE: the wall of the ravine
- **RanseiAuroraRavine_FallCave** (cave, 20 x 15, `RanseiMine`, opens after step 2). Remember: a curtain of falling water seen from behind.
  - doors: `way-out` to AURORA_RAVINE `fall-cave`
  - holds: the back of the fall; a wall in the N that is a door after the ending
  - spots: `ruins-door`

### B1. IGNIS

- **RanseiIgnis** (village, 40 x 40, `RanseiIgnis`, opens after step 1). Remember: a red carpet up twelve broad steps to a keep of black wood and gold. Shape: a terrace with torches half way up, the keep over it in the NW, a river of lava from the cone in the NE.
  - joins: down to PADDY_ROAD, 8 to 10, offset 0, cream rock; left to CINDER_CAUSEWAY, 29 to 31, offset 20, cream rock; right to REED_ROAD_SOUTH, 19 to 21, offset 0, trodden earth
  - doors: `castle-door` to IGNIS_CASTLE_HALL `mat`; `lodge-door` to IGNIS_LODGE `mat`; `shop-door` to IGNIS_SHOP `mat`; `ponigiri-door` to IGNIS_PONIGIRI `mat`; `bank-door` to IGNIS_BANK `mat`; `mystery-springs-door` to IGNIS_MYSTERY_SPRINGS `mat`; `pages-house-door` to IGNIS_PAGES_HOUSE `mat`; `glassblower-door` to IGNIS_GLASSBLOWER `mat`; `cave-mouth` to IGNIS_CAVE_1F `way-out`; `chain-lift` to IGNIS_FLOATING_ROCK `way-out`
  - holds: the stair of twelve steps with the red carpet, the terrace with torches, the keep in the NW; the cone in the NE, the lava river, one black bridge (22-25, 18-20); lodge, shop, rice-ball shop, bathhouse, bank, the pages' house, the glassblower; the olive wood in the SE; FIRE STONE, CHARCOAL; hidden RAWST BERRY, SOFT CLAY
  - spots: `choke-fontaine-ignis`, `choke-ignis`, `choke-ignis-lift`, `choke-pugilis-north`, `fly-landing`, `lodge`
- **RanseiCinderCauseway** (field, 100 x 20, `RanseiCinderCauseway`, opens after step 2). Remember: the Half Tree, green on one side and burnt on the other. Shape: three wide bends of cooled black lava across the sea.
  - joins: right to IGNIS, 9 to 11, offset -20, cream rock; left to ORCHARD_ROAD, 6 to 10, offset 0, cream rock
  - holds: cooled lava between rock stacks, steam from cracks; the Half Tree with the border stone; grass from the W; RED SHARD, HYPER POTION; hidden STARDUST; wild: grass in the W half, water
- **RanseiIgnisCastle_Court** (roof, 30 x 24, `RanseiIgnisField`, opens after step 1). Remember: flame in iron bowls along a red bridge. Shape: a bridge over a moat of lava between two terraces.
  - doors: `field-door` to IGNIS_CASTLE_FIELD `way-in`; `hall-door` to IGNIS_CASTLE_HALL `court-door`
  - holds: a moat of lava, the red bridge, fire bowls
- **RanseiIgnisCastle_Field** (roof, 30 x 24, `RanseiIgnisField`, opens after step 1). Remember: pillars of lava that rise and sink on a cross of rock. Shape: a cross of black rock in a lake of lava, a terrace at its far end.
  - doors: `lord-door` to IGNIS_CASTLE_LORD `mat`; `way-in` to IGNIS_CASTLE_COURT `field-door`
  - holds: the cross of rock, pillars, four cold-water jars, the far terrace

### B2. the cave and the rock of IGNIS

- **RanseiIgnisCave_1F** (cave, 30 x 30, `RanseiIgnisCave`, opens after step 1). Remember: an island of rock in a lake of lava.
  - doors: `down` to IGNIS_CAVE_B1F `up`; `way-out` to IGNIS `cave-mouth`
  - holds: a ring round a lake of lava, an island (RED SHARD); a side room behind boulders: HEAT ROCK; hidden STARDUST x2; wild: the floor
- **RanseiIgnisCave_B1F** (cave, 25 x 20, `RanseiIgnisCave`, opens after step 1). Remember: two hot springs in the dark, and a door of bronze.
  - doors: `up` to IGNIS_CAVE_1F `down`
  - holds: two springs, the bronze door in the N; wild: the floor
  - spots: `bronze-door`
- **RanseiIgnisFloatingRock** (roof, 30 x 30, `RanseiSkyRock`, opens after step 2). Remember: a pink crystal that hangs in a red sky. Shape: five slabs in the air, joined by nothing but light.
  - doors: `way-out` to IGNIS `chain-lift`
  - holds: five slabs, seven pairs of plates, the crystal on one, FLAME ORB on the last; wild: the slabs

### B3. the rooms of IGNIS

- **RanseiIgnisCastle_Hall** (hall, 15 x 14, `RanseiInIgnis`, opens after step 1). Remember: a gate hall with the colours of IGNIS hung from its beams, a statue at either hand.
  - doors: `court-door` to IGNIS_CASTLE_COURT `hall-door`; `mat` to IGNIS `castle-door`
  - holds: two guards, torches, the door to the court
- **RanseiIgnisCastle_Lord** (hall, 15 x 12, `RanseiInIgnis`, opens after step 1). Remember: a wall of gourds, one for every battle won.
  - doors: `mat` to IGNIS_CASTLE_FIELD `lord-door`
  - holds: the dais, the gourds
  - spots: `lord`
- **RanseiIgnis_Lodge** (house, 15 x 10, `RanseiInHomes`, opens after step 1). Remember: a traveller boiling an egg in the bath water.
  - doors: `mat` to IGNIS `lodge-door`
  - holds: counter, mats, PC
- **RanseiIgnis_MysterySprings** (hall, 15 x 12, `RanseiInHomes`, opens after step 1). Remember: a red curtain and a blue one, and steam under both.
  - doors: `mat` to IGNIS `mystery-springs-door`
  - holds: two curtains, a bath of stone, an attendant
- **RanseiIgnis_PagesHouse** (house, 11 x 9, `RanseiInHomes`, opens after step 1). Remember: three beds and two lines drawn across the floor.
  - doors: `mat` to IGNIS `pages-house-door`
  - holds: three beds, two lines
- **RanseiIgnis_Glassblower** (house, 11 x 9, `RanseiInHomes`, opens after step 1). Remember: flutes of ash glass that ring when the door shuts.
  - doors: `mat` to IGNIS `glassblower-door`
  - holds: an oven, a shelf of flutes

### B4. the shops of the south-west

- **RanseiIgnis_Shop** (house, 11 x 9, `RanseiInShops`, opens after step 1). Remember: a clerk, and a sack beside him bigger than he is.
  - doors: `mat` to IGNIS `shop-door`
  - holds: counter
- **RanseiIgnis_Ponigiri** (house, 11 x 9, `RanseiInShops`, opens after step 1). Remember: a rice ball as big as a child under a glass bell.
  - doors: `mat` to IGNIS `ponigiri-door`
  - holds: counter
- **RanseiIgnis_Bank** (house, 11 x 9, `RanseiInShops`, opens after step 1). Remember: a strongbox behind bars, and two scales that never quite agree.
  - doors: `mat` to IGNIS `bank-door`
  - holds: counter
- **RanseiGreenleaf_Ponigiri** (house, 11 x 9, `RanseiInShops`, opens after step 2). Remember: a rice ball as big as a child under a glass bell.
  - doors: `mat` to GREENLEAF `ponigiri-door`
  - holds: counter
- **RanseiGreenleaf_Bank** (house, 11 x 9, `RanseiInShops`, opens after step 2). Remember: a strongbox behind bars, and two scales that never quite agree.
  - doors: `mat` to GREENLEAF `bank-door`
  - holds: counter
- **RanseiFontaine_Shop** (house, 11 x 9, `RanseiInShops`, opens after step 3). Remember: a clerk, and a sack beside him bigger than he is.
  - doors: `mat` to FONTAINE `shop-door`
  - holds: counter
- **RanseiFontaine_Ponigiri** (house, 11 x 9, `RanseiInShops`, opens after step 3). Remember: a rice ball as big as a child under a glass bell.
  - doors: `mat` to FONTAINE `ponigiri-door`
  - holds: counter
- **RanseiFontaine_Bank** (house, 11 x 9, `RanseiInShops`, opens after step 3). Remember: a strongbox behind bars, and two scales that never quite agree.
  - doors: `mat` to FONTAINE `bank-door`
  - holds: counter

### A5. west and south of AURORA

- **RanseiHedgerowRoad** (field, 60 x 20, `RanseiHedgerowRoad`, opens after step 2). Remember: a hedge cut like a SNIVY. Shape: an S round two square hedges, a brook with a bridge between them.
  - joins: right to AURORA, 9 to 11, offset 0, trodden earth; left to GREENLEAF, 8 to 10, offset 0, trodden earth
  - holds: two square hedges, each with a gap; the hedge cut like a SNIVY; the pedlar's cart (24, 5); the brook with a bridge at columns 36 to 42; SUPER POTION, CHERI trees; hidden TINYMUSHROOM; wild: grass round the hedges
  - seams: AURORA_FARM: pines
- **RanseiWeirRoad** (field, 20 x 40, `RanseiWeirRoad`, opens after step 3). Remember: seven stone OSHAWOTT in a row, the water pouring over their feet. Shape: a stone weir one walks along, a gravel bank half way.
  - joins: up to AURORA, 9 to 11, offset -20, trodden earth; down to FONTAINE, 8 to 10, offset 0, worn stone slabs
  - holds: the weir of stone from N to S, water over it on the W; seven stone OSHAWOTT; the gravel bank with the broken sluice, the red bridge in the S; FRESH WATER; hidden PEARL; wild: grass on the bank, water
  - seams: OLD_COAST_EAST: reeds, and deep water without a landing

### C1. GREENLEAF

- **RanseiGreenleaf** (village, 40 x 40, `RanseiGreenleaf`, opens after step 2). Remember: a castle inside a dome of glass, and a maze of hedges round it. Shape: a square maze in the middle, a ring path with the houses outside it, a hollow stump in the SW.
  - joins: up to ORCHARD_ROAD, 8 to 10, offset 0, trodden earth; right to HEDGEROW_ROAD, 8 to 10, offset 0, trodden earth; down to OLD_COAST_WEST, 29 to 31, offset 20, trodden earth; down to GREENLEAF_RAVINE, 7 to 9, offset -20, trodden earth; left to GREENLEAF_FARM, 19 to 23, offset 0, trodden earth
  - doors: `castle-door` to GREENLEAF_CASTLE_HALL `mat`; `lodge-door` to GREENLEAF_LODGE `mat`; `ponigiri-door` to GREENLEAF_PONIGIRI `mat`; `bank-door` to GREENLEAF_BANK `mat`; `gold-mine-door` to GREENLEAF_GOLD_MINE `mat`; `gardeners-house-door` to GREENLEAF_GARDENERS_HOUSE `mat`; `bookbinder-door` to GREENLEAF_BOOKBINDER `mat`; `stump-door` to GREENLEAF_STUMP `mat`; `woodlands` to GREENLEAF_WOODLANDS `way-out`
  - holds: the maze (12-29, 10-29) with four gaps, the dome and the castle in its middle; the ring path with lodge, rice-ball shop, bank, gold mine, gardener, bookbinder; the stump (3-8, 28-33), the pool with lotus, the grove in the SE; LEAF STONE, MIRACLE SEED; hidden SUN STONE, ENERGYPOWDER
  - spots: `choke-greenleaf`, `fly-landing`, `lodge`
- **RanseiGreenleafCastle_Court** (roof, 30 x 24, `RanseiGreenleafField`, opens after step 2). Remember: pale blue flags under a roof of glass, palms in tubs. Shape: a round court under the dome, a pool in its middle.
  - doors: `field-door` to GREENLEAF_CASTLE_FIELD `way-in`; `hall-door` to GREENLEAF_CASTLE_HALL `court-door`
  - holds: flags, palms, the pool, the glass overhead
- **RanseiGreenleafCastle_Field** (roof, 28 x 28, `RanseiGreenleafField`, opens after step 2). Remember: a vine that folds and unfolds over a pit. Shape: three knolls with a banner each, grass tunnels between them.
  - doors: `lord-door` to GREENLEAF_CASTLE_LORD `mat`; `way-in` to GREENLEAF_CASTLE_COURT `field-door`
  - holds: three banner posts, heaps of grass in pairs, the vine bridge
- **RanseiGreenleaf_Woodlands** (roof, 20 x 20, `RanseiGreenleaf`, opens after step 2). Remember: a ring of still light where everybody falls silent. Shape: a round glade in old trees, a spring in its middle.
  - doors: `way-out` to GREENLEAF `woodlands`
  - holds: the spring, old trees, a stone to sit on

### C2. the farm and the ravine of GREENLEAF

- **RanseiGreenleafFarm** (field, 40 x 40, `RanseiGreenleafFarm`, opens after step 2). Remember: three curved steps of tea down to white sand. Shape: three curved terraces that fall W to a beach, a glass house on the middle one.
  - joins: right to GREENLEAF, 19 to 23, offset 0, trodden earth
  - doors: `seed-house-door` to GREENLEAF_FARM_SEED_HOUSE `mat`
  - holds: tea in three curved steps; the glass house (14-22, 10-15); palms and white sand in the W; BIG ROOT, SITRUS x2; hidden PEARL; wild: grass between the tea
  - seams: GREENLEAF_RAVINE: thick wood on the gorge's rim
- **RanseiGreenleafRavine** (field, 40 x 40, `RanseiGreenleafRavine`, opens after step 2). Remember: a rope bridge over a gorge full of fern. Shape: two rims and a bottom, a stream from the fall in the S between them.
  - joins: up to GREENLEAF, 27 to 29, offset 20, trodden earth
  - holds: the rope bridge (10-28, 18), a path below and one above; the fall in the S, the hollow log; GREEN SHARD, TINYMUSHROOM x2; hidden HEAL POWDER; wild: fern on both banks, water
  - seams: GREENLEAF_FARM: thick wood on the gorge's rim; OLD_COAST_WEST: the gorge's east wall, trees on top
- **RanseiOrchardRoad** (field, 20 x 80, `RanseiOrchardRoad`, opens after step 2). Remember: pears in rows, and a ladder in every third tree. Shape: a path between orchard rows, then under trees that stand closer with every step N.
  - joins: right to CINDER_CAUSEWAY, 6 to 10, offset 0, cream rock; up to ORCHARD_BRIDGE, 8 to 10, offset 0, trodden earth; down to GREENLEAF, 8 to 10, offset 0, trodden earth
  - doors: `keeper-door` to ORCHARD_ROAD_KEEPERS_HOUSE `mat`; `toll-door` to ORCHARD_ROAD_TOLL_HOUSE `mat`
  - holds: pear trees in rows with ladders and baskets (rows 40-79), the keeper's house; the join with the causeway in the E; a wood with a fallen tree, the toll house and the toll gate in the N; GREEN SHARD, SITRUS x3; hidden BIG ROOT; wild: grass between the rows and in the wood
  - spots: `choke-fontaine`
- **RanseiOrchardBridge** (field, 20 x 40, `RanseiOrchardBridge`, opens after step 4). Remember: a long bridge that one enters by day and leaves in the evening. Shape: a wood, a bridge of forty lamps, asphalt with yellow studs.
  - joins: down to ORCHARD_ROAD, 8 to 10, offset 0, trodden earth
  - holds: the bridge (rows 22-34) with its lamps; the wood gives way to asphalt; ETHER; hidden PARLYZ HEAL; wild: grass at both ends

### C3. the rooms of GREENLEAF

- **RanseiGreenleafCastle_Hall** (hall, 15 x 14, `RanseiInGreenleaf`, opens after step 2). Remember: a gate hall with the colours of GREENLEAF hung from its beams, a statue at either hand.
  - doors: `court-door` to GREENLEAF_CASTLE_COURT `hall-door`; `mat` to GREENLEAF `castle-door`
  - holds: guards, ivy, the door to the court
- **RanseiGreenleafCastle_Lord** (hall, 15 x 12, `RanseiInGreenleaf`, opens after step 2). Remember: books on every wall, and one open on the floor.
  - doors: `mat` to GREENLEAF_CASTLE_FIELD `lord-door`
  - holds: books, a dais with a desk
  - spots: `lord`
- **RanseiGreenleaf_Lodge** (house, 15 x 10, `RanseiInGardens`, opens after step 2). Remember: a botanist with a cloth over his nose among forty flower pots.
  - doors: `mat` to GREENLEAF `lodge-door`
  - holds: counter, flower pots, PC
- **RanseiGreenleaf_GardenersHouse** (house, 11 x 9, `RanseiInGardens`, opens after step 2). Remember: the whole maze drawn on one wall, with a mark at every wrong turn.
  - doors: `mat` to GREENLEAF `gardeners-house-door`
  - holds: the map of the maze
- **RanseiGreenleaf_Bookbinder** (house, 11 x 9, `RanseiInGardens`, opens after step 2). Remember: pages hung up to dry on strings like washing.
  - doors: `mat` to GREENLEAF `bookbinder-door`
  - holds: a press, strings of pages
- **RanseiGreenleaf_Stump** (house, 9 x 9, `RanseiInGardens`, opens after step 2). Remember: a stair cut round the inside of a tree.
  - doors: `mat` to GREENLEAF `stump-door`
  - holds: the stair, a window, MIRACLE SEED
- **RanseiGreenleafFarm_SeedHouse** (house, 11 x 9, `RanseiInGardens`, opens after step 2). Remember: a thousand seedlings under glass, each with a name.
  - doors: `mat` to GREENLEAF_FARM `seed-house-door`
  - holds: tables of seedlings

### C5. huts by the road, and the mine

- **RanseiGreenleaf_GoldMine** (cave, 20 x 15, `RanseiMine`, opens after step 2). Remember: rails that end before three cracked walls.
  - doors: `mat` to GREENLEAF `gold-mine-door`
  - holds: rails, three walls for ROCK SMASH, one NUGGET a day
- **RanseiOrchardRoad_KeepersHouse** (house, 11 x 9, `RanseiInGardens`, opens after step 2). Remember: a bowl of pears on a table with four different chairs.
  - doors: `mat` to ORCHARD_ROAD `keeper-door`
  - holds: a table, four chairs, pears
- **RanseiOrchardRoad_TollHouse** (house, 9 x 8, `RanseiInGardens`, opens after step 2). Remember: a tall pile of stamped tickets that nobody came to fetch.
  - doors: `mat` to ORCHARD_ROAD `toll-door`
  - holds: a desk, the tickets
- **RanseiOldCoastEast_NetLoft** (house, 9 x 8, `RanseiInGardens`, opens after step 3). Remember: a net so long that it goes three times round the room.
  - doors: `mat` to OLD_COAST_EAST `net-loft-door`
  - holds: the net
- **RanseiOldCoastEast_CooksHut** (house, 9 x 8, `RanseiInGardens`, opens after step 3). Remember: a pan wide enough for a MAGIKARP.
  - doors: `mat` to OLD_COAST_EAST `cook-door`
  - holds: the pan
- **RanseiOldCoastEast_OldLadysHut** (house, 9 x 8, `RanseiInGardens`, opens after step 3). Remember: cotton in every corner, and two eyes in one heap of it.
  - doors: `mat` to OLD_COAST_EAST `old-lady-door`
  - holds: cotton, COTTONEE

### C4. the old coast

- **RanseiOldCoastWest** (field, 50 x 60, `RanseiOldCoast`, opens after step 3). Remember: a square rock with a hole, and the sun in it. Shape: two ways one over the other, a cliff with bent pines and the beach under it.
  - joins: up to GREENLEAF, 9 to 11, offset -20, trodden earth; right to OLD_COAST_EAST, 10 to 15, offset 0, grass
  - holds: the cliff way and the beach way; the square rock with the hole; PEARL; hidden HEART SCALE x2; wild: grass on the cliff, water
  - seams: GREENLEAF_RAVINE: the gorge's east wall, trees on top
- **RanseiOldCoastEast** (field, 50 x 60, `RanseiOldCoast`, opens after step 3). Remember: the ribs of a ship in the sand. Shape: three huts in the middle where cliff and beach meet, a bay, boulders with runnels in the E.
  - joins: left to OLD_COAST_WEST, 10 to 15, offset 0, grass; right to FONTAINE, 47 to 49, offset 40, trodden earth
  - doors: `wreck` to OLD_COAST_WRECK_HOLD `way-out`; `net-loft-door` to OLD_COAST_EAST_NET_LOFT `mat`; `cook-door` to OLD_COAST_EAST_COOKS_HUT `mat`; `old-lady-door` to OLD_COAST_EAST_OLD_LADYS_HUT `mat`
  - holds: three huts (1-20, 24-36); the ribs (20-32, 44-52), the hold's way in on the sea side; boulders with runnels in the E; REVIVE; hidden BIG PEARL, RED SHARD; wild: grass above the beach, water
  - seams: AURORA: the sea off AURORA's shingle; WEIR_ROAD: reeds, and deep water without a landing; FONTAINE_FARM: reeds and deep water
- **RanseiOldCoast_WreckHold** (cave, 12 x 10, `RanseiMine`, opens after step 3). Remember: a ship's lantern still lit, and a MEOWTH that sees to it.
  - doors: `way-out` to OLD_COAST_EAST `wreck`
  - holds: WATER STONE, the diary, the lantern

### D1. FONTAINE

- **RanseiFontaine** (village, 40 x 40, `RanseiFontaine`, opens after step 3). Remember: stone figures that pour the river over a white castle. Shape: a round place with eight jets in the middle, causeways from it over shallow water, the keep in the SE.
  - joins: up to WEIR_ROAD, 8 to 10, offset 0, worn stone slabs; left to OLD_COAST_EAST, 7 to 9, offset -40, trodden earth; right to FALLS_ROAD_SOUTH, 8 to 10, offset -40, worn stone slabs; left to FONTAINE_FARM, 28 to 30, offset 20, trodden earth; down to FONTAINE_RAVINE, 9 to 11, offset 0, trodden earth
  - doors: `castle-door` to FONTAINE_CASTLE_HALL `mat`; `lodge-door` to FONTAINE_LODGE `mat`; `shop-door` to FONTAINE_SHOP `mat`; `ponigiri-door` to FONTAINE_PONIGIRI `mat`; `bank-door` to FONTAINE_BANK `mat`; `boatbuilder-door` to FONTAINE_BOATBUILDER `mat`; `instrument-maker-door` to FONTAINE_INSTRUMENT_MAKER `mat`
  - holds: the round place (12-24, 14-24) with the fountain of eight jets; the keep in the SE with water down its front into a moat; the arch of water in the E; red bridges; two OSHAWOTT of stone; lodge, two shops on stilts, the panning shallows, bank, boatbuilder, instrument maker; WATER STONE; hidden BIG PEARL, SEA INCENSE
  - spots: `choke-fontaine-arch`, `fly-landing`, `lodge`
- **RanseiFontaineCastle_Court** (roof, 30 x 24, `RanseiFontaineField`, opens after step 3). Remember: eight spouts into one long basin, and a red bridge over it. Shape: a long basin, a walk along either side.
  - doors: `field-door` to FONTAINE_CASTLE_FIELD `way-in`; `hall-door` to FONTAINE_CASTLE_HALL `court-door`
  - holds: the basin, spouts, a red bridge
- **RanseiFontaineCastle_Field** (roof, 30 x 24, `RanseiFontaineField`, opens after step 3). Remember: two dams, and a river that is high, low or gone. Shape: a river N to S through the middle, a bank on either side.
  - doors: `lord-door` to FONTAINE_CASTLE_LORD `mat`; `way-in` to FONTAINE_CASTLE_COURT `field-door`
  - holds: the river, two switches, two dams

### D2. the farm and the ravine of FONTAINE

- **RanseiFontaineFarm** (field, 40 x 40, `RanseiFontaineFarm`, opens after step 3). Remember: a chequer of water with one dry tile in its heart. Shape: dykes one tile wide in squares, a sluice house in the NE.
  - joins: right to FONTAINE, 8 to 10, offset -20, trodden earth
  - doors: `sluice-door` to FONTAINE_FARM_SLUICE_HOUSE `mat`
  - holds: dykes in a chequer, lotus ponds; the sluice house (28-32, 6-10); WAVE INCENSE, FRESH WATER x3; hidden RARE CANDY (17, 23); wild: reeds on the dykes, water
  - seams: OLD_COAST_EAST: reeds and deep water; FONTAINE_RAVINE: the ravine's wall
- **RanseiFontaineRavine** (field, 40 x 40, `RanseiFontaineRavine`, opens after step 3). Remember: five pools, each spilling into the next. Shape: a stair of five pools down to the sea, the path over every lip.
  - joins: up to FONTAINE, 9 to 11, offset 0, trodden earth
  - doors: `sea-cave` to FONTAINE_RAVINE_SEA_CAVE `way-out`
  - holds: five pools, twin falls at the head; the sea cave at the foot; hidden SHOAL SALT x2; wild: grass by the pools, water
  - seams: FONTAINE_FARM: the ravine's wall
- **RanseiFontaineRavine_SeaCave** (cave, 20 x 15, `RanseiMine`, opens after step 3). Remember: a door with a tide mark higher than your head.
  - doors: `way-out` to FONTAINE_RAVINE `sea-cave`
  - holds: the door that is dry only after the dam, RAINBOW GLASS
  - spots: `dry-door`

### D5. the rooms of FONTAINE

- **RanseiFontaineCastle_Hall** (hall, 15 x 14, `RanseiInFontaine`, opens after step 3). Remember: a gate hall with the colours of FONTAINE hung from its beams, a statue at either hand.
  - doors: `court-door` to FONTAINE_CASTLE_COURT `hall-door`; `mat` to FONTAINE `castle-door`
  - holds: guards, a runnel in the floor
- **RanseiFontaineCastle_Lord** (hall, 15 x 12, `RanseiInFontaine`, opens after step 3). Remember: a stringed thing on a stand, a window open to the falls.
  - doors: `mat` to FONTAINE_CASTLE_FIELD `lord-door`
  - holds: the dais, the instrument
  - spots: `lord`
- **RanseiFontaine_Lodge** (house, 15 x 10, `RanseiInGardens`, opens after step 3). Remember: a floor of glass, and MAGIKARP under it.
  - doors: `mat` to FONTAINE `lodge-door`
  - holds: the glass floor, counter, PC
- **RanseiFontaine_Boatbuilder** (hall, 15 x 12, `RanseiInGardens`, opens after step 3). Remember: a ship that fills the room it was built in.
  - doors: `mat` to FONTAINE `boatbuilder-door`
  - holds: the ship on its stocks
- **RanseiFontaine_InstrumentMaker** (house, 11 x 9, `RanseiInGardens`, opens after step 3). Remember: a WOOPER that holds one note.
  - doors: `mat` to FONTAINE `instrument-maker-door`
  - holds: strings, WOOPER
- **RanseiFontaineFarm_SluiceHouse** (house, 9 x 8, `RanseiInGardens`, opens after step 3). Remember: one great wheel, and a chart of every dyke.
  - doors: `mat` to FONTAINE_FARM `sluice-door`
  - holds: the wheel, the chart

### D3. the falls road

- **RanseiFallsRoadNorth** (field, 40 x 60, `RanseiFallsRoad`, opens after step 4). Remember: a bench behind the widest fall. Shape: a high ledge road over the sea, five falls that cross it as fords.
  - joins: down to FALLS_ROAD_SOUTH, 12 to 17, offset 0, grass; up to REED_ROAD_SOUTH, 10 to 15, offset 0, grass
  - holds: five falls that cross the road as fords, the bench behind the widest; MYSTIC WATER; hidden RARE CANDY; wild: grass on the ledge, water
  - seams: AURORA_RAVINE: the green cliff, its top wooded
- **RanseiFallsRoadSouth** (field, 40 x 60, `RanseiFallsRoad`, opens after step 4). Remember: a red shrine on a rock out at sea. Shape: three ramps up from an arch of water, ledges back down.
  - joins: left to FONTAINE, 48 to 50, offset 40, worn stone slabs; up to FALLS_ROAD_NORTH, 12 to 17, offset 0, grass
  - holds: three ramps, ledges, four falls; the shrine rock out at sea; SUPER POTION x2; wild: grass between the ramps, water
  - spots: `shrine`

### D4. the reed road

- **RanseiReedRoadNorth** (field, 40 x 40, `RanseiReedRoad`, opens after step 7). Remember: stone champions along a causeway, one plinth empty. Shape: a straight causeway over water, reeds to its W.
  - joins: down to REED_ROAD_SOUTH, 18 to 20, offset 0, logs and planks
  - holds: the causeway with stone champions, one plinth empty; HYPER POTION; hidden IRON; wild: reeds, water
- **RanseiReedRoadSouth** (field, 40 x 80, `RanseiReedRoad`, opens after step 4). Remember: a hut on stilts where somebody counts STARLY. Shape: boardwalks in zigzag through reeds, a reef along the E.
  - joins: down to FALLS_ROAD_NORTH, 10 to 15, offset 0, grass; up to REED_ROAD_NORTH, 18 to 20, offset 0, logs and planks; left to IGNIS, 19 to 21, offset 0, trodden earth
  - holds: boardwalks on two levels, the watch hut on stilts; the boat stage in the E at row 10, the reef; the toll gate in the N; MAX REPEL; hidden DIVE BALL; wild: reeds, water
  - spots: `choke-cragspur-stage`, `choke-pugilis-toll`
