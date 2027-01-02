"""The atlas of RANSEI, second part: the WEST. VIOLIGHT, CHRYSALIA, PUGILIS and the roads between them (R09 to R15 as far as the palisade, R23 as far as SHINGEN's gate).

What the plan does not name and this part adds: the three rooms of the power plant, the cable car's house, the candle maker, the night school, the hollow behind CHRYSALIA's fall as
a cave, the drum house and the bath of the wrestlers."""
from atlas_kit import *

V, C, P = 'VIOLIGHT', 'CHRYSALIA', 'PUGILIS'
LANDS = [V, C, P]
WEST15, EAST15 = 'R15 Thornwall Road (west of the palisade)', 'R15 Thornwall Road (east of the palisade)'
WEST23, EAST23 = 'R23 Banner Road (west of SHINGEN\'s gate)', 'R23 Banner Road (east of SHINGEN\'s gate)'

# ------------------------------------------------------------ VIOLIGHT

out('Violight', V, 'village', 40, 40, 'Violight', 'globes as big as houses that dim and flare over a street that never sees the sun', at=sp('Violight'), places=['Violight'],
    shape='a main street from S to N with a crossing in its middle, the keep in the SW, a glowing shore along the whole W side')
out('PylonGap', V, 'field', 90, 40, 'PylonGap', 'three iron pylons, and an EMOLGA\'s nest in the middle one', at=sp('R10'), places=['R10 Pylon Gap'],
    shape='a cut in brown rock that winds round the feet of three pylons, night at its W end and dawn at its E')
out('LanternGrade', V, 'field', 20, 96, 'LanternGrade', 'a hundred lanterns, and a girl who counts them', at=sp('R13'), places=['R13 Lantern Grade'],
    shape='four hairpins up a slope, a ledge to jump between each two')
take('violight-south', 'Violight')
meet('Violight', 'up', 'LanternGrade', 13, 3, EARTH)
meet('Violight', 'right', 'PylonGap', 8, 3, EARTH)
neck('violight', 'Violight', 'LanternGrade', 'a fence with current in it across the foot of the grade', width=3)
neck('pugilis', 'Violight', 'PylonGap', 'a pylon fallen across the cut, until YOSHIHIRO\'s wrestlers lift it', more='pylon', width=3)
castle('Violight', V, ('two rows of lamps that light up one after the other as one walks', 'a yard of dark flags, a long way between lamps to a keep of brass'),
       ('a great pillar that throws lightning where it likes', 'four quarters of coloured floor round one pillar, a button at each corner of the middle'),
       'a sword over the seat, and sparks that walk along its edge', (30, 30))
own('Violight', V, 'Lodge', 'house', 15, 10, 'InWest', 'a sign of blue light in the window that says GOOD MORNING at every hour')
shared('Violight', V, 'Shop', 'SHOP'), shared('Violight', V, 'Ponigiri', 'PONIGIRI'), shared('Violight', V, 'Bank', 'BANK')
own('Violight', V, 'PowerPlant', 'hall', 20, 14, 'InPlant', 'three coils twice as high as a man that turn and hum')
own('Violight', V, 'Arcade', 'house', 13, 10, 'InWest', 'a PIKACHU that will not give up its machine')
own('Violight', V, 'LampKeepersFlat', 'house', 9, 9, 'InWest', 'seven switches on one board, each rubbed bright by one thumb')
own('Violight', V, 'NightSchool', 'house', 11, 9, 'InWest', 'a painted sun on the wall, for those who have never seen it')
out('Violight_CoilHall', V, 'hall', 20, 16, 'InPlant', 'a floor of grating with lightning under it', places=['Violight'])
door('Violight_PowerPlant', 'coil-door', 'Violight_CoilHall')
out('Violight_BreakerRoom', V, 'hall', 12, 10, 'InPlant', 'one lever as tall as a child, and a red lamp', places=['Violight'])
door('Violight_CoilHall', 'breaker-door', 'Violight_BreakerRoom')
out('ViolightSkyGarden', V, 'roof', 30, 30, 'SkyGarden', 'lamps that light the turf from below', places=['Violight Sky Garden'], shape='blocks of turf in a chequer, way of light from one to the next, falls off two edges')
door('Violight', 'glass-lift', 'ViolightSkyGarden', 'way-out')
own('Violight', V, 'CableHouse', 'house', 9, 8, 'InWest', 'a wheel in the ceiling that is wider than the room', da='cable-door')
out('ViolightFloatingRock', V, 'roof', 30, 30, 'SkyRock', 'a crystal that flashes, and all ways change', places=['Violight Floating Rock'], shape='six slabs in a ring round a seventh with the crystal')
door('Violight', 'cable-car', 'ViolightFloatingRock', 'way-out')
neck('violight', 'Violight', 'cable-car', 'the cable car, which runs for nobody without the crest', more='cable', width=1)
own('LanternGrade', V, 'CandleMaker', 'house', 9, 8, 'InWest', 'candles in every colour hung up by their wicks', da='candle-door')

