"""The clay town of STOW-ON-SIDE: houses whose flat roofs are walked on, cloth in the wind, the great MURAL and what stood behind it."""
import math

from canvas import Canvas
from gymkit import ellipse, line, polygon

# letters of canvas.HOUSE: r R roof floor, q Q violet cloth, w W v V clay light to deep, g G glass, t T wood, * white, e yellow
CLAY = '4c2830 fce8c0 f0d4a0 9c74bc 60487c fcc890 ec9c60 cc7448 98503c 9ce0dc 4c9ca4 c08858 7c4c38 fff8e8 f8cc58'.split()
# K line, a-e stone, D B dark sky, r R red, b blue, y gold, s steel, w white, g green, v violet
PAINT = {' ': 0, 'K': 1, 'a': 2, 'b': 3, 'c': 4, 'd': 5, 'e': 6, 'D': 7, 'v': 8, 'r': 9, 'R': 10, 'l': 11, 'y': 12, 's': 13, 'w': 14, 'g': 15}
PAINT_COLOURS = '4c2830 fce4b8 ecc48c d0a070 a87450 7c4c40 54407c 8c68ac e4705c a83c48 5c8cc4 f4c44c a8bcc8 fffcf0 78a860'.split()

WINDOW = ['                ', '     KKKKKK     ', '    KVVVVVVK    ', '   KVKKKKKKVK   ', '   KVKGGGGKVK   ', '   KVKGggGKVK   ', '   KVKGggGKVK   ', '   KVKKKKKKVK   ',
          '   KVKGggGKVK   ', '   KVKGggGKVK   ', '   KVKGGGGKVK   ', '  KKKKKKKKKKKK  ', '  KwWWWWWWWWwK  ', '  KKKKKKKKKKKK  ', '                ', '                ']


def block(c, x0, y0, x1, front, foot):
    """a house of clay: its roof from y0 to `front` with a low wall all round, the wall below it down to `foot`; the ends of beams in a row"""
    for y in range(y0, foot + 1):
        for x in range(x0, x1 + 1):
            u, d = min(x - x0, x1 - x), y - y0
            if d + u < 3 and d < 3:                                                      # soft corners
                continue
            if y <= front:
                k = 'K' if u == 0 or d == 0 or d + u == 3 and d < 3 else 'w' if u < 4 or d < 4 else 'V' if u == 4 or d == 4 else 'R' if d < 7 or x - x0 < 7 and u >= 5 else 'r'
                if k == 'r' and (x % 16, y % 16) in ((3, 9), (4, 9), (11, 4), (12, 4), (12, 5), (7, 13)):
                    k = 'R'
                if y > front - 6 and u:
                    k = 'v' if y == front - 5 else 'w' if y < front - 1 else 'W'
            else:
                h = y - front
                k = 'K' if u == 0 else 'V' if h < 2 else 'v' if h < 4 or x1 - x < 5 else 'w' if x - x0 < 4 else 'W'
                if k == 'W' and (x % 16, y % 16) in ((2, 5), (3, 5), (4, 6), (10, 12), (11, 12)):
                    k = 'v'
                if foot - y < 4 and u:
                    k = 'v' if foot - y > 1 else 'V'
                if foot == y:
                    k = 'K'
            c.dot(x, y, k)
    for x in range(x0 + 7, x1 - 6, 8):
        c.box(x, front + 3, x + 3, front + 6, 'K', 't')
    return c


def rungs(c, x, y0, y1):
    """a wooden ladder, 12 wide from x, up through the low wall of the roof"""
    c.rect(x, y0 + 4, x + 11, y0 + 9, 'R')
    for y in range(y0, y1 + 1):
        c.dot(x, y, 'K').dot(x + 1, y, 'w' if y % 8 else 't').dot(x + 2, y, 'T').dot(x + 3, y, 'K')
        c.dot(x + 8, y, 'K').dot(x + 9, y, 'T').dot(x + 10, y, 'w' if y % 8 else 't').dot(x + 11, y, 'K')
        if y % 4 in (1, 2):
            c.h_line(x + 4, x + 7, y, 'w' if y % 4 == 1 else 'T')
    return c.h_line(x, x + 3, y0, 'K').h_line(x + 8, x + 11, y0, 'K')


