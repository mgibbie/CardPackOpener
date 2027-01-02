"""What stands in the rooms of NIXTORM and DRAGNOR: a stove as large as a bed, wet boots, a diary under ice, a pot on a fire, a ship's wall with round windows, spools; faces on a shelf,
a block of stone, a wall full of names, beds of red silk, pillars with a dragon round each, armour, a map that is turned to the wall, a gate with a dragon on it"""
import math

import ransei_inside as rooms
from hisui_inside import ellipse, flame, line, polygon, sheet


def stove():
    """a tiled stove as large as a bed, warm blankets on it, 4 x 3"""
    c = sheet(4, 3, 'cloth').rect(1, 6, 62, 46, 'K').rect(2, 7, 61, 45, 'w').rect(2, 24, 61, 45, '*')
    for x in range(2, 62, 10):
        for y in range(25, 45, 10):
            c.rect(x, y, min(61, x + 8), y + 8, 'w' if (x + y) // 10 % 2 else '*'), ellipse(c, x + 4, y + 4, 1.8, 1.8, 'b')
    c.rect(4, 8, 59, 20, 'K').rect(5, 9, 58, 19, 'r').h_line(5, 58, 18, 'R').h_line(5, 58, 19, 'R').rect(5, 9, 17, 19, '*').h_line(5, 17, 19, 'v')
    for x in range(22, 58, 8):
        c.v_line(x, 9, 17, 's')
    c.rect(24, 30, 39, 45, 'K').rect(26, 32, 37, 43, 'R').rect(27, 36, 36, 43, 'o').rect(29, 39, 34, 43, 's')
    return c.h_line(2, 61, 22, 'v').h_line(2, 61, 23, 'K').rect(50, 0, 58, 8, 'K').rect(51, 0, 57, 7, 'v').v_line(51, 0, 7, 'w')


def boots():
    """a row of wet boots on a mat, 4 x 1"""
    c = sheet(4, 1, 'cloth').rect(0, 8, 63, 15, 'K').rect(1, 9, 62, 14, 'V')
    for k, x in enumerate(range(3, 60, 10)):
        a = 'SRB'[k % 3]
        for d in (0, 4):
            c.rect(x + d, 2, x + d + 3, 11, 'K').rect(x + d + 1, 3, x + d + 2, 10, a).h_line(x + d + 1, x + d + 2, 3, '*')
        c.dot(x + 2, 13, 'b').dot(x + 6, 14, '*')
    return c


def diary():
    """a diary on a table under a block of ice, 3 x 2"""
    c = sheet(3, 2, 'cloth').rect(2, 14, 45, 31, 'K').rect(3, 15, 44, 25, 'S').rect(3, 27, 44, 30, 'S').h_line(3, 44, 15, 's')
    c.rect(8, 2, 39, 23, 'K').rect(9, 3, 38, 22, 'b').rect(9, 3, 38, 7, 'w')
    c.rect(13, 9, 34, 19, 'B').rect(14, 10, 23, 18, '*').rect(25, 10, 33, 18, '*')
    for y in (12, 14, 16):
        c.h_line(16, 21, y, 'V').h_line(27, 31 - (y == 16) * 3, y, 'V')
    line(c, 11, 20, 20, 5, .5, '*')
    return c


def pot():
    """a pot that steams on a small fire, 2 x 2"""
    c = sheet(2, 2, 'glow')
    for x in (7, 24):
        line(c, x, 30, 15.5, 1, 1.1, 'K')
    c.rect(5, 27, 26, 31, 'K').rect(6, 28, 25, 30, 'C')
    flame(c, 15, 28)
    ellipse(c, 15.5, 17, 9.4, 6.6, 'K'), ellipse(c, 15.5, 17, 8.2, 5.4, 'k'), ellipse(c, 15.5, 13.6, 8.2, 2.6, 'K'), ellipse(c, 15.5, 13.8, 7, 1.6, '2')
    for x in (12, 18):
        for k in range(8):
            c.dot(x + round(math.sin(k * .9) * 1.4), 11 - k, 'B')
    return c


def portholes():
    """the wall of a ship with two round windows, ice behind them, 4 x 2, on the wall"""
    c = sheet(4, 2, 'cloth').rect(0, 0, 63, 29, 'S')
    for y in range(0, 30, 6):
        c.h_line(0, 63, y, 'K')
    for x in (15, 47):
        ellipse(c, x, 15, 11, 10.6, 'K'), ellipse(c, x, 15, 9.8, 9.4, 's'), ellipse(c, x, 15, 7.6, 7.2, 'K'), ellipse(c, x, 15, 6.4, 6, 'b'), line(c, x - 4, 18, x + 2, 10, .9, '*'), line(c, x - 1, 20, x + 5, 12, .5, 'w')
    return c


def spools():
    """a shelf of spools in every colour, 4 x 2, on the wall"""
    c = sheet(4, 2, 'cloth').rect(0, 0, 63, 30, 'K').rect(1, 1, 62, 29, 'S')
    for r, y in enumerate((2, 12, 21)):
        c.rect(2, y, 61, y + 7, 'K')
        for k, x in enumerate(range(4, 60, 8)):
            a, b = ('rR', 'bB', 'gG', 'oO', '*v')[(k * 2 + r * 3) % 5]
            c.rect(x, y + 1, x + 5, y + 7, 's').rect(x, y + 2, x + 5, y + 6, a).h_line(x, x + 5, y + 6, b).h_line(x, x + 5, y + 4, b)
        c.h_line(1, 62, y + 8, 's')
    return c


def writing():
    """a low desk with ink, a brush and a ribbon half written, 3 x 2"""
    c = sheet(3, 2, 'cloth').rect(1, 10, 46, 30, 'K').rect(2, 11, 45, 22, 's').rect(2, 24, 45, 29, 'S')
    c.rect(8, 14, 38, 19, 'K').rect(9, 15, 37, 18, 'r')
    for x in range(11, 24, 3):
        c.v_line(x, 15, 17, '*')
    return c.rect(40, 9, 44, 15, 'K').rect(41, 10, 43, 14, 'B').rect(28, 8, 36, 9, 'K')


def faces():
    """seventeen faces of stone on two shelves, 5 x 2, on the wall"""
    c = sheet(5, 2, 'cloth').rect(0, 0, 79, 30, 'K').rect(1, 1, 78, 29, 'S')
    n = 0
    for y in (2, 16):
        c.rect(2, y, 77, y + 11, 'K').h_line(1, 78, y + 12, 's')
        for x in range(4, 76, 8):
            if n == 17:
                c.rect(x, y + 4, x + 5, y + 11, 'V')
                continue
            a = 'wv*'[n % 3]
            c.rect(x, y + 2, x + 5, y + 10, a).rect(x + 1, y + 11, x + 4, y + 11, a).dot(x + 1, y + 6, 'K').dot(x + 4, y + 6, 'K').h_line(x + 2, x + 3, y + 9, 'K').h_line(x, x + 5, y + 2, 'V')
            if n % 4 == 1:
                c.dot(x, y + 1, 'V').dot(x + 5, y + 1, 'V')
            n += 1
    return c


def block():
    """a block of stone on a turntable, a hammer beside it, 2 x 3"""
    c = sheet(2, 3, 'cloth').rect(1, 33, 30, 46, 'K').rect(2, 34, 29, 45, 'S').h_line(2, 29, 34, 's')
    polygon(c, [(5, 6), (21, 2), (27, 9), (26, 35), (5, 35)], 'K'), polygon(c, [(7, 8), (20, 4), (25, 10), (24, 33), (7, 33)], 'w'), polygon(c, [(19, 12), (25, 10), (24, 33), (19, 33)], 'v')
    line(c, 9, 14, 14, 12, .5, 'V'), line(c, 10, 24, 15, 26, .5, 'V')
    return c.rect(18, 36, 26, 39, 'K').rect(19, 37, 25, 38, 'V').rect(8, 37, 18, 38, 's')


def names():
    """a wall covered with names, 6 x 2, on the wall"""
    c = sheet(6, 2, 'cloth').rect(0, 1, 95, 29, 'K').rect(1, 2, 94, 28, 's').rect(1, 2, 94, 3, '*').rect(0, 0, 95, 1, 'S')
    for x in range(4, 94, 5):
        for y in range(5, 26 - (x * 7) % 9 // 3 * 2, 3):
            c.rect(x, y, x + 2, y + 1, 'K' if (x * 3 + y) % 7 else 'R')
    return c


def silk_bed():
    """a bed under red silk with a gold edge, 2 x 3"""
    c = sheet(2, 3, 'cloth').rect(1, 3, 30, 46, 'K').rect(2, 4, 29, 45, 'R').rect(3, 14, 28, 43, 'r').rect(5, 5, 26, 12, 'K').rect(6, 6, 25, 11, '*').h_line(6, 25, 11, 'v')
    for y in (15, 42):
        c.h_line(3, 28, y, 's')
    c.v_line(4, 15, 42, 's').v_line(27, 15, 42, 's')
    for x, y in ((11, 22), (20, 27), (12, 33), (20, 38)):
        ellipse(c, x, y, 2, 2, 'o')
    return c


def dragon_pillar():
    """a pillar with a dragon round it, its eyes open, 2 x 4"""
    c = sheet(2, 4, 'cloth').rect(6, 4, 25, 60, 'K').rect(7, 5, 24, 59, 'V').rect(7, 5, 11, 59, 'v').rect(3, 0, 28, 6, 'K').rect(4, 1, 27, 5, 'S').h_line(4, 27, 1, 's').rect(2, 56, 29, 63, 'K').rect(3, 57, 28, 62, 'S').h_line(3, 28, 57, 's')
    for y0 in (26, 38, 50):
        for x in range(4, 28):
            y = y0 - (x - 4) * .36
            c.rect(x, round(y) - 3, x, round(y) + 3, 'K')
            c.rect(x, round(y) - 2, x, round(y) + 2, 'G').rect(x, round(y) - 2, x, round(y) - 1, 'g')
            if x % 4 == 0:
                c.dot(x, round(y) - 3, 's')
            c.dot(x, round(y) + 2, 'o' if x % 3 else 's')
    polygon(c, [(3, 10), (14, 8), (25, 12), (24, 22), (8, 23)], 'K'), polygon(c, [(5, 12), (14, 10), (23, 13), (22, 20), (9, 21)], 'g')
    line(c, 20, 11, 28, 4, 1.4, 'K'), line(c, 20, 11, 27, 5, .6, 's'), line(c, 15, 10, 19, 2, 1.4, 'K'), line(c, 15, 10, 19, 3, .6, 's')
    c.rect(11, 13, 14, 15, 'K').rect(12, 13, 13, 14, 's').rect(18, 14, 21, 16, 'K').rect(19, 14, 20, 15, 's').h_line(6, 20, 19, 'K')
    for x in (8, 12, 16):
        c.dot(x, 20, '*')
    return c


def armour():
    """a suit of armour on its stand, dust on its shoulders, 2 x 3"""
    c = sheet(2, 3, 'cloth').rect(4, 42, 27, 47, 'K').rect(5, 43, 26, 46, 'S')
    polygon(c, [(5, 18), (26, 18), (28, 42), (3, 42)], 'K'), polygon(c, [(7, 20), (24, 20), (26, 41), (5, 41)], 'V')
    for y in range(23, 41, 4):
        c.h_line(6, 25, y, 'R').h_line(6, 25, y + 1, 's')
    for x in (0, 22):
        c.rect(x, 16, x + 9, 27, 'K').rect(x + 1, 17, x + 8, 26, 'V').h_line(x + 1, x + 8, 17, 'w').h_line(x + 1, x + 8, 18, 'v').h_line(x + 1, x + 8, 22, 'R')
    ellipse(c, 15.5, 10, 8, 8, 'K'), ellipse(c, 15.5, 10, 6.8, 6.8, 'V'), c.rect(10, 11, 21, 16, 'K').rect(12, 12, 19, 14, 'r').h_line(10, 21, 5, 'w')
    for d in (-1, 1):
        line(c, 15.5 + d * 4, 5, 15.5 + d * 9, 0, 1.4, 'K'), line(c, 15.5 + d * 4, 5, 15.5 + d * 8.6, 1, .6, 's')
    return c


def turned():
    """a great map turned to the wall: one sees its frame and a string, 3 x 2, on the wall"""
    c = sheet(3, 2, 'cloth').rect(1, 4, 46, 29, 'K').rect(2, 5, 45, 28, 's').rect(5, 8, 42, 25, 'K').rect(6, 9, 41, 24, 'S').v_line(23, 9, 24, 'K').v_line(24, 9, 24, 's')
    line(c, 10, 8, 24, 1, .6, 'w'), line(c, 24, 1, 38, 8, .6, 'w')
    return c.dot(24, 0, 'K')


def dragon_gate():
    """a gate with a dragon drawn on it in one line, 4 x 2, on the wall"""
    c = sheet(4, 2, 'cloth').rect(0, 0, 63, 31, 'K').rect(1, 1, 62, 30, 'V').rect(31, 1, 32, 30, 'K')
    last = None
    for k in range(80):
        t = k / 79
        x, y = 7 + t * 48, 16 + math.sin(t * 9) * (9 - t * 3)
        if last:
            line(c, *last, x, y, .9, 's')
        last = (x, y)
    line(c, 55, 13, 60, 7, .9, 's'), line(c, 52, 12, 54, 5, .9, 's')
    return c


def floor_map():
    """the map of the land cut into the floor, 4 x 2, walked on"""
    c = sheet(4, 2, 'cloth').rect(1, 1, 62, 30, 'K').rect(2, 2, 61, 29, 's').rect(4, 4, 59, 27, 'K').rect(5, 5, 58, 26, 'B')
    polygon(c, [(9, 12), (18, 7), (30, 9), (41, 6), (54, 11), (56, 19), (46, 25), (33, 22), (21, 25), (10, 20)], 'K'), polygon(c, [(10, 13), (18, 8), (30, 10), (41, 7), (53, 12), (55, 18), (46, 24), (33, 21), (21, 24), (11, 19)], 's')
    for x, y, k in ((14, 15, 'r'), (20, 11, 'g'), (21, 20, 'b'), (28, 14, 'o'), (33, 18, 'r'), (38, 11, 'b'), (44, 20, 'g'), (47, 12, 'o'), (51, 16, 'r')):
        c.rect(x, y, x + 1, y + 1, k)
    return c


rooms.PROPS.update({
    'map in the floor': (floor_map, 0, 0),
    'stove as large as a bed': (stove, 0, 1), 'wet boots': (boots, 0, 0), 'diary under ice': (diary, 0, 0), 'pot that steams': (pot, 0, 0), 'round windows': (portholes, 2, 0), 'shelf of spools': (spools, 2, 0), 'desk with a ribbon': (writing, 0, 0),
    'faces on a shelf': (faces, 2, 0), 'block of stone': (block, 0, 1), 'wall of names': (names, 2, 0), 'bed of red silk': (silk_bed, 0, 0), 'pillar with a dragon': (dragon_pillar, 0, 2), 'dusty armour': (armour, 0, 1), 'map turned round': (turned, 2, 0),
    'gate with a dragon': (dragon_gate, 2, 0),
})
FROST = ['stove as large as a bed', 'wet boots', 'diary under ice', 'pot that steams', 'round windows', 'shelf of spools', 'desk with a ribbon']
DRAGON = ['faces on a shelf', 'block of stone', 'wall of names', 'bed of red silk', 'pillar with a dragon', 'dusty armour', 'map turned round', 'gate with a dragon']
