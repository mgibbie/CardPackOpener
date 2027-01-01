"""The hollow of the hive: walls and pillars of six-sided cells, cells that glow, honey, roots"""
import math

from build import Layer
from canvas import Canvas
from gymkit import ellipse, line, polygon
from hisui import LETTERS, ROCK, around, rim, tile
import hisui_under as under

# 1 outline; 2-7 wax, light to deep; 8-11 honey, light to deep; 12-14 the glow; 15 the dark in a cell
HIVE = {' ': 0, 'K': 1, 'a': 2, 'b': 3, 'c': 4, 'd': 5, 'e': 6, 'f': 7, 'h': 8, 'H': 9, 'j': 10, 'J': 11, 'g': 12, 'G': 13, 'q': 14, 'x': 15}
LETTERS['hive'] = HIVE
WAX = 'fff0b8 f8d480 e4ac50 bc8038 865424 5c381c'
COLOURS = '3c2416 fff0b8 f8d480 e4ac50 bc8038 865424 5c381c ffe88c f8b828 d88414 a05c10 fffce0 fff098 ffd850 2c1a14'.split()


def cell(u, v, full=0):
    """one six-sided cell, 8 wide, a row every 8: '' its rim, else how it is filled. u, v in 0..7, the vertical rim at u = 0"""
    if v == 0 and u in (3, 4, 5) or v == 1 and u in (1, 2, 6, 7) or v > 1 and u == 0:
        return 'b' if v > 1 or u < 4 else 'c'
    top = 2 if u in (3, 4, 5) else 3
    if full == 1:
        return 'b' if (u, v) in ((3, 3), (3, 4), (2, 4)) else 'c' if v < 7 else 'd'
    return 'f' if v < top + 2 or u == 1 else 'e' if v < 7 else 'd'


def comb(x, y, seed=0):
    row, off = y // 8, y // 8 % 2 * 4
    n = (x + off) // 8 % 2 * 3 + row * 5 + seed
    return cell((x + off) % 8, y % 8, 1 if n % 4 == 1 else 0)


FACES = tuple([''.join(comb(x, y + k * 8) for x in range(16)) for y in range(8)] for k in (0, 1))
FOOT = [''.join(comb(x, y, 2) for x in range(16)) for y in range(5)] + ['e' * 16, 'f' * 16, 'K' * 16]


