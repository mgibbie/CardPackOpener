"""Konikoni: a market street: tall ochre and pink houses, red and gold awnings, stalls, strings of lanterns."""
import math

from canvas import Canvas
from tiled import swept

MARKET = '3c2834 f49c84 dc5848 b03848 742c40 ffe8b0 f4cc7c dca050 a86c40 bcecf0 58a4b8 b4744c 704038 fffcf0 f8c83c'.split()
ROSE = '3c2834 8cd4bc 4cac98 34847c 285c60 ffdcd8 f8b4b4 dc8090 a85870 bcecf0 58a4b8 b4744c 704038 fffcf0 f8c83c'.split()

SHUTTERS = ['KKKKKKKKKKKKKKKK', 'KrRKGGGKGGGKRqKK', 'KRqKGggKGggKRqKK', 'KrRKGGGKGGGKRqKK', 'KRqKGGGKGGGKRqKK', 'KrRKKKKKKKKKRqKK', 'KRqKGggKGggKRqKK', 'KrRKGGGKGGGKRqKK', 'KRqKGGGKGGGKRqKK', 'KKKKKKKKKKKKKKKK', ' K************K ', ' KKKKKKKKKKKKKK ']
GLASS_DOOR = ['KKKKKKKKKKKKKKKK', 'KttttttttttttttK', 'KtKKKKKKKKKKKKTK', 'KtKGGGGGGGGGGKTK', 'KtKGgGGGGGgGGKTK', 'KtKgGGGGGgGGGKTK', 'KtKKKKKKKKKKKKTK', 'KtKRRRRRRRRRRKTK', 'KtKRqqqqqqqqRKTK', 'KtKRqRRRRRRqRKTK', 'KtKRqRRRR*RqRKTK', 'KtKRqRRRRKRqRKTK', 'KtKRqRRRRRRqRKTK', 'KtKRqqqqqqqqRKTK', 'KtKRRRRRRRRRRKTK', 'KKKKKKKKKKKKKKKK']
JEWEL = ['  KKKK  ', ' KgGGgK ', 'KgG**GgK', 'KgGG*GgK', ' KgGGgK ', '  KggK  ', '   KK   ']
BOTTLE = ['  KKK  ', '  K*K  ', '  KRK  ', ' KRrRK ', 'KRr*RqK', 'KRRRRqK', ' KKKKK ']
CHARM = ['  KKK  ', ' KeeeK ', 'KeK*KeK', 'Ke*K*eK', 'KeK*KeK', ' KeeeK ', '  KKK  ']
BOWL = ['  * *  ', ' * *   ', 'KKKKKKK', 'KRRRRqK', ' KRRqK ', '  KKK  ']


def cloth(c, x0, y, x1, deep=12):
    """an awning that comes out over the street, striped red and gold"""
    for x in range(x0, x1 + 1):
        s = 'R' if (x - x0) // 6 % 2 == 0 else 'e'
        for k in range(deep):
            c.dot(x, y + k, ('r' if s == 'R' else '*') if k < 2 else ('q' if s == 'R' else 'v') if k > deep - 3 else s)
        k = (x - x0) % 6
        c.dot(x, y + deep, 'K' if k in (0, 5) else s).dot(x, y + deep + 1, 'K' if k in (1, 2, 3, 4) else 0)
    c.h_line(x0, x1, y, 'K').v_line(x0, y, y + deep, 'K').v_line(x1, y, y + deep, 'K')
    for x in range(x0, x1 + 1):
        if c.get(x, y + deep + 1) == 0:
            c.dot(x, y + deep + 1, 'V')
    return c


