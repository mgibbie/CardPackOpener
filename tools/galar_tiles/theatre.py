"""GalarTheatre: the small old theatre inside BALLONLEA's stadium. A stage with a wood and a town painted on boards, rose curtains, shell
lamps along the edge, red seats, boxes with guests, the wings with their ropes and costumes, and a panel on which the questions light up."""
import math

from galar_inside import WAY, dark, doorway, hall, oval, polygon, rug
from galar_stadium import flipped

HOUSE = 'K 3c2040 * fff8e8 y fce4a0 Y e4b458 O a87438 p e498ac P cc7490 q a85478 Q 7c3c60 u 5c3050 g b8e0c8 G 7cb49c h 508878 r d85068 R 9c3450'
STAGE = 'K 3c2438 a fcdca0 b ecbc78 c d49c5c d b07c48 e 885c3c w c49080 x a87068 X 8c5858 z 704850 r dc5468 R b03c58 S 7c2c48 y fcf0b0 Y f0c050'
SCENE = 'K 2c2448 * fffcec y fce890 Y e8b45c m f098c8 M b85c98 g 90d8a8 G 509880 d 34687c n 383c70 N 50589c v 8c84cc V b8b0ec o d88c60 O 98583c'
PROPS = 'K 38243c * ffffff y fce488 Y d8a448 o b87848 O 805038 r e46074 R a83c5c v a884d0 V 705098 g 98d0b0 G 589878 s f8ccb0 e d8d0dc E 948ca4'


def wall(part):
    """rose paper with a leaf pattern under a gilded ceiling edge, over dark wood"""
    def colour(x, y):
        if part == 'top':
            if y < 6:
                return ('K', 'O', 'Y', 'y', 'Y', 'K')[y]
            if y < 9:
                return 'Y' if abs(x % 8 - 3.5) < 9.4 - y else 'K' if abs(x % 8 - 3.5) < 10.4 - y else 'Q'
        if part == 'low' and y > 5:
            if y < 10:
                return ('K', 'Y', 'O', 'K')[y - 6]
            return 'K' if y == 15 else 'u' if x % 8 == 7 or y == 14 else 'q' if x % 8 == 0 else 'Q'
        a, b = abs(x - 7.5), abs(y - 7.5)
        return 'P' if a + b * .7 < 4.4 and a > .6 or abs(8 - a) + abs(8 - b) * .7 < 3 else 'q'
    return colour


def old_boards(x, y):
    """the wings and the back of the house: worn dark boards"""
    if y % 8 == 7:
        return 'X'
    return 'w' if y == 0 and 2 < x < 11 or y == 10 and (x < 3 or x > 11) else 'x'


def stage_boards(lit=False):
    def colour(x, y):
        v = y % 8
        if v == 7:
            return 'c' if lit else 'd'
        if lit:
            return 'y' if y > 9 and abs(x % 8 - 3.5) < (y - 7) * .6 else 'a'
        return 'a' if y == 0 and 3 < x < 13 or y == 10 and (x < 5 or x > 12) else 'b'
    return colour


def front(x, y):
    """the edge of the stage: a shell with a lamp in it to every half tile, under it a carved board"""
    r = math.hypot(x % 8 - 3.5, y - 6)
    if y < 7 and r < 4.2:
        return 'K' if r > 3.3 else 'y' if r < 2 else 'Y'
    if y in (7, 10, 15):
        return 'K'
    if y < 2:
        return 'a'
    return 'Y' if y == 8 else 'e' if y == 14 or x % 8 in (0, 7) and y > 10 else 'd'


def rim(how, east):
    """the same with the side of the stage, a gilded board, W or E"""
    def colour(x, y):
        u = 15 - x if east else x
        return 'KYdK'[u] if u < 4 else how(8, y) if u < 7 else how(x, y)
    return colour


def seat(person=None):
    """a red seat from behind, one a tile; person: (hair, lighter hair) of whoever sits in it"""
    def colour(x, y):
        u = min(x, 15 - x)
        top = (10, 8, 7, 7, 7, 7, 7, 7)[u] if person else (8, 6, 5, 5, 4, 4, 4, 4)[u]
        if y >= top:
            if y == top or u == 0 or y == 15:
                return 'K'
            if y == top + 1:
                return 'Y'
            return 'S' if y > 12 or x > 12 else 'R' if (x + y) % 6 == 0 and 3 < x < 12 or x == 12 else 'r'
        r = math.hypot((x - 7.5) * .95, y - 5)
        if person and r < 5.2:
            return 'K' if r > 4.2 else person[1] if x < 7 and y < 4 else person[0]
        return None
    return lambda x, y: colour(x, y) or old_boards(x, y)


