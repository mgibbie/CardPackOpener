# Which sheet for which place

A map is drawn with one primary tileset (the grounds and trees every map shares, `General`) and one secondary (what the
town or the cave has of its own). Both must be of the same game: a map cannot mix Hoenn's volcano with Kanto's ice.
So the first choice for a new place is the pair, and the second is which real map to keep open beside it.

The tables of the secondary sets are `sheets/secondary_*.json`: 22 of Hoenn, 23 of Kanto, 17 of Sinnoh.

## Reading a table

- `letters`: grounds and cliffs, each a block of nine (`blob`, rows top, middle, bottom) with its `inner` corners
  (`tl` is the tile whose top left corner shows the other ground), `thin` runs one tile wide (`h`, `v`, `one`), more
  tiles of the same ground (`also`), and `on`, the tile that lies most often round it. A cliff has `rock` in place of `blob`.
- `things`: houses, lamps, trees. `ids` are rows, `solid` 1 blocks, `over` 1 is drawn over the player, `door` is the
  door's place in it, `at` is a real map where it stands, `seen` how many times it stands anywhere.
- `with`: other tiles a ground runs into without an edge.
- **`null` means that no real map shows that piece** (or, in a thing, that the ground shows there, or that the places
  differ). It is not a mistake to be filled in with a guess: look at the real map, or plan the ground without that corner.
- `notes`: what the set is good for and what it lacks.

Every number was looked up on the real maps: a ground's nine by which of its neighbours belong to it, a cliff's nine by the
edge it joins, a thing by the whole of it standing somewhere. `python -B tools/mapkit/tables.py check` does it again; it ends with 1 when
one is not found. It needs the region data on disk. `python -B tools/mapkit/tables.py sheet emerald Fortree out.png` draws a set with its
numbers, and `python -B tools/mapkit/tables.py proof tools/mapkit/sheets/secondary_Fortree.json out.png` everything in a table.

The check finds a wrong number. It does not see taste: a corner that a real map used once, by hand, passes. Look at the proof.

**Names.** `Cave`, `Rustboro`, `Lavaridge` and others exist in more than one game and are different sets with different
numbers. The plain file name is Hoenn's; `_sinnoh` and `_firered` say the others. Sinnoh's sets often carry the name of the
Hoenn set they took the place of: **Sinnoh's `Rustboro` draws the big city of Jubilife, and its `Jubilife` the mining town of
Oreburgh.** Go by the maps listed in the table, not by the name.

**Letters** beyond the plan's own (`.` `,` `;` `f` `s` `l` `d` `r` `b` `p` `w` `C` `S` `#` `=` `h` `o` `B`), which these tables add:

| letter | ground | in |
|---|---|---|
| `%` | a second paving (or a walkway, or a rail) | most cities |
| `x` | a pale smooth street or floor, a long deck | Rustboro (both), NavelRock (Kanto), Sunnyshore |
| `q` | a low stone or white wall | Slateport, Sootopolis, EverGrande, Canalave |
| `g` | the land's own bare ground | every cave, Lavaridge, Fallarbor, Veilstone, Snowpoint (snow) |
| `k` | ploughed or dark soil | Fallarbor |
| `A` | ash on grass | Fallarbor |
| `y`, `U` | a spa's hot sand; the stone rim of a hot spring | Lavaridge |
| `L` | lava | Lavaridge (both), Cave |
| `D` `W` `I` `O` | dark, pale, ice and orange rock, beside the brown `C` | Cave (Hoenn: all; Sinnoh: `D` `I`), NavelRock (Hoenn: `D`) |
| `i` | slippery ice | Cave (Hoenn, Sinnoh), SeafoamIslands |
| `M` | deep mud | Lilycove (Sinnoh) |
| `F` | flowers of a second colour | Mauville (Sinnoh) |

A letter may mean a rail in one set and a street in another. Read the set's own table before planning.

## Kinds of place

"Missing" is what has to be drawn new; nothing in the three games has it.

### Towns

