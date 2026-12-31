"""Ships people live in, built and painted like creatures of the sea: Seafolk Village."""
import math

from canvas import Canvas, HOUSE

_REST = 'ecd8b0 f8ecd0 ccb080 96785c'
EEL = ('283048 7cc4e0 4a90c0 34689c 284878 %s a8e4f0 2c4468 b07c50 744838 ffffff f49880' % _REST).split()
STEEL = ('2c3040 d4dce0 a4b0bc 78869a 566078 %s a8e4f0 2c4468 b07c50 744838 ffffff e8c050' % _REST).split()
CARP = ('2a2c4c 90a8e8 5c78cc 4458a4 30407c %s a8e4f0 2c4468 b07c50 744838 ffffff f8d040' % _REST).split()
SHELL = ('402838 fca898 ec6458 c03c48 842c40 %s a8e4f0 2c4468 b07c50 744838 ffffff f8d040' % _REST).split()
PORTHOLE = ['  KKKK  ', ' KttttK ', 'KtggGGtK', 'KtgGGGtK', 'KtGGGGtK', 'KtGGGGtK', ' KttttK ', '  KKKK  ']
SHIP_DOOR = ['  KKKKKKKKKKKK  ', ' KttttttttttttK ', 'KttKKKKKKKKKKttK', 'KtKTttTttTttTKtK', 'KtKTtKKKKKKtTKtK', 'KtKTtKggGGKtTKtK', 'KtKTtKgGGGKtTKtK', 'KtKTtKKKKKKtTKtK', 'KtKTttTttTttTKtK', 'KtKTttTttTt*TKtK', 'KtKTttTttTttTKtK', 'KtKTttTttTttTKtK', 'KtKTttTttTttTKtK', 'KtKTttTttTttTKtK', 'KKKKKKKKKKKKKKKK', 'KwwwwwwwwwwwwwwK']


def eye(c, x, y, r=5):
    c.fill(lambda a, b: (a - x) ** 2 + (b - y) ** 2 <= r * r + 1, lambda a, b: 'K' if (a - x) ** 2 + (b - y) ** 2 > (r - 1) ** 2 else '*', (x - r - 1, y - r - 1, x + r + 1, y + r + 1))
    return c.rect(x - 2, y - 1, x, y + 2, 'K').dot(x - 2, y - 1, '*')


