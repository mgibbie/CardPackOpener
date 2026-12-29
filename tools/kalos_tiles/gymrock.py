"""KalosGymrock: the gym of CYLLAGE. A cliff inside a hall, climbed by its coloured holds, with a waterfall down its middle."""
import math

import gymkit as k
from build import Layer
from grounds import E, N, S, W, depth, letter

PALETTES = {
    'hall': 'K 303848 a f0f0e8 b d0d4d8 c a8b0c0 d 788498 D 586478 n 404c60 y f0c850 Y c89030 m 88b0d8 M 7098c8 s 5878a8 S 446090 r e07050 R a84840',
    'rock': 'K 483430 a f8e8c0 b ecd0a0 c d8b480 d c09468 e a07850 f 7c5840 g 5c4038 r f06058 R b03848 y f8d848 Y c89028 l 68b0f0 L 3868b8 p 80d078',
    'water': 'K 284878 a ffffff b d8f4f8 c a8e0f0 d 70c0e8 e 4898d8 f 3070b8 g 285898 s d8b480 S a07850 t 7c5840 p 80d078 P 408850 q f8b0c0 Q c86888',
    'gear': 'K 303040 a f8f8f8 b d0d8e0 c 98a0b8 d 606880 y f8e070 Y d8a030 o 906030 r e86050 R a83848 g 90c878 G 488860 t f0d8a8 T c8a070 e 804830',
}


rib = k.stones(((3, 3), (11, 6), (5, 11), (13, 14)), 'bccddd', 'f', tall=1.25)


def face(x, y, near):
    if not near & W and x == 0 or not near & E and x == 15:
        return 'K'
    if not near & N and y < 3:
        return 'K' if y == 0 else 'f' if y == 1 or rib(x, y) == 'f' else 'e'
    if not near & S and y > 11:
        return 'K' if y == 15 else 'g' if y == 14 or rib(x, y) == 'f' else 'f'
    return rib(x, y)


def ledge(x, y, near):
    """the flat top of a step of the cliff: a lit lip in front, a dark foot where the face behind it comes down"""
    d, side = depth(x, y, near)
    if not near & S and y > 10:
        lip = 'bbbaaK'[y - 11 + (y == 11 and x % 8 in (2, 3, 4))]
        return 'K' if not near & W and x == 0 or not near & E and x == 15 else lip if y < 15 else 'd'
    if side in ('w', 'nw') and d < 2 or side in ('e', 'ne') and d < 2:
        return 'f' if d == 0 else 'd'
    return plain(x, y)


def plain(x, y):
    return 'd' if (x, y) in ((3, 4), (4, 4), (12, 12)) else 'c' if (x, y) in ((5, 4), (4, 5), (11, 12), (13, 12), (12, 13), (10, 3), (2, 11)) else 'b'


def hold(c, x, y, light, dark, big):
    r = 2.6 if big else 1.8
    k.ellipse(c, x, y, r + 1, r + .6, 'K')
    k.ellipse(c, x, y, r, r - .3, light)
    return c.h_line(int(x - r + 1), int(x + r - .4), int(y + r - 1), dark).dot(int(x - 1), int(y - 1), 'a')


def holds(kind):
    spots = {0: ((4, 4, 'r'), (11, 8, 'y'), (5, 13, 'l')), 1: ((11, 3, 'l'), (4, 8, 'r'), (12, 13, 'y')), 2: ((5, 3, 'y'), (12, 6, 'l'), (4, 11, 'r'), (12, 14, 'r'))}[kind]
    return spots


