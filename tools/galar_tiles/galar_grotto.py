"""Natural caves: a pillar as thick as a house, mushrooms with a spiral on the cap, a hole full of sky, rapids, a mouth into daylight. No set."""
import math

from build import Layer
from canvas import Canvas
from galar_caves import D, DAY, RAMP
from galar_soft import grain, past
from galar_things import DEN
from grounds import tile
from gymkit import ellipse, line

RIVER = ['2c2024'] + DAY[1:4] + '50a4d8 3c88c0 2c6ca4 1c4c80'.split() + DAY[8:]
SUNLIT = RIVER[:8] + '8cd4f8 b4e8ff e4f8ff'.split() + RIVER[11:]                         # daylight on the river: letter U
FLUTES = '6431122332212334455322334432345554345566554566'       # the pillar's folds from left to right, two pixels each


def pillar(w=128, h=160):
    """One pillar that carries the roof: its head spreads and is lost in the dark, folds of dripstone run down its shaft, its foot has toes.
    Eight wide, ten high."""
    c = Canvas(w, h, RAMP)
    cx, waist, foot, base = w / 2 - .5, 47, h - 40, h - 6
    for y in range(base + 1):
        v = max(0, y - foot) / (base - foot)
        head = max(0, 1 - y / 30)
        for x in range(w):
            r = waist + 15 * v ** 2 + 14 * head ** 2 + 1.1 * math.sin(y * math.pi / 8 + (0 if x < cx else 2)) * (1 - v)
            u = (x - cx) / r
            toe = 5 * abs(math.sin(u * 7 + .5)) ** .7                             # the foot ends in round toes
            if y < 13 * abs(u) ** 2.5 + 3 * grain(x, y) or abs(u) > 1 or y > base - 9 * abs(u) ** 4 - 5 + toe:
                continue
            sway = math.sin(y * math.pi / 8 + (x // 14) * 2.1) * .5 * (1 - v)
            k = (u + 1) / 2 * (len(FLUTES) - 1) + sway
            t = int(FLUTES[max(0, min(len(FLUTES) - 1, round(k)))])
            j = (y + (x // 14) * 5) % 16                                         # the beds of stone: a dark joint, a light lip under it
            if y < base - 14 and x // 14 % 2 == 0:
                t = min(6, t + 1) if j == 9 else max(1, t - 1) if j in (10, 11) else t
            if v > .45 and abs(math.sin(u * 7 + .5)) < .22 * v:
                t = min(6, t + 2)
            t += round(max(0, 1 - y / 44) ** 1.3 * 6.5 + grain(x % 8, y) * .8)                # the head is lost in the roof's dark, step by step
            c.dot(x, y, str(min(7, t)))
    for x in range(w):
        for y in range(24, h):
            if c.get(x, y) and any(not c.get(a, b) for a, b in ((x - 1, y), (x + 1, y), (x, min(h - 1, y + 1)))):
                c.dot(x, y, '7')
    return c


def arch(x, y, cx, foot, w, h):
    """how deep a pixel lies in a wide round arch with a rough edge"""
    t = max(0, foot - y) / h
    if t >= 1:
        return -1
    half = w * (1 - t ** 2.4) ** .5 + 1.4 * math.sin(y / 2.7 + (x > cx) * 2) + math.sin(y / 1.4)
    return min(half - abs(x - cx), h * (1 - (abs(x - cx) / (w + 1)) ** 3) - (foot - y) + 1.2 * math.sin(x / 2.6) if abs(x - cx) < w else -1)


def cap(c, cx, cy, rx, ry, stem):
    """one mushroom: a fat stem, a round red cap with a pale spiral wound over it"""
    s = max(2, rx * .34)
    for y in range(int(cy), int(cy + ry * .55 + stem) + 1):
        for x in range(round(cx - s), round(cx + s) + 1):
            u = (x - cx) / s
            c.dot(x, y, '*' if u < 0 else '1' if u < .6 else 'a')
    lo = cy + ry * .55
    for y in range(int(cy - ry), int(lo) + 1):
        q = max(0, 1 - ((y - cy) / ry) ** 2) if y < cy else 1 - ((y - cy) / (ry * .62)) ** 2 * .35
        r = rx * math.sqrt(max(0, q))
        for x in range(round(cx - r), round(cx + r) + 1):
            u = (x - cx) / rx
            f = u * .7 + (y - cy) / ry * .8
            c.dot(x, y, '2' if f < -.75 else '3' if f < .55 else '4')
    px = None
    for k in range(90):                                                         # the spiral, seen a little from above
        g, r = k / 90 * 4.4 * math.pi + 2.2, k / 90
        x, y = cx + math.cos(g) * r * rx * .82, cy - ry * .24 + math.sin(g) * r * ry * .66
        if px and y < lo - 2:
            line(c, *px, x, y, .5 if rx < 9 else .8, '1' if x < cx + rx * .4 else 'a')
        px = x, y


def mushrooms(size='great'):
    """`great`: three on one foot, 3 x 3; `small`: a pair, one tile"""
    if size == 'great':
        c = Canvas(48, 48, DEN)
        cap(c, 11, 28, 9, 9, 10), cap(c, 38, 31, 8, 8, 8), cap(c, 24, 18, 15, 15, 20)
    else:
        c = Canvas(16, 16, DEN)
        cap(c, 11, 9, 4, 4, 3), cap(c, 5, 7, 4.6, 5, 5)
    return c.outline('K')


def sky(w=96, h=80):
    """a hole in the rock full of sky, with a cloud and the far sea in it: six wide and five high; one goes out through the middle of its foot"""
    c = Canvas(w, h, D)
    cx, foot = w / 2 - .5, h - 1
    d = lambda x, y: arch(x, y, cx, foot, w * .45, h - 6)

    def inside(x, y):
        q = d(x, y)
        if q < 2:
            return 'K'
        if q < 5:
            return 'f' if x > cx else 'e'
        cloud = max(1 - ((x - a) / r) ** 2 - ((y - b) / (r * .62)) ** 2 for a, b, r in ((30, 38, 10), (41, 32, 13), (53, 37, 11), (62, 41, 7)))
        if cloud > 0 and y < 43:
            return '*' if y < 39 else 'a'
        if y > foot - 9:
            return 'S' if y > foot - 7 else 's'                                # the sill in the sun
        if y > foot - 17:
            return 'c' if (x + y) % 8 < 3 and y % 3 == 0 else 'd'            # sea
        return 'a' if y > foot - 26 else 'b' if y > foot - 44 else 'c'
    return c.fill(lambda x, y: d(x, y) >= 0, inside)


def day_mouth():
    """a low mouth with the lawn's light behind it"""
    c = Canvas(48, 48, D)
    d = lambda x, y: arch(min(x, 47 - x), y, 23.5, 47, 20, 38)
    return c.fill(lambda x, y: d(x, y) >= 0, lambda x, y: 'K' if d(x, y) < 2 else 'f' if d(x, y) < 3.6 else 's' if y > 40 else 'b' if d(x, y) < 7 else 'a' if d(x, y) < 11 else '*')


# eight tiles of white water, each whole in itself: crests (middle, top, half width), stones (x, y, half width), streaks (x, from, long)
FALLS = ((((7, 3, 7), (12, 10, 3)), (), ((3, 10, 4), (14, 1, 6))),
         (((8, 7, 8), (4, 1, 3)), (), ((13, 1, 5), (10, 13, 3))),
         (((12, 1, 4), (13, 11, 3)), ((5, 7, 5),), ((10, 8, 4),)),
         (((5, 10, 5),), ((11, 5, 4),), ((3, 1, 6), (6, 3, 4))),
         (((5, 9, 5), (10, 2, 6)), (), ((2, 1, 6), (14, 8, 6))),
         (((5, 5, 5),), (), ((12, 1, 8), (14, 6, 6), (9, 10, 5))),
         ((), (), ((3, 2, 7), (8, 6, 8), (12, 0, 5))),
         (((10, 11, 6), (4, 4, 4)), (), ((13, 2, 6),)))


def rapids(which):
    """a pixel of tile `which` of a river that falls over its stones"""
    crests, stones, streaks = FALLS[which]

    def colour(x, y, near):
        for sx, sy, r in stones:
            u, v = (x - sx) / r, (y - sy) / (r * .8)
            q = math.hypot(u, v)
            if q <= 1:
                return 'K' if q > .8 and v > -.2 else 't' if u + v < -.3 else 'T'
            if q <= 1.5 and v < .4 or abs(u) < 1.3 and 0 < v < 1.7 and (x + y) % 3:
                return '*' if v < .2 or abs(u) > .7 else 'a'
        for cx, cy, r in crests:
            u = abs(x - cx) / r
            if u < 1:
                top = cy + round(2 * u * u)
                if top <= y < top + 2 + (u < .5):
                    return '*'
                if y == top + 2 + (u < .5):
                    return 'a'
                if top + 3 <= y < top + 6 - 3 * u and (x + cx) % 3:
                    return 'b'
                if y == top - 1:
                    return 'e'                                                  # the dark lip before the fall
        for a, b, n in streaks:
            if x == a and b <= y < b + n:
                return 'b' if y < b + n - 2 else 'd'
            if x == a + 1 and b < y < b + n + 1:
                return 'd'
        return 'd' if (x + 2 * y) % 16 in (0, 1) and x % 8 < 5 else 'c'
    return colour


def rapid(s, c='f', bank='day'):
    """the letter f, rapids inside u: it has no rim, the white water simply begins"""
    m = [s.ground_tile([Layer(tile(255, rapids(k), D), bank)], 0x10, 'glow') for k in range(8)]
    rows = ((0, 6, 1, 4, 5), (5, 2, 7, 6, 3), (1, 4, 6, 0, 7), (6, 3, 5, 2, 4))
    s.letters[c] = {'name': 'rapids, white water inside u, surfed over', 'carpet': [[m[k] for k in r] for r in rows], 'level': 1}
    s.letters['u']['joins'] += c


def river_mouth():
    """the arch the river comes in by, daylight behind it and white water on its sill: six wide, three high"""
    c = Canvas(96, 48, D)
    d = lambda x, y: arch(x, y, 47.5, 47, 42, 40)

    def inside(x, y):
        x = min(x, 95 - x)
        q = d(x, y)
        if q < 2:
            return 'K'
        if q < 4:
            return 'f'
        if y > 34:
            return '*' if y > 41 and (x * 3 + y * 5) % 11 < 7 else 'a' if (x + 2 * y) % 9 < 4 else 'b'
        return '*' if past(q, 13, 5, x, y) else 'a' if past(q, 8, 4, x, y) else 'b'
    return c.fill(lambda x, y: d(min(x, 95 - x), y) >= 0, inside)


def river_rock():
    """a wet rock the river breaks on, white water round its foot"""
    from galar_caves import boulder
    c = Canvas(32, 32, RAMP).paste(boulder(30, 28, cracks=False, seed=2), 1, 0)
    for x in range(32):
        col = [y for y in range(32) if c.get(x, y) not in (0, None)]
        if col and max(col) > 14:
            y = max(col) + 1
            for k, a in ((-1, '*'), (0, '*'), (1, 'g')):
                if (x + 2 * k) % 7 < 5:
                    c.dot(x, min(31, y + k), a)
    return c
