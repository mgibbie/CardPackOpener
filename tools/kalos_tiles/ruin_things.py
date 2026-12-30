"""What stands, hangs and lies in the rooms of ruin.py. Every picture takes the set s and gives a canvas in one of its palettes."""
import math

import furniture as f
from halls import cylinder
from tower import shape


def stroke(c, points, r, tone):
    """a fat line with round ends"""
    def far(x, y):
        best = 99
        for (ax, ay), (bx, by) in zip(points, points[1:]):
            t = max(0, min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 or 1)))
            best = min(best, math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)))
        return best
    return c.fill(lambda x, y: far(x, y) < r, tone)


def oval(c, x, y, a, b, tone):
    return c.fill(lambda i, j: ((i - x) / a) ** 2 + ((j - y) / b) ** 2 < 1, tone)


def halves(c):
    """the right half is the left one seen in a mirror: half the pieces"""
    c.px[:, c.w // 2:] = c.px[:, :c.w // 2][:, ::-1]
    return c


def star(c, x, y, r, tone, line='K', half=False):
    far = lambda k: r if k % 2 == 0 else r * .48
    pts = [(x + math.sin(k * math.pi / 5) * far(k), y - math.cos(k * math.pi / 5) * far(k)) for k in range(10)]
    return shape(c, pts, tone, line, mirror=half)


# on the wall, two rows high -----------------------------------------------------------------------------------------------------------
def boarded_window(s):
    """a window nailed up with planks, three wide"""
    c = s.paper(3, 2, 'old')
    c.box(5, 5, 42, 27, 'K', 'm').box(6, 6, 41, 26, 'l').box(8, 8, 39, 24, 'K', 'B')
    c.fill(lambda x, y: 9 <= x <= 38 and 9 <= y <= 23 and (x + y) % 17 < 4, 'b').v_line(23, 9, 23, 'K').v_line(24, 9, 23, 'm')
    for x0, y0, x1, y1 in ((2, 10, 45, 7), (3, 13, 44, 18), (2, 24, 45, 20)):
        slope = (y1 - y0) / (x1 - x0)
        deep = lambda x, y: y - y0 - (x - x0) * slope
        c.fill(lambda x, y: x0 <= x <= x1 and -3 <= deep(x, y) < 3.5, lambda x, y: 'K' if x in (x0, x1) or not -2 <= deep(x, y) < 2.5 else 'l' if deep(x, y) < -.8 else 'm')
        for x in (x0 + 4, x1 - 4):
            c.dot(x, round(y0 + (x - x0) * slope), 'K')
    return c


def torn_paper(s, w):
    """the paper hangs down in a strip and the bare wall shows"""
    c = s.paper(w, 2, 'paper')
    n = w * 16
    left = lambda y: 4 + (y * 5 % 7) // 2 - (y > 14)
    right = lambda y: n - 6 - (y * 3 % 5) // 2 - y // 7
    c.fill(lambda x, y: 5 <= y <= 18 and left(y) <= x <= right(y), lambda x, y: 'c' if x in (left(y), right(y)) or y == 5 else 'q')
    for row in (9, 14):                        # laths behind the plaster
        c.fill(lambda x, y: y == row and left(y) + 2 < x < right(y) - 2 and (x + y) % 11 < 8, 'm')
    for i, y in enumerate(range(12, 25)):      # the strip that has curled over
        a, b = n - 19 + i // 3, n - 10 + i // 12
        c.rect(a, y, b, y, 'f' if i > 1 else 'a').dot(a, y, 'm').dot(b, y, 'c').dot(b + 1, y, 'm')
    return c.rect(n - 15, 25, n - 9, 25, 'm')


def hole(s):
    """broken through: bricks behind the plaster"""
    c = s.paper(2, 2, 'cellar')
    r = lambda x, y: (abs((x - 15.5) / 12) ** 3 + abs((y - 14.5) / 9.5) ** 3) ** .34 + .05 * ((x // 3 + y // 3) % 3)
    c.fill(lambda x, y: r(x, y) < 1.14, 'K').fill(lambda x, y: r(x, y) < .98, lambda x, y: 'K' if y % 5 == 4 or (x + y // 5 % 2 * 5) % 10 == 0 else 'r' if y % 5 == 0 else 'R')
    for x, y in ((7, 8), (22, 9), (9, 21), (21, 22)):
        c.rect(x, y, x + 1, y, 'd')
    return c


def spray_word(s):
    """ZAP! in fat letters over five tiles; the paint has run"""
    c = s.paper(5, 2, 'spray')
    word = ([(7, 8), (18, 8), (7, 22), (19, 22)], [(26, 23), (31, 8), (36, 23)], [(28, 18), (34, 18)], [(44, 23), (44, 8), (51, 9), (52, 14), (45, 16)], [(65, 6), (63, 15)], [(62, 23), (62, 23.1)])
    cloud = ((12, 15, 12), (31, 15, 13), (48, 15, 12), (64, 15, 11))
    for less, t in ((0, 'C'), (2, 'c')):
        for a, b, u in cloud:
            oval(c, a, b, u - less, 13 - less, t)
    for p in word:
        stroke(c, p, 5.2, 'K')
    for p in word:
        stroke(c, p, 3.4, lambda x, y: 'y' if y < 11 else 'o' if y < 18 else 'P')
    for p in word[:2] + word[3:4]:
        stroke(c, [(x - 1, y - 1.4) for x, y in p[:2]], .9, '*')
    for x, y0, y1 in ((9, 26, 30), (30, 27, 30), (46, 27, 31), (68, 26, 29)):
        c.v_line(x, y0, y1, 'C')
    return star(c, 74, 7, 5, 'y')


def spray_grin(s):
    """a wide grin with two stars for eyes, four wide"""
    c = s.paper(4, 2, 'spray')
    low = lambda x: ((x - 31.5) / 9) ** 2
    c.fill(lambda x, y: abs(x - 31.5) < 27 and 15 - low(x) * .55 < y < 30 - low(x) * 1.6, 'K')
    c.fill(lambda x, y: abs(x - 31.5) < 25 and 17 - low(x) * .55 < y < 28 - low(x) * 1.6, lambda x, y: 'K' if x % 8 == 7 or y == round(22 - low(x)) else '*')
    for x in (15, 48):
        star(c, x, 8, 7.5, 'p')
    return c.v_line(11, 25, 28, 'K').v_line(52, 25, 29, 'K')


def spray_bolt(s):
    """a bolt in a ring, two wide"""
    c = s.paper(2, 2, 'spray')
    c.fill(lambda x, y: 9.5 < math.hypot(x - 15.5, y - 15) < 13.5, lambda x, y: 'n' if x + y < 32 else 'N')
    shape(c, [(18, 2), (8, 17), (15, 17), (11, 29), (24, 12), (16, 12), (22, 2)], lambda x, y: 'y' if x + y < 29 else 'o')
    return c.v_line(7, 24, 29, 'N').v_line(25, 23, 27, 'N')


def key_rack(s):
    """pigeonholes for the keys, hanging askew; three wide"""
    c = s.paper(3, 2, 'old')
    tilt = lambda x: 0
    c.fill(lambda x, y: 3 <= x <= 44 and 4 <= y - tilt(x) <= 25, 'K').fill(lambda x, y: 4 <= x <= 43 and 5 <= y - tilt(x) <= 24, lambda x, y: 'l' if y - tilt(x) < 7 else 'm')
    for j in range(2):
        for k in range(5):
            x0, y0 = 6 + k * 7 + k // 3, 8 + j * 8
            c.fill(lambda x, y: x0 <= x <= x0 + 5 and y0 <= y - tilt(x) <= y0 + 5, 'd')
            if k + j * 3 in (1, 4, 5, 7):
                a = x0 + 2
                c.rect(a, y0 + tilt(a) + 1, a + 1, y0 + tilt(a) + 4, 'y').dot(a + 1, y0 + tilt(a) + 4, 'Y')
    return c


def cupboards(s):
    """one of them hangs by a nail; three wide"""
    c = s.paper(3, 2, 'kitchen')
    c.box(1, 3, 22, 18, 'K', 't').box(3, 5, 11, 16, 'u', 's').box(13, 5, 20, 16, 'u', 'k').h_line(14, 19, 11, 'u')
    shape(c, [(25, 5), (45, 11), (41, 27), (21, 21)], 't')
    shape(c, [(27, 8), (34, 10), (31, 22), (24, 19)], 's', 'u')
    return shape(c, [(36, 11), (42, 13), (39, 24), (33, 22)], 's', 'u').dot(26, 6, '*')


def pipes(s, part):
    """two pipes along the wall, one tile of them; `valve` has a wheel, `end` turns down into the floor"""
    c = s.paper(1, 2, 'cellar')
    for y, l, m, d in ((7, '*', 'n', 'N'), (15, 'a', 'r', 'R')):
        x1 = {'end': 13 if y == 7 else 6}.get(part, 15)
        c.h_line(0, x1, y, 'K').h_line(0, x1, y + 1, l).rect(0, y + 2, x1, y + 3, m).h_line(0, x1, y + 4, d).h_line(0, x1, y + 5, 'K')
        if part == 'end':
            c.rect(x1 - 3, y + 2, x1 - 1, 29, m).v_line(x1 - 5, y + 5, 29, 'K').v_line(x1 - 4, y + 3, 29, l).v_line(x1, y + 2, 29, d).v_line(x1 + 1, y + 1, 29, 'K').h_line(x1 - 5, x1 + 1, 30, 'K')
        else:
            c.rect(3, y - 1, 5, y + 6, 'K').v_line(4, y, y + 5, m)
    if part == 'valve':
        r = lambda x, y: math.hypot(x - 9.5, y - 13.5)
        c.fill(lambda x, y: r(x, y) < 6, 'K').fill(lambda x, y: 2.8 < r(x, y) < 5 or r(x, y) < 5 and (x in (9, 10) or y in (13, 14)), 'r')
    return c


def wall_lamp(s):
    """a caged lamp that still burns, one wide"""
    c = s.paper(1, 2, 'cellar')
    c.box(3, 6, 12, 8, 'K', 'h').fill(lambda x, y: 9 <= y <= 17 and abs(x - 7.5) < 4.6 - max(0, y - 14) * .8, 'y').fill(lambda x, y: 10 <= y <= 13 and x in (5, 6), '*')
    return c.outline('K', box=(0, 9, 15, 19)).v_line(8, 9, 17, 'R').h_line(4, 11, 13, 'R')


def cobweb(s, right):
    """in an upper corner of the room, two wide"""
    c = s.paper(2, 2, 'boards')
    for a in (4, 24, 45, 66, 86):
        t = math.radians(a)
        c.fill(lambda x, y: abs(-math.sin(t) * x + math.cos(t) * (y - 3)) < .55 and math.hypot(x, y - 3) < 27 and y >= 3, 's')
    for r in (9, 16, 23):
        sag = lambda x, y: 1.6 * abs(math.sin(math.degrees(math.atan2(y - 3, x + .01)) / 20.5 * math.pi))
        c.fill(lambda x, y: y >= 3 and abs(math.hypot(x, y - 3) - r + sag(x, y)) < .55, 's')
    if right:
        c.px = c.px[:, ::-1].copy()
    return c


def turned_portrait(s):
    """a frame with its face to the wall, two wide"""
    c = s.paper(2, 2, 'old')
    tilt = lambda x: round((x - 15) * .12)
    part = lambda g: lambda x, y: 4 + g <= x <= 27 - g and 5 + g <= y - tilt(x) <= 26 - g
    c.v_line(15, 3, 5, 's').dot(15, 2, 'K')
    c.fill(part(0), 'K').fill(part(1), 'l').fill(part(3), lambda x, y: 'l' if 14 <= x <= 17 or 14 <= y - tilt(x) <= 16 else 'm')
    return c


# on the floor of the hotel ---------------------------------------------------------------------------------------------------------------
def floor_paint(s):
    """what the punks have left on the dance floor: a face with a cockscomb, nine wide and seven high, walked over"""
    c = s.paper(9, 7, 'spray')
    joint = lambda a, b: lambda x, y: b if x % 8 == 7 and x != 71 or y % 8 == 7 else a
    mx = 71.5
    shape(c, [(48, 38), (34, 20), (46, 23), (48, 11), (60, 34)], joint('p', 'P'), 'P', mirror=True)
    shape(c, [(58, 36), (50, 10), (60, 16), (62, 2), (68, 12), (71, 0), (72, 0), (72, 36)], joint('p', 'P'), 'P', mirror=True)
    c.rect(71, 3, 72, 36, 'p')
    oval(c, mx, 66, 47, 37, joint('C', 'G'))
    oval(c, mx, 66, 42, 32, joint('c', 'C'))
    for m in (-1, 1):
        star(c, mx + m * 20, 56, 13, joint('y', 'o'), 'k')
        c.fill(lambda x, y: math.hypot(x - mx - m * 20, y - 57) < 3.4, 'k')
    low = lambda x: ((x - mx) / 12) ** 2
    mouth = lambda x, y, g=0: abs(x - mx) < 31 - g and 74 + g - low(x) * 1.1 < y < 93 - g - low(x) * 3.2
    c.fill(lambda x, y: mouth(x, y), 'k').fill(lambda x, y: mouth(x, y, 2.4), lambda x, y: 'k' if abs(x - mx) % 9 < 1 else 'g' if y % 8 == 7 else '*')
    for x, y0, y1 in ((40, 96, 107), (56, 101, 110)):
        c.rect(x, y0, x + 1, y1, 'C')
    for x, y, r, t in ((15, 80, 4, 'n'), (21, 88, 2, 'n'), (17, 41, 4, 'v')):
        oval(c, x, y, r, r, t)
    return halves(c)


def chandelier(s):
    """fallen from the ceiling and broken, five wide and four high"""
    c = s.paper(5, 4, 'old')
    ring = lambda x, y, a, b: ((x - 39.5) / a) ** 2 + ((y - 36) / b) ** 2
    c.fill(lambda x, y: ring(x, y, 35, 17) < 1 <= ring(x, y, 28, 11.5), 'K')
    c.fill(lambda x, y: ring(x, y, 34, 16) < 1 <= ring(x, y, 29, 12.5), lambda x, y: 'y' if y < 23 or x + y < 50 else 'o' if y > 48 else 'Y')
    for r, t in ((2, 'K'), (1, 'Y')):
        for x, y in ((7, 36), (72, 36), (20, 25), (59, 25), (20, 47), (59, 47)):
            stroke(c, [(39.5, 34), (x, y)], r, t)
    for x, y in ((9, 34), (22, 22), (57, 22), (70, 34), (24, 46), (55, 46)):       # candle ends, all of them bent
        way = -2 if x < 40 else 2
        shape(c, [(x - 2, y), (x - 2 + way, y - 9), (x + 2 + way, y - 9), (x + 2, y)], '*')
        c.box(x - 4, y, x + 4, y + 3, 'K', 'Y')
    shape(c, [(33, 38), (36, 16), (43, 16), (46, 38), (39.5, 44)], lambda x, y: 'y' if x < 38 else 'Y' if x < 43 else 'o')
    shape(c, [(35, 17), (39.5, 9), (44, 17)], 'Y')
    c.fill(lambda x, y: 3 < math.hypot(x - 39.5, (y - 6) * .9) < 5, 'K')
    halves(c)
    for x, y in ((10, 51), (26, 57), (49, 57), (65, 51)):
        c.art(x, y, ['  K  ', ' K*K ', 'K*bBK', ' KbK ', '  K  '])
    return c


def bookcase(s):
    """half empty, two wide and three high, against the wall"""
    c = s.paper(2, 3, 'old')
    c.box(1, 3, 30, 44, 'K', 'm').h_line(2, 29, 4, 'l').h_line(2, 29, 5, 'l').v_line(2, 6, 43, 'l').v_line(29, 6, 43, 'd')
    for y, books in ((8, 'rb nY'), (19, 'n rR '), (30, '  bBr')):
        c.box(4, y, 27, y + 9, 'K', 'd')
        for k, b in enumerate(books):
            if b != ' ':
                c.rect(5 + k * 4, y + 2, 7 + k * 4, y + 8, b).h_line(5 + k * 4, 7 + k * 4, y + 4, 'w').v_line(8 + k * 4, y + 2, y + 8, 'K')
    return c.h_line(2, 29, 41, 'd').h_line(2, 29, 42, 'd')


def fallen_bookcase(s):
    """on its face, books all round it, four wide and three high"""
    c = s.paper(4, 3, 'old')
    shape(c, [(8, 14), (50, 5), (57, 24), (15, 34)], lambda x, y: 'l' if y < 18 - (x - 8) * .21 else 'm')
    shape(c, [(15, 34), (57, 24), (57, 30), (16, 41)], 'd')
    stroke(c, [(28, 11), (35, 28)], .8, 'd')
    for x, y, t in ((1, 39, 'r'), (22, 41, 'B'), (47, 35, 'n')):
        c.art(x, y, ['KKKKKKKKKK', 'K***KK***K', 'K*s*KK*s*K', 'K***KK***K', 'KxxxxxxxxK', ' KKKKKKKK '], {'x': t})
    for x, y, t, u in ((1, 26, 'b', 'B'), (37, 39, 'r', 'R'), (54, 8, 'Y', 'o')):
        c.box(x, y, x + 8, y + 5, 'K', t).h_line(x + 1, x + 7, y + 4, 'w').v_line(x + 2, y + 1, y + 3, u)
    return c


def bed(s):
    """broken in the middle, one leg gone, a spring through the mattress; two wide and four high"""
    c = s.paper(2, 4, 'old')
    c.box(1, 2, 30, 17, 'K', 'm').h_line(2, 29, 3, 'l').h_line(2, 29, 4, 'l')
    for x in (6, 12, 18, 24):
        c.v_line(x, 7, 15, 'd')
    c.box(3, 13, 28, 24, 'K', 'w').box(6, 15, 21, 21, 's', '*').h_line(7, 20, 20, 's')
    shape(c, [(3, 24), (28, 24), (28, 40), (17, 43), (3, 38)], 'w')
    shape(c, [(3, 34), (13, 38), (28, 33), (29, 52), (3, 56)], lambda x, y: 'r' if y < 47 else 'R')
    c.fill(lambda x, y: c.get(x, y) == c.n('r') and x % 6 == 2 and y % 6 < 2, 'y')
    shape(c, [(1, 53), (30, 49), (30, 57), (1, 61)], lambda x, y: 'l' if y < 56 - x * .14 else 'm')
    return c.art(20, 25, [' KKK ', 'K***K', ' KKK ', 'K***K', ' KKK ', 'K***K', ' KKK '])


def mattress(s):
    """an old mattress on the floor, two wide and three high"""
    c = s.paper(2, 3, 'old')
    shape(c, [(4, 5), (27, 2), (29, 40), (6, 43)], lambda x, y: 's' if x % 6 == 2 else 'w')
    shape(c, [(6, 43), (29, 40), (29, 43), (6, 46)], 's')
    oval(c, 19, 30, 5, 4, 'l')
    shape(c, [(7, 8), (24, 6), (25, 15), (8, 17)], '*')
    return c.h_line(9, 23, 14, 's')


def piano(s):
    """a grand piano whose strings lie open, four wide and three high"""
    c = s.paper(4, 3, 'old')
    c.box(8, 34, 12, 45, 'K', 'd').box(49, 30, 53, 42, 'K', 'd')
    shape(c, [(5, 21), (6, 9), (20, 3), (40, 4), (48, 11), (60, 13), (61, 25), (5, 31)], 'd')
    shape(c, [(9, 20), (10, 11), (21, 6), (38, 7), (46, 14), (57, 16), (57, 20)], 'm')
    for k in range(6):
        stroke(c, [(14 + k * 7, 18), (20 + k * 5, 9 + k)], .7, 'y')
    shape(c, [(3, 24), (61, 18), (61, 26), (3, 33)], '*')
    for k in range(18):
        x = 7 + k * 3
        c.rect(x, round(25 - x * .1), x, round(32 - x * .1), 's')
        if k % 7 not in (2, 6):
            c.rect(x, round(25 - x * .1), x + 1, round(28 - x * .1), 'K')
    shape(c, [(3, 32), (61, 26), (61, 32), (3, 38)], 'd')
    return c.box(22, 40, 41, 43, 'K', 'R').h_line(23, 40, 41, 'r').v_line(25, 44, 47, 'K').v_line(38, 44, 47, 'K')


def torn_sofa(s):
    c = s.paper(3, 2, 'old')
    c.box(4, 3, 43, 19, 'K', 'r').box(6, 15, 24, 22, 'K', 'r').box(24, 15, 41, 22, 'K', 'r').h_line(7, 40, 21, 'R').v_line(24, 4, 20, 'R')
    c.box(3, 22, 44, 28, 'K', 'R').rect(5, 29, 7, 30, 'd').rect(40, 29, 42, 30, 'd')
    for x in (0, 40):
        c.box(x, 10, x + 7, 28, 'K', 'R').rect(x + 1, 11, x + 6, 13, 'r')
    shape(c, [(28, 5), (38, 7), (34, 13), (30, 10)], 'w')
    shape(c, [(10, 16), (18, 17), (14, 20)], 'w')
    return c.art(31, 0, [' KKK ', 'K***K', ' KKK ', 'K***K', ' KKK '])


def fallen_chair(s):
    """two wide, one high"""
    c = s.paper(2, 1, 'old')
    c.box(2, 6, 14, 13, 'K', 'm').h_line(3, 13, 7, 'l').rect(5, 9, 11, 11, 'K').box(13, 2, 19, 14, 'K', 'r').v_line(18, 3, 13, 'R')
    return c.box(19, 3, 28, 5, 'K', 'l').box(19, 11, 28, 13, 'K', 'm')


def dead_plant(s):
    """one wide, two high"""
    c = s.paper(1, 2, 'old')
    for p in ([(8, 20), (7, 10), (3, 5)], [(8, 14), (11, 7), (14, 9)], [(7, 11), (9, 3)]):
        stroke(c, p, 1, 'm')
    for x, y in ((2, 7), (13, 11), (10, 3), (4, 12)):
        c.art(x - 1, y - 1, [' o ', 'ooo', ' m '])
    c.fill(lambda x, y: 19 <= y <= 29 and abs(x - 7.5) < 6 - (y - 19) * .22, lambda x, y: 'l' if x < 9 else 'm')
    return c.outline('K', box=(0, 18, 15, 31)).h_line(2, 13, 21, 'K').h_line(3, 12, 20, 'd')


def desk(s):
    """the hotel's desk with its bell and its book, one end broken off; five wide and two high"""
    c = s.paper(5, 2, 'old')
    shape(c, [(1, 5), (66, 5), (72, 9), (67, 12), (75, 15), (1, 15)], lambda x, y: 'l' if y < 8 else 'm')
    shape(c, [(1, 15), (75, 15), (70, 20), (76, 24), (71, 30), (1, 30)], lambda x, y: 'd' if x % 14 == 2 or y > 27 else 'l' if x % 14 == 3 else 'm')
    c.art(14, 1, ['   KK   ', '  KyyK  ', ' KyyyYK ', 'KyyyYYoK', 'KKKKKKKK'])
    c.box(30, 6, 45, 12, 'K', '*').v_line(37, 7, 11, 'K')
    for y in (8, 10):
        c.h_line(32, 35, y, 's').h_line(39, 43, y, 's')
    return c


# in the kitchen ---------------------------------------------------------------------------------------------------------------------------
def stove(s):
    """a big range under its hood, three wide and three high"""
    c = s.paper(3, 3, 'kitchen')
    shape(c, [(14, 0), (33, 0), (33, 6), (43, 14), (43, 18), (4, 18), (4, 14), (14, 6)], lambda x, y: 's' if x < 17 else 't' if x < 32 else 'u')
    c.h_line(5, 42, 15, 'K')
    c.box(1, 25, 46, 31, 'K', 't').h_line(2, 45, 26, 's')
    for x in (6, 19, 32):
        c.box(x, 27, x + 9, 29, 'K', 'u')
    c.box(1, 31, 46, 46, 'K', 't').box(5, 36, 29, 44, 'K', 'k').h_line(7, 27, 34, 's').rect(33, 36, 43, 44, 'u').box(33, 36, 43, 44, 'K')
    for x in (34, 38, 42):
        c.rect(x, 33, x + 1, 34, 'r')
    return c.box(18, 20, 29, 27, 'K', 'u').h_line(19, 28, 21, 's').v_line(20, 22, 26, 't').rect(30, 22, 36, 23, 'K')          # a pan left on it


def sink(s):
    """a counter with a sink full of plates, three wide and two high; its upper row hangs on the wall"""
    c = s.paper(3, 2, 'kitchen')
    c.box(0, 9, 47, 17, 'K', 's').h_line(1, 46, 10, '*').box(12, 11, 34, 16, 'K', 'u')
    for x, y in ((20, 11), (26, 9), (21, 7), (28, 12)):
        oval(c, x, y, 6, 2.8, 'K')
        oval(c, x, y, 4.8, 1.8, '*')
    c.art(33, 1, [' KKKK ', 'KstttK', 'KtKKtK', 'KKKKtK', '   KtK', '   KtK', '   KtK', '   KtK'])
    c.box(0, 17, 47, 30, 'K', 't')
    for x in (2, 17, 32):
        c.box(x, 19, x + 13, 28, 'u', 't').h_line(x + 1, x + 12, 20, 's').rect(x + 5, 22, x + 8, 22, 'K')
    return c.box(17, 19, 30, 28, 'K', 'k')                          # one door is gone


def fridge(s):
    """open and empty, two wide and three high"""
    c = s.paper(2, 3, 'kitchen')
    c.box(1, 2, 20, 45, 'K', 's').box(3, 5, 18, 17, 'K', 'k').box(3, 20, 18, 42, 'K', 'k')
    for y in (11, 28, 35):
        c.h_line(4, 17, y, 't')
    c.rect(5, 25, 7, 27, 'r').rect(12, 32, 15, 34, 'y')
    shape(c, [(20, 20), (30, 24), (30, 46), (20, 42)], 't').v_line(27, 31, 36, 'K')
    return shape(c, [(20, 5), (30, 8), (30, 21), (20, 17)], 't').v_line(27, 12, 16, 'K').h_line(2, 19, 3, '*')


def kitchen_table(s):
    """steel, four wide and two high"""
    c = s.paper(4, 2, 'kitchen')
    for x in (3, 56):
        c.box(x, 18, x + 4, 30, 'K', 'u')
    c.box(8, 24, 55, 26, 'K', 'u').box(1, 4, 62, 18, 'K', 's').h_line(2, 61, 5, '*').rect(2, 15, 61, 17, 't')
    c.art(8, 0, ['  KKKKKKK  ', ' KtttttttK ', 'KKKKKKKKKKK', ' KsttttuuK ', ' KsttttuuK ', ' KsttttuuK ', '  KKKKKKK  '])
    return c.art(43, 7, ['      KKKK', '  KKKKrrrK', ' KsssKKKK ', 'KsssK     ', 'KKKK      '])


def bin_(s, shakes=False):
    """a green bin; the one that shakes stands askew, its lid is up, and something looks out"""
    c = s.paper(1, 2, 'trash')
    lean = lambda y: (20 - y) * .12 if shakes else 0
    c.fill(lambda x, y: 11 <= y <= 30 and abs(x - 7.5 - lean(y)) < 6.4 - (y - 11) * .06, lambda x, y: 'N' if x > 9 or x in (4, 7) else 'n')
    c.outline('K', box=(0, 11, 15, 31))
    if shakes:
        c.rect(3, 7, 13, 13, 'K').rect(5, 9, 6, 11, '*').rect(10, 9, 11, 11, '*')
        shape(c, [(1, 6), (13, 1), (15, 4), (2, 9)], 'n')
        c.v_line(0, 14, 18, 'K').v_line(15, 21, 25, 'K')
    else:
        c.box(1, 7, 14, 11, 'K', 'n').h_line(2, 13, 10, 'N').h_line(5, 10, 5, 'K').dot(5, 6, 'K').dot(10, 6, 'K').h_line(6, 9, 6, 'D')
    return c.fill(lambda x, y: abs(x - 7.5) + abs(y - 21) < 3.6, '*')


def bag(c, x, y, r, tone='kut'):
    """a full bag, tied at the top"""
    dark, main, light = tone
    oval(c, x, y, r, r * .85, 'K')
    oval(c, x, y, r - 1, r * .85 - 1, lambda i, j: dark if i - x + (j - y) * 1.3 > r * .5 else main)
    oval(c, x - r * .35, y - r * .28, r * .38, r * .24, light)
    return c.art(round(x) - 3, round(y - r * .85) - 4, ['KK  KK', 'KxKKxK', ' KxxK ', ' KxxK ', 'KxxxxK'], {'x': main})


def bags(s):
    """two wide, two high"""
    c = s.paper(2, 2, 'trash')
    bag(c, 22, 19, 9)
    bag(c, 10, 20, 10)
    return c.art(20, 25, ['KKKKK', 'KcrrK', 'KcrrK', 'KKKKK'])


def heap(s):
    """rubbish piled up, and something in it that looks back: six wide, five high"""
    c = s.paper(6, 5, 'trash')
    c.fill(lambda x, y: ((x - 47.5) / 45) ** 2 + ((y - 78) / 46) ** 2 < 1 and y < 78, 'K')
    c.rect(40, 26, 55, 50, 'K')
    for x, y, r in ((47, 18, 14), (31, 29, 14), (64, 29, 14), (17, 48, 14), (79, 48, 14), (36, 46, 12), (61, 46, 12), (12, 66, 12), (84, 66, 12), (29, 67, 13), (67, 67, 13)):
        bag(c, x, y, r)
    oval(c, 48, 57, 14, 10, 'K')                                    # the gap, and the eyes in it
    for x in (42, 54):
        oval(c, x, 56, 4, 4.6, '*').rect(x, 55, x + 1, 58, 'K')
    c.art(17, 30, [' KKKKK ', 'KrrrrrK', 'K**r**K', 'KrrrrrK', ' KKKKK '])          # a tin, a carton, a boot, a banana skin
    c.box(66, 33, 79, 41, 'K', 'l').h_line(67, 78, 36, 'm').rect(71, 34, 74, 40, '*')
    c.art(43, 69, ['    KKKK ', '   KmmmK ', '   KmmK  ', 'KKKKmmK  ', 'KmmmmmK  ', 'KKKKKKK  '])
    c.art(75, 57, ['  KK     ', ' KyK     ', ' KyyKKK  ', 'KyKyyyyK ', 'KK KKKyyK', '      KK '])
    return c.art(3, 73, [' KKKKK', 'KcccsK', ' KKKKK'])


def litter(s):
    """tins and paper on the floor, two wide and one high, walked over"""
    c = s.paper(2, 1, 'trash')
    return c.art(3, 3, [' KKKK ', 'K*ss*K', 'K*s**K', ' KKKK ']).art(14, 8, ['KKKKKKK', 'KsrrrsK', 'KKKKKKK']).art(23, 2, ['  KK ', ' KyyK', 'KyKyK', 'K  K '])


# in the cellar, and anywhere ----------------------------------------------------------------------------------------------------------------
def rubble(s):
    """fallen stones, three wide and two high"""
    c = s.paper(3, 2, 'cellar')
    for x, y, w, h in ((14, 3, 17, 14), (2, 11, 16, 12), (30, 9, 15, 13), (9, 18, 14, 12), (23, 15, 16, 15), (38, 22, 9, 8), (0, 24, 9, 7)):
        pts = [(x, y + h * .6), (x + w * .2, y + h * .1), (x + w * .65, y), (x + w, y + h * .45), (x + w * .9, y + h), (x + w * .1, y + h)]
        shape(c, pts, lambda i, j: 'a' if (i - x) + (j - y) * 1.6 < w * .55 else 'd' if j - y > h * .68 or i - x > w * .8 else 'c')
    return c


def grit(s):
    """crumbs of stone, one tile, walked over"""
    c = s.paper(1, 1, 'cellar')
    return c.art(2, 4, [' KK ', 'KabK', 'KKKK']).art(9, 9, [' KKK ', 'KabcK', 'KKKKK']).dot(5, 12, 'i').rect(11, 3, 12, 3, 'i')


def drums(s):
    """old drums in two rows, three wide and two high"""
    c = s.paper(3, 2, 'cellar')
    for x, y, t in ((9, 0, '*nnN'), (24, 0, 'arrR'), (1, 9, 'arrR'), (17, 9, '*nnN'), (32, 8, '*nnN')):
        cylinder(c, x, x + 13, y + 3, y + 20, t)
        oval(c, x + 6.5, y + 3, 6.8, 3, 'K')
        oval(c, x + 6.5, y + 3, 5.6, 2, t[1]).dot(x + 4, y + 3, 'K')
        c.h_line(x + 1, x + 12, y + 10, 'K').h_line(x + 1, x + 12, y + 11, t[0]).h_line(x + 1, x + 12, y + 20, 'K')
    return c


def beam(s):
    """beams that have come down, four wide and two high"""
    c = s.paper(4, 2, 'old')
    shape(c, [(24, 28), (30, 3), (36, 4), (31, 29)], 'm')
    shape(c, [(2, 20), (58, 3), (62, 10), (5, 28)], lambda x, y: 'l' if y < 23 - x * .3 else 'm')
    return shape(c, [(2, 20), (7, 18), (10, 27), (5, 28)], 'w')


def puddle(s):
    """two wide, two high, walked through"""
    c = s.paper(2, 2, 'cellar')
    r = lambda x, y: min(math.hypot((x - 13) / 12, (y - 14) / 9), math.hypot((x - 21) / 9.5, (y - 19) / 7.5))
    return c.fill(lambda x, y: r(x, y) < 1, 'N').fill(lambda x, y: r(x, y) < .86, 'n').h_line(7, 13, 11, '*').h_line(16, 20, 20, '*').h_line(9, 11, 13, '*')


def pit(s, bank, rim, edge):
    """the floor has given way: three wide, two high"""
    c = s.paper(3, 2, bank)
    jag = (0, 1, 2, 1, 0, 2, 3, 1, 0, 1, 1, 3, 2, 0, 1, 2, 0, 0, 1, 2, 1, 0, 0, 0)
    r = lambda x, y: math.hypot((x - 23.5) / 21, (y - 16) / 12.5) + .035 * jag[min(x, 47 - x) % 24] * (1 if y > 15 else .6)
    c.fill(lambda x, y: r(x, y) < 1.13, edge).fill(lambda x, y: r(x, y) < 1.02, 'K').fill(lambda x, y: r(x, y) < .97 and y < 11 - abs(x - 23) * .1, rim)
    return halves(c)


def cracked(s, k):
    """a spot where the tiles are broken, one tile, walked over"""
    c = s.paper(1, 1, 'paper')
    pts = ([(1, 3), (9, 1), (14, 7), (9, 14), (3, 11)], [(4, 1), (12, 4), (13, 13), (5, 12)])[k]
    shape(c, pts, 'q', 'i')
    return c.rect(6, 5, 8, 7, 'g').rect(7, 9, 9, 10, 'c')


def broken_column(s):
    """one wide, two high"""
    c = s.paper(1, 2, 'paper')
    top = lambda x: (9, 7, 6, 7, 10, 12, 11, 9, 10, 13)[max(0, min(9, x - 3))]
    cylinder(c, 3, 12, 6, 22, 'fffgh')
    c.fill(lambda x, y: y < top(x) and 2 < x < 13, 0)
    for x in range(3, 13):
        c.v_line(x, min(top(x), top(x + 1)), max(top(x), top(x + 1)), 'K')
    for a, y0, y1 in ((2, 22, 24), (0, 25, 29)):
        cylinder(c, a, 15 - a, y0, y1, 'fffgh')
        c.h_line(a + 1, 14 - a, y0, 'K').h_line(a + 1, 14 - a, y1, 'K')
    return c


# in the Scary House ----------------------------------------------------------------------------------------------------------------------------
def lone_chair(s, boards):
    """the last chair, seen from behind: it looks at the wall, and a light falls on it from above. Five wide, five high, the chair in its middle"""
    lit = s.paper(5, 5, 'boards')
    lit.fill(lambda x, y: y > 15, lambda x, y: boards(x % 16, y % 16))      # two pictures in one tile want the lower one whole
    oval(lit, 39.5, 49, 39, 30, lambda x, y: boards(x % 16, y % 16, 'v', 'f', 'g'))
    oval(lit, 39.5, 49, 31, 22, lambda x, y: boards(x % 16, y % 16, 'w', 'w', 'v'))
    c = s.paper(5, 5, 'old')
    for x in (26, 49):
        c.box(x, 50, x + 4, 66, 'K', 'm').v_line(x + 1, 51, 65, 'l')
    c.box(24, 44, 55, 52, 'K', 'm').h_line(25, 54, 45, 'l')
    shape(c, [(25, 46), (25, 14), (29, 8), (39.5, 4), (40, 4), (50, 8), (54, 14), (54, 46)], lambda x, y: 'l' if x < 28 else 'd' if x > 51 else 'm')
    shape(c, [(30, 41), (30, 16), (33, 12), (39.5, 10), (40, 10), (46, 12), (49, 16), (49, 41)], lambda x, y: 'R' if x > 45 or y > 38 else 'r')
    for y in range(17, 39, 7):
        for x in (35, 44):
            c.dot(x, y, 'y')
    oval(c, 39.5, 5, 3.4, 3.4, 'K')
    return [lit, oval(c, 39.5, 5, 2.4, 2.4, 'Y')]


def stopped_clock(s):
    """a tall clock that has stopped, one wide and three high"""
    c = s.paper(1, 3, 'old')
    shape(c, [(1, 8), (7, 1), (8, 1), (14, 8), (14, 45), (1, 45)], lambda x, y: 'l' if x < 4 else 'm')
    oval(c, 7.5, 12, 5.2, 5.2, 'K')
    oval(c, 7.5, 12, 4.2, 4.2, 'w').v_line(7, 9, 12, 'K').h_line(7, 10, 12, 'K')
    c.box(4, 20, 11, 36, 'K', 'd').v_line(8, 21, 28, 'Y')
    return oval(c, 6.5, 30, 2.4, 2.4, 'Y').h_line(2, 13, 39, 'd').h_line(2, 13, 40, 'l')


def cold_hearth(s):
    """no fire in it for years, three wide and three high"""
    c = s.paper(3, 3, 'boards')
    c.fill(lambda x, y: 6 <= x <= 41 and y < 12, lambda x, y: f.rubble(x + 5, y + 4, 'sabcd')).v_line(6, 0, 11, 'K').v_line(41, 0, 11, 'K')
    c.fill(lambda x, y: 3 <= x <= 44 and 16 <= y < 43, lambda x, y: f.rubble(x, y, 'sabcd')).box(1, 10, 46, 16, 'K', 'a').h_line(2, 45, 11, 's').h_line(2, 45, 12, 's')
    c.v_line(3, 16, 43, 'K').v_line(44, 16, 43, 'K').h_line(3, 44, 43, 'K')
    c.fill(lambda x, y: abs(x - 23.5) < 13 - max(0, 24 - y) * 1.2 and 20 <= y <= 42, 'K')
    c.fill(lambda x, y: abs(x - 23.5) < 11 and 38 + abs(x - 23.5) * .2 < y <= 42, 'b')
    for p in ([(15, 40), (27, 36)], [(20, 36), (32, 40)]):
        stroke(c, p, 1.6, 'h')
    c.box(1, 43, 46, 46, 'K', 'b').h_line(2, 45, 44, 'a')
    return c.art(9, 3, [' KK ', 'KyyK', 'K**K', 'K**K', 'K*sK', 'K*sK', 'KKKK'])


def dust_sheet(s):
    """furniture under a white sheet, two wide and two high"""
    c = s.paper(2, 2, 'boards')
    shape(c, [(5, 9), (9, 3), (15, 5), (22, 2), (27, 8), (28, 22), (31, 29), (25, 27), (20, 30), (14, 27), (8, 30), (0, 28), (4, 20)], lambda x, y: 's' if x > 22 else '*')
    for x0, x1 in ((8, 5), (14, 13), (20, 21)):
        c.fill(lambda x, y: 12 < y < 27 and x == round(x0 + (x1 - x0) * (y - 12) / 15), 's')
    return c
