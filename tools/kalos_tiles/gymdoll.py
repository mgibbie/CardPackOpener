"""KalosGymdoll: the gym of LAVERRE. A dolls' house of many small rooms, cut open from above, with furniture too large for the player."""
import math

import gymkit as k
from grounds import depth, letter

PALETTES = {
    'pink': 'K 503048 a fff8f8 b f8e0e8 c f0b8d0 d d890b0 e a86088 y f8e8a0 Y e0b860 m c0e8d8 M 98d0b8 n 68a890 l d8c8f0 L b8a0e0 v 8868b8 w f0e0f8',
    'wood': 'K 503040 a fff0d8 b f8d8a8 c e8b880 d c89058 e 905838 p f8c8d8 P e898b8 q b06088 r f8f0f0 R d8d0e0 s a8a0b8 t 90d8e8 T 50a0c8 y f8e070',
    'gear': 'K 503048 a ffffff b e8e0f0 c c0b0d0 d 8878a0 p ffc8dc P f088b0 q c05080 m a0e0c8 M 58b098 y fff0a0 Y f0c040 o b87828 t 90d8f0 T 4898c8',
}
WALLS = {'W': ('pink', 'b', 'c', 'd', 'y'), 'D': ('lilac', 'w', 'l', 'L', 'P'), 'E': ('mint', 'w', 'm', 'M', 'y')}

WALLSETS = ('', 'pink wall'), ('D', 'lilac wall'), ('E', 'mint wall')


def heart(x, y):
    """a small heart in an 8 x 8 field"""
    return 0 <= y < 5 and x in {0: (1, 2, 4, 5), 1: range(7), 2: range(7), 3: range(1, 6), 4: range(2, 5)}[y]


def paper(kind, light, body, deep):
    def f(x, y):
        if kind == 'pink':                                # stripes
            return light if x % 8 < 3 else body
        if kind == 'lilac':                               # small hearts
            return light if heart((x + (4 if y % 16 > 7 else 0)) % 16 - 1, y % 8 - 1) and x % 16 < 12 else body
        return light if (x + y) % 8 == 0 or (x - y) % 8 == 0 else body      # a lattice
    return f