| Place | Best pair | Look at | Next best | Missing |
|---|---|---|---|---|
| Small home town | Sinnoh `Petalburg` | SinnohTwinleafTown, SinnohSandgemTown | Hoenn `Petalburg` (LittlerootTown); Kanto `PalletTown` | gardens with walls |
| Big modern city | Sinnoh `Rustboro` | SinnohJubilifeCity | Kanto `SaffronCity`, `CeladonCity` (SaffronCity, CeladonCity); Hoenn `Lilycove` | roads with kerbs and crossings, cars, shop signs, towers above three floors that differ from each other |
| Old stone city, European | Sinnoh `Hearthome` | SinnohHearthomeCity | Hoenn `Rustboro` (RustboroCity) | half-timbered houses, balconies, café awnings, arcades, a cathedral square's rose pattern |
| Mill or factory town | Sinnoh `Mauville` for the works; Sinnoh `Jubilife` for the town | SinnohFuegoIronworks, SinnohOreburghCity | Hoenn `BattleFrontierOutsideWest` (the factory) | brick chimneys, cogwheels, steam, rails for trams |
| Mining town | Sinnoh `Jubilife` | SinnohOreburghCity | Sinnoh `Veilstone` | pit props, mine carts, coal heaps |
| Hard town in the hills | Sinnoh `Veilstone` | SinnohVeilstoneCity | Hoenn `Fallarbor` | stairs cut in the rock wider than the primary's |
| Harbour, busy | Hoenn `Slateport` | SlateportCity | Kanto `VermilionCity` (a real stone quay: VermilionCity, SSAnne_Exterior) | nets, a fish hall, a row of moored boats. Slateport has crates and two boats but no quay; the quay is Vermilion's, and the one hall with cranes is in Kanto's `SeviiIslands123` |
| Harbour, old and northern | Sinnoh `Canalave` | SinnohCanalaveCity | the same as above | warehouses of brick, snow on the quay |
| Town on walkways over the sea | Sinnoh `Sunnyshore` | SinnohSunyshoreCity | Kanto `LavenderTown`'s decks (Route12) | rail corners to turn right |
| Raft or stilt village | Hoenn `Pacifidlog` | PacifidlogTown | Kanto `LavenderTown`'s decks | huts on posts, a floating market |
| Old Japanese castle town | Sinnoh `BattleFrontierOutsideEast` for the castle; Sinnoh `Celestic` for the village | SinnohBattleFrontier_OutsideEast, SinnohCelesticTown | Kanto `SaffronCity`'s dojo | rows of dark wooden houses, white walls with a tiled cap, stone castle foot, moat bridge, cherry trees, a red gate, stone lanterns. The castle and the village are two sets, so a town with both needs one new set |
| Shrine village in the hills | Sinnoh `Celestic` | SinnohCelesticTown, SinnohSolaceonTown | Hoenn `Fallarbor` | terraced rice fields, thatched roofs |
| Village in the trees | Hoenn `Fortree` | FortreeCity, Route119 | none | |
| Hot-spring village | Hoenn `Lavaridge` | LavaridgeTown | none | bath houses of wood |
| White cliff town, Greek island | Hoenn `Sootopolis` | SootopolisCity | Hoenn `Mossdeep` (white cliffs by the sea, MossdeepCity) | blue domes, flower pots, white houses with flat roofs in more sizes |
| Seaside resort | Sinnoh `Valor` | SinnohRoute213, SinnohResortArea | Hoenn `Slateport` (Route109's umbrellas); Kanto `SeviiIslands45` (FiveIsland_ResortGorgeous) | palms, a pool, sun beds |
| Tropical island village | Hoenn `Dewford` | DewfordTown | Kanto `SeviiIslands123` (OneIsland, TwoIsland) | palms, thatched huts, hibiscus, carved totems, bright green lawn: the biggest gap of all |
| Park | Sinnoh `Rustboro` | SinnohAmitySquare | Kanto `FuchsiaCity` (pens, FuchsiaCity) | shaped hedges, mazes, rose arches |
| Castle or palace garden | Hoenn `BattleFrontierOutsideEast` | BattleFrontier_OutsideEast | Kanto `IndigoPlateau` (IndigoPlateau_Exterior) | a European castle with round towers and its wall |
| Stadium or league | Hoenn `BattleFrontierOutsideWest` (dome) | BattleFrontier_OutsideWest | Kanto `IndigoPlateau`; Hoenn and Sinnoh `EverGrande` | |

### Country

| Place | Best pair | Look at | Next best | Missing |
|---|---|---|---|---|
| Snow town and snow land | Sinnoh `Snowpoint` | SinnohSnowpointCity, SinnohRoute216, SinnohRoute217 | none in the open | a cleared street, ice on a lake outdoors, icicles, a second house, a snowman |
| Desert | Hoenn `Mauville` | Route111 | Sinnoh `Mauville` (SinnohRoute228: sand, pink rock and green oases) | cactus, dunes, bones, sandstone houses and walls, palms |
| Savanna, dry grass land | Sinnoh `Mauville` with the desert's sand and its lawns in patches | SinnohRoute228 | Hoenn `Mauville` (Route111) | yellow grass and yellow tall grass, flat-topped trees, termite hills. A new colour of the lawn, the tall grass and one tree would do most of it |
| Volcano, open side | Sinnoh `Lavaridge` | SinnohRoute227, SinnohStarkMountain | Hoenn `Lavaridge` (JaggedPass, MtChimney); Kanto `SeviiIslands123` (MtEmber_Exterior) | black basalt, flowing lava with bends, black sand |
| Ash or waste land | Hoenn `Fallarbor` | Route113, Route114 | Sinnoh `Lavaridge` | dead trees standing alone |
| Moor and heath | Sinnoh `Lilycove` for the wet part | SinnohRoute212_South, SinnohGreatMarsh | Hoenn `Lilycove` (Route121) | heather, low grey walls of loose stone, standing stones, mist on the ground |
| Swamp | Sinnoh `Lilycove` | SinnohGreatMarsh, SinnohRoute212_South | Hoenn `Fortree` (Route119's long grass and rain) | dead trunks, reeds, lily pads, roots in the water |
| Jungle | Hoenn `Fortree` | Route119, Route120 | Kanto `FuchsiaCity` (SafariZone_Center) | vines, giant leaves, palms |
| Deep dark forest | Kanto `ViridianForest` | ViridianForest | Sinnoh `Valor` (SinnohEternaForest); Hoenn `Rustboro` (PetalburgWoods) | glowing mushrooms, fallen trunks, blue or red leaves, a dark floor |
| Flower field | Sinnoh `Mauville` | SinnohFloaromaMeadow, SinnohFlowerParadise | the primary's `f` of any game | fields of one colour: red, yellow, violet and pink, which walk like tall grass |
| Farm land | Hoenn `Fallarbor` (soil); Hoenn `Mauville` (cottages, Route117) | FallarborTown, Route117 | Sinnoh `Celestic` (SinnohRoute210_South, SinnohSolaceonTown) | wheat, vines, olive trees, a windmill, hay, a barn, sheep pens |
| Lake | the primary's `p` with Sinnoh `Petalburg` or `Valor` | SinnohLakeVerity, SinnohLakeValor | Sinnoh `Snowpoint` (SinnohLakeAcuity) | reeds, a boat house |
| White cliffs and islands | Hoenn `Mossdeep` | MossdeepCity, Route124 | Hoenn `Sootopolis` | |
| Beach | Hoenn `Slateport` | Route109 | Sinnoh `Valor` (SinnohRoute213) | palms, pink sand, tide pools |
| Canyon, bare rock | Hoenn `Mauville`; Hoenn `Lavaridge` for red ground | Route111, Route112 | Kanto `SeviiIslands67` (SevenIsland_SevaultCanyon) | bands of colour in the rock, natural arches, dry tufts |
| River valley with wind power | Sinnoh `Mauville` | SinnohValleyWindworks | none | |
| Ruins in the open | Kanto `SeviiIslands67` | SevenIsland_TanobyRuins | Hoenn `Mauville`'s tower (Route111); Sinnoh `Celestic`'s pillar (SinnohRoute209) | broken columns (whole ones only as Hoenn's `BattleFrontierOutsideEast` `hall_columns` and Kanto's `SeviiIslands45` `pillar`), overgrown walls, statues other than `IndigoPlateau`'s lions, pyramids with inscriptions |
| Graveyard | Hoenn `Facility` (things) | MtPyre_Exterior, MtPyre_Summit | Sinnoh `Celestic`'s stone tower (SinnohRoute209) | bare trees, iron gates, graves for a town |
| Holy mountain top | Hoenn `Facility` | MtPyre_Summit | Sinnoh `Cave` (SinnohSpearPillar) | pillars, a carved floor |
| Sea floor | Hoenn `Underwater` | Underwater_Route126 | none | coral, wreck, columns |
| Long bridge, cycling road | Sinnoh `Sunnyshore` | SinnohRoute206 | Kanto `CeladonCity` (Route17) | arches seen from the side, cars |

### Caves

| Place | Best set | Look at | Next best | Missing |
|---|---|---|---|---|
| Plain cave | Hoenn `Cave` | GraniteCave_1F | Kanto `Cave`; Sinnoh `Cave` (SinnohMtCoronet_1F_South) | |
| Crystal cave | Hoenn `Cave`, pale rock `W` with its crystals | CaveOfOrigin_B1F | Hoenn `MeteorFalls` (gold columns, MeteorFalls_1F_1R) | crystals two and more tiles high, crystals in more colours, light on the floor |
| Ice cave | Kanto `SeafoamIslands` | FourIsland_IcefallCave_1F | Hoenn `Cave` `I` `i` (ShoalCave_LowTideIceRoom); Sinnoh `Cave` (SinnohSnowpointTemple_1F, SinnohIcebergRuins) | icicles, frozen falls, people-high ice blocks |
| Fire cave | Hoenn `Lavaridge` (few inner corners) | MagmaHideout_1F, FieryPath | Hoenn `Cave` `L` (only TerraCave_End); Kanto `MtEmber` (dark red rock, no lava: MtEmber_RubyPath_B1F) | lava falls, bridges of cooled rock |
| Water cave | Hoenn `MeteorFalls` | MeteorFalls_1F_1R | Kanto `CeruleanCave` (CeruleanCave_1F); Hoenn `Cave` (ShoalCave_LowTideInnerRoom) | glowing water |
| Green, mossy cave | Hoenn `RusturfTunnel` | RusturfTunnel | Kanto `CeruleanCave` | ferns, holes in the roof with light, vines |
| Sand cave, ruined tower | Hoenn `MirageTower` | MirageTower_1F | Kanto `DiglettsCave` | carved walls, pillars, coffins, sand falling |
| Marble or holy cave | Kanto `NavelRock` | NavelRock_Base | Hoenn `NavelRock` | pillars, an altar |
| Mine | Sinnoh `Cave` | SinnohOreburghMine_B2F | Kanto `RockTunnel` | props, lanterns, rails and carts, coloured ore |

## The Game Boy Color sheets

Johto's `Cr...` and Unova's `Un...` are primary sets with an empty secondary. They are 8-bit work: fewer colours, harder
outlines, another height of building, so they cannot stand on one map with the three games' sheets, and look wrong on the map next door.
They have no tables here, and the kit's `gamedata.py` cannot draw them: their pictures are stored in another way.
As models to redraw from they are worth more than anything else in the gaps above:

| For | See |
|---|---|
| big harbour city: piers, moored boats, office towers, lamps along the quay | `UnCasteliaB`: UnovaCasteliaCitySouth |
| old brick town: terraces of flats, two stone pavings, broad stairs, hedges, a fountain | `UnOpelucid`: UnovaOpelucidCity |
| desert town: round clay houses on red ground, dry bushes | `UnLentimas`: UnovaLentimasTown |
| desert: two sands, ripples, a crater, a ruin's mouth | `UnDesert`: UnovaDesertResort |
| airfield: hangar, runway, an aeroplane, glass houses | `UnMistralton`: UnovaMistraltonCity |
| dark blue cave, crystals two tiles high, a bridge over the void | `UnCaveB`: UnovaChargestoneCave1F |
| ice cave with boulders in many sizes | `UnIcePath`: UnovaIcirrusCave |
| old Japanese town: dark tiled roofs, white walls, tall wooden towers | `CrJohto4`: EcruteakCity; `CrJohto10`: VioletCity |

## The sets drawn for Kalos

Drawn by `tools/kalos_tiles`, each a second set for Hoenn's `General` (`["hoenn", "KalosTown"]`). They fill many of the gaps above, and any
region may use them. Their letters are their own (`python -B tools/mapkit letters emerald KalosTown`); General's `= h # r s` stay to be had
as `6 7 5 4 1` where a set takes the letter.

| Place | Set |
|---|---|
| European village and small town: timber houses, stone cottages, a walled river | `KalosTown`, `KalosCity` |
| Big old European city: terraces with balconies, cafes, obelisks, a canal | `KalosLumiose`; its iron tower, museum and station `KalosLandmarks` |
| Castle with round towers, moat, drawbridge, chateau | `KalosCastle` |
| Palace and its garden: gilded gate, fountains, hedges | `KalosPalace` |
| Seaside town, houses in the cliff, aquarium | `KalosCoast` |
| Abbey tower on an island | `KalosIsland` |
| Old harbour with a monorail | `KalosHarbour` |
| Autumn wood, great mushrooms, a house in a tree, standing stones | `KalosWood` |
| Deep dark wood: blue-green trees, shafts of light, great trunks, mushrooms, a dim path | `KalosForest` (no buildings; its own letters `. , ; T n l f v s`) |
| Hill town: windmill, sundial, viaduct, frosted grass | `KalosHills` |
| Factory, power plant, poor huts | `KalosWorks` |
| Crystal cave with large crystals in three colours, a mine | `KalosCrystal` (all of Hoenn's `Cave`, and the crystals) |
| Rooms of a European house, its shop, its Pokemon Centre | `KalosRooms`, `KalosShop`, `KalosCenter` (each a second set for `Building`; furniture as stamps) |
| Fields of one flower colour that walk like tall grass | `KalosCity`, `KalosCastle`, `KalosWood`, `KalosWorks` |

In `KalosLumiose` and `KalosLandmarks` things and the railing `=` stand on the cream slabs `#` (obelisks and the tower on brick `q`); in the others on
the lawn, or on what their name says. For snow take Sinnoh's `Snowpoint`: there the ground is `g`, and a drawn road, a pond or a fence
shows a rim of green lawn on it, so leave the way bare snow.

## What to draw first

Ordered by how many of the new regions ask for it:

1. **Palms and a thatched hut** (Alola, Paldea's coast, the Blueberry Academy's shore, resorts anywhere).
2. **Dry yellow grass**: lawn, tall grass, and a flat-topped tree (Paldea, Alola's canyon, Galar's wild land, Hisui's plains in autumn).
3. **European houses**: half-timber, balconies, awnings, round castle towers (Kalos, Galar, Paldea).
4. **Old Japanese houses**: dark wood, tiled white walls, stone castle foot, cherry trees (Hisui, Ransei, Kitakami).
5. **Large crystals** in two or three colours (Kalos, Galar, Paldea's great crater).
6. **Farm crops**: wheat, vines, olive trees, a windmill (Galar, Paldea, Kalos).
7. **Columns, broken and whole**, and carved stone floor (every region has a ruin).
8. **Fields of one flower colour** that work as tall grass (Alola, Kalos).

A palette change of a set that exists comes before new drawing: dry grass, black sand, red leaves and pink sand are the same
shapes in other colours.
