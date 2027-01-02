"""The atlas of PALDEA, twentieth part: KITAKAMI, a basin of its own far from the rest: no sea, one mountain in the middle, a town S of it. On the grid it lies E of
PALDEA with nothing between; only the ship goes there. The rings of the OGRE CLAN are small courts behind a red gate each, one way in."""
from atlas_kit import *

K, M = 'KITAKAMI', 'MOSSUI TOWN'
LANDS = [K, M]
OX, OY = 500, -300
g = lambda x, y: (OX + x, OY + y)
OS, ON = 'Oni Mountain, south and east face', 'Oni Mountain, north and west face'
RR, LP, YARD = "Reveler's Road", 'Loyalty Plaza', 'Loyalty Plaza, shrine yard'

# ---- the south
out('KitakamiRoad', K, 'field', 70, 50, 'Ricefield', 'the sky upside down in the rice', at=g(110, 210), shape='two paddies E, a loop for the coach W, the road between them', places=['Kitakami Road'])
out('Mossui', M, 'town', 60, 50, 'Mossui', 'thatch, smoke, and eyes behind every paper window', at=g(110, 160), shape='one crooked lane S to N and one W to E, a river down the E side', places=['Mossui Town'])
out('AppleHills', K, 'field', 60, 50, 'Ricefield', 'rows and rows of red apples', at=g(50, 190), shape='two orchards on low steps, N and S, the track between them', places=['Apple Hills'])
out('LoyaltyPlaza', K, 'field', 40, 30, 'Ricefield', 'three stone heroes with their backs to the mountain', at=g(70, 160), shape='a paved terrace with a ring path, red gates on every side', places=[LP])
out('LoyaltyYard', K, 'field', 24, 20, 'Ricefield', 'a small shrine in the shadow of a wall', at=g(70, 140), shape='a small court, the shrine at its N end', places=[YARD])
# ---- the west
out('WistfulNorth', K, 'field', 50, 60, 'Wistful', 'pale grass that runs like water', at=g(0, 50), shape='a slope in three long ledges, birches, the road down the middle', places=['Wistful Fields'])
out('WistfulSouth', K, 'field', 70, 62, 'Wistful', 'an island of steps in a sea of grass', at=g(0, 110), shape='a hill of three steps in the E, a pond W of it, the road round both', places=['Wistful Fields'])
out('WisteriaPond', K, 'field', 24, 20, 'Wistful', 'violet flowers that hang to the water', at=g(0, 172), shape='a round pond in a ring of violet trees', places=['Wisteria Pond'])
out('ParadiseBarrens', K, 'field', 60, 50, 'Barrens', 'an old quarry where nothing was ever put back', at=g(0, 0), shape='curved ridges round an empty crater, pillars of rock', places=['Paradise Barrens'])
out('BarrensPit', K, 'field', 30, 24, 'Barrens', 'a pit with slag as blue as a bruise', at=g(-30, 10), shape='a round floor between sheer walls, a ramp E', places=['Paradise Barrens, northwest pit'])
# ---- the mountain
out('OniSouth', K, 'field', 50, 60, 'Onimount', 'cedars below, bare rock above, and no straight way up', at=g(100, 100), shape='four shelves with a stair each, the path in hairpins', places=[OS])
out('OniNorth', K, 'field', 50, 50, 'Onimount', 'the cold side, where moss grows on the steps', at=g(100, 50), shape='a broad shelf W, a stream under a fall E', places=[ON])
out('InfernalPass', K, 'field', 50, 60, 'Whitepass', 'white rock that is warm to the hand', at=g(50, 50), shape='a hook: up the W side, round the N, down to the S under red gates', places=['Infernal Pass'])
out('CrystalPool', K, 'field', 30, 30, 'Whitepass', 'a pool that shines from below', at=g(70, 110), shape='a round pool in a white rim, a walk round it', places=['Crystal Pool'])
out('OnisMaw', K, 'cave', 50, 50, 'Kitacave', 'a mouth with teeth', shape='a hall with a river down its middle, teeth of rock at the S', places=["Oni's Maw"])
out('DreadedDen', K, 'roof', 30, 25, 'Onimount', 'a hearth, a bed of straw, and nobody', shape='a green ledge with a small pool, drop on three sides', places=['Dreaded Den'])
out('OgreCave', K, 'cave', 20, 16, 'Kitacave', 'a bed for two', shape='one small round room', places=["Dreaded Den, the ogre's cave"])
# ---- the east
out('RevelersRoad', K, 'field', 80, 50, 'Revelers', 'red gates, one after the other, and drums far off', at=g(170, 160), shape='a winding road under red gates, a canyon N, a slope E', places=[RR])
out('KitakamiHall', K, 'field', 50, 40, 'Kitahall', 'paper lights, sweet smoke, a hundred masks', at=g(150, 120), shape='a yard with stalls on both sides, the shrine N, the stair S', places=['Kitakami Hall'])
out('FellhornGorge', K, 'field', 50, 70, 'Gorge', 'stone tables in a river, and a horn on the largest', at=g(150, 50), shape='a river that spreads round tall platforms, falls W', places=['Fellhorn Gorge'])
out('MossfellRiver', K, 'field', 50, 60, 'Gorge', 'moss that drinks every sound', at=g(200, 100), shape='one river from N to S, bamboo on its E bank', places=['Mossfell Confluence'])
out('MossfellWaters', K, 'field', 40, 60, 'Gorge', 'two rivers that run side by side and do not mix', at=g(250, 140), shape='a Y of two rivers, a hut on the E bank', places=['Mossfell Confluence'])
# ---- the north
out('KitakamiWilds', K, 'field', 88, 50, 'Kitawild', 'a ring of stones that somebody thanked', at=g(60, 0), shape='wide grass, a lake with islets in the middle, standing stones W', places=['Kitakami Wilds'])
out('TimelessWoods', K, 'field', 60, 60, 'Timeless', 'the same tree, for the third time', at=g(148, -10), shape='a maze of trees with one way through, a dark lake W', places=['Timeless Woods'])
out('ChillingWaterhead', K, 'cave', 60, 50, 'Coldhead', 'a fall inside the mountain', shape='one huge hall, a stream across it, five mouths', places=['Chilling Waterhead'])
out('UnderPool', K, 'cave', 30, 30, 'Coldhead', 'green light from the water overhead', shape='a shaft that winds down round a pillar', places=['Cave under Crystal Pool'])
# ---- caves beside the road
out('LowCaves', K, 'cave', 30, 30, 'Kitacave', 'a cellar for radishes', shape='two low rooms and a bend', places=['Kitakami Road low caves'])
out('CanyonCave', K, 'cave', 30, 30, 'Kitacave', 'sand that was a river once', shape='a long room that turns twice', places=["Reveler's Road canyon cave"])
out('FezandipitiCave', K, 'cave', 24, 24, 'Coldhead', 'a feather on a stone', shape='a round hall behind a short neck', places=["Fezandipiti's cave"])
# ---- the rings of the clan
out('RaikiriCave', K, 'cave', 24, 20, 'Kitacave', 'a room that smells of thunder', shape='an oval floor, a stone seat N', places=["Raikiri's cave"])
out('KotetsuFloor', K, 'cave', 24, 20, 'Coldhead', 'a floor worn flat by feet', shape='a square floor at the bottom of everything', places=["Kotetsu's cave floor"])
RING = {'KunitsunaPool': ('Onimount', "Kunitsuna's pool", 'a small pool no wind ever touches', 'a court round a small pool'),
        'KanemitsuCrater': ('Barrens', "Kanemitsu's crater", 'a pillar and a scorched floor', 'a round crater with one pillar'),
        'MunechikaCliff': ('Onimount', "Munechika's cliff", 'the whole basin under one foot', 'a ledge with a drop E'),
        'HasebePlatform': ('Gorge', "Hasebe's stone platform", 'water on every side and no rail', 'a stone table in the river, one causeway'),
        'MasamuneBamboo': ('Revelers', "Masamune's bamboo", 'light in stripes', 'a clearing in the bamboo'),
        'MuramasaLanding': ('Kitahall', "Muramasa's landing", 'the last lantern', 'a paved landing between lanterns')}