def make(general):
    s = k.Hall('Gymdoll', PALETTES)
    rim = lambda x, y, near: ('K', 'd', 'b')[depth(x, y, near)[0]] if depth(x, y, near)[0] < 3 else 'a'
    s.letters['M'] = letter(s, 'the walls cut through, white, 1 wide or more', 'pink', s.pal['pink'][0], rim, ground=None, solid=True, joins='X')
    for name, miss in (('cross', (0, 1, 2, 3)), ('tee down', (2, 3)), ('tee up', (0, 1)), ('tee left', (0, 2)), ('tee right', (1, 3))):

        def joint(x, y, miss=miss):
            d = min([9] + [max(x if q % 2 == 0 else 15 - x, y if q < 2 else 15 - y) for q in miss])
            return 'Kdb'[d] if d < 3 else 'a'
        s.things['walls meet, ' + name] = {'ids': [[s.paint('pink', joint)]], 'solid': [[1]], 'note': 'where 1-wide walls M meet; tee down = one goes down from the edge of the map'}
    for c, (kind, light, body, deep, _) in WALLS.items():
        f = paper(kind, light, body, deep)
        dark = {'pink': 'e', 'lilac': 'v', 'mint': 'n'}[kind]
        deep = {'pink': 'd', 'lilac': 'L', 'mint': 'M'}[kind]
        s.wall('pink', (lambda x, y, f=f, dark=dark, deep=deep: 'K' if y == 0 else dark if y < 3 else 'a' if y == 3 or y == 5 and x % 4 == 0 else deep if y == 4 else 'a' if y == 5 else deep if y == 6 and x % 4 else f(x, y),
                        f,
                        lambda x, y, f=f, dark=dark, deep=deep: f(x, y) if y < 6 else deep if y == 6 else 'a' if y == 7 else 'K' if y == 15 else dark if y == 14 else deep if x % 8 == 7 or y == 13 else 'a' if x % 8 == 0 else 'w' if kind != 'pink' else 'b'), c=c)
    check = lambda a, b: lambda x, y: a if (x // 8 + y // 8) % 2 else b
    s.floor('pink', check('b', 'a'), {'a': 'c', 'b': 'd', 'c': 'd'}, name='pale pink squares', deep=(8, 6))
    boards = lambda x, y: 'd' if y % 8 == 7 or y > 8 and x == 11 or (x, y) in ((9, 9), (13, 9)) else 'c' if (x, y) in ((6, 3), (7, 3), (8, 3), (1, 11), (2, 11), (3, 11)) else 'b'
    s.floor('wood', boards, {'b': 'c', 'c': 'd', 'd': 'e'}, c='l', name='honey boards', key='boards', deep=(8, 6))
    s.floor('pink', lambda x, y: 'M' if x % 8 == 7 or y % 8 == 7 else 'a' if (x // 8 + y // 8) % 2 else 'm', {'a': 'm', 'm': 'M', 'M': 'n'}, c='m', name='mint bath tiles', key='tiles', deep=(8, 6))
    s.floor('pink', lambda x, y: 'w' if heart(x - 1, y - 2) or heart(x - 9, y - 10) else 'l', {'l': 'L', 'w': 'l', 'L': 'v'}, c='h', name='lilac carpet with hearts', key='carpet', deep=(8, 6))
    pads(s)
    bedroom(s)
    bath(s)
    parlour(s)
    kitchen(s)
    toys(s)
    return s, ('The gym of LAVERRE, a dolls\' house. M the white walls from above; faces 2 or 3 rows high: W pink stripes, D lilac hearts, E mint lattice. Floors: . pink squares, l honey boards, m mint tiles, '
               'h lilac carpet. Every room is joined to the next by a "golden panel" (one tile, a warp). The furniture is giant: leave a way round it.')


def pads(s):
    for g, name in (('floor', 'golden panel'), ('boards', 'golden panel on boards'), ('tiles', 'golden panel on tiles'), ('carpet', 'golden panel on carpet')):
        l = s.layer(1, 1, 'gear')
        c = l.canvas
        c.rect(1, 0, 14, 15, 'K').rect(0, 1, 15, 14, 'K').rect(1, 1, 14, 14, 'Y').h_line(1, 14, 14, 'o').v_line(14, 1, 14, 'o').h_line(1, 13, 1, 'a').v_line(1, 1, 13, 'a')
        for x, y in ((3, 3), (12, 3), (3, 12), (12, 12)):
            c.dot(x, y, 'o')
        for y in range(16):
            for x in range(16):
                if abs(x - 7.5) + abs(y - 7.5) < 6:
                    c.dot(x, y, 'o' if abs(x - 7.5) + abs(y - 7.5) > 4 else 'y' if x + y < 16 else 'Y')
        c.rect(6, 6, 7, 7, 'a')
        s.put(name, l, (g,), [[0]], door=(0, 0), behaviour={(0, 0): 0x67}, note='a warp to its fellow in another room')


def frill(c, x0, x1, y, light, dark):
    """a scalloped hem"""
    for x in range(x0, x1 + 1):
        i = (x - x0) % 8
        d = 3 if i in (0, 7) else 5 if i in (1, 6) else 6
        c.v_line(x, y, y + d, light).dot(x, y + d, dark)


def bedroom(s):
    l = s.layer(5, 6, 'gear')                             # the canopy bed
    c = l.canvas
    for x in (1, 74):
        c.box(x, 6, x + 4, 92, 'K', 'Y').v_line(x + 1, 7, 91, 'y')
        k.ball(c, x + 2, 4, 3.6, 'yyYo', 'K')
    k.slab(c, 6, 26, 73, 90, 'a', 'p', 'P', 'K')
    k.slab(c, 6, 14, 73, 34, 'p', 'P', 'q', 'K')          # head board, a heart in it
    k.ellipse(c, 34.5, 16, 9, 7, 'K'), k.ellipse(c, 45, 16, 9, 7, 'K'), k.polygon(c, [(26, 18), (53, 18), (40, 32)], 'K')
    k.ellipse(c, 34.5, 16, 7.4, 5.4, 'p'), k.ellipse(c, 45, 16, 7.4, 5.4, 'p'), k.polygon(c, [(28, 18), (51, 18), (40, 29)], 'p')
    for x in (10, 41):
        k.slab(c, x, 32, x + 28, 46, 'a', 'b', 'c', 'K')
    c.rect(7, 50, 72, 56, 'a').h_line(7, 72, 56, 'c').h_line(7, 72, 57, 'q')
    for y in range(58, 84):                               # quilt in squares
        for x in range(7, 73):
            c.dot(x, y, 'q' if x % 8 == 7 or y % 8 == 7 else 'P' if (x // 8 + y // 8) % 2 else 'p')
    c.rect(7, 84, 72, 89, 'P')
    frill(c, 7, 72, 82, 'a', 'c')
    c.h_line(6, 73, 90, 'K')
    k.even(c)
    s.put('giant canopy bed', l, ('Dmid', 'Dlow', 'carpet^', 'carpet', 'carpet', 'carpet'), shadow=[(5, 88, 79, 94)], note='5 wide, 6 high; its head stands against the wall (2 rows of face)')
    l = s.layer(3, 4, 'wood')                             # wardrobe
    c = l.canvas
    k.slab(c, 1, 4, 46, 60, 'a', 'b', 'c', 'K')
    c.rect(0, 2, 47, 8, 'K').rect(1, 3, 46, 7, 'P').h_line(1, 46, 3, 'p').h_line(1, 46, 7, 'q')
    for x in (4, 25):
        c.box(x, 12, x + 18, 54, 'd', 'a').box(x + 3, 15, x + 15, 50, 'P', 'p')
        c.rect(x + 7, 28, x + 11, 34, 'P')
    c.rect(20, 30, 21, 35, 'y').rect(26, 30, 27, 35, 'y').v_line(23, 9, 58, 'e').v_line(24, 9, 58, 'e')
    c.rect(4, 60, 9, 62, 'K').rect(38, 60, 43, 62, 'K')
    k.even(c)
    s.put('giant wardrobe', l, ('Dmid', 'Dlow', 'carpet^', 'carpet'), shadow=[(5, 60, 47, 63)])
    l = s.layer(2, 4, 'gear')                             # standing mirror
    c = l.canvas
    k.ellipse(c, 15.5, 24, 14.5, 23, 'K'), k.ellipse(c, 15.5, 24, 13.3, 21.8, 'Y'), k.ellipse(c, 15.5, 24, 11.4, 19.6, 'K'), k.ellipse(c, 15.5, 24, 10.4, 18.6, 't')
    k.ellipse(c, 15.5, 11, 5, 1.8, 'a'), k.ellipse(c, 15.5, 16, 7, .9, 'a')
    c.box(13, 46, 18, 56, 'K', 'Y')
    k.slab(c, 4, 54, 27, 60, 'y', 'Y', 'o', 'K')
    k.even(c)
    s.put('giant mirror', l, ('Dmid', 'Dlow', 'carpet^', 'carpet'), shadow=[(6, 59, 30, 62)])


def bath(s):
    l = s.layer(4, 4, 'gear')                             # the tub, full of foam
    c = l.canvas
    k.ball(c, 12, 58, 5, 'yYYo', 'K')
    k.ellipse(c, 31.5, 36, 31, 23, 'K'), k.ellipse(c, 31.5, 36, 29.8, 21.8, 'c'), k.ellipse(c, 31.5, 32, 29.8, 20, 'b')
    k.ellipse(c, 31.5, 24, 31, 17, 'K'), k.ellipse(c, 31.5, 24, 29.8, 15.8, 'a'), k.ellipse(c, 31.5, 25, 26, 12.4, 'd'), k.ellipse(c, 31.5, 26, 25, 11.6, 't')
    for x, y, r in ((11, 25, 6), (20, 21, 7), (31.5, 19, 7)):
        k.ellipse(c, x, y, r + 1, r - 1, 'c'), k.ellipse(c, x, y - 1, r, r - 1.6, 'a')
    c.box(29, 0, 34, 14, 'K', 'Y').box(24, 1, 39, 5, 'K', 'Y').h_line(25, 38, 2, 'y')
    k.even(c)
    k.ellipse(c, 32, 31, 6.5, 5, 'K'), k.ellipse(c, 32, 31, 5.3, 3.9, 'Y'), k.ball(c, 37, 26, 4.4, 'yyYY', 'K')     # a duck
    c.rect(41, 26, 44, 28, 'P').dot(38, 25, 'K')
    s.put('giant bath', l, ('tiles',) * 4, shadow=[(6, 56, 62, 62)])
    l = s.layer(3, 4, 'gear')                             # wash stand
    c = l.canvas
    k.ellipse(c, 23.5, 15, 14, 14.6, 'K'), k.ellipse(c, 23.5, 15, 12.6, 13.2, 'P'), k.ellipse(c, 23.5, 15, 10.6, 11.2, 't')
    k.ellipse(c, 23.5, 8, 5, 1.4, 'a')
    k.slab(c, 1, 34, 46, 60, 'a', 'b', 'c', 'K')
    k.ellipse(c, 23.5, 36, 23, 8, 'K'), k.ellipse(c, 23.5, 36, 21.8, 6.8, 'a'), k.ellipse(c, 23.5, 37, 16, 4.4, 'T'), k.ellipse(c, 23.5, 38, 14, 3, 't')
    c.box(21, 28, 26, 36, 'K', 'Y').rect(22, 29, 22, 35, 'y')
    frill(c, 2, 45, 48, 'p', 'P')
    k.even(c)
    s.put('giant wash stand', l, ('Emid', 'Elow', 'tiles^', 'tiles'), shadow=[(4, 59, 47, 62)])
    l = s.layer(1, 1, 'gear')
    c = l.canvas
    k.ellipse(c, 7.5, 8, 7, 6.4, 'K'), k.ellipse(c, 7.5, 7.5, 6, 5.2, 'm'), k.ellipse(c, 7.5, 7, 3.4, 2.4, 'M')
    c.h_line(4, 7, 4, 'a')
    s.put('cake of soap', l, ('tiles',), shadow=[(4, 11, 15, 15)])


def parlour(s):
    l = s.layer(6, 4, 'wood')                             # the tea table under its cloth
    c = l.canvas
    for x in (9, 81):
        c.box(x, 44, x + 5, 61, 'K', 'd').v_line(x + 1, 45, 60, 'c')
    c.box(0, 6, 95, 40, 'K', 'r').rect(8, 14, 87, 31, 'p')
    for x in range(8, 88):
        c.dot(x, 13, 'p' if x % 8 in (2, 3, 4, 5) else 'r').dot(x, 32, 'p' if x % 8 in (2, 3, 4, 5) else 'r')
    frill(c, 0, 95, 40, 'R', 'K')
    frill(c, 0, 95, 39, 'r', 's')
    c.v_line(0, 6, 45, 'K').v_line(95, 6, 45, 'K')
    for x, y in ((0, 6), (1, 6), (0, 7)):
        c.dot(x, y, ' ')
    c.dot(1, 7, 'K')
    cup(c, 19, 22, 'r', 'P')
    k.even(c)
    k.ellipse(c, 47.5, 22, 12, 11, 'K'), k.ellipse(c, 47.5, 22, 10.8, 9.8, 'P'), k.ellipse(c, 45, 18, 6, 4.4, 'p')
    k.line(c, 58, 22, 63, 13, 1.6, 'K'), k.line(c, 58, 22, 62, 14, .7, 'P'), k.ellipse(c, 34, 21, 3.6, 5.4, 'K'), k.ellipse(c, 34, 21, 1.6, 3.4, 'p')
    c.box(42, 9, 53, 12, 'K', 'q')
    k.ball(c, 47.5, 6.5, 3.4, 'yyyd', 'K')
    s.put('giant tea table', l, ('boards',) * 4, shadow=[(4, 48, 95, 62)])
    l = s.layer(5, 3, 'gear')                             # sofa
    c = l.canvas
    k.slab(c, 5, 4, 74, 34, 'a', 'p', 'P', 'K')
    for x in range(14, 72, 13):
        for y in (12, 20):
            c.rect(x, y, x + 1, y + 1, 'q')
    k.slab(c, 6, 26, 73, 42, 'a', 'p', 'P', 'K')
    c.v_line(39, 27, 41, 'q').v_line(40, 27, 41, 'q')
    for x in (0, 67):
        k.slab(c, x, 14, x + 12, 43, 'a', 'P', 'q', 'K')
    c.rect(4, 43, 9, 46, 'o').rect(70, 43, 75, 46, 'o')
    k.even(c)
    for g, wall in WALLSETS:
        s.put('giant sofa, ' + wall, l, (g + 'low', 'boards^', 'boards'), shadow=[(4, 42, 79, 47)], note='its back stands against the wall')
    for g, name in (('floor', 'giant cup'), ('boards', 'giant cup on boards')):
        l = s.layer(2, 2, 'wood')
        c = l.canvas
        k.ellipse(c, 15.5, 25, 15, 6, 'K'), k.ellipse(c, 15.5, 24.4, 13.8, 4.8, 'r'), k.ellipse(c, 15.5, 25, 10, 3, 'p')
        k.ellipse(c, 27, 14, 4.5, 6, 'K'), k.ellipse(c, 27, 14, 2.4, 3.8, 'R')
        for y in range(6, 26):
            r = 12 if y < 14 else 12 * math.sqrt(max(0, 1 - ((y - 14) / 13) ** 2))
            c.h_line(int(14 - r), int(14 + r), y, 'K')
            c.h_line(int(14 - r) + 1, int(14 + r) - 1, y, 'R') if r > 2 else None
            c.h_line(int(14 - r) + 1, int(14 + r * .5), y, 'r') if r > 4 else None
            if y in (13, 14, 15) and r > 3:
                c.h_line(int(14 - r) + 1, int(14 + r) - 1, y, 'P')
        k.ellipse(c, 14, 7, 13, 5.4, 'K'), k.ellipse(c, 14, 7, 11.8, 4.2, 'r'), k.ellipse(c, 14, 7.6, 9.8, 2.8, 'd')
        c.h_line(8, 12, 7, 'b')
        s.put(name, l, (g, g), shadow=[(4, 27, 31, 31)])
    l = s.layer(4, 2, 'gear')                             # window with ruffled curtains
    c = l.canvas
    c.box(10, 5, 53, 27, 'K', 'a').rect(13, 8, 50, 24, 't').rect(13, 18, 50, 24, 'm').rect(30, 6, 33, 26, 'a').h_line(11, 52, 15, 'a').h_line(11, 52, 16, 'c').v_line(33, 6, 26, 'c')
    c.rect(4, 2, 59, 4, 'K').h_line(5, 58, 3, 'Y')
    for x0, x1, flip in ((4, 20, 0), (43, 59, 1)):
        for y in range(5, 29):
            for x in range(x0, x1 + 1):
                u = x - x0 if not flip else x1 - x
                w = 16 - (y - 5) * .55 if y < 19 else 8.5 + (y - 19) * .3
                if u <= w:
                    c.dot(x, y, 'K' if u + 1 > w or u == 0 or y == 28 else 'y' if y in (18, 19) else 'Pp'[(u // 2) % 2] if u % 4 != 3 else 'q')
    frill(c, 5, 58, 4, 'p', 'q')
    k.even(c)
    for g, wall in WALLSETS:
        s.put('window with ruffles, ' + wall, l, (g + 'mid', g + 'low'))
    for ink, name in (('pPq', 'heart rug'),):
        l = s.layer(5, 4, 'gear')
        c = l.canvas
        def inside(x, y, q):
            u, v = (x - 39.5) / (39 - q), (y - 24 + 0) / (30 - q)
            return (u * u + v * v * 1.5 - .62) ** 3 + u * u * v ** 3 * 2.2 < 0
        for y in range(64):
            for x in range(80):
                c.dot(x, y, 'K') if inside(x, y, 0) else None
                c.dot(x, y, 'a') if inside(x, y, 1.4) else None
                c.dot(x, y, ink[1]) if inside(x, y, 5) else None
                c.dot(x, y, ink[0]) if inside(x, y, 9) else None
        k.even(c)
        s.put(name, l, ('floor',) * 4, [[0] * 5] * 4, note='walked on')
        s.put(name + ' on boards', l, ('boards',) * 4, [[0] * 5] * 4, note='walked on')
    k.dais(s, 'gear', 'abc', 'bb', 'pPq', 'K', ground='carpet')
    k.statue(s, 'gear', 'abcd', 'bcd', 'K')
    k.statue(s, 'gear', 'abcd', 'bcd', 'K', ('carpet', 'carpet'), 'ball statue on carpet')


def cup(c, x, y, a, b):
    k.ellipse(c, x, y + 4, 9, 4, 'K'), k.ellipse(c, x, y + 3.6, 7.8, 2.8, a)
    k.ellipse(c, x + 7, y, 3, 3, 'K')
    k.ellipse(c, x, y, 6.5, 5.4, 'K'), k.ellipse(c, x, y, 5.3, 4.2, b), k.ellipse(c, x, y - 2, 5.3, 2.2, a), k.ellipse(c, x, y - 1.7, 3.8, 1.2, 'd')


def kitchen(s):
    l = s.layer(4, 5, 'wood')                             # the stove
    c = l.canvas
    k.slab(c, 1, 12, 62, 76, 'r', 'r', 'R', 'K')
    c.box(20, 0, 43, 14, 'K', 'P').h_line(21, 42, 1, 'p').h_line(21, 42, 13, 'q')
    c.rect(2, 13, 61, 30, 'R').h_line(1, 62, 31, 'K').h_line(2, 61, 32, 's')
    for x in (16, 47):
        k.ellipse(c, x, 22, 11, 6.6, 'K'), k.ellipse(c, x, 22, 9, 5, 's'), k.ellipse(c, x, 22, 6, 3, 'K')
    for i in range(4):
        k.ball(c, 11 + i * 14, 38, 3.4, 'yyyd', 'K')
    c.box(8, 45, 55, 70, 'K', 's').rect(9, 46, 54, 69, 'R').box(13, 52, 50, 66, 'K', 'e').rect(14, 57, 49, 65, 'd')
    for x in (18, 28, 38):
        k.polygon(c, [(x, 65), (x + 4, 55), (x + 8, 65)], 'y'), k.polygon(c, [(x + 2, 65), (x + 4, 60), (x + 6, 65)], 'a')
    c.box(16, 47, 47, 50, 'K', 'y').rect(4, 76, 9, 78, 'K').rect(54, 76, 59, 78, 'K')
    k.even(c)
    s.put('giant stove', l, ('mid', 'low', 'floor^', 'floor', 'floor'), shadow=[(4, 76, 63, 79)])
    l = s.layer(5, 4, 'wood')                             # dresser with plates
    c = l.canvas
    k.slab(c, 2, 0, 77, 34, 'b', 'c', 'd', 'K')
    for y in (2, 18):
        c.rect(5, y, 74, y + 12, 'e').h_line(5, 74, y + 13, 'b')
        for i, x in enumerate((15.5, 31.5)):
            k.ellipse(c, x, y + 6, 7, 6.6, 'K'), k.ellipse(c, x, y + 6, 6, 5.6, 'r'), k.ellipse(c, x, y + 6, 3.6, 3.2, 'p' if i else 'T')
    k.slab(c, 0, 33, 79, 60, 'a', 'b', 'c', 'K')
    c.rect(1, 34, 78, 39, 'a').h_line(1, 78, 40, 'e')
    c.box(4, 43, 36, 57, 'd', 'b')
    k.ball(c, 20, 50, 2.6, 'yyyd', 'K')
    k.even(c)
    s.put('giant dresser', l, ('mid', 'low', 'floor^', 'floor'), shadow=[(3, 59, 79, 62)])
    l = s.layer(3, 3, 'wood')                             # a cake on a stand
    c = l.canvas
    k.ellipse(c, 23.5, 41, 13, 5, 'K'), k.ellipse(c, 23.5, 40, 11.8, 4, 'R'), c.box(20, 30, 27, 40, 'K', 'R')
    k.ellipse(c, 23.5, 30, 23, 8, 'K'), k.ellipse(c, 23.5, 29, 21.8, 7, 'r')
    for y in range(10, 30):
        c.h_line(7, 40, y, 'K').h_line(8, 39, y, 'b' if y > 20 else 'a').h_line(31, 39, y, 'c')
    k.ellipse(c, 23.5, 11, 17, 6, 'K'), k.ellipse(c, 23.5, 11, 15.8, 4.8, 'p')
    for x in range(8, 40):
        d = (3, 5, 6, 5, 3, 1, 0, 1)[x % 8]
        c.v_line(x, 12, 14 + d, 'p' if x < 31 else 'P')
    for x in (12, 20, 28, 36):
        k.ball(c, x, 9 + (2 if x in (20, 28) else 0), 2.8, 'pPPq', 'K')
    k.even(c)
    s.put('giant cake', l, ('floor',) * 3, shadow=[(8, 42, 42, 47)])


def toys(s):
    for i, (a, b, d) in enumerate((('p', 'P', 'q'), ('y', 'Y', 'o'))):
        l = s.layer(2, 2, 'gear')
        c = l.canvas
        k.slab(c, 1, 8, 30, 30, a, b, d, 'K')
        c.rect(1, 2, 30, 9, 'K').rect(2, 3, 29, 9, a).h_line(2, 29, 10, 'a').box(7, 14, 24, 27, 'a', b)
        if i == 0:
            k.ellipse(c, 13, 19, 3, 2.6, 'a'), k.ellipse(c, 18, 19, 3, 2.6, 'a'), k.polygon(c, [(10, 20), (21, 20), (16, 25)], 'a')
        else:
            k.polygon(c, [(15.5, 15), (21, 25), (10, 25)], 'a')
        s.put('toy block, ' + ('heart', 'peak')[i], l, ('floor', 'floor'), shadow=[(4, 29, 31, 31)])
    l = s.layer(4, 4, 'gear')                             # a stuffed bear, sitting
    c = l.canvas
    r = 'yYYo'
    for x in (17, 46):
        k.ball(c, x, 8, 7, r, 'K'), k.ellipse(c, x, 9, 3.4, 3.4, 'p')
    k.ball(c, 31.5, 42, 19, 'YYYo', 'K'), k.ellipse(c, 31.5, 44, 11, 12, 'y')
    for x in (11, 52):
        k.ball(c, x, 36, 7, r, 'K')
    for x in (14, 49):
        k.ball(c, x, 54, 9, r, 'K'), k.ellipse(c, x, 55, 5, 5, 'p')
    k.ball(c, 31.5, 18, 17, r, 'K', .9), k.ellipse(c, 31.5, 24, 8, 6, 'a'), k.ellipse(c, 31.5, 21, 3, 2, 'K')
    c.rect(23, 15, 25, 18, 'K').rect(38, 15, 40, 18, 'K').dot(23, 15, 'a').dot(38, 15, 'a').v_line(31, 23, 26, 'K')
    k.polygon(c, [(31, 36), (18, 31), (18, 41)], 'q'), k.polygon(c, [(32, 36), (45, 31), (45, 41)], 'q'), k.ball(c, 31.5, 36, 3.6, 'pPPq', 'K')
    k.even(c)
    for g, name in (('floor', 'giant bear'), ('carpet', 'giant bear on carpet')):
        s.put(name, l, (g,) * 4, shadow=[(8, 58, 62, 63)])
    l = s.layer(2, 2, 'gear')                             # a spool of thread and its needle
    c = l.canvas
    k.ellipse(c, 15.5, 26, 13, 5, 'K'), k.ellipse(c, 15.5, 25, 12, 4, 'Y')
    for y in range(9, 25):
        c.h_line(6, 25, y, 'K').h_line(7, 24, y, 'P' if y % 3 else 'q').h_line(7, 12, y, 'p' if y % 3 else 'P')
    k.ellipse(c, 15.5, 7, 13, 5, 'K'), k.ellipse(c, 15.5, 6.4, 12, 4, 'y'), k.ellipse(c, 15.5, 6.4, 3, 1.6, 'o')
    for g, name in (('floor', 'giant spool'), ('carpet', 'giant spool on carpet'), ('boards', 'giant spool on boards')):
        s.put(name, l, (g, g), shadow=[(6, 27, 30, 31)])
    l = s.layer(1, 1, 'gear')
    c = l.canvas
    k.ball(c, 7.5, 7.5, 7, 'mmMM', 'K'), k.ellipse(c, 7.5, 7.5, 4.4, 4.4, 'M')
    for x, y in ((5, 5), (9, 5), (5, 9), (9, 9)):
        c.rect(x, y, x + 1, y + 1, 'K')
    s.put('giant button', l, ('floor',), [[0]], note='lies on the floor, walked on')
