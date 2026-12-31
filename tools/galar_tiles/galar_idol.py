"""The temples of the titans: rooms of old brick, an idol on the N wall, round plates in the floor, dark and alight; and the white
sleeper at the bottom of the pit. No set of its own."""
import math

from canvas import Canvas
from gymkit import ellipse, polygon

STONE = '1e1c24 c8bca4 a4977f 847860 665c4a 4c4438 34302c b4b0a8 98948e 7e7a78 646066 4a474e 6c8450 485c3c e8e0cc'.split()
S = {' ': 0, **dict(zip('KwWvVuUfFeEdmMh', range(1, 16)))}
I = {' ': 0, **dict(zip('K123456xoOyzpqr', range(1, 16)))}


def idol_bank(line, body, glow):
    """line; six steps of the body; the dark plate of the face; the eye dark; the eye alight, core and rim; its halo on the plate; three steps of light on a floor plate"""
    core, rim, halo, mid = glow.split()
    return [line, *body.split(), mix(line, body.split()[5], .35), mix(line, body.split()[2], .5), core, rim, halo, core, rim, mid]


def mix(a, b, t):
    pa, pb = ([int(v[k:k + 2], 16) for k in (0, 2, 4)] for v in (a, b))
    return ''.join('%02x' % round(p + (q - p) * t) for p, q in zip(pa, pb))


BANKS = {'orange': idol_bank('3c1c14', 'fcd098 eca860 d08040 a85c30 7c4028 583024', 'fff8d8 ffb040 a04818 e87828'),
         'grey': idol_bank('20222c', 'e8ecf0 c4cad4 9ca4b4 747c90 545a70 3c4054', 'ffffff ff7058 7c2c34 d84848'),
         'green': idol_bank('143c38', 'e0fce8 b0ecc8 78d0a8 48a888 307c70 245c58', 'ffffff 80fce0 288c84 48d8c0'),
         'yellow': idol_bank('44300c', 'fff8b8 f8e068 dcb838 b08c28 806420 5c481c', 'ffffff 88e8ff 2c6c9c 50b8f0'),
         'magenta': idol_bank('380c30', 'ffc0dc f088b4 d05490 a03474 74245c 501c44', 'ffffff ffe070 9c2c3c f89848')}

# the eyes, on a field of seven by seven
FACES = {'rock': ['x..x..x', '.......', '.......', '...x...', '.......', '.......', 'x..x..x'],
         'iron': ['...x...', '.x...x.', '.......', '...x...', '.......', '.x...x.', '...x...'],
         'iceberg': ['...x...', '.......', '.......', 'x..x..x', '.......', '.......', '...x...'],
         'spark': ['x.....x', '..x....', '.......', '...x...', '.......', '....x..', 'x.....x'],
         'dragon': ['x.....x', '.x...x.', '.......', '...x...', '.......', '..x.x..', '.......']}


