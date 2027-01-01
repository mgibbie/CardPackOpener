"""The COASTLANDS: the red heath that dies away into pale grass, the one great leaf tree, the hut and the pot on the cliff top, the old verse stone;
the belt of trees so tall that the wind is only a sound; the thicket before the hidden track; the hill like a cup, its spring and its ring of grey rock."""
import math

from build import Layer
from canvas import Canvas
from hisui import BLADE, COAST, KIT, LEAF, LETTERS, MIRE, ROCK, SEA, around, but, dots, rim, tile
from hisui_plants import shade, stone, trunk, tufts

_ = COAST['leaf']
RED = ['f0906c', 'd0504c', '983444', '5c2838', *_[4:8], 'ffe4c8', 'f8b070', _[10], *MIRE['leaf'][11:]]           # the bank `red`: the MIRELANDS' lawn and heath, as they look on their own side
GREY = 'e4e4e2 cacac8 a8a8aa 828488 62646c 464852'.split()                                                                               # rock of the crater's ring, 9 to 14 of the rock's bank
HILLS = but(COAST, leaf={11: '5c7cd0'})                                                                                               # blue berries
LETTERS.setdefault('red', LEAF)

# ---- red into pale -------------------------------------------------------------------------------------------------------------------------

FADE = (2, 5, 3, 0, 1, 4, 6, 3, 1, 0, 3, 5, 2, 4, 1, 0), (1, 3, 5, 2, 0, 2, 4, 6, 3, 1, 0, 2, 4, 5, 3, 0)
RED_PLAIN = dots('g', ((1, 1, BLADE[0]), (9, 3, BLADE[2]), (4, 8, BLADE[2]), (12, 9, BLADE[1]), (6, 13, BLADE[2]), (0, 11, BLADE[4])))


def fading(x, y, near):
    """red turf whose rim breaks up into blades: no line of its own, it dies away"""
    d, at = rim(x, y, near, 8, FADE, 1.2)
    if d < 0:
        return 'a' if d == -2 and at in ('n', 'w') and (x + y) % 5 == 0 else None
    if at and d < 4 and (x * 3 + y * 5) % 7 < 3 - d:
        return None
    return RED_PLAIN(x, y) if not at or d > 2 else 'G' if at in ('s', 'sw', 'is') and d == 0 else 'a' if d < 2 else RED_PLAIN(x, y)


def heath_(kind=0):
    """red heath: loose round cushions, each whole within its tile, the ground between them, small bells on top"""
    c = Canvas(16, 16, LEAF)
    for cx, cy, r in (((4, 4, 3.7), (12, 7, 3.5), (5, 12, 3.5), (12, 13, 2.6)), ((11, 4, 3.8), (4, 7, 3.3), (11, 12, 3.7), (3, 13, 2.5)))[kind]:
        for v in range(-5, 6):
            for q in range(-5, 6):
                f, d = q / r * .55 + v / r * .95, math.hypot(q / r, v / (r * .86))
                if d <= 1:
                    c.dot(round(cx + q), round(cy + v), 'D' if d > .72 and f > .25 else 'l' if f < -.6 else 'L' if f < 0 else 'd')
        c.dot(round(cx) - 1, round(cy) - 1, '*').dot(round(cx) + 1, round(cy) - 2, 'y')
    return c


def put_red(s, turf='r', heath='h'):
    """`r` the MIRELANDS' red turf, dying away on the pale lawn; `h` red heath, tall, on the red turf"""
    s.letters[turf] = {'name': 'red turf that fades into the pale grass', 'joins': 'S' + heath,
                       **around(lambda near: s.cell([Layer(tile(near, fading, LEAF), 'red')], 0, 0, s.grounds['lawn']))}
    s.grounds['red'] = s.meta[s.letters[turf]['blob'][4] - 512][:4]
    s.letters[heath] = {'name': 'red heath, tall', 'fill': [s.ground_tile([Layer(heath_(k), 'red')], 2, 'red') for k in (0, 1)]}


def stray(kind=0):
    """red heath by itself in the pale grass, walked on"""
    c = Canvas(16, 16, LEAF)
    for cx, cy, r in (((5, 6, 3.4), (11, 11, 2.8)), ((10, 5, 2.6), (4, 11, 2.2), (12, 12, 1.8)))[kind]:
        for v in range(-4, 5):
            for q in range(-4, 5):
                f, d = q / r * .55 + v / r * .95, math.hypot(q / r, v / (r * .8))
                if d <= 1:
                    c.dot(cx + q, cy + v, 'D' if d > .7 and f > .2 else 'l' if f < -.6 else 'L' if f < 0 else 'd')
        c.dot(cx - 1, cy - 1, '*')
    return c


