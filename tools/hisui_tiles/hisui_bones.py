"""HISUI's brown caves: the giant boulder, the two great skulls and the old bones, the red ore in the cracks of rock and floor"""
import math

from build import Layer
from canvas import Canvas
from gymkit import ellipse, line, polygon
from hisui import LETTERS, ROCK
from hisui_plants import stone
import hisui_under as under

# 1 outline; 2-6 bone, light to deep; 7 the dark of an eye; 8-12 the red vein, light to deep; 13-15 dust of the floor round the bones
VEIN = {' ': 0, 'K': 1, '*': 2, 'a': 3, 'b': 4, 'c': 5, 'd': 6, 'x': 7, 'r': 8, 'R': 9, 'q': 10, 'Q': 11, 'z': 12, 's': 13, 't': 14, 'u': 15}
LETTERS['bone'] = VEIN
BONE = '3a2a26 fbf4dc e8dab4 cbb78c a28c68 78644c 241a1c f8c0a0 d87860 a84c48 84383c 602a30 b89078 a07860 846050'.split()


def giant(broken=False):
    """the boulder that fills the passage, 4 x 4, cracked through and through; broken, its shards lie at both sides"""
    c = Canvas(64, 64, ROCK)
    if broken:
        for x, y, rx, ry, k in ((9, 30, 8, 9, 0), (55, 28, 8, 8, 1), (7, 46, 6.6, 7, 1), (57, 45, 6, 7.6, 0), (13, 56, 6.4, 5.4, 0), (52, 57, 7, 5.6, 1), (10, 17, 5, 4.6, 0), (55, 16, 4, 3.6, 0)):
            stone(c, x, y, rx, ry, seed=k)
        for x, y in ((22, 60), (42, 60)):
            stone(c, x, y, 2.2, 1.9)
        return c
    stone(c, 31.5, 33, 30.6, 29.4)
    for pts in (((34, 5), (30, 14), (35, 22), (29, 32), (33, 41), (27, 50)), ((35, 22), (44, 27), (48, 36), (55, 40)), ((29, 32), (18, 34), (13, 42), (6, 44)), ((33, 41), (42, 47), (43, 55))):
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            n = max(abs(x1 - x0), abs(y1 - y0))
            for i in range(n + 1):
                x, y = round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n)
                c.dot(x - 1, y, 'b').dot(x, y, 'K').dot(x + 1, y, 'e')
    for x, y, r in ((55, 57, 5), (47, 60, 3), (8, 57, 5.4), (17, 60, 3)):
        stone(c, x, y, r, r * .86, seed=1)
    return c


def bone(cx, cy, rx, ry):
    """the light on a round bone, from the upper left"""
    def at(dx, dy, d):
        f = dx / rx * .55 + dy / ry * .9
        return '*' if f < -.62 else 'a' if f < -.1 else 'b' if f < .4 else 'c' if f < .78 else 'd'
    return at


def horn(c, x, y, tx, ty, r):
    """a blunt spike from (x, y) to (tx, ty), r wide at its root"""
    dx, dy = tx - x, ty - y
    n = math.hypot(dx, dy)
    px, py = -dy / n * r, dx / n * r
    polygon(c, [(x + px, y + py), (tx, ty), (x - px, y - py)], 'b')
    line(c, x + (px if px + py < 0 else -px) * .5, y + (py if px + py < 0 else -py) * .5, tx, ty, 0, '*')


def domed():
    """the skull of a beast that ran at things head first, 4 x 3, from its right: a dome of thick bone, a wreath of blunt spikes round it, a short snout"""
    c = Canvas(64, 48, VEIN)
    polygon(c, [(24, 34), (52, 38), (57, 42), (52, 46), (28, 46), (17, 41)], 'b'), line(c, 26, 45, 51, 45, 1, 'c')        # the jaw
    polygon(c, [(14, 24), (44, 21), (60, 30), (62, 36), (56, 39), (22, 39), (12, 33)], 'a')                              # the face
    polygon(c, [(22, 35), (61, 35), (56, 39), (24, 39)], 'b')
    line(c, 46, 23, 59, 30, 1, '*')
    for x, y, tx, ty, r in ((9, 27, 1, 30, 3.4), (12, 32, 4, 39, 3.4), (19, 35, 14, 44, 3)):
        horn(c, x, y, tx, ty, r)
    c.outline('K', True)
    d = Canvas(64, 48, VEIN)
    ellipse(d, 25.5, 16.5, 21.5, 15.6, bone(25.5, 16.5, 21.5, 15.6))                                                       # the dome
    for x, y, k in ((15, 7, '*'), (21, 4, '*'), (12, 13, '*')):
        ellipse(d, x, y, 3, 1.4, k)
    d.outline('K', True)
    m = d.px != 0
    c.px[m] = d.px[m]
    for n, x in enumerate((9, 17, 25, 33, 41)):                                                                         # the brow: knobs under the dome's rim
        y = 27 + (1, 3, 3, 2, -1)[n]
        ellipse(c, x, y, 4.2, 3.4, 'K'), ellipse(c, x, y, 3.2, 2.4, 'b'), ellipse(c, x - .8, y - .8, 1.6, 1, '*')
    for x, y in ((30, 3), (31, 5), (30, 7), (32, 9), (33, 11), (32, 13), (34, 15), (33, 17)):                             # a crack down the dome
        c.dot(x, y, 'd').dot(x, y + 1, 'd').dot(x + 1, y, '*')
    ellipse(c, 39.5, 32, 5, 4, 'K'), ellipse(c, 40, 32.6, 3.8, 2.8, 'x'), ellipse(c, 56, 32, 2.2, 1.6, 'x')                 # eye, nose
    for x in range(28, 58, 5):                                                                                          # teeth
        polygon(c, [(x - 1, 38), (x + 4, 38), (x + 1.5, 44)], 'K'), polygon(c, [(x, 38), (x + 3, 38), (x + 1.5, 42)], '*')
    return c


