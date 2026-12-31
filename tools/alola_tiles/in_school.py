"""AlolaSchool: inside the Trainers' School. Shoe lockers with one full of berries, the nurse's room with a skeleton in a hat, classrooms with
a table of types in chalk, the corridor of windows over the court and the office with a desk behind a wall of exercise books."""
import math

import inside as i
import town_rooms as t
from canvas import Canvas
from inside import AGAINST, FIT, FREE, FREE3, GEAR, ROOM, SEA, WALL, WAY, block, disc, ellipse

LOOKS = {
    # cream over green boards, a waxed floor in fishbone
    'class': '43414e fffdf0 f8efd2 e4d7b0 86b58a 639672 4a7660 355849 e9c288 e2b87d cb9d64 c69f76 bd946a 9c734e d8584e',
    # white over blue tiles, a pale corridor
    'hall': '3f4a66 ffffff f3f5f0 dbe2e2 9cc8dc 76a9c8 5684aa 3f6488 e6e9de dce0d3 b9c2ba c4c9c8 bcc2c0 9aa3a6 d8584e'}
# K line  * w v chalk and paper  k m d the board  then the colours of the types: r R o y g b c p  and l wood
CHALK = {c: k for k, c in enumerate(' K*wvkmdroygbcpl')}
BANKS = {'chalk': '3a3640 ffffff e6efe6 a8c4b0 3f6f5c 356050 2b4e44 ee7058 e09a48 f8dc6c 7cc46c 5c98e4 9adcec c890e0 c89058'}


def class_top(x, y):
    return 'l' if y == 13 else 'm' if y == 14 else 'K' if y == 15 else 'w'


def class_low(x, y):
    if y > 12:
        return {13: 'd', 14: 'D', 15: 'K'}[y]
    return 'l' if y == 0 or x % 8 == 0 else 'd' if x % 8 == 7 else 'm'


def class_floor(x, y):
    """short boards, every second row shifted"""
    row, u = y // 4, (x + (y // 4) % 2 * 8) % 16
    return 'f' if y % 4 == 3 or u == 15 else 'b' if row % 4 in (1, 2) and u < 14 and y % 4 == 1 and 3 < u < 11 else 'a'


def hall_top(x, y):
    return 'l' if y == 14 else 'K' if y == 15 else 'w'


def hall_low(x, y):
    if y > 12:
        return {13: 'd', 14: 'D', 15: 'K'}[y]
    return 'l' if y == 0 or x % 8 == 0 or y == 7 else 'd' if x % 8 == 7 or y == 6 else 'm'


def hall_floor(x, y):
    """big tiles, one half a shade darker"""
    return 'f' if x == 15 or y == 15 else 'b' if x + y > 21 else 'a'


BERRY = ('rR', 'bB', 'Yo', 'nk')


def lockers(full):
    """a rack of shoe lockers against the wall, four wide and three high; GEAR. full: one door has burst open, and berries roll out of it; None: every door is shut"""
    c = Canvas(64, 48, GEAR)
    c.box(0, 5, 63, 46, 'K', 'o').rect(1, 6, 62, 8, 'Y').h_line(1, 62, 6, 'y').h_line(1, 62, 45, 'R')
    for row in range(3):
        for k in range(5):
            x, y = 2 + k * 12, 10 + row * 12
            c.box(x, y, x + 11, y + 10, 'K', 'w').h_line(x + 1, x + 10, y + 1, '*').v_line(x + 10, y + 2, y + 9, 'g').rect(x + 3, y + 3, x + 8, y + 4, 'g').dot(x + 9, y + 6, 'K')
    for x, y, a in ((2, 34, 'r'), (38, 10, 'b')) if full is not None else ():     # two with shoes in them
        c.box(x, y, x + 11, y + 10, 'K', 'k').rect(x + 2, y + 6, x + 9, y + 8, a).rect(x + 2, y + 5, x + 4, y + 5, a).h_line(x + 2, x + 9, y + 9, '*')
    if full:
        x, y = 26, 22
        c.box(x, y, x + 11, y + 10, 'K', 'k').box(x + 11, y - 1, x + 15, y + 12, 'K', 'w').v_line(x + 14, y, y + 11, 'g')
        for k, (a, b) in enumerate(((29, 29), (34, 28), (31, 25), (36, 31), (27, 34), (33, 34), (37, 37), (29, 39), (34, 42), (25, 43), (40, 43), (30, 44), (46, 44), (20, 45))):
            p, q = BERRY[k * 3 % 4]
            disc(c, a, b, 2.6, 2.6, p).dot(a + 1, b + 1, q).dot(a + 2, b + 1, q).dot(a + 1, b + 2, q).dot(a - 1, b - 1, '*')
    return c


