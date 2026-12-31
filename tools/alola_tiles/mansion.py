"""AlolaMansion: the house of the foundation's president. A hall of ivory and gold with two stairs and a family portrait in which one figure is painted
out, a bedroom with a curtained bed and a mirror as big as a door, and below it a black cold hall where things stand in clear cases.
"""
import math

import greatkit as g
import greatthings as t
import gymkit as k

COLOURS = {
    'ivory': 'K 4a3848 a fffdf4 b f4ecdc c e0d2bc d bca88c y fcec98 g e8b848 G ac7830 v e8def8 V c8b6e8 p 9c80cc P 685098 r f09cac R c05878 w b8e4f4',
    'cold': 'K 0c1020 a 1e2840 b 161e32 c 2e3c5a d 465880 e 7088b4 i ecfcff I b4e8f8 j 6cb8e0 J 3c78b0 p dca0e8 P 9058b8 y f8e488 g 7cdcb0 h 505c78',
}


def cold_wall():
    def top(x, y):
        return 'KdcaK'[y] if y < 5 else 'K' if x % 16 == 15 else 'c' if x % 16 == 0 else 'a'

    def mid(x, y):
        return 'JjJ'[y - 9] if 9 <= y < 12 else top(x, y + 16)

    def low(x, y):
        return top(x, y + 16) if y < 8 else 'K' if y in (8, 15) else 'd' if y == 9 else 'c'
    return top, mid, low


def tread(c, a, b, y0, y1, step=5):
    """steps with a violet runner down their middle, from y1 up to y0"""
    y = y1
    m0, m1 = a + (b - a) // 4, b - (b - a) // 4
    while y > y0:
        u = (y1 - y) / max(1, y1 - y0)
        body = 'a' if u < .35 else 'b' if u < .7 else 'c'
        c.rect(a, max(y0, y - step + 1), b, y - 2, body).h_line(a, b, y - 1, 'd').h_line(a, b, y, 'K')
        c.rect(m0, max(y0, y - step + 1), m1, y - 2, 'p').h_line(m0, m1, max(y0, y - step + 1), 'V').h_line(m0, m1, y - 1, 'P').h_line(m0, m1, y, 'K')
        c.dot(m0, y - 2, 'g').dot(m1, y - 2, 'g').dot(m0, y - 3, 'g').dot(m1, y - 3, 'g')
        y -= step
    return c


def stair(s):
    l = s.layer(3, 6, 'ivory')
    c = l.canvas
    c.box(4, 1, 43, 34, 'K', 'g').h_line(5, 42, 2, 'y').v_line(5, 2, 33, 'y').v_line(42, 2, 33, 'G').box(8, 5, 39, 34, 'K', 'P').rect(9, 6, 38, 13, 'K').rect(9, 13, 38, 20, 'P').rect(9, 20, 38, 33, 'p')
    tread(c, 9, 38, 22, 94)
    for x in (1, 40):                                                          # rails on white posts, with gold balls at the foot
        c.rect(x, 30, x + 6, 93, 'b').v_line(x, 28, 93, 'K').v_line(x + 6, 28, 93, 'K')
        for y in range(34, 84, 6):
            c.rect(x + 1, y, x + 5, y + 1, 'd').rect(x + 1, y + 2, x + 2, y + 5, 'a')
        c.rect(x + 1, 28, x + 5, 31, 'g').h_line(x, x + 6, 27, 'K').h_line(x + 1, x + 5, 28, 'y')
        c.rect(x + 2, 32, x + 4, 82, 'g').v_line(x + 2, 32, 82, 'y').v_line(x + 4, 32, 82, 'G')
        c.box(x - 1 if x > 1 else 0, 82, x + 7, 95, 'K', 'b').rect(x + 1, 83, x + 2, 94, 'a').rect(x + 5, 83, x + 6, 94, 'c')
        k.ball(c, x + 3, 79, 5, 'yygG', 'K')
    k.even(c)
    s.thing_on('grand stair', l, ['top', 'mid', 'low', 'floor^', 'floor', 'floor'], [''], solid=[[1] * 3] + [[1, 0, 1]] * 5, door=(1, 1), behaviour={(1, 1): g.UP}, note='3 x 6, its three upper rows in the wall: set two')


