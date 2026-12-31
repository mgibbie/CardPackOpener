"""What stands in the houses of GALAR (homes.py). What stands against a wall is three rows high: two of wall, one of floor."""
import math

import furniture as f
from galar_inside import WAY, ball, books, ellipse, line, polygon, slab
from rooms import stairwell


# ------------------------------------------------------------------------------------------------ by the wall

def kettle_hearth(s):
    c = s.paper(3, 3, 'stone')
    c.paste(f.hearth(), 0, 0)
    c.v_line(23, 17, 24, 'K').v_line(24, 17, 24, 'd')
    ellipse(c, 23.5, 29, 6.4, 5, lambda x, y, d: 'K' if d > .82 else 'a' if x < -2 and y < -1 else 'j' if x + y > 3 else 'h')
    c.rect(20, 22, 27, 23, 'K').h_line(21, 26, 23, 'c').rect(22, 21, 25, 21, 'K')
    return c.art(29, 25, [' KKK', 'KaK ', 'KhK ', 'KK  '])


def stove(s):
    """an iron stove with its pipe, a pan on it"""
    c = s.paper(2, 3, 'stone')
    c.box(13, 0, 19, 14, 'K', 'j').v_line(14, 0, 13, 'c').v_line(15, 0, 13, 'h').box(12, 6, 20, 8, 'K', 'h')
    slab(c, 3, 18, 28, 42, 'c', 'j', 'e', 'K')
    slab(c, 1, 14, 30, 19, 'a', 'c', 'h', 'K')
    c.box(8, 23, 23, 35, 'K', 'k')
    for x in range(9, 23):
        h = 5 + 4 * abs(math.sin(x * .95)) + (x in (15, 16)) * 2
        for y in range(35 - int(h), 35):
            c.dot(x, y, '*' if y > 32 and 12 < x < 19 else 'Y' if 35 - y < h * .55 else 'F' if 35 - y < h - 1.4 else 'R')
    for x in (12, 16, 20):
        c.v_line(x, 23, 35, 'K')
    c.h_line(9, 22, 39, 'K').h_line(9, 22, 38, 'b').rect(4, 43, 7, 45, 'K').rect(24, 43, 27, 45, 'K')
    return c.art(3, 7, ['  KKKKKK  ', ' KCYCCCCK ', 'KKCCCCCRKK', ' KCCCCCRK ', ' KCCCCRRK ', '  KKKKKK  ']).art(22, 10, [' KKK  ', 'KaaKK ', 'KabK K', ' KKKK '])


def crooked_beam(s):
    """old beams that have sagged: six wide, two high"""
    c = s.paper(6, 2, 'oak')

    def beam(points, w):
        for grow, up, tone in ((1, 0, 'K'), (0, 0, 'd'), (-1.2, 1, 'm')):
            for (x0, y0), (x1, y1) in zip(points, points[1:]):
                line(c, x0, y0 - up, x1, y1 - up, w + grow, tone)
    beam([(16, 30), (22, 20), (33, 12), (46, 9)], 2.2)
    beam([(80, 30), (75, 20), (64, 13), (50, 9)], 2.2)
    beam([(9, 27), (11, 16), (7, 6)], 2.8)
    beam([(87, 27), (84, 15), (88, 6)], 2.8)
    beam([(0, 4), (20, 5), (38, 8), (57, 9), (76, 6), (95, 4)], 3)
    for x, y in ((9, 5), (47, 9), (86, 5)):
        c.rect(x, y, x + 1, y + 1, 'K')
    return c.rect(0, 0, 95, 1, 'K').h_line(0, 95, 27, 'K').rect(0, 28, 95, 30, 'd').h_line(0, 95, 28, 'm').h_line(0, 95, 31, 'K')


def bookcase(s):
    c = s.paper(2, 3, 'oak')
    slab(c, 1, 3, 30, 43, 'l', 'm', 'd', 'K')
    for k, y in enumerate((6, 18, 30)):
        c.rect(4, y, 27, y + 10, 'k')
        if k != 1:
            books(c, 4, 27, y + 9, 9, 7 + k, [('r', 'R'), ('g', 'G'), ('o', 'd'), ('w', 'v'), ('l', 'm')], 'k')
        c.h_line(4, 27, y + 10, 'l')
    books(c, 4, 15, 27, 9, 21, [('r', 'R'), ('g', 'G'), ('w', 'v')], 'k')
    return c.art(18, 19, ['  rr r ', ' ryrRr ', '  rRR  ', '  vD   ', ' KvvvK ', ' KvgvK ', ' KvgGK ', '  vvv  '])


