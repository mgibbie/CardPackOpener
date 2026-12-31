"""Heahea, Hano and Royal Avenue: the hotel tower, blocks of glass, the laboratory, marble and pools, the great dome."""
import math

from canvas import Canvas
from grounds import cut_corner, depth, N, W, E
from parts import GLASS_DOOR
from white import BIG_PANE, cooler, flat_roof, panels, white_wall, WINDOW, write

LAGOON = '3c4668 fffcf4 f6ecda e2d2ba bca890 8c7c7c b4f4ec 64d4d8 38a8c0 2c7c9c f8dc88 d8a850 c89868 8c5c44 f08c98'.split()
LAGOONS = {' ': 0, **{ch: n + 1 for n, ch in enumerate('KabcdeABCDyYtTr')}}
DOME = '2c2c44 9c98c8 6c689c 4c4878 343054 fffcf4 e8e4e0 c8c4cc 9490a4 b4ecf4 5cb0dc f8d058 d89838 fffcff e4486c'.split()
FLOOR16 = [                    # one floor of an office block: glass between pale posts
    'wwwwwwwwwwwwwwwv', 'KKKKKKKKKKKKKKKK', 'wKggggGKggggGGKv', 'wKgggGGKgggGGgKv', 'wKggGGgKggGGggKv', 'wKgGGggKgGGgggKv', 'wKGGgggKGGggggKv', 'wKGggggKGgggggKv',
    'wKGGGGGKGGGGGGKv', 'wKKKKKKKKKKKKKKv', '****************', 'WWWWWWWWWWWWWWWW', 'WWWWWWWWWWWWWWWW', 'vvvvvvvvvvvvvvvv', 'VVVVVVVVVVVVVVVV', 'KKKKKKKKKKKKKKKK']
BALCONY = [                    # one floor of the hotel: a window with its balcony
    'VVVVVVVVVVVVVVVV', 'vvvvvvvvvvvvvvvv', 'WWKKKKKKKKKKKKWW', 'WWKgggGKKgggGKWW', 'WWKggGGKKggGGKWW', 'WWKgGGgKKgGGgKWW', 'KKKKKKKKKKKKKKKK', 'rrrrrrrrrrrrrrrr',
    'KRRKRRKRRKRRKRRK', 'KRRKRRKRRKRRKRRK', 'KqRKqRKqRKqRKqRK', 'KKKKKKKKKKKKKKKK', '****************', 'wwwwwwwwwwwwwwww', 'KKKKKKKKKKKKKKKK', 'QQQQQQQQQQQQQQQQ']


def storeys(c, x0, y, x1, count, motif):
    for f in range(count):
        for x in range(x0, x1 + 1):
            for j in range(16):
                c.dot(x, y + f * 16 + j, motif[j][(x - x0) % 16])
    return c.v_line(x0 - 1, y, y + count * 16 - 1, 'K').v_line(x1 + 1, y, y + count * 16 - 1, 'K')


def lobby(c, x0, x1, foot, door, wide=1):
    """a ground floor of glass with a hood over its doors"""
    for x in range(x0, x1 + 1):
        for j in range(13):
            c.dot(x, foot - 18 + j, BIG_PANE[j][(x - x0) % 16])
    c.rect(x0, foot - 24, x1, foot - 19, 'w').h_line(x0, x1, foot - 24, 'K').h_line(x0, x1, foot - 23, '*').h_line(x0, x1, foot - 19, 'V')
    c.rect(x0, foot - 5, x1, foot, 'v').h_line(x0, x1, foot - 5, 'w').h_line(x0, x1, foot, 'K').v_line(x0 - 1, foot - 24, foot, 'K').v_line(x1 + 1, foot - 24, foot, 'K')
    if door is None:                                        # a house one sees the back of
        return c
    for k in range(wide):
        c.art(door + 16 * k, foot - 15, GLASS_DOOR)
    a, b = door - 6, door + 16 * wide + 5
    return c.box(a, foot - 24, b, foot - 16, 'K', 'R').h_line(a + 1, b - 1, foot - 23, 'r').h_line(a + 1, b - 1, foot - 17, 'q').v_line(a + 1, foot - 15, foot, 'K').v_line(b - 1, foot - 15, foot, 'K')