def side_curtain(s):
    """the great curtain drawn aside, W of the stage: two wide and five high, caught by a cord at two thirds"""
    c = s.paper(2, 5, 'house')
    for y in range(0, 78):
        w = 28 - 15 * math.sin(y / 50 * math.pi / 2) ** 3 if y < 50 else 13 + (y - 50) * .34
        for x in range(0, 32):
            if x > w and y < 48:
                c.dot(x, y, 'u')                                          # the dark behind the scenes
            if x <= w:
                c.dot(x, y, 'K' if x > w - 1 else 'Q' if x > w - 3 else 'pPPqqQqP'[x % 8])
    c.box(0, 47, 15, 53, 'K', 'Y').h_line(0, 14, 48, 'y').h_line(0, 14, 52, 'O').box(11, 53, 15, 60, 'K', 'Y').v_line(13, 54, 59, 'O')
    for x in range(0, 23):
        if c.get(x, 75):
            c.dot(x, 75, 'Y').dot(x, 76, 'Y').dot(x, 77, 'K')
    return c


def valance(s):
    """the cloth along the top of the stage, in swags with tassels, four wide: laid end to end"""
    c = s.paper(4, 2, 'house')
    for x0 in (0, 32):
        bow = lambda x: 11 * math.sin((x - x0 + .5) / 32 * math.pi) ** .8
        inside = lambda r: lambda x, y: x0 <= x < x0 + 32 and y <= r + bow(x)
        c.fill(inside(9), 'K').fill(inside(8), 'Y').fill(inside(5.6), lambda x, y: 'pPPqqQ'[int(y - .8 * bow(x)) % 6])
        c.rect(x0, 4, x0 + 1, 18, 'Y').rect(x0 + 30, 4, x0 + 31, 18, 'Y').v_line(x0 + 2, 6, 18, 'K').v_line(x0 + 29, 6, 18, 'K')
        c.h_line(x0, x0 + 1, 19, 'K').h_line(x0 + 30, x0 + 31, 19, 'K').h_line(x0, x0 + 1, 13, 'O').h_line(x0 + 30, x0 + 31, 13, 'O')
    return c.rect(0, 0, 63, 1, 'K').h_line(0, 63, 2, 'Y').h_line(0, 63, 3, 'y')


def shut_curtain(s):
    """the curtain that is still down, two wide and four high: laid end to end"""
    c = s.paper(2, 4, 'house')
    for x in range(32):
        end = 62 - int(1.5 * abs(math.sin(x * math.pi / 8)))
        c.v_line(x, 0, end, 'pPPqqQqP'[x % 8]).dot(x, end, 'K').dot(x, end - 1, 'Y').dot(x, end - 2, 'Y').dot(x, end - 4, 'Y')
    for x, y in ((8, 22), (24, 40)):                                      # small gold stars woven in
        c.h_line(x - 2, x + 2, y, 'Y').v_line(x, y - 2, y + 2, 'Y').rect(x - 1, y - 1, x + 1, y + 1, 'y')
    return c


def batten(s, wide):
    """the wooden frame a scene is painted on, five high"""
    e = wide * 16 - 1
    return s.paper(wide, 5, 'scene').rect(0, 0, e, 79, 'K').rect(1, 1, e - 1, 78, 'O').h_line(1, e - 1, 1, 'o').v_line(1, 1, 78, 'o').rect(3, 3, e - 3, 76, 'K').rect(4, 4, e - 4, 75, 'n')


def on(c):
    return lambda x, y: 4 <= x <= c.w - 5 and 4 <= y <= 75


def lawn(c):
    return c.h_line(4, c.w - 5, 73, 'g').h_line(4, c.w - 5, 74, 'G').h_line(4, c.w - 5, 75, 'K')


def toadstool(c, x, y, q, a, b):
    k = int(q * .3)
    c.box(x - k, y, x + k, 75, 'K', 'V').v_line(x + k - 1, y, 74, 'v')
    c.fill(lambda u, v: oval(x, y, q, q * .85)(u, v) and v <= y + 1, 'K').fill(lambda u, v: oval(x, y, q - 1, q * .85 - 1)(u, v) and v <= y, lambda u, v: a if u + v < x + y + 2 else b)
    for u, v in ((-.45, -.35), (.1, -.55), (.45, -.2)):
        c.fill(oval(x + u * q, y + v * q, max(1.1, q * .16), max(.8, q * .12)), '*')


