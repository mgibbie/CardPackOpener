"""KalosGymice: the gym of SNOWBELLE. Round floors of coloured ice hang over a blue deep and turn a quarter when their switch is trodden on."""
import math

import gymkit as k
from grounds import E, N, S, W, cut_corner, depth, letter
from gymrink import track

FLOOR = 'K 203058 a ffffff b %s c %s d %s e %s f %s g a8c0e0 h 7088b8 i 485890 v 284078 V 304c88 y f8e888'
PALETTES = {
    'hall': 'K 203058 a ffffff b e0f0ff c b8d8f8 d 88b0e0 e 6088c0 f 406098 g 304878 v 284078 V 304c88 s d8e4f8 S b8cce8 t 98b0d8 T 7890c0 w f0f8ff',
    'pink': FLOOR % ('ffe0f0', 'ffb0d0', 'f07cb0', 'c05088', '883868'),
    'blue': FLOOR % ('d0f0ff', '90d0ff', '50a0f0', '3070c8', '284c98'),
    'gold': FLOOR % ('fff8c8', 'f8e078', 'e8b840', 'b88030', '805828'),
    'green': FLOOR % ('d8ffd8', '98eca0', '50c878', '309060', '286050'),
    'gear': 'K 203050 a ffffff b d0e8ff c 98c0f0 d 6088c8 e 405898 r f07060 R b04050 y f8e070 o f0a040 n 98a0b0 N 586078 g 509878 G 306058 w b08058',
}
COLOURS = ('pink', 'blue', 'gold', 'green')


def deep(x, y):
    """cold mist far below"""
    return 'V' if y % 16 in (3, 4) and x % 16 in (4, 5, 6, 7, 8, 9) or y % 16 == 11 and x % 16 in (0, 1, 2, 13, 14, 15) else 'v'


def slabs(x, y):
    """floor of frosted slabs"""
    if x == 15 or y == 15:
        return 't'
    if x == 0 or y == 0:
        return 'w'
    return 'w' if (x, y) in ((4, 5), (5, 4), (6, 3), (10, 11), (11, 10)) else 's'


def shelf(x, y, near):
    """a shelf of ice over the deep: snow along its rim, and its broken foot below"""
    if not near & S and y >= 10:
        side = not near & W and x == 0 or not near & E and x == 15
        long = (12, 13, 14, 15, 14, 12, 11, 12, 13, 15, 14, 13, 12, 11, 12, 13)[x]
        return 'K' if side and y < long or y == long else deep(x, y) if y > long else 'K' if y == 10 else 'd' if (x % 5 == 2) else 'e'
    y2 = y if near & S else y + 6
    d, _ = depth(x, y2, near)
    if d == 0:
        return 'K'
    return 'a' if d in (1, 2) else 'c' if d == 3 else slabs(x, y)


