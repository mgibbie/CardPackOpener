"""What Alola's rooms share: their walls and floors, and the furniture of houses by the sea. The room itself is tools/kalos_tiles/town_rooms.

Things are drawn in three alphabets: FIT (wood, a red cloth, gold, metal), GEAR (glass, screens, bright small things) and SEA (the same
wood with a teal cloth, sky, water and sand). A room's look has a palette of its own in ROOM.
"""
import math

import town_rooms as t
from canvas import Canvas
from town_rooms import AGAINST, COUNTER, FIT, FREE, FREE3, GEAR, LOW, OUT, ROOM, WALL, WAY, ellipse  # noqa: F401  (the sets take them from here)

# K line  * w v white cloth  l m d D wood  t T U teal cloth  c b sky and sea  y Y sand and gold
SEA = {c: i for i, c in enumerate(' K*wvlmdDtTUcbyY')}

LOOKS = {
    # canes over dark boards, a floor of honey boards
    'boards': '4a3344 fff8e6 ecdcae d2bb84 a8714a 875438 693d31 4b2c2f e4bd80 d6a96b b98a54 c29c6c b28a5a 966f49 58a89c',
    # white plaster, a pale floor of stone
    'white': '56648a ffffff f2f6fa dbe4ee ffffff e8eef4 cdd8e4 a4b3c8 f6f2ec ebe5df d2ccca d9d6da cfcbd2 b6b4c0 e8bc5a',
    # paper screens in a dark frame, straw mats
    'straw': '463a3e fffaea f3e8cb ddcea6 a87a52 80553c 603e34 452e2e d2ce92 c3bd7e 8e965a b0ad7a a39e6c 757b4e c85a4a',
    # whitewashed stone, slabs
    'stone': '4a5876 ffffff eef0ee d3d9de d5d2cc b4b4b8 9094a2 6c7288 cfc6b6 c0b5a5 a0968c a9a29c 9c948f 7f7a7c 4f9ac0'}
WOOD = {
    'fit': '4a3344 ffffff f6eed8 dccfae e8bf7c c8935a 98643f 65403a ee8468 cc5248 9a3a44 ffe67b e0a63e d0d2d8 8a90a2',
    'sea': '3e3a54 ffffff eef2ec cfd9d6 e4bb7a c08b56 906042 5e3f3e 7cd2be 3fa698 2a7682 bfeaf6 5ab2e2 fae5a2 e6b04c',
    'yellow': '4a3344 ffffff f6eed8 dccfae e8bf7c c8935a 98643f 65403a ffe067 f2b832 c07f28 fff3a8 e0a63e d0d2d8 8a90a2',
    'green': '46384a ffffff f6eed8 dccfae e8bf7c c8935a 98643f 65403a a6d07a 6aa656 437550 ffe67b e0a63e d0d2d8 8a90a2'}


# ---- walls and floors, 16 by 16 in ROOM

def boards_top(x, y):
    """canes side by side, bound with a cord"""
    if y in (8, 9):
        return 'm' if y == 9 or x % 4 == 3 else 'l'
    u, k = x % 4, x // 4
    return 'v' if u == 3 or y == (14, 11, 15, 12)[k] and y > 9 else '*' if u == 0 and (y + k * 3) % 8 < 5 else 'w'


def boards_low(x, y):
    if y == 0:
        return 'l'
    if y in (1, 13):
        return 'K'
    if y > 13:
        return 'd' if y == 14 else 'K'
    return 'd' if x % 8 == 7 else 'l' if x % 8 == 0 else 'm'


def boards_floor(x, y):
    row, v = divmod(y, 8)
    if v == 7 or row and x == 11:
        return 'f'
    u = (x + row * 7) % 16
    return 'b' if v == 2 and 6 < u < 12 or v == 5 and u in (1, 2, 3) or v == 6 else 'a'


def white_top(x, y):
    return 'v' if y == 7 else 'w'


