"""The atlas of RANSEI, first part: the SOUTH-WEST, ARCEUS's forelegs. AURORA, IGNIS, GREENLEAF, FONTAINE and the roads between them (R01 to R08).

One grid for all parts: a cell of the plan's table (2.2) is 20 tiles, its upper left corner is 0, 0. After the tables of maps stand those of what each must hold."""
from atlas_kit import *

A, I, G, F = 'AURORA', 'IGNIS', 'GREENLEAF', 'FONTAINE'
LANDS = [A, I, G, F]
TOLL5S, TOLL5N = 'R05 Orchard Road (south of the toll gate)', 'R05 Orchard Road (north of the toll gate)'
TOLL8S, TOLL8N = 'R08 Reed Road (south of the toll gate)', 'R08 Reed Road (north of the toll gate)'

# ------------------------------------------------------------ rooms that all seventeen kingdoms share

common('BANK', 11, 9, 'house', 'InShops', 'a strongbox behind bars, and two scales that never quite agree')
common('SHOP', 11, 9, 'house', 'InShops', 'a clerk, and a sack beside him bigger than he is')
common('PONIGIRI', 11, 9, 'house', 'InShops', 'a rice ball as big as a child under a glass bell')
common('SMITH', 11, 9, 'house', 'InShops', 'a furnace of brick with a mouth like a beast')
common('MINE', 20, 15, 'cave', 'Mine', 'rails that end before three cracked walls')

# ------------------------------------------------------------ AURORA

out('Aurora', A, 'village', 40, 40, 'Aurora', 'a white castle under blue-black roofs, and rice up to its walls', at=sp('Aurora'), places=['Aurora'],
    shape='a yard with a well below the castle, four lanes from it over the dykes; a round green hill in the NW, shingle in the SW')
out('AuroraFarm', A, 'field', 40, 40, 'AuroraFarm', 'a scarecrow in a lord\'s armour', at=sp('Aurora Farm'), places=['Aurora Farm'],
    shape='a loop round a barn, four plots in its corners, a pond in the NE')
out('AuroraRavine', A, 'field', 20, 60, 'AuroraRavine', 'two falls into one green pool between steps of rock', at=sp('Aurora Ravine'), places=['Aurora Ravine'],
    shape='a crack in the hills that climbs N on three ledges, a stream down its middle, a pool at the head')
out('PaddyRoad', A, 'field', 20, 60, 'PaddyRoad', 'a bridge of red posts, one end of it burnt black', at=sp('R01'), places=['R01 Paddy Road'],
    shape='dykes between rice in the S, a strait with a bridge, ash and warm rock in the N')
out('HedgerowRoad', A, 'field', 60, 20, 'HedgerowRoad', 'a hedge cut like a SNIVY', at=sp('R02'), places=['R02 Hedgerow Road'],
    shape='an S round two square hedges, a brook with a bridge between them')
out('WeirRoad', A, 'field', 20, 40, 'WeirRoad', 'seven stone OSHAWOTT in a row, the water pouring over their feet', at=sp('R03'), places=['R03 Weir Road'],
    shape='a stone weir one walks along, a gravel bank half way')
# the roads grew to twice the length of other regions' (spread.py): each old road has a new stretch at one end
out('AshenPaddies', I, 'field', 20, 60, 'PaddyRoad', 'a field where rice stands on the left and ash lies on the right', at=sp('R01n'), places=['R01 Paddy Road'],
    shape='a way that swings from side to side round burnt fields, a pond in the middle')
out('HedgerowWest', G, 'field', 60, 20, 'HedgerowRoad', 'a hedge with a window cut in it, and a bench before the window', at=sp('R02w'), places=['R02 Hedgerow Road'],
    shape='three lanes side by side between hedges, a gap from each to the next at opposite ends')
out('WeirMeadow', A, 'field', 20, 60, 'WeirRoad', 'a stream that crosses the road four times, as if it liked it', at=sp('R03n'), places=['R03 Weir Road'],
    shape='a straight road and a winding stream, four crossings, a pool with an island')
out('CinderFields', I, 'field', 53, 20, 'CinderCauseway', 'a row of black chimneys of lava with nothing under them', at=sp('R04e'), places=['R04 Cinder Causeway'],
    shape='a path round three pools of cooled lava, steam between them')
out('PearOrchard', G, 'field', 20, 60, 'OrchardRoad', 'one pear tree with a rope round it that nobody will explain', at=sp('R05s'), places=[TOLL5S],
    shape='an orchard in rows cut by a road that bends twice, a well in a clearing')
out('EveningOrchard', G, 'field', 20, 64, 'OrchardRoad', 'the first lamp of VIOLIGHT, standing alone among pear trees', at=sp('R05n'), places=[TOLL5N],
    shape='a long S between old trees, the fruit growing fewer to the N')
out('CoastWood', G, 'field', 40, 52, 'OldCoast', 'a wood that ends in the middle of a beach', at=sp('R06n'), places=['R06 Old Coast Road'],
    shape='a path down through trees in two loops, the first sand at its foot')
out('OldCoastPoint', F, 'field', 45, 60, 'OldCoast', 'a point of white sand where three currents meet', at=sp('R06e'), places=['R06 Old Coast Road'],
    shape='a spit that bends out into the sea and comes back, a green hill behind')
