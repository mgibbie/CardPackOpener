"""YAKSHA and its country, where it is evening at every hour: two sharp ridges with lit windows in them, a red gate with lanterns, a dark garden, black sand, a wood with glowing
ferns, a felled giant one walks through, a roofed bridge"""
import hisui_kit
import hisui_plants as plants
import paldea_bog as bog
import paldea_inside as inside
import paldea_kita as kita
import paldea_mine as mine
import ransei
import ransei_caves as caves
import ransei_houses as homes
import ransei_ineast as east
import ransei_inmiddle as middle
import ransei_inside as rooms
import ransei_night as night
import ransei_themes as themes
import ransei_towns as towns



def dusk(colours, r, g, b):
    """colours as they look when the sun is down"""
    return ['%02x%02x%02x' % tuple(min(255, round(int(c[i:i + 2], 16) * k)) for i, k in ((0, r), (2, g), (4, b))) for c in colours]


DAY, R = themes.T['Yaksha'], themes.ROOF['Yaksha']
T = {**DAY, 'sand': dusk(DAY['sand'], .44, .54, .62), 'kit': dusk(DAY['kit'], .74, .76, .86)}
FIR = (plants.fir, 'black firs')
BARE = (plants.bare, 'dead trees')
BANKS = {'night': night.NIGHT_COLOURS}
# the strand: its sand is yellow at one end (b) and black at the other (d)
STRAND = {**T, 'sand': dusk(DAY['sand'], .84, .84, .84), 'way': '585868 444456 343446 262636'.split() + T['way'][4:8] + 'ecd8a8 d0b884 a48c68 706058'.split() + T['way'][12:]}


def dark(s):
    s.shown = '.db'
    ransei.ground(s, 'b', 'sand')


def make_yaksha(general):
    s = ransei.kingdom('Yaksha', T, FIR, general, {'castle': __import__('ransei_keeps').KEEPS['Yaksha'][1], **BANKS})
    dark(s)
    __import__('ransei_keeps').put(s, 'Yaksha')
    s.squeeze(3)
    night.put(s, 'house in the ridge', 'shop in the ridge', 'red gate with lanterns')
    s.squeeze(3)
    night.put(s, 'iron gate', 'stone fox', 'stone fox that looks back', 'lit lantern', 'cart with a cushion')
    ransei.steps_over(s)
    hisui_kit.put(s, 'cave mouth', hisui_kit.mouth(1), 0, 'rock', door=(1, 1))
    kita.put(s, 'sign', 'bush')
    plants.boulders(s, (1,))
    return s, 'YAKSHA: a mansion with red beams, houses cut in the ridges, a red gate with lanterns, stone foxes, a dark garden'


def make_yakshafield(general):
    def fit(s):
        night.put(s, 'cell full of presents', 'lit lantern', 'dead lantern', 'present', 'pale present', 'stone fox')
        ransei.steps_over(s)
    s = towns.field('Yaksha', general, BARE, BANKS, theme=T, fit=fit, water=True, small=('sign', 'bush'), stones=(1,))
    return s, 'the court and the dark hall of YAKSHA castle: black pools, a cell full of presents, dead trees'


def make_southsand(general):
    s = ransei.kingdom('Southsand', STRAND, BARE, general, BANKS, rocks=True)
    dark(s)
    night.put(s, 'dark lighthouse', 'dead lantern')
    plants.in_water(s, 'reeds', plants.reeds(), 'leaf', 'water')
    s.thing('dead reeds', [__import__('build').Layer(plants.reeds(1), 'leaf')], 0, on=True)
    kita.put(s, 'sign', 'bush', 'bench', 'crate')
    plants.boulders(s, (0, 1, 2))
    return s, 'the south sand: yellow in the north, black in the south, a sea wall, a lighthouse without a light, dead reeds'


