"""GalarPlant: the round machine hall under HAMMERLOCKE, red light in glass tubes about a dark dais."""
import math

import grounds
from galar_inside import WAY, dark, hall, oval, polygon, tube
from galar_mission import by_neighbours

METAL = 'K 201828 * fff4e4 y ffd890 o ff9c60 r f05850 R b83048 u 742444 v 44203c a c4c4d8 b 9494b0 c 6c6c8c d 50506c e 3a3a54 f 2c2840'


# ---------------------------------------------------------------- the hall

def wall(part):
    """steel plates with ribs; a dark duct runs along the top, a red strip over the foot"""
    def colour(x, y):
        if part == 'top' and y < 7:
            return 'K' if y in (0, 6) else 'd' if y == 1 else 'f' if x % 4 == 3 else 'e'
        if part == 'low' and y > 6:
            return 'K' if y in (7, 11, 15) else 'o' if y == 8 else 'r' if y == 9 else 'R' if y == 10 else 'c' if y == 12 else 'e'
        if x in (0, 15):
            return 'b' if x == 0 else 'K'
        if x in (1, 14):
            return 'c' if x == 1 else 'e'
        return 'e' if part == 'mid' and y == 15 else 'c' if part != 'mid' and y == (7 if part == 'top' else 0) else 'd'
    return colour


def plate(x, y):
    """the calm floor: dark plates with a rivet in each corner"""
    if x == 15 or y == 15:
        return 'f'
    if x == 0 or y == 0:
        return 'd'
    return 'd' if (x, y) in ((2, 2), (13, 2), (2, 13), (13, 13)) else 'e'


def slots(x, y):
    return 'K' if 4 <= x <= 11 and y in (4, 7, 10) else 'd' if 4 <= x <= 11 and y in (5, 8, 11) else plate(x, y)


def bars(x, y):
    """red light that comes up between the bars of a grating"""
    if x == 15 or y == 15:
        return 'u'
    if y % 4 in (2, 3) and x % 8:
        return 'o' if y % 4 == 3 else 'r'
    return 'R'


def light(x, y, near):
    if grounds.cut_corner(x, y, near, 3):
        return plate(x, y)
    d, _ = grounds.depth(x, y, near)
    return 'K' if d in (0, 2) else 'b' if d == 1 else bars(x, y)


CORNERS = ((0, 0, 9), (15, 0, 3), (0, 15, 12), (15, 15, 6))


def rounded(x, y, near, d, r):
    """the distance from the rim when the outer corners are cut off slantwise"""
    for a, b, bits in CORNERS:
        if not near & bits:
            d = min(d, abs(x - a) + abs(y - b) - r)
    return d


def dais(x, y, near):
    """a low round step of dark stone; a thread of red light runs round it"""
    if grounds.cut_corner(x, y, near, 7):
        return plate(x, y)
    d, side = grounds.depth(x, y, near)
    if not near & 4:
        k = 15 - y
        if k < 4:
            return 'K' if k in (0, 3) or rounded(x, y, near, 9, 7) < 1 else 'c' if k == 2 else 'd'
        d = min(99 if side == 's' else d, k - 4)
    d = rounded(x, y, near, d, 7)
    if d < 6:
        return 'KcvrrK'[max(0, d)]
    return 'K' if x == 15 or y == 15 else 'e' if x == 0 or y == 0 else 'f'


def void(x, y, near):
    """the dark outside; next to the hall it carries the wall's thick edge"""
    d, _ = grounds.depth(x, y, near)
    return 'KbcddK'[d] if d < 6 else 'K'


def conduit(s):
    """a channel of light let into the floor, by its neighbours"""
    def draw(near):
        c = s.paper(1, 1, 'metal').fill(lambda x, y: True, plate)
        def inside(r):
            u, v = lambda x: abs(x - 7.5) < r, lambda y: abs(y - 7.5) < r
            return lambda x, y: u(x) and v(y) or u(x) and (near & 1 and y < 8 or near & 4 and y > 7) or v(y) and (near & 8 and x < 8 or near & 2 and x > 7)
        for r, p in ((5, 'K'), (4, 'c'), (3, 'R'), (2, 'r'), (1, 'y')):
            c.fill(inside(r), p)
        return c
    return draw


