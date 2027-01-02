"""PUGILIS' own things: the ring in its pool, banks of seats, a blue bell, straw to punch, logs, the red beam of the park, coloured blocks, a long bridge of black stone. One bank, `fist`"""
import math

from build import Layer
from canvas import Canvas
from grounds import SIDES
from hisui_inside import ellipse, line, polygon

# K outline, w v V white to grey, r R q red light to deep, y Y gold, b B blue, t T u wood, straw s S
FIST = {k: i for i, k in enumerate(' KwvVrRqyYbBtTsS')}
FIST_COLOURS = '302838 fcfcf8 dcd8d8 9c98a8 ec6c50 c03c38 782838 fcdc60 d09030 6cb0ec 3464b4 b87c50 744838 f4dc98 c8a058'.split()
# the black bridge: K, a light edge, b c d stone
INK = {k: i for i, k in enumerate(' Kabcdefr')}
INK_COLOURS = '1c1820 a8a0a8 847c88 645c6c 4c4454 383040 282230 d84838'.split()


def sheet(w, h):
    return Canvas(w * 16, h * 16, FIST)


def octagon(c, x0, y0, x1, y1, cut, ink):
    return polygon(c, ((x0 + cut, y0), (x1 - cut, y0), (x1, y0 + cut), (x1, y1 - cut), (x1 - cut, y1), (x0 + cut, y1), (x0, y1 - cut), (x0, y0 + cut)), ink)


def ring():
    """an eight sided ring in gold and white that stands in the water, 7 x 6; one walks on its floor, which is reached from the S"""
    c = sheet(7, 6)
    octagon(c, 2, 14, 109, 94, 26, 'K'), octagon(c, 3, 15, 108, 93, 25, 'Y'), octagon(c, 3, 11, 108, 84, 25, 'K'), octagon(c, 4, 12, 107, 83, 25, 'y')
    octagon(c, 9, 16, 102, 79, 22, 'K'), octagon(c, 10, 17, 101, 78, 22, 'w')
    for y in range(18, 78):
        for x in range(11, 101):
            if c.get(x, y) == FIST['w'] and (x % 16 == 15 or y % 16 == 15):
                c.dot(x, y, 'v')
    ellipse(c, 55.5, 47.5, 17, 15, 'K'), ellipse(c, 55.5, 47.5, 16, 14, 'r'), ellipse(c, 55.5, 47.5, 12, 10, 'w')
    c.rect(39, 46, 72, 48, 'K').h_line(40, 71, 47, 'r'), ellipse(c, 55.5, 47.5, 5, 4.4, 'K'), ellipse(c, 55.5, 47.5, 4, 3.4, 'w')
    for x in range(30, 82, 8):
        c.rect(x, 86, x + 3, 89, 'w')
    for x, y in ((28, 12), (83, 12), (4, 36), (106, 36), (4, 62), (106, 62), (28, 82), (83, 82)):
        ellipse(c, x, y, 3.4, 3.4, 'K'), ellipse(c, x, y, 2.4, 2.4, 'r'), c.dot(x - 1, y - 1, 'w')
    return c.rect(48, 78, 63, 95, 'K').rect(49, 78, 62, 94, 'v').h_line(49, 62, 83, 'V').h_line(49, 62, 88, 'V').h_line(49, 62, 93, 'V')