out('SeaMeadows', F, 'field', 36, 120, 'FallsRoad', 'a meadow as wide as the wind, and the sea along one side of it', at=sp('R07n'), places=['R07 Falls Road'],
    shape='a long green shelf over the sea, two low falls, three headlands')
out('ChampionsMile', F, 'field', 40, 61, 'ReedRoad', 'twelve stone champions in two rows, each looking at the one across', at=sp('R08n'), places=[TOLL8N],
    shape='a causeway between two lagoons, a hut on each, islands of reed')
meet('Aurora', 'up', 'AuroraFarm', 7, 3, EARTH)
meet('Aurora', 'up', 'PaddyRoad', 29, 3, EARTH)
meet('Aurora', 'right', 'AuroraRavine', 21, 3, EARTH)
meet('Aurora', 'left', 'HedgerowRoad', 9, 3, EARTH)
meet('HedgerowRoad', 'left', 'HedgerowWest', 7, 5, EARTH)
meet('Aurora', 'down', 'WeirMeadow', 29, 3, EARTH)
meet('WeirMeadow', 'down', 'WeirRoad', 6, 5, EARTH)
seam('AuroraFarm', 'PaddyRoad', 'a ditch with pines on both banks')
seam('AuroraFarm', 'HedgerowRoad', 'pines')
seam('AuroraRavine', 'PaddyRoad', 'the wall of the ravine')
neck('raid', 'Aurora', 'PaddyRoad', 'AURORA\'s own guards bar the north gate while raiders are about', width=3)
neck('raid', 'Aurora', 'AuroraFarm', 'the same guards at the farm gate', more='farm', width=3)
neck('ignis', 'Aurora', 'HedgerowRoad', 'the west gate, barred until the IGNIS CREST', more='west', width=3)
neck('ignis', 'Aurora', 'AuroraRavine', 'the gate to the ravine, barred until the IGNIS CREST', more='ravine', width=3)
neck('greenleaf', 'Aurora', 'WeirMeadow', 'the south gate, barred until the GREENLEAF CREST', more='south', width=3)
link('ship', 'Aurora', 'captain', None, None, None, 'the captain on the bench by the upturned boat; to and from VERMILION HARBOR in KANTO')

castle('Aurora', A, ('a zigzag of white wall round a yard of raked sand', 'a yard the wall folds round three times, the keep\'s foot along its N side'),
       ('hay stacked as high as a house, and nobody\'s side yet', 'a mown field between log fences, hay in heaps'),
       'an empty dais, and a cushion on it that nobody has sat on for years', (24, 20), yard='Aurora')
own('Aurora', A, 'Lodge', 'house', 15, 10, 'InHomes', 'an old couple who have waited all day to see the new lord')
shared('Aurora', A, 'Shop', 'SHOP'), shared('Aurora', A, 'Ponigiri', 'PONIGIRI'), shared('Aurora', A, 'Smith', 'SMITH'), shared('Aurora', A, 'Bank', 'BANK')
own('Aurora', A, 'Mill', 'house', 11, 9, 'InHomes', 'the great cogs of the mill turning behind the flour sacks')
own('Aurora', A, 'Farmhouse', 'house', 11, 9, 'InHomes', 'five bowls of rice round one hearth, and a sixth for the MEOWTH')
own('Aurora', A, 'SoldiersHouse', 'house', 11, 9, 'InHomes', 'a helmet on a stand, polished every day for nobody')
own('AuroraFarm', A, 'Hayloft', 'house', 11, 9, 'InHomes', 'a ladder into the hay, and sun through every crack of the boards', da='barn-door')
out('AuroraRavine_FallCave', A, 'cave', 20, 15, 'Mine', 'a curtain of falling water seen from behind', places=['Aurora Ravine'])
door('AuroraRavine', 'fall-cave', 'AuroraRavine_FallCave', 'way-out')

# ------------------------------------------------------------ IGNIS

out('Ignis', I, 'village', 40, 40, 'Ignis', 'a red carpet up twelve broad steps to a keep of black wood and gold', at=sp('Ignis'), places=['Ignis'],
    shape='a terrace with torches half way up, the keep over it in the NW, a river of lava from the cone in the NE')
out('CinderCauseway', I, 'field', 100, 20, 'CinderCauseway', 'the Half Tree, green on one side and burnt on the other', at=sp('R04'), places=['R04 Cinder Causeway'],
    shape='three wide bends of cooled black lava across the sea')
meet('Ignis', 'down', 'AshenPaddies', 8, 3, ROCK)
meet('PaddyRoad', 'up', 'AshenPaddies', 7, 5, ROCK)
meet('Ignis', 'left', 'CinderFields', 29, 3, ROCK)
meet('CinderCauseway', 'right', 'CinderFields', 8, 5, ROCK)
neck('ignis', 'Ignis', 'CinderFields', 'HIDEYOSHI\'s spearmen in the west gatehouse', width=3)
castle('Ignis', I, ('flame in iron bowls along a red bridge', 'a bridge over a moat of lava between two terraces'),
       ('pillars of lava that rise and sink on a cross of rock', 'a cross of black rock in a lake of lava, a terrace at its far end'),
       'a wall of gourds, one for every battle won', (30, 24))
