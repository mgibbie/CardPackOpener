"""Where the land ends in the air: a letter for the sky beside a mountain, its rim of broken rock, clouds that lie on it, and the great peak with the
rift over it, that stands in it."""
import math

from build import Layer
from canvas import Canvas
from hisui import ROCK, around, rim, tile
from hisui_rock import DIM, FACE

VIEW = {' ': 0, 'K': 1, '1': 2, '2': 3, '3': 4, '*': 5, 's': 6, 'S': 7, 'r': 8, 'R': 9, 'Q': 10, 'w': 11, 'W': 12, 'g': 13, 'G': 14, 'v': 15}
VIEW_COLOURS = '3a3034 8cacd8 b4cdea cfe1f5 ffffff dce4f4 a8b0d8 8c80a0 6c6084 504868 f4f4fa d4dcee fff8c8 f8d070 6050a0'.split()       # sky, snow, rock, cloud, the rift
JAG = (0, 1, 3, 2, 4, 6, 5, 3, 4, 2, 1, 2, 0, 1, 3, 5, 4, 6, 7, 5, 4, 2, 3, 1)
RIMS = {'in': 'MKbd', 's': 'mMaK', 'sw': 'mMbK', 'is': 'MaK', 'w': 'mMbcK'}


def edge(x, y, near):
    """The rim of the land over nothing. At its far side one looks down the broken face as it goes away into the haze, each stone of it to another depth; at the
    other three only the lip is seen. So nobody takes the sky for a pond"""
    d, at = rim(x, y, near)
    if not at:
        return None
    if d < 0:
        return 'm'
    aside = min(x, 15 - x)
    if at == 'n' or at == 'nw' and aside > 4 and d > 1:
        deep = 10 + (3, 4, 4, 2, 0, 1, 5, 5, 4, 1, -2, -1, 2, 3, 0, 1)[x]
        if y > deep:
            return None
        k = 'MKab'[d] if d < 4 else FACE[(y + 5) % 16][x]
        return DIM.get(k, k) if y > deep - 5 else k
    if at in ('n', 'nw'):
        at = 'w'
    inks = RIMS[at]
    return inks[d] if d < len(inks) else None


def put_sky(s, c='O', name='the sky beside the mountain, nothing under it'):
    """`O`. The moss slots 6 and 7 of the bank `rock` must hold the lawn's plain and dark colour (`but(HIGH, rock={6: .., 7: ..})`): the rim is
    painted with them"""
    flat = Canvas(16, 16, VIEW).rect(0, 0, 15, 15, '2')
    s.grounds['sky'] = s.meta[s.cell([Layer(flat, 'view')], 0, 0, None, False, 0) - 512][:4]
    s.letters[c] = {'name': name, 'solid': True, **around(lambda near: s.cell([Layer(tile(near, edge, ROCK), 'rock')], 0, 0, s.grounds['sky'], False, 0) or
                                                          s.cell([Layer(flat, 'view')], 0, 0, None, False, 0)), 'joins': 'CKX',
                    'rare': [s.cell([Layer(haze(k), 'view')], 0, 0, None, False, 0) for k in (0, 1)]}
    return s


def haze(kind=0):
    """the sky with a shred of thin cloud in it"""
    c = Canvas(16, 16, VIEW).rect(0, 0, 15, 15, '2')
    for x0, x1, y in ((1, 9, 5), (4, 14, 6), (7, 12, 7)) if not kind else ((2, 11, 10), (0, 7, 11), (9, 14, 4)):
        c.h_line(x0, x1, y, '3')
    return c


def puff(c, x0, x1, base, high, ink, top, under=None, period=32, phase=0):
    """a bank of cloud from x0 to x1 whose flat foot is at `base`; it thins out at both ends"""
    for x in range(x0, x1 + 1):
        k = (x + phase) % period
        t = min(1, (x - x0 + 1) / 14, (x1 - x + 1) / 14)
        bump = high * t ** .6 * max(math.sqrt(max(0, 1 - ((k - 9) / 11) ** 2)), math.sqrt(max(0, 1 - ((k - 24) / 9) ** 2)) * .7, .35)
        y0 = round(base - bump)
        for y in range(y0, base + 1):
            c.dot(x, y, top if y < y0 + 2 else under if under and y > base - 2 else ink)
    return c


