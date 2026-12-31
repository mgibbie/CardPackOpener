"""The landmarks of the dry north: standing stones, the mushroom rock, the stone that leans over its own picture, an arch and pillars of red
rock, cracked earth, a sunken bowl of red sand. All rock is in the letters of galar_ruins.RUIN and drawn with galar_stones.stone."""
import math

from build import Layer
from canvas import Canvas
from galar import lane, LEAF, letter, WATER, WAY
from galar_ruins import rnd, RUIN
from galar_stones import boulders, shaded, slab, stone
from grounds import E, N, S, W


BARE = ('b4946c', '886a4c', '5c4636')          # the wood of dead trees


def tall_stone():
    """2 x 5"""
    return stone(32, 80, [([(7, 16), (12, 5), (20, 3), (24, 18), (26, 50), (28, 75), (15, 78), (4, 74), (5, 44)], 3), ([(20, 3), (25, 12), (27, 50), (29, 75), (17, 78), (18, 40), (17, 14)], 5),
                          ([(7, 16), (12, 5), (20, 3), (24, 9), (16, 14)], 1)], cracks=[[(10, 24), (13, 38), (10, 50), (13, 60)], [(22, 30), (24, 44)]], moss=[(8, 17, 8)])


def leaner():
    """3 x 4: a stone that leans on a lower one"""
    return stone(48, 64, [([(26, 34), (36, 28), (44, 38), (45, 60), (24, 62), (22, 46)], 4), ([(26, 34), (36, 28), (44, 38), (32, 42)], 2),
                          ([(6, 58), (12, 30), (22, 8), (31, 3), (35, 12), (28, 34), (23, 62), (12, 63)], 3), ([(31, 3), (35, 12), (28, 34), (23, 62), (18, 62), (22, 32), (27, 14)], 5),
                          ([(22, 8), (31, 3), (35, 12), (27, 15)], 1)], cracks=[[(16, 28), (19, 38), (14, 50)]], moss=[(22, 31, 6), (34, 42, 36)])


def flat_rock():
    """3 x 2: a low table"""
    return stone(48, 32, [([(3, 14), (10, 7), (34, 5), (45, 12), (45, 24), (36, 29), (10, 29), (3, 22)], 4), ([(3, 14), (10, 7), (34, 5), (45, 12), (34, 18), (10, 19)], 1), ([(3, 15), (10, 19), (24, 19), (24, 29), (10, 29), (3, 22)], 3)],
                 cracks=[[(20, 10), (26, 14), (24, 18), (26, 26)]])


def mushroom():
    """6 x 6: a rock like a mushroom, a wide cap in layers on a thin stalk"""
    cap = [([(2, 36), (6, 24), (22, 10), (46, 4), (70, 7), (88, 20), (94, 34), (88, 46), (62, 52), (30, 52), (8, 46)], 3),
           ([(6, 24), (22, 10), (46, 4), (70, 7), (88, 20), (72, 27), (44, 30), (18, 29)], 1),
           ([(70, 7), (88, 20), (94, 34), (88, 46), (62, 52), (66, 38), (72, 27)], 4),
           ([(8, 46), (30, 52), (62, 52), (88, 46), (76, 57), (56, 62), (36, 61), (18, 55)], 6)]
    stalk = [([(34, 56), (62, 56), (60, 74), (68, 90), (54, 94), (26, 92), (22, 88), (34, 74)], 3), ([(50, 57), (62, 56), (60, 74), (69, 90), (54, 94), (48, 93), (50, 74)], 5)]
    c = stone(96, 96, stalk + cap, cracks=[[(26, 30), (30, 40), (27, 50)], [(52, 32), (49, 42), (53, 51)], [(40, 64), (43, 76), (39, 86)]], moss=[(24, 40, 9), (62, 72, 7)])
    for x in range(6, 92):                                                   # its layers
        for y, k in ((38 + round(3 * math.sin(x / 15)), '5'), (39 + round(3 * math.sin(x / 15)), '2')):
            if c.get(x, y) and c.get(x, y) not in (RUIN['K'], RUIN['6']) and x % 23 > 3:
                c.dot(x, y, k if x < 66 else '5' if k == '5' else '4')
    return c