def dresser(s):
    """a dresser with plates on their edge and cups on hooks"""
    c = s.paper(2, 3, 'oak')
    slab(c, 2, 2, 29, 26, 'l', 'm', 'd', 'K')
    c.rect(5, 5, 26, 24, 'D').h_line(4, 27, 14, 'l').h_line(4, 27, 15, 'd')
    for x in (8, 16, 23):
        ellipse(c, x, 10, 3.4, 4, lambda a, b, d: 'v' if d > .7 else '*')
        c.dot(x, 10, 'r')
    for x, a in ((7, 'r'), (13, 'y'), (19, 'g'), (25, 'r')):
        c.rect(x - 1, 19, x + 1, 22, a).dot(x, 17, 'g').dot(x + 1, 22, 'v')
    slab(c, 0, 25, 31, 43, 'l', 'm', 'd', 'K')
    return c.rect(1, 26, 30, 27, 'l').h_line(1, 30, 28, 'K').box(3, 31, 14, 40, 'd').box(17, 31, 28, 40, 'd').rect(12, 35, 13, 36, 'y').rect(18, 35, 19, 36, 'y')


def kitchen(s):
    """a row of cupboards with a sink and a cooker, a window and pans above; four wide"""
    c = s.paper(4, 3, 'home')
    c.box(2, 3, 29, 20, 'K', 'w').rect(4, 5, 27, 18, 'b').fill(lambda x, y: 4 <= x <= 27 and 12 + math.sin(x * .4) * 1.5 < y <= 18, 'n').v_line(15, 5, 18, 'w').v_line(16, 5, 18, 'w')
    for x in list(range(4, 9)) + list(range(23, 28)):
        c.v_line(x, 5, 12 - abs(x - (6 if x < 12 else 25)), 'r' if x % 2 else '*')
    c.box(0, 24, 63, 45, 'K', '*').rect(1, 25, 62, 28, 'w').h_line(1, 62, 28, 'g').h_line(1, 62, 29, 'K')
    c.box(8, 25, 23, 27, 'g', 'b').art(14, 19, [' KKKK', ' KwgK', ' Kw  ', ' Kw  ', 'KKwK ', 'KwwK '])
    for x in (2, 17):
        c.box(x, 31, x + 12, 42, 'g', '*').rect(x + 9, 35, x + 10, 37, 'K')
    c.box(33, 23, 62, 45, 'K', 'g').rect(34, 24, 61, 27, 'k').h_line(34, 61, 28, 'K').box(36, 33, 59, 42, 'K', 'k').rect(38, 35, 57, 40, 'O').rect(40, 37, 55, 40, 'o').h_line(37, 58, 31, 'w')
    for x in (36, 42, 53, 59):
        c.dot(x, 30, 'r').dot(x + 1, 30, 'r')
    c.art(36, 14, ['   KKKKK    ', ' KKKwKKKK   ', 'KrrrrrrrRK  ', 'KKKKKKKKKKKK', 'KryrrrrrRKKK', 'KryrrrrrRK  ', 'KrrrrrrRRK  ', 'KrrrrrRRRK  ', ' KKKKKKKK   '])
    c.art(51, 19, [' KKKKKK ', 'KgwggggK', 'KgggggkK', ' KKKKKK '])
    c.h_line(34, 62, 5, 'K').h_line(34, 62, 4, 't')
    for x, r in ((39, 3.4), (48, 3), (57, 2.5)):
        c.v_line(x, 5, 7, 'K')
        ellipse(c, x + .5, 10, r, r, lambda a, b, d: 'K' if d > .75 else 'o' if a + b < 0 else 'O')
    return c


def trophy(c, x, y, big=False):
    if big:
        return c.art(x, y, ['  KKKKKKKKKKKK  ', ' KKyyyyyyyYYYKK ', 'KYKy*yyyyYYYKYK ', 'K KyyyKKKYYYK K ', 'KYKyyKr*rKYYKYK ', ' KKyyKrrrKYYKK  ', '  KKyyKKKYYKK   ', '   KyyyYYYYK    ', '    KyyYYYK     ', '     KKYKK      ',
                            '      KYK       ', '     KyYYK      ', '    KKKKKKK     ', '   KttttttOK    ', '   KKKKKKKKK    '])
    return c.art(x, y, [' KKKKKKKK ', 'KKyyyyYYKK', 'K Ky*yYK K', 'KKKyyyYKKK', '  KyyYYK  ', '   KyYK   ', '    KK    ', '   KyYK   ', '  KyYYYK  ', '  KKKKKK  '])


