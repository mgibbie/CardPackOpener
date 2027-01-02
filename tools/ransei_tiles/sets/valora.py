"""VALORA and its country: slabs and steel under a dark wood, blue light in the walls, rails through rust, a cold harbour with a warship nobody has finished, grey water over a drowned gate, and far S the coral"""
import hisui_plants as plants
import paldea_bog as bog
import paldea_inside as inside
import paldea_kita as kita
import paldea_plants
import ransei
import ransei_houses as homes
import ransei_inside as rooms
import ransei_insteel as insteel
import ransei_mist as mist
import ransei_steel as steel
import ransei_themes as themes
import ransei_towns as towns
from build import Layer
from sets.viperia import dim

T = dim(themes.T['Valora'], .8, .84, .92)
BANKS = {'steel': steel.STEEL_COLOURS}
HOUSE = {'house': themes.ROOF['Valora']}
FOUNDRY = dim(themes.theme('a8a47c 848464 606454 424846', '64886c 40604c 264440 162c34', 'b8a49c 8c7c7c 665c64 484450 34323e 24222e', 'd8a888 b0826c 805c54 584248', '806058 604844 443438 2c242c', 'c8ac78 a0845c 74604c 504040', 'd8d0cc a09498 6c646c',
                           'e0f4f8 7cb0c4 4c8098 305c78 a0ccd8 6c9cb0', stone='dcd4d0 b4a8a8 8c8084 645c64 46424c', flowers='f8f0e0 f8c058 e87850', moss='8c8c60 62664a', hole='14121a', line='26222e', bark='a88c7c 786058 504444 302a32'), .74, .66, .64)
PEAK = themes.theme('f8fcfc dce4ec b0bccc 808ca4', 'a8c0c4 64848c 38545f 1c343f'.replace('38545f', '385460').replace('1c343f', '1c3440'), 'd8d4d4 b0acb0 848490 606270 444656 2e303e', 'd8dce0 b8bcc4 8c909c 626674', '8c9098 6c707c 4c505c 343844', 'ccd0cc a4a8a8 7c8084 585c64', 'f4f8fc c0ccd8 808ca0',
                    'f0ffff 64dcec 3098cc 20689c 94ecf4 5ccce4', stone='f0f4f8 d4dce4 a8b0c0 788094 505868', flowers='ffffff f8dc58 5ce0f0', moss='a8b8bc 7c8c94', hole='141824', line='2a3040', bark='b0a49c 80746c 544c50 34303a')
DOCKS = dim(themes.theme('a4b8a0 809480 5e7068 42525a', '6c9884 44705f 284c50 183440'.replace('44705f', '447060'), 'd0ccd0 a4a4ac 787a88 585a6a 404252 2c2e3c', 'd4d4d4 b0b2b8 868a94 5c606e', '7c7c84 5e606a 424450 2e303c', 'bcb894 949274 6c6c5c 4c4e4c', 'e4e8ec acb4c0 707a8c',
                         'e8fcff 6cb4d0 3c7ca8 285480 9cd4e4 5898bc', stone='e4e8ec c0c8d0 98a0ac 6c7484 485060', flowers='f8fcfc f0d868 70d0e0', moss='748c80 50665f'.replace('50665f', '506660'), hole='101620', line='242a38', bark='a89c90 786c68 504a50 302e38'), .8, .84, .94)
STRAIT = dim(themes.theme('9cac9c 78887c 586860 3e4c50', '64887c 406058 264448 183038', 'bcb8c0 9090a0 686a7c 4c4e62 383a4e 282a3a', 'b8b8bc 94969e 6c707c 4c5060', '6c6c78 50525f 383a48 282a36'.replace('50525f', '505260'), 'a8a488 82806c 5e5e54 424444', 'dce0e8 a0a8b8 646e82',
                          'd0e8ec 6494a4 3c6480 284660 88b4c0 507c94', stone='d8dce4 b0b8c4 868e9e 5e667a 404858', flowers='f0f4f4 e0cc68 60b8cc', moss='68807c 485c5c', hole='0c1018', line='1e2230', bark='a09890 706860 4a4648 2c2c34'), .7, .74, .84)
SHOALS = themes.theme('d0f080 a0d864 6cb04c 408048', 'b4ec60 68c050 30884c 185850', 'fcecd8 e0c4b0 b89890 8c7078 645060 443848', 'f8ecc8 e4d0a0 b8a078 84705c', 'a09078 786858 545044 3c3834', 'f0f0a0 d4d070 a0a050 707048', 'fcfcf8 d4dce0 98a8b4',
                      'ffffff 8cf4ec 40d0e0 1c94c4 c4fcf4 70e4e8', stone='fffcf4 f0e8d8 ccc4bc 9c949c 68647c', flowers='ffffff f8dc50 f87898', moss='a8cc60 709848', hole='182838', line='303850', bark='d4b088 a07c5c 6c5044 443434')
