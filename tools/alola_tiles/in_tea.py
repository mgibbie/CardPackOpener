"""AlolaTeaRooms: two rooms of the garden of Malie: the tea house, whose paper wall is slid open on the pond, and the foot of the tower,
where a stair winds round a red pillar."""
import math

import inside as i
import town_rooms as t
from pieces import same
from canvas import Canvas
from in_eastern import LOOKS, hall_floor, hall_low, hall_top, lantern
from in_rooms_sea import scroll
from inside import AGAINST, FIT, FREE, SEA, WALL, WAY, block, ellipse


def open_wall():
    """the paper wall slid open on a pond with a red bridge and lily leaves, six wide and two high; SEA"""
    c, e = Canvas(96, 32, SEA), 95
    c.box(0, 3, e, 31, 'K', 'l').rect(2, 5, e - 2, 29, 'c')
    c.rect(2, 5, e - 2, 9, '*')
    for x, y, r in ((8, 13, 9), (24, 11, 7), (86, 12, 10), (70, 14, 7), (46, 13, 6)):
        c.fill(lambda u, v: ellipse(x, y, r, r * .8)(u, v) and 5 <= v <= 16 and 2 <= u <= e - 2, 'T')
        c.fill(lambda u, v: ellipse(x - 2, y - 2, r * .6, r * .4)(u, v) and 5 <= v <= 16 and 2 <= u <= e - 2, 't')
    c.rect(2, 17, e - 2, 29, 'b').h_line(2, e - 2, 16, 'U').h_line(2, e - 2, 17, 'U')
    for x, y in ((20, 27), (50, 28), (57, 22), (78, 25)):
        c.fill(lambda u, v: ellipse(x, y, 5, 1.8)(u, v) and v < 30, 'T').h_line(x - 3, x, y - 1, 't').dot(x + 2, y - 1, '*')
    for x, y in ((8, 21), (36, 27), (66, 20), (88, 22), (70, 28)):
        c.h_line(x, x + 4, y, 'c')
    for k in range(37):                        # the bridge
        y = round(21 - 6 * math.sin(k / 36 * math.pi))
        c.rect(22 + k, y - 5, 22 + k, y - 5, 'K').rect(22 + k, y - 4, 22 + k, y - 4, 'Y').rect(22 + k, y, 22 + k, y, 'l').rect(22 + k, y + 1, 22 + k, y + 1, 'm').rect(22 + k, y + 2, 22 + k, y + 2, 'K')
        if k % 9 == 0:
            c.v_line(22 + k, y - 6, y - 1, 'K')
    # the two sheets of paper pushed aside
    for x in (2, 78):
        c.box(x, 5, x + 15, 29, 'K', '*')
        for y in (11, 17, 23):
            c.h_line(x + 1, x + 14, y, 'l')
        c.v_line(x + 5, 6, 28, 'l').v_line(x + 10, 6, 28, 'l').rect(x + 1, 25, x + 14, 28, 'm')
    return c


def tea_table():
    """a low black table with a pot of tea, cups and a plate of sweets, three wide and two high; FIT"""
    c = Canvas(48, 32, FIT)
    block(c, 1, 9, 46, 27, 20, 'u', 'D', 'K', edge='R')
    c.h_line(3, 44, 11, 'R').fill(ellipse(16, 11, 6.5, 5.5), 'K').fill(ellipse(16, 11, 5.4, 4.4), 'G').fill(ellipse(14.6, 9.6, 2.4, 1.6), 'g').rect(22, 8, 24, 10, 'K').rect(13, 3, 19, 4, 'K').rect(12, 4, 12, 6, 'K').rect(20, 4, 20, 6, 'K').box(15, 5, 17, 7, 'K', 'y')
    for x, y in ((5, 15), (27, 14)):
        c.box(x, y, x + 5, y + 5, 'K', 'w').h_line(x + 1, x + 4, y + 1, 'Y')
    c.fill(ellipse(39, 16, 6, 3.4), 'K').fill(ellipse(39, 15.6, 5, 2.4), '*')
    for x, a in ((36, 'r'), (39, 'Y'), (42, 'r')):
        c.rect(x - 1, 12, x + 1, 14, a).dot(x - 1, 12, 'w')
    return c


