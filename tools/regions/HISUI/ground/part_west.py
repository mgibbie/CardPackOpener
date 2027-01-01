"""The atlas of HISUI, first part: JUBILIFE VILLAGE with PRELUDE BEACH, the OBSIDIAN FIELDLANDS, the CRIMSON MIRELANDS.

One grid for all: the village lies W of x 36, the FIELDLANDS between 0 and 202, the MIRELANDS E of 182. mire() and mjoin() take the MIRELANDS'
own numbers, whose zero is 37 above the grid's and 182 to its right."""
from atlas_kit import *

V, F, M = 'JUBILIFE VILLAGE', 'OBSIDIAN FIELDLANDS', 'CRIMSON MIRELANDS'
MX, MY = 182, -37


def mire(x, y):
    return x + MX, y + MY


def mjoin(a, side, b, lo, width, road):
    grid(a, side, b, lo + (MX if side in ('up', 'down') else MY), width, road)


# ------------------------------------------------------------ shared rooms

common('HOME', 11, 9, 'house', 'Rooms', 'one room round a sunken hearth')
common('CORPS_QUARTERS', 13, 9, 'house', 'Rooms', 'four futons in a row and one long table')
common('CAMP_TENT', 9, 8, 'tent', 'Tents', 'two cots and a lamp under white cloth')
common('CLAN_TENT', 11, 10, 'tent', 'Tents', 'a hearth in the round, and two portraits that look at each other over it')

# ------------------------------------------------------------ JUBILIFE VILLAGE

out('JubilifeVillage', V, 'village', 73, 60, 'Village', 'a red brick hall with two stone MAGIKARP on its roof, far too big for the village at its feet', at=(-37, -50),
    shape='a walled rectangle; a river crosses it a third of the way down, one long street N of it, one straight avenue S', places=['Jubilife Village', 'Training Grounds'])
out('PracticeField', V, 'field', 30, 30, 'Shore', 'straw targets on poles round a clear pool, and three places where a small POKéMON can hide', at=(-30, 10),
    shape='a hollow like a bean, open N by a gate and W to the sand', places=['Prelude Beach'])
out('PreludeBeach', V, 'field', 45, 40, 'Shore', 'a long grey pier into an empty sea', at=(-75, 12), shape='a half moon of sand open to the SW, one long line of planks across it', places=['Prelude Beach'])
grid('JubilifeVillage', 'down', 'PracticeField', -11, 4, EARTH)          # village x 26 to 29: straight S of the hall and the middle bridge
grid('PracticeField', 'left', 'PreludeBeach', 22, 8, SAND)
link('ship', 'PreludeBeach', 'ship', None, None, None, 'the captain at the land end of the pier, to and from VERMILION HARBOR in KANTO')

out('GalaxyHall_1F', V, 'hall', 34, 20, 'Hall', 'the captain\'s desk straight ahead with an ABRA asleep on it, and the board full of requests to the left')
out('GalaxyHall_2F', V, 'hall', 34, 16, 'Hall', 'three offices with three coloured flags, and an UMBREON who lives in the corridor')
out('GalaxyHall_3F', V, 'hall', 22, 14, 'Hall', 'one long red carpet to KAMADO\'s desk, and a suit of armour that looks at you')
out('GalaxyHall_B1', V, 'hall', 22, 14, 'Hall', 'green shelves to the ceiling: everything the village owns, in jars and boxes')
out('GalaxyHall_Roof', V, 'roof', 34, 12, 'HallRoof', 'eye to eye with a MAGIKARP of stone, and all Hisui behind it', shape='a narrow walk round a ridge of tiles')
door('JubilifeVillage', 'galaxy-hall-door', 'GalaxyHall_1F')
door('GalaxyHall_1F', 'stairs-down', 'GalaxyHall_B1', 'stairs')
door('GalaxyHall_1F', 'stairs-up', 'GalaxyHall_2F', 'stairs-down')
door('GalaxyHall_2F', 'stairs-up', 'GalaxyHall_3F', 'stairs')
door('GalaxyHall_3F', 'balcony-door', 'GalaxyHall_Roof', 'balcony-door')
for r, k, w, h, memo in (
        ('YourQuarters', 'house', 15, 10, 'your own hearth, a chest, and a futon behind half a wall'),
        ('RivalsHouse', 'house', 11, 9, 'a room as small as yours but tidy, with a map full of pins'),
        ('TrainingHall', 'hall', 20, 14, 'a white ring on a floor of polished boards, wooden POKéMON along the wall'),
        ('Craftworks', 'shop', 15, 11, 'a glowing forge and a bench you may use yourself'),
        ('GeneralStore', 'shop', 13, 10, 'all goods in straw baskets, and a scale with a wooden BIDOOF for a weight [ours]'),
        ('Clothier', 'shop', 13, 10, 'robes on poles in a ring, like a crowd standing still'),
        ('Hairdresser', 'shop', 11, 9, 'one chair before one tall mirror'),
        ('PhotoStudio', 'shop', 13, 10, 'a camera on three legs before a painted mountain'),
        ('TradingPost', 'shop', 11, 9, 'a wall of lost satchels, each with a label'),
        ('Farmhouse', 'house', 13, 10, 'radishes hung to dry from every beam')):
    own('JubilifeVillage', V, r, k, w, h, 'Shops' if k == 'shop' else 'Rooms', memo)
