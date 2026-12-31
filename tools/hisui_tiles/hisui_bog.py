"""The bog of the red land: pools in the mud, white houses that sink in it, the stair with its arch, dead and half dead trees, steam."""
from build import Layer
from canvas import Canvas
from hisui import FIELD, LEAF, ROCK, WAY, around, rim, tile
from hisui_mire import LAND
from hisui_plants import bare, shade, trunk, tufts
import hisui_vapour as vapour

BROWN = [*LAND['way'][:4], '8c6c50', '6e523c', '543e2e', '3a2a22', *LAND['way'][8:]]                                  # the way's bank with brown mud for red
GREEN = [*'a4c45c 6c9c48 44743c 2c4c34'.split(), *LAND['leaf'][4:]]                                                    # leaves that still live


def mud_bank(x, y, near):
    """the rim of a pool in the mud: a wet dark step, no grass"""
    d, at = rim(x, y, near, 8, ((1, 2, 2, 3, 3, 2, 1, 1, 0, 0, 1, 2, 2, 1, 1, 0),) * 2, 1.5)
    if not at:
        return None
    if d < 0:
        return 'n'
    inks = {'n': 'mNNnN', 'nw': 'mNNN', 'in': 'mNNN', 's': 'NmN', 'sw': 'NmN', 'is': 'NmN', 'w': 'mNN'}[at]
    return inks[d] if d < len(inks) else None


def mud_pool(s, c='O', floor='slop'):
    water = s.grounds['water']
    fill = s.metatile(water, [0] * 4, 0x10)
    s.letters[c] = {'name': 'pool in the mud', 'level': 1, **around(lambda near: s.cell([Layer(tile(near, mud_bank, WAY), 'way')], 0, 0, water, False, 0x10) or fill), 'joins': '=iS'}


def sheared(c, tilt):
    """the thing leans: every column a little lower than the one before it (tilt > 0) or higher"""
    out = Canvas(c.w, c.h, c.letters if hasattr(c, 'letters') else ROCK)
    for x in range(c.w):
        n = round((x if tilt > 0 else x - c.w + 1) * tilt)
        if n:
            out.px[n:, x] = c.px[:-n, x]
        else:
            out.px[:, x] = c.px[:, x]
    return out


