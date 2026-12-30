"""KalosGymweb: the gym of SANTALUNE. A gallery of photographs, and below it a web as big as the hall."""
import math

import gymkit as k
from build import Layer
from grounds import depth, fence, letter

PALETTES = {
    'hall': 'K 4a3a42 a fffbe8 b f0e8cc c d8cca8 d b0a080 r c87850 R 9a5040 q 703838 f f0cc90 F e0b478 g c49460 G 9c7050 h 80584c s 98a8a0 S 607080',
    'photo': 'K 3c3048 y f8d868 Y d09838 o 885830 a f8f8f0 b a8d8f0 B 58a0d8 g a0d870 G 509858 p f8a8b8 P d85878 v 8868b8 V 483878 w c8c8d0 r f08038',
    'web': 'K 141830 k 1c2444 n 283458 N 38486c m 5c7090 s 8ca4bc S b8ccd8 a e8f4f8 * ffffff',
    'gear': 'K 303040 a f8f8f8 b d0d8e0 c 98a0b8 d 606880 y f8e070 Y d8a030 o 906030 r e86050 R a83848 g 90c878 G 488860 t f0d8a8 T c8a070 e 804830',
}
WEB = 17                                       # tiles across
RINGS = ((8, 56), (5, 40), (2, 8))             # the walked ones: tiles from the middle, half a straight side in pixels


def planks(x, y):
    """boards as long as the hall, a joint here and there"""
    row = y // 5 if y < 15 else 2
    return 'g' if y in (4, 9, 15) or x == (3, 99, 11)[row] else 'F' if row == 1 else 'f'


def wall_top(x, y):
    return 'K' if y == 0 else 'r' if y < 3 else 'R' if y == 3 else 'K' if y == 4 else 'd' if y == 5 else 'c' if y == 6 else 'b' if x % 16 in (0, 1) else 'a'


def wall_mid(x, y):
    return 'b' if x % 16 in (0, 1) else 'a'


def wall_low(x, y):
    if y < 8:
        return wall_mid(x, y)
    return 'c' if y == 8 else 'R' if y == 9 else 'r' if y == 10 else 'K' if y in (11, 15) else 'h' if x % 16 in (0,) else 'q'


def framed(w, h):
    """a gold frame with a white mount, w and h in pixels, in the middle of its tiles"""
    c = k.Canvas(w * 16, h * 16, k.palette(PALETTES['photo'])[0])
    c.box(1, 3, w * 16 - 2, h * 16 - 8, 'K', 'Y')
    c.h_line(2, w * 16 - 3, 4, 'y').v_line(2, 4, h * 16 - 9, 'y').h_line(3, w * 16 - 3, h * 16 - 9, 'o').v_line(w * 16 - 3, 5, h * 16 - 9, 'o')
    c.box(4, 6, w * 16 - 5, h * 16 - 11, 'K', 'a')
    return c


def butterfly(c, cx, cy, s, light, body, edge):
    for m in (-1, 1):
        k.ellipse(c, cx + m * 4.6 * s, cy - 2.6 * s, 4.4 * s, 3.8 * s, lambda dx, dy, d: edge if d > .8 else body if d > .45 else light)
        k.ellipse(c, cx + m * 3.6 * s, cy + 3.2 * s, 3.0 * s, 2.9 * s, lambda dx, dy, d: edge if d > .74 else body)
        k.line(c, cx, cy - 3 * s, cx + m * 2.4 * s, cy - 7 * s, .4, edge)
    return k.line(c, cx, cy - 3 * s, cx, cy + 4 * s, .7 * s, edge)


