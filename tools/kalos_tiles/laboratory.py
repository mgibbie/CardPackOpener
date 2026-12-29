"""KalosLaboratory: where people in white coats work. Sycamore's laboratory and the Fossil Lab, pale and tidy, and the bright glass corridor under
Geosenge. Lysandre's black rooms are in lysandre.py.

Bookcases, laptop tables, drawing tables, stools and cupboards of instruments are Hoenn's (Lab, Facility); the rest is drawn here.
"""
import math

import furniture as f
from canvas import Canvas
from furniture import GEAR, OAK
from labkit import AGAINST, STAIR, Hall, lift, ring

LIGHT_COLOURS = '414a6a ffffff f6f2e6 e6e0ce cdc6b4 a49c94 7b7b8b d5e2ee b4c5dc 8b9cc0 d5a46a a4703f e6e8f0 c9cedc cd4a52'.split()
LIGHT = {c: i for i, c in enumerate(' K*abcdepqrtThjR')}
GARDEN_COLOURS = '2f4a52 ffffff cdeef6 94cdee c5e67b 83c55a 4a9c52 2f6a4a a4703f 7b4f3a f6838b ffe06a bdbdc5 e6eef6 7b849c'.split()
GARDEN = {c: i for i, c in enumerate(' K*sSlLdDtTpygwG')}


# ---- walls and floors ----
def light_top(x, y):
    return 'K' if y == 0 else '*' if y < 4 else 'c' if y == 4 else 'd' if y == 5 else 'a' if y > 7 else 'b'


def light_low(x, y):
    if y < 3:
        return 'a'
    if y in (3, 14):
        return 'q' if y == 3 else 'T'
    return 'K' if y == 15 else '*' if y == 4 else 't' if y in (12, 13) else 'q' if x == 15 else 'r' if y == 11 else 'p' if x else '*'


def clean_top(x, y):
    return 'K' if y == 0 else '*' if y < 4 else 'j' if y == 4 else 'e' if y == 5 else 'j' if x == 15 else '*' if x == 0 else 'h'


def clean_low(x, y):
    return 'K' if y == 15 else 'e' if y in (4, 14) else 'R' if y in (5, 6) else '*' if y == 7 else 'j' if x == 15 or y > 11 else '*' if x == 0 else 'h'


def cream_tiles(x, y):
    return 'c' if x == 15 or y == 15 else 'a' if x == 0 or y == 0 else 'c' if (x, y) in ((3, 12), (4, 11), (11, 4), (12, 3)) else 'b'


def white_tiles(x, y):
    return 'j' if x == 15 or y == 15 else '*' if x + y == 9 and 2 < x < 7 else 'h'


def sunlit(x, y):
    return 'b' if x == 15 or y == 15 else '*' if x == 0 or y == 0 or (x, y) in ((3, 12), (4, 11), (11, 4), (12, 3)) else 'a'


def glass(near):
    """a glass wall on a low sill"""
    c = Canvas(16, 16, GEAR)
    across = 'E' in near or 'W' in near or not near
    if across:
        c.rect(0, 1, 15, 11, 'c').h_line(0, 15, 0, 'K').h_line(0, 15, 1, '*').h_line(0, 15, 2, 'g').h_line(0, 15, 12, 'K').rect(0, 13, 15, 14, 'g').h_line(0, 15, 13, 'w').h_line(0, 15, 15, 'K')
        for k in range(8):
            c.dot(4 + k, 10 - k, '*').dot(5 + k, 10 - k, '*').dot(8 + k, 10 - k, '*')
        if 'W' not in near:
            c.v_line(0, 0, 15, 'K').v_line(1, 1, 12, 'w')
        if 'E' not in near:
            c.v_line(15, 0, 15, 'K').v_line(14, 1, 12, 'g')
    if 'N' in near or 'S' in near:
        y0, y1 = 0 if 'N' in near else 1, 15 if 'S' in near else 14
        c.rect(5, y0, 10, y1, 'c').v_line(5, 0, 15, 'K').v_line(10, 0, 15, 'K').v_line(6, y0, y1, '*').v_line(9, y0, y1, 'g')
        if not across and 'N' not in near:
            c.h_line(5, 10, 0, 'K')
        if not across and 'S' not in near:
            c.h_line(5, 10, 15, 'K')
    return c


