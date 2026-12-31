"""AlolaDeadmart: the wrecked Thrifty Megamart on Ula'ula and its small back room, where pictures of PIKACHU hang wall to wall."""
import math

import greatkit as g
import greatthings as t
import gymkit as k
import megamart as m

COLOURS = {
    'shop': 'K 1e1a26 a a09ca0 b 8c8890 c 787480 d 625e6c e 4c4858 f a89058 F 7c683c r 8c5054 R 60383e u 607890 U 40546c v 607450 V 40503c k 2e2a3a',
    'goods': 'K 18141e a c8c4c4 b 9c98a0 c 787480 d 585464 e 383444 f c8a858 F 8c6c3c r a85450 R 6c343c u 6c90b0 U 445c7c v 70905c V 445c40 p 807098',
    'balloon': 'K 1e1626 a d8d0dc b b0a0bc c 887898 d 685878 e 483c58 y d8bc68 Y 98783c w e0dcdc W a8b4c0 s 787c90 r b8545c g 74946c G 486448 k 383044',
    'pictures': 'K 2a1c24 a fff8e8 b e8dcc4 c c4b094 y fce040 Y dca020 o a86828 r f05848 g 78c868 G 408050 u 80c0f0 U 4878c0 p f8a8c0 k 5c4438 w ffffff',
}


