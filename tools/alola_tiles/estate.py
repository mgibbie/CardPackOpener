"""A rich estate gone bad: Po Town's white wall, its villas, the mansion, and the junk and paint all over it."""
import math

from canvas import Canvas
from grounds import depth, S
from parts import eave, hip_roof, wall
from wreck import WRECKS

# HOUSE order: line, roof (slate violet), wall, glass, wood, white, and lime spray paint; the violet doubles as the other paint
ESTATE = '2c2a44 a898c8 8474a8 645690 453c6c dcdce0 f0eee8 b4b4c0 84849a 8ca8b8 54687e a87c5c 6c4c44 ffffff a4d848'.split()
RAIN_SEA = 'e8f0f4 bcd4d8 8cb4bc 5c94a4 4c8494 78a8b0 285c78 3c6c90 34587c 284468 a4c4cc 7ca8bc 5888a8 447498 73c5a4'.split()   # alola.SEA under a grey sky
STREAM = '2c3448 90b4c4 5c8ca4 3c6484 2c4460 dcdce0 f0eee8 b4b4c0 84849a 8ca8b8 54687e 8c7860 54484c e0eef4 a4d848'.split()
SKULL = ['  eeeeee  ', ' eeeeeeee ', 'ee  ee  ee', 'ee  ee  ee', 'eeeeeeeeee', ' eee  eee ', '  eeeeee  ', '  e ee e  ', '  e ee e  ']
CROWN = ['e   e   e', 'ee eee ee', 'eeeeeeeee', ' eeeeeee ', '         ', ' eeeeeee ']
WAVE = ['   ee      ee    ', '  e  e    e  e   ', ' e    e  e    e e', 'e      ee      ee', '        e        ']
CROSS = ['ee    ee', ' ee  ee ', '  eeee  ', '   ee   ', '  eeee  ', ' ee  ee ', 'ee    ee']


def spray(c, x, y, rows, colour='e', drips=()):
    """paint sprayed on a wall, with drips running from it"""
    c.art(x, y, rows, {'e': colour})
    for dx, dy, long in drips:
        c.v_line(x + dx, y + dy, y + dy + long, colour)
    return c


def town_wall(x, y, near):
    """a high white wall seen from above and in front: coping stones on it, moss and cracks. Lay it two deep or more; its south side shows the face"""
    d, side = depth(x, y, near)
    if d == 0:
        return 'K'
    if not near & S:
        if y < 3 or y == 15:
            return 'K' if y in (0, 15) else '*' if y == 1 else 'V'
        if y > 11:
            return 'Q' if y > 12 + (0, 1, 1, 2, 2, 1, 0, 0, 1, 2, 2, 2, 1, 1, 0, 0)[x] else 'V' if y == 12 else 'v'
        return 'v' if y == 3 else 'W'
    if side in ('n', 'w', 'nw') and d < 2:
        return '*'
    if side in ('e', 'ne') and d < 3:
        return 'V' if d < 2 else 'v'
    if y % 8 == 7:
        return 'V' if x % 16 not in (3, 4) else 'q'
    if y % 8 == 0:
        return '*'
    if x % 16 == (15 if y < 8 else 7):
        return 'V'
    return 'v' if y % 8 == 6 else 'q' if (x, y) in ((4, 6), (3, 6), (12, 14), (13, 14), (13, 13)) else 'w'


def wall_gate():
    """the one door in the wall: iron leaves, a skull sprayed over both; four wide and four high, door at the foot"""
    c = Canvas(64, 64)
    c.box(0, 0, 63, 12, 'K', 'w').h_line(1, 62, 1, '*').h_line(1, 62, 2, '*')
    c.box(0, 12, 63, 63, 'K', 'W').rect(1, 59, 62, 62, 'v').h_line(1, 62, 58, 'V').rect(58, 13, 62, 58, 'v')
    for x in (0, 50):
        c.box(x, 6, x + 13, 63, 'K', 'W').box(x, 4, x + 13, 9, 'K', 'w').h_line(x + 1, x + 12, 5, '*').rect(x + 10, 10, x + 12, 62, 'v').h_line(x + 1, x + 12, 58, 'V')
    c.box(14, 22, 49, 63, 'K', 'q').h_line(15, 48, 23, 'R')
    for x in (15, 32):
        c.box(x, 24, x + 16, 63, 'K', 'q').v_line(x + 1, 25, 62, 'R').h_line(x + 1, x + 15, 25, 'R')
        for y in (36, 50):
            c.h_line(x + 1, x + 15, y, 'Q').h_line(x + 1, x + 15, y + 1, 'R')
    c.dot(29, 46, '*').dot(29, 47, 't').dot(34, 46, '*').dot(34, 47, 't')
    spray(c, 22, 28, [''.join(v * 2 for v in row) for row in SKULL for _ in (0, 1)], 'e', ((4, 17, 6), (15, 17, 9), (9, 17, 3)))
    spray(c, 2, 36, CROSS, 'r', ((1, 7, 6),))
    return c