def figure(c, x, foot, h, hair, dress, long=False, face='r'):
    """one of the people in the portrait"""
    r = h * .17
    y = foot - h + r
    if long:
        g.oval(c, x, y + r * 1.2, r * 1.75, r * 2.6, hair[1])
    k.polygon(c, [(x - r * .8, y + r), (x + r * .9, y + r), (x + h * .24, foot + .5), (x - h * .24, foot + .5)], dress[1])
    k.line(c, x - r * .5, y + r * 1.4, x - h * .16, foot, h * .05, dress[0])
    g.oval(c, x, y, r * 1.2, r * 1.15, hair[1]), g.oval(c, x, y + r * .35, r * .8, r * .75, 'a')
    g.oval(c, x - r * .2, y - r * .55, r * .9, r * .45, hair[0])
    c.dot(int(x - r * .4), int(y + r * .4), 'K').dot(int(x + r * .5), int(y + r * .4), 'K')


def portrait(s):
    l = s.layer(6, 3, 'ivory')
    c = l.canvas
    t.frame(c, 1, 1, 94, 44, 'ygG', lambda x, y: 'V' if y < 16 else 'p' if y < 38 else 'P', wide=4)
    for x, d in ((7, 1), (88, -1)):                                            # a curtain on both sides of them
        for i in range(8):
            c.v_line(x + i * d, 7, 38 - i * 3, 'RrR'[i % 3])
    figure(c, 45, 38, 30, 'yg', 'av', True), figure(c, 27, 38, 19, 'yg', 'aw', True), figure(c, 74, 38, 18, 'yg', 'pP')
    for dx, y, w, tone in ((0, 12, 5, 'G'), (1, 16, 6, 'd'), (-1, 19, 5, 'G'), (0, 23, 7, 'G'), (1, 27, 7, 'd'), (0, 31, 8, 'G'), (-1, 35, 8, 'd')):       # broad strokes over whoever stood here
        k.line(c, 60 + dx - w, y + 1.5, 60 + dx + w, y - 1.5, 2.3, tone)
    for y, w in ((11, 4), (17, 6), (25, 6), (33, 7)):
        k.line(c, 60 - w, y + 1, 60 + w, y - 2, .5, 'c')
    c.box(38, 41, 57, 46, 'K', 'g').h_line(39, 56, 42, 'y')
    s.thing_on('portrait with one figure painted out', l, ['top', 'mid', 'low'], [''], note='6 x 3, on the wall')