own('Ignis', I, 'Lodge', 'house', 15, 10, 'InHomes', 'a traveller boiling an egg in the bath water')
shared('Ignis', I, 'Shop', 'SHOP'), shared('Ignis', I, 'Ponigiri', 'PONIGIRI'), shared('Ignis', I, 'Bank', 'BANK')
own('Ignis', I, 'MysterySprings', 'hall', 15, 12, 'InHomes', 'a red curtain and a blue one, and steam under both')
own('Ignis', I, 'PagesHouse', 'house', 11, 9, 'InHomes', 'three beds and two lines drawn across the floor')
own('Ignis', I, 'Glassblower', 'house', 11, 9, 'InHomes', 'flutes of ash glass that ring when the door shuts')
out('IgnisCave_1F', I, 'cave', 30, 30, 'IgnisCave', 'an island of rock in a lake of lava', places=['Ignis Cave'])
out('IgnisCave_B1F', I, 'cave', 25, 20, 'IgnisCave', 'two hot springs in the dark, and a door of bronze', places=['Ignis Cave'])
door('Ignis', 'cave-mouth', 'IgnisCave_1F', 'way-out')
door('IgnisCave_1F', 'down', 'IgnisCave_B1F', 'up')
out('IgnisFloatingRock', I, 'roof', 30, 30, 'SkyRock', 'a pink crystal that hangs in a red sky', places=['Ignis Floating Rock'], shape='five slabs in the air, joined by nothing but light')
door('Ignis', 'chain-lift', 'IgnisFloatingRock', 'way-out')
neck('ignis', 'Ignis', 'chain-lift', 'the chain lift, locked until the crest is held', more='lift', width=1)
wait('ash-bridge', 'Ignis', 'R09 Ash Bridge', 'pugilis', 'up', 29, 3, EARTH, 'the north gate, along the crater\'s side')
neck('pugilis', 'Ignis', 'ash-bridge', 'the north gate, barred until the PUGILIS CREST', more='north', width=3)

# ------------------------------------------------------------ GREENLEAF

out('Greenleaf', G, 'village', 40, 40, 'Greenleaf', 'a castle inside a dome of glass, and a maze of hedges round it', at=sp('Greenleaf'), places=['Greenleaf'],
    shape='a square maze in the middle, a ring path with the houses outside it, a hollow stump in the SW')
out('OrchardRoad', G, 'field', 20, 80, 'OrchardRoad', 'pears in rows, and a ladder in every third tree', at=sp('R05', 0, 40), places=[TOLL5S],
    shape='a path between orchard rows, then under trees that stand closer with every step N')
out('OrchardBridge', G, 'field', 20, 40, 'OrchardBridge', 'a long bridge that one enters by day and leaves in the evening', at=sp('R05'), places=[TOLL5N],
    shape='a wood, a bridge of forty lamps, asphalt with yellow studs')
out('OldCoastWest', G, 'field', 50, 60, 'OldCoast', 'a square rock with a hole, and the sun in it', at=sp('R06'), places=['R06 Old Coast Road'],
    shape='two ways one over the other, a cliff with bent pines and the beach under it')
out('OldCoastEast', F, 'field', 50, 60, 'OldCoast', 'the ribs of a ship in the sand', at=sp('R06', 50, 0), places=['R06 Old Coast Road'],
    shape='three huts in the middle where cliff and beach meet, a bay, boulders with runnels in the E')
out('GreenleafFarm', G, 'field', 40, 40, 'GreenleafFarm', 'three curved steps of tea down to white sand', at=sp('Greenleaf Farm'), places=['Greenleaf Farm'],
    shape='three curved terraces that fall W to a beach, a glass house on the middle one')
out('GreenleafRavine', G, 'field', 40, 40, 'GreenleafRavine', 'a rope bridge over a gorge full of fern', at=sp('Greenleaf Ravine'), places=['Greenleaf Ravine'],
    shape='two rims and a bottom, a stream from the fall in the S between them')
meet('OrchardRoad', 'right', 'CinderCauseway', 6, 5, ROCK)
meet('OrchardRoad', 'up', 'OrchardBridge', 8, 3, EARTH)
meet('OrchardRoad', 'down', 'PearOrchard', 7, 5, EARTH)
meet('Greenleaf', 'up', 'PearOrchard', 8, 3, EARTH)
meet('OrchardBridge', 'up', 'EveningOrchard', 7, 5, EARTH)
meet('Greenleaf', 'right', 'HedgerowWest', 8, 3, EARTH)
meet('Greenleaf', 'down', 'CoastWood', 29, 3, EARTH)
meet('OldCoastWest', 'up', 'CoastWood', 8, 5, EARTH)
meet('Greenleaf', 'down', 'GreenleafRavine', 7, 3, EARTH)
meet('Greenleaf', 'left', 'GreenleafFarm', 19, 5, EARTH)
meet('OldCoastWest', 'right', 'OldCoastEast', 10, 6, GRASS)
seam('GreenleafFarm', 'GreenleafRavine', 'thick wood on the gorge\'s rim')
neck('greenleaf', 'Greenleaf', 'CoastWood', 'a hedge grown shut over the arch; MOTONARI\'s gardener has the only shears', width=3)
neck('fontaine', 'OrchardRoad', 'OrchardBridge', 'the toll gate: a tame ONIX lies across the road', width=3)
castle('Greenleaf', G, ('pale blue flags under a roof of glass, palms in tubs', 'a round court under the dome, a pool in its middle'),
       ('a vine that folds and unfolds over a pit', 'three knolls with a banner each, grass tunnels between them'),
       'books on every wall, and one open on the floor', (28, 28))
