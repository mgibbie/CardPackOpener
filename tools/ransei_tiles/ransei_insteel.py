"""What stands in the rooms of VALORA and SPECTRA: a round steel door, gauges, a bath with a gauge, bunks of steel, a model of a ship, a ladle that pours, moulds, crates, a board with tallies;
candles on strings, a mirror with a cloth over it, a bell in the water, a table laid for too many"""
import math

import ransei_insky    # noqa: F401  its things may be asked for too
import ransei_inside as rooms
from hisui_inside import ellipse, flame, line, polygon, sheet


def vault():
    """a round door of steel in the wall, 4 x 2"""
    c = sheet(4, 2, 'cloth').rect(6, 0, 57, 31, 'K').rect(7, 1, 56, 30, 'V')
    ellipse(c, 31.5, 15.5, 16, 15.4, 'K'), ellipse(c, 31.5, 15.5, 14.6, 14, 'v'), ellipse(c, 31.5, 15.5, 11, 10.6, 'K'), ellipse(c, 31.5, 15.5, 9.8, 9.4, 'w')
    for k in range(8):
        a = k * math.pi / 4
        ellipse(c, 31.5 + math.cos(a) * 12.8, 15.5 + math.sin(a) * 12.3, 1, 1, 'K')
    for k in range(3):
        a = k * math.pi / 3 + .3
        line(c, 31.5 - math.cos(a) * 8, 15.5 - math.sin(a) * 8, 31.5 + math.cos(a) * 8, 15.5 + math.sin(a) * 8, .9, 'K')
    ellipse(c, 31.5, 15.5, 2.6, 2.6, 'K'), ellipse(c, 31.5, 15.5, 1.4, 1.4, 'r')
    for y in (7, 21):
        c.rect(9, y, 15, y + 4, 'K').rect(10, y + 1, 14, y + 3, 'w')
    return c


def gauges():
    """three round gauges and a pipe, 3 x 2, on the wall"""
    c = sheet(3, 2, 'cloth').rect(0, 23, 47, 28, 'K').rect(0, 24, 47, 27, 'V').h_line(0, 47, 24, 'v')
    for x, a in ((8, -.6), (24, 1.1), (39, 2.5)):
        c.rect(x - 1, 17, x + 1, 24, 'K')
        ellipse(c, x, 10, 7.4, 7.4, 'K'), ellipse(c, x, 10, 6.2, 6.2, '*'), line(c, x, 10, x + math.cos(a) * 4, 10 - math.sin(a) * 4, .5, 'r')
        for k in range(5):
            t = k * math.pi / 4
            c.dot(round(x + math.cos(t) * 5), round(10 - math.sin(t) * 5), 'K')
    return c


def steel_bath(ink='bB'):
    """a round bath of steel with steam on it, 3 x 3"""
    c = sheet(3, 3, 'cloth')
    c.rect(1, 20, 46, 36, 'K'), ellipse(c, 23.5, 36, 22.6, 10.6, 'K'), c.rect(2, 20, 45, 36, 'v'), ellipse(c, 23.5, 36, 21.4, 9.4, 'v')
    c.rect(33, 20, 45, 38, 'V')
    ellipse(c, 23.5, 20, 22.6, 11, 'K'), ellipse(c, 23.5, 20, 21.4, 9.8, 'w'), ellipse(c, 23.5, 21, 18.4, 7.6, 'K'), ellipse(c, 23.5, 21.6, 17.2, 6.4, ink[0]), ellipse(c, 25, 23, 12, 3.6, ink[1])
    for x, y in ((14, 17), (27, 15), (35, 20)):
        for k in range(9):
            c.dot(x + round(math.sin(k * .9) * 1.6), y - k, '*' if k % 3 else 'w')
    for x in range(5, 44, 7):
        c.dot(x, 31, 'K')
    return c


def bunk():
    """two beds of steel one over the other, 2 x 3"""
    c = sheet(2, 3, 'cloth')
    for x in (1, 27):
        c.rect(x, 2, x + 3, 46, 'K').rect(x + 1, 3, x + 2, 45, 'v')
    for y in (8, 28):
        c.rect(3, y, 28, y + 13, 'K').rect(4, y + 1, 27, y + 9, 'b').rect(4, y + 1, 11, y + 9, '*').h_line(12, 27, y + 6, 'B').rect(4, y + 10, 27, y + 12, 'V')
    return c


def ship_model():
    """a model of a ship on a table, 4 x 2"""
    c = sheet(4, 2, 'cloth').rect(1, 18, 62, 31, 'K').rect(2, 19, 61, 25, 'v').rect(2, 27, 61, 30, 'V')
    polygon(c, [(8, 11), (54, 11), (47, 20), (16, 20)], 'K'), polygon(c, [(11, 12), (52, 12), (46, 19), (17, 19)], 'w'), c.h_line(17, 46, 17, 'r').h_line(17, 46, 18, 'r')
    c.rect(24, 4, 38, 12, 'K').rect(25, 5, 37, 11, '*').rect(27, 7, 35, 8, 'b').rect(30, 0, 32, 4, 'K')
    return c


