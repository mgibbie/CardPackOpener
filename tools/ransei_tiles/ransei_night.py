"""YAKSHA's own things: lanterns lit and dead, statues of foxes, the red gate, house fronts cut in a ridge, an iron gate, ferns that glow, a felled trunk one walks through,
trunks with masks, a lighthouse without a light, the roofed bridge with no moon, a cell full of presents. One bank, `night`"""
import math

from build import Layer
from canvas import Canvas
from hisui_inside import ellipse, line, polygon

# K outline, r p R red light to deep, y Y lamplight, a b c d stone pale to dark, w W e wood light to dark, g G glow green
NIGHT = {k: i for i, k in enumerate(' KrpRyYabcdwWegG')}
NIGHT_COLOURS = '141c28 f0604c c83c3c 7c2434 fcf0a0 f0b048 dce8e4 a0b0b0 687c84 40505c 8c7468 604c4c 382c38 b4fcd0 4cc4a4'.split()


def sheet(w, h):
    return Canvas(w * 16, h * 16, NIGHT)


def lantern(lit=True, c=None, x=0, y=0):
    """a paper lantern on a crooked post, 1 x 2; lit or out"""
    c = c or sheet(1, 2)
    c.rect(x + 2, y + 2, x + 3, y + 31, 'K').v_line(x + 3, y + 3, y + 30, 'W').rect(x + 2, y + 2, x + 9, y + 3, 'K').rect(x + 1, y + 29, x + 5, y + 31, 'K').h_line(x + 2, x + 4, y + 30, 'c')
    ellipse(c, x + 9, y + 11, 5.4, 6.4, 'K'), ellipse(c, x + 9, y + 11, 4.4, 5.4, 'r' if lit else 'd')
    if lit:
        ellipse(c, x + 9, y + 11, 2.6, 4, 'Y'), ellipse(c, x + 9, y + 11, 1.4, 2.6, 'y')
    for k in (8, 11, 14):
        c.h_line(x + 6, x + 12, y + k, 'R' if lit else 'K')
    return c.rect(x + 7, y + 4, x + 11, y + 5, 'K').rect(x + 7, y + 17, x + 11, y + 18, 'K').v_line(x + 9, y + 19, y + 22, 'p' if lit else 'd')


def fox(turn=False):
    """a fox of stone on a block, 1 x 2, a red cloth round its neck; it looks the other way with `turn`"""
    c = sheet(1, 2)
    d = (lambda x: 15 - x) if turn else (lambda x: x)

    def r(x0, y0, x1, y1, k):
        a, b = sorted((d(x0), d(x1)))
        c.rect(a, y0, b, y1, k)
    r(1, 24, 14, 31, 'K'), r(2, 25, 13, 26, 'a'), r(2, 27, 13, 30, 'c')
    r(4, 13, 11, 24, 'K'), r(5, 14, 10, 23, 'b'), r(5, 14, 6, 23, 'a'), r(11, 15, 14, 24, 'K'), r(12, 16, 13, 23, 'c'), r(12, 13, 13, 15, 'K')
    r(2, 5, 11, 13, 'K'), r(3, 6, 10, 12, 'b'), r(3, 6, 6, 9, 'a'), r(0, 9, 3, 12, 'K'), r(1, 10, 3, 11, 'a')
    r(2, 1, 4, 6, 'K'), r(8, 1, 10, 6, 'K'), r(3, 2, 3, 6, 'p'), r(9, 2, 9, 6, 'p'), r(4, 9, 5, 9, 'K'), r(8, 9, 8, 9, 'K')
    r(4, 13, 11, 14, 'R'), r(5, 15, 7, 17, 'p')
    return c


