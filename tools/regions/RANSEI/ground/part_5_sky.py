"""The atlas of RANSEI, fifth part: the poison and the air. VIPERIA, AVIA and the roads round them (R20, R21, R32, R33 and R35 from their gaps on, R36 to R39).

What the plan does not name and this part adds: the cellar under the ninja school, the bell keeper's house on Fogbank Road."""
from atlas_kit import *

V, A = 'VIPERIA', 'AVIA'
LANDS = [V, A]
EAST33, HIGH35 = 'R33 Fang Pass (east of the gap)', 'R35 Summit Road (above the rope ladder)'
SOUTH38, NORTH38 = 'R38 Candle Road (south half)', 'R38 Candle Road (north half)'

# ------------------------------------------------------------ VIPERIA

out('Viperia', V, 'village', 40, 40, 'Viperia', 'a purple flower as large as a house, which shuts at noon', at=sp('Viperia'), places=['Viperia'],
    shape='a ring of palisade round a violet moat, the keep on an island in the middle with one bridge S, boards over bog outside the ring')
out('ViperiaPark', V, 'field', 40, 40, 'ViperiaPark', 'a merry-go-round that still turns', at=sp('Viperia Park'), places=['Viperia Park'],
    shape='a playground that has gone wild, hedges of thorns in a loose maze round a merry-go-round')
out('BogfootRoadNorth', V, 'field', 54, 66, 'BogfootRoad', 'the smoke of VIPERIA seen from far over a yellow bog', at=sp('R32'), places=['R32 Bogfoot Road'],
    shape='one long S of boards over violet pools, a dry island in each bow')
out('BogfootRoadShrine', V, 'field', 54, 66, 'BogfootRoad', 'the top of a shrine gate that has sunk to its beam', at=sp('R32', 0, 66), places=['R32 Bogfoot Road'],
    shape='a broad pool with a drowned gate in it, boards round three sides of it')
out('BogfootRoadHut', V, 'field', 54, 66, 'BogfootRoad', 'bunches of herbs under the eaves of a crooked hut', at=sp('R32', 0, 132), places=['R32 Bogfoot Road'],
    shape='an island with a hut and its beds of herbs, boards away from it N and S')
out('BogfootRoadSouth', V, 'field', 54, 66, 'BogfootRoad', 'dead trees in full purple flower', at=sp('R32', 0, 198), places=['R32 Bogfoot Road'],
    shape='firm ground in tongues from both sides, boards from tongue to tongue')
out('FangPassEast', V, 'field', 45, 20, 'FangPass', 'a carpet of red moss that everybody calls the Tongue', at=sp('R33', 45), places=[EAST33],
    shape='the far edge of the gap, the last teeth, then a straight way to a palisade')
take('basket', 'FangPassEast')
take('bogfoot', 'BogfootRoadSouth')
meet('FangPassEast', 'right', 'Viperia', 9, 3, EARTH)
meet('Viperia', 'right', 'ViperiaPark', 18, 5, EARTH)
meet('Viperia', 'down', 'BogfootRoadNorth', 20, 3, EARTH)
meet('BogfootRoadNorth', 'down', 'BogfootRoadShrine', 8, 5, EARTH)
meet('BogfootRoadShrine', 'down', 'BogfootRoadHut', 38, 5, EARTH)
meet('BogfootRoadHut', 'down', 'BogfootRoadSouth', 20, 5, EARTH)
castle('Viperia', V, ('drums of brass that bubble on both sides of the way', 'planks over a violet basin, a row of vats along either wall'),
       ('a picture on every floor of the room one falls into next', 'sixteen small rooms in a square, four by four, hatches instead of doors'),
       'a long table laid for everybody, and a lady at its head who counts the plates', (28, 28))
