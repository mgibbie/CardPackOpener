"""Ula'ula's west coast: a village knocked flat, the ruined shop, the recycling plant, trailers, reeds."""
import math

from canvas import Canvas
from grounds import ROCK
from grounds import cut_corner, depth, E, N, S, W
from parts import GLASS_DOOR
from white import cooler, flat_roof, FONT, white_wall, WINDOW, write

WRECK = '343648 e8e6e0 ccccca a8aab0 80848e 585e70 e89458 b45c3c b08860 705040 f2ca4c 90b468 587c48 94ccdc ffffff'.split()
WRECKS = {' ': 0, **{ch: n + 1 for n, ch in enumerate('KabcderRtTymMg*')}}
DARK_SAND = ['ffffff', 'dce8ec', '6e7480', '3c3e4c', '5c5a64', '8c8a90', 'c08880', 'a05058', '5c98a8', '4878a8', 'd4d6d4', 'b4b8ba', '989ea6', '747a88', '73c5a4']
DULL_SEA = ['ffffff', 'dce8ec', 'b0d4d8', '6ea8b4', '4c8498', '8cc0c8', '38607c', '44749c', '3a6088', '304f72', 'c4dce0', 'a4c4d8', '7ca8c8', '5c8cb4', '73c5a4']


def broken_wall(near):
    """what stands of a wall: grey blocks, the top bitten, iron rods where it ends"""
    c = Canvas(16, 16, WRECKS)
    n, e, s, w = near & 1, near & 2, near & 4, near & 8
    if e or w or not (n or s):
        x0, x1 = 0 if w else 2, 15 if e else 13
        for x in range(x0, x1 + 1):
            top = (3, 3, 4, 4, 3, 2, 2, 2, 3, 5, 6, 5, 4, 3, 2, 3)[x]
            for y in range(top, 16):
                c.dot(x, y, 'K' if y in (top, 15) or x == x0 and not w or x == x1 and not e else 'a' if y == top + 1 else 'b' if y == top + 2 else 'K' if y == top + 3 else
                      'd' if y in (10,) or (x + (4 if y > 10 else 0)) % 8 == 7 else 'c')
        if not e:
            c.dot(12, 1, 'R').dot(12, 0, 'R').dot(10, 3, 'R')
    if n or s:
        for y in range(0 if n else 3, 16):
            for x in range(3, 13):
                c.dot(x, y, 'K' if x in (3, 12) or y == 3 and not n or y == 15 and not s else 'a' if x < 6 else 'b' if x < 11 else 'c')
        if s and not n:
            c.dot(5, 3, 0).dot(6, 3, 0).dot(5, 4, 'K').dot(6, 4, 'K')
        if n and not s:
            c.rect(4, 10, 11, 14, 'c').h_line(4, 11, 10, 'K').h_line(4, 11, 13, 'd')
    return c


CRACKS = {(4, 4), (5, 5), (5, 6), (6, 7), (12, 11), (11, 12)}


def floor_slab(x, y):
    """the bare floor of a house that is gone"""
    x, y = x % 16, y % 16
    if (x, y) in CRACKS:
        return 'd'
    if (x, y) in ((1, 13), (2, 13), (2, 12), (14, 4)):
        return 'm'
    return 'c' if x == 15 or y == 15 else 'a' if y == 0 and x < 12 else 'b'


def cracked_road(x, y):
    """an old car road, worn; the cracks are things laid on it"""
    return 'c' if (x % 16, y % 16) in ((3, 3), (4, 3), (12, 11), (13, 11), (6, 13), (13, 1)) else 'd'


def broken_edge(ground, seam='e'):
    """an old road where it breaks off: bites out of the tar, a pale crumbled rim; `ground(x, y)` gives the road"""
    def colour(x, y, near):
        from joins import far, RIM
        d, side = far(x, y, near, 5)
        i = x if side in ('n', 's') else y if side in ('w', 'e') else x + y
        bite = RIM[(i * 3 + 2) % 16] * .5 + RIM[i % 16] * .9
        if d < bite:
            return None
        if d < bite + 1:
            return seam
        if d < bite + 2.2:
            return 'b' if (i * 5) % 7 < 3 else 'c'
        return ground(x, y)
    return colour


