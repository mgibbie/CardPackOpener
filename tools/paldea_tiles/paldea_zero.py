"""AREA ZERO: a green bowl under a ceiling of cloud, white cliffs, violet crystals that are everywhere and get bigger the deeper one goes; the huts of the
expedition, the gate on the rim and the laboratory at the bottom, half eaten by crystal. All that people or crystals made is in one bank, `zero`."""
import math
import random

import hisui_plants as plants
import hisui_under as under
from build import Layer
from canvas import Canvas
from hisui import land as colours
from hisui_inside import ellipse, line, polygon
from paldea import KIT_COLOURS, SAND_COLOURS

TOP = colours('c8f494 98e070 68b45c 448450', 'a4e460 54b450 30804c 1c5040', 'fcfcfc eceff8 c8d0e4 98a4c8 6c78a4 484c78',
              'f8f0cc e4d8a8 c0b084 90845c 9c9060 746c4c 54503c 38362c ece498 d4c870 a89c50 787040 f0f0f4 ccd0dc 9c9cb0', 'f0fcfc 8ce4f4 58c4ec 3494cc b0f4fc 80dcf0',
              stone='ffffff f0f0fc d8d8ec acb0d0 787ca4', flowers='ffffff d494f4 fce468', moss='9cd48c 64a070', hole='201c38', line='34345c',
              sand=SAND_COLOURS, bark='e0c8ac ac8c78 746058 383048', kit=KIT_COLOURS)
LOW = colours('90c89c 68a880 4c8070 345c5c', '78b474 408468 28605c 183c48', 'd4d4ec b0b0d4 8888b4 64648f 48486f 303050',
              'd0c8c0 b4aaa8 8c8488 68626c 7c7474 5c565c 444048 2c2a34 c8c490 a8a470 807c58 5c5844 c8c8d8 a4a4bc 787890', 'd0f4fc 60b8d8 3c94c4 2868a0 80d4e8 58b0d0',
              stone='ececfc d0d0ec b0b0d4 8484b0 5c5c88', flowers='ffffff c080f0 78e0e8', moss='70a890 4c7c74', hole='141428', line='26264a',
              sand=SAND_COLOURS, bark='b0a0a0 80707c 544c60 28243c', kit=KIT_COLOURS)
RIM = colours('b8d8a0 98bc80 6c8c64 4c6850', '9cc074 648c58 44684c 2c4840', 'f4ecec dcd0d4 b4a8b8 84809c 5c5c7c 404060',
              'e8dcc8 d0c0a8 a49480 786c64 948478 746660 544c4c 3c3438 d8d098 bcb078 94885c 6c6044 e8e4e0 c0bcbc 908c94', 'd8f0f4 74acc4 5490b0 38688c 94ccd8 74b4c8',
              stone='fcfcf8 e4e4e4 bcc0c8 8c90a4 606480', flowers='ffffff b890e4 f4d468', moss='98a878 687c5c', hole='1c1a2c', line='34344c',
              sand=SAND_COLOURS, bark='c0a894 88746c 5c4c4c 302830', kit=KIT_COLOURS)

# 1 outline; 1 to 4 white metal; g G h glass and light; * white; y Y the yellow of the laboratory's door; v V D E crystal, light to deep; c a cold gleam in it
ZERO = {' ': 0, 'K': 1, '1': 2, '2': 3, '3': 4, '4': 5, 'g': 6, 'G': 7, 'h': 8, '*': 9, 'y': 10, 'Y': 11, 'v': 12, 'V': 13, 'D': 14, 'E': 15}
ZERO_COLOURS = '28244c f4f4fc ccd4e8 98a0c0 686c94 8cf0f4 3c98d0 2c4880 ffffff fcdc60 c08c34 ecc8fc b88cf4 7c58cc 4c3494'.split()
INKS = 'vVD'
ROOM = ' '.join('%s %s' % (k, ZERO_COLOURS[i - 1]) for k, i in ZERO.items() if i)      # the same bank as a room writes it


def sheet(w, h):
    c = Canvas(w * 16, h * 16, ZERO)
    c.bank = 'zero'
    return c


