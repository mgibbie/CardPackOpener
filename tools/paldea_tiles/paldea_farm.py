"""The farms and small towns of PALDEA: stubble fields, dry walls, the watch towers, windmills, barrels, sunflowers, and the GYM that every town has."""
import math

import hisui
from build import Layer
from canvas import Canvas
from hisui import LEAF, ROCK
from hisui_plants import fence, shade
from paldea_houses import HOUSE
from paldea_kit import KIT

hisui.GROUNDS.update({
    'stubble': ('stubble field', 'way', 'Y', ((0, 1, ['oYoy oYYoyoY oYo']), (0, 2, ['y Oy  yO y Oy  y']), (0, 5, ['oYYoyYoYoYYoyYoY']), (0, 6, [' yO y  Oy  yO y ']), (0, 9, ['YoYoyYYoYoyYYoYo']), (0, 10, ['O y  yO  y  yO y']), (0, 13, ['yoYYoYoyoYYoYoyY']), (0, 14, [' O yO  y O yO  y'])), 'Ooo', 'oo', 'oy', 0, ()),
})


def dry_wall(near):
    """a wall of flat field stones without mortar, as high as a knee"""
    c = Canvas(16, 16, ROCK)
    east, west, north, south = (bool(near & b) for b in (2, 8, 1, 4))

    def stones(x0, x1, y0, y1):
        c.rect(x0, y0, x1, y1, 'K')
        for n, y in enumerate(range(y0 + 1, y1, 4)):
            x = x0 - (n % 2) * 3
            while x <= x1:
                a, b = max(x, x0) + (x <= x0 and x0 > 0), min(x + 5, x1 - (x1 < 15))
                if b > a:
                    c.rect(a, y, b - 1, min(y + 2, y1 - 1), 's' if (x + n) % 4 else 't').h_line(a, b - 1, y, '*').h_line(a, b - 1, min(y + 2, y1 - 1), 'u')
                x += 6
    if north or south:
        stones(4, 11, 0 if north else 3, 15 if south else 12)
    if east or west or not (north or south):
        stones(0 if west else 2, 15 if east else 13, 3, 13)
    return c


def walls(s, c='D'):
    fence(s, c, 'rock', dry_wall, 'dry wall of field stones')


def tower():
    """a watch tower: four legs of steel and a ladder, a round deck, a small blue roof; 3 x 6"""
    c = Canvas(48, 96, KIT)
    for y in range(40, 94):                                            # the legs lean in
        t = (y - 40) / 54
        for x in (11 - 6 * t, 36 + 6 * t):
            c.h_line(round(x) - 2, round(x) + 2, y, 'v').dot(round(x) - 2, y, 'K').dot(round(x) + 2, y, 'K').dot(round(x) - 1, y, '*')
    for y0, y1 in ((46, 66), (68, 90)):                                # braces
        for x in range(8, 40):
            t = (x - 8) / 31
            for a, b in ((y0, y1), (y1, y0)):
                y = round(a + (b - a) * t)
                if 9 - (y - 40) / 9 < x < 38 + (y - 40) / 9:
                    c.dot(x, y, 'V').dot(x, y + 1, 'K')
    for x in (20, 27):                                                 # the ladder
        c.v_line(x, 40, 94, 'K').v_line(x + (1 if x == 20 else -1), 40, 94, 'w')
    for y in range(42, 94, 4):
        c.h_line(21, 26, y, '*').h_line(21, 26, y + 1, 'V')
    c.box(3, 30, 44, 40, 'K', 'w').h_line(4, 43, 31, '*').rect(4, 36, 43, 39, 'c').h_line(4, 43, 39, 'C').h_line(4, 43, 35, 'V')
    for x in range(4, 45, 8):                                          # the rail
        c.v_line(x, 20, 30, 'K').v_line(x + 1, 20, 29, '*')
    c.h_line(4, 44, 20, 'K').h_line(4, 44, 21, '*').h_line(4, 44, 22, 'K')
    c.rect(21, 12, 26, 29, 'V').v_line(21, 12, 29, 'K').v_line(26, 12, 29, 'K')
    for y in range(3, 14):
        h = 19 * (1 - ((13 - y) / 11) ** 2) ** .5
        c.h_line(round(23.5 - h), round(23.5 + h), y, 'c' if y < 9 else 'C').dot(round(23.5 - h), y, 'K').dot(round(23.5 + h), y, 'K')
    return c.h_line(6, 41, 14, 'K').h_line(19, 28, 2, 'K').v_line(23, 0, 2, 'K').v_line(24, 0, 2, 'K').h_line(13, 20, 6, '*')


