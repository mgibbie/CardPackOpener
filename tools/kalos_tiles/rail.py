"""Coumarine's monorail, market stalls and bollards; Couriway's viaduct; a lamp with a yellow globe."""
import math

from canvas import Canvas
from grounds import GOLD, STONE
from parts import awning, GLASS_DOOR, wall
from street import flags, FLOWER

BEAM = 'K**WWRRqWWWvVK'                              # the monorail's beam, from its top down


def rail_bay(car=''):
    """Four tiles of track on one leg, six high: the beam is over the player, the leg's foot is solid. With the 'front' or the
    'back' half of a car on it."""
    c = Canvas(64, 96)
    for k, line in enumerate(BEAM):
        c.h_line(0, 63, 30 + k, line)
    c.v_line(31, 31, 42, 'v')
    c.box(18, 44, 45, 49, 'K', 'w').h_line(19, 44, 48, 'v')
    c.box(25, 49, 38, 92, 'K', 'W').rect(26, 50, 27, 91, '*').rect(35, 50, 37, 91, 'v').v_line(37, 50, 91, 'V').h_line(26, 37, 50, 'V')
    c.box(21, 88, 42, 95, 'K', 'w').h_line(22, 41, 89, '*').h_line(22, 41, 93, 'v').h_line(22, 41, 94, 'V')
    if car:
        whole = Canvas(128, 32)
        for y in range(3, 30):
            nose = max(0, 9 - (y - 3)) if y < 12 else max(0, (y - 22) // 2)
            whole.h_line(2 + nose, 125 - nose, y, '*' if y < 7 else 'w' if y < 18 else 'e' if y < 21 else 'W' if y < 26 else 'v')
        whole.outline('K')
        for x in (18, 31, 44, 74, 87, 100):
            whole.box(x, 9, x + 9, 16, 'K', 'g').rect(x + 5, 12, x + 8, 15, 'G').h_line(x + 1, x + 8, 15, 'G')
        for k in range(6):
            whole.h_line(5 - k // 3, 13, 10 + k, 'G' if k > 2 else 'g').h_line(114, 122 + k // 3, 10 + k, 'G' if k > 2 else 'g')
        whole.box(58, 8, 69, 27, 'K', 'W').v_line(63, 9, 26, 'v').v_line(64, 9, 26, 'v')
        part = Canvas(64, 32)
        part.px = (whole.px[:, :64] if car == 'back' else whole.px[:, 64:]).copy()
        c.paste(part, 0, 1)
    return c


def rail_station():
    """the monorail's station: a white hall under a round roof of glass, eight wide and seven high"""
    c = Canvas(128, 112)
    for x in range(2, 126):
        top = 40 - round(37 * math.sin((x - 1.5) / 124 * math.pi) ** .6)
        for y in range(top, 53):
            rib = x % 16 in (7, 8) or y % 16 == 4
            c.dot(x, y, 'K' if y == top else '*' if y < top + 3 else 'w' if rib else 'g' if (x + y) % 32 < 7 else 'G')
    c.v_line(2, 38, 52, 'K').v_line(125, 38, 52, 'K')
    c.box(0, 48, 127, 56, 'K', 'R').h_line(1, 126, 49, 'r').h_line(1, 126, 55, 'q')
    wall(c, 4, 57, 123, 111, 'plaster', corners=False)
    c.box(40, 40, 87, 60, 'K', '*').box(42, 42, 85, 58, 'v')
    for y in range(45, 54):                          # the sign: a small car on its beam
        a, b = (48, 79) if y < 48 else (46, 81)
        c.h_line(a, b, y, 'e').dot(a, y, 'K')
        c.dot(b, y, 'K')
    c.h_line(48, 79, 45, 'K').h_line(46, 81, 53, 'K').h_line(44, 83, 55, 'K').h_line(44, 83, 56, 'K')
    for x in range(50, 78, 6):
        c.rect(x, 47, x + 3, 49, 'g')
    awning(c, 40, 78, 87, 'R*', 6)
    for x in (12, 28, 88, 104):
        c.box(x, 68, x + 11, 100, 'K', 'G').box(x + 1, 69, x + 10, 99, 'w').h_line(x + 2, x + 9, 84, 'w')
        for k in range(8):
            for y in (78, 79, 95):
                c.dot(x + 2 + k, y - k, 'g')
    return c.art(48, 96, GLASS_DOOR).art(64, 96, GLASS_DOOR)


def stall(light='*', dark='P', goods='yY'):
    """a market stall under a striped cloth, three wide and three high"""
    c = Canvas(48, 48, FLOWER)
    for x in (3, 42):
        c.box(x, 12, x + 2, 47, 'K', 't')
    stripe = lambda x: dark if x // 6 % 2 else light
    for y in range(3, 25):
        lean = max(0, 9 - y) // 2
        for x in range(lean, 48 - lean):
            if y < 22 or abs(x % 6 - 2.5) < 3 - (y - 22):
                c.dot(x, y, stripe(x))
    c.outline('K', box=(0, 0, 47, 26)).h_line(4, 43, 17, 'K')
    c.box(1, 34, 46, 47, 'K', 't').h_line(2, 45, 35, 'w').h_line(2, 45, 41, 'T')
    for x in range(8, 46, 8):
        c.v_line(x, 36, 46, 'T')
    for x in range(5, 42, 5):
        a, b = goods if x // 5 % 2 else goods[::-1]
        c.art(x, 30, [' aa ', 'aaab', 'aabb', ' bb '], {'a': a, 'b': b})
    return c


def bollard():
    return Canvas(16, 16, GOLD).art(3, 1, ['  KKKKKK  ', ' K**aabbK ', ' KaabbccK ', '  KKKKKK  ', '   KabK   ', '  K*abcK  ', '  K*abcK  ', '  KoYYoK  ',
                                           '  K*abcK  ', '  K*abcK  ', ' K*aabccK ', ' KaabbccK ', ' KKKKKKKK '])


def globe_lamp():
    """a tall lamp with a yellow globe"""
    c = Canvas(16, 32, GOLD)
    for y in range(12):
        for x in range(16):
            d = math.hypot(x - 7.5, y - 6)
            if d <= 5.6:
                c.dot(x, y, 'K' if d > 4.6 else '*' if x + y < 11 else 'y' if x + y < 15 else 'Y' if x + y < 18 else 'o')
    c.rect(6, 12, 9, 27, 'd').v_line(6, 12, 27, 'K').v_line(9, 12, 27, 'K').v_line(7, 13, 27, 'b')
    return c.box(5, 11, 10, 13, 'K', 'c').box(4, 27, 11, 31, 'K', 'c').h_line(5, 10, 28, 'a')


def viaduct():
    """a stone viaduct that runs east to west, eight wide: a walk two deep between parapets, and two tall arches seen from the south"""
    c = Canvas(128, 96, STONE)
    c.fill(lambda x, y: True, flags, (0, 8, 127, 47))
    for y0 in (4, 48):
        c.rect(0, y0, 127, y0 + 11, '*').h_line(0, 127, y0, 'K').h_line(0, 127, y0 + 5, 'c').rect(0, y0 + 6, 127, y0 + 10, 'b')
        c.h_line(0, 127, y0 + 6, 'd').h_line(0, 127, y0 + 11, 'K')
        for x in range(7, 128, 8):
            c.v_line(x, y0 + 1, y0 + 4, 'b').v_line(x, y0 + 7, y0 + 10, 'c')
    c.h_line(0, 127, 16, 'd')
    for y in range(60, 96):
        for x in range(128):
            dx = x % 64 - 31.5
            d = math.hypot(dx, y - 86) if y < 86 else abs(dx)
            if d > 23:
                joint = y % 8 == 3 or (x + y // 8 * 5) % 16 == 0
                c.dot(x, y, 'd' if 27 < d < 28 or d > 28 and joint else ('*' if dx < 0 else 'b') if d < 27 else 'c')
            elif d > 22:
                c.dot(x, y, 'K')
    return c


def blue_rail(near):
    """a railing of blue iron"""
    c = Canvas(16, 16, STONE)
    n, e, s, w = near & 1, near & 2, near & 4, near & 8
    if e or w or not (n or s):
        a, b = 0 if w else 6, 15 if e else 9
        c.h_line(a, b, 3, 'K').h_line(a, b, 4, 'A').h_line(a, b, 5, 'C').h_line(a, b, 6, 'K').h_line(a, b, 13, 'K').h_line(a, b, 14, 'C')
        for x in range(a, b + 1):
            if x % 4 == 1:
                c.v_line(x, 7, 13, 'C').v_line(x + 1, 7, 13, 'K')
    if n or s:
        a = 0 if n else 3
        for x, k in ((6, 'K'), (7, 'A'), (8, 'C'), (9, 'K')):
            c.v_line(x, a, 15, k)
    if not (n and s or e and w) or (n or s) and (e or w):
        c.box(5, 1, 10, 15, 'K', 'B').v_line(6, 2, 14, 'A')
    return c


def hotel(station, cottage):
    """a front of two storeys, five wide and six high, of the station's own pieces and the cottage's shutters: a cornice with a
    sign on it, a striped awning over the door"""
    c = Canvas(80, 96)

    def lay(x, y, src, columns, rows):
        for j, b in enumerate(rows):
            for i, a in enumerate(columns):
                c.px[(y + j) * 8:(y + j + 1) * 8, (x + i) * 8:(x + i + 1) * 8] = src.px[b * 8:b * 8 + 8, a * 8:a * 8 + 8]
    lay(0, 1, station, (0, 1, 5, 6, 7, 8, 9, 10, 14, 15), (6, 7))
    lay(2, 0, station, range(5, 11), (5,))
    for y in range(3, 11):
        lay(0, y, station, (0, 5, 5, 5, 5, 5, 5, 5, 5, 15), (8,))
    lay(0, 11, station, (0, 5, 5, 5, 5, 5, 5, 5, 5, 15), (13,))
    lay(2, 6, station, range(5, 11), (9, 10))
    for x, y in ((1, 3), (4, 3), (7, 3), (1, 8), (7, 8)):
        lay(x, y, cottage, (1, 2), (7, 8))
    lay(4, 10, station, (6, 7), (12, 13))
    c.rect(20, 3, 59, 14, 'v').box(22, 3, 57, 15, 'K', 'q')
    for x in range(24, 56, 8):                       # four stars on the sign
        c.art(x, 6, ['   w   ', '   w   ', 'wwwwwww', ' wwwww ', ' ww ww ', 'ww   ww'])
    return c


def yacht():
    """a small sailing boat at rest, three wide and three high"""
    c = Canvas(48, 48)
    for y in range(3, 26):                           # the two sails, on either side of the mast
        for x in range(26 - round((y - 3) * .8), 26):
            c.dot(x, y, 'e' if 17 <= y <= 19 else 'v' if y > 23 else 'w')
        for x in range(29, 30 + round((y - 3) * .6)):
            c.dot(x, y, 'v' if y > 23 or x == 29 else 'w')
    c.outline('K')
    c.box(10, 27, 24, 33, 'K', 'w').h_line(12, 22, 30, 'Q').h_line(12, 22, 29, 'G').v_line(17, 29, 30, 'w')
    c.v_line(26, 1, 33, 'K').v_line(27, 1, 33, 't').v_line(28, 1, 33, 'K')
    for y in range(33, 45):
        a, b = 3 + (y - 33) // 3, 46 - (y - 33) * 3 // 4
        c.h_line(a, b, y, 'K' if y in (33, 44) else 't' if y == 34 else 'R' if y in (37, 38) else 'q' if y > 41 else 'v' if y == 41 else 'w')
        c.dot(a, y, 'K').dot(b, y, 'K')
    for x in range(5, 40):
        if x % 8 < 6:
            c.dot(x, 45, 'r')
        if x % 8 in (2, 3, 4):
            c.dot(x, 46, 'r')
    return c
