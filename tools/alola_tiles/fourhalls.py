"""AlolaFourhalls: the four chambers of the League. The palettes hold the same thing at the same place, so the stone is cut once:
cogs behind polished plates, a hall of pink crystal, candles that burn sideways, a platform the clouds go by.
"""
import math

import greatkit as g
import greatthings as t
import gymkit as k

# K line, a to f the stone from light to dark, g h i what the chamber is made of, y Y light, w p q what shines
COLOURS = {
    'steel': 'K 202838 a f8fafc b d4dce8 c acb8cc d 8090ac e 5a6a8c f 3c4866 g f0cc80 h bc8840 i 7c5430 y fcec98 Y e0a038 w b0e8fc p 5c9cd4 q 34649c',
    'rock': 'K 38202c a ecdce0 b ccb4bc c a8909c d 846c7c e 604c60 f 44364c g ffc8e4 h f47cb8 i b4448c y fcec98 Y e0a038 w fff4fa p f8a0d0 q 8c3474',
    'ghost': 'K 140c24 a c0a8e0 b 9880c4 c 765ea0 d 584480 e 402f62 f 2a1e48 g dcccf4 h a884d8 i 7050a4 y fcf0b0 Y f49848 w e8fcff p 8cd4f8 q 4c7cc4',
    'sky': 'K 344c7c a ffffff b eef4fc c d0def0 d a4bcde e 7898c8 f 5474ac g fcf0c8 h e0c488 i a48c54 y fcec98 Y e0a038 w fafdff p b4e2fc q 84c4f4',
}


def crag(x, y):
    """a wall of split rock with veins that shine"""
    vein = {(3, 9), (4, 10), (4, 11), (5, 12), (11, 3), (12, 4), (12, 5)}
    ridge = 6 + abs((y + 4) % 16 - 8) // 2                                      # one ridge a tile, lit from the left
    other = (ridge + 8 + (y % 16 > 7)) % 16
    return 'h' if (x, y) in vein else 'b' if x == ridge else 'd' if ridge < x <= ridge + 3 else 'e' if x == other else 'c'


def rock_wall():
    return (lambda x, y: 'KabdK'[y] if y < 5 else crag(x, y)), crag, (lambda x, y: crag(x, y) if y < 10 else 'KbdeeK'[y - 10])


def open_sky():
    """a low wall of white stone, and over it the sky with thin clouds"""
    def top(x, y):
        return 'q'

    def mid(x, y):
        return 'w' if (y, x) in {(6, 3), (6, 4), (6, 5), (6, 6), (7, 1), (7, 2), (7, 3), (7, 4), (7, 5), (7, 6), (7, 7), (7, 8), (7, 9)} else 'p' if y > 10 or y > 8 and (x + y) % 2 else 'q'

    def low(x, y):
        return 'p' if y < 5 else 'KabcdKdK'[y - 5] if y < 13 else 'K' if y == 15 else 'c'
    return top, mid, low


def gears(x, y, plates_, turn=0):
    """four cogs that hold each other"""
    for cx, cy, r, n in plates_:
        dx, dy = x + .5 - cx, y + .5 - cy
        d, a = math.hypot(dx, dy), math.atan2(dy, dx) * n / math.tau + (.5 if turn else 0)
        tooth = abs(a % 1 - .5) < .27
        edge = r + (2.8 if tooth else 0)
        if d <= edge + 1:
            if d > edge or abs(d - r * .62) < .8 or d < 1.6 or abs(d - 3.4) < .7:
                return 'K'
            if d < r * .62 and d > 3.4 and min(abs(dx), abs(dy)) > 1.6:
                return 'f'
            return 'g' if (dx + dy) < -r * .5 else 'i' if (dx + dy) > r * .7 else 'h'
    return None