own('Viperia', V, 'Lodge', 'house', 15, 10, 'InVenom', 'a wall of small drawers, each with the cure for one thing')
shared('Viperia', V, 'Shop', 'SHOP'), shared('Viperia', V, 'Bank', 'BANK'), shared('Viperia', V, 'GoldMine', 'MINE')
own('Viperia', V, 'Alchemist', 'house', 11, 9, 'InVenom', 'a glass still that climbs half the wall, green at one end and purple at the other')
own('Viperia', V, 'NinjaSchool', 'house', 15, 12, 'InVenom', 'six pupils who are all in this room and cannot be seen', da='school-door')
out('Viperia_NinjaSchoolCellar', V, 'house', 13, 10, 'InVenom', 'straw men with a great many darts in them', places=['Viperia'])
door('Viperia_NinjaSchool', 'hatch', 'Viperia_NinjaSchoolCellar', 'ladder')
own('BogfootRoadHut', V, 'HerbWoman', 'house', 9, 8, 'InVenom', 'so many herbs under the roof that one has to stoop', da='hut-door')
out('ViperiaCave_1F', V, 'cave', 30, 30, 'PoisonCave', 'stones that sink once one has stood on them', places=['Viperia Cave'])
out('ViperiaCave_B1F', V, 'cave', 30, 30, 'PoisonCave', 'the barred rooms of an old store, and a lever for each', places=['Viperia Cave'])
door('Viperia', 'cave-door', 'ViperiaCave_1F', 'way-out')
door('ViperiaCave_1F', 'down', 'ViperiaCave_B1F', 'up')

# ------------------------------------------------------------ the coast from VIPERIA to the candles

out('FogbankRoadSouth', V, 'field', 44, 74, 'FogbankRoad', 'a figurehead like a LAPRAS, and nothing left of her ship', at=sp('R37', 0, 74), places=['R37 Fogbank Road'],
    shape='a black beach along the E, thorns in banks across it, a bell post at every gap')
out('FogbankRoadNorth', V, 'field', 44, 74, 'FogbankRoad', 'bells in the fog that answer one another', at=sp('R37'), places=['R37 Fogbank Road'],
    shape='the beach bends round a lagoon, a side way up to the ridge in the NW')
out('CandleRoadSouth', A, 'field', 40, 54, 'CandleRoad', 'a shed where the tea of guests who left is still hot', at=sp('R38', 0, 53), places=[SOUTH38],
    shape='a pale path in slow bends between black firs, ended by a wall of ice')
out('CandleRoadNorth', A, 'field', 40, 53, 'CandleRoad', 'a hundred candles on stones, and no one who lights them', at=sp('R38'), places=[NORTH38],
    shape='the path runs in a ring round a mound of candles and goes on N')
meet('Viperia', 'up', 'FogbankRoadSouth', 9, 3, EARTH)
neck('viperia', 'Viperia', 'FogbankRoadSouth', 'the N gate in the palisade, and a pupil who never saw anybody', width=3)
meet('FogbankRoadSouth', 'up', 'FogbankRoadNorth', 24, 5, EARTH)
meet('FogbankRoadNorth', 'up', 'CandleRoadSouth', 18, 5, EARTH)
meet('CandleRoadSouth', 'up', 'CandleRoadNorth', 19, 3, EARTH)
neck('avia', 'CandleRoadSouth', 'CandleRoadNorth', 'a wall of ice across the road, not of this season', width=3)
wait('candle-end', 'CandleRoadNorth', 'Spectra', None, 'up', 10, 3, EARTH, 'a purple dusk and the lights of a town')
own('CandleRoadSouth', A, 'RestShed', 'house', 11, 8, 'InWind', 'five cups on a table, and steam over every one', da='shed-door')
own('FogbankRoadNorth', V, 'BellKeeper', 'house', 11, 8, 'InVenom', 'ropes through the ceiling, each with a name on it', da='keeper-door')

# ------------------------------------------------------------ AVIA

out('Avia', A, 'village', 40, 40, 'Avia', 'a needle of stone from which a rainbow starts', at=sp('Avia'), places=['Avia'],
    shape='four islets on a sea of cloud, W, middle, N and E, rope bridges between them')
out('CloudfootRoadSouth', A, 'field', 50, 60, 'Cloudfoot', 'cloud that pours down a green wall like water', at=sp('R20', 0, 60), places=['R20 Cloudfoot Road'],
    shape='a wide terrace under a mountain wall, a stair away to the E')
out('CloudfootRoadNorth', A, 'field', 50, 60, 'Cloudfoot', 'a bird ten paces long cut in the rock', at=sp('R20'), places=['R20 Cloudfoot Road'],
    shape='two terraces, then a dry gorge from W to E with one iron bridge over it')
