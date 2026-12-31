"""GalarClayroom: a house of clay from inside, for STOW-ON-SIDE. Round corners, beams that show their ends, niches with pots, rugs on the
wall, low tables with cushions; the potter's wheel and kiln, and the harness of a bird that carries people."""
import math

from galar_inside import DOWN, WAY, dark, doorway, hall, line, oval, polygon, rug

CLAY = 'K 5c2c34 a fce4b4 b f4cc94 c e4ac74 d c88458 e a06048 f 7c4440 t dc9468 T c47c58 s a8dcec S 68a4cc g 88a85c G 547c4c v 9c74b4 V 68508c'
POTS = 'K 4c2c3c * fff8e4 y f8d070 Y d09840 o e8905c O c0603c R 903c38 b 78b0c8 B 48789c c f0dcb8 d d0b088 D a08068 v a87cc0 V 704c90 x 604858'
CLOTHS = 'K 4c2840 * fff4dc y f8cc68 Y cc8c3c r dc5c4c R a43c48 v 9868b4 V 644488 b 74b4c4 B 44789c o a87048 O 744838 w e4dcd8 g b0a4ac G 786c80'


def wall(part, end=0):
    """plaster on clay: beam ends in the top row, a painted band low down; end -1 or 1: the round corner"""
    def colour(x, y):
        u = x if end >= 0 else 15 - x                                   # towards the corner
        if part == 'top':
            if y < 3:
                return 'f' if y < 2 else 'K'
            if end == 0 and 6 <= y <= 12 and math.hypot(x - 7.5, y - 9) < 3.9:
                r = math.hypot(x - 7.5, y - 9)
                return 'K' if r > 2.9 else 'd' if x + y > 17 else 'c'
            if end == 0 and y == 13 and 5 <= x <= 10:
                return 'c'
            if y == 3:
                return 'd'
        if part == 'low':
            if y > 12:
                return 'K' if y == 15 else 'd' if y == 14 else 'c'
            if y in (4, 12):
                return 'd'
            if 4 < y < 12:
                z = abs(x % 8 - 3.5) * 1.0 + y - 6
                return 'c' if end and u > 9 else 'V' if 1.5 <= z < 3.5 else 'v' if 3.5 <= z < 4.5 else 'b'
        if end:
            return 'd' if u > 13 else 'c' if u > 9 else 'a' if u == 9 and part != 'low' else 'b'
        return 'a' if (x * 5 + y * 3) % 41 in (0, 1) else 'b'
    return colour


def floor_colour(end=0, variant=0):
    """broad clay tiles with their corners cut, rubbed smooth; the wall's foot comes round at the sides"""
    def colour(x, y):
        u = x if end >= 0 else 15 - x
        if end and u > 11:
            return {12: 'K', 13: 'd', 14: 'c', 15: 'b'}[u]
        d = min(x, 15 - x) + min(y, 15 - y)
        if x == 15 or y == 15 or d < 3:
            return 'T'
        if d == 3 or variant and d > 9 and x + y in (14, 16):
            return 'c'
        return 'c' if variant and (x, y) in ((3, 2), (4, 2), (9, 11)) else 't'
    return colour


def niche(s, what):
    """a hollow in the wall with a round head, two by two"""
    c = s.paper(2, 2, 'pots')
    inside = lambda r: lambda x, y: 3 + r <= x <= 28 - r and y <= 26 - r and (y >= 13 or (x - 15.5) ** 2 + (y - 13) ** 2 * 1.3 < (12.8 - r) ** 2)
    c.fill(inside(0), 'c').fill(inside(1), 'K').fill(inside(2), lambda x, y: 'x' if y < 12 or x < 8 else 'D').rect(3, 25, 28, 27, 'c').h_line(3, 28, 28, 'd')
    if what == 'pots':
        pot(c, 10, 24, 4.2, 9, 'oOR'), pot(c, 20, 24, 3.6, 12, 'bBx')
    elif what == 'lamp':
        c.fill(lambda x, y: math.hypot(x - 15.5, y - 15) < 8 and inside(2)(x, y), 'D')
        c.art(12, 9, ['   KK   ', '  KyyK  ', '  Ky*K  ', '  KyyK  ', ' KKKKKK ', 'KooooOOK', 'KoyoyOOK', 'KooooOOK', 'KooyoOOK', 'KooooOOK', 'KKKKKKKK'][:16])
    return c