def white_low(x, y):
    if y < 3:
        return 'w'
    if y in (3, 13):
        return 'd' if y == 3 else 'D'
    if y > 13:
        return 'K' if y == 15 else 'm'
    u = x % 8
    return 'D' if u == 1 and 5 < y < 11 or y == 5 and 1 <= u <= 6 else '*' if (u == 6 or y == 11) and 5 < y < 12 and u else 'm'


def white_floor(x, y):
    if x == 15 or y == 15:
        return 'f'
    return 'a' if (x < 15 and y < 1 or x < 1) else 'b' if (x + y) % 16 in (5, 6) and 3 < x < 12 else 'a'


def straw_top(x, y):
    if x in (0, 15) or y == 14:
        return 'd' if x == 15 else 'm'
    if x in (5, 10):
        return 'v'
    return '*' if y > 7 else 'w'


def straw_low(x, y):
    if x in (0, 15):
        return 'd' if x == 15 else 'm'
    if y > 12:
        return {13: 'l', 14: 'd', 15: 'K'}[y]
    if y == 6 or x in (5, 10):
        return 'v'
    return '*' if y < 6 else 'w'


def straw_floor(x, y):
    if y > 13:
        return 'f'
    return 'b' if y % 2 else 'a' if (x + y * 3) % 8 else 'b'


