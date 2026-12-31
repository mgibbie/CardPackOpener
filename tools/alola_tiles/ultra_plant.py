"""AlolaUltraPlant: the world of growths that carry current: pylons and cables that have grown on black ground under a violet sky with lightning."""
import math

from build import Layer
from canvas import Canvas
from grounds import cut_corner, depth, letter
from gymkit import ellipse, line, polygon
from worlds import earth, holes, lay_sky, leaves, RIFT, sky, stone, water, world

GROUND = '56546c 403e54 2e2c40'
SKY = '1c1438 2c1c54 442874 603c9c 8458c0 b088e0 ffffff ccecff 88c8fc 241c34 181424 fcf0a0 38305c 56546c 403e54'.split()
S = {' ': 0, 'k': 1, 'n': 2, 'v': 3, 'V': 4, 'p': 5, 'l': 6, '*': 7, 'a': 8, 'b': 9, 'g': 10, 'G': 11, 'y': 12, 'm': 13, 'h': 14, 'e': 15}
WIRE = '14101c 2c2838 4a4660 747090 a8a8c4 e4e8f8 ffffff fce860 e8a020 6cdcfc 2c84d8 e84858 8c2040 7ce088 2c8060'.split()
C = {' ': 0, 'K': 1, 'd': 2, 'D': 3, 'm': 4, 'l': 5, 'L': 6, '*': 7, 'y': 8, 'o': 9, 'c': 10, 'b': 11, 'r': 12, 'R': 13, 'g': 14, 'G': 15}


def cable(c, points, r, tones='dDml', edge='K'):
    """a cable through points, lit along its upper left side"""
    pts = curve(points)
    for a, b in zip(pts, pts[1:]):
        line(c, *a, *b, r + 1, edge)
    for a, b in zip(pts, pts[1:]):
        line(c, *a, *b, r, tones[1])
    if r >= 1:
        for a, b in zip(pts, pts[1:]):
            line(c, a[0] - r * .3, a[1] - r * .3, b[0] - r * .3, b[1] - r * .3, r * .55, tones[2])
            line(c, a[0] - r * .5, a[1] - r * .5, b[0] - r * .5, b[1] - r * .5, max(.4, r * .2), tones[3])


def curve(p, n=9):
    """a soft line through the points"""
    p = [p[0]] + list(p) + [p[-1]]
    out = []
    for i in range(1, len(p) - 2):
        for k in range(n):
            t = k / n
            out.append(tuple(.5 * (2 * p[i][j] + (p[i + 1][j] - p[i - 1][j]) * t + (2 * p[i - 1][j] - 5 * p[i][j] + 4 * p[i + 1][j] - p[i + 2][j]) * t * t + (3 * p[i][j] - p[i - 1][j] - 3 * p[i + 1][j] + p[i + 2][j]) * t ** 3) for j in (0, 1)))
    return out + [p[-1]]


def plug(c, x, y, colour='c', dark='b'):
    """a bud: a socket that glows, hanging from a cable"""
    c.rect(x - 3, y, x + 3, y + 6, 'K').rect(x - 2, y + 1, x + 2, y + 5, dark).rect(x - 2, y + 1, x, y + 4, colour).dot(x - 2, y + 1, '*')
    c.v_line(x - 1, y + 7, y + 8, 'L').v_line(x + 1, y + 7, y + 8, 'l')


def cup(c, x, y, w=5):
    """an insulator of three plates"""
    for k in range(3):
        c.h_line(x - w + k, x + w - k, y + k * 3, 'K').h_line(x - w + k, x + w - k, y + k * 3 + 1, 'l').h_line(x - w + k + 1, x, y + k * 3 + 1, '*').h_line(x - w + k, x + w - k, y + k * 3 + 2, 'm')


