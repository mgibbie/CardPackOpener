"""The atlas of RANSEI, fourth part: the rock and the night. CRAGSPUR, YAKSHA and the roads round them (R26 to R31, R34, R33 and R35 up to their gaps).

What the plan does not name and this part adds: the side room under the bottomless hole of Cragspur Cave, the lower floor of the Moonless Bridge as a hall of its own, the two
one-room caves of Summit Road, the page's shelter on Boulder Descent."""
from atlas_kit import *

C, Y = 'CRAGSPUR', 'YAKSHA'
LANDS = [C, Y]
WEST33, LOW35 = 'R33 Fang Pass (west of the gap)', 'R35 Summit Road (below the rope ladder)'

# ------------------------------------------------------------ CRAGSPUR

out('Cragspur', C, 'village', 40, 40, 'Cragspur', 'a dome of rock that is a giant asleep, and a signpost with six arms', at=sp('Cragspur'), places=['Cragspur'],
    shape='a round market in the middle with roads to all sides, the castle two shelves up in the NW, a stream from N to S')
out('CragspurPark', C, 'field', 40, 40, 'CragspurPark', 'a seesaw made of one slab of stone', at=sp('Cragspur Park'), places=['Cragspur Park'],
    shape='a playground on bare rock, two domes, a sandpit between them')
out('QuarryGate', C, 'field', 90, 20, 'QuarryGate', 'a statue of a lord carved down to the waist, and nobody may finish it', at=sp('R26'), places=['R26 Quarry Gate'],
    shape='the floor of a quarry from W to E, cut steps N and S of it, three sledge tracks')
out('DeepwoodRoadWest', C, 'field', 49, 80, 'Deepwood', 'straw ropes round trunks as thick as houses', at=sp('R34'), places=['R34 Deepwood Road'],
    shape='loops round four sacred trees, a stream from N to S with stones in it')
out('DeepwoodRoadEast', C, 'field', 49, 80, 'Deepwood', 'the oldest cedar of all, with a door in it', at=sp('R34', 49), places=['R34 Deepwood Road'],
    shape='loops round three more trees, domes of rock among them, the way down to the town in the S')
out('BoulderDescentNorth', C, 'field', 50, 80, 'BoulderDescent', 'a balanced rock, and a page who holds it up with his back', at=sp('R29'), places=['R29 Boulder Descent'],
    shape='two terraces with ledges to jump down, a gully beside them')
out('BoulderDescentMiddle', C, 'field', 50, 80, 'BoulderDescent', 'a gully down which a boulder comes every six seconds', at=sp('R29', 0, 80), places=['R29 Boulder Descent'],
    shape='two lower terraces between three domes, a dry river bed')
out('BoulderDescentSouth', C, 'field', 50, 79, 'BoulderDescent', 'one big bridge of stone over nothing but fog', at=sp('R29', 0, 160), places=['R29 Boulder Descent'],
    shape='a slope of scree, a gorge from W to E with one bridge, the first black trees')
out('FangPassWest', C, 'field', 45, 20, 'FangPass', 'two rows of pointed rocks like teeth', at=sp('R33'), places=[WEST33],
    shape='in and out between the teeth to the edge of a gap')
out('SummitRoadSouth', C, 'field', 30, 75, 'SummitRoad', 'a hut exactly half way, and its soup', at=sp('R35', 0, 75), places=[LOW35],
    shape='five hairpins up bare rock, a hut on the third, a wall with no ladder at the top')
