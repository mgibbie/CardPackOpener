"""What stands in the rooms of VIPERIA and AVIA: a wall of small drawers, a still of glass, herbs under the roof, ropes of bells, straw men; windows on the clouds, kites, a millstone,
the axle of the sails, a table with five cups, a hole in the roof"""
import math

import ransei_ineast    # noqa: F401  its things may be asked for too
import ransei_inside as rooms
from hisui_inside import ball, ellipse, line, polygon, sheet


def drawers():
    """a wall of small drawers, 4 x 2, on the wall"""
    c = sheet(4, 2, 'cloth').rect(0, 1, 63, 31, 'K').rect(1, 2, 62, 30, 'S')
    for y in range(4):
        for x in range(8):
            a, b = 2 + x * 7 + x // 2, 4 + y * 7
            c.rect(a, b, a + 5, b + 5, 'K').rect(a + 1, b + 1, a + 4, b + 4, 's' if (x * 3 + y * 5) % 7 else 'o').dot(a + 2, b + 3, 'K').dot(a + 3, b + 3, 'K')
    return c


def still():
    """a still of glass on a bench, 5 x 3: a green flask, a coil, a purple flask"""
    c = sheet(5, 3, 'cloth').rect(1, 34, 78, 47, 'K').rect(2, 35, 77, 38, 's').rect(2, 40, 77, 46, 'S')
    for x in (6, 70):
        c.rect(x, 40, x + 3, 47, 'K')
    for x, k, l in ((14, 'G', 'g'), (64, 'R', 'r')):
        c.rect(x - 3, 8, x + 3, 20, 'K').rect(x - 2, 8, x + 2, 20, 'w')
        ellipse(c, x, 25, 11, 9.4, 'K'), ellipse(c, x, 25, 9.6, 8, 'w'), ellipse(c, x, 27.4, 8.4, 5.6, k), ellipse(c, x - 2, 26, 4, 2.4, l), c.rect(x - 6, 19, x - 5, 22, '*')
    line(c, 17, 9, 30, 4, 1.4, 'K'), line(c, 49, 4, 62, 9, 1.4, 'K'), line(c, 17, 9, 30, 4, .6, '*'), line(c, 49, 4, 62, 9, .6, '*')
    for k in range(5):
        y = 6 + k * 5
        ellipse(c, 39.5, y, 10, 3.4, 'K'), ellipse(c, 39.5, y, 8.6, 2.2, 'v'), ellipse(c, 39.5, y, 6, 1, 'w')
    return c


def herbs():
    """bunches of herbs that hang from a beam, 4 x 2, on the wall"""
    c = sheet(4, 2, 'cloth').rect(0, 1, 63, 5, 'K').rect(0, 2, 63, 4, 'S').h_line(0, 63, 2, 's')
    for k, x in enumerate((7, 20, 33, 45, 57)):
        ink, low = ('gG', 'bB', 'gG', 'rR', 'gG')[k], (24, 20, 27, 22, 25)[k]
        c.v_line(x, 5, 9, 'K')
        ellipse(c, x, 9 + (low - 9) * .6, 6, (low - 7) * .5, 'K'), ellipse(c, x, 9 + (low - 9) * .6, 4.8, (low - 7) * .5 - 1.2, ink[1])
        for d in (-3, 0, 3):
            line(c, x, 11, x + d, low - 1, .6, ink[0])
        c.rect(x - 2, 9, x + 2, 11, 'K').h_line(x - 1, x + 1, 10, 's')
    return c


def bell_ropes():
    """four ropes that come through the ceiling, a label on each, 4 x 2, on the wall"""
    c = sheet(4, 2, 'cloth')
    for k, x in enumerate((8, 24, 40, 56)):
        for y in range(0, 24 + k % 2 * 3):
            c.rect(x - 1, y, x + 2, y, 'K').rect(x, y, x + 1, y, 's' if y % 4 < 2 else 'S')
        y = 24 + k % 2 * 3
        ellipse(c, x + .5, y, 3.6, 3, 'K'), ellipse(c, x + .5, y, 2.4, 1.8, 'r')
        c.rect(x - 5, 9, x + 6, 15, 'K').rect(x - 4, 10, x + 5, 14, '*').h_line(x - 2, x + 3, 12, 'V')
    return c


