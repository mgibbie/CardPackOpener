"""The streets of Hau'oli: shops under striped blinds, the mall, the city hall, the police station and what stands before them."""
import math

from canvas import Canvas
from parts import awning, GLASS_DOOR
from white import BIG_PANE, cooler, flat_roof, white_wall, WINDOW, write

SIGNS = {
    'shirt': ['  eee    eee  ', ' eeeee  eeeee ', 'eeeeeeeeeeeeee', 'eee*eeeeee*eee', 'ee eeeeeeee ee', '   eeeeeeee   ', '   e*eeee*e   ', '   ee*ee*ee   ', '   eeeeeeee   ', '   eeeeeeee   '],
    'comb': ['  KK     ee   ', ' K  K   eee   ', ' K  K  eee    ', '  KKKeeee     ', '    Keee      ', '  KKKeeee     ', ' K  K  eee    ', ' K  K   eee   ', '  KK     ee   ', '              '],
    'info': ['     eeee     ', '     eeee     ', '     eeee     ', '              ', '   eeeeee     ', '     eeee     ', '     eeee     ', '     eeee     ', '   eeeeeeee   ', '   eeeeeeee   '],
    'camera': ['    KKKKKK    ', ' KKKKvvvvKKKK ', ' KVVVKKKKVVeK ', ' KVVKgggGKVVK ', ' KVVKg*gGKVVK ', ' KVVKggGGKVVK ', ' KVVKgGGGKVVK ', ' KVVVKKKKVVVK ', ' KKKKKKKKKKKK ', '              '],
    'cup': [' eeeeeeeee    ', ' e*eeeeeeeee  ', ' e*eeeeeee ee ', ' e*eeeeeee  e ', ' e*eeeeeee ee ', ' e*eeeeeeeee  ', '  eeeeeee     ', '   eeeee      ', ' vvvvvvvvvv   ', '              '],
    'star': ['      ee      ', '      ee      ', '     eeee     ', ' eeeeeeeeeeee ', '  ee**ee**ee  ', '   eeeeeeee   ', '   eeeeeeee   ', '  eeeee eeee  ', '  eee    eee  ', '              ']}


def board(c, x, y, sign):
    """the board that tells what is sold, twenty wide and sixteen high"""
    c.box(x, y, x + 19, y + 15, 'K', '*').h_line(x + 1, x + 18, y + 14, 'v').art(x + 3, y + 3, SIGNS[sign])


def doughnut(c, cx, cy, r=12):
    """a malasada, rolled in sugar, as big as a cart wheel: it stands on the roof"""
    for y in range(int(cy - r), int(cy + r) + 1):
        for x in range(int(cx - r), int(cx + r) + 1):
            d = math.hypot(x - cx + .5, y - cy + .5)
            if d <= r:
                f = (x - cx) * .4 + (y - cy) * .9
                c.dot(x, y, 'K' if d > r - 1.1 else 'R' if f < -3.5 else 'q' if f < 5 else 'Q')
                if d < r - 2 and (x * 3 + y * 5) % 11 == 0 and f < 5:
                    c.dot(x, y, '*')
    x, y = cx - 5, cy - 2
    return c.art(int(x), int(y), [' KKKKKKKK ', 'KeeeeeeeeK', 'KeeeeeeeeK', ' KKeeeeKK ', '   KKKK   '])


