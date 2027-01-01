"""What is left of the old town on the mountain: the legs of a statue, two stone beasts that look at each other."""
import math

from canvas import Canvas
from hisui import LEAF, ROCK
from hisui_high import plinth
from hisui_mass import Egg, grain, mass, moss

BREAK = (0, 2, 5, 3, 1, 4, 7, 9, 6, 3, 2, 5, 8, 4, 2, 0, 3, 1, 4, 6, 10, 8, 5, 3)


def legs(w=6, h=6):
    """The legs of a statue whose body nobody has found, w x h: two feet as long as a man, the shins above them with the folds of a hem, broken off below
    the knee, on a block of two steps"""
    W, H = w * 16, h * 16
    c = Canvas(W, H, ROCK)
    plinth(c, 4, W - 5, H - 17, H - 3)
    for y0, x0 in ((H - 27, 10),):
        c.rect(x0, y0, W - 1 - x0, H - 17, 'K').rect(x0 + 1, y0 + 1, W - 2 - x0, H - 18, 's').h_line(x0 + 1, W - 2 - x0, y0 + 1, '*').rect(x0 + 1, H - 21, W - 2 - x0, H - 18, 't').h_line(x0 + 1, W - 2 - x0, H - 18, 'v')
        c.v_line(W - 2 - x0, y0 + 2, H - 18, 'u')
    for n, mid in enumerate((30, 66)):                                  # the shins
        top = (14, 4)[n]
        for y in range(top, 58):
            t = (y - top) / (58 - top)
            hw = 13.5 - 3.4 * math.sin(min(1, t * 1.15) * math.pi * .8) + (2 if y > 51 else 0)
            for x in range(round(mid - hw), round(mid + hw) + 1):
                if y < top + BREAK[(x + n * 9) % len(BREAK)] * .8:
                    continue
                u = (x - mid) / hw
                fold = math.sin(u * 7 + 1.2)
                k = 'K' if abs(u) > .95 or y <= top + BREAK[(x + n * 9) % len(BREAK)] * .8 + 1 else '*' if u < -.62 else 's' if u < -.1 else 't' if u < .4 else 'u' if u < .75 else 'v'
                if k != 'K' and y < top + BREAK[(x + n * 9) % len(BREAK)] * .8 + 6:
                    k = 'u' if (x + y) % 3 else 'v'                     # the rough stone where it broke
                elif k != 'K' and 24 + n * 0 < y < 46 and fold > .93:
                    k = 'v' if u > 0 else 'u'
                elif k != 'K' and y in (47, 51):
                    k = 'v'
                elif k != 'K' and y in (48, 49, 50):
                    k = '*' if (x - mid) % 6 < 2 else 's' if u < .4 else 't'
                c.dot(x, y, k)
        side = -1 if n == 0 else 1
        foot = mass(W, H, [Egg(mid + side * 2, 60, 15, 10, 0, 0, 2.4)] + [Egg(mid + side * 2 - 12 + 6 * q + (0 if side < 0 else 0), 67 - (q in (0, 4)) * 1.5, 3.7 + (q == (4 if side < 0 else 0)) * .9, 5, 10, 0, 2.4) for q in range(5)], 'stuuv', seam='v')
        for y in range(48, H - 24):
            for x in range(W):
                if foot.px[y, x] and not (y < 55 and c.px[y, x]):
                    c.px[y, x] = foot.px[y, x]
    grain(c, [(22, 36, 6, 1), (35, 28, 5, 2), (72, 22, 7, 1), (60, 41, 5, 2), (20, H - 23, 7, 0), (54, H - 22, 9, 0), (30, H - 10, 8, 0), (70, H - 9, 6, 0)], 'v', 'stu')
    return moss(c, [(20, 56, 5), (76, 58, 6), (60, 10, 5), (12, H - 14, 5), (47, H - 25, 6), (84, H - 6, 4)], 'stuv*')