# ---- the pale rooms ----
def frame():
    return Canvas(32, 32, GEAR).box(2, 4, 29, 25, 'K', 'Y').h_line(3, 28, 5, 'y').v_line(3, 5, 24, 'y').box(5, 7, 26, 22, 'o')


def mega_dragon():
    """a dragon in blue flames"""
    return frame().rect(6, 8, 25, 21, 'k').art(6, 8, [
        'B   b          b   B', 'BB  bb   KK   bb  BB', ' BB  bk KkkK kb  BB ', ' BBB  KKkkkkKK  BBB ', '  BBBBKkrkkrkKBBBB  ', '  bBBBBKkkkkKBBBBb  ', '   bBBKkkwwkkKBBb   ',
        '    bbKkwwwwkKbb    ', '   c Kkkwwwwkk K c  ', '  cb KkkwwwwkkK bc  ', '  bB  KkkwwkkK  Bb  ', '   B KKkK KkKK  B   ', '     K*K   K*K      '])


def mega_turtle():
    return frame().rect(6, 8, 25, 21, 'c').rect(6, 19, 25, 21, 'b').art(6, 8, [
        '        KKKK        ', '       KgwwgK       ', '  KK   KkggkK   KK  ', ' KggKKKKKKKKKKKKggK ', ' KkgGGKobbbboKGGgkK ', '  KKKKobbbbbboKKKK  ', '     KobrbbrboK     ',
        '    KooobbbboooK    ', '   KbKooKKKKooKbK   ', '   KbKowwwwwwoKbK   ', '    KKowwwwwwoKK    ', '    KbKowwwwoKbK    ', '    KKKKKKKKKKKK    '])


def mega_flower():
    return frame().rect(6, 8, 25, 21, 'y').rect(6, 20, 25, 21, 'n').art(6, 8, [
        '    KKK KKKK KKK    ', '   KrrRKrrrrKrrRK   ', '  KrrrrRyyyyRrrrRK  ', '  KRRrRKyYYyKRrRRK  ', '   KKKKKKKKKKKKKK   ', '  KnnnnKnnnnnKnnnK  ', ' KnnKnnnnnnnnnnKnnK ',
        ' KnnnnrKnnnnKrnnnnK ', ' KnBnnnnnnnnnnnnBnK ', '  KnnnKKKKKKKKnnnK  ', '  KBnnnnnnnnnnnnBK  ', '   KBnKKBnnBKKnBK   ', '   KKKK KKKK KKKK   '])


def mega_sign():
    """the sign of Mega Evolution: two strands wound in a ball"""
    c = frame().rect(6, 8, 25, 21, 'w')
    ring(c, 15.5, 14.5, 7, 6.6, 'c', 'b', 'B', 'K')
    for y in range(9, 21):
        a = math.sin((y - 9) / 11 * math.pi * 2) * 3.4
        for s, tone in ((1, 'y'), (-1, 'r')):
            x = int(15.5 + a * s)
            c.dot(x, y, tone).dot(x + 1, y, tone)
    return c


