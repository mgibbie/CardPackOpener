"""ILLUSIO's own things: stones with sleeping faces, towers the wind hums in, stacks in the sea, a red gate on a rock, a city that is not there, a bridge that is only in the water,
a bell in its shrine, a statue no plate shows. One bank, `mist`"""
import math

from build import Layer
from canvas import Canvas
from hisui_inside import ellipse, line, polygon

# K outline, w v V D pale rock light to deep, p P q pink crystal light to deep, l L violet, b B blue, y gold, r R red
MIST = {k: i for i, k in enumerate(' KwvVDpPqlLbByrR')}
MIST_COLOURS = '34304c fcfcff dcdcec b0b0cc 7c7ca4 fcd8f4 f098d8 b058b0 c0b0f0 8474c8 c4ecf4 78b4d4 f8d868 e85c5c 983450'.split()


def sheet(w, h):
    return Canvas(w * 16, h * 16, MIST)


def shaded(c, x, y, edge, light, seed=0):
    """one point of rounded pale rock: `light` runs from -1 in the W to 1 in the E"""
    if edge:
        return c.dot(x, y, 'K')
    n = math.sin(x * .55 + seed) * .18 + math.sin(y * .35 + seed * 2) * .14
    k = light + n
    return c.dot(x, y, 'w' if k < -.45 else 'v' if k < .12 else 'V' if k < .66 else 'D')


def sleeper(awake=False):
    """a stone with a face, 2 x 2: it sleeps, or it does not"""
    c = sheet(2, 2)
    for y in range(2, 31):
        h = 14.5 * math.sqrt(max(0, 1 - ((y - 17) / 15.4) ** 2)) if y < 17 else 14.5
        a, b = round(15.5 - h), round(15.5 + h)
        for x in range(a, b + 1):
            shaded(c, x, y, x in (a, b) or y in (2, 30), (x - 15.5) / 14.5)
    c.rect(4, 7, 27, 8, 'l').h_line(5, 26, 9, 'L')
    for x in (8, 19):
        if awake:
            c.rect(x, 13, x + 4, 18, 'K').rect(x + 1, 14, x + 3, 17, 'w').rect(x + 2, 14, x + 3, 17, 'B').dot(x + 2, 14, 'w')
        else:
            c.h_line(x, x + 4, 16, 'K').dot(x, 15, 'K').dot(x + 4, 15, 'K')
    c.rect(14, 18, 17, 21, 'V').h_line(14, 17, 21, 'D')
    return c.h_line(12, 19, 25, 'K').dot(11, 24, 'K').dot(20, 24, 'K')


def wind_tower():
    """a tower with holes the wind hums in and a wheel of four sails at its head, 4 x 6"""
    c = sheet(4, 6)
    for y in range(30, 95):
        h = 12 + (y - 30) * .1
        a, b = round(31.5 - h), round(31.5 + h)
        for x in range(a, b + 1):
            shaded(c, x, y, x in (a, b) or y in (30, 94), (x - 31.5) / h, 1)
    c.rect(17, 90, 46, 94, 'K').rect(18, 91, 45, 93, 'V').h_line(18, 45, 91, 'v')
    for y in (54, 74):
        for x in (25, 38):
            ellipse(c, x, y, 3.6, 4.6, 'K'), ellipse(c, x, y + 1, 2, 2.6, 'L')
        c.h_line(20, 43, y + 9, 'l')
    polygon(c, ((14, 33), (49, 33), (40, 19), (23, 19)), 'K'), polygon(c, ((17, 31), (46, 31), (38, 21), (25, 21)), 'L'), polygon(c, ((17, 31), (28, 31), (28, 21), (25, 21)), 'l')
    for k in range(4):
        a = math.pi / 4 + k * math.pi / 2
        u, v = math.cos(a), math.sin(a)
        tip, side = (31.5 + 23 * u, 25 + 23 * v), (-v * 8, u * 8)
        polygon(c, ((31.5, 25), (tip[0], tip[1]), (tip[0] + side[0], tip[1] + side[1])), 'K')
        polygon(c, ((31.5 + 3 * u + side[0] * .12, 25 + 3 * v + side[1] * .12), (tip[0] - 2 * u + side[0] * .15, tip[1] - 2 * v + side[1] * .15), (tip[0] - 2 * u + side[0] * .8, tip[1] - 2 * v + side[1] * .8)), 'p' if k % 2 else 'w')
    ellipse(c, 31.5, 25, 4, 4, 'K')
    return ellipse(c, 31.5, 25, 2.6, 2.6, 'y')