def seats(near):
    """a bank of seats, white with a dark red cap"""
    c = Canvas(16, 16, FIST).rect(0, 0, 15, 15, 'v')
    n, e, s, w = (bool(near & b) for b in (1, 2, 4, 8))
    for y, k in ((3, 'V'), (4, 'w'), (7, 'V'), (8, 'w'), (11, 'V'), (12, 'w'), (15, 'V'), (0, 'w')):
        c.h_line(0, 15, y, k)
    if not n:
        c.rect(0, 0, 15, 3, 'R').h_line(0, 15, 0, 'K').h_line(0, 15, 1, 'r').h_line(0, 15, 4, 'K')
    if not s:
        c.rect(0, 9, 15, 15, 'w').h_line(0, 15, 8, 'K').rect(0, 9, 15, 10, 'R').h_line(0, 15, 15, 'K').h_line(0, 15, 14, 'V')
        for x in (3, 11):
            c.rect(x, 12, x + 1, 13, 'V')
    if not w:
        c.rect(0, 0, 3, 15, 'R').v_line(0, 0, 15, 'K').v_line(1, 0, 15, 'r').v_line(4, 0, 15, 'K')
    if not e:
        c.rect(12, 0, 15, 15, 'R').v_line(15, 0, 15, 'K').v_line(12, 0, 15, 'r').v_line(11, 0, 15, 'K')
    return c


def put_seats(s, c='Z', ground='lawn'):
    s.letters[c] = {'name': 'banks of seats', 'solid': True, 'mask': {k: s.ground_tile([Layer(seats(v), 'fist')], 0, ground) for k, v in SIDES.items()}}


def bell():
    """a blue bell in a red frame, 2 x 3"""
    c = sheet(2, 3)
    for x in (2, 25):
        c.rect(x, 8, x + 4, 46, 'K').rect(x + 1, 9, x + 3, 45, 'R').v_line(x + 1, 9, 45, 'r')
    c.rect(0, 4, 31, 10, 'K').rect(1, 5, 30, 9, 'R').h_line(1, 30, 5, 'r')
    for y in range(12, 35):
        h = 4 + 5.4 * ((y - 12) / 22) ** .55 + (1.4 if y > 31 else 0)
        for x in range(round(15.5 - h), round(15.5 + h) + 1):
            e = x - 15.5 + h
            c.dot(x, y, 'K' if x in (round(15.5 - h), round(15.5 + h)) or y in (12, 34) else 'w' if 2 < e < 4 and y < 28 else 'b' if e < h * 1.1 else 'B')
    return c.h_line(8, 23, 19, 'B').h_line(7, 24, 29, 'B').rect(14, 35, 17, 38, 'K').rect(15, 35, 16, 37, 'y')


def worn():
    """a ring worn in the grass by feet, 5 x 4; walked on"""
    c = sheet(5, 4)
    for y in range(64):
        for x in range(80):
            d = math.hypot((x - 39.5) / 38, (y - 31.5) / 30)
            edge = .03 * math.sin(math.atan2(y - 31.5, x - 39.5) * 9)
            if .82 + edge < d < .97 + edge:
                c.dot(x, y, 'S' if (x * 5 + y * 3) % 11 == 0 or d > .95 + edge else 's')
    for x in (32, 46):
        c.rect(x, 22, x + 1, 41, 's')
    return c


def straw():
    """a heap of straw with the print of a fist, 2 x 2"""
    c = sheet(2, 2)
    for y in range(2, 31):
        h = 14.4 * math.sqrt(max(0, 1 - ((28 - y) / 27) ** 2)) if y < 28 else 14.4
        for x in range(round(15.5 - h), round(15.5 + h) + 1):
            edge = x in (round(15.5 - h), round(15.5 + h)) or y in (2, 30)
            c.dot(x, y, 'K' if edge else 'T' if (x * 3 + y * 7) % 23 == 0 else 'S' if (x + y * 2) % 7 < 2 or x > 15 + h * .6 else 's')
    ellipse(c, 14, 16, 6, 5, 'K'), ellipse(c, 14, 16, 5, 4, 'T')
    for x in (10, 13, 16, 19):
        c.v_line(x, 13, 16, 'K')
    return c.h_line(3, 28, 8, 'T')


def logs():
    """a pile of logs, 3 x 2"""
    c = sheet(3, 2)
    for x, y in ((8, 24), (23, 24), (38, 24), (15.5, 12), (30.5, 12)):
        ellipse(c, x, y, 7.6, 6.8, 'K'), ellipse(c, x, y, 6.6, 5.8, 'T'), ellipse(c, x, y, 5.2, 4.4, 't'), ellipse(c, x, y, 3, 2.6, 's'), ellipse(c, x, y, 1.4, 1.2, 'S')
    return c


