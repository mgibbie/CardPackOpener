"""AlolaUltraCrater: the world of towers like bamboo on grey-green ground without air, full of craters, under a sky of stars; also the high shelf of the Cliff Wilds."""
import math

from build import Layer
from canvas import Canvas
from grounds import cut_corner, depth, letter
from gymkit import ellipse, line, polygon
from worlds import earth, holes, lay_sky, leaves, RIFT, sky, stone, water, world

GROUND = 'c0ccb8 a4b4a0 7c9080'
SKY = '10142c 1c2444 2c3460 404c80 6070a8 98a8d8 fcfcff ffe8a8 a8e0fc e8ecdc b8c4b4 849488 566860 384844 a4b4a0'.split()
S = {' ': 0, 'k': 1, 'n': 2, 'N': 3, 'v': 4, 'V': 5, 'l': 6, '*': 7, 'y': 8, 'c': 9, '1': 10, '2': 11, '3': 12, '4': 13, '5': 14, 'g': 15}
REED = '1c2c30 f4fce0 ccecac 9ccc88 68a070 447860 2c5048 ffec88 f0b04c a8f4e8 58b8b8 c0ccb8 a4b4a0 7c9080 5c7068'.split()
B = {' ': 0, 'K': 1, '1': 2, '2': 3, '3': 4, '4': 5, '5': 6, '6': 7, 'y': 8, 'o': 9, 'c': 10, 'C': 11, 'h': 12, 'g': 13, 'd': 14, 'D': 15}


def cane(c, cx, top, foot, r, slant=1, joint=22, lit=0):
    """one hollow cane: knots, windows between them, cut aslant at its top"""
    cap = r * .9
    for y in range(int(top - cap), foot):
        k = (y - top) % joint
        half = r + (1.2 if y > top and (k < 3 or k > joint - 2) else 0)
        for x in range(int(cx - half - 1), int(cx + half + 2)):
            u = (x - cx) / half
            if abs(u) > 1 or y < top + slant * u * cap:
                continue
            v = '1' if u < -.72 else '2' if u < -.4 else '3' if u < .12 else '4' if u < .55 else '5' if u < .85 else '6'
            if y > top and k == 0:
                v = '1' if u < 0 else '2' if u < .5 else '4'
            elif y > top and k == 1:
                v = '6' if u > -.7 else '5'
            c.dot(x, y, v)
    for y in range(int(top - cap) - 1, int(top + cap) + 2):   # the mouth of the cane
        for x in range(int(cx - r), int(cx + r + 1)):
            u = (x - cx) / r
            v = (y - top - slant * u * cap) / (r * .34)
            d = math.hypot(u, v)
            if d <= 1:
                c.dot(x, y, '1' if d > .74 else '6' if v < .1 else '5')
    n = lit
    for y in range(int(top + joint), foot - 20, joint):
        n += 1
        if r >= 7:
            for dx in ((-r * .42, r * .36) if r >= 11 else (-1,)):
                x = int(cx + dx)
                c.rect(x - 1, y + 7, x + 2, y + 15, '6').rect(x, y + 7, x + 2, y + 14, 'y' if n % 3 else 'K').v_line(x + 2, y + 7, y + 14, 'o' if n % 3 else 'K')


def leaf(c, x, y, length, side, tones='345'):
    line(c, x - side * 3, y + 3, x + side * 2, y - 1, 1, tones[1])
    polygon(c, [(x, y), (x + side * length * .55, y - length * .42), (x + side * length, y - length * .1)], tones[0])
    polygon(c, [(x, y), (x + side * length * .5, y - length * .02), (x + side * length, y - length * .1)], tones[2])


def towers():
    """the picture of this world: a clump of towers, six wide and twelve high"""
    c = Canvas(96, 192, B)
    cane(c, 70, 40, 180, 9, -1, 20, 1)
    cane(c, 22, 66, 182, 8, 1, 20, 2)
    cane(c, 47, 16, 189, 14, 1, 26)
    cane(c, 80, 104, 187, 8, 1, 18, 1)
    cane(c, 12, 122, 187, 6, -1, 16)
    for x, y, n, side in ((60, 74, 20, 1), (34, 100, 18, -1), (79, 66, 14, 1), (14, 92, 13, -1), (60, 126, 16, 1), (33, 46, 15, -1)):
        leaf(c, x, y, n, side)
    c.outline('K')
    for x in range(96):                          # sunk in the dust
        top = 186 + round(2.2 * math.sin(x * .35))
        for y in range(top, 192):
            if c.get(x, y):
                c.dot(x, y, 'g' if y < 189 else 'd')
    return c


