"""Buildings of the west coast: white houses under blue tiles, houses in the cliff, an aquarium, a laboratory, a hotel, the tower on the tidal island."""
import math

from canvas import Canvas
from castles import battlement, cone, SLIT
from grounds import GOLD
from parts import (ashlar, awning, DOOR, eave, GLASS_DOOR, hip_roof, ROUND_DORMER, slates, SMALL_WINDOW, TALL_WINDOW, tiles, wall, WINDOW)

FISH = ['       KKKK        ', '     KKeeeeKK   KK ', '    KeeeeeeeeK KeK ', '   Ke*eeeKeeeeKeeK ', '  KeK*eeeKeeeeeeeK ', '  KeeeeeKeeeeeeeK  ', '   KeeeeeKeeeKeeeK ', '    KeeeeeeeK KeeK ',
        '     KKeeeKK   KKK ', '       KKK         ']
SHELL = ['     KKKKKK     ', '   KKttttttKK   ', '  KttKKKKKKttK  ', ' KttKttttttKttK ', ' KtKttKKKKttKtK ', ' KtKtKttttKtKtK ', ' KtKtKtKKtKtKtK ', ' KtKtKttKtKtKtK ', ' KtKttKKKtKttTK ', ' KttKtttttKtTK  ',
         '  KttKKKKKttTTK ', '   KKttttTTKKTK ', '     KKKKKK  KK ']
BIKE = ['      KK    KKK ', '       K    K   ', '       KKKKKK   ', '  KKK  eK   eKKK', ' K   KKe K eK  K', 'K    KKe  Ke KK ', 'K   K  KeKKK  KK', 'K  KKKKK K  KK K', ' K   K   K  K  K', '  KKK    KK KKK ']


def bluff_house(wide=4, door=32, windows=(8,)):
    """a low white house, its blue roof held against the sea wind"""
    c = Canvas(wide * 16, 64)
    hip_roof(c, 0, 4, c.w - 1, 31, 6, 'tiles')
    y = eave(c, 0, c.w - 1, 31)
    wall(c, 2, y, c.w - 3, 63, 'plaster', corners=False)
    for x in windows:
        c.art(x, 42, [r for r in WINDOW[:13]] + [WINDOW[13]])
    return c.art(door, 48, DOOR)