def brick(x, y):
    """one course of ice blocks, 8 high"""
    c, r = (x + (8 if y // 8 % 2 else 0)) % 16, y % 8
    return 'e' if r == 7 or c == 15 else 'a' if r == 0 and c < 9 or c == 0 and r < 4 else 'b' if r < 3 and c < 12 else 'c' if r < 6 else 'd'


def icicle(x, y):
    """0 behind, 1 its dark rim, 2 its lit side, 3 its shaded side"""
    tip, q = (13, 9)[x // 8], x % 8
    half = 3.6 * (tip - y) / (tip - 4)
    return 0 if half <= 0 or abs(q - 3.5) > half + 1 else 1 if abs(q - 3.5) > half else 2 if q < 4 else 3


def beam(x, y, near):
    """a beam of the great frames, 1 wide"""
    ns, ew = near & (N | S), near & (E | W)
    corner = ns and ew or not ns and not ew
    if corner:
        r = max(abs(x - 7.5), abs(y - 7.5))
        if r < 7:
            return 'K' if r > 6 else 'a' if (x < 3 or y < 3) and x + y < 15 else 'f' if x > 12 or y > 12 else 'K' if math.hypot(x - 7.5, y - 7.5) < 2.2 and x + y > 15 else 'c' if math.hypot(x - 7.5, y - 7.5) < 2.2 else 'e'
    across = (near & W and x < 8 or near & E and x > 7) if corner else ew
    up = (near & N and y < 8 or near & S and y > 7) if corner else ns
    if across and 3 <= y <= 12:
        return 'K' if y in (3, 12) else 'a' if y == 4 else 'c' if y == 5 else 'f' if y > 9 else 'c' if x % 8 == 3 and y == 7 else 'e'
    if up and 3 <= x <= 12:
        return 'K' if x in (3, 12) else 'a' if x == 4 else 'c' if x == 5 else 'f' if x > 9 else 'c' if y % 8 == 3 and x == 7 else 'e'
    return deep(x, y)


def make(general):
    s = k.Hall('Gymice', PALETTES)
    s.mass('hall', 'KdbaaawbcdefgK')
    s.wall('hall', (lambda x, y: 'K' if y == 0 else 'a' if y < 5 else 'c' if y == 5 else (brick(x, y), 'f', 'a', 'c')[icicle(x, y)],
                    brick,
                    lambda x, y: 'K' if y == 15 else 'a' if y > 12 - (x % 16 in range(3, 8)) - (x % 16 in range(11, 14)) else 'c' if y > 11 - (x % 16 in range(3, 8)) - (x % 16 in range(11, 14)) else brick(x, y)))
    s.floor('hall', slabs, {'s': 'S', 'w': 's', 't': 'T'}, name='frosted floor, by the walls', joins='.', deep=(8, 6))
    s.letters['f'] = {**s.letters.pop('.'), 'joins': '.'}
    s.letters['.'] = letter(s, 'shelf of ice over the deep, 1 wide or more', 'hall', s.pal['hall'][0], shelf, ground=None, joins='f')
    s.grounds['shelf'] = s.words(s.letters['.']['blob'][4])
    s.letters['q'] = {'name': 'the blue deep, not walked', 'solid': True, 'fill': [s.paint('hall', deep)]}
    s.grounds['deep'] = s.words(s.letters['q']['fill'][0])
    s.letters['x'] = {**track(s, 'beam of a great frame over the deep, 1 wide', 'hall', beam), 'solid': True}
    s.letters['i'] = letter(s, 'smooth ice one slides on, 2 wide or more', 'hall', s.pal['hall'][0], smooth, 0x20, None)
    dials(s)
    furniture(s)
    return s, ('The gym of SNOWBELLE. M the wall from above, W its face (2 or 3 rows), f the floor by the walls, . a shelf of ice over the deep (1 wide or more; its rim is drawn against everything but f), q the deep, '
               'x the beams of the great frames, i smooth ice (slides). A turning floor is 5 x 5 on q and joins the shelves at the middle of two of its sides: put "lies across" or "stands upright", and let the switch change one '
               'into the other with setmetatile (both have the same outline).')


def smooth(x, y, near):
    if cut_corner(x, y, near, 3):
        return 't'
    d, _ = depth(x, y, near)
    return 'e' if d == 0 else 'a' if d == 1 else 'a' if (x + y) % 16 in (6, 7) and 3 < x < 12 else 'b' if (x + y) % 16 == 9 and 5 < x < 13 else 'c'


def dials(s):
    m = 39.5

    def turning(bank, upright):
        l = s.layer(5, 5, bank)
        c = l.canvas
        for r, a in ((39.6, 'K'), (38.4, 'a'), (37, 'g'), (34, 'h'), (32.4, 'K')):
            k.ellipse(c, m, m, r, r, a)
        k.ellipse(c, m, m, 31.4, 31.4, lambda dx, dy, d: 'V' if d > .93 else 'v')
        for i in range(16):                               # teeth of the ring
            t = math.pi * (i + .5) / 8
            k.ellipse(c, m + 35.4 * math.cos(t), m + 35.4 * math.sin(t), 1.6, 1.6, 'd')
        for i in range(4):                                # stays from the hub to the ring
            t = math.pi * (i + .5) / 2
            k.line(c, m, m, m + 32 * math.cos(t), m + 32 * math.sin(t), 2.4, lambda d: 'K' if d > 1.5 else 'h')

        def lane(u, w):                                   # u along, w across
            q = abs(w - m)
            if q > 8:
                return None
            if q > 7:
                return 'K'
            if q > 6:
                return 'a'
            if q > 5:
                return 'b'
            v = abs(abs(u - m) - 26) + q
            return 'e' if 3 < v < 4.6 else 'b' if v <= 3 else 'd' if (u % 16 in (0, 15)) else 'c'
        for y in range(80):
            for x in range(80):
                a = lane(y, x) if upright else lane(x, y)
                if a:
                    c.dot(x, y, a)
        for r, a in ((15, 'K'), (13.8, 'a'), (12.6, 'c'), (10.4, 'e'), (9.2, 'd')):
            k.ellipse(c, m, m, r, r, a)
        for i in range(4):                                # a snow crystal in the hub
            t = math.pi * i / 4
            k.line(c, m - 7 * math.cos(t), m - 7 * math.sin(t), m + 7 * math.cos(t), m + 7 * math.sin(t), .7, 'a')
        k.ellipse(c, m, m, 2.4, 2.4, 'a')
        k.even(c)
        c.px[40:] = c.px[:40][::-1]
        return l
    for colour in COLOURS:
        for upright in (0, 1):
            solid = [[0 if (x == 2 if upright else y == 2) else 1 for x in range(5)] for y in range(5)]
            s.put('%s floor, %s' % (colour, 'stands upright' if upright else 'lies across'), turning(colour, upright), ('deep',) * 5, solid, note='5 x 5 on q; walked along its lane only')
        for pressed in (0, 1):
            l = s.layer(1, 1, colour)
            c = l.canvas
            k.ellipse(c, 7.5, 9, 7.4, 6.4, 'K'), k.ellipse(c, 7.5, 8.6, 6.2, 5.2, 'g')
            if pressed:
                k.ellipse(c, 7.5, 9, 4.6, 3.6, 'f'), k.ellipse(c, 7.5, 9.4, 3.6, 2.6, 'e')
            else:
                k.ellipse(c, 7.5, 8, 5, 4.6, 'K'), k.ellipse(c, 7.5, 7, 4.4, 4, 'd'), k.ellipse(c, 7, 6.4, 3, 2.6, 'c'), c.rect(5, 4, 6, 5, 'a')
            s.put('%s switch%s' % (colour, ', trodden on' if pressed else ''), l, ('shelf',), [[0]], note='on .; the script turns the floors of its colour')


def furniture(s):
    k.statue(s, 'gear', 'abcd', 'bcd', 'K')
    k.dais(s, 'gear', 'abc', 'bb', 'cde', 'K')
    l = s.layer(2, 3, 'gear')                             # a tall crystal
    c = l.canvas
    for pts, lit, dark, mid in (([(3, 45), (1, 26), (6, 17), (12, 25), (13, 45)], 'b', 'c', 7), ([(18, 45), (19, 24), (25, 14), (30, 24), (28, 45)], 'b', 'd', 24), ([(7, 46), (7, 12), (15, 1), (23, 12), (23, 46)], 'a', 'c', 14)):
        k.polygon(c, pts, 'K')
        cx, cy = sum(p[0] for p in pts) / 5, sum(p[1] for p in pts) / 5
        inner = [(p[0] + (1.6 if p[0] < cx else -1.6), p[1] + (2 if p[1] < cy else -1)) for p in pts]
        k.polygon(c, inner, lambda x, y: lit if x < mid - 2 else 'b' if x < mid + 2 else dark if x < mid + 6 else 'd')
    c.v_line(11, 14, 40, 'a')
    s.put('great crystal', l, ('floor',) * 3, [[0, 0], [1, 1], [1, 1]], over=1, shadow=[(5, 43, 31, 46)])
    l = s.layer(1, 1, 'gear')
    c = l.canvas
    k.polygon(c, [(1, 14), (2, 6), (6, 1), (11, 5), (14, 9), (14, 14)], 'K'), k.polygon(c, [(3, 13), (3, 7), (6, 3), (10, 7), (12, 10), (12, 13)], lambda x, y: 'a' if x < 6 else 'b' if x < 8 else 'c')
    s.put('small crystal', l, ('floor',), shadow=[(3, 13, 15, 15)])
    l = s.layer(2, 3, 'gear')                             # a flower that froze in a block of ice
    c = l.canvas
    k.slab(c, 1, 40, 30, 46, 'n', 'N', 'N', 'K')
    c.box(3, 3, 28, 40, 'K', 'c').rect(4, 4, 27, 8, 'a').rect(4, 9, 23, 39, 'b').v_line(24, 9, 39, 'd').h_line(4, 27, 9, 'c')
    k.line(c, 14, 37, 14, 24, 1, 'g'), k.ellipse(c, 10, 32, 3, 1.6, 'g'), k.ellipse(c, 18, 30, 3, 1.6, 'G')
    for i in range(5):
        k.ellipse(c, 14 + 4.4 * math.sin(i * math.tau / 5), 20 - 4.4 * math.cos(i * math.tau / 5), 3.2, 3.2, 'R' if i in (1, 2) else 'r')
    k.ellipse(c, 14, 20, 2.2, 2.2, 'y')
    k.line(c, 6, 20, 11, 11, .9, 'a'), k.line(c, 17, 37, 22, 28, .9, 'a')
    s.put('flower in a block of ice', l, ('floor',) * 3, [[0, 0], [1, 1], [1, 1]], over=1, shadow=[(4, 44, 31, 47)])
    l = s.layer(1, 2, 'gear')                             # a fire basket: the only warm thing here
    c = l.canvas
    c.box(6, 18, 9, 28, 'K', 'N')
    k.ellipse(c, 7.5, 29, 5.4, 2, 'K')
    c.fill(lambda x, y: 13 <= y <= 20 and abs(x - 7.5) < 7.6 - (y - 13) * .5, 'K').fill(lambda x, y: 14 <= y <= 19 and abs(x - 7.5) < 6.4 - (y - 13) * .5, 'n')
    k.polygon(c, [(2, 14), (3, 7), (5, 9), (7, 0), (10, 7), (12, 5), (13, 14)], 'r'), k.polygon(c, [(4, 14), (5, 10), (7, 4), (9, 9), (11, 9), (11, 14)], 'o'), k.polygon(c, [(6, 14), (7, 8), (9, 14)], 'y')
    s.put('fire basket', l, ('floor', 'floor'), [[0], [1]], over=1, shadow=[(3, 28, 14, 31)])
    l = s.layer(2, 3, 'gear')                             # a fir under snow
    c = l.canvas
    c.box(13, 38, 18, 44, 'K', 'w')
    for y0, y1, half in ((22, 40, 15), (11, 28, 12), (1, 16, 8)):
        k.polygon(c, [(15.5, y0), (15.5 + half, y1), (15.5 - half, y1)], 'K')
        k.polygon(c, [(15.5, y0 + 2), (15.5 + half - 2, y1 - 1), (15.5 - half + 2, y1 - 1)], lambda x, y: 'a' if y < y0 + (y1 - y0) * .55 + (x % 4) else 'g' if x < 16 else 'G')
    s.put('fir under snow', l, ('floor',) * 3, [[0, 0], [1, 1], [1, 1]], over=1, shadow=[(5, 41, 29, 45)])
    l = s.layer(2, 1, 'gear')
    c = l.canvas
    k.ball(c, 10, 10, 8, 'aabc', 'K', .7), k.ball(c, 21, 11, 8, 'aabc', 'K', .5)
    s.put('heap of snow', l, ('floor',), shadow=[(4, 13, 31, 15)])