take('deepwood', 'DeepwoodRoadWest')
take('quarry-gate', 'QuarryGate')
meet('DeepwoodRoadWest', 'right', 'DeepwoodRoadEast', 44, 5, EARTH)
meet('DeepwoodRoadEast', 'down', 'Cragspur', 38, 3, EARTH)
meet('QuarryGate', 'right', 'Cragspur', 9, 3, EARTH)
neck('cragspur', 'Cragspur', 'QuarryGate', 'a gate of boulders, W', more='quarry', width=3)
meet('Cragspur', 'down', 'BoulderDescentNorth', 18, 3, EARTH)
neck('cragspur', 'Cragspur', 'BoulderDescentNorth', 'a gate of boulders at the head of the descent, worked from the castle', width=3)
meet('BoulderDescentNorth', 'down', 'BoulderDescentMiddle', 12, 5, EARTH)
meet('BoulderDescentMiddle', 'down', 'BoulderDescentSouth', 32, 5, EARTH)
meet('Cragspur', 'right', 'CragspurPark', 30, 5, EARTH)
meet('Cragspur', 'right', 'FangPassWest', 9, 3, EARTH)
neck('cragspur', 'Cragspur', 'FangPassWest', 'a gate of boulders, E', more='fang', width=3)
meet('Cragspur', 'up', 'SummitRoadSouth', 30, 3, EARTH)
neck('cragspur', 'Cragspur', 'SummitRoadSouth', 'a gate of boulders, N', more='summit', width=3)
wait('basket', 'FangPassWest', 'R33 Fang Pass (east of the gap)', 'viperia', 'right', 9, 3, PLANKS, 'the gap: a cable, and the basket on the far side')
neck('viperia', 'FangPassWest', 'basket', 'the cable basket hangs on the far side of the gap', more='basket', width=3)
wait('rope-ladder', 'SummitRoadSouth', 'R35 Summit Road (above the rope ladder)', 'avia', 'up', 14, 3, STAIR, 'an overhang, and a ladder that is drawn up')
neck('avia', 'SummitRoadSouth', 'rope-ladder', 'the rope ladder is drawn up', more='ladder', width=3)
castle('Cragspur', C, ('helmets of stone in a row, one for each child of the house', 'a yard cut out of the rock in two steps, a dome left standing in its middle'),
       ('a boulder that has rolled down so often that it has a road of its own', 'a hill of four terraces with a groove down either side, gates of boulders between them'),
       'a seat hewn out of the living rock, and a small one beside it for KAI', (30, 26))
own('Cragspur', C, 'Lodge', 'house', 15, 10, 'InCrags', 'a wall of climbing ropes beside the beds')
shared('Cragspur', C, 'Shop', 'SHOP'), shared('Cragspur', C, 'Bank', 'BANK'), shared('Cragspur', C, 'GoldMine', 'MINE')
own('Cragspur', C, 'Hermitage', 'house', 9, 8, 'InCrags', 'one mat, one kettle, and a wall split by somebody\'s head')
own('Cragspur', C, 'Stonemason', 'house', 11, 9, 'InCrags', 'a fossil half out of its stone on the bench')
own('Cragspur', C, 'ManyChildren', 'house', 13, 9, 'InCrags', 'eleven small beds and a castle built of blocks', da='children-door')
own('DeepwoodRoadEast', C, 'CedarRoom', 'house', 9, 9, 'InCrags', 'a round room inside a tree, its rings all over the wall', da='cedar-door')
own('SummitRoadSouth', C, 'HalfwayHut', 'house', 11, 8, 'InCrags', 'a pot of soup that has never been empty', da='hut-door')
out('SummitRoadSouth_Cave', C, 'cave', 15, 15, 'StoneCave', 'a draught from nowhere that smells of snow', places=[LOW35])
door('SummitRoadSouth', 'lower-hole', 'SummitRoadSouth_Cave', 'way-out')
door('SummitRoadSouth', 'upper-hole', 'SummitRoadSouth_Cave', 'way-up')
out('CragspurCave_1F', C, 'cave', 40, 30, 'StoneCave', 'a cart track that ends in the air', places=['Cragspur Cave'])
out('CragspurCave_B1F', C, 'cave', 30, 30, 'StoneCave', 'a hole with no bottom, and a wind that comes up out of it', places=['Cragspur Cave'])
out('CragspurCave_B2F', C, 'cave', 20, 20, 'StoneCave', 'a round floor with the print of four hooves in it', places=['Cragspur Cave'])
out('CragspurCave_UnderTheHole', C, 'cave', 15, 12, 'StoneCave', 'daylight on a heap of everything that ever fell in', places=['Cragspur Cave'])
door('Cragspur', 'cave-door', 'CragspurCave_1F', 'way-out')
door('CragspurCave_1F', 'down', 'CragspurCave_B1F', 'up')
door('CragspurCave_B1F', 'down', 'CragspurCave_B2F', 'up')
door('CragspurCave_B1F', 'hole', 'CragspurCave_UnderTheHole', 'way-out')

# ------------------------------------------------------------ YAKSHA

out('Yaksha', Y, 'village', 40, 40, 'Yaksha', 'statues of foxes that do not stand where they stood before', at=sp('Yaksha'), places=['Yaksha'],
    shape='a stair between two sharp ridges to a red gate, a dark garden with a violet pond behind it, the mansion across the S')
