"""What stands in the rooms of CRAGSPUR and YAKSHA: climbing ropes, a wall split by a head, a fossil on a bench, a castle of blocks, a tree's rings; masks, a bell, a board for
draughts, a great lens, barrels, beams with names cut in them"""
import math
import random

import ransei_inside as rooms
import ransei_inmiddle    # noqa: F401  easel, rolls and the rest may be asked for too
from hisui_inside import ball, ellipse, line, polygon, sheet


def ropes():
    """a wall one climbs for practice, with four ropes, 5 x 3, two rows on the wall"""
    c = sheet(5, 3, 'cloth').box(0, 0, 79, 37, 'K', 'v')
    r = random.Random(2)
    for _ in range(26):
        x, y = r.randrange(4, 74), r.randrange(4, 32)
        ellipse(c, x, y, 3, 2.4, 'V'), c.h_line(x - 1, x + 1, y - 1, '*')
    for k, x in enumerate((10, 29, 50, 69)):
        for y in range(1, 42 - k % 2 * 4):
            c.rect(x - 1, y, x + 2, y, 'K').rect(x, y, x + 1, y, 's' if y % 4 < 2 else 'S')
        ellipse(c, x + .5, 42 - k % 2 * 4, 4, 2.4, 'K'), ellipse(c, x + .5, 42 - k % 2 * 4, 3, 1.4, 'S')
    return c


def split():
    """a wall split by somebody's head, 3 x 2, on the wall"""
    c = sheet(3, 2, 'cloth')
    ellipse(c, 23, 14, 9, 8, 'K'), ellipse(c, 23, 14, 6.5, 6, 'V')
    for a, b in (((23, 14), (4, 4)), ((23, 14), (44, 6)), ((23, 14), (8, 28)), ((23, 14), (36, 29)), ((23, 14), (25, 1)), ((36, 9), (40, 1)), ((12, 9), (3, 13))):
        line(c, *a, *b, .7, 'K')
    return c


def fossil():
    """a fossil half out of its stone on a bench, 4 x 3"""
    c = sheet(4, 3, 'cloth')
    c.rect(1, 27, 62, 33, 'K').rect(2, 28, 61, 32, 'O')
    for x in (4, 54):
        c.rect(x, 33, x + 5, 46, 'K').rect(x + 1, 33, x + 4, 45, 'O')
    polygon(c, ((6, 27), (10, 9), (26, 3), (46, 6), (57, 18), (58, 27)), 'K'), polygon(c, ((8, 26), (12, 10), (26, 5), (45, 8), (55, 19), (56, 26)), 'v')
    for k in range(60):
        a = k * .22
        x, y = 30 + (2 + a * .85) * math.cos(a), 16 + (1.5 + a * .62) * math.sin(a)
        if y < 27:
            ellipse(c, x, y, 1.6, 1.4, 's' if k % 3 else 'S')
    line(c, 50, 24, 60, 15, 1.2, 'K'), c.rect(57, 12, 62, 16, 'K')
    return c


def blocks():
    """a castle built of blocks by eleven children, 4 x 3"""
    c = sheet(4, 3, 'cloth')
    for x, y, w, h, k in ((3, 30, 14, 15, 'r'), (18, 30, 13, 15, 's'), (32, 30, 13, 15, 'b'), (46, 30, 14, 15, 'g'), (8, 17, 14, 13, 'o'), (25, 17, 13, 13, 'r'), (41, 17, 14, 13, 's'), (18, 6, 12, 11, 'b'), (33, 6, 12, 11, 'g')):
        c.box(x, y, x + w, y + h, 'K', k).h_line(x + 1, x + w - 1, y + 1, '*')
    c.rect(28, 36, 35, 45, 'K')
    polygon(c, ((16, 6), (24, -2), (32, 6)), 'K'), polygon(c, ((31, 6), (39, -2), (47, 6)), 'K'), polygon(c, ((19, 5), (24, 0), (29, 5)), 'r'), polygon(c, ((34, 5), (39, 0), (44, 5)), 'r')
    return c


