"""The atlas of PALDEA, seventeenth part: NORTH PROVINCE with the camps of RUCHBAH and CAPH SQUAD. The grid is part_1_south's."""
from atlas_kit import *

N = 'NORTH PROVINCE'
LANDS = [N]
N1, N2, N3 = 'North Province, Area One', 'North Province, Area Two', 'North Province, Area Three'
RB, CB = 'Ruchbah Squad\'s Base', 'Caph Squad\'s Base'

out('BloomBay', N, 'field', 60, 60, 'Bloombay', 'a green bay with cherries in flower, and snow on three sides of it', at=(-110, -566),
    shape='a half round bay N with a light on its tip, a stream with a bridge, a cliff with falls SW, the road from S to E', places=[N3])
out('RuchbahCamp', N, 'field', 50, 40, 'Ruchbah', 'pink tents round a little lake', at=(-160, -566),
    shape='a wall of spikes with its gate E, tents in a ring round a lake', places=[RB])
out('NorthLedge', N, 'field', 40, 60, 'Highland', 'a green shelf between a grey beach and the feet of the snow', at=(90, -566),
    shape='a beach N, a cliff W, the road from W to E and down the S', places=[N1])
out('TowerHill', N, 'field', 40, 60, 'Highland', 'a tower on a hill, from which one sees four lands', at=(100, -506),
    shape='a hill of two shelves W with the tower on it, the road round its E side', places=[N1])
out('NorthLakes', N, 'field', 60, 50, 'Highland', 'a lake full of islets, each with one birch', at=(130, -556),
    shape='a lake of islets NE, ruins SW, the road W to S', places=[N1])
out('BambooGrove', N, 'field', 60, 50, 'Bamboo', 'light that falls in stripes through golden bamboo', at=(140, -506),
    shape='lanes between stands of bamboo, a long cliff S with two falls and a sealed door over a violet pool', places=[N2])
out('CraterLake', N, 'field', 50, 60, 'Bamboo', 'three needles of rock in a violet lake', at=(200, -476),
    shape='the lake in the middle with three spires, a hill NE, the road round the W side', places=[N2])
out('CaphCamp', N, 'field', 50, 40, 'Caph', 'dust, drums and red light on the last cape', at=(200, -516),
    shape='a wall of spikes with its gate W, a ring of trodden earth, the stage E', places=[CB])

take('north-three', 'BloomBay')
take('north-three-shore', 'BloomBay')
take('north-one-ledge', 'NorthLedge')
take('north-one', 'TowerHill')
take('north-two', 'CraterLake')
grid('RuchbahCamp', 'right', 'BloomBay', -548, 6, GRASS)
grid('NorthLedge', 'right', 'NorthLakes', -537, 6, GRASS)
grid('NorthLedge', 'down', 'TowerHill', 111, 6, GRASS)
grid('TowerHill', 'right', 'BambooGrove', -482, 6, GRASS)
grid('NorthLakes', 'down', 'BambooGrove', 159, 6, GRASS)
grid('BambooGrove', 'right', 'CaphCamp', -494, 6, GRASS)
grid('BambooGrove', 'right', 'CraterLake', -470, 6, GRASS)
seam('BloomBay', 'Montenevera', 'the ridge behind the village, trees')
seam('GlaseadoSouth', 'TowerHill', 'the foot of the snow, trees')
seam('NorthLakes', 'TowerHill', 'birches')
seam('BambooGrove', 'SpiralMountain2', 'the back of the mountain, bamboo')
seam('CaphCamp', 'CraterLake', 'a wall of rock, bamboo')
seam('CraterLake', 'SpiralMountain2', 'the back of the mountain, bamboo')
seam('SpiralMountain2', 'TowerHill', 'trees')
NS, ES = 'North Paldean Sea', 'East Paldean Sea'
wait('sea-bay-north', 'BloomBay', NS, 'dondozo', 'up', 18, 3, WATER, 'out of the bay')
neck('dondozo', 'BloomBay', 'sea-bay-north', 'the race at the mouth of the bay', more='bay-north', width=3)
wait('sea-ledge', 'NorthLedge', NS, 'dondozo', 'up', 20, 3, WATER, 'off the grey beach')
neck('dondozo', 'NorthLedge', 'sea-ledge', 'the race off the beach', more='ledge-north', width=3)
later('NorthLakes', ES, 'dondozo', 'round the cape, by the N sea')
later('CraterLake', ES, 'dondozo', 'by the SKYLINE coast')
shared('BambooGrove', N, 'FirescourgeShrine', 'TREASURE_SHRINE')
MAPS[full('BambooGrove_FirescourgeShrine')]['places'] = ['Firescourge Shrine']