def painted_wood(s):
    """a wood by night, on boards: tall trunks, lit toadstools, a moon on a string. Things that come twice stand on the same half tiles"""
    c = batten(s, 8)
    ok = on(c)
    c.fill(lambda x, y: ok(x, y) and y > 47, 'N')
    c.v_line(79, 4, 20, 'V').fill(oval(79.5, 29.5, 11, 11), 'K').fill(oval(79.5, 29.5, 10, 10), 'y').fill(oval(84.5, 27.5, 7.6, 7.6), 'n')
    for x in (20, 60, 108):
        shape = lambda k: lambda a, b: ok(a, b) and abs(a - x + .5) < 6 + max(0, b - 64) * .5 + k
        c.fill(shape(1), 'K').fill(shape(0), 'd').fill(lambda a, b: ok(a, b) and -5 < a - x < -2, 'G')
    for x in (20, 60, 108):
        for a, b, k, m, t in ((0, 0, 17, 13, 'K'), (0, 0, 16, 12, 'd'), (3, 2, 11, 8, 'G')):
            c.fill(lambda u, v: ok(u, v) and oval(x - a - .5, 9 - b, k, m)(u, v), t)
    for x, y, q, a, b in ((40, 56, 14, 'm', 'M'), (88, 56, 14, 'g', 'G'), (64, 65, 7, 'm', 'M'), (104, 65, 7, 'm', 'M'), (16, 65, 7, 'm', 'M')):
        toadstool(c, x, y, q, a, b)
    return lawn(c)


