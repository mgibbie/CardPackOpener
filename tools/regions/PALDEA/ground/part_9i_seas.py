"""The atlas of PALDEA, eighteenth part: the four seas. All open together, after DONDOZO. The grid is part_1_south's."""
from atlas_kit import *

SS, WS, ES, NS = 'SOUTH PALDEAN SEA', 'WEST PALDEAN SEA', 'EAST PALDEAN SEA', 'NORTH PALDEAN SEA'
LANDS = [SS, WS, ES, NS]
p = {SS: 'South Paldean Sea', WS: 'West Paldean Sea', ES: 'East Paldean Sea', NS: 'North Paldean Sea'}
for name, land_, w, h, sheet, at, memo, shape in (
        ('SouthSeaReef', SS, 60, 50, 'Southsea', (-80, -50), 'the beach seen from the water', 'a palm island W, two sands, a reef along the N'),
        ('SouthSeaPalms', SS, 60, 44, 'Southsea', (-60, 0), 'three sands with palms, one behind the other', 'three small islands in a bow'),
        ('SouthSeaMouth', SS, 54, 66, 'Southsea', (46, -66), 'the light over one\'s head', 'the river mouth N, a long hill island S'),
        ('SouthSeaPoint', SS, 60, 44, 'Southsea', (46, 0), 'an island like a hook', 'one island with a tail of sand'),
        ('WestSeaStrait', WS, 60, 60, 'Westsea', (-300, -452), 'two stacks like a gate', 'a pine island W, two stacks E'),
        ('WestSeaBay', WS, 60, 30, 'Westsea', (-290, -392), 'an island that is only stacks', 'one sand with three stacks'),
        ('WestSeaPort', WS, 60, 40, 'Westsea', (-330, -362), 'the lane of the boats', 'a scrap of green W, a sand SE'),
        ('WestSeaSand', WS, 60, 32, 'Westsea', (-315, -142), 'a sandbar as long as a street', 'a sandbar N to S'),
        ('WestSeaIslets', WS, 60, 44, 'Westsea', (-290, -110), 'the biggest island of the W', 'one big island with a hill'),
        ('EastSeaCape', ES, 60, 50, 'Eastsea', (250, -416), 'two islands that a beach joins', 'two green islands, sand between'),
        ('EastSeaPier', ES, 50, 70, 'Eastsea', (260, -366), 'columns on a sand where nobody built', 'a palm island N, a sunken court S'),
        ('EastSeaBeach', ES, 60, 50, 'Eastsea', (230, -296), 'a hill with three trees', 'one big island with a hill and three trees, a sand SW'),
        ('EastSeaSand', ES, 60, 44, 'Eastsea', (150, -68), 'one tree, far out', 'a small island E, a sand W'),
        ('NorthSeaWest', NS, 60, 40, 'Icesea', (-110, -606), 'a block of ice as long as a ship', 'a fir island in the middle, a sand NE'),
        ('NorthSeaFloes', NS, 100, 40, 'Icesea', (-50, -626), 'ice that ran aground and stayed', 'two bare islands, two sands'),
        ('NorthSeaEast', NS, 80, 40, 'Icesea', (50, -606), 'the last rock before nothing', 'two islands, the E one bare')):
    out(name, land_, 'field', w, h, sheet, memo, at=at, shape=shape, places=[p[land_]])

for k, m in (('sea-four', 'SouthSeaReef'), ('sea-capo', 'SouthSeaPalms'), ('sea-ruins', 'SouthSeaMouth'), ('sea-five', 'EastSeaSand'), ('sea-six', 'WestSeaIslets'), ('sea-west', 'WestSeaSand'),
             ('sea-beach', 'EastSeaBeach'), ('sea-pier', 'EastSeaPier'), ('sea-cape', 'EastSeaCape'), ('sea-bay', 'WestSeaBay'), ('sea-port', 'WestSeaPort'), ('sea-lake', 'WestSeaStrait'),
             ('sea-north', 'NorthSeaFloes'), ('sea-bay-north', 'NorthSeaWest'), ('sea-ledge', 'NorthSeaEast')):
    take(k, m)
grid('SouthSeaReef', 'down', 'SouthSeaPalms', -58, 30, WATER)
grid('SouthSeaMouth', 'down', 'SouthSeaPoint', 50, 40, WATER)
grid('WestSeaStrait', 'down', 'WestSeaBay', -286, 40, WATER)
grid('WestSeaBay', 'down', 'WestSeaPort', -288, 16, WATER)
grid('WestSeaSand', 'down', 'WestSeaIslets', -286, 28, WATER)
grid('EastSeaCape', 'down', 'EastSeaPier', 262, 40, WATER)
grid('EastSeaPier', 'down', 'EastSeaBeach', 262, 26, WATER)
grid('NorthSeaWest', 'right', 'NorthSeaFloes', -604, 16, WATER)
grid('NorthSeaFloes', 'right', 'NorthSeaEast', -604, 16, WATER)
for a, b, why in (('SouthSeaReef', 'InletBeach', 'a reef'), ('SouthSeaPalms', 'InletBeach', 'a reef'), ('SouthSeaMouth', 'LighthouseHill', 'the cliff under the light, and a reef'), ('SouthSeaMouth', 'FiveSwamp', 'the wall of the swamp'),
                  ('WestSeaBay', 'CasseroyaHeadlands', 'a reef'), ('WestSeaBay', 'PortoMarinada', 'the mole of the port and a reef'), ('WestSeaPort', 'AsadoWest', 'the cliffs of the desert, and a reef'), ('WestSeaIslets', 'WestCoast', 'a reef'),
                  ('EastSeaCape', 'Levincia', 'the sea wall'), ('EastSeaBeach', 'Levincia', 'the sea wall'), ('EastSeaSand', 'FiveSwamp', 'the wall of the swamp'),
                  ('NorthSeaWest', 'GlaseadoShore', 'a reef'), ('NorthSeaEast', 'GlaseadoShore', 'a reef')):
    seam(a, b, why)

