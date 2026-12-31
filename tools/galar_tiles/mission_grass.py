"""GalarMissionGrass: the hall of MOTOSTOKE's gym mission. Tall grass stands in beds between red paths, fires burn in iron bowls, and a
board over the stand counts to five."""
import math

from canvas import Canvas
from galar_inside import oval
from galar_mission import by_neighbours, ground, hanging_banner, mission
from galar_stadium import emblem, stand_things
from grounds import depth, letter

GRASS = 'l c4ec78 t 84c850 d 4c9c40 D 2c6c3c K 1c4430 r e08464 R c86850 s a84c40 S 803838 k 54283c w fff0e0 W f0b898 g c8c4d0 G 8c889c h 54506c'
FIRE = 'K 38283c * fffce0 y fce860 o f8a838 O f06830 r c83c30 a d8d4e4 b a09cb4 c 706c88 d 484460 A f8cc80 B d09048 C 98602c x a84c40 w ffffff'


def path(variant):
    """red running floor, joined in broad mats"""
    def colour(x, y):
        if y == 15 or x == 15 and variant != 2:
            return 's'
        if y == 0:
            return 'r'
        return 'r' if variant == 1 and (x, y) in ((4, 5), (5, 5), (10, 10), (11, 10)) else 'R'
    return colour


TUFT = ['.......l........', '...l...tl...l...', '...t..lt.t..t...', '.l.tl..tt..lt.l.', '..ttt.dtt.dtt.t.', '..dtt.dttd.ttdt.', '...dttdttdttdt..', '....dttttttdd...',
        '.....dttttd.....', '......DDDD......']


def tall(x, y):
    """a tuft of blades to each half of a tile, the lower one half a place further on, over the dark of the bed"""
    for row in (0, 8, -8):
        v = y - row
        if 0 <= v < 10:
            p = TUFT[v][(x + (8 if row else 0)) % 16]
            if p != '.':
                return p
    return 'D' if (x + y * 3) % 7 == 0 else 'd'


def bed(x, y, near):
    """a bed of grass: a kerb of steel round it, low enough to step over"""
    d, side = depth(x, y, near)
    if d < 3:
        return ('K', 'g' if 'n' in side or side == 'w' else 'G', 'h')[d]
    if d == 3 and side in ('n', 'w', 'nw', 'ne', 'sw'):
        return 'D'
    return tall(x, y)


def flame(c, cx, foot, tall_, wide, lean=0):
    """a fire of four tones"""
    for k, (tone, s) in enumerate((('r', 1), ('O', .84), ('o', .62), ('y', .4), ('*', .2))):
        h, w = tall_ * (.3 + .7 * s), wide * s
        for y in range(int(foot - h), foot + 1):
            t = (foot - y) / h
            half = w * max(0, math.sin(math.pi * (.14 + .86 * max(0, min(1, t))) ** .62)) ** .9
            mid = cx + lean * t * t * 3 + math.sin(t * 7 + 1) * wide * .13
            for x in range(c.w):
                if abs(x - mid) <= half:
                    c.dot(x, y, tone)
    return c


def brazier(s):
    """an iron bowl on a foot with a fire in it, one wide and two high"""
    c = s.paper(1, 2, 'fire')
    flame(c, 7.5, 17, 16, 6)
    c.fill(lambda x, y: 16 <= y <= 22 and abs(x - 7.5) < 7.6 - (y - 16) * .55, 'K').fill(lambda x, y: 17 <= y <= 21 and abs(x - 7.5) < 6.6 - (y - 16) * .55, lambda x, y: 'a' if x < 4 else 'b' if x < 9 else 'c')
    c.h_line(1, 14, 16, 'B').h_line(0, 15, 17, 'K')
    return c.rect(6, 23, 9, 27, 'c').v_line(5, 23, 27, 'K').v_line(10, 23, 27, 'K').v_line(7, 23, 27, 'a').box(3, 27, 12, 30, 'K', 'c').h_line(4, 11, 28, 'b')


def great_brazier(s):
    """the hall's own fire on a stone, three wide and four high"""
    c = s.paper(3, 4, 'fire')
    flame(c, 23.5, 34, 33, 14, .4)
    for x, h in ((13, 13), (35, 11)):
        flame(c, x, 34, h, 4)
    c.fill(lambda x, y: 32 <= y <= 44 and abs(x - 23.5) < 21.6 - (y - 32) * .8, 'K')
    c.fill(lambda x, y: 34 <= y <= 43 and abs(x - 23.5) < 20.6 - (y - 32) * .8, lambda x, y: 'a' if x < 12 else 'b' if x < 26 else 'c' if x < 36 else 'd').rect(3, 33, 44, 35, 'B').h_line(3, 44, 33, 'A').h_line(2, 45, 36, 'K').h_line(2, 45, 32, 'K').v_line(2, 32, 36, 'K').v_line(45, 32, 36, 'K')
    c.box(12, 45, 35, 50, 'K', 'c').h_line(13, 34, 46, 'a')
    c.box(5, 50, 42, 62, 'K', 'b').rect(6, 51, 41, 53, 'a').h_line(6, 41, 54, 'K').rect(6, 59, 41, 61, 'c')
    for x in (14, 24, 34):
        c.v_line(x, 55, 61, 'c')
    return c


