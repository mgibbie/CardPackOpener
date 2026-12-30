"""KalosCafe: the cafes of Kalos, its restaurants with white cloths, and the all red cafe of LYSANDRE."""
import math

import town_rooms as t
from canvas import Canvas
from town_rooms import AGAINST, COUNTER, FIT, FREE, GEAR, WALL

BANKS = {
    'cafe': '4a4a6a ffffff f6eed5 e6d5b4 bd8b5a a4734a 7b524a 5a3942 f6e6c5 ecd8b0 dfc598 cdb58b c0a57d ac8f6c d5a441',
    'dine': '4a4a5a ffffff c5d5b4 b0c4a0 f6f6ee dedecd acac9c 73736a e6b483 dea877 cd945f b98a5c b18156 a0714b d5b452',
    'red': '4a2039 ffe6d5 cd4a4a b43d42 943139 7b2931 62203a 4a1831 e66a5a dc5c50 c84a48 b43d42 a4333c 8b2939 ffc55a',
    'fit': '4a4a6a ffffff f6eed5 d5c5a4 e6b47b bd835a 8b5a41 5a3942 f68b73 d5524a 94314a ffe67b d59c39 cdd5de 8b94ac',
    'redfit': '4a2039 fff6e6 ffd5c5 ee9c8b de6a52 b43d42 8b2939 5a1831 ff8b6a e64a41 a42939 ffe67b e69c39 f6c5bd b46a73',
}


def cafe_top(x, y):
    return 'v' if y == 7 else 'w'


def cafe_low(x, y):
    if y < 4:
        return 'w'
    return 'K' if y in (4, 15) else 'l' if y == 5 else 'D' if y == 14 else 'd' if x % 8 == 0 or y == 13 else 'l' if x % 8 == 1 else 'm'


