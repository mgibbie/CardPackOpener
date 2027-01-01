"""TEMPLE OF SINNOH on the peak: a floor of white slabs on a wall of white blocks, gold set into it, huge fluted columns, the statues of ten POKéMON of
long ago, a golden wheel; and the same after its fall. All of it in one bank, `marble`; fire and light of the sky in the bank `glare`."""
import math

from build import Layer
from canvas import Canvas
from grounds import SIDES
from hisui import E, LETTERS, N, S, W, around, rim, tile
from hisui_mass import Egg, mass

MARBLE = {' ': 0, 'K': 1, 'a': 2, 'b': 3, 'c': 4, 'd': 5, 'e': 6, 'f': 7, 'y': 8, 'Y': 9, 'O': 10, 'o': 11, 's': 12, 'x': 13, 'm': 14, 'M': 15}
# K line, a..f the stone from light to deep, y Y O o gold, s its cool shade on the floor, x a hole, m M dust and dry moss in the ruin
MARBLE_COLOURS = '3a3440 fffdf4 eee8dc d6cec2 b2aaa2 8a8482 605a62 fff0a4 f0c850 bc8c34 7c5828 c4c0c8 201c28 c8bc98 a09470'.split()
GLARE = {' ': 0, 'w': 1, 'y': 2, 'Y': 3, 'o': 4, 'r': 5, 'R': 6, 'q': 7, 'Q': 8, 'a': 9, 'b': 10, 'c': 11, 'd': 12, 'e': 13, 'g': 14, 'G': 15}
# w y Y o r R q Q the rift, white to dark red; a b c d e the stair of light, white to blue; g G gold light
GLARE_COLOURS = 'ffffff fff0c0 fcc070 f07c4c d84048 a02848 682048 40203c fcffff dcf8fc b0e4f4 80c4e4 5894c8 fcf0b0 ecc868'.split()
LETTERS.setdefault('marble', MARBLE)
LETTERS.setdefault('glare', GLARE)


# ---- the floor ---------------------------------------------------------------------------------------------------------------------------

def slab(x, y):
    """one slab a tile, its joints fine"""
    return 'd' if x == 15 or y == 15 else 'b' if x == 0 or y == 0 else 'c'


def coping(x, y, near, plain=slab):
    """the floor's edge where it ends in the air: a kerb of cut stone; in the S its face, a hand high, below it"""
    d, at = rim(x, y, near, 4, ((0,) * 16,) * 2, 1)
    if not at:
        return plain(x, y)
    if len(at) == 2:
        a, b = min(x, 15 - x), min(y, 15 - y)
        if at[0] == 'i':
            d = max(a, b)
            if d > 5:
                return plain(x, y)
        else:
            d, at = min(a, b), at[0] if b < a else 'w'
    along = x if at in ('n', 's') else y
    inks = {'n': 'KaabcO', 's': 'KeddfaO', 'w': 'KabcO', 'in': 'KaabO', 'is': 'KeddfO'}.get(at, 'KabcO')
    if d >= len(inks):
        return plain(x, y)
    k = inks[d]
    return ('f' if at == 's' else 'd') if k in 'abcde' and along == 7 and 0 < d < 4 else k


def torn(x, y, near):
    """the floor's edge where a part of it has fallen: ragged, its broken stone seen in the S"""
    d, at = rim(x, y, near)
    if not at or d > 5:
        return slab(x, y)
    if d < 0:
        return None
    low = at[-1] == 's' and at != 'is' or at[0] == 's'
    return 'K' if d == 0 or low and d == 4 and (x * 5) % 7 < 2 else 'f' if low and d < 3 else 'e' if low and d == 3 else 'b' if d == 1 else slab(x, y)


CRACKS = (
    [(9, 0), (9, 1), (8, 2), (8, 3), (7, 4), (7, 5), (6, 5), (5, 6), (5, 7), (4, 8), (3, 8), (2, 9), (1, 9), (0, 10), (8, 5), (9, 6), (10, 7), (10, 8), (11, 9), (12, 9)],
    [(0, 5), (1, 5), (2, 6), (3, 6), (4, 7), (5, 7), (6, 8), (7, 8), (8, 9), (8, 10), (9, 11), (9, 12), (10, 13), (10, 14), (11, 15), (7, 7), (8, 6), (9, 5), (10, 5), (11, 4)],
    [(4, 0), (4, 1), (5, 2), (5, 3), (6, 4), (6, 5), (6, 6), (7, 7), (7, 8), (8, 9), (8, 10), (7, 11), (7, 12), (6, 13), (6, 14), (5, 15)],
)


def slabs():
    c = Canvas(16, 16, MARBLE)
    for y in range(16):
        for x in range(16):
            c.dot(x, y, slab(x, y))
    return c