def shard(c, x, foot, lean, h, r):
    """a six-sided crystal with a light edge and a cold spark"""
    return under.crystal(c, x, foot, lean, h, r, INKS)


def cluster(size=2):
    """crystals out of the ground. 1: 1 x 1; 2: 2 x 2; 3: 3 x 4"""
    if size == 1:
        c = sheet(1, 1)
        for a in ((4, 13, -2, 5, 2), (12, 13, 2, 4, 2), (8, 14, 0, 9, 2.4)):
            shard(c, *a)
        return c
    if size == 2:
        c = sheet(2, 2)
        ellipse(c, 16, 28, 14, 3, 'E')
        for a in ((7, 27, -4, 11, 3), (25, 27, 4, 9, 3), (19, 27, 3, 18, 3.4), (13, 29, -1, 21, 4)):
            shard(c, *a)
        return c
    c = sheet(3, 4)
    ellipse(c, 24, 59, 22, 4, 'E')
    for a in ((10, 57, -7, 22, 4), (38, 57, 7, 20, 4), (31, 58, 4, 40, 5), (17, 58, -4, 34, 5), (24, 61, 0, 48, 6.4), (8, 61, -2, 9, 3), (40, 61, 2, 8, 3)):
        shard(c, *a)
    return c


def tree():
    """a tree that is a crystal: a clear twisted stem, flat blades instead of leaves; 3 x 4"""
    c = sheet(3, 4)
    ellipse(c, 24, 60, 11, 3, 'E')
    line(c, 24, 60, 23, 24, 5, 'K'), line(c, 24, 59, 23, 24, 3.4, 'D'), line(c, 23, 59, 22, 24, 1, 'v')
    for x, y in ((10, 32), (38, 30), (15, 22), (33, 20)):
        line(c, 24, 42, x, y, 2.6, 'K'), line(c, 24, 42, x, y, 1.2, 'V')
    for x, y, r in ((10, 30, 9), (38, 29, 9), (24, 27, 10), (14, 17, 9), (34, 16, 9), (24, 10, 9)):
        pts = [(x + r * math.cos(k * math.pi / 3 + .3) * (1.05 if k % 2 else .9), y + r * .8 * math.sin(k * math.pi / 3 + .3)) for k in range(6)]
        grow = [(x + (a - x) * 1.16, y + (b - y) * 1.18) for a, b in pts]
        polygon(c, grow, 'K'), polygon(c, pts, 'V')
        polygon(c, [pts[3], pts[4], pts[5], (x, y)], 'v'), polygon(c, [pts[0], pts[1], (x, y)], 'D')
        c.dot(round(x - r * .3), round(y - r * .4), '*').dot(round(x - r * .3) + 1, round(y - r * .4), '*')
    return c


def hut():
    """a research station: a low round hut of white metal on feet, a ring of light, a door, an aerial; 5 x 4"""
    c = sheet(5, 4)
    ellipse(c, 40, 58, 36, 4.6, 'E')
    for y in range(14, 60):
        half = 34 if y > 30 else 34 * math.sqrt(max(0, 1 - ((30 - y) / 18) ** 2))
        for x in range(round(39.5 - half), round(39.5 + half) + 1):
            u = (x - 39.5) / 34
            edge = abs(x - 39.5) > half - 1 or y in (30, 59)
            c.dot(x, y, 'K' if edge else ('1' if u < -.3 else '2' if u < .45 else '3') if y < 30 else '1' if u < -.5 else '2' if u < .2 else '3' if u < .7 else '4')
    c.rect(7, 34, 72, 38, 'h').h_line(8, 71, 35, 'g').h_line(8, 71, 36, 'G')
    for x in (12, 20, 56, 64):
        c.v_line(x + 2, 40, 57, '4')
    for x in (10, 55):
        c.box(x, 42, x + 14, 52, 'K', 'G').h_line(x + 1, x + 13, 43, 'g').h_line(x + 2, x + 6, 45, '*')
    c.box(30, 33, 49, 62, 'K', 'h').rect(32, 36, 38, 62, '2').rect(41, 36, 47, 62, '3').v_line(39, 35, 62, 'K').v_line(40, 35, 62, 'K').rect(32, 42, 47, 43, 'G')
    c.v_line(58, 4, 17, 'K').v_line(59, 4, 17, '2').rect(57, 2, 60, 5, 'y')
    ellipse(c, 24, 14, 8, 5, 'K'), ellipse(c, 24, 13.6, 7, 4, '2'), ellipse(c, 23, 12.6, 4, 2, '1')
    return c


