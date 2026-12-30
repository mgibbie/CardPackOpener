"""A factory that makes balls, a power plant with its panels, and huts patched together from what was thrown away."""
import math

from canvas import Canvas
from parts import eave, GLASS_DOOR, plaster
from street import FLOWER


def ball(c, cx, cy, r, base=True):
    """a round tank painted as a ball"""
    for y in range(-r, r + 1):
        for x in range(-r, r + 1):
            d = math.hypot(x, y)
            if d <= r + .3:
                f = (x * .6 + y * .8) / r
                band = abs(y - 2 * math.cos(x / r * 1.4)) <= max(1, r // 12)
                k = 'K' if d > r - .8 or band else ('*' if f < -.62 and r > 8 else 'e' if f < .35 else 'E') if y < 0 else ('*' if f < .2 else 'w' if f < .5 else 'v')
                c.dot(cx + x, cy + y, k)
    n = max(2, r // 4)
    for y in range(-n, n + 1):
        for x in range(-n, n + 1):
            d = math.hypot(x, y)
            if d <= n + .3:
                c.dot(cx + x, cy + y + 2, 'K' if d > n - .8 else '*' if d < n * .6 or n < 4 else 'v')
    if base:
        c.box(cx - r * 2 // 3, cy + r - 3, cx + r * 2 // 3, cy + r + 3, 'K', 'W').h_line(cx - r * 2 // 3 + 1, cx + r * 2 // 3 - 1, cy + r - 2, 'w')
    return c


# HOUSE's letters with a second red in place of the dark wood
WORKS = {' ': 0, 'K': 1, 'r': 2, 'R': 3, 'q': 4, 'Q': 5, 'w': 6, 'W': 7, 'v': 8, 'V': 9, 'g': 10, 'G': 11, 't': 12, 'E': 13, '*': 14, 'e': 15}
BOLT = ['      KKKKKK ', '     KttttK  ', '    KttttK   ', '   KttttKKK  ', '  KttttttttK ', '  KKKKtttKK  ', '     KttK    ', '    KttK     ', '   KttK      ', '   KKK       ']


def factory(sign='ball'):
    """a long hall with a sawtooth roof of glass and two chimneys, ten wide and eight high; doors in the middle"""
    c = Canvas(160, 128, WORKS)
    for x in (12, 32):                               # chimneys
        c.box(x, 1, x + 11, 50, 'K', 'W').rect(x + 1, 2, x + 3, 49, '*').rect(x + 8, 2, x + 10, 49, 'v')
        c.box(x - 1, 0, x + 12, 4, 'K', 'w').rect(x + 1, 9, x + 10, 14, 'e').rect(x + 8, 9, x + 10, 14, 'E')
    for x in range(160):                             # the sawtooth
        k = x % 32
        top = 30 + (k * 14 // 32)
        for y in range(top, 58):
            c.dot(x, y, 'K' if y == top or k == 0 else '*' if y == top + 1 else 'r' if y == top + 2 or k == 1 else ('q' if (x + y) % 8 == 7 else 'R') if y < 52 else 'q')
    c.v_line(159, 44, 58, 'K').h_line(0, 159, 45, 'K')
    for x in range(1, 159):                          # a band of windows under it
        for y in range(46, 58):
            c.dot(x, y, 'w' if x % 16 in (0, 15) or y in (46, 57) else 'g' if (x + y) % 16 < 5 else 'G')
    y = eave(c, 0, 159, 58)
    c.fill(lambda x, y: True, plaster, (2, y, 157, 127)).v_line(2, y, 127, 'K').v_line(157, y, 127, 'K').h_line(2, 157, 127, 'K')
    c.h_line(3, 156, y, 'V').rect(3, 118, 156, 126, 'R').h_line(3, 156, 118, 'q').h_line(3, 156, 119, 'r').h_line(3, 156, 126, 'Q')
    for x in (12, 32, 112, 132):
        c.box(x, 76, x + 15, 95, 'K', 'G').box(x + 1, 77, x + 14, 94, 'w').v_line(x + 7, 78, 93, 'w').v_line(x + 8, 78, 93, 'w')
        for k in range(6):
            for a in (x + 2, x + 9):
                for b in (84, 85, 92):
                    c.dot(a + k % 5, b - k % 5, 'g')
    c.box(54, 66, 105, 127, 'K', 'w').rect(55, 67, 57, 126, '*').rect(102, 67, 104, 126, 'v').h_line(55, 104, 67, '*')
    if sign == 'ball':
        ball(c, 79, 84, 15, False)
    else:
        c.box(64, 72, 95, 97, 'K', 'R').box(65, 73, 94, 96, 'r').art(73, 80, BOLT)
    c.h_line(58, 101, 103, 'V').box(60, 105, 99, 111, 'K', 'R').h_line(61, 98, 106, 'r')
    return c.art(64, 112, GLASS_DOOR, {'T': 'v', 't': 'W'}).art(80, 112, GLASS_DOOR, {'T': 'v', 't': 'W'})


def ball_tank():
    return ball(Canvas(64, 64, WORKS), 31, 30, 29)


def works_gate():
    """a green gate between two posts with balls on them, six wide and four high: the middle two tiles are walked through"""
    c = Canvas(96, 64, WORKS)
    for x in (16, 64):
        c.box(x, 16, x + 15, 63, 'K', 'w').rect(x + 1, 17, x + 3, 62, '*').rect(x + 12, 17, x + 14, 62, 'v').box(x - 1, 14, x + 16, 19, 'K', 'W')
        c.rect(x + 1, 54, x + 14, 62, 'R').h_line(x + 1, x + 14, 54, 'q')
        ball(c, x + 7, 7, 7, False)
    c.box(30, 18, 65, 29, 'K', 'R').h_line(31, 64, 19, 'r').h_line(31, 64, 28, 'q')
    for x in range(35, 62, 6):
        c.rect(x, 22, x + 3, 25, '*')
    for x0, x1 in ((0, 16), (79, 95)):
        iron(c, x0, x1, 48)
    return c


def iron(c, a, b, y):
    """green iron bars from a to b, their tile's top at y"""
    c.h_line(a, b, y + 3, 'K').h_line(a, b, y + 4, 'r').h_line(a, b, y + 5, 'q').h_line(a, b, y + 6, 'K').h_line(a, b, y + 13, 'K').h_line(a, b, y + 14, 'q')
    for x in range(a, b + 1):
        if x % 4 == 1:
            c.v_line(x, y + 7, y + 13, 'R').v_line(x + 1, y + 7, y + 13, 'K')


def works_fence(near):
    c = Canvas(16, 16, WORKS)
    n, e, s, w = near & 1, near & 2, near & 4, near & 8
    if e or w or not (n or s):
        iron(c, 0 if w else 6, 15 if e else 9, 0)
    if n or s:
        for x, k in ((6, 'K'), (7, 'r'), (8, 'q'), (9, 'K')):
            c.v_line(x, 0 if n else 3, 15, k)
    if not (n and s or e and w) or (n or s) and (e or w):
        c.box(5, 1, 10, 15, 'K', 'R').v_line(6, 2, 14, 'r').v_line(9, 2, 14, 'q')
    return c


def panel():
    """a panel for the sun, three wide and two high, tilted to the south"""
    c = Canvas(48, 32, WORKS)
    for x in (9, 36):
        c.box(x, 18, x + 3, 31, 'K', 'v')
    for y in range(2, 25):
        lean = (24 - y) // 5
        for x in range(lean, 48 - lean):
            k = 'K' if y in (2, 24) or x in (lean, 47 - lean) else '*' if y == 3 or x == lean + 1 else 'w' if (y - 2) % 7 == 0 or (x - 24) % 9 == 0 else 'g' if (x + y * 2) % 30 < 5 else 'G'
            c.dot(x, y, k)
    return c


# ---- huts

def planks(x, y):
    return 'V' if x % 6 == 5 else 'w' if x % 6 == 0 else 'v' if (x // 6 * 5 + y) % 13 == 0 else 'W'


def sheet_iron(x, y):
    return ('r', 'R', 'R', 'q')[x % 4]


def patch(c, x0, y0, x1, y1, look):
    """a board or a cloth nailed on, with a nail in each corner"""
    c.fill(lambda x, y: True, look, (x0, y0, x1, y1)).box(x0, y0, x1, y1, 'K')
    for x in (x0 + 2, x1 - 2):
        for y in (y0 + 2, y1 - 2):
            c.dot(x, y, '*')
    return c


def hut(kind=0):
    """four wide and four high; no two alike: 0 with a blue cloth, 1 with a stove pipe and a round window, 2 low with a barrel"""
    c = Canvas(64, 64)
    m = 63
    for x in range(64):                              # a roof that sags, of sheet iron
        top = 8 + round(3 * math.sin(x / 63 * math.pi)) if kind != 1 else 4 + x // 8
        if kind == 2:
            top = 16 - x // 10
        for y in range(top, 33):
            if min(x, m - x) * 3 >= 33 - y - 24 + (kind == 2) * 6:
                c.dot(x, y, sheet_iron(x, y) if y != 20 and y != 21 else 'Q' if y == 20 else 'r')
    c.outline('K')
    for x in range(64):
        c.dot(x, 32, 'K'); c.dot(x, 33, 'V')
    c.fill(lambda x, y: True, planks, (4, 34, 59, 63)).h_line(4, 59, 34, 'V').v_line(4, 33, 63, 'K').v_line(59, 33, 63, 'K').h_line(4, 59, 63, 'K')
    cloth = lambda x, y: 'e' if (x // 3 + y // 3) % 2 else 'w'
    board = lambda x, y: 'T' if y % 5 == 4 else 't'
    if kind == 0:
        patch(c, 34, 12, 51, 25, cloth); patch(c, 8, 15, 19, 24, board); patch(c, 42, 40, 55, 53, board)
        c.box(9, 42, 20, 52, 'K', 'g').v_line(14, 43, 51, 'K').rect(15, 47, 19, 51, 'G').h_line(8, 21, 53, 'K')
    elif kind == 1:
        c.box(46, 0, 51, 14, 'K', 'v').v_line(47, 1, 13, '*').box(44, 0, 53, 3, 'K', 'W')
        patch(c, 10, 11, 27, 22, board); patch(c, 8, 40, 19, 49, cloth); patch(c, 11, 51, 22, 60, board)
        for a in range(-6, 7):
            for b in range(-6, 7):
                d = math.hypot(a, b)
                if d <= 6.3:
                    c.dot(48 + a, 47 + b, 'K' if d > 5.2 else 't' if d > 4 else 'g' if a + b < 1 else 'G')
    else:
        patch(c, 6, 19, 23, 28, cloth); patch(c, 38, 15, 53, 27, board); patch(c, 42, 38, 54, 47, cloth)
        c.box(7, 46, 20, 62, 'K', 't').v_line(8, 47, 61, '*').v_line(19, 47, 61, 'T').h_line(7, 20, 50, 'K').h_line(7, 20, 57, 'K').h_line(8, 19, 47, 'T')
    c.box(25, 42, 38, 63, 'K', 'T')                  # a cloth hangs in the door
    for x in range(26, 38):
        for y in range(43, 60 if x < 34 else 57):
            c.dot(x, y, 'e' if x % 4 < 3 else 'V')
    return c.h_line(26, 37, 43, '*')


def crates():
    """two crates and a sack, two by two"""
    c = Canvas(32, 32)
    for x, y in ((0, 14), (9, 0)):
        c.box(x, y, x + 16, y + 16, 'K', 't').box(x + 1, y + 1, x + 15, y + 15, 'W').box(x + 3, y + 3, x + 13, y + 13, 'T', 't')
        for k in range(9):
            c.dot(x + 4 + k, y + 12 - k, 'W'); c.dot(x + 5 + k, y + 12 - k, 'T')
    for y in range(18, 31):
        half = min(6, 2 + (y - 18)) if y > 19 else 2
        c.h_line(24 - half, 24 + half, y, 'w').dot(24 + half, y, 'v')
        c.dot(24 + half - 1, y, 'v')
    return c.outline('K')


# ---- what stands about: pipes, a bin, a tyre on a rope

ROUND = 'KrrRRRRqqQK'                     # a tube eleven thick, from its lit side to its dark one


def tube(c, a, b, at, upright=False):
    """a tube from a to b, both inside; `at` is its lit edge"""
    for i, k in enumerate(ROUND):
        c.v_line(at + i, a, b, k) if upright else c.h_line(a, b, at + i, k)
    return c


def collar(c, a, at, upright=False):
    """a rusty ring round a tube, four long and a little wider than it"""
    x0, y0, x1, y1 = (at - 1, a, at + 11, a + 3) if upright else (a, at - 1, a + 3, at + 11)
    c.box(x0, y0, x1, y1, 'K', 't')
    return c.v_line(x1 - 1, y0 + 1, y1 - 1, 'E') if upright else c.h_line(x0 + 1, x1 - 1, y1 - 1, 'E')


def pipe(near):
    """a thick pipe over the ground: straight, bent, forked, or with a ring at its end, where it goes into a wall"""
    c = Canvas(16, 16, WORKS)
    n, e, s, w = near & 1, near & 2, near & 4, near & 8
    if n or s or not near:
        tube(c, 0 if n or not s or not (e or w) else 3, 15 if s or not (e or w) else 12, 2, True)
    if e or w:
        for x in (5, 9):
            if not s:
                c.v_line(x, 13, 15, 'Q')
        tube(c, 0 if w or not (n or s) else 3, 15 if e or not (n or s) else 12, 2)
    if (e or w) and (n or s):
        c.box(1, 1, 13, 13, 'K', 'R').h_line(2, 12, 2, 'r').v_line(2, 2, 12, 'r').h_line(3, 12, 12, 'Q').v_line(12, 3, 12, 'Q')
        for x in (4, 10):
            for y in (4, 10):
                c.dot(x, y, 'Q')
    elif near in (1, 4) or not near:
        collar(c, 12 if n else 0, 2, True)
    elif near in (2, 8):
        collar(c, 0 if e else 12, 2)
    else:
        (c.h_line if n else c.v_line)(3, 11, 0, 'Q')             # a seam
    return c


def pipe_bridge():
    """the pipe goes up, over a road three wide, and down again: five wide and three high, its road is walked under it"""
    c = Canvas(80, 48, WORKS)
    tube(c, 8, 71, 4)
    for x, out in ((0, 8), (64, 2)):
        tube(c, 8, 40, x + 2, True)
        for y in (2, 34):
            c.box(x + 1, y - 1, x + 13, y + 11, 'K', 'R').h_line(x + 2, x + 12, y, 'r').v_line(x + 2, y, y + 10, 'r').h_line(x + 3, x + 12, y + 10, 'Q').v_line(x + 12, y + 1, y + 10, 'Q')
        c.paste(tube(Canvas(3, 16, WORKS), 0, 2, 2), 0 if out == 8 else 77, 32)
        collar(c, 20, x + 2, True)
    return collar(collar(c, 22, 4), 54, 4)


def green_bin():
    """a green bin with its lid on, one wide and two high"""
    c = Canvas(16, 32, WORKS)
    c.fill(lambda x, y: 11 <= y <= 30 and abs(x - 7.5) < 6.4 - (y - 11) * .06, lambda x, y: 'q' if x > 9 or x in (4, 7) else 'R').outline('K', box=(0, 11, 15, 31))
    c.box(1, 7, 14, 11, 'K', 'R').h_line(2, 13, 8, 'r').h_line(2, 13, 10, 'q').h_line(5, 10, 5, 'K').dot(5, 6, 'K').dot(10, 6, 'K').h_line(6, 9, 6, 'q')
    return c.fill(lambda x, y: abs(x - 7.5) + abs(y - 21) < 3.6, '*')


def bent_tree():
    """a small tree that leans, with one long bough to the right: three wide and three high; a rope hangs from the bough"""
    c = Canvas(48, 48, FLOWER)
    for y in range(14, 47):
        x, half = 9 + (46 - y) * .12, 3 if y < 42 else 3 + (y - 41) // 2
        c.fill(lambda i, j: abs(i - x) <= half, lambda i, j: 't' if i < x - 1 else 'K' if i > x + 1 else 'T', (0, y, 23, y))
    for x in range(12, 43):
        y = 17 - (x - 12) * .16 + (x > 34) * (x - 34) * .3
        c.fill(lambda i, j: abs(j - y) <= (2 if x < 30 else 1), lambda i, j: 't' if j < y else 'T', (x, 5, x, 24))
    c.outline('K').v_line(35, 15, 23, 't').v_line(36, 15, 23, 'K')
    for cx, cy, r in ((12, 9, 8), (22, 7, 6), (4, 14, 4), (42, 11, 5)):
        c.fill(lambda x, y: (x - cx) ** 2 + ((y - cy) * 1.15) ** 2 <= r * r, lambda x, y: 'l' if (x - cx) + (y - cy) < -r * .3 and (x + y) % 3 else 'D' if (x - cx) + (y - cy) > r * .75 else 'L')
        ring = lambda x, y: r * r < (x - cx) ** 2 + ((y - cy) * 1.15) ** 2 <= (r + 1) ** 2
        c.fill(lambda x, y: ring(x, y) and c.get(x, y) == 0, 'D')
    return c


def tyre():
    """the tyre on its rope, in the picture of the tree's own size: it hangs in the third column, from the second row down"""
    c = Canvas(48, 48, WORKS)
    c.v_line(35, 24, 28, 'v').v_line(36, 24, 28, 'V')
    c.fill(lambda x, y: 10 < (x - 35.5) ** 2 + (y - 35.5) ** 2 <= 56, lambda x, y: 'K' if (x - 35.5) ** 2 + (y - 35.5) ** 2 > 42 or (x - 35.5) ** 2 + (y - 35.5) ** 2 < 16 else 'q' if x + y < 69 else 'Q')
    return c
