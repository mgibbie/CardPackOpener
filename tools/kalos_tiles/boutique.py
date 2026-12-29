"""KalosBoutique: the small clothes shops of Kalos, the grand one in Lumiose, and the hairdressers of people and of FURFROU."""
import math

import town_rooms as t
from canvas import Canvas
from town_rooms import AGAINST, COUNTER, FIT, FREE, FREE3, GEAR, WALL

BANKS = {
    'shop': '5a4a6a ffffff fae6e6 eccdd5 ffffff f0e6ee d0bdd0 a48ba4 f0e6d8 e8dccc dccdbd cdbdb0 c0b0a6 ac9b95 e694ac',
    'couture': '3a2a4a fff6e6 7b4a73 6a3d64 a46a94 5a3258 4a2949 3a2042 f4eee0 e8dfcf d5c8b8 cbbfb4 bdb0a8 a4968f e6b852',
    'salon': '41525a ffffff d5eee6 b8dcd2 ffffff eef4f4 bccfd2 83a0a6 f4f6f4 d2dfe2 c0d0d5 bfcdd2 a6b8c0 95a8b2 5ab5ac',
    'fit': '5a4a6a ffffff faf0ea e2d0d0 f0c8a0 cd9b78 9b6a5a 6a4452 f6a4b4 de6a8b a4416a ffe67b dca03c d8dfea 929cb8',
    'gold': '3a2a4a ffffff f8efe0 dccbb8 f4e0b0 dcb878 a4784a 5a3a3c b483ac 83527b 5a3258 ffeb94 e0a840 dce2ea 8e94ac',
}


def shop_top(x, y):
    return 'v' if y == 7 or x % 8 == 3 else 'w'


def shop_low(x, y):
    if y < 4:
        return shop_top(x, 9)
    return 'K' if y in (4, 15) else '*' if y == 5 else 'D' if y == 14 else 'd' if y in (7, 12) and 2 <= x <= 13 or x in (2, 13) and 7 < y < 12 else 'm'


def shop_floor(x, y):
    return 'f' if x == 15 or y == 15 else 'b' if abs(x - 7) + abs(y - 7) < 3 else 'a'


