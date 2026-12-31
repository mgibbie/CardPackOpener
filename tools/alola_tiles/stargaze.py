"""AlolaStargaze: the Hokulani Observatory. Night-blue halls with a sky of stars in the wall, blue lamps in the floor, a rock from space on its stand,
a telescope one could live in and a machine that was made of five others.
"""
import math

import greatkit as g
import greatthings as t
import gymkit as k

COLOURS = {
    'night': 'K 12183a a e8f0fc b b8c4e4 c 8c9ac8 d 6474a8 e 4a5888 f 38446e h 283258 i 1c2446 g b0f4fc G 50bcf0 H 2c7cc0 y fce484 Y c89840 r ec6c60',
    'brass': 'K 2a2038 a ffffff b dfe6f2 c b0bcd6 d 808cb0 e 565f86 y fce88c g e0a848 G a06c34 B 6c4430 r e86858 w b4ecfc W 5cb4e8 n 80d890 k 3c3a58',
    'rock': 'K 241a34 a e0ccd0 b b098ac c 86708c d 604c6c e 443454 p fcb4f4 P c868dc Q 8040a8 w f4f8fc s b8c4e0 S 7c88b0 y f8d870 g c88c40 G 845830',
}


def star_at(x, y):
    """a sky that repeats every tile: few stars, one larger"""
    return {(3, 3): 'a', (11, 7): 'c', (6, 11): 'c', (13, 1): 'd'}.get((x % 16, y % 16))


def night_wall():
    def top(x, y):
        return 'KbdeK'[y] if y < 5 else star_at(x, y) or ('i' if y < 12 else 'h')

    def mid(x, y):
        return star_at(x + 7, y) or 'h' if y < 9 else 'KYyYK'[y - 9] if y < 14 else 'd'

    def low(x, y):
        return 'K' if y in (9, 15) else 'c' if y == 10 else 'f' if y == 14 else 'e' if x % 16 == 15 and y < 9 else 'c' if x % 16 == 0 and y < 9 else 'd' if y < 9 else 'e'
    return top, mid, low