def rail(s):
    """a low steel railing with a red band, by its neighbours"""
    def draw(near):
        n, e, south, w = near & 1, near & 2, near & 4, near & 8
        c = Canvas(16, 16, s.alphabet['fire'][0])
        if e or w or not (n or south):
            x0, x1 = 0 if w else 6, 15 if e else 9
            c.rect(x0, 4, x1, 10, 'O').h_line(x0, x1, 3, 'K').h_line(x0, x1, 4, 'A').h_line(x0, x1, 9, 'r').h_line(x0, x1, 10, 'r').h_line(x0, x1, 11, 'K')
            for x in range(x0, x1 + 1):
                if x % 8 in (2, 3):
                    c.v_line(x, 5, 8, 'w')
        for on, y0, y1 in ((n, 0, 4), (south, 4, 15)):
            if on:
                c.rect(6, y0, 9, y1, 'O').v_line(5, y0, y1, 'K').v_line(10, y0, y1, 'K').v_line(6, y0, y1, 'A').v_line(9, y0, y1, 'r')
        if not (e and w and not n and not south) and not (n and south and not e and not w):
            c.box(4, 1, 11, 14, 'K', 'b').rect(5, 2, 7, 4, 'w').v_line(5, 5, 13, 'a').v_line(10, 2, 13, 'c').h_line(5, 10, 5, 'K')
        return c
    return draw


def start_line(s):
    """chequers across the way, two wide"""
    return s.paper(2, 1, 'grass').fill(lambda x, y: 3 <= y <= 12, lambda x, y: 'k' if y in (3, 12) else 'w' if (x // 4 + (y - 4) // 4) % 2 else 'S')


def chevron(s):
    """an arrow on the path that points N"""
    c = s.paper(1, 1, 'grass')
    return c.fill(lambda x, y: 0 <= y - 2 - abs(x - 7.5) < 3.6 or 0 <= y - 7 - abs(x - 7.5) < 3.6, 'W')


def board(s, kind, points):
    """over the stand, eight wide and four high: the town's fire and five balls, `points` of them lit"""
    c = s.paper(8, 4, 'flag')
    c.box(2, 3, 125, 60, 'K', 'V').h_line(3, 124, 4, 'v').h_line(3, 124, 5, 'v').rect(3, 57, 124, 59, 'k').box(6, 8, 121, 54, 'K', 'k')
    for x in range(12, 122, 9):
        c.dot(x, 10, 'y').dot(x, 52, 'y')
    c.box(48, 15, 80, 16, 'K').rect(10, 14, 117, 16, 'D')
    emblem(s, c, 55, 11, kind)
    for i in range(5):
        x, y, lit = 19.5 + i * 22, 39.5, i < points
        ring = lambda r: lambda a, b: math.hypot(a - x, b - y) < r
        c.fill(ring(9.4), 'V').fill(ring(8.4), 'K')
        if lit:
            c.fill(ring(7.4), lambda a, b: 'm' if b < y - 1 else '*').fill(lambda a, b: ring(7.4)(a, b) and abs(b - y) < 1.2, 'K').fill(lambda a, b: ring(7.4)(a, b) and a + b < x + y - 7, 'a')
            c.fill(ring(3.1), 'K').fill(ring(2), 'y')
        else:
            c.fill(ring(7.4), 'V').fill(ring(6.2), 'k')
    return c


def make(general):
    del general
    s, kind = mission('Grass', 'Motostoke', {'grass': GRASS, 'fire': FIRE})
    plain, a = s.square('grass', path(0)), s.square('grass', path(1))
    s.letters['.'] = {'name': 'red path', 'fill': [plain, plain, a, plain, plain]}
    ground(s, 'path', plain, s.square('grass', lambda x, y: {'R': 's', 's': 'S', 'r': 'R'}[path(0)(x, y)]))
    s.letters['g'] = letter(s, 'tall grass in a bed with a kerb, 2 by 2 or more: wild POKEMON', 'grass', s.alphabet['grass'][0], bed, behaviour=2, ground=None)
    s.letters['r'] = by_neighbours(s, 'fire', rail(s), 'red railing', 'path')
    s.put('brazier', brazier(s), ['path'], over=1)
    s.put('great brazier', great_brazier(s), ['path'], over=2)
    s.put('start line', start_line(s), ['path'], free=1, shadow=False)
    s.put('arrow', chevron(s), ['path'], free=1, shadow=False)
    for n in range(6):
        s.put('board, %d points' % n, board(s, kind, n), ['roof'], rows=['top', 'mid', 'low', 'open'])
    stand_things(s, kind, 'path', False)
    hanging_banner(s, kind)
    return s, NOTES


NOTES = """GalarMissionGrass: the hall of MOTOSTOKE's gym mission. Primary Building: sheet ["hoenn","GalarMissionGrass","Building"]. The stands (H A a E e V | _ W i u j) and their stamps are those of GalarPitch.
. red path, 2 wide or more; g a bed of tall grass with its kerb, walked on, wild POKEMON (behaviour 2); r red railing by its neighbours.
'board, 0 points' .. 'board, 5 points' 8x4 on the N stand from y 0: two rows of roof, two of crowd; change it as the points come in. 'brazier' 1x2, 'great brazier' 3x4, 'start line' 2x1 and 'arrow' 1x1 are walked on."""
