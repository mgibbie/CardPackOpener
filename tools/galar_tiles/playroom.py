"""GalarPlayroom: the two POKéMON NURSERIES of GALAR: a wall of sky and clouds, a mat of coloured squares, a pen full of balls, a slide, a rocking
PONYTA, blocks, eggs in their baskets."""
import math

from galar_inside import dark, ellipse, hall, line, oval, polygon, rug
from goods import CLOTH, also

SKY = 'K 484868 a a8dcf4 b 98d0ec c 7cb8dc w ffffff v dce8f4 m f8e4b0 n e0b880 y f8d068 l fcecc8 s f4dcb4 j e4c494 h c8a47c'


def sky(part):
    """clouds on a blue wall, a white rail and low yellow boards"""
    puffs = ((4, 10, 3.2), (8, 8, 4), (12, 10, 3)) if part == 'top' else ()

    def colour(x, y):
        if part == 'top':
            if y < 4:
                return 'K' if y < 2 else 'w' if y == 2 else 'v'
            inside = y < 12 and any((x - px) ** 2 + (y - py) ** 2 < r * r for px, py, r in puffs)
            return ('v' if y > 10 else 'w') if inside else 'b' if y == 4 else 'a'
        return 'a' if y < 4 else 'K' if y in (4, 15) else 'w' if y < 7 else 'n' if y in (7, 14) or x % 8 == 7 else 'l' if x % 8 == 0 else 'm'
    return colour


def cork(x, y):
    """soft cork tiles, eight wide"""
    u, v = x % 16, y % 16
    return 'j' if u == 15 or v == 15 else 'l' if u == 0 or v == 0 else 'j' if (u, v) in ((4, 5), (11, 9), (6, 12)) else 's'