def hearth():
    """a hearth let into the floor with a kettle over it, three wide and two high, seen from above; FIT"""
    c = Canvas(48, 32, FIT)
    c.box(4, 6, 43, 31, 'K', 'l').h_line(5, 42, 7, 'w').box(8, 10, 39, 28, 'K', 'v').rect(9, 11, 38, 13, 'g')
    for x, y in ((17, 21), (22, 24), (27, 21), (24, 19)):
        c.rect(x, y, x + 3, y + 1, 'R').dot(x + 1, y, 'y')
    c.fill(ellipse(24, 15, 8, 7), 'K').fill(ellipse(24, 15, 7, 6), 'G').fill(ellipse(22, 12.6, 3, 2), 'g').box(21, 5, 27, 8, 'K', 'G').v_line(24, 0, 4, 'K').h_line(32, 35, 12, 'K').h_line(31, 34, 13, 'K')
    return c


def bonsai():
    """a small old tree in a dish on a stand, two wide and three high; SEA"""
    c = Canvas(32, 48, SEA)
    c.box(5, 34, 26, 38, 'K', 'm').box(8, 38, 10, 46, 'K', 'd').box(21, 38, 23, 46, 'K', 'd').box(4, 27, 27, 33, 'K', 'U').h_line(5, 26, 28, 'T')
    for k, x in enumerate((15, 15, 16, 17, 17, 16, 14, 13, 13, 14)):
        c.rect(x - 1, 26 - k, x + 3, 26 - k, 'K').rect(x, 26 - k, x + 2, 26 - k, 'm').dot(x, 26 - k, 'l')
    for x, y, r in ((9, 17, 6.5), (23, 15, 6.5), (15, 8, 7.5)):
        c.fill(ellipse(x, y, r + 1, r * .62 + 1), 'K').fill(ellipse(x, y, r, r * .62), 'T').fill(ellipse(x - 1.4, y - 1.2, r * .62, r * .32), 't').h_line(round(x - 2), round(x + 3), round(y + r * .62 - 1), 'U')
    return c


def pillar_stair():
    """the stair that winds round the red pillar to a door high in the wall, five wide and seven high. The player goes in at the foot of it; FIT"""
    c, m = Canvas(80, 96, FIT), 39.5
    c.fill(ellipse(m, 80, 38, 14), 'K').fill(ellipse(m, 79, 37, 13), 'd').fill(ellipse(m, 78, 36, 12), 'm').fill(ellipse(m, 77, 33, 10), 'l')
    def steps(a0, a1, front):                  # steps from angle a0 to a1; y falls as the angle grows
        n = round((a1 - a0) / .30)
        for k in range(n):
            a, b = a0 + k * (a1 - a0) / n, a0 + (k + 1) * (a1 - a0) / n
            h = 84 - a * 9.2
            for x in range(80):
                s = (x - m) / 34
                if abs(s) > .96:
                    continue
                at = (math.pi - math.acos(max(-1, min(1, s)))) if front else math.acos(max(-1, min(1, s)))
                turn = a0 - (a0 % math.pi)
                if a <= turn + at < b:
                    out, inn = math.sqrt(max(0, 1 - s * s)) * 9, (math.sqrt(max(0, 1 - ((x - m) / 13) ** 2)) * 4 if abs(x - m) < 13 else 0)
                    y0, y1 = (h + inn, h + out) if front else (h - out, h - inn)
                    y0, y1 = round(y0) - 2, round(y1)
                    c.v_line(x, y0, y1, 'l').dot(x, y0, 'w')
                    c.v_line(x, y1 + 1, y1 + 6, 'm' if front else 'd').dot(x, y1 + 7, 'K')
                    first = abs((turn + at) - a) < .045
                    if first:
                        c.v_line(x, y0, y1 + 6, 'K')
    steps(math.pi, 2 * math.pi, False), steps(3 * math.pi, 4 * math.pi, False)
    for x in range(26, 54):                    # the pillar
        u = x - 26
        c.v_line(x, 0, 79, 'K' if u in (0, 27) else 'r' if 3 < u < 9 else 'u' if u > 21 else 'R')
    c.fill(lambda x, y: 26 <= x <= 53 and 79 <= y <= 79 + 3 * math.sqrt(max(0, 1 - ((x - m) / 14) ** 2)), 'K')
    for y in (4, 40):
        c.rect(26, y, 53, y, 'K').rect(27, y + 1, 52, y + 4, 'Y').h_line(29, 36, y + 1, 'y').h_line(27, 52, y + 5, 'K')
    steps(0, math.pi, True), steps(2 * math.pi, 3 * math.pi, True)
    big = Canvas(80, 112, FIT)
    big.px[16:] = c.px
    for x in range(26, 54):                    # it goes on through the ceiling
        big.v_line(x, 0, 18, 'K' if x in (26, 53) else 'r' if 29 < x < 35 else 'u' if x > 47 else 'R')
    big.box(54, 0, 78, 22, 'K', 'm').v_line(55, 1, 21, 'l').v_line(77, 1, 21, 'd').box(58, 3, 74, 22, 'K', 'D').rect(59, 4, 73, 9, 'u')
    for k, a in enumerate('dml'):              # the way on, up in the dark
        big.rect(59 + 0, 10 + k * 4, 73, 13 + k * 4, a).h_line(59, 73, 10 + k * 4, 'K')
    big.box(50, 22, 79, 27, 'K', 'l').h_line(51, 78, 23, 'w').h_line(51, 78, 26, 'm')   # a landing on two brackets
    for x in (57, 72):
        big.v_line(x, 28, 33, 'K').v_line(x + 1, 28, 32, 'm').v_line(x + 2, 28, 31, 'K')
    return big