out('CloudStair', A, 'field', 94, 30, 'Cloudfoot', 'a gate with wings, and the first look down on a sea of cloud', at=sp('R21'), places=['R21 Cloud Stair'],
    shape='stair and landing three times over, each landing higher, cloud S of them all')
out('SummitRoadNorth', A, 'field', 30, 75, 'FeatherRoad', 'the place where one comes out above the clouds', at=sp('R35'), places=[HIGH35],
    shape='four hairpins up turf and rock, cloud round all of them from half way on')
out('FeatherRoad', A, 'field', 110, 30, 'FeatherRoad', 'a row of kites, and a page who hangs from the largest', at=sp('R36'), places=['R36 Feather Road'],
    shape='a narrow ridge with cloud on both sides, two saddles where it is only three paces wide')
out('WindmillRoadWest', A, 'field', 63, 50, 'WindmillRoad', 'six mills on one long down, and every one turns', at=sp('R39'), places=['R39 Windmill Road'],
    shape='a crossing on a green down, two mills, cloud along its N edge')
out('WindmillRoadMiddle', A, 'field', 62, 50, 'WindmillRoad', 'a mill whose wind carries one up to its roof', at=sp('R39', 63), places=['R39 Windmill Road'],
    shape='three low downs with a mill on each, fields of white buckwheat between them')
out('WindmillRoadEast', A, 'field', 62, 50, 'WindmillRoad', 'a mill that has stopped, and grass that is darker round it', at=sp('R39', 125), places=['R39 Windmill Road'],
    shape='one down that falls to the E, a dead mill, the first black firs')
take('cloudfoot-south', 'CloudfootRoadSouth')
take('cloudfoot-west', 'CloudfootRoadSouth')
meet('CloudfootRoadNorth', 'down', 'CloudfootRoadSouth', 20, 5, EARTH)
wait('cloudfoot-gate', 'CloudfootRoadNorth', 'Valora', 'valora', 'up', 35, 3, EARTH, 'a rolling gate, and steel behind it')
neck('valora', 'CloudfootRoadNorth', 'cloudfoot-gate', 'the iron bridge over the dry gorge is drawn up', more='bridge', width=3)
meet('CloudfootRoadSouth', 'right', 'CloudStair', 33, 5, EARTH)
meet('CloudStair', 'right', 'Avia', 9, 3, EARTH)
neck('avia', 'CloudStair', 'Avia', 'the gate with wings, and a guard who salutes and shakes his head', more='stair', width=3)
take('rope-ladder', 'SummitRoadNorth')
meet('Avia', 'right', 'SummitRoadNorth', 35, 3, EARTH)
meet('Avia', 'right', 'FeatherRoad', 9, 3, EARTH)
meet('FeatherRoad', 'right', 'FogbankRoadNorth', 24, 4, STAIR)
meet('WindmillRoadWest', 'down', 'Avia', 52, 3, EARTH)
meet('WindmillRoadWest', 'right', 'WindmillRoadMiddle', 20, 5, EARTH)
meet('WindmillRoadMiddle', 'right', 'WindmillRoadEast', 12, 5, EARTH)
meet('WindmillRoadEast', 'right', 'CandleRoadSouth', 30, 5, EARTH)
castle('Avia', A, ('wind socks on white pillars, and all of them point at the door', 'a white court with cloud on both sides, two rows of pillars'),
       ('arrows on springboards, and a lever that turns them all', 'nine islets in three rows with cloud between them, the lord\'s door on the last'),
       'a seat with nothing behind it but an open wall and the sky', (30, 34))
