"""The atlas of PALDEA, seventh part: SOUTH PROVINCE, AREA THREE with the STONY CLIFFS, and ARTAZON. The grid is part_1_south's."""
from atlas_kit import *

S, A = 'SOUTH PROVINCE', 'ARTAZON'
LANDS = [A]
A3, E1 = 'South Province, Area Three', 'East Province, Area One'

out('AreaThree', S, 'field', 60, 40, 'Stony', 'the red wall of the crater along the whole N side, and under it a red CENTER', at=(50, -246),
    shape='a stony meadow under the crater wall, a road that climbs NE and then runs straight E', places=[A3])
out('StonyCliffs', S, 'field', 60, 60, 'Stony', 'red cliffs full of holes, shaped like a C, and a ring of bare ground in its arms', at=(50, -206),
    shape='three ledges in the shape of a C that opens W, a bare ring in the middle with a cave mouth over it', places=['Stony Cliffs', A3])
out('StonyPlateau', S, 'field', 40, 40, 'Stony', 'high bare ground with one ruin, and nothing S of it but air', at=(110, -196),
    shape='a bare shelf, a ring of columns, a drop on every side', places=[A3])
out('Artazon', A, 'city', 60, 50, 'Artazon', 'a great white shell on a round plaza, and beds of red, yellow and violet on all sides', at=(110, -246),
    shape='a round plaza with four streets; a hedge maze N, the GYM S, a pool SW, a lawn of sunflowers SE', places=['Artazon'])
take('area-three', 'AreaThree')
take('area-three-south', 'StonyCliffs')
seam('Mesagoza', 'StonyCliffs', 'the moat of the city and the back of the cliffs')
seam('StonyCliffs', 'Artazon', 'the back of the cliffs, trees of the town')
seam('StonyPlateau', 'Artazon', 'the drop from the plateau, trees of the town under it')
grid('AreaThree', 'down', 'StonyCliffs', 78, 6, EARTH)
grid('AreaThree', 'right', 'Artazon', -224, 3, WHITE)
grid('StonyCliffs', 'right', 'StonyPlateau', -172, 6, GRASS)
neck('klawf', 'AreaThree', 'Artazon', 'a rockfall KLAWF brought down, across the road before the west gate', width=3)
wait('artazon-north', 'Artazon', E1, 'brassius', 'up', 50, 3, WHITE, 'the north gate')
neck('brassius', 'Artazon', 'artazon-north', 'BRASSIUS\' new statue lies on its cart in the gate', width=3)
later('AreaThree', E1, 'brassius', 'through ARTAZON and its north gate, the same choke')
later('StonyCliffs', 'South Province, Area Five', 'klawf', 'S to the lakes and over their stone bridge E, the same choke')

shared('Artazon', A, 'Gym', 'GYM')
MAPS[full('Artazon_Gym')]['places'] = ['Artazon']
own('Artazon_Gym', A, 'Pen', 'roof', 24, 20, 'Artazon', 'a fenced lawn with a gap for every SUNFLORA that has run off', name='Artazon_Pen', da='field-door')
MAPS[full('Artazon_Pen')]['shape'] = 'a fenced lawn between beds, one gate in the S'
shared('Artazon', A, 'Bakery', 'FOOD_SHOP')
shared('Artazon', A, 'Deli', 'FOOD_SHOP')
shared('Artazon', A, 'Mart', 'GOODS_SHOP')
shared('Artazon', A, 'PaintersHouse', 'HOME')
shared('Artazon', A, 'GardenersHouse', 'HOME')

batch('V1', 'AREA THREE and ARTAZON', 'AreaThree', 'Artazon')
batch('V2', 'the STONY CLIFFS', 'StonyCliffs', 'StonyPlateau')
batch('V3', 'the rooms of ARTAZON and the pen', 'Artazon_Gym', 'Artazon_Pen', 'Artazon_Bakery', 'Artazon_Deli', 'Artazon_Mart', 'Artazon_PaintersHouse', 'Artazon_GardenersHouse')

OVER = {}
QUIET = {'Artazon': 'a town', 'Artazon_Pen': 'a field of the GYM'}
HOLDS = {
    'AreaThree': ['the bridge from MESAGOZA, 3 wide, comes in at the W edge; trees along the bank, no landing for swimmers', 'the crater wall along the N, ruins under it', 'a CENTER N of the road, a pond S of it', 'the road to ARTAZON, 3 wide before the gate; the road S to the cliffs',
                  'wild: GROWLITHE, SHINX, LITLEO, FLETCHINDER, ROOKIDEE, SKIDDO, PAWMI, YUNGOOS, SLAKOTH, SHROOMISH, MAKUHITA, GULPIN, SPOINK; GOOMY and BASCULIN in the pond; rare KITLING'],
    'StonyCliffs': ['ledges of red rock in the shape of a C, flights of steps between them', 'the bare ring in the middle where KLAWF comes to eat, a cave mouth over it', 'the road from the lakes in the S, the road N, the way E to the plateau', 'a watch tower', 'TM080, TM055, a MOON STONE',
                    'wild: KLAWF, NACLI, RUFFLET, SWABLU, ZANGOOSE, SEVIPER, BAGON, AXEW, CHARCADET, TINKATINK, BRONZOR, STUNKY, STANTLER; rare BIRBIE'],
    'StonyPlateau': ['a bare shelf with a ring of old columns', 'the drop S and E', 'TM157', 'wild: VIGOROTH, DROWZEE, DUNSPARCE, SKIPLOOM, DEERLING, TOEDSCOOL, HAPPINY; rare KITLING'],
    'Artazon': ['the round plaza with the great shell', 'the hedge maze N, TM026 in its heart', 'the GYM and the court S, the CENTER W of the plaza', 'a pool SW, sunflowers SE, statues', 'the north gate, 3 wide'],
    'Artazon_Gym': ['a desk, a screen, the BALL in the floor, a door in the N wall'], 'Artazon_Pen': ['a fence round a lawn, a gate in the S, sunflowers'],
    'Artazon_Bakery': ['the shared shop'], 'Artazon_Deli': ['the shared shop'], 'Artazon_Mart': ['the shared shop'], 'Artazon_PaintersHouse': ['the shared room'], 'Artazon_GardenersHouse': ['the shared room'],
}
SPOTS = {'AreaThree': ['center'], 'StonyCliffs': ['klawf', 'tower'], 'StonyPlateau': ['ruin'], 'Artazon': ['center', 'brassius'], 'Artazon_Gym': ['desk'], 'Artazon_Pen': ['gate']}
ONLY = {}
LEFT_OUT = {}
OWNER = {}