def shield():
    """the skull of a beast that let things run at it, 4 x 3, from the front: a wide flat face like a gate, eyes low at both sides, short tusks"""
    c = Canvas(64, 48, VEIN)
    for q in (-1, 1):
        horn(c, 31.5 + q * 24, 33, 31.5 + q * 29, 45, 3.4), horn(c, 31.5 + q * 15, 38, 31.5 + q * 17, 47, 3)                # tusks and cheek horns
    polygon(c, [(16, 34), (47, 34), (43, 44), (37, 46), (26, 46), (20, 44)], 'c')                                        # the muzzle under the face
    c.outline('K', True)
    f = Canvas(64, 48, VEIN)
    outer = [(1, 12), (6, 5), (16, 2), (24, 3), (31, 1), (40, 3), (48, 2), (57, 5), (62, 12), (61, 27), (54, 36), (42, 38), (31, 36), (21, 38), (9, 36), (2, 27)]
    polygon(f, outer, 'b')
    polygon(f, [(3, 12), (7, 7), (16, 4), (24, 5), (31, 3), (40, 5), (48, 4), (56, 7), (52, 11), (31, 9), (11, 11), (8, 28), (4, 26)], '*')       # its lit rim
    polygon(f, [(11, 11), (31, 9), (52, 11), (55, 26), (48, 32), (31, 31), (15, 32), (8, 27)], 'a')
    polygon(f, [(60, 12), (60, 27), (53, 35), (42, 37), (31, 35), (31, 32), (48, 33), (55, 27), (53, 11), (57, 8)], 'c')                          # and the one in shade
    for x in (21, 42):                                                                                                  # three plates grown together
        for y in range(9, 32):
            c0 = x + (0, 0, 1, 1, 0, -1, 0, 1)[y % 8] * (1 if x < 31 else -1)
            f.dot(c0, y, 'c').dot(c0 + 1, y, '*' if y % 3 else 'a')
    for x, y in ((29, 8), (30, 10), (32, 12), (31, 14), (33, 16), (34, 18), (33, 20), (36, 9), (35, 11), (33, 12)):          # where something struck it
        f.dot(x, y, 'd').dot(x, y + 1, 'd').dot(x + 1, y + 1, '*')
    for x, y in ((13, 16), (14, 17), (48, 20), (49, 19), (25, 26), (39, 27)):
        f.dot(x, y, 'c').dot(x + 1, y, 'c')
    f.outline('K', True)
    m = f.px != 0
    c.px[m] = f.px[m]
    for q in (-1, 1):
        ellipse(c, 31.5 + q * 20, 27.5, 5.4, 4.4, 'K'), ellipse(c, 31.5 + q * 20, 28.2, 4, 3, 'x')
        line(c, 31.5 + q * 14, 22, 31.5 + q * 25, 24, 1, 'd' if q > 0 else 'c')
        ellipse(c, 31.5 + q * 4, 40, 1.8, 1.8, 'x')
    return c.h_line(25, 38, 44, 'd')


def rib(c, x, foot, h, lean):
    """one rib that grows out of the floor, thick below, and bends over to a point"""
    pts = [(x + lean * (t / 24) ** 2.2, foot - h * math.sin(t / 24 * math.pi * .56), 2.9 - 1.9 * t / 24) for t in range(25)]
    for k, grow in (('K', 1), ('b', 0)):
        for px, py, r in pts:
            ellipse(c, px, py, r + grow, r + grow, k)
    for px, py, r in pts:
        c.dot(round(px - r * .5), round(py - r * .5), '*').dot(round(px + r * .7), round(py + r * .4), 'c')