def berries():
    """berries that rolled away, two wide and one high, walked over; GEAR"""
    c = Canvas(32, 16, GEAR)
    for k, (a, b) in enumerate(((5, 5), (13, 10), (22, 4), (27, 11))):
        p, q = BERRY[k * 3 % 4]
        disc(c, a, b, 2.6, 2.6, p).dot(a + 1, b + 1, q).dot(a + 2, b + 1, q).dot(a + 1, b + 2, q).dot(a - 1, b - 1, '*').dot(a, b - 3, 'n')
    return c


def sick_bed():
    """a white bed with a curtain on a rail, three wide and four high: the curtain hangs over what is behind it; SEA"""
    c = Canvas(48, 64, SEA)
    c.box(15, 14, 45, 60, 'K', 'v').rect(17, 16, 43, 56, '*').box(19, 18, 41, 26, 'v', 'w').h_line(20, 40, 19, '*')
    c.rect(16, 30, 44, 55, 'c').rect(16, 30, 44, 34, '*').h_line(16, 44, 35, 'b').v_line(44, 30, 55, 'b').h_line(16, 44, 55, 'b').rect(16, 57, 44, 59, 'v').h_line(15, 45, 56, 'K')
    c.box(15, 8, 45, 15, 'K', 'w').h_line(16, 44, 9, '*')
    c.box(0, 2, 47, 4, 'K', 'v')
    for x in range(1, 13):                     # the curtain in folds
        c.v_line(x, 5, 45 + (x % 4 in (1, 2)), {0: 'T', 1: 't', 2: '*', 3: 't'}[x % 4])
        c.dot(x, 46 + (x % 4 in (1, 2)), 'K')
    return c.v_line(0, 5, 46, 'K').v_line(13, 5, 46, 'K')


def skeleton():
    """the skeleton of the nurse's room in a straw hat with a red band, two wide and four high; GEAR"""
    c = Canvas(32, 64, GEAR)
    bone = [
        '      KKKKKK      ',
        '     K******K     ',
        '     K*KK*KKK     ',
        '     K*KK*KKK     ',
        '     K**K***K     ',
        '      K*K*K*K     ',
        '       KKKKK      ',
        '        K*K       ',
        '    KKKKK*KKKKK   ',
        '   K***********K  ',
        '   K*KKKK*KKKK*K  ',
        '   K*K*******K*K  ',
        '   K*KKKK*KKKK*K  ',
        '   K*K*******K*K  ',
        '   K*KKKK*KKKK*K  ',
        '   K*K K***K K*K  ',
        '   K*K KK*KK K*K  ',
        '   KwK  K*K  KwK  ',
        '   KwK KKwKK KwK  ',
        '   K*KKw***wKK*K  ',
        '  K**KKwK*KwKK**K ',
        '  KKKKKwwKwwKKKKK ',
        '      KKK KKK     ',
        '      K*K K*K     ',
        '      K*K K*K     ',
        '      K*K K*K     ',
        '      KwK KwK     ',
        '      K*K K*K     ',
        '      K*K K*K     ',
        '      KwK KwK     ',
        '     K**K K**K    ',
        '     KKKK KKKK    ']
    c.v_line(24, 8, 57, 'K').v_line(25, 8, 57, 'g').v_line(26, 8, 57, 'K').box(18, 8, 26, 10, 'K', 'g')
    c.fill(ellipse(16, 58, 12, 4), 'K').fill(ellipse(16, 57.4, 11, 3), 'g')
    c.art(7, 20, bone)
    c.fill(ellipse(15.5, 21, 13, 3.6), 'K').fill(ellipse(15.5, 20.5, 12, 2.6), 'Y').fill(lambda x, y: ellipse(15.5, 15, 7.5, 6.5)(x, y) and y <= 20, 'K')
    c.fill(lambda x, y: ellipse(15.5, 15, 6.5, 5.5)(x, y) and y <= 19, 'y').rect(9, 17, 22, 19, 'r').h_line(9, 22, 19, 'R').dot(9, 17, 'K').dot(22, 17, 'K')
    return c


