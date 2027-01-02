"""The atlas of RANSEI, third part: the MIDDLE. TERRERA, ILLUSIO and the roads round them (R15 and R23 from their gates on, R16 to R19, R22, R24, R25, R47).

What the plan does not name and this part adds: the dice hut at the palisade, the cook's hut on the road of banners, the spring under Caravan Road's ruins, the three tents of the
oasis as one room, the painter's hut on Mirage Shore, the dining hall of the inn."""
from atlas_kit import *

T, I = 'TERRERA', 'ILLUSIO'
LANDS = [T, I]
EAST15 = 'R15 Thornwall Road (east of the palisade)'
EAST23 = 'R23 Banner Road (east of SHINGEN\'s gate)'

# ------------------------------------------------------------ TERRERA

out('Terrera', T, 'village', 40, 40, 'Terrera', 'a red tower over flat white roofs, and a pipe on legs that crosses the whole town', at=sp('Terrera'), places=['Terrera'],
    shape='streets in a grid, three blocks by three, the castle square in the NE, a stepped pit in the SE')
out('BannerRoadEast', T, 'field', 40, 40, 'BannerSands', 'a stone where two armies once stopped because it was dinner time', at=sp('R23', 57), places=[EAST23],
    shape='meadow that thins to sand, twenty more banners, a fork round one big stone')
out('TerreraPark', T, 'field', 40, 40, 'TerreraPark', 'a red beam that comes out of the dunes twice', at=sp('Terrera Park'), places=['Terrera Park'],
    shape='a playground half under three dunes, a hollow between them')
out('TerreraFarm', T, 'field', 40, 40, 'TerreraFarm', 'melons under nets, and date palms with their feet in the water', at=sp('Terrera Farm'), places=['Terrera Farm'],
    shape='an oasis in the middle, channels from it like the fingers of a hand, dry canals in the S')
out('CaravanRoadWest', T, 'field', 72, 50, 'CaravanRoad', 'wheel ruts as deep as a knee through a pass of red rock', at=sp('R22'), places=['R22 Caravan Road'],
    shape='a rock pass from the NW that opens on the first dunes, a well at its mouth')
out('CaravanRoadEast', T, 'field', 72, 50, 'CaravanRoad', 'two rows of broken pillars, and a funnel in the sand between them', at=sp('R22', 72), places=['R22 Caravan Road'],
    shape='a street of pillars from W to E, three funnels of quicksand beside it, a yard with three wells before the town')
out('GreatSandWest', T, 'field', 56, 70, 'GreatSand', 'a line of clay jars, and the top floor of a tower', at=sp('R24'), places=['R24 Great Sand'],
    shape='from jar to jar round two dunes, the buried tower in the N')
out('GreatSandEast', T, 'field', 55, 70, 'GreatSand', 'the bones of something long beside a jar with a cork in it', at=sp('R24', 56), places=['R24 Great Sand'],
    shape='from jar to jar round two more dunes and up a stair of rock in the NE')
out('StrandRoadWest', T, 'field', 50, 50, 'StrandRoad', 'palms that all lean the same way', at=sp('R25'), places=['R25 Strand Road'],
    shape='a shore road between a low dune and the open sea, rock stacks in the S')
out('StrandRoadEast', T, 'field', 50, 50, 'StrandRoad', 'an oasis with three tents, and a singer in the middle one', at=sp('R25', 50), places=['R25 Strand Road'],
    shape='the way round an oasis, then a fork: E to the quarry, S to the black sands')