def gate():
    """the red gate, 6 x 6, lanterns under its beam; one walks through its middle columns"""
    c = sheet(6, 6)
    for m in (0, 1):
        def q(x0, y0, x1, y1, k):
            c.rect(95 - x1 if m else x0, y0, 95 - x0 if m else x1, y1, k)
        q(8, 14, 19, 94, 'K'), q(9, 15, 18, 93, 'p'), q(10, 15, 12, 93, 'r'), q(16, 15, 18, 93, 'R'), q(5, 84, 22, 95, 'K'), q(6, 85, 21, 94, 'c'), q(6, 85, 21, 86, 'b')
        q(0, 4, 47, 14, 'K'), q(1, 5, 47, 8, 'd'), q(1, 9, 47, 13, 'p'), q(1, 9, 47, 9, 'r'), q(0, 0, 9, 6, 'K'), q(1, 1, 7, 5, 'd')
        q(3, 26, 47, 34, 'K'), q(4, 27, 47, 33, 'p'), q(4, 27, 47, 27, 'r'), q(4, 32, 47, 33, 'R')
        q(38, 14, 47, 26, 'K'), q(39, 15, 47, 25, 'Y'), q(44, 17, 47, 23, 'R')
        for x in (27,):
            q(x, 34, x + 10, 50, 'K'), q(x + 1, 36, x + 9, 48, 'r'), q(x + 3, 37, x + 7, 47, 'Y'), q(x + 4, 39, x + 6, 45, 'y'), q(x + 4, 50, x + 6, 54, 'K')
    return c