def bricks(x, y, seed=0):
    row, ry = divmod(y, 8)
    rx = (x + row % 2 * 8) % 16
    if ry == 7 or rx == 15:
        return 'u'
    k = (row * 5 + (x + row % 2 * 8) // 16 * 3 + seed) % 4
    return 'W' if ry == 0 or rx == 0 and ry < 6 else 'V' if ry == 6 else 'v'


def wall(x, y, near):
    """old brick, four rows: a course of long stones on top, a dark foot"""
    if not near & 1:
        if y < 9:
            return 'K' if y in (0, 8) else 'h' if y == 1 else 'V' if y == 7 else 'V' if x == 15 else 'w' if y < 4 else 'W'
        return 'u' if y < 11 else bricks(x, y)
    if not near & 4 and y > 6:
        return 'K' if y in (7, 15) else 'W' if y == 8 else 'V' if x == 15 else 'v' if y < 13 else 'u'
    return bricks(x, y)


def top(x, y, near):
    """the wall's mass from above"""
    if not near & 4 and y > 11:
        return 'KVUU'[15 - y]
    if not near & 1 and y < 3:
        return 'KVU'[y]
    if not near & 8 and x < 3:
        return 'KVU'[x]
    if not near & 2 and x > 12:
        return 'KVU'[15 - x]
    row, ry = divmod(y, 8)
    return 'K' if ry == 7 and (x + row * 8) % 16 != 3 or (x + row * 8) % 16 == 15 else 'U'


def flags(k):
    """floor stones, 16 wide; k: 0 to 3 whole ones, 4 cracked, 5 with moss"""
    def colour(x, y):
        if x == 15 or y == 15:
            return 'd'
        if x == 0 or y == 0:
            return 'F'
        if x == 14 or y == 14:
            return 'E'
        if k == 4 and (x, y) in ((4, 1), (5, 2), (5, 3), (6, 4), (7, 5), (7, 6), (8, 7), (9, 7), (10, 8), (10, 9), (11, 10), (6, 6), (5, 7), (4, 8), (3, 8), (11, 11), (12, 12)):
            return 'd'
        if k == 5 and (x - 2) ** 2 + (y - 13) ** 2 < 22 + 7 * math.sin(x * 2.1) or k == 5 and y > 12 and x < 11 or k == 5 and x < 3 and y > 5:
            return 'm' if (x + y) % 5 else 'M'
        if k == 1 and (x, y) in ((4, 5), (5, 5), (10, 11)):
            return 'E'
        return 'e'
    return Canvas(16, 16, S).fill(lambda x, y: True, colour)


def plate(size=2, lit=False):
    """a round plate in the floor. Dark: letters of STONE; alight: letters of an idol's bank"""
    n = size * 16
    c = Canvas(n, n, I if lit else S)
    m, r = n / 2 - .5, n / 2 - .7
    for y in range(n):
        for x in range(n):
            d = math.hypot(x - m, y - m)
            up = (x - m) + (y - m) < 0
            if d > r:
                continue
            t = d / r
            if lit:
                k = 'K' if d > r - 1 else 'y' if t > .78 else 'z' if t > .66 else 'r' if t > .44 else 'q' if t > .24 else 'p'
            else:
                k = 'K' if d > r - 1 else ('h' if up else 'f') if t > .74 else 'K' if t > .62 else 'E' if t > .3 else 'U'
                if t > .78 and (abs(x - m) < 1 or abs(y - m) < 1):
                    k = 'E'
            c.dot(x, y, k)
    return c


def shine():
    """6 x 2: the floor stones before an idol that is awake, in its colour"""
    c = Canvas(96, 32, I)
    for y in range(32):
        for x in range(96):
            d = math.hypot((x - 47.5) / 48, y / 30)
            if d < 1:
                j, i = y % 16, x % 16
                k = 0 if d < .62 else 1
                c.dot(x, y, '5' if i == 15 or j == 15 else '23'[k] if i == 0 or j == 0 else '34'[k])
    return c


FROST = '6c88a8 e4f4f8 b8d4e0 9cbccc 84a4b8 6c8ca4'.split()
Q = {' ': 0, **dict(zip('Kwabcd', range(1, 7)))}


def breath():
    """3 x 2: breath that hangs in the cold air"""
    c = Canvas(48, 32, Q)
    for x, y, rx, ry in ((9, 21, 8, 3.4), (20, 17, 9, 5), (33, 13, 8, 4), (41, 9, 5, 2.6), (30, 22, 10, 2.6)):
        ellipse(c, x, y, rx, ry, 'a')
    for x, y, rx, ry in ((9, 20, 5.5, 1.6), (20, 15.5, 6.5, 2.8), (33, 11.6, 5.5, 2), (42, 8.4, 3, 1)):
        ellipse(c, x, y, rx, ry, 'w')
    for x, y, rx, ry in ((25, 19.6, 6, 1), (37, 15, 3, .8)):
        ellipse(c, x, y, rx, ry, 'b')
    return c


def rime(x, y, near):
    """a skin of ice on the floor stones"""
    from galar_caves import far
    d, side = far(x, y, near, 6)
    d += .9 * math.sin((x + y) * math.pi / 4) - 1.4
    if d < 0:
        return None
    if d < 1.2:
        return 'w'
    if x == 15 or y == 15:
        return 'c'
    return 'w' if (x, y) in ((3, 5), (4, 4), (5, 3)) else 'b' if (x, y) in ((9, 11), (10, 10), (11, 10), (12, 9)) else 'a'


def idol(face, crest, lit=False):
    """6 x 6: a giant of cut stone on a low step, arms down to the ground, its eyes on its chest"""
    c = Canvas(96, 96, I)

    def lump(cx, cy, rx, ry, p=2.6, inside=None):
        """a rounded block lit from the upper left"""
        for y in range(int(cy - ry - 1), int(cy + ry + 2)):
            for x in range(int(cx - rx - 1), int(cx + rx + 2)):
                q = abs((x - cx) / rx) ** p + abs((y - cy) / ry) ** p
                if q <= 1:
                    s = (x - cx) / rx * .55 + (y - cy) / ry * .8
                    edge = max(abs((x + a - cx) / rx) ** p + abs((y + b - cy) / ry) ** p for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))) > 1
                    c.dot(x, y, 'K' if edge else '1' if s < -.95 else '2' if s < -.55 else '3' if s < .1 else '4' if s < .6 else '5' if s < .95 else '6')
    c.box(6, 84, 89, 95, 'K', '4').h_line(7, 88, 85, '2').h_line(7, 88, 86, '3').h_line(7, 88, 90, '6').h_line(7, 88, 91, '3').rect(7, 92, 88, 94, '5')
    for x in (26, 47, 68):
        c.v_line(x, 87, 89, '5').v_line(x + 9, 92, 94, '6')
    lump(35, 76, 11, 10)
    lump(60, 76, 11, 10)
    if crest == 'horns':                                               # behind the body
        for f in (1, -1):
            p = lambda *q: [(47.5 + f * x, y) for x, y in q]
            polygon(c, p((14, 22), (30, 17), (36, 1), (24, 9), (8, 16)), 'K')
            polygon(c, p((15, 20), (28, 15.5), (34, 5), (24, 11), (10, 17)), '3' if f > 0 else '2')
    elif crest == 'spikes':
        for x, y, w in ((26, 7, 6), (69, 7, 6), (36, 3, 7), (59, 3, 7), (47, 0, 9)):
            polygon(c, [(x - w, 30), (x - w, y + 9), (x, y), (x + w, y + 9), (x + w, 30)], 'K')
            polygon(c, [(x - w + 1, 30), (x - w + 1, y + 9), (x, y + 1.5), (x, 30)], '1')
            polygon(c, [(x + .5, 30), (x + .5, y + 2), (x + w - 1, y + 9), (x + w - 1, 30)], '3')
    elif crest == 'bolts':
        for f in (1, -1):
            p = lambda *q: [(47.5 + f * x, y) for x, y in q]
            polygon(c, p((10, 22), (20, 12), (14, 11), (30, 0), (26, 8), (33, 8), (20, 22)), 'K')
            polygon(c, p((13, 20), (24, 10.5), (18, 10), (26, 4), (23.5, 9.4), (29, 9.4), (18, 20)), '2' if f < 0 else '3')
    lump(47.5, 42, 27, 31, 3)
    lump(17, 34, 14, 13)
    lump(78, 34, 14, 13)
    lump(14, 57, 10, 16)
    lump(81, 57, 10, 16)
    lump(14, 77, 13, 10)
    lump(81, 77, 13, 10)
    for x in (9, 14, 19, 76, 81, 86):                                  # fingers
        c.v_line(x, 78, 85, 'K')
    if crest == 'rocks':
        for x, y, rx, ry in ((36, 13, 11, 8), (59, 14, 12, 8), (47, 8, 10, 7), (12, 24, 9, 6), (83, 24, 9, 6)):
            lump(x, y, rx, ry, 2.2)
    elif crest == 'dome':
        lump(47.5, 13, 17, 9, 2.2)
        c.h_line(32, 63, 17, 'K').h_line(33, 62, 18, '2')
        for x in (20, 75):
            c.box(x - 4, 38, x + 3, 45, 'K', '2').rect(x - 1, 40, x, 43, 'K')
    for y in (70,):
        c.h_line(27, 68, y, '6').h_line(28, 66, y - 1, '5')
    for y in range(25, 60):                                            # the dark plate of the face
        for x in range(28, 68):
            q = abs((x - 47.5) / 19) ** 4 + abs((y - 42) / 17) ** 4
            if q <= 1:
                c.dot(x, y, 'K' if q > .78 else 'x')
    spots = [(i, j) for j, row in enumerate(FACES[face]) for i, a in enumerate(row) if a == 'x']
    if lit:
        for i, j in spots:
            ellipse(c, 47.5 + (i - 3) * 5, 42 + (j - 3) * 4, 4.4, 4, 'z')
    for i, j in spots:
        x, y = 47.5 + (i - 3) * 5, 42 + (j - 3) * 4
        if lit:
            ellipse(c, x, y, 2.7, 2.6, 'y')
            ellipse(c, x, y, 1.5, 1.5, 'O')
        else:
            ellipse(c, x, y, 2.2, 2.2, 'o')
            c.dot(round(x - .5), round(y + 1.6), '6')
    return c


