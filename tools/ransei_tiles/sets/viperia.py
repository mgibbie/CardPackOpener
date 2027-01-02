"""VIPERIA and its country: teal thickets and violet pools, a palisade, vats that steam, a yellow-green bog, a black beach in the fog, a road of candles"""
import hisui_plants as plants
import paldea_bog as bog
import paldea_inside as inside
import paldea_kita as kita
import ransei
import ransei_caves as caves
import ransei_inmiddle as middle
import ransei_inside as rooms
import ransei_insky as insky
import ransei_themes as themes
import ransei_towns as towns
import ransei_venom as venom
from build import Layer

T = themes.T['Viperia']
BANKS = {'venom': venom.VENOM_COLOURS}
VIOLET = 'f0d8ff b070dc 7c44b0 542c84 c890ec a064d0'
BOG = themes.theme('d4d48c b0b464 84884c 5c6440', 'a8b460 748448 445c38 2c4034', 'd0b8c8 a88ca4 806884 5c4c68 403450 2c2038', 'b8a878 948460 6c6048 4c4438', '747054 585440 40402f 2c2c24', 'dcd8a0 bcb47c 8c8458 5c583c', 'd4ccd8 a094b0 6c6080',
                   VIOLET, stone='ece4f0 c8bcd0 a094b0 746888 484060', flowers='f8f0ff e8d060 b858d8', moss='98a058 687040', hole='140c20', line='2c2038', bark='b89c98 806870 544454 302838')
FOG = themes.theme('a8b8ac 88998f 65776f 48585a', '7c9c8c 54746c 385458 243c44', 'c4c0c8 989aa4 70747f 525862 383e4a 262a36', '8c8a92 6c6c76 50525c 383a44', '5c5c68 484a56 363844 262832', '74727c 585862 42424e 2e303a', 'd0d4d8 98a0ac 646c7c',
                   'e4f0f4 90b4c0 64909f 446c80 a8c8d0 7ca4b0', stone='e0e4e8 b8bec8 8c94a2 656d7c 444a58', flowers='ffffff e0d070 b080c8', moss='7c9484 5a7068', hole='14161e', line='262a36', bark='a49ca0 787078 504c56 30303a')
CANDLE = themes.theme('7c8cac 60708f 465474 303c58', '58749c 3c5478 283c5c 182840', 'c8c0dc 9c94b8 746c94 54506f 3c3854 28263c', 'dcd4d8 bcb4c0 8c869c 5c5874', '64607c 4c4a64 383850 26283c', 'bcb0b8 948c9c 6c687e 4c4a60', 'e0dcec a8a4c0 706c90',
                      'ecf0ff 88a8d8 5c7cb4 3c5488 a8c4e8 7898c8', stone='ecE8f4 c0bcd4 9490b0 6a678a 46456a'.lower(), flowers='fff8e8 f8d070 e88070', moss='6c80a0 4c5c7c', hole='0c0c1c', line='1c1c34', bark='a8949c 746474 4c4458 2c2a40')



def dim(t, r, g, b):
    """the sand of a theme in less light"""
    return {**t, 'sand': ['%02x%02x%02x' % tuple(round(int(c[i:i + 2], 16) * k) for i, k in ((0, r), (2, g), (4, b))) for c in t['sand']]}


FOG, CANDLE, BOG = dim(FOG, .36, .38, .48), dim(CANDLE, .66, .66, .84), dim(BOG, .86, .84, .78)


def flowering():
    """a dead tree in full purple flower, 2 x 3"""
    c = plants.bare()
    for x, y, r in ((4, 7, 4), (9, 13, 3.4), (16, 5, 4.4), (27, 6, 4), (22, 13, 3.4), (2, 13, 2.6), (29, 13, 2.6), (12, 20, 2.6)):
        for j in range(int(y - r), int(y + r) + 1):
            for i in range(int(x - r), int(x + r) + 1):
                if 0 <= i < 32 and 0 <= j and (i - x) ** 2 + (j - y) ** 2 <= r * r and (i * 7 + j * 5) % 11 > 1:
                    c.dot(i, j, 'K' if (i - x) ** 2 + (j - y) ** 2 > (r - 1) ** 2 and j > y else '*' if (i * 3 + j) % 7 == 0 else 'p')
    return c


WILD = (flowering, 'dead trees in flower')
FIR = (plants.fir, 'black firs')


def dark(s):
    s.shown = '.db'
    ransei.ground(s, 'b', 'sand')


def make_viperia(general):
    def before(s):
        bog.put_boards(s)
        venom.put_palisade(s)

    def fit(s):
        ransei.plank_bridge(s, 5, 5, 'drawbridge', bank='venom', draw=venom.drawbridge)
        venom.put(s, 'vat of brass', 'great purple flower', 'grey cone with a mouth', 'violet lantern')
        s.squeeze(3)
        import hisui_kit
        hisui_kit.put(s, 'cave mouth', hisui_kit.mouth(1), 0, 'rock', door=(1, 1))
    s = towns.town('Viperia', general, WILD, {**BANKS}, small=('sign', 'bush'), stones=(1,), well=False, before=before, fit=fit, theme=T)
    return s, 'VIPERIA: a keep with drums of brass in a violet moat, a palisade, vats, the great purple flower'


def make_viperiafield(general):
    def fit(s):
        venom.put(s, 'vat of brass', 'violet lantern', 'straw man')
        s.squeeze(3)
        middle_hatch(s)
    s = towns.field('Viperia', general, WILD, BANKS, fit=fit, before=venom.put_palisade, water=True, small=('sign', 'bush'), stones=(1,))
    return s, 'the court and the sixteen rooms of VIPERIA castle: hatches in the floor, vats, straw men'