def rail(s):
    """a steel rail with two bars"""
    def draw(near):
        c = s.paper(1, 1, 'metal')
        n, e, south, w = near & 1, near & 2, near & 4, near & 8
        for on, a, b in ((w, 0, 7), (e, 8, 15)):
            if on:
                for y in (3, 8):
                    c.h_line(a, b, y - 1, 'K').h_line(a, b, y, 'a').h_line(a, b, y + 1, 'c').h_line(a, b, y + 2, 'K')
        for on, a, b in ((n, 0, 3), (south, 4, 15)):
            if on:
                c.rect(5, a, 10, b, 'K').v_line(6, a, b, 'a').v_line(7, a, b, 'b').v_line(8, a, b, 'b').v_line(9, a, b, 'd')
        c.box(5, 0, 10, 4, 'K', 'b').h_line(6, 9, 1, 'a')
        return c if south else c.box(5, 4, 10, 13, 'K', 'c').v_line(6, 5, 12, 'a').v_line(9, 5, 12, 'd').box(4, 13, 11, 15, 'K', 'd')
    return draw


def glass(c, x0, x1, y0, y1):
    """light that climbs in a tube: a bright knot every sixteen pixels"""
    mid, half = (x0 + x1) / 2, (x1 - x0) / 2
    def colour(x, y):
        k = abs(x - mid) / half
        if k > 1 - 1.2 / half:
            return 'K'
        if x - x0 == 3 and y % 16 not in (3, 4):
            return '*'
        knot = 1 - abs((y + 4) % 16 - 7.5) / 8 - k * .9
        return '*' if knot > .55 else 'y' if knot > .3 else 'o' if knot > .02 else 'r' if k < .72 else 'R'
    return c.fill(lambda x, y: x0 <= x <= x1 and y0 <= y <= y1, colour)


def collar(c, x0, x1, y0, y1):
    """a steel ring"""
    tube(c, x0, x1, y0, y1, 'abcde', 'K')
    return c.h_line(x0, x1, y0, 'K').h_line(x0, x1, y1, 'K').h_line(x0 + 1, x1 - 3, y0 + 1, 'a')


def great_tube(s):
    """two wide and five high: the four upper rows are walked behind"""
    c = s.paper(2, 5, 'metal')
    glass(c, 5, 26, 12, 66)
    for ring in ((3, 28, 1, 7), (5, 26, 7, 12), (5, 26, 38, 42), (3, 28, 64, 69), (1, 30, 69, 78)):
        collar(c, *ring)
    for x in (5, 14, 24):
        c.rect(x, 73, x + 1, 74, 'y')
    return c


def wall_tube(s):
    """a tube that comes down the wall out of the ceiling, two wide and four high"""
    c = s.paper(2, 4, 'metal')
    glass(c, 5, 26, 0, 50)
    for ring in ((3, 28, 0, 5), (5, 26, 26, 30), (3, 28, 48, 53), (1, 30, 53, 62)):
        collar(c, *ring)
    return c


CLAW = [(28, 80, 8), (17, 70, 8.5), (9, 56, 8), (7, 40, 7), (12, 24, 6), (22, 12, 4.6), (34, 7, 2.6)]


def cradle(s, lit):
    """the machine that held the great core: two claws on a round foot, six wide and six high"""
    c = s.paper(6, 6, 'metal')
    if lit:
        for r, p in ((21, 'u'), (18, 'R'), (15, 'r'), (11, 'o'), (7, 'y'), (4, '*')):
            c.fill(lambda x, y: math.hypot(x - 47.5, y - 38) + (1.6 * math.sin(math.atan2(y - 38, x - 47.5) * 6) if r > 10 else 0) < r, p)
    for right in (0, 1):
        side = lambda x: 95 - x if right else x
        for grow, lean, tone in ((0, 0, 'K'), (-1.2, 0, 'e'), (-2.6, 1.2, 'd' if right else 'c'), (-4.8, 2.2, 'c' if right else 'b')):
            for (a, b, r), (x1, y1, r1) in zip(CLAW, CLAW[1:]):
                for t in range(7):
                    f = t / 6
                    px, py, w = side(a + (x1 - a) * f), b + (y1 - b) * f, r + (r1 - r) * f + grow
                    c.fill(lambda x, y: math.hypot(x - px + lean, y - py + lean) < w, tone)
        for px, py, _ in CLAW[1:5]:                                      # red eyes along each claw
            c.fill(lambda x, y: math.hypot(x - side(px), y - py) < 2.6, 'K').fill(lambda x, y: math.hypot(x - side(px), y - py) < 1.6, 'r' if lit else 'v')
    skirt = lambda r: lambda x, y: y > 80 and ((x - 47.5) / (40 - r)) ** 2 + ((y - 84) / (10.4 - r)) ** 2 <= 1
    c.fill(skirt(0), 'K').fill(skirt(1.4), lambda x, y: 'K' if x % 12 == 11 else 'c' if x % 12 == 0 else 'e')
    for rx, ry, y, p in ((40, 10, 80, 'K'), (38.6, 8.6, 80, 'd'), (36, 7, 79, 'c'), (29, 5, 78.5, 'K'), (27, 4, 78.7, 'R' if lit else 'f'), (18, 2.4, 79, 'o' if lit else 'v')):
        c.fill(oval(47.5, y, rx, ry), p)
    return c