def rooms(s):
    l = s.layer(5, 5, 'ivory')                                                 # the bed
    c = l.canvas
    t.bed(c, 8, 20, 71, 78, 'ygG', 'avV', 'VpP')
    c.rect(28, 42, 51, 70, 'V').rect(30, 42, 49, 70, 'v')
    for x in (5, 72):
        k.tube(c, x - 2, x + 3, 8, 79, 'ygGG', 'K'), k.ball(c, x, 5, 4, 'yygG', 'K')
    t.curtain(c, 4, 13, 22, 62, 'rRP', tie=40), t.curtain(c, 57, 13, 75, 62, 'rRP', tie=40, left=False)
    for x0 in (7, 58):
        c.box(x0, 39, x0 + 14, 42, 'K', 'g')
    c.box(3, 7, 76, 16, 'K', 'R').h_line(4, 75, 8, 'r').h_line(4, 75, 9, 'r')
    for i in range(9):
        g.oval(c, 7.5 + i * 8, 17, 4.6, 4, 'K'), g.oval(c, 7.5 + i * 8, 16.6, 3.6, 3, 'R'), c.dot(7 + i * 8, 19, 'y').dot(8 + i * 8, 19, 'g')
    c.rect(4, 13, 75, 14, 'g').h_line(4, 75, 13, 'y')
    s.thing_on('bed with curtains', l, ['mid', 'low', 'floor^', 'floor', 'floor'], [''], solid=[[1] * 5] * 5, note='5 x 5, its two upper rows on the wall')
    for name, open_ in (('mirror as big as a door', False), ('mirror, open', True)):
        l = s.layer(3, 3, 'ivory')
        c = l.canvas
        g.oval(c, 23.5, 21, 20, 20, 'K'), g.oval(c, 23.5, 21, 19, 19, 'g'), c.rect(4, 21, 43, 47, 'K').rect(5, 21, 42, 47, 'g')
        g.oval(c, 22.5, 20, 18, 18, 'y'), c.rect(5, 21, 6, 47, 'y').rect(41, 21, 42, 47, 'G')
        inside = lambda x, y, r: abs(x - 23.5) <= r and (y >= 21 or (x - 23.5) ** 2 + (y - 21) ** 2 <= r * r) and y < 47
        c.fill(lambda x, y: inside(x, y, 15.5), 'K')
        if open_:
            c.fill(lambda x, y: inside(x, y, 14.5), lambda x, y: 'PpVva'[min(4, int((math.hypot(x - 23.5, (y - 28) * .75) + 2.4 * math.sin(math.atan2(y - 28, x - 23.5) * 2 + math.hypot(x - 23.5, y - 28) * .5)) / 3.4))])
        else:
            c.fill(lambda x, y: inside(x, y, 14.5), lambda x, y: 'a' if (x + y) % 40 in (5, 6, 7, 8, 9, 12, 13) else 'w' if (x + y) % 40 < 27 else 'v')
        for x, y in ((23, 2), (5, 24), (41, 24)):
            k.ball(c, x, y + 1, 3, 'rrRR', 'K')
        s.thing_on(name, l, ['top', 'mid', 'low'], [''], solid=[[1] * 3] * 2 + [[1, 0 if open_ else 1, 1]], note='3 x 3, in the wall', **({'door': (1, 2), 'behaviour': {(1, 2): g.UP}} if open_ else {}))
    l = s.layer(1, 3, 'ivory')                                                 # a golden lamp
    c = l.canvas
    c.box(6, 16, 9, 41, 'K', 'g').v_line(7, 17, 40, 'y'), g.oval(c, 7.5, 43, 6.6, 3.4, 'K'), g.oval(c, 7.5, 42.6, 5.6, 2.4, 'g'), g.oval(c, 6, 42, 3, 1, 'y')
    k.ball(c, 7.5, 9, 7, 'aayg', 'K'), c.rect(5, 15, 10, 17, 'G').h_line(5, 10, 18, 'K').rect(6, 0, 9, 2, 'g')
    k.ball(c, 7.5, 28, 3, 'yygG', 'K')
    s.thing_on('gold lamp', l, ['floor'] * 3, [''], solid=[[0], [0], [1]], over=2)
    l = s.layer(3, 2, 'ivory')                                                 # a sofa
    c = l.canvas
    t.armchair(c, 0, 3, 47, 30, 'VpP'), c.v_line(23, 17, 28, 'K')
    for x in (12, 35):
        c.box(x - 4, 11, x + 4, 18, 'K', 'y').rect(x - 3, 16, x + 3, 17, 'g')
    s.thing_on('violet sofa', l, ['floor'] * 2, [''], solid=[[1] * 3] * 2)
    l = s.layer(3, 2, 'ivory')                                                 # a table with a great vase of flowers
    c = l.canvas
    t.table(c, 0, 15, 47, 30, 'abd', leg=6), c.h_line(1, 46, 24, 'g')
    k.ball(c, 23.5, 15, 6, 'awVp', 'K'), c.box(20, 8, 27, 11, 'K', 'v')
    for x, y, a, b in ((15, 6, 'r', 'R'), (23, 3, 'a', 'V'), (31, 6, 'V', 'p'), (19, 2, 'V', 'p'), (28, 1, 'r', 'R')):
        g.oval(c, x, y + 1, 4.4, 3.8, 'K'), g.oval(c, x, y + 1, 3.4, 2.8, b), g.oval(c, x - .5, y + .4, 2, 1.6, a)
    c.box(38, 13, 43, 18, 'K', 'g'), c.box(4, 14, 11, 18, 'K', 'r')
    s.thing_on('table with flowers', l, ['floor'] * 2, [''], solid=[[1] * 3] * 2)
    l = s.layer(1, 4, 'ivory')                                                 # a column
    c = l.canvas
    k.tube(c, 2, 13, 8, 58, 'aabcd', 'K'), g.box(c, 0, 0, 15, 8, 'ygG'), g.box(c, 0, 55, 15, 63, 'ygG'), c.v_line(6, 9, 54, 'c').v_line(9, 9, 54, 'c')
    s.thing_on('column', l, ['top', 'mid', 'low', 'floor^'], [''], note='1 x 4, before the wall')
    l = s.layer(3, 3, 'ivory')                                                 # a tall window
    c = l.canvas
    c.box(6, 2, 41, 44, 'K', 'g').h_line(7, 40, 3, 'y').box(9, 5, 38, 42, 'K', 'w').rect(10, 6, 37, 20, 'a').rect(10, 14, 37, 26, 'w').rect(10, 32, 37, 41, 'V')
    c.v_line(23, 5, 42, 'K').v_line(24, 5, 42, 'g').h_line(9, 38, 24, 'K')
    t.curtain(c, 2, 4, 15, 45, 'rRP', tie=28), t.curtain(c, 32, 4, 45, 45, 'rRP', tie=28, left=False), c.box(1, 1, 46, 6, 'K', 'g').h_line(2, 45, 2, 'y')
    k.even(c)
    s.thing_on('tall window with curtains', l, ['top', 'mid', 'low'], [''], note='3 x 3, on the wall')
    l = s.layer(3, 2, 'ivory')                                                 # a dressing table
    c = l.canvas
    g.oval(c, 23.5, 9, 10, 9.4, 'K'), g.oval(c, 23.5, 9, 9, 8.4, 'g'), g.oval(c, 23.5, 9, 7, 6.6, 'w'), k.line(c, 20, 11, 26, 5, 1, 'a')
    g.block(c, 1, 14, 46, 30, 'aa', 'abd', 9), c.v_line(16, 22, 29, 'd').v_line(31, 22, 29, 'd')
    for x in (8, 23, 38):
        c.rect(x, 25, x + 1, 26, 'g')
    for x, col in ((5, 'r'), (10, 'p'), (35, 'y'), (41, 'r')):
        c.box(x, 12, x + 3, 18, 'K', col)
    s.thing_on('dressing table', l, ['floor'] * 2, [''], solid=[[1] * 3] * 2)
    l = s.layer(3, 5, 'ivory')                                                 # a lamp of many arms that hangs in the hall
    c = l.canvas
    c.fill(lambda x, y: 68 <= y <= 74 and abs(x - 23.5) < 16 and ((x - 23.5) / 14) ** 2 + ((y - 71) / 3.4) ** 2 < 1 + (x + y) % 2 * .3 - .15, 'P')   # its shade far below
    for y in range(0, 32, 4):                                                  # its chain
        c.rect(22, y, 25, y + 3, 'K').rect(23, y, 24, y + 2, 'y' if y % 8 else 'G')
    for ry, y, col in ((9, 47, 'K'), (8, 47, 'g'), (6, 46, 'K')):
        g.oval(c, 23.5, y, 22 if ry > 8 else 21 if ry > 7 else 18, ry, col)
    g.clear(c, lambda x, y: ((x - 23.5) / 17) ** 2 + ((y - 46) / 5) ** 2 < 1)
    for x in (4, 14, 33, 43):
        k.line(c, 23.5, 32, x, 44, 1, 'K'), k.line(c, 23.5, 32, x, 44, .4, 'y')
    k.ball(c, 23.5, 34, 5, 'yygG', 'K')
    for x, y in ((4, 40), (14, 36), (33, 36), (43, 40), (10, 47), (23, 49), (37, 47)):
        t.candle(c, x, y + 4, 'ab', 'ay')
    k.even(c)
    s.thing_on('chandelier', l, ['floor'] * 5, ['carpet'], solid=[[0] * 3] * 5, over=4, note='3 x 5, hangs over the walker; its chain starts right under the wall, the fifth row is its shade on the carpet')