def single(high):
    c = Canvas(48, high * 16, B)
    cane(c, 23, 16, high * 16 - 4, 10, 1, 22, high)
    leaf(c, 33, 50, 13, 1)
    leaf(c, 13, 66, 12, -1)
    return c.outline('K')


def crater(w, h, deep):
    """a hole a falling stone has left: the rim lit from the upper left, its far wall in the light"""
    c = Canvas(w * 16, h * 16, B)
    cx, cy = w * 8 - .5, h * 8 - .5
    for y in range(h * 16):
        for x in range(w * 16):
            u, v = (x - cx) / (w * 8 - .5), (y - cy) / (h * 8 - .5)
            a = math.atan2(v, u)
            d = math.hypot(u, v) + .025 * math.sin(a * 5) + .02 * math.sin(a * 9 + 1)
            lit = -(u * .6 + v * .8)
            if d > 1:
                continue
            if d > .8:
                t = 'h' if lit > .1 else 'd' if lit < -.45 else 'g'
                t = '1' if .84 < d < .92 and lit > .5 else t
            elif d > .74:
                t = 'D' if lit > -.2 else 'h'
            elif d > .5:
                t = ('6' if deep else 'D') if lit > .25 else 'D' if lit > -.25 else 'd' if lit > -.5 else 'g'
            else:
                t = 'D' if deep else 'd'
            c.dot(x, y, t)
    if deep:
        for x, y, r in ((cx - w * 2, cy + 3, 3), (cx + w * 2.4, cy - 1, 2), (cx + 3, cy + h * 2, 2)):
            ellipse(c, x, y, r, r * .8, lambda dx, dy, d: 'h' if dx + dy < 0 else '6')
    return c


def dust(x, y, near):
    """fine dust with small pits; walked on"""
    if cut_corner(x, y, near, 7):
        return None
    d, _ = depth(x, y, near)
    if d < (2, 3, 2, 1, 1, 2, 3, 3)[(x + y) % 8]:
        return None
    x, y = x % 16, y % 16
    for cx, cy, r in ((4, 5, 2.4), (12, 11, 1.8), (11, 2, 1)):
        q = math.hypot(x - cx, y - cy)
        if q <= r:
            return 'D' if q < r - 1 or x + y < cx + cy else 'h'
    return 'h' if (x * 5 + y * 3) % 23 == 0 else 'd'


STARS = {(3, 4): '*', (12, 9): 'V', (8, 14): 'l'}


def night(x, y):
    return STARS.get((x % 16, y % 16), 'k')


def rim(x, y):
    """the edge of this small world against the stars"""
    x %= 16
    top = 8 + (0, 0, 1, 1, 2, 2, 2, 1, 1, 0, 0, 0, 1, 1, 1, 0)[x]
    return night(x, y) if y < top - 5 else 'n' if y < top - 2 else 'N' if y < top else '1' if y == top else '2' if y < top + 3 else 'g'


def planet():
    """a pale planet with its ring, six wide and four high; laid over the stars"""
    c = Canvas(96, 64, S)
    for y in range(64):
        for x in range(96):
            u, v = x - 47.5, y - 31.5
            r = math.hypot(u, v)
            a, b = (u * .97 + v * .26) / 44, (v * .97 - u * .26) / 9
            q = math.hypot(a, b)
            on = .72 < q <= 1
            if r <= 21 and not (on and b > 0):
                t = u * .7 + v * .7 + 3 * math.sin((v - u * .27) * .45)
                c.dot(x, y, 'l' if t < -9 else 'V' if t < 1 else 'v' if t < 10 else 'N' if r < 20 else 'n')
            elif on:
                c.dot(x, y, 'y' if .78 < q < .9 else 'V')
    return c