def shop(sign, stripes='e*', wide=5, door=32, top='cooler'):
    """one floor, a blind over glass, a flat roof with its board; without a sign it is a villa"""
    c = Canvas(wide * 16, 80)
    m = c.w - 1
    y = flat_roof(c, 0, 9, m, 40, 6)
    white_wall(c, 2, y, m - 2, 79)
    for x in range(8, m - 15, 16):
        if x + 16 <= door or x >= door + 16:
            c.art(x, 61, BIG_PANE)
            c.v_line(x, 61, 73, 'K').v_line(x + 15, 61, 73, 'K')
    c.art(door, 64, GLASS_DOOR)
    awning(c, 5, 49, door - 3, stripes, 9)
    awning(c, door + 18, 49, m - 5, stripes, 9)
    c.box(door - 1, 50, door + 16, 63, 'K', 'e').h_line(door, door + 15, 51, '*').h_line(door, door + 15, 62, 'V')
    if top == 'cooler' and wide > 4:
        cooler(c, 7, 16)
        cooler(c, m - 21, 16)
    if sign == 'doughnut':
        doughnut(c, c.w // 2, 24, 15)
    elif sign:
        x = c.w // 2 - 10
        board(c, x, 26, sign)
        c.v_line(x + 3, 42, 45, 'K').v_line(x + 16, 42, 45, 'K')
    return c


def gabled(sign, stripes='e*'):
    """the same shop under a pitched roof, its gable to the street, a round window over the board; four wide and six high, the door in
    the second column. Its slopes rise one in one, so that few pieces draw them"""
    c = Canvas(64, 96)
    body = shop('', stripes, 4, 16, '')
    c.px[62:] = body.px[46:]
    c.rect(0, 62, 1, 66, 0).rect(62, 62, 63, 66, 0)
    c.rect(3, 46, 60, 61, 'W').v_line(2, 46, 61, 'K').v_line(61, 46, 61, 'K')
    for y in range(14, 46):
        for x in range(46 - y, 18 + y):
            if 0 <= x < 64:
                c.dot(x, y, 'V' if y % 8 == 7 else 'W')
    for x in range(32):                                     # the slopes, nine thick
        for k in range(10):
            y = 14 + 31 - x - 10 + k + 3
            for a in (x, 63 - x):
                c.dot(a, y, 'K' if k in (0, 9) else 'r' if k < 4 else 'R' if (x + 2 * k) % 8 > 1 or k > 6 else 'q')
    c.box(26, 25, 37, 31, 'K', 'g').v_line(31, 25, 31, 'K')
    c.box(3, 57, 60, 59, 'K', 'w').rect(4, 60, 59, 63, 'V')
    board(c, 22, 38, sign)
    return c


def mall():
    """the shopping mall: two storeys of glass between white towers, its name along the roof"""
    c = Canvas(144, 112)
    y = flat_roof(c, 8, 8, 135, 46, 6)
    white_wall(c, 10, y, 133, 111)
    for x in range(26, 114, 16):
        c.art(x, 58, BIG_PANE)
    c.rect(26, 72, 121, 76, 'W').h_line(26, 121, 72, '*').h_line(26, 121, 76, 'V')
    for x in (26, 42, 90, 106):
        c.art(x, 92, BIG_PANE).v_line(x, 92, 104, 'K')
    c.v_line(26, 58, 70, 'K').v_line(57, 92, 104, 'K').v_line(121, 58, 70, 'K')
    awning(c, 24, 80, 57, 'e*', 9)
    awning(c, 90, 80, 121, 'e*', 9)
    for x0 in (0, 120):                                     # the towers at the two corners
        c.box(x0, 20, x0 + 23, 111, 'K', 'W').box(x0 + 1, 21, x0 + 22, 33, 'r', 'R').box(x0 + 4, 24, x0 + 19, 31, 'q', 'q').h_line(x0 + 4, x0 + 19, 24, 'Q').h_line(x0, x0 + 23, 34, 'K')
        c.v_line(x0 + 1, 35, 110, '*').v_line(x0 + 2, 35, 110, 'w').rect(x0 + 21, 35, x0 + 22, 110, 'v')
        c.box(x0 + 6, 42, x0 + 17, 91, 'K', 'e').v_line(x0 + 7, 43, 90, '*').v_line(x0 + 16, 43, 90, 'V')
        for q in range(48, 88, 16):
            c.rect(x0 + 9, q, x0 + 15, q + 6, '*')
        c.h_line(x0, x0 + 23, 106, 'K').rect(x0 + 1, 107, x0 + 22, 110, 'R').h_line(x0, x0 + 23, 111, 'K')
    c.box(58, 78, 87, 95, 'K', 'e').h_line(59, 86, 79, '*').h_line(59, 86, 94, 'V')
    c.art(65, 82, SIGNS['shirt'], {'e': '*', '*': 'e'})
    c.art(56, 96, GLASS_DOOR).art(72, 96, GLASS_DOOR)
    c.box(42, 34, 103, 53, 'K', '*').h_line(43, 102, 52, 'v')
    write(c, 48, 38, 'MALL', 'e', 3)
    cooler(c, 31, 16)
    cooler(c, 98, 16)
    return c


def city_hall():
    """the city hall: white columns under a gable with the clock, a broad stair"""
    c = Canvas(112, 112)
    y = flat_roof(c, 0, 20, 111, 58, 6)
    white_wall(c, 2, y, 109, 111)
    for x in (6, 90):
        c.art(x, 73, WINDOW).art(x, 89, WINDOW)
    c.rect(26, 50, 85, 111, 'v').v_line(26, 50, 111, 'K').v_line(85, 50, 111, 'K')
    for k in range(17):                                     # the gable
        c.h_line(56 - 2 * k - 2, 55 + 2 * k + 2, 33 + k, 'W')
        c.rect(56 - 2 * k - 3, 33 + k, 56 - 2 * k - 2, 33 + k, 'K').rect(55 + 2 * k + 2, 33 + k, 55 + 2 * k + 3, 33 + k, 'K')
        c.rect(56 - 2 * k - 1, 33 + k, 56 - 2 * k + 1, 33 + k, '*').rect(55 + 2 * k - 1, 33 + k, 55 + 2 * k + 1, 33 + k, 'V')
    c.box(20, 50, 91, 57, 'K', 'w').h_line(21, 90, 51, '*').h_line(21, 90, 56, 'V')
    c.art(50, 36, ['   KKKKKK   ', '  K******K  ', ' K***K****K ', 'K****K*****K', 'K****K*****K', 'K****KKK***K', 'K**********K', ' K********K ', '  K******K  ', '   KKKKKK   '])
    c.rect(27, 58, 84, 61, 'V')
    for x in (28, 41, 64, 77):
        c.box(x, 58, x + 7, 103, 'K', 'w').v_line(x + 1, 59, 102, '*').v_line(x + 5, 59, 102, 'v').v_line(x + 6, 59, 102, 'V').box(x - 1, 58, x + 8, 61, 'K', '*').box(x - 1, 100, x + 8, 103, 'K', 'w')
    c.art(48, 88, GLASS_DOOR)
    c.box(47, 72, 64, 87, 'K', 'G').rect(48, 73, 55, 79, 'g').rect(57, 81, 63, 86, 'g').v_line(56, 73, 86, 'K')
    for k in range(4):
        c.rect(24 - k, 104 + 2 * k, 87 + k, 105 + 2 * k, 'w').h_line(24 - k, 87 + k, 104 + 2 * k, '*').h_line(24 - k, 87 + k, 105 + 2 * k, 'V').dot(24 - k, 105 + 2 * k, 'K').dot(87 + k, 105 + 2 * k, 'K').dot(24 - k, 104 + 2 * k, 'K').dot(87 + k, 104 + 2 * k, 'K')
    c.v_line(55, 2, 32, 'K').v_line(56, 2, 32, 'V')         # the flag over it
    c.box(57, 2, 74, 13, 'K', 'e').rect(58, 6, 73, 8, '*').h_line(58, 73, 12, 'V')
    return c


def police():
    """the police station: blue stripe, blue lamp, a word everyone can read"""
    c = Canvas(96, 80)
    y = flat_roof(c, 0, 9, 95, 38, 6)
    white_wall(c, 2, y, 93, 79)
    c.rect(3, 46, 92, 57, 'q').h_line(3, 92, 46, 'K').h_line(3, 92, 47, 'R').h_line(3, 92, 57, 'K')
    write(c, 26, 48, 'POLICE', '*', 2)
    for x in (6, 22, 58, 74):
        c.art(x, 61, WINDOW)
    c.art(40, 64, GLASS_DOOR).h_line(39, 56, 61, 'K').h_line(39, 56, 63, 'K').h_line(39, 56, 62, 'e')
    c.box(38, 20, 57, 35, 'K', '*').h_line(39, 56, 34, 'v').art(41, 23, SIGNS['star'])
    c.art(45, 12, [' KKKK ', 'KggGGK', 'KgGGGK', 'KgGGGK'])
    c.box(44, 16, 51, 19, 'K', 'V')
    cooler(c, 8, 16)
    cooler(c, 74, 16)
    return c


WHEEL = ['  KKKKK  ', ' KKKKKKK ', 'KKKVVVKKK', 'KKVwwvVKK', 'KKVwvvVKK', 'KKVvvvVKK', 'KKKVVVKKK', ' KKKKKKK ', '  KKKKK  ']


def car(kind='police'):
    """a car from the side, three wide and two high"""
    c = Canvas(48, 32)
    body = '*' if kind == 'police' else 'R'
    for k in range(9):                                      # the cabin
        a, b = 15 - k // 2, 33 + k // 2
        c.h_line(a, b, 6 + k, body).dot(a, 6 + k, 'K').dot(b, 6 + k, 'K')
    c.h_line(15, 33, 5, 'K').rect(16, 8, 23, 13, 'G').rect(16, 8, 20, 10, 'g').rect(26, 8, 33, 13, 'G').rect(26, 8, 30, 10, 'g').rect(24, 7, 25, 14, 'K')
    c.box(2, 14, 45, 25, 'K', body).h_line(3, 44, 15, 'w' if kind == 'police' else 'r').rect(3, 22, 44, 24, 'v' if kind == 'police' else 'q').dot(2, 14, ' ').dot(45, 14, ' ')
    if kind == 'police':
        c.rect(3, 18, 44, 21, 'q').h_line(3, 44, 18, 'R').box(20, 2, 28, 5, 'K', 'e').rect(25, 3, 27, 4, 'g')
    c.v_line(24, 15, 24, 'K').rect(27, 17, 29, 17, 'K').rect(43, 16, 44, 18, 'r').rect(3, 16, 4, 18, 'e')
    c.h_line(4, 44, 26, 'K').h_line(3, 46, 29, 'V').h_line(4, 45, 30, 'V')
    for x in (11, 37):
        c.art(x - 4, 21, WHEEL)
    return c


def zebra(across=True):
    """white bars over a road, one tile; across: one walks over it from east to west"""
    from coast import FLOOR
    c = Canvas(16, 16, FLOOR)
    for k in (1, 9):
        c.rect(k, 0, k + 4, 15, '*').v_line(k + 5, 0, 15, 'g') if across else c.rect(0, k, 15, k + 4, '*').h_line(0, 15, k + 5, 'g')
    return c


def cafe():
    """the cafe that leans on the side of the Centre: red roof like it, a counter window with stools"""
    c = Canvas(48, 64)
    y = flat_roof(c, 0, 9, 47, 30, 5)
    white_wall(c, 1, y, 46, 63)
    awning(c, 2, 36, 45, 'e*', 8)
    c.box(4, 47, 43, 54, 'K', 'G').rect(5, 47, 12, 53, 'g').rect(22, 47, 28, 53, 'g').h_line(4, 43, 47, 'K')
    c.box(2, 54, 45, 58, 'K', 't').h_line(3, 44, 57, 'T')
    for x in (7, 21, 35):
        c.box(x, 58, x + 6, 60, 'K', 'e').rect(x + 2, 61, x + 4, 62, 'V')
    board(c, 14, 14, 'cup')
    return c
