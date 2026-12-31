"""DYNA TREE: one tree on a hill in the middle of the lake, fourteen wide and twelve high, its leaves red and glowing, its roots thicker
than a man. The glow comes from inside the crown, so both its halves have the same light; the trunk is lit from the left. No set."""
import math

from canvas import Canvas
from galar_peak import TREE
from gymkit import ellipse

RED_COLOURS = 'ffe49c ff9c64 f05448 c42c44 821c3c 44122e d0a080 a87458 7e4c44 583238 341824 5cb058 3a8450 ffe06c f8a080'.split()
W, H = 224, 192
HALF = [(112, 17, 18), (84, 21, 17), (60, 33, 16), (112, 42, 19), (86, 48, 17), (38, 48, 15), (20, 66, 14), (62, 62, 17), (40, 78, 16), (100, 70, 17), (14, 88, 11), (76, 84, 16), (30, 98, 13),
        (54, 100, 14), (112, 92, 16), (94, 104, 12), (72, 110, 10)]
ODD = [(142, 60, 14), (60, 84, 10)]


def heap(c, balls, x1):
    """soft clusters, each lit from above and glowing at its lower rim; flat steps, small leaves in rows"""
    for cx, cy, r in balls:
        for y in range(int(cy - r) - 1, int(cy + r) + 3):
            for x in range(max(0, int(cx - r) - 1), min(x1, int(cx + r) + 2)):
                a = math.atan2(y - cy, x - cx)
                edge = r + 1.3 * math.cos(a * 9 + cy)
                d = math.hypot(x - cx, y - cy)
                if d <= edge:
                    f = ((x - cx) * .2 + (y - cy)) / r * .75 + (y - 62) / 60 * .3
                    row, i = divmod(y, 4)
                    k = (x + row * 3) % 8
                    f += -.18 if i == 1 and k < 4 else .18 if i == 3 and 4 <= k < 7 else 0
                    v = '*' if f < -.72 else 'l' if f < -.22 else 'L' if f < .34 else 'd' if f < .8 else 'D'
                    c.dot(x, y, 'D' if d > edge - 1.4 and .1 < a < 3.04 else v)
    return c


def leaves():
    c = heap(Canvas(W, H, TREE), HALF, 112)
    for x, y in ((41, 57), (91, 33), (75, 73), (97, 89), (25, 83), (57, 107), (65, 25)):       # a spark here and there
        c.art(x, y, [' y ', 'y*y', ' y '])
    for y in range(H):
        for x in range(112):
            if c.get(x, y):
                c.px[y][W - 1 - x] = c.px[y][x]
    heap(c, ODD, W)
    return c.outline('K', inside=False)


def tree():
    c = Canvas(W, H, TREE)
    k = 112
    ellipse(c, k, 172, 100, 19, 'e')
    ellipse(c, k, 172, 74, 14, 'E')
    roots = [(-96, 172, 5), (-74, 184, 6), (-40, 187, 6), (-10, 187, 7), (36, 187, 6), (70, 185, 6), (98, 170, 5)]
    body = {}
    for y in range(92, 172):                                                     # the trunk: three stems grown into one
        half = 25 + max(0, 118 - y) * .35 + max(0, y - 138) * .5
        for x in range(int(k - half), int(k + half) + 1):
            body[x, y] = (x - k) / half
    trunk = set(body)
    for dx, ey, w in roots:
        for t in range(0, 121):
            t /= 120
            x = k + dx * (.16 + .84 * t ** 1.15)
            y = 150 + (ey - 150) * t ** .8 - math.sin(t * math.pi * 2.2) * (3 if abs(dx) > 60 else 0)
            r = 13 * (1 - t) ** 1.2 + w * .75
            for j in range(int(y - r), int(y + r) + 1):
                for i in range(int(x - r), int(x + r) + 1):
                    if math.hypot(i - x, j - y) <= r and 0 <= i < W and 0 <= j < H:
                        f = ((i - x) * .55 + (j - y) * .85) / r + (.3 if dx > 0 else .1) - .1 * t
                        m = min(1, max(0, (j - 132 - 5 * math.sin(i / 4)) / 38)) if (i, j) in trunk else 1
                        body[i, j] = f * m + (i - k) / (25 + max(0, j - 138) * .5) * (1 - m)
    for (x, y), f in body.items():
        c.dot(x, y, 'w' if f < -.62 else 'W' if f < .05 else 'v' if f < .6 else 'V')
    for x0, ph in ((-14, 0), (-4, 2), (8, 1), (18, 3)):                          # the seams between the stems
        for y in range(98, 166):
            x = round(k + x0 * (1 + max(0, y - 140) * .022) + 2.4 * math.sin(y / 12 + ph))
            if (y // 11 + ph) % 4:
                c.dot(x, y, 'V').dot(x + 1, y, 'V' if x0 > 0 else 'v')
    for y in range(92, 128):                                                     # under the crown it is dark, with a red shine
        for x in range(60, 165):
            if (x, y) in body and y < 122 + 3 * math.sin(x / 5):
                c.dot(x, y, 'V' if y > 114 + 3 * math.sin(x / 5) else 'k')
    for x, y in body:
        if any((x + i, y + j) not in body for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))):
            c.dot(x, y, 'k')
    c.paste(leaves(), 0, 0)
    for x, y in ((22, 160), (48, 178), (62, 164), (176, 178), (204, 158)):
        c.art(x, y, [' ll', 'lL ', 'd  '])
    return c


def fallen(k=0):
    """red leaves in the grass, some still aglow"""
    c = Canvas(16, 16, TREE)
    for i, (x, y) in enumerate((((2, 3), (10, 6), (5, 11)), ((8, 2), (1, 8), (12, 11)))[k]):
        c.art(x, y, [' *l', 'lL ', 'd  '] if i == k else ['ll ', ' Ld'])
    return c


def root(w=80):
    """5 x 2: a root like a fallen trunk that comes up in one place and goes under in another"""
    c = Canvas(w, 32, TREE)
    for x in range(2, w - 2):
        t = (x - 2) / (w - 5)
        top = round(27 - 21 * math.sin(math.pi * t ** .8) ** .75 + 2 * math.sin(x / 5))
        h = 14 - 4 * t
        for y in range(top, min(30, round(top + h + 14 * abs(t - .5) ** 2))):
            f = (y - top) / h
            c.dot(x, y, 'w' if f < .2 else 'W' if f < .5 else 'v' if f < .78 else 'V')
        if x % 17 in (4, 5, 6, 7, 8) and top + 5 < 26:
            c.dot(x, top + 5, 'V')
    return c.outline('k', inside=False)
