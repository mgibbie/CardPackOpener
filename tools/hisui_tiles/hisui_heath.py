"""The high heath over the red land: cushions of red and bright green heath, the long wooden stair with its landings, the altar with two bowls, the round floor."""
import math

from build import Layer
from canvas import Canvas
from hisui import E, LEAF, N, ROCK, S, W, around, but, tile
from hisui_houses import HOUSE
from hisui_mire import LAND

HEATH = but(LAND, leaf={1: 'a4b45c', 2: '68843c', 3: '446038', 4: '2c4034'}, rock={6: '74d8c4', 7: '2c8c84'})         # dark-green trees; 6 and 7 of the rock are the stones in the bowls
_ = HEATH['leaf']
EMBER = ['f0906c', 'd0504c', '983444', '5c2838', *_[4:8], 'ffe4c8', 'f8b070', _[10], *_[11:]]                       # the bank `ember`: red heath, red trees
BRIGHT = ['dcec6c', 'a4d04c', '64a044', '3c6838', *_[4:8], 'fffce0', 'f0c8dc', _[10], *_[11:]]                       # the bank `bright`: green heath


CUSHIONS = ((3, 3, 4.6), (11, 5, 5.4), (15, 11, 3.6), (5, 11, 5.6), (12, 14, 4)), ((13, 2, 4.4), (5, 4, 5.6), (1, 10, 3.6), (11, 10, 5.2), (4, 14, 4.2))
SMALL = (4, 5, 2.8), (12, 4, 2.4), (13, 10, 2.6), (3, 12, 2.4), (9, 12, 2.8)                                      # between them at a rim


def cushion(kind=0, near=255):
    """Cushions of heath grown into each other, a little red earth between them; small bells on them. Their feet run on over the tile's four sides. At a
    rim only whole cushions are drawn, small ones between them, so that a patch ends in round tufts and not in a line"""
    c = Canvas(16, 16, LEAF)
    side = {(0, 0): 1, (-1, 0): near & W, (1, 0): near & E, (0, -1): near & N, (0, 1): near & S, (1, -1): near & 16, (1, 1): near & 32, (-1, 1): near & 64, (-1, -1): near & 128}

    def fits(i, j, cx, cy, r):
        """is it there: its tile is of the heath, and so are those it would hang over"""
        if not side[i, j]:
            return False
        if (i, j) != (0, 0):
            return True
        return (side[-1, 0] or cx - r > -.8) and (side[1, 0] or cx + r < 16) and (side[0, -1] or cy - r * .8 > -.8) and (side[0, 1] or cy + r * .8 < 16)
    for small, rows in ((True, SMALL if near != 255 else ()), (False, CUSHIONS[kind])):
        for cx, cy, r in rows:
            for i, j in side:
                if not fits(i, j, cx, cy, r) or small and (i, j) != (0, 0):
                    continue
                for v in range(-6, 7):
                    for q in range(-6, 7):
                        x, y = cx + q + i * 16, cy + v + j * 16
                        f, d = q / r * .55 + v / r * .95, math.hypot(q / r, v / (r * .8))
                        if d <= 1 and 0 <= x < 16 and 0 <= y < 16:
                            c.dot(x, y, 'D' if d > .74 and f > .3 else 'l' if f < -.6 else 'L' if f < 0 else 'd')
                for q, v in ((-2, 0), (1, -2), (2, 1))[:1 if small else 3]:
                    x, y = cx + q + small + i * 16, cy + v + j * 16
                    if 0 <= x < 16 and 0 <= y < 16:
                        c.dot(x, y, '*' if q < 2 else 'y')
    return c


def put_heath(s):
    """two letters, one drawing; their rims are round cushions"""
    def draw(near):
        c = cushion(0, near)
        for y in range(16):                                                 # a shade on the earth under what stands at the rim
            for x in range(16):
                if near != 255 and not c.px[y, x] and y and c.px[y - 1, x] and c.px[y - 1, x] != LEAF['D']:
                    c.dot(x, y, 'D')
        return c
    for c, name, bank in (('r', 'red heath', 'ember'), ('g', 'bright green heath', 'bright')):
        s.letters[c] = {'name': name, **around(lambda near: s.cell([Layer(draw(near), bank)], 0, 0, s.grounds['lawn'], False, 2)), 'joins': '',
                        'rare': [s.ground_tile([Layer(cushion(1), bank)], 2, 'lawn')]}


def deck(x, y, near, joint=False):
    """a landing of planks from west to east, a beam round it, its near side on posts"""
    if not near & S and y > 7:
        return 'K' if y in (8, 15) else 'T' if y == 9 else 't' if y == 10 else 'u' if y == 11 else ('K' if x % 16 in (5, 10) else 'T' if x % 16 == 6 else 't' if x % 16 in (7, 8, 9) else 'K')
    if not near & N and y < 4:
        return 'KTtu'[y]
    if not near & W and x < 5:
        return 'KTttu'[x]
    if not near & E and x > 10:
        return 'uTttK'[x - 11]
    k, row = y % 8, y // 8
    if k == 7:
        return 'u'
    if joint and row and x == 12:
        return 'u'
    if joint and row and x in (10, 14) and k == 3:
        return 't'
    return 'g' if k == 0 or (k, x) in GRAIN[row] else 'G'


GRAIN = ({(2, x) for x in (8, 9, 10, 11)} | {(5, x) for x in (12, 13, 14)}, {(3, x) for x in (2, 3, 4, 5)} | {(5, x) for x in (6, 7, 8)})


