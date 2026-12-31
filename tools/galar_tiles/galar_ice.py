"""The cave of blue ice below the CROWN: a pit with warm light far down, hot springs, curtains of ice, a wall of ice whole and broken.
No set of its own."""
import math

from canvas import Canvas
from galar_caves import far
from galar_soft import grain, past
from gymkit import ellipse, polygon

ICE_COLOURS = '1c3058 ffffff dcf6ff a8e0fa 74bcec 4890cc 3468a4 264c84 1a3462 c4fcec 7ce8d8 3cbccc ecf8fc cce4f0 a4c8dc'.split()
I = {' ': 0, **dict(zip('K*abcdefgABC123', range(1, 16)))}


def pit(x, y, near):
    """a hole one cannot see the end of: under its far rim the ice goes down in flutes and fades"""
    d, side = far(x, y, near, 7)
    if d < 0:
        return None
    if d < 1:
        return 'a' if side in ('s', 'sw', 'se') else 'K'
    if side in ('nw', 'ne') and near & 9 == 9 and side == 'nw' or side == 'ne' and near & 3 == 3:       # the far wall ends where the hole goes on beside it
        u = x if side == 'nw' else 15 - x
        return 'c' if d < 2 else 'e' if u + y * .4 < 5 + grain(x, y) * 3 else 'f' if u + y * .4 < 8 + grain(x, y) * 3 else 'g'
    if side in ('n', 'nw', 'ne') and d < 15 and y < 15:
        flute = (x + (y > 8)) % 8
        step = y + (1, 3, 0, -2, 2, 4, 1, -1)[flute] * .6
        if step < 6:
            return 'd' if flute in (0, 1) else 'c' if flute in (3, 4) else 'e' if flute == 7 else 'd'
        if step < 11:
            return 'e' if flute != 7 else 'f'
        return 'f'
    if d < 3 and side in ('w', 'e', 'nw', 'ne', 'sw', 'se'):
        return 'e'
    if d < 5 and side in ('w', 'e'):
        return 'f'
    return 'K' if side == 's' and d < 2 else 'g'


def spring(x, y, near):
    """a hot spring: a rim of pale crust, broader here and there, and warm water that gets lighter away from it, in soft steps"""
    d, side = far(x, y, near, 11)
    along = x if side in ('n', 's') else y
    wide = (1, 1, 2, 2, 2, 2, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1)[along % 16] if d < 90 else 0
    d -= wide * .5 if side not in ('n', 'nw', 'ne') else 0
    if d < 0:
        return None
    if d < 1:
        return 'K' if side not in ('n', 'nw') else 'e'
    if d < 3 + wide * .6:
        return '*' if side in ('n', 'w', 'nw') else 'a'
    if d < 4 + wide * .6:
        return '3'
    if near == 255 and (y in (4, 5) and 3 <= x + (y == 5) * 2 <= 8 or y == 12 and 10 <= x <= 12):
        return '*' if y == 4 else 'A'
    return 'C' if not past(d, 7 if side not in ('n', 'nw', 'ne') else 9, 6, x, y) else 'B' if not past(d, 13, 7, x, y) else 'B'


def sheet(x, y, near):
    """smooth ice on the floor: a broken edge, one broad gleam that runs through it from corner to corner"""
    d, side = far(x, y, near, 9)
    if d < 90:
        along = x if side in ('n', 's') else y
        d -= (2, 1, 1, 0, 0, 1, 2, 3, 2, 1, 0, 0, 1, 1, 2, 2)[along % 16] * .8
    if d < 0:
        return None
    if d < 1:
        return 'e' if side in ('s', 'e', 'se', 'sw') else 'b'
    if d < 2:
        return 'd' if side in ('s', 'se', 'sw') else '*'
    k = (x + y) % 32 if near == 255 else (x + y) % 16 + 16
    if k < 4 or k in (6, 7):
        return '*' if k in (1, 2, 6) else 'a'
    return 'c' if d < 4 and side in ('n', 'nw', 'ne') or k in (13, 23) and 3 < x < 12 else 'b' if d < 3 or not 18 <= k < 21 else 'a'


