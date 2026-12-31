"""AlolaShadyhouse: the hall and the upstairs corridor of the Shady House, and the wrecked house of Po Town.
The drawings of its rooms are here as well: shadyrooms and shadycenter take theirs from this module.
"""
import math

import greatkit as g
import greatthings as t
import gymkit as k
from pieces import same
from estate import CROSS, CROWN, SKULL, spray

COLOURS = {
    'house': 'K 1c1626 a b8a8c8 b 9484ac c 74648c d 54486c e 3a304e f b08c78 g 94705f h 74544c i 4c3638 r a44464 R 6c2844 y dcb468 w ece4f4 p b468f0',
    'props': 'K 1a1424 a f4f0f8 b c4bccc c 9088a4 d 605878 e 3a3450 y fce070 g d8a040 G 8c6030 B 5c3c2c r d84860 u 78b8f4 U 4068ac v 70b870 p c078f4',
}


def torn_wall():
    """striped wallpaper that was violet once, over dark panels"""
    def paper(x, y):
        return 'c' if x % 8 == 7 else 'b' if x % 8 > 2 else 'a' if x % 8 == 1 and y % 8 < 4 else 'b'

    def top(x, y):
        return 'KhgiK'[y] if y < 5 else 'c' if y == 5 else paper(x, y)

    def low(x, y):
        return 'K' if y in (3, 15) else 'g' if y == 4 else 'h' if y in (5, 14) else 'i' if x % 16 in (0, 8) else 'e' if x % 8 in (2, 6) else 'd'
    return top, paper, low


def old_boards(x, y):
    """wide boards, quiet enough for what lies on them"""
    return 'i' if y % 8 == 7 or x == 13 and y < 8 else 'g' if y % 8 == 0 and x % 7 < 4 else 'h'


def worn(x, y, d, side, near):
    """what is left of a carpet: its rim is ragged"""
    rag = (x * 5 + y * 3) % 7 < 3
    return 'i' if d == 0 or d == 1 and rag else 'R' if d <= 2 else 'y' if d == 4 and not rag else 'R' if (x * 3 + y * 7) % 41 == 0 else 'r'


def bare(x, y, d, side, near):
    """where the carpet has been torn off: pale boards, a line of old glue, a few threads"""
    if d < 2:
        return 'i' if d == 0 else 'R' if (x + y * 3) % 7 < 2 else 'h'
    return 'h' if y % 8 == 7 or x == 13 and y < 8 else 'f' if y % 8 == 0 and x % 7 < 4 else 'g'


def lit(x, y, d, side, near):
    """boards under a violet lamp"""
    base = {'h': 'b', 'g': 'a', 'i': 'c'}[old_boards(x, y)]
    at = g.corner(x, y, near)
    if at:                                                                     # light has no corners
        d = min(d, 16 - math.hypot(16 - at[0], 16 - at[1]))
    if d < 0 or d < 3 and (x + y) % 2 or d < 1.5 and x % 2:
        return old_boards(x, y)
    return 'p' if d > 3 and base == 'b' and (x % 4, y % 4) in ((1, 1), (3, 2)) else base


def chandelier(s):
    l = s.layer(6, 5, 'props')
    c = l.canvas
    for x0, y0, x1, y1 in ((47, 40, 58, 8), (58, 8, 50, 2)):                   # the chain it hung on
        k.line(c, x0, y0, x1, y1, 1.6, 'K'), k.line(c, x0, y0, x1, y1, .7, 'g')
    for x, y in ((47, 36), (52, 24), (57, 12)):
        g.oval(c, x, y, 3, 3.4, 'K'), g.oval(c, x, y, 2, 2.4, 'y')

    def ring(rx, ry, cx, cy, wide):
        for a in range(0, 360, 2):
            u = math.radians(a)
            x, y = cx + math.cos(u) * rx, cy + math.sin(u) * ry + math.cos(u) * 5       # it lies on its side
            yield x, y, a
    for grow, col in ((2.6, 'K'), (1.6, 'g')):
        for x, y, a in ring(42, 17, 47, 56, 0):
            g.oval(c, x, y, grow, grow, col)
    for x, y, a in ring(42, 17, 47, 55, 0):
        c.dot(int(x), int(y), 'y')
    for i, a in enumerate((8, 48, 90, 132, 172, 215, 270, 325)):               # arms, and candles that point everywhere
        u = math.radians(a)
        x, y = 47 + math.cos(u) * 42, 56 + math.sin(u) * 17 + math.cos(u) * 5
        k.line(c, 47, 50, x, y, 1.8, 'K'), k.line(c, 47, 50, x, y, .9, 'g')
        q = (-.5, .7, -.3, .4, -.8, .2, .1, -.2)[i]
        k.line(c, x, y - 2, x + q * 9, y - 11, 2.8, 'K'), k.line(c, x, y - 2, x + q * 9, y - 10.4, 1.7, 'a'), g.oval(c, x, y, 4.4, 2.8, 'K'), g.oval(c, x, y, 3.4, 1.8, 'y')
    k.ball(c, 47, 48, 9, 'ayyg', 'K'), g.oval(c, 47, 39, 4, 3, 'K'), g.oval(c, 47, 39, 3, 2, 'y')
    for i, (x, y) in enumerate(((26, 62), (38, 71), (57, 70), (70, 60), (30, 48), (64, 46))):   # glass drops
        k.polygon(c, [(x, y - 4), (x + 3, y), (x, y + 5), (x - 3, y)], 'K'), k.polygon(c, [(x, y - 2.6), (x + 1.8, y), (x, y + 3), (x - 1.8, y)], 'u'), c.dot(x, y - 1, 'a')
    for i, (x, y) in enumerate(((3, 46), (9, 70), (22, 77), (48, 77), (74, 76), (90, 72), (92, 40), (14, 34), (80, 30))):
        c.rect(x, y, x + 1, y + 1, 'u').dot(x, y, 'a')
    s.thing_on('chandelier on the floor', l, ['floor'] * 5, ['', 'carpet'], solid=[[0, 0, 0, 0, 0, 0], [0, 0, 1, 1, 0, 0], [1] * 6, [1] * 6, [1] * 6], over=1)


