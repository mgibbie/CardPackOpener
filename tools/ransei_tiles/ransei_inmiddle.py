"""What stands in the rooms of TERRERA and ILLUSIO: carpets, pots, a kiln, the end of the pipe, dates on strings; a ball of crystal, four clocks, roots, pictures of a city"""
import math

import ransei_inside as rooms
import ransei_inwest      # noqa: F401  the loom
from hisui_inside import ball, ellipse, line, polygon, sheet

R = rooms.R


def pool():
    """a pool in the floor with a rim of tiles, 5 x 3"""
    c = sheet(5, 3, 'cloth')
    c.box(0, 2, 79, 45, 'K', 's').rect(1, 42, 78, 44, 'S')
    for x in range(2, 78, 8):
        c.rect(x + 2, 4, x + 5, 5, 'o').rect(x + 2, 39, x + 5, 40, 'o')
    c.box(5, 8, 74, 36, 'K', 'b').rect(6, 9, 73, 12, 'B')
    for x, y in ((12, 18), (30, 24), (50, 17), (62, 29), (20, 31), (42, 32)):
        c.h_line(x, x + 7, y, 'w').h_line(x + 3, x + 9, y + 1, 'w')
    return c


def rolls():
    """carpets rolled up in a stack, 3 x 2"""
    c = sheet(3, 2, 'cloth')
    for x, y, a, b in ((8, 24, 'r', 'R'), (23, 24, 'b', 'B'), (38, 24, 'o', 'O'), (15.5, 11, 'g', 'G'), (30.5, 11, 'r', 'R')):
        ellipse(c, x, y, 7.6, 6.9, 'K'), ellipse(c, x, y, 6.6, 5.9, a), ellipse(c, x, y, 4.8, 4.2, 's'), ellipse(c, x, y, 3.4, 2.9, b), ellipse(c, x, y, 1.6, 1.4, 's')
    return c


def hung(a='r', b='R'):
    """a carpet on the wall, 3 x 2"""
    c = sheet(3, 2, 'cloth')
    c.box(3, 3, 44, 27, 'K', a).box(6, 6, 41, 24, 's', a).box(9, 9, 38, 21, b, a)
    for x in (16, 24, 32):
        polygon(c, ((x - 5, 15), (x, 10), (x + 5, 15), (x, 20)), 's'), polygon(c, ((x - 2, 15), (x, 13), (x + 2, 15), (x, 17)), b)
    for x in range(5, 44, 3):
        c.v_line(x, 28, 30, 's')
    return c


def wheel():
    """a potter's wheel with a pot on it, 2 x 2"""
    c = sheet(2, 2, 'cloth')
    ellipse(c, 15.5, 25, 14, 5.6, 'K'), ellipse(c, 15.5, 24, 13, 4.6, 'V'), ellipse(c, 15.5, 22, 13, 4.6, 'v')
    ellipse(c, 15.5, 14, 7.4, 8, 'K'), ellipse(c, 15.5, 14, 6.4, 7, 'O'), ellipse(c, 13.5, 13, 3.6, 5, 'o')
    return c.rect(10, 3, 21, 7, 'K').rect(11, 4, 20, 6, 'o').h_line(12, 19, 4, 'R').h_line(10, 21, 15, 'R')


def kiln():
    """a round kiln of clay, 3 x 3"""
    c = sheet(3, 3, 'cloth')
    for y in range(4, 47):
        h = 22 * math.sqrt(max(0, 1 - ((34 - min(y, 34)) / 31) ** 2))
        for x in range(round(23.5 - h), round(23.5 + h) + 1):
            edge = x in (round(23.5 - h), round(23.5 + h)) or y in (4, 46)
            c.dot(x, y, 'K' if edge else 'O' if x > 23 + h * .5 or (x + y * 3) % 19 == 0 else 'o')
    c.rect(18, 0, 29, 9, 'K').rect(19, 1, 28, 8, 'O')
    ellipse(c, 23.5, 36, 9, 10, 'K'), ellipse(c, 23.5, 38, 7, 8, 'R'), ellipse(c, 23.5, 41, 5, 5, 's')
    return c.rect(12, 46, 35, 47, 'K')


def pots():
    """a shelf of pots that did not come out, 3 x 2, on the wall"""
    c = sheet(3, 2, 'cloth')
    for y in (15, 29):
        c.rect(1, y, 46, y + 2, 'K').h_line(2, 45, y + 1, 'O')
        for k, x in enumerate(range(7, 46, 11)):
            r = 4 + (k + y) % 2
            ellipse(c, x, y - 5, r, 5, 'K'), ellipse(c, x + (k % 2), y - 5, r - 1, 4, 'osv'[(k + y) % 3]), c.rect(x - 2, y - 11, x + 2, y - 9, 'K')
    return c


