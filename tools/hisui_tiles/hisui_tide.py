"""The caves of the sea: wet sand, ribs of rock across a tunnel, a hole in the wall with the sea behind it, a light under still water"""
import math

from build import Layer
from canvas import Canvas
from gymkit import ellipse, line, polygon
from hisui import LETTERS, ROCK, rim
import hisui_under as under

SAND = {
    'plain': ((1, 3, ['ttt   ', '   tt ']), (9, 5, ['  ttt', 'tt   ']), (4, 11, ['tttt  ', '    tt']), (12, 13, ['tt'])),
    'pebbles': ((1, 3, ['ttt   ', '   tt ']), (9, 6, [' uu ', 'u**u', ' vv ']), (3, 11, ['*u', 'uv']), (12, 13, ['tt'])),
    'crack': ((2, 4, [' *** ', '*   *', ' ttt ']), (9, 9, ['tttt  ', '    tt']), (4, 13, ['ttt'])),
    'chips': ((3, 3, ['*  *', ' ** ', ' uu ']), (11, 7, ['tt', '  t']), (2, 12, ['tttt']), (11, 12, ['*', 'u'])),
}
# 1 outline; 2-5 the stone; 6 7 sky; 8-10 the sea; 11 foam; 12 13 weed; 14 15 shell
TIDE = {' ': 0, 'K': 1, 'a': 2, 'b': 3, 'c': 4, 'e': 5, 's': 6, 'S': 7, 'B': 8, 'D': 9, 'N': 10, 'w': 11, 'g': 12, 'G': 13, 'r': 14, 'R': 15}
LETTERS['tide'] = TIDE
# the sea's own bank for what shines out of it: 1-5 light to deep
GLOW = {' ': 0, 'w': 1, 'a': 2, 'b': 3, 'c': 4, 'd': 5}
LETTERS['glow'] = GLOW


def tide_colours(rock):
    return [rock[7], rock[8], rock[9], rock[10], rock[12]] + 'ecfcfc b0e0f0 58a8d0 3c84b8 2c6498 ffffff 7cb070 3c7858 f8c8b8 d07c78'.split()


def lap(x, y, near):
    """wet sand, a thin line of foam, the water"""
    d, at = rim(x, y, near, 8)
    if not at:
        return None
    if d < 0:
        return 's'
    inks = {'n': 'tuva', 'nw': 'tuva', 'in': 'tva', 's': 'tua', 'sw': 'tua', 'is': 'ta', 'w': 'tuva'}[at]
    return inks[d] if d < len(inks) else None


def rib(rows):
    """A rib of rock from wall to wall over the way, 2 wide and its shade beside it: its foot stands on the wall `W`, the arch runs south over
    `rows` rows of floor and goes into the rock. One walks under it"""
    c = Canvas(48, (rows + 3) * 16, ROCK)
    end, two = c.h - 1, 2 * math.pi / 16
    for y in range(9, end + 1):
        t = min(1, max(0, (y - 24) / (end - 34)))
        high = math.sin(math.pi * t)                                              # 1 where the arch is highest over the floor
        n = round(1.1 * math.sin(y * two) + .7 * math.sin(y * two * 3 + 1))
        flare = round(6 * (1 - high) ** 3)
        x0, x1 = max(0, 6 + n - flare), min(31, 24 + n + flare)
        for x in range(x0, x1 + 1):
            f = (x - x0) / (x1 - x0)
            c.dot(x, y, 'K' if x in (x0, x1) else 'a' if f < .14 + .16 * high else 'b' if f < .4 + .14 * high else 'c' if f < .72 else 'd' if f < .9 else 'e')
        if 32 <= y < end - 15:                                                    # its shade on the floor: the higher the arch, the farther from it
            for x in range(x1 + 1 + round(7 * high), min(48, x1 + 12 + round(7 * high))):
                if x < x1 + 10 + round(7 * high) or (x + y) % 2:
                    c.dot(x, y, 't')
    for y in range(9, end - 2):                                                   # the stone lies in layers
        if y % 16 in (4, 11):
            for x in range(8, 25):
                v = y + (x - 8) // 6
                c.dot(x, v, 'e' if x > 17 else 'd').dot(x, v + 1, 'b' if x > 15 else 'a')
    for x in range(32):
        if c.get(x, 9):
            c.dot(x, 8, 'K')
    return c