def floor(x, y):
    """tiles with thirty years of dust on them"""
    return 'c' if x in (0, 8) or y in (0, 8) else 'a' if (x // 8 + y // 8) % 2 else 'b'


def pika(c, x, y, r, pose=0, bare=False):
    """a child's drawing of a PIKACHU's head: two ears, two red cheeks. pose: 0 glad, 1 winks, 2 cries out"""
    for q in (-1, 1):
        ex, ey = x + q * r * .95, y - r * 1.75
        for d, col in ((1.9, 'K'), (1, 'y')):
            k.line(c, x + q * r * .5, y - r * .5, ex, ey, d + r * .14, col)
        k.line(c, x + q * r * .83, y - r * 1.4, ex, ey, 1 + r * .1, 'K')
    g.oval(c, x, y, r + 1, r * .86 + 1, 'K'), g.oval(c, x, y, r, r * .86, 'y')
    e = max(1, int(r / 4))
    for q in (-1, 1):
        ex, ey = int(round(x + q * r * .45)), int(y - r * .25)
        c.rect(ex - (e > 1), ey - e // 2, ex, ey + e - 1 - e // 2, 'K') if not (pose == 1 and q == 1) else c.h_line(ex - 1, ex + 1, ey, 'K')
        g.oval(c, x + q * r * .68, y + r * .22, max(1.2, r * .24), max(1.2, r * .24), 'r')
    if pose == 2:
        g.oval(c, x, y + r * .4, r * .24, r * .26, 'K')
    else:
        c.h_line(int(x - r * .2), int(x + r * .2), int(y + r * .34), 'K')


def sheet(c, x0, y0, x1, y1, paper='a'):
    c.rect(x0 + 1, y0 + 1, x1 + 1, y1 + 1, 'k').box(x0, y0, x1, y1, 'K', paper).rect((x0 + x1) // 2 - 1, y0 - 1, (x0 + x1) // 2 + 1, y0, 'r')


def pictures(s):
    """the wall itself, papered with PIKACHU: two pieces of three by three that go on for ever"""
    for n, plan in enumerate((((1, 2, 21, 25, 'a', 6, 0), (25, 1, 45, 17, 'u', 5, 1), (25, 21, 45, 45, 'p', 6, 2), (1, 29, 21, 46, 'g', 5, 0)),
                              ((1, 2, 29, 32, 'a', 9, 2), (33, 3, 45, 19, 'g', 3.6, 0), (32, 23, 46, 43, 'u', 4.4, 1), (2, 36, 28, 46, 'b', 0, 0)))):
        l = s.layer(3, 3, 'pictures')
        c = l.canvas
        c.rect(0, 0, 47, 47, 'k')
        for x0, y0, x1, y1, paper, r, pose in plan:
            sheet(c, x0, y0, x1, y1, paper)
            if r:
                pika(c, (x0 + x1) / 2, y1 - r - 1.5, r, pose)
            else:                                                              # only its tail
                k.line(c, 6, 43, 11, 40, 1, 'o'), k.polygon(c, [(10, 41), (13, 38), (18, 41), (24, 37), (25, 41), (18, 44), (14, 41)], 'Y')
        c.h_line(0, 47, 47, 'K')
        s.thing_on('PIKACHU pictures ' + 'AB'[n], l, ['top', 'mid', 'low'], [''], note='3 x 3 of the wall; lay A and B in turn from end to end')
    l = s.layer(2, 3, 'pictures')
    c = l.canvas
    c.rect(0, 0, 31, 47, 'k'), sheet(c, 2, 2, 28, 24, 'u'), pika(c, 15, 15.5, 6.6, 0), sheet(c, 4, 28, 26, 45, 'p'), pika(c, 15, 38.5, 5, 1), c.h_line(0, 31, 47, 'K')
    s.thing_on('PIKACHU pictures, narrow', l, ['top', 'mid', 'low'], [''], note='2 x 3, for the ends of the row')
    l = s.layer(3, 4, 'pictures')                                              # the one they made last, as high as a door
    c = l.canvas
    sheet(c, 1, 2, 45, 60, 'a')
    g.oval(c, 23, 50, 12.4, 9.4, 'K'), g.oval(c, 23, 50, 11.4, 8.4, 'y')
    pika(c, 23, 32, 14, 0), c.rect(2, 57, 44, 59, 'g').h_line(2, 44, 56, 'G').h_line(1, 45, 60, 'K')
    k.polygon(c, [(35, 48), (40, 43), (37, 41), (43, 34), (41, 40), (44, 42), (38, 50)], 'o')
    s.thing_on('great picture of PIKACHU', l, ['top', 'mid', 'low', 'floor^'], [''], note='3 x 4, on the wall')
    l = s.layer(2, 1, 'pictures')                                              # sheets that have come down
    c = l.canvas
    for pts, col in (([(1, 4), (13, 1), (16, 12), (4, 15)], 'a'), ([(17, 5), (28, 3), (30, 13), (20, 15)], 'u')):
        g.poly(c, pts, col)
    pika(c, 8.5, 10, 3.2), c.rect(23, 8, 26, 11, 'y').dot(23, 9, 'r').dot(26, 9, 'r')
    s.thing_on('drawings on the floor', l, ['floor'], [''], solid=[[0, 0]])
    l = s.layer(2, 2, 'pictures')                                              # a stool with a rag that has two ears [ours]
    c = l.canvas
    c.box(5, 21, 26, 25, 'K', 'o').rect(7, 25, 9, 30, 'K').rect(22, 25, 24, 30, 'K')
    k.polygon(c, [(8, 3), (13, 9), (18, 9), (25, 5), (23, 13), (26, 22), (5, 22), (9, 13)], 'K'), k.polygon(c, [(9, 5), (13, 10.4), (18, 10.4), (23, 7), (21.6, 13), (24, 20.6), (7, 20.6), (10.4, 13)], 'Y')
    c.rect(12, 13, 13, 14, 'K').rect(18, 13, 19, 14, 'K').rect(10, 16, 11, 17, 'r').rect(20, 16, 21, 17, 'r').h_line(14, 17, 17, 'K').v_line(9, 19, 20, 'o').v_line(16, 19, 20, 'o')
    s.thing_on('stool with a rag on it', l, ['floor'] * 2, [''], solid=[[0, 0], [1, 1]], over=1)


def wreck(s):
    l = s.layer(6, 3, 'goods')                                                 # an aisle that has fallen on its face
    c = l.canvas
    g.poly(c, [(3, 15), (88, 6), (94, 30), (8, 42)], 'c'), k.line(c, 5, 18, 88, 9, .8, 'a')
    for i in range(1, 3):
        k.line(c, 3 + i * 1.7, 15 + i * 9, 88 + i * 2, 6 + i * 8, .8, 'K'), k.line(c, 3 + i * 1.7, 16 + i * 9, 88 + i * 2, 7 + i * 8, .5, 'b')
    for u in (.25, .5, .75):
        k.line(c, 3 + 85 * u, 15 - 9 * u, 8 + 86 * u, 42 - 12 * u, .6, 'K')
    k.polygon(c, [(8, 42), (94, 30), (94, 35), (9, 47)], 'K'), k.polygon(c, [(10, 43), (93, 31.5), (93, 34), (10, 45.4)], 'e')
    for x, y, tone in ((2, 46, 'rR'), (60, 45, 'fF')):
        m.can(c, x, y, tone)
    s.thing_on('fallen aisle', l, ['floor'] * 3, [''], solid=[[0] * 6, [1] * 6, [1] * 6], over=1)
    l = s.layer(2, 1, 'goods')
    c = l.canvas
    m.can(c, 2, 9, 'rR'), m.can(c, 20, 14, 'vV'), c.box(9, 9, 16, 14, 'K', 'f').v_line(10, 10, 13, 'a').h_line(26, 29, 5, 'd').h_line(4, 7, 13, 'd')
    s.thing_on('cans on the floor', l, ['floor'], [''], solid=[[0, 0]])
    l = s.layer(4, 3, 'goods')                                                 # a freezer that is dark
    c = l.canvas
    g.box(c, 0, 0, 63, 46, 'bcd'), c.rect(1, 1, 62, 6, 'U').h_line(1, 62, 7, 'K')
    for x in (4, 34):
        c.box(x, 9, x + 26, 41, 'K', 'e')
        for y in (18, 28, 38):
            c.h_line(x + 1, x + 25, y + 1, 'd')
    for a, b in (((46, 24), (36, 12)), ((46, 24), (56, 14)), ((46, 24), (40, 38)), ((46, 24), (59, 30)), ((46, 24), (50, 40))):
        k.line(c, *a, *b, .5, 'a')
    k.line(c, 7, 20, 16, 11, .7, 'd')
    s.thing_on('dark freezer', l, ['low', 'floor^', 'floor'], [''], note='4 x 3, against the wall')
    l = s.layer(2, 2, 'goods')                                                 # boxes
    c = l.canvas
    g.block(c, 0, 10, 20, 30, 'fF', 'fFR', 11), g.block(c, 12, 16, 31, 31, 'fF', 'fFR', 8), g.block(c, 3, 0, 18, 15, 'fF', 'fFR', 8), c.v_line(10, 11, 18, 'a').v_line(10, 1, 6, 'a')
    s.thing_on('old boxes', l, ['floor'] * 2, [''], solid=[[1, 1], [1, 1]])
    l = s.layer(3, 2, 'goods')                                                 # a web between two walls
    c = l.canvas
    for a in (0, .3, .62, .95, 1.25, 1.57):
        k.line(c, 0, 0, math.cos(a) * 30, math.sin(a) * 30, .4, 'a')
    for r in (9, 17, 25):
        for i in range(6):
            a, b = [(0, .3, .62, .95, 1.25, 1.57)[j] for j in (i, min(5, i + 1))]
            k.line(c, math.cos(a) * r, math.sin(a) * r, math.cos(b) * r, math.sin(b) * r, .4, 'a')
    s.thing_on('web in the left corner', l, ['mid', 'low'], [''], note='3 x 2, on the wall, right beside M')
    l = s.layer(3, 1, 'shop')                                                  # broken tiles
    c = l.canvas
    for x0, y0 in ((4, 4), (20, 0), (30, 8)):
        g.poly(c, [(x0, y0 + 1), (x0 + 9, y0), (x0 + 12, y0 + 5), (x0 + 3, y0 + 7)], 'e'), c.h_line(x0 + 3, x0 + 8, y0 + 2, 'k')
    s.thing_on('broken tiles', l, ['floor'], [''], solid=[[0] * 3])


def half(s, whole):
    """what is left of an aisle that has been torn in two: its left end, and the boards that hang from it"""
    l = s.layer(3, 3, 'goods')
    c = l.canvas
    c.px[:, :40] = whole.px[:, :40]
    edge = [33 + (y // 5 * 7) % 6 for y in range(48)]
    g.clear(c, lambda x, y: x > edge[y])
    for y in range(1, 47):
        c.dot(edge[y] + 1, y, 'K')
    for y in (18, 30):                                                         # two boards have come down on this side
        k.line(c, edge[y] - 3, y, 45, y + 11, 1.6, 'K'), k.line(c, edge[y] - 3, y, 44.4, y + 10.6, .7, 'b')
    s.thing_on('half an aisle', l, ['floor'] * 3, [''], solid=[[0] * 3, [1] * 3, [1] * 3], over=1)


def make(general):
    s = g.Great('Deadmart', COLOURS)
    s.mass('shop', 'KdacdeekK')
    s.wall('shop', m.shop_wall(), name='a wall that was white once, 3 rows')
    s.floor('shop', floor, {'a': 'c', 'b': 'c', 'c': 'd'}, name='dusty tiles')
    s.look('')
    boards = [('can', ('rR', 'vV', 'uU')), ('packet', ('fF', 'uU')), ('bottle', ('vV', 'rR'))]
    half(s, m.aisle(s, 'dead aisle', boards, False, 4))
    m.till(s, 'dead till', dead=True), m.trolley(s, 'trolley', True), m.signs(s, True), wreck(s), pictures(s)
    g.fittings(s, 'shop', 'abd', 'uuU', 'abcdK', 'k', looks=[''], far='KKke', which=('door', 'door, shut'))
    return s, 'The wrecked Thrifty Megamart and its back room. M the wall from above, W its face (3 rows), . dusty tiles. The way out is `mat`; `trolley` as a tile stands still: the one that moves is an object.'
