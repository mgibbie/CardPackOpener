"""What stands in the CROWN TUNDRA: the wooden halt, the baggage sledge, the steel door of the lair and its cables, footprints of a great
beast, ice across a cave's mouth. No set of its own. Letters of canvas.HOUSE throughout."""
import math

from canvas import Canvas
from galar_snow import CAMP_COLOURS, DRIP, SEE as SNOWS, snow_on

# the halt and the sledge: line, red r R q, blue Q, brown w W v V, lamplight g G, steel t T, white *, snow's shade e
HALT_COLOURS = '3c2e38 f08c7c d45448 a43c44 4c78b0 e4b888 c48e60 9c6c48 704c38 ffe8a0 e8b45c c4c8d4 888ca0 ffffff c4d2e6'.split()
SEE = {'halt': HALT_COLOURS, 'camp': CAMP_COLOURS, 'ice': SNOWS['ice']}


def logs(x, y):
    return 'V' if y % 8 == 7 else 'v' if y % 8 == 6 else 'w' if y % 8 == 0 or y % 8 == 3 and x % 32 in (5, 6, 7, 8, 22, 23) else 'W'


def snowy_roof(c, x0, x1, y0, y1, step=2, thick=9):
    """a gable seen from the side: snow as thick as an arm on red shingles"""
    for y in range(y0, y1 + 1):
        a = max(0, (y1 - 6 - y)) // step
        for x in range(x0 + a, x1 - a + 1):
            low = y0 + thick + DRIP[x % 16] * 2
            c.dot(x, y, 'K' if x in (x0 + a, x1 - a) or y in (y0, y1) else 'e' if low - 2 < y <= low or y < low and x > x1 - a - 3 else '*' if y <= low else 'q' if (y1 - y) % 6 == 0 else 'r' if (y1 - y) % 6 == 5 else 'q' if (x + (y1 - y) // 6 * 4) % 8 == 0 else 'R')
    return c


def halt(wide=7, high=6):
    """the small wooden station at the end of the line, a train on its board and a lamp by the door; door at 3,5"""
    c = Canvas(wide * 16, high * 16)
    m, n = c.w - 1, c.h - 1
    c.fill(lambda x, y: True, logs, (5, 46, m - 5, n)).v_line(5, 46, n, 'K').v_line(m - 5, 46, n, 'K')
    for x in (6, m - 9):
        c.rect(x, 46, x + 3, n, 'v').v_line(x, 46, n, 'w').v_line(x + 3 if x < 50 else x, 46, n, 'V')
    snowy_roof(c, 0, m, 8, 48)
    for x in (12, m - 29):                                                                                                            # windows, lamplight in them
        c.box(x, 58, x + 17, 77, 'K', 'w').box(x + 2, 60, x + 15, 75, 'K', 'g').v_line(x + 8, 61, 74, 'w').v_line(x + 9, 61, 74, 'V').h_line(x + 3, x + 14, 67, 'w')
        c.rect(x + 3, 71, x + 7, 74, 'G').rect(x + 11, 71, x + 14, 74, 'G')
        c.box(x - 1, 77, x + 18, 80, 'K', 'W').rect(x, 75, x + 17, 77, '*').h_line(x, x + 17, 78, 'e')
    c.mirror()
    c.box(m - 26, 2, m - 17, 20, 'K', 'T').v_line(m - 25, 3, 19, 't').rect(m - 27, 0, m - 16, 3, '*').h_line(m - 27, m - 16, 4, 'e')     # the stove's pipe
    k = wide * 8
    c.box(k - 9, 62, k + 8, n, 'K', 'v').box(k - 7, 64, k + 6, n, 'K', 'R').box(k - 5, 67, k + 4, 78, 'K', 'g').h_line(k - 4, k + 3, 73, 'K').v_line(k - 1, 68, 77, 'K').rect(k + 4, 84, k + 5, 86, 'g').v_line(k - 6, 65, n, 'r')
    c.box(k - 17, 44, k + 16, 59, 'K', 'w').box(k - 15, 46, k + 14, 57, 'V', 'Q').rect(k - 16, 42, k + 15, 45, '*').h_line(k - 16, k + 15, 41, 'K').h_line(k - 16, k + 15, 45, 'e')
    return c.art(k - 9, 47, ['  ************   ', ' *QQ*QQ*QQ*QQQ*  ', ' *QQ*QQ*QQ*QQQQ* ', ' *************** ', ' *************** ', '  QQ  QQ   QQ    ', '  QQ  QQ   QQ    ']).rect(k - 9, 56, k + 8, 56, '*')


def sledge():
    """PEONY's sledge across the path, five wide and three high: bags, a rolled tent and a great red case under a rope"""
    c = Canvas(80, 48)
    c.box(3, 34, 76, 38, 'K', 'W').h_line(4, 75, 35, 'w')
    for x in (12, 36, 60):
        c.box(x, 38, x + 4, 43, 'K', 'v')
    c.rect(3, 43, 71, 45, 'v').h_line(3, 71, 42, 'K').h_line(2, 72, 46, 'K').h_line(3, 71, 43, 'w')
    for x, y in ((72, 43), (73, 42), (74, 40), (75, 38), (75, 36), (74, 34)):
        c.box(x, y - 1, x + 3, y + 2, 'K', 'W')
    for x in range(5, 78):                                                                  # the snow it has sunk into
        c.dot(x - 3, 47, 'e')
    c.box(6, 10, 34, 33, 'K', 'R').h_line(7, 33, 11, 'r').v_line(7, 11, 32, 'r').rect(8, 28, 33, 32, 'q').rect(12, 10, 15, 33, 'g').rect(26, 10, 29, 33, 'g').v_line(16, 11, 32, 'G').v_line(30, 11, 32, 'G').box(17, 7, 24, 11, 'K', 'V')
    c.box(17, 19, 24, 24, 'K', 'g')
    c.box(36, 18, 54, 33, 'K', 'Q').h_line(37, 53, 19, 't').box(42, 15, 48, 19, 'K', 'V').box(38, 24, 52, 32, 'K', 'Q').rect(44, 23, 46, 26, 'g')
    for i, y in enumerate((13, 21)):                                                        # rolls
        pass
    for x in range(56, 73):
        for y in range(16, 34):
            d = math.hypot(x - 64, y - 25)
            if d < 9:
                c.dot(x, y, 'K' if d > 7.8 else 'V' if 2 < d < 3 or 5 < d < 6 else 'w' if y < 25 else 'W')
    c.box(38, 7, 58, 16, 'K', 'w').h_line(39, 57, 8, '*').rect(43, 8, 44, 15, 'v').rect(52, 8, 53, 15, 'v').h_line(39, 57, 14, 'W').h_line(39, 57, 15, 'W')
    snow_on(c, 3, '*', 'e', box=(0, 0, 79, 33), drip=.5)
    return c


def steel_door():
    """the lair's door: a steel frame in a cave's mouth, six wide and five high, a pink lamp over it, cables out of the rock; its leaves at
    2,4 and 3,4. It goes into a rock face and fills no more than the hole. Letters of CAMP: red r R q Q, steel w W v V, yellow g G"""
    c = Canvas(96, 80)
    c.rect(0, 0, 95, 79, 'K')                                                               # the hole
    for x0 in (0, 84):
        for y in range(4, 80, 16):                                                          # and the rock beside the frame, just to be seen
            c.art(x0 + (y // 16 % 2) * 3, y, ['  Q   ', ' QQQ  ', 'QQ  Q ', '      '])
    c.rect(13, 18, 82, 79, 'v').box(12, 17, 83, 80, 'K')
    for x in (13, 69):
        c.rect(x, 18, x + 13, 79, 'W').v_line(x, 18, 79, 'w').v_line(x + 1, 18, 79, 'w').v_line(x + 13, 18, 79, 'V')
        for y in (22, 38, 54, 70):
            c.rect(x + 6, y, x + 7, y + 1, 'V').dot(x + 6, y, 'w')
    c.rect(13, 18, 82, 33, 'W').h_line(13, 82, 18, 'w').h_line(13, 82, 19, 'w').h_line(13, 82, 34, 'K').h_line(13, 82, 33, 'V')
    c.box(27, 34, 68, 80, 'K', 'v')
    for x in range(28, 68):                                                                 # a band of warning stripes over the leaves
        for y in range(35, 41):
            c.dot(x, y, 'K' if (x + y) % 12 < 5 else 'g')
    c.h_line(28, 67, 41, 'K')
    for x in (29, 49):
        c.box(x - 1, 42, x + 18, 80, 'K', 'W').v_line(x, 43, 79, 'w').v_line(x + 17, 43, 79, 'v').box(x + 3, 47, x + 14, 56, 'K', 'e').h_line(x + 4, x + 8, 48, 'w').h_line(x + 4, x + 6, 49, 'w')
        c.rect(x + 3, 62, x + 14, 63, 'v').rect(x + 3, 68, x + 14, 69, 'v').h_line(x + 3, x + 14, 64, 'w').h_line(x + 3, x + 14, 70, 'w')
    c.box(40, 21, 55, 31, 'K', 'q').box(42, 23, 53, 29, 'R', 'r').rect(45, 24, 49, 26, '*')   # the lamp
    for x0, bend in ((15, 6), (80, -6)):                                                    # cables along the frame
        for y in range(6, 80):
            x = x0 + round(bend * math.sin(y / 11) * .3) - (6 if x0 < 40 else -6)
            c.dot(x, y, 'K').dot(x + 1, y, 'Q' if x0 < 40 else 'v').dot(x + 2, y, 'K')
    return c


def cable(x, y, near):
    """a pair of cables lying on the snow, turning and ending as drawn; letters of canvas.HOUSE"""
    n, e, s, w = (near & k for k in (1, 2, 4, 8))
    for at, k in ((5, 'v'), (10, 'R')):
        hit = lambda a: abs(a - at)
        d = min([99] + ([hit(y)] if (e and x >= at) or (w and x <= at) else []) + ([hit(x)] if (s and y >= at) or (n and y <= at) else []) + ([max(abs(x - at), abs(y - at))] if bin(near & 15).count('1') < 2 else []))
        if d == 0:
            return k
        if d == 1:
            return 'K'
    return None


def print_():
    """one footprint of a great beast in the snow, two wide and two high, walked on; letters of ICE"""
    from galar_snow import ICE
    c = Canvas(32, 32, ICE)
    for y in range(32):
        for x in range(32):
            pads = [((x - 16) / 8.5, (y - 21) / 7)] + [((x - a) / 3.4, (y - b) / 4.6) for a, b in ((5.5, 13), (12, 7), (20, 7), (26.5, 13))]
            d = min(math.hypot(*p) for p in pads)
            if d < 1:
                up = min(math.hypot(p[0], p[1] + .28) for p in pads)
                c.dot(x, y, 'G' if up > .9 and y < 32 else '4')
            elif d < 1.2 and y > 8:
                c.dot(x, y, '*')
    return c


def steel_crate():
    """two wide and two high, snow on its lid; letters of CAMP"""
    c = Canvas(32, 32).box(2, 5, 29, 31, 'K', 'W').h_line(3, 28, 6, 'w').rect(3, 7, 28, 11, 'w').h_line(3, 28, 12, 'V')
    for x in (3, 26):
        c.rect(x, 13, x + 2, 30, 'v')
    c.box(9, 16, 22, 26, 'K', 'g').rect(10, 22, 21, 25, 'G').h_line(3, 28, 30, 'V').h_line(3, 28, 29, 'v')
    c.art(12, 17, ['  KKKK  ', ' K    K ', 'KKKKKKKK', ' K    K ', '  KKKK  '])
    return snow_on(c, 4, '*', 'W', drip=.5)


# the Tundra's own rock over the one snow: red-brown at SLIPPERY SLOPE and FROSTPOINT FIELD
RED_ROCK = {1: 'ffffff', 2: 'dcc8c4', 3: 'c0a4a0', 4: 'a08480', 5: '80645f', 8: '40282e', 9: 'ffffff', 10: 'e2e9f4', 11: 'd49c84', 12: 'b47864', 13: '8c5650', 14: '643c40'}


def theme(rock=None):
    from galar import SNOW
    return {**SNOW, 'rock': rock} if rock else SNOW


def snowfield(s, slim=True):
    """what every open land of the Tundra has, the same letters as the snow of ROUTE 9; wants 'sfir', 'ice', 'den', 'camp'"""
    from build import Layer
    from galar import grass, hills, trees
    from galar_snow import big_snow_fir, ICE, ice, snows, snowy_woods, wood_fir
    from galar_things import dens
    from grounds import letter
    s.letters['.'] = {'name': 'snow, untrodden', 'fill': [s.metatile(s.grounds['lawn'], [0] * 4, 0)]}
    grass(s)
    snows(s)
    s.letters['i'] = letter(s, 'frozen puddle, walked on', 'ice', ICE, ice, 0x48)
    snowy_woods(s, 1) if slim else trees(s, lambda: wood_fir(1), 'sfir', grounds='.,', name='firs under snow')
    hills(s)
    dens(s)
    s.thing('big fir', [Layer(big_snow_fir(1), 'sfir')], 3)
    return s


def ice_mouth(wide=4, high=4, whole=True):
    """A cave's mouth with a wall of old ice across it, or what is left of the wall; fills its box, so it goes into a rock face. Letters of
    ICE. One walks in, when it is broken, at the middle of the lowest row"""
    from galar_snow import ICE
    c = Canvas(wide * 16, high * 16, ICE)
    m, n, k = c.w - 1, c.h - 1, c.w / 2 - .5
    r = high * 16 - 30
    inside = lambda x, y: math.hypot((x - k) / (k - 4), max(0, r - y) / (r - 5)) <= 1
    for y in range(n + 1):
        for x in range(m + 1):
            if not inside(x, y):
                near = inside(x + 3, y) or inside(x - 3, y) or inside(x, y + 3)
                if not near and not (inside(x + 6, y) and (x // 3 + y // 5) % 3 and y > n - 30 or inside(x - 6, y) and ((m - x) // 3 + y // 5) % 3 and y > n - 30):
                    continue                                                                 # the rock itself shows there, a few cakes of ice on it
                c.dot(x, y, 'K' if any(inside(x + i, y + j) for i, j in ((1, 0), (-1, 0), (0, 1))) else '*' if near and y < 40 else 'E')
            elif whole:                                                                      # slabs leaning on each other, each with a lit edge
                a, b = (x + (y // 2)) % 22, (x - y // 3) % 16
                c.dot(x, y, 'd' if a == 0 or b == 0 and x > k else '*' if a in (1, 2) else 'a' if a < 9 else 'b' if a < 17 else 'c')
            else:
                c.dot(x, y, 'K')
    if whole:
        for x, y, long in ((k - 8, 14, 9), (k + 5, 26, 8), (k - 14, 34, 7), (k + 11, 42, 6)):
            for i in range(long):
                if inside(x + i, y + i // 2):
                    c.dot(int(x + i), int(y + i // 2), 'd').dot(int(x + i), int(y + i // 2) + 1, '*')
    else:
        for x in range(5, m - 4):                                                           # icicles above, shards at the sides
            q = min(x, m - x)                                                               # both halves alike: one half's pieces serve
            long = (9, 7, 4, 2, 5, 3, 1, 3)[q % 8] * (1.6 if q % 16 < 8 else 1)
            top = next((y for y in range(n) if inside(x, y)), n)
            for y in range(top, min(n, int(top + long))):
                c.dot(x, y, 'a' if q % 8 < 2 else 'c')
            d = min(x, m - x) - 5
            for y in range(int(n - max(0, 15 - d * 1.5 - (q % 5) * 2)), n + 1):
                c.dot(x, y, '*' if q % 5 == 0 else 'b' if q % 5 < 3 else 'd')
    for y in range(n - 3, n + 1):                                                           # snow blown against the foot
        for x in range(m + 1):
            if y > n - 2 - (min(x, m - x) < 9) * 2:
                c.dot(x, y, 'g' if whole or min(x, m - x) < 9 else 'K' if y < n else 'K')
    return c


def ice_hole():
    """a round hole sawn in the ice, dark water in it, two by two; letters of ICE"""
    from galar_snow import ICE
    c = Canvas(32, 32, ICE)
    for y in range(32):
        for x in range(32):
            d = math.hypot((x - 15.5) / 14, (y - 15.5) / 11)
            if d <= 1:
                c.dot(x, y, '*' if d > .9 else 'c' if d > .82 else 'K' if y < 12 and d > .5 else 'f' if 0 else 'e')
    return c.h_line(11, 17, 17, 'd').h_line(17, 21, 21, 'd')


RED_BRICK = '3c2c34 e4b0a0 cc8878 b46c5c 985448 784040 563038 ffffff e4ecf6 c4d2e6 d8e6f4 98acca d29a3e 9c6a34 6c4a38'.split()          # galar_ruins.RUIN's order, snow for moss


def winter_birch():
    """a white birch, one wide and two high: dark marks on the bark, snow on the light side of the crown, blue shade under it; LEAF's letters"""
    from galar import LEAF, shade, tufts
    c = Canvas(16, 32, LEAF)
    shade(c, 8.5, 29.5, 6)
    crown = tufts(Canvas(16, 32, LEAF), [(7.5, 5, 4.4), (11, 9.5, 3.8), (5, 11, 4.2), (10.6, 15, 4.2), (5.4, 17.5, 3.6), (9.5, 20, 3.2)], '*lLd', 'd', (4, 5, 7))
    for x, y in ((9, 13), (10, 12), (8, 14), (4, 15), (5, 14), (7, 19), (8, 18), (12, 18), (11, 19), (12, 6), (13, 5)):           # twigs that show between the snow
        crown.dot(x, y, 'K')
    for y in range(18, 31):
        c.dot(6, y, 'K').dot(7, y, '*').dot(8, y, 'l').dot(9, y, 'K')
    for y, x in ((22, 7), (25, 8), (28, 7)):
        c.dot(x, y, 'K')
    c.h_line(5, 10, 31, 'K').rect(6, 30, 9, 30, '*').dot(5, 30, 'K').dot(10, 30, 'K')
    return c.paste(crown, 0, 0)


def great_birch():
    """the same grown old and broad, a stamp two wide and three high"""
    from galar import LEAF, shade, tufts
    c = Canvas(32, 48, LEAF)
    shade(c, 16.5, 44.5, 11)
    crown = tufts(Canvas(32, 48, LEAF), [(16, 7, 6), (9, 12, 5.6), (23, 13, 5.8), (15.5, 16, 6), (6.5, 20, 5), (25.5, 21, 5), (12, 24, 5.4), (20, 25.5, 5.4), (8.5, 28, 4), (24.5, 29, 3.8)], '*lLd', 'd', (10, 10, 14))
    for x, y in ((15, 20), (16, 19), (17, 18), (18, 17), (14, 21), (9, 23), (10, 22), (21, 21), (22, 20), (23, 19), (12, 30), (13, 29), (19, 31), (18, 30), (26, 25), (5, 24), (6, 23)):
        crown.dot(x, y, 'K')
    for y in range(26, 47):
        c.dot(13, y, 'K').rect(14, y, 15, y, '*').rect(16, y, 17, y, 'l').dot(18, y, 'K')
    for y, x in ((33, 14), (36, 16), (39, 14), (42, 16)):
        c.h_line(x, x + 1, y, 'K')
    c.h_line(11, 20, 47, 'K').rect(12, 46, 19, 46, '*').dot(11, 46, 'K').dot(20, 46, 'K')
    return c.paste(crown, 0, 0)


def in_rock(s, high):
    """the ground under a stamp set into a rock face `high` rows deep: the rock's top, and in the last row its foot"""
    spec = s.letters['C']['rock']
    for name, i in ('rock top', spec['flat']), ('rock foot', spec['outer'][7]):
        s.grounds[name] = s.meta[i - 512][:4]
    return lambda x, y: 'rock foot' if y == high - 1 else 'rock top'
