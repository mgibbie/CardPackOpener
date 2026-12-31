"""AlolaUltraForest: the world of the Ultra Beast of folded paper: a golden wood in an endless autumn, its flowers folded and not grown."""
import math

from build import Layer
from canvas import Canvas
from grounds import ALL, BLOB, cut_corner, depth, INNER, LEAF, letter, THIN_H, THIN_V
from gymkit import ellipse, line, polygon
from joins import far, RIM
from jungle import mirrored
from worlds import earth, holes, leaves, RIFT, sky, stone, water, wood, world

GROUND = 'd8d490 b4b868 8c9450'
PLANT = 'ffe870 f0ac38 cc6c28 7c3420'
SKY = 'fff8d8 ffe8a8 ffd080 f8b468 e89458 c87848 f8dca0 e8b870 d09450 a86c40 ffffff 8c5438 b4b868 fff0c0 f4c890'.split()
S = {' ': 0, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, 'a': 7, 'b': 8, 'c': 9, 'd': 10, '*': 11, 'e': 12, 'g': 13, 'l': 14, 'm': 15}
PAPER = '3c2c48 ffffff e4dcf0 b8a8d0 fcb8cc ec7898 b84870 ffa07c e05848 a03040 ccd074 8c9c48 5a6a34 ffe070 7c5440'.split()
P = {' ': 0, 'K': 1, '*': 2, 'w': 3, 'v': 4, 'p': 5, 'P': 6, 'Q': 7, 'r': 8, 'R': 9, 'q': 10, 'l': 11, 'g': 12, 'G': 13, 'y': 14, 'T': 15}
WHITE, PINK, RED, GREEN = '*wv', 'pPQ', 'rRq', 'lgG'
CUT = '34202c 5c3834 84503c b07850 d8a870 f4d8a0 fff4d0 cc6c28 f0ac38 ffe870 7c3420 a86c40 ffffff e8c088 8c9450'.split()
U = {' ': 0, 'K': 1, 'e': 2, 'd': 3, 'c': 4, 'b': 5, 'a': 6, '*': 7, 'o': 8, 'O': 9, 'y': 10, 'q': 11, 'm': 12, 'w': 13, 's': 14, 'g': 15}


def facet(c, points, colour):
    polygon(c, points, colour)
    return c


def folded(size, tones, petals=6, stem=True, letters=P):
    """a flower folded of paper: every petal is a kite of a lit and a shaded half, sharp at its tip"""
    w = size * 16
    c = Canvas(w, w, letters)
    cx, cy, r = w / 2 - .5, w * (.40 if stem else .5) - .5, w * (.39 if stem else .47)
    if stem:
        foot = w - 2
        line(c, cx, cy, cx, foot, 1.1, 'G')
        for side, tone in ((-1, 'l'), (1, 'g')):
            facet(c, [(cx + side, foot), (cx + side * 10, foot - 8), (cx + side * 9, foot - 2)], tone)
    order = sorted(range(petals), key=lambda i: math.sin(-math.pi / 2 + i * 2 * math.pi / petals))
    for i in order:
        a = -math.pi / 2 + i * 2 * math.pi / petals
        q = math.pi / petals * .92
        tip = (cx + math.cos(a) * r, cy + math.sin(a) * r * .92)
        left = (cx + math.cos(a - q) * r * .56, cy + math.sin(a - q) * r * .52)
        right = (cx + math.cos(a + q) * r * .56, cy + math.sin(a + q) * r * .52)
        lit = math.cos(a - 3.9) > -.2
        facet(c, [(cx, cy), left, tip], tones[0] if lit else tones[1])
        facet(c, [(cx, cy), right, tip], tones[1] if lit else tones[2])
    k = r * .2
    facet(c, [(cx - k, cy), (cx, cy - k), (cx + k, cy), (cx, cy + k)], 'y')
    return c.outline('K')


HEAD = ['   K   ', 'KK KaK ', 'KaKabKK', 'KabybcK', ' KbcbK ', 'KabKcbK', 'KKK KKK']


PLACES = (((0, 0), (8, 1), (4, 7), (12, 6), (0, 12), (9, 12)), ((3, 1), (11, 0), (0, 6), (8, 7), (4, 12), (13, 12)), ((1, 2), (9, 3), (13, 8), (5, 9)))


def field(tones, near=ALL, which=0):
    """a bed of small folded flowers over folded leaves, thick with blossom, ragged at its rim; walked through like tall grass"""
    c = Canvas(16, 16, P)
    for y in range(16):
        for x in range(16):
            d, side = far(x, y, near, 7)
            k = RIM[(x if side in ('n', 's') else y if side in ('w', 'e') else x + y) % 16] * 1.3
            if d < k:
                continue
            u, v = (x + (3 if y % 12 >= 6 else 0)) % 6, y % 6
            c.dot(x, y, 'G' if d < k + 1 or v == 5 or abs(u - 2.5) > v * .6 + .5 else 'l' if u < 2 else 'g')
    for x0, y0 in PLACES[which]:
        if near != ALL and min(far((x0 + i) % 16, (y0 + j) % 16, near, 7)[0] for i in (1, 5) for j in (1, 5)) < 2.5:
            continue
        for j, row in enumerate(HEAD):
            for i, k in enumerate(row):
                x, y = x0 + i, y0 + j
                if k != ' ' and (near == ALL or x < 16 and y < 16):
                    c.px[y % 16, x % 16] = P[dict(a=tones[0], b=tones[1], c=tones[2], K=tones[2] if tones[0] != '*' else 'v', y='y')[k]]
    return c


