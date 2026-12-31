"""AlolaUltraDesert: the world of towers of rock: somebody cut doors and windows into them, and nobody looks out."""
import math

from build import Layer
from canvas import Canvas
from grounds import cut_corner, depth, letter
from gymkit import ellipse, line
from jungle import mirrored
from worlds import earth, holes, lay_sky, leaves, RIFT, sky, stone, water, world

GROUND = 'fcf0d4 ecd8b4 d4b88c'
SKY = 'ffffff f8f8f4 f0ece4 e4d8cc d8c4b4 c8ac9c b89488 fff8e8 f4e4c8 a87c74 ecd8b4 d4b88c fcf0d4 dccfc4 946860'.split()
S = {' ': 0, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, 'a': 8, 'b': 9, 'e': 10, 'g': 11, 'h': 12, 'i': 13, 'c': 14, 'E': 15}
ROCK = '3c2028 fce4c0 f0c094 dc9468 bc6c4c 944c3c 6c3434 e8785c b84840 fff8e8 1c1428 443454 f8d878 d4b88c ecd8b4'.split()
R = {' ': 0, 'K': 1, '1': 2, '2': 3, '3': 4, '4': 5, '5': 6, '6': 7, 'r': 8, 'q': 9, '*': 10, 'k': 11, 'v': 12, 'y': 13, 'g': 14, 's': 15}


