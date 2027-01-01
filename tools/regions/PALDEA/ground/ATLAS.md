# The atlas of Paldea

Written by `tools/regions/PALDEA/ground/atlas_make.py`; do not edit. Sizes and places in tiles (a screen is 15 x 10).

34 maps, 12 under the sky and 22 inside, on 27 plans; 12 joins, 24 doors, 17 necks for 11 chokes, 12 sets.

## Ways that wait for land without maps

- `sea-capo`: PaldeaCaboPoco, left 35 to 37, water; after `dondozo` to South Paldean Sea. between two reefs in the SW corner
- `area-two-south`: PaldeaStairRoad, left 20 to 24, grass; after `treasure` to South Province, Area Two. the green land bridge NW; a guard of the Academy until the Treasure Hunt
- `area-four`: PaldeaValley, left 30 to 34, grass; after `katy` to South Province, Area Four. KATY's farmers keep the gate of the orchards shut
- `area-five`: PaldeaValleyLakes, right 26 to 30, trodden earth; after `klawf` to South Province, Area Five. the stone bridge E; fallen red rocks on its far end
- `area-three-south`: PaldeaValleyLakes, up 44 to 48, trodden earth; after `giacomo` to South Province, Area Three. the gap in the N cliff; a cart of SEGIN SQUAD stands in it
- `sea-ruins`: PaldeaValleyRuins, right 20 to 22, water; after `dondozo` to South Paldean Sea. the river mouth, between two reefs
- `area-two`: PaldeaMesagoza, left 24 to 26, white stone stairs; after `treasure` to South Province, Area Two. the west bridge; a guard of the Academy until the Treasure Hunt
- `area-three`: PaldeaMesagoza, right 24 to 26, white stone stairs; after `giacomo` to South Province, Area Three. the east bridge; SEGIN's loudspeaker carts, chained across it
- `academy`: PaldeaMesagozaStair, up 21 to 28, worn stone slabs; after `None` to The Academy. the head of the stair, before the Academy

## Chokes

- 1 `nemona1`: CaboPoco `choke-nemona1` (3 wide, border): NEMONA's iron gate, shut; she stands before it
- 2 `grotto`: CaboPoco `choke-grotto-canyon` (1 wide, border): fallen rock in the gap of a ledge that crosses the canyon; one hops down the ledge to the beach, never up; PocoPath `choke-grotto` (3 wide, border): the lane is gone where the cliff gave way; then planks lie over the gap; InletGrotto `choke-grotto-leap` (2 wide, door): a cleft before the last steps that the ride alone can leap, and not before it has eaten
- 3 `arven1`: LighthouseHill `choke-arven1` (3 wide, border): ARVEN in the gap of the white rail
- 4 `nemona2`: StairRoad `choke-nemona2` (3 wide, border): NEMONA in the middle of the causeway
- 5 `treasure`: StairRoad `choke-treasure-south` (3 wide, border): a guard of the Academy on the land bridge; Mesagoza `choke-treasure-west` (3 wide, border): a guard of the Academy at the west gate
- 6 `katy`: Valley `choke-katy-south` (3 wide, border): a farm gate across the track W
- 8 `giacomo`: ValleyLakes `choke-giacomo-south` (3 wide, border): a loudspeaker cart chained across the road; Mesagoza `choke-giacomo-east` (3 wide, border): loudspeaker carts chained across the middle of the bridge
- 9 `klawf`: ValleyRuins `choke-klawf-shrine` (1 wide, door): the old door, which nothing but the charge that breaks rocks can open; ValleyLakes `choke-klawf-lakes` (2 wide, border): red rocks on the stone bridge
- 23 `dondozo`: CaboPoco `choke-dondozo-sea` (3 wide, border): the tide race between the reefs turns every swimmer back; ValleyRuins `choke-dondozo-mouth` (3 wide, border): the tide race turns every swimmer back
- 24 `league`: Mesagoza `choke-league` (1 wide, door): the door of the court's arcade, roped off until there is a new Champion
- 25 `nemona6`: LighthouseHill `choke-nemona6` (1 wide, door): the locked door of the lighthouse; ARVEN brings the key

## The sets