def cracked(kind=0):
    """a slab with a crack (0 to 2), with a corner gone (3), sunk and full of dust (4)"""
    c = slabs()
    if kind < 3:
        for x, y in CRACKS[kind]:
            c.dot(x, y, 'f')
            if x + 1 < 16 and (x + 1, y) not in CRACKS[kind]:
                c.dot(x + 1, y, 'b')
    elif kind == 3:
        for y in range(16):
            for x in range(16):
                q = (15 - x) + (15 - y) + (0, 1, 0, 2, 1, 1, 0, 1)[(x * 3 + y) % 8]
                if q < 12:
                    c.dot(x, y, 'f' if q > 9 else 'm' if (x * 5 + y * 3) % 7 else 'M')
    else:
        for y in range(1, 15):
            for x in range(1, 15):
                c.dot(x, y, 'f' if x == 1 or y < 3 else 'e' if y == 3 or x == 2 else 'm' if (x * 5 + y * 3) % 11 else 'M')
        c.art(5, 7, ['cb ', 'dcK', ' ee']).art(9, 10, ['bc', 'ee'])
    return c


def gold_line(near):
    """a band of gold set into the slabs; it runs on to each neighbour that has it"""
    c = slabs()
    arms = [(5, 5, 10, 10)] + [r for bit, r in ((N, (5, 0, 10, 5)), (S, (5, 10, 10, 15)), (W, (0, 5, 5, 10)), (E, (10, 5, 15, 10))) if near & bit]
    on = {(x, y) for a, b, d, e in arms for x in range(a, d + 1) for y in range(b, e + 1)}
    gone = lambda x, y: 0 <= x < 16 and 0 <= y < 16 and (x, y) not in on
    for x, y in on:
        line = any(gone(x + i, y + j) for i in (-1, 0, 1) for j in (-1, 0, 1))
        lit = not line and (gone(x - 2, y) or gone(x, y - 2))
        c.dot(x, y, 'O' if line else 'y' if lit else 'Y')
    return c