def shield(c, x, y):
    return c.art(x, y, [' KKKKKKKK ', 'KwwwwwwggK', 'Kw*rrrRwgK', 'Kw*r*rRwgK', 'KwrrrrRwgK', 'KwwrrRwggK', ' KwwRwggK ', '  KwwggK  ', '   KwgK   ', '    KK    '])


def wall_of_cups(s):
    """six wide: two long shelves of cups and shields, the greatest cup in the light in the middle"""
    c = s.paper(6, 3, 'home')
    c.box(0, 1, 95, 44, 'K', 't').box(2, 3, 93, 30, 'K', 'B').h_line(1, 94, 2, 'O')
    c.fill(lambda x, y: 36 <= x <= 59 and 4 <= y <= 29 and abs(x - 47.5) < 5 + (y - 3) * .36, 'b')
    for y in (15, 29):
        for a, b in ((3, 35), (60, 92)):
            c.h_line(a, b, y, 'Y').h_line(a, b, y + 1, 'K')
    for k, x in enumerate((4, 14, 25)):
        above, below = (shield, trophy) if k == 1 else (trophy, shield if k == 0 else trophy)
        for at in (x, 86 - x):
            above(c, at, 5), below(c, at, 19)
    trophy(c, 40, 11, True)
    c.rect(38, 26, 57, 29, 'Y').h_line(38, 57, 26, 'y').box(37, 25, 58, 30, 'K')
    for x in (3, 26, 49, 72):
        c.box(x, 33, x + 20, 42, 'K', 'O').h_line(x + 1, x + 19, 34, 'o').rect(x + 9, 37, x + 11, 38, 'Y')
    return c


def caps(s):
    """caps on two rows of hooks, each from another place"""
    c = s.paper(4, 2, 'home')
    c.box(0, 2, 63, 29, 'K', 'O').h_line(1, 62, 3, 'o').h_line(1, 62, 28, 't')
    pic = ['   KKKKK   ', '  KxxxXXK  ', ' KxxmmmXXK ', ' Kxxm*mXXK ', 'KKKxmmmXXKK', 'KxxxxxxxXXK', ' KKKKKKKKK ']
    for i, (a, b, m) in enumerate([('r', 'R', '*'), ('b', 'B', 'y'), ('k', 'K', 'r'), ('n', 'B', '*'), ('y', 'Y', 'r'), ('w', 'g', 'B'), ('o', 'O', 'k'), ('B', 'k', '*')]):
        x, y = 4 + i % 4 * 15, 6 + i // 4 * 12
        c.rect(x + 5, y - 2, x + 6, y, 'y').art(x, y, pic, {'x': a, 'X': b, 'm': m})
    return c


def window(s, snow=False):
    c = s.paper(2, 2, 'home')
    c.box(3, 4, 28, 25, 'K', '*').rect(6, 7, 25, 22, 'b').fill(lambda x, y: 6 <= x <= 25 and 17 - math.sin(x * .33) * 2 < y <= 22, 'n')
    if snow:                                                    # where it is always winter: white hills, a fir, a few flakes
        hill = lambda x: 16 - math.sin(x * .33) * 2
        c.fill(lambda x, y: 6 <= x <= 25 and hill(x) < y <= 22, lambda x, y: '*' if y < hill(x) + 2 else 'w')
        c.h_line(20, 21, 15, 'n').h_line(19, 22, 17, 'n').h_line(20, 21, 16, 'n').h_line(18, 23, 19, 'n').h_line(19, 22, 18, 'n').v_line(20, 20, 21, 't')
        for x, y in ((12, 9), (19, 8), (13, 12), (21, 11), (18, 12), (11, 11)):
            c.dot(x, y, '*')
    c.rect(15, 7, 16, 22, '*').h_line(6, 25, 14, '*').box(1, 25, 30, 28, 'K', 'w')
    for k in range(6):
        for x in (4 + k, 27 - k):
            c.v_line(x, 5, 19 - k * 2, 'R' if k % 3 == 2 else 'r')
    return c.box(0, 2, 31, 5, 'K', 'Y').h_line(1, 30, 3, 'y')