own('Greenleaf', G, 'Lodge', 'house', 15, 10, 'InGardens', 'a botanist with a cloth over his nose among forty flower pots')
shared('Greenleaf', G, 'Ponigiri', 'PONIGIRI'), shared('Greenleaf', G, 'Bank', 'BANK'), shared('Greenleaf', G, 'GoldMine', 'MINE')
own('Greenleaf', G, 'GardenersHouse', 'house', 11, 9, 'InGardens', 'the whole maze drawn on one wall, with a mark at every wrong turn')
own('Greenleaf', G, 'Bookbinder', 'house', 11, 9, 'InGardens', 'pages hung up to dry on strings like washing')
own('Greenleaf', G, 'Stump', 'house', 9, 9, 'InGardens', 'a stair cut round the inside of a tree')
out('Greenleaf_Woodlands', G, 'roof', 20, 20, 'Greenleaf', 'a ring of still light where everybody falls silent', shape='a round glade in old trees, a spring in its middle')
door('Greenleaf', 'woodlands', 'Greenleaf_Woodlands', 'way-out')
own('GreenleafFarm', G, 'SeedHouse', 'house', 11, 9, 'InGardens', 'a thousand seedlings under glass, each with a name', da='seed-house-door')
own('OrchardRoad', G, 'KeepersHouse', 'house', 11, 9, 'InGardens', 'a bowl of pears on a table with four different chairs', da='keeper-door')
own('OrchardRoad', G, 'TollHouse', 'house', 9, 8, 'InGardens', 'a tall pile of stamped tickets that nobody came to fetch', da='toll-door')
out('OldCoast_WreckHold', F, 'cave', 12, 10, 'Mine', 'a ship\'s lantern still lit, and a MEOWTH that sees to it')
door('OldCoastEast', 'wreck', 'OldCoast_WreckHold', 'way-out')
own('OldCoastEast', F, 'NetLoft', 'house', 9, 8, 'InGardens', 'a net so long that it goes three times round the room', da='net-loft-door')
own('OldCoastEast', F, 'CooksHut', 'house', 9, 8, 'InGardens', 'a pan wide enough for a MAGIKARP', da='cook-door')
own('OldCoastEast', F, 'OldLadysHut', 'house', 9, 8, 'InGardens', 'cotton in every corner, and two eyes in one heap of it', da='old-lady-door')

# ------------------------------------------------------------ FONTAINE

out('Fontaine', F, 'village', 40, 40, 'Fontaine', 'stone figures that pour the river over a white castle', at=sp('Fontaine'), places=['Fontaine'],
    shape='a round place with eight jets in the middle, causeways from it over shallow water, the keep in the SE')
out('FallsRoadNorth', F, 'field', 40, 60, 'FallsRoad', 'a bench behind the widest fall', at=sp('R07'), places=['R07 Falls Road'],
    shape='a high ledge road over the sea, five falls that cross it as fords')
out('FallsRoadSouth', F, 'field', 40, 60, 'FallsRoad', 'a red shrine on a rock out at sea', at=sp('R07', 0, 60), places=['R07 Falls Road'],
    shape='three ramps up from an arch of water, ledges back down')
out('ReedRoadNorth', F, 'field', 40, 40, 'ReedRoad', 'stone champions along a causeway, one plinth empty', at=sp('R08'), places=[TOLL8N],
    shape='a straight causeway over water, reeds to its W')
out('ReedRoadSouth', F, 'field', 40, 80, 'ReedRoad', 'a hut on stilts where somebody counts STARLY', at=sp('R08', 0, 40), places=[TOLL8S],
    shape='boardwalks in zigzag through reeds, a reef along the E')
out('FontaineFarm', F, 'field', 40, 40, 'FontaineFarm', 'a chequer of water with one dry tile in its heart', at=sp('Fontaine Farm'), places=['Fontaine Farm'],
    shape='dykes one tile wide in squares, a sluice house in the NE')
out('FontaineRavine', F, 'field', 40, 40, 'FontaineRavine', 'five pools, each spilling into the next', at=sp('Fontaine Ravine'), places=['Fontaine Ravine'],
    shape='a stair of five pools down to the sea, the path over every lip')
