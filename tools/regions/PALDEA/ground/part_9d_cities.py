"""The atlas of PALDEA, thirteenth part: CASCARRAFA, WEST PROVINCE, AREA THREE, and MEDALI. The grid is part_1_south's."""
from atlas_kit import *

W, K, M = 'WEST PROVINCE', 'CASCARRAFA', 'MEDALI'
LANDS = [K, M]
M_ = 'Medali'
W1, W2, W3 = 'West Province, Area One', 'West Province, Area Two', 'West Province, Area Three'

out('Cascarrafa', K, 'city', 70, 50, 'Cascarrafa', 'water that runs down through a white city, and blue roofs under palms', at=(-175, -322),
    shape='three terraces one on the other, a fountain on the top one, its water down two falls to a pool; houses round the foot', places=['Cascarrafa'])
out('MoorSouth', W, 'field', 70, 44, 'Moor', 'a grey moor with walls that nobody mends, and wind', at=(-130, -366),
    shape='a cross of roads between dry walls, a mere SW, a low hill NE', places=[W3])
out('RiverMoor', W, 'field', 60, 50, 'Moor', 'a broad river that turns under ruins, mist on the far bank', at=(-130, -416),
    shape='a river along the N, ruins W, one road S to E', places=[W3])
out('Terraces', W, 'field', 50, 50, 'Moor', 'a smooth white tower with a shut steel door, all alone on the moor', at=(-60, -366),
    shape='three steps of rock down from the NE, the tower on a flat place S', places=[W3])
out('Medali', M, 'city', 60, 40, 'Medali', 'the smell of a grill in every street, gold trees, red awnings', at=(-70, -406),
    shape='a grid of two long streets and three short ones, the eatery in the middle, a park W', places=['Medali'])

take('cascarrafa-south', 'Cascarrafa')
take('west-three', 'Terraces')
take('medali-east', 'Medali')
grid('Cascarrafa', 'up', 'MoorSouth', -122, 6, GRASS)
grid('MoorSouth', 'up', 'RiverMoor', -104, 6, GRASS)
grid('MoorSouth', 'right', 'Terraces', -354, 6, GRASS)
grid('RiverMoor', 'right', 'Medali', -386, 3, EARTH)
neck('kofu', 'RiverMoor', 'Medali', 'a jam of food carts before the W gate', more='west', width=3)
seam('Terraces', 'Medali', 'the edge of the plateau, trees on it')
seam('Terraces', 'Academy', 'the crater wall behind the Academy')
seam('MoorSouth', 'Medali', 'the edge of the plateau, trees on it')

wait('asado-east', 'Cascarrafa', 'Asado Desert', 'larry', 'left', 21, 3, EARTH, 'the W gate')
neck('larry', 'Cascarrafa', 'asado-east', 'a warden of the League: something tears round in the sand', more='west', width=3)
wait('west-two', 'MoorSouth', W2, None, 'left', 21, 6, GRASS, 'the road to the sea')
wait('lake-shore', 'RiverMoor', 'Casseroya South shore', 'eri', 'left', 14, 3, EARTH, 'the S bridge of the lake')
neck('eri', 'RiverMoor', 'lake-shore', 'CAPH SQUAD\'s barricade', more='moor', width=3)
wait('medali-north', 'Medali', 'Glaseado West slope', 'tulip', 'up', 46, 3, EARTH, 'the snow gate')
neck('tulip', 'Medali', 'medali-north', 'the stewards of RYME\'s concert ask for a pass', width=3)
later('RiverMoor', 'Glaseado West slope', 'tulip', 'by MEDALI and the snow gate')
later('Terraces', 'Zero Gate', 'penny', 'the lift tower, drawn with the ZERO GATE')
later('Medali', 'Zero Gate', 'penny', 'by the moor and the lift tower')

shared('Cascarrafa', K, 'Gym', 'GYM')
MAPS[full('Cascarrafa_Gym')]['places'] = ['Cascarrafa']
own('Cascarrafa_Gym', K, 'Basin', 'roof', 24, 20, 'Cascarrafa', 'a floor of white blocks with water on three sides', name='Cascarrafa_Basin', da='field-door')
MAPS[full('Cascarrafa_Basin')]['shape'] = 'a square floor in a basin, a rail round it, the way in S'
shared('Cascarrafa', K, 'Mart', 'GOODS_SHOP')
shared('Cascarrafa', K, 'Deli', 'FOOD_SHOP')
shared('Cascarrafa', K, 'Boutique', 'BOUTIQUE')
shared('Cascarrafa', K, 'TilersHouse', 'HOME')
shared('Cascarrafa', K, 'RibbonHouse', 'HOME')
shared('Medali', M, 'Gym', 'GYM')
MAPS[full('Medali_Gym')]['places'] = ['Medali']
own('Medali_Gym', M, 'Yard', 'roof', 24, 20, 'Medali', 'the yard behind the eatery and the GYM, where the tables are pushed aside and a court comes out', name='Medali_Yard', da='field-door')
shared('Medali', M, 'Eatery', 'FOOD_SHOP')
MAPS[full('Medali_Yard')]['shape'] = 'a paved yard in a hedge, tables along both sides, the way in S'
shared('Medali', M, 'Mart', 'GOODS_SHOP')
shared('Medali', M, 'Deli', 'FOOD_SHOP')
shared('Medali', M, 'NorthFlat', 'FLAT')
shared('Medali', M, 'SouthFlat', 'FLAT')
shared('Medali', M, 'CooksHouse', 'HOME')