CREST = {'rock': 'rocks', 'iron': 'dome', 'iceberg': 'spikes', 'spark': 'bolts', 'dragon': 'horns'}
COLOUR = {'rock': 'orange', 'iron': 'grey', 'iceberg': 'green', 'spark': 'yellow', 'dragon': 'magenta'}


def pillar():
    """2 x 4: a pillar of drums against or before the wall"""
    c = Canvas(32, 64, S)
    tone = lambda u: 'w' if u < .14 else 'W' if u < .4 else 'v' if u < .68 else 'V' if u < .88 else 'u'
    for y in range(10, 54):
        for x in range(6, 26):
            c.dot(x, y, 'K' if x in (6, 25) else 'u' if (y - 10) % 11 == 10 else tone((x - 7) / 18))
    for y0, y1 in ((0, 10), (53, 62)):
        for y in range(y0, y1 + 1):
            for x in range(2, 30):
                c.dot(x, y, 'K' if x in (2, 29) or y in (y0, y1) else 'h' if y == y0 + 1 else tone((x - 3) / 25))
    return c


def fallen_bricks():
    """2 x 1"""
    c = Canvas(32, 16, S)
    for x, y, w, h in ((3, 7, 9, 6), (14, 3, 10, 6), (18, 9, 11, 6), (11, 11, 6, 4)):
        c.box(x, y, x + w, y + h, 'K', 'v').h_line(x + 1, x + w - 1, y + 1, 'W').h_line(x + 1, x + w - 1, y + h - 1, 'V')
    return c