def play_mat(s):
    """a mat of coloured squares that lock into each other, a shape on each; four by four, walked on"""
    c = s.paper(4, 4, 'cloth')
    c.box(0, 0, 63, 63, 'K', '*')
    for j in range(4):
        for i in range(4):
            k = 'rybn'[(i + 2 * j + j // 2) % 4]
            x, y = 2 + i * 15, 2 + j * 15
            c.rect(x, y, x + 14, y + 14, k)
    for j in range(4):
        for i in range(4):
            x, y = 2 + i * 15, 2 + j * 15
            k = 'rybn'[(i + 2 * j + j // 2) % 4]
            if i < 3:
                c.rect(x + 14, y + 5, x + 16, y + 9, k)
            if j < 3:
                c.rect(x + 5, y + 14, x + 9, y + 16, k)
            cx, cy, what = x + 7, y + 7, (i + j * 3) % 4
            c.fill({0: lambda u, v: math.hypot(u - cx, v - cy) < 4, 1: lambda u, v: abs(u - cx) < 4 and abs(v - cy) < 4,
                    2: lambda u, v: cy - 4 <= v <= cy + 3 and abs(u - cx) <= (v - cy + 4) * .6, 3: lambda u, v: abs(u - cx) + abs(v - cy) < 5}[what], '*')
    return c


def pen_of_balls(s):
    """a low pen full of coloured balls, five wide and three high"""
    c = s.paper(5, 3, 'cloth')
    c.box(0, 6, 79, 45, 'K', '*').box(5, 11, 74, 33, 'K', 'B')
    for j in range(5):
        for i in range(11):
            x, y = 9 + i * 6 + (j % 2) * 3, 13 + j * 5
            if x < 73:
                k = 'rybnpo'[(i * 5 + j * 7 + i * j) % 6]
                ellipse(c, x, y, 3.6, 3.6, lambda p, q, e, k=k: 'K' if e > .82 else '*' if p + q < -2.4 else k)
    c.fill(lambda x, y: 34 <= y <= 44 and 1 <= x <= 78, lambda x, y: 'r' if (x + y) // 6 % 2 else '*').h_line(0, 79, 34, 'K').h_line(1, 78, 35, '*')
    c.rect(1, 7, 4, 33, '*').rect(75, 7, 78, 33, '*').v_line(4, 11, 33, 'K').v_line(75, 11, 33, 'K').v_line(78, 7, 33, 'g')
    for x in (0, 72):
        ellipse(c, x + 3.5, 5, 4.6, 4.6, lambda p, q, e: 'K' if e > .82 else '*' if p + q < -2 else 'y')
    return c


def slide(s):
    """a small slide, four wide and three high: steps on the left, the way down to the right"""
    c = s.paper(4, 3, 'cloth')
    for x in (4, 18):
        c.rect(x, 9, x + 3, 46, 'K').rect(x + 1, 10, x + 2, 45, 'b')
    for y in range(18, 44, 7):
        c.rect(5, y, 20, y + 2, 'K').h_line(7, 18, y + 1, 'y')
    c.box(2, 8, 25, 15, 'K', 'b').h_line(3, 24, 9, '*')
    polygon(c, [(23, 7), (30, 7), (56, 34), (63, 34), (63, 46), (50, 46), (23, 20)], 'K')
    polygon(c, [(24, 8.4), (29.6, 8.4), (55.6, 35.4), (61.8, 35.4), (61.8, 38), (53, 38), (24, 11)], 'o')
    polygon(c, [(24, 10.6), (53, 38), (61.8, 38), (61.8, 44.8), (50.6, 44.8), (24, 18.8)], lambda x, y: 'r')
    line(c, 27, 16, 52, 41, .8, 'o')
    c.rect(35, 32, 38, 46, 'K').rect(36, 32, 37, 45, 'b')
    polygon(c, [(13, -2), (27, 8), (-1, 8)], 'K')
    return polygon(c, [(13, 0), (24, 7), (2, 7)], lambda x, y: 'y' if (x + 2) // 5 % 2 else 'r')


def rocking_ponyta(s):
    """a rocking horse with a mane of painted flames, two wide and two high"""
    c = s.paper(2, 2, 'cloth')
    c.fill(lambda x, y: 15.2 < math.hypot(x - 15.5, y - 13) < 18.4 and y > 24, 'K').fill(lambda x, y: 16.2 < math.hypot(x - 15.5, y - 13) < 17.6 and y > 25, 'b')
    for x in (9, 20):
        c.box(x, 18, x + 3, 28, 'K', '*')
    for x, y, r in ((3, 14, 4), (2, 18, 3), (12, 7, 4), (15, 4, 4), (13, 11, 3.4)):
        ellipse(c, x + 1, y, r, r * 1.2, 'K')
    ellipse(c, 15, 17, 10, 6, lambda p, q, e: 'K' if e > .87 else '*' if q < 2 else 'g')
    polygon(c, [(18, 14), (19, 5), (27, 5), (30, 10), (30, 13), (25, 13), (24, 19)], 'K')
    polygon(c, [(19.4, 14), (20, 6.4), (26, 6.4), (28.6, 10), (28.6, 11.8), (24, 11.8), (22.6, 18)], '*')
    for x, y, r in ((3, 14, 2.8), (2, 18, 1.9), (12, 7, 2.8), (15, 4, 2.8), (13, 11, 2.2)):
        ellipse(c, x + 1, y, r, r * 1.2, lambda p, q, e: 'y' if e < .5 else 'o' if e < .8 else 'r')
    return c.rect(24, 8, 25, 9, 'K').rect(12, 12, 18, 14, 'r').h_line(12, 18, 15, 'K').v_line(21, 1, 5, 'K').v_line(22, 1, 5, 'K').rect(21, 2, 22, 4, 'y')


def blocks(s):
    """painted wooden blocks, somebody's tower: two wide, two high"""
    c = s.paper(2, 2, 'cloth')
    for x, y, k, m in ((1, 19, 'r', 0), (12, 19, 'b', 1), (22, 20, 'y', 2), (6, 8, 'n', 2)):
        c.box(x, y, x + 10 - (x == 22), y + 11 - (x == 22), 'K', k).h_line(x + 1, x + 8, y + 1, '*').v_line(x + 1, y + 1, y + 9, '*')
        if m == 0:
            ellipse(c, x + 5.5, y + 6, 2.6, 2.6, '*')
        elif m == 1:
            c.rect(x + 4, y + 4, x + 7, y + 8, '*')
        else:
            polygon(c, [(x + 5.5, y + 3), (x + 9, y + 9), (x + 2, y + 9)], '*')
    polygon(c, [(12, -1), (18.4, 9), (5, 9)], 'K')
    return polygon(c, [(11.7, 2), (16, 7.8), (7.4, 7.8)], 'p')


def egg_shelf(s):
    """six eggs in their baskets on a white shelf by the wall, four wide and three high"""
    c = s.paper(4, 3, 'cloth')
    c.box(0, 4, 63, 46, 'K', '*').rect(2, 7, 61, 22, 'k').rect(2, 27, 61, 42, 'k').h_line(1, 62, 24, 'g').h_line(1, 62, 44, 'g').h_line(0, 63, 25, 'K').h_line(0, 63, 6, 'K').h_line(0, 63, 23, 'K').h_line(0, 63, 26, 'K').h_line(0, 63, 43, 'K')
    for j in range(2):
        for i in range(3):
            x, y, k = 11.5 + i * 20, 15 + j * 20, 'nrbpoy'[i + j * 3]
            ellipse(c, x, y - 1, 6, 7.6, lambda p, q, e: 'K' if e > .86 else 'g' if p > 3 else '*')
            c.rect(int(x - 3), int(y - 4), int(x - 1), int(y - 2), k).rect(int(x + 1), int(y - 1), int(x + 3), int(y + 1), k).dot(int(x + 1), int(y - 6), k)
            c.box(int(x - 8), int(y + 2), int(x + 8), int(y + 7), 'K', 'o')
            for u in range(int(x - 7), int(x + 8), 3):
                c.v_line(u, int(y + 3), int(y + 6), 't')
    return c


def toys(s):
    """a rack of toys, three wide and three high"""
    c = s.paper(3, 3, 'cloth')
    c.box(0, 3, 47, 46, 'K', 'y').h_line(1, 46, 4, '*')
    for y in (7, 27):
        c.box(3, y, 44, y + 15, 'K', 't').h_line(4, 43, y + 1, 'k')
    ellipse(c, 11, 16, 6, 6, lambda p, q, e: 'K' if e > .84 else '*' if abs(q) < 1 else 'r' if q < 0 else '*')          # a ball
    c.box(20, 15, 40, 20, 'K', 'b').box(33, 9, 40, 15, 'K', 'r').rect(23, 11, 25, 14, 'K')                               # an engine
    for x in (24, 30, 36):
        ellipse(c, x, 20, 2.4, 2.4, 'K')
    ellipse(c, 12, 36, 6.4, 5.6, lambda p, q, e: 'K' if e > .84 else 'n')                                                   # a plush bud
    c.rect(9, 35, 10, 36, 'K').rect(14, 35, 15, 36, 'K').box(6, 29, 9, 32, 'K', 'n').box(15, 29, 18, 32, 'K', 'n')
    for i, k in enumerate('rovb'):
        c.box(23 + i * 5, 30 + i % 2, 27 + i * 5, 41, 'K', k)
    return c


def counter(s):
    """where the woman of the nursery stands: three wide, two high, a basket with an egg on it"""
    c = s.paper(3, 2, 'cloth')
    c.box(0, 12, 47, 31, 'K', '*').rect(1, 13, 46, 17, 'y').h_line(0, 47, 18, 'K').h_line(1, 46, 30, 'g')
    for i in range(3):
        ellipse(c, 8 + i * 15.5, 24.5, 4, 3.6, lambda p, q, e, k='rbn'[i]: k)
    ellipse(c, 10, 6, 5, 6.4, lambda p, q, e: 'K' if e > .84 else 'v' if (int(p) + int(q)) % 5 == 0 else '*')
    c.box(2, 8, 18, 15, 'K', 'o')
    for u in range(3, 18, 3):
        c.v_line(u, 9, 14, 't')
    return c.box(33, 10, 43, 16, 'K', '*').h_line(35, 41, 12, 'g').h_line(35, 40, 14, 'g')


def window(s):
    c = s.paper(2, 2, 'cloth')
    r = lambda g: lambda x, y: math.hypot(x - 15.5, y - 13) < 12.4 - g
    c.fill(r(0), 'K').fill(r(1), 'y').fill(r(3), 'K').fill(r(4), lambda x, y: 'n' if y > 17 + 1.4 * math.sin(x) else 'b' if (x + y) % 17 > 2 else '*')
    return c.v_line(15, 4, 21, 'y').v_line(16, 4, 21, 'o').h_line(6, 25, 13, 'y')


def big_ball(s):
    c = s.paper(1, 1, 'cloth')
    return c.fill(oval(7.5, 8, 7.4, 7), 'K').fill(oval(7.5, 8, 6.4, 6), lambda x, y: 'r' if x < 5 + (y - 8) * .2 else '*' if x < 10 else 'b').rect(4, 4, 5, 4, '*')


def make(general):
    del general
    s = hall('Playroom', {'cloth': also(CLOTH, w='g', V='k'), 'sky': SKY}, 2)
    s.wall('sky', 'C', 'clouds over yellow boards', 'sky', sky('top'), sky('low'), sky('low'))
    s.floor('sky', 'c', 'soft cork', 'sky', cork, dark('ls sj jh'), 'u')
    s.rug('u', 'blue carpet', 'cloth', rug('K', '*', 'B', 'b'))
    room, both = ['sky'], ['sky', 'blue carpet']
    s.put('shelf of eggs', egg_shelf(s), room, wall=2)
    s.put('rack of toys', toys(s), room, wall=2)
    s.put('round window', window(s), room, wall=2)
    s.put('counter', counter(s), room, solid=[[0] * 3, [1] * 3])
    s.put('pen of balls', pen_of_balls(s), room)
    s.put('slide', slide(s), room, over=1)
    s.put('play mat', play_mat(s), room, solid=[[0] * 4] * 4, shadow=False)
    s.put('rocking PONYTA', rocking_ponyta(s), both)
    s.put('blocks', blocks(s), both)
    s.put('ball', big_ball(s), both)
    s.mat('cloth', 'K', '*', 'r', 'y', 'sky', (2,))
    return s, ('The nurseries of GALAR; walls are two rows. C clouds over yellow boards, c soft cork, u blue carpet (3x3 or more). The woman of the nursery stands in the first row of the counter. The play mat (4x4) is walked on.')
