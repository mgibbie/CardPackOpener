"""KalosAquarium: Ambrette's aquarium. White walls with a blue band upstairs, blue light downstairs; tanks from the floor to the ceiling,
a tunnel of glass through the sea, and a golden MAGIKARP.
"""
import math

import furniture as f
from build import Layer
from canvas import Canvas
from furniture import GEAR
from labkit import AGAINST, STAIR, Hall, ring

WHITE_COLOURS = '3c4a78 ffffff ecf2f8 ced9ea a4b4d2 78a8e0 4c7cc4 385a9e c4dcea d8eaf4 a6c6dc 8aaeca 5c86c4 4a70b0 6e98d0'.split()
WHITE = {c: i for i, c in enumerate(' K*wgGbBnfFhHdDe')}
WATER_COLOURS = '26386c ffffff d4f2fc 8cd2f2 5cacE6 4288d0 3068b0 28508e ecdca4 c8b07c e6edf5 b6c5da 7c8cb0 5e6c9a 46527e'.lower().split()
WATER = {c: i for i, c in enumerate(' K*sabcdDyYfFGrR')}
FISH_COLOURS = '2c3058 ffffff f07c5c c44a4a f8b04c f8e27c f4a8c8 cc6c9c 68bc7c 3c8c5c 74b4f2 4272c2 8a6cba d8e0f0 505c94'.split()
FISH = {c: i for i, c in enumerate(' K*rRoypPgGbBvwd')}
GOLD_COLOURS = '5a3a2c fffde8 fff09a f8d24e e2a636 ba7a2c 8c5628 f0f1f6 cacfde 989db8 34365c 6a9cd8 b8d8f0 d85c50 747a9c'.split()
GOLD = {c: i for i, c in enumerate(' K*yoOmMwgGkbcrh')}


# ---- walls and floors ----
def white_top(x, y):
    if y < 4:
        return 'K*gK'[y]
    return 'G' if y == 4 else 'g' if x == 15 or y == 15 else '*' if x == 0 else 'w'


def white_low(x, y):
    if y < 7:
        return 'g' if x == 15 else '*' if x == 0 else 'w'
    return 'K' if y in (7, 15) else 'b' if y == 8 else 'n' if y == 14 else 'B'


def blue_top(x, y):
    if y < 4:
        return 'KebK'[y]
    return 'n' if y == 4 else 'D' if x == 15 or y == 15 else 'e' if x == 0 else 'd'


def blue_low(x, y):
    if y < 9:
        return 'D' if x == 15 else 'e' if x == 0 else 'd'
    return 'K' if y in (9, 15) else 'D' if y == 10 else 'n'


def pale_tiles(x, y):
    """pale blue tiles, a small deeper square where four meet"""
    if x == 15 or y == 15:
        return 'h'
    return 'h' if (x < 2 or x == 14) and (y < 2 or y == 14) else 'F' if x == 0 or y == 0 else 'f'


def lit_tiles(x, y):
    """blue tiles in the light that comes through the water"""
    if x == 15 or y == 15:
        return 'D'
    return 'e' if (x, y) in LIGHT else 'd'


LIGHT = {(x + k, y) for x, y, n in ((2, 3, 4), (5, 4, 3), (9, 9, 4), (7, 10, 3), (3, 12, 2)) for k in range(n)}


def sea_floor(x, y):
    """the bed of the sea from above: ripples"""
    return 'b' if (x, y) in RIPPLES else 'd' if (x, y - 1) in RIPPLES and x % 3 else 'c'


RIPPLES = {(x + k, y + (1 if k in (0, n - 1) else 0)) for x, y, n in ((1, 2, 6), (9, 7, 6), (3, 12, 5)) for k in range(n)}


