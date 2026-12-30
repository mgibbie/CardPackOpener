"""Castles, a palace and what stands in their gardens."""
import math

from canvas import Canvas
from grounds import GOLD, STONE
from houses import gable
from parts import ashlar, DOOR, DORMER, eave, slates, TALL_WINDOW, tiles

ARCH_WINDOW = [
    '    KKKKKKKK    ',
    '   KttttttttK   ',
    '  KtTKKKKKKTtK  ',
    '  KtKggGGGGKtK  ',
    ' KtKggGK*gGGKtK ',
    ' KtKgGGK*GGGKtK ',
    ' KtKGGGK*GGgKtK ',
    ' KtKKKKKKKKKKtK ',
    ' KtKggGK*gGGKtK ',
    ' KtKggGK*gGGKtK ',
    ' KtKgGGK*GGGKtK ',
    ' KtKgGGK*GGgKtK ',
    ' KtKGGGK*GggKtK ',
    ' KtKGGGK*GggKtK ',
    ' KtKKKKKKKKKKtK ',
    ' KTTTTTTTTTTTTK ',
    'KwwwwwwwwwwwwwwK',
    'KKKKKKKKKKKKKKKK']
SLIT = [' KKKK ', 'KwwwwK', 'KwKKvK', 'KwKKvK', 'KwKKvK', 'KwKKvK', 'KwKKvK', 'KwKKvK', 'KwKKvK', 'KvvvvK', ' KKKK ']


def cone(c, x0, y0, y1, w=32, look=slates):
    """a pointed roof w wide with its tip at y0"""
    mid = x0 + w / 2 - .5
    for y in range(y0, y1):
        half = 1 + (y - y0) * (w / 2 - 1) / (y1 - y0)
        for x in range(x0, x0 + w):
            d = x - mid
            if abs(d) <= half:
                f, k = d / half, look(x, y)
                c.dot(x, y, 'K' if abs(d) > half - 1 else '*' if d < -half + 2.2 and y > y0 + 4 else 'r' if f < -.5 and k == 'R' else 'q' if f > .45 and k in 'rR' else 'Q' if f > .45 and k == 'q' else k)
    return c


def flag(c, x, y):
    """a small flag on a pole whose foot is at (x, y)"""
    c.v_line(x, y - 13, y, 'K')
    return c.art(x + 1, y - 13, ['KKKK      ', 'eeeeKKKKK ', 'eeeeeeeeK ', 'eeeeeeeK  ', 'eeeeeeeeK ', 'KKKeeeeeeK', '   KKKKKKK'])


def round_tower(c, x0, tip, roof, foot, windows=(), slits=()):
    """a round tower 32 wide under a pointed roof that ends at `roof`"""
    c.fill(lambda x, y: True, lambda x, y: ashlar(x, y), (x0 + 2, roof, x0 + 29, foot))
    for y in range(roof, foot + 1):
        for a, k in ((3, '*'), (4, '*'), (5, 'w'), (6, 'w'), (23, 'v'), (24, 'v'), (25, 'v'), (26, 'V'), (27, 'V'), (28, 'V')):
            if c.get(x0 + a, y) != c.n('v') or k in '*V':
                c.dot(x0 + a, y, k)
    c.v_line(x0 + 2, roof, foot, 'K').v_line(x0 + 29, roof, foot, 'K').h_line(x0 + 2, x0 + 29, foot, 'K')
    c.box(x0, roof - 1, x0 + 31, roof + 4, 'K', 'w').h_line(x0 + 1, x0 + 14, roof, '*').h_line(x0 + 1, x0 + 30, roof + 3, 'v').h_line(x0 + 3, x0 + 28, roof + 5, 'V')
    cone(c, x0, tip, roof)
    for y in windows:
        c.art(x0 + 8, y, TALL_WINDOW[:9] + ['  KKKKKKKKKKKK  '])
    for y in slits:
        c.art(x0 + 13, y, SLIT)
    return c