def beam(long=10):
    """a red beam on posts from W to E, long x 2: one walks along its top"""
    c = sheet(long, 2)
    w = long * 16
    for x0 in range(4, w, 32):
        for x in (x0, x0 + 19) if x0 + 24 < w else (x0,):
            c.rect(x, 12, x + 5, 31, 'K').rect(x + 1, 12, x + 4, 30, 'T').v_line(x + 1, 12, 30, 't')
    c.rect(0, 0, w - 1, 16, 'K').rect(1, 1, w - 2, 10, 'r').rect(1, 11, w - 2, 15, 'R').h_line(1, w - 2, 1, 's').h_line(1, w - 2, 10, 'q')
    for x in range(15, w, 16):
        c.v_line(x, 2, 15, 'R').dot(x - 7, 13, 'y')
    return c


def slide():
    """a slide with a ladder, 4 x 3"""
    c = sheet(4, 3)
    for x in (4, 14):
        c.rect(x, 4, x + 2, 46, 'K').v_line(x + 1, 5, 45, 'y')
    for y in range(10, 46, 6):
        c.rect(6, y, 14, y + 1, 'K')
    for k in range(44):
        y = 8 + round(32 * (1 - math.cos(k / 43 * math.pi)) / 2)
        c.v_line(18 + k, y - 3, y + 8, 'K').v_line(18 + k, y - 2, y + 3, 'b').v_line(18 + k, y + 4, y + 7, 'B').dot(18 + k, y - 2, 'w')
    return c.rect(12, 5, 19, 8, 'K').rect(13, 6, 18, 7, 'r')


def blocks():
    """coloured blocks in a heap, 3 x 3"""
    c = sheet(3, 3)
    for x, y, a, b in ((0, 31, 'r', 'R'), (16, 31, 'y', 'Y'), (32, 31, 'b', 'B'), (8, 15, 'w', 'V'), (24, 15, 'r', 'R')):
        c.box(x, y, x + 15, y + 15, 'K', a).rect(x + 1, y + 11, x + 14, y + 14, b).box(x + 4, y + 3, x + 11, y + 9, b, a).h_line(x + 1, x + 14, y + 1, 'w')
    return c


def ball():
    """a ball of hay or cloth to roll, 2 x 2"""
    c = sheet(2, 2)
    ellipse(c, 15.5, 17, 14, 13.4, 'K'), ellipse(c, 15.5, 17, 13, 12.4, 'b'), ellipse(c, 17, 20, 10, 9, 'B'), ellipse(c, 14, 15, 10, 9, 'b')
    for y in range(4, 31):
        x = 15.5 + 5 * math.sin((y - 4) / 27 * math.pi)
        c.rect(round(x) - 3, y, round(x) + 1, y, 'y')
    return ellipse(c, 10, 11, 2.6, 2, 'w')


def arch():
    """a red gate with a double roof, 5 x 5: one walks through its three middle columns"""
    c = sheet(5, 5)
    for x in (4, 65):
        c.rect(x, 24, x + 10, 78, 'K').rect(x + 1, 25, x + 9, 77, 'R').rect(x + 1, 25, x + 3, 77, 'r').rect(x - 2, 72, x + 12, 78, 'K').rect(x - 1, 73, x + 11, 77, 'V')
    c.rect(4, 30, 75, 38, 'K').rect(5, 31, 74, 37, 'R').h_line(5, 74, 31, 'r').box(30, 26, 49, 42, 'K', 'y').rect(33, 30, 46, 38, 'B')
    for y0, half in ((0, 28), (14, 36)):
        for i in range(12):
            h = half - 10 + i
            c.h_line(39 - h, 40 + h, y0 + i, 'K' if i in (0, 11) else 'r' if i < 3 else 'R')
            if 2 < i < 11:
                for x in range(2, 78, 5):
                    if 40 - h < x < 39 + h:
                        c.dot(x, y0 + i, 'q')
            c.dot(39 - h, y0 + i, 'K').dot(40 + h, y0 + i, 'K')
        c.h_line(38 - half, 41 + half, y0 + 9, 'y')
    return c