def wall(near):
    """the wall of white blocks under the floor (or behind it): coping on its first row, a foot on its last"""
    c = Canvas(16, 16, MARBLE)
    for y in range(16):
        for x in range(16):
            v, joint = y % 8, (x + y // 8 * 8) % 16
            c.dot(x, y, 'd' if v == 7 or joint == 15 else 'a' if v == 0 or joint == 0 else 'b')
    if not near & N:
        for y, k in enumerate('KaabbOfd'):
            c.h_line(0, 15, y, k)
    if not near & S:
        for y, k in enumerate('acccdfK', 9):
            c.h_line(0, 15, y, k)
        c.v_line(15, 10, 13, 'e')
    if not near & W:
        c.v_line(0, 0, 15, 'K').v_line(1, 1, 14, 'a')
    if not near & E:
        c.v_line(15, 0, 15, 'K').v_line(14, 1, 14, 'e')
    return c


def bare(s, cliffs=False):
    """the few letters a summit needs: `.` snow, `d` trodden snow, `S` stairs, `C` a cliff"""
    from hisui import cliff, ground, lawn_tile, stairs
    s.letters['.'] = {'name': 'lawn', 'fill': [s.metatile(s.grounds['lawn'], [0] * 4, 0)], 'loose': [s.ground_tile([Layer(lawn_tile(k), 'leaf')]) for k in (1, 2)]}
    ground(s, 'd', 'earth')
    if cliffs:
        cliff(s, 'C', against='d', holds='')
    stairs(s)


def put_floor(s, sky='O', stairs='W', snow='.', ruin=True):
    """`#` slabs, `%` the same broken, `G` a band of gold in them, `Q` the wall under and behind them. They end in a kerb on the sky or the snow"""
    def rims(ground, edge=coping):
        return around(lambda near: s.cell([Layer(tile(near, edge, MARBLE), 'marble')], 0, 0, None if near == 255 else ground, False, 0))
    s.letters['#'] = {'name': 'white slabs', **rims(s.grounds['sky']), 'joins': '%GQS' + stairs}
    a = rims(s.grounds['lawn'])
    s.letters['#'].setdefault('against', {})[snow] = {'blob': a['blob'], 'inner': a['inner']}
    middle = s.letters['#']['blob'][4]
    s.grounds['marble'] = s.meta[middle - 512][:4]
    if ruin:
        broken = [s.ground_tile([Layer(cracked(k), 'marble')], 0, 'marble') for k in range(5)]
        s.letters['%'] = {'name': 'the same slabs after the fall: cracks, a corner gone, dust', **rims(s.grounds['sky'], torn), 'loose': [middle] * 5 + broken[:4], 'rare': broken[3:], 'joins': '#GQS' + stairs}
    look = {v: s.ground_tile([Layer(gold_line(v), 'marble')], 0, 'marble') for v in SIDES.values()}
    s.letters['G'] = {'name': 'a band of gold in the slabs', 'mask': {k: look[v] for k, v in SIDES.items()}}
    face = {v: s.cell([Layer(wall(v), 'marble')], 0, 0, None, True, 0) for v in SIDES.values()}
    s.letters['Q'] = {'name': 'wall of white blocks', 'solid': True, 'level': 0, 'mask': {k: face[v] for k, v in SIDES.items()}}
    s.letters[sky]['joins'] = s.letters[sky].get('joins', '') + '#%GQ' + stairs


# ---- columns -----------------------------------------------------------------------------------------------------------------------------

FLUTE = 'KbaacbaacbbccbccdccdddeddeeK'


def shaft(c, x0, y):
    for i, k in enumerate(FLUTE):
        c.dot(x0 + i, y, k)
    return c


def square(c, x0, x1, y0, y1, gold=False):
    """a cut block, its upper face seen as a bright line"""
    c.rect(x0, y0, x1, y1, 'K').rect(x0 + 1, y0 + 1, x1 - 1, y1 - 1, 'c').rect(x0 + 1, y0 + 1, x1 - 1, y0 + 2, 'a').v_line(x0 + 1, y0 + 1, y1 - 1, 'a').rect(x1 - 5, y0 + 3, x1 - 1, y1 - 1, 'd').h_line(x0 + 1, x1 - 1, y1 - 1, 'e')
    if gold:
        c.h_line(x0 + 1, x1 - 1, y0 + 4, 'Y').h_line(x0 + 1, x1 - 1, y0 + 5, 'O')
    return c


def cushion(c, mid, y0, radii):
    for y, r in enumerate(radii, y0):
        for x in range(mid - r, mid + r):
            u = (x + .5 - mid) / r
            c.dot(x, y, 'K' if abs(u) > .94 else 'a' if u < -.4 else 'b' if u < .1 else 'c' if u < .5 else 'd' if u < .75 else 'e')
    return c


SNAPPED = (6, 5, 3, 2, 3, 5, 6, 8, 9, 8, 6, 5, 5, 7, 10, 12, 13, 12, 10, 9, 10, 12, 15, 17, 18, 17, 16, 15)


def column(h=6, how='whole'):
    """a huge fluted column, 3 x h: whole, or snapped off"""
    c = Canvas(48, h * 16, MARBLE)
    foot = h * 16 - 1
    for y in range(20 if how == 'whole' else 0, foot - 12):
        shaft(c, 10, y)
    if how == 'whole':
        square(c, 2, 45, 0, 9, True)
        cushion(c, 24, 10, (20, 20, 19, 19, 18, 17, 16, 15))
        c.rect(9, 18, 38, 21, 'K').rect(10, 19, 37, 20, 'Y').h_line(10, 24, 19, 'y').h_line(10, 37, 20, 'O')
    else:
        for i, n in enumerate(SNAPPED):
            c.rect(10 + i, 0, 10 + i, n - 1, ' ').dot(10 + i, n, 'K')
            if 0 < i < 27:
                for k, ink in enumerate('abbccf', 1):
                    c.dot(10 + i, n + k, ink)
    c.rect(6, foot - 15, 41, foot - 10, 'K').rect(7, foot - 14, 40, foot - 11, 'b').h_line(7, 22, foot - 14, 'a').rect(30, foot - 14, 40, foot - 11, 'd').h_line(7, 40, foot - 11, 'e')
    return square(c, 2, 45, foot - 10, foot)


def lying(long=4):
    """a piece of a column on its side, long x 2: broken off to the left, its cut end to the right"""
    w = long * 16
    c = Canvas(w, 32, MARBLE)
    rows = 'KaaabcaabdbbceccdfcdefeK'
    torn = (2, 1, 0, 0, 1, 3, 4, 3, 1, 0, 0, 1, 2, 4, 5, 4, 2, 1, 1, 2, 3, 3, 2, 3)
    for i, k in enumerate(rows):
        y, n = 4 + i, 3 + torn[i]
        c.h_line(n, w - 8, y, k).dot(n, y, 'K')
        if 0 < i < 23:
            c.h_line(n + 1, n + 3, y, 'b' if i < 12 else 'd').dot(n + 4, y, 'f')
    for y in range(32):
        for x in range(w - 16, w):
            d = math.hypot((x - (w - 8.5)) / 6.8, (y - 15.5) / 12)
            if d <= 1.02:
                c.dot(x, y, 'K' if d > .9 else 'a' if d > .74 else 'b' if d > .3 else 'e' if d > .2 else 'd')
    for x in range(8, w - 8):
        c.dot(x, 28, 'e')
    return c


def rubble(kind=0):
    """0 a heap of blocks, 3 x 2; 1 a few chips, 1 x 1; 2 the head of a column, tipped over, 3 x 2"""
    if kind == 1:
        return Canvas(16, 16, MARBLE).art(2, 6, ['   KKKK   ', '  KaabcK  ', ' KabbcdK  ', ' KccddeKKK', '  KKKKKKbK', '       KdK', '        K '])
    c = Canvas(48, 32, MARBLE)
    if kind == 0:
        for x0, y0, x1, y1 in ((16, 3, 33, 17), (3, 13, 21, 28), (24, 12, 44, 29), (12, 20, 29, 31)):
            square(c, x0, x1, y0, y1)
        return c.art(33, 16, ['ff  ', ' ff ', '  ff', '  f ']).art(8, 18, ['f ', 'ff', ' f'])
    square(c, 4, 45, 14, 29, True)
    cushion(c, 24, 4, range(11, 21))
    return c.h_line(13, 34, 4, 'K').h_line(4, 45, 14, 'K')


# ---- the statues -------------------------------------------------------------------------------------------------------------------------

def egg(e):
    return Egg(*e, *(0, 0, 2.)[len(e) - 4:]) if len(e) < 7 else Egg(*e)


def pair(*eggs):
    """each egg and its mirror image; (x, y, rx, ry, z, turn, power)"""
    out = []
    for e in eggs:
        e = (*e, *(0, 0, 2.)[len(e) - 4:])
        out += [Egg(*e), Egg(48 - e[0], *e[1:5], -e[5], e[6])]
    return out


def limb(points, r0, r1, z=0):
    out = []
    for (x0, y0), (x1, y1) in zip(points, points[1:]):
        n = max(1, round(math.hypot(x1 - x0, y1 - y0) / 1.6))
        out += [(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n) for i in range(n)]
    out.append(points[-1])
    return [(x, y, r0 + (r1 - r0) * i / len(out), r0 + (r1 - r0) * i / len(out), z) for i, (x, y) in enumerate(out)]


SHAPES = {
    'deer': (limb([(20, 13), (16, 7), (10, 3), (5, 5), (4, 11), (8, 14), (11, 11)], 1.9, 1.7) + limb([(14, 5), (13, 1)], 1.5, 1) + [(13, 19, 5, 2, 6, 14), (18, 46, 3.6, 6, 14)],
             [(24, 40, 12, 11, 0), (24, 34, 6.5, 11, 9), (24, 19, 6, 8, 16), (24, 25, 3.8, 4, 22)]),
    'axes': (limb([(17, 25), (11, 30), (8, 22)], 3, 2.6, 5) + [(7, 13, 6.4, 10.5, 8, 8, 1.7), (17, 46, 4, 6, 2), (17, 9, 2.2, 5, 4, -30)],
             [(24, 34, 7.5, 11, 6), (24, 26, 9, 5, 10), (24, 15, 7.5, 6, 14), (24, 6, 2.6, 6, 12, 0, 1.5)]),
    'bear': ([(14, 9, 4, 4, 6), (8, 35, 6, 11, 12, 8), (15, 47, 7, 4.4, 18)],
             [(24, 34, 20, 16, 0, 0, 2.4), (24, 18, 11.5, 9.5, 16), (24, 23, 6, 4, 25)]),
    'dancer': ([(14, 9, 6, 3, 10, 24), (18, 4.5, 3.4, 4.6, 9, -20), (12.5, 25, 9, 2.8, 4, 20), (15, 38, 10, 5, 4, -40), (21, 46, 2.4, 6, 2)],
               [(24, 38, 5, 8, 8), (24, 29, 4.4, 6, 9), (24, 17, 6.6, 6, 12), (24, 9, 4, 4, 18)]),
    'fish': ([(7, 27, 8, 4.4, 0, 32), (10, 44, 9, 5, 8), (19, 47, 7, 4, 13)],
             [(24, 9, 4, 9, 0, 0, 1.6), (24, 28, 12, 17, 4), (24, 34, 8.4, 5.6, 20), (24, 38.5, 9, 4, 18)]),
    'hound': ([(14, 8, 3, 6, 6, -24), (11, 25, 6, 8, 5), (15, 34, 6, 6, 8), (18, 44, 4.4, 8, 20), (10, 46, 5, 5, 4)],
              [(24, 38, 12, 12, 0), (24, 29, 9, 9, 13), (24, 18, 9.5, 8, 16), (24, 8, 6, 5, 14), (24, 22, 5, 3.6, 25)]),
    'claws': ([(14, 6, 2.6, 8, 4, -34), (13, 25, 4, 9, 6, 22), (18, 45, 4, 7, 4)],
              [(24, 32, 7, 13, 4), (24, 22, 7, 5, 9), (24, 13, 8, 6.6, 14), (24, 16.5, 3.6, 2.8, 21)]),
    'ball': ([], [(24, 29, 20, 20.5, 0)]),
    'eagle': ([(8, 21, 6, 18, 0, -12), (14, 31, 6, 10, 3, -14), (19, 47, 4, 3.4, 12), (18, 6, 2.4, 6, 8, -30)],
              [(24, 34, 9, 13, 8), (24, 5, 3, 6, 9), (24, 15, 7, 6.4, 16), (24, 18, 2.6, 3.6, 24, 0, 1.6)]),
    'iceberg': ([(8, 45, 6, 5.4, 10, 0, 3), (5, 30, 4, 7, 4, 0, 3)],
                [(24, 30, 21, 13, 0, 0, 7), (24, 20, 23, 4.4, 5, 0, 5), (24, 42, 14, 6, 14, 0, 3.4)]),
}
SAID = dict(deer='WYRDEER', bear='URSALUNA', axes='KLEAVOR', dancer='LILLIGANT', hound='ARCANINE', ball='ELECTRODE', claws='SNEASLER', fish='BASCULEGION',
            eagle='BRAVIARY', iceberg='AVALUGG')


def _marks(c, name):
    """what is cut into the left half; the other half is its mirror image"""
    eye = lambda x, y, long=3: c.h_line(x, x + long - 1, y, 'K').h_line(x + (long > 2), x + long - 1, y + 1, 'f')
    if name == 'deer':
        eye(19, 19), c.h_line(22, 23, 27, 'f')
        for y in range(30, 43, 3):
            c.h_line(20 + y % 2, 21 + y % 2, y, 'e').dot(23, y + 1, 'd')
    elif name == 'bear':
        eye(16, 18), c.h_line(21, 23, 21, 'f').h_line(22, 23, 25, 'f')
        for y in range(7, 18):                                          # the full moon on its brow
            for x in range(18, 24):
                d = math.hypot(x + .5 - 24, y + .5 - 12)
                if d < 4.8:
                    c.dot(x, y, 'O' if d > 3.8 else 'y' if y < 11 else 'Y')
        for x, y in ((6, 40), (8, 41), (10, 41), (12, 49), (15, 49), (18, 49)):
            c.dot(x, y, 'f').dot(x, y + 1, 'f')
    elif name == 'axes':
        eye(18, 15), c.h_line(21, 23, 19, 'f')
        for y in range(5, 23):                                          # the edge of the axe
            for x in range(1, 12):
                if c.get(x, y) > 1:
                    c.h_line(x, x + 1, y, 'a').dot(x + 2, y, 'e')
                    break
        c.h_line(19, 23, 33, 'e').h_line(20, 23, 38, 'e')
    elif name == 'dancer':
        c.h_line(19, 21, 17, 'f').dot(23, 20, 'e')
        for i in range(9):
            c.dot(6 + i, 21 + i // 2, 'e').dot(8 + i, 42 - i, 'e')
        c.dot(23, 8, 'Y').dot(23, 9, 'O').dot(22, 9, 'Y')
    elif name == 'fish':
        eye(15, 26), c.h_line(17, 23, 35, 'K').dot(18, 36, 'a').dot(21, 36, 'a')
        for i in range(8):
            c.dot(3 + i, 25 + i * 2 // 5, 'e').dot(4 + i, 29 + i // 3, 'e')
        c.h_line(15, 17, 20, 'e').h_line(18, 20, 16, 'e').v_line(23, 3, 10, 'e')
    elif name == 'hound':
        eye(18, 18), c.h_line(22, 23, 21, 'f').h_line(21, 23, 25, 'f')
        for x, y in ((9, 22), (12, 26), (8, 28), (13, 32), (17, 33), (21, 6), (22, 31), (20, 35)):
            c.dot(x, y, 'e').dot(x + 1, y + 1, 'e').dot(x + 1, y + 2, 'e')
    elif name == 'claws':
        eye(18, 13), c.h_line(22, 23, 18, 'f')
        for x0, dx in ((6, -3), (9, -1), (12, 1)):                      # the claws, as long as its arm
            for i in range(15):
                x = x0 + round(dx * i / 14)
                c.dot(x - 1, 33 + i, 'K').dot(x + 1, 33 + i, 'K').dot(x, 33 + i, 'a' if i < 13 else 'K')
        c.h_line(19, 23, 30, 'e')
    elif name == 'ball':
        for y, k in zip(range(27, 31), 'fYOf'):                         # the band between its halves, the hole on top, the grain of its wood
            for x in range(4, 24):
                if c.get(x, y) > 1:
                    c.dot(x, y, k)
        for x in range(12, 22):
            y = 18 + (x - 12) // 2
            c.dot(x, y, 'K')
            if 13 < x < 20:
                c.dot(x, y + 1, 'a').dot(x, y + 2, 'f' if 15 < x < 18 else 'a')
        c.rect(20, 10, 23, 12, 'K').h_line(20, 23, 13, 'a')
        for x0, x1, y in ((8, 14, 35), (12, 19, 40), (10, 13, 24), (18, 23, 45)):
            c.h_line(x0, x1, y, 'e')
    elif name == 'eagle':
        eye(18, 14), c.v_line(23, 17, 20, 'O')
        for x, y0 in ((4, 14), (7, 16), (10, 18), (13, 24)):
            c.v_line(x, y0, y0 + 17, 'e').v_line(x + 1, y0, y0 + 15, 'a')
        for y in (30, 34, 38):
            c.h_line(18 + y % 4 // 2, 20 + y % 4 // 2, y, 'e').dot(22, y + 2, 'e')
    elif name == 'iceberg':
        eye(12, 30, 4), c.h_line(11, 23, 38, 'K')
        for x in range(13, 24, 4):
            c.h_line(x, x + 1, 39, 'a').dot(x, 40, 'a')
        for x, y, n in ((8, 24, 6), (17, 25, 9), (21, 24, 5), (5, 28, 5)):
            c.v_line(x, y, y + n, 'e')
        c.h_line(4, 23, 17, 'a')
    return c


def block(c, y0, x0=3, x1=44):
    """what a statue stands on, 16 px high, a golden sign on its front"""
    c.rect(x0, y0, x1, y0 + 15, 'K').rect(x0 + 1, y0 + 1, x1 - 1, y0 + 4, 'a').h_line(x0 + 1, x1 - 1, y0 + 5, 'O').rect(x0 + 1, y0 + 6, x1 - 1, y0 + 13, 'c')
    c.h_line(x0 + 1, x1 - 1, y0 + 6, 'e').h_line(x0 + 1, x1 - 1, y0 + 14, 'e').v_line(x0 + 1, y0 + 6, y0 + 14, 'b')
    return c.rect(18, y0 + 8, 29, y0 + 12, 'O').rect(19, y0 + 9, 28, y0 + 11, 'Y').h_line(19, 28, y0 + 9, 'y')


def statue(name):
    """one of the ten, looking at you from its block, 3 x 4; its right half mirrors its left"""
    c = block(Canvas(48, 64, MARBLE), 47)
    two, one = SHAPES[name]
    body = mass(48, 64, pair(*two) + [egg(e) for e in one], 'abccde', MARBLE, seam='e')
    for y in range(51):
        for x in range(24):
            if body.px[y, x]:
                c.px[y, x] = body.px[y, x]
    _marks(c, name)
    c.px[:, 24:] = c.px[:, 23::-1]
    return c


def fallen_statue(kind=0):
    """after the fall, 3 x 2: 0 the block with two feet left on it; 1 the block split, half of it sunk"""
    c = Canvas(48, 32, MARBLE)
    if kind == 0:
        block(c, 16)
        for x0 in (9, 26):
            for i, n in enumerate((0, 2, 4, 3, 1, 0, 2, 5, 4, 2, 1, 3, 4)):
                x, a = x0 + i, 6 + n
                for y in range(a, 20):
                    c.dot(x, y, 'K' if i in (0, 12) or y in (a, 19) else 'a' if y < a + 3 else 'c' if i < 8 else 'd')
        return c.art(33, 21, ['ff   ', ' ff  ', '  fff', '    f', '   ff', '   f '])
    whole = block(Canvas(48, 16, MARBLE), 0)
    for x in range(48):
        down = 0 if x < 20 else 2 + (x - 20) // 4
        for i in range(16):
            if 12 + down + i < 31 and x not in (20, 21, 22):
                c.px[12 + down + i, x] = whole.px[i, x]
    for y in range(12, 28):
        c.dot(19 + (0, 1, 1, 0)[y % 4], y, 'K')
    for y in range(15, 31):
        c.dot(23 + (0, 1, 1, 0)[y % 4], y, 'K')
    return c.h_line(23, 44, 30, 'K').h_line(4, 19, 28, 'd').art(30, 7, ['  KKKK ', ' KaabcK', 'KabbcdK', 'KccddeK', ' KKKKK '])


# ---- gold --------------------------------------------------------------------------------------------------------------------------------

def _wheel(d, v, r):
    """the wheel at the distance d from its middle (r its rim), in the direction v: hoops, four long points, four short, a rose"""
    off = lambda k, turn: abs(((v + turn) * k / math.tau + .5) % 1 - .5) * math.tau / k * d       # how far to the next of k spokes
    t, quarter = d / r, math.pi / 4
    if t > 1:
        return None
    for a, b in ((.90, 1.01), (.70, .77), (.26, .33)):
        if a < t < b:
            return 'line' if (t - a) * r < 1 or (b - t) * r < (1.6 if b > 1 else 1) else 'gold'
    if t < .12:
        return 'jewel' if t < .07 else 'line'
    for k, turn, a, b, wide in ((4, 0, .32, .91, .13), (4, quarter, .32, .71, .08), (4, quarter, .76, .91, .05), (4, quarter, .12, .27, .06), (4, 0, .12, .27, .06)):
        if a <= t <= b:
            w, q = wide * r * (1 - (t - a) / (b - a)) ** .8 + 1.2, off(k, turn)
            if q < w:
                return 'line' if q > w - 1.1 else 'gold'
    return 'floor'


def floor_wheel(wide=10):
    """the golden wheel in the floor, wide x wide, flat, its quarters alike"""
    n = wide * 8
    c = Canvas(n * 2, n * 2, MARBLE)
    for y in range(n):
        for x in range(n):
            a, b = n - .5 - x, n - .5 - y
            k = _wheel(math.hypot(a, b), math.atan2(b, a), n - 1)
            if k:
                c.dot(x, y, {'line': 'O', 'gold': 'Y', 'floor': 'c', 'jewel': 'y'}[k])
    lit = [(x, y) for y in range(1, n) for x in range(1, n) if c.get(x, y) == MARBLE['Y'] and MARBLE['O'] in (c.get(x, y - 1), c.get(x - 1, y))]
    for x, y in lit:
        c.dot(x, y, 'y')
    c.px[:, n:] = c.px[:, n - 1::-1]
    c.px[n:] = c.px[n - 1::-1]
    return c


def small_wheel(c, mx, my, r, keep, turn=0.):
    """the same wheel standing, seen from before, with an outline"""
    for y in range(c.h):
        for x in range(c.w):
            a, b = x + .5 - mx, y + .5 - my
            d = math.hypot(a, b)
            k = _wheel(d, math.atan2(b, a) + turn, r)
            if k and keep(x, y):
                c.dot(x, y, 'K' if d > r - 1.2 else {'line': 'o', 'gold': 'Y' if a + b > 0 else 'y', 'floor': 'c', 'jewel': 'y'}[k])
    return c


def beam(c, x0, x1, y0):
    square(c, x0, x1, y0, y0 + 15, True)
    for x in range(x0 + 8, x1 - 7, 16):                                 # its frieze
        c.rect(x, y0 + 8, x + 7, y0 + 12, 'e').rect(x + 1, y0 + 9, x + 6, y0 + 11, 'Y').h_line(x + 1, x + 6, y0 + 9, 'y')
    return c


def portico(wide=9):
    """two columns and the beam they carry, wide x 7: a part of the roof that still stands"""
    c = Canvas(wide * 16, 112, MARBLE)
    c.paste(column(6), 0, 16).paste(column(6), wide * 16 - 48, 16)
    return beam(c, 0, wide * 16 - 1, 0)


def apse(wide=21):
    """the round end of the floor, wide x (wide + 1) / 2: its kerb and a band of gold that goes round in it; both go on straight below it as `#` and `G`"""
    r = wide * 8
    c = Canvas(r * 2, (wide + 1) // 2 * 16, MARBLE)
    for y in range(c.h):
        for x in range(r):
            a, b = r - .5 - x, max(0, r - .5 - y)
            d = r - math.hypot(a, b)
            if d < 0 or 5 <= d < 21 or d >= 27:
                continue
            ink = 'KabcO'[int(d)] if d < 5 else 'O' if d < 22 or d >= 26 else 'y' if d < 23 else 'Y'
            joint = lambda q: int(math.atan2(b, q) * r / 16)
            c.dot(x, y, 'd' if ink in 'abc' and (joint(a) != joint(a - 1) if b > a else joint(a) != int(math.atan2(max(0, b - 1), a) * r / 16)) and b else ink)
    c.px[:, r:] = c.px[:, r - 1::-1]
    return c


def put_wheel(s, wide=9):
    s.fitted('golden wheel in the floor', [Layer(floor_wheel(wide), 'marble')], lambda x, y: 'marble', walk={(x, y) for x in range(wide) for y in range(wide)}, on=1, note='flat, walked on')


def put_apse(s, wide=21):
    """Its cells bring all there is with them: the sky outside, the slabs inside"""
    r, c, name = wide * 8, apse(wide), 'round end of the floor'
    high = c.h // 16
    inside = lambda x, y: math.hypot(r - .5 - x, max(0, r - .5 - y)) <= r
    share = {(X, Y): sum(inside(X * 16 + x, Y * 16 + y) for y in range(16) for x in range(16)) for X in range(wide) for Y in range(high)}
    for (X, Y), n in share.items():
        for y in range(16):
            for x in range(16):
                if 0 < n < 256 and inside(X * 16 + x, Y * 16 + y) and not c.get(X * 16 + x, Y * 16 + y):
                    c.dot(X * 16 + x, Y * 16 + y, slab(x, y))
    c.px[:, r:] = c.px[:, r - 1::-1]
    s.fitted(name, [Layer(c, 'marble')], lambda x, y: 'marble' if share[x, y] == 256 else 'sky', walk={q for q, n in share.items() if n > 150}, on=0,
             note='its lowest row goes on as `#` of the same width, `G` in the second column from each side')
    t = s.things[name]
    for (x, y), n in share.items():
        if t['ids'][y][x] is None:
            t['ids'][y][x], t['solid'][y][x] = s.letters['#' if n else 'O']['blob'][4], 0 if n else 1
    t['on'] = 1


def gate():
    """two columns that carry a beam with the golden wheel over it, 11 x 9: one goes in under it, over the five tiles in the middle"""
    w = 176
    c = Canvas(w, 144, MARBLE)
    c.paste(column(6), 0, 48).paste(column(6), w - 48, 48)
    for side in (0, 1):                                                 # two slopes of stone that hold the wheel
        for i in range(60):
            x, h = (14 + i if side == 0 else w - 15 - i), 2 + i * 2 // 5
            for y in range(32 - h, 33):
                k = y - 32 + h
                c.dot(x, y, 'K' if k < 1 else 'a' if k < 3 else 'O' if k == 4 else 'c' if side == 0 else 'd')
    small_wheel(c, w // 2, 24, 23, lambda x, y: y < 33)
    return beam(c, 0, w - 1, 32)


def half_wheel():
    """what is left of the wheel over the gate: the half of it among blocks of the beam, 4 x 2"""
    c = small_wheel(Canvas(64, 32, MARBLE), 32, 26, 23, lambda x, y: y < 26, .3)
    square(c, 1, 25, 19, 30, True)
    return square(c, 34, 61, 21, 31, True)


# ---- the sky ------------------------------------------------------------------------------------------------------------------------------

def red_rift(w=9, h=5):
    """the rift, red, right over the floor, w x h (~): a white core, rings that turn, torn rags at its rim"""
    c = Canvas(w * 16, h * 16, GLARE)
    mx, my, rx, ry = w * 8 - .5, h * 8 - .5, w * 8 - 5, h * 8 - 4
    for y in range(c.h):
        for x in range(c.w):
            u, v = (x - mx) / rx, (y - my) / ry
            a, d = math.atan2(v, u), abs(u) ** 1.25 + abs(v) ** 1.15
            torn = d + .10 * math.sin(a * 8 + d * 5) + .05 * math.sin(a * 18 - 2)
            turn = (a * 2 / math.tau + d * 1.1) % .5
            if torn < .98:
                c.dot(x, y, 'w' if d < .10 else 'y' if d < .18 else 'Y' if d < .28 else 'o' if d < .40 or d < .56 and turn < .12 else 'r' if d < .56 or turn > .38 and d < .8
                      else 'R' if turn > .14 and d < .84 else 'q' if torn < .88 else 'Q')
    c.px[h * 8:] = c.px[h * 8 - 1::-1, ::-1]                            # turned half round it is the same: half the pieces
    return c


def light_stair(w=3, h=6):
    """the stair of light (~): steps that hang in the air, each a little narrower than the last, a glow at both sides"""
    c = Canvas(w * 16, h * 16, GLARE)
    mid = w * 8
    for n in range(h * 2):
        y0, r = h * 16 - 8 - n * 8, mid - 3 - n * 9 // 10
        for k, ink in enumerate('aabbcge'):
            c.h_line(mid - r, mid + r - 1, y0 + k, ink)
            for x in (mid - r - 2 + k % 2, mid + r + k % 2):
                c.dot(x, y0 + k, 'd')
    return c


def put_air(s, name, canvas, walk=(), note='', **more):
    """something that hangs in the sky"""
    s.fitted(name, [Layer(canvas, 'glare')], lambda x, y: 'sky', walk=set(walk), on=0, note=note, **more)
    s.things[name]['on'] = 1


def put_rift(s, w=9, h=5):
    put_air(s, 'red rift (~)', red_rift(w, h), note='wholly on the sky `O`')


def put_light_stair(s, w=3, h=6):
    put_air(s, 'stair of light (~)', light_stair(w, h), [(x, y) for x in range(w) for y in range(h)],
            'on the sky `O`, its lowest row right over the kerb of the floor; the door to the hall is its highest row, northward', behaviour={(x, 0): 0x60 for x in range(w)})
    s.things['stair of light (~)']['doors'] = [[x, 0] for x in range(w)]


STATUES = list(SHAPES)


def on_floor(s, name, canvas, over, open_=(), **more):
    s.thing(name, [Layer(canvas, 'marble')], over, open_=open_, grounds=('marble',), **more)


def put_columns(s):
    on_floor(s, 'huge column', column(), 3)
    on_floor(s, 'snapped column', column(3, 'broken'), 2)


def put_ruin(s):
    on_floor(s, 'fallen column', lying(), 1)
    on_floor(s, 'fallen blocks', rubble(0), 1)
    on_floor(s, 'fallen head of a column', rubble(2), 1)
    on_floor(s, 'chips of stone', rubble(1), 0)


def put_span(s, name, canvas, top):
    """something carried by a column at each end; `top` rows of it and the upper half of the columns are drawn over the player"""
    w, h = canvas.w // 16, canvas.h // 16
    inner = {(x, y) for x in range(3, w - 3) for y in range(h)}
    over = {(x, y) for x in range(w) for y in range(top + 3)} | inner
    s.fitted(name, [Layer(canvas, 'marble')], lambda x, y: 'marble', over=over, on=1)


def put_statues(s, names):
    for n in names:
        s.thing('statue of ' + SAID[n], [Layer(statue(n), 'marble')], 2, grounds=('marble',))
