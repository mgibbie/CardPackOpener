"""DEADWOOD HAUNT: dead trees in four shapes and the two wrecks. The trees are in the bank `dead` (hisui_strand), the wrecks in that of a house."""
import math

from canvas import Canvas
from hisui import LEAF
from hisui_houses import HOUSE
import hisui_strand                                                         # noqa: F401  (names the bank `dead`)


def bough(c, x0, y0, x1, y1, w0, w1):
    n = 2 * round(max(abs(x1 - x0), abs(y1 - y0))) + 1
    for i in range(n + 1):
        t = i / n
        x, y, w = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, w0 + (w1 - w0) * t
        for Y in range(math.floor(y - w / 2) - 1, math.ceil(y + w / 2) + 2):
            for X in range(math.floor(x - w / 2) - 1, math.ceil(x + w / 2) + 2):
                d = math.hypot(X - x, Y - y)
                if d <= w / 2 + .9 and 0 <= X < c.w and 0 <= Y < c.h:
                    c.px[Y, X] = 1 if d <= w / 2 else c.px[Y, X] or 2


SHAPES = (
    (2, 3, ((15, 45, 15, 25, 7, 5.4), (15, 28, 6, 15, 4, 2), (6, 15, 4, 5, 2, 1), (6, 16, 1, 12, 1.4, .8), (15, 26, 18, 13, 4, 2.4), (18, 13, 14, 3, 2, .8), (18, 14, 26, 8, 2, 1), (26, 8, 28, 2, 1, .6), (23, 10, 30, 13, 1.2, .7))),
    (3, 3, ((22, 45, 21, 30, 8.4, 7), (21, 31, 9, 22, 5.4, 3), (9, 22, 3, 10, 3, 1), (10, 22, 11, 9, 2, 1), (22, 31, 34, 19, 5, 3), (34, 19, 32, 6, 2.4, 1), (34, 19, 45, 14, 2.4, 1), (40, 16, 43, 5, 1.4, .7), (21, 30, 21, 13, 3, 1.2), (21, 18, 26, 9, 1.4, .7))),
    (2, 3, ((13, 45, 16, 24, 6.4, 5), (16, 25, 15, 13, 4.6, 3.6), (15, 16, 25, 17, 2.4, 1.2), (25, 17, 29, 10, 1.2, .7), (15, 25, 4, 27, 2.4, 1), (4, 27, 2, 20, 1.2, .7))),
    (3, 2, ((5, 27, 40, 22, 6.6, 3.4), (22, 24, 28, 12, 3, 1.4), (28, 12, 36, 6, 1.6, .7), (30, 23, 44, 27, 2.4, 1), (12, 26, 9, 15, 2.6, 1.2), (9, 15, 14, 7, 1.4, .7), (40, 22, 45, 13, 2, .8))),
)


def dead_tree(kind=0):
    """0 forked, 2 x 3; 1 broad, 3 x 3; 2 snapped off, 2 x 3; 3 fallen, 3 x 2. Bleached grey"""
    w, h, parts = SHAPES[kind]
    c = Canvas(w * 16, h * 16, LEAF)
    for p in parts:
        bough(c, *p)
    wood, line = c.px == 1, c.px == 2
    c.px[:] = 0
    foot = c.h - 3
    x = parts[0][0]
    if kind < 3:                                                        # its shade and its roots
        for q in range(-10, 15):
            for v in range(-2, 3):
                if ((q - 2) / 11.5) ** 2 + (v / 2.6) ** 2 < 1 and 0 <= x + q < c.w:
                    c.dot(x + q, foot + v - 1, 'G')
        wood[foot + 1:], line[foot + 1:] = False, False
        for k in range(4):
            for q in (-4 - k, 4 + k):
                if 0 <= x + q < c.w:
                    wood[foot - 3 + k, min(x + q, x + q - (q > 0) + (q < 0)):max(x + q, x + q - (q > 0) + (q < 0)) + 1] = True
                    line[foot - 3 + k, x + q] = True
                    wood[foot - 3 + k, x + q] = False
    else:
        for q in range(3, 44):
            c.dot(q, 31, 'G').dot(q, 30, 'G')
    for y in range(c.h):
        for X in range(c.w):
            if line[y, X] and not wood[y, X]:
                c.dot(X, y, 'K')
            if wood[y, X]:
                lit = X == 0 or not wood[y, X - 1] or y and not wood[y - 1, X]
                dark = X == c.w - 1 or not wood[y, X + 1] or y == c.h - 1 or not wood[y + 1, X]
                c.dot(X, y, 'o' if lit else 'b' if dark or (y * 3 + X * 7) % 13 == 0 else 'e')
    if kind == 2:                                                       # the broken head
        c.art(12, 8, ['K   K ', 'KoK Ko', 'KooKeK', 'KoeKeK'])
    return c