def cogs(s):
    l = s.layer(4, 3, 'steel')                                                 # a polished plate with a window to what turns behind it
    c = l.canvas
    g.box(c, 0, 0, 63, 46, 'acd'), c.box(5, 4, 58, 41, 'K', 'f')
    set_ = ((21, 24, 13, 12), (45, 16, 7.6, 8), (50, 35, 6, 6), (8, 7, 5, 6))
    c.fill(lambda x, y: 6 <= x <= 57 and 5 <= y <= 40 and gears(x, y, set_), lambda x, y: gears(x, y, set_))
    for x, y in ((2, 2), (60, 2), (2, 43), (60, 43)):
        c.rect(x, y, x + 1, y + 1, 'e')
    s.thing_on('cogs behind a plate', l, ['top', 'mid', 'low'], [''], note='4 x 3, on the wall')
    l = s.layer(3, 3, 'steel')                                                 # a cog that lies in the floor under glass
    c = l.canvas
    g.oval(c, 23.5, 23.5, 23.4, 23.4, 'K'), g.oval(c, 23.5, 23.5, 22.4, 22.4, 'b'), g.oval(c, 23.5, 23.5, 20, 20, 'K'), g.oval(c, 23.5, 23.5, 19, 19, 'f')
    one = ((23.99, 23.99, 14, 12),)
    c.fill(lambda x, y: math.hypot(x - 23.5, y - 23.5) < 19 and gears(x, y, one), lambda x, y: {'i': 'h', 'g': 'h'}.get(gears(x, y, one), gears(x, y, one)))
    k.even(c)
    for y in range(24):                                                         # one quarter four times
        c.px[47 - y] = c.px[y]
    s.thing_on('cog under the floor', l, ['floor'] * 3, [''], solid=[[0] * 3] * 3, note='3 x 3, walked on')
    l = s.layer(2, 3, 'steel')                                                 # a piston
    c = l.canvas
    g.box(c, 3, 34, 28, 47, 'bde'), k.tube(c, 7, 24, 12, 36, 'abccde', 'K'), c.rect(8, 22, 23, 24, 'h').h_line(8, 23, 21, 'K').h_line(8, 23, 25, 'K')
    k.tube(c, 12, 19, 2, 12, 'gghi', 'K'), g.box(c, 8, 0, 23, 5, 'ghi')
    s.thing_on('piston', l, ['floor'] * 3, [''], solid=[[0, 0], [1, 1], [1, 1]], over=1)


def shard(c, x, foot, high, wide, lean=0):
    """one crystal: a lit side, a dark side, a point"""
    a, b, m, tip = x - wide, x + wide, x + wide * .2, x + lean
    shoulder = foot - high * .74
    out = [(a, foot), (a + lean * .7, shoulder), (tip, foot - high), (b + lean * .7, shoulder + 2), (b, foot)]
    k.polygon(c, out, 'K')
    k.polygon(c, [(a + 1.2, foot), (a + 1.2 + lean * .7, shoulder), (tip, foot - high + 2), (m + lean * .7, shoulder + 4), (m, foot)], 'h')
    k.polygon(c, [(m, foot), (m + lean * .7, shoulder + 4), (tip, foot - high + 2), (b - 1.2 + lean * .7, shoulder + 2), (b - 1.2, foot)], 'i')
    k.polygon(c, [(a + 1.4 + lean * .7, shoulder + 1), (tip, foot - high + 2.4), (m + lean * .7, shoulder + 3)], 'g')
    k.line(c, a + wide * .55, foot - 3, a + wide * .55 + lean * .6, shoulder + 3, .7, 'w')


def crystals(s):
    l = s.layer(4, 4, 'rock')
    c = l.canvas
    for args in ((14, 54, 34, 6.6, -8), (50, 54, 30, 6.6, 7), (22, 57, 46, 8, -4), (42, 57, 40, 8, 4), (32, 61, 59, 10, 0), (10, 60, 17, 5.4, -3), (54, 60, 18, 5.4, 3)):
        shard(c, *args)
    c.h_line(6, 58, 62, 'K')
    s.thing_on('great pink crystal', l, ['floor'] * 4, ['rock'], solid=[[0] * 4, [0] * 4, [1] * 4, [1] * 4], over=2)
    l = s.layer(2, 3, 'rock')
    c = l.canvas
    for args in ((9, 42, 26, 5, -3), (23, 42, 30, 6, 3), (15, 46, 42, 6.6, 0)):
        shard(c, *args)
    s.thing_on('pink crystal', l, ['floor'] * 3, ['rock'], solid=[[0, 0], [1, 1], [1, 1]], over=1)
    l = s.layer(1, 2, 'rock')
    c = l.canvas
    for args in ((4, 29, 14, 3, -1), (11, 30, 21, 3.4, 1)):
        shard(c, *args)
    s.thing_on('small crystal', l, ['floor'] * 2, ['rock'], solid=[[0], [1]], over=1)
    l = s.layer(4, 3, 'rock')                                                  # they grow out of the wall
    c = l.canvas
    for args in ((8, 44, 20, 5, -5), (56, 44, 22, 5, 5), (20, 45, 32, 7, -5), (44, 45, 34, 7, 5), (32, 46, 43, 8, 0)):
        shard(c, *args)
    s.thing_on('crystals in the wall', l, ['top', 'mid', 'low'], ['rock'], note='4 x 3, on the wall')


