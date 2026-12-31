"""The gorges of the highlands: the needle of rock, the bridge of stone over the loud river, the stones in rows, the disc over the sky."""
import math

from canvas import Canvas
from hisui import ROCK, SEA

BEDS = (6, 5, 8, 4, 7, 9, 5, 8, 6, 10, 5, 7, 9, 6, 8, 5, 9, 7)          # how thick the beds of the needle are
OUT = (0, 2, -1, 1, 3, 0, 2, -2, 1, 3, 0, -1, 2, 1, 3, 0, 1, 2)          # and how far each stands out


def needle(w=5, h=8):
    """A needle of rock: split stone in slanting beds, its tip leaning to the left, a waist under the head: lit on the left, dark on the right, rubble at
    its foot"""
    W, H = w * 16, h * 16
    c = Canvas(W, H, ROCK)
    foot = H - 9
    ends = [0]
    while ends[-1] < H + 30:
        ends.append(ends[-1] + BEDS[len(ends) % len(BEDS)] + 4)
    for y in range(2, foot):
        t = (y - 2) / (foot - 2)
        half = 1 + 12.5 * min(1, t / .24) ** .8 - 4.5 * math.sin(min(1, max(0, (t - .22) / .42)) * math.pi) + 24 * max(0, t - .55) ** 1.4
        mid = W / 2 - 5 * max(0, 1 - t / .3) + math.sin(t * 5.2) * 2.6
        jag = lambda s: OUT[((y + 3 * (s > 0)) // 5 * 7 + (s > 0) * 5) % len(OUT)] * min(1, t * 5) * .8
        a, b = round(mid - half - jag(-1)), round(mid + half + jag(1))
        ridge = mid + half * .10 + math.sin(y / 6) * 1.6 + OUT[(y // 7) % len(OUT)] * .5
        for x in range(a, b + 1):
            z = y + 8 + (x - mid) * .34 + math.sin(x / 5) * .8
            n = next(i for i, e in enumerate(ends) if e > z)
            q, thick = z - ends[n - 1], ends[n] - ends[n - 1]
            split = (x * 1. - mid + n * 5) % 13 < 1.1 and q > 2 and thick > 9
            if x in (a, b) or y == 2:
                k = 'K'
            elif x < ridge:
                k = 'a' if q < 1.2 else 'd' if q > thick - 1.3 or split else 'b' if x < a + half * .45 else 'c'
            elif x < ridge + half * .5:
                k = 'c' if q < 1.2 else 'f' if q > thick - 1.3 else 'e' if split else 'd'
            else:
                k = 'd' if q < 1.2 else 'f' if q > thick - 1.3 or split else 'e'
            c.dot(x, y, k)
    from hisui_plants import stone
    for n, (x, r) in enumerate(((13, 7), (66, 8), (27, 9), (52, 9), (40, 7))):
        stone(c, x, H - 5 - r * .55 + (n > 1) * 2, r, r * .72, seed=n % 2)
    from hisui_mass import moss
    return moss(c, [(30, 60, 4), (22, H - 26, 5), (50, H - 40, 3)], 'abcd')


def tooth(k=0):
    """A short upright stone, rounded like a tooth, one tile: three of them, a broken one (3), one that leans (4), a low one with a chip beside it (5)"""
    if k > 3:
        a, c = tooth(k - 4), Canvas(16, 16, ROCK)
        for y in range(16):
            n = round((14 - y) * .3) if k == 4 else 0
            for x in range(16):
                if a.px[y, x] and x + n < 16 and (k == 4 or y > 5):
                    c.px[y if k == 4 else min(14, y - 1 + (y == 15)), x + n - (3 if k == 4 else 2)] = a.px[y, x]
        if k == 5:
            c.h_line(3, 7, 4, 'K').box(12, 11, 15, 14, 'K', 's').dot(14, 13, 'u')
        return c
    c = Canvas(16, 16, ROCK)
    x0, x1, y0 = ((4, 12, 2), (3, 11, 4), (4, 13, 3), (3, 12, 8))[k]
    mid = (x0 + x1) / 2
    for y in range(y0, 15):
        if k == 3:
            lift = [0, 2, 3, 1, 0, 0, 1, 3, 4, 5][min(9, y - y0)] if y < y0 + 1 else 0
            a, b = x0 + (y < y0 + 2) * 3 + lift, x1
        else:
            r = min(1, math.sqrt(1 - max(0, (4.5 - (y - y0)) / 5) ** 2))
            a, b = round(mid - (mid - x0) * r), round(mid + (x1 - mid) * r)
        for x in range(a, b + 1):
            line = x in (a, b) or y in (y0, 14)
            t = (x - a) / max(1, b - a)
            c.dot(x, y, 'K' if line else '*' if t < .25 and y < 11 else 's' if t < .45 else 't' if t < .72 else 'v' if y > 11 else 'u')
    c.h_line(x1 + 1, min(15, x1 + 3), 14, 'M').h_line(x1 + 1, min(15, x1 + 2), 13, 'M')
    for x, y in ((x0 + 1, 12), (x0 + 2, 13), (x0 + 1, 13), (x0 + 4, 13), (x0 + 5, 13)):
        c.dot(x, y, 'm' if x % 2 else 'M')
    return c.dot(x0 + 4, 8 + k, 'v').dot(x0 + 5, 9 + k, 'v') if k < 3 else c


def masonry(c, x0, y0, x1, y1, keep=None):
    """courses of squared pale stone, eight rows a course, their joints two tiles apart; `keep(x, y)` false: no stone there"""
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if keep and not keep(x, y):
                continue
            q, r = y % 8, (x + (8 if y // 8 % 2 else 0)) % 16
            c.dot(x, y, 'v' if q == 7 or r == 15 else '*' if q == 0 and r < 12 else 's' if r == 0 or q < 3 else 't' if (r, q) not in ((9, 5), (10, 5), (4, 4)) else 'u')
    return c


def stone_bridge(w=10, h=7):
    """(shade, stone): a bridge of one round arch, high over a river six wide, w x h. Row 0 the far wall, rows 1 and 2 the way over it, row 3 the near wall,
    below it the arch; the columns 0, 1, 8 and 9 are its feet, all stone, and stand in the walls of the gorge"""
    W, H = w * 16, h * 16
    shade, c = Canvas(W, H, SEA), Canvas(W, H, ROCK)
    mid, r = W / 2 - .5, 44
    for y in range(64, 104):                                            # the water under the arch, in the dark; its shade ends in a long curve
        for x in range(32, W - 32):
            far = 97 - ((x - mid) / 26) ** 2 + math.sin(x / 4)
            shade.dot(x, y, 'R' if y < far - 5 or y < far and (x + y) % 2 else 'q')
    masonry(c, 0, 48, W - 1, H - 1, lambda x, y: not (math.hypot(x - mid, y - (H + 2)) < r))
    for y in range(48, H):                                              # the ring of long stones round the arch
        for x in range(W):
            d = math.hypot(x - mid, y - (H + 2))
            if r <= d < r + 8:
                a = math.atan2(H + 2 - y, x - mid) * 13
                c.dot(x, y, 'K' if d < r + 1 else 'v' if d > r + 7 or a % 1 < .13 * 1.6 else '*' if d > r + 5.6 else 's' if x < mid else 't')
    c.h_line(0, W - 1, 4, 'K')                                          # the far wall: its lit coping, a low dark side, its shadow on the way
    for x in range(W):
        for y, k in ((5, '*'), (6, '*'), (7, 's'), (8, 'u' if x % 16 != 7 else 'v'), (9, 'u' if x % 16 != 7 else 'v'), (10, 'v'), (11, 'K')):
            c.dot(x, y, k)
    for y in range(12, 42):                                             # the way over it: long flags laid along it, pale and worn, no course of a wall
        for x in range(W):
            row = (y - 12) // 10
            q, p = (y - 12) % 10, (x + (0, 21, 9)[row]) % 40
            v = 't' if q == 9 and p % 9 else 't' if p == 39 else '*' if p < 38 and (q < 8 or p % 5) else 's'
            v = 's' if v == '*' and ((p * 7 + q * 5) % 43 == 0 or p in (3, 4) and q == 6) else v
            c.dot(x, y, 'u' if y < 13 else 't' if y < 14 else v)
    for x in range(W):                                                  # the near wall: a coping one looks down on
        for y, k in ((42, 'K'), (43, '*'), (44, '*'), (45, '*'), (46, 's'), (47, 't'), (48, 'v'), (49, 'K'), (50, 'v')):
            c.dot(x, y, 'u' if x % 32 == 15 and 43 < y < 48 else k)
    for x0 in (0, W - 13):                                              # four square posts end the two walls
        for y0, n in ((0, 12), (36, 16)):
            c.box(x0, y0, x0 + 12, y0 + n, 'K', 's').box(x0 + 1, y0 + 1, x0 + 11, y0 + 6, '*', '*').h_line(x0 + 1, x0 + 11, y0 + 7, 'v')
            c.rect(x0 + 9, y0 + 8, x0 + 11, y0 + n - 1, 'u').h_line(x0 + 4, x0 + 8, y0 + 3, 's')
    from hisui_mass import moss
    moss(c, [(38, 46, 4), (118, 46, 5), (20, 86, 4), (146, 100, 5), (100, 58, 4)], '*stu')
    return shade, c


def put_stone_bridge(s):
    shade, stone = stone_bridge()
    s.fitted('bridge of stone', [Layer(shade, 'sea'), Layer(stone, 'rock')], lambda x, y: 'water' if 2 <= x <= 7 and y > 2 else 'floor',
             walk={(x, y) for x in range(10) for y in (1, 2)}, on=0, note='walk its rows 1 and 2; the river under its columns 2-7; its feet stand in the walls of the gorge')
    s.things['bridge of stone']['on'] = 1
    return s


from build import Layer  # noqa: E402


# ---- the edge of the mountain ------------------------------------------------------------------------------------------------------------

def disc(w=12, h=11):
    """The round floor over the edge of the sky, w x h: a disc of pale stone cut in rings, its rim thick, dark rock under it that ends in the air. The way on
    to it is the middle four columns of its first row"""
    W, H = w * 16, h * 16
    c = Canvas(W, H, ROCK)
    mx, my, rx, ry = W / 2 - .5, 72.5, W / 2 - 3, 68
    for x in range(W):                                                  # the rock under it, hanging down in points
        u = (x - mx) / rx
        if abs(u) >= .985:
            continue
        rim_ = my + ry * math.sqrt(1 - u * u)
        low = min(H - 2, rim_ + 9 + 30 * (1 - u * u) ** 1.2 + (JAG_[(x // 3) % len(JAG_)] - 3) * 1.8)
        for y in range(round(my), round(low) + 1):
            d = y - rim_
            col = (x + round(math.sin(y / 9) * 2)) % 16
            k = 'K' if y >= round(low) else 'v' if d < 1 else 'u' if d < 6 else 'K' if d < 7 else 'e' if col in (0, 7, 11) else 'c' if col in (1, 2, 8) and u < .3 else 'd'
            if d > (low - rim_) * .72 and k in 'cd':
                k = 'e'
            c.dot(x, y, k)
        for e in (-1, 1):
            if abs(u) > .97:
                c.dot(x, round(rim_) + 8, 'K')
    for y in range(H):
        for x in range(W):
            u, v = (x - mx) / rx, (y - my) / ry
            d = math.hypot(u, v)
            if d > 1:
                continue
            a = math.atan2(v, u) / math.tau * 24
            ring = 0 if d < .30 else 1 if d < .36 else 2 if d < .90 else 4         # a boss, a ring of dark stone, slabs, the rim
            row, col = y % 16, (x + (8 if y // 16 % 2 else 0)) % 16
            if ring == 2:
                k = 'u' if row == 15 or col in (7, 8) and row % 16 > 0 and (col == 7) == (x < mx) else 's' if row == 0 else 't'
                k = 'v' if d > .885 else k
            elif ring == 1:
                k = 'v' if d > .345 or d < .312 else 'u'
            elif ring == 0:
                k = 's' if d > .06 or d < .03 else 'v'
            else:
                k = 'K' if d > .985 else '*' if v < .2 else 's'
            c.dot(x, y, k)
    for y in range(0, 14):                                              # where one comes on to it
        for x in range(W // 2 - 32, W // 2 + 32):
            c.dot(x, y, 'u' if y % 8 == 7 else 's' if y % 8 == 0 else 't')
    for x in range(W // 2):                                             # the same on both sides
        c.px[:, W - 1 - x] = c.px[:, x]
    return c


JAG_ = (0, 1, 3, 2, 4, 6, 5, 3, 4, 2, 1, 2, 0, 1, 3, 5, 4, 6, 7, 5, 4, 2, 3, 1)


def gate_of_rock(w=6, h=5):
    """two leaning masses of violet rock and a third across them, w x h; one walks through its middle two columns"""
    from hisui_mass import Egg, grain, mass, moss
    W, H = w * 16, h * 16
    ramp = 'abcde'
    c = mass(W, H, [Egg(16, 56, 15, 26, 0, 6, 3.4), Egg(80, 55, 15, 27, 0, -7, 3.4), Egg(9, 70, 9, 9, 6, 0, 2.6), Egg(88, 71, 8, 8, 6, 0, 2.6),
                    Egg(47, 21, 45, 15, 14, -3, 3.6), Egg(24, 11, 13, 8, 18, 0, 2.6)], ramp)
    grain(c, [(12, 40, 12, 1), (20, 50, 9, 1), (76, 44, 11, 1), (84, 52, 8, 1), (40, 22, 10, 2), (62, 16, 9, 2), (54, 27, 8, 0)], 'e', 'abcd')
    for y in range(40, H):                                              # the feet are the same on both sides
        for x in range(W // 2):
            c.px[y, W - 1 - x] = c.px[y, x]
    return moss(c, [(30, 9, 6), (66, 9, 7)], 'abcde*')


def far_sea(w=8, h=4):
    """What one sees between the two trees, w x h, to lie on the sky: the sea far below with the light on it, a dark coast and its islands"""
    from hisui_sky import VIEW, afar
    W, H = w * 16, h * 16
    c = Canvas(W, H, VIEW)
    for y in range(10, H):
        t = (y - 10) / (H - 10)
        for x in range(W):
            c.dot(x, y, '3' if y < 12 else '1')
            glow = abs(x - W * .58) < 5 + t * 20
            if glow and (x % 8 * 3 + y % 16 * 7) % (5 if t < .5 else 7) < 2 and y % 2:
                c.dot(x, y, '*' if t < .5 else 'g').dot(x + 1, y, 'g')
            elif (x % 16 * 2 + y % 16 * 11) % 23 < 3 and y % 3 == 0:
                c.dot(x, y, '2')
    for x0, x1, y, high in ((0, 34, 14, 7), (98, 127, 13, 5), (48, 60, 20, 4), (81, 94, 26, 4)):
        for x in range(x0, x1 + 1):
            u = (x - (x0 + x1) / 2) / ((x1 - x0) / 2 + .5) if 0 < x0 and x1 < W - 1 else ((x - x0) / (x1 - x0) if x0 == 0 else (x1 - x) / (x1 - x0))
            k = round(high * math.sqrt(max(0, 1 - u * u)) + (JAG_[x % 24] % 2) * (abs(u) < .8))
            for j in range(k + 1):
                c.dot(x, y - j, 'R' if j < k else 'S')
            c.dot(x, y + 1, 'Q' if k else '1')
    return afar(c)