def crack():
    """2 x 2 on the wall: bricks that have fallen out, roots in the hole"""
    c = Canvas(32, 32, S)
    c.rect(8, 4, 23, 10, 'K').rect(0, 11, 23, 18, 'K').rect(8, 19, 29, 26, 'K').rect(10, 6, 22, 10, 'U').rect(2, 13, 22, 18, 'U').rect(10, 19, 27, 24, 'U')
    for x, y in ((12, 9), (18, 14), (6, 15), (22, 21), (14, 21)):
        c.dot(x, y, 'M').dot(x + 1, y + 1, 'm').dot(x + 1, y + 2, 'M')
    return c


def doormat():
    """2 x 1: worn stone at the way out, daylight on it"""
    c = Canvas(32, 16, S).fill(lambda x, y: True, lambda x, y: 'e')
    return c.box(1, 1, 30, 15, 'd', 'f').rect(3, 3, 28, 12, 'h').h_line(3, 28, 13, 'F')


# ---- the sleeper ----
WHITE = '3a3c50 ffffff eef0f4 d8dce4 b8bece 949cb4 70788f 505870 e8c84c a8842c c84c48 7c9c58 506c40 343848 242634'.split()
N = {' ': 0, **dict(zip('K*abcdefyYrmMxX', range(1, 16)))}