BLACK, WOOD, PALM = (plants.fir, 'black firs'), (paldea_plants.pine, 'dark pines'), (paldea_plants.palm, 'palms')


def dark(s):
    s.shown = '.db'
    ransei.ground(s, 'b', 'sand')


def make_valora(general):
    def before(s):
        steel.put_metal(s)
        steel.put_rails(s, on='earth')

    def fit(s):
        steel.put(s, 'lift', 'red container', 'anchor')
        s.squeeze(3)
        steel.put(s, 'crane')
        s.squeeze(3)
        steel.put(s, 'blue lamp', 'strip of light')
    s = towns.town('Valora', general, BLACK, BANKS, small=('sign', 'bush'), stones=(1,), well=False, rocks=True, before=before, fit=fit, theme=T)
    s.shown = '.dmb'
    return s, 'VALORA: a keep with lines of blue light, slabs and sheet metal, rails, a crane on the quay, a lift up the rock'


def make_valorafield(general):
    def before(s):
        steel.put_metal(s)
        steel.put_fence(s, 'h', steel.steel_wall, 'low wall of steel')

    def fit(s):
        steel.put(s, 'cog in the floor', 'red cog in the floor', 'blue cog in the floor', 'blue lamp', 'bunker')
    s = towns.field('Valora', general, BLACK, BANKS, fit=fit, before=before, small=('sign', 'bush'), stones=(1,), theme=T)
    s.shown = '.mbd'
    return s, 'the court and the maze of VALORA castle: low walls of steel, cogs in the floor, two bunkers'


def make_valorapark(general):
    s = ransei.kingdom('ValoraPark', T, WOOD, general, BANKS, rocks=True, water=False)
    dark(s)
    steel.put_metal(s)
    steel.put_fence(s)
    steel.put(s, 'great magnet', 'slide that is a conveyor', 'pit of balls')
    s.squeeze(3)
    steel.put(s, 'frame of girders', 'blue lamp')
    kita.put(s, 'sign', 'bush', 'bench')
    plants.boulders(s, (0, 1))
    s.shown = '.md'
    return s, 'VALORA PARK: floors of sheet metal, girders, great magnets, a pit of balls, a conveyor that runs the wrong way'


def make_steelpeak(general):
    s = ransei.kingdom('SteelPeak', PEAK, (plants.snow_fir, 'firs under snow'), general, BANKS, rocks=True, water=False)
    dark(s)
    steel.put_fence(s)
    steel.put(s, 'pylon', 'chair of the lift', 'bunker')
    s.squeeze(3)
    kita.put(s, 'sign', 'bush', 'crate')
    plants.boulders(s, (0, 1, 2))
    import paldea_city as city
    city.put_steps_out(s, 4, 'sand')
    return s, 'the snowy mountain of VALORA: a ski lift whose chairs hang still, railings, two bunkers'


def make_foundryroad(general):
    s = ransei.kingdom('FoundryRoad', FOUNDRY, BLACK, general, BANKS, rocks=True)
    dark(s)
    steel.put_rails(s, on='earth')
    steel.put(s, 'cold furnace', 'heap of slag', 'great heap of slag')
    s.squeeze(3)
    steel.put(s, 'cart on rails', 'mouth of a cutting', 'blue lamp')
    cells = {(x, y): 3 for x in range(8) for y in (1, 2, 3)}
    s.fitted('iron bridge', [Layer(iron_bridge(8), 'steel')], lambda x, y: None if x in (0, 7) else 'water', walk=cells, high=cells, on=0)
    kita.put(s, 'sign', 'bush', 'crate')
    plants.boulders(s, (0, 1, 2))
    return s, 'the foundry road: rails through rust and slag, a furnace that has gone cold, black firs, a cutting with blue lights'


