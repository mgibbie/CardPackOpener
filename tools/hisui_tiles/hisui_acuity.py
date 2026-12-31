"""The lake that is half ice, and the crag with the heart: the edge of the ice on open water, floes that broke off it, a round rock between two thin falls."""
import math

import hisui
import hisui_glacier as glacier
import hisui_kit as kit
from build import Layer
from canvas import Canvas
from hisui import ROCK, SEA, around, rim, tile
from hisui_frost import ICE


def _glint(x, y):
    q = (x + y) % 16
    return '*' if q == 9 and 3 < y < 11 else 'a' if q in (8, 9) and 3 < y < 11 or q == 1 and y > 10 else 'b'


def _edge(x, y, near):
    """the sheet ends in the water: a bright lip, its thickness under it on the near side"""
    d, at = rim(x, y, near, 8)
    if not at:
        return _glint(x, y)
    if d < 0:
        return None
    steps = {'s': 'gfdb*', 'sw': 'gfd*', 'is': 'gfd*', 'w': 'gd*', 'n': 'f*', 'nw': 'f*', 'in': 'f*'}[at]
    return steps[d] if d < len(steps) else _glint(x, y)


def ice_edge(s, c='j', ice='i', waters='pOQ'):
    """`j`: ice that ends in open water. Lay it one tile broad between the sheet `i` and the water; one slides on it too"""
    water = s.grounds['water']
    flat = s.metatile(s.meta[s.letters[ice]['blob'][4] - 512][:4], [0] * 4, 0x20)
    s.letters[c] = {'name': 'edge of the ice in the water, one slides', **around(lambda near: flat if near == 255 else s.cell([Layer(tile(near, _edge, ICE), 'ice')], 0, 0, water, False, 0x20)), 'joins': 'CKX.d' + ice}
    s.letters[ice]['joins'] = s.letters[ice].get('joins', '') + c
    for k in waters:
        if k in s.letters:
            s.letters[k]['joins'] = s.letters[k].get('joins', '') + c + ice
    return s


def floes(kind=0):
    """pieces of ice adrift, 2 x 2: flat, bright, each with its thickness on the near side"""
    c = Canvas(32, 32, ICE)
    pieces = (((9, 9, 7, 4), (23, 19, 7, 5), (7, 24, 4, 2.6)), ((21, 8, 8, 4.6), (8, 20, 6, 4), (23, 26, 4, 2.4)))[kind]
    for cx, cy, rx, ry in pieces:
        for y in range(32):
            for x in range(32):
                n = lambda yy: abs((x - cx) / rx) ** 2.6 + abs((yy - cy) / ry) ** 2.2 + .14 * math.sin(x * 1.3 + cy) * .8
                top, low = n(y), n(y - 2)
                if top <= 1:
                    c.dot(x, y, '*' if n(y - 1) > 1 else 'a' if (x - cx) / rx + (y - cy) / ry < -.1 else 'b')
                elif low <= 1:
                    c.dot(x, y, 'd' if n(y - 1) <= 1 else 'f')
    return c


def put_floes(s):
    for k, on, name in ((0, 'water', 'floes of ice'), (1, 'water', 'more floes of ice'), (0, 'deep water', 'floes of ice on the deep'), (1, 'deep water', 'more floes of ice on the deep')):
        s.fitted(name, [Layer(floes(k), 'ice')], lambda x, y: on, walk=(), on=0, note='wholly on `Q`' if 'deep' in on else 'wholly on `O` or `p`, a tile away from `Q`')
        s.things[name]['on'] = 1
    return s


def _heart(x, y, sx, sy, cy):
    """less than 0 inside the heart"""
    u, v = abs(x - 63.5) / sx, (cy - y) / sy
    return (u * u + v * v - 1) ** 3 - u * u * v ** 3


