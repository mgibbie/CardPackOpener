"""Caves of ice and the temple in the snow, what they share: walls of ice in tall facets, columns of ice, rime on the floor, light through a gap"""
import math

from build import Layer
from canvas import Canvas
from gymkit import ellipse, line, polygon
from hisui import LETTERS, ROCK, N, S, W, E, around, dots, tile
import hisui_under as under
import hisui_vapour as vapour

RIME = {
    'plain': ((2, 3, ['tt  ', ' ttt']), (10, 6, ['*   ', ' ** ']), (5, 12, ['ttt']), (13, 13, ['t'])),
    'pebbles': ((2, 3, ['tt  ', ' ttt']), (9, 8, [' uu ', 'u**u', ' vv ']), (4, 12, ['*u', 'uv'])),
    'crack': ((2, 4, ['u       ', ' uu   u ', '   uuu  ', '     u  ', '      uu']), (10, 12, ['*** ', ' ttt'])),
    'chips': ((3, 2, [' *  ', '***t', ' *t ', '  t ']), (10, 10, [' * ', '**t', ' t ']), (4, 11, ['tt'])),
}
# ice and what shines in it: 1 outline, 2 white, 3-9 ice light to deep, 10-12 a cold glow, 13 14 snow in the shade, 15 the dark inside
ICE = {' ': 0, 'K': 1, '*': 2, 'a': 3, 'b': 4, 'c': 5, 'd': 6, 'e': 7, 'f': 8, 'g': 9, 'A': 10, 'B': 11, 'C': 12, '1': 13, '2': 14, 'x': 15}
LETTERS['ice'] = ICE
ICE_COLOURS = '243c68 ffffff dcf4fc b8e4f8 8cccec 68b0dc 4c90c4 3c74a8 305c8c d8fff0 90f0dc 48c4c0 dce8f4 a8c0dc 182444'.split()
# pictures on a wall, and what one sees through clear ice
OLD = {' ': 0, 'K': 1, 'i': 2, 'I': 3, 'J': 4, 'a': 5, 'b': 6, 'c': 7, 'd': 8, 'w': 9, 'W': 10, 'y': 11, 'o': 12, 'O': 13, 'r': 14, 'R': 15}
LETTERS['old'] = OLD
OLD_COLOURS = '1c2840 dcf4fc 8cccec 4c90c4 8894a8 6c788e 566278 404c62 f4f0e0 c0c4c8 f4d078 e09850 a86838 d85c44 943838'.split()
VIEW = {' ': 0, 'K': 1, 'a': 2, 'b': 3, 'c': 4, 'd': 5, '*': 6, 's': 7, 'S': 8, 'T': 9, 'm': 10, 'M': 11, 'p': 12, 'P': 13, 'g': 14, 'G': 15}
LETTERS['view'] = VIEW
LETTERS.update(green=under.LIT, moss=under.GEM)
VIEW_COLOURS = '243c68 dcf4fc a8dcf4 68b0dc 3c74a8 ffffff d4f0fc b8e0f4 a0d0ec c4d2e8 a4b6d4 f0f4fc d8e2f0 8cacA8 6c8c90'.lower().split()


def facets():
    """three rows of eight for a wall of ice: tall faces, each lit from its left, their tops cut aslant; snow at the foot"""
    rows = []
    for y in range(24):
        row = ''
        for x in range(16):
            i, u, w = (0, x, 6) if x < 6 else (1, x - 6, 4) if x < 10 else (2, x - 10, 6)
            cut = (13, 5, 9)[i] + (u if i != 1 else -u)
            deep = (y > cut) + (y > 17)
            k = 'K' if u == w - 1 and y > cut - 6 else 'abcde'[min(4, deep + (0 if u == 0 else 1 if u < w - 2 else 2))]
            if y == cut:
                k = 'a'
            if k == 'K':
                k = 'e'
            row += k
        rows.append(row)
    snow = (2, 3, 3, 2, 2, 1, 1, 2, 2, 3, 4, 4, 3, 2, 1, 1)
    for y in range(20, 24):
        rows[y] = ''.join('a' if 23 - y < snow[x] else 'f' if 23 - y == snow[x] else k for x, k in enumerate(rows[y]))
    rows[23] = ''.join('b' if x % 5 else 'c' for x in range(16))
    return rows[:8], rows[8:16], rows[16:]