def battlement(c, x0, x1, y, period=8):
    """merlons along the top of a wall; the wall goes on at y + 8"""
    for x in range(x0, x1 + 1, period):
        c.box(x, y, min(x + 5, x1), y + 8, 'K', 'W').h_line(x + 1, min(x + 4, x1), y + 1, '*').v_line(min(x + 4, x1), y + 2, y + 7, 'v')
    return c.box(x0, y + 7, x1, y + 11, 'K', 'w').h_line(x0 + 1, x1 - 1, y + 10, 'v')


def castle():
    """an old castle of grey stone: two round towers, a wall with a gate between them, a keep behind; nine wide"""
    c = Canvas(144, 144)
    c.fill(lambda x, y: True, ashlar, (40, 24, 103, 80)).v_line(40, 24, 80, 'K').v_line(103, 24, 80, 'K')
    c.rect(41, 24, 42, 80, 'w').rect(100, 24, 102, 80, 'V')
    battlement(c, 37, 106, 16)
    for x in (53, 69, 85):
        c.art(x, 40, SLIT)
    c.fill(lambda x, y: True, ashlar, (28, 72, 115, 143))
    battlement(c, 29, 114, 64)
    c.h_line(28, 115, 76, 'V')
    round_tower(c, 0, 8, 48, 143, slits=(64, 96))
    round_tower(c, 112, 8, 48, 143, slits=(64, 96))
    for y in range(92, 143):                             # the gate
        for x in range(48, 96):
            d = math.hypot(x - 71.5, y - 116) if y < 116 else abs(x - 71.5)
            if d <= 20:
                bar = x % 8 in (3, 4) or y % 8 == 1
                c.dot(x, y, 'K' if d > 18.9 else '*' if d > 17 and x < 72 else 'w' if d > 15.5 else 'V' if d > 14.5 else 'K' if d > 13.5 else ('t' if x % 8 == 3 else 'T') if y < 122 and bar else 'K')
    c.h_line(30, 113, 143, 'K').rect(58, 142, 85, 143, 'K')
    c.box(60, 80, 83, 91, 'K', 'e').h_line(61, 82, 81, '*').art(68, 82, ['  ** ', ' ****', '*****', ' *** ', '  *  '])
    c.art(64, 128, DOOR)
    return c


def chateau():
    """a pale country house between two round towers with flags, eleven wide"""
    c = Canvas(176, 128)
    c.fill(lambda x, y: True, slates, (24, 28, 151, 63))
    c.h_line(24, 151, 28, 'K').h_line(24, 151, 29, '*').h_line(24, 151, 30, 'r').h_line(24, 151, 31, 'Q')
    for x in (40, 120):
        c.art(x, 40, DORMER)
    y = eave(c, 24, 151, 61)
    c.fill(lambda x, y: True, ashlar, (24, y, 151, 127)).h_line(24, 151, y, 'V').h_line(24, 151, y + 1, 'v')
    for x in (40, 120):
        for w in (72, 96):
            c.art(x, w, TALL_WINDOW)
    c.h_line(24, 151, 92, 'v').h_line(24, 151, 93, 'w')
    c.fill(lambda x, y: True, ashlar, (64, 56, 111, 127))
    for k in range(24):
        c.h_line(87 - k, 88 + k, 32 + k, 'W')
    gable(c, 87, 27, 27)
    c.v_line(64, 54, 127, 'K').v_line(111, 54, 127, 'K').rect(65, 58, 66, 126, 'w').rect(109, 58, 110, 126, 'V')
    c.box(80, 42, 95, 57, 'K', 'e').h_line(81, 94, 43, '*').art(83, 46, ['   **   ', ' ****** ', '********', ' ****** ', '   **   ']).h_line(81, 94, 56, 'V')
    c.art(80, 72, TALL_WINDOW).art(64, 72, TALL_WINDOW).art(96, 72, TALL_WINDOW, flip=True)
    c.v_line(64, 72, 88, 'K').v_line(111, 72, 88, 'K')
    c.box(72, 100, 103, 106, 'K', 'w').h_line(73, 102, 101, '*').h_line(73, 102, 105, 'v')
    for x in (74, 97):
        c.box(x, 106, x + 4, 127, 'K', 'W').v_line(x + 1, 107, 126, '*').v_line(x + 3, 107, 126, 'v')
    c.art(80, 112, DOOR)
    round_tower(c, 0, 14, 48, 127, windows=(72, 96))
    round_tower(c, 144, 14, 48, 127, windows=(72, 96))
    flag(c, 15, 14); flag(c, 159, 14)
    return c.h_line(24, 151, 127, 'K')


