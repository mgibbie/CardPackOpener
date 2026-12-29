"""The houses of Kalos's small towns, in the letters of canvas.HOUSE. Each gives (the house, its window boxes in General's greens or None)."""
import math

from canvas import Canvas
from grounds import LEAF
from parts import (ashlar, awning, beams, CHIMNEY, DOOR, DORMER, eave, GLASS_DOOR, hip_roof, SHOP_WINDOW, slates, wall, WINDOW)

BOX = ['  L lL lL lL  ', ' lrrLlrrLlrrL ', ' LRRdLRRdLRRd ', '  dDdDdDdDdD  ']           # flowers over a sill


def boxes(w, h, places):
    c = Canvas(w, h, LEAF)
    for x, y in places:
        c.art(x + 1, y + 8, BOX)
    return c


def cottage(wide=5, windows=(8, 56), door=32, dormers=(32,), chimney=60, look='rubble', cover='slates'):
    """one floor under a steep roof"""
    c = Canvas(wide * 16, 80)
    hip_roof(c, 0, 4, c.w - 1, 43, 12, cover)
    y = eave(c, 0, c.w - 1, 43)
    wall(c, 2, y, c.w - 3, 79, look)
    for x in dormers:
        c.art(x, 20, DORMER)
    if chimney is not None:
        c.art(chimney, 0, CHIMNEY)
    for x in windows:
        c.art(x, 56, WINDOW)
    c.art(door, 64, DOOR)
    return c, boxes(c.w, 80, [(x, 56) for x in windows])


def timber_house(wide=4, door=32, windows=(8,), upper=(8, 40)):
    """two floors, the upper one of beams and plaster and a little wider"""
    c = Canvas(wide * 16, 96)
    hip_roof(c, 0, 4, c.w - 1, 35, 10, 'tiles')
    y = eave(c, 0, c.w - 1, 35)
    wall(c, 1, y, c.w - 2, 65, 'plaster', corners=False, foot=False)
    beams(c, 2, y, c.w - 3, 65, [2, c.w - 5] + list(range(30, c.w - 24, 32)), [(4, 9), (c.w - 6, c.w - 11)])
    for x in upper:
        c.art(x, 48, WINDOW)
    wall(c, 3, 66, c.w - 4, 95, 'rubble', corners=False)
    c.h_line(2, c.w - 3, 66, 'V')
    c.art(door, 80, DOOR)
    for x in windows:
        c.art(x, 72, WINDOW)
    return c, boxes(c.w, 96, [(x, 48) for x in upper])


def big_house():
    """two floors, two dormers and a chimney at each end"""
    c = Canvas(96, 96)
    hip_roof(c, 0, 4, 95, 39, 12)
    y = eave(c, 0, 95, 39)
    wall(c, 2, y, 93, 95)
    c.h_line(2, 93, 66, 'V').h_line(3, 92, 67, 'w').h_line(3, 92, 68, 'v').h_line(2, 93, 69, 'V')
    for x in (24, 56):
        c.art(x, 20, DORMER)
    c.art(12, 0, CHIMNEY).art(75, 0, CHIMNEY)
    upper, lower = (8, 40, 72), (8, 72)
    for x in upper:
        c.art(x, 48, WINDOW)
    for x in lower:
        c.art(x, 72, WINDOW)
    c.art(40, 80, DOOR)
    return c, boxes(96, 96, [(x, 48) for x in upper] + [(x, 72) for x in lower])


def shop(sign):
    """a shop under a striped blind; the picture on its board says what it sells"""
    c = Canvas(80, 80)
    hip_roof(c, 0, 4, 79, 35, 12)
    y = eave(c, 0, 79, 35)
    wall(c, 2, y, 77, 79)
    c.art(14, 0, CHIMNEY)
    c.box(25, 13, 54, 31, 'K', 'w').box(27, 15, 52, 29, 'V', '*')
    c.art(32, 17, sign)
    c.art(6, 64, SHOP_WINDOW).art(30, 64, SHOP_WINDOW)
    c.art(56, 64, GLASS_DOOR)
    awning(c, 4, 50, 75)
    return c, None


BALL = ['     KKKKK     ', '   KKeeeeeKK   ', '  Ke**eeeeeeK  ', '  Ke*eeeeeeeK  ', ' KeeeeKKKeeeeK ', ' KKKKK***KKKKK ', ' K****K*K****K ',
        '  K***KKK***K  ', '  K********vK  ', '   KK*****KK   ', '     KKKKK     ']
POTION = ['     KKKK      ', '     KeeK      ', '    KKKKKK     ', '     KvvK      ', '    KwWWvK     ', '   K**WWvvK    ', '   K*eeeevK    ', '   K*eeeevK    ',
          '   K*eeeevK    ', '   KKKKKKKK    ']