def refreshments():
    """a tent with jugs, 5 x 4"""
    c = sheet(5, 4)
    for x in (5, 70):
        c.rect(x, 24, x + 4, 62, 'K').rect(x + 1, 25, x + 3, 61, 't')
    for y in range(4, 32):
        h = 14 + (y - 4) * 25 / 27
        for x in range(round(39.5 - h), round(39.5 + h) + 1):
            k = int(abs(x - 39.5) / h * 5)
            c.dot(x, y, 'K' if x in (round(39.5 - h), round(39.5 + h)) or y in (4, 31) else 'r' if k % 2 else 'w' if x < 40 else 'v')
    c.box(8, 42, 71, 60, 'K', 't').rect(9, 43, 70, 46, 's').h_line(9, 70, 47, 'K')
    for x, k in ((14, 'b'), (24, 'w'), (34, 'r'), (46, 'w'), (56, 'b')):
        c.box(x, 35, x + 7, 45, 'K', k).h_line(x + 2, x + 5, 34, 'K')
    return c


def black_bridge(wide=5, long=30):
    """from N to S over deep water, wide x long; a light parapet at both sides, a joint every row"""
    c = Canvas(wide * 16, long * 16, INK)
    w, h = c.w, c.h
    for y in range(h):
        for x in range(w):
            e = min(x, w - 1 - x)
            if e < 9:
                k = 'K' if e in (0, 8) else 'a' if e < 3 else 'b' if e < 6 else 'c'
                if y % 32 in (0, 9) and e < 9:
                    k = 'K'
                elif y % 32 < 9:
                    k = 'K' if e in (0, 8) else 'a' if e < 5 else 'b'
            else:
                k = 'e' if y % 16 == 15 or (e + (y // 16 % 2) * 8) % 16 == 15 else 'c' if y % 16 == 0 or (e * 7 + y * 5) % 37 == 0 else 'd'
            c.dot(x, y, k)
    return c


WHAT = {     # name: (picture, rows over the player, open cells)
    'blue bell': (bell, 1), 'heap of straw': (straw, 1), 'pile of logs': (logs, 0), 'slide': (slide, 1), 'coloured blocks': (blocks, 1), 'great ball': (ball, 0), 'refreshment tent': (refreshments, 2),
}


def put(s, *names):
    for n in names:
        if n == 'ring in the pool':
            floor = {(x, y) for x in range(1, 6) for y in range(1, 5)} | {(3, 5)}
            s.fitted(n, [Layer(ring(), 'fist')], lambda x, y: 'water', walk=floor, high={k: 3 for k in floor}, on=0)
        elif n == 'worn ring':
            s.fitted(n, [Layer(worn(), 'fist')], None, walk={(x, y) for x in range(5) for y in range(4)}, on=1)
        elif n == 'red beam':
            s.thing(n, [Layer(beam(), 'fist')], 0, on=True)
        elif n == 'red gate with two roofs':
            s.thing(n, [Layer(arch(), 'fist')], 3, open_=[(x, y) for x in (1, 2, 3) for y in range(5)], on=True)
        else:
            f, over = WHAT[n]
            s.thing(n, [Layer(f(), 'fist')], over, on=True)
    return s


def put_black_bridge(s, long=30, wet='water', name='bridge of black stone'):
    cells = {(x, y): 3 for x in (1, 2, 3) for y in range(long)}
    s.fitted(name, [Layer(black_bridge(5, long), 'ink')], lambda x, y: None if y in (0, long - 1) else wet, walk=cells, high=cells, on=0)
