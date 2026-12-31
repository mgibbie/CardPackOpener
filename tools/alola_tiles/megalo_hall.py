"""AlolaMegaloHall: inside the great tower of Ultra Megalopolis: black terraces, ramps between them, light behind the ribs of its walls, and a roof under a white sky."""
import math

from build import Layer
from grounds import depth, letter
from gymkit import ellipse, even, Hall, line, polygon
from megalo import NEON, T

DARK = ' '.join('%s %s' % (k, NEON[v - 1]) for k, v in T.items() if v)
WHITE = 'K 0c0e1c k 1a1e34 g 2a3050 h 40487a H 6874ac m 9ca8d4 * ffffff a f0f4ff b dce8fc c c0d4f4 d a0b8e8 y fff4d0 Y f4dca0 p e8d8ff v b8a0e8'


def slabs(x, y):
    """black stone so smooth that the light lies in it"""
    x, y = x % 32, y % 32
    u, v = x % 16, y % 16
    return 'K' if u == 15 or v == 15 else 'h' if (u + v) % 16 in (3, 4) and (x < 16) == (y < 16) and 1 < u < 12 else 'g' if u == 0 or v == 0 else 'k' if (u + v) % 16 < 10 else 'g'


def face(x, y, row):
    """the wall: panes of light behind black ribs, a band of metal above and a dark foot"""
    x %= 16
    if row == 0 and y < 5:
        return 'KmHhK'[y]
    if row == 2 and y > 10:
        return 'KHhgK'[y - 11]
    if x in (0, 15):
        return 'K'
    if x in (1, 14):
        return 'g' if x == 1 else 'k'
    if y == (12 if row == 1 else 99):
        return 'k'
    k = min(x - 2, 13 - x)
    return 'ecbba*'[k] if row else 'Wecbba'[k]


def ramp(x, y, near):
    """a way up between two terraces: a rail of light on both sides"""
    l, r = x if not near & 8 else 99, 15 - x if not near & 2 else 99
    d = min(l, r)
    if d < 4:
        return 'Kabe'[d]
    v, a = y % 16, abs(x % 16 - 7.5)
    if a < 5 and v == 5 + round(a * .8 - .4) or a < 5 and v == 6 + round(a * .8 - .4):
        return 'c' if v < 6 + round(a * .8 - .4) else 'e'
    return 'g' if v % 8 == 7 else 'H' if v % 8 == 0 else 'h'


def white_sky(x, y, near):
    """a white sky all round the roof; the roof's edge where floor lies north of it"""
    if not near & 1 and y < 12:
        return 'mHhhgkgggkKd'[y]
    if not near & 8 and x < 3:
        return 'hmK'[x] if x else 'h'
    if not near & 2 and x > 12:
        return 'Kmh'[x - 13]
    if not near & 4 and y > 11:
        return 'dKmh'[y - 12]
    x, y = x % 16, y % 16
    a = (y + round(1.3 * math.sin(x * math.pi / 8))) % 16
    return 'b' if a in (5, 6) and 2 < x < 14 else 'y' if a == 12 and (x < 5 or x > 12) else '*' if a in (1, 2) else 'a'


def dusk(x, y, near):
    """the white sky where it meets the black round the tower: it falls off dot by dot, white, lavender, blue, dark"""
    d = min([99] + [n for bit, n in ((1, y), (2, 15 - x), (4, 15 - y), (8, x)) if not near & bit])
    if d > 15:
        return white_sky(x, y, 255)
    k = (15 - d) / 15 * 8.6 + ((0, 8, 2, 10), (12, 4, 14, 6), (3, 11, 1, 9), (15, 7, 13, 5))[y % 4][x % 4] / 16
    return 'abpvmHhgkK'[min(9, int(k))]


def heart(x, y, near):
    """a line of white light in the floor"""
    on = [d for b, d in ((1, (0, -1)), (2, (1, 0)), (4, (0, 1)), (8, (-1, 0))) if near & b]
    u, v = x - 7.5, y - 7.5
    straight = len(on) == 2 and on[0][0] + on[1][0] == 0 == on[0][1] + on[1][1]
    d = 99 if straight else max(abs(u), abs(v)) - 1 if len(on) != 2 else max(abs(u), abs(v))
    for dx, dy in on:
        if u * dx + v * dy >= -1:
            d = min(d, abs(u * dy) + abs(v * dx))
    return '*' if d < 1 else 'b' if d < 2 else 'e' if d < 3 else None


def column(s):
    """the shaft of light that goes up through the tower; three wide and six high"""
    l = s.layer(3, 6, 'dark')
    c, cx = l.canvas, 23.5
    for y in range(6, 88):
        for x in range(6, 42):
            u = (x - cx) / 18
            a = abs(u)
            k = (y + 0) % 16
            rib = a > .94 or abs(a - .42) < .06
            c.dot(x, y, 'K' if rib or a > .9 else 'k' if k in (14, 15) else 'g' if k == 13 else '*' if a < .26 else 'a' if a < .36 else 'b' if a < .62 else 'c' if a < .78 else 'e')
    for y in (4, 88):
        for r, v in ((23, 'K'), (22, 'h'), (21, 'm')):
            ellipse(c, cx, y + (22 - r) * .4 + 1, r, 6 - (23 - r) * .7, v)
        ellipse(c, cx, y + 1.5, 17, 3, 'b' if y == 4 else 'g')
    s.put('shaft of light', Layer(even(c), 'dark'), ['floor'] * 6, over=3, shadow=[(6, 90, 47, 95)])