HEART = ['   KKK KKK     ', '  KeeeKeeeK    ', ' Ke**eeeeeeK   ', ' Ke*eeeeeeeK   ', ' KeeeeeeeeeK   ', '  KeeeeeeeK    ', '   KeeeeeK     ', '    KeeeK      ', '     KeK       ', '      K        ']
HAT = ['     KKKKK     ', '    KeeeeeK    ', '    KeeeeeK    ', '    KeeeeeK    ', '    K*****K    ', '    KeeeeeK    ', ' KKKeeeeeeeKKK ', ' Ke*eeeeeeeeeK ', '  KKKKKKKKKKK  ']
CUP = ['   K K K       ', '    K K K      ', '   K K K       ', ' KKKKKKKKKK    ', ' K*******vKKK  ', ' K**eeee*vK K  ', ' K**eeee*vKKK  ', '  K*****vK     ', '   KKKKKK      ', ' KKKKKKKKKK    ']


def gable(c, cx, y, half, deep=5):
    """a pointed gable's two slopes, from (cx, y) out to `half` on both sides"""
    for k in range(half):
        for x, light in ((cx - k, True), (cx + 1 + k, False)):
            for j in range(deep + 1):
                c.dot(x, y + k + j, 'K' if j in (0, deep) else ('*' if j == 1 else 'r' if j < 4 else 'q') if light else ('R' if j < 3 else 'q'))


