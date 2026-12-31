"""AlolaShop: the malasada shop with its glass counter and tables for two, the surf shops with boards along the wall and wet feet on the
floor, and the three teachers' huts beside them (hammock, photographs of waves, wheel of prizes)."""
import math

import in_rooms as home
import inside as i
import town_rooms as t
from canvas import Canvas
from inside import AGAINST, COUNTER, FIT, FREE, FREE3, GEAR, SEA, WALL, block, disc, ellipse

SUGAR = '6a3a52 ffffff fff4ea fbdcd4 f3a7a0 d9707c a94c66 74334f fdf0dc f8e2c4 eccba4 dccbc6 d6c0b2 cbac9c ffd45e'


def sugar_top(x, y):
    """cream with thin stripes of pink"""
    return 'v' if x % 8 in (2, 3) else 'w'


def sugar_low(x, y):
    if y > 12:
        return {13: 'd', 14: 'D', 15: 'K'}[y]
    if y == 0:
        return '*'
    # round scallops, like the edge of an awning
    u = abs(x % 8 - 3.5)
    return 'l' if y < 5 + (3 - u if u < 3 else 0) else 'm'


def sugar_floor(x, y):
    """tiles laid as a draughts board of cream and biscuit, by eight"""
    if x % 8 == 7 or y % 8 == 7:
        return 'f'
    return 'b' if (x // 8 + y // 8) % 2 else 'a'


def malasada(c, x, y, k=0, big=False):
    """a round sugared cake; FIT"""
    if big:
        disc(c, x, y, 8, 6.4, 'l').fill(lambda a, b: ellipse(x, y, 8, 6.4)(a, b) and b > y + 1 + (a % 3 == 0), 'm').fill(lambda a, b: ellipse(x, y, 8, 6.4)(a, b) and b > y + 4, 'd')
        for a, b in ((-5, -2), (-2, -4), (1, -2), (4, -3), (6, 0), (-6, 1), (-1, 0), (3, 1)):
            c.h_line(x + a, x + a + 1, y + b, '*')
        return c
    a, b = ('lm', 'Yd', 'rR', 'vl')[k % 4]
    c.art(x, y, ['  KKKK  ', ' KaaaaK ', 'Ka*a*aaK', 'Kaa*aabK', 'KbbbbbbK', ' KKKKKK '].__class__(r.replace('a', a).replace('b', b) for r in ['  KKKK  ', ' KaaaaK ', 'Ka*a*aaK', 'Kaa*aabK', 'KbbbbbbK', ' KKKKKK ']))
    return c


def glass_counter():
    """a glass counter of malasadas, six wide: the case above the clerk's row, the front below; FIT"""
    c, e = Canvas(96, 32, FIT), 95
    c.box(0, 2, e, 31, 'K', 'w').rect(1, 3, e - 1, 4, '*').rect(2, 6, e - 2, 20, 'v').h_line(1, e - 1, 5, 'K')
    for y, off in ((7, 0), (14, 1)):
        c.h_line(2, e - 2, y + 6, 'g')
        for k in range(10):
            malasada(c, 3 + k * 9, y, (k // 2 + off * 2) % 4)
    for x in range(10, 90, 26):                # the light on the glass
        for k in range(12):
            c.dot(x + 12 - k, 7 + k, '*').dot(x + 13 - k, 7 + k, '*') if k % 6 < 4 else None
    c.h_line(1, e - 1, 21, 'K').rect(1, 22, e - 1, 30, 'r').h_line(1, e - 1, 22, 'w').h_line(1, e - 1, 30, 'R')
    for x in range(4, e - 4, 8):
        c.rect(x, 23, x + 3, 29, 'w')
    return c


def till_end():
    """the end of the counter with the till, two wide; FIT"""
    c = Canvas(32, 32, FIT)
    c.box(0, 13, 31, 31, 'K', 'l').h_line(1, 30, 14, 'w').h_line(1, 30, 20, 'm').h_line(1, 30, 21, 'K').rect(1, 22, 30, 30, 'r').h_line(1, 30, 30, 'R')
    for x in range(4, 28, 8):
        c.rect(x, 23, x + 3, 29, 'w')
    c.box(7, 3, 23, 17, 'K', 'g').h_line(8, 22, 4, '*').box(9, 6, 21, 10, 'K', 'y').art(9, 12, ['KyKyKyKyKyKyK', 'yKyKyKyKyKyKy'])
    return c


def menu():
    """the board over the counter: one great malasada and the prices, four wide; FIT"""
    c = Canvas(64, 32, FIT)
    c.box(1, 6, 62, 29, 'K', 'd').h_line(2, 61, 7, 'l').box(3, 9, 60, 27, 'K', 'u')
    malasada(c, 14, 18, big=True)
    for k, y in enumerate((12, 16, 20, 24)):
        c.h_line(28, 40 - k % 2 * 4, y, 'w').h_line(28, 38 - k % 3, y + 1, 'w').rect(50, y, 55, y + 1, 'y')
        for x in range(43, 49, 2):
            c.dot(x, y + 1, 'l')
    return c


def fryer():
    """a pan of oil with cakes in it, two wide and three high; GEAR"""
    c = Canvas(32, 48, GEAR)
    c.box(3, 4, 28, 16, 'K', 'g').h_line(4, 27, 5, '*').h_line(4, 27, 15, 'G').rect(8, 8, 23, 9, 'G').rect(8, 11, 23, 12, 'G')
    block(c, 1, 23, 30, 46, 36, 'w', 'g', 'G', edge='*')
    c.box(4, 26, 27, 34, 'K', 'Y').rect(5, 27, 26, 28, 'o')
    for x, y in ((8, 30), (15, 31), (22, 30)):
        c.fill(ellipse(x, y, 3, 2.2), 'o').fill(ellipse(x - .4, y - .6, 2.2, 1.4), 'y')
    for x in (12, 19):
        for y in range(17, 25):
            c.dot(x + round(math.sin(y)), y, 'w')
    c.box(5, 39, 9, 42, 'K', 'r').box(13, 39, 17, 42, 'K', 'y').h_line(20, 27, 41, 'G')
    return c


def table_for_two():
    """a round table with a cloth, two malasadas on it and a chair on each side, four wide and two high; FIT"""
    c = Canvas(64, 32, FIT)
    c.paste(t.side_chair(), 1, 12).paste(t.flipped(t.side_chair()), 47, 12)
    c.fill(lambda x, y: 10 <= y <= 25 and abs(x - 31.5) <= 14 - (y - 14) * .1, 'K').fill(lambda x, y: 11 <= y <= 24 and abs(x - 31.5) <= 13 - (y - 14) * .1, 'R')
    c.fill(lambda x, y: 11 <= y <= 24 and abs(x - 31.5) <= 13 - (y - 14) * .1 and (x + 1) % 6 < 3, 'r')
    disc(c, 31.5, 11, 15, 8, 'w').fill(lambda x, y: ellipse(31.5, 11, 15, 8)(x, y) and not ellipse(31.5, 9.6, 14, 7)(x, y), 'v')
    c.rect(29, 26, 34, 29, 'd').box(27, 28, 36, 30, 'K', 'm')
    for x in (19, 34):
        c.fill(ellipse(x + 4, 11, 5.4, 3.6), 'g').fill(ellipse(x + 4, 10.6, 4.6, 2.8), '*')
        malasada(c, x, 6, x // 20)
    return c


def boards():
    """surfboards along the wall, five wide and three high; SEA"""
    c = Canvas(80, 48, SEA)
    c.box(0, 15, 79, 18, 'K', 'm').h_line(1, 78, 16, 'l')
    for k, (x, y, h, a, b, s) in enumerate(((3, 6, 38, 't', 'T', '*'), (18, 2, 42, 'y', 'Y', 'T'), (34, 5, 39, '*', 'v', 'b'), (49, 1, 43, 'c', 'b', '*'), (65, 7, 37, 'Y', 'm', '*'))):
        i.surfboard(c, x, y, h, a, b, s, 11)
    return c.box(0, 40, 79, 46, 'K', 'm').h_line(1, 78, 41, 'l').h_line(1, 78, 45, 'd')


def footprints():
    """wet feet that come in from the sea, one wide and two high, walked on; SEA: no line round them"""
    c = Canvas(16, 32, SEA)
    for x, y in ((3, 18), (9, 3)):
        c.fill(ellipse(x + 1.5, y + 7, 1.8, 2.2), 'b').fill(ellipse(x + 1.7, y + 2.6, 2.4, 2.4), 'b').dot(x + 1, y + 2, 'c').dot(x + 1, y + 3, 'c').dot(x + 1, y + 7, 'c')
        for u, v in ((-1, 0), (1, -1), (3, -1), (4, 1)):
            c.dot(x + u, y + v, 'b')
    return c.h_line(11, 13, 15, 'b').h_line(2, 3, 14, 'c')


def surf_counter():
    """a counter with a front of split canes, three wide; SEA"""
    c, e = Canvas(48, 32, SEA), 47
    c.box(0, 13, e, 31, 'K', 'l').h_line(1, e - 1, 14, 'v').h_line(1, e - 1, 19, 'm').h_line(1, e - 1, 20, 'K')
    for x in range(1, e):
        c.v_line(x, 21, 30, 'mlld'[x % 4])
    return c.h_line(1, e - 1, 25, 'T').h_line(1, e - 1, 26, 't')


def waves_photo(n=0):
    """a photograph of a great wave with somebody on it, three wide; SEA"""
    c = Canvas(48, 32, SEA)
    c.box(2, 5, 45, 30, 'K', 'l').box(4, 7, 43, 28, 'K', 'c')
    rise = lambda x: 24 - 15 * math.exp(-((x - 14) / 9) ** 2) if x < 16 else 24 - 15 * math.exp(-((x - 16) / 14) ** 2)
    c.fill(lambda x, y: 5 <= x <= 42 and y <= 27 and y >= rise(x), 'b').fill(lambda x, y: 5 <= x <= 42 and y <= 27 and rise(x) + 5 + (x % 5) < y, 'T')
    c.fill(lambda x, y: 5 <= x <= 42 and rise(x) - 2 <= y <= rise(x), '*').fill(lambda x, y: 6 <= x <= 16 and y > 11 and ellipse(12, 16, 6, 5)(x, y) and not ellipse(10, 18, 5, 5)(x, y), '*')
    for x in range(5, 43):
        c.dot(x, 27, '*' if x % 3 else 'c')
    c.h_line(27, 34, 18, 'Y').h_line(28, 33, 19, 'l')
    return c.art(29, 12, [' DD ', ' ll ', 'lDDl', ' DD ', 'l  l', 'l  l'])


def wheel():
    """a wheel of prizes on a stand, three wide and three high; GEAR"""
    c = Canvas(48, 48, GEAR)
    c.box(21, 34, 26, 45, 'K', 'o').box(11, 42, 36, 46, 'K', 'o').h_line(12, 35, 43, 'Y')
    cx, cy = 23.5, 20.5
    disc(c, cx, cy, 18.6, 18.6, 'Y', 'K')
    def slice_(x, y):
        k = int((math.degrees(math.atan2(y - cy, x - cx)) + 360 + 22.5) % 360 // 45)
        return 'rwbynwco'[k]
    c.fill(ellipse(cx, cy, 16, 16), slice_)
    for k in range(8):
        a = math.radians(k * 45 + 22.5)
        for r in range(5, 16):
            c.dot(round(cx + r * math.cos(a)), round(cy + r * math.sin(a)), 'K')
        c.rect(round(cx + 17 * math.cos(a)), round(cy + 17 * math.sin(a)), round(cx + 17 * math.cos(a)) + 0, round(cy + 17 * math.sin(a)), '*')
    disc(c, cx, cy, 4, 4, 'y').dot(22, 19, '*').dot(23, 19, '*')
    return c.art(20, 0, ['KKKKKKKK', 'KrrrrrRK', ' KrrrRK ', '  KrRK  ', '   KK   '])


def best_times():
    """the best times on a slate beside a painted board, three wide; SEA"""
    c = Canvas(48, 32, SEA)
    c.box(1, 5, 46, 30, 'K', 'l').box(3, 7, 44, 28, 'K', 'U')
    c.art(6, 9, ['  Y  ', ' YYY ', 'YYYYY', ' YYY '])
    c.h_line(15, 30, 10, '*').h_line(15, 30, 11, 'v')
    for k, y in enumerate((15, 19, 23)):
        c.rect(6, y, 8, y + 2, 'YvD'[k]).h_line(12, 24 - k * 2, y + 1, '*')
        for x in (30, 33, 37, 40):
            c.rect(x, y, x + 1, y + 2, 't')
        c.dot(35, y, 't').dot(35, y + 2, 't')
    return c


def shirts():
    """a rail with shirts and shorts, three wide and two high; SEA"""
    c = Canvas(48, 32, SEA)
    c.box(1, 5, 3, 29, 'K', 'v').box(44, 5, 46, 29, 'K', 'v').box(1, 4, 46, 6, 'K', 'v')
    for x, a, b in ((5, 't', '*'), (15, 'Y', '*'), (25, 'b', 'c'), (35, 'y', 'T')):
        c.dot(x + 4, 7, 'K').art(x - 1, 8, [r.replace('a', a).replace('b', b) for r in ('  KKKKKK  ', ' KaaKKaaK ', 'KaaaaaaaaK', 'KaKabaaKaK', ' KKaaabKK ', '  KbaaaK  ', '  KaabaK  ', '  KaaaaK  ', '  KabaaK  ', '  KKKKKK  ')])
        c.box(x, 19, x + 7, 26, 'K', b if b != '*' else a).v_line(x + 4, 22, 26, 'K')
    return c


def make(general):
    del general
    r = i.room('gTileset_AlolaShop', {'boards': ('W', '.')}, ('fit', 'sea'), {'sugar': SUGAR})
    r.look('sugar', 'sugar', 'C', '_', sugar_top, sugar_low, sugar_floor, names=('cream with pink stripes and scallops', 'tiles of cream and biscuit'))
    looks = ['boards', 'sugar']
    r.rug('r', 'plaited mat', 'mat', 'sea', SEA, i.woven('y', 'l', 'T', 't'), {'y': 'l', 'l': 'm'})
    r.mat('fit', 'boards'), r.mat('fit', 'sugar', 'mat on sugar')
    r.stairs('fit', ['boards'])
    front = lambda w: {(x, 1): COUNTER for x in range(w)}
    r.drawn('glass counter', glass_counter(), 'fit', ('floor', 'open'), ['sugar'], over=(0,), behaviour=front(6), solid=[[0] * 6, [1] * 6])
    r.drawn('till', till_end(), 'fit', ('floor', 'open'), ['sugar'], over=(0,), behaviour=front(2), solid=[[0, 0], [1, 1]])
    r.drawn('malasada board', menu(), 'fit', WALL, ['sugar'])
    r.drawn('fryer', fryer(), 'gear', AGAINST, ['sugar'])
    r.drawn('table for two', table_for_two(), 'fit', FREE, ['sugar'], solid=[[0, 1, 1, 0], [0, 1, 1, 0]])
    r.drawn('surfboards', boards(), 'sea', AGAINST, ['boards'])
    r.drawn('wet feet', footprints(), 'sea', FREE, ['boards', 'mat'], shade=False, solid=[[0], [0]])
    r.drawn('surf counter', surf_counter(), 'sea', FREE, ['boards'], over=(0,), behaviour=front(3), solid=[[0] * 3, [1] * 3])
    r.drawn('photograph of a wave', waves_photo(), 'sea', WALL, ['boards'])
    r.drawn('wheel of prizes', wheel(), 'gear', FREE3, ['boards'], over=(0,))
    r.drawn('best times', best_times(), 'sea', WALL, ['boards'])
    r.drawn('rail of shirts', shirts(), 'sea', FREE, ['boards'])
    r.drawn('hammock', home.hammock(), 'fit', FREE, ['boards'])
    i.common(r, looks, only=('sea window', 'window', 'flowers', 'stool'))
    return r.s, ('Two looks: W . boards (surf shops and the teachers\' huts), C _ cream with pink scallops (malasada shop). "glass counter" 6x2 and "till" 2x2 stand side by '
                 'side: their first row is drawn over the clerk\'s legs, the second is the counter (0x80); "surf counter" 3x2 the same. "surfboards" 5x3 against the wall, "wet feet" 1x2 '
                 'are walked on and may be set one after another from the mat; "table for two" 4x2: one sits on the outer tiles. "wheel of prizes" 3x3, "hammock" 4x2, '
                 '"photograph of a wave" and "best times" 3x2 on the wall. r plaited mat.')
