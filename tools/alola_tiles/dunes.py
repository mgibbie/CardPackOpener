"""Haina Desert: rippled dunes, sandstone, what the sand has half swallowed."""
import math

from canvas import Canvas
from grounds import cut_corner, depth, E, N, ROCK, S, W
from wilds import pillar

DUNE = '5c3c34 fdf2bc f7e29c edca7c d8a65c b47c48 f4d4a4 dca878 b87e58 885444 b4d06c 749c4c 44703c d85848 30242c'.split()
DUNES = {' ': 0, **{ch: n + 1 for n, ch in enumerate('KabcdepPqQlgGrk')}}


def ripple(x, y):
    """sand blown into long low waves"""
    x, y = x % 32, y % 16
    line = round(2.2 * math.sin(x / 32 * 2 * math.pi))
    k = (y + line) % 8
    row = (y + line) // 8 % 2
    if k == 0 and (x + row * 14) % 32 < 23:
        return 'c'
    if k == 1 and 2 < (x + row * 14) % 32 < 19:
        return 'a'
    return 'b'


def crest(x, y):
    """the ridge of a dune: a bright bent line, its lee side in shade"""
    line = 9.5 - 5.5 * math.sin((x + 1) / 17 * math.pi)
    d = y - line
    if 1 < x < 15:
        if 0 <= d < 1:
            return 'a'
        if 1 <= d < 2.5:
            return 'd'
        if 2.5 <= d < 4 and (x + y) % 2 or 4 <= d < 5 and (x + y) % 2 and 4 < x < 12:
            return 'c'
    return 'b'


def ripple_low(x, y):
    """the same waves, shorter and out of step"""
    a, b = (2.5 + 1.6 * math.sin(x / 16 * 2 * math.pi), x), (10.5 - 1.6 * math.sin(x / 16 * 2 * math.pi), (x + 8) % 16)
    for line, k in (a, b):
        d = y - round(line)
        if d == 0 and 2 < k < 14:
            return 'c'
        if d == 1 and 4 < k < 11:
            return 'a'
    return 'b'


def sand(x, y, near):
    """the dunes' edge drifts out over the ground beside it: rounded, ragged, single grains blown on"""
    from joins import far, RIM
    d, side = far(x, y, near, 8)
    k = RIM[(x if side in ('n', 's') else y if side in ('w', 'e') else x + y) % 16] * 1.5
    if d < k:
        return 'c' if d > k - 2.2 and (x * 5 + y * 3) % 7 == 0 and d >= 0 else None
    if d < k + 1:
        return 'a' if side[:1] == 'n' or side in ('w', 'sw') else 'd'
    if d < k + 2.5 and (side[:1] == 's' or side == 'e'):
        return 'c'
    return ripple(x, y)


def scorch(x, y, near):
    """burned ground: black where it was hottest, a ragged brown rim, embers of glass"""
    from joins import far, RIM
    d, side = far(x, y, near, 8)
    k = RIM[(x if side in ('n', 's') else y if side in ('w', 'e') else x + y) % 16] * 1.6
    if d < k:
        return None
    if d < k + 1.4 or d < k + 3.5 and (x + y) % 2:
        return 'Q'
    n = (x * 7 + y * 11 + x * y) % 23
    return 'Q' if n < 2 else 'k' if n < 9 and d > 6 else 'K'


LIP = (0, 0, 1, 1, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 0, 0)
BANDS = ((0, 'a'), (1, 'p'), (2, 'P'), (4, 'q'), (5, 'Q'), (6, 'p'), (7, 'P'), (9, 'q'), (10, 'Q'), (11, 'q'), (13, 'Q'))


def sandstone(x, y, near):
    """a table of sandstone the wind has rounded and cut into layers; sand is heaped at its foot"""
    from joins import far
    d, side = far(x, y, near, 7)
    if d < 0:
        return None
    if not near & S and y > 1:                              # the face: a pale lip, then hard and soft layers in bent lines
        k = y - 2 - LIP[x] - (1 if near & 2 == 0 and x > 12 or near & 8 == 0 and x < 3 else 0)
        heap = 1 + (0, 0, 1, 1, 2, 2, 2, 1, 1, 0, 0, 1, 1, 1, 0, 0)[x]
        if y > 15 - heap and d >= 0:
            return 'b' if y > 16 - heap else 'd'
        if (x, y) in ((4, 8), (4, 9), (5, 9), (5, 10), (5, 11), (12, 6), (12, 7), (11, 8), (11, 9), (11, 10), (12, 11)):
            return 'K'
        if d < 1:
            return 'K'
        tone = 'p'
        for a, v in BANDS:
            if k >= a:
                tone = v
        if side in ('e', 'se') and d < 3 and tone in 'aPp':
            return 'q'
        return tone
    if d < 1:
        return 'Q' if side[:1] == 'n' else 'K'
    if d < 2:
        return 'a' if side[:1] == 'n' or side[-1:] == 'w' else 'q'
    if d < 3:
        return 'p' if side[:1] == 'n' or side[-1:] == 'w' else 'P'
    return bare(x, y)