def front(kind=0):
    """the front of a house cut in the ridge, 5 x 3: two lit windows, a door under a small roof; 1: a shop's, with an awning"""
    c = sheet(5, 3)
    c.rect(0, 10, 79, 47, 'K').rect(1, 11, 78, 46, 'd').rect(1, 11, 78, 13, 'c')
    for y in range(16, 46, 7):
        for x in range(1 + y % 2 * 7, 78, 14):
            c.h_line(x, min(78, x + 8), y, 'K')
    for x0 in range(0, 80):                                                   # the roof: dark tiles that hang over
        c.v_line(x0, 2, 12, 'K')
        c.v_line(x0, 3, 10, 'e' if x0 % 8 in (0, 7) else 'c' if x0 % 8 < 3 else 'd')
    c.h_line(0, 79, 2, 'K').h_line(0, 79, 11, 'W')
    for x in (5, 58):
        if kind and x == 5:
            c.rect(3, 18, 28, 40, 'K').rect(4, 27, 27, 39, 'e')
            for k in range(4, 28):
                c.v_line(k, 19, 26, 'p' if k // 4 % 2 else 'a')
            c.rect(6, 29, 25, 33, 'Y').rect(7, 30, 11, 33, 'r').rect(14, 30, 18, 33, 'g')
        else:
            c.rect(x, 19, x + 16, 35, 'K').rect(x + 1, 20, x + 15, 34, 'Y').rect(x + 2, 21, x + 14, 27, 'y')
            for k in (5, 10):
                c.v_line(x + k, 20, 34, 'K')
            c.h_line(x + 1, x + 15, 27, 'K')
    c.rect(31, 18, 48, 47, 'K').rect(33, 20, 46, 46, 'R').rect(34, 21, 39, 46, 'p').v_line(39, 20, 46, 'K').rect(41, 21, 46, 46, 'p').rect(36, 32, 37, 34, 'Y').rect(42, 32, 43, 34, 'Y')
    for x in (29, 50):
        c.rect(x - 2, 14, x + 2, 21, 'K').rect(x - 1, 15, x + 1, 20, 'Y')
    return c


def iron():
    """a gate of iron bars between two posts, 3 x 3"""
    c = sheet(3, 3)
    for x in (0, 38):
        c.rect(x, 4, x + 9, 47, 'K').rect(x + 1, 5, x + 8, 46, 'c').rect(x + 1, 5, x + 2, 46, 'b').rect(x, 1, x + 9, 5, 'K').rect(x + 1, 2, x + 8, 4, 'a')
    c.rect(10, 10, 37, 13, 'K').rect(10, 42, 37, 45, 'K').rect(10, 47, 37, 47, 'K')
    for x in range(11, 37, 4):
        c.rect(x, 6, x + 1, 46, 'K').dot(x, 5, 'b')
    return c.rect(21, 25, 27, 32, 'K').rect(22, 26, 26, 31, 'Y').dot(24, 28, 'K')


def fern(big=False):
    """a fern that glows at its tips, 1 x 1 or 2 x 2: fronds that arch out from one foot"""
    n = 2 if big else 1
    c = sheet(n, n)
    cx, by = n * 8 - .5, n * 16 - 2
    for span, rise in (((14, 15), (11, 24), (5, 27)) if big else ((7, 7), (5, 12))):
        for side in (-1, 1):
            for i in range(span * 2 + 1):
                u = i / (span * 2)
                x = cx + side * (.5 + span * u)
                y = by - rise * math.sin(u * 2.3) * 1.0
                leaf = 2 if .15 < u < .8 else 1
                c.v_line(round(x), round(y), round(y) + leaf, 'G' if u < .55 or i % 2 else 'g')
                if u > .9:
                    c.dot(round(x), round(y), 'y')
    return c.rect(round(cx - 1.5), by - 1, round(cx + 1.5), by + 1, 'K')


def trunk(part):
    """the felled giant that one walks through from W to E: 0 its W end, 1 a length of it, 2 its E end (each 4 x 6), 3 a length with a knot-hole one creeps out by"""
    c = sheet(4, 6)
    a, b = (10 if part == 0 else 0), (53 if part == 2 else 63)
    for x in range(a, b + 1):
        for y in range(2, 94):
            wall = y < 36
            low = y > 79
            if y in (2, 93):
                k = 'K'
            elif y < 12:                                                    # the bark of the broken back
                k = 'K' if y == 11 or (x * 5 + y * 3) % 23 == 0 else 'W' if y < 6 else 'e'
            elif wall:
                k = 'W' if (x // 2 + (y // 6) * 5) % 16 == 0 else 'w' if y % 8 == 3 and x % 32 < 22 else 'W' if y % 8 == 4 and x % 16 < 9 else 'w' if y < 30 else 'W'
                k = 'W' if k == 'w' and y > 24 else k
            elif low:
                k = 'K' if y == 80 else 'W' if y < 84 else 'K' if (x * 5 + y * 7) % 27 == 0 else 'e'
            else:
                k = 'e' if y < 39 else 'W' if (x % 32, y) in ((6, 50), (7, 50), (20, 62), (21, 62), (22, 62), (11, 72), (12, 72)) else 'e'
            c.dot(x, y, k)
        if x in (a, b) and part in (0, 2):
            c.v_line(x, 2, 36, 'K').v_line(x, 80, 93, 'K')
    if part in (0, 2):                                                       # the sawn edge with its rings
        for x in range(3, 13):
            X = x if part == 0 else 63 - x
            for y in list(range(3 + abs(x - 12) // 2, 36)) + list(range(80, 94 - abs(x - 12) // 2)):
                c.dot(X, y, 'K' if x == 3 else 'w' if x % 3 else 'W')
    if part == 3:
        c.rect(23, 15, 40, 38, 'K').rect(25, 17, 38, 38, 'd').rect(27, 20, 36, 38, 'c')
        c.rect(22, 14, 41, 16, 'w').h_line(22, 41, 14, 'K')
    return c


def mask_trunk(k=0):
    """a dead trunk with a mask on it, 2 x 4"""
    c = sheet(2, 4)
    for y in range(2, 63):
        h = 7 + (max(0, y - 50) ** 1.4) * .22
        for x in range(round(15.5 - h), round(15.5 + h) + 1):
            u = (x - 15.5) / h
            c.dot(x, y, 'K' if abs(u) > .9 or y == 62 else 'w' if u < -.5 else 'W' if u < .3 else 'e')
    line(c, 20, 16, 29, 4, 2, 'K'), line(c, 11, 12, 3, 3, 1.6, 'K'), line(c, 20, 15, 28, 4, .8, 'W')
    y = 24
    for e in (-1, 1):
        polygon(c, ((15.5 + e * 2, y - 2), (15.5 + e * 10, y - 10), (15.5 + e * 9, y + 3)), 'K'), polygon(c, ((15.5 + e * 4, y - 1), (15.5 + e * 8.6, y - 7), (15.5 + e * 8, y + 2)), 'p')
    polygon(c, ((6, y), (25, y), (21, y + 9), (15.5, y + 15), (10, y + 9)), 'K'), polygon(c, ((8, y + 1), (23, y + 1), (20, y + 8), (15.5, y + 13), (11, y + 8)), 'ab'[k])
    return c.h_line(10, 13, y + 4, 'K').h_line(18, 21, y + 4, 'K').rect(15, y + 10, 16, y + 11, 'p').h_line(10, 12, y + 6, 'p').h_line(19, 21, y + 6, 'p')


def tower():
    """a lighthouse without a light, 5 x 9, door (2, 8)"""
    c = sheet(5, 9)
    for y in range(40, 143):
        h = 20 + (y - 40) * .15
        band = (y - 40) // 20 % 2
        for x in range(round(39.5 - h), round(39.5 + h) + 1):
            u = (x - 39.5) / h
            c.dot(x, y, 'K' if abs(u) > .965 or y == 142 or (y - 40) % 20 == 0 else ('a' if u < -.45 else 'b' if u < .45 else 'c') if not band else ('b' if u < -.45 else 'c' if u < .45 else 'd'))
    c.rect(13, 34, 66, 42, 'K').rect(14, 35, 65, 41, 'c').h_line(14, 65, 35, 'a')
    for x in range(14, 66, 6):
        c.rect(x, 26, x + 1, 34, 'K')
    c.rect(13, 25, 66, 26, 'K')
    c.rect(24, 12, 55, 34, 'K').rect(26, 14, 53, 33, 'd')
    for x in (30, 38, 46):
        c.rect(x, 14, x + 1, 33, 'K')
    line(c, 28, 30, 34, 17, 1, 'b')
    polygon(c, ((18, 13), (39.5, 0), (61, 13)), 'K'), polygon(c, ((22, 12), (39.5, 2), (57, 12)), 'R'), polygon(c, ((22, 12), (39.5, 2), (38, 12)), 'p')
    for y in (66, 96):
        c.rect(36, y, 43, y + 11, 'K').rect(37, y + 1, 42, y + 10, 'd')
    c.rect(30, 118, 49, 143, 'K').rect(32, 120, 47, 142, 'e').rect(33, 121, 38, 142, 'W').rect(41, 121, 46, 142, 'W').rect(44, 131, 45, 132, 'Y')
    return c


def bridge(hatch=False):
    """a length of the roofed bridge, 4 x 8: roof, a wall with windows, three rows of floor, a low rail, its posts in the water."""
    c = sheet(4, 8)
    for x in range(64):
        for y in range(0, 20):
            c.dot(x, y, 'K' if y in (0, 19) else 'b' if y == 1 else 'K' if x % 8 == 7 else 'c' if x % 8 < 2 else 'd' if y < 16 else 'e')
        for y in range(20, 48):
            c.dot(x, y, 'K' if y == 47 else 'W' if y < 23 or x % 32 in (0, 1, 2) else 'e')
        for y in range(48, 96):
            c.dot(x, y, 'K' if y % 8 == 7 else 'w' if y % 8 == 0 else 'e' if (x + y // 8 * 13) % 32 == 0 else 'W')
        for y in range(96, 128):
            if y < 110 or x % 32 in range(4, 12):
                c.dot(x, y, 'K' if y in (96, 101, 109) or (y > 109 and x % 32 in (4, 11)) else 'w' if y == 97 else 'W' if y < 101 else 'e' if x % 8 else 'K')
    for x0 in (8, 40):
        c.rect(x0, 25, x0 + 17, 41, 'K').rect(x0 + 1, 26, x0 + 16, 40, 'd')
        for k in (5, 11):
            c.v_line(x0 + k, 26, 40, 'K')
        c.h_line(x0 + 1, x0 + 16, 33, 'K')
        c.dot(x0 + 3, 28, 'a').dot(x0 + 13, 30, 'a')
    if hatch:
        c.rect(17, 49, 46, 78, 'K').rect(19, 51, 44, 76, 'e')
        for k in range(5):
            c.rect(21, 52 + k * 5, 42, 54 + k * 5, 'w' if k < 2 else 'W').h_line(21, 42, 55 + k * 5, 'K')
    return c


def cell():
    """a barred cell full of presents, 5 x 4"""
    c = sheet(5, 4).rect(0, 0, 79, 63, 'K').rect(2, 8, 77, 60, 'd').rect(0, 0, 79, 7, 'K').rect(1, 1, 78, 6, 'c').h_line(1, 78, 1, 'b')
    for x, y, w, h, a, b in ((8, 34, 20, 24, 'p', 'Y'), (30, 42, 16, 16, 'G', 'a'), (48, 30, 22, 28, 'a', 'p'), (14, 20, 14, 14, 'Y', 'p'), (34, 28, 12, 14, 'b', 'r')):
        c.rect(x, y, x + w, y + h, 'K').rect(x + 1, y + 1, x + w - 1, y + h - 1, a).rect(x + w // 2 - 1, y + 1, x + w // 2 + 1, y + h - 1, b).rect(x + 1, y + h // 3, x + w - 1, y + h // 3 + 1, b)
    for x in range(3, 78, 8):
        c.rect(x, 7, x + 1, 62, 'K').v_line(x, 8, 61, 'c')
    return c


def present(a='p', b='Y'):
    """a box with a ribbon, 1 x 1"""
    c = sheet(1, 1).rect(1, 4, 14, 15, 'K').rect(2, 5, 13, 14, a).rect(7, 5, 8, 14, b).h_line(2, 13, 9, b)
    return c.rect(4, 1, 7, 4, 'K').rect(8, 1, 11, 4, 'K').rect(5, 2, 6, 3, b).rect(9, 2, 10, 3, b)


def cart():
    """a lacquer cart of the mine with a cushion in it, 2 x 2, on its rail"""
    c = sheet(2, 2).rect(2, 10, 29, 25, 'K').rect(3, 11, 28, 24, 'c').rect(3, 11, 28, 13, 'b').rect(5, 5, 26, 11, 'K').rect(6, 6, 25, 11, 'p').rect(7, 6, 24, 7, 'r')
    for x in (9, 22):
        ellipse(c, x, 26, 4.6, 4.6, 'K'), ellipse(c, x, 26, 2.4, 2.4, 'b')
    return c


LOW = lambda w, rows: [(x, y) for x in range(w) for y in rows]
WHAT = {     # name: (picture, rows over the player, more)
    'lit lantern': (lantern, 1, {}), 'dead lantern': (lambda: lantern(False), 1, {}), 'stone fox': (fox, 1, {}), 'stone fox that looks back': (lambda: fox(True), 1, {}),
    'red gate with lanterns': (gate, 4, {'open_': [(x, y) for x in (2, 3) for y in range(6)]}), 'house in the ridge': (front, 0, {'door': (2, 2)}), 'shop in the ridge': (lambda: front(1), 0, {'door': (2, 2)}),
    'iron gate': (iron, 0, {'door': (1, 2)}), 'glowing fern': (fern, 0, {}), 'great glowing fern': (lambda: fern(True), 1, {}),
    'hollow trunk, W end': (lambda: trunk(0), 0, {'open_': LOW(4, (2, 3, 4))}), 'hollow trunk': (lambda: trunk(1), 0, {'open_': LOW(4, (2, 3, 4))}), 'hollow trunk, E end': (lambda: trunk(2), 0, {'open_': LOW(4, (2, 3, 4))}),
    'hollow trunk with a hole': (lambda: trunk(3), 0, {'open_': LOW(4, (2, 3, 4)), 'door': (2, 1)}),
    'trunk with a mask': (mask_trunk, 2, {}), 'trunk with a pale mask': (lambda: mask_trunk(1), 2, {}), 'dark lighthouse': (tower, 6, {'door': (2, 8)}), 'cell full of presents': (cell, 1, {}),
    'present': (present, 0, {}), 'pale present': (lambda: present('a', 'p'), 0, {}), 'cart with a cushion': (cart, 0, {}),
}


def put(s, *names):
    for n in names:
        if n in ('roofed bridge', 'roofed bridge with a hatch'):
            floor = {(x, y): 3 for x in range(4) for y in (3, 4, 5)}
            s.fitted(n, [Layer(bridge('hatch' in n), 'night')], lambda x, y: 'water', walk=floor, high=floor, on=0, **({'door': (1, 4)} if 'hatch' in n else {}))
        else:
            f, over, more = WHAT[n]
            s.thing(n, [Layer(f(), 'night')], over, on=True, **more)
    return s
