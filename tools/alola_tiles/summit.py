"""AlolaSummit: the League on Mount Lanakila. A hall of glass with the snow behind it, the round room with its disc of light,
and the throne at the end of five bright lanes under a yellow sky.
"""
import math

import greatkit as g
import gymkit as k

COLOURS = {
    'ice': 'K 2c3860 a ffffff b e8f2fc c ccdef2 d a4bfe2 e 7694c4 f 5070a4 g 8cc8f4 h bce4fc i 9cb4d8 j 7c94c0 y fcec9c Y dca848 G 98703c p d0b4f8',
    'sky': 'K 503828 a ffffff b fff6d8 c f8e4b0 d e4c484 e bc9458 f 8c6840 g fcdc78 h f8c45c i f0a850 y ffe870 Y e0a030 r d86858 p a8e4fc P 5ca8dc',
}


def glass_wall():
    """panes of ice-clear glass; it snows behind them"""
    def frame(x):
        return {0: 'K', 1: 'a', 2: 'd'}.get(x % 16) or ('d' if x % 16 == 15 else None)

    flakes = {(5, 2), (11, 6), (7, 11), (13, 14), (4, 15)}

    def top(x, y):
        return 'KabeK'[y] if y < 5 else frame(x) or ('a' if (x, y) in {(6, 8), (12, 12)} else 'g')

    def mid(x, y):
        return frame(x) or ('a' if (x, y) in flakes else 'g' if y < 5 else 'h')

    def low(x, y):
        if y > 9:
            return 'KabbeK'[y - 10]
        snow = 5 + round(1.6 * math.sin(x * math.pi / 8))
        return frame(x) or ('a' if y > snow else 'c' if y == snow else 'i' if y > snow - 3 else 'h')
    return top, mid, low


def yellow_wall():
    """no wall at all: a low rail, and behind it the evening"""
    def cloud(x, y, h):
        return y > h + 2 * math.sin((x + 3) * math.pi / 8)

    def top(x, y):
        return 'r' if y < 5 or y < 8 and (x + y) % 2 else 'i' if y < 12 or y < 14 and (x + y) % 2 else 'h'

    def mid(x, y):
        return 'a' if cloud(x, y, 13) else 'b' if cloud(x, y, 11) else 'h' if y < 3 or y < 6 and (x + y) % 2 else 'g'

    def low(x, y):
        return ('b' if y < 4 else 'a') if y < 6 else 'KabdKceK'[y - 6] if y < 14 and (y < 10 or x % 8 not in (3, 4)) else 'K' if y in (14, 15) and y == 15 or x % 8 in (2, 5) else 'c' if x % 8 in (3, 4) else 'h'
    return top, mid, low


def disc(s):
    """seven by seven: the disc of light that lifts one up"""
    l = s.layer(7, 7, 'ice')
    c = l.canvas
    for r, ry, col in ((55, 50, 'e'), (53.6, 48.6, 'b'), (49, 44, 'd'), (47.6, 42.6, 'c'), (42, 37.6, 'Y'), (40.6, 36.2, 'y'), (37, 33, 'g'), (31, 27.6, 'h'), (24, 21, 'b'), (15, 13, 'a')):
        g.oval(c, 55.5, 55.5, r, ry, col)
    for a in range(0, 360, 45):                                                # eight marks
        u = math.radians(a + 22.5)
        x, y = 55.5 + math.cos(u) * 45, 55.5 + math.sin(u) * 40
        k.polygon(c, [(x, y - 3.4), (x + 3.4, y), (x, y + 3.4), (x - 3.4, y)], 'f'), k.polygon(c, [(x, y - 2), (x + 2, y), (x, y + 2), (x - 2, y)], 'p')
    c.fill(lambda x, y: c.get(x, y) in ('h', 'g') and abs(math.degrees(math.atan2(y - 55.5, x - 55.5)) % 45 - 22.5) < 3, 'b')
    k.even(c)
    for y in range(56):                                                        # and its lower half is its upper one
        c.px[111 - y] = c.px[y]
    s.thing_on('disc of light', l, ['ring'] * 7, [''], solid=[[0] * 7] * 7, note='7 x 7, on the blue ring, walked on; its middle (3,3) lifts one up')