def jelly(c, x, y):
    g.oval(c, x, y, 7, 6, 'P'), g.oval(c, x - 1, y - 1, 5, 4, 'p'), c.rect(int(x) - 7, int(y) + 2, int(x) + 7, int(y) + 3, 'P')
    for i in (-5, -2, 2, 5):
        for j in range(12):
            c.dot(int(x + i + math.sin(j * .8 + i) * 1.2), int(y + 4 + j), 'P')


def flower(c, x, y):
    k.line(c, x, y + 4, x, y + 15, 1, 'J')
    for a in range(5):
        u = math.radians(a * 72 - 90)
        g.oval(c, x + math.cos(u) * 5, y + math.sin(u) * 5, 3.6, 3.6, 'P'), g.oval(c, x + math.cos(u) * 4.6, y + math.sin(u) * 4.6, 2.2, 2.2, 'p')
    g.oval(c, x, y, 2.4, 2.4, 'y')


def shell(c, x, y):
    for i in range(70):
        a = i * .16
        r = 1 + i * .12
        g.oval(c, x + math.cos(a) * r * .8, y + 4 + math.sin(a) * r, 1 + i * .035, 1 + i * .035, 'g' if i % 12 < 9 else 'J')


def star(c, x, y):
    pts = [(x + math.cos(math.radians(a * 36 - 90)) * (9 if a % 2 == 0 else 4), y + 4 + math.sin(math.radians(a * 36 - 90)) * (9 if a % 2 == 0 else 4)) for a in range(10)]
    k.polygon(c, pts, 'y'), g.oval(c, x, y + 4, 3, 3, 'i')