def tank(row, col):
    """glass, water, sand; row: top, mid or low; col: w, mid or e"""
    def tone(x, y):
        if row == 'top' and y < 4:
            return 'KfFG'[y]
        if row == 'low' and y > 10:
            return 'KfFGK'[y - 11]
        u = x if col == 'w' else 15 - x if col == 'e' else 9
        if u < 4:
            return 'KfFK'[u] if col == 'w' else 'KGFK'[u]
        if row == 'top' and y == 4:
            return 'K'
        if row == 'low' and y > 6:
            return 'Y' if y == 10 or (x * 5 + y * 3) % 16 == 1 else 'y'
        if row == 'low' and y == 6:
            return 'y' if x % 16 in (2, 3, 4, 5, 10, 11, 12) else 'c'
        if col == 'w' and row in ('top', 'mid') and (x + y + (16 if row == 'mid' else 0)) in (16, 17, 18, 21):
            return 's'
        if row == 'top' and y < 9:
            return 's' if y == 5 and x % 8 < 5 else 'a'
        return 'c' if row == 'low' else 'b'
    return tone


def glass_edge(sides):
    """the curved glass of the tunnel where its floor ends"""
    c = Canvas(16, 16, WATER)
    if sides.islower():
        x, y = 0 if 'w' in sides else 10, 0 if 'n' in sides else 10
        return c.box(x, y, x + 5, y + 5, 'K', 'a')
    for k in sides:
        for i, tone in enumerate('KfasaK' if k in 'NW' else 'KasafK'):
            at = i if k in 'NW' else 10 + i
            if k in 'NS':
                c.h_line(0, 15, at, tone)
            else:
                c.v_line(at, 0, 15, tone)
    for k in sides:
        if k in 'NS':
            y = 1 if k == 'N' else 11
            for j in range(4):
                c.dot(10 - j, y + j, '*').dot(11 - j, y + j, '*')
    return c


def panels(x, y):
    """the floor of the tunnel"""
    return 'H' if x == 15 or y == 15 else 'F' if x == 0 or y == 0 else 'h' if (x, y) in ((3, 3), (12, 3), (3, 12), (12, 12)) else 'f'