URN = ['  KK  ', ' KttK ', 'KtttTK', ' KtTK ', '  KK  ', ' KTTK ']


def palace():
    """a long palace of cream and gold, fifteen wide: two rows of arched windows under a balustrade, the middle higher under a blue roof"""
    c = Canvas(240, 128)
    c.fill(lambda x, y: True, ashlar, (4, 40, 235, 127))
    for x in range(8, 232):                              # balustrade
        for y in range(29, 38):
            c.dot(x, y, 'K' if y in (29, 37) else '*' if y == 30 else 'w' if y == 31 else 'v' if y == 32 else 'w' if x % 4 in (1, 2) else 'V')
    c.box(4, 27, 9, 39, 'K', 'w').box(230, 27, 235, 39, 'K', 'w')
    for x in (4, 230, 37, 69, 165, 197):
        c.art(x, 21, URN)
    c.box(2, 37, 237, 42, 'K', 't').h_line(3, 236, 38, 'e').h_line(3, 236, 41, 'T')
    c.v_line(4, 42, 127, 'K').v_line(235, 42, 127, 'K').h_line(5, 234, 43, 'V').h_line(5, 234, 44, 'v')
    c.box(2, 82, 237, 86, 'K', 't').h_line(3, 236, 83, 'e').h_line(5, 234, 87, 'V')
    for x in range(16, 224, 32):
        for w in (48, 96):
            c.art(x, w, ARCH_WINDOW)
    for x in range(3, 240, 32):                          # flat pillars between them
        if x < 230 or x == 227:
            a = x - 3 if x > 3 else 6
            c.rect(a, 45, a + 7, 81, 'w').v_line(a, 45, 81, 'v').v_line(a + 7, 45, 81, 'V').v_line(a + 1, 45, 81, '*').rect(a, 88, a + 7, 126, 'w').v_line(a, 88, 126, 'v').v_line(a + 7, 88, 126, 'V').v_line(a + 1, 88, 126, '*')
            for y in (45, 78, 88, 123):
                c.rect(a, y, a + 7, y + 3, 't').h_line(a, a + 7, y, 'e').h_line(a, a + 7, y + 3, 'T')
    # the middle
    c.fill(lambda x, y: True, ashlar, (80, 34, 159, 127))
    for y in range(4, 34):                               # a curved roof
        half = 28 + 14 * ((y - 4) / 30) ** 2
        for x in range(240):
            d = x - 119.5
            if abs(d) <= half:
                k = slates(x, y)
                c.dot(x, y, 'K' if abs(d) > half - 1 else '*' if d < 2.2 - half else 'Q' if d > half - 3 else k)
    c.box(88, 2, 151, 6, 'K', 't').h_line(89, 150, 3, 'e')
    for a in range(-7, 9):
        for b in range(-7, 9):
            d = math.hypot(a - .5, b - .5)
            if d < 7.5:
                c.dot(119 + a, 20 + b, 'K' if d > 6.5 else 't' if d > 5 else 'K' if d > 4.2 else 'g' if a + b < 0 else 'G')
    c.box(76, 34, 163, 42, 'K', 't').h_line(77, 162, 35, 'e').h_line(77, 162, 41, 'T').h_line(77, 162, 38, 'T').h_line(77, 162, 39, 'e')
    c.v_line(80, 42, 127, 'K').v_line(159, 42, 127, 'K')
    for x in (96, 112, 128):
        c.art(x, 48, ARCH_WINDOW)
    c.box(78, 70, 161, 76, 'K', 'w').h_line(79, 160, 71, '*').h_line(79, 160, 75, 'v')
    for x in range(82, 160, 4):
        c.v_line(x, 66, 70, 'T').v_line(x + 1, 66, 70, 't')
    c.h_line(80, 159, 65, 'K').h_line(80, 159, 66, 'e')
    c.rect(98, 78, 141, 126, 'V')
    for x in (82, 98, 134, 150):
        c.box(x, 77, x + 7, 123, 'K', 'w').v_line(x + 1, 80, 120, '*').v_line(x + 6, 80, 120, 'v')
        for y in (76, 121):
            c.box(x - 1, y, x + 8, y + 5, 'K', 't').h_line(x, x + 7, y + 1, 'e')
    c.box(109, 90, 130, 127, 'K', 't').box(111, 92, 128, 127, 'K', 'T').v_line(110, 91, 126, 'e').h_line(110, 129, 91, 'e')
    for x in (112, 120):
        c.box(x, 94, x + 7, 126, 'T', 't').box(x + 2, 97, x + 5, 107, 'T', 'e').box(x + 2, 111, x + 5, 122, 'T', 'e')
    c.v_line(119, 93, 126, 'K').v_line(120, 93, 126, 'K')
    return c.h_line(4, 235, 127, 'K')


