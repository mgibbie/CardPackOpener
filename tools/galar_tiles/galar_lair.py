"""The research post in a cave of the CROWN TUNDRA: steel plates on rock, screens, crates, a gate with pink light; the great pink den; tears in the air.
No set of its own."""
import math

from canvas import Canvas
from galar_caves import far
from gymkit import ellipse, line, polygon

STEEL_COLOURS = '241c34 ffffff e0e4ec b4bccc 8890a8 5c6480 1c2c44 7ce8f0 2c98b8 84e490 f8d050 b88838 ffb0dc f05cac a02c78'.split()
L = {' ': 0, **dict(zip('K*wWvVecCngGrRQ', range(1, 16)))}


def plates(x, y, near):
    """steel floor plates laid on the rock: one plate is 16 wide, a raised rim round the whole"""
    d, side = far(x, y, near, 3)
    if d < 0:
        return None
    if d < 1:
        return 'K'
    if d < 2:
        return 'w' if side in ('n', 'w', 'nw') else 'V'
    if x in (0, 15) and y % 16 in (0, 15) or (x, y) in ((2, 2), (13, 2), (2, 13), (13, 13)):
        return 'V'
    if x == 15 or y == 15:
        return 'V'
    if x == 0 or y == 0:
        return 'W'
    if (x + y) % 16 in (6, 7) and 4 < x < 12:
        return 'W'
    return 'v'


def tread(x, y, near):
    """a strip of warning colour: where the gate runs"""
    if y < 4 or y > 11:
        return None
    return 'K' if y in (4, 11) else 'g' if (x + y) % 16 < 8 else 'V'