def heart():
    """(stone, water), 8 x 7: a round pale rock with a notch in its head, two thin falls that come over the lip at both sides of the notch, run round it and
    meet under its point. All of it stone or water, no ground; its last row is foam on the pool"""
    w, h = 128, 112
    stone, water = Canvas(w, h, ROCK).paste(kit.rock_face(8, 6), 0, 0), Canvas(w, h, SEA)
    for x in range(w):                                                    # snow on the wall's lip, thicker over the notch
        k = 4 + (0, 1, 1, 2, 2, 1, 1, 0)[x // 2 % 8]
        for y in range(round(k)):
            stone.dot(x, y, 'a' if y < k - 2 else 'b')
        stone.dot(x, round(k), 'd')
    size = lambda x, y, grow: _heart(x, y, 41 * grow, 31 * grow, 46 + (grow - 1) * 10)
    def half(y):
        """half the rock's breadth: the heart's, but its notch filled"""
        return max([u + .5 for u in range(64) if size(63.5 + u + .5, y, 1) < 0], default=17 if y < 14 else -1)
    half = [half(y) for y in range(h)].__getitem__
    for y in range(h):
        for x in range(w):
            u = abs(x - 63.5)
            if u <= half(y):                                              # the rock: five planes that run together at its foot, a step darker below
                m = (x - 63.5) / max(6, half(y)) + (0, .02, .04, .05, .04, .02, 0, -.02, -.03, -.03, -.02, 0)[y // 2 % 12]
                n = sum(m > q for q in (-.62, -.08, .38, .74))
                k = (1, 0, 1, 2, 3)[n] + (y > 50 + (n * 5) % 9 + x // 5 % 2) + (y > 68 + (n * 3) % 5)
                k -= y in (49 + (n * 5) % 9, 50 + (n * 5) % 9) and k > 0
                stone.dot(x, y, 'stuvf'[min(4, k)])
                snow = 21 + 3 * abs(math.sin(x * .14)) - (u / 40) ** 2 * 9
                if y < snow:
                    stone.dot(x, y, 'd' if y > snow - 1 else 'b' if y > snow - 3 or x > 90 and y > 8 else 'a')
                continue
            grow = next((g / 50 for g in range(51, 72) if size(x, y, g / 50) < 0), None)
            entry = 17 < u < 47 and y < 22
            lane = grow is not None and grow < 1.34 and (u > 19 or y > 40)
            if (entry and y < 13 + (u - 17) * .1 or lane):
                q = (grow - 1) / .34 if lane and not (y < 5) else (u - 17) / 30
                a = math.atan2(y - 44, x - 63.5) * 40 if y > 14 else y
                t = (a + int(q * 9) * 7) % 16
                k = 'g*sws*agw'[min(8, int(q * 9))]
                water.dot(x, y, 'g' if k in 's*' and t < 2 else 'w' if k == 'a' and t < 8 else k)
    old = water.px.copy()                                                 # a dark line where the stone meets the water, on the stone's side
    wet = lambda i, j: 0 <= i < w and 0 <= j < h and old[j, i]
    for y in range(96):
        for x in range(w):
            if not old[y, x] and any(wet(x + i, y + j) for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                stone.dot(x, y, 'K')
    for x in range(w):                                                    # both ends over the lip; foam where they meet
        u = abs(x - 63.5)
        if 17 < u < 47:
            water.rect(x, 0, x, 1, 'a').dot(x, 2 + x // 3 % 2, '*')
        top, end = 74 + u * .55 + 2.5 * math.sin(u * .9), 108 - (u / 9) ** 2 * .7 + 1.6 * math.sin(u * .7)
        if u < 34:
            for y in range(round(top), round(end)):
                deep = end - y
                water.dot(x, y, 's' if deep < 1.6 else 'g' if deep < 3 or 5 < deep < 7 and (u // 3) % 3 else '*' if (int(u) * 3 + y * 5) % 13 or y > 92 else 's')
    plain = kit.rock_face(8, 6)                                           # the falls are alike; the bare wall keeps its own order
    water.px[:, 64:] = water.px[:, 63::-1]
    for y in range(8, 96, 8):
        for x in range(64, 128, 8):
            if not water.px[y:y + 8, x:x + 8].any() and size(x + 4, y + 4, 1.3) > 0:
                stone.px[y:y + 8, x:x + 8] = plain.px[y:y + 8, x:x + 8]
    return stone, water


def put_heart(s):
    stone, water = heart()
    cells = {(x, y) for x in range(8) for y in range(7)}
    s.fitted('the heart: a round rock between two thin falls (~)', [Layer(stone, 'rock'), Layer(water, 'sea')], lambda x, y: 'water', walk=(), on=0,
             note='over six rows of `C` (their foot at its sixth row), its seventh row on `p`; `p` over columns 1-2 and 5-6 above, `p` eight wide below it')
    s.things['the heart: a round rock between two thin falls (~)']['on'] = 1
    return s