# ---- what stands out on the hills ------------------------------------------------------------------------------------------------------------

def leaf_tree():
    """The one great tree of the slope, 5 x 5, alone against the water: a round crown in three storeys, broad leaves, a leaning double trunk"""
    c = shade(Canvas(80, 80, LEAF), 43, 73.5, 27, 4.6)
    for y in range(42, 77):
        t = (y - 42) / 34
        for x0, x1 in ((33 + t * 1.5 - max(0, y - 70) * .8, 40 + t), (41 - t * 1.5, 48 - t * 3 + max(0, y - 70) * .9)):
            for x in range(round(x0), round(x1) + 1):
                k = (x - x0) / max(1, x1 - x0)
                c.dot(x, y, 'K' if x in (round(x0), round(x1)) else 'o' if k < .38 else 'e' if k < .62 else 'b')
    c.h_line(30, 51, 76, 'K')
    for x0, y0, dx in ((34, 50, -1), (47, 48, 1)):
        for i in range(15):
            for w in range(4):
                c.dot(x0 + dx * i, y0 - i * 2 // 3 + w, 'KoeK'[w] if dx < 0 else 'KebK'[w])
    crown = Canvas(80, 80, LEAF)
    tufts(crown, [(38, 9.5, 8.6), (24, 13, 8), (53, 12, 8.4), (13, 22, 8.4), (66, 21, 8.4), (31, 20, 9.4), (48, 20, 9.4), (9, 33, 7.4), (71, 32, 7), (22, 31, 9), (59, 31, 9), (40, 31, 10),
                  (15, 42, 7), (65, 41, 7), (29, 42, 7.4), (51, 42, 7.4), (40, 43, 6.6)], 'lLdD', 'D', (38, 22, 46))
    return c.paste(crown, 0, 0)


def pot():
    """a black pot on three poles over a fire, 2 x 2"""
    c = Canvas(32, 32, KIT)
    for y in range(15, 30):
        for x in range(4, 28):
            if ((x - 15.5) / 11) ** 2 + ((y - 23.5) / 5.6) ** 2 < 1:
                c.dot(x, y, 'u')
    for i in range(9):
        a = i * math.tau / 9 + .5
        c.art(round(15.5 + math.cos(a) * 11) - 3, round(24 + math.sin(a) * 5.4) - 2, [' KKKK ', 'K*wwvK', 'KvvVVK', ' KKKK '])
    for x0, m in ((5, 1), (25, -1)):
        for k in range(26):
            x = round(x0 + m * k * .4)
            c.dot(x, 28 - k, 'K').dot(x + 1, 28 - k, 't' if m > 0 else 'T').dot(x + 2, 28 - k, 'K')
    c.box(14, 1, 17, 4, 'K', 'T').v_line(15, 5, 9, 'K').v_line(16, 5, 9, 'V')
    for y in range(9, 21):                                              # the pot
        r = 6.4 if y < 11 else 5.2 if y == 11 else 7 * math.sqrt(max(0, 1 - ((y - 14.5) / 6.6) ** 2))
        a, b = round(15.5 - r), round(15.5 + r)
        c.h_line(a, b, y, 'V').dot(a, y, 'K').dot(b, y, 'K').rect(max(a + 1, b - 4), y, b - 1, y, 'u')
        if y > 11:
            c.dot(a + 2, y, 'v')
    c.h_line(9, 22, 8, 'K').h_line(10, 21, 9, 'y').h_line(10, 21, 10, 'K').dot(12, 9, 'r').dot(17, 9, 'w')
    for x, h in ((10, 4), (12, 6), (14, 5), (16, 7), (18, 5), (20, 4)):       # the fire under it
        for k in range(h):
            c.dot(x, 26 - k, '1' if k < h * .4 else '2' if k < h * .75 else '3').dot(x + 1, 26 - k, '1' if k < h * .3 else '2' if k < h * .6 else '3')
    return c


def verse_stone():
    """a leaning slab of old stone with rows of worn signs, moss on its head, 1 x 2"""
    c = Canvas(16, 32, ROCK)
    for y in range(3, 30):
        a, b = 2 + (y < 6) * (6 - y) + (29 - y) // 12, 13 - (y < 5) * (5 - y) + (29 - y) // 12
        for x in range(a, b + 1):
            c.dot(x, y, 'K' if x in (a, b) or y in (3, 29) else 'a' if x == a + 1 else 'd' if x == b - 1 else 'b')
        if y in (8, 11, 14, 17, 20) and a:
            for x in range(a + 3, b - 2):
                if (x * 5 + y * 3) % 7 not in (0, 4):
                    c.dot(x, y, 'e').dot(x, y + 1, 'c' if (x + y) % 3 else 'e')
    for x, n in zip(range(4, 13), (2, 3, 4, 3, 2, 3, 2, 1, 1)):
        for k in range(n):
            if c.get(x + 1, 4 + k) not in (0, 8):
                c.dot(x + 1, 4 + k, 'm' if k < n - 1 else 'M')
    for x, y, r in ((3, 28, 2.8), (12, 28.4, 2.4)):
        stone(c, x, y, r, r * .8)
    return c.dot(9, 23, 'd').dot(10, 24, 'd').dot(9, 25, 'd').dot(10, 26, 'e')


# ---- the belt against the wind, the thicket, the hill like a cup ---------------------------------------------------------------------------------

def poplar():
    """a slim tree like a feather, 16 x 32"""
    c = trunk(shade(Canvas(16, 32, LEAF), 8.5, 29.4, 6.4, 2), 6, 9, 24, 30, 'o', 1)
    crown = Canvas(16, 32, LEAF)
    tufts(crown, [(8, 3.5, 2.8), (7, 7, 3.6), (9.4, 9.6, 3.8), (6.2, 13, 4.2), (9.6, 15.6, 4.4), (6, 19, 4.4), (10, 21.4, 4.2), (7.6, 23.6, 3.6)], 'lLdD', 'D', (7, 13, 16))
    return c.paste(crown, 0, 0)


def tallest():
    """one of the tallest trees by itself, 1 x 7: closes the belt at either end, or stands alone"""
    c, x0, top = Canvas(16, 112, LEAF), 5, 6
    for y in range(56, 107):
        f = max(0, y - 102)
        for x in range(x0 - f, x0 + 6 + f):
            k = x - x0
            c.dot(x, y, 'K' if x in (x0 - f, x0 + 5 + f) else '*' if k == 1 and (y + x0) % 11 < 3 else 'o' if k <= 2 else 'e' if k == 3 else 'b')
    c.h_line(1, 14, 107, 'K')
    tufts(c, [(8 + dx * .7, top + 5 + dy, min(r, 6.4)) for dx, dy, r in ((0, 0, 4.4), (-1.6, 6, 5.4), (2, 11, 6), (-2.4, 17, 6.6), (2.6, 23, 7), (-3, 30, 7.4), (3, 36, 7.4), (-2.6, 43, 7.4), (2, 48, 7), (-1, 53, 6))],
          'lLdD', 'D', (6, top + 30, 38))
    return c


def belt():
    """Four of the tallest trees of the coast side by side, 4 x 7, and it goes on W and E without a seam: bare trunks high as a house, dusk between
    them, long crowns that touch"""
    c = Canvas(64, 112, LEAF)
    for y in range(58, 105):                                            # the dusk behind them, other trunks in it
        for x in range(64):
            rag = (3, 1, 0, 2, 4, 2, 0, 1)[x // 2 % 8]
            if y < 101 + (x * 3 // 4 % 3):
                c.dot(x, y, 'K' if y < 86 + rag else 'D' if y < 95 + rag else 'E')
    for x in (3, 13, 24, 35, 44, 56):
        c.rect(x, 60, x + 1 + (x % 3 == 0), 97, 'b')
    for x in range(64):
        c.dot(x, 104, 'G').dot(x, 105, 'G' if x % 5 else 0).dot(x, 103, 'E')
    for x0, lean in ((5, 0), (21, 1), (38, 0), (53, 1)):                    # the trunks in front
        for y in range(56, 107):
            f = max(0, y - 102)
            for x in range(x0 - f, x0 + 6 + f):
                k = x - x0
                c.dot(x % 64, y, 'K' if x in (x0 - f, x0 + 5 + f) else '*' if k == 1 and (y + x0) % 11 < 3 else 'o' if k <= 2 else 'e' if k == 3 else 'b')
        c.h_line(x0 - 4, x0 + 9, 107, 'K').h_line(x0 + 6, min(63, x0 + 14), 106, 'E')
    crown = Canvas(128, 112, LEAF)
    for x0, top in ((8, 6), (24, 0), (41, 9), (56, 3)):
        for m in (0, 64):
            blobs = [(x0 + m + dx, top + 5 + dy, r) for dx, dy, r in ((0, 0, 4.4), (-1.6, 6, 5.4), (2, 11, 6), (-2.4, 17, 6.6), (2.6, 23, 7), (-3, 30, 7.4), (3, 36, 7.4), (-2.6, 43, 7.4), (3, 48, 7), (-1, 53, 6))]
            tufts(crown, blobs, 'lLdD', 'D', (x0 + m - 2, top + 30, 38))
    wrapped = Canvas(64, 112, LEAF)
    for m in (64, 0):
        part = crown.px[:, m:m + 64]
        wrapped.px[part > 0] = part[part > 0]
    return c.paste(wrapped, 0, 0)


def thicket(open_=False):
    """a wall of brambles between two rocks, 6 x 3, that hides a gap; open, two tiles in the middle are free and the cut stems lie at the sides"""
    c = Canvas(96, 48, LEAF)
    c = shade(c, 48, 43, 46, 4)
    top = {20: 14, 29: 8, 38: 11, 47: 7, 56: 13, 65: 9, 74: 15}
    blobs = [(x, y, r) for x in top for y, r in ((top[x], 7), (top[x] + 9, 7.4), (28, 7.4), (36 - (x // 9 % 2) * 2, 6.6))]
    blobs.sort(key=lambda b: b[1])
    if open_:
        blobs = [b for b in blobs if b[0] < 24 or b[0] > 72]
        c.rect(32, 0, 63, 47, 0)
    tufts(c, blobs, 'LddD', 'D', (40, 10, 44))
    if not open_:
        for x0, y0, dx, n in ((22, 34, 1, 22), (74, 30, -1, 20), (38, 40, 1, 18), (62, 38, -1, 16), (30, 16, 1, 14), (68, 14, -1, 13)):      # bent stems with thorns
            for i in range(n):
                y = round(y0 - 9 * math.sin(i / n * 3))
                if c.get(x0 + dx * i, y):
                    c.dot(x0 + dx * i, y, 'e' if i % 4 else 'o').dot(x0 + dx * i, y + 1, 'K')
                    if i % 4 == 1:
                        c.dot(x0 + dx * i, y - 1, 'o')
    else:
        for x, y in ((25, 38), (27, 32), (68, 37), (66, 31)):
            c.h_line(x, x + 4, y, 'o').h_line(x, x + 4, y + 1, 'b').dot(x, y, 'K').dot(x + 4, y, 'K')
    return c


def thicket_rocks():
    c = Canvas(96, 48, ROCK)
    for x, y, rx, ry, s in ((11, 24, 10.5, 19, 0), (5.5, 38, 5, 6.4, 1), (17, 39.6, 6.4, 5, 1), (85, 23, 10, 20, 1), (90, 38.5, 5, 6, 0), (78.5, 40, 6.4, 4.6, 0)):
        stone(c, x, y, rx, ry, 'abcde', 'K', ry > 10, s)
    return c


def spring():
    """a spring in a ring of stones, 4 x 3: the water wells up in the middle and runs over at the front"""
    w, c = Canvas(64, 48, SEA), Canvas(64, 48, ROCK)
    for y in range(8, 42):
        for x in range(6, 58):
            d = math.hypot((x - 31.5) / 24, (y - 25) / 14.5)
            if d <= 1:
                w.dot(x, y, 'A' if d > .9 else 'a' if d > .72 and y < 26 else 'S' if .5 < d else 's')
    for r in (.24, .44, .62):
        for i in range(64):
            a = i * math.tau / 64
            if (i // 5) % 3:
                w.dot(round(31.5 + math.cos(a) * 24 * r), round(25 + math.sin(a) * 14.5 * r), '*')
    for i in range(15):
        a = i * math.tau / 15 - 1.35
        x, y = 31.5 + math.cos(a) * 25, 25 + math.sin(a) * 15.5
        stone(c, x, y, 5 + i % 3 * .7, 4.2 + i % 2 * .8, seed=i % 2)
    return w, c


def under_and_over(low, high, ink):
    """Two drawings that share tiles of eight by eight on a ground of their own (three pictures, one too many): in such a tile `low` is filled up with
    `ink`, and `high` keeps only what `low` leaves free"""
    n = low.n(ink)
    for y in range(0, low.h, 8):
        for x in range(0, low.w, 8):
            a, b = low.px[y:y + 8, x:x + 8], high.px[y:y + 8, x:x + 8]
            b[a > 0] = 0
            if a.any() and b.any() and not (b > 0).all():
                a[a == 0] = n
    return low, high


def apart(a, b):
    """of two drawings only the one that has more in a tile of eight by eight stays there"""
    for y in range(0, a.h, 8):
        for x in range(0, a.w, 8):
            p, q = a.px[y:y + 8, x:x + 8], b.px[y:y + 8, x:x + 8]
            if p.any() and q.any():
                (p if (p > 0).sum() < (q > 0).sum() else q)[:] = 0
    return a, b