def school():
    """seven wide: the middle comes forward under a gable with a clock, and a bell hangs over it"""
    c = Canvas(112, 96)
    hip_roof(c, 0, 20, 111, 47, 12)
    y = eave(c, 0, 111, 47)
    wall(c, 2, y, 109, 95)
    wall(c, 32, 52, 79, 95, 'ashlar', corners=False)
    for k in range(24):                          # the gable's wall
        c.h_line(55 - k, 56 + k, 28 + k, 'W').h_line(56 + k // 2, 56 + k, 28 + k, 'v') if k < 3 else c.h_line(55 - k, 56 + k, 28 + k, 'W')
    c.h_line(33, 78, 52, 'W').h_line(33, 78, 53, 'W')
    gable(c, 55, 22, 27)
    for a in range(-7, 9):                       # the clock
        for b in range(-7, 9):
            d = math.hypot(a - .5, b - .5)
            if d <= 7.6:
                c.dot(55 + a, 45 + b, 'K' if d > 6.6 else 't' if d > 5.4 else '*')
    c.v_line(55, 41, 45, 'K').h_line(55, 58, 45, 'K')
    c.box(47, 10, 64, 23, 'K', 'w').rect(61, 11, 63, 22, 'v').box(51, 12, 60, 23, 'K', 'T')     # the bell's turret
    c.h_line(55, 56, 13, 'e').rect(54, 14, 57, 17, 'e').h_line(53, 58, 18, 'e').h_line(55, 56, 19, 'K').v_line(54, 14, 17, '*')
    for k in range(9):
        c.h_line(55 - k, 56 + k, k + 1, 'R')
        c.dot(55 - k, k + 1, 'K'); c.dot(56 + k, k + 1, 'K')
        if k > 1:
            c.dot(56 - k, k + 1, '*'); c.dot(57 - k, k + 1, 'r'); c.dot(55 + k, k + 1, 'q')
    c.h_line(45, 66, 10, 'K')
    for x in (8, 88):
        c.art(x, 56, WINDOW).art(x, 72, WINDOW)
    c.art(48, 80, DOOR)
    c.box(38, 62, 73, 73, 'K', 'e').h_line(39, 72, 63, '*').h_line(43, 68, 66, 'w').h_line(43, 68, 69, 'w')
    return c, boxes(112, 96, [(x, y) for x in (8, 88) for y in (56, 72)])


LETTERS = {'G': ['***', '*  ', '* *', '* *', '***'], 'Y': ['* *', '* *', ' * ', ' * ', ' * '], 'M': ['*   *', '** **', '* * *', '*   *', '*   *']}


def gym():
    """a stone hall with a round glass front, seven wide; the gym's own colour is the palette's accent"""
    c = Canvas(112, 96)
    c.fill(lambda x, y: True, slates, (4, 8, 107, 47))
    c.h_line(5, 106, 9, '*').h_line(5, 106, 10, 'r').h_line(5, 106, 11, 'Q').box(4, 8, 107, 47, 'K').v_line(5, 9, 46, '*').v_line(106, 9, 46, 'Q')
    y = eave(c, 2, 109, 44)
    wall(c, 4, y, 107, 95, 'ashlar', corners=False)
    for x in (8, 20, 84, 96):                    # half pillars
        c.box(x, 50, x + 7, 91, 'K', 'W').v_line(x + 1, 51, 90, '*').v_line(x + 2, 51, 90, 'w').v_line(x + 6, 51, 90, 'v')
        c.box(x - 1, 49, x + 8, 53, 'K', 'w').h_line(x, x + 7, 52, 'v').box(x - 1, 90, x + 8, 95, 'K', 'w').h_line(x, x + 7, 94, 'v')
    for y in range(14, 96):
        for x in range(32, 80):
            d = math.hypot(x - 55.5, y - 38) if y < 38 else abs(x - 55.5)
            if d <= 24:
                c.dot(x, y, 'K' if d > 22.9 else '*' if d > 21.9 else 'w' if d > 20.4 else 'v' if d > 19.4 else 'K' if d > 18.4 else
                      't' if min(x, 111 - x) % 8 == 7 or y % 12 == 7 else 'g' if (min(x, 111 - x) + y) % 24 < 9 else 'G')
    for a in range(-11, 13):                     # a big ball in the arch
        for b in range(-11, 13):
            d = math.hypot(a - .5, b - .5)
            if d <= 11.4:
                k = 'K' if d > 10.4 else 'K' if abs(b - .5) < 1 and d > 3 else ('e' if b < 0 else '*') if d > 3.6 else 'K' if d > 2.5 else '*'
                if k == 'e' and d > 6 and d < 9 and a < -2 and b < -2:
                    k = '*'
                if k == '*' and b > 0 and a + b > 9:
                    k = 'v'
                c.dot(55 + a, 38 + b, k)
    c.box(36, 56, 75, 71, 'K', 'e').h_line(37, 74, 57, 'w').h_line(37, 74, 70, 'V')
    for x, ch in ((44, 'G'), (51, 'Y'), (58, 'M')):
        for j, row in enumerate(LETTERS[ch]):
            for i, k in enumerate(row):
                if k == '*':
                    c.rect(x + i + 1, 61 + j, x + i + 1, 61 + j, '*')
    return c.art(48, 80, GLASS_DOOR), None


def garage():
    c = Canvas(48, 64)
    hip_roof(c, 0, 4, 47, 27, 8)
    y = eave(c, 0, 47, 27)
    wall(c, 2, y, 45, 63)
    c.box(8, 36, 39, 63, 'K', 't')
    for k in range(40, 63, 4):
        c.h_line(9, 38, k, 'T')
    return c.h_line(9, 38, 37, '*'), None


def stable():
    """a stable: the upper half of its door stands open, hay behind it"""
    c = Canvas(48, 64)
    hip_roof(c, 0, 4, 47, 27, 8)
    y = eave(c, 0, 47, 27)
    wall(c, 2, y, 45, 63)
    c.box(10, 36, 37, 63, 'K', 'K').h_line(9, 38, 35, 'w').h_line(9, 38, 36, 'K')
    for x in range(12, 36):                      # hay in the dark
        top = 46 + (x * 7 % 5 + x % 3) // 2
        for k in range(top, 50):
            c.dot(x, k, 'wWvV'[(x + k * 2) % 4])
    c.box(10, 50, 23, 63, 'K', 't').box(24, 50, 37, 63, 'K', 't')
    for a in (11, 25):                           # two half doors, a plank across each
        c.h_line(a, a + 11, 51, '*').h_line(a, a + 11, 62, 'T')
        for k in range(10):
            c.dot(a + 1 + k, 61 - k, 'T'); c.dot(a + k, 61 - k, 'T')
    return c, None


def gate():
    """the gate in a town wall, six wide: one walks under it (the cells 2 and 3 of the last row)"""
    c = Canvas(96, 64)
    w = c.w
    c.fill(lambda x, y: True, ashlar, (0, 16, w - 1, 63))
    c.h_line(0, w - 1, 16, 'K').rect(0, 17, w - 1, 18, 'w').h_line(0, w - 1, 19, 'v').h_line(0, w - 1, 20, 'K')
    for x in range(-4, w, 16):                   # merlons
        c.box(x, 8, x + 8, 16, 'K', 'W').h_line(x + 1, x + 7, 9, 'w').v_line(x + 7, 10, 15, 'v')
    for x in (10, 74):                           # two small towers
        c.fill(lambda a, y: True, ashlar, (x, 12, x + 11, 63))
        c.box(x, 12, x + 11, 63, 'K').v_line(x + 1, 13, 62, 'w').v_line(x + 10, 13, 62, 'V')
        c.box(x - 2, 10, x + 13, 15, 'K', 'w').h_line(x - 1, x + 12, 14, 'v')
        for k in range(8):
            c.h_line(x + 5 - k, x + 6 + k, k + 2, 'R')
            c.dot(x + 5 - k, k + 2, 'K'); c.dot(x + 6 + k, k + 2, 'K')
            if k > 1:
                c.dot(x + 6 - k, k + 2, 'r'); c.dot(x + 5 + k, k + 2, 'Q')
        c.rect(x + 5, 26, x + 6, 32, 'K')
    for y in range(20, 64):
        for x in range(24, 72):
            d = math.hypot(x - 47.5, y - 44) if y < 44 else abs(x - 47.5)
            if d <= 22:
                c.dot(x, y, 'K' if d > 20.9 else 'w' if d > 18 else 'V' if d > 17 else 'K' if d > 15.9 or y < 48 else 0)
    c.h_line(0, 31, 63, 'K').h_line(64, w - 1, 63, 'K')
    return c.box(42, 18, 53, 29, 'K', 'e').h_line(43, 52, 19, '*').rect(46, 21, 49, 26, '*'), None