def telly(s):
    """a big flat screen on a low cupboard, a match on it; three wide"""
    c = s.paper(3, 3, 'home')
    c.box(2, 4, 45, 28, 'K', 'k').box(4, 6, 43, 25, 'K', 'n').rect(5, 7, 42, 13, 'b')
    ellipse(c, 23.5, 19, 11, 3.6, lambda a, b, d: '*' if d > .76 else 'n')
    c.h_line(5, 12, 19, '*').h_line(35, 42, 19, '*')
    c.art(12, 9, [' KKK ', 'KrrRK', 'KrrRK', 'KrrRK', 'KKKKK']).art(30, 10, ['  KK  ', ' KyyK ', 'KyyYYK', 'KyYYYK', ' KKKK '])
    c.box(0, 31, 47, 43, 'K', 't').rect(1, 32, 46, 33, 'O').h_line(1, 46, 34, 'K').box(4, 36, 17, 41, 'K', 'k').box(30, 36, 43, 41, 'K', 'O').rect(20, 36, 27, 40, 'O')
    return c.rect(20, 29, 27, 31, 'K').dot(6, 38, 'n').rect(9, 38, 14, 39, 'g')


def face(c, cx, cy, wide=5):
    """the look of a machine with somebody in it: two bright eyes and a jagged grin"""
    for d in (-wide, wide):
        ellipse(c, cx + d, cy, 3, 3.4, lambda a, b, r: 'K' if r > .72 else 'b' if b < 0 else '*')
    return c.art(int(cx - 4), int(cy + 5), ['K K K K K', 'KKKKKKKKK', ' K*K*K*K '])


def fridge(s):
    c = s.paper(2, 3, 'home')
    slab(c, 3, 2, 28, 43, 'y', 'o', 'O', 'K')
    c.h_line(4, 27, 17, 'K').h_line(4, 27, 18, 'y').box(24, 7, 26, 14, 'K', 'w').box(24, 21, 26, 29, 'K', 'w')
    face(c, 13, 25)
    c.rect(6, 5, 11, 10, 'b').box(5, 4, 12, 11, 'K').h_line(6, 11, 6, '*')
    for x, flip in ((0, False), (29, True)):
        c.art(x, 20, ['bbb', ' bb', 'bb ', 'b* ', ' bb'], flip=flip)
    return c.rect(5, 44, 9, 45, 'K').rect(22, 44, 26, 45, 'K')


def fan(s):
    c = s.paper(2, 3, 'home')
    c.box(13, 28, 18, 40, 'K', 'o').box(6, 39, 25, 45, 'K', 'O').h_line(7, 24, 40, 'o')
    ellipse(c, 15.5, 16, 14.6, 14.6, lambda a, b, d: 'K' if d > .93 else 'y' if d > .84 else 'K' if d > .78 else 'g' if (math.atan2(b, a) * 3 / math.pi + d * .7) % 1 < .45 else 'w')
    ball(c, 15.5, 16, 8.2, 'yoO', 'K')
    return face(c, 15, 14, 4)


def mower(s):
    c = s.paper(2, 2, 'home')
    line(c, 4, 2, 12, 14, 1.8, 'K'), line(c, 4, 2, 12, 14, .8, 'w')
    c.box(0, 0, 8, 3, 'K', 'r')
    polygon(c, [(3, 26), (5, 14), (12, 9), (24, 9), (31, 17), (31, 26)], 'K')
    polygon(c, [(4, 25), (6, 15), (12, 10), (24, 10), (30, 17), (30, 25)], 'o')
    c.h_line(12, 23, 10, 'y').rect(5, 23, 29, 25, 'O')
    face(c, 17, 14, 4)
    for x in (7, 25):
        ellipse(c, x, 27, 4.2, 4.2, lambda a, b, d: 'k' if d > .55 else 'w')
    return c.art(12, 27, ['n n n n n', 'nnnnnnnnn', 'nnnnnnnnn', ' nnnnnnn '])


SIGNS = [['  y y  ', 'y yyy y', ' yYYYy ', 'yyYYYyy', ' yYYYy ', 'y yyy y', '  y y  '], ['  www  ', ' wwwww ', 'wwwwwww', '       ', 'b b b b', ' b b b ', 'b b b  '],
         [' oooooo', 'o      ', 'ooooo  ', '     o ', ' oooooo', 'o      ', 'oooo   '], ['   b   ', 'b  b  b', ' b b b ', 'bbb*bbb', ' b b b ', 'b  b  b', '   b   ']]