All drawn by tools/paldea_tiles, which also writes their tables, tools/mapkit/sheets/paldea_*.json. `python -B tools/mapkit letters` and `stamps` show what each has.

- `PaldeaCapo`: CABO POCO and the beach below it. On it: CaboPoco.
- `PaldeaHeadland`: POCO PATH and the lighthouse hill. On it: InletBeach, PocoPath, LighthouseHill.
- `PaldeaInlet`: INLET GROTTO: blue-grey rock, pools, light through holes in the roof. On it: InletGrotto.
- `PaldeaInHomes`: homes and small shops: white walls with painted tiles, floors of fired clay. On it: CaboPoco_YourHouse_1F, CaboPoco_YourHouse_2F, CaboPoco_FishersHouse, LosPlatos_GrandmothersHouse, LosPlatos_BakersHouse, LosPlatos_PottersHouse, LosPlatos_FarmersHouse, LosPlatos_Cafe, LosPlatos_StudyHouse, Mesagoza_WestFlat, Mesagoza_EastFlat, Mesagoza_SandwichBar.
- `PaldeaInVilla`: NEMONA's villa: white slabs, dark panels, a red carpet. On it: CaboPoco_NemonasHouse.
- `PaldeaInLab`: the laboratory in the lighthouse: grey slabs, steel, a dead screen. On it: LighthouseLab.
- `PaldeaValley`: SOUTH PROVINCE, AREA ONE: the green valley, its lakes and the stair road. On it: Valley, StairRoad, ValleyLakes.
- `PaldeaLosPlatos`: LOS PLATOS: a bow of cobbles between cream houses, plane trees, a duck pond. On it: LosPlatos.
- `PaldeaRuins`: the ruins by the river mouth: columns, an arch, a sunken court with the old door. On it: ValleyRuins.
- `PaldeaShrine`: the four shrines of the treasures: a round hollow in red rock, a ring of stakes, an empty pedestal. On it: ValleyRuins_GrasswitherShrine.
- `PaldeaMesagoza`: MESAGOZA: honey stone, orange and blue roofs, paving, a moat. On it: Mesagoza, MesagozaStair, Mesagoza_Court.
- `PaldeaInShop`: NOT DRAWN YET. On it: Mesagoza_Bakery, Mesagoza_Deli, Mesagoza_DelibirdPresents, Mesagoza_ChanseySupply, Mesagoza_Boutique, Mesagoza_HairSalon.

## Choices that are the owner's, and what stands here

- the first maps' names: POCO PATH is two maps, the lane and the lighthouse hill, so that the broken edge is a neck between them.

## Left out

- a harbour in CABO POCO: the real place has none; the captain stands on the beach.

## The maps, one sitting after the other

A line that begins with "wild:" says where grass, sand, trees, ore and water must lie; who lives in them is in the tables of `Plans/regions/PALDEA.md` in the section of each land.

### S1. the home coast

- **PaldeaCaboPoco** (village, 44 x 40, `PaldeaCapo`). Remember: NEMONA's villa with its pool and a court for battles above the sea, and one lane of white cobbles that leads to her gate. Shape: a green ledge on a pale cliff, one lane from its SW to its NE; a beach along the whole foot, a canyon of sand up its W side.
  - joins: up to POCO_PATH, 33 to 35, offset 12, trodden earth; up to INLET_BEACH, 4 to 6, offset -20, pale sand
  - doors: `your-house-1f-door` to CABO_POCO_YOUR_HOUSE_1F `mat`; `fishers-house-door` to CABO_POCO_FISHERS_HOUSE `mat`; `nemonas-house-door` to CABO_POCO_NEMONAS_HOUSE `mat`
  - holds: the lane of cobbles from the landlady's house in the SW past a small square to NEMONA's gate in the NE, two or three wide; SW: your lodging, a house with an upper floor (TM049 on its roof), a garden with a white fence; a second house; the square with a well of flowers, benches, lamps; NE: the villa (10 x 7) with a hedged garden, a pool, parasols, and on the beach side the battle court (10 x 6), whose S edge looks over the sea; the staff of the house at the gate; the beach along the S and up the W side: palms, parasols, boulders; a stair from the ledge; the captain; the S.S. ANNE is said to lie out of sight; GREAT BALL, POTION, ANTIDOTE; a rare thing on an islet with one palm, by SURF
  - spots: `captain`, `choke-dondozo-sea`, `choke-grotto-canyon`, `choke-nemona1`, `clavell`, `court`, `gate-staff`, `islet`, `landlady`, `nemona`, `roof-tm`, `wake`