def windmill():
    """a white mill with four sails of cloth, 5 x 6"""
    c = Canvas(80, 96, HOUSE)
    for y in range(34, 96):
        h = 17 + (y - 34) * 6 / 61
        for x in range(round(39.5 - h), round(39.5 + h) + 1):
            k = (x - 39.5) / h
            c.dot(x, y, 'K' if abs(k) > .97 or y == 95 else 'W' if k > .45 else 'v' if k > .8 else 'w')
        if y % 12 == 5:
            c.h_line(round(39.5 - h) + 3, round(39.5 - h) + 8, y, 'W').h_line(round(39.5 + h) - 9, round(39.5 + h) - 4, y + 4, 'v')
    for y in range(12, 36):                                            # the cap
        h = 20 * ((y - 11) / 24) ** .55
        for x in range(round(39.5 - h), round(39.5 + h) + 1):
            c.dot(x, y, 'K' if abs(x - 39.5) > h - 1 or y == 35 else 'r' if x < 34 and y % 4 else 'q' if y % 4 == 0 else 'R')
    c.box(32, 76, 47, 95, 'K', 'T').rect(34, 78, 45, 95, 't').v_line(39, 78, 95, 'T').v_line(40, 78, 95, 'T').box(34, 52, 45, 64, 'V', 'G').v_line(39, 53, 63, 'w').h_line(35, 44, 58, 'w')
    for k in range(4):                                                 # the sails
        a = math.radians(45 + 90 * k)
        u, v = math.cos(a), math.sin(a)
        for y in range(96):
            for x in range(80):
                p, q = (x - 39.5) * u + (y - 34) * v, -(x - 39.5) * v + (y - 34) * u
                if 0 < p < 42 and abs(q) < 1.3:
                    c.dot(x, y, 'T')
                elif 11 < p < 41 and 1.3 <= abs(q) < 6:
                    c.dot(x, y, 'K' if p < 12 or p > 40 or abs(q) > 5 else 'V' if p % 7 < 1 else 'w' if abs(q) < 3.4 else 'W')
    for y in range(30, 39):
        for x in range(35, 45):
            d = math.hypot(x - 39.5, y - 34)
            if d < 4.3:
                c.dot(x, y, 'K' if d > 3 else 't')
    c.px[:, 40:] = c.px[:, :40][:, ::-1]                               # both halves alike: half the pieces
    return c


def barrel():
    c = Canvas(16, 16, KIT)
    for y in range(1, 16):
        h = 5.5 + 1.5 * math.sin(math.pi * (y - 1) / 14)
        a, b = round(7.5 - h), round(7.5 + h)
        c.h_line(a, b, y, 'T').h_line(a + 1, a + 3, y, 't').h_line(b - 2, b, y, 'u').dot(a, y, 'K').dot(b, y, 'K')
        if y in (5, 11):
            c.h_line(a + 1, b - 1, y, 'V')
    return c.h_line(3, 12, 1, 'K').rect(3, 2, 12, 3, 'G').h_line(3, 12, 4, 'K').h_line(3, 12, 15, 'K').h_line(4, 8, 2, 'y')


def big_olive():
    """an olive taller than you, 2 x 2"""
    c = Canvas(32, 32, KIT)
    for y in range(32):
        for x in range(32):
            d = math.hypot((x - 15.5) / 14.5, (y - 17) / 13.5)
            if d <= 1:
                l = math.hypot((x - 10) / 14, (y - 11) / 13)
                c.dot(x, y, 'K' if d > .93 else 'y' if l < .3 else 'G' if l < 1.2 or (x + y) % 2 and l < 1.35 else 'u')
    for y in range(13, 22):
        for x in range(21, 29):
            d = math.hypot(x - 24.5, y - 17)
            if d < 3.6:
                c.dot(x, y, 'K' if d > 2.5 else 'r')
    return c


