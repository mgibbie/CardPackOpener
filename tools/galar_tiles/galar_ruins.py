"""Old stone of GALAR: arches, columns, altars, standing stones and broken walls, in one palette of fifteen. A set recolours it (grey-gold for the
glade, clay for the digs) and keeps the drawings."""
import math

from canvas import Canvas

# K outline; 1-6 stone, light to deep; m M n moss or dry weed, light to deep; s S steel; r R red; b blue; g gold
RUIN = {' ': 0, 'K': 1, '1': 2, '2': 3, '3': 4, '4': 5, '5': 6, '6': 7, 'm': 8, 'M': 9, 'n': 10, 's': 11, 'S': 12, 'r': 13, 'b': 14, 'g': 15}
RUIN_COLOURS = '3a3a44 f4ecd4 dcd0b4 beb298 9c927e 7c7468 5c5854 b4cc74 7ca054 4c7444 ccd0d0 8c9498 a8604c 6480a0 c49c58'.split()


def rnd(*k):
    """a number 0..1 that is always the same for the same place"""
    h = 2166136261
    for v in k:
        h = ((h ^ (int(v) & 255)) * 16777619) & 0xffffffff
    h ^= h >> 13
    return (h * 1274126177 >> 7 & 1023) / 1023


def block(c, x0, y0, x1, y1, k=2, face=True):
    """one squared stone: a light upper edge, a dark lower and right one"""
    ramp = '123456'
    c.rect(x0, y0, x1, y1, ramp[k])
    if face:
        c.h_line(x0, x1, y0, ramp[max(0, k - 1)])
        c.h_line(x0, x1, y1, ramp[min(5, k + 2)])
        c.v_line(x1, y0, y1, ramp[min(5, k + 1)])
    return c