- **PaldeaInletBeach** (field, 32 x 30, `PaldeaHeadland`, opens after step 1). Remember: a black mouth in the cliff with the sea running into it. Shape: a cove between two heads, its beach drawn up to the cave like a tongue.
  - joins: down to CABO_POCO, 24 to 26, offset 20, pale sand; right to POCO_PATH, 18 to 22, offset 0, ledges one jumps down
  - doors: `grotto-mouth` to INLET_GROTTO `way-out`
  - holds: the ledges one jumps down from POCO PATH at its E side; the cave's mouth in the N, a runnel of sea water beside it; one way on besides the cave: the canyon S; wild: WIGLETT and WINGULL on the sand, tall dune grass
  - spots: `landing`, `ride-fallen`
  - seams: LIGHTHOUSE_HILL: the cliff over the cove, trees on top
- **PaldeaPocoPath** (field, 30 x 30, `PaldeaHeadland`, opens after step 1). Remember: the white rail along the edge, and the lighthouse far up the road. Shape: a lane in two lazy bends on a headland, the sea cliff to its E, a slope of broom to its W.
  - joins: down to CABO_POCO, 21 to 23, offset -12, trodden earth; left to INLET_BEACH, 18 to 22, offset 0, ledges one jumps down; up to LIGHTHOUSE_HILL, 12 to 14, offset -2, trodden earth
  - holds: the lane from NEMONA's gate N, 3 wide, with a white rail where the cliff drops to the sea in the E; yellow flowers and broom, three fields of tall grass beside the lane, umbrella pines on the land side; the broken edge in the N: fallen cliff, planks [the open form]; a place to jump down W to the cove; TM and a hidden thing off the lane; wild: HOPPIP, FLETCHLING, SCATTERBUG, LECHONK, TAROUNTULA, PAWMI; rare CHYINMUNK, PUPSEA in tall grass
  - spots: `choke-grotto`, `edge-view`, `nemona`

### S3. the houses of CABO POCO

- **PaldeaCaboPoco_YourHouse_1F** (house, 13 x 10, `PaldeaInHomes`). Remember: a blue-tiled kitchen and a landlady who has set a place for you.
  - doors: `stairs-up` to CABO_POCO_YOUR_HOUSE_2F `stairs`; `mat` to CABO_POCO `your-house-1f-door`
  - holds: kitchen with blue tiles, a long table laid for two, the landlady; stairs up
  - spots: `landlady`, `your-place`
- **PaldeaCaboPoco_YourHouse_2F** (house, 11 x 9, `PaldeaInHomes`). Remember: your bed under a round window, and a telephone that charges on the desk.
  - doors: `stairs` to CABO_POCO_YOUR_HOUSE_1F `stairs-up`
  - holds: a bed that heals, a desk with the telephone, a round window to the sea
  - spots: `bed`, `telephone`
- **PaldeaCaboPoco_FishersHouse** (house, 11 x 9, `PaldeaInHomes`). Remember: a net across the whole ceiling, half mended.
  - doors: `mat` to CABO_POCO `fishers-house-door`
  - holds: an old fisher and his net; a table, a stove
  - spots: `fisher`
- **PaldeaCaboPoco_NemonasHouse** (hall, 24 x 16, `PaldeaInVilla`). Remember: a staircase for a queen, and forty empty BALLs under glass beside it.
  - doors: `mat` to CABO_POCO `nemonas-house-door`
  - holds: hall with a wide stair (roped off above), the case of BALLs, a long sofa, two of the household; a garden door is painted only
  - spots: `ball-case`, `nemona`, `steward`

### S2. the lighthouse and the grotto

