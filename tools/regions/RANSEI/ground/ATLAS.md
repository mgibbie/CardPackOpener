# The atlas of Ransei

Written by `tools/regions/RANSEI/ground/atlas_make.py`; do not edit. Sizes and places in tiles (a screen is 15 x 10).

151 maps, 65 under the sky and 86 inside, on 134 plans; 51 joins, 105 doors, 22 necks for 9 chokes, 57 sets.

## Ways that wait for land without maps

- `shoals`: RanseiReedRoadSouth, right 9 to 11, water; after `cragspur` to R49 Rainbow Shoals. the boat stage, the one gap in the reef
- `chrysalia-stage`: RanseiChrysalia, right 12 to 14, water; after `illusio` to R47 Stack Sound. the boat stage on the E shore
- `palisade`: RanseiThornwallWest, right 14 to 16, trodden earth; after `illusio` to R15 Thornwall Road (east of the palisade). the gate in the palisade
- `shingens-gate`: RanseiBannerRoadWest, right 18 to 20, trodden earth; after `pugilis` to R23 Banner Road (east of SHINGEN's gate). SHINGEN's red gate

## Chokes

- 1 `raid`: Aurora `choke-raid` (3 wide, border): AURORA's own guards bar the north gate while raiders are about; Aurora `choke-raid-farm` (3 wide, border): the same guards at the farm gate
- 2 `ignis`: Aurora `choke-ignis-west` (3 wide, border): the west gate, barred until the IGNIS CREST; Aurora `choke-ignis-ravine` (3 wide, border): the gate to the ravine, barred until the IGNIS CREST; Ignis `choke-ignis` (3 wide, border): HIDEYOSHI's spearmen in the west gatehouse; Ignis `choke-ignis-lift` (1 wide, door): the chain lift, locked until the crest is held
- 3 `greenleaf`: Aurora `choke-greenleaf-south` (3 wide, border): the south gate, barred until the GREENLEAF CREST; Greenleaf `choke-greenleaf` (3 wide, border): a hedge grown shut over the arch; MOTONARI's gardener has the only shears
- 4 `fontaine`: OrchardRoad `choke-fontaine` (3 wide, border): the toll gate: a tame ONIX lies across the road; Fontaine `choke-fontaine-arch` (3 wide, border): the arch of falling water, too strong to pass; Ignis `choke-fontaine-ignis` (3 wide, border): the east gate beyond the lava bridge, barred until the FONTAINE CREST
- 5 `violight`: Violight `choke-violight` (3 wide, border): a fence with current in it across the foot of the grade; Violight `choke-violight-cable` (1 wide, door): the cable car, which runs for nobody without the crest
- 6 `chrysalia`: MulberryRoad `choke-chrysalia` (3 wide, border): YOSHIMOTO's giant ball, stuck fast between the ridge and the sea wall; Chrysalia `choke-chrysalia-stalk` (1 wide, door): the beanstalk, whose gardener lets up nobody without the crest
- 7 `pugilis`: Ignis `choke-pugilis-north` (3 wide, border): the north gate, barred until the PUGILIS CREST; ReedRoadSouth `choke-pugilis-toll` (3 wide, border): the toll gate on the boardwalk, stakes through the water to both banks; Violight `choke-pugilis-pylon` (3 wide, border): a pylon fallen across the cut, until YOSHIHIRO's wrestlers lift it; BannerRoadWest `choke-pugilis-gate` (3 wide, border): SHINGEN's red gate, with his men on it
- 9 `illusio`: Chrysalia `choke-illusio-stage` (3 wide, border): a chain, and KENSHIN's boats on patrol behind it; ThornwallWest `choke-illusio-palisade` (3 wide, border): the palisade, half SHINGEN's and half KENSHIN's
- 10 `cragspur`: ReedRoadSouth `choke-cragspur-stage` (3 wide, border): a chain across the boat stage, the one gap in the reef

## The sets

All drawn by tools/ransei_tiles, which also writes their tables, tools/mapkit/sheets/ransei_*.json. `python -B tools/mapkit letters` and `stamps` show what each has.

- `RanseiAurora`: AURORA: the white castle with its wall and gates, houses under slate and straw, rice in water, rows of crops, pines. On it: Aurora, AuroraCastle_Court.
- `RanseiAuroraFarm`: the farms of AURORA: a red barn, rows of crops, rice in water, log fences, hay. On it: AuroraFarm.
- `RanseiAuroraRavine`: the ravine of AURORA: steps of warm rock, falls, red flowers, flat stones over the stream. On it: AuroraRavine.
- `RanseiPaddyRoad`: the road from AURORA to IGNIS: rice and dykes, a bridge of red posts, ash and warm rock. On it: PaddyRoad, AshenPaddies.
- `RanseiHedgerowRoad`: the road between AURORA and GREENLEAF: gold grass, clipped hedges, figures cut from them, a brook. On it: HedgerowRoad, HedgerowWest.
- `RanseiWeirRoad`: the weir between AURORA and FONTAINE: slabs in shallow water, seven stone beasts. On it: WeirRoad, WeirMeadow.
- `RanseiCinderCauseway`: the causeway of cooled lava between IGNIS and GREENLEAF: black pillows, cracks with fire in them, the Half Tree. On it: CinderFields, CinderCauseway.
- `RanseiOrchardRoad`: the road N from GREENLEAF: pears in rows, a keeper's house, a wood, the toll gate. On it: PearOrchard, EveningOrchard, OrchardRoad.
- `RanseiOldCoast`: the old coast: a cliff with pines, sand, three huts, a ship's ribs, a square rock with a hole. On it: CoastWood, OldCoastPoint, OldCoastWest, OldCoastEast.
- `RanseiFallsRoad`: the road of falls N of FONTAINE: a green cliff, fords, the sea, a red gate on a rock. On it: SeaMeadows, FallsRoadNorth, FallsRoadSouth.
- `RanseiReedRoad`: the road through the reeds: boardwalks over brackish water, a causeway with champions of stone. On it: ChampionsMile, ReedRoadNorth, ReedRoadSouth.
- `RanseiInAurora`: the castle of AURORA inside: white plaster, pale boards, red and gold. On it: AuroraCastle_Hall, AuroraCastle_Lord.
- `RanseiAuroraField`: the hay field before AURORA's keep: mown grass, ploughed earth, log fences. On it: AuroraCastle_Field.
- `RanseiInHomes`: homes and lodges: straw mats, dark posts, paper lamps, hearths. On it: Aurora_Lodge, Aurora_Mill, Aurora_Farmhouse, Aurora_SoldiersHouse, AuroraFarm_Hayloft, Ignis_Lodge, Ignis_MysterySprings, Ignis_PagesHouse, Ignis_Glassblower.
- `RanseiInShops`: what every kingdom has: a shop, a bank, a smith, PONIGIRI. On it: Aurora_Shop, Aurora_Ponigiri, Aurora_Smith, Aurora_Bank, Ignis_Shop, Ignis_Ponigiri, Ignis_Bank, Greenleaf_Ponigiri, Greenleaf_Bank, Fontaine_Shop, Fontaine_Ponigiri, Fontaine_Bank, Violight_Shop, Violight_Ponigiri, Violight_Bank, Chrysalia_Shop, Chrysalia_Bank, Pugilis_Shop, Pugilis_Bank.
- `RanseiMine`: plain caves: old diggings, hollows behind falls, a ship's hold. On it: AuroraRavine_FallCave, Greenleaf_GoldMine, OldCoast_WreckHold, FontaineRavine_SeaCave, Chrysalia_GoldMine, Pugilis_GoldMine.
- `RanseiIgnis`: IGNIS: the keep of black wood and gold, the stair with the red carpet, a cone that runs over, the black bridge, olives. On it: Ignis.
- `RanseiInIgnis`: the castle of IGNIS inside. On it: IgnisCastle_Hall, IgnisCastle_Lord.
- `RanseiIgnisField`: the battlefield of IGNIS: a cross of black rock in a lake of lava. On it: IgnisCastle_Court, IgnisCastle_Field.
- `RanseiIgnisCave`: the caves under IGNIS: pale rock, a lake of lava, hot springs. On it: IgnisCave_1F, IgnisCave_B1F.
- `RanseiSkyRock`: slabs in a red sky round a pink crystal, ways of light. On it: IgnisFloatingRock, ViolightFloatingRock.
- `RanseiGreenleaf`: GREENLEAF: the keep under its green dome, clipped hedges, pale flags, the hollow stump, a pool with lotus. On it: Greenleaf, Greenleaf_Woodlands.
- `RanseiOrchardBridge`: the long bridge between GREENLEAF's wood and VIOLIGHT: lamps, grey road. On it: OrchardBridge.
- `RanseiGreenleafFarm`: the farm of GREENLEAF: tea on three steps, a house of glass, white sand and palms. On it: GreenleafFarm.
- `RanseiGreenleafRavine`: the ravine of GREENLEAF: fern, moss, a stream, a rope bridge. On it: GreenleafRavine.
- `RanseiInGreenleaf`: the castle of GREENLEAF inside. On it: GreenleafCastle_Hall, GreenleafCastle_Lord.
- `RanseiGreenleafField`: the court under the dome and the battlefield of GREENLEAF: pale flags, palms, knolls, a bridge of vine. On it: GreenleafCastle_Court, GreenleafCastle_Field.
- `RanseiInGardens`: homes of GREENLEAF, FONTAINE and the coast between: flowers, pages, nets, a ship. On it: Greenleaf_Lodge, Greenleaf_GardenersHouse, Greenleaf_Bookbinder, Greenleaf_Stump, GreenleafFarm_SeedHouse, OrchardRoad_KeepersHouse, OrchardRoad_TollHouse, OldCoastEast_NetLoft, OldCoastEast_CooksHut, OldCoastEast_OldLadysHut, Fontaine_Lodge, Fontaine_Boatbuilder, Fontaine_InstrumentMaker, FontaineFarm_SluiceHouse.
- `RanseiFontaine`: FONTAINE: the white keep with two falls, slabs over shallow water, red bridges, the round fountain. On it: Fontaine.
- `RanseiFontaineFarm`: the farm of FONTAINE: a chequer of water, rice and lotus, dykes between. On it: FontaineFarm.
- `RanseiFontaineRavine`: the ravine of FONTAINE: five pools one under the other, a cave by the sea. On it: FontaineRavine.
- `RanseiInFontaine`: the castle of FONTAINE inside. On it: FontaineCastle_Hall, FontaineCastle_Lord.
- `RanseiFontaineField`: the court with the long basin and the battlefield with the river of FONTAINE. On it: FontaineCastle_Court, FontaineCastle_Field.
- `RanseiViolight`: VIOLIGHT: the keep with its globes, houses under lightning signs, lamp towers, the power plant, the glass lift, white crystals on a shore that glows. On it: Violight.
- `RanseiPylonGap`: the cut E of VIOLIGHT: violet rock, three iron pylons and the wires between, a nest. On it: PylonGap.
- `RanseiLanternGrade`: the slope N of VIOLIGHT: hairpins in violet rock, lanterns in four colours, a candle maker's house. On it: LanternGrade.
- `RanseiInViolight`: the castle of VIOLIGHT inside. On it: ViolightCastle_Hall, ViolightCastle_Lord.
- `RanseiViolightField`: the court with two rows of lamps and the battlefield with the pillar of lightning of VIOLIGHT. On it: ViolightCastle_Court, ViolightCastle_Field.
- `RanseiInWest`: homes and lodges of the west: game machines, switches, looms, vats, a drum, a ring. On it: Violight_Lodge, Violight_Arcade, Violight_LampKeepersFlat, Violight_NightSchool, Violight_CableHouse, LanternGrade_CandleMaker, Chrysalia_Lodge, Chrysalia_Alchemist, Chrysalia_SilkHouse, Chrysalia_TeaHouse, MulberryRoad_DryersHouse, Pugilis_Lodge, Pugilis_Arena, Pugilis_OldMansHouse, Pugilis_DrumHouse, Pugilis_Bath, PugilisFarm_SleepingHall, AshBridge_PoetsNiche.
- `RanseiInPlant`: the power plant of VIOLIGHT: coils, dials, a floor of bars, the lever. On it: Violight_PowerPlant, Violight_CoilHall, Violight_BreakerRoom.
- `RanseiSkyGarden`: the sky gardens: blocks of turf in a blue sky, ways of light between them, lamps. On it: ViolightSkyGarden, ChrysaliaSkyGarden.
- `RanseiChrysalia`: CHRYSALIA: the violet keep, white gravel raked in rings, a pond under a red bridge, the alchemist's tent, the beanstalk. On it: Chrysalia.
- `RanseiMulberryRoad`: the road S of CHRYSALIA: mulberries in rows, curtains of silk, the dryers' house, the giant ball. On it: MulberryRoad.
- `RanseiThornwall`: the thorn wall: walls of bramble, a palisade half red and half white. On it: ThornwallWest.
- `RanseiCocoonPass`: the cocoon pass: a green notch, webs across it, a cocoon as big as a man. On it: CocoonPass.
- `RanseiChrysaliaRavine`: the ravine of CHRYSALIA: a stream with fords in a wood of webs and cocoons. On it: ChrysaliaRavine.
- `RanseiInChrysalia`: the castle of CHRYSALIA inside. On it: ChrysaliaCastle_Hall, ChrysaliaCastle_Lord.
- `RanseiChrysaliaField`: the court of raked gravel and the ball court of CHRYSALIA: lanes, paper screens, a bamboo pipe. On it: ChrysaliaCastle_Court, ChrysaliaCastle_Field.
- `RanseiGlowCave`: hollows where mushrooms light the rock green and blue. On it: ChrysaliaRavine_Hollow.
- `RanseiPugilis`: PUGILIS: a white keep with dark red roofs, banks of seats round a ring in a pool, champions of stone, a blue bell. On it: Pugilis.
- `RanseiWrestlersMeadow`: the wrestlers' meadow: green downs, rings worn by feet, a striped tent with jugs, a brook. On it: WrestlersMeadow.
- `RanseiAshBridge`: the ash bridge: thirty tiles of black stone over deep water. On it: AshBridge.
- `RanseiBannerRoad`: the road of banners: red cliffs, rows of banners, a red gate with two roofs. On it: BannerRoadWest.
- `RanseiPugilisPark`: the park of PUGILIS: a red beam, logs, a slide, coloured blocks, balls, a sandpit. On it: PugilisPark.
- `RanseiPugilisFarm`: the farm of PUGILIS: a field in rings, a long barn, heaps of straw with the print of a fist. On it: PugilisFarm.
- `RanseiInPugilis`: the castle of PUGILIS inside. On it: PugilisCastle_Hall, PugilisCastle_Lord.
- `RanseiPugilisField`: the court and the battlefield of PUGILIS: rings of sand, banks of seats, bells. On it: PugilisCastle_Court, PugilisCastle_Field.

## Choices that are the owner's, and what stands here

- a court behind every castle gate: the plan has gate hall, battlefield and lord's room; a court after the picture of each castle stands between hall and field.

## Left out

- a harbour in AURORA: the plan has none; the captain sits on the beach.

## The maps, one sitting after the other

A line that begins with "wild:" says where grass, sand, trees, ore and water must lie; who lives in them is in the tables of `Plans/regions/RANSEI.md` in the section of each land.

### A1. AURORA

- **RanseiAurora** (village, 40 x 40, `RanseiAurora`). Remember: a white castle under blue-black roofs, and rice up to its walls. Shape: a yard with a well below the castle, four lanes from it over the dykes; a round green hill in the NW, shingle in the SW.
  - joins: up to AURORA_FARM, 7 to 9, offset -20, trodden earth; up to PADDY_ROAD, 29 to 31, offset 20, trodden earth; right to AURORA_RAVINE, 21 to 23, offset -20, trodden earth; left to HEDGEROW_ROAD, 9 to 11, offset 0, trodden earth; down to WEIR_MEADOW, 29 to 31, offset 20, trodden earth
  - doors: `castle-door` to AURORA_CASTLE_HALL `mat`; `lodge-door` to AURORA_LODGE `mat`; `shop-door` to AURORA_SHOP `mat`; `ponigiri-door` to AURORA_PONIGIRI `mat`; `smith-door` to AURORA_SMITH `mat`; `bank-door` to AURORA_BANK `mat`; `mill-door` to AURORA_MILL `mat`; `farmhouse-door` to AURORA_FARMHOUSE `mat`; `soldiers-house-door` to AURORA_SOLDIERS_HOUSE `mat`
  - holds: the castle on its low terrace in the NE, a white wall and a gatehouse before it; the yard with the well and the red banner (18-24, 16-21); lodge, shop, rice-ball shop, smith, bank, the mill with its wheel, a farmhouse, the old soldier's house; paddies between the lanes, ditches one tile wide; the round hill with one pine and a bench in the NW; the shingle beach in the SW: an upturned boat, the captain on his bench; RARE CANDY on the hill, GREAT BALL x3 behind the mill; hidden LUCKY COIN, SILK SCARF
  - spots: `captain`, `choke-greenleaf-south`, `choke-ignis-ravine`, `choke-ignis-west`, `choke-raid`, `choke-raid-farm`, `fly-landing`, `lodge`, `oichi`, `scholar`, `wake`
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
  - seams: PADDY_ROAD: the wall of the ravine; FALLS_ROAD_NORTH: the green cliff, its top wooded; SEA_MEADOWS: the wall of the ravine, trees on top
- **RanseiPaddyRoad** (field, 20 x 60, `RanseiPaddyRoad`, opens after step 1). Remember: a bridge of red posts, one end of it burnt black. Shape: dykes between rice in the S, a strait with a bridge, ash and warm rock in the N.
  - joins: down to AURORA, 9 to 11, offset -20, trodden earth; up to ASHEN_PADDIES, 7 to 11, offset -5, cream rock
  - holds: rice with dykes in the S third, the strait and the bridge (rows 26-32), ash and rock in the N; the soldiers' tent with a fire; POTION x2, POKé BALL x5; hidden ORAN BERRY in the haystack, BURN HEAL; wild: grass on both banks, water
  - spots: `koroku`, `nagayasu`, `naoshige`
  - seams: AURORA_FARM: a ditch with pines on both banks; AURORA_RAVINE: the wall of the ravine
- **RanseiAuroraRavine_FallCave** (cave, 20 x 15, `RanseiMine`, opens after step 2). Remember: a curtain of falling water seen from behind.
  - doors: `way-out` to AURORA_RAVINE `fall-cave`
  - holds: the back of the fall; a wall in the N that is a door after the ending
  - spots: `ruins-door`

### B1. IGNIS

- **RanseiIgnis** (village, 40 x 40, `RanseiIgnis`, opens after step 1). Remember: a red carpet up twelve broad steps to a keep of black wood and gold. Shape: a terrace with torches half way up, the keep over it in the NW, a river of lava from the cone in the NE.
  - joins: down to ASHEN_PADDIES, 8 to 10, offset 4, cream rock; left to CINDER_FIELDS, 29 to 31, offset 20, cream rock; right to REED_ROAD_SOUTH, 19 to 21, offset 0, trodden earth; up to ASH_BRIDGE, 29 to 31, offset 3, trodden earth
  - doors: `castle-door` to IGNIS_CASTLE_HALL `mat`; `lodge-door` to IGNIS_LODGE `mat`; `shop-door` to IGNIS_SHOP `mat`; `ponigiri-door` to IGNIS_PONIGIRI `mat`; `bank-door` to IGNIS_BANK `mat`; `mystery-springs-door` to IGNIS_MYSTERY_SPRINGS `mat`; `pages-house-door` to IGNIS_PAGES_HOUSE `mat`; `glassblower-door` to IGNIS_GLASSBLOWER `mat`; `cave-mouth` to IGNIS_CAVE_1F `way-out`; `chain-lift` to IGNIS_FLOATING_ROCK `way-out`
  - holds: the stair of twelve steps with the red carpet, the terrace with torches, the keep in the NW; the cone in the NE, the lava river, one black bridge (22-25, 18-20); lodge, shop, rice-ball shop, bathhouse, bank, the pages' house, the glassblower; the olive wood in the SE; FIRE STONE, CHARCOAL; hidden RAWST BERRY, SOFT CLAY
  - spots: `choke-fontaine-ignis`, `choke-ignis`, `choke-ignis-lift`, `choke-pugilis-north`, `fly-landing`, `lodge`
- **RanseiCinderCauseway** (field, 100 x 20, `RanseiCinderCauseway`, opens after step 2). Remember: the Half Tree, green on one side and burnt on the other. Shape: three wide bends of cooled black lava across the sea.
  - joins: right to CINDER_FIELDS, 8 to 12, offset 0, cream rock; left to ORCHARD_ROAD, 6 to 10, offset 0, cream rock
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

### W1. the longer roads round AURORA

- **RanseiAshenPaddies** (field, 20 x 60, `RanseiPaddyRoad`, opens after step 1). Remember: a field where rice stands on the left and ash lies on the right. Shape: a way that swings from side to side round burnt fields, a pond in the middle.
  - joins: up to IGNIS, 4 to 6, offset -4, cream rock; down to PADDY_ROAD, 12 to 16, offset 5, cream rock
  - holds: fields half green and half burnt; the pond in the middle; two trainers' clearings; wild: grass and crops
- **RanseiHedgerowWest** (field, 60 x 20, `RanseiHedgerowRoad`, opens after step 2). Remember: a hedge with a window cut in it, and a bench before the window. Shape: three lanes side by side between hedges, a gap from each to the next at opposite ends.
  - joins: right to HEDGEROW_ROAD, 8 to 12, offset 1, trodden earth; left to GREENLEAF, 9 to 11, offset 1, trodden earth
  - holds: three lanes between hedges; the bench at the window; wild: grass in the lanes
- **RanseiWeirMeadow** (field, 20 x 60, `RanseiWeirRoad`, opens after step 3). Remember: a stream that crosses the road four times, as if it liked it. Shape: a straight road and a winding stream, four crossings, a pool with an island.
  - joins: up to AURORA, 9 to 11, offset -20, trodden earth; down to WEIR_ROAD, 6 to 10, offset -2, trodden earth
  - holds: four crossings by stepping stones or planks; the pool with its island; wild: grass on both banks
- **RanseiCinderFields** (field, 53 x 20, `RanseiCinderCauseway`, opens after step 2). Remember: a row of black chimneys of lava with nothing under them. Shape: a path round three pools of cooled lava, steam between them.
  - joins: right to IGNIS, 9 to 11, offset -20, cream rock; left to CINDER_CAUSEWAY, 8 to 12, offset 0, cream rock
  - holds: three pools of cooled lava; glowing cracks; wild: ash

### A5. west and south of AURORA

- **RanseiHedgerowRoad** (field, 60 x 20, `RanseiHedgerowRoad`, opens after step 2). Remember: a hedge cut like a SNIVY. Shape: an S round two square hedges, a brook with a bridge between them.
  - joins: right to AURORA, 9 to 11, offset 0, trodden earth; left to HEDGEROW_WEST, 7 to 11, offset -1, trodden earth
  - holds: two square hedges, each with a gap; the hedge cut like a SNIVY; the pedlar's cart (24, 5); the brook with a bridge at columns 36 to 42; SUPER POTION, CHERI trees; hidden TINYMUSHROOM; wild: grass round the hedges
  - seams: AURORA_FARM: pines
- **RanseiWeirRoad** (field, 20 x 40, `RanseiWeirRoad`, opens after step 3). Remember: seven stone OSHAWOTT in a row, the water pouring over their feet. Shape: a stone weir one walks along, a gravel bank half way.
  - joins: up to WEIR_MEADOW, 8 to 12, offset 2, trodden earth; down to FONTAINE, 8 to 10, offset 0, worn stone slabs
  - holds: the weir of stone from N to S, water over it on the W; seven stone OSHAWOTT; the gravel bank with the broken sluice, the red bridge in the S; FRESH WATER; hidden PEARL; wild: grass on the bank, water
  - seams: OLD_COAST_POINT: a wood behind the hill

### C1. GREENLEAF

- **RanseiGreenleaf** (village, 40 x 40, `RanseiGreenleaf`, opens after step 2). Remember: a castle inside a dome of glass, and a maze of hedges round it. Shape: a square maze in the middle, a ring path with the houses outside it, a hollow stump in the SW.
  - joins: up to PEAR_ORCHARD, 8 to 10, offset -1, trodden earth; right to HEDGEROW_WEST, 8 to 10, offset -1, trodden earth; down to COAST_WOOD, 29 to 31, offset 24, trodden earth; down to GREENLEAF_RAVINE, 7 to 9, offset -20, trodden earth; left to GREENLEAF_FARM, 19 to 23, offset 0, trodden earth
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
  - seams: GREENLEAF_RAVINE: thick wood on the gorge's rim; PEAR_ORCHARD: the corner of a wood
- **RanseiGreenleafRavine** (field, 40 x 40, `RanseiGreenleafRavine`, opens after step 2). Remember: a rope bridge over a gorge full of fern. Shape: two rims and a bottom, a stream from the fall in the S between them.
  - joins: up to GREENLEAF, 27 to 29, offset 20, trodden earth
  - holds: the rope bridge (10-28, 18), a path below and one above; the fall in the S, the hollow log; GREEN SHARD, TINYMUSHROOM x2; hidden HEAL POWDER; wild: fern on both banks, water
  - seams: GREENLEAF_FARM: thick wood on the gorge's rim
- **RanseiOrchardRoad** (field, 20 x 80, `RanseiOrchardRoad`, opens after step 2). Remember: pears in rows, and a ladder in every third tree. Shape: a path between orchard rows, then under trees that stand closer with every step N.
  - joins: right to CINDER_CAUSEWAY, 6 to 10, offset 0, cream rock; up to ORCHARD_BRIDGE, 8 to 10, offset 0, trodden earth; down to PEAR_ORCHARD, 7 to 11, offset 1, trodden earth
  - doors: `keeper-door` to ORCHARD_ROAD_KEEPERS_HOUSE `mat`; `toll-door` to ORCHARD_ROAD_TOLL_HOUSE `mat`
  - holds: pear trees in rows with ladders and baskets (rows 40-79), the keeper's house; the join with the causeway in the E; a wood with a fallen tree, the toll house and the toll gate in the N; GREEN SHARD, SITRUS x3; hidden BIG ROOT; wild: grass between the rows and in the wood
  - spots: `choke-fontaine`
- **RanseiOrchardBridge** (field, 20 x 40, `RanseiOrchardBridge`, opens after step 4). Remember: a long bridge that one enters by day and leaves in the evening. Shape: a wood, a bridge of forty lamps, asphalt with yellow studs.
  - joins: down to ORCHARD_ROAD, 8 to 10, offset 0, trodden earth; up to EVENING_ORCHARD, 7 to 11, offset -7, trodden earth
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

### W4. the longer orchard

- **RanseiPearOrchard** (field, 20 x 60, `RanseiOrchardRoad`, opens after step 2). Remember: one pear tree with a rope round it that nobody will explain. Shape: an orchard in rows cut by a road that bends twice, a well in a clearing.
  - joins: up to ORCHARD_ROAD, 6 to 10, offset -1, trodden earth; down to GREENLEAF, 9 to 11, offset 1, trodden earth
  - holds: pears in rows; the well in its clearing; wild: grass between the rows
  - seams: GREENLEAF_FARM: the corner of a wood
- **RanseiEveningOrchard** (field, 20 x 64, `RanseiOrchardRoad`, opens after step 4). Remember: the first lamp of VIOLIGHT, standing alone among pear trees. Shape: a long S between old trees, the fruit growing fewer to the N.
  - joins: down to ORCHARD_BRIDGE, 14 to 18, offset 7, trodden earth; up to VIOLIGHT, 8 to 10, offset -24, trodden earth
  - holds: old trees, the fruit growing fewer; an item in a dead end; wild: grass at the bends

### C4. the old coast

- **RanseiOldCoastWest** (field, 50 x 60, `RanseiOldCoast`, opens after step 3). Remember: a square rock with a hole, and the sun in it. Shape: two ways one over the other, a cliff with bent pines and the beach under it.
  - joins: up to COAST_WOOD, 8 to 12, offset -9, trodden earth; right to OLD_COAST_EAST, 10 to 15, offset 0, grass
  - holds: the cliff way and the beach way; the square rock with the hole; PEARL; hidden HEART SCALE x2; wild: grass on the cliff, water
- **RanseiOldCoastEast** (field, 50 x 60, `RanseiOldCoast`, opens after step 3). Remember: the ribs of a ship in the sand. Shape: three huts in the middle where cliff and beach meet, a bay, boulders with runnels in the E.
  - joins: left to OLD_COAST_WEST, 10 to 15, offset 0, grass; right to OLD_COAST_POINT, 46 to 50, offset 3, trodden earth
  - doors: `wreck` to OLD_COAST_WRECK_HOLD `way-out`; `net-loft-door` to OLD_COAST_EAST_NET_LOFT `mat`; `cook-door` to OLD_COAST_EAST_COOKS_HUT `mat`; `old-lady-door` to OLD_COAST_EAST_OLD_LADYS_HUT `mat`
  - holds: three huts (1-20, 24-36); the ribs (20-32, 44-52), the hold's way in on the sea side; boulders with runnels in the E; REVIVE; hidden BIG PEARL, RED SHARD; wild: grass above the beach, water
- **RanseiOldCoast_WreckHold** (cave, 12 x 10, `RanseiMine`, opens after step 3). Remember: a ship's lantern still lit, and a MEOWTH that sees to it.
  - doors: `way-out` to OLD_COAST_EAST `wreck`
  - holds: WATER STONE, the diary, the lantern

### D1. FONTAINE

- **RanseiFontaine** (village, 40 x 40, `RanseiFontaine`, opens after step 3). Remember: stone figures that pour the river over a white castle. Shape: a round place with eight jets in the middle, causeways from it over shallow water, the keep in the SE.
  - joins: up to WEIR_ROAD, 8 to 10, offset 0, worn stone slabs; left to OLD_COAST_POINT, 7 to 9, offset -45, trodden earth; right to FALLS_ROAD_SOUTH, 8 to 10, offset -40, worn stone slabs; left to FONTAINE_FARM, 28 to 30, offset 20, trodden earth; down to FONTAINE_RAVINE, 9 to 11, offset 0, trodden earth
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
  - seams: FONTAINE_RAVINE: the ravine's wall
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

### W2. the longer coast

- **RanseiCoastWood** (field, 40 x 52, `RanseiOldCoast`, opens after step 3). Remember: a wood that ends in the middle of a beach. Shape: a path down through trees in two loops, the first sand at its foot.
  - joins: up to GREENLEAF, 5 to 7, offset -24, trodden earth; down to OLD_COAST_WEST, 17 to 21, offset 9, trodden earth
  - holds: the path in two loops; the first sand in the S; wild: grass in the wood
- **RanseiOldCoastPoint** (field, 45 x 60, `RanseiOldCoast`, opens after step 3). Remember: a point of white sand where three currents meet. Shape: a spit that bends out into the sea and comes back, a green hill behind.
  - joins: right to FONTAINE, 52 to 54, offset 45, trodden earth; left to OLD_COAST_EAST, 43 to 47, offset -3, trodden earth
  - holds: the spit, a hidden item at its end; the green hill; wild: grass on the hill, the sea
  - seams: WEIR_ROAD: a wood behind the hill

### D3. the falls road

- **RanseiFallsRoadNorth** (field, 40 x 60, `RanseiFallsRoad`, opens after step 4). Remember: a bench behind the widest fall. Shape: a high ledge road over the sea, five falls that cross it as fords.
  - joins: down to FALLS_ROAD_SOUTH, 12 to 17, offset 0, grass; up to SEA_MEADOWS, 10 to 15, offset 2, grass
  - holds: five falls that cross the road as fords, the bench behind the widest; MYSTIC WATER; hidden RARE CANDY; wild: grass on the ledge, water
  - seams: AURORA_RAVINE: the green cliff, its top wooded
- **RanseiFallsRoadSouth** (field, 40 x 60, `RanseiFallsRoad`, opens after step 4). Remember: a red shrine on a rock out at sea. Shape: three ramps up from an arch of water, ledges back down.
  - joins: left to FONTAINE, 48 to 50, offset 40, worn stone slabs; up to FALLS_ROAD_NORTH, 12 to 17, offset 0, grass
  - holds: three ramps, ledges, four falls; the shrine rock out at sea; SUPER POTION x2; wild: grass between the ramps, water
  - spots: `shrine`

### D4. the reed road

- **RanseiReedRoadNorth** (field, 40 x 40, `RanseiReedRoad`, opens after step 6). Remember: stone champions along a causeway, one plinth empty. Shape: a straight causeway over water, reeds to its W.
  - joins: up to CHAMPIONS_MILE, 10 to 14, offset -7, worn stone slabs; down to REED_ROAD_SOUTH, 18 to 20, offset 0, logs and planks
  - holds: the causeway with stone champions, one plinth empty; HYPER POTION; hidden IRON; wild: reeds, water
- **RanseiReedRoadSouth** (field, 40 x 80, `RanseiReedRoad`, opens after step 4). Remember: a hut on stilts where somebody counts STARLY. Shape: boardwalks in zigzag through reeds, a reef along the E.
  - joins: down to SEA_MEADOWS, 10 to 15, offset 9, grass; up to REED_ROAD_NORTH, 18 to 20, offset 0, logs and planks; left to IGNIS, 19 to 21, offset 0, trodden earth
  - holds: boardwalks on two levels, the watch hut on stilts; the boat stage in the E at row 10, the reef; the toll gate in the N; MAX REPEL; hidden DIVE BALL; wild: reeds, water
  - spots: `choke-cragspur-stage`, `choke-pugilis-toll`

### W3. the sea meadows

- **RanseiSeaMeadows** (field, 36 x 120, `RanseiFallsRoad`, opens after step 4). Remember: a meadow as wide as the wind, and the sea along one side of it. Shape: a long green shelf over the sea, two low falls, three headlands.
  - joins: down to FALLS_ROAD_NORTH, 8 to 13, offset -2, grass; up to REED_ROAD_SOUTH, 1 to 6, offset -9, grass
  - holds: three headlands; two fords under low falls; a bench at every headland; wild: wide grass, the sea
  - seams: AURORA_RAVINE: the wall of the ravine, trees on top

### E1. VIOLIGHT

- **RanseiViolight** (village, 40 x 40, `RanseiViolight`, opens after step 4). Remember: globes as big as houses that dim and flare over a street that never sees the sun. Shape: a main street from S to N with a crossing in its middle, the keep in the SW, a glowing shore along the whole W side.
  - joins: down to EVENING_ORCHARD, 32 to 34, offset 24, trodden earth; up to LANTERN_GRADE, 13 to 15, offset 10, trodden earth; right to PYLON_GAP, 8 to 10, offset -6, trodden earth
  - doors: `castle-door` to VIOLIGHT_CASTLE_HALL `mat`; `lodge-door` to VIOLIGHT_LODGE `mat`; `shop-door` to VIOLIGHT_SHOP `mat`; `ponigiri-door` to VIOLIGHT_PONIGIRI `mat`; `bank-door` to VIOLIGHT_BANK `mat`; `power-plant-door` to VIOLIGHT_POWER_PLANT `mat`; `arcade-door` to VIOLIGHT_ARCADE `mat`; `lamp-keepers-flat-door` to VIOLIGHT_LAMP_KEEPERS_FLAT `mat`; `night-school-door` to VIOLIGHT_NIGHT_SCHOOL `mat`; `glass-lift` to VIOLIGHT_SKY_GARDEN `way-out`; `cable-door` to VIOLIGHT_CABLE_HOUSE `mat`; `cable-car` to VIOLIGHT_FLOATING_ROCK `way-out`
  - holds: the keep in the SW with its globes, the square of coloured lamps before it; the main street from S to N, the crossing, yellow studs; the glowing shore along the W with crystals, its water ending at a cliff in the N and in the S; seven lamp towers, one at each bend; lodge, shop, rice-ball shop, power plant with its yard and the glass lift, bank, arcade, lamp keeper, night school, cable house; MAGNET by the pylon in the NE; hidden YELLOW SHARD, STAR PIECE
  - spots: `choke-pugilis-pylon`, `choke-violight`, `choke-violight-cable`, `fly-landing`, `lodge`
- **RanseiViolightCastle_Court** (roof, 30 x 24, `RanseiViolightField`, opens after step 4). Remember: two rows of lamps that light up one after the other as one walks. Shape: a yard of dark flags, a long way between lamps to a keep of brass.
  - doors: `field-door` to VIOLIGHT_CASTLE_FIELD `way-in`; `hall-door` to VIOLIGHT_CASTLE_HALL `court-door`
  - holds: two rows of lamps, dark flags
- **RanseiViolightCastle_Field** (roof, 30 x 30, `RanseiViolightField`, opens after step 4). Remember: a great pillar that throws lightning where it likes. Shape: four quarters of coloured floor round one pillar, a button at each corner of the middle.
  - doors: `lord-door` to VIOLIGHT_CASTLE_LORD `mat`; `way-in` to VIOLIGHT_CASTLE_COURT `field-door`
  - holds: four coloured quarters, the pillar, four buttons

### E5. over VIOLIGHT

- **RanseiViolightSkyGarden** (roof, 30 x 30, `RanseiSkyGarden`, opens after step 4). Remember: lamps that light the turf from below. Shape: blocks of turf in a chequer, way of light from one to the next, falls off two edges.
  - doors: `way-out` to VIOLIGHT `glass-lift`
  - holds: blocks of turf, lamps; GENERATOR; hidden YELLOW SHARD; wild: turf
- **RanseiViolightFloatingRock** (roof, 30 x 30, `RanseiSkyRock`, opens after step 5). Remember: a crystal that flashes, and all ways change. Shape: six slabs in a ring round a seventh with the crystal.
  - doors: `way-out` to VIOLIGHT `cable-car`
  - holds: six slabs round the crystal; HYPER POTION; hidden LIGHT BALL; wild: the slabs
  - spots: `crystal`

### E3. the rooms of VIOLIGHT

- **RanseiViolightCastle_Hall** (hall, 15 x 14, `RanseiInViolight`, opens after step 4). Remember: a gate hall with the colours of VIOLIGHT hung from its beams, a statue at either hand.
  - doors: `court-door` to VIOLIGHT_CASTLE_COURT `hall-door`; `mat` to VIOLIGHT `castle-door`
  - holds: guards, lamps, the door to the court
- **RanseiViolightCastle_Lord** (hall, 15 x 12, `RanseiInViolight`, opens after step 4). Remember: a sword over the seat, and sparks that walk along its edge.
  - doors: `mat` to VIOLIGHT_CASTLE_FIELD `lord-door`
  - holds: the dais, the sword
  - spots: `lord`
- **RanseiViolight_Lodge** (house, 15 x 10, `RanseiInWest`, opens after step 4). Remember: a sign of blue light in the window that says GOOD MORNING at every hour.
  - doors: `mat` to VIOLIGHT `lodge-door`
  - holds: counter, sign, PC
- **RanseiViolight_Arcade** (house, 13 x 10, `RanseiInWest`, opens after step 4). Remember: a PIKACHU that will not give up its machine.
  - doors: `mat` to VIOLIGHT `arcade-door`
  - holds: three machines, a counter
- **RanseiViolight_LampKeepersFlat** (house, 9 x 9, `RanseiInWest`, opens after step 4). Remember: seven switches on one board, each rubbed bright by one thumb.
  - doors: `mat` to VIOLIGHT `lamp-keepers-flat-door`
  - holds: the board of switches, a bed
- **RanseiViolight_NightSchool** (house, 11 x 9, `RanseiInWest`, opens after step 4). Remember: a painted sun on the wall, for those who have never seen it.
  - doors: `mat` to VIOLIGHT `night-school-door`
  - holds: the painted sun, desks
- **RanseiViolight_CableHouse** (house, 9 x 8, `RanseiInWest`, opens after step 4). Remember: a wheel in the ceiling that is wider than the room.
  - doors: `mat` to VIOLIGHT `cable-door`
  - holds: the wheel, the car

### E4. the power plant

- **RanseiViolight_PowerPlant** (hall, 20 x 14, `RanseiInPlant`, opens after step 4). Remember: three coils twice as high as a man that turn and hum.
  - doors: `coil-door` to VIOLIGHT_COIL_HALL `mat`; `mat` to VIOLIGHT `power-plant-door`
  - holds: three coils, a rail, a clerk
- **RanseiViolight_CoilHall** (hall, 20 x 16, `RanseiInPlant`, opens after step 4). Remember: a floor of grating with lightning under it.
  - doors: `breaker-door` to VIOLIGHT_BREAKER_ROOM `mat`; `mat` to VIOLIGHT_POWER_PLANT `coil-door`
  - holds: the grating, pillars, a way round
- **RanseiViolight_BreakerRoom** (hall, 12 x 10, `RanseiInPlant`, opens after step 4). Remember: one lever as tall as a child, and a red lamp.
  - doors: `mat` to VIOLIGHT_COIL_HALL `breaker-door`
  - holds: the lever, the lamp
  - spots: `lever`
- **RanseiLanternGrade_CandleMaker** (house, 9 x 8, `RanseiInWest`, opens after step 5). Remember: candles in every colour hung up by their wicks.
  - doors: `mat` to LANTERN_GRADE `candle-door`
  - holds: candles, a vat

### G6. the shops of the west

- **RanseiViolight_Shop** (house, 11 x 9, `RanseiInShops`, opens after step 4). Remember: a clerk, and a sack beside him bigger than he is.
  - doors: `mat` to VIOLIGHT `shop-door`
  - holds: counter
- **RanseiViolight_Ponigiri** (house, 11 x 9, `RanseiInShops`, opens after step 4). Remember: a rice ball as big as a child under a glass bell.
  - doors: `mat` to VIOLIGHT `ponigiri-door`
  - holds: counter
- **RanseiViolight_Bank** (house, 11 x 9, `RanseiInShops`, opens after step 4). Remember: a strongbox behind bars, and two scales that never quite agree.
  - doors: `mat` to VIOLIGHT `bank-door`
  - holds: counter
- **RanseiChrysalia_Shop** (house, 11 x 9, `RanseiInShops`, opens after step 5). Remember: a clerk, and a sack beside him bigger than he is.
  - doors: `mat` to CHRYSALIA `shop-door`
  - holds: counter
- **RanseiChrysalia_Bank** (house, 11 x 9, `RanseiInShops`, opens after step 5). Remember: a strongbox behind bars, and two scales that never quite agree.
  - doors: `mat` to CHRYSALIA `bank-door`
  - holds: counter
- **RanseiChrysalia_GoldMine** (cave, 20 x 15, `RanseiMine`, opens after step 5). Remember: rails that end before three cracked walls.
  - doors: `mat` to CHRYSALIA `gold-mine-door`
  - holds: rails, three walls

### E2. the roads of VIOLIGHT

- **RanseiPylonGap** (field, 90 x 40, `RanseiPylonGap`, opens after step 6). Remember: three iron pylons, and an EMOLGA's nest in the middle one. Shape: a cut in brown rock that winds round the feet of three pylons, night at its W end and dawn at its E.
  - joins: left to VIOLIGHT, 14 to 16, offset 6, trodden earth; right to WRESTLERS_MEADOW, 17 to 21, offset 0, trodden earth
  - holds: three pylons to go round, steps up and down; the nest; IRON, SUPER REPEL; hidden YELLOW SHARD; wild: grass between the pylons
- **RanseiLanternGrade** (field, 20 x 96, `RanseiLanternGrade`, opens after step 5). Remember: a hundred lanterns, and a girl who counts them. Shape: four hairpins up a slope, a ledge to jump between each two.
  - joins: down to VIOLIGHT, 3 to 5, offset -10, trodden earth; up to MULBERRY_ROAD, 10 to 14, offset 6, trodden earth
  - doors: `candle-door` to LANTERN_GRADE_CANDLE_MAKER `mat`
  - holds: four hairpins, ledges between; lanterns along the way, the candle maker; an item on each of two ledges; wild: grass on the slopes

### F1. CHRYSALIA

- **RanseiChrysalia** (village, 40 x 40, `RanseiChrysalia`, opens after step 5). Remember: nine stone lanterns in raked white gravel. Shape: a path of stepping stones from the S gate to a pond with a red bridge, the keep N on the headland, gravel in the W and lanes in the E.
  - joins: down to MULBERRY_ROAD, 18 to 20, offset -41, trodden earth; left to CHRYSALIA_RAVINE, 19 to 21, offset 0, trodden earth
  - doors: `castle-door` to CHRYSALIA_CASTLE_HALL `mat`; `lodge-door` to CHRYSALIA_LODGE `mat`; `shop-door` to CHRYSALIA_SHOP `mat`; `bank-door` to CHRYSALIA_BANK `mat`; `gold-mine-door` to CHRYSALIA_GOLD_MINE `mat`; `alchemist-door` to CHRYSALIA_ALCHEMIST `mat`; `silk-house-door` to CHRYSALIA_SILK_HOUSE `mat`; `tea-house-door` to CHRYSALIA_TEA_HOUSE `mat`; `beanstalk` to CHRYSALIA_SKY_GARDEN `way-out`
  - holds: the keep on the headland in the N; the pond with the red bridge, the path of stepping stones from the S gate; the gravel garden in the W with nine lanterns and a mulberry tree; lodge, shop, alchemist's tent, gold mine, bank, silk house, tea house in the lanes; the boat stage in the E, the beanstalk behind the keep; hidden HONEY, NUGGET
  - spots: `choke-chrysalia-stalk`, `choke-illusio-stage`, `fly-landing`, `lodge`
- **RanseiChrysaliaCastle_Court** (roof, 30 x 24, `RanseiChrysaliaField`, opens after step 5). Remember: white gravel raked in rings round three rocks. Shape: a walk of stepping stones over raked gravel, a pond on one side.
  - doors: `field-door` to CHRYSALIA_CASTLE_FIELD `way-in`; `hall-door` to CHRYSALIA_CASTLE_HALL `court-door`
  - holds: raked gravel, rocks, a pond
- **RanseiChrysaliaCastle_Field** (roof, 26 x 30, `RanseiChrysaliaField`, opens after step 5). Remember: a ball taller than the lord, and a bamboo pipe that tips. Shape: three lanes for balls side by side, a paper screen at the end of each.
  - doors: `lord-door` to CHRYSALIA_CASTLE_LORD `mat`; `way-in` to CHRYSALIA_CASTLE_COURT `field-door`
  - holds: three lanes, screens, a pipe
- **RanseiChrysaliaSkyGarden** (roof, 30 x 30, `RanseiSkyGarden`, opens after step 6). Remember: a LARVESTA asleep in the one patch of sun. Shape: seven blocks of turf set like a honeycomb, flowers on each.
  - doors: `way-out` to CHRYSALIA `beanstalk`
  - holds: seven blocks with flowers, the nest in the middle; BRIGHTPOWDER; hidden HONEY x2; wild: turf

### F2. the silk coast

- **RanseiMulberryRoad** (field, 101 x 40, `RanseiMulberryRoad`, opens after step 5). Remember: purple silk on lines, as high as two men, for half a mile. Shape: orchards in rows with the curtains of silk set across the way, a spur N to the castle.
  - joins: down to LANTERN_GRADE, 4 to 8, offset -6, trodden earth; up to CHRYSALIA, 59 to 61, offset 41, trodden earth; right to THORNWALL_WEST, 17 to 19, offset 10, trodden earth
  - doors: `dryers-door` to MULBERRY_ROAD_DRYERS_HOUSE `mat`
  - holds: mulberries in rows, curtains of silk across the way; the spur to the castle, the dryers' long house; the giant ball at the E end; two berries; hidden SILK SCARF; wild: grass between the rows
  - spots: `choke-chrysalia`
  - seams: CHRYSALIA_RAVINE: the ridge, trees on top
- **RanseiThornwallWest** (field, 74 x 30, `RanseiThornwall`, opens after step 6). Remember: a palisade half red and half white, and dice rolling through a hole in it. Shape: a way woven between walls of bramble, two dead ends, an opening S in the mountain wall.
  - joins: left to MULBERRY_ROAD, 7 to 9, offset -10, trodden earth; down to COCOON_PASS, 50 to 54, offset 38, trodden earth
  - holds: walls of bramble, two dead ends with items; the opening S to the pass; the palisade at the E end; wild: grass in the bends
  - spots: `choke-illusio-palisade`

### F3. the ravine of CHRYSALIA

- **RanseiChrysaliaRavine** (field, 40 x 40, `RanseiChrysaliaRavine`, opens after step 5). Remember: cocoons that sway although there is no wind. Shape: a wooded cleft with a stream that bends three times, a fall in the W, a high ledge in the N.
  - joins: right to CHRYSALIA, 19 to 21, offset 0, trodden earth
  - doors: `hollow` to CHRYSALIA_RAVINE_HOLLOW `way-out`
  - holds: the stream with three fords, the fall in the W; webs, hanging cocoons, METAL COAT on the ledge in the N; wild: fern on both banks, water
  - seams: MULBERRY_ROAD: the ridge, trees on top
- **RanseiChrysaliaRavine_Hollow** (cave, 20 x 16, `RanseiGlowCave`, opens after step 5). Remember: mushrooms that light the rock green and blue.
  - doors: `way-out` to CHRYSALIA_RAVINE `hollow`
  - holds: glowing mushrooms, TINYMUSHROOM x3; hidden BIG MUSHROOM; wild: the floor

### F4. the rooms of CHRYSALIA

- **RanseiChrysaliaCastle_Hall** (hall, 15 x 14, `RanseiInChrysalia`, opens after step 5). Remember: a gate hall with the colours of CHRYSALIA hung from its beams, a statue at either hand.
  - doors: `court-door` to CHRYSALIA_CASTLE_COURT `hall-door`; `mat` to CHRYSALIA `castle-door`
  - holds: guards, purple cloth, the door to the court
- **RanseiChrysaliaCastle_Lord** (hall, 15 x 12, `RanseiInChrysalia`, opens after step 5). Remember: seven fans, and a ball on a cushion of its own.
  - doors: `mat` to CHRYSALIA_CASTLE_FIELD `lord-door`
  - holds: the dais, fans, the ball
  - spots: `lord`
- **RanseiChrysalia_Lodge** (house, 15 x 10, `RanseiInWest`, opens after step 5). Remember: butterflies cut in the paper of every wall, and some that are not cut.
  - doors: `mat` to CHRYSALIA `lodge-door`
  - holds: counter, paper walls, PC
- **RanseiChrysalia_Alchemist** (house, 11 x 9, `RanseiInWest`, opens after step 5). Remember: two pots that bubble in turn, one red and one blue.
  - doors: `mat` to CHRYSALIA `alchemist-door`
  - holds: two pots, shelves
- **RanseiChrysalia_SilkHouse** (house, 13 x 10, `RanseiInWest`, opens after step 5). Remember: a loom with a SWADLOON asleep on the cloth.
  - doors: `mat` to CHRYSALIA `silk-house-door`
  - holds: a loom, baskets
- **RanseiChrysalia_TeaHouse** (house, 11 x 9, `RanseiInWest`, opens after step 5). Remember: one cup, one flower, and a monk who waits for an answer.
  - doors: `mat` to CHRYSALIA `tea-house-door`
  - holds: a kettle, mats
- **RanseiMulberryRoad_DryersHouse** (house, 15 x 9, `RanseiInWest`, opens after step 5). Remember: women who sing at the vats, each a different line.
  - doors: `mat` to MULBERRY_ROAD `dryers-door`
  - holds: vats, silk on lines

### W5. the mile of champions

- **RanseiChampionsMile** (field, 40 x 61, `RanseiReedRoad`, opens after step 6). Remember: twelve stone champions in two rows, each looking at the one across. Shape: a causeway between two lagoons, a hut on each, islands of reed.
  - joins: down to REED_ROAD_NORTH, 17 to 21, offset 7, worn stone slabs; up to PUGILIS, 11 to 13, offset -17, worn stone slabs
  - holds: two rows of stone champions; two lagoons with reeds; huts on the water; wild: reeds and grass
  - seams: ASH_BRIDGE: cliffs, and deep water under the bridge; PUGILIS_FARM: a wood down to the reeds

### F5. the pass

- **RanseiCocoonPass** (field, 37 x 90, `RanseiCocoonPass`, opens after step 6). Remember: a cocoon as big as a man, and a page on guard before it. Shape: a deep green notch with three curtains of web across it, a way round each between the rocks.
  - joins: up to THORNWALL_WEST, 12 to 16, offset -38, trodden earth; down to WRESTLERS_MEADOW, 12 to 16, offset -25, trodden earth
  - holds: three curtains of web, a way round each; the great cocoon; SILVERPOWDER; hidden NET BALL x2; wild: fern

### G1. PUGILIS

- **RanseiPugilis** (village, 40 x 40, `RanseiPugilis`, opens after step 6). Remember: a gold and white ring in a pool of blue water, and stands all round it. Shape: an oval of stands in the middle with one street round it, a causeway from the S.
  - joins: down to CHAMPIONS_MILE, 28 to 30, offset 17, worn stone slabs; left to WRESTLERS_MEADOW, 30 to 32, offset 11, trodden earth; up to PUGILIS_PARK, 7 to 9, offset -23, trodden earth; right to BANNER_ROAD_WEST, 8 to 10, offset -20, trodden earth
  - doors: `castle-door` to PUGILIS_CASTLE_HALL `mat`; `lodge-door` to PUGILIS_LODGE `mat`; `shop-door` to PUGILIS_SHOP `mat`; `gold-mine-door` to PUGILIS_GOLD_MINE `mat`; `bank-door` to PUGILIS_BANK `mat`; `arena-door` to PUGILIS_ARENA `mat`; `old-mans-house-door` to PUGILIS_OLD_MANS_HOUSE `mat`; `drum-house-door` to PUGILIS_DRUM_HOUSE `mat`; `bath-door` to PUGILIS_BATH `mat`
  - holds: the stands in an oval round the pool with the ring; the street round it with lodge, shop, arena, gold mine, bank, old man, drum house, bath; the causeway from the S with the stone champions, one plinth empty; BLACK BELT in the stands; hidden PROTEIN
  - spots: `fly-landing`, `lodge`
- **RanseiPugilisCastle_Court** (roof, 30 x 24, `RanseiPugilisField`, opens after step 6). Remember: a row of dented bells under the stands. Shape: a yard with eight corners between two banks of seats.
  - doors: `field-door` to PUGILIS_CASTLE_FIELD `way-in`; `hall-door` to PUGILIS_CASTLE_HALL `court-door`
  - holds: seats on both sides, bells
- **RanseiPugilisCastle_Field** (roof, 24 x 24, `RanseiPugilisField`, opens after step 6). Remember: a raised ring in the water with a blue bell at either end. Shape: an eight sided ring in a pool, four banners, a bridge to it from the S.
  - doors: `lord-door` to PUGILIS_CASTLE_LORD `mat`; `way-in` to PUGILIS_CASTLE_COURT `field-door`
  - holds: the ring in the pool, two bells, four banners

### G2. the downs

- **RanseiWrestlersMeadow** (field, 90 x 40, `RanseiWrestlersMeadow`, opens after step 6). Remember: seven rings worn in the grass. Shape: green downs with a fork in the middle, a brook, rises to go round.
  - joins: left to PYLON_GAP, 17 to 21, offset 0, trodden earth; right to PUGILIS, 19 to 21, offset -11, trodden earth; up to COCOON_PASS, 37 to 41, offset 25, trodden earth; down to ASH_BRIDGE, 80 to 84, offset 77, trodden earth
  - holds: the fork in the middle, ways to all four sides; seven worn rings; the refreshment tent (40-46, 16-20); the brook, low rises; PROTEIN, two berries; hidden BLACK BELT; wild: grass on the downs
- **RanseiAshBridge** (field, 30 x 90, `RanseiAshBridge`, opens after step 6). Remember: a poet who lives in the middle pier and sells bad verses. Shape: one long bridge of black stone from cliff to cliff, a ledge far under it.
  - joins: down to IGNIS, 26 to 28, offset -3, trodden earth; up to WRESTLERS_MEADOW, 3 to 7, offset -77, trodden earth
  - doors: `niche-door` to ASH_BRIDGE_POETS_NICHE `mat`
  - holds: the bridge of black stone, 30 tiles; the niche in the middle pier; the ledge below with RED SHARD; hidden CHARCOAL; wild: grass on the ledge
  - seams: CHAMPIONS_MILE: cliffs, and deep water under the bridge

### G3. park, farm and banners

- **RanseiPugilisPark** (field, 40 x 40, `RanseiPugilisPark`, opens after step 6). Remember: a red beam across the whole lawn, and a slide at its end. Shape: a flat lawn cut in two by the beam, logs of three heights to climb it, a sandpit.
  - joins: down to PUGILIS, 30 to 32, offset 23, trodden earth
  - holds: the beam with its logs, a sandpit, a slide, balls; SOFT SAND; hidden MACHO BRACE; wild: grass on both sides
- **RanseiPugilisFarm** (field, 40 x 40, `RanseiPugilisFarm`, opens after step 6). Remember: haystacks with the print of a fist in each. Shape: a field ploughed in rings, a barn beside it, haystacks round both.
  - joins: up to BANNER_ROAD_WEST, 7 to 11, offset -17, trodden earth
  - doors: `barn-door` to PUGILIS_FARM_SLEEPING_HALL `mat`
  - holds: haystacks, log piles, the field in rings, the barn; LEPPA trees x2, CARBOS; hidden POWER WRISTBAND; wild: grass round the field
  - seams: CHAMPIONS_MILE: a wood down to the reeds
- **RanseiBannerRoadWest** (field, 57 x 40, `RanseiBannerRoad`, opens after step 6). Remember: twenty banners in rows, every one of them SHINGEN's. Shape: a slalom between rows of banners to a red gate.
  - joins: left to PUGILIS, 28 to 30, offset 20, trodden earth; down to PUGILIS_FARM, 24 to 28, offset 17, trodden earth
  - holds: rows of banners, low red cliffs; SHINGEN's gate; the gate of the farm in the S; wild: grass between the rows
  - spots: `choke-pugilis-gate`

### G4. the rooms of PUGILIS

- **RanseiPugilisCastle_Hall** (hall, 15 x 14, `RanseiInPugilis`, opens after step 6). Remember: a gate hall with the colours of PUGILIS hung from its beams, a statue at either hand.
  - doors: `court-door` to PUGILIS_CASTLE_COURT `hall-door`; `mat` to PUGILIS `castle-door`
  - holds: guards, bells, the door to the court
- **RanseiPugilisCastle_Lord** (hall, 15 x 12, `RanseiInPugilis`, opens after step 6). Remember: a dent in the floor where the lord sits down.
  - doors: `mat` to PUGILIS_CASTLE_FIELD `lord-door`
  - holds: the dais, the dent
  - spots: `lord`
- **RanseiPugilis_Lodge** (house, 15 x 10, `RanseiInWest`, opens after step 6). Remember: the smell of liniment, and eight sleepers who all snore in time.
  - doors: `mat` to PUGILIS `lodge-door`
  - holds: counter, beds, PC
- **RanseiPugilis_Arena** (hall, 17 x 14, `RanseiInWest`, opens after step 6). Remember: a rope round a square of sand, and sixty hooks for sixty belts.
  - doors: `mat` to PUGILIS `arena-door`
  - holds: the roped square, belts on hooks
- **RanseiPugilis_OldMansHouse** (house, 11 x 9, `RanseiInWest`, opens after step 6). Remember: a hundred paper slips, each with one move on it.
  - doors: `mat` to PUGILIS `old-mans-house-door`
  - holds: slips of paper, a low table
- **RanseiPugilis_DrumHouse** (house, 9 x 9, `RanseiInWest`, opens after step 6). Remember: a drum one could sleep in.
  - doors: `mat` to PUGILIS `drum-house-door`
  - holds: the great drum
- **RanseiPugilis_Bath** (house, 11 x 9, `RanseiInWest`, opens after step 6). Remember: a tub for twelve wrestlers, and a list of who has to scrub it.
  - doors: `mat` to PUGILIS `bath-door`
  - holds: the tub, a stove

### G5. two small rooms

- **RanseiPugilisFarm_SleepingHall** (house, 13 x 9, `RanseiInWest`, opens after step 6). Remember: four cots, and a TIMBURR who uses its log for a pillow.
  - doors: `mat` to PUGILIS_FARM `barn-door`
  - holds: four cots
- **RanseiAshBridge_PoetsNiche** (house, 8 x 8, `RanseiInWest`, opens after step 6). Remember: verses from the floor to the ceiling, all about ash.
  - doors: `mat` to ASH_BRIDGE `niche-door`
  - holds: verses, a desk

### G7. the shops of PUGILIS

- **RanseiPugilis_Shop** (house, 11 x 9, `RanseiInShops`, opens after step 6). Remember: a clerk, and a sack beside him bigger than he is.
  - doors: `mat` to PUGILIS `shop-door`
  - holds: counter
- **RanseiPugilis_GoldMine** (cave, 20 x 15, `RanseiMine`, opens after step 6). Remember: rails that end before three cracked walls.
  - doors: `mat` to PUGILIS `gold-mine-door`
  - holds: rails, three walls
- **RanseiPugilis_Bank** (house, 11 x 9, `RanseiInShops`, opens after step 6). Remember: a strongbox behind bars, and two scales that never quite agree.
  - doors: `mat` to PUGILIS `bank-door`
  - holds: counter