def pot(c, cx, foot, r, h, tones, neck=.55, line_='K'):
    """a round pot that stands on `foot`"""
    top = foot - h
    def half(y):
        t = (foot - y) / h
        return r * neck if t > .86 else r * (neck * .8) if t > .74 else r * (.55 + .45 * math.sin(math.pi * min(1, (t + .12) / .86)))
    c.fill(lambda x, y: top <= y <= foot and abs(x - cx) <= half(y) + .9, line_)
    return c.fill(lambda x, y: top + 1 <= y < foot and abs(x - cx) <= half(y) - .2, lambda x, y: tones[0] if x < cx - r * .1 else tones[1] if x < cx + r * .55 else tones[2])


def zigzag(c, x0, x1, y, p, inside):
    for x in range(x0, x1 + 1):
        z = y + abs((x - x0) % 6 - 3)
        if inside(x, z):
            c.dot(x, z, p)


def cracked(c, x, y):
    """a crack: a dark crooked line"""
    return c.art(x, y, ['K    ', 'KK   ', ' K   ', ' KKK ', '   K ', '  KK ', '  K  '])


def big_pot(s):
    """a tall cracked pot, one wide and two high"""
    c = s.paper(1, 2, 'pots')
    pot(c, 7.5, 30, 7, 25, 'oOR', .6)
    body = lambda x, y: c.get(x, y) not in (0, 1)
    for y in (12, 13, 25):
        c.fill(lambda a, b: b == y and body(a, b), 'c')
    zigzag(cracked(c, 9, 5), 2, 13, 18, 'y', body)
    return c


def watcher(s):
    """the pot that looks back: two by two, violet steam at its mouth and two eyes in the crack"""
    c = s.paper(2, 2, 'pots')
    c.art(9, 0, ['   KKKK      ', '  KvvvvKK    ', ' KvvVVvvvK   ', ' KvVK KVvvK  ', '  KK KVvvvK  ', '    KvvvvK   ', '   KvvvvvvK  '])
    pot(c, 15.5, 30, 12.6, 25, 'cdD', .62)
    body = lambda x, y: c.get(x, y) not in (0, 1)
    c.fill(lambda a, b: b in (9, 10, 27) and body(a, b), 'o')
    return c.art(6, 13, ['       KKK         ', '   KKKKVVVKKKKKK   ', ' KKVVVVVVVVVVVVVK  ', 'KVyyyyVVVVVyyyyVVK ', 'KVyKKyVVVVVyKKyVVVK', 'KVyKKyVVVVVyKKyVVK ', ' KVyyVVVVVVVyyVVK  ', '  KKVVVKKKVVVVKK   ', '    KKK   KKKK     '])


def heap(s):
    """three pots and a broken one, two by two"""
    c = s.paper(2, 2, 'pots')
    pot(c, 8, 19, 6.5, 17, 'cdD'), pot(c, 23, 18, 5.5, 14, 'bBx')
    pot(c, 15, 28, 6.8, 15, 'oOR')
    cracked(c, 17, 15), cracked(c, 5, 6)
    c.fill(lambda x, y: 24 <= x <= 31 and 22 <= y <= 29 and (x - 24) + (29 - y) > 2 and y > 21 + abs(x - 27) % 3, 'K').fill(lambda x, y: 25 <= x <= 30 and 24 <= y <= 28 and (x - 24) + (29 - y) > 4, 'c')
    zigzag(c, 9, 21, 20, 'y', lambda x, y: c.get(x, y) not in (0, 1))
    return c