for r, memo in (('SurveyQuarters', 'blue sashes on the hooks'), ('SecurityQuarters', 'red sashes, and poles in the corner'), ('AgricultureQuarters', 'orange sashes, and seed trays on the table'),
                ('SupplyQuarters', 'green sashes, and boxes under every futon'), ('ConstructionQuarters', 'grey sashes, and a wooden model of the village [ours]'),
                ('MedicalQuarters', 'white sashes, and herbs in bundles')):
    shared('JubilifeVillage', V, r, 'CORPS_QUARTERS', memo)
shared('JubilifeVillage', V, 'SanquasHouse', 'HOME', 'scratches on the wall where something small comes in at midnight')
shared('JubilifeVillage', V, 'RiversideHouse', 'HOME', 'the river, heard through the back wall')
shared('JubilifeVillage', V, 'IdasHouse', 'HOME', 'paper on every sill, all of it folded [ours]')

# ------------------------------------------------------------ OBSIDIAN FIELDLANDS

out('FieldlandsCamp', F, 'field', 52, 56, 'Fieldlands', 'the first look out over the whole land, from a shelf with two white tents', at=(36, -32),
    shape='a road down between two hills that opens into a broad shelf', places=['Fieldlands west gate', 'Fieldlands Camp'])
out('AspirationHill', F, 'field', 52, 24, 'Fieldlands', 'the long green slope down to a bridge with a guard on it', at=(36, 24), shape='one slope, wide at the top; the arm of the river along its foot, one rope bridge over it in the SE', places=['Aspiration Hill'])
out('FloaroGardens', F, 'field', 36, 38, 'Fieldlands', 'a round hollow of dry flower heads that one day turns into every colour at once', at=(0, 10), shape='a bowl with one gap, and a step up in its N', places=['Floaro Gardens'])
out('HorseshoePlains', F, 'field', 52, 50, 'Fieldlands', 'six ponds in the shape of horseshoes', at=(88, -2), shape='a broad flat meadow between the river in the E and its arm in the S, a hill of two steps in its NE',
    places=['Horseshoe Plains', 'Fieldlands north gate'])