def pylon():
    """a pylon that has grown: a trunk of cables twisted together, three pairs of arms, insulators and glowing buds; six wide, eleven high"""
    c = Canvas(96, 176, C)
    cx = 47.5
    for y in range(8, 172):
        t = (y - 8) / 164
        half = 3 + 9 * t ** 1.5 + (0 if y < 160 else (y - 160) * .8)
        for x in range(int(cx - half - 1), int(cx + half + 2)):
            u = (x - cx) / half
            if abs(u) > 1:
                continue
            f = (u * 1.5 + y * .055 + .5 * math.sin(y * .05)) % 1
            v = 'K' if f < .1 else 'L' if f < .24 and u < .3 else 'l' if f < .4 else 'm' if f < .7 else 'D'
            if u > .55 and v != 'K':
                v = {'L': 'l', 'l': 'm', 'm': 'D', 'D': 'd'}[v]
            c.dot(x, y, v)
    for x0, side in ((cx - 9, -1), (cx + 9, 1)):         # roots
        cable(c, [(x0, 158), (x0 + side * 12, 166), (x0 + side * 22, 172), (x0 + side * 34, 171)], 2.4)
        cable(c, [(x0 - side * 4, 160), (x0 + side * 6, 171), (x0 + side * 14, 174)], 2)
    for y, n in ((26, 26), (56, 38), (92, 30)):           # arms
        for side in (-1, 1):
            cable(c, [(cx, y + 14), (cx + side * n * .5, y + 4), (cx + side * n, y)], 2.6 if n > 30 else 2)
            cable(c, [(cx, y - 8), (cx + side * n * .5, y - 1), (cx + side * n, y)], 1.2)
            for k in (.55, 1):
                x = round(cx + side * n * k)
                cup(c, x, y + (3 if k == 1 else 6))
                plug(c, x, y + (13 if k == 1 else 16), *(('c', 'b') if (n + side) % 4 < 2 else ('y', 'o')))
    ellipse(c, cx, 8, 7, 7, lambda dx, dy, d: '*' if d < .4 or dx + dy < -6 else 'c' if d < .75 else 'b')
    return c.outline('K')


def shoot():
    """a young growth, two wide and four high: a coil round a stalk, a glowing head"""
    c = Canvas(32, 64, C)
    cable(c, [(15, 62), (15, 40), (16, 16)], 2.6)
    for k in range(6):
        y = 52 - k * 6
        cable(c, [(9, y + 2), (15, y + 3), (22, y - 1)], 1.3, 'oyL*' if k % 2 else 'RrL*')
    ellipse(c, 15.5, 11, 8, 9, lambda dx, dy, d: 'K' if d > .88 else '*' if dx + dy < -5 and d < .7 else 'y' if d < .62 else 'o')
    cable(c, [(15, 58), (8, 61), (3, 62)], 1.4)
    cable(c, [(15, 58), (24, 61), (29, 62)], 1.4)
    return c.outline('K')


def tangle():
    """cables that have grown into a bush, three wide and two high"""
    c = Canvas(48, 32, C)
    for pts, r, t in (([(3, 30), (8, 12), (20, 6), (30, 14), (34, 30)], 2.2, 'dDml'), ([(12, 30), (18, 16), (30, 8), (41, 14), (45, 30)], 2.2, 'dDml'),
                      ([(8, 30), (14, 20), (24, 18), (34, 22), (38, 30)], 1.7, 'RRrL'), ([(20, 30), (23, 14), (33, 18), (28, 30)], 1.5, 'bbcL')):
        cable(c, pts, r, t)
    plug(c, 20, 3, 'c', 'b')
    plug(c, 40, 8, 'y', 'o')
    return c.outline('K')


def snake(x, y, near):
    """a cable on the ground, as wide as the hand; walked over"""
    lanes = [near & 1, near & 2, near & 4, near & 8]
    d = 99
    for on, (dx, dy) in zip(lanes, ((0, -1), (1, 0), (0, 1), (-1, 0))):
        if on:
            u, v = x - 7.5, y - 7.5
            along = u * dx + v * dy
            d = min(d, abs(u * dy) + abs(v * dx) if along >= 0 else math.hypot(u, v))
    if not any(lanes):
        d = math.hypot(x - 7.5, y - 7.5)
    elif sum(map(bool, lanes)) == 1 and max(abs(x - 7.5), abs(y - 7.5)) < 5.1:      # it ends in a socket that is bolted to the ground
        a, b = abs(x - 7.5), abs(y - 7.5)
        if max(a, b) > 4 or min(a, b) > 4:
            return 'K' if min(a, b) < 4.6 else None
        return 'y' if max(a, b) < 1 else 'K' if max(a, b) < 2 else 'l' if x < 5 or y < 5 else 'D' if x > 10 or y > 10 else 'm'
    elif sum(map(bool, lanes)) == 2 and not (lanes[0] and lanes[2] or lanes[1] and lanes[3]):
        qx, qy = 15.5 if near & 2 else -.5, 15.5 if near & 4 else -.5
        d = abs(math.hypot(x - qx, y - qy) - 8)
    lit = d if d < 3 else 9
    if d > 3.6:
        return None
    if d > 2.4:
        return 'K'
    return 'c' if d < .8 and (x + y) % 8 < 5 else 'l' if x + y * 1.01 < 15 and d > 1 else 'm' if d < 1.6 else 'D'


def bolt():
    """lightning, four wide and five high, on the sky down to the horizon"""
    c = Canvas(64, 80, S)
    main = [(30, 0), (36, 14), (27, 22), (39, 38), (31, 46), (41, 62), (38, 75)]
    side = [[(27, 22), (16, 30), (18, 40), (7, 50)], [(39, 38), (50, 44), (49, 54), (59, 62)], [(41, 62), (30, 68), (24, 75)]]
    for r, v in ((3.4, 'V'), (2, 'p'), (1.1, 'b'), (.6, '*')):
        for pts in [main] + side:
            thin = 0 if pts is main else .5
            for a, b in zip(pts, pts[1:]):
                line(c, *a, *b, max(.4, r - thin), v)
    return c