# ------------------------------------------------------------ CHRYSALIA

out('Chrysalia', C, 'village', 40, 40, 'Chrysalia', 'nine stone lanterns in raked white gravel', at=sp('Chrysalia'), places=['Chrysalia'],
    shape='a path of stepping stones from the S gate to a pond with a red bridge, the keep N on the headland, gravel in the W and lanes in the E')
out('MulberryRoad', C, 'field', 101, 40, 'MulberryRoad', 'purple silk on lines, as high as two men, for half a mile', at=sp('R14'), places=['R14 Mulberry Road'],
    shape='orchards in rows with the curtains of silk set across the way, a spur N to the castle')
out('ThornwallWest', C, 'field', 74, 30, 'Thornwall', 'a palisade half red and half white, and dice rolling through a hole in it', at=sp('R15'), places=[WEST15],
    shape='a way woven between walls of bramble, two dead ends, an opening S in the mountain wall')
out('CocoonPass', C, 'field', 37, 90, 'CocoonPass', 'a cocoon as big as a man, and a page on guard before it', at=sp('R12'), places=['R12 Cocoon Pass'],
    shape='a deep green notch with three curtains of web across it, a way round each between the rocks')
out('ChrysaliaRavine', C, 'field', 40, 40, 'ChrysaliaRavine', 'cocoons that sway although there is no wind', at=sp('Chrysalia Ravine'), places=['Chrysalia Ravine'],
    shape='a wooded cleft with a stream that bends three times, a fall in the W, a high ledge in the N')
meet('LanternGrade', 'up', 'MulberryRoad', 10, 5, EARTH)
meet('MulberryRoad', 'up', 'Chrysalia', 59, 3, EARTH)
meet('MulberryRoad', 'right', 'ThornwallWest', 17, 3, EARTH)
meet('ThornwallWest', 'down', 'CocoonPass', 50, 5, EARTH)
meet('Chrysalia', 'left', 'ChrysaliaRavine', 19, 3, EARTH)
neck('chrysalia', 'MulberryRoad', 'ThornwallWest', 'YOSHIMOTO\'s giant ball, stuck fast between the ridge and the sea wall', width=3)
wait('chrysalia-stage', 'Chrysalia', 'R47 Stack Sound', 'illusio', 'right', 12, 3, WATER, 'the boat stage on the E shore')
neck('illusio', 'Chrysalia', 'chrysalia-stage', 'a chain, and KENSHIN\'s boats on patrol behind it', more='stage', width=3)
wait('palisade', 'ThornwallWest', EAST15, 'illusio', 'right', 14, 3, EARTH, 'the gate in the palisade')
neck('illusio', 'ThornwallWest', 'palisade', 'the palisade, half SHINGEN\'s and half KENSHIN\'s', more='palisade', width=3)
castle('Chrysalia', C, ('white gravel raked in rings round three rocks', 'a walk of stepping stones over raked gravel, a pond on one side'),
       ('a ball taller than the lord, and a bamboo pipe that tips', 'three lanes for balls side by side, a paper screen at the end of each'),
       'seven fans, and a ball on a cushion of its own', (26, 30))