def roof(s):
    """wax from above, a net of cells that one hardly sees"""
    def one(x, y, n):
        k = cell((x + y // 8 % 2 * 4) % 8, y % 8)
        return 'f' if k in 'bc' and (x + y) % 2 else 'e'
    c = tile(255, one, ROCK)
    s.grounds['roof'] = [s.piece(c.px[y:y + 8, x:x + 8], 'rock') for y in (0, 8) for x in (0, 8)]


def honey(s, c='p', name='honey that has run together'):
    """honey that has run together: solid, a bright thread along its far side"""
    def colour(x, y, near):
        d, at = rim(x, y, near, 9)
        if d < 0:
            return None
        if at and d == 0:
            return 'K'
        if at and d == 1:
            return 'J' if 'n' in at else 'h'
        if at and d == 2 and 'n' in at:
            return 'j'
        return 'h' if y == 5 and 2 < x < 8 or y == 6 and 1 < x < 4 else 'j' if y == 13 and 8 < x < 13 else 'H'
    s.letters[c] = {'name': name, 'solid': True, **around(lambda near: s.ground_tile([Layer(tile(near, colour, HIVE), 'hive')], 0, 'floor')), 'joins': 'CKW'}


def glow_cells(w=3, n=0):
    """cells of the wall with light in them, w x 2"""
    c = Canvas(w * 16, 32, HIVE)
    for y in range(8, 29):
        for x in range(c.w):
            off = y // 8 % 2 * 4
            i, u, v = (x + off) // 8, (x + off) % 8, y % 8
            k = cell(u, v)
            m = w * 2
            if k in 'bc' or not (0 < i < m - (off == 0)) or (i * 3 + y // 8 * 2 + n) % 5 == 0:
                continue
            c.dot(x, y, 'G' if v in (2, 7) or u in (1, 7) else 'g' if 2 < u < 6 and 3 < v < 6 else 'G')
    return c


def pillar(w=2, h=4):
    """a comb that hangs from the roof to the floor"""
    c, m = Canvas(w * 16, h * 16, HIVE), w * 8 - .5
    for y in range(c.h - 1):
        r = (m - .5) * (.78 + .22 * abs(2 * y / c.h - 1) ** 1.6) - max(0, y - c.h + 5) * .8
        for x in range(c.w):
            f = (x - m) / r
            if abs(f) > 1:
                continue
            a = m + math.asin(f) * r * .92                                     # cells grow narrow toward its sides
            k = comb(round(a) % 16, y % 16, 1)
            k = {'b': 'c', 'c': 'd', 'd': 'e'}.get(k, k) if f > .45 else {'c': 'b', 'b': 'a'}.get(k, k) if f < -.45 else k
            c.dot(x, y, 'K' if abs(f) > 1 - 1 / r else k)
    for k in range(w * 2):                                              # wax that ran down and lies round its foot
        q = (3.4, 4.6, 3.8, 4.4)[k % 4]
        ellipse(c, 4 + k * 8 - (k > 1), c.h - q - .5, 4.6, q, 'K'), ellipse(c, 4 + k * 8 - (k > 1), c.h - q - .5, 3.6, q - 1, 'c' if k < w * 2 - 1 else 'd'), c.h_line(2 + k * 8, 4 + k * 8, round(c.h - q * 2 + 1), 'b')
    ellipse(c, m, 6, m - .4, 5.6, 'K'), ellipse(c, m, 6, m - 1.4, 4.6, 'c'), ellipse(c, m - 1, 5.4, m - 4, 3, 'b')
    return c


def seat():
    """the comb before which the queen sits, 5 x 4: a half round of great cells, the ones in the middle full of light"""
    c = Canvas(80, 64, HIVE)
    for y in range(64):
        for x in range(80):
            d = math.hypot((x - 39.5) / 39, (y - 40) / 39) if y < 40 else abs(x - 39.5) / 39 * (1 + (y - 40) * .004)
            if d > 1 or y > 60:
                continue
            row, off = y // 12, y // 12 % 2 * 6
            i, u, v = (x + off + 2) // 12, (x + off + 2) % 12, y % 12
            edge = v == 0 and 4 < u < 8 or v == 1 and u in (3, 4, 8, 9) or v == 2 and u in (1, 2, 10, 11) or v > 2 and u in (0,) or v == 11 and u in (0, 1)
            near = math.hypot(x - 39.5, y - 34)
            if edge:
                k = 'H' if near < 21 else 'j' if near < 27 else 'b' if d < .8 else 'c'
            elif near < 13:
                k = 'g'
            elif near < 21:
                k = 'G'
            elif near < 27:
                k = 'q'
            else:
                full = (i * 3 + row * 5) % 4
                k = ('h' if v in (4, 5) and u in (3, 4) else 'H' if v < 10 else 'j') if full == 1 else 'x' if v < 5 or u == 1 else 'f' if v < 10 else 'e'
            c.dot(x, y, 'K' if d > .975 or y == 60 else k)
    c.rect(2, 57, 77, 59, 'd').h_line(2, 77, 57, 'b')
    return c


def root(kind):
    """a root of the great tree: down the wall (2 x 2), or over the floor (3 x 1)"""
    if kind == 'wall':
        c = Canvas(32, 32, HIVE)
        for pts in ([(8, 8), (10, 14), (7, 20), (9, 30)], [(20, 8), (18, 15), (22, 22), (19, 31)], [(18, 15), (13, 20), (13, 25)]):
            for r, k in ((2, 'K'), (1, 'e')):
                for a, b in zip(pts, pts[1:]):
                    line(c, *a, *b, r, k)
            for a, b in zip(pts, pts[1:]):
                line(c, a[0] - 1, a[1], b[0] - 1, b[1], 0, 'd')
        return c.rect(0, 0, 31, 7, 0)
    c = Canvas(48, 16, HIVE)
    for pts in ([(0, 9), (10, 7), (20, 10), (32, 6), (46, 8)], [(20, 10), (28, 13), (36, 13)]):
        for r, k in ((2, 'K'), (1, 'e')):
            for a, b in zip(pts, pts[1:]):
                line(c, *a, *b, r, k)
        for a, b in zip(pts, pts[1:]):
            line(c, a[0], a[1] - 1, b[0], b[1] - 1, 0, 'd')
    return c


def puddle(w, h, seed=0):
    c = Canvas(w * 16, h * 16, HIVE)
    ellipse(c, w * 8 - 1, h * 8, w * 8 - 3, h * 8 - 3, 'j')
    ellipse(c, w * 11 + seed, h * 11, w * 4, h * 4, 'j')
    p = c.copy()
    for y in range(c.h):
        for x in range(c.w):
            if p.get(x, y) and p.get(x - 1, y) and p.get(x + 1, y) and p.get(x, y - 1) and y + 1 < c.h and p.get(x, y + 1):
                c.dot(x, y, 'H')
    line(c, w * 4, h * 5, w * 8, h * 4, 1, 'h')
    return c.dot(w * 9 + 1, h * 4, 'h')


def put(s):
    under.on_wall(s, 'cells that glow in the wall', glow_cells(3), 'hive')
    under.on_wall(s, 'cells that glow in the wall, few', glow_cells(2, 1), 'hive')
    under.on_wall(s, 'roots down the wall', root('wall'), 'hive')
    s.thing('pillar of wax', [Layer(pillar(), 'hive')], 2, on=True)
    s.thing('comb where the queen sits', [Layer(seat(), 'hive')], 0, on=True)
    s.thing('root over the floor', [Layer(root('floor'), 'hive')], 0, on=True)
    s.thing('honey on the floor', [Layer(puddle(2, 1), 'hive')], 0, [(0, 0), (1, 0)], on=True)
    s.thing('honey on the floor, a lot', [Layer(puddle(3, 2, 2), 'hive')], 0, [(x, y) for x in range(3) for y in range(2)], on=True)


def shut(s):
    """the wall of wax that one opens: whole, 3 x 2 on the wall `W`; opened it is the `cave mouth`"""
    c = Canvas(48, 32, HIVE)
    for y in range(9, 32):
        for x in range(48):
            if ((x - 23.5) / 19) ** 4 + max(0, (22 - y) / 14) ** 4 < 1:
                k = cell((x + y // 8 % 2 * 4) % 8, y % 8, 1)
                c.dot(x, y, {'b': 'a', 'c': 'H', 'd': 'j'}[k if (x + y // 8 % 2 * 4) % 8 and y % 8 > 1 and k != 'b' else 'b' if k == 'b' and ((x + y // 8 % 2 * 4) % 8 == 0 or y % 8 < 2) else 'c'])
    p = c.copy()
    for y in range(8, 32):
        for x in range(1, 47):
            if p.get(x, y) and not (p.get(x - 1, y) and p.get(x + 1, y) and p.get(x, y - 1)):
                c.dot(x, y, 'K')
    under.on_wall(s, 'wall of wax over the mouth', c, 'hive')
