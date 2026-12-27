"""Deepvein's own pictures: the rock of the four layers, the ore, the gas, the lamps, the charms and the supplies.
All of it is original pixel art, built here from shapes (nothing is traced or taken from anywhere). The house style is
.claude/skills/pixel-art/SKILL.md: hard pixels, 2 or 3 shades a material, each part edged in its own dark shade, light from above.

  python tools/deepvein_art.py                  build deepvein/art/*.png and deepvein/js/art.js
  python tools/deepvein_art.py --look <out.png> [first last]   draw the pictures large, with their names, to LOOK at before committing

A picture is 24 x 24. The sheet keeps each one 4 times as large, with its edge repeated once around it, so a tile of any
size is drawn evenly and never shows a line of its neighbour.
"""
import math
import os
import random
import sys
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(HERE), 'deepvein', 'art')
N, UP, COLS = 24, 4, 16


def rgb(s):
    return tuple(int(s[i:i + 2], 16) for i in (0, 2, 4)) + (255,)


def ramp(*cols):
    return [rgb(c) for c in cols]


# light, base, dark, edge
GOLD = ramp('ffe9a0', 'f3b958', 'b87a24', '5e3a10')
COPPER = ramp('f6b98a', 'd98a4e', '9c5428', '4a2410')
SILVER = ramp('ffffff', 'cfd8e3', '8a97ab', '3b4456')
GEM = ramp('dcfff8', '7fe3d2', '3aa596', '14504a')
WOOD = ramp('c08c58', '8f5f38', '5f3d22', '2e1c10')
STEEL = ramp('eef3f8', 'a3b0c0', '66738a', '262e3c')
RED = ramp('ff9a8a', 'e0493f', '9c2a2c', '45100f')
GAS = ramp('ffb9ae', 'dd645b', '97343a', '42121c')
YELLOW = ramp('fff3a6', 'ffd23f', 'd08a1c', '6a3f0c')
FLAME = ramp('fffbd8', 'ffd95a', 'ff9a2e', 'b2480f')
GREEN = ramp('b6f09a', '5cbf52', '2f7d3c', '123c22')
LEATHER = ramp('d9a066', 'a86f3c', '744724', '382010')
MULE = ramp('b59a86', '8a6f5e', '5f4a40', '2b201c')
CREAM = ramp('fff6e0', 'ead8b8', 'b79f7c', '4d3d2c')
PINK = ramp('ffd3dc', 'f59ab0', 'c0627c', '5c2438')
BLUE = ramp('cfeaff', '6fb4f0', '3a6fb8', '16305c')
IRON = ramp('8b93a3', '5a6272', '3a4050', '191d28')
ASH = ramp('8d8a92', '5d5a64', '3e3b46', '1c1a22')
STONE = ramp('eee8d6', 'c0b79e', '857e6c', '3d3930')

# the rock of each layer: darkest to lightest, then the hollow behind it (dark to light)
ROCK = [
    (ramp('38230f', '573a20', '74502e', '8f673d', 'ab8252', 'c6a06c'), ramp('150d08', '1f140c', '2a1c11', '372617')),
    (ramp('5b564a', '857e6c', 'a69d87', 'c0b79e', 'd8d0b8', 'eee8d6'), ramp('26231d', '312d26', '3d3930', '4a453a')),
    (ramp('141b2b', '233047', '334463', '46597b', '5c7194', '7b90b0'), ramp('080b13', '0e131f', '151c2b', '1e2739')),
    (ramp('26124a', '3f2270', '5a3595', '7a50b8', 'a07ad8', 'd0b4f6'), ramp('0b0616', '120a22', '1b1030', '271843')),
]
HARD = ramp('0b0d14', '1a1d29', '2a2f3f', '3c4356', '565f76', '8792aa')


# ---------------------------------------------------------------- shapes, as sets of pixels
def _drawn(fn):
    im = Image.new('1', (N, N), 0)
    fn(ImageDraw.Draw(im))
    p = im.load()
    return {(x, y) for y in range(N) for x in range(N) if p[x, y]}


def poly(*pts):
    return _drawn(lambda d: d.polygon(pts, fill=1, outline=1))


def line(*pts, w=1):
    return _drawn(lambda d: d.line(pts, fill=1, width=w))


def ell(cx, cy, rx, ry=None):
    ry = rx if ry is None else ry
    return {(x, y) for y in range(N) for x in range(N) if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.0}


def rect(x0, y0, x1, y1):
    return {(x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)}


class Pic:
    def __init__(self):
        self.px = {}

    def part(self, mask, r, edge=True, flat=False):
        """One part of a picture: lit from above, shaded below, edged in its own dark shade."""
        if edge:
            for x, y in mask:
                for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    q = (x + a, y + b)
                    if q not in mask and 0 <= q[0] < N and 0 <= q[1] < N:
                        self.px[q] = r[3]
        for x, y in mask:
            c = r[1]
            if not flat:
                if (x, y + 1) not in mask or (x + 1, y) not in mask and (x + 1, y + 1) not in mask:
                    c = r[2]
                elif (x, y - 1) not in mask or (x - 1, y) not in mask:
                    c = r[0]
            self.px[(x, y)] = c
        return self

    def dots(self, col, *pts):
        for p in pts:
            self.px[p] = col
        return self

    def fill(self, mask, col):
        for p in mask:
            self.px[p] = col
        return self

    def image(self):
        im = Image.new('RGBA', (N, N), (0, 0, 0, 0))
        for (x, y), c in self.px.items():
            if 0 <= x < N and 0 <= y < N:
                im.putpixel((x, y), c)
        return im


