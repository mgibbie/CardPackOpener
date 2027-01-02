"""TERRERA's own things: the pipe on legs, a sundial, clay jars, broken pillars, funnels of quicksand, the top of a buried tower, three tents, towers with banners, melons under nets,
a stone to have dinner on. One bank, `dune`"""
import math

from build import Layer
from canvas import Canvas
from hisui_inside import ellipse, line, polygon

# K outline, t T u clay light to deep, s S sand, w v V stone white to grey, b B blue, r R red, y gold, g G green
DUNE = {k: i for i, k in enumerate(' KtTusSwvVbBrRyG')}
DUNE_COLOURS = '3c2830 f0b080 cc7c50 8c4c3c fcecb8 dcc080 fcf8ec d8ccbc a09488 84d8ec 3c88b8 ec5c44 a83438 fcd860 64985c'.split()


def sheet(w, h):
    return Canvas(w * 16, h * 16, DUNE)


def pipe(wide=2, legs=True):
    """a length of the great pipe, wide x 2; its joints stand every sixteen pixels. Without legs: where a street goes under it"""
    c = sheet(wide, 2)
    w = wide * 16
    if legs:
        for x in range(4, w, 32):
            c.rect(x, 13, x + 7, 31, 'K').rect(x + 1, 13, x + 6, 30, 'v').v_line(x + 1, 13, 30, 'w').v_line(x + 6, 13, 30, 'V').rect(x - 2, 28, x + 9, 31, 'K').rect(x - 1, 29, x + 8, 30, 'V')
    c.rect(0, 1, w - 1, 15, 'K').rect(0, 2, w - 1, 4, 't').rect(0, 5, w - 1, 10, 'T').rect(0, 11, w - 1, 14, 'u').h_line(0, w - 1, 3, 's')
    for x in range(0, w, 16):
        c.rect(x + 12, 0, x + 15, 16, 'K').rect(x + 13, 1, x + 14, 15, 'y').rect(x + 13, 10, x + 14, 15, 'T')
    return c


def sundial():
    """a round of white stone as wide as a house with a leaning finger, 4 x 3"""
    c = sheet(4, 3)
    ellipse(c, 31.5, 27, 31, 19, 'K'), ellipse(c, 31.5, 26, 30, 18, 'V'), ellipse(c, 31.5, 24, 30, 17, 'K'), ellipse(c, 31.5, 24, 29, 16, 'w'), ellipse(c, 31.5, 24, 22, 11.4, 'v'), ellipse(c, 31.5, 24, 20.6, 10.4, 'w')
    for k in range(12):
        a = k / 12 * 2 * math.pi
        x, y = 31.5 + 25.4 * math.cos(a), 24 + 13.6 * math.sin(a)
        c.rect(round(x) - 1, round(y) - 1, round(x), round(y), 'R' if k % 3 == 0 else 'V')
    polygon(c, ((31, 24), (50, 29), (46, 32)), 'V')
    polygon(c, ((28, 26), (35, 26), (22, 1)), 'K')
    return polygon(c, ((29, 25), (33, 25), (23, 5)), 'r')


def jar(big=False):
    """a clay jar; big: 1 x 2 with a cork"""
    c = sheet(1, 2 if big else 1)
    cy, rx, ry, top = (21, 7.4, 9.4, 7) if big else (9.5, 5.6, 5.6, 1)
    ellipse(c, 7.5, cy, rx, ry, 'K'), ellipse(c, 7.5, cy, rx - 1, ry - 1, 'T'), ellipse(c, 6, cy - 1, rx - 3, ry - 2.6, 't')
    c.h_line(round(7.5 - rx) + 1, round(7.5 + rx) - 1, round(cy), 'u').h_line(round(7.5 - rx) + 2, round(7.5 + rx) - 2, round(cy) + 2, 'u')
    c.rect(4, top, 11, top + 3, 'K').rect(5, top + 1, 10, top + 2, 't')
    return c.rect(5, top - 4, 10, top, 'K').rect(6, top - 3, 9, top, 's') if big else c


def pillar(kind=0):
    """0 whole with its head, 2 x 4; 1 broken, 2 x 3; 2 a stump, 2 x 2"""
    h = (4, 3, 2)[kind]
    c = sheet(2, h)
    top = 10 if kind == 0 else 8
    b = h * 16 - 1
    c.rect(3, b - 7, 28, b, 'K').rect(4, b - 6, 27, b - 1, 'v').h_line(4, 27, b - 6, 'w').h_line(4, 27, b - 1, 'V')
    for x in range(7, 25):
        y0 = top if kind == 0 else top + round(3 * math.sin(x * .9) + (x - 7) * .35)
        for y in range(y0, b - 7):
            c.dot(x, y, 'K' if x in (7, 24) or y == y0 else 'w' if x in (9, 10, 13) else 'V' if x % 4 == 3 or x > 21 else 'v')
    if kind == 0:
        c.rect(3, 1, 28, 11, 'K').rect(4, 2, 27, 5, 'w').rect(4, 6, 27, 10, 'v').h_line(4, 27, 10, 'V')
        for x in (7, 14, 21):
            c.rect(x, 5, x + 3, 8, 'T')
    return c