out('SouthsandNorth', Y, 'field', 50, 82, 'Southsand', 'sand that is yellow at one end and black at the other', at=sp('R27'), places=['R27 Southsand'],
    shape='one long beach down the W side, yellow sand that runs out into black in ragged tongues')
out('SouthsandMiddle', Y, 'field', 50, 82, 'Southsand', 'a lighthouse without a light', at=sp('R27', 0, 82), places=['R27 Southsand'],
    shape='the beach narrows between two waters, a headland with a tower on it in the E')
out('SouthsandSouth', Y, 'field', 50, 81, 'Southsand', 'dead reeds as far as one can see, and all of them lean away from the south', at=sp('R27', 0, 164), places=['R27 Southsand'],
    shape='a black beach that bends with the shore, a field of dead reeds over all of it')
out('GloamingRoadWest', Y, 'field', 86, 44, 'GloamingRoad', 'paper lanterns that go out behind one', at=sp('R28'), places=['R28 Gloaming Road'],
    shape='a hairpin of planks over tidal flats, from island to island')
out('GloamingRoadEast', Y, 'field', 60, 44, 'GloamingRoad', 'the one lantern that stays lit', at=sp('R28', 86), places=['R28 Gloaming Road'],
    shape='the last planks, then dark grass that rises to the edge of a wood')
out('UmbralWoodsWest', Y, 'field', 45, 60, 'UmbralWoods', 'ferns that glow where nobody has trodden on them', at=sp('R30'), places=['R30 Umbral Woods'],
    shape='the W half of a maze of black trees, a way in from the N and one from the W')
out('UmbralWoodsEast', Y, 'field', 45, 60, 'UmbralWoods', 'a felled tree so thick that one walks through it', at=sp('R30', 45), places=['R30 Umbral Woods'],
    shape='the E half of the maze, the hollow trunk across its middle, the way out S')
out('MoonlessBridge', Y, 'field', 91, 35, 'MoonlessBridge', 'a roofed bridge as long as a village, with windows on one side only', at=sp('R31'), places=['R31 Moonless Bridge'],
    shape='one straight bridge over a black strait, bog and mist at its E end')
take('southsand', 'SouthsandNorth')
meet('SouthsandNorth', 'down', 'SouthsandMiddle', 30, 5, EARTH)
meet('SouthsandMiddle', 'down', 'SouthsandSouth', 20, 5, EARTH)
meet('SouthsandSouth', 'down', 'GloamingRoadWest', 2, 5, EARTH)
wait('rainbow-landing', 'SouthsandMiddle', 'R49 Rainbow Shoals', None, 'left', 22, 5, WATER, 'the sea, and far out a stripe of colours on it')
meet('GloamingRoadWest', 'right', 'GloamingRoadEast', 34, 5, EARTH)
meet('GloamingRoadEast', 'right', 'UmbralWoodsWest', 9, 5, EARTH)
meet('BoulderDescentSouth', 'down', 'UmbralWoodsWest', 20, 5, EARTH)
meet('UmbralWoodsWest', 'right', 'UmbralWoodsEast', 30, 5, EARTH)
meet('UmbralWoodsEast', 'down', 'Yaksha', 4, 3, EARTH)
meet('UmbralWoodsEast', 'right', 'MoonlessBridge', 31, 3, EARTH)
neck('yaksha', 'UmbralWoodsEast', 'MoonlessBridge', 'the west doors of the bridge, and a painted ZORUA on them that laughs', width=3)
wait('bogfoot', 'MoonlessBridge', 'R32 Bogfoot Road', None, 'up', 70, 5, MUD, 'yellow-green bog')
castle('Yaksha', Y, ('lamps of which only the true ones throw a shadow', 'a black garden with stepping stones that branch, three dead trees'),
       ('a barred cell full of presents', 'dark flagstones between black pools, a cell in the NW, dead trees'),
       'no seat at all, only a mask on a stand where a lord should be', (30, 30))
