"""KalosLeague: the gate of Victory Road, the hall of the League, its five chambers and the Hall of Fame. One wall and one floor are cut once
and stand there in seven stones: the palettes hold the same thing at the same place, so what is drawn for one chamber fits every other.
Drawn for the first set 'Building' (see halls.py)."""
import math

import grounds
from halls import LEFT, RIGHT, WAY, Hall, blocks, column, cylinder
from tower import shape

# K line, * light, a to e the wall from light to dark, f to i the floor from light to dark, w to z what the place is made of
STONES = {
    'hall': 'K 313141  * ffffff  a e6e6ee  b cdcdd5  c b4b4c5  d 9494a4  e 62627b  f eeeee6  g d5d5d5  h bdbdc5  i 9c9cac  w fffff6  x fff6b4  y ffe673  z e6ac4a',
    'gate': 'K 181820  * b4b4cd  a 7b7b94  b 52526a  c 414152  d 313141  e 202029  f 626a83  g 4a4a62  h 393952  i 292939  w ffffd5  x ffe673  y ff9c41  z bd4a31',
    'fire': 'K 411820  * ffd5a4  a e69c73  b bd6a52  c 9c5241  d 7b3931  e 5a2929  f c59483  g ac7b6a  h 8b5a52  i 6a4141  w fff6a4  x ffc541  y f67b29  z d54129',
    'water': 'K 18315a  * f6ffff  a c5e6f6  b 94c5de  c 73a4cd  d 5283b4  e 396294  f e6f6f6  g c5dee6  h a4c5d5  i 7ba4c5  w e6ffff  x 9cdeff  y 52a4ee  z 3973cd',
    'steel': 'K 293139  * ffffff  a cdd5de  b a4acbd  c 8b94a4  d 6a738b  e 4a526a  f c5cdcd  g a4acb4  h 8b949c  i 626a7b  w fff6bd  x e6bd52  y b48331  z 735231',
    'dragon': 'K 312041  * f6e6ff  a cdb4e6  b a48bcd  c 8b73b4  d 6a5294  e 4a396a  f e6d5b4  g d5c59c  h bda47b  i 94835a  w ffffff  x d5eef6  y f65a4a  z 943941',
    'light': 'K 4a4162  * ffffff  a fff6e6  b f6e6d5  c e6cdc5  d cdacac  e 9c7b8b  f ffffff  g f6eef6  h e6d5e6  i c5b4cd  w fff6a4  x ffde62  y e6a439  z a46a31',
}
GLASS = 'K 4a3162  * ffffff  a fff6a4  b ffcd41  c ffb4c5  d f66a8b  e cd3952  f a4deff  g 5294ee  h 3952b4  i 9c6ad5  j a4e694  k 41ac6a  l f6c552  m a46a31'
GLOW = 'K e6d5ee  * ffffff  a fffff6  b fff6c5  c ffeef6  d ffdee6  e f6cdd5  f eef6ff  g deeeff  h d5def6  i e6d5f6  j eeffe6  k d5f6d5  l f6eef6  m f6eef6'
CLOTH = 'K 52314a  * fff6de  l f6decd  r de5a52  R b43952  D 83294a  y ffde73  Y cd9441  b 6283cd  B 415a9c  g 7bbd83  p dec5a4  P bd9c7b  v 9c73bd  f ffb45a'
SMOOTH, CUT = ('hall', 'gate', 'light'), ('fire', 'water', 'steel', 'dragon')


def fluted(x, y):
    """the smooth wall between its cornice and its foot: one tall slab to every tile"""
    return 'd' if x == 15 else 'a' if x == 0 else 'b'


def smooth_top(x, y):
    return '*' if y < 2 else 'a' if y < 5 else 'K' if y == 5 else '*' if y == 6 else 'b' if y < 9 else 'd' if y == 9 else 'e' if y == 10 else fluted(x, y)


def smooth_low(x, y):
    return 'K' if y == 15 else 'c' if y > 12 else 'b' if y > 9 else '*' if y == 9 else 'e' if y == 8 else fluted(x, y)


def cut(x, y):
    return blocks(x, y, 'a', 'b', 'c', 'd')


def cut_top(x, y):
    return '*' if y < 2 else 'a' if y < 5 else 'K' if y == 5 else 'e' if y == 6 else 'd' if y == 7 else cut(x, y)


def cut_low(x, y):
    return 'K' if y == 15 else 'd' if y == 14 else 'c' if y > 10 else 'a' if y == 10 else 'e' if y == 9 else cut(x, y)


def polished(x, y):
    """square slabs that shine: a light corner"""
    if x == 15 or y == 15:
        return 'h'
    return 'f' if x == 1 and 0 < y < 6 or y == 1 and 0 < x < 6 else 'g'