def stone_top(x, y):
    u = (x + (y // 8) * 8) % 16
    return 'v' if y % 8 == 7 or u == 15 else '*' if y % 8 == 0 else 'w'


def stone_low(x, y):
    if y > 12:
        return {13: 'l', 14: 'd', 15: 'K'}[y]
    return stone_top(x, y)


def stone_floor(x, y):
    if y == 15 or x == 15:
        return 'f'
    return 'b' if (x * 5 + y * 3) % 31 == 0 or y == 14 or x == 14 else 'a'


PATTERNS = {'boards': (boards_top, boards_low, boards_floor, ('canes over dark boards', 'honey boards')),
            'white': (white_top, white_low, white_floor, ('white plaster', 'pale stone floor')),
            'straw': (straw_top, straw_low, straw_floor, ('paper screens in a dark frame', 'straw mats')),
            'stone': (stone_top, stone_low, stone_floor, ('whitewashed stone', 'stone slabs'))}


class Rooms(t.Rooms):
    def __init__(self, name, banks):
        super().__init__(name, banks)
        self.s.room = self                                      # mixes.py lays its things over its other grounds, shadows and all


def room(name, looks, extra=(), more=None):
    """looks: {look: (wall letter, floor letter)}; extra: names out of WOOD; more: {bank: colours}"""
    banks = {k: LOOKS[k] for k in looks}
    banks.update({k: WOOD[k] for k in extra})
    banks.update(more or {})
    r = Rooms(name, banks)
    for k, (wall, floor) in looks.items():
        top, low, under, names = PATTERNS[k]
        r.look(k, k, wall, floor, top, low, under, names=names)
    return r


def woven(body, dark, line, edge):
    """a mat of plaited leaves with a border"""
    def colour(x, y, near):
        d = t.depth(x, y, near)[0]
        if d == 0:
            return 'K'
        if d < 3:
            return edge
        if d == 3:
            return line
        return dark if (x + y) % 8 == 0 or (x - y) % 8 == 0 else body
    return colour


# ---- shapes

def block(c, x0, y0, x1, y1, split, top='l', front='m', low='d', line='K', edge=None):
    """a thing with a top and a front: its top runs down to row `split`"""
    c.box(x0, y0, x1, y1, line, front).rect(x0 + 1, y0 + 1, x1 - 1, split, top)
    if edge:
        c.h_line(x0 + 1, x1 - 1, y0 + 1, edge)
    return c.h_line(x0 + 1, x1 - 1, split + 1, low).h_line(x0 + 1, x1 - 1, y1 - 1, low)


def disc(c, cx, cy, rx, ry, colour, line='K'):
    c.fill(ellipse(cx, cy, rx + 1, ry + 1), line)
    return c.fill(ellipse(cx, cy, rx, ry), colour)


def sea_view(c, x0, y0, x1, y1, palm=True):
    """sky, water and a strip of sand, in SEA"""
    mid = y0 + (y1 - y0) * 5 // 9
    c.rect(x0, y0, x1, mid, 'c').rect(x0, mid + 1, x1, y1, 'b').h_line(x0, x1, mid + 1, 'T')
    for x in range(x0, x1 + 1):
        s = y1 - 2 + round(math.sin(x / 5) * 1.2)
        c.v_line(x, s, y1, 'y').dot(x, s - 1, '*')
    for a, b, n in ((x0 + 3, mid + 4, 4), (x1 - 9, mid + 3, 5), (x0 + (x1 - x0) // 2, mid + 6, 4)):
        c.h_line(a, min(a + n, x1), b, 'c')
    a = x0 + (x1 - x0) // 4
    if x1 - x0 < 14:
        return c.h_line(x0 + 1, x0 + 4, y0 + 4, '*').h_line(x0 + 2, x0 + 3, y0 + 3, '*')
    c.h_line(a, a + 7, y0 + 3, '*').h_line(a + 2, a + 5, y0 + 2, '*').h_line(a - 2, a + 9, y0 + 4, '*')
    if palm:
        x = x1 - 6
        for k in range(8):
            c.dot(x + k // 4, y1 - 2 - k, 'D').dot(x + 1 + k // 4, y1 - 2 - k, 'd')
        c.art(x - 3, y1 - 14, [' UU UU ', 'UTTUTTU', 'UTUTUTU', 'U TTT U', '  U U  '])
    return c


def sea_window(n=3):
    """a wide window on the sea, n wide and two high; SEA"""
    c = Canvas(n * 16, 32, SEA)
    e = n * 16 - 1
    c.box(1, 8, e - 1, 28, 'K', 'l').box(3, 10, e - 3, 25, 'K')
    sea_view(c, 4, 11, e - 4, 24)
    for k in range(1, n):
        x = k * (e + 1) // n
        c.rect(x - 1, 10, x, 25, 'l').v_line(x + 1, 11, 24, 'd')
    c.rect(1, 26, e - 1, 27, 'l').h_line(1, e - 1, 28, 'd').h_line(1, e - 1, 29, 'K')
    return c


def window():
    """a small window with a shutter pushed up, one wide; SEA"""
    c = Canvas(16, 32, SEA)
    c.box(1, 9, 14, 27, 'K', 'l').box(3, 11, 12, 24, 'K')
    return sea_view(c, 4, 12, 11, 23, False).h_line(4, 11, 12, 'b').h_line(1, 14, 26, 'd')


def bed(cloth='rRu', net=True, wide=2):
    """a bed under a net that hangs from a ring, two wide and three high; the net is drawn over"""
    a, b, d = cloth
    c = Canvas(wide * 16, 48, FIT)
    e = wide * 16 - 1
    c.box(2, 8, e - 2, 19, 'K', 'm').h_line(3, e - 3, 9, 'l').rect(3, 16, e - 3, 18, 'd')
    c.box(3, 13, e - 3, 44, 'K', '*').rect(4, 23, e - 4, 39, a).rect(4, 23, e - 4, 25, '*').h_line(4, e - 4, 26, 'v')
    c.rect(4, 40, e - 4, 43, b).h_line(4, e - 4, 39, b).v_line(e - 4, 27, 39, b)
    for y in range(29, 38, 6):
        for x in range(8, e - 7, 7):
            c.art(x - 1, y - 1, [' * ', '*y*', ' * '])
    c.box(e // 2 - 7, 14, e // 2 + 8, 21, 'v', 'w').h_line(e // 2 - 6, e // 2 + 7, 15, '*').h_line(e // 2 - 6, e // 2 + 7, 20, 'v')
    return c.rect(3, 45, 5, 46, 'K').rect(e - 5, 45, e - 3, 46, 'K')


def netted_bed():
    """a bed under a net that hangs from a ring on the wall, two wide and four high; FIT"""
    c = Canvas(32, 64, FIT).paste(bed(), 0, 16)
    c.rect(14, 1, 17, 2, 'K')
    for y in range(3, 50):
        half = 2 + (y - 3) * .95 if y < 16 else min(15.4, 14.3 + (y - 16) * .05)
        for x in range(32):
            d = abs(x - 15.5)
            if d > half:
                continue
            if d > half - 1.2:
                c.dot(x, y, 'K' if y < 16 or y > 47 else 'v')
            elif d > half - 4 and y > 16:
                c.dot(x, y, '*' if x % 2 else 'w')
            elif y < 24:
                c.dot(x, y, 'v' if (x + y) % 4 == 0 or (x - y) % 4 == 0 else 'w' if y < 16 else c.get(x, y))
    return c.h_line(5, 26, 24, 'v').h_line(5, 26, 25, '*')


def rattan_chair():
    """a round-backed chair of rattan with a cushion, one wide and two high; FIT"""
    c = Canvas(16, 32, FIT)
    c.fill(ellipse(7.5, 14, 7.4, 10), 'K').fill(ellipse(7.5, 14, 6.4, 9), 'l').fill(ellipse(7.5, 14, 4.6, 7), 'd')
    for x in (5, 7, 10):
        c.v_line(x, 8, 18, 'l')
    c.box(0, 17, 15, 24, 'K', 'l').rect(2, 15, 13, 20, 'r').box(2, 15, 13, 21, 'K').h_line(3, 12, 20, 'R').h_line(1, 14, 23, 'm')
    c.rect(1, 25, 3, 28, 'm').rect(12, 25, 14, 28, 'm').v_line(0, 25, 28, 'K').v_line(4, 25, 27, 'K').v_line(11, 25, 27, 'K').v_line(15, 25, 28, 'K').h_line(0, 4, 29, 'K').h_line(11, 15, 29, 'K')
    return c


def cushion(c, x, y, a='r', b='R', d='u', w=14, h=11):
    """a square cushion, plump, with a button"""
    mx, my = x + (w - 1) / 2, y + (h - 1) / 2
    puff = lambda r: lambda i, j: (abs(i - mx) / (w / 2 - r)) ** 3.2 + (abs(j - my) / (h / 2 - r)) ** 3.2 <= 1
    c.fill(puff(0), 'K').fill(puff(1), b)
    c.fill(lambda i, j: puff(1)(i, j) and (i - mx) * .8 + (j - my) * 1.3 < 2.6, a)
    for u, v in ((x, y), (x + w - 1, y), (x, y + h - 1), (x + w - 1, y + h - 1)):
        c.dot(u, v, 'K')
    m, n = x + w // 2, y + h // 2 - 1
    return c.h_line(m - 1, m, n, d).dot(m - 3, n, b).dot(m + 2, n, b).dot(m, n + 2, b).dot(m - 1, n - 2, b)


def floor_cushion(a='r', b='R', d='u'):
    return cushion(Canvas(16, 16, FIT), 1, 3, a, b, d)


def low_table(w=3):
    """a low table with cups and a bowl of fruit, w wide and two high; FIT"""
    c = Canvas(w * 16, 32, FIT)
    e = w * 16 - 1
    for x in (4, e - 8):
        c.box(x, 20, x + 4, 28, 'K', 'd').v_line(x + 1, 21, 27, 'm')
    c.box(1, 5, e - 1, 22, 'K', 'l').h_line(2, e - 2, 6, 'w').rect(2, 18, e - 2, 21, 'm').h_line(2, e - 2, 18, 'd').h_line(2, e - 2, 21, 'd')
    m = e // 2
    fruit(c, m - 7, 5)
    for x in (6, e - 12):
        t.cup(c, x, 9)
    return c


def fruit(c, x, y):
    """a bowl of fruit, 16 by 11"""
    return c.art(x, y, [
        '     KKK KKK    ',
        '   KKyyKKrrKK   ',
        '  KyyyYKrrrRKK  ',
        '  KyyYYKrrRRKyK ',
        ' KKKKKKKKKKKKKKK',
        ' KmmlllllllmmdK ',
        '  KmmmmmmmmddK  ',
        '   KddddddddK   ',
        '    KKKKKKKK    '])


def stove():
    """a range with two fires and a big pot, two wide and three high; GEAR"""
    c = Canvas(32, 48, GEAR)
    c.box(12, 0, 19, 13, 'K', 'g').v_line(13, 0, 12, '*').v_line(18, 0, 12, 'G').box(5, 12, 26, 18, 'K', 'g').h_line(6, 25, 13, '*').h_line(6, 25, 17, 'G')
    block(c, 1, 24, 30, 46, 31, 'w', 'g', 'G', edge='*')
    for x in (8, 23):
        c.fill(ellipse(x, 28, 5, 2.4), 'K')
    pot(c, 3, 17)
    c.h_line(19, 27, 28, 'r').h_line(20, 26, 27, 'Y')
    c.box(5, 36, 21, 43, 'K', 'k').h_line(7, 19, 41, 'Y').h_line(8, 18, 42, 'r').art(8, 39, ['Y  Y  Y  Y', 'YY YY YY Y']).h_line(5, 21, 35, '*')
    for y in (36, 40):
        c.art(24, y, ['KK', 'KK'])
    return c


def pot(c, x, y, a='o', b='R', hi='Y'):
    """a pot with a lid, 11 wide"""
    c.box(x, y + 3, x + 10, y + 11, 'K', a).v_line(x + 2, y + 5, y + 9, hi).v_line(x + 9, y + 4, y + 10, b).h_line(x + 1, x + 9, y + 10, b)
    c.box(x - 1, y + 2, x + 11, y + 4, 'K', a).rect(x + 4, y, x + 6, y + 1, 'K').h_line(x, x + 10, y + 3, hi)
    return c


def sink():
    """a sink with a tap under a row of cups, two wide and three high; FIT"""
    c = Canvas(32, 48, FIT)
    c.box(1, 8, 30, 12, 'K', 'l').h_line(2, 29, 11, 'd')
    for k, x in enumerate((3, 9, 15, 21)):
        c.box(x, 3, x + 5, 8, 'K', '*yr*'[k]).v_line(x + 4, 4, 7, 'vYRv'[k])
    block(c, 0, 24, 31, 46, 32, '*', 'l', 'm')
    c.box(5, 26, 20, 31, 'K', 'g').h_line(6, 19, 27, 'G').rect(12, 19, 13, 26, 'G').h_line(9, 13, 19, 'K').rect(9, 20, 13, 21, 'g').dot(9, 22, 'K')
    for x in (2, 16):
        c.box(x, 35, x + 13, 44, 'd', 'l').dot(x + (11 if x < 10 else 2), 39, 'K').dot(x + (11 if x < 10 else 2), 40, 'K')
    return c.art(23, 26, [' yy ', 'yYYy', 'KKKK'])


def shelf(what):
    """a rack of dark boards with four shelves, two wide and three high; FIT. what: a function(c, x, y, k) that sets one thing"""
    c = Canvas(32, 48, FIT)
    c.box(1, 3, 30, 46, 'K', 'd').rect(2, 4, 29, 5, 'l').v_line(2, 6, 45, 'm').v_line(29, 6, 45, 'm')
    for row, y in enumerate((17, 30, 43)):
        c.rect(3, y - 11, 28, y, 'D').h_line(2, 29, y, 'K').h_line(2, 29, y + 1, 'l').h_line(2, 29, y + 2, 'm')
        what(c, y, row)
    return c.h_line(1, 30, 46, 'K')


def household(c, y, row):
    """bowls, books, shells and jars"""
    if row == 0:
        t.cup(c, 4, y - 5), t.cup(c, 12, y - 5)
        c.box(21, y - 8, 27, y - 1, 'K', 'r').rect(22, y - 5, 26, y - 3, '*').h_line(22, 26, y - 8, 'y')
    elif row == 1:
        for k, x in enumerate(range(4, 19, 3)):
            c.box(x, y - 9 + k % 2, x + 3, y, 'K', 'rwYGR'[k])
        c.art(21, y - 7, ['  KKK  ', ' KwwrK ', 'KwwrwrK', 'KwrwrRK', ' KrRRK ', '  KKK  '])
    else:
        c.box(5, y - 9, 13, y - 1, 'K', 'l').box(4, y - 10, 14, y - 8, 'K', 'y').h_line(6, 12, y - 5, 'm').h_line(6, 12, y - 3, 'm')
        c.box(17, y - 7, 27, y - 1, 'K', 'm').h_line(18, 26, y - 6, 'l').h_line(18, 26, y - 3, 'd').h_line(20, 24, y - 8, 'K')


def flowers():
    """a pot with a hibiscus, one wide and two high, its upper half drawn over; GEAR"""
    c = Canvas(16, 32, GEAR)
    c.fill(ellipse(7.5, 11, 6.5, 6.5), 'n').fill(ellipse(9.5, 14, 4, 4), 'B')
    c.fill(lambda x, y: (x * 3 + y * 5) % 11 == 0 and ellipse(7.5, 11, 6, 6)(x, y), 'B')
    c.outline('k')
    for x, y in ((4, 8), (10, 11)):
        c.art(x - 3, y - 3, ['  rr  ', ' rrrR ', 'rrYyrR', 'rryYrR', ' rRrR ', '  RR  '])
    c.box(3, 19, 12, 28, 'K', 'o').h_line(3, 12, 20, 'Y').h_line(2, 13, 19, 'K').h_line(2, 13, 21, 'K').v_line(11, 22, 27, 'R')
    return c


def wall_picture(draw):
    """a frame two wide, two high; FIT"""
    c = Canvas(32, 32, FIT)
    c.box(3, 8, 28, 28, 'K', 'Y').h_line(4, 27, 9, 'y').box(5, 10, 26, 26, 'K', '*')
    return draw(c) or c


def surfboard(c, x, y, h, a, b, stripe, w=9):
    """a board that stands upright, w wide and h high, in any alphabet"""
    m = (w - 1) / 2
    def half(j):
        u = (j - y) / (h - 1)
        return m * min(1, math.sin(math.pi * (.08 + .84 * u)) * 1.45) if 0 <= u <= 1 else -1
    c.fill(lambda i, j: abs(i - x - m) <= half(j) + .3, a)
    c.fill(lambda i, j: abs(i - x - m) <= half(j) + .3 and i - x > m + 1.6, b)
    c.fill(lambda i, j: abs(i - x - m) <= .5, stripe, (x, y + 2, x + w, y + h - 4))
    c.fill(lambda i, j: abs(i - x - m) <= half(j) and (j - y) in (h // 3, h // 3 + 1, h // 3 + 4), stripe)
    c.fill(lambda i, j: half(j) >= 0 and half(j) + .3 < abs(i - x - m) <= half(j) + 1.35 or j in (y - 1, y + h) and abs(i - x - m) <= 1.2, 'K')
    return c


def common(r, looks, bank='fit', only=None):
    """the furniture of an ordinary house in every look; only: some of it"""
    s = r.s
    s.used['room'] = '%d/%d' % (len(s.pieces), len(s.meta))
    def want(k):
        return only is None or k in only
    if want('window'):
        r.drawn('window', window(), 'sea', WALL, looks)
    if want('sea window'):
        r.drawn('sea window', sea_window(), 'sea', WALL, looks)
    if want('bed'):
        r.drawn('bed', bed(), bank, FREE3, looks, solid=[[1, 1], [1, 1], [1, 1]])
    if want('bed with a net'):
        r.drawn('bed with a net', netted_bed(), bank, ('low', 'floor', 'open', 'open'), looks, solid=[[1, 1]] * 4)
    if want('stove'):
        r.drawn('stove', stove(), 'gear', AGAINST, looks)
    if want('sink'):
        r.drawn('sink', sink(), bank, AGAINST, looks)
    if want('shelf'):
        r.drawn('shelf', shelf(household), bank, AGAINST, looks)
    if want('rattan chair'):
        r.drawn('rattan chair', rattan_chair(), bank, FREE, looks, solid=[[0], [0]], over=(0,))
    if want('stool'):
        r.drawn('stool', t.stool(), bank, ('open',), looks, solid=[[0]])
    if want('flowers'):
        r.drawn('flowers', flowers(), 'gear', FREE, looks, over=(0,))