def gate():
    """the ZERO GATE: a blue hall of glass in white ribs, a steel door in its middle; 9 x 7"""
    c = sheet(9, 7)
    ellipse(c, 72, 108, 70, 4, 'E')
    for y in range(20, 110):
        half = 67 if y > 52 else 67 - (52 - y) * .75
        for x in range(round(71.5 - half), round(71.5 + half) + 1):
            rib = (x - 72) % 16 in (0, 15) if y > 52 else abs(((x - 71.5) / half * 4.2) % 1 - .5) < .06
            edge = abs(x - 71.5) > half - 1 or y in (20, 109, 52)
            pane = 'g' if (x + y) % 32 in (3, 4, 5, 9) else 'G' if (x * 2 + y) % 64 < 40 else 'h'
            c.dot(x, y, 'K' if edge else '1' if rib or y in (53, 54, 21, 22) else '3' if y > 98 else pane)
    for y in (68, 84):
        c.h_line(5, 138, y, '2').h_line(5, 138, y + 1, '4')
    c.box(48, 58, 95, 110, 'K', '2').rect(50, 60, 93, 66, 'h').h_line(52, 91, 62, 'g').h_line(52, 91, 64, 'G')
    c.box(54, 70, 89, 111, 'K', '4')
    for x in (55, 73):
        c.rect(x, 71, x + 15, 111, '3').v_line(x + 1, 71, 111, '1').rect(x + 4, 78, x + 11, 90, 'h').h_line(x + 4, x + 11, 79, 'g')
    c.rect(71, 70, 72, 111, 'K').rect(68, 93, 75, 96, 'y').h_line(68, 75, 97, 'Y')
    ellipse(c, 72, 14, 11, 9, 'K'), ellipse(c, 72, 14, 10, 8, '2'), ellipse(c, 70, 12, 6, 5, '1'), c.v_line(72, 0, 6, 'K')
    return c


def laboratory():
    """the ZERO LAB: a white drum sunk in crystal, and a yellow door with six sides over a ramp; 11 x 9"""
    c = sheet(11, 9)
    w = c.w
    ellipse(c, 88, 136, 84, 6, 'E')
    back = [(18, 92, -14, 62, 9), (158, 92, 14, 58, 9), (40, 70, -8, 56, 9), (134, 70, 9, 50, 9), (66, 50, -4, 40, 8), (110, 50, 5, 36, 8), (88, 46, 0, 40, 9)]
    for a in back:
        shard(c, *a)
    for y in range(40, 136):
        half = 62 if y > 58 else 62 * math.sqrt(max(0, 1 - ((58 - y) / 20) ** 2))
        for x in range(round(87.5 - half), round(87.5 + half) + 1):
            u = (x - 87.5) / 62
            c.dot(x, y, 'K' if abs(x - 87.5) > half - 1 or y in (58, 135) else ('1' if u < -.2 else '2' if u < .5 else '3') if y < 58 else '1' if u < -.55 else '2' if u < .15 else '3' if u < .65 else '4')
    for y in (66, 74, 118):
        c.h_line(27, 148, y, '4')
    c.rect(27, 67, 148, 73, 'h').h_line(27, 148, 69, 'g').h_line(27, 148, 70, 'G')
    for x in (44, 60, 115, 131):
        c.v_line(x, 76, 117, '4').v_line(x + 1, 76, 117, '1')
    hexa = lambda r, k: polygon(c, [(87.5 + r * math.cos(a * math.pi / 3), 108 + r * .96 * math.sin(a * math.pi / 3)) for a in range(6)], k)
    hexa(25, 'K'), hexa(23.6, '4'), hexa(21.6, 'K'), hexa(20.4, 'y')
    for a in range(6):
        line(c, 87.5, 108, 87.5 + 19 * math.cos(a * math.pi / 3), 108 + 18 * math.sin(a * math.pi / 3), .8, 'Y')
    hexa(6, 'K'), hexa(4.6, 'G'), hexa(2, 'g')
    for y in range(127, 144):                                                 # the ramp
        half = 15 + (y - 127) * .25
        for x in range(round(87.5 - half), round(87.5 + half) + 1):
            c.dot(x, y, 'K' if abs(x - 87.5) > half - 1 else '1' if y % 4 == 0 else '3' if y % 4 == 3 else '2')
    for a in ((22, 136, -10, 44, 8), (40, 139, -5, 30, 7), (8, 138, -3, 18, 5), (54, 141, -2, 15, 4), (154, 136, 10, 48, 8), (136, 139, 5, 32, 7), (168, 138, 3, 18, 5), (121, 141, 2, 14, 4)):
        shard(c, *a)
    return c