def drawing():
    """a drawing of a door with seven dots on it, 3 x 2, on the wall"""
    c = sheet(3, 2, 'cloth').rect(2, 2, 45, 28, 'K').rect(3, 3, 44, 27, 'B')
    for x in range(8, 44, 8):
        c.v_line(x, 3, 27, 'b')
    for y in range(8, 27, 6):
        c.h_line(3, 44, y, 'b')
    c.rect(14, 5, 33, 26, '*').rect(15, 6, 32, 25, 'B').v_line(24, 6, 25, 'w')
    for x, y in ((24, 9), (19, 12), (29, 12), (18, 17), (30, 17), (21, 22), (27, 22)):
        c.rect(x - 1, y - 1, x, y, 's')
    return c


def ladle():
    """a ladle that pours white metal into a trough, 4 x 3"""
    c = sheet(4, 3, 'glow')
    c.v_line(18, 0, 10, 'K').v_line(19, 0, 10, 'a').rect(2, 2, 61, 5, 'K').rect(3, 3, 60, 4, 'A')
    polygon(c, [(5, 10), (34, 10), (30, 29), (10, 29)], 'K'), polygon(c, [(7, 12), (32, 12), (29, 27), (11, 27)], 'I'), polygon(c, [(22, 12), (32, 12), (29, 27), (22, 27)], 'i')
    c.rect(8, 11, 31, 13, '2').rect(10, 11, 29, 12, '1')
    for y in range(12, 38):
        x = 33 + round(min(8, (y - 12) * .8))
        c.rect(x - 1, y, x + 3, y, '3').rect(x, y, x + 2, y, '1')
    c.rect(24, 33, 62, 46, 'K').rect(25, 34, 61, 45, 'a').rect(25, 34, 61, 37, 'A').rect(28, 36, 58, 40, 'K').rect(29, 37, 57, 39, '2').rect(33, 37, 52, 38, '1')
    return c


def moulds():
    """a bench with moulds, one of them still glows, 3 x 2"""
    c = sheet(3, 2, 'glow').rect(0, 10, 47, 31, 'K').rect(1, 11, 46, 23, 'c').rect(1, 25, 46, 30, 'C')
    for k, x in enumerate((4, 18, 32)):
        c.rect(x, 13, x + 11, 21, 'K').rect(x + 1, 14, x + 10, 20, '2' if k == 1 else 'i')
        if k == 1:
            c.rect(x + 3, 15, x + 8, 18, '1')
    return c


def crates(holes=False):
    """three crates, 3 x 3; with air holes in the front one"""
    c = sheet(3, 3, 'cloth')
    for x, y, w, h in ((8, 1, 24, 20), (0, 18, 25, 28), (25, 20, 22, 26)):
        c.rect(x, y, x + w - 1, y + h, 'K').rect(x + 1, y + 1, x + w - 2, y + h - 1, 's').rect(x + 1, y + h - 5, x + w - 2, y + h - 1, 'S').rect(x + 3, y + 7, x + w - 4, y + h - 6, 'S')
        line(c, x + 3, y + h - 6, x + w - 4, y + 7, .8, 's'), c.h_line(x + 1, x + w - 2, y + 6, 'K')
    if holes:
        for x in (30, 36, 42):
            for y in (31, 36):
                ellipse(c, x, y, 1.6, 1.6, 'K')
    return c


def tally():
    """a board with tallies, 3 x 2, on the wall"""
    c = sheet(3, 2, 'cloth').rect(1, 2, 46, 28, 'K').rect(2, 3, 45, 27, 'S').rect(4, 5, 43, 25, 'G')
    for y in (8, 14, 20):
        for x in range(7, 40, 9):
            for k in range(4):
                c.v_line(x + k * 2 - 1, y, y + 3, '*')
            if (x + y) % 3:
                line(c, x - 2, y + 3, x + 6, y, .4, '*')
    return c


def candle_strings():
    """candles by the dozen that hang on strings from a beam, 4 x 2, on the wall"""
    c = sheet(4, 2, 'cloth').rect(0, 1, 63, 5, 'K').rect(0, 2, 63, 4, 'S').h_line(0, 63, 2, 's')
    for k, x in enumerate(range(4, 62, 6)):
        y = 9 + k % 3 * 2
        c.v_line(x, 5, y, 'K').rect(x - 2, y, x + 2, y + 15, 'K').rect(x - 1, y + 1, x + 1, y + 14, ('w', 's', 'r')[k % 3]).v_line(x - 1, y + 1, y + 14, '*')
    return c


def lit_candles():
    """five candles on a low chest, lit, 3 x 2"""
    c = sheet(3, 2, 'glow').rect(1, 17, 46, 31, 'K').rect(2, 18, 45, 22, 'c').rect(2, 24, 45, 30, 'C')
    for x, h in ((6, 6), (14, 9), (23, 12), (32, 8), (41, 5)):
        c.rect(x - 2, 18 - h, x + 2, 19, 'K').rect(x - 1, 19 - h, x + 1, 18, 'B').v_line(x + 1, 19 - h, 18, 'b')
        c.rect(x - 1, 14 - h, x + 1, 17 - h, '2').rect(x, 13 - h, x, 16 - h, '1')
    return c


