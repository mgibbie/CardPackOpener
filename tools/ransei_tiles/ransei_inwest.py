"""What stands in the rooms of VIOLIGHT, CHRYSALIA and PUGILIS: game machines and switches, candles, looms and vats, belts, a drum; and the coils of the power plant"""
import math

import ransei_inside as rooms
from hisui_inside import ball, ellipse, line, polygon, sheet

R = rooms.R


def vat(a='r', b='R', light='*'):
    """a round tub of dye, wax or brew, 2 x 2"""
    c = sheet(2, 2, 'cloth')
    c.rect(2, 12, 29, 27, 'K').rect(3, 12, 28, 26, 'S').v_line(8, 14, 26, 'O').v_line(15, 14, 27, 'O').v_line(22, 14, 26, 'O').rect(3, 20, 28, 21, 'V')
    ellipse(c, 15.5, 27, 13, 3, 'S'), ellipse(c, 15.5, 12, 14, 6, 'K'), ellipse(c, 15.5, 12, 13, 5, 's'), ellipse(c, 15.5, 12.4, 11, 4, b), ellipse(c, 15, 12, 9, 2.8, a)
    return c.h_line(9, 13, 11, light).h_line(18, 20, 13, light)


def neon():
    """a blue sign that says good morning with a sun, 3 x 2, on the wall"""
    c = sheet(3, 2, 'glass')
    c.box(1, 5, 46, 26, 'K', 'B').box(3, 7, 44, 24, 'A', 'K')
    ellipse(c, 12, 20, 6, 6, 'y'), ellipse(c, 12, 20, 4, 4, 'K')
    for a in range(0, 181, 45):
        line(c, 12 + 8 * math.cos(math.radians(a)), 20 - 8 * math.sin(math.radians(a)), 12 + 10 * math.cos(math.radians(a)), 20 - 10 * math.sin(math.radians(a)), .6, 'y')
    c.rect(4, 21, 43, 23, 'K')
    for k, y in enumerate((11, 15, 19)):
        c.h_line(25, 41 - k * 4, y, 'ApA'[k])
    return c


def machine(ink='p'):
    """a game machine, 1 x 2"""
    c = sheet(1, 2, 'glass')
    c.box(1, 2, 14, 30, 'K', 'b').rect(2, 3, 13, 5, ink).box(3, 8, 12, 17, 'K', 'D').rect(2, 20, 13, 22, 'a').rect(2, 24, 13, 29, 'B')
    c.dot(5, 11, 'y').dot(8, 13, 'r').dot(10, 10, 'g').dot(6, 15, '*').h_line(4, 7, 9, 'G').rect(4, 20, 4, 21, 'r').dot(9, 21, 'y').dot(11, 21, 'g')
    return c


def switches():
    """seven switches on one board, 3 x 2, on the wall"""
    c = sheet(3, 2, 'glow')
    c.box(1, 6, 46, 27, 'K', 'a').h_line(2, 45, 7, 'A')
    for k in range(7):
        x = 4 + k * 6
        c.box(x, 15, x + 3, 24, 'K', 'B').rect(x + 1, 16 + (k % 2) * 4, x + 2, 19 + (k % 2) * 4, 'c').rect(x + 1, 10, x + 2, 11, '2')
    return c


def sun():
    """a sun painted on the wall, 2 x 2"""
    c = sheet(2, 2, 'glass')
    c.box(1, 4, 30, 28, 'K', 'A')
    ellipse(c, 15.5, 16, 7, 7, 'Y'), ellipse(c, 15.5, 16, 6, 6, 'y')
    for k in range(10):
        a = k * math.pi / 5
        line(c, 15.5 + 8.4 * math.cos(a), 16 + 8.4 * math.sin(a), 15.5 + 11 * math.cos(a), 16 + 11 * math.sin(a), .7, 'y')
    return c.rect(2, 25, 29, 27, 'g').dot(13, 15, 'K').dot(18, 15, 'K').h_line(14, 17, 18, 'r')


def wheel():
    """the great wheel of the cable, 5 x 2, its lower half hangs out of the ceiling"""
    c = sheet(5, 2, 'glow')
    for r, k in ((31, 'K'), (29.6, 'b'), (26, 'K'), (25, 'k')):
        ellipse(c, 39.5, 0, 38 * r / 31, 28 * r / 31, k)
    for a in (20, 55, 90, 125, 160):
        line(c, 39.5, 0, 39.5 + 31 * math.cos(math.radians(a)), 23 * math.sin(math.radians(a)), 2, 'A')
    return ellipse(c, 39.5, 0, 9, 7, 'K') and ellipse(c, 39.5, 0, 7.6, 5.6, 'c') or c