def hanging():
    """8 x 7: a stone as high as a house that rises from the bank and bends over to the right, its brow hanging down towards the water"""
    side = [([(14, 108), (12, 76), (20, 44), (38, 20), (64, 8), (92, 12), (112, 30), (122, 58), (118, 72), (106, 68), (96, 50), (82, 40), (68, 44), (60, 60), (60, 84), (68, 108)], 3),
            ([(118, 72), (106, 68), (96, 50), (82, 40), (68, 44), (60, 60), (60, 84), (68, 108), (48, 110), (42, 82), (46, 54), (60, 34), (82, 28), (102, 38), (112, 56)], 5),
            ([(12, 76), (20, 44), (38, 20), (64, 8), (92, 12), (112, 30), (96, 27), (76, 21), (56, 26), (36, 44), (26, 72), (23, 94)], 1),
            ([(3, 94), (15, 86), (30, 95), (33, 110), (9, 111), (2, 105)], 2), ([(62, 98), (74, 93), (84, 101), (83, 110), (62, 111)], 4)]
    return stone(128, 112, side, cracks=[[(32, 58), (38, 68), (34, 82), (39, 96)], [(80, 24), (86, 32)], [(19, 98), (21, 107)], [(52, 62), (50, 76), (54, 90)], [(104, 46), (110, 54)]],
                 moss=[(40, 66, 14), (15, 24, 52), (90, 104, 15)])


def picture_of(c, high):
    """the same thing upside down in still water, its lines drawn apart by the ripples; letters of WATER, first row at the water's edge"""
    out, h = Canvas(c.w, high, WATER), c.h
    tone = {RUIN['1']: 'a', RUIN['2']: 'a', RUIN['3']: 'B', RUIN['4']: 'B', RUIN['5']: 'C', RUIN['6']: 'C', RUIN['K']: 'C', RUIN['m']: 'a', RUIN['M']: 'B', RUIN['n']: 'C'}
    for y in range(high):
        src = h - 3 - round(y * (h - 8) / high)
        if src < 0 or y % 8 == 6 and y > 6:
            continue
        slip = (0, 1, 0, -1)[y // 4 % 4]
        for x in range(c.w):
            v = c.get(x + slip, src) if 0 <= x + slip < c.w else 0
            if v in tone:
                out.dot(x, y, tone[v])
    return out


def rock_arch():
    """7 x 5: an arch of red rock; its middle three columns are open"""
    faces = [([(3, 74), (6, 40), (16, 18), (36, 6), (64, 3), (90, 9), (104, 24), (109, 48), (110, 76), (84, 77), (82, 50), (74, 36), (58, 30), (44, 33), (34, 46), (32, 77)], 3),
             ([(82, 50), (74, 36), (58, 30), (44, 33), (34, 46), (32, 77), (25, 77), (27, 44), (38, 28), (58, 23), (78, 28), (90, 44), (90, 77), (84, 77)], 5),
             ([(16, 18), (36, 6), (64, 3), (90, 9), (104, 24), (84, 18), (60, 13), (36, 16), (20, 27), (8, 46), (6, 40)], 1),
             ([(98, 30), (104, 24), (109, 48), (110, 76), (98, 77), (100, 52)], 4)]
    return stone(112, 80, faces, cracks=[[(14, 40), (17, 52), (13, 66)], [(48, 14), (52, 24)], [(84, 20), (88, 30)], [(94, 50), (97, 64)]])


def rock_pillar():
    """3 x 6: a pillar of red rock in layers, wider at its head"""
    c = stone(48, 96, [([(8, 12), (18, 4), (34, 5), (42, 16), (39, 34), (34, 46), (38, 74), (44, 90), (24, 94), (4, 90), (10, 74), (12, 46), (7, 30)], 3),
                       ([(34, 5), (42, 16), (39, 34), (34, 46), (38, 74), (44, 90), (28, 94), (28, 74), (26, 46), (29, 30), (29, 14)], 5), ([(8, 12), (18, 4), (34, 5), (42, 16), (28, 15), (14, 19)], 1)],
              cracks=[[(17, 60), (20, 72), (16, 84)]])
    for y0 in (28, 48, 68):
        for x in range(48):
            y = y0 + round(1.5 * math.sin(x / 5))
            if c.get(x, y) and c.get(x, y) != RUIN['K']:
                c.dot(x, y, '5' if x < 28 else '6')
                c.dot(x, y + 1, '2' if x < 28 else '4')
    return c


def dead(tree):
    """a dead tree of galar_woods in the letters of RUIN: its wood stands in r b g"""
    from galar_woods import WOOD
    c = Canvas(tree.w, tree.h, RUIN)
    for k, v in {'o': 'r', 'e': 'b', 'b': 'g', 'K': 'K', 'G': 's', 'E': 'S', 'c': '1'}.items():
        c.px[tree.px == WOOD[k]] = RUIN[v]
    return c


CRACKS = (((4, 2), (5, 5), (4, 9)), ((4, 9), (8, 8), (11, 6)), ((4, 2), (1, 0), (-1, -1), (-4, -3)), ((11, 6), (13, 9), (12, 13)), ((12, 13), (8, 15), (6, 17), (4, 18)),
          ((12, 13), (16, 11), (20, 9)), ((11, 6), (16, 5), (20, 2)))


def _cracks():
    out = {}
    for run in CRACKS:
        for (x0, y0), (x1, y1) in zip(run, run[1:]):
            n = max(abs(x1 - x0), abs(y1 - y0))
            for i in range(n + 1):
                x, y = round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n)
                out[x % 16, y % 16] = 'c'
    return out