def medicine():
    c = Canvas(32, 48, GEAR)
    c.box(2, 4, 29, 46, 'K', 'w').h_line(3, 28, 5, '*').v_line(28, 6, 45, 'g').box(5, 8, 26, 28, 'K', 'c').box(5, 31, 26, 43, 'g', 'w').v_line(15, 32, 42, 'g').rect(13, 36, 13, 38, 'K').rect(18, 36, 18, 38, 'K')
    for y, items in ((17, 'rbn'), (27, 'yrb')):
        c.h_line(6, 25, y, 'g')
        for k, a in enumerate(items):
            c.box(7 + k * 6, y - 6, 11 + k * 6, y - 1, 'K', a).rect(8 + k * 6, y - 7, 10 + k * 6, y - 7, '*')
    return c.rect(14, 1, 17, 7, ' ').box(11, 0, 20, 7, 'K', '*').rect(15, 1, 16, 6, 'r').rect(13, 3, 18, 4, 'r')


def type_board():
    """the blackboard with a table of types in coloured chalk; one square of it is wrong and ringed in red; six wide; CHALK"""
    c = Canvas(96, 32, CHALK)
    c.box(1, 3, 94, 28, 'K', 'l').box(3, 5, 92, 25, 'K', 'm').h_line(4, 91, 6, 'k').box(8, 27, 87, 30, 'K', 'l')
    kinds = 'robygcp'
    for k, a in enumerate(kinds):
        c.rect(15 + k * 8, 8, 19 + k * 8, 10, a)
        if k < 4:
            c.rect(6, 12 + k * 3, 11, 13 + k * 3, kinds[k])
    c.h_line(5, 69, 11, 'w').v_line(13, 7, 24, 'w')
    for row in range(4):
        for k in range(7):
            v = (row * 5 + k * 3) % 7
            x, y = 16 + k * 8, 12 + row * 3
            if v < 3:
                c.rect(x, y, x + 2, y + 1, 'w')
            elif v == 3:
                c.h_line(x, x + 2, y + 1, 'v')
    c.fill(lambda x, y: ellipse(49, 19, 7, 5)(x, y) and not ellipse(49, 19, 5.6, 3.7)(x, y), 'r').rect(47, 18, 51, 20, 'y')
    # a drawing of a fish beside it
    c.art(74, 9, ['    www    ', '  ww   w  w', ' w  w   www', 'w       w w', ' w   w  www', '  ww   w  w', '    www    ']).h_line(74, 86, 20, 'w').h_line(74, 82, 22, 'w')
    for x, a in ((14, '*'), (20, 'r'), (25, 'y'), (70, '*')):
        c.rect(x, 26, x + 3, 27, a)
    return c.box(76, 24, 84, 28, 'K', 'b').h_line(77, 83, 27, 'w')


def teachers_desk():
    c, e = Canvas(48, 32, FIT), 47
    block(c, 1, 9, e - 1, 30, 17, 'l', 'm', 'd', edge='w').box(5, 20, 26, 27, 'd', 'm').box(30, 20, 42, 27, 'd', 'm').rect(35, 23, 37, 24, 'Y')
    c.box(5, 10, 16, 16, 'K', '*').h_line(7, 14, 12, 'v').h_line(7, 13, 14, 'v')
    disc(c, 24, 11, 3, 3, 'r').dot(23, 10, 'w').dot(24, 7, 'K').dot(25, 7, 'Y')
    return c.box(32, 6, 42, 10, 'K', 'R').box(33, 3, 43, 7, 'K', 'Y').box(32, 10, 43, 13, 'K', '*')


