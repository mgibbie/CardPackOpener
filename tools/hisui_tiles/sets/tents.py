"""HisuiTents: rooms of felt and of canvas. The round homes of the DIAMOND and PEARL clans and of the old house in the ANCIENT RETREAT
(one shell, three palettes: blue, rose, and a dark one), and the square tents of the camps (one shell, on trodden earth or on sand)."""
import math

import hisui_home as home
from grounds import depth, letter
from halls import DOWN
from hisui_inside import Inside, ball, cushion, dark, ellipse, flame, flipped, futon, line, paper, polygon, sheet, stool, swapped, top

FELT = 'K 38282c k 201820 F f0e2cc f d8c2a4 g a88c78 W d09c60 w 94603c b 5088c0 B 2c4c80 * fffaec p dcc096 q ccae82 r b09068 s 947654 y e8bc50'
ROSE = swapped(FELT, b='e08ca0', B='a04864')
OLD = swapped(FELT, W='947050', w='64483c', b='58887c', B='30504c', p='a89ca0', q='988c94', r='7c7080', s='645a6c')
CAMP = 'K 3c3030 k 201c20 * ffffff C f0ead8 c d8d0bc d b0a894 W c89458 w 8c5c3c b 5080b0 B 34547c p c49c70 q b48c62 r 94704e s 7c5c40 y e8bc50'
SAND = swapped(CAMP, p='f4e0ac', q='e4c88c', r='cca86c', s='b48e58')
HOMES, CAMPS = ['blue', 'rose', 'old'], ['camp', 'sand']


# ---- the round shell

def lattice(u, v):
    """the wall inside a round home, 32 high: a felt band with a pattern, crossed slats over felt, a foot of wood"""
    if v in (0, 11, 31):
        return 'K'
    if v < 3:
        return 'F' if v == 1 else 'f'
    if v < 11:                                 # diamonds in the band
        m = abs(u % 16 - 7.5) + abs(v - 6.5)
        return 'B' if v in (3, 10) else '*' if m < 2.2 else 'B' if m < 3.4 else 'y' if abs((u + 8) % 16 - 7.5) + abs(v - 6.5) < 1.2 else 'b'
    if v > 27:
        return 'W' if v == 28 else 'w'
    if v == 12:
        return 'g'
    a, b = (u + v) % 8, (u - v) % 8
    return 'W' if a == 0 else 'w' if b == 0 or a == 1 else 'f' if v < 15 else 'F'


def matting(x, y):
    """woven mats, quiet"""
    x, y = x % 16, y % 16
    return 'r' if y in (7, 15) and (x + (y == 15) * 8) % 16 < 11 else 'q' if y % 8 in (3, 4) and (x + (y > 8) * 7) % 16 < 5 else 'p'


SHADE = dark('pq qr rs')


def rim(d):
    """the wall seen from above, d pixels from the room"""
    return ('K', 'f', 'F', 'F', 'g', 'K')[d] if d < 6 else 'k'


def far_corner():
    """the corner at the back, west, 3 x 4"""
    c = sheet_of('blue', 3, 4)
    def colour(x, y):
        if x < 16:
            return 'k' if y < 32 and (16 - x) > 0 else rim(15 - x) if y > 34 else 'K' if y == 34 and x > 10 else 'k'
        t = (48 - x) / 32
        top_ = 32 - 32 * math.sqrt(max(0, 1 - t * t))
        v = y - round(top_)
        if v < 0:
            return 'k'
        if v < 32:
            return lattice(round(48 - 32 * math.asin(t)) if x < 48 else x, v)
        m = matting(x, y)
        return SHADE.get(m, m) if v < 48 else m
    return c.fill(lambda x, y: True, colour)


def near_corner():
    """the corner at the front, west, 3 x 3: the wall is seen from above only"""
    c = sheet_of('blue', 3, 3)
    def colour(x, y):
        r = math.hypot(48 - x, y)
        return matting(x, y) if r < 32 and x > 15 else rim(int(r - 32))
    return c.fill(lambda x, y: True, colour)


BANKS = {}