take('shingens-gate', 'BannerRoadEast')
meet('BannerRoadEast', 'right', 'Terrera', 19, 3, SAND)
meet('BannerRoadEast', 'down', 'TerreraPark', 16, 5, SAND)
meet('Terrera', 'down', 'TerreraFarm', 19, 3, SAND)
meet('Terrera', 'up', 'CaravanRoadEast', 10, 3, SAND)
neck('terrera', 'Terrera', 'CaravanRoadEast', 'SHINGEN\'s cavalry in the caravan yard, nose to tail', width=3)
meet('CaravanRoadWest', 'right', 'CaravanRoadEast', 26, 5, SAND)
meet('Terrera', 'right', 'GreatSandWest', 8, 3, SAND)
neck('illusio', 'Terrera', 'GreatSandWest', 'the upper east gate, shut against the black banners', more='sand', width=3)
meet('GreatSandWest', 'right', 'GreatSandEast', 30, 5, SAND)
meet('Terrera', 'right', 'StrandRoadWest', 30, 3, SAND)
neck('cragspur', 'Terrera', 'StrandRoadWest', 'the lower east gate, shut until UJIYASU\'s crest', more='strand', width=3)
meet('StrandRoadWest', 'right', 'StrandRoadEast', 10, 5, SAND)
wait('quarry-gate', 'StrandRoadEast', 'R26 Quarry Gate', None, 'right', 6, 5, SAND, 'the first cut blocks of CRAGSPUR')
wait('southsand', 'StrandRoadEast', 'R27 Southsand', None, 'down', 41, 5, SAND, 'sand that darkens')
castle('Terrera', T, ('clipped hedges round a white square, and a lion drawn in black on the wall', 'a white square in four parts between clipped hedges, a cross of ways'),
       ('three towers with banners, and lifts that go up while the others go down', 'sand from wall to wall, three towers in a triangle, two oases'),
       'a fan of iron on the wall, as big as a door', (32, 28))
own('Terrera', T, 'Lodge', 'house', 15, 10, 'InSands', 'a cool dark room with a pool in the floor')
shared('Terrera', T, 'Shop', 'SHOP'), shared('Terrera', T, 'Ponigiri', 'PONIGIRI'), shared('Terrera', T, 'Bank', 'BANK'), shared('Terrera', T, 'GoldMine', 'MINE')
own('Terrera', T, 'CarpetWeaver', 'house', 11, 9, 'InSands', 'carpets up to the ceiling, and a MEOWTH asleep in the seventh')
own('Terrera', T, 'Potter', 'house', 11, 9, 'InSands', 'one wheel, one kiln, and ninety pots that did not come out')
own('Terrera', T, 'WaterKeeper', 'house', 9, 8, 'InSands', 'the end of the great pipe, with a brass tap on it')
own('Terrera', T, 'JunkDealer', 'house', 11, 9, 'InSands', 'a heap of things nobody knows the use of, each with its price')
own('BannerRoadEast', T, 'CooksHut', 'house', 9, 8, 'InSands', 'a pot that fed two armies, and the spoon to go with it', da='cooks-door')
own('TerreraFarm', T, 'DateHouse', 'house', 11, 9, 'InSands', 'dates on strings like curtains', da='date-door')
own('StrandRoadEast', T, 'SingersTent', 'house', 11, 9, 'InSands', 'carpets on sand, a lute, and a jar of cold water', da='tent-door')
out('CaravanRoad_SunkenHall', T, 'cave', 20, 15, 'SunkenHall', 'the first seventeen lords in paint on one wall', places=['R22 Caravan Road'])
door('CaravanRoadEast', 'funnel', 'CaravanRoad_SunkenHall', 'way-out')
out('GreatSand_Tower4F', T, 'hall', 12, 12, 'InTower', 'a window one climbs in by, and sand on the sill', places=['R24 Great Sand'])
out('GreatSand_Tower3F', T, 'hall', 12, 12, 'InTower', 'helmets in a row, each filled with sand', places=['R24 Great Sand'])
out('GreatSand_Tower2F', T, 'hall', 12, 12, 'InTower', 'a table laid for a watch that never came down', places=['R24 Great Sand'])
out('GreatSand_Tower1F', T, 'hall', 12, 12, 'InTower', 'a map of RANSEI on the floor, drawn without borders', places=['R24 Great Sand'])
door('GreatSandWest', 'tower-window', 'GreatSand_Tower4F', 'way-out')
door('GreatSand_Tower4F', 'down', 'GreatSand_Tower3F', 'up')
door('GreatSand_Tower3F', 'down', 'GreatSand_Tower2F', 'up')
door('GreatSand_Tower2F', 'down', 'GreatSand_Tower1F', 'up')