def couture_top(x, y):
    if y == 7:
        return 'y'
    a, b = (x + 8 * (y // 16)) % 16 - 7.5, y - 11.5
    return 'v' if y == 8 else 'l' if abs(a) + abs(b) < 1.2 or abs(abs(a) + abs(b) * 1.4 - 5) < .8 else 'w'


def couture_mid(x, y):
    a, b = x - 7.5, y % 16 - 7.5
    return 'l' if abs(a) + abs(b) < 1.2 or abs(abs(a) + abs(b) * 1.4 - 5) < .8 else 'w'


def couture_low(x, y):
    if y < 3:
        return 'w'
    return 'K' if y in (3, 15) else 'y' if y in (4, 14) else 'D' if y == 13 else 'l' if x == 3 and 6 < y < 12 or y == 6 and 3 <= x <= 12 else 'd' if x == 13 and 5 < y < 12 or y == 12 and 2 < x else 'm'


def marble(x, y):
    """big pale slabs, a small dark stone where four of them meet, a vein now and then"""
    if min(x, 15 - x) + min(y, 15 - y) < 3:
        return 'f'
    return 'b' if x == 15 or y == 15 or 2 * x - y in (9, 10) and 3 < y < 13 else 'a'


def salon_top(x, y):
    return 'v' if y == 7 else 'y' if y == 14 else 'w'


def salon_low(x, y):
    """white wall tiles with a green line over them"""
    return 'K' if y in (2, 15) else 'v' if y < 2 else 'y' if y == 3 else 'D' if y == 14 else 'd' if x % 8 == 7 or y in (8, 13) else '*' if x % 8 == 0 or y in (4, 9) else 'm'


def salon_floor(x, y):
    return 'a' if (x // 8 + y // 8) % 2 == 0 else 'b'


CLOTHES = {'red': 'rR', 'blue': 'bB', 'sea': 'cb', 'gold': 'yY', 'green': 'nG', 'white': '*g', 'brown': 'oR', 'dark': 'Gk'}


def garment(c, x, y, kind, long):
    """one piece of clothing on its hanger, seen from its edge: six wide"""
    a, b = CLOTHES[kind]
    c.dot(x + 2, y - 2, 'K').dot(x + 2, y - 1, 'G').h_line(x + 1, x + 4, y, 'K')
    c.rect(x + 1, y + 1, x + 2, y + long, a).rect(x + 3, y + 1, x + 4, y + long, b).v_line(x, y + 1, y + long, 'K').v_line(x + 5, y + 1, y + long, 'K').h_line(x + 1, x + 4, y + long + 1, 'K')
    return c.dot(x + 1, y + 2, '*')


def rail(kinds):
    """clothes on a rail on wheels, two high"""
    n = len(kinds)
    w = {8: 48, 5: 32}[n]
    c = Canvas(w, 32, GEAR)
    for x in (1, w - 4):
        c.box(x, 2, x + 2, 28, 'K', 'w').rect(x - 1, 28, x + 3, 29, 'K')
    c.box(1, 2, w - 2, 5, 'K', 'w').h_line(4, w - 5, 24, 'K').h_line(4, w - 5, 25, 'g').h_line(4, w - 5, 26, 'K')
    for k, kind in enumerate(kinds):
        garment(c, 4 + k * 5, 6, kind, (13, 11, 14, 12)[k % 4])
    return c


def mirror():
    """a mirror taller than you, in a gilded frame, two wide and three high; palette gear"""
    c = Canvas(32, 48, GEAR)
    arch = lambda g: (lambda x, y: abs(x - 15.5) <= 11.5 - g and (y >= 14 or math.hypot(x - 15.5, (y - 14) * 1.05) <= 11.5 - g) and y <= 41 - g)
    c.fill(arch(-1), 'K').fill(arch(0), lambda x, y: 'y' if x < 15 and y < 38 else 'Y').fill(arch(2), 'o').fill(arch(3), 'c')
    c.fill(lambda x, y: arch(3)(x, y) and (x + y) % 40 in (24, 25, 26, 27, 30, 31), '*').fill(lambda x, y: arch(3)(x, y) and y > 33, lambda x, y: 'w' if y > 34 else 'g')
    c.art(11, 0, ['   KKKK   ', '  KyyyyK  ', ' KyrryYYK ', 'KyyrRYYYYK', ' KKyYYYKK '])
    return c.rect(4, 42, 10, 44, 'K').rect(5, 42, 9, 43, 'Y').rect(21, 42, 27, 44, 'K').rect(22, 42, 26, 43, 'Y')


def cabin(open_=False):
    """a changing cabin with its curtain, two wide and three high"""
    c = Canvas(32, 48, FIT)
    c.box(0, 3, 31, 45, 'K', 'w').rect(1, 4, 30, 8, 'l').h_line(1, 30, 4, 'w').h_line(1, 30, 8, 'm').h_line(1, 30, 9, 'K').box(4, 9, 27, 44, 'K', 'D')
    c.v_line(1, 10, 44, '*').v_line(3, 10, 44, 'v').v_line(28, 10, 44, '*').v_line(30, 10, 44, 'v').rect(5, 11, 26, 11, 'Y').rect(5, 38, 26, 43, 'v')
    if open_:
        c.rect(5, 12, 26, 37, 'u').rect(9, 14, 22, 32, 'g').fill(lambda x, y: (x + y) % 16 in (0, 1, 2), '*', (9, 14, 22, 32)).box(9, 14, 22, 32, 'Y')
    for x in range(5, 11 if open_ else 27):
        k = x % 6
        c.v_line(x, 12, 40 if k in (1, 2, 3) else 39, 'r' if k in (1, 2) else 'u' if k == 5 else 'R')
    return c.art(11, 5, [' KKKKKKKK ', 'KyyyyyyyyK', ' KKKKKKKK ']) if not open_ else c


def hat(c, x, y, a, b, band):
    return c.art(x, y, ['   KKKK   ', '  KaaabK  ', '  KaaabK  ', '  KccccK  ', 'KKaaaaabKK', 'KaaaaabbbK', ' KKKKKKKK '], {'a': a, 'b': b, 'c': band})


def hat_stand():
    """hats on a stand, one wide and two high; palette gear"""
    c = Canvas(16, 32, GEAR)
    c.box(7, 4, 9, 28, 'K', 'Y').art(3, 26, ['  KKKKKKK ', ' KoooooooK', ' KKKKKKKKK'])
    hat(c, 3, 0, 'r', 'R', 'y')
    hat(c, 0, 9, 'c', 'b', '*')
    return hat(c, 6, 15, 'y', 'Y', 'R')


def hat_shelf():
    """a board of hats on the wall, three wide and two high; palette gear"""
    c = Canvas(48, 32, GEAR)
    for y in (16, 27):
        c.box(1, y, 46, y + 3, 'K', 'Y').h_line(2, 45, y + 1, 'y')
    for k, x in enumerate((3, 18, 34)):
        hat(c, x, 9, *('rR*', 'nBy', '*gr')[k])
        hat(c, x + (k == 0) - (k == 2), 20, *('yYR', 'bBw', 'oRy')[k])
    return c


def folded():
    """shelves of folded clothes, two wide and three high; palette gear"""
    c = Canvas(32, 48, GEAR)
    c.box(1, 6, 30, 44, 'K', 'w').rect(2, 7, 29, 8, '*').box(3, 10, 28, 42, 'K', 'g')
    kinds = ['red', 'blue', 'gold', 'white', 'sea', 'brown', 'green', 'red', 'white']
    for j, y in enumerate((11, 22, 33)):
        for i, x in enumerate((4, 12, 20)):
            a, b = CLOTHES[kinds[j * 3 + i]]
            c.box(x, y + 2, x + 7, y + 5, 'K', a).h_line(x + 1, x + 6, y + 4, b).box(x, y + 5, x + 7, y + 8, 'K', b).h_line(x + 1, x + 6, y + 6, a)
        if j < 2:
            c.rect(4, y + 9, 27, y + 10, '*').h_line(4, 27, y + 10, 'K')
    return c


def mannequin(kind='red'):
    """a tailor's dummy in a dress, one wide and two high; palette gear"""
    a, b = CLOTHES[kind]
    c = Canvas(16, 32, GEAR)
    c.rect(7, 22, 8, 29, 'Y').art(3, 27, ['  KKKKKK  ', ' KooooooK ', ' KKKKKKKK '])
    c.art(1, 3, ['     KKKK     ', '     KwgK     ', '     KwgK     ', '   KKwwwgKK   ', '  Kx*xxxxXXK  ', '  KxxxxxxXXK  ', '  KKxxxxxXKK  ', '    KxxxXK    ', '    KyyyYK    ', '    KxxxXK    ',
                 '   KxxxxXXK   ', '   KxXxxXXK   ', '  KxxXxxXxXK  ', '  KxxXxxXxXK  ', ' KxxxXxxxXxXK ', ' KxxXxxxxXxXK ', ' KxxXxxxxXxXK ', ' K**********K ', '  KKKKKKKKKK  '], {'x': a, 'X': b})
    return c


def till(n, side=True):
    """a shop's counter with a till, n wide and two high; its left piece goes back to the wall"""
    w = n * 16
    c = Canvas(w, 32, FIT)
    c.box(0, 15, w - 1, 24, 'K', 'w').h_line(1, w - 2, 16, '*').h_line(1, w - 2, 23, 'v')
    c.box(0, -1, 14, 16, 'K', 'w').rect(1, 15, 13, 17, 'w').v_line(1, 0, 22, '*').v_line(13, 0, 14, 'v')
    c.box(0, 24, w - 1, 31, 'K', 'r').h_line(1, w - 2, 25, 'Y').h_line(1, w - 2, 30, 'u')
    for x in range(8, w - 2, 8):
        c.v_line(x, 26, 30, 'R')
    c.art(w - 23, 6, ['   KKKKKKK    ', '  KyygggGK    ', '  KDDDDDDK    ', '  KDyyyDDK    ', ' KKKKKKKKKK   ', 'Kg*g*g*gGGK   ', 'KgggggggGGK   ', 'Kg*g*g*gGGK   ', 'KKKKKKKKKKK   ', 'KGGGGYGGGGK   ', 'KKKKKKKKKKK   '])
    return c.art(20, 14, ['  K    K ', ' K KKKK K', 'KKKKKKKKK', 'KrrryrrRK', 'KrrryrrRK', 'KryyyyyRK', 'KRRRYRRRK', 'KKKKKKKKK'][1:])


def shoes():
    """a low table with shoes on it, two wide and two high; palette gear"""
    c = Canvas(32, 32, GEAR)
    c.box(3, 24, 6, 30, 'K', 'o').box(25, 24, 28, 30, 'K', 'o').box(1, 6, 30, 25, 'K', '*').rect(2, 21, 29, 24, 'g').h_line(2, 29, 20, 'w').h_line(2, 29, 21, 'K')
    for x, y, a, b in ((3, 8, 'r', 'R'), (17, 8, 'b', 'B'), (3, 14, 'y', 'Y'), (17, 14, 'k', 'G')):
        c.art(x, y, ['KK   KK   ', 'KaK  KaK  ', 'KaaKKKaaKK', 'KbbbbKbbbK', ' KKKK KKKK'][:5], {'a': a, 'b': b})
    return c


def pouf():
    """a low round seat with a button in the middle, two wide and two high"""
    c = Canvas(32, 32, FIT)
    for y in range(24, 14, -1):
        c.fill(t.ellipse(15.5, y, 13, 6.5), 'u' if y > 22 else 'R')
    c.fill(t.ellipse(15.5, 14.5, 13, 6.5), 'r').fill(t.ellipse(11.5, 12, 6, 2.4), 'w')
    c.fill(lambda x, y: c.get(x, y) == FIT['R'] and x % 6 == 3, 'u')
    return c.rect(15, 14, 16, 15, 'Y').outline('K', inside=False)


def barber_mirror():
    """a round-cornered mirror with bulbs and a shelf of bottles, two wide and two high; palette gear"""
    c = Canvas(32, 32, GEAR)
    c.box(3, 7, 28, 22, 'K', '*').box(5, 9, 26, 21, 'g', 'c').fill(lambda x, y: (x + y) % 18 in (0, 1, 2, 5), '*', (6, 10, 25, 20))
    for y in (10, 14, 18):
        c.dot(4, y, 'y').dot(27, y, 'y')
    c.box(1, 25, 30, 28, 'K', '*').h_line(2, 29, 27, 'g')
    for x, a, b in ((3, 'r', 'R'), (8, 'b', 'B'), (22, 'y', 'Y'), (26, 'n', 'B')):
        c.art(x, 19, [' K  ', 'KaK ', 'KabK', 'KabK', 'KabK', 'KabK'], {'a': a, 'b': b})
    return c


def barber_chair():
    """a barber's chair seen from behind its customer's front, two wide and two high"""
    c = Canvas(32, 32, FIT)
    c.fill(t.ellipse(15.5, 28, 9, 2.6), 'G').rect(13, 22, 18, 28, 'g').v_line(18, 22, 28, 'G')
    c.box(11, 0, 20, 6, 'K', 'r').h_line(12, 19, 1, 'w').box(7, 5, 24, 18, 'K', 'R').rect(8, 6, 23, 7, 'r').v_line(15, 8, 16, 'u').v_line(16, 8, 16, 'u')
    c.box(8, 15, 23, 22, 'K', 'r').h_line(9, 22, 21, 'R').h_line(9, 22, 20, 'R')
    for x in (3, 23):
        c.box(x, 11, x + 5, 15, 'K', '*').h_line(x + 1, x + 4, 14, 'g').rect(x + 2, 15, x + 3, 22, 'G')
    c.box(10, 22, 21, 25, 'K', 'g')
    return c.outline('K', inside=False)


def basin():
    """a washbasin for hair with a tap, two wide and two high, at the wall"""
    c = Canvas(32, 32, FIT)
    c.box(9, 20, 22, 30, 'K', 'w').v_line(21, 21, 29, 'v').h_line(10, 21, 21, 'v')
    c.fill(t.ellipse(15.5, 17, 14, 6.5), 'v').fill(t.ellipse(15.5, 14.5, 14, 6.5), '*').fill(t.ellipse(15.5, 14.5, 10.5, 4), 'G').fill(t.ellipse(15.5, 15.3, 10, 3), 'g').rect(15, 15, 16, 16, 'K')
    c.outline('K', inside=False)
    return c.art(12, 3, [' KKKKK  ', 'KggggGK ', 'KgKKKgK ', 'KgK KgK ', 'KgK KGK ', 'KgK  K  ', 'KgK     ', 'KGK     '])


def pole():
    """a barber's pole on the wall, one wide and two high; palette gear"""
    c = Canvas(16, 32, GEAR)
    c.box(4, 11, 11, 25, 'K', '*').fill(lambda x, y: (x + y) % 9 < 3, 'r', (5, 11, 10, 25)).fill(lambda x, y: 4 <= (x + y) % 9 < 6, 'b', (5, 11, 10, 25)).v_line(10, 11, 25, 'g')
    return c.art(3, 7, ['  KKKKKK  ', ' Ky*yyYYK ', 'KyyyyyYYYK', 'KKKKKKKKKK']).art(3, 25, ['KKKKKKKKKK', 'KyyyyyYYYK', ' KKKKKKKK '])


def furfrou():
    """a FURFROU on the grooming table: its front trimmed into balls, its back still shaggy; three wide and three high; palette gear"""
    c = Canvas(48, 48, GEAR)
    c.box(5, 36, 8, 46, 'K', 'g').box(39, 36, 42, 46, 'K', 'g').box(2, 27, 45, 38, 'K', 'b').rect(3, 28, 44, 34, 'c').h_line(3, 44, 28, '*').h_line(3, 44, 35, 'K')
    d = Canvas(48, 48, GEAR)
    fluff = lambda cx, cy, r: d.fill(lambda x, y: math.hypot(x - cx, y - cy) <= r, '*').fill(lambda x, y: math.hypot(x - cx, y - cy) <= r and math.hypot(x - cx + 1.5, y - cy + 1.8) > r - .4, 'g')
    d.rect(14, 22, 16, 31, 'G').rect(19, 22, 21, 31, 'G').rect(14, 16, 24, 24, 'G').h_line(14, 24, 16, 'g')
    fluff(15, 29.5, 2.8)
    fluff(20.5, 30.5, 2.8)
    fluff(17.5, 17, 5.6)
    d.rect(10, 7, 18, 13, 'G').rect(6, 10, 12, 13, 'G').rect(5, 10, 6, 11, 'k')
    fluff(16.5, 6, 5)
    fluff(20.5, 11, 3.4)
    d.dot(11, 9, 'r').dot(11, 10, 'k').rect(12, 1, 14, 2, 'r').rect(15, 2, 15, 3, 'R')
    # the back half nobody has cut yet: long hair in points
    d.fill(lambda x, y: ((x - 31) / 9.5) ** 2 + ((y - 20) / 8) ** 2 <= 1 or 22 <= x <= 40 and 20 <= y <= 28 + (x * 5) % 4, lambda x, y: 'g' if (x * 3 + y) % 7 == 0 or y > 26 and x % 3 == 0 else 'w' if x + y > 58 else '*')
    d.fill(t.ellipse(41, 14, 3.4, 5), lambda x, y: 'g' if (x + y) % 5 == 0 else '*')
    d.outline('K', inside=False)
    c.paste(d, 0, 1)
    return c.art(35, 31, ['  K K  ', ' KgKgK ', ' KK KK ']).art(8, 32, ['KKKKKK', 'KyYyYK', 'KKKKKK'])


def podium():
    """an evening gown on a gilded podium, two wide and three high"""
    c = Canvas(32, 48, FIT)
    for y in (39, 35):
        c.fill(t.ellipse(15.5, y, 15 if y > 36 else 13, 6), 'm' if y > 36 else 'l')
    c.fill(t.ellipse(15.5, 38, 13.4, 5.6), 'Y').fill(t.ellipse(15.5, 35.5, 13, 5.4), 'w').fill(t.ellipse(11, 34, 6, 2), '*')
    c.outline('K', inside=False)
    d = Canvas(32, 48, FIT)
    for y in range(8, 38):
        half = 4.6 if y < 13 else 4.6 - (y - 12) * .6 if y < 16 else 2.6 + (y - 16) * .47
        for x in range(32):
            a = x - 15.5
            if abs(a) <= half:
                fold = (a / half * 3.2) % 1.6
                d.dot(x, y, '*' if fold < .5 else 'w' if fold < 1.1 else 'v')
    d.rect(14, 2, 17, 8, 'm').v_line(17, 2, 8, 'd').h_line(14, 17, 2, 'l').h_line(13, 18, 15, 'y').h_line(13, 18, 16, 'Y').dot(15, 10, 'y').dot(16, 11, 'y')
    d.fill(lambda x, y: y in (31, 35) and d.get(x, y) and (x + y) % 3, 'Y')
    d.outline('K', inside=False)
    return c.paste(d, 0, 0)


def vitrine():
    """jewels under glass, two wide and two high"""
    c = Canvas(32, 32, FIT)
    c.box(3, 25, 6, 30, 'K', 'Y').box(25, 25, 28, 30, 'K', 'Y').box(1, 3, 30, 25, 'K', 'Y').h_line(2, 29, 4, 'y').rect(2, 21, 29, 24, 'm').h_line(2, 29, 21, 'y').h_line(2, 29, 20, 'K').box(3, 6, 28, 19, 'K', 'R')
    c.art(5, 8, ['  y  y  ', ' y    y ', ' Y    Y ', '  Y  Y  ', '   YY   ', '   gg   ', '   gG   ']).art(18, 8, [' *g ', '*gGG', ' gG ']).art(18, 13, [' y  y ', 'y yy y', 'Y YY Y', ' Y  Y '])
    for i in range(6):
        c.dot(15 + i - 3, 17 - i, 'g').dot(26 - i // 2, 8 + i, 'w' if i < 2 else 'R')
    return c


def column():
    """a white column with a gilded head, one wide and three high"""
    c = Canvas(16, 48, FIT)
    c.box(3, 7, 12, 42, 'K', 'w').v_line(4, 8, 41, '*').v_line(6, 10, 38, 'v').v_line(9, 10, 38, 'v').v_line(11, 8, 41, 'v')
    return c.box(1, 2, 14, 7, 'K', 'Y').h_line(2, 13, 3, 'y').box(1, 38, 14, 44, 'K', 'Y').h_line(2, 13, 39, 'y')


def rope():
    """a velvet rope between two gilded posts, three wide"""
    c = Canvas(48, 16, FIT)
    for x in range(6, 42):
        y = round(4 + 5 * math.sin(math.pi * (x - 6) / 35))
        c.v_line(x, y, y + 2, 'R').dot(x, y - 1, 'K').dot(x, y + 3, 'K').dot(x, y, 'r')
    for x in (2, 41):
        c.art(x, 0, [' KKK ', 'KyyYK', ' KYK ', ' KYK ', ' KYK ', ' KyK ', ' KYK ', ' KYK ', ' KYK ', ' KYK ', ' KYK ', ' KYK ', 'KyYYK', 'KKKKK'])
    return c


def bags():
    """three handbags, each lit in a niche of its own, three wide and two high"""
    c = Canvas(48, 32, FIT)
    for k, x in enumerate((1, 17, 33)):
        c.box(x, 7, x + 13, 27, 'K', 'Y').h_line(x + 1, x + 12, 8, 'y').box(x + 2, 10, x + 11, 24, 'K', 'w').rect(x + 3, 11, x + 10, 12, '*').rect(x + 3, 22, x + 10, 23, 'v')
        c.art(x + 3, 13, ['  KKKK  ', ' KK  KK ', 'KKKKKKKK', 'KaaaaabK', 'KaaYYabK', 'KaaaabbK', 'KKKKKKKK'], [{'a': 'R', 'b': 'u'}, {'a': 'm', 'b': 'd'}, {'a': 'g', 'b': 'G'}][k])
    return c


def picture():
    """a drawing of a dress in a thin frame, one wide and two high; palette gear"""
    c = Canvas(16, 32, GEAR)
    c.box(1, 8, 14, 27, 'K', 'Y').box(2, 9, 13, 26, 'y', '*')
    return c.art(4, 11, ['   KK   ', '   KK   ', '  rrrr  ', '  rrRR  ', '   rR   ', '   yY   ', '  rrRR  ', '  rrrR  ', ' rrrrRR ', ' rrRrRR ', 'rrrRrrRR', 'RRRRRRRR'])


def make(general):
    del general
    r = t.Rooms('gTileset_KalosBoutique', BANKS)
    r.look('shop', 'shop', 'W', '.', shop_top, shop_low, shop_floor, names=('rose paper over white panels', 'pale tiles'))
    r.look('couture', 'couture', 'Y', 'c', couture_top, couture_low, marble, couture_mid, names=('plum paper with gold', 'marble'), tall=True)
    r.look('salon', 'salon', 'B', 'b', salon_top, salon_low, salon_floor, names=('mint wall over white tiles', 'white and grey tiles'))
    r.partition('I', 'shop')
    r.rug('r', 'rose carpet', 'rose', 'fit', FIT, t.rim('R', '*', 'r', 'w'), {'r': 'R', 'w': 'r'})
    r.rug('o', 'plum carpet', 'plum', 'gold', FIT, t.rim('u', 'y', 'R', 'r'), {'R': 'u', 'r': 'R'})
    r.mat('fit', 'shop')
    r.mat('gold', 'couture', 'grand mat')
    r.mat('fit', 'salon', 'mat for the hairdresser')
    r.plants(['shop', 'couture', 'salon'])
    r.drawn('clothes rail', rail(['red', 'white', 'blue', 'gold', 'sea', 'brown', 'red', 'green']), 'gear', FREE, ['shop', 'rose', 'couture'])
    r.drawn('short clothes rail', rail(['blue', 'gold', 'white', 'red', 'sea']), 'gear', FREE, ['shop', 'rose'])
    r.drawn('tall mirror', mirror(), 'gear', AGAINST, ['shop', 'couture', 'salon'])
    r.drawn('changing cabin', cabin(), 'fit', AGAINST, ['shop'])
    r.drawn('changing cabin, open', cabin(True), 'fit', AGAINST, ['shop'])
    r.drawn('grand changing cabin', cabin(), 'gold', AGAINST, ['couture'])
    r.drawn('hat stand', hat_stand(), 'gear', FREE, ['shop', 'couture'], solid=[[0], [1]], over=(0,), near=True)
    r.drawn('shelf of hats', hat_shelf(), 'gear', WALL, ['shop', 'couture'])
    r.drawn('shelf of folded clothes', folded(), 'gear', AGAINST, ['shop'])
    for name, kind in (('mannequin in red', 'red'), ('mannequin in blue', 'blue'), ('mannequin in white', 'white')):
        r.drawn(name, mannequin(kind), 'gear', FREE, ['shop', 'couture'], solid=[[0], [1]], over=(0,), near=True)
    r.drawn('shop counter', till(4), 'fit', ('floor', 'open'), ['shop', 'salon'], behaviour={(1, 1): COUNTER, (2, 1): COUNTER})
    r.drawn('grand counter', till(5), 'gold', ('floor', 'open'), ['couture'], behaviour={(1, 1): COUNTER, (2, 1): COUNTER, (3, 1): COUNTER})
    r.drawn('table of shoes', shoes(), 'gear', FREE, ['shop', 'rose', 'couture'])
    r.drawn('pouf', pouf(), 'fit', FREE, ['shop', 'rose', 'salon'])
    r.drawn('plum pouf', pouf(), 'gold', FREE, ['couture', 'plum'])
    r.drawn('drawing of a dress', picture(), 'gear', WALL, ['shop', 'couture'])
    r.drawn("barber's mirror", barber_mirror(), 'gear', WALL, ['salon'])
    r.drawn("barber's chair", barber_chair(), 'fit', FREE, ['salon'])
    r.drawn('washbasin', basin(), 'fit', t.LOW, ['salon'])
    r.drawn("barber's pole", pole(), 'gear', WALL, ['salon'])
    r.drawn('FURFROU on the table', furfrou(), 'gear', FREE3, ['salon'], solid=[[0] * 3, [1] * 3, [1] * 3], over=(0,))
    r.drawn('gown on a podium', podium(), 'gold', FREE3, ['couture', 'plum'], solid=[[0, 0], [1, 1], [1, 1]], over=(0,))
    r.drawn('jewels under glass', vitrine(), 'gold', FREE, ['couture', 'plum'])
    r.drawn('column', column(), 'gold', AGAINST, ['couture'])
    r.drawn('velvet rope', rope(), 'gold', ('open',), ['couture', 'plum'])
    r.drawn('handbags in niches', bags(), 'gold', WALL, ['couture'])
    r.drawn('chandelier', t.chandelier(), 'gold', FREE, ['couture', 'plum'], over=(0, 1))
    return r.s, ("The boutiques of Kalos: the small shop, the grand couture house of Lumiose and the hairdresser's. "
        'Looks: W . the shop; Y c the couture house, whose wall is THREE rows, so what stands against it begins one row lower; B b the hairdresser. '
        'I is a partition of the shop. '
        'Carpets: r rose, o plum. '
        'Things that stand in the shaded row under the wall have a second name, "... next to the wall". '
        'The person behind a counter stands on the row above it.')