own('Avia', A, 'Lodge', 'house', 15, 10, 'InWind', 'windows on every side, and cloud in all of them')
shared('Avia', A, 'Shop', 'SHOP'), shared('Avia', A, 'Ponigiri', 'PONIGIRI'), shared('Avia', A, 'Bank', 'BANK')
own('Avia', A, 'KiteMaker', 'house', 11, 9, 'InWind', 'kites under the whole ceiling, and one with somebody\'s name on it', da='kite-door')
for k, (w, h, memo) in enumerate(((13, 11, 'a millstone that turns with nobody near it'), (13, 11, 'a great upright wheel with wooden teeth'), (11, 9, 'sacks that go up through the floor by themselves'), (11, 9, 'the axle of the sails, as thick as a tree'))):
    out('Avia_Windmill%dF' % (k + 1), A, 'hall', w, h, 'InWind', memo, places=['Avia'])
    door('Avia', 'mill-door', 'Avia_Windmill1F') if not k else door('Avia_Windmill%dF' % k, 'up', 'Avia_Windmill%dF' % (k + 1), 'down')
for k, memo in enumerate(('a cat asleep on the only sack that is not full', 'a wind from below that lifts the flour', 'a hole in the roof, and the whole sky in it')):
    out('WindmillRoadMiddle_Mill%dF' % (k + 1), A, 'hall', 9, 9, 'InWind', memo, places=['R39 Windmill Road'])
    door('WindmillRoadMiddle', 'mill-door', 'WindmillRoadMiddle_Mill1F') if not k else door('WindmillRoadMiddle_Mill%dF' % k, 'up', 'WindmillRoadMiddle_Mill%dF' % (k + 1), 'down')
out('AviaSkyGarden', A, 'roof', 32, 32, 'AviaGarden', 'a pond that lies on top of a cloud', places=['Avia Sky Garden'], shape='nine blocks of turf on cloud round one with a pond in it')
door('Avia', 'springboard', 'AviaSkyGarden', 'way-out')
link('springboard', 'AviaSkyGarden', 'board-north', 'AviaSkyGarden', 'board-middle', None, 'the boards throw one over the gap to the ninth block and back')
out('AviaSnowyMountain', A, 'roof', 30, 40, 'SnowSlope', 'walls of snow that somebody has built against the wind', places=['Avia Snowy Mountain'], shape='three shelves one over the other, walls of snow on each, a stair at the E end and at the W end by turns')
out('AviaSnowyMountain_Summit', A, 'roof', 20, 20, 'SnowSlope', 'an eyrie with one stone in it that is shaped like an egg', places=['Avia Snowy Mountain'], shape='a round top with a nest in its middle and a low wall of snow in the W')
door('Avia', 'mountain-stair', 'AviaSnowyMountain', 'way-out')
door('SummitRoadNorth', 'side-stair', 'AviaSnowyMountain', 'side-way')
door('AviaSnowyMountain', 'summit-stair', 'AviaSnowyMountain_Summit', 'way-down')
neck('avia', 'Avia', 'mountain-stair', 'a rope across the stair behind the castle', more='mountain', width=1)
neck('avia', 'SummitRoadNorth', 'side-stair', 'a rope across the side stair', more='side', width=1)

seam('ViperiaPark', 'BogfootRoadNorth', 'thorns and dead trees')
seam('ViperiaPark', 'FogbankRoadSouth', 'thorns')
seam('WindmillRoadMiddle', 'Avia', 'the edge of the down, and cloud')
seam('WindmillRoadEast', 'CandleRoadNorth', 'black firs')
seam('WindmillRoadWest', 'CloudStair', 'the edge of the down, and cloud')
seam('FeatherRoad', 'SummitRoadNorth', 'cloud')

seam('DeepwoodRoadEast', 'SummitRoadNorth', 'the mountain wall')