# ---- the picture of the house ----
def golden_carp():
    """the golden MAGIKARP on a block of marble, six wide and six high; its crest is walked behind; palette gold"""
    c = Canvas(96, 96, GOLD)
    body = lambda x, y: ((x - 40) / 31) ** 2 + ((y - 42) / 23) ** 2
    poly = lambda pts: lambda x, y: _in(pts, x, y)

    def fin(pts, rays, light='y', deep='o'):
        c.fill(poly(pts), light)
        for (x0, y0), (x1, y1) in rays:
            for k in range(41):
                c.dot(round(x0 + (x1 - x0) * k / 40), round(y0 + (y1 - y0) * k / 40), deep)
        edge(c, poly(pts))
    fin([(24, 24), (22, 5), (32, 13), (38, 1), (46, 12), (56, 4), (57, 26)], [((30, 24), (24, 8)), ((39, 22), (38, 4)), ((50, 24), (55, 7))])
    fin([(64, 40), (78, 16), (92, 12), (86, 32), (93, 44), (86, 54), (91, 74), (76, 68), (64, 48)], [((66, 41), (90, 14)), ((66, 44), (91, 44)), ((66, 46), (89, 72))])
    fin([(40, 60), (34, 76), (46, 72), (54, 78), (56, 58)], [((44, 62), (38, 73)), ((50, 62), (52, 75))])
    c.fill(lambda x, y: body(x, y) <= 1, lambda x, y: 'y' if y < 27 - (x - 40) * .1 and body(x + 3, y + 4) < .92 else 'O' if body(x + 5, y + 7) > 1 else 'o')
    for row in range(7):                                       # big scales, a bow each
        for k in range(8):
            cx, cy = 32 + k * 9 + row % 2 * 4.5, 22 + row * 7
            for a in range(-60, 61, 6):
                x, y = cx + 5.4 * math.cos(math.radians(a)), cy + 5.4 * math.sin(math.radians(a))
                if x > 35 and body(x, y) < .93:
                    c.dot(round(x), round(y), 'm' if y > 45 else 'O')
    edge(c, lambda x, y: body(x, y) <= 1)
    c.fill(lambda x, y: body(x, y) < .93 and abs((x - 33) - 3 * math.cos((y - 42) / 12)) < .8 and 25 < y < 60, 'm')       # the gill
    ring(c, 21, 35, 6.5, 6.5, '*', '*', 'g', 'K').rect(18, 34, 20, 37, 'k').dot(18, 34, '*')
    c.fill(lambda x, y: ((x - 9) / 6) ** 2 + ((y - 46) / 7.5) ** 2 <= 1, lambda x, y: 'y' if y < 45 else 'O')              # thick lips
    edge(c, lambda x, y: ((x - 9) / 6) ** 2 + ((y - 46) / 7.5) ** 2 <= 1).h_line(3, 13, 46, 'K').h_line(4, 9, 47, 'M')
    fin([(36, 46), (52, 42), (58, 52), (50, 53), (50, 62), (38, 54)], [((40, 48), (55, 50)), ((40, 50), (49, 59))])
    for way in (((13, 51), (17, 60), (12, 68), (16, 73)), ((17, 53), (25, 60), (24, 68), (30, 72))):                       # the whiskers
        for (x0, y0), (x1, y1) in zip(way, way[1:]):
            for k in range(21):
                x, y = round(x0 + (x1 - x0) * k / 20), round(y0 + (y1 - y0) * k / 20)
                c.rect(x - 1, y, x + 2, y, 'K')
        for (x0, y0), (x1, y1) in zip(way, way[1:]):
            for k in range(21):
                c.rect(round(x0 + (x1 - x0) * k / 20), round(y0 + (y1 - y0) * k / 20), round(x0 + (x1 - x0) * k / 20) + 1, round(y0 + (y1 - y0) * k / 20), 'y')
    c.box(12, 74, 83, 79, 'k', 'w').h_line(13, 82, 75, '*').h_line(13, 82, 78, 'g').box(16, 79, 79, 90, 'k', 'g').v_line(17, 80, 89, 'w').rect(74, 80, 78, 89, 'G')
    c.box(12, 90, 83, 95, 'k', 'w').h_line(13, 82, 91, '*').h_line(13, 82, 94, 'G')
    return c.box(36, 81, 59, 88, 'K', 'o').h_line(37, 58, 82, 'y').h_line(40, 55, 84, 'M').h_line(43, 52, 86, 'M')


def _in(pts, x, y):
    hit = False
    for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1]):
        if (y0 > y) != (y1 > y) and x < (x1 - x0) * (y - y0) / (y1 - y0) + x0:
            hit = not hit
    return hit


def edge(c, inside, line='K'):
    for y in range(c.h):
        for x in range(c.w):
            if inside(x, y) and not (inside(x - 1, y) and inside(x + 1, y) and inside(x, y - 1) and inside(x, y + 1)):
                c.dot(x, y, line)
    return c


# ---- what lives in the water; palette fish ----
def carp():
    """a red carp with a yellow crest, two wide and one high"""
    c = Canvas(32, 16, FISH)
    c.fill(lambda x, y: _in([(20, 7), (28, 1), (27, 7), (29, 14), (20, 10)], x, y) or _in([(9, 5), (9, 0), (13, 3), (15, 0), (18, 5)], x, y), 'y')
    c.fill(lambda x, y: ((x - 13) / 9) ** 2 + ((y - 8) / 5.6) ** 2 <= 1, lambda x, y: 'r' if y < 10 else 'R').outline('K')
    return c.rect(7, 6, 9, 8, '*').rect(7, 7, 8, 8, 'K').rect(14, 9, 17, 10, 'y').h_line(4, 5, 10, 'K').v_line(4, 11, 14, 'y')


