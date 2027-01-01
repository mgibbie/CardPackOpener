"""The quarry country of the east: tan rock, sage grass; brick houses, a pit-head wheel, rails and trucks, scaffolds, spoil heaps."""
import math
import random

from build import Layer
from canvas import Canvas
from hisui import ROCK, land as colours
from paldea import KIT_COLOURS, SAND_COLOURS

QUARRY = colours('d4e0a4 b6cc84 8ca468 647c50', 'c0c870 8ca058 5c784c 3c5040', 'fcecc8 ecd0a0 cca878 a07c58 70543c 4c3830',
                 'f0dcb8 dcc098 b8946c 906c50 a88c74 846c5c 645048 483c3c f4e090 e0c468 bc9848 906c38 e8e0d4 c4b8a8 948878', 'd0f4fc 78c4e0 58a8d0 3c80ac a0e0ec 80c8dc',
                 stone='f8f4ec e0d8cc bcb0a4 908478 686060', flowers='ffffff fcd858 f08c58', moss='a8ac68 747c48', hole='201c24', line='3c3030',
                 sand=SAND_COLOURS, bark='ccb090 947860 6c5444 382c2c', kit=KIT_COLOURS)
LEAVES = 'bccc78 8ca45c 5c7c50 3c5444'
# outline; slate roof; brick light to deep; wood; glass; green shutters
BRICK = '302830 a4b0c0 7c889c 5c687c 444c60 f0b890 d88c68 b86c50 8c4c40 b07c50 70482c fce898 a8804c 5c9078 345c50'.split()

# K outline, 1-4 steel light to deep, w W x wood light to deep, r R rust, c C coal, e E ore tan, g lamp, * white
MINE = {' ': 0, 'K': 1, '1': 2, '2': 3, '3': 4, '4': 5, 'w': 6, 'W': 7, 'x': 8, 'r': 9, 'R': 10, 'c': 11, 'C': 12, 'e': 13, 'g': 14, '*': 15}
MINE_COLOURS = '28242c d8dce0 a0a8b4 707888 4c5060 e0b880 b4845c 7c543c dc8850 a05838 605864 403c48 d8b080 fcd868 fcf8f0'.split()


def rails(length, along='x'):
    """a narrow track on sleepers, `length` x 1"""
    c = Canvas(length * 16, 16, MINE)
    for x in range(2, length * 16, 8):
        c.rect(x, 2, x + 3, 13, 'W').h_line(x, x + 3, 2, 'w').h_line(x, x + 3, 13, 'x').v_line(x + 3, 3, 12, 'x')
    for y in (4, 10):
        c.h_line(0, c.w - 1, y, '1').h_line(0, c.w - 1, y + 1, '3')
    if along == 'x':
        return c
    d = Canvas(16, length * 16, MINE)
    d.px[:, :] = c.px.T
    return d


def truck(load='e'):
    """a truck of sheet iron, heaped with ore or coal, 2 x 2"""
    c = Canvas(32, 32, MINE)
    hi, lo = {'e': ('e', 'W'), 'c': ('c', 'C')}[load]
    for y in range(3, 14):
        h = 12 * (1 - ((13 - y) / 11) ** 2) ** .5
        for x in range(round(15.5 - h), round(15.5 + h) + 1):
            c.dot(x, y, 'K' if abs(x - 15.5) > h - 1 or y == 3 else hi if (x * 3 + y * 5) % 7 > 2 else lo)
    for y in range(12, 26):
        k = (y - 12) // 4
        c.h_line(2 + k, 29 - k, y, '2').dot(2 + k, y, 'K').dot(29 - k, y, 'K').dot(3 + k, y, '1').dot(28 - k, y, '4')
    c.h_line(1, 30, 11, 'K').h_line(1, 30, 12, '1').h_line(1, 30, 13, 'K').h_line(5, 26, 26, 'K')
    for x in (11, 20):
        c.v_line(x, 14, 25, '4').v_line(x + 1, 14, 25, '1')
    c.rect(6, 20, 9, 22, 'r').rect(23, 16, 25, 17, 'r')
    for x in (7, 19):
        c.rect(x, 25, x + 5, 30, 'K').rect(x + 1, 26, x + 4, 29, '3').rect(x + 2, 27, x + 3, 28, '1')
    return c


def scaffold():
    """a scaffold of poles with two decks and a ladder, 4 x 5"""
    c = Canvas(64, 80, MINE)
    for a, b in ((3, 32), (32, 61)):                                   # braces
        for k in range(28):
            c.dot(a + round(k * (b - a) / 28), 46 + k, 'x').dot(a + 1 + round(k * (b - a) / 28), 46 + k, 'W')
    for x in (2, 30, 58):
        c.box(x, 2, x + 4, 78, 'K', 'W').v_line(x + 1, 3, 77, 'w')
    for y in (14, 42):
        c.box(0, y, 63, y + 6, 'K', 'w').h_line(1, 62, y + 4, 'W').h_line(1, 62, y + 5, 'x')
        for x in range(9, 62, 9):
            c.v_line(x, y + 1, y + 5, 'x')
    for y in (6, 34):
        c.h_line(5, 58, y, 'K').h_line(5, 58, y + 1, 'w')
    for x in (42, 50):
        c.v_line(x, 20, 76, 'K').v_line(x + 1, 20, 76, 'w')
    for y in range(22, 76, 5):
        if not 41 <= y <= 48:
            c.h_line(43, 50, y, 'W')
    return c