def fall(x, y, near):
    """the waterfall: bright streaks that run down, foam where it lands"""
    if not near & W and x < 3 or not near & E and x > 12:
        d = x if x < 8 else 15 - x
        return 'KtS'[d] if y % 8 < 7 or d else 't'
    if not near & N and y < 6:
        return 'a' if y < 2 else 'b' if y < 4 or (x // 3) % 2 else 'c'
    if not near & S and y > 7:
        w = 1.6 * math.sin(x * math.pi / 4)
        return 'a' if y > 10 + w else 'b' if y > 8 + w else streak(x, y)
    return streak(x, y)


def streak(x, y):
    a = (x * 5 + x // 3) % 16
    return 'b' if x % 8 == 2 and (y + a) % 16 < 9 else 'c' if x % 8 in (2, 3) or x % 8 == 6 and (y + a) % 16 < 6 else 'e' if x % 8 in (0, 5) and (y + a) % 16 > 4 else 'd'


def pool(x, y, near):
    d, side = depth(x, y, near)
    if d < 4:
        return ('K', 's', 'S', 'K')[d] if side in ('n', 'w', 'nw', 'ne', 'e') else ('K', 'S', 's', 's')[d]
    if d < 6 and side in ('n', 'w', 'nw'):
        return 'f'
    return 'c' if (x + 2 * (y % 8)) % 16 in (1, 2, 3) and y % 8 == 5 else 'd' if y % 8 == 6 and (x + 3) % 16 < 5 else 'e'


def make(general):
    s = k.Hall('Gymrock', PALETTES)
    s.mass('hall', 'KdcbbaacdK')
    s.wall('hall', (lambda x, y: 'K' if y == 0 else 'd' if y == 1 else 'y' if y < 5 else 'Y' if y == 5 else 'D' if y == 6 else 'c' if x % 16 == 0 else 'b',
                    lambda x, y: 'c' if x % 16 == 0 or y == 0 else 'a' if y == 1 else 'b',
                    lambda x, y: ('c' if x % 16 == 0 else 'b') if y < 9 else 'K' if y in (9, 15) else 'd' if y == 10 else 'D'))
    s.floor('hall', lambda x, y: 'S' if x == 15 or y == 15 else 'm' if x == 0 or y == 0 else 'M', {'M': 's', 'm': 's', 'S': 'n'}, name='floor of blue mats', joins='hd', deep=(8, 6))
    s.letters['f'] = letter(s, 'face of the cliff, 1 row or more', 'rock', s.pal['rock'][0], face, ground=None, solid=True, joins='hd')
    s.letters['k'] = letter(s, 'step of the cliff, walked on', 'rock', s.pal['rock'][0], ledge, ground=None, joins='')
    s.grounds['step'], s.grounds['step v'] = s.words(s.letters['k']['blob'][4]), s.words(s.letters['k']['blob'][7])
    s.floors['step'] = 'rock', plain, {'a': 'b', 'b': 'c', 'c': 'd', 'd': 'e'}, (6, 4)

    def climb(kind, shift=0):
        def tile(top, foot):
            c = s.canvas(1, 1, 'rock').fill(lambda x, y: True, lambda x, y: face(x, y, 255 - (0 if top else 0) - (S if foot else 0)))
            for x, y, v in holds(kind):
                hold(c, x, y, v, v.upper(), True)
            return s.ground_tile([Layer(c, 'rock')], 0, None)
        return tile
    three = [climb(i)(False, False) for i in range(3)]
    s.letters['h'] = {'name': 'coloured holds on the face: climbed up and down', 'fill': three}

    def drop(x, y, near):
        if not near & W and x == 0 or not near & E and x == 15:
            return 'K'
        if y < 2:
            return 'a' if y == 0 else 'c'
        if y == 15:
            return 'K'
        if y > 12:
            return 'g'
        arrow = 5 <= y <= 9 and abs(x - 7.5) < 9.5 - y and y > 4 and abs(x - 7.5) > 6.5 - y
        return 'a' if arrow else 'f' if 3 <= y <= 10 and abs(x - 7.5) < 10.5 - y and abs(x - 7.5) > 5.5 - y else 'd' if y > 9 else 'c'
    s.letters['d'] = letter(s, 'a low place in the face: jumped down, never up; 1 row, floor or step below', 'rock', s.pal['rock'][0], drop, 0x3B, None, joins='f')
    s.letters['u'] = letter(s, 'waterfall, 2 to 5 wide', 'water', s.pal['water'][0], fall, ground=None, solid=True, joins='')
    s.letters['p'] = letter(s, 'pool of clear water in a stone rim', 'water', s.pal['water'][0], pool, ground=None, solid=True)
    # where the water leaves the rock: a mouth above, a splash below
    l = s.layer(3, 2, 'rock')
    c = l.canvas.fill(lambda x, y: True, lambda x, y: rib(x, y))
    k.ellipse(c, 23.5, 27, 21, 21, 'f'), k.ellipse(c, 23.5, 28, 19, 19, 'g'), k.ellipse(c, 23.5, 30, 17, 17, 'K')
    w = s.layer(3, 2, 'water')
    w.canvas.fill(lambda x, y: ((x - 23.5) / 19) ** 2 + ((y - 34) / 14) ** 2 < 1, lambda x, y: 'a' if ((x - 23.5) / 16.5) ** 2 + ((y - 36) / 12) ** 2 > 1 else streak(x % 16, y % 16))
    s.put('spring in the rock', [l, w], ('step', 'step'), note='3 wide, on f right above a waterfall 3 wide')
    # furniture
    k.statue(s, 'gear', 'abcd', 'bcd', 'K')
    k.dais(s, 'gear', 'tTo', 'tt', 'yYr', 'K', ground='step')
    l = s.layer(3, 3, 'gear')                       # a wall to practise on
    c = l.canvas
    k.slab(c, 0, 0, 47, 41, 'a', 't', 'T', 'K')
    c.v_line(16, 1, 40, 'T').v_line(32, 1, 40, 'T').h_line(1, 46, 14, 'T').h_line(1, 46, 28, 'T')
    for x, y, a, b in ((8, 7, 'r', 'R'), (24, 10, 'y', 'Y'), (39, 6, 'g', 'G'), (12, 21, 'g', 'G'), (27, 23, 'r', 'R'), (40, 20, 'y', 'Y'), (7, 34, 'y', 'Y'), (22, 36, 'g', 'G'), (38, 34, 'r', 'R')):
        k.ellipse(c, x, y, 3.4, 2.8, 'K'), k.ellipse(c, x, y, 2.4, 1.8, a)
        c.h_line(x - 1, x + 1, y + 1, b)
    c.rect(2, 41, 5, 46, 'K').rect(42, 41, 45, 46, 'K')
    s.put('practice wall', l, ('top', 'low', 'floor^'), [[1] * 3] * 3)
    l = s.layer(2, 1, 'gear')
    k.slab(l.canvas, 1, 2, 30, 10, 'a', 'r', 'R', 'K')
    l.canvas.box(3, 10, 6, 14, 'K', 'd').box(25, 10, 28, 14, 'K', 'd')
    s.put('bench', l, ('floor',), shadow=[(3, 11, 31, 14)])
    l = s.layer(2, 2, 'gear')                       # shoes and ropes to lend
    c = l.canvas
    k.slab(c, 1, 1, 30, 28, 't', 'e', 'o', 'K')
    for y in (4, 12, 20):
        c.rect(3, y, 28, y + 6, 'K').h_line(3, 28, y + 6, 'T')
        for i, x in enumerate((4, 12, 20)):
            a = 'rgy'[(i + y) % 3]
            c.rect(x, y + 3, x + 6, y + 5, a).rect(x, y + 1, x + 2, y + 3, a).h_line(x, x + 6, y + 5, 'a')
    s.put('shelf of climbing shoes', l, ('low', 'floor^'), shadow=[(3, 28, 31, 30)])
    l = s.layer(1, 2, 'gear')
    c = l.canvas
    c.box(6, 0, 9, 5, 'K', 'c')
    for i, (r, a) in enumerate(((6.5, 'K'), (5.4, 'r'), (3.6, 'R'), (2.6, 'K'))):
        k.ellipse(c, 7.5, 13, r, r * 1.35, a)
    k.ellipse(c, 7.5, 13, 1.6, 4, 'b')
    s.put('coil of rope', l, ('top', 'low'))
    for name, r in (('boulder', 7.2),):
        l = s.layer(1, 1, 'rock')
        k.ball(l.canvas, 7.5, 8, r, 'abcdef', 'K', .92)
        l.canvas.h_line(5, 8, 8, 'e').v_line(8, 9, 11, 'e')
        s.put(name, l, ('step',), shadow=[(3, 12, 15, 15)])
        s.put(name + ' on the mats', l, ('floor',), shadow=[(3, 12, 15, 15)])
    l = s.layer(1, 2, 'gear')                       # the flag at the top
    c = l.canvas
    c.box(3, 2, 5, 30, 'K', 'b')
    k.polygon(c, [(6, 3), (15, 6), (6, 12)], 'r')
    c.h_line(6, 9, 11, 'R')
    s.put('flag of the summit', l, ('step', 'step'), [[0], [1]], over=1)
    return s, ('The gym of CYLLAGE. M the wall from above, W its face (2 or 3 rows), . blue mats. The cliff: k a step one walks on, f its face below it (solid), h coloured holds in the face '
               '(climbed both ways: put h in f, from a step down to the next), d a low place that is jumped down only (one row of face, not two). u waterfall and p pool, both solid; '
               '"spring in the rock" goes on f above the fall.')