for n, (s, p, memo, shape) in RING.items():
    out(n, K, 'roof', 24, 20, s, memo, shape=shape, places=[p])

# ---- how it joins
grid('KitakamiRoad', 'up', 'Mossui', OX + 140, 3, EARTH)
neck('carmine1', 'KitakamiRoad', 'Mossui', 'CARMINE in the lane between the paddies', width=3)
grid('KitakamiRoad', 'left', 'AppleHills', OY + 224, 3, EARTH)
neck('kieran1', 'KitakamiRoad', 'AppleHills', 'the same rope on the path into the orchards', more='orchard', width=3)
grid('Mossui', 'left', 'AppleHills', OY + 198, 3, EARTH)
neck('kieran1', 'Mossui', 'AppleHills', 'the caretaker\'s rope: only pairs go out', width=3)
grid('Mossui', 'left', 'LoyaltyPlaza', OY + 174, 3, EARTH)
neck('kieran1', 'Mossui', 'LoyaltyPlaza', 'the same rope on the track over the hill', more='hill', width=3)
grid('Mossui', 'right', 'RevelersRoad', OY + 186, 3, EARTH)
neck('kieran2', 'Mossui', 'RevelersRoad', 'the red bridge is shut', width=3)
grid('Mossui', 'up', 'OniSouth', OX + 132, 3, EARTH)
neck('kieran2', 'Mossui', 'OniSouth', 'a rope over the foot path', more='mountain', width=3)
grid('KitakamiRoad', 'up', 'RevelersRoad', OX + 174, 3, EARTH)
neck('kieran2', 'KitakamiRoad', 'RevelersRoad', 'the same rope on the E road', more='east', width=3)
grid('LoyaltyPlaza', 'down', 'AppleHills', OX + 86, 6, EARTH)
grid('LoyaltyPlaza', 'left', 'WistfulSouth', OY + 163, 6, EARTH)
grid('LoyaltyPlaza', 'up', 'LoyaltyYard', OX + 80, 3, EARTH)
neck('crystal', 'LoyaltyPlaza', 'LoyaltyYard', 'the inner red gate, locked', width=3)
grid('LoyaltyPlaza', 'up', 'OniSouth', OX + 104, 3, EARTH)
neck('kieran2', 'LoyaltyPlaza', 'OniSouth', 'a rope behind the statues', more='plaza', width=3)
grid('WistfulSouth', 'up', 'WistfulNorth', OX + 22, 6, EARTH)
grid('WistfulSouth', 'down', 'WisteriaPond', OX + 10, 3, EARTH)
neck('kieran4', 'WistfulSouth', 'WisteriaPond', 'a hedge of thorns', width=3)
grid('WistfulNorth', 'up', 'ParadiseBarrens', OX + 20, 6, EARTH)
grid('WistfulNorth', 'right', 'InfernalPass', OY + 96, 3, EARTH)
neck('festival', 'WistfulNorth', 'InfernalPass', 'a red gate with a bar at the foot of the Pass', width=3)
grid('ParadiseBarrens', 'down', 'InfernalPass', OX + 54, 3, EARTH)
neck('festival', 'ParadiseBarrens', 'InfernalPass', 'the same red gate', more='barrens', width=3)
grid('ParadiseBarrens', 'left', 'BarrensPit', OY + 20, 3, EARTH)
neck('munkidori', 'ParadiseBarrens', 'BarrensPit', 'blue slag heaped over the ramp', width=3)
grid('ParadiseBarrens', 'right', 'KitakamiWilds', OY + 24, 3, EARTH)
neck('okidogi', 'ParadiseBarrens', 'KitakamiWilds', 'a boulder between the GRACIOUS STONES', width=3)
grid('InfernalPass', 'up', 'KitakamiWilds', OX + 84, 3, EARTH)
neck('okidogi', 'InfernalPass', 'KitakamiWilds', 'a boulder in the N mouth', more='pass', width=3)
grid('InfernalPass', 'right', 'OniNorth', OY + 70, 6, EARTH)
grid('InfernalPass', 'down', 'CrystalPool', OX + 82, 6, EARTH)
grid('OniNorth', 'up', 'KitakamiWilds', OX + 120, 3, EARTH)
neck('okidogi', 'OniNorth', 'KitakamiWilds', 'a boulder on the N path', more='north', width=3)
grid('OniNorth', 'down', 'OniSouth', OX + 116, 3, EARTH)
neck('festival', 'OniSouth', 'OniNorth', 'a red gate over the high path', more='high', width=3)
grid('OniSouth', 'right', 'FellhornGorge', OY + 110, 3, EARTH)
neck('okidogi', 'OniSouth', 'FellhornGorge', 'the plank way is washed out', more='planks', width=3)
grid('OniSouth', 'right', 'KitakamiHall', OY + 134, 3, EARTH)
neck('kieran3', 'OniSouth', 'KitakamiHall', 'the Hall\'s W gate, barred from inside', more='gate', width=3)
grid('KitakamiHall', 'up', 'FellhornGorge', OX + 184, 3, EARTH)
neck('okidogi', 'KitakamiHall', 'FellhornGorge', 'the steps to the gorge are washed out', more='steps', width=3)
grid('KitakamiHall', 'down', 'RevelersRoad', OX + 180, 3, EARTH)
neck('kieran3', 'RevelersRoad', 'KitakamiHall', 'the festival men on the long stair: not before dark', width=3)
grid('RevelersRoad', 'up', 'MossfellRiver', OX + 224, 3, EARTH)
neck('ogerpon', 'RevelersRoad', 'MossfellRiver', 'a straw rope and two watchmen on the slope', width=3)
grid('FellhornGorge', 'right', 'MossfellRiver', OY + 108, 3, EARTH)
neck('ogerpon', 'FellhornGorge', 'MossfellRiver', 'the same rope at the foot of the gorge', more='gorge', width=3)
grid('MossfellRiver', 'right', 'MossfellWaters', OY + 150, 6, EARTH)
grid('KitakamiWilds', 'right', 'TimelessWoods', OY + 24, 6, EARTH)
grid('TimelessWoods', 'down', 'FellhornGorge', OX + 176, 6, EARTH)
for a, b, w in (('OniNorth', 'TimelessWoods', 'the cliff under the woods'), ('OniNorth', 'FellhornGorge', 'the mountain\'s E wall'), ('InfernalPass', 'OniSouth', 'sheer rock'), ('CrystalPool', 'OniSouth', 'the rim of the summit'),
                ('CrystalPool', 'LoyaltyYard', 'a face without hand-holds'), ('CrystalPool', 'WistfulSouth', 'the mountain\'s foot, trees'), ('InfernalPass', 'WistfulSouth', 'the mountain\'s foot, trees'), ('LoyaltyYard', 'WistfulSouth', 'cedars'),
                ('KitakamiHall', 'Mossui', 'the hill behind the town, cedars'), ('KitakamiHall', 'MossfellRiver', 'bamboo on a wall of rock'), ('RevelersRoad', 'MossfellWaters', 'a wall of rock over the river')):
    seam(a, b, w)