def ship(kind='eel', wide=9, door=4):
    """`wide` tiles long and six high; its door is in the hull at the foot, over the pier it lies at"""
    c = Canvas(wide * 16, 96)
    m, water = c.w - 1, 89

    def deck(x):                                             # the line of the deck: up at the head, up at the tail
        a = max(0, (40 - x) / 40)
        b = max(0, (x - (m - 34)) / 34)
        return round(58 - {'eel': 24, 'steel': 30, 'carp': 22, 'shell': 14}[kind] * a ** 1.4 - 20 * b ** 2)

    def keel(x):
        a = max(0, (18 - x) / 18)
        b = max(0, (x - (m - 26)) / 26)
        return round(water - {'eel': 26, 'steel': 18, 'carp': 16, 'shell': 22}[kind] * a ** 2 - 30 * b ** 1.6)
    # the cabin
    x0, x1 = 44, m - 34
    c.box(x0, 30, x1, 62, 'K', 'w')
    for y in range(34, 60, 5):
        c.h_line(x0 + 1, x1 - 1, y, 'v')
    c.v_line(x0 + 1, 31, 60, 'W').rect(x1 - 3, 31, x1 - 1, 60, 'v')
    for k in range(17):                                      # a round roof of planks
        lean = round(8 * (k / 16) ** 2)
        c.h_line(x0 - 4 + (8 - lean), x1 + 4 - (8 - lean), 14 + k, 'r' if k < 3 else 'q' if k % 5 == 4 else 'R' if k < 13 else 'q').dot(x0 - 5 + (8 - lean), 14 + k, 'K').dot(x1 + 5 - (8 - lean), 14 + k, 'K')
    c.h_line(x0 + 4, x1 - 4, 13, 'K').h_line(x0 - 4, x1 + 4, 31, 'K').h_line(x0 - 3, x1 + 3, 30, 'Q').h_line(x0 + 1, x1 - 1, 32, 'V')
    for x in range(x0 + 6, x1 - 9, 16):
        c.art(x, 37, PORTHOLE)
    c.box(x1 - 14, 2, x1 - 8, 14, 'K', 'V').rect(x1 - 13, 3, x1 - 12, 13, 'v').box(x1 - 16, 1, x1 - 6, 4, 'K', 'T')   # the stove's pipe
    # the hull
    for x in range(1, m):
        top, low = deck(x), keel(x)
        for y in range(top, low + 1):
            d = y - top
            belly = y > (low - 9 if kind != 'steel' else 200)
            v = 'K' if d in (0, 4) or y == low else 't' if d == 1 else 'T' if d < 4 else 'w' if belly and low - y > 3 else 'v' if belly else 'r' if d < 8 else 'R' if y < low - 14 else 'q'
            c.dot(x, y, v)
    c.outline('K')
    if kind == 'eel':
        for x, y, r in ((52, 72, 2), (62, 68, 1), (92, 73, 2), (104, 68, 2), (114, 72, 1), (30, 70, 2), (40, 66, 1), (122, 66, 1)):
            c.fill(lambda a, b: (a - x) ** 2 + (b - y) ** 2 <= r * r + 1, 'e', (x - 3, y - 3, x + 3, y + 3))
        c.fill(lambda x, y: c.px[y, x] and 61 + (26 - x) * .1 < y < 61 + (30 - x) * .55, 'K', (0, 52, 29, 84))                    # an open jaw
        for x in range(4, 26, 5):
            c.art(x, 64, ['***', '***', ' * ']).art(x + 2, 71 - max(0, x - 8) // 4, [' * ', '***'])
        eye(c, 18, 51)
        c.fill(lambda x, y: abs(y - 42) < (x - m + 16) * .8, 'e', (m - 16, 26, m - 3, 58)).fill(lambda x, y: abs(y - 42) < (x - m + 10) * .5, 'R', (m - 10, 30, m - 3, 54))
        c.outline('K')
    if kind == 'steel':
        for x in range(34, m - 10, 18):                      # one great ring behind the other
            for y in range(deck(x) + 5, keel(x)):
                k = round(3 * math.sin((y - 60) / 26 * math.pi))
                c.dot(x + k, y, 'K').dot(x + k + 1, y, 'r').dot(x + k + 2, y, 'r').dot(x + k - 1, y, 'Q').dot(x + k - 2, y, 'q')
        c.fill(lambda x, y: c.px[y, x] and y > 62 - x * .1, lambda x, y: 'R' if y < 70 else 'q', (2, 58, 30, 86)).h_line(2, 26, 61, 'K').h_line(2, 26, 62, 'Q')
        for x in range(5, 25, 5):
            c.rect(x, 62, x + 2, 64, '*')
        eye(c, 18, 50, 4)
        c.h_line(12, 24, 45, 'K').h_line(12, 24, 46, 'Q')
        c.box(m - 17, 34, m - 13, 50, 'K', 'r').box(m - 20, 30, m - 10, 34, 'K', 'R')
    if kind == 'carp':
        for x in range(34, m - 20):                          # a bright zigzag along the side
            k = abs((x % 16) - 8)
            c.rect(x, 70 + k // 2, x, 72 + k // 2, 'e').dot(x, 69 + k // 2, 'K').dot(x, 73 + k // 2, 'K')
        c.h_line(3, 24, 66, 'K').dot(25, 65, 'K').dot(26, 64, 'K')
        eye(c, 21, 55, 4)
        for k in range(22):                                   # whiskers
            c.dot(6 + k // 3, 67 + k, 'K').dot(7 + k // 3, 67 + k, 'e').dot(8 + k // 3, 67 + k, 'K') if k < 18 else None
            c.dot(20 + k // 2, 67 + k, 'K').dot(21 + k // 2, 67 + k, 'e').dot(22 + k // 2, 67 + k, 'K') if k < 18 else None
        c.fill(lambda x, y: (x - m + 12) ** 2 / 50 + (y - 38) ** 2 / 100 < 1, 'e', (m - 20, 26, m - 4, 50)).outline('K')
        for x, y, r, v in ((52, 52, 3, 'e'), (68, 54, 2, 'R'), (72, 50, 1, 'e'), (85, 53, 3, 'g'), (100, 51, 2, 'e'), (60, 38, 1, 'R'), (92, 36, 1, 'g')):
            c.fill(lambda a, b: (a - x) ** 2 + (b - y) ** 2 <= r * r + 1, v, (x - 4, y - 4, x + 4, y + 4)).v_line(x + 1, y, min(57, y + r + 3), v)   # a painter lives here
    if kind == 'shell':
        c.box(m // 2 - 20, 14, m // 2 + 20, 30, 'K', '*')
        cx = m // 2
        c.fill(lambda x, y: (x - cx) ** 2 + (y - 22) ** 2 < 42, lambda x, y: 'K' if (x - cx) ** 2 + (y - 22) ** 2 > 30 or y == 22 else 'R' if y < 22 else 'w', (cx - 8, 14, cx + 8, 30)).rect(cx - 1, 21, cx + 1, 23, '*')
        for x in range(12, m - 16, 16):                      # scallops
            for k in range(8):
                y = 66 + round(5 * math.sin(k / 7 * math.pi))
                c.dot(x + k * 2, y, '*').dot(x + k * 2 + 1, y, '*').dot(x + k * 2, y + 1, 'q').dot(x + k * 2 + 1, y + 1, 'q')
    x = door * 16
    c.rect(x - 2, 74, x + 17, 79, 'K')
    c.art(x, 80, SHIP_DOOR).rect(x - 1, 75, x + 16, 77, 'e').h_line(x - 1, x + 16, 78, 'V')
    for x in range(3, m - 2):                                # foam at the waterline
        if not door * 16 - 2 <= x <= door * 16 + 17:
            y = keel(x)
            if y > water - 8:
                c.dot(x, y + 1, 'G').dot(x, y + 2, 'G' if (x // 2) % 5 else 'g')       # the hull's dark in the water, foam round it
                if x % 7:
                    c.dot(x, y + 3, '*')
                if x % 5 < 3:
                    c.dot(x, y + 4, 'g')
    return c


def net_rack():
    """nets hung up to dry with floats in them, three wide and two high"""
    c = Canvas(48, 32)
    for x in (2, 43):
        c.box(x, 2, x + 2, 30, 'K', 't')
    c.h_line(1, 46, 3, 'K').h_line(1, 46, 4, 't').h_line(1, 46, 5, 'K')
    for x in range(5, 43):
        low = 6 + round(17 * math.sin((x - 4) / 39 * math.pi) ** .5)
        for y in range(6, low):
            if (x + y) % 5 == 0 or (x - y) % 5 == 0:
                c.dot(x, y, 'V')
        c.dot(x, low, 'K')
    for x, y in ((10, 14), (19, 18), (28, 13), (36, 16)):
        c.box(x, y, x + 3, y + 3, 'K', 'e').dot(x + 1, y + 1, '*')
    return c


def rope_coil():
    """a coil of rope, one tile"""
    c = Canvas(16, 16)
    c.fill(lambda x, y: ((x - 7.5) / 6.8) ** 2 + ((y - 9) / 5) ** 2 < 1, lambda x, y: 'K' if ((x - 7.5) / 2.4) ** 2 + ((y - 8) / 1.5) ** 2 < 1 else 'v' if (x + y) % 4 == 0 else 'w')
    c.outline('K').h_line(4, 11, 12, 'V').dot(3, 10, 'V').dot(12, 10, 'V')
    return c


def catch():
    """a barrel and a basket of fish, two wide and one high"""
    c = Canvas(32, 16)
    c.box(1, 1, 12, 15, 'K', 't').rect(2, 2, 11, 3, 'w').h_line(2, 11, 5, 'V').h_line(2, 11, 11, 'V').v_line(10, 4, 14, 'T').v_line(6, 6, 10, 'T')
    c.box(15, 8, 30, 15, 'K', 'w').h_line(16, 29, 10, 'v').h_line(16, 29, 13, 'v')
    for x, v in ((16, 'r'), (21, 'R'), (25, 'r')):
        c.box(x, 4, x + 4, 8, 'K', v).dot(x + 1, 6, 'K')
    return c


def pennants(wide=3):
    """small flags on a line between two poles, `wide` tiles and two high; walked under"""
    c = Canvas(wide * 16, 32)
    m = c.w - 1
    for x in (1, m - 3):
        c.box(x, 1, x + 2, 31, 'K', 't')
    for x in range(4, m - 3):
        y = 4 + round(4 * math.sin((x - 3) / (m - 6) * math.pi))
        c.dot(x, y, 'K')
        k = (x - 4) % 8
        if k < 6:
            for j in range(1, 7 - 2 * abs(k - 3) + (k > 3)):
                c.dot(x, y + j, 'eR*'[(x - 4) // 8 % 3])
    return c


def shuttle():
    """the ferry between the islands as it lies at a pier: white, with a blue hull, the same at both ends; ten wide and four high; SHIPS letters"""
    from beach import SHIPS
    c = Canvas(160, 64, SHIPS)
    for y in range(40, 60):                                # the hull, a bow at each end
        k = y - 40
        c.h_line(k * 2 // 3 if k < 12 else k // 2 + 2, 79, y, '*' if k < 2 else 'w' if k < 6 else 'B' if k < 9 else 'b' if k < 16 else 'n')
        c.dot(k * 2 // 3 if k < 12 else k // 2 + 2, y, 'K')
    c.h_line(0, 79, 39, 'K').h_line(12, 79, 60, 'K')
    for x in range(24, 80, 16):
        c.art(x + 1, 49, [' KKK ', 'KgGGK', 'KGGGK', ' KKK '])
    c.box(16, 24, 90, 39, 'K', 'w').h_line(17, 79, 25, '*').h_line(17, 79, 38, 'v')
    for x in range(24, 80, 8):
        c.rect(x, 28, x + 6, 34, 'K').rect(x + 1, 29, x + 5, 33, 'G').rect(x + 1, 29, x + 3, 30, 'g').h_line(x, x + 6, 35, 'v')
    c.box(40, 8, 90, 24, 'K', 'w').h_line(41, 79, 9, '*').h_line(41, 79, 23, 'v')
    for x in range(48, 80, 8):
        c.rect(x, 12, x + 6, 18, 'K').rect(x + 1, 13, x + 5, 17, 'G').rect(x + 1, 13, x + 3, 14, 'g').h_line(x, x + 6, 19, 'v')
    c.box(72, 0, 90, 8, 'K', 'b').h_line(73, 79, 1, 'B').rect(73, 3, 79, 5, 'y')
    for x in range(4, 16, 4):                              # the rail
        c.v_line(x, 34, 38, 'K')
    c.h_line(4, 15, 33, 'K')
    for x in range(26, 40, 4):
        c.v_line(x, 19, 23, 'K')
    c.h_line(26, 39, 18, 'K')
    for x in range(8, 80, 8):                              # water along the side
        c.h_line(x + 1, x + 5, 61, '*').h_line(x + 3, x + 7, 62, 'g')
    c.px[:, 80:] = c.px[:, 79::-1]
    return c


def fishing_hole():
    """a square cut in the planks and the dark water in it, a rail on its far side, two wide and two high; HUT letters are not used: SHIPS"""
    from beach import SHIPS
    c = Canvas(32, 32, SHIPS)
    c.box(2, 8, 20, 29, 'K', 'n').rect(3, 9, 15, 11, 'K').h_line(2, 15, 30, 'K')
    for x, y, w in ((6, 15, 6), (11, 20, 4), (5, 25, 6)):
        c.h_line(x, x + w, y, 'b').h_line(x + 1, x + w - 2, y + 1, 'B')
    c.box(1, 0, 4, 9, 'K', 'V').box(1, 2, 20, 5, 'K', 'V')
    c.px[:, 16:] = c.px[:, 15::-1]
    return c