def beast():
    """a guardian of stone on its block, 3 x 4, sitting, a mane in curls and a stump of a tail; it looks to the right (mirrored: to the left)"""
    c = Canvas(48, 64, ROCK)
    plinth(c, 3, 44, 50, 61)
    mass(48, 64, [Egg(15, 41, 10, 9.5, 0, 0, 2.2), Egg(21, 32, 10.5, 14, 2, 18, 2.3), Egg(31.5, 40, 4.4, 11, 8, -4, 3.), Egg(34.5, 48, 5, 3, 9), Egg(19, 48, 7.5, 3.6, 8),
                  Egg(29, 15, 11, 10, 14, 0, 2.3), Egg(38, 19, 6.5, 5, 18, 8, 2.8), Egg(24, 5.5, 3.2, 5, 20, -18), Egg(4.6, 32, 3.4, 6, 4, -24),
                  Egg(20, 13, 5, 5, 20), Egg(18, 21, 5, 5, 20), Egg(23, 28, 5, 5, 18)], c=c, seam='v')
    c.h_line(33, 36, 13, 'K').h_line(34, 36, 14, 'x').dot(33, 14, '*').h_line(37, 43, 21, 'K').dot(43, 17, 'K').dot(42, 16, 'K')
    for x, y in ((20, 13), (18, 21), (23, 28)):
        c.art(x - 2, y - 2, [' vv ', 'v  v', ' v v', '  v '])
    grain(c, [(12, 40, 5, 2), (24, 38, 5, 1), (10, 56, 7, 0), (28, 57, 6, 0)], 'v', 'stu')
    return moss(c, [(12, 34, 4), (33, 7, 4), (38, 53, 4)], 'stuv*')


def white_stairs(s, c='W', name='broad stairs of white stone'):
    """the stairs `S` once more, cut from the pale stone; the grounds that join `S` join them too"""
    from build import Layer
    from hisui import around, tile, tread
    pale = dict(zip('abcdef', '*stuvx'))
    ink = lambda x, y, near: (lambda k: pale.get(k, k))(tread(x, y, near))
    s.letters[c] = {'name': name, 'level': 0, **around(lambda near: s.cell([Layer(tile(near, ink, ROCK), 'rock')], 0, 0, None, False, 0))}
    del s.letters[c]['inner']
    for q in s.letters.values():
        if 'S' in q.get('joins', ''):
            q['joins'] += c
    return s


GAPS = (                                                                 # rows of slabs four high: where in each the turf shows, (from, to)
    ((14, 25), (6, 37), (3, 30), (9, 43), (12, 39), (22, 33)),
    ((5, 15), (2, 22), (8, 28), (11, 18)),
)


def lost_slabs(kind=0):
    """slabs that are gone, turf in their place, tufts in the joints round it: 0 3 x 2, 1 2 x 1. In the bank `leaf`, on the slabs"""
    rows = GAPS[kind]
    c = Canvas(48, 32, LEAF) if not kind else Canvas(32, 16, LEAF)
    top = 4 if not kind else 0
    inside = lambda x, y: 0 <= y - top < 4 * len(rows) and rows[(y - top) // 4][0] <= x < rows[(y - top) // 4][1]
    for y in range(c.h):
        for x in range(c.w):
            if inside(x, y):
                up, left = not inside(x, y - 1), not inside(x - 1, y)
                c.dot(x, y, 'E' if up or left else 'G' if not inside(x, y - 2) or not inside(x - 2, y) or not inside(x, y + 1) else 'g')
    for i, (y0, (a, b)) in enumerate(zip(range(top, 99, 4), rows)):       # blades, and moss along the joints beside the gap
        for x in range(a + 4, b - 3, 7):
            if inside(x + 2, y0 + 1):
                c.art(x + i % 3, y0 + 1, [' a G', 'aG a'] if (x + i) % 2 else ['a G ', 'Ga  '])
        for x in (a - 3, a - 2, b, b + 1, b + 2 + i % 2):
            if 0 <= x < c.w and not inside(x, y0) and (x + i) % 4:
                c.dot(x, y0, 'G' if x % 2 else 'g')
    return c