# ------------------------------------------------------------ ILLUSIO

out('Illusio', I, 'village', 40, 40, 'Illusio', 'a castle that hangs on crystals, and its reflection with one room too many', at=sp('Illusio'), places=['Illusio'],
    shape='three shelves of rock, a lake in the SE, the lower hamlet W and the upper hamlet N')
out('ThornwallEast', I, 'field', 54, 30, 'Thornwall', 'the other side of the palisade, where the dice are kept', at=sp('R15', 74), places=[EAST15],
    shape='brambles in two long combs, the way between them, an opening S in the corner')
out('MirrorBendWest', I, 'field', 45, 60, 'MirrorBend', 'ponds so still that one sees the clouds in them twice', at=sp('R16'), places=['R16 Mirror Bend'],
    shape='two ways that part at the landing, teal cones between them')
out('MirrorBendEast', I, 'field', 45, 60, 'MirrorBend', 'a bridge that is only in the water', at=sp('R16', 45), places=['R16 Mirror Bend'],
    shape='the two ways meet at one round pond and go up as one to the town')
out('DreamersRoad', I, 'field', 90, 24, 'DreamersRoad', 'stones with sleeping faces, and the last of them is awake', at=sp('R17'), places=['R17 Dreamers\' Road'],
    shape='along a lake, over two footbridges, through three glades that look the same')
out('MirageShoreWest', I, 'field', 72, 40, 'MirageShore', 'a far city that hangs over the bay and is not there', at=sp('R18'), places=['R18 Mirage Shore'],
    shape='a beach way and a dune way side by side, a sandbar out to a stack')
out('MirageShoreEast', I, 'field', 72, 40, 'MirageShore', 'an easel in the sand, and every painting of the same city', at=sp('R18', 72), places=['R18 Mirage Shore'],
    shape='the two ways cross once among teal cones and climb to a green rise in the E')
out('FourWindsCross', I, 'field', 44, 90, 'FourWinds', 'four wind towers that hum four notes', at=sp('R19'), places=['R19 Four Winds Cross'],
    shape='a round place with a signpost, four roads that curl into it like spokes')
out('StackSoundWest', I, 'field', 74, 50, 'StackSound', 'a red gate on top of a rock in the sea', at=sp('R47'), places=['R47 Stack Sound'],
    shape='open shallows, seven stacks, one long bar of sand')
out('StackSoundEast', I, 'field', 74, 50, 'StackSound', 'a row of stacks like the back of something asleep', at=sp('R47', 74), places=['R47 Stack Sound'],
    shape='two lanes N and S of a row of seven stacks, two bars of sand')
take('palisade', 'ThornwallEast')
take('chrysalia-stage', 'StackSoundWest')
meet('ThornwallEast', 'right', 'MirrorBendWest', 7, 5, EARTH)
meet('ThornwallEast', 'down', 'CaravanRoadWest', 47, 5, EARTH)
meet('StackSoundWest', 'right', 'StackSoundEast', 24, 5, WATER)
meet('StackSoundEast', 'right', 'MirrorBendWest', 32, 5, WATER)
meet('MirrorBendWest', 'right', 'MirrorBendEast', 26, 5, EARTH)
meet('MirrorBendEast', 'right', 'Illusio', 18, 5, EARTH)
meet('Illusio', 'up', 'MirageShoreWest', 6, 3, EARTH)
neck('illusio', 'Illusio', 'MirageShoreWest', 'the north gate of white paper and iron', more='north', width=3)
meet('Illusio', 'right', 'DreamersRoad', 28, 3, EARTH)
neck('illusio', 'Illusio', 'DreamersRoad', 'the gate by the lake: black banners stand outside', width=3)
meet('DreamersRoad', 'right', 'FourWindsCross', 10, 5, EARTH)
meet('MirageShoreWest', 'right', 'MirageShoreEast', 18, 5, SAND)
meet('FourWindsCross', 'down', 'GreatSandEast', 8, 5, SAND)
wait('cloudfoot-south', 'FourWindsCross', 'R20 Cloudfoot Road', None, 'up', 2, 5, EARTH, 'the road N under AVIA\'s wall')
wait('deepwood', 'FourWindsCross', 'R34 Deepwood Road', None, 'right', 74, 5, EARTH, 'the tan rocks of the E')
wait('cloudfoot-west', 'MirageShoreEast', 'R20 Cloudfoot Road', None, 'right', 10, 5, EARTH, 'a green wall with cloud pouring down it')
wait('hollow-strait', 'MirageShoreWest', 'R48 Hollow Strait', 'valora', 'up', 34, 3, WATER, 'the one gap in the reef')
neck('valora', 'MirageShoreWest', 'hollow-strait', 'a chain of patrol boats across the gap in the reef', more='strait', width=3)
castle('Illusio', I, ('pink crystals that chime when one passes', 'a terrace of blue flags round a black pool'),
       ('great platforms in the air, and plates in three colours', 'three great platforms and five small ones, nothing under them'),
       'two seats side by side, and a bow over both', (32, 32))