def goal():
    """a great basket of wicker, 3 x 2"""
    c = Canvas(48, 32, KIT)
    for y in range(6, 32):
        h = 22.5 - (y - 6) * .18
        for x in range(round(23.5 - h), round(23.5 + h) + 1):
            e = abs(x - 23.5) > h - 1 or y in (6, 31)
            c.dot(x, y, 'K' if e else 'u' if y < 14 and abs(x - 23.5) < h - 3 else 't' if (x // 4 + y // 3) % 2 else 'T')
    return c.h_line(2, 45, 14, 'K').h_line(2, 45, 15, 't').h_line(2, 45, 16, 'K')


def sunflower(s_=0):
    """1 x 2, in the leaf bank: y petals"""
    c = Canvas(16, 32, LEAF)
    shade(c, 8, 29, 5, 2)
    c.v_line(7, 14, 29, 'D').v_line(8, 14, 29, 'L')
    for x, y in ((3, 20), (10, 23)):
        c.rect(x, y, x + 3, y + 1, 'L').h_line(x, x + 3, y + 2, 'D').dot(x + 1, y, 'l')
    for y in range(16):
        for x in range(16):
            d, a = math.hypot(x - 7.5, y - 7.5), math.atan2(y - 7.5, x - 7.5)
            if d < 5.6 + 1.6 * abs(math.cos(a * 4 + s_)):
                c.dot(x, y, 'b' if d < 2.2 else 'e' if d < 3.4 else 'y' if d < 5.5 else 'o')
    return c


def gym(ink='r', dark='q'):
    """The GYM: a white hall with a coloured band and a BALL over its glass door, two flags on the roof; 7 x 6, its door in the middle"""
    c = Canvas(112, 96, KIT)
    c.box(0, 34, 111, 95, 'K', 'w').rect(1, 35, 110, 37, '*').rect(1, 88, 110, 94, 'v').h_line(1, 110, 88, 'V')
    c.rect(1, 44, 110, 51, ink).h_line(1, 110, 44, 'K').h_line(1, 110, 51, 'K').h_line(1, 110, 50, dark)
    for x in (8, 22):
        for a in (x, 103 - x - 0):
            c.box(a - (a > 56) * 8, 58, a + 8 - (a > 56) * 8, 82, 'K', 'c').rect(a + 1 - (a > 56) * 8, 59, a + 7 - (a > 56) * 8, 66, 'C').h_line(a + 1 - (a > 56) * 8, a + 7 - (a > 56) * 8, 70, 'w')
    for y in range(4, 96):                                             # the middle, higher, with a round top
        h = 21.5 if y > 22 else 21.5 * (1 - ((22 - y) / 19) ** 2) ** .5
        for x in range(112):
            d = abs(x - 55.5)
            if d <= h:
                c.dot(x, y, 'K' if d > h - 1 or y == 4 else '*' if d > h - 4 and x < 56 else 'v' if d > h - 3 else 'w')
    for y in range(10, 42):
        for x in range(38, 74):
            d = math.hypot(x - 55.5, y - 26)
            if d <= 14.6:
                c.dot(x, y, 'K' if d > 13.4 or abs(y - 26) < 1.6 and d > 4 or 4 < d < 5.4 else '*' if y > 26 or d < 4 else ink if x - y < 44 else dark)
    c.box(40, 64, 71, 95, 'K', 'V').box(42, 66, 69, 95, 'K', 'c').v_line(55, 67, 95, 'K').v_line(56, 67, 95, 'K')
    for y in range(67, 95):
        for x in range(43, 69):
            if (x + y) % 22 < 3 and x not in (55, 56):
                c.dot(x, y, '*')
    c.rect(40, 52, 71, 62, ink).h_line(40, 71, 52, 'K').h_line(40, 71, 62, 'K').rect(46, 55, 65, 58, '*').h_line(47, 64, 57, 'V')
    for x in (10, 98):                                                 # flags
        c.v_line(x, 14, 34, 'K').v_line(x + 1, 14, 34, 'V').box(x + 2, 15, x + 11, 23, 'K', ink).h_line(x + 3, x + 10, 19, '*')
    c.px[:, 56:] = c.px[:, :56][:, ::-1]
    return c


def put_gym(s, ink='r', dark='q'):
    s.thing('GYM', [Layer(gym(ink, dark), 'kit')], 2, door=(3, 5), on=False)