def bare(x, y, which=0):
    """the top of the stone: pale lines where the layers come out, a dent here and there"""
    marks = ({(3, 4): 'p', (4, 4): 'p', (5, 4): 'p', (6, 3): 'p', (7, 3): 'p', (4, 5): 'q', (5, 5): 'q', (6, 4): 'q', (11, 11): 'p', (12, 11): 'p', (13, 10): 'p', (12, 12): 'q', (13, 11): 'q'},
             {(2, 10): 'p', (3, 10): 'p', (4, 9): 'p', (5, 9): 'p', (6, 9): 'p', (7, 10): 'p', (3, 11): 'q', (4, 10): 'q', (5, 10): 'q', (6, 10): 'q', (11, 3): 'q', (12, 3): 'q', (11, 4): 'p', (12, 4): 'p'},
             {(9, 6): 'q', (10, 6): 'q', (10, 7): 'p'})[which]
    return marks.get((x, y), 'P')


def mound(c, x0, x1, y, high):
    """sand heaped against the foot of something"""
    for x in range(x0, x1 + 1):
        t = (x - x0) / max(1, x1 - x0)
        h = round(high * math.sin(t * math.pi) ** .6)
        for k in range(h):
            c.dot(x, y - k, 'a' if k > h - 3 and t < .6 else 'c' if t > .7 or k == 0 else 'b')
        c.dot(x, y - h, 'd')
    return c