def cloud(kind=0):
    """0 a long bank, 6 x 2, its middle repeats every two tiles; 1 a small one, 3 x 1"""
    if kind:
        return puff(Canvas(48, 16, VIEW), 2, 45, 12, 9, 'w', '*', 'W', phase=30)
    c = Canvas(96, 32, VIEW)
    puff(c, 6, 82, 20, 13, 'W', 'w', phase=20)
    return puff(c, 1, 94, 28, 12, 'w', '*', 'W', phase=4)


def rift(c, mid, y0, rx=30, ry=13):
    """a tear in the sky: a bright ragged core, light round it, its edges dark"""
    for y in range(y0 - ry - 2, y0 + ry + 3):
        for x in range(mid - rx - 3, mid + rx + 4):
            u, v = (x - mid) / rx, (y - y0) / ry
            d = abs(u) ** 1.15 + abs(v) ** 1.1 + (JAG[(x // 2 + y) % 24] - 3) * .022
            swirl = (math.atan2(v, u) * 2 + math.hypot(u, v) * 7) % math.pi
            if d < 1.06:
                c.dot(x, y, '*' if d < .20 else 'g' if d < .40 else 'G' if d < .60 and swirl > .8 or d < .52 else 'v' if swirl > .55 or d < .8 else '1')
    return c


def tear(wide=5):
    """the rift alone, wide x 3"""
    return rift(Canvas(wide * 16, 48, VIEW), wide * 8, 24, wide * 7, 19)


def great_peak(w=11, h=8, open_=True):
    """The mountain at the end of the land, a sea of cloud at its foot and the rift over it, w x h, to lie on the sky"""
    W, H = w * 16, h * 16
    c = Canvas(W, H, VIEW)
    mid, top = W // 2, 40 if open_ else 4
    foot = H - 14

    def half(y, side):                                                  # how far the mountain reaches at a row
        t = (y - top) / (foot - top)
        return 2 + (W / 2 - 14) * t ** 1.25 + (JAG[(y // 2 + (5 if side > 0 else 0)) % 24] - 3) * min(1, t * 3) * .8
    for y in range(top, foot + 4):
        ridge = mid + round(math.sin((y - top) / 9) * 3 + (y - top) * .10)
        a, b = round(mid - half(y, -1)), round(mid + half(y, 1))
        for x in range(a, b + 1):
            left = x < ridge + (JAG[(x + y) % 24] - 3) // 3
            snow = top + (foot - top) * .5 + (JAG[(x // 2) % 24] - 3) * 3 + abs(x - mid) * .32
            gully = (x + (y if left else -y)) % 16
            if x in (a, b):
                ink = 'R' if y > top + (foot - top) * .45 else 'S'
            elif y < snow:                                              # snow on the upper part, blue on its far side
                ink = ('*' if gully > 2 else 's') if left else ('S' if gully > 2 else 'r')
            elif gully in (0, 1, 2) and y < snow + 22:
                ink = 's' if left else 'S'
            else:
                ink = ('r' if gully < 10 else 'R') if left else ('R' if gully < 9 else 'Q')
            c.dot(x, y, ink)
        c.dot(ridge, y, '*' if y < top + 34 else 'r')
    puff(c, 10, W - 10, H - 12, 13, 'W', 'w', phase=20)
    puff(c, 1, W - 2, H - 3, 13, 'w', '*', 'W', phase=4)
    c.rect(24, H - 13, W - 25, H - 8, 0) if 0 else None
    return rift(c, mid, 20, 28, 12) if open_ else c


def put_peak(s, name='the great peak and the rift over it', **how):
    c = great_peak(**how)
    s.fitted(name, [Layer(c, 'view')], lambda x, y: 'sky', walk=(), on=0, note='wholly on the sky `O`, two tiles of it left free at both sides')
    s.things[name]['on'] = 1
    return s


def put_clouds(s, kinds=(0, 1)):
    for k in kinds:
        name = ('bank of cloud', 'small cloud')[k]
        s.fitted(name, [Layer(cloud(k), 'view')], lambda x, y: 'sky', walk=(), on=0)
        s.things[name]['on'] = 1
    return s


def sill(w, h):
    """the rim of broken rock round the left, right and lower side of a view, w x h, as `O` has it"""
    from hisui import E, S, W
    c = Canvas(w * 16, h * 16, ROCK)
    for y in range(h):
        for x in range(w):
            near = 255 & ~(W if x == 0 else 0) & ~(E if x == w - 1 else 0) & ~(S if y == h - 1 else 0)
            c.paste(tile(near, edge, ROCK), x * 16, y * 16)
    return c


def far_land(w=8, h=4):
    """The land seen from the top of the mountain, w x h, to lie on the sky; its two ends fit, so it may stand beside itself: ranges of hills in the haze,
    each nearer one darker, a river that shines, a lake, woods as small as moss, mist in the valleys. Clear over the hills"""
    W, H = w * 16, h * 16
    c = Canvas(W, H, VIEW)
    turn = lambda x, k, p=0: math.sin((x / W * k + p) * math.tau)
    ranges = ((13, '3', 5, 3, .1, 'w'), (20, 's', 4, 2, .45, None), (28, 'S', 5, 3, .7, None), (39, 'r', 4, 2, .2, None))
    for base, ink, high, k, p, cap in ranges:
        for x in range(W):
            y0 = round(base - high * (.6 * turn(x, k, p) + .4 * turn(x, k * 2 + 1, p * 2)) + JAG[x % 24] * (.45 if base < 30 else .2))
            for y in range(y0, H):
                c.dot(x, y, ink)
            if cap:
                c.dot(x, y0, cap)
            elif (x * 5 + base) % 7 < 3:
                c.dot(x, y0, 'S' if ink == 's' else 'r' if ink == 'S' else 'R')
    for y in range(24, H):                                              # the river, from the hills to the lower rim, wider as it comes nearer
        t = (y - 24) / (H - 24)
        mid = W * .5 + math.sin(y / 4.2) * (4 + 12 * t)
        for x in range(round(mid - .6 - 3.5 * t), round(mid + 1 + 3.5 * t)):
            c.dot(x, y, '*' if (x + y) % 5 else '3')
    for y in range(45, 53):                                             # the lake
        for x in range(14, 46):
            if ((x - 30) / 15) ** 2 + ((y - 49) / 3.6) ** 2 <= 1:
                c.dot(x, y, '3' if y < 48 else '1' if (x + y * 3) % 9 else '*')
    for n, (x, y) in enumerate(((66, 46), (70, 48), (62, 49), (110, 44), (115, 46), (121, 44), (118, 49), (126, 47), (142, 52), (148, 54), (4, 57), (10, 58), (92, 57), (97, 59), (88, 60), (140, 40), (52, 57))):
        c.art(x, y, [(' QQ ', 'QRQQ', 'QQQQ'), (' Q  ', 'QRQ ', 'QQQ ')][n % 2])
    for x0, x1, y in ((60, 100, 27), (104, 126, 33), (2, 30, 32)):      # mist
        for x in range(x0, x1):
            if min(x - x0, x1 - x) > (3 if y % 2 else 5) or x % 2:
                c.dot(x, y, 'w').dot(x, y + 1, 'W' if 5 < x - x0 < x1 - x0 - 5 else 0) if 5 < x - x0 < x1 - x0 - 5 else c.dot(x, y, 'w')
    return c


def thunder(w=8, h=5):
    """a thundercloud that fills a gap between two walls, w x h: dark, heavy, its belly lit by three bolts that strike the ground"""
    W, H = w * 16, h * 16
    c = Canvas(W, H, VIEW)
    lumps = ((16, 30, 15), (34, 20, 17), (56, 17, 16), (78, 18, 17), (98, 24, 16), (112, 33, 14), (28, 36, 15), (50, 37, 17), (74, 38, 17), (96, 38, 15))
    for y in range(H - 24):
        for x in range(W):
            best = None
            for n, (a, b, r) in enumerate(lumps):
                d = math.hypot(x - a, (y - b) * 1.15) / r
                if d < 1 and (best is None or n > best[1]):
                    best = d, n, (x - a) / r * .42 + (y - b) / r * .9 - math.sqrt(1 - d * d) * .55 + .22
            if best and y < 50:
                d, n, light = best
                c.dot(x, y, 'K' if d > .95 and not any(math.hypot(x - a, (y - b) * 1.15) / r < .9 for a, b, r in lumps) else
                      'r' if light < -.62 else 'R' if light < -.2 else 'Q')
    for x in range(8, W - 8):                                           # the belly
        for y in range(44, 51):
            if c.get(x, y) and y > 46 + JAG[(x // 2) % 24] * .5:
                c.dot(x, y, 'K' if y > 48 else 'Q')
    c.px[:, W // 2:] = c.px[:, :W // 2][:, ::-1]
    for n, (x, y1) in enumerate(((30, H - 8), (66, H - 3), (99, H - 10))):
        y = 34
        path = []
        while y < y1:
            step = (-5, 4, -3, 6, -4)[(n + len(path)) % 5]
            path.append((x, y, x + step, min(y1, y + 9)))
            x, y = x + step + (3 if step < 0 else -2), y + 8
        for a, b, d, e in path:
            for q in range(b, e + 1):
                p = round(a + (d - a) * (q - b) / max(1, e - b))
                c.dot(p, q, 'g').dot(p + 1, q, '*').dot(p + 2, q, 'G')
        a, b = path[-1][2], path[-1][3]
        for q, r in ((b, 6), (b + 1, 4)):
            for p in range(a - r, a + r + 2):
                if (p + q) % 2 or abs(p - a) < 3:
                    c.dot(p, q, 'G' if abs(p - a) > 2 else '*')
    return c


def afar(c, foot=8, seed=0):
    """What lies far below, as one sees it from the rim through a gap in the clouds: the picture `c` loses itself in haze at both ends and in heaped cloud at
    its foot and corners, so nothing of it is ruled. It lies on the open sky with sky on every side"""
    W, H = c.w, c.h
    heap = lambda k: max(math.sqrt(max(0, 1 - ((k - 9) / 11) ** 2)), math.sqrt(max(0, 1 - ((k - 24) / 9) ** 2)) * .75, .2)
    out = c.copy()
    for x in range(W):
        end = min(x, W - 1 - x)
        sink = 0 if end > 30 else (30 - end) ** 2 / 26
        for y in range(H):
            if y < sink + 4 and sink:
                out.dot(x, y, 0)
        for back, low, high in ((1, H - 9, 11), (0, H - 5, 10)):
            low -= max(0, 26 - end) * .75 * (1 if back else .55)                                    # the clouds stand higher at the ends
            k, thin = (x + 13 * back + seed) % 32, min(1, (end + 1 - back * 5) / 12)
            if thin <= 0:
                continue
            y0, y1 = round(low - high * heap(k) * thin ** .6), round(low + (4 - back * 2) * thin + (0, 1, 2, 2, 1, 0, 0, 1)[x // 2 % 8] * thin)
            for y in range(max(0, y0), H):
                if y > y1 + 1:
                    out.dot(x, y, 0) if not back else None
                else:
                    out.dot(x, y, ('w' if back else '*') if y < y0 + 2 else 'W' if back or y > y1 - 2 else 'w')
    return out


def land_and_cloud(w=10):
    """the far land, `w` x 4, with cloud round it"""
    return afar(far_land(w))