def garden():
    """a small tree and flowers behind a wall of glass, six wide and three high; palette garden"""
    unit = Canvas(32, 48, GARDEN).rect(0, 0, 31, 47, 'S').rect(0, 6, 31, 14, 's')
    for x, y, r in ((6, 17, 7), (17, 13, 8), (27, 18, 7)):
        ring(unit, x, y, r, r - 1, 'l', 'L', 'd', 'D')
    unit.rect(15, 21, 18, 31, 't').v_line(15, 21, 31, 'T').v_line(18, 21, 31, 'T')
    unit.fill(lambda x, y: y > 29 + 2 * math.sin(x * math.pi / 8), lambda x, y: 'L' if (x + y) % 5 else 'l')
    for x, y, tone in ((3, 33, 'p'), (9, 35, 'y'), (22, 33, 'p'), (28, 35, 'y'), (14, 36, 'p')):
        unit.art(x, y - 1, [' q ', 'q*q', ' q '], {'q': tone}).dot(x + 1, y + 2, 'D')
    c = Canvas(96, 48, GARDEN)
    c.paste(unit, 0, 0).paste(unit, 32, 0).paste(unit, 64, 0)
    for k in range(3):
        for i in range(12):                                    # light on the panes
            c.dot(k * 32 + 20 - i, 9 + i, '*').dot(k * 32 + 21 - i, 9 + i, '*').dot(k * 32 + 25 - i, 9 + i, '*')
    for x in (0, 31, 63, 94):
        c.rect(x, 4, x + 1, 38, 'w').v_line(x + 1, 4, 38, 'g')
    c.rect(0, 0, 95, 5, 'w').h_line(0, 95, 0, 'K').h_line(0, 95, 1, '*').h_line(0, 95, 4, 'g').h_line(0, 95, 5, 'K')
    c.rect(0, 38, 95, 43, 'w').h_line(0, 95, 38, 'K').h_line(0, 95, 39, '*').h_line(0, 95, 42, 'g').h_line(0, 95, 43, 'K').rect(0, 44, 95, 47, 0)
    return c.v_line(0, 0, 43, 'K').v_line(95, 0, 43, 'K')


def machine_tube(light, body, deep):
    """a glass tube with something in it, two wide and three high"""
    c, x, r, y, b = Canvas(32, 48, GEAR), 6, 25, 2, 44
    c.rect(x + 1, y + 6, r - 1, b - 7, body).v_line(x + 1, y + 6, b - 7, light).rect(x + 3, y + 6, x + 4, b - 8, '*').rect(r - 3, y + 6, r - 1, b - 7, deep)
    c.v_line(x, y + 5, b - 7, 'K').v_line(r, y + 5, b - 7, 'K')
    for p, q in ((y, y + 6), (b - 8, b)):
        c.box(x - 1, p, r + 1, q, 'K', 'g').h_line(x, r, p + 1, '*').h_line(x, r, p + 2, 'w').h_line(x, r, q - 1, 'G')
        for i, j in ((x - 1, p), (r + 1, p), (x - 1, q), (r + 1, q)):
            c.dot(i, j, 0)
    for i, j in ((13, 14), (17, 20), (12, 25), (18, 29), (15, 17)):
        c.dot(i, j, '*').dot(i + 1, j, light)
    return c


def big_screen():
    """screens over a desk of switches, three wide and three high"""
    c = Canvas(48, 48, GEAR).box(2, 3, 45, 25, 'K', 'g').h_line(3, 44, 4, '*')
    for x, w in ((4, 23), (29, 14)):
        c.box(x, 6, x + w, 22, 'K', 'B')
    c.h_line(6, 25, 19, 'b').h_line(6, 25, 9, 'b')
    for x in range(6, 26):
        y = 14 + int(4 * math.sin(x * .7) * math.exp(-abs(x - 16) / 8))
        c.dot(x, y, 'n').dot(x, y + 1, 'n')
    for k in range(4):
        c.rect(31 + k * 3, 19 - (5, 9, 3, 7)[k], 32 + k * 3, 20, 'yYcr'[k])
    c.box(0, 26, 47, 34, 'K', 'w').h_line(1, 46, 27, '*').box(0, 34, 47, 44, 'K', 'G').rect(1, 35, 46, 36, 'g')
    for k in range(9):
        c.rect(4 + k * 4, 29, 5 + k * 4, 30, 'rgbgygngb'[k]).rect(4 + k * 4, 32, 5 + k * 4, 32, 'g')
    return c.rect(41, 28, 44, 32, 'B').rect(4, 38, 18, 42, 'k').rect(28, 38, 42, 42, 'k')


