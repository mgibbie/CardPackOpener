"""Paniola: the western street with its false fronts, the ranch with barn, troughs and water tower, hay everywhere."""
import math

from canvas import Canvas
from huts import boards, OPENING
from white import FONT, write

BARN = '46303c f0a890 d4604c a83c40 6e2c38 f4e2c4 dcbc90 b08c68 7c5c50 bce8f0 60a4c4 b07848 6e4438 fffaf0 f4cc5c'.split()
OCHRE = '46303c fce4a4 ecbc60 c48840 845434 f0d8b0 d4ac7c a87c58 74524a bce8f0 60a4c4 a87048 6e4438 fffaf0 48988c'.split()
SWING = [                      # two half doors that swing
    'KKKKKKKKKKKKKKKK', 'KttttttttttttttK', 'KTKKKKKKKKKKKKTK', 'KTKGGGGGGGGGGKTK', 'KTKGGGGGGGGGGKTK', 'KTKKKKKKKKKKKKTK', 'KTKrRRqKKrRRqKTK', 'KTKRqqqKKRqqqKTK', 'KTKrRRqKKrRRqKTK',
    'KTKRqqqKKRqqqKTK', 'KTKrRRqKKrRRqKTK', 'KTKKKKKKKKKKKKTK', 'KTKVVVVVVVVVVKTK', 'KTKvvvvvvvvvvKTK', 'KTKvvvvvvvvvvKTK', 'KKKKKKKKKKKKKKKK']


def clapboard(x, y):
    """a wall of boards laid one over another"""
    return 'V' if y % 4 == 3 else 'w' if y % 4 == 0 else 'W'


def false_front(word='', wide=5, door=32, sign=None, steps=True, balcony=False):
    """a one floor house behind a tall square front; a porch on posts before it"""
    c = Canvas(wide * 16, 96)
    m = c.w - 1
    mid = c.w // 2
    c.fill(lambda x, y: True, clapboard, (2, 12, m - 2, 91))
    c.box(2, 12, m - 2, 91, 'K')
    if steps:                                               # the front rises in the middle
        c.fill(lambda x, y: True, clapboard, (mid - 22, 4, mid + 21, 14)).v_line(mid - 22, 4, 12, 'K').v_line(mid + 21, 4, 12, 'K')
        c.box(mid - 24, 1, mid + 23, 5, 'K', 'R').h_line(mid - 23, mid + 22, 2, 'r').box(0, 9, mid - 21, 13, 'K', 'R').h_line(1, mid - 22, 10, 'r').box(mid + 20, 9, m, 13, 'K', 'R').h_line(mid + 21, m - 1, 10, 'r')
    else:
        c.box(0, 6, m, 13, 'K', 'R').h_line(1, m - 1, 7, 'r').h_line(1, m - 1, 12, 'q')
    c.v_line(3, 14, 90, 'w').v_line(m - 3, 14, 90, 'V')
    if word:
        n = sum(len(FONT[ch][0]) + 1 for ch in word) * 2 - 2
        x = mid - n // 2
        c.box(x - 5, 17, x + n + 4, 31, 'K', 'R').h_line(x - 4, x + n + 3, 18, 'r').h_line(x - 4, x + n + 3, 30, 'q')
        write(c, x, 20, word, '*', 2)
    if sign:
        c.box(mid - 12, 16, mid + 11, 34, 'K', '*').h_line(mid - 11, mid + 10, 33, 'v').art(mid - 8, 18, sign)
    for x in range(4, m - 4):                               # the porch: a lean roof of shingles, shade under it
        for y in range(38, 50):
            c.dot(x, y, boards(x, y))
    c.box(0, 49, m, 53, 'K', 't').h_line(1, m - 1, 50, 'w')
    for k in range(4):
        c.rect(k, 38 + k * 3, k, 40 + k * 3, 0)
    for y in range(38, 50):
        k = (49 - y) // 3
        c.dot(k, y, 'K').dot(m - k, y, 'K')
        c.rect(k + 1, y, k + 1, y, 'r')
        for x in range(k + 2, 4):
            c.dot(x, y, 'R').dot(m - x, y, 'q')
    c.h_line(4, m - 4, 37, 'K').h_line(3, m - 3, 54, 'V').h_line(3, m - 3, 55, 'V').h_line(3, m - 3, 56, 'v')
    for x in range(8, m - 15, 16):
        if x + 16 <= door or x >= door + 16:
            c.art(x, 64, OPENING)
    c.art(door, 72, SWING)
    c.box(0, 87, m, 95, 'K', 't').h_line(1, m - 1, 88, 'w').h_line(1, m - 1, 91, 'T').h_line(1, m - 1, 94, 'T')
    for x in (3, m - 6):
        c.box(x, 53, x + 3, 88, 'K', 't').v_line(x + 1, 54, 87, 'w')
    c.rect(door, 87, door + 15, 95, 't').h_line(door, door + 15, 87, 'w').h_line(door, door + 15, 90, 'K').h_line(door, door + 15, 91, 'w').h_line(door, door + 15, 95, 'K').v_line(door, 87, 95, 'K').v_line(door + 15, 87, 95, 'K')
    return c