def way(s, name, colour, mark):
    """a door of the round room: glass and ice, a sign over it"""
    l = s.layer(3, 3, 'ice')
    c = l.canvas
    c.fill(lambda x, y: 2 <= x <= 45 and (y > 20 or (x - 23.5) ** 2 / 484 + (y - 21) ** 2 / 400 <= 1), 'K')
    c.fill(lambda x, y: 3 <= x <= 44 and (y > 20 or (x - 23.5) ** 2 / 441 + (y - 21) ** 2 / 361 <= 1), lambda x, y: 'a' if x < 6 else 'd' if x > 41 else 'c')
    c.fill(lambda x, y: 9 <= x <= 38 and (y > 24 or (x - 23.5) ** 2 / 232 + (y - 25) ** 2 / 170 <= 1), 'K')
    c.fill(lambda x, y: 10 <= x <= 37 and (y > 24 or (x - 23.5) ** 2 / 203 + (y - 25) ** 2 / 145 <= 1), lambda x, y: 'f' if y < 24 else 'e' if y < 34 else 'g' if y < 42 else 'h')
    g.oval(c, 23.5, 9, 8.4, 8.4, 'K'), g.oval(c, 23.5, 9, 7.4, 7.4, colour), g.oval(c, 22, 6.4, 3, 2, 'a')
    mark(c)
    s.thing_on(name, l, ['top', 'mid', 'low'], [''], solid=[[1] * 3] * 2 + [[1, 0, 1]], door=(1, 2), behaviour={(1, 2): g.UP})


def steel(c):
    k.polygon(c, [(23.5, 4), (28, 7), (28, 12), (23.5, 15), (19, 12), (19, 7)], 'K'), g.oval(c, 23.5, 9.5, 2, 2, 'a')


def stone(c):
    k.polygon(c, [(18, 13), (21, 6), (25, 4), (29, 8), (29, 13)], 'K'), k.line(c, 24, 6, 22, 12, .5, 'a')


def ghost(c):
    c.fill(lambda x, y: (x - 23.5) ** 2 + (y - 8) ** 2 < 20 or 19 <= x <= 28 and 8 <= y <= 13 and (y < 12 or x % 3), 'K').rect(21, 7, 22, 8, 'a').rect(25, 7, 26, 8, 'a')


def wing(c):
    for i in range(3):
        k.line(c, 18 + i, 5 + i * 3.4, 29 - i * 2, 4 + i * 3.4, 1.1, 'K')


def peaks(s):
    l = s.layer(6, 3, 'ice')                                                   # what one sees: the mountain's own peaks
    c = l.canvas
    c.box(0, 0, 95, 42, 'K', 'a').rect(3, 3, 92, 39, 'K').rect(4, 4, 91, 38, 'g').rect(4, 22, 91, 38, 'h')
    for pts, col, snow in (([(4, 38), (4, 26), (18, 14), (34, 30), (42, 38)], 'j', [(18, 14), (12, 20), (16, 21), (20, 25), (25, 21)]),
                           ([(56, 38), (62, 26), (78, 12), (91, 26), (91, 38)], 'j', [(78, 12), (71, 18), (76, 20), (80, 24), (85, 19)]),
                           ([(22, 38), (46, 8), (58, 22), (72, 38)], 'i', [(46, 8), (36, 20), (42, 20), (46, 25), (51, 20), (55, 21)])):
        k.polygon(c, pts, col), k.polygon(c, snow, 'a')
    c.fill(lambda x, y: 4 <= x <= 91 and 33 + 2 * math.sin(x / 7) < y <= 38, 'a')
    for i in range(14):
        c.rect(6 + (i * 29) % 84, 5 + (i * 17) % 28, 7 + (i * 29) % 84, 6 + (i * 17) % 28, 'a')
    for x in (31, 62):
        c.rect(x, 4, x + 2, 38, 'c').v_line(x - 1, 4, 38, 'K').v_line(x + 3, 4, 38, 'K')
    k.line(c, 9, 20, 20, 8, .7, 'a'), k.line(c, 70, 32, 86, 16, .7, 'a')
    s.thing_on('window to the peaks', l, ['top', 'mid', 'low'], [''], note='6 x 3, on the wall')
    l = s.layer(2, 4, 'ice')                                                   # a column of ice
    c = l.canvas
    k.polygon(c, [(6, 6), (15.5, 0), (25, 6), (26, 56), (5, 56)], 'K'), k.polygon(c, [(7, 7), (15.5, 1.4), (15.5, 55), (6.4, 55)], 'b'), k.polygon(c, [(15.5, 1.4), (24, 7), (25, 55), (15.5, 55)], 'd')
    k.line(c, 9, 10, 9, 50, .7, 'a'), k.line(c, 21, 16, 22, 40, .7, 'e'), k.line(c, 15.5, 3, 15.5, 54, .4, 'a')
    g.box(c, 2, 53, 29, 63, 'ace'), c.h_line(4, 27, 55, 'y')
    s.thing_on('column of ice', l, ['floor'] * 4, ['', 'evening'] if 'evening' in s.looks else [''], solid=[[0, 0], [0, 0], [0, 0], [1, 1]], over=3)
    l = s.layer(2, 2, 'ice')                                                   # a heap of snow that has blown in
    c = l.canvas
    def crest(x, down=0):                                                      # the wind has laid it: steep to the right, long to the left
        x += .5 - down * .7
        return 31 if not 0 < x < 31 else 29 - 17 * (math.sin(x / 21 * math.pi / 2) ** 1.6 if x < 21 else math.cos((x - 21) / 10 * math.pi / 2) ** .8) + down
    c.fill(lambda x, y: crest(x) <= y <= 29, lambda x, y: 'e' if y > 28 or y < crest(x) + 1 and x > 21 else 'd' if x > 21 and x - 21 > (y - 12) * .28 else 'd' if y > 26 and (x + y) % 3 else 'b' if y > crest(x, 6) or x > 19 else 'a')
    c.fill(lambda x, y: y in (30, 31) and 2 + (y - 30) * 4 < x < 30 - (y - 30) * 3 and (x + y) % 2 == 0, 'd')
    for x, y in ((8, 25), (13, 22), (5, 27), (16, 26)):
        c.dot(x, y, 'e').dot(x + 1, y, 'd')
    s.thing_on('heap of snow', l, ['floor'] * 2, [''], solid=[[0, 0], [1, 1]], over=1)