CRACKED = _cracks()


def cracked(x, y, near):
    """earth that has dried into plates"""
    k = lane(x, y, near)
    v = CRACKED.get((x, y))
    if k in ('a', 'b', 'c') and v:
        return 'c' if (x * 5 + y * 3) % 11 > 1 else 'd'
    if k in ('a', 'b'):
        return '*' if CRACKED.get((x, (y - 1) % 16)) and WAY.get('*') else 'b' if CRACKED.get((x, (y + 1) % 16)) else 'a'
    return k


STRATA = 'tsbcSScSStSttT'         # the bowl's north face from the turf down: a lit lip, beds of rock, the shadow at its foot


def sunken(x, y, near):
    """red sand in a bowl: the far edge shows a face of layered rock with its shadow, the west side stands in shade, the east side in the
    sun, the near one is a lip. Its corners are round. Letters of WAY: a-d sand, s light, S rock, t dark, T sand in the shade"""
    from galar_caves import far
    from galar_soft import past
    d, side = far(x, y, near, 8)
    if d < 0:
        return None
    n, w, e = not near & N, not near & W, not near & E
    corner = lambda k: 8 - math.sqrt(max(0, 64 - (7.5 - k) ** 2)) if k < 8 else 0
    down = y - max(corner(x) if w else 0, corner(15 - x) if e else 0) if n else 99
    if near & (N | W) == N | W and not near & 128 and x < 4 - y // 5 or near & (N | E) == N | E and not near & 16 and 15 - x < 4 - y // 5:
        down = y
    if down < 14:
        heave = (0, 0, 1, 1, 1, 0, 0, -1, -1, 0, 1, 1, 0, -1, -1, 0)[x] if 2 < down < 11 else 0          # beds of rock, not courses of a wall
        k = STRATA[int(down) + heave]
        if (x, int(down)) in ((3, 4), (3, 5), (4, 6), (4, 7), (11, 7), (11, 8), (10, 9), (10, 10), (13, 4)):
            return 't'
        if down >= 12:
            return 'T' if past(14 - down, 1, 2, x, y) else 'a'
        return 'c' if k == 'S' and (x * 3 + int(down)) % 7 == 0 else k
    if d < 5 and side in ('w', 'sw', 'nw'):
        return 'tSSTT'[int(d)] if d < 4 or (x + y) % 2 else 'a'
    if d < 4 and side in ('e', 'se', 'ne'):
        return 'tcsb'[int(d)]
    if d < 3 and side == 's':
        return 'tsb'[int(d)]
    return wind(x, y)


def bowl_floor(s, c='j', bank='sand'):
    """pebbles, a crack and a bare patch: tiles for one place in eleven of the bowl's floor"""
    out = []
    for dots in ('5 3 S|6 3 S|5 2 s|6 2 s|7 3 T|11 9 S|12 9 S|11 8 s|12 8 b|13 10 T|12 10 T|3 12 d|4 12 T|2 11 s', '2 2 d|3 3 d|4 3 d|5 4 d|6 5 d|7 5 d|8 6 d|8 7 d|9 8 d|10 8 d|11 9 d|12 10 d|7 6 b|6 7 d|5 8 d|5 9 d|3 4 s|4 4 s|6 6 s|9 9 s|10 9 s',
                 '4 10 b|5 10 b|6 10 b|5 11 S|6 11 S|7 11 S|5 9 s|10 4 S|11 4 T|10 3 s'):
        c_ = Canvas(16, 16, WAY)
        for y in range(16):
            for x in range(16):
                c_.dot(x, y, wind(x, y))
        for v in dots.split('|'):
            x, y, k = v.split()
            c_.dot(int(x), int(y), k)
        out.append(s.cell([Layer(c_, bank)], 0, 0, None, False, 0))
    s.letters[c]['loose'] = out


