"""KalosLysandre: Lysandre Labs under the cafe, and the root under Geosenge: black tiles, red panels, pipes with an orange light in them, floors that
carry you, cells, two buttons, the stand of the Expansion Suit, and cables as thick as trees. The second half of laboratory.py, which
has the pale rooms; 512 pieces do not hold both.
"""
import math

import numpy as np

import furniture as f
from build import Layer
from canvas import Canvas
from furniture import GEAR
from laboratory import big_screen, machine_tube
from labkit import AGAINST, DISC, WALK, Hall, ring

DARK_COLOURS = '1c1a2c 3c3b4e 2b2a3b 55556c 8484a0 d5414a 9a2a3a 5e1c30 c6c8d6 6ae0ee 2d86a8 f69a42 75757f 62626d 4e4e5a'.split()
DARK = {c: i for i, c in enumerate(' KflhgrRqwcCoxyz')}
RED = '24182c f69a83 d94a4a 982d3c 5a1c34 ffe08a f6a04a 3a2036 ffffff f6d5c5'.split()
PALE = '2c3048 ffffff dfe4ee a3aec6 646e92 c9f2ff 7cc4ea 3c4260 ffffff f6d5c5'.split()
TREE_COLOURS = '2c3048 ffffff dfe6f2 a9b6d0 c6c8d6 75758c 8ae0f6 ffe08a f08296 b48ae8'.split()
TREE = {c: i for i, c in enumerate(' KabdgGcyrv')}
ROOT = {c: i for i, c in enumerate(' KabcdyYk*s')}


def black_top(x, y):
    return 'K' if y == 0 else 'g' if y == 1 else 'h' if y < 4 else 'K' if y == 4 else 'q' if x == 15 or y == 5 else 'r' if x == 0 else 'R'


def black_low(x, y):
    if y < 5:
        return black_top(x, 8)
    return 'K' if y in (5, 15) else 'g' if y == 6 else 'l' if x == 15 or y > 12 else 'h' if x == 0 else 'f'


def polished(x, y):
    return 'l' if x == 15 or y == 15 else 'h' if x + y == 9 and 2 < x < 7 else 'f'


def concrete(x, y):
    if x == 15 or y == 15:
        return 'z'
    return 'x' if x == 0 or y == 0 else 'z' if (x, y) in ((3, 3), (12, 3), (3, 12), (12, 12)) else 'y'


def dark_plate():
    return Canvas(16, 16, DARK).rect(0, 0, 15, 15, 'l').box(0, 0, 15, 15, 'K').h_line(1, 14, 1, 'h').v_line(1, 1, 14, 'h')


def arrow(way):
    """a tile that carries you: one broad chevron of light on black"""
    c = dark_plate()
    for y in range(3, 13):
        d = abs(y - 7.5)
        for k, tone in ((0, 'C'), (1, 'c'), (2, 'c'), (3, 'C')):
            c.dot(int(8.5 - d) + k, y, tone)
    c.px[2:14, 2:14] = np.rot90(c.px[2:14, 2:14], {'right': 0, 'up': 1, 'left': 2, 'down': 3}[way])
    return c


def stop_tile():
    return dark_plate().box(4, 4, 11, 11, 'o').box(5, 5, 10, 10, 'R')


def bars(near):
    """bars of a cell: from the front when they run across, from above when they run down"""
    c = Canvas(16, 16, DARK)
    if 'N' in near or 'S' in near:
        c.v_line(6, 0, 15, 'K').v_line(7, 0, 15, 'w').v_line(8, 0, 15, 'g').v_line(9, 0, 15, 'K')
    if 'E' in near or 'W' in near or not near:
        for x in range(1, 16, 5):
            c.v_line(x, 1, 14, 'w').v_line(x + 1, 1, 14, 'g').v_line(x + 2, 1, 14, 'K')
        for y in (0, 12):
            c.h_line(0, 15, y, 'K').h_line(0, 15, y + 1, 'w').h_line(0, 15, y + 2, 'g').h_line(0, 15, y + 3, 'K')
    return c