def hearts():
    """two pink fish like hearts, one wide and one high"""
    c = Canvas(16, 16, FISH)
    small = ['  KK KK  ', ' KppKppK ', 'KpKppKppK', 'KpppppPPK', ' KpppPPK ', '  KpPPK  ', '   KPK   ', '    K    ']
    return c.art(0, 0, small).art(7, 8, small)


def shoal():
    """a shoal of small blue fish, two wide and one high"""
    c = Canvas(32, 16, FISH)
    for x, y in ((1, 5), (10, 1), (12, 9), (21, 5)):
        c.art(x, y, ['  KKK  KK', ' K*bbKKbK', 'KKbbbbbBK', ' KwwBKKBK', '  KKK  KK'])
    return c


def ray():
    """a great blue ray, four wide and two high"""
    c = Canvas(64, 32, FISH)
    wing = [(4, 13), (20, 9), (31.5, 5), (31.5, 28), (24, 22), (12, 19)]
    c.fill(lambda x, y: _in(wing, x, y), lambda x, y: 'b' if y < 12 + abs(x - 32) * .1 else 'B').mirror()
    c.outline('K').rect(26, 12, 28, 13, 'K').rect(35, 12, 37, 13, 'K').rect(16, 14, 19, 16, 'd').rect(44, 14, 47, 16, 'd')
    c.v_line(31, 28, 31, 'K').v_line(32, 28, 31, 'K')
    return c.v_line(28, 2, 6, 'K').v_line(35, 2, 6, 'K')


def jelly():
    """a jellyfish with two red eyes, one wide and two high"""
    c = Canvas(16, 32, FISH)
    c.fill(lambda x, y: ((x - 7.5) / 7) ** 2 + ((y - 9) / 8) ** 2 <= 1 and y < 12, lambda x, y: 'b' if x + y < 17 else 'B').outline('K')
    c.rect(2, 4, 4, 6, 'r').rect(11, 4, 13, 6, 'r').h_line(1, 14, 12, 'K')
    for k, x in enumerate((2, 6, 9, 13)):
        for y in range(13, 27 - k % 2 * 4):
            d = round(math.sin(y * .7 + k))
            c.dot(x + d, y, 'w').dot(x + d - 1, y, 'd')
    return c


def coral():
    """pink and orange coral, two wide and two high"""
    c = Canvas(32, 32, FISH)

    def branch(x, y, a, n, w, tones):
        for k in range(n):
            px, py = x + math.cos(a) * k, y - math.sin(a) * k
            c.fill(lambda u, v: math.hypot(u - px, v - py) <= w, lambda u, v: tones[0] if u - px < w * .2 else tones[1], (int(px - w) - 1, int(py - w) - 1, int(px + w) + 2, int(py + w) + 2))
    for x, y, a, n, w in ((10, 27, 1.57, 18, 2.4), (10, 20, 2.3, 9, 2), (10, 17, .8, 10, 2), (5, 14, 1.57, 5, 2), (16, 11, 1.57, 5, 2)):
        branch(x, y, a, n, w, 'pP')
    for x, y, a, n, w in ((24, 27, 1.57, 10, 2.2), (24, 22, 2.2, 7, 1.8), (24, 21, .9, 7, 1.8)):
        branch(x, y, a, n, w, 'oR')
    return c.outline('K', False)


def weed():
    """seaweed, one wide and two high"""
    c = Canvas(16, 32, FISH)
    for x0, top, k in ((4, 6, 0), (8, 1, 2), (12, 10, 4)):
        for y in range(top, 28):
            x = x0 + round(1.6 * math.sin(y / 3.2 + k))
            c.dot(x - 1, y, 'g').dot(x, y, 'g').dot(x + 1, y, 'G')
    return c.outline('K', False)


def rocks():
    """rocks on the bottom with a red star on one, two wide and one high"""
    c = Canvas(32, 16, FISH)
    c.fill(lambda x, y: ((x - 10) / 9) ** 2 + ((y - 12) / 9) ** 2 <= 1 and y < 13 or ((x - 23) / 7) ** 2 + ((y - 12) / 6) ** 2 <= 1 and y < 13, lambda x, y: 'v' if x + y < 17 or 20 < x and x + y < 32 else 'd').outline('K')
    return c.art(9, 5, ['  r  ', 'rrrrr', ' rrR ', ' r R '])