meet('Fontaine', 'up', 'WeirRoad', 8, 3, STONE)
meet('Fontaine', 'left', 'OldCoastPoint', 7, 3, EARTH)
meet('OldCoastEast', 'right', 'OldCoastPoint', 46, 5, EARTH)
meet('Fontaine', 'right', 'FallsRoadSouth', 8, 3, STONE)
meet('Fontaine', 'left', 'FontaineFarm', 28, 3, EARTH)
meet('Fontaine', 'down', 'FontaineRavine', 9, 3, EARTH)
meet('FallsRoadSouth', 'up', 'FallsRoadNorth', 12, 6, GRASS)
meet('FallsRoadNorth', 'up', 'SeaMeadows', 10, 6, GRASS)
meet('ReedRoadSouth', 'down', 'SeaMeadows', 10, 6, GRASS)
meet('ReedRoadNorth', 'up', 'ChampionsMile', 10, 5, STONE)
meet('ReedRoadSouth', 'up', 'ReedRoadNorth', 18, 3, PLANKS)
meet('Ignis', 'right', 'ReedRoadSouth', 19, 3, EARTH)
seam('AuroraRavine', 'FallsRoadNorth', 'the green cliff, its top wooded')
seam('AuroraRavine', 'SeaMeadows', 'the wall of the ravine, trees on top')
seam('GreenleafFarm', 'PearOrchard', 'the corner of a wood')
seam('OldCoastPoint', 'WeirRoad', 'a wood behind the hill')
seam('FontaineFarm', 'FontaineRavine', 'the ravine\'s wall')
neck('fontaine', 'Fontaine', 'FallsRoadSouth', 'the arch of falling water, too strong to pass', more='arch', width=3)
neck('fontaine', 'Ignis', 'ReedRoadSouth', 'the east gate beyond the lava bridge, barred until the FONTAINE CREST', more='ignis', width=3)
neck('pugilis', 'ReedRoadSouth', 'ReedRoadNorth', 'the toll gate on the boardwalk, stakes through the water to both banks', more='toll', width=3)
castle('Fontaine', F, ('eight spouts into one long basin, and a red bridge over it', 'a long basin, a walk along either side'),
       ('two dams, and a river that is high, low or gone', 'a river N to S through the middle, a bank on either side'),
       'a stringed thing on a stand, a window open to the falls', (30, 24))
own('Fontaine', F, 'Lodge', 'house', 15, 10, 'InGardens', 'a floor of glass, and MAGIKARP under it')
shared('Fontaine', F, 'Shop', 'SHOP'), shared('Fontaine', F, 'Ponigiri', 'PONIGIRI'), shared('Fontaine', F, 'Bank', 'BANK')
own('Fontaine', F, 'Boatbuilder', 'hall', 15, 12, 'InGardens', 'a ship that fills the room it was built in')
own('Fontaine', F, 'InstrumentMaker', 'house', 11, 9, 'InGardens', 'a WOOPER that holds one note')
own('FontaineFarm', F, 'SluiceHouse', 'house', 9, 8, 'InGardens', 'one great wheel, and a chart of every dyke', da='sluice-door')
out('FontaineRavine_SeaCave', F, 'cave', 20, 15, 'Mine', 'a door with a tide mark higher than your head')
door('FontaineRavine', 'sea-cave', 'FontaineRavine_SeaCave', 'way-out')
wait('pugilis-south', 'ChampionsMile', 'Pugilis', None, 'up', 11, 3, STONE, 'the causeway into PUGILIS')
wait('shoals', 'ReedRoadSouth', 'R49 Rainbow Shoals', 'cragspur', 'right', 9, 3, WATER, 'the boat stage, the one gap in the reef')
neck('cragspur', 'ReedRoadSouth', 'shoals', 'a chain across the boat stage, the one gap in the reef', more='stage', width=3)
wait('violight-south', 'EveningOrchard', 'Violight', None, 'up', 8, 3, EARTH, 'asphalt with yellow studs, the first lamps of VIOLIGHT')
later('Fontaine', 'R27 Southsand', 'cragspur', 'the boatbuilder\'s ferry to the southern sands')
later('AuroraRavine_FallCave', 'Mysterious Ruins', 'tower', 'the wall behind the fall opens')
later('IgnisCave_B1F', 'Shrine of Truth', 'tower', 'the bronze door opens')

ONE_WAY = []
batch('A1', 'AURORA', 'Aurora', 'AuroraCastle_Court', 'AuroraCastle_Field')
batch('A2', 'the farm, the ravine and the first road', 'AuroraFarm', 'AuroraRavine', 'PaddyRoad', 'AuroraRavine_FallCave')
batch('A3', 'the rooms of AURORA', 'AuroraCastle_Hall', 'AuroraCastle_Lord', 'Aurora_Lodge', 'Aurora_Mill', 'Aurora_Farmhouse', 'Aurora_SoldiersHouse', 'AuroraFarm_Hayloft')
batch('A4', 'what all kingdoms have', 'Aurora_Shop', 'Aurora_Ponigiri', 'Aurora_Smith', 'Aurora_Bank')
batch('A5', 'west and south of AURORA', 'HedgerowRoad', 'WeirRoad')
batch('B1', 'IGNIS', 'Ignis', 'CinderCauseway', 'IgnisCastle_Court', 'IgnisCastle_Field')
batch('B2', 'the cave and the rock of IGNIS', 'IgnisCave_1F', 'IgnisCave_B1F', 'IgnisFloatingRock')
batch('B3', 'the rooms of IGNIS', 'IgnisCastle_Hall', 'IgnisCastle_Lord', 'Ignis_Lodge', 'Ignis_MysterySprings', 'Ignis_PagesHouse', 'Ignis_Glassblower')
batch('B4', 'the shops of the south-west', 'Ignis_Shop', 'Ignis_Ponigiri', 'Ignis_Bank', 'Greenleaf_Ponigiri', 'Greenleaf_Bank', 'Fontaine_Shop', 'Fontaine_Ponigiri', 'Fontaine_Bank')
batch('C1', 'GREENLEAF', 'Greenleaf', 'GreenleafCastle_Court', 'GreenleafCastle_Field', 'Greenleaf_Woodlands')
batch('C2', 'the farm and the ravine of GREENLEAF', 'GreenleafFarm', 'GreenleafRavine', 'OrchardRoad', 'OrchardBridge')
batch('C3', 'the rooms of GREENLEAF', 'GreenleafCastle_Hall', 'GreenleafCastle_Lord', 'Greenleaf_Lodge', 'Greenleaf_GardenersHouse', 'Greenleaf_Bookbinder', 'Greenleaf_Stump', 'GreenleafFarm_SeedHouse')
batch('C4', 'the old coast', 'OldCoastWest', 'OldCoastEast', 'OldCoast_WreckHold')
batch('C5', 'huts by the road, and the mine', 'Greenleaf_GoldMine', 'OrchardRoad_KeepersHouse', 'OrchardRoad_TollHouse', 'OldCoastEast_NetLoft', 'OldCoastEast_CooksHut', 'OldCoastEast_OldLadysHut')
batch('D1', 'FONTAINE', 'Fontaine', 'FontaineCastle_Court', 'FontaineCastle_Field')
batch('D2', 'the farm and the ravine of FONTAINE', 'FontaineFarm', 'FontaineRavine', 'FontaineRavine_SeaCave')
batch('D3', 'the falls road', 'FallsRoadNorth', 'FallsRoadSouth')
batch('D4', 'the reed road', 'ReedRoadNorth', 'ReedRoadSouth')
batch('D5', 'the rooms of FONTAINE', 'FontaineCastle_Hall', 'FontaineCastle_Lord', 'Fontaine_Lodge', 'Fontaine_Boatbuilder', 'Fontaine_InstrumentMaker', 'FontaineFarm_SluiceHouse')