link('ship', 'CaboPoco', 'captain', 'KitakamiRoad', 'captain', 'tournament', 'the captain sails once JACQ has put the winner on the trip list; she waits at the bus stop and takes you back from the first minute')
door('KitakamiRoad', 'low-caves', 'LowCaves', 'south')
door('AppleHills', 'raikiri-cave', 'RaikiriCave', 'south')
neck('carmine2', 'AppleHills', 'raikiri-cave', 'a straw rope with an ogre mask', width=1)
door('OniSouth', 'maw', 'OnisMaw', 'south')
door('OniSouth', 'den-path', 'DreadedDen', 'path')
door('OnisMaw', 'north', 'DreadedDen', 'maw')
door('DreadedDen', 'ogre-cave', 'OgreCave', 'south')
neck('fezandipiti', 'DreadedDen', 'ogre-cave', 'a stone rolled before the cave', width=1)
door('OniSouth', 'waterhead', 'ChillingWaterhead', 'south')
neck('okidogi', 'OniSouth', 'waterhead', 'boards over the mouth', more='boards', width=1)
door('KitakamiHall', 'waterhead', 'ChillingWaterhead', 'east')
neck('okidogi', 'KitakamiHall', 'waterhead', 'boards over the mouth behind the shrine', more='shrine', width=1)
door('TimelessWoods', 'waterhead', 'ChillingWaterhead', 'north')
door('FellhornGorge', 'waterhead', 'ChillingWaterhead', 'gorge')
door('ChillingWaterhead', 'deep', 'UnderPool', 'south')
door('CrystalPool', 'hole', 'UnderPool', 'top')
neck('okidogi', 'CrystalPool', 'hole', 'boards over the hole', more='hole', width=1)
door('UnderPool', 'ring', 'KotetsuFloor', 'south')
neck('kanemitsu', 'UnderPool', 'ring', 'the clan\'s rope and mask', width=1)
door('RevelersRoad', 'canyon-cave', 'CanyonCave', 'south')
door('FellhornGorge', 'fezandipiti-cave', 'FezandipitiCave', 'south')
for a, b, s in (('OniNorth', 'KunitsunaPool', 'raikiri'), ('ParadiseBarrens', 'KanemitsuCrater', 'kunitsuna'), ('OniSouth', 'MunechikaCliff', 'kotetsu'), ('FellhornGorge', 'HasebePlatform', 'munechika'),
                ('MossfellRiver', 'MasamuneBamboo', 'hasebe'), ('KitakamiHall', 'MuramasaLanding', 'masamune')):
    door(a, 'ring-gate', b, 'steps')
    neck(s, a, 'ring-gate', 'the clan\'s rope and mask over the red gate', width=1)