# ---- in the halls ----
def round_tank():
    """a round tank as tall as the room, two wide and four high; its head is walked behind; palette water"""
    c = Canvas(32, 64, WATER)
    c.box(3, 6, 28, 56, 'K', 'b').rect(4, 12, 27, 14, 'a').h_line(6, 16, 12, 's').rect(4, 46, 27, 50, 'y').rect(4, 38, 27, 45, 'c')
    for x, y, r in ((9, 47, 4), (21, 48, 5)):
        c.fill(lambda a, b: math.hypot(a - x, b - y) <= r and b <= 48, 'r')
    for x0, top in ((12, 30), (17, 24)):
        for y in range(top, 48):
            x = x0 + round(1.4 * math.sin(y / 2.6))
            c.dot(x, y, 'd').dot(x + 1, y, 'D')
    for x, y in ((21, 20), (19, 27), (22, 33)):
        c.box(x, y, x + 3, y + 3, 's').rect(x + 1, y + 1, x + 2, y + 2, 'a')
    c.v_line(6, 15, 45, 's').v_line(7, 15, 45, 's').v_line(9, 17, 40, 'a').v_line(26, 15, 45, 'c').v_line(25, 15, 45, 'c')
    for cy in (4, 53):
        top = lambda x, y: ((x - 15.5) / 14.5) ** 2 + ((y - cy) / 4) ** 2
        ring_ = Canvas(32, 64, WATER).fill(lambda x, y: top(x, y) <= 1 or abs(x - 15.5) <= 14.5 and cy <= y <= cy + 5 or top(x, y - 5) <= 1,
                                           lambda x, y: 'f' if top(x, y) <= 1 else 'F' if x < 21 else 'G').outline('K')
        ring_.fill(lambda x, y: abs(top(x, y) - 1) < .16 and y > cy, 'K')
        if cy > 9:                                             # the foot: the glass stands in it
            ring_.fill(lambda x, y: ((x - 15.5) / 12.2) ** 2 + ((y - cy) / 3) ** 2 <= 1 and y < cy, 0)
        c.paste(ring_, 0, 0)
    return c


def pool():
    """an open pool with a rim of white stone, sea stars in it, four wide and three high; palette water"""
    c = Canvas(64, 48, WATER)
    oval = lambda x, y, rx, ry, cy=20: abs((x - 31.5) / rx) ** 3 + abs((y - cy) / ry) ** 3 <= 1
    c.fill(lambda x, y: oval(x, y, 31, 18) or oval(x, y, 31, 18, 27) or abs(x - 31.5) <= 31 and 20 <= y <= 27, lambda x, y: 'f' if oval(x, y, 31, 18) else 'F' if x < 40 else 'G')
    edge(c, lambda x, y: oval(x, y, 31, 18) or oval(x, y, 31, 18, 27) or abs(x - 31.5) <= 31 and 20 <= y <= 27)
    edge(c, lambda x, y: oval(x, y, 31, 18), 'G')
    c.fill(lambda x, y: oval(x, y, 26, 13.5), lambda x, y: 'c' if not oval(x, y, 26, 13.5, 24) else 'a' if oval(x, y, 20, 9, 22) else 'b')
    edge(c, lambda x, y: oval(x, y, 26, 13.5), 'K')
    for x, y, n in ((16, 16, 7), (34, 14, 9), (24, 27, 8), (40, 24, 6)):
        c.h_line(x, x + n, y, 's')
    return c


def star_fish():
    c = Canvas(64, 48, GOLD)
    for x, y in ((20, 19), (42, 18), (33, 22)):
        c.art(x - 4, y - 4, ['    K    ', '   KrK   ', ' KKKrKKK ', 'KrrryrrrK', ' KrryrrK ', '  KrrrK  ', ' KrrKrrK ', ' KKK KKK '])
    return c


