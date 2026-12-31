"""AlolaUltraRuin: a world that is Hau'oli long after its end: the same shopping street, its towers snapped, its lamps dead, sand over all."""
import math

from beach import drifts
from build import Layer
from canvas import Canvas
from coast import flat_slabs, FLOOR
from grounds import letter, paved
from gymkit import line, polygon
from hauoli import asphalt
from marina import QUAY
from modern import FLOOR16, storeys
from shops import mall, shop
from white import AQUA, CORAL, SUNNY
from jungle import mirrored
from worlds import earth, holes, lay_sky, leaves, RIFT, sky, stone, world

GROUND = 'd8c490 c0a874 9c8458'
SKY = 'f8e8a0 e8cc70 d8b458 c49c48 a88040 8c6838 6c5030 584028 443024 342420 c0a874 d8c490 9c8458 f4dc88 705c40'.split()
S = {' ': 0, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, 'a': 7, 'b': 8, 'c': 9, 'K': 10, 'g': 11, 'h': 12, 'e': 13, 'l': 14, 'd': 15}


def dusty(colours, f=.40, to='b09868', **swap):
    """a palette after a hundred years of sand; swap: number of a colour -> another one"""
    t = [int(to[i:i + 2], 16) for i in (0, 2, 4)]
    out = ['%02x%02x%02x' % tuple(round(int(c[i * 2:i * 2 + 2], 16) * (1 - f) + t[i] * f) for i in range(3)) for c in colours]
    for k, v in swap.items():
        out[int(k[1:]) - 1] = v
    return out


DEAD = dict(_1='3c3038', _10='6c6058', _11='4c4244')
WARM, COOL = dusty(SUNNY, .5, **DEAD), dusty(CORAL, .52, _15='4c8c84', **DEAD)
GREY = dusty('3c4668 dcd4cc b8b0b0 9890a0 706c88 f4f0e4 dcd8d0 b4b0b0 8c8890 6c6058 4c4244 a08060 70503c ffffff b05048'.split(), .25, **DEAD)
STREET = dusty(QUAY, .42)


def snap(c, front, back=None, x0=0, x1=None, floor=16, base=0):
    """breaks the top off: front(x) is the edge of the near wall, back(x) that of the wall behind the open rooms; bent rods stand out of it"""
    x1 = c.w - 1 if x1 is None else x1
    for x in range(c.w):
        f = int(front(x))
        b = min(f, int(back(x))) if back and x0 <= x <= x1 else f
        for y in range(0, f):
            if y < b or not x0 <= x <= x1:
                c.dot(x, y, 0)
            else:
                k = (y - base) % floor
                c.dot(x, y, 'K' if y == b or k == 0 else 'v' if k < 3 else 'V' if (x - x0) % 22 in (0, 1) else 'G' if k < 9 else 'g')
        if c.get(x, f):
            c.dot(x, f, 'K').dot(x, f + 1, '*').dot(x, f + 2, 'w')
    return c