batch('W1', 'the longer roads round AURORA', 'AshenPaddies', 'HedgerowWest', 'WeirMeadow', 'CinderFields')
batch('W4', 'the longer orchard', 'PearOrchard', 'EveningOrchard')
batch('W2', 'the longer coast', 'CoastWood', 'OldCoastPoint')
batch('W3', 'the sea meadows', 'SeaMeadows')
batch('W5', 'the mile of champions', 'ChampionsMile')

# ------------------------------------------------------------ what each must hold

OVER = {}
QUIET = {'Aurora': 'a castle town', 'Ignis': 'a castle town', 'Greenleaf': 'a castle town', 'Fontaine': 'a castle town', 'Greenleaf_Woodlands': 'a holy glade: one rests here', 'AuroraRavine_FallCave': 'an empty hollow before the ruins',
         'OldCoast_WreckHold': 'only the MEOWTH that lives there', 'FontaineRavine_SeaCave': 'an empty cave with a door', 'Greenleaf_GoldMine': 'people work here', **{k + 'Castle_Court': 'inside a castle' for k in ('Aurora', 'Ignis', 'Greenleaf', 'Fontaine')},
         **{k + 'Castle_Field': 'a castle\'s battlefield' for k in ('Aurora', 'Ignis', 'Greenleaf', 'Fontaine')}}