def shelf(s):
    """boards full of pots, three wide and three high: two rows on the wall, its feet on the floor"""
    c = s.paper(3, 3, 'pots')
    c.box(1, 3, 46, 43, 'K', 'x').v_line(2, 4, 42, 'D').v_line(3, 4, 42, 'D').v_line(44, 4, 42, 'D').v_line(45, 4, 42, 'D')
    rows = [(16, [(9, 4.4, 9, 'oOR'), (19, 3.4, 11, 'bBx'), (28, 4.4, 8, 'cdD'), (38, 3.8, 11, 'vVx')]), (28, [(10, 5, 9, 'cdD'), (22, 4.6, 9, 'oOR'), (32, 3, 9, 'yYO'), (40, 3, 7, 'bBx')]), (40, [(9, 4, 8, 'yYO'), (21, 5.4, 9, 'bBx'), (35, 6, 9, 'oOR')])]
    for foot, pots in rows:
        for x, r, h, t in pots:
            pot(c, x, foot, r, h, t)
        c.box(1, foot, 46, foot + 3, 'K', 'd').h_line(2, 45, foot + 1, 'c')
    return c.box(0, 1, 47, 4, 'K', 'd').h_line(1, 46, 2, 'c').rect(2, 43, 6, 45, 'K').rect(41, 43, 45, 45, 'K')


def harness(s):
    """the harness of a great bird on its peg: a padded collar, two broad straps with bells, two of its steel-black feathers behind; three by three"""
    c = s.paper(3, 3, 'cloths')
    for k in (-1, 1):                                                   # the feathers, one to each side
        X = lambda x: 23.5 + k * x
        polygon(c, [(X(8), 24), (X(14), 8), (X(21), 2), (X(23), 12), (X(17), 26), (X(11), 30)], 'K')
        polygon(c, [(X(10), 24), (X(15), 10), (X(20), 5), (X(21), 12), (X(16), 24), (X(12), 27)], 'G')
        line(c, X(11), 26, X(20), 5, .7, 'g')
    c.box(21, 1, 26, 6, 'K', 'o')
    ring = lambda r, w: lambda x, y: abs(math.hypot(x - 23.5, (y - 17) * .95) - r) < w
    c.fill(ring(10, 5), 'K').fill(ring(10, 4), lambda x, y: 'O' if x + y > 46 or math.hypot(x - 23.5, y - 17) < 7.4 else 'o').fill(lambda x, y: ring(10, .7)(x, y) and (x + y) % 4 < 2, 'y')
    for x in (12, 31):
        c.box(x, 25, x + 4, 42, 'K', 'r').v_line(x + 3, 26, 41, 'R')
        c.box(x - 1, 31, x + 5, 35, 'K', 'y').rect(x + 1, 33, x + 3, 33, 'K')
        c.fill(oval(x + 2, 43, 3.6, 3.4), 'K').fill(oval(x + 2, 43, 2.6, 2.4), 'y').dot(x + 2, 44, 'K').dot(x + 2, 45, 'K')
    c.fill(lambda x, y: abs(x - 23.5) + abs(y - 30) < 8.6, 'K').fill(lambda x, y: abs(x - 23.5) + abs(y - 30) < 7.4, lambda x, y: '*' if x + y < 50 else 'w' if x + y < 56 else 'g')
    return c.fill(lambda x, y: abs(x - 23.5) + abs(y - 30) < 3.6, 'b')


def goggles(s):
    """a rider's cap, goggles and scarf on a peg, two by two"""
    c = s.paper(2, 2, 'cloths')
    c.box(13, 2, 18, 5, 'K', 'O').fill(oval(15.5, 11, 9.5, 8), 'K').fill(lambda x, y: oval(15.5, 11, 8.5, 7)(x, y), lambda x, y: 'o' if x < 19 else 'O').rect(6, 14, 25, 18, 'K')
    for x in (10.5, 20.5):
        c.fill(oval(x, 15, 5, 4), 'K').fill(oval(x, 15, 4, 3), 'b').fill(oval(x - 1, 14, 1.4, 1), '*')
    return c.box(5, 20, 11, 29, 'K', 'r').rect(6, 27, 10, 28, 'y').v_line(10, 21, 26, 'R').box(12, 20, 17, 26, 'K', 'r').h_line(13, 16, 25, 'y')


