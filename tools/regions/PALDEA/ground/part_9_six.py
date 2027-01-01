"""The atlas of PALDEA, ninth part: ALFORNADA CAVERN, SOUTH PROVINCE, AREA SIX and ALFORNADA. The grid is part_1_south's."""
from atlas_kit import *

S, A = 'SOUTH PROVINCE', 'ALFORNADA'
LANDS = [A]
A6, W1 = 'South Province, Area Six', 'West Province, Area One'

out('AlfornadaCavern', S, 'cave', 50, 50, 'Cavern', 'green pools in the dark, and crystals that shine with nobody to see it',
    shape='four halls in a ring, a pool in three of them, a shelf NW', places=['Alfornada Cavern'])
out('AlfornadaCavernPit', S, 'cave', 50, 40, 'Cavern', 'a pool as wide as a town square, and one road that goes round it',
    shape='a ring of floor round a pool, shelves W and E', places=['Alfornada Cavern'])
out('AlfornadaCavernTop', S, 'cave', 40, 30, 'Cavern', 'a gallery where the walls are lit by their own crystals',
    shape='one gallery that turns three times and ends in daylight', places=['Alfornada Cavern'])
out('SixTower', S, 'field', 50, 50, 'Heath', 'a white tower that leans out of a lake, water running from its windows', at=(-130, -120),
    shape='a high bank N with a broad fall, a lake under it, purple heath S', places=[A6, 'Leaking Tower'])
out('SixCoast', S, 'field', 50, 40, 'Heath', 'purple heather to the very edge, and the sea a long way down', at=(-230, -110),
    shape='a heath that narrows to a head in the SW, a cliff all round it, one strip of sand S', places=[A6])
out('Alfornada', A, 'city', 50, 50, 'Alfornada', 'coral roofs stacked up a white hill, and the smoke of one kiln', at=(-180, -120),
    shape='three shelves, one street that climbs them by three flights of steps; the court at the top beside a pillar', places=['Alfornada'])

door('AreaFourBeach', 'cavern-mouth', 'AlfornadaCavern', 'foot')
neck('quaking', 'AreaFourBeach', 'cavern-mouth', 'rock that fell in the mouth when the ground shook; quiet ground lets the diggers clear it', more='foot', width=1)
door('AlfornadaCavern', 'up', 'AlfornadaCavernPit', 'down')
door('AlfornadaCavernPit', 'up', 'AlfornadaCavernTop', 'down')
door('AlfornadaCavernTop', 'top', 'SixTower', 'cavern-top')
later('AlfornadaCavernPit', W1, 'quaking', 'the N mouth, over the gap at the end of the road')

climb('AreaFourBeach', 'SixTower', 'heath', 'the cliff over the cave mouth; nothing but ROCK CLIMB goes up or down it')
grid('SixTower', 'right', 'AreaFourBeach', -88, 5, GRASS)
seam('SixTower', 'AreaFourLakes', 'the white cliff under the heath, trees at its foot')
grid('Alfornada', 'right', 'SixTower', -94, 6, GRASS)
grid('SixCoast', 'right', 'Alfornada', -94, 6, GRASS)
later('SixTower', W1, 'dondozo', 'down the N cliff with ROCK CLIMB')
wait('sea-six', 'SixCoast', 'West Paldean Sea', 'dondozo', 'left', 24, 3, WATER, 'between two tall islets')
neck('dondozo', 'SixCoast', 'sea-six', 'the tide race between the islets turns every swimmer back', more='sea', width=3)
later('SixCoast', 'South Paldean Sea', 'dondozo', 'out between the islets and round the head')

shared('Alfornada', A, 'Gym', 'GYM')
MAPS[full('Alfornada_Gym')]['places'] = ['Alfornada']
own('Alfornada_Gym', A, 'Stage', 'roof', 24, 20, 'Alfornada', 'a white floor with a jar at each corner, and a crowd that waits for your face', name='Alfornada_Stage', da='field-door')
MAPS[full('Alfornada_Stage')]['shape'] = 'a square floor of cobbles in a rail, heather round it, the way in S'
shared('Alfornada', A, 'Mart', 'GOODS_SHOP')
shared('Alfornada', A, 'Bakery', 'FOOD_SHOP')
shared('Alfornada', A, 'PottersHouse', 'HOME')
shared('Alfornada', A, 'GlazersHouse', 'HOME')
shared('Alfornada', A, 'ShepherdsHouse', 'HOME')

