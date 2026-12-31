"""AlolaMegamart: the Thrifty Megamart of Royal Avenue, bright, with full aisles and a DRIFLOON tied to a till.
The wrecked one on Ula'ula (deadmart) takes its walls and drawings from here, in the colours of dust.
"""
import math
import random

import greatkit as g
import greatthings as t
import gymkit as k

SHOP = {
    'shop': 'K 3a2c3c a ffffff b f8f0dc c e8d8bc d c8b498 e 988470 g f0e0bc f f8d048 F d89c30 r e85848 R a83848 u 58a8e8 U 3868b0 v 78c860 V 408848',
    'goods': 'K 342838 a ffffff b d8e0ec c a8b4c8 d 74809c e 4c5470 f f8d048 F d08c30 r e85848 R a03448 u 60b4f0 U 3868b0 v 80cc60 V 3c8048 p b088e0',
    'balloon': 'K 301c48 a f4ecff b d8b4f4 c b07cdc d 8450b4 e 5c3488 y fce470 Y d0a030 w ffffff W d0d8f0 s 9ca4c4 r f06878 g 78c868 G 3c8448 k 604870',
}


def shop_wall():
    def top(x, y):
        return 'KabdK'[y] if y < 5 else 'b'

    def mid(x, y):
        return 'b' if y < 3 else 'K' if y in (3, 13) else 'f' if y == 4 else 'r' if y < 10 else 'F' if y == 10 else 'a' if y < 13 else 'b'

    def low(x, y):
        return ('d' if x == 15 else 'a' if x == 0 else 'b') if y < 8 else 'K' if y in (8, 15) else 'c' if y == 9 else 'e' if y == 14 else 'd'
    return top, mid, low


