"""What the small shops of Kalos sell, each to be told apart at a glance: bicycles, herbs, stones, a lottery wheel, juice, galettes.

All in the palette 'gear' of furniture.py. What stands against a wall is three rows high: two of wall, one of floor.
"""
import math

from canvas import Canvas
from furniture import GEAR


def ring(c, cx, cy, r, line, wide=1.0):
    return c.fill(lambda x, y: r - wide < math.hypot(x - cx, y - cy) <= r, line)


def stroke(c, x0, y0, x1, y1, line):
    n = max(abs(x1 - x0), abs(y1 - y0), 1)
    for i in range(n + 1):
        c.dot(round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n), line)
    return c


def bicycle(light, dark):
    """a bicycle on its stand, seen from the side, two wide and two high"""
    c = Canvas(32, 32, GEAR)
    for cx in (7, 24):                                          # the wheels: tyre, rim, spokes, hub
        ring(c, cx, 22, 7.3, 'k', 2.1)
        ring(c, cx, 22, 5.2, 'g', 1)
        for a in range(4):
            dx, dy = math.cos(a * math.pi / 4) * 4, math.sin(a * math.pi / 4) * 4
            stroke(c, round(cx - dx), round(22 - dy), round(cx + dx), round(22 + dy), 'w')
        c.rect(cx - 1, 21, cx, 22, 'G')
    for d in (0, 1):                                            # the frame, two pixels thick
        for a in ((7, 21, 12, 12), (12, 12, 21, 11), (21, 11, 15, 22), (12, 12, 15, 22), (7, 21, 15, 22), (24, 21, 21, 8)):
            stroke(c, a[0] + d, a[1], a[2] + d, a[3], dark if d else light)
    ring(c, 15.5, 22.5, 2.6, 'K', 1.2)                          # the crank with its pedals
    stroke(c, 13, 26, 18, 19, 'G')
    c.rect(11, 26, 14, 27, 'K').rect(17, 18, 20, 19, 'K')
    c.v_line(12, 9, 12, 'G').rect(8, 7, 15, 8, 'o').h_line(8, 15, 6, 'K').h_line(9, 14, 9, 'K')
    stroke(c, 21, 8, 21, 5, 'G').h_line(21, 26, 4, 'K').h_line(21, 26, 5, 'g').rect(25, 5, 27, 7, 'K').dot(20, 5, 'y').dot(20, 4, 'y')
    c.art(24, 9, [' KKKKK ', 'KYoYoYK', 'KoYoYoK', ' KYoYK ', '  KKK  '])                                 # the basket
    return c


def wheels_on_the_wall():
    """tyres on hooks over a bench with a tyre pump, two wide and three high, on the wall"""
    c = Canvas(32, 48, GEAR)
    c.rect(1, 4, 30, 5, 'o').h_line(1, 30, 3, 'K').h_line(1, 30, 6, 'K')
    for cx, cy, r in ((8, 15, 7.2), (23, 15, 7.2)):
        c.v_line(cx, 5, 9, 'G')
        ring(c, cx, cy, r, 'k', 2.2)
        ring(c, cx, cy, r - 2.2, 'g', 1)
    c.box(1, 27, 30, 32, 'K', 'Y').h_line(2, 29, 28, 'y').box(1, 32, 30, 43, 'K', 'o')
    for x in (3, 17):
        c.box(x, 34, x + 11, 41, 'K', 'Y').h_line(x + 4, x + 7, 37, 'K')
    c.box(5, 22, 13, 27, 'K', 'r').rect(8, 20, 10, 21, 'K').h_line(6, 12, 23, 'R')                          # tool box
    return c.v_line(22, 15, 26, 'K').box(20, 20, 24, 27, 'K', 'b').h_line(18, 26, 18, 'K').v_line(23, 21, 26, 'B')


