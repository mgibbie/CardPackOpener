"""What stands in the hotels of GALAR (inns.py): the bronze hero, the tiled stove, the roses. Things by the wall are drawn for a wall of three rows."""
import math

from galar_inside import ball, ellipse, line, oval, polygon, slab
from rosetower import rose

RED, BLUE, PINK = 'orR', 'bBk', 'prR'


def bronze(light, body, shade):
    return lambda x, y: light if x < 28 - (y - 40) * .05 else body if x < 39 else shade


def hero_statue(s):
    """one hero with both sword and shield, of green bronze on a block of pale stone; four wide and six high"""
    c = s.paper(4, 6, 'bronze')
    slab(c, 2, 62, 61, 94, 'a', 'c', 'e', 'K')                                              # the block and its step
    c.rect(3, 63, 60, 67, 'a').h_line(2, 61, 68, 'K').box(0, 86, 63, 95, 'K', 'c').rect(1, 87, 62, 88, 'a').rect(1, 93, 62, 94, 'e').h_line(3, 60, 69, 'e')
    c.box(17, 72, 46, 83, 'K', 'O').rect(18, 73, 45, 74, 'y').h_line(21, 42, 77, 'D').h_line(21, 38, 79, 'D').h_line(21, 42, 81, 'D')

    def both(points, colour, grow=1.3):
        cx, cy = sum(p[0] for p in points) / len(points), sum(p[1] for p in points) / len(points)
        out = [(x + grow * (1 if x > cx else -1), y + grow * (1 if y > cy else -1)) for x, y in points]
        polygon(c, out, 'K')
        polygon(c, points, colour)
    # the cloak behind, blown to the right
    both([(23, 24), (39, 24), (50, 44), (55, 57), (46, 61), (17, 61), (18, 44)], lambda x, y: 'F' if (x + y // 5) % 9 < 2 else 'f' if x > 30 else 'g', 1)
    # legs, wide apart
    both([(22, 44), (30, 44), (29, 61), (20, 61)], lambda x, y: 'l' if x < 23 else 'g')
    both([(32, 44), (40, 44), (43, 61), (34, 61)], lambda x, y: 'g' if x < 38 else 'f')
    c.rect(18, 59, 29, 61, 'f').h_line(18, 29, 58, 'K').rect(33, 59, 45, 61, 'f').h_line(33, 45, 58, 'K')
    # the body in its mail
    both([(22, 24), (40, 24), (39, 36), (42, 47), (20, 47), (23, 36)], lambda x, y: 'l' if x < 25 else 'g' if x < 35 else 'f')
    c.rect(22, 36, 39, 38, 'y').rect(34, 36, 39, 38, 'O').h_line(21, 40, 35, 'K').h_line(21, 40, 39, 'K').box(29, 35, 33, 39, 'K', '*')
    for y in (28, 32, 42, 45):
        c.h_line(25, 38, y, 'F')
    # the sword arm goes up, the sword high above the head
    line(c, 23, 27, 13, 18, 4.2, 'K'), line(c, 23, 27, 13, 18, 2.9, 'l')
    ellipse(c, 12, 16, 3.8, 3.8, lambda x, y, d: 'K' if d > .74 else 'l')
    polygon(c, [(8, 13), (8, 2), (11, -2), (14, 2), (14, 13)], 'K')
    c.rect(9, 1, 10, 12, '*').rect(11, 1, 13, 12, 'y').v_line(13, 1, 12, 'O').rect(10, 0, 12, 0, '*').rect(9, 1, 9, 1, '*')
    c.box(4, 12, 18, 15, 'K', 'O').h_line(5, 15, 13, 'y')
    # the head with a plain circlet and long hair
    ellipse(c, 31, 16, 9.4, 9, lambda x, y, d: 'K' if d > .87 else 'f' if x > 3 else 'g')
    ellipse(c, 30, 18, 6, 6.4, lambda x, y, d: 'l' if x < 1 else 'g')
    c.rect(23, 11, 39, 13, 'O').h_line(23, 34, 11, 'y').h_line(22, 40, 10, 'K').h_line(23, 39, 14, 'K').dot(30, 12, '*')
    c.h_line(26, 28, 17, 'f').h_line(32, 34, 17, 'f').rect(27, 18, 28, 19, 'F').rect(32, 18, 33, 19, 'F').v_line(30, 18, 20, 'f').h_line(29, 32, 22, 'f')
    # the shield before the other arm: large, so that it is seen at once
    edge = [(38, 26), (47, 23), (56, 26), (56, 40), (52, 48), (47, 53), (42, 48), (38, 40)]
    polygon(c, [(47 + (x - 47) * 1.16, 38 + (y - 38) * 1.12) for x, y in edge], 'K')
    polygon(c, edge, lambda x, y: 'y' if x < 47 else 'O')
    polygon(c, [(47 + (x - 47) * .7, 38 + (y - 38) * .72) for x, y in edge], lambda x, y: 'r' if x < 47 else 'R')
    c.rect(46, 28, 48, 47, 'y').rect(41, 35, 53, 37, 'y').v_line(48, 28, 47, 'O')
    return c


def great_stove(s):
    """a stove of blue and white tiles as high as the room, a fire behind its door, a bench round it; four wide, four high"""
    c = s.paper(4, 4, 'cloth')
    c.box(24, 0, 39, 8, 'K', 'k').v_line(26, 0, 8, 'g')
    slab(c, 13, 5, 50, 56, '*', 'b', 'B', 'K')
    slab(c, 10, 4, 53, 10, '*', 'B', 'k', 'K')
    for j in range(4):
        for i in range(4):
            x, y = 15 + i * 9 - (i > 1), 13 + j * 10
            c.box(x, y, x + 7, y + 8, 'B', '*' if (i + j) % 2 else 'b')
            c.art(x + 2, y + 2, [' x  ', 'xxx ', ' x  '], {'x': 'B' if (i + j) % 2 else '*'})

    def door(m):
        return lambda x, y: 20 + m <= x <= 43 - m and 24 + m <= y <= 50 - m and (y > 35 or (x - 31.5) ** 2 + (y - 35) ** 2 <= (11.6 - m) ** 2)

    def glow(x, y):
        d = math.hypot((x - 31.5) * .9, (y - 45) * .7) + math.sin(x * 1.3) * .8
        return '*' if d < 3.4 else 'y' if d < 6.4 else 'o' if d < 9 else 'r'
    c.fill(door(0), 'K').fill(door(1), 'y').fill(door(2), 'o').fill(door(3), 'K').fill(door(4), glow)
    slab(c, 0, 50, 63, 61, '*', 'b', 'B', 'K')
    c.rect(1, 51, 62, 53, 't').h_line(1, 62, 51, 'o').h_line(0, 63, 54, 'K')
    for x in range(8, 62, 9):
        c.v_line(x, 55, 60, 'B')
    c.rect(25, 55, 38, 60, 'k').h_line(27, 36, 57, 'y')
    return c.art(3, 42, ['  KKKKK  ', ' KKpppKK ', 'KvpppppvK', 'KvvpppvvK', 'KvvvvvvvK', 'KKKKKKKKK', ' KKKKKKK '][:7]).rect(2, 61, 61, 62, 'K')


def front_desk(s, colours, flowers=False):
    """six wide and two high, the clerk stands in its first row between the ends"""
    a, b, d = colours
    c = s.paper(6, 2, 'cloth')
    c.box(0, 10, 95, 31, 'K', 't').rect(1, 11, 94, 15, 'o').h_line(1, 94, 16, 'K')
    for i in range(6):
        c.box(2 + i * 16, 19, 13 + i * 16, 28, 'K', b).h_line(3 + i * 16, 12 + i * 16, 20, a)
    c.art(42, 5, ['    KK    ', '   KyyK   ', '  KyyooK  ', ' KyyyoooK ', 'KKKKKKKKKK'])
    c.box(24, 6, 37, 14, 'K', '*').v_line(31, 7, 13, 'g').h_line(26, 29, 9, 'g').h_line(26, 29, 11, 'g').h_line(33, 35, 9, 'g')
    c.box(1, 0, 13, 13, 'K', 'k' if not flowers else 'n').rect(2, 1, 12, 6, 'g')
    if flowers:
        for x in (1, 81):
            c.box(x + 3, 7, x + 10, 14, 'K', '*').rect(x, 0, x + 13, 7, 'N')
            for u, v, k in ((0, 1, 'r'), (7, 0, 'p'), (4, 3, 'r')):
                ellipse(c, x + u + 3, v + 3, 3.4, 3.4, lambda p, q, e, k=k: 'K' if e > .84 else 'R' if (p + q) % 3 < 1 else k)
    else:
        c.box(1, 0, 13, 13, 'K', 'g').rect(2, 1, 12, 4, '*').box(3, 5, 11, 9, 'K', 'b')
        c.box(82, 3, 93, 14, 'K', 'r').h_line(83, 92, 4, 'o').h_line(83, 92, 9, 'R')
    return c


def board_of_keys(s, colours):
    a, b, d = colours
    c = s.paper(3, 2, 'cloth')
    c.box(1, 1, 46, 30, 'K', 't').box(3, 3, 44, 28, 'K', b)
    for j in range(3):
        c.h_line(4, 43, 11 + j * 8, 't')
        for i in range(5):
            x, y = 6 + i * 8, 5 + j * 8
            if (i * 3 + j) % 7 != 4:
                c.dot(x + 1, y - 1, 'K').rect(x, y, x + 2, y + 2, 'y').dot(x + 1, y + 1, 'K').v_line(x + 1, y + 3, y + 4, 'y')
                c.dot(x + 2, y + 4, 'y')
    return c


def sofa(s, colours):
    a, b, d = colours
    c = s.paper(3, 2, 'cloth')
    c.box(3, 2, 44, 18, 'K', b).h_line(4, 43, 3, a).h_line(4, 43, 4, a).v_line(23, 5, 14, 'K')
    for p, q in ((6, 23), (23, 41)):
        c.box(p, 14, q, 22, 'K', a).h_line(p + 1, q - 1, 21, b)
    c.box(3, 22, 44, 28, 'K', b).h_line(4, 43, 27, d)
    for x in (0, 39):
        c.box(x, 8, x + 8, 28, 'K', b).rect(x + 1, 9, x + 7, 11, a).rect(x + 2, 29, x + 5, 30, 'K')
    return c


def armchair(s, colours, flip=False):
    """an armchair seen from the side, two by two"""
    a, b, d = colours
    c = s.paper(2, 2, 'cloth')
    c.box(3, 1, 13, 27, 'K', b).rect(4, 2, 8, 24, a).box(8, 12, 28, 21, 'K', a).h_line(9, 27, 20, b).box(6, 18, 29, 28, 'K', b).rect(7, 19, 28, 20, a).h_line(7, 28, 27, d)
    c.rect(6, 29, 8, 31, 'K').rect(26, 29, 28, 31, 'K')
    if flip:
        c.px = c.px[:, ::-1].copy()
    return c


def low_table(s, what='tea'):
    c = s.paper(2, 2, 'cloth')
    for x in (3, 26):
        c.rect(x, 22, x + 2, 29, 'K')
    c.box(0, 4, 31, 23, 'K', 'o').h_line(1, 30, 19, 'K').rect(1, 20, 30, 22, 't')
    if what == 'game':                                                  # a game somebody is still making: a board, pieces, notes
        c.box(3, 6, 20, 17, 'K', 'n')
        for x in range(4, 20):
            for y in range(7, 17):
                if (x // 3 + y // 3) % 2:
                    c.dot(x, y, 'y')
        for x, y, k in ((5, 5, 'r'), (12, 9, 'B'), (16, 4, 'v'), (8, 11, '*')):
            c.box(x, y, x + 3, y + 5, 'K', k)
        return c.rect(23, 7, 29, 16, '*').h_line(24, 28, 9, 'g').h_line(24, 27, 11, 'g').h_line(24, 28, 13, 'r').dot(24, 6, 'K')
    c.art(9, 7, ['    KKKK     ', '  KKKKKKKK KK', 'KKK*****gKK K', 'K K*rr**gK K ', 'KKK****ggKK  ', '   KKKKKK    '])
    for x in (3, 23):
        c.art(x, 12, [' KKK ', 'K***K', 'K*t*K', ' KKK '])
    return c


def crumbs(s):
    """crumbs of a berry that somebody has dropped on the carpet, two wide"""
    c = s.paper(2, 1, 'cloth')
    c.art(2, 3, [' KKK  ', 'KyyoK ', 'KyyooK', ' KKKK '])
    for x, y, k in ((11, 6, 'y'), (14, 10, 'o'), (17, 5, 'y'), (20, 9, 'y'), (24, 6, 'o'), (27, 11, 'y'), (12, 12, 'o')):
        c.rect(x, y, x + 1, y + 1, k).h_line(x, x + 1, y + 2, 'K')
    return c


def window(s, kind):
    """two wide and three high (it ends on the wall's last row): snow outside (ionia), a town (inn), an arch with roses (rose)"""
    c = s.paper(2, 3, 'cloth')
    top = 6
    c.box(3, top, 28, 40, 'K', '*').rect(6, top + 3, 25, 37, 'b')
    if kind == 'snow':
        c.fill(lambda x, y: 6 <= x <= 25 and top + 2 < y < 38, lambda x, y: '*' if y > 30 + 2 * math.sin(x * .5) or (x * 5 + y * 3) % 23 == 0 or (x * 5 + y * 3) % 23 == 1 and x % 2 else 'B' if y < 18 else 'b')
        polygon(c, [(9, 32), (13, 21), (17, 32)], 'N')
        polygon(c, [(11, 27), (13, 21), (15, 27)], '*')
    else:
        c.fill(lambda x, y: 6 <= x <= 25 and 28 + math.sin(x * .5) * 2 < y < 38, 'n')
        c.box(9, 21, 17, 32, 'K', 'o').rect(11, 25, 12, 27, 'y').rect(14, 25, 15, 27, 'y')
        polygon(c, [(8, 21), (13, 15), (18, 21)], 'R')
    c.v_line(15, top, 38, '*').v_line(16, top, 38, 'g').h_line(6, 25, 22, '*').box(1, 39, 30, 43, 'K', '*').h_line(2, 29, 42, 'g')
    a, b = {'snow': 'Bk', 'town': 'nN', 'rose': 'pr'}[kind]
    for k in range(6):
        for x in (4 + k, 27 - k):
            c.v_line(x, top + 1, 36 - k * 4, b if k % 3 == 2 else a)
    return c.box(0, 3, 31, 6, 'K', 'y').h_line(1, 30, 5, 'o')


def stairs(s, colours):
    """a broad stair to the rooms, four wide and three high; the way is its two middle squares' last row"""
    a, b, d = colours
    c = s.paper(4, 3, 'cloth')
    c.rect(4, 2, 59, 47, 'K')
    for k in range(8):
        y, m = 5 + k * 5 + k * k // 12, 9 - k
        c.rect(5 + m // 2, y, 58 - m // 2, y + 2, 'o' if k > 1 else 't').rect(5 + m // 2, y + 3, 58 - m // 2, y + 5, 't' if k > 1 else 'k')
        c.rect(19 + m // 2, y, 44 - m // 2, y + 2, a if k > 1 else b).rect(19 + m // 2, y + 3, 44 - m // 2, y + 5, b if k > 1 else d)
    c.rect(5, 46, 58, 47, 't').rect(19, 46, 44, 47, b)
    for x in (0, 57):
        c.box(x, 10, x + 6, 47, 'K', 't').v_line(x + 1, 11, 46, 'o')
        ellipse(c, x + 3, 7, 4.2, 4.2, lambda p, q, e: 'K' if e > .82 else 'y' if p + q < 1 else 'o')
    return c


def painting(s, k):
    c = s.paper(2, 2, 'cloth')
    c.box(1, 3, 30, 26, 'K', 'y').h_line(2, 29, 25, 'o').box(4, 6, 27, 23, 'K', 'b')
    if k == 'bud':                                                      # the inn's namesake: a small green bud
        c.rect(5, 7, 26, 22, 'y')
        ellipse(c, 15.5, 16, 7, 6, lambda p, q, e: 'K' if e > .86 else 'n' if p + q < 3 else 'N')
        c.v_line(11, 7, 12, 'N').v_line(20, 7, 12, 'N').rect(11, 6, 13, 8, 'n').rect(18, 6, 20, 8, 'n')
        return c.dot(13, 16, 'K').dot(18, 16, 'K').h_line(14, 17, 19, 'K')
    c.fill(lambda x, y: 5 <= x <= 26 and 16 < y <= 22, '*')
    polygon(c, [(5, 18), (13, 8), (21, 18)], 'g')
    polygon(c, [(10, 12), (13, 8), (16, 12)], '*')
    return polygon(c, [(16, 19), (21, 12), (26, 19)], 'g')


def tall_clock(s):
    c = s.paper(1, 3, 'cloth')
    c.box(2, 2, 13, 46, 'K', 't').v_line(3, 3, 45, 'o').box(1, 38, 14, 46, 'K', 't').h_line(2, 13, 39, 'o')
    ellipse(c, 7.5, 10, 5.6, 5.6, lambda p, q, e: 'K' if e > .84 else '*')
    c.v_line(7, 7, 10, 'K').h_line(7, 10, 10, 'K').box(4, 18, 11, 35, 'K', 'k').v_line(7, 19, 28, 'y')
    ellipse(c, 7.5, 30, 2.6, 2.6, lambda p, q, e: 'y' if p < 1 else 'o')
    return c


def fern(s):
    """a tall fern in a blue pot, one by two"""
    c = s.paper(1, 2, 'cloth')
    for x, y in ((1, 3), (4, 0), (7.5, -1), (11, 0), (14, 3), (0, 9), (15, 9)):
        line(c, 7.5, 16, x, y, 1.7, 'K')
    for x, y in ((1, 3), (4, 0), (7.5, 0), (11, 0), (14, 3), (1, 9), (14, 9)):
        line(c, 7.5, 16, x, y, .8, 'n' if x < 9 else 'N')
    return c.box(2, 15, 13, 19, 'K', 'b').box(3, 19, 12, 30, 'K', 'B').v_line(5, 20, 29, 'b')


# ------------------------------------------------------------------------------------------------ roses

def rose_panel(s):
    """a painted rose as high as the wall, four wide"""
    c = s.paper(4, 3, 'rose')
    c.box(0, 4, 63, 45, 'K', 'y').box(3, 7, 60, 42, 'K', 'i').h_line(1, 62, 5, '*').h_line(1, 62, 44, 'Y')
    return rose(c, 31.5, 23, 16)


def rose_carpet(s):
    """a rose woven into the carpet, four by four, walked on"""
    c = s.paper(4, 4, 'rose')
    for side in (-1, 1):
        for x, y, a, b in ((20, 15, 10, 6), (11, 23, 8, 7)):
            ellipse(c, 31.5 + side * x, 31 + y, a, b, lambda p, q, e: 'K' if e > .86 else 'G' if abs(q - p * side * .5) < 1 else 'g')
    return rose(c, 31.5, 29, 24, False)


def bouquet(c, cx, cy, spots):
    for x, y, r in spots:
        ellipse(c, cx + x - r, cy + y + r * .4, r * .9, r * .8, 'G'), ellipse(c, cx + x + r, cy + y + r * .4, r * .9, r * .8, 'g')
    for x, y, r in spots:
        rose(c, cx + x, cy + y, r, False)
    return c


def rose_vase(s):
    """roses in a white vase on a pillar, two wide and three high"""
    c = s.paper(2, 3, 'rose')
    c.box(6, 33, 25, 46, 'K', '*').v_line(23, 34, 45, 'v').v_line(24, 34, 45, 'v').box(4, 30, 27, 34, 'K', '*').h_line(5, 26, 33, 'v')
    polygon(c, [(12, 18), (19, 18), (22, 25), (19, 31), (12, 31), (9, 25)], 'K')
    polygon(c, [(13, 19), (18, 19), (21, 25), (18.4, 30), (12.6, 30), (10, 25)], lambda x, y: 'v' if x > 17 else '*')
    return bouquet(c, 15.5, 10, [(-7, 1, 5), (7, 1, 5), (0, -3, 6), (0, 6, 5)])


def rose_table(s):
    """a round table with a mountain of roses, four wide and four high: the middle of the hall"""
    c = s.paper(4, 4, 'rose')
    ellipse(c, 31.5, 47, 29.5, 11, lambda p, q, e: 'K' if e > .955 else '*')
    c.fill(lambda x, y: 2 <= x <= 61 and 47 <= y <= 57 and abs(x - 31.5) < 29.8, lambda x, y: 'v' if (x + (y > 52)) % 8 < 2 else '*')
    ellipse(c, 31.5, 46, 28, 9.6, lambda p, q, e: 'v' if e > .93 else '*')
    c.fill(lambda x, y: 2 <= x <= 61 and 55 + math.cos((x - 31.5) * .78) * 1.6 < y <= 62, 0)
    for x in range(2, 62):
        c.dot(x, int(56 + math.cos((x - 31.5) * .78) * 1.6), 'K')
    c.v_line(2, 47, 55, 'K').v_line(61, 47, 55, 'K')
    c.box(20, 38, 43, 49, 'K', 'y').h_line(21, 42, 39, '*').h_line(21, 42, 48, 'Y')
    return bouquet(c, 31.5, 22, [(-18, 9, 7), (18, 9, 7), (-19, -1, 6), (19, -1, 6), (-12, -9, 7), (12, -9, 7), (0, -14, 7), (-7, 2, 7.6), (8, 2, 7.6), (0, 13, 7.4), (-11, 13, 6), (12, 13, 6)])


def rose_pillar(s):
    """a white pillar with a gilded head, one wide and four high"""
    c = s.paper(1, 4, 'rose')
    c.box(2, 6, 13, 56, 'K', '*').v_line(11, 7, 55, 'v').v_line(12, 7, 55, 'v').v_line(5, 9, 54, 'i').v_line(8, 9, 54, 'i')
    return c.box(0, 1, 15, 7, 'K', 'y').h_line(1, 14, 6, 'Y').box(0, 54, 15, 62, 'K', '*').h_line(1, 14, 60, 'v').h_line(1, 14, 61, 'v')