def rings():
    """the rings of a tree over the whole wall, 3 x 2"""
    c = sheet(3, 2, 'cloth')
    for k, r in enumerate((23, 20, 17, 14, 11, 8, 5, 2.4)):
        ellipse(c, 23.5, 16, r, r * .66, 'O' if k % 2 else 'o')
    return c


def small_beds():
    """three small beds in a row, 4 x 2"""
    c = sheet(4, 2, 'cloth')
    for k, a in enumerate('rbg'):
        x = 2 + k * 21
        c.box(x, 3, x + 17, 30, 'K', '*').box(x, 13, x + 17, 30, 'K', a).rect(x + 1, 14, x + 16, 15, '*').box(x + 3, 5, x + 14, 11, 'K', 'w')
    return c


def masks():
    """fox masks on the wall, 4 x 2; one of them blinks"""
    c = sheet(4, 2, 'cloth')
    for k, (x, y) in enumerate(((8, 8), (24, 7), (40, 8), (56, 7), (16, 23), (32, 23), (48, 23))):
        a, b = ('*', 'r') if k % 3 != 1 else ('V', 'r')
        for e in (-1, 1):
            polygon(c, ((x + e * 1, y - 3), (x + e * 7, y - 8), (x + e * 6, y + 1)), 'K'), polygon(c, ((x + e * 3, y - 3), (x + e * 6, y - 6), (x + e * 5, y)), b)
        polygon(c, ((x - 7, y - 2), (x + 7, y - 2), (x + 4, y + 5), (x, y + 8), (x - 4, y + 5)), 'K'), polygon(c, ((x - 5, y - 1), (x + 5, y - 1), (x + 3, y + 4), (x, y + 6), (x - 3, y + 4)), a)
        for e in (-3, 2):
            c.h_line(x + e, x + e + 1, y + 1, 'K') if k != 4 else c.h_line(x + e, x + e + 1, y + 2, b)
        c.dot(x, y + 5, b)
    return c


def bell():
    """a bell in a frame, 2 x 3; it rings when one is well"""
    c = sheet(2, 3, 'cloth')
    c.rect(1, 4, 30, 9, 'K').rect(2, 5, 29, 8, 'r')
    for x in (3, 25):
        c.rect(x, 9, x + 3, 46, 'K').rect(x + 1, 9, x + 2, 45, 'R')
    c.rect(14, 9, 17, 13, 'K')
    for y in range(13, 34):
        h = 4 + (y - 13) ** .55 * 1.1
        c.h_line(round(15.5 - h), round(15.5 + h), y, 'K').h_line(round(15.5 - h) + 1, round(15.5 + h) - 1, y, 's' if y % 7 else 'S')
    return c.rect(6, 33, 25, 35, 'K').rect(14, 36, 17, 38, 'K')