def desk():
    """a white desk with a blue wave, four wide and two high; palette white"""
    c = Canvas(64, 32, WHITE).box(0, 7, 63, 17, 'K', '*').h_line(1, 62, 16, 'g').h_line(1, 62, 15, 'w').box(1, 17, 62, 30, 'K', 'w').v_line(61, 18, 29, 'g')
    c.fill(lambda x, y: 2 <= x <= 60 and 18 <= y <= 29 and y > 23 + 2 * math.sin(x * math.pi / 8), lambda x, y: 'b' if y < 25 + 2 * math.sin(x * math.pi / 8) else 'B')
    c.box(8, 1, 21, 12, 'K', 'G').box(10, 3, 19, 9, 'K', 'e').h_line(12, 17, 5, 'F').h_line(12, 15, 7, 'F')
    return c.box(40, 9, 47, 13, 'G', 'F').box(50, 8, 56, 12, 'G', 'b')


def seat():
    """a round seat, one tile; palette white"""
    c = Canvas(16, 16, WHITE).fill(lambda x, y: ((x - 7.5) / 7) ** 2 + ((y - 7) / 5) ** 2 <= 1 or abs(x - 7.5) < 7.3 and 7 <= y <= 10 or ((x - 7.5) / 7) ** 2 + ((y - 10) / 5) ** 2 <= 1, 'n').outline('K')
    return c.fill(lambda x, y: ((x - 7.5) / 6) ** 2 + ((y - 6.6) / 3.8) ** 2 <= 1, lambda x, y: 'b' if x + y < 13 else 'B')


def plate():
    """a small plate on the wall that says what swims here; palette white"""
    c = Canvas(16, 16, WHITE).box(2, 1, 13, 12, 'K', '*').rect(3, 2, 12, 3, 'b')
    return c.h_line(5, 10, 6, 'G').h_line(5, 10, 8, 'G').h_line(5, 8, 10, 'G')


def back_door():
    """a steel door with a round window, three wide and two high; palette white"""
    c = Canvas(48, 32, WHITE).box(7, 1, 40, 31, 'K', 'g').h_line(8, 39, 2, '*').v_line(8, 2, 31, '*').v_line(39, 2, 31, 'G').box(11, 5, 36, 31, 'K', 'n')
    c.rect(12, 6, 13, 31, 'B').rect(34, 6, 35, 31, 'n')
    return c.rect(14, 6, 33, 22, 'f').rect(14, 6, 33, 13, 'F').rect(16, 10, 31, 11, '*').rect(14, 17, 33, 22, 'b').h_line(17, 26, 19, 'F').h_line(14, 33, 23, 'K').rect(14, 24, 33, 27, 'h').rect(14, 28, 33, 31, 'H')


def rib():
    """a steel rib over the tunnel, one wide and three high, all of it over the player; palette water"""
    c = Canvas(16, 48, WATER)
    for x, tone in ((5, 'K'), (6, 'f'), (7, 'f'), (8, 'F'), (9, 'G'), (10, 'K')):
        c.v_line(x, 0, 47, tone)
    return c.box(3, 0, 12, 5, 'K', 'F').h_line(4, 11, 1, 'f').box(3, 42, 12, 47, 'K', 'F').h_line(4, 11, 43, 'f')