out('GruelingGrove', F, 'field', 42, 40, 'Heartwood', 'a single tree on an island just big enough for it', at=(140, 0), shape='a ring of wood round a pond, a track out E', places=['Grueling Grove', 'Fieldlands east gate'])
out('WornBridge', F, 'field', 42, 22, 'Heights', 'two arches of living rock over the river, grown from one root', at=(140, 40), shape='a gorge N to S with one span across it', places=['Worn Bridge'])
out('ObsidianFalls', F, 'field', 42, 44, 'Heights', 'a wide white fall over black rock', at=(140, 62), shape='a shore path like a hook round the E and S of a lake', places=['Obsidian Falls'])
out('DeertrackPath', F, 'field', 40, 34, 'Fieldlands', 'a cutting lit by torches, and a tent with two carved antlers over its door [ours]', at=(56, 48), shape='three tracks that part and meet between trees', places=['Deertrack Path'])
out('DeertrackHeights', F, 'field', 44, 34, 'Heights', 'a carved spire, seen from half the land', at=(96, 48), shape='a table with a bitten edge, a second smaller table on it', places=['Deertrack Heights', 'Heights Camp'])
out('WindsweptRun', F, 'field', 40, 24, 'Fieldshore', 'tall grass that never stands still', at=(56, 82), shape='a long bank with three beaches bitten into it', places=['Windswept Run'])
out('NaturesPantry', F, 'field', 44, 24, 'Fieldshore', 'orange ground heavy with berries and mushrooms', at=(96, 82), shape='two terraces like stairs, a dead-end pocket in the E', places=["Nature's Pantry"])
out('TidewaterDam', F, 'field', 36, 28, 'Fieldshore', 'a hill of logs across the river, built by BIBAREL, and you walk on it', at=(96, 106), shape='a N bank, and a crooked wall of logs running SE from it', places=['Tidewater Dam'])
out('TheHeartwood', F, 'field', 44, 40, 'Heartwood', 'torches going into the dark, and a mossy rock that hums', at=(132, 106), shape='winding clearings strung on one stream, a spit in the S', places=['The Heartwood'])
out('GrandtreeArena', F, 'field', 26, 26, 'Heartwood', 'the biggest tree of the land, hung with paper charms', at=(176, 112), shape='a round pit between roots', places=['Grandtree Arena'])
out('SandgemFlats', F, 'field', 56, 46, 'Flats', 'big smooth stones far out on an empty flat', at=(0, 92), shape='sand fingers between pools, a hill in the NW', places=['Sandgem Flats'])
out('RamanasIsland', F, 'field', 40, 38, 'Fieldshore', 'a ring of hills with a secret wood inside', at=(56, 106), shape='an island like a ring with one way through', places=['Ramanas Island'])
out('LakeVerity', F, 'field', 56, 44, 'Lake', 'a silent round lake with one bare rock in the middle', at=(0, 48), shape='a ring path round water, one gap in the S', places=['Lake Verity'])

grid('JubilifeVillage', 'right', 'FieldlandsCamp', -31, 3, EARTH)
grid('FieldlandsCamp', 'down', 'AspirationHill', 46, 26, GRASS)
grid('AspirationHill', 'left', 'FloaroGardens', 32, 6, GRASS)
grid('AspirationHill', 'right', 'HorseshoePlains', 27, 16, GRASS)
grid('AspirationHill', 'down', 'DeertrackPath', 78, 3, EARTH)
grid('HorseshoePlains', 'right', 'GruelingGrove', 8, 24, WATER)
grid('HorseshoePlains', 'down', 'DeertrackHeights', 104, 6, ROCK)
grid('GruelingGrove', 'down', 'WornBridge', 160, 14, GRASS)
grid('WornBridge', 'left', 'DeertrackHeights', 51, 5, ROCK)
grid('WornBridge', 'down', 'ObsidianFalls', 160, 14, GRASS)
grid('DeertrackPath', 'right', 'DeertrackHeights', 58, 12, GRASS)
grid('DeertrackPath', 'down', 'WindsweptRun', 62, 18, GRASS)
grid('DeertrackHeights', 'down', 'NaturesPantry', 106, 8, ROCK)
grid('NaturesPantry', 'left', 'WindsweptRun', 90, 10, GRASS)
grid('NaturesPantry', 'down', 'TidewaterDam', 102, 16, GRASS)
grid('WindsweptRun', 'left', 'SandgemFlats', 94, 10, WATER)
grid('TidewaterDam', 'right', 'TheHeartwood', 118, 2, EARTH)
grid('TidewaterDam', 'left', 'RamanasIsland', 112, 14, WATER)
grid('SandgemFlats', 'right', 'RamanasIsland', 112, 20, WATER)
grid('LakeVerity', 'down', 'SandgemFlats', 20, 8, EARTH)
grid('TheHeartwood', 'right', 'GrandtreeArena', 123, 3, EARTH)
wait('fieldlands-north', 'HorseshoePlains', 'Highlands south-west gate', 'electrode', 'up', 24, 3, WATER, 'up the river between high banks, on the water only')