def gilded_fence(near):
    """golden bars with points on a low stone foot"""
    c = Canvas(16, 16, GOLD)
    n, e, s, w = near & 1, near & 2, near & 4, near & 8
    if e or w or not (n or s):
        a, b = 0 if w else 7, 15 if e else 8
        for x in range(a, b + 1):
            if x % 4 == 1:
                c.v_line(x, 1, 13, 'Y').v_line(x + 1, 1, 13, 'O').dot(x, 0, 'y')
        c.h_line(a, b, 4, 'y').h_line(a, b, 5, 'O').h_line(a, b, 11, 'O').h_line(a, b, 12, 'K').h_line(a, b, 13, '*').h_line(a, b, 14, 'c').h_line(a, b, 15, 'K')
    if n or s:
        a, b = 0 if n else 2, 15 if s else 14
        c.v_line(6, a, b, 'N').v_line(7, a, b, 'y').v_line(8, a, b, 'Y').v_line(9, a, b, 'N')
        for y in range(a, b + 1):
            if y % 4 == 1:
                c.h_line(7, 8, y, 'O')
    if not (n and s) and not (e and w) or (n or s) and (e or w):
        c.box(5, 3, 10, 15, 'K', 'c').v_line(6, 4, 14, '*').v_line(9, 4, 14, 'e').box(6, 0, 9, 3, 'N', 'Y').dot(7, 1, 'y')
    return c