def buried(lean=False):
    """a pillar with sand up to its waist, two wide and three high"""
    c = Canvas(32, 48, DUNES)
    for y in range(6, 44):
        x0 = 9 + ((44 - y) // 6 if lean else 0)
        for k, v in enumerate('KapPPPqqqQK'):
            c.dot(x0 + k, y, 'Q' if y % 9 == 7 and 0 < k < 10 else 'a' if y % 9 == 8 and 0 < k < 4 else v)
    x0 = 9 + (6 if lean else 0)
    c.box(x0 - 3, 2, x0 + 13, 7, 'K', 'p').h_line(x0 - 2, x0 + 12, 3, 'a').h_line(x0 - 2, x0 + 12, 6, 'q')
    return mound(c, 1, 30, 46, 13)


def fallen():
    """a fallen pillar in three drums, half under sand; four wide and two high"""
    c = Canvas(64, 32, DUNES)
    for x0, dy in ((4, 1), (22, 0), (41, 2)):
        for x in range(x0, x0 + 17):
            for y in range(8 + dy, 26 + dy):
                k = y - 8 - dy
                c.dot(x, y, 'K' if k == 0 or x in (x0, x0 + 16) else 'a' if k < 3 else 'p' if k < 6 else 'P' if k < 10 else 'q')
        c.v_line(x0 + 13, 9 + dy, 24 + dy, 'Q').v_line(x0 + 14, 9 + dy, 24 + dy, 'p')
    c.fill(lambda x, y: ((x - 59) / 4) ** 2 + ((y - 19) / 9) ** 2 < 1, lambda x, y: 'K' if ((x - 59) / 3) ** 2 + ((y - 19) / 8) ** 2 > 1 else 'p', (54, 9, 63, 29))
    return mound(c, 0, 63, 30, 9)


def flat_stones():
    """flat stones laid one on another by those who came before: the mark of an exit"""
    c = Canvas(16, 32, DUNES)
    for y, x0, x1, h in ((25, 1, 14, 6), (20, 3, 13, 5), (15, 2, 11, 5), (11, 4, 12, 4), (7, 5, 10, 4), (4, 6, 9, 3)):
        c.box(x0, y, x1, y + h - 1, 'K', 'P').h_line(x0 + 1, x1 - 1, y + 1, 'a').v_line(x1 - 1, y + 1, y + h - 2, 'q')
        if h > 4:
            c.h_line(x0 + 2, x1 - 1, y + h - 2, 'q')
        c.dot(x0, y, 0).dot(x1, y, 0)
    return c


def cactus():
    """an arm on each side, one wide and two high"""
    c = Canvas(16, 32, DUNES)

    def limb(x0, y0, x1, y1):
        c.rect(x0, y0, x1, y1, 'g').v_line(x0, y0 + 1, y1, 'l').v_line(x1, y0 + 1, y1, 'G').dot(x0, y0, 0).dot(x1, y0, 0)
    limb(5, 4, 10, 29)
    c.v_line(7, 5, 28, 'l').v_line(8, 5, 28, 'G')
    limb(1, 11, 3, 18)
    limb(12, 8, 14, 15)
    c.rect(2, 17, 5, 19, 'g').h_line(2, 5, 19, 'G').rect(10, 14, 13, 16, 'g').h_line(10, 13, 16, 'G')
    c.box(6, 2, 9, 4, 'r', 'r').dot(7, 2, 'a')
    c.outline('G')
    return c.h_line(4, 12, 30, 'c').h_line(5, 13, 31, 'c')


def dry_bush():
    c = Canvas(16, 16, DUNES)
    for x0, y0, x1, y1 in ((8, 14, 2, 5), (8, 14, 5, 3), (8, 14, 8, 2), (8, 14, 11, 4), (8, 14, 14, 6), (5, 8, 1, 8), (11, 8, 15, 10), (6, 6, 7, 2)):
        for k in range(13):
            c.dot(round(x0 + (x1 - x0) * k / 12), round(y0 + (y1 - y0) * k / 12), 'Q' if k < 8 else 'e')
    return c.h_line(3, 13, 15, 'c')


def abundance():
    """the way into the ruins: a front of grey-gold stone out of the dune, red bands, a horned mask over the door; seven wide and six high"""
    c = Canvas(112, 96, DUNES)
    c.box(14, 14, 97, 95, 'K', 'P')
    for y in range(15, 95):
        for x in range(15, 97):
            r = (y - 15) // 8
            k = (x + (r % 2) * 8) % 16
            c.dot(x, y, 'q' if (y - 15) % 8 == 7 or k == 15 else 'p' if (y - 15) % 8 == 0 or x < 18 else 'q' if x > 91 else 'P')
    c.box(8, 6, 103, 17, 'K', 'p').h_line(9, 102, 7, 'a').rect(9, 14, 102, 16, 'q')
    for x in range(12, 100, 8):
        c.rect(x, 9, x + 4, 12, 'r').dot(x + 2, 10, 'a')
    c.box(12, 26, 99, 32, 'K', 'r').h_line(13, 98, 27, 'e')
    for x0 in (20, 76):                                     # pillars either side
        for y in range(32, 95):
            for k, v in enumerate('KapPPPPPPPqqqQK'):
                c.dot(x0 + k, y, v)
        c.box(x0 - 2, 32, x0 + 16, 37, 'K', 'p').h_line(x0 - 1, x0 + 15, 33, 'a').box(x0 - 2, 52, x0 + 16, 56, 'K', 'r')
    c.art(40, 14, ['  KK                        KK  ', ' KpK                        KpK ', 'KpPK      KKKKKKKKKKKK      KPqK', 'KpPPK   KKpaaaaaaaaaapKK   KPPqK', 'KqPPPKKKKpppppppppppppPPKKKPPPqK', ' KqPPPPPKprrrrppppprrrrpPKPPPqqK', '  KqqqqKKpKKKKrpppprKKKKPKqqqqK ', '   KKKKK KpKkkKPpppPKkkKPqKKKKK  ',
                   '        KppKKKpPppPpPKKKPPqK    ', '        KpppppPPKKKKPPPPPPqK    ', '        KrpppPKkkkkkkKPPPrqK    ', '         KrpPKkaakkaakKPrqK     ', '          KPKKKKKKKKKKKPqK      ', '           KKqqqqqqqqqqKK       ', '             KKKKKKKKKK         '])
    c.box(40, 48, 71, 95, 'K', 'q').box(44, 52, 67, 95, 'K', 'k')
    for y in (60, 72, 84):
        c.h_line(41, 43, y, 'Q').h_line(68, 70, y, 'Q')
    c.h_line(41, 70, 49, 'a').v_line(41, 49, 94, 'P')
    for y, a in ((80, 6), (84, 4), (88, 2), (92, 0)):       # steps that go down in the dark
        c.rect(45 + a, y, 66 - a, y + 1, 'Q')
    mound(c, 0, 38, 95, 24)
    mound(c, 73, 111, 95, 20)
    return c


def slip():
    """a lip of sand one hops down, one tile"""
    c = Canvas(16, 16, DUNES)
    for x in range(16):
        y = 6 + (0, 0, 1, 1, 1, 1, 0, 0)[x // 2]
        c.dot(x, y - 1, 'a').dot(x, y, 'a').dot(x, y + 1, 'c').dot(x, y + 2, 'd').dot(x, y + 3, 'd').dot(x, y + 4, 'e' if x % 4 else 'd').dot(x, y + 5, 'c')
    return c


def skull():
    """bones of something large"""
    c = Canvas(32, 16, DUNES)
    for x in (12, 17, 22, 27):
        c.v_line(x, 5, 13, 'a').v_line(x + 1, 6, 13, 'd').dot(x - 1, 4, 'a').dot(x - 2, 3, 'a')
    return c.h_line(8, 29, 14, 'd').box(1, 6, 9, 13, 'K', 'a').rect(3, 8, 4, 10, 'k').rect(6, 8, 7, 10, 'k').h_line(2, 8, 12, 'd')


# a caravan's own colours (white.RED's, HOUSE letters) and, in q Q e, three of the sand it stands in
VAN = '343648 fcb0a0 ec6458 f7e29c edca7c dcdce0 f0eee8 b4b4c0 84849a a8dcf0 5c9cc4 b47c48 885444 ffffff d8a65c'.split()


def drift(c, tops, foot):
    """sand blown over the foot of something: tops {x: y} are its heights, joined by straight lines"""
    xs = sorted(tops)
    for x in range(c.w):
        a, b = max([k for k in xs if k <= x], default=xs[0]), min([k for k in xs if k >= x], default=xs[-1])
        y0 = round(tops[a] + (tops[b] - tops[a]) * (.5 - .5 * math.cos(math.pi * (x - a) / max(1, b - a))))
        c.rect(x, foot + 1, x, c.h - 1, 0)
        for y in range(y0, foot + 1):
            c.dot(x, y, 'e' if tops[b] > tops[a] and y < y0 + 2 or y == foot else 'Q' if tops[b] > tops[a] and y < y0 + 6 and (x + y) % 2 else 'q')
    return c


def abundance_sunk():
    """the head of the same front, the sand up to its threshold: seven wide and four high, no way in"""
    c, front = Canvas(112, 64, DUNES), abundance()
    c.px[:] = front.px[:64]
    return mound(mound(mound(c, 34, 78, 63, 7), 2, 40, 63, 17), 68, 110, 63, 23)


def sunk_caravan():
    """a caravan the sand has eaten to its windows, down at one end: six wide and three high (HOUSE letters, bank VAN)"""
    from canvas import Canvas as Any
    from wreck import trailer
    c, van = Any(96, 48), trailer()
    for x in range(80):                                      # it leans: the right end lies deeper
        for y in range(48):
            v = int(van.px[y, x])
            if v:
                c.dot(x + 8, y + round(x * .1) - 1, v)
    c.h_line(12, 40, 6, 'q')
    return drift(c, {0: 45, 7: 38, 14: 29, 26: 31, 40: 37, 52: 33, 66: 27, 80: 24, 88: 34, 95: 45}, 46)


def sunk_load():
    """goods under a blue cover, tied down and let go: two wide and two high (bank VAN)"""
    from canvas import Canvas as Any
    c = Any(32, 32)
    c.fill(lambda x, y: y > 5 + abs(x - 13) ** 1.6 / 14 and 2 <= x <= 28, lambda x, y: 'g' if y < 9 + abs(x - 11) * .5 or x in (7, 8, 19) else 'G')
    for x in (6, 15, 23):
        c.fill(lambda u, y: u == x + (y - 5) // 9 and c.get(u, y), 'v')
    c.outline('K').rect(0, 26, 31, 31, 0)
    return drift(c, {0: 30, 5: 22, 14: 26, 24: 20, 31: 30}, 30)


def fallen_star():
    """the stone that fell: black and pitted, its cracks still red, thrown earth round it; two wide and two high"""
    c = Canvas(32, 32, DUNES)
    c.fill(lambda x, y: ((x - 15.5) / 15.5) ** 2 + ((y - 25) / 6.5) ** 2 < 1, lambda x, y: 'K' if ((x - 15.5) / 14) ** 2 + ((y - 24) / 5) ** 2 > 1 else 'k')
    r = lambda x, y: ((x - 15.5) / (12 + math.sin(x * .9 + y * .5) * .8)) ** 2 + ((y - 15) / (11.5 + math.sin(x * .8) * .9)) ** 2
    c.fill(lambda x, y: r(x, y) < 1, lambda x, y: 'k' if r(x, y) > .84 else 'q' if (x - 11) ** 2 + (y - 9) ** 2 < 7 else 'Q' if (x - 11) ** 2 + (y - 9) ** 2 < 30 else 'k' if x + y > 36 and (x + y) % 2 or x + y > 39 else 'K')
    for x, y in ((9, 15), (18, 8), (21, 17), (13, 20)):      # pits
        c.rect(x, y, x + 2, y + 1, 'k').h_line(x, x + 2, y + 2, 'Q')
    for x, y in ((14, 11), (15, 12), (15, 13), (16, 14), (17, 15), (17, 16), (16, 17), (17, 18), (18, 19), (19, 14), (20, 13), (21, 12), (14, 18), (18, 20), (18, 21)):
        c.dot(x, y, 'r').dot(x + 1, y, 'c' if (x + y) % 3 else 'a')
    for x, y in ((1, 21), (4, 27), (28, 26), (30, 20), (25, 29), (9, 30)):
        c.dot(x, y, 'k').dot(x + 1, y, 'Q')
    return c


def rubble(which=0):
    """broken sandstone in a heap, one tile: MUDSDALE climbs over it"""
    c = Canvas(16, 16, DUNES)
    for x, y, r in (((4, 5, 4), (11, 4, 3.6), (8, 10, 4.4), (2, 12, 2.4), (14, 11, 2.6)), ((5, 11, 4.2), (12, 9, 3.6), (7, 4, 3.4), (13, 3, 2.6), (1, 6, 2)))[which]:
        for v in range(math.floor(y - r), math.ceil(y + r) + 1):
            for u in range(math.floor(x - r), math.ceil(x + r) + 1):
                d = abs(u - x) * .8 + abs(v - y) * .9 if (x + y) % 2 else max(abs(u - x), abs(v - y)) + min(abs(u - x), abs(v - y)) * .35
                if d <= r:
                    c.dot(u, v, 'K' if d > r - 1 else 'a' if v < y - r * .35 and u < x + 1 else 'Q' if v > y + r * .3 else 'p' if u < x + r * .2 else 'q')
    return c


def crystal_stone():
    """a low flat stone with a hollow in it, violet crystals grown up at its back; three wide and three high (crystal.SHARD letters)"""
    import crystal
    c = crystal.cluster(48, 48, [(12, 34, -20, 21, 4, 7), (36, 34, 20, 20, 4, 7), (18, 32, -8, 27, 5, 8), (30, 32, 9, 24, 5, 8), (6, 39, -34, 12, 3, 5), (42, 39, 34, 12, 3, 5)])
    top = lambda x, y: ((x - 23.5) / 18) ** 2 + ((y - 34) / 5.5) ** 2
    c.fill(lambda x, y: abs(x - 23.5) < 18.5 and 34 <= y <= 46 - ((x - 23.5) / 9) ** 2 or top(x, y) < 1, lambda x, y: 'V' if y > 41 or x > 36 else 'v', (4, 28, 43, 47))
    c.fill(lambda x, y: top(x, y) < 1, lambda x, y: 'v' if top(x, y) > .8 and y > 34 else 'w' if y < 33 or x < 14 else 'W')
    c.fill(lambda x, y: ((x - 23.5) / 6) ** 2 + ((y - 34) / 2.2) ** 2 < 1, lambda x, y: 'K' if y < 34 else 'V')
    for x, y in ((12, 40), (13, 41), (13, 42), (27, 39), (27, 40), (28, 41), (28, 42), (28, 43), (35, 39)):
        c.dot(x, y, 'K')
    for x in range(48):                                      # its outline, below only
        ys = [y for y in range(48) if c.get(x, y)]
        if ys and 4 < x < 43:
            c.dot(x, max(ys), 'K')
    return c.v_line(5, 35, 42, 'K').v_line(42, 35, 42, 'K')


STONE = '3c2850 fff6ff f6cdff e694ee b462cd 8b419c ffffff 5a2962 f0e4e4 dcbcb8 94646c 6c4454 58344c 4c2c44 3c2438'.split()