own('Yaksha', Y, 'Lodge', 'house', 15, 10, 'InNight', 'beds in alcoves, and a bell that rings when one is well')
shared('Yaksha', Y, 'Shop', 'SHOP'), shared('Yaksha', Y, 'Ponigiri', 'PONIGIRI'), shared('Yaksha', Y, 'Bank', 'BANK')
own('Yaksha', Y, 'MaskHouse', 'house', 11, 9, 'InNight', 'fox masks from floor to ceiling, and one of them blinks', da='masks-door')
out('Yaksha_UndergroundMine', Y, 'cave', 24, 15, 'OreCave', 'an ore cart with a cushion in it', places=['Yaksha'])
door('Yaksha', 'gold-mine-door', 'Yaksha_UndergroundMine', 'way-out')
out('YakshaCave_1F', Y, 'cave', 30, 25, 'OreCave', 'three lamps that stay lit once somebody has lit them', places=['Yaksha Cave'])
out('YakshaCave_B1F', Y, 'cave', 30, 25, 'OreCave', 'a sign with the lower half bitten off', places=['Yaksha Cave'])
door('Yaksha_UndergroundMine', 'far-stop', 'YakshaCave_1F', 'way-out')
door('YakshaCave_1F', 'down', 'YakshaCave_B1F', 'up')
out('YakshaFloatingRock', Y, 'roof', 30, 30, 'NightRock', 'one dead tree on each slab, and stars under them as well as over', places=['Yaksha Floating Rock'], shape='six slabs in two rows under the stars, the last one apart')
door('Yaksha', 'iron-gate', 'YakshaFloatingRock', 'way-out')
neck('yaksha', 'Yaksha', 'iron-gate', 'the iron gate on the ridge', more='rock', width=1)
out('SouthsandMiddle_Lighthouse1F', Y, 'hall', 9, 9, 'InNight', 'a keeper who plays draughts against himself and loses', places=['R27 Southsand'])
out('SouthsandMiddle_Lighthouse2F', Y, 'hall', 9, 9, 'InNight', 'a log of ships in which nothing has come for nine years', places=['R27 Southsand'])
out('SouthsandMiddle_Lighthouse3F', Y, 'hall', 9, 9, 'InNight', 'a great lens with a cold lamp in it', places=['R27 Southsand'])
door('SouthsandMiddle', 'lighthouse-door', 'SouthsandMiddle_Lighthouse1F')
door('SouthsandMiddle_Lighthouse1F', 'up', 'SouthsandMiddle_Lighthouse2F', 'down')
door('SouthsandMiddle_Lighthouse2F', 'up', 'SouthsandMiddle_Lighthouse3F', 'down')
out('UmbralWoods_MaskClearing', Y, 'roof', 15, 12, 'UmbralWoods', 'a mask on every trunk, and every one looks at the same spot', places=['R30 Umbral Woods'], shape='one clearing, seven trunks round it')
door('UmbralWoodsEast', 'hollow-way', 'UmbralWoods_MaskClearing', 'way-out')
out('MoonlessBridge_Stores', Y, 'hall', 30, 10, 'InNight', 'the names of the builders cut in the beams', places=['R31 Moonless Bridge'])
door('MoonlessBridge', 'west-hatch', 'MoonlessBridge_Stores', 'west-ladder')
door('MoonlessBridge', 'east-hatch', 'MoonlessBridge_Stores', 'east-ladder')

seam('CragspurPark', 'FangPassWest', 'the last of the teeth')
link('boat', 'Fontaine', 'ferry', 'SouthsandMiddle', 'ferry', 'cragspur', 'the boatbuilder\'s ferry to the southern sands and back')
seam('BoulderDescentNorth', 'QuarryGate', 'the back wall of the quarry')
seam('BoulderDescentSouth', 'UmbralWoodsEast', 'black trees on scree')
seam('GloamingRoadEast', 'SouthsandSouth', 'dead reeds')
seam('UmbralWoodsWest', 'Yaksha', 'the W ridge, thick with black trees')
seam('DeepwoodRoadEast', 'SummitRoadSouth', 'the mountain wall')