def wall_rug(s, main, deep, other):
    """woven, on a rod: a stepped diamond; two wide and three high, on the wall"""
    c = s.paper(2, 3, 'cloths')
    c.box(1, 4, 30, 6, 'K', 'o').box(3, 6, 28, 41, 'K', main)
    def colour(x, y):
        d = abs(x - 15.5) // 2 + abs(y - 23) // 3
        if y in (8, 9, 37, 38):
            return 'y' if (x // 2) % 2 else other
        if y in (11, 35):
            return deep
        return '*' if d < 1 else other if d < 3 else 'y' if d == 3 else deep if d == 5 else main
    c.fill(lambda x, y: 4 <= x <= 27 and 7 <= y <= 40, colour)
    for x in range(4, 28, 3):
        c.v_line(x, 42, 43, 'y')
    return c


def round_window(s):
    c = s.paper(2, 2, 'clay')
    c.fill(oval(15.5, 14, 12.5, 12.5), 'd').fill(oval(15.5, 13.5, 12, 12), 'a').fill(oval(15.5, 14, 10.4, 10.4), 'K').fill(oval(15.5, 14, 9.4, 9.4), lambda x, y: 'T' if y > 18 + math.sin(x * .8) else 't' if y > 15 + math.sin(x * .5) * 1.6 else 's' if x + y > 24 else 's')
    return c.v_line(15, 5, 23, 'e').v_line(16, 5, 23, 'e').h_line(6, 25, 14, 'e')


def ladder(s):
    """up through the roof, one wide and four high, its foot on the floor"""
    c = s.paper(1, 4, 'pots')
    c.rect(2, 0, 13, 8, 'K').rect(3, 0, 12, 7, 'b')
    for x in (2, 11):
        c.box(x, 1, x + 2, 60, 'K', 'd').v_line(x + 1, 1, 59, 'c')
    for y in range(9, 58, 6):
        c.box(4, y, 11, y + 2, 'K', 'd')
    return c


def wheel(s):
    """the potter's wheel with a wet pot on it, two by two"""
    c = s.paper(2, 2, 'pots')
    c.box(12, 18, 19, 27, 'K', 'D').fill(oval(15.5, 26, 12, 4.6), 'K').fill(oval(15.5, 25.4, 11, 3.6), 'd').fill(oval(15.5, 25.4, 6, 1.6), 'D')
    c.rect(13, 18, 18, 24, 'D').v_line(12, 18, 25, 'K').v_line(19, 18, 25, 'K')
    c.fill(oval(15.5, 17, 12.5, 4.6), 'K').fill(oval(15.5, 16.2, 11.5, 3.6), 'c')
    return pot(c, 15.5, 17, 6, 14, 'dDx', .7)


def kiln(s):
    """a clay oven, three by three, fire in its mouth"""
    c = s.paper(3, 3, 'pots')
    dome = lambda r: lambda x, y: ((x - 23.5) / (22.5 - r)) ** 2 + ((y - 44) / (37 - r)) ** 2 <= 1 and y <= 45 - r * .5
    c.box(17, 1, 30, 12, 'K', 'd').h_line(18, 29, 2, 'c').rect(20, 3, 27, 4, 'K')
    c.fill(dome(0), 'K').fill(dome(1), lambda x, y: 'c' if x + y * .5 < 26 else 'd' if x + y * .3 < 45 else 'D')
    for y, a, b in ((20, 9, 12), (28, 37, 41), (16, 28, 32)):
        c.h_line(a, b, y, 'D')
    mouth = lambda r: lambda x, y: abs(x - 23.5) < 11 - r and y <= 45 and (y > 33 or math.hypot(x - 23.5, y - 33) < 11 - r)
    c.fill(mouth(0), 'K').fill(mouth(1), 'R').fill(lambda x, y: mouth(1)(x, y) and y > 32 + 3 * math.sin(x * .9), 'O').fill(lambda x, y: mouth(1)(x, y) and y > 36 + 3 * math.sin(x * 1.1 + 1), 'o').fill(lambda x, y: mouth(1)(x, y) and y > 40 + 2 * math.sin(x * .9), 'y')
    return c.box(8, 43, 39, 46, 'K', 'd')


def low_table(s):
    """round and low, tea on it; three wide and two high"""
    c = s.paper(3, 2, 'cloths')
    for x in (9, 34):
        c.box(x, 20, x + 4, 28, 'K', 'O')
    c.fill(oval(23.5, 14.5, 21.5, 11.5), 'K').fill(oval(23.5, 14.5, 20.5, 10.5), 'O').fill(oval(23.5, 12.5, 20.5, 9.5), 'o').fill(oval(23.5, 12.5, 13, 5.6), 'r').fill(lambda x, y: oval(23.5, 12.5, 13, 5.6)(x, y) and not oval(23.5, 12.5, 11, 4.4)(x, y), 'y')
    c.art(17, 3, ['     KK      ', '   KKyyKK    ', '  KbbbbbbK KK', 'KKbb*bbbbBKbK', 'KbKbbbbbbBKbK', ' KKbbbbbBBKK ', '  KBBBBBBK   ', '   KKKKKK    '])
    for x in (9, 33):
        c.art(x, 11, ['KKKKK ', 'K*O*KK', 'KwwwKK', ' KKK  '])
    return c


def cushion(s, a, b):
    c = s.paper(1, 1, 'cloths')
    c.fill(oval(7.5, 8.5, 7.4, 6), 'K').fill(oval(7.5, 8, 6.4, 5), a).fill(lambda x, y: oval(7.5, 8, 6.4, 5)(x, y) and y > 10, b)
    return c.dot(7, 7, 'y').dot(8, 7, 'y').dot(5, 5, '*').dot(4, 6, '*')


def bed(s):
    """a mattress on a clay step, two wide and three high"""
    c = s.paper(2, 3, 'cloths')
    c.box(0, 2, 31, 46, 'K', 'w').rect(1, 40, 30, 45, 'g').box(5, 4, 26, 13, 'K', '*').h_line(6, 25, 12, 'w').box(1, 14, 30, 41, 'K', 'v').rect(2, 15, 29, 18, '*').h_line(2, 29, 18, 'V')
    for y in (23, 32):
        c.rect(2, y, 29, y + 3, 'y').fill(lambda x, a: 2 <= x <= 29 and a in (y + 1, y + 2) and (x + a) % 4 < 2, 'r')
    return c.h_line(2, 29, 40, 'V')


def cactus(s):
    c = s.paper(1, 2, 'clay')
    c.box(5, 4, 10, 22, 'K', 'g').v_line(9, 5, 21, 'G').v_line(6, 5, 21, 'g').box(1, 9, 4, 15, 'K', 'g').rect(4, 13, 5, 14, 'g').h_line(3, 5, 16, 'K').box(11, 7, 14, 12, 'K', 'G').rect(10, 10, 11, 11, 'G').h_line(10, 12, 13, 'K')
    c.fill(oval(7.5, 4, 2.6, 2), 'v')
    return c.box(2, 20, 13, 23, 'K', 'd').box(3, 23, 12, 30, 'K', 'd').v_line(4, 24, 29, 'c').v_line(11, 24, 29, 'e')


def chimes(s):
    """strings of beads in the doorway: an arch, three wide and three high"""
    c = s.paper(3, 3, 'clay')
    doorway(c, 'acd', hole='K', inside=lambda x, y: 'K' if y < 18 else 'f', x0=7, x1=40, arch=True)
    for i, x in enumerate(range(15, 34, 4)):
        for y in range(11 + abs(i - 2) * 2, 34 - abs(i - 2) * 3):
            if y % 4 != 3:
                c.dot(x, y, 'vsab'[(y // 4 + i) % 4]).dot(x + 1, y, 'Vdbc'[(y // 4 + i) % 4])
    return c


def make(general):
    del general
    s = hall('Clayroom', {'clay': CLAY, 'pots': POTS, 'cloths': CLOTHS})
    s.wall('clay', 'W', 'clay wall with beam ends', 'clay', wall('top'), wall('mid'), wall('low'))
    s.floor('clay', '.', 'clay tiles', 'clay', floor_colour(), dark('tT Td cT'), 'c')
    q = lambda f: s.square('clay', f)
    b = s.letters['W']['blob']
    s.letters['W']['blob'] = [i for part, mid in (('top', b[0]), ('mid', b[3]), ('low', b[6])) for i in (q(wall(part, -1)), mid, q(wall(part, 1)))]
    f = s.letters['.']['blob']
    shade = dark('tT Td cT')
    sh = lambda end: q(lambda x, y: shade.get(floor_colour(end)(x, y), floor_colour(end)(x, y)) if (x if end > 0 else 15 - x) < 12 else floor_colour(end)(x, y))
    s.letters['.']['blob'] = [sh(-1), f[0], sh(1)] + [q(floor_colour(-1)), f[4], q(floor_colour(1))] * 2
    s.letters['.']['fill'] = [f[4]] * 5 + [q(floor_colour(0, 1))]
    s.rug('c', 'woven rug', 'cloths', rug('V', 'y', 'r', 'R', lambda x, y: (abs(x % 16 - 7.5) + abs(y % 16 - 7.5)) // 2 == 3))
    s.put('beaded doorway', chimes(s), ['clay'], wall=3, solid=[[1, 1, 1], [1, 1, 1], [1, 0, 1]], door=[1, 2], way={(1, 2): WAY})
    s.put('ladder to the roof', ladder(s), ['clay'], wall=3, solid=[[1], [1], [1], [0]], door=[0, 3], way={(0, 3): 0x61})
    s.put('niche with pots', niche(s, 'pots'), ['clay'], wall=2)
    s.put('niche with a lamp', niche(s, 'lamp'), ['clay'], wall=2)
    s.put('round window', round_window(s), ['clay'], wall=2)
    s.put('red rug on the wall', wall_rug(s, 'r', 'R', 'b'), ['clay'], wall=3)
    s.put('violet rug on the wall', wall_rug(s, 'v', 'V', 'r'), ['clay'], wall=3)
    s.put("bird's harness", harness(s), ['clay'], wall=3)
    s.put("rider's cap", goggles(s), ['clay'], wall=2)
    s.put('pottery shelf', shelf(s), ['clay'], wall=2)
    s.put('kiln', kiln(s), ['clay'], wall=1, over=0)
    s.put("potter's wheel", wheel(s), ['clay'])
    s.put('cracked pots', heap(s), ['clay'])
    s.put('cracked pot', big_pot(s), ['clay'], over=1)
    s.put('pot that looks back', watcher(s), ['clay'], over=1)
    s.put('low round table', low_table(s), ['clay', 'woven rug'])
    s.put('red cushion', cushion(s, 'r', 'R'), ['clay', 'woven rug'], free=1, shadow=False)
    s.put('violet cushion', cushion(s, 'v', 'V'), ['clay', 'woven rug'], free=1, shadow=False)
    s.put('bed on a step', bed(s), ['clay'])
    s.put('cactus', cactus(s), ['clay'], over=1)
    s.mat('cloths', 'K', 'y', 'v', 'y', 'clay')
    return s, NOTES


NOTES = """GalarClayroom: a clay house of STOW-ON-SIDE inside. Primary Building: sheet ["hoenn","GalarClayroom","Building"].
W clay wall, three rows, its ends round where the map ends; . clay tiles (the wall's foot comes round at the map's sides); c woven rug, 2x2 or more.
At y 0: beaded doorway 3x3, red / violet rug on the wall 2x3, bird's harness 3x3, ladder to the roof 1x4. At y 1: niche with pots, niche with a lamp, round window, rider's cap 2x2, pottery shelf 3x3 (its feet on the first floor row).
kiln 3x3 at y 2 (its chimney on the wall); potter's wheel 2x2, cracked pots 2x2, cracked pot 1x2, 'pot that looks back' 2x2, low round table 3x2 and cushions 1x1 (walked on) also 'on woven rug', bed on a step 2x3, cactus 1x2, mat 2x1, wide mat 3x1.
Nothing free-standing in the first and last column: there the floor shows the wall's foot."""