def barn():
    """a great red barn, seven wide and seven high"""
    c = Canvas(112, 112)
    for y in range(4, 60):                                  # the hipped roof, seen from the front
        k = 26 - (y - 4) * .5 if y < 24 else 16 - (y - 24) * .42
        a, b = max(0, round(k)), min(111, round(111 - k))
        for x in range(a, b + 1):
            c.dot(x, y, 'K' if x in (a, b) else 'w' if x < a + 3 else 'V' if x > b - 3 else 'v' if y % 8 == 7 else 'W' if (x + y // 8 % 2 * 8) % 16 else 'v')
    c.h_line(26, 85, 4, 'K').h_line(27, 84, 5, '*').h_line(16, 95, 24, 'K')
    c.box(0, 59, 111, 63, 'K', '*').h_line(1, 110, 62, 'v')
    c.fill(lambda x, y: True, lambda x, y: 'q' if x % 8 == 7 else 'r' if x % 8 == 0 else 'R', (3, 64, 108, 111))
    c.box(3, 64, 108, 111, 'K').rect(4, 65, 107, 66, 'Q')
    c.box(36, 74, 75, 111, 'K', '*')                        # the gate, two wings with crosses
    for x0 in (38, 57):
        c.box(x0, 76, x0 + 16, 111, 'K', 'R')
        for k in range(34):
            x = x0 + 1 + k * 14 // 33
            c.rect(x, 77 + k, x + 1, 77 + k, '*').rect(x0 + 15 - k * 14 // 33 - 1, 77 + k, x0 + 15 - k * 14 // 33, 77 + k, '*')
        c.box(x0, 76, x0 + 16, 111, 'K').h_line(x0 + 1, x0 + 15, 77, '*').h_line(x0 + 1, x0 + 15, 110, '*')
    c.box(44, 30, 67, 53, 'K', '*').box(47, 33, 64, 53, 'K', 'K')     # the hay loft
    for x in range(48, 64):
        c.v_line(x, 43 + (x * 7 % 5) // 2, 52, 'e').dot(x, 46 + x % 3, 'W')
    c.h_line(44, 67, 53, 'K').rect(54, 24, 57, 32, 't').v_line(53, 24, 33, 'K').v_line(58, 24, 33, 'K').h_line(54, 57, 33, 'K')
    for x in (10, 84):
        c.box(x, 78, x + 17, 95, 'K', '*').box(x + 2, 80, x + 15, 93, 'K', 'G').rect(x + 3, 81, x + 8, 86, 'g').v_line(x + 9, 80, 93, 'K').h_line(x + 2, x + 15, 87, 'K')
    return c


def water_tower():
    """a tank of staves on tall legs, three wide and five high"""
    c = Canvas(48, 80)
    for x in (8, 36):
        c.box(x, 42, x + 4, 77, 'K', 't').v_line(x + 1, 43, 76, 'w')
    for k in range(26):
        c.rect(13 + k * 22 // 25, 48 + k, 14 + k * 22 // 25, 48 + k, 'T').rect(34 - k * 22 // 25, 48 + k, 35 - k * 22 // 25, 48 + k, 't')
    c.box(6, 58, 42, 61, 'K', 't').box(22, 44, 26, 77, 'K', 'v')
    c.box(4, 40, 44, 45, 'K', 't').h_line(5, 43, 41, 'w')
    for x in range(6, 43):
        f = (x - 6) / 36
        k = 'w' if f < .22 else 'W' if f < .6 else 'v' if f < .85 else 'V'
        c.v_line(x, 16, 40, 'K' if x in (6, 42) else 'v' if x % 6 == 5 and k != 'V' else k)
    for y in (20, 34):
        c.h_line(6, 42, y, 'V').h_line(6, 42, y + 1, 'K')
    for y in range(3, 17):
        a = round(24 - (y - 2) * 1.6)
        for x in range(a, 49 - a):
            c.dot(x, y, 'K' if x in (a, 48 - a) or y in (3, 16) else 'r' if x < 20 else 'R' if x < 30 else 'q')
    return c


def windpump():
    """the pump turned by the wind, two wide and five high"""
    c = Canvas(32, 80)
    for y in range(26, 78):
        k = (y - 26) * 9 // 51
        c.dot(14 - k, y, 'K').dot(15 - k, y, 't').dot(17 + k, y, 'T').dot(18 + k, y, 'K')
    for y in (40, 54, 68):
        k = (y - 26) * 9 // 51
        c.h_line(14 - k, 18 + k, y, 'K').h_line(15 - k, 17 + k, y + 1, 't')
    c.rect(16, 24, 16, 77, 'V')
    for n in range(12):
        a = n * math.pi / 6
        for r in range(4, 14):
            for d in (-.16, 0, .16):
                c.dot(round(15.5 + r * math.cos(a + d)), round(15.5 + r * math.sin(a + d)), 'V' if d > 0 else 'w' if r > 6 else 'v')
    for n in range(48):
        a = n * math.pi / 24
        c.dot(round(15.5 + 14 * math.cos(a)), round(15.5 + 14 * math.sin(a)), 'K')
    return c.box(13, 13, 18, 18, 'K', 'e')


def hay_cart():
    """a cart with two wheels, piled with hay, three wide and two high"""
    c = Canvas(48, 32)
    for x in range(5, 42):
        top = 11 - round(8 * math.sin((x - 4) / 38 * math.pi)) + (x * 7 % 3)
        for y in range(top, 18):
            c.dot(x, y, 'e' if (x * 5 + y * 3) % 7 else 'w')
        c.dot(x, top - 1, 'K').dot(x, 16, 'W').dot(x, 17, 'W')
    c.box(3, 17, 43, 23, 'K', 't').h_line(4, 42, 18, 'w').h_line(4, 42, 22, 'T').box(42, 20, 47, 23, 'K', 't')
    for cx in (12, 33):
        for n in range(64):
            a = n * math.pi / 32
            c.dot(round(cx + 7 * math.cos(a)), round(23.5 + 7 * math.sin(a)), 'K').dot(round(cx + 6 * math.cos(a)), round(23.5 + 6 * math.sin(a)), 't').dot(round(cx + 5 * math.cos(a)), round(23.5 + 5 * math.sin(a)), 'K')
        for n in range(4):
            a = n * math.pi / 4
            for r in range(-4, 5):
                c.dot(round(cx + r * math.cos(a)), round(23.5 + r * math.sin(a)), 't')
        c.box(cx - 1, 22, cx + 1, 25, 'K', 'e')
    return c


def bale():
    """one bale of hay"""
    c = Canvas(16, 16)
    c.box(1, 2, 14, 14, 'K', 'e').h_line(2, 13, 3, 'w').h_line(2, 13, 4, 'w')
    for x in range(2, 14):
        for y in range(5, 14):
            if (x * 5 + y * 3) % 7 < 2:
                c.dot(x, y, 'W')
    for x in (4, 10):
        c.v_line(x, 3, 13, 't')
    return c.h_line(2, 13, 13, 'v')


def hitching_rail():
    """the rail to tie a MUDSDALE to, two wide"""
    c = Canvas(32, 16)
    c.box(1, 5, 30, 8, 'K', 't').h_line(2, 29, 6, 'w')
    for x in (4, 24):
        c.box(x, 3, x + 3, 15, 'K', 't').v_line(x + 1, 4, 14, 'w')
    return c.art(14, 8, [' KK ', 'KeeK', 'K  K', 'KeeK', ' KK '])


def water_trough():
    c = Canvas(32, 16)
    return c.box(1, 3, 30, 14, 'K', 't').h_line(2, 29, 4, 'w').box(3, 5, 28, 9, 'K', 'G').h_line(5, 13, 7, 'g').h_line(18, 24, 8, 'g').h_line(2, 29, 12, 'T').rect(6, 10, 6, 13, 'K').rect(25, 10, 25, 13, 'K')


def ranch_gate():
    """the ranch's gate: two trunks and a board across, five wide and four high, three to walk through"""
    c = Canvas(80, 64)
    for x in (4, 69):
        c.box(x, 6, x + 6, 63, 'K', 't').v_line(x + 1, 7, 62, 'w').v_line(x + 5, 7, 62, 'T')
    c.box(0, 9, 79, 14, 'K', 't').h_line(1, 78, 10, 'w').h_line(1, 78, 13, 'T')
    c.box(12, 17, 67, 31, 'K', 'R').h_line(13, 66, 18, 'r').h_line(13, 66, 30, 'q').v_line(20, 14, 17, 'K').v_line(59, 14, 17, 'K')
    write(c, 21, 20, 'RANCH', '*', 2)
    return c