def gilded_gate():
    """the palace's great gate, six wide and four high; its two leaves stand open: the cells 2 and 3 of the last row are the way"""
    c = Canvas(96, 64, GOLD)
    for x in (8, 72):
        c.box(x, 18, x + 15, 63, 'K', 'b').v_line(x + 1, 19, 62, '*').v_line(x + 2, 19, 62, '*').v_line(x + 14, 19, 62, 'd').v_line(x + 13, 19, 62, 'c')
        c.box(x - 2, 14, x + 17, 20, 'K', 'a').h_line(x - 1, x + 16, 15, '*').h_line(x - 1, x + 16, 19, 'c')
        c.box(x - 2, 57, x + 17, 63, 'K', 'a').h_line(x - 1, x + 16, 58, '*').h_line(x - 1, x + 16, 62, 'c')
        c.box(x + 4, 27, x + 11, 48, 'c', 'a')
        for a in range(16):
            for b in range(14):
                d = math.hypot(a - 7.5, b - 6.5)
                if d < 6.8:
                    c.dot(x + a, 1 + b, 'N' if d > 5.7 else 'y' if a + b < 11 else 'Y' if a + b < 17 else 'O')
    for k in range(2):                                   # the leaves, folded back
        s = 1 if k == 0 else -1
        m = 24 if k == 0 else 71
        for i in range(8):
            for y in range(26 + i // 2, 63 - i // 3):
                c.dot(m + s * i, y, 'N' if i in (0, 7) else ('Y' if i % 3 == 1 else 'O' if i % 3 == 2 else 0) if y % 12 > 1 else 'y')
    for x in range(24, 72):                              # an arch of gold scrolls over the way
        d = (x - 47.5) / 24
        y = round(8 + 14 * d * d)
        c.dot(x, y - 1, 'N'); c.dot(x, y, 'y'); c.dot(x, y + 1, 'Y'); c.dot(x, y + 2, 'O'); c.dot(x, y + 3, 'N')
        if x % 6 in (0, 1) and y < 21:
            c.v_line(x, y + 3, 23, 'Y' if x % 6 else 'O')
        c.dot(x, 23, 'y'); c.dot(x, 24, 'O'); c.dot(x, 25, 'N')
    c.box(42, 2, 53, 14, 'N', 'Y').rect(43, 3, 47, 7, 'y').box(45, 5, 50, 11, 'O', 'y').h_line(44, 51, 1, 'Y').h_line(46, 49, 0, 'y')
    return c


BIRD = [                                    # the left half of a bird with raised wings on a globe
    '            ', '  NN        ', ' NyN        ', ' NyYN     NN', ' NyyYN   Nyy', ' NYyyYN  Nyy', ' NOYyyYN NyN', '  NYYyyYNNyY',
    '  NOOYyyYNYY', '   NNOYyyYyY', '     NOYyyyy', '      NOYyyy', '       NYyyY', '        NYYY', '        NOYY', '         NOY', '        NNON', '       NyYYN',
    '      NyyYYO', '      NyYYOO', '      NYYOOO', '       NNNNN']


def statue():
    """a golden bird on a stone foot, two wide and three high"""
    c = Canvas(32, 48, GOLD)
    for j, row in enumerate(BIRD):
        c.art(4, j + 2, [row]).art(16, j + 2, [row[::-1]], {'y': 'Y', 'Y': 'O'})
    c.box(7, 24, 24, 28, 'K', 'a').h_line(8, 23, 25, '*').h_line(8, 23, 27, 'c')
    c.box(8, 28, 23, 43, 'K', 'b').rect(9, 29, 11, 42, '*').rect(20, 29, 22, 42, 'd').box(12, 31, 19, 38, 'N', 'Y').h_line(13, 18, 32, 'y')
    return c.box(5, 42, 26, 47, 'K', 'a').h_line(6, 25, 43, '*').h_line(6, 25, 46, 'c')


def drawbridge(part):
    """a bridge of planks that runs north to south, three wide: one 'deck' for every tile of the moat, a 'foot' for the bank"""
    c = Canvas(48, 16, GOLD)
    for y in range(16):
        for x in range(2, 46):
            c.dot(x, y, 'O' if y % 8 == 7 else 'y' if y % 8 == 0 else 'o' if (x * 5 + y // 8 * 9) % 23 < 3 else 'Y')
    for x in (2, 41):
        c.box(x, -1, x + 4, 16, 'N').rect(x + 1, 0, x + 1, 15, 'y').rect(x + 2, 0, x + 3, 15, 'O')
    if part == 'foot':
        c.rect(0, 13, 47, 15, 'K').h_line(1, 46, 13, 'a').h_line(1, 46, 14, 'c')
    for x in (3, 42):
        c.box(x, 5, x + 2, 9, 'K', 'e')
    return c


def well():
    """a covered well, two wide and three high"""
    c = Canvas(32, 48)
    for x in (4, 25):
        c.rect(x, 14, x + 2, 34, 't').v_line(x + 2, 14, 34, 'T').v_line(x - 1, 14, 34, 'K').v_line(x + 3, 14, 34, 'K')
    for y in range(2, 17):
        half = 3 + (y - 2) * .9
        c.fill(lambda x, yy: abs(x - 15.5) <= half, tiles, (0, y, 31, y))
        c.dot(int(16 - half), y, 'K'); c.dot(int(15.5 + half), y, 'K')
    c.h_line(12, 19, 1, 'K').h_line(0, 31, 17, 'K').h_line(1, 30, 16, 'Q')
    c.h_line(7, 24, 20, 't').h_line(7, 24, 21, 'T').v_line(15, 21, 29, 'v').v_line(16, 21, 29, 'V').box(12, 27, 19, 33, 'K', 't')
    c.box(1, 32, 30, 47, 'K', 'W').rect(2, 33, 29, 35, 'w').h_line(3, 28, 33, 'V').h_line(1, 30, 36, 'K')
    c.fill(lambda x, y: True, lambda x, y: ashlar(x + 3, y + 3, 5, 9), (2, 37, 29, 46))
    return c.v_line(28, 37, 46, 'V').v_line(29, 37, 46, 'V').v_line(2, 37, 46, '*')