def candles():
    """candles of every colour hung up by their wicks, 3 x 2, on the wall"""
    c = sheet(3, 2, 'cloth')
    c.rect(0, 5, 47, 7, 'K').h_line(0, 47, 6, 'S')
    for k in range(8):
        x, h = 2 + k * 6, (12, 15, 10, 14)[k % 4]
        c.v_line(x + 1, 8, 10, 'K').box(x - 1, 11, x + 3, 11 + h, 'K', 'rsgbowrb'[k]).v_line(x, 12, 10 + h, '*' if k % 2 else 'w')
    return c


def butterflies():
    """butterflies cut out of paper, 2 x 2, on the wall"""
    c = sheet(2, 2, 'cloth')
    for x, y, a, b in ((8, 10, 'b', '*'), (22, 16, 'r', 's'), (9, 23, 'o', 's')):
        for d in (-1, 1):
            ellipse(c, x + d * 3.4, y - 1.6, 3.4, 3.2, 'K'), ellipse(c, x + d * 3.4, y - 1.6, 2.4, 2.2, a), ellipse(c, x + d * 2.6, y + 2.6, 2.2, 2, a), c.dot(round(x + d * 3.4), y - 2, b)
        c.v_line(x, y - 3, y + 4, 'K')
    return c


def loom():
    """a loom with violet cloth on it, 3 x 3, its head against the wall"""
    c = sheet(3, 3, 'wood')
    for x in (2, 41):
        c.rect(x, 3, x + 4, 45, 'K').rect(x + 1, 4, x + 3, 44, 'T').v_line(x + 1, 4, 44, 'H')
    for y in (5, 24, 36):
        c.rect(2, y, 45, y + 4, 'K').rect(3, y + 1, 44, y + 3, 't').h_line(3, 44, y + 1, 'H')
    for x in range(8, 40, 2):
        c.v_line(x, 10, 23, 'v').v_line(x + 1, 10, 23, 'V')
    c.rect(8, 29, 39, 35, 'c')
    for x in range(9, 39, 5):
        c.rect(x, 31, x + 1, 32, 'w')
    return c.rect(8, 41, 39, 45, 'C').h_line(8, 39, 41, 'c').h_line(8, 39, 45, 'K')


def basket():
    c = sheet(1, 1, 'wood')
    ellipse(c, 7.5, 9.5, 7, 5.5, 'K'), ellipse(c, 7.5, 10, 6, 4.6, 'H'), ellipse(c, 7.5, 7.4, 5.4, 3.4, 'K')
    for x, k in ((4, 'w'), (8, '*'), (11, 'v')):
        ellipse(c, x, 6.4, 2, 2, k)
    return c.h_line(2, 12, 12, 'T')


def silk(a='r', b='R'):
    """long cloths hung over a pole, 3 x 2, on the wall"""
    c = sheet(3, 2, 'cloth')
    c.rect(0, 4, 47, 6, 'K').h_line(0, 47, 5, 'S')
    for k, (q, d) in enumerate(((a, b), ('w', 'v'), ('b', 'B'))):
        x = 2 + k * 15
        c.box(x, 7, x + 12, 28 - k % 2 * 3, 'K', q)
        for u in (4, 9):
            c.v_line(x + u, 8, 27 - k % 2 * 3, d)
    return c


def belts():
    """belts on their hooks, 3 x 2, on the wall"""
    c = sheet(3, 2, 'wood')
    c.rect(1, 6, 46, 10, 'K').rect(2, 7, 45, 9, 't').h_line(2, 45, 7, 'H')
    for k in range(7):
        x = 4 + k * 6
        i = 'KwryCKr'[k]
        c.v_line(x, 11, 24, 'K').v_line(x + 1, 11, 22 + k % 3, i if i != 'K' else 'u').v_line(x + 2, 11, 20 + k % 2 * 4, i if i != 'K' else 'u').v_line(x + 3, 11, 22, 'K').dot(x + 1, 8, 'y')
    return c