def lift():
    """the head of the lift on the rim: a small white drum with a steel door, 3 x 4"""
    c = sheet(3, 4)
    ellipse(c, 24, 61, 21, 2.6, 'E')
    for y in range(8, 62):
        half = 20 if y > 20 else 20 * math.sqrt(max(0, 1 - ((20 - y) / 12) ** 2))
        for x in range(round(23.5 - half), round(23.5 + half) + 1):
            u = (x - 23.5) / 20
            c.dot(x, y, 'K' if abs(x - 23.5) > half - 1 or y in (20, 61) else '1' if u < -.45 else '2' if u < .2 else '3' if u < .68 else '4')
    c.rect(5, 24, 42, 28, 'h').h_line(5, 42, 25, 'g').h_line(5, 42, 26, 'G')
    c.box(14, 32, 33, 63, 'K', '4').rect(16, 34, 22, 63, '3').rect(25, 34, 31, 63, '3').v_line(16, 34, 63, '1').v_line(25, 34, 63, '1').rect(16, 44, 31, 46, 'y')
    return c


def aerial():
    """a dish that listens to nothing, 2 x 2"""
    c = sheet(2, 2)
    ellipse(c, 16, 28, 9, 2.6, 'E')
    line(c, 16, 28, 16, 15, 3, 'K'), line(c, 16, 27, 16, 15, 1.4, '3')
    ellipse(c, 15, 11, 12, 9, 'K'), ellipse(c, 15, 11, 11, 8, '3'), ellipse(c, 14, 10, 9, 6.4, '2'), ellipse(c, 13, 9, 5, 3.6, '1')
    line(c, 15, 11, 24, 3, 1.4, 'K'), c.rect(23, 2, 25, 4, 'y')
    return c


def stuff(s, names, on=True):
    """the things of the bank `zero` under the open sky or in a cave"""
    T = {'small crystals': (lambda: cluster(1), 0, {}), 'crystals': (lambda: cluster(2), 1, {}), 'great crystals': (lambda: cluster(3), 3, {}), 'crystal tree': (tree, 3, {}), 'dish aerial': (aerial, 1, {}),
         'research station': (hut, 2, dict(door=(2, 3))), 'lift house': (lift, 2, dict(door=(1, 3))), 'ZERO GATE': (gate, 3, dict(door=(4, 6))), 'ZERO LAB': (laboratory, 4, dict(door=(5, 8)))}
    for n in names:
        f, over, more = T[n]
        s.thing(n, [Layer(f(), 'zero')], over, **({'on': True} if on and not more else {}), **more)


# ---- the caves ---------------------------------------------------------------------------------------------------------------------------

def cave(name, floor, stone, sea, general, line_, hole, air, things, drips=True):
    rock = under.rock(floor, stone, moss='a080d0 7050a8', line_=line_, hole=hole)
    gem = under.gems(rock)
    gem[2:5] = ZERO_COLOURS[11:14]
    s = under.cave('Paldea' + name, {'rock': rock, 'sea': sea.split(), 'kit': KIT_COLOURS.split(), 'lit': under.lit(floor, air, .62, .3)}, {'gem': gem, 'zero': ZERO_COLOURS}, general)
    s.shown = '.m'
    under.floors(s)
    under.roof(s)
    under.shelf(s)
    under.walls(s)
    under.hisui.stairs(s, 'S', 'steps in the rock')
    under.water(s)
    if 'ZERO LAB' not in things:
        under.ovals(s, 'glow on the floor', ((5, 4), (7, 6), (3, 3)))
    under.way_out(s)
    under.mouths(s)
    s.squeeze(3)
    stuff(s, things)
    s.squeeze(3)
    plants.boulders(s, (0, 1, 2))
    if drips:
        under.needles(s)
    under.glitter(s, ('blue',))
    return s