own('Mossui', M, 'CommunityCenter', 'hall', 21, 13, 'InKita', 'a hall of old wood that smells of tea', da='center-door', name='Mossui_CommunityCenter')
own('Mossui_CommunityCenter', M, 'GuestRoom', 'hall', 13, 10, 'InKita', 'six beds on straw mats', da='guest-door', name='Mossui_GuestRoom')
own('Mossui', M, 'Peachys', 'shop', 13, 9, 'InKita', 'sweets in jars, and bean curd', da='peachys-door', name='Mossui_Peachys')
own('Mossui', M, 'KieransHouse', 'house', 15, 11, 'InKita', 'a hearth in the floor, a mask too high on the wall', places=["Kieran and Carmine's house"], da='kieran-door', name='Mossui_KieransHouse')
own('Mossui_KieransHouse', M, 'KieransRoom', 'house', 11, 9, 'InKita', 'an ogre drawn by a child, again and again', places=["Kieran's room"], da='room-door', name='Mossui_KieransRoom')
neck('terapagos', 'Mossui_KieransHouse', 'room-door', 'KIERAN\'s door is locked', width=2)
common('FARMHOUSE', 11, 9, 'house', 'InKita', 'mats, a low table, a kettle')
for n in ('RadishHouse', 'WellHouse', 'HillHouse'):
    shared('Mossui', M, n, 'FARMHOUSE')