- **PaldeaLighthouseHill** (field, 36 x 36, `PaldeaHeadland`, opens after step 2). Remember: a white lighthouse with two dishes, alone on the highest ledge. Shape: three low terraces that climb to the NE, the lane round their foot.
  - joins: down to POCO_PATH, 14 to 16, offset 2, trodden earth; up to VALLEY, 15 to 17, offset -30, trodden earth
  - doors: `lighthouse-door` to LIGHTHOUSE_LAB `mat`; `grotto-top` to INLET_GROTTO `top`
  - holds: the lighthouse on the top terrace in the NE, one flight of steps to it, room for a battle before its door; the hole where the grotto comes out, in the W under a low cliff; the lane from the S border round the foot of the terraces to the gap in the rail in the N; TM096 behind the tower, NUGGET on a side ledge; wild: the same as on the lane, tall grass on the lower two terraces
  - spots: `arven`, `arven-door`, `choke-arven1`, `choke-nemona6`, `tower-ladder`
  - seams: INLET_BEACH: the cliff over the cove, trees on top; VALLEY_RUINS: the sea cliff of the headland
- **PaldeaInletGrotto** (cave, 40 x 40, `PaldeaInlet`, opens after step 1). Remember: a shaft of sunlight on a ring of pillars, and under it somebody who is hurt. Shape: the sea's own hall with a pool, a great chamber, and three ledges up its W wall to a hole of daylight.
  - doors: `top` to LIGHTHOUSE_HILL `grotto-top`; `way-out` to INLET_BEACH `grotto-mouth`
  - holds: S: the sea mouth with a pool; middle: the great chamber with pillars, light from a hole in the roof, the hurt ride lies in the light; W wall: three ledges up, steps between them; N: the hole of daylight; TM151 on a high shelf in the NE of the chamber, DUSK BALL, ULTRA BALL, REVIVE; wild: DIGLETT, PSYDUCK, HOUNDOUR, PAWNIARD, YUNGOOS, GUMSHOOS; rare REBBLE, PRIVATYKE in the pool
  - spots: `choke-grotto-leap`, `houndoom`, `pillar-tm`, `ride`
- **PaldeaLighthouseLab** (hall, 20 x 14, `PaldeaInLab`, opens after step 25). Remember: a dead screen as wide as the wall, and a child's drawing stuck to its frame.
  - doors: `mat` to LIGHTHOUSE_HILL `lighthouse-door`
  - holds: dusty desk, the great screen, shelves, a small bed and toys behind a curtain, MABOSSTIFF's basket; room for a battle in the middle
  - spots: `arven`, `drawing`, `screen`

### S4. the valley and LOS PLATOS

- **PaldeaValley** (field, 60 x 60, `PaldeaValley`, opens after step 3). Remember: a creek with a white stone bridge, and the crater's first step blue behind the roofs of LOS PLATOS. Shape: a green bowl with a creek across it from NW to SE, the road round a pond, low hills W and E.
  - joins: down to LIGHTHOUSE_HILL, 45 to 47, offset 30, trodden earth; up to LOS_PLATOS, 32 to 35, offset 20, trodden earth; right to VALLEY_LAKES, 14 to 19, offset -20, grass; right to VALLEY_RUINS, 41 to 46, offset 30, grass
  - holds: only here on this sheet: the creek with its bridge; the road from ARVEN's gap N, round the W side of a pond, over the stone bridge, to the S end of LOS PLATOS; 3 wide; a creek from the NW corner to the SE, 3 to 5 wide, walked over by the bridge alone; four meadows of tall grass, one on each side of the creek at least; plane trees, olives on the W hill, a line of cypresses by the road; W hill with a spring and a small cave hole; E hill with a lookout; a sign where the tracks E part: lakes N, ruins S; TM, ZINC, hidden thing by the spring; wild: LECHONK, TAROUNTULA, PAWMI, HOPPIP, FLETCHLING, FIDOUGH, YUNGOOS, SKWOVET, SHINX, RALTS, AZURILL and WOOPER by the water; rare SPARRUFF, CUBBUG
  - spots: `choke-katy-south`, `cramorant-view`, `spring`
  - water over the border: right 50 to 53, water that runs on, beside an open road