def ring_floor(x, y, d, side, near):
    """the round place under the dome: darker, between brass lines, its corners cut"""
    at = g.corner(x, y, near)
    if at:
        cut = sum(at) - 13
        if cut < 0:
            return g.plates('b', 'c', 'd')(x, y)
        d = min(d, cut * 3 // 4)
    return 'K' if d == 0 else 'Y' if d == 1 else 'y' if d == 2 else 'K' if d == 3 else 'h' if x == 15 or y == 15 else 'e' if x == 0 and y < 8 or y == 0 and x < 8 else 'f'


def telescope(s):
    """nine wide, nine high: one lives in its foot"""
    l = s.layer(9, 9, 'brass')
    c = l.canvas
    ax, ay, bx, by = 34, 96, 116, 28                                           # the tube's axis, from the eye to the great lens
    n = math.hypot(bx - ax, by - ay)
    ux, uy = (bx - ax) / n, (by - ay) / n
    for ry, col in ((17, 'K'), (16, 'd'), (15, 'c')):                           # its round foot
        g.oval(c, 72, 124, 64 if col == 'K' else 63 if col == 'd' else 62, ry, col)
    for r, ry, y, col in ((64, 17, 121, 'K'), (63, 16, 121, 'b'), (58, 13.6, 121, 'g'), (57, 12.8, 121, 'c')):
        g.oval(c, 72, y, r, ry, col)

    def r_at(u):
        return 14 if u < .12 else 19 if u < .5 else 23 if u < .93 else 26

    # the house in its foot: a round tower with a door and a lit window
    k.tube(c, 46, 99, 72, 122, 'aabccdde', 'K'), g.oval(c, 72.5, 122, 26.5, 6, 'K')
    k.tube(c, 47, 98, 73, 121, 'aabccdde', 'c'), g.oval(c, 72.5, 121, 25.5, 5.4, lambda x, y: 'aabccdde'[min(7, max(0, (x - 47) * 8 // 52))])
    for y in (110, 111):
        c.fill(lambda x, yy: c.get(x, yy) and 47 <= x <= 98 and yy == y + int(3 * math.sqrt(max(0, 1 - ((x - 72.5) / 26) ** 2))), 'g' if y == 110 else 'G')
    c.fill(lambda x, y: 64 <= x <= 81 and 96 <= y <= 126 and (y > 104 or (x - 72.5) ** 2 + (y - 104) ** 2 < 81), 'K')
    c.fill(lambda x, y: 65 <= x <= 80 and 97 <= y <= 125 and (y > 104 or (x - 72.5) ** 2 + (y - 104) ** 2 < 62), 'B'), c.rect(67, 108, 78, 112, 'y').rect(67, 114, 78, 125, 'G').rect(76, 118, 77, 119, 'y')
    for x in (52, 88):
        g.oval(c, x, 102, 5, 5, 'K'), g.oval(c, x, 102, 4, 4, 'y'), c.h_line(x - 4, x + 4, 102, 'G').v_line(x, 98, 106, 'G')
    # the fork that holds the tube
    for x in (44, 92):
        k.polygon(c, [(x, 58), (x + 9, 54), (x + 10, 92), (x, 92)], 'K'), k.polygon(c, [(x + 1, 60), (x + 8, 56), (x + 9, 90), (x + 1, 90)], 'd'), k.line(c, x + 2, 62, x + 2, 88, .6, 'b')

    def tube(x, y):
        dx, dy = x + .5 - ax, y + .5 - ay
        u, v = (dx * ux + dy * uy) / n, dx * -uy + dy * ux                      # along it, across it; v < 0 is its upper left side
        if not 0 <= u <= 1 or abs(v) > r_at(u):
            return None
        r = r_at(u)
        if abs(v) > r - 1.1 or u < .012:
            return 'K'
        for m in (.12, .5, .93):
            if abs(u - m) * n < 1:
                return 'K'
        ringed = any(m - .035 < u < m + .035 for m in (.3, .72)) or u < .12 or u > .93
        q = (v / r + 1) / 2
        if ringed:
            return 'yygggGGB'[min(7, int(q * 8))]
        if .78 < u < .8 or .56 < u < .58:
            return 'cccddeee'[min(7, int(q * 8))]
        return 'aaabbccd'[min(7, int(q * 8))]
    c.fill(lambda x, y: tube(x, y) is not None, tube)
    for u in (.4, .62):                                                        # windows: somebody has moved in
        x, y = ax + ux * n * u - 1, ay + uy * n * u + 1
        g.oval(c, x, y, 6, 6, 'K'), g.oval(c, x, y, 5, 5, 'G'), g.oval(c, x, y, 4, 4, 'y'), g.oval(c, x - 1, y - 1, 1.6, 1.6, 'a'), c.v_line(int(x), int(y) - 4, int(y) + 4, 'G')

    def lens(x, y, r, flat):
        dx, dy = x + .5 - bx, y + .5 - by
        return ((dx * ux + dy * uy) / flat) ** 2 + ((dx * -uy + dy * ux) / r) ** 2 <= 1
    c.fill(lambda x, y: lens(x, y, 27, 12), 'K').fill(lambda x, y: lens(x, y, 26, 11), 'g').fill(lambda x, y: lens(x, y, 22, 8.6), 'K')
    c.fill(lambda x, y: lens(x, y, 21, 7.8), lambda x, y: 'w' if (x + y) % 22 < 5 else 'W')
    c.fill(lambda x, y: lens(x + 1, y + 8, 6, 3), 'a')
    g.oval(c, ax - 3, ay + 3, 9, 9, 'K'), g.oval(c, ax - 3, ay + 3, 8, 8, 'g'), g.oval(c, ax - 4, ay + 2, 5, 5, 'K'), g.oval(c, ax - 4, ay + 2, 4, 4, 'w')   # where one looks in
    g.oval(c, 74, 62, 10, 10, 'K'), g.oval(c, 74, 62, 9, 9, 'g'), g.oval(c, 73, 61, 6, 6, 'y'), g.oval(c, 74, 62, 3, 3, 'G')
    for i in range(4):                                                         # steps up to the eye
        c.box(16 + i * 2, 110 + i * 5, 33 + i, 115 + i * 5, 'K', 'cbba'[i])
    solid = [[0] * 9, [0] * 9, [0] * 9, [0] * 9, [0, 0, 1, 1, 1, 1, 1, 0, 0]] + [[1] * 9] * 4
    s.thing_on('telescope one could live in', l, ['floor'] * 9, ['round place'], solid=solid, over=4, note='9 x 9; its foot is as wide as itself')


def rock(s):
    l = s.layer(4, 5, 'rock')
    c = l.canvas
    g.oval(c, 31.5, 68, 31, 11, 'K'), g.oval(c, 31.5, 67.6, 30, 10, 'S'), g.oval(c, 31.5, 63, 30, 9.4, 'K'), g.oval(c, 31.5, 62.6, 29, 8.4, 's'), g.oval(c, 28, 61, 20, 5, 'w')
    c.rect(18, 72, 45, 76, 'K').rect(19, 72, 44, 75, 'g').h_line(19, 44, 72, 'y')
    for a, b in ((12, 20), (51, 43)):                                          # the claws that hold it
        k.line(c, a, 60, b, 44, 3, 'K'), k.line(c, a, 60, b, 44, 1.8, 'g')
    pts = [(8, 30), (12, 15), (25, 5), (41, 4), (54, 15), (57, 32), (50, 48), (36, 56), (20, 53), (10, 43)]
    k.polygon(c, pts, 'K')
    small = [(31.5 + (x - 31.5) * .95, 30 + (y - 30) * .95) for x, y in pts]
    k.polygon(c, small, 'c')
    k.polygon(c, [(13, 18), (25, 7), (40, 6), (34, 18), (20, 26)], 'a'), k.polygon(c, [(13, 19), (20, 26), (18, 40), (10, 33)], 'b'), k.polygon(c, [(34, 18), (40, 6), (53, 16), (47, 28)], 'b')
    k.polygon(c, [(47, 28), (53, 17), (56, 32), (49, 46)], 'd'), k.polygon(c, [(35, 54), (49, 46), (47, 30), (38, 40)], 'e'), k.polygon(c, [(20, 26), (34, 18), (47, 28), (38, 40), (22, 40)], 'c'), k.polygon(c, [(18, 40), (22, 40), (38, 41), (35, 54), (21, 51)], 'd')
    for x, y, r in ((26, 15, 3), (42, 20, 2.6), (15, 31, 2.4), (30, 47, 2.6)):
        g.oval(c, x, y, r + 1, r, 'd'), g.oval(c, x + .5, y + .6, r, r - .8, 'c')
    for pts2 in ([(27, 35), (30, 23), (34, 32), (32, 37)], [(35, 37), (41, 26), (42, 36), (38, 40)], [(20, 35), (22, 28), (26, 34), (24, 38)]):   # what glows in it
        k.polygon(c, [(x + (x - 31) * .12, y + (y - 33) * .16) for x, y in pts2], 'K'), k.polygon(c, pts2, 'P'), k.line(c, *pts2[1], *pts2[0], .8, 'p')
    k.line(c, 27, 37, 41, 40, .8, 'Q')
    s.thing_on('rock from space on a stand', l, ['floor'] * 5, solid=[[0] * 4, [0] * 4] + [[1] * 4] * 3, over=2, looks=['', 'round place'])


def machine(s):
    """five machines that have been put together: a drum, a radio, a screen, a clock, an organ"""
    l = s.layer(7, 5, 'brass')
    c = l.canvas
    for x0, y0, x1, y1 in ((10, 6, 40, 12), (54, 4, 84, 10), (30, 60, 80, 68)):     # pipes between them
        c.box(x0, y0, x1, y1, 'K', 'g').h_line(x0 + 1, x1 - 1, y0 + 1, 'y').h_line(x0 + 1, x1 - 1, y1 - 1, 'G')
    g.box(c, 0, 26, 33, 76, 'abc')                                             # a washing drum
    g.oval(c, 16.5, 52, 13, 13, 'K'), g.oval(c, 16.5, 52, 12, 12, 'g'), g.oval(c, 16.5, 52, 9, 9, 'K'), g.oval(c, 16.5, 52, 8, 8, 'W'), g.oval(c, 14, 55, 5, 3, 'w')
    c.rect(4, 30, 12, 34, 'k').rect(16, 31, 18, 33, 'r').rect(21, 31, 23, 33, 'n').rect(26, 31, 28, 33, 'y')
    c.box(6, 8, 14, 26, 'K', 'g').v_line(7, 9, 25, 'y')
    g.box(c, 34, 14, 72, 52, 'cde')                                            # a screen
    c.box(38, 18, 68, 41, 'K', 'k')
    for i in range(29):
        c.dot(39 + i, int(29 + 7 * math.sin(i * .55)), 'n').dot(39 + i, int(30 + 7 * math.sin(i * .55)), 'n')
    for i in range(5):
        c.rect(39 + i * 6, 45, 42 + i * 6, 48, 'rygwn'[i])
    g.box(c, 34, 52, 72, 76, 'ygG')                                            # an old radio
    c.box(38, 56, 55, 72, 'K', 'B')
    for y in range(58, 72, 3):
        c.h_line(39, 54, y, 'g')
    for x, y in ((63, 60), (63, 70)):
        g.oval(c, x, y, 5, 4.4, 'K'), g.oval(c, x, y, 4, 3.4, 'a'), k.line(c, x, y, x + 2, y - 2, .5, 'r')
    g.oval(c, 90, 26, 18, 18, 'K'), g.oval(c, 90, 26, 17, 17, 'g'), g.oval(c, 90, 26, 14, 14, 'K'), g.oval(c, 90, 26, 13, 13, 'a')   # a clock on a chest
    for a in range(12):
        c.dot(int(90 + math.cos(a * math.pi / 6) * 10.6), int(26 + math.sin(a * math.pi / 6) * 10.6), 'K')
    k.line(c, 90, 26, 90, 18, 1, 'K'), k.line(c, 90, 26, 97, 29, 1, 'K'), c.rect(89, 25, 91, 27, 'r')
    g.box(c, 73, 44, 106, 76, 'rrB'), c.box(77, 48, 102, 58, 'K', 'k').rect(79, 50, 84, 56, 'y').rect(87, 50, 92, 56, 'k').rect(95, 50, 100, 56, 'y')
    for i in range(3):
        c.box(78 + i * 8, 62, 83 + i * 8, 72, 'K', 'g').rect(79 + i * 8, 63, 82 + i * 8, 65, 'y')
    for i, x in enumerate((106,)):
        k.tube(c, 106, 111, 10, 74, 'ygGB', 'K')
    for i, h in enumerate((18, 8, 3, 10, 20)):                                 # the organ's pipes rise behind the screen
        k.tube(c, 38 + i * 6, 43 + i * 6, h if h < 13 else 11, 14, 'ygGB', 'K')
    c.box(1, 72, 110, 79, 'K', 'd').h_line(2, 109, 73, 'b')
    k.line(c, 30, 24, 40, 2, 1, 'K')
    s.thing_on('machine made of five machines', l, ['mid', 'low', 'floor^', 'floor', 'floor'], [''], note='7 x 5, its two upper rows on the wall')


def rest(s):
    l = s.layer(1, 1, 'night')                                                 # a lamp in the floor
    c = l.canvas
    for r, col in ((7.6, 'H'), (6.2, 'K'), (5.2, 'G'), (3.4, 'g'), (1.6, 'a')):
        g.oval(c, 7.5, 7.5, r, r, col)
    s.thing_on('blue lamp in the floor', l, ['floor'], ['', 'round place'], solid=[[0]])
    l = s.layer(6, 3, 'night')                                                 # the slit in the dome
    c = l.canvas
    c.box(2, 1, 93, 45, 'K', 'c').h_line(3, 92, 2, 'a').rect(3, 43, 92, 44, 'e').box(8, 5, 87, 41, 'K', 'i').rect(9, 22, 86, 32, 'h').rect(9, 33, 86, 40, 'f')
    for i, (x, y) in enumerate(((14, 10), (22, 26), (31, 14), (41, 30), (52, 9), (60, 22), (69, 12), (77, 28), (82, 9), (35, 36), (66, 36), (17, 36))):
        c.dot(x, y, 'a')
        if i % 3 == 0:
            c.dot(x - 1, y, 'g').dot(x + 1, y, 'g').dot(x, y - 1, 'g').dot(x, y + 1, 'g')
    for i in range(46):                                                        # a band of small stars across it
        x, y = 10 + (i * 37) % 76, 0
        c.dot(x, int(34 - x * .3 + (i * 13) % 8), 'd' if i % 3 else 'b')
    g.oval(c, 74, 18, 7, 7, 'y'), g.oval(c, 77, 16, 6.4, 6.4, 'i')
    for x in (28, 61):
        c.rect(x, 5, x + 4, 41, 'c').v_line(x - 1, 5, 41, 'K').v_line(x + 5, 5, 41, 'K').v_line(x, 6, 40, 'a')
    s.thing_on('open dome with the stars', l, ['top', 'mid', 'low'], [''], note='6 x 3, on the wall')
    l = s.layer(3, 2, 'night')                                                 # a chart of stars
    c = l.canvas
    t.frame(c, 1, 1, 46, 30, 'yYf', 'h', wide=1)
    pts = [(7, 21), (14, 11), (22, 15), (29, 8), (40, 12), (34, 23), (22, 24)]
    for a, b in zip(pts, pts[1:] + pts[2:3]):
        k.line(c, *a, *b, .4, 'G')
    for x, y in pts:
        c.rect(x, y, x + 1, y + 1, 'a')
    s.thing_on('chart of stars', l, ['mid', 'low'], [''], note='3 x 2, on the wall')
    l = s.layer(3, 2, 'night')                                                 # another: a PINSIR's horns
    c = l.canvas
    t.frame(c, 1, 1, 46, 30, 'yYf', 'h', wide=1)
    pts = [(12, 7), (8, 13), (13, 19), (23, 23), (33, 19), (38, 13), (34, 7)]
    for a, b in list(zip(pts, pts[1:])) + [((23, 23), (23, 12))]:
        k.line(c, *a, *b, .4, 'G')
    for x, y in pts + [(23, 12)]:
        c.rect(x, y, x + 1, y + 1, 'a')
    for x, y in ((17, 9), (29, 8), (41, 24), (7, 24), (28, 14)):
        c.dot(x, y, 'i')
    s.thing_on('chart of other stars', l, ['mid', 'low'], [''], note='3 x 2, on the wall')
    l = s.layer(3, 3, 'brass')                                                 # a model of the planets
    c = l.canvas
    g.oval(c, 23.5, 42, 12, 4.6, 'K'), g.oval(c, 23.5, 41.6, 11, 3.6, 'g'), c.box(21, 24, 26, 41, 'K', 'g').v_line(22, 25, 40, 'y')
    for rx, ry in ((22, 9), (14, 5.4)):
        for a in range(0, 360, 2):
            u = math.radians(a)
            c.dot(int(23.5 + math.cos(u) * rx), int(20 + math.sin(u) * ry), 'g').dot(int(23.5 + math.cos(u) * rx), int(21 + math.sin(u) * ry), 'K')
    k.ball(c, 23.5, 18, 8, 'ayyg', 'K')
    for x, y, r, ramp in ((4, 23, 4, 'aWWe'), (42, 17, 4.6, 'arrB'), (33, 26, 3, 'annd'), (12, 14, 2.6, 'abcd')):
        k.ball(c, x, y, r, ramp, 'K')
    s.thing_on('model of the planets', l, ['floor'] * 3, [''], solid=[[0] * 3, [1] * 3, [1] * 3], over=1)
    l = s.layer(3, 2, 'brass')                                                 # a desk
    c = l.canvas
    g.block(c, 0, 8, 47, 30, 'yg', 'gGB', 12), c.v_line(16, 19, 29, 'B').v_line(31, 19, 29, 'B')
    c.box(4, 5, 21, 15, 'K', 'a').h_line(6, 18, 8, 'W').h_line(6, 15, 11, 'd').box(18, 8, 28, 16, 'K', 'b'), c.box(33, 0, 43, 11, 'K', 'e').rect(35, 2, 41, 8, 'w').h_line(35, 41, 6, 'W').box(31, 11, 45, 15, 'K', 'c')
    s.thing_on('desk with papers', l, ['floor'] * 2, [''], solid=[[1] * 3] * 2)
    l = s.layer(2, 3, 'brass')
    t.shelf(l.canvas, 0, 1, 31, 45, 'ygG', 'B', [t.books(('rB', 'Wd', 'nd', 'yG')), t.books(('yG', 'ac', 'Wd', 'rB'), 5), t.books(('nd', 'rB', 'yG', 'Wd'), 9)])
    s.thing_on('bookcase', l, ['low', 'floor^', 'floor'], [''], note='2 x 3, against the wall')
    l = s.layer(2, 2, 'brass')                                                 # a small telescope
    c = l.canvas
    for x in (6, 16, 25):
        k.line(c, 16, 16, x, 30, 1.6, 'K'), k.line(c, 16, 16, x, 30, .7, 'G')
    k.line(c, 5, 19, 26, 6, 4.4, 'K'), k.line(c, 5, 19, 26, 6, 3.4, 'g'), k.line(c, 5, 18, 25, 5.5, 1, 'y'), g.oval(c, 27, 5.4, 3.4, 4.6, 'K'), g.oval(c, 27.4, 5.4, 2.2, 3.4, 'w')
    s.thing_on('small telescope', l, ['floor'] * 2, [''], solid=[[0, 0], [1, 1]], over=1)
    l = s.layer(3, 2, 'night')
    c = l.canvas
    g.block(c, 0, 9, 47, 24, 'gG', 'cde', 8), c.v_line(16, 10, 16, 'H').v_line(31, 10, 16, 'H').box(3, 24, 7, 28, 'K', 'e').box(40, 24, 44, 28, 'K', 'e')
    s.thing_on('bench', l, ['floor'] * 2, [''], solid=[[0] * 3, [0] * 3], note='sat on')
    l = s.layer(1, 4, 'night')
    c = l.canvas
    k.tube(c, 2, 13, 6, 58, 'bcdef', 'K'), g.box(c, 0, 0, 15, 7, 'yYf'), g.box(c, 0, 55, 15, 63, 'yYf'), c.rect(7, 14, 8, 48, 'G').v_line(7, 14, 48, 'g')
    s.thing_on('column with a light', l, ['top', 'mid', 'low', 'floor^'], [''], note='1 x 4, before the wall')


def hall(name, only):
    """the observatory's walls and floors with these of its things"""
    s = g.Great(name, COLOURS)
    s.only = only
    s.mass('night', 'KdbcefhiK')
    s.wall('night', night_wall(), name='a wall of stars over blue panels, 3 rows')
    s.floor('night', g.plates('b', 'c', 'd'), {'c': 'd', 'b': 'c', 'd': 'e'}, name='blue plates', joins='o')
    s.look('')
    s.area('o', 'dark place between brass lines, 3 wide or more', 'night', ring_floor, key='round place')
    s.look('round place', 'W', 'round place')
    telescope(s), rock(s), machine(s), rest(s)
    g.fittings(s, 'night', 'yYf', 'bcd', 'abcdK', 'i', looks=[''], far='Khie')
    return s


WORDS = 'M the wall from above, W the wall of stars (3 rows), . blue plates, o a dark place between brass lines. The way out is `mat`.'


def make(general):
    return hall('Stargaze', ('rock from space on a stand', 'machine made of five machines', 'blue lamp in the floor', 'chart of stars', 'chart of other stars', 'model of the planets', 'desk with papers', 'bookcase', 'small telescope', 'bench',
                             'column with a light', 'door', 'door, shut', 'stairs up', 'stairs down')), 'Halls of the observatory. ' + WORDS