def photos():
    """the pictures on the wall, each 2 by 2; the last is a wide one"""
    out = {}
    c = framed(2, 2)
    c.rect(5, 7, 26, 20, 'g').rect(5, 7, 26, 11, 'b')
    c.fill(lambda x, y: (x * 5 + y * 3) % 11 == 0 and y > 12, 'G', (5, 7, 26, 20))
    out['photograph, a butterfly'] = butterfly(c, 15.5, 14, 1.05, 'y', 'r', 'K')
    c = framed(2, 2)
    c.rect(5, 7, 26, 20, 'V')
    for i in range(8):
        t = i * math.pi / 4 + .2
        k.line(c, 15.5, 13.5, 15.5 + 13 * math.cos(t), 13.5 + 13 * math.sin(t), .5, 'v')
    for r in (3, 6, 9):
        c.fill(lambda x, y: abs(math.hypot(x - 15.5, y - 13.5) - r) < .5, 'w', (5, 7, 26, 20))
    out['photograph, dew on a web'] = c.dot(20, 9, 'a').dot(10, 17, 'a').dot(21, 17, 'b').dot(12, 8, 'b').rect(15, 13, 16, 14, 'P')
    c = framed(2, 2)
    c.rect(5, 7, 26, 20, 'y').rect(5, 16, 26, 20, 'r')
    k.ellipse(c, 15.5, 14.5, 7, 5.4, lambda dx, dy, d: 'K' if d > .84 else 'b' if dx + dy < -4 else 'B' if abs(dx) > .6 else 'V')
    out['photograph, a beetle'] = c.rect(13, 7, 18, 10, 'V').h_line(14, 17, 8, 'v').dot(11, 7, 'K').dot(20, 7, 'K')
    c = framed(2, 2)
    c.rect(5, 7, 26, 20, 'b').rect(5, 17, 26, 20, 'G')
    for x, y, r in ((9, 12, 3.6), (16, 14, 3.9), (22, 11, 3.6)):
        c.v_line(x, y, 19, 'G')
        k.ellipse(c, x, y, r, r, lambda dx, dy, d: 'y' if d < .35 else 'P' if d > .85 else 'p')
    out['photograph, flowers'] = c
    for name, c in out.items():                     # the paper ends inside its frame
        inner, frame = c.px[7:21, 5:27].copy(), framed(2, 2)
        frame.px[7:21, 5:27] = inner
        c.px = frame.px
    return out


def panorama():
    """a lake in the evening with a big butterfly, 4 wide"""
    c = framed(4, 2)
    c.rect(5, 7, 58, 20, 'p').rect(5, 7, 58, 9, 'v').rect(5, 15, 58, 20, 'B')
    c.fill(lambda x, y: y > 14 - 5 * abs(math.sin(x / 9.0)) and y < 15, 'V', (5, 7, 58, 20))
    c.fill(lambda x, y: (x * 3 + y * 7) % 13 < 3 and y % 2 == 0, 'b', (5, 16, 58, 20))
    k.ellipse(c, 14, 12, 3, 3, 'y')
    butterfly(c, 40, 14, .9, 'a', 'y', 'K')
    whole = framed(4, 2)
    whole.px[7:21, 5:59] = c.px[7:21, 5:59]
    return whole


def thread(d, along=2):
    """a cord of three strands: its light runs across it aslant"""
    if d >= 4.6:
        return 'm'
    return 's' if d > 3.6 else 'S' if (along + d) % 4 < 1.2 or d > 2.6 else 'a' if d > 1 else '*'


