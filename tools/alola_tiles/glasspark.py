"""AlolaGlassPark: the Conservation Area of AETHER PARADISE, a park under a roof of glass. Walls of panes with the sky behind them, lawn, palms, a pond,
white walkways that cross it between rails.
"""
import math

import greatkit as g
import gymkit as k
import joins
import plants
from aether import WHITE
from build import Layer
from grounds import letter

GENERAL = '182952 b4ff83 83c562 398b31 395200 de9473 6a5a5a a4625a 413931 ffc594 de6a62 cd4152 a4d5c5 73c5a4 41b483 18a46a'.split()
COLOURS = {
    'white': WHITE,
    'leaf': ' '.join('%s %s' % a for a in zip('lLdDoebKprRxXgG', GENERAL[1:])),
    'lawn': 'K 2c5c3c l b4ec94 L 94d47c d 74bc68 D 58a058 f 46874c w 58a8e0 W 7cc8f0 v 4890cc V 3870b0 s c4ecf8 a f4f8fc c ccd8ea y f8e070 p f4a0b4',
    'sky': 'K 34406a a ffffff b eaf0f8 c ccd8ea d a6b6d2 e 7e90b4 s 8cd0f8 S 70bcf0 t b8e8fc T d8f4fc w 4a98dc W 3c80c4 g b8f0fc G 6cc4f0 H 3c82c8',
}


def pane(x, y):
    """one tile of the great window; y counts from the wall's upper edge"""
    if x % 16 in (0, 15):
        return 'e' if x % 16 == 15 else 'K'
    if x % 16 in (1, 14):
        return 'a' if x % 16 == 1 else 'c'
    if y in (15, 16, 17):
        return 'Kab'[y - 15] if y != 15 else 'e'
    if (x + y) % 32 in (6, 7, 8, 9, 12):                       # light on the glass
        return 'T' if y < 28 else 'g'
    return 's' if y < 12 else 't' if y < 24 else 'T' if y < 28 else 'w' if y % 4 or (x + y) % 3 else 'W'


def glass_wall():
    def top(x, y):
        return 'Kaacde'[y] if y < 6 else pane(x, y)

    def low(x, y):
        return pane(x, y + 32) if y < 4 else 'K' if y in (4, 15) else 'a' if y < 7 else 'G' if y == 9 else 'g' if y == 10 else 'd' if y == 14 else 'b'
    return top, lambda x, y: pane(x, y + 16), low


