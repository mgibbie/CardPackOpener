"""The outskirts of Hau'oli: the Trainers' School with its court, graves, and the works on a building plot."""
import math

from canvas import Canvas
from parts import eave, hip_roof

SLATE = '2c2c44 a0aac4 7480a4 545e84 3c4266 f8f0dc e4d4b8 bca88c 847468 b4e8f4 54a0c8 b47c4c 744c44 ffffff dc4c4c'.split()
GRAVE = '33363e eef0ec d2d6d2 aeb6b4 88928f 646e70 a4c07c 6c9458 44684c f4f4f8 f4a0b4 d06080 f8dc78 e8e4f4 545c60'.split()
GRAVES = dict(zip('KabcdeLlD*pPyvE', range(1, 16)))
WORKS = '34323c ffe07c f4b838 c88028 885434 e8ecf0 bcc4d0 8c94a4 5c6478 b4e4f4 58a0c8 e8c080 b48454 ffffff e8604c'.split()

PANE = ['KKKKKKKKKKKKKK', 'K************K', 'K*GGGGKGGGGG*K', 'K*GggGKGggGG*K', 'K*GgGGKGgGGG*K', 'K*GGGGKGGGGG*K', 'K*GGGGKGGGGG*K', 'K*KKKKKKKKKK*K', 'K*GggGKGggGG*K', 'K*GGGGKGGGGG*K', 'K************K', 'KKKKKKKKKKKKKK']
ENTRY = ['KKKKKKKKKKKKKKKK', 'K**************K', 'K*KKKKKKKKKKKK*K', 'K*KGGGGKKGGGGK*K', 'K*KGggGKKGggGK*K', 'K*KGgGGKKGgGGK*K', 'K*KGGGGKKGGGGK*K', 'K*KGGGGKKGGGGK*K', 'K*KGG*GKK*GGGK*K', 'K*KGG*GKK*GGGK*K', 'K*KGGGGKKGGGGK*K', 'K*KGGGGKKGGGGK*K', 'K*KGGGGKKGGGGK*K',
         'K*KtttTKKtttTK*K', 'K*KtttTKKtttTK*K', 'KKKKKKKKKKKKKKKK']


def school():
    """the Trainers' School: two floors under a long dark roof, a bell in the middle, ten wide and seven high"""
    c = Canvas(160, 112)
    hip_roof(c, 0, 22, 159, 56, 14)
    y = eave(c, 0, 159, 56)
    c.rect(3, y, 156, 111, 'w')
    c.rect(150, y, 156, 111, 'W').rect(3, y, 156, y + 2, 'v').box(3, y, 156, 111, 'K').rect(4, 105, 155, 110, 'v').h_line(4, 155, 104, 'V')
    c.rect(4, 82, 155, 84, 'e').h_line(4, 155, 85, 'V')
    for x in (6, 22, 38, 108, 124, 140):
        c.art(x, 65, PANE).art(x, 88, PANE)
    # the middle comes forward under a gable of its own
    for yy in range(8, 38):
        k = round((yy - 8) * 1.05)
        a, b = 79 - k, 80 + k
        for x in range(a, b + 1):
            c.dot(x, yy, 'K' if x in (a, b) else 'r' if x < a + 4 else 'Q' if x > b - 4 else 'w')
    c.fill(lambda x, y: True, lambda x, y: 'w' if x < 102 else 'W', (52, 38, 107, 111)).v_line(52, 36, 111, 'K').v_line(107, 36, 111, 'K').h_line(52, 107, 111, 'K')
    for n in range(100):
        a = n * math.pi / 50
        for r, v in ((9, 'K'), (8, 't'), (7, 'K')):
            c.dot(round(79.5 + r * math.cos(a)), round(34 + r * math.sin(a)), v)
    c.fill(lambda x, y: (x - 79.5) ** 2 + (y - 34) ** 2 < 42, '*', (70, 26, 90, 42)).v_line(79, 30, 34, 'K').h_line(79, 83, 34, 'K')
    c.box(52, 50, 107, 54, 'K', 'e').h_line(53, 106, 53, 'q')
    for x in (57, 73, 89):
        c.art(x, 60, PANE)
    c.box(50, 80, 109, 86, 'K', 'R').h_line(51, 108, 81, 'r').h_line(51, 108, 85, 'Q').h_line(53, 106, 87, 'v').h_line(53, 106, 88, 'v')
    for x in (55, 102):
        c.box(x - 1, 86, x + 3, 111, 'K', '*').v_line(x + 2, 87, 110, 'v')
    c.art(64, 95, ENTRY).art(80, 95, ENTRY)
    c.box(66, 1, 93, 10, 'K', 0)                          # nothing behind: the bell's little house
    for yy in range(2, 10):
        c.rect(66, yy, 93, yy, 0)
    c.rect(66, 1, 93, 1, 0).rect(66, 10, 78, 10, 0).rect(81, 10, 93, 10, 0)
    return c