def bare(s, c='d', name='bare dark rock underfoot'):
    """where the wind or many feet have taken the rime away: the rock itself, a pale ragged rim round it"""
    from hisui import rim
    at = dots('d', ((3, 3, ['ee  ', ' eee', '  cc']), (10, 9, ['cc ', 'eec', ' ee']), (5, 13, ['ee']), (12, 2, ['c'])))

    def one(x, y, near):
        d, side = rim(x, y, near, 8)
        if side and d < 0:
            return None
        if side and d < 1:
            return 'e' if side[0] in 'nwi' and side != 'is' else 'b'
        return at(x, y)
    s.letters[c] = {'name': name, **around(lambda near: s.ground_tile([Layer(tile(near, one, ROCK), 'rock')], 0, 'floor')), 'joins': 'CWK'}


def sheet(s, c='i', name='sheet of ice, one slides', behaviour=0x20):
    """a smooth sheet of ice with long glints; whoever steps on it slides"""
    from hisui import rim
    glint = {(x, y): '*' if (x + y) % 16 == 9 else 'a' for y in range(16) for x in range(16) if (x + y) % 16 in (8, 9) and 3 < y < 11 or (x + y) % 16 == 1 and y > 10}

    def one(x, y, near):
        d, side = rim(x, y, near, 8)
        if side and d < 0:
            return None
        if side and d < 2:
            up = side[0] in 'nw' or side == 'in'
            return ('e' if up else '*') if d < 1 else ('c' if up else 'a')
        return glint.get((x, y), 'b')
    s.letters[c] = {'name': name, **around(lambda near: s.ground_tile([Layer(tile(near, one, ICE), 'ice')], behaviour, 'floor')), 'joins': 'CWK'}


def column(wide=2, high=5):
    """a column of ice from the roof to the floor, with icicles round its head and a frozen puddle at its foot"""
    return under.grown(wide, high, '*abcde' if wide < 3 else '*abcdef', 'ice', pool_='bd', seed=wide > 2)


def humming():
    """the rock of ice that hums: a cluster of clear spikes on a dark stone, a cold light in its heart, 3 x 3"""
    c = Canvas(48, 48, ICE)
    ellipse(c, 23.5, 39, 21.5, 8, 'K'), ellipse(c, 23.5, 38.4, 20.4, 6.8, 'g'), ellipse(c, 21, 36.6, 15, 4, 'f')

    def spike(x, foot, lean, h, r, inks):
        a, b, d = inks
        tx = x + lean
        polygon(c, [(x - r - 1, foot + 1), (tx - r * .8 - 1, foot - h + r), (tx, foot - h - r - 1), (tx + r * .8 + 1, foot - h + r), (x + r + 1, foot + 1)], 'K')
        polygon(c, [(x - r, foot), (tx - r * .8, foot - h + r), (tx, foot - h - r), (tx + r * .8, foot - h + r), (x + r, foot)], b)
        polygon(c, [(x - r, foot), (tx - r * .8, foot - h + r), (tx, foot - h - r), (tx - r * .15, foot - h + r), (x - r * .15, foot)], a)
        polygon(c, [(x + r * .45, foot), (tx + r * .4, foot - h + r), (tx + r * .8, foot - h + r), (x + r, foot)], d)
    spike(9, 36, -4, 12, 3.6, 'bce'), spike(38, 36, 5, 13, 3.6, 'bde'), spike(15, 37, -3, 21, 4.4, 'acd'), spike(32, 37, 3, 19, 4.6, 'bce'), spike(23.5, 39, 0, 29, 6.4, 'acd')
    ellipse(c, 23, 27, 3.4, 8, 'C'), ellipse(c, 23, 27, 2.4, 6, 'B'), ellipse(c, 22.6, 26, 1.3, 3.4, 'A')
    spike(18, 41, -2, 6, 2.4, 'abd'), spike(29, 41, 2, 7, 2.6, 'abd')
    for x, y in ((14, 18), (23, 9), (32, 21)):
        c.dot(x, y, '*').dot(x, y + 1, '*')
    return c