def courses(c, x0, y0, x1, y1, wide=12, high=8, base=2, seed=0):
    """a wall of squared stones, every course shifted; it repeats in 24"""
    j = 0
    for y in range(y0, y1 + 1, high):
        x = x0 - (wide // 2 if j % 2 else 0)
        i = 0
        while x <= x1:
            a, b = max(x0, x), min(x1, x + wide - 1)
            if a <= b:
                k = base + (rnd(i % 2, j % 3, seed) > .66) - (rnd(i % 2, j % 3, seed + 9) > .8)
                block(c, a, y, b, min(y1, y + high - 1), k)
            x += wide
            i += 1
        j += 1
    return c


def pillar(c, x0, x1, y0, y1, seed=0, cap=True):
    """a square pillar: courses, lit on the left, dark on the right"""
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            t = (x - x0) / (x1 - x0)
            k = 1 if t < .22 else 2 if t < .62 else 3 if t < .84 else 4
            q = (y - y0) % 8
            half = (y - y0) // 8 % 2
            if q == 7:
                k = min(5, k + 2)
            elif q == 0:
                k = max(0, k - 1)
            elif x - x0 == ((x1 - x0) // 2 + (3 if half else -3)):
                k = min(5, k + 1)
            c.dot(x, y, '123456'[k])
    if cap:
        c.rect(x0 - 2, y0 - 5, x1 + 2, y0 - 1, '2').h_line(x0 - 2, x1 + 2, y0 - 5, '1').h_line(x0 - 2, x1 + 2, y0 - 1, '5').v_line(x1 + 2, y0 - 5, y0 - 1, '4')
    return c


def tufted(c, x0, x1, y, drop=(3, 5, 6, 4, 2, 0, 0, 2, 4, 7, 5, 3, 1, 0, 0, 1), letters='mMn', on=True):
    """moss or ivy that hangs down from a ledge at height y"""
    for x in range(x0, x1 + 1):
        h = drop[x % len(drop)]
        for v in range(h):
            if not on or c.get(x, y + v):
                c.dot(x, y + v, letters[0] if v == 0 else letters[1] if v < h - 1 else letters[2])
    return c


def broken_arch(wide=6, high=6, moss=True, inner=None):
    """An arch of which a third has fallen. The left pillar and more than half the ring stand; the right one ends in its first stones.
    One walks through the two middle columns; `inner`: the ring's own inner radius, when it is not as wide as the canvas lets it."""
    c = Canvas(16 * wide, 16 * high, RUIN)
    mid, inner, spring = 8 * wide - .5, inner or 8 * wide - 32 + 7, 16 * high - 51
    outer = inner + 18
    n = 13
    for y in range(c.h):
        for x in range(c.w):
            dx, dy = x - mid, y - spring
            r = math.hypot(dx, dy)
            if dy <= 0 and inner <= r <= outer:
                a = math.degrees(math.atan2(-dy, dx))                 # 180 left .. 0 right
                i = int(a / (180 / n))
                if 3 <= i < 6 and not (i == 5 and (r - inner) < 9):
                    continue                                          # the stones that fell
                f = (a / (180 / n)) % 1
                k = 1 if a > 125 else 2 if a > 60 else 3
                k += (rnd(i, 3) > .6) - (rnd(i, 5) > .75)
                if f < .1 or r > outer - 1.2:
                    k = max(0, k - 1) if a > 60 and f >= .1 else min(5, k + 2)
                if r < inner + 3:
                    k = 4 if a > 90 else 5
                c.dot(x, y, '123456'[max(0, min(5, k))])
    foot = 16 * high - 5
    a, b = int(mid - outer + .5), int(mid - inner + .5)
    pillar(c, a + 1, b - 1, spring + 6, foot - 5)
    pillar(c, c.w - b, c.w - a - 2, spring + 6, foot - 5)
    for x0, x1 in ((a - 1, b + 1), (c.w - b - 2, c.w - a)):
        block(c, x0, foot - 4, x1, foot, 2)
    if moss:
        tufted(c, a - 2, b + 2, spring + 1), tufted(c, c.w - b - 3, c.w - a + 2, spring + 1)
        for x in range(20, 50):
            y = next((v for v in range(c.h) if c.get(x, v)), None)
            if y is not None and rnd(x // 5, 2) > .35:
                for v in range((1, 2, 3, 3, 2, 1)[x % 6]):
                    c.dot(x, y + v, 'mMn'[min(v, 2)])
    c.outline('K')
    return c


def shield_and_sword(c, x, y):
    """an old round shield that leans on an old sword, its point in the stone; x, y: the middle of its foot"""
    for i in range(24):                                     # blade
        c.dot(x + 4, y - 3 - i, 'S').dot(x + 5, y - 3 - i, 's').dot(x + 6, y - 3 - i, 'S' if i % 7 else 'r')
    c.dot(x + 5, y - 27, 's')
    c.rect(x + 1, y - 9, x + 9, y - 8, 'g').h_line(x + 1, x + 9, y - 7, 'r')
    return c


def altar(relics=True):
    """A round altar, 5 x 5: two low steps, a drum on them, and upon it the old sword stuck upright and the shield before it; or bare."""
    c = Canvas(80, 80, RUIN)
    def drum(cy, rx, ry, h, base=1):
        for y in range(80):
            for x in range(80):
                u = (x - 39.5) / rx
                if abs(u) > 1:
                    continue
                e = ry * math.sqrt(1 - u * u)
                if cy - e <= y <= cy + e:
                    d = u * u + ((y - cy) / ry) ** 2
                    ring = .62 < d < .72
                    c.dot(x, y, 'K' if False else '4' if ring else '1' if d > .9 and (u < .2 or y < cy) else '2' if u + (y - cy) / ry * .4 < .35 else '3')
                    if not ring and d > .72 and int(math.degrees(math.atan2((y - cy) / ry, u)) + 180) % 30 < 2:
                        c.dot(x, y, '4')
                elif cy < y <= cy + e + h:
                    k = 2 if u < -.45 else 3 if u < .35 else 4 if u < .8 else 5
                    if int(math.degrees(math.asin(u)) + 90) % 24 < 2:
                        k = min(5, k + 1)
                    if y > cy + e + h - 1:
                        k = 5
                    c.dot(x, y, '123456'[k])
    drum(54, 37, 17, 7), drum(47, 27, 11, 6), drum(39, 16, 6.5, 8)
    tufted(c, 4, 17, 58), tufted(c, 58, 74, 60)
    c.outline('K')
    if relics:
        r = Canvas(80, 80, RUIN)
        for i in range(27):                                 # the sword, its point in the stone
            r.dot(42, 11 + i, 's').dot(43, 11 + i, 's').dot(44, 11 + i, 'S')
        for q in ((43, 15), (43, 22), (42, 27), (43, 32)):
            r.dot(*q, 'r')
        r.rect(37, 10, 49, 12, 'g').h_line(37, 49, 12, 'r').rect(42, 3, 44, 9, 'r').v_line(42, 3, 9, 'g').rect(41, 0 + 1, 45, 3, 'g')
        for y in range(22, 42):                             # the shield before it
            for x in range(24, 44):
                d = math.hypot((x - 33.5) / 8.6, (y - 31.5) / 9.4)
                if d <= 1:
                    k = 's' if d > .8 and x + y < 64 else 'S' if d > .8 else 'b' if d > .34 else 'g'
                    if .34 < d <= .8 and (abs(x - 33.5) < 1 or abs(y - 31.5) < 1):
                        k = 'S'
                    if (x, y) in ((29, 27), (38, 36), (30, 36), (37, 27)):
                        k = 'r'
                    r.dot(x, y, k)
        c.paste(r.outline('K', inside=False), 0, 0)
    return c


def fallen(w=2):
    """the fallen stones of an arch, w x 1"""
    c = Canvas(16 * w, 16, RUIN)
    for i, (x, y, a, b) in enumerate(((2, 6, 10, 8), (14, 8, 8, 6), (20, 3, 10, 10))):
        if x + a <= 16 * w:
            block(c, x, y, x + a - 1, y + b - 1, 1 + i % 2)
            c.h_line(x + 1, x + a, y + b, 'n') if y + b < 16 else None
    return tufted(c, 0, 16 * w - 1, 3, (0, 0, 2, 3, 2, 0, 0, 0)).outline('K')