ONE_WAY = []
batch('J1', 'CRAGSPUR', 'Cragspur', 'CragspurCastle_Court', 'CragspurCastle_Field', 'CragspurPark')
batch('J2', 'the quarry and the teeth', 'QuarryGate', 'FangPassWest', 'SummitRoadSouth')
batch('J3', 'the deep wood, W', 'DeepwoodRoadWest')
batch('J4', 'the deep wood, E', 'DeepwoodRoadEast')
batch('J5', 'the descent, N', 'BoulderDescentNorth')
batch('J6', 'the descent, middle', 'BoulderDescentMiddle')
batch('J7', 'the descent, S', 'BoulderDescentSouth')
batch('J8', 'the caves of CRAGSPUR', 'CragspurCave_1F', 'CragspurCave_B1F', 'CragspurCave_B2F', 'CragspurCave_UnderTheHole', 'SummitRoadSouth_Cave')
batch('J9', 'the rooms of CRAGSPUR', 'CragspurCastle_Hall', 'CragspurCastle_Lord', 'Cragspur_Lodge', 'Cragspur_Hermitage', 'Cragspur_Stonemason', 'Cragspur_ManyChildren')
batch('J10', 'rooms in the rock', 'DeepwoodRoadEast_CedarRoom', 'SummitRoadSouth_HalfwayHut', 'Cragspur_Shop', 'Cragspur_Bank', 'Cragspur_GoldMine')
batch('K1', 'YAKSHA', 'Yaksha', 'YakshaCastle_Court', 'YakshaCastle_Field', 'YakshaFloatingRock')
batch('K2', 'the yellow sand', 'SouthsandNorth')
batch('K3', 'the lighthouse', 'SouthsandMiddle', 'SouthsandMiddle_Lighthouse1F', 'SouthsandMiddle_Lighthouse2F', 'SouthsandMiddle_Lighthouse3F')
batch('K4', 'the black sand', 'SouthsandSouth')
batch('K5', 'the gloaming', 'GloamingRoadWest', 'GloamingRoadEast')
batch('K6', 'the umbral wood', 'UmbralWoodsWest', 'UmbralWoodsEast', 'UmbralWoods_MaskClearing')
batch('K7', 'the bridge with no moon', 'MoonlessBridge', 'MoonlessBridge_Stores')
batch('K8', 'the caves of YAKSHA', 'Yaksha_UndergroundMine', 'YakshaCave_1F', 'YakshaCave_B1F')
batch('K9', 'the rooms of YAKSHA', 'YakshaCastle_Hall', 'YakshaCastle_Lord', 'Yaksha_Lodge', 'Yaksha_MaskHouse', 'Yaksha_Shop', 'Yaksha_Ponigiri', 'Yaksha_Bank')

# ------------------------------------------------------------ what each must hold

OVER = {}
QUIET = {'Cragspur': 'a castle town', 'Yaksha': 'a castle town', 'Cragspur_GoldMine': 'people work here', 'Yaksha_UndergroundMine': 'people work here', 'UmbralWoods_MaskClearing': 'a hidden spot', 'CragspurCave_UnderTheHole': 'a hidden spot',
         **{k + 'Castle_Court': 'inside a castle' for k in ('Cragspur', 'Yaksha')}, **{k + 'Castle_Field': 'a castle\'s battlefield' for k in ('Cragspur', 'Yaksha')}}