def sunk(c, y):
    """(mud, the thing): cut off along a ragged line where it goes down; the wall is wet and brown above it, the mud heaped and dark round it"""
    mud = Canvas(c.w, c.h, WAY)
    xs = [x for x in range(c.w) if c.px[y - 3:y + 2, x].any()]
    a, b = min(xs), max(xs)
    for x in range(c.w):
        v = y + (0, 1, 1, 2, 2, 1, 0, 0, -1, 0, 1, 1)[x % 12]
        c.px[v:, x] = 0
        if not a - 5 <= x <= b + 5:
            continue
        if a <= x <= b and c.px[v - 1, x]:
            c.dot(x, v - 1, 'K')
            for q, k in ((2, 'v'), (3, 'v'), (4, 'v' if x % 3 else 'M'), (5, 'M' if x % 7 < 2 else None)):
                if k and c.px[v - q, x] and c.px[v - q, x] != c.n('x'):
                    c.dot(x, v - q, k)
        out = max(0, a - x, x - b)
        if out < 4:
            mud.rect(x, v - (2 - out // 2 if out else 0), x, min(c.h - 1, v + 1 - out // 3), 'N')
        if out < 5 and x % 13 not in (4, 5):
            mud.dot(x, min(c.h - 1, v + 2 - out // 3), 'm')
        if 2 <= x % 17 <= 9 and v + 5 < c.h and a + 3 < x < b - 3:       # a ring that runs out from it
            mud.dot(x, v + 5, 'm')
    for y in range(0, c.h, 8):                                                      # two pictures and a ground are one too many: where both are, the mud is the ground
        for x in range(0, c.w, 8):
            here = mud.px[y:y + 8, x:x + 8]
            if here.any() and c.px[y:y + 8, x:x + 8].any():
                here[here == 0] = mud.n('n')
    return mud, c


def house():
    """(mud, a white house of cut stone): it leans, its right half is almost gone: the flat roof with its rim, broken at that end, the door drowned to the
    knee; 5 x 4"""
    c = Canvas(80, 64, ROCK)
    for x in range(4, 76):                                              # roof, seen from above
        broken = max(0, x - 56) * .8 + (0, 1, 3, 2, 0, 2, 4, 3)[x % 8] * (x > 54)
        for y in range(3, 22):
            if y - 3 >= broken:
                edge = y == 3 or y - 3 < broken + 1
                c.dot(x, y, 'K' if edge or x in (4, 75) else '*' if y < 5 or x < 7 else 's' if y < 18 else 't')
        for y, k in ((22, '*'), (23, 't'), (24, 'K')):                  # the rim of the roof
            c.dot(x, y, 'K' if x in (4, 75) else k)
        if 6 <= x < 74:                                                 # the wall
            for y in range(25, 64):
                r = (y - 25) // 7
                joint = (y - 25) % 7 == 6 or (x + r * 7) % 15 == 0
                c.dot(x, y, 'K' if x in (6, 73) else 'v' if y < 27 or joint else 't' if x < 48 else 'u')
    c.box(11, 7, 30, 17, 't', 's').h_line(12, 29, 8, '*')                    # an old line round the roof
    c.box(36, 9, 45, 16, 'K', 'x').h_line(37, 44, 16, 'u')                    # a hole one looks down into
    for x, y, k in ((9, 12, 'm'), (10, 12, 'm'), (9, 13, 'M'), (10, 13, 'M'), (11, 13, 'M'), (31, 19, 'm'), (32, 19, 'm'), (32, 20, 'M'), (33, 20, 'M'), (50, 12, 'M'), (51, 12, 'm'), (51, 13, 'M')):
        c.dot(x, y, k)
    d = 24
    for x in range(d - 7, d + 8):                                       # the door
        for y in range(33, 64):
            a = abs(x - d)
            if y >= 33 + (a > 5) + (a > 6):
                c.dot(x, y, 'K' if a > 6 or y < 34 + (a > 5) else '*' if a > 4 or y < 36 else 'K' if a > 3 or y < 37 else 'x')
    c.box(50, 32, 58, 40, 'K', 'x').h_line(49, 59, 41, 's').h_line(49, 59, 31, 's')        # a window
    for i in range(14):                                                 # a crack
        c.dot(40 + (0, 0, 1, 1, 2, 1, 1, 2, 3, 3, 2, 2, 3, 4)[i], 27 + i, 'K')
    return sunk(sheared(c, .19), 56)


def roof():
    """(mud, the roof): only that is left above the mud, 4 x 2"""
    c = Canvas(64, 32, ROCK)
    for x in range(3, 61):
        cut = max(0, 14 - x) * .9 + (0, 1, 2, 1)[x % 4] * (x < 16)
        for y in range(2, 32):
            if y - 2 >= cut:
                c.dot(x, y, 'K' if y == 2 or x in (3, 60) or y - 2 < cut + 1 or y == 18 else '*' if y < 4 or x < 6 or y == 16 else 's' if y < 13 else 't' if y < 18 else 'v' if y < 20 or (x + y // 7 * 7) % 15 == 0 else 'u')
    c.box(33, 6, 42, 12, 'K', 'x').h_line(34, 41, 12, 'u')
    for x, y, k in ((20, 9, 'm'), (21, 9, 'm'), (21, 10, 'M'), (22, 10, 'M'), (52, 8, 'M'), (53, 8, 'm')):
        c.dot(x, y + 2, k)
    return sunk(sheared(c, -.16), 25)


def stair_arch():
    """(all of it): a broad stair that climbs to an arch of white stone, 5 wide, 6 high; one walks up its middle and through"""
    c = Canvas(80, 96, ROCK)
    for y in range(30, 96):                                             # the steps
        k = (y - 30) % 8
        for x in range(16, 64):
            c.dot(x, y, '*' if k == 0 else 's' if k < 4 else 't' if k == 4 else 'u' if k < 7 else 'K')
        for x in range(16):                                             # the cheeks
            c.dot(x, y, 'K' if x in (0, 15) else '*' if x == 1 else 's' if x < 9 else 't').dot(79 - x, y, 'K' if x in (0, 15) else 's' if x > 12 else 't' if x > 3 else 'u')
    for x0 in (0, 64):                                                  # the caps at the foot of the cheeks
        c.box(x0, 82, x0 + 15, 95, 'K', 't').h_line(x0 + 1, x0 + 14, 83, '*').rect(x0 + 1, 84, x0 + 14, 87, 's').h_line(x0 + 1, x0 + 14, 88, 'v')
    c.rect(18, 22, 61, 29, 's').h_line(18, 61, 21, '*').h_line(18, 61, 22, '*').h_line(18, 61, 28, 'u').h_line(18, 61, 29, 'K')          # the threshold
    for y in range(1, 44):                                              # the arch
        for x in range(80):
            q = abs(x - 39.5)
            inner = q < 20 and (y > 20 or (q / 20) ** 2 + ((20 - y) / 10) ** 2 < 1)
            if inner or (y < 4 and q > 37):
                continue
            rim_ = q < 22 and (y > 20 or (q / 22) ** 2 + ((20 - y) / 12) ** 2 < 1)
            post = q >= 20 and y > 8
            k = 'K' if rim_ and not (q < 20 and y > 20) and (q >= 20 and q < 21 or y <= 20 and (q / 21) ** 2 + ((20 - y) / 11) ** 2 < 1) else '*' if y in (2, 3) or q > 38 and x < 40 else 's' if y < 7 else 'v' if y in (7, 8) else None
            if k is None:
                r = (y - 9) // 8
                k = 'v' if (y - 9) % 8 == 7 or (int(q) + r * 5) % 9 == 0 and y < 20 else 't' if x < 40 else 'u'
            if q > 39 or y == 1:
                k = 'K'
            c.dot(x, y, k)
    c.box(34, 6, 45, 15, 'K', 's').h_line(35, 44, 7, '*').v_line(44, 8, 14, 'u')                # the keystone
    c.h_line(0, 18, 44, 'K').h_line(61, 79, 44, 'K')
    for x, y, k in ((9, 5, 'm'), (10, 5, 'm'), (10, 6, 'M'), (11, 6, 'M'), (12, 7, 'M'), (66, 40, 'M'), (67, 40, 'm'), (8, 60, 'M'), (9, 60, 'm'), (9, 61, 'M'), (30, 70, 'M'), (31, 70, 'M'), (31, 71, 'M')):
        c.dot(x, y, k)
    for x, y in ((21, 53), (22, 54), (23, 54), (24, 55), (50, 76), (51, 77), (51, 78), (52, 79)):
        c.dot(x, y, 'K')
    return c


def half_dead():
    """an oak that dies: bare boughs above, a few leaves left low on one side"""
    c = bare()
    crown = Canvas(32, 48, LEAF)
    tufts(crown, [(5.5, 17, 4.6), (12, 21, 4.4), (4.6, 24, 3.6), (25.6, 16, 3.8), (28, 21, 3.2), (17, 12, 3.4)], 'lLdD', 'D', (12, 12, 14))
    return c.paste(crown, 0, 0)


def snag(kind=0):
    """a dead trunk that stands in the mud, 1 x 2, broken off"""
    c = Canvas(16, 32, LEAF)
    trunk(c, 5, 10, 7 if kind == 0 else 14, 28, 'e', 2)
    top = 7 if kind == 0 else 14
    for x, y in ((5, top - 4), (6, top - 2), (7, top - 5), (8, top - 2), (9, top - 1), (10, top - 3)):
        for v in range(y, top):
            c.dot(x, v, 'K' if v == y else 'e' if x < 8 else 'b')
    if kind == 0:
        for i in range(5):
            c.dot(11 + i // 1, 15 - i, 'e').dot(11 + i, 16 - i, 'b').dot(11 + i, 17 - i, 'K')
    return c


def bubbles():
    """hot mud that boils, 1 x 2: a dome of mud about to burst, the open ring of one that has, a puff of steam"""
    c = Canvas(16, 32, WAY).paste(vapour.wisp(14, 21, WAY, 'sST', 1), 2, 0)
    c.art(0, 18, ['   NNNNNN', ' NNmmmmmNN', 'NmmMsMmmmnN', 'NmMsMmmmmnN', 'NmmMmmmmnnN', 'NnmmmmmnnnN', 'NNnnnnnnnNN', '  NNNNNNN'])
    c.art(7, 25, ['  NNNNN', ' NmmmmmN', 'NmNNNNNmN', 'NmnNNNnmN', ' NmmmmmN', '  NNNNN'])
    return c