def inlaid(x, y):
    """square slabs with a small dark stone where four of them meet"""
    a, b = min(x, 15 - x), min(y, 15 - y)
    return 'i' if a + b < 3 else 'h' if a == 0 or b == 0 else 'f' if y == 1 or x == 1 else 'g'


def band(x, y, d, near):
    """a floor within the floor: a light one, with a rim"""
    return 'i' if d == 0 else '*' if d == 1 else 'h' if d == 2 else 'f' if polished(x, y) != 'h' else 'g'


def pool(x, y, d, near):
    """what flows, in a rim of stone; under the far rim it lies in the shadow"""
    if d < 4:
        return 'K' if d in (0, 3) else '*' if d == 1 else 'a'
    if not near & 1 and y < 7:
        return 'z'
    return waves(x, y)


def waves(x, y):
    u = (x + 5 * (y // 8)) % 16
    return 'x' if y % 8 == 3 and 2 < u < 9 or y % 8 == 4 and u in (2, 9) else 'y'


def lava(x, y):
    """plates of dark crust that swim in it, two sizes of them, each with a bright seam at its lower side"""
    for mx, my, a, b in ((5, 4, 5.4, 2.6), (13, 12, 3.6, 1.8), (-3, 12, 3.6, 1.8)):
        far = lambda k: ((x - mx) / (a + k)) ** 2 + ((y - my) / (b + k)) ** 2
        if far(0) < 1:
            return 'd' if far(-1.2) < 1 and b > 2 else 'z'
        if far(1.2) < 1 and y >= my:
            return 'x'
    return 'y'


def lava_pool(x, y, d, near):
    return pool(x, y, d, near) if d < 4 or not near & 1 and y < 7 else lava(x, y)


def heap(x, y, d, near):
    """the top of water that stands: foam on its edge"""
    return '*' if d < 2 else 'w' if d == 2 or d == 3 and (x + y) % 4 < 2 else 'y' if y % 8 == 3 and 2 < (x + 5 * (y // 8)) % 16 < 9 else 'x'


def streaks(x, y):
    return 'wxxyyxyz'[x % 8] if (y + x % 8 * 3) % 16 > 3 else 'wxyyyzyz'[x % 8]


def foot(x, y):
    """where it falls down"""
    n = abs(x % 8 - 3.5)
    return streaks(x, y) if y < 7 + n / 2 else '*' if y < 11 + n / 2 else 'w' if y < 13 else 'x' if y < 15 else 'z'


# ---- on the wall


def fall(s, bank, still=False):
    """three wide, four high: out of a mouth of stone, down the wall and into the pool that begins in the last row"""
    c = s.paper(3, 4, bank)
    c.fill(lambda x, y: y >= 48, lambda x, y: heap(x, y % 16, y - 48, 0) if still else ('*' if y == 49 else 'a' if y == 50 else 'K') if y < 52 and not 9 <= x <= 38 else 'z' if y < 55 and not 9 <= x <= 38 else (lava if bank == 'fire' else waves)(x, y % 16))
    c.box(7, 13, 40, 55, 'z').fill(lambda x, y: 8 <= x <= 39 and 13 <= y < 54, streaks)
    c.box(3, 7, 44, 14, 'K', 'b').h_line(4, 43, 8, '*').h_line(4, 43, 13, 'd').box(6, 2, 41, 7, 'K', 'a').h_line(7, 40, 3, '*')
    c.fill(lambda x, y: 8 <= x <= 39 and 14 <= y < 18, lambda x, y: 'w' if y < 16 or x % 4 < 2 else streaks(x, y))
    for x, r in ((9, 5), (17, 6), (24, 5), (30, 6), (38, 5)):
        c.fill(lambda i, j: (i - x) ** 2 + ((j - 56) * 1.3) ** 2 <= r * r, lambda i, j: '*' if j < 57 else 'w')
    return c


def arch(c, x0, x1, y0, w=4):
    mx, half = (x0 + x1) / 2, (x1 - x0) / 2
    return lambda x, y, r=0: abs(x - mx) <= half - r and (y >= y0 + half or (x - mx) ** 2 + (y - y0 - half) ** 2 <= (half - r) ** 2 + 1)


def passage(s, bank, glow):
    """three wide: an arch, and in it the light of the chamber behind"""
    c = s.paper(3, 3, bank)
    a = arch(c, 5, 42, 3)
    c.fill(lambda x, y: a(x, y), 'K').fill(lambda x, y: a(x, y, 1), lambda x, y: '*' if x < 9 or y < 7 and x < 28 else 'b' if x < 38 and y < 40 else 'c').fill(lambda x, y: a(x, y, 5), 'K')
    dark, mid, light = glow
    c.fill(lambda x, y: a(x, y, 6), lambda x, y: 'K' if y < 21 else dark if y < 30 else mid if y < 39 else light)
    for y in (24, 32):                           # the joints of the frame
        c.h_line(6, 9, y, 'd').h_line(38, 41, y, 'd')
    return c.box(20, 1, 27, 9, 'K', 'a').h_line(21, 26, 2, '*')


def great_door(s, bank, glow='zyx'):
    """five wide: two pillars, a beam with a star over it, and the way through"""
    c = s.paper(5, 3, bank)
    c.box(16, 8, 63, 47, 'K', 'c').rect(20, 14, 59, 47, 'K')
    c.fill(lambda x, y: 22 <= x <= 57 and y > 15, lambda x, y: 'K' if y < 24 else glow[0] if y < 32 else glow[1] if y < 40 else glow[2])
    for x in (20, 48):                           # the leaves stand open
        c.box(x, 14, x + 11, 47, 'K', 'b').box(x + 3, 18, x + 8, 28, 'd', 'a').box(x + 3, 32, x + 8, 43, 'd', 'a')
    for x in (3, 61):
        cylinder(c, x + 2, x + 13, 9, 41, '*aabbcd')
        c.box(x, 40, x + 15, 47, 'K', 'b').h_line(x + 1, x + 14, 41, '*')
    c.box(1, 2, 78, 12, 'K', 'b').h_line(2, 77, 3, '*').h_line(2, 77, 4, 'a').h_line(2, 77, 11, 'd').h_line(2, 77, 9, 'y')
    star = lambda x, y, r: abs(x - 39.5) + abs(y - 7) <= r
    return c.fill(lambda x, y: star(x, y, 7), 'K').fill(lambda x, y: star(x, y, 6), lambda x, y: 'x' if x + y < 47 else 'y').fill(lambda x, y: star(x, y, 2), 'w')


def rose(s, bank):
    """five wide and high: a round window of glass; the same on all four sides. In the palette 'glow' it is its light on the floor"""
    c = s.paper(5, 5, bank)
    def colour(x, y):
        dx, dy = x - 39.5, y - 39.5
        r, a = math.hypot(dx, dy), math.degrees(math.atan2(dy, dx)) % 360
        if r > 38.6:
            return None
        if r > 33.5:
            return 'K' if r > 37.6 or r < 34.5 else 'l' if r > 35.6 else 'm'
        if r < 7:
            return '*' if r < 3 else 'a' if r < 6 else 'K'
        s8 = abs((a + 22.5) % 45 - 22.5)             # how far from the middle of a petal
        off = math.radians(s8)
        if r < 20.5:                                 # eight petals
            half = 6.2 * math.sin(math.pi * min(1, (r - 5) / 17)) ** .7
            side = r * math.sin(off)
            return 'e' if side < .6 and r > 11 else 'c' if side < half - 2.4 and r < 14 else 'd' if side < half - 1 else 'K' if side < half else 'b' if r < 17 else 'K' if r > 19.5 else 'a'
        k = round((a - 0) / 22.5) % 16               # sixteen rounds
        cx, cy = 27 * math.cos(math.radians(k * 22.5)), 27 * math.sin(math.radians(k * 22.5))
        q = math.hypot(dx - cx, dy - cy)
        if q < 5.2:
            return 'K' if q > 4.2 else ('f' if q < 2 else 'g') if k % 2 else ('j' if q < 2 else 'k')
        return 'h' if r > 27 else 'i'
    return c.fill(lambda x, y: colour(x, y) is not None, colour)


def gear(s):
    c = s.paper(3, 3, 'steel')
    def colour(x, y, grow=0):
        dx, dy = x - 23.5, y - 23.5
        r, a = math.hypot(dx, dy), abs((math.degrees(math.atan2(dy, dx)) + 22.5) % 45 - 22.5)
        return r < 17 + grow or r < 22 + grow and r * math.sin(math.radians(a)) < 4 + grow
    c.fill(lambda x, y: colour(x, y, 1), 'K').fill(colour, 'y')
    for r, t in ((16, 'x'), (13, 'y'), (12, 'K'), (11, 'e'), (6, 'K'), (5, 'x'), (2, 'K')):
        c.fill(lambda x, y: math.hypot(x - 23.5, y - 23.5) < r, t)
    c.fill(lambda x, y: 5 < math.hypot(x - 23.5, y - 23.5) < 12 and min(abs(x - 23.5), abs(y - 23.5)) < 2, 'y')
    return c


def banner(s, bank):
    """two by two, with a ball in a wreath"""
    c = s.paper(2, 2, bank)
    c.box(3, 1, 28, 3, 'K', 'x').fill(lambda x, y: 5 <= x <= 26 and 4 <= y <= 26 + (5 - abs(x - 15.5) / 2), 'K')
    c.fill(lambda x, y: 6 <= x <= 25 and 4 <= y <= 25 + (5 - abs(x - 15.5) / 2), lambda x, y: 'x' if x in (6, 25) or y > 23 + (5 - abs(x - 15.5) / 2) else 'z')
    r = lambda x, y: math.hypot(x - 15.5, y - 14.5)
    return c.fill(lambda x, y: r(x, y) < 7.6, 'K').fill(lambda x, y: r(x, y) < 6.6, lambda x, y: 'K' if y in (14, 15) else 'x' if y < 14 else '*').fill(lambda x, y: r(x, y) < 2.6, 'K').fill(lambda x, y: r(x, y) < 1.5, 'w')


# ---- in the room


def sword(s):
    """three wide, six high: it stands with its point in a block of stone"""
    c = s.paper(3, 6, 'steel')
    c.box(5, 82, 42, 95, 'K', 'c').h_line(6, 41, 83, '*').h_line(6, 41, 84, 'a').h_line(6, 41, 85, 'a').h_line(6, 41, 93, 'd').h_line(6, 41, 94, 'd')
    c.rect(14, 32, 33, 86, 'K').rect(15, 32, 32, 85, 'a').v_line(16, 32, 85, '*').v_line(17, 32, 85, '*').rect(24, 32, 32, 85, 'b').rect(30, 32, 32, 85, 'c').rect(22, 32, 25, 78, 'd').v_line(25, 32, 78, 'K').v_line(22, 32, 78, 'e')
    c.h_line(12, 35, 86, 'e').h_line(12, 35, 87, 'd')
    c.fill(lambda x, y: 3 <= x <= 44 and 23 + (abs(x - 23.5) > 16) * 2 <= y <= 31 + (abs(x - 23.5) > 14) * 3, 'K')
    c.fill(lambda x, y: 4 <= x <= 43 and 24 + (abs(x - 23.5) > 16) * 2 <= y <= 30 + (abs(x - 23.5) > 14) * 3, lambda x, y: 'w' if y < 26 else 'x' if y < 29 else 'y')
    c.box(19, 9, 28, 23, 'K', 'z').v_line(21, 10, 22, 'y')
    for y in (12, 16, 20):
        c.h_line(20, 27, y, 'K')
    p = lambda x, y: math.hypot(x - 23.5, y - 5.5)
    c.fill(lambda x, y: p(x, y) < 6, 'K').fill(lambda x, y: p(x, y) < 5, lambda x, y: 'x' if x + y < 30 else 'y').fill(lambda x, y: p(x, y) < 2, 'w')
    e = lambda x, y: abs(x - 23.5) + abs(y - 27.5)
    return c.fill(lambda x, y: e(x, y) < 6, 'K').fill(lambda x, y: e(x, y) < 5, lambda x, y: 'a' if y < 27 else 'c')


def dragon(s):
    """five wide, six high, its face to us; half of it is drawn, the other half is its reflection"""
    c = s.paper(5, 6, 'dragon')
    H = lambda pts: [(39 - x, y) for x, y in pts]          # x counts outwards from the middle
    out = lambda light, mid, dark, a, b: lambda x, y: light if 39 - x < a else mid if 39 - x < b else dark
    c.box(3, 84, 76, 95, 'K', 'c').rect(4, 85, 75, 87, 'a').h_line(4, 75, 85, '*').h_line(4, 75, 88, 'd').h_line(4, 75, 94, 'd')
    # wings
    shape(c, H([(8, 44), (20, 20), (33, 5), (38, 9), (38, 50), (33, 43), (30, 58), (24, 50), (20, 64), (12, 58)]), lambda x, y: 'd' if (39 - x) * 1.2 + y < 58 else 'e', mirror=True)
    for x1, y1 in ((38, 48), (30, 56), (20, 62)):
        shape(c, H([(33, 7), (35, 9), (x1, y1)]), 'b', line=None, mirror=True)
    shape(c, H([(8, 42), (20, 18), (33, 3), (38, 7), (24, 22), (13, 46)]), lambda x, y: 'a' if (39 - x) + y * .6 < 32 else 'b', mirror=True)
    # haunches, body
    shape(c, H([(9, 62), (20, 61), (28, 70), (28, 82), (24, 87), (9, 87)]), out('b', 'c', 'd', 16, 22), mirror=True)
    shape(c, H([(0, 40), (10, 42), (16, 52), (17, 66), (13, 84), (0, 86)]) + [(40, 86), (40, 40)], out('c', 'c', 'd', 9, 13), line=None, mirror=True)
    shape(c, H([(-1, 40), (6, 42), (9, 54), (9, 70), (6, 84), (-1, 84)]), lambda x, y: 'c' if y % 6 == 5 else '*' if y % 6 == 0 else 'a', mirror=True)
    # forelegs
    shape(c, H([(8, 54), (15, 53), (18, 62), (16, 80), (8, 80)]), out('a', 'b', 'c', 11, 14), mirror=True)
    shape(c, H([(5, 79), (17, 79), (20, 84), (19, 89), (4, 89)]), lambda x, y: 'a' if y < 82 else 'b', mirror=True)
    for x in (7, 12, 17):
        shape(c, H([(x - 1, 86), (x + 1, 86), (x, 90)]), '*', line=None, mirror=True)
    # horns, frill, head
    shape(c, H([(4, 14), (8, 8), (16, 5), (22, 0), (19, 10), (12, 18)]), lambda x, y: '*' if y < 7 else 'a', mirror=True)
    shape(c, H([(8, 20), (18, 17), (15, 24), (19, 28), (13, 30), (14, 35), (8, 32)]), lambda x, y: 'c' if y < 24 else 'd', mirror=True)
    shape(c, H([(-1, 12), (6, 13), (12, 20), (12, 28), (8, 33), (9, 43), (5, 49), (-1, 50)]), lambda x, y: 'a' if y < 20 and x > 30 else 'b' if y < 40 else 'c', mirror=True)
    shape(c, H([(-1, 24), (3, 27), (7, 38), (6, 44), (-1, 45)]), lambda x, y: '*' if y < 30 else 'a', line=None, mirror=True)
    shape(c, H([(4, 25), (12, 20), (11, 25), (7, 28)]), 'K', line=None, mirror=True)
    shape(c, H([(6, 25), (10, 23), (9, 25), (7, 26)]), 'y', line=None, mirror=True)
    c.rect(34, 39, 35, 41, 'K').rect(44, 39, 45, 41, 'K').h_line(32, 47, 45, 'K')
    for x in (33, 37, 41, 45):
        c.rect(x, 46, x + 1, 47, '*')
    # the outlines met in the middle: take the seam away
    c.rect(39, 14, 40, 24, 'b').rect(39, 14, 40, 18, 'a').rect(39, 25, 40, 29, '*').rect(39, 30, 40, 38, 'a')
    c.fill(lambda x, y: 38 < x < 41 and 51 <= y < 84, lambda x, y: 'c' if y % 6 == 5 else '*' if y % 6 == 0 else 'a')
    return c


def breath(s):
    """five wide, two high: mist that rolls out over the floor before a dragon"""
    c = s.paper(5, 2, 'dragon')
    puffs = ((24, 6, 7, 4), (34, 9, 9, 6), (18, 15, 9, 5), (30, 18, 12, 7), (10, 22, 7, 4), (22, 25, 9, 4), (36, 26, 9, 4))
    for grow, t in ((0, 'x'), (-1.6, 'w')):
        for x, y, a, b in puffs:
            for m in (x, 79 - x):
                c.fill(lambda i, j: ((i - m) / (a + grow)) ** 2 + ((j - y - grow * .5) / (b + grow)) ** 2 < 1, t)
    for x, y in ((28, 10), (18, 17), (30, 21), (10, 23)):          # it curls
        for m, way in ((x, 1), (79 - x, -1)):
            c.fill(lambda i, j: 2.4 < math.hypot(i - m, (j - y) * 1.3) < 3.6 and not ((i - m) * way > 0 and j > y), 'x')
    return c


def plinth(s):
    c = s.paper(2, 3, 'hall')
    c.box(3, 32, 28, 36, 'K', 'a').h_line(4, 27, 33, '*').box(5, 36, 26, 43, 'K', 'b').v_line(6, 37, 42, '*').v_line(24, 37, 42, 'c').v_line(25, 37, 42, 'd')
    return c.box(2, 42, 29, 47, 'K', 'b').h_line(3, 28, 43, '*').h_line(3, 28, 46, 'd')


def token(s, what):
    """what stands on the plinth"""
    c = s.paper(2, 3, what)
    mx = 15.5
    if what == 'fire':
        shape(c, [(7, 31), (3, 22), (6, 14), (9, 17), (12, 8), (17, 1), (18, 10), (22, 14), (24, 10), (28, 21), (24, 31)], lambda x, y: 'y' if x < 18 else 'z')
        shape(c, [(11, 30), (9, 23), (13, 19), (15, 13), (19, 20), (22, 24), (20, 30)], lambda x, y: 'w' if y > 24 else 'x', line=None)
    elif what == 'water':
        c.fill(lambda x, y: math.hypot(x - mx, y - 20) < 11.5 or y < 20 and abs(x - mx) < (y - 0) * .52, 'K')
        c.fill(lambda x, y: math.hypot(x - mx, y - 20) < 10.5 or 3 < y < 20 and abs(x - mx) < (y - 2) * .52, lambda x, y: 'x' if x + y < 30 else 'y' if x + y < 42 else 'z')
        c.fill(lambda x, y: math.hypot(x - 11.5, y - 18) < 2.6, 'w')
    elif what == 'steel':
        c.box(11, 12, 20, 31, 'K', 'a').v_line(12, 12, 31, '*').rect(16, 12, 19, 31, 'c').box(5, 9, 26, 13, 'K', 'x').h_line(6, 25, 12, 'y').box(13, 3, 18, 9, 'K', 'z').box(12, 0, 19, 4, 'K', 'x')
    else:
        shape(c, [(9, 31), (10, 22), (5, 19), (2, 21), (1, 17), (8, 9), (8, 4), (4, 0), (12, 3), (18, 1), (25, 3), (18, 6), (25, 13), (26, 24), (24, 31)], lambda x, y: 'a' if x + y < 24 else 'b' if x < 20 else 'c')
        c.rect(9, 11, 11, 12, 'y').h_line(4, 9, 17, 'K')
        for y in (13, 18, 23):
            c.h_line(20, 24, y, 'd')
    return c


def light_pit(s):
    """five wide and high, the same on all four sides: a ring of stone, two steps down, and the light"""
    c = s.paper(5, 5, 'hall')
    r = lambda x, y: math.hypot(x - 39.5, y - 39.5)
    rings = ((39.4, 'K'), (38.4, '*'), (36.6, 'a'), (33, 'd'), (32, 'K'), (31, 'c'), (27, 'e'), (26, 'z'), (23, 'y'), (17, 'x'), (11, 'w'))
    def colour(x, y):
        d = r(x, y)
        a = math.degrees(math.atan2(y - 39.5, x - 39.5)) % 22.5
        t = [k for far, k in rings if d < far][-1]
        return 'd' if t == 'a' and min(a, 22.5 - a) < .9 else t
    return c.fill(lambda x, y: r(x, y) < 39.4, colour)


def lamp(s, lit):
    """one wide, three high: a bowl on a post"""
    c = s.paper(1, 3, 'gate')
    c.box(6, 22, 9, 41, 'K', 'a').v_line(8, 22, 41, 'c').box(3, 40, 12, 46, 'K', 'b').h_line(4, 11, 41, '*').box(4, 26, 11, 29, 'K', 'a')
    c.fill(lambda x, y: 16 <= y <= 22 and abs(x - 7.5) <= 7 - (y - 16) * .7, 'K').fill(lambda x, y: 17 <= y <= 21 and abs(x - 7.5) <= 6 - (y - 16) * .7, lambda x, y: '*' if y == 17 else 'a' if x < 8 else 'b')
    if lit:
        for k, t in ((0, 'z'), (1.3, 'y'), (2.8, 'x'), (4, 'w')):
            c.fill(lambda x, y: y < 17 and math.hypot(x - 7.5, y - 12) < 5 - k or k * 2.4 <= y < 12 and abs(x - 7.5 + (y < 5)) < (y + 1 - k * 2.4) * .4, t)
    else:
        c.rect(5, 15, 10, 16, 'e')
    return c


def side_mat(s, west):
    """two wide, three high: the way out through the side wall and the mat before it"""
    c = s.paper(2, 3, 'gate')
    c.rect(0, 0, 15, 47, 'e').rect(3, 6, 15, 41, 'K').rect(6, 8, 15, 39, 'z').rect(9, 10, 15, 37, 'y').rect(12, 12, 15, 35, 'x').v_line(15, 0, 47, 'K').v_line(15, 7, 40, 'x')
    c.box(16, 4, 28, 43, 'K', 'z').box(18, 6, 26, 41, 'x', 'z')
    for y in range(10, 40, 4):
        c.rect(21, y, 22, y + 1, 'y')
    if not west:
        c.px = c.px[:, ::-1].copy()
    return c


def machine(s):
    """five wide, four high: the wall of the screen, and before it the desk with room for six balls"""
    c = s.paper(5, 4, 'light')
    c.box(12, 1, 67, 40, 'K', 'b').rect(13, 2, 66, 4, '*').box(16, 6, 63, 32, 'K', 'e')
    for x in (2, 64):                                          # two pillars with a crown of light
        cylinder(c, x, x + 13, 12, 50, '*aaabbccd').box(x - 1, 8, x + 14, 13, 'K', 'x').h_line(x, x + 13, 9, 'w').h_line(x, x + 13, 12, 'y')
        c.fill(lambda i, j: math.hypot(i - x - 6.5, j - 6) < 5.6 and j < 9, 'K').fill(lambda i, j: math.hypot(i - x - 6.5, j - 6) < 4.6 and j < 9, lambda i, j: '*' if i - x + j < 11 else 'w')
    c.box(1, 38, 78, 62, 'K', 'b').rect(2, 39, 77, 47, 'a').h_line(2, 77, 39, '*').h_line(2, 77, 48, 'K').h_line(2, 77, 49, 'x').h_line(2, 77, 50, 'y').rect(2, 58, 77, 61, 'd').h_line(2, 77, 57, 'e')
    screen = s.paper(5, 4, 'glass')
    screen.rect(16, 8, 63, 31, 'h').h_line(16, 63, 8, 'K').h_line(16, 63, 31, 'K').v_line(16, 8, 31, 'K').v_line(63, 8, 31, 'K')
    r = lambda x, y: math.hypot(x - 39.5, y - 19.5)
    screen.fill(lambda x, y: 8 < y < 31 and 16 < x < 63 and 12.6 <= r(x, y) and int(r(x, y) / 4) % 2 == 0, 'g')
    screen.fill(lambda x, y: r(x, y) < 10.6, 'K').fill(lambda x, y: r(x, y) < 9.6, lambda x, y: 'K' if y in (19, 20) else 'd' if y < 19 else '*').fill(lambda x, y: r(x, y) < 3.6, 'K').fill(lambda x, y: r(x, y) < 2.6, '*')
    balls = s.paper(5, 4, 'cloth')
    for x in (8, 16, 24, 48, 56, 64):                           # six balls in their hollows
        c.rect(x, 40, x + 7, 47, 'a').rect(x + 1, 46, x + 6, 47, 'd')
        balls.fill(lambda i, j: math.hypot(i - x - 3.5, j - 43.5) < 3.9, 'K').fill(lambda i, j: math.hypot(i - x - 3.5, j - 43.5) < 3, lambda i, j: 'r' if j < 43 else 'K' if j == 43 else '*').dot(x + 3, 43, '*').dot(x + 4, 43, '*').dot(x + 2, 41, 'f')
    return [c, screen, balls]


def rug(s, letter, name, bank, colour, thin=True, joins=''):
    """as Hall.rug, but it draws no more tiles than it needs"""
    def one(near):
        return s.square(bank, lambda x, y: colour(x, y, min([far for bit, far in ((1, y), (4, 15 - y), (8, x), (2, 15 - x)) if not near & bit] or [99]), near))
    s.letters[letter] = {'name': name, 'joins': joins, 'blob': [one(n) for row in grounds.BLOB for n in row]}
    if thin:
        s.letters[letter]['thin'] = {'h': [one(v) for v in grounds.THIN_H], 'v': [one(v) for v in grounds.THIN_V], 'one': one(0)}


NOTES = """Seven looks of wall / floor / lighter floor within it: hall H h 6, gate G g 7, light L l 5, fire F f 1, water W w 2, steel I i 3, dragon D d 4.
Walls are THREE rows high; the Radiant Chamber wants FIVE rows of L for its window. r red carpet, any size from 2x2.
Solid pools: v lava, u water, m water that stands (its top) and n its face, two rows right under m.
y 0: the four doors 3x3, champion's door and great door 5x3, gear on the wall 3x3, firefall and waterfall 3x4 (the last row falls into v or u;
'waterfall into standing water' into m), giant sword by the wall 3x6, rose of glass 5x5 (on the wall of five rows). y 1: banners 2x2, machine that remembers 5x4.
A door on a wall of five rows is laid at y 2. Bare column = hall, 'column on ..' = the other looks; its two upper rows lie over the player.
pit of light 5x5 and the four statues 2x3 stand on 6, not on h: lay a square of 6 under them. light of the rose 5x5 and breath of the dragon 5x2 are walked on.
stone dragon 5x6: three upper rows over the player. giant sword 3x6: four. badge lamp 1x3: two; 'lit' and 'dark' have the same shape, so a script can change one for the other.
'wide mat' 3x1 lies under the red carpet, which is three wide in every room here; 'mat' is two wide.
There is no column for the water. mats to the west and east 2x3 (gate) lie with their outer column in the black beside the room."""


def make(general):
    s = Hall('gTileset_KalosLeague', {**STONES, 'glass': GLASS, 'glow': GLOW, 'cloth': CLOTH}, high=3)
    names = {'hall': ('H', 'h', '6', 'grey marble'), 'gate': ('G', 'g', '7', 'black marble'), 'light': ('L', 'l', '5', 'white marble'),
             'fire': ('F', 'f', '1', 'red stone'), 'water': ('W', 'w', '2', 'blue stone'), 'steel': ('I', 'i', '3', 'steel'), 'dragon': ('D', 'd', '4', 'violet stone')}
    for look, (wall, floor, inner, word) in names.items():
        soft = look in SMOOTH
        s.wall(look, wall, word, look, *((smooth_top, fluted, smooth_low) if soft else (cut_top, cut, cut_low)))
        s.floor(look, floor, 'floor of ' + word, look, polished if soft else inlaid, {'g': 'h', 'f': 'h', 'h': 'i', **({} if look == 'dragon' else {'i': 'd'})}, inner + 'r')
        rug(s, inner, 'floor within the floor, ' + word, look, band, thin=False)
    rug(s, 'r', 'red carpet', 'cloth', lambda x, y, d, near: 'K' if d == 0 else 'y' if d < 3 else 'D' if d == 3 else 'R' if d > 5 and x % 8 in (3, 4) and y % 8 in (3, 4) else 'r')
    for l, name, look, paint in (('v', 'lava in a rim', 'fire', lava_pool), ('u', 'water in a rim', 'water', pool), ('m', 'water that stands, its top', 'water', heap)):
        rug(s, l, name, look, paint)
        s.letters[l]['solid'] = True
    hang, base = s.square('water', streaks), s.square('water', foot)
    s.letters['n'] = {'name': 'water that stands, its face: 2 rows, right under m', 'solid': True, 'blob': [hang] * 3 + [base] * 6, 'thin': {'v': [hang, base, base], 'h': [base] * 3, 'one': base}}
    s.under['circle', 'open'] = s.words(s.letters['6']['blob'][4])
    s.under['circle', 'floor'] = s.words(s.square('hall', lambda x, y: {'f': 'h', 'g': 'i'}[band(x, y, 9, 15)]))
    s.mat('cloth', 'K', 'Y', 'r', 'y', 'hall')
    gate = [[1, 1, 1], [1, 1, 1], [1, 0, 1]]
    wide = [[1] * 5, [1] * 5, [1, 1, 0, 1, 1]]
    named = lambda name, bank: name if bank == 'hall' else '%s on %s' % (name, bank)
    for what, glow in (('fire', 'zyx'), ('water', 'zyx'), ('steel', 'edb'), ('dragon', 'edb')):
        s.put('door of ' + what, passage(s, what, glow), ['hall'], wall=3, solid=gate, door=[1, 2], way={(1, 2): WAY})
        s.put('statue of ' + what, [plinth(s), token(s, what)], ['circle'], over=1)
    s.put("champion's door", great_door(s, 'light'), ['hall', 'light'], wall=3, solid=wide, door=[2, 2], way={(2, 2): WAY})
    s.put('great door', great_door(s, 'gate'), ['gate'], wall=3, solid=wide, door=[2, 2], way={(2, 2): WAY})
    for look in names:
        if look == 'water':                    # no room is left for one: the falls carry that chamber
            continue
        s.put(named('column', look), column(s.paper(1, 4, look), '*aabbcd'), [look], over=2)
    s.put('pit of light', light_pit(s), ['circle'])
    s.put('banner', banner(s, 'hall'), ['hall'], rows=['mid', 'low'])
    s.put('banner on gate', banner(s, 'gate'), ['gate'], rows=['mid', 'low'])
    s.put('badge lamp, lit', lamp(s, True), ['gate'], over=2)
    s.put('badge lamp, dark', lamp(s, False), ['gate'], over=2)
    for west in (True, False):
        name = 'mat to the ' + ('west' if west else 'east')
        s.put(name, side_mat(s, west), ['gate'], solid=[[1, 0] if west else [0, 1]] * 3, door=[1 if west else 0, 1], way={(1 if west else 0, y): LEFT if west else RIGHT for y in range(3)})
        s.things[name]['elevation'] = [[0, 3] if west else [3, 0]] * 3
    s.put('firefall', fall(s, 'fire'), ['fire'], wall=3)
    s.put('waterfall', fall(s, 'water'), ['water'], wall=3)
    s.put('waterfall into standing water', fall(s, 'water', True), ['water'], wall=3)
    s.put('giant sword by the wall', sword(s), ['steel'], rows=['top', 'mid', 'low', 'floor', 'open', 'open'])
    s.put('giant sword', sword(s), ['steel'], over=4)
    s.put('gear on the wall', gear(s), ['steel'], wall=3)
    s.put('stone dragon', dragon(s), ['dragon'], over=3)
    s.put('breath of the dragon', breath(s), ['dragon'], solid=[[0] * 5] * 2)
    s.put('rose of glass', rose(s, 'glass'), ['light'], rows=['top', 'mid', 'mid', 'mid', 'low'])
    s.put('light of the rose', rose(s, 'glow'), ['light'], solid=[[0] * 5] * 5)
    s.put('machine that remembers', machine(s), ['light'], rows=['mid', 'low', 'floor', 'open'])
    return s, NOTES