def sleeper():
    """12 x 8: a giant as white as the stone, sunk in the wall to its waist; its great hands lie on the floor; moss on its shoulders"""
    c = Canvas(192, 128, N)

    def lump(cx, cy, rx, ry, p=2.4):
        for y in range(max(0, int(cy - ry - 1)), min(128, int(cy + ry + 2))):
            for x in range(max(0, int(cx - rx - 1)), min(192, int(cx + rx + 2))):
                q = abs((x - cx) / rx) ** p + abs((y - cy) / ry) ** p
                if q <= 1:
                    s = (x - cx) / rx * .5 + (y - cy) / ry * .85
                    edge = max(abs((x + a - cx) / rx) ** p + abs((y + b - cy) / ry) ** p for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))) > 1
                    c.dot(x, y, 'K' if edge else '*' if s < -.7 else 'a' if s < -.15 else 'b' if s < .45 else 'c' if s < .85 else 'd')
    lump(95.5, 62, 56, 58, 2.8)                                           # the body
    for x0 in (72, 95, 118):                                              # three bands of black over the shoulders
        for y in range(8, 40):
            for x in range(x0 - 4, x0 + 5):
                c.dot(x, y, 'x' if abs(x - x0) < 4 else 'K')
        c.h_line(x0 - 4, x0 + 4, 40, 'K')
    lump(30, 44, 30, 27)                                                  # shoulders
    lump(161, 44, 30, 27)
    lump(23, 78, 20, 27)                                                  # arms
    lump(168, 78, 20, 27)
    lump(29, 109, 28, 18)                                                 # hands
    lump(162, 109, 28, 18)
    for x in (15, 27, 39, 152, 164, 176):
        c.v_line(x, 104, 126, 'K').v_line(x + 1, 106, 124, 'a')
    for cx in (23, 168):                                                  # gold rings round the arms
        for y in range(70, 81):
            for x in range(cx - 21, cx + 22):
                if abs(x - cx) <= 20.5 - abs(y - 75) * .1:
                    c.dot(x, y, 'K' if y in (70, 80) or abs(x - cx) >= 20 else 'y' if y < 76 else 'Y')
    for y in range(52, 104):                                              # the face: a long dark plate; six eyes that are shut
        for x in range(66, 126):
            q = abs((x - 95.5) / 27) ** 3 + abs((y - 77) / 24) ** 3
            if q <= 1:
                c.dot(x, y, 'K' if q > .86 else 'x')
    for dx in (-15, 15):
        for y in (64, 77, 90):
            x = 95 + dx
            c.h_line(x - 4, x + 5, y, 'X').h_line(x - 5, x + 6, y + 1, 'e').h_line(x - 3, x + 4, y + 2, 'f')
    c.box(91, 58, 100, 96, 'K', 'Y').v_line(92, 59, 95, 'y').v_line(93, 59, 95, 'y')
    for cx, cy, rx in ((22, 24, 15), (166, 23, 17), (52, 14, 9), (140, 13, 8)):   # moss
        for x in range(cx - rx, cx + rx + 1):
            t = 1 - ((x - cx) / rx) ** 2
            for y in range(cy - 3, cy + int(9 * t) + (x * 7 % 4)):
                if 0 <= x < 192 and c.px[y, x] not in (0, 1):
                    c.dot(x, y, 'm' if y < cy + 5 * t else 'M')
    def stone(cx, cy, rx, ry):                                            # the rock of the wall, broken where it lies
        pts = [(cx - rx, cy + ry * .4), (cx - rx * .7, cy - ry * .6), (cx - rx * .1, cy - ry), (cx + rx * .7, cy - ry * .5), (cx + rx, cy + ry * .5), (cx + rx * .4, cy + ry), (cx - rx * .6, cy + ry)]
        polygon(c, pts, 'K')
        polygon(c, [(cx + (x - cx) * .8, cy + (y - cy) * .76) for x, y in pts], 'd')
        polygon(c, [(cx - rx * .7, cy + ry * .2), (cx - rx * .5, cy - ry * .45), (cx - rx * .1, cy - ry * .72), (cx + rx * .45, cy - ry * .4), (cx + rx * .1, cy + ry * .1)], 'b')
    for x, y, rx, ry in ((60, 10, 10, 8), (74, 6, 8, 6), (131, 10, 10, 8), (117, 6, 8, 6), (7, 36, 7, 8), (184, 36, 7, 8), (10, 50, 9, 9), (181, 50, 9, 9), (57, 32, 6, 6), (134, 32, 6, 6), (66, 118, 6, 5), (76, 121, 4, 3), (125, 118, 6, 5)):
        stone(x, y, rx, ry)
    return c
