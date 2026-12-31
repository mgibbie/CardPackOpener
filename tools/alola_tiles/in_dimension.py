"""AlolaDimensionLab: the laboratory for other skies. A wall of screens, the same violet hole in every one, a long white desk and a lift without buttons."""
import math

import inside as i
import town_rooms as t
from canvas import Canvas
from inside import AGAINST, COUNTER, FIT, FREE, FREE3, GEAR, WALL, ellipse

LAB = {'lab': '34405e ffffff f4f8fa dbe5ec a9c3d4 7f9fb8 5a7a98 3e5674 eef2f4 e2e9ed cbd6de c4ccdc b8c1d2 a3adc2 9a7ad0'}
SKY = {c: k for k, c in enumerate(' K*wgGdkvVpPcbyr')}
BANKS = {'sky': '2c3254 ffffff e4ecf2 bccad6 8296ae 54688a 1e2240 5a3f9e 8a62d2 c89cf4 f2d8ff 8fe4f0 3f7fc4 ffd868 ee6262'}


def top(x, y):
    return 'l' if y == 8 else 'y' if y == 9 else 'v' if x == 15 else 'w'


def low(x, y):
    """panels of white steel"""
    if y > 12:
        return {13: 'l', 14: 'd', 15: 'K'}[y]
    return 'l' if y == 4 else 'v' if x == 15 or y == 5 else 'w'


def floor(x, y):
    return 'f' if x == 15 or y == 15 else '*' if x == 0 and y < 15 or y == 0 else 'a'