def four_ways():
    """a signpost with four arms, 2 x 3"""
    c = sheet(2, 3)
    c.rect(13, 4, 18, 46, 'K').rect(14, 5, 17, 45, 'V').v_line(14, 5, 45, 'v').rect(9, 43, 22, 47, 'K').rect(10, 44, 21, 46, 'D')
    for y, left, k, d in ((7, True, 'p', 'P'), (14, False, 'b', 'B'), (21, True, 'y', 'y'), (28, False, 'l', 'L')):
        pts = ((1, y + 3), (6, y), (24, y), (24, y + 6), (6, y + 6)) if left else ((30, y + 3), (25, y), (7, y), (7, y + 6), (25, y + 6))
        polygon(c, pts, 'K')
        c.rect(7 if left else 9, y + 1, 22 if left else 24, y + 5, k).h_line(7 if left else 9, 22 if left else 24, y + 5, d).rect(4 if left else 25, y + 2, 6 if left else 27, y + 4, k)
        c.h_line(11, 20, y + 3, 'K')
    return ellipse(c, 15.5, 4, 3, 3, 'K') and ellipse(c, 15.5, 4, 2, 2, 'y') or c


def easel():
    """an easel in the sand, the city on its canvas, 2 x 2"""
    c = sheet(2, 2)
    line(c, 7, 6, 2, 31, 1, 'K'), line(c, 24, 6, 29, 31, 1, 'K'), c.rect(3, 22, 28, 24, 'K').h_line(4, 27, 23, 'V')
    c.box(4, 1, 27, 21, 'K', 'w').rect(5, 2, 26, 12, 'b').rect(5, 15, 26, 20, 'B')
    for x, h in ((7, 4), (11, 7), (15, 10), (19, 6), (22, 3)):
        c.rect(x, 13 - h, x + 2, 13, 'l').dot(x + 1, 12 - h, 'P')
    return c.h_line(5, 26, 14, 'w')


def stack(w=3, h=4, seed=0, top=True):
    """a stack of pale rock in the sea, turf on its head, foam at its foot"""
    c = sheet(w, h)
    m, y1 = w * 8 - .5, h * 16 - 1
    for y in range(3, y1 - 3):
        t = (y - 3) / (y1 - 6)
        half = (w * 8 - 2) * (.62 + .3 * t + .06 * math.sin(y * .3 + seed)) * min(1, math.sqrt((y - 1) / 7))
        a, b = round(m - half), round(m + half)
        for x in range(a, b + 1):
            shaded(c, x, y, x in (a, b) or y == 3, (x - m) / half, seed)
        for k in range(2, w * 2):
            x = round(m - half + k * half / w + 2 * math.sin(y * .2 + k + seed))
            if a < x < b and y > 14 and (y + k * 5) % 23 > 3:
                c.dot(x, y, 'D' if x > m else 'V')
    if top:
        for x in range(round(m - w * 5.4), round(m + w * 5.4) + 1):
            e = 5 + round(1.4 * math.sin(x * .9 + seed))
            for y in range(3, 5 + e):
                if c.get(x, y):
                    c.dot(x, y, 'K' if y in (3, 4 + e) else 'l' if y < 6 else 'L')
    for x in range(1, w * 16 - 1):
        y = y1 - 3 + round(1.3 * math.sin(x * .7 + seed))
        c.dot(x, y, 'w').dot(x, y + 1, 'b')
        if (x + seed) % 9 < 5:
            c.dot(x, y + 2, 'w')
    return c


def cave_stack():
    """a stack with a hole at the foot of it, 4 x 5"""
    c = stack(4, 5, 2)
    return c.rect(25, 60, 38, 79, 'K').rect(26, 58, 37, 60, 'K').rect(28, 56, 35, 58, 'K').rect(27, 76, 36, 79, 'D').h_line(27, 36, 75, 'L')