def web():
    """the web itself: (canvas, tiles one can walk on). A quarter is drawn, the rest is its mirror."""
    n = WEB * 16
    c, m = k.Canvas(n, n, k.palette(PALETTES['web'])[0]), n / 2 - .5
    walk = k.Canvas(n, n, c.letters)
    for i in (1, 3):                                 # the thin ones first: spokes, then rings that sag towards the middle
        t = i * math.pi / 8
        k.line(c, 0, 0, 126 * math.cos(t), 126 * math.sin(t), .6, 'N')
    for r in (60, 108):
        c.fill(lambda x, y: abs(math.hypot(x, y) * (1 + .07 * abs(math.sin(8 * math.atan2(y, x)))) - r) < .62, 'N', (0, 0, n // 2, n // 2))
    k.line(c, 0, 0, 100, 100, 1.2, lambda d: 's' if d < .8 else 'N')
    lines = [(0, 0, 128, 0, 0), (0, 0, 0, 128, 0)]
    for r, a in RINGS:
        r *= 16
        lines += [(0, r, a, r, 0), (r, 0, r, a, 0), (a, r, r, a, 3.4)]
    best = {}
    for x0, y0, x1, y1, sag in lines:
        q = math.hypot(x1 - x0, y1 - y0)
        ux, uy = (x1 - x0) / q, (y1 - y0) / q
        side = -1 if ux * y0 - uy * x0 > 0 else 1     # towards the middle
        for y in range(0, n // 2):
            for x in range(0, n // 2):
                t = max(0, min(q, (x - x0) * ux + (y - y0) * uy))
                bow = side * sag * math.sin(math.pi * t / q)
                d = math.hypot(x - x0 - t * ux + bow * uy, y - y0 - t * uy - bow * ux) / (1.3 if sag else 1)      # aslant it is thicker: nobody stands beside it
                if d < 5.6 and d < best.get((x, y), (9, 0))[0]:
                    best[x, y] = d, t * (1.061 if sag else 1)
    for (x, y), (d, t) in best.items():
        c.dot(x, y, thread(d, t))
        walk.dot(x, y, 'a')
    for r, a in RINGS + ((0, 0),):                   # a knot where two threads meet
        r *= 16
        for x, y in ((0, r), (r, 0)):
            k.ellipse(c, x - .5, y - .5, 7, 7, lambda dx, dy, d: 'm' if d > .86 else 's' if d > .7 else 'S' if d > .55 or abs(abs(dx) - abs(dy)) < 1.2 else '*')
    for t in (c, walk):
        h = n // 2
        q = t.px[:h, :h].copy()
        t.px[h:, h:], t.px[h:, :h], t.px[:h, h:], t.px[:h, :h] = q, q[:, ::-1], q[::-1], q[::-1, ::-1]
    ok = {(x, y) for y in range(WEB) for x in range(WEB) if (walk.px[y * 16:y * 16 + 16, x * 16:x * 16 + 16] > 0).mean() > .2}
    return c, ok


def cut(c, ok, x, y, across):
    """a thread that has snapped: its ends hang in the tile"""
    a, b = x * 16, y * 16
    c.rect(a, b, a + 15, b + 15, 0)
    for i in range(16):
        d = min(i, 15 - i)
        for j in range(16):
            r = abs(j - 7.5) + max(0, d - 1)
            if d < 5 and r < 5.4 and (j % 3 != 1 or d < 2):
                c.dot(a + (i if across else j), b + (j if across else i), thread(r, i))
    ok.discard((x, y))


def pole(s, foot):
    """the pole that leads down, and where it ends below"""
    l = s.layer(3, 3, 'gear')
    c = l.canvas
    if foot:
        k.ellipse(c, 23.5, 33, 22, 13, lambda dx, dy, d: 'K' if d > .95 else 'R' if d > .86 else 'r' if d > .62 else 't' if d > .52 else 'r')
    else:
        k.ellipse(c, 23.5, 33, 22.5, 14, lambda dx, dy, d: 'K' if d > .95 else 'Y' if d > .9 or dy > 5 and d > .84 else 'y' if d > .78 else 'o' if d > .73 else 'K')
        c.fill(lambda x, y: ((x - 23.5) / 15.5) ** 2 + ((y - 35) / 7.5) ** 2 < 1, 'd').fill(lambda x, y: ((x - 23.5) / 13) ** 2 + ((y - 37) / 6) ** 2 < 1, 'K')
    k.tube(c, 20, 27, 0, 39 if not foot else 36, 'yYYo', 'K')
    c.v_line(22, 0, 35, 'a')
    if foot:
        c.box(17, 34, 30, 38, 'K', 'Y').h_line(18, 29, 35, 'y')
    g = 'deck' if foot else 'floor'
    s.put('foot of the pole' if foot else 'pole down', l, [g] * 3, [[1, 1, 1], [0, 0, 0], [0, 0, 0]] if foot else [[0, 0, 0], [1, 0, 1], [1, 0, 1]], over=1,
          door=(1, 1), behaviour={(1, 1): 0x60}, note='the tile of the door is the pole itself')


def make(general):
    s = k.Hall('Gymweb', PALETTES)
    s.mass('hall', 'KrrRKddccK')
    s.wall('hall', (wall_top, wall_mid, wall_low))
    s.floor('hall', planks, {'f': 'F', 'F': 'g', 'g': 'G'}, name='floor of honey-coloured boards', joins='=', deep=(8, 6))
    # the hall below: nothing, and a deck of boards that hangs over it
    s.letters['v'] = {'name': 'the dark below the web, solid', 'solid': True, 'fill': [s.paint('web', lambda x, y: 'k' if (x + y) % 16 in (0, 1) and x % 16 in (4, 5, 6) else 'K')]}
    s.grounds['void'] = s.words(s.letters['v']['fill'][0])
    s.wall('web', (lambda x, y: 'K' if y in (0, 5) else 'm' if y < 2 else 'N' if y < 5 else 'n' if x % 16 == 0 else 'k' if y > 6 else 'K', lambda x, y: 'n' if x % 16 == 0 else 'k',
                   lambda x, y: 'K' if (x + y * 3) % 7 < (y - 8) * .7 else 'n' if x % 16 == 0 else 'k'), c='D', name='the dark hall\'s wall; its foot is lost in the dark')
    s.letters['N'] = letter(s, 'the dark hall\'s wall from above', 'web', s.pal['web'][0], lambda x, y, near: dict(enumerate('KmmNNKnkkK')).get(depth(x, y, near)[0]), ground='black', solid=True, joins='X')

    def deck(x, y, near):
        d, side = depth(x, y, near)
        if not near & 4 and y > 9:
            return 'K' if y in (10, 15) else 'h' if y == 11 or x % 8 == 0 else 'G'
        return 'K' if d == 0 else 'r' if d == 1 else 'R' if d == 2 else planks(x, y)
    s.letters['b'] = letter(s, 'deck of boards that hangs in the dark hall', 'hall', s.pal['hall'][0], deck, ground=None)
    s.grounds['deck'] = s.words(s.letters['b']['blob'][4])
    s.grounds['deck^'] = s.words(s.letters['b']['blob'][1])
    s.floors['deck'] = 'hall', planks, {'f': 'F', 'F': 'g', 'g': 'G'}, (8, 6)

    def strand(near):
        c, best = s.canvas(1, 1, 'web'), {}
        for bit, ux, uy in ((1, 0, -1), (2, 1, 0), (4, 0, 1), (8, -1, 0)):
            for y in range(16 if near & bit else 0):
                for x in range(16):
                    t = max(0, (x - 7.5) * ux + (y - 7.5) * uy)
                    d = math.hypot(x - 7.5 - t * ux, y - 7.5 - t * uy)
                    if d < best.get((x, y), (5.6, 0))[0]:
                        best[x, y] = d, t
        for (x, y), (d, t) in best.items():
            c.dot(x, y, thread(d, t))
        if near not in (5, 10, 1, 2, 4, 8):
            k.ellipse(c, 7.5, 7.5, 7, 7, lambda dx, dy, d: 'm' if d > .86 else 's' if d > .7 else 'S' if d > .55 or abs(abs(dx) - abs(dy)) < 1.2 else '*')
        return c
    s.letters['t'] = fence(s, 'web', strand, 'a thick thread, walked on', 'void', solid=False)
    for name, key in (('thread, across', 'EW'), ('thread, upright', 'NS'), ('thread, a knot', 'NESW')):
        s.things[name] = {'ids': [[s.letters['t']['mask'][key]]], 'solid': [[0]], 'note': 'where t meets the great web, whose tiles it does not see'}
    c, ok = web()
    for x, y, across in ((8, 5, False), (4, 8, True), (11, 8, True), (6, 16, True), (10, 0, True), (8, 14, False)):
        cut(c, ok, x, y, across)
    for x in range(64, 82):                          # the way on: from the foot of the pole into the lower left corner
        for y in range(256, 272):
            d = abs(y - 263.5)
            if d < 5.6 and (x < 80 or not c.get(x, y)):
                c.dot(x, y, thread(d, x % 16))
    ids, solid = [], []
    for y in range(WEB):
        ids.append([s.cell([Layer(c, 'web')], x, y, s.grounds['void']) for x in range(WEB)])
        solid.append([0 if (x, y) in ok else 1 for x in range(WEB)])
    s.things['great web'] = {'ids': ids, 'solid': solid, 'note': 'on v. The thick threads are walked, six are cut; letter t goes on from the middle of its four sides, "thread, across" from its lower left corner'}

    for name, across in (('anchor thread, across', True), ('anchor thread, upright', False)):
        c = s.canvas(1, 1, 'web')
        for i in range(16):
            for j in (6, 7, 8, 9):
                c.dot(i if across else j, j if across else i, 'N' if j in (6, 9) else 's' if (i + j) % 4 else 'S')
        s.things[name] = {'ids': [[s.cell([Layer(c, 'web')], 0, 0, s.grounds['void'])]], 'solid': [[1]], 'note': 'thin, solid: from the web to a wall, so that it hangs on something'}

    # the gallery
    for name, c in photos().items():
        s.put(name, Layer(c, 'photo'), ('top', 'low'))
    s.put('photograph, a lake at evening', Layer(panorama(), 'photo'), ('top', 'low'))
    pole(s, False), pole(s, True)
    l = s.layer(3, 2, 'gear')                       # the desk one passes on the way in
    k.slab(l.canvas, 0, 2, 47, 28, 'a', 't', 'T', 'K')
    l.canvas.box(0, 14, 47, 28, 'K', 'e').h_line(1, 46, 15, 'o')
    for x in range(8, 48, 8):
        l.canvas.v_line(x, 16, 27, 'K')
    k.slab(l.canvas, 6, 4, 19, 12, 'a', 'b', 'c', 'K')
    l.canvas.h_line(8, 17, 7, 'd').h_line(8, 14, 9, 'd').box(29, 5, 38, 11, 'K', 'r').h_line(30, 37, 6, 'a')
    s.put('desk with a guest book', l, ('floor', 'floor'), shadow=[(3, 27, 47, 31)])
    l = s.layer(2, 1, 'gear')
    k.slab(l.canvas, 1, 2, 30, 10, 'a', 'r', 'R', 'K')
    l.canvas.box(3, 10, 6, 14, 'K', 'd').box(25, 10, 28, 14, 'K', 'd')
    s.put('bench', l, ('floor',), [[0, 0]], shadow=[(3, 11, 31, 14)])
    l = s.layer(1, 2, 'gear')                       # a camera on three legs
    c = l.canvas
    for x in (3, 8, 13):
        k.line(c, 8, 14, x, 30, 1.1, 'K')
        k.line(c, 8, 14, x, 29, .4, 'c')
    k.slab(c, 1, 3, 14, 13, 'c', 'd', 'K', 'K')
    k.ball(c, 7.5, 8, 4.2, 'abB'.replace('B', 'c'), 'K')
    c.rect(10, 1, 13, 3, 'K').rect(11, 2, 12, 2, 'y').dot(3, 5, 'r')
    s.put('camera on a stand', l, ('floor', 'floor'), [[0], [1]], over=1, shadow=[(3, 28, 14, 30)])
    s.put('camera on the deck', l, ('deck^', 'deck'), [[0], [1]], over=1, shadow=[(3, 28, 14, 30)])

    def rope(near):
        c = s.canvas(1, 1, 'gear')
        for a, b, bit in ((8, 15, 2), (0, 7, 8)):
            if near & bit:
                for x in range(a, b + 1):
                    y = 5 + int(3.4 * math.sin(math.pi * (x - 7.5 + (16 if bit == 8 else 0)) / 16))
                    c.dot(x, y - 1, 'r').dot(x, y, 'r').dot(x, y + 1, 'R').dot(x, y + 2, 'K')
        for a, b, bit in ((0, 2, 1), (12, 15, 4)):
            if near & bit:
                c.rect(7, a, 8, b, 'r').v_line(9, a, b, 'R')
        c.box(6, 2, 9, 12, 'K', 'Y').v_line(7, 3, 11, 'y').box(4, 12, 11, 14, 'K', 'Y').rect(6, 1, 9, 3, 'y').h_line(6, 9, 0, 'K').v_line(5, 1, 3, 'K').v_line(10, 1, 3, 'K')
        return c
    s.letters['='] = fence(s, 'gear', rope, 'red rope on brass stands', 'floor')
    k.statue(s, 'gear', 'abcd', 'bcd', 'K')
    # VIOLA's end of the hall
    l = s.layer(4, 4, 'gear')
    c = l.canvas
    k.polygon(c, [(32, 1), (63, 44), (63, 57), (0, 57), (0, 44)], 'K')
    k.polygon(c, [(32, 4), (61, 45), (61, 55), (2, 55), (2, 45)], lambda x, y: ('g', 'a', 'g', 'a', 'a', 'g', 'a', 'g')[min(7, max(0, int((x - 32) / max(1, y - 1) * 5.5 + 4)))])
    c.fill(lambda x, y: c.get(x, y) and c.get(x, y) != 1 and x - 32 > (y - 4) * .42, lambda x, y: 'G' if c.get(x, y) == c.letters['g'] else 'b')
    k.polygon(c, [(32, 24), (43, 56), (20, 56)], 'K')
    k.polygon(c, [(32, 28), (40, 56), (23, 56)], 'd')
    c.rect(1, 53, 20, 55, 'G').rect(43, 53, 61, 55, 'G').h_line(0, 63, 56, 'K')
    s.put('tent', l, ['Dmid', 'Dlow', 'deck^', 'deck'], [[1] * 4] * 4, shadow=[(3, 56, 63, 60)])
    l = s.layer(2, 3, 'gear')                       # a lamp under a white umbrella
    c = l.canvas
    for x in (7, 15, 23):
        k.line(c, 15, 34, x, 45, 1, 'K')
    c.rect(14, 18, 17, 40, 'K').rect(15, 18, 15, 40, 'c')
    k.polygon(c, [(1, 20), (4, 7), (15, 1), (27, 7), (30, 20), (15, 14)], 'K')
    k.polygon(c, [(3, 17), (6, 8), (15, 3), (25, 8), (28, 17), (15, 12)], lambda x, y: 'a' if x < 15 else 'b')
    c.v_line(9, 6, 14, 'c').v_line(15, 3, 12, 'c').v_line(22, 6, 14, 'c')
    k.ellipse(c, 15.5, 18, 4.5, 4, lambda dx, dy, d: 'K' if d > .8 else 'y')
    s.put('photo lamp', l, ['Dmid', 'Dlow', 'deck^'], [[1, 1], [1, 1], [1, 1]])
    # the way out: the photograph that is a door
    l = s.layer(3, 3, 'photo')
    c = l.canvas
    c.box(1, 0, 46, 47, 'K', 'Y').h_line(2, 45, 1, 'y').v_line(2, 1, 46, 'y').v_line(45, 2, 46, 'o').rect(5, 5, 42, 47, 'K').rect(6, 6, 41, 47, 'b')
    c.rect(6, 30, 41, 47, 'G').rect(6, 27, 41, 31, 'g')
    butterfly(c, 23.5, 15, 1.35, 'y', 'P', 'K')
    c.rect(13, 27, 34, 47, 'K').rect(15, 29, 32, 47, 'V').rect(15, 29, 32, 31, 'K').v_line(33, 28, 47, 'v')
    s.put('photograph that is a door', l, ('Dtop', 'Dmid', 'Dlow'), [[1] * 3, [1] * 3, [1, 0, 1]], door=(1, 2), behaviour={(1, 2): 0x64}, note='on the dark hall\'s wall, its foot on the wall\'s last row')
    # and its back, up in the gallery: a wood at dusk. As long as VIOLA is not beaten it is a photograph like the others, its frame closed
    # below; afterwards the frame is open at the foot and the path in it is a way
    def dusk(way):
        l = s.layer(3, 2, 'photo')
        c = l.canvas
        end = 31 if way else 26
        c.box(0, 1, 47, end, 'K', 'Y').h_line(1, 46, 2, 'y').v_line(1, 2, end - 1, 'y').v_line(46, 3, end - 1, 'o').rect(3, 4, 44, 31 if way else 23, 'K').rect(4, 5, 43, 31 if way else 22, 'p')
        c.rect(4, 5, 43, 8, 'v')
        foot = 24 if way else 18
        c.rect(4, foot, 43, 31 if way else 22, 'G').h_line(4, 43, foot, 'g')
        for x, r in ((8, 6), (39, 6), (15, 4), (33, 4)):
            c.rect(x - 1, foot - 7, x, foot + 2, 'o')
            k.ellipse(c, x - .5, foot - 8, r, 6.5 if way else 5, lambda dx, dy, d: 'K' if d > .9 else 'g' if dx + dy < -2 else 'G')
        if way:
            k.polygon(c, [(22, 15), (26, 15), (33, 32), (15, 32)], 'K')
            k.polygon(c, [(23, 17), (25, 17), (31, 32), (17, 32)], lambda x, y: 'o' if y > 28 else 'V' if y > 23 else 'K')
        else:
            k.polygon(c, [(23, 11), (25, 11), (31, 22), (17, 22)], lambda x, y: 'V' if y < 16 else 'o')
        return l
    s.put('photograph with a way behind it', dusk(True), ('top', 'low'), [[1] * 3, [1, 0, 1]], door=(1, 1), behaviour={(1, 1): 0x64}, note='on both rows of the wall; its door is taken by walking up')
    s.put('photograph with a way behind it, shut', dusk(False), ('top', 'low'), [[1] * 3, [1, 1, 1]], door=(1, 1), note='the same before VIOLA is beaten: its door is wall. A script lays the open one over it')
    return s, ('The gym of SANTALUNE. Above: M the wall from above, W its face (2 rows), . boards, = red rope on stands; photographs hang on the two rows of W. "pole down" is the way below, "photograph with a way behind it" the way back in, "..., shut" the same before VIOLA is beaten. '
               'Below: N and D the dark hall\'s walls (D 3 rows), v the dark (solid), "great web" 17 by 17 on v, t more thick thread, b a deck of boards; from t or the web one steps onto b.')