def nothing(c, x, y):
    pass


def cases(s):
    s.without = ('case with a shell',)                                         # the set is full
    look = ['cold']
    for name, inside in (('case with a jelly', jelly), ('case with a flower', flower), ('case with a shell', shell), ('case with a star', star), ('case, empty', nothing)):
        l = s.layer(2, 3, 'cold')
        c = l.canvas
        g.oval(c, 15.5, 41, 15.6, 5, 'c')                                      # its light on the floor
        c.box(3, 1, 28, 9, 'K', 'I').h_line(4, 27, 2, 'i').rect(4, 3, 26, 4, 'i')
        c.box(3, 8, 28, 37, 'K', 'j').v_line(4, 9, 36, 'i').v_line(27, 9, 36, 'J').h_line(4, 27, 9, 'I').h_line(4, 27, 36, 'J')
        c.fill(lambda x, y: 5 <= x <= 26 and 10 <= y <= 35 and c.get(x, y) == c.n('j') and (x + y) % 30 in (3, 4, 5, 6, 9), 'I')
        inside(c, 15.5, 18)
        for i in range(8):
            c.dot(22 - i, 11 + i, 'i') if inside is not nothing and i < 3 else None
        g.box(c, 1, 36, 30, 43, 'ehd'), c.rect(6, 39, 11, 40, 'y' if inside is not nothing else 'P')
        s.thing_on(name, l, ['floor'] * 3, look, solid=[[0, 0], [1, 1], [1, 1]], over=1)
    l = s.layer(4, 5, 'cold')                                                  # the tall one
    c = l.canvas
    g.oval(c, 31.5, 72, 31.5, 7, 'c')
    k.tube(c, 7, 56, 8, 66, 'iIjjJ', 'K'), g.oval(c, 31.5, 9, 24.5, 7, 'K'), g.oval(c, 31.5, 8.6, 23.5, 6, 'I'), g.oval(c, 27, 7.5, 15, 3, 'i')
    c.fill(lambda x, y: 16 <= x <= 50 and 18 <= y <= 62, 'j')
    g.oval(c, 31.5, 34, 13, 11, 'P'), g.oval(c, 29, 31, 10, 7, 'p'), g.oval(c, 27, 29, 4, 2, 'i')
    for i, x in enumerate((21, 26, 31, 36, 41)):
        for j in range(20):
            g.oval(c, x + math.sin(j * .5 + i) * 2.4, 42 + j, 1.4, 1.2, 'P' if i % 2 else 'p')
    for i in range(26):
        c.rect(48 - i // 3, 14 + i, 49 - i // 3, 14 + i, 'i') if i < 14 else None
    g.box(c, 4, 64, 59, 75, 'ehd'), c.rect(12, 68, 24, 70, 'y').rect(40, 68, 43, 70, 'g').rect(47, 68, 50, 70, 'p')
    s.thing_on('tall case with a great jelly', l, ['floor'] * 5, look, solid=[[0] * 4, [0] * 4, [1] * 4, [1] * 4, [1] * 4], over=2)
    l = s.layer(1, 2, 'cold')
    c = l.canvas
    g.box(c, 5, 15, 10, 29, 'ehd'), c.box(1, 5, 14, 16, 'K', 'd').rect(3, 7, 12, 13, 'J').h_line(4, 9, 9, 'I').h_line(4, 11, 11, 'I')
    s.thing_on('panel on a stand', l, ['floor'] * 2, look, solid=[[0], [1]], over=1)
    l = s.layer(1, 4, 'cold')
    c = l.canvas
    k.tube(c, 2, 13, 6, 58, 'edcaa', 'K'), g.box(c, 0, 0, 15, 7, 'ehd'), g.box(c, 0, 55, 15, 63, 'ehd'), c.rect(5, 10, 6, 52, 'j')
    s.thing_on('column', l, ['top', 'mid', 'low', 'floor^'], look, note='1 x 4, before the wall')


def make(general):
    s = g.Great('Mansion', COLOURS)
    s.mass('ivory', 'KGyyabcdK')
    s.mass('cold', 'KhedcbaK', 'N', 'the cold hall\'s wall from above, black inside')
    s.wall('ivory', g.panels('a', 'b', 'c', 'v', 'V', 'K', band='GyG', cap='KygGdc'), name='ivory wall with a gold line, 3 rows')
    s.wall('cold', cold_wall(), 'H', "the cold hall's wall, 3 rows")
    s.floor('ivory', lambda x, y: 'c' if x == 15 or y == 15 else 'a' if (x < 7 and y == 0) or (x == 0 and y < 7) else 'g' if (x, y) in ((14, 14), (13, 14), (14, 13)) else 'b', {'a': 'c', 'b': 'c', 'c': 'd', 'g': 'G'}, name='ivory plates', joins='p')
    s.floor('cold', g.plates('c', 'a', 'b'), {'a': 'b', 'c': 'a', 'b': 'K'}, 'k', 'black plates', key='cold floor')
    s.look(''), s.look('cold', 'H', 'cold floor'), s.look('carpet', 'W', 'carpet')
    s.area('p', 'violet carpet with a gold line, 2 wide or more', 'ivory', g.carpet('K', 'P', 'g', 'p', 'V'), key='carpet')
    stair(s), portrait(s), rooms(s), cases(s)
    g.fittings(s, 'ivory', 'ygG', 'avc', 'abcdK', 'P', looks=[''], far='KPp', which=('door',))
    g.fittings(s, 'cold', 'ehd', 'dca', 'edcK', 'K', looks=['cold'], far='KbJ', which=('door',))
    return s, ('The president\'s house. M the wall from above, W the ivory wall (3 rows), . ivory plates, p the violet carpet. The cold hall below: N the wall from above, H the wall (3 rows), k black '
               'plates; its things: the cases, the panel, the column on cold. The way out is `mat`.')