HOLDS = {
    'AshenPaddies': ['fields half green and half burnt', 'the pond in the middle', 'two trainers\' clearings', 'wild: grass and crops'], 'HedgerowWest': ['three lanes between hedges', 'the bench at the window', 'wild: grass in the lanes'],
    'WeirMeadow': ['four crossings by stepping stones or planks', 'the pool with its island', 'wild: grass on both banks'], 'CinderFields': ['three pools of cooled lava', 'glowing cracks', 'wild: ash'],
    'PearOrchard': ['pears in rows', 'the well in its clearing', 'wild: grass between the rows'], 'EveningOrchard': ['old trees, the fruit growing fewer', 'an item in a dead end', 'wild: grass at the bends'],
    'CoastWood': ['the path in two loops', 'the first sand in the S', 'wild: grass in the wood'], 'OldCoastPoint': ['the spit, a hidden item at its end', 'the green hill', 'wild: grass on the hill, the sea'],
    'SeaMeadows': ['three headlands', 'two fords under low falls', 'a bench at every headland', 'wild: wide grass, the sea'], 'ChampionsMile': ['two rows of stone champions', 'two lagoons with reeds', 'huts on the water', 'wild: reeds and grass'],
    'Aurora': ['the castle on its low terrace in the NE, a white wall and a gatehouse before it', 'the yard with the well and the red banner (18-24, 16-21)', 'lodge, shop, rice-ball shop, smith, bank, the mill with its wheel, a farmhouse, the old soldier\'s house',
               'paddies between the lanes, ditches one tile wide; the round hill with one pine and a bench in the NW', 'the shingle beach in the SW: an upturned boat, the captain on his bench', 'RARE CANDY on the hill, GREAT BALL x3 behind the mill; hidden LUCKY COIN, SILK SCARF'],
    'AuroraFarm': ['the barn in the middle, a loop round it, four plots', 'the scarecrow in armour in the W plot', 'MIRACLE SEED in the loft, ORAN trees; hidden BIG MUSHROOM', 'wild: two plots of tall crops, tall grass by the pond; the pond for SURF'],
    'AuroraRavine': ['in from the W at row 42, the path N on three ledges, over the stream twice on flat stones', 'the pool (5-14, 8-16) under two falls, the cave behind the larger', 'MYSTIC WATER, HYPER POTION; hidden HEART SCALE', 'wild: grass on every ledge, water'],
    'PaddyRoad': ['rice with dykes in the S third, the strait and the bridge (rows 26-32), ash and rock in the N', 'the soldiers\' tent with a fire', 'POTION x2, POKé BALL x5; hidden ORAN BERRY in the haystack, BURN HEAL', 'wild: grass on both banks, water'],
    'HedgerowRoad': ['two square hedges, each with a gap', 'the hedge cut like a SNIVY', 'the pedlar\'s cart (24, 5)', 'the brook with a bridge at columns 36 to 42', 'SUPER POTION, CHERI trees; hidden TINYMUSHROOM', 'wild: grass round the hedges'],
    'WeirRoad': ['the weir of stone from N to S, water over it on the W', 'seven stone OSHAWOTT', 'the gravel bank with the broken sluice, the red bridge in the S', 'FRESH WATER; hidden PEARL', 'wild: grass on the bank, water'],
    'AuroraCastle_Hall': ['two guards, banners, a statue pair, the door to the court in the N'], 'AuroraCastle_Lord': ['the dais with the lord\'s cushion, a painted screen, the page'],
    'AuroraCastle_Court': ['the gate of the hall in the S, the way to the field in the W', 'raked sand, the folded wall, pines, two banners'],
    'AuroraCastle_Field': ['log fences, hay in heaps, room for a double battle', 'the way in at the S, the keep\'s side door in the N'],
    'Aurora_Lodge': ['a counter with the healer, mats with a low table, the PC in an alcove'], 'Aurora_Shop': ['counter, shelves, the sack'], 'Aurora_Ponigiri': ['counter, rice pots, MUNCHLAX'], 'Aurora_Smith': ['furnace, anvil, bench'], 'Aurora_Bank': ['counter, scales, strongbox'],
    'Aurora_Mill': ['cogs, sacks, the miller'], 'Aurora_Farmhouse': ['a hearth and six bowls'], 'Aurora_SoldiersHouse': ['the helmet, a low table'], 'AuroraFarm_Hayloft': ['hay, a ladder, MIRACLE SEED'], 'AuroraRavine_FallCave': ['the back of the fall; a wall in the N that is a door after the ending'],
    'Ignis': ['the stair of twelve steps with the red carpet, the terrace with torches, the keep in the NW', 'the cone in the NE, the lava river, one black bridge (22-25, 18-20)', 'lodge, shop, rice-ball shop, bathhouse, bank, the pages\' house, the glassblower', 'the olive wood in the SE', 'FIRE STONE, CHARCOAL; hidden RAWST BERRY, SOFT CLAY'],
    'CinderCauseway': ['cooled lava between rock stacks, steam from cracks', 'the Half Tree with the border stone', 'grass from the W', 'RED SHARD, HYPER POTION; hidden STARDUST', 'wild: grass in the W half, water'],
    'IgnisCastle_Hall': ['two guards, torches, the door to the court'], 'IgnisCastle_Lord': ['the dais, the gourds'], 'IgnisCastle_Court': ['a moat of lava, the red bridge, fire bowls'], 'IgnisCastle_Field': ['the cross of rock, pillars, four cold-water jars, the far terrace'],
    'Ignis_Lodge': ['counter, mats, PC'], 'Ignis_Shop': ['counter'], 'Ignis_Ponigiri': ['counter'], 'Ignis_Bank': ['counter'], 'Ignis_MysterySprings': ['two curtains, a bath of stone, an attendant'], 'Ignis_PagesHouse': ['three beds, two lines'], 'Ignis_Glassblower': ['an oven, a shelf of flutes'],
    'IgnisCave_1F': ['a ring round a lake of lava, an island (RED SHARD)', 'a side room behind boulders: HEAT ROCK; hidden STARDUST x2', 'wild: the floor'], 'IgnisCave_B1F': ['two springs, the bronze door in the N', 'wild: the floor'],
    'IgnisFloatingRock': ['five slabs, seven pairs of plates, the crystal on one, FLAME ORB on the last', 'wild: the slabs'],
    'Greenleaf': ['the maze (12-29, 10-29) with four gaps, the dome and the castle in its middle', 'the ring path with lodge, rice-ball shop, bank, gold mine, gardener, bookbinder', 'the stump (3-8, 28-33), the pool with lotus, the grove in the SE', 'LEAF STONE, MIRACLE SEED; hidden SUN STONE, ENERGYPOWDER'],
    'OrchardRoad': ['pear trees in rows with ladders and baskets (rows 40-79), the keeper\'s house', 'the join with the causeway in the E', 'a wood with a fallen tree, the toll house and the toll gate in the N', 'GREEN SHARD, SITRUS x3; hidden BIG ROOT', 'wild: grass between the rows and in the wood'],
    'OrchardBridge': ['the bridge (rows 22-34) with its lamps', 'the wood gives way to asphalt', 'ETHER; hidden PARLYZ HEAL', 'wild: grass at both ends'],
    'OldCoastWest': ['the cliff way and the beach way', 'the square rock with the hole', 'PEARL; hidden HEART SCALE x2', 'wild: grass on the cliff, water'], 'OldCoastEast': ['three huts (1-20, 24-36)', 'the ribs (20-32, 44-52), the hold\'s way in on the sea side', 'boulders with runnels in the E', 'REVIVE; hidden BIG PEARL, RED SHARD', 'wild: grass above the beach, water'],
    'GreenleafFarm': ['tea in three curved steps', 'the glass house (14-22, 10-15)', 'palms and white sand in the W', 'BIG ROOT, SITRUS x2; hidden PEARL', 'wild: grass between the tea'], 'GreenleafRavine': ['the rope bridge (10-28, 18), a path below and one above', 'the fall in the S, the hollow log', 'GREEN SHARD, TINYMUSHROOM x2; hidden HEAL POWDER', 'wild: fern on both banks, water'],
    'GreenleafCastle_Hall': ['guards, ivy, the door to the court'], 'GreenleafCastle_Lord': ['books, a dais with a desk'], 'GreenleafCastle_Court': ['flags, palms, the pool, the glass overhead'], 'GreenleafCastle_Field': ['three banner posts, heaps of grass in pairs, the vine bridge'],
    'Greenleaf_Woodlands': ['the spring, old trees, a stone to sit on'], 'Greenleaf_Lodge': ['counter, flower pots, PC'], 'Greenleaf_Ponigiri': ['counter'], 'Greenleaf_Bank': ['counter'], 'Greenleaf_GoldMine': ['rails, three walls for ROCK SMASH, one NUGGET a day'], 'Greenleaf_GardenersHouse': ['the map of the maze'],
    'Greenleaf_Bookbinder': ['a press, strings of pages'], 'Greenleaf_Stump': ['the stair, a window, MIRACLE SEED'], 'GreenleafFarm_SeedHouse': ['tables of seedlings'], 'OrchardRoad_KeepersHouse': ['a table, four chairs, pears'], 'OrchardRoad_TollHouse': ['a desk, the tickets'],
    'OldCoast_WreckHold': ['WATER STONE, the diary, the lantern'], 'OldCoastEast_NetLoft': ['the net'], 'OldCoastEast_CooksHut': ['the pan'], 'OldCoastEast_OldLadysHut': ['cotton, COTTONEE'],
    'Fontaine': ['the round place (12-24, 14-24) with the fountain of eight jets', 'the keep in the SE with water down its front into a moat', 'the arch of water in the E; red bridges; two OSHAWOTT of stone', 'lodge, two shops on stilts, the panning shallows, bank, boatbuilder, instrument maker', 'WATER STONE; hidden BIG PEARL, SEA INCENSE'],
    'FallsRoadNorth': ['five falls that cross the road as fords, the bench behind the widest', 'MYSTIC WATER; hidden RARE CANDY', 'wild: grass on the ledge, water'], 'FallsRoadSouth': ['three ramps, ledges, four falls', 'the shrine rock out at sea', 'SUPER POTION x2', 'wild: grass between the ramps, water'],
    'ReedRoadNorth': ['the causeway with stone champions, one plinth empty', 'HYPER POTION; hidden IRON', 'wild: reeds, water'], 'ReedRoadSouth': ['boardwalks on two levels, the watch hut on stilts', 'the boat stage in the E at row 10, the reef', 'the toll gate in the N', 'MAX REPEL; hidden DIVE BALL', 'wild: reeds, water'],
    'FontaineFarm': ['dykes in a chequer, lotus ponds', 'the sluice house (28-32, 6-10)', 'WAVE INCENSE, FRESH WATER x3; hidden RARE CANDY (17, 23)', 'wild: reeds on the dykes, water'], 'FontaineRavine': ['five pools, twin falls at the head', 'the sea cave at the foot', 'hidden SHOAL SALT x2', 'wild: grass by the pools, water'],
    'FontaineCastle_Hall': ['guards, a runnel in the floor'], 'FontaineCastle_Lord': ['the dais, the instrument'], 'FontaineCastle_Court': ['the basin, spouts, a red bridge'], 'FontaineCastle_Field': ['the river, two switches, two dams'],
    'Fontaine_Lodge': ['the glass floor, counter, PC'], 'Fontaine_Shop': ['counter'], 'Fontaine_Ponigiri': ['counter'], 'Fontaine_Bank': ['counter'], 'Fontaine_Boatbuilder': ['the ship on its stocks'], 'Fontaine_InstrumentMaker': ['strings, WOOPER'], 'FontaineFarm_SluiceHouse': ['the wheel, the chart'], 'FontaineRavine_SeaCave': ['the door that is dry only after the dam, RAINBOW GLASS'],
}
SPOTS = {
    'Aurora': ['wake', 'lodge', 'oichi', 'scholar'], 'AuroraCastle_Field': ['oichi', 'raiders'], 'AuroraCastle_Lord': ['seat', 'page'], 'AuroraRavine_FallCave': ['ruins-door'], 'PaddyRoad': ['naoshige', 'nagayasu', 'koroku'],
    'Ignis': ['lodge'], 'IgnisCastle_Lord': ['lord'], 'IgnisCave_B1F': ['bronze-door'], 'Greenleaf': ['lodge'], 'GreenleafCastle_Lord': ['lord'], 'Fontaine': ['lodge'], 'FontaineCastle_Lord': ['lord'], 'FontaineRavine_SeaCave': ['dry-door'], 'FallsRoadSouth': ['shrine'],
}
ONLY = {}
LEFT_OUT = {'a harbour in AURORA': 'the plan has none; the captain sits on the beach'}
OWNER = {'a court behind every castle gate': 'the plan has gate hall, battlefield and lord\'s room; a court after the picture of each castle stands between hall and field'}