ONE_WAY = []
batch('L1', 'VIPERIA', 'Viperia', 'ViperiaCastle_Court', 'ViperiaCastle_Field', 'ViperiaPark')
batch('L2', 'the bog, N', 'BogfootRoadNorth')
batch('L3', 'the bog, the gate', 'BogfootRoadShrine')
batch('L4', 'the bog, the hut', 'BogfootRoadHut')
batch('L5', 'the bog, S', 'BogfootRoadSouth', 'FangPassEast')
batch('L6', 'the caves of VIPERIA', 'ViperiaCave_1F', 'ViperiaCave_B1F')
batch('L7', 'the fog, S', 'FogbankRoadSouth')
batch('L8', 'the fog, N', 'FogbankRoadNorth')
batch('L9', 'the candles', 'CandleRoadSouth', 'CandleRoadNorth')
batch('L10', 'the rooms of VIPERIA', 'ViperiaCastle_Hall', 'ViperiaCastle_Lord', 'Viperia_Lodge', 'Viperia_Alchemist', 'Viperia_NinjaSchool', 'Viperia_NinjaSchoolCellar')
batch('L11', 'rooms in bog and fog', 'BogfootRoadHut_HerbWoman', 'FogbankRoadNorth_BellKeeper', 'Viperia_Shop', 'Viperia_Bank', 'Viperia_GoldMine')
batch('M1', 'AVIA', 'Avia', 'AviaCastle_Court', 'AviaCastle_Field', 'AviaSkyGarden')
batch('M2', 'under the wall', 'CloudfootRoadNorth', 'CloudfootRoadSouth')
batch('M3', 'the stair and the ridge', 'CloudStair', 'FeatherRoad')
batch('M4', 'the summit', 'SummitRoadNorth', 'AviaSnowyMountain', 'AviaSnowyMountain_Summit')
batch('M5', 'the mills, W', 'WindmillRoadWest', 'WindmillRoadMiddle')
batch('M6', 'the mills, E', 'WindmillRoadEast')
batch('M7', 'the rooms of AVIA', 'AviaCastle_Hall', 'AviaCastle_Lord', 'Avia_Lodge', 'Avia_KiteMaker', 'CandleRoadSouth_RestShed')
batch('M8', 'inside the mills', 'Avia_Windmill1F', 'Avia_Windmill2F', 'Avia_Windmill3F', 'Avia_Windmill4F', 'WindmillRoadMiddle_Mill1F', 'WindmillRoadMiddle_Mill2F', 'WindmillRoadMiddle_Mill3F')
batch('M9', 'the shared rooms of AVIA', 'Avia_Shop', 'Avia_Ponigiri', 'Avia_Bank')

# ------------------------------------------------------------ what each must hold

OVER = {}
QUIET = {'Viperia': 'a castle town', 'Avia': 'a castle town', 'Viperia_GoldMine': 'people work here',
         **{k + 'Castle_Court': 'inside a castle' for k in ('Viperia', 'Avia')}, **{k + 'Castle_Field': 'a castle\'s battlefield' for k in ('Viperia', 'Avia')}}