def claw(s):
    """one of the claws of the crown, at the roof's edge: two wide and six high; and its other half"""
    for name, turn in (('claw, left', 0), ('claw, right', 1)):
        l = s.layer(2, 6, 'white')
        c = l.canvas
        pts = [(12, 92), (7, 70), (6, 48), (11, 26), (24, 6)]
        for r, v in ((6.6, 'K'), (5.4, 'g'), (4, 'h')):
            for k, (a, b) in enumerate(zip(pts, pts[1:])):
                line(c, *a, *b, max(.6, r * (1 - k * .2)), v)
        for k, (a, b) in enumerate(zip(pts, pts[1:])):
            line(c, a[0] - 2 + k * .4, a[1], b[0] - 1.6 + k * .4, b[1], max(.4, 1.3 - k * .3), 'm')
        for x, y in ((9, 78), (6, 62), (6, 46), (10, 30)):
            c.box(x - 2, y - 3, x + 2, y + 3, 'K', 'b').rect(x - 1, y - 2, x, y, '*')
        c.rect(3, 88, 23, 95, 'K').rect(4, 89, 22, 94, 'h').h_line(4, 22, 89, 'm').h_line(4, 22, 94, 'g')
        if turn:
            c.px[:] = c.px[:, ::-1]
        s.put(name, l, ['sky'] * 4 + ['floor', 'floor'], over=0, note='its foot on two rows of floor, the rest before the sky')


def seat(s):
    """the heart of the roof: rings of light in the black stone, seven wide and six high, walked on"""
    l = s.layer(7, 6, 'white')
    c, cx, cy = l.canvas, 55.5, 47.5
    rays = 12
    for y in range(96):
        for x in range(112):
            d = math.hypot((x - cx) / 55, (y - cy) / 47)
            t = (math.atan2(y - cy, x - cx) / (2 * math.pi) * rays) % 1
            if d > 1:
                continue
            ray = abs(t - .5) < .5 - .5 * abs(d - .42) / .34 and .42 < d < .78
            v = 'K' if d > .98 else 'm' if d > .95 else 'h' if d > .9 else 'c' if d > .87 else '*' if d > .83 else 'c' if d > .8 else 'b' if ray and abs(t - .5) < .3 - .3 * (d - .42) / .34 else 'v' if ray else 'k' if d > .42 else 'c' if d > .39 else '*' if d > .35 else 'g' if d > .3 else 'k' if d > .2 else 'b' if d > .1 else '*'
            c.dot(x, y, v)
    s.put('heart of the roof', Layer(even(c), 'white'), ['floor'] * 6, 6, note='walked on: who waits on the roof stands in its middle')


def wall_door(s):
    """an arch of light in the wall, three wide and three high, over a way out"""
    l = s.layer(3, 3, 'dark')
    c = l.canvas
    c.rect(0, 0, 47, 47, 'K')
    for x in range(48):
        for y in range(5, 48):
            v = face(x, y % 16, y // 16)
            c.dot(x, y, v)
    ellipse(c, 23.5, 22, 19, 20, lambda dx, dy, d: 'K' if d > .92 else 'm' if d > .82 else 'h' if d > .74 else 'c' if d > .64 else 'b' if d > .5 else '*')
    for (a, v) in ((19, 'K'), (17, 'm'), (15, 'h'), (13, 'c'), (11, 'b'), (8, '*')):
        c.rect(24 - a, 22, 23 + a, 47, v)
    c.h_line(0, 47, 0, 'K').h_line(0, 47, 1, 'm').h_line(0, 47, 2, 'H').h_line(0, 47, 3, 'h').h_line(0, 47, 4, 'K')
    s.put('arch of light', Layer(even(c), 'dark'), ['top', 'mid', 'low'], [[1] * 3, [1] * 3, [1, 0, 1]], note='takes the place of the wall; its middle foot is walked on, for a way in or out')


def make(general):
    s = Hall('MegaloHall', {'dark': DARK, 'white': WHITE})
    s.name = 'gTileset_AlolaMegaloHall'
    s.letters['M'] = letter(s, 'the tower from above: dark wherever nobody is', 'dark', s.pal['dark'][0], lambda x, y, near: 'KmHgk'[depth(x, y, near)[0]] if depth(x, y, near)[0] < 5 else 'K', ground=None, solid=True, joins='X')
    s.wall('dark', [lambda x, y, r=r: face(x, y, r) for r in range(3)], name='the wall: light behind black ribs, 3 rows; also the front of a terrace')
    s.floor('dark', slabs, {'h': 'g', 'g': 'k', 'k': 'K'}, joins='rl', name='floor of black stone')
    s.letters['r'] = letter(s, 'a ramp, two wide or more, up through a terrace\'s front', 'dark', s.pal['dark'][0], ramp, ground=None, thin=False, joins='')
    s.letters['l'] = letter(s, 'a line of white light in the floor, one tile wide', 'dark', s.pal['dark'][0], heart, ground='floor', joins='')
    s.letters['k'] = letter(s, 'the white sky round the roof, solid', 'white', s.pal['white'][0], white_sky, ground=None, solid=True)
    s.letters['k']['against'] = {'M': letter(s, '', 'white', s.pal['white'][0], dusk, ground=None, solid=True)}
    s.know('sky', s.letters['k']['blob'])
    column(s)
    claw(s)
    seat(s)
    wall_door(s)
    return s, NOTE


NOTE = 'The top of the tower. k is the white sky, solid. W is the wall of light, three rows, or the front of a terrace; r is the ramp through it, two wide or more. The claws 2x6 stand at the two north corners of the roof, upper four rows on k. "heart of the roof" 7x6 is walked on: the fight is there. "arch of light" 3x3 lies in W, one walks on the middle of its foot.'