batch('G1', 'the S sea W', 'SouthSeaReef', 'SouthSeaPalms')
batch('G5', 'the S sea E', 'SouthSeaMouth', 'SouthSeaPoint')
batch('G2', 'the E sea N', 'EastSeaCape', 'EastSeaPier')
batch('G6', 'the E sea S', 'EastSeaBeach', 'EastSeaSand')
batch('G3', 'the W sea N', 'WestSeaStrait', 'WestSeaBay')
batch('G7', 'the W sea, the port and the big island', 'WestSeaPort', 'WestSeaIslets')
batch('G8', 'the sandbar and the last rock', 'WestSeaSand', 'NorthSeaEast')
batch('G4', 'the N sea', 'NorthSeaFloes', 'NorthSeaWest')
T = 'round the coast, by the way its neighbour has to the sea'
OVER = {('South Province, Area Five', p[SS]): T, ('Secluded Beach', p[SS]): T, ('South Province, Area Six', p[SS]): T, ('Asado Desert', p[WS]): T, ('Socarrat Trail', p[WS]): T,
        ('Socarrat Trail', p[NS]): T, ('North Province, Area One', p[ES]): T, ('North Province, Area Two', p[ES]): T, ('East Province, Area Two', p[ES]): T}
U = 'each sea is entered from its own coast: the open water between them is not drawn, one goes round by land or flies'
OVER.update({(p[SS], p[WS]): U, (p[WS], p[NS]): U, (p[NS], p[ES]): U, (p[ES], p[SS]): U})
QUIET = {}
S_ = 'wild: SHELLDER, MAGIKARP, QWILFISH, WINGULL, LUVDISC, BUIZEL, SKRELP, CLAUNCHER, ARROKUDA, WATTREL, FINIZEN; rare SANDRAY, STARPHIN'
W_ = 'wild: CLOYSTER, GYARADOS, PELIPPER, LUMINEON, EELEKTRIK, BRUXISH, BARRASKEWDA, KILOWATTREL, BOMBIRDIER, VELUZA; rare SHARFIN, CHOMPAL'
E_ = 'wild: QWILFISH, GYARADOS, TOXAPEX, MAREANIE, VELUZA; SUNFLORA, COMBEE, VESPIQUEN, VIVILLON, FLOETTE, DOLLIV on the islands; rare SWIRLPOOL, ELETUX'
N_ = 'wild: ALOMOMOLA, DRAGALGE, AVALUGG, EISCUE, VELUZA, CLOYSTER, PELIPPER; rare NARPOON, GLASLUG'
HOLDS = {
    'SouthSeaReef': ['an island with palms, a boat', 'TM123, RARE CANDY', S_], 'SouthSeaPalms': ['three sands', 'TM099, CALCIUM, a hidden PEARL STRING', S_], 'SouthSeaMouth': ['a hill island', 'IRON, PEARL', S_], 'SouthSeaPoint': ['an island like a hook', 'TM088, ZINC', S_],
    'WestSeaStrait': ['two stacks, a pine island', 'TM118, HP UP', W_], 'WestSeaBay': ['three stacks on a sand', 'TM151, MAX REVIVE', W_], 'WestSeaPort': ['a scrap of green', 'TM029, HP UP', W_], 'WestSeaSand': ['a sandbar', 'NUGGET, TM170', W_], 'WestSeaIslets': ['the big island', 'TM107, ZINC, BOTTLE CAP', W_],
    'EastSeaCape': ['two islands, a beach between', 'TM152, TM163', E_], 'EastSeaPier': ['a palm island, a sunken court', 'RARE CANDY, TM146', E_], 'EastSeaBeach': ['the big island, three trees', 'TM144, TM145, PROTEIN', E_], 'EastSeaSand': ['a small island', 'CALCIUM, TM130', E_],
    'NorthSeaWest': ['a block of ice', 'TM130, TM093', N_], 'NorthSeaFloes': ['two bare islands', 'TM041, TM058, TM108, BIG NUGGET', N_], 'NorthSeaEast': ['two islands', 'TM109, TM065, BIG NUGGET', N_],
}
SPOTS = {k: ['isle'] for k in HOLDS}
ONLY = {'WestSeaStrait': 'two stacks like a gate', 'WestSeaBay': 'three stacks on one sand', 'WestSeaPort': 'the lane of the boats', 'WestSeaSand': 'a sandbar from N to S', 'WestSeaIslets': 'the big island with its hill'}
LEFT_OUT, OWNER = {}, {}
