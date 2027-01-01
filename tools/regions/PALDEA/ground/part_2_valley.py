"""The atlas of PALDEA, second part: SOUTH PROVINCE, AREA ONE (the valley, its lakes, its ruins, the stair road) and LOS PLATOS. The grid is part_1_south's."""
from atlas_kit import *

S = 'SOUTH PROVINCE'
LANDS = [S]
A1 = 'South Province, Area One'

out('Valley', S, 'field', 60, 60, 'Valley', 'a creek with a white stone bridge, and the crater\'s first step blue behind the roofs of LOS PLATOS', at=(-20, -126),
    shape='a green bowl with a creek across it from NW to SE, the road round a pond, low hills W and E', places=[A1])
out('LosPlatos', S, 'village', 30, 30, 'LosPlatos', 'a bow of cobbles round a duck pond, and a red CENTER under the plane trees', at=(0, -156),
    shape='one street bent like a bow, a pond in its bend', places=['Los Platos'])
out('StairRoad', S, 'field', 50, 40, 'Valley', 'three terraces with a cypress at each corner, and the white causeway to the city above them', at=(-15, -196),
    shape='three steps of a giant, the road crossing from side to side', places=[A1])
out('ValleyLakes', S, 'field', 60, 50, 'Valley', 'a waterfall that comes over the north cliff into three ponds, one below the other', at=(40, -146),
    shape='three ponds like a string of beads from N to SE, meadows between them', places=[A1])
out('ValleyRuins', S, 'field', 50, 30, 'Ruins', 'a square of old columns before a shut door in the cliff', at=(40, -96),
    shape='a tongue of meadow between a river mouth and a beach, the ruin on its back', places=[A1])
take('area-one', 'Valley')
grid('Valley', 'up', 'LosPlatos', 12, 4, EARTH)
grid('LosPlatos', 'up', 'StairRoad', 17, 4, EARTH)
grid('Valley', 'right', 'ValleyLakes', -112, 6, GRASS)
grid('Valley', 'right', 'ValleyRuins', -85, 6, GRASS)
river('Valley', 'ValleyRuins', -76, 4)
grid('ValleyLakes', 'down', 'ValleyRuins', 62, 6, GRASS)
seam('ValleyRuins', 'LighthouseHill', 'the sea cliff of the headland')

common('LAYOUT_PALDEA_TREASURE_SHRINE', 17, 14, 'cave', 'Shrine', 'a pedestal in a ring of stakes, and nothing on it that one can see')
shared('ValleyRuins', S, 'GrasswitherShrine', 'LAYOUT_PALDEA_TREASURE_SHRINE')
MAPS[full('ValleyRuins_GrasswitherShrine')]['places'] = ['Grasswither Shrine']
neck('klawf', 'ValleyRuins', 'grasswither-shrine-door', 'the old door, which nothing but the charge that breaks rocks can open', more='shrine', width=1)

common('LAYOUT_PALDEA_HOME', 11, 9, 'house', 'InHomes', 'a table with an oilcloth, a stove of blue tiles, a door to the yard')
shared('LosPlatos', S, 'GrandmothersHouse', 'LAYOUT_PALDEA_HOME')
shared('LosPlatos', S, 'BakersHouse', 'LAYOUT_PALDEA_HOME')
shared('LosPlatos', S, 'PottersHouse', 'LAYOUT_PALDEA_HOME')
shared('LosPlatos', S, 'FarmersHouse', 'LAYOUT_PALDEA_HOME')
own('LosPlatos', S, 'Cafe', 'shop', 13, 10, 'InCafe', 'a long counter with a coffee machine like an engine')
own('LosPlatos', S, 'StudyHouse', 'house', 12, 10, 'InHomes', 'a wall of maps of the crater, and a telescope that points at it')

wait('mesagoza', 'StairRoad', 'Mesagoza', 'nemona2', 'up', 24, 3, WHITE, 'the causeway over the moat to the city\'s south gate')
neck('nemona2', 'StairRoad', 'mesagoza', 'NEMONA in the middle of the causeway', width=3)
wait('area-two-south', 'StairRoad', 'South Province, Area Two', 'treasure', 'left', 20, 5, GRASS, 'the green land bridge NW; a guard of the Academy until the Treasure Hunt')
neck('treasure', 'StairRoad', 'area-two-south', 'a guard of the Academy on the land bridge', more='south', width=3)
wait('area-four', 'Valley', 'South Province, Area Four', 'katy', 'left', 30, 5, GRASS, 'KATY\'s farmers keep the gate of the orchards shut')
neck('katy', 'Valley', 'area-four', 'a farm gate across the track W', more='south', width=3)
wait('area-five', 'ValleyLakes', 'South Province, Area Five', 'klawf', 'right', 26, 5, EARTH, 'the stone bridge E; fallen red rocks on its far end')
neck('klawf', 'ValleyLakes', 'area-five', 'red rocks on the stone bridge', more='lakes', width=2)
wait('area-three-south', 'ValleyLakes', 'South Province, Area Three', 'giacomo', 'up', 44, 5, EARTH, 'the gap in the N cliff; a cart of SEGIN SQUAD stands in it')
neck('giacomo', 'ValleyLakes', 'area-three-south', 'a loudspeaker cart chained across the road', more='south', width=3)
wait('sea-ruins', 'ValleyRuins', 'South Paldean Sea', 'dondozo', 'right', 20, 3, WATER, 'the river mouth, between two reefs')
neck('dondozo', 'ValleyRuins', 'sea-ruins', 'the tide race turns every swimmer back', more='mouth', width=3)