def draughts():
    """a low table with a board on it, 3 x 2"""
    c = sheet(3, 2, 'cloth').box(1, 4, 46, 27, 'K', 'O').rect(2, 22, 45, 26, 'R').box(12, 5, 35, 21, 'K', 's')
    for x in range(8):
        for y in range(5):
            if (x + y) % 2:
                c.rect(13 + x * 3 - x // 4, 6 + y * 3, 15 + x * 3 - x // 4, 8 + y * 3, 'S')
    for x, y, k in ((15, 8, 'r'), (21, 11, 'r'), (30, 8, 'K'), (27, 14, 'K'), (18, 17, 'K')):
        c.rect(x, y, x + 1, y + 1, k)
    return c.rect(4, 8, 8, 13, 'K').rect(5, 9, 7, 12, 'b')


def lens():
    """the great lens of a lighthouse with a cold lamp in it, 3 x 4"""
    c = sheet(3, 4, 'cloth')
    c.rect(6, 50, 41, 62, 'K').rect(7, 51, 40, 61, 'B').h_line(7, 40, 51, 'b')
    for y in range(4, 51):
        h = 19 * math.sqrt(max(0, 1 - ((y - 27) / 24) ** 2))
        for x in range(round(23.5 - h), round(23.5 + h) + 1):
            c.dot(x, y, 'K' if x in (round(23.5 - h), round(23.5 + h)) or y in (4, 50) else 'b' if (y - 27) % 6 == 0 else '*' if x < 20 and (x + y) % 7 < 2 else 'w' if abs(y - 27) > 12 else 'v')
    ellipse(c, 23.5, 27, 6, 8, 'K'), ellipse(c, 23.5, 27, 5, 7, 'V'), c.v_line(23, 23, 31, 'K')
    return c.rect(20, 0, 27, 4, 'K').rect(21, 1, 26, 3, 'B')


def barrels():
    """barrels in a stack, 3 x 3"""
    c = sheet(3, 3, 'cloth')
    for x, y in ((11, 35), (35, 35), (23, 17)):
        ellipse(c, x, y, 11, 10, 'K'), ellipse(c, x, y, 10, 9, 'S'), ellipse(c, x, y, 8, 7, 'K'), ellipse(c, x, y, 7, 6, 'O')
        for k in (-4, 0, 4):
            c.v_line(x + k, y - 4, y + 4, 'R')
        c.rect(x - 1, y + 1, x + 1, y + 3, 's')
    return c


def names():
    """a beam with the names of those who built the bridge, 4 x 2, on the wall"""
    c = sheet(4, 2, 'cloth').box(0, 7, 63, 23, 'K', 'O').h_line(1, 62, 8, 'o').h_line(1, 62, 22, 'R')
    r = random.Random(9)
    for x in range(4, 60, 7):
        for y in range(10, 21, 3):
            a = r.randrange(3)
            c.h_line(x, x + 2 + a, y, 'K').dot(x + a, y + 1, 'K')
    return c


def mask_stand():
    """a mask on a stand where a lord should be, 2 x 3"""
    c = sheet(2, 3, 'cloth')
    c.rect(13, 22, 18, 44, 'K').rect(14, 22, 17, 43, 'R').rect(5, 42, 26, 46, 'K').rect(6, 43, 25, 45, 'R')
    for e in (-1, 1):
        polygon(c, ((15.5 + e * 2, 8), (15.5 + e * 13, 0), (15.5 + e * 12, 14)), 'K'), polygon(c, ((15.5 + e * 5, 8), (15.5 + e * 11, 3), (15.5 + e * 10, 12)), 'r')
    polygon(c, ((2, 9), (29, 9), (24, 22), (15.5, 29), (7, 22)), 'K'), polygon(c, ((4, 11), (27, 11), (22, 21), (15.5, 27), (9, 21)), 'V')
    for x in (8, 19):
        c.rect(x, 14, x + 4, 16, 'K').rect(x + 1, 15, x + 3, 15, 's')
    return c.h_line(13, 18, 23, 'r')


def alcove():
    """a bed in an alcove with a curtain, 3 x 3, one row on the wall"""
    c = sheet(3, 3, 'cloth').box(0, 0, 47, 46, 'K', 'O').rect(4, 4, 43, 45, 'K').box(6, 12, 41, 44, 'K', '*').box(6, 25, 41, 44, 'K', 'b').rect(7, 26, 40, 28, 'w').box(12, 14, 35, 22, 'K', 'w')
    for x in range(5, 17, 3):
        c.v_line(x, 4, 30 - x, 'r').v_line(x + 1, 4, 30 - x, 'R').v_line(x + 2, 4, 30 - x, 'r')
    return c


rooms.PROPS.update({
    'wall of ropes': (ropes, 2, 0), 'split wall': (split, 2, 0), 'fossil on a bench': (fossil, 0, 1), 'castle of blocks': (blocks, 0, 1), 'rings of a tree': (rings, 2, 0), 'three small beds': (small_beds, 0, 0),
    'masks on the wall': (masks, 2, 0), 'bell in a frame': (bell, 0, 2), 'board for draughts': (draughts, 0, 0), 'great lens': (lens, 0, 2), 'barrels': (barrels, 0, 1), 'beam with names': (names, 2, 0), 'mask on a stand': (mask_stand, 0, 1),
    'bed in an alcove': (alcove, 1, 0),
})
CRAGS = ['wall of ropes', 'split wall', 'fossil on a bench', 'castle of blocks', 'rings of a tree', 'three small beds']
NIGHT = ['masks on the wall', 'bell in a frame', 'board for draughts', 'great lens', 'barrels', 'beam with names', 'bed in an alcove']
