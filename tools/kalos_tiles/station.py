"""KalosStation: the halls of the railway (brown brick, ticket gates, the TMV at its platform) and of Coumarine's monorail (a car on its
beam, the bay behind the glass).
"""
import math

import furniture as f
from build import Layer
from canvas import Canvas
from furniture import GEAR, OAK, ball
from labkit import AGAINST, STAIR, Hall, tile

BRICK_COLOURS = '4c343c cf9c74 b67f5c a36c53 f4ead2 dfcaa4 bd9f7c e6d8bc f0e6d0 d2c0a0 b8a486 8f857c 706660 554c50 ecc452'.split()
BRICK = {c: i for i, c in enumerate(' KlbdwctfFghqQjy')}
TRAIN_COLOURS = '2c3450 ffffff e2e7ef b9c1d1 8a92aa 46599a 34427a 6c86c8 f0954a c85c48 b0def4 68a4d4 373d54 f8e2a0 48a8a4'.split()
TRAIN = {c: i for i, c in enumerate(' K*wgGnNboOcCkye')}
SEA_COLOURS = '344468 ffffff a4d8f6 c8ebf8 5c9ce2 4680cc 8cc4f2 80b068 5c8c54 d0b898 a48c74 dfe6ee b2becd 808ea8 d25a52'.split()
SEA = {c: i for i, c in enumerate(' K*sSaAlhHrRfFDe')}


# ---- walls ----
def bricks(x, y):
    row, v = y // 4, y % 4
    if v == 3 or (x + row % 2 * 4) % 8 == 7:
        return 'd'
    return 'l' if v == 0 and (x + row % 2 * 4) % 8 < 6 else 'b'


def brick_top(x, y):
    return 'KwctK'[y] if y < 5 else 'd' if y == 5 else bricks(x, y - 1)


def brick_low(x, y):
    if y < 8:
        return bricks(x, y - 1)
    return 'K' if y in (8, 15) else 'w' if y == 9 else 't' if x == 15 or y == 14 else 'c'


def sky(x, y):
    """the far sea's edge is at the foot of the first row"""
    return 'S' if y > 6 else 's'


FAR_LIGHTS = {(x + k, y) for x, y, n in ((3, 2, 6), (10, 7, 5), (1, 11, 4)) for k in range(n)}


def far_sea(x, y):
    return 'l' if (x, y) in FAR_LIGHTS else 'a'


def framed(base, sill=False, top=False):
    """glass between thin white bars, a tile to a pane"""
    def pane(x, y):
        if top and y < 4:
            return 'KfFD'[y]
        if sill and y > 10:
            return 'KfFFD'[y - 11]
        return {0: 'F', 1: 'D'}.get(x) or base(x, y)
    return pane


def roofed(base):
    """no glass at all: the edge of the roof above"""
    return lambda x, y: 'KfFD'[y] if y < 4 else 'e' if y < 7 and x % 8 < 7 else 'K' if y == 7 and x % 8 < 7 else base(x, y)


# ---- floors, the track, the edge of the platform ----
def slabs(x, y):
    """light stone, a small dark stone where four meet"""
    a, b = min(x, 15 - x), min(y, 15 - y)
    if a + b < 3:
        return 'h' if a + b == 2 else 'g'
    return 'g' if x == 15 or y == 15 else 'F' if x == 0 or y == 0 else 'f'