def throne(s):
    """eleven wide, nine high: the round dais with three steps and the throne on it"""
    l = s.layer(11, 9, 'sky')
    c = l.canvas
    for i, (rx, ry, cy, high) in enumerate(((87, 44, 92, 7), (72, 35, 86, 7), (56, 26, 80, 7))):
        g.oval(c, 87.5, cy + high, rx, ry, 'K')
        c.fill(lambda x, y: abs(x - 87.5) <= rx and cy <= y <= cy + high, 'K')
        g.oval(c, 87.5, cy + high - 1, rx - 1, ry - .6, 'd' if i < 2 else 'e'), g.oval(c, 87.5, cy, rx, ry, 'K'), g.oval(c, 87.5, cy, rx - 1, ry - 1, 'b'), g.oval(c, 87.5, cy + 1.4, rx - 3, ry - 2.6, 'c' if i < 2 else 'g')
    g.oval(c, 87.5, 84, 46, 17, 'c')
    c.fill(lambda x, y: 76 <= x <= 99 and 84 <= y <= 142 and c.get(x, y) not in ('K', ''), lambda x, y: 'Y' if x in (76, 99) else 'y' if x in (77, 98) else 'a' if x % 8 == 4 and y % 8 == 4 else 'r')
    # the throne: a sun for its back
    for grow, col in ((1.4, 'K'), (0, 'y')):
        for i in range(9):
            u = math.radians(180 + i * 22.5)
            far, w = (38 if i % 2 == 0 else 32) + grow * 1.5, .17 + grow * .035
            k.polygon(c, [(87.5 + math.cos(u + w) * 20, 40 + math.sin(u + w) * 20), (87.5 + math.cos(u) * far, 40 + math.sin(u) * far), (87.5 + math.cos(u - w) * 20, 40 + math.sin(u - w) * 20)], col if col == 'K' or i % 2 == 0 else 'Y')
    g.oval(c, 87.5, 40, 25, 25, 'K'), g.oval(c, 87.5, 40, 24, 24, 'Y'), g.oval(c, 87.5, 40, 21, 21, 'y'), g.oval(c, 87.5, 40, 18, 18, 'K')
    c.box(66, 38, 109, 86, 'K', 'd').rect(67, 39, 69, 85, 'a').rect(70, 39, 105, 74, 'P').rect(71, 40, 104, 72, 'p').rect(74, 44, 101, 70, 'P')
    g.oval(c, 87.5, 40, 17, 17, 'P'), g.oval(c, 87.5, 40, 15, 15, 'p'), g.oval(c, 87.5, 41, 12, 12, 'P')
    k.ball(c, 87.5, 17, 6, 'aypP', 'K')
    c.box(68, 66, 107, 80, 'K', 'p').h_line(69, 106, 67, 'a').rect(69, 76, 106, 79, 'P').box(68, 80, 107, 90, 'K', 'd').h_line(69, 106, 81, 'b').h_line(69, 106, 89, 'e')
    for x in (60, 104):
        g.box(c, x, 58, x + 11, 90, 'acd'), g.box(c, x - 1, 54, x + 12, 62, 'ayY')
    k.even(c)
    solid = [[0] * 11] + [[1 if 3 <= x <= 7 else 0 for x in range(11)]] * 5 + [[0] * 11] * 3
    solid[0] = [0] * 11
    s.thing_on('throne on its round dais', l, ['floor'] * 9, ['evening'], solid=solid, over=1, note='11 x 9; the steps are walked on, one stands before the throne at 5,6')


