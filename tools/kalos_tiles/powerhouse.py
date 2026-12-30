"""KalosPowerhouse: the Power Plant (teal metal, cables, a ring of lightning round a yellow core) and the Ball Factory (red steel, yellow
and black belts that carry balls, and you). KalosWorks is the same two from outside.
"""
import math

import numpy as np

import furniture as f
from build import Layer
from canvas import Canvas
from furniture import GEAR, ball
from labkit import AGAINST, STAIR, WALK, Hall, ring

PLANT_COLOURS = '27384e 4c8e98 84c0c0 ccecea 376d7c 5878b0 3e568c a3b3bf bccad2 8495a5 6d7f92 f6cc48 b88830 3a4258 26304a'.split()
PLANT = {c: i for i, c in enumerate(' KtT*sbBfFghyYkj')}
WORKS_COLOURS = '40283a c04a48 e0786a 923848 6a2c40 b0aab4 dcd8dc 7e7886 cdbfa8 ddd2be b3a48e 958874 f8d048 c88c28 3e3a48'.split()
WORKS = {c: i for i, c in enumerate(' KrRdDa*qfFghyYk')}
CORE_COLOURS = '3a3448 fffce0 fff080 f8c838 dc8a30 a05a30 dce2ec a6b0c4 727c9a 464c6c a8e4f8 5c9cdc 3c64a4 efe2a8 c84a48'.split()
CORE = {c: i for i, c in enumerate(' KlyYoOwgGkcbBer')}


# ---- walls and floors ----
def plant_top(x, y):
    if y < 3:
        return 'KTt'[y]
    if y in (11, 12):
        return 'b' if y == 11 else 'B'
    return 's' if x == 15 or y in (10, 13) else 'T' if x == 0 else 't'


def plant_low(x, y):
    if y > 8:
        return 'K' if y in (9, 15) else 'b' if y == 10 else 'j' if x == 15 else 'B'
    return 's' if x == 15 or y == 8 else 'T' if x == 0 else 't'


def pipes(rows, base):
    """a wall with pipes along it: rows, where each begins, how thick it is, and its light, body and shade"""
    def tone(x, y):
        for top, size, letters in rows:
            d = y - top
            if 0 <= d < size:
                return 'K' if d in (0, size - 1) else letters[0] if d in (1, 2) else letters[2] if d >= size - 3 else letters[1]
        return base(x, y)
    return tone


def factory_top(x, y):
    if y < 5:
        return 'K*aqK'[y]
    return 'd' if x == 15 or y == 15 else 'R' if x == 0 or y == 5 else 'r'


def factory_low(x, y):
    if y < 5:
        return 'd' if x == 15 or y == 4 else 'R' if x == 0 else 'r'
    if y < 11:                                                 # yellow and black along the foot of the wall
        return 'K' if y in (5, 10) else 'y' if (x + y) % 8 < 4 else 'k'
    return 'K' if y == 15 else 'a' if y == 11 else 'q'


def plates(x, y):
    """steel plates, a bolt in two corners"""
    if x == 15 or y == 15:
        return 'g'
    return 'F' if x == 0 or y == 0 else 'g' if (x, y) in ((3, 3), (12, 12)) else 'f'


def cement(x, y):
    return 'g' if x == 15 or y == 15 else 'F' if x + y == 21 and 7 < x < 14 or x == 0 or y == 0 else 'f'


# ---- ground with an edge ----
STRIPS = {'N': (0, 0, 15, 2), 'S': (0, 13, 15, 15), 'W': (0, 0, 2, 15), 'E': (13, 0, 15, 15)}


