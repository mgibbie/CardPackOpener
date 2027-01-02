"""ARTAZON's things: flower beds, walls with flowers painted on them, the great shell on the plaza, statues nobody can explain. And the stony land round it."""
import math

from build import Layer
from canvas import Canvas
from hisui import LEAF, but
from paldea_academy import crater
from paldea_houses import HOUSE, house
from paldea_kit import KIT

STONY_LAWN = {12: 'd8e090', 13: 'b8c870', 14: '90a854', 15: '648048'}
GREEN_ROOF = '3c3034 b4d878 7cac54 50804c 34543c ffffff ece8e4 c4bcc0 8c8490 b07c50 70482c a8dcf0 4c7ca4 e06c84 9c3c5c'.split()
ROSE_ROOF = '3c3034 f8b4bc e47c90 b85070 7c344c ffffff ece8e4 c4bcc0 8c8490 b07c50 70482c a8dcf0 4c7ca4 64b468 347048'.split()


def stony(theme):
    """the land E of the city: a drier lawn, and the crater's red rock in every cliff"""
    return but(crater(theme), leaf=STONY_LAWN)


def beds(s, c, ink, heart, name, bank='leaf'):
    """a bed: blooms shoulder to shoulder in rows, three tiles that differ in their gaps"""
    out = []
    for gap in (None, 2, 5):
        p = Canvas(16, 16, LEAF)
        for y in range(16):
            for x in range(16):
                p.dot(x, y, 'D' if (x + y * 3) % 7 == 0 else 'd' if (x * 3 + y) % 5 else 'L')
        for n, (x, y) in enumerate(((0, 0), (5, 1), (10, 0), (2, 5), (7, 6), (12, 5), (0, 10), (5, 11), (10, 10))):
            if n == gap:
                continue
            for dx in range(4):
                for dy in range(5):
                    if dy == 4:
                        k = 'D' if dx in (1, 2) else None
                    else:
                        k = None if dx in (0, 3) and dy in (0, 3) else heart if dx in (1, 2) and dy == 1 else ink
                    if k:
                        p.dot((x + dx) % 16, (y + dy) % 16, k)
        out.append(s.ground_tile([Layer(p, bank)], 0, 'lawn'))
    s.letters[c] = {'name': name, 'fill': out}


def painted(ground, upper='', rows=2, chimney=None):
    """a house with a flower as tall as a man on every blank bay"""
    c = house(ground, upper, rows, 8, chimney)
    for n, bay in enumerate(ground):
        if bay != '.':
            continue
        x0, y0 = n * 16 + 8, c.h - 19
        for y in range(y0 + 4, c.h - 6):
            c.dot(x0, y, 'C')
        c.h_line(x0 + 1, x0 + 3, c.h - 11, 'C').h_line(x0 - 3, x0 - 1, c.h - 9, 'C')
        for y in range(-5, 6):
            for x in range(-5, 6):
                d = math.hypot(x, y)
                if d < 3 + 1.8 * abs(math.cos(2.5 * math.atan2(y, x))):
                    c.dot(x0 + x, y0 + y, 't' if d < 1.8 else 'c')
    return c


def put_painted(s, name, ground, upper='', rows=2, bank='house', **more):
    c = painted(ground, upper, rows, **more)
    s.thing(name, [Layer(c, bank)], rows - 1, door=(ground.index('d'), c.h // 16 - 1), on=False)


def shell():
    """the great shell on the plaza, 3 x 5: a spire wound like a sea snail, on a round foot"""
    c = Canvas(48, 80, KIT)
    for y in range(66, 79):
        h = 22 * math.sqrt(max(0, 1 - ((y - 72) / 7) ** 2))
        for x in range(round(23.5 - h), round(23.5 + h) + 1):
            e = abs(x - 23.5) > h - 1.2 or y in (66, 78)
            c.dot(x, y, 'K' if e else 'w' if y < 71 else 'v' if y < 75 else 'V')
    for y in range(3, 70):
        t = (y - 3) / 66
        h = 2 + 15 * t ** .8
        wind = (y - 3) / (3.4 + 7 * t)                                  # the turns grow as they go down
        for x in range(round(23.5 - h), round(23.5 + h) + 1):
            u = (x - 23.5) / h
            f = (wind + u * .32) % 1
            bulge = h * (.86 + .14 * math.sin(f * math.pi))
            if abs(x - 23.5) > bulge:
                continue
            edge = abs(x - 23.5) > bulge - 1.1 or y == 3
            c.dot(x, y, 'K' if edge or f < .09 else 'V' if u > .62 else 'v' if u > .2 or f > .86 else '*' if u < -.35 and f < .6 else 'w')
    return c


def arms():
    """two arms thrown up out of a block: the sculptor calls it Surrender. 2 x 3"""
    c = Canvas(32, 48, KIT)
    c.box(3, 33, 28, 46, 'K', 'v').rect(4, 34, 27, 36, 'w').h_line(4, 27, 45, 'V')
    for side in (-1, 1):
        for y in range(8, 34):
            m = 15.5 + side * (4 + 4.5 * math.sin((y - 8) / 26 * math.pi) * .6 + (33 - y) * .12)
            for x in range(round(m - 3), round(m + 3) + 1):
                e = abs(x - m) > 2.2
                c.dot(x, y, 'K' if e else 'w' if x < m else 'v')
        top = 15.5 + side * 7
        for f in (-3, -1, 1, 3):
            c.v_line(round(top + f), 2 + abs(f) // 2, 9, 'w' if f < 1 else 'v')
        c.h_line(round(top - 4), round(top + 4), 10, 'K')
    return c


def rings():
    """three hoops that stand in one another, red, yellow, blue. 2 x 2"""
    c = Canvas(32, 32, KIT)
    c.box(8, 26, 23, 31, 'K', 'v').h_line(9, 22, 27, 'w')
    for r, k in ((13, 'r'), (9, 'y'), (5, 'c')):
        for y in range(32):
            for x in range(32):
                d = math.hypot(x - 15.5, y - 14)
                if abs(d - r) < 2:
                    c.dot(x, y, 'K' if abs(d - r) > 1.3 else k)
    return c