HOLDS = {
    'Cragspur': ['the round market with the signpost of six arms', 'the castle two shelves up in the NW, the ramp with gold lamps', 'the stream with three stone bridges', 'the sleeping giant with the cave under his arm', 'lodge, shop, bank, hermitage, stonemason, the many children, the gold mine', 'HARD STONE; hidden EVERSTONE, RARE STONE'],
    'CragspurPark': ['stone slides, the slab seesaw, balls of stone, the sandpit', 'two LEPPA BERRY, IRON; hidden ARMOR FOSSIL', 'wild: grass between the rocks'], 'QuarryGate': ['cut blocks, sledges, a crane', 'the half-carved statue', 'HARD STONE; hidden RARE STONE', 'wild: loose stones'],
    'DeepwoodRoadWest': ['four sacred trees with ropes, the stream with stones', 'LEAF STONE; hidden HONEY', 'wild: grass, stream'], 'DeepwoodRoadEast': ['three sacred trees, the cedar with a door', 'SITRUS BERRY; hidden BIG ROOT', 'wild: grass'],
    'BoulderDescentNorth': ['two terraces with ledges', 'the balanced rock and the page', 'HARD STONE', 'wild: grass'], 'BoulderDescentMiddle': ['the gully, three domes', 'REVIVE; hidden HEART SCALE', 'wild: grass'], 'BoulderDescentSouth': ['the stone bridge over the gorge', 'IRON; hidden RARE STONE', 'wild: grass'],
    'FangPassWest': ['two rows of teeth, the Tongue with a bench', 'HYPER POTION', 'wild: grass'], 'SummitRoadSouth': ['five hairpins, the hut, two holes', 'CARBOS; hidden NUGGET', 'wild: grass'],
    'CragspurCastle_Hall': ['guards, helmets of stone'], 'CragspurCastle_Lord': ['the seat in the rock'], 'CragspurCastle_Court': ['the dome, stone helmets'], 'CragspurCastle_Field': ['four terraces, two grooves, boulders'],
    'Cragspur_Lodge': ['counter, ropes, beds, PC'], 'Cragspur_Shop': ['counter'], 'Cragspur_Bank': ['counter'], 'Cragspur_GoldMine': ['rails, three walls'], 'Cragspur_Hermitage': ['a mat, a kettle'], 'Cragspur_Stonemason': ['the bench, a fossil'], 'Cragspur_ManyChildren': ['eleven beds, a castle of blocks'],
    'DeepwoodRoadEast_CedarRoom': ['rings of the tree, a mat'], 'SummitRoadSouth_HalfwayHut': ['the pot, beds, PC'], 'SummitRoadSouth_Cave': ['two ways out', 'wild: the floor'],
    'CragspurCave_1F': ['three halls, the cart track that ends in the air', 'hidden HEART SCALE', 'wild: the floor'], 'CragspurCave_B1F': ['the hole', 'hidden RARE STONE', 'wild: the floor'], 'CragspurCave_B2F': ['TERRAKION\'s round', 'hidden RARE STONE', 'wild: the floor'], 'CragspurCave_UnderTheHole': ['METAL COAT'],
    'Yaksha': ['the red gate, two sharp ridges with lit windows in them', 'the violet pond, stepping stones, fox statues, lamps', 'the mansion across the S, the iron gate', 'lodge, shop, rice-ball shop, bank, masks, the mine', 'DUSK STONE; hidden NUGGET'],
    'SouthsandNorth': ['the beach, yellow to black, dead lanterns', 'BLUE SHARD, ULTRA BALL', 'wild: sand, water'], 'SouthsandMiddle': ['the lighthouse on its headland, the landing', 'ULTRA BALL; hidden STAR PIECE', 'wild: sand, water'], 'SouthsandSouth': ['black dunes, dead reeds', 'ULTRA BALL', 'wild: black sand, water'],
    'GloamingRoadWest': ['black planks over mud, lanterns', 'MAX REPEL', 'wild: mud, water'], 'GloamingRoadEast': ['planks, dark grass, the lit lantern', 'BLACKGLASSES; hidden DUSK STONE', 'wild: grass'],
    'UmbralWoodsWest': ['black trees, glowing ferns, fox statues, lanterns', 'FULL HEAL, BIG MUSHROOM; hidden RED SHARD', 'wild: ferns'], 'UmbralWoodsEast': ['the hollow trunk', 'RAZOR CLAW; hidden SMOKE BALL', 'wild: ferns'], 'UmbralWoods_MaskClearing': ['seven trunks with masks', 'TWICE LUCKY'],
    'MoonlessBridge': ['the roofed bridge, two hatches, bog in the E', 'wild: mist at the E end'], 'MoonlessBridge_Stores': ['barrels, beams with names', 'hidden DUSK BALL x3'],
    'YakshaCastle_Hall': ['guards, grey curtains'], 'YakshaCastle_Lord': ['the mask on its stand'], 'YakshaCastle_Court': ['lamps, stepping stones, dead trees'], 'YakshaCastle_Field': ['black pools, the cell, dead trees'],
    'Yaksha_Lodge': ['alcoves, the bell, PC'], 'Yaksha_Shop': ['counter'], 'Yaksha_Ponigiri': ['counter'], 'Yaksha_Bank': ['counter'], 'Yaksha_MaskHouse': ['masks, BLACKGLASSES'], 'Yaksha_UndergroundMine': ['rails, the cart, NUGGET'],
    'YakshaCave_1F': ['rails, three lamps', 'DUSK STONE', 'wild: the floor'], 'YakshaCave_B1F': ['the den, the chewed sign', 'RAZOR CLAW; hidden FRAGMENT', 'wild: the floor'], 'YakshaFloatingRock': ['six slabs, dead trees', 'RAZOR FANG; hidden STAR PIECE', 'wild: the slabs'],
    'SouthsandMiddle_Lighthouse1F': ['the keeper\'s table'], 'SouthsandMiddle_Lighthouse2F': ['the log'], 'SouthsandMiddle_Lighthouse3F': ['the lens'],
}
SPOTS = {'Cragspur': ['lodge'], 'CragspurCastle_Lord': ['lord'], 'Yaksha': ['lodge'], 'YakshaCastle_Lord': ['lord']}
ONLY = {}
LEFT_OUT = {}
OWNER = {}