def crown(second=False):
    """a tree of folded gold: its leaves are kites with a lit and a shaded half, laid like shingles, their tips standing out all round"""
    c = Canvas(32, 48, LEAF)
    c.rect(13, 34, 18, 45, 'b').v_line(12, 34, 45, 'K').v_line(19, 34, 45, 'K').v_line(13, 34, 45, 'o').v_line(18, 34, 45, 'e')
    c.h_line(10, 21, 46, 'K').h_line(11, 20, 45, 'e')
    rows = ((2, (16,), 'lL'), (7, (9, 22), 'lL'), (11, (3.5, 15.5, 28), 'lL'), (17, (8, 21), 'lL'), (22, (3, 14, 26.5), 'Ld'), (27, (8, 20.5), 'Ld'), (31, (4, 14.5, 27), 'dD'))
    if second:
        rows = ((3, (13,), 'lL'), (6, (20,), 'lL'), (10, (7, 16, 26), 'lL'), (15, (3, 12, 21.5, 29), 'lL'), (21, (7.5, 17.5, 26), 'Ld'), (26, (3.5, 13, 23), 'Ld'), (31, (8, 18, 27.5), 'dD'))
    for y, xs, (lit, dark) in rows:
        for x in xs:
            lean = (x - 16) * .22
            tip, r = (x + lean, y + 11), 6.6
            top = (x - lean * .4, y - 2)
            side = [(x - r, y + 4), (x + r, y + 4)]
            k = Canvas(32, 48, LEAF)
            facet(k, [top, side[0], tip], lit)
            facet(k, [top, side[1], tip], dark)
            line(k, *top, *tip, .4, 'd' if dark != 'D' else 'D')
            k.outline('D', inside=False)
            c.paste(k, 0, 0)
    return c.rect(0, 47, 31, 47, 0)


def lantern():
    """the great flower of the wood: five wide and six high, like a lily of folded paper, light in its cup"""
    c = Canvas(80, 96, P)
    line(c, 39.5, 48, 39.5, 92, 3.4, 'K')
    line(c, 39.5, 48, 39.5, 92, 2.4, 'g')
    c.v_line(37, 50, 91, 'l').v_line(41, 50, 91, 'G')
    for s in (1, -1):
        X = lambda x: 39.5 + s * x
        for tip, mid, low, tones in (((37, 70), (22, 70), (20, 82), 'lg' if s < 0 else 'gG'), ((26, 58), (14, 64), (12, 74), 'lg' if s < 0 else 'gG')):
            facet(c, [(X(0), 91), (X(tip[0]), tip[1]), (X(mid[0]), mid[1])], tones[0])
            facet(c, [(X(0), 91), (X(tip[0]), tip[1]), (X(low[0]), low[1])], tones[1])
            line(c, X(0), 91, X(tip[0]), tip[1], .7, 'K')
    # the back petals, then the cup, then the front ones
    for s, a, b in ((-1, '*', 'w'), (1, 'w', 'v')):
        X = lambda x: 39.5 + s * x
        facet(c, [(X(0), 34), (X(15), 2), (X(19), 28)], b)
        facet(c, [(X(0), 34), (X(15), 2), (X(4), 18)], a)
        line(c, X(0), 34, X(15), 2, .6, 'K')
        facet(c, [(X(2), 44), (X(38), 13), (X(30), 36)], b)
        facet(c, [(X(2), 44), (X(38), 13), (X(16), 22)], a)
        line(c, X(2), 44, X(38), 13, .6, 'K')
    facet(c, [(23, 30), (39.5, 22), (56, 30), (39.5, 40)], 'y')
    facet(c, [(30, 30), (39.5, 26), (49, 30), (39.5, 35)], '*')
    for s, a, b in ((-1, 'p', 'P'), (1, 'P', 'Q')):
        X = lambda x: 39.5 + s * x
        facet(c, [(X(0), 56), (X(34), 40), (X(17), 30)], a)
        facet(c, [(X(0), 56), (X(34), 40), (X(20), 50)], b)
        line(c, X(0), 56, X(34), 40, .6, 'K')
        facet(c, [(X(0), 58), (X(0), 36), (X(17), 31)], b if s < 0 else a)
        line(c, X(0), 58, X(17), 31, .6, 'K')
    line(c, 39.5, 36, 39.5, 57, .5, 'K')
    return c.outline('K')


