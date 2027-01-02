"""CRAGSPUR's own things: round domes of rock, the giant asleep, a signpost with six arms, cut blocks and a crane, the half-carved lord, rocks like teeth, the cedar with a door,
a balanced rock on a page's back, a seesaw of one slab, the bridge of stone, the posts of a cable. One bank, `crag`"""
import math
import random

from build import Layer
from canvas import Canvas
from hisui_inside import ellipse, line, polygon

# K outline, a b c d e rock light to deep, g G moss, r R red, y Y gold, w W wood, k rope and light
CRAG = {k: i for i, k in enumerate(' KabcdegGrRyYwWk')}
CRAG_COLOURS = '3c3038 f8ecdc e0d0bc bcaa98 948478 6c5c5c a4b868 6c8450 d04838 842c38 f8d05c b88438 cc9c68 8c6048 fff8e0'.split()


def sheet(w, h):
    return Canvas(w * 16, h * 16, CRAG)


def dome_on(c, cx, foot, rx, ry, seed=1, moss=True, even=False):
    """a dome of rock in flat steps of light with cracks and a cap of moss; its foot is a flat oval. even: lit from above, so that
    its left half is its right one and costs the set nothing"""
    r = random.Random(seed)
    x0, x1 = round(cx - rx), round(cx + rx)
    tone = {}
    for x in range(x0, x1 + 1):
        u = (x - cx) / (rx + .5)
        if abs(u) > 1:
            continue
        top = foot - ry * (1 - abs(u) ** 2.5) ** .5
        bot = foot + 4 * math.sqrt(max(0, 1 - u * u)) - 3
        for y in range(round(top), round(bot) + 1):
            v = (y - foot + ry) / ry
            lit = u * .75 + v * .85 + .05 * math.sin(x * .7 + y * .3) + .04 * math.sin(y * .9)
            if even:
                lit = abs(u) ** 2 * .75 + v * .8 - .02
            k = 'a' if lit < .12 else 'b' if lit < .5 else 'c' if lit < .92 else 'd' if lit < 1.25 else 'e'
            if y == round(top) or y == round(bot) or abs(u) > 1 - 1.2 / rx:
                k = 'K'
            tone[x, y] = k
    for (x, y), k in tone.items():
        c.dot(x, y, k)
    for _ in range(0 if even else max(2, int(rx // 9))):                                         # cracks: short broken lines that run down and out
        x, y = cx + r.uniform(-.55, .55) * rx, foot - ry * r.uniform(.35, .7)
        d = 1 if x > cx else -1
        for n in range(round(ry * .42)):
            p = (round(x), round(y))
            if tone.get(p, 'K') != 'K':
                c.dot(*p, 'e' if n % 7 else 'd')
                if tone.get((p[0] + 1, p[1]), 'K') in 'bc':
                    c.dot(p[0] + 1, p[1], 'a')
            y += 1
            x += d * (.9 if n % 5 < 2 else .1)
    if moss:
        for (x, y), k in tone.items():
            u = (x - cx) / rx
            top = foot - ry * max(0, 1 - abs(u) ** 2.5) ** .5
            hang = 3 + 2.4 * math.sin(x * .8 + seed) + 1.6 * math.sin(x * 1.9) if not even else 4.4 + 2.2 * math.cos((x - cx) * .8)
            if k != 'K' and abs(u) < .72 and y - top < hang + 1:
                c.dot(x, y, 'G' if y - top > hang - .6 else 'g')
    return c


def dome(w=4, h=3, seed=1, moss=True):
    return dome_on(sheet(w, h), w * 8 - .5, h * 16 - 3, w * 8 - 1.5, h * 16 - 6, seed, moss)


def giant():
    """the giant asleep, 9 x 6: brow, nose and beard of rock in the W, his shoulder behind it, one arm down; the cave is under the arm (6, 5)"""
    c = sheet(9, 6)
    dome_on(c, 95.5, 92, 47, 88, 3, even=True)                                # the shoulder
    dome_on(c, 31.5, 92, 31, 62, 5, False, even=True)                         # the head
    for x in range(64):
        for y in range(30, 48):
            h = 42 + 4 * math.cos((x - 31.5) * .78) - abs(x - 31.5) * -.14
            if y < h and ((x - 31.5) / 30.4) ** 2 + ((y - 92) / 61) ** 2 < 1:
                c.dot(x, y, 'g' if y < h - 3 else 'G')
    polygon(c, ((28, 52), (35, 52), (39, 72), (24, 72)), 'K'), polygon(c, ((29, 53), (34, 53), (37, 70), (26, 70)), 'b')
    c.rect(30, 54, 33, 68, 'a')
    for m in (0, 1):
        def d(x0, x1, y0, y1, k):
            c.rect(63 - x1 if m else x0, y0, 63 - x0 if m else x1, y1, k)
        d(10, 23, 51, 54, 'c'), d(10, 23, 55, 55, 'K'), d(11, 22, 56, 59, 'd'), d(12, 21, 60, 60, 'K'), d(13, 13, 61, 61, 'K'), d(16, 16, 61, 61, 'K'), d(19, 19, 61, 61, 'K')
    c.h_line(22, 41, 76, 'K').h_line(24, 39, 77, 'e')
    for x in range(8, 56):
        u = abs(x - 31.5)
        for y in range(80 + round(2 * math.cos(u * .5)), 92):
            if c.get(x, y) not in (0, c.n('K')):
                c.dot(x, y, 'G' if int(u + y // 3) % 4 == 0 or y > 89 else 'g')
    for ink, d in (('K', 1.4), ('c', 0), ('b', -2.4)):                        # the arm, a long limb of rock that comes down in front
        for i in range(70):
            t = i / 69
            x, y, r = 98 + 34 * t + 5 * math.sin(t * 3.1), 34 + 50 * t ** 1.5, 9.5 - 1.5 * t
            ellipse(c, x - (2 if ink == 'b' else 0), y - (2 if ink == 'b' else 0), r + d, r + d, ink)
    for x in (127, 132, 137):
        c.v_line(x, 86, 92, 'K')
    for x in range(95, 113):
        y = 68 - round(6 * math.sqrt(max(0, 1 - ((x - 103.5) / 9) ** 2)))
        c.v_line(x, y, 95, 'K')
    for x in range(97, 111):
        c.v_line(x, 88, 95, 'd')
    return c


def signpost():
    """six arms, three to a side, 3 x 4"""
    c = sheet(3, 4)
    ellipse(c, 23.5, 58, 11, 4.6, 'K'), ellipse(c, 23.5, 57, 10, 4, 'c'), ellipse(c, 22, 56, 7, 2.4, 'b')
    c.rect(21, 4, 26, 57, 'K').rect(22, 5, 25, 56, 'W').v_line(22, 5, 56, 'w')
    c.rect(20, 1, 27, 5, 'K').rect(21, 2, 26, 4, 'y')
    for k, y in enumerate((8, 21, 34)):
        for side in (0, 1):
            yy = y + side * 5
            if side:
                polygon(c, ((25, yy), (41, yy), (47, yy + 4), (41, yy + 8), (25, yy + 8)), 'K'), polygon(c, ((26, yy + 1), (40, yy + 1), (45, yy + 4), (40, yy + 7), (26, yy + 7)), 'w')
                c.h_line(28, 39, yy + 4, 'W')
            else:
                polygon(c, ((22, yy), (6, yy), (0, yy + 4), (6, yy + 8), (22, yy + 8)), 'K'), polygon(c, ((21, yy + 1), (7, yy + 1), (2, yy + 4), (7, yy + 7), (21, yy + 7)), 'w')
                c.h_line(8, 19, yy + 4, 'W')
    return c


def block(stack=False):
    """a cut block of stone, 2 x 2; stack: two and one on top, 3 x 3"""
    c = sheet(3, 3) if stack else sheet(2, 2)

    def one(x, y, w=22, top=7, front=12):
        c.rect(x, y, x + w - 1, y + top + front, 'K').rect(x + 1, y + 1, x + w - 2, y + top - 1, 'a').rect(x + 1, y + top, x + w - 2, y + top + front - 1, 'c').h_line(x + 1, x + w - 2, y + top, 'b')
        for k in range(x + 4, x + w - 3, 5):
            c.v_line(k, y + top + 3, y + top + 5, 'd').v_line(k + 2, y + top + 7, y + top + 9, 'd')
        c.v_line(x + w - 2, y + top, y + top + front - 1, 'd')
    if stack:
        one(1, 27), one(24, 27), one(13, 9)
    else:
        one(3, 8, 26, 8, 14)
    return c


def sledge():
    """a sledge with a block on it, 4 x 2"""
    c = sheet(4, 2)
    for y in (20, 27):
        c.rect(3, y, 60, y + 3, 'K').h_line(4, 59, y + 1, 'w').h_line(4, 59, y + 2, 'W')
    for x in (10, 28, 46):
        c.rect(x, 18, x + 4, 29, 'K').rect(x + 1, 19, x + 3, 28, 'w')
    c.rect(14, 3, 47, 23, 'K').rect(15, 4, 46, 11, 'a').rect(15, 12, 46, 22, 'c').h_line(15, 46, 12, 'b').v_line(46, 12, 22, 'd')
    for x in (22, 38):
        c.rect(x, 3, x + 1, 23, 'k')
    line(c, 59, 21, 63, 12, 1.4, 'k')
    return c


def crane():
    """a crane of two beams with a block on its rope, 5 x 5"""
    c = sheet(5, 5)
    for a in ((14, 78, 40, 6), (34, 78, 40, 6)):
        line(c, *a, 5, 'K'), line(c, *a, 3, 'W'), line(c, a[0] - 1, a[1], a[2] - 1, a[3], 1, 'w')
    c.rect(16, 54, 36, 58, 'K').rect(17, 55, 35, 57, 'w')
    line(c, 24, 34, 74, 10, 5, 'K'), line(c, 24, 34, 74, 10, 3, 'W'), line(c, 24, 33, 74, 9, 1, 'w')
    c.rect(68, 12, 69, 40, 'k')
    c.rect(56, 40, 79, 60, 'K').rect(57, 41, 78, 47, 'a').rect(57, 48, 78, 59, 'c').h_line(57, 78, 48, 'b').rect(68, 40, 69, 60, 'k')
    ellipse(c, 24, 66, 9, 8, 'K'), ellipse(c, 24, 66, 8, 7, 'w'), ellipse(c, 24, 66, 5, 4, 'W'), c.rect(22, 65, 25, 67, 'K')
    return c


def half_lord():
    """a lord of stone finished down to the belt; below it the block is rough, 4 x 6"""
    c = sheet(4, 6)
    c.rect(4, 44, 59, 94, 'K').rect(5, 45, 58, 93, 'c').rect(5, 45, 58, 49, 'b').rect(50, 50, 58, 93, 'd')
    r = random.Random(4)
    for _ in range(26):
        x, y = r.randrange(8, 50), r.randrange(52, 90)
        line(c, x, y, x + 5, y + 4, 1, 'd' if _ % 3 else 'a')
    ellipse(c, 31.5, 36, 24, 14, 'K'), ellipse(c, 31.5, 36, 23, 13, 'b'), ellipse(c, 27, 33, 15, 8, 'a')          # shoulders
    for x in (12, 43):
        c.rect(x, 30, x + 8, 46, 'K').rect(x + 1, 31, x + 7, 45, 'b')
        for y in range(33, 46, 4):
            c.h_line(x + 1, x + 7, y, 'd')
    c.rect(21, 42, 42, 50, 'K').rect(22, 43, 41, 49, 'c').rect(29, 43, 34, 49, 'a')
    ellipse(c, 31.5, 18, 10, 12, 'K'), ellipse(c, 31.5, 18, 9, 11, 'b'), ellipse(c, 29, 17, 5, 8, 'a')                # head, beard, helmet with horns
    c.rect(20, 8, 43, 14, 'K').rect(21, 9, 42, 13, 'c').h_line(21, 42, 9, 'a')
    line(c, 22, 9, 14, 0, 2.4, 'K'), line(c, 41, 9, 49, 0, 2.4, 'K'), line(c, 22, 8, 15, 1, 1, 'b'), line(c, 41, 8, 48, 1, 1, 'b')
    c.h_line(25, 29, 18, 'K').h_line(34, 38, 18, 'K').h_line(28, 35, 25, 'd')
    for x in range(26, 38, 2):
        c.v_line(x, 26, 30 + x % 4, 'd')
    return c


def tooth(big=True, lean=0, seed=0):
    """a pointed rock like a tooth: 3 x 5, or 2 x 3"""
    w, h = (3, 5) if big else (2, 3)
    c = sheet(w, h)
    cx, foot, half = w * 8 - .5, h * 16 - 3, w * 8 - 3
    for y in range(2, h * 16):
        t = (y - 2) / (foot - 2)
        hw = half * min(1, t) ** .72 if y <= foot else half * (1 - (y - foot) / 9)
        m = cx + lean * (1 - min(1, t)) ** 1.6 * 8
        a, b = round(m - hw), round(m + hw)
        for x in range(a, b + 1):
            u = (x - m) / (hw + .6)
            g = u + .14 * math.sin(y * .33 + seed) + (.1 if y % 9 == 0 else 0)
            c.dot(x, y, 'K' if x in (a, b) or y == h * 16 - 1 else 'a' if g < -.35 else 'b' if g < .05 else 'c' if g < .4 else 'd' if g < .75 else 'e')
    for k in range(3):                                                       # rings like those of a tooth
        y = round(foot - 6 - k * h * 2.6)
        for x in range(w * 16):
            yy = y + round(2 * math.cos((x - cx) / half * 1.5))
            if c.get(x, yy) not in (0, c.n('K')):
                c.dot(x, yy, 'd' if x < cx + half * .3 else 'e')
    return c


def balanced():
    """a great round rock on a small one, and a page who holds it up with their back, 5 x 6"""
    c = sheet(5, 6)
    dome_on(c, 30, 91, 15, 20, 2, False)
    for y in range(4, 74):
        for x in range(0, 80):
            u, v = (x - 38) / 37, (y - 38) / 33
            d = math.hypot(u, v)
            if d <= 1:
                lit = u * .6 + v * .8 + .07 * math.sin(x * .4 + y * .2)
                c.dot(x, y, 'K' if d > .965 else 'a' if lit < -.5 else 'b' if lit < -.05 else 'c' if lit < .4 else 'd' if lit < .7 else 'e')
    for x in range(14, 62):
        h = 11 + 3 * math.sin(x * .6) + abs(x - 38) ** 2 * .008
        for y in range(4, round(h) + 2):
            if c.get(x, y) not in (0, c.n('K')):
                c.dot(x, y, 'g' if y < h - 1 else 'G')
    line(c, 46, 20, 58, 34, 1, 'e'), line(c, 58, 34, 55, 46, 1, 'e'), line(c, 22, 40, 30, 52, 1, 'd')
    return c


def seesaw():
    """one slab of stone over a round one, 5 x 2; children on it come later"""
    c = sheet(5, 2)
    ellipse(c, 39.5, 23, 9, 7, 'K'), ellipse(c, 39.5, 23, 8, 6, 'c'), ellipse(c, 37, 21, 5, 3, 'b')
    for x in range(2, 78):
        y = round(21 - (x - 2) * .2)
        c.v_line(x, y - 3, y + 5, 'K').v_line(x, y - 2, y, 'a').v_line(x, y + 1, y + 4, 'c')
    c.v_line(2, 18, 25, 'K').v_line(77, 4, 10, 'K')
    for x in (8, 66):
        y = round(21 - (x - 2) * .2)
        c.rect(x, y - 9, x + 1, y - 2, 'K').h_line(x - 3, x + 4, y - 9, 'K')
    return c


def cedar_door():
    """the foot of the oldest cedar with a door in it and boughs over it, 6 x 6, door (2, 5)"""
    import hisui_plants as plants
    from hisui import LEAF
    leaf = Canvas(96, 96, LEAF)
    for y in range(8, 95):
        h = 25 + max(0, y - 64) ** 1.5 * .1 + math.sin(y * .25)
        a, b = round(47.5 - h), round(47.5 + h)
        for x in range(a, b + 1):
            u = (x - 47.5) / h
            leaf.dot(x, y, 'K' if x in (a, b) or y == 94 else 'b' if (x * 2 + y // 9 + round(3 * math.sin(y * .1))) % 17 == 0 else 'o' if u < -.45 else 'e' if u < .5 else 'b' if (x + y // 5) % 3 == 0 else 'e')
    for x in range(24, 73):                                                  # the straw rope with its paper
        y = 52 + round(5 * math.sin((x - 24) / 48 * math.pi))
        leaf.v_line(x, y, y + 5, 'K').v_line(x, y + 1, y + 4, 'y' if (x + y) % 4 < 2 else 'o')
    for x in (30, 62):
        leaf.rect(x, 59, x + 4, 68, 'K').rect(x + 1, 59, x + 3, 67, '*')
    for x in range(32, 50):
        y = 72 - round(7 * math.sqrt(max(0, 1 - ((x - 40.5) / 9) ** 2)))
        leaf.v_line(x, y, 94, 'K')
        if 33 < x < 48:
            leaf.v_line(x, y + 2, 94, 'p' if x % 4 else 'b')
    leaf.rect(44, 82, 45, 84, 'y')
    plants.tufts(leaf, [(48, 12, 11), (28, 15, 11), (68, 15, 11), (12, 23, 9), (84, 23, 9), (40, 24, 11), (58, 25, 11), (24, 31, 9), (73, 32, 9), (10, 37, 6), (86, 38, 6), (48, 35, 8)], 'lLdD', 'D', (44, 18, 40))
    return [Layer(leaf, 'leaf')]


def sacred():
    """a cedar as thick as a house with a rope of straw round it, 4 x 6: one sees its foot and the first boughs"""
    import hisui_plants as plants
    from hisui import LEAF
    leaf = Canvas(64, 96, LEAF)
    for y in range(12, 94):
        h = 15 + max(0, y - 72) ** 1.5 * .15 + math.sin(y * .25) * .7
        a, b = round(31.5 - h), round(31.5 + h)
        for x in range(a, b + 1):
            u = (x - 31.5) / h
            leaf.dot(x, y, 'K' if x in (a, b) or y == 93 else 'b' if (x * 2 + y // 9) % 15 == 0 else 'o' if u < -.45 else 'e' if u < .55 else 'b' if (x + y // 5) % 3 == 0 else 'e')
    for x in range(16, 48):
        y = 60 + round(4 * math.sin((x - 16) / 31 * math.pi))
        leaf.v_line(x, y, y + 6, 'K').v_line(x, y + 1, y + 5, 'y' if (x + y) % 4 < 2 else 'o')
    for x in (21, 30, 39):
        leaf.rect(x, 69, x + 3, 78, 'K').rect(x + 1, 69, x + 2, 77, '*')
    plants.tufts(leaf, [(32, 11, 10), (17, 14, 9), (47, 14, 9), (9, 22, 7), (55, 22, 7), (30, 22, 10), (20, 28, 8), (44, 29, 8), (8, 32, 6), (56, 33, 6), (32, 33, 7)], 'lLdD', 'D', (28, 16, 32))
    return [Layer(leaf, 'leaf')]


def lamp():
    """a lamp of gold on a post of stone, 1 x 2"""
    c = sheet(1, 2)
    c.rect(5, 16, 10, 31, 'K').rect(6, 16, 9, 30, 'c').v_line(6, 16, 30, 'a').rect(3, 28, 12, 31, 'K').rect(4, 29, 11, 30, 'b')
    c.rect(2, 4, 13, 16, 'K').rect(3, 5, 12, 15, 'Y').rect(5, 6, 10, 14, 'k').v_line(7, 6, 14, 'y').v_line(8, 6, 14, 'y')
    return c.rect(4, 1, 11, 4, 'K').rect(5, 2, 10, 3, 'y')


def helmet():
    """a helmet of stone on a block, 2 x 2"""
    c = sheet(2, 2)
    c.rect(5, 20, 26, 31, 'K').rect(6, 21, 25, 24, 'b').rect(6, 25, 25, 30, 'd')
    ellipse(c, 15.5, 15, 10, 10, 'K'), ellipse(c, 15.5, 15, 9, 9, 'c'), ellipse(c, 13, 12, 5, 5, 'a')
    c.rect(3, 15, 28, 20, 'K').rect(4, 16, 27, 19, 'b').rect(11, 17, 20, 20, 'K')
    line(c, 8, 9, 2, 1, 2, 'K'), line(c, 23, 9, 29, 1, 2, 'K')
    return c


def gate():
    """a gate of boulders, 3 x 2: shut roads have it as the script's own things, this one lies open beside a road"""
    c = sheet(3, 2)
    for x, y, r in ((11, 20, 11), (36, 20, 11), (24, 15, 12)):
        ellipse(c, x, y, r, r * .95, 'K'), ellipse(c, x, y, r - 1, r * .95 - 1, 'c'), ellipse(c, x - 2, y - 3, r * .6, r * .5, 'b'), ellipse(c, x - 3, y - 4, r * .3, r * .24, 'a')
    return c


def cable():
    """a post of oak with a wheel, from which a cable goes out, 2 x 4"""
    c = sheet(2, 4)
    c.rect(11, 8, 20, 62, 'K').rect(12, 9, 19, 61, 'W').rect(12, 9, 14, 61, 'w').rect(7, 56, 24, 63, 'K').rect(8, 57, 23, 62, 'c')
    ellipse(c, 15.5, 11, 10, 10, 'K'), ellipse(c, 15.5, 11, 9, 9, 'Y'), ellipse(c, 15.5, 11, 6, 6, 'K'), ellipse(c, 15.5, 11, 2, 2, 'y')
    return c.h_line(16, 31, 1, 'K').h_line(16, 31, 2, 'k')


def moss_rug():
    """the Tongue: a carpet of red moss, 6 x 3, walked on"""
    c = sheet(6, 3)
    for y in range(48):
        for x in range(96):
            e = ((x - 47.5) / 47) ** 4 + ((y - 23.5) / 23) ** 4 + .06 * math.sin(x * .8) + .06 * math.sin(y * 1.1 + x * .2)
            if e < .92:
                c.dot(x, y, 'R' if e > .78 or (x * 5 + y * 3) % 17 == 0 else 'y' if (x * 7 + y * 11) % 61 == 0 else 'r')
    return c


def hole():
    """a hole with no bottom, 5 x 4; one falls in from the S"""
    c = sheet(5, 4)
    ellipse(c, 39.5, 31.5, 39, 31, 'K'), ellipse(c, 39.5, 31.5, 38, 30, 'b'), ellipse(c, 39.5, 32.5, 35, 27, 'd'), ellipse(c, 39.5, 34.5, 32, 25, 'e'), ellipse(c, 39.5, 38, 29, 21, 'K')
    for k in range(18):
        a = k * .35
        c.dot(round(39.5 + 35 * math.cos(a)), round(32 + 27 * math.sin(a)), 'K')
    return c


WHAT = {     # name: (picture, rows over the player, door)
    'rock dome': (dome, 1, None), 'great rock dome': (lambda: dome(6, 5, 4), 2, None), 'low rock dome': (lambda: dome(3, 2, 7), 0, None), 'giant asleep': (giant, 2, (6, 5)), 'smooth dome': (lambda: dome_on(sheet(4, 3), 31.5, 45, 30.5, 42, 1, even=True), 1, None), 'signpost of six arms': (signpost, 3, None),
    'bottomless hole': (hole, 0, (2, 3)), 'cut block': (block, 0, None), 'stack of blocks': (lambda: block(True), 1, None), 'sledge': (sledge, 0, None), 'crane': (crane, 3, None), 'half a lord': (half_lord, 3, None),
    'great tooth': (tooth, 3, None), 'leaning tooth': (lambda: tooth(True, 1, 2), 3, None), 'small tooth': (lambda: tooth(False, 0, 1), 1, None), 'balanced rock': (balanced, 3, None), 'slab seesaw': (seesaw, 0, None),
    'gold lamp': (lamp, 1, None), 'stone helmet': (helmet, 0, None), 'heap of boulders': (gate, 0, None), 'cable post': (cable, 3, None),
}


def put(s, *names):
    for n in names:
        if n == 'cedar with a door':
            s.thing(n, cedar_door(), 3, door=(2, 5), on=True)
        elif n == 'sacred cedar':
            s.thing(n, sacred(), 3, on=True)
        elif n == 'carpet of red moss':
            s.thing(n, [Layer(moss_rug(), 'crag')], 0, open_=[(x, y) for x in range(6) for y in range(3)], on=True)
        else:
            f, over, d = WHAT[n]
            s.thing(n, [Layer(f(), 'crag')], over, on=True, **({'door': d} if d else {}))
    return s
