"""What people have built into the wild: the station that makes power from hot steam, pipes, wire fences, the bus and its shelter, the observatory, stone lanterns."""
import math

from canvas import Canvas
from parts import GLASS_DOOR
from shops import WHEEL
from white import cooler, flat_roof, white_wall, WINDOW, write


def wire_fence(near):
    """woven wire between steel posts"""
    c = Canvas(16, 16)
    n, e, s, w = near & 1, near & 2, near & 4, near & 8
    if e or w or not (n or s):
        x0, x1 = 0 if w else 7, 15 if e else 8
        for y in range(3, 14):
            for x in range(x0, x1 + 1):
                if (x + y) % 4 == 0 or (x - y) % 4 == 0:
                    c.dot(x, y, 'V')
        c.h_line(x0, x1, 1, 'K').h_line(x0, x1, 2, 'w').h_line(x0, x1, 3, 'K').h_line(x0, x1, 14, 'K')
    if n or s:
        for y in range(0 if n else 2, 16):
            for x in range(6, 10):
                if (x + y) % 4 == 0 or (x - y) % 4 == 0:
                    c.dot(x, y, 'V')
    return c.box(6, 0, 9, 15, 'K', 'v').v_line(7, 1, 14, '*')


def pipe(near):
    """a thick pipe on the ground, with a flange at each joint"""
    c = Canvas(16, 16)
    n, e, s, w = near & 1, near & 2, near & 4, near & 8
    tone = 'KwWWvvVVK'
    if e or w:
        for k, t in enumerate(tone):
            c.h_line(0 if w else 4, 15 if e else 11, 4 + k, t)
    if n or s:
        for k, t in enumerate(tone):
            c.v_line(4 + k, 0 if n else 4, 15 if s else 12, t)
    if (n or s) and (e or w) or bin(near).count('1') < 2:
        c.box(2, 2, 13, 14, 'K', 'W').box(3, 3, 12, 13, 'w', 'W').h_line(3, 12, 13, 'V').v_line(12, 3, 13, 'V').h_line(3, 12, 12, 'v').box(6, 6, 9, 9, 'K', 'e')
    elif e:
        c.box(6, 2, 9, 14, 'K', 'R').h_line(7, 8, 3, 'r').h_line(7, 8, 12, 'q').h_line(7, 8, 13, 'Q')
    else:
        c.box(2, 6, 14, 9, 'K', 'R').h_line(3, 13, 7, 'r')
    return c