def painted_town(s):
    """a town of crooked houses under paper stars, six wide"""
    c = batten(s, 6)
    ok = on(c)
    c.fill(lambda x, y: ok(x, y) and y > 23, 'N').fill(lambda x, y: ok(x, y) and y > 55, 'd')
    for x, l in ((20, 8), (52, 8), (84, 8)):
        c.v_line(x, 4, 4 + l, 'V')
        for b, w in enumerate((1, 3, 9, 7, 5, 7)):
            c.h_line(x - w // 2, x + w // 2, 4 + l + b, 'y')
        c.h_line(x - 1, x + 1, 9 + l, 'n')
    for x, w, h, a, b, roof, deep in ((8, 20, 26, 'V', 'v', 'm', 'M'), (64, 20, 26, 'V', 'v', 'm', 'M'), (34, 24, 32, 'y', 'Y', 'o', 'O')):
        top = 74 - h
        c.box(x, top, x + w, 75, 'K', a).rect(x + w - 3, top + 1, x + w - 1, 74, b)
        polygon(c, [(x - 4, top + 1), (x + w * .42, top - 15), (x + w + 4, top + 1)], 'K')
        polygon(c, [(x - 1, top), (x + w * .42, top - 13), (x + w + 1, top)], roof)
        polygon(c, [(x + w * .5, top), (x + w * .42, top - 12), (x + w + 1, top)], deep)
        for u in (4, w - 10):
            c.box(x + u, top + 6, x + u + 6, top + 13, 'K', 'y').v_line(x + u + 3, top + 7, top + 12, 'K')
        c.box(x + w // 2 - 3, 63, x + w // 2 + 3, 75, 'K', deep).dot(x + w // 2 + 1, 69, 'y')
    return lawn(c)


def panel(s, lit):
    """the panel for the question, on two chains: five wide and three high; lit: ask, right, wrong or dark"""
    c = s.paper(5, 3, 'props')
    for x in (14, 64):
        for y in (0, 3):
            c.rect(x, y, x + 1, y + 1, 'Y').h_line(x, x + 1, y + 2, 'K')
    c.box(1, 6, 78, 46, 'K', 'Y').h_line(2, 77, 7, 'y').box(3, 8, 76, 44, 'K', {'ask': 'V', 'right': 'G', 'wrong': 'R', 'dark': 'E'}[lit])
    for x in range(6, 76, 6):
        for y in (10, 41):
            c.rect(x, y, x + 1, y + 1, 'e' if lit == 'dark' else 'y')
    if lit == 'ask':
        c.fill(oval(39.5, 26, 14, 14), 'K').fill(oval(39.5, 26, 13, 13), 'v')
        c.art(34, 18, ['   KKKKKK   ', '  K******K  ', ' K**KKKK**K ', ' K**K  K**K ', '  KK   K**K ', '      K**K  ', '     K**K   ', '    K**K    ', '    K**K    ', '    KKKK    ', '    K**K    ', '    K**K    ', '    KKKK    '])
        for x, a, b in ((14, 'g', 'G'), (65, 'r', 'R')):                  # the two answers: a green and a red lamp
            c.fill(oval(x, 26, 8, 8), 'K').fill(oval(x, 26, 7, 7), a).fill(lambda u, v: oval(x, 26, 7, 7)(u, v) and u + v > x + 30, b).rect(x - 4, 21, x - 2, 22, '*')
    elif lit == 'right':
        r = lambda x, y: math.hypot(x - 39.5, y - 26)
        c.fill(lambda x, y: 6 < r(x, y) < 14, 'K').fill(lambda x, y: 7.2 < r(x, y) < 12.8, '*')
        for x in (16, 63):
            c.fill(lambda a, b: abs(a - x) + abs(b - 26) < 8 and abs(a - x) * abs(b - 26) < 5, 'y')
    elif lit == 'wrong':
        for g, p in ((4.6, 'K'), (2.6, '*')):
            c.fill(lambda x, y: abs(y - 26) < 10 + g * .5 and min(abs(x - 39.5 - y + 26), abs(x - 39.5 + y - 26)) < g, p)
    else:
        c.rect(20, 19, 59, 20, 'e').rect(20, 25, 59, 26, 'e').rect(20, 31, 46, 32, 'e')
    return c


def box(s):
    """a box in the wall with guests behind a gilded rail; three wide and three high"""
    c = s.paper(3, 3, 'house')
    arch = lambda r: lambda x, y: 23.5 - r <= x <= 23.5 + r and y < 34 and (y > 20 or math.hypot(x - 23.5, (y - 20) * 1.2) < r + .5)
    c.fill(arch(22), 'K').fill(arch(21), 'Y').fill(arch(19), 'O').fill(arch(18), 'u')
    c.fill(lambda x, y: arch(18)(x, y) and 18 - abs(x - 23.5) < 8 - y * .12, lambda x, y: 'P' if x % 4 < 2 else 'q')
    for x, hair, light, coat, deep in ((16, 'O', 'Y', 'g', 'G'), (31, 'Q', 'P', 'r', 'R')):
        c.fill(oval(x, 31, 7, 8), 'K').fill(oval(x, 31, 6, 7), coat).fill(lambda a, b: oval(x, 31, 6, 7)(a, b) and a > x + 2, deep)
        c.fill(oval(x, 18, 6.4, 6.6), 'K').fill(oval(x, 18, 5.4, 5.6), hair).fill(oval(x, 20, 4.2, 3.8), 'y').h_line(x - 3, x + 1, 14, light)
        c.rect(x - 2, 19, x - 2, 21, 'K').rect(x + 2, 19, x + 2, 21, 'K')
    c.box(0, 31, 47, 35, 'K', 'Y').h_line(1, 46, 32, 'y').box(2, 35, 45, 45, 'K', 'P').h_line(3, 44, 44, 'q')
    for x in range(7, 44, 11):                                            # swags on the rail
        for r, t in ((5, 'K'), (4, 'Y'), (2.4, 'y')):
            c.fill(lambda a, b: math.hypot(a - x, b - 36) < r and b > 35, t)
    return c


def ropes(s):
    """the rail with the ropes that lift the scenes, sandbags on two of them; three wide and three high"""
    c = s.paper(3, 3, 'props')
    each = (5, 13, 21, 29, 37, 43)
    for i, x in enumerate(each):
        for y in range(30):
            c.dot(x, y, 'Y' if (y + i) % 4 < 2 else 'o').dot(x + 1, y, 'o' if (y + i) % 4 < 2 else 'O')
    c.box(0, 28, 47, 34, 'K', 'o').h_line(1, 46, 29, 'Y').h_line(1, 46, 33, 'O')
    for x in each:
        c.box(x - 1, 25, x + 2, 37, 'K', 'e').v_line(x + 1, 26, 36, 'E')
        c.fill(oval(x + .5, 42, 3.4, 4), 'K').fill(oval(x + .5, 42, 2.4, 3), 'Y').rect(x, 42, x + 1, 42, 'O')
    for x, y in ((9, 12), (33, 7)):
        c.fill(oval(x, y + 5, 5, 6.4), 'K').fill(oval(x, y + 5, 4, 5.4), 'g').fill(lambda a, b: oval(x, y + 5, 4, 5.4)(a, b) and a > x + 1, 'G').box(x - 2, y - 3, x + 2, y, 'K', 'Y')
    return c


def costumes(s):
    """a rail of costumes on wheels: a king's cloak, two dresses, a striped coat; three wide and three high"""
    c = s.paper(3, 3, 'props')
    c.rect(3, 6, 44, 9, 'K').h_line(3, 44, 7, 'e').h_line(3, 44, 8, 'E')
    for x in (1, 43):
        c.box(x, 4, x + 3, 42, 'K', 'e').v_line(x + 2, 5, 41, 'E').fill(oval(x + 1.5, 44, 2.6, 2.6), 'K')
    for x, w, h, a, b, kind in ((10, 5, 31, 'r', 'R', 'cloak'), (20, 4, 26, 'v', 'V', 'dress'), (29, 5, 29, 'y', 'Y', 'coat'), (38, 4, 25, 'g', 'G', 'dress')):
        c.v_line(x, 5, 11, 'K')
        shape = lambda r: lambda u, v: 11 + r <= v <= 11 + h - r and abs(u - x) <= w - r - 1.6 * (v < 15) + (v - 14) * (.13 if kind == 'dress' else .04)
        c.fill(shape(0), 'K').fill(shape(1), lambda u, v: b if u > x + 1 and kind != 'coat' or kind == 'coat' and u % 4 < 2 else a)
        if kind == 'cloak':
            c.rect(x - 4, 12, x + 4, 15, '*').dot(x - 2, 14, 'K').dot(x + 2, 13, 'K').rect(x - 4, 38, x + 4, 40, '*').dot(x - 3, 39, 'K').dot(x + 2, 39, 'K')
        elif kind == 'dress':
            c.h_line(x - 3, x + 3, 22, '*')
    return c


def make_up(s):
    """a table with a mirror ringed by lamps; two wide and three high"""
    c = s.paper(2, 3, 'props')
    c.box(3, 1, 28, 25, 'K', 'R').rect(7, 5, 24, 22, 'e').fill(lambda x, y: 7 <= x <= 24 and 5 <= y <= 22 and 26 < x + y < 31, '*')
    for x, y in [(x, y) for x in (5, 26) for y in (4, 10, 16, 22)] + [(12, 3), (19, 3)]:
        c.rect(x - 1, y - 1, x + 1, y + 1, 'y').dot(x, y, '*')
    c.box(0, 26, 31, 33, 'K', 'o').h_line(1, 30, 27, 'Y').box(1, 33, 30, 44, 'K', 'O').box(4, 35, 14, 40, 'K', 'o').box(17, 35, 27, 40, 'K', 'o').dot(9, 38, 'y').dot(22, 38, 'y')
    c.box(5, 21, 9, 28, 'K', 'v').box(12, 24, 15, 28, 'K', 'r').box(20, 23, 26, 28, 'K', '*').fill(oval(23, 21, 3.4, 2.6), 'r')
    return c.rect(2, 45, 4, 46, 'K').rect(27, 45, 29, 46, 'K')


def flat_tree(s):
    """a tree of painted board on a foot; two wide and three high"""
    c = s.paper(2, 3, 'scene')
    c.box(12, 24, 19, 44, 'K', 'o').v_line(13, 25, 43, 'Y').v_line(18, 25, 43, 'O')
    f = lambda r: lambda x, y: oval(15.5, 11, 12 - r, 10 - r)(x, y) or oval(9, 21, 8 - r, 7 - r)(x, y) or oval(22, 21, 8 - r, 7 - r)(x, y)
    c.fill(f(0), 'K').fill(f(1), lambda x, y: 'g' if x + y < 26 else 'G')
    for x, y in ((8, 9), (15, 16), (22, 11), (9, 22), (23, 22)):
        c.fill(oval(x, y, 2.2, 2.2), 'm').dot(x, y, '*')
    return c.box(5, 42, 26, 46, 'K', 'O').h_line(6, 25, 43, 'o')


def flat_moon(s):
    """a crescent of board with a face, on a stand; two wide and three high"""
    c = s.paper(2, 3, 'scene')
    c.box(12, 28, 15, 43, 'K', 'O').v_line(13, 29, 42, 'o').box(5, 42, 24, 46, 'K', 'O').h_line(6, 23, 43, 'o')
    f = lambda r: lambda x, y: math.hypot(x - 15, y - 16) < 14.4 - r and math.hypot(x - 23, y - 13) > 10.6 + r
    c.fill(f(0), 'K').fill(f(1), lambda x, y: 'Y' if math.hypot(x - 14, y - 14) > 12 else 'y')
    return c.rect(8, 12, 9, 14, 'K').h_line(8, 11, 22, 'K').dot(12, 21, 'K').rect(4, 17, 5, 18, 'm')


def spotlight(s):
    """a lamp on a stand, one wide and two high"""
    c = s.paper(1, 2, 'props')
    c.v_line(7, 14, 27, 'K').v_line(8, 14, 27, 'E')
    for k in range(5):
        c.dot(6 - k, 25 + k, 'K').dot(9 + k, 25 + k, 'K')
    c.box(1, 2, 12, 14, 'K', 'E').rect(2, 3, 11, 4, 'e')
    return c.fill(oval(11, 8, 4.2, 6), 'K').fill(oval(11, 8, 3.2, 5), 'y').fill(oval(10.5, 7, 1.4, 2.4), '*')


def steps(s):
    """steps from the house up to the stage, two wide, in the row of the stage's edge"""
    c = s.paper(2, 1, 'boards')
    for k in range(4):
        c.h_line(0, 31, k * 4, 'a').rect(0, k * 4 + 1, 31, k * 4 + 2, 'bbcc'[k]).h_line(0, 31, k * 4 + 3, 'e')
    return c.v_line(0, 0, 15, 'K').v_line(1, 0, 15, 'Y').v_line(30, 0, 15, 'Y').v_line(31, 0, 15, 'K')


def ticket_booth(s):
    """a booth of painted wood with a striped roof and a hatch; three wide and three high"""
    c = s.paper(3, 3, 'house')
    c.box(3, 14, 44, 46, 'K', 'P').rect(4, 41, 43, 45, 'q').box(9, 18, 38, 33, 'K', 'u').box(6, 33, 41, 37, 'K', 'Y').h_line(7, 40, 34, 'y')
    for x in range(1, 47):
        k = (x - 1) % 8
        end = 15 if 1 < k < 6 else 14 if k in (1, 6) else 13
        c.v_line(x, 3, end, 'g' if (x - 1) // 8 % 2 else '*').dot(x, end, 'K').dot(x, end - 1, 'h' if (x - 1) // 8 % 2 else 'y')
    c.box(0, 1, 47, 4, 'K', 'Y').h_line(1, 46, 2, 'y').v_line(0, 3, 13, 'K').v_line(47, 3, 13, 'K')
    return c.box(12, 27, 20, 33, 'K', 'r').h_line(13, 19, 30, '*').box(29, 25, 35, 33, 'K', '*').h_line(30, 34, 27, 'G').h_line(30, 34, 29, 'G')


def bill(s):
    """a bill for the play: a masked heroine under a moon, two wide and two high"""
    c = s.paper(2, 2, 'scene')
    c.box(3, 1, 28, 29, 'K', 'm').rect(5, 3, 26, 27, 'n').fill(oval(20, 9, 4.6, 4.6), 'y').fill(oval(22, 8, 3.8, 3.8), 'n')
    c.fill(lambda x, y: 19 <= y <= 27 and abs(x - 12) < 3 + (y - 19) * .6, 'v')
    c.fill(oval(12, 14, 4.4, 4.8), '*').fill(lambda x, y: oval(12, 13, 5.2, 5)(x, y) and y < 12, 'o').rect(8, 13, 16, 15, 'M').dot(10, 14, '*').dot(14, 14, '*')
    return c.h_line(18, 25, 20, '*').h_line(18, 25, 22, 'V').h_line(18, 23, 24, 'V')


def make(general):
    del general
    s = hall('Theatre', {'house': HOUSE, 'boards': STAGE, 'scene': SCENE, 'props': PROPS})
    s.wall('house', 'W', 'rose wall under a gilded edge', 'house', wall('top'), wall('mid'), wall('low'))
    s.floor('house', '.', 'old boards of the house and the wings', 'boards', old_boards, dark('wx xX Xz'), 'cblfaA')
    s.floor('stage', 'b', 'boards of the stage', 'boards', stage_boards(), dark('ab bc cd de'), 'lfs')
    s.under.update({('stage', row): s.under['house', row] for row in ('top', 'mid', 'low')})
    side = {name: [s.square('boards', rim(how, east)) for east in (False, True)] for name, how in (('b', stage_boards()), ('l', stage_boards(True)), ('f', front))}
    blob = s.letters['b']['blob']
    s.letters['b']['blob'] = blob[:3] + [side['b'][0], blob[4], side['b'][1]] * 2
    m = s.square('boards', stage_boards(True))
    s.letters['l'] = {'name': 'the row of the stage in the light of its lamps, walked on', 'edges': True, 'joins': 'bf', 'blob': [side['l'][0], m, side['l'][1]] * 3}
    m = s.square('boards', front)
    s.letters['f'] = {'name': 'edge of the stage with its lamps, 1 row', 'solid': True, 'edges': True, 'joins': 'l', 'blob': [side['f'][0], m, side['f'][1]] * 3}
    s.rug('c', 'plum aisle', 'house', rug('u', 'Y', 'Q', 'q'))
    empty = s.square('boards', seat())
    s.letters['a'] = {'name': 'empty seats', 'solid': True, 'fill': [empty]}
    g = [s.square('boards', seat(p)) for p in (('e', 'd'), ('Y', 'y'), ('z', 'X'))]
    s.letters['A'] = {'name': 'seats with guests in them', 'solid': True, 'fill': [g[0], g[1], empty, g[2], g[0], empty, g[2], g[1], empty]}
    house, stage, both = ['house'], ['stage'], ['stage', 'house']
    s.put('door to the wings', doorway(s.paper(3, 3, 'house'), 'yYO', hole='K', inside=lambda x, y: 'Q' if x < 17 or x > 30 else 'u' if y > 40 else 'K'), house, wall=3, solid=[[1] * 3, [1] * 3, [1, 0, 1]], door=[1, 2], way={(1, 2): WAY})
    c = side_curtain(s)
    all_rows = ['top', 'mid', 'low', 'floor', 'open']
    s.put('great curtain W', c, stage, wall=3, rows=all_rows, shadow=False)
    s.put('great curtain E', flipped(s, c), stage, wall=3, rows=all_rows, shadow=False)
    s.put('valance', valance(s), house, wall=2)
    s.put('curtain that is down', shut_curtain(s), stage, wall=3, shadow=False)
    s.put('painted wood', painted_wood(s), stage, wall=3, shadow=False)
    s.put('painted town', painted_town(s), stage, wall=3, shadow=False)
    for lit in ('ask', 'right', 'wrong', 'dark'):
        s.put('question panel, ' + lit, panel(s, lit), house, wall=3)
    s.put('box with two guests', box(s), house, wall=3)
    s.put('ropes', ropes(s), house, wall=3)
    s.put('costumes', costumes(s), house, wall=2)
    s.put('make-up table', make_up(s), house, wall=2)
    s.put('ticket booth', ticket_booth(s), house, wall=2)
    s.put('bill of the play', bill(s), house, wall=2)
    s.put('tree of board', flat_tree(s), both, over=1)
    s.put('moon of board', flat_moon(s), both, over=1)
    s.put('spotlight', spotlight(s), both, over=1)
    s.put('steps to the stage', steps(s), stage, solid=[[0, 0]], free=1, shadow=False)
    s.mat('house', 'K', 'Y', 'P', 'y', 'house')
    return s, NOTES


NOTES = """GalarTheatre: the old theatre inside BALLONLEA STADIUM (its gym mission). Primary Building: sheet ["hoenn","GalarTheatre","Building"].
W rose wall, 3 rows; . old boards of the house and the wings; b boards of the stage, its last row l (lit by the lamps), under it the edge f (one row, solid); c plum aisle, 2 wide or more; a empty seats, A seats with guests.
On the wall behind the stage at y 0: painted wood 8x5, painted town 6x5, curtain that is down 2x4 (end to end), great curtain W / E 2x5. On the wall anywhere at y 0: valance 4x2 (end to end), question panel, ask / right / wrong / dark 5x3 (one plan row for all four: the script changes them), box with two guests 3x3, ropes 3x3, door to the wings 3x3.
At y 1: costumes 3x3, make-up table 2x3, ticket booth 3x3, bill of the play 2x2. steps to the stage 2x1 in the row f. tree of board, moon of board 2x3, spotlight 1x2 on the stage and '.. on house'. mat, wide mat."""