def drum():
    """a drum one could sleep in, on its stand, 3 x 3"""
    c = sheet(3, 3, 'wood')
    for x0, x1 in ((8, 2), (39, 45)):
        line(c, x0, 30, x1, 46, 2.6, 'K'), line(c, x0, 30, x1, 45, 1.4, 'T')
    ellipse(c, 23.5, 21, 21, 20, 'K'), ellipse(c, 23.5, 21, 20, 19, 'r'), ellipse(c, 23.5, 21, 17, 16, 'K'), ellipse(c, 23.5, 21, 16, 15, 'w'), ellipse(c, 21.5, 18, 11, 9, '*')
    for k in range(16):
        a = k * math.pi / 8
        c.dot(round(23.5 + 18.5 * math.cos(a)), round(21 + 17.4 * math.sin(a)), 'y')
    ellipse(c, 23.5, 21, 7, 7, 'r'), ellipse(c, 23.5, 21, 4.6, 4.6, 'w'), ellipse(c, 23.5, 21, 2, 2, 'r')
    return c


def slips():
    """slips of paper with writing, 3 x 2, on the wall"""
    c = sheet(3, 2, 'wood')
    for k in range(8):
        x, y = 1 + k * 6, 5 + (k * 5) % 4
        c.box(x, y, x + 4, y + 17 + k % 3, 'K', 'w' if k % 3 else '*').v_line(x + 2, y + 3, y + 12 + k % 3, 'u').dot(x + 1, y + 6, 'u').dot(x + 3, y + 10, 'u').dot(x + 2, y + 15 + k % 3, 'r')
    return c


def ring_side():
    """a rope between two posts, 3 x 1: one of the sides of the square"""
    c = sheet(3, 1, 'cloth')
    for x in (0, 43):
        c.box(x, 1, x + 4, 15, 'K', 'r').h_line(x + 1, x + 3, 2, 's')
    for y, k in ((5, '*'), (10, 'r')):
        c.h_line(5, 42, y - 1, 'K').h_line(5, 42, y, k).h_line(5, 42, y + 1, 'K')
    return c


def kettle():
    """a tea kettle over coals, one cup, one flower, 2 x 2"""
    c = sheet(2, 2, 'glow')
    c.box(1, 14, 20, 30, 'K', 'c').rect(3, 24, 18, 28, 'k').rect(5, 25, 9, 27, '3').rect(12, 25, 15, 27, '2')
    ellipse(c, 10.5, 13, 7.6, 5.6, 'K'), ellipse(c, 10.5, 13, 6.4, 4.4, 'i'), ellipse(c, 8.6, 11.4, 2.4, 1.4, 'I')
    line(c, 17, 12, 20, 8, 1, 'K'), c.rect(8, 5, 13, 6, 'K')
    return c.box(23, 24, 30, 30, 'K', 'B').h_line(24, 29, 25, '3').v_line(27, 16, 23, 'C').rect(25, 14, 29, 17, '3').dot(27, 15, '1')


def log():
    """the log of a TIMBURR, 2 x 1"""
    c = sheet(2, 1, 'wood')
    c.box(1, 4, 30, 14, 'K', 'T').h_line(2, 25, 5, 'H').h_line(2, 25, 9, 't').h_line(6, 20, 12, 't')
    return ellipse(c, 26.5, 9, 4.4, 5, 'K') and ellipse(c, 26.5, 9, 3.4, 4, 'I') and ellipse(c, 26.5, 9, 1.6, 2, 'T') or c


def coil():
    """a coil twice as high as a man, 3 x 5"""
    c = sheet(3, 5, 'glow')
    c.box(3, 64, 44, 78, 'K', 'i').h_line(4, 43, 65, 'j').h_line(4, 43, 71, 'K')
    for y in range(24, 64):
        k = (y - 24) % 5
        c.h_line(10, 37, y, 'K').h_line(11, 36, y, 'K' if k == 4 else '2' if k == 0 else 'c' if k < 3 else 'C')
    return ball(c, 23.5, 14, 12, '*jIi' if False else 'BjIi', 'K') or c


def panel():
    """dials and needles on the wall, 3 x 2"""
    c = sheet(3, 2, 'glow')
    c.box(1, 4, 46, 27, 'K', 'i').h_line(2, 45, 5, 'I')
    for k, x in enumerate((9, 23, 37)):
        ellipse(c, x, 13, 6, 6, 'K'), ellipse(c, x, 13, 5, 5, 'B'), line(c, x, 15, x + (-3, 2, 0)[k], 10, .6, '4')
        for u in (-4, 0, 4):
            c.rect(x + u - 1, 22, x + u, 23, '312'[(k + u) % 3])
    return c