def console(s):
    """a desk of keys with a screen, two by two"""
    c = s.paper(2, 2, 'metal')
    c.box(3, 1, 28, 15, 'K', 'd').h_line(4, 27, 2, 'a').box(5, 4, 26, 13, 'K', 'v')
    for x in range(7, 25):
        y = 8 + int(round(2.6 * math.sin(x * .7)))
        c.dot(x, y, 'y').dot(x, y + 1, 'o')
    c.box(1, 15, 30, 24, 'K', 'b').h_line(2, 29, 16, 'a')
    for x in range(4, 28, 3):
        for y in (18, 21):
            c.rect(x, y, x + 1, y + 1, 'r' if (x + y) % 7 == 0 else 'y' if (x + y) % 5 == 0 else 'e')
    return c.box(2, 24, 29, 31, 'K', 'e').h_line(3, 28, 25, 'd').box(12, 26, 19, 31, 'K', 'f')


def gauges(s):
    """two dials and a row of lamps on the wall, two by two"""
    c = s.paper(2, 2, 'metal')
    c.box(1, 2, 30, 25, 'K', 'c').h_line(2, 29, 3, 'a').h_line(2, 29, 24, 'e')
    for x, y, r, a in ((9.5, 11, 6.4, -.7), (22.5, 11, 6.4, .5)):
        c.fill(oval(x, y, r, r), 'K').fill(oval(x, y, r - 1.2, r - 1.2), lambda i, j: 'r' if i > x and j < y and math.hypot(i - x, j - y) > r - 3 else '*')
        for t in range(5):
            c.dot(round(x + math.sin(a) * t), round(y - math.cos(a) * t), 'K')
    for i in range(6):
        c.box(4 + i * 4, 19, 7 + i * 4, 22, 'K', 'ryv'[i % 3])
    return c


def alarm(s):
    """a red lamp in a cage, one by two"""
    c = s.paper(1, 2, 'metal')
    c.box(3, 6, 12, 9, 'K', 'b')
    c.fill(oval(7.5, 14, 5.5, 6), 'K').fill(oval(7.5, 14, 4.4, 4.9), 'r').fill(oval(6.5, 12.5, 2.4, 2.6), 'y').dot(6, 12, '*')
    return c.v_line(4, 9, 19, 'K').v_line(11, 9, 19, 'K').h_line(3, 12, 14, 'K').h_line(4, 11, 20, 'K')


def lift(s, up):
    """steel doors in the wall, three by three; up: the one to the tower's top, with red light round it"""
    c = s.paper(3, 3, 'metal')
    c.box(3, 3, 44, 47, 'K', 'R' if up else 'b').box(5, 5, 42, 47, 'K', 'o' if up else 'c').box(7, 13, 40, 47, 'K', 'd')
    for x0, x1 in ((8, 23), (24, 39)):
        c.rect(x0, 14, x1, 47, 'c').v_line(x0, 14, 47, 'b').v_line(x1, 14, 47, 'e').box(x0 + 4, 19, x1 - 4, 32, 'K', 'R' if up else 'f').rect(x0 + 5, 20, x0 + 6, 31, 'r' if up else 'd')
    c.v_line(23, 14, 47, 'K').v_line(24, 14, 47, 'K').box(14, 5, 33, 13, 'K', 'f')
    polygon(c, [(17, 11), (23.5, 6), (30, 11)] if up else [(17, 7), (23.5, 12), (30, 7)], 'y')
    return c