def capsized():
    """a boat on her back, 7 x 4, the keel up; in the middle planks are gone, and one creeps under: column 3 of the lowest row"""
    c = Canvas(112, 64, HOUSE)
    top = lambda x: round(14 + 34 * (abs(x - 56) / 54) ** 2.5)
    for x in range(3, 110):
        a, foot = top(x), 59 - round(6 * (abs(x - 56) / 53) ** 3)
        if a > foot - 3:
            continue
        for y in range(a, foot + 1):
            t = (y - a) / (foot - a)
            row = int(t * 6.99)
            edge = int((y + 1 - a) / (foot - a) * 6.99) != row
            k = 'K' if y in (a, foot) else 'u' if edge else 'Q' if row and (x + row * 23) % 53 == 0 else ('r', 'R', 'R', 'q', 'q', 'Q', 'Q')[row]
            if (x * 5 + row * 11) % 37 in (3, 4, 5, 6, 7) and k in 'Rq':
                k = {'R': 'r', 'q': 'R'}[k]
            c.dot(x, y, k)
    for x in range(6, 107):                                             # the keel
        a = top(x)
        c.rect(x, a - 4, x, a - 1, 'T').dot(x, a - 5, 'K').dot(x, a - 4, 'G').dot(x, a - 1, 'K')
    for x in (4, 104):
        y = top(6)
        c.rect(x, y - 7, x + 4, y + 1, 'K').rect(x + 1, y - 6, x + 3, y, 'T').v_line(x + 1, y - 6, y, 'G')
    c.rect(20, 30, 29, 33, 'K').rect(21, 31, 28, 32, 'u')               # a hole more, and the other half of her as this one
    c.px[:, 56:] = c.px[:, 55::-1]
    for y in range(33, 60):                                             # the gap
        a = 50 + round(2 * math.sin(y * 1.1)) - (y > 44) * 3
        b = 61 + round(2 * math.sin(y * .9 + 1)) + (y > 40) * 3
        c.rect(a, y, b, y, 'K').dot(a - 1, y, 'g').dot(b + 1, y, 'Q')
    for x in (54, 60):                                                  # ribs inside
        c.v_line(x, 42, 56, 'u')
    return c


def upright():
    """a wreck that stands on her keel, 7 x 7, her mast leaning, rags on the yard, planks gone from her side"""
    c = Canvas(112, 112, HOUSE)
    top = lambda x: round(74 + (x - 10) * .10 - (max(0, 30 - x) / 26) ** 1.6 * 16 - (max(0, x - 84) / 22) ** 1.8 * 9)
    foot = lambda x: 107 if 14 < x < 100 else 107 - round((14 - x) * 2.2) if x <= 14 else 107 - round((x - 100) * 2)
    for i in range(80):                                                 # the mast behind the side
        t = i / 79
        x, y = round(50 + 27 * t), round(84 - 78 * t)
        c.rect(x - 2, y, x + 3, y, 'K').rect(x - 1, y, x + 2, y, 'R').dot(x + 2, y, 'Q').dot(x - 1, y, 'r')
    for i in range(52):                                                 # the yard, one end down, its rags
        x, y = 44 + i, 13 + round(i * .42)
        long = (0, 13, 20, 26, 24, 16, 7, 4, 10, 19, 22, 15, 8)[i // 4] - (i % 4 in (0, 3)) * 3
        for v in range(max(0, long)):
            c.dot(x, y + 4 + v, 'K' if v == long - 1 else 'v' if i % 8 in (6, 7) else 'W')
        c.rect(x, y, x, y + 3, 'K').rect(x, y + 1, x, y + 2, 'q')
    for x in range(5, 107):
        a, b = top(x), foot(x)
        if b <= a:
            continue
        gap = 40 <= x <= 58
        if not gap and 8 < x < 104:
            c.rect(x, a - 5, x, a - 1, 'u').dot(x, a - 5, 'K')
        a += (0, 4, 9, 7, 11, 8, 12, 10, 6, 3)[(x - 40) // 2] if gap else 0
        for y in range(a, b + 1):
            row = (y - top(x)) // 6
            k = 'K' if y in (a, b) or x in (5, 106) else 'u' if (y - top(x)) % 6 == 5 else 'Q' if (x + row * 23) % 53 == 0 else ('r', 'R', 'R', 'q', 'q', 'Q')[min(5, row)]
            if 70 < x < 82 and row == 2 or 22 < x < 29 and row == 3:
                k = 'K' if (y - top(x)) % 6 in (0, 5) else 'u'
            c.dot(x, y, k)
        if x < 15 or x > 100:
            c.dot(x, b, 'K').dot(x, b - 1, 'K')
    for x in (44, 51):                                                  # ribs where planks are gone
        c.rect(x, 73, x + 3, 92, 'K').v_line(x + 1, 74, 92, 'G').v_line(x + 2, 74, 92, 'T')
    return c


def drift(w, h=1):
    """sand the wind has laid against a wreck's foot; in the bank of sand, w x h"""
    from hisui import SAND, body
    lay = body('sand')
    c = Canvas(w * 16, h * 16, SAND)
    for x in range(w * 16):
        u = min(x, w * 16 - 1 - x) / 16
        a = h * 16 - round(min(1, u) * (5 + 2.6 * math.sin(x * .13) + 1.6 * math.sin(x * .31 + 1)))
        for y in range(a, h * 16):
            c.dot(x, y, 'l' if y == a else lay(x % 16, y % 16) or 's')
    return c