shared('FieldlandsCamp', F, 'Tent', 'CAMP_TENT', 'the supply clerk\'s ledger, open on the chest')
shared('DeertrackHeights', F, 'Tent', 'CAMP_TENT', 'a string of balloons on the tent pole')
own('DeertrackPath', F, 'MaisTent', 'tent', 11, 10, 'Tents', 'a bowl as big as a bath, for her MUNCHLAX')
out('OreburrowTunnel', F, 'cave', 44, 36, 'Cave', 'one giant boulder in a hall of glittering ore', shape='a bend, a wide hall, a bend: an S from N to S', places=['Oreburrow Tunnel'])
door('ObsidianFalls', 'tunnel-mouth', 'OreburrowTunnel', 'north-mouth')
door('OreburrowTunnel', 'south-mouth', 'TheHeartwood', 'tunnel-mouth')
own('GruelingGrove', F, 'HiveHollow', 'cave', 24, 20, 'Hive', 'walls of wax that glow, and one queen', places=['Grueling Grove, the hive hollow'], da='hive-mouth')
own('LakeVerity', F, None, 'cave', 24, 22, 'Cavern', 'lines of water on the floor that move when you do not', places=['Verity Cavern'], da='cavern-mouth', name='VerityCavern')

neck('volo1', 'JubilifeVillage', 'FieldlandsCamp', 'the tall east gate is barred: a guard in his tower, and VOLO before it who wants a match', width=3)
neck('rival1', 'AspirationHill', 'DeertrackPath', 'a guard with a pole across the bridge, between its two rails', width=3)
neck('clans', 'TidewaterDam', 'TheHeartwood', 'two watchers of the PEARL CLAN with a rope at the far end of the logs', width=2)
neck('clans', 'OreburrowTunnel', 'south-mouth', 'a third watcher with a rope just inside the south mouth', more='tunnel', width=2)
neck('lian', 'TheHeartwood', 'GrandtreeArena', 'LIAN between the two fences of posts', width=3)
neck('kleavor', 'GruelingGrove', 'GoldenLowlands', 'felled trees and a pole gate with a guard of the SECURITY CORPS, in a cutting', width=3)
neck('cogita', 'LakeVerity', 'cavern-mouth', 'a smooth rock wall on the isle, until COGITA\'s word opens it', width=1)
neck('crown', 'GruelingGrove', 'hive-mouth', 'a wall of wax with COMBEE in every cell', width=1)
neck('electrode', 'HorseshoePlains', 'fieldlands-north', 'lightning over the water from bank to bank where the river is narrowest', more='river', width=3)
shut('HorseshoePlains', 'GruelingGrove', 'water', 'the main river, a wall without BASCULEGION')
climb('DeertrackHeights', 'HorseshoePlains', 'plains', 'the north face of the Heights; a shelf of bank lies under it, on the S side of the arm: from the plains one swims over first')
shut('WindsweptRun', 'SandgemFlats', 'water', 'the west channel')
shut('TidewaterDam', 'RamanasIsland', 'water', 'the river\'s mouth')
shut('SandgemFlats', 'RamanasIsland', 'water', 'the sound between the flats and the island')