def flame(c, x, y, long=10):
    """a flame that lies on its side, to the right"""
    for i in range(long + 2):
        c.fill(lambda a, b, i=i: int(x + i) == a and abs(b - y) <= 3.6 * (1 - i / (long + 2)) + .3, 'q')
    for i in range(long - 1):
        c.fill(lambda a, b, i=i: int(x + i) == a and abs(b - y) <= 2.2 * (1 - i / (long - 1)) + .2, 'p')
    c.rect(int(x), int(y) - 1, int(x) + 2, int(y) + 1, 'w')


def candles(s):
    l = s.layer(3, 4, 'ghost')                                                 # five arms, five flames, no wind
    c = l.canvas
    g.oval(c, 20, 59, 12, 4.4, 'K'), g.oval(c, 20, 58.4, 11, 3.4, 'h'), c.box(18, 24, 22, 57, 'K', 'h').v_line(19, 25, 56, 'g')
    for d, y in ((15, 24), (8, 30)):
        for q in (-1, 1):
            c.fill(lambda x, yy: abs(math.hypot((x - 20) / d, (yy - y) / 12) - 1) < .16 and yy >= y and (x - 20) * q >= 0, 'K')
            c.fill(lambda x, yy: abs(math.hypot((x - 20) / d, (yy - y) / 12) - 1) < .07 and yy >= y and (x - 20) * q >= 0, 'h')
    for x, y in ((5, 23), (35, 23), (12, 28), (28, 28), (20, 21)):
        c.box(x - 2, y - 10, x + 2, y, 'K', 'a').v_line(x + 1, y - 9, y - 1, 'c').h_line(x - 3, x + 3, y + 1, 'K')
        flame(c, x, y - 13, 10)
    s.thing_on('candles that burn sideways', l, ['floor'] * 4, ['ghost'], solid=[[0] * 3, [0] * 3, [1] * 3, [1] * 3], over=2)
    l = s.layer(2, 2, 'ghost')
    c = l.canvas
    for x, y, h in ((5, 30, 12), (13, 28, 18), (20, 31, 9)):
        c.box(x - 3, y - h, x + 3, y, 'K', 'a').v_line(x + 2, y - h + 1, y - 1, 'c').v_line(x - 2, y - h + 3, y - h + 7, 'g')
        flame(c, x, y - h - 3 if y - h > 4 else 4, 9)
    s.thing_on('three candles', l, ['floor'] * 2, ['ghost'], solid=[[0, 0], [1, 1]], over=1)
    l = s.layer(3, 3, 'ghost')                                                 # a mirror that shows a room without anyone
    c = l.canvas
    t.frame(c, 5, 1, 42, 44, 'ghi', 'q', wide=3), c.rect(10, 30, 37, 39, 'f').rect(10, 6, 37, 29, 'e')
    c.box(20, 20, 27, 34, 'K', 'd'), k.line(c, 12, 22, 24, 8, .7, 'p'), k.line(c, 15, 25, 30, 8, .5, 'q')
    for x in (15, 32):
        c.fill(lambda a, b: a == x and 25 <= b <= 31, 'a'), c.rect(x, 23, x + 3, 24, 'p')
    s.thing_on('mirror without anyone', l, ['top', 'mid', 'low'], ['ghost'], note='3 x 3, on the wall')


def haunts(s):
    """what moves in the dark hall: a chair that floats over its own shadow"""
    l = s.layer(2, 3, 'ghost')
    c = l.canvas
    g.oval(c, 15.5, 42, 11, 3.6, 'f'), g.oval(c, 15.5, 42, 7, 2, 'K')
    for x, foot in ((7, 33), (23, 30)):                                         # its legs hang free over the shadow
        c.box(x - 1, 22, x + 1, foot, 'K', 'h')
    k.polygon(c, [(6, 2), (22, 0), (25, 17), (8, 20)], 'K'), k.polygon(c, [(7.4, 3.2), (21, 1.4), (23.6, 16), (9, 18.6)], 'h')
    k.polygon(c, [(10, 5.6), (19, 4.4), (21, 14), (11, 15.6)], 'K'), k.line(c, 14.6, 5, 16, 15, 1, 'g')
    k.polygon(c, [(4, 18), (24, 14), (28, 21), (7, 26)], 'K'), k.polygon(c, [(5.6, 19), (23.4, 15.4), (26.4, 20.4), (7.6, 24.6)], 'g'), k.line(c, 8, 23.6, 26, 19.6, .7, 'i')
    for a, b in ((3, 30), (28, 26), (15, 36)):                                  # what holds it up
        c.dot(a, b, 'w').dot(a, b - 1, 'p').dot(a, b + 1, 'p').dot(a - 1, b, 'p').dot(a + 1, b, 'p')
    s.thing_on('chair that floats', l, ['floor'] * 3, ['ghost'], solid=[[0, 0], [1, 1], [1, 1]], over=1)


