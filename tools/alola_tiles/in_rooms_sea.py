"""AlolaRoomsSea: the garage with half a car, the kitchen under its recipes, LANA's nets and floats, the lighthouse with its lamp, the
houses of the village by the sea and HAPU's house, where the stable and the kitchen are one room."""
import math

import in_rooms as home
import inside as i
import town_rooms as t
from canvas import Canvas
from inside import AGAINST, FIT, FREE, FREE3, GEAR, SEA, WALL, block, disc, ellipse


def recipes():
    """recipes pinned to a beam: leaves of paper with a pin, a drawing and a few lines, three wide; FIT"""
    c = Canvas(48, 32, FIT)
    c.box(0, 8, 47, 13, 'K', 'm').h_line(1, 46, 9, 'l').h_line(1, 46, 12, 'd')
    for k, (x, y, w, h) in enumerate(((2, 11, 10, 14), (14, 10, 9, 17), (25, 12, 11, 13), (38, 10, 8, 16))):
        c.box(x, y, x + w, y + h, 'K', '*' if k % 2 else 'w').rect(x + w // 2, y - 1, x + w // 2 + 1, y, 'r')
        c.art(x + 2, y + 3, [['  rr ', 'yrrRy', 'yyyyy', ' YYY '], [' gg  ', 'gwwg ', ' gggG', '     '], [' YY  ', 'YyyY ', 'YyyYm', ' YY m'], [' u  ', 'uuu ', ' ll ', ' ll ']][k])
        for v in range(y + 9, y + h - 1, 2):
            c.h_line(x + 2, x + w - 2 - v % 3, v, 'v' if k % 2 else 'l')
    return c


def nets():
    """a fishing net hung in two swags, with glass floats and a star of the sea, four wide; SEA"""
    c = Canvas(64, 32, SEA)
    sag = lambda x: 25 - ((x - 1) % 31 - 15) ** 2 / 15
    top = lambda x: 14 - ((x - 1) % 31 - 15) ** 2 / 45
    for x in range(1, 63):
        for y in range(8, 31):
            if top(x) <= y <= sag(x):
                if (x + y) % 5 == 0 or (x - y) % 5 == 0:
                    c.dot(x, y, 'm')
        c.v_line(x, int(top(x)) - 1, int(top(x)), 'd').v_line(x, int(sag(x)) + 1, int(sag(x)) + 2, 'd')
    for x in (1, 32, 62):
        c.rect(x - 1, 7, x + 1, 11, 'K').dot(x, 8, 'v')
    for x, y, a, b in ((9, 24, 't', 'T'), (22, 25, 'Y', 'l'), (41, 25, 'c', 'b'), (54, 24, 't', 'T')):
        disc(c, x, y, 3.6, 3.6, b).fill(ellipse(x - .5, y - .7, 2.6, 2.6), a).dot(x - 2, y - 2, '*').dot(x - 1, y - 2, '*')
    return c.art(29, 17, ['   K   ', '  KYK  ', 'KKKYKKK', 'KYYyYYK', ' KYYYK ', ' KYKYK ', ' KK KK '])


def bunk():
    """two small beds one over the other with a ladder, two wide and four high; SEA"""
    c = Canvas(32, 64, SEA)
    for y, a, b in ((4, 't', 'T'), (28, 'c', 'b')):
        c.box(2, y, 29, y + 26, 'K', 'l').box(4, y + 2, 27, y + 22, 'K', '*').rect(5, y + 9, 26, y + 18, a).rect(5, y + 19, 26, y + 21, b).h_line(5, 26, y + 8, 'v').h_line(5, 26, y + 9, '*')
        c.box(9, y + 3, 21, y + 7, 'v', 'w').h_line(3, 28, y + 24, 'm').h_line(3, 28, y + 25, 'd')
    c.rect(3, 55, 28, 57, 'D').box(2, 54, 5, 62, 'K', 'm').box(26, 54, 29, 62, 'K', 'm')
    c.v_line(19, 24, 62, 'K').v_line(20, 24, 61, 'l').v_line(21, 24, 61, 'd').v_line(22, 24, 62, 'K').v_line(27, 24, 62, 'K').v_line(28, 24, 61, 'l').v_line(29, 24, 61, 'd').v_line(30, 24, 62, 'K')
    for y in range(28, 60, 6):
        c.box(22, y, 27, y + 2, 'K', 'l')
    return c


def bucket():
    """a bucket with a fish that looks out; SEA"""
    c = Canvas(16, 16, SEA)
    c.fill(lambda x, y: 5 <= y <= 14 and abs(x - 7.5) <= 6.5 - (y - 5) * .2, 'K').fill(lambda x, y: 6 <= y <= 13 and abs(x - 7.5) <= 5.5 - (y - 5) * .2, 't')
    c.fill(lambda x, y: 6 <= y <= 13 and 3 < x - 7 <= 5.5 - (y - 5) * .2, 'T').h_line(2, 13, 6, 'b').h_line(2, 12, 9, '*')
    return c.art(4, 0, ['  KK  ', ' KYYK ', 'KYK*YK', 'KYYYYK', 'KyyYYK', 'KbccbK'])


def village():
    """the map of the village as it was, three wide; SEA"""
    c = Canvas(48, 32, SEA)
    c.box(1, 5, 46, 30, 'K', 'd').h_line(2, 45, 6, 'l').box(3, 8, 44, 28, 'K', 'y')
    c.fill(lambda x, y: 4 <= x <= 43 and 9 <= y <= 27 and y > 21 + math.sin(x / 4) * 1.6, 'b').fill(lambda x, y: 4 <= x <= 43 and 9 <= y <= 27 and 20 <= y - math.sin(x / 4) * 1.6 <= 21, '*')
    c.fill(lambda x, y: 4 <= x <= 43 and 9 <= y <= 12 + math.sin(x / 3.5) * 1.5, 'T').fill(lambda x, y: 4 <= x <= 43 and 9 <= y <= 10 + math.sin(x / 3.5) * 1.5, 't')
    for x, y in ((7, 14), (15, 16), (23, 13), (31, 16), (37, 13)):
        c.art(x - 1, y - 1, ['  K  ', ' KlK ', 'KlmdK', 'KvDvK', 'KKKKK'])
    c.h_line(12, 14, 17, 'm').h_line(20, 23, 18, 'm').h_line(29, 31, 18, 'm').art(35, 23, ['  *  ', ' **  ', 'dddd '])
    return c


def stall():
    """a box of the stable: a rail, a trough of hay and straw on the floor, five wide and four high; FIT"""
    c = Canvas(80, 64, FIT)
    c.rect(4, 14, 75, 61, 'Y').h_line(4, 75, 14, 'm')
    for x in range(5, 75):
        for y in range(16, 61):
            if (x * 7 + y * 13) % 17 < 2:
                c.h_line(x, min(x + 2, 74), y, 'y')
            elif (x * 5 + y * 11) % 29 == 0:
                c.h_line(x, min(x + 3, 74), y, 'm')
    for y in (3, 11):
        c.box(4, y, 75, y + 4, 'K', 'm').h_line(5, 74, y + 1, 'l')
    # the trough with hay
    c.box(10, 16, 44, 31, 'K', 'm').rect(11, 17, 43, 21, 'y').h_line(11, 43, 23, 'l').h_line(11, 43, 30, 'd').h_line(11, 43, 22, 'K').h_line(11, 43, 26, 'd')
    for x in range(12, 43, 3):
        c.dot(x, 15, 'Y').dot(x + 1, 14, 'y').dot(x + 1, 15, 'y').v_line(x, 18, 20, 'Y')
    c.box(52, 18, 68, 31, 'K', 'g').h_line(53, 67, 19, '*').rect(54, 21, 66, 23, 'G').h_line(53, 67, 30, 'G').v_line(67, 20, 30, 'G')
    for x in (0, 72):
        c.box(x, 0, x + 7, 62, 'K', 'm').v_line(x + 1, 1, 61, 'l').v_line(x + 6, 1, 61, 'd').h_line(x + 1, x + 6, 1, 'w')
    for y in (43, 52):
        c.box(7, y, 26, y + 4, 'K', 'm').h_line(8, 25, y + 1, 'l').box(53, y, 72, y + 4, 'K', 'm').h_line(54, 71, y + 1, 'l')
    for x in (24, 50):
        c.box(x, 38, x + 5, 62, 'K', 'm').v_line(x + 1, 39, 61, 'l').v_line(x + 4, 39, 61, 'd')
    return c


def straw_bale():
    c = Canvas(32, 32, FIT)
    block(c, 1, 5, 30, 28, 14, 'y', 'Y', 'm')
    for x in range(3, 29, 4):
        c.h_line(x, x + 1, 8 + x % 3, 'Y').v_line(x, 17 + x % 4, 20 + x % 4, 'l').v_line(x + 2, 22, 25, 'm')
    for x in (9, 22):
        c.v_line(x, 6, 27, 'R').v_line(x + 1, 6, 27, 'r')
    return c


def lamp():
    """the lamp of the lighthouse: ribbed glass with the light in it over an iron foot, and the stair that goes round to it; five wide, six
    high; GEAR"""
    c = Canvas(80, 96, GEAR)
    m = 39.5
    # the drum of stone with its steps
    c.fill(lambda x, y: abs(x - m) <= 27 and 58 <= y <= 84 + 7 * math.sqrt(max(0, 1 - ((x - m) / 27) ** 2)), 'K')
    c.fill(lambda x, y: abs(x - m) <= 26 and 58 <= y <= 83 + 7 * math.sqrt(max(0, 1 - ((x - m) / 26) ** 2)), lambda x, y: '*' if x < 22 else 'w' if x < 44 else 'g')
    for y in range(66, 92, 8):
        c.fill(lambda x, v: abs(x - m) <= 26 and v < 82 + 7 * math.sqrt(max(0, 1 - ((x - m) / 26) ** 2)) and v == int(y + 7 * math.sqrt(max(0, 1 - ((x - m) / 26) ** 2))), 'G')
    c.fill(ellipse(m, 58, 27, 8), 'K').fill(ellipse(m, 57.5, 26, 7), 'g').fill(ellipse(m, 56.5, 24, 5.6), 'w')
    for k in range(8):                         # the steps, from the floor on the left up to the right
        x, y = 5 + k * 7, 88 - k * 4 + round(5 * math.sin(math.pi * k / 7))
        c.box(x, y, x + 9, 94 - max(0, k - 4) * 2, 'K', 'o').rect(x + 1, y + 1, x + 8, y + 3, 'Y').h_line(x + 1, x + 8, y + 1, 'y')
    # the iron foot
    c.fill(lambda x, y: 46 <= y <= 58 and abs(x - m) <= 7 + (y - 46) * .7, 'K').fill(lambda x, y: 47 <= y <= 57 and abs(x - m) <= 6 + (y - 46) * .7, 'G')
    c.fill(lambda x, y: 47 <= y <= 57 and -5 - (y - 46) * .7 <= x - m <= -2, 'g')
    # the glass
    half = lambda y: 17 * math.sqrt(max(0, 1 - ((y - 27) / 24) ** 2)) + 3
    c.fill(lambda x, y: 6 <= y <= 48 and abs(x - m) <= half(y) + 1, 'K')
    c.fill(lambda x, y: 7 <= y <= 47 and abs(x - m) <= half(y), lambda x, y: 'b' if (y - 27) % 5 == 0 else 'c')
    c.fill(lambda x, y: 9 <= y <= 45 and abs(x - m) <= half(y) - 5 and (y - 27) % 5, 'w')
    c.fill(ellipse(m, 27, 13, 14), 'y').fill(ellipse(m, 27, 9, 10), '*')
    c.fill(lambda x, y: ellipse(m, 27, 13, 14)(x, y) and (y - 27) % 5 == 0 and abs(y - 27) > 3, 'Y')
    for x in (22, 39, 56):
        c.v_line(x, 8 if x == 39 else 16, 47 if x == 39 else 40, 'K') if x != 39 else None
    c.box(25, 1, 54, 7, 'K', 'G').h_line(26, 53, 2, 'g').box(25, 46, 54, 50, 'K', 'G').h_line(26, 53, 47, 'g').box(37, 0, 42, 2, 'K', 'r')
    return c


def corner(right, low, look='stone'):
    """the round of a round room: dark outside, a curved wall, two wide and two high; ROOM letters"""
    c = Canvas(32, 32, i.ROOM)
    cx, cy = (0 if right else 31), (0 if low else 31)
    far = lambda x, y: math.hypot(x - cx, y - cy)
    c.fill(lambda x, y: far(x, y) >= 31, 'D').fill(lambda x, y: 30 <= far(x, y) < 31, 'K')
    c.fill(lambda x, y: 26 <= far(x, y) < 30, '*').fill(lambda x, y: 25 <= far(x, y) < 26, 'v').fill(lambda x, y: 24 <= far(x, y) < 25, 'K')
    return c


def side(right):
    """the side of the round room between its corners: the same wall seen from above, one wide and two high; ROOM letters"""
    c = Canvas(16, 32, i.ROOM)
    c.v_line(0, 0, 31, 'K').rect(1, 0, 4, 31, '*').v_line(5, 0, 31, 'v').v_line(6, 0, 31, 'K')
    if right:
        c.px = c.px[:, ::-1].copy()
    return c


def scroll():
    """a long picture of a wave and a sun on paper, one wide; SEA"""
    c = Canvas(16, 32, SEA)
    c.box(2, 7, 13, 9, 'K', 'm').box(3, 9, 12, 28, 'K', '*').box(2, 28, 13, 30, 'K', 'm').fill(ellipse(8, 14, 2.4, 2.4), 'Y')
    return c.fill(lambda x, y: 4 <= x <= 11 and 20 + math.sin(x) <= y <= 27, 'b').fill(lambda x, y: 4 <= x <= 11 and 19 + math.sin(x) <= y < 20 + math.sin(x), 'c').h_line(4, 11, 24, 'T')


def make(general):
    del general
    r = i.room('gTileset_AlolaRoomsSea', {'boards': ('W', '.'), 'straw': ('P', '_'), 'stone': ('B', '-')}, ('fit', 'sea'))
    looks = ['boards', 'straw', 'stone']
    r.rug('r', 'plaited mat', 'mat', 'fit', FIT, i.woven('l', 'm', 'r', 'R'), {'l': 'm', 'm': 'd'})
    for look in looks:
        r.mat('fit', look, 'mat' if look == 'boards' else 'mat on ' + look)
    r.stairs('fit', ['boards', 'stone']), r.stairs('fit', ['boards', 'stone'], 'stairs down', up=False)
    i.common(r, looks, only=('window', 'sea window', 'stool'))
    i.common(r, ['boards', 'stone'], only=('stove', 'sink'))
    r.drawn('half a car', home.car(), 'gear', FREE3, ['boards'])
    b = home.board_on_beams()
    r.drawn('surfboard on the beams', b, 'sea', ('open',) * (b.h // 16), ['boards'], over=tuple(range(b.h // 16)), shade=False)
    r.drawn('surfboard on the wall', b, 'sea', WALL, ['boards'])
    b = home.tools_board()
    r.drawn('tools and bench', b, 'fit', AGAINST[-(b.h // 16):] if b.h < 48 else AGAINST, ['boards'])
    b = home.kitchen_beam()
    r.drawn('kitchen pole', b, 'fit', ('open',) * (b.h // 16), ['boards', 'stone'], over=tuple(range(b.h // 16)), shade=False)
    r.drawn('recipes', recipes(), 'fit', WALL, ['boards'])
    r.drawn('nets and floats', nets(), 'sea', WALL, ['boards', 'stone'])
    r.drawn('two small beds', bunk(), 'sea', ('low', 'floor', 'open', 'open'), ['boards', 'straw'], solid=[[1, 1]] * 4)
    r.drawn('bucket', bucket(), 'sea', ('open',), ['boards', 'stone'])
    r.drawn('map of the village', village(), 'sea', WALL, ['stone', 'straw'])
    r.drawn('stall', stall(), 'fit', ('low', 'floor', 'open', 'open'), ['boards'], solid=[[1] * 5, [1] * 5, [1, 0, 0, 0, 1], [1, 1, 0, 1, 1]])
    r.drawn('straw bale', straw_bale(), 'fit', FREE, ['boards'])
    r.drawn('lamp', lamp(), 'gear', ('open',) * 6, ['stone'], over=(0, 1), solid=[[0] * 5] * 2 + [[0, 1, 1, 1, 0]] * 2 + [[1] * 5] * 2)
    r.drawn('low table', i.low_table(3), 'fit', FREE, ['boards', 'straw', 'mat'])
    r.drawn('floor cushion', i.floor_cushion(), 'fit', ('open',), ['straw', 'boards', 'mat'], solid=[[0]])
    r.drawn('scroll', scroll(), 'sea', WALL, ['straw'])
    for name, right, low in (('round upper left', 0, 0), ('round upper right', 1, 0), ('round lower left', 0, 1), ('round lower right', 1, 1)):
        r.drawn(name, corner(right, low), 'stone', WALL if not low else ('open', 'open'), ['stone'], shade=False, solid=[[1, 1], [1, 1]])
    for name, right in (('round side left', 0), ('round side right', 1)):
        r.drawn(name, side(right), 'stone', ('open', 'open'), ['stone'], shade=False, solid=[[1], [1]])
    return r.s, ('Three looks: W . boards (garage, LANA, HAPU, the kitchen over the restaurant), P _ paper screens on straw mats (the house with the sea window), '
                 'B - whitewashed stone (lighthouse, village). r plaited mat. "half a car" 3x3 on the floor; "surfboard on the beams" 5x2 and "kitchen pole" 3x1 hang over the player, never in the two rows of the wall (there use "surfboard on the wall"): '
                 'the pole 2 or 3 rows below the wall. "stall" 5x4 and "two small beds" 2x4 begin on the wall\'s lower row (y 1); the stall is entered between its two short rails (columns 2, 3 '
                 'of its last row) and its straw is walked on: one row deep, room for a horse. "lamp" 5x6: its two first rows are walked behind. '
                 'Round room: "round upper left/right" 2x2 on the wall\'s two rows, "round lower left/right" in the two last rows, "round side left/right" 1x2 again and again between them.')