seam('JubilifeVillage', 'FloaroGardens', 'the stockade, then a hill with trees: from the gardens one sees the tops of the logs')
seam('PracticeField', 'FloaroGardens', 'a hill of grey rock and firs')
seam('FieldlandsCamp', 'FloaroGardens', 'the hill that hides the gardens, thick with trees')
seam('FieldlandsCamp', 'HorseshoePlains', 'the edge of the shelf: a cream cliff two high, the plains below')
seam('AspirationHill', 'LakeVerity', 'the outer side of the lake\'s ring, steep and dark')
seam('FloaroGardens', 'LakeVerity', 'the outer side of the lake\'s ring')
seam('DeertrackPath', 'LakeVerity', 'the ring of the lake: a cliff with conifers, its foot in the arm of the river')
seam('WindsweptRun', 'LakeVerity', 'the ring of the lake: a cliff with conifers, its foot in the arm and in the channel')
seam('HorseshoePlains', 'DeertrackPath', 'the S bank of the arm: a step of cream rock, trees on it')
seam('HorseshoePlains', 'WornBridge', 'the river bends E under a cliff')
seam('ObsidianFalls', 'DeertrackHeights', 'black cliff over the lake, cream cliff to the W: no way down')
seam('ObsidianFalls', 'NaturesPantry', 'black rock needles')
seam('ObsidianFalls', 'TheHeartwood', 'the hill the tunnel goes through')
seam('NaturesPantry', 'TheHeartwood', 'a rock corner with trees')
seam('WindsweptRun', 'RamanasIsland', 'a reef of rocks one cannot swim between, an isle with white flowers N of it')
seam('WornBridge', 'GoldenLowlands', 'the high hills between the two lands')
river('JubilifeVillage', 'FieldlandsCamp', -27, 5, 'a water gate of sharpened logs from bank to bank under the stockade; it never opens')
# the W arm of the river: out of the main river on the plains, W along their S side, under the rope bridge of step 2, S past DEERTRACK PATH and the run
river('HorseshoePlains', 'AspirationHill', 43, 4)
river('AspirationHill', 'DeertrackPath', 57, 5)
river('DeertrackPath', 'WindsweptRun', 57, 5)
river('GruelingGrove', 'WornBridge', 142, 6)
river('WornBridge', 'ObsidianFalls', 144, 6)
river('ObsidianFalls', 'NaturesPantry', 94, 4, 'the lake runs out over rapids between black needles; nobody swims them')
river('NaturesPantry', 'TidewaterDam', 124, 5)

# ------------------------------------------------------------ CRIMSON MIRELANDS

out('GoldenLowlands', M, 'field', 66, 36, 'Mirelands', 'a field of gold in a red land', at=mire(0, 44), shape='two banks of a river tied by log crossings, a dry shelf for the camp',
    places=['Mirelands west gate', 'Mirelands Camp', 'Golden Lowlands'])
out('MirelandsRiverValley', M, 'field', 30, 44, 'Mirelands', 'a torn tent and cold ashes: somebody left in a hurry', at=mire(22, 0), shape='a narrowing valley with a thin wood at its mouth',
    places=['The abandoned camp', 'Mirelands north-west gate'])
out('SolaceonRuins', M, 'field', 22, 30, 'Ruins', 'one white arch, and a broken column that hangs in the air', at=mire(66, 44), shape='a ramp that climbs to a small square', places=['Solaceon Ruins'])
out('DiamondHeath', M, 'field', 30, 48, 'Highheath', 'dark-green trees on bare red stone', at=mire(88, 26), shape='a high tongue falling from N to S in broad steps, open on four sides', places=['Diamond Heath'])
out('CloudpoolRidge', M, 'field', 36, 24, 'Highheath', 'mist in the hollows and a line of torches going up', at=mire(52, 20), shape='a ridge like a comb with hollows between its teeth', places=['Cloudpool Ridge'])
out('BravaArena', M, 'field', 36, 36, 'Highheath', 'the long stair, and at its end a round floor for a dancer', at=mire(52, -16), shape='a stair up to a perfect circle, a pond W of it', places=['Brava Arena'])
out('ShroudedRuins', M, 'field', 40, 36, 'Ruins', 'a dark rock like a cracked keystone, on a knoll in the fog', at=mire(88, -10), shape='a square platform in a flat wet basin, a road out N behind it',
    places=['Shrouded Ruins', 'Mirelands north gate'])