def cafe_floor(x, y):
    return 'a' if (x // 8 + y // 8) % 2 == 0 else 'b'


def dine_top(x, y):
    return 'v' if y in (7, 9) and (y == 7 or 2 <= x <= 13) or x in (2, 13) and y > 9 else '*' if x == 3 and y > 9 or y == 10 and 3 <= x <= 12 else 'w'


def dine_mid(x, y):
    return 'v' if x in (2, 13) else '*' if x == 3 else 'w'


def dine_low(x, y):
    if y < 6:
        return 'v' if x in (2, 13) and y < 3 or y == 3 and 2 <= x <= 13 or y == 5 else 'w'
    return 'K' if y in (6, 15) else 'l' if y == 7 else 'D' if y == 14 else 'd' if x in (2, 13) and 8 < y < 13 or y in (9, 12) and 2 <= x <= 13 else 'l' if y < 13 else 'm'


def dine_floor(x, y):
    """parquet in small squares, their boards lying one way and the other"""
    a, b = (x % 8, y % 8) if (x // 8 + y // 8) % 2 == 0 else (y % 8, x % 8)
    return 'f' if b == 7 else 'b' if b == 3 or a == 7 else 'a'


def red_top(x, y):
    return 'v' if y == 7 or x % 8 in (6, 7) else 'w'


def red_low(x, y):
    if y < 4:
        return red_top(x, 9)
    return 'K' if y in (4, 15) else 'y' if y == 5 else 'D' if y == 14 else 'd' if x in (2, 13) and 7 < y < 12 or y in (7, 12) and 2 <= x <= 13 else 'l' if y == 6 else 'm'


def red_floor(x, y):
    return 'f' if x == 15 or y == 15 else 'a' if x == 0 or y == 0 or x + y in (13, 14, 16, 17) and 5 <= x <= 10 else 'b'


def zinc(n):
    """a zinc counter: n wide and two high, the piece at its left goes back to the wall; a coffee machine on it"""
    w = n * 16
    c = Canvas(w, 32, FIT)
    c.box(0, 15, w - 1, 24, 'K', 'g').h_line(1, w - 2, 16, '*').h_line(1, w - 2, 23, 'G')
    c.box(0, -1, 14, 16, 'K', 'g').rect(1, 15, 13, 17, 'g').v_line(1, 0, 22, '*').v_line(13, 0, 14, 'G')
    for x in range(22, w - 40, 15):
        c.h_line(x, x + 5, 18, '*').h_line(x + 2, x + 5, 19, '*').dot(x + 4, 20, '*')
    t.panelled(c, 0, 24, w - 1, 31)
    t.cup(c, 20, 17)
    machine(c, w - 30, 0)
    return c


def machine(c, x, y):
    """the coffee machine: a brass and steel box with two spouts and cups under them"""
    c.box(x + 2, y + 1, x + 25, y + 5, 'K', 'Y').h_line(x + 3, x + 24, y + 2, 'y').box(x, y + 4, x + 27, y + 21, 'K', 'g').rect(x + 1, y + 5, x + 26, y + 6, '*')
    c.rect(x + 1, y + 8, x + 26, y + 9, 'R').rect(x + 2, y + 12, x + 25, y + 18, 'D').rect(x + 1, y + 19, x + 26, y + 20, 'G')
    for a in (6, 17):
        c.rect(x + a, y + 10, x + a + 3, y + 12, 'G').h_line(x + a, x + a + 3, y + 10, '*').art(x + a - 1, y + 15, ['******', '*wwwvw', ' wwvv '])
    return c


def cakes():
    """a glass case of cakes, two wide and two high; it stands where a counter would"""
    c = Canvas(32, 32, FIT)
    c.box(0, 5, 31, 25, 'K', 'w').rect(1, 6, 30, 7, '*').h_line(1, 30, 8, 'G').h_line(1, 30, 16, 'G').h_line(1, 30, 17, 'g')
    for k, x in enumerate((3, 12, 21)):
        c.art(x, 11, [['  rr   ', ' rwwr  ', 'KwwwwK ', 'KdddDK ', 'K****K '], ['   R   ', ' wwww  ', 'KlllmK ', 'KrrrRK ', 'K****K '], ['  yy   ', ' yyyY  ', 'KyyYYK ', 'KdddDK ', 'K****K ']][k])
        c.art(x, 20, [['  dd   ', ' dmmD  ', 'KmmddK ', 'KdddDK ', 'K****K '], ['  ww   ', ' wrrv  ', 'KwwvvK ', 'KrrrRK ', 'K****K '], ['  R    ', ' lllm  ', 'KllmmK ', 'KmmmdK ', 'K****K ']][k])
    for i in range(5):
        c.dot(27 - i, 10 + i, '*').dot(28 - i, 10 + i, '*')
    return t.panelled(c, 0, 25, 31, 31)


def bottles(w=3):
    """a mirror behind bottles, on the wall"""
    c, r = Canvas(w * 16, 32, FIT), w * 16 - 1
    c.box(1, 7, r - 1, 27, 'K', 'm').h_line(2, r - 2, 8, 'l').v_line(2, 8, 26, 'l').box(4, 10, r - 4, 25, 'd', 'g')
    kinds = ('uR', 'dm', 'Rr', 'Yy', 'DG', 'vw')
    for j, y in enumerate((11, 19)):
        for k in range((r - 9) // 5):
            a, b = kinds[(k * 5 + j * 2) % 6]
            c.art(5 + k * 5, y, [' Y  ', ' x  ', 'xXx ', 'xXx ', 'xxx '], {'x': a, 'X': b})
        c.h_line(4, r - 4, y + 5, 'l').h_line(4, r - 4, y + 6, 'd')
    return c


def bistro():
    """a small round marble table on an iron foot, two wide and two high"""
    c = Canvas(32, 32, FIT)
    c.rect(14, 18, 17, 27, 'G').v_line(14, 18, 27, 'g').rect(10, 27, 21, 28, 'G')
    c.fill(t.ellipse(15.5, 14, 13, 8.6), 'v').fill(t.ellipse(15.5, 11.5, 13, 8.6), 'w').fill(t.ellipse(12, 9.5, 6, 3.4), '*')
    return c.outline('K', inside=False)


def bistro_cups():
    return t.cup(t.cup(bistro(), 5, 10), 18, 7)


def bistro_flower():
    c = bistro().art(12, 1, ['  rr    ', ' rRrr r ', ' rrrRrRr', '  rR rr ', ' d d d  ', '  KKKK  ', ' Kg*gGK ', ' Kg*gGK ', ' Kg*gGK ', '  KKKK  '])
    return t.cup(c, 20, 11)


def window(rain=False):
    """a wide window on the street, three wide and two high; palette gear"""
    c = Canvas(48, 32, GEAR)
    c.box(1, 7, 46, 27, 'K', 'o').h_line(2, 45, 8, 'Y').box(4, 10, 43, 24, 'K', 'c')
    if rain:
        c.rect(5, 11, 42, 23, 'G').fill(lambda x, y: y > 18 and (x // 5 * 3 % 7) + y > 22, 'B', (5, 11, 42, 23))
        for x, y in ((7, 13), (12, 16), (19, 13), (21, 19), (27, 13), (34, 16), (37, 13), (40, 18), (9, 20), (28, 20), (24, 15)):
            c.v_line(x, y, y + 2, 'c').dot(x, y + 3, '*')
    else:
        c.fill(lambda x, y: math.hypot((x - 9) / 6, (y - 19) / 5) <= 1 or math.hypot((x - 40) / 6, (y - 20) / 4) <= 1, 'n', (5, 11, 42, 23)).rect(5, 21, 42, 23, 'g')
        c.box(18, 14, 29, 21, 'g', 'w').rect(20, 16, 21, 18, 'b').rect(25, 16, 26, 18, 'b').rect(17, 13, 30, 14, 'b')
        for i in range(8):
            c.dot(14 - i, 11 + i, '*').dot(15 - i, 11 + i, '*').dot(41 - i, 12 + i, '*')
    c.v_line(16, 10, 24, 'o').v_line(31, 10, 24, 'o')
    for x in range(3, 45):
        c.v_line(x, 9, 12 + (x % 6 in (2, 3)), '*' if x % 6 < 3 else 'r').dot(x, 9, 'K')
    return c.box(0, 25, 47, 28, 'K', 'w').h_line(1, 46, 27, 'g')


def posters():
    """two film posters, two wide and two high; palette gear"""
    c = Canvas(32, 32, GEAR)
    c.box(1, 8, 14, 27, 'K', 'B').fill(t.ellipse(9, 14, 3.4, 3.4), 'y').rect(2, 20, 13, 21, 'k').art(4, 13, ['  kk  ', '  kkk ', ' kkk  ', ' kkkk ', 'k kk k', '  kk  ', ' k kk ', ' k  k ']).h_line(4, 11, 23, 'r').h_line(5, 10, 25, 'w')
    c.box(17, 8, 30, 27, 'K', 'R').rect(18, 9, 29, 20, 'r').art(20, 10, ['  yyyy  ', ' yyyyyy ', ' yyYYyY ', ' yYYYY  ', '  YYYY  ', '   YY   ', ' cccccc ', 'cc*cc*cc', 'cc*cc*cc', 'cccccccc', 'cccccccc']).h_line(20, 27, 23, 'y').h_line(21, 26, 25, 'w')
    return c


def swords():
    """two fencing swords crossed over a shield, two wide and two high; palette gear"""
    c = Canvas(32, 32, GEAR)
    c.fill(lambda x, y: abs(x - 15.5) <= (8 if y < 17 else 8 - (y - 17) * .85) and 8 <= y <= 26, 'r').fill(lambda x, y: 16 <= x and c.get(x, y) == GEAR['r'], 'R').outline('K', inside=False)
    for right in (0, 1):
        for k in range(29):
            x, y = 1 + k, 5 + k * 23 // 28
            a = 31 - x if right else x
            blade = k < 20
            c.dot(a, y - 1, 'K').dot(a, y, '*' if blade else 'y').dot(a, y + 1, 'g' if blade else 'o').dot(a, y + 2, 'K')
    for a, flip in ((17, False), (8, True)):
        c.art(a, 18, ['   KKK  ', '  KyyyK ', '  KyYYyK', ' KyYKYyK', 'KyYK KK ', 'KyyK    ', ' KK     '], flip=flip)
    return c


def photographs():
    """photographs pegged on a string, three wide; they hang in the air"""
    c = Canvas(48, 16, GEAR)
    for x in range(48):
        c.dot(x, round(1.4 * math.sin(math.pi * x / 47)), 'K')
    for k, (x, y) in enumerate(((3, 3), (18, 4), (34, 3))):
        c.box(x, y, x + 10, y + 10, 'K', '*').rect(x + 2, y + 2, x + 8, y + 4, 'cyb'[k]).rect(x + 2, y + 5, x + 8, y + 7, 'nRB'[k]).rect(x + 4, y + 3, x + 5, y + 5, 'ok*'[k]).rect(x + 5, y - 2, x + 5, y + 1, 'r')
    return c


def lamp():
    """a lamp on the wall, one tile"""
    return Canvas(16, 16, FIT).art(3, 7, ['   KKKK   ', '  Ky**yK  ', ' Ky***yYK ', 'Kyyy*yyyYK', 'KKKKKKKKKK', '   KYYK   ', '    KYK   ', '     K    '])


def picture():
    """a framed picture of a boat, two wide and one high; palette gear"""
    c = Canvas(32, 16, GEAR)
    c.box(5, 2, 26, 15, 'K', 'Y').box(7, 4, 24, 13, 'o', 'c').rect(8, 10, 23, 12, 'b').fill(lambda x, y: 0 <= x - 15 <= (y - 4) * .9, '*', (15, 5, 21, 9)).rect(12, 9, 20, 10, 'r')
    return c


def slate():
    """the dishes of the day chalked on a slate, one wide and two high; palette gear"""
    c = Canvas(16, 32, GEAR)
    c.box(1, 7, 14, 27, 'K', 'o').box(2, 8, 13, 26, 'Y', 'k')
    for y, a, b, k in ((10, 4, 11, 'y'), (13, 4, 9, 'w'), (15, 4, 10, 'w'), (17, 4, 8, 'w'), (20, 4, 10, 'w'), (22, 4, 9, 'w')):
        c.h_line(a, b, y, k)
    return c


def cloth(w, what='plain'):
    """a dining table under a white cloth that hangs down in folds: w wide, two high"""
    c, r, b = Canvas(w * 16, 32, FIT), w * 16 - 1, 31
    for x in (4, r - 6):
        c.box(x, b - 5, x + 2, b - 1, 'K', 'd')
    c.rect(1, 3, r - 1, b - 4, '*').rect(1, b - 11, r - 1, b - 4, 'w')
    for x in range(2, r - 1):
        if x % 7 in (0, 1):
            c.v_line(x, b - 10 + x % 7, b - 4, 'v')
    c.h_line(2, r - 2, b - 12, 'v').box(1, 3, r - 1, b - 3, 'K').dot(1, 3, 0).dot(r - 1, 3, 0)
    if what == 'patched':
        c.box(5, 6, 12, 12, 'R', 'r').h_line(6, 11, 9, 'w').v_line(8, 7, 11, 'w').box(19, b - 11, 25, b - 6, 'Y', 'y')
        return t.plate(c, r - 13, 8)
    for k in range(w // 2):
        x = 3 + k * 32 if w > 2 else 2
        t.plate(c, x + 1, 8, 'fish' if k % 2 == 0 else 'steak')
        t.plate(c, x + 18, 8, 'steak' if k % 2 == 0 else 'cake')
        if what == 'candles':
            c.art(x + 10, 0, ['   y   ', '  yyY  ', '  y*Y  ', '   Y   ', '  K*K  ', '  K*K  ', '  KwK  ', '  KwK  ', '  KwK  ', ' KyYYK ', '  KKK  '])
        else:
            c.art(x + 11, 2, [' rr r', 'rRrRr', ' rrrR', ' d d ', ' KKK ', 'Kg*GK', 'Kg*GK', ' KKK '])
    return c


def painters():
    """a ladder against the wall with pots of paint at its foot, two wide and three high"""
    c = Canvas(32, 48, FIT)
    for y in range(4, 42):
        x = 4 + (42 - y) // 6
        if y % 7 in (1, 2, 3):
            c.h_line(x + 3, x + 10, y, 'K' if y % 7 != 2 else 'l')
        c.rect(x, y, x + 2, y, 'l').dot(x - 1, y, 'K').dot(x + 3, y, 'K').rect(x + 11, y, x + 13, y, 'm').dot(x + 10, y, 'K').dot(x + 14, y, 'K')
    for x, y, a, b in ((21, 31, 'r', 'R'), (13, 36, 'g', '*')):
        c.art(x, y, [' KKKKKKK ', 'KaaaaaabK', 'KabbbbabK', 'KKaaaaaKK', 'K*gaggGGK', 'K*gaggGGK', 'K*ggggGGK', ' KKKKKKK '], {'a': a, 'b': b})
    return c


def river():
    """an oval counter with a little river on it that carries plates round; eight wide and four high, the cook stands inside; palette gear"""
    c = Canvas(128, 64, GEAR)

    def oval(g, r, x=63, top=0, low=56):
        """a rounded box, g smaller than the counter on every side"""
        cy, ry, rx, q = (top + low) / 2, (low - top) / 2 - g, x - g, max(1, r - g * .7)
        return lambda a, b: math.hypot(max(0, abs(a - 63.5) - (rx - q)) / q, max(0, abs(b - cy) - (ry - q)) / q) <= 1
    c.fill(lambda x, y: any(oval(0, 13)(x, y - k) for k in range(8)), lambda x, y: 'k' if y > 62 else 'Y' if x % 8 == 1 else 'R' if x % 8 == 7 else 'o')
    c.outline('K')
    for g, k in ((0, 'K'), (1, 'y'), (2, 'Y'), (3, 'K')):
        c.fill(oval(g, 13), k)
    c.fill(oval(4, 13), lambda x, y: 'c' if (x + y * 5) % 16 < 4 and y % 3 == 0 else 'b')
    for g, k in ((-3, 'K'), (-2, 'y'), (-1, 'Y'), (0, 'K')):
        c.fill(oval(g, 4, 48, 16, 43), k)
    c.fill(lambda x, y: 16 <= x < 112 and 16 <= y < 43, 0)
    foods = (['rrwr', 'wwww'], ['yyoy', 'wwww'], ['oRRo', '*ww*'], ['nknn', 'w**w'])
    spots = [(12 + k * 24, 6) for k in range(5)] + [(24 + k * 24, 47) for k in range(4)] + [(4, 25), (116, 25)]
    for k, (x, y) in enumerate(spots):
        c.art(x, y, [' KKKKKK ', 'K******K', 'K******K', 'KwwwwwwK', ' KKKKKK ']).art(x + 2, y + 1, foods[k % 4])
    return c


def wine():
    """bottles lying in a rack, two wide and three high"""
    c = Canvas(32, 48, FIT)
    c.box(1, 4, 30, 42, 'K', 'm').rect(2, 5, 29, 7, 'l').box(3, 9, 28, 39, 'K', 'D')
    for j in range(5):
        for k in range(4):
            x, y = 4 + k * 6, 10 + j * 6
            c.h_line(x, x + 5, y + 5, 'm').v_line(x + 5, y, y + 5, 'm')
            if (j + k * 2) % 5:
                c.art(x, y, [' uuu ', 'uRyRu', 'uRRRu', ' uuu '] if (j * 3 + k) % 4 else [' ddd ', 'dYyYd', 'dYYYd', ' ddd '])
    return c.rect(3, 43, 6, 44, 'K').rect(25, 43, 28, 44, 'K')


def sideboard():
    """a waiter's sideboard with glasses and folded napkins, two wide and three high"""
    c = Canvas(32, 48, FIT)
    c.box(1, 17, 30, 26, 'K', 'l').h_line(2, 29, 25, 'm').box(1, 26, 30, 43, 'K', 'm')
    for x in (3, 16):
        c.box(x, 29, x + 12, 40, 'd', 'm').h_line(x + 1, x + 11, 30, 'l').rect(x + 5, 34, x + 7, 34, 'y')
    for x in (3, 10):
        c.art(x, 11, [' KKKKK ', 'K*g*gGK', 'K*rrRGK', ' KrRGK ', '  KgK  ', '  KgK  ', ' KggGK ', ' KKKKK '])
    return c.art(19, 15, ['  KKKKKK ', ' K*****vK', ' KvvvvvvK', ' K*****vK', ' KvvvvvvK', '  KKKKKK '])


def shelves(open_=False):
    """a tall bookcase nobody reads: closed, or slid aside with the way behind it; two wide and three high"""
    c = Canvas(32, 48, FIT)
    if open_:
        c.box(2, 6, 29, 32, 'K', 'D').rect(4, 8, 27, 31, 'K')
        for k in range(5):
            c.rect(5 + k, 28 - k * 4, 26 - k, 30 - k * 4, 'mmddD'[k]).h_line(5 + k, 26 - k, 28 - k * 4, 'lmmdd'[k])
        return c.v_line(3, 7, 31, 'Y').v_line(28, 7, 31, 'Y').h_line(3, 28, 7, 'Y')
    c.box(1, 3, 30, 43, 'K', 'm').rect(2, 4, 29, 5, 'l').h_line(2, 29, 7, 'Y')
    for j, y in enumerate((9, 20, 31)):
        c.box(3, y, 28, y + 9, 'K', 'D')
        for x in range(4, 28):
            k = x // 4
            if x % 4 != 3:
                c.v_line(x, y + 1 + (k + j) % 3, y + 8, 'rRvYg'[(k * 3 + j) % 5]).dot(x, y + 4 + (k + j) % 3, 'y' if (k + j) % 2 else 'w')
    return c.h_line(2, 29, 42, 'd')


def emblem():
    """a golden flame in a ring, on the wall, two wide and two high"""
    c = Canvas(32, 32, FIT)
    ring = lambda x, y: math.hypot(x - 15.5, y - 18)
    c.fill(lambda x, y: ring(x, y) <= 10.6, lambda x, y: 'u' if ring(x, y) < 8 else 'y' if x + y < 34 else 'Y')
    c.art(9, 9, ['      y       ', '     yy       ', '     yyy  y   ', '  y  yyyy yy  ', '  yy yYyyyyy  ', ' yyyyyYYyYyyy ', ' yyYyyYrYYyYy ', ' yYYyYrrrYYYy ',
                 ' yYrYrr*rrYYy ', '  YYrr**rrYY  ', '  YYrr**rrYY  ', '   YYrrrrYY   ', '     YYYY     '])
    return c.outline('K', inside=False)


def make(general):
    del general
    r = t.Rooms('gTileset_KalosCafe', BANKS)
    r.look('cafe', 'cafe', 'W', '.', cafe_top, cafe_low, cafe_floor, names=('cream wall with brown boards', 'pale chequered tiles'))
    r.look('restaurant', 'dine', 'Y', 'c', dine_top, dine_low, dine_floor, dine_mid, names=('sage panels over white boards', 'fishbone parquet'))
    r.look('red', 'red', 'B', 'b', red_top, red_low, red_floor, names=('red striped wall', 'red tiles'))
    r.partition('I', 'cafe')
    r.rug('r', 'red carpet', 'carpet', 'fit', FIT, t.rim('u', 'Y', 'R', 'u'), {'R': 'u'})
    both = ['cafe', 'restaurant']
    r.mat('fit', 'cafe')
    r.mat('fit', 'restaurant', 'mat for the restaurant')
    r.mat('redfit', 'red', 'red mat')
    r.plants(['cafe', 'restaurant', 'red'])
    for bank, looks, red in (('fit', both, ''), ('redfit', ['red'], 'red ')):
        seats = looks if red else looks + ['carpet']
        r.drawn(red + 'zinc counter', zinc(6), bank, ('floor', 'open'), looks[:1], behaviour={(x, 1): COUNTER for x in range(4)})
        r.drawn(red + 'cake case', cakes(), bank, FREE, looks, behaviour={(0, 1): COUNTER, (1, 1): COUNTER})
        r.drawn(red + 'bottles', bottles(), bank, WALL, looks)
        r.drawn(red + 'round table', bistro_cups(), bank, FREE, looks)
        r.drawn(red + 'chair, faces right', t.side_chair(), bank, ('open',), seats, solid=[[0]])
        r.drawn(red + 'chair, faces left', t.flipped(t.side_chair()), bank, ('open',), seats, solid=[[0]])
        r.drawn(red + 'stool', t.stool(), bank, ('open',), looks, solid=[[0]])
        r.drawn(red + 'wall lamp', lamp(), bank, ('top',), looks)
    r.drawn('round table with flowers', bistro_flower(), 'fit', FREE, both)
    r.drawn('window', window(), 'gear', WALL, both)
    r.drawn('window in the rain', window(True), 'gear', WALL, ['cafe'])
    r.drawn('film posters', posters(), 'gear', WALL, ['cafe'])
    r.drawn('crossed swords', swords(), 'gear', WALL, ['cafe'])
    r.drawn('photographs on a string', photographs(), 'gear', ('open',), ['cafe'], over=(0,))
    r.drawn('picture', picture(), 'gear', ('top',), both)
    r.drawn('slate', slate(), 'gear', WALL, both)
    r.drawn('table with a white cloth', cloth(2), 'fit', FREE, ['restaurant', 'carpet'])
    r.drawn('long table with a white cloth', cloth(4), 'fit', FREE, ['restaurant'])
    r.drawn('table with candles', cloth(2, 'candles'), 'fit', FREE, ['restaurant', 'carpet'])
    r.drawn('table with a patched cloth', cloth(2, 'patched'), 'fit', FREE, ['restaurant'])
    r.drawn('ladder and paint', painters(), 'fit', AGAINST, ['restaurant'], solid=[[1, 1], [1, 1], [1, 1]])
    r.drawn('chandelier', t.chandelier(), 'fit', FREE, ['restaurant', 'carpet'], over=(0, 1))
    r.drawn('chandelier next to the wall', t.chandelier(), 'fit', ('floor', 'open'), ['restaurant'], over=(0, 1))
    r.drawn('river of plates', river(), 'gear', ('open',) * 4, ['restaurant'], solid=[[1] * 8, [1] + [0] * 6 + [1], [1] + [0] * 6 + [1], [1] * 8], behaviour={(x, 3): COUNTER for x in range(8)})
    r.drawn('wine rack', wine(), 'fit', AGAINST, ['restaurant', 'cafe'])
    r.drawn('sideboard', sideboard(), 'fit', AGAINST, both)
    r.drawn('red bookcase', shelves(), 'redfit', AGAINST, ['red'])
    r.drawn('red bookcase, open', shelves(True), 'redfit', AGAINST, ['red'], solid=[[1, 1], [0, 0], [0, 0]], doors=[(0, 1), (1, 1)], behaviour={(0, 1): t.WAY, (1, 1): t.WAY})
    r.drawn('red sofa', t.sofa(), 'redfit', FREE, ['red'])
    r.drawn('red emblem', emblem(), 'redfit', WALL, ['red'])
    return r.s, ('The cafes and restaurants of Kalos: a warm cafe, a dining room with white cloths, and the all-red cafe of a man who loves one colour. '
        'Looks: W . the cafe; Y c the restaurant; B b the all-red cafe. '
        'One look a room; walls are two rows. '
        'I is a partition of the cafe (white from above, its face below). r is the red carpet. '
        'Furniture bears the look it stands in: "round table on red", or a name of its own; "stamps" shows them. '
        'The person behind the zinc counter stands in the shaded row above it and is talked to across it. '
        'In "river of plates" the cook stands on its third row. '
        '"red bookcase, open" is a way (0x60) and wants a door name. '
        '"chandelier" and "photographs on a string" hang over the player.')
