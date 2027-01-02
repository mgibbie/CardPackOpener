"""What GREENLEAF and the coast have: clipped hedges and figures cut from them, the hollow stump, a house of glass, lotus, a ship's ribs; and the stone beasts of FONTAINE"""
import math

import hisui_plants as plants
from build import Layer
from canvas import Canvas
from hisui import LEAF, ROCK
from hisui_houses import HOUSE
from hisui_inside import ellipse


def clipped(near):
    """a hedge cut square, one tile broad: its top light and flat, its near side dark"""
    n, e, s, w = (bool(near & b) for b in (1, 2, 4, 8))
    c = Canvas(16, 16, LEAF)
    a, b, top, low = 0 if w else 1, 15 if e else 14, 0 if n else 1, 15 if s else 14
    for y in range(top, low + 1):
        for x in range(a, b + 1):
            side = not s and y > 8
            k = (x * 5 + y * 3 + (x * y) % 7) % 11
            v = ('D' if k < 4 else 'd') if side else ('l' if k < 2 else 'd' if k == 7 else 'L')
            if y == top and not n or x == a and not w or x == b and not e or y == low and not s:
                v = 'D' if (x + y) % 5 else 'K'
            elif not n and y == top + 1:
                v = 'l'
            elif side and y == 9:
                v = 'd' if k % 3 else 'L'
            c.dot(x, y, v)
    return c


def put_hedge(s, c='#', name='clipped hedge', ground='lawn', bank='leaf'):
    plants.fence(s, c, bank, clipped, name, ground)


def topiary(kind=0):
    """a hedge cut like a beast, 2 x 3: 0 a slim one with a leaf for a tail, 1 a round one with ears"""
    c = Canvas(32, 48, LEAF)
    plants.shade(c, 16, 43, 13)
    c.rect(6, 34, 25, 43, 'D').rect(7, 35, 24, 38, 'L').rect(7, 39, 24, 42, 'd').h_line(7, 24, 35, 'l')
    if not kind:
        plants.tufts(c, [(25, 20, 4), (28, 14, 4), (27, 9, 3.4), (20, 27, 5), (14, 29, 5.6), (13, 22, 4.6), (12, 15, 4.4), (11, 8, 5.4), (6, 9, 3.2)], 'lLdD', 'D')
        c.dot(9, 7, 'K').dot(9, 8, 'K')
    else:
        plants.tufts(c, [(9, 5, 3), (22, 5, 3), (9, 9, 3), (22, 9, 3), (15.5, 28, 8.4), (15.5, 15, 7.4)], 'lLdD', 'D')
        for x in (12, 19):
            c.dot(x, 14, 'K').dot(x, 15, 'K')
    return c


def stump():
    """the hollow stump of a giant tree, 6 x 5, a door between its roots, moss and a few shoots on top"""
    c = Canvas(96, 80, LEAF)
    for x in range(96):
        u = (x - 47.5) / 47
        for y in range(18, 78):
            half = 33 + 13 * max(0, (y - 50) / 27) ** 2
            if abs(x - 47.5) <= half and y <= 77 - 5 * abs(math.sin(x * .21)) * (abs(u) > .25):
                e = half - abs(x - 47.5)
                k = (x + round(2 * math.sin(y * .2 + x))) % 9
                c.dot(x, y, 'K' if e < 1 else 'e' if k in (0, 5) else 'b' if k == 1 or x > 66 and k < 4 else 'o' if x < 38 and k in (2, 3) else 'e' if x > 60 else 'b' if k == 8 else 'e')
    ellipse(c, 47.5, 18, 34, 12, 'K'), ellipse(c, 47.5, 17.5, 33, 11, 'o')
    for r in (26, 19, 12, 5):
        for t in range(0, 628, 2):
            c.dot(round(47.5 + r * math.cos(t / 100)), round(17.5 + r * .33 * math.sin(t / 100)), 'e')
    for x in range(14, 82):
        h = 3 + (x * 7 % 5) + (5 if x % 13 < 5 else 0)
        y0 = round(18 + 11 * max(0, 1 - ((x - 47.5) / 34) ** 2) ** .5)
        for y in range(y0 - 2, y0 + h):
            c.dot(x, y, 'l' if y < y0 else 'L' if y < y0 + h - 2 else 'd')
    for x in range(38, 58):
        for y in range(50, 78):
            d = math.hypot((x - 47.5) / 9.6, max(0, 60 - y) / 10)
            if d <= 1:
                c.dot(x, y, 'K' if d > .84 else 'b' if (x - 38) % 5 == 0 else 'e')
    c.dot(52, 66, 'l').dot(53, 66, 'l')
    plants.tufts(c, [(24, 12, 6), (18, 15, 5), (72, 14, 5)], 'lLdD', 'D')
    for x, y in ((20, 10), (28, 14), (70, 12), (75, 16)):
        c.dot(x, y, '*').dot(x + 1, y, 'y')
    return c