- **PaldeaLosPlatos** (village, 30 x 30, `PaldeaLosPlatos`, opens after step 3). Remember: a bow of cobbles round a duck pond, and a red CENTER under the plane trees. Shape: one street bent like a bow, a pond in its bend.
  - joins: down to VALLEY, 12 to 15, offset -20, trodden earth; up to STAIR_ROAD, 17 to 20, offset -15, trodden earth
  - doors: `grandmothers-house-door` to LOS_PLATOS_GRANDMOTHERS_HOUSE `mat`; `bakers-house-door` to LOS_PLATOS_BAKERS_HOUSE `mat`; `potters-house-door` to LOS_PLATOS_POTTERS_HOUSE `mat`; `farmers-house-door` to LOS_PLATOS_FARMERS_HOUSE `mat`; `cafe-door` to LOS_PLATOS_CAFE `mat`; `study-house-door` to LOS_PLATOS_STUDY_HOUSE `mat`
  - holds: the street bent like a bow, 3 to 4 wide, from the S road to the N road; a square in the bend; the CENTER at the E end of the square, two free tiles before it; duck pond in the NW with benches, lily pads, a white fence; six cream houses, no two beside each other alike; the cafe with three parasols; orange trees, plane trees, pots, crates; the lookout wall in the N, towards the Academy; TM085
  - spots: `center`, `lookout`, `nemona`

### S5. the lakes, the ruins, the stair road

- **PaldeaStairRoad** (field, 50 x 40, `PaldeaValley`, opens after step 3). Remember: three terraces with a cypress at each corner, and the white causeway to the city above them. Shape: three steps of a giant, the road crossing from side to side.
  - joins: down to LOS_PLATOS, 32 to 35, offset 15, trodden earth; up to MESAGOZA, 24 to 26, offset -15, white stone stairs
  - holds: only here on this sheet: the terraces and the causeway; the road from LOS PLATOS up three terraces, a flight of steps in each face, each at another place; a CENTER at the foot of the causeway, room for a battle on the last terrace; the causeway N over a moat, 3 wide; a cliff-top track W to the land bridge; tall grass on the first two terraces; TM, HP UP on a ledge; wild: MASCHIFF, ROOKIDEE, MUDBRAY, LITLEO, SHROODLE, DEERLING; rare SPARRUFF
  - spots: `center`, `choke-nemona2`, `choke-treasure-south`, `nemona`
- **PaldeaValleyLakes** (field, 60 x 50, `PaldeaValley`, opens after step 3). Remember: a waterfall that comes over the north cliff into three ponds, one below the other. Shape: three ponds like a string of beads from N to SE, meadows between them.
  - joins: left to VALLEY, 34 to 39, offset 20, grass; down to VALLEY_RUINS, 22 to 27, offset 0, grass
  - holds: only here on this sheet: the ponds and the fall; three ponds, each with an islet, joined by short streams; the fall in the N cliff; a road E to the stone bridge and its rocks, one N to the gap in the cliff; reeds and lily pads, tall grass at two shores; LUXURY BALL and a TM on islets, by SURF; wild: BUIZEL, CHEWTLE, PSYDUCK, SURSKIT, FLAMIGO, TADBULB; rare FLOATOY in the water
  - spots: `choke-giacomo-south`, `choke-klawf-lakes`, `fall-foot`, `islet`
- **PaldeaValleyRuins** (field, 50 x 30, `PaldeaRuins`, opens after step 3). Remember: a square of old columns before a shut door in the cliff. Shape: a tongue of meadow between a river mouth and a beach, the ruin on its back.
  - joins: left to VALLEY, 11 to 16, offset -30, grass; up to VALLEY_LAKES, 22 to 27, offset 0, grass
  - doors: `grasswither-shrine-door` to VALLEY_RUINS_GRASSWITHER_SHRINE `mat`
  - holds: a court of old paving under a low cliff, columns round it, some fallen; the door in the cliff; the arch where the track from the valley comes in; the river mouth in the E, a beach along the S; HP UP behind a column, TM in the court; wild: BRONZOR, DROWZEE, GREAVARD, TINKATINK in the grass between the columns; WIGLETT, CRABRAWLER on the sand
  - spots: `choke-dondozo-mouth`, `choke-klawf-shrine`, `court`, `pillar`
  - seams: LIGHTHOUSE_HILL: the sea cliff of the headland
  - water over the border: left 20 to 23, water that runs on, beside an open road

