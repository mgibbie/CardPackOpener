"""GalarSummit: the round roof on top of the tower of HAMMERLOCKE, once under a red storm and once under a plain sky."""
import math

import grounds
from build import COVERED
from galar_inside import WAY, hall, line, polygon
from galar_mission import by_neighbours

DUSK = 'K 2c1828 a e4bcac b c09490 c 987078 d 745464 e 563c50 f 402c40 r f05850 R a83048 y ffd890 g c8b8b0 G 887c84'
NOON = 'K 28283c a ecece4 b ccccd0 c a4a4b4 d 80809a e 60607c f 48485c r f05850 R a83048 y ffd890 g d8e0ec G 8c94a8'
STORM = 'K 1c1020 a 2c142c b 441830 c 682034 d 94283c e c84044 f f07850 g ffc080 * fff4d8'
CLEAR = 'K 385890 a 68a4e0 b 7cb8ec c 94c8f4 d b0d8f8 e cce8fc f e4f4ff g f4fcff * ffffff'


CORNERS = ((0, 0, 9), (15, 0, 3), (0, 15, 12), (15, 15, 6))


def rounded(x, y, near, d, r):
    """the distance from the rim when the outer corners are cut off slantwise"""
    for a, b, bits in CORNERS:
        if not near & bits:
            d = min(d, abs(x - a) + abs(y - b) - r)
    return d


def torn(x, y):
    """rolling cloud, sixty-four by sixty-four, that joins itself on every side"""
    t = 2 * math.pi / 64
    v = math.sin(y * t * 2 + 1.3 * math.sin(x * t + 1)) + .8 * math.sin(y * t * 3 - x * t + .8 * math.sin(x * t * 2)) + .45 * math.sin((x * 2 + y * 5) * t) + .2 * math.sin((x * 5 - y * 4) * t)
    return 'a' if v < -1.0 else 'b' if v < .3 else 'c' if v < 1.25 else 'd'


def clear(x, y):
    """a plain blue sky with one thin veil in it"""
    for a, b, n in ((6, 19, 38), (18, 22, 40), (2, 25, 20)):
        if 0 <= (x - a) % 64 < n and 0 <= y - b < 2:
            return 'c'
    return 'b'


def cloud(s, small):
    """a white heap of cloud in a plain sky, four by two or three by two"""
    c = s.paper(3 if small else 4, 2, 'blue sky')
    puffs = [(12, 19, 8), (24, 13, 10), (36, 19, 8)] if small else [(12, 20, 9), (25, 13, 11), (38, 15, 9), (51, 21, 8)]
    body = lambda r, dy=0: lambda x, y: y < 27 and any(math.hypot(x - a, y - b - dy) < q - r for a, b, q in puffs)
    return c.fill(body(0), 'e').fill(body(1), 'g').fill(lambda x, y: body(1)(x, y) and not body(1, -5)(x, y), 'e').fill(lambda x, y: body(1)(x, y) and not body(1, -2)(x, y), 'd')


def swirl(s, bank):
    """the storm that turns over the tower: a slanting wheel of cloud with an eye of light, fourteen by eight"""
    c = s.paper(14, 8, bank)
    def tone(x, y):
        dx, dy = (x - 111.5) / 1.76, y - 63.5
        r, a = math.hypot(dx, dy), math.atan2(dy, dx)
        t = (a / math.pi * 2 + 3.1 * math.log(r + 5)) % 2 / 2                 # four arms: each half is the other one turned round
        rough = 1.7 * math.sin(a * 8 + r * .3) + 1.1 * math.sin(a * 14 - r * .5)
        if r + rough * (.4 if r < 14 else 1) > 61 - 9 * t:
            return 0
        if r < 10 + rough * .4:
            return '*' if r < 4 else 'g' if r < 7 else 'f'
        edge = t + rough * .02
        for far, steps, letters in ((25, (.22, .5, .72), 'fedc'), (43, (.2, .46, .7), 'edcb'), (99, (.26, .55, .8), 'dcba')):
            if r < far:
                return letters[sum(edge >= k for k in steps)]
    return c.fill(lambda x, y: bool(tone(x, y)), tone)


