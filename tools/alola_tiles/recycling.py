"""AlolaRecycling: the recycling plant of the Outer Cape. Rubbish falls from a chute on to a belt, a press makes cubes of it; the belt that
carries you is KalosPowerhouse's own drawing.
"""
import math

import greatkit as g
import gymkit as k
import powerhouse as p

COLOURS = {
    'waste': 'K 2c2a34 a f8f8f0 b d0d4cc c a0a89c d 747c78 e 505858 f 3c4048 y f8d048 Y c08c30 r d85848 R 903844 g 78b858 G 40784c l 78b0e0 n 987050',
    'works': ' '.join('%s %s' % x for x in zip([a for a in p.WORKS if a != ' '], p.WORKS_COLOURS)),
}
WALL = ['top', 'mid', 'low']


def raised(c):
    """a belt as high as a table, seen a little from the front"""
    return c.rect(0, 0, 15, 15, 'f').h_line(0, 15, 0, 'K').rect(0, 1, 15, 2, 'b').h_line(0, 15, 3, 'K').v_line(0, 4, 10, 'e').h_line(0, 15, 11, 'K').rect(0, 12, 15, 13, 'b').h_line(0, 15, 14, 'd').h_line(0, 15, 15, 'K').rect(7, 13, 8, 14, 'K')


def bottle(c, x, y):
    c.box(x + 2, y, x + 4, y + 2, 'K', 'r').box(x, y + 2, x + 6, y + 9, 'K', 'l').v_line(x + 2, y + 3, y + 8, 'a').h_line(x + 1, x + 5, y + 6, 'a')


def can(c, x, y, tone='r', dark='R'):
    c.box(x, y, x + 7, y + 8, 'K', tone).h_line(x + 1, x + 6, y + 1, 'b').v_line(x + 6, y + 2, y + 7, dark).h_line(x + 1, x + 6, y + 4, 'a').h_line(x + 1, x + 6, y + 7, 'c')


def bag(c, cx, cy, r, tones='dedf'):
    k.ball(c, cx, cy, r, tones, 'K'), k.polygon(c, [(cx - 3, cy - r - 3), (cx + 3, cy - r - 3), (cx, cy - r + 2)], 'K'), c.dot(int(cx), int(cy - r - 1), 'c')
    c.dot(int(cx - r * .4), int(cy - r * .3), 'c').dot(int(cx - r * .4) - 1, int(cy - r * .3) + 1, 'c')