### S6. the rooms of LOS PLATOS and the shrine

- **PaldeaLosPlatos_GrandmothersHouse** (house, 11 x 9, `PaldeaInHomes`, opens after step 3). Remember: a table with an oilcloth, a stove of blue tiles, a door to the yard.
  - doors: `mat` to LOS_PLATOS `grandmothers-house-door`
  - holds: a kitchen that is the whole house: table, tiled stove, a bed in the corner; shared by many houses, so nothing that is true of one alone
- **PaldeaLosPlatos_BakersHouse** (house, 11 x 9, `PaldeaInHomes`, opens after step 3). Remember: a table with an oilcloth, a stove of blue tiles, a door to the yard.
  - doors: `mat` to LOS_PLATOS `bakers-house-door`
  - holds: the same room
- **PaldeaLosPlatos_PottersHouse** (house, 11 x 9, `PaldeaInHomes`, opens after step 3). Remember: a table with an oilcloth, a stove of blue tiles, a door to the yard.
  - doors: `mat` to LOS_PLATOS `potters-house-door`
  - holds: the same room
- **PaldeaLosPlatos_FarmersHouse** (house, 11 x 9, `PaldeaInHomes`, opens after step 3). Remember: a table with an oilcloth, a stove of blue tiles, a door to the yard.
  - doors: `mat` to LOS_PLATOS `farmers-house-door`
  - holds: the same room
- **PaldeaLosPlatos_Cafe** (shop, 13 x 10, `PaldeaInHomes`, opens after step 3). Remember: a long counter with a coffee machine like an engine.
  - doors: `mat` to LOS_PLATOS `cafe-door`
  - holds: a counter with cups, three round tables, a board with the meals of the day
  - spots: `keeper`
- **PaldeaLosPlatos_StudyHouse** (house, 12 x 10, `PaldeaInHomes`, opens after step 3). Remember: a wall of maps of the crater, and a telescope that points at it.
  - doors: `mat` to LOS_PLATOS `study-house-door`
  - holds: maps of the crater on the wall, a telescope at the window, heaps of books
  - spots: `scholar`
- **PaldeaValleyRuins_GrasswitherShrine** (cave, 17 x 14, `PaldeaShrine`, opens after step 9). Remember: a pedestal in a ring of stakes, and nothing on it that one can see.
  - doors: `mat` to VALLEY_RUINS `grasswither-shrine-door`
  - holds: a round hollow, a ring of eight stakes, a pedestal; one look for all four shrines, the signs differ by script
  - spots: `pedestal`

### M1. the lower city

- **PaldeaMesagoza** (village, 80 x 50, `PaldeaMesagoza`, opens after step 4). Remember: a fountain on a white square between blue and orange roofs, and a bridge of white stone out of every gate. Shape: a half-round city in a moat: one avenue from the south bridge to the stair, one street from the west bridge to the east one, a place with a star in the SE.
  - joins: down to STAIR_ROAD, 39 to 41, offset 15, white stone stairs; up to MESAGOZA_STAIR, 37 to 42, offset 15, worn stone slabs
  - doors: `bakery-door` to MESAGOZA_BAKERY `mat`; `deli-door` to MESAGOZA_DELI `mat`; `delibird-presents-door` to MESAGOZA_DELIBIRD_PRESENTS `mat`; `chansey-supply-door` to MESAGOZA_CHANSEY_SUPPLY `mat`; `boutique-door` to MESAGOZA_BOUTIQUE `mat`; `hair-salon-door` to MESAGOZA_HAIR_SALON `mat`; `west-flat-door` to MESAGOZA_WEST_FLAT `mat`; `east-flat-door` to MESAGOZA_EAST_FLAT `mat`; `sandwich-bar-door` to MESAGOZA_SANDWICH_BAR `mat`; `court-door` to MESAGOZA_COURT `mat`
  - holds: a moat on three sides, a quay of white stone inside it; the south bridge, the west bridge, the east bridge; the avenue, six wide, from the south bridge over the fountain square to the foot of the stair; the long street from bridge to bridge; two CENTERs, one in the west quarter, one in the east; SE: the arcade that leads to the battle court, a star in the paving before it; market stalls in the SW, a park with a pond in the W; nine doors of shops and flats under awnings and balconies; TM128, TM019, NUGGET
  - spots: `choke-giacomo-east`, `choke-league`, `choke-treasure-west`, `east-center`, `fountain`, `west-center`
