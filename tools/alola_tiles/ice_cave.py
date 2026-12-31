"""AlolaIceCave: the blue ice inside Mount Lanakila."""
import math

from build import Layer
from canvas import Canvas
from caves import beam, cave, lay, light, lit, RAMP as R, rocks, trial
from grounds import letter
from joins import far, RIM
from gymkit import ellipse
from snow import I, ICE, ice_block, ice_pillar
from temples import TAPU
import cave_things as t

GLOW = [{'942c40': 'c8f0c8', 'f08030': 'fff4b0'}.get(c, c) for c in ICE]
RAMP = 'ffffff d8f0fc a8d8f4 78b4e4 5488c8 3c60a4 283c78'


def ice(x, y, near):
    """smooth ice: bright, with long lights that lie slantwise"""
    d, side = far(x, y, near, 10)
    w = RIM[(x if side in ('n', 's') else y if side in ('w', 'e') else x + y) % 16] * .6
    if d < w:
        return None
    if d < w + 1:
        return 'd'
    if d < w + 3:                                               # hoar frost thrown up along the edge
        return '*'
    if d < w + 4 or d < w + 5 and side[:1] == 'n':
        return 'b'
    k = (x + y) % 16
    return '*' if k in (3, 4) and 2 < y < 12 else '*' if k == 7 and 5 < y < 11 else 'b' if k in (12, 13) and y > 7 else 'a'


def frozen_fall():
    """a waterfall that stopped: hanging columns of ice, lights deep inside; five wide and five high, over the wall"""
    c = Canvas(80, 80, I)
    long = (52, 66, 74, 62, 77, 78, 70, 78, 66, 73, 58)
    for n, end in enumerate(long):
        x0 = 2 + n * 7
        for y in range(3 + abs(n - 5) // 2, end):
            thin = max(0, (y - end + 16) / 16)
            half = 4.4 * (1 - thin * .8)
            for x in range(x0 - 1, x0 + 9):
                u = (x - x0 - 3.5) / max(half, .6)
                if abs(u) <= 1:
                    c.dot(x, y, '*' if u < -.55 else 'a' if u < -.1 else 'b' if u < .45 else 'c')
    for x, y, r in ((22, 28, 10), (44, 40, 13), (62, 26, 9), (31, 54, 8)):              # lights behind the ice, soft at their rims
        c.fill(lambda u, v: c.get(u, v) and math.hypot(u - x, (v - y) * .8) < r, lambda u, v: '*' if math.hypot(u - x, (v - y) * .8) < r * .4 else 'o' if math.hypot(u - x, (v - y) * .8) < r * .72 else 'R')
    for n, end in enumerate(long[:-1]):                    # the seams
        for y in range(8, min(end, long[n + 1]) - 14):
            if (y + n * 5) % 19 < 13 and c.get(8 + n * 7, y):
                c.dot(8 + n * 7, y, 'd')
    ellipse(c, 39.5, 6, 38, 5.6, lambda dx, dy, d: '*' if dy < 0 else 'a' if dy < 3 else 'b')
    return c.outline('K')


def icy_rock():
    """the rock that is always frozen over: two wide and three high"""
    c = Canvas(32, 48, I)
    pts = ((16, 2), (27, 12), (30, 40), (24, 46), (6, 46), (1, 38), (4, 14))

    def inside(x, y):
        n = len(pts)
        return all((pts[(k + 1) % n][0] - pts[k][0]) * (y - pts[k][1]) - (pts[(k + 1) % n][1] - pts[k][1]) * (x - pts[k][0]) >= 0 for k in range(n))
    c.fill(inside, lambda x, y: '*' if x + y * .5 < 14 else 'a' if x < 13 - (y - 24) * .1 else 'b' if x < 21 + (y > 24) * 2 else 'c' if x + y < 62 else 'd')
    for (x0, y0), (x1, y1), v in (((16, 3), (12, 22), '*'), ((12, 22), (20, 30), 'd'), ((20, 30), (18, 45), 'd'), ((12, 22), (5, 32), 'c'), ((20, 30), (28, 22), 'a')):
        for k in range(31):
            c.dot(round(x0 + (x1 - x0) * k / 30), round(y0 + (y1 - y0) * k / 30), v)
    for x, y in ((9, 10), (23, 15), (8, 38)):
        c.art(x - 1, y - 1, [' * ', '***', ' * '])
    return c.outline('K')


def icicles():
    """ice that hangs from the top of a wall: two wide, one high"""
    c = Canvas(32, 16, I)
    for x, long, w in ((1, 9, 4), (6, 14, 5), (12, 7, 4), (17, 12, 5), (23, 15, 5), (28, 8, 4)):
        for y in range(long):
            half = w / 2 * (1 - y / long)
            for u in range(-3, 4):
                if abs(u) <= half:
                    c.dot(x + 1 + u, y, '*' if u < 0 else 'a' if u == 0 else 'b')
    return c.outline('K', inside=False)


def make(general):
    s = cave('IceCave', general, RAMP, water='deep', banks={'ice': GLOW, 'lit': lit(RAMP, 'ffffff', .55, .3), 'stone': TAPU['red']})
    s.letters['i'] = letter(s, 'smooth ice: one slides on it until something stops one', 'ice', I, ice, 0x20, 'floor')
    s.know('ice', s.letters['i']['blob'])
    light(s)
    beam(s)
    trial(s)
    lay(s, 'frozen waterfall', Layer(frozen_fall(), 'ice'), ['flat'] * 4 + ['face'], on='C', note='five high: the wall must be so deep; its last row is the foot of the wall')
    lay(s, 'icicles', Layer(icicles(), 'ice'), ['face'], on='C')
    s.grounds['shelf'] = s.meta[s.letters['C']['rock']['flat'] - 512][:4]
    on = ('floor', 'ice', 'shelf')
    s.thing('pillar of ice', [Layer(ice_pillar(), 'ice')], 1, grounds=on, on=True)
    s.thing('stump of ice', [Layer(ice_pillar(False), 'ice')], 0, grounds=on, on=True)
    s.thing('block of ice', [Layer(ice_block(), 'ice')], 0, grounds=on, on=True)
    s.thing('ICY ROCK', [Layer(icy_rock(), 'ice')], 1, grounds=on, on=True)
    s.thing('lone rock', [Layer(t.boulder(16, 16, (), False, 1), 'rock')], 0, grounds=on, on=True, note='one tile: stops a slide')
    rocks(s, 'boulder', 'rubble')
    return s, NOTE


NOTE = 'Blue ice. The kinds of the cave are the letters of the Hoenn cave (rock C with its mouths and ladders, m w q ~ s S v < > o). A wall is three rows of C or more towards the room; lay beams, holes and vines on the wall whole. Rooms may be small: leave two free tiles round what the room is about. i is ice one slides on; the plain floor is snow. "lone rock" 1x1 stops a slide: a puzzle needs one at each turn. "frozen waterfall" 5x5 and "icicles" 2x1 lie on C. The ICY ROCK 2x3 stands alone at the end of the west cave.'