own('Illusio', I, 'Lodge', 'house', 15, 10, 'InMist', 'five guests who all dreamt the same dream')
shared('Illusio', I, 'Ponigiri', 'PONIGIRI'), shared('Illusio', I, 'Bank', 'BANK'), shared('Illusio', I, 'GoldMine', 'MINE')
own('Illusio', I, 'DreamReader', 'house', 11, 9, 'InMist', 'a ball of crystal that shows what one had for breakfast')
own('Illusio', I, 'TwinSisters', 'house', 13, 9, 'InMist', 'one room, two of everything', da='twins-door')
own('Illusio', I, 'HeartReader', 'house', 9, 9, 'InMist', 'a room in a tree that is older than the castle')
out('IllusioFloatingRock', I, 'roof', 32, 32, 'DreamRock', 'a tall statue on a slab that no plate shows', places=['Illusio Floating Rock'], shape='seven slabs in a ring, an eighth in the middle, violet mist')
door('Illusio', 'pink-plate', 'IllusioFloatingRock', 'way-out')
out('IllusioSnowyMountain', I, 'roof', 30, 40, 'SnowSlope', 'crystals that glow under the snow', places=['Illusio Snowy Mountain'], shape='a zigzag of four legs, a frozen stream straight down through all of them')
door('Illusio', 'mountain-stair', 'IllusioSnowyMountain', 'way-out')
out('IllusioSnowyMountain_Summit', I, 'roof', 20, 15, 'SnowSlope', 'a bell with a CHINGLING in it', places=['Illusio Snowy Mountain'], shape='one round top, white on every side')
door('IllusioSnowyMountain', 'summit-stair', 'IllusioSnowyMountain_Summit', 'way-down')
own('ThornwallEast', I, 'DiceHut', 'house', 9, 8, 'InMist', 'two dice on a drum, and who owes whom on the wall', da='dice-door')
out('MirrorBend_Glade', I, 'roof', 15, 10, 'MirrorBend', 'a boy who copies every step the other way round', places=['R16 Mirror Bend'], shape='one pond, one tree, one way out')
door('MirrorBendEast', 'reflected-bridge', 'MirrorBend_Glade', 'way-out')
own('MirageShoreEast', I, 'PaintersHut', 'house', 9, 8, 'InMist', 'forty pictures of a city that is not there', da='painters-door')
out('MirageShore_StackCave', I, 'cave', 15, 15, 'TideCave', 'tide pools with a light in each', places=['R18 Mirage Shore'])
door('MirageShoreWest', 'stack-cave', 'MirageShore_StackCave', 'way-out')
out('StackSound_RedGate', I, 'roof', 10, 10, 'StackSound', 'both shores at once, through one red gate', places=['R47 Stack Sound'], shape='the flat top of one rock')
door('StackSoundWest', 'gate-steps', 'StackSound_RedGate', 'way-down')
own('FourWindsCross', I, 'Inn', 'house', 15, 10, 'InMist', 'four clocks over the desk, all of them wrong', da='inn-door')
out('FourWindsCross_DiningHall', I, 'hall', 17, 12, 'InMist', 'one long table with a guest from every side of the sky', places=['R19 Four Winds Cross'])
door('FourWindsCross_Inn', 'hall-door', 'FourWindsCross_DiningHall')