def stump():
    """a trunk cut through as with a knife: the flat face shows its rings; three wide and three high, the cut-off part beside it"""
    c = Canvas(48, 48, U)
    for x in range(8, 40):
        top = 22 - (x - 8) * .42
        for y in range(int(top), 46):
            if y > 40 and (x * 5 % 9) > 6:
                continue
            c.dot(x, y, 'K' if x in (8, 39) else 'b' if x < 15 else 'c' if x < 24 else 'd' if x < 33 else 'e')
    for x in range(8, 40):
        for y in range(4, 34):
            u, v = (x - 23.5) / 16, (y + (x - 23.5) * .42 - 15.5) / 7
            d = math.hypot(u, v)
            if d <= 1:
                c.dot(x, y, 'K' if d > .93 else 'c' if d > .84 else 'b' if .52 < d < .62 or .22 < d < .3 else 'a' if u + v > -.4 else '*')
    for x, y, s in ((3, 40, -1), (44, 40, 1)):
        line(c, x, 45, x + s * -9, 34, 2.4, 'K')
        line(c, x, 45, x + s * -9, 34, 1.3, 'c')
    for x in (13, 21, 29, 35):
        c.v_line(x, 30 if x < 22 else 26, 42, 'e' if x < 30 else 'K')
    return c.rect(0, 46, 47, 47, 0)


def drift(x, y, near):
    """fallen leaves"""
    if cut_corner(x, y, near, 7):
        return None
    d, _ = depth(x, y, near)
    v = {(2, 1): 'y', (3, 1): 'O', (4, 2): 'o', (9, 3): 'O', (10, 2): 'y', (11, 3): 'O', (6, 6): 'q', (7, 6): 'o', (13, 7): 'y', (14, 8): 'O', (1, 9): 'o', (2, 10): 'q', (9, 9): 'y', (10, 10): 'O', (5, 12): 'O', (6, 13): 'y', (12, 13): 'o', (13, 12): 'O'}.get((x % 16, y % 16))
    if d < (2, 3, 2, 1, 1, 2, 3, 3)[(x + y) % 8]:
        return v if d else None
    return v or ('s' if (x * 3 + y * 5) % 11 < 4 else 'O' if (x + y * 3) % 13 == 0 else 'b')


def evening(x, y):
    x, y = x % 16, y % 16
    return 'l' if y in (3, 4) and 2 < x < 12 else '1' if y == 3 and x == 12 else '3' if y == 11 and (x < 5 or x > 12) else '2'


def far_wood(x, y):
    """the wood goes on: rows of golden crowns against the sky"""
    x %= 16
    for (cx, cy, r), tones in (((3.5, 14, 6), 'abc'), ((12, 13, 5), 'abd')):
        d = math.hypot(x - cx, y - cy)
        if d < r:
            return tones[0] if x + y < cx + cy - 3 else tones[1] if x + y < cx + cy + 3 else tones[2]
        if d < r + 1:
            return 'e'
    return 'd' if y > 11 else '3' if y < 4 else '4' if y < 9 else '5'


def make(general):
    s = world('UltraForest', general, leaves(PLANT, GROUND, 'a88830', bark='c89868 6c4438 9c6440 442830'), stone('fcf0d8 ecd0a4 cca47c a07c5c 785848 54403c 382c34', GROUND),
              water('ffffff ffe8a8 f0b858 cc8840 9c5c38', GROUND), earth('f8e4b4 e4c488 cca468 a87c48', GROUND), {'sky': SKY, 'cut': CUT, 'rift': RIFT, 'paper': PAPER},
              letters=('.', ',', 's', 'w', 'C', 'm', 'S', 'v', '<', '>'))
    sky(s, 'sky', S, far_wood, evening)
    wood(s, picture=(crown(), crown(True)))
    for c, name, tones in (('y', 'white', WHITE), ('i', 'pink', PINK), ('a', 'red', RED)):
        one = lambda near, which=0: s.ground_tile([Layer(field(tones, near, which), 'paper')], 0x02)
        s.letters[c] = {'name': 'a field of %s paper flowers, walked through like tall grass' % name, 'blob': [one(n) for row in BLOB for n in row], 'inner': {k: one(v) for k, v in INNER.items()},
                        'thin': {'h': [one(v) for v in THIN_H], 'v': [one(v) for v in THIN_V], 'one': one(0)}, 'loose': [one(ALL, 1), one(ALL, 2)]}
    s.letters['l'] = letter(s, 'fallen leaves, walked on', 'cut', U, drift, joins='s,')
    s.thing('great paper lily', [Layer(lantern(), 'paper')], 2, on=True, note='solid but for its two upper rows')
    s.thing('great paper lily, turned', [Layer(mirrored(lantern()), 'paper')], 2, on=True, note='solid but for its two upper rows')
    for n, tones in (('white', WHITE), ('pink', PINK), ('red', RED)):
        s.thing('paper flower, ' + n, [Layer(folded(2, tones, 6 if n != 'pink' else 5), 'paper')], 1, on=True)
    s.thing('cut trunk', [Layer(stump(), 'cut')], 1, on=True)
    holes(s, ('lawn', 'road'))
    return s, NOTE


NOTE = 'A forest of folded paper and gold. T is golden wood, y i a are fields of paper flowers (tall grass with encounters), l fallen leaves. "great paper lily" 5x6 is the picture of the room. The fields end ragged by themselves; give them bent outlines and a single paper flower 2x2 beside them. The warp of "hole back" is the middle of its lowest row.'
