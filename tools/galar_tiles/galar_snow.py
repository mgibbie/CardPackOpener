"""The one snow of GALAR's north and of the CROWN TUNDRA: trodden and deep snow, grass that turns white, firs bowed under snow, snow on roofs
and walls, ice, floes, steam. Everything goes with galar.SNOW."""
import math

import numpy as np

from build import Layer
from canvas import Canvas, HOUSE
from galar import DAISY, edge, FIR, lane, LEAF, LEAF_COLOURS, letter, shade, small_trees, trees, turf, WATER, way, WAY
from galar_caves import far
from galar_soft import grain
from grounds import cut_corner, depth, E, N, S, tile, W

# snowy firs: 1-3 snow, 4-7 green light to deep, 8-11 blue light to deep, 12 trunk, 13 shade on snow, 14 outline, 15 deep shade
SFIR_COLOURS = 'ffffff d8e6f4 a8c0dc 74a884 4c8468 346650 224a40 78aec0 4c86a0 34667e 224a60 8c6c54 c4d2e6 1e3442 98acca'.split()
SFIR = {' ': 0, '*': 1, 's': 2, 'S': 3, 't': 12, 'G': 13, 'K': 14, 'E': 15}
# the same firs where the snow ends: no load on them, the green lawn's shade under them; and in the TUNDRA, with the green of its meadow
GREEN_FIR = 'b4d88c 8cc07c 74a868 569868 468460 367254 24504a 569868 468460 367254 24504a 8c6c54 58a578 243238 58a578'.split()
DUSTED_FIR = SFIR_COLOURS[:1] + 'd8e6d4 9cc074 5c8c50 447444 335c3c 24443a 5c8c50 447444 335c3c 24443a'.split() + SFIR_COLOURS[11:]
# snow over a green lawn: 1-4 the snow as SNOW's lawn has it, 12-15 the lawn
MELT_COLOURS = 'f8fcff e4ecf6 c4d2e6 98acca'.split() + LEAF_COLOURS[4:]
MELT = {**LEAF, '1': 1, '2': 2, '3': 3, '4': 4}
# ice and mist: 1-6 ice light to deep, 7 line, 8-11 white to blue-grey of steam, 12-15 snow
ICE_COLOURS = 'f4fcff cceaf6 a4d2ea 78b2d6 5490bc 3a6c9c 243f66 ffffff f0f4fa d8e2ee b8c8dc f8fcff e4ecf6 c4d2e6 98acca'.split()
ICE = {' ': 0, '*': 1, 'a': 2, 'b': 3, 'c': 4, 'd': 5, 'e': 6, 'K': 7, '1': 8, '2': 9, '3': 10, '4': 11, 'l': 12, 'g': 13, 'G': 14, 'E': 15}
# canvas.HOUSE's order: a red tent, brown planks, white canvas and snow
CAMP_COLOURS = '3c3a50 f08c7c d45448 a43c44 702c3c e8ecf4 ccd4e4 a4b0c8 7c88a4 ffe8a0 e4b45c b48a68 80604e ffffff 4c90b8'.split()
SEE = {'sfir': SFIR_COLOURS, 'melt': MELT_COLOURS, 'ice': ICE_COLOURS, 'camp': CAMP_COLOURS}


# ---- grounds ------------------------------------------------------------------------------------------------------------------------------

def trodden(x, y, near):
    """trodden snow: grey, with the prints of boots in it"""
    k = lane(x, y, near)
    if k in ('a', 'b') and depth(x, y, near)[0] > 5:
        if (x, y) in PRINTS:
            return PRINTS[x, y]
    return k


PRINTS = {(8, 1): 'c', (9, 1): 'c', (9, 2): 'c', (2, 13): 'a', (3, 13): 'a', (7, 9): 'a', (3, 6): 'c', (4, 6): 'c', (4, 7): 'c', (11, 12): 'c', (12, 12): 'c', (12, 13): 'c', (13, 6): 'c', (14, 6): 'c', (12, 3): 'a', (13, 3): 'a'}


def deep(x, y, near):
    """deep snow: whiter than the rest and a hand higher, round at the corners, blue under its near side, long drifts on it"""
    d, side = far(x, y, near, 9)
    if d < 0:
        return None
    low = 's' in side or side == 'e'
    if low:
        d += (0, 0, 1, 1, 1, 0, 0, 0, 0, 1, 1, 2, 1, 1, 0, 0)[(x if 's' in side else y) % 16]
        if d < 5.5:
            return 'E' if d < 1.5 else 'G' if d < 3.5 or grain(x, y) * 4 > d - 4 else 'g'
    elif d < 1:
        return 'G'
    k = DRIFT.get((x, y))
    return k or 'a'