own('KitakamiHall', K, 'DrumHouse', 'hall', 15, 11, 'InKita', 'drums as high as a man', da='drum-door', name='KitakamiHall_DrumHouse')

batch('K1', 'the road and the plaza', 'KitakamiRoad', 'LoyaltyPlaza', 'LoyaltyYard', 'LowCaves')
batch('K2', 'MOSSUI TOWN', 'Mossui', 'Mossui_CommunityCenter', 'Mossui_GuestRoom', 'Mossui_Peachys', 'Mossui_KieransHouse', 'Mossui_KieransRoom', 'Mossui_RadishHouse')
batch('K3', 'the orchards, the N fields', 'AppleHills', 'RaikiriCave', 'WistfulNorth')
batch('K4', 'the S fields and the pond', 'WistfulSouth', 'WisteriaPond')
batch('K5', 'the quarry', 'ParadiseBarrens', 'BarrensPit', 'KanemitsuCrater')
batch('K6', 'the road of red gates', 'RevelersRoad', 'CanyonCave')
batch('K7', 'the Hall and the S face', 'KitakamiHall', 'KitakamiHall_DrumHouse', 'MuramasaLanding', 'OniSouth', 'MunechikaCliff')
batch('K8', 'the den and the N face', 'OnisMaw', 'DreadedDen', 'OgreCave', 'OniNorth')
batch('K9', 'the Pass and the pool', 'InfernalPass', 'CrystalPool', 'KunitsunaPool', 'UnderPool', 'KotetsuFloor')
batch('L1', 'the Wilds', 'KitakamiWilds', 'Mossui_WellHouse')
batch('L2', 'the woods', 'TimelessWoods', 'Mossui_HillHouse')
batch('L3', 'the gorge', 'FellhornGorge', 'HasebePlatform', 'FezandipitiCave')
batch('L4', 'the cold hall', 'ChillingWaterhead')
batch('L5', 'the two rivers', 'MossfellRiver', 'MossfellWaters', 'MasamuneBamboo')

