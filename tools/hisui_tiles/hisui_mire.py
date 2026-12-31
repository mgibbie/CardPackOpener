"""What the red land has of its own: golden grain, cotton grass, wet red mud, round pools in the grass, crossings of logs, the torn tent, honey trees."""
import math

from build import Layer
from canvas import Canvas
from hisui import E, GROUNDS, LEAF, LETTERS, MIRE, N, ROCK, S, W, WAY, around, bank, but, ground, rim, tile
from hisui_kit import tent
from hisui_plants import oak, shade, trunk, tufts

MUD = {5: 'a45a40', 6: '86442f', 7: '683225', 8: '42201c'}               # the bog's own mud, rust red, in the four wet inks of `way`
LAND = but(MIRE, way=MUD)
_ = LAND['leaf']
BLUE = [*_[:10], '5478c4', *_[11:]]                                     # the leaves of the tree whose berries are blue
GROUNDS.setdefault('mire mud', ('red mud, firm enough', 'way', 'M', ((2, 3, ['mm  ', '  mm ']), (10, 6, ['nn  ', ' nnn']), (5, 11, [' mmm', 'nn  ']), (13, 13, ['n'])), 'Nnn', 'Nn', 'nm', 0,
                                 (((3, 4, [' nnnn ', 'nmmmmn', 'nmmmmn', ' nnnn ']), (11, 11, ['nn', 'mm'])),)))
GROUNDS.setdefault('slop', ('wet red mud one wades through', 'way', 'n', ((2, 2, [' mmmmm  ', 'm     mm']), (9, 7, ['  mmmm ', 'mm    m']), (1, 11, [' mmmm ', 'm    m']), (12, 13, ['mm'])), 'NNn', 'Nn', 'Nm', 0x06,
                             (((3, 4, ['  mm  ', ' mMMm ', '  mm  ']), (11, 11, ['mm', 'NN'])),)))


def grain(kind=0):
    """golden grain: upright stalks close together, heavy ears that nod to the right; no two stand on one line"""
    c = Canvas(16, 16, LEAF)
    ears = (((2, 1), (7, 3), (12, 0), (15, 5), (4, 6), (10, 7), (1, 10), (6, 12), (13, 11)), ((0, 3), (5, 0), (10, 2), (13, 6), (7, 6), (2, 8), (11, 11), (5, 13), (15, 13)))[kind]
    for x, y in ears:                                                   # the dark between the stalks
        for v in range(4, 8):
            c.dot((x + 1) % 16, (y + v) % 16, 'd').dot((x + 2) % 16, (y + v + 1) % 16, 'd')
        c.dot((x + 1) % 16, (y + 7) % 16, 'D').dot((x + 2) % 16, (y + 8) % 16, 'D')
    for x, y in ears:
        for v in range(3, 8):
            c.dot(x, (y + v) % 16, 'L')
        for q, (i, j, k) in enumerate(((0, 1, 2), (0, 1, 2), (0, 1, 2), (1, 2, 3))):
            c.dot((x + i) % 16, (y + q) % 16, 'L' if q < 3 else 'l').dot((x + j) % 16, (y + q) % 16, 'y').dot((x + k) % 16, (y + q) % 16, 'l' if q else 'y')
    return c


def cotton(kind=0):
    """cotton grass: thin stalks, each with a white tuft the wind pulls to the right"""
    c = Canvas(16, 16, LEAF)
    for x, y in (((1, 1), (9, 3), (4, 8), (11, 10)), ((5, 0), (11, 6), (0, 6), (6, 11)))[kind]:
        for v in range(5, 8):
            c.dot(x + 1, min(15, y + v - 1), 'd')
        c.dot(x + 3, min(15, y + 6), 'd').dot(x - 1, min(15, y + 6), 'D').dot(x, min(15, y + 7), 'D')
        c.art(x, y, [' **  ', '*****', '***ye' if 0 else '****e', ' eee '])
    return c