def step_stack():
    """a stack with steps cut into it, a red gate small on its top, 4 x 6"""
    c = sheet(4, 6).paste(stack(4, 5, 4), 0, 16)
    for k in range(7):
        y = 46 + k * 7
        x = 24 + (k % 2)
        c.rect(x, y, x + 15, y + 6, 'K').rect(x + 1, y, x + 14, y + 2, 'w').rect(x + 1, y + 3, x + 14, y + 4, 'V')
    for x in (20, 41):
        c.rect(x, 4, x + 3, 30, 'K').rect(x + 1, 5, x + 2, 29, 'r')
    return c.rect(13, 1, 50, 6, 'K').rect(14, 2, 49, 3, 'r').rect(14, 4, 49, 5, 'R').rect(18, 11, 45, 15, 'K').rect(19, 12, 44, 14, 'r')


def red_gate():
    """the red gate, 6 x 5: one walks through it"""
    c = sheet(6, 5)
    for x in (16, 71):
        c.rect(x, 12, x + 8, 76, 'K').rect(x + 1, 12, x + 7, 75, 'r').rect(x + 5, 12, x + 7, 75, 'R').rect(x - 2, 72, x + 10, 79, 'K').rect(x - 1, 73, x + 9, 78, 'D').h_line(x - 1, x + 9, 73, 'V')
    for x in range(1, 95):
        y = round(5 * (1 - ((x - 47.5) / 47) ** 2)) + 1
        c.rect(x, y, x, y + 9, 'K').rect(x, y + 1, x, y + 2, 'D').rect(x, y + 3, x, y + 5, 'r').rect(x, y + 6, x, y + 8, 'R')
    c.rect(8, 24, 87, 31, 'K').rect(9, 25, 86, 27, 'r').rect(9, 28, 86, 30, 'R').rect(42, 12, 53, 25, 'K').rect(43, 13, 52, 24, 'y').rect(46, 15, 49, 22, 'R')
    return c