out('DiamondSettlement', M, 'field', 36, 36, 'Diamond', 'round homes set like the hours round a standing stone', at=mire(118, 26), shape='a ring road with a flat hill to its S', places=['Diamond Settlement'])
out('LakeValor', M, 'field', 48, 44, 'Lake', 'three trees on a flat rock where the lake falls over the edge', at=mire(154, 18), shape='a ring path broken in the SW by a fall', places=['Lake Valor'])
out('BolderollSlope', M, 'field', 46, 34, 'Mirelands', 'round boulders of every size, as if they had just stopped rolling', at=mire(118, 62), shape='a fan: narrow at the top, wide at the bottom, lanes between boulders', places=['Bolderoll Slope'])
out('ScarletBog', M, 'field', 52, 34, 'Mirebog', 'three red rings of mud, one inside the other', at=mire(66, 74), shape='strips of firm ground between three rings', places=['Scarlet Bog'])
out('GapejawBog', M, 'field', 44, 58, 'Mirebog', 'white stone houses sinking in a swamp', at=mire(22, 80), shape='two halves with the river between, tied by logs, a dry strip in the S', places=['Gapejaw Bog'])
out('SludgeMound', M, 'field', 52, 30, 'Mirebog', 'dead trunks round a ring of brown mud that breathes', at=mire(66, 108), shape='a crater with a rim to walk on', places=['Sludge Mound'])
out('BogboundCamp', M, 'field', 34, 22, 'Mirelands', 'a new camp on a shelf above the reeds', at=mire(118, 96), shape='a raised shelf with two ramps, reeds under it', places=['Bogbound Camp'])
out('UrsasRing', M, 'field', 34, 32, 'Mirebog', 'a grove that fades from green to dead, step by step', at=mire(118, 118), shape='a spiral of trees with a hollow in the middle', places=["Ursa's Ring"])
out('HolmOfTrials', M, 'field', 68, 26, 'Mirelands', 'round pools like coins in gold grass', at=mire(50, 138), shape='a long flat island between two arms, dotted with pools', places=['Holm of Trials'])
out('CottonsedgePrairie', M, 'field', 36, 34, 'Mirelands', 'white fluff to the edge of the world, and one tree', at=mire(164, 62), shape='an open moor round one low hill', places=['Cottonsedge Prairie'])
out('DroningMeadow', M, 'field', 44, 40, 'Mirelands', 'a hum you hear before you see the pond of flowers', at=mire(152, 96), shape='low shelves like a maze in the N, a round meadow in the S', places=['Droning Meadow'])

grid('GruelingGrove', 'right', 'GoldenLowlands', 19, 3, EARTH)
mjoin('GoldenLowlands', 'up', 'MirelandsRiverValley', 26, 14, GRASS)
mjoin('GoldenLowlands', 'up', 'CloudpoolRidge', 54, 8, HEATH)
mjoin('GoldenLowlands', 'right', 'SolaceonRuins', 54, 6, HEATH)
mjoin('GoldenLowlands', 'down', 'GapejawBog', 26, 14, MUD)
mjoin('SolaceonRuins', 'right', 'DiamondHeath', 48, 8, HEATH)
mjoin('SolaceonRuins', 'down', 'ScarletBog', 72, 10, MUD)
mjoin('CloudpoolRidge', 'right', 'DiamondHeath', 29, 11, HEATH)
mjoin('CloudpoolRidge', 'up', 'BravaArena', 68, 3, STAIR)
mjoin('BravaArena', 'right', 'ShroudedRuins', 0, 3, ROCK)
mjoin('ShroudedRuins', 'down', 'DiamondHeath', 92, 12, HEATH)
mjoin('DiamondHeath', 'right', 'DiamondSettlement', 38, 8, HEATH)
mjoin('DiamondSettlement', 'down', 'BolderollSlope', 126, 10, HEATH)
mjoin('DiamondSettlement', 'right', 'LakeValor', 40, 5, ROCK)
mjoin('LakeValor', 'down', 'BolderollSlope', 156, 6, WATER)
mjoin('BolderollSlope', 'left', 'ScarletBog', 78, 14, MUD)
mjoin('BolderollSlope', 'right', 'CottonsedgePrairie', 68, 16, WATER)
mjoin('ScarletBog', 'left', 'GapejawBog', 88, 4, PLANKS)
mjoin('ScarletBog', 'down', 'SludgeMound', 82, 18, MUD)
mjoin('ScarletBog', 'right', 'BogboundCamp', 99, 7, MUD)
mjoin('GapejawBog', 'down', 'HolmOfTrials', 54, 4, PLANKS)
mjoin('SludgeMound', 'right', 'BogboundCamp', 110, 6, MUD)
mjoin('SludgeMound', 'right', 'UrsasRing', 122, 10, MUD)
mjoin('SludgeMound', 'down', 'HolmOfTrials', 78, 4, PLANKS)
mjoin('BogboundCamp', 'down', 'UrsasRing', 124, 12, MUD)
mjoin('BogboundCamp', 'right', 'DroningMeadow', 102, 12, WATER)
mjoin('UrsasRing', 'right', 'DroningMeadow', 122, 12, WATER)
mjoin('UrsasRing', 'left', 'HolmOfTrials', 141, 4, PLANKS)
mjoin('CottonsedgePrairie', 'down', 'DroningMeadow', 170, 20, GRASS)
wait('mirelands-north', 'ShroudedRuins', 'Coastlands west gate', 'lilligant', 'up', 27, 3, ROCK, 'the road behind the temple, through the high cream ground')
wait('mirelands-north-west', 'MirelandsRiverValley', 'Highlands south-east gate', 'arcanine', 'up', 8, 2, EARTH, 'the path beside the west river where it comes out of the hills')