def weather_stones(s):
    """four stones on a shelf of their own under their pictures: heat, rain, sand and hail"""
    c = s.paper(4, 3, 'home')
    slab(c, 1, 27, 62, 43, 'o', 't', 'k', 'K')
    c.rect(2, 28, 61, 30, 'O').h_line(2, 61, 28, 'o').h_line(2, 61, 31, 'K')
    for k in range(4):
        x = 2 + k * 15
        c.box(x, 3, x + 13, 14, 'K', 'B' if k in (1, 3) else 'R' if k == 0 else 't').art(x + 3, 5, SIGNS[k])
        c.box(x, 32, x + 13, 40, 'K', 'O')
    ball(c, 8.5, 22, 7, 'yorR', 'K')
    c.dot(7, 21, '*').dot(6, 24, 'y').dot(11, 20, 'R').dot(12, 24, 'o')
    ball(c, 23.5, 23, 6.6, '*bbB', 'K')
    polygon(c, [(31, 29), (32, 21), (35, 17), (41, 16), (45, 21), (45, 29)], 'K')
    polygon(c, [(32, 28), (33, 21), (36, 18), (40, 17), (44, 22), (44, 28)], lambda x, y: 'y' if x + y < 56 else 'Y' if x + y < 67 else 'O')
    c.h_line(34, 43, 24, 'O')
    polygon(c, [(46, 29), (48, 20), (51, 23), (54, 14), (57, 22), (60, 18), (61, 29)], 'K')
    return polygon(c, [(47, 28), (49, 22), (51, 25), (54, 16), (57, 24), (59, 21), (60, 28)], lambda x, y: '*' if x % 7 < 2 else 'b' if x % 7 < 5 else 'B')


def loudspeakers(s):
    """a stack of loudspeakers with an amplifier on top; three wide"""
    c = s.paper(3, 3, 'home')
    slab(c, 1, 14, 46, 45, 'g', 'k', 'K', 'K')
    for x in (12.5, 35):
        ellipse(c, x, 30, 9.4, 9.4, lambda a, b, d: 'g' if d > .9 else 'K' if d > .8 else 'k' if d > .4 else 'w' if a + b < 0 else 'g')
    for x in (6, 19, 28, 41):
        ellipse(c, x, 18, 2.6, 2.4, lambda a, b, d: 'g' if d > .6 else 'K')
    slab(c, 5, 1, 42, 14, 'w', 'k', 'K', 'K')
    c.rect(7, 3, 40, 6, 'g').h_line(7, 40, 4, 'w')
    for k in range(6):
        c.rect(9 + k * 5, 9, 11 + k * 5, 11, 'y' if k != 4 else 'n').dot(10 + k * 5, 9, 'r')
    return c.rect(38, 9, 39, 10, 'r')


def guitar(s):
    """a guitar on its stand"""
    c = s.paper(1, 3, 'home')
    c.rect(6, 3, 9, 24, 'K').rect(7, 4, 8, 24, 't').box(5, 1, 10, 6, 'K', 'R').dot(4, 2, 'w').dot(4, 4, 'w').dot(11, 2, 'w').dot(11, 4, 'w')
    polygon(c, [(1, 22), (4, 26), (6, 24), (10, 24), (13, 20), (13, 28), (12, 31), (15, 37), (12, 42), (3, 42), (0, 37), (3, 31)], 'K')
    polygon(c, [(2.5, 24), (4, 27.5), (6, 25.5), (10, 25.5), (12, 23), (12, 28), (11, 31), (13.6, 37), (11.5, 41), (3.5, 41), (1.4, 37), (4, 31)], lambda x, y: 'r' if x + y < 45 else 'R')
    return c.rect(7, 25, 8, 38, 'w').rect(5, 32, 10, 33, 'K').rect(5, 38, 10, 38, 'g').rect(2, 43, 4, 45, 'K').rect(11, 43, 13, 45, 'K')