def steam(c, cx, y, big=1):
    """a cloud of steam that rises and leans away in the wind"""
    puffs = [(0, 0, 5), (3, -5, 6), (9, -8, 5), (-3, -7, 4)][:2 + 2 * big]
    for part, colour in ((1.2, 'v'), (0, 'w')):
        for px, py, r in puffs:
            for j in range(-r - 1, r + 2):
                for i in range(-r - 1, r + 2):
                    if math.hypot(i, j) <= r + part - .3 and 0 <= cx + px + i < c.w and 0 <= y + py + j < c.h:
                        c.dot(cx + px + i, y + py + j, colour)
    for px, py, r in puffs:
        c.h_line(max(0, cx + px - r // 2), min(c.w - 1, cx + px + r // 2 - 1), max(0, y + py - r + 2), '*')


def steam_tower():
    """a cooling tower, narrow in the middle, steam over it: three wide, five high"""
    c = Canvas(48, 80)
    for y in range(28, 79):
        k = (y - 46) / 32
        half = 14 + 8 * k * k if y > 46 else 14 + 4 * ((46 - y) / 18) ** 2
        a, b = round(23.5 - half), round(23.5 + half)
        for x in range(a, b + 1):
            f = (x - a) / (b - a)
            c.dot(x, y, 'K' if x in (a, b) else '*' if f < .12 else 'w' if f < .3 else 'W' if f < .55 else 'v' if f < .8 else 'V')
        if y in (40, 41, 42, 43):
            c.rect(a + 1, y, b - 1, y, 'r' if y == 40 else 'R' if y < 43 else 'q')
        if y in (39, 44):
            c.h_line(a, b, y, 'K')
    c.h_line(3, 44, 78, 'K').rect(16, 64, 31, 78, 'K').rect(17, 65, 30, 77, 'V').v_line(24, 65, 77, 'K').rect(20, 70, 21, 71, 'e')
    for y in range(24, 33):
        half = 17.5 * math.sqrt(max(0, 1 - ((y - 28) / 4.5) ** 2))
        c.h_line(round(24 - half), round(23 + half), y, 'V').dot(round(24 - half), y, 'K').dot(round(23 + half), y, 'K')
    c.h_line(15, 32, 24, 'K').h_line(13, 34, 32, 'K')
    steam(c, 21, 22)
    return c


def station():
    """the power station: a long white hall with vents and a yellow stripe"""
    c = Canvas(112, 80)
    y = flat_roof(c, 0, 10, 111, 36, 6)
    white_wall(c, 2, y, 109, 79)
    c.rect(3, 46, 108, 50, 'e').h_line(3, 108, 45, 'K').h_line(3, 108, 51, 'K')
    for x in range(4, 108, 12):
        for k in range(5):
            c.h_line(x + k, min(108, x + k + 4), 46 + k, 'K')
    for x in (8, 24, 72, 88):
        c.art(x, 58, WINDOW)
    c.art(48, 64, GLASS_DOOR).box(44, 54, 67, 62, 'K', '*')
    write(c, 46, 56, 'GEO', 'q', 1)
    c.rect(46, 55, 65, 61, '*').h_line(45, 66, 61, 'v')
    c.art(52, 55, ['  KK  ', ' KeKK ', 'KeeeK ', ' KKeeK', '  KeK ', '  KK  '])
    for x in (10, 86):
        c.box(x, 6, x + 15, 26, 'K', 'W').v_line(x + 1, 7, 25, '*').rect(x + 11, 7, x + 14, 25, 'v').h_line(x + 1, x + 14, 10, 'V').h_line(x + 1, x + 14, 22, 'V').box(x + 2, 3, x + 13, 7, 'K', 'V').h_line(x, x + 15, 27, 'Q')
    cooler(c, 48, 18)
    return c


def truck():
    """a small red truck with an open back"""
    c = Canvas(48, 32)
    c.box(2, 13, 28, 24, 'K', 'R').h_line(3, 27, 14, 'r').h_line(3, 27, 23, 'q').rect(5, 17, 25, 18, 'q')
    for x in (6, 13, 20):
        c.box(x, 8, x + 7, 13, 'K', 't').h_line(x + 1, x + 6, 9, 'e')
    c.box(28, 5, 41, 24, 'K', 'R').h_line(29, 40, 6, 'r').box(30, 8, 40, 14, 'K', 'g').rect(35, 9, 39, 13, 'G').box(41, 14, 46, 24, 'K', 'R').h_line(42, 45, 15, 'r').rect(44, 18, 45, 20, 'e').rect(29, 22, 45, 23, 'q').h_line(31, 33, 17, 'K')
    c.h_line(3, 46, 25, 'K').h_line(3, 46, 29, 'V').h_line(4, 45, 30, 'V')
    for x in (10, 37):
        c.art(x - 4, 21, WHEEL)
    return c


def dead_truck():
    """the same truck where it broke down for good: its bonnet up, a stone under it, the wheel leaning on its nose, sacks still on the back"""
    c = truck()
    c.fill(lambda x, y: x > 40 or 33 <= x and y > 19, lambda x, y: ' ')
    c.box(28, 5, 41, 24, 'K', 'R').h_line(29, 40, 6, 'r').box(30, 8, 40, 14, 'K', 'g').rect(35, 9, 39, 13, 'G')
    c.dot(33, 10, 'K').dot(34, 11, 'K').dot(35, 12, 'K').dot(34, 9, 'K').dot(36, 11, 'K')      # the glass is cracked
    c.box(41, 16, 46, 26, 'K', 'q').rect(42, 17, 45, 19, 'K').h_line(42, 45, 22, 'V').rect(29, 22, 40, 23, 'q').h_line(28, 46, 26, 'K')
    for k in range(9):
        c.dot(46 - k // 3, 15 - k, 'K').dot(45 - k // 3, 15 - k, 'R').dot(44 - k // 3, 15 - k, 'r').dot(43 - k // 3, 15 - k, 'K')
    c.h_line(41, 43, 6, 'K')
    c.box(33, 26, 38, 29, 'K', 'V')                                                          # the stone it stands on
    c.rect(30, 27, 32, 29, ' ')
    c.art(38, 21, WHEEL)
    for x, y in ((15, 16), (4, 20), (24, 19)):
        c.rect(x, y, x + 2, y + 1, 't')                                                      # rust
    return c


def bus_stop():
    """a red shelter with a bench and the board with the times, four wide and three high"""
    c = Canvas(64, 48)
    c.box(2, 3, 47, 15, 'K', 'R').rect(3, 4, 46, 6, 'r').rect(3, 12, 46, 14, 'q').rect(3, 7, 46, 11, 'R')
    c.rect(4, 16, 45, 40, 'G').rect(4, 16, 45, 18, 'q')
    for k in range(3):
        x = 4 + k * 14
        for i in range(12):
            c.dot(x + 1 + i, 32 - i, 'g').dot(x + 1 + i, 33 - i, 'g').dot(x + 1 + i, 27 - i if 27 - i > 18 else 19, 'g')
    for x in (3, 17, 31, 45):
        c.box(x, 15, x + 2, 46, 'K', 'w')
    c.h_line(4, 46, 40, 'K').box(8, 34, 41, 38, 'K', 't').h_line(9, 40, 35, 'e').h_line(9, 40, 37, 'T').rect(11, 39, 12, 44, 'K').rect(37, 39, 38, 44, 'K')
    c.box(53, 8, 62, 22, 'K', '*').rect(54, 9, 61, 12, 'R').art(55, 14, ['VVVVVV', '      ', 'VVVV  ', '      ', 'VVVVV ']).box(56, 22, 58, 46, 'K', 'v').h_line(54, 60, 46, 'K')
    return c


def bus():
    """the island bus from the side, five wide and three high"""
    c = Canvas(80, 48)
    c.box(1, 5, 78, 37, 'K', 'w').rect(2, 6, 77, 8, '*').rect(2, 25, 77, 32, 'R').h_line(2, 77, 25, 'r').h_line(2, 77, 32, 'q').h_line(2, 77, 24, 'K').rect(2, 33, 77, 36, 'v')
    for x in (5, 19, 33, 47):
        c.box(x, 11, x + 12, 21, 'K', 'G').rect(x + 1, 12, x + 5, 20, 'g').rect(x + 1, 12, x + 11, 13, 'g')
    c.box(61, 10, 69, 36, 'K', 'g').v_line(65, 10, 36, 'K').rect(66, 18, 68, 35, 'G').box(71, 11, 78, 22, 'K', 'g').rect(73, 16, 77, 21, 'G').rect(76, 29, 77, 31, 'e').rect(2, 28, 3, 30, 'e')
    c.h_line(2, 78, 38, 'K').h_line(3, 78, 43, 'V').h_line(4, 77, 44, 'V')
    for x in (16, 54):
        c.box(x - 6, 33, x + 6, 37, 'K', 'K').art(x - 4, 34, WHEEL)
    return c


def observatory():
    """the observatory on Hokulani's top: a white drum under a blue dome that is open for the great glass"""
    c = Canvas(112, 112)
    cx = 55.5
    for y in range(8, 62):                                  # the dome
        half = 40 * math.sqrt(max(0, 1 - ((61 - y) / 53) ** 2))
        a, b = round(cx - half), round(cx + half)
        for x in range(a, b + 1):
            f = (x - cx) / 40 * .55 + (y - 40) / 52
            c.dot(x, y, 'K' if x in (a, b) else 'r' if f < -.48 else 'R' if f < .12 else 'q' if f < .52 else 'Q')
        for u in (-.62, .62):
            x = round(cx + half * u)
            if a < x < b:
                c.dot(x, y, 'q' if u < 0 else 'Q')
    c.h_line(round(cx - 7), round(cx + 7), 8, 'K')
    c.rect(48, 9, 64, 50, 'K').rect(49, 10, 63, 49, 'Q').v_line(47, 10, 50, 'r').v_line(65, 10, 50, 'q')
    c.box(51, 14, 61, 46, 'K', 'W').v_line(52, 15, 45, '*').v_line(60, 15, 45, 'V').v_line(59, 15, 45, 'v').h_line(51, 61, 24, 'K').h_line(51, 61, 38, 'K').box(49, 10, 63, 17, 'K', 'G').rect(51, 11, 55, 14, 'g')
    c.box(10, 60, 101, 67, 'K', 'w').h_line(11, 100, 61, '*').h_line(11, 100, 66, 'v')
    white_wall(c, 13, 68, 98, 111)
    for x in (18, 32, 67, 81):
        c.art(x, 82, WINDOW)
    c.art(48, 96, GLASS_DOOR).box(46, 78, 65, 94, 'K', 'R').h_line(47, 64, 79, 'r').h_line(47, 64, 93, 'q').art(49, 81, ['      **      ', '     ****     ', ' ************ ', '   ********   ', '   ***  ***   ', '  **      **  '])
    for x0, x1, flip in ((0, 13, 0), (98, 111, 1)):         # low wings
        c.box(x0, 76, x1, 111, 'K', 'W').rect(x0 + 1, 77, x1 - 1, 82, 'R').h_line(x0, x1, 83, 'K').h_line(x0 + 1, x1 - 1, 77, 'r').rect(x0 + 1, 108, x1 - 1, 110, 'R').h_line(x0, x1, 107, 'K').rect(x0 + 4, 90, x0 + 9, 98, 'G').rect(x0 + 4, 90, x0 + 6, 94, 'g')
    return c


def dish():
    """a white dish that listens to the sky, three wide and four high"""
    c = Canvas(48, 64)
    c.box(20, 38, 27, 60, 'K', 'W').v_line(21, 39, 59, '*').v_line(26, 39, 59, 'V').box(13, 56, 34, 62, 'K', 'W').h_line(14, 33, 57, '*').h_line(14, 33, 61, 'V')
    for y in range(2, 46):
        for x in range(0, 48):
            u, v = (x - 23) * .8 + (y - 23) * .6, -(x - 23) * .6 + (y - 23) * .8
            d = (u / 22) ** 2 + (v / 15) ** 2
            if d <= 1:
                c.dot(x, y, 'K' if d > .88 else '*' if d > .72 and v > 0 else 'V' if u + v * 1.4 < -16 else 'v' if u + v * 1.4 < -4 else 'W' if u + v < 10 else 'w')
    c.line(23, 23, 38, 10, 'K') if hasattr(c, 'line') else [c.dot(23 + k, 23 - round(k * .87), 'K') for k in range(15)]
    return c.box(35, 7, 40, 12, 'K', 'e')


def stone_lantern():
    """a lantern of stone, one wide and two high"""
    c = Canvas(16, 32)
    return c.art(1, 3, ['      KK      ', '     KwvK     ', '   KKWWvvKK   ', '  KwWWWvvvVK  ', ' KwWWWWvvvvVK ', 'KKKKKKKKKKKKKK', '  KwKKKKKKVK  ', '  KWKeeeeKVK  ', '  KWKe**eKVK  ', '  KWKeeeeKVK  ', '  KwKKKKKKVK  ',
                         ' KKKKKKKKKKKK ', ' KwWWWvvvvVVK ', '  KKKKKKKKKK  ', '    KwWvVK    ', '    KwWvVK    ', '    KwWvVK    ', '    KwWvVK    ', '    KwWvVK    ', '   KKKKKKKK   ', '  KwWWWvvvVK  ', ' KwWWWWvvvvVK ', ' KVVVVVVVVVVK ', '  KKKKKKKKKK  '])