def pupils_desk(paper=0):
    """a small desk and its chair below it, two wide and two high; FIT"""
    c = Canvas(32, 32, FIT)
    c.box(3, 10, 5, 19, 'K', 'G').box(26, 10, 28, 19, 'K', 'G').box(1, 2, 30, 12, 'K', 'l').h_line(2, 29, 3, 'w').h_line(2, 29, 11, 'm').h_line(2, 29, 12, 'd').h_line(1, 30, 13, 'K')
    c.box(6, 4, 14, 9, 'K', '*').v_line(10, 5, 8, 'v').h_line(18, 24, 7, 'Y').dot(25, 7, 'K')
    # the chair, seen from behind
    c.box(9, 14, 22, 20, 'K', 'm').h_line(10, 21, 15, 'l').box(9, 20, 22, 25, 'K', 'd').h_line(10, 21, 21, 'm').box(10, 25, 12, 30, 'K', 'G').box(19, 25, 21, 30, 'K', 'G')
    return c


def festive_desk():
    """the same with paper garlands on the chair; GEAR"""
    c = Canvas(32, 32, GEAR)
    c.box(3, 10, 5, 19, 'K', 'G').box(26, 10, 28, 19, 'K', 'G').box(1, 2, 30, 12, 'K', 'Y').h_line(2, 29, 3, 'y').h_line(2, 29, 11, 'o').h_line(2, 29, 12, 'o').h_line(1, 30, 13, 'K')
    for x, a, b in ((4, 'r', 'y'), (13, 'b', 'c'), (22, 'y', 'r')):
        c.art(x, 5, [r.replace('a', a).replace('b', b) for r in (' aa ', 'abba', 'abba', ' aa ')])
    c.box(9, 14, 22, 20, 'K', 'o').h_line(10, 21, 15, 'Y').box(9, 20, 22, 25, 'K', 'R').h_line(10, 21, 21, 'o').box(10, 25, 12, 30, 'K', 'G').box(19, 25, 21, 30, 'K', 'G')
    for x in range(6, 26):                     # flowers of paper in a ring over the chair's back
        y = 16 + round(6 * math.sin(math.pi * (x - 6) / 19))
        a = 'rybn'[(x // 3) % 4]
        c.rect(x, y - 1, x, y + 1, a if x % 3 != 1 else '*').dot(x, y + 2, 'K').dot(x, y - 2, 'K')
    return c


def pushed_aside():
    """desks and chairs pushed into a heap, four wide and three high; FIT"""
    c = Canvas(64, 48, FIT)
    def desk(x, y, up=False):
        for u in (x + 2, x + 24):
            c.box(u, y + 10, u + 2, y + 20, 'K', 'G') if not up else c.box(u, y - 9, u + 2, y, 'K', 'G')
        c.box(x, y, x + 28, y + 10, 'K', 'l').h_line(x + 1, x + 27, y + 1, 'w').h_line(x + 1, x + 27, y + 8, 'm').h_line(x + 1, x + 27, y + 9, 'd')
    def chair(x, y, turn):
        art = ['KKKKKKKK  ', 'KllllllK  ', 'KmmmmmmK  ', 'KKKKKKKK  ', 'KG    GK  ', 'KKKKKKKKKK', 'KmmmmmmmmK', 'KddddddddK', 'KKKKKKKKKK', ' KG    KG ', ' KG    KG ', ' KK    KK ']
        c.art(x, y, [r[::-1] if turn else r for r in art])
    desk(2, 25), desk(33, 26), desk(17, 14, True)
    chair(4, 13, 0), chair(49, 14, 1), chair(24, 35, 0)
    return c


def chalk_ring():
    """a ring drawn on the floor for a fight, six wide and four high, walked on; CHALK"""
    c, m, n = Canvas(96, 64, CHALK), 47.5, 31.5
    c.fill(lambda x, y: ellipse(m, n, 46, 30)(x, y) and not ellipse(m, n, 44.2, 28.4)(x, y) and (x * 5 + y * 3) % 13 > 1, '*')
    c.fill(lambda x, y: abs(x - m) < 1 and 3 < y < 60 and (y < 24 or y > 39) and y % 9, '*')
    return c.fill(lambda x, y: ellipse(m, n, 9, 7)(x, y) and not ellipse(m, n, 7.4, 5.4)(x, y), '*')


def court_window():
    """a window over the court: its sand ring, palms and the sea behind, four wide; SEA"""
    c, e = Canvas(64, 32, SEA), 63
    c.box(0, 5, e, 28, 'K', '*').box(2, 7, e - 2, 25, 'K', 'c').rect(3, 14, e - 3, 15, 'b').rect(3, 16, e - 3, 24, 'y').fill(ellipse(31, 21, 13, 3), '*').fill(ellipse(31, 21, 11, 2), 'y')
    for x in (10, 52):
        c.v_line(x, 13, 19, 'm').v_line(x + 1, 13, 19, 'd').art(x - 5, 8, ['  tt  tt   ', ' tttttttT  ', 'tT tttTTtT ', 't  T t T T ', '   T   T   '])
    c.rect(20, 9, 28, 10, '*').rect(23, 8, 26, 8, '*').rect(36, 11, 42, 11, '*')
    for x in (21, 42):
        c.rect(x - 1, 6, x + 1, 25, '*').v_line(x - 1, 8, 24, 'K').v_line(x + 1, 8, 24, 'K')
    return c.box(0, 26, e, 30, 'K', 'l').h_line(1, e - 1, 27, 'w')


def garland():
    """rings of paper hung in two bows, four wide; GEAR"""
    c = Canvas(64, 32, GEAR)
    for k in range(16):
        x = 4 * k + 2
        y = 11 + 9 * abs(math.sin(math.pi * x / 32))
        a = 'rybn'[k % 4]
        c.fill(lambda u, v: ellipse(x, y, 3.3, 3.3)(u, v), 'K').fill(lambda u, v: ellipse(x, y, 2.4, 2.4)(u, v), a).fill(lambda u, v: ellipse(x, y, 1, 1)(u, v), '*')
    for x in (0, 30, 60):
        c.rect(x, 8, x + 3, 11, 'K').rect(x + 1, 9, x + 2, 10, 'y')
    return c


def exercise_books():
    """EMILY's desk: a wall of exercise books with a lamp and a gap for her face, four wide and three high; GEAR"""
    c = Canvas(64, 48, GEAR)
    block(c, 0, 27, 63, 46, 32, 'Y', 'o', 'R', edge='y').box(4, 35, 19, 43, 'R', 'o').box(44, 35, 59, 43, 'R', 'o').rect(24, 35, 39, 45, 'K').rect(11, 38, 13, 39, 'y').rect(51, 38, 53, 39, 'y')
    for k, (x, n) in enumerate(((1, 8), (12, 9), (23, 4), (33, 3), (43, 9), (53, 7))):
        for j in range(n):
            u = x + (j * 7 + k * 3) % 3 - 1
            y = 30 - j * 3
            a = 'rbnyYc'[(j // 3 + k * 2) % 6]
            c.box(max(0, u), y - 3, min(63, u + 10), y, 'K', '*').h_line(max(0, u) + 1, min(63, u + 10) - 1, y - 2, a).h_line(max(0, u) + 1, min(63, u + 10) - 1, y - 1, 'w')
    return c


def staff_desk():
    """a teacher's desk with a screen and papers, three wide and two high; GEAR"""
    c = Canvas(48, 32, GEAR)
    block(c, 0, 13, 47, 30, 19, 'g', 'w', 'g', edge='*').box(4, 22, 16, 28, 'g', 'w').box(31, 22, 43, 28, 'g', 'w').rect(20, 22, 27, 29, 'K')
    c.box(17, 1, 32, 13, 'K', 'G').box(19, 3, 30, 10, 'K', 'b').h_line(20, 27, 4, 'c').h_line(20, 25, 6, 'c').box(3, 11, 13, 16, 'K', '*').h_line(5, 11, 13, 'g').h_line(5, 11, 15, 'g')
    return c.box(37, 8, 42, 15, 'K', 'r').v_line(38, 9, 14, 'y').rect(43, 10, 44, 13, 'K')


def notices():
    """a board of cork with notes, three wide; FIT"""
    c = Canvas(48, 32, FIT)
    c.box(1, 6, 46, 29, 'K', 'd').box(3, 8, 44, 27, 'K', 'l')
    for x, y, w, h, a, p in ((5, 10, 9, 11, '*', 'r'), (17, 9, 11, 8, 'y', 'R'), (17, 19, 8, 7, 'w', 'Y'), (31, 11, 11, 14, '*', 'r')):
        c.box(x, y, x + w, y + h, 'm', a).dot(x + w // 2, y, p).dot(x + w // 2, y + 1, p)
        for v in range(y + 3, y + h - 1, 2):
            c.h_line(x + 2, x + w - 2 - v % 3, v, 'v' if a != 'y' else 'Y')
    return c


def sliding_door():
    """a door that stands open, two wide: its middle is the way; SEA"""
    c = Canvas(32, 32, SEA)
    c.box(0, 4, 31, 32, 'K', 'l').h_line(1, 30, 5, 'w').box(3, 8, 28, 32, 'K', 'D')
    c.box(3, 8, 10, 32, 'K', 'm').v_line(4, 9, 31, 'l').box(5, 11, 9, 19, 'K', 'c').dot(6, 12, '*').dot(6, 13, '*')
    return c.rect(11, 28, 27, 31, 'd').h_line(11, 27, 28, 'm')


def clock():
    """the clock over the door and its loudspeaker, two wide; SEA"""
    c = Canvas(32, 32, SEA)
    disc(c, 15.5, 16, 8, 8, '*').fill(lambda x, y: ellipse(15.5, 16, 8, 8)(x, y) and not ellipse(15.5, 16, 7, 7)(x, y), 'm').v_line(15, 11, 16, 'K').h_line(15, 19, 16, 'K')
    for x, y in ((15, 10), (15, 22), (9, 16), (22, 16)):
        c.dot(x, y, 'd')
    return c


def loudspeaker():
    """a loudspeaker hanging askew from one hook, its cone torn and a wire out of it, one wide; SEA"""
    c = Canvas(16, 32, SEA)
    for y in range(8, 23):
        a = (y - 15) // 4
        c.h_line(max(0, 3 + a), min(15, 12 + a), y, 'K')
        if 8 < y < 22:
            c.h_line(4 + a, min(14, 11 + a), y, 'l' if y < 11 else 'm').dot(4 + a, y, 'l').dot(min(14, 11 + a), y, 'd')
    c.fill(ellipse(8, 14, 3.6, 3.6), 'K').fill(ellipse(8, 14, 2.6, 2.6), 'D').fill(ellipse(8, 14, 1, 1), 'v').dot(7, 13, '*').dot(9, 15, '*').dot(10, 16, '*').dot(9, 19, 'K').dot(10, 19, 'K').dot(11, 19, 'K')
    c.dot(5, 4, 'K').dot(5, 5, 'y').dot(5, 6, 'K').dot(6, 7, 'K')
    return c.dot(9, 23, 'K').dot(9, 24, 'K').dot(10, 25, 'K').dot(10, 26, 'Y').dot(8, 26, 'y').dot(12, 25, 'y')


def make(general):
    del general
    r = i.Rooms('gTileset_AlolaSchool', {**LOOKS, **BANKS, 'fit': i.WOOD['fit'], 'sea': i.WOOD['sea']})
    r.look('class', 'class', 'W', '.', class_top, class_low, class_floor, names=('cream over green boards', 'waxed boards'))
    r.look('hall', 'hall', 'B', '_', hall_top, hall_low, hall_floor, names=('white over blue tiles', 'pale tiles of the corridor'))
    looks = ['class', 'hall']
    r.partition('I', 'hall')
    r.mat('fit', 'hall'), r.mat('fit', 'class', 'mat on class'), r.stairs('fit', ['hall', 'class']), r.stairs('fit', ['hall'], 'stairs down', False)
    r.drawn('sliding door', sliding_door(), 'sea', WALL, looks, solid=[[1, 1], [0, 0]], doors=[(0, 1), (1, 1)], behaviour={(0, 1): WAY, (1, 1): WAY})
    r.drawn('shoe lockers', lockers(False), 'gear', AGAINST, ['hall']), r.drawn('shoe lockers, one full of berries', lockers(True), 'gear', AGAINST, ['hall'])
    r.drawn('shoe lockers in the room', lockers(False), 'gear', FREE3, ['hall'], solid=[[0] * 4, [1] * 4, [1] * 4], over=(0,))
    r.drawn('shoe lockers, all shut', lockers(None), 'gear', AGAINST, ['hall'])
    r.drawn('shoe lockers in the room, all shut', lockers(None), 'gear', FREE3, ['hall'], solid=[[0] * 4, [1] * 4, [1] * 4], over=(0,))
    r.drawn('shoe lockers in the room, one full of berries', lockers(True), 'gear', FREE3, ['hall'], solid=[[0] * 4, [1] * 4, [1] * 4], over=(0,))
    r.drawn('berries on the floor', berries(), 'gear', ('open',), ['hall'], solid=[[0, 0]], shade=False)
    r.drawn('white bed with a curtain', sick_bed(), 'sea', ('low', 'floor', 'open', 'open'), ['hall'], solid=[[1] * 3] * 4)
    r.drawn('skeleton with a hat', skeleton(), 'gear', ('top', 'low', 'floor', 'open'), ['hall'], solid=[[1, 1]] * 4)
    r.drawn('medicine chest', medicine(), 'gear', AGAINST, ['hall'])
    r.drawn('table of types', type_board(), 'chalk', WALL, ['class'])
    r.drawn("teacher's desk", teachers_desk(), 'fit', FREE, ['class'], over=(), near=True)
    r.drawn("pupil's desk", pupils_desk(), 'fit', FREE, ['class'], solid=[[1, 1], [0, 0]])
    r.drawn("pupil's desk with garlands", festive_desk(), 'gear', FREE, ['class'], solid=[[1, 1], [0, 0]])
    r.drawn('desks pushed aside', pushed_aside(), 'fit', FREE3, ['class'], solid=[[1] * 4] * 3)
    r.drawn('ring of chalk', chalk_ring(), 'chalk', ('open',) * 4, ['class'], solid=[[0] * 6] * 4, shade=False)
    r.drawn('window over the court', court_window(), 'sea', WALL, ['hall', 'class'])
    r.drawn('garland of paper', garland(), 'gear', WALL, looks)
    r.drawn("EMILY's desk behind books", exercise_books(), 'gear', FREE3, looks, solid=[[0] * 4, [1] * 4, [1] * 4], over=(0,))
    r.drawn('desk of a teacher', staff_desk(), 'gear', FREE, looks)
    r.drawn('notices', notices(), 'fit', WALL, looks), r.drawn('clock', clock(), 'sea', WALL, looks)
    r.drawn('broken loudspeaker', loudspeaker(), 'sea', WALL, ['hall'])
    r.plants(looks)
    return r.s, ('Two looks: B _ the halls, the nurse\'s room (bare names: mat, stairs up/down, lockers, bed, skeleton, medicine chest), W . the classrooms and the office ("... on class" only '
                 'where the first look is the hall). "shoe lockers" 4x3 stand against the wall, "shoe lockers in the room" 4x3 anywhere, each also ", all shut" (use this one most) and ", one full of berries", with "berries on the floor" 2x1 beside. '
                 '"sliding door" 2x2 in the wall is a way (its lower row; give it a name). "table of types" 6x2, "window over the court" 4x2, "garland of paper" 4x2 and "notices" 3x2 hang on the wall, "broken loudspeaker" 1x2 too. '
                 '"pupil\'s desk" 2x2: its lower half (the chair) is walked on. "EMILY\'s desk behind books" 4x3: she stands in its first row, behind the gap. "ring of chalk" 6x4 is walked on. '
                 '"white bed with a curtain" 3x4 and "skeleton with a hat" 2x4: y 1 and y 0. I partition.')