def straw_man():
    """a straw man for practice with darts in him, 2 x 3"""
    c = sheet(2, 3, 'cloth').rect(14, 2, 17, 46, 'K').rect(15, 3, 16, 45, 'S').rect(1, 15, 30, 21, 'K').rect(2, 16, 29, 19, 's').h_line(2, 29, 20, 'S')
    ball(c, 15.5, 8, 6.4, 'sS', 's') if False else (ellipse(c, 15.5, 8, 6.4, 6.4, 'K'), ellipse(c, 15.5, 8, 5.2, 5.2, 's'), ellipse(c, 17, 9.4, 3, 3, 'S'))
    c.rect(8, 15, 23, 36, 'K').rect(9, 16, 22, 35, 's').rect(19, 16, 22, 35, 'S').rect(8, 25, 23, 27, 'K').h_line(9, 22, 26, 'r')
    for x, y in ((11, 19), (18, 22), (14, 31), (20, 30), (13, 7)):
        c.h_line(x - 3, x, y, 'K').dot(x - 4, y, 'r').dot(x - 4, y - 1, 'r')
    return c.rect(9, 43, 22, 47, 'K').rect(10, 44, 21, 46, 'V')


def sky_window():
    """a wide window with nothing but cloud in it, 3 x 2, on the wall"""
    c = sheet(3, 2, 'cloth').rect(1, 2, 46, 29, 'K').rect(2, 3, 45, 28, 'S').rect(4, 5, 43, 25, 'K').rect(5, 6, 42, 24, 'b')
    for x, y, r in ((9, 23, 6), (17, 21, 7), (26, 23, 6), (35, 20, 7), (41, 23, 5)):
        ellipse(c, x, y, r, r * .7, 'v')
    for x, y, r in ((8, 24, 5), (16, 23, 6), (27, 24, 5), (35, 22, 6)):
        ellipse(c, x, y, r, r * .6, '*')
    for x in range(48):
        for y in (25, 26, 27, 28):
            if 2 <= x <= 45:
                c.dot(x, y, 'K' if y == 25 else 's' if y == 26 else 'S')
    return c.rect(0, 29, 47, 31, 'K').h_line(1, 46, 30, 's').rect(23, 5, 24, 25, 'K')


def kites():
    """three kites under the ceiling, 5 x 2, on the wall"""
    c = sheet(5, 2, 'cloth')
    for x, a, b, w in ((13, 'r', '*', 12), (40, 'b', 's', 14), (67, 'g', '*', 12)):
        polygon(c, [(x, 0), (x + w, 11), (x, 25), (x - w, 11)], 'K'), polygon(c, [(x, 2), (x + w - 3, 11), (x, 22), (x - w + 3, 11)], a), polygon(c, [(x, 2), (x + w - 3, 11), (x, 11)], b), polygon(c, [(x, 22), (x - w + 3, 11), (x, 11)], b)
        for k in range(3):
            c.rect(x - 1 + k % 2 * 2, 25 + k * 2, x + 1 + k % 2 * 2, 26 + k * 2, a)
    return c


def millstone():
    """a millstone on its bed with an axle from above, 4 x 4"""
    c = sheet(4, 4, 'cloth')
    ellipse(c, 31.5, 48, 30, 14, 'K'), ellipse(c, 31.5, 47, 28.6, 12.6, 'V'), ellipse(c, 31.5, 42, 27, 11.4, 'K'), ellipse(c, 31.5, 41, 25.6, 10.2, 'v'), ellipse(c, 30, 39.4, 21, 7.4, 'w')
    for k in range(10):
        a = k * math.pi / 5
        line(c, 31.5 + math.cos(a) * 9, 40 + math.sin(a) * 3.6, 31.5 + math.cos(a) * 23, 40 + math.sin(a) * 9, .6, 'V')
    c.rect(27, 0, 36, 41, 'K').rect(28, 0, 35, 40, 'S').rect(28, 0, 30, 40, 's')
    for y in (8, 30):
        c.rect(26, y, 37, y + 3, 'K').h_line(27, 36, y + 1, 'V')
    for x in range(8, 58, 5):
        c.h_line(x, x + 2, 57 + x % 3, '*')
    return c