shared('GoldenLowlands', M, 'Tent', 'CAMP_TENT', 'boots of red mud in a row at the flap')
shared('BogboundCamp', M, 'Tent', 'CAMP_TENT', 'everything stands on boxes, off the wet ground')
own('DiamondSettlement', M, 'AdamansHome', 'tent', 15, 12, 'Tents', 'a sand glass as tall as a man, always running [ours]')
shared('DiamondSettlement', M, 'WestHome', 'CLAN_TENT')
shared('DiamondSettlement', M, 'SouthHome', 'CLAN_TENT', 'marks on the lattice, one for each year a child has grown')
own('SolaceonRuins', M, 'Shaft', 'cave', 15, 40, 'RuinRoom', 'a stair so long that the light at the top becomes a star', da='shaft-mouth')
out('SolaceonRuins_Chamber', M, 'cave', 34, 24, 'RuinRoom', 'a huge bare room, and a wall of signs with one piece missing')
door('SolaceonRuins_Shaft', 'foot', 'SolaceonRuins_Chamber')
out('ShroudedRuins_InnerRoom', M, 'cave', 22, 18, 'RuinRoom', 'a great tablet with four low blocks behind it, one for you and three for others', places=['Shrouded Ruins, the inner room'])
for d, w in (('west', 'over the broad steps'), ('north', 'at the back'), ('east', 'towards the keystone'), ('south', 'on the side of the heath')):
    door('ShroudedRuins', d + '-arch', 'ShroudedRuins_InnerRoom', d + '-arch')
    neck('acuity', 'ShroudedRuins', d + '-arch', 'the temple\'s %s arch, %s, is closed by a slab until the three have given claw, fang and plume' % (d, w), more=d, width=1)
own('LakeValor', M, None, 'cave', 24, 22, 'CavernValor', 'pillars with the marks of high water on them', places=['Valor Cavern'], da='cavern-mouth', name='ValorCavern')

neck('ursaluna', 'CloudpoolRidge', 'BravaArena', 'two guards of the DIAMOND CLAN on the landing of the long stair, at the top of its lower flight', width=3)
neck('lilligant', 'ShroudedRuins', 'mirelands-north', 'a hedge of thorns and flowers over the road', width=3)
neck('lilligant', 'BravaArena', 'ShroudedRuins', 'the same thorns across the high ground, in the last columns of the arena\'s map', more='thorns', width=3)
neck('arcanine', 'MirelandsRiverValley', 'mirelands-north-west', 'a gate of lashed poles over the path, and on over the river beside it, a watcher of each clan before it', width=2)
neck('verity', 'LakeValor', 'cavern-mouth', 'a smooth rock wall on the isle, until the first of the three has answered', width=1)
climb('DiamondSettlement', 'LakeValor', 'valor', 'the ring of cliffs round the lake; a shelf runs along its top')
shut('LakeValor', 'BolderollSlope', 'water', 'the lake\'s fall into the east river; one swims up it')
shut('BolderollSlope', 'CottonsedgePrairie', 'water', 'the east river')
shut('BogboundCamp', 'DroningMeadow', 'water', 'the east river')
shut('UrsasRing', 'DroningMeadow', 'water', 'the east river')

