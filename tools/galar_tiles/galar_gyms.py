"""The gym stadiums of GALAR from outside, the same round bowl in every town, in the town's colour and with its emblem. Letters of canvas.HOUSE:
r R q Q the town's colour, w W v V pale stone, g G glass, t T steel, * white, e the light in the lamps. No set of its own."""
import math

from canvas import Canvas
from galar_stadium import EMBLEMS

COLOURS = {'green': '2c3c3c 9cd884 64b45c 3c8848 285c3c', 'red': '3c2430 f08c70 d44c48 a03040 6c2438', 'blue': '24304c 88c8f0 4c98dc 3068b0 244880',
           'orange': '3c2838 f4b070 e07c40 b05434 743848', 'pink': '3c2844 f0b4d8 d47cb8 a05094 6c3870'}
PALE = ' f4f0e4 dcd6cc b8b4b4 9094a0 bce8f4 70a8cc 98a0b0 5c6478 ffffff fce07c'


def gym_colours(kind):
    return (COLOURS[kind] + PALE).split()


def stadium(emblem='leaf', wide=9, foot=True):
    """nine wide and eight high: the open roof with its ring of panels, lamps on four masts, tall arches round the wall, a porch with the emblem over the doors in the
    middle (door 4,7)"""
    c = Canvas(wide * 16, 128)
    cx, cy, rx, ry, high = c.w / 2 - .5, 46, c.w / 2 - 1, 32, 44
    ring = 26
    for x in range(c.w):
        u = (x - cx) / rx
        if abs(u) > 1:
            continue
        front = cy + ry * math.sqrt(1 - u * u)
        t = math.asin(u) / math.pi * ring                                # which bay of the wall
        bay = (t + .5) % 1
        for y in range(int(front), min(128, int(front + high) + 1)):
            h = y - front
            edge = abs(u) > .985
            k = 'v' if abs(u) > .8 else 'W' if abs(u) > .45 else 'w'
            if h < 6:
                k = 'K' if h < 1 or h >= 5 else 'r' if h < 2 else 'R' if h < 4 else 'q'
            elif h > high - 7:
                k = 'K' if h > high - 1 or h < high - 6 else 'v' if h < high - 3 else 'V'
            else:
                a = abs(bay - .5) * 2                                    # 0 in the middle of a bay, 1 on the pier
                if a > .78:
                    k = 'V' if bay > .5 else k
                elif a < .62:
                    top = 9 + 5 * (a / .62) ** 2.5
                    if h > top:
                        k = 'K' if h < top + 1.2 or a > .5 and abs(u) < .85 else 'g' if h < 20 else 'K' if h < 21 else 'G' if h < 30 else 'K' if h < 31 else 'T'
            c.dot(x, y, 'K' if edge else k)
    for y in range(8, 82):                                               # the roof
        for x in range(c.w):
            u, v = (x - cx) / rx, (y - cy) / ry
            d = math.hypot(u, v)
            if d > 1:
                continue
            i, j = (x - cx) / (rx * .64), (y - cy - 1) / (ry * .5)
            e = math.hypot(i, j)
            a = abs(math.atan2(v, u)) / math.pi * 12 if v < 0 else math.atan2(v, u) / math.pi * 12
            if e <= 1:
                rim = math.hypot(i, (y - cy - 9) / (ry * .5))
                k = 'K' if e > .95 else ('Q' if (x // 2 + y // 2) % 2 else 'V') if rim > 1 else 'q' if rim > .93 else ('R' if int(abs(x - cx) / 8) % 2 else 'r')
            else:
                f = a % 1
                near = min(f, 1 - f) * d * 9
                k = 'K' if d > .985 else '*' if d > .95 else 'T' if near < .45 and e > 1.06 else 't' if e < 1.07 else ('W' if int(a) % 2 else 'R') if v < .15 else ('w' if int(a) % 2 else 'r')
            c.dot(x, y, k)
    half = c.w // 2
    c.px[:, half:] = c.px[:, :half][:, ::-1]
    m = c.w // 2 - 1
    for x in (22, c.w - 32):                                             # lamps on masts at the back
        c.rect(x + 4, 10, x + 5, 26, 'T').v_line(x + 3, 10, 26, 'K').v_line(x + 6, 10, 26, 'K')
        c.box(x - 2, 1, x + 11, 10, 'K', 't')
        for i in (x, x + 4, x + 8):
            c.rect(i, 3, i + 1, 4, 'e').rect(i, 7, i + 1, 8, 'e')
    a, b = m - 27, m + 28                                                # the porch
    c.box(a, 82, b, 127, 'K', 'W')
    for x in (a + 1, b - 7):
        c.rect(x, 90, x + 6, 126, 'w').v_line(x + 6 if x < m else x, 92, 126, 'v').h_line(x, x + 6, 122, 'V').rect(x, 123, x + 6, 126, 'v')
    c.rect(a + 9, 92, b - 9, 127, 'K')
    c.box(a - 3, 80, b + 3, 91, 'K', 'R').h_line(a - 2, b + 2, 81, 'r').h_line(a - 2, b + 2, 82, 'r').h_line(a - 2, b + 2, 89, 'q').h_line(a - 2, b + 2, 90, 'Q')
    for x0 in (m - 17, m + 1):                                           # two glass doors, a light band over them
        c.rect(x0, 94, x0 + 17, 99, 'e').box(x0, 101, x0 + 17, 127, 'K', 't').box(x0 + 2, 103, x0 + 15, 124, 'K', 'g').rect(x0 + 9, 112, x0 + 14, 123, 'G')
    for x0 in (m - 16, m + 2):
        for k in range(8):
            c.dot(x0 + 3 + k, 112 - k, '*').dot(x0 + 3 + k, 113 - k, '*')
    c.v_line(m - 1, 110, 118, '*').v_line(m + 2, 110, 118, '*')
    for y in range(64, 91):                                              # the emblem on its disc
        for x in range(m - 13, m + 15):
            d = math.hypot(x - m - .5, y - 77)
            if d < 13.3:
                c.dot(x, y, 'K' if d > 12.2 else 'e' if d > 10.6 else 'K' if d > 9.8 else '*')
    c.art(m - 6, 71, [r.replace('a', 'r').replace('m', 'R').replace('d', 'q').replace('D', 'Q').replace('y', '*').replace('p', 'Q').replace('P', 'q').replace('o', '*') for r in EMBLEMS[emblem]])
    if foot:
        c.box(m - 31, 124, a - 1, 127, 'K', 'v').box(b + 1, 124, m + 32, 127, 'K', 'v')
    return c


BANKS_ = {k: gym_colours(k) for k in COLOURS}
