"""AVIA's own things: a sea of cloud as a letter, rope bridges over it, white pillars, wind socks, a needle of stone where a rainbow starts, windmills, kites and the kite that carries a page,
springboards, a gate with wings, a bird cut in the rock, a basket on a rope, cloud that falls over a wall, an iron bridge, an eyrie, walls of snow. One bank, `air`"""
import math

import hisui_sky as sky
from build import Layer
from canvas import Canvas
from grounds import SIDES
from hisui import ROCK, around, tile
from hisui_inside import ellipse, polygon
from hisui_inside import line as through

# K outline, * white, w W v cloud and white stone light to deep, r R slate roof, s S sailcloth, t T e wood, p P red, y gold, g green
AIR = {k: i for i, k in enumerate(' K*wWvrRsStTpPyg')}
AIR_COLOURS = '303c58 ffffff e4eefc bccdea 8ca4cc 6c88bc 48608c fcf0d0 d8c094 b08458 705040 f06050 a83848 fcd860 78c488'.split()


def sheet(w, h):
    return Canvas(w * 16, h * 16, AIR)


def line(c, x0, y0, x1, y1, ink, r=.8):
    return through(c, x0, y0, x1, y1, r, ink)


# ------------------------------------------------------------ cloud

def billow(kind=0):
    """the top of a sea of cloud, one tile; it closes on all sides. 1, 2: fewer puffs"""
    c = Canvas(16, 16, AIR).rect(0, 0, 15, 15, 'w')
    puffs = (((4, 5, 5), (12, 12, 5)), ((9, 8, 6),), ())[kind]
    for cx, cy, r in puffs:
        for y in range(-4, 20):
            for x in range(-4, 20):
                d = math.hypot(x - cx, (y - cy) * 1.5)
                if d <= r:
                    c.dot(x % 16, y % 16, '*' if d > r - 1.6 and y < cy or d < r - 2.6 and y < cy - .5 else 'w')
                elif d <= r + 1.1 and y > cy + 1:
                    c.dot(x % 16, y % 16, 'W')
    return c


def put_cloud(s, c='O'):
    """`O`, solid: what lies round every islet. The rock's moss slots 6 and 7 hold the lawn's plain and dark colour, see put_sky"""
    flat = s.cell([Layer(billow(), 'air')], 0, 0, None, False, 0)
    s.grounds['sky'] = s.meta[flat - 512][:4]
    s.letters[c] = {'name': 'a sea of cloud', 'solid': True, **around(lambda near: s.cell([Layer(tile(near, sky.edge, ROCK), 'rock')], 0, 0, s.grounds['sky'], False, 0) or flat), 'joins': 'CKXBY',
                    'rare': [s.cell([Layer(billow(k), 'air')], 0, 0, None, False, 0) for k in (1, 2)]}


def with_moss(theme):
    """the theme with the lawn's colours in the two slots the rim of the islets is drawn with"""
    leaf = theme['leaf']
    return {**theme, 'rock': [*theme['rock'][:5], leaf[12], leaf[13], *theme['rock'][7:]]}


