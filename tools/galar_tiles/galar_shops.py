"""The fronts that stand in every town of GALAR: the CENTER, the boutique, the brick station; and a market stall. CENTER, boutique and
stall are drawn in the common palette 'town' alone, so that any set can have them without a palette of its own; signs are pictures, never words.

Each gives [(canvas, bank), ..] like the houses; `put` of galar_houses sets them."""
import math

from canvas import Canvas
from galar import TOWN
from galar_houses import brickwork, chimney, flowers, gable, roof, SASH, slates, wall


def tiles(x, y):
    """a roof of flat red tiles in courses of four"""
    row, ry = divmod(y, 4)
    return 'q' if ry == 3 else 'q' if (x + row % 2 * 4) % 8 == 7 else 'r' if ry == 0 else 'R'


def leads(x, y):
    """a grey roof of slates in 'town'"""
    row, ry = divmod(y, 4)
    return 'i' if ry == 3 or (x + row % 2 * 4) % 8 == 7 else 'v' if ry == 0 else 'V'


def ball(c, cx, cy, r):
    """the round sign of every CENTER"""
    for y in range(math.floor(cy - r), math.ceil(cy + r) + 1):
        for x in range(math.floor(cx - r), math.ceil(cx + r) + 1):
            d = math.hypot(x - cx, y - cy)
            if d <= r:
                c.dot(x, y, 'K' if d > r - 1.3 or abs(y - cy) < 1.1 or d < r * .4 else ('r' if x + y < cx + cy - r * .7 else 'R') if y < cy else ('*' if x < cx + r * .4 else 'v'))
    for y in range(math.floor(cy - 2), math.ceil(cy + 2) + 1):
        for x in range(math.floor(cx - 2), math.ceil(cx + 2) + 1):
            if math.hypot(x - cx, y - cy) < r * .4 - 1:
                c.dot(x, y, '*')