link('cart', 'Terrera', 'cart', 'Chrysalia', 'cart', 'terrera', 'SHINGEN\'s cart stands in the caravan yard and goes there and back')
later('Terrera', 'Ancient Cave', 'tower', 'the lowest step of the open pit gives way')
later('IllusioFloatingRock', 'Mystery Rock', 'tower', 'a plate at the edge lights up')
later('TerreraFarm', 'R49 Rainbow Shoals', 'cragspur', 'the dry canal under the wall, open from the sea side')
seam('BannerRoadEast', 'TerreraFarm', 'palms on a dune')
seam('CaravanRoadWest', 'PugilisPark', 'red rock, steep on both sides')
seam('CocoonPass', 'ThornwallEast', 'the mountain wall')
seam('Illusio', 'MirageShoreEast', 'the rock the castle hangs on')
seam('MirageShoreWest', 'MirrorBendEast', 'teal cones')
seam('MirageShoreWest', 'MirrorBendWest', 'teal cones')
seam('PugilisFarm', 'TerreraPark', 'pines, then a dune')
seam('StrandRoadWest', 'TerreraFarm', 'the town wall, and palms')
seam('TerreraFarm', 'TerreraPark', 'a long dune')

ONE_WAY = []
batch('H1', 'TERRERA', 'Terrera', 'TerreraCastle_Court', 'TerreraCastle_Field', 'TerreraPark', 'TerreraFarm')
batch('H2', 'the pass and the road of banners', 'CaravanRoadWest', 'BannerRoadEast')
batch('H3', 'the street of pillars', 'CaravanRoadEast', 'CaravanRoad_SunkenHall')
batch('H4', 'the great sand, W', 'GreatSandWest', 'GreatSand_Tower4F', 'GreatSand_Tower3F', 'GreatSand_Tower2F', 'GreatSand_Tower1F')
batch('H5', 'the great sand, E', 'GreatSandEast')
batch('H6', 'the strand', 'StrandRoadWest', 'StrandRoadEast')
batch('H7', 'the rooms of TERRERA', 'TerreraCastle_Hall', 'TerreraCastle_Lord', 'Terrera_Lodge', 'Terrera_CarpetWeaver', 'Terrera_Potter', 'Terrera_WaterKeeper', 'Terrera_JunkDealer')
batch('H8', 'three rooms in the sand', 'BannerRoadEast_CooksHut', 'TerreraFarm_DateHouse', 'StrandRoadEast_SingersTent')
batch('H9', 'the shops of the middle', 'Terrera_Shop', 'Terrera_Ponigiri', 'Terrera_Bank', 'Terrera_GoldMine', 'Illusio_Ponigiri', 'Illusio_Bank', 'Illusio_GoldMine')
batch('I1', 'ILLUSIO', 'Illusio', 'IllusioCastle_Court', 'IllusioCastle_Field', 'IllusioFloatingRock', 'IllusioSnowyMountain', 'IllusioSnowyMountain_Summit')
batch('I2', 'to the mirrors', 'ThornwallEast', 'MirrorBendWest', 'MirrorBend_Glade')
batch('I3', 'mirrors and dreams', 'MirrorBendEast', 'DreamersRoad')
batch('I4', 'the mirage', 'MirageShoreWest', 'MirageShoreEast', 'MirageShore_StackCave')
batch('I5', 'the sound, W', 'StackSoundWest', 'StackSound_RedGate')
batch('I6', 'the sound, E', 'StackSoundEast')
batch('I7', 'the cross', 'FourWindsCross')
batch('I8', 'the rooms of ILLUSIO', 'IllusioCastle_Hall', 'IllusioCastle_Lord', 'Illusio_Lodge', 'Illusio_DreamReader', 'Illusio_TwinSisters', 'Illusio_HeartReader')
batch('I9', 'rooms by the road', 'ThornwallEast_DiceHut', 'MirageShoreEast_PaintersHut', 'FourWindsCross_Inn', 'FourWindsCross_DiningHall')