def fallen():
    """a pillar that lies in the sand, 4 x 2"""
    c = sheet(4, 2)
    for x0, x1 in ((2, 20), (23, 41), (44, 60)):
        for x in range(x0, x1 + 1):
            for y in range(8, 27):
                c.dot(x, y, 'K' if x in (x0, x1) or y in (8, 26) else 'w' if y in (10, 11, 14) else 'V' if y % 4 == 3 or y > 23 else 'v')
    ellipse(c, 60, 17, 3, 9.4, 'K')
    return ellipse(c, 60, 17, 2, 8.4, 'w')


def funnel():
    """quicksand that turns, 3 x 3; walked on"""
    c = sheet(3, 3)
    for y in range(48):
        for x in range(48):
            dx, dy = (x - 23.5) / 23, (y - 23.5) / 21
            d = math.hypot(dx, dy)
            if d < 1:
                v = (d * 5 + math.atan2(dy, dx) / math.pi * 1.0) % 1
                c.dot(x, y, 'K' if d < .13 else 'u' if d < .22 else 'T' if d < .3 else 'S' if v < .45 or d > .95 else 's')
    return c


def buried():
    """the top floor of a tower that stands in the sand to its neck, 5 x 5; one climbs in at the window"""
    c = sheet(5, 5)
    c.rect(8, 30, 71, 74, 'K').rect(9, 31, 70, 73, 'T')
    for y in range(31, 74, 8):
        c.h_line(9, 70, y, 'u')
        for x in range(9 + (y // 8 % 2) * 8, 71, 16):
            c.v_line(x, y, min(73, y + 7), 'u')
        c.h_line(9, 70, y + 1, 't')
    c.rect(64, 31, 70, 73, 'u')
    for x in range(4, 76, 16):
        c.rect(x, 12, x + 9, 24, 'K').rect(x + 1, 13, x + 8, 23, 't').h_line(x + 1, x + 8, 13, 's')
    c.rect(3, 22, 76, 32, 'K').rect(4, 23, 75, 31, 't').h_line(4, 75, 23, 's').rect(4, 28, 75, 31, 'T')
    c.rect(38, 0, 40, 14, 'K').rect(41, 1, 56, 9, 'K').rect(41, 2, 55, 8, 'r').rect(44, 4, 50, 6, 'y')
    c.rect(31, 46, 48, 79, 'K').rect(33, 49, 46, 78, 'B').rect(34, 50, 45, 78, 'K').rect(32, 47, 47, 48, 's')
    for x in range(80):
        if not 32 < x < 47:
            h = 7 + 4 * math.sin(x * .13 + 1) + max(0, abs(x - 39.5) - 26) * .3
            for y in range(round(79 - h), 80):
                c.dot(x, y, 'S' if y == round(79 - h) or (x * 3 + y * 5) % 13 == 0 else 's')
    return c


def tent(cloth='r', deep='R'):
    """a tent of the sand, 4 x 4: two slopes and a flap"""
    c = sheet(4, 4)
    for y in range(4, 62):
        h = 3 + (y - 4) * .48
        for x in range(round(31.5 - h), round(31.5 + h) + 1):
            k = int(abs(x - 31.5) / h * 4.99)
            c.dot(x, y, 'K' if x in (round(31.5 - h), round(31.5 + h)) or y == 61 else (cloth if x < 32 else deep) if k % 2 == 0 else ('w' if x < 32 else 'v'))
    c.rect(30, 0, 33, 6, 'K').rect(31, 1, 32, 5, 'y')
    polygon(c, ((31.5, 30), (22, 61), (41, 61)), 'K')
    polygon(c, ((31.5, 34), (25, 61), (38, 61)), 'u')
    return line(c, 31, 31, 22, 60, 1.2, 'y')


def tower():
    """a tower of red wood with a banner, 3 x 5"""
    c = sheet(3, 5)
    for x in (5, 38):
        c.rect(x, 34, x + 4, 78, 'K').rect(x + 1, 35, x + 3, 77, 'R').v_line(x + 1, 35, 77, 'r')
    for a, b in ((38, 56), (56, 74)):
        line(c, 10, a, 38, b, 1.6, 'u'), line(c, 38, a, 10, b, 1.6, 'u')
    c.rect(1, 24, 46, 36, 'K').rect(2, 25, 45, 35, 'T').h_line(2, 45, 25, 't')
    for x in range(6, 45, 8):
        c.v_line(x, 25, 35, 'u')
    c.rect(22, 0, 24, 24, 'K').rect(25, 2, 42, 17, 'K').rect(25, 3, 41, 16, 'r').rect(30, 6, 36, 12, 'y').rect(32, 8, 34, 10, 'R')
    return c


def lift():
    """a floor of planks that goes up, 3 x 3; walked on"""
    c = sheet(3, 3).rect(1, 1, 46, 46, 'K').rect(2, 2, 45, 42, 'T').rect(2, 43, 45, 45, 'u')
    for x in range(2, 46, 8):
        c.v_line(x + 7, 2, 42, 'u').v_line(x, 2, 42, 't')
    for x, y in ((2, 2), (39, 2), (2, 36), (39, 36)):
        c.box(x, y, x + 6, y + 6, 'K', 'y')
    return c


def melons():
    """melons under a net, 3 x 2"""
    c = sheet(3, 2)
    for x, y in ((9, 22), (24, 20), (38, 23)):
        ellipse(c, x, y, 6.4, 5.4, 'K'), ellipse(c, x, y, 5.4, 4.4, 'G'), c.v_line(x, y - 4, y + 4, 's').v_line(x - 3, y - 3, y + 3, 's')
    for x in (1, 45):
        c.rect(x, 2, x + 1, 30, 'K')
    for x in range(3, 45):
        y = 4 + round(3 * math.sin((x - 3) / 42 * math.pi))
        c.dot(x, y, 'w')
        for k in range(y + 1, 29):
            if (x + k) % 6 == 0 or (x - k) % 6 == 0:
                c.dot(x, k, 'w')
    return c


def dinner():
    """the flat stone two armies ate from, 4 x 3, bowls on it"""
    c = sheet(4, 3)
    ellipse(c, 31.5, 30, 30.6, 16, 'K'), ellipse(c, 31.5, 30, 29.6, 15, 'V'), ellipse(c, 31.5, 22, 30.6, 15, 'K'), ellipse(c, 31.5, 22, 29.6, 14, 'v'), ellipse(c, 27, 20, 20, 9, 'w')
    for x, y, k in ((16, 18, 'r'), (30, 14, 'b'), (46, 19, 'r'), (24, 27, 'b'), (39, 28, 'y')):
        c.rect(x - 4, y - 2, x + 4, y + 2, 'K').rect(x - 3, y - 1, x + 3, y + 1, k).h_line(x - 3, x + 3, y - 1, 'w')
    return c


def trays():
    """trays of ore on trestles, 3 x 2"""
    c = sheet(3, 2)
    for x in (4, 40):
        c.rect(x, 16, x + 3, 30, 'K').v_line(x + 1, 16, 29, 'T')
    c.rect(1, 9, 46, 20, 'K').rect(2, 10, 45, 15, 'u').rect(2, 16, 45, 19, 'T')
    for k, x in enumerate(range(5, 44, 5)):
        ellipse(c, x, 11 - k % 2, 3, 2.6, 'K'), ellipse(c, x, 11 - k % 2, 2, 1.6, 'y' if k % 3 == 0 else 'v')
    return c


WHAT = {     # name: (picture, rows over the player, door)
    'pipe on legs': (pipe, 1, None), 'sundial': (sundial, 1, None), 'clay jar': (jar, 0, None), 'great jar': (lambda: jar(True), 1, None), 'whole pillar': (pillar, 3, None), 'broken pillar': (lambda: pillar(1), 2, None),
    'stump of a pillar': (lambda: pillar(2), 1, None), 'fallen pillar': (fallen, 0, None), 'top of a tower': (buried, 3, (2, 4)), 'red tent': (tent, 2, (1, 3)), 'blue tent': (lambda: tent('b', 'B'), 2, None),
    'yellow tent': (lambda: tent('y', 'S'), 2, None), 'tower with a banner': (tower, 3, None), 'melons under a net': (melons, 1, None), 'dinner stone': (dinner, 1, None), 'trays of ore': (trays, 0, None),
}
ALL3 = {(x, y) for x in range(3) for y in range(3)}


def put(s, *names):
    for n in names:
        if n == 'pipe over a way':
            s.thing(n, [Layer(pipe(4, False), 'dune')], 2, open_=[(x, y) for x in range(4) for y in range(2)], on=True)
        elif n == 'funnel':
            s.thing(n, [Layer(funnel(), 'dune')], 0, open_=sorted(ALL3 - {(1, 1)}), door=(1, 1), on=True)
        elif n == 'still funnel':
            s.thing(n, [Layer(funnel(), 'dune')], 0, open_=sorted(ALL3), on=True)
        elif n == 'lift':
            s.fitted(n, [Layer(lift(), 'dune')], None, walk=ALL3, on=1)
        else:
            f, over, d = WHAT[n]
            s.thing(n, [Layer(f(), 'dune')], over, on=True, **({'door': d} if d else {}))
    return s