def cable(near):
    """a cable as thick as a tree"""
    c = Canvas(16, 16, ROOT)
    n, e, s, w = (k in near for k in 'NESW')
    if not near:
        return ring(c, 7.5, 7.5, 7, 7, 'a', 'b', 'c', 'K')
    across = lambda d: 'K' if d in (1, 14) else 'a' if d in (3, 4) else 'c' if d in (10, 11) else 'd' if d in (12, 13) else 'b' if 1 < d < 14 else 0
    for y in range(16):
        for x in range(16):
            if len(near) == 2 and (n or s) and (e or w):       # a bend: rings round the corner it turns about
                d = math.hypot(x - (15.5 if e else -.5), y - (15.5 if s else -.5))
                d = int(d) if w and n else 15 - int(d)         # light from the upper left all the way round
                if 1 <= d <= 14:
                    c.dot(x, y, across(d) if (e and s) or (w and n) else 'K' if d in (1, 14) else 'b' if d not in (12, 13) else 'c')
            elif near in ('NS', 'N', 'S'):
                c.dot(x, y, across(x))
            elif near in ('EW', 'E', 'W'):
                c.dot(x, y, across(y))
            else:                                              # a meeting of three or four
                arm = (n and y < 8 or s and y > 7) and 1 <= x <= 14 or (w and x < 8 or e and x > 7) and 1 <= y <= 14
                if arm:
                    edge = x in (1, 14) and not (w and x == 1 and 1 < y < 14 or e and x == 14 and 1 < y < 14) or y in (1, 14) and not (n and y == 1 and 1 < x < 14 or s and y == 14 and 1 < x < 14)
                    c.dot(x, y, 'K' if edge else 'b')
    for d, a, b in ((6, 2, 6), (9, 8, 13), (4, 11, 14)):       # grain, along it
        for k in range(a, b):
            if near in ('NS', 'N', 'S', 'EW', 'E', 'W') and c.get(*((d, k) if 'N' in near or 'S' in near else (k, d))):
                c.dot(*((d, k) if 'N' in near or 'S' in near else (k, d)), 'c')
    return c


def pipe(near):
    """a pipe with glass in it, and an orange light in the glass"""
    c = Canvas(16, 16, DARK)
    n, e, s, w = (k in near for k in 'NESW')
    if near in ('NS', 'N', 'S', 'EW', 'E', 'W', ''):
        up = near in ('NS', 'N', 'S')
        for a in range(16):
            for d in range(4, 12):
                tone = 'KghffhlK'[d - 4] if a in (0, 15) else 'KwgggghK'[d - 4] if a in (1, 14) else 'KRoooRRK'[d - 4]
                c.dot(*((d, a) if up else (a, d)), tone)
        return c
    for y in range(16):
        for x in range(16):
            if 3 <= x <= 12 and 3 <= y <= 12 or 4 <= x <= 11 and (n and y < 3 or s and y > 12) or 4 <= y <= 11 and (w and x < 3 or e and x > 12):
                c.dot(x, y, 'g')
    c.box(3, 3, 12, 12, 'K').h_line(4, 11, 4, 'w').v_line(4, 4, 11, 'w').h_line(5, 11, 11, 'h').v_line(11, 5, 11, 'h').box(6, 6, 9, 9, 'R', 'o')
    for on, (x0, y0, x1, y1) in ((n, (4, 0, 11, 2)), (s, (4, 13, 11, 15))):
        if on:
            c.rect(x0, y0, x1, y1, 'g').v_line(x0, y0, y1, 'K').v_line(x1, y0, y1, 'K').v_line(x0 + 1, y0, y1, 'w').v_line(x1 - 1, y0, y1, 'h')
    for on, (x0, y0, x1, y1) in ((w, (0, 4, 2, 11)), (e, (13, 4, 15, 11))):
        if on:
            c.rect(x0, y0, x1, y1, 'g').h_line(x0, x1, y0, 'K').h_line(x0, x1, y1, 'K').h_line(x0, x1, y0 + 1, 'w').h_line(x0, x1, y1 - 1, 'h')
    return c


def disc(body, light, shade):
    """a plate that throws you to another: a ring of light in a steel tile"""
    c = Canvas(16, 16, GEAR).box(0, 0, 15, 15, 'K', 'g').h_line(1, 14, 1, 'w').v_line(1, 1, 14, 'w').h_line(2, 14, 14, 'G').v_line(14, 2, 14, 'G')
    ring(c, 7.5, 7.5, 5.8, 5.8, body, body, shade, 'K')
    ring(c, 7.5, 7.5, 3.4, 3.4, 'k', 'k', 'k', shade)
    return c.rect(7, 7, 8, 8, light)


def gate():
    """an open gate in the bars: two posts, the leaf turned in"""
    c = Canvas(16, 16, DARK)
    for x in (0, 13):
        c.v_line(x, 0, 15, 'w').v_line(x + 1, 0, 15, 'g').v_line(x + 2, 0, 15, 'K')
    return c.h_line(0, 15, 0, 'K').h_line(0, 15, 1, 'w').h_line(0, 15, 2, 'K')