own('Chrysalia', C, 'Lodge', 'house', 15, 10, 'InWest', 'butterflies cut in the paper of every wall, and some that are not cut')
shared('Chrysalia', C, 'Shop', 'SHOP'), shared('Chrysalia', C, 'Bank', 'BANK'), shared('Chrysalia', C, 'GoldMine', 'MINE')
own('Chrysalia', C, 'Alchemist', 'house', 11, 9, 'InWest', 'two pots that bubble in turn, one red and one blue')
own('Chrysalia', C, 'SilkHouse', 'house', 13, 10, 'InWest', 'a loom with a SWADLOON asleep on the cloth')
own('Chrysalia', C, 'TeaHouse', 'house', 11, 9, 'InWest', 'one cup, one flower, and a monk who waits for an answer')
own('MulberryRoad', C, 'DryersHouse', 'house', 15, 9, 'InWest', 'women who sing at the vats, each a different line', da='dryers-door')
out('ChrysaliaRavine_Hollow', C, 'cave', 20, 16, 'GlowCave', 'mushrooms that light the rock green and blue', places=['Chrysalia Ravine'])
door('ChrysaliaRavine', 'hollow', 'ChrysaliaRavine_Hollow', 'way-out')
out('ChrysaliaSkyGarden', C, 'roof', 30, 30, 'SkyGarden', 'a LARVESTA asleep in the one patch of sun', places=['Chrysalia Sky Garden'], shape='seven blocks of turf set like a honeycomb, flowers on each')
door('Chrysalia', 'beanstalk', 'ChrysaliaSkyGarden', 'way-out')
neck('chrysalia', 'Chrysalia', 'beanstalk', 'the beanstalk, whose gardener lets up nobody without the crest', more='stalk', width=1)

# ------------------------------------------------------------ PUGILIS

out('Pugilis', P, 'village', 40, 40, 'Pugilis', 'a gold and white ring in a pool of blue water, and stands all round it', at=sp('Pugilis'), places=['Pugilis'],
    shape='an oval of stands in the middle with one street round it, a causeway from the S')
out('WrestlersMeadow', P, 'field', 90, 40, 'WrestlersMeadow', 'seven rings worn in the grass', at=sp('R11'), places=['R11 Wrestlers\' Meadow'],
    shape='green downs with a fork in the middle, a brook, rises to go round')
out('AshBridge', P, 'field', 30, 90, 'AshBridge', 'a poet who lives in the middle pier and sells bad verses', at=sp('R09'), places=['R09 Ash Bridge'],
    shape='one long bridge of black stone from cliff to cliff, a ledge far under it')
out('BannerRoadWest', P, 'field', 57, 40, 'BannerRoad', 'twenty banners in rows, every one of them SHINGEN\'s', at=sp('R23'), places=[WEST23],
    shape='a slalom between rows of banners to a red gate')
out('PugilisPark', P, 'field', 40, 40, 'PugilisPark', 'a red beam across the whole lawn, and a slide at its end', at=sp('Pugilis Park'), places=['Pugilis Park'],
    shape='a flat lawn cut in two by the beam, logs of three heights to climb it, a sandpit')
out('PugilisFarm', P, 'field', 40, 40, 'PugilisFarm', 'haystacks with the print of a fist in each', at=sp('Pugilis Farm'), places=['Pugilis Farm'],
    shape='a field ploughed in rings, a barn beside it, haystacks round both')
take('ash-bridge', 'AshBridge')
take('pugilis-south', 'Pugilis')
meet('PylonGap', 'right', 'WrestlersMeadow', 17, 5, EARTH)
meet('WrestlersMeadow', 'right', 'Pugilis', 19, 3, EARTH)
meet('WrestlersMeadow', 'up', 'CocoonPass', 37, 5, EARTH)
meet('WrestlersMeadow', 'down', 'AshBridge', 80, 5, EARTH)
meet('Pugilis', 'up', 'PugilisPark', 7, 3, EARTH)
meet('Pugilis', 'right', 'BannerRoadWest', 8, 3, EARTH)
meet('BannerRoadWest', 'down', 'PugilisFarm', 24, 5, EARTH)
wait('shingens-gate', 'BannerRoadWest', EAST23, 'pugilis', 'right', 18, 3, EARTH, 'SHINGEN\'s red gate')
neck('pugilis', 'BannerRoadWest', 'shingens-gate', 'SHINGEN\'s red gate, with his men on it', more='gate', width=3)
castle('Pugilis', P, ('a row of dented bells under the stands', 'a yard with eight corners between two banks of seats'),
       ('a raised ring in the water with a blue bell at either end', 'an eight sided ring in a pool, four banners, a bridge to it from the S'),
       'a dent in the floor where the lord sits down', (24, 24))