# ---- the rooms ---------------------------------------------------------------------------------------------------------------------------

def panel():
    """a round plate in the floor that takes one to another station, 2 x 2"""
    c = sheet(2, 2)
    for r, k in ((15, 'K'), (14, '3'), (12, 'h'), (11, 'G'), (8, 'h'), (7, 'g'), (4, '*')):
        ellipse(c, 15.5, 16, r, r * .86, k)
    return c


def machine():
    """a cabinet of instruments, 2 x 3: two rows stand on the wall"""
    c = sheet(2, 3)
    c.box(1, 6, 30, 46, 'K', '2').rect(2, 7, 29, 9, '1').rect(27, 10, 29, 45, '4')
    c.box(4, 12, 25, 24, 'K', 'h')
    for x in range(5, 25):
        c.dot(x, round(18 + 3 * math.sin(x * .9) * math.cos(x * .25)), 'g')
    for x, k in ((5, 'y'), (10, 'g'), (15, 'V'), (20, 'y')):
        c.rect(x, 28, x + 2, 30, k)
    for y in (34, 38, 42):
        c.h_line(4, 25, y, '4')
    return c


def heart():
    """the time machine: a great crystal in a ring of six-sided plates, 7 x 7"""
    c = sheet(7, 7)
    ellipse(c, 56, 92, 54, 18, 'K'), ellipse(c, 56, 91, 53, 17, '4'), ellipse(c, 56, 89, 49, 14, 'h'), ellipse(c, 56, 89, 40, 10, 'E')
    for k in range(18):
        a = k * math.pi / 9
        x, y = 56 + 46 * math.cos(a), 48 + 42 * math.sin(a)
        pts = [(x + 7.4 * math.cos(b * math.pi / 3 + a), y + 7 * math.sin(b * math.pi / 3 + a)) for b in range(6)]
        polygon(c, [(x + (p - x) * 1.25, y + (q - y) * 1.25) for p, q in pts], 'K'), polygon(c, pts, '1' if k % 3 == 0 else 'g' if k % 3 == 1 else '2')
        polygon(c, [(x + (p - x) * .5, y + (q - y) * .5) for p, q in pts], 'G' if k % 3 != 1 else '*')
    for a in ((38, 86, -6, 28, 6), (74, 86, 6, 26, 6), (47, 90, -3, 46, 8), (66, 90, 4, 42, 8), (56, 95, 0, 62, 10)):
        shard(c, *a)
    return c


def pipe():
    """a pipe as high as a man that crosses the room's back wall, 4 x 2"""
    c = sheet(4, 2)
    for y in range(7, 28):
        t = (y - 7) / 20
        c.h_line(0, 63, y, 'K' if y in (7, 27) else '1' if t < .25 else '2' if t < .5 else '3' if t < .8 else '4')
    for x in (4, 36):
        c.box(x, 5, x + 7, 29, 'K', '3').v_line(x + 2, 6, 28, '1')
    return c


def pad():
    """the lift: a round floor that sinks, 3 x 3"""
    c = sheet(3, 3)
    for r, k in ((23, 'K'), (22, '4'), (20, '2'), (16, 'K'), (15, '3'), (13, '1')):
        ellipse(c, 23.5, 24, r, r * .92, k)
    for a in range(0, 360, 45):
        x, y = 23.5 + 18 * math.cos(math.radians(a)), 24 + 16.6 * math.sin(math.radians(a))
        c.rect(round(x) - 1, round(y) - 1, round(x) + 1, round(y), 'y')
    for k in (0, 7, 14):                                                       # down
        for i in range(7):
            c.rect(17 + i, 14 + k + i // 2, 17 + i, 16 + k + i // 2, 'G').rect(30 - i, 14 + k + i // 2, 30 - i, 16 + k + i // 2, 'G')
    return c