def axle():
    """the axle of the sails with its brake wheel, 6 x 3"""
    c = sheet(6, 3, 'cloth').rect(0, 18, 95, 31, 'K').rect(0, 19, 95, 30, 'S').rect(0, 19, 95, 22, 's')
    for x in (6, 20, 72, 86):
        c.rect(x, 17, x + 4, 32, 'K').rect(x + 1, 18, x + 3, 31, 'V')
    ellipse(c, 47.5, 24, 15, 23.4, 'K'), ellipse(c, 47.5, 24, 13.6, 22, 'S'), ellipse(c, 45.5, 24, 10.6, 18, 's'), ellipse(c, 46.5, 24, 8.6, 15, 'K'), ellipse(c, 46.5, 24, 5, 7, 'V'), ellipse(c, 45.5, 23, 2.6, 4, 'v')
    for k in range(14):
        a = k * math.pi / 7
        c.rect(round(47.5 + math.cos(a) * 14.5) - 1, max(0, round(24 + math.sin(a) * 22) - 1), round(47.5 + math.cos(a) * 14.5) + 1, min(47, round(24 + math.sin(a) * 22) + 1), 'K')
    for x in (10, 78):
        c.rect(x, 31, x + 8, 47, 'K').rect(x + 1, 32, x + 7, 46, 'S')
    return c


def cups():
    """a long table with five cups, each of them steams, 5 x 2"""
    c = sheet(5, 2, 'cloth').rect(0, 13, 79, 28, 'K').rect(1, 14, 78, 23, 's').rect(1, 25, 78, 27, 'S')
    for x in (3, 73):
        c.rect(x, 27, x + 4, 31, 'K')
    for x in (10, 25, 40, 55, 70):
        c.rect(x - 4, 13, x + 4, 20, 'K').rect(x - 3, 15, x + 3, 19, 'b').h_line(x - 3, x + 3, 14, 'S').v_line(x - 3, 15, 19, '*')
        for y in range(1, 11):
            c.dot(x + round(math.sin(y * .9 + x) * 1.6), y, 'w' if y % 3 else '*')
    return c


def open_roof():
    """a hole in the roof with the sky in it, and the light that falls from it, 4 x 3; one walks in the light"""
    c = sheet(4, 3, 'cloth').rect(2, 0, 61, 24, 'K').rect(4, 1, 59, 22, 'b')
    for x, y, r in ((14, 18, 8), (28, 20, 7), (46, 16, 9)):
        ellipse(c, x, y, r, r * .6, '*'), ellipse(c, x, y + 2, r * .8, r * .4, 'v')
    for x in range(2, 62):
        for y in range(20, 25):
            if y > 20 + (x * 5 % 7) // 2:
                c.dot(x, y, 'K')
    return c


rooms.PROPS.update({
    'wall of small drawers': (drawers, 2, 0), 'still of glass': (still, 0, 1), 'herbs on a beam': (herbs, 2, 0), 'ropes of bells': (bell_ropes, 2, 0), 'straw man': (straw_man, 0, 1),
    'window on the clouds': (sky_window, 2, 0), 'kites under the ceiling': (kites, 2, 0), 'millstone': (millstone, 0, 2), 'axle of the sails': (axle, 0, 1), 'table with five cups': (cups, 0, 0), 'hole in the roof': (open_roof, 2, 0),
})
VENOM = ['wall of small drawers', 'still of glass', 'herbs on a beam', 'ropes of bells', 'straw man']
WIND = ['window on the clouds', 'kites under the ceiling', 'millstone', 'axle of the sails', 'table with five cups', 'hole in the roof']