def gold_bank(x, y, near):
    """the rim of a round pool in gold grass"""
    d, at = rim(x, y, near, 8, ((1, 1, 2, 2, 2, 1, 1, 0, 0, 1, 1, 2, 2, 1, 1, 1),) * 2, 1)
    if not at:
        return None
    if d < 0:
        return 'Y'
    inks = {'n': 'OodcdN', 'nw': 'OodcN', 'in': 'oOdN', 's': 'yON', 'sw': 'oOdN', 'is': 'oON', 'w': 'oOdN'}[at]
    return inks[d] if d < len(inks) else None


def round_pool(s, c='O', name='round pool in the gold grass'):
    """water with a rim of gold; its ground on land is the gold grass"""
    water = s.grounds['water']
    fill = s.metatile(water, [0] * 4, 0x10)
    s.letters[c] = {'name': name, 'level': 1, **around(lambda near: s.cell([Layer(tile(near, gold_bank, WAY), 'way')], 0, 0, water, False, 0x10) or fill), 'joins': 'CKXR'}
    return s


def walk_of_logs(along='x'):
    """near -> the tile of a crossing of logs laid side by side; it covers all of its tile"""
    def one(near):
        c = Canvas(16, 16, LEAF)
        for y in range(16):
            for x in range(16):
                a, b = (x, y) if along == 'x' else (y, x)                    # a along the way, b across it
                k = a % 5 if a < 15 else 0
                k = (a + 0) % 4
                ink = 'K' if k == 3 else 'e' if k == 0 else 'o' if k == 1 else 'b'
                first, last = (N, S) if along == 'x' else (W, E)
                n = (0, 1, 0, 2)[a // 4]
                if not near & first and b <= n + 2:
                    ink = 'K' if b <= n else 'e' if k != 3 else 'K'
                if not near & last and b >= 11:
                    ink = 'K' if b == 11 + n % 2 or b >= 15 or k == 3 else ('e' if k == 1 else 'o') if b < 14 + n % 2 else 'b'
                start, end = (W, E) if along == 'x' else (N, S)
                if (not near & start and a == 0) or (not near & end and a == 15):
                    ink = 'K'
                c.dot(x, y, ink)
        return c
    return one


def crossings(s):
    """`=` logs one walks from W to E, `i` from N to S; over water, mud or grass"""
    for c, along, name in (('=', 'x', 'crossing of logs, walked W to E'), ('i', 'y', 'crossing of logs, walked N to S')):
        draw = walk_of_logs(along)
        s.letters[c] = {'name': name, **around(lambda near: s.cell([Layer(draw(near), 'leaf')], 0, 0, s.grounds['lawn'], False, 0)), 'joins': ''}
        for o in 'pOo':
            if o in s.letters:
                s.letters[o]['joins'] = s.letters[o].get('joins', '') + c
    return s


def torn_tent():
    """an old tent whose one side has come down: rents in its cloth, the poles bare, a rope trailing; 3 x 3"""
    whole = tent(False, 'wvVV')
    c = Canvas(48, 48, whole.letters if hasattr(whole, 'letters') else None) if 0 else whole
    for x in range(48):
        for y in range(48):
            if not c.px[y, x]:
                continue
            fall = 4 + max(0, x - 22) * 1.35 + (0, 2, 4, 3, 1, 0, 3, 5)[x % 8] * (x > 21)
            rent = abs((x - 14) - (y - 29) * -.3) < 4.6 - abs(y - 29) * .3 or abs((x - 31) - (y - 37) * .4) < 3.6 - abs(y - 37) * .45
            if x > 22 and y < fall:
                c.dot(x, y, 0)
            elif x > 21 and y < fall + 1.6:
                c.dot(x, y, 'K')
            elif rent:
                c.dot(x, y, 'K')
    for y in range(0, 40):                                              # the two poles
        x = round(24 + (y - 2) * .46)
        if not c.px[y, x] or y < 30:
            c.dot(x, y, 't').dot(x + 1, y, 'u').dot(x + 2, y, 'K').dot(x - 1, y, 'K')
    for x in range(36, 47):                                             # what is left of the cloth on the ground
        c.dot(x, 44 + (x % 5 < 2), 'V').dot(x, 45 + (x % 5 < 2), 'K')
    for x, y in ((40, 38), (41, 37), (42, 37), (43, 38), (44, 40), (45, 41)):
        c.dot(x, y, 'y')
    return c


def honey_tree():
    """an old oak with a hole in its trunk, honey runs down from it, 2 x 3"""
    c = oak()
    for x, y0, y1 in ((12, 37, 42), (13, 35, 45), (14, 34, 43), (15, 34, 46), (16, 35, 44), (17, 37, 41)):
        for y in range(y0, y1):
            c.dot(x, y, '*' if (x, y) in ((13, 36), (14, 38)) else 'y')
    for x, y in ((14, 32), (15, 32), (16, 32), (14, 33), (15, 33), (16, 33)):
        c.dot(x, y, 'K')
    return c


def lone_tree():
    """the one tree of the prairie, 5 x 5: a wide flat crown on an old bent trunk"""
    c = shade(Canvas(80, 80, LEAF), 42, 74, 30, 5)
    trunk(c, 34, 44, 40, 76, 'e', 6)
    for i in range(20):                                                 # two boughs
        for w in range(4):
            c.dot(34 - i, 48 - i // 2 + w, 'eobK'[w]).dot(45 + i, 46 - i // 2 + w, 'eobK'[w])
    crown = Canvas(80, 80, LEAF)
    tufts(crown, [(40, 9, 8), (26, 13, 9), (55, 12, 9), (14, 22, 9), (67, 21, 9), (40, 20, 11), (27, 26, 10), (54, 26, 10), (9, 31, 6.6), (72, 31, 6.4), (18, 34, 8), (62, 34, 8), (40, 34, 9)], 'lLdD', 'D')
    return c.paste(crown, 0, 0)


def lotus():
    """a pink flower that stands on the water, its leaves round it"""
    c = Canvas(16, 16, LEAF)
    c.art(1, 8, ['  LlllllllL  ', ' LlllllllllD ', 'LlllllDlllllD', ' LlllDDlllDD ', '  DDDDDDDDD  '])
    return c.art(3, 2, ['    *    ', '  p*p*p  ', ' pp*p*pp ', 'ppppppppp', ' p*ppp*p ', '  ppppp  ', '   yyy   '])


def damp(kind=0):
    """a damp hollow in the red earth: darker soil with a ragged rim, moss at its lower side; one walks over it. 0: 3 x 2, 1: 2 x 1"""
    w, h, spots = ((48, 32, ((17, 13, 14, 8), (31, 19, 13, 8), (22, 22, 11, 6))), (32, 16, ((11, 7, 9, 5), (20, 9, 9, 4.6))))[kind]
    c = Canvas(w, h, LEAF)

    def deep(x, y):
        jag = (0, .1, .16, .05, -.06, .02, .12, -.04)[(x * 3 + y * 5) // 4 % 8]
        return max(1 - ((x - a) / r) ** 2 - ((y - b) / q) ** 2 for a, b, r, q in spots) - jag
    for y in range(h):
        for x in range(w):
            v = deep(x, y)
            if v > 0:
                c.dot(x, y, 'G')
            if .04 < v < .3 and y > spots[0][1] and (x * 7 + y * 3) % 11 < 5:
                c.dot(x, y, 'd' if (x + y) % 3 else 'L')
    for x, y in ((12, 11), (29, 14), (22, 20), (37, 18)) if not kind else ((10, 6), (20, 9)):
        c.art(x, y, ['L d L', ' LdL ', '  D  '])
    return c