def button(top, body, deep):
    """a great button on a post, two wide and two high; palette gear"""
    c = Canvas(32, 32, GEAR).box(3, 14, 28, 29, 'K', 'G').rect(4, 15, 27, 16, 'g').rect(4, 26, 27, 28, 'k')
    for x in range(4, 28):
        c.rect(x, 24, x, 25, 'Y' if x // 3 % 2 else 'k')
    c.fill(lambda a, b: ((a - 15.5) / 11.5) ** 2 + ((b - 16) / 5.5) ** 2 <= 1, 'k')
    c.fill(lambda a, b: ((a - 15.5) / 9.5) ** 2 + ((b - 14) / 5.5) ** 2 <= 1 or abs(a - 15.5) < 9.5 and 9 <= b <= 14, deep)
    ring(c, 15.5, 9, 9.5, 5.5, top, body, deep, 'K')
    return c.v_line(6, 9, 15, 'K').v_line(25, 9, 15, 'K').h_line(11, 15, 6, '*').h_line(10, 12, 7, '*')


def bed():
    """a narrow bed with a blanket, one wide and two high; palette gear"""
    c = Canvas(16, 32, GEAR).box(1, 2, 14, 29, 'K', 'w').h_line(2, 13, 3, '*').box(3, 5, 12, 11, 'g', '*')
    return c.rect(2, 13, 13, 27, 'r').rect(2, 13, 13, 14, '*').v_line(13, 15, 27, 'R').h_line(2, 13, 27, 'R').h_line(1, 14, 28, 'K').rect(2, 30, 3, 30, 'K').rect(12, 30, 13, 30, 'K')


def suit_stand():
    """the stand the Expansion Suit hung in, four wide and four high; palette gear: a lit ring, two posts with clamps, nobody"""
    c = Canvas(64, 64, GEAR)
    ring(c, 31.5, 53, 31, 9, 'G', 'G', 'k', 'K')
    ring(c, 31.5, 50, 29, 8, 'g', 'g', 'G', 'K')
    ring(c, 31.5, 50, 20, 5.4, 'c', 'b', 'b', 'K')
    ring(c, 31.5, 49.6, 11, 2.8, '*', 'c', 'c', 'c')
    half = Canvas(64, 64, GEAR)
    half.box(4, 3, 11, 48, 'K', 'g').v_line(5, 4, 47, '*').v_line(10, 4, 47, 'G').rect(6, 7, 8, 8, 'r').rect(6, 10, 8, 10, 'Y')
    for y in (15, 29):
        half.box(11, y, 18, y + 5, 'K', 'G').h_line(12, 17, y + 1, 'w').box(18, y - 2, 21, y + 7, 'K', 'R').v_line(19, y - 1, y + 6, 'r')
    c.paste(half, 0, 0).paste(half, 0, 0, True)
    man = Canvas(24, 40, GEAR)
    man.fill(lambda x, y: ((x - 11.5) / 3.6) ** 2 + ((y - 5) / 4.2) ** 2 <= 1 or 10 <= y <= 24 and abs(x - 11.5) <= 5.5 - (y - 10) * .15 or 11 <= y <= 25 and 6 < abs(x - 11.5) < 8 or 24 <= y <= 37 and 1 < abs(x - 11.5) < 5, 'c')
    p = np.pad(man.px > 0, 1)
    man.px[(man.px > 0) & p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]] = 0
    return c.paste(man, 20, 8)