def screen(c, x, y, w, h, what='lines', seed=0):
    c.box(x, y, x + w - 1, y + h - 1, 'K', 'e')
    if what == 'lines':
        for k, j in enumerate(range(y + 2, y + h - 2, 2)):
            c.h_line(x + 2, x + 2 + (3 + (k * 5 + seed * 3) % max(1, w - 7)), j, 'n' if k % 3 else 'c')
    elif what == 'wave':
        for i in range(x + 2, x + w - 2):
            j = y + h / 2 + (h / 2 - 3) * math.sin((i - x) / 2.3 + seed) * (1 if (i - x) % 11 < 6 else .4)
            c.dot(i, round(j), 'n').dot(i, round(j) + 1, 'C')
    elif what == 'den':
        ellipse(c, x + w / 2 - .5, y + h * .68, w * .34, h * .18, 'Q')
        ellipse(c, x + w / 2 - .5, y + h * .68, w * .24, h * .11, 'R')
        c.rect(x + w // 2 - 1, y + 2, x + w // 2, y + int(h * .66), 'r')
    return c


def path_map(c, x, y, w, h):
    """the great screen: branching paths that all end at one pink light"""
    c.box(x, y, x + w - 1, y + h - 1, 'K', 'e').h_line(x + 1, x + w - 2, y + 1, 'V')
    cx = x + w // 2
    rows = [(y + h - 5, [cx]), (y + h - 13, [cx - 11, cx + 11]), (y + h - 21, [cx - 19, cx - 4, cx + 7, cx + 20]), (y + 5, [cx])]
    for (y0, a), (y1, b) in zip(rows, rows[1:]):
        for i, p in enumerate(a):
            for q in (b if len(b) == 1 else b[i * len(b) // len(a):(i + 1) * len(b) // len(a)]):
                line(c, p, y0, q, y1, .6, 'C')
    for y0, a in rows[:-1]:
        for p in a:
            c.rect(p - 1, y0 - 1, p + 1, y0 + 1, 'c')
    ellipse(c, cx, y + 5, 4, 3, 'R')
    ellipse(c, cx, y + 5, 2, 1.4, 'r')
    return c


def screen_wall():
    """5 x 3: the great screen between two racks, a long desk below it with keys and two small screens"""
    c = Canvas(80, 48, L)
    for x in (0, 64):
        c.box(x, 2, x + 15, 34, 'K', 'v').v_line(x + 1, 3, 33, 'W').h_line(x + 1, x + 14, 3, 'w')
        for y, k in ((6, 'n'), (12, 'c'), (18, 'g'), (24, 'n')):
            c.rect(x + 3, y, x + 12, y + 3, 'V').h_line(x + 3, x + 12, y, 'K').dot(x + 4, y + 2, k).dot(x + 6, y + 2, 'R' if y == 18 else k).h_line(x + 9, x + 11, y + 2, 'v')
    path_map(c, 15, 0, 50, 34)
    c.h_line(16, 63, 1, 'v').h_line(16, 63, 32, 'v')
    c.box(1, 31, 78, 47, 'K', 'W').h_line(2, 77, 32, 'w').h_line(2, 77, 33, 'w').h_line(2, 77, 37, 'V').rect(2, 38, 77, 46, 'v')
    for x in (20, 40, 59):
        c.v_line(x, 38, 46, 'V')
    for x in range(24, 56, 4):
        c.rect(x, 34, x + 2, 35, 'K' if x % 12 else 'R')
    for x in (4, 63):
        screen(c, x, 22, 13, 12, 'wave' if x < 20 else 'lines', 1)
    for x in (8, 28, 48, 68):
        c.h_line(x, x + 5, 41, 'w')
    return c


def desk():
    """3 x 2: a steel desk with two screens, papers and a mug"""
    c = Canvas(48, 32, L)
    c.box(0, 13, 47, 31, 'K', 'W').h_line(1, 46, 14, 'w').h_line(1, 46, 15, 'w').h_line(1, 46, 21, 'V').rect(1, 22, 46, 30, 'v')
    c.box(3, 23, 17, 29, 'V', 'W').h_line(8, 12, 26, 'K').box(30, 23, 44, 29, 'V', 'W').h_line(35, 39, 26, 'K').rect(19, 22, 28, 30, 'K')
    screen(c, 3, 1, 18, 15, 'den')
    screen(c, 22, 3, 14, 13, 'lines', 2)
    c.h_line(10, 13, 16, 'K').h_line(27, 30, 16, 'K')
    c.rect(5, 18, 18, 19, 'V').h_line(6, 17, 18, 'w')
    c.rect(37, 16, 42, 19, '*').h_line(38, 41, 17, 'v').box(43, 12, 46, 17, 'K', 'R')
    return c


def counter():
    """5 x 2: the counter for ore: a glass front with lumps of pink ore, a small scale on top"""
    c = Canvas(80, 32, L)
    c.box(0, 9, 79, 31, 'K', 'W').rect(1, 10, 78, 13, 'w').h_line(1, 78, 14, 'V')
    for x in (3, 29, 55):
        c.box(x, 16, x + 21, 28, 'K', 'e').h_line(x + 1, x + 20, 27, 'C')
        for k, (a, b) in enumerate(((3, 4), (9, 5), (15, 4))):
            k = (k + x) % 3
            polygon(c, [(x + a, 26), (x + a + 1, 26 - b - k), (x + a + 4, 26 - b), (x + a + 5, 26)], 'Q')
            polygon(c, [(x + a + 1, 25), (x + a + 1, 27 - b - k), (x + a + 3, 25)], 'R')
            c.dot(x + a + 1, 27 - b - k, 'r')
        c.dot(x + 2, 18, 'c').dot(x + 3, 17, 'c')
    c.box(58, 3, 72, 11, 'K', 'v').h_line(59, 71, 4, 'w').rect(61, 6, 65, 9, 'e').h_line(62, 64, 7, 'n').h_line(56, 74, 2, 'K').h_line(57, 73, 1, 'W')
    c.box(8, 4, 20, 11, 'K', 'w').h_line(10, 18, 6, 'v').h_line(10, 16, 8, 'v')
    return c


def crate(c, x, y, w, h, mark=True):
    c.box(x, y, x + w - 1, y + h - 1, 'K', 'W').rect(x + 1, y + 1, x + w - 2, y + 4, 'w').h_line(x + 1, x + w - 2, y + 5, 'V').h_line(x + 1, x + w - 2, y + h - 2, 'v')
    for a in (x + 2, x + w - 4):
        c.rect(a, y + 6, a + 1, y + h - 2, 'v')
    if mark:
        m = x + w // 2
        polygon(c, [(m, y + 7), (m + 5, y + h - 4), (m - 5, y + h - 4)], 'R')
        c.v_line(m, y + 9, y + h - 6, 'r')
    return c


def crates():
    """3 x 3: three steel crates, one on top"""
    c = Canvas(48, 48, L)
    crate(c, 0, 25, 24, 22)
    crate(c, 24, 26, 23, 21, False)
    c.box(29, 34, 42, 42, 'V', 'g').h_line(30, 41, 41, 'G').h_line(32, 39, 37, 'K').h_line(32, 37, 39, 'K')
    return crate(c, 11, 4, 24, 22)


def one_crate():
    c = Canvas(32, 32, L)
    return crate(c, 3, 8, 25, 23)


def work_light():
    """1 x 3: a lamp on three legs"""
    c = Canvas(16, 48, L)
    c.v_line(7, 16, 40, 'V').v_line(8, 16, 40, 'K')
    line(c, 7, 32, 2, 46, .6, 'K')
    line(c, 8, 32, 13, 46, .6, 'K')
    c.v_line(8, 40, 46, 'K').box(1, 4, 14, 16, 'K', 'g').rect(3, 6, 12, 13, '*').h_line(2, 13, 15, 'G').rect(3, 11, 12, 13, 'g')
    return c


def generator():
    """2 x 2: it hums in yellow"""
    c = Canvas(32, 32, L)
    c.box(1, 6, 30, 28, 'K', 'g').h_line(2, 29, 7, '*').rect(2, 23, 29, 27, 'G').rect(4, 28, 8, 30, 'K').rect(23, 28, 27, 30, 'K')
    for x in range(5, 17, 3):
        c.v_line(x, 11, 20, 'K').v_line(x + 1, 11, 20, 'G')
    c.box(19, 10, 27, 20, 'K', 'e').h_line(21, 25, 13, 'n').h_line(21, 24, 16, 'c').dot(21, 18, 'R')
    return c.box(8, 1, 23, 6, 'K', 'V').h_line(9, 22, 2, 'W')


def gate():
    """5 x 4 in the rock: a steel frame, two leaves of bars slid half open, and behind them the den's pink light. Way in at 2,3"""
    c = Canvas(80, 64, L)
    c.box(1, 0, 78, 63, 'K', 'W')
    for x in (2, 66):
        c.v_line(x, 1, 63, 'w').v_line(x + 1, 1, 63, 'w').v_line(x + 11, 1, 63, 'V').v_line(x + 10, 1, 63, 'v')
        for y in (18, 34, 50):
            c.rect(x + 5, y, x + 6, y + 1, 'V')
    c.h_line(2, 77, 1, 'w').h_line(2, 77, 2, 'w').h_line(2, 77, 12, 'V').h_line(2, 77, 11, 'v')
    for x in range(16, 64):
        for y in range(4, 10):
            c.dot(x, y, 'K' if (x + y) % 12 < 6 else 'g')
    c.box(14, 13, 65, 64, 'K', 'Q')
    for rx, ry, k in ((23, 40, 'R'), (16, 31, 'r'), (9, 21, '*')):
        for y in range(14, 64):
            for x in range(15, 65):
                if math.hypot((x - 39.5) / rx, (y - 64) / ry) < 1 + .05 * math.sin(math.atan2(y - 64, x - 39.5) * 9):
                    c.dot(x, y, k)
    for x0 in (15, 49):
        for x in range(x0 + 1, x0 + 16, 5):
            c.v_line(x, 14, 63, 'K').v_line(x + 1, 14, 63, 'V')
        for y in (22, 40, 57):
            c.h_line(x0, x0 + 15, y, 'K').h_line(x0, x0 + 15, y + 1, 'V')
    c.v_line(31, 14, 63, 'K').v_line(30, 14, 63, 'v').v_line(48, 14, 63, 'K').v_line(49, 14, 63, 'v')
    return c


def inner_door():
    """3 x 3 in the rock: a round-cornered steel door that has never been seen open; way in at 1,2"""
    c = Canvas(48, 48, L)
    c.box(1, 0, 46, 47, 'K', 'v').h_line(2, 45, 1, 'W').v_line(2, 1, 47, 'W').v_line(3, 1, 47, 'W').v_line(45, 1, 47, 'V')
    c.box(8, 7, 39, 48, 'K', 'W').h_line(9, 38, 8, 'w').v_line(9, 8, 47, 'w')
    c.v_line(23, 8, 47, 'K').v_line(24, 8, 47, 'w').v_line(38, 9, 47, 'v')
    for y in (20, 34):
        c.h_line(9, 38, y, 'v').h_line(9, 38, y + 1, 'w')
    ellipse(c, 23.5, 27, 7, 7, 'K')
    ellipse(c, 23.5, 27, 5.6, 5.6, 'V')
    ellipse(c, 23.5, 27, 3.4, 3.4, 'Q')
    ellipse(c, 23, 26.4, 1.8, 1.8, 'r')
    return c.box(18, 2, 29, 5, 'K', 'R').h_line(19, 24, 3, 'r')


# ---- the den and the hall of tears ----
PINK = '180c24 ffffff ffe0f4 ffa8dc f868b8 c83090 801c68 481048 8c7ca8 685880 4c3e64 32284a 5c1c60 a87cd0 e0c8fc'.split()
B = {' ': 0, **dict(zip('K*abcdefsStTQvV', range(1, 16)))}


def rock(c, cx, cy, rx, ry):
    """a boulder at the den's rim, lit from the side where the light stands"""
    ellipse(c, cx, cy, rx, ry, 'K')
    ellipse(c, cx, cy, rx - 1, ry - 1, 'T')
    ellipse(c, cx - 1, cy - 1, rx - 2.5, ry - 2.2, 't')
    ellipse(c, cx - 1.6, cy - 2, rx - 4.5, ry - 3.8, 'S')
    ellipse(c, cx - 2.4, cy - 3, max(1, rx - 7), max(1, ry - 6), 's')


def great_den(wide=9, high=9):
    """9 x 9: a ring of boulders seven tiles across, the hole full of light, a broad shaft of it up to the roof. The upper four rows are light only"""
    w, h = wide * 16, high * 16
    c = Canvas(w, h, B)
    mx, my = w / 2 - .5, h - 43
    ring = []
    n = 16
    for k in range(n):
        a = -math.pi / 2 + (k + .5) * 2 * math.pi / n
        ring.append((mx + 58 * math.cos(a), my + 30 * math.sin(a), 11 + k * 5 % 3 * 1.4, 10 + k * 3 % 4))
    for rx, ry, k in ((56, 29, 'K'), (54, 28, 'e'), (48, 24, 'd'), (39, 19, 'c'), (29, 13.5, 'b'), (18, 8, 'a')):
        ellipse(c, mx, my, rx, ry, k)
    for a, r in ((.6, 44), (2.4, 46), (3.7, 45), (5.3, 43)):                     # bright swirls that turn round the hole
        for t in range(26):
            q = a + t / 26 * 1.1
            x, y = mx + (r - t * .5) * math.cos(q), my + (r - t * .5) * .5 * math.sin(q)
            c.dot(round(x), round(y), 'b').dot(round(x) + 1, round(y), 'b')
    for x, y, rx, ry in [s for s in ring if s[1] < my]:
        rock(c, x, y, rx, ry)
    for y in range(0, int(my) + 6):                                              # the shaft
        t = 1 - y / my
        half = 36 - 13 * t + 2 * math.sin(y / 7)
        for x in range(w):
            u = abs(x - mx)
            top = (0, 9, 3, 16, 6, 22, 1, 12)[(x // 3) % 8] + u * .5
            if u < half and y >= top and not (u > half - 7 and (x // 3) % 4 == 1):
                c.dot(x, y, '*' if u < half * .22 and y > top + 6 else 'a' if u < half * .45 else 'b' if u < half * .75 else 'c')
    for x, y, rx, ry in [s for s in ring if s[1] >= my]:
        rock(c, x, y, rx, ry)
    return c


def tear(wide=3, high=4, lean=1):
    """a tear in the air: a jagged slit with a sky of another world in it, light round its lips; walked behind"""
    w, h = wide * 16, high * 16
    c = Canvas(w, h, B)
    my = h * .5 - 2
    size = my - 2
    def inside(x, y):
        t = (y - my) / size
        if abs(t) >= 1:
            return -1
        half = (w * .36) * (1 - abs(t) ** 1.4)
        mid = w / 2 - .5 + lean * 2.6 * math.sin(t * 4.2) * wide / 3
        rag = 1.7 * abs(((y + (3 if x > mid else 0)) % 9) - 4) / 2.2 - 1.2
        return half + rag * (1 - abs(t)) - abs(x - mid)
    for y in range(h):
        for x in range(w):
            d = inside(x, y)
            if d < -0:
                near = max(inside(x + a, y + b) for a, b in ((2, 0), (-2, 0), (0, 2), (0, -2)))
                if near >= 0:
                    c.dot(x, y, 'd')
                continue
            c.dot(x, y, '*' if d < 1.6 else 'b' if d < 2.8 else 'c' if d < 4 else 'e' if d < 6 else 'f')
    stars = [(-.18, -.42), (.12, -.2), (-.06, .08), (.2, .22), (-.16, .36), (.02, -.6), (.06, .55), (-.24, -.08)]
    for k, (a, b) in enumerate(stars):
        x, y = round(w / 2 + a * w * .7), round(my + b * size)
        if inside(x, y) > 5:
            c.dot(x, y, '*')
            if k % 3 == 0:
                c.dot(x - 1, y, 'v').dot(x + 1, y, 'v').dot(x, y - 1, 'v').dot(x, y + 1, 'v')
    if wide > 3:                                                                 # the great one: a whole spiral of light in it
        for arm in (0, math.pi):
            for t in range(60):
                r = 2 + t * .33
                x, y = w / 2 + r * math.cos(arm + t / 12), my + r * 1.25 * math.sin(arm + t / 12)
                if inside(x, y) > 5:
                    c.dot(round(x), round(y), '*' if t < 20 else 'V' if t < 42 else 'v').dot(round(x) + 1, round(y), 'V' if t < 42 else 'v')
    for k in range(3 + wide):                                                    # sparks that hang round it
        x, y = (k * 37 + 5) % (w - 4) + 2, (k * 53 + 9) % (h - 14) + 2
        if inside(x, y) < -4:
            c.dot(x, y, '*').dot(x + 1, y, 'b').dot(x - 1, y, 'b').dot(x, y + 1, 'b').dot(x, y - 1, 'b')
    ellipse(c, w / 2 - .5, h - 5, w * .26, 3, 'd')                                 # its light on the floor
    ellipse(c, w / 2 - .5, h - 5, w * .16, 1.8, 'b')
    return c