def jag(*points):
    """a broken line through points, with teeth"""
    def y(x):
        for (a, b), (d, e) in zip(points, points[1:]):
            if a <= x <= d:
                return b + (e - b) * (x - a) / max(1, d - a) + (0, 3, 1, -2, 2, 4, -1, 1, -3, 2)[(x // 4 + x // 13) % 10] + (x % 4 == 3)
        return points[-1][1]
    return y


def rods(c, *at):
    for x, y, n, lean in at:
        for k in range(n):
            c.dot(x + round(lean * (k / n) ** 2 * 6), y - k, 'T')
    return c


def sunk(c, deep=5, wave=.21, shift=0):
    """the sand has come up its foot"""
    for x in range(c.w):
        top = c.h - deep + round(2.4 * math.sin(x * wave + shift) + 1.2 * math.sin(x * wave * 2.3))
        c.v_line(x, max(0, top), c.h - 1, 0)
    return c


def hole(c, x, y, w=13, h=9):
    """a pane that is gone"""
    c.rect(x, y, x + w, y + h, 'G')
    return c.art(x, y, ['*g*  *g ', ' *    * ', '      * ']).art(x + w - 5, y + h - 2, ['     *', '  * g*', ' *g*g*'])


def crack(c, x, y, n, turn=1):
    for k in range(n):
        c.dot(x + turn * ((k * 3 // 4) % 5 + k // 5), y + k, 'K' if k % 5 else 'V')
    return c


def dead_shop(sign, top, tear):
    """one of the street's shops: the roof broken in, the panes gone, the blind in rags"""
    c = shop(sign, top='none')
    for x in (8, 48):
        hole(c, x + 1, 64)
        c.rect(x + 1, 74, x + 13, 74, 'V')
    c.rect(33, 65, 46, 79, 'G').rect(33, 65, 36, 79, 'T').v_line(36, 65, 79, 'K')
    for x in range(tear, tear + 18):                              # rags
        c.v_line(x, 53 + (x * 5 % 7) // 2, 60, 'V' if x % 3 else 'v')
    snap(c, jag(*top), base=2)

    return sunk(rods(c, (14, int(jag(*top)(14)), 6, -1), (60, int(jag(*top)(60)), 7, 1)), shift=tear)


def dead_mall():
    """what the mall has become: half its name, its middle fallen in"""
    c = mall()
    for x in (26, 42, 58, 74, 90, 106):
        hole(c, x + 1, 61)
    for x in (26, 42, 90, 106):
        hole(c, x + 1, 95)
    c.rect(57, 97, 86, 111, 'G').rect(57, 97, 60, 111, 'T').rect(82, 97, 86, 111, 'T')
    for x in range(92, 120):
        c.v_line(x, 84 + (x * 5 % 9) // 2, 90, 'V' if x % 4 else 'v')
    top = jag((0, 24), (10, 21), (26, 34), (60, 38), (74, 62), (90, 74), (104, 58), (118, 44), (124, 52), (143, 66))
    snap(c, top, jag((62, 38), (84, 46), (104, 44), (118, 46)), 62, 118, base=8)
    rods(c, (18, 22, 8, 1), (66, 48, 10, -1), (108, 52, 9, 1), (134, 58, 8, 1))
    crack(c, 16, 60, 36)
    return sunk(c, 6)


def tower(wide, high, drop, seed=0):
    """a block of glass and concrete snapped in its upper half: one looks into its rooms"""
    c = Canvas(wide * 16, high * 16)
    m = c.w - 1
    c.box(0, 0, m, c.h - 1, 'K', 'W').v_line(1, 0, c.h, '*').rect(m - 3, 0, m - 1, c.h - 1, 'v')
    storeys(c, 8, 0, m - 8, high - 1, FLOOR16)
    for n, (i, f) in enumerate((i, f) for f in range(high - 1) for i in range((c.w - 16) // 8)):
        if (n * 7 + seed) % 5 < 2:                                  # panes that are gone
            x, y = 9 + i * 8, f * 16 + 2
            c.rect(x + (1 if i % 2 else 1), y, x + 5, y + 6, 'K' if (n + seed) % 3 else 'G')
    c.rect(8, c.h - 16, m - 8, c.h - 1, 'G').h_line(8, m - 8, c.h - 16, 'K')
    for x in range(8, m - 8, 16):
        c.rect(x, c.h - 15, x + 3, c.h - 1, 'W').v_line(x + 3, c.h - 15, c.h - 1, 'V').v_line(x, c.h - 15, c.h - 1, 'K')
    e = jag((0, 6), (m * .3, 10), (m * .55, drop * .55), (m, drop))
    snap(c, e, jag((0, 14), (m * .5, 8), (m * .8, drop * .5), (m, drop - 8)), int(m * .3), m)
    rods(c, *((int(m * k), int(e(int(m * k))) + (0 if k < .3 else -int(drop * .25)), 9, s) for k, s in ((.1, -1), (.24, 1), (.7, 1), (.92, 1))))
    crack(c, 10, 34, 40)
    return sunk(c, 6, .17, seed)


def fallen():
    """the piece that came down: a corner of a tower with its floors on edge, five wide and three high"""
    c = Canvas(80, 48)
    polygon(c, [(4, 46), (18, 10), (44, 3), (58, 18), (76, 46)], 'V')
    polygon(c, [(4, 46), (18, 10), (44, 3), (36, 46)], 'W')
    for k in range(4):
        a, b = (9 + k * 7.6, 38 - k * 1), (20 + k * 7, 12 - k * 2)
        for j in range(3):
            t0, t1 = j / 3 + .06, (j + 1) / 3 - .04
            p = [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) for t in (t0, t1)]
            polygon(c, [p[0], p[1], (p[1][0] + 4.6, p[1][1] - 1.2), (p[0][0] + 4.6, p[0][1] - .8)], 'K' if (k + j) % 3 == 0 else 'g')
    for k in range(3):
        line(c, 44 + k * 5, 10 + k * 9, 40 + k * 2, 44, .8, 'K')
        line(c, 46 + k * 5, 10 + k * 9, 60 + k * 6, 44, .6, 'v')
    c.outline('K')
    rods(c, (52, 10, 9, 1), (60, 20, 8, 1), (24, 8, 7, -1))
    return sunk(c, 5, .25)


def dead_lamp():
    """a street lamp bent over, its glass gone"""
    c = Canvas(32, 32)
    pts = [(8, 30), (8, 12), (11, 6), (17, 5), (22, 9)]
    for a, b in zip(pts, pts[1:]):
        line(c, *a, *b, 1.6, 'K')
    for a, b in zip(pts, pts[1:]):
        line(c, *a, *b, .5, 'v')
    c.art(17, 8, [' KKKKK ', 'KvvVVVK', 'KgK KGK', 'KK   KK', ' K   K ']).art(4, 27, [' KKKKKKK ', 'KwvvvVVVK', 'KKKKKKKKK'])
    return c


def heap():
    """rubble, two wide and one high"""
    c = Canvas(32, 16)
    for x, y, w, h, v in ((1, 8, 9, 6, 'v'), (8, 4, 10, 10, 'W'), (17, 7, 7, 7, 'v'), (23, 9, 8, 5, 'V'), (12, 10, 9, 5, 'w')):
        c.box(x, y, x + w, y + h, 'K', v).h_line(x + 1, x + w - 1, y + 1, '*')
    return rods(c, (14, 4, 4, 1), (26, 9, 5, 1))


def far(wide=8):
    """the broken skyline"""
    c = Canvas(wide * 16, 64, S)
    for n, (x, w, h, d) in enumerate(((2, 14, 30, 12), (19, 10, 46, 8), (32, 18, 22, 10), (52, 13, 56, 20), (68, 9, 26, 6), (80, 17, 40, 16), (100, 11, 20, 8), (113, 12, 50, 14))):
        for i in range(w):
            top = 60 - h + round(d * (i / w if n % 2 else 1 - i / w)) + (0, 3, 1)[i // 3 % 3]
            c.v_line(x + i, top, 62, 'd' if i < 2 else 'a' if i < w - 3 else 'b')
            for y in range(top + 5, 58, 6):
                if i % 4 in (1, 2) and 1 < i < w - 2 and (i // 4 + y + n) % 3:
                    c.rect(x + i, y, x + i, y + 2, '5')
    return c


def haze(x, y):
    x, y = x % 16, y % 16
    return '2' if y in (5, 6) and 2 < x < 14 else '4' if y == 13 and (x < 6 or x > 12) else '3'


def edge(x, y):
    x %= 16
    top = 10 + (0, 0, 1, 1, 1, 0, -1, -1, 0, 0, 1, 1, 0, 0, -1, 0)[x]
    return '2' if y < 3 else '1' if y < top - 2 else 'l' if y < top else 'd' if y == top else 'e' if y < top + 3 else 'g'


def torn(x, y):
    """the old road, cracked"""
    x, y = x % 16, y % 16
    return 'h' if (x, y) in ((2, 3), (3, 4), (4, 4), (5, 5), (5, 6), (6, 7), (7, 7), (8, 8), (6, 8), (5, 9), (12, 12), (13, 13), (14, 13)) else asphalt(x, y)


def broken_slabs(x, y):
    return 'd' if (x % 16, y % 16) in ((3, 10), (4, 11), (5, 11), (6, 12), (11, 2), (12, 3), (12, 4), (13, 5)) else flat_slabs(x, y)


def blown():
    """sand blown right over a road, four wide and three high: thick in the middle, thin at its ends, walked on"""
    c = Canvas(64, 48, S)
    for y in range(48):
        for x in range(64):
            u, v = (x - 31.5) / 31, (y - 24 - 4 * math.sin(x * .1 + .6)) / 20
            d = math.hypot(u, v) + .07 * math.sin(x * .55) + .05 * math.sin(y * .8 + x * .2)
            if d < .78:
                w = (y + round(1.7 * math.sin(x * .24 + 1))) % 9
                c.dot(x, y, 'h' if w == 0 and u + v < .3 and d < .66 else 'e' if w == 3 and u > -.3 and d < .6 else 'g')
            elif d < .86:
                c.dot(x, y, 'e' if v > .1 else 'h' if (x + y) % 3 else 'g')
            elif d < 1.02 and (x * 5 + y * 3) % 7 < 2:
                c.dot(x, y, 'g')
    return c


def make(general):
    s = world('UltraRuin', general, leaves('c8b868 a08c48 786434 4c3c28', GROUND, '80703c', bark='b09070 6c5444 8c6c50 443430'), stone('dcd0b0 bcac8c 9c8c74 7c6c60 5c5050 443c40 302a30', GROUND),
              None, earth('ecd8a0 d4bc80 b0945c 846c44', GROUND),
              {'grey': GREY, 'sky': SKY, 'floor': STREET, 'rift': RIFT, 'cool': COOL, 'warm': WARM}, letters=('.', ',', 's', 'C', 'm', 'S', 'v', '<', '>'))
    sky(s, 'sky', S, edge, haze)
    lay_sky(s, 'broken skyline', far(6), 'sky')
    lay_sky(s, 'broken skyline, turned', mirrored(far(6)), 'sky')
    a = s.letters
    a['#'] = letter(s, 'the old pavement, cracked', 'floor', FLOOR, paved(broken_slabs, 'ab', 'd'), joins='r')
    a['r'] = letter(s, 'the old road, cracked', 'floor', FLOOR, paved(torn, 'ab', 'h'))
    s.know('paving', a['#']['blob'])
    s.know('asphalt', a['r']['blob'])
    drifts(s, ('asphalt', 'paving'), 'sky', {'a': 12, 'b': 11, 'c': 13, 'd': 13})
    s.thing('sand over the road', [Layer(blown(), 'sky')], 0, open_=[(x, y) for x in range(4) for y in range(3)], grounds=('asphalt',), on=True, note='blown right across: walked on; half of it may lie on the pavement')
    front = ('lawn', 'paving')
    s.thing('dead malasada shop', [Layer(dead_shop('doughnut', ((0, 24), (24, 18), (44, 6), (56, 12), (79, 34)), 53), 'warm')], 1, grounds=front)
    s.thing('dead mall', [Layer(dead_mall(), 'cool')], 2, grounds=front)
    s.thing('snapped tower', [Layer(tower(6, 9, 62), 'grey')], 2, grounds=front)
    s.thing('snapped tower, turned', [Layer(mirrored(tower(6, 9, 62)), 'grey')], 2, grounds=front)
    s.thing('fallen piece of a tower', [Layer(fallen(), 'grey')], 1, grounds=front)
    s.thing('dead lamp', [Layer(dead_lamp(), 'grey')], 1, grounds=front, on=True)
    s.thing('rubble', [Layer(heap(), 'grey')], 0, grounds=('lawn', 'paving', 'asphalt'), on=True)
    holes(s, ('lawn', 'asphalt'))
    return s, NOTE


NOTE = "A dead Hau'oli under a dirty yellow sky. # is cracked pavement, r cracked road. No building opens. The snapped tower and the skyline have a turned twin, and keep # in patches: its cracks come back every tile. 'sand over the road' 4x3 and 'sand drift' 2x1 (on the lowest row of a kerb or a road) break the long straight kerbs: one every ten tiles or so. Buildings stand on lawn or # whole."