def tall_house(wide=5, floors=3, door=32, sign=None, shop=True, laundry=False):
    """a house of the market street, `floors` high"""
    c = Canvas(wide * 16, 48 + floors * 32)
    m, foot = c.w - 1, c.h - 1
    y = swept(c, 0, 8, m, 32, 9)
    c.rect(5, y, m - 5, foot, 'W').rect(m - 11, y, m - 5, foot, 'v').rect(5, y, 7, foot, 'w').box(5, y - 1, m - 5, foot, 'K').rect(6, y, m - 6, y + 2, 'V')
    for f in range(floors - 1):
        base = foot - 32 - (floors - 2 - f) * 32
        for x in range(8, m - 15, 16):
            if wide % 2 or x != m // 2 - 7:
                c.art(x, base - 21, SHUTTERS)
        if f < floors - 2:
            c.h_line(6, m - 6, base, 'V').h_line(6, m - 6, base + 1, 'w')
        if laundry and f == 0:
            c.h_line(6, m - 6, base - 6, 'K')
            for x, v in ((12, '*'), (22, 'R'), (32, 'G'), (44, '*'), (54, 'e')):
                if x + 6 < m - 6:
                    c.box(x, base - 6, x + 6, base + 1, 'K', v).h_line(x + 1, x + 5, base, 'g' if v == 'G' else 'v')
        elif f == floors - 2:                           # a balcony under the middle floor
            c.box(3, base - 8, m - 3, base - 1, 'K', 'T')
            for x in range(6, m - 4, 4):
                c.v_line(x, base - 7, base - 2, 't')
            c.box(2, base - 10, m - 2, base - 7, 'K', 't').h_line(3, m - 3, base - 9, 'W')
    # the ground floor
    if shop:
        c.box(8, foot - 24, m - 8, foot, 'K', 'T')
        for x in range(10, m - 12, 16):
            if not door - 14 < x < door + 14:
                c.box(x, foot - 14, x + 13, foot - 1, 'K', 't').h_line(x + 1, x + 12, foot - 13, 'W')
                for k in range(3):
                    c.box(x + 1 + k * 4, foot - 18, x + 4 + k * 4, foot - 14, 'K', 'eRG'[k])
        c.art(door, foot - 15, GLASS_DOOR)
        cloth(c, 1, foot - 33, m - 1)
    else:
        for x in range(8, m - 15, 16):
            if not door - 16 < x < door + 16:
                c.art(x, foot - 20, SHUTTERS)
        c.art(door, foot - 15, GLASS_DOOR).box(door - 3, foot - 21, door + 18, foot - 16, 'K', 'R').h_line(door - 2, door + 17, foot - 20, 'r')
    if sign:
        w = len(sign[0])
        mid = c.w // 2
        c.box(mid - 9, foot - 45, mid + 8, foot - 33, 'K', '*').art(mid - w // 2, foot - 39 - len(sign) // 2, sign)
    return c


def stall(goods='eRG', pair='Re'):
    """a stall of the market, three wide and three high"""
    c = Canvas(48, 48)
    for x in (3, 42):
        c.rect(x, 16, x + 2, 46, 'K').v_line(x + 1, 17, 45, 't')
    for y in range(2, 17):
        k = max(0, (9 - y) // 2)
        for x in range(k, 48 - k):
            s = pair[x // 6 % 2]
            c.dot(x, y, 'K' if x in (k, 47 - k) or y == 2 else ('r' if s == 'R' else s) if y < 5 else s)
    for x in range(48):
        k = x % 6
        c.dot(x, 17, 'K' if k in (0, 5) else pair[x // 6 % 2]).dot(x, 18, 'V' if k in (0, 5) else 'K')
    c.rect(6, 19, 41, 27, 'V').box(2, 30, 45, 46, 'K', 't').h_line(3, 44, 31, 'W')
    for y in (36, 41):
        c.h_line(3, 44, y, 'T')
    for n in range(7):
        x = 4 + n * 6
        v = goods[n // 3 % len(goods)]
        for y0 in (25, 28):
            c.fill(lambda a, b: (a - x - 2) ** 2 + (b - y0 - 2) ** 2 < 8, lambda a, b: 'K' if (a - x - 2) ** 2 + (b - y0 - 2) ** 2 > 5 else v, (x - 1, y0 - 1, x + 5, y0 + 4)).dot(x + 1, y0 + 1, '*')
    return c.h_line(2, 45, 32, 'K')


def lantern_string():
    """lanterns on a cord over the street, five wide and two high; one walks under it, the poles stand at both ends"""
    c = Canvas(80, 48)
    for x in (4, 73):
        c.rect(x, 2, x + 2, 46, 'K').v_line(x + 1, 3, 45, 't').box(x - 1, 43, x + 3, 47, 'K', 'v')
    for x in range(6, 74):
        c.dot(x, 5 + round(5 * math.sin((x - 6) / 67 * math.pi)), 'K')
    for n, x in enumerate((14, 27, 40, 53, 65)):
        y = 6 + round(5 * math.sin((x - 6) / 67 * math.pi))
        a, b = ('R', 'q') if n % 2 == 0 else ('e', 'W')
        c.fill(lambda p, q: ((p - x) / 5.5) ** 2 + ((q - y - 6) / 5.5) ** 2 < 1, lambda p, q: '*' if p < x - 1 and q < y + 5 else a if p < x + 3 else b, (x - 6, y, x + 6, y + 13))
        c.outline('K', box=(x - 7, y, x + 7, y + 13)).rect(x - 2, y, x + 1, y, 'K').rect(x - 1, y + 12, x, y + 14, 'e')
    return c


def jars():
    """two clay jars, one wide"""
    c = Canvas(16, 16)
    c.fill(lambda x, y: ((x - 5) / 4.5) ** 2 + ((y - 9) / 5) ** 2 < 1, lambda x, y: 'v' if x < 5 else 'V', (0, 3, 10, 14)).box(3, 2, 7, 4, 'K', 'v')
    c.fill(lambda x, y: ((x - 11.5) / 3.5) ** 2 + ((y - 11) / 3.6) ** 2 < 1, lambda x, y: 'r' if x < 11 else 'R', (8, 7, 15, 14)).box(10, 6, 13, 8, 'K', 'r')
    return c.outline('K')