def bolt(s, bank):
    """lightning, two wide and four high"""
    c = s.paper(2, 4, bank)
    points = [(20, 0), (11, 18), (18, 21), (8, 38), (15, 41), (5, 62)]
    for r, p in ((2.3, 'f'), (1.1, '*')):
        for (a, b), (x, y) in zip(points, points[1:]):
            line(c, a, b, x, y, r, p)
        line(c, 18, 21, 27, 34, r * .6, p)
    return c


def in_the_sky(s, name, c, above):
    """a stamp on the pattern of the sky: it goes on under it where the stamp lies at an x and a y that four divides"""
    ids = []
    for y in range(c.h // 16):
        ids.append([])
        for x in range(c.w // 16):
            words = list(s.words(s.letters[above]['carpet'][y % 4][x % 4]))
            up = [0] * 4
            for k in range(4):
                a, b = x * 16 + k % 2 * 8, y * 16 + k // 2 * 8
                px = c.px[b:b + 8, a:a + 8]
                if px.any():
                    up[k] = s.piece(px, c.bank)
            ids[-1].append(s.metatile(words, up, COVERED) if any(up) else None)
    s.things[name] = {'ids': ids, 'solid': [[1] * len(r) for r in ids], 'note': 'x and y: a multiple of four'}


def paving(x, y):
    """the roof's stones, of different lengths: thirty-two by thirty-two"""
    left = {0: (0, 20), 1: (0, 11)}[y // 16 % 2][x % 32 >= {0: 20, 1: 11}[y // 16 % 2]]
    if y % 16 == 15 or x % 32 in (31, {0: 19, 1: 10}[y // 16 % 2]):
        return 'e'
    return 'c' if (y % 16 == 0 or x % 32 == left) and (x + y) % 32 - left < 9 else 'd'


def ringstone(x, y, near):
    """a paler round in the middle, with a worn rim"""
    if grounds.cut_corner(x, y, near, 7):
        return paving(x, y)
    d = rounded(x, y, near, grounds.depth(x, y, near)[0], 7)
    if d < 5:
        return 'fabbf'[max(0, d)]
    return 'd' if x == 15 or y == 15 else 'b' if (x == 0 or y == 0) and x + y < 9 else 'c'


def parapet(s, bank):
    """the wall round the roof with its teeth: one thick, by its neighbours"""
    def draw(near):
        c = s.paper(1, 1, bank)
        n, e, south, w = near & 1, near & 2, near & 4, near & 8
        if (n and south) or not (e or w):
            c.fill(lambda x, y: True, 'e').v_line(0, 0, 15, 'K').v_line(15, 0, 15, 'K')
            return c.box(0, 0, 15, 10, 'K', 'b').h_line(1, 14, 1, 'a').v_line(1, 1, 9, 'a').h_line(2, 14, 9, 'c').v_line(14, 2, 9, 'c').h_line(1, 14, 11, 'f')
        c.fill(lambda x, y: True, 'f').rect(0, 5, 15, 15, 'd')
        c.h_line(0, 15, 4, 'K').h_line(0, 15, 5, 'c').h_line(0, 15, 15, 'K').h_line(0, 15, 14, 'e')
        c.box(2, 0, 13, 9, 'K', 'b').h_line(3, 12, 1, 'a').v_line(3, 1, 8, 'a').v_line(12, 2, 8, 'c').h_line(4, 12, 8, 'c')
        if not w:
            c.v_line(0, 4, 15, 'K').v_line(1, 6, 13, 'c')
        if not e:
            c.v_line(15, 4, 15, 'K').v_line(14, 6, 13, 'e')
        return c
    return draw


def tower(x, y, near):
    """the tower's side under the roof: stones that darken towards the depth"""
    if not near & 1 and y < 6:
        return 'K' if y in (0, 5) else 'e' if y < 3 else 'f'
    if not near & 8 and x == 0 or not near & 2 and x == 15:
        return 'K'
    joint = y % 8 == 7 or (x + y // 8 * 8) % 16 == 15
    return ('K' if near & 1 else 'f') if joint else 'f' if near & 1 else 'e'


def stone(c, x, y, r):
    """a square-cut stone that has fallen"""
    c.box(x - r, y - r + 1, x + r, y + r - 1, 'K', 'c').rect(x - r + 1, y - r + 2, x + r - 1, y - 1, 'b')
    return c.h_line(x - r + 1, x + r - 2, y - r + 2, 'a').h_line(x - r + 1, x + r - 1, y + r - 2, 'd')


JAG = [0, 1, 1, 3, 2, 4, 6, 5, 8, 7, 9, 11, 10, 13, 13]


def broken(s, bank):
    """a piece of the parapet that is gone: jagged stumps, the sill between them, stones on the floor; four by two"""
    c = s.paper(4, 2, bank)
    top = lambda x: JAG[min(x, 63 - x)] if min(x, 63 - x) < 15 else 12
    def colour(x, y):
        d = y - top(x)
        if y == 15 or d == 0:
            return 'K'
        return 'a' if d == 1 else 'e' if y > 12 else 'b' if x < 32 else 'c'
    c.fill(lambda x, y: top(x) <= y < 16, colour)
    for x, y, r in ((9, 21, 5), (19, 25, 4), (40, 22, 4), (52, 24, 6), (30, 20, 3)):
        stone(c, x, y, r)
    return c


def heap(s, bank):
    """fallen stones, two by two"""
    c = s.paper(2, 2, bank)
    for x, y, r in ((20, 9, 6), (8, 16, 6), (23, 20, 7), (11, 25, 5)):
        stone(c, x, y, r)
    return c


def crack(s, bank):
    """a crack across the floor, two by two, walked on"""
    c = s.paper(2, 2, bank)
    for points in ([(1, 8), (8, 12), (12, 9), (18, 17), (25, 18), (30, 26)], [(12, 10), (15, 4), (20, 2)], [(18, 17), (14, 23), (15, 29)]):
        for (a, b), (x, y) in zip(points, points[1:]):
            line(c, a, b, x, y, .9, 'f')
    return c


def turret(s, bank):
    """the small turret where the lift comes up, five by five; its two upper rows are walked behind"""
    c = s.paper(5, 5, bank)
    def wall_(x, y):
        if x in (4, 75) or y == 78:
            return 'K'
        return 'e' if y % 8 == 7 or (x + y // 8 % 2 * 8) % 16 == 15 else 'b' if x < 12 else 'c' if x < 50 else 'd'
    c.fill(lambda x, y: 24 <= y < 79 and 4 <= x <= 75, wall_)
    c.box(0, 12, 79, 25, 'K', 'c').h_line(1, 78, 13, 'a').h_line(1, 78, 23, 'd').h_line(1, 78, 24, 'e')
    for x in range(0, 80, 16):
        c.box(x + 2, 2, x + 13, 16, 'K', 'b').h_line(x + 3, x + 12, 3, 'a').v_line(x + 3, 3, 15, 'a').v_line(x + 12, 4, 15, 'd')
    c.box(20, 32, 59, 79, 'K', 'g').v_line(21, 33, 79, 'a').box(23, 35, 56, 79, 'K', 'G').rect(24, 36, 55, 41, 'f').h_line(24, 55, 42, 'K')
    for x in (24, 41):
        c.v_line(x, 43, 79, 'g').box(x + 4, 48, x + 11, 60, 'K', 'f')
    c.v_line(39, 42, 79, 'K').v_line(40, 42, 79, 'K')
    polygon(c, [(34, 37), (39.5, 41.5), (45, 37)], 'y')
    for x in (8, 65):
        c.box(x, 40, x + 6, 52, 'K', 'f').rect(x + 2, 43, x + 4, 50, 'y').h_line(x + 2, x + 4, 50, 'r')
    return c


def rod(s, bank):
    """a lightning rod on a stone, one wide and three high"""
    c = s.paper(1, 3, bank)
    c.v_line(7, 2, 38, 'g').v_line(8, 2, 38, 'G').v_line(6, 3, 38, 'K').v_line(9, 3, 38, 'K').box(6, 0, 9, 3, 'K', 'y')
    for y in (12, 20, 28):
        c.box(4, y, 11, y + 3, 'K', 'r').h_line(5, 8, y + 1, 'y')
    return c.box(2, 36, 13, 46, 'K', 'c').h_line(3, 12, 37, 'a').h_line(3, 12, 45, 'e')


def roof(s, look, stones, air, sky, letters, end):
    """the same roof in the colours of the storm and in those of a plain day"""
    above, teeth, side, floor, ring = letters
    a = s.alphabet[stones][0]
    rows = [[s.square(air, lambda x, y: sky(x + i * 16, y + j * 16)) for i in range(4)] for j in range(4)]
    s.letters[above] = {'name': 'the sky' + (end or ' in a red storm'), 'solid': True, 'carpet': rows}
    s.under[look, 'gap'] = s.words(rows[1][0])
    slabs = [[s.square(stones, lambda x, y: paving(x + i * 16, y + j * 16)) for i in range(2)] for j in range(2)]
    base = slabs[0][0]
    s.grounds[look] = s.under[look, 'open'] = s.under[look, 'floor'] = s.words(base)
    s.letters[floor] = {'name': 'stones of the roof' + end, 'carpet': slabs}
    s.letters[ring] = grounds.letter(s, 'paler round, 4x4 or more' + end, stones, a, ringstone, ground=None)
    s.under['round' + end, 'open'] = s.words(s.letters[ring]['blob'][4])
    s.letters[teeth] = by_neighbours(s, stones, parapet(s, stones), 'parapet with teeth, 1 thick' + end, look)
    s.letters[side] = grounds.letter(s, "the tower's side, under the south parapet" + end, stones, a, tower, ground=None, solid=True, edges='ns')
    lift_ = {'over': 2, 'solid': [[0] * 5] * 2 + [[1] * 5] * 2 + [[1, 1, 0, 1, 1]], 'door': [2, 4], 'way': {(2, 4): WAY}}
    for name, draw, how in (('broken parapet', broken, {'rows': ['gap', 'open']}), ('fallen stones', heap, {}), ('crack', crack, {'solid': [[0, 0]] * 2}), ('lift turret', turret, lift_), ('lightning rod', rod, {'over': 2})):
        s.put(name + end, draw(s, stones), [look], shadow=False, **how)
    s.put('crack on round' + end, crack(s, stones), ['round' + end], shadow=False, solid=[[0, 0]] * 2)


def make(general):
    del general
    s = hall('Summit', {'red sky': STORM, 'dusk': DUSK, 'blue sky': CLEAR, 'noon': NOON})
    roof(s, 'storm', 'dusk', 'red sky', torn, 'SPT,o', '')
    roof(s, 'day', 'noon', 'blue sky', clear, 'ZQU;0', ' by day')
    in_the_sky(s, 'eye of the storm', swirl(s, 'red sky'), 'S')
    in_the_sky(s, 'lightning', bolt(s, 'red sky'), 'S')
    in_the_sky(s, 'cloud', cloud(s, False), 'Z')
    in_the_sky(s, 'small cloud', cloud(s, True), 'Z')
    return s, NOTES


NOTES = """GalarSummit: the round roof of the castle's tower. Primary Building: sheet ["hoenn","GalarSummit","Building"].
In the storm S sky, P parapet, T tower's side, , stones, o paler round; on a plain day Z Q U ; 0, and each stamp '.. by day'.
broken parapet 4x2 over four letters of a straight parapet, fallen stones 2x2, crack 2x2 (walked on), lift turret 5x5 (door 2,4), lightning rod 1x3. Only in the storm: eye of the storm 14x8 and lightning 2x4 on S. What hangs in the sky wants an x and a y that four divides. crack also '.. on round' ('.. on round by day'). Only by day: cloud 4x2, small cloud 3x2 on Z."""