own('Pugilis', P, 'Lodge', 'house', 15, 10, 'InWest', 'the smell of liniment, and eight sleepers who all snore in time')
shared('Pugilis', P, 'Shop', 'SHOP'), shared('Pugilis', P, 'GoldMine', 'MINE'), shared('Pugilis', P, 'Bank', 'BANK')
own('Pugilis', P, 'Arena', 'hall', 17, 14, 'InWest', 'a rope round a square of sand, and sixty hooks for sixty belts')
own('Pugilis', P, 'OldMansHouse', 'house', 11, 9, 'InWest', 'a hundred paper slips, each with one move on it')
own('Pugilis', P, 'DrumHouse', 'house', 9, 9, 'InWest', 'a drum one could sleep in')
own('Pugilis', P, 'Bath', 'house', 11, 9, 'InWest', 'a tub for twelve wrestlers, and a list of who has to scrub it')
own('PugilisFarm', P, 'SleepingHall', 'house', 13, 9, 'InWest', 'four cots, and a TIMBURR who uses its log for a pillow', da='barn-door')
own('AshBridge', P, 'PoetsNiche', 'house', 8, 8, 'InWest', 'verses from the floor to the ceiling, all about ash', da='niche-door')

later('ViolightFloatingRock', 'Expanse of Ideals', 'tower', 'the last slab opens')

later('Chrysalia', 'Terrera', 'terrera', 'SHINGEN\'s cart stands at the gate and goes there and back')
seam('AshBridge', 'ChampionsMile', 'cliffs, and deep water under the bridge')
seam('ChrysaliaRavine', 'MulberryRoad', 'the ridge, trees on top')
seam('PugilisFarm', 'ChampionsMile', 'a wood down to the reeds')

ONE_WAY = []
batch('E1', 'VIOLIGHT', 'Violight', 'ViolightCastle_Court', 'ViolightCastle_Field')
batch('E2', 'the roads of VIOLIGHT', 'PylonGap', 'LanternGrade')
batch('E5', 'over VIOLIGHT', 'ViolightSkyGarden', 'ViolightFloatingRock')
batch('E3', 'the rooms of VIOLIGHT', 'ViolightCastle_Hall', 'ViolightCastle_Lord', 'Violight_Lodge', 'Violight_Arcade', 'Violight_LampKeepersFlat', 'Violight_NightSchool', 'Violight_CableHouse')
batch('E4', 'the power plant', 'Violight_PowerPlant', 'Violight_CoilHall', 'Violight_BreakerRoom', 'LanternGrade_CandleMaker')
batch('F1', 'CHRYSALIA', 'Chrysalia', 'ChrysaliaCastle_Court', 'ChrysaliaCastle_Field', 'ChrysaliaSkyGarden')
batch('F2', 'the silk coast', 'MulberryRoad', 'ThornwallWest')
batch('F5', 'the pass', 'CocoonPass')
batch('F3', 'the ravine of CHRYSALIA', 'ChrysaliaRavine', 'ChrysaliaRavine_Hollow')
batch('F4', 'the rooms of CHRYSALIA', 'ChrysaliaCastle_Hall', 'ChrysaliaCastle_Lord', 'Chrysalia_Lodge', 'Chrysalia_Alchemist', 'Chrysalia_SilkHouse', 'Chrysalia_TeaHouse', 'MulberryRoad_DryersHouse')
batch('G1', 'PUGILIS', 'Pugilis', 'PugilisCastle_Court', 'PugilisCastle_Field')
batch('G2', 'the downs', 'WrestlersMeadow', 'AshBridge')
batch('G3', 'park, farm and banners', 'PugilisPark', 'PugilisFarm', 'BannerRoadWest')
batch('G4', 'the rooms of PUGILIS', 'PugilisCastle_Hall', 'PugilisCastle_Lord', 'Pugilis_Lodge', 'Pugilis_Arena', 'Pugilis_OldMansHouse', 'Pugilis_DrumHouse', 'Pugilis_Bath')
batch('G5', 'two small rooms', 'PugilisFarm_SleepingHall', 'AshBridge_PoetsNiche')
batch('G6', 'the shops of the west', 'Violight_Shop', 'Violight_Ponigiri', 'Violight_Bank', 'Chrysalia_Shop', 'Chrysalia_Bank', 'Chrysalia_GoldMine')
batch('G7', 'the shops of PUGILIS', 'Pugilis_Shop', 'Pugilis_GoldMine', 'Pugilis_Bank')