def far_city():
    """a city that hangs over the water and is not there, 12 x 4: no outline, colours of the haze"""
    c = sheet(12, 4)
    hs = (8, 14, 10, 20, 26, 18, 34, 42, 30, 38, 24, 28, 16, 22, 12, 9)
    for k, h in enumerate(hs):
        x = 16 + k * 10
        y = 46 - h
        c.rect(x, y, x + 8, 47, 'b' if k % 2 else 'v').rect(x + 6, y, x + 8, 47, 'l')
        if h > 20:
            polygon(c, ((x - 1, y), (x + 4, y - 8), (x + 9, y)), 'l' if k % 2 else 'p')
        for q in range(y + 4, 44, 6):
            c.rect(x + 2, q, x + 3, q + 1, 'w').rect(x + 5, q, x + 5, q + 1, 'w')
    for x in range(2, 190):
        for y in range(40, 62):
            e = abs(y - 50) / 11 + abs(x - 96) / 200
            if (x + y * 2) % 4 < (1.2 - e) * 3.4 and e < 1.1:
                c.dot(x, y, 'w' if (y // 2) % 2 else 'b')
    return c


def reflected():
    """a bridge that is only in the water, 6 x 3: its planks upside down, broken by ripples"""
    c = sheet(6, 3)
    for x in range(2, 94):
        arch = round(9 * math.sin((x - 2) / 92 * math.pi))
        for y in range(9 + arch, 25 + arch):
            if (y * 2 + x // 7) % 7 == 0:
                continue
            k = 'L' if y in (9 + arch, 24 + arch) else 'l' if x % 10 == 0 else 'b'
            c.dot(x + (1 if y % 6 < 2 else 0), y, k)
        if x % 14 < 2:
            for y in range(25 + arch, 31 + arch):
                if y % 4:
                    c.dot(x, y, 'L')
        if (x // 5) % 4:
            c.dot(x, 31 + arch, 'L')
    return c


def footbridge():
    """a small bridge of pale planks from W to E, 6 x 3: one walks the middle row"""
    c = sheet(6, 3)
    for x in range(96):
        up = round(5 * math.sin(x / 95 * math.pi))
        for y in range(15 - up, 35 - up):
            c.dot(x, y, 'K' if y in (15 - up, 34 - up) or x % 8 == 7 else 'D' if y > 30 - up else 'v' if x % 8 > 1 else 'w')
        for y0 in (7, 30):
            c.dot(x, y0 - up, 'K').dot(x, y0 + 1 - up, 'P').dot(x, y0 + 2 - up, 'q').dot(x, y0 + 3 - up, 'K')
        if x % 24 in (2, 3, 4, 5):
            for y0 in (4, 27):
                c.v_line(x, y0 - up, y0 + 12 - up, 'K' if x % 24 in (2, 5) else 'P')
    return c


def bell():
    """a bell in its shrine, 4 x 4"""
    c = sheet(4, 4)
    for x in (9, 50):
        c.rect(x, 22, x + 4, 60, 'K').rect(x + 1, 22, x + 3, 59, 'r').v_line(x + 3, 22, 59, 'R')
    polygon(c, ((0, 23), (63, 23), (48, 7), (40, 3), (23, 3), (15, 7)), 'K'), polygon(c, ((4, 21), (59, 21), (46, 9), (39, 5), (24, 5), (17, 9)), 'L'), polygon(c, ((4, 21), (22, 21), (26, 5), (24, 5), (17, 9)), 'l')
    for x in range(8, 58, 6):
        line(c, x, 21, 31.5 + (x - 31.5) * .4, 6, .4, 'D')
    c.h_line(2, 61, 22, 'w').rect(6, 56, 57, 63, 'K').rect(7, 57, 56, 59, 'v').rect(7, 60, 56, 62, 'D')
    c.rect(30, 24, 33, 30, 'K')
    for y in range(29, 51):
        h = 6 + (y - 29) * .14 + (3 if y > 46 else 0)
        for x in range(round(31.5 - h), round(31.5 + h) + 1):
            c.dot(x, y, 'K' if x in (round(31.5 - h), round(31.5 + h)) or y in (29, 50) else 'w' if x < 29 and x > 26 else 'y')
    return c.h_line(25, 38, 43, 'R').rect(30, 50, 33, 53, 'K').dot(31, 51, 'r').dot(32, 51, 'r')


def statue():
    """a tall figure in a long cloak, its hands on a staff, 2 x 5"""
    c = sheet(2, 5)
    c.rect(2, 66, 29, 79, 'K').rect(3, 67, 28, 70, 'w').rect(3, 71, 28, 78, 'V').h_line(3, 28, 78, 'D')
    for y in range(22, 67):
        h = 6 + (y - 22) * .13
        for x in range(round(15.5 - h), round(15.5 + h) + 1):
            shaded(c, x, y, x in (round(15.5 - h), round(15.5 + h)), (x - 15.5) / h, 3)
    for x in (11, 15, 20):
        line(c, x, 40, x - 1 + (x - 15) * .3, 65, .4, 'D')
    ellipse(c, 15.5, 14, 6.6, 8, 'K'), ellipse(c, 15.5, 14, 5.6, 7, 'v'), ellipse(c, 14, 13, 3, 5, 'w')
    polygon(c, ((6, 11), (25, 11), (15.5, 0)), 'K'), polygon(c, ((9, 10), (22, 10), (15.5, 3)), 'V')
    c.h_line(12, 14, 15, 'K').h_line(17, 19, 15, 'K').rect(14, 26, 17, 66, 'K').rect(15, 27, 16, 65, 'L')
    return ellipse(c, 15.5, 25, 4.6, 4.6, 'K') and ellipse(c, 15.5, 25, 3.4, 3.4, 'P') and ellipse(c, 14.6, 24, 1.4, 1.4, 'p') or c


def disc(a='p', b='P'):
    """a plate in the ground that sends one elsewhere, 1 x 1"""
    c = sheet(1, 1)
    ellipse(c, 7.5, 7.5, 7.4, 6.4, 'K'), ellipse(c, 7.5, 7.5, 6.4, 5.4, b), ellipse(c, 7.5, 7.5, 4.6, 3.8, 'w'), ellipse(c, 7.5, 7.5, 3, 2.4, a)
    return c


def steps_up():
    """steps cut in the rock that lead up and away, 2 x 2"""
    c = sheet(2, 2)
    for k in range(6):
        y, i = 27 - k * 5, k // 2
        c.rect(i, max(0, y), 31 - i, y + 4, 'K').rect(i + 1, max(0, y), 30 - i, y + 1, 'w').rect(i + 1, y + 2, 30 - i, y + 3, 'V' if k < 3 else 'D')
    return c


WHAT = {     # name: (picture, rows over the player, door)
    'sleeping stone': (sleeper, 1, None), 'waking stone': (lambda: sleeper(True), 1, None), 'wind tower': (wind_tower, 4, None), 'signpost of four ways': (four_ways, 2, None), 'easel': (easel, 1, None),
    'bell in its shrine': (bell, 2, None), 'tall statue': (statue, 3, None), 'steps up': (steps_up, 0, (0, 1)), 'pink crystal': (lambda: shards(1), 1, None), 'pink crystals': (lambda: shards(2), 1, None), 'great pink crystal': (lambda: shards(3), 3, None),
}
SEA = {'stack in the sea': (lambda: stack(), None), 'low stack in the sea': (lambda: stack(2, 2, 1), None), 'broad stack in the sea': (lambda: stack(4, 4, 5), None), 'stack with a cave': (cave_stack, (1, 4)), 'stack with steps': (step_stack, (1, 5))}


def shards(size=2):
    """pink crystals out of the ground: 1 x 2, 2 x 2, 3 x 5"""
    w, h, sh = {1: (1, 2, ((7, 24, 4, 0), (12, 11, 2.6, 2), (3, 9, 2.4, -1))), 2: (2, 2, ((10, 26, 5, -1), (20, 19, 4.4, 2), (26, 10, 3, 3), (4, 11, 3, -2))), 3: (3, 5, ((23, 74, 9, 0), (35, 48, 7, 4), (11, 40, 6, -4), (41, 22, 4, 4), (5, 19, 4, -2)))}[size]
    c = sheet(w, h)
    f = h * 16 - 2
    for x, tall, r, lean in sorted(sh, key=lambda q: -q[1]):
        t = f - tall
        polygon(c, ((x - r, f), (x - r + lean * .7, t + r * 1.6), (x + lean, t), (x + r + lean * .7, t + r * 1.6), (x + r, f)), 'K')
        q = r - 1
        polygon(c, ((x - q, f - 1), (x - q + lean * .7, t + r * 1.6 + 1), (x + lean, t + 1.4), (x + q + lean * .7, t + r * 1.6 + 1), (x + q, f - 1)), 'P')
        polygon(c, ((x - q, f - 1), (x - q + lean * .7, t + r * 1.6 + 1), (x + lean, t + 1.4), (x - q * .2 + lean * .7, t + r * 1.9), (x - q * .2, f - 1)), 'p')
        polygon(c, ((x + q * .45, f - 1), (x + q * .45 + lean * .7, t + r * 1.9), (x + q + lean * .7, t + r * 1.6 + 1), (x + q, f - 1)), 'q')
        if r > 4:
            line(c, x - q * .6, f - 5, x - q * .6 + lean * .6, t + r * 2, .4, 'w')
    return c


def put(s, *names):
    for n in names:
        if n in SEA:
            f, d = SEA[n]
            c = f()
            s.thing(n, [Layer(c, 'mist')], c.h // 16 - 1, grounds=('water',), on=True, **({'door': d} if d else {}))
        elif n == 'far city':
            s.fitted(n, [Layer(far_city(), 'mist')], lambda x, y: 'water', walk=(), on=0)
        elif n == 'bridge in the water':
            s.fitted(n, [Layer(reflected(), 'mist')], lambda x, y: 'water', walk={(x, y): 3 for x in range(6) for y in (0, 1, 2) if (x, y) != (3, 1)}, high={(x, y): 3 for x in range(6) for y in (0, 1, 2)}, door=(3, 1), on=0)
        elif n == 'footbridge':
            s.fitted(n, [Layer(footbridge(), 'mist')], lambda x, y: 'water', walk={(x, 1): 3 for x in range(6)}, high={(x, 1): 3 for x in range(6)}, on=0)
        elif n == 'red gate':
            c = red_gate()
            s.thing(n, [Layer(c, 'mist')], 4, open_=[(x, 4) for x in (2, 3)], on=True)
        elif n in ('pink plate', 'blue plate', 'violet plate'):
            s.thing(n, [Layer(disc(*{'p': 'pP', 'b': 'bB', 'v': 'lL'}[n[0]]), 'mist')], 0, open_=((0, 0),), on=True)
        elif n == 'plate that leads away':
            s.thing(n, [Layer(disc(), 'mist')], 0, door=(0, 0), on=True)
        else:
            f, over, d = WHAT[n]
            s.thing(n, [Layer(f(), 'mist')], over, on=True, **({'door': d} if d else {}))
    return s