def lawn(x, y):
    n = (x * 7 + y * 13 + (x * y) % 5) % 64
    if (x % 8, y % 8) in ((2, 5), (3, 4), (4, 5)) and (x // 8 + y // 8) % 2:
        return 'd'
    return 'l' if n == 9 else 'L'


def sunlit(x, y, near):
    """lawn in the light of the great window: a soft oval pool, its rim two steps wide"""
    e = joins.far(x, y, near, 15 if near & 5 and near & 10 else 8)[0] - joins.RIM[(x + y) % 16]
    if e < 1 or e < 6 and (x + y) % 2:
        return lawn(x, y)
    if (x % 16, y % 16) in {(4, 5), (5, 5), (4, 6), (12, 11), (13, 11), (12, 12), (9, 2)}:         # what the leaves let through
        return 'L'
    return 's' if (x, y) in {(2, 11), (10, 7)} else 'l'


def pond(x, y, d, side, near):
    d, side = joins.far(x, y, near, 15)
    if d < 0:
        return lawn(x, y)
    if d < 4:                                                                  # a kerb of white stone, round at the corners
        return 'Kac'[int(d)] if d < 3 else 'K'
    if side[:1] == 'n' and d < 9:
        return 'V' if d < 7 or (x + y) % 2 else 'v'
    if d < 5.4:
        return 's' if side[:1] != 'n' else 'v'
    return 's' if y % 8 == 5 and (x + y) % 16 < 4 else 'W' if y % 8 == 6 and (x + y) % 16 in (3, 4, 5) else 'v' if y % 16 == 13 and 8 < x < 13 else 'w'


def deck(x, y, d, side, near):
    """a low white walkway: a lip all round, its front seen in the south"""
    if not near & k.S and y > 9:
        return 'K' if y in (10, 15) else 'd' if y == 14 else 'G' if y == 12 else 'c'
    if d < 3:
        return 'Kab'[d]
    return 'c' if x == 15 or y == 15 else 'a' if x == 0 and y < 8 or y == 0 and x < 8 else 'b'


def railed(x, y, d, side, near):
    """the walkway over the water, a rail of glass on every free side"""
    n, e, s, w = (near & b for b in (k.N, k.E, k.S, k.W))
    for free, u in ((w, x), (e, 15 - x)):
        if not free and u < 6:
            return 'K' if u in (0, 5) else 'a' if u == 1 else 'c' if u == 4 else 'g' if y % 8 < 6 else 'd'
    for free, v in ((n, y), (s, y - 3)):
        if not free and 0 <= v < 12:
            return 'K' if v in (0, 3, 11) else 'a' if v == 1 else 'c' if v == 2 else 'K' if x % 16 in (0, 15) else 'a' if x % 16 in (1, 14) or (x + v) % 9 in (2, 3) else 'g'
    if not s and y == 15:
        return 'K'
    return 'c' if x == 15 or y == 15 else 'a' if x == 0 and y < 8 or y == 0 and x < 8 else 'b'


def bay(s):
    """a great arch of the roof where it comes down to the wall: ribs that spread like a fan, clouds and the sea behind"""
    l = s.layer(6, 3, 'sky')
    c = l.canvas
    c.fill(lambda x, y: y > 3, lambda x, y: 'S' if y < 12 else 's' if y < 24 else 't' if y < 31 else 'T' if y < 34 else 'w' if y % 4 or (x // 5 + y) % 3 else 'W')
    for x, y, r in ((20, 21, 5), (27, 19, 7), (34, 22, 5), (66, 14, 4), (72, 13, 5), (78, 15, 4)):
        g.oval(c, x, y, r * 1.3, r * .7, 'a')
    for r, col in ((47, 'K'), (46, 'a'), (45, 'b'), (44, 'c'), (43, 'K')):
        for a in range(0, 1801):
            x, y = 47.5 + math.cos(math.radians(a / 10)) * (r + .3), 43 - math.sin(math.radians(a / 10)) * (r * .85)
            c.dot(int(x), int(y), col)
    c.fill(lambda x, y: ((x - 47.5) / 47.6) ** 2 + ((43 - y) / 40.4) ** 2 > 1 and y < 43, lambda x, y: 'Kaacdb'[min(y, 5)])
    for a in (30, 60, 90, 120, 150):
        x, y = 47.5 + math.cos(math.radians(a)) * 43, 43 - math.sin(math.radians(a)) * 36.5
        k.line(c, 47.5, 43, x, y, 1.7, 'K'), k.line(c, 47.5, 43, x, y, .9, 'a')
    g.oval(c, 47.5, 43, 13, 10, 'K'), g.oval(c, 47.5, 43, 12, 9, 'a'), g.oval(c, 47.5, 43, 10, 7, 'K'), g.oval(c, 47.5, 43, 9, 6, 'g')
    c.rect(0, 39, 95, 47, 'b').h_line(0, 95, 38, 'K').h_line(0, 95, 39, 'a').h_line(0, 95, 41, 'G').h_line(0, 95, 42, 'g').h_line(0, 95, 46, 'd').h_line(0, 95, 47, 'K')
    s.thing_on('arch of the glass roof', l, ['top', 'mid', 'low'], [''], note='6 x 3, in the wall: set several, one beside the other')


def spring(s):
    """white shells one above the other, water running from each to the next: it stands in the pond"""
    l = s.layer(4, 4, 'white')
    c = l.canvas
    for cy, rx, ry in ((50, 30, 11), (30, 21, 8), (13, 12, 5)):
        c.rect(27, cy - 4, 36, cy + 8, 'd').v_line(26, cy - 4, cy + 8, 'K').v_line(37, cy - 4, cy + 8, 'K')
        g.oval(c, 31.5, cy + 3, rx, ry, 'K'), g.oval(c, 31.5, cy + 2.4, rx - 1, ry - 1, 'c'), g.oval(c, 31.5, cy, rx, ry, 'K'), g.oval(c, 31.5, cy, rx - 1, ry - 1, 'a')
        g.oval(c, 31.5, cy + .5, rx - 3, ry - 3, 'H'), g.oval(c, 31.5, cy + 1, rx - 4, max(1, ry - 4), 'G'), g.oval(c, 27, cy, rx * .4, 1.2, 'g')
    for cy, end, xs in ((14, 28, (22, 40)), (31, 48, (13, 31, 50))):
        for x in xs:
            c.rect(x - 2, cy, x + 2, end, 'g').v_line(x - 2, cy, end, 'G').v_line(x + 1, cy, end, 'a').h_line(x - 4, x + 4, end + 1, 'a')
    c.rect(29, 2, 34, 12, 'g').v_line(31, 1, 12, 'a').v_line(28, 4, 11, 'G').v_line(35, 4, 11, 'G').h_line(26, 37, 13, 'a')
    s.thing_on('spring of white shells', l, ['pond water'] * 4, over=1, solid=[[1] * 4] * 4, note='4 x 4, in the pond')


def make(general):
    s = g.Great('GlassPark', COLOURS)
    s.mass('sky', 'KcbaaabdeK')
    s.wall('sky', glass_wall(), name='panes with the sky and the sea behind them, 3 rows')
    s.floor('lawn', lawn, {'L': 'd', 'l': 'L', 'd': 'D'}, name='lawn', joins='l~wb')
    s.look(''), s.look('sunlit', 'W', 'sunlit')
    s.letters['l'] = letter(s, 'sunlit lawn, 3 wide or more, laid as an oval', 'lawn', s.pal['lawn'][0], sunlit, 0, None, thin=False)
    s.grounds['sunlit'] = s.words(s.letters['l']['blob'][4])
    s.area('~', 'pond', 'lawn', pond, solid=True, behaviour=0x10, key='pond water')
    s.area('w', 'white walkway, 2 wide or more', 'white', deck, joins='b', key='walkway')
    s.area('b', 'walkway between rails, over the pond only, 2 wide or more', 'white', railed, joins='w', key='railed walkway')
    bay(s), spring(s)
    leaf = lambda name, canvas, rows, solid, over: s.thing_on(name, Layer(canvas, 'leaf'), rows, None if name in ('palm', 'leaning palm') else [''], solid=solid, over=over)
    leaf('palm', plants.palm(), ['floor'] * 3, [[0] * 3, [0] * 3, [0, 1, 0]], 2)
    leaf('leaning palm', plants.palm(6, 64), ['floor'] * 4, [[0] * 3] * 3 + [[0, 1, 0]], 3)
    leaf('long leaves', plants.leafy(), ['floor'] * 2, [[0], [1]], 1)
    leaf('hibiscus', plants.hibiscus(), ['floor'], [[1]], 0)
    leaf('fern', plants.fern(), ['floor'], [[1]], 0)
    leaf('white blossom tree', plants.plumeria(), ['floor'] * 2, [[0, 0], [1, 1]], 1)
    l = s.layer(3, 2, 'leaf')
    plants.clump(l.canvas, 13, 17, 13, 11), plants.clump(l.canvas, 35, 18, 12, 10), plants.clump(l.canvas, 24, 21, 14, 9), plants.ring(l.canvas, 'D')
    for x, y in ((9, 11), (20, 18), (34, 12), (40, 20), (28, 24), (8, 21)):
        l.canvas.art(x - 1, y - 1, [' RR ', 'RrrR', 'RroR', ' RR '])
    s.thing_on('bank of hibiscus', l, ['floor'] * 2, [''], solid=[[1] * 3] * 2)
    for name, marks in (('tuft of grass', ((3, 9, 0), (10, 5, 0), (8, 13, 0))), ('white clover', ((4, 4, 1), (11, 8, 1), (5, 12, 1))), ('fallen petals', ((3, 5, 2), (10, 3, 2), (7, 9, 2), (12, 13, 2), (3, 13, 2)))):
        l = s.layer(1, 1, 'lawn')
        for x, y, kind in marks:
            l.canvas.art(x - 2, y - 3, (['  l  ', 'D l D', 'DDdDD', ' DfD '], [' a a ', 'aacaa', ' aya ', ' DfD '], ['    ', ' pa ', 'ppa ', ' D  '])[kind])
        s.thing_on(name, l, ['floor'], [''], solid=[[0]], note='walked on')
    for name, spots in (('water lilies', ((5, 6, 1), (11, 11, 0))), ('lily leaves', ((9, 5, 0), (4, 11, 0)))):
        l = s.layer(1, 1, 'leaf')
        for x, y, bloom in spots:
            g.oval(l.canvas, x, y, 5, 3.4, 'D'), g.oval(l.canvas, x, y - .4, 4, 2.5, 'L'), k.line(l.canvas, x, y, x + 5, y - 2, .5, 'D')
            bloom and l.canvas.art(x - 2, y - 4, [' p p ', 'pRpRp', ' pop '])
        s.thing_on(name, l, ['pond water'])
    l = s.layer(2, 1, 'white')
    c = l.canvas
    for i in range(4):
        c.rect(0, i * 4, 31, i * 4 + 2, 'abbc'[i]).h_line(0, 31, i * 4 + 3, 'e')
    c.v_line(0, 0, 15, 'K').v_line(31, 0, 15, 'K')
    s.thing_on('steps to a walkway', l, ['floor'], [''], solid=[[0, 0]], note='2 x 1, in the row below a walkway')
    l = s.layer(2, 1, 'white')
    c = l.canvas
    g.oval(c, 15.5, 9, 15, 6, 'K'), g.oval(c, 15.5, 8.4, 14, 5, 'c'), g.oval(c, 15.5, 7, 13, 4, 'K'), g.oval(c, 15.5, 7.4, 12, 3.2, 'y')
    for i, x in enumerate((7, 12, 17, 22)):
        c.rect(x, 5 + i % 2, x + 2, 7 + i % 2, 'rYnr'[i])
    s.thing_on('dish of food', l, ['floor'])
    l = s.layer(3, 1, 'white')
    c = l.canvas
    g.block(c, 0, 2, 47, 14, 'aa', 'bcd', 5), c.h_line(3, 44, 6, 'c')
    s.thing_on('white bench', l, ['floor'], [''], solid=[[0] * 3], note='sat on')
    l = s.layer(1, 2, 'white')
    c = l.canvas
    g.box(c, 6, 14, 10, 28, 'acd'), c.box(1, 3, 14, 15, 'K', 'a').rect(3, 5, 12, 13, 'H').art(5, 6, [' nn ', 'nnnn', ' nn ', '  y ', '  y '])
    s.thing_on('sign with a leaf', l, ['floor'] * 2, [''], solid=[[0], [1]], over=1)
    g.fittings(s, 'sky', 'abd', 'bcd', 'abcde', 'W', looks=[''], far='WHG', which=('door',))
    return s, ('The park under glass. M the wall from above, W the panes (3 rows) with the sky behind them, . lawn, l sunlit lawn, ~ the pond, w a low white walkway, b the same between rails (only over the '
               'pond; it runs on into w). The way out is `mat`, whose first row wants a w.')
