"""The snowfields: firs bowed under their snow, footprints too big, trees split by the snow that came down, slabs and towers of ice, the crevice."""
import math

import hisui_frost as frost
from canvas import Canvas
from gymkit import ellipse, polygon
from hisui import LEAF, ROCK
from hisui_kit import rock_face
from hisui_mass import Egg, mass
from hisui_plants import shade, trunk

ICE = frost.ICE


def line(c, x0, y0, x1, y1, r, ink):
    """a line without gaps, however long; r: how much thicker than one point"""
    n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))))
    for i in range(n + 1):
        x, y = round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n)
        c.rect(x, y, x + r, y + r, ink)
    return c


def pillow(c, x, y, rx, ry, green=3):
    """one bough of a fir with a pillow of snow on it: needles look out under it"""
    for q in range(int(y - ry), int(y + ry) + green + 1):
        for p in range(int(x - rx) - 1, int(x + rx) + 2):
            f = ((p - x) / rx) ** 2
            low = ((q - y - green) / ry) ** 2 + f
            on = ((q - y) / ry) ** 2 + f
            if on <= 1 and q < y + ry * .75 - (p * 5 % 4) * .5:
                k = (p - x) / rx * .5 + (q - y) / ry * .75
                c.dot(p, q, 'E' if on > .84 and k > -.35 else 'a' if k < .12 else 'G' if k < .5 else 'E')
            elif low <= 1 and q > y - 1 and not (q > y + ry and p * 3 % 5 == 0):
                k = (p - x) / rx
                c.dot(p, q, 'K' if low > .84 else 'l' if k < -.45 and q < y + ry else 'L' if k < .1 else 'd' if k < .6 else 'D')
    return c


def bowed_fir():
    """a fir with so much snow on it that it bends: the common snowy fir, its trunk true, its upper half bowed to the right and the tip hanging; 2 x 3"""
    from hisui_plants import snow_fir
    a, c = snow_fir(), Canvas(32, 48, LEAF)
    rows = [y for y in range(48) if a.px[y].any()]
    top, foot = rows[0], 38
    for Y in range(48):                                                     # every row is fetched from the straight one, so that none is left out
        for x in range(32):
            t = max(0, foot - Y) / (foot - top - 5)
            y = round(Y - 5 * max(0, t - .5) / .5) if t < 1.01 else -1
            n = round(11.5 * min(1, t) ** 1.9)
            if top <= y < 48 and x - n >= 0 and a.px[y, x - n]:
                c.px[Y, x] = a.px[y, x - n]
    pillow(c, 27.6, 12.6, 3.4, 3, 3)
    for x, y in ((28, 18), (29, 19), (30, 20), (29, 20)):
        c.dot(x, y, 'D' if x < 30 else 'K')
    for Y in range(8, 36):                                                  # its lee side has a line, or it would melt into the snow behind it
        x = max((x for x in range(32) if c.px[Y, x]), default=0)
        if x:
            c.dot(x, Y, 'K' if Y % 7 else 'D')
    return c


def giant_print():
    """a footprint far too big, 3 x 3, sunk into the snow: a broad sole and three toes, walked over"""
    c = Canvas(48, 48, LEAF)
    parts = ((23.5, 28, 14.5, 14), (9.5, 10.5, 5, 5.6), (23.5, 7, 5.4, 5.8), (37.5, 10.5, 5, 5.6))
    inside = lambda x, y, g=0.: any(((x - a) / (r + g)) ** 2 + ((y - b) / (q + g)) ** 2 <= 1 for a, b, r, q in parts)
    for y in range(48):
        for x in range(48):
            if inside(x, y):
                wall = not inside(x - 2, y - 3) or not inside(x, y - 3)
                rim = not inside(x + 1, y + 1)
                c.dot(x, y, 'E' if wall else 'a' if rim else 'G')
            elif inside(x, y, 1.6) and (inside(x - 2, y - 2) or (x + y) % 3 == 0):
                c.dot(x, y, 'a')
    for x, y in ((18, 26), (28, 31), (20, 36), (30, 23)):
        c.h_line(x, x + 3, y, 'E')
    return c