# ------------------------------------------------------------ what each must hold

OVER = {}
QUIET = {'Violight': 'a castle town', 'Chrysalia': 'a castle town', 'Pugilis': 'a castle town', 'Chrysalia_GoldMine': 'people work here', 'Pugilis_GoldMine': 'people work here',
         **{k + 'Castle_Court': 'inside a castle' for k in ('Violight', 'Chrysalia', 'Pugilis')}, **{k + 'Castle_Field': 'a castle\'s battlefield' for k in ('Violight', 'Chrysalia', 'Pugilis')}}
HOLDS = {
    'Violight': ['the keep in the SW with its globes, the square of coloured lamps before it', 'the main street from S to N, the crossing, yellow studs', 'the glowing shore along the W with crystals, its water ending at a cliff in the N and in the S',
                 'seven lamp towers, one at each bend', 'lodge, shop, rice-ball shop, power plant with its yard and the glass lift, bank, arcade, lamp keeper, night school, cable house', 'MAGNET by the pylon in the NE; hidden YELLOW SHARD, STAR PIECE'],
    'PylonGap': ['three pylons to go round, steps up and down', 'the nest', 'IRON, SUPER REPEL; hidden YELLOW SHARD', 'wild: grass between the pylons'], 'LanternGrade': ['four hairpins, ledges between', 'lanterns along the way, the candle maker', 'an item on each of two ledges', 'wild: grass on the slopes'],
    'ViolightCastle_Hall': ['guards, lamps, the door to the court'], 'ViolightCastle_Lord': ['the dais, the sword'], 'ViolightCastle_Court': ['two rows of lamps, dark flags'], 'ViolightCastle_Field': ['four coloured quarters, the pillar, four buttons'],
    'Violight_Lodge': ['counter, sign, PC'], 'Violight_Shop': ['counter'], 'Violight_Ponigiri': ['counter'], 'Violight_Bank': ['counter'], 'Violight_PowerPlant': ['three coils, a rail, a clerk'], 'Violight_CoilHall': ['the grating, pillars, a way round'],
    'Violight_BreakerRoom': ['the lever, the lamp'], 'Violight_Arcade': ['three machines, a counter'], 'Violight_LampKeepersFlat': ['the board of switches, a bed'], 'Violight_NightSchool': ['the painted sun, desks'], 'Violight_CableHouse': ['the wheel, the car'],
    'ViolightSkyGarden': ['blocks of turf, lamps', 'GENERATOR; hidden YELLOW SHARD', 'wild: turf'], 'ViolightFloatingRock': ['six slabs round the crystal', 'HYPER POTION; hidden LIGHT BALL', 'wild: the slabs'], 'LanternGrade_CandleMaker': ['candles, a vat'],
    'Chrysalia': ['the keep on the headland in the N', 'the pond with the red bridge, the path of stepping stones from the S gate', 'the gravel garden in the W with nine lanterns and a mulberry tree', 'lodge, shop, alchemist\'s tent, gold mine, bank, silk house, tea house in the lanes',
                  'the boat stage in the E, the beanstalk behind the keep', 'hidden HONEY, NUGGET'],
    'MulberryRoad': ['mulberries in rows, curtains of silk across the way', 'the spur to the castle, the dryers\' long house', 'the giant ball at the E end', 'two berries; hidden SILK SCARF', 'wild: grass between the rows'],
    'ThornwallWest': ['walls of bramble, two dead ends with items', 'the opening S to the pass', 'the palisade at the E end', 'wild: grass in the bends'], 'CocoonPass': ['three curtains of web, a way round each', 'the great cocoon', 'SILVERPOWDER; hidden NET BALL x2', 'wild: fern'],
    'ChrysaliaRavine': ['the stream with three fords, the fall in the W', 'webs, hanging cocoons, METAL COAT on the ledge in the N', 'wild: fern on both banks, water'], 'ChrysaliaRavine_Hollow': ['glowing mushrooms, TINYMUSHROOM x3; hidden BIG MUSHROOM', 'wild: the floor'],
    'ChrysaliaSkyGarden': ['seven blocks with flowers, the nest in the middle', 'BRIGHTPOWDER; hidden HONEY x2', 'wild: turf'], 'ChrysaliaCastle_Hall': ['guards, purple cloth, the door to the court'], 'ChrysaliaCastle_Lord': ['the dais, fans, the ball'],
    'ChrysaliaCastle_Court': ['raked gravel, rocks, a pond'], 'ChrysaliaCastle_Field': ['three lanes, screens, a pipe'], 'Chrysalia_Lodge': ['counter, paper walls, PC'], 'Chrysalia_Shop': ['counter'], 'Chrysalia_Bank': ['counter'], 'Chrysalia_GoldMine': ['rails, three walls'],
    'Chrysalia_Alchemist': ['two pots, shelves'], 'Chrysalia_SilkHouse': ['a loom, baskets'], 'Chrysalia_TeaHouse': ['a kettle, mats'], 'MulberryRoad_DryersHouse': ['vats, silk on lines'],
    'Pugilis': ['the stands in an oval round the pool with the ring', 'the street round it with lodge, shop, arena, gold mine, bank, old man, drum house, bath', 'the causeway from the S with the stone champions, one plinth empty', 'BLACK BELT in the stands; hidden PROTEIN'],
    'WrestlersMeadow': ['the fork in the middle, ways to all four sides', 'seven worn rings', 'the refreshment tent (40-46, 16-20)', 'the brook, low rises', 'PROTEIN, two berries; hidden BLACK BELT', 'wild: grass on the downs'],
    'AshBridge': ['the bridge of black stone, 30 tiles', 'the niche in the middle pier', 'the ledge below with RED SHARD; hidden CHARCOAL', 'wild: grass on the ledge'], 'BannerRoadWest': ['rows of banners, low red cliffs', 'SHINGEN\'s gate', 'the gate of the farm in the S', 'wild: grass between the rows'],
    'PugilisPark': ['the beam with its logs, a sandpit, a slide, balls', 'SOFT SAND; hidden MACHO BRACE', 'wild: grass on both sides'], 'PugilisFarm': ['haystacks, log piles, the field in rings, the barn', 'LEPPA trees x2, CARBOS; hidden POWER WRISTBAND', 'wild: grass round the field'],
    'PugilisCastle_Hall': ['guards, bells, the door to the court'], 'PugilisCastle_Lord': ['the dais, the dent'], 'PugilisCastle_Court': ['seats on both sides, bells'], 'PugilisCastle_Field': ['the ring in the pool, two bells, four banners'],
    'Pugilis_Lodge': ['counter, beds, PC'], 'Pugilis_Shop': ['counter'], 'Pugilis_GoldMine': ['rails, three walls'], 'Pugilis_Bank': ['counter'], 'Pugilis_Arena': ['the roped square, belts on hooks'], 'Pugilis_OldMansHouse': ['slips of paper, a low table'],
    'Pugilis_DrumHouse': ['the great drum'], 'Pugilis_Bath': ['the tub, a stove'], 'PugilisFarm_SleepingHall': ['four cots'], 'AshBridge_PoetsNiche': ['verses, a desk'],
}
SPOTS = {'Violight': ['lodge'], 'ViolightCastle_Lord': ['lord'], 'Chrysalia': ['lodge'], 'ChrysaliaCastle_Lord': ['lord'], 'Pugilis': ['lodge'], 'PugilisCastle_Lord': ['lord'], 'Violight_BreakerRoom': ['lever'], 'ViolightFloatingRock': ['crystal']}
ONLY = {}
LEFT_OUT = {}
OWNER = {}