def healing_stove(s):
    """the great stove of the rented room: red tiles, a glowing door, a bench of warm tiles on both sides; four wide"""
    c = s.paper(4, 3, 'stone')
    c.box(26, 0, 37, 8, 'K', 'j').v_line(27, 0, 8, 'c').v_line(28, 0, 8, 'h')
    slab(c, 14, 6, 49, 42, 'F', 'R', 'e', 'K')
    slab(c, 11, 4, 52, 9, 'a', 'C', 'e', 'K')
    for y in range(11, 42, 6):
        c.h_line(15, 48, y, 'e')
        for x in range(16 + (y // 6 % 2) * 4, 49, 8):
            c.v_line(x, y + 1, min(41, y + 5), 'e')

    def door(m):
        return lambda x, y: 20 + m <= x <= 43 - m and 15 + m <= y <= 37 - m and (y > 26 or (x - 31.5) ** 2 + (y - 26) ** 2 <= (11.6 - m) ** 2)

    def glow(x, y):
        d = math.hypot((x - 31.5) * .9, (y - 32) * .8) + math.sin(x * 1.3) * .8
        return '*' if d < 3.6 else 'Y' if d < 6.2 else 'F' if d < 8.6 else 'R'
    c.fill(door(0), 'K').fill(door(1), 'a').fill(door(2), 'c').fill(door(3), 'K').fill(door(4), glow)
    c.box(19, 38, 44, 41, 'K', 'C').h_line(20, 43, 39, 'Y')
    for a, b in ((0, 13), (50, 63)):
        slab(c, a, 28, b, 42, 'F', 'R', 'e', 'K')
        c.rect(a + 1, 29, b - 1, 31, 'C').h_line(a + 1, b - 1, 29, 'Y').h_line(a, b, 32, 'K').h_line(a + 1, b - 1, 37, 'e').v_line(a + 6, 33, 41, 'e')
    c.rect(2, 43, 61, 44, 'K')
    return c.art(1, 21, ['   KKK    ', '  KKaKK   ', ' KaaaaaK  ', 'KaabbbbKKK', 'KabbbccKbK', 'KbbbccdKK ', ' KKKKKKK  '])


def bed(s, carved=False):
    c = s.paper(2, 3, 'oak')
    c.box(2, 0, 29, 10, 'K', 'm').h_line(3, 28, 1, 'l').h_line(3, 28, 5, 'd').box(2, 8, 29, 44, 'K', 'w')
    if not carved:
        c.box(6, 10, 25, 18, 'v', '*')
    c.fill(lambda x, y: 3 <= x <= 28 and 23 <= y <= 41, lambda x, y: 'y' if (x % 8, y % 8) in ((3, 3), (4, 3), (3, 4), (4, 4)) else 'R' if x % 8 == 7 or y % 8 == 7 else 'r')
    c.rect(3, 19, 28, 22, '*').h_line(3, 28, 22, 'v').h_line(3, 28, 23, 'R').box(2, 41, 29, 45, 'K', 'm').h_line(3, 28, 42, 'l')
    if carved:                                                       # a big round head of old wood with two branching horns, on the pillow's place
        for d in (-1, 1):
            horn = [(4, 6), (7, 0), (11, -2), (10, 2), (14, 2), (11.5, 6), (13.5, 10), (8, 10)]
            polygon(c, [(15.5 + d * a, 4 + b) for a, b in horn], 'K')
            polygon(c, [(15.5 + d * (a * .84 + 1), 4.4 + b * .8 + .6) for a, b in horn], 'l' if d < 0 else 'm')
        ellipse(c, 15.5, 13, 8.6, 7.4, lambda a, b, r: 'K' if r > .87 else 'l' if a + b * 1.3 < -4 else 'm' if a + b < 5 else 'd')
        c.rect(11, 12, 12, 14, 'K').rect(19, 12, 20, 14, 'K').h_line(14, 17, 17, 'K').h_line(13, 18, 8, 'd').rect(15, 9, 16, 10, 'd')
    return c


def clock(s):
    c = s.paper(1, 2, 'home')
    c.box(3, 14, 12, 28, 'K', 't').v_line(4, 15, 27, 'O').rect(6, 17, 9, 26, 'k').v_line(7, 17, 22, 'Y').rect(6, 22, 9, 25, 'Y').dot(7, 23, 'y')
    ellipse(c, 7.5, 8, 7.4, 7.2, lambda a, b, d: 'K' if d > .88 else 'O' if d > .72 else '*')
    return c.v_line(7, 4, 8, 'K').h_line(7, 10, 8, 'K')


# ------------------------------------------------------------------------------------------------ on the floor

def basket(s):
    """a dog's basket with a cushion and a bone, two wide"""
    c = s.paper(2, 2, 'oak')
    ellipse(c, 15.5, 17, 15, 11.5, lambda a, b, d: 'K' if d > .93 else 'l' if int(a * 3 + b) // 3 % 2 else 'm')
    ellipse(c, 15.5, 13.6, 12.4, 8, lambda a, b, d: 'K' if d > .91 else 'D' if b < -4 else 'R' if int(a + b) % 6 < 1 or int(a - b) % 6 < 1 else 'r')
    ellipse(c, 15.5, 22.5, 6.6, 4.4, lambda a, b, d: ('K' if b > 0 else 'r') if d > .8 else 'R' if b > 1 else 'r')
    return c.art(10, 10, [' **      ** ', '****    ****', ' **********v', '***vvvvvv***', ' vv      vv '])


def table(s, w=2):
    """a table with a checked cloth, a pot of tea and cups"""
    c = s.paper(w, 2, 'oak')
    e = w * 16 - 1
    for x in (3, e - 5):
        c.box(x, 22, x + 2, 30, 'K', 'd')
    c.box(0, 3, e, 26, 'K', 'w').rect(1, 21, e - 1, 25, 'v').h_line(1, e - 1, 20, 'v')
    for x in range(4, e, 8):
        c.v_line(x, 4, 25, 'r')
    for y in (7, 15):
        c.h_line(1, e - 1, y, 'r')
    c.art(w * 8 - 6, 6, ['    KK      ', ' KKKKKKKK  K', 'KKggggGGKKKK', 'K KggggGKGK ', 'KKKgggGGKK  ', '  KKKKKK    '])
    for x in (3, e - 8):
        c.art(x, 14, [' KKK ', 'K***K', 'Kv*vK', ' KKK '])
    return c


def family_table(s):
    """a long table laid for a whole family, six wide"""
    c = s.paper(6, 2, 'oak')
    for x in (3, 88):
        c.box(x, 20, x + 4, 31, 'K', 'd').v_line(x + 1, 21, 30, 'm')
    c.box(0, 2, 95, 24, 'K', 'l').h_line(1, 94, 8, 'm').h_line(1, 94, 14, 'm').rect(1, 20, 94, 23, 'm').h_line(1, 94, 19, 'd')
    for x in (8, 24, 71, 87):
        for y in (7, 14.5):
            ellipse(c, x + .5, y, 5.4, 3.3, lambda a, b, d: 'K' if d > .82 else 'v' if d > .5 else '*')
            c.rect(x - 1, int(y) - 1, x + 2, int(y), 'o')
    ellipse(c, 47.5, 11, 13, 6.6, lambda a, b, d: 'K' if d > .88 else '*' if d > .72 else 'v')
    ellipse(c, 47.5, 8.6, 9, 5.6, lambda a, b, d: 'K' if d > .85 else 'l' if a + b < -4 else 'o' if a + b < 4 else 'm')
    for x in (43, 47, 51):
        c.v_line(x, 6, 9, 'd')
    return c.art(33, 4, ['KKK', 'KyK', 'KoK', 'KoK', 'KKK']).art(60, 4, ['KKK', 'KyK', 'KoK', 'KoK', 'KKK'])


def chair(s, side):
    c = s.paper(1, 1, 'oak')
    if side == 'away':
        return c.box(3, 1, 12, 13, 'K', 'm').h_line(4, 11, 2, 'l').v_line(6, 4, 12, 'd').v_line(9, 4, 12, 'd').rect(3, 14, 4, 15, 'K').rect(11, 14, 12, 15, 'K')
    c.box(2, 5, 13, 11, 'K', 'r').h_line(3, 12, 6, 'o').rect(3, 12, 4, 15, 'K').rect(11, 12, 12, 15, 'K').h_line(3, 12, 10, 'R').box(1, 0, 4, 12, 'K', 'm').v_line(2, 1, 11, 'l')
    if side == 'left':
        c.px = c.px[:, ::-1].copy()
    return c


def suitcase(s):
    """a red suitcase full of labels from far away"""
    c = s.paper(2, 2, 'home')
    c.box(11, 3, 20, 9, 'K', 't').rect(13, 5, 18, 9, 0)
    slab(c, 1, 8, 30, 29, 'o', 'r', 'R', 'K')
    for x in (6, 24):
        c.rect(x, 9, x + 2, 28, 'O').v_line(x, 9, 28, 'Y').rect(x, 17, x + 2, 19, 'y')
    c.art(10, 11, ['yyyyyy', 'yBBBBy', 'yBnnBy', 'yBBnBy', 'yyyyyy']).art(17, 13, [' *** ', '*bbb*', '*b*b*', '*bbb*', ' *** ']).art(10, 19, ['wwwww', 'wrrrw', 'wwwww']).art(16, 20, ['nnnnnnn', 'n*****n', 'n*rrr*n', 'n*****n', 'nnnnnnn'])
    return c.rect(2, 29, 5, 31, 'K').rect(26, 29, 29, 31, 'K')


def sofa(s):
    c = s.paper(3, 2, 'home')
    c.box(3, 2, 44, 18, 'K', 'B').rect(4, 3, 43, 4, 'b').v_line(23, 5, 14, 'K')
    for a, b in ((6, 23), (23, 41)):
        c.box(a, 14, b, 22, 'K', 'b').h_line(a + 1, b - 1, 21, 'B')
    c.rect(4, 22, 43, 27, 'B').box(3, 22, 44, 28, 'K')
    for x in (0, 39):
        c.box(x, 8, x + 8, 28, 'K', 'B').rect(x + 1, 9, x + 7, 11, 'b').rect(x + 2, 29, x + 5, 30, 'K')
    return c.box(10, 7, 19, 16, 'K', 'y').rect(12, 9, 17, 14, 'Y').h_line(12, 17, 11, 'y')


def low_table(s):
    c = s.paper(2, 1, 'oak')
    c.box(2, 9, 4, 15, 'K', 'd').box(27, 9, 29, 15, 'K', 'd').box(0, 1, 31, 11, 'K', 'l').h_line(1, 30, 9, 'm').h_line(1, 30, 10, 'd')
    return c.art(5, 2, ['KKKKKKKKKK', 'Kwww*wwwvK', 'Kwvv*vvwvK', 'Kwww*wwwvK', 'KKKKKKKKKK']).art(20, 2, [' KKKK ', 'KrrRKK', 'KrrRKK', ' KKKK '])


def pot_plant(s):
    c = s.paper(1, 2, 'home')
    c.art(0, 0, ['      KKK       ', '  KK KnnnK KK   ', ' KnnKnnBnKnnK   ', ' KnnnKnBKnnnnK  ', 'K KnnnKnKnnBKKK ', 'KnKKnBnKnnKKnnnK', 'KnnnKnnnnBKnnnnK', ' KnnnnBnnKnnnKK ', '  KKnnnnBnnKK   ', '    KKnnnKK     ', '      KnK       '])
    return c.box(2, 14, 13, 18, 'K', 'o').box(3, 18, 12, 29, 'K', 'o').rect(10, 19, 11, 28, 'O').rect(6, 11, 8, 13, 'B')


def umbrella(s):
    """an umbrella put up to dry, two by two"""
    c = s.paper(2, 2, 'home')
    line(c, 15, 12, 19, 29, 1.6, 'K')
    line(c, 15, 12, 19, 29, .6, 'y')
    r = lambda y: math.sqrt(max(1, 1 - ((y - 17) / 16) ** 2)) if y < 1 else math.sqrt(max(.02, 1 - ((y - 17) / 16) ** 2)) * 14.5

    def dome(x, y):
        return abs(x - 15.5) <= r(y) and y < 17.6 + 2 * math.cos((x - 15.5) * 1.3)

    def panel(x, y):
        u = (x - 15.5) / r(y)
        k = 0 if u < -.62 else 1 if u < -.2 else 2 if u < .2 else 3 if u < .62 else 4
        return 'ryrYR'[k]
    c.fill(dome, panel).outline('K', box=(0, 0, 31, 21))
    return c.rect(15, 0, 16, 2, 'K')


def microphone(s):
    c = s.paper(1, 2, 'home')
    c.v_line(7, 8, 28, 'K').v_line(8, 8, 28, 'g')
    ellipse(c, 7.5, 29, 6.4, 2.4, lambda a, b, d: 'K' if d > .7 else 'g')
    return c.art(3, 0, ['  KKKK  ', ' KwwggK ', 'KwgwggK ', 'KgwgggK ', 'KwgggkK ', ' KggkK  ', '  KKKK  ', '   KK   '])


def parcels(s):
    """parcels waiting to be brought round, two by two"""
    c = s.paper(2, 2, 'oak')
    return c.paste(f.crates(), 0, 0)


def common(s, looks, rugs):
    """what every house has: stairs, table and chairs, a sofa, the dog's basket, a mat"""
    for up in (True, False):
        c = s.paper(3, 2, 'oak')
        c.px = stairwell(up).px
        s.put('stairs ' + ('up' if up else 'down'), c, looks, wall=2, solid=[[1] * 3, [1, 0, 1]], door=[1, 1], way={(1, 1): WAY})
    s.put("dog's basket", basket(s), looks + rugs[:1])
    s.put('table', table(s), looks)
    for side in ('right', 'left', 'away'):
        s.put('chair, faces ' + side, chair(s, side), looks + rugs[:1], free=1)
    s.put('sofa', sofa(s), looks + rugs)
    s.put('low table', low_table(s), looks + rugs)
    s.put('pot plant', pot_plant(s), looks, over=1)
    s.mat('oak', 'K', 'o', 'R', 'r', looks[-1] if looks[-1] == 'timber' else looks[0], (2,))