def prop():
    """two posts and a beam that hold a roof up, 3 x 3; one walks through the middle"""
    c = Canvas(48, 48, MINE)
    for x in (2, 39):
        c.box(x, 8, x + 6, 46, 'K', 'W').v_line(x + 1, 9, 45, 'w').v_line(x + 5, 9, 45, 'x')
    c.box(0, 2, 47, 10, 'K', 'W').h_line(1, 46, 3, 'w').h_line(1, 46, 9, 'x')
    for k in range(6):
        c.dot(9 + k, 16 - k, 'W').dot(9 + k, 17 - k, 'x').dot(38 - k, 16 - k, 'W').dot(38 - k, 17 - k, 'x')
    return c.box(22, 10, 27, 17, 'K', 'g').h_line(22, 27, 10, '3')


def heap(load='e', seed=3):
    """a heap of spoil or coal, 3 x 2"""
    c, r = Canvas(48, 32, MINE), random.Random(seed)
    ramp = {'e': 'e' 'w' 'W', 'c': '4' 'c' 'C'}[load]
    for y in range(4, 31):
        h = 3 + (y - 4) * .78
        for x in range(round(23 - h), round(24 + h) + 1):
            u = (x - 23.5) / h
            c.dot(x, y, 'K' if abs(u) > 1 - 1.2 / h or y == 30 else ramp[0] if u < -.25 else ramp[1] if u < .4 else ramp[2])
    for _ in range(16):
        y = r.randrange(9, 28)
        x = round(23.5 + (r.random() * 1.5 - .75) * (y - 4) * .78)
        c.rect(x, y, x + 2, y + 1, ramp[0]).h_line(x, x + 2, y + 2, 'K')
    return c


def wheel():
    """the wheel over the shaft: a frame of steel, a great wheel in it, the winding house below; 5 x 7"""
    c = Canvas(80, 112, MINE)
    for side in (-1, 1):
        for y in range(26, 108):
            x = round(39.5 + side * (6 + (y - 26) * .36))
            c.h_line(x - 2, x + 2, y, '2').dot(x - 2, y, 'K').dot(x + 2, y, 'K').dot(x - 1, y, '1')
    for y in (52, 70):
        h = 6 + (y - 26) * .36
        c.h_line(round(39.5 - h), round(39.5 + h), y, 'K').h_line(round(39.5 - h), round(39.5 + h), y + 1, '2').h_line(round(39.5 - h), round(39.5 + h), y + 2, 'K')
    for y in range(0, 50):
        for x in range(14, 66):
            d, a = math.hypot(x - 39.5, y - 24), math.atan2(y - 24, x - 39.5)
            if 19 <= d <= 24:
                c.dot(x, y, 'K' if d > 23 or d < 20 else 'r' if a < -.6 or a > 2.4 else 'R')
            elif d < 19 and abs(math.sin(a * 4)) * d < 1.3:
                c.dot(x, y, '3')
            elif d < 4:
                c.dot(x, y, 'K' if d > 3 else '1')
    c.v_line(39, 27, 84, 'K').v_line(40, 27, 84, '1')
    c.box(20, 82, 59, 109, 'K', 'W')
    for y in range(86, 108, 5):
        c.h_line(21, 58, y, 'x').h_line(21, 58, y + 1, 'w')
    c.box(16, 76, 63, 83, 'K', '3').h_line(17, 62, 77, '1')
    return c.box(32, 88, 47, 109, 'K', 'C').box(24, 90, 29, 97, 'K', 'g').box(51, 90, 56, 97, 'K', 'g')


def lantern():
    """a miner's lantern on a post, 1 x 2"""
    c = Canvas(16, 32, MINE)
    c.box(7, 8, 9, 30, 'K', 'W').h_line(4, 12, 30, 'K').h_line(7, 13, 6, 'K').box(10, 8, 15, 16, 'K', 'g').rect(11, 9, 12, 12, '*')
    return c.h_line(10, 15, 7, 'K').h_line(11, 14, 16, '3')


def put(s, name, c, over, **more):
    s.thing(name, [Layer(c, 'mine')], over, **more)
    return s


def put_rails(s, under):
    for along, n, name in (('x', 4, 'rails'), ('y', 4, 'rails N to S')):
        c = rails(n, along)
        w, h = c.w // 16, c.h // 16
        s.fitted(name, [Layer(c, 'mine')], lambda x, y: under, walk={(x, y) for x in range(w) for y in range(h)}, on=0)