def court():
    """a battle court of yellow clay with its lines, eight by six; all of it is walked on"""
    c = Canvas(128, 96)
    c.fill(lambda x, y: True, lambda x, y: 't', (0, 0, 127, 95)).box(0, 0, 127, 95, 'T')
    for n in range(256):                                    # trodden grass along its rim, no ruled edge
        for x, y, far in ((n, 0, 1), (n, 95, -1), (0, n, 0), (127, n, 0)):
            k = (0, 1, 2, 2, 1, 0, 1, 3, 2, 1, 0, 0, 1, 2, 1, 0)[(n + n // 16 * 5) % 16]
            for d in range(k + 1):
                px, py = (x, y + far * d) if far else (x + (d if x == 0 else -d), y)
                if px < 128 and py < 96:
                    c.dot(px, py, 'T' if d == k else 0)
    c.box(3, 3, 124, 92, 't').box(8, 8, 119, 87, '*').box(9, 9, 118, 86, '*')
    c.rect(63, 8, 64, 87, '*')
    for n in range(240):
        a = n * math.pi / 120
        for r in (17, 18):
            c.dot(round(63.5 + r * math.cos(a)), round(47.5 + r * math.sin(a)), '*')
    for x in (9, 101):
        c.box(x, 30, x + 17, 65, '*').box(x + 1, 31, x + 16, 64, '*')
    return c


def red_gate():
    """the school's red gate: two posts with lanterns and a beam, four wide and three high"""
    c = Canvas(64, 48)
    for x in (2, 53):
        c.box(x, 8, x + 8, 47, 'K', 'e').v_line(x + 1, 9, 46, '*').box(x - 1, 41, x + 9, 47, 'K', 'v').box(x + 1, 3, x + 7, 8, 'K', '*')
    c.box(0, 12, 63, 18, 'K', 'e').h_line(1, 62, 13, '*').h_line(1, 62, 17, 'T').box(8, 22, 55, 25, 'K', 'e')
    return c.box(25, 10, 38, 26, 'K', '*').box(28, 13, 35, 23, 'e').rect(31, 14, 32, 22, 'e')


def incinerator():
    """an oven of bricks for leaves and paper, two wide and three high"""
    c = Canvas(32, 48)
    c.fill(lambda x, y: True, lambda x, y: 'V' if y % 4 == 3 or (x + y // 4 % 2 * 4) % 8 == 7 else 't', (3, 22, 28, 46)).box(3, 22, 28, 46, 'K')
    c.box(1, 19, 30, 23, 'K', 'v').h_line(2, 29, 20, 'w').box(17, 3, 25, 20, 'K', 'v').v_line(18, 4, 19, 'w').box(15, 1, 27, 5, 'K', 'R').h_line(16, 26, 2, 'r')
    c.box(8, 29, 23, 43, 'K', 'q').h_line(9, 22, 30, 'R').box(18, 35, 20, 37, 'K', '*')
    for y in (33, 36, 39):
        c.h_line(10, 15, y, 'K')
    return c


def bike_shed():
    """four BICYCLES' worth of rack under a low roof, three wide and two high"""
    c = Canvas(48, 32)
    for x in (3, 42):
        c.rect(x, 8, x + 2, 29, 'K').v_line(x + 1, 9, 28, 'v')
    c.h_line(6, 41, 27, 'K').h_line(6, 41, 28, 'v')
    for x, col in ((8, 'e'), (19, 'g'), (30, 'e')):
        for cx in (x + 2, x + 8):
            for n in range(16):
                a = n * math.pi / 8
                c.dot(round(cx + 2.4 * math.cos(a)), round(25 + 2.4 * math.sin(a)), 'K')
        c.h_line(x + 2, x + 7, 20, col).dot(x + 3, 21, col).dot(x + 4, 22, col).dot(x + 5, 23, col).dot(x + 7, 21, col).dot(x + 6, 22, col).dot(x + 8, 23, col).dot(x + 2, 22, col).dot(x + 2, 18, 'K').dot(x + 1, 18, 'K').dot(x + 3, 18, 'K').dot(x + 7, 18, 'K').dot(x + 8, 18, 'K').dot(x + 2, 19, 'K').dot(x + 7, 19, 'K')
    return c.box(0, 4, 47, 11, 'K', 'R').h_line(1, 46, 5, 'r').h_line(1, 46, 6, 'r').h_line(1, 46, 10, 'Q')


def grave(kind=0):
    """a gravestone, one wide and two high: round, square, or an island stone with a wreath of flowers"""
    c = Canvas(16, 32, GRAVES)
    c.box(1, 25, 14, 30, 'K', 'c').h_line(2, 13, 26, 'a').h_line(2, 13, 29, 'd')
    top = (11, 9, 13)[kind]
    c.fill(lambda x, y: kind != 0 or y > top + 4 or (x - 7.5) ** 2 + (y - top - 4.5) ** 2 < 21, lambda x, y: 'a' if x < 5 else 'b' if x < 11 else 'd', (3, top, 12, 25)).outline('K')
    c.h_line(3, 12, 25, 'K')
    for y in (17, 19, 21):
        c.h_line(6, 9 if y < 21 else 8, y, 'd')
    if kind == 1:
        c.box(2, 8, 13, 11, 'K', 'c').h_line(3, 12, 9, 'a')
    if kind == 2:
        for x, y in ((4, 21), (8, 22), (11, 20)):
            c.box(x - 1, y - 1, x + 1, y + 1, 'p').dot(x, y, 'y').dot(x + 1, y + 1, 'P')
    for x, y in ((3, 23), (4, 24), (10, 24), (11, 23), (12, 24)):
        c.dot(x, y, 'l')
    return c


def tomb():
    """the oldest stone of the cemetery, two wide and three high, moss on its shoulders"""
    c = Canvas(32, 48, GRAVES)
    c.box(0, 39, 31, 46, 'K', 'c').h_line(1, 30, 40, 'a').h_line(1, 30, 45, 'e').box(3, 33, 28, 39, 'K', 'b').h_line(4, 27, 34, 'a')
    c.fill(lambda x, y: y > 14 or (x - 15.5) ** 2 + (y - 14.5) ** 2 < 100, lambda x, y: 'a' if x < 9 else 'b' if x < 21 else 'c' if x < 24 else 'd', (6, 4, 25, 33)).outline('K')
    c.h_line(6, 25, 33, 'K').box(10, 13, 21, 27, 'd', 'c')
    for y in (16, 19, 22, 25):
        c.h_line(12, 19 if y < 25 else 16, y, 'e')
    for x, y, n in ((8, 6, 4), (6, 9, 3), (7, 8, 5), (20, 31, 5), (22, 30, 3), (4, 38, 6), (20, 44, 7)):
        c.h_line(x, x + n, y, 'l').h_line(x, x + n - 2, y - 1, 'L')
    return c


def flower_vase():
    c = Canvas(16, 16, GRAVES)
    c.box(5, 9, 10, 14, 'K', 'b').v_line(6, 10, 13, 'a').v_line(9, 10, 13, 'd')
    for x, y, v in ((4, 5, 'p'), (8, 3, '*'), (11, 6, 'y')):
        c.rect(x - 1, y - 1, x + 1, y + 1, v).dot(x, y, 'P' if v != 'y' else '*').v_line(x, y + 2, 8, 'l')
    return c


def old_wall(near):
    """a low wall of field stones with moss on it"""
    c = Canvas(16, 16, GRAVES)
    n, e, s, w = near & 1, near & 2, near & 4, near & 8
    if n or s:
        c.box(3, 0 if n else 2, 12, 15, 'K', 'b')
        for y in range(1 if n else 3, 15):
            c.dot(4, y, 'a').dot(11, y, 'd')
        for y in (4, 9, 14):
            c.h_line(4, 11, y, 'd')
        for y in ((1, 6, 11)):
            c.dot(4, y, 'L').dot(5, y, 'l')
    if e or w or not (n or s):
        a, b = 0 if w else 2, 15 if e else 13
        c.rect(a, 2, b, 14, 'c').h_line(a, b, 2, 'K').h_line(a, b, 14, 'K').h_line(a, b, 3, 'a').h_line(a, b, 4, 'b').h_line(a, b, 5, 'b').h_line(a, b, 6, 'e').h_line(a, b, 10, 'e').h_line(a, b, 13, 'd')
        for x in range(a, b + 1):
            if x % 8 == 3:
                c.v_line(x, 7, 9, 'e')
            if x % 8 == 7:
                c.v_line(x, 11, 13, 'e')
            if x % 16 in (4, 5, 6, 12):
                c.dot(x, 3, 'L').dot(x, 4, 'l')
        if not w:
            c.v_line(a, 2, 14, 'K')
        if not e:
            c.v_line(b, 2, 14, 'K')
    return c


def scaffold():
    """a house going up: bare floors behind poles and planks, five wide and five high"""
    c = Canvas(80, 80)
    c.fill(lambda x, y: True, lambda x, y: 'V' if y % 5 == 4 or (x + y // 5 % 2 * 5) % 10 == 9 else 'W', (6, 26, 73, 78)).box(6, 26, 73, 78, 'K')
    for x, y in ((14, 32), (34, 32), (54, 32), (14, 58), (54, 58)):
        c.box(x, y, x + 11, y + 13, 'K', 'K').h_line(x + 1, x + 10, y + 1, 'V').h_line(x - 1, x + 12, y + 14, 'w')
    c.box(33, 56, 46, 78, 'K', 'K')
    for y in (24, 50):
        c.box(0, y, 79, y + 4, 'K', 't').h_line(1, 78, y + 1, 'w')
    for x in (2, 26, 51, 75):
        c.rect(x, 6, x + 2, 79, 'K').v_line(x + 1, 7, 78, 'v')
    for k in range(24):
        c.dot(4 + k, 49 - k, 'V').dot(5 + k, 49 - k, 'K').dot(53 + k * 22 // 23, 26 + k, 'V').dot(54 + k * 22 // 23, 26 + k, 'K')
    c.box(0, 12, 79, 15, 'K', 'v').h_line(1, 78, 13, 'w')
    for x in (60, 66):
        c.v_line(x, 50, 79, 'K').v_line(x + 1, 50, 79, 't')
    for y in range(56, 79, 4):
        c.h_line(61, 66, y, 't').h_line(61, 66, y + 1, 'K')
    return c


def digger():
    """a yellow digger, four wide and three high"""
    c = Canvas(64, 48)
    c.box(17, 35, 58, 45, 'K', 'q').box(19, 37, 56, 43, 'K', 'V')
    for x in range(22, 56, 7):
        c.box(x, 38, x + 4, 42, 'K', 'v')
    c.box(24, 21, 60, 34, 'K', 'R').h_line(25, 59, 22, 'r').h_line(25, 59, 23, 'r').h_line(25, 59, 33, 'q').box(46, 25, 57, 31, 'K', 'q')
    c.box(26, 7, 43, 27, 'K', 'R').h_line(27, 42, 8, 'r').box(28, 10, 41, 20, 'K', 'G').rect(29, 11, 33, 15, 'g').h_line(27, 42, 26, 'q')
    for k in range(17):                                     # the arm, up and over
        c.rect(25 - k, 24 - k, 25 - k, 29 - k, 'R').dot(25 - k, 24 - k, 'K').dot(25 - k, 25 - k, 'r').dot(25 - k, 29 - k, 'K')
    c.rect(5, 9, 9, 30, 'R').v_line(5, 9, 30, 'r').v_line(4, 9, 30, 'K').v_line(10, 13, 30, 'K').h_line(5, 9, 8, 'K').h_line(5, 9, 31, 'K')
    c.box(2, 31, 14, 41, 'K', 'v').h_line(3, 13, 32, 'w').h_line(3, 13, 40, 'V')
    for x in (3, 7, 11):
        c.rect(x, 42, x + 1, 43, 'K')
    return c


def cone():
    c = Canvas(16, 16)
    for y in range(2, 13):
        k = (y - 1) // 3
        c.h_line(7 - k, 8 + k, y, '*' if y in (6, 7) else 'e').dot(6 - k, y, 'K').dot(9 + k, y, 'K')
    return c.h_line(7, 8, 1, 'K').box(2, 12, 13, 14, 'K', 'e')


def barrier(near):
    """boards striped yellow and black on trestles"""
    c = Canvas(16, 16)
    n, e, s, w = near & 1, near & 2, near & 4, near & 8
    if n or s:
        c.rect(5, 0 if n else 3, 10, 14, 'R').v_line(5, 0 if n else 3, 14, 'K').v_line(10, 0 if n else 3, 14, 'K')
        for y in range(0 if n else 4, 14):
            if y % 8 < 4:
                c.h_line(6, 9, y, 'V')
        if not s:
            c.h_line(5, 10, 14, 'K')
    if e or w or not (n or s):
        a, b = 0 if w else 2, 15 if e else 13
        for x in range(a, b + 1):
            for y in range(4, 9):
                c.dot(x, y, 'V' if (x + y) % 8 < 4 else 'R')
        c.h_line(a, b, 3, 'K').h_line(a, b, 9, 'K')
        if not w:
            c.v_line(a, 3, 9, 'K')
        if not e:
            c.v_line(b, 3, 9, 'K')
        for x in (4, 11):
            c.rect(x, 10, x, 14, 'K').v_line(x + 1, 10, 14, 'v')
    return c


def pipes():
    """a stack of concrete pipes, three wide and two high"""
    c = Canvas(48, 32)
    for cx, cy in ((8, 23), (23, 23), (38, 23), (15.5, 10), (30.5, 10)):
        c.fill(lambda x, y: (x - cx) ** 2 + (y - cy) ** 2 < 58, lambda x, y: 'K' if (x - cx) ** 2 + (y - cy) ** 2 >= 45 else 'V' if (x - cx) ** 2 + (y - cy) ** 2 < 14 else 'K' if (x - cx) ** 2 + (y - cy) ** 2 < 19 else 'w' if x + y < cx + cy - 3 else 'W' if x + y < cx + cy + 4 else 'v')
    return c


def heap():
    """a heap of sand with a spade in it, two wide"""
    c = Canvas(32, 16)
    for x in range(1, 31):
        top = 14 - round(10 * math.sin((x - .5) / 30.5 * math.pi))
        for y in range(top, 15):
            c.dot(x, y, 'K' if y in (top, 14) else 't' if (x * 3 + y * 5) % 11 and x < 20 else 'T')
    return c.v_line(20, 0, 7, 'K').v_line(21, 0, 7, 'v').h_line(19, 22, 0, 'K')