def glass_house(wide=7, high=5):
    """a house of glass and white iron, a door in the middle"""
    w, h = wide * 16, high * 16
    c, m = Canvas(w, h, HOUSE), w // 2
    for y in range(4, 42):
        half = (w // 2 - 2) * (1 - ((41 - y) / 42) ** 2) ** .5
        for x in range(math.floor(m - half), math.ceil(m + half)):
            e = half - abs(x + .5 - m)
            c.dot(x, y, 'K' if e < 1 else 'w' if (x - m) % 12 in (0,) or y in (16, 28) or y > 39 else 'g' if (x + y) % 24 < 3 else 'W' if (x + y) % 24 < 5 else 'v')
    c.rect(3, 42, w - 4, h - 3, 'K')
    for x in range(4, w - 4):
        for y in range(42, h - 3):
            c.dot(x, y, 's' if y > h - 12 else 'w' if (x - m) % 12 == 0 or y == 42 else 'R' if y > h - 24 and (x * 7 + y * 3) % 5 < 2 + (y > h - 18) else 'g' if (x + y) % 24 < 3 else 'v')
    c.h_line(4, w - 5, h - 12, 'K').rect(m - 9, h - 32, m + 8, h - 3, 'K').rect(m - 8, h - 31, m + 7, h - 3, 'w').rect(m - 6, h - 29, m - 2, h - 5, 'g').rect(m + 1, h - 29, m + 5, h - 5, 'g').v_line(m, h - 31, h - 3, 'K')
    return c


def otter():
    """a beast of stone that sits upright on a block, a shell on its belly, 1 x 2"""
    c = Canvas(16, 32, ROCK)
    c.rect(1, 24, 14, 31, 'K').rect(2, 25, 13, 26, '*').rect(2, 27, 13, 30, 't').v_line(13, 27, 30, 'u')
    ellipse(c, 7.5, 18, 6, 7.5, 'K'), ellipse(c, 7.5, 18, 5, 6.5, 's'), ellipse(c, 6.5, 17, 3, 4, '*'), ellipse(c, 7.5, 19, 2.6, 2.2, 't'), ellipse(c, 7.5, 18.6, 1.6, 1.2, '*')
    for x in (3, 12):
        ellipse(c, x, 4, 2.2, 2.2, 'K'), ellipse(c, x, 4, 1.1, 1.1, 's')
    ellipse(c, 7.5, 7.5, 6, 5.5, 'K'), ellipse(c, 7.5, 7.5, 5, 4.5, 's'), ellipse(c, 6, 6.4, 2.6, 2, '*')
    return c.dot(5, 7, 'K').dot(10, 7, 'K').rect(7, 9, 8, 9, 'v').v_line(12, 14, 22, 'u')


def spout():
    """a stone beast's head on a pillar with water out of its mouth, 2 x 3: (stone, water)"""
    c, d = Canvas(32, 48, HOUSE), None
    c.rect(4, 20, 27, 46, 'K').rect(5, 21, 26, 45, 's').rect(5, 21, 8, 45, 'W').rect(24, 21, 26, 45, 'v').h_line(5, 26, 30, 'v')
    ellipse(c, 15.5, 12, 12, 11, 'K'), ellipse(c, 15.5, 12, 11, 10, 's'), ellipse(c, 12, 8, 6, 4.5, 'W')
    for x in (6, 24):
        ellipse(c, x, 4, 3.6, 3.6, 'K'), ellipse(c, x, 4, 2.4, 2.4, 's')
    c.rect(9, 10, 11, 12, 'K').rect(20, 10, 22, 12, 'K').rect(10, 16, 21, 20, 'K')
    for x in range(10, 22):
        for y in range(18, 47):
            c.dot(x, y, 'K' if x in (10, 21) else ('w', 'g', 'v', 'g', 'w', 'v')[(x * 3 + (y + x * 5) // 6) % 6])
    for x in range(6, 26):
        c.rect(x, 43 - (x * 5) % 4, x, 46, 'w')
    return c


def ribs(wide=8):
    """the ribs of a ship that lies in the sand, wide x 4"""
    w = wide * 16
    c = Canvas(w, 64, HOUSE)
    for k in range(wide):
        x0 = 8 + k * 15
        for side, base, hgt in ((-1, 30, 26 - abs(k - wide / 2) * 2), (1, 58, 34 - abs(k - wide / 2) * 3)):
            for q in range(int(hgt) + 1):
                t = q / hgt
                x = x0 + 4 * math.sin(t * 2.4)
                y = base - q
                for a in range(-1, 4):
                    c.dot(round(x + a), round(y), 'K' if a in (-1, 3) else 't' if a == 0 else 'T' if a == 1 else 'u')
            c.h_line(round(x0 + 4 * math.sin(2.4)) - 1, round(x0 + 4 * math.sin(2.4)) + 3, round(base - hgt) - 1, 'K')
    for x in range(4, w - 6):
        y = 40 + round(3 * math.sin(x / w * 3.1))
        for k, i in enumerate('KtTTuK'):
            if not c.get(x, y + k) or k in (1, 2, 3):
                c.dot(x, y + k, i)
    return c


def glade_stone():
    """a flat stone to sit on, 2 x 1"""
    c = Canvas(32, 16, ROCK)
    return ellipse(c, 15.5, 9, 14, 6, 'K') and ellipse(c, 15.5, 8.6, 13, 5, 's') and ellipse(c, 13, 7, 9, 2.6, '*') or c


def lantern_post():
    """a lamp for a bridge, 1 x 2"""
    c = Canvas(16, 32, HOUSE)
    c.rect(6, 12, 9, 31, 'K').v_line(7, 13, 30, 't').rect(3, 2, 12, 13, 'K').rect(4, 4, 11, 11, 'g').rect(4, 3, 11, 3, 't').rect(4, 12, 11, 12, 'T').v_line(7, 4, 11, 't')
    return c.h_line(1, 14, 1, 'K').h_line(2, 13, 0, 'r')


def barrier():
    """a toll gate: a red and white beam on two posts, 5 x 2"""
    c = Canvas(80, 32, HOUSE)
    for x in (2, 70):
        c.rect(x, 4, x + 7, 30, 'K').rect(x + 1, 5, x + 6, 29, 'T').v_line(x + 1, 5, 29, 't')
    c.rect(0, 10, 79, 17, 'K')
    for x in range(1, 79):
        c.rect(x, 11, x, 16, 'c' if (x // 8) % 2 else 'w')
    return c


def leafy_arch():
    """a way into the wood under boughs that meet, 3 x 3: dark inside"""
    c = Canvas(48, 48, LEAF)
    for x in range(12, 36):
        for y in range(10, 48):
            if math.hypot((x - 23.5) / 11.5, max(0, 26 - y) / 15) <= 1:
                c.dot(x, y, 'K' if y < 40 else 'D')
    plants.tufts(c, [(6, 40, 6), (41, 40, 6), (5, 30, 6), (42, 30, 6), (7, 19, 7), (40, 19, 7), (14, 10, 7), (33, 10, 7), (23.5, 7, 7)], 'lLdD', 'D')
    return c