P = 'through the Pass'
OVER = {('Apple Hills', 'Wistful Fields'): 'by Loyalty Plaza', ('Apple Hills', OS): 'by Loyalty Plaza', ('Wistful Fields', ON): P, ('Paradise Barrens', ON): P, (RR, 'Fellhorn Gorge'): 'by the Hall',
        (RR, OS): 'by MOSSUI TOWN', ('Mossui Town', 'Mossfell Confluence'): 'by the slope on Reveler\'s Road', ('Kitakami Road', 'Mossfell Confluence'): 'by the slope on Reveler\'s Road',
        ('Kitakami Wilds', 'Fellhorn Gorge'): 'by the woods'}
QUIET = {'Mossui': 'a village', 'LoyaltyPlaza': 'a holy place', 'LoyaltyYard': 'a holy place', 'DreadedDen': 'a home', 'OgreCave': 'a home', 'FezandipitiCave': 'one POKeMON alone', 'RaikiriCave': 'a ring of the clan', 'KotetsuFloor': 'a ring of the clan',
         'WisteriaPond': 'one POKeMON alone', 'BarrensPit': 'one POKeMON alone', **{n: 'a ring of the clan' for n in RING}}
CLAN = ['a floor to fight on', 'a gate back']
FARM = ['the shared room of the farms']
HOLDS = {
    'KitakamiRoad': ['the bus stop with the captain and BRIAR', 'two paddies', 'the low caves', 'TM137, TM109, TM014, TM105', 'wild: EKANS, PIKACHU, POLIWAG, BELLSPROUT, WOOPER, VOLBEAT, ILLUMISE, CORPHISH, APPLIN, MUNCHLAX; rare MOUSKROW, TRICWE'],
    'Mossui': ['a CENTER', 'the COMMUNITY CENTER, PEACHY\'S, the farm of KIERAN and CARMINE', 'three farms', 'TM173, TM128, TM036, TM177'],
    'AppleHills': ['two orchards', 'a fall, and RAIKIRI\'s cave left of it', 'TM055, TM085, TM049, TM194', 'wild: APPLIN, VULPIX, BELLSPROUT, SPINARAK, SEWADDLE, CUTIEFLY, MORPEKO, POLTCHAGEIST; rare CUBBLFLY, BERRYUM'],
    'LoyaltyPlaza': ['the three statues', 'the first signboard', 'TM175'], 'LoyaltyYard': ['the small shrine'],
    'WistfulNorth': ['three long ledges', 'TM068, TM069, TM067, TM072', 'wild: YANMA, GLIGAR, SHINX, PETILIL, MIENFOO, RIBOMBEE, ORICORIO, JANGMO-O; rare FAWNLORA'],
    'WistfulSouth': ['the hill of steps', 'a pond', 'TM026, TM168, TM138, TM097', 'wild: YANMA, LOMBRE, RALTS, AIPOM, LEAVANNY, MUDBRAY, TANDEMAUS, GURDURR; rare LUNAPUP'],
    'WisteriaPond': ['the pond of MUNKIDORI'],
    'ParadiseBarrens': ['the third signboard', 'the crater', 'TM044, TM112, TM150, TM013', 'wild: SANDSLASH, GRAVELER, GLIGAR, HOUNDOUR, NOSEPASS, GIBLE, VULLABY, ROCKRUFF, MUDBRAY; rare GROZARD, COSTRAW'],
    'BarrensPit': ['the pit of OKIDOGI'],
    'OniSouth': ['four shelves', 'the mouth of ONI\'S MAW', 'the path to the den', 'a boarded cave', 'TM116, TM142, TM191, TM190', 'wild: NOCTOWL, SUDOWOODO, HERACROSS, STANTLER, STARAPTOR, PACHIRISU, INDEEDEE, TOEDSCOOL; rare SKOWL'],
    'OniNorth': ['a broad shelf', 'a stream', 'TM160, TM149, TM009', 'wild: SANDSLASH, GLIGAR, NOSEPASS, LUCARIO, HAKAMO-O, BOMBIRDIER, GABITE; rare MOUNTAM'],
    'InfernalPass': ['steam vents', 'three red gates', 'TM082, TM107, TM184, TM180', 'wild: SLUGMA, HOUNDOOM, KOFFING, GROWLITHE, LAMPENT, GRAVELER, VULLABY, GLIMMET; rare DEVIMP, CHARFOAL'],
    'CrystalPool': ['the pool', 'the sign of the wonder', 'a boarded hole SE', 'TM101, TM098', 'wild: CLEFAIRY, FEEBAS, CARBINK, CHIMECHO, BRONZOR, GLIMMORA; rare COMETEOR, LUXI'],
    'OnisMaw': ['a river and a bridge of rock', 'the N mouth to the den', 'TM059, TM125, TM183, TM065', 'wild: ARBOK, VULPIX, GEODUDE, SWINUB, NOSEPASS, RIOLU, NOIBAT, SALANDIT; rare SWABONE, REBBLE'],
    'DreadedDen': ['a hearth, a bed of straw', 'the ogre\'s cave, shut', 'TM010'], 'OgreCave': ['a bed for two'],
    'RevelersRoad': ['seven red gates', 'the second signboard', 'the canyon with a cave', 'TM081, TM119, TM084, TM198', 'wild: GROWLITHE, CLEFAIRY, FURRET, HOOTHOOT, STANTLER, PHANTUMP, SKWOVET, HATENNA, TOEDSCOOL; rare COCARAN, BAASHAUN'],
    'KitakamiHall': ['the shrine of the TEAL MASK', 'stalls', 'the drum house', 'TM130, TM003', 'wild: behind the shrine HOOTHOOT, MORPEKO, VOLBEAT, ILLUMISE; rare SKOWL'],
    'FellhornGorge': ['the FALLEN HORN', 'the cave of FEZANDIPITI', 'TM042, TM174, TM094, TM050', 'wild: DRATINI, GOLDUCK, POLIWHIRL, LUDICOLO, BASCULIN, SWANNA, JANGMO-O; rare GREMLEAF, FELOAM'],
    'MossfellRiver': ['a river', 'bamboo', 'TM066, TM018, TM027, TM111', 'wild: POLIWHIRL, LOMBRE, CORPHISH, QUAGSIRE, PHANTUMP, TOEDSCOOL; rare COLARVA'],
    'MossfellWaters': ['the Y', 'a hut and a plot', 'the stall with SYRUPY APPLEs', 'TM071, TM076, TM061', 'wild: HYDRAPPLE, LUDICOLO, WHISCASH, BARBOACH, DUCKLETT; rare CAIMANOE'],
    'KitakamiWilds': ['the GRACIOUS STONES', 'a lake with islets', 'TM121, TM161, TM141, TM115', 'wild: STARAPTOR, LUXRAY, TAUROS, STANTLER, SWANNA, VIKAVOLT, DUNSPARCE, LEAVANNY; rare FELENG, FORTOG'],
    'TimelessWoods': ['a maze', 'a dark lake', 'TM099, TM166, TM078, TM135', 'wild: ARIADOS, TREVENANT, DUSCLOPS, QUAGSIRE, NOCTOWL, MIGHTYENA, SHIFTRY, MIMIKYU; rare MUMBAO, NUPIN, CIGUAPO'],
    'ChillingWaterhead': ['a fall inside', 'a stream', 'TM196, TM106, TM040, TM187', 'wild: SNEASEL, PILOSWINE, SNORUNT, TYNAMO, GOOMY, CARBINK, BARRASKEWDA; rare GLASLUG, LINKITE'],
    'UnderPool': ['a shaft round a pillar', 'the rope of KOTETSU', 'TM165', 'wild: CARBINK, BRONZONG, CHINGLING, DUSKULL, GLIMMORA; rare LUXI'],
    'LowCaves': ['two rooms', 'TM140', 'wild: GEODUDE, SANDSHREW, SPINARAK, WOOPER; rare TRICWE'], 'CanyonCave': ['a long room', 'TM185', 'wild: SANDSLASH, GEODUDE, NOIBAT, SALANDIT, ORTHWORM; rare BAASHAUN'],
    'FezandipitiCave': ['a feather on a stone'], 'RaikiriCave': CLAN, 'KotetsuFloor': CLAN, **{n: CLAN for n in RING},
    'Mossui_CommunityCenter': ['a desk, low tables', 'the door to the beds'], 'Mossui_GuestRoom': ['six beds'], 'Mossui_Peachys': ['a counter, jars'], 'Mossui_KieransHouse': ['a hearth, a mask on the wall', 'the locked room'], 'Mossui_KieransRoom': ['a bed, drawings'],
    'KitakamiHall_DrumHouse': ['drums', 'the table of OGRE OUSTIN\''], **{'Mossui_' + n: FARM for n in ('RadishHouse', 'WellHouse', 'HillHouse')},
}
SPOTS = {'KitakamiRoad': ['captain', 'briar'], 'Mossui': ['center'], 'AppleHills': ['orchard'], 'LoyaltyPlaza': ['statues'], 'LoyaltyYard': ['shrine'], 'WistfulNorth': ['ledge'], 'WistfulSouth': ['hill'], 'WisteriaPond': ['munkidori'], 'ParadiseBarrens': ['sign'],
         'BarrensPit': ['okidogi'], 'OniSouth': ['shelf'], 'OniNorth': ['shelf'], 'InfernalPass': ['sign'], 'CrystalPool': ['sign'], 'OnisMaw': ['teeth'], 'DreadedDen': ['ogerpon'], 'OgreCave': ['bed'], 'RevelersRoad': ['sign'], 'KitakamiHall': ['shrine'],
         'FellhornGorge': ['horn'], 'MossfellRiver': ['bank'], 'MossfellWaters': ['sign'], 'KitakamiWilds': ['stones'], 'TimelessWoods': ['beast'], 'ChillingWaterhead': ['fall'], 'UnderPool': ['pillar'], 'FezandipitiCave': ['fezandipiti'],
         'RaikiriCave': ['master'], 'KotetsuFloor': ['master'], **{n: ['master'] for n in RING}}
ONLY = {}
LEFT_OUT = {}
OWNER = {}