def lane(x, y, d, side, near):
    """a lane of light on the floor of the evening"""
    if d < 3:
        return 'Yya'[d]
    u = (x + y) % 16                                                           # glass over the sky: a soft streak on it
    return 'p' if u in (5, 6, 7) or u in (4, 8, 11) and (x - y) % 4 == 0 else 'a'


def hall(name, only):
    s = g.Great(name, COLOURS)
    s.only = only
    snow = 'disc of light' in only
    if snow:
        s.mass('ice', 'KdabdeffK')
        s.wall('ice', glass_wall(), name='glass, and snow behind it, 3 rows')
        s.floor('ice', g.plates('a', 'c', 'd'), {'a': 'c', 'c': 'd', 'd': 'e'}, name='plates of ice', joins='o')
        s.look('')
        s.area('o', 'blue ring in the floor, 2 wide or more', 'ice', lambda x, y, d, side, near: 'e' if d == 0 else 'b' if d == 1 else 'j' if x == 15 or y == 15 else 'i', key='ring')
        disc(s), peaks(s)
        for n, col, mark in (('door of steel', 'd', steel), ('door of rock', 'Y', stone), ('door of ghosts', 'p', ghost), ('door of the wind', 'g', wing)):
            way(s, n, col, mark)
        g.fittings(s, 'ice', 'acd', 'bce', 'abcdK', 'f', looks=[''], far='fegh', which=('door, shut', 'stairs up'))
    else:
        s.mass('sky', 'KdacdeffK')
        s.wall('sky', yellow_wall(), name='a rail and the yellow sky, 3 rows')
        s.floor('sky', g.plates('b', 'c', 'd'), {'b': 'd', 'c': 'd', 'd': 'e'}, name='golden plates', joins='v')
        s.look('evening')
        s.area('v', 'lane of light, 2 wide', 'sky', lane, key='lane')
        throne(s)
        l = s.layer(4, 2, 'sky')
        c = l.canvas
        for grow, col in ((0, 'a'),):
            for x, y, rx, ry in ((16, 20, 15, 6), (30, 13, 13, 9), (46, 20, 16, 6)):
                g.oval(c, x, y, rx, ry, col)
        g.oval(c, 34, 22, 24, 4, 'b')
        s.thing_on('cloud', l, ['top', 'mid'], ['evening'], note='4 x 2, on the sky')
        l = s.layer(1, 3, 'sky')
        c = l.canvas
        g.box(c, 2, 38, 13, 47, 'bde'), k.tube(c, 5, 10, 14, 40, 'acd', 'K'), g.oval(c, 7.5, 8, 7, 7, 'K'), g.oval(c, 7.5, 8, 6, 6, 'y'), g.oval(c, 6.6, 7, 3, 3, 'a')
        s.thing_on('lamp of the sun', l, ['floor'] * 3, ['evening'], solid=[[0], [0], [1]], over=2)
        l = s.layer(3, 3, 'sky')
        c = l.canvas
        g.door(c, 'acd', 'cde', open_='fedc'), c.h_line(8, 39, 6, 'Y')
        s.thing_on('door', l, ['top', 'mid', 'low'], ['evening'], solid=[[1] * 3] * 2 + [[1, 0, 1]], door=(1, 2), behaviour={(1, 2): g.UP})
    return s


def make(general):
    return hall('Summit', ('disc of light', 'window to the peaks', 'column of ice', 'heap of snow', 'door of steel', 'door of rock', 'door of ghosts', 'door of the wind', 'door, shut', 'stairs up')), \
        'The League\'s hall of glass and its round room. M the wall from above, W glass with snow behind it (3 rows), . plates of ice, o a blue ring in the floor. The way out is `mat`.'
