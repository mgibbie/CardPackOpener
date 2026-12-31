"""VEILSTONE CAPE: the two pale arches the sea has cut out of the end of the ridge, and the grave of the old ARCANINE."""
import math

from canvas import Canvas
from hisui import LEAF, ROCK, SEA
from hisui_heights import wetted


BEDS = (0, 9, 15, 27, 34, 46, 54, 61, 73, 80, 92, 99, 110, 118, 130)          # where one bed of the rock ends and the next begins


def hewn(c, inside, light=lambda x, y: 0, seed=0):
    """living rock: beds one on the other, each with a lit lip and shade under it, split by upright cracks. `light`: -2 .. 2, how much darker (more) or
    lighter (less) it lies there"""
    for y in range(c.h):
        for x in range(c.w):
            if not inside(x, y):
                continue
            v = y + round(2.6 * math.sin(x / 17 + seed) + 1.3 * math.sin(x / 6.1 + seed * 2)) + 6
            bed = max(i for i, q in enumerate(BEDS) if q <= max(0, v))
            deep, high = v - BEDS[bed], (BEDS + (142, 154))[bed + 1] - BEDS[bed]
            wide = 13 + (bed * 5 + seed * 3) % 9
            u = (x + bed * 7 + (bed * bed * 3) % 11 + round(1.4 * math.sin(v * .5))) % wide
            t = (.2 if deep < 2 else 1.1 if deep < high * .55 else 1.9) + light(x, y)
            t += -.6 if u in (1, 2, 3) and deep > 1 else .7 if u > wide * .72 else 0
            if deep == high - 1 and u % 9 or u == 0 and deep > 1:
                t += 1.6
            c.dot(x, y, 'bccde'[max(0, round(t))] if t < 4.4 else 'f')
    return c