def far_below():
    """6 x 3: springs at the bottom of the pit, a long way down: bright pools in their own mist"""
    c = Canvas(96, 48, I)
    c.rect(0, 0, 95, 47, 'g')
    pools = ((36, 20, 25, 8.5), (72, 35, 16, 6), (77, 12, 8, 3.5))
    for grow, k in ((8, 'f'), (4, 'e')):
        for cx, cy, rx, ry in pools:
            ellipse(c, cx, cy, rx + grow, ry + grow * .7, k)
    for cx, cy, rx, ry in pools:
        ellipse(c, cx, cy + 1.5, rx, ry, 'K')
        ellipse(c, cx, cy, rx, ry, 'C')
        ellipse(c, cx, cy + .5, rx - 1.6, ry - 1.4, 'B')
        ellipse(c, cx + 1, cy + .5, rx * .66, ry * .52, 'A')
        if rx > 10:
            ellipse(c, cx + 2, cy, rx * .3, ry * .22, '*')
    return c


def steam(high=5, wide=3, seed=0):
    """a column of steam: round clouds that grow as they rise, thin at the foot. One walks behind and under it"""
    c = Canvas(wide * 16, high * 16, I)
    n = high * 16
    blobs = []
    y, k = n - 8, 0
    while y > 9:
        t = 1 - y / n
        r = 3.5 + 8.5 * t
        blobs.append((c.w / 2 + (3 + 6 * t) * math.sin(k * 2.1 + seed), y, r))
        y -= r * .95
        k += 1
    for cx, cy, r in blobs:
        ellipse(c, cx, cy, r, r * .86, '3')
    for cx, cy, r in blobs:
        ellipse(c, cx - .6, cy - .8, r - 1.2, r * .86 - 1.4, '2')
    for cx, cy, r in blobs:
        ellipse(c, cx - r * .25, cy - r * .28, r * .55, r * .42, '1')
    return c


def icicle(c, x, y, w, h):
    """hangs from y; light at the left, blue behind"""
    for j in range(h):
        half = w / 2 * (1 - (j / h) ** 1.5)
        a, b = round(x - half), round(x + half)
        for i in range(a, b + 1):
            c.dot(i, y + j, 'K' if i in (a, b) or j == h - 1 else '*' if i == a + 1 else 'a' if i < x else 'b' if i < b - 1 else 'c')
    return c


def icicles(which=0):
    """3 x 2: a row of icicles on the wall's edge"""
    c = Canvas(48, 32, I)
    c.rect(1, 1, 46, 4, '*').h_line(1, 46, 0, 'K').h_line(1, 46, 4, 'a')
    for x, w, h in (((5, 8, 17), (13, 7, 26), (21, 8, 14), (28, 7, 21), (36, 9, 29), (43, 6, 15)), ((4, 6, 13), (11, 9, 27), (20, 7, 18), (27, 8, 28), (35, 7, 13), (42, 8, 22)))[which]:
        icicle(c, x, 3, w, h)
    return c