def hazard(sides, letters):
    """a yellow and black kerb, four wide, along the open sides"""
    c = Canvas(16, 16, letters)
    tone = lambda x, y: 'y' if (x + y) % 8 < 4 else 'k'
    if sides.islower():
        x, y = 0 if 'w' in sides else 12, 0 if 'n' in sides else 12
        return c.fill(lambda a, b: True, tone, (x, y, x + 3, y + 3)).h_line(x, x + 3, 12 if y else 3, 'K').v_line(12 if x else 3, y, y + 3, 'K')
    for k, line in (('N', (0, 3, 15, 3)), ('S', (0, 12, 15, 12)), ('W', (3, 0, 3, 15)), ('E', (12, 0, 12, 15))):
        if k in sides:
            c.rect(*line, 'K')
    for k, box in STRIPS.items():
        if k in sides:
            c.fill(lambda a, b: True, tone, box)
    return c


def pit(sides):
    """the deep under the reactor: its far side is seen, a steel face with ribs"""
    c = Canvas(16, 16, PLANT).rect(0, 0, 15, 15, 'j')
    if 'N' in sides:
        c.rect(0, 0, 15, 12, 'B').h_line(0, 15, 13, 'K')
        for x in (0, 8):
            c.v_line(x, 0, 12, 'b').v_line(x + 7, 0, 12, 'k')
    return c


def rail(sides):
    """the rail of a bridge, on the sides that are open"""
    c = Canvas(16, 16, PLANT)
    if sides.islower():
        x, y = 0 if 'w' in sides else 12, 0 if 'n' in sides else 12
        return c.box(x, y, x + 3, y + 3, 'K', 'T')
    for k, a in (('N', 0), ('S', 12)):
        if k in sides:
            c.h_line(0, 15, a, 'K').h_line(0, 15, a + 1, '*').h_line(0, 15, a + 2, 't').h_line(0, 15, a + 3, 'K')
    for k, x in (('W', 0), ('E', 12)):
        if k in sides:
            c.v_line(x, 0, 15, 'K').v_line(x + 1, 0, 15, '*').v_line(x + 2, 0, 15, 't').v_line(x + 3, 0, 15, 'K')
            c.h_line(x, x + 3, 6, 'K').h_line(x, x + 3, 9, 'K').rect(x + 1, 7, x + 2, 8, 'y')
    return c


