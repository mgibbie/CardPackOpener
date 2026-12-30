"""KalosHotel: the grand hotel of Lumiose (its marble lobby, its corridors and suites) and the plain hotels of the small towns."""
import math

import boutique
import cafe
import town_rooms as t
from canvas import Canvas
from town_rooms import AGAINST, COUNTER, FIT, FREE, FREE3, GEAR, LOW, ROOM, WALL

BANKS = {
    'grand': '4a3a4a ffffff f6ecd8 e8d8b8 fffaf0 f0e6d8 d4c4b0 a8968c f4eee6 e4dad8 d0c4c4 cdc3c6 bfb3ba a99ca8 dcae4a',
    'corridor': '3c2434 fff4e0 94405a 843650 fff0d8 eddcbc cdb694 a0866c cd9c64 c69660 b4844f a67c5a a07656 8e6849 e0b04c',
    'plain': '4a4a52 ffffff e4ecd8 d0dec6 e4b888 c48e60 9c6c48 704a38 e6c48c dcb880 c09a68 bfa07a b4946f 9a7c5e 6aa08c',
    'bath': '3c5068 ffffff e6f4f8 cfe6ee ffffff eef6f8 bcd4de 84a0b0 f0f4f4 cfe0e6 b8ccd4 c4d0d8 a9bcc8 94a6b4 5aa8c8',
    'fit': '4a3c40 ffffff f4ece0 dccdb8 e4b480 bc8454 945e3c 64402e 84c4a4 4c9c80 2c6c5c ffe07a dc9c3c d8dee4 8c94a4',
    'gold': '3c2434 ffffff fbf2e4 e4d2bc f0d09c d0a468 9c6c44 5c3834 e86a5a c03a44 862438 ffe88c e0a83c dfe2ea 9496ac',
}
BED = ('low', 'floor', 'open')


# ---- the four looks

def grand_top(x, y):
    """ivory panels between gilded lines"""
    if y == 7:
        return 'y'
    return 'v' if y == 8 or x in (0, 15) else 'l' if x in (1, 14) else 'v' if y > 11 and x in (4, 11) or y == 11 and 4 <= x <= 11 else 'w'


def grand_mid(x, y):
    return 'v' if x in (0, 15) else 'l' if x in (1, 14) else 'v' if x in (4, 11) else 'w'


def grand_low(x, y):
    if y < 4:
        return 'v' if x in (0, 15) else 'l' if x in (1, 14) else 'v' if y == 1 and 4 <= x <= 11 or y < 1 and x in (4, 11) else 'w'
    return 'K' if y in (4, 15) else 'y' if y == 5 else 'D' if y == 14 else 'l' if y == 7 and 2 < x < 13 or x == 2 and 6 < y < 13 else 'd' if y == 12 and 2 < x < 14 or x == 13 and 6 < y < 12 else 'm'


def marble(x, y):
    """slabs polished so well that the light lies on them"""
    return 'f' if x == 15 or y == 15 else 'l' if x + y in (10, 11, 14) and 1 < x < 13 and y > 1 else 'b' if x + y == 24 and x < 14 and y < 14 else 'a'


def corridor_top(x, y):
    a, b = abs(x % 8 - 3.5), abs((y + 4) % 8 - 3.5)
    return 'v' if y == 7 or a + b in (2, 3) else 'w'


def corridor_low(x, y):
    if y < 3:
        return corridor_top(x, y + 16)
    return 'K' if y in (3, 15) else 'l' if y in (4, 5) else 'd' if y == 6 else 'D' if y == 14 else 'd' if x == 13 and 7 < y < 13 or y == 12 and 2 < x < 14 else '*' if x == 2 and 7 < y < 13 or y == 8 and 2 <= x < 13 else 'm'