def crack():
    """a long crack with grass in it, three wide and two high, walked over"""
    c = Canvas(48, 32, WRECKS)
    for path in ([(1, 9), (8, 12), (13, 11), (20, 17), (29, 16), (36, 22), (46, 24)], [(20, 17), (22, 24), (19, 30)], [(29, 16), (33, 9), (31, 3)], [(8, 12), (6, 18)]):
        for (x0, y0), (x1, y1) in zip(path, path[1:]):
            n = max(abs(x1 - x0), abs(y1 - y0))
            for k in range(n + 1):
                x, y = round(x0 + (x1 - x0) * k / n), round(y0 + (y1 - y0) * k / n)
                c.dot(x, y, 'K').dot(x, y + 1, 'e')
    for x, y in ((14, 10), (15, 11), (21, 16), (22, 16), (23, 15), (30, 14), (31, 15), (37, 21), (7, 14)):
        c.dot(x, y, 'M').dot(x, y - 1, 'm')
    return c


def green_pool(x, y, near):
    """a green pool under a low bank of grass"""
    if cut_corner(x, y, near, 5):
        return None
    d, side = depth(x, y, near)
    bump = (0, 0, 1, 1, 0, 1, 1, 0)[(x if side in 'ns' else y) // 2 % 8] if len(side) == 1 else 0
    if d < bump:
        return None
    if d == bump:
        return 'M'
    if side in ('n', 'nw', 'ne') and d < 5:
        return 'T' if d < 4 else 'K'
    if d == bump + 1:
        return 'K'
    if d < 7 and side in ('n', 'nw', 'ne', 'w'):
        return 'e'
    x, y = x % 16, y % 16
    return 'g' if (y == 5 and 2 < x < 7) or (y == 12 and 9 < x < 13) else 'm' if (y == 6 and 3 < x < 9) or (y == 13 and 10 < x < 15) else 'M'


def sunk_wall():
    """walls the sea has taken, three wide and two high; stands in the shallows"""
    c = Canvas(48, 32, WRECKS)
    for x0, x1, y0 in ((2, 17, 6), (18, 29, 13), (32, 45, 9)):
        for x in range(x0, x1 + 1):
            top = y0 + (0, 1, 1, 0, 0, 2, 3, 3, 2, 1, 1, 2, 4, 5, 5, 6)[(x - x0) % 16]
            for y in range(top, 28):
                c.dot(x, y, 'K' if y == top or x in (x0, x1) else 'a' if y < top + 3 else 'd' if (y - y0) % 7 == 6 or (x + (y - y0) // 7 * 5) % 10 == 9 else 'M' if y > 24 else 'm' if y == 24 and x % 3 else 'c')
        for x in range(x0 - 1, x1 + 2):
            c.dot(x, 28, '*' if x % 5 else 0).dot(x, 29, 'g')
    return c


def ice_boulder():
    """a boulder the ice brought down, ice still on its north side; two wide and two high"""
    c = Canvas(32, 32, WRECKS)
    left = [12, 10, 8, 7, 6, 5, 5, 4, 4, 3, 3, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 3, 4, 5]
    right = [18, 21, 23, 24, 25, 26, 26, 27, 27, 28, 28, 28, 29, 29, 29, 30, 30, 30, 30, 30, 30, 30, 29, 29, 28, 27, 25]
    ice = [9, 9, 10, 11, 13, 14, 15, 15, 14, 12, 11, 10, 10, 9, 9, 10, 11, 12, 14, 16, 16, 15, 13, 12, 11, 11, 12, 13, 14, 14, 13, 12]
    for k, (a, b) in enumerate(zip(left, right)):
        y = k + 4
        for x in range(a, b + 1):
            lit = x < 13 - (y - 16) * .4                    # three faces: lit, front, away
            far = x > 22 + (y - 16) * .25
            v = 'b' if lit else 'e' if far else 'c'
            if y > 26 and not far:
                v = 'd'
            if y < ice[x] and not far:                       # its bare top, pale in the sun, worn into the lit side
                v = 'a' if (x + y) % 2 or y < ice[x] - 2 else v
            if (x, y) in ((5, 16), (6, 16), (6, 15), (17, 13), (18, 13), (18, 12), (19, 12)):
                v = 'm'
            c.dot(x, y, v)
    for x, y in ((15, 19), (16, 20), (17, 20), (18, 21), (16, 21), (8, 22), (9, 23)):
        c.dot(x, y, 'e')
    c.outline('K')
    return c


def rubble_heap():
    c = Canvas(32, 16, WRECKS)
    for x, y, w, h, v in ((1, 7, 10, 7, 'c'), (19, 6, 11, 8, 'c'), (9, 2, 12, 9, 'b'), (7, 9, 9, 5, 'b'), (15, 10, 8, 4, 'a')):
        c.box(x, y, x + w - 1, y + h - 1, 'K', v).h_line(x + 1, x + w - 2, y + 1, 'a').h_line(x + 1, x + w - 2, y + h - 2, 'd')
    return c.dot(22, 5, 'R').dot(23, 4, 'R').dot(24, 3, 'R')


def ruined_mart():
    """the shop the storm left: its board has lost letters, boards over the glass, a hole in the roof; nine wide and seven high"""
    c = Canvas(144, 112, WRECKS)
    c.box(0, 6, 143, 48, 'K', 'c').box(2, 8, 141, 46, 'c', 'b').rect(5, 11, 138, 43, 'c').h_line(5, 138, 10, 'd').v_line(4, 10, 44, 'd')
    for x in range(20, 136, 16):
        c.v_line(x, 11, 43, 'd')
    hole = [(98, 124), (95, 127), (97, 130), (94, 129), (96, 126), (99, 128), (97, 125), (101, 123)]
    for k, (a, b) in enumerate(hole):
        c.h_line(a, b, 16 + 2 * k, 'e').h_line(a, b, 17 + 2 * k, 'e').rect(a, 16 + 2 * k, a, 17 + 2 * k, 'K').rect(b, 16 + 2 * k, b, 17 + 2 * k, 'a')
    c.h_line(98, 124, 15, 'K').h_line(101, 123, 32, 'K').rect(104, 18, 106, 30, 'R').rect(116, 18, 118, 29, 'T')
    c.box(0, 47, 143, 53, 'K', 'b').h_line(1, 142, 48, 'a')
    c.box(2, 54, 141, 111, 'K', 'b').rect(3, 54, 140, 56, 'd').rect(137, 57, 140, 110, 'c')
    c.rect(3, 60, 140, 68, 'r').h_line(3, 140, 69, 'K').h_line(3, 140, 67, 'R').h_line(3, 140, 59, 'K')
    for x0, x1 in ((20, 27), (84, 88), (120, 131)):         # where the paint came off
        c.rect(x0, 60, x1, 68, 'b').rect(x0 + 2, 66, x1 + 3, 68, 'c')
    c.box(24, 20, 88, 44, 'K', 'R').box(26, 22, 86, 42, 'K', 'a')
    x = 31
    for k, ch in enumerate('MEGAMART'):
        w = len(FONT[ch][0])
        if ch not in 'G' and k != 6:
            write(c, x, 26 + (3 if k == 3 else 0), ch, 'T', 1).__class__
            for j, row in enumerate(FONT[ch]):
                for i, v in enumerate(row):
                    if v != ' ':
                        c.rect(x + i, 26 + 2 * j + (3 if k == 3 else 0), x + i, 27 + 2 * j + (3 if k == 3 else 0), 'T')
        x += w + 3
    c.rect(32, 38, 60, 39, 'r').rect(66, 38, 80, 39, 'r')
    for n, x in enumerate((8, 24, 40, 88, 104, 120)):        # panes: broken, boarded
        c.box(x, 76, x + 15, 97, 'K', 'e')
        if n % 2:
            for y in (78, 84, 90):
                c.box(x - 1, y, x + 16, y + 4, 'K', 't').h_line(x, x + 15, y + 3, 'T')
        else:
            c.art(x + 1, 77, ['gggggg   ggggg', 'ggggg     gggg', 'gggg       ggg', 'ggg        ggg', 'gg          gg', 'gg          gg', 'g            g', 'g             ', 'g             ', '              ', 'g             ', 'g            g', 'gg          gg', 'gg         ggg', 'ggg     g  ggg', 'gggg   ggg ggg', 'ggggg ggggcggg', 'ggggggggggcccg', 'gggggggggggggg', 'gggggggggggggg'])
    c.rect(3, 98, 140, 98, 'K').rect(3, 99, 140, 110, 'c')
    c.box(60, 74, 83, 111, 'K', 'e').box(62, 78, 71, 110, 'K', 'd').rect(63, 80, 70, 92, 'g').v_line(72, 78, 110, 'K').rect(73, 78, 82, 110, 'K').box(57, 70, 86, 77, 'K', 'R').h_line(58, 85, 71, 'r')
    for x0, h in ((3, 9), (52, 6), (132, 12), (100, 5)):     # moss climbs up from the ground
        for k in range(9):
            for j in range(max(1, h - abs(k - 4) * 2)):
                c.dot(x0 + k, 110 - j, 'm' if j > 2 else 'M')
    return c


def plant():
    """the recycling plant: grey halls, a chimney with a red ring, a belt that feeds scrap into the hatch; eight wide and eight high"""
    c = Canvas(128, 128, WRECKS)
    c.box(98, 0, 113, 60, 'K', 'b').v_line(99, 1, 59, 'a').rect(108, 1, 112, 59, 'c').rect(99, 6, 112, 11, 'R').h_line(99, 106, 6, 'r').box(96, 0, 115, 4, 'K', 'c').rect(99, 20, 112, 25, 'R').h_line(99, 106, 20, 'r')
    for k in range(3):                                      # saw-tooth roof
        x = 4 + k * 29
        for j in range(22):
            c.h_line(x, x + 28, 28 + j, 'c')
        for j in range(20):
            c.h_line(x + j, x + 28, 29 + j, 'd').dot(x + j, 29 + j, 'K')
        c.box(x, 28, x + 28, 50, 'K').rect(x + 22, 31, x + 26, 48, 'g').v_line(x + 21, 30, 49, 'K').h_line(x + 22, x + 26, 39, 'K')
    c.rect(4, 50, 123, 54, 'a').h_line(4, 123, 50, 'K').h_line(4, 123, 55, 'K').h_line(4, 123, 54, 'c')
    c.box(4, 55, 123, 127, 'K', 'b')
    for x in range(8, 122, 4):                              # ribbed sheet
        c.v_line(x, 58, 125, 'c')
    c.rect(5, 56, 122, 58, 'd').v_line(5, 56, 126, 'a').rect(120, 56, 122, 126, 'c')
    for x in range(5, 123):                                 # a warning stripe
        for y in range(62, 68):
            c.dot(x, y, 'y' if (x + y) % 12 < 6 else 'K')
    c.h_line(5, 122, 61, 'K').h_line(5, 122, 68, 'K')
    c.box(16, 80, 55, 127, 'K', 'e')                        # the big gate, half open
    for y in range(81, 104, 4):
        c.rect(17, y, 54, y + 2, 'c').h_line(17, 54, y, 'a')
    c.h_line(17, 54, 104, 'K').h_line(17, 54, 105, 'd')
    for x, y, v in ((18, 119, 'r'), (27, 116, 'c'), (36, 120, 'y'), (45, 117, 'R')):
        c.box(x, y, x + 9, 126, 'K', v)
    c.box(64, 104, 79, 127, 'K', 'T').box(66, 107, 77, 113, 'K', 'g').v_line(65, 105, 126, 't').dot(76, 118, 'y')
    for x in (62, 88, 104):
        c.box(x, 76, x + 13, 88, 'K', 'g').h_line(x + 1, x + 7, 77, '*').v_line(x + 6, 77, 87, 'K').h_line(x, x + 13, 89, 'a')
    c.box(86, 98, 117, 113, 'K', 'a')                        # three arrows that run round
    for x0 in (90, 103):
        c.art(x0, 100, ['  MMMM   ', ' MM  M  M', 'MM    MMM', 'M    MMMM', '         ', 'MMMM    M', 'MMM    MM', 'M  M  MM ', '   MMMM  '])
    return c


def bale():
    """scrap pressed into a cube and tied, two wide and two high"""
    c = Canvas(32, 32, WRECKS)
    c.box(1, 4, 28, 30, 'K', 'd').rect(2, 5, 27, 10, 'c')
    bits = ((3, 12, 7, 3, 'c'), (11, 13, 5, 4, 'R'), (17, 12, 6, 3, 'c'), (24, 13, 4, 4, 'b'), (2, 17, 5, 4, 'y'), (8, 18, 8, 3, 'c'), (17, 17, 5, 5, 'b'), (23, 19, 5, 3, 'R'),
            (3, 23, 8, 3, 'b'), (12, 22, 4, 4, 'c'), (17, 24, 7, 2, 'r'), (24, 24, 4, 4, 'c'), (2, 27, 6, 2, 'R'), (9, 27, 7, 2, 'c'), (17, 27, 6, 2, 'c'))
    for x, y, w, h, v in bits:                              # crumpled: each piece a leaning scrap with one lit edge
        for k in range(h):
            for x0 in range(x + k // 2, x + w - (h - k) // 3):
                if x0 < 28:
                    c.dot(x0, y + k, 'a' if k == 0 and v in 'cb' else v)
            c.dot(min(27, x + w - (h - k) // 3), y + k, 'e')
        c.h_line(x + 1, min(27, x + w - 1), y + h, 'e')
    for x, y, w, v in ((3, 6, 6, 'a'), (11, 7, 4, 'r'), (17, 5, 5, 'b'), (22, 8, 5, 'a'), (6, 9, 7, 'b'), (15, 9, 5, 'd')):
        c.rect(x, y, x + w - 1, y, v).h_line(x + 1, x + w, y + 1, 'd')
    c.h_line(2, 27, 11, 'e').h_line(2, 27, 4, 'K')
    for y in (17, 24):                                      # two steel bands round it
        c.h_line(1, 28, y, 'K')
    for x, y in ((1, 4), (28, 4), (1, 30), (28, 30)):
        c.dot(x, y, 0)
    return c


def scrap_heap():
    """a heap waiting to be pressed, three wide and two high"""
    c = Canvas(48, 32, WRECKS)
    c.fill(lambda x, y: y > 6 + abs(x - 22) * .9 + 2 * math.sin(x * 1.3), 'd', (1, 2, 46, 30)).outline('K')
    for x, y, w, h, v in ((14, 14, 9, 6, 'r'), (24, 12, 8, 5, 'c'), (6, 22, 10, 6, 'c'), (18, 21, 12, 6, 'y'), (31, 20, 9, 8, 'R'), (20, 7, 6, 5, 'b')):
        c.box(x, y, x + w - 1, y + h - 1, 'K', v).h_line(x + 1, x + w - 2, y + 1, 'a')
    c.art(33, 23, [' KKK ', 'KcccK', 'KcKcK', 'KcccK', ' KKK '])
    return c.box(10, 17, 13, 19, 'K', 'g')


def tracks(turn=False, upright=False):
    """what the truck's wheels left in the dirt: two bands of tread, flat; straight on, or a bend from the west to the south"""
    c = Canvas(48, 48 if turn else 32, ROCK)
    if turn:
        c.fill(lambda x, y: any(abs(math.hypot(x, 47.5 - y) - r) < 2.6 for r in (39.5, 21.5)) and not 0 < (math.atan2(47.5 - y, x + .01) * 32) % 4 < 1.3, lambda x, y: 'r' if (x + y) % 5 else 'Q')
    elif upright:
        c.fill(lambda x, y: any(abs(x - r) < 2.6 for r in (21.5, 39.5)) and (y + (x // 2) % 2) % 4 != 3, lambda x, y: 'r' if (x + y) % 5 else 'Q')
    else:
        c.fill(lambda x, y: any(abs(y - r) < 2.6 for r in (8, 26)) and (x + (y // 2) % 2) % 4 != 3, lambda x, y: 'r' if (x + y) % 5 else 'Q')
    return c


def oil():
    """spilt oil, two wide, one high, flat"""
    c = Canvas(32, 16, WRECKS)
    c.fill(lambda x, y: (x - 13) ** 2 / 110 + (y - 8) ** 2 / 26 < 1 + .2 * math.sin(x) or (x - 25) ** 2 + (y - 10) ** 2 < 7, 'e')
    c.fill(lambda x, y: (x - 13) ** 2 / 80 + (y - 8.4) ** 2 / 14 < 1, 'K')
    return c.h_line(8, 13, 6, 'd').h_line(7, 10, 7, 'M').h_line(16, 18, 9, 'd')


def litter():
    """what fell off: a sheet of tin, a tyre, a pipe, bolts; two by two, walked round"""
    c = Canvas(32, 32, WRECKS)
    c.fill(lambda x, y: 0 <= y - 5 - x * .25 < 8 and 2 < x < 17, lambda x, y: 'a' if y < 7 + x * .25 else 'c' if x % 4 else 'd').outline('K')
    c.art(18, 14, ['  KKKKK  ', ' KdeeedK ', 'KdeKKKedK', 'KeKKKKKeK', 'KdeKKKedK', ' KKeeeKK ', '  KKKKK  '])
    c.box(4, 22, 15, 25, 'K', 'r').h_line(5, 14, 23, 'R').box(14, 21, 16, 26, 'K', 'R')
    for x, y in ((21, 5), (25, 8), (20, 25), (26, 27), (3, 17)):
        c.dot(x, y, 'K').dot(x + 1, y, 'c').dot(x, y + 1, 'd').dot(x + 1, y + 1, 'K')
    return c


def tipper():
    """the plant's yellow truck, four wide and three high"""
    c = Canvas(64, 48, WRECKS)
    for k in range(20):                                     # the tub
        c.h_line(3 + k // 5, 42 - k // 6, 14 + k, 'y')
    c.h_line(2, 43, 13, 'K').h_line(3, 42, 14, 'a').h_line(6, 39, 34, 'K')
    for k in range(20):
        c.dot(2 + k // 5, 14 + k, 'K').dot(43 - k // 6, 14 + k, 'K')
    for x in (10, 19, 28, 37):
        c.v_line(x, 16, 32, 'r')
    for x, y, w, v in ((8, 9, 9, 'c'), (18, 7, 8, 'R'), (28, 9, 10, 'b')):
        c.box(x, y, x + w, 13, 'K', v)
    c.box(42, 12, 57, 36, 'K', 'y').h_line(43, 56, 13, 'a').box(46, 15, 58, 24, 'K', 'g').rect(47, 16, 51, 19, '*').box(56, 25, 62, 36, 'K', 'y').rect(60, 29, 61, 31, '*').h_line(45, 48, 28, 'K')
    c.rect(4, 35, 56, 38, 'e').h_line(4, 62, 38, 'K')
    for x in (12, 24, 50):
        c.fill(lambda a, b: (a - x) ** 2 + (b - 39.5) ** 2 < 38, lambda a, b: 'K' if (a - x) ** 2 + (b - 39.5) ** 2 > 9 else 'b', (x - 7, 33, x + 7, 47))
    return c.h_line(5, 60, 46, 'e')


def trailer(stripe='R', lab=False):
    """a trailer people live in, five wide and three high (HOUSE letters); lab: the Foundation's, dishes and wires"""
    c = Canvas(80, 48)
    c.box(2, 6, 72, 36, 'K', 'W').rect(3, 7, 71, 10, '*').h_line(3, 71, 11, 'v').rect(3, 30, 71, 35, 'v').rect(3, 24, 71, 27, stripe).h_line(3, 71, 24, 'r' if stripe == 'R' else '*').h_line(3, 71, 35, 'V').dot(2, 6, 0).dot(72, 6, 0).dot(2, 36, 0).dot(72, 36, 0)
    for x in (6, 54):
        c.box(x, 13, x + 13, 22, 'K', 'G').rect(x + 1, 14, x + 6, 17, 'g').v_line(x + 7, 14, 21, 'K')
    c.box(33, 12, 47, 41, 'K', 'w').box(36, 15, 44, 22, 'K', 'G').rect(37, 16, 40, 18, 'g').dot(45, 28, 'K').box(31, 40, 48, 45, 'K', 't').h_line(32, 47, 41, '*').h_line(32, 47, 44, 'T')
    if not lab:
        c.box(22, 13, 29, 20, 'K', 'T').h_line(23, 28, 14, 't')
        for x in range(27, 54):                             # a blind over the door
            c.dot(x, 9, 'K').dot(x, 10, 'R' if x % 6 < 3 else '*').dot(x, 11, 'R' if x % 6 < 3 else '*').dot(x, 12, 'K')
    else:
        c.box(22, 13, 29, 21, 'K', 'e')
        c.art(8, 0, ['KKKKK    ', 'KwwwwKK  ', ' KvwwwwK ', '  KKvwKKK', '    KVK  ', '    KVK  ', '    KVK  '])
        c.v_line(58, 0, 6, 'K').h_line(55, 61, 1, 'K').h_line(56, 60, 3, 'K')
    for x in (14, 24, 60):
        c.fill(lambda a, b: (a - x) ** 2 + (b - 38) ** 2 < 24, lambda a, b: 'K' if (a - x) ** 2 + (b - 38) ** 2 > 7 else 'V', (x - 5, 33, x + 5, 43))
    c.rect(73, 33, 78, 34, 'K').v_line(77, 34, 42, 'K').h_line(4, 27, 44, 'Q').h_line(50, 76, 44, 'Q')
    return c


def camper():
    """the camper of Pikachu Valley: a trailer painted yellow all over, two ears with dark tips on its roof (white.SUNNY)"""
    low = trailer('*')
    c = Canvas(80, 64)
    c.px[16:] = low.px
    wall = (c.px == c.n('W'))
    c.px[wall] = c.n('R')
    for x0, lean in ((14, -1), (56, 1)):
        for k in range(19):                                # an ear: narrow and dark on top, broad where it joins the roof
            half = 1 + k // 4
            x = x0 + round(lean * (18 - k) * .35)
            c.h_line(x - half, x + half, 3 + k, 'K' if k < 6 else 'R')
            if k >= 6:
                c.dot(x - half, 3 + k, 'K').dot(x + half, 3 + k, 'K').dot(x - half + 1, 3 + k, 'r').dot(x + half - 1, 3 + k, 'q')
    return c


def cable(near):
    """wires over the ground"""
    c = Canvas(16, 16)
    n, e, s, w = near & 1, near & 2, near & 4, near & 8
    for on, cells in ((w, [(x, 7) for x in range(0, 9)]), (e, [(x, 7) for x in range(8, 16)]), (n, [(8, y) for y in range(0, 8)]), (s, [(8, y) for y in range(7, 16)])):
        if on:
            for x, y in cells:
                c.dot(x, y, 'K').dot(x + (y != 7), y + (y == 7), 'V').dot(x + 2 * (y != 7), y + 3 * (y == 7), 'e' if (x + y) % 6 < 4 else 'K')
    return c


def childrens_home():
    """Aether House: white, one storey, teal trim, a slide and a sun painted on the wall; eight wide and five high (HOUSE letters, AQUA)"""
    c = Canvas(128, 80)
    y = flat_roof(c, 0, 4, 127, 34, 6)
    white_wall(c, 3, y, 124, 79)
    for x in (8, 24, 88, 104):
        c.art(x, 56, WINDOW)
    c.box(48, 44, 79, 79, 'K', 'w').rect(49, 45, 78, 48, 'R').h_line(49, 78, 45, 'r').h_line(49, 78, 49, 'K')
    c.art(56, 64, GLASS_DOOR)
    c.box(50, 52, 77, 61, 'K', '*')
    write(c, 53, 55, 'AETHER', 'Q', 1)
    c.art(8, 46, ['  e e  ', ' eeeee ', 'eee*eee', ' e***e ', 'eee*eee', ' eeeee ', '  e e  '])
    for x, v in ((86, 'e'), (94, 'R'), (102, 'G'), (110, 'e')):       # small hands in paint
        c.art(x, 48, [' v v ', 'vvvvv', ' vvv '], {'v': v})
    c.box(54, 12, 73, 27, 'K', '*').art(58, 14, ['   RR    ', '  RRRR   ', ' RR  RR  ', 'RR eeRR  ', 'RR    RR ', 'RReeeeRR ', 'RR     RR', 'RR     RR', 'RR     RR', '         '])
    cooler(c, 12, 12)
    cooler(c, 100, 12)
    return c


def slide():
    """a slide for children, three wide and two high"""
    c = Canvas(48, 32)
    for y in range(8, 30, 5):
        c.h_line(4, 10, y, 'V')
    c.v_line(3, 2, 30, 'K').v_line(4, 2, 30, 'v').v_line(10, 2, 30, 'K').v_line(9, 2, 30, 'v').box(3, 6, 15, 9, 'K', 'e')
    for k in range(31):
        y = 7 + round(20 * (k / 30) ** 1.2)
        c.rect(14 + k, y, 14 + k, y + 4, 'R').dot(14 + k, y - 1, 'K').dot(14 + k, y, 'r').dot(14 + k, y + 4, 'q').dot(14 + k, y + 5, 'K')
    return c.rect(28, 21, 29, 30, 'V').v_line(45, 27, 31, 'K').h_line(6, 44, 31, 'Q')


def reeds(ground=True):
    """reeds at a pool's edge, one wide and two high (LEAF letters)"""
    from grounds import LEAF
    c = Canvas(16, 32, LEAF)
    for x0, tip, top in ((3, 1, 14), (5, 5, 8), (8, 9, 3), (11, 12, 9), (13, 15, 13), (7, 4, 17), (10, 13, 18)):
        for y in range(top, 31):
            x = round(x0 + (tip - x0) * ((31 - y) / (31 - top)) ** 2)
            c.dot(x + 1, y, 'D').dot(x, y, 'l' if y < top + 5 else 'L')
    for x, y in ((5, 5), (9, 0), (12, 7)):
        c.rect(x, y, x + 1, y + 6, 'R').v_line(x, y + 1, y + 5, 'r')
    return c.h_line(3, 13, 30, 'D').h_line(4, 12, 31, 'D')


def cobbles(x, y):
    """dark round cobbles, wet"""
    x, y = x % 16, y % 16
    r = y // 4
    k = (x + r % 2 * 3) % 5 if r != 3 else (x + 1) % 5
    if y % 4 == 3 or k == 4 or x == 15:
        return 'K' if (x + y) % 2 else 'e'
    return 'c' if y % 4 == 0 and k == 1 else 'd'


def police_box():
    """the small police box by the entry, three wide and four high (HOUSE letters, BLUE)"""
    c = Canvas(48, 64)
    c.box(1, 14, 46, 22, 'K', 'R').h_line(2, 45, 15, 'r').rect(2, 20, 45, 21, 'q').box(18, 4, 29, 14, 'K', 'e').rect(20, 6, 22, 9, '*').h_line(16, 31, 14, 'K')
    c.box(3, 22, 44, 63, 'K', 'W').rect(4, 23, 43, 25, 'v').rect(40, 26, 43, 62, 'v').box(8, 25, 39, 34, 'K', 'Q')
    write(c, 12, 28, 'POLICE', '*', 1)
    c.box(5, 40, 14, 52, 'K', 'G').rect(6, 41, 9, 45, 'g').box(33, 40, 42, 52, 'K', 'G').rect(34, 41, 37, 45, 'g')
    c.art(16, 48, GLASS_DOOR)
    return c.rect(4, 59, 14, 62, 'R').rect(33, 59, 43, 62, 'R').h_line(4, 14, 58, 'K').h_line(33, 43, 58, 'K')
