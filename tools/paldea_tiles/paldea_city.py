"""The cities of PALDEA: blocks of two and three upper floors, fountains, tubs with orange trees, banners, market stalls, balustrades and walls of dressed stone."""
import math

from build import Layer
from canvas import Canvas
from hisui import ROCK, Hisui
from paldea_houses import HOUSE, roof, storey
from paldea_kit import KIT

HONEY = '40302c f8b07c e4804c c05c38 8c3c30 fff4d0 f4dcac d8b880 a88858 b07c50 70482c a8dcf0 4c7ca4 5090a0 2c5c70'.split()
SLATE = '2c3044 a4c8ec 6c98cc 4870a4 30487c fff4d0 f4dcac d8b880 a88858 b07c50 70482c a8dcf0 4c7ca4 b06848 783c34'.split()
# a wall of dressed blocks, rows of 16 x 8 for cliff(faces=..): broad stones below, a smooth face above
DRESSED = (['bbbbbbbbbbbbbbbb', 'bcccccccccccccce', 'bcccccccccccccce', 'bcccccccccccccce', 'bcccccccccccccce', 'bcccccccccccccce', 'cdddddddddddddde', 'eeeeeeeeeeeeeeee'],
           ['bbbbbbbebbbbbbbb', 'cccccccebccccccc', 'cccccccebccccccc', 'cccccccebccccccc', 'cccccccebccccccc', 'cccccccebccccccc', 'dddddddecddddddd', 'eeeeeeeeeeeeeeee'],
           ['cccccccccccccccc', 'cddddddddddddddf', 'cddddddddddddddf', 'cddddddddddddddf', 'cddddddddddddddf', 'deeeeeeeeeeeeeef', 'ffffffffffffffff', 'KKKKKKKKKKKKKKKK'])


def block(ground, uppers, rows=2, inset=8, chimneys=()):
    """a town house: the floors of `uppers` from the top down over a ground floor; as many tiles wide as its bays"""
    w, n = len(ground) * 16, len(uppers)
    wall = {1: 48, 2: 80, 3: 96}[n]
    c = Canvas(w, rows * 16 + wall, HOUSE)
    top = rows * 16 - 4
    for k, u in enumerate(uppers):
        storey(c, top + 24 * k, u, 24, False)
    storey(c, top + 24 * n, ground, wall + 4 - 24 * n)
    for x in (2, w - 3):
        c.v_line(x, top, c.h - 1, 'K')
    c.rect(0, top, 1, c.h - 1, 0).rect(w - 2, top, w - 1, c.h - 1, 0)
    for y in range(top + 2, c.h - 6, 8):
        for a, b in ((3, 6), (w - 7, w - 4)):
            c.rect(a, y, b, y + 3, 'v').h_line(a, b, y, 'W').h_line(a, b, y + 3, 'V')
        for a, b in ((3, 5), (w - 6, w - 4)):
            c.rect(a, y + 4, b, y + 6, 'W')
    roof(c, 0, w - 1, 4, top + 3, inset)
    c.h_line(3, w - 4, top + 4, 'v').h_line(3, w - 4, top + 5, 'W')
    for m in chimneys:
        x = m * 16 + 3
        c.box(x, 3, x + 8, 15, 'K', 'W').v_line(x + 1, 4, 14, 'w').v_line(x + 7, 4, 14, 'v').v_line(x + 6, 4, 14, 'v')
        c.box(x - 1, 0, x + 9, 4, 'K', 'R').h_line(x, x + 8, 1, 'r').h_line(x, x + 8, 3, 'q')
    return c