def cliff_house(wide=4, door=16, windows=(40,)):
    """a front cut into the rock, four high: no roof but the cliff, a stone arch round the door, a ledge over it"""
    c = Canvas(wide * 16, 64)
    m = c.w - 1

    def rock(x, y):
        # ledges: pale on top, dark under, broken by a few cracks
        r = (y + round(2 * math.sin(x * .19))) % 10
        crack = (x * 3 + (y + round(2 * math.sin(x * .19))) // 10 * 17) % 41 < 3
        return 'V' if r == 9 else 'w' if r < 2 else 'v' if r > 6 or crack else 'W'
    top = lambda x: 5 + round(2 * math.sin(x * .13) + 1.4 * math.sin(x * .31 + 1))
    side = lambda y: round(1.5 + 1.4 * math.sin(y * .4))
    c.fill(lambda x, y: y >= top(x) and side(y) <= x <= m - side(y + 9), rock)
    for x in range(c.w):
        t = top(x)
        c.dot(x, t + 1, '*'); c.dot(x, t + 2, 'w')
    c.outline('K')
    c.rect(6, 30, m - 6, 61, 'W').box(6, 30, m - 6, 62, 'V').h_line(7, m - 7, 31, 'w')
    c.box(3, 22, m - 3, 29, 'K', 'R').h_line(4, m - 4, 23, 'r').h_line(4, m - 4, 28, 'Q')
    for x in range(4, m - 3):
        for y in range(24, 28):
            c.dot(x, y, tiles(x, y))
    c.art(door, 48, DOOR)
    for x in windows:
        c.art(x, 40, WINDOW)
    return c.h_line(side(63), m - side(8), 63, 'K')


def porthole(c, x, y, r=11):
    for a in range(-r, r + 2):
        for b in range(-r, r + 2):
            d = math.hypot(a - .5, b - .5)
            if d <= r + .4:
                c.dot(x + a, y + b, 'K' if d > r - .6 else 'w' if d > r - 2 else 'v' if d > r - 3 else 'K' if d > r - 4 else '*' if a + b < -6 and a < -2 and a + b > -9 else 'g' if a + b < 0 else 'G')


def aquarium():
    """a white hall whose blue roof swells like a wave, eight wide; round windows and a fish over the doors"""
    c = Canvas(128, 112)
    for x in range(2, 126):
        top = 40 - round(34 * math.sin((x - 2) / 123 * math.pi) ** .55)
        for y in range(top, 53):
            f = (x - 2) / 123
            c.dot(x, y, 'K' if y == top else '*' if y == top + 1 else 'r' if y < top + 4 else 'q' if (x // 4 + y // 8) % 2 == 0 and y % 8 == 7 else ('Q' if f > .9 else 'q') if x % 16 == 15 else 'r' if x % 16 == 0 and f < .5 else 'R')
    c.v_line(2, 38, 52, 'K').v_line(125, 38, 52, 'K')
    y = eave(c, 0, 127, 50)
    wall(c, 4, y, 123, 111, 'plaster', corners=False)
    c.rect(5, 96, 122, 107, 'R').h_line(5, 122, 95, 'K').h_line(5, 122, 96, 'r').h_line(5, 122, 107, 'K')
    for x in range(5, 123):
        c.dot(x, 100 + round(1.6 * math.sin(x * math.pi / 8)), '*')
    for x in (24, 103):
        porthole(c, x, 76)
    c.box(44, 60, 83, 111, 'K', 'w').rect(45, 61, 46, 110, '*').rect(81, 61, 82, 110, 'v')
    c.art(48, 96, GLASS_DOOR).art(64, 96, GLASS_DOOR).h_line(48, 79, 95, 'K').box(48, 84, 79, 95, 'K', 'G')
    for x in (55, 63, 71):
        c.v_line(x, 85, 94, 'K')
    for x in range(49, 79):
        if x % 8 in (2, 3, 4) and x % 8 != 7:
            c.dot(x, 87 + x % 8, 'g'); c.dot(x, 86 + x % 8, 'g')
    c.box(44, 20, 83, 44, 'K', '*').box(46, 22, 81, 42, 'v').art(54, 27, FISH)
    c.box(50, 64, 77, 80, 'K', 'g')
    for k, (x, y) in enumerate(((54, 69), (64, 73), (69, 67))):
        c.art(x, y, ['  ee e', 'eKeee ', '  ee e'])
    return c


def laboratory():
    """a white laboratory with a flat roof and a shell in stone over its door, six wide"""
    c = Canvas(96, 80)
    c.box(2, 6, 93, 31, 'K', 'w').box(5, 9, 90, 28, 'v', 'W')
    for x in (10, 66):
        c.box(x, 13, x + 19, 25, 'K', 'v').h_line(x + 1, x + 18, 14, 'w')
        for k in range(x + 3, x + 18, 3):
            c.v_line(k, 16, 23, 'V')
    c.h_line(3, 92, 7, '*')
    c.box(0, 30, 95, 36, 'K', 'R').h_line(1, 94, 31, 'r').h_line(1, 94, 35, 'q')
    wall(c, 2, 37, 93, 79, 'plaster', corners=False)
    for x in (8, 24, 72):
        c.art(x - (4 if x == 72 else 0) // 8 * 8, 48, TALL_WINDOW[:9] + ['  KKKKKKKKKKKK  '])
    c.box(36, 10, 59, 30, 'K', '*').art(40, 14, SHELL)
    c.h_line(3, 92, 66, 'R').h_line(3, 92, 67, 'q')
    c.box(44, 56, 67, 61, 'K', 'R').h_line(45, 66, 57, 'r').v_line(45, 62, 78, 'V').v_line(66, 62, 78, 'V')
    return c.art(48, 64, GLASS_DOOR)


def sea_hotel():
    """a white hotel on the front with blue blinds, six wide and seven high"""
    c = Canvas(96, 112)
    hip_roof(c, 0, 4, 95, 31, 8, 'tiles')
    for x in (16, 64):
        c.art(x, 14, ROUND_DORMER)
    y = eave(c, 0, 95, 31)
    wall(c, 2, y, 93, 111, 'plaster', corners=False)
    for y in (40, 64):
        for x in (8, 32, 48, 72):
            c.art(x, y, TALL_WINDOW)
        c.h_line(3, 92, y + 20, 'v').h_line(3, 92, y + 21, 'w')
    c.box(24, 82, 71, 91, 'K', 'e').h_line(25, 70, 83, '*')
    for k in range(3):
        c.art(37 + k * 8, 84, ['  *  ', '*****', ' *** ', ' * * '])
    awning(c, 28, 91, 67, 'R*', 3)
    c.art(40, 96, GLASS_DOOR).art(8, 95, SMALL_WINDOW).art(72, 95, SMALL_WINDOW)
    return c


def sea_tower():
    """The tower on the tidal island: white stone in three steps, round, with small turrets, on rock. Nine wide, sixteen high."""
    c = Canvas(144, 256)
    mid = 71.5

    def drum(y0, y1, r, cap=True):
        for y in range(y0, y1 + 1):
            for x in range(144):
                d = x - mid
                if abs(d) <= r:
                    f = d / r
                    # the courses bend round the drum
                    sag = round(4 * math.sqrt(max(0, 1 - f * f))) - 4
                    u = round(math.asin(max(-1, min(1, f))) * r)
                    k = ashlar(u + 400, y - sag, 8, 16)
                    if f > .72:
                        k = 'V'if k == 'v' else 'v'
                    elif f > .45:
                        k = 'v' if k in 'vW' else 'W'
                    elif f < -.7 and k != 'v':
                        k = '*' if k == 'w' else 'w'
                    c.dot(x, y, 'K' if abs(d) > r - 1 else k)
        if cap:
            a, b = round(mid - r - 2), round(mid + r + 2)
            c.box(a, y0 - 4, b, y0 + 2, 'K', 'w').h_line(a + 1, 70, y0 - 3, '*').h_line(a + 1, b - 1, y0 + 1, 'v').h_line(a + 3, b - 3, y0 + 3, 'V')
    def hat(x0, tip, base, w):
        cone(c, x0, tip, base, w)
        c.box(x0 - 1, base - 1, x0 + w, base + 3, 'K', 'w').h_line(x0, x0 + w - 1, base + 2, 'v')
    # the lowest and widest drum, with a turret on each side
    drum(150, 235, 52)
    battlement(c, 20, 123, 138)
    for x in (4, 116):
        c.fill(lambda a, y: True, ashlar, (x + 1, 150, x + 22, 238))
        for y in range(150, 239):
            c.dot(x + 1, y, 'K'); c.dot(x + 22, y, 'K'); c.dot(x + 2, y, '*'); c.dot(x + 3, y, 'w')
            for k in (18, 19, 20, 21):
                c.dot(x + k, y, 'V' if k > 19 else 'v')
        hat(x, 122, 150, 24)
        for y in (164, 196):
            c.art(x + 9, y, SLIT)
    drum(92, 145, 38)
    for x in (48, 80):
        for y in (104, 172):
            c.art(x, y, TALL_WINDOW[:9] + ['  KKKKKKKKKKKK  '])
    c.art(64, 112, TALL_WINDOW)
    drum(48, 90, 25)
    c.art(64, 56, ROUND_DORMER).art(64, 72, ROUND_DORMER[:0])
    hat(44, 4, 46, 56)
    c.v_line(71, 0, 5, 'K').v_line(72, 0, 5, 'K')
    # the gate
    for y in range(196, 240):
        for x in range(48, 96):
            d = math.hypot(x - mid, y - 218) if y < 218 else abs(x - mid)
            if d <= 20:
                c.dot(x, y, 'K' if d > 18.9 else '*' if d > 17 and x < 72 else 'w' if d > 15.5 else 'V' if d > 14.5 else 'K')
    c.box(60, 186, 83, 195, 'K', 'e').h_line(61, 82, 187, '*')
    # rock, and steps up to the gate
    for y in range(226, 256):
        half = 60 + (y - 226) * .4 + 3 * math.sin(y * .7)
        for x in range(144):
            d = x - mid
            line = 231 + 3 * math.sin(x * .3) + 2 * math.sin(x * .71 + 1)
            if abs(d) <= half and y >= line and abs(d) > 15:
                bend = y - line + 2 * math.sin(x * .13)
                r, crack = int(bend) % 9, (x * 3 + int(bend) // 9 * 23) % 47 < 3
                c.dot(x, y, 'K' if abs(d) > half - 1 or y < line + 1 else '*' if r == 1 else 'V' if r == 8 else 'v' if r > 5 or crack else 'W')
    for y in range(238, 256):
        for x in range(56, 88):
            c.dot(x, y, 'K' if x in (56, 87) else ('*', 'W', 'v', 'V')[y % 4])
    c.h_line(12, 55, 255, 'K').h_line(88, 131, 255, 'K')
    c.art(64, 224, [r for r in DOOR])
    return c.rect(60, 240, 83, 240, 'K')


def white_rail(near):
    """a rail of white iron along the sea front"""
    c = Canvas(16, 16, GOLD)
    n, e, s, w = near & 1, near & 2, near & 4, near & 8
    if e or w or not (n or s):
        a, b = 0 if w else 7, 15 if e else 8
        for y in (3, 8):
            c.h_line(a, b, y, 'K').h_line(a, b, y + 1, '*').h_line(a, b, y + 2, 'c').h_line(a, b, y + 3, 'K')
    if n or s:
        a, b = 0 if n else 3, 15 if s else 13
        c.v_line(6, a, b, 'K').v_line(7, a, b, '*').v_line(8, a, b, 'c').v_line(9, a, b, 'K')
    if not (n and s) and not (e and w) or (n or s) and (e or w):
        c.box(5, 0, 10, 15, 'K', 'a').v_line(6, 1, 14, '*').v_line(9, 1, 14, 'd')
    elif e and w:
        c.box(6, 1, 9, 15, 'K', 'a').v_line(7, 2, 14, '*')
    return c
