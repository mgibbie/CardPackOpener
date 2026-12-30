"""The big city's buildings: terraces of cream stone under slate mansards, the hotel, the museum, the station, the tower."""
import math

from canvas import Canvas
from houses import CUP, gable, HAT
from parts import (ashlar, awning, bricks, CHIMNEY, DOOR, DORMER, eave, GLASS_DOOR, hip_roof, ROUND_DORMER, SHOP_WINDOW, slates, tiles, TALL_WINDOW, wall)

STEEL_COLOURS = '39416a dee6f6 b4c5e6 8394c5 626aa4 ffeea4 eec552 b48339 cdffff 83deee 4aacd5 fff6de e6d5b4 ffffff bda483'.split()
STEEL = {' ': 0, 'K': 1, 'r': 2, 'R': 3, 'q': 4, 'Q': 5, 'y': 6, 'Y': 7, 'o': 8, 'g': 9, 'G': 10, 'B': 11, 'w': 12, 'W': 13, '*': 14, 'v': 15}
OBELISK_COLOURS = '414a6a ffffff e6e6ee c5c5d5 9494b4 83de8b 319c4a 8bbdff 3962cd ff9cde cd4194 ff8b73 c52939 ffee73 deac29'.split()
OBELISK = {' ': 0, 'K': 1, '*': 2, 'w': 3, 'W': 4, 'v': 5}
GEMS = {'green': (6, 7), 'blue': (8, 9), 'magenta': (10, 11), 'red': (12, 13), 'yellow': (14, 15)}