def parquet(x, y):
    """short blocks of wood, two laid along and two across"""
    a, b = x % 8, y % 8
    if (x // 8 + y // 8) % 2:
        a, b = b, a
    return 'f' if b in (3, 7) else 'b' if b > 3 else 'a'


def plain_top(x, y):
    return 'v' if y == 7 or x % 8 in (3, 4) else 'w'


def plain_low(x, y):
    if y < 4:
        return 'v' if y == 3 or x % 8 in (3, 4) else 'w'
    return 'K' if y in (4, 15) else 'l' if y == 5 else 'd' if y == 6 or x % 8 == 7 else 'D' if y == 14 else 'l' if x % 8 == 0 else 'm'


def boards(x, y):
    return 'f' if y % 8 == 7 or x == 11 and y < 7 else 'b' if y % 8 == 3 and 2 < (x + y) % 16 < 9 else 'a'


def bath_top(x, y):
    return 'v' if y == 7 or x % 8 == 7 or y == 15 else 'w'


def bath_low(x, y):
    return 'y' if y in (2, 3) else 'K' if y == 15 else 'D' if y == 14 else 'v' if x % 8 == 7 or y in (4, 10) else 'w'


def bath_floor(x, y):
    return 'b' if (x // 8 + y // 8) % 2 else 'a'


# ---- the lobby

def key_board():
    """the board of keys behind the desk, every hook with its number, three wide and two high; palette gear"""
    c = Canvas(48, 32, GEAR)
    c.box(1, 2, 46, 29, 'K', 'o').h_line(2, 45, 3, 'Y').box(3, 5, 44, 27, 'K', 'R')
    for y in (6, 17):
        for x in range(4, 44, 8):
            c.art(x, y, [' *****  ', ' *GGG*  ', '   y    ', '  yYy   ', '  y Y   ', '  yYy   ', '   Y    ', '   Yy   ', '   Y    '])
    return c.h_line(4, 43, 16, 'K')


def front_desk(n):
    """n wide and two high, from the wall at its left; the bell, the book and the telephone stand on it"""
    w = n * 16
    c = Canvas(w, 32, FIT)
    c.box(0, 12, w - 1, 21, 'K', 'l').h_line(1, w - 2, 13, 'w').h_line(1, w - 2, 20, 'm').box(0, -1, 14, 14, 'K', 'l').rect(1, 12, 13, 15, 'l').v_line(1, 0, 19, 'w').v_line(13, 0, 11, 'm')
    c.box(0, 21, w - 1, 31, 'K', 'm').h_line(1, w - 2, 22, 'Y').h_line(1, w - 2, 30, 'd')
    for x in range(0, w, 16):
        c.box(x + 3, 24, x + 12, 29, 'd', 'R').h_line(x + 4, x + 11, 25, 'r')
    c.art(24, 9, ['   KK   ', '  KyyK  ', ' Ky*yYK ', 'KyyyyYYK', 'KKKKKKKK'])
    c.art(40, 9, ['KKKKKKKKKKKKKKKK', 'K******KK*****wK', 'K*GGGG*KK*GGG*wK', 'K*GGG**KK*GG**wK', 'K******KK*****wK', 'KKKKKKKKKKKKKKKK'])
    return c.art(w - 14, 3, ['  KKKKKKKK ', ' KKGGGGGGKK', 'KgKK KK KKG', 'KKK KKKK KK', '   KggggK  ', '  Kg*G*gGK ', '  KgG*GgGK ', '  Kg*G*gGK ', '  KKKKKKKK '])


def suitcase(c, x, y, w, h, body, dark, strap):
    c.box(x + w // 2 - 3, y - 3, x + w // 2 + 3, y, 'K').box(x, y, x + w, y + h, 'K', body).h_line(x + 1, x + w - 1, y + 1, strap).h_line(x + 1, x + w - 1, y + h - 1, dark).v_line(x + w - 1, y + 1, y + h - 1, dark)
    for k in (x + 3, x + w - 4):
        c.rect(k, y + 1, k + 1, y + h - 1, strap)
    return c


def luggage():
    """what a guest puts down: a trunk, a case and a hat box, two wide and two high; palette gear"""
    c = Canvas(32, 32, GEAR)
    suitcase(c, 1, 14, 18, 15, 'o', 'k', 'Y')
    c.box(4, 3, 15, 13, 'K', 'r').rect(5, 4, 14, 5, '*').h_line(4, 15, 6, 'K').v_line(9, 7, 12, 'y').v_line(10, 7, 12, 'y').h_line(5, 14, 12, 'R')
    return suitcase(c, 17, 19, 13, 10, 'b', 'B', 'w')


def trolley():
    """a porter's trolley: a brass hoop over a red floor with cases on it, two wide and three high"""
    c = Canvas(32, 48, FIT)
    hoop = lambda r: (lambda x, y: math.hypot(x - 15.5, y - 13.5) <= r if y < 14 else abs(x - 15.5) <= r)
    c.fill(lambda x, y: hoop(13)(x, y) and not hoop(9)(x, y) and y < 37, 'K').fill(lambda x, y: hoop(12)(x, y) and not hoop(10)(x, y) and y < 37, 'Y').v_line(4, 12, 36, 'y')
    c.box(8, 22, 23, 35, 'K', 'm').h_line(9, 22, 23, 'l').h_line(9, 22, 34, 'd').rect(11, 23, 12, 34, 'D').rect(19, 23, 20, 34, 'D').box(10, 14, 21, 22, 'K', 'g').h_line(11, 20, 15, '*').rect(15, 15, 16, 21, 'G')
    c.box(1, 36, 30, 41, 'K', 'R').h_line(2, 29, 37, 'r').h_line(2, 29, 40, 'Y')
    for x in (4, 23):
        c.box(x, 42, x + 4, 46, 'K', 'G').dot(x + 2, 44, 'g')
    return c


def bouquet():
    """white and red flowers in a tall vase on a white pillar, two wide and three high; palette gear"""
    c = Canvas(32, 48, GEAR)
    c.box(9, 27, 22, 44, 'K', '*').v_line(20, 28, 43, 'g').v_line(21, 28, 43, 'g').v_line(12, 31, 41, 'w').box(7, 25, 24, 29, 'K', '*').h_line(8, 23, 28, 'g').box(7, 42, 24, 46, 'K', '*').h_line(8, 23, 45, 'g')
    c.fill(t.ellipse(15.5, 21, 5, 5), 'K').fill(t.ellipse(15.5, 21, 4, 4), 'b').rect(13, 18, 13, 21, 'c').rect(12, 24, 19, 24, 'K')
    c.fill(t.ellipse(15.5, 9.5, 13, 9), 'k').fill(t.ellipse(15.5, 9.5, 12, 8), 'n')
    for x, y, k in ((4, 7, '*'), (9, 2, 'r'), (9, 11, 'r'), (13, 6, '*'), (13, 13, '*')):
        a, b = {'*': '*w', 'r': 'rR'}[k]
        c.art(x, y, [' aa ', 'aayb', 'aabb', ' bb '], {'a': a, 'b': b}).art(28 - x, y, [' aa ', 'aayb', 'aabb', ' bb '], {'a': a, 'b': b})
    return c


def rosette():
    """the star of the house in the floor of the lobby, four wide and four high; palette grand"""
    c = Canvas(64, 64, ROOM)
    p = lambda x, y: (abs(x - 31.5), abs(y - 31.5))
    d = lambda x, y: math.hypot(*p(x, y))
    c.fill(lambda x, y: d(x, y) <= 31, 'D').fill(lambda x, y: d(x, y) <= 30, 'y').fill(lambda x, y: d(x, y) <= 27.5, 'D').fill(lambda x, y: d(x, y) <= 26.5, 'c')

    def ray(x, y, long, wide):
        a, b = p(x, y)
        far, off = max(a, b), min(a, b)
        return far <= long and off <= wide * (1 - far / long)

    def slant(x, y):
        a, b = p(x, y)
        u, v = (a + b) / math.sqrt(2), abs(a - b) / math.sqrt(2)
        return u <= 22 and v <= 6 * (1 - u / 22)
    c.fill(slant, 'd').fill(lambda x, y: ray(x, y, 26, 8.4), 'D').fill(lambda x, y: ray(x, y, 24, 7), lambda x, y: 'y' if p(x, y)[0] < p(x, y)[1] else 'l')
    return c.fill(lambda x, y: d(x, y) <= 5, 'D').fill(lambda x, y: d(x, y) <= 4, '*')


def shine_column():
    """a column seen again in the floor below it, one wide and two high; palette grand"""
    c = Canvas(16, 32, ROOM)
    c.rect(2, 0, 13, 3, 'c').rect(3, 4, 12, 31, 'b').rect(5, 4, 7, 31, '*')
    for y in (22, 23, 27, 28, 29):
        c.h_line(0, 15, y, 0)
    return c.h_line(3, 12, 15, 'f')


def shine_window():
    """a tall window seen again in the floor, three wide and two high; palette grand"""
    c = Canvas(48, 32, ROOM)
    c.rect(8, 1, 39, 27, 'b').rect(10, 2, 22, 26, '*').rect(25, 2, 37, 26, '*').rect(10, 13, 37, 14, 'b')
    for y in (20, 21, 25, 26, 27):
        c.h_line(0, 47, y, 0)
    return c.h_line(8, 39, 15, 'f')


def curtained(tall):
    """a window between red curtains, three wide and two or three high; palette gear"""
    h = 48 if tall else 32
    c = Canvas(48, h, GEAR)
    b = h - 5
    c.box(8, 6, 39, b, 'K', '*').box(10, 8, 37, b - 2, 'g', 'c').rect(23, 8, 24, b - 2, '*').h_line(11, 36, 20, '*').h_line(11, 36, 21, 'g')
    c.fill(lambda x, y: y > b - 9 + (0, 1, 1, 3, 3, 3, 0, 0)[x % 8] and c.get(x, y) == c.n('c'), 'b')
    for x in range(3, 17):
        low = b if x < 10 else 12 + (16 - x) * 2
        c.v_line(x, 5, low, 'RrrRrrkr'[x % 8] if x not in (3, 16) else 'K').dot(x, low + 1, 'K')
    c.rect(4, b - 8, 9, b - 7, 'y').box(1, 3, 46, 6, 'K', 'Y').h_line(2, 45, 4, 'y')
    return c.mirror()


def piano():
    """a grand piano with its lid up, four wide and three high"""
    c = Canvas(64, 48, FIT)
    lid = lambda g: (lambda x, y: 4 + g <= x <= 54 - g and y >= 2 + g + max(0, 26 - x) * .16 + max(0, x - 40) ** 2 * .06 and y <= 24 - g)
    c.fill(lid(0), 'K').fill(lid(1), 'D').fill(lid(3), 'd')
    c.fill(lambda x, y: lid(3)(x, y) and (x - y) % 32 in (6, 7, 8, 9, 12), 'm').v_line(50, 12, 24, 'K').v_line(51, 12, 24, 'Y')
    c.box(3, 22, 60, 30, 'K', 'm').h_line(4, 59, 23, 'l')
    for x in range(6, 58, 4):
        c.v_line(x, 24, 27, 'Y')
    c.box(1, 28, 62, 41, 'K', 'D').h_line(2, 61, 29, 'd').box(5, 31, 58, 37, 'K', '*').h_line(6, 57, 36, 'v')
    for x in range(8, 57, 4):
        c.v_line(x, 32, 36, 'G').rect(x, 32, x + (x % 16 != 8), 34, 'K')
    for x in (4, 55):
        c.box(x, 41, x + 4, 47, 'K', 'D')
    return c


# ---- the floors

def room_door(open_=False):
    """the door of a room with its number, two wide and two high"""
    c = Canvas(32, 32, FIT)
    c.box(3, 1, 28, 32, 'K', 'm').h_line(4, 27, 2, 'l').v_line(4, 2, 31, 'l').v_line(27, 3, 31, 'd').box(6, 4, 25, 32, 'K', 'D' if open_ else 'l')
    if open_:
        return c.fill(lambda x, y: y > 26 and 7 <= x <= 24, 'd').fill(lambda x, y: y > 29 and 7 <= x <= 24, 'm').box(6, 4, 10, 32, 'K', 'l').dot(9, 19, 'Y')
    c.v_line(24, 5, 31, 'm').box(12, 6, 19, 10, 'K', 'y').h_line(14, 17, 8, 'K')
    for x in (8, 17):
        c.box(x, 13, x + 6, 20, 'm').box(x, 23, x + 6, 30, 'm')
    return c.rect(22, 21, 23, 22, 'Y').dot(22, 21, '*')


def cart():
    """a cleaning cart in the middle of the way: towels, brushes, a mop and a sack, two wide and three high; palette gear"""
    c = Canvas(32, 48, GEAR)
    c.rect(25, 1, 26, 24, 'o').v_line(24, 1, 24, 'K').v_line(27, 1, 24, 'K').h_line(24, 27, 0, 'K')
    for y, k in ((14, '*'), (10, 'c'), (6, '*'), (2, 'r')):
        c.box(3, y + 3, 14, y + 7, 'K', k).h_line(4, 13, y + 6, 'g' if k == '*' else 'b' if k == 'c' else 'R')
    c.box(17, 13, 21, 21, 'K', 'b').rect(18, 11, 20, 13, 'y').h_line(18, 20, 14, 'c')
    c.box(1, 21, 30, 41, 'K', 'w').h_line(2, 29, 22, '*').box(3, 25, 17, 32, 'K', 'B').box(3, 34, 17, 40, 'K', 'B').rect(5, 28, 9, 31, 'n').rect(11, 27, 15, 31, 'r').rect(5, 36, 10, 39, '*').rect(12, 37, 15, 39, 'y')
    c.box(18, 23, 29, 41, 'K', 'y').v_line(28, 24, 40, 'Y').v_line(22, 26, 39, 'Y').h_line(19, 28, 24, '*')
    for x in (3, 23):
        c.box(x, 42, x + 4, 46, 'K', 'G').dot(x + 2, 44, '*')
    return c


def bed(w, tiles=48):
    """a bed with its head to the wall; one sleeper or two"""
    c, e = Canvas(w * 16, tiles, FIT), w * 16 - 1
    c.box(1, 2, e - 1, 14, 'K', 'm').h_line(2, e - 2, 3, 'l').box(4, 5, e - 4, 13, 'd', 'm').box(2, 10, e - 2, 42, 'K', '*')
    for x in ([7] if w == 2 else [5, 25]):
        c.box(x, 11, x + 17, 18, 'v', '*').h_line(x + 1, x + 16, 17, 'w')
    c.rect(3, 21, e - 3, 23, 'w').h_line(3, e - 3, 24, 'K').rect(3, 25, e - 3, 41, 'R').rect(3, 25, e - 3, 26, 'r').h_line(3, e - 3, 28, 'y')
    for y in (31, 36):
        for x in range(7 if y == 31 else 3, e - 4, 8):
            c.rect(x, y, x + 1, y + 1, 'r')
    return c.box(1, 40, e - 1, 46, 'K', 'm').h_line(2, e - 2, 41, 'l').h_line(2, e - 2, 45, 'd')


def four_poster():
    """the bed of the grand suites under its canopy, four wide and four high"""
    c = Canvas(64, 64, FIT)
    c.box(5, 16, 58, 30, 'K', 'm').h_line(6, 57, 17, 'l').box(9, 20, 54, 28, 'd', 'l').box(6, 26, 57, 58, 'K', '*')
    for x in (11, 33):
        c.box(x, 27, x + 19, 34, 'v', '*').h_line(x + 1, x + 18, 33, 'w')
    c.rect(7, 36, 56, 38, 'w').h_line(7, 56, 39, 'K').rect(7, 40, 56, 57, 'R').rect(7, 40, 56, 41, 'r').h_line(7, 56, 43, 'y')
    for y in (46, 51):
        for x in range(12 if y == 46 else 16, 30, 8):
            c.rect(x, y, x + 1, y + 1, 'y')
    c.box(3, 54, 60, 61, 'K', 'm').h_line(4, 59, 55, 'l').h_line(4, 59, 60, 'd')
    # curtains tied to the posts, the canopy with its fringe
    for x in range(6, 13):
        low = 34 if x < 9 else 34 - (x - 8) * 4
        c.v_line(x, 12, low, 'RrRuRrK'[x - 6]).dot(x, low + 1, 'K')
    c.h_line(6, 9, 28, 'y').box(2, 8, 6, 62, 'K', 'l').v_line(5, 9, 61, 'd').box(1, 60, 7, 63, 'K', 'm')
    c.box(0, 2, 63, 10, 'K', 'R').h_line(1, 62, 3, 'r').h_line(1, 62, 5, 'y')
    for x in range(0, 64):
        low = 11 + (1, 2, 3, 3, 3, 3, 2, 1)[x % 8]
        c.v_line(x, 10, low, 'R').dot(x, low, 'y').dot(x, low + 1, 'K')
    return c.mirror()


def bedside():
    """a small table with a lamp, one wide and two high"""
    c = Canvas(16, 32, FIT)
    c.box(1, 16, 14, 29, 'K', 'm').rect(2, 17, 13, 18, 'l').box(3, 21, 12, 25, 'd', 'l').rect(7, 23, 8, 23, 'D')
    return c.art(2, 2, ['  KKKKKKKK  ', ' Kyyyyyyyy K'[:10] + 'K ', ' Ky*yyyyyYK ', 'Ky**yyyyyyYK', 'Ky*yyyyyyYYK', 'KKKKKKKKKKKK', '    KwwK    ', '    KwvK    ', '   KwwvvK   ', '   KwwvvK   ', '   KwwvvK   ', '    KwvK    ', '   KmmmmK   ', '   KKKKKK   '])


def wardrobe():
    """a wardrobe with two doors, two wide and three high"""
    c = Canvas(32, 48, FIT)
    c.box(1, 3, 30, 45, 'K', 'm').rect(2, 4, 29, 6, 'l').h_line(1, 30, 8, 'K').box(3, 10, 15, 41, 'K', 'm').box(5, 13, 13, 24, 'd', 'l').box(5, 27, 13, 38, 'd', 'l').rect(14, 24, 14, 27, 'Y').h_line(2, 29, 43, 'd')
    return c.mirror()


def tub():
    """a bath on four gilded feet, full of water, three wide and two high; palette gear"""
    c = Canvas(48, 32, GEAR)
    oval = lambda g, y0, r: (lambda x, y: ((max(0, abs(x - 23.5) - 13) / (9.5 - g)) ** 2 + ((y - y0) / (r - g)) ** 2) <= 1)
    for x in (6, 37):
        c.box(x, 25, x + 4, 30, 'K', 'Y')
    c.fill(oval(0, 18, 10.5), 'K').fill(oval(1, 18, 10.5), 'w').fill(lambda x, y: oval(1, 18, 10.5)(x, y) and y > 24, 'g')
    c.fill(oval(0, 13, 8.5), 'K').fill(oval(1, 13, 8.5), '*').fill(oval(3, 13.5, 8.5), 'c').fill(lambda x, y: oval(3, 13.5, 8.5)(x, y) and y > 15, 'b')
    for x, y in ((13, 11), (18, 13), (27, 10), (31, 13)):
        c.art(x, y, ['***', '***'])
    return c.art(20, 0, ['  KKKK  ', ' KyyyYK ', 'KyKKKKyK', 'KyK  KyK', 'KyYYYYYK', 'KKKKKKKK'])


def arch():
    """the arch of flowers of the wedding party, four wide and four high; palette gear"""
    c = Canvas(64, 64, GEAR)
    band = lambda a, b: (lambda x, y: a <= (math.hypot(x - 31.5, y - 30.5) if y < 31 else abs(x - 31.5)) <= b and y < 62)
    c.fill(band(17.5, 29.5), 'k').fill(band(18.5, 28.5), 'n')
    flower = [' aa  ', 'aaaa ', 'aayab', ' aabb', '  bb ']
    spots = [(31.5 - 23.5 * math.cos(k), 30.5 - 23.5 * math.sin(k)) for k in (.12, .5, .88, 1.26)] + [(8, 38), (8, 46), (8, 54)]
    for i, (x, y) in enumerate(spots):
        a, b = (('*', 'g'), ('r', 'R'))[i % 2]
        c.art(round(x + (-3, 2)[i % 2]) - 2, round(y) - 2, flower, {'a': a, 'b': b})
    c.box(1, 57, 15, 62, 'K', '*').h_line(2, 14, 61, 'g')
    c.mirror()
    return c.art(24, 1, [' KKK        KKK ', 'KrrrKK    KKrrrK', 'KrrrrrKKKKrrrrrK', 'KrRRrrrRRrrrRRrK', 'KrrrrRKRRKRrrrrK', ' KRRRKKRRKKRRRK ', '  KKKKRKKRKKKK  ', '   KRRRKKRRRK   ', '   KRRK  KRRK   ', '    KK    KK    '])


def cake():
    """the wedding cake, three floors high on its table; two wide and three high; palette gear"""
    c = Canvas(32, 48, GEAR)
    c.box(2, 33, 29, 46, 'K', '*').h_line(3, 28, 45, 'g')
    for x in (4, 5, 9, 13, 14):
        c.v_line(x, 38, 45, 'w')
    for x0, y0, y1 in ((4, 25, 35), (7, 17, 26), (10, 10, 18)):
        c.box(x0, y0, 31 - x0, y1, 'K', '*').v_line(30 - x0, y0 + 1, y1 - 1, 'g').h_line(x0 + 1, 30 - x0, y1 - 1, 'w')
        for x in range(x0 + 1, 16):
            c.v_line(x, y0 + 1, y0 + 1 + (x - x0) % 4 // 2, 'r')
    c.mirror()
    return c.art(11, 4, [' KKK  KKK ', 'KrrrKKrrrK', 'KrrrrrrrRK', ' KrrrrrRK ', '  KrrrRK  ', '   KrRK   ', '    KK    '])


def rings():
    """two rings somebody lost, one wide and one high, on the floor"""
    return Canvas(16, 16, FIT).art(1, 2, ['  KKK         ', ' K*gGK        ', '  KGK         ', ' KyyyK        ', 'KyKKKYK       ', 'KyK KYKKKK    ', 'KyK KYKyyyK   ', 'KYKKKYyKKKYK  ', ' KYYYKyK KYK  ', '  KKKKyK KYK  ', '     KYKKKYK  ', '      KYYYK   ', '       KKK    '])


def make(general):
    del general
    r = t.Rooms('gTileset_KalosHotel', BANKS)
    r.look('grand', 'grand', 'W', '.', grand_top, grand_low, marble, grand_mid, names=('ivory wall with gold', 'polished marble'), tall=True)
    r.look('corridor', 'corridor', 'G', 'g', corridor_top, corridor_low, parquet, names=('wine red paper over cream panels', 'parquet'))
    r.look('plain', 'plain', 'Y', 'c', plain_top, plain_low, boards, names=('pale green paper over wood', 'boards'))
    r.look('bath', 'bath', 'V', 'v', bath_top, bath_low, bath_floor, names=('tiled wall', 'white and blue tiles'))
    r.partition('I', 'corridor')
    r.partition('J', 'plain')
    r.rug('r', 'red carpet', 'red', 'gold', FIT, t.rim('u', 'y', 'R', 'r'), {'R': 'u', 'r': 'R'})
    r.rug('o', 'green carpet', 'green', 'fit', FIT, t.rim('u', 'y', 'R', 'r'), {'R': 'u', 'r': 'R'})
    r.mat('gold', 'grand', 'grand mat')
    r.mat('fit', 'plain')
    r.plants(['grand', 'corridor', 'plain'])
    for bank, looks, word in (('gold', ['grand', 'corridor'], 'grand '), ('fit', ['plain'], '')):
        r.stairs(bank, looks, word + 'stairs up', True)
        r.stairs(bank, looks, word + 'stairs down', False)
        r.lift(bank, looks, word + 'lift')
    for bank, look, word in (('gold', 'corridor', ''), ('fit', 'plain', 'plain ')):
        r.drawn(word + 'room door', room_door(), bank, WALL, [look])
        r.drawn(word + 'room door, open', room_door(True), bank, WALL, [look], solid=[[1, 1], [0, 0]], doors=[(0, 1), (1, 1)], behaviour={(0, 1): t.WAY, (1, 1): t.WAY})
    r.drawn('board of keys', key_board(), 'gear', WALL, ['plain', 'grand'])
    r.drawn('front desk', front_desk(6), 'fit', ('floor', 'open'), ['plain'], solid=[[1] + [0] * 5, [1] * 6], behaviour={(x, 1): COUNTER for x in range(1, 5)})
    r.drawn('grand front desk', front_desk(8), 'gold', ('floor', 'open'), ['grand'], solid=[[1] + [0] * 7, [1] * 8], behaviour={(x, 1): COUNTER for x in range(1, 7)})
    r.drawn('sofa', t.sofa(3), 'fit', FREE, ['plain'])
    r.drawn('grand sofa', t.sofa(3), 'gold', FREE, ['grand', 'red', 'corridor'])
    r.drawn('low table', t.low_table(), 'fit', ('open',), ['plain'])
    r.drawn('grand low table', t.low_table(), 'gold', ('open',), ['grand', 'red'])
    r.drawn('luggage', luggage(), 'gear', FREE, ['plain', 'grand', 'corridor'])
    r.drawn('trolley with luggage', trolley(), 'gold', FREE3, ['grand', 'corridor'], solid=[[0, 0], [1, 1], [1, 1]], over=(0,), near=True)
    r.drawn('bouquet on a pillar', bouquet(), 'gear', FREE3, ['grand', 'corridor'], solid=[[0, 0], [1, 1], [1, 1]], over=(0,), near=True)
    r.drawn('star in the floor', rosette(), 'grand', ('open',) * 4, ['grand'], solid=[[0] * 4] * 4, shade=False)
    r.drawn('column', boutique.column(), 'gold', AGAINST, ['grand'])
    r.drawn('column in the marble', shine_column(), 'grand', FREE, ['grand'], solid=[[0]] * 2, shade=False)
    r.drawn('window in the marble', shine_window(), 'grand', FREE, ['grand'], solid=[[0] * 3] * 2, shade=False)
    r.drawn('window with curtains', curtained(False), 'gear', WALL, ['plain', 'corridor', 'grand'])
    r.drawn('chandelier', t.chandelier(), 'gold', FREE, ['grand'], solid=[[0] * 3] * 2, over=(0, 1), near=True)
    r.drawn('grand piano', piano(), 'gold', FREE3, ['grand', 'red'], solid=[[0] * 4, [1] * 4, [1] * 4], over=(0,))
    r.drawn('picture', cafe.picture(), 'gear', ('top',), ['plain', 'corridor'], solid=[[1, 1]])
    r.drawn('cleaning cart', cart(), 'gear', FREE3, ['corridor', 'red', 'plain'], solid=[[0, 0], [1, 1], [1, 1]], over=(0,))
    r.drawn('bed', bed(2), 'fit', BED, ['plain'])
    r.drawn('red bed', bed(2), 'gold', BED, ['corridor'])
    r.drawn('double bed', bed(3), 'fit', BED, ['plain'])
    r.drawn('red double bed', bed(3), 'gold', BED, ['corridor'])
    r.drawn('four-poster bed', four_poster(), 'gold', ('top', 'low', 'floor', 'open'), ['corridor'])
    r.drawn('bedside table', bedside(), 'fit', LOW, ['plain'])
    r.drawn('red room bedside table', bedside(), 'gold', LOW, ['corridor'])
    r.drawn('wardrobe', wardrobe(), 'fit', AGAINST, ['plain'])
    r.drawn('dark wardrobe', wardrobe(), 'gold', AGAINST, ['corridor'])
    r.drawn('bath', tub(), 'gear', FREE, ['bath'], near=True)
    r.drawn('washbasin', boutique.basin(), 'gold', LOW, ['bath'])
    r.drawn('wedding arch', arch(), 'gear', ('open',) * 4, ['corridor', 'red'], solid=[[0] * 4] * 3 + [[1, 0, 0, 1]], over=(0, 1, 2), shade=False)
    r.drawn('wedding cake', cake(), 'gear', FREE3, ['corridor', 'red'], solid=[[0, 0], [1, 1], [1, 1]], over=(0,))
    r.drawn('long table with a white cloth', cafe.cloth(4), 'gold', FREE, ['corridor'])
    r.drawn('two rings', rings(), 'gold', ('open',), ['corridor', 'red'], solid=[[0]], shade=False)
    return r.s, ('The hotels of Kalos: the marble lobby, corridors, suites and bath of the grand one, and the plain ones of the small towns. '
        'Looks: W . the marble lobby, whose wall is THREE rows, so what stands against it begins one row lower; G g the grand corridor and its rooms; Y c the plain hotel; V v a bath. '
        'Partitions: I (corridor), J (plain). '
        'Carpets: r red, o green. '
        'Beds, bedside tables and washbasins begin in the lower row of the wall. '
        'A thing "on red" belongs inside the carpet, not on its rim. '
        "The clerk stands on the front desk's upper row. "
        '"room door, open", stairs and lifts are walked into (0x60) and want a door name when they lead anywhere. '
        'The star, the column and the window "in the marble" are flat floor.')