def sheet_of(bank, w, h):
    from canvas import Canvas
    from hisui_inside import palette
    c = Canvas(w * 16, h * 16, palette(BANKS[bank])[0])
    c.bank = bank
    return c


def mirror(c):
    n = c.copy()
    n.bank = c.bank
    n.px[:] = c.px[:, ::-1]
    return n


def bank(c, name):
    n = c.copy()
    n.bank = name
    return n


# ---- the square shell

def canvas_wall(x, v):
    """canvas between two poles, 32 high, a striped hem that hangs down in scallops"""
    if v in (0, 31):
        return 'K'
    if v < 9:
        drop = 5 + 3 * math.sin((x % 8 + .5) / 8 * math.pi)
        if v <= drop:
            return ('b' if x // 8 % 2 else '*') if v < drop - 1 else ('B' if x // 8 % 2 else 'c')
        return 'd' if v <= drop + 1 else 'c'
    if v > 28:
        return 'd'
    u = x % 16
    return 'd' if u == 0 else '*' if u == 1 else 'c' if u in (7, 8, 14, 15) and v > 12 + u % 3 * 2 else 'C'


def earth(x, y):
    x, y = x % 16, y % 16
    return 'q' if (x, y) in ((2, 3), (3, 3), (4, 3), (10, 7), (11, 7), (12, 7), (5, 12), (6, 12)) else 'r' if (x, y) in ((3, 4), (11, 8), (14, 14)) else 'p'


def tent_corner():
    """the back corner of a square tent, west, 2 x 2: the canvas leans in, a pole along its edge"""
    c = sheet_of('camp', 2, 2)
    def colour(x, y):
        e = 15 + (31 - y) * .42                # where the pole stands at that height
        d = x - e
        if d < -1:
            return rim2(int(15 - x)) if y > 26 and x < 16 else 'k'
        return 'K' if d < 0 or 3 <= d < 4 else 'W' if d < 1.6 else 'w' if d < 3 else canvas_wall(x, y)
    return c.fill(lambda x, y: True, colour)


def rim2(d):
    return ('K', 'c', '*', 'C', 'd', 'K')[d] if d < 6 else 'k'


# ---- things of the homes

def ring():
    """a hearth in the round, 3 x 3: stones, ash, three logs"""
    c = sheet(3, 3, 'glow')
    ellipse(c, 23.5, 25, 22.5, 19.5, 'K'), ellipse(c, 23.5, 24, 21.5, 18.3, 'A')
    for k in range(14):
        a = k * math.tau / 14
        x, y = 23.5 + 18.4 * math.cos(a), 24.4 + 15.4 * math.sin(a)
        ball(c, x, y, 4.6, 'BbbAa', 'K')
    ellipse(c, 23.5, 24, 14.5, 11.5, 'K'), ellipse(c, 23.5, 24.6, 13.5, 10.6, 'a'), ellipse(c, 23.5, 26, 10, 7, 'A')
    for x, y, a, b in ((14, 31, 24, 27), (33, 31, 23, 27), (24, 35, 24, 27)):
        line(c, x, y, a, b, 1.6, 'K'), line(c, x, y, a, b, .7, 'C')
    return c


def portrait(robe):
    """somebody of long ago in the robe of a clan, looking E, 2 x 2"""
    l, d = robe
    c = sheet(2, 2, 'cloth')
    c.box(3, 4, 28, 28, 'K', 'S').box(5, 6, 26, 26, 'K', 's').h_line(4, 27, 5, 's').rect(6, 7, 25, 9, 'w')
    polygon(c, ((9, 26), (11, 20), (16, 18), (21, 21), (23, 26)), 'K'), polygon(c, ((10, 25), (12, 21), (16, 19), (20, 22), (22, 25)), l)
    c.rect(6, 25, 25, 25, d).box(5, 6, 26, 26, 'K')
    line(c, 17, 20, 15, 25, .5, '*')
    ellipse(c, 15.5, 13.5, 5.4, 6, 'K'), c.rect(19, 12, 22, 15, 'K').rect(16, 10, 20, 17, 'o').rect(16, 10, 20, 12, 's').h_line(18, 21, 13, 's').h_line(17, 20, 14, 's').dot(19, 12, 'K').h_line(19, 20, 17, 'O')
    ellipse(c, 13.5, 11.5, 4, 4.4, 'V'), c.rect(12, 16, 14, 19, 'V').rect(14, 7, 18, 8, 'V')
    return c


def glass_of_sand():
    """a sand glass as tall as a man, 2 x 3; the sand that falls has the tiles in the middle"""
    g = sheet(2, 3, 'glass')
    for y in (0, 40):
        g.box(1, y, 30, y + 6, 'K', 'Y').h_line(2, 29, y + 1, 'p').h_line(2, 29, y + 5, 'r')
    for x in (2, 26):
        g.rect(x, 7, x + 3, 39, 'K').v_line(x + 1, 7, 39, 'Y').v_line(x + 2, 7, 39, 'Y')
    half = lambda y: 9 * math.sqrt(max(0, 1 - ((y - 14) / 10) ** 2)) if 7 <= y <= 14 else 1.6 + 7.4 * abs(math.cos(min(abs(y - 14) / 10, 1) * math.pi / 2)) if y < 24 else 1.6 + 7.4 * abs(math.cos(min(abs(y - 33) / 10, 1) * math.pi / 2)) if y <= 33 else 9
    half2 = lambda y: 9 if y <= 14 or y >= 32 else half(y)
    g.fill(lambda x, y: 7 <= y <= 39 and abs(x - 15.5) <= half2(y) + 1, 'K').fill(lambda x, y: 7 <= y <= 39 and abs(x - 15.5) <= half2(y), lambda x, y: '*' if x - 15.5 < -half2(y) + 2 else 'A' if x - 15.5 > half2(y) - 2 else 'a')
    g.fill(lambda x, y: 13 <= y <= 24 and abs(x - 15.5) <= half2(y) - 1, lambda x, y: 'Y' if x > 19 else 'y').h_line(9, 22, 13, 'Y')
    g.rect(15, 24, 16, 33, 'y').fill(lambda x, y: 32 <= y <= 39 and abs(x - 15.5) <= min(8, (y - 31) * 1.4), lambda x, y: 'Y' if x > 18 or y == 39 else 'y')
    return g


def notches():
    """a post with a mark for every year a child has grown, 1 x 2"""
    c = sheet(1, 2, 'wood')
    c.box(3, 3, 12, 31, 'K', 'H').v_line(4, 4, 30, 'I').v_line(11, 4, 30, 'T')
    for k, y in enumerate((28, 25, 22, 20, 17, 14, 12, 9)):
        c.h_line(5, 9 - k % 2, y, 'u').dot(10, y, 'r' if k % 2 else 'C')
    return c


def bath():
    """a bowl as big as a bath with what is left of a meal, 3 x 3"""
    c = sheet(3, 3, 'wood')
    c.fill(lambda x, y: 17 <= y <= 45 and abs(x - 23.5) <= 22.5 - max(0, y - 24) ** 2 * .035, 'K').fill(lambda x, y: 17 <= y <= 44 and abs(x - 23.5) <= 21.5 - max(0, y - 24) ** 2 * .035, lambda x, y: 'H' if x < 10 else 'T' if x < 34 else 't')
    for y in (31, 32):
        c.fill(lambda a, b: b == y and abs(a - 23.5) <= 20, 'r' if y == 31 else 'R')
    for k in range(6):
        x = 9 + k * 6
        c.dot(x, 36, 'y').dot(x + 1, 37, 'y').dot(x - 1, 37, 'y').dot(x, 38, 'y')
    ellipse(c, 23.5, 17, 23, 13.5, 'K'), ellipse(c, 23.5, 16.6, 22, 12.4, 'I'), ellipse(c, 23.5, 17.4, 19.5, 10.4, 'K'), ellipse(c, 23.5, 18, 18.8, 9.4, 't'), ellipse(c, 23.5, 20.5, 15, 6.6, 'w')
    for x, y, t in ((14, 19, 'rR'), (22, 23, 'yT'), (30, 19, 'cC'), (20, 17, 'yT'), (33, 22, 'rR')):
        ball(c, x, y, 3.2, t[0] * 2 + t[1], 'K')
    return c


def greens():
    """a basket of green buds as large as a head: five of them, 2 x 2"""
    c = sheet(2, 2, 'glass')
    c.fill(lambda x, y: 16 <= y <= 30 and abs(x - 15.5) <= 14 - (y - 16) * .14, 'K').fill(lambda x, y: 17 <= y <= 29 and abs(x - 15.5) <= 13 - (y - 16) * .14, lambda x, y: 'y' if (x // 2 + y // 2) % 2 else 'Y').h_line(3, 28, 17, 'K')
    for x, y in ((9, 7), (21, 7), (5, 14), (15.5, 13), (26, 14)):
        ellipse(c, x, y, 5.8, 6.2, 'K'), ellipse(c, x, y, 4.8, 5.2, 'G')
        for a, b in ((-2, -2), (2, -2), (0, 0), (-3, 1), (3, 1), (0, 3)):
            c.dot(int(x + a), int(y + b), 'g').dot(int(x + a) - 1, int(y + b) + 1, 'g').dot(int(x + a) + 1, int(y + b) + 1, 'D')
    return c


def relics():
    """things older than HISUI on the lattice: a mask, a mirror of bronze, a broken plate, 3 x 2"""
    c = sheet(3, 2, 'glass')
    for x in (7, 24, 40):
        c.v_line(x, 9, 13, 'K')
    c.fill(lambda x, y: 11 <= y <= 27 and abs(x - 7) <= 6.4 - max(0, y - 20) * .7, 'K').fill(lambda x, y: 12 <= y <= 26 and abs(x - 7) <= 5.4 - max(0, y - 20) * .7, lambda x, y: 'w' if x < 9 else 'v')
    c.rect(3, 17, 5, 18, 'K').rect(9, 17, 11, 18, 'K').rect(6, 22, 8, 23, 'r').v_line(7, 13, 15, 'r').dot(4, 21, 'r').dot(10, 21, 'r')
    ellipse(c, 23.5, 19, 8, 8, 'K'), ellipse(c, 23.5, 19, 7, 7, 'Y'), ellipse(c, 23.5, 19, 5.4, 5.4, 'D'), ellipse(c, 23.5, 19, 4.6, 4.6, lambda x, y, d: 'a' if x + y < -2 else 'G'), c.dot(23, 13, 'y').dot(24, 25, 'y').dot(17, 19, 'y').dot(30, 19, 'y')
    polygon(c, ((34, 12), (46, 11), (46, 22), (42, 26), (39, 23), (34, 25)), 'K'), polygon(c, ((35, 13), (45, 12), (45, 21), (42, 24), (39, 21), (35, 23)), 'B')
    return c.h_line(36, 44, 14, 'b').rect(37, 17, 38, 18, 'y').rect(41, 16, 42, 17, 'y').dot(39, 19, 'a').dot(43, 19, 'a')


def shell_lamp():
    """a lamp that shines through a shell, 1 x 2; bank glow"""
    c = sheet(1, 2, 'glow')
    c.box(3, 27, 12, 30, 'K', 'c').rect(6, 20, 9, 27, 'K').v_line(7, 20, 26, 'c').v_line(8, 20, 26, 'c')
    c.fill(lambda x, y: ((x - 7.5) / 7.6) ** 2 + ((y - 19) / 13) ** 2 <= 1 and y <= 20, 'K')
    def lit(x, y):
        a = math.degrees(math.atan2(20 - y, x - 7.5 + .01))
        return '3' if int(a + 2) % 36 < 7 else '1' if y > 11 else '2'
    return c.fill(lambda x, y: ((x - 7.5) / 6.6) ** 2 + ((y - 19) / 12) ** 2 <= 1 and y <= 19, lit)


def snow_shoes():
    """snow shoes in five sizes, one beside the other, 4 x 2"""
    c = sheet(4, 2, 'wood')
    x = 1
    for k, w in enumerate((8, 7, 6, 5, 4)):
        cx, h = x + w - .5, 7 + w * 2.6
        cy = 30 - h / 2
        ellipse(c, cx, cy, w - .3, h / 2, 'K'), ellipse(c, cx, cy, w - 1.3, h / 2 - 1, 'H'), ellipse(c, cx, cy, w - 2.4, h / 2 - 2.1, 'u')
        c.fill(lambda a, b: ((a - cx) / (w - 2.4)) ** 2 + ((b - cy) / (h / 2 - 2.1)) ** 2 <= 1 and ((a + b) % 4 == 0 or (a - b) % 4 == 0), 'v')
        c.rect(int(cx - w / 2 + 1), int(cy), int(cx + w / 2), int(cy) + 1, 'r')
        x += 2 * w + 1
    return c


def bed(q):
    """a bed of felt with a woven cover, 2 x 2, the pillow in the W"""
    l, d = q
    c = sheet(2, 2, 'cloth')
    c.fill(lambda x, y: 0 <= x <= 31 and 5 <= y <= 29 and not (x in (0, 31) and y in (5, 29)), 'K').rect(1, 6, 30, 28, 'S').rect(1, 6, 30, 24, 'w').box(2, 8, 9, 22, 'V', '*').v_line(8, 9, 21, 'v')
    c.rect(12, 6, 30, 24, l).v_line(11, 6, 24, 'V').v_line(12, 6, 24, '*').v_line(13, 6, 24, '*').v_line(30, 6, 24, d).h_line(12, 30, 24, d)
    for x in (18, 25):
        for y in (10, 16, 22):
            c.fill(lambda a, b: abs(a - x) + abs(b - y) <= 2, '*').dot(x, y, d)
    return c.h_line(1, 30, 25, 'K').rect(1, 26, 30, 27, 'S').h_line(1, 30, 26, 's')


def painted_chest():
    """a low chest painted with a pattern, 2 x 2"""
    c = top(sheet(2, 2, 'cloth'), 1, 6, 30, 29, 13, 0, 's' 'S' 'O' 'r' 'R')
    for x in (9, 22):
        c.fill(lambda a, b: abs(a - x) + abs(b - 22) <= 5, 's').fill(lambda a, b: abs(a - x) + abs(b - 22) <= 3, 'b').fill(lambda a, b: abs(a - x) + abs(b - 22) <= 1, '*')
    return c.v_line(15, 17, 28, 'K').v_line(16, 17, 28, 'K')


# ---- things of the camps

def cot(q='bB'):
    """a cot: a frame of poles, canvas, a blanket, 1 x 2"""
    c = futon(sheet(1, 2, 'cloth'), 1, 2, q, 14, 25, 'w')
    for y in (3, 25):
        c.rect(0, y, 0, y + 2, 'K').rect(15, y, 15, y + 2, 'K')
    return c.rect(1, 27, 3, 30, 'K').rect(12, 27, 14, 30, 'K').rect(2, 27, 2, 29, 'S').rect(13, 27, 13, 29, 'S')


def furs():
    """a cot under three furs, 1 x 2"""
    c = cot()
    for y, l, d in ((9, 'S', 'O'), (15, 'w', 'v'), (20, 'V', 'v')):
        c.fill(lambda a, b: y - (a % 3 == 0) <= b <= y + 7 + (a % 4 < 2) and 0 <= a <= 15, 'K').fill(lambda a, b: y <= b <= y + 6 + (a % 4 < 2) and 1 <= a <= 14, lambda a, b: d if (a * 3 + b * 5) % 7 == 0 else l)
    return c


def box_with(what):
    """a camp chest with something on it, 2 x 2"""
    c = top(sheet(2, 2, 'wood'), 1, 5, 30, 30, 13)
    c.rect(13, 19, 18, 23, 'K').rect(14, 20, 17, 22, 'y')
    for x in (3, 26):
        c.rect(x, 17, x + 2, 29, 'C')
    if what == 'ledger':
        c.rect(5, 2, 26, 14, 'K').rect(6, 2, 15, 13, '*').rect(16, 2, 25, 13, 'w').v_line(15, 2, 13, 'v').v_line(16, 2, 13, 'v')
        for y in range(4, 13, 2):
            c.h_line(7, 13 - y % 3, y, 'V').h_line(18, 24 - y % 4, y, 'V')
        line(c, 24, 12, 29, 3, .7, 'K'), line(c, 28, 4, 30, 1, .6, 'r')
    elif what == 'letter':
        paper(c, 7, 3, 13, 12), c.rect(8, 9, 18, 13, '*').h_line(8, 11, 9, 'V')
        line(c, 13, 11, 21, 4, .5, 'K'), c.box(23, 6, 27, 12, 'K', 'C').h_line(24, 26, 6, 'K').dot(24, 8, 'c')
    elif what == 'balm':
        ball(c, 15.5, 9, 6, 'cccC', 'K'), c.rect(10, 2, 21, 5, 'K').rect(11, 3, 20, 4, 'w').h_line(11, 20, 3, '*').rect(12, 9, 18, 11, 'w')
        for x, n in ((10, 2), (13, 3), (18, 2), (21, 3)):
            c.v_line(x, 5, 5 + n, '*')
    return c


def tent_pole(kind):
    """a pole in the tent, 1 x 3: bare with a lantern, with balloons on a string, with ropes and iron hooks"""
    c = sheet(1, 3, 'wood')
    c.rect(5, 0, 10, 46, 'K').v_line(6, 0, 45, 'H').v_line(7, 0, 45, 'H').v_line(8, 0, 45, 'T').v_line(9, 0, 45, 't').rect(4, 44, 11, 46, 'K').h_line(5, 10, 45, 'T')
    if kind == 'ropes':
        for y in (12, 17, 22):
            ellipse(c, 7.5, y, 6.4, 4.4, 'K'), ellipse(c, 7.5, y, 5.4, 3.4, 'I'), ellipse(c, 7.5, y + .5, 3, 1.4, 'K')
        c.rect(1, 27, 3, 28, 'K')
        for x, y in ((2, 28), (13, 25)):
            c.v_line(x, y, y + 6, 'c').v_line(x + 1, y, y + 6, 'K').h_line(x - 1, x, y + 7, 'c').dot(x - 2, y + 6, 'c').dot(x - 2, y + 5, 'c')
    if kind == 'balloons':
        c = sheet(1, 3, 'cloth')
        c.rect(5, 0, 10, 46, 'K').rect(6, 0, 7, 45, 's').rect(8, 0, 9, 45, 'S').rect(4, 44, 11, 46, 'K').h_line(5, 10, 45, 'S')
        for x, y, t in ((4, 5, 'rrR'), (11, 11, 'bbB'), (4, 17, 'ssS'), (11, 23, 'ggG')):
            line(c, x, y + 4, 7, y + 11, .3, 'w'), ball(c, x, y, 4.4, t, 'K'), c.dot(x - 1, y - 2, '*')
    return c


def boots():
    """two pairs of boots, red with mud, 2 x 1"""
    c = sheet(2, 1, 'wood')
    for x in (1, 8, 17, 24):
        c.fill(lambda a, b: x <= a <= x + 4 and 1 <= b <= 14 or x <= a <= x + 6 and 9 <= b <= 14, 'K').fill(lambda a, b: x + 1 <= a <= x + 3 and 2 <= b <= 13 or x + 1 <= a <= x + 5 and 10 <= b <= 13, lambda a, b: 'u' if b < 4 else 'T' if b < 8 else 'r' if a < x + 4 else 'R')
    return c


def bay():
    """a chart of the bay, half of it still white, 3 x 2"""
    c = sheet(3, 2, 'glass')
    c.box(1, 6, 46, 28, 'K', 'w').h_line(2, 45, 7, '*').rect(0, 5, 2, 29, 'K').rect(45, 5, 47, 29, 'K').v_line(1, 6, 28, 'Y').v_line(46, 6, 28, 'Y')
    coast = lambda x: 18 + 4 * math.sin(x * .33) + 2 * math.sin(x * .9)
    c.fill(lambda x, y: 4 <= x <= 25 and 9 <= y <= 26, lambda x, y: 'B' if abs(y - coast(x)) < .7 else 'A' if y > coast(x) else 'y')
    ellipse(c, 15, 24, 2.4, 1.4, 'g'), c.rect(8, 11, 10, 13, 'G').rect(16, 10, 18, 12, 'G').dot(22, 13, 'r').dot(23, 13, 'r').dot(22, 14, 'r')
    for x in range(28, 43, 4):
        c.h_line(x, x + 1, 18 + x % 3, 'v')
    return c


def spring_jar():
    """a jar of clear water with a cup over it, 1 x 1"""
    c = sheet(1, 1, 'glass')
    c.fill(lambda x, y: 3 <= y <= 14 and abs(x - 7.5) <= 5.5 - (y in (3, 14)) - (y < 6), 'K').fill(lambda x, y: 5 <= y <= 13 and abs(x - 7.5) <= 4.5 - (y < 6), lambda x, y: '*' if x < 5 else 'A' if y == 6 else 'b' if x > 10 else 'a')
    return c.rect(4, 1, 11, 4, 'K').rect(5, 2, 10, 3, 'w').h_line(5, 10, 3, 'v')


def lantern():
    """a storm lantern on the floor, 1 x 1"""
    c = sheet(1, 1, 'glow')
    c.rect(5, 0, 10, 0, 'K').rect(4, 1, 5, 4, 'K').rect(10, 1, 11, 4, 'K').box(3, 4, 12, 6, 'K', 'I').box(3, 7, 12, 12, 'K', '2').rect(6, 8, 9, 11, '1').box(2, 12, 13, 14, 'K', 'I')
    return c


def make(general):
    BANKS.update(blue=FELT, rose=ROSE, old=OLD, camp=CAMP, sand=SAND)
    s = Inside('Tents', {'blue': FELT, 'rose': ROSE, 'old': OLD, 'camp': CAMP, 'sand': SAND}, 2, without=('cloth2', 'cloth3'))
    # the shells
    for look, c, words in (('blue', 'D', 'DIAMOND clan, blue bands'), ('rose', 'P', 'PEARL clan, rose bands'), ('old', 'O', 'the old house, dark felt')):
        s.wall(look, c, 'lattice of a round home, ' + words, look, lambda x, y: lattice(x, y), None or (lambda x, y: 'K'), lambda x, y: lattice(x, y + 16), joins='DPO')
    for look, c, words in (('camp', 'C', 'trodden earth'), ('sand', 'S', 'sand')):
        s.wall(look, c, 'canvas of a camp tent, on ' + words, look, canvas_wall, lambda x, y: 'K', lambda x, y: canvas_wall(x, y + 16), joins='CS')
    for look, c, words, paint in (('blue', '.', 'mats of the DIAMOND clan', matting), ('rose', ',', 'mats of the PEARL clan', matting), ('old', ':', 'mats of the old house', matting), ('camp', 'e', 'trodden earth', earth), ('sand', 's', 'sand on the floor', earth)):
        s.floor(look, c, words, look, paint, SHADE, 'rqaf')
    for look, c, paint, words in (('blue', 'M', rim, 'the felt wall seen from above, dark outside'), ('camp', 'N', rim2, 'the canvas wall seen from above, dark outside')):
        s.letters[c] = letter(s, words, look, s.alphabet[look][0], lambda x, y, near, paint=paint: paint(depth(x, y, near)[0]), ground=None, solid=True, joins='XDPOCS')
    solid = [[1, 1, 1], [1, 1, 1], [1, 1, 1], [1, 0, 0]], [[1, 0, 0], [1, 1, 0], [1, 1, 1]]
    for look in HOMES:
        tail = '' if look == 'blue' else ' on ' + look
        a, b = bank(far_corner(), look), bank(near_corner(), look)
        for side, f in (('W', lambda c: c), ('E', mirror)):
            t = [[r[::-1] for r in m] if side == 'E' else m for m in solid]
            s.put('back corner %s%s' % (side, tail), f(a), [look], solid=t[0], rows=['open'] * 4)
            s.put('front corner %s%s' % (side, tail), f(b), [look], solid=t[1], rows=['open'] * 3)
    for look in CAMPS:
        tail = '' if look == 'camp' else ' on ' + look
        for side, f in (('W', lambda c: c), ('E', mirror)):
            s.put('tent corner %s%s' % (side, tail), f(bank(tent_corner(), look)), [look], solid=[[1, 1], [1, 1]], rows=['open'] * 2)
    s.mat('cloth', 'K', 's', 'r', 's', 'blue', wide=(2, 3))
    # homes
    def carpet(x, y, d):
        if d < 5:
            return 'KFbBF'[d] if d != 2 or (x + y) % 4 else 'y'
        m = abs(x % 16 - 7.5) + abs(y % 16 - 7.5)
        return '*' if m < 2.2 else 'B' if m < 4.2 else 'b' if m < 12 else 'B'
    s.rug('r', 'blue carpet', 'blue', carpet), s.rug('q', 'rose carpet', 'rose', carpet)
    fur = lambda x, y, d: ('K', 'f', 'F')[d] if d < 3 else 'f' if (x % 16, y % 16) in ((3, 4), (4, 5), (5, 4), (11, 2), (12, 3), (13, 2), (8, 10), (9, 11), (10, 10), (1, 13), (2, 14), (3, 13)) else '*'
    s.rug('f', 'white furs', 'rose', fur)
    s.put('hearth in the round', [ring(), home.fire()], HOMES + ['rose carpet', 'white furs', 'blue carpet'], note='its fire will move')
    s.put('portrait in blue', portrait('bB'), ['blue', 'rose'], 2, note='it looks E')
    s.put('portrait in rose', flipped(portrait('rR')), ['blue', 'rose'], 2, note='it looks W')
    s.put('bed of felt, blue', bed('bB'), ['blue', 'old'], 0)
    s.put('bed of felt, rose', bed('rR'), ['rose'], 0)
    s.put('painted chest', painted_chest(), HOMES, 0)
    s.put('cushion', cushion(), HOMES + ['blue carpet', 'rose carpet', 'white furs'], 0, solid=[[0]])
    s.put('three jars', home.jars(), HOMES, 0, over=1)
    s.put('small lantern', lantern(), HOMES + CAMPS, 0, note='its light will move')
    s.put('sand glass', glass_of_sand(), ['blue', 'blue carpet'], 0, over=1, note='as tall as a man; the sand that falls will move')
    s.put('marks of a child that grows', notches(), ['blue'], 2)
    s.put('bowl as big as a bath', bath(), ['blue'], 0)
    s.put('five green buds', greens(), ['blue'], 0)
    s.put('low table with tea', home.low_table('tea'), ['old', 'blue carpet', 'rose carpet'], 0)
    s.put('things older than HISUI', relics(), ['old'], 2)
    s.put('lamp in a shell', shell_lamp(), ['rose', 'white furs'], 0, over=1, rows=['floor', 'open'], note='its light will move')
    s.put('snow shoes in five sizes', snow_shoes(), ['rose'], 0)
    s.put('herbs hung to dry', home.herbs(), ['rose', 'old'], 2)
    # camps
    s.put('cot', cot(), CAMPS, 0)
    s.put('cot, red', cot('rR'), CAMPS, 0)
    s.put('cot with three furs', furs(), ['camp'], 0)
    for what, words in (('ledger', "the clerk's ledger, open"), ('letter', 'a letter begun'), ('balm', 'a pot of balm, frozen'), ('', 'nothing on it')):
        s.put('camp chest' if not what else 'camp chest with ' + what, box_with(what), CAMPS if not what else ['camp'], 0, rows=['floor', 'open'], note=words)
    s.put('tent pole with ropes and hooks', tent_pole('ropes'), ['camp'], 1, over=2, note='its top hangs on the wall')
    s.put('tent pole with balloons', tent_pole('balloons'), ['camp'], 1, over=2, note='its top hangs on the wall')
    s.put('boots of red mud', boots(), ['camp'], 0)
    s.put('chart of the bay', bay(), CAMPS, 2)
    s.put('jar of spring water', spring_jar(), ['camp'], 0)
    s.put('crates', home.crates(), CAMPS, 0, over=1)
    s.put('sacks', home.sacks(), CAMPS, 0, over=1)
    s.put('stool', stool(), CAMPS, 0)
    s.table['border'] = [[1, 1], [1, 1]]
    return s, 'the round homes of the clans and the tents of the camps'