# ------------------------------------------------------------ what each must hold

OVER = {}
QUIET = {'Terrera': 'a castle town', 'Illusio': 'a castle town', 'Terrera_GoldMine': 'people work here', 'Illusio_GoldMine': 'people work here', 'StackSound_RedGate': 'a lookout', 'MirrorBend_Glade': 'a hidden spot',
         **{k + 'Castle_Court': 'inside a castle' for k in ('Terrera', 'Illusio')}, **{k + 'Castle_Field': 'a castle\'s battlefield' for k in ('Terrera', 'Illusio')}}
HOLDS = {
    'Terrera': ['the castle square in the NE', 'the pipe on legs from W to E on row 14', 'three blocks by three of flat white houses: lodge, shop, rice-ball shop, bank, weaver, potter, water-keeper, junk dealer', 'the stepped pit with the gold mine in the SE, the sundial', 'SOFT SAND, RED SHARD, RARE CANDY; hidden NUGGET'],
    'BannerRoadEast': ['twenty banners in rows', 'the dinner stone and the cook\'s hut', 'SOFT SAND, HYPER POTION; hidden NUGGET', 'wild: grass in the W, sand in the E'],
    'TerreraPark': ['the beam that comes out of the dunes twice, a stone slide, blocks', 'SMOOTH ROCK; hidden HEART SCALE, BLACKGLASSES', 'wild: sand'], 'TerreraFarm': ['the oasis, channels, melon fields, date palms, the date house', 'two SITRUS BERRY, MAX ETHER; hidden STARDUST, HARD STONE', 'wild: grass by the water'],
    'CaravanRoadWest': ['the rock pass, ruts, the well', 'MAX REVIVE; hidden STARDUST', 'wild: sand'], 'CaravanRoadEast': ['two rows of pillars, three funnels, the yard with three wells', 'RARE ANTIQUE, SMOOTH ROCK; hidden STARDUST x2', 'wild: sand'],
    'GreatSandWest': ['clay jars along the way, two dunes', 'the buried tower', 'NUGGET; hidden STARDUST', 'wild: sand'], 'GreatSandEast': ['clay jars, two dunes, bones, a stair of rock', 'SOFT SAND, MAX POTION; hidden STARDUST, HARD STONE', 'wild: sand'],
    'StrandRoadWest': ['palms, the beach, rock stacks', 'HEAT ROCK; hidden PEARL', 'wild: grass behind the dune, water'], 'StrandRoadEast': ['the oasis with three tents, the fork', 'FULL RESTORE; hidden PEARL', 'wild: sand, water'],
    'TerreraCastle_Hall': ['guards, the lion, the door to the court'], 'TerreraCastle_Lord': ['the dais, the iron fan'], 'TerreraCastle_Court': ['hedges, four squares'], 'TerreraCastle_Field': ['three towers with banners, two oases'],
    'Terrera_Lodge': ['counter, pool, PC'], 'Terrera_Shop': ['counter'], 'Terrera_Ponigiri': ['counter'], 'Terrera_Bank': ['counter'], 'Terrera_GoldMine': ['rails, three walls'], 'Terrera_CarpetWeaver': ['carpets, a loom'], 'Terrera_Potter': ['wheel, kiln, pots'],
    'Terrera_WaterKeeper': ['the pipe, the tap'], 'Terrera_JunkDealer': ['a heap, a counter'], 'BannerRoadEast_CooksHut': ['the pot'], 'TerreraFarm_DateHouse': ['dates on strings'], 'StrandRoadEast_SingersTent': ['carpets, a lute, a jar'],
    'CaravanRoad_SunkenHall': ['wall pictures, pillars', 'RED SHARD', 'wild: the floor'], 'GreatSand_Tower4F': ['the window, a stair'], 'GreatSand_Tower3F': ['helmets'], 'GreatSand_Tower2F': ['a laid table'], 'GreatSand_Tower1F': ['the map on the floor, DRAGON SCALE'],
    'Illusio': ['the castle on crystals in the NE', 'the lake, the great tree, the pink plate', 'lower hamlet: lodge, rice-ball shop, bank; upper hamlet: dream reader, twin sisters, the gold mine', 'the stair to the mountain', 'MOON STONE; hidden TWISTEDSPOON, DAWN STONE'],
    'ThornwallEast': ['bramble walls, the palisade in the W, the dice hut', 'ULTRA BALL x2, FULL HEAL; hidden METAL COAT', 'wild: grass'], 'MirrorBendWest': ['the landing, still ponds, teal cones', 'SUPER REPEL; hidden STAR PIECE', 'wild: grass'],
    'MirrorBendEast': ['the round pond with the bridge that is only in the water', 'TWISTEDSPOON', 'wild: grass'], 'DreamersRoad': ['the lake, two footbridges, three glades alike, sleeping stones', 'MENTAL HERB, ULTRA BALL; hidden MOON STONE', 'wild: grass'],
    'MirageShoreWest': ['beach way and dune way, the sandbar, the stack with a cave', 'BIG PEARL, ETHER; hidden SHELL BELL', 'wild: grass, water'], 'MirageShoreEast': ['the easel, the painter\'s hut, the rise', 'WAVE INCENSE', 'wild: grass, water'],
    'FourWindsCross': ['the round place, the signpost, four wind towers', 'the inn', 'FULL HEAL, RARE CANDY; hidden EVERSTONE', 'wild: grass in four quarters'], 'StackSoundWest': ['seven stacks, a bar, the steps to the red gate', 'DIVE BALL; hidden BIG PEARL', 'wild: water'],
    'StackSoundEast': ['seven stacks in a row, two bars', 'PEARL, DIVE BALL x2', 'wild: water, sand'], 'StackSound_RedGate': ['the gate, WINGED BOOTS'], 'MirrorBend_Glade': ['the pond, DAWN STONE'],
    'IllusioCastle_Hall': ['guards, crystals, the door to the court'], 'IllusioCastle_Lord': ['two seats, the bow'], 'IllusioCastle_Court': ['the pool, crystals'], 'IllusioCastle_Field': ['platforms, plates'],
    'Illusio_Lodge': ['counter, beds, PC'], 'Illusio_Ponigiri': ['counter'], 'Illusio_Bank': ['counter'], 'Illusio_GoldMine': ['rails, three walls'], 'Illusio_DreamReader': ['the crystal ball'], 'Illusio_TwinSisters': ['two of everything'], 'Illusio_HeartReader': ['roots, a low table'],
    'IllusioFloatingRock': ['seven slabs round an eighth', 'ODD INCENSE, KING\'S ROCK', 'wild: the slabs'], 'IllusioSnowyMountain': ['four legs, the frozen stream, crystals', 'ICY ROCK, NEVERMELTICE', 'wild: snow'], 'IllusioSnowyMountain_Summit': ['the bell in its shrine; hidden STAR PIECE', 'wild: snow'],
    'ThornwallEast_DiceHut': ['a drum, two mats'], 'MirageShoreEast_PaintersHut': ['pictures, an easel'], 'MirageShore_StackCave': ['tide pools, METAL COAT', 'wild: the floor'], 'FourWindsCross_Inn': ['desk, four clocks, beds, PC'], 'FourWindsCross_DiningHall': ['one long table'],
}
SPOTS = {'Terrera': ['lodge'], 'TerreraCastle_Lord': ['lord'], 'Illusio': ['lodge'], 'IllusioCastle_Lord': ['lord']}
ONLY = {}
LEFT_OUT = {}
OWNER = {}