def ribs(s, rows=(3, 4)):
    for n in rows:
        c, name = rib(n), 'rib of rock over a way of %d' % n
        top, rest = Canvas(48, 32, ROCK), Canvas(48, (n + 1) * 16, ROCK)
        top.px[:], rest.px[:] = c.px[:32], c.px[32:]
        under.on_wall(s, name, top, 'rock')
        head = s.things[name]
        under_it = {(x, y) for x in (0, 1) for y in range(n)}
        s.fitted(name, [Layer(rest, 'rock')], lambda x, y: 'roof' if y == n else 'floor', walk=under_it | {(2, y) for y in range(n)}, over=under_it, on=1,
                 note='two rows on the wall `W`, %d rows over the floor (one walks under it), one row on the rock `C`; the third column is its shade' % n)
        for k in ('ids', 'solid', 'over'):
            s.things[name][k] = head[k] + s.things[name][k]


def gap():
    """a hole in the wall, 5 x 2, and behind it the open sea: sky, a line of sky and water, two rollers. Its first half row is the wall's own"""
    c = Canvas(80, 32, TIDE)
    top = (18, 13, 11, 12, 10, 9, 9, 11, 12, 10, 9, 9, 10, 13, 13, 18)
    for x in range(6, 74):
        i = (x - 6) * 15 / 67
        t = top[int(i)] + (top[min(15, int(i) + 1)] - top[int(i)]) * (i % 1)
        t, b = max(9, round(t - .5)), 25 + (0, 1, 1, 0, -1, 0, 1, 2, 1, 0, 0, -1)[(x // 5) % 12]
        for y in range(max(8, t - 1), b + 2):
            if y < t or y > b or x in (6, 73):
                c.dot(x, y, 'K' if y < b + 2 else 'a')
            else:
                c.dot(x, y, 's' if y < 14 else 'S' if y < 17 else 'N' if y == 17 else 'D' if y < 20 else 'B')
        c.dot(x, b + 2, 'a').dot(x, b + 3, 'b').dot(x, b + 4, 'c')
    for x0, x1, y in ((14, 24, 20), (34, 50, 21), (58, 67, 20), (20, 36, 23), (46, 62, 24)):
        c.h_line(x0, x1, y, 'w').h_line(x0 + 2, x1 - 2, y + 1, 'S')
    polygon(c, [(52, 17), (55, 13), (58, 12), (62, 17)], 'D'), c.dot(55, 14, 'S').dot(56, 14, 'S')         # an isle far out
    for x in range(26, 34):
        c.dot(x, 12 + (x % 5 == 0), 'w')
    return c


def glow(w=6, h=5):
    """a light deep under the water: three rounds, each brighter, broken by slow waves"""
    c = Canvas(w * 16, h * 16, GLOW)
    for y in range(c.h):
        for x in range(c.w):
            d = math.hypot((x - c.w / 2 + .5) / (c.w / 2 - 2), (y - c.h / 2 + .5) / (c.h / 2 - 2))
            d += .05 * math.sin(x * .22 + y * .5) + .03 * math.sin(y * .8 - x * .1)
            k = 'w' if d < .16 else 'a' if d < .38 else 'b' if d < .64 else 'c' if d < .95 else None
            if k:
                c.dot(x, y, k)
    for y, x0, x1, k in ((18, 34, 44, 'a'), (25, 58, 72, 'a'), (33, 26, 40, 'w'), (40, 52, 64, 'w'), (48, 30, 46, 'a'), (56, 54, 66, 'a'), (63, 40, 50, 'b'), (12, 46, 58, 'b')):
        c.h_line(x0, x1, y, k).h_line(x0 + 4, x1 + 4, y + 1, k)
    return c


def glimmer():
    c = Canvas(32, 16, GLOW)
    for x0, x1, y, k in ((4, 14, 4, 'a'), (9, 22, 7, 'w'), (17, 27, 10, 'a'), (6, 11, 11, 'a')):
        c.h_line(x0, x1, y, k)
    return c


def tide_pool():
    """a hollow the sea left full, 3 x 2: a rim of stone, clear water, weed and a star that lives in it"""
    c = Canvas(48, 32, TIDE)
    ellipse(c, 23.5, 17, 22.6, 13.6, 'K'), ellipse(c, 23.5, 16.6, 21.6, 12.6, 'b'), ellipse(c, 23, 16, 20.6, 11.6, lambda dx, dy, d: 'a' if dx + dy * 1.4 < -6 else 'c')
    ellipse(c, 23.5, 17.4, 17.6, 9, 'K'), ellipse(c, 23.5, 18, 16.6, 8, 'D'), ellipse(c, 24, 19.4, 13, 5.4, 'B')
    for x in (12, 15, 34):
        line(c, x, 22, x - 1, 16, 0, 'G'), line(c, x + 1, 22, x + 2, 15, 0, 'g')
    for a in range(5):
        line(c, 25, 19, 25 + 4 * math.cos(a * 1.2566 - 1.57), 19 + 3.4 * math.sin(a * 1.2566 - 1.57), 0, 'r')
    c.dot(25, 19, 'R').h_line(15, 21, 14, 'S').h_line(28, 33, 23, 'S').h_line(29, 31, 14, 'w')
    for x, y in ((6, 14), (12, 7), (33, 6), (40, 18), (30, 28), (14, 27)):
        c.dot(x, y, 'e').dot(x + 1, y, 'e')
    return c


def cast(s):
    """what the tide left lying: weed, shells, a beam of a boat"""
    c = Canvas(32, 16, TIDE)
    for x0, y0, bend in ((3, 11, 1), (6, 6, -1), (14, 12, -1)):
        for i in range(15):
            y = y0 + bend * 2 * math.sin(i * .6)
            c.dot(x0 + i, round(y), 'G').dot(x0 + i, round(y) + 1, 'g' if i % 4 else 'G')
            if i % 5 == 2:
                c.dot(x0 + i, round(y) - 1, 'g').dot(x0 + i + 1, round(y) - 2, 'g')
    s.thing('weed on the sand', [Layer(c, 'tide')], 0, [(0, 0), (1, 0)], on=True)
    c = Canvas(16, 16, TIDE)
    ellipse(c, 5, 6, 4, 3.6, 'K'), ellipse(c, 5, 6, 3, 2.6, 'r'), c.v_line(5, 4, 8, 'R').v_line(3, 5, 7, 'R').v_line(7, 5, 7, 'R')
    ellipse(c, 11, 11.4, 3.4, 2.8, 'K'), ellipse(c, 11, 11.4, 2.4, 1.8, 'a'), c.dot(11, 12, 'c').dot(12, 11, 'c')
    s.thing('shells', [Layer(c, 'tide')], 0, [(0, 0)], on=True)


def before_mouth(s, wide=3, name='daylight from the north'):
    """the light a mouth in the north wall throws on the floor, 5 x 2; it starts right under the mouth"""
    w = (wide + 2) * 16
    c, at = Canvas(w, 32, under.LIT), under.dots('s', s.marks['plain'])
    for y in range(32):
        for x in range(w):
            d = math.hypot((x - w / 2 + .5) / (w / 2 - 1), (y + 1) / 31)
            k = at(x % 16, y % 16)
            if d < .56 or d < .6 and (x + y) % 2:
                c.dot(x, y, k)
            elif d < .94 or d < 1 and (x + y) % 2:
                c.dot(x, y, 'A' if k == '*' else k.upper())
    s.fitted(name, [Layer(c, 'lit')], lambda x, y: 'floor', walk={(x, y) for x in range(wide + 2) for y in (0, 1)}, on=0, note='right under a mouth in the wall, one tile broader on both sides')