def arch(kind=0):
    """(rock, foam and shade on the water, the rows of its crown, its open columns): 0 the great one, 9 x 8; 1 the farther and smaller, 6 x 5.
    One broad foot and one slender, a crown that sags a little, grass on its back"""
    w, h, foot, crown, gate, k = ((144, 128, 120, 15, (45, 107, 50), 1), (96, 80, 74, 10, (31, 67, 33), .68))[kind]
    c = Canvas(w, h, ROCK)
    g0, g1, g2 = gate
    step = lambda v, s: (0, 1, 1, 0, -1, -2, -1, 0, 2, 1, 0, -1)[(int(v) // 4 + s) % 12] * 1.2

    def top(x):
        t = x / (w - 1)
        return crown + 7 * k * (abs(t - .44) / .5) ** 2.2 * 2.4 + (abs(t - .5) > .4) * ((abs(t - .5) - .4) / .1) ** 2 * 17 * k + round(math.sin(x * .19 + kind) + .7 * math.sin(x * .43))

    def left(y):
        return 13 * k - (max(0, y - crown) / foot) ** 1.5 * 13 * k + step(y, 3) + 2

    def right(y):
        return w - 17 * k + (max(0, y - crown) / foot) ** 1.8 * 13 * k + step(y, 7) - 1

    def hole(x, y):
        m, r = (g0 + g1) / 2, (g1 - g0) / 2
        if y < g2:
            return False
        a = (x - m) / (r + step(y, 1) - (4 if y > foot - 8 else 0))
        low = g2 + 24 * k
        return abs(a) < 1 and (y > low or a * a + ((low - y) / (low - g2)) ** 2 < 1 + .05 * math.sin(x * .7))
    base = lambda x: foot - round(2.4 * (abs((x - (g0 * .5 if x < g0 else (g1 + w) / 2)) / 22) ** 2)) + (x // 5 % 2)
    inside = lambda x, y: top(x) <= y <= base(x) and left(y) <= x <= right(y) and not hole(x, y)
    m = (g0 + g1) / 2

    def light(x, y):
        v = -.5 if x < 18 * k else 0
        for q, more in ((3, 1.1), (7, .8), (12, .5)):                    # near a shadowed edge: the right side and the vault
            if not inside(x + q, y) and not hole(x + q, y):
                v += more
            if hole(x, y + q) or hole(x + q, y + q // 2) and x < m and y < g2 + 26 * k:
                v += more
        if hole(x - 3, y):
            v -= .9
        if x > m and y > g2 + 10:
            v += .3
        return v
    hewn(c, inside, light, kind)
    solid = [[inside(x, y) for x in range(w)] for y in range(h)]
    at = lambda x, y: 0 <= x < w and 0 <= y < h and solid[y][x]
    side = lambda x, y: not all(at(x + a, y + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))
    for y in range(h):
        for x in range(w):
            if at(x, y):
                d = next((n for n in range(9) if not at(x, y - n - 1)), 9)
                if y - top(x) < 7:     # the flat back that lies in the sun
                    c.dot(x, y, 'K' if d == 0 or side(x, y) else 'a' if d < 4 else 'b' if d < 6 else 'd')
                elif side(x, y):
                    c.dot(x, y, 'K')
    wet = Canvas(w, h, SEA)
    low = [max((y for y in range(h) if at(x, y) and y > foot - 16), default=None) for x in range(w)]
    for x in range(w):                                                   # foam that beats on both feet, two pixels wider than they are
        near = [low[i] for i in range(x - 3, x + 4) if 0 <= i < w and low[i]]
        if near:
            a = (low[x] or max(near) - 3) + (1 if low[x] else 0)
            n = (3, 3, 4, 5, 5, 4, 3, 2, 2, 3, 4, 4, 3, 2, 1, 1)[(x + 5 * kind) % 16] - (0 if low[x] else 1)
            for y in range(a - (2 if low[x] else 0), min(h, a + n + 1)):
                if not at(x, y):
                    wet.dot(x, y, 'q' if y == a + n else '*')
    for x in range(w):                                                   # its shade on the water
        for y in range(round(foot - 14 * k), foot + 1):
            if hole(x, y) and not wet.px[y, x] and y > foot - 10 * k + abs(x - m) * .1 + (x // 3 % 3):
                wet.dot(x, y, 'C')
    return c, wetted(c, wet)


def grave():
    """a rough stone for an old friend, 3 x 3: a ring of flat stones in the grass and in it the slab, a paw cut into it, two red fruits before it.
    (ring, slab)"""
    c = Canvas(48, 48, ROCK)
    for i in range(11):
        a = i / 11 * 2 * math.pi + .28
        x, y = 23.5 + 19.5 * math.cos(a), 27 + 16 * math.sin(a)
        rx, ry = 4.4 + i % 3 * .6, 2.7 + i % 2 * .5
        for Y in range(round(y - ry) - 1, round(y + ry) + 3):
            for X in range(round(x - rx) - 1, round(x + rx) + 2):
                d = ((X - x) / rx) ** 2 + ((Y - y) / ry) ** 2
                low = ((X - x) / rx) ** 2 + ((Y - y - 1.4) / ry) ** 2
                if d <= 1:
                    c.dot(X, Y, 'a' if (X - x) + (Y - y) * 1.6 < -2.4 else 'b' if (X - x) + (Y - y) < 2.2 else 'c')
                elif low <= 1:
                    c.dot(X, Y, 'e')
    edge = lambda y: (14 + (y < 8) * (8 - y) ** 2 * .22 + (y // 6 % 2), 33 - (y < 11) * (11 - y) ** 2 * .14 - (y // 5 % 2))
    for y in range(3, 32):
        a, b = map(round, edge(y))
        for x in range(a, b + 1):
            t = (x - a) / (b - a)
            c.dot(x, y, 'K' if x in (a, b) or y in (3, 31) else 'a' if t < .16 or y < 6 else 'b' if t < .62 else 'c' if t < .84 else 'd')
    for x, y in ((14, 31), (15, 32), (33, 31), (32, 32)):
        c.dot(x, y, 'K')
    c.h_line(16, 31, 32, 'K').h_line(17, 34, 33, 'e')
    c.art(19, 11, ['  d  d   ', ' dd dd   ', 'd dd dd  ', 'dd    d  ', '  ddd    ', ' ddddd   ', ' ddddd   ', '  d d    '], {'d': 'e'})   # a paw
    for x, y in ((18, 23), (19, 24), (20, 24), (21, 25), (28, 8), (29, 9), (29, 10)):
        c.dot(x, y, 'e')
    return c