def skylight():
    """a slanted window high in the wall, four wide and two high"""
    c = Canvas(64, 32, GEAR)
    for y in range(3, 25):
        lean = (24 - y) // 3
        c.h_line(4 + lean, 59 - lean, y, 'c' if y < 14 else 'b').dot(4 + lean, y, 'K').dot(59 - lean, y, 'K').dot(5 + lean, y, 'w').dot(58 - lean, y, 'g')
    for y in range(4, 24):
        k = 21 + round((24 - y) / 3 * .36)
        c.dot(k, y, 'w').dot(k + 1, y, 'g')
    for k in range(8):
        c.dot(12 + k, 18 - k, '*').dot(13 + k, 18 - k, '*').dot(16 + k, 18 - k, '*')
    c.h_line(11, 52, 3, 'K').h_line(12, 51, 4, 'w').mirror()
    return c.box(2, 24, 61, 27, 'K', 'w').h_line(3, 60, 26, 'g')


def professors_desk():
    """a broad desk with papers, a globe and a lamp, three wide and two high; palette oak"""
    c = Canvas(48, 32, OAK)
    c.box(1, 11, 46, 22, 'K', 'l').h_line(2, 45, 12, 'v').h_line(2, 45, 21, 'd').box(1, 22, 46, 30, 'K', 'm').h_line(2, 45, 23, 'd')
    for x in (4, 33):
        c.box(x, 24, x + 11, 29, 'D', 'd').h_line(x + 4, x + 7, 26, 'y')
    c.rect(18, 24, 30, 29, 'D')
    c.art(17, 13, ['KKKKKKKKKKKK', 'K****K*****K', 'K*vv*Kvvv**K', 'K****K*vvv*K', 'K*vvvK*****K', 'KKKKKKKKKKKK'])
    ring(c, 8.5, 9, 6, 6, '*', 'g', 'G', 'K')
    c.art(6, 6, ['ww  ', 'www ', ' w w', '  ww', ' ww ']).rect(7, 15, 10, 16, 'D').h_line(5, 12, 17, 'K')
    c.art(35, 3, ['  KKKKK  ', ' KyyyyyK ', 'KyyyyooYK', 'KKKKKKKKK', '   KgK   ', '   KgK   ', '   KgK   ', '   KgK   ', '   KgK   ', '   KgK   ', '  KKgKK  ', ' KgggggK ', ' KKKKKKK '], {'Y': 'o'})
    return c.rect(31, 17, 34, 19, 'R').h_line(31, 34, 16, '*')


# ---- the Fossil Lab ----
SKULL = ['     KKKKKK      ', '   KK*****wKK    ', '  K**wwwwwwwvK   ', ' K*wwwwwwwwwwvK  ', ' KwwKKwwwwwwwvKKK', 'K*wKkkKwwwwwwwwvK', 'KwwKkkKwwwwKwwwvK', 'KwwwKKwwwwwwKvvvK', 'KvwwwwwwwwvKKKKK ',
         ' KvvwwKwKwKwK    ', '  KKKvKvKvKvK    ', '     KKKKKKK     ']