def iron_bridge(long):
    """an iron bridge from W to E with the rails on it, long x 5"""
    c = steel.sheet(long, 5)
    W = long * 16
    c.rect(0, 10, W - 1, 69, 'K').rect(0, 11, W - 1, 68, 'S')
    for x in range(0, W, 8):
        c.v_line(x, 11, 68, 'K').v_line(x + 1, 11, 68, 's').v_line(x + 2, 11, 68, 's')
    for x in range(1, W, 5):
        c.rect(x, 33, x + 2, 46, 'B').v_line(x, 34, 45, 'b')
    for y in (35, 43):
        c.h_line(0, W - 1, y, '*').h_line(0, W - 1, y + 1, 'S')
    for y in (4, 66):
        c.rect(0, y, W - 1, y + 9, 'K').rect(0, y + 1, W - 1, y + 8, 's').h_line(0, W - 1, y + 1, '*').h_line(0, W - 1, y + 8, 'D')
        for x in range(4, W, 8):
            c.rect(x, y + 4, x + 1, y + 5, 'K')
    for x in range(0, W, 16):
        for k in range(16):
            c.dot(x + k, 76 - abs(k - 8) // 3, 'K')
    return c


def make_olddocks(general):
    s = ransei.kingdom('OldDocks', DOCKS, BLACK, general, {**BANKS, **HOUSE}, rocks=True)
    dark(s)
    bog.put_boards(s)
    steel.put(s, 'unfinished warship')
    s.squeeze(3)
    steel.put(s, 'crane', 'warehouse')
    s.squeeze(3)
    homes.put(s, 'Valora', 'small house')
    steel.put(s, 'red container', 'floe', 'great floe', 'patrol boat', 'bollard', 'blue lamp')
    s.squeeze(3)
    kita.put(s, 'sign', 'bush', 'crate')
    plants.boulders(s, (0, 1, 2))
    s.shown = '.kdb'
    s.letters['p']['joins'] += 'k'           # a pier stands on posts in open water: no shore round it
    return s, 'the old docks: planks over cold water, a crane, a warehouse with a saw roof, a warship on its slip, floes'


def make_hollowstrait(general):
    s = ransei.kingdom('HollowStrait', STRAIT, BLACK, general, BANKS, rocks=True)
    dark(s)
    bog.put_boards(s)
    steel.put(s, 'sunken gatehouse', 'buoy', 'yellow buoy', 'patrol boat', 'bollard')
    s.squeeze(3)
    plants.in_water(s, 'reeds', plants.reeds(), 'leaf', 'water')
    kita.put(s, 'sign', 'bush', 'crate')
    plants.boulders(s, (0, 1, 2))
    s.shown = '.kdb'
    s.letters['p']['joins'] += 'k'           # a pier stands on posts in open water: no shore round it
    return s, 'the hollow strait: grey water, buoys with bells, drowned quays, the roof of a gatehouse just under the surface'


CORAL = {k: i for i, k in enumerate(' Kwp PoOyYgGvVbB'.replace(' P', 'P'))}
CORAL_COLOURS = '1c5c88 f4fffc fca0c0 e05c90 fcb068 d87848 fcec88 d8b048 90ecb0 40b088 c8a0f8 8868d0 6cc8f4 3c88cc'.split()


def coral(near):
    """a tile of a reef: heads of coral in four colours, froth on its open sides"""
    from canvas import Canvas
    from hisui_inside import ellipse
    c = Canvas(16, 16, CORAL)
    n, e, s, w = (near & b for b in (1, 2, 4, 8))
    for x, y, r, k in ((3.5, 3.5, 4.6, 'pP'), (11.5, 3, 4.4, 'yY'), (7.5, 8, 4.4, 'vV'), (3, 12, 4.4, 'gG'), (12, 11.5, 4.8, 'oO')):
        x = x + (0 if w or x > 7 else 1) - (0 if e or x < 8 else 1)
        y = y + (0 if n or y > 7 else 1) - (0 if s or y < 8 else 1.5)
        ellipse(c, x, y, r, r * .9, 'K'), ellipse(c, x, y, r - 1, r * .9 - 1, k[1]), ellipse(c, x - .7, y - .9, r - 2, r * .7 - 1, k[0]), c.dot(round(x - 1), round(y - 2), 'w')
    if not s:
        for x in range(0, 16):
            if (x * 5) % 7 < 4:
                c.dot(x, 15, 'w')
    return c


def put_reef(s, c='N'):
    from grounds import SIDES
    s.letters[c] = {'name': 'a reef of coral', 'solid': True, 'level': 0, 'mask': {k: s.cell([Layer(coral(v), 'coral')], 0, 0, s.grounds['water'], False, 0) for k, v in SIDES.items()}, 'joins': ''}


def pillar():
    """a pillar of rock in the sea, white with a green cap, 2 x 4"""
    from canvas import Canvas
    from hisui_inside import ellipse
    c = Canvas(32, 64, CORAL)
    for y in range(6, 60):
        h = 9 + (y > 44) * (y - 44) * .28 + [0, .6, 1.2, .4][y // 5 % 4]
        for x in range(round(15.5 - h), round(15.5 + h) + 1):
            u = (x - 15.5) / h
            c.dot(x, y, 'K' if abs(u) > .93 else 'w' if u < -.1 else 'y' if u < .35 else 'Y')
    for y in (18, 29, 41, 52):
        for x in range(8, 24):
            if c.px[y, x] and (x + y) % 5:
                c.dot(x, y, 'Y')
    ellipse(c, 15.5, 8, 12, 7, 'K'), ellipse(c, 15.5, 7.6, 10.6, 5.6, 'G'), ellipse(c, 13, 6, 6.6, 3, 'g')
    for x in range(2, 30):
        if (x * 3) % 7 < 4:
            c.dot(x, 60 + x % 2, 'w').dot(x, 62 + x % 2, 'b')
    return c


def rainbow():
    """a low rock that the sea breaks on, and a stripe of colours on its spray, 6 x 5"""
    import math
    from canvas import Canvas
    from hisui_inside import ellipse
    c = Canvas(96, 80, CORAL)
    for x in range(96):
        for y in range(80):
            d = math.hypot((x - 47.5), (y - 62))
            k = int((46 - d) // 2.6)
            if 0 <= k < 6 and y < 66:
                c.dot(x, y, 'poygbv'[k])
    for x, y, a, b in ((20, 66, 18, 10), (76, 66, 18, 10), (47, 68, 24, 9)):
        ellipse(c, x, y, a, b, 'b'), ellipse(c, x, y - 1, a - 2, b - 2, 'w')
    for x, y, r in ((6, 56, 4), (26, 54, 5), (70, 54, 5), (89, 56, 4)):
        ellipse(c, x, y, r, r, 'w')
    ellipse(c, 47.5, 70, 17, 8, 'K'), ellipse(c, 47.5, 69.4, 15.6, 6.6, 'Y'), ellipse(c, 44, 67.6, 9, 3.6, 'y')
    return c


def make_rainbowshoals(general):
    s = ransei.kingdom('RainbowShoals', SHOALS, PALM, general, {'coral': CORAL_COLOURS, 'mist': mist.MIST_COLOURS}, rocks=False)
    dark(s)
    put_reef(s)
    s.fitted('pillar in the sea', [Layer(pillar(), 'coral')], lambda x, y: 'water', walk=(), on=0)
    s.fitted('rainbow on the spray', [Layer(rainbow(), 'coral')], lambda x, y: 'water', walk=(), on=0)
    mist.put(s, 'stack with steps')
    s.squeeze(3)
    s.thing('offering of shells', [Layer(offering(), 'coral')], 0, on=True)
    import paldea_city as city
    city.put_steps_out(s, 4, 'sand')
    kita.put(s, 'bush', 'crate')
    plants.boulders(s, (0, 1, 2))
    s.letters['p']['joins'] += 'N'
    return s, 'the rainbow shoals: two long reefs in every colour, twelve white pillars in a ring, a rainbow that stands on the spray'


def offering():
    """shells and a cup on a flat stone, 1 x 1"""
    from canvas import Canvas
    from hisui_inside import ellipse
    c = Canvas(16, 16, CORAL)
    ellipse(c, 7.5, 10, 7.4, 4.8, 'K'), ellipse(c, 7.5, 9.6, 6.2, 3.6, 'w'), ellipse(c, 4.5, 7, 2.6, 2.4, 'K'), ellipse(c, 4.5, 7, 1.6, 1.4, 'p'), ellipse(c, 11, 7, 2.8, 2.8, 'K'), ellipse(c, 11, 7, 1.8, 1.8, 'y')
    return c


def make_insteel(general):
    s = rooms.room('Steel', 'K 242c38 p d4dce4 P b4c0cc q 8490a0 D 5c6c7c d 445464 e 2c3844 F b4bcc4 f 9ca4b0 l 78828f m 3c8ca4 M 2c6c84 n 1c4a5c h 7cf0fc y f0d060'.replace('78828f', '788290'), 'slabs', 'steel')
    rooms.props(s, *insteel.STEEL, 'low table', 'red cushion', 'blue cushion', 'paper lamp', "healer's desk", 'cogs')
    import ransei_inmiddle as middle
    middle.put_hatches(s)
    inside.put_all(s, ['counter', 'bookcase with things', 'plant'])
    return inside.end(s), 'rooms of steel: a round door, baths with gauges, bunks, a ladle that pours, a model of a ship, crates'