def tiles(x, y):
    """white and cream tiles, laid like a chess board"""
    return 'c' if x in (0, 8) or y in (0, 8) else 'b' if (x // 8 + y // 8) % 2 else 'g'


def can(c, x, y, tone, high=6):
    c.box(x, y - high, x + 5, y, 'K', tone[0]).v_line(x + 4, y - high + 1, y - 1, tone[1]).h_line(x + 1, x + 3, y - high // 2, 'a')


def packet(c, x, y, tone, high=9):
    c.box(x, y - high, x + 6, y, 'K', tone[0]).v_line(x + 5, y - high + 1, y - 1, tone[1]).rect(x + 2, y - high + 3, x + 4, y - high + 5, 'a')


def bottle(c, x, y, tone, high=10):
    c.box(x, y - high + 4, x + 4, y, 'K', tone[0]).v_line(x + 3, y - high + 5, y - 1, tone[1]).rect(x + 1, y - high, x + 3, y - high + 4, 'K').v_line(x + 2, y - high + 1, y - high + 4, tone[0]).h_line(x + 1, x + 2, y - 3, 'a')


def loaf(c, x, y, tone, high=5):
    g.oval(c, x + 4, y - 2, 5, 4, 'K'), g.oval(c, x + 4, y - 2, 4, 3, tone[0]), c.dot(x + 3, y - 4, 'a').dot(x + 6, y - 2, tone[1])


KINDS = {'can': (can, 6, 6), 'packet': (packet, 7, 9), 'bottle': (bottle, 5, 10), 'loaf': (loaf, 9, 6)}


def aisle(s, name, goods, full=True, seed=1, looks=('',)):
    """a double shelf six wide and three high: one sees its front, with three boards of goods. goods: (kind, tones) for each board"""
    l = s.layer(6, 3, 'goods')
    c = l.canvas
    rng = random.Random(seed)
    g.box(c, 0, 1, 95, 46, 'bcd'), c.rect(4, 6, 91, 42, 'e')
    c.rect(1, 2, 94, 5, 'r' if full else 'd').h_line(1, 94, 2, 'f' if full else 'c').h_line(1, 94, 6, 'K')
    for i, (kind, tones) in enumerate(goods):
        draw, wide, high = KINDS[kind]
        y = 18 + i * 12
        x, n = 5, 0
        while x + wide <= 91:
            if full or rng.random() < .16:
                draw(c, x, y - 1, tones[n // 3 % len(tones)])
            x, n = x + wide, n + 1
        c.rect(4, y, 91, y + 1, 'a').h_line(4, 91, y + 1, 'c').h_line(4, 91, y + 2, 'K')
        for x in range(12, 90, 22):
            c.rect(x, y, x + 5, y + 1, 'f')
    c.rect(1, 43, 94, 45, 'd')
    if not full:                                                               # one board has come down, one can has rolled away
        g.clear(c, lambda x, y: False)
        c.rect(50, 30, 91, 32, 'e'), k.line(c, 48, 29, 90, 39, 1.6, 'K'), k.line(c, 48, 29, 89, 38.6, .7, 'b')
    s.thing_on(name, l, ['floor'] * 3, looks, solid=[[0] * 6, [1] * 6, [1] * 6], over=1)
    return c


def till(s, name, balloon=False, dead=False):
    """a till with its belt; the DRIFLOON's strings are tied to its lamp"""
    rows = 5 if balloon else 3
    l, l2 = s.layer(3, rows, 'goods'), s.layer(3, rows, 'balloon')
    c, o = l.canvas, (rows - 3) * 16
    g.block(c, 0, o + 14, 47, o + 46, 'bc', 'rrR' if not dead else 'cde', 16), c.h_line(1, 46, o + 33, 'f' if not dead else 'b')
    c.box(3, o + 18, 28, o + 27, 'K', 'e').h_line(4, 27, o + 19, 'd')          # the belt
    for x in range(7, 28, 5):
        c.v_line(x, o + 20, o + 26, 'K')
    if not dead:
        can(c, 6, o + 24, 'rR'), loaf(c, 14, o + 24, 'fF')
    c.box(31, o + 10, 45, o + 26, 'K', 'c').rect(32, o + 11, 44, o + 12, 'a').box(33, o + 6, 43, o + 14, 'K', 'u' if not dead else 'e').rect(34, o + 7, 39, o + 9, 'a' if not dead else 'd')
    for i in range(6):
        c.dot(33 + i % 3 * 4, o + 18 + i // 3 * 3, 'K').dot(34 + i % 3 * 4, o + 18 + i // 3 * 3, 'a')
    c.box(2, o + 0, 9, o + 8, 'K', 'f' if not dead else 'e').v_line(5, o + 9, o + 17, 'K').v_line(6, o + 9, o + 17, 'c').rect(5, o + 2, 6, o + 6, 'r' if not dead else 'K')   # its lamp on a pole
    if balloon:
        b = l2.canvas
        for x0, x1, w in ((22, 8, 3), (30, 10, -4)):                           # two strings, a heart at the end of each
            for i in range(26):
                u = i / 25
                x = x0 + (x1 - x0) * u + math.sin(u * 7) * w
                c.dot(int(x), int(32 + u * 10), 'K')
        k.ball(b, 25.5, 17, 14.5, 'bccde', 'K'), g.oval(b, 20, 10, 4, 3, 'a')
        for x, y, r in ((21, 4, 4), (26, 2.4, 4), (31, 4, 4)):                 # the cloud on its head
            g.oval(b, x, y, r + 1, r, 'K')
        for x, y, r in ((21, 4, 4), (26, 2.4, 4), (31, 4, 4)):
            g.oval(b, x, y, r, r - 1, 'w')
        b.h_line(20, 32, 6, 'W')
        for u, v in ((-2, -2), (-1, -1), (0, 0), (1, 1), (2, 2), (-2, 2), (-1, 1), (1, -1), (2, -2)):   # its mouth is a cross
            b.rect(25 + u, 22 + v, 26 + u, 22 + v, 'y')
        for x in (17, 32):
            b.rect(x, 14, x + 2, 17, 'K').dot(x, 14, 'w')
        for x, y in ((12, 42), (19, 44)):                                      # hearts
            c.rect(x - 2, y - 2, x + 3, y, 'K').rect(x - 1, y + 1, x + 2, y + 1, 'K').rect(x, y + 2, x + 1, y + 2, 'K').rect(x - 1, y - 1, x + 2, y - 1, 'f').rect(x, y, x + 1, y + 1, 'f')
    s.thing_on(name, [l, l2] if balloon else l, ['floor'] * rows, [''], solid=[[0] * 3] * (2 if balloon else 1) + [[1] * 3] * (3 if balloon else 2), over=2 if balloon else 1)


def trolley(s, name, empty=False):
    l = s.layer(2, 2, 'goods')
    c = l.canvas
    for x in (8, 23):
        g.oval(c, x, 28.5, 3, 2.8, 'K'), c.dot(x, 28, 'b')
    c.rect(6, 23, 25, 25, 'K').h_line(7, 24, 24, 'c')
    if not empty:
        packet(c, 7, 13, 'fF', 8), can(c, 14, 13, 'rR', 7), bottle(c, 19, 13, 'vV')
    k.polygon(c, [(2, 9), (28, 9), (25, 22), (6, 22)], 'K'), k.polygon(c, [(4, 11), (26, 11), (24, 20.4), (7, 20.4)], 'b')
    for x in range(6, 26, 4):
        c.v_line(x, 11, 20, 'd')
    c.h_line(5, 25, 15, 'd').h_line(3, 27, 10, 'a').rect(26, 4, 31, 6, 'K').h_line(27, 30, 5, 'r').v_line(27, 7, 10, 'K')
    s.thing_on(name, l, ['floor'] * 2, [''], solid=[[0, 0], [1, 1]], over=1)


def more(s):
    l = s.layer(4, 3, 'goods')                                                 # a freezer against the wall
    c = l.canvas
    g.box(c, 0, 0, 63, 46, 'abc'), c.rect(1, 1, 62, 6, 'u').h_line(1, 62, 7, 'K')
    for x in (4, 34):
        c.box(x, 9, x + 26, 41, 'K', 'U')
        for y in (18, 28, 38):
            for i in range(4):
                (can if y != 28 else packet)(c, x + 1 + i * 6, y, ('rR', 'fF', 'vV', 'pU')[(i + y) % 4])
            c.h_line(x + 1, x + 25, y + 1, 'u')
        k.line(c, x + 3, 20, x + 12, 11, .7, 'a'), c.v_line(x + 24, 20, 30, 'a')
    s.thing_on('freezer', l, ['low', 'floor^', 'floor'], [''], note='4 x 3, against the wall')
    l = s.layer(2, 3, 'goods')                                                 # cans in a pyramid
    c = l.canvas
    for i in range(4):
        for j in range(i + 1):
            x, y = 13 - i * 4 + j * 8, 14 + i * 10
            c.box(x, y - 9, x + 6, y + 1, 'K', 'r').v_line(x + 5, y - 8, y, 'R').rect(x + 1, y - 5, x + 4, y - 3, 'f')
    c.rect(0, 45, 30, 46, 'K')
    s.thing_on('pyramid of cans', l, ['floor'] * 3, [''], solid=[[0, 0], [1, 1], [1, 1]], over=1)
    l = s.layer(3, 2, 'goods')                                                 # fruit in crates
    c = l.canvas
    g.block(c, 0, 4, 47, 30, 'fF', 'fFR', 8)
    for i, tone in enumerate(('rR', 'vV', 'fF')):
        c.box(2 + i * 15, 6, 15 + i * 15, 21, 'K', 'R' if tone == 'fF' else 'F')
        for j in range(5):
            x, y = 5.5 + i * 15 + j % 3 * 3.4, 10 + j // 3 * 6 + j % 2 * 1.4
            g.oval(c, x, y, 3, 3, 'K'), g.oval(c, x, y, 2.2, 2.2, tone[0]), c.dot(int(x - 1), int(y - 1), 'a')
    s.thing_on('crates of fruit', l, ['floor'] * 2, [''], solid=[[1] * 3] * 2)
    l = s.layer(1, 2, 'goods')                                                 # baskets
    c = l.canvas
    for i in range(4):
        c.box(1, 20 - i * 4, 14, 29 - i * 4, 'K', 'u').h_line(2, 13, 21 - i * 4, 'a')
    c.box(3, 2, 12, 9, 'K', 0)
    s.thing_on('stack of baskets', l, ['floor'] * 2, [''], solid=[[0], [1]], over=1)
    t.pot_plant(s_plant(s), 15, 30, 'vVV', 'fFR')


def s_plant(s):
    s._plant = s.layer(2, 2, 'goods')
    return s._plant.canvas


def signs(s, dead=False):
    l = s.layer(6, 2, 'shop')                                                  # the name of the shop, on the band of the wall
    c = l.canvas
    from white import write
    c.box(2, 3, 93, 27, 'K', 'r').h_line(3, 92, 4, 'f').h_line(3, 92, 26, 'R')
    if dead:
        write(c, 57, 10, 'TY', 'b', 2), write(c, 17, 10, 'THRI', 'b', 2), k.line(c, 62, 24, 80, 6, .8, 'K'), k.line(c, 70, 14, 88, 22, .8, 'K')
    else:
        write(c, 17, 10, 'THRIFTY', 'a', 2)
    s.thing_on('sign of the shop', l, ['top', 'mid'], [''], note='6 x 2, on the wall\'s two upper rows')
    l = s.layer(5, 3, 'balloon')                                               # where one has a photograph taken: a painted sea and a frame
    c = l.canvas
    c.box(0, 0, 79, 46, 'K', 'y').h_line(1, 78, 1, 'w').box(4, 4, 75, 42, 'K', 'W')
    c.rect(5, 26, 74, 33, 'c').rect(5, 34, 74, 41, 'y'), g.oval(c, 60, 14, 6, 6, 'y')
    for x in range(8, 74, 9):
        c.h_line(x, x + 3, 28 + x % 2 * 3, 'a')
    k.line(c, 18, 38, 24, 16, 1.4, 'Y')
    for a in (-2.6, -1.9, -1.1, -.4, .2):
        k.line(c, 24, 16, 24 + math.cos(a) * 11, 16 + math.sin(a) * 7 + 2, 1.4, 'G'), k.line(c, 24, 16, 24 + math.cos(a) * 9, 15 + math.sin(a) * 6 + 2, .6, 'g')
    if dead:
        for x0, y0, x1, y1 in ((36, 5, 44, 20), (44, 20, 38, 30), (38, 30, 50, 41)):
            k.line(c, x0, y0, x1, y1, .8, 'K')
    s.thing_on('photo spot', l, ['mid', 'low', 'floor^'], [''], solid=[[1] * 5, [1] * 5, [0, 0, 0, 0, 0]], note='5 x 3, a painted beach; one stands before it')
    l = s.layer(1, 2, 'balloon')                                               # its camera
    c = l.canvas
    for x in (2, 7, 13):
        k.line(c, 7.5, 14, x, 30, .9, 'K')
    c.box(1, 4, 14, 14, 'K', 's').rect(3, 1, 7, 4, 'K'), g.oval(c, 7.5, 9, 4, 4, 'K'), g.oval(c, 7.5, 9, 2.6, 2.6, 'W')
    s.thing_on('camera on three legs', l, ['floor'] * 2, [''], solid=[[0], [1]], over=1)


def make(general):
    s = g.Great('Megamart', SHOP)
    s.mass('shop', 'KdacdeegK')
    s.wall('shop', shop_wall(), name='a white wall with a red band, 3 rows')
    s.floor('shop', tiles, {'g': 'd', 'b': 'c', 'c': 'd'}, name='white and cream tiles')
    s.look('')
    aisle(s, 'aisle of cans', [('can', ('rR', 'vV', 'uU')), ('can', ('fF', 'rR', 'pU')), ('packet', ('uU', 'fF', 'rR'))])
    aisle(s, 'aisle of drinks', [('bottle', ('vV', 'uU', 'rR', 'fF')), ('bottle', ('rR', 'fF', 'uU', 'pU')), ('can', ('uU', 'vV', 'rR'))])
    aisle(s, 'aisle of bread', [('loaf', ('fF', 'fF')), ('packet', ('fF', 'vV', 'rR')), ('loaf', ('fF', 'FR'))])
    till(s, 'till'), till(s, 'till with a DRIFLOON tied to it', True), trolley(s, 'trolley'), more(s), signs(s)
    s.thing_on('plant', s._plant, ['floor'] * 2, [''], solid=[[0, 0], [1, 1]], over=1)
    g.fittings(s, 'shop', 'abd', 'uuU', 'abcdK', 'K', looks=[''], far='KeUu', which=('door',))
    return s, 'Royal Avenue\'s Thrifty Megamart. M the wall from above, W its face (3 rows), . tiles. Six aisles: two columns of three, 6 x 3 each. The way out is `mat`.'