def hatch(ink='P'):
    """a hatch in the floor with a mark in one colour, 1 x 1; one falls through it"""
    from canvas import Canvas
    from hisui_inside import ellipse
    c = Canvas(16, 16, venom.VENOM).rect(0, 0, 15, 15, 'K').rect(1, 1, 14, 14, 'W')
    for y in (1, 6, 11):
        c.h_line(1, 14, y, 'w').h_line(1, 14, y + 4, 'e')
    ellipse(c, 7.5, 7.5, 4.6, 4.6, 'K'), ellipse(c, 7.5, 7.5, 3.4, 3.4, ink)
    return c


def middle_hatch(s):
    for name, ink in (('violet hatch', 'P'), ('green hatch', 'y'), ('brass hatch', 'b'), ('grey hatch', 's')):
        s.thing(name, [Layer(hatch(ink), 'venom')], 0, open_=((0, 0),), on=True)


def make_viperiapark(general):
    s = ransei.kingdom('ViperiaPark', T, WILD, general, BANKS, rocks=False)
    dark(s)
    plants.fence(s, 'h', 'leaf', plants.hedge('p', thorns=True), 'hedge of thorns')
    venom.put(s, 'merry-go-round', 'violet lantern')
    import ransei_fist as fist
    fist_things(s, fist)
    kita.put(s, 'sign', 'bush', 'bench')
    plants.boulders(s, (0, 1))
    return s, 'VIPERIA PARK: thorns over a playground, a merry-go-round that still turns, lanterns in the mist'


def fist_things(s, fist):
    s.thing('fruit tree', [Layer(plants.fruit_tree(), 'leaf')], 1, on=True)


def make_bogfootroad(general):
    s = ransei.kingdom('BogfootRoad', BOG, WILD, general, {**BANKS, 'house': themes.ROOF['Viperia']}, rocks=False)
    dark(s)
    bog.put_boards(s)
    venom.put_sunken(s)
    import ransei_houses as homes
    homes.put(s, 'Viperia', 'small house')
    s.squeeze(3)
    venom.put(s, 'violet lantern')
    plants.in_water(s, 'reeds', plants.reeds(), 'leaf', 'water')
    s.thing('fruit tree', [Layer(plants.fruit_tree(), 'leaf')], 1, on=True)
    kita.put(s, 'sign', 'bush', 'crate')
    plants.boulders(s, (0, 1, 2))
    return s, 'the bogfoot road: boards over violet pools, dead trees in flower, a drowned shrine gate'


def make_fogbankroad(general):
    s = ransei.kingdom('FogbankRoad', FOG, (plants.bare, 'dead trees'), general, {**BANKS, 'house': themes.ROOF['Viperia']}, rocks=True)
    dark(s)
    plants.fence(s, 'h', 'leaf', plants.hedge('p', thorns=True), 'hedge of thorns')
    import ransei_houses as homes
    homes.put(s, 'Viperia', 'small house')
    s.squeeze(3)
    venom.put(s, 'bell on a post', 'figurehead of a wreck')
    plants.in_water(s, 'reeds', plants.reeds(), 'leaf', 'water')
    kita.put(s, 'sign', 'bush', 'crate')
    plants.boulders(s, (0, 1, 2))
    return s, 'the fogbank road: a black beach, banks of thorns, bells on posts, the figurehead of a wreck'


def make_candleroad(general):
    s = ransei.kingdom('CandleRoad', CANDLE, FIR, general, {'candle': venom.CANDLE_COLOURS, 'house': themes.ROOF['Yaksha']}, rocks=True, water=False)
    dark(s)
    import ransei_houses as homes
    homes.put(s, 'Yaksha', 'small house')
    s.squeeze(3)
    venom.put_candles(s)
    kita.put(s, 'sign', 'bush', 'bench')
    plants.boulders(s, (0, 1, 2))
    return s, 'the candle road: black firs, a pale path, candles on stones, a wall of ice'


def make_poisoncave(general):
    s = caves.cave('PoisonCave', 'b0a0bc 8c7c9c 685c7c 4c4260 342c44', 'bcacc8 94849f 6c5f80 504660 382f48 241c30', 'd8f090', sea='ffffff f0d8ff c890ec 8c4cc0 7438a8 a064d0 48247c 7438a8 5c2c8c 4c2478 d8b0f4 d8b0f4 8c4cc0 7438a8 a090b0'.split(), banks=BANKS, general=general, line='1c1428',
                   hole='0c0814', light=((5, 4), (3, 3)), moss='88a078 587464')
    s.squeeze(3)
    ransei.steps_over(s, 'pool' if 'pool' in s.grounds else 'water')
    venom.put(s, 'violet lantern', 'vat of brass', 'straw man')
    venom.put_palisade(s)
    return s, 'the caves of VIPERIA: mauve rock, violet pools, stones that sink, an old store behind bars'


def make_invenom(general):
    s = rooms.room('Venom', 'K 241828 p d8c8d0 P b8a4b4 q 8c7890 D a0806c d 74584c e 4c383c F a88c98 f 8c707f l 6c5468 m 7c4c9c M 582c78 n 381c50 h c89cd8 y f0d078', 'boards')
    rooms.props(s, *insky.VENOM, 'low table', 'red cushion', 'blue cushion', 'paper lamp', "healer's desk", 'blue futon', 'red futon', 'paper screen', 'great pan', 'vat of green')
    middle.put_hatches(s)
    inside.put_all(s, ['counter', 'bookcase with things', 'plant'])
    return inside.end(s), 'homes of VIPERIA and the coast: drawers of cures, a still, herbs, straw men, ropes of bells'