def far_growths(wide=8):
    """pylons and masts far off, dark against the light of the sky, one with sparks"""
    w = wide * 16
    c = Canvas(w, 48, S)
    for n, (x, h) in enumerate(((10, 24), (28, 34), (45, 18), (64, 41), (84, 26), (100, 36), (118, 20))):
        for y in range(44 - h, 46):
            half = 1 + (y - 44 + h) / h * 2.4
            c.rect(round(x - half), y, round(x + half), y, 'G').dot(round(x - half), y, 'm')
        for k, y in enumerate(range(44 - h + 5, 40, 9)):
            m = 5 + (k + n) % 3 * 2
            c.h_line(x - m, x + m, y, 'G').dot(x - m, y + 1, 'b' if (n + k) % 2 else 'y').dot(x + m, y + 1, 'y' if (n + k) % 2 else 'b')
            c.dot(x - m, y - 1, 'G').dot(x + m, y - 1, 'G')
        c.dot(x, 44 - h - 1, '*')
    for x in range(w):                                    # wires between them
        for (a, ha), (b, hb) in (((10, 24), (28, 34)), ((28, 34), (64, 41)), ((64, 41), (100, 36)), ((100, 36), (118, 20))):
            if a < x < b:
                t = (x - a) / (b - a)
                c.dot(x, round(44 - ha + 5 + (ha - hb) * t + 6 * math.sin(math.pi * t)), 'G')
    return c


def storm(x, y):
    x, y = x % 16, y % 16
    a = y + round(1.4 * math.sin(x * math.pi / 8))
    return 'v' if a in (3, 4, 5) else 'V' if a == 2 and 3 < x < 13 else 'k' if a in (11, 12) else 'n'


def glow(x, y):
    x %= 16
    top = 12 + (0, 0, 1, 1, 0, -1, -1, 0, 0, 1, 1, 0, 0, -1, 0, 0)[x]
    return 'G' if y > top else 'g' if y == top else 'v' if y < 3 else 'V' if y < 6 else 'p' if y < 9 else 'l'


def scorched(x, y, near):
    """ground the lightning has struck: cracks that glow"""
    if cut_corner(x, y, near, 7):
        return None
    d, _ = depth(x, y, near)
    if d < (2, 3, 2, 1, 1, 2, 3, 3)[(x + y) % 8]:
        return None
    x, y = x % 16, y % 16
    crack = {(k, (6, 6, 5, 4, 4, 5, 6, 7, 8, 8, 9, 9, 8, 7, 7, 6)[k]) for k in range(16)} | {(7 + (k in (9, 10, 11)), k) for k in range(8, 14)} | {(3, k) for k in range(1, 4)}
    return ('c' if (x + y) % 5 else '*') if (x, y) in crack else 'b' if (x, y - 1) in crack else 'd'


def make(general):
    s = world('UltraPlant', general, leaves('7ce0f8 3c98d0 2c5c98 242c58', GROUND, '6cc4e0', bark='8c88a8 3c3850 605c7c 1c1828', bloom='fce860 e8a020 a85c10'), stone('9490b0 747094 585478 444060 343050 26223c 181424', GROUND),
              water('ffffff a0f0ff 48a8e8 2858a8 1c2c60', GROUND), earth('8480a0 6c6888 545070 383450', GROUND), {'sky': SKY, 'wire': WIRE, 'rift': RIFT},
              letters=('.', ',', 's', 'w', 'C', 'm', 'S', 'v', '<', '>'))
    sky(s, 'sky', S, glow, storm)
    lay_sky(s, 'lightning', bolt(), 'sky')
    lay_sky(s, 'far growths', far_growths(), 'sky')
    s.letters['l'] = letter(s, 'a live cable along the ground, one tile wide, walked over', 'wire', C, snake, thin=True)
    s.letters['b'] = letter(s, 'ground the lightning has struck, walked on', 'wire', C, scorched)
    s.thing('grown pylon', [Layer(pylon(), 'wire')], 2, on=True, note='solid but for its two upper rows')
    s.thing('young growth', [Layer(shoot(), 'wire')], 2, on=True)
    s.thing('tangle of cables', [Layer(tangle(), 'wire')], 1, on=True)
    holes(s, ('lawn', 'road'))
    return s, NOTE


NOTE = 'A violet storm over grown wire. k is the storm, "lightning" 4x5 and "far growths" 8x3 lie in it. l is a live cable, one tile wide, walked over; lead it from pylon to pylon. b is scorched ground.'