def gap_in_roof(w=8):
    """a hole in the roof of the rock, w x 2, on `C`: a black broken lip on the far side, plain sky, one cloud, the near lip in the light with snow on it"""
    c = Canvas(w * 16, 32, ICE)
    jag = lambda x, k: (abs((x * k + 3) % 17 - 8) / 8 - .5) * 5 + (abs((x + 5) % 7 - 3) - 1.5) * .9
    for x in range(3, c.w - 3):
        t = min(1, (x - 2) / 20, (c.w - 3 - x) / 20) ** .7
        y0, y1 = 15.5 - 11.5 * t + jag(x, 1) * t, 15.5 + 11 * t + jag(x + 9, .8) * t
        for y in range(round(y0), min(31, round(y1)) + 1):
            deep, near = y - round(y0), round(y1) - y
            c.dot(x, y, 'K' if near == 0 or deep == 0 else 'x' if deep < 4 + (x // 5) % 3 else '*' if near < 3 else 'c' if near < 5 else 'b')
    for x, y, rx, ry in ((50, 18, 9, 3.4), (60, 15, 9, 5), (70, 17, 8, 4), (79, 19, 6, 2.2)):                      # one cloud
        ellipse(c, x, y, rx, ry, 'a')
    for x, y, rx, ry in ((50, 17, 7, 2.2), (59, 14, 7, 3.6), (69, 16, 6, 2.6)):
        ellipse(c, x, y, rx, ry, '*')
    return c


def lights(s, name, bank='lit', sizes=((5, 4), (7, 6)), thing=None, own='kit', at=(32, 16), shut=((2, 2),), over=((2, 1),), full=.52):
    """round lights whose four quarters are one drawing; the floor's marks are lost in them. thing: a canvas of the bank `own` that stands in it; over: its cells drawn over the walker"""
    for n, (w, h) in enumerate(sizes):
        c = Canvas(w * 16, h * 16, under.LIT)
        for y in range(c.h):
            for x in range(c.w):
                u, v = min(x, c.w - 1 - x), min(y, c.h - 1 - y)
                a, b, odd = (c.w / 2 - .5 - u) / (c.w / 2 - .5), (c.h / 2 - .5 - v) / (c.h / 2 - .5), (u + v) % 2
                turn = math.atan2(b, a)
                d = math.hypot(a, b) * (1.06 + .05 * math.cos(4 * turn + .5) + .035 * math.sin(10 * turn) + .02 * math.sin(17 * turn))
                k = 's' if d < full or d < full + .05 and odd else 'S' if d < .96 or d < 1 and odd else None
                if k:
                    c.dot(x, y, k)
        more = []
        if thing is not None:
            t, x0, y0 = Canvas(c.w, c.h, LETTERS[own]), *at
            t.px[y0:y0 + thing.h, x0:x0 + thing.w] = thing.px
            more = [Layer(t, own)]
            under.lit_floor(s, c, over)
        s.fitted(name + ('', ', large')[n], [Layer(c, bank), *more], lambda x, y: 'lit %d %d' % (x, y) if more and (x, y) in over else 'floor', over=set(over) if more else (), walk={(x, y) for x in range(w) for y in range(h)} - (set(shut) if more else set()), on=0, note='one walks through it')


def crack_light(s, w=8, h=3, name='light of the crack'):
    """the crack's light on the floor: a long broken shape in two steps"""
    c, at = Canvas(w * 16, h * 16, under.LIT), dots('s', ())
    for x in range(c.w):
        t = min(1, (x + 1) / 34, (c.w - x) / 34)
        q = min(x, c.w - 1 - x)                                                    # its two halves are one drawing
        mid = c.h / 2 + 4 * math.sin(q * .08) + 1.5 * math.sin(q * .27)
        for y in range(c.h):
            d, k = abs(y - mid), at(x % 16, y % 16)
            if d < 9 * t ** .6 - .5 or d < 9 * t ** .6 and (q + y) % 2:
                c.dot(x, y, k)
            elif d < 16 * t ** .5 - 1 or d < 16 * t ** .5 and (q + y) % 2:
                c.dot(x, y, 'A' if k == '*' else k.upper())
    s.fitted(name, [Layer(c, 'lit')], lambda x, y: 'floor', walk={(x, y) for x in range(w) for y in range(h)}, on=0, note='on the floor under the crack in the roof; one walks through it')


def drift(kind='in'):
    """snow: 'in' blown in through a mouth, a long low fan, 5 x 3; 'heap' fallen through a gap, 3 x 2"""
    w, h = (5, 3) if kind == 'in' else (3, 2)
    c = Canvas(w * 16, h * 16, ICE)
    lobes = [(40, 34, 36, 11), (26, 22, 21, 9), (52, 20, 22, 9), (38, 11, 16, 8)] if kind == 'in' else [(23.5, 19, 21, 10), (18, 12, 12, 7), (31, 13, 10, 6)]
    for ink, dx, dy, less in (('2', 0, 0, 0), ('1', -.4, -1.2, 1.2), ('*', -1.4, -2.8, 3)):
        for x, y, rx, ry in lobes:
            ellipse(c, x + dx, y + dy, rx - less, ry - less, ink)
    for x, y in ((c.w * .3, c.h * .6), (c.w * .55, c.h * .7), (c.w * .62, c.h * .36)):
        c.h_line(round(x), round(x) + 6, round(y), '1').h_line(round(x) + 4, round(x) + 9, round(y) + 1, '1')
    return c


def icicles():
    """icicles under the wall's top, 2 x 2 on `W`; the first half row is the wall's own"""
    c = Canvas(32, 32, ICE)
    for x, l, r in ((3, 9, 2), (8, 15, 2.6), (13, 7, 1.6), (18, 11, 2.2), (24, 17, 2.8), (29, 8, 1.8)):
        for y in range(l + 1):
            q = r * (1 - y / l)
            for i in range(math.floor(x - q - 1), math.ceil(x + q + 1) + 1):
                if 0 <= i < 32 and abs(i - x) <= q + 1:
                    c.dot(i, 8 + y, 'K' if abs(i - x) > q else '*' if i <= x - q * .2 else 'b')
        c.dot(round(x), 9 + l, 'K')
    return c


def holds(w=3):
    """a face of ice one can climb, w x 2: rubbed smooth and dull, with six deep steps cut into it, snow in each"""
    c = Canvas(w * 16, 32, ICE)
    for y in range(32):
        for x in range(c.w):
            edge = min(x, c.w - 1 - x) + 1.5 * math.sin(y * .7 + (0 if x < c.w / 2 else 2))
            c.dot(x, y, 'K' if y == 31 or edge < .5 else 'f' if y > 28 else 'a' if y < 2 else 'g' if y == 2 else 'e' if edge < 3 else 'c' if (x + y // 3) % 19 in (0, 1) else 'd')
    for n in range(w * 2):
        x, y = 3 + (n % w) * 14 + 6 * (n >= w), 6 + (n >= w) * 12 + (n % w % 2) * 2
        c.rect(x + 1, y, x + 8, y, 'e').rect(x, y + 1, x + 9, y + 6, 'x').rect(x + 1, y + 7, x + 8, y + 7, 'g')
        c.dot(x, y + 1, 'e').dot(x + 9, y + 1, 'e').h_line(x + 1, x + 8, y + 5, '1').h_line(x, x + 9, y + 6, '*').h_line(x + 1, x + 8, y + 7, '*').h_line(x + 2, x + 9, y + 8, 'f')
    return c


def breath():
    """warm air out of a crack in the floor, 2 x 3: the crack is dark, the breath goes up out of it"""
    c = Canvas(32, 48, ICE).paste(vapour.wisp(32, 42, ICE, '*12', 0, 1), 0, 0)
    line(c, 6, 43, 13, 41, 0, 'K'), line(c, 13, 41, 18, 44, 0, 'K'), line(c, 18, 44, 26, 42, 0, 'K'), line(c, 7, 44, 25, 44, 0, 'x'), line(c, 10, 43, 22, 43, 0, 'x')
    return c


# ---- walls with something in them ----------------------------------------------------------------------------------------------------------

def framed(w, h, letters, inks):
    """a wall panel, w x h tiles, with ice grown in from its rim, here far, there hardly. inks: line, light, plain, dark"""
    k, a, b, d = inks
    c = Canvas(w * 16, h * 16, letters)
    p = math.pi / 28                                                            # the rim's own length, 56: it comes back late enough not to be seen
    way = lambda q, n: 5 + 2.2 * math.sin(q * p + n * 2) + 1.7 * math.sin(q * 3 * p + n) + 1.1 * math.sin(q * 7 * p + n * 3)
    for y in range(2, c.h):
        for x in range(c.w):
            left, right, top, foot = x, c.w - 1 - x, y - 2, c.h - 1 - y
            side = min(left - way(y, 0) + 1, right - way(y, 0) + 1, top - way(x, 2) + 1, foot - way(x, 3) * .7 + 1)
            far = max(math.hypot(13 - q, 13 - v) for q in (left, right) for v in (top, foot) if q < 13 and v < 13) if min(left, right) < 13 and min(top, foot) < 13 else 0
            side = min(side, 13.5 - far)
            if side < 0:
                c.dot(x, y, a if min(top, left) < 2 or (x + 2 * y) % 28 < 2 else d if min(foot, right) < 1 else b)
            elif side < 1:
                c.dot(x, y, a if min(foot, right) < min(top, left) else d)
            elif side < 2 and min(top, left) < min(foot, right):
                c.dot(x, y, d)
    return c


def pictures():
    """the wall of old pictures, 9 x 5: people and beasts in a ring round one fire, drawn with chalk and red earth on dark rock"""
    f = framed(9, 5, OLD, 'KiIJ')
    c = Canvas(144, 80, OLD)
    for y in range(3, 79):
        for x in range(1, 143):
            c.dot(x, y, 'c')
    for x, y, l in ((20, 16, 9), (100, 14, 12), (60, 66, 14), (120, 60, 8), (14, 50, 7)):
        c.h_line(x, x + l, y, 'd').h_line(x + 2, x + l - 2, y + 1, 'b')
    mx, my = 71, 46
    for a in range(18):                                                          # rays round the fire
        t = a * math.pi / 9
        line(c, mx + 15 * math.cos(t), my + 11 * math.sin(t), mx + (19 + a % 2 * 3) * math.cos(t), my + (14 + a % 2 * 2) * math.sin(t), 0, 'O')
    polygon(c, [(mx - 8, my + 8), (mx - 9, my), (mx - 5, my - 4), (mx - 3, my - 10), (mx + 1, my - 5), (mx + 4, my - 12), (mx + 7, my - 2), (mx + 9, my + 3), (mx + 7, my + 8)], 'r')
    polygon(c, [(mx - 4, my + 8), (mx - 5, my + 2), (mx - 1, my - 3), (mx + 2, my + 1), (mx + 4, my - 3), (mx + 5, my + 8)], 'o'), polygon(c, [(mx - 2, my + 8), (mx, my + 2), (mx + 2, my + 8)], 'y')
    c.rect(mx - 11, my + 9, mx + 11, my + 10, 'R')

    def person(x, y, k, arms):
        ellipse(c, x, y, 2.3, 2.3, k), c.rect(x - 1, y + 3, x + 1, y + 10, k), c.h_line(x - 2, x + 2, y + 4, k)
        line(c, x, y + 10, x - 3, y + 17, .5, k), line(c, x, y + 10, x + 3, y + 17, .5, k)
        for s, lift in zip((-1, 1), arms):
            line(c, x + s, y + 5, x + s * 6, y + 5 - lift, .5, k)
    for x, y, k, arms in ((43, 40, 'w', (4, 1)), (56, 22, 'W', (3, 3)), (87, 22, 'w', (4, 4)), (100, 40, 'W', (1, 5)), (30, 47, 'W', (1, 3))):
        person(x, y, k, arms)
    polygon(c, [(12, 26), (20, 19), (34, 20), (38, 25), (36, 31), (15, 32)], 'o'), ellipse(c, 40, 22, 4, 3.6, 'o')            # a great beast with antlers
    for x in (15, 20, 31, 35):
        c.rect(x, 31, x + 1, 38, 'o')
    for d in (-1, 1):
        line(c, 41, 19, 41 + d * 4, 12, 0, 'o'), line(c, 41 + d * 2, 15, 41 + d * 6, 15, 0, 'o'), line(c, 41 + d * 4, 12, 41 + d * 4, 9, 0, 'o')
    ellipse(c, 120, 48, 10, 8, 'o'), ellipse(c, 109, 44, 5, 4.4, 'o'), ellipse(c, 107, 39, 1.8, 1.8, 'o'), ellipse(c, 112, 39, 1.8, 1.8, 'o')     # a bear-like one
    for x in (112, 117, 124, 128):
        c.rect(x, 54, x + 1, 60, 'o')
    for x, y in ((106, 20), (122, 16), (114, 27)):                              # birds
        line(c, x - 6, y - 3, x, y, .5, 'w'), line(c, x, y, x + 6, y - 3, .5, 'w'), c.dot(x, y + 1, 'w')
    ellipse(c, 71, 14, 4.2, 4.2, 'y'), ellipse(c, 73, 13, 3.4, 3.4, 'c')                                                    # the moon
    for x, y in ((62, 62), (86, 63), (50, 65), (98, 64)):                       # small ones that sit
        ellipse(c, x, y, 3, 2.6, 'W'), c.dot(x - 2, y - 4, 'W').dot(x + 2, y - 4, 'W').dot(x - 2, y - 3, 'W').dot(x + 2, y - 3, 'W')
    m = f.px != 0
    c.px[m] = f.px[m]
    return c


SHINE = {VIEW[a]: b for a, b in ('Ts', 'Ss', 's*', 'mP', 'Mm', 'Gg', 'gP')}


def window():
    """a window of clear ice, 7 x 4: far below the white plain, a river, firs, blue hills"""
    f = framed(7, 4, VIEW, 'Kabc')
    c = Canvas(112, 64, VIEW)
    for y in range(64):
        for x in range(112):
            far = 27 - 6 * math.exp(-((x - 34) / 13) ** 2) - 9 * math.exp(-((x - 78) / 15) ** 2) + 1.4 * math.sin(x * .5)
            near = 32 - 3 * math.sin(x * .07 + 1)
            c.dot(x, y, ('T' if y < 11 else 'S' if y < 17 else 's') if y < far else ('m' if x % 9 < 5 + (y - far) * .3 else 'M') if y < near else 'p')
            if far <= y < far + 3:
                c.dot(x, y, '*')
    for y in range(33, 60):                                                      # a river that comes nearer
        x, r = 60 + 14 * math.sin((y - 33) * .16), .6 + (y - 33) * .13
        c.rect(round(x - r), y, round(x + r), y, 'T' if y % 4 else 'S').dot(round(x - r) - 1, y, 'P')
    for x, y, r in ((22, 41, 2), (28, 43, 2.4), (18, 46, 2.6), (90, 40, 2), (95, 43, 2.4), (86, 45, 2.4), (100, 49, 3), (36, 51, 3), (28, 54, 3.2), (80, 54, 3.2)):
        polygon(c, [(x - r, y + r), (x, y - r * 1.8), (x + r, y + r)], 'G'), polygon(c, [(x - r + 1, y + r - 1), (x, y - r * 1.8 + 1), (x, y + r - 1)], 'g')
        c.h_line(round(x - r), round(x + r) + 2, round(y + r) + 1, 'P')
    for x0, wide in ((30, 5), (39, 2)):                                          # the ice's own shine, two slanting bands
        for y in range(8, 58):
            for x in range(x0 + 34 - y // 2, x0 + 34 - y // 2 + wide):
                c.dot(x, y, SHINE.get(c.get(x, y), '*'))
    m = f.px != 0
    c.px[m] = f.px[m]
    return c