def window(c, cx, y, lit=False, w=5, h=8):
    """a round-headed window cut into the rock"""
    c.rect(cx - w // 2 - 1, y + 1, cx + w // 2 + 1, y + h, '5').rect(cx - w // 2 - 1, y + h, cx + w // 2 + 1, y + h, '1')
    c.rect(cx - w // 2, y + 1, cx + w // 2, y + h - 1, 'y' if lit else 'k').h_line(cx - w // 2 + 1, cx + w // 2 - 1, y, 'k')
    c.v_line(cx - w // 2, y + 2, y + h - 1, 'v')


def tower(wide, high, seed=0, door=True, cap=True):
    """a tower the wind has left: bands of hard and soft rock, a slab on its top, windows, a door on the ground"""
    w, h = wide * 16, high * 16
    c = Canvas(w, h, R)
    cx = w / 2 - .5
    for y in range(3, h):
        t = y / h
        band = math.sin(y * .30 + seed) + .5 * math.sin(y * .13 + seed * 2)
        half = w * (.30 + .13 * t) + band * 2.2
        if cap and y < h * .11:
            half = w * .46 * math.sqrt(max(0, 1 - ((y - h * .06) / (h * .062)) ** 2))
        if y > h - 8:
            half += (y - h + 8) * .7
        half = min(half, w / 2 - 1)
        for x in range(w):
            u = (x - cx) / half if half > 1 else 9
            if abs(u) > 1:
                continue
            step = u * 2.4 + (.7 if band > .7 else -.5 if band < -.6 else 0)
            v = '1' if step < -1.9 else '2' if step < -.7 else '3' if step < .7 else '4' if step < 1.9 else '5'
            stripe = (y + int(2 * math.sin(x * .16 + seed))) % 38
            if stripe in (0, 1, 2) and not (cap and y < h * .13):
                v = 'r' if u < .1 else 'q'
            if cap and h * .11 < y < h * .11 + 5:
                v = '5' if u > -.4 else '4'
            if (x * 7 + y * 3) % 41 == 0 and -.7 < u < .8:
                v = '4' if v in '23' else '5'
            c.dot(x, y, v)
    c.outline('K')
    k = int(cx)
    rows = range(int(h * .17), h - (38 if door else 14), 20)
    for n, y in enumerate(rows):
        spread = int(w * .17)
        if wide > 2:
            window(c, k - spread, y, (n * 3 + seed) % 5 == 1)
            window(c, k + spread, y + 3, (n * 2 + seed) % 5 == 3)
        else:
            window(c, k - 1 + (3 if n % 2 else -3), y, (n + seed) % 4 == 1)
    if door:
        x0 = wide // 2 * 16 + (0 if wide % 2 else -8)
        c.rect(x0 - 1, h - 24, x0 + 16, h - 1, '5').rect(x0, h - 25, x0 + 15, h - 25, '1').rect(x0 + 1, h - 23, x0 + 14, h - 1, 'k')
        c.v_line(x0 + 1, h - 22, h - 1, 'v').v_line(x0 + 2, h - 22, h - 1, 'v').rect(x0 + 2, h - 4, x0 + 13, h - 3, '5').rect(x0 + 2, h - 2, x0 + 13, h - 1, '3')
        c.h_line(x0 + 1, x0 + 14, h - 24, '2').dot(x0 - 1, h - 24, 'K').dot(x0 + 16, h - 24, 'K')
    return c


def far_towers(wide):
    """towers far off in the white haze; the lowest row on the horizon"""
    c = Canvas(wide * 16, 64, S)
    x = 6
    n = 0
    while x < wide * 16 - 12:
        h, w = (44, 20, 34, 56, 26, 38, 16)[n % 7], (13, 8, 10, 15, 9, 11, 7)[n % 7]
        for y in range(56 - h, 60):
            half = w / 2 * (.72 + .28 * (y - 56 + h) / h) + .8 * math.sin(y * .5 + n)
            if y - (56 - h) < 4:
                half = w / 2 + 1
            for i in range(-9, 10):
                if abs(i) <= half:
                    c.dot(x + i, y, '6' if i > half * .3 else '4' if i < -half * .4 else '5')
        for y in range(56 - h + 8, 50, 9):
            c.rect(x - 1, y, x, y + 2, 'c')
        x += w + (9, 4, 12, 7, 5)[n % 5]
        n += 1
    return c


def ripples(x, y, near):
    """sand the wind has combed"""
    if cut_corner(x, y, near, 7):
        return None
    d, _ = depth(x, y, near)
    if d < (2, 3, 3, 2, 1, 1, 2, 2)[(x if d % 2 else y) % 8]:
        return None
    v = (y + round(1.6 * math.sin(x * math.pi / 8))) % 8
    return {0: '*', 1: 's', 2: 's', 5: 'g'}.get(v, 's') if near & 5 == 5 or 2 < y < 13 else 's'


def buried():
    """the head of a tower that has sunk into the sand, three wide and three high"""
    c = Canvas(48, 48, R)
    t = tower(3, 7, 2, door=False)
    for y in range(40):
        for x in range(48):
            sx = x - (40 - y) // 5 + 4
            if 0 <= sx < 48 and t.px[y][sx]:
                c.px[y + 4][x] = t.px[y][sx]
    for x in range(48):
        top = 41 + round(1.8 * math.sin(x * .3))
        c.v_line(x, top, 47, 0)
        if 3 < x < 45 and c.get(x, top - 1):
            c.dot(x, top, 'g')
    return c


def white(x, y):
    return 'a' if y % 16 == 6 and 3 < x % 16 < 13 else '2' if y % 16 < 12 else '1'


def edge(x, y):
    return '2' if y < 4 else '3' if y < 8 else '8' if False else 'i' if y < 11 else 'g' if y < 12 + (x // 3) % 2 else 'e'


def make(general):
    s = world('UltraDesert', general, leaves('e8dca0 c0b070 907c50 5c4838', GROUND, 'a88c60', bark='c89068 7c4c40 a0684c 44282c'), stone('fce4c0 f0c094 dc9468 bc6c4c 944c3c 6c3434 3c2028', GROUND),
              water('ffffff fff8e8 fcf0d4 d4b88c a87c74', GROUND), earth('f4dcb0 dcb888 c09464 946848', GROUND), {'sky': SKY, 'rock': ROCK, 'rift': RIFT},
              letters=('.', ',', 's', 'C', 'm', 'S', 'v', '<', '>'))
    sky(s, 'sky', S, edge, white)
    lay_sky(s, 'far towers', far_towers(8), 'sky')
    lay_sky(s, 'far towers, turned', mirrored(far_towers(8)), 'sky')
    s.letters['b'] = letter(s, 'sand combed by the wind, walked on', 'rock', R, ripples)
    for name, w, h, seed in (('tower of rock', 5, 11, 0), ('slim tower of rock', 3, 8, 2), ('low tower of rock', 3, 5, 4)):
        s.thing(name, [Layer(tower(w, h, seed), 'rock')], 2, on=True, note='solid but for its two upper rows; the door does not open')
    s.thing('sunken tower', [Layer(buried(), 'rock')], 1, on=True)
    holes(s, ('lawn', 'road'))
    return s, NOTE


NOTE = 'White sky, bare sand, towers of rock with doors nobody opens. k is the sky, "far towers" and "far towers, turned" 8x4 stand on its lowest row. b is combed sand. There is no water letter here. Stand the towers in groups of unequal height.'