def boards(near, along):
    """a tile of a rope bridge; along: 'x' or 'y'. Ropes on the sides where it does not go on"""
    c = Canvas(16, 16, AIR)
    for v in range(16):                                                    # v runs along the bridge
        k = v % 4
        for u in range(16):
            x, y = (v, u) if along == 'x' else (u, v)
            c.dot(x, y, 'T' if k == 3 else 's' if k == 0 and u % 7 else 'S' if (u * 3 + v // 4 * 5) % 13 else 't')
    for bit, side in ((1, 'n'), (4, 's'), (8, 'w'), (2, 'e')):
        if near & bit or (along == 'x') != (side in 'ns'):
            continue
        for v in range(16):
            for d, ink in enumerate('KtK'):
                x, y = {'n': (v, d), 's': (v, 15 - d), 'w': (d, v), 'e': (15 - d, v)}[side]
                c.dot(x, y, ink if v % 8 else 'K' if d != 1 else 's')
    return c


def put_ropes(s):
    """`B` a rope bridge from W to E, `Y` one from N to S, two tiles wide or more"""
    for c, along in (('B', 'x'), ('Y', 'y')):
        s.letters[c] = {'name': 'rope bridge ' + ('W to E' if along == 'x' else 'N to S'), 'mask': {k: s.cell([Layer(boards(v, along), 'air')], 0, 0, s.grounds['sky'], False, 0) for k, v in SIDES.items()}, 'joins': '.db'}


def snow_wall(near):
    """a tile of a low wall of snow"""
    c = Canvas(16, 16, AIR)
    n, e, so, w = (near & b for b in (1, 2, 4, 8))
    for y in range(16):
        for x in range(16):
            dx = 0 if (x < 8 and w) or (x > 7 and e) else abs(x - 7.5)
            dy = 0 if (y < 8 and n) or (y > 7 and so) else abs(y - 7.5) * 1.05
            d = math.hypot(dx, dy)
            if d <= 7.4:
                low = y > 10 and not so
                c.dot(x, y, 'r' if d > 6.5 else 'v' if y > 12 and not so else 'W' if low else '*' if (x * 3 + y * 5) % 11 else 'w')
    return c


def put_walls(s, c='h'):
    from hisui_plants import fence
    fence(s, c, 'air', snow_wall, 'low wall of snow')


# ------------------------------------------------------------ things

def pillar(h=4):
    """a white pillar, 1 x h; 2: broken off"""
    c = sheet(1, h)
    b = h * 16
    top = 8 if h == 2 else 4
    c.rect(2, top, 13, b - 2, 'K')
    for x, k in enumerate('**wWwwWvWv'):
        c.v_line(3 + x, top + 1, b - 3, k)
    if h == 2:
        for x in range(2, 14):
            for y in range(top, top + (0, 2, 5, 3, 1, 4)[x % 6]):
                c.px[y, x] = 0
            c.dot(x, top + (0, 2, 5, 3, 1, 4)[x % 6], 'K')
    else:
        c.rect(0, 0, 15, 6, 'K').rect(1, 1, 14, 5, 'w').h_line(1, 14, 1, '*').h_line(1, 14, 5, 'v')
    return c.rect(0, b - 7, 15, b - 1, 'K').rect(1, b - 6, 14, b - 2, 'W').h_line(1, 14, b - 6, '*')


def sock():
    """a wind sock on a pole, 2 x 3"""
    c = sheet(2, 3)
    c.rect(3, 1, 6, 46, 'K').v_line(4, 2, 45, 's').v_line(5, 2, 45, 't').rect(1, 44, 8, 47, 'K').h_line(2, 7, 45, 'W').h_line(2, 7, 46, 'v')
    for x in range(6, 31):
        half = 6 - (x - 6) * .14
        mid = 9 + (x - 6) * .16
        a, b = round(mid - half), round(mid + half)
        for y in range(a, b + 1):
            c.dot(x, y, 'K' if y in (a, b) or x in (6, 30) else ('p' if y < mid + 2 else 'P') if (x - 6) // 5 % 2 == 0 else ('*' if y < mid + 2 else 'W'))
    return c


def needle():
    """a needle of stone that stands in the cloud and a rainbow that starts from it, 7 x 6"""
    c = sheet(7, 6)
    for k, ink in enumerate('pSygr'):
        for a in range(600):
            q = a / 600 * math.pi * .5
            x, y = 20 + math.sin(q) * 74, 20 + k * 3 + (1 - math.cos(q)) * 56
            for d in (0, 1, 2, 3):
                if y + d < 86:
                    c.dot(round(x - k * .9), round(y + d), ink)
    for y in range(4, 90):
        half = 2 + (y - 4) * .13
        mid = 16
        a, b = round(mid - half), round(mid + half)
        for x in range(a, b + 1):
            u = (x - a) / max(1, b - a)
            c.dot(x, y, 'K' if x in (a, b) or y == 4 else 'v' if u > .7 or (y + x // 2) % 16 == 0 else '*' if u < .3 else 'W' if u > .5 else 'w')
    for x0, r in ((7, 7), (16, 9), (25, 7), (80, 7), (90, 9), (102, 7)):    # cloud at both feet
        ellipse(c, x0, 90, r, 6, 'w'), ellipse(c, x0 - 1, 88, r - 2, 3.6, '*')
        c.h_line(max(0, x0 - r + 2), min(111, x0 + r - 2), 95, 'W')
    return c


def kite(c, x, y, r, a, b):
    polygon(c, [(x, y - r), (x + r * .8, y - r * .1), (x, y + r), (x - r * .8, y - r * .1)], 'K')
    q = r - 2
    polygon(c, [(x, y - q), (x + q * .8, y - r * .1), (x, y + q), (x - q * .8, y - r * .1)], a)
    polygon(c, [(x, y - q), (x + q * .8, y - r * .1), (x, y - r * .1)], b), polygon(c, [(x, y + q), (x - q * .8, y - r * .1), (x, y - r * .1)], b)


def small_kite(a='p', b='*'):
    """a kite on a string tied to a stake, 2 x 4"""
    c = sheet(2, 4)
    line(c, 20, 18, 7, 58, 'v', .4)
    kite(c, 20, 11, 11, a, b)
    return c.rect(5, 52, 9, 63, 'K').rect(6, 53, 8, 62, 't').v_line(6, 53, 62, 's')


def great_kite():
    """the kite that carries a page, 5 x 6"""
    c = sheet(5, 6)
    line(c, 40, 50, 12, 90, 'v', .5)
    polygon(c, [(40, 0), (79, 18), (40, 44), (1, 18)], 'K'), polygon(c, [(40, 2), (75, 18), (40, 41), (5, 18)], '*')
    polygon(c, [(40, 2), (75, 18), (40, 18)], 'p'), polygon(c, [(40, 41), (5, 18), (40, 18)], 'p')
    ellipse(c, 40, 19, 8, 7, 'K'), ellipse(c, 40, 19, 6.6, 5.6, 'y')
    for x in (20, 60):
        line(c, x, 31 if x == 20 else 31, x + (4 if x == 20 else -4), 52, 'r', 1.4)
    c.rect(36, 42, 44, 50, 'K').rect(37, 43, 43, 49, 's').rect(37, 42, 43, 44, 'T')          # the page
    c.rect(35, 50, 45, 60, 'K').rect(36, 51, 44, 59, 'r').rect(37, 60, 39, 66, 'K').rect(41, 60, 43, 66, 'K').rect(33, 42, 35, 52, 'K').rect(45, 42, 47, 52, 'K')
    return c.rect(7, 82, 16, 95, 'K').rect(8, 83, 15, 94, 't').v_line(9, 83, 94, 's').rect(6, 86, 17, 88, 'K')


def mill(door=False, still=False):
    """a windmill of white stone with a slate cap and four sails, 6 x 8, its foot four tiles wide"""
    c = sheet(6, 8)
    for y in range(36, 127):
        half = 20.5 if y < 80 else 24.5 if y < 84 else 23.5                 # two drums with a ledge: straight sides, so most of its pieces are used twice
        a, b = round(47.5 - half), round(47.5 + half)
        for x in range(a, b + 1):
            u = (x - a) / (b - a)
            brick = y % 8 == 0 or (x + y // 8 * 8) % 16 == 3 and u > .3
            ink = 'K' if x in (a, b) or y in (36, 80, 83, 126) else '*' if y in (81, 82) else ('v' if brick else 'W') if u > .68 else ('W' if brick else 'w') if u > .28 else '*'
            c.dot(x, y, {'*': 'w', 'w': 'W', 'W': 'v'}.get(ink, ink) if still else ink)
    for y in range(14, 40):
        half = 22 * math.sqrt(max(0, 1 - ((39 - y) / 26) ** 2))
        a, b = round(47.5 - half), round(47.5 + half)
        for x in range(a, b + 1):
            c.dot(x, y, 'K' if x in (a, b) or y in (14, 39) or y % 6 == 0 and (x + y) % 3 else 'r' if x < 50 else 'R')
    for x, y in ((40, 62), (51, 88)):
        c.rect(x, y, x + 8, y + 11, 'K').rect(x + 1, y + 1, x + 7, y + 10, 'R' if still else 'y').v_line(x + 4, y, y + 10, 'K').h_line(x, x + 8, y + 5, 'K')
    if door:
        ellipse(c, 47.5, 107, 9, 8, 'K'), c.rect(39, 107, 56, 126, 'K'), ellipse(c, 47.5, 108, 7, 6.4, 't'), c.rect(41, 108, 54, 126, 't').v_line(47, 102, 126, 'T').v_line(51, 104, 126, 'T').dot(44, 117, 'y').dot(44, 118, 'y')
    turn = .55 if not still else .18
    for k in range(4):                                                     # sails: a pole, a frame of cloth on one side of it
        a = turn + k * math.pi / 2
        ux, uy = math.cos(a), math.sin(a)
        vx, vy = -uy, ux
        pts = [(47.5 + ux * r + vx * d, 38 + uy * r + vy * d) for r, d in ((11, 1), (40, 1), (40, 12), (13, 10))]
        polygon(c, pts, 'K')
        pts = [(47.5 + ux * r + vx * d, 38 + uy * r + vy * d) for r, d in ((13, 2.4), (38.4, 2.4), (38.4, 10.4), (15, 8.6))]
        polygon(c, pts, 'S' if still else 's')
        for r in (21, 28, 34):
            line(c, 47.5 + ux * r + vx * 2, 38 + uy * r + vy * 2, 47.5 + ux * r + vx * 11, 38 + uy * r + vy * 11, 'T' if still else 'S', .5)
        line(c, 47.5, 38, 47.5 + ux * 41, 38 + uy * 41, 'K', 1.7), line(c, 47.5, 38, 47.5 + ux * 40, 38 + uy * 40, 't', .7)
    ellipse(c, 47.5, 38, 5, 5, 'K'), ellipse(c, 47.5, 38, 3.4, 3.4, 't' if still else 'y')
    return c


def spring():
    """a springboard with an arrow on it, 2 x 2; one walks on it"""
    c = sheet(2, 2)
    c.rect(1, 6, 30, 28, 'K').rect(2, 7, 29, 21, 's').rect(2, 22, 29, 27, 'S')
    for x in range(4, 29, 6):
        c.rect(x, 23, x + 2, 27, 'K').dot(x + 1, 25, 'W')
    polygon(c, [(15.5, 8), (23, 15), (8, 15)], 'p'), c.rect(13, 15, 18, 20, 'p')
    return c


def lever():
    """a lever on a block, 1 x 2"""
    c = sheet(1, 2)
    c.rect(1, 22, 14, 31, 'K').rect(2, 23, 13, 30, 'W').h_line(2, 13, 23, '*')
    line(c, 7, 23, 11, 8, 'K', 1.7), line(c, 7, 23, 11, 8, 't', .7)
    ellipse(c, 11, 7, 3.6, 3.6, 'K'), ellipse(c, 11, 7, 2.4, 2.4, 'p')
    return c


def winged():
    """the gate with wings, 7 x 6; one walks through its three middle columns"""
    c = sheet(7, 6)
    for m in (0, 1):
        def q(x0, y0, x1, y1, k):
            c.rect(111 - x1 if m else x0, y0, 111 - x0 if m else x1, y1, k)
        q(18, 30, 30, 95, 'K'), q(19, 31, 29, 94, 'w'), q(19, 31, 21, 94, '*' if not m else 'v'), q(27, 31, 29, 94, 'v' if not m else '*'), q(15, 86, 33, 95, 'K'), q(16, 87, 32, 94, 'W'), q(16, 87, 32, 87, '*')
        for k in range(5):                                                 # feathers
            x0, y0 = 30, 26 + k * 1.5
            x1, y1 = 30 - 30 + k * 4, 2 + k * 9
            if m:
                x0, x1 = 111 - x0, 111 - x1
            line(c, x0, y0, x1, y1, 'K', 4.4)
        for k in range(5):
            x0, y0 = 30, 26 + k * 1.5
            x1, y1 = 30 - 30 + k * 4, 2 + k * 9
            if m:
                x0, x1 = 111 - x0, 111 - x1
            line(c, x0, y0, x1, y1, '*' if k % 2 == 0 else 'W', 2.8)
    c.rect(12, 20, 99, 31, 'K').rect(13, 21, 98, 30, 'r').rect(13, 21, 98, 23, 'W').rect(13, 29, 98, 30, 'R')
    ellipse(c, 55.5, 25, 9, 8, 'K'), ellipse(c, 55.5, 25, 7.4, 6.4, 'y'), ellipse(c, 55.5, 25, 3, 2.6, 'K')
    return c


def rock_bird():
    """a bird cut in the rock, ten tiles long, 10 x 4"""
    c = sheet(10, 4)
    c.rect(0, 4, 159, 63, 'K').rect(1, 5, 158, 62, 'v')
    for y in range(6, 62):
        for x in range(2, 158):
            if (x * 7 + y * 13) % 53 == 0:
                c.h_line(x, min(157, x + 3), y, 'r')
    body = [(14, 30), (26, 20), (40, 26), (70, 28), (96, 10), (150, 8), (118, 22), (140, 22), (112, 32), (128, 36), (100, 42), (146, 52), (104, 52), (70, 50), (44, 46), (28, 38), (18, 36)]
    polygon(c, [(x + 2, y + 2) for x, y in body], 'K'), polygon(c, body, 'w')
    for a, b in (((72, 31), (132, 12)), ((76, 35), (124, 25)), ((78, 39), (116, 35)), ((66, 47), (128, 52))):
        line(c, *a, *b, 'v', .8)
    ellipse(c, 27, 27, 2.4, 2.4, 'K')
    polygon(c, [(14, 30), (4, 33), (17, 35)], 'W')
    return c


def basket():
    """a basket on a rope from above, 3 x 4"""
    c = sheet(3, 4)
    c.rect(22, 0, 24, 30, 'K').v_line(23, 0, 29, 's')
    line(c, 23, 20, 7, 40, 'K', 1.2), line(c, 23, 20, 40, 40, 'K', 1.2), line(c, 23, 20, 7, 40, 's', .3), line(c, 23, 20, 40, 40, 's', .3)
    for y in range(38, 62):
        half = 19 - (y - 38) * .16
        a, b = round(23.5 - half), round(23.5 + half)
        for x in range(a, b + 1):
            c.dot(x, y, 'K' if x in (a, b) or y in (38, 41, 61) else ('S' if (x // 4 + y // 3) % 2 else 't') if y > 41 else 's')
    return c


def cloudfall(w=4):
    """cloud that falls over a wall: the lip on the shelf, the face, a heap of it at the foot, w x 5"""
    c = sheet(w, 5)
    W = w * 16
    for x in range(W):
        k = x % 16
        side = min(x, W - 1 - x)
        top = 6 + (3, 2, 1, 1, 2, 3, 5, 6, 5, 3, 2, 2, 3, 4, 5, 4)[k] - min(3, side // 3) + (4 if side < 2 else 0)
        for y in range(top, 66):
            if side < (y * 5 // 7 % 3):
                continue
            c.dot(x, y, 'W' if (x + y // 9) % 8 == 0 or side < 3 else '*' if (x * 3 + y // 5) % 8 < 3 or y < top + 3 else 'w')
    for x0 in range(6, W, 10):
        ellipse(c, x0, 69, 8, 7, 'W'), ellipse(c, x0, 68, 7.4, 6, 'w'), ellipse(c, x0 - 1, 66, 5, 3.4, '*')
    return c


def iron(wide, long):
    """a bridge of iron from N to S"""
    c = sheet(wide, long)
    w, h = wide * 16, long * 16
    for y in range(h):
        for x in range(7, w - 7):
            c.dot(x, y, 'K' if y % 16 == 15 else 'W' if y % 16 == 0 else 'R' if (x + y) % 8 == 0 or (x - y) % 8 == 0 else 'r')
    for x in (2, w - 9):
        c.rect(x, 0, x + 6, h - 1, 'K').rect(x + 1, 0, x + 5, h - 1, 'v').v_line(x + 1, 0, h - 1, '*')
        for y in range(0, h, 16):
            c.rect(x, y + 6, x + 6, y + 9, 'K').h_line(x + 1, x + 5, y + 7, 'y')
    return c


def eyrie():
    """a great nest of boughs, a stone like an egg in it, 4 x 3"""
    c = sheet(4, 3)
    ellipse(c, 31.5, 30, 31, 16, 'K'), ellipse(c, 31.5, 30, 29.6, 14.6, 't')
    for k in range(46):
        a = k * 2.4
        x, y = 31.5 + math.cos(a) * 24, 30 + math.sin(a) * 11
        line(c, x - 6 * math.sin(a * 1.7), y - 2 * math.cos(a), x + 6 * math.sin(a * 1.7), y + 2 * math.cos(a), 'TSK'[k % 3], .5)
    ellipse(c, 31.5, 26, 18, 8.4, 'K'), ellipse(c, 31.5, 27, 16.6, 7, 'T'), ellipse(c, 31.5, 28.4, 13, 5, 'S')
    ellipse(c, 32, 22, 6.4, 8, 'K'), ellipse(c, 32, 22, 5.2, 6.8, 'W'), ellipse(c, 30.6, 20, 3, 4, '*')
    return c


def stair_up():
    """a white stair that goes up between two posts, 2 x 2"""
    c = sheet(2, 2).rect(0, 0, 31, 31, 'K')
    for k in range(6):
        y = 27 - k * 5
        c.rect(5 + k // 2, max(0, y), 26 - k // 2, y + 4, '*' if k < 2 else 'w' if k < 4 else 'W').h_line(5 + k // 2, 26 - k // 2, y + 4, 'v')
    for x in (0, 27):
        c.rect(x, 4, x + 4, 31, 'K').rect(x + 1, 5, x + 3, 30, 'W').v_line(x + 1, 5, 30, '*').rect(x, 2, x + 4, 5, 'K').h_line(x + 1, x + 3, 3, 'y').h_line(x + 1, x + 3, 4, 'y')
    return c


PASS = {'open_': tuple((x, y) for x in (2, 3, 4) for y in (4, 5))}
THINGS = {'white pillar': (pillar, 3, {}), 'broken pillar': (lambda: pillar(2), 1, {}), 'wind sock': (sock, 2, {}), 'kite on a string': (small_kite, 3, {}), 'blue kite on a string': (lambda: small_kite('r', 's'), 3, {}), 'kite with a page': (great_kite, 5, {}),
          'windmill': (mill, 5, {}), 'windmill with a door': (lambda: mill(True), 5, {'door': (2, 7)}), 'windmill that stands still': (lambda: mill(still=True), 5, {}), 'springboard': (spring, 0, {'open_': ((0, 0), (1, 0), (0, 1), (1, 1))}),
          'springboard that leads away': (spring, 0, {'door': (0, 1), 'open_': ((0, 0), (1, 0), (1, 1))}), 'lever on a block': (lever, 1, {}), 'gate with wings': (winged, 4, PASS), 'bird cut in the rock': (rock_bird, 0, {}), 'basket on a rope': (basket, 3, {}), 'eyrie': (eyrie, 1, {}), 'white stair': (stair_up, 0, {'door': (0, 1)})}


def put(s, *names):
    for n in names:
        draw, over, more = THINGS[n]
        s.thing(n, [Layer(draw(), 'air')], over, on=True, **more)


def put_needle(s):
    s.fitted('needle with a rainbow', [Layer(needle(), 'air')], lambda x, y: 'sky', walk=(), on=0)
    s.things['needle with a rainbow']['on'] = 1


def put_fall(s, w=4):
    s.fitted('cloud that falls', [Layer(cloudfall(w), 'air')], lambda x, y: 'lawn', walk=(), on=0, note='the lip on the shelf, its foot on the row under the face')