def clouds(s):
    def cloud(l, blobs):
        c = l.canvas
        for grow, dy, col in ((1.2, 0, 'd'), (0, 0, 'b'), (-2, -2, 'a')):
            for x, y, rx, ry in blobs:
                g.oval(c, x, y + dy, rx + grow, ry + grow, col)
        return l
    white = cloud(s.layer(4, 2, 'sky'), ((14, 21, 12, 7), (30, 14, 13, 10), (48, 20, 13, 8), (32, 23, 22, 6)))
    s.thing_on('cloud', white, ['air'] * 2, ['wind'], solid=[[1] * 4] * 2, note='4 x 2, on the open air')
    l = s.layer(2, 2, 'sky')                                                   # feathers that lie where the wind has left them
    for x, y, q in ((3, 6, 1), (22, 3, -1), (12, 21, -1)):
        c = l.canvas
        for i in range(9):
            w = 2.2 * math.sin((i + 1) * math.pi / 10)
            u, v = x + i, y + (4 - i * .5 if q > 0 else i * .5)
            c.fill(lambda a, b: a == u and abs(b - v) <= w + 1, 'e')
        for i in range(9):
            w = 2.2 * math.sin((i + 1) * math.pi / 10)
            u, v = x + i, y + (4 - i * .5 if q > 0 else i * .5)
            c.fill(lambda a, b: a == u and abs(b - v) <= w, lambda a, b: 'g' if i > 6 else 'h' if b > v + .6 else 'w')
    s.thing_on('feathers', l, ['floor'] * 2, ['wind'], solid=[[0] * 2] * 2, note='2 x 2, walked on')
    l = s.layer(4, 5, 'sky')                                                   # a ring of white stone the wind blows through
    c = l.canvas
    g.oval(c, 31.5, 72, 24, 6, 'c'), g.box(c, 14, 60, 49, 73, 'ace'), c.h_line(15, 48, 63, 'g').h_line(15, 48, 64, 'h')
    for r, col in ((29, 'K'), (28, 'c'), (24, 'e'), (21.4, 'K')):
        g.oval(c, 31.5, 32, r, r, col)
    c.fill(lambda x, y: 21.6 < math.hypot(x - 31.5, y - 32) < 28 and (x - 31.5) + (y - 32) < -9, 'a')
    for a in range(0, 360, 45):
        u = math.radians(a)
        g.oval(c, 31.5 + math.cos(u) * 24.8, 32 + math.sin(u) * 24.8, 2.4, 2.4, 'K'), g.oval(c, 31.5 + math.cos(u) * 24.8, 32 + math.sin(u) * 24.8, 1.4, 1.4, 'y')
    c.fill(lambda x, y: math.hypot(x - 31.5, y - 32) <= 20.4, lambda x, y: ('w' if e % 6 < 1 else 'p' if e % 6 < 3 else 'q') if (e := math.hypot((x - 31.5) * .8, y - 40)) else 'w')
    c.fill(lambda x, y: 14 <= x <= 49 and 60 <= y <= 62 and c.get(x, y) == 'e', 'K')
    k.even(c)
    s.thing_on('ring of the wind', l, ['floor'] * 5, ['wind'], solid=[[0] * 4] * 3 + [[0, 1, 1, 0], [1] * 4], over=3)
    s.thing_on('cloud before the wall', white, ['top', 'mid'], ['wind'], note='4 x 2, on the wall')
    l = s.layer(2, 4, 'sky')                                                   # a pole with a wind bag
    c = l.canvas
    k.tube(c, 5, 9, 2, 58, 'acd', 'K'), g.box(c, 1, 54, 14, 62, 'bde')
    for i in range(20):
        r = 6 - i * .18
        c.fill(lambda x, y, i=i: x == 10 + i and abs(y - 9 - i * .16) <= r + 1, 'K').fill(lambda x, y, i=i: x == 10 + i and abs(y - 9 - i * .16) <= r, 'Y' if i // 4 % 2 == 0 else 'a')
    c.v_line(30, 8, 16, 'K')
    s.thing_on('pole with a wind bag', l, ['floor'] * 4, ['wind'], solid=[[0, 0], [0, 0], [0, 0], [1, 0]], over=3)


def shared(s, bank, look):
    """what every chamber has: the sign one fights on, a column, a door that has opened, a door that is shut"""
    l = s.layer(5, 4, bank)
    c = l.canvas
    for rx, ry, col in ((39, 31, 'K'), (38, 30, 'b'), (34, 26, 'K'), (33, 25, 'd'), (24, 17.6, 'h'), (22, 15.6, 'd')):
        g.oval(c, 39.5, 31.5, rx, ry, col)
    c.rect(7, 30, 72, 33, 'h')
    g.oval(c, 39.5, 31.5, 9, 7.6, 'K'), g.oval(c, 39.5, 31.5, 8, 6.6, 'g')
    k.even(c)
    for y in range(32):
        c.px[63 - y] = c.px[y]
    s.thing_on('sign one fights on', l, ['floor'] * 4, [look], solid=[[0] * 5] * 4, note='5 x 4, walked on')
    l = s.layer(2, 4, bank)
    c = l.canvas
    k.tube(c, 6, 25, 8, 54, 'abccde', 'K'), g.box(c, 2, 0, 29, 9, 'acd'), g.box(c, 2, 51, 29, 62, 'acd'), c.rect(3, 4, 28, 5, 'h').rect(3, 55, 28, 56, 'h')
    s.thing_on('column', l, ['top', 'mid', 'low', 'floor^'], [look], note='2 x 4, before the wall only: its first row stands in the wall\'s first')
    if look in ('', 'ghost'):
        s.thing_on('free column', l, ['floor'] * 4, [look], solid=[[0, 0], [0, 0], [0, 0], [1, 1]], over=3, note='2 x 4, stands anywhere on the floor')
    g.fittings(s, bank, 'acd', 'gbd' if bank == 'ghost' else 'bce', 'abcdK', 'f', looks=[look], far='Kfeh', which=('door',))


def make(general):
    s = g.Great('Fourhalls', COLOURS)
    shade = {'b': 'c', 'c': 'd', 'd': 'e'}
    dark = {'d': 'e', 'e': 'f', 'f': 'K'}
    panel = g.panels('a', 'c', 'e', 'd', 'e', 'K', band='KyYK', cap='KabdK')
    s.mass('steel', 'KdabdeffK'), s.wall('steel', panel, name='polished steel'), s.floor('steel', g.plates('a', 'b', 'c'), {'a': 'c', **shade}, name='polished floor'), s.look('')
    s.mass('rock', 'KdabdeffK', c='N'), s.wall('rock', rock_wall(), c='H', name='split rock with pink veins')
    s.floor('rock', lambda x, y: 'd' if (x * 5 + y * 3) % 31 == 0 or (x, y) in {(4, 5), (5, 5), (6, 6), (12, 12), (13, 11)} else 'b' if (x, y) in {(4, 4), (5, 4), (12, 11), (9, 1)} else 'c', {'b': 'd', 'c': 'd', 'd': 'e'}, c='k', name='rough rock', key='floor k'), s.look('rock', 'H', 'floor k')
    s.mass('ghost', 'KdabdeffK', c='P'), s.wall('ghost', panel, c='V', name='deep violet wall'), s.floor('ghost', g.plates('c', 'd', 'e'), {'c': 'e', **dark}, c='v', name='deep violet floor', key='floor v'), s.look('ghost', 'V', 'floor v')
    s.mass('sky', 'KdabdeffK', c='Q'), s.wall('sky', open_sky(), c='F', name='a low white wall and the sky'), s.floor('sky', g.plates('a', 'b', 'c'), {'a': 'c', **shade}, c='f', name='white stone, high up', key='floor f'), s.look('wind', 'F', 'floor f')

    def air(x, y, d, side, near):
        """the open air round the platform: its north edge shows the platform's side"""
        if side == 'n' and d < 7 and not near & 1:
            return 'KbcdeK'[d] if d < 6 else 'f'
        return 'K' if d == 0 else 'p' if (y, x) in {(5, 3), (5, 4), (5, 5), (5, 6), (6, 1), (6, 2), (6, 3), (6, 4), (6, 5), (6, 6), (6, 7), (6, 8)} else 'q'
    s.area('~', 'open air', 'sky', air, solid=True, key='air')
    cogs(s), crystals(s), candles(s), haunts(s), clouds(s)
    for bank, look in (('steel', ''), ('rock', 'rock'), ('ghost', 'ghost'), ('sky', 'wind')):
        shared(s, bank, look)
    return s, ('The four chambers. Steel: M wall from above, W its face, . floor. Rock: N H k. Ghosts: P V v. Wind: Q F f, and ~ the open air beside the platform (solid). '
               'Faces are 3 rows high; the sign one fights on, the column and the door stand in every look. The way out is `mat`.')