seam('MirelandsRiverValley', 'BravaArena', 'the outer wall of the arena\'s plateau, cream and sheer')
seam('MirelandsRiverValley', 'CloudpoolRidge', 'the side of the ridge, too steep to climb')
seam('CloudpoolRidge', 'SolaceonRuins', 'a cliff; the arch stands right under it')
seam('CloudpoolRidge', 'ShroudedRuins', 'a corner of cream rock')
seam('DiamondSettlement', 'ShroudedRuins', 'a wood on a slope')
seam('DiamondHeath', 'BolderollSlope', 'a red cliff with boulders along its lip')
seam('DiamondHeath', 'ScarletBog', 'the heath ends in a cliff: one looks down on the three rings')
seam('GoldenLowlands', 'ScarletBog', 'a wall of dead trees')
seam('LakeValor', 'CottonsedgePrairie', 'the outside of the lake\'s ring')
seam('BolderollSlope', 'BogboundCamp', 'a bank of rolled stones')
seam('BolderollSlope', 'DroningMeadow', 'the river under a sheer bank with fallen boulders: no way through [ours]')
seam('GapejawBog', 'SludgeMound', 'black reeds and drowned trunks')
river('MirelandsRiverValley', 'GoldenLowlands', 44 + MX, 5)
river('GoldenLowlands', 'GapejawBog', 46 + MX, 5)
river('GapejawBog', 'HolmOfTrials', 60 + MX, 4)

# ------------------------------------------------------------ the sittings, in story order

J, H = 'JubilifeVillage_', 'GalaxyHall_'
batch('W1', 'the beach and the field', 'PreludeBeach', 'PracticeField')
batch('W2', 'the village', 'JubilifeVillage')
batch('W3', 'GALAXY HALL and your own room', H + '1F', H + '2F', H + '3F', H + 'B1', H + 'Roof', J + 'YourQuarters')
batch('W4', 'homes, farm, training hall; the quarters are one plan for six maps', J + 'SanquasHouse', J + 'RiversideHouse', J + 'IdasHouse', J + 'RivalsHouse', J + 'TrainingHall', J + 'Farmhouse',
      *[J + c + 'Quarters' for c in ('Survey', 'Security', 'Agriculture', 'Supply', 'Construction', 'Medical')])
batch('W5', 'the shops', J + 'Craftworks', J + 'GeneralStore', J + 'Clothier', J + 'Hairdresser', J + 'PhotoStudio', J + 'TradingPost')
batch('W6', 'camp and hill', 'FieldlandsCamp', 'FieldlandsCamp_Tent', 'AspirationHill')
batch('W7', 'gardens and plains', 'FloaroGardens', 'HorseshoePlains')
batch('W8', 'Deertrack, the run, the pantry', 'DeertrackPath', 'DeertrackPath_MaisTent', 'DeertrackHeights', 'DeertrackHeights_Tent', 'WindsweptRun', 'NaturesPantry')
batch('W9', 'the river\'s east bank', 'WornBridge', 'GruelingGrove', 'GruelingGrove_HiveHollow', 'ObsidianFalls')
batch('W10', 'over the logs into the dark', 'TidewaterDam', 'OreburrowTunnel', 'TheHeartwood', 'GrandtreeArena')
batch('W11', 'the lowlands and the ruins of signs', 'GoldenLowlands', 'GoldenLowlands_Tent', 'MirelandsRiverValley', 'SolaceonRuins', 'SolaceonRuins_Shaft', 'SolaceonRuins_Chamber')
batch('W12', 'the heath and the clan', 'DiamondHeath', 'DiamondSettlement', 'DiamondSettlement_AdamansHome', 'DiamondSettlement_WestHome', 'DiamondSettlement_SouthHome')
batch('W13', 'the two rings of mud', 'ScarletBog', 'SludgeMound')
batch('W14', 'the sunken houses and the long island', 'GapejawBog', 'HolmOfTrials')
batch('W15', 'slope, shelf, grove', 'BolderollSlope', 'BogboundCamp', 'BogboundCamp_Tent', 'UrsasRing')
batch('W16', 'the ridge, the dancer, the temple', 'CloudpoolRidge', 'BravaArena', 'ShroudedRuins', 'ShroudedRuins_InnerRoom')
batch('W17', 'over the water, to the flats and the island', 'SandgemFlats', 'RamanasIsland')
batch('W18', 'the first two lakes', 'LakeVerity', 'VerityCavern', 'LakeValor', 'ValorCavern')
batch('W19', 'over the water, to the white moor', 'CottonsedgePrairie', 'DroningMeadow')