def paving(x, y):
    return 'h' if y % 8 == 7 or (x + y // 8 * 8) % 16 == 15 else 'f' if y % 8 == 0 else 'g'


def edge(x, y):
    """the edge of the platform: white coping, then a yellow line"""
    if y < 5:
        return 'w' if y < 2 else 'c' if y < 4 else 'K'
    return 'y' if 6 < y < 11 and x % 4 < 3 and y % 2 else 't' if 6 <= y <= 11 else paving(x, y)


def gravel(x, y):
    return 'q' if (x * 5 + y * 3) % 16 in (0, 1) else 'j' if (x * 3 + y * 7) % 16 == 5 else 'Q'


def track(rails, ties):
    """rails: the rows where a rail lies; ties: the first and the last row of the sleepers"""
    def tone(x, y):
        for r in rails:
            if r <= y <= r + 2:
                return 'wtK'[y - r]
        return ('K' if x % 8 == 5 else 'd' if x % 8 > 1 else gravel(x, y)) if ties[0] <= y <= ties[1] else gravel(x, y)
    return tone


def beam():
    """the monorail's beam: white with a red band, its shade on what is below"""
    c = Canvas(16, 16, SEA)
    for y, tone in enumerate('KffeeeFFDDK'):
        c.h_line(0, 15, y + 2, tone)
    return c.v_line(15, 7, 11, 'D')


def fence(near):
    """a low railing of steel with a post on every tile"""
    c = Canvas(16, 16, TRAIN)
    n, e, s, w = (k in near for k in 'NESW')
    if n or s:
        c.rect(5, 0 if n else 2, 10, 15 if s else 12, 'K').rect(6, 0 if n else 3, 9, 15 if s else 11, 'g').v_line(6, 0 if n else 3, 15 if s else 11, '*')
    if e or w or not near:
        a, b = 0 if w else 2, 15 if e else 13
        for x in range(a + (0 if w else 1), b + 1, 4):
            c.rect(x, 5, x + 1, 13, 'G')
        c.rect(a, 2, b, 5, 'K').h_line(a + (not w), b - (not e), 3, '*').h_line(a + (not w), b - (not e), 4, 'g')
        c.rect(a, 12, b, 14, 'K').h_line(a + (not w), b - (not e), 13, 'G')
    c.box(5, 1, 10, 14, 'K', 'g').v_line(6, 2, 13, '*').v_line(9, 2, 13, 'G') if not (n and s and not e and not w) else None
    if s and not (n and not e and not w):
        c.v_line(5, 14, 15, 'K').v_line(10, 14, 15, 'K').rect(6, 14, 9, 15, 'g').v_line(6, 14, 15, '*')
    return c


# ---- the trains ----
def hull(x, y):
    """the side of the TMV, by the row: dark roof, a blue band for the windows, an orange line, silver"""
    if y < 9:
        return 'K' if y == 2 else 'b' if y < 5 else 'n' if y < 8 else 'N'
    return 'K' if y in (9, 38) else 'w' if y == 10 else 'n' if y < 25 else 'o' if y < 27 else 'O' if y == 27 else '*' if y < 30 else 'w' if y < 34 else 'g' if y < 37 else 'G'


def bogies(c, x0, x1, wheels):
    c.rect(x0, 39, x1, 44, 'k').h_line(x0, x1, 45, 'K')
    for x in wheels:
        c.fill(lambda a, b: (a - x) ** 2 + (b - 42.5) ** 2 <= 20, 'K').fill(lambda a, b: (a - x) ** 2 + (b - 42.5) ** 2 <= 9, 'G').rect(int(x), 42, int(x) + 1, 43, 'w')
    return c


def pane(c, x, y, w, h):
    c.box(x, y, x + w - 1, y + h - 1, 'K', 'C')
    return c.fill(lambda a, b: True, lambda a, b: 'c' if (a - x) + (b - y) < w * .62 or 0 <= (a - x) + (b - y) - w * .95 < 2 else None, (x + 1, y + 1, x + w - 2, y + h - 2))


def coach(open_=False):
    """a coach of the TMV, four wide and three high; it goes on left and right. open_: with a door that is open, two wide"""
    c = Canvas(64, 48, TRAIN).fill(lambda x, y: 2 <= y <= 38, hull)
    bogies(c, 0, 63, () if open_ else (15.5, 47.5))
    for x in (2, 50) if open_ else (2, 18, 34, 50):
        pane(c, x, 12, 12, 11)
    if open_:
        c.box(16, 9, 47, 45, 'K', 'w').box(18, 11, 45, 45, 'K', 'y').rect(19, 12, 44, 13, 'G').box(24, 16, 39, 27, 'K', 'C').rect(25, 17, 31, 21, 'c')
        c.rect(19, 32, 44, 37, 'O').h_line(19, 44, 32, 'K').rect(19, 38, 44, 44, 'k').h_line(19, 44, 38, 'K').h_line(19, 44, 41, 'G')
        c.rect(19, 12, 20, 44, 'n').rect(43, 12, 44, 44, 'n').rect(16, 45, 47, 47, 'K').rect(17, 46, 46, 46, 'g')
    return c


def nose(left=True):
    """the front of the TMV, five wide and three high, its nose to the left"""
    c = Canvas(80, 48, TRAIN)
    top = lambda x: 2 + 31 * max(0, (62 - x) / 60) ** 1.7
    low = lambda x: 38 if x > 8 else 38 - (8 - x) * .5
    c.fill(lambda x, y: x >= 1 and top(x) <= y <= low(x), lambda x, y: hull(x, y) if y > 24 or x > 52 else 'n' if hull(x, y) in 'KwbN' else hull(x, y))
    for x in range(1, 63):                                     # light along the slope of the nose
        y = round(top(x))
        c.dot(x, y + 1, 'b').dot(x, y + 2, 'b')
    c.outline('K', True, (0, 0, 66, 38))
    c.fill(lambda x, y: top(x) + 3 <= y <= 21 and 22 <= x - (21 - y) * .9 <= 41, lambda x, y: 'c' if 27 < x - (21 - y) * .5 < 34 else 'C')
    for y in range(6, 22):                                     # the frame of the windscreen
        for x in range(18, 60):
            if c.get(x, y) in (TRAIN['c'], TRAIN['C']) and not all(c.get(*p) in (TRAIN['c'], TRAIN['C'], TRAIN['K']) for p in ((x + 1, y), (x - 1, y), (x, y - 1), (x, y + 1))):
                c.dot(x, y, 'K')
    pane(c, 66, 12, 12, 11)
    c.box(7, 28, 14, 32, 'K', 'y').rect(8, 29, 10, 30, '*')
    for x, y in ((k, v) for k in range(1, 9) for v in range(39, 45)):
        c.dot(x, y, 0)
    bogies(c, 9, 79, (31.5, 55.5))
    c.v_line(9, 39, 45, 'K')
    if not left:
        c.px = c.px[:, ::-1].copy()
    return c


def monorail():
    """a car of the monorail with its doors open, the sea seen through it; eight wide and three high; palette train"""
    c = Canvas(128, 48, TRAIN)
    side = lambda y: max(0, (14 - y) * .9) ** 1.15 if y < 14 else max(0, (y - 33) * .8)
    c.fill(lambda x, y: 2 <= y <= 41 and side(y) + 1 <= x, lambda x, y: '*' if y < 6 else 'w' if y < 24 else 'e' if y < 29 else 'g' if y < 36 else 'G')
    c.outline('K').h_line(12, 63, 7, 'g')
    c.fill(lambda x, y: 9 <= y <= 22 and side(y) + 4 <= x <= 15, 'K').fill(lambda x, y: 10 <= y <= 21 and side(y) + 5 <= x <= 14, lambda x, y: 'c' if x + y < 24 else 'C')
    pane(c, 19, 9, 13, 14)
    pane(c, 34, 9, 13, 14)
    c.rect(4, 25, 7, 27, 'y')
    c.box(48, 6, 63, 47, 'K', 'w').rect(51, 9, 63, 44, 'y').v_line(50, 8, 44, 'K').h_line(50, 63, 8, 'K').rect(51, 9, 53, 44, 'g').v_line(53, 9, 44, 'K')
    c.rect(56, 12, 63, 24, 'K').rect(57, 13, 63, 18, 'c').rect(57, 19, 63, 23, 'b').rect(54, 28, 63, 33, 'e').h_line(54, 63, 28, 'K').h_line(54, 63, 34, 'K')
    c.rect(54, 35, 63, 44, 'G').h_line(54, 63, 39, 'g').h_line(54, 63, 43, 'g').rect(48, 45, 63, 47, 'K').rect(49, 46, 63, 46, 'g').rect(63, 7, 63, 7, 'w')
    c.fill(lambda x, y: x < 64 and not c.get(x, y), lambda x, y: 'KwwOOOggGGK'[y - 34], (0, 34, 63, 44))      # the beam it rides on
    return c.mirror()


def buffer():
    """the end of the line: a block with a red and white beam and a lamp; two wide and two high; palette sea"""
    c = Canvas(32, 32, SEA).box(3, 13, 28, 30, 'K', 'F').h_line(4, 27, 14, 'f').v_line(27, 15, 29, 'D').h_line(4, 27, 29, 'D')
    c.box(1, 8, 30, 17, 'K', 'f').fill(lambda x, y: (x + y) % 12 < 6, 'e', (2, 9, 29, 16)).h_line(2, 29, 9, '*')
    c.box(13, 1, 18, 8, 'K', 'e').rect(14, 2, 15, 4, '*')
    return c.rect(8, 21, 12, 25, 'D').rect(19, 21, 23, 25, 'D')


# ---- in the hall ----
def gates():
    """three ticket machines and the two ways between them, five wide and two high; palette train"""
    c = Canvas(80, 32, TRAIN)
    for k in range(3):
        x = k * 32
        c.box(x + 2, 4, x + 13, 30, 'K', 'g').rect(x + 3, 5, x + 12, 15, 'w').h_line(x + 3, x + 12, 5, '*').v_line(x + 3, 5, 29, '*').h_line(x + 2, x + 13, 16, 'K')
        c.rect(x + 4, 18, x + 12, 27, 'n').h_line(x + 4, x + 12, 18, 'b').h_line(x + 3, x + 12, 29, 'G')
        c.box(x + 5, 7, x + 10, 10, 'K', 'e').rect(x + 5, 13, x + 10, 13, 'K').art(x + 5, 20, ['   *  ', '   ** ', ' *****', '   ** ', '   *  '])
        if k:
            c.box(x - 3, 9, x + 2, 14, 'K', 'o').h_line(x - 2, x + 1, 10, 'y')
        if k < 2:
            c.box(x + 13, 9, x + 18, 14, 'K', 'o').h_line(x + 14, x + 17, 10, 'y')
    return c


def great_clock():
    """a clock as tall as two men on a post of dark wood, four wide and six high; its head is walked behind; palette oak"""
    c = Canvas(64, 96, OAK)
    c.fill(lambda x, y: 52 <= y <= 82 and abs(x - 31.5) < 8 + max(0, y - 72) * .8 + max(0, 60 - y) * .8, lambda x, y: 'l' if x < 27 else 'd' if x > 36 + max(0, y - 72) * .5 else 'm').outline('K')
    c.box(12, 82, 51, 88, 'K', 'm').h_line(13, 50, 83, 'l').box(7, 88, 56, 95, 'K', 'd').h_line(8, 55, 89, 'l').h_line(8, 55, 90, 'm')
    c.box(26, 64, 37, 74, 'K', 'y').h_line(27, 36, 73, 'o')
    d = lambda x, y, dx=0, dy=0: math.hypot(x - 31.5 - dx, y - 31.5 - dy)
    c.fill(lambda x, y: abs(x - 31.5) < 5 - abs(y - 2.5) * 1.1 and y < 6, 'o').outline('K', True, (22, 0, 41, 5))
    c.fill(lambda x, y: d(x, y) <= 28.6, lambda x, y: 'K' if d(x, y) > 27.6 or 21.4 < d(x, y) <= 22.6 else ('m' if (x - 31.5) + (y - 31.5) > 18 else 'y' if (x - 31.5) + (y - 31.5) < 0 else 'l') if d(x, y) > 22 else 'v' if d(x, y, 1.5, 1.5) > 20.6 else 'w' if d(x, y) > 9 else '*')
    for k in range(12):
        a, b = math.sin(k * math.pi / 6), -math.cos(k * math.pi / 6)
        for r in range(16 if k % 3 == 0 else 18, 21):
            x, y = 31.5 + a * r, 31.5 + b * r
            c.rect(round(x - .5), round(y - .5), round(x + .5), round(y + .5), 'k' if k % 3 == 0 else 'm')
    for (dx, dy), size in (((-9, -6), 3), ((12, -9.5), 2)):          # ten past ten
        for k in range(25):
            x, y = 31 + dx * k / 24, 31 + dy * k / 24
            c.rect(round(x), round(y), round(x) + size - 1, round(y) + size - 1, 'k')
    return c.rect(30, 30, 33, 33, 'K').rect(31, 31, 32, 32, 'R')


def arch():
    """an arch of light stone in the wall and the way through it, four wide and two high; palette brick"""
    c = Canvas(64, 32, BRICK)
    d = lambda x, y: math.hypot((x - 31.5) / 26, (y - 28) / 27)
    c.fill(lambda x, y: d(x, y) <= 1 and y <= 28 or y > 28 and abs(x - 31.5) < 26, lambda x, y: 'w' if (x - 31.5) * .6 + (y - 28) * .8 < -14 else 'c').outline('K')
    for k in range(1, 9):
        a = math.pi * k / 9
        for r in range(200, 262):
            c.dot(round(31.5 + r / 10 * math.cos(a)), round(28 - r / 10 * math.sin(a) * 27 / 26), 't')
    inner = lambda x, y: math.hypot((x - 31.5) / 19, (y - 28) / 20) <= 1 and y <= 28 or y > 28 and abs(x - 31.5) < 19
    c.fill(inner, 'K').fill(lambda x, y: math.hypot((x - 31.5) / 18, (y - 28) / 19) <= 1 and y <= 28 or y > 28 and abs(x - 31.5) < 18, lambda x, y: 'j' if y < 24 else 'Q' if y < 28 else 'q')
    return c.box(27, 0, 36, 8, 'K', 'w').rect(35, 1, 35, 7, 't')


def arched_window():
    """two wide and two high; palette train"""
    c = Canvas(32, 32, TRAIN)
    shape = lambda x, y, r: math.hypot(x - 15.5, y - 16) <= r and y <= 16 or 16 < y < 28 - (13 - r) and abs(x - 15.5) < r
    c.fill(lambda x, y: shape(x, y, 13.4), 'w').outline('K')
    c.fill(lambda x, y: shape(x, y, 10.4), 'K').fill(lambda x, y: shape(x, y, 9.4), lambda x, y: 'c' if x + y < 26 or 30 < x + y < 33 else 'C')
    c.v_line(15, 6, 24, 'w').v_line(16, 6, 24, 'g').h_line(6, 25, 16, 'w').h_line(6, 25, 17, 'g')
    return c.box(1, 25, 30, 29, 'K', 'w').h_line(2, 29, 28, 'g')


def board():
    """the board of departures, four wide and two high; palette train"""
    c = Canvas(64, 32, TRAIN).box(1, 3, 62, 29, 'K', 'G').h_line(2, 61, 4, 'g').box(4, 6, 59, 27, 'K', 'k')
    c.box(7, 8, 14, 13, 'k', 'n').h_line(9, 12, 10, '*').h_line(9, 12, 11, '*').h_line(18, 30, 10, '*').h_line(18, 28, 11, 'g')
    for k, y in enumerate((16, 20, 24)):
        for x0, x1 in ((7, 14), (18, 25), (27, 27 + 4 * (3 - k)), (47, 51), (53, 56)):
            c.rect(x0, y, x1, y + 1, 'y' if x0 < 47 else 'e' if k else 'o')
    return c


def poster():
    """a poster of the train between hills, two wide and two high; palette train"""
    c = Canvas(32, 32, TRAIN).box(3, 3, 28, 28, 'K', '*').box(5, 5, 26, 26, 'K', 'c')
    c.fill(lambda x, y: math.hypot(x - 20, y - 11) <= 3.5, 'y').fill(lambda x, y: y > 17 - 3 * math.sin((x - 5) / 6) and 6 <= x <= 25 and y < 26, 'e')
    c.fill(lambda x, y: 6 <= x <= 25 and 17 <= y <= 22 and x + (y - 22) * -1.2 > 11 - (y - 17) * 0, 'n').h_line(9, 25, 21, 'o').h_line(8, 25, 22, 'w')
    for x in (16, 20, 24):
        c.rect(x, 18, x + 1, 19, 'y')
    return c.h_line(6, 25, 23, 'K')


def ticket_window():
    """a window where tickets are sold, three wide and two high; palette oak"""
    c = Canvas(48, 32, OAK).box(1, 1, 46, 31, 'K', 'm').h_line(2, 45, 2, 'l').v_line(2, 2, 30, 'l').v_line(45, 3, 30, 'd')
    c.box(12, 3, 35, 9, 'K', 'w').rect(15, 5, 32, 7, 'r').rect(18, 6, 29, 6, '*')
    c.box(5, 11, 42, 22, 'K', 'k')
    c.box(7, 12, 13, 21, 'K', 'd').h_line(8, 12, 15, 'y').h_line(8, 12, 18, 'r').rect(17, 14, 28, 21, 'G').rect(19, 15, 26, 17, 'g')
    for k in range(6):
        c.dot(33 + k, 20 - k, 'g').dot(34 + k, 20 - k, 'g')
    c.box(3, 22, 44, 26, 'K', 'l').h_line(4, 43, 23, 'v').box(20, 22, 27, 25, 'K', 'w').h_line(3, 44, 30, 'd')
    return c


def bench():
    """a long bench of oak on iron feet, three wide and two high; palette oak"""
    c = Canvas(48, 32, OAK)
    for y in (5, 11):
        c.box(1, y, 46, y + 5, 'K', 'm').h_line(2, 45, y + 1, 'l')
    c.box(1, 17, 46, 23, 'K', 'l').h_line(2, 45, 18, 'v').h_line(2, 45, 22, 'm')
    for x in (4, 22, 40):
        c.rect(x, 24, x + 3, 28, 'K').v_line(x + 1, 24, 27, 'G').v_line(x + 1, 7, 9, 'G')
    return c


def suitcases():
    """luggage that waits, two wide and two high; palette oak"""
    c = Canvas(32, 32, OAK).box(8, 1, 14, 6, 'K').box(2, 5, 20, 29, 'K', 'R').h_line(3, 19, 6, 'r').v_line(3, 6, 28, 'r').rect(3, 11, 19, 12, 'D').rect(3, 23, 19, 24, 'D').box(9, 15, 13, 19, 'K', 'y')
    c.box(20, 13, 25, 17, 'K').box(15, 16, 30, 29, 'K', 'm').h_line(16, 29, 17, 'l').h_line(16, 29, 28, 'd').v_line(19, 17, 28, 'd').v_line(26, 17, 28, 'd').rect(21, 21, 24, 23, 'w')
    return c


def column():
    """a column of light stone, one wide and four high; palette brick"""
    c = Canvas(16, 64, BRICK).box(3, 5, 12, 58, 'K', 'c').v_line(4, 6, 57, 'w').v_line(5, 6, 57, 'w').v_line(8, 8, 55, 't').v_line(11, 6, 57, 't').v_line(10, 6, 57, 't')
    c.box(0, 0, 15, 5, 'K', 'c').h_line(1, 14, 1, 'w').box(1, 5, 14, 9, 'K', 'c').h_line(2, 13, 6, 'w')
    return c.box(1, 53, 14, 58, 'K', 'c').h_line(2, 13, 54, 'w').box(0, 57, 15, 63, 'K', 'c').h_line(1, 14, 58, 'w').h_line(1, 14, 62, 't')


def drinks():
    """a machine that sells drinks, two wide and three high; palette gear"""
    c = Canvas(32, 48, GEAR).box(2, 3, 29, 43, 'K', 'r').h_line(3, 28, 4, '*').v_line(3, 4, 42, 'o' if 0 else 'r').v_line(28, 5, 42, 'R').v_line(27, 5, 42, 'R').rect(4, 42, 28, 42, 'R')
    c.box(5, 7, 21, 27, 'K', 'c')
    for j, y in enumerate((9, 18)):
        for k, x in enumerate((7, 11, 15)):
            a = 'byn' if j else 'rbo'
            c.rect(x, y, x + 2, y + 5, a[k]).h_line(x, x + 2, y, '*')
        c.h_line(6, 20, y + 7, 'G')
    return c.box(23, 9, 26, 17, 'K', 'k').rect(24, 10, 25, 11, 'n').box(6, 31, 25, 38, 'K', 'k').h_line(7, 24, 37, 'G').rect(4, 44, 8, 45, 'K').rect(23, 44, 27, 45, 'K')


def headland():
    """the bay: a green headland with a lighthouse, the red and white houses of a harbour on its beach, two sails; eight wide and three
    high; clear where the window's bars are; palette sea"""
    c = Canvas(128, 48, SEA)
    top = lambda x: 15 - 10 * max(0, math.sin((x - 34) / 92 * math.pi)) ** .8 - 1.6 * math.sin(x / 5.5)
    foot = lambda x: 18 + 19 * max(0, math.sin((x - 34) / 92 * math.pi)) ** .55 + 1.2 * math.sin(x / 4)
    c.fill(lambda x, y: 34 < x < 126 and top(x) < y < foot(x), lambda x, y: 'r' if y > foot(x) - 6 else 'R' if y > foot(x) - 8 else 'h' if (y - top(x)) < 7 + 2 * math.sin(x / 3) else 'H')
    c.outline('K')
    c.box(82, 0, 87, 9, 'K', '*').rect(83, 3, 86, 4, 'e')
    for k, (x, y) in enumerate(((51, 17), (59, 20), (68, 17), (76, 21), (91, 19), (100, 17))):
        c.box(x, y, x + 7, y + 9, 'K', '*').rect(x, y, x + 7, y + 3, 'e' if k % 3 else 'D').h_line(x, x + 7, y, 'K').v_line(x, y, y + 9, 'K').v_line(x + 7, y, y + 9, 'K').rect(x + 3, y + 6, x + 4, y + 8, 'D')
    c.rect(80, 36, 83, 44, 'R').v_line(79, 35, 45, 'K').v_line(84, 35, 45, 'K').h_line(79, 84, 45, 'K')
    for x, y in ((8, 13), (22, 24), (112, 34)):
        c.fill(lambda a, b: y - 7 <= b <= y + 1 and 0 <= a - x < (b - y + 9) * .6, '*').v_line(x - 1, y - 7, y + 2, 'K').h_line(x - 3, x + 5, y + 2, 'K').h_line(x - 2, x + 4, y + 3, 'e')
    for k in range(0, 128, 16):
        c.rect(k, 0, k + 1, 47, 0)
    return c


def sails():
    """a white sail far out, one wide and one high; palette sea"""
    c = Canvas(16, 16, SEA)
    c.fill(lambda a, b: 3 <= b <= 11 and 8 <= a < 8 + (b - 1) * .6, '*').fill(lambda a, b: 6 <= b <= 11 and 8 - (b - 5) * .7 < a < 8, 'f')
    return c.v_line(8, 2, 12, 'K').h_line(3, 13, 12, 'K').h_line(4, 12, 13, 'e').h_line(5, 11, 14, 'K')


def make(general):
    del general
    s = Hall('gTileset_KalosStation', {'brick': BRICK_COLOURS, 'train': TRAIN_COLOURS, 'sea': SEA_COLOURS, 'oak': f.OAK_COLOURS, 'gear': f.GEAR_COLOURS},
             {'lab': ('lab', (8,))})
    a = s.letters
    s.wall('hall', 'W', 'brick', BRICK, brick_top, brick_low, 'light brown brick over a stone foot')
    s.floor('hall', '.', 'brick', BRICK, slabs, {'f': 'g', 'F': 'g', 'g': 'h'}, 'light stone of the hall', 'fe')
    s.floor('platform', 'f', 'brick', BRICK, paving, {}, 'paving of a platform', '.e')
    a['e'] = {'name': "the platform's edge: coping and a yellow line, the track is above it", 'fill': [s.plain(BRICK, 'brick', edge)]}
    for letter, look, what, top, mid, low in (('G', 'glass', 'glass from side to side, sky and sea behind it', framed(sky, top=True), framed(far_sea), framed(far_sea, True)),
                                              ('O', 'air', 'no wall: the open side of the station, sky and sea', roofed(sky), far_sea, far_sea)):
        t, m, l = (s.learn(look, r, s.plain(SEA, 'sea', c)) for r, c in (('top', top), ('mid', mid), ('low', low)))
        a[letter] = {'name': what + ', 2 to 4 rows', 'solid': True, 'edges': True, 'blob': [t] * 3 + [m] * 3 + [l] * 3, 'thin': {'h': [l] * 3}}
    s.learn('sea', 'floor', s.learn('sea', 'open', s.plain(SEA, 'sea', far_sea)))
    a['z'] = {'name': 'the sea below the beam', 'solid': True, 'fill': [s.plain(SEA, 'sea', far_sea)]}
    bed = s.plain(BRICK, 'brick', gravel)
    s.learn('bed', 'open', bed)
    shade = s.learn('bed', 'floor', s.plain(BRICK, 'brick', lambda x, y: 'j' if y < 6 else gravel(x, y)))
    a['q'] = {'name': 'gravel beside a track', 'solid': True, 'edges': True, 'blob': [shade] * 3 + [bed] * 6, 'thin': {'h': [shade] * 3}}
    n, m, l, one = (s.plain(BRICK, 'brick', track(*t)) for t in (((10,), (6, 15)), ((), (0, 15)), ((3,), (0, 8)), ((2, 10), (0, 15))))
    s.learn('bed', 'far rail', n)
    s.learn('bed', 'near rail', l)
    a['r'] = {'name': 'railway track, 2 rows, from left to right', 'solid': True, 'edges': True, 'blob': [n] * 3 + [m] * 3 + [l] * 3, 'thin': {'h': [one] * 3}}
    s.lines('b', "the monorail's beam over gravel, from left to right", 'sea', lambda near: beam(), ('bed', 'open'))
    s.lines('=', "the monorail's beam over the sea, from left to right", 'sea', lambda near: beam(), ('sea', 'open'))
    s.lines('h', 'steel railing', 'train', fence, ('hall', 'open'))
    hall, free = ['hall'], ('open', 'open')
    three, both, train = ('open',) * 3, ['hall', 'platform'], ('floor', 'far rail', 'near rail')
    way = {(1, 2): STAIR, (2, 2): STAIR}
    s.mat('gear', GEAR, 'KRrY')
    s.hoenn('plant', 'lab', [[550], [558]], free, both, [[0], [1]])
    s.hoenn('plant by the wall', 'lab', [[550], [558]], ('low', 'floor'), hall)
    s.put('front of the train', [(nose(), 'train')], train, ['bed'], note='its nose to the left; coaches go on at its right; it stands on the two rows of track (r) and the row above them, right above the edge (e)')
    s.put('back of the train', [(nose(False), 'train')], train, ['bed'], note='the same with its nose to the right')
    s.put('coach', [(coach(), 'train')], train, ['bed'], note='goes on left and right; set as many as fit')
    s.put('coach with an open door', [(coach(True), 'train')], train, ['bed'], [[1] * 4, [1] * 4, [1, 0, 0, 1]], doors=((1, 2), (2, 2)), behaviour=way, note='the door is the way: step up into it from the edge (e)')
    s.put('monorail car', [(monorail(), 'train')], ('floor', 'open', 'open'), ['bed', 'sea'], [[1] * 8, [1] * 8, [1, 1, 1, 0, 0, 1, 1, 1]], doors=((3, 2), (4, 2)), behaviour={(3, 2): STAIR, (4, 2): STAIR},
          note='its last row lies on the row of the beam (b or =), right above the edge (e)')
    s.put('buffer stop', [(buffer(), 'sea')], free, ['bed'])
    s.put('ticket gates', [(gates(), 'train')], free, hall, [[1, 0, 1, 0, 1]] * 2, note='the second and the fourth column are walked through; a railing (h) goes on from its first row')
    s.put('the great clock', [(great_clock(), 'oak')], ('open',) * 6, both, over=(0, 1))
    s.put('arch', [(arch(), 'brick')], ('top', 'low'), hall, [[1] * 4, [1, 0, 0, 1]], doors=((1, 1), (2, 1)), behaviour={(1, 1): STAIR, (2, 1): STAIR})
    s.put('arched window', [(arched_window(), 'train')], ('top', 'low'), hall)
    s.put('board of departures', [(board(), 'train')], ('top', 'low'), hall)
    s.put('poster of the train', [(poster(), 'train')], ('top', 'low'), hall)
    s.put('ticket window', [(ticket_window(), 'oak')], ('top', 'low'), hall)
    s.put('bench', [(bench(), 'oak')], free, both)
    s.put('suitcases', [(suitcases(), 'oak')], free, both)
    s.put('column', [(column(), 'brick')], ('open',) * 4, both, over=(0, 1))
    s.put('drinks machine', [(drinks(), 'gear')], AGAINST, hall)
    s.put('the bay', [(headland(), 'sea')], ('top', 'mid', 'mid'), ['glass'], note='on the first three rows of a glass wall of four (G); its first column is where a pane begins')
    s.put('a sail', [(sails(), 'sea')], ('top',), ['air'])
    return s, "drawn here: brick, glass, floors, track, the TMV, the monorail's car, gates, clock; the plant from Hoenn's Lab"