batch('B1', 'CASCARRAFA', 'Cascarrafa', 'Cascarrafa_Gym', 'Cascarrafa_Basin', 'Cascarrafa_Mart', 'Cascarrafa_Deli', 'Cascarrafa_Boutique', 'Cascarrafa_TilersHouse')
batch('B2', 'AREA THREE', 'MoorSouth', 'RiverMoor', 'Cascarrafa_RibbonHouse')
batch('B3', 'the terraces and MEDALI', 'Terraces', 'Medali', 'Medali_Yard', 'Medali_Gym', 'Medali_Mart', 'Medali_Deli')
batch('B4', 'the flats of MEDALI', 'Medali_NorthFlat', 'Medali_SouthFlat', 'Medali_CooksHouse', 'Medali_Eatery')

OVER = {('Segin Squad\'s Base', 'Cascarrafa'): 'by the canyon N of the fort', (W1, 'Cascarrafa'): 'by the canyon behind SEGIN SQUAD\'s fort', (W1, 'Asado Desert'): 'by the same canyon, its W road', ('Medali Cave', M_): 'the W end of the cave has fallen in; MEDALI is reached by its E gate'}
QUIET = {'Cascarrafa': 'a city', 'Cascarrafa_Basin': 'a field of the GYM', 'Medali': 'a city', 'Medali_Yard': 'a field of the GYM'}
ROOM = ['the shared room']
HOLDS = {
    'Cascarrafa': ['a fountain on the top terrace, two falls, a round pool', 'a CENTER N, a CENTER SW', 'the GYM SE and its court', 'a MART, a deli, a boutique, two houses', 'three gates: S, W (a warden) and N'],
    'MoorSouth': ['dry walls round old fields', 'a mere SW', 'a CENTER where the roads cross', 'TM072, TM111', 'wild: JIGGLYPUFF, EEVEE, GIRAFARIG, PINECO, SHROOMISH, ZORUA, STEENEE, KOMALA, APPLIN, TANDEMAUS, MABOSSTIFF, CYCLIZAR, GREAVARD; rare MONOHM'],
    'RiverMoor': ['a river N', 'ruins W with a DAWN STONE', 'the W gate of MEDALI, carts before it, 3 wide', 'the way W to the lake, barred', 'TM011, TM096', 'wild: VOLTORB, ELECTRODE, DITTO, SUDOWOODO, JUMPLUFF, URSARING, BRELOOM, VIGOROTH, TROPIUS, BOMBIRDIER, SLIGGOO; GYARADOS in the river; rare DIALITH'],
    'Terraces': ['three steps of rock', 'the lift tower, its door shut', 'TM009, TM066', 'wild: ESPEON, FOONGUS, DEDENNE, MIMIKYU, CETODDLE, ROCKRUFF, ALTARIA, LYCANROC; rare DIALITH, MONOHM'],
    'Medali': ['the TREASURE EATERY in the middle', 'a CENTER E, the GYM W, a court, a park', 'a MART, a deli, three houses', 'three gates: W, E and N, a neck at each'],
    'Cascarrafa_Gym': ['a desk, a screen, a door in the N wall'], 'Cascarrafa_Basin': ['a floor in a basin'], 'Medali_Gym': ['a desk, a screen'], 'Medali_Yard': ['a yard, tables, a hedge'],
    **{k: ROOM for k in ('Medali_Eatery', 'Cascarrafa_Mart', 'Cascarrafa_Deli', 'Cascarrafa_Boutique', 'Cascarrafa_TilersHouse', 'Cascarrafa_RibbonHouse', 'Medali_Mart', 'Medali_Deli', 'Medali_NorthFlat', 'Medali_SouthFlat', 'Medali_CooksHouse')},
}
SPOTS = {'Cascarrafa': ['center-north', 'center-south', 'kofu', 'fountain'], 'MoorSouth': ['center'], 'RiverMoor': ['ruin'], 'Terraces': ['lift'], 'Medali': ['center', 'eatery', 'court'], 'Cascarrafa_Gym': ['desk'], 'Cascarrafa_Basin': ['middle'], 'Medali_Gym': ['desk'], 'Medali_Yard': ['middle']}
ONLY = {}
LEFT_OUT = {}
OWNER = {}