def make(general):
    del general
    r = i.Rooms('gTileset_AlolaTeaRooms', {'straw': i.LOOKS['straw'], 'hall': LOOKS['hall'], 'fit': i.WOOD['fit'], 'sea': i.WOOD['sea']})
    r.look('tea', 'straw', 'P', '_', i.straw_top, i.straw_low, i.straw_floor, names=('paper walls', 'straw mats'))
    r.look('hall', 'hall', 'W', '.', hall_top, hall_low, hall_floor, names=('plaster and red posts', 'polished planks'))
    r.mat('fit', 'tea'), r.mat('fit', 'hall', 'mat on hall')
    r.drawn('stair round the pillar', pillar_stair(), 'fit', ('top', 'low') + ('open',) * 5, ['hall'], solid=[[1] * 5] * 6 + [[1, 0, 0, 1, 1]], doors=[(1, 6)], behaviour={(1, 6): WAY, (2, 6): WAY})
    same(r.s, 'stair round the pillar, no way up', 'stair round the pillar')
    r.drawn('wall open on the pond', open_wall(), 'sea', WALL, ['tea']), r.drawn('table with tea', tea_table(), 'fit', FREE, ['tea'], solid=[[1] * 3] * 2)
    r.drawn('hearth with a kettle', hearth(), 'fit', FREE, ['tea'], solid=[[1] * 3] * 2)
    r.drawn('cushion', i.floor_cushion(), 'fit', ('open',), ['tea', 'hall'], solid=[[0]], shade=False)
    r.drawn('small old tree', bonsai(), 'sea', AGAINST, ['tea', 'hall'])
    r.drawn('scroll', scroll(), 'sea', WALL, ['tea', 'hall']), r.drawn('paper lantern', lantern(), 'fit', WALL, ['tea', 'hall'])
    r.plants(['tea', 'hall'])
    return r.s, ('Two looks: P _ paper walls and straw mats (bare names), W . the hall of red beams ("... on hall": mat, cushion, scroll, paper lantern, small old tree, plant). '
                 '"stair round the pillar" 5x7 only on the hall, from row 0, middle of the room; it is entered at its foot (tiles 1 and 2 of the last row) and needs a name. "wall open on the pond" 6x2 on the wall. '
                 '"table with tea" 3x2 and "hearth with a kettle" 3x2 stand free with a "cushion" at either side; "small old tree" 2x3 only at the back wall.')