def terrace(wide=6, foot='door', floors=2, dormer=DORMER, sign=None, stripes='e*'):
    """One house of a terrace. Its walls and its roof run to the edges of its tiles, so that two of them touch and make a street.
    foot: 'door' (a wooden door between windows), 'shop' (blind and shop windows, glass door to the right), 'cafe' (door in the middle)"""
    tall = 56 + 24 * floors + 40
    c = Canvas(wide * 16, tall)
    w = c.w
    c.fill(lambda x, y: True, slates, (0, 12, w - 1, 47))
    c.h_line(0, w - 1, 8, 'K').h_line(0, w - 1, 9, '*').h_line(0, w - 1, 10, 'r').h_line(0, w - 1, 11, 'Q')
    for x in range(8, w, 32):
        c.art(x, 24, dormer)
    c.art(0, 0, CHIMNEY)
    y = 46
    c.h_line(0, w - 1, y, 'K').h_line(0, w - 1, y + 1, '*').h_line(0, w - 1, y + 2, 'w').h_line(0, w - 1, y + 3, 'v').h_line(0, w - 1, y + 4, 'K')
    c.fill(lambda x, y: True, ashlar, (0, y + 5, w - 1, tall - 1))
    c.h_line(0, w - 1, y + 5, 'V').h_line(0, w - 1, y + 6, 'v')
    for f in range(floors):
        y = 56 + 24 * f
        for x in range(8, w, 32):
            if not sign or f < floors - 1 or abs(x + 8 - w / 2) > 16:      # the sign hangs there
                c.art(x, y, TALL_WINDOW)
        c.h_line(0, w - 1, y + 20, 'v').h_line(0, w - 1, y + 21, 'w')
    y = 56 + 24 * floors
    c.h_line(0, w - 1, y, 'K').h_line(0, w - 1, y + 1, '*').h_line(0, w - 1, y + 2, 'w').h_line(0, w - 1, y + 3, 'V')
    if foot == 'door':
        for x in range(8, w, 32):
            if abs(x + 8 - w / 2) > 16:
                c.art(x, y + 16, TALL_WINDOW[:9] + ['  KKKKKKKKKKKK  '])
        c.art(w // 2 // 16 * 16, tall - 16, DOOR)
    else:
        door = w - 32 if foot == 'shop' else w // 2 // 16 * 16
        x = 8
        while x + 24 <= w - 8:
            if x + 24 <= door or x >= door + 16:
                c.art(x, tall - 16, SHOP_WINDOW)
                x += 24
            else:
                x += 8
        c.rect(0, tall - 4, w - 1, tall - 2, 'v')
        c.art(door, tall - 16, GLASS_DOOR)
        awning(c, 4, y + 8, w - 5, stripes)
        if sign:
            c.box(w // 2 - 10, y - 14, w // 2 + 9, y + 1, 'K', '*')
            c.art(w // 2 - 7, y - 12, sign)
    c.h_line(0, w - 1, tall - 1, 'K').v_line(0, 51, tall - 1, 'V').v_line(w - 1, 51, tall - 1, 'V')
    return c


def corner_house():
    """the end of a terrace: a round tower under a slate cone, four wide"""
    c = Canvas(64, 144)
    for y in range(2, 40):                          # the cone
        half = 3 + (y - 2) * .75
        for x in range(64):
            d = x - 31.5
            if abs(d) <= half:
                f = d / half
                k = slates(x, y)
                c.dot(x, y, 'r' if f < -.55 and k == 'R' else 'q' if f > .5 and k in 'rR' else 'Q' if f > .5 and k == 'q' else k)
                if abs(d) > half - 1:
                    c.dot(x, y, 'K')
    c.rect(31, 0, 32, 3, 'K').h_line(29, 34, 2, 'K')
    c.fill(lambda x, y: True, ashlar, (4, 40, 59, 143))
    for y in range(44, 144):
        c.dot(5, y, 'w'); c.dot(6, y, '*'); c.dot(56, y, 'v'); c.dot(57, y, 'v'); c.dot(58, y, 'V')
    c.v_line(4, 40, 143, 'K').v_line(59, 40, 143, 'K')
    for y in (40, 92):
        c.box(2, y, 61, y + 4, 'K', 'w').h_line(3, 60, y + 3, 'v').h_line(3, 30, y + 1, '*').h_line(5, 58, y + 5, 'V')
    for y in (48, 72, 100):
        c.art(8, y, TALL_WINDOW).art(24, y, TALL_WINDOW).art(40, y, TALL_WINDOW, flip=True)
    c.rect(5, 124, 58, 143, 0)
    c.fill(lambda x, y: True, ashlar, (5, 116, 58, 142))
    c.art(24, 128, DOOR).h_line(4, 59, 143, 'K')
    c.v_line(5, 116, 142, 'w').v_line(58, 116, 142, 'V')
    return c.art(24, 24, ROUND_DORMER)


def columns(c, y0, y1, xs):
    for x in xs:
        c.box(x, y0 + 4, x + 7, y1 - 4, 'K', 'W').v_line(x + 1, y0 + 5, y1 - 5, '*').v_line(x + 2, y0 + 5, y1 - 5, 'w').v_line(x + 6, y0 + 5, y1 - 5, 'v')
        c.box(x - 1, y0, x + 8, y0 + 4, 'K', 'w').box(x - 1, y1 - 4, x + 8, y1, 'K', 'w')


def museum():
    """a temple of the arts, eight wide: a pediment over six columns, and broad steps"""
    c = Canvas(128, 112)
    c.fill(lambda x, y: True, slates, (4, 8, 123, 39))
    c.box(4, 8, 123, 39, 'K').h_line(5, 122, 9, '*').h_line(5, 122, 10, 'r').v_line(5, 9, 38, '*').v_line(122, 9, 38, 'Q')
    y = eave(c, 2, 125, 37)
    wall(c, 4, y, 123, 111, 'ashlar', corners=False)
    c.rect(24, 52, 103, 103, 'V').rect(24, 52, 103, 55, 'K')
    c.art(56, 64, TALL_WINDOW[:9] + ['  KKKKKKKKKKKK  '])
    c.art(56, 88, GLASS_DOOR)
    columns(c, 52, 103, (24, 40, 80, 96))
    for k in range(4):
        c.h_line(20, 107, 104 + k * 2, '*' if k < 2 else 'w').h_line(20, 107, 105 + k * 2, 'v')
    c.v_line(20, 104, 111, 'K').v_line(107, 104, 111, 'K')
    c.art(56, 88, GLASS_DOOR)
    for k in range(22):                              # the pediment
        c.h_line(63 - k * 2 - 1, 64 + k * 2 + 1, 26 + k, 'W')
        for j, s in enumerate('K*wvK'):
            for m in (0, 1):
                c.dot(63 - k * 2 - m, 24 + k + j, s); c.dot(64 + k * 2 + m, 24 + k + j, s if s != '*' else 'w')
    c.box(18, 46, 109, 52, 'K', 'w').h_line(19, 108, 47, '*').h_line(19, 108, 51, 'v')
    for a in range(-6, 8):
        for b in range(-6, 8):
            d = math.hypot(a - .5, b - .5)
            if d < 6.4:
                c.dot(63 + a, 38 + b, 'K' if d > 5.4 else 'e' if d > 3 else '*')
    for x in (10, 110):
        c.box(x, 60, x + 7, 83, 'K', 'v').rect(x + 2, 62, x + 5, 81, 'W')
    return c.h_line(4, 123, 111, 'K')


def station(name='bricks'):
    """a brick hall with a great arched window over the doors and a clock, eight wide"""
    c = Canvas(128, 112)
    c.fill(lambda x, y: True, tiles if name == 'tiles' else slates, (4, 16, 123, 47))
    c.box(4, 16, 123, 47, 'K').h_line(5, 122, 17, '*').h_line(5, 122, 18, 'r').v_line(5, 17, 46, '*').v_line(122, 17, 46, 'Q')
    y = eave(c, 2, 125, 45)
    wall(c, 4, y, 123, 111, 'bricks')
    c.fill(lambda x, y: True, bricks, (32, 24, 95, 111))
    c.v_line(32, 24, 111, 'K').v_line(95, 24, 111, 'K').v_line(33, 24, 110, 'w').v_line(94, 24, 110, 'V')
    for k in range(18):                              # a stepped gable
        c.h_line(63 - k * 2 + 1, 64 + k * 2 - 1, 7 + k, 'W')
    for k in range(17):
        for j, s in enumerate('K**wK'):
            for m in (0, 1):
                c.dot(63 - k * 2 - m, 5 + k + j, s); c.dot(64 + k * 2 + m, 5 + k + j, s)
    c.box(28, 22, 34, 28, 'K', '*').box(93, 22, 99, 28, 'K', 'w')
    for a in range(-8, 10):
        for b in range(-8, 10):
            d = math.hypot(a - .5, b - .5)
            if d <= 8.4:
                c.dot(63 + a, 32 + b, 'K' if d > 7.4 else 't' if d > 6 else '*')
    c.v_line(63, 27, 32, 'K').h_line(63, 67, 32, 'K')
    for y in range(44, 96):
        for x in range(40, 88):
            d = math.hypot(x - 63.5, y - 66) if y < 66 else abs(x - 63.5)
            if d <= 22:
                c.dot(x, y, 'K' if d > 20.9 else '*' if d > 19 else 'w' if d > 18 else 'K' if d > 17 else
                      't' if min(x, 127 - x) % 8 == 7 or y in (66, 67, 78) else 'g' if (min(x, 127 - x) + y) % 24 < 9 else 'G')
    c.rect(42, 80, 85, 95, 'v').h_line(42, 85, 80, 'K').h_line(42, 85, 81, 'w')
    c.art(48, 96, GLASS_DOOR).art(64, 96, GLASS_DOOR)
    c.box(40, 82, 87, 93, 'K', 'e').h_line(41, 86, 83, '*')
    for x in (12, 100):
        for y in range(58, 100):
            for k in range(16):
                d = math.hypot(k - 7.5, y - 66) if y < 66 else abs(k - 7.5)
                if d <= 8:
                    c.dot(x + k, y, 'K' if d > 6.9 else 'w' if d > 5.6 else 'K' if d > 4.6 else 't' if y in (74, 84) else 'g' if (k + y) % 12 < 5 else 'G')
        c.h_line(x - 1, x + 16, 99, 'K').h_line(x - 1, x + 16, 100, 'w').h_line(x - 1, x + 16, 101, 'K')
    return c


def hotel():
    """the grand hotel: a tall dark front with gold, seven wide and ten high"""
    c = terrace(8, 'cafe', 4, ROUND_DORMER)
    y = 56 + 24 * 4
    c.box(32, y - 10, 95, y + 3, 'K', 'e').h_line(33, 94, y - 9, '*').box(35, y - 7, 92, y, 'V')
    for k in range(5):                               # five stars
        x = 40 + k * 11
        c.art(x, y - 6, ['  *  ', '*****', ' *** ', ' * * '])
    return c


def gate_house():
    """the little guard houses where a road leaves the city, five wide"""
    c = Canvas(80, 64)
    c.fill(lambda x, y: True, slates, (0, 4, 79, 23))
    c.box(0, 4, 79, 23, 'K').h_line(1, 78, 5, '*').h_line(1, 78, 6, 'r').v_line(1, 5, 22, '*').v_line(78, 5, 22, 'Q')
    y = eave(c, 0, 79, 23)
    wall(c, 2, y, 77, 63, 'ashlar', corners=False)
    for x in (8, 56):
        c.box(x, 32, x + 15, 47, 'K', 't').box(x + 2, 34, x + 13, 45, 'K', 'G').rect(x + 3, 35, x + 7, 38, 'g').v_line(x + 8, 35, 44, 't')
    c.box(26, 27, 53, 63, 'K', 'w').box(29, 40, 50, 63, 'K').rect(30, 41, 49, 63, 'T')
    for k in range(2):
        x = 30 + 10 * k
        c.box(x, 42, x + 9, 62, 'K', 'G').rect(x + 1, 43, x + 5, 50, 'g').rect(x + 1, 51, x + 3, 54, 'g')
    c.box(30, 30, 49, 37, 'K', 'e').h_line(31, 48, 31, '*').h_line(34, 45, 34, 'w')
    return c.h_line(2, 77, 63, 'K')


def red_cafe():
    """the cafe that is red all over, five wide"""
    c = Canvas(80, 80)
    c.fill(lambda x, y: True, tiles, (0, 8, 79, 31))
    c.box(0, 8, 79, 31, 'K').h_line(1, 78, 9, '*').h_line(1, 78, 10, 'r').v_line(1, 9, 30, '*').v_line(78, 9, 30, 'Q')
    y = eave(c, 0, 79, 31)
    wall(c, 1, y, 78, 79, 'ashlar', corners=False)
    c.box(24, 12, 55, 29, 'K', '*').box(26, 14, 53, 27, 'v').art(33, 15, CUP)
    awning(c, 3, 40, 76, 'e*')
    c.art(8, 56, SHOP_WINDOW).art(48, 56, SHOP_WINDOW)
    c.rect(8, 68, 31, 74, 'V').box(8, 68, 31, 74, 'K').rect(48, 68, 71, 74, 'V').box(48, 68, 71, 74, 'K')
    return c.art(32, 64, GLASS_DOOR)


def obelisk(gem):
    """a white needle with a coloured stone at its top and its foot, two wide and five high"""
    light, dark = GEMS[gem]
    c = Canvas(32, 80, OBELISK)
    for y in range(12, 60):
        half = 5 + (y - 12) * 3 / 48
        for x in range(32):
            d = x - 15.5
            if abs(d) <= half:
                c.dot(x, y, 'K' if abs(d) > half - 1 else '*' if d < -1 else 'w' if d < 1 else 'W' if d < half - 2.5 else 'v')
    for y in range(1, 13):                           # the point
        half = y * .46
        for x in range(32):
            d = x - 15.5
            if abs(d) <= half + .5:
                c.dot(x, y, 'K' if abs(d) > half - .5 else light if d < 0 else dark)
    c.h_line(10, 21, 12, 'K')
    c.box(6, 58, 25, 63, 'K', 'w').h_line(7, 24, 59, '*')
    c.box(3, 63, 28, 79, 'K', 'W').rect(4, 64, 14, 78, 'w').h_line(4, 27, 64, '*').h_line(4, 27, 76, 'v').h_line(3, 28, 75, 'v').rect(25, 65, 27, 78, 'v')
    c.box(10, 66, 21, 74, 'K', dark).rect(11, 67, 15, 70, light).h_line(11, 13, 67, '*')
    return c


def tower():
    """The tower in the middle of the city: a lattice of blue steel on four feet, two galleries, a glass crown. Ten wide, sixteen high."""
    c = Canvas(160, 256, STEEL)
    cx = 79.5

    def half(y):
        return 6 + 62 * max(0, (y - 60) / 196) ** 1.7 + (y - 40) * .03 if y >= 40 else 5
    for y in range(40, 256):
        h = half(y)
        inner = h - 9 - (y - 40) * .07                       # the space between the legs
        for x in range(160):
            d = abs(x - cx)
            if d > h:
                continue
            m = x if x < 80 else 159 - x                    # one half, mirrored
            cross = (m + y) % 8 == 0 or (m - y) % 8 == 0
            if d > h - 1:
                k = 'K'
            elif d > h - 3:
                k = 'r'
            elif d > h - 4:
                k = 'q'
            elif y < 140 or d > inner:
                k = ('r' if (m + y) % 8 == 0 else 'R') if cross else 'Q' if y >= 140 or d > 3 else 'q'
                if y < 140 and d <= 1:
                    k = 'R'
                if y >= 140 and d <= inner + 3:
                    k = 'q' if d > inner + 1 else 'K'
            else:
                k = None
            if k:
                c.dot(x, y, k)
    for y in range(150, 232):                                # a great arch between the feet, gold along its edge
        for x in range(160):
            d = math.hypot((x - cx) / 1.0, (y - 214) / 1.15) if y < 214 else abs(x - cx)
            h = half(y) - 14
            if d >= 44 and abs(x - cx) < h and not c.get(x, y):
                m = x if x < 80 else 159 - x
                c.dot(x, y, 'K' if d < 45 else 'Y' if d < 47 else 'o' if d < 48 else ('R' if (m + y) % 8 == 0 or (m - y) % 8 == 0 else 'Q'))
    for y0, w, t in ((134, 32, 9), (84, 17, 8)):             # galleries
        a, b = int(cx - w) + 1, int(cx + w)
        c.box(a, y0, b, y0 + t, 'K', 'R').h_line(a + 1, b - 1, y0 + 1, 'y').h_line(a + 1, b - 1, y0 + 2, 'Y').h_line(a + 1, b - 1, y0 + t - 1, 'Q')
        for x in range(a + 3, b - 1, 4):
            c.v_line(x, y0 + 4, y0 + t - 2, 'G')
    for y in range(6, 42):                                   # the crown: a long stone of glass in gold claws
        h = 9 * math.sin((y - 5) / 38 * math.pi) ** .7
        for x in range(160):
            d = x - cx
            if abs(d) <= h:
                c.dot(x, y, 'K' if abs(d) > h - 1 else '*' if -5 < d < -2 and 14 < y < 26 else 'g' if d < -1 else 'G' if d < 3 else 'B')
    c.rect(79, 0, 80, 6, 'K').box(68, 40, 91, 46, 'K', 'Y').h_line(69, 90, 41, 'y').h_line(69, 90, 45, 'o')
    for x, s in ((69, 1), (90, -1)):
        for k in range(10):
            c.dot(x + s * (k // 4), 40 - k, 'K'); c.dot(x + s * (k // 4 + 1), 40 - k, 'Y')
    # the hall under the arch
    c.box(48, 216, 111, 255, 'K', 'W')
    c.fill(lambda x, y: True, lambda x, y: {'w': '*', 'W': 'w', 'v': 'W'}[ashlar(x, y)], (49, 217, 110, 254))
    c.box(44, 212, 115, 218, 'K', 'R').h_line(45, 114, 213, 'r').h_line(45, 114, 217, 'q')
    for x in (52, 92):
        c.box(x, 224, x + 15, 247, 'K', 'G').rect(x + 1, 225, x + 5, 246, 'g').v_line(x + 8, 225, 246, 'q').h_line(x + 1, x + 14, 235, 'q')
    c.box(70, 222, 89, 255, 'K', 'Y').h_line(71, 88, 223, 'y')
    for a in (72, 80):
        c.box(a, 232, a + 7, 255, 'K', 'B').rect(a + 1, 233, a + 3, 246, 'G').rect(a + 1, 233, a + 2, 238, 'g')
    c.box(72, 225, 87, 231, 'K', '*').h_line(74, 85, 228, 'q')
    for a, b in ((8, 41), (118, 151)):                       # the feet stand on blocks of stone
        c.box(a, 244, b, 255, 'K', 'w').h_line(a + 1, b - 1, 245, '*').rect(b - 5, 246, b - 1, 254, 'W').h_line(a + 1, b - 1, 251, 'v')
    return c