def grating():
    c = Canvas(16, 16, PLANT).rect(0, 0, 15, 15, 'f')
    for y in range(0, 16, 4):
        c.h_line(0, 15, y, 'F').h_line(0, 15, y + 3, 'g')
        for x in range(1 + y // 4 % 2 * 4, 16, 8):
            c.rect(x, y + 1, x + 4, y + 2, 'h')
    return c


def belt(way):
    """a black rubber belt that carries you, a yellow chevron on every tile"""
    c = Canvas(16, 16, WORKS).rect(0, 0, 15, 15, 'k').v_line(0, 0, 15, 'K')
    for y in range(4, 12):
        d = int(abs(y - 7.5))
        for k, tone in enumerate('Yyyy'):
            c.dot(8 - d + k, y, tone)
    c.px = np.rot90(c.px, {'right': 0, 'up': 1, 'left': 2, 'down': 3}[way]).copy()
    return c


def belt_rail(sides):
    """steel along the sides of a belt"""
    c = Canvas(16, 16, WORKS)
    if sides.islower():
        x, y = 0 if 'w' in sides else 13, 0 if 'n' in sides else 13
        return c.rect(x, y, x + 2, y + 2, 'a').h_line(x, x + 2, 13 if y else 2, 'K').v_line(13 if x else 2, y, y + 2, 'K')
    lines = {'N': ('h', 0, '*aK'), 'S': ('h', 13, 'Kaq'), 'W': ('v', 0, '*aK'), 'E': ('v', 13, 'Kaq')}
    for want in 'K', 'a', '*q':                                # so that steel runs round a corner in one piece
        for k in sides:
            way, at, tones = lines[k]
            for i, tone in enumerate(tones):
                if tone in want:
                    c.h_line(0, 15, at + i, tone) if way == 'h' else c.v_line(at + i, 0, 15, tone)
    return c


def pipe(near):
    """a thick teal pipe with a collar on every length, and a box where it bends"""
    c = Canvas(16, 16, PLANT)
    tone = lambda d: {1: 'K', 2: 'T', 3: '*', 4: 'T', 11: 's', 12: 's', 13: 's', 14: 'K'}.get(d, 't' if 4 < d < 11 else 0)
    if near in ('EW', 'E', 'W', '', 'NS', 'N', 'S'):
        up = near in ('NS', 'N', 'S')
        for a in range(16):
            for d in range(1, 15):
                c.dot(*((d, a) if up else (a, d)), tone(d) if a > 2 else 'K' if a == 2 or d in (1, 14) else 'T' if d < 4 else 'b' if d < 10 else 'B')
        c.px = c.px[:, ::-1].copy() if near == 'W' else c.px[::-1].copy() if near == 'N' else c.px      # the collar closes its end
        return c
    for on, box in (('N', (1, 0, 14, 7)), ('S', (1, 8, 14, 15)), ('W', (0, 1, 7, 14)), ('E', (8, 1, 15, 14))):
        if on in near:
            c.fill(lambda x, y: True, lambda x, y, u=on in 'NS': tone(x if u else y), box)
    c.box(1, 1, 14, 14, 'K', 'b').h_line(2, 13, 2, 'T').v_line(2, 2, 13, 'T').h_line(3, 13, 13, 'B').v_line(13, 3, 13, 'B')
    return c.box(5, 5, 10, 10, 'K', 't').h_line(6, 9, 6, 'T')


def cables(near):
    """a thick black cable that lies on the floor; you step over it"""
    c = Canvas(16, 16, PLANT)
    arms = [k in (near or 'EW') for k in 'NESW']
    for grow, tone in ((0, 'K'), (1, 'k'), (2, 'B')):
        for on, x0, y0, x1, y1 in zip(arms, (4, 4, 4, 0), (0, 4, 4, 4), (11, 15, 11, 11), (11, 11, 15, 11)):
            if on:
                a, b = (grow, 0) if x1 - x0 == 7 else (0, grow)
                c.rect(x0 + max(a, grow if x0 else 0), y0 + max(b, grow if y0 else 0), x1 - max(a, grow if x1 < 15 else 0) - (tone == 'B') * (3 if a else 0), y1 - max(b, grow if y1 < 15 else 0) - (tone == 'B') * (3 if b else 0), tone)
    return c


def partition(near):
    """the low wall of a cubicle: its top from above, and its blue face where nothing goes on below it"""
    c = Canvas(16, 16, PLANT)
    n, e, s, w = (k in near for k in 'NESW')
    if e or w or not near:
        x0, x1 = 0 if w or not near else 4, 15 if e or not near else 11
        c.box(x0, 0, x1, 15, 'K', 'b').h_line(x0, x1, 1, '*').rect(x0, 2, x1, 3, 'T').h_line(x0, x1, 4, 'K').rect(x0, 13, x1, 14, 'B').h_line(x0, x1, 15, 'K')
        if w:
            c.v_line(0, 5, 12, 'b').v_line(0, 13, 14, 'B')
        if e:
            c.v_line(15, 5, 12, 'B').v_line(15, 13, 14, 'B')
        if s:
            c.rect(4, 4, 11, 15, 'T')
        if n:
            c.rect(4, 0, 11, 3, 'T')
    else:
        c.rect(4, 0, 11, 15, 'T')
    if n or s:
        for a, b, on in ((0, 3, n), (4, 15, s)):
            if on:
                c.v_line(4, a, b, 'K').v_line(5, a, b, '*').v_line(11, a, b, 'K')
        if near == 'S':
            c.h_line(4, 11, 0, 'K').v_line(4, 0, 3, 'K').v_line(5, 1, 3, '*').v_line(11, 0, 3, 'K')
        if near == 'N':
            c.box(4, 4, 11, 15, 'K', 'b').rect(5, 13, 10, 14, 'B')
    return c


def carried():
    """a raised belt, one ball on every tile of it"""
    c = Canvas(16, 16, WORKS).rect(0, 0, 15, 15, 'k')
    for y, tone in ((0, 'K'), (1, '*'), (2, 'a'), (3, 'K'), (11, 'K'), (12, '*'), (13, 'a'), (14, 'q'), (15, 'K')):
        c.h_line(0, 15, y, tone)
    return c.v_line(0, 4, 10, 'q').rect(7, 13, 8, 14, 'K')


# ---- what stands there ----
def doorway(shut):
    """a steel door in the wall, three wide and two high; palette plant"""
    c = Canvas(48, 32, PLANT)
    c.box(7, 1, 40, 31, 'K', 'f').h_line(8, 39, 2, 'F').v_line(8, 2, 31, 'F').v_line(39, 2, 31, 'g').v_line(38, 3, 31, 'g')
    c.fill(lambda x, y: True, lambda x, y: 'y' if (x + y) % 8 < 4 else 'k', (10, 4, 37, 6)).box(11, 8, 36, 31, 'K', 'j')
    if shut:
        c.rect(12, 9, 35, 30, 'b').h_line(12, 35, 9, 'T').v_line(23, 9, 30, 'K').v_line(24, 9, 30, 'T').v_line(12, 9, 30, 'T')
        for y in (15, 25):
            c.h_line(13, 22, y, 'B').h_line(25, 34, y, 'B')
        return c.rect(20, 18, 21, 21, 'y').rect(26, 18, 27, 21, 'y')
    c.rect(12, 9, 13, 31, 'b').rect(34, 9, 35, 31, 'B')
    return c.rect(14, 23, 33, 25, 'k').rect(14, 26, 33, 28, 'B').rect(14, 29, 33, 31, 'b')


def lamp():
    """a warning lamp on the wall, one wide and one high; palette core"""
    c = Canvas(16, 16, CORE)
    c.fill(lambda x, y: ((x - 7.5) / 5) ** 2 + ((y - 8) / 7) ** 2 <= 1 and y < 11, 'r').outline('K')
    return c.box(2, 10, 13, 14, 'K', 'g').h_line(3, 12, 11, 'w').rect(5, 4, 7, 7, 'o').rect(5, 3, 6, 5, 'l')


def card_slot():
    """a key card's slot by a door; one wide, one high; palette core"""
    c = Canvas(16, 16, CORE).box(2, 0, 13, 13, 'K', 'g').h_line(3, 12, 1, 'w').v_line(3, 1, 12, 'w').h_line(4, 12, 12, 'G')
    return c.box(5, 3, 10, 6, 'K', 'c').h_line(6, 8, 4, 'l').rect(5, 8, 10, 9, 'k').rect(5, 11, 6, 11, 'r').rect(9, 11, 10, 11, 'y')


def switchboard():
    """a lit plan of the lines, two dials and four levers on the wall, four wide and two high; palette core"""
    c = Canvas(64, 32, CORE).box(1, 3, 62, 29, 'K', 'g').h_line(2, 61, 4, 'w').v_line(2, 4, 28, 'w').h_line(3, 61, 28, 'G').v_line(61, 5, 28, 'G')
    c.box(5, 7, 32, 24, 'K', 'k')
    for x0, y0, x1, y1, t in ((8, 10, 29, 10, 'y'), (8, 10, 8, 21, 'y'), (8, 16, 20, 16, 'Y'), (20, 16, 20, 21, 'Y'), (29, 10, 29, 18, 'c'), (24, 21, 29, 21, 'c')):
        c.rect(x0, y0, x1, y1, t)
    for x, y, t in ((8, 10, 'l'), (20, 16, 'r'), (29, 10, 'l'), (8, 21, 'r'), (29, 20, 'l'), (24, 20, 'l')):
        c.rect(x - 1, y - 1, x + 1, y + 1, t)
    for x, d in ((41, -1), (53, 1)):
        c.fill(lambda a, b: (a - x) ** 2 + (b - 12) ** 2 <= 20, 'K').fill(lambda a, b: (a - x) ** 2 + (b - 12) ** 2 <= 12, 'l')
        c.dot(x, 13, 'r').dot(x + d, 12, 'r').dot(x + 2 * d, 11, 'r')
    for k, x in enumerate((37, 43, 49, 55)):
        c.box(x, 19, x + 3, 26, 'K', 'k').rect(x + 1, 20 if k % 3 else 23, x + 2, 22 if k % 3 else 25, 'r' if k % 3 else 'y')
    return c


def coil():
    """a tall coil with a ball on top, two wide and four high; its head is walked behind; palette core"""
    c = Canvas(32, 64, CORE)
    c.fill(lambda x, y: ((x - 15.5) / 14) ** 2 + ((y - 55) / 7) ** 2 <= 1 or abs(x - 15.5) < 14 and 48 <= y <= 55, 'G').outline('K')
    ring(c, 15.5, 48, 14, 6, 'w', 'g', 'G', 'K')
    for y in range(18, 48):
        for x in range(9, 23):
            d, k = x - 9, (y + (1 if 3 < x - 9 < 10 else 0)) % 5
            c.dot(x, y, 'K' if d in (0, 13) else 'O' if k == 0 else 'y' if d in (2, 3, 4) and k in (2, 3) else 'o' if d > 9 or k == 4 else 'Y')
    ring(c, 15.5, 17, 11, 4, 'w', 'g', 'G', 'K')
    return ring(c, 15.5, 9, 7.5, 7, 'l', 'w', 'g', 'K')


def reactor():
    """the great core: a ball of light on a steel foot, a coiled ring round it, lightning between; eight wide and nine high; palette core"""
    c = Canvas(128, 144, CORE)
    cx, cy, rx, ry = 63.5, 92, 54, 38                          # the ring's middle line

    def tube(front):
        """the ring: a tube of steel, wound with blue wire on every other sixteenth of it"""
        for tone, wire, r, up in (('K', 'K', 9.5, 0), ('G', 'B', 8.5, 0), ('g', 'b', 6.6, 1.2), ('w', 'c', 2.6, 4)):
            for i in range(700):
                t = i / 700 * 2 * math.pi
                if (math.sin(t) >= -.02) != front:
                    continue
                x, y = cx + rx * math.cos(t), cy + ry * math.sin(t) - up
                wound = (t / (2 * math.pi) * 16 + .5) % 2 < 1
                c.fill(lambda a, b: (a - x) ** 2 + (b - y) ** 2 <= r * r, wire if wound else tone, (int(x - r) - 1, int(y - r) - 1, int(x + r) + 2, int(y + r) + 2))

    def foot(x, y):
        return 17 + max(0, y - 104) * 1.1 - abs(x - 63.5) if 84 <= y <= 114 else -1

    def bolt(points):
        path = []
        for (x0, y0), (x1, y1) in zip(points, points[1:]):
            n = max(abs(x1 - x0), abs(y1 - y0), 1)
            path += [(round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n)) for i in range(n + 1)]
        for x, y in path:
            c.rect(x - 1, y - 1, x + 2, y + 2, 'Y')
        for x, y in path:
            c.rect(x, y, x + 1, y + 1, 'l')
    tube(False)
    c.fill(lambda x, y: foot(x, y) > 0, lambda x, y: 'K' if y in (84, 95, 104, 114) or foot(x, y) <= 1 else 'w' if x < 52 else 'g' if x < 72 else 'G')
    c.rect(50, 97, 77, 102, 'y')
    for x in range(50, 78, 5):
        c.v_line(x, 97, 102, 'K')
    for x0, x1 in ((27, 39), (88, 100)):                       # two arms that hold the ball
        c.box(x0, 42, x1, 84, 'K', 'g').v_line(x0 + 1, 43, 83, 'w').v_line(x1 - 1, 43, 83, 'G')
        for y in (46, 58, 70):
            c.rect(x0 + 2, y, x1 - 2, y + 2, 'b')
    dist = lambda x, y, dy=0: math.hypot(x - 63.5, y + dy - 54) / 31
    c.fill(lambda x, y: dist(x, y) <= 1, lambda x, y: 'O' if dist(x, y) > .965 else 'o' if dist(x, y, 4) > .96 else 'Y' if dist(x, y, 4) > .74 else 'y' if dist(x, y, 6) > .42 else 'l')
    c.box(46, 14, 81, 26, 'K', 'g').h_line(47, 80, 15, 'w').h_line(47, 80, 25, 'G').rect(50, 18, 77, 22, 'b').h_line(50, 77, 18, 'c')
    tube(True)
    for way in ([(9, 86), (15, 74), (9, 68), (19, 56), (13, 48), (26, 34), (23, 26), (44, 20)],
                [(22, 117), (28, 105), (24, 100), (34, 90), (31, 82), (41, 76)], [(49, 127), (53, 118), (49, 114), (57, 105)]):
        bolt(way)
    return c.mirror()                                          # it is its own light, so both halves are the same