# two drifts, each a crest that casts a blue shade to the right of and below itself, melting away downwind
DRIFT = {}
for row, x0, rows in ((3, 1, ('....ooooo....', '.-ooo...-oo..', '-.........-oo')), (11, 8, ('...oooo...', '-oo...-oo.', '........-o'))):
    for j, r in enumerate(rows):
        for i, k in enumerate(r):
            if k != '.':
                DRIFT[(x0 + i) % 16, row + j] = {'o': 'G', '-': 'g'}[k]
PRINT = ((3, 1), (4, 1), (3, 2), (4, 2), (3, 3), (9, 4), (10, 4), (9, 5), (10, 5), (9, 6), (4, 8), (5, 8), (4, 9), (5, 9), (4, 10), (10, 11), (11, 11), (10, 12), (11, 12), (10, 13))


def footprints():
    """a middle of the deep snow somebody has waded through"""
    c = tile(255, lambda x, y, near: 'a', LEAF)
    for x, y in PRINT:
        c.dot(x, y, 'E').dot(x + 1, y, 'G' if (x + 1, y) not in PRINT else 'E')
    for x, y in PRINT[::5]:
        c.dot(x, y - 1, 'G').dot(x + 1, y - 1, 'G')
    return c


def thaw(x, y, near):
    """`g` the green lawn, the snow of the higher ground reaching over its rim in tongues"""
    if cut_corner(x, y, near, 7):
        return None
    d, side = depth(x, y, near)
    k = x if side in ('n', 's') else y
    d -= (0, 1, 3, 4, 4, 3, 1, 0, 0, 2, 5, 6, 5, 3, 1, 0)[k % 16] if len(side) == 1 else 2 if side else 0
    if d < 0:
        return None
    if d == 0 and side:
        return '4'
    if d == 1 and side in ('n', 'w', 'nw'):
        return 'G'
    return {12: 'a', 13: 'g', 14: 'G', 15: 'E'}.get(int(turf().px[y, x]), 'g')


def ice(x, y, near):
    """a frozen puddle or pool, round at the corners: snow has blown in from its rim, a line of shade under the far bank"""
    d, side = far(x, y, near, 11)
    if d < 0:
        return None
    if side and side[0] == 'n' or side == 'w':
        if d < 3:
            return 'd' if d < 1 else 'c' if d < 2 else 'b'
    elif d < 1:
        return 'E'
    if d < 7 and grain(x, y) * 7 > d - 4 - 1.5 * math.sin(x * .79 + 1) * math.sin(y * .79):
        return '*'
    return 'b' if grain(x, y) * 1.1 > .78 - .5 * math.sin((x + y * 2) * math.pi / 8) ** 2 - .18 * math.sin((x - y) * math.pi / 8) else 'a'


GLINTS = (([(x, 13 - x) for x in range(5, 12)] + [(x, 14 - x) for x in range(5, 13)] + [(x, 18 - x) for x in range(8, 13)], ()),          # two broken lights
          ([(3, 5), (4, 6), (5, 6), (8, 8), (9, 9), (13, 11)], [(2, 4), (3, 4), (4, 5), (5, 5), (6, 6), (7, 7), (8, 7), (9, 8), (10, 8), (11, 9), (12, 10), (13, 10), (8, 6), (9, 5), (10, 4), (7, 8), (6, 9), (6, 10)]))      # a crack


def glinting(k):
    c = tile(255, ice, ICE)
    for dots, colour in zip(GLINTS[k], '*d'):
        for x, y in dots:
            c.dot(x, y, colour)
    return c


def snows(s, thawed=False, frozen=False, deep_='u'):
    """`d` trodden snow; `u` deep snow, wild ones in it (0x25); `g` the green lawn it ends in, wants the bank 'melt'; `i` ice to slide on,
    wants the bank 'ice'"""
    way(s, 'd', 'trodden snow', trodden, joins='#crkS%')
    s.know('lane', s.letters['d']['blob'])
    if deep_:
        s.letters[deep_] = letter(s, 'deep snow', 'leaf', LEAF, deep, 0x25, loose=[s.ground_tile([Layer(footprints(), 'leaf')], 0x25)])
    if thawed:
        s.letters['g'] = letter(s, 'green lawn below the snow line', 'melt', MELT, thaw)
        s.know('green', s.letters['g']['blob'])
    if frozen:
        s.letters['i'] = letter(s, 'ice, one slides on it', 'ice', ICE, ice, 0x20, loose=[s.ground_tile([Layer(glinting(k), 'ice')], 0x20) for k in (0, 0, 1)])
        s.know('ice', s.letters['i']['blob'])