def lever():
    """a lever as tall as a child under a red lamp, 2 x 2"""
    c = sheet(2, 2, 'glow')
    c.box(2, 18, 29, 30, 'K', 'i').h_line(3, 28, 19, 'I').rect(8, 22, 23, 25, 'K')
    line(c, 15, 24, 22, 7, 2.4, 'K'), line(c, 15, 24, 22, 7, 1.2, 'b'), ellipse(c, 22.5, 6, 4.4, 4.4, 'K'), ellipse(c, 22.5, 6, 3.4, 3.4, '4')
    return c.dot(21, 5, '3').box(4, 10, 10, 18, 'K', '4').rect(5, 11, 7, 13, '3')


def tank():
    """a grey cabinet that hums, 2 x 3, two rows on the wall"""
    c = sheet(2, 3, 'glow')
    c.box(1, 5, 30, 46, 'K', 'i').rect(2, 6, 29, 8, 'I').v_line(15, 9, 45, 'K').v_line(16, 9, 45, 'I')
    for x in (4, 19):
        for y in range(13, 27, 4):
            c.h_line(x, x + 8, y, 'K')
        c.rect(x, 31, x + 1, 38, 'b')
    return polygon(c, ((24, 30), (20, 36), (23, 36), (21, 42), (27, 34), (24, 34)), '1') or c


def grating(near=None):
    """a floor of bars with lightning under it, 2 x 2; walked on"""
    c = sheet(2, 2, 'glow')
    c.rect(0, 0, 31, 31, 'k')
    for x in range(32):
        y = 9 + abs((x * 5) % 16 - 8) + x // 4
        c.dot(x, y, '1').dot(x, y + 1, '2')
    for k in range(0, 32, 4):
        c.v_line(k, 0, 31, 'I').v_line(k + 1, 0, 31, 'i')
    for y in (0, 15, 31):
        c.h_line(0, 31, y, 'I')
    return c


def pillar():
    """an iron pillar, 1 x 3"""
    c = sheet(1, 3, 'glow')
    c.box(3, 2, 12, 44, 'K', 'I').v_line(4, 3, 43, 'j').rect(9, 3, 11, 43, 'i')
    for y in (1, 22, 42):
        c.box(1, y, 14, y + 4, 'K', 'b')
    return c


def rail():
    """a yellow rail, 2 x 1"""
    c = sheet(2, 1, 'glow')
    for x in (1, 28):
        c.rect(x, 3, x + 2, 14, 'K').v_line(x + 1, 4, 13, '2')
    return c.rect(0, 3, 31, 6, 'K').h_line(0, 31, 4, '1').h_line(0, 31, 5, '2').h_line(0, 31, 10, 'K')


rooms.PROPS.update({
    'vat of red': (vat, 0, 0), 'vat of blue': (lambda: vat('b', 'B'), 0, 0), 'vat of wax': (lambda: vat('s', 'S'), 0, 0), 'vat of green': (lambda: vat('g', 'G'), 0, 0), 'neon sign': (neon, 2, 0), 'game machine': (machine, 0, 1),
    'another game machine': (lambda: machine('y'), 0, 1), 'seven switches': (switches, 2, 0), 'painted sun': (sun, 2, 0), 'great wheel': (wheel, 2, 0), 'candles on wicks': (candles, 2, 0), 'paper butterflies': (butterflies, 2, 0), 'loom': (loom, 1, 1),
    'basket of silk': (basket, 0, 0), 'silk on a pole': (silk, 2, 0), 'belts on hooks': (belts, 2, 0), 'great drum': (drum, 0, 1), 'slips of paper': (slips, 2, 0), 'side of a ring': (ring_side, 0, 0), 'kettle and cup': (kettle, 0, 0), 'log': (log, 0, 0),
    'coil (~)': (coil, 0, 3), 'dials': (panel, 2, 0), 'lever': (lever, 0, 1), 'humming cabinet': (tank, 2, 0), 'floor of bars': (grating, 0, 0), 'iron pillar': (pillar, 0, 2), 'yellow rail': (rail, 0, 0),
})
rooms.WALKED += ('floor of bars',)
WEST = ['neon sign', 'game machine', 'another game machine', 'seven switches', 'painted sun', 'great wheel', 'candles on wicks', 'vat of red', 'vat of blue', 'vat of wax', 'vat of green', 'paper butterflies', 'loom', 'basket of silk', 'silk on a pole', 'belts on hooks', 'great drum',
        'slips of paper', 'side of a ring', 'kettle and cup', 'log']
PLANT = ['coil (~)', 'dials', 'lever', 'humming cabinet', 'floor of bars', 'iron pillar', 'yellow rail']