batch('S4', 'the valley and LOS PLATOS', 'Valley', 'LosPlatos')
batch('S5', 'the lakes, the ruins, the stair road', 'StairRoad', 'ValleyLakes', 'ValleyRuins')
batch('S6', 'the rooms of LOS PLATOS and the shrine', 'LosPlatos_GrandmothersHouse', 'LosPlatos_BakersHouse', 'LosPlatos_PottersHouse', 'LosPlatos_FarmersHouse', 'LosPlatos_Cafe', 'LosPlatos_StudyHouse', 'ValleyRuins_GrasswitherShrine')

OVER = {}
QUIET = {'LosPlatos': 'a village', 'ValleyRuins_GrasswitherShrine': 'only WO-CHIEN sleeps here, and the stakes decide when'}
HOLDS = {
    'Valley': ['the road from ARVEN\'s gap N, round the W side of a pond, over the stone bridge, to the S end of LOS PLATOS; 3 wide', 'a creek from the NW corner to the SE, 3 to 5 wide, walked over by the bridge alone', 'four meadows of tall grass, one on each side of the creek at least; plane trees, olives on the W hill, a line of cypresses by the road',
               'W hill with a spring and a small cave hole; E hill with a lookout', 'a sign where the tracks E part: lakes N, ruins S', 'TM, ZINC, hidden thing by the spring', 'wild: LECHONK, TAROUNTULA, PAWMI, HOPPIP, FLETCHLING, FIDOUGH, YUNGOOS, SKWOVET, SHINX, RALTS, AZURILL and WOOPER by the water; rare SPARRUFF, CUBBUG'],
    'LosPlatos': ['the street bent like a bow, 3 to 4 wide, from the S road to the N road; a square in the bend', 'the CENTER at the E end of the square, two free tiles before it', 'duck pond in the NW with benches, lily pads, a white fence', 'six cream houses, no two beside each other alike; the cafe with three parasols; orange trees, plane trees, pots, crates',
                  'the lookout wall in the N, towards the Academy', 'TM085'],
    'StairRoad': ['the road from LOS PLATOS up three terraces, a flight of steps in each face, each at another place', 'a CENTER at the foot of the causeway, room for a battle on the last terrace', 'the causeway N over a moat, 3 wide', 'a cliff-top track W to the land bridge', 'tall grass on the first two terraces', 'TM, HP UP on a ledge', 'wild: MASCHIFF, ROOKIDEE, MUDBRAY, LITLEO, SHROODLE, DEERLING; rare SPARRUFF'],
    'ValleyLakes': ['three ponds, each with an islet, joined by short streams; the fall in the N cliff', 'a road E to the stone bridge and its rocks, one N to the gap in the cliff', 'reeds and lily pads, tall grass at two shores', 'LUXURY BALL and a TM on islets, by SURF', 'wild: BUIZEL, CHEWTLE, PSYDUCK, SURSKIT, FLAMIGO, TADBULB; rare FLOATOY in the water'],
    'ValleyRuins': ['a court of old paving under a low cliff, columns round it, some fallen; the door in the cliff', 'the arch where the track from the valley comes in', 'the river mouth in the E, a beach along the S', 'HP UP behind a column, TM in the court', 'wild: BRONZOR, DROWZEE, GREAVARD, TINKATINK in the grass between the columns; WIGLETT, CRABRAWLER on the sand'],
    'ValleyRuins_GrasswitherShrine': ['a round hollow, a ring of eight stakes, a pedestal; one look for all four shrines, the signs differ by script'],
    'LosPlatos_GrandmothersHouse': ['a kitchen that is the whole house: table, tiled stove, a bed in the corner; shared by many houses, so nothing that is true of one alone'],
    'LosPlatos_BakersHouse': ['the same room'], 'LosPlatos_PottersHouse': ['the same room'], 'LosPlatos_FarmersHouse': ['the same room'],
    'LosPlatos_Cafe': ['a counter with cups, three round tables, a board with the meals of the day'],
    'LosPlatos_StudyHouse': ['maps of the crater on the wall, a telescope at the window, heaps of books'],
}
SPOTS = {
    'Valley': ['cramorant-view', 'spring'],
    'LosPlatos': ['center', 'nemona', 'lookout'],
    'StairRoad': ['center', 'nemona'],
    'ValleyLakes': ['fall-foot', 'islet'],
    'ValleyRuins': ['court', 'pillar'],
    'ValleyRuins_GrasswitherShrine': ['pedestal'],
    'LosPlatos_Cafe': ['keeper'],
    'LosPlatos_StudyHouse': ['scholar'],
}
ONLY = {'Valley': 'the creek with its bridge', 'StairRoad': 'the terraces and the causeway', 'ValleyLakes': 'the ponds and the fall'}
LEFT_OUT = {}
OWNER = {}