# ---- snow on things -----------------------------------------------------------------------------------------------------------------------

DRIP = (0, 1, 2, 2, 1, 0, 0, 1, 3, 4, 3, 1, 0, 1, 1, 0)


def snow_on(c, thick=5, white='*', dim='g', box=None, drip=1, line=True):
    """snow lies on whatever looks up to the sky: in every column from the first pixel down, its lower rim in drips. The dark line above it
    stays. Changes the canvas."""
    x0, y0, x1, y1 = box or (0, 0, c.w - 1, c.h - 1)
    for x in range(x0, x1 + 1):
        col = np.nonzero(c.px[y0:y1 + 1, x])[0]
        if not len(col):
            continue
        top = y0 + int(col[0]) + (1 if line else 0)
        n = thick + round(DRIP[x % 16] * drip)
        for y in range(top, min(top + n, y1 + 1)):
            if not c.get(x, y):
                break
            c.dot(x, y, dim if y >= top + n - 1 - (thick > 7) else white)
    return c


def snow_roof(c, y0, y1, x0=0, x1=None, thick=16, drip=1.5):
    """a roof between two lines, its upper part white, the snow slipping in tongues towards the eave"""
    x1 = c.w - 1 if x1 is None else x1
    for x in range(x0 + 1, x1):
        n = thick + round(DRIP[x % 16] * drip) + (2 if (x // 16) % 2 else 0)
        for y in range(y0 + 1, min(y0 + n, y1)):
            if c.get(x, y):
                c.dot(x, y, 'g' if y > y0 + n - 3 else '*')
    return c


# ---- firs ---------------------------------------------------------------------------------------------------------------------------------

def snow_fir(colour=0, w=16, h=31, skirts=((0, 9, 4.4), (6, 17, 6.2), (13, 24, 7.8)), load=.5):
    """a spruce bowed under snow: colour 0 green, 1 blue; `load` how much of every skirt is white"""
    c = Canvas(w, (h + 15) // 16 * 16, SFIR)
    off, mid, ramp = c.h - h, w / 2 - .5, [4 + colour * 4 + k for k in range(4)]
    for y in range(c.h - 12, c.h - 1):
        c.dot(int(mid) - 1, y, 'K').dot(int(mid), y, 't').dot(int(mid) + 1, y, 't').dot(int(mid) + 2, y, 'K')
    c.h_line(int(mid) - 1, int(mid) + 2, c.h - 1, 'K')
    for i, (top, foot, half) in enumerate(skirts):
        for y in range(top, foot + 1):
            t = (y - top + .6) / (foot - top + .6)
            r = .6 + (half - .6) * t
            for x in range(w):
                d = x - mid
                if abs(d) > r or y > foot - (int(abs(d) * 1.7) % 3 == 1) - max(0, abs(d) - half * .75) * .8:
                    continue
                f = d / r
                heavy = load * (1.12 - .5 * max(0, f)) + (.09 if int(x * 1.3) % 4 < 2 else -.09)
                if t < heavy:
                    k = 1 if f < .15 else 2 if f < .7 else 3
                    if t > heavy - .14:
                        k = max(k, 3 if f > -.2 else 2)
                else:
                    k = ramp[1] if f < -.2 and y < foot - 1 else ramp[2] if f < .5 else ramp[3]
                c.dot(x, y + off, k)
        if i:
            for x in range(w):
                if c.get(x, top + off) and abs(x - mid) < 2:
                    c.dot(x, top + off, ramp[3])
    edge_ = c.copy()
    edge_.outline('K')
    c.px = np.where((edge_.px == SFIR['K']) & (c.px > 0), SFIR['K'], c.px).astype(np.uint8)
    under = Canvas(w, c.h, SFIR)
    shade(under, mid + 1, c.h - 3.5, w * .42)
    return under.paste(c, 0, 0)


def big_snow_fir(colour=0):
    """two wide and four high"""
    return snow_fir(colour, 32, 62, ((0, 20, 8), (12, 34, 11.6), (25, 50, 15)), .52)


def wood_fir(colour=0):
    """two wide and three high: the big tree of a snowy wood, for the letter `T`"""
    return snow_fir(colour, 32, 47, ((0, 15, 8), (8, 27, 12), (18, 39, 15.4)), .52)


def snowy_woods(s, colour=0, small=1, grounds='.,'):
    trees(s, lambda: wood_fir(colour), 'sfir', grounds=grounds, name='firs under snow')
    small_trees(s, lambda: snow_fir(small), 'sfir', grounds=grounds, name='slim firs under snow')


# ---- small things of the cold -------------------------------------------------------------------------------------------------------------

def puffs(c, balls, ramp='1234'):
    """steam: round puffs, white above, blue-grey below"""
    for cx, cy, r in balls:
        for y in range(int(cy - r - 1), int(cy + r + 2)):
            for x in range(int(cx - r - 1), int(cx + r + 2)):
                d = math.hypot(x - cx, y - cy)
                if d <= r:
                    f = ((x - cx) * .5 + (y - cy)) / r
                    c.dot(x, y, 'E' if d > r - 1 and f > -.1 else 'G' if d > r - 1 else ramp[0] if f < .1 else ramp[1] if f < .5 else ramp[2] if f < .85 else ramp[3])
    return c


def steam():
    """steam from a crack in the ground, two wide and three high; the crack is its last row"""
    c = Canvas(32, 48, ICE)
    for x, y in ((6, 40), (7, 40), (8, 41), (9, 41), (10, 40), (11, 39), (12, 40), (13, 41), (14, 42), (15, 42), (16, 41), (17, 40), (18, 40), (19, 41), (20, 42), (21, 42), (22, 41), (23, 41), (24, 40)):
        c.dot(x, y, 'K').dot(x, y + 1, 'K').dot(x, y + 2, 'G').dot(x, y - 1, 'E')
    return puffs(c, [(24, 6, 3), (17, 9, 5), (12, 16, 5.6), (20, 19, 5), (13, 26, 5.4), (19, 30, 4.6), (14, 35, 4)])


def floe(wide=2, high=2):
    """a floe of ice in the sea"""
    c = Canvas(wide * 16, high * 16, ICE)
    cx, cy = c.w / 2 - .5, c.h / 2 - 1.5
    for y in range(c.h):
        for x in range(c.w):
            a = math.atan2(y - cy, x - cx)
            r = 1 + .07 * math.sin(a * 3 + wide) + .05 * math.sin(a * 5 + 1)
            top = math.hypot((x - cx) / (c.w / 2 - 1), (y - cy) / (c.h / 2 - 3)) / r
            low = math.hypot((x - cx) / (c.w / 2 - 1), (y - 3 - cy) / (c.h / 2 - 3)) / r
            if top <= 1:
                c.dot(x, y, 'a' if top > .86 and (x - cx) + (y - cy) > 0 else '*' if top > .82 else 'l' if (x + y) % 16 < 9 else 'g')
            elif low <= 1:
                c.dot(x, y, 'e' if low > .93 else 'c' if x < cx else 'd')
    return c


def snowman():
    """a snowman with a red scarf, one wide and two high; letters of TOWN"""
    from galar import TOWN
    c = Canvas(16, 32, TOWN)
    for cx, cy, r in ((7.5, 23.5, 7), (7.5, 11.5, 5.2)):
        for y in range(32):
            for x in range(16):
                d = math.hypot(x - cx, y - cy)
                if d <= r:
                    f = ((x - cx) * .6 + (y - cy) * .8) / r
                    c.dot(x, y, 'V' if d > r - 1 else '*' if f < .1 else 'w' if f < .55 else 'v')
    c.rect(4, 2, 11, 6, 'K').rect(5, 3, 10, 5, 'i').h_line(3, 12, 7, 'K').h_line(5, 10, 5, 'R')
    c.dot(5, 10, 'K').dot(5, 11, 'K').dot(9, 10, 'K').dot(9, 11, 'K').h_line(7, 10, 12, 'Y').dot(7, 13, 'Y')
    c.h_line(3, 12, 16, 'q').h_line(3, 12, 15, 'R').rect(10, 16, 12, 21, 'R').h_line(10, 12, 21, 'q')
    return c.dot(7, 20, 'K').dot(7, 24, 'K').dot(7, 28, 'K')


PEBBLES = ['.......-....o...', '..oo...........-', '.o--.....-......', '..............oo', '......oo.....o--', '-....o---.......', '................', '...o.......oo...',
           '..o-......o---..', '.........-......', 'oo...........o..', '---....oo...o-..', '......o--.......', '....-...........', '..........oo....', '.oo......o---...']


def shingle(x, y, near):
    """a cold beach of grey sand and pebbles, snow over its rim"""
    d, side = edge(x, y, near)
    if d < 0:
        return None
    if d == 0:
        return 'd' if side in ('n', 'w', 'nw', 'ne', 'sw') else 'c'
    return {'.': 'a' if d > 2 else 'b', 'o': 's', '-': 'c'}[PEBBLES[y][x]]


def camp_tent():
    """a red tent under a cap of snow, three wide and three high, its flap open to the south"""
    c = Canvas(48, 48, HOUSE)
    for y in range(8, 45):
        half = 3 + (y - 8) * .56
        for x in range(48):
            d = x - 23.5
            if abs(d) <= half:
                f = d / half
                c.dot(x, y, 'r' if f < -.55 else 'R' if f < .25 else 'q' if f < .8 else 'Q')
                if abs(abs(f) - .55) < .035:
                    c.dot(x, y, 'q' if f < 0 else 'Q')
    for y in range(20, 45):                       # the way in
        half = (y - 20) * .34
        for x in range(48):
            if abs(x - 23.5) <= half:
                c.dot(x, y, 'K' if y < 42 else 'Q')
            elif abs(x - 23.5) <= half + 2.2:
                c.dot(x, y, 'w' if x < 24 else 'v')
    snow_on(c, 7, '*', 'W', box=(0, 0, 47, 30), drip=1.6, line=False)
    c.v_line(23, 3, 8, 'T').v_line(24, 3, 8, 'T')
    c.outline('K')
    for x, y in ((2, 45), (45, 45)):
        c.rect(x - 1, y - 2, x + 1, y, 'T').dot(x, y - 2, 't')
    return c


def plank_bridge(wide=5):
    """planks over a stream that runs north to south: two rows to walk, a rail with snow on it at both sides, so four high"""
    c, m = Canvas(wide * 16, 64, HOUSE), wide * 16 - 1
    for x in range(m + 1):
        for y in range(16, 48):
            k = x % 8
            c.dot(x, y, 'T' if k == 7 else 'W' if y in (16, 17, 46) and k < 6 else 't')
        for y in range(48, 52):
            c.dot(x, y, 'T' if y < 50 else 'K')
    for x in range(4, m, 16):                     # piles in the water
        c.box(x, 48, x + 5, 60, 'K', 'T').v_line(x + 1, 50, 59, 't')
    for y0 in (6, 38):
        c.box(-1, y0 + 3, m + 1, y0 + 7, 'K', 't').h_line(0, m, y0 + 6, 'T').rect(0, y0 + 2, m, y0 + 3, '*').h_line(0, m, y0 + 4, 'W').h_line(0, m, y0 + 1, 'v')
        for x in list(range(0, m, 16)) + [m - 5]:
            c.box(x, y0, x + 5, y0 + 13, 'K', 't').v_line(x + 4, y0 + 3, y0 + 12, 'T').rect(x + 1, y0 - 1, x + 4, y0 + 2, '*').h_line(x + 1, x + 4, y0 + 3, 'W')
    return c


def bridge(s, name, canvas, bank='way'):
    """a bridge for a stream that runs north to south, two tiles wider than the stream: its first and last column lie on the snow"""
    w, h = canvas.w // 16, canvas.h // 16
    walk = {(x, y) for x in range(w) for y in range(1, h - 1)}
    ids = [[s.cell([Layer(canvas, bank)], x, y, s.grounds['water' if 0 < x < w - 1 else 'lawn']) for x in range(w)] for y in range(h)]
    s.things[name] = {'ids': ids, 'solid': [[0 if (x, y) in walk or not 0 < x < w - 1 and y == h - 1 else 1 for x in range(w)] for y in range(h)],
                      'elevation': [[3 if (x, y) in walk else None for x in range(w)] for y in range(h)], 'on': 'p'}


def crag(w=3, h=3, snow=True, ramp='abcdef', line='K', lean=0):
    """a rock with flat faces: its crown, a lit face to the left, a front and a dark side; letters of ROCK. `snow` lies on the crown"""
    from galar import ROCK
    c = Canvas(w * 16, h * 16, ROCK)
    m, n = c.w - 1, c.h - 1
    at = lambda pts: [(p[0] * m, p[1] * n) for p in pts]
    def inside(poly, x, y):
        hit = False
        for i, (ax, ay) in enumerate(poly):
            bx, by = poly[i - 1]
            if (ay > y) != (by > y) and x < (bx - ax) * (y - ay) / (by - ay) + ax:
                hit = not hit
        return hit
    crown = at([(.22, .3), (.36, .1), (.62, .06), (.82, .2), (.7, .36), (.42, .42)])
    left = at([(.22, .3), (.42, .42), (.36, .98), (.1, .96), (.03, .66)])
    front = at([(.42, .42), (.7, .36), (.74, .98), (.36, .98)])
    right = at([(.7, .36), (.82, .2), (.96, .6), (.92, .93), (.74, .98)])
    for y in range(c.h):
        for x in range(c.w):
            q = m - x if lean else x
            for poly, k in ((crown, 0), (left, 2 if not lean else 4), (front, 3), (right, 4 if not lean else 2)):
                if inside(poly, q + .3, y + .3):
                    c.dot(x, y, ramp[k])
    for (ax, ay), (bx, by), k in ((left[1], left[2], 1), (front[1], front[2], 5), (left[0], left[1], 1), (front[0], front[1], 1)):       # edges between faces
        for i in range(int(max(abs(bx - ax), abs(by - ay))) + 1):
            f = i / max(1, int(max(abs(bx - ax), abs(by - ay))))
            x = round(ax + (bx - ax) * f)
            c.dot(m - x if lean else x, round(ay + (by - ay) * f), ramp[k])
    for sx, sy, long in ((.5, .6, 5), (.56, .78, 6), (.2, .7, 5), (.84, .55, 6)):                                                       # cracks
        for i in range(int(long * w / 2)):
            x = int(sx * m) + (i % 3 == 0) + i // 2
            y = int(sy * n) + i
            if c.get(x, y):
                c.dot(m - x if lean else x, y, ramp[5])
    if snow:
        for x in range(c.w):
            col = np.nonzero(c.px[:, x])[0]
            if len(col):
                top = int(col[0])
                deep_ = round(h * 4.4 + DRIP[x % 16] * 1.5 - abs(x - m * .5) * .3)
                for y in range(top, min(top + max(3, deep_), int(n * .66))):
                    c.dot(x, y, 'b' if y > top + max(3, deep_) - 3 else 'a')
    c.outline(line)
    return c


def snowy_boulder(w=3, h=3):
    return crag(w, h)


def hill_station():
    """the brick station deep in snow, nine wide and six high: a 10 on its sign, a lit shop window in its wall"""
    from galar_shops import station
    c = station(9)[0]
    m = c.w - 1
    snow_on(c, 7, '*', 'g', box=(0, 0, m, 51), drip=1.3)
    for x in range(0, m + 1):
        for y in range(52, 56 + (DRIP[x % 16] > 2)):
            c.dot(x, y, 'g' if y > 54 else '*')
    k = m // 2 - 11
    c.box(k, 37, k + 23, 50, 'K', 'Q').box(k + 1, 38, k + 22, 49, '*', 'Q')
    c.rect(k + 6, 40, k + 7, 47, '*').h_line(k + 4, k + 5, 41, '*').box(k + 12, 40, k + 18, 47, '*', 'Q').box(k + 13, 41, k + 17, 46, '*', 'Q')
    a = m - 43
    c.rect(a - 1, 65, m - 4, 90, 'W').h_line(a - 1, m - 4, 68, 'v')
    c.box(a, 66, m - 5, 87, 'K', 't').box(a + 2, 68, m - 7, 85, 'K', 'g')                                # the shop window
    for x in range(a + 4, m - 9, 8):
        c.rect(x, 78, x + 4, 83, 'e').h_line(x, x + 4, 80, '*').rect(x + 1, 74, x + 3, 77, 'w').dot(x + 2, 73, 'K')
    c.h_line(a + 3, m - 8, 84, 'T').h_line(a + 3, m - 8, 69, '*').h_line(a + 3, m - 8, 70, '*')
    c.box(a - 2, 88, m - 3, 91, 'K', 't')
    return c


def snowy_stall():
    from galar_shops import stall
    c = stall()
    return snow_on(c, 5, '*', 'w', box=(0, 0, 47, 14))