def frozen_fall():
    """3 x 5: a waterfall that froze on the wall: a fluted curtain, long icicles over it, a mound of ice at its foot"""
    c = Canvas(48, 80, I)
    folds = 'cb*aabbcdb*aaabc'                          # one fold of the curtain, sixteen wide
    for y in range(3, 70):
        edge = (4, 3, 3, 2, 2, 3, 3, 4)[y // 2 % 8] - min(3, (y - 3) // 24)
        for x in range(edge, 48 - edge):
            c.dot(x, y, 'K' if x in (edge, 47 - edge) else folds[x % 16])
    for x, y0, w, h in ((9, 8, 9, 40), (39, 12, 9, 38), (24, 4, 11, 52)):
        icicle(c, x, y0, w, h)
        c.h_line(x - w // 2 + 1, x + w // 2 - 1, y0, '*')
    ellipse(c, 24, 5, 21, 4.5, 'K')
    ellipse(c, 24, 5, 20, 3.5, 'a')
    ellipse(c, 21, 4, 15, 2, '*')
    for cx, cy, rx, ry in ((10, 72, 10, 7), (37, 72, 10, 7), (24, 74, 13, 5.5)):
        ellipse(c, cx, cy, rx, ry, 'K')
        ellipse(c, cx, cy, rx - 1, ry - 1, 'b')
        ellipse(c, cx - 1.5, cy - 1.5, rx - 3, ry - 2.7, 'a')
        ellipse(c, cx - 3, cy - 2.5, rx - 6, ry - 4.4, '*')
    return c


def shard(c, x, top, foot=62):
    """one block of ice, sixteen wide: a pointed top, one face in light, one in shade"""
    polygon(c, [(x, foot), (x, top + 9), (x + 6, top), (x + 15, top + 7), (x + 15, foot)], 'K')
    polygon(c, [(x + 1, foot - 1), (x + 1, top + 10), (x + 6, top + 2), (x + 6, foot - 1)], 'a')
    polygon(c, [(x + 7, foot - 1), (x + 7, top + 2), (x + 14, top + 8), (x + 14, foot - 1)], 'c')
    c.v_line(x + 1, top + 10, foot - 1, '*').line(x + 2, top + 8, x + 6, top + 2, '*') if hasattr(c, 'line') else c.v_line(x + 1, top + 10, foot - 1, '*')
    for y in range(top + 12, foot - 1):
        k = (y - 2) % 16
        if k < 3:
            c.dot(x + 5 - k, y, '*')
        if 7 < k < 12:
            c.dot(x + 21 - k, y, 'b')
        if y > 53:
            c.h_line(x + 7, x + 14, y, 'd').h_line(x + 2, x + 6, y, 'b')
    return c


def ice_wall(broken=False):
    """5 x 4: ice that shuts a passage from wall to wall; broken, its middle is walked through"""
    c = Canvas(80, 64, I)
    for x0, x1 in ((4, 26), (54, 76)) if broken else ((4, 76),):         # the older ice behind the blocks
        c.box(x0, 34 if broken else 18, x1, 62, 'K', 'e')
    for i, top in enumerate((16, 0, 8, 0, 16)):
        if broken and i == 2:
            continue
        shard(c, i * 16, top + (40 if broken and i in (1, 3) else 0))
    if broken:
        for x, y, r in ((36, 57, 4), (44, 60, 2)):
            polygon(c, [(x - r, y + 2), (x - 1, y - r), (x + r, y - 1), (x + r, y + 2)], 'K')
            polygon(c, [(x - r + 1, y + 1), (x - 1, y - r + 1), (x, y + 1)], '*').dot(x + 1, y, 'c')
    return c


def ice_pillar():
    """2 x 5: floor and roof grown together"""
    c = Canvas(32, 80, I)
    ellipse(c, 16, 73, 15, 6, 'g')
    for y in range(80):
        half = 6 + 8 * max(0, (22 - y) / 22) ** 1.5 + 8 * max(0, (y - 54) / 20) ** 1.6 + .8 * math.sin(y / 5)
        if y > 74 + 0:
            continue
        a, b = round(15.5 - half), round(15.5 + half)
        for x in range(max(0, a), min(31, b) + 1):
            u = (x - a) / max(1, b - a)
            c.dot(x, y, 'K' if x in (a, b) or y in (0, 74) else '*' if u < .2 else 'a' if u < .5 else 'b' if u < .72 else 'c' if u < .9 else 'd')
        if y % 17 in (5, 6):
            c.dot(14, y, 'c').dot(15, y, 'c').dot(16, y + 1, 'c')
    return c


def snow_mouth():
    """3 x 3: a way out: through the arch one sees the sky and the snow outside"""
    from galar_caves import opening
    c = Canvas(48, 48, I)
    d = lambda x, y: opening(x, y, 23.5, 47, 17, 38)
    hill = lambda x: 30 + 2.5 * math.sin(x / 6 + 1)
    return c.fill(lambda x, y: d(x, y) >= 0, lambda x, y: 'K' if d(x, y) < 3 else 'g' if d(x, y) < 4.5 and x < 24 else '*' if y > hill(x) + 1 and not (y > 40 and (x + y // 3) % 9 < 2) else 'a' if y > hill(x) - 1 or y > 40 else 'c' if y < 19 else 'b')