def waking_machine():
    """a great tube with a beast's bones in light, between two engines, five wide and four high; palette gear"""
    c = Canvas(80, 64, GEAR)
    for x in (1,):
        c.box(x, 20, x + 19, 56, 'K', 'g').rect(x + 1, 21, x + 18, 23, '*').rect(x + 16, 24, x + 18, 55, 'G').box(x + 3, 27, x + 14, 36, 'K', 'B')
        for k in range(3):
            c.rect(x + 4 + k * 4, 42, x + 5 + k * 4, 43, 'ynr'[k]).h_line(x + 3, x + 14, 47 + k * 2, 'G')
        c.h_line(x + 4, x + 8, 30, 'c').h_line(x + 4, x + 11, 32, 'n').h_line(x + 4, x + 6, 34, 'c')
        c.box(x + 5, 8, x + 12, 20, 'K', 'w').v_line(x + 6, 9, 19, '*').v_line(x + 11, 9, 19, 'G').h_line(x + 5, x + 12, 13, 'K').rect(x + 6, 14, x + 11, 14, 'Y')
    c.mirror()
    c.box(9, 3, 70, 8, 'K', 'g').h_line(10, 69, 4, '*').h_line(10, 69, 7, 'G')
    c.rect(21, 10, 58, 50, 'b').rect(21, 10, 23, 50, 'c').rect(54, 10, 58, 50, 'B').v_line(20, 8, 51, 'K').v_line(59, 8, 51, 'K')
    for x, y in ((30, 14), (51, 17), (27, 44), (50, 45), (33, 47), (52, 38), (28, 21)):
        c.dot(x, y, '*').dot(x + 1, y, 'c')
    c.box(17, 0, 62, 10, 'K', 'g').h_line(18, 61, 1, '*').h_line(18, 61, 2, 'w').rect(18, 8, 61, 9, 'G')
    c.box(15, 50, 64, 61, 'K', 'g').h_line(16, 63, 51, '*').h_line(16, 63, 52, 'w').rect(16, 58, 63, 60, 'G')
    for k in range(6):
        c.rect(22 + k * 6, 54, 25 + k * 6, 56, 'y' if k % 2 else 'Y')
    for y in (29, 33, 37, 41):                                 # ribs, the spine over them, the skull on top
        c.art(31, y, ['  KKKKKKKKKKKK   ', ' K*wwwwwwwwwwgK  ', ' KgKKKKKKKKKKgK  '])
    c.rect(37, 27, 40, 45, 'w').v_line(36, 27, 45, 'K').v_line(41, 27, 45, 'K').v_line(37, 27, 45, '*')
    return c.art(31, 14, SKULL, {'k': 'B', 'v': 'g'})


def fossil_table():
    """a table with bones laid out on it, two wide and two high; palette oak"""
    c = Canvas(32, 32, OAK)
    c.box(1, 6, 30, 21, 'K', 'g').h_line(2, 29, 7, '*').h_line(2, 29, 20, 'G').box(2, 21, 29, 24, 'K', 'G').rect(3, 25, 5, 29, 'K').rect(26, 25, 28, 29, 'K').v_line(4, 25, 28, 'g').v_line(27, 25, 28, 'g')
    ring(c, 9, 13, 5.5, 5, 'v', 'l', 'm', 'D')                  # a snail of stone
    c.art(6, 10, [' DDDD', 'D   D', 'D DD ', ' D   '])
    return c.art(17, 9, [' KKKK    K ', 'KwwwwK  KwK', 'KwKwwwKKwK ', 'KwwwwwwwwKK', ' KwKwKKwwwK', '  K K  KKK '])


def stones():
    """rough stones with something in them, on a cloth, two wide and one high; palette oak"""
    c = Canvas(32, 16, OAK).box(1, 3, 30, 14, 'd', 'r').h_line(2, 29, 4, 'R')
    ring(c, 8, 8, 5, 4.5, 'g', 'G', 'k', 'K').rect(7, 7, 9, 8, 'y').dot(8, 6, 'o')
    ring(c, 21, 8, 6, 4.5, 'v', 'l', 'm', 'D')
    return c.art(18, 6, ['w w w', ' www ', 'w w w'])


def meteorite():
    """a stone out of the sky on a stand, two wide and two high; palette gear"""
    c = Canvas(32, 32, GEAR).box(4, 20, 27, 29, 'K', 'g').h_line(5, 26, 21, '*').h_line(5, 26, 28, 'G').rect(10, 24, 21, 26, 'Y')
    ring(c, 15.5, 11, 11, 9.5, 'G', 'k', 'k', 'K')
    for x, y in ((11, 7), (18, 12), (13, 14), (20, 6)):
        c.rect(x, y, x + 2, y + 1, 'R').dot(x, y, 'r')
    return c.dot(8, 8, 'g').dot(9, 6, 'g').dot(10, 5, 'g')