def herb_shelf():
    """jars of leaves on shelves and bunches hung up to dry, two wide and three high, on the wall"""
    c = Canvas(32, 48, GEAR)
    c.box(1, 2, 30, 43, 'K', 'o').h_line(2, 29, 3, 'Y').rect(3, 5, 28, 41, 'k')
    for k, x in enumerate((3, 9, 16, 22)):                      # bunches
        c.art(x, 5, ['  oo  ', '  yy  ', ' nnnn ', 'nnnnnn', 'nnGnnn', ' nGnG ', ' n nn ', '  n   '], {'n': 'nyn' [k % 3], 'G': 'GoG'[k % 3]})
    for j, y in enumerate((16, 29)):
        for k in range(3):
            a, b = (('n', 'G'), ('o', 'Y'), ('R', 'r'))[(k + j) % 3]
            c.art(4 + k * 8, y, [' KKKKK ', 'KyYYYoK', ' KcccK ', 'Kc***wK', 'KcabacK', 'KabaabK', 'KbaabaK', 'KaabaaK', ' KKKKK '], {'a': a, 'b': b})
        c.rect(3, y + 9, 28, y + 10, 'Y').h_line(3, 28, y + 11, 'o')
    return c


def herb_basket():
    """a wide basket of roots and leaves, two wide and two high"""
    c = Canvas(32, 32, GEAR)
    c.fill(lambda x, y: ((x - 15.5) / 14.5) ** 2 + ((y - 15) / 7) ** 2 <= 1 or 15 <= y <= 28 and abs(x - 15.5) <= 14.5 - (y - 15) * .25, lambda x, y: 'o' if (x // 3 + y // 3) % 2 else 'Y')
    c.fill(lambda x, y: ((x - 15.5) / 13) ** 2 + ((y - 14) / 6) ** 2 <= 1, lambda x, y: 'k' if (x * 5 + y * 3) % 11 < 2 else 'n')
    c.outline('K')
    for x, y in ((4, 8), (13, 5), (21, 8)):
        c.art(x, y, ['  KK  K ', ' KnnKKnK', 'KnGnnKnK', 'KnnGnnK ', ' KnnnGK ', '  KKKK  '])
    return c.art(9, 13, [' KKKKK  KKKK ', 'KYYyYoKKYyYoK', ' KoYYoKoYYoK ', '  KKK  KKKK  '])


def stones():
    """stones on velvet under glass, two wide and two high"""
    c = Canvas(32, 32, GEAR)
    c.box(3, 24, 6, 30, 'K', 'o').box(25, 24, 28, 30, 'K', 'o')
    c.box(1, 5, 30, 25, 'K', 'Y').h_line(2, 29, 6, 'y').rect(2, 21, 29, 24, 'o').h_line(2, 29, 21, 'Y').h_line(2, 29, 20, 'K').box(3, 8, 28, 19, 'K', 'B')
    gem = [' KKK ', 'K*aaK', 'KaabK', 'KabbK', ' KKK ']
    for k, (a, b) in enumerate((('r', 'R'), ('c', 'b'), ('n', 'G'), ('y', 'Y'))):
        c.art(4 + k * 6, 9 + k % 2 * 4, gem, {'a': a, 'b': b})
    for i in range(8):
        c.dot(6 + i, 18 - i, 'c')
    return c


def stone_shelf():
    """rough stones and cut ones on lit shelves, two wide and three high, on the wall"""
    c = Canvas(32, 48, GEAR)
    c.box(1, 2, 30, 43, 'K', 'o').h_line(2, 29, 3, 'Y').rect(3, 5, 28, 41, 'k')
    rock = ['  KKKK  ', ' KaaabK ', 'K*aabbbK', 'KaaabbbK', 'KKKKKKKK']
    gem = ['   KK   ', '  K*aK  ', ' K*aabK ', ' KaabbK ', 'KKKKKKKK']
    for j, y in enumerate((7, 19, 31)):
        c.h_line(3, 28, y - 2, 'G')
        for k in range(3):
            a, b = (('r', 'R'), ('b', 'B'), ('n', 'G'), ('y', 'Y'), ('g', 'G'))[(k * 2 + j) % 5]
            c.art(4 + k * 8, y + 2, gem if (k + j) % 2 else rock, {'a': a, 'b': b})
        c.rect(3, y + 7, 28, y + 8, 'Y').h_line(3, 28, y + 9, 'o')
    return c


def lottery_wheel():
    """a wheel of coloured fields on a post, with its arrow, three wide and three high"""
    c = Canvas(48, 48, GEAR)
    c.fill(lambda x, y: 38 <= y <= 45 and abs(x - 23.5) <= 9 + (y - 38), 'o').h_line(14, 33, 38, 'Y').rect(21, 30, 26, 40, 'o').v_line(22, 30, 40, 'Y')
    c.outline('K')
    cols = ('r', '*', 'b', 'y', 'r', '*', 'n', 'y', 'b', '*')
    c.fill(lambda x, y: math.hypot(x - 23.5, y - 20.5) <= 18.4, 'K')
    c.fill(lambda x, y: math.hypot(x - 23.5, y - 20.5) <= 17.4, 'Y')
    c.fill(lambda x, y: math.hypot(x - 23.5, y - 20.5) <= 15.4, lambda x, y: cols[int((math.atan2(y - 20.5, x - 23.5) + math.pi) / (2 * math.pi) * 10) % 10])
    for k in range(10):
        a = k * math.pi / 5 - math.pi
        stroke(c, round(23.5 + 4 * math.cos(a)), round(20.5 + 4 * math.sin(a)), round(23.5 + 15 * math.cos(a)), round(20.5 + 15 * math.sin(a)), 'K')
        c.rect(round(23 + 16.4 * math.cos(a)), round(20 + 16.4 * math.sin(a)), round(23 + 16.4 * math.cos(a)) + 1, round(20 + 16.4 * math.sin(a)) + 1, 'y')
    c.fill(lambda x, y: math.hypot(x - 23.5, y - 20.5) <= 4.4, 'K').fill(lambda x, y: math.hypot(x - 23.5, y - 20.5) <= 3.4, 'y')
    return c.art(19, 0, ['KKKKKKKKKK', ' KrrrrRRK ', '  KrrRRK  ', '   KrRK   ', '    KK    '])


def number_board():
    """a board of drawn numbers with lamps round it, two wide and three high, on the wall"""
    c = Canvas(32, 48, GEAR)
    c.box(1, 4, 30, 29, 'K', 'R').box(4, 7, 27, 26, 'K', 'k')
    for i in range(5):
        c.rect(3 + i * 6, 5, 4 + i * 6, 5, 'y').rect(3 + i * 6, 28, 4 + i * 6, 28, 'y')
    for j in range(3):
        for k in range(4):
            c.rect(6 + k * 5, 9 + j * 6, 9 + k * 5, 13 + j * 6, 'yc*'[(j * 2 + k) % 3]).v_line(7 + k * 5 + (j + k) % 2, 10 + j * 6, 12 + j * 6, 'k')
    c.box(1, 32, 30, 43, 'K', 'o').h_line(2, 29, 33, 'Y').box(6, 35, 25, 41, 'K', '*').h_line(8, 22, 37, 'g').h_line(8, 18, 39, 'g')
    return c


def juice_machine():
    """three glass tanks of juice over taps, with a handle, two wide and three high, on the wall"""
    c = Canvas(32, 48, GEAR)
    for k, (a, b) in enumerate((('r', 'R'), ('y', 'Y'), ('b', 'B'))):
        x = 1 + k * 10
        c.box(x, 6, x + 8, 24, 'K', 'c').rect(x + 1, 11, x + 7, 23, a).v_line(x + 7, 11, 23, b).h_line(x + 1, x + 7, 11, '*').v_line(x + 2, 8, 20, '*').rect(x + 1, 3, x + 7, 5, 'G').box(x, 2, x + 8, 5, 'K')
        c.dot(x + 4, 15, '*').dot(x + 5, 19, '*').dot(x + 4, 21, '*')
    c.box(1, 25, 30, 43, 'K', 'w').h_line(2, 29, 26, '*').rect(2, 36, 29, 37, 'G').rect(2, 38, 29, 42, 'g')
    for k, a in enumerate(('r', 'y', 'b')):
        x = 4 + k * 10
        c.rect(x, 27, x + 2, 29, 'K').art(x - 1, 31, ['K   K', 'KaaaK', 'KaaaK', ' KKK '], {'a': a})
    return c


def fruit_crates():
    """two open crates of fruit, two wide and two high"""
    c = Canvas(32, 32, GEAR)
    for x, a, b in ((0, 'r', 'R'), (16, 'y', 'Y')):
        c.box(x, 11, x + 15, 29, 'K', 'o').h_line(x + 1, x + 14, 18, 'K').h_line(x + 1, x + 14, 19, 'Y').h_line(x + 1, x + 14, 24, 'K').h_line(x + 1, x + 14, 25, 'Y').rect(x + 1, 12, x + 14, 17, 'k')
        for u, v in ((1, 11), (6, 11), (11, 11), (3, 7), (8, 7)):
            c.art(x + u, v, [' KKK ', 'K*aaK', 'KaabK', 'KabbK', ' KKK '] if u < 11 else [' KKK', 'K*aK', 'KaaK', 'KabK', ' KKK'], {'a': a, 'b': b}).dot(x + u + 2, v, 'n')
    return c


def galette_irons():
    """a stove with four round irons, galettes on them and a stack ready to eat, three wide and two high"""
    c = Canvas(48, 32, GEAR)
    c.box(1, 6, 46, 21, 'K', 'g').h_line(2, 45, 7, '*').box(1, 21, 46, 30, 'K', 'R').h_line(2, 45, 22, 'r')
    for x in (6, 14, 22):
        c.rect(x, 25, x + 3, 27, 'y').box(x - 1, 24, x + 4, 28, 'K')
    for k, x in enumerate((9, 24)):
        c.fill(lambda a, b: ((a - x) / 6.6) ** 2 + ((b - 14) / 5) ** 2 <= 1, 'k')
        c.fill(lambda a, b: ((a - x) / 5.2) ** 2 + ((b - 13.5) / 3.8) ** 2 <= 1, lambda a, b: 'o' if (a * 3 + b * 5) % 9 == 0 else 'y' if a + b < x + 12 else 'Y')
    for i in range(4):
        y = 16 - i * 3
        c.fill(lambda a, b: ((a - 38.5) / 6.4) ** 2 + ((b - y) / 2.9) ** 2 <= 1, 'K')
        c.fill(lambda a, b: ((a - 38.5) / 5.4) ** 2 + ((b - y) / 1.9) ** 2 <= 1, 'y' if i == 3 else 'Y')
    c.dot(36, 6, 'o').dot(40, 7, 'o').rect(38, 5, 39, 6, '*')
    for x in (8, 23):                                           # steam
        c.art(x, 0, [' w ', 'w  ', ' w ', '  w', ' w '])
    return c


def four_clocks():
    """four round clocks on a board, two wide and three high, on the wall: 3, 9, 15 and 21, and none of them moves"""
    c = Canvas(32, 48, GEAR)
    c.box(1, 2, 30, 30, 'K', 'o').h_line(2, 29, 3, 'Y')
    for cx, cy, hand in ((8, 9, 3), (23, 9, -3), (8, 23, 3), (23, 23, -3)):
        c.fill(lambda x, y: math.hypot(x - cx, y - cy) <= 6.3, 'K').fill(lambda x, y: math.hypot(x - cx, y - cy) <= 5.3, '*')
        c.v_line(cx, cy - 4, cy, 'K').h_line(min(cx, cx + hand), max(cx, cx + hand), cy, 'r').dot(cx, cy, 'K')
    c.box(1, 33, 30, 43, 'K', 'Y').h_line(2, 29, 34, 'y').box(4, 36, 14, 41, 'K', '*').box(17, 36, 27, 41, 'K', '*').rect(6, 38, 12, 39, 'r').rect(19, 38, 25, 39, 'n')
    return c


def prize():
    """a MASTER BALL on a cushion under a glass dome, one wide and two high"""
    from furniture import ball
    c = Canvas(16, 32, GEAR)
    c.box(2, 18, 13, 30, 'K', 'o').h_line(3, 12, 19, 'Y').rect(5, 23, 10, 26, 'y').box(1, 15, 14, 18, 'K', 'r')
    c.fill(lambda x, y: 1 <= x <= 14 and y <= 15 and (y >= 8 or math.hypot(x - 7.5, y - 8) <= 7), 'c').outline('K', box=(0, 0, 15, 15))
    ball(c, 4, 7, 'b', 'B').dot(6, 9, 'r').dot(9, 9, 'r')
    return c.v_line(3, 5, 12, '*').dot(4, 4, '*')