def press():
    """the machine that makes balls: a hopper, a window with balls in it, a mouth over the belt; five wide and four high; palette gear"""
    c = Canvas(80, 64, GEAR)
    c.fill(lambda x, y: 2 <= y <= 16 and abs(x - 23) < 19 - y * .6, lambda x, y: 'w' if x < 14 + y * .5 else 'G' if x > 30 - y * .5 else 'g').outline('K', True, (0, 0, 50, 16))
    c.box(3, 16, 76, 57, 'K', 'r').rect(4, 17, 75, 18, '*').v_line(4, 17, 56, '*').rect(74, 18, 75, 56, 'R').rect(5, 53, 75, 56, 'R')
    c.box(8, 22, 38, 47, 'K', 'B').h_line(9, 37, 23, 'b')
    for x, y, a, b in ((10, 38, 'r', 'R'), (19, 38, 'b', 'c'), (28, 38, 'y', 'Y'), (14, 30, 'r', 'R'), (24, 30, 'b', 'c')):
        ball(c, x, y, a, b)
    c.box(44, 21, 70, 30, 'K', 'w').rect(47, 24, 49, 27, 'r').rect(52, 24, 54, 27, 'y').rect(57, 24, 59, 27, 'n').rect(62, 24, 67, 27, 'k').h_line(63, 65, 26, 'n')
    c.box(48, 35, 71, 57, 'K', 'k').rect(49, 36, 70, 39, 'g').h_line(49, 70, 40, 'K').box(54, 41, 65, 46, 'K', 'w')
    ball(c, 56, 49, 'r', 'R')
    for x in range(8, 40):
        c.rect(x, 50, x, 52, 'y' if x // 4 % 2 else 'k')
    c.box(5, 57, 14, 62, 'K', 'G').box(65, 57, 74, 62, 'K', 'G')
    return c.box(54, 3, 64, 16, 'K', 'g').v_line(55, 4, 15, 'w').v_line(63, 4, 15, 'G').box(52, 1, 66, 5, 'K', 'Y').h_line(53, 65, 2, 'y')


def switch(way):
    """a lever on a box, one wide and two high; palette gear"""
    c = Canvas(16, 32, GEAR).box(1, 16, 14, 29, 'K', 'g').h_line(2, 13, 17, '*').rect(2, 26, 13, 28, 'G').box(4, 19, 11, 24, 'K', 'k')
    left = way == 'left'
    d, tones = (-1, 'yrR') if left else (1, 'cbB')
    for k in range(13):
        x = 7 + round(k * .3 * d)
        c.dot(x - 1, 21 - k, 'K').dot(x + 2, 21 - k, 'K').rect(x, 21 - k, x + 1, 21 - k, 'w')
    return ring(c, 7.5 + 4 * d, 6, 3.6, 3.6, *tones, 'K').rect(*((3, 27, 5, 27) if left else (10, 27, 12, 27)), tones[1])


def box_of_balls():
    """an open steel box full of balls, two wide and two high; palette gear"""
    c = Canvas(32, 32, GEAR).box(1, 6, 30, 16, 'K', 'k')
    for x, y, a, b in ((2, 5, 'r', 'R'), (10, 3, 'b', 'B'), (18, 4, 'r', 'R'), (22, 6, 'y', 'Y'), (6, 9, 'r', 'R'), (14, 9, 'y', 'Y'), (20, 10, 'b', 'B')):
        ball(c, x, y, a, b)
    c.box(1, 15, 30, 29, 'K', 'g').h_line(2, 29, 16, '*').rect(2, 26, 29, 28, 'G').v_line(1, 6, 15, 'K').v_line(30, 6, 15, 'K')
    return ball(c.v_line(9, 17, 27, 'G').v_line(22, 17, 27, 'G'), 12, 18)


def papers():
    """papers on the floor; one tile, walked over; palette core"""
    c = Canvas(16, 16, CORE)
    for x, y in ((1, 2), (8, 7)):
        c.box(x, y, x + 6, y + 7, 'G', 'l').h_line(x + 2, x + 4, y + 2, 'g').h_line(x + 2, x + 4, y + 4, 'g')
    return c


def fallen_chair():
    """an office chair that fell over, one tile; palette core"""
    c = Canvas(16, 16, CORE).box(0, 2, 3, 13, 'K', 'b').v_line(1, 3, 12, 'c').box(3, 4, 8, 11, 'K', 'B').h_line(4, 7, 5, 'b').box(8, 6, 12, 9, 'K', 'g')
    return c.box(11, 2, 13, 13, 'K', 'w').rect(13, 1, 15, 3, 'K').rect(13, 12, 15, 14, 'K')


def busy_desk():
    """a desk with a screen that is still on and papers all over it, two wide and two high; palette core"""
    c = Canvas(32, 32, CORE).box(0, 13, 31, 22, 'K', 'w').h_line(1, 30, 14, 'l').h_line(1, 30, 21, 'g').box(1, 22, 30, 29, 'K', 'g')
    c.box(11, 22, 20, 29, 'K', 'k').h_line(3, 9, 25, 'G').h_line(22, 28, 25, 'G').h_line(2, 10, 28, 'G').h_line(21, 29, 28, 'G')
    c.box(3, 2, 17, 15, 'K', 'g').box(5, 4, 15, 12, 'K', 'B').h_line(7, 12, 6, 'c').h_line(7, 10, 8, 'y').h_line(7, 13, 10, 'c')
    c.box(20, 15, 25, 20, 'G', 'l').box(23, 17, 29, 21, 'G', 'l').h_line(25, 27, 19, 'g')
    return c.box(26, 10, 29, 15, 'K', 'r').box(6, 17, 16, 19, 'G', 'g')


def make(general):
    del general
    s = Hall('gTileset_KalosPowerhouse', {'plant': PLANT_COLOURS, 'works': WORKS_COLOURS, 'core': CORE_COLOURS, 'gear': f.GEAR_COLOURS},
             {'fac': ('facility', (6,))})
    a = s.letters
    s.wall('plant', 'W', 'plant', PLANT, plant_top, plant_low, 'teal steel with a blue band')
    s.wall('piped', 'P', 'plant', PLANT, pipes([(5, 8, 'T*t')], plant_top), pipes([(1, 6, 'Ffg')], plant_low), 'the same wall behind two pipes')
    s.wall('factory', 'F', 'works', WORKS, factory_top, factory_low, 'red steel, yellow and black at its foot')
    s.cap('w', 'plant', PLANT, 'K*Fg', 'top of a steel wall')
    s.floor('plant', '.', 'plant', PLANT, plates, {'f': 'g', 'F': 'g', 'g': 'h'}, 'steel plates', 'lua~i=g')
    s.floor('factory', 'f', 'works', WORKS, cement, {'f': 'g', 'F': 'g', 'g': 'h'}, 'cement', '1234m')
    glow = Canvas(16, 16, CORE).fill(lambda x, y: True, lambda x, y: {'g': 'Y', 'F': 'l', 'f': 'e'}[plates(x, y)])
    a['l'] = {'name': "steel plates in the reactor's yellow light", 'fill': [s.ground_tile([Layer(glow, 'core')], 0, None)]}
    s.edged('d', 'the deep under the reactor', lambda sides: (pit(sides), 'plant'), lambda sides: hazard(sides, PLANT), 'plant', 'g', solid=True, look='pit')
    s.edged('g', 'grating of a bridge, a rail where it ends', (grating(), 'plant'), rail, 'plant', '.l', look='bridge')
    s.lines('=', 'thick pipe', 'plant', pipe, ('plant', 'open'))
    s.lines('~', 'thick black cable, stepped over', 'plant', cables, ('plant', 'open'), solid=False)
    s.lines('u', 'low wall of a cubicle', 'plant', partition, ('plant', 'open'))
    for n, way in (('1', 'right'), ('2', 'left'), ('3', 'up'), ('4', 'down')):
        s.edged(n, 'belt that carries you ' + way, (belt(way), 'works'), belt_rail, 'works', '1234', behaviour=WALK[way])
    balls = [ball(Canvas(16, 16, GEAR), 4, 2, *tones) for tones in ('rR', 'rR', 'bB', 'yY')]
    a['m'] = {'name': 'raised belt with balls on it, from left to right only', 'solid': True, 'fill': [s.cell([Layer(carried(), 'works'), Layer(b, 'gear')], 0, 0) for b in balls]}
    plant, factory, both, free = ['plant'], ['factory'], ['plant', 'factory'], ('open', 'open')
    s.hoenn('table with a laptop', 'fac', [[867, 868], [875, 876]], free, both, [[0, 0], [1, 1]])
    s.hoenn('stool', 'fac', [[865]], ('open',), both, [[0]])
    s.hoenn('cupboard with dials', 'fac', [[560], [696], [885]], AGAINST, both, [[1], [1], [0]])
    s.mat('gear', GEAR, 'KRrY')
    s.put('door', [(doorway(False), 'plant')], ('top', 'low'), ['plant', 'factory', 'piped'], [[1, 1, 1], [1, 0, 1]], door=(1, 1), behaviour={(1, 1): STAIR})
    s.put('door, shut', [(doorway(True), 'plant')], ('top', 'low'), both, note='the same door shut: solid, no way')
    s.put('warning lamp', [(lamp(), 'core')], ('top',), ['plant', 'factory', 'piped'])
    s.put('slot for a key card', [(card_slot(), 'core')], ('low',), both)
    s.put('switchboard', [(switchboard(), 'core')], ('top', 'low'), plant)
    s.put('coil', [(coil(), 'core')], ('open',) * 4, plant, over=(0,))
    s.put('the great core', [(reactor(), 'core')], ('open',) * 9, ['pit'], note='stands in the deep (letter d); a bridge (letter g) comes to its foot from below')
    s.put('desk left in a hurry', [(busy_desk(), 'core')], free, plant)
    s.put('papers on the floor', [(papers(), 'core')], ('open',), plant, [[0]])
    s.put('fallen chair', [(fallen_chair(), 'core')], ('open',), plant)
    s.put('machine that makes balls', [(press(), 'gear')], ('low', 'floor', 'open', 'open'), factory, note='its mouth is over the fourth column: a belt begins below it')
    for way in ('left', 'right'):
        s.put('switch to the ' + way, [(switch(way), 'gear')], free, factory)
    s.put('box of balls', [(box_of_balls(), 'gear')], free, factory)
    s.put('healing machine', [(f.healing_machine(), 'gear')], AGAINST, factory)
    return s, "drawn here: walls, floors, belts, pipes, the core, the machine that makes balls; laptops and cupboards from Hoenn's Facility"
