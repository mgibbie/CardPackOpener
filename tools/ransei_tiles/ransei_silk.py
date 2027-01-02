"""CHRYSALIA's own things: silk on poles, cocoons and webs, the alchemist's tent, the beanstalk, the giant ball, raked gravel, the palisade of two lords. One bank, `silk`"""
import math

from build import Layer
from canvas import Canvas
from hisui_inside import ellipse, line, polygon

# K outline, w v V white to grey, c C P violet light to deep, p pink, g G green, t T wood, y gold, r R red, b blue
SILK = {k: i for i, k in enumerate(' KwvVcCPgGtTyrRb')}
SILK_COLOURS = '342c48 fcfaf8 e0d8e8 a89cb8 dcb0f4 a874d4 6c449c 8cd05c 4c8c48 bc8858 74503c f4cc58 e46060 a03850 5c8cdc'.split()


def sheet(w, h):
    return Canvas(w * 16, h * 16, SILK)


def curtain(a='c', b='C', d='P'):
    """a length of silk over a pole, as high as two men, 5 x 4"""
    c = sheet(5, 4)
    for x in (2, 73):
        c.rect(x, 2, x + 4, 62, 'K').rect(x + 1, 3, x + 3, 61, 'T').v_line(x + 1, 3, 61, 't')
    c.rect(0, 5, 79, 9, 'K').rect(1, 6, 78, 8, 'T').h_line(1, 78, 6, 't')
    for x in range(8, 72):
        k = (x - 8) % 16
        low = 53 + (2 if 3 < k < 12 else 0)
        for y in range(7, low + 1):
            fold = (k + y // 12) % 16
            c.dot(x, y, 'K' if x in (8, 71) or y in (7, low) else a if fold < 5 else d if fold in (9, 10) else b)
    for y in (46, 48):
        c.h_line(9, 70, y, 'y' if y == 46 else a)
    return c


def strand(c, a, b, d, e, n=10, sag=2, ink='w'):
    for i in range(n * 4 + 1):
        t = i / (n * 4)
        c.dot(round(a + (d - a) * t), round(b + (e - b) * t + sag * math.sin(math.pi * t)), ink)


def web(wide=3):
    """a web across the way, wide x 2"""
    c = sheet(wide, 2)
    w = wide * 16 - 1
    mx, my = w / 2, 14
    ends = [(0, 0), (w * .25, 0), (w * .5, 0), (w * .75, 0), (w, 0), (w, 14), (w, 30), (w * .7, 31), (w * .3, 31), (0, 30), (0, 14)]
    for x, y in ends:
        strand(c, mx, my, x, y, 14, 0, 'v')
    for k in (.25, .45, .66, .88):
        pts = [(mx + (x - mx) * k, my + (y - my) * k) for x, y in ends]
        for (x, y), (u, v) in zip(pts, pts[1:] + pts[:1]):
            strand(c, x, y, u, v, 8, -1 if y < my else 1, 'w' if k > .5 else 'v')
    for x in (0, w - 2):
        c.rect(x, 0, x + 2, 31, 'K').v_line(x + 1, 1, 30, 't')
    return c


def cocoon(c, x, y, rx, ry):
    """silk wound round something that sleeps"""
    ellipse(c, x, y, rx + 1, ry + 1, 'K')
    for v in range(int(y - ry), int(y + ry) + 1):
        for u in range(int(x - rx), int(x + rx) + 1):
            if ((u - x) / rx) ** 2 + ((v - y) / ry) ** 2 <= 1:
                k = (v * 2 + u) % 9
                c.dot(u, v, 'V' if k == 0 or u - x > rx * .6 else 'v' if k < 3 or u - x > rx * .2 else 'w')
    return c


def hanging():
    """a cocoon on a thread, 1 x 2"""
    c = sheet(1, 2)
    for a, b, d, e in ((2, 31, 2, 9), (2, 9, 4, 4), (4, 4, 10, 3)):                 # a bent stick
        line(c, a, b, d, e, 2.4, 'K')
    for a, b, d, e in ((2, 30, 2, 9), (2, 9, 4, 4), (4, 4, 9, 3)):
        line(c, a, b, d, e, .8, 't')
    c.v_line(10, 5, 11, 'w')
    return cocoon(c, 10, 18.5, 3.6, 7.4)


def great_cocoon():
    """a cocoon as big as a man between two stakes, 3 x 4"""
    c = sheet(3, 4)
    for x in (3, 41):
        c.rect(x, 8, x + 3, 62, 'K').v_line(x + 1, 9, 61, 't').v_line(x + 2, 9, 61, 'T')
    for a, b, d, e in ((6, 12, 20, 18), (42, 11, 27, 18), (6, 34, 16, 32), (42, 36, 31, 33), (6, 54, 18, 48), (42, 55, 29, 48)):
        strand(c, a, b, d, e), strand(c, a, b + 2, d, e + 1, ink='v')
    return cocoon(c, 23.5, 34, 11, 22)


def tent():
    """a round white tent with a red and a blue ball on top, 5 x 5; its door in the third column"""
    c = sheet(5, 5)
    for y in range(44, 79):
        h = 31 + (1 if y > 74 else 0)
        for x in range(40 - h, 40 + h):
            e = min(x - 40 + h, 39 + h - x)
            c.dot(x, y, 'K' if e == 0 or y == 78 else 'V' if min(x, 79 - x) % 16 == 15 or e < 3 else 'w')
    for y in range(14, 48):
        h = 3 + (y - 14) * 34 / 33 + 2 * math.sin((y - 14) / 33 * math.pi)
        for x in range(int(40 - h), 80 - int(40 - h)):
            rib = abs((x - 39.5) / h * 4) % 2
            c.dot(x, y, 'K' if x in (int(40 - h), 79 - int(40 - h)) or y == 47 else 'C' if rib < .9 and y > 18 else 'w')
    for x in range(0, 80, 8):
        polygon(c, ((x, 47), (x + 7, 47), (x + 3.5, 53)), 'K'), polygon(c, ((x + 1, 47), (x + 6, 47), (x + 3.5, 51.5)), 'y')
    for x, a, b in ((33, 'r', 'R'), (47, 'b', 'P')):
        c.rect(x - 1, 14, x + 1, 24, 'K')
        ellipse(c, x, 8, 7, 7, 'K'), ellipse(c, x, 8, 6, 6, b), ellipse(c, x - .6, 7.4, 4.8, 4.8, a), ellipse(c, x - 2, 5.6, 1.6, 1.4, 'w')
    polygon(c, ((39.5, 53), (30, 78), (49, 78)), 'K'), polygon(c, ((39.5, 57), (33, 78), (46, 78)), 'P')
    line(c, 39, 54, 30, 77, 1.4, 'y'), line(c, 40, 54, 49, 77, 1.4, 'y')
    return c


def beanstalk():
    """a stalk as thick as a tower that goes up out of sight, a door cut in its foot, 3 x 6"""
    c = sheet(3, 6)
    for y in range(0, 95):
        m = 23.5
        r = 9 + max(0, y - 79) * .5
        for x in range(int(m - r), int(m + r) + 1):
            k = (x + y // 2) % 8
            c.dot(x, y, 'K' if x in (int(m - r), int(m + r)) or y == 94 else 'G' if x > m + r * .45 or k == 0 else 'g')
    for x, y, d in ((14, 14, -1), (33, 30, 1), (14, 46, -1), (33, 62, 1)):
        for i in range(13):
            h = round(5 * math.sin(math.pi * (i + 1) / 14))
            c.v_line(x + d * i, y - h - 1, y + h + 1, 'K')
            if h:
                c.v_line(x + d * i, y - h, y + h, 'g').dot(x + d * i, y, 'G')
    return c.box(16, 72, 31, 94, 'K', 'T').box(18, 75, 29, 94, 'K', 'P').rect(22, 72, 25, 73, 'y')


def temari(r=30, wide=4):
    """a ball wound with silk in stars, wide x wide"""
    c = sheet(wide, wide)
    m = wide * 8 - .5
    ellipse(c, m, m + 1, r + 1, r + 1, 'K')
    for y in range(wide * 16):
        for x in range(wide * 16):
            u, v = (x - m) / r, (y - m - 1) / r
            d = math.hypot(u, v)
            if d > 1:
                continue
            q = math.asin(min(1, d)) / 1.5708
            a = math.atan2(v, u)
            star = abs(((a / math.tau * 8) % 1) - .5) * 2
            k = 'K' if abs(q - .52 - star * .25) < .035 else ('y' if star > .55 else 'r') if q < .52 + star * .25 else ('w' if star > .5 else 'c')
            if q < .16:
                k = 'w'
            if u + v > .95:
                k = {'r': 'R', 'w': 'v', 'c': 'C', 'y': 't'}.get(k, k)
            c.dot(x, y, k)
    return c


def raked():
    """a rock in gravel raked in rings, 4 x 3; one walks over the rings"""
    c = sheet(4, 3)
    for r in (22, 18, 14):
        for a in range(0, 360, 2):
            c.dot(round(31.5 + r * 1.35 * math.cos(math.radians(a))), round(24 + r * .95 * math.sin(math.radians(a))), 'V' if a % 180 < 120 else 'v')
    ellipse(c, 31.5, 23, 11, 8, 'K'), ellipse(c, 31.5, 23, 10, 7, 'V'), ellipse(c, 29, 20.6, 6.4, 4, 'v'), ellipse(c, 27.6, 19.4, 3, 1.8, 'w')
    for x, y in ((24, 26), (28, 28), (36, 27)):
        c.h_line(x, x + 3, y, 'G')
    return c


def stake(near):
    """a palisade: one stake red, one white"""
    c = sheet(1, 1)
    for x, a, b in ((0, 'r', 'R'), (8, 'w', 'V')):
        c.rect(x, 0, x + 7, 15, 'K').rect(x + 1, 4, x + 6, 14 if not near & 4 else 15, a).v_line(x + 5, 4, 14, b).v_line(x + 6, 4, 14, b).h_line(x + 2, x + 5, 3, a).h_line(x + 3, x + 4, 2, a)
        if near & 1:                                             # the foot of the one behind
            c.h_line(x + 1, x + 6, 0, b)
        else:
            c.dot(x, 0, ' ').dot(x + 7, 0, ' ').h_line(x + 1, x + 6, 0, ' ').dot(x, 1, ' ').dot(x + 7, 1, ' ').dot(x + 1, 1, ' ').dot(x + 6, 1, ' ')
    if not near & 4:
        c.h_line(0, 15, 8, 'K').h_line(0, 15, 9, 't').h_line(0, 15, 10, 'K')
    return c


def put_palisade(s, c='H', ground='lawn'):
    from grounds import SIDES
    s.letters[c] = {'name': 'palisade, red and white', 'solid': True, 'mask': {k: s.ground_tile([Layer(stake(v), 'silk')], 0, ground) for k, v in SIDES.items()}}


def screen():
    """a paper screen to break with a ball, 4 x 2"""
    c = sheet(4, 2)
    c.box(0, 2, 63, 29, 'K', 'w')
    for x in range(8, 64, 8):
        c.v_line(x - 1, 3, 28, 'T' if x % 32 == 0 else 'v')
    for y in (9, 16, 23):
        c.h_line(1, 62, y, 'v')
    c.rect(1, 3, 62, 4, 'T').rect(1, 27, 62, 28, 'T')
    for x in (0, 31, 60):
        c.rect(x, 2, x + 3, 31, 'K').v_line(x + 1, 3, 30, 't')
    return c


def pipe():
    """a bamboo pipe that fills and tips, 3 x 2"""
    c = sheet(3, 2)
    for x in (22, 28):
        c.rect(x, 8, x + 2, 30, 'K').v_line(x + 1, 9, 29, 't')
    line(c, 4, 9, 44, 22, 5.4, 'K'), line(c, 4, 9, 44, 22, 3.6, 'g'), line(c, 4, 10, 44, 23.4, 1, 'G')
    for x, y in ((14, 12), (30, 17)):
        line(c, x + 1, y - 3, x - 1, y + 4, 1, 'K')
    return ellipse(c, 42, 27, 5, 3, 'K') and ellipse(c, 42, 27, 4, 2, 'b') or c


def dryers():
    """a low rack of skeins in three colours, 3 x 2"""
    c = sheet(3, 2)
    for x in (1, 43):
        c.rect(x, 6, x + 3, 30, 'K').v_line(x + 1, 7, 29, 't')
    c.rect(0, 7, 47, 10, 'K').h_line(1, 46, 8, 't').h_line(1, 46, 9, 'T')
    for k in range(6):
        x = 6 + k * 6
        a, b = ('cP', 'wV', 'rR')[k % 3]
        c.box(x, 9, x + 5, 24 + k % 2 * 2, 'K', a).v_line(x + 3, 11, 22, b)
    return c


WHAT = {     # name: (picture, rows over the player, door)
    'curtain of silk': (curtain, 2), 'curtain of white silk': (lambda: curtain('w', 'v', 'V'), 2), 'web': (web, 0), 'hanging cocoon': (hanging, 1), 'great cocoon': (great_cocoon, 2), 'round tent': (tent, 2, (2, 4)), 'beanstalk': (beanstalk, 4, (1, 5)),
    'giant ball': (temari, 1), 'ball': (lambda: temari(14, 2), 0), 'paper screen': (screen, 0), 'bamboo pipe': (pipe, 0), 'rack of skeins': (dryers, 0),
}


def put(s, *names):
    for n in names:
        if n == 'raked rings':
            s.fitted(n, [Layer(raked(), 'silk')], lambda x, y: 'sand', walk={(x, y) for x in range(4) for y in range(3) if not (x in (1, 2) and y == 1)}, on=0)
            continue
        f, over, *door = WHAT[n]
        s.thing(n, [Layer(f(), 'silk')], over, on=True, **({'door': door[0]} if door else {}))
    return s


def mushrooms(size=2):
    """mushrooms that glow, in the bank of the crystals. 1: 1 x 1, 2: 2 x 2, 3: one tall one, 2 x 3"""
    from paldea_zero import ZERO
    wide, high = ((1, 1), (2, 2), (2, 3))[size - 1]
    c = Canvas(wide * 16, high * 16, ZERO)
    c.bank = 'zero'
    def one(x, foot, h, r):
        c.rect(round(x - r * .28) - 1, round(foot - h), round(x + r * .28) + 1, foot, 'K').rect(round(x - r * .28), round(foot - h), round(x + r * .28), foot - 1, 'v').v_line(round(x + r * .28), round(foot - h), foot - 1, 'D')
        for y in range(round(foot - h - r * .9), round(foot - h + 2)):
            t = (foot - h + 2 - y) / (r * .9 + 2)
            k = r * math.sqrt(max(0, 1 - t * t))
            for u in range(round(x - k), round(x + k) + 1):
                c.dot(u, y, 'K' if u in (round(x - k), round(x + k)) or y == round(foot - h + 1) else '*' if (u * 3 + y * 5) % 17 == 0 else 'v' if u < x - k * .2 and t > .4 else 'V' if u < x + k * .5 else 'D')
        c.h_line(round(x - r * .4), round(x + r * .4), round(foot - h - r * .9), 'K')
    for a in {1: ((4, 14, 4, 3.4), (11, 14, 6, 4)), 2: ((7, 29, 7, 6), (24, 28, 6, 6), (16, 30, 14, 8)), 3: ((6, 45, 8, 5), (18, 46, 25, 12))}[size]:
        one(*a)
    return c