def door(c, x, y, cloth=True):
    """round-topped, 16 x 24, a cloth hung in it"""
    for j in range(24):
        for i in range(16):
            d = math.hypot(i - 7.5, max(0, 8 - j)) if j < 8 else abs(i - 7.5)
            if d < 7.6:
                k = 'K' if d > 6.4 else 't' if d > 4.8 else 'K' if d > 4.2 or j > 21 else 'Q'
                if k == 'Q' and cloth and j < 19:
                    k = 'e' if j in (7, 15) else '*' if j in (8, 14) else 'q' if 4 < i < 11 else 'Q'
                c.dot(x + i, y + j, k)
    return c


def rug(c, x, y, a='q', b='Q'):
    """14 x 22, hung over the wall to air"""
    c.box(x, y, x + 13, y + 20, 'K', a).rect(x + 1, y + 1, x + 12, y + 2, 'e').rect(x + 1, y + 17, x + 12, y + 18, 'e').h_line(x + 1, x + 12, y + 19, b)
    for i in range(6):
        c.dot(x + 1 + i, y + 9 - i // 1 % 6, '*').dot(x + 12 - i, y + 9 - i, '*').dot(x + 1 + i, y + 10 + i, '*').dot(x + 12 - i, y + 10 + i, '*')
    c.rect(x + 5, y + 8, x + 8, y + 11, 'e')
    for i in range(1, 13, 2):
        c.dot(x + i, y + 21, '*')
    return c


def house(wide=6):
    """six wide and six high: a ladder up to the roof at the left, the door in the middle (3, 5)"""
    c = Canvas(wide * 16, 96)
    block(c, 0, 4, wide * 16 - 1, 47, 95)
    rungs(c, 18, 38, 95)
    door(c, 48, 72)
    c.art(64, 58, WINDOW) if wide > 5 else None
    return c.art(wide * 16 - 16, 58, WINDOW) if wide > 6 else c


def tall_house():
    """eight by eight: a room on the roof with its own ladder and roof; door (3, 7)"""
    c = Canvas(128, 128)
    block(c, 0, 36, 127, 79, 127)
    block(c, 64, 4, 127, 31, 63)
    rungs(c, 18, 70, 127), rungs(c, 98, 22, 66)
    door(c, 48, 104)
    c.art(64, 90, WINDOW), c.art(72, 38, WINDOW)
    return rug(c, 97, 78)


def turned(c):
    """the left half, turned over, is the right half too: few pieces"""
    m = c.w // 2
    c.px[:, m:] = c.px[:, :m][:, ::-1]
    return c


def cloth_line(kind='bunting'):
    """from pole to pole: bunting 6 x 3, or washing 4 x 3"""
    w = 96 if kind == 'bunting' else 64
    c = Canvas(w, 48)
    c.rect(2, 1, 5, 44, 't').v_line(2, 1, 44, 'K').v_line(5, 1, 44, 'K').v_line(4, 2, 44, 'T').h_line(2, 5, 0, 'K').h_line(1, 6, 45, 'K')
    if kind == 'bunting':
        for x in range(6, w // 2):
            c.dot(x, 4 if x < 9 else 5 if x < 12 else 6 if x < 16 else 7, 'K')
        turned(c)
        for i, x in enumerate(range(8, w - 8, 8)):
            k, y = 'qe*'[i % 3], 5 if x in (8, w - 16) else 7
            for j in range(9):
                for q in range(j // 2, 8 - j // 2):
                    c.dot(x + q, y + 1 + j, 'K' if q in (j // 2, 7 - j // 2) or j == 8 else k if q < 5 else 'QvW'[i % 3])
    else:
        for x in range(6, w // 2):
            c.dot(x, 4 if x < 10 else 5 if x < 16 else 6, 'K')
        c.box(9, 6, 22, 25, 'K', '*').rect(20, 8, 21, 24, 'R').h_line(10, 21, 22, 'R')
        turned(c)
        c.box(25, 7, 38, 21, 'K', 'e').rect(26, 11, 37, 13, 'q').rect(26, 18, 37, 20, 'v')
        for x in (11, 19, 43, 51, 27, 35):
            c.rect(x, 3, x + 1, 7, 't')
    return c


def parasol():
    """3 x 4: a violet and white parasol over a low table of small things for sale"""
    c = Canvas(48, 64)
    c.box(3, 40, 44, 60, 'K', 't').rect(4, 41, 43, 46, 'q').h_line(4, 43, 47, 'Q').h_line(4, 43, 48, '*').rect(4, 57, 43, 59, 'T')
    for x, a, b in ((6, 'e', 'v'), (14, 'g', 'G')):
        c.box(x, 36, x + 6, 43, 'K', a).rect(x + 4, 37, x + 5, 42, b).rect(x + 1, 34, x + 5, 36, 'K').h_line(x + 2, x + 4, 35, a)
    c.rect(22, 16, 25, 42, 't').v_line(22, 16, 42, 'K')
    for y in range(1, 26):
        for x in range(24):
            u = (x - 23.5) / 23
            top = 2 + 17 * (1 - math.sqrt(max(0, 1 - u * u)))
            low = 21 + 2.4 * math.cos(u * 14)
            if abs(u) < 1 and top <= y <= low:
                k = '*' if x > 17 or 5 < x < 12 else 'q'
                if y > low - 4:
                    k = 'R' if k == '*' else 'Q'
                c.dot(x, y, 'K' if y < top + 1 or y > low - 1 or abs(u) > .97 else k)
    return turned(c)


def jar(c, cx, foot, r, h, tones='wWvV'):
    """a big-bellied pot"""
    for y in range(foot - h, foot + 1):
        t = (foot - y) / h
        half = r * .62 if t > .9 else r * .46 if t > .78 else r * (.55 + .45 * math.sin(math.pi * min(1, (t + .1) / .86)))
        for x in range(int(cx - half - 1), int(cx + half + 2)):
            u = (x - cx) / half
            if abs(u) <= 1.02:
                c.dot(x, y, 'K' if abs(x - cx) > half - .9 or y in (foot, foot - h) else tones[0] if u < -.35 else tones[1] if u < .25 else tones[2] if u < .65 else tones[3])
    return c


def pots(two=True):
    """2 x 2 big jars, or one tile with a small one"""
    if not two:
        return jar(Canvas(16, 16), 7.5, 14, 6.4, 13)
    c = Canvas(32, 32)
    jar(c, 10, 28, 9, 25)
    for x in range(3, 17):
        c.dot(x, 14 + abs(x % 4 - 2), 'e')
    return jar(c, 24, 30, 6.4, 15, '*Rvv')


def seller():
    """3 x 2: a rug on the ground, old pots on it, one of them cracked"""
    c = Canvas(48, 32)
    c.box(1, 8, 46, 30, 'K', 'q').box(3, 10, 44, 28, 'e', 'Q')
    for x in range(1, 47, 2):
        c.dot(x, 31, '*')
    jar(c, 9, 25, 5.4, 16)
    turned(c)
    jar(c, 23.5, 27, 7, 20, '*rRv')
    for x, y in ((25, 13), (26, 14), (25, 15), (24, 16), (25, 17), (26, 18), (27, 18)):
        c.dot(x, y, 'K')
    return c


# ---- the gully and its bridge ---------------------------------------------------------------------------------------------------------------

def gully(x, y, near):
    """bank `rock`: a dry gully, its far side a wall of red rock, its bed cracked"""
    from grounds import depth
    d, side = depth(x, y, near)
    wave = (0, 0, 1, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 1, 1, 0)
    if side in ('n', 'nw', 'ne'):
        v = y - wave[x]
        if v < 0:
            return None
        return 'K' if v < 1 else 'a' if v < 3 else 'f' if v > 13 or (x + v // 5 * 3) % 8 == 7 else 'c' if v < 8 else 'd'
    if side in ('w', 'e', 'sw', 'se') and d < 6:
        return None if d < wave[y] else 'K' if d < 1 + wave[y] else 'd' if side in ('w', 'sw') else 'c'
    if side == 's' and d < 3:
        return None if d < wave[x] else 'K'
    return 'f' if (x * 2 + y) % 16 == 3 and y % 8 < 5 else 'e'


def clay_bridge(post=False):
    """five wide, one long: the low walls of clay left and right of a road three wide, which goes on under it; or their posts"""
    c = Canvas(80, 16)
    if post:
        c.box(0, 0, 15, 15, 'K', 'W').rect(1, 1, 14, 5, 'w').h_line(1, 14, 6, 'v').rect(1, 13, 14, 14, 'V')
    else:
        c.rect(3, 0, 13, 15, 'w').rect(8, 0, 13, 15, 'W').rect(12, 0, 13, 15, 'v').v_line(2, 0, 15, 'K').v_line(14, 0, 15, 'K').h_line(3, 13, 7, 'v').h_line(3, 13, 15, 'v')
    c.px[:, 64:] = c.px[:, :16][:, ::-1]
    return c


# ---- the MURAL ------------------------------------------------------------------------------------------------------------------------------
# Both pictures are drawn as a left half and turned over; the right half lies in a second palette, so the hero in blue is the one in red.

def _blocks(c, inner):
    """the wall itself: dressed stones in eights"""
    for y in range(6, 78):
        for x in range(64):
            if inner(x, y):
                continue
            j = (y - 6) % 16 in (7, 15) or (x + (4 if (y - 6) // 8 % 2 else 0)) % 16 == 15
            c.dot(x, y, 'K' if x == 0 or y in (6, 77) else 'a' if y < 10 else 'e' if y > 74 else 'd' if j else 'b' if y > 60 or x > 10 else 'c' if x > 7 else 'b')
    return c


def mural():
    """eight wide and five high: a wall painted long ago: a black storm with a red eye over two heroes, one with a sword held up, one with a shield; stars fall, the folk
    stand small at their feet"""
    c = Canvas(128, 80, PAINT)
    _blocks(c, lambda x, y: x >= 8 and 14 <= y < 72)
    for y in range(14, 72):
        for x in range(8, 64):
            c.dot(x, y, 'R' if x < 10 or y < 16 or y > 69 else 'y' if y == 60 else 'c' if y > 60 else 'a')
    for grow, k in ((1, 'K'), (0, 'D')):
        for x, r in ((16, 5), (27, 8), (40, 9), (54, 10), (66, 10)):
            for j in range(-r - grow, r + grow + 1):
                for i in range(-r - grow, r + grow + 1):
                    if i * i + j * j <= (r + grow) ** 2 and 16 <= 22 + j and 10 <= x + i < 64:
                        c.dot(x + i, 22 + j, k)
    for x, y in ((24, 20), (38, 19), (50, 26)):
        ellipse(c, x, y, 4, 1.6, 'v')
    ellipse(c, 63.5, 24, 9, 5, 'K'), ellipse(c, 63.5, 24, 7.6, 3.8, 'r'), ellipse(c, 63.5, 24, 1.6, 3.4, 'K')
    for x, y in ((16, 40),):
        line(c, x + 5, y - 7, x, y, .8, 'v')
        c.rect(x - 2, y - 1, x + 2, y + 1, 'r').rect(x - 1, y - 2, x + 1, y + 2, 'r').dot(x, y, 'w')
    cx, foot = 36, 68                                                                   # the hero
    c.rect(cx - 6, foot - 12, cx - 2, foot, 'K').rect(cx + 2, foot - 12, cx + 6, foot, 'K')
    polygon(c, ((cx - 9, foot - 10), (cx + 9, foot - 10), (cx + 6, foot - 27), (cx - 6, foot - 27)), 'l')
    c.rect(cx - 8, foot - 17, cx + 7, foot - 15, 'y')
    line(c, cx + 6, foot - 25, cx + 13, foot - 33, 2.2, 'l'), line(c, cx - 6, foot - 25, cx - 12, foot - 16, 2, 'D')
    ellipse(c, cx, foot - 31, 5, 5.4, 'K'), ellipse(c, cx, foot - 30, 3.8, 4, 'a')
    for x in (13, 20, 52, 59):
        c.rect(x, 63, x + 3, 69, 'K').rect(x + 1, 60, x + 2, 62, 'K')
    turned(c)
    c.rect(47, 19, 51, 36, 'K').rect(48, 18, 50, 34, 's').v_line(49, 17, 34, 'w').rect(45, 34, 53, 35, 'y')            # the sword, the shield
    ellipse(c, 77, 34, 8, 9, 'K'), ellipse(c, 77, 34, 6.8, 7.8, 'y'), ellipse(c, 77, 34, 4.4, 5.4, 'R'), c.rect(76, 30, 78, 38, 'y')
    return c


def broken_mural():
    """the same place after the wall came down: its two ends still stand, and between them, out of a dark hollow, the old group of statues: two heroes, a sword, a shield
    and two wolves"""
    c = Canvas(128, 80, PAINT)
    edge = lambda y: 16 + (0, 1, 3, 4, 6, 5, 3, 1)[y // 2 % 8]
    c.paste(mural(), 0, 0)
    for y in range(80):
        a = edge(y)
        for x in range(a, 64):
            c.px[y, x] = 0 if y < 8 + (x % 16 > 7) else PAINT['K' if x == a or y < 10 + (x % 16 > 7) or y == 77 else 'd' if y < 16 + (x % 8 > 3) else 'K' if y < 18 else 'D' if y < 66 else 'e']
    p = Canvas(128, 80, PAINT)
    p.box(32, 66, 95, 78, 'K', 'c').rect(33, 67, 94, 68, 'a').h_line(33, 94, 74, 'd')                                 # plinth
    cx = 50
    p.rect(cx - 5, 54, cx - 1, 66, 'c').rect(cx + 1, 54, cx + 5, 66, 'd')
    polygon(p, ((cx - 9, 58), (cx + 9, 58), (cx + 6, 37), (cx - 6, 37)), 'b')
    polygon(p, ((cx + 3, 58), (cx + 9, 58), (cx + 6, 37), (cx + 3, 37)), 'c')
    p.h_line(cx - 7, cx + 7, 48, 'd').h_line(cx - 7, cx + 7, 49, 'a').v_line(cx - 3, 50, 57, 'c').v_line(cx + 1, 50, 57, 'd')
    line(p, cx - 6, 40, cx - 12, 31, 2.4, 'b'), line(p, cx + 6, 40, cx + 9, 50, 2.2, 'c')
    ellipse(p, cx, 31, 5.4, 6, 'b'), ellipse(p, cx + 1, 32, 2.8, 4.2, 'd'), ellipse(p, cx - 2, 28, 2.4, 2, 'a')
    p.outline('K', inside=False)
    q, x = Canvas(128, 80, PAINT), 20                                                                                  # a wolf, seated, head up
    polygon(q, ((x - 9, 77), (x + 8, 77), (x + 8, 60), (x + 1, 52), (x - 7, 64)), 'b')
    polygon(q, ((x - 9, 77), (x - 1, 77), (x - 2, 64), (x - 7, 66)), 'c')
    polygon(q, ((x - 5, 48), (x - 4, 37), (x + 1, 44)), 'c'), polygon(q, ((x + 1, 45), (x + 3, 36), (x + 6, 46)), 'a')
    ellipse(q, x + 1, 49, 6.4, 6, 'b'), polygon(q, ((x + 4, 46), (x + 13, 49), (x + 12, 53), (x + 3, 54)), 'a')
    q.rect(x + 11, 48, x + 13, 49, 'K').rect(x + 4, 47, x + 5, 48, 'K').rect(x + 2, 64, x + 2, 76, 'd')
    line(q, x - 3, 57, x + 7, 58, 1.4, 'l')
    p.paste(q.outline('K', inside=False), 0, 0)
    c.paste(p, 0, 0)
    turned(c)
    c.rect(35, 9, 39, 34, 'K').rect(36, 9, 38, 32, 's').v_line(37, 9, 32, 'w').rect(33, 30, 41, 31, 'y').h_line(33, 41, 32, 'K')
    ellipse(c, 90, 29, 8.4, 9.4, 'K'), ellipse(c, 90, 29, 7.2, 8.2, 's'), ellipse(c, 90, 29, 5, 6, 'r'), c.rect(89, 23, 91, 35, 'y'), c.rect(85, 28, 95, 30, 'y')
    return c


def halves(c):
    """the left half in `mural`, the right half in `mural red`"""
    a, b = c.copy(), c.copy()
    a.px[:, c.w // 2:] = 0
    b.px[:, :c.w // 2] = 0
    return [(a, 'mural'), (b, 'mural red')]


RED_PAINT = list(PAINT_COLOURS)
RED_PAINT[9], RED_PAINT[10] = PAINT_COLOURS[8], PAINT_COLOURS[8]
RED_PAINT[10], RED_PAINT[9] = 'e4705c', 'a83c48'
RED_PAINT[8] = 'e4705c'
BANKS_ = {'clay': CLAY, 'mural': PAINT_COLOURS, 'mural red': RED_PAINT}