def bent():
    """a bare tree the wind has bent over, five wide and four high"""
    c = Canvas(80, 64, B)
    pts = [(10, 62), (13, 50), (19, 39), (29, 30), (43, 24), (58, 22)]
    for (a, b), (d, e), r in zip(pts, pts[1:], (5.4, 4.6, 3.8, 3, 2)):
        line(c, a, b, d, e, r, 'K')
    for (a, b), (d, e), r in zip(pts, pts[1:], (4.2, 3.4, 2.6, 1.8, 1)):
        line(c, a, b, d, e, r, '4')
        line(c, a - 1.2, b - 1.2, d - 1.2, e - 1.2, r * .4, '2')
    for (a, b, d, e) in ((29, 30, 44, 12), (43, 24, 62, 8), (43, 24, 60, 34), (58, 22, 74, 16), (58, 22, 75, 27), (36, 20, 50, 20)):
        line(c, a, b, d, e, 1.5, 'K')
        line(c, a, b, d, e, .6, '3')
    for x, y, n in ((44, 12, 16), (62, 8, 14), (60, 34, 16), (72, 16, 8), (73, 27, 7), (52, 14, 12), (66, 21, 12), (50, 30, 12)):
        polygon(c, [(x - 2, y), (x + n * .5, y - 5), (x + n, y + 1)], '3')
        polygon(c, [(x - 2, y), (x + n * .5, y + 3), (x + n, y + 1)], '5')
    line(c, 5, 62, 11, 55, 1.6, '4')
    line(c, 20, 62, 13, 55, 1.6, '5')
    return c.outline('K')


def gust():
    """the wind made seen: long pale curls, six wide and two high, over the player"""
    c = Canvas(96, 32, B)
    for x0, y0, n, r in ((2, 8, 58, 5), (24, 18, 60, 6), (6, 27, 40, 0)):
        for k in range(n):
            y = y0 + round(1.6 * math.sin(k * .12))
            c.dot(x0 + k, y, '1' if 6 < k else 'h')
            if n * .3 < k < n * .9:
                c.dot(x0 + k, y + 1, 'h')
        if r:
            for k in range(26):
                a = math.pi / 2 - k * .22
                c.dot(round(x0 + n + math.cos(a) * r * (1 - k / 40)), round(y0 + 1.6 * math.sin(n * .12) - r + math.sin(a) * r * (1 - k / 40)), '1')
    return c


def make(general):
    s = world('UltraCrater', general, leaves('d4f0b0 9ccc88 68a070 2c5048', GROUND, '5c7868'), stone('f0f4e4 ccd4c8 94a094 667870 465854 304040 1c2830', GROUND),
              water('f4fce0 c8f0d8 88ccb8 509c94 30686c', GROUND), earth('dce0c8 bcc4ac 94a08c 647468', GROUND), {'sky': SKY, 'reed': REED, 'rift': RIFT},
              letters=('.', ',', 's', 'C', 'm', 'S', 'v', '<', '>'))
    sky(s, 'sky', S, rim, night)
    lay_sky(s, 'pale planet', planet(), 'sky', hangs=True)
    s.letters['b'] = letter(s, 'dust with small pits, walked on', 'reed', B, dust)
    s.thing('clump of towers', [Layer(towers(), 'reed')], 2, on=True, note='solid but for its two upper rows')
    s.thing('tower', [Layer(single(8), 'reed')], 2, on=True)
    s.thing('low tower', [Layer(single(5), 'reed')], 2, on=True)
    s.thing('great crater', [Layer(crater(5, 4, True), 'reed')], 0, on=True, note='solid: one goes round it')
    s.thing('crater', [Layer(crater(3, 2, False), 'reed')], 0, open_=[(x, y) for x in range(3) for y in range(2)], on=True, note='flat, walked over')
    s.thing('small crater', [Layer(crater(1, 1, False), 'reed')], 0, open_=((0, 0),), on=True)
    s.thing('tree bent by the wind', [Layer(bent(), 'reed')], 2, grounds=('lawn', 'rock'), on=True)
    s.thing('gust of wind', [Layer(gust(), 'reed')], 2, grounds=('rock', 'sky'), on=True, open_=[(x, y) for x in range(6) for y in range(2)])
    holes(s, ('lawn', 'road', 'rock'))
    return s, NOTE


NOTE = 'Grey dust under stars. k is the sky, "pale planet" 6x4 hangs in it. "great crater" 5x4 is solid, the two smaller ones are walked over. b is dust with small pits, only walked on; , is the grass with encounters. "gust of wind" 6x2 lies over rock or sky, never over the lawn. The tree is bent to the east: its trunk stands in the two left cells.'