def make_gloamingroad(general):
    s = ransei.kingdom('GloamingRoad', T, BARE, general, BANKS, rocks=True)
    dark(s)
    bog.put_boards(s, 'k')
    night.put(s, 'lit lantern', 'dead lantern', 'glowing fern')
    plants.in_water(s, 'reeds', plants.reeds(), 'leaf', 'water')
    s.thing('dead reeds', [__import__('build').Layer(plants.reeds(1), 'leaf')], 0, on=True)
    kita.put(s, 'sign', 'bush', 'crate')
    plants.boulders(s, (0, 1, 2))
    return s, 'the gloaming road: black planks over mud and water, paper lanterns that go out, dark grass'


def make_umbralwoods(general):
    s = ransei.kingdom('UmbralWoods', T, FIR, general, BANKS, water=False, rocks=True)
    dark(s)
    night.put(s, 'hollow trunk, W end', 'hollow trunk', 'hollow trunk, E end', 'hollow trunk with a hole')
    s.squeeze(3)
    night.put(s, 'lit lantern', 'stone fox', 'stone fox that looks back', 'glowing fern', 'great glowing fern', 'trunk with a mask', 'trunk with a pale mask')
    kita.put(s, 'sign', 'bush')
    plants.boulders(s, (0, 1, 2))
    return s, 'the umbral woods: black firs, ferns that glow, lanterns at the turns, a felled giant one walks through, masks'


def make_moonlessbridge(general):
    s = ransei.kingdom('MoonlessBridge', T, FIR, general, BANKS, rocks=True)
    dark(s)
    night.put(s, 'roofed bridge', 'roofed bridge with a hatch', 'lit lantern', 'dead lantern', 'glowing fern')
    plants.in_water(s, 'reeds', plants.reeds(), 'leaf', 'water')
    kita.put(s, 'sign', 'bush', 'crate')
    plants.boulders(s, (0, 1, 2))
    return s, 'the bridge with no moon: a roof, windows on one side, planks, a black strait, bog at its E end'


def make_nightrock(general):
    sky = '0c1028 1c2850 2c3c6c 445088 f8fcfc c8d8f0 303c60 242c50 181c3c 101430 e0e8fc a0b0e0 fcfcd8 f8e890 141838'.split()
    t = {**T}
    s = caves.sky_rock('NightRock', t, sky, caves.crystal_bank('e0d0fc', 'a080e0', '6048a8', '382c70', '181430'), general, BARE, banks=BANKS)
    s.squeeze(3)
    night.put(s, 'lit lantern', 'stone fox')
    s.thing('dead tree', [__import__('build').Layer(plants.bare(), 'leaf')], 2, on=True)
    return s, 'slabs under the stars, a dead tree on each, ways of light'


def make_orecave(general):
    s = caves.cave('OreCave', '8c9c9c 6c7c80 505c64 3c444c 2c323c', '9cacac 74848c 54606c 3c4450 2a303c 1c202a', 'fce8a0', banks={**BANKS, 'mine': mine.MINE_COLOURS}, general=general, line='10141c', hole='080a10', light=((5, 4), (3, 3)))
    s.squeeze(3)
    mine.put(s, 'pit props', mine.prop(), 2, open_=((1, 2),), on=True)
    for name, c, over in (('truck of ore', mine.truck(), 1), ('spoil heap', mine.heap(), 1)):
        mine.put(s, name, c, over, on=True)
    mine.put_rails(s, 'floor')
    night.put(s, 'cart with a cushion', 'lit lantern', 'dead lantern', 'stone fox')
    return s, 'the caves of YAKSHA: dark blue rock, rails, lamps, a cart with a cushion'


def make_innight(general):
    s = rooms.room('Night', 'K 141820 p a8b4b0 P 8c9c9c q 64747c D 6c5c5c d 4c4044 e 30282e F 847470 f 6c5e5c l 50464a m 9c343c M 742834 n 481c28 h 9ca89c y f0c060', 'boards')
    rooms.props(s, *east.NIGHT, 'low table', 'red cushion', 'blue cushion', 'paper lamp', "healer's desk", 'mask on a stand')
    middle.put_hatches(s)
    inside.put_all(s, ['counter', 'bookcase with things', 'plant'])
    return inside.end(s), 'homes of the evening: alcoves with curtains, masks, a bell, the lighthouse, the stores under the bridge'