BOARDED = ['KKKKKKKKKKKKKK', 'KGGGGGGGGGGGGK', 'KttttttttttttK', 'KTTTTTTTTTTTTK', 'KGGKGGGGGGGGGK', 'KGGGGGgGGKGGGK', 'KttttttttttttK', 'KtttttttttttTK', 'KTTTTTTTTTTTTK', 'KGGGGGGGGGGGGK', 'KGGGGGgGGGGGGK',
           'KttttttttttttK', 'KTTTTTTTTTTTTK', 'KKKKKKKKKKKKKK', 'wwwwwwwwwwwwww']
SMASHED = ['KKKKKKKKKKKKKK', 'KggggGGGKgggGK', 'KgggGGGGGKggGK', 'KggGGGGGGGKgGK', 'KgGGGGGGGGGKGK', 'KGGGGGGGGGGGGK', 'KKKKKKKKKKKKKK', 'KGGGGGGGGGGGGK', 'KgGGGGGGGGGGKK', 'KggGGGGGGGGKgK', 'KgggGGGGGGKggK',
           'KgggGGGGGKgggK', 'KKKKKKKKKKKKKK', 'wwwwwwwwwwwwww', 'VVVVVVVVVVVVVV']


def hole(c, x, y):
    """a hole in a roof with a beam across"""
    for k, (a, b) in enumerate(((3, 9), (1, 12), (0, 13), (1, 14), (0, 13), (2, 13), (1, 11), (4, 9))):
        c.h_line(x + a, x + b, y + k, 'K' if k == 0 else 'G').dot(x + a, y + k, 'K').dot(x + b, y + k, 'r')
    return c.h_line(x + 2, x + 12, y + 3, 'T').h_line(x + 2, x + 12, y + 4, 'K')


def villa(kind=0):
    """a villa nobody looks after, six wide and six high, its door second or fourth from the left"""
    c = Canvas(96, 96)
    hip_roof(c, 0, 4, 95, 43, 14)
    y = eave(c, 0, 95, 43)
    wall(c, 2, y, 93, 95, 'plaster')
    door = 64 if kind else 32
    if not kind:
        hole(c, 56, 16)
    for n, x in enumerate((8, 72) if not kind else (8, 32)):
        c.art(x, 72, SMASHED if (n + kind) % 2 else BOARDED)
    c.art(56 if not kind else 8, 49, BOARDED).art(8 if not kind else 72, 49, SMASHED)
    c.box(door - 1, 68, door + 16, 95, 'K', 'v').box(door + 2, 71, door + 13, 95, 'K', 'T').rect(door + 4, 74, door + 7, 80, 't').rect(door + 4, 84, door + 7, 91, 't').dot(door + 11, 84, 'e')
    c.box(door - 4, 63, door + 19, 68, 'K', 'q').h_line(door - 3, door + 18, 64, 'r')
    if kind:
        spray(c, 34, 54, SKULL, 'e', ((2, 9, 3), (7, 9, 5)))
        spray(c, 50, 74, CROWN, 'q', ((0, 6, 4),))
    else:
        spray(c, 30, 54, WAVE, 'r', ((3, 5, 3),))
        spray(c, 54, 76, CROSS, 'e', ((1, 7, 4), (6, 7, 2)))
    return c