def crevice():
    """a cleft in the wall, 3 x 3, so narrow that one goes in sideways; its middle is the door"""
    c = rock_face(3, 3)
    at = lambda y, s: 23.5 + math.sin(y / 5.5) * 1.8 + s * (1.4 + 5.6 * (y / 47) ** .8) + s * ((0, 1, 0, -1, 1, 0)[(y // 4) % 6]) * .8
    for y in range(4, 48):
        a, b = round(at(y, -1)), round(at(y, 1))
        c.rect(a - 3, y, a - 1, y, 'a' if y % 9 > 1 else 'b').dot(a - 3, y, 'c').dot(a - 1, y, 'e')
        c.rect(b + 1, y, b + 3, y, 'd').dot(b + 3, y, 'f')
        c.rect(a, y, b, y, 'x').dot(a, y, 'K').dot(b, y, 'K')
    for y in range(4):
        c.rect(22 - y // 2, y, 25 + y // 3, y, 'K' if y == 3 else 'e')
    return c


def split_tree():
    """a thick trunk the snow has snapped: what is left stands up in long splinters, all bent the one way, 3 x 3"""
    c = shade(Canvas(48, 48, LEAF), 31, 44, 13, 3, False)
    prongs = ((40, 7, 33, 6), (35, 8, 24, 1), (30, 8, 14, 9), (26, 7, 6, 21))      # foot, breadth, tip
    for n in (0, 3, 1, 2):
        x, w, tx, ty = prongs[n]
        polygon(c, [(x - w, 46), (x - w, 32), (tx, ty), (x + 1, 30), (x + 1, 46)], 'K')
        polygon(c, [(x - w + 1, 45), (x - w + 1, 32), (tx + 1, ty + 2), (x, 31), (x, 45)], 'e')
        polygon(c, [(x - w + 1, 45), (x - w + 1, 32), (tx + 1, ty + 2), (x - w + 3, 32), (x - w + 3, 45)], 'o')
        polygon(c, [(x - 1, 45), (x - 1, 32), (tx + 2, ty + 4), (x, 31), (x, 45)], 'b')
    for x, y, n in ((21, 38, 2), (29, 36, 3), (35, 40, 3), (27, 43, 2)):
        c.v_line(x, y, y + n, 'K')
    for x, y, r in ((24, 45, 7), (37, 46, 7), (31, 46, 5)):
        ellipse(c, x, y, r, 2.2, 'a')
    for x, y in ((20, 32), (28, 31), (34, 30)):
        c.h_line(x - 1, x + 3, y, 'a').h_line(x, x + 2, y + 1, 'G')
    return c


def fallen_split():
    """a trunk that lies down the hill, its broken end up, snow on its back, 3 x 3"""
    c = Canvas(48, 48, LEAF)
    polygon(c, [(38, 8), (45, 14), (15, 45), (6, 38)], 'K')
    polygon(c, [(38, 10), (43, 14), (15, 43), (8, 38)], 'b')
    polygon(c, [(38, 10), (41, 12), (11, 40), (8, 38)], 'e')
    line(c, 37, 11, 9, 37, 0, 'o')
    for k in (0, 1, 2):
        x, y = 34 - k * 9, 15 + k * 9
        line(c, x, y, x + 3, y + 3, 0, 'K')
    for x, y, tx, ty in ((37, 10, 40, 0), (40, 12, 47, 1), (43, 15, 47, 8)):
        polygon(c, [(x - 4, y + 1), (tx, ty), (x + 3, y + 3)], 'K')
        polygon(c, [(x - 2, y + 1), (tx, ty + 2), (x + 1, y + 3)], 'e')
        line(c, x - 2, y + 1, tx - 1, ty + 2, 0, 'o')
    for x, y, tx, ty in ((26, 22, 13, 18), (17, 31, 3, 28), (29, 28, 33, 40)):              # boughs
        line(c, x, y, tx, ty, 1, 'K'), line(c, x, y, tx + 1, ty, 0, 'e')
    for x, y, r in ((29, 18, 4), (18, 29, 3), (9, 41, 6), (17, 44, 5)):
        ellipse(c, x, y, r, 2.2, 'a')
        c.h_line(int(x) - r + 1, int(x) + r - 1, int(y) + 2, 'G')
    return c


def slide(wide=5):
    """what an avalanche leaves: broken blocks of snow, 5 x 3 or 3 x 2"""
    if wide == 3:
        e = [Egg(13, 20, 11, 9, 0, -14, 3.), Egg(33, 18, 12, 11, 1, 10, 3.), Egg(23, 26, 7, 4.5, 6, 0, 2.6), Egg(42, 27, 4.4, 3.4, 5)]
        return mass(48, 32, e, 'aaGEE', LEAF, 'E', seam='E')
    e = [Egg(20, 30, 17, 14, 0, -12, 3.2), Egg(46, 22, 18, 17, -2, 9, 3.2), Egg(65, 34, 12, 11, 2, -8, 3.), Egg(36, 39, 11, 7, 8, 6, 2.8), Egg(10, 41, 7, 5, 8), Egg(55, 43, 5, 3.6, 9), Egg(74, 44, 4.4, 3, 8)]
    return mass(80, 48, e, 'aaGEE', LEAF, 'E', seam='E')


def slab(w=5, h=4):
    """a slab of old ice that has broken up out of the ground and stands aslant, like a ramp to nowhere; snow on its back"""
    W, H = w * 16, h * 16
    c = Canvas(W, H, ICE)
    up, lip = [(2, H - 14), (W - 22, 3), (W - 4, 12), (22, H - 5)], 13
    polygon(c, [(2, H - 14), (W - 22, 2), (W - 3, 11), (W - 3, H - 14), (W - 12, H - 5), (22, H - 3)], 'K')
    polygon(c, [(22, H - 6), (W - 4, 12), (W - 4, H - 14), (W - 13, H - 6)], 'e')
    for k, ink in ((0, 'c'), (1, 'b'), (7, 'd'), (15, 'f'), (16, 'f'), (24, 'g')):                 # its beds, each with its own blue
        for x in range(24, W - 4):
            y = round(H - 6 + (12 - H + 6) * (x - 22) / (W - 26)) + k
            if c.get(x, y) == ICE['e']:
                c.dot(x, y, ink)
    for x in range(30, W - 6, 11):
        y = round(H - 6 + (18 - H) * (x - 22) / (W - 26)) + 3
        for q in range(y, H - 7):
            if c.get(x, q) and (q // 5 + x) % 4:
                c.dot(x + (q % 7 == 0), q, 'f')
    polygon(c, up, 'a')
    polygon(c, [(12, H - 12), (W - 23, 7), (W - 11, 13), (24, H - 7)], '*')
    line(c, 22, H - 5, W - 4, 12, 0, 'b')
    for x, y, n in ((34, H - 26, 9), (W - 30, 15, 6), (26, H - 14, 6)):
        line(c, x, y, x + n, y - n * .55, 0, 'b')
    line(c, 2, H - 14, W - 22, 2, 0, 'K'), line(c, W - 22, 2, W - 3, 11, 0, 'K'), line(c, 2, H - 14, 12, H - 8, 0, 'K')
    for x, y, r in ((12, H - 5, 9), (30, H - 3, 11), (W - 14, H - 5, 10), (46, H - 3, 11)):
        ellipse(c, x, y, r, 2.6, '1'), ellipse(c, x - 1, y - 1, r - 2, 1.6, '*')
    return c


def tower(w=7, h=10):
    """a tower of ice, w x h: tall upright prisms grown together, each with three faces, their tops cut aslant; a foot of snow. Its sides are straight
    up, so its height costs next to nothing"""
    W, H = w * 16, h * 16
    c = Canvas(W, H, ICE)
    foot = H - 8
    for x, r, top, inks in ((40, 11, 26, 'bce'), (72, 11, 12, 'bdf'), (20, 11, 66, 'ace'), (92, 11, 52, 'cef'), (56, 15, 2, 'abd'), (8, 7, 100, 'bce'), (105, 6, 96, 'cdf'), (34, 11, 84, 'abd'), (78, 11, 78, 'bce')):
        r = min(r, x - 1, W - 2 - x)
        m1, m2 = x - round(r * .3), x + round(r * .45)
        for p in range(x - r, x + r + 1):
            s = top + round(abs(p - m1) * (.9 if p < m1 else .62))
            for y in range(s, foot):
                edge = p in (x - r, x + r)
                k = 'K' if edge else inks[0] if p < m1 else inks[1] if p < m2 else inks[2]
                if p in (m1, x - r + 1) and not edge:
                    k = '*'
                c.dot(p, y, k)
            c.dot(p, s, 'K').dot(p, s + 1, 'K' if p in (x - r, x + r) else '*')
            if p != x - r and p != x + r:
                c.dot(p, s + 2, '*' if p < m2 else 'a').dot(p, s + 3, '1' if p % 3 else c.get(p, s + 5) or '1')
    for x, y, n in ((51, 44, 7), (60, 98, 5), (30, 108, 6), (74, 112, 6), (17, 92, 5), (91, 84, 5), (49, 134, 6)):
        line(c, x, y, x + n, y - n, 0, '*')
    for n in range(11):
        x, r = 6 + n * 10, (9, 7, 10, 8)[n % 4]
        ellipse(c, x, H - 6 + n % 2, r, 4.4, '2')
    for n in range(11):
        x, r = 6 + n * 10, (9, 7, 10, 8)[n % 4]
        ellipse(c, x - 1, H - 7 + n % 2, r - 1, 3.2, '*' if n % 3 else '1')
    return c


def black_ore(wide=5):
    """a wall of black ore, wide x 2, to be set into the last two rows of `C`: heavy angular lumps with cold faces"""
    c = Canvas(wide * 16, 32, ROCK).rect(0, 0, wide * 16 - 1, 31, 'K')
    for x0 in range(-32, wide * 16, 32):
        for x, y, r, q, turn in ((8, 8, 8, 9, 0), (24, 6, 8, 8, 1), (15, 17, 7, 8, 1), (31, 18, 8, 9, 0), (6, 26, 9, 8, 1), (22, 27, 9, 8, 0)):
            x += x0
            pts = [(x - r, y - 1), (x - r * .4, y - q), (x + r * .5, y - q + 1), (x + r, y + 1), (x + r * .5, y + q - 1), (x - r * .5, y + q)]
            polygon(c, pts, 'K')
            mid = (x - 1, y - 2) if turn else (x + 1, y - 1)
            inner = [(x + (a - x) * .84, y + (b - y) * .84) for a, b in pts]
            polygon(c, inner, 'x')
            polygon(c, [inner[0], inner[1], inner[2], mid], 'f'), polygon(c, [inner[0], mid, inner[5]], 'x'), polygon(c, [inner[2], inner[3], mid], 'K')
            line(c, inner[0][0] + 1, inner[0][1], inner[1][0], inner[1][1], 0, 'd')
            c.dot(round(inner[1][0]) + 1, round(inner[1][1]) + 1, 'a').dot(round(mid[0]), round(mid[1]), 'c')
    return c.h_line(0, wide * 16 - 1, 31, 'K')


def dune(w=5, turn=0):
    """A ridge of drifted snow, w x 1, one walks over it: a long line that swells and tapers, its windward side bright, a soft shade that thins out to lee"""
    W = w * 16
    c = Canvas(W, 16, LEAF)
    for x in range(3, W - 3):
        t = (x - 3) / (W - 7)
        crest = 6 + 2.2 * math.sin(t * math.pi * 2 + turn) + (1 - 2 * t) * (1 if turn else -1)
        deep = 5.4 * math.sin(math.pi * t) ** .7 * (1 - .35 * t)
        y = round(crest)
        if deep > 1:
            c.dot(x, y - 1, 'a')
        if deep > 2.4:
            c.dot(x, y - 2, 'a')
        for k in range(max(1, round(deep))):
            c.dot(x, y + k, 'E' if deep > 2.6 and k < deep * .5 else 'G')
    return c


def put_dunes(s):
    from build import Layer
    for name, c in (('long ridge of drifted snow', dune()), ('ridge of drifted snow', dune(3, 2))):
        s.thing(name, [Layer(c, 'leaf')], 0, on=True)
    return s


def ribs(s, c='N', name='snow the wind has ribbed'):
    """`N`: long low ribs, all across the wind; each three tiles hold other ends"""
    from build import Layer
    from hisui import rim, tile
    marks = {}
    for x0, y0, n in ((1, 5, 12), (10, 12, 6)):
        for k in range(n):
            y = y0 + (k in (0, n - 1))
            marks[(x0 + k) % 16, y % 16] = 'E' if 2 < k < n - 3 else 'G'
            marks[(x0 + k) % 16, (y - 1) % 16] = 'a'
            if 3 < k < n - 2:
                marks[(x0 + k) % 16, (y + 1) % 16] = 'G'

    def one(x, y, near):
        d, side = rim(x, y, near, 8)
        if side and d < 1:
            return None
        if side and d < 2:
            return 'G' if (x + y) % 3 else None
        return marks.get((x, y), 'G' if (x * 7 + y * 5) % 23 == 0 else None)
    from hisui import around
    s.letters[c] = {'name': name, **around(lambda near: s.ground_tile([Layer(tile(near, one, LEAF), 'leaf')], 0, 'lawn')), 'joins': 'CKX'}
    return s