def office(wide=5, floors=3, door=32, top='cooler', motif=None):
    """a block of glass and white bands under a flat roof"""
    c = Canvas(wide * 16, 48 + floors * 16 + 16)
    m = c.w - 1
    y = flat_roof(c, 0, 0, m, 33, 6)
    storeys(c, 8, y, m - 8, floors, motif or FLOOR16)
    lobby(c, 8, m - 8, c.h - 1, door)
    if top == 'cooler':
        cooler(c, 14, 12)
        cooler(c, m - 27, 12)
    elif top == 'panels':
        panels(c, m // 2 - 13, 12)
    elif top:
        w = {'GAME': 34, 'LAB': 24}[top]
        c.box(m // 2 - w // 2 - 3, 8, m // 2 + w // 2 + 4, 23, 'K', 'e').box(m // 2 - w // 2 - 1, 10, m // 2 + w // 2 + 2, 21, 'K', '*')
        write(c, m // 2 - w // 2 + 1, 12, top, 'Q', 2)
    return c


def hotel():
    """Heahea's hotel by the lagoon: a white tower with yellow balconies, wings on both sides, seven wide and eleven high"""
    c = Canvas(112, 176)
    y = flat_roof(c, 16, 8, 95, 36, 6)
    storeys(c, 24, y, 87, 6, BALCONY)
    for x in (16, 88):                                      # the two pale posts of the tower
        c.box(x, y, x + 7, y + 96, 'K', 'W').v_line(x + 1, y, y + 95, 'w').v_line(x + 6, y, y + 95, 'v')
    c.box(30, 12, 81, 29, 'K', 'e').box(32, 14, 79, 27, 'K', '*')
    write(c, 36, 17, 'HOTEL', 'Q', 2)
    y = y + 6 * 16 - 8                                      # the ground floor is wider
    c.box(0, y, 111, y + 11, 'K', 'R').rect(1, y + 1, 110, y + 2, 'r').rect(1, y + 8, 110, y + 10, 'q')
    c.rect(0, y + 11, 111, 175, 'v')
    lobby(c, 1, 110, 175, 40, 2)
    return c


def laboratory():
    """the laboratory that studies other spaces: a white drum with a ring round it, dishes on top; seven wide and seven high"""
    c = Canvas(112, 112)
    y = flat_roof(c, 0, 30, 111, 62, 6)
    c.box(7, y, 104, 111, 'K', 'v')
    storeys(c, 8, y, 103, 1, FLOOR16)
    lobby(c, 8, 103, 111, 48)
    c.fill(lambda x, y: ((x - 55.5) / 30) ** 2 + ((y - 40) / 27) ** 2 < 1 and y < 48, lambda x, y: '*' if x < 40 else 'W' if x < 62 else 'w' if x < 72 else 'v' if x < 80 else 'V', (20, 8, 92, 48)).outline('K', box=(20, 8, 92, 48))
    for x in range(26, 86):                                 # a band of glass
        if c.get(x, 33) not in (0, 'K'):
            c.rect(x, 32, x, 38, 'G' if (x - 24) % 12 < 5 else 'g')
    c.h_line(27, 84, 31, 'K').h_line(27, 84, 39, 'K')
    for a in range(720):                                    # the ring
        t = math.radians(a / 2)
        x, yy = 55.5 + 40 * math.cos(t), 24 + 9 * math.sin(t)
        if math.sin(t) > -0.35 or abs(math.cos(t)) > 0.72:
            for k, v in ((0, 'K'), (1, 'r'), (2, 'R'), (3, 'R'), (4, 'q'), (5, 'K')):
                c.dot(round(x), round(yy) + k, v)
    c.v_line(55, 1, 12, 'K').v_line(56, 1, 12, 'V').box(53, 0, 58, 4, 'K', 'e')
    return c


def marble(x, y):
    """polished slabs with a small dark stone at the corners"""
    a, b = x % 16, y % 16
    if min(a, 15 - a) + min(b, 15 - b) < 2:
        return 'd'
    if a == 15 or b == 15:
        return 'c'
    return 'a' if (a + b) in (12, 13) and 4 < a < 11 else 'b'


def pool(x, y, near):
    """a bathing pool: a marble rim, the far wall's tiles under water, light on the water"""
    if cut_corner(x, y, near, 3):
        return None
    d, side = depth(x, y, near)
    if d < 4:
        return ('d', 'a', 'a', 'c')[d]
    if not near & N and y < 10:
        return 'K' if y == 4 else 'C' if y < 9 and x % 4 else 'D'
    if d == 4:
        return 'C'
    s = (x % 16, y % 16)
    return 'A' if s in ((3, 5), (4, 4), (5, 4), (6, 5), (7, 6), (8, 6), (9, 5), (11, 12), (12, 11), (13, 11), (14, 12), (0, 13), (1, 13), (2, 12)) else 'B'


def villa():
    """a white villa on stilts over the water, five wide and five high (LAGOON letters)"""
    c = Canvas(80, 80, LAGOONS)
    c.box(6, 58, 73, 79, 'K', 'D')
    for x in (8, 26, 44, 66):
        c.box(x, 58, x + 5, 79, 'K', 't').v_line(x + 4, 59, 78, 'T')
    for k in range(27):                                     # a broad straw-yellow roof
        a, b = max(2, 22 - k), min(77, 57 + k)
        for x in range(a, b + 1):
            c.dot(x, 5 + k, 'K' if x in (a, b) or k == 0 else 'Y' if k % 6 == 5 or (x * 3 + k // 6 * 5) % 11 == 0 else 'y')
    c.rect(1, 32, 78, 34, 'Y').h_line(1, 78, 31, 'K').h_line(1, 78, 35, 'K').v_line(1, 31, 35, 'K').v_line(78, 31, 35, 'K')
    c.box(7, 35, 72, 58, 'K', 'b').rect(8, 36, 71, 38, 'c').rect(68, 38, 71, 57, 'c').v_line(8, 36, 57, 'a')
    for x in (12, 52):
        c.box(x, 41, x + 13, 52, 'K', 'B').h_line(x + 1, x + 6, 42, 'A').h_line(x + 1, x + 4, 43, 'A').v_line(x + 7, 42, 51, 'K').h_line(x + 1, x + 12, 51, 'C').h_line(x, x + 13, 53, 'a')
    c.box(32, 40, 47, 58, 'K', 't').box(35, 43, 44, 50, 'K', 'B').h_line(36, 40, 44, 'A').v_line(33, 41, 57, 'T').dot(44, 54, 'y')
    c.box(2, 56, 77, 63, 'K', 't').h_line(3, 76, 57, 'y').h_line(3, 76, 62, 'T')
    c.rect(33, 56, 46, 79, 't').v_line(32, 57, 79, 'K').v_line(47, 57, 79, 'K')
    for y in (61, 65, 69, 73, 77):
        c.h_line(33, 46, y, 'T').h_line(33, 46, y + 1, 'y')
    return c


def grand_hotel():
    """the resort's front: cream marble, a long colonnade, a glass dome in the middle; eleven wide and eight high"""
    c = Canvas(176, 128, LAGOONS)
    m, h = 175, 87
    c.box(0, 48, m, 68, 'K', 'b').box(3, 51, m - 3, 63, 'd', 'c').h_line(1, m - 1, 49, 'a').rect(1, 64, m - 1, 67, 'a').h_line(1, m - 1, 67, 'c')
    c.box(3, 69, m - 3, 127, 'K', 'b').rect(4, 69, m - 4, 72, 'c')
    for x in range(8, 160, 16):                             # windows of two floors between pillars
        if not 72 <= x < 104:
            for y in (76, 100):
                c.box(x + 3, y + 2, x + 12, y + 15, 'K', 'B').h_line(x + 5, x + 10, y + 1, 'K').h_line(x + 5, x + 10, y + 2, 'A').rect(x + 4, y + 3, x + 7, y + 6, 'A').v_line(x + 8, y + 2, y + 15, 'K').h_line(x + 2, x + 13, y + 16, 'a')
            c.rect(x, 73, x + 1, 126, 'a').v_line(x + 2, 73, 126, 'd')
    c.box(1, 96, m - 1, 99, 'K', 'a')
    c.box(1, 121, m - 1, 127, 'K', 'c').h_line(2, m - 2, 122, 'a')
    # the dome of glass on its drum
    c.fill(lambda x, y: ((x - 87.5) / 34) ** 2 + ((y - 44) / 38) ** 2 < 1 and y < 44, lambda x, y: 'K' if int(12 * math.asin(max(-1, min(1, (x - 87.5) / 34.01 / math.sqrt(max(.02, 1 - ((y - 44) / 38) ** 2))))) / math.pi + 60) != int(12 * math.asin(max(-1, min(1, (x - 86.5) / 34.01 / math.sqrt(max(.02, 1 - ((y - 44) / 38) ** 2))))) / math.pi + 60) or y in (18, 31) else 'A' if x < 76 else 'B' if x < 104 else 'C', (52, 4, 124, 44)).outline('K', box=(52, 4, 124, 44))
    c.box(84, 0, 91, 7, 'K', 'y').v_line(90, 1, 6, 'Y')
    c.box(48, 43, 127, 55, 'K', 'a').rect(49, 50, 126, 54, 'c').h_line(49, 126, 47, 'y')
    c.box(56, 55, 119, 127, 'K', 'b').rect(57, 56, 118, 59, 'c')
    c.box(72, 72, 103, 111, 'K', 'B').rect(73, 73, 82, 82, 'A').rect(83, 83, 90, 92, 'A').v_line(80, 73, 110, 'K').v_line(95, 73, 110, 'K').h_line(73, 102, 92, 'K')
    for x in (58, 106):                                     # a pair of tall pillars at each side
        for k in (0, 7):
            c.box(x + k - 1, 62, x + k + 5, 126, 'K', 'a').v_line(x + k + 3, 63, 125, 'c').v_line(x + k + 4, 63, 125, 'd')
        c.box(x - 2, 60, x + 13, 64, 'K', 'y').box(x - 2, 121, x + 13, 127, 'K', 'c')
    for x in (72, 88):
        c.box(x, 112, x + 15, 127, 'K', 'y').box(x + 2, 114, x + 13, 127, 'K', 'B').h_line(x + 3, x + 7, 115, 'A').h_line(x + 3, x + 6, 116, 'A').v_line(x + (12 if x == 72 else 3), 118, 122, 'y')
    return c


def planter(wide=1):
    """a box of pale stone with a strip of flowers; a palm stands in the wide one (LAGOON letters)"""
    c = Canvas(wide * 16, 16, LAGOONS)
    m = c.w - 1
    c.box(0, 4, m, 14, 'K', 'b').h_line(1, m - 1, 5, 'a').h_line(1, m - 1, 13, 'c').rect(m - 2, 6, m - 1, 13, 'c').h_line(1, m, 15, 'e')
    for x in range(2, m - 1, 3):
        c.box(x, 2 + x % 2, x + 1, 3 + x % 2, 'r', 'r').dot(x, 2 + x % 2, 'a')
    return c


def bunker():
    """a hollow of sand in the green, three wide and two high (letters of resort.GREENS)"""
    c = Canvas(48, 32, {'K': 1, 'S': 7, 's': 8, 'q': 9, 'Q': 10, 'o': 11, 'm': 14, 'M': 15})

    def blob(grow):
        return lambda x, y: min(((x - cx) / (rx + grow)) ** 2 + ((y - cy) / (ry + grow)) ** 2 for cx, cy, rx, ry in ((16, 13, 13, 9), (31, 18, 14, 10))) < 1
    c.fill(blob(1.6), 'M').fill(blob(0), 's')
    for y in range(32):
        for x in range(48):
            if blob(0)(x, y):
                if not blob(0)(x, y - 3):
                    c.dot(x, y, 'o' if not blob(0)(x, y - 1) else 'Q')
                elif not blob(0)(x, y - 6):
                    c.dot(x, y, 'q')
                elif not blob(0)(x, y + 2):
                    c.dot(x, y, 'S')
                elif (x + 2 * y) % 9 == 0 and y % 3:
                    c.dot(x, y, 'q')
    return c


def golf_flag():
    c = Canvas(16, 32, LAGOONS)
    c.v_line(6, 3, 28, 'K').v_line(7, 3, 28, 'a')
    for k in range(5):
        c.h_line(8, 14 - k, 3 + k, 'r').dot(15 - k, 3 + k, 'K').h_line(8, 13 - k, 12 - k, 'r').dot(14 - k, 12 - k, 'K')
    return c.box(3, 28, 11, 30, 'K', 'D')


def shade(pair='ra'):
    """a pool side umbrella with two loungers, three wide and three high (LAGOON letters)"""
    c = Canvas(48, 48, LAGOONS)
    for x in (4, 32):
        c.box(x, 24, x + 11, 44, 'K', 'C').rect(x + 1, 25, x + 10, 29, 'a').h_line(x + 1, x + 10, 30, 'K').rect(x + 1, 31, x + 2, 43, 'A').v_line(x + 5, 31, 43, 'D').v_line(x + 8, 31, 43, 'D').h_line(x + 1, x + 10, 43, 'D')
        c.box(x, 45, x + 2, 46, 'K').box(x + 9, 45, x + 11, 46, 'K')
    c.rect(22, 18, 24, 44, 'K').v_line(23, 18, 43, 'c')
    c.fill(lambda x, y: ((x - 23.5) / 21) ** 2 + ((y - 19) / 17) ** 2 < 1 and y < 20, lambda x, y: pair[int((x - 23.5) / max(3, 21 * math.sqrt(max(.03, 1 - ((y - 19) / 17) ** 2))) * 3.5 + 10) % 2], (1, 1, 46, 20)).outline('K', box=(1, 0, 46, 21))
    return c.box(20, 43, 26, 46, 'K', 'd')


def dome():
    """the Battle Royal Dome: a huge dark dome with ribs and a crown of lamps, a flight of steps; eleven wide and nine high (HOUSE letters, DOME)"""
    c = Canvas(176, 144)
    top, base, rx, ry = 6, 78, 84, 72
    for y in range(top, base):
        k = math.sqrt(max(.002, 1 - ((base - y) / ry) ** 2))
        for x in range(176):
            u = (x - 87.5) / (rx * k)
            if abs(u) >= 1:
                continue
            a = math.asin(u) / math.pi * 10 + 5
            rib = abs(a - round(a)) * rx * k * .3 < 1.1
            c.dot(x, y, 'K' if rib or y in (30, 54) else 'r' if a < 2.9 and y < 60 and a > 1.2 else 'q' if a < 6.4 else 'Q')
            if y in (31, 55) and not rib:
                c.dot(x, y, 'R' if a < 6.4 else 'q')
    c.outline('K', box=(0, 2, 175, base))
    c.box(72, 0, 103, 11, 'K', 'e').rect(73, 1, 102, 2, '*').rect(73, 9, 102, 10, 'V')
    for x in range(76, 101, 6):
        c.box(x, 4, x + 2, 6, 'V', '*')
    c.box(0, base - 2, 175, base + 13, 'K', 'W').h_line(1, 174, base - 1, 'w').rect(1, base + 10, 174, base + 12, 'v')
    for x in range(4, 172, 8):
        c.box(x, base + 2, x + 4, base + 7, 'K', 'e').dot(x + 1, base + 3, '*').dot(x + 2, base + 3, '*')
    c.box(3, base + 13, 172, 143, 'K', 'v').rect(4, base + 14, 171, base + 16, 'V')
    for x in (8, 24, 136, 152):
        c.box(x, 98, x + 15, 131, 'K', 'q').rect(x + 1, 99, x + 7, 130, 'R').rect(x + 1, 99, x + 3, 130, 'r').box(x + 5, 108, x + 10, 119, 'K', 'e')
    c.box(48, 90, 127, 143, 'K', 'W').rect(49, 91, 126, 93, 'w')
    c.box(52, 95, 123, 108, 'K', 'Q')
    write(c, 57, 98, 'ROYAL', 'e', 2)
    write(c, 97, 98, 'DOME', '*', 1)
    for x in (52, 116):                                     # torches on pillars
        c.box(x, 109, x + 7, 143, 'K', 'w').v_line(x + 6, 110, 142, 'V').v_line(x + 1, 110, 142, '*')
    c.box(60, 109, 115, 131, 'K', 'Q')
    for x in (64, 80, 96):
        c.box(x, 112, x + 15, 128, 'K', 'e').box(x + 2, 114, x + 13, 128, 'K', 'G').rect(x + 3, 115, x + 7, 120, 'g').v_line(x + 7, 114, 127, 'K')
    for k in range(5):
        y = 129 + 3 * k
        c.rect(60, y, 115, y + 2, 'w').h_line(60, 115, y, '*').h_line(60, 115, y + 2, 'V')
    return c.v_line(59, 129, 143, 'K').v_line(116, 129, 143, 'K')


def megamart(wide=9):
    """the discount supermarket: a long low hall, a big board, glass along the front"""
    c = Canvas(wide * 16, 112)
    m = c.w - 1
    y = flat_roof(c, 0, 8, m, 52, 6)
    white_wall(c, 0, y, m, 111, False)
    c.rect(1, y + 3, m - 1, y + 12, 'R').h_line(1, m - 1, y + 3, 'r').h_line(1, m - 1, y + 12, 'q').h_line(1, m - 1, y + 13, 'K')
    lobby(c, 8, m - 8, 111, m // 2 - 15, 2)
    c.box(m // 2 - 48, 26, m // 2 + 49, 51, 'K', 'e').box(m // 2 - 46, 28, m // 2 + 47, 49, 'K', '*')
    write(c, m // 2 - 35, 31, 'MEGAMART', 'Q', 2)
    c.rect(m // 2 - 40, 43, m // 2 + 41, 45, 'R')
    for x in (10, m - 24):
        cooler(c, x, 14)
    return c


BED = '3c4058 f8f4ec dcd8d4 a8a8b8 70748c 8cd46c 4ca454 2c7850 ffd0e0 f890b0 d85888 b4ecf8 60c0e4 3888c0 f8dc60'.split()
BEDS = {' ': 0, **{ch: n + 1 for n, ch in enumerate('KabcdlgGrRqABCy')}}


def flower_bed():
    """a round bed of pink flowers behind a stone rim, a fountain in the middle; six wide and five high (BED letters)"""
    c = Canvas(96, 80, BEDS)

    def ring(cx, cy, rx, ry):
        return lambda x, y: ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1
    c.fill(ring(47.5, 44, 47, 35), lambda x, y: 'c' if y > 60 else 'b').outline('K', box=(0, 0, 95, 79))
    c.fill(ring(47.5, 40, 46, 34), 'a').fill(ring(47.5, 40, 43, 31), 'K').fill(ring(47.5, 40.5, 42, 30), 'g')
    inside = ring(47.5, 40.5, 40, 28)
    for j, y in enumerate(range(12, 70, 5)):
        for x in range(4 + j % 2 * 4, 92, 8):
            if inside(x, y) and inside(x + 3, y + 3):
                c.art(x, y, [' RR ', 'RryR', 'qRRR', ' qqG'])
                c.dot(x + 5, y + 1, 'l').dot(x + 6, y, 'l').dot(x + 4, y + 4, 'G').dot(x + 5, y + 4, 'G')
    c.fill(ring(47.5, 44, 21, 15), 'K').fill(ring(47.5, 43.5, 20, 14), 'a').fill(ring(47.5, 42.5, 17, 11), 'K').fill(ring(47.5, 43, 16, 10), lambda x, y: 'C' if y < 36 else 'A' if (x + 2 * y) % 13 < 3 and y % 3 == 0 else 'B')
    c.fill(ring(47.5, 56, 20, 5), lambda x, y: 'c' if y > 55 and c.get(x, y) == 'a' else c.get(x, y))
    c.box(43, 26, 52, 46, 'K', 'b').v_line(44, 27, 45, 'a').v_line(51, 27, 45, 'c').box(37, 24, 58, 29, 'K', 'a').h_line(38, 57, 28, 'c')
    for x, y0, y1 in ((47, 10, 23), (48, 10, 23), (44, 13, 22), (51, 13, 22), (41, 17, 25), (54, 17, 25), (39, 21, 38), (56, 21, 38)):
        c.v_line(x, y0, y1, 'A' if x % 2 else 'B')
    c.h_line(45, 50, 11, 'A').h_line(46, 49, 9, 'a').h_line(42, 44, 15, 'a').h_line(51, 53, 15, 'a')
    return c.h_line(36, 41, 39, 'a').h_line(54, 59, 39, 'a').mirror()


def bay(n):
    """a space of the car park: white lines on the asphalt (FLOOR letters)"""
    from coast import FLOOR
    c = Canvas(16, 32, FLOOR)
    c.rect(0, 2, 1, 31, 'a').rect(0, 0, 15, 1, 'a')
    return c


def seat():
    """a wooden bench, two wide (HOUSE letters)"""
    c = Canvas(32, 16)
    for y in (2, 7):
        c.box(1, y, 30, y + 4, 'K', 't').h_line(2, 29, y + 1, 'w').h_line(2, 29, y + 3, 'T')
    for x in (4, 26):
        c.box(x, 12, x + 2, 14, 'K', 'V')
    return c


def trolley():
    """a shopping trolley"""
    c = Canvas(16, 16)
    c.box(3, 4, 13, 10, 'K', 'v')
    for x in (5, 7, 9, 11):
        c.v_line(x, 5, 9, '*')
    return c.h_line(0, 3, 3, 'R').dot(0, 2, 'K').h_line(4, 13, 12, 'K').box(4, 13, 5, 14, 'K').box(11, 13, 12, 14, 'K').v_line(13, 10, 12, 'K')