HOLDS = {
    'Viperia': ['the palisade with four gates, boards over bog', 'the keep on its island, the drawbridge S', 'steaming vats, the purple flower', 'lodge, shop, alchemist, gold mine, bank, ninja school, the cave', 'hidden BLACK SLUDGE, BIG MUSHROOM'],
    'ViperiaPark': ['hedges of thorns, the merry-go-round, lanterns', 'three PECHA BERRY; hidden BLUE SHARD', 'wild: grass'],
    'BogfootRoadNorth': ['boards over violet pools', 'PECHA BERRY; hidden BLACK SLUDGE', 'wild: bog, water'], 'BogfootRoadShrine': ['the sunken gate', 'POISON BARB, PECHA BERRY', 'wild: bog, water'],
    'BogfootRoadHut': ['the herb woman\'s hut', 'PECHA BERRY', 'wild: bog, water'], 'BogfootRoadSouth': ['dead trees in flower', 'MAX ETHER; hidden NUGGET', 'wild: bog, water'], 'FangPassEast': ['the last teeth, the Tongue', 'hidden RARE STONE', 'wild: grass'],
    'ViperiaCastle_Hall': ['guards in masks'], 'ViperiaCastle_Lord': ['the laid table'], 'ViperiaCastle_Court': ['vats, the violet basin'], 'ViperiaCastle_Field': ['sixteen rooms, hatches'],
    'Viperia_Lodge': ['counter, drawers, beds, PC'], 'Viperia_Shop': ['counter'], 'Viperia_Bank': ['counter'], 'Viperia_GoldMine': ['rails, three walls'], 'Viperia_Alchemist': ['the still, shelves'], 'Viperia_NinjaSchool': ['screens, a hatch, POISON BARB'], 'Viperia_NinjaSchoolCellar': ['straw men'],
    'BogfootRoadHut_HerbWoman': ['herbs, a pot'], 'FogbankRoadNorth_BellKeeper': ['ropes, a bell'],
    'ViperiaCave_1F': ['violet pools, sinking stones, a bath', 'hidden ANTIDOTE', 'wild: the floor'], 'ViperiaCave_B1F': ['barred rooms, levers, a bath', 'the scroll, NUGGET; hidden ANTIDOTE, SMOKE BALL', 'wild: the floor'],
    'FogbankRoadSouth': ['bell posts, the figurehead, thorns', 'SMOKE BALL, SUPER POTION; hidden PEARL', 'wild: grass, water'], 'FogbankRoadNorth': ['bell posts, the lagoon, the keeper\'s house', 'SUPER POTION, REAPER CLOTH; hidden BLUE SHARD', 'wild: grass, water'],
    'CandleRoadSouth': ['candles on stones, the rest shed, the ice', 'SPELL TAG', 'wild: grass'], 'CandleRoadNorth': ['the mound of candles', 'ULTRA BALL', 'wild: grass'], 'CandleRoadSouth_RestShed': ['five cups; hidden CLEANSE TAG'],
    'Avia': ['four islets and rope bridges, wind socks', 'the castle in the N, the windmill in the W', 'the needle with its rainbow, white pillars', 'lodge, shop, rice-ball shop, bank, kite maker', 'SHARP BEAK; hidden SYLPH\'S FEATHERS x3'],
    'CloudfootRoadSouth': ['the green wall with cloud pouring down', 'HYPER POTION; hidden SYLPH\'S FEATHERS', 'wild: grass'], 'CloudfootRoadNorth': ['the stone bird, the lift basket, the iron bridge', 'SHARP BEAK, HYPER POTION, CALCIUM; hidden IRON BALL', 'wild: grass'],
    'CloudStair': ['three stairs, the gate with wings', 'hidden BRIGHTPOWDER', 'wild: grass'], 'SummitRoadNorth': ['four hairpins, the way out above the cloud, the side stair', 'SHARP BEAK; hidden OVAL STONE', 'wild: grass'],
    'FeatherRoad': ['the ridge, two saddles, kites', 'SILK SCARF; hidden SYLPH\'S FEATHERS', 'wild: grass'],
    'WindmillRoadWest': ['two mills, the crossing', 'LEPPA BERRY', 'wild: grass'], 'WindmillRoadMiddle': ['three mills, buckwheat', 'LEPPA BERRY, HYPER POTION', 'wild: grass'], 'WindmillRoadEast': ['the dead mill, the first firs', 'hidden WHITE HERB', 'wild: grass'],
    'AviaCastle_Hall': ['guards with feathers'], 'AviaCastle_Lord': ['the seat before the sky'], 'AviaCastle_Court': ['pillars, wind socks'], 'AviaCastle_Field': ['nine islets, springboards, a lever'],
    'Avia_Lodge': ['counter, windows, beds, PC'], 'Avia_Shop': ['counter'], 'Avia_Ponigiri': ['counter'], 'Avia_Bank': ['counter'], 'Avia_KiteMaker': ['kites, a bench'],
    'Avia_Windmill1F': ['the millstone', 'wild: the floor'], 'Avia_Windmill2F': ['the wheel', 'wild: the floor'], 'Avia_Windmill3F': ['sacks', 'wild: the floor'], 'Avia_Windmill4F': ['the axle', 'wild: the floor'],
    'WindmillRoadMiddle_Mill1F': ['sacks, a cat'], 'WindmillRoadMiddle_Mill2F': ['the draught'], 'WindmillRoadMiddle_Mill3F': ['the open roof, ZINC'],
    'AviaSkyGarden': ['nine blocks, springboards, the pond', 'SYLPH WINGS; hidden RARE CANDY', 'wild: grass, water'], 'AviaSnowyMountain': ['three shelves, walls of snow', 'wild: snow'], 'AviaSnowyMountain_Summit': ['the eyrie', 'OVAL STONE; hidden NUGGET', 'wild: snow'],
}
SPOTS = {'Viperia': ['lodge'], 'ViperiaCastle_Lord': ['lord'], 'Avia': ['lodge'], 'AviaCastle_Lord': ['lord']}
ONLY = {}
LEFT_OUT = {}
OWNER = {}