def wind(x, y):
    """ripples in the sand, one tile long"""
    k = (y + round(1.4 * math.sin(x * math.pi / 8))) % 8
    return 'b' if k == 3 and 2 < x < 13 else 'b' if k == 7 and (x < 5 or x > 10) else 'a'


STONES = {'boulder': (boulders, 2, 2, 16, 27, 15, 4, 0), 'standing stone': (slab, 2, 3, 17, 42, 14, 4, 1), 'tall stone': (tall_stone, 2, 5, 17, 74, 15, 5, 2), 'leaning stones': (leaner, 3, 4, 26, 58, 22, 5, 1),
          'flat rock': (flat_rock, 3, 2, 25, 27, 23, 4, 0), 'mushroom rock': (mushroom, 6, 6, 50, 88, 36, 7, 3), 'pillar of red rock': (rock_pillar, 3, 6, 25, 89, 22, 6, 3)}


def stones(s, names, bank='ruin', grounds=('lawn',), only=None):
    for n in names:
        draw, w, h, cx, cy, rx, ry, over = STONES[n]
        s.thing(n, [Layer(shaded(draw(), w, h, cx, cy, rx, ry), bank)], over, grounds=grounds, on=True)


def rock_top(s):
    """the flat of the rock as a ground things may stand on"""
    s.grounds['rock top'] = s.meta[s.letters['C']['rock']['flat'] - 512][:4]


def dead_trees(s, bank='ruin', grounds=('lawn',)):
    from galar_woods import dead_tree
    s.thing('dead tree', [Layer(dead(dead_tree()), bank)], 2, grounds=grounds, on=True)


def looking_glass(s, high=6):
    """the stone that bends over a pond and its picture in the water: rows 0-6 stand on the lawn right above the lake's north bank, row 7 is
    that bank (the plan's own), from row 8 on the picture lies in the water"""
    from galar_fit import fitted
    c = hanging()
    both = [Canvas(128, 128 + high * 16, RUIN).paste(shaded(c, 8, 7, 42, 107, 38, 5), 0, 0), Canvas(128, 128 + high * 16, WATER).paste(picture_of(c, high * 16), 0, 128)]
    water = {(x, y): 0x10 for x in range(8) for y in range(8, 8 + high)}
    fitted(s, 'stone over the pond', [(both[0], 'ruin'), (both[1], 'water')], lambda x, y: 'lawn' if y < 7 else 'water' if y > 7 else None, walk=set(water), over={(x, y) for x in range(8) for y in range(3)},
           behaviour=water, high={k: 1 for k in water}, note='its row 7 is the N bank of the lake, straight for eight tiles')


BLADES = ('L  l   L    l  L', ' d L    d  L d  ', '  d   l  d   d l', ' l    L     l  L', ' L  l  d  l  L d', 'd   L     L  d  ', '   l d  l   d   l', '  L     L l    L')


def golden(x, y, near):
    """a meadow of ripe grass, blades leaning one way, its rim uneven"""
    from galar_woods import soft
    d = soft(x, y, near, (2, 0, 3, 1, 4, 2, 0, 3, 1, 3, 0, 2, 4, 1, 3, 0))
    if d < 0:
        return None
    v = BLADES[y % 8][(x + y // 8 * 5) % 16]
    if not near & S and d < 3:
        return 'd' if d else 'D'
    if d < 2:
        return 'L' if x % 2 else 'd'
    return {'L': 'l', 'l': 'l', 'd': 'd', ' ': 'L'}[v]


def archway(s, bank, ground):
    from galar_fit import fitted
    fitted(s, 'arch of red rock', [(shaded(rock_arch(), 7, 5, 56, 75, 54, 4), bank)], lambda x, y: None if 1 < x < 5 and y > 2 else ground, over={(x, y) for x in range(7) for y in (0, 1)} | {(2, 2), (3, 2), (4, 2)},
           note='three wide to walk through, columns 2-4')