def heap(c, x0, x1, base, high):
    """a heap of rubbish: bags below, small bright things on it"""
    w, m = (x1 - x0) / 2, (x0 + x1) / 2
    n = max(3, int(w // 6))
    for row, share in ((0, 1), (1, .7), (2, .36)):
        for i in range(n - row):
            u = (i / max(1, n - row - 1) - .5) * 2
            bag(c, m + u * w * share * .82, base - 7 - row * high * .27 + abs(u) * 2, 8.5 - row * .5, 'dedf' if (i + row) % 3 else 'gGGG' if row else 'lllf')
    for i, u in enumerate((-.62, -.2, .28, .66)):
        y = int(base - 12 - high * .42 * (1 - abs(u)))
        (can, bottle)[i % 2](c, int(m + u * w) - 3, y)


def make(general):
    s = g.Great('Recycling', COLOURS)
    s.mass('waste', 'KcfdeeffK')
    s.wall('waste', g.panels('b', 'c', 'd', 'G', 'f', 'K', band='KggK', cap='KabcK'), name='pale wall with a green line, 3 rows')

    def cement(x, y):
        return 'c' if x == 15 or y == 15 else 'a' if x + y == 21 and 7 < x < 14 else 'b'
    s.floor('waste', cement, {'b': 'c', 'a': 'c', 'c': 'd'}, name='cement', joins='1234m')
    s.look('')
    names = {i: a for a, i in p.WORKS.items()}
    for n, way in (('1', 'right'), ('2', 'left'), ('3', 'up'), ('4', 'down')):
        px = p.belt(way).px
        s.area(n, 'belt that carries you ' + way, 'works', lambda x, y, d, side, near, px=px: names[int(px[y, x])] if d > 2 else ('*aK' if side[0] in 'nw' else 'qaK')[d],
               behaviour=p.WALK[way], joins='1234')

    # the raised belt: each tile carries something else
    things = []
    for i in range(7):                                                         # seven, so that a row does not repeat one thing
        a = s.layer(1, 1, 'waste')
        c = raised(a.canvas)
        bottle(c, 4, 1) if i == 0 else can(c, 4, 1) if i == 1 else bag(c, 7.5, 6, 5) if i == 2 else c.box(3, 3, 12, 9, 'K', 'n').h_line(4, 11, 4, 'y').v_line(7, 4, 8, 'Y') if i == 3 else can(c, 4, 1, 'g', 'G') if i == 4 else bag(c, 7.5, 6, 5, 'lllf') if i == 5 else (k.polygon(c, [(2, 9), (4, 4), (8, 1), (12, 4), (14, 9), (11, 9), (8, 5), (5, 9)], 'K'), k.polygon(c, [(3, 8), (5, 4), (8, 2), (11, 4), (13, 8), (8, 4)], 'y'))
        things.append(s.cell([a], 0, 0, None, False, 0))
    s.letters['m'] = {'name': 'raised belt with rubbish on it, from left to right only', 'solid': True, 'fill': things}

    l = s.layer(5, 5, 'waste')                                                 # the chute: where the rubbish falls on to the belt
    c = l.canvas
    c.box(6, 1, 73, 9, 'K', 'Y').h_line(7, 72, 2, 'y')
    for x in range(8, 72):
        c.v_line(x, 4, 7, 'y' if (x // 5) % 2 else 'f')
    k.polygon(c, [(9, 9), (70, 9), (60, 40), (19, 40)], 'K'), k.polygon(c, [(11, 10), (68, 10), (58.6, 39), (20.4, 39)], 'd'), k.polygon(c, [(17, 10), (62, 10), (55, 38), (24, 38)], 'f')
    heap(c, 18, 62, 44, 34)
    g.block(c, 4, 40, 75, 78, 'bc', 'cde', 24), c.rect(5, 58, 74, 61, 'G').rect(5, 57, 74, 57, 'K').rect(5, 62, 74, 62, 'K')
    for x in (12, 24, 52, 64):
        c.box(x, 66, x + 4, 70, 'K', 'y')
    c.box(34, 65, 46, 74, 'K', 'f').h_line(36, 44, 68, 'g').h_line(36, 41, 71, 'g')
    c.rect(72, 58, 79, 79, 'e').v_line(71, 58, 79, 'K').h_line(71, 79, 57, 'K').box(73, 60, 79, 64, 'K', 'y').rect(75, 61, 76, 63, 'f').rect(72, 65, 79, 75, 'f').rect(72, 65, 79, 66, 'b').h_line(72, 79, 64, 'K').h_line(72, 79, 67, 'K')
    c.h_line(72, 79, 75, 'K').rect(72, 76, 79, 77, 'b').h_line(72, 79, 78, 'd').h_line(72, 79, 79, 'K')
    s.thing_on('chute where the rubbish falls', l, WALL + ['floor^', 'floor'], [''], solid=[[1] * 5] * 5, note='5 x 5 from the wall; the raised belt leaves its last row to the right')

    l = s.layer(5, 5, 'waste')                                                 # the press
    c = l.canvas
    g.block(c, 2, 12, 77, 78, 'ab', 'gGe', 52)
    c.box(12, 32, 67, 66, 'K', 'f')
    c.box(20, 33, 59, 41, 'K', 'c').h_line(21, 58, 34, 'a').rect(34, 28, 45, 33, 'd').box(16, 41, 63, 48, 'K', 'b').h_line(17, 62, 42, 'a')
    for i, tone in enumerate('lrygrn'):
        c.box(22 + i % 3 * 12, 51 + i // 3 * 7, 33 + i % 3 * 12, 57 + i // 3 * 7, 'K', tone)
    for x in range(4, 76):
        c.v_line(x, 70, 74, 'y' if (x // 5) % 2 else 'f')
    c.h_line(3, 76, 69, 'K').h_line(3, 76, 75, 'K')
    k.ball(c, 11, 8, 6, 'rrRR', 'K'), c.box(58, 2, 70, 14, 'K', 'd').v_line(60, 3, 13, 'b')
    c.box(0, 40, 9, 64, 'K', 'e').h_line(1, 8, 41, 'c').rect(0, 45, 6, 47, 'f').rect(0, 48, 6, 58, 'f').h_line(0, 6, 48, 'K').rect(0, 49, 6, 50, 'b').h_line(0, 6, 51, 'K')   # the belt runs in here
    c.h_line(0, 6, 59, 'K').rect(0, 60, 6, 61, 'b').h_line(0, 6, 62, 'd').h_line(0, 6, 63, 'K').v_line(7, 45, 63, 'K')
    s.thing_on('press that makes cubes', l, ['mid', 'low', 'floor^', 'floor', 'floor'], [''], solid=[[1] * 5] * 5, note='5 x 5, from the wall\'s second row; the raised belt runs into its fourth row from the left')

    l = s.layer(2, 2, 'waste')
    c = l.canvas
    g.block(c, 2, 5, 29, 29, 'ab', 'bcd', 15)
    for i, (x, y) in enumerate(((4, 16), (12, 16), (20, 16), (4, 22), (12, 22), (20, 22))):
        c.rect(x, y, x + 6, y + 4, 'lrgyln'[i]).h_line(x, x + 6, y + 4, 'e').v_line(x + 6, y, y + 4, 'e')
    c.h_line(3, 28, 8, 'l').h_line(3, 28, 11, 'r')
    s.thing_on('cube of pressed rubbish', l, ['floor'] * 2, [''], solid=[[1, 1]] * 2)
    l = s.layer(4, 3, 'waste')
    heap(l.canvas, 2, 62, 46, 40)
    s.thing_on('heap of rubbish', l, ['floor'] * 3, [''], solid=[[0] * 4, [1] * 4, [1] * 4], over=1)
    for name, tones in (('green', 'gGe'), ('red', 'rRe'), ('yellow', 'yYn')):
        l = s.layer(2, 3, 'waste')
        c = l.canvas
        g.box(c, 3, 14, 28, 44, tones), c.box(1, 6, 30, 15, 'K', tones[0]).h_line(2, 29, 7, 'a').rect(2, 12, 29, 14, tones[1]).box(9, 9, 22, 13, 'K', 'f')
        c.box(10, 23, 21, 34, 'K', 'a').box(4, 44, 8, 47, 'K', 'd').box(23, 44, 27, 47, 'K', 'd')
        bottle(c, 12, 24) if name == 'green' else can(c, 12, 25) if name == 'red' else c.box(12, 26, 19, 31, 'K', 'n')
        s.thing_on('%s bin' % name, l, ['floor'] * 3, [''], solid=[[0, 0], [1, 1], [1, 1]], over=1)
    l = s.layer(4, 2, 'waste')                                                 # one great arrow that runs in a circle
    c = l.canvas
    c.box(2, 1, 61, 30, 'K', 'G').box(4, 3, 59, 28, 'g', 'G')
    for i in range(3):
        a = math.radians(i * 120 - 90)
        pts = [(31.5 + 14 * math.cos(a + math.radians(d)) * 1.3, 16.5 + 11 * math.sin(a + math.radians(d))) for d in range(12, 80, 8)]
        for q, w in zip(pts, pts[1:]):
            k.line(c, *q, *w, 1.7, 'a')
        (x0, y0), (x1, y1) = pts[-2:]
        n = math.hypot(x1 - x0, y1 - y0)
        ux, uy = (x1 - x0) / n, (y1 - y0) / n
        k.polygon(c, [(x1 - uy * 5, y1 + ux * 5), (x1 + uy * 5, y1 - ux * 5), (x1 + ux * 6, y1 + uy * 6)], 'a')
    s.thing_on('sign of the round arrows', l, ['mid', 'low'], [''], solid=[[1] * 4] * 2)
    g.fittings(s, 'waste', 'bcd', 'gGe', 'abcde', 'Kfe', which=('door', 'door, shut'))
    return s, ('The recycling plant. M the wall from above, W its face (3 rows), . cement; m raised belt with rubbish (solid, left to right); '
               '1 2 3 4 belts that carry you right, left, up, down.')
