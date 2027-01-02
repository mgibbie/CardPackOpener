"""The places of legend and the Infinite Tower: chequered slabs and roofs one walks on as letters; worn signs, pillars, an altar, white fire, doors that speak, rods for lightning, machines nobody of
this land built, bones, seven dots, banners, a spring that heals, seventeen doors with a disc in each. One bank, `legend`; each place has its own colours for the stone in it"""
import math

from build import Layer
from canvas import Canvas
from grounds import SIDES
from hisui_inside import ellipse, polygon
from hisui_inside import line as through

# K outline, * white, y Y gold, t s S D stone from light to dark, c C the cold light, v V the other light, g G green, r R red
LEGEND = {k: i for i, k in enumerate(' K*yYtsSDcCvVgrR')}


def colours(stone, cold='a8f4fc 38b4e4', other='d8a8f8 8450c0', line='181428', gold='f8d858 b07c28', rest='84b05c e05848 842c3c'):
    return [line, 'fcfcf8', *gold.split(), *stone.split(), *cold.split(), *other.split(), *rest.split()]


LEGEND_COLOURS = colours('f0ece0 ccc4bc 9890a0 5c5470')


def sheet(w, h):
    return Canvas(w * 16, h * 16, LEGEND)


def line(c, x0, y0, x1, y1, ink, r=.8):
    return through(c, x0, y0, x1, y1, r, ink)