def center():
    """the CENTER, five wide and five high, its door in the middle: red roof, a white gable with the ball, glass doors under a red canopy"""
    c = Canvas(80, 80, TOWN)
    c.fill(lambda x, y: True, tiles, (1, 14, 78, 41)).box(1, 14, 78, 41, 'K').h_line(2, 77, 15, '*').h_line(2, 77, 16, 'r').h_line(2, 77, 17, 'q')
    for a, b, k in ((1, 4, '*'), (75, 78, 'v')):                                            # white copings
        c.box(a, 14, b, 41, 'K', k)
    c.box(0, 42, 79, 45, 'K', '*').h_line(1, 78, 44, 'v')                                    # gutter
    c.rect(3, 46, 76, 79, 'w').h_line(3, 76, 46, 'V').h_line(3, 76, 47, 'v').rect(3, 72, 76, 78, 'v').h_line(3, 76, 71, 'V')
    for x in range(7, 76, 8):
        c.v_line(x, 72, 78, 'V')
    c.v_line(2, 46, 79, 'K').v_line(77, 46, 79, 'K').v_line(76, 48, 78, 'V').h_line(2, 77, 79, 'K')
    for x in (5, 59):                                                                       # wide windows with a red blind
        c.box(x, 50, x + 15, 67, 'K', '*').box(x + 2, 52, x + 13, 65, 'K', 'g').rect(x + 3, 53, x + 12, 55, 'R').h_line(x + 3, x + 12, 56, 'q')
        c.v_line(x + 7, 57, 64, '*').v_line(x + 8, 57, 64, '*').rect(x + 9, 60, x + 12, 64, 'G').rect(x + 4, 62, x + 6, 64, 'G').box(x - 1, 67, x + 16, 69, 'K', 'w')
    for y in range(80):                                                                     # both wings alike
        for x in range(40):
            c.px[y, 79 - x] = c.px[y, x]
    for y in range(3, 80):                                                                  # the gable comes forward
        r = min(20, y - 3)
        for x in range(80):
            d = abs(x - 39.5)
            if d <= r + .5:
                s = r - d if r < 20 else min(99, y - 3 - d) if y < 28 else 20 - d + 6
                c.dot(x, y, 'K' if s < .7 or r >= 20 and d > 19 else ('r' if x < 40 else 'R') if s < 3.6 else 'K' if s < 4.6 else 'v' if s < 5.8 else '*' if x < 52 else 'w')
    ball(c, 39.5, 27.5, 9.6)
    c.box(24, 44, 55, 51, 'K', 'R').h_line(25, 54, 45, 'r').h_line(25, 54, 50, 'q').h_line(25, 54, 52, 'v').h_line(24, 55, 53, 'v')
    c.box(29, 54, 50, 79, 'K', 'v').box(31, 56, 39, 79, 'K', 'g').box(40, 56, 48, 79, 'K', 'g')
    for y in range(57, 78):
        for k in range(7):
            c.dot(32 + k, y, 'y' if y > 72 else '*' if k + (y - 57) // 2 in (3, 4) else 'G' if y > 66 and k > 3 else 'g')
    for y in range(54, 80):
        for x in range(28, 40):
            c.px[y, 79 - x] = c.px[y, x]
    return c


SHIRT = ['     KKKK     ', '     K  K     ', '       KK     ', '     KKKK     ', '  KKKrwwqKKK  ', ' KrrrrwwRRRRK ', 'KrrrrrrRRRRRqK', 'KrrrrrrRRRRRqK', 'KqrKrrrRRRKRqK', ' KKKrrrRRRKKK ', '   KrrrRRRK   ', '   KyyyYYYK   ', '   KrrrRRRK   ', '   KrrrRRRK   ', '   KqqqqqqK   ', '   KKKKKKKK   ']
DRESS = ['    KK    ', '   KKKK   ', '    KK    ', '   KrrK   ', '  KrrrRK  ', '  KrrrRK  ', '   KyyK   ', '  KrrrRK  ', '  KrrrRK  ', ' KrrrrRRK ', ' KrrrrRRK ', 'KrrrrrRRqK', 'KKKKKKKKKK', '    KK    ', '   KKKK   ']
HAT = ['   KKKK   ', '  KyyyYK  ', '  KRRRRK  ', 'KKyyyyYYKK', ' KKKKKKKK ', '    KK    ', '    KK    ', '   KKKK   ']


def boutique():
    """the boutique, five wide and five high, its door right of the middle: a dark green shop front, a striped awning, a dress and a hat
    in the window, a shirt on the sign"""
    c = Canvas(80, 80, TOWN)
    c.fill(lambda x, y: True, leads, (1, 6, 78, 27)).box(1, 6, 78, 27, 'K').h_line(2, 77, 7, '*').h_line(2, 77, 8, 'v').h_line(2, 77, 9, 'i')
    for a, b, k in ((1, 4, '*'), (75, 78, '*')):
        c.box(a, 6, b, 27, 'K', k)
    c.box(0, 28, 79, 31, 'K', '*').h_line(1, 78, 30, 'v').rect(3, 32, 76, 79, 'w').h_line(3, 76, 32, 'V').h_line(3, 76, 33, 'v')
    c.v_line(2, 32, 79, 'K').v_line(77, 32, 79, 'K')
    c.rect(3, 44, 76, 79, 'L').h_line(3, 76, 44, 'K').h_line(3, 76, 74, 'l').v_line(3, 45, 78, 'l').v_line(76, 45, 78, 'l')                                # the shop front
    c.box(6, 50, 46, 72, 'K', 'y').box(7, 51, 45, 71, 'K', 'g').rect(8, 67, 44, 70, 'v').h_line(8, 44, 70, 'V')
    for y in range(52, 67):
        c.dot(12 + (66 - y) // 2, y, '*').dot(13 + (66 - y) // 2, y, '*')
    c.art(12, 54, DRESS).art(29, 61, HAT)
    c.box(48, 54, 63, 79, 'K', 'l').box(50, 56, 61, 70, 'K', 'g').rect(56, 62, 60, 69, 'G').dot(60, 74, 'y').dot(60, 75, 'y').box(50, 72, 58, 77, 'L')
    for x in range(3, 77):                                                                  # the awning, scalloped below
        k = (x - 0) // 4 % 2
        for y in range(40, 52 - (1 if x % 4 in (0, 3) else 0)):
            c.dot(x, y, 'K' if y == 40 or x in (3, 76) else ('r' if y < 43 else 'R' if y < 49 else 'q') if k else ('*' if y < 49 else 'v'))
        c.dot(x, 51 if x % 4 in (0, 3) else 52, 'K')
    c.box(58, 14, 75, 37, 'K', '*').box(59, 15, 74, 36, 'y').art(60, 17, SHIRT)              # the sign up on the roof's edge
    return c.h_line(2, 77, 79, 'K')


def clock(c, cx, cy, r):
    for y in range(math.floor(cy - r), math.ceil(cy + r) + 1):
        for x in range(math.floor(cx - r), math.ceil(cx + r) + 1):
            d = math.hypot(x - cx, y - cy)
            if d <= r:
                c.dot(x, y, 'K' if d > r - 1.2 else 'T' if d > r - 2.3 else '*')
    x, y = round(cx), round(cy)
    c.v_line(x, y - 4, y, 'K').v_line(x - 1, y - 4, y, 'K').h_line(x, x + 3, y, 'K').h_line(x, x + 3, y - 1, 'K').dot(x, y, 'e').dot(x - 1, y, 'e')


ARCH = ['    KKKKKKKK    ', '  KKttttttttKK  ', ' KttKKKKKKKKttK ', ' KtKK**gg**KKtK ', '  KK*g*gg*g*KK  ', '  K**********K  ', '  K*gg*gg*gG*K  ', '  K*gg*gG*GG*K  ', '  K*gg*gG*GG*K  ', '  K**********K  ',
        '  K*gg*gG*GG*K  ', '  K*gG*GG*GG*K  ', '  K**********K  ', ' KKKKKKKKKKKKKK ', ' KtttttttttttTK ', ' KKKKKKKKKKKKKK ']


def station(wide=7):
    """the small brick station: seven wide and six high, double doors in the middle; a clock in its gable, a white awning on iron
    brackets, arched windows"""
    c = Canvas(wide * 16, 96)
    m, k = c.w - 1, c.w / 2 - .5
    y = roof(c, 0, 13, m, 42, slates)
    wall(c, 2, y, m - 2, 95, brickwork)
    for x in (9, m - 22):
        chimney(c, x, 4, 24, brickwork)
    gable(c, k, 0, 24, 58, brickwork, 1, 'ttT')
    clock(c, k, 25.5, 9.6)
    for x in [8, 24] + [m - 39, m - 23]:                                                    # windows under the awning
        c.art(x, 72, ARCH)
    a = int(k) - 15
    c.box(a, 66, a + 31, 95, 'K', 't').box(a + 3, 69, a + 15, 95, 'K', 'e').box(a + 16, 69, a + 28, 95, 'K', 'e')
    for x in (a + 5, a + 18):
        c.box(x, 71, x + 8, 82, 'K', 'g').rect(x + 5, 76, x + 7, 81, 'G').v_line(x + 4, 72, 81, '*').box(x, 85, x + 8, 92, 'K', 'e')
    c.dot(a + 13, 88, 't')
    c.px[66:96, a + 16:a + 32] = c.px[66:96, a:a + 16][:, ::-1]                              # the right half of the doors is the left turned over
    for x in range(0, m + 1):                                                                # the awning: glass, then a toothed board
        for yy in range(52, 64):
            c.dot(x, yy, 'K' if yy in (52, 57) or x in (0, m) else ('*' if x % 8 == 7 else 'g' if (x + yy) % 8 < 3 else 'G') if yy < 57 else 't' if yy < 61 or x % 8 in (2, 3, 4, 5) else None or 'K')
        c.dot(x, 64, 'K' if x % 8 in (2, 3, 4, 5) else c.get(x, 64) and 'V')
    c.h_line(1, m - 1, 58, '*')
    return c, flowers(c.w, 96, [(x, 88) for x in (8, 24, m - 39, m - 23)])


def stall():
    """a berry stall, three wide and three high: striped cloth, five baskets on a white counter"""
    c = Canvas(48, 48, TOWN)
    c.rect(3, 20, 5, 46, 'V').rect(42, 20, 44, 46, 'V').rect(6, 20, 41, 30, 'i')
    for x in range(48):
        k, hem = (x // 8) % 2, 20 if x % 8 in (0, 7) else 21
        for y in range(2, hem + 1):
            c.dot(x, y, 'K' if y in (2, hem) or x in (0, 47) else ('l' if y < 5 else 'L') if k else ('*' if y < 16 else 'v'))
    c.box(1, 33, 46, 46, 'K', 'w').h_line(2, 45, 34, '*').h_line(2, 45, 41, 'V').h_line(2, 45, 45, 'v')
    for x in range(8, 46, 8):
        c.v_line(x, 36, 45, 'v')
    for i, (a, b) in enumerate((('r', 'R'), ('g', 'G'), ('y', 'Y'), ('l', 'L'), ('r', 'R'))):
        x = 4 + i * 8
        c.box(x, 29, x + 8, 35, 'K', 'Y').h_line(x + 1, x + 7, 32, 'y')
        for d, e in ((1, 28), (3, 28), (5, 28), (2, 26), (4, 26)):
            c.rect(x + d, e, x + d + 1, e + 1, b).dot(x + d, e, a)
        c.h_line(x + 2, x + 6, 25, 'K').dot(x + 1, 26, 'K').dot(x + 7, 26, 'K').dot(x, 28, 'K').dot(x + 8, 28, 'K')
    return c


def flower_box():
    """a long stone trough of flowers, two wide and one high: set several in a row along a street or a rim"""
    c = Canvas(32, 16, TOWN)
    c.box(1, 7, 30, 15, 'K', 'v').h_line(2, 29, 8, '*').h_line(2, 29, 9, 'w').h_line(2, 29, 14, 'V')
    for x in (9, 21):
        c.v_line(x, 10, 14, 'V')
    for x in range(1, 31):
        top = (3, 2, 1, 2, 3, 2, 1, 1)[x % 8]
        for y in range(top, 8):
            c.dot(x, y, 'L' if y == top or y > 6 or (x * 3 + y * 5) % 7 < 2 else 'l')
    for i, (x, y) in enumerate(((3, 4), (7, 1), (11, 4), (15, 2), (19, 4), (23, 1), (27, 3))):
        a, b = (('r', 'R'), ('*', 'y'), ('y', 'Y'))[i % 3]
        c.dot(x, y - 1, a).dot(x - 1, y, a).dot(x, y, b).dot(x + 1, y, a).dot(x, y + 1, a if a != 'y' else 'Y')
    return c