def hole(c, x0, y0, x1, y1, n):
    """a screen: a sky at night with the hole in it, and behind the hole a light"""
    c.box(x0, y0, x1, y1, 'K', 'G').h_line(x0 + 1, x1 - 1, y0 + 1, 'w').box(x0 + 2, y0 + 2, x1 - 2, y1 - 2, 'K', 'c').rect(x0 + 3, (y0 + y1) // 2 + (y1 - y0) // 5, x1 - 3, y1 - 3, 'b')
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    rx, ry = (x1 - x0) * .4, (y1 - y0) * .34
    inside = lambda x, y: x0 + 2 < x < x1 - 2 and y0 + 2 < y < y1 - 2
    def far(x, y):                               # a tear: pointed at both ends, its edge ragged
        u = abs(x - cx + (y - cy) * .7) / rx
        return 9 if u >= 1 else abs(y - cy + (x - cx) * .12) / (ry * (1 - u ** 1.6) * (1 + .16 * math.sin(x * 1.3 + n)))
    small = x1 - x0 < 30
    for k, a in ((1.3, '*'), (1.1, 'p'), (.86, 'V'), (.6, 'k')) if not small else ((1.4, '*'), (1.15, 'V'), (.7, 'k')):
        c.fill(lambda x, y: inside(x, y) and far(x, y) <= k, a)
    if not small:
        for a, b in ((-6, -1), (3, 2), (8, -2), (-1, 3)):
            c.dot(round(cx) + a, round(cy) + b, 'c' if a % 2 else 'P')
        c.h_line(x0 + 5, x0 + 11, y0 + 6, '*').h_line(x0 + 7, x0 + 10, y0 + 5, '*').h_line(x1 - 12, x1 - 5, y1 - 7, 'c')
    return c


def screens():
    """the wall of screens over a long desk of keys: one great one and six small ones; nine wide and three high"""
    c, e = Canvas(144, 48, SKY), 143
    hole(c, 48, 0, 95, 31, 0)
    for n, (x, y) in enumerate(((0, 0), (24, 0), (0, 16), (24, 16), (96, 0), (120, 0), (96, 16), (120, 16))):
        hole(c, x, y, x + 23, y + 15, 1)
    c.box(0, 32, e, 46, 'K', 'w').rect(1, 33, e - 1, 34, '*').h_line(1, e - 1, 39, 'g').h_line(1, e - 1, 40, 'K').rect(1, 41, e - 1, 45, 'g').h_line(1, e - 1, 45, 'G')
    for x in range(5, 138, 23):
        c.box(x, 34, x + 16, 38, 'K', 'G')
        for k in range(x + 2, x + 15, 2):
            c.dot(k, 35, '*').dot(k, 37, 'c' if k % 3 else 'y')
    for x in range(23, e, 24):
        c.v_line(x, 41, 45, 'K')
    return c


def white_desk():
    """a long white desk with one screen and nothing else on it, five wide and two high"""
    c, e = Canvas(80, 32, SKY), 79
    c.box(0, 10, e, 30, 'K', 'w').rect(1, 11, e - 1, 15, '*').h_line(1, e - 1, 18, 'g').h_line(1, e - 1, 19, 'K').rect(1, 20, e - 1, 29, 'w').h_line(1, e - 1, 29, 'g').h_line(1, e - 1, 22, 'V')
    c.box(50, 1, 67, 12, 'K', 'G').h_line(51, 66, 2, 'g').rect(56, 12, 61, 14, 'K').rect(54, 14, 63, 15, 'g')
    return c.box(12, 12, 22, 16, 'K', '*').h_line(14, 20, 14, 'g')


def lift():
    """a lift: two white doors, a violet light over them, and no buttons; two wide"""
    c = Canvas(32, 32, SKY)
    c.box(1, 1, 30, 32, 'K', 'g').h_line(2, 29, 2, '*').v_line(2, 2, 31, 'w').box(8, 4, 23, 6, 'K', 'p').box(4, 8, 27, 32, 'K', 'w').v_line(5, 9, 31, '*').v_line(26, 9, 31, 'g')
    return c.v_line(15, 9, 31, 'K').v_line(16, 9, 31, '*').v_line(14, 9, 31, 'g')


def dish():
    """an eye of steel on three legs that listens to the sky, three wide and three high"""
    c = Canvas(48, 48, SKY)
    c.box(21, 26, 26, 40, 'K', 'g').v_line(22, 27, 39, '*').box(10, 38, 37, 45, 'K', 'G').h_line(11, 36, 39, 'g').rect(14, 41, 17, 42, 'c').rect(20, 41, 23, 42, 'y').rect(26, 41, 33, 42, 'k')
    c.fill(ellipse(23.5, 16, 21, 14.5), 'K').fill(ellipse(23.5, 16, 20, 13.5), 'g').fill(ellipse(22.8, 15.4, 19, 12.6), 'w').fill(ellipse(24.4, 17, 15, 9.4), 'g').fill(ellipse(25, 17.6, 12, 7), 'w')
    for k in range(9):
        c.dot(24 + k, 17 - k, 'K').dot(23 + k, 17 - k, 'K')
    c.fill(ellipse(33, 7, 4, 4), 'K').fill(ellipse(33, 7, 3, 3), 'V').rect(32, 5, 33, 6, 'P')
    return c


def ring():
    """a ring let into the floor: where the hole would open. Six wide and four high, walked on"""
    c = Canvas(96, 64, SKY)
    for rx, ry, col in ((46, 30, 'G'), (45, 29, 'g'), (42, 26.4, 'K'), (41, 25.4, 'k'), (39, 23.8, 'V'), (37.4, 22.6, 'k'), (36, 21.6, 'G'), (35, 20.8, 'w')):
        c.fill(ellipse(47.5, 31.5, rx, ry), col)
    for i in range(12):                                                        # lamps in the ring
        u = i * math.tau / 12
        x, y = 47.5 + math.cos(u) * 40, 31.5 + math.sin(u) * 24.6
        c.fill(ellipse(x, y, 2.6, 2.2), 'K').fill(ellipse(x, y, 1.6, 1.2), 'p')
    for r in (.7, .4):
        c.fill(lambda x, y: abs(math.hypot((x - 47.5) / 35, (y - 31.5) / 20.8) - r) < .025, 'g')
    c.fill(lambda x, y: math.hypot((x - 47.5) / 35, (y - 31.5) / 20.8) < .98 and (abs(x - 47.5) < 1 or abs(y - 31.5) < 1), 'g')
    return c.fill(ellipse(47.5, 31.5, 7, 4.6), 'K').fill(ellipse(47.5, 31.5, 6, 3.8), 'V').fill(ellipse(46.5, 30.8, 3, 1.6), 'P')


def cable(n):
    """a cable under a low cover, n wide"""
    c, e = Canvas(n * 16, 16, SKY), n * 16 - 1
    c.box(-1, 6, e + 1, 11, 'G', 'w').h_line(0, e, 7, '*').h_line(0, e, 9, 'V').h_line(0, e, 10, 'g')
    for x in range(7, e, 16):
        c.box(x - 2, 5, x + 3, 12, 'K', 'g').h_line(x - 1, x + 2, 6, '*')
    return c


def coil():
    """a machine that makes a small hole: a coil on a white foot, a violet tear held in it. Three wide, four high"""
    c = Canvas(48, 64, SKY)
    c.box(4, 44, 43, 61, 'K', 'w').rect(5, 45, 42, 48, '*').h_line(5, 42, 49, 'g').h_line(5, 42, 50, 'K').h_line(5, 42, 60, 'g').rect(8, 53, 15, 57, 'K').rect(9, 54, 14, 56, 'c').dot(20, 55, 'y').dot(24, 55, 'r').dot(28, 55, 'V')
    c.box(33, 52, 40, 58, 'K', 'g').h_line(34, 39, 54, 'K').h_line(34, 39, 56, 'K')
    for r, col in ((22, 'K'), (21, 'g'), (18, 'G'), (16.4, 'K'), (15.4, 'k')):
        c.fill(ellipse(23.5, 24, r, r), col)
    c.fill(lambda x, y: 18.2 < math.hypot(x - 23.5, y - 24) < 20.8 and x + y < 40, '*')
    for i in range(8):                                                         # windings
        u = i * math.tau / 8 + .39
        x, y = 23.5 + math.cos(u) * 19, 24 + math.sin(u) * 19
        c.fill(ellipse(x, y, 3.4, 3.4), 'K').fill(ellipse(x, y, 2.4, 2.4), 'k').fill(ellipse(x - .4, y - .4, 1.3, 1.3), 'V')
    far = lambda x, y: 9 if abs(y - 24) >= 13 else abs(x - 23.5 + (y - 24) * .2) / (7.6 * (1 - (abs(y - 24) / 13) ** 1.5) * (1 + .18 * math.sin(y * 1.4)))
    for k, a in ((1.25, 'V'), (1, 'p'), (.72, 'P'), (.4, '*')):
        c.fill(lambda x, y, k=k: far(x, y) <= k, a)
    return c.box(12, 41, 35, 45, 'K', 'G').h_line(13, 34, 42, 'g')


def doormat():
    """a white mat with a violet border"""
    c = Canvas(32, 16, SKY).box(1, 1, 30, 14, 'K', 'k').box(3, 3, 28, 12, 'V', 'g')
    return c.fill(lambda x, y: 4 <= x <= 27 and 4 <= y <= 11, lambda x, y: 'V' if (x + y) % 6 == 0 and 5 < y < 10 else 'w' if (x + y) % 2 else '*')


def make(general):
    del general
    r = i.Rooms('gTileset_AlolaDimensionLab', {**LAB, **BANKS, 'fit': i.WOOD['fit'], 'sea': i.WOOD['sea']})
    a = ['lab']
    r.look('lab', 'lab', 'W', '.', top, low, floor, names=('panels of white steel', 'white slabs'))
    r.partition('I', 'lab'), r.drawn('mat', doormat(), 'sky', ('open',), a, solid=[[0, 0]], doors=[(0, 0), (1, 0)], behaviour={(0, 0): t.OUT, (1, 0): t.OUT}, elevation=0, shade=False), r.stairs('fit', a)
    r.drawn('screens with the hole in the sky', screens(), 'sky', AGAINST, a)
    r.drawn('white desk', white_desk(), 'sky', FREE, a, over=(0,), solid=[[0] * 5, [1] * 5], behaviour={(x, 1): COUNTER for x in range(5)})
    r.drawn('lift with no buttons', lift(), 'sky', WALL, a, solid=[[1, 1], [0, 0]], doors=[(0, 1), (1, 1)], behaviour={(0, 1): t.WAY, (1, 1): t.WAY})
    r.drawn('dish that listens', dish(), 'sky', FREE3, a, solid=[[0] * 3, [1] * 3, [1] * 3], over=(0,))
    r.drawn('ring in the floor', ring(), 'sky', ('open',) * 4, a, solid=[[0] * 6] * 4, shade=False)
    r.drawn('cable in the floor', cable(1), 'sky', ('open',), a, solid=[[0]], shade=False)
    r.drawn('coil that holds a hole', coil(), 'sky', ('open',) * 4, a, solid=[[0] * 3, [1] * 3, [1] * 3, [1] * 3], over=(0,))
    r.drawn('sofa', t.sofa(3), 'fit', FREE, a), r.drawn('shelf', i.shelf(i.household), 'fit', AGAINST, a)
    r.drawn('window', i.window(), 'sea', WALL, a), r.drawn('stool', t.stool(), 'fit', ('open',), a, solid=[[0]])
    r.plants(a)
    return r.s, ('The laboratory for other skies (Heahea). "screens with the hole in the sky" 9x3 against the back wall (y 0) is the picture of the upper floor, "white desk" 5x2 (talked across, 0x80) and '
                 '"lift with no buttons" 2x2 in the wall (a way in its lower row, give it a name) those of the lower one. "dish that listens" 3x3 stands free, its top is over the player. "shelf" 2x3 against the wall, sofa 3x2, '
                 'stool, window. "ring in the floor" 6x4 and "cable in the floor" 1x1 (side by side, from a machine to the ring) are walked on, "coil that holds a hole" 3x4 stands free. W . the room, I partition.')