def broken_stair(s):
    """five wide, seven high: what is left goes up from the floor, the rest hangs from the wall"""
    l = s.layer(5, 7, 'house')
    c = l.canvas
    c.box(6, 0, 73, 44, 'K', 'e').rect(8, 0, 71, 6, 'i')                       # the gap in the wall
    for i in range(5):                                                         # the upper flight, broken off
        y = 4 + i * 6
        c.rect(12, y, 67, y + 3, 'gghhh'[i]).h_line(12, 67, y, 'fggh'[min(3, i)]).h_line(12, 67, y + 4, 'i').h_line(12, 67, y + 5, 'K')
    g.clear(c, lambda x, y: False)
    for x in range(9, 71):                                                     # its ragged lower edge
        cut = 26 + (x * 7 // 5 * 13) % 9 + (4 if x % 11 < 5 else 0)
        c.v_line(x, cut, 43, 'e').dot(x, cut, 'K')
    for i in range(9):                                                         # the lower flight
        y = 60 + i * 5
        c.rect(7, y, 72, y + 2, 'g' if i > 2 else 'h').h_line(7, 72, y, 'f' if i > 1 else 'g').h_line(7, 72, y + 3, 'i').h_line(7, 72, y + 4, 'K')
        c.rect(26, y, 53, y + 2, 'r').h_line(26, 53, y + 3, 'R')
    for x in range(7, 73):
        cut = 58 + (x * 11 // 3 * 7) % 10
        for y in range(56, cut):
            c.px[y, x] = 0
        c.dot(x, cut, 'K')
    for x0 in (0, 72):                                                         # posts and rails
        c.box(x0, 62, x0 + 7, 106, 'K', 'h').v_line(x0 + 1, 63, 105, 'f').v_line(x0 + 6, 63, 105, 'i')
        g.box(c, x0, 96, x0 + 7, 111, 'fgh'), g.oval(c, x0 + 3.5, 93, 4, 4, 'K'), g.oval(c, x0 + 3.5, 93, 3, 3, 'y')
    c.box(0, 105, 79, 111, 'K', 'h').h_line(1, 78, 106, 'g')
    for x, y, a in ((18, 50, .3), (44, 47, -.5), (62, 53, .9), (32, 54, 2.8)):  # boards that lie between
        k.line(c, x - math.cos(a) * 9, y - math.sin(a) * 5, x + math.cos(a) * 9, y + math.sin(a) * 5, 2, 'K'), k.line(c, x - math.cos(a) * 8, y - math.sin(a) * 4.4, x + math.cos(a) * 8, y + math.sin(a) * 4.4, 1, 'g')
    s.thing_on('stair broken in two', l, ['top', 'mid', 'low'] + ['floor'] * 4, [''], solid=[[1] * 5] * 7, note='5 x 7, its three upper rows in the wall; nobody goes up')


def wall_things(s):
    l = s.layer(3, 3, 'props')                                                 # a high window with rain behind it
    c = l.canvas
    c.box(3, 2, 44, 44, 'K', 'B').h_line(4, 43, 3, 'G').box(6, 5, 41, 40, 'K', 'e').rect(7, 28, 40, 39, 'd')
    for i in range(11):
        x, y = 8 + (i * 13) % 31, 7 + (i * 9) % 25
        k.line(c, x, y, x - 2, y + 5, .5, 'u' if i % 3 == 0 else 'U')
    c.rect(23, 5, 24, 40, 'K').rect(6, 22, 41, 23, 'K')
    for a, b in (((33, 14), (27, 7)), ((33, 14), (40, 9)), ((33, 14), (36, 21)), ((33, 14), (27, 19))):
        k.line(c, *a, *b, .5, 'a')
    c.rect(1, 41, 46, 45, 'K').rect(2, 42, 45, 43, 'G')
    s.thing_on('window with rain', l, ['top', 'mid', 'low'], [''], note='3 x 3, on the wall')
    for name, rows, colour, shade, dx in (('skull on the wall', SKULL, 'p', 'c', 4), ('crown on the wall', CROWN, 'y', 'g', 5)):
        l = s.layer(3, 2, 'props')
        for j, row in enumerate(rows):                                         # twice as large as in the town
            for i, ch in enumerate(row):
                if ch != ' ':
                    l.canvas.rect(dx * 2 + i * 3, 1 + j * 3, dx * 2 + i * 3 + 2, 3 + j * 3, colour)
        c = l.canvas
        bare = lambda x, y: not c.get(x, y)
        for x, y in [(x, y) for y in range(c.h) for x in range(c.w) if c.get(x, y) == colour and (bare(x, y + 1) or bare(x + 1, y) or (x * 3 + y * 5) % 17 == 0)]:
            c.dot(x, y, shade)                                                 # thinner at its lower and right edges
        for n, (x, long) in enumerate(((3, 4), (8, 7), (14, 3), (21, 6), (26, 2))):   # and it has run
            x += dx * 2
            feet = [y for y in range(c.h - 1) if c.get(x, y) and bare(x, y + 1)]
            if feet:
                y = min(max(feet) + long, 30)
                c.v_line(x, max(feet), y, colour).dot(x + 1, y, shade).dot(x, y, colour).dot(x + 1, y - 1, shade)
        s.thing_on(name, l, ['mid', 'low'], [''], note='3 x 2, on the wall')
    l = s.layer(2, 2, 'house')                                                 # where the paper has come off
    c = l.canvas
    g.poly(c, [(4, 2), (20, 0), (28, 6), (25, 16), (15, 18), (11, 27), (5, 20)], 'g'), k.polygon(c, [(11, 27), (15, 18), (20, 24), (14, 31)], 'K'), k.polygon(c, [(12, 26), (15, 20), (18, 24), (14, 29)], 'w')
    for y in (6, 12):
        c.h_line(7, 23, y, 'h')
    c.v_line(12, 6, 12, 'h').v_line(18, 1, 6, 'h')
    s.thing_on('torn paper', l, ['top', 'mid'], [''], note='2 x 2, on the wall')
    l = s.layer(3, 3, 'props')                                                 # a door nailed shut
    c = l.canvas
    g.door(c, 'GBe', 'GBe')
    for x0, y0, x1, y1 in ((2, 18, 45, 25), (2, 36, 45, 30)):
        k.line(c, x0, y0, x1, y1, 3.8, 'K'), k.line(c, x0 + 1, y0, x1 - 1, y1, 2.8, 'g'), k.line(c, x0 + 1, y0 - 2, x1 - 1, y1 - 2, .5, 'y')
        c.dot(x0 + 4, y0, 'K').dot(x1 - 4, y1, 'K')
    s.thing_on('door nailed shut', l, ['top', 'mid', 'low'], [''], solid=[[1] * 3] * 3)
    l = s.layer(4, 3, 'props')                                                 # the hole in the wall of the wrecked house
    c = l.canvas
    pts = [(6, 10), (16, 3), (24, 8), (34, 1), (46, 6), (56, 4), (60, 18), (56, 27), (61, 47), (4, 47), (8, 34), (2, 24)]
    k.polygon(c, pts, 'K'), k.polygon(c, [(32 + (x - 32) * .9, 47 if y == 47 else 26 + (y - 26) * .88) for x, y in pts], 'e')
    c.fill(lambda x, y: c.get(x, y) == 'e' and y > 28, 'U'), c.fill(lambda x, y: c.get(x, y) == 'U' and y > 37, 'c')
    for i in range(8):
        x, y = 12 + (i * 17) % 42, 10 + (i * 11) % 24
        k.line(c, x, y, x - 2, y + 5, .5, 'u')
    for x, y in ((2, 43), (10, 45), (50, 45), (57, 42)):
        g.box(c, x, y - 4, x + 7, y + 2, 'cdd')
    s.thing_on('hole in the wall', l, ['top', 'mid', 'low'], [''], solid=[[1] * 4] * 2 + [[1, 0, 1, 1]], door=(1, 2), behaviour={(1, 2): g.UP}, note='4 x 3, a way out to the N')
    l = s.layer(2, 2, 'props')
    c = l.canvas
    for a in (0, .4, .8, 1.2, 1.57):
        k.line(c, 0, 0, math.cos(a) * 28, math.sin(a) * 28, .4, 'b')
    for r in (9, 17, 25):
        for a, b in ((0, .4), (.4, .8), (.8, 1.2), (1.2, 1.57)):
            k.line(c, math.cos(a) * r, math.sin(a) * r, math.cos(b) * r, math.sin(b) * r, .4, 'b')
    s.thing_on('web in the left corner', l, ['top', 'mid'], [''], note='2 x 2, on the wall, right beside M')


def floor_things(s):
    l = s.layer(4, 2, 'house')                                                 # the carpet, rolled up
    c = l.canvas
    k.tube(c, 0, 63, 6, 28, 'r', 'K')
    c.fill(lambda x, y: c.get(x, y) == 'r', lambda x, y: 'w' if y == 9 and x % 9 < 5 else 'r' if y < 19 else 'R'), c.h_line(1, 62, 22, 'y')
    g.oval(c, 57, 17, 7, 11.5, 'K'), g.oval(c, 57, 17, 6, 10.5, 'y'), g.oval(c, 57, 17, 4.6, 8.6, 'R'), g.oval(c, 57, 17, 3, 6, 'r'), g.oval(c, 57, 17, 1.4, 3, 'K')
    s.thing_on('rolled up carpet', l, ['floor'] * 2, [''], solid=[[1] * 4] * 2)
    l = s.layer(3, 2, 'props')                                                 # a sofa that has burst
    c = l.canvas
    t.armchair(c, 0, 1, 47, 30, 'cde'), c.v_line(24, 16, 24, 'K')
    for x, y in ((12, 8), (33, 18)):
        g.oval(c, x, y, 4, 3, 'K'), g.oval(c, x, y, 3, 2, 'a'), c.dot(x + 1, y - 3, 'a').dot(x + 4, y - 1, 'a')
    s.thing_on('burst sofa', l, ['floor'] * 2, [''], solid=[[1] * 3] * 2)
    l = s.layer(3, 2, 'props')                                                 # a table on its side
    c = l.canvas
    for x0, y0, x1, y1 in ((12, 12, 2, 4), (34, 10, 44, 2), (36, 20, 46, 16), (10, 20, 1, 16)):
        k.line(c, x0, y0, x1, y1, 2, 'K'), k.line(c, x0, y0, x1, y1, 1, 'G')
    g.box(c, 7, 8, 39, 29, 'gGB'), c.h_line(9, 37, 15, 'B').h_line(9, 37, 22, 'B')
    s.thing_on('table on its side', l, ['floor'] * 2, [''], solid=[[1] * 3] * 2)
    l = s.layer(2, 2, 'props')                                                 # rubbish bags
    c = l.canvas
    for x, y, r in ((9, 19, 9), (22, 21, 8.6), (15, 10, 7.6)):
        k.ball(c, x, y, r, 'dde', 'K'), c.rect(x - 1, int(y - r - 2), x + 1, int(y - r + 1), 'K').dot(x, int(y - r), 'y'), k.line(c, x - 4, y - 3, x - 2, y - 5, .6, 'c')
    s.thing_on('rubbish bags', l, ['floor'] * 2, [''], solid=[[1, 1], [1, 1]])
    l = s.layer(2, 1, 'props')                                                 # what lies about
    c = l.canvas
    c.box(3, 6, 8, 12, 'K', 'u').v_line(4, 7, 11, 'a').dot(6, 9, 'r'), g.poly(c, [(13, 4), (21, 2), (23, 9), (15, 11)], 'a'), c.h_line(16, 20, 6, 'c'), k.line(c, 24, 13, 30, 10, 1.4, 'K'), k.line(c, 24, 13, 30, 10, .6, 'g')
    s.thing_on('rubbish', l, ['floor'], [''], solid=[[0, 0]])
    l = s.layer(3, 1, 'house')                                                 # a hole in the boards
    c = l.canvas
    g.poly(c, [(3, 5), (15, 2), (30, 4), (44, 2), (42, 12), (24, 14), (8, 12)], 'e'), c.h_line(6, 38, 5, 'K')
    for x in (10, 22, 34):
        k.line(c, x, 3, x + 3, 8, 1, 'h')
    s.thing_on('hole in the boards', l, ['floor'], [''], solid=[[1] * 3])


def rooms(s):
    l = s.layer(2, 2, 'props')                                                 # a dart board with a note on it
    c = l.canvas
    for r, col in ((15, 'K'), (14, 'B'), (12, 'a'), (9, 'K'), (8.4, 'r'), (5.6, 'a'), (3, 'r')):
        g.oval(c, 15.5, 15.5, r, r, col)
    g.poly(c, [(10, 9), (27, 12), (24, 29), (8, 25)], 'a'), k.line(c, 13, 14, 23, 16, .5, 'c'), k.line(c, 12, 18, 22, 20, .5, 'c'), k.line(c, 11, 22, 18, 23.4, .5, 'c')
    for x, y, col in ((17, 12, 'u'), (4, 8, 'y')):
        k.line(c, x, y, x + 5, y - 6, 1.6, 'K'), k.line(c, x, y, x + 5, y - 6, .7, col)
    s.thing_on('dart board with a note', l, ['mid', 'low'], [''], note='2 x 2, on the wall')

    def cans(c, x, y, col='G'):
        c.box(x, y - 8, x + 7, y, 'K', 'B').rect(x + 1, y - 5, x + 6, y - 2, 'g').rect(x + 3, y - 4, x + 4, y - 3, 'a').h_line(x + 1, x + 6, y - 8, 'c').v_line(x + 6, y - 7, y - 1, 'K' if col == 'K' else 'B')
    l = s.layer(5, 4, 'props')                                                 # a counter under a hill of empty cocoa cans
    c = l.canvas
    g.block(c, 0, 26, 79, 62, 'bc', 'cde', 20)
    for x in (20, 40, 60):
        c.v_line(x, 43, 61, 'K').rect(x - 5, 48, x - 3, 49, 'b')
    c.box(58, 29, 76, 39, 'K', 'd').rect(59, 30, 75, 31, 'e').v_line(67, 20, 30, 'K').h_line(64, 67, 20, 'K')
    for j, n in enumerate((6, 5, 4, 2)):
        for i in range(n):
            cans(c, 3 + j * 4 + i * 8, 39 - j * 8)
    s.thing_on('counter full of cocoa cans', l, ['mid', 'low', 'floor^', 'floor'], [''], solid=[[1] * 5] * 4, note='5 x 4, its two upper rows on the wall')
    l = s.layer(3, 3, 'props')                                                 # and more of them on the floor
    c = l.canvas
    for j, n in enumerate((5, 4, 3, 2, 1)):
        for i in range(n):
            cans(c, 2 + j * 4 + i * 9, 45 - j * 8)
    c.box(38, 24, 46, 31, 'K', 'B').rect(40, 25, 43, 30, 'g').v_line(46, 25, 30, 'c')
    s.thing_on('hill of cocoa cans', l, ['floor'] * 3, [''], solid=[[0] * 3, [1] * 3, [1] * 3], over=1)
    l = s.layer(3, 1, 'props')
    c = l.canvas
    for x, y in ((3, 4), (18, 7), (34, 3)):                                    # three that have rolled away
        c.box(x, y, x + 9, y + 7, 'K', 'B').rect(x + 3, y + 1, x + 6, y + 6, 'g').v_line(x + 9, y + 1, y + 6, 'c')
    s.thing_on('empty cans', l, ['floor'], [''], solid=[[0] * 3])
    l = s.layer(2, 3, 'props')                                                 # a stove
    c = l.canvas
    g.block(c, 0, 8, 31, 46, 'ab', 'bcd', 22), c.box(5, 30, 26, 42, 'K', 'e').h_line(6, 25, 27, 'e')
    for x, y in ((8, 15), (23, 15)):
        g.oval(c, x, y, 5, 3.4, 'K'), g.oval(c, x, y, 3, 1.8, 'd')
    c.box(16, 4, 28, 13, 'K', 'U').h_line(17, 27, 5, 'u').rect(29, 7, 31, 8, 'K')
    s.thing_on('stove', l, ['low', 'floor^', 'floor'], [''], note='2 x 3, against the wall')
    for name, pillow in (('bed without a pillow', False), ('bed with the only pillow', True)):
        l = s.layer(2, 3, 'props')
        c = l.canvas
        t.bed(c, 1, 0, 30, 47, 'gGB', 'abc', 'uUe')
        if not pillow:
            c.rect(3, 9, 28, 17, 'b').h_line(3, 28, 13, 'c').v_line(3, 9, 17, 'c').rect(10, 11, 13, 12, 'c')
        else:
            c.box(4, 8, 27, 18, 'K', 'p').h_line(5, 26, 9, 'a').h_line(5, 26, 17, 'U')
        s.thing_on(name, l, ['low', 'floor^', 'floor'], [''], note='2 x 3, its head on the wall')
    l = s.layer(3, 3, 'props')                                                 # three POKéMON on a poster; the middle one's nose is red from a kiss
    c = l.canvas
    c.box(2, 1, 45, 44, 'K', 'a').box(4, 3, 43, 42, 'c', 'u').rect(5, 32, 42, 41, 'v')
    for x, col, dark in ((9, 'y', 'g'), (38, 'p', 'U')):                      # two at the sides
        for q in (-1, 1):
            k.polygon(c, [(x + q, 19), (x + q * 5, 9), (x + q * 6, 21)], 'K'), k.polygon(c, [(x + q * 2, 19), (x + q * 4.4, 12), (x + q * 5, 20)], col)
        k.ball(c, x, 23, 5.6, 'a' + col + col + dark, 'K'), c.rect(x - 3, 22, x - 2, 23, 'K').rect(x + 2, 22, x + 3, 23, 'K').h_line(x - 1, x + 1, 26, 'K')
    for q in (-1, 1):                                                          # and the one that was kissed
        g.oval(c, 23.5 + q * 10, 19, 5.4, 5.4, 'K'), g.oval(c, 23.5 + q * 10, 19, 4.4, 4.4, 'G'), g.oval(c, 23.5 + q * 10, 19, 2.6, 2.6, 'g')
    g.oval(c, 23.5, 29, 13.6, 12.4, 'K'), g.oval(c, 23.5, 29, 12.6, 11.4, 'G'), g.oval(c, 22.6, 27.6, 11, 9.6, 'g')
    for q in (-1, 1):
        c.rect(23 + q * 7, 23, 24 + q * 7, 26, 'K').dot(23 + q * 7, 23, 'a')
    g.oval(c, 23.5, 32, 7, 5.4, 'a')
    c.rect(18, 29, 22, 30, 'r').rect(25, 29, 29, 30, 'r').rect(17, 31, 30, 31, 'r').rect(18, 32, 29, 32, 'K').rect(18, 33, 29, 34, 'r').rect(20, 35, 27, 35, 'r')
    s.thing_on('poster with a kissed nose', l, ['top', 'mid', 'low'], [''], note='3 x 3, on the wall')
    l = s.layer(4, 3, 'props')                                                 # a chest under a heap of black shirts
    c = l.canvas
    g.box(c, 7, 25, 56, 46, 'gGB'), c.rect(8, 33, 55, 34, 'K').box(28, 31, 35, 38, 'K', 'y').rect(31, 34, 32, 36, 'K')
    for x in (14, 47):
        c.rect(x, 26, x + 2, 45, 'c').v_line(x + 3, 26, 45, 'K')
    for x, y, a, w in ((14, 26, -.2, 14), (47, 25, .2, 14), (30, 26, 0, 16), (22, 16, .2, 13), (42, 15, -.2, 13), (31, 8, .1, 12)):   # shirts
        g.oval(c, x, y, w, 7.4, 'K'), g.oval(c, x, y, w - 1, 6.4, 'e'), k.line(c, x - w * .6, y - 2 - a * 4, x + w * .5, y - 3 + a * 4, .9, 'd')
    for x, y in ((22, 17), (44, 26), (31, 9)):
        c.rect(x - 2, y - 2, x + 3, y + 1, 'a').dot(x - 1, y - 1, 'K').dot(x + 2, y - 1, 'K').h_line(x - 1, x + 2, y + 2, 'a')
    k.line(c, 6, 27, 1, 39, 3.2, 'K'), k.line(c, 6, 27, 1.6, 38, 2.2, 'e'), k.line(c, 57, 26, 62, 36, 3.2, 'K'), k.line(c, 57, 26, 61.4, 35, 2.2, 'e')
    s.thing_on('chest under black shirts', l, ['floor'] * 3, [''], solid=[[0] * 4, [1] * 4, [1] * 4], over=1)
    l = s.layer(7, 4, 'props')                                                 # televisions, all with the same rain
    c = l.canvas
    for n, (x0, y0, x1, y1) in enumerate(((0, 28, 34, 58), (35, 32, 71, 58), (72, 26, 111, 58), (3, 5, 30, 27), (31, 0, 66, 31), (67, 3, 88, 25), (89, 6, 110, 25))):
        g.box(c, x0, y0, x1, y1, ('bcd', 'gGB', 'cde')[n % 3])
        a, b, p, q = x0 + 3, y0 + 3, x1 - (8 if x1 - x0 > 25 else 3), y1 - 3
        c.box(a, b, p, q, 'K', 'U').rect(a + 1, (b + q) // 2 + 2, p - 1, q - 1, 'd')
        c.fill(lambda x, y: a < x < p and b < y < q and (x * 2 + y + n) % 9 == 0 and (y + x // 3 * 5) % 7 < 4, 'a')
        c.h_line(a + 1, p - 1, q - 1, 'u')
        if p < x1 - 3:
            c.rect(p + 2, b + 1, p + 4, b + 3, 'K').dot(p + 2, b + 1, 'a').rect(p + 2, b + 6, p + 4, b + 8, 'K').rect(p + 2, q - 4, p + 4, q - 1, 'e')
    for x in (18, 56, 92):
        k.line(c, x, 57, x + 6, 62, 1, 'K')
    c.h_line(1, 110, 59, 'K').h_line(1, 110, 60, 'e')
    s.thing_on('wall of televisions with rain', l, ['top', 'mid', 'low', 'floor^'], [''], note='7 x 4, against the wall')
    l = s.layer(2, 2, 'props')
    c = l.canvas
    t.armchair(c, 1, 2, 30, 30, 'cde')
    s.thing_on('worn armchair', l, ['floor'] * 2, [''], solid=[[1, 1], [1, 1]])


def throne(s):
    l = s.layer(5, 5, 'props')
    c = l.canvas
    for i, (y, r) in enumerate(((78, 39), (70, 35))):                          # a heap to climb: tyres and boxes
        c.box(39 - r, y - 9, 40 + r, y, 'K', 'e' if i else 'd').h_line(40 - r, 39 + r, y - 8, 'c')
    k.line(c, 14, 62, 4, 10, 3, 'K'), k.line(c, 14, 62, 4, 10, 1.8, 'c'), k.line(c, 65, 62, 75, 10, 3, 'K'), k.line(c, 65, 62, 75, 10, 1.8, 'c')   # pipes
    for x in (4, 75):
        k.ball(c, x, 8, 5, 'aypp', 'K')
    c.box(20, 6, 59, 54, 'K', 'B').rect(21, 7, 58, 9, 'G')                    # a door for a back
    for x in (28, 38, 48):
        c.v_line(x, 8, 40, 'K')
    for pts, col in (([(17, 14), (26, 2), (34, 12)], 'g'), ([(31, 10), (39.5, -6), (48, 10)], 'y'), ([(45, 12), (54, 2), (62, 14)], 'g')):   # number plates cut to a crown
        g.poly(c, [(x, max(0, y)) for x, y in pts], col)
    g.oval(c, 39.5, 25, 10, 10, 'K'), g.oval(c, 39.5, 25, 9, 9, 'c'), g.oval(c, 39.5, 25, 6, 6, 'K'), g.oval(c, 39.5, 25, 5, 5, 'b')   # a wheel cap
    g.box(c, 14, 40, 65, 68, 'pUe'), c.rect(15, 41, 64, 47, 'p').h_line(15, 64, 48, 'K').h_line(17, 62, 42, 'a')              # its seat
    for x in (9, 58):                                                          # arms: two radios
        g.box(c, x, 34, x + 12, 62, 'gGB'), c.rect(x + 2, 37, x + 10, 42, 'K').rect(x + 3, 38, x + 6, 40, 'v'), g.oval(c, x + 6, 52, 4.4, 4.4, 'K'), g.oval(c, x + 6, 52, 3, 3, 'c')
    for x, y in ((6, 74), (70, 73)):                                           # tyres
        g.oval(c, x, y, 6, 5.4, 'K'), g.oval(c, x, y, 2.6, 2.2, 'c')
    c.box(26, 69, 53, 79, 'K', 'd').h_line(27, 52, 70, 'b')
    s.thing_on('throne of junk', l, ['floor'] * 5, ['', 'violet light'], solid=[[0] * 5, [1] * 5, [1] * 5, [1] * 5, [1] * 5], over=1)
    l = s.layer(3, 3, 'props')                                                 # the lamp that makes the light
    c = l.canvas
    c.v_line(23, 0, 8, 'K').v_line(24, 0, 8, 'c'), g.poly(c, [(15, 8), (32, 8), (42, 24), (5, 24)], 'e'), k.line(c, 16, 10, 8, 22, .8, 'c')
    g.oval(c, 23.5, 25, 18, 4.6, 'K'), g.oval(c, 23.5, 25, 16.6, 3.4, 'p'), g.oval(c, 21, 24.6, 8, 1.8, 'a')
    s.thing_on('violet lamp', l, ['top', 'mid', 'low'], [''], note='3 x 3, on the wall over the throne')


def center(s):
    l = s.layer(6, 4, 'props')                                                 # the nurse's desk, no nurse
    c = l.canvas
    g.block(c, 0, 24, 95, 62, 'bc', 'dde', 22), c.h_line(2, 93, 46, 'r').h_line(2, 93, 47, 'r')
    g.oval(c, 47.5, 51, 9, 9, 'K'), g.oval(c, 47.5, 51, 8, 8, 'b'), c.fill(lambda x, y: (x - 47.5) ** 2 + (y - 51) ** 2 < 62 and y < 50, 'r').h_line(40, 55, 50, 'K').h_line(40, 55, 51, 'K')
    g.oval(c, 47.5, 51, 3, 3, 'K'), g.oval(c, 47.5, 51, 1.8, 1.8, 'a')
    c.box(5, 20, 20, 34, 'K', 'e').rect(7, 22, 18, 30, 'K').box(74, 27, 88, 36, 'K', 'd')
    c.box(62, 25, 66, 35, 'K', 'U').box(68, 28, 72, 36, 'K', 'r').rect(30, 30, 40, 33, 'a').h_line(31, 38, 31, 'd')
    k.line(c, 24, 50, 32, 60, .7, 'K'), k.line(c, 32, 60, 30, 48, .7, 'K')
    s.thing_on('desk without a nurse', l, ['floor'] * 4, [''], solid=[[0] * 6, [1] * 6, [1] * 6, [1] * 6], over=1, note='6 x 4; two stand behind it, on the row above')
    l = s.layer(3, 3, 'props')                                                 # the machine that heals, dark
    c = l.canvas
    g.box(c, 2, 6, 45, 44, 'cde'), c.box(6, 10, 41, 24, 'K', 'e'), k.line(c, 20, 23, 28, 11, .6, 'c'), k.line(c, 28, 11, 33, 20, .6, 'c')
    for i in range(6):
        g.oval(c, 11 + i % 3 * 12, 31 + i // 3 * 8, 4, 3, 'K'), g.oval(c, 11 + i % 3 * 12, 31 + i // 3 * 8, 2.6, 1.8, 'd')
    s.thing_on('dark healing machine', l, ['mid', 'low', 'floor^'], [''], note='3 x 3, against the wall')
    l = s.layer(2, 3, 'props')
    c = l.canvas
    g.box(c, 2, 2, 29, 46, 'cde'), c.box(5, 6, 26, 22, 'K', 'U').rect(6, 7, 25, 12, 'u').h_line(7, 18, 9, 'a').h_line(7, 14, 15, 'a').rect(6, 27, 25, 30, 'K').rect(7, 28, 12, 29, 'r')
    s.thing_on('PC that still runs', l, ['low', 'floor^', 'floor'], [''], note='2 x 3, against the wall; the only light')
    l = s.layer(4, 2, 'props')
    c = l.canvas
    for q, x in enumerate((0, 33)):
        c.box(x, 6, x + 30, 14, 'K', 'e' if q else 'd').h_line(x + 1, x + 29, 7, 'c').box(x, 15, x + 30, 24, 'K', 'd').h_line(x + 1, x + 29, 16, 'c').rect(x + 2, 25, x + 4, 29, 'K').rect(x + 26, 25, x + 28, 29, 'K')
    s.thing_on('waiting bench', l, ['floor'] * 2, [''], solid=[[0] * 4] * 2, note='sat on')


HOUSE = ('chandelier on the floor', 'stair broken in two', 'window with rain', 'skull on the wall', 'torn paper', 'door nailed shut', 'hole in the wall', 'web in the left corner',
         'rolled up carpet', 'burst sofa', 'table on its side', 'rubbish bags', 'rubbish', 'door', 'stairs up', 'stairs down')
ROOMS = ('dart board with a note', 'counter full of cocoa cans', 'empty cans', 'stove', 'bed without a pillow', 'bed with the only pillow', 'poster with a kissed nose',
         'chest under black shirts', 'wall of televisions with rain', 'worn armchair', 'throne of junk', 'violet lamp', 'crown on the wall', 'rubbish', 'door')


def hall(name, only, areas='rol'):
    s = g.Great(name, COLOURS)
    s.only = only
    s.mass('house', 'KihghiieK')
    s.wall('house', torn_wall(), name='torn violet wallpaper over dark panels, 3 rows')
    s.floor('house', old_boards, {'h': 'i', 'g': 'h', 'i': 'K'}, name='dark boards', joins=areas)
    s.look('')
    if 'r' in areas:
        s.area('r', 'what is left of a red carpet, 2 wide or more', 'house', worn, key='carpet')
        s.look('carpet', 'W', 'carpet')
    if 'o' in areas:
        s.area('o', 'pale boards where the carpet was torn off, 2 wide or more', 'house', bare, key='bare')
    if 'l' in areas:
        s.area('l', 'boards under violet light, 3 wide or more', 'house', lit, key='violet')
        s.look('violet light', 'W', 'violet')
    chandelier(s), broken_stair(s), wall_things(s), floor_things(s), rooms(s), throne(s), center(s)
    g.fittings(s, 'house', 'fgh', 'ghi', 'fghiK', 'K', looks=[''], far='KKei')
    return s


def make(general):
    s = hall('Shadyhouse', HOUSE, 'ro')
    same(s, 'hole in the wall, seen from the floor', 'hole in the wall', solid=[[1] * 4] * 3)
    return s, 'The Shady House. M the wall from above, W torn wallpaper (3 rows), . dark boards, r what is left of the carpet, o pale boards where it was torn off. The way out is `mat`.'