def mansion():
    """the Shady House: two floors and a pointed middle, columns, a balcony hanging loose; twelve wide and nine high"""
    c = Canvas(192, 144)
    hip_roof(c, 0, 14, 191, 55, 18)
    y = eave(c, 0, 191, 55)
    wall(c, 2, y, 189, 143, 'plaster')
    for x in (14, 164):                                      # chimneys
        c.box(x, 2, x + 13, 26, 'K', 'v').rect(x + 1, 3, x + 4, 25, 'w').box(x - 1, 1, x + 14, 6, 'K', 'W')
    hole(c, 32, 32)
    hole(c, 144, 32)
    c.fill(lambda x, y: abs(x - 95.5) * .8 < y - 4, 'W', (62, 4, 129, 60))   # the pointed middle
    for k in range(43):
        for x in (95 - round(k * 1.25), 96 + round(k * 1.25)):
            for j in range(6):
                c.dot(x, 3 + k + j, 'K' if j in (0, 5) else 'r' if j < 3 else 'q')
                c.dot(x + (1 if x < 96 else -1), 3 + k + j, 'K' if j in (0, 5) else 'r' if j < 3 else 'q')
    c.box(56, 48, 135, 143, 'K', 'W').h_line(57, 134, 48, 'W')
    c.fill(lambda x, y: (x - 95.5) ** 2 + (y - 32) ** 2 < 82, lambda x, y: 'K' if (x - 95.5) ** 2 + (y - 32) ** 2 > 58 else 'G', (84, 20, 107, 44))
    c.v_line(95, 24, 40, 'K').h_line(88, 103, 32, 'K').rect(89, 26, 93, 30, 'g')
    c.h_line(57, 134, 54, 'V').rect(57, 55, 134, 57, 'v').h_line(57, 134, 58, 'V')
    for x in (16, 40, 136, 160):
        c.art(x, 65, BOARDED if x in (16, 136) else SMASHED).art(x, 105, SMASHED if x in (16, 160) else BOARDED)
    c.h_line(2, 55, 90, 'V').rect(3, 91, 55, 93, 'v').h_line(136, 189, 90, 'V').rect(136, 91, 188, 93, 'v')
    c.art(64, 65, SMASHED).art(112, 65, BOARDED).box(86, 60, 105, 84, 'K', 'G').v_line(95, 61, 83, 'K').rect(87, 61, 90, 72, 'g')
    c.box(62, 82, 129, 88, 'K', 'w').h_line(63, 128, 83, '*').h_line(63, 128, 87, 'v')   # the balcony
    for x in range(64, 128, 4):
        if x not in (104, 108, 112, 116):
            c.v_line(x, 74, 81, 'K').v_line(x + 1, 74, 81, 'w')
    c.h_line(62, 102, 73, 'K').h_line(62, 102, 74, '*').h_line(118, 129, 73, 'K').h_line(118, 129, 74, '*').v_line(62, 73, 82, 'K').v_line(129, 73, 82, 'K')
    for k in range(9):
        c.dot(104 + k, 75 + k, 'K').dot(104 + k, 76 + k, 'w').dot(104 + k, 77 + k, 'K')
    for x in (57, 73, 112, 127):                              # columns, one snapped
        low = 104 if x == 112 else 89
        c.rect(x, low, x + 7, 139, 'w').v_line(x, low, 139, 'K').v_line(x + 7, low, 139, 'K').v_line(x + 1, low, 139, '*').v_line(x + 5, low, 139, 'v').v_line(x + 6, low, 139, 'V').box(x - 1, 138, x + 8, 143, 'K', 'w')
        if x == 112:
            c.art(x, 101, ['K  KK   ', 'wKKwwKK ', 'wwwwwwwK'])
    c.box(86, 100, 105, 143, 'K', 'T').rect(88, 104, 94, 141, 't').rect(97, 104, 103, 141, 't').v_line(95, 101, 142, 'K').v_line(96, 101, 142, 'K').h_line(87, 104, 122, 'T').box(84, 96, 107, 101, 'K', 'q').h_line(85, 106, 97, 'r').dot(93, 124, 'e').dot(98, 124, 'e')
    big = [''.join(v * 2 for v in row) for row in SKULL for _ in (0, 1)]
    spray(c, 24, 121, big[:16], 'e', ((4, 15, 4),))
    spray(c, 152, 125, WAVE, 'r', ((3, 5, 6), (12, 4, 4)))
    spray(c, 144, 82, CROWN, 'e', ((8, 4, 4),))
    return c


