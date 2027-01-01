# The atlas of Paldea

Written by `tools/regions/PALDEA/ground/atlas_make.py`; do not edit. Sizes and places in tiles (a screen is 15 x 10).

10 maps, 4 under the sky and 6 inside, on 10 plans; 4 joins, 7 doors, 7 necks for 5 chokes, 6 sets.

## Ways that wait for land without maps

- `sea-capo`: PaldeaCaboPoco, left 35 to 37, water; after `dondozo` to South Paldean Sea. between two reefs in the SW corner
- `area-one`: PaldeaLighthouseHill, up 15 to 17, trodden earth; after `arven1` to South Province, Area One. the gap in the white rail where the lane goes down to the valley

## Chokes

- 1 `nemona1`: CaboPoco `choke-nemona1` (3 wide, border): NEMONA's iron gate, shut; she stands before it
- 2 `grotto`: CaboPoco `choke-grotto-canyon` (1 wide, border): fallen rock in the gap of a ledge that crosses the canyon; one hops down the ledge to the beach, never up; PocoPath `choke-grotto` (3 wide, border): the lane is gone where the cliff gave way; then planks lie over the gap; InletGrotto `choke-grotto-leap` (2 wide, door): a cleft before the last steps that the ride alone can leap, and not before it has eaten
- 3 `arven1`: LighthouseHill `choke-arven1` (3 wide, border): ARVEN in the gap of the white rail
- 23 `dondozo`: CaboPoco `choke-dondozo-sea` (3 wide, border): the tide race between the reefs turns every swimmer back
- 25 `nemona6`: LighthouseHill `choke-nemona6` (1 wide, door): the locked door of the lighthouse; ARVEN brings the key

## The sets

All drawn by tools/paldea_tiles, which also writes their tables, tools/mapkit/sheets/paldea_*.json. `python -B tools/mapkit letters` and `stamps` show what each has.

- `PaldeaCapo`: CABO POCO and the beach below it. On it: CaboPoco.
- `PaldeaHeadland`: POCO PATH and the lighthouse hill. On it: InletBeach, PocoPath, LighthouseHill.
- `PaldeaInlet`: INLET GROTTO: blue-grey rock, pools, light through holes in the roof. On it: InletGrotto.
- `PaldeaInHomes`: NOT DRAWN YET. On it: CaboPoco_YourHouse_1F, CaboPoco_YourHouse_2F, CaboPoco_FishersHouse.
- `PaldeaInVilla`: NOT DRAWN YET. On it: CaboPoco_NemonasHouse.
- `PaldeaInLab`: NOT DRAWN YET. On it: LighthouseLab.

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
  - joins: down to POCO_PATH, 14 to 16, offset 2, trodden earth
  - doors: `lighthouse-door` to LIGHTHOUSE_LAB `mat`; `grotto-top` to INLET_GROTTO `top`
  - holds: the lighthouse on the top terrace in the NE, one flight of steps to it, room for a battle before its door; the hole where the grotto comes out, in the W under a low cliff; the lane from the S border round the foot of the terraces to the gap in the rail in the N; TM096 behind the tower, NUGGET on a side ledge; wild: the same as on the lane, tall grass on the lower two terraces
  - spots: `arven`, `arven-door`, `choke-arven1`, `choke-nemona6`, `tower-ladder`
  - seams: INLET_BEACH: the cliff over the cove, trees on top
- **PaldeaInletGrotto** (cave, 40 x 40, `PaldeaInlet`, opens after step 1). Remember: a shaft of sunlight on a ring of pillars, and under it somebody who is hurt. Shape: the sea's own hall with a pool, a great chamber, and three ledges up its W wall to a hole of daylight.
  - doors: `top` to LIGHTHOUSE_HILL `grotto-top`; `way-out` to INLET_BEACH `grotto-mouth`
  - holds: S: the sea mouth with a pool; middle: the great chamber with pillars, light from a hole in the roof, the hurt ride lies in the light; W wall: three ledges up, steps between them; N: the hole of daylight; TM151 on a high shelf in the NE of the chamber, DUSK BALL, ULTRA BALL, REVIVE; wild: DIGLETT, PSYDUCK, HOUNDOUR, PAWNIARD, YUNGOOS, GUMSHOOS; rare REBBLE, PRIVATYKE in the pool
  - spots: `choke-grotto-leap`, `houndoom`, `pillar-tm`, `ride`
- **PaldeaLighthouseLab** (hall, 20 x 14, `PaldeaInLab`, opens after step 25). Remember: a dead screen as wide as the wall, and a child's drawing stuck to its frame.
  - doors: `mat` to LIGHTHOUSE_HILL `lighthouse-door`
  - holds: dusty desk, the great screen, shelves, a small bed and toys behind a curtain, MABOSSTIFF's basket; room for a battle in the middle
  - spots: `arven`, `drawing`, `screen`