- **PaldeaMesagoza_Court** (roof, 24 x 20, `PaldeaMesagoza`, opens after step 24). Remember: a court for battles under the open sky, ringed by white balustrades and orange trees. Shape: a square with a balustrade in it, one gate in the S.
  - doors: `mat` to MESAGOZA `court-door`
  - holds: the battle court, 10 x 6, a balustrade round it, seats and banners; one way in and out, in the S
  - spots: `court`, `nemona`

### M4. the long stair

- **PaldeaMesagozaStair** (village, 50 x 50, `PaldeaMesagoza`, opens after step 4). Remember: the longest stair in the land, white, between banners and orange trees. Shape: five terraces of dressed stone, the stair up their middle, gardens to both sides.
  - joins: down to MESAGOZA, 22 to 27, offset -15, worn stone slabs
  - holds: the stair, eight wide, in five flights, with a landing before each; two recruits and the girl stand on the third; a garden on each terrace, W and E, with benches, hedges, orange trees; NW: the mouth of the tunnel to the LEAGUE, in the wall; TM010, TM072, SOOTHE BELL, RARE CANDY
  - spots: `penny`, `recruits`

### M2. the shops of the capital

- **PaldeaMesagoza_Bakery** (shop, 13 x 10, `PaldeaInShop`, opens after step 4). Remember: a counter under hams and strings of onions, and bread in baskets.
  - doors: `mat` to MESAGOZA `bakery-door`
  - holds: a counter, loaves in baskets, hams, onions; shared by all food shops of the land
- **PaldeaMesagoza_DelibirdPresents** (shop, 13 x 10, `PaldeaInShop`, opens after step 4). Remember: boxes to the ceiling, and in the window the thing everybody wants.
  - doors: `mat` to MESAGOZA `delibird-presents-door`
  - holds: a counter, shelves of boxes, a case with glass; shared by all shops of goods
- **PaldeaMesagoza_Boutique** (shop, 13 x 10, `PaldeaInShop`, opens after step 4). Remember: a mirror as tall as the wall, and rows of coats.
  - doors: `mat` to MESAGOZA `boutique-door`
  - holds: rails with coats, a tall mirror, a chair before it; shared by clothes shops and hair shops
- **PaldeaMesagoza_WestFlat** (house, 11 x 9, `PaldeaInHomes`, opens after step 4). Remember: a narrow room with a balcony over the street.
  - doors: `mat` to MESAGOZA `west-flat-door`
  - holds: one room of a town house; shared
- **PaldeaMesagoza_SandwichBar** (shop, 13 x 10, `PaldeaInHomes`, opens after step 4). Remember: a sandwich as long as the counter, and a cook who talks of herbs.
  - doors: `mat` to MESAGOZA `sandwich-bar-door`
  - holds: a long counter, a board with the meals, round tables
  - spots: `cook`

### M3. the same shops behind other doors

- **PaldeaMesagoza_Deli** (shop, 13 x 10, `PaldeaInShop`, opens after step 4). Remember: a counter under hams and strings of onions, and bread in baskets.
  - doors: `mat` to MESAGOZA `deli-door`
  - holds: the same room
- **PaldeaMesagoza_ChanseySupply** (shop, 13 x 10, `PaldeaInShop`, opens after step 4). Remember: boxes to the ceiling, and in the window the thing everybody wants.
  - doors: `mat` to MESAGOZA `chansey-supply-door`
  - holds: the same room
- **PaldeaMesagoza_HairSalon** (shop, 13 x 10, `PaldeaInShop`, opens after step 4). Remember: a mirror as tall as the wall, and rows of coats.
  - doors: `mat` to MESAGOZA `hair-salon-door`
  - holds: the same room
- **PaldeaMesagoza_EastFlat** (house, 11 x 9, `PaldeaInHomes`, opens after step 4). Remember: a narrow room with a balcony over the street.
  - doors: `mat` to MESAGOZA `east-flat-door`
  - holds: the same room