def rock_door():
    """a lift that was a rock: rough stone round its doors, four wide and three high; the stone in palette oak, the doors in gear"""
    car, r = Canvas(64, 48, GEAR), Canvas(64, 48, OAK)

    def tone(x, y):
        a, b = x * .8 + y * .5, x * .4 - y * .9
        return 'G' if a % 9 < 1 or b % 8 < 1 else 'gvggG'[(int(a // 9) * 5 + int(b // 8) * 3) % 5] if x + y < 52 else 'gGGg'[(int(a // 9) + int(b // 8)) % 4]
    r.fill(lambda x, y: ((x - 31.5) / 31.5) ** 4 + ((y - 27) / 25.5) ** 4 <= 1 and y < 46, tone).outline('K')
    r.mirror().rect(16, 16, 47, 47, 0)
    car.px[16:48, 16:48] = lift(True).px[:32, 8:40]
    return r, car


# ---- the glass corridor and what lies on both sides of it ----
def ball_table():
    """three balls on a white table, three wide and two high; palette gear"""
    c = Canvas(48, 32, GEAR)
    c.box(1, 11, 46, 22, 'K', 'w').rect(2, 12, 45, 13, '*').h_line(2, 45, 21, 'g').box(1, 22, 46, 25, 'K', 'G').rect(4, 26, 6, 29, 'K').rect(41, 26, 43, 29, 'K').rect(5, 26, 5, 28, 'g').rect(42, 26, 42, 28, 'g')
    for x in (2, 18, 34):
        c.fill(lambda a, b: ((a - x - 5.5) / 6.5) ** 2 + ((b - 17) / 2.6) ** 2 <= 1, 'B')
        c.art(x, 4, ['   KKKKKK   ', '  Kr***rrRK ', ' Kr**rrrrRRK', ' KrrrrrrrRRK', 'KrrrrKKrrRRR', 'KKKKKwwKKKKK', 'K**wKwwKwwgK', ' K***KKwwgGK', ' K*wwwwwggGK', '  Kwwwwgg K ', '   KKKKKK   '])
    return c


def stone_map():
    """a map of a valley with every stone on it, four wide and two high; palette gear"""
    c = Canvas(64, 32, GEAR).box(2, 4, 61, 27, 'K', 'g').h_line(3, 60, 5, '*').box(4, 7, 59, 25, 'K', 'n')
    paper = lambda x, y: 5 <= x <= 58 and 8 <= y <= 24
    c.fill(lambda x, y: paper(x, y) and abs(y - 16 - 3 * math.sin(x / 8)) < 3, 'y')
    c.fill(lambda x, y: paper(x, y) and (y - 8) * 3 + x < 22, 'b')
    c.fill(lambda x, y: paper(x, y) and (58 - x) + (24 - y) * 2 < 14, 'Y')
    for k in range(9):
        for s, y in ((0, 10), (1, 20)):
            x = 14 + k * 5 - s * 4
            y += (k * 7 + s) % 3
            c.rect(x, y, x + 1, y + 2, 'k').dot(x, y, 'w')
    return ring(c, 50, 15, 3.4, 3.2, 'r', 'r', 'R', 'R').rect(49, 14, 50, 15, '*')


def make(general):
    del general
    s = Hall('gTileset_KalosLaboratory', {'light': LIGHT_COLOURS, 'gear': f.GEAR_COLOURS, 'oak': f.OAK_COLOURS, 'garden': GARDEN_COLOURS}, {'fac': ('facility', (6,)), 'lab': ('lab', (8,))})
    a = s.letters
    s.wall('light', 'W', 'light', LIGHT, light_top, light_low, 'cream wall over a pale blue dado')
    s.wall('clean', 'H', 'light', LIGHT, clean_top, clean_low, 'white panels with a red line')
    s.cap('w', 'light', LIGHT, 'K*aj', 'top of a pale wall')
    s.floor('light', '.', 'light', LIGHT, cream_tiles, {'a': 'c', 'b': 'c', 'c': 'd'}, 'cream tiles', 'i')
    s.floor('clean', 'f', 'light', LIGHT, white_tiles, {'h': 'j', '*': 'h', 'j': 'q'}, 'white tiles', 'g')
    a['i'] = {'name': 'sunlit tiles', 'fill': [s.learn('sun', 'open', s.plain(LIGHT, 'light', sunlit))]}
    s.lines('g', 'glass wall', 'gear', glass, ('clean', 'open'))
    both, free = ['light', 'clean'], ('open', 'open')
    # Hoenn's
    s.hoenn('bookcase', 'lab', [[528, 529], [536, 537]], ('low', 'floor'), ['light'])
    s.hoenn('low bookcase', 'lab', [[556, 557], [564, 565]], free, ['light'])
    s.hoenn('stack of boxes', 'lab', [[561], [578]], free, both)
    s.hoenn('plant', 'lab', [[550], [558]], free, both, [[0], [1]])
    s.hoenn('stack of boxes by the wall', 'lab', [[561], [578]], ('low', 'floor'), both)
    s.hoenn('plant by the wall', 'lab', [[550], [558]], ('low', 'floor'), both)
    s.hoenn('ball machine', 'lab', [[532, 533], [540, 541]], free, both)
    s.hoenn('table with a laptop', 'fac', [[867, 868], [875, 876]], free, both, [[0, 0], [1, 1]])
    s.hoenn('drawing table', 'fac', [[872, 873], [880, 881]], free, both)
    s.hoenn('stool', 'fac', [[865]], ('open',), both, [[0]])
    s.hoenn('bin', 'fac', [[517]], ('open',), both)
    for n, k in (('dials', 0), ('slots', 1), ('drawers', 2)):
        s.hoenn('cupboard with ' + n, 'fac', [[560 + k], [696 + k], [885 + k]], AGAINST, both, [[1], [1], [0]])
    # drawn here
    s.mat('gear', GEAR, 'KRrY')
    s.stairs(both)
    s.lift(['clean'])
    for n, c in (('dragon', mega_dragon()), ('turtle', mega_turtle()), ('flower', mega_flower())):
        s.put('picture of a mega ' + n, [(c, 'gear')], ('top', 'low'), ['light'])
    s.put('sign of Mega Evolution', [(mega_sign(), 'gear')], ('top', 'low'), ['light'])
    s.put('garden behind glass', [(garden(), 'garden')], AGAINST, ['light'])
    s.put('skylight', [(skylight(), 'gear')], ('top', 'low'), ['light'])
    s.put("professor's desk", [(professors_desk(), 'oak')], free, ['sun', 'light'])
    s.put('screens over a desk', [(big_screen(), 'gear')], AGAINST, both)
    for n, tones in (('blue', 'cbB'), ('green', 'ynB')):
        s.put('tube of %s light' % n, [(machine_tube(*tones), 'gear')], AGAINST, both)
    s.put('waking machine', [(waking_machine(), 'gear')], ('top', 'low', 'floor', 'open'), ['light'])
    s.put('fossil table', [(fossil_table(), 'oak')], free, ['light'])
    s.put('rough stones', [(stones(), 'oak')], ('open',), ['light'])
    s.put('meteorite', [(meteorite(), 'gear')], free, ['light'])
    stone, car = rock_door()
    s.put('door that was a rock', [(stone, 'oak'), (car, 'gear')], AGAINST, ['clean'], [[1] * 4, [1] * 4, [1, 1, 0, 1]], door=(2, 2), behaviour={(2, 2): STAIR})
    s.put('three balls on a table', [(ball_table(), 'gear')], free, ['clean'])
    s.put('map of the stones', [(stone_map(), 'gear')], ('top', 'low'), ['clean'])
    return s, 'drawn here: walls, floors, glass, tubes, machines, pictures, the garden; furniture from Hoenn\'s Lab and Facility'
