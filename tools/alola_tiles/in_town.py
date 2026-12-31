"""AlolaTownRooms: the rooms the towns keep open for everybody. The police with their two cells and a wall of notices, the photo club with a painted
beach (or temple) on a roller, the bureau of travellers with four posters and a wheel of numbers, the surfers' office with sand on its floor."""
import math

import inside as i
import in_harbour as harbour
import town_rooms as t
from canvas import Canvas
from inside import AGAINST, COUNTER, FIT, FREE, FREE3, GEAR, ROOM, SEA, WALL, block, disc, ellipse

TOWN = {'town': '3c4a66 ffffff f8f6ee e6e2d6 88b4c4 5c8ca4 416c88 2c4a68 f1e8d6 e8dcc4 d6c7aa cfc7c6 c4b9b4 aea5a4 ee9a52'}


def top(x, y):
    return 'l' if y == 11 else 'y' if y == 12 else 'v' if y == 13 else 'w'


def low(x, y):
    """a painted dado, blue, in broad fields"""
    if y > 12:
        return {13: 'd', 14: 'D', 15: 'K'}[y]
    if y < 2:
        return 'wK'[y]
    return 'l' if y == 2 or x == 1 and y < 12 else 'd' if x == 0 else 'm'


def floor(x, y):
    """linoleum in two tones, a quarter tile each"""
    return 'b' if (x // 8 + y // 8) % 2 else 'a'


def cell(ajar=False):
    """an empty cell behind bars: a bunk on chains, a blanket folded, a high window; four wide and three high; GEAR"""
    c, e = Canvas(64, 48, GEAR), 63
    c.box(0, 3, e, 46, 'K', 'g').h_line(1, e - 1, 4, 'w').rect(3, 8, e - 3, 34, 'B').rect(3, 35, e - 3, 45, 'G').h_line(3, e - 3, 35, 'K')
    c.rect(3, 8, e - 3, 11, 'k').rect(3, 12, 5, 34, 'k').rect(3, 35, e - 3, 37, 'k')          # the shade under its lintel and along its left wall
    c.fill(lambda x, y: 38 <= y <= 45 and 7 <= x <= 38 - (y - 38) // 2, 'g').rect(3, 38, 6, 45, 'k')
    c.box(39, 11, 53, 20, 'K', 'c').rect(40, 12, 52, 13, '*').v_line(44, 11, 20, 'K').v_line(48, 11, 20, 'K')
    c.box(5, 27, 38, 32, 'K', 'w').h_line(6, 37, 28, '*').h_line(6, 37, 31, 'g').box(7, 23, 16, 28, 'K', '*').box(26, 23, 36, 28, 'K', 'b').h_line(27, 35, 25, 'c')
    for k in range(13):
        c.dot(6, 14 + k, 'w' if k % 2 else 'K').dot(37, 14 + k, 'w' if k % 2 else 'K')
    for x in range(6, e, 10):                     # the bars, and the gate among them
        if ajar and 37 < x < 59:
            continue
        c.v_line(x, 6, 46, 'K').v_line(x + 1, 6, 46, 'w').v_line(x + 2, 6, 46, 'K')
    if ajar:                                     # it stands open, seen from its edge
        c.box(54, 5, 62, 47, 'K', 'w').rect(56, 8, 57, 44, 'k').rect(59, 8, 60, 44, 'k')
    else:
        c.box(43, 24, 51, 31, 'K', 'y').h_line(44, 50, 25, '*').rect(46, 27, 48, 29, 'K')
    for y in (6, 40):
        c.h_line(1, e - 1 if not ajar else 53, y, 'K').h_line(1, e - 1 if not ajar else 53, y + 1, 'w').h_line(1, e - 1 if not ajar else 53, y + 2, 'K')
    return c


def notices():
    """a wall of notices: faces wanted, faces lost, slips and pins; five wide; GEAR"""
    c = Canvas(80, 32, GEAR)
    c.box(0, 2, 79, 30, 'K', 'o').h_line(1, 78, 3, 'Y').rect(2, 5, 77, 28, 'Y')
    def sheet(x, y, w, h, paper, face=None, a='G'):
        c.box(x, y, x + w, y + h, 'K', paper)
        if face:
            c.h_line(x + 2, x + w - 2, y + 2, 'r').fill(ellipse(x + w / 2, y + 7, 3.4, 3), a).dot(round(x + w / 2) - 1, y + 7, 'k').dot(round(x + w / 2) + 1, y + 7, 'k')
            c.h_line(x + 2, x + w - 2, y + h - 2, 'G')
        else:
            for k in range(y + 2, y + h - 1, 2):
                c.h_line(x + 2, x + w - 2 - (k * 3) % 4, k, 'G')
        c.rect(x + w // 2, y, x + w // 2 + 1, y, 'r')
    sheet(4, 7, 12, 15, '*', True, 'b'), sheet(19, 6, 11, 9, 'y'), sheet(19, 17, 13, 10, '*'), sheet(34, 7, 13, 16, '*', True, 'n'), sheet(50, 6, 10, 10, 'c'), sheet(51, 18, 11, 9, '*')
    sheet(64, 7, 12, 15, '*', True, 'g'), sheet(6, 23, 9, 4, 'y'), sheet(35, 24, 10, 4, 'c')
    return c


def office_desk(police=True):
    """a long desk to talk across; a telephone, a cap and a badge for the police, leaflets and a globe for the bureau; five wide and two high; SEA"""
    c, e = Canvas(80, 32, SEA), 79
    c.box(0, 9, e, 31, 'K', 'l').h_line(1, e - 1, 10, 'y').h_line(1, e - 1, 17, 'd').h_line(1, e - 1, 18, 'K').rect(1, 19, e - 1, 30, 'm').h_line(1, e - 1, 19, 'l').h_line(1, e - 1, 30, 'D')
    for x in range(4, 70, 25):
        c.box(x, 21, x + 21, 28, 'd', 'm')
    if not police:
        for k, a in enumerate('tYct'):
            c.box(6 + k * 7, 8 - k % 2, 11 + k * 7, 15 - k % 2, 'K', '*').rect(7 + k * 7, 9 - k % 2, 10 + k * 7, 11 - k % 2, a)
        c.box(62, 12, 71, 15, 'K', 'm').fill(ellipse(66.5, 6, 6, 5.8), 'K').fill(ellipse(66.5, 6, 5, 4.8), 'b').art(63, 3, ['TT  ', 'TTT ', ' T TT', '   TT'])
        return c
    c.art(33, 19, ['   KKKKKK   ', '  KYYYYYYK  ', ' KYYY*YYYYK ', ' KY*****YYK ', ' KYY***YYYK ', ' KYY*Y*YYYK ', '  KYYYYYYK  ', '   KYYYYK   ', '    KKKK    '])
    c.art(6, 4, ['  KKKKKKKK  ', ' KUUUUUUUUK ', 'KUTTTTTTTTUK', 'KKKUYYYUKKKK', '  KUTTTUK   ', ' KUTT*TTUK  ', ' KUUUUUUUK  ', ' KKKKKKKKK  '])
    c.art(54, 4, ['    KKKKKKK     ', '  KKTTTTTTTKK   ', ' KTT*TTTTTTTUK  ', ' KTTTTYYTTTTUK  ', ' KKKKKKKKKKKKK  ', 'KUUUUUUUUUUUUUK ', ' KKKKKKKKKKKKK  '])
    c.box(27, 8, 42, 14, 'K', '*').h_line(29, 38, 10, 'v').h_line(29, 36, 12, 'v')
    return c


def rolled(scene):
    """a painted cloth that comes down from a roller and lies out over the floor, six wide and four high, its last row stood on; SEA"""
    c = Canvas(96, 64, SEA)
    c.box(4, 7, 91, 61, 'K', 'c')
    sea = scene == 'beach'
    if sea:
        c.rect(5, 22, 90, 38, 'b').h_line(5, 90, 22, 'T').rect(5, 39, 90, 60, 'y')
        for x in range(5, 91):
            s = 38 + round(1.6 * math.sin(x / 6))
            c.v_line(x, 37, s, 'b').dot(x, s + 1, '*').dot(x, s + 2, 'c')
        for x, y, n in ((12, 26, 9), (44, 25, 7), (66, 30, 10), (28, 32, 8), (76, 26, 6), (10, 34, 6)):
            c.h_line(x, x + n, y, 'c')
        c.fill(ellipse(68, 16, 5.6, 5.6), '*').fill(ellipse(68, 16, 4.6, 4.6), 'Y')
        c.fill(lambda x, y: 40 <= x <= 62 and 21 - 5 * math.sin((x - 40) / 22 * math.pi) <= y <= 21, 'T')
        for k in range(31):                      # a palm as high as the cloth
            u = 17 + round(k * k / 110)
            c.dot(u, 50 - k, 'K').rect(u + 1, 50 - k, u + 2, 50 - k, 'l' if k % 4 else 'd').dot(u + 3, 50 - k, 'm').dot(u + 4, 50 - k, 'K')
        c.art(13, 9, ['     KKKKK   KKKKKK     ', '   KKTttttK KttttTTKK   ', '  KTttTTTTTKTTTTTtTTTK  ', ' KTtTTUUTTTTTTUUTTTTTTK ', 'KTTTUKKTTTUTTTTKKUUTTTTK', 'KTTUK KTTUKUTTTUK KUTTUK', 'KTUK KTTUK KUTTTUK KUTK ', ' KK  KTUK   KUTTTK  KK  ', '     KUK     KUTTK      ', '      K       KUK       ', '               K        '])
        c.box(64, 44, 80, 48, 'K', 't').art(62, 29, ['      KKKKKK       ', '   KKK**YY**KKK    ', '  K**YYY**YYY**K   ', ' K**YYY****YYY**K  ', ' KKKKKKKKKKKKKKKK  ']).v_line(70, 34, 45, 'K').v_line(71, 34, 44, 'l')
        for x, y in ((34, 48), (52, 53), (84, 54), (12, 56), (42, 57)):
            c.h_line(x, x + 2, y, 'l')
        c.art(46, 45, ['  K  ', ' KYK ', 'KYYYK', ' KYK ', ' K K '])
    else:                                        # the temple: steps, four pillars, a gate, moss
        c.rect(5, 30, 90, 60, 't').h_line(5, 90, 30, 'T')
        for x in range(5, 91):
            h = 7 + 3 * math.sin(x / 5) + 3 * math.sin(x / 9 + 1)
            c.v_line(x, round(29 - h), 29, 'U').dot(x, round(29 - h), 'T')
        c.fill(ellipse(76, 13, 4.6, 4.6), '*').fill(lambda x, y: 40 + (y - 40) * .1 - y * .08 <= x <= 53 + y * .08 and 46 <= y <= 60, 'y')
        c.fill(lambda x, y: 11 <= y <= 19 and abs(x - 47.5) <= 6 + (y - 11) * 3.2, 'K').fill(lambda x, y: 12 <= y <= 18 and abs(x - 47.5) <= 4 + (y - 11) * 3.2, 'l').h_line(24, 71, 18, 'd')
        c.box(18, 19, 77, 23, 'K', 'y').h_line(19, 76, 22, 'l').rect(22, 24, 73, 42, 'D')
        for x in (20, 32, 56, 68):
            c.box(x, 23, x + 7, 42, 'K', 'l').v_line(x + 1, 24, 41, 'y').v_line(x + 2, 24, 41, 'y').v_line(x + 6, 24, 41, 'd')
        for k in range(3):
            c.box(17 - k * 3, 42 + k * 3, 78 + k * 3, 45 + k * 3, 'K', 'y' if k < 2 else 'l').h_line(18 - k * 3, 77 + k * 3, 44 + k * 3, 'l')
        c.art(41, 26, ['   KKKKKKKK   ', '  KYYYYYYYYK  ', ' KYY******YYK ', ' KY**bbbb**YK ', ' KY*bb*bbb*YK ', ' KY**bbbb**YK ', ' KYY******YYK ', '  KYYYYYYYYK  ', '   KKKKKKKK   '])
        for x, y in ((19, 19), (52, 19), (70, 23), (9, 48), (83, 47)):
            c.art(x, y, ['TTTTT', 'UTTU ', ' U   '])
        for x, y in ((10, 55), (30, 57), (64, 55), (82, 57)):
            c.art(x, y, ['T T T', ' TTT '])
    c.h_line(5, 90, 60, 'v')
    c.box(0, 1, 95, 8, 'K', 'l').h_line(1, 94, 2, 'y').h_line(1, 94, 7, 'd')
    for x in (0, 89):
        c.box(x, 0, x + 6, 9, 'K', 'm').v_line(x + 1, 1, 8, 'l')
    return c


def studio_lamp(right=False):
    """a lamp on three legs that looks to the right (or to the left), two wide and three high; GEAR"""
    c = Canvas(32, 48, GEAR)
    c.v_line(14, 17, 38, 'K').v_line(15, 17, 38, 'g').v_line(16, 17, 38, 'K')
    for k in range(9):
        for a in (-1, 1):
            c.dot(15 + a * k, 37 + k, 'K').dot(15 + a * k, 38 + k, 'G')
    c.v_line(15, 38, 46, 'K')
    c.fill(lambda x, y: 6 <= x <= 24 and abs(y - 11) <= 3.4 + (x - 6) * .36, 'K').fill(lambda x, y: 7 <= x <= 23 and abs(y - 11) <= 2.4 + (x - 6) * .36, 'k')
    c.fill(lambda x, y: 8 <= x <= 20 and -2 - (x - 6) * .3 <= y - 11 <= -1 - (x - 6) * .1, 'G').box(2, 8, 7, 14, 'K', 'G')
    c.fill(ellipse(24, 11, 4, 9.6), 'K').fill(ellipse(24, 11, 3, 8.6), 'y').fill(ellipse(24.6, 11, 1.8, 6), '*')
    if right:
        c.px = c.px[:, ::-1].copy()
    return c


def camera():
    """a camera on its legs, seen from behind: it looks at the cloth; one wide and two high; GEAR"""
    c = Canvas(16, 32, GEAR)
    for k in range(11):
        c.dot(7 - k // 2, 19 + k, 'K').dot(8 + k // 2, 19 + k, 'K').dot(7, 19 + k, 'G').dot(8, 19 + k, 'K')
    c.box(1, 7, 14, 19, 'K', 'k').rect(2, 8, 13, 9, 'G').box(4, 11, 11, 16, 'K', 'c').rect(5, 12, 10, 13, '*').box(5, 3, 10, 7, 'K', 'G')
    return c.dot(12, 10, 'r').dot(13, 10, 'r')


def posters():
    """four posters, an island on each, its colour round it: yellow, red, blue, violet; eight wide; GEAR"""
    c = Canvas(128, 32, GEAR)
    for n, (a, b, kind) in enumerate((('y', 'Y', 'palm'), ('r', 'R', 'fire'), ('c', 'b', 'snow'), ('w', 'B', 'moon'))):
        x = n * 32 + 2
        c.box(x, 3, x + 27, 30, 'K', '*').box(x + 2, 5, x + 25, 24, 'K', a).rect(x + 3, 18, x + 24, 23, b if kind != 'palm' else 'b').h_line(x + 6, x + 21, 27, b).h_line(x + 9, x + 18, 28, b)
        m = x + 13.5
        if kind == 'palm':
            c.fill(ellipse(m, 20, 9, 2.6), '*').fill(ellipse(m, 19.4, 8, 2), 'y').rect(x + 13, 12, x + 14, 18, 'o').art(x + 7, 7, ['  nnn nnnn  ', ' nnnnnnnnnn ', 'nn nnnnn  nn', 'n  n  nn   n', '   n   n    ']).fill(ellipse(x + 21, 9, 2.4, 2.4), 'r')
        elif kind == 'fire':
            c.fill(lambda p, q: 10 <= q <= 19 and abs(p - m) <= 2.4 + (q - 10) * .95, 'K').fill(lambda p, q: 11 <= q <= 18 and abs(p - m) <= 1.4 + (q - 10) * .95, 'o').art(x + 11, 6, [' y  y ', 'yy*yy ', ' y**y ', ' Yy*Y ', '  Y  '])
            c.v_line(x + 12, 12, 16, 'y').v_line(x + 15, 13, 17, 'y')
        elif kind == 'snow':
            c.fill(lambda p, q: 8 <= q <= 20 and abs(p - m) <= .6 + (q - 8) * .8, 'K').fill(lambda p, q: 9 <= q <= 19 and abs(p - m) <= (q - 8) * .8 - .4, lambda p, q: '*' if q < 13 or q < 15 and p % 3 else 'n')
            c.fill(ellipse(x + 5, 20, 2, 1), '*').fill(ellipse(x + 22, 21, 2, 1), '*')
        else:
            c.rect(x + 3, 6, x + 24, 17, 'B').fill(ellipse(m, 12, 5.6, 5.6), 'y').fill(ellipse(m + 2.4, 10.6, 4.6, 4.6), 'B').dot(x + 5, 8, '*').dot(x + 22, 9, '*').dot(x + 20, 14, '*').dot(x + 7, 14, '*')
            c.fill(ellipse(m, 20, 8, 2), 'n')
        c.rect(x + 13, 2, x + 14, 3, 'r')
    return c


def wheel():
    """a wheel of numbers on a stand, four wide and four high; GEAR"""
    c = Canvas(64, 64, GEAR)
    c.box(29, 48, 34, 60, 'K', 'o').box(15, 57, 48, 62, 'K', 'o').h_line(16, 47, 58, 'Y')
    cx, cy = 31.5, 29.5
    disc(c, cx, cy, 27.5, 27.5, 'Y', 'K').fill(ellipse(cx - .8, cy - .8, 26, 26), 'y').fill(ellipse(cx, cy, 24.6, 24.6), 'K')
    c.fill(ellipse(cx, cy, 23.6, 23.6), lambda x, y: 'rwbynwco'[int((math.degrees(math.atan2(y - cy, x - cx)) + 360 + 22.5) % 360 // 45)])
    for k in range(8):
        a = math.radians(k * 45 + 22.5)
        for u in range(6, 24):
            c.dot(round(cx + u * math.cos(a)), round(cy + u * math.sin(a)), 'K')
        a = math.radians(k * 45)                 # its number, a dark sign in the middle of the slice
        x, y = round(cx + 16.5 * math.cos(a)) - 1, round(cy + 16.5 * math.sin(a)) - 2
        c.art(x, y, ((' K ', 'KK ', ' K ', ' K ', 'KKK'), ('KKK', '  K', 'KKK', 'K  ', 'KKK'), ('KKK', '  K', ' KK', '  K', 'KKK'), ('K K', 'K K', 'KKK', '  K', '  K'), ('KKK', 'K  ', 'KKK', '  K', 'KKK'),
                     ('K  ', 'K  ', 'KKK', 'K K', 'KKK'), ('KKK', '  K', ' K ', ' K ', ' K '), ('KKK', 'K K', 'KKK', 'K K', 'KKK'))[k])
    disc(c, cx, cy, 5, 5, 'y').rect(29, 27, 30, 28, '*')
    return c.art(26, 0, ['KKKKKKKKKKKK', ' KrrrrrrrRK ', '  KrrrrrRK  ', '   KrrrRK   ', '    KrRK    ', '     KK     '])


def surfboard_bench():
    """a surfboard on two blocks to sit on, four wide and two high; SEA"""
    c = Canvas(64, 32, SEA)
    for x in (12, 44):
        c.box(x, 17, x + 7, 29, 'K', 'm').v_line(x + 1, 18, 28, 'l').h_line(x + 1, x + 6, 28, 'D')
    e = ellipse(31.5, 14, 31, 6)
    c.fill(lambda x, y: e(x, y - 3), 'K').fill(lambda x, y: ellipse(31.5, 14, 30, 5.2)(x, y - 2), 'U').fill(e, 'K').fill(ellipse(31.5, 14, 30, 5), 't')
    c.fill(lambda x, y: ellipse(31.5, 14, 30, 5)(x, y) and (13 <= y <= 14), '*').fill(lambda x, y: ellipse(31.5, 14, 30, 5)(x, y) and (x in (18, 19, 20, 43, 44, 45)), 'Y')
    return c.fill(lambda x, y: ellipse(31.5, 14, 30, 5)(x, y) and not ellipse(31.5, 14.8, 30, 5)(x, y), '*')


def three_names():
    """a board with three names and the floor of each, four wide; SEA"""
    c = Canvas(64, 32, SEA)
    c.box(1, 4, 62, 29, 'K', 'l').box(3, 6, 60, 27, 'K', 'U')
    for k, (y, a) in enumerate(((8, 'Y'), (14, '*'), (20, 't'))):
        c.box(6, y, 12, y + 5, 'K', a).art(8, y + 1, ((' K ', 'KK ', ' K ', ' KK'), ('KK ', '  K', ' K ', 'KKK'), ('KKK', ' KK', '  K', 'KKK'))[k])
        c.rect(16, y + 1, 50 - k * 7, y + 2, a).rect(16, y + 4, 38 + k * 6, y + 4, 'T')
    return c


def sand():
    """a heap of sand on the office floor, a ball, a bucket and a towel in it; five wide and three high, walked on; SEA"""
    c = Canvas(80, 48, SEA)
    c.fill(lambda x, y: (x - 39.5) ** 2 / 39 ** 2 + (y - 24) ** 2 / 22.6 ** 2 <= 1 + .07 * math.sin(6 * math.atan2(y - 24, x - 39.5)), 'l')
    c.fill(lambda x, y: (x - 39.5) ** 2 / 37.4 ** 2 + (y - 23.4) ** 2 / 21 ** 2 <= 1 + .07 * math.sin(6 * math.atan2(y - 24, x - 39.5)), 'y')
    for x, y in ((14, 14), (30, 9), (60, 13), (66, 30), (12, 30), (36, 38), (52, 40)):
        c.h_line(x, x + 4, y, 'l').h_line(x + 1, x + 3, y - 1, '*')
    for k in range(26):                          # a towel, askew
        c.h_line(17 + k // 4, 29 + k // 4, 12 + k, 'K' if k in (0, 25) else 't' if k // 4 % 2 else '*').dot(16 + k // 4, 12 + k, 'K').dot(30 + k // 4, 12 + k, 'K')
    disc(c, 57, 22, 7, 7, '*').fill(lambda x, y: ellipse(57, 22, 6, 6)(x, y) and x - 57 > abs(y - 22) * .8 + 1, 'Y').fill(lambda x, y: ellipse(57, 22, 6, 6)(x, y) and 57 - x > abs(y - 22) * .8 + 1, 'b')
    return c.art(42, 28, ['KKKKKKK', 'KtttttK', 'KTTTTTK', ' KTTTK ', ' KTTUK ', ' KKKKK '])


def make(general):
    del general
    r = i.Rooms('gTileset_AlolaTownRooms', {**TOWN, 'fit': i.WOOD['fit'], 'sea': i.WOOD['sea']})
    r.look('town', 'town', 'W', '.', top, low, floor, names=('cream over a blue dado', 'linoleum'))
    a = ['town']
    r.partition('I', 'town'), r.mat('fit', 'town'), r.stairs('fit', a), r.stairs('fit', a, 'stairs down', False), r.lift('fit', a)
    r.drawn('empty cell', cell(), 'gear', AGAINST, a), r.drawn('empty cell, its gate open', cell(True), 'gear', AGAINST, a)
    r.drawn('wall of notices', notices(), 'gear', WALL, a)
    r.drawn('desk of the police', office_desk(), 'sea', FREE, a, over=(0,), solid=[[0] * 5, [1] * 5], behaviour={(x, 1): COUNTER for x in range(5)})
    r.drawn('desk of the bureau', office_desk(False), 'sea', FREE, a, over=(0,), solid=[[0] * 5, [1] * 5], behaviour={(x, 1): COUNTER for x in range(5)})
    way = [[1] * 6] * 3 + [[0] * 6]
    r.drawn('painted beach on a roller', rolled('beach'), 'sea', AGAINST + ('open',), a, solid=way, shade=False)
    r.drawn('painted temple on a roller', rolled('temple'), 'sea', AGAINST + ('open',), a, solid=way, shade=False)
    r.drawn('lamp that looks right', studio_lamp(), 'gear', FREE3, a, solid=[[0, 0], [0, 0], [1, 1]], over=(0, 1))
    r.drawn('lamp that looks left', studio_lamp(True), 'gear', FREE3, a, solid=[[0, 0], [0, 0], [1, 1]], over=(0, 1))
    r.drawn('camera', camera(), 'gear', FREE, a, over=(0,))
    r.drawn('posters of the four islands', posters(), 'gear', WALL, a)
    r.drawn('wheel of numbers', wheel(), 'gear', ('open',) * 4, a, solid=[[0] * 4, [0] * 4, [0, 1, 1, 0], [1] * 4], over=(0, 1))
    r.drawn('surfboard for a bench', surfboard_bench(), 'sea', FREE, a, solid=[[1] * 4, [0] * 4])
    r.drawn('board with three names', three_names(), 'sea', WALL, a)
    r.drawn('sand on the floor', sand(), 'sea', ('open',) * 3, a, solid=[[0] * 5] * 3, shade=False)
    r.drawn('window', i.window(), 'sea', WALL, a), r.drawn('stool', t.stool(), 'fit', ('open',), a, solid=[[0]])
    r.plants(a)
    return r.s, ('Rooms open to everybody, W . one look. Police: "empty cell" 4x3 and "empty cell, its gate open" 4x3 side by side against the back wall, "wall of notices" 5x2, "desk of the police" 5x2 (talked across). '
                 'Photo club: "painted beach on a roller" or "painted temple on a roller" 6x4 at y 0 (its last row is the cloth on the floor: stood on), "lamp that looks right" and "lamp that looks left" 2x3 at its sides (y 2), "camera" 1x2. '
                 'Travellers: "posters of the four islands" 8x2, "wheel of numbers" 4x4, "desk of the bureau" 5x2. Offices: "board with three names" 4x2, "surfboard for a bench" 4x2 (its first row is the seat, solid), '
                 '"sand on the floor" 5x3 walked on; lift, stairs, I partition. The set is nearly full (500 of 512 pieces).')