batch('F1', 'AREA THREE and the camp of RUCHBAH', 'BloomBay', 'RuchbahCamp')
batch('F2', 'AREA ONE W', 'NorthLedge', 'TowerHill')
batch('F3', 'AREA ONE E, the grove', 'NorthLakes', 'BambooGrove', 'BambooGrove_FirescourgeShrine')
batch('F4', 'the lake of needles and the camp of CAPH', 'CraterLake', 'CaphCamp')

OVER = {('East Province, Area Three', N1): 'over the N bridge and AREA TWO', ('Glaseado North shore', N1): 'by GLASEADO E and its stream', (N3, 'Casseroya Falls'): 'over the ice lake'}
QUIET = {'RuchbahCamp': 'a camp full of people', 'CaphCamp': 'a camp full of people', 'BambooGrove_FirescourgeShrine': 'only CHI-YU sleeps here, and the stakes decide when'}
ROOM = ['the shared room']
HOLDS = {
    'BloomBay': ['the lighthouse on its tip', 'a CENTER', 'a stream, a bridge, two falls SW', 'TM122, TM028, TM159, FULL RESTORE', 'wild: JUMPLUFF, ESPEON, UMBREON, FLORGES, LILLIGANT, HAWLUCHA, DEDENNE, BLISSEY, TINKATUFF, SALAZZLE; PINCURCHIN in the sea; rare NARPOON, KIRICORN'],
    'RuchbahCamp': ['a wall of spikes, one gate E', 'pink tents round a lake, a stage', 'ORTEGA on the stage'],
    'NorthLedge': ['a grey beach', 'the two roads on', 'TM150, TM061, TM095', 'wild: PRIMEAPE, GOLDUCK, NOIVERN, FROSMOTH, BRAVIARY, WIGGLYTUFF; PELIPPER at sea; rare OWLMINOUS'],
    'TowerHill': ['the watch tower on its hill', 'a CENTER', 'TM164, TM088, TM071', 'wild: AMPHAROS, URSARING, LUCARIO, GALLADE, MUDSDALE, COPPERAJAH, REVAVROOM; rare HARYLECT'],
    'NorthLakes': ['a lake with islets', 'ruins', 'TM043, TM131, TM083, TM100', 'wild: BLISSEY, FRAXURE, DRAKLOAK, ESPATHRA, HAUNTER, HOUNDSTONE; GOLDUCK, WUGTRIO in the lake; rare OWLMINOUS, HARYLECT'],
    'BambooGrove': ['the grove, a CENTER in it', 'FURY FALLS, two falls into a violet pool', 'the door of the FIRESCOURGE SHRINE', 'TM128, TM129, TM156', 'wild: HERACROSS, PUPITAR, ARCANINE, GALLADE, NOIVERN, MIMIKYU; rare BAMBOON, KITSUNOH'],
    'CraterLake': ['three spires in a lake', 'a hill NE', 'ruins', 'TM162, TM152, TM107, BIG NUGGET', 'wild: DRAGONITE, SHELGON, HERACROSS, ARCANINE, SLAKING, CORVIKNIGHT; rare KITSUNOH'],
    'CaphCamp': ['a wall of spikes, one gate W', 'a ring, a stage, tents', 'ERI on the stage'],
    'BambooGrove_FirescourgeShrine': ROOM,
}
SPOTS = {'BloomBay': ['center', 'light'], 'RuchbahCamp': ['ortega', 'gate'], 'NorthLedge': ['beach'], 'TowerHill': ['center', 'tower'], 'NorthLakes': ['islet'], 'BambooGrove': ['center', 'falls'], 'CraterLake': ['spires'], 'CaphCamp': ['eri', 'gate']}
ONLY = {}
LEFT_OUT = {}
OWNER = {}