batch('X1', 'AREA SIX and ALFORNADA', 'SixTower', 'Alfornada')
batch('X2', 'the coast of the heath', 'SixCoast')
batch('X3', 'ALFORNADA CAVERN', 'AlfornadaCavern', 'AlfornadaCavernPit', 'AlfornadaCavernTop')
batch('X4', 'the rooms of ALFORNADA', 'Alfornada_Gym', 'Alfornada_Stage', 'Alfornada_Mart', 'Alfornada_Bakery', 'Alfornada_PottersHouse', 'Alfornada_GlazersHouse', 'Alfornada_ShepherdsHouse')

OVER = {}
QUIET = {'Alfornada': 'a town', 'Alfornada_Stage': 'a field of the GYM'}
HOLDS = {
    'AlfornadaCavern': ['the low mouth SE, four halls in a ring, green pools', 'its lowest hall, crystals round a light from above', 'TM152, TM007', 'wild: DIGLETT, LARVITAR, HARIYAMA, SABLEYE, MEDICHAM, GIBLE, MUDBRAY, NACLSTACK, TOXTRICITY, BANETTE; rare TACTITE, SWABONE'],
    'AlfornadaCavernPit': ['a wide pool in the middle', 'the road round it, shelves W and E', 'the N mouth to the road of WEST PROVINCE, AREA ONE', 'TM157, TM036', 'wild: DUGTRIO, PUPITAR, GABITE, BAGON, SHELGON, DRIFBLIM, LYCANROC, SALAZZLE, LOKIX; rare TACTITE, SWABONE'],
    'AlfornadaCavernTop': ['a gallery of crystals', 'the mouth to the heath', 'TM158', 'wild: AMPHAROS, MISMAGIUS, GALLADE, DEINO, GLIMMET, SHELGON; rare TACTITE'],
    'SixTower': ['the LEAKING TOWER in its lake under the fall, TM166 on the islet at its foot', 'the mouth of the cavern in the bank', 'ruins by the road to the town', 'the cliff to AREA FOUR, E', 'wild: HYPNO, CHANSEY, SCYTHER, MISDREAVUS, DONPHAN, ALTARIA, BRONZONG, GOGOAT, KLEFKI, MUDSDALE, HATTREM, TINKATUFF, ESPATHRA; GOLDUCK, WHISCASH, DREDNAW, VAPOREON in the lake; rare GEOMOSS'],
    'SixCoast': ['a path through heather to the head', 'the cliff, one flight of steps to a strip of sand', 'tall islets, a gap between two of them', 'TM117, SHINY_STONE', 'wild: VESPIQUEN, HONCHKROW, RUFFLET, SYLVEON, SUNFLORA, LILLIGANT, GOTHITELLE, DREEPY, PAWMO, BOMBIRDIER, BELLIBOLT; rare SKOWL'],
    'Alfornada': ['three shelves of white rock, steps between them', 'the CENTER at the W end, the GYM in the NE, the court and a pillar at the top', 'a kiln with its jars, a pool, a children\'s corner E', 'the way W to the coast, the way E to the heath'],
    'Alfornada_Gym': ['a desk, a screen, the BALL in the floor, a door in the N wall'], 'Alfornada_Stage': ['a square of cobbles, four jars, heather round it'],
    'Alfornada_Mart': ['the shared shop'], 'Alfornada_Bakery': ['the shared shop'], 'Alfornada_PottersHouse': ['the shared room'], 'Alfornada_GlazersHouse': ['the shared room'], 'Alfornada_ShepherdsHouse': ['the shared room'],
}
SPOTS = {'AlfornadaCavern': ['ford'], 'AlfornadaCavernPit': ['pit', 'north-mouth'], 'AlfornadaCavernTop': ['crystals'], 'SixTower': ['tower'], 'SixCoast': ['head'], 'Alfornada': ['center', 'tulip', 'kiln'], 'Alfornada_Gym': ['desk'], 'Alfornada_Stage': ['middle']}
ONLY = {}
LEFT_OUT = {}
OWNER = {}