def veiled_mirror():
    """a tall mirror with a cloth over half of it, 2 x 3"""
    c = sheet(2, 3, 'cloth').rect(4, 1, 27, 46, 'K').rect(5, 2, 26, 43, 'S').rect(7, 4, 24, 41, 'K').rect(8, 5, 23, 40, 'v')
    line(c, 10, 36, 21, 24, .8, '*'), line(c, 10, 30, 16, 23, .6, 'w')
    polygon(c, [(3, 0), (28, 0), (29, 25), (22, 21), (16, 27), (9, 20), (2, 24)], 'K'), polygon(c, [(4, 1), (27, 1), (28, 23), (22, 19), (16, 25), (9, 18), (3, 22)], 'V')
    for x in (9, 16, 22):
        c.v_line(x, 3, 18, 'K')
    return c


def bell_in_water():
    """a great bell that hangs to its lip in the water, 5 x 4"""
    c = sheet(5, 4, 'cloth')
    c.rect(2, 20, 77, 62, 'K').rect(3, 21, 76, 61, 'S'), ellipse(c, 39.5, 42, 35, 18.6, 'K'), ellipse(c, 39.5, 42, 33.6, 17.2, 'B'), ellipse(c, 39.5, 41, 30, 13, 'b')
    c.rect(37, 0, 42, 8, 'K').rect(38, 0, 41, 7, 's')
    ellipse(c, 39.5, 15, 13, 10, 'K'), polygon(c, [(27, 14), (52, 14), (58, 42), (21, 42)], 'K'), ellipse(c, 39.5, 15, 11.6, 8.6, 'o'), polygon(c, [(28.5, 14), (50.5, 14), (56, 41), (23, 41)], 'o'), polygon(c, [(43, 9), (50.5, 14), (56, 41), (45, 41)], 'O')
    line(c, 32, 14, 28, 38, 1, 's'), c.rect(24, 31, 55, 33, 'K')
    for x in range(14, 66, 7):
        c.h_line(x, x + 4, 43 + x % 3, '*')
    return c


def long_laid():
    """a low table laid for seven, 6 x 2"""
    c = sheet(6, 2, 'cloth').rect(0, 8, 95, 26, 'K').rect(1, 9, 94, 20, 'R').rect(1, 9, 94, 10, 'r').rect(1, 22, 94, 25, 'K')
    for k in range(7):
        x = 8 + k * 13
        ellipse(c, x, 14, 4.4, 3, 'K'), ellipse(c, x, 14, 3.4, 2, '*'), c.rect(x + 5, 12, x + 6, 16, 's')
    return c


def canopy():
    """a canopy of pink lamps, 5 x 2, on the wall"""
    c = sheet(5, 2, 'cloth').rect(0, 0, 79, 14, 'K')
    for x in range(1, 79):
        for y in range(0, 13 - (1 if x % 10 in (0, 9) else 0)):
            c.dot(x, y, 'r' if x // 10 % 2 else 'w')
        c.dot(x, 11, 'R' if x // 10 % 2 else 'v')
    for x in range(5, 80, 10):
        ellipse(c, x, 20 + x // 10 % 2 * 3, 4, 4.6, 'K'), ellipse(c, x, 20 + x // 10 % 2 * 3, 2.8, 3.4, 'r'), ellipse(c, x - 1, 19 + x // 10 % 2 * 3, 1.2, 1.4, '*')
        c.v_line(x, 14, 15, 'K')
    return c


rooms.PROPS.update({
    'round steel door': (vault, 2, 0), 'gauges': (gauges, 2, 0), 'steel bath': (steel_bath, 0, 1), 'red steel bath': (lambda: steel_bath('rR'), 0, 1), 'steel bunks': (bunk, 0, 1), 'model of a ship': (ship_model, 0, 0), 'drawing of a door': (drawing, 2, 0), 'ladle that pours': (ladle, 0, 1),
    'moulds': (moulds, 0, 0), 'crates': (crates, 0, 1), 'crates with air holes': (lambda: crates(True), 0, 1), 'board with tallies': (tally, 2, 0), 'candles on strings': (candle_strings, 2, 0), 'lit candles': (lit_candles, 0, 0), 'veiled mirror': (veiled_mirror, 0, 1),
    'bell in the water': (bell_in_water, 0, 1), 'table laid for seven': (long_laid, 0, 0), 'canopy of lamps': (canopy, 2, 0),
})
STEEL = ['round steel door', 'gauges', 'steel bath', 'red steel bath', 'steel bunks', 'model of a ship', 'drawing of a door', 'ladle that pours', 'moulds', 'crates', 'crates with air holes', 'board with tallies']
SPIRIT = ['candles on strings', 'lit candles', 'veiled mirror', 'bell in the water', 'table laid for seven']