# ---------------------------------------------------------------- the rock
def noise(rnd, sx, sy, wrap=None):
    """Smooth noise: a lattice of random heights sx by sy pixels apart, joined smoothly."""
    g = {}

    def at(i, j):
        k = (i % (wrap // sx), j % (wrap // sy)) if wrap else (i, j)
        if k not in g:
            g[k] = rnd.random()
        return g[k]

    def f(x, y):
        x, y = x / sx, y / sy
        i, j = math.floor(x), math.floor(y)
        u, v = x - i, y - j
        u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v)
        return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v
    return f


def facets(rnd, n, size=N, wrap=False, stretch=1.0):
    """Which facet of n each pixel is on, and each facet's own shade."""
    pts = [(rnd.uniform(0, size), rnd.uniform(0, size)) for _ in range(n)]
    tone = [rnd.random() for _ in range(n)]

    def near(x, y):
        best, k = 1e9, 0
        for i, (a, b) in enumerate(pts):
            dx, dy = abs(x - a), abs(y - b)
            if wrap:
                dx, dy = min(dx, size - dx), min(dy, size - dy)
            d = dx * dx * stretch + dy * dy
            if d < best:
                best, k = d, i
        return k
    return near, tone


def face(layer, rnd, size=N, wrap=False):
    """The bare face of a layer's rock, as shades 0.0 (dark) to 1.0 (light)."""
    w = 48 if wrap else None
    if layer == 0:     # soil: round clods
        a, b = noise(rnd, 6, 6, w), noise(rnd, 3, 3, w)
        h = lambda x, y: a(x, y) * .7 + b(x, y) * .3
        return lambda x, y: .5 + (h(x, y) - h(x + 1, y + 1)) * 2.3 + (h(x, y) - .5) * .35
    if layer == 1:     # limestone: flat beds
        a, b = noise(rnd, 12, 3, w), noise(rnd, 4, 2, w)
        h = lambda x, y: a(x, y) * .7 + b(x, y) * .3
        return lambda x, y: .52 + (h(x, y) - h(x, y + 1)) * 2.0 + (h(x, y) - .5) * .3
    n = 60 if wrap else 16
    near, tone = facets(rnd, n if layer == 2 else int(n * .8), size, wrap, 1.0 if layer == 2 else 2.2)
    lo, hi = (.22, .72) if layer == 2 else (.18, .86)
    m = (lambda q: q % size) if wrap else (lambda q: q)

    def f(x, y):       # basalt and crystal: flat facets with lit edges
        k = near(x, y)
        t = lo + tone[k] * (hi - lo)
        if near(m(x - 1), m(y - 1)) != k:
            t += .16
        elif near(m(x + 1), m(y + 1)) != k:
            t -= .14
        return t
    return f


def block(r, f, rnd, rough=True):
    """A block of rock: the face, cut to a rough square with a dark seam round it, lit on top and dark below."""
    im = Image.new('RGBA', (N, N))
    cut = [[1 if rough and rnd.random() < .22 else 0 for _ in range(N)] for _ in range(4)]
    for y in range(N):
        for x in range(N):
            d = min(x - cut[0][y], N - 1 - x - cut[1][y], y - cut[2][x], N - 1 - y - cut[3][x])
            corner = min(x, N - 1 - x) + min(y, N - 1 - y)
            if d <= 0 or corner <= 2:
                c = 0
            else:
                t = f(x, y)
                if d == 1:
                    t += .22 if (y <= 2 or x <= 2) and not (y >= N - 3 or x >= N - 3) else -.24
                elif d == 2 and (y >= N - 4 or x >= N - 4):
                    t -= .1
                c = 1 + max(0, min(4, int(t * 5)))
            im.putpixel((x, y), r[c])
    return im


def rock(layer, v):
    rnd = random.Random('rock%d.%d' % (layer, v))
    r = ROCK[layer][0]
    im = block(r, face(layer, rnd), rnd)

    def put(pts, c):
        for p in pts:
            if 2 < p[0] < N - 3 and 2 < p[1] < N - 3:
                im.putpixel(p, c)
    if layer == 0:     # pebbles and a root
        for _ in range(2 + v % 2):
            x, y = rnd.randint(5, 17), rnd.randint(5, 17)
            put([(x, y), (x + 1, y)], rgb('d9c3a0'))
            put([(x - 1, y + 1), (x, y + 1), (x + 1, y + 1), (x + 2, y + 1)], rgb('a08a6c'))
            put([(x, y + 2), (x + 1, y + 2)], r[0])
        if v in (1, 3):
            x, y = rnd.randint(6, 9), 4
            for _ in range(13):
                put([(x, y)], rgb('c9a878'))
                put([(x, y + 1)], r[1])
                x += rnd.choice((0, 1, 1))
                y += 1 if rnd.random() < .7 else 0
    elif layer == 1:   # a shell in the stone
        if v in (1, 2):
            x, y = (15, 14) if v == 1 else (8, 9)
            for a in range(0, 660, 24):
                q = 4.2 - a / 190
                put([(round(x + q * math.cos(math.radians(a))), round(y + q * math.sin(math.radians(a))))], r[1])
        for _ in range(4):
            put([(rnd.randint(4, 19), rnd.randint(4, 19))], r[1])
    elif layer == 2:   # bubbles left in the lava
        for _ in range(3):
            x, y = rnd.randint(5, 18), rnd.randint(5, 18)
            put([(x, y)], r[0])
            put([(x + 1, y + 1)], r[5])
    else:              # shards that catch the light
        for _ in range(2):
            x, y, n = rnd.randint(6, 16), rnd.randint(11, 18), rnd.randint(4, 6)
            for k in range(n):
                put([(x + k // 2, y - k)], r[5])
                put([(x + 1 + k // 2, y - k)], r[4])
                put([(x + 2 + k // 2, y - k)], r[1])
    return im


CRACKS = [[(11, 0), (13, 5), (10, 9), (13, 13), (11, 18), (14, 23)], [(13, 13), (18, 11), (23, 14)], [(10, 9), (5, 10), (0, 7)], [(11, 18), (6, 20), (3, 23)], [(13, 5), (18, 4), (21, 0)]]


def crack(im, r, wide=False):
    im = im.copy()
    for k, c in enumerate(CRACKS if wide else CRACKS[:3]):
        for x, y in sorted(line(*c)):
            im.putpixel((x, y), r[0])
            if wide and k < 3 and x + 1 < N:
                im.putpixel((x + 1, y), rgb('05060a'))
            if y + 1 < N and im.getpixel((x, y + 1)) != r[0]:
                im.putpixel((x, y + 1), r[4])
    return im


def crumble(im, layer, v, step):
    """The rock coming down: 1 it cracks, 2 it falls in lumps, 3 only the last of it, and dust."""
    r = ROCK[layer][0]
    if step == 1:
        return crack(im, r)
    rnd = random.Random('fall%d.%d' % (layer, v))
    near, tone = facets(rnd, 15)
    out = Image.new('RGBA', (N, N), (0, 0, 0, 0))
    keep, drop = (.62, 3) if step == 2 else (.26, 8)
    for y in range(N):
        for x in range(N):
            k = near(x, y)
            if tone[k] > keep or near(x + 1, y) != k or near(x, y + 1) != k:
                continue
            q = y + drop + int(tone[k] * 5)
            if q < N:
                out.putpixel((x, q), im.getpixel((x, y)))
    for _ in range(16 if step == 2 else 26):
        x, y = rnd.randint(1, N - 3), rnd.randint(8 if step == 2 else 13, N - 2)
        for q in ((x, y), (x + 1, y)):
            out.putpixel(q, r[3 if rnd.random() < .5 else 4])
    return out


def hollow(layer, v):
    rnd = random.Random('hollow%d.%d' % (layer, v))
    r = ROCK[layer][1]
    f = face(layer, rnd)
    im = Image.new('RGBA', (N, N))
    for y in range(N):
        for x in range(N):
            im.putpixel((x, y), r[max(0, min(2, int(f(x, y) * 3)))])
    for _ in range(3):  # rubble on the floor of it
        x, y = rnd.randint(2, 19), rnd.randint(17, 21)
        for q, c in (((x, y), 3), ((x + 1, y), 3), ((x, y + 1), 0), ((x + 1, y + 1), 0)):
            im.putpixel(q, r[c])
    return im


def hard(v, broken=False):
    """Hard rock: near black, in big plates with bright edges."""
    rnd = random.Random('hard%d' % v)
    near, tone = facets(rnd, 6)

    def f(x, y):
        k = near(x, y)
        t = .1 + tone[k] * .36
        if near(x - 1, y - 1) != k:
            t = .95
        elif near(x + 1, y + 1) != k:
            t = .02
        return t
    im = block(HARD, f, rnd, rough=False)
    return crack(im, HARD, True) if broken else im


def pillar(v):
    """A pillar left standing: rough stone, wide at the head and the foot, with the hollow behind it."""
    rnd = random.Random('pillar%d' % v)
    r = ROCK[1][0]
    im = hollow(1, v)
    f = face(1, rnd)
    half = lambda y: (11 if y < 3 else 10 if y < 5 else 8 if y < 7 else 7 if y < 17 else 8 if y < 19 else 10 if y < 21 else 11)
    for y in range(N):
        w = half(y) - (1 if rnd.random() < .25 and 6 < y < 17 else 0)
        for x in range(12 - w, 12 + w):
            u = (x + .5 - (12 - w)) / (2 * w)
            t = f(x, y) + (.34 if u < .34 else .12 if u < .6 else -.18 if u < .84 else -.42)
            c = 1 + max(0, min(4, int(t * 5)))
            if x in (12 - w, 11 + w) or half(max(0, y - 1)) > half(y) or y == N - 1:
                c = 0
            elif half(max(0, y - 1)) < half(y) and y > 12 or y == 0:
                c = 5
            im.putpixel((x, y), r[c])
    for y in (9, 14):   # the beds it was cut through
        for x in range(6, 18):
            if rnd.random() < .8 and im.getpixel((x, y)) != r[0]:
                im.putpixel((x, y), r[1])
    return im


WATER = ramp('0d2038', '16365c', '215184', '3474ae', '5fa6d6', 'b4e4f8')


def water(v):
    """A tile the Flood took: dark water, brighter toward its top, with broken lines of light on it."""
    rnd = random.Random('water%d' % v)
    im = Image.new('RGBA', (N, N))
    for y in range(N):
        for x in range(N):
            t = 2.6 - y / 12 + .7 * math.sin((x + v * 5) * math.pi / 12 + y * .8)
            im.putpixel((x, y), WATER[max(0, min(3, int(t)))])
    for y in range(2, N - 3, 5):   # ripples: a light stroke with its own shadow under it
        for x0 in (rnd.randint(0, 5), rnd.randint(12, 17)):
            for k in range(rnd.randint(4, 7)):
                if x0 + k < N:
                    im.putpixel((x0 + k, y + (k in (0, 1))), WATER[5 if y < 6 else 4])
                    im.putpixel((x0 + k, y + 1 + (k in (0, 1))), WATER[1])
    return im


def rubble(v):
    """A tile that came down: grey blocks heaped to the roof, dark between them."""
    rnd = random.Random('rubble%d' % v)
    p = Pic().fill(rect(0, 0, 23, 23), ASH[3])
    r = ramp('b4aeb0', '857f84', '58535c', '242028')
    for cx, cy, w, h in ((4, 4, 4, 3), (12, 3, 4, 3), (20, 5, 3, 4), (3, 12, 3, 4), (10, 11, 5, 4), (19, 14, 4, 4), (6, 20, 5, 3), (15, 21, 4, 2)):
        cx, cy = cx + rnd.randint(-1, 1), cy + rnd.randint(-1, 1)
        p.part(poly((cx - w, cy + rnd.randint(-1, 2)), (cx - w + 2, cy - h), (cx + w - 2, cy - h + rnd.randint(0, 1)), (cx + w, cy + rnd.randint(-1, 1)), (cx + w - 1, cy + h), (cx - w + 1, cy + h)), r)
    return p.image()


# ---------------------------------------------------------------- the pictures
def icons():
    I = {}
    P = Pic
    W, K = rgb('ffffff'), rgb('1a1210')

    # ---- in the rock
    I['copper_ore'] = P().part(ell(12, 8.5, 4.4, 3.7), COPPER).part(ell(7.5, 14, 4.4, 3.8), COPPER).part(ell(16.2, 14.6, 4.6, 3.8), COPPER).dots(COPPER[0], (10, 7), (11, 7), (6, 12), (14, 13), (15, 13))
    I['silver_ore'] = P().part(poly((3, 13), (8, 4), (12, 5), (7, 14)), SILVER).part(poly((13, 15), (17, 5), (20, 7), (18, 15)), SILVER).part(poly((6, 18), (10, 9), (14, 9), (13, 18)), SILVER).dots(SILVER[0], (9, 12), (10, 12), (9, 13), (16, 9), (16, 10))
    g = P().part(poly((5, 13), (7, 7), (12, 4), (17, 6), (19, 12), (17, 17), (10, 19), (6, 17)), GOLD)
    g.fill(poly((9, 8), (12, 6), (14, 8), (11, 11)), GOLD[0]).fill(poly((12, 13), (16, 11), (15, 15), (12, 16)), GOLD[2]).dots(W, (10, 8), (11, 8), (10, 9)).dots(GOLD[2], (8, 14), (9, 15))
    I['gold_ore'] = g.dots(W, (20, 3), (20, 4), (20, 5), (19, 4), (21, 4))
    g = P().part(poly((3, 9), (7, 4), (16, 4), (20, 9), (12, 20), (11, 20)), GEM)
    g.fill(poly((8, 9), (15, 9), (12, 18), (11, 18)), GEM[1]).fill(rect(7, 5, 16, 7), GEM[0]).fill(poly((16, 10), (18, 10), (13, 17)), GEM[2]).fill(poly((5, 10), (7, 10), (10, 16)), rgb('b2f5e8'))
    g.fill(rect(4, 9, 19, 9), GEM[2]).dots(W, (8, 5), (9, 5), (8, 6), (9, 11), (9, 12))
    I['gem_ore'] = g
    puff = ell(8, 13, 5.2, 4.6) | ell(15.5, 13.5, 5.2, 4.4) | ell(11.5, 8.5, 5, 4.6) | ell(12, 15.5, 6, 3.6)
    g = P().part(puff, GAS).fill(line((8, 12), (10, 10), (13, 11), (13, 13), (11, 14)), GAS[2]).fill(line((15, 15), (17, 14), (17, 12)), GAS[2]).dots(GAS[0], (9, 6), (10, 6), (11, 6), (6, 10), (5, 11))
    I['gas'] = g.part({(3, 5), (4, 5), (3, 6)}, GAS).part({(19, 5), (20, 5), (20, 6), (19, 6)}, GAS)

    # ---- the notes on it, and what a crack shows
    x = line((6, 6), (17, 17), w=3) | line((17, 6), (6, 17), w=3)
    I['mark_gas'] = P().part(x, ramp('ffc0b8', 'ff7b70', 'e0493f', '2a0808'))
    I['mark_ore'] = P().part(poly((12, 3), (20, 11), (12, 19), (4, 11)) - poly((12, 8), (15, 11), (12, 14), (9, 11)), ramp('ffe9b0', 'f3b958', 'c98a2c', '2a1a04'))
    I['safe'] = P().part(line((5, 12), (10, 17), (19, 6), w=3), ramp('d6ffc8', '8fe08a', '4fae58', '0b2a12'))

    # ---- the lamps
    def lamp(lit):
        p = P()
        p.fill(line((8, 6), (8, 3), (11, 1), (12, 1), (15, 3), (15, 6)), STEEL[2] if lit else IRON[1])
        m = STEEL if lit else IRON
        p.part(rect(8, 5, 15, 6), m)
        glass = rect(7, 9, 16, 17)
        p.part(glass, FLAME if lit else ASH, flat=True)
        if lit:
            p.fill(glass, rgb('ffc64a')).fill(rect(8, 9, 15, 17), rgb('ffe07a')).fill(ell(11.5, 13.5, 2.6, 3.6), rgb('fff3b0')).fill(ell(11.5, 14.5, 1.4, 2.4), W)
        else:
            p.fill(glass, rgb('2c2933')).dots(rgb('5d5a64'), (8, 10), (8, 11), (9, 10)).fill(rect(11, 15, 12, 17), rgb('15131a'))
        p.fill(rect(6, 9, 6, 17) | rect(17, 9, 17, 17), m[2])
        return p.part(rect(6, 19, 17, 20), m)
    I['lamp'] = lamp(True)
    I['lamp_out'] = lamp(False)

    # ---- tools and supplies
    I['pick'] = P().part(line((5, 20), (15, 8), w=2), WOOD).part(poly((5, 5), (11, 3), (17, 5), (21, 11), (21, 16), (18, 11), (14, 8), (9, 6)), STEEL)
    p = P()
    for x in (5, 10, 15):
        p.part(rect(x, 8, x + 3, 20), RED)
    p.part(rect(4, 12, 19, 14), ramp('fff0c8', 'e8c98a', 'b08a4c', '4a3010'))
    p.fill(line((12, 7), (12, 5), (14, 3), (17, 3)), CREAM[2]).fill(ell(19, 3, 1.9), FLAME[1]).dots(W, (19, 3)).dots(FLAME[2], (21, 1), (21, 5), (17, 1))
    I['dynamite'] = p
    p = P().part(poly((3, 11), (10, 11), (10, 19), (4, 19)) | rect(4, 11, 14, 19), BLUE).part(poly((14, 13), (20, 6), (21, 8), (15, 16)), BLUE).part(rect(6, 8, 11, 9), STEEL).fill(line((3, 17), (1, 14), (3, 11)), BLUE[2])
    p.fill(rect(6, 13, 11, 16), FLAME[1]).dots(FLAME[2], (6, 16), (11, 16), (6, 13), (11, 13)).part({(21, 12), (21, 13), (20, 14), (21, 14), (22, 14), (21, 15)}, GOLD, edge=False)
    I['oil'] = p
    p = P().fill(line((8, 4), (9, 2), (14, 2), (15, 4)), LEATHER[2]).part(rect(5, 6, 18, 20), LEATHER).part(rect(2, 13, 4, 19), LEATHER).part(rect(19, 13, 21, 19), LEATHER)
    p.part(poly((5, 5), (18, 5), (18, 11), (15, 13), (8, 13), (5, 11)), ramp('eebc84', 'c08648', '8a5a2c', '382010')).part(rect(10, 11, 13, 15), GOLD).fill(rect(11, 13, 12, 14), LEATHER[3]).part(rect(8, 17, 15, 19), LEATHER)
    I['bigpack'] = p
    p = P().part(ell(11.5, 11.5, 8.6), GOLD)
    p.fill(ell(11.5, 11.5, 6) - ell(11.5, 11.5, 5), GOLD[2]).fill(poly((12, 8), (15, 11), (12, 14), (11, 14), (8, 11), (11, 8)), GOLD[0]).dots(GOLD[2], (12, 14), (13, 13), (14, 12), (15, 11))
    I['coin'] = p
    ring = rect(3, 8, 20, 15) - rect(7, 11, 16, 12) - {(3, 8), (20, 8), (3, 15), (20, 15)}
    I['link'] = P().part(ring, GOLD)
    I['link_off'] = P().part(ring - poly((10, 6), (13, 6), (11, 12), (14, 17), (10, 17), (9, 12)), IRON)
    I['up'] = P().part(poly((12, 3), (19, 10), (15, 11), (15, 20), (8, 20), (8, 11), (4, 10), (11, 3)), GREEN)

    # ---- the charms
    BEAK = ramp('ffc890', 'ff9a3c', 'c8641c', '6a2c0c')
    p = P().part(rect(2, 19, 21, 20), WOOD).part(poly((3, 16), (8, 11), (9, 15)), YELLOW).part(ell(12, 12.5, 5.6, 5.2), YELLOW).part(ell(15, 7, 4.2, 3.9), YELLOW).part(poly((19, 6), (22, 8), (19, 9)), BEAK)
    p.part(poly((7, 11), (13, 11), (11, 15), (6, 14)), ramp('ffe680', 'f0b428', 'b87418', '6a3f0c')).fill(rect(16, 6, 16, 7), K).dots(W, (16, 6)).fill({(11, 18), (13, 18)}, BEAK[2])
    I['canary'] = p
    p = P().part(poly((2, 20), (4, 14), (9, 11), (15, 13), (18, 20)), STONE).part({(6, 16), (7, 16), (6, 17)}, GOLD, edge=False).part(line((16, 14), (20, 19), w=3), WOOD)
    p.part(ell(11, 8.5, 6.2), GOLD).fill(ell(11, 8.5, 4.4), rgb('9fd8ee')).fill(poly((8, 9), (10, 5), (13, 8), (12, 11), (9, 11)), GOLD[1]).dots(GOLD[0], (10, 6), (10, 7), (9, 8)).dots(GOLD[2], (12, 10), (11, 11), (12, 9)).dots(W, (13, 5), (14, 6))
    I['geologist'] = p
    p = P().part(poly((4, 1), (6, 1), (9, 8), (6, 9)), MULE).part(poly((19, 1), (17, 1), (14, 8), (17, 9)), MULE).fill(line((5, 3), (7, 7)) | line((18, 3), (16, 7)), PINK[2])
    p.part(poly((6, 8), (17, 8), (16, 15), (15, 20), (8, 20), (7, 15)), MULE).part(ell(11.5, 18, 4.6, 3.6), CREAM).fill(rect(10, 5, 13, 9), MULE[3]).dots(MULE[2], (11, 6), (12, 8))
    p.fill(rect(8, 11, 9, 12) | rect(14, 11, 15, 12), K).dots(W, (8, 11), (14, 11)).dots(CREAM[3], (9, 17), (14, 17), (10, 20), (11, 20), (12, 20), (13, 20)).fill(rect(7, 14, 16, 14), RED[1])
    I['pack'] = p
    p = P().part(ell(11.5, 13, 10, 6.6), STEEL).fill(ell(11.5, 12.4, 7.6, 4.4), rgb('3a5f80')).fill(ell(11.5, 13.4, 6, 3), rgb('5f94b8')).part({(8, 13), (9, 13), (8, 12)}, GOLD).part({(12, 14), (13, 14), (12, 13), (13, 13), (14, 14)}, GOLD).part({(14, 11), (15, 11)}, GOLD).dots(W, (6, 11), (7, 10))
    p.dots(W, (18, 3), (18, 4), (18, 5), (17, 4), (19, 4)).dots(GOLD[0], (6, 4), (6, 5), (5, 5), (7, 5), (6, 6))
    I['prospector'] = p
    body = poly((3, 9), (8, 7), (15, 7), (20, 9), (20, 11), (13, 20), (10, 20), (3, 11))
    p = P().part(rect(11, 2, 12, 6), COPPER).part(body, COPPER).fill(rect(4, 10, 19, 11), COPPER[0]).fill(rect(4, 12, 18, 13) & body, GREEN[2]).fill(line((9, 15), (11, 18)), COPPER[0]).fill(rect(11, 21, 12, 21), STEEL[1])
    p.fill(line((1, 16), (3, 19), (6, 21)) | line((22, 16), (20, 19), (17, 21)), rgb('d8c8b8'))
    I['copper'] = p
    p = P().part(line((11, 11), (13, 16), (17, 21), w=3), GREEN)
    for x, y in ((7.5, 7.5), (15.5, 7.5), (7.5, 14.5), (15.5, 14.5)):
        s, q = (1 if x > 11 else -1), (1 if y > 11 else -1)
        p.part(ell(x, y, 4) - {(int(x + .5 + s * 4), int(y + .5 + q * 4))}, GREEN).fill(line((round(x), round(y)), (round(x + s * 2), round(y + q * 2))), GREEN[2])
    I['lucky'] = p.fill(line((11, 10), (13, 16), (16, 20), w=2), GREEN[2]).dots(W, (5, 5), (6, 5), (5, 6))
    p = P()
    for x, y in ((6, 5), (9, 3), (12, 3), (15, 5)):
        p.part(rect(x, y, x + 2, 13), LEATHER)
    p.part(poly((2, 9), (4, 8), (8, 12), (8, 17), (6, 17)), LEATHER).part(rect(6, 11, 17, 17), LEATHER).fill(rect(7, 10, 16, 12) | rect(5, 12, 7, 14), LEATHER[1]).part(rect(7, 18, 16, 21), RED).fill(rect(8, 14, 15, 14), LEATHER[2])
    I['steady'] = p
    p = P().part(poly((2, 14), (5, 10), (12, 10), (15, 14), (9, 21), (8, 21)), GEM).fill(rect(5, 11, 12, 12), GEM[0]).fill(rect(3, 14, 14, 14), GEM[2]).fill(poly((11, 15), (12, 15), (9, 19)), GEM[2])
    p.part(line((12, 9), (15, 6), w=2), STEEL).part(line((16, 5), (20, 1), w=3), WOOD).dots(W, (10, 6), (9, 7), (8, 6), (9, 5), (16, 11), (17, 12))
    I['cutter'] = p
    p = P().part(ell(11.5, 19, 9, 2.6), STEEL).part(rect(8, 12, 15, 18), CREAM).fill(rect(11, 10, 12, 11), K)
    p.part(poly((11, 2), (12, 2), (14, 6), (14, 8), (12, 10), (11, 10), (9, 8), (9, 6)), FLAME).fill(ell(11.5, 7.5, 1.4, 2), W)
    I['lastdig'] = p
    p = P().part(rect(5, 3, 18, 5), IRON).part(rect(11, 6, 12, 11), STEEL).part(rect(4, 12, 19, 20), RED).fill(rect(4, 15, 19, 17), YELLOW[1])
    for x in range(4, 20, 4):
        p.fill({(x, 17), (x + 1, 16), (x + 2, 15), (x + 1, 17), (x + 2, 16)} & rect(4, 15, 19, 17), K)
    I['blaster'] = p.fill(line((19, 19), (22, 21)), K)
    p = P().part(rect(6, 17, 8, 20), PINK).part(rect(14, 17, 16, 20), PINK).part(ell(11, 13, 7.6, 5.4), PINK).part(poly((14, 9), (17, 5), (18, 9)), PINK).part(ell(19, 13, 2.4, 2.6), PINK).dots(PINK[3], (19, 12), (19, 14)).fill(rect(15, 11, 15, 12), K)
    p.fill(line((3, 12), (1, 11), (2, 9)), PINK[2]).fill(rect(8, 9, 12, 9), PINK[3]).part(ell(10, 4.5, 3), GOLD).dots(GOLD[2], (10, 4), (10, 5))
    I['piggy'] = p

    # ---- the boss walls, fool's gold, the Heart
    PYRITE = ramp('fff4b8', 'd8c258', '8f7c2c', '3c3410')
    VIOLET = ramp('d8b4ff', '9a62e0', '5f34a0', '26124a')
    HEART = ramp('ffc0c8', 'ff4f6a', 'b01f48', '4a0a26')
    MOUNT = ramp('a6b0c4', '6f7a92', '464f66', '1c212e')
    p = P()
    for x, y, s in ((3, 11, 8), (12, 8, 8), (8, 4, 5)):
        p.part(rect(x, y, x + s, y + s), PYRITE).fill(rect(x + 2, y + 2, x + s - 2, y + 2), PYRITE[0]).fill(rect(x + 2, y + s // 2 + 1, x + s - 2, y + s // 2 + 1), PYRITE[2])
    I['fools_gold'] = p.dots(W, (19, 4), (19, 5), (19, 6), (18, 5), (20, 5))
    hrt = lambda cx, cy, k: ell(cx - k * .48, cy - k * .28, k * .56, k * .56) | ell(cx + k * .48, cy - k * .28, k * .56, k * .56) | poly((round(cx - k), round(cy)), (round(cx + k), round(cy)), (round(cx + .4), round(cy + k * 1.1)), (round(cx - .4), round(cy + k * 1.1)))
    p = P().part(hrt(11.5, 11, 8.6), HEART)
    p.fill(poly((6, 7), (9, 5), (11, 9), (8, 13)), HEART[0]).fill(poly((12, 9), (16, 5), (19, 9), (13, 15)), rgb('ff7a90')).fill(line((11, 9), (12, 19)), HEART[2]).dots(W, (7, 7), (8, 6), (7, 8))
    I['heart'] = p.dots(YELLOW[0], (2, 3), (21, 3), (3, 18), (20, 18))
    # two walls of rock, and the miner's light in the slit between them
    p = P().part(poly((0, 0), (9, 0), (7, 5), (10, 10), (7, 16), (9, 23), (0, 23)), LEATHER).part(poly((23, 0), (14, 0), (15, 6), (13, 11), (16, 17), (14, 23), (23, 23)), LEATHER)
    p.fill(line((10, 0), (9, 5), (11, 10), (9, 16), (11, 23), w=2) | line((13, 0), (13, 5), (12, 11), (14, 17), (12, 23), w=2), FLAME[1]).fill(line((11, 3), (11, 21)), W)
    I['boss_seam'] = p.fill(line((2, 6), (5, 8)) | line((3, 15), (5, 14)) | line((18, 5), (21, 7)) | line((18, 16), (21, 14)), LEATHER[3])
    # the store: an awning over a counter with a coin
    p = P().part(rect(3, 9, 20, 21), WOOD).fill(rect(5, 11, 18, 15), WOOD[3]).part(ell(11.5, 13.5, 2.6), GOLD).part(rect(2, 16, 21, 18), WOOD)
    p.part(poly((3, 2), (20, 2), (22, 8), (1, 8)), RED)
    for x in (4, 10, 16):
        p.fill(poly((x + (x < 10) * 1, 2), (x + 3, 2), (x + 3 + (x > 12), 8), (x, 8)), CREAM[0])
    I['boss_store'] = p.fill(rect(1, 9, 22, 9), RED[3])
    # a jester's cap
    p = P().part(poly((8, 17), (9, 8), (11, 4), (12, 4), (14, 8), (15, 17)), YELLOW).part(poly((4, 17), (5, 11), (3, 9), (1, 12), (1, 8), (5, 5), (9, 8), (11, 17)), GREEN).part(poly((19, 17), (18, 11), (20, 9), (22, 12), (22, 8), (18, 5), (14, 8), (12, 17)), RED)
    for x, y in ((2, 13.5), (21, 13.5), (11.5, 2.5)):
        p.part(ell(x, y, 1.7), GOLD)
    I['boss_fools'] = p.part(rect(4, 18, 19, 21), VIOLET).fill(rect(5, 19, 18, 19), VIOLET[0])
    # a wave, curling over
    p = P().part(poly((0, 23), (0, 13), (4, 6), (11, 2), (18, 4), (21, 9), (20, 13), (17, 14), (18, 10), (15, 8), (11, 10), (10, 15), (14, 19), (23, 20), (23, 23)), BLUE)
    p.fill(line((3, 14), (7, 8), (12, 5), (17, 6)), BLUE[0]).fill(line((5, 20), (6, 14), (9, 10)) | line((8, 21), (12, 21)), BLUE[2]).fill(line((12, 2), (18, 4), (21, 9), (20, 13)) | line((1, 11), (4, 6)), W)
    I['boss_flood'] = p.dots(W, (15, 12), (18, 16), (22, 14), (22, 5), (13, 20), (17, 20), (21, 21))
    # the roof coming down on a prop
    p = P().part(poly((0, 0), (23, 0), (23, 4), (18, 6), (14, 4), (9, 7), (5, 4), (0, 6)), IRON).part(rect(3, 8, 5, 21), WOOD).part(line((13, 21), (19, 11), w=3), WOOD)
    p.part(poly((8, 10), (12, 9), (14, 13), (11, 16), (7, 14)), STONE).part(poly((17, 7), (21, 7), (22, 10), (18, 11)), STONE).part(poly((8, 18), (14, 18), (16, 22), (6, 22)), STONE)
    I['boss_cavein'] = p.fill({(10, 8), (11, 7), (19, 5), (7, 8), (7, 9)}, CREAM[1])
    # a lamp gone out, smoke going up
    p = P().fill(line((12, 7), (10, 5), (13, 3), (11, 0), w=2), ASH[0]).part(rect(8, 7, 15, 9), IRON).part(rect(6, 11, 17, 18), ASH, flat=True).fill(rect(7, 12, 16, 18), rgb('14121c')).part(rect(5, 20, 18, 22), IRON)
    I['boss_blackout'] = p.fill(line((8, 12), (8, 15)), ASH[1]).fill(line((11, 18), (12, 16)), ASH[0]).dots(rgb('ff5a3c'), (12, 15), (12, 16)).dots(rgb('ffc64a'), (12, 14))
    # the ground in two halves, one lower than the other
    p = P().part(poly((0, 5), (8, 5), (11, 9), (8, 13), (11, 20), (0, 20)), COPPER).part(poly((23, 9), (12, 9), (15, 14), (12, 18), (15, 23), (23, 23)), COPPER)
    p.fill(rect(0, 5, 7, 6) | rect(13, 9, 23, 10), GREEN[1]).fill(rect(0, 12, 8, 13) | rect(15, 16, 23, 17), COPPER[2]).fill(rect(0, 16, 9, 16) | rect(14, 20, 23, 20), COPPER[0])
    I['boss_fault'] = p.part(poly((2, 3), (4, 0), (6, 3)), GREEN).part(poly((17, 7), (19, 3), (21, 7)), GREEN)
    # gas on the move, with a face
    p = P().part(ell(14, 10, 7, 6) | ell(9, 14, 6, 5) | ell(18, 15, 5, 5), GAS).fill(line((1, 9), (5, 9)) | line((0, 13), (3, 13)) | line((1, 17), (4, 17)), GAS[1])
    I['boss_creep'] = p.fill(rect(12, 9, 13, 11) | rect(18, 9, 19, 11), K).dots(W, (12, 9), (18, 9)).fill(line((13, 15), (15, 16), (18, 15)), GAS[3]).dots(GAS[0], (9, 6), (10, 5), (11, 5))
    # an eye half open in the rock
    p = P().part(ell(11.5, 12, 11.2, 9.6), MOUNT).part(ell(11.5, 13, 8, 4.8), YELLOW).fill(ell(11.5, 13, 5, 4), FLAME[2]).fill(ell(11.5, 13, 1.4, 4.4), K)
    p.part(poly((2, 9), (11, 6), (12, 6), (21, 9), (20, 11), (12, 10), (11, 10), (3, 11)), MOUNT).dots(W, (9, 12), (9, 13))
    I['boss_sleeper'] = p.fill(line((5, 18), (8, 20)) | line((15, 20), (18, 18)) | line((8, 4), (10, 5)), MOUNT[3])
    # a tunnel, one far light at its end
    p = P().part(ell(11.5, 11.5, 11.3), VIOLET).part(ell(11.5, 12, 8.8), ramp('5f34a0', '3a1d6a', '26124a', '160a30')).fill(ell(11.5, 12.5, 6.4), rgb('160a30')).fill(ell(11.5, 13, 3.8), rgb('07030f'))
    I['boss_longdark'] = p.fill(ell(11.5, 13.5, 1.6), FLAME[1]).dots(W, (11, 13), (12, 13))
    # the mountain, and what beats in it
    p = P().part(poly((0, 22), (6, 11), (8, 12), (12, 2), (17, 11), (19, 10), (23, 22)), MOUNT).fill(poly((12, 2), (15, 7), (13, 8), (12, 6), (10, 8), (10, 7)), W)
    I['boss_heart'] = p.part({(x, y) for y, r in ((11, ((7, 9), (14, 16))), (12, ((6, 10), (13, 17))), (13, ((6, 17),)), (14, ((6, 17),)), (15, ((7, 16),)), (16, ((8, 15),)), (17, ((9, 14),)), (18, ((10, 13),)), (19, ((11, 12),))) for a, b in r for x in range(a, b + 1)}, HEART).dots(W, (8, 13), (7, 13))

    # ---- the tools of the belt
    # a flare, burning at the top
    p = P().part(line((5, 21), (12, 12), w=4), RED).fill(line((8, 19), (10, 21)) | line((9, 17), (11, 19)), CREAM[1]).part(line((11, 11), (14, 14), w=2), IRON)
    p.part(poly((12, 9), (12, 3), (15, 6), (18, 1), (18, 6), (22, 6), (19, 10), (22, 13), (16, 12)), FLAME, flat=True).fill(ell(16.5, 8, 2.6), rgb('fff3b0')).fill(ell(16.5, 8, 1.4), W)
    I['flare'] = p.dots(FLAME[1], (9, 5), (8, 2), (14, 1), (22, 2), (21, 16), (17, 16))
    # a drill, its bit down in the rock
    p = P().part(rect(7, 2, 16, 9), YELLOW).part(rect(2, 4, 5, 6), IRON).part(rect(18, 4, 21, 6), IRON).fill(rect(9, 4, 14, 4) | rect(9, 6, 14, 6), YELLOW[3]).part(rect(9, 11, 14, 12), IRON)
    p.part(poly((8, 14), (15, 14), (12, 22), (11, 22)), STEEL).fill(line((8, 16), (14, 14)) | line((9, 19), (14, 17)) | line((11, 21), (13, 20)), STEEL[3])
    I['drill'] = p.dots(CREAM[1], (4, 19), (6, 16), (18, 16), (20, 19), (5, 22), (18, 22))
    # three sandbags, one on two
    SACK = ramp('f2dfb0', 'cdb27a', '94794a', '43331a')
    bag = lambda x, y: ell(x, y, 5.4, 3.9) | rect(int(x) - 4, int(y) - 2, int(x) + 4, int(y) + 3)
    p = P().part(bag(5.5, 17), SACK).part(bag(17, 17), SACK).part(bag(11.5, 9), SACK)
    for x, y in ((5, 17), (17, 17), (11, 9)):
        p.fill(line((x - 2, y - 1), (x + 3, y - 1)), SACK[2]).dots(SACK[3], (x - 2, y - 2), (x, y - 2), (x + 2, y - 2)).dots(SACK[0], (x - 3, y + 1), (x, y + 2), (x + 2, y + 1))
    I['sandbag'] = p
    # a prop: a beam on two posts, and a brace
    p = P().part(rect(4, 7, 7, 22), WOOD).part(rect(16, 7, 19, 22), WOOD).part(line((8, 13), (13, 8), w=2), WOOD).part(rect(1, 3, 22, 7), WOOD)
    p.fill(rect(2, 5, 9, 5) | rect(13, 5, 21, 5) | rect(5, 11, 5, 18) | rect(17, 10, 17, 17), WOOD[2]).fill(rect(4, 4, 7, 4) | rect(16, 4, 19, 4), STEEL[1])
    I['timber'] = p.dots(W, (5, 4), (17, 4))
    # a sifter: a wooden tray with a wire floor, sand falling through
    p = P().part(poly((1, 7), (22, 7), (19, 14), (4, 14)), WOOD).fill(poly((4, 9), (19, 9), (17, 12), (6, 12)), rgb('3a2a1c'))
    for x in range(5, 19, 2):
        p.fill(line((x, 9), (x, 12)) & poly((4, 9), (19, 9), (17, 12), (6, 12)), STEEL[2])
    p.part(ell(9, 8, 2.4, 2), GOLD).part(ell(14, 8.5, 2, 1.7), COPPER).fill({(x, y) for y in range(16, 23) for x in range(6, 18) if (x * 5 + y * 3) % 7 < 2}, SACK[1])
    I['sifter'] = p.dots(W, (8, 7)).dots(SACK[0], (9, 17), (13, 19), (10, 21))
    # coffee in a tin mug
    p = P().part(ell(18, 14, 4, 4) - ell(18, 14, 2, 2), BLUE).part(rect(4, 9, 16, 21) - {(4, 21), (16, 21)}, BLUE).fill(rect(5, 9, 15, 11), rgb('4a2a16')).fill(rect(6, 10, 12, 10), rgb('7a4a28')).fill(rect(4, 8, 16, 8), BLUE[0])
    p.dots(W, (6, 13), (6, 14), (6, 15), (13, 18), (9, 16), (12, 14)).fill(line((7, 6), (6, 4), (8, 2), (7, 0)) | line((12, 6), (11, 4), (13, 2), (12, 0)), CREAM[0])
    I['coffee'] = p
    # assay papers: a sheet with the ore it is about, and a seal
    for k, r in (('c', COPPER), ('s', SILVER), ('g', GOLD), ('m', GEM)):
        p = P().part(poly((4, 2), (16, 2), (20, 6), (20, 21), (4, 21)), CREAM).fill(poly((16, 2), (20, 6), (16, 6)), CREAM[2]).fill(line((16, 6), (20, 6)) | line((16, 2), (16, 6)), CREAM[3]).fill(rect(6, 15, 13, 15) | rect(6, 17, 12, 17) | rect(6, 19, 13, 19), CREAM[2])
        p.part(poly((7, 6), (15, 6), (17, 8), (11, 13), (5, 8)) if k == 'm' else ell(11, 9, 4.6, 3.4), r)
        p.dots(r[0], (9, 8), (10, 8), (9, 9)).part(ell(17, 18, 2.6), RED).dots(RED[0], (16, 17))
        I['assay_' + k] = p

    # ---- the charms of rules 6
    # a map: one row and one column of it drawn over, a cross where they meet
    p = P().part(poly((2, 5), (8, 3), (15, 5), (21, 3), (21, 18), (15, 20), (8, 18), (2, 20)), CREAM).fill(line((8, 4), (8, 17)) | line((15, 6), (15, 19)), CREAM[2])
    p.fill({(x, 9) for x in range(4, 20) if x % 3} | {(11, y) for y in range(6, 18) if y % 3}, BLUE[2]).fill(line((8, 6), (14, 12)) | line((14, 6), (8, 12)) | line((9, 6), (14, 11)) | line((13, 6), (8, 11)), RED[1])
    I['oldmap'] = p.fill(line((4, 15), (6, 13), (7, 15)) | line((16, 15), (18, 12), (20, 14)), LEATHER[1])
    # a loupe over a gem
    p = P().part(line((15, 15), (20, 20), w=4), LEATHER).part(ell(9.5, 9.5, 8.2), GOLD).fill(ell(9.5, 9.5, 6.2), rgb('bfe6f2'))
    p.fill(poly((5, 8), (7, 5), (12, 5), (14, 8), (10, 14), (9, 14)), GEM[1]).fill(rect(6, 6, 12, 7), GEM[0]).fill(poly((11, 9), (13, 9), (10, 13)), GEM[2]).fill(rect(5, 8, 14, 8), GEM[2])
    I['loupe'] = p.dots(W, (7, 6), (8, 6), (5, 12), (6, 13))
    # a forked stick, its foot drawn down to a glint
    p = P().part(line((3, 3), (11, 12), w=3) | line((20, 3), (12, 12), w=3) | rect(10, 11, 13, 18), WOOD).fill(line((4, 4), (10, 11)), WOOD[0])
    p.part({(11, 21), (12, 21), (10, 22), (11, 22), (12, 22), (13, 22)}, GOLD)
    I['rod'] = p.dots(YELLOW[1], (6, 19), (17, 19), (5, 22), (18, 22), (8, 21), (15, 21)).dots(LEATHER[1], (3, 3), (20, 3))
    # a call going out of a hollow, and what it finds
    p = P().part(poly((0, 6), (5, 4), (8, 8), (8, 15), (5, 19), (0, 17)), STONE).fill(ell(4, 11.5, 2.4, 4), rgb('1a1510'))
    for r, c in ((6, BLUE[0]), (9.5, BLUE[1]), (13, BLUE[2])):
        p.fill({(x, y) for y in range(N) for x in range(9, N) if r - .9 <= math.hypot(x - 4, y - 11.5) < r + .4 and abs(y - 11.5) < (x - 4) * .8}, c)
    I['echo'] = p.part(ell(20.2, 11.5, 2.4, 2.6), GOLD).dots(W, (19, 10))
    # a moth, wings open
    WING = ramp('f6e3bd', 'd2ab72', '96683c', '3a2413')
    p = P().part(poly((11, 10), (3, 3), (1, 6), (2, 12), (8, 14)), WING).part(poly((12, 10), (20, 3), (22, 6), (21, 12), (15, 14)), WING).part(poly((10, 13), (4, 14), (4, 19), (8, 21), (11, 16)), WING).part(poly((13, 13), (19, 14), (19, 19), (15, 21), (12, 16)), WING)
    for x in (5, 18):
        p.fill(ell(x, 8.5, 1.8), RED[2]).dots(YELLOW[0], (x, 8)).fill(ell(6.5 if x == 5 else 16.5, 17, 1.2), WING[2])
    p.part(rect(11, 8, 12, 18), LEATHER).fill(line((11, 7), (8, 2)) | line((12, 7), (15, 2)), LEATHER[3])
    I['moth'] = p.dots(YELLOW[1], (11, 8), (12, 8)).dots(LEATHER[0], (11, 12), (12, 12), (11, 15), (12, 15))
    # a surveyor's glass on three legs
    p = P().part(line((11, 12), (5, 22), w=2), WOOD).part(line((12, 12), (18, 22), w=2), WOOD).part(line((11, 12), (12, 22), w=2), WOOD).part(rect(7, 10, 16, 12), IRON)
    p.part(rect(3, 4, 16, 8), GOLD).part(rect(17, 3, 20, 9), GOLD).fill(rect(19, 4, 20, 8), rgb('9fd8ee')).part(rect(1, 5, 2, 7), IRON)
    I['surveyor'] = p.fill(rect(8, 2, 12, 3), GREEN[1]).dots(GREEN[0], (10, 2)).dots(W, (20, 4))
    # breath: three curls of wind
    p = P()
    for path in ((1, 8), (13, 8), (16, 6), (16, 3), (13, 2), (11, 4)), ((3, 13), (18, 13), (21, 11), (21, 8), (19, 7)), ((1, 18), (12, 18)):
        p.part(line(*path, w=2), ramp('ffffff', 'cfeaff', '6fb4f0', '1d3f74'))
    I['wind'] = p.dots(BLUE[1], (20, 17), (22, 18), (18, 18))
    # a strongbox, its lid bound in iron
    p = P().part(rect(2, 10, 21, 20), STEEL).part(rect(2, 4, 21, 9), STEEL).part(rect(4, 4, 6, 20), IRON).part(rect(17, 4, 19, 20), IRON).fill(rect(2, 10, 21, 10), STEEL[3])
    p.part(rect(9, 8, 14, 15), GOLD).fill(ell(11.5, 11, 1.1) | rect(11, 11, 12, 13), GOLD[3]).dots(W, (5, 6), (18, 6), (5, 18), (18, 18))
    I['strongbox'] = p
    # a vein of gold through the rock
    p = P().part(poly((1, 6), (7, 1), (17, 2), (22, 8), (21, 18), (15, 22), (5, 21), (1, 15)), STONE)
    p.fill(line((3, 17), (7, 15), (9, 11), (14, 11), (16, 6), (19, 5), w=4), GOLD[3]).fill(line((3, 17), (7, 15), (9, 11), (14, 11), (16, 6), (19, 5), w=2), GOLD[1])
    for x, y in ((6, 15), (11, 11), (17, 6)):
        p.part(ell(x, y, 2.3), GOLD).dots(W, (x - 1, y - 1))
    I['vein'] = p.fill(line((13, 17), (16, 16)) | line((5, 6), (8, 5)), STONE[2])
    # a ladder, a rung of each ore
    p = P().part(rect(5, 1, 7, 22), WOOD).part(rect(16, 1, 18, 22), WOOD)
    for y, r in ((18, COPPER), (13, SILVER), (8, GOLD), (3, GEM)):
        p.part(rect(7, y, 16, y + 1), r)
    I['ladder'] = p
    # a miner with a cloth over the eyes
    SKIN = ramp('ffdcb8', 'e8b088', 'b87a54', '4a2616')
    p = P().part(line((19, 12), (22, 17), w=2) | line((18, 13), (19, 18), w=2), RED).part(ell(11.5, 13, 7, 7.6), SKIN).part(poly((3, 9), (5, 4), (9, 1), (14, 1), (18, 4), (20, 9)), YELLOW).part(ell(11.5, 5, 2.4), STEEL).dots(W, (11, 4))
    p.part(rect(5, 11, 18, 14), RED).fill(line((6, 13), (16, 12)), RED[2]).fill(line((9, 18), (11, 19), (14, 18)), SKIN[3])
    I['faith'] = p
    # an hourglass, ore dust in it
    p = P().part(poly((6, 4), (17, 4), (17, 7), (13, 11), (13, 12), (17, 16), (17, 19), (6, 19), (6, 16), (10, 12), (10, 11), (6, 7)), ramp('e8f6fb', 'bfe0ea', '7fa8b8', '2b4450'))
    p.fill(poly((8, 7), (15, 7), (12, 10), (11, 10)) | rect(11, 11, 12, 15) | poly((7, 18), (11, 14), (12, 14), (16, 18)), GOLD[1]).fill(rect(8, 7, 15, 7), GOLD[0]).fill(rect(7, 18, 16, 18), GOLD[2])
    I['patience'] = p.part(rect(4, 1, 19, 3), WOOD).part(rect(4, 20, 19, 22), WOOD).dots(W, (7, 5), (7, 16))
    # a pick swung, and the swings before it still ringing
    p = P()
    head = lambda dx, dy: {(x + dx, y + dy) for x, y in poly((4, 6), (9, 3), (15, 4), (19, 9), (20, 15), (16, 10), (12, 7), (8, 6))}
    for d, c in ((5, BLUE[2]), (2, BLUE[0])):
        p.fill(head(d - 1, 1 - d) - head(d - 2, 2 - d) - head(d - 2, 3 - d), c)
    I['echopick'] = p.part(line((2, 22), (10, 11), w=2), WOOD).part(head(-3, 4), STEEL).fill(line((19, 18), (21, 16)) | line((20, 21), (23, 19)), BLUE[1])
    # ---- the charms of rules 7
    # two lumps of the same gold, side by side
    p = P()
    for x, y in ((7, 9), (16, 14)):
        p.part(ell(x, y, 5.6, 5), GOLD).fill(ell(x + 2, y + 2, 1.6, 1), GOLD[2]).dots(W, (x - 2, y - 3), (x - 3, y - 2))
    I['twin'] = p.dots(YELLOW[0], (15, 3), (16, 4), (17, 3), (16, 2), (7, 19), (8, 20), (6, 20), (7, 21))
    # a magpie with a coin
    NIGHT = ramp('6f86b8', '333c58', '20273c', '0d1020')
    p = P().part(poly((8, 14), (1, 21), (3, 22), (11, 17)), NIGHT).part(ell(11.5, 13, 5.4, 4.8), NIGHT).part(ell(13.5, 15.5, 3.4, 2.4), SILVER).part(ell(14.5, 7, 3.8, 3.5), NIGHT)
    p.part(poly((6, 11), (12, 11), (9, 15), (5, 16)), BLUE).fill(rect(15, 6, 16, 7), W).dots(K, (16, 6)).part(rect(18, 7, 19, 8), IRON).fill(line((11, 18), (11, 21)) | line((14, 18), (14, 21)), IRON[0])
    I['magpie'] = p.part(ell(20, 11, 2.4, 2.4), GOLD).dots(W, (19, 10))
    # a tray, one of each kind in it
    p = P().part(rect(2, 3, 21, 20), WOOD)
    for x, y, r in ((4, 5, COPPER), (13, 5, SILVER), (4, 13, GOLD), (13, 13, GEM)):
        p.fill(rect(x, y, x + 6, y + 5), WOOD[3]).part(ell(x + 3, y + 2.5, 2, 1.6), r, edge=False).dots(W, (x + 2, y + 1))
    I['collector'] = p

    # a shell turned to stone: in the rock, and by itself
    def shell(p, cx, cy, r, m):
        p.part(ell(cx, cy, r), m)
        for k in range(int(r * 22)):
            t = k / (r * 22)
            q, a = r * (1 - t) - .6, t * 13
            if q > .4:
                p.dots(m[3] if t < .75 else m[2], (int(cx + q * .72 * math.cos(a) + .5), int(cy + q * .72 * math.sin(a) + .5)))
        for a in range(0, 360, 30):
            p.dots(m[2], (int(cx + r * .92 * math.cos(math.radians(a)) + .5), int(cy + r * .92 * math.sin(math.radians(a)) + .5)))
        return p
    AMBER = ramp('ffe8bc', 'e0b070', 'a87440', '4e3014')
    I['fossil'] = shell(P().part(poly((2, 9), (7, 2), (17, 2), (22, 8), (21, 18), (15, 22), (5, 21), (1, 15)), ASH), 11.5, 12, 7, AMBER)
    I['bone'] = shell(P(), 11.5, 11.5, 9, AMBER)
    # gas, corked in a bottle
    p = P().part(rect(9, 6, 14, 9) | ell(11.5, 15, 7.4, 6.6), ramp('e8f6fb', 'bfe0ea', '7fa8b8', '2b4450')).part(rect(8, 5, 15, 6), SILVER).part(rect(9, 1, 14, 4), LEATHER)
    p.fill(ell(11.5, 16, 5.8, 4.4), GAS[2]).fill(ell(9.5, 15.5, 2.6, 2.2) | ell(14, 16.5, 2.2, 2) | ell(12, 14, 2, 1.6), GAS[1]).fill(line((9, 14), (10, 14)) | line((13, 16), (14, 15)), GAS[0])
    I['bottle'] = p.dots(W, (6, 12), (6, 13), (7, 11), (10, 7))
    # a tall candle in a brass holder, burning blue: there is gas about
    p = P().part(ell(20, 18, 2.4, 2.2) - ell(20, 18, 1, .8), GOLD).part(ell(10.5, 19.5, 8, 2.4), GOLD).part(rect(7, 16, 14, 18), GOLD).part(rect(8, 9, 13, 16), CREAM).part(rect(7, 10, 8, 13), CREAM, edge=False).dots(CREAM[2], (12, 11), (12, 12), (12, 13))
    p.part(poly((10, 1), (11, 1), (13, 4), (13, 6), (11, 8), (10, 8), (8, 6), (8, 4)), BLUE).fill(ell(10.5, 5.5, 1.2, 1.6), W)
    I['candle'] = p
    # the last lamp: a small light, and the dark round it
    p = P().fill(ell(11.5, 13, 11, 10.4), rgb('4a3216')).fill(ell(11.5, 13, 9, 8.4), rgb('7a521c')).fill(ell(11.5, 13, 7, 6.6), rgb('b87c28'))
    p.part(line((9, 5), (9, 3), (14, 3), (14, 5)), GOLD).part(rect(8, 6, 15, 7), GOLD).part(rect(8, 9, 15, 16), FLAME, flat=True).fill(rect(8, 9, 15, 16), rgb('ffc64a')).fill(poly((11, 10), (12, 10), (14, 14), (12, 16), (11, 16), (9, 14)), W).part(rect(7, 18, 16, 19), GOLD)
    I['lastlamp'] = p
    # gas going up
    p = P().part(poly((11, 1), (13, 6), (18, 2), (17, 8), (23, 9), (18, 13), (22, 19), (15, 17), (12, 23), (9, 17), (2, 20), (5, 13), (0, 9), (6, 8), (5, 2), (10, 6)), FLAME)
    I['firedamp'] = p.part(ell(9, 12.5, 3, 2.6) | ell(14, 12.5, 3.2, 2.8) | ell(11.5, 10, 3, 2.6), GAS).fill(line((9, 11), (10, 10)) | line((13, 11), (14, 11)), GAS[0]).fill(line((11, 13), (13, 14)), GAS[2])
    # a pit pony's head from the side, a lamp on its brow
    PONY = ramp('d8a878', 'a87448', '70482c', '321e12')
    p = P().part(poly((3, 22), (3, 11), (8, 5), (13, 4), (17, 8), (21, 14), (20, 17), (16, 17), (13, 14), (12, 17), (14, 22)), PONY).part(poly((8, 5), (8, 0), (11, 4)), PONY)
    p.part(poly((1, 21), (1, 10), (6, 3), (8, 6), (5, 12), (4, 21)), ramp('6a5648', '463830', '30261f', '15100c')).fill(rect(12, 8, 13, 9), K).dots(W, (12, 8)).dots(K, (19, 15)).fill(line((14, 13), (17, 8)) | line((8, 11), (14, 13)), RED[1])
    I['pony'] = p.part(ell(14.5, 3.5, 2.2, 2.2), YELLOW).dots(W, (14, 3), (15, 3)).dots(YELLOW[0], (18, 2), (20, 1), (18, 5), (20, 5))
    # the moon over a pick
    p = P().part(ell(10, 10, 8.6) - ell(14.5, 7.5, 7.4), YELLOW).dots(W, (16, 4), (20, 9), (15, 9)).dots(BLUE[0], (15, 4), (17, 4), (16, 3), (16, 5), (20, 8), (20, 10), (19, 9), (21, 9))
    I['night'] = p.part(line((10, 22), (16, 15), w=2), WOOD).part(poly((11, 13), (15, 12), (19, 14), (22, 18), (21, 21), (18, 17), (15, 15), (12, 15)), STEEL)
    # a shaft straight down, ore all the way
    p = P().part(rect(1, 4, 22, 22), LEATHER).fill(rect(3, 9, 5, 9) | rect(18, 14, 20, 14) | rect(3, 18, 4, 18) | rect(19, 7, 20, 7), LEATHER[2]).fill(rect(8, 4, 15, 22), K).fill(rect(7, 4, 7, 22) | rect(16, 4, 16, 22), WOOD[0]).part(rect(5, 1, 18, 3), WOOD)
    for y in (7, 13, 19):
        p.part(ell(11.5, y, 2.5, 1.9), GOLD).dots(W, (10, y - 1))
    I['shaft'] = p
    # a mirror on its stand, and the same lump on both sides of the glass
    p = P().part(rect(5, 20, 18, 21), GOLD).part(rect(10, 17, 13, 19), GOLD).part(ell(11.5, 9, 6.6, 8.4), GOLD).fill(ell(11.5, 9, 4.8, 6.6), rgb('9fd8ee')).fill(ell(12.5, 11, 3.6, 4.4), rgb('7cc0e0')).fill(line((8, 7), (11, 4), w=1) | line((9, 9), (13, 5)), W)
    I['mirror'] = p.part(ell(2.5, 13, 1.8, 1.6), COPPER).part(ell(12.5, 12, 1.8, 1.6), COPPER, edge=False).dots(W, (2, 12), (12, 11), (20, 3), (19, 4), (21, 4), (20, 5))
    # a gear and a spanner
    p = P()
    cog = ell(9.5, 9.5, 6)
    for a in range(0, 360, 45):
        cog |= ell(9.5 + 7 * math.cos(math.radians(a)), 9.5 + 7 * math.sin(math.radians(a)), 1.5)
    p.part(cog - ell(9.5, 9.5, 2.2), COPPER)
    I['tinker'] = p.part(line((11, 21), (18, 12), w=3) | ell(18.5, 11, 3.8) - poly((18, 11), (18, 5), (23, 8)), STEEL)
    # an old boot, a toe out
    p = P().part(rect(5, 3, 13, 14) | poly((5, 12), (13, 12), (20, 15), (22, 19), (5, 19)), LEATHER).part(rect(4, 20, 22, 21), IRON).part(rect(4, 2, 14, 4), ramp('e8b070', 'c08444', '8a5a2c', '382010'))
    p.fill(line((10, 7), (13, 7)) | line((10, 10), (13, 10)) | line((11, 13), (14, 12)), CREAM[1]).part(rect(6, 9, 8, 12), RED).dots(CREAM[0], (6, 8), (8, 8), (6, 13), (8, 13))
    I['boot'] = p.part(ell(20.5, 17.5, 1.6, 1.3), SKIN)
    # the foreman: a hard round hat and a moustache
    HAIR = ramp('8a5a3a', '5c3820', '3c2412', '1c0f06')
    p = P().part(ell(11.5, 13.5, 6.6, 7.6), SKIN).part(ell(11.5, 6, 6.4, 5) & rect(0, 0, 23, 8), IRON).part(rect(2, 8, 21, 9), IRON).fill(rect(5, 7, 18, 7), RED[1])
    p.fill(rect(8, 12, 9, 13) | rect(14, 12, 15, 13), K).fill(line((7, 11), (10, 11)) | line((13, 11), (16, 11)), HAIR[2]).part(poly((4, 17), (7, 15), (11, 16), (12, 16), (16, 15), (19, 17), (16, 18), (12, 17), (11, 17), (7, 18)), HAIR, edge=False)
    I['foreman'] = p.fill(rect(10, 20, 13, 20), SKIN[2])
    # the apprentice: a flat cap, too big
    p = P().part(poly((4, 11), (3, 15), (6, 17)) | poly((19, 11), (20, 15), (17, 17)), YELLOW).part(ell(11.5, 14.5, 6.2, 6.4), SKIN).part(poly((2, 9), (4, 4), (10, 2), (17, 3), (21, 7), (20, 10), (4, 10)), BLUE).part(rect(1, 10, 13, 11), BLUE)
    p.fill(rect(11, 1, 12, 2), BLUE[2]).fill(line((9, 4), (7, 8)) | line((15, 4), (16, 8)), BLUE[2]).fill(rect(8, 14, 9, 15) | rect(14, 14, 15, 15), K).dots(W, (8, 14), (14, 14)).fill(line((9, 18), (11, 19), (14, 18)), SKIN[3])
    I['apprentice'] = p.dots(SKIN[2], (7, 17), (16, 17), (17, 16), (6, 16))
    return {k: v.image() for k, v in I.items()}


# ---------------------------------------------------------------- the timbers round the wall, and the mine behind it
def timbers():
    """36 x 36, cut in nine: the corners are the joints, the sides repeat."""
    im = Image.new('RGBA', (36, 36), (0, 0, 0, 0))
    r = [WOOD[3], WOOD[2], WOOD[1], WOOD[0], rgb('d7a874')]
    rnd = random.Random('timber')
    gr = noise(rnd, 6, 2)

    def beam(x0, y0, w, h, along):
        for y in range(h):
            for x in range(w):
                a, b = (x, y) if along else (y, x)
                n = h if along else w
                t = 1 + int(gr(a % 12, b) * 2.6)
                c = 0 if b in (0, n - 1) else min(4, t + 1) if b == 1 else max(1, t - 1) if b == n - 2 else t
                im.putpixel((x0 + x, y0 + y), r[c])
    beam(1, 0, 10, 36, False)
    beam(25, 0, 10, 36, False)
    beam(0, 1, 36, 10, True)
    beam(0, 25, 36, 10, True)
    for x in (2, 26):   # iron at the joints
        for y in (2, 26):
            for q in range(8):
                for p in range(8):
                    im.putpixel((x + p, y + q), IRON[3] if p in (0, 7) or q in (0, 7) else IRON[0] if q == 1 or p == 1 else IRON[1])
            for q in (2, 5):
                im.putpixel((x + 3, y + q), rgb('c8d0dc'))
                im.putpixel((x + 4, y + q), IRON[3])
    return im


def backdrop(layer):
    """The mine behind everything: the layer's own rock, dark, 48 x 48 and joined on every side."""
    rnd = random.Random('back%d' % layer)
    f = face(layer, rnd, 48, True)
    d = ROCK[layer][1]
    im = Image.new('RGBA', (48, 48))
    for y in range(48):
        for x in range(48):
            im.putpixel((x, y), d[max(0, min(3, int(f(x, y) * 4)))])
    return im


# ---------------------------------------------------------------- the sheet
def cells():
    rows = []
    for l in range(4):
        row = []
        for v in range(4):
            b = rock(l, v)
            row += [b] + [crumble(b, l, v, s) for s in (1, 2, 3)]
        rows.append(row)
    rows.append([hollow(l, v) for l in range(4) for v in range(4)])
    rows.append([hard(v) for v in range(4)] + [hard(v, True) for v in range(4)] + [pillar(v) for v in range(4)] + [water(v) for v in range(2)] + [rubble(v) for v in range(2)])
    ic = icons()
    names = list(ic)
    for k in range(0, len(names), COLS):
        rows.append([ic[n] for n in names[k:k + COLS]])
    return rows, names, ic


def look(out, ic, a=0, b=999):
    z, per = 6, 8
    flat = list(ic.items())[a:b] + ([('water', water(0)), ('water', water(1)), ('rubble', rubble(0)), ('rubble', rubble(1))] if b > len(ic) else [])
    im = Image.new('RGB', (per * (N * z + 12), ((len(flat) + per - 1) // per) * (N * z + 24)), (42, 28, 17))
    d = ImageDraw.Draw(im)
    for i, (n, p) in enumerate(flat):
        x, y = (i % per) * (N * z + 12) + 6, (i // per) * (N * z + 24) + 4
        big = p.resize((N * z, N * z), Image.NEAREST)
        im.paste(big, (x, y), big)
        d.text((x + 4, y + N * z + 2), n, fill=(255, 255, 255))
    im.save(out)


def save(im, name):
    cols = im.getcolors(1 << 24)
    if len(cols) <= 256:   # few enough colours for a palette, which keeps every one exactly
        pal, at = [], {}
        for _, c in cols:
            at[c] = len(pal)
            pal.append(c)
        q = Image.new('P', im.size)
        q.putpalette([v for c in pal for v in c[:3]])
        q.putdata([at[c] for c in im.getdata()])
        q.info['transparency'] = bytes(c[3] for c in pal)
        im = q
    path = os.path.join(OUT, name)
    im.save(path, optimize=True, **({'transparency': im.info['transparency']} if im.mode == 'P' else {}))
    print('%s %dx%d, %d colours, %d KB' % (name, im.width, im.height, len(cols), os.path.getsize(path) // 1024))


def main():
    rows, names, ic = cells()
    if len(sys.argv) > 2 and sys.argv[1] == '--look':
        return look(sys.argv[2], ic, *(int(v) for v in sys.argv[3:5]))
    os.makedirs(OUT, exist_ok=True)
    c = (N + 2) * UP
    sheet = Image.new('RGBA', (COLS * c, len(rows) * c), (0, 0, 0, 0))
    for j, row in enumerate(rows):
        for i, p in enumerate(row):
            b = Image.new('RGBA', (N + 2, N + 2), (0, 0, 0, 0))
            for y in range(N + 2):
                for x in range(N + 2):
                    b.putpixel((x, y), p.getpixel((min(N - 1, max(0, x - 1)), min(N - 1, max(0, y - 1)))))
            sheet.paste(b.resize((c, c), Image.NEAREST), (i * c, j * c))
    save(sheet, 'deepvein.png')
    icon = rock(0, 0).copy()
    icon.alpha_composite(ic['gem_ore'].image() if hasattr(ic['gem_ore'], 'image') else ic['gem_ore'])
    save(icon.resize((N * UP, N * UP), Image.NEAREST), 'icon.png')   # the page's own icon
    os.makedirs(os.path.join(OUT, 'icons'), exist_ok=True)   # each by itself, for the wiki's search box
    alone = dict(ic, open=rows[4][0], hard=rows[5][0], pillar=rows[5][8], water=rows[5][12], rubble=rows[5][14], **{'layer%d' % (l + 1): rows[l][0] for l in range(4)})
    for n, p in alone.items():
        save(p.resize((N * 2, N * 2), Image.NEAREST), 'icons/%s.png' % n)
    t = timbers()
    save(t.resize((t.width * UP, t.height * UP), Image.NEAREST), 'timbers.png')
    for l in range(4):
        save(backdrop(l), 'mine%d.png' % (l + 1))
    at = ', '.join('%s: [%d, %d]' % (n, i % COLS, 6 + i // COLS) for i, n in enumerate(names))
    js = os.path.join(os.path.dirname(OUT), 'js', 'art.js')
    with open(js, 'w', encoding='utf-8', newline='\r\n') as f:
        f.write('// art.js — where each picture is on deepvein/art/deepvein.png. Made by tools/deepvein_art.py: do not edit by hand.\n'
                '// Rows 0-3: the rock of the four layers, 4 kinds each, and its 3 steps of coming down. Row 4: the hollows. Row 5: hard rock, cracked, pillars, 2 of water, 2 of rubble.\n'
                'export const COLS = %d, ROWS = %d;\nexport const PICS = { %s };\n' % (COLS, len(rows), at))


if __name__ == '__main__':
    main()