def center():
    """what the grunts left of the Center: the red gone from its roof, the ball crossed out; five wide and five high (ESTATE)"""
    c = Canvas(80, 80)
    hip_roof(c, 0, 4, 79, 39, 12)
    y = eave(c, 0, 79, 39)
    wall(c, 2, y, 77, 79, 'plaster')
    c.fill(lambda x, y: (x - 39.5) ** 2 + (y - 22) ** 2 < 150, lambda x, y: 'K' if (x - 39.5) ** 2 + (y - 22) ** 2 > 118 or abs(y - 22) < 1.5 else 'q' if y < 22 else 'W', (26, 8, 53, 36))
    c.fill(lambda x, y: (x - 39.5) ** 2 + (y - 22) ** 2 < 14, lambda x, y: 'K' if (x - 39.5) ** 2 + (y - 22) ** 2 > 7 else 'w', (34, 17, 45, 28))
    for k in range(22):
        for j in range(3):
            c.dot(28 + k + j, 12 + k, 'e').dot(50 - k + j, 12 + k, 'e')
    c.art(8, 56, BOARDED).art(56, 56, SMASHED)
    c.box(29, 56, 50, 79, 'K', 'G').v_line(39, 57, 78, 'K').rect(31, 58, 33, 66, 'g').box(27, 52, 52, 57, 'K', 'v')
    for y in (60, 70):
        c.box(28, y, 51, y + 4, 'K', 't').h_line(29, 50, y + 3, 'T')
    return spray(c, 8, 72, WAVE[:4], 'r')


def tag(kind=0):
    """paint on the town's wall, two wide and one high; laid over the wall's face"""
    c = Canvas(32, 16)
    if kind == 0:
        return spray(c, 3, 4, SKULL[:9], 'e', ((2, 8, 2),)).art(17, 5, CROWN, {'e': 'q'}).v_line(18, 11, 13, 'q')
    if kind == 1:
        return spray(c, 1, 5, WAVE, 'q', ((3, 5, 3),)).art(20, 5, CROSS)
    return c.art(6, 4, ['ee  ee  eeee ', ' ee ee ee  ee', '  eee  ee  ee', '   ee  ee  ee', '  ee    eeee ']).h_line(4, 24, 11, 'q').h_line(7, 21, 12, 'q')


def dead_lamp():
    """a street lamp bent over, its glass gone; one wide and three high (WRECK letters)"""
    c = Canvas(16, 48, WRECKS)
    for y in range(14, 45):
        x = 6 + round(3 * max(0, (26 - y) / 12) ** 2)
        c.dot(x - 1, y, 'K').dot(x, y, 'b').dot(x + 1, y, 'd').dot(x + 2, y, 'K')
    c.art(7, 7, ['  KKKKK ', ' KbbbbdK', 'KKKKKKKK', ' KeegeK ', ' K e  K ', '  KK K  ', 'KK      '])
    return c.box(3, 43, 11, 46, 'K', 'c').h_line(4, 10, 44, 'a').h_line(2, 12, 47, 'e')