def mirror(c):
    w = c.px.shape[1]
    c.px[:, w - w // 2:] = c.px[:, :w // 2][:, ::-1]
    return c


def disc(c, x, y, *rings):
    for r, k in rings:
        ellipse(c, x, y, r, r, k)
    return c


# ------------------------------------------------------------ letters

def marble(near):
    """a tile of a floor of pale slabs with a rim of gold"""
    c = Canvas(16, 16, LEGEND).rect(0, 0, 15, 15, 't').rect(0, 0, 7, 7, 's').rect(8, 8, 15, 15, 's')
    c.h_line(0, 15, 7, 'S').h_line(0, 15, 15, 'S').v_line(7, 0, 15, 'S').v_line(15, 0, 15, 'S').h_line(8, 13, 0, '*').h_line(0, 5, 8, '*')
    for bit, a, b in ((1, (0, 0, 15, 0), (0, 1, 15, 2)), (8, (0, 0, 0, 15), (1, 0, 2, 15)), (2, (15, 0, 15, 15), (13, 0, 14, 15)), (4, (0, 12, 15, 15), (0, 10, 15, 11))):
        if not near & bit:
            c.rect(*b, 'y').rect(*a, 'K')
            if bit == 4:
                c.h_line(0, 15, 13, 'S').h_line(0, 15, 14, 'D')
    return c


def tiles(near):
    """a tile of a roof one walks on: rows of round tiles, a ridge of gold round the edge"""
    c = Canvas(16, 16, LEGEND).rect(0, 0, 15, 15, 'v')
    for y in (0, 8):
        for x in range(16):
            k = (x + y // 2) % 8
            c.dot(x, y + (7 if 2 < k < 6 else 6 if k in (2, 6) else 5), 'D')
            if k == 0:
                c.v_line(x, y, y + 5, 'V')
            elif k == 2:
                c.v_line(x, y + 1, y + 3, 'c')
    for bit, a, b in ((1, (0, 0, 15, 0), (0, 1, 15, 3)), (8, (0, 0, 0, 15), (1, 0, 2, 15)), (2, (15, 0, 15, 15), (13, 0, 14, 15)), (4, (0, 12, 15, 15), (0, 9, 15, 11))):
        if not near & bit:
            c.rect(*b, 'Y').rect(*a, 'K').rect(b[0], b[1], b[2] if bit in (1, 4) else b[0], b[1] if bit in (1, 4) else b[3], 'y')
            if bit == 4:
                c.h_line(0, 15, 13, 'V')
    return c


def put_floor(s, c='g', draw=marble, name='pale slabs with a rim of gold'):
    s.letters[c] = {'name': name, 'mask': {k: s.cell([Layer(draw(v), 'legend')], 0, 0, None, False, 0) for k, v in SIDES.items()}, 'joins': 'B'}
    s.letters[c]['fill'] = [s.cell([Layer(draw(15), 'legend')], 0, 0, None, False, 0)]
    for o in 'OBm':
        if o in s.letters:
            s.letters[o]['joins'] = s.letters[o].get('joins', '') + c


# ------------------------------------------------------------ things

SIGNS = ([(8, 22, 16, 9), (16, 9, 24, 22), (11, 18, 21, 18)], [(8, 10, 24, 10), (16, 10, 16, 23), (10, 23, 22, 23)], [(9, 9, 23, 23), (23, 9, 9, 23)], [(9, 12, 16, 22), (16, 22, 23, 12), (16, 22, 16, 9)])


def sign(k=0):
    """a worn sign in the floor, 2 x 2, walked on"""
    c = sheet(2, 2)
    disc(c, 15.5, 15.5, (15.2, 'K'), (14, 's'), (11.6, 'S'), (10.6, 't'))
    for q in SIGNS[k]:
        line(c, *q, 'D', 1.2)
    return c.dot(27, 12, 'D').dot(26, 13, 'D').dot(4, 20, 'D')


def column(h=4, broken=False, green=False):
    """a pillar, 2 x h"""
    c = sheet(2, h)
    H = h * 16
    c.rect(6, 8, 25, H - 7, 'K').rect(7, 9, 24, H - 7, 's').rect(7, 9, 10, H - 7, 't').rect(20, 9, 24, H - 7, 'S')
    for x in (12, 18):
        c.v_line(x, 9, H - 8, 'S')
    c.rect(2, H - 9, 29, H - 1, 'K').rect(3, H - 8, 28, H - 2, 's').h_line(3, 28, H - 8, 't').h_line(3, 28, H - 2, 'S')
    if broken:
        for x in range(6, 26):
            d = (0, 2, 5, 3, 6, 8, 5, 4, 7, 3)[(x - 6) // 2]
            c.rect(x, 0, x, 8 + d, ' ').dot(x, 8 + d, 'K').dot(x, 9 + d, 't')
    else:
        c.rect(2, 0, 29, 9, 'K').rect(3, 1, 28, 8, 's').rect(3, 1, 28, 3, 't').h_line(3, 28, 8, 'S')
    if green:
        for k in range(H - 26):
            x = 9 + round(3 * math.sin(k * .22))
            c.rect(x, 16 + k, x + 1, 16 + k, 'g')
            if k % 7 == 2:
                c.rect(x + 2, 15 + k, x + 4, 16 + k, 'g')
    return c


def altar():
    """a round altar with a ring of gold on it, 4 x 3"""
    c = sheet(4, 3)
    for y, r, a, b in ((34, 31, 's', 'S'), (25, 23, 't', 's')):
        ellipse(c, 31.5, y + 5, r, 8.4, 'K'), ellipse(c, 31.5, y + 4, r - 1, 7.4, b), ellipse(c, 31.5, y, r, 8.4, 'K'), ellipse(c, 31.5, y, r - 1, 7.4, a)
    ellipse(c, 31.5, 12, 12, 11.6, 'K'), ellipse(c, 31.5, 12, 10.8, 10.4, 'y'), ellipse(c, 31.5, 12, 7.4, 7, 'K')
    for y in range(6, 19):
        for x in range(25, 39):
            if (x - 31.5) ** 2 + (y - 12) ** 2 < 40:
                c.dot(x, y, 'c' if (x + y) % 5 else '*')
    return c.rect(28, 22, 35, 26, 'K').rect(29, 22, 34, 25, 'Y')


def white_fire():
    """white fire that does not burn, on a stand, 1 x 3"""
    c = sheet(1, 3)
    for ink, k in (('S', 1.16), ('t', 1), ('*', .7)):
        for j in range(round(20 * k)):
            t = j / (20 * k)
            half, mid = 6.2 * k * (1 - t) ** .6 * (.72 + .28 * math.sin(math.pi * min(1, t * 2 + .2))), 7.5 + math.sin(t * 5) * 1.4
            for i in range(round(mid - half), round(mid + half) + 1):
                c.dot(i, 23 - j, ink)
    polygon(c, [(1, 23), (14, 23), (11, 30), (4, 30)], 'K'), c.rect(3, 24, 12, 26, 'Y').h_line(3, 12, 24, 'y')
    return c.rect(6, 30, 9, 44, 'K').rect(7, 30, 8, 43, 's').rect(3, 43, 12, 47, 'K').rect(4, 44, 11, 46, 's')


def speaking(true=True):
    """a door of white stone in the wall with a ring (true) or a bar (false) on it, 2 x 3"""
    c = sheet(2, 3)
    c.rect(1, 2, 30, 47, 'K').rect(2, 3, 29, 46, 's').rect(2, 3, 29, 5, 't').rect(6, 9, 25, 47, 'K').rect(7, 10, 24, 46, 't').v_line(15, 10, 46, 'S').v_line(16, 10, 46, 'S')
    if true:
        disc(c, 15.5, 24, (7.6, 'K'), (6.6, 'y'), (4, 'K'), (3, 't'))
    else:
        c.rect(8, 21, 23, 27, 'K').rect(9, 22, 22, 26, 'D').h_line(9, 22, 22, 'S')
    return c.rect(12, 36, 13, 39, 'Y').rect(18, 36, 19, 39, 'Y')


def rod():
    """a rod for the lightning, 1 x 4"""
    c = sheet(1, 4)
    c.rect(6, 12, 9, 58, 'K').rect(7, 12, 8, 57, 'y').v_line(8, 12, 57, 'Y')
    for y in (20, 28, 36):
        c.rect(3, y, 12, y + 3, 'K').rect(4, y + 1, 11, y + 2, 's')
    disc(c, 7.5, 7, (6.4, 'K'), (5.2, 'C'), (3.4, 'c'), (1.4, '*'))
    return c.rect(1, 56, 14, 63, 'K').rect(2, 57, 13, 62, 'S').h_line(2, 13, 57, 's')


def crack(seed=0):
    """light that runs in a crack of the black glass, 3 x 2, walked on"""
    c = sheet(3, 2)
    p = [(2, 20), (11, 12), (18, 18), (29, 8), (36, 15), (46, 10)] if not seed else [(4, 4), (14, 11), (12, 20), (25, 24), (34, 17), (44, 26)]
    for ink, r in (('C', 1.5), ('c', .7)):
        for a, b in zip(p, p[1:]):
            line(c, *a, *b, ink, r)
        line(c, *p[2], p[2][0] + 4, p[2][1] + 8, ink, r * .7), line(c, *p[3], p[3][0] - 2, p[3][1] - 7, ink, r * .7)
    return c


def tank(full=True):
    """a tank of glass with a light in it, 2 x 4"""
    c = sheet(2, 4)
    c.rect(3, 6, 28, 57, 'K').rect(4, 7, 27, 56, 'V')
    if full:
        c.rect(6, 12, 25, 52, 'v')
        for x, y, r in ((11, 44, 2), (20, 36, 1.5), (13, 28, 1.4), (19, 20, 2), (10, 17, 1)):
            disc(c, x, y, (r, '*'))
        ellipse(c, 15.5, 33, 5, 7, 'V')
    c.v_line(6, 10, 52, '*').v_line(25, 10, 52, 'V')
    for y in (0, 52):
        c.rect(1, y, 30, y + 10, 'K').rect(2, y + 1, 29, y + 9, 's').rect(2, y + 1, 29, y + 2, 't').rect(2, y + 8, 29, y + 9, 'S')
        for x in (7, 15, 23):
            c.rect(x, y + 4, x + 1, y + 5, 'c')
    return c.rect(1, 62, 30, 63, 'K')


def console():
    """a desk of a machine with lights that still change, 3 x 3"""
    c = sheet(3, 3)
    c.rect(4, 2, 43, 27, 'K').rect(5, 3, 42, 26, 'S').rect(8, 6, 39, 21, 'K').rect(9, 7, 38, 20, 'D')
    for x in range(9, 39):
        c.dot(x, 14 + round(4 * math.sin(x * .5) * math.cos(x * .13)), 'c')
    polygon(c, [(3, 27), (44, 27), (47, 38), (0, 38)], 'K'), polygon(c, [(4, 28), (43, 28), (45, 37), (2, 37)], 's')
    for k, x in enumerate(range(7, 42, 5)):
        c.rect(x, 30 + k % 2 * 3, x + 2, 31 + k % 2 * 3, 'vcyrcvy'[k])
    return c.rect(3, 38, 44, 47, 'K').rect(4, 39, 43, 46, 'S').h_line(4, 43, 39, 's').rect(20, 41, 27, 44, 'D')


def cables():
    """cables on the floor, 3 x 1, walked on"""
    c = sheet(3, 1)
    for ink, y, a in (('D', 5, 2), ('V', 10, 2.6)):
        for x in range(48):
            v = round(y + a * math.sin(x * math.tau / 48))
            c.rect(x, v - 1, x, v + 1, 'K').dot(x, v, ink)
    return c


def skull():
    """the skull of something great with horns, 6 x 4; the way down is its mouth"""
    c = sheet(6, 4)
    polygon(c, [(20, 20), (30, 8), (47, 5), (47.5, 63), (26, 63), (24, 48), (16, 40)], 'K'), polygon(c, [(22, 21), (31, 10), (47, 7), (47.5, 62), (28, 62), (26, 47), (18, 39)], 't')
    polygon(c, [(18, 39), (26, 47), (28, 62), (33, 62), (31, 45), (22, 34)], 's')
    line(c, 25, 16, 8, 14, 'K', 5), line(c, 9, 15, 3, 2, 'K', 3.4), line(c, 25, 16, 9, 14, 't', 3.6), line(c, 9, 13, 4, 4, 't', 2), line(c, 24, 19, 11, 17, 's', 1)
    polygon(c, [(25, 28), (36, 24), (38, 34), (28, 37)], 'K'), ellipse(c, 32.5, 31, 2, 1.8, 'r')
    polygon(c, [(43, 36), (47.5, 32), (47.5, 41)], 'K')
    c.rect(35, 46, 47, 63, 'K')
    for x in (37, 42, 47):
        polygon(c, [(x - 2, 45), (x + 2, 45), (x, 51)], '*')
    line(c, 40, 10, 38, 20, 's', .7)
    return mirror(c)


def ribs(w=5):
    """ribs of something great that stand in the ground, w x 3, each bent over like a sickle"""
    c = sheet(w, 3)
    for k in range(w - 1):
        x, top = 5 + k * 16, 4 + abs(k - 1.2) * 3
        p = [(x + 22 * (t / 20) ** 2.2, 45 - (45 - top) * math.sin(t / 20 * 1.75) / 1) for t in range(21)]
        for ink, r in (('K', 3.4), ('t', 2.2)):
            for n, (a, b) in enumerate(zip(p, p[1:])):
                line(c, *a, *b, ink, r * (1 - n / 36))
        for a, b in zip(p[2:11], p[3:12]):
            line(c, a[0] + 1.2, a[1], b[0] + 1.2, b[1], 's', .6)
        ellipse(c, x, 45, 5, 2, 'S')
    return c


def pit():
    """a round pit that waits for a boulder, 2 x 2"""
    c = sheet(2, 2)
    ellipse(c, 15.5, 16, 15.2, 13.6, 'K'), ellipse(c, 15.5, 15.4, 14, 12.4, 'S'), ellipse(c, 15.5, 18, 12.6, 10.4, 'K')
    return c


DOTS = ((23.5, 9), (31.5, 15), (31.5, 25), (23.5, 31), (15.5, 25), (15.5, 15), (23.5, 20))


def seven(lit=False):
    """a door with seven dots, 3 x 4"""
    c = sheet(3, 4)
    c.rect(0, 0, 47, 63, 'K').rect(1, 1, 46, 62, 'S').rect(1, 1, 46, 3, 't').rect(5, 6, 42, 63, 'K').rect(6, 7, 41, 62, 's').v_line(23, 44, 62, 'K').v_line(24, 44, 62, 'K').h_line(6, 41, 43, 'K').h_line(6, 41, 44, 't')
    for x, y in DOTS:
        disc(c, x, y + 4, (3.6, 'K'), (2.6, 'c' if lit else 'D'), *(((1, '*'),) if lit else ()))
    for x in (2, 44):
        c.v_line(x, 8, 60, 'C').v_line(x + 1, 8, 60, 'c')
    return c


def button():
    """one of seven dots in the floor, 1 x 1, walked on"""
    return disc(sheet(1, 1), 7.5, 7.5, (7.2, 'K'), (6.2, 's'), (4.4, 'K'), (3.4, 'C'), (1.8, 'c'))


def strip(up=False):
    """a line of cold light in the floor, walked on, 1 x 2 or 2 x 1"""
    c = sheet(1, 2) if up else sheet(2, 1)
    return c.rect(5, 0, 10, 31, 'K').rect(6, 0, 9, 31, 'C').rect(7, 0, 8, 31, 'c') if up else c.rect(0, 5, 31, 10, 'K').rect(0, 6, 31, 9, 'C').rect(0, 7, 31, 8, 'c')


def banner(a='D', b='v'):
    """a dark banner on a pole, 1 x 4"""
    c = sheet(1, 4)
    c.rect(0, 2, 15, 5, 'K').h_line(1, 14, 3, 'y').h_line(1, 14, 4, 'Y')
    for x in range(1, 15):
        e = 46 - abs(x - 7.5) * .9
        c.rect(x, 5, x, round(e), 'K')
        if 1 < x < 14:
            c.rect(x, 6, x, round(e) - 1, a)
    c.v_line(3, 7, 38, 'S')
    disc(c, 7.5, 22, (4.6, b), (2.6, a), (1.2, b))
    return c.rect(7, 46, 8, 60, 'K').rect(3, 59, 12, 63, 'K').rect(4, 60, 11, 62, 'S')


def spring():
    """a spring in a basin of stone that heals, 4 x 3"""
    c = sheet(4, 3)
    ellipse(c, 31.5, 30, 31, 16.6, 'K'), ellipse(c, 31.5, 29, 30, 15.6, 's'), ellipse(c, 31.5, 26, 28, 13, 't'), ellipse(c, 31.5, 27, 25, 11, 'K'), ellipse(c, 31.5, 28, 24, 10, 'C'), ellipse(c, 31.5, 28.6, 17, 6.4, 'c'), ellipse(c, 31.5, 29, 8, 3, '*')
    c.rect(29, 6, 34, 27, 'K').rect(30, 7, 33, 26, 'c').v_line(31, 7, 26, '*')
    for d in (-1, 1):
        for k in range(12):
            c.dot(round(31.5 + d * (3 + k)), round(8 + (k - 5) ** 2 * .3 - 7 + 6), 'c').dot(round(31.5 + d * (3 + k)), round(9 + (k - 5) ** 2 * .3 - 7 + 6), 'C')
    return c


def box():
    """the machine that keeps one's POKEMON, 1 x 2"""
    c = sheet(1, 2)
    c.rect(1, 1, 14, 31, 'K').rect(2, 2, 13, 30, 's').h_line(2, 13, 2, 't').rect(3, 5, 12, 14, 'K').rect(4, 6, 11, 13, 'c').h_line(4, 7, 7, '*').rect(3, 17, 12, 20, 'K').rect(4, 18, 5, 19, 'r').rect(7, 18, 11, 19, 'g')
    return c.h_line(3, 12, 24, 'S').h_line(3, 12, 27, 'S')


TYPES = ('t*', 'rR', 'gK', 'Cc', 'yY', 'gy', 'Rr', 'YS', 'vr', 'Yt', 'Cv', 'VK', 'vV', 'sS', 'DV', 'c*', 'VY')


def gate(k=0):
    """one of seventeen doors: the disc over it says of which kind it is, 2 x 4"""
    c = sheet(2, 4)
    a, b = TYPES[k]
    c.rect(2, 16, 29, 63, 'K').rect(3, 17, 28, 62, 's').rect(7, 24, 24, 63, 'K').rect(8, 25, 23, 62, 'D').v_line(15, 25, 62, 'K').v_line(16, 25, 62, 'K').v_line(3, 17, 62, 't').v_line(28, 17, 62, 'S')
    c.rect(12, 44, 13, 48, 'y').rect(18, 44, 19, 48, 'y')
    return disc(c, 15.5, 12, (11.6, 'K'), (10.4, 'y'), (8.6, 'K'), (7.6, a), (4.2, b))


def cloud_rock():
    """a hollow rock of violet stone with a cave in it, 6 x 5"""
    c = sheet(6, 5)
    polygon(c, [(1, 78), (6, 46), (16, 40), (22, 18), (36, 12), (47.5, 2), (47.5, 79), (2, 79)], 'K'), polygon(c, [(3, 77), (8, 47), (18, 41), (24, 20), (37, 14), (47.5, 5), (47.5, 77)], 'v')
    polygon(c, [(3, 77), (8, 47), (18, 41), (14, 77)], 'V'), polygon(c, [(24, 20), (37, 14), (33, 50), (22, 60)], 'c'), polygon(c, [(37, 14), (47.5, 5), (47.5, 44), (40, 40)], '*')
    line(c, 24, 20, 21, 76, 'V', .8), line(c, 37, 14, 33, 76, 'V', .8)
    mirror(c)
    for x in range(54, 94):
        for y in range(20, 78):
            if c.get(x, y) == LEGEND['c']:
                c.dot(x, y, 'V')
    c.rect(36, 54, 59, 79, 'K')
    return ellipse(c, 47.5, 54, 11.6, 10, 'K') or c


ALL = lambda w, h: tuple((x, y) for x in range(w) for y in range(h))
WALKED = lambda w, h: {'open_': ALL(w, h)}
THINGS = {**{'worn sign %s' % 'ABCD'[k]: ((lambda k=k: sign(k)), 0, WALKED(2, 2)) for k in range(4)},
          'pale pillar': (column, 3, {}), 'pale pillar with ivy': (lambda: column(4, green=True), 3, {}), 'broken pale pillar': (lambda: column(3, True), 1, {}), 'stump of a pale pillar': (lambda: column(2, True), 0, {}),
          'altar': (altar, 1, {}), 'white fire': (white_fire, 2, {}), 'door with a ring': (speaking, 0, {}), 'door with a bar': (lambda: speaking(False), 0, {}),
          'rod for the lightning': (rod, 3, {}), 'crack full of light': (crack, 0, WALKED(3, 2)), 'long crack full of light': (lambda: crack(1), 0, WALKED(3, 2)),
          'tank with a light': (tank, 2, {}), 'empty tank': (lambda: tank(False), 2, {}), 'machine with a screen': (console, 1, {}), 'cables on the floor': (cables, 0, WALKED(3, 1)),
          'great skull, steps down in its mouth': (skull, 2, {'door': (2, 3)}), 'ribs of something great': (ribs, 2, {}), 'pit for a boulder': (pit, 0, {}),
          'door with seven dots': (seven, 0, {'door': (1, 3)}), 'dot in the floor': (button, 0, WALKED(1, 1)), 'line of cold light': (strip, 0, WALKED(2, 1)), 'line of cold light, N to S': (lambda: strip(True), 0, WALKED(1, 2)),
          'dark banner': (banner, 3, {}), 'dark banner with gold': (lambda: banner('V', 'y'), 3, {}), 'spring that heals': (spring, 0, {}), 'box machine': (box, 1, {}),
          **{'door of kind %d' % (k + 1): ((lambda k=k: gate(k)), 2, {}) for k in range(17)}, 'hollow rock with a cave': (cloud_rock, 2, {'door': (2, 4)})}


def put(s, *names):
    for n in names:
        draw, over, more = THINGS[n]
        s.thing(n, [Layer(draw(), 'legend')], over, on=True, **more)