def tap():
    """the end of the great pipe with a brass tap, 4 x 2, on the wall"""
    c = sheet(4, 2, 'cloth')
    c.rect(0, 5, 47, 19, 'K').rect(0, 6, 46, 9, 's').rect(0, 10, 46, 15, 'o').rect(0, 16, 46, 18, 'O')
    for x in (12, 30):
        c.rect(x, 4, x + 4, 20, 'K').rect(x + 1, 5, x + 3, 19, 'S')
    c.rect(46, 2, 52, 22, 'K').rect(47, 3, 51, 21, 'S').rect(53, 9, 62, 15, 'K').rect(53, 10, 61, 14, 's').rect(58, 15, 62, 22, 'K').rect(59, 15, 61, 21, 's')
    return c.v_line(60, 23, 31, 'b').v_line(59, 25, 31, 'w').rect(51, 4, 59, 6, 'K').h_line(52, 58, 5, 'r')


def junk():
    """a heap of things nobody knows the use of, 4 x 3"""
    c = sheet(4, 3, 'cloth')
    for y in range(8, 47):
        h = 30 * ((y - 6) / 41) ** .7
        for x in range(round(31.5 - h), round(31.5 + h) + 1):
            c.dot(x, y, 'K' if x in (round(31.5 - h), round(31.5 + h)) or y == 46 else 'V' if (x // 3 + y // 4) % 3 else 'S')
    ellipse(c, 20, 32, 8, 8, 'K'), ellipse(c, 20, 32, 7, 7, 's'), ellipse(c, 20, 32, 4, 4, 'K'), ellipse(c, 20, 32, 2, 2, 'V')
    c.box(33, 24, 46, 36, 'K', 'r').h_line(34, 45, 28, 'R').box(8, 37, 22, 45, 'K', 'b'), ellipse(c, 50, 39, 7, 6, 'K'), ellipse(c, 50, 39, 6, 5, 'g')
    line(c, 28, 22, 40, 3, 1.4, 'K'), line(c, 28, 22, 40, 3, .4, 'w')
    c.rect(24, 12, 34, 21, 'K').rect(25, 13, 33, 20, 'o').rect(28, 15, 30, 18, 'K')
    return c.box(30, 38, 40, 45, 'K', 'w')


def dates():
    """dates on strings like curtains, 3 x 2, on the wall"""
    c = sheet(3, 2, 'cloth').rect(0, 1, 47, 4, 'K').rect(0, 2, 47, 3, 'S')
    for k, x in enumerate(range(3, 47, 6)):
        for y in range(6, 26 + k % 2 * 4, 5):
            c.rect(x - 1, y, x + 2, y + 3, 'K').rect(x, y, x + 1, y + 2, 'O').dot(x, y, 'o')
        c.v_line(x, 4, 6, 's')
    return c


def crystal_ball():
    """a ball of crystal on a stand, 1 x 2"""
    c = sheet(1, 2, 'cloth')
    c.rect(3, 23, 12, 30, 'K').rect(4, 24, 11, 29, 'B').h_line(4, 11, 24, 's').rect(1, 28, 14, 31, 'K').rect(2, 29, 13, 30, 'S')
    ellipse(c, 7.5, 15, 7.4, 7.4, 'K'), ellipse(c, 7.5, 15, 6.4, 6.4, 'b'), ellipse(c, 6.5, 14, 4.4, 4.4, 'w')
    return c.dot(4, 11, '*').dot(5, 10, '*').dot(4, 12, '*').dot(9, 17, 'r').dot(10, 16, 'r')


def clocks():
    """four clocks, all of them wrong, 4 x 2, on the wall"""
    c = sheet(4, 2, 'cloth')
    for k, a in enumerate('rbgo'):
        x = k * 16 + 7.5
        ellipse(c, x, 14, 7, 7, 'K'), ellipse(c, x, 14, 6, 6, a), ellipse(c, x, 14, 4.6, 4.6, '*')
        h, m = (k * 1.9 + .6), (k * 2.7 + 2)
        line(c, x, 14, x + 3.6 * math.cos(m), 14 + 3.6 * math.sin(m), .5, 'K'), line(c, x, 14, x + 2.2 * math.cos(h), 14 + 2.2 * math.sin(h), .5, 'K')
        c.rect(round(x) - 4, 24, round(x) + 3, 26, 'K').h_line(round(x) - 3, round(x) + 2, 25, 's')
    return c


def roots():
    """roots that come in through the wall, 3 x 3, two rows on the wall"""
    c = sheet(3, 3, 'cloth')
    for x0, x1, w in ((8, 2, 3), (16, 14, 4), (25, 26, 4.4), (34, 38, 3.6), (41, 45, 3)):
        for r, k in ((w + 1, 'K'), (w, 'S'), (w * .5, 's')):
            line(c, x0, 0 if k != 'K' else 0, (x0 + x1) / 2 + 2, 20, r, k), line(c, (x0 + x1) / 2 + 2, 20, x1, 42, r * .8, k)
    return c


def dice():
    """two dice on a drum, 2 x 2"""
    c = sheet(2, 2, 'cloth')
    c.rect(3, 14, 28, 27, 'K').rect(4, 14, 27, 26, 'R').rect(4, 14, 9, 26, 'r')
    ellipse(c, 15.5, 27, 12.6, 3.4, 'K'), ellipse(c, 15.5, 26.6, 11.6, 2.6, 'R'), ellipse(c, 15.5, 13, 13, 6, 'K'), ellipse(c, 15.5, 13, 12, 5, 's')
    for x in range(6, 27, 5):
        c.dot(x, 20, 's').dot(x + 1, 20, 's')
    for x, y in ((9, 7), (17, 10)):
        c.box(x, y, x + 6, y + 6, 'K', '*').dot(x + 2, y + 2, 'r').dot(x + 4, y + 4, 'r')
    return c


def city(k=0):
    """a picture of a city that hangs in the air, 2 x 2, on the wall"""
    c = sheet(2, 2, 'cloth')
    c.box(2, 3, 29, 26, 'K', 'S').box(4, 5, 27, 24, 'K', 'bo'[k]).rect(5, 18, 26, 23, 'Bs'[k])
    for x, h in ((8, 5), (11, 8), (15, 11), (19, 7), (22, 4)):
        c.rect(x, 16 - h, x + 2, 15, 'w*'[k]).dot(x + 1, 15 - h, 'r')
    return c.h_line(7, 25, 16, '*').h_line(9, 23, 17, '*')


def easel():
    """an easel with a canvas half done, 2 x 2"""
    c = sheet(2, 2, 'cloth')
    line(c, 8, 4, 3, 30, 1, 'K'), line(c, 23, 4, 28, 30, 1, 'K'), c.rect(3, 23, 28, 25, 'K').h_line(4, 27, 24, 'O')
    c.box(5, 2, 26, 22, 'K', '*').rect(6, 15, 25, 21, 'b')
    for x, h in ((9, 4), (13, 8), (17, 6)):
        c.rect(x, 13 - h, x + 2, 13, 'v')
    return c


def board():
    """a long table laid for twelve, 9 x 3"""
    c = sheet(9, 3, 'cloth')
    c.box(0, 6, 143, 38, 'K', 's').rect(1, 31, 142, 37, 'S').h_line(1, 142, 30, 'K').rect(1, 15, 142, 21, 'r').h_line(1, 142, 15, 'R').h_line(1, 142, 21, 'R')
    for x in (4, 132):
        c.rect(x, 38, x + 7, 46, 'K').rect(x + 1, 38, x + 6, 45, 'O')
    for x in range(12, 140, 24):
        for y in (11, 26):
            ellipse(c, x, y, 5, 3, 'K'), ellipse(c, x, y, 4, 2, '*')
    for x, k in ((24, 'g'), (48, 'o'), (72, 'b'), (96, 'o'), (120, 'g')):
        ellipse(c, x, 18, 6, 4.6, 'K'), ellipse(c, x, 17.6, 5, 3.6, k), c.h_line(x - 2, x, 16, '*')
    return c


def crystals():
    """pink crystals in a pot, 1 x 2"""
    c = sheet(1, 2, 'glass')
    for x, h, w in ((4, 11, 2), (11, 13, 2), (7.5, 20, 3)):
        polygon(c, ((x - w - 1, 25), (x - w, 27 - h + 3), (x, 25 - h), (x + w, 27 - h + 3), (x + w + 1, 25)), 'K'), polygon(c, ((x - w + 1, 25), (x - w + 1, 27 - h + 4), (x, 27 - h), (x + w - 1, 27 - h + 4), (x + w - 1, 25)), 'p')
        c.v_line(round(x) - 1, round(29 - h), 23, '*')
    return c.rect(2, 24, 13, 30, 'K').rect(3, 25, 12, 29, 'B').h_line(3, 12, 25, 'b')


def sand_heap():
    """sand that has run in, 3 x 2"""
    c = sheet(3, 2, 'cloth')
    for x in range(1, 47):
        h = 22 * math.sin((x / 47) ** .8 * math.pi) ** 1.2
        y = round(30 - h)
        for k in range(y, 31):
            c.dot(x, k, 'S' if k == y or (x * 3 + k * 5) % 11 == 0 or k > 28 else 's')
    return c


def realm():
    """the map of the whole land on the floor without one border, 6 x 4; walked on"""
    c = sheet(6, 4, 'cloth').box(1, 1, 94, 62, 'S', 's')
    for y in range(4, 60):
        for x in range(4, 92):
            a = math.atan2(y - 31, (x - 48) * .7)
            d = math.hypot((x - 48) / 38, (y - 31) / 23)
            e = .86 + .12 * math.sin(a * 3 + 1) + .07 * math.sin(a * 7)
            if d < e:
                c.dot(x, y, 'S' if d > e - .07 else 'g' if (x // 9 + y // 7) % 4 == 0 else 's' if x > 60 and y > 30 else 'S' if (x * 5 + y * 3) % 17 == 0 else 's')
            elif (x + y * 2) % 11 == 0:
                c.dot(x, y, 'b')
    for x, y in ((20, 30), (28, 42), (30, 22), (42, 36), (46, 20), (56, 32), (60, 14), (68, 26), (72, 40), (80, 30), (52, 47), (38, 12), (84, 18)):
        c.rect(x - 1, y - 1, x + 1, y + 1, 'R')
    return ellipse(c, 50, 29, 4, 3.4, 'K') and ellipse(c, 50, 29, 3, 2.4, 'o') or c


def hatch(up):
    """a stair through the floor of a tower, 2 x 2: up or down"""
    c = sheet(2, 2, 'cloth').box(1, 1, 30, 30, 'K', 'K' if not up else 'V')
    for k in range(6):
        y = 3 + k * 4.6
        c.rect(3, round(y), 28, round(y) + 3, ('B' if k > 3 else 'V' if k > 1 else 'v') if not up else ('w' if k < 2 else 'v' if k < 4 else 'V')).h_line(3, 28, round(y) + 3, 'K')
    return c


rooms.PROPS.update({
    'pool in the floor': (pool, 0, 0), 'stack of carpets': (rolls, 0, 0), 'red carpet on the wall': (hung, 2, 0), 'blue carpet on the wall': (lambda: hung('b', 'B'), 2, 0), "potter's wheel": (wheel, 0, 1), 'kiln': (kiln, 0, 2), 'shelf of pots': (pots, 2, 0),
    'brass tap': (tap, 2, 0), 'heap of junk': (junk, 0, 1), 'dates on strings': (dates, 2, 0), 'ball of crystal': (crystal_ball, 0, 1), 'four clocks': (clocks, 2, 0), 'roots': (roots, 2, 0), 'dice on a drum': (dice, 0, 1),
    'picture of a city': (city, 2, 0), 'another picture of a city': (lambda: city(1), 2, 0), 'easel': (easel, 0, 1), 'long laid table': (board, 0, 0), 'pot of crystals': (crystals, 0, 1), 'heap of sand': (sand_heap, 0, 0), 'map on the floor': (realm, 0, 0),
})
rooms.WALKED += ('map on the floor',)
SANDS = ['pool in the floor', 'stack of carpets', 'red carpet on the wall', 'blue carpet on the wall', "potter's wheel", 'kiln', 'shelf of pots', 'brass tap', 'heap of junk', 'dates on strings', 'table with a lute', 'great pan', 'loom']
MIST = ['ball of crystal', 'four clocks', 'roots', 'dice on a drum', 'picture of a city', 'another picture of a city', 'easel', 'long laid table', 'pot of crystals']


def put_hatches(s):
    """`down` and `up`: 2 x 2 in the floor of a tower; one walks in from the S"""
    for n, up in (('stair down', False), ('stair up', True)):
        s.put(n, hatch(up), R, 0, solid=[[1, 1], [0, 0]], door=(0, 1), doors=[[0, 1], [1, 1]], way={(0, 1): rooms.UP, (1, 1): rooms.UP})