def put_block(s, name, ground, uppers, rows=2, bank='house', on=False, **more):
    c = block(ground, uppers, rows, **more)
    door = ground.index('d') if 'd' in ground else None
    s.thing(name, [Layer(c, bank)], rows, door=None if door is None else (door, c.h // 16 - 1), on=on)
    return s


def fountain():
    """a round basin of white stone with two bowls and a jet, 4 x 4"""
    c = Canvas(64, 64, KIT)

    def disc(cx, cy, rx, ry, ink, edge=None, only=None):
        for y in range(64):
            for x in range(64):
                d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
                if d <= 1 and (only is None or only(x, y)):
                    c.dot(x, y, edge if edge and d > .88 else ink)
    disc(31.5, 46, 31, 16.5, 'K'), disc(31.5, 45.5, 30, 15.5, 'V'), disc(31.5, 41, 31, 15.5, 'K'), disc(31.5, 41, 30, 14.5, '*'), disc(31.5, 41.5, 26, 11.5, 'V'), disc(31.5, 42.5, 25, 10.5, 'c')
    for x in range(3, 61, 7):                                          # the blocks of the wall
        y = 41 + 15.5 * math.sqrt(max(0, 1 - ((x - 31.5) / 31) ** 2))
        c.v_line(x, round(y) - 1, round(y) + 4, 'K')
    for x, y, n in ((12, 41, 6), (44, 44, 7), (16, 47, 5), (38, 49, 6), (48, 39, 4), (10, 45, 3)):
        c.h_line(x, x + n, y, '*')
    c.rect(28, 24, 35, 46, 'w').v_line(27, 24, 46, 'K').v_line(36, 24, 46, 'K').v_line(29, 24, 46, '*').v_line(35, 24, 46, 'V')
    disc(31.5, 27, 15, 6, 'K'), disc(31.5, 26.5, 14, 5, 'v'), disc(31.5, 24.5, 15, 4.6, 'K'), disc(31.5, 24.5, 14, 3.8, '*'), disc(31.5, 25, 11.5, 2.5, 'c')
    c.rect(29, 12, 34, 23, 'w').v_line(28, 12, 23, 'K').v_line(35, 12, 23, 'K').v_line(34, 12, 23, 'v')
    disc(31.5, 13, 8, 3.6, 'K'), disc(31.5, 12.4, 7, 2.8, '*'), disc(31.5, 12.6, 5, 1.6, 'c')
    for s in (-1, 1):                                                  # the water falls
        for x0, y0, x1, y1 in ((1, 3, 6, 12), (8, 13, 13, 24), (14, 26, 19, 41)):
            for k in range(y1 - y0 + 1):
                t = k / (y1 - y0)
                x = 31.5 + s * (x0 + (x1 - x0) * math.sqrt(t))
                c.dot(int(x), y0 + k, '*').dot(int(x) + s, y0 + k, 'c' if k % 3 else '*')
    return c.v_line(31, 1, 11, '*').v_line(32, 1, 11, 'c').rect(30, 0, 33, 2, '*')


def tub():
    """an orange tree in a square tub, 1 x 2"""
    c = Canvas(16, 32, KIT)
    c.box(3, 21, 12, 30, 'K', 't').h_line(4, 11, 22, 'y').h_line(4, 11, 29, 'T').v_line(11, 23, 29, 'T').h_line(4, 11, 26, 'T').rect(7, 16, 8, 21, 'u')
    for y in range(0, 18):
        for x in range(16):
            d = math.hypot((x - 7.5) / 7.5, (y - 8.5) / 8.5)
            if d <= 1:
                f = (x - 7.5) / 9 + (y - 8.5) / 8
                c.dot(x, y, 'K' if d > .9 else 'G')
                if d < .85 and (x * 3 + y * 5) % 7 < 2:
                    c.dot(x, y, 'C' if f > .1 else '1' if (x + y) % 5 == 0 else 'G')
    for x, y in ((4, 5), (9, 3), (11, 8), (6, 10), (3, 11), (9, 13)):
        c.rect(x, y, x + 1, y + 1, 'r').dot(x, y, 'y')
    return c


def banner(ink='r', dark='q'):
    """a long banner on a pole, 1 x 3, a white book on it"""
    c = Canvas(16, 48, KIT)
    c.v_line(3, 3, 45, 'V').v_line(2, 3, 45, 'K').v_line(4, 3, 45, 'K').box(1, 44, 6, 47, 'K', 'v').rect(2, 0, 4, 2, 'y').h_line(2, 14, 4, 'K')
    c.box(5, 5, 14, 30, 'K', ink).v_line(13, 6, 29, dark).h_line(6, 13, 27, 'y').h_line(6, 13, 7, 'y')
    for x in range(5, 15):
        k = abs(x - 9.5)
        for y in range(28, 37):
            if y < 36 - k:
                c.dot(x, y, 'K' if y > 34 - k or x in (5, 14) else ink)
    return c.rect(7, 13, 9, 18, '*').rect(10, 13, 12, 18, 'w').v_line(9, 12, 19, 'K').h_line(7, 12, 19, 'v')


def stall(ink='r', goods='yr'):
    """a market stall under a striped cloth, 3 x 2"""
    c = Canvas(48, 32, KIT)
    c.box(2, 14, 45, 30, 'K', 't').h_line(3, 44, 24, 'T').h_line(3, 44, 29, 'T').rect(3, 14, 44, 17, 'K')
    for k, x in enumerate(range(4, 43, 10)):
        c.box(x, 17, x + 9, 23, 'K', 'u')
        for dx in (1, 4, 7):
            for dy in (18, 20):
                c.rect(x + dx, dy, x + dx + 1, dy + 1, goods[k % len(goods)]).dot(x + dx, dy, '1')
    for x in range(48):
        k = x // 6 % 2
        low = 13 if x % 6 in (0, 5) else 14
        for y in range(1, low):
            c.dot(x, y, 'K' if y == 1 or x in (0, 47) else (ink if k else '*') if y < 9 else (('q' if ink == 'r' else 'C') if k else 'v'))
        c.dot(x, low, 'K')
    return c


def rails(near):
    """a balustrade of white stone: round posts between a broad rail and a foot"""
    c = Canvas(16, 16, ROCK)
    east, west, north, south = (bool(near & b) for b in (2, 8, 1, 4))
    for on, a, b in ((west, 0, 7), (east, 8, 15)):
        if on:
            c.h_line(a, b, 1, 'K').h_line(a, b, 2, '*').h_line(a, b, 3, 's').h_line(a, b, 4, 'u').h_line(a, b, 5, 'K').h_line(a, b, 12, 'K').h_line(a, b, 13, 's').h_line(a, b, 14, 'u').h_line(a, b, 15, 'K')
            for x in range(a, b + 1):
                if x % 4 in (1, 2):
                    c.v_line(x, 6, 11, '*' if x % 4 == 1 else 't')
                elif x % 4 == 3:
                    c.v_line(x, 7, 10, 'u').dot(x, 6, 'K').dot(x, 11, 'K')
                else:
                    c.v_line(x, 6, 11, 'K')
    if north or south:
        for y in range(0 if north else 3, 16 if south else 12):
            c.h_line(5, 10, y, '*').dot(4, y, 'K').dot(11, y, 'K').dot(9, y, 's').dot(10, y, 'u')
            if y % 5 == 4:
                c.h_line(5, 10, y, 'u')
    if not (north and south and not east and not west):                # a post wherever the rail turns or goes on sideways
        c.box(4, 0, 11, 15, 'K', 's').v_line(5, 1, 14, '*').v_line(10, 1, 14, 'u').h_line(5, 10, 1, '*').h_line(5, 10, 4, 'u').h_line(5, 10, 12, 'u')
    return c


def put_rails(s, c='B', ground='paving'):
    from hisui_plants import fence
    fence(s, c, 'rock', rails, 'balustrade of white stone', ground)


def put_steps_out(s, wide=4, ground='paving'):
    """the way out of a court, on the last row of its map: a step down between two blocks; one leaves southward"""
    c = Canvas(wide * 16, 16, ROCK)
    for y in range(16):
        for x in range(wide * 16):
            c.dot(x, y, 'K' if y in (5, 10, 15) else '*' if y in (0, 1, 6, 11) else 's' if y < 5 else 't' if y < 10 else 'u')
    for x in (0, wide * 16 - 6):
        c.box(x, 0, x + 5, 15, 'K', 's').v_line(x + 1, 1, 14, '*').v_line(x + 4, 1, 14, 'u')
    s.fitted('steps out', [Layer(c, 'rock')], lambda x, y: ground, walk={(x, 0) for x in range(wide)}, behaviour={(x, 0): 0x65 for x in range(wide)}, on=0, note='on the last row of the plan; one leaves southward')
    s.things['steps out']['doors'] = [[x, 0] for x in range(wide)]


def manhole():
    """a mosaic in the paving, 3 x 3, walked on: a star in a ring"""
    c = Canvas(48, 48, KIT)
    for y in range(48):
        for x in range(48):
            u, v = x - 23.5, y - 23.5
            d, a = math.hypot(u, v), math.atan2(v, u)
            star = 15 / (1 + .55 * abs(math.sin(a * 4)))
            if d <= 22:
                c.dot(x, y, 'V' if d > 21 else 'c' if d > 18 else 'V' if d > 17 else ('r' if (int(a * 8 / math.pi + 16) % 2) else 'y') if d < star else '*')
                if d < 17 and (x % 4 == 3 or y % 4 == 3) and d >= star:
                    c.dot(x, y, 'w')
    return c