def ribs():
    """the chest of a beast, 3 x 3: two rows of ribs that bend towards each other, the farther one behind the floor between them"""
    c = Canvas(48, 48, VEIN)
    for n, y in enumerate((15, 24, 33, 42)):
        h = (11, 13, 13, 10)[n]
        rib(c, 9 + n % 2, y, h, 11), rib(c, 38 - n % 2, y, h, -11)
    for y in range(9, 44, 5):                                                                                   # the back bone between them
        c.rect(22, y, 25, y + 2, 'c').dot(22, y, 'a').dot(23, y, 'a').h_line(22, 25, y + 3, 'd')
    return c


def bone_(kind=0):
    c = Canvas(16, 16, VEIN)
    if kind == 0:
        for x, y in ((3, 10), (4, 12), (12, 4), (13, 6)):
            ellipse(c, x, y, 1.6, 1.6, 'a')
        line(c, 4, 11, 12, 5, 1, 'a')
        return c.dot(3, 9, '*').dot(12, 3, '*').dot(6, 9, '*').dot(8, 7, '*').outline('K', True)
    for x, y, s in ((4, 5, 1), (11, 9, -1), (5, 13, 1)):
        line(c, x - 3, y + s, x + 3, y - s, 1, 'a')
        c.dot(x - 3, y + s, '*').dot(x + 3, y - s, 'b')
    return c.outline('K', True)


def vein_path(c, pts, wide):
    """a crack with ore in it: broken rock at both rims, the dark of the crack, and in that a dull red stone that glints here and there"""
    path = []
    for n, ((x0, y0), (x1, y1)) in enumerate(zip(pts, pts[1:])):
        k = max(abs(x1 - x0), abs(y1 - y0))
        path += [(x0 + (x1 - x0) * i / k, y0 + (y1 - y0) * i / k, abs(x1 - x0) > abs(y1 - y0)) for i in range(k + (n == len(pts) - 2))]
    gap = [(1.5 if wide > 1 else .5) + .9 * math.sin(i * .9) * (wide > 1) + .5 * math.sin(i * .37 + 1) for i in range(len(path))]
    ends = [min(1, (len(path) - i) / 7) if wide < 2 else 1 for i in range(len(path))]
    for ink, more in (('K', 1.6), ('x', .7)):
        for (x, y, flat), g, e in zip(path, gap, ends):
            r = max(.4, (g + more) * e)
            for v in range(math.ceil(-r), math.floor(r) + 1):
                c.dot(round(x) + (0 if flat else v), round(y) + (v if flat else 0), ink)
    for i, ((x, y, flat), g, e) in enumerate(zip(path, gap, ends)):
        if wide < 2 and i > len(path) - 5:
            continue
        r = max(0, g * e)
        for v in range(math.ceil(-r), math.floor(r) + 1):
            c.dot(round(x) + (0 if flat else v), round(y) + (v if flat else 0), 'z' if v > 0 or i % 6 == 5 else 'q' if i % 6 > 2 else 'Q')
        if wide > 1 and i % 13 == 4:
            c.dot(round(x), round(y), 'r').dot(round(x) + 1, round(y), 'R').dot(round(x), round(y) + 1, 'R')
    return c


def put(s):
    s.thing('great skull with a dome', [Layer(domed(), 'bone')], 1, on=True)
    s.thing('great skull like a shield', [Layer(shield(), 'bone')], 1, on=True)
    s.thing('old ribs', [Layer(ribs(), 'bone')], 0, on=True)
    s.thing('old bone', [Layer(bone_(0), 'bone')], 0, on=True), s.thing('old bones', [Layer(bone_(1), 'bone')], 0, on=True)
    def branch(c, twigs, trunk):
        for q in twigs:
            vein_path(c, q, 1)
        return vein_path(c, trunk, 3)
    c = branch(Canvas(48, 32, VEIN), [[(20, 19), (17, 25), (19, 31)], [(29, 17), (34, 11), (41, 12)]], [(0, 15), (8, 17), (13, 12), (21, 20), (28, 17), (35, 23), (47, 15)])
    c.rect(0, 0, 47, 7, 0)
    under.on_wall(s, 'red vein in the wall', c, 'bone')
    c = branch(Canvas(48, 48, VEIN), [[(18, 14), (10, 17), (5, 25)], [(27, 25), (36, 23), (43, 29)], [(21, 35), (13, 38), (10, 44)]], [(23, 0), (25, 7), (17, 15), (27, 25), (20, 35), (25, 42), (23, 47)])
    s.thing('red vein in the floor', [Layer(c, 'bone')], 0, [(x, y) for x in range(3) for y in range(3)], on=True)
    c = branch(Canvas(48, 32, VEIN), [[(15, 19), (20, 25), (19, 30)], [(27, 12), (33, 6), (40, 5)]], [(0, 15), (8, 11), (16, 19), (26, 12), (35, 20), (47, 15)])
    s.thing('red vein across the floor', [Layer(c, 'bone')], 0, [(x, y) for x in range(3) for y in range(2)], on=True)