def make(general):
    del general
    s = Hall('gTileset_KalosAquarium', {'white': WHITE_COLOURS, 'water': WATER_COLOURS, 'fish': FISH_COLOURS, 'gold': GOLD_COLOURS, 'gear': f.GEAR_COLOURS}, {'lab': ('lab', (8,))})
    a = s.letters
    s.wall('light', 'W', 'white', WHITE, white_top, white_low, 'white wall over a blue band')
    s.wall('deep', 'D', 'white', WHITE, blue_top, blue_low, 'the wall downstairs, in blue light')
    for letter in 'WD':
        t, l = a[letter]['blob'][0], a[letter]['blob'][3]
        a[letter]['thin']['v'] = [t, l, l]
    s.cap('w', 'white', WHITE, 'K*wG', 'top of a wall')
    s.floor('light', '.', 'white', WHITE, pale_tiles, {'f': 'h', 'F': 'h', 'h': 'H'}, 'pale blue tiles', 'u')
    s.floor('deep', 'f', 'white', WHITE, lit_tiles, {'d': 'D', 'e': 'D', 'D': 'n'}, 'blue tiles in the light of the water', 'u')
    s.floor('sea', 'z', 'water', WATER, sea_floor, {'c': 'd', 'b': 'd', 'd': 'D'}, 'the bed of the sea, outside the glass')
    a['z']['solid'] = True
    for r in ('mid', 'low'):
        s.rows['sea', r] = s.rows['sea', 'open']
    cell = {(r, c): s.plain(WATER, 'water', tank(r, c)) for r in ('top', 'mid', 'low') for c in ('w', 'mid', 'e')}
    for r in ('top', 'mid', 'low'):
        s.learn('tank', r, cell[r, 'mid'])
    a['A'] = {'name': 'a tank from the floor to the ceiling, 3 rows or more, 2 or more wide', 'solid': True, 'edges': True, 'blob': [cell[r, c] for r in ('top', 'mid', 'low') for c in ('w', 'mid', 'e')]}
    s.edged('u', 'floor of the tunnel, glass where it ends', (Canvas(16, 16, WHITE).fill(lambda x, y: True, panels), 'white'), glass_edge, 'water', '.fWDAw', look='tunnel')
    a['u']['edges'] = False                                    # the tunnel goes on where the map ends
    both, free, wet = ['light', 'deep'], ('open', 'open'), ['tank', 'sea']
    s.mat('gear', GEAR, 'KRrY')
    s.stairs(both)
    s.put('back door', [(back_door(), 'white')], ('top', 'low'), ['deep', 'light'], [[1] * 3, [1, 0, 1]], door=(1, 1), behaviour={(1, 1): STAIR})
    s.put('the golden MAGIKARP', [(golden_carp(), 'gold')], ('open',) * 6, both, over=(0,))
    s.put('round tank', [(round_tank(), 'water')], ('open',) * 4, both, over=(0,))
    s.put('pool of sea stars', [(pool(), 'water'), (star_fish(), 'gold')], ('open',) * 3, both)
    s.put('desk', [(desk(), 'white')], free, ['light'], behaviour={(x, 1): 0x80 for x in range(4)})
    s.put('seat', [(seat(), 'white')], ('open',), both, [[0]])
    s.put('plate', [(plate(), 'white')], ('low',), both)
    s.hoenn('plant', 'lab', [[550], [558]], free, both, [[0], [1]])
    for name, c, rows in (('red carp', carp(), ('mid',)), ('pink hearts', hearts(), ('mid',)), ('shoal of blue fish', shoal(), ('mid',)), ('great ray', ray(), ('mid',) * 2), ('jellyfish', jelly(), ('mid',) * 2)):
        s.put(name, [(c, 'fish')], rows, wet, note='swims in a tank (A), not in its first row, its last or beside its frame; or in the sea (z)')
    for name, c, rows in (('coral', coral(), ('mid', 'low')), ('seaweed', weed(), ('mid', 'low')), ('rocks and a star', rocks(), ('low',))):
        s.put(name, [(c, 'fish')], rows, wet, note='stands on the last row of a tank (A), not beside its frame; or in the sea (z)')
    s.put('rib of the tunnel', [(rib(), 'water')], ('open',) * 3, ['tunnel'], over=(0, 1, 2), note='over a tunnel (u) three high, all of it over the player')
    return s, "drawn here: walls, tanks, tunnel, fish, the golden carp; the plant from Hoenn's Lab"