def barricade():
    """a bar of junk across the road: tyres, a sofa, planks, a television; four wide and two high (WRECK letters)"""
    c = Canvas(64, 32, WRECKS)
    for x, y in ((1, 18), (3, 11), (2, 4)):                   # tyres
        c.fill(lambda a, b: ((a - x - 7) / 7.5) ** 2 + ((b - y - 5) / 5.5) ** 2 < 1, lambda a, b: 'e' if ((a - x - 7) / 3.5) ** 2 + ((b - y - 4) / 2.2) ** 2 > 1 else 'K', (x, y, x + 15, y + 11))
        for a in range(x + 3, x + 12):
            c.dot(a, y + 1, 'd')
    c.box(15, 12, 42, 29, 'K', 'R').rect(16, 13, 41, 18, 'r').h_line(16, 41, 19, 'K').box(13, 16, 18, 29, 'K', 'r').box(39, 16, 44, 29, 'K', 'R').rect(20, 24, 37, 28, 'T').h_line(19, 38, 23, 'K').art(25, 14, ['  c ', ' cc ', 'c   '])
    for k in range(30):                                       # planks thrown over it
        c.rect(20 + k, 11 - k // 4, 20 + k, 14 - k // 4, 't').dot(20 + k, 10 - k // 4, 'K').dot(20 + k, 15 - k // 4, 'K').dot(20 + k, 14 - k // 4, 'T')
    c.box(44, 13, 61, 28, 'K', 'd').box(46, 15, 56, 25, 'K', 'e').art(48, 17, ['g   g', ' g g ', '  g  ', ' g g ']).dot(59, 17, 'y').dot(59, 20, 'a').v_line(50, 6, 12, 'K').v_line(55, 7, 12, 'K').dot(49, 5, 'K').dot(56, 6, 'K')
    return c.h_line(2, 61, 30, 'K').h_line(4, 60, 31, 'e')


def trash(kind=0):
    """a heap of bags and bottles, or a bin on its side; one tile"""
    c = Canvas(16, 16, WRECKS)
    if kind:
        c.box(1, 6, 10, 14, 'K', 'c').v_line(3, 7, 13, 'd').v_line(6, 7, 13, 'd').h_line(2, 9, 7, 'a').box(9, 5, 12, 15, 'K', 'e')
        return c.rect(13, 12, 14, 14, 'R').dot(13, 10, 'g').dot(14, 9, 'g').h_line(12, 15, 15, 'K')
    c.fill(lambda x, y: ((x - 6) / 5.6) ** 2 + ((y - 9) / 5.8) ** 2 < 1, lambda x, y: 'd' if x + y < 12 else 'e').outline('K').art(4, 1, ['K K', ' K ', 'KdK'])
    return c.box(11, 8, 13, 14, 'K', 'M').dot(12, 7, 'K').dot(12, 6, 'K').dot(12, 9, 'm').h_line(2, 14, 15, 'K')


def dry_pool(x, y, near):
    """a drained swimming pool: pale tiles, a dirty line, cracks"""
    d, side = depth(x, y, near)
    if d < 3:
        return 'K' if d == 2 else 'a' if d == 0 else 'b'
    if side in ('n', 'nw', 'ne') and d < 12:
        return 'K' if d == 11 else 'e' if d in (6, 7) else 'd' if (x % 8 == 7 or d == 9) else 'g' if d < 6 else 'c'
    if side == 'w' and d < 5:
        return 'd'
    x, y = x % 16, y % 16
    return 'c' if x % 8 == 7 or y % 8 == 7 else 'a'


def puddle():
    """rain that stands on the stones, two wide and one high"""
    c = Canvas(32, 16, WRECKS)
    c.fill(lambda x, y: ((x - 15) / (14 + math.sin(y * 1.4))) ** 2 + ((y - 8) / 6.2) ** 2 < 1, lambda x, y: 'g')
    return c.outline('e', True).h_line(8, 14, 5, '*').h_line(6, 9, 6, '*').h_line(18, 23, 10, '*').h_line(12, 17, 11, 'c')


def stream(x, y, near, ring=False):
    """a quick stream between low wet banks (HOUSE letters, a blue palette); `ring`: rain falls into it"""
    from joins import far, RIM
    d, side = far(x, y, near, 7)
    k = RIM[(x if side in ('n', 's') else y if side in ('w', 'e') else x + y) % 16] * .8
    if d < k:
        return None
    if d < k + 2:
        return 'T' if d < k + 1 and side[:1] != 's' else 't'
    if d < k + 3:
        return 'K'
    if side[:1] == 'n' and d < k + 5:
        return 'q'
    if ring:
        for cx, cy, r in ((5, 5, 3.6), (12, 12, 2)):
            e = math.hypot(x - cx, (y - cy) * 1.5)
            if abs(e - r) < .55:
                return 'r' if y > cy else '*'
        return 'R'
    return 'r' if (y in (4, 5) and 2 < x + y % 2 < 8) or (y == 11 and 8 < x < 14) else '*' if y == 12 and 9 < x < 12 else 'R'