# ---- the root ----
def grow(c, limbs, tones):
    """limbs of wood on the left half of a picture, each (points, thick at its foot, thick at its tip); tones: line, shade, body, light"""
    beads = []
    for points, r0, r1 in limbs:
        for i in range(91):
            t = i / 90 * (len(points) - 1)
            k = min(int(t), len(points) - 2)
            u = t - k
            beads.append((points[k][0] * (1 - u) + points[k + 1][0] * u, points[k][1] * (1 - u) + points[k + 1][1] * u, r0 + (r1 - r0) * i / 90))
    for k in range(4):                                         # each tone over the one before, so limbs run together
        for x, y, r in beads:
            size, dx = ((r, 0), (r - 1, 0), (r - 2, -.6), (r * .3, -r * .38))[k]
            for b in range(int(y - r) - 1, int(y + r) + 2):
                for a in range(int(x - r) - 1, min(c.w // 2, int(x + r) + 2)):
                    if size > .4 and (a - x - dx) ** 2 + (b - y) ** 2 <= size * size:
                        c.dot(a, b, tones[k])


def white_tree():
    """the one who gives life, asleep as a dry white tree: antlers for branches, a light of another colour on each tip; six wide and
    seven high. A cable is clamped to its root on both sides, on the last row"""
    c = Canvas(96, 112, TREE)
    grow(c, [([(47, 101), (47, 60), (48, 44)], 9, 7),                                    # the trunk
             ([(44, 72), (38, 54), (26, 42), (22, 26), (26, 10)], 5.4, 1.7),             # the great antler
             ([(27, 42), (14, 40), (6, 30), (6, 20)], 3.6, 1.6), ([(22, 28), (14, 20), (13, 9)], 2.8, 1.5),
             ([(46, 50), (42, 32), (38, 22), (39, 6)], 4, 1.6),
             ([(43, 86), (38, 97), (28, 103.5), (-8, 103.5)], 7, 6.5), ([(46, 98), (43, 112)], 5, 4)], 'Kdba')
    for x, y, light in ((26, 8, 'c'), (13, 7, 'y'), (6, 18, 'r'), (39, 4, 'v')):
        for a in range(-2, 3):
            for b in range(-2, 3):
                if abs(a) + abs(b) < 4 - (abs(a) == 2 or abs(b) == 2):
                    c.dot(x + a, y + b, 'K' if abs(a) == 2 or abs(b) == 2 else light)
        c.dot(x - 1, y - 1, 'a')
    for x, y, n in ((47, 58, 5), (47, 74, 5)):    # grain
        c.v_line(x, y, y + n, 'd')
    for x in range(0, 6):                                                               # the clamp
        for y in range(96, 112):
            c.dot(x, y, 'K' if x in (0, 5) or y in (96, 111) else 'g' if y < 100 else 'G' if y < 107 else 'K')
    c.dot(2, 102, 'r').dot(3, 102, 'r').dot(2, 103, 'r').dot(3, 103, 'r')
    return c.mirror()


def root_and_sleeper():
    """the great flower's root, and the one who sleeps in it: six wide and seven high; palettes red, or pale"""
    c = Canvas(96, 112, ROOT)
    limbs = []
    limb = lambda *l: limbs.append(l)
    limb([(44, -4), (42, 14), (30, 26), (24, 44), (27, 66), (36, 84)], 7, 6)
    limb([(20, -4), (16, 12), (10, 26), (12, 46), (6, 64)], 5, 3.4)
    limb([(30, 26), (18, 32), (4, 30), (-4, 36)], 5, 3.5)
    limb([(27, 66), (18, 78), (8, 84), (3, 98)], 5.5, 2)
    limb([(36, 84), (28, 94), (20, 98), (16, 107)], 5.5, 2)
    limb([(40, 84), (38, 96), (33, 108)], 5.5, 2)
    limb([(24, 42), (13, 52), (4, 55.5), (-6, 55.5)], 5, 7)       # on the fourth row it is as thick as a cable, and goes on as one
    limb([(47, 86), (47, 100), (46, 109)], 5, 2)
    grow(c, limbs, 'Kcba')
    for y in range(24, 90):                                    # the cocoon
        for x in range(48):
            d = ((x - 47.5) / 19.5) ** 2 + ((y - 57) / 32) ** 2
            if d <= 1:
                c.dot(x, y, 'K' if d > .9 else 'd' if d > .74 else 'c' if d > .52 else 'Y' if d > .3 else 'y')
    c.mirror()
    for y in range(33, 82):                                    # somebody asleep in it: horns, a bowed head, two wings folded over the breast
        for x in range(30, 48):
            a = 47.5 - x
            wing = ((a - 5.4) / 6.2) ** 2 + ((y - 62) / 17.5) ** 2 <= 1
            rim = wing and ((a - 5.4) / 5) ** 2 + ((y - 62) / 16) ** 2 > 1
            head = (a / 4) ** 2 + ((y - 43) / 5) ** 2 <= 1
            horn = 33 <= y < 41 and 1 <= a - 2 - (41 - y) * .45 < 3
            if wing or head or horn or a < 2 and 47 < y < 76:
                c.dot(x, y, 'b' if rim and y < 76 else 'k')
    for y in range(33, 82):
        for x in range(48, 66):
            c.dot(x, y, c.get(95 - x, y))
    c.rect(44, 43, 45, 43, 'Y').rect(50, 43, 51, 43, 'Y')      # eyes that are nearly shut
    for y in range(28, 58):                                    # light on its skin
        x = int(47.5 - 19.5 * .72 * math.sqrt(1 - ((y - 57) / 32) ** 2))
        c.dot(x, y, 'a').dot(x + 1, y, 'a')
    return c


def make(general):
    del general
    s = Hall('gTileset_KalosLysandre', {'dark': DARK_COLOURS, 'gear': f.GEAR_COLOURS, 'red': RED, 'pale': PALE, 'tree': TREE_COLOURS}, {'fac': ('facility', (6,)), 'lab': ('lab', (8,))})
    a = s.letters
    s.wall('black', 'D', 'dark', DARK, black_top, black_low, 'red panels over black')
    s.cap('k', 'dark', DARK, 'KRqK', 'top of a red wall')
    s.floor('black', '_', 'dark', DARK, polished, {'f': 'l', 'h': 'f', 'l': 'K'}, 'black polished tiles', '12345~=p')
    s.floor('cell', 'c', 'dark', DARK, concrete, {'x': 'y', 'y': 'z', 'z': 'h'}, 'concrete', '=~p')
    for r in ('top', 'low'):
        s.rows['cell', r] = s.rows['black', r]
    for n, way in (('1', 'right'), ('2', 'left'), ('3', 'up'), ('4', 'down')):
        a[n] = {'name': 'arrow that carries you ' + way, 'fill': [s.cell([Layer(arrow(way), 'dark')], 0, 0, None, False, WALK[way])]}
    a['5'] = {'name': 'tile where the arrows end', 'fill': [s.cell([Layer(stop_tile(), 'dark')], 0, 0)]}
    s.lines('=', 'bars of a cell', 'dark', bars, ('cell', 'open'))
    s.lines('p', 'pipe with an orange light in it', 'dark', pipe, ('black', 'open'))
    s.lines('~', 'cable as thick as a tree: its ends are cut flat, so they belong against a wall or the root', 'red', cable, ('black', 'open'))
    both, free = ['black', 'cell'], ('open', 'open')
    # Hoenn's
    s.hoenn('bookcase', 'lab', [[528, 529], [536, 537]], ('low', 'floor'), ['black'])
    s.hoenn('low bookcase', 'lab', [[556, 557], [564, 565]], free, ['black'])
    s.hoenn('stack of boxes', 'lab', [[561], [578]], free, both)
    s.hoenn('stack of boxes by the wall', 'lab', [[561], [578]], ('low', 'floor'), ['black'])
    s.hoenn('table with a laptop', 'fac', [[867, 868], [875, 876]], free, both, [[0, 0], [1, 1]])
    s.hoenn('drawing table', 'fac', [[872, 873], [880, 881]], free, ['black'])
    s.hoenn('stool', 'fac', [[865]], ('open',), both, [[0]])
    for n, k in (('dials', 0), ('slots', 1), ('drawers', 2)):
        s.hoenn('cupboard with ' + n, 'fac', [[560 + k], [696 + k], [885 + k]], AGAINST, ['black'], [[1], [1], [0]])
    s.hoenn('great machine', 'fac', [[595, 596], [603, 604], [611, 612], [619, 620]], ('top', 'low', 'floor', 'open'), ['black'], [[1, 1], [1, 1], [1, 1], [0, 0]])
    # drawn here
    s.stairs(['black'])
    s.lift(['black'])
    for n, tones in (('green', 'n*B'), ('grey', 'w*G'), ('red', 'rYR')):
        s.put(n + ' warp disc', [(disc(*tones), 'gear')], ('open',), ['black'], [[0]], door=(0, 0), behaviour={(0, 0): DISC})
    s.put('screens over a desk', [(big_screen(), 'gear')], AGAINST, ['black'])
    for n, tones in (('blue', 'cbB'), ('red', 'yrR')):
        s.put('tube of %s light' % n, [(machine_tube(*tones), 'gear')], AGAINST, ['black'])
    for n, tones in (('red', 'yrR'), ('blue', 'cbB')):
        s.put(n + ' button', [(button(*tones), 'gear')], free, ['black'])
    s.put('bed', [(bed(), 'gear')], free, both)
    s.put('gate of a cell', [(gate(), 'dark')], ('open',), ['cell'], [[0]], note='stands open in a row of bars')
    s.put('empty stand of the suit', [(suit_stand(), 'gear')], ('open',) * 4, ['black'])
    root = root_and_sleeper()
    for n in ('red', 'pale'):
        s.put('root and the sleeper, ' + n, [(root, n)], ('top', 'low') + ('open',) * 5, ['black'], note='a cable (letter ~) goes on from it to the left and to the right on its fourth row')
    s.put('white tree', [(white_tree(), 'tree')], ('top', 'low') + ('open',) * 5, ['black'], note='a cable (letter ~) goes on from its clamps to the left and to the right on its last row')
    return s, 'drawn here: walls, floors, arrows, bars, pipes, cables, machines, the root and the white tree; furniture from Hoenn\'s Lab and Facility'