def dynamo(s):
    """a coil in a frame, three by three; its upper row is walked behind"""
    c = s.paper(3, 3, 'metal')
    c.box(1, 34, 46, 46, 'K', 'd').h_line(2, 45, 35, 'b').h_line(2, 45, 45, 'e').box(4, 5, 11, 36, 'K', 'c').box(36, 5, 43, 36, 'K', 'd').v_line(5, 6, 35, 'a').v_line(37, 6, 35, 'b')
    for x in range(12, 36):
        k = (x - 12) % 6
        c.v_line(x, 8, 33, 'oorRuK'[k])
        if k < 2:
            c.dot(x, 10, 'y').dot(x, 11, '*').dot(x, 12, 'y')
    c.h_line(11, 36, 7, 'K').h_line(11, 36, 34, 'K').box(2, 2, 13, 6, 'K', 'b').box(34, 2, 45, 6, 'K', 'b').h_line(3, 12, 3, 'a').h_line(35, 44, 3, 'a')
    for x in (6, 15, 24, 33, 40):
        c.box(x, 38, x + 3, 42, 'K', 'y' if x in (15, 33) else 'r')
    return c


def make(general):
    del general
    s = hall('Plant', {'metal': METAL})
    s.wall('hall', 'W', 'steel wall', 'metal', wall('top'), wall('mid'), wall('low'), 'x')
    s.floor('hall', '.', 'dark plates', 'metal', plate, dark('ef cd de fK'), 'gD=|')
    ids = s.letters['.']['blob']
    s.letters['.']['fill'] = [ids[4]] * 5 + [s.square('metal', slots)]
    s.grounds['hall'] = s.words(ids[4])
    m = s.alphabet['metal'][0]
    s.letters['g'] = grounds.letter(s, 'grating with red light under it, 2x2 or more', 'metal', m, light, ground=None)
    s.letters['D'] = grounds.letter(s, 'dark round dais, one low step: 4x4 or more', 'metal', m, dais, ground=None)
    s.letters['x'] = grounds.letter(s, 'the dark outside, with the wall seen from above', 'metal', m, void, ground=None, solid=True)
    edge = s.letters['x']
    s.letters['x'] = {'name': edge['name'], 'solid': True, 'fill': [edge['blob'][4]], 'against': {'W.gD=|': {'blob': edge['blob'], 'inner': edge['inner']}}}
    s.letters['='] = by_neighbours(s, 'metal', conduit(s), 'channel of light in the floor, 1 wide, walked on', 'hall', solid=False)
    s.letters['|'] = by_neighbours(s, 'metal', rail(s), 'steel rail, by its neighbours', 'hall')
    way = {'wall': 3, 'solid': [[1, 1, 1], [1, 1, 1], [1, 0, 1]], 'door': [1, 2], 'way': {(1, 2): WAY}}
    s.put('lift', lift(s, False), ['hall'], **way)
    s.put('lift to the summit', lift(s, True), ['hall'], **way)
    s.put('dials', gauges(s), ['hall'], wall=2)
    s.put('red lamp', alarm(s), ['hall'], wall=2)
    s.put('tube on the wall', wall_tube(s), ['hall'], wall=3)
    s.put('great tube', great_tube(s), ['hall'], over=4)
    s.under['dais', 'open'] = s.under['dais', 'floor'] = s.words(s.letters['D']['blob'][4])
    s.put('cradle, alight', cradle(s, True), ['dais'], over=4, shadow=False)
    s.put('cradle, dark', cradle(s, False), ['dais'], over=4, shadow=False)
    s.put('console', console(s), ['hall'])
    s.put('dynamo', dynamo(s), ['hall'], over=1)
    return s, NOTES


NOTES = """GalarPlant: the machine hall. Primary Building: sheet ["hoenn","GalarPlant","Building"].
W steel wall, three rows, may step down to left and right for a round hall; x the dark outside (solid; it draws the edge). . dark plates; g grating over red light, 2x2 or more; D dark round dais, 4x4 or more, walked on; = channel of light, 1 wide, walked on; | rail.
At y 0 of the wall: lift, lift to the summit (3x3, door in the middle of the last row), tube on the wall 2x4. One row lower: dials 2x2, red lamp 1x2.
great tube 2x5 (four rows walked behind), cradle, alight / dark 6x6 on the dais, console 2x2, dynamo 3x3."""