def put_deck(s, c='=', bank='house'):
    s.letters[c] = {'name': 'landing of planks', **around(lambda near: s.cell([Layer(tile(near, deck, HOUSE), bank)], 0, 0, s.grounds['lawn'])), 'joins': 'S',
                    'rare': [s.ground_tile([Layer(tile(255, lambda x, y, n: deck(x, y, n, True), HOUSE), bank)], 0, 'lawn')]}
    del s.letters[c]['inner'], s.letters[c]['thin']
    s.grounds['planks'] = s.meta[s.letters[c]['blob'][4] - 512][:4]


def flight(long=6, wide=6):
    """A flight of wooden steps, N up, S down, a rail at both sides; every row of tiles is the same, so flights stand on each other"""
    w, h = wide * 16, long * 16
    c = Canvas(w, h, HOUSE)
    for y in range(h):
        k = y % 8
        for x in range(8, w // 2):
            c.dot(x, y, 'GGggTuuK'[k])
        for x, i in enumerate('.KtTTtuK'):                              # the beam at the side, a rail on it
            if x:
                c.dot(x, y, i)
        if y % 16 in range(2, 10):                                      # posts with a cap
            for x, i in enumerate({2: '.KKKKKK.', 3: 'KgGGGgtK', 4: 'KgGGGgtK', 5: 'KKKKKKKK'}.get(y % 16, '.KtTTtuK')):
                if i != '.':
                    c.dot(x, y, i)
    c.px[:, w // 2:] = c.px[:, w // 2 - 1::-1]
    return c


def altar():
    """a long grey table of stone, a ring cut in its front; on both its ends a bowl with blue-green stones, 5 x 3"""
    c = Canvas(80, 48, ROCK)
    c.box(2, 40, 44, 47, 'K', 't').h_line(3, 39, 41, 's').h_line(3, 39, 46, 'v')                     # the step under it
    c.box(8, 24, 44, 41, 'K', 't')
    for x in (9, 10):
        c.v_line(x, 25, 40, 's')
    c.box(20, 27, 44, 38, 'v', 'u').h_line(21, 39, 38, 't')
    c.box(4, 15, 44, 25, 'K', 's').h_line(5, 39, 16, '*').h_line(5, 39, 17, '*').h_line(5, 39, 22, 'v').rect(5, 23, 39, 24, 't')
    for a in range(60):
        v = a / 60 * math.tau
        c.dot(round(39.5 + 4.4 * math.cos(v)), round(32.5 + 4.4 * math.sin(v)), 'K')
    c.rect(38, 31, 39, 34, 'M')
    for y in range(6, 19):                                              # a bowl
        r = {6: 9, 7: 10, 8: 10, 9: 10, 10: 10, 11: 9, 12: 9, 13: 8, 14: 7, 15: 5, 16: 4, 17: 5, 18: 5}[y]
        for x in range(15 - r, 15 + r + 1):
            c.dot(x, y, 'K' if abs(x - 15) == r or y == 18 else '*' if y == 7 else 's' if x < 13 else 't' if x < 18 else 'u' if x < 21 else 'v')
    for x, y, r in ((10, 5, 3), (19, 5, 3), (15, 4, 4), (12, 7, 2), (17, 7, 2)):        # the stones
        for q in range(-r, r + 1):
            for v in range(-r + 1, r):
                d = math.hypot(q, v * 1.2) / r
                if d <= 1 and 0 <= y + v < 9:
                    c.dot(x + q, y + v, 'K' if d > .82 and r > 2 else '*' if q == -1 and v == -1 else 'm' if q + v < 1 else 'M')
    c.px[:, 40:] = c.px[:, 39::-1]
    return c


def round_floor(wide=14):
    """a perfect circle of pale stone, flat: a kerb of cut stones, a ring half-way, eight rays, a flower of eight leaves in the middle. Its four quarters are alike"""
    n = wide * 8
    c, r1 = Canvas(n * 2, n * 2, ROCK), n - 1
    for y in range(n):
        for x in range(n):
            a, b = n - .5 - x, n - .5 - y
            d, v = math.hypot(a, b), math.atan2(b, a)
            if d > r1:
                continue
            m = lambda k: abs((v * k / math.pi + .5) % 1 - .5) * math.pi / k * d            # how far to the next of k rays in a half turn
            if d > r1 - 1.2:
                k = 'K'
            elif d > r1 - 3:
                k = '*'
            elif d > r1 - 12:
                k = 'v' if m(32) < .5 else 's'
            elif d > r1 - 14:
                k = 'v' if d > r1 - 13 else 'u'
            elif 62 < d < 69:
                k = 'u' if d < 63 or d > 68 else 't'
            elif 69 <= d and m(8) < .6:
                k = 'u'
            elif 28 < d < 29.4:
                k = 'u'
            elif d < 24:
                k = 'v' if 5 < d < 24 * abs(math.cos(4 * v)) ** .6 and d > 24 * abs(math.cos(4 * v)) ** .6 - 1.6 else 't' if d < 24 * abs(math.cos(4 * v)) ** .6 else 's'
                k = 'v' if d < 5 and d > 3.4 else 'M' if d <= 3.4 else k
            else:
                k = 's'
            c.dot(x, y, k)
    c.px[:, n:] = c.px[:, n - 1::-1]
    c.px[n:] = c.px[n - 1::-1]
    return c
