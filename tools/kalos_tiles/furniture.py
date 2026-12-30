"""What stands in Kalos's rooms, drawn for any floor: hearth, tables with a cloth, sofa, cups behind glass, crates, bottles, a stand of balls.

What stands against a wall is three rows high: two of wall, one of floor.
"""
import math

from canvas import Canvas

# the palette 'oak': wood, plaster, a red cloth, and the few bright things
OAK_COLOURS = '414a6a ffffff f6eed5 ded5b4 e6bd83 c59462 946a41 62414a ee7b6a bd4a52 ffa44a ffe67b bdbdc5 8b8b94 313152'.split()
OAK = {c: i for i, c in enumerate(' K*wvlmdDrRoygGk')}
# the palette 'stonework': walls and floor of stone, fire, copper
STONE_COLOURS = '4a4a62 ffffff ded5c5 c5bdac a49c94 837b7b 625a62 b4ac9c 9c9483 7b736a ff8b39 ffe67b d5523a 313141 d58b52'.split()
STONEWORK = {c: i for i, c in enumerate(' K*abcdefhjFYRkC')}
# the palette 'salon': green striped paper, dark parquet, red cloth, gold
SALON_COLOURS = '4a3952 ffffff b4d5b4 a4c5a4 83ac8b e6bd83 c58b5a a46a4a 7b4a41 f68b83 d55a62 94394a ffe683 d5a441 f6eed5'.split()
SALON = {c: i for i, c in enumerate(' K*pPqlmdDstuyYw')}
# the palette 'gear': glass, metal, screens, bottles
GEAR_COLOURS = '414a6a ffffff dee6ee b4bdcd 7b839c ffe673 eeac39 b46a39 ee6262 b43952 62a4ee 395a9c bdeef6 73c56a 313152'.split()
GEAR = {c: i for i, c in enumerate(' K*wgGyYorRbBcnk')}


def planks(x, y, light='l', main='m', line='d', long=16, high=4):
    """boards that run from left to right"""
    row = y // high
    if y % high == high - 1:
        return line
    if (x + row % 2 * (long // 2) + row // 2 * 3) % long == 0:
        return line
    return light if y % high == 0 and (x * 3 + row * 5) % 7 < 4 else main


def parquet(x, y):
    """small boards in squares, by turns along and across"""
    a, u, v = x // 8 + y // 8, x % 8, y % 8
    if a % 2:
        u, v = v, u
    return 'D' if v == 7 else 'd' if v == 3 or u == 7 else 'm'


STONES = {32: [[0, 9, 20], [0, 14, 23], [0, 7, 19], [0, 12, 25]], 16: [[0, 9], [0, 5], [0, 11], [0, 7]]}


def rubble(x, y, letters='abcde', period=32):
    """a wall of rough stones, `period` wide and 32 high"""
    row, v, x = y % 32 // 8, y % 8, x % period
    cuts = STONES[period][row] + [period]
    k = max(i for i, c in enumerate(cuts[:-1]) if x >= c)
    u, w = x - cuts[k], cuts[k + 1] - cuts[k]
    if v == 7 or u == w - 1 or v in (0, 6) and u in (0, w - 2):
        return letters[4]
    tone = (row * 5 + k * 3) % 4
    if v == 0 or u == 0:
        return letters[0] if tone else letters[1]
    if v == 6 or u == w - 2:
        return letters[3] if tone != 3 else letters[2]
    return letters[2] if tone == 2 or (u * 7 + v * 5) % 13 == 0 else letters[1]


def window(c, x, y, w=12, h=12):
    c.box(x, y, x + w - 1, y + h - 1, 'K', 'c').box(x + 1, y + 1, x + w - 2, y + h - 2, '*')
    for i in range(3, w + h - 5):
        for t in (0, 1, 4):
            a, b = x + 1 + i + t - h // 2, y + h - 2 - i + h // 4
            if x + 1 < a < x + w - 2 and y + 1 < b < y + h - 2:
                c.dot(a, b, 'w')
    return c.v_line(x + w // 2, y + 1, y + h - 2, '*').h_line(x + 1, x + w - 2, y + h // 2, '*')


def cottage_window():
    """a window with a sill, one wide and two high; palette gear"""
    c = Canvas(16, 32, GEAR)
    window(c, 2, 9, 12, 14)
    return c.rect(0, 23, 15, 24, 'w').h_line(0, 15, 25, 'K')


def dormer():
    """a window in the slope of the roof, two wide and two high; palette gear"""
    c = Canvas(32, 32, GEAR)
    c.box(2, 4, 29, 28, 'K', 'o').h_line(3, 28, 5, 'Y')
    window(c, 6, 8, 20, 18)
    return c


def hearth():
    """an open fire under a stone mantel, three wide and three high; palette stonework"""
    c = Canvas(48, 48, STONEWORK)
    c.fill(lambda x, y: 8 <= x <= 39 and y < 12, lambda x, y: rubble(x + 5, y + 4, 'bcdee'))
    c.v_line(8, 0, 12, 'K').v_line(39, 0, 12, 'K')
    c.fill(lambda x, y: 3 <= x <= 44 and 16 <= y < 42, lambda x, y: rubble(x, y))
    c.box(1, 10, 46, 16, 'K', 'b').h_line(2, 45, 11, '*').h_line(2, 45, 12, 'a').h_line(2, 45, 15, 'd')
    c.v_line(3, 16, 42, 'K').v_line(44, 16, 42, 'K')
    for y in range(20, 42):                                     # the mouth
        r = 13 if y > 25 else 13 - (25 - y) * .55 * (1.4 if y < 22 else 1)
        for x in range(48):
            if abs(x - 23.5) <= r:
                c.dot(x, y, 'k')
            elif abs(x - 23.5) <= r + 1.6:
                c.dot(x, y, 'K')
    flame = ['      R      ', '     RFR     ', '  R  RFFR    ', '  RR FFYFR R ', ' RFFRFYYFFRR ', ' RFYFFY*YFFFR', 'RFFYYY**YYFFR', 'RFYY*****YYFR', ' FFYYYYYYYFF ']
    c.art(17, 28, flame)
    c.art(14, 36, ['    CCCCCCCCCCC     ', ' KCCCCCCCCCCCCCCCCK ', 'K*CKCCRCCCCRCCCK*CK ', ' KKKKKKKKKKKKKKKKK  '])
    c.box(4, 42, 43, 46, 'K', 'c').h_line(5, 42, 43, 'a')
    return c


def copper_pans():
    """pans on a rail, three wide and one high; palette stonework"""
    c = Canvas(48, 16, STONEWORK)
    c.h_line(1, 46, 2, 'K').h_line(1, 46, 1, 'e')
    for x, r in ((8, 4.2), (20, 3.8), (31, 3.3), (41, 2.6)):
        cy = 4 + round(r) + 3
        c.v_line(x, 2, cy - 2, 'K')
        for b in range(-6, 7):
            for a in range(-6, 7):
                d = math.hypot(a, b)
                if d <= r + .4:
                    c.dot(x + a, cy + b, 'K' if d > r - .6 else 'Y' if a + b < -r * .9 else 'C' if a + b < r * .8 else 'R')
    return c


def round_table():
    """a round table under a red checked cloth with bread and a cup, two wide and two high; palette oak"""
    c = Canvas(32, 32, OAK)
    c.rect(14, 25, 18, 29, 'd').box(10, 28, 22, 30, 'K', 'd')
    for y in range(1, 28):
        for x in range(32):
            top = math.hypot((x - 15.5) / 14.9, (y - 11) / 10)
            low = abs(x - 15.5) <= 14.6 * math.sqrt(max(0, 1 - (max(0, y - 11) / 26) ** 2)) and 11 <= y <= 21 + 3 * math.sqrt(max(0, 1 - ((x - 15.5) / 15) ** 2)) + (x % 6 < 3)
            if top <= 1:
                a, b = x // 3 % 2, y // 3 % 2
                c.dot(x, y, 'w' if a + b == 0 else 'r' if a + b == 1 else 'R')
            elif low:
                c.dot(x, y, ('R' if x // 3 % 2 else 'v'))
    c.outline('K')
    c.art(9, 6, ['  KKKKK  ', ' KooolmK ', 'KolololmK', 'KmmmmmmdK', ' KKKKKKK '])
    return c.art(20, 11, [' KKK ', 'K*wKK', 'K*w K', ' KKK '])


def long_table():
    """a long table with a white runner, four wide and two high; palette oak"""
    c = Canvas(64, 32, OAK)
    for x in (4, 55):
        c.box(x, 20, x + 4, 30, 'K', 'd').v_line(x + 1, 20, 29, 'm')
    c.fill(lambda x, y: 1 <= x <= 62 and 3 <= y <= 20, lambda x, y: planks(x, y - 3, 'l', 'l', 'm', 40, 6))
    c.rect(1, 18, 62, 22, 'm').h_line(1, 62, 18, 'l').box(1, 3, 62, 23, 'K')
    c.rect(24, 4, 39, 24, 'w').v_line(24, 4, 24, 'v').v_line(39, 4, 24, 'v').h_line(24, 39, 25, 'R').h_line(24, 39, 24, 'r')
    for y in range(6, 24, 4):
        c.dot(26, y, 'r').dot(37, y, 'r')
    for x in (12, 48):
        c.art(x - 5, 7, ['  KKKKKK  ', ' K******K ', 'K**wwww**K', 'K**wwww**K', ' K******K ', '  KKKKKK  '])
    c.art(27, 6, ['  KKKKKK  ', ' KooKrrRK ', 'KoyoKrrRRK', 'KKooKKRRKK', 'KvKKKKKKvK', ' KwvvvvvK ', '  KKKKKK  '])
    return c


def low_table():
    """a low table with a book and a cup, two wide and one high; palette oak"""
    c = Canvas(32, 16, OAK)
    c.box(3, 9, 5, 14, 'K', 'd').box(26, 9, 28, 14, 'K', 'd')
    c.rect(1, 1, 30, 11, 'l').h_line(2, 29, 4, 'm').h_line(1, 30, 9, 'm').h_line(1, 30, 10, 'd').box(1, 1, 30, 11, 'K')
    return c.art(6, 2, ['KKKKKKKK', 'K*wKw*wK', 'K*vKv*vK', 'KKKKKKKK']).art(20, 2, [' KKK ', 'K*wKK', 'K*w K', ' KKK '])


def sofa(w=3):
    """a red sofa that faces the room, two high; palette salon"""
    c = Canvas(w * 16, 32, SALON)
    r = w * 16 - 1
    c.box(3, 2, r - 3, 18, 'K', 't').h_line(4, r - 4, 3, 's').h_line(4, r - 4, 4, 's')
    seats = w - 1
    for k in range(seats):
        a = 6 + k * (r - 12) // seats
        b = 6 + (k + 1) * (r - 12) // seats
        c.v_line(b, 4, 14, 'u') if k < seats - 1 else None
        c.dot((a + b) // 2, 8, 'y')
        c.box(a, 14, b, 21, 'K', 's').h_line(a + 1, b - 1, 20, 't')
    c.rect(4, 22, r - 4, 26, 't').h_line(4, r - 4, 22, 'u').h_line(4, r - 4, 26, 'u').box(3, 21, r - 3, 27, 'K')
    for x in (0, r - 7):
        c.box(x, 9, x + 7, 27, 'K', 't').rect(x + 1, 10, x + 6, 12, 's').v_line(x + 6, 13, 26, 'u')
        c.rect(x + 2, 28, x + 4, 29, 'D')
    return c


def armchair():
    """a red armchair, two wide and two high; palette salon"""
    c = Canvas(32, 32, SALON)
    c.box(6, 2, 25, 18, 'K', 't').rect(7, 3, 24, 4, 's').dot(15, 8, 'y').dot(16, 8, 'y')
    c.box(8, 15, 23, 22, 'K', 's').h_line(9, 22, 21, 't').box(6, 22, 25, 27, 'K', 't').h_line(7, 24, 26, 'u')
    for x in (2, 23):
        c.box(x, 10, x + 6, 27, 'K', 't').rect(x + 1, 11, x + 5, 12, 's').v_line(x + 5, 13, 26, 'u').rect(x + 2, 28, x + 4, 29, 'D')
    return c


def cup(c, x, y):
    c.art(x, y, [' KKKKKKK ', 'KKy*yYYKK', 'K KyyYK K', ' KKyYYKK ', '   KYK   ', '  KyYYK  ', '  KKKKK  '])
    return c


def trophy_case():
    """racing cups behind glass, two wide and three high; palette gear"""
    c = Canvas(32, 48, GEAR)
    c.box(1, 5, 30, 42, 'K', 'o').h_line(2, 29, 6, 'Y').h_line(2, 29, 7, 'Y')
    c.box(3, 9, 28, 32, 'K', 'B')
    for y in (20,):
        c.rect(4, y, 27, y + 1, 'Y').h_line(4, 27, y + 2, 'o')
    cup(c, 5, 12)
    cup(c, 17, 12)
    c.art(5, 24, ['KKKKKKK', 'K*rrrRK', ' KrRRK ', '  KKK  ', ' KyYK  ', 'KyyYYK ', ' KYYK  ', '  KK   '])
    cup(c, 16, 24)
    for i in range(6):
        c.dot(5 + i, 15 - i, 'c').dot(6 + i, 15 - i, 'c')
    c.box(3, 34, 15, 40, 'K', 'o').box(16, 34, 28, 40, 'K', 'o').h_line(4, 14, 35, 'Y').h_line(17, 27, 35, 'Y').dot(13, 37, 'y').dot(18, 37, 'y')
    return c


def television():
    """a big television on its low cupboard, two wide and three high; palette gear"""
    c = Canvas(32, 48, GEAR)
    c.box(0, 9, 31, 29, 'K', 'k').h_line(1, 30, 10, 'G').box(2, 12, 29, 27, 'k', 'B')
    c.rect(3, 13, 28, 20, 'b').rect(3, 21, 28, 26, 'n').fill(lambda x, y: math.hypot((x - 21) / 4, (y - 17) / 2.4) <= 1, '*').rect(6, 19, 12, 24, 'r').rect(8, 17, 10, 19, 'y')
    c.rect(12, 30, 19, 31, 'K')
    c.box(1, 32, 30, 44, 'K', 'o').h_line(2, 29, 33, 'Y').h_line(2, 29, 34, 'Y')
    return c.box(4, 36, 17, 41, 'K', 'w').h_line(5, 16, 39, 'g').rect(20, 36, 27, 41, 'B').box(20, 36, 27, 41, 'K')


def console():
    """a game console with its pad on the floor, one tile; palette gear"""
    c = Canvas(16, 16, GEAR)
    c.box(2, 3, 13, 9, 'K', 'w').h_line(3, 12, 8, 'g').h_line(4, 9, 5, 'G').dot(11, 6, 'r')
    return c.art(4, 10, ['  K     ', ' KKKKKK ', 'KGwGGrGK', ' KKKKKK '])


def crate(c, x, y, label='r'):
    c.box(x, y, x + 15, y + 15, 'K', 'l').rect(x + 1, y + 6, x + 14, y + 14, 'm').h_line(x + 1, x + 14, y + 5, 'd').h_line(x + 1, x + 14, y + 10, 'd')
    c.v_line(x + 2, y + 6, y + 14, 'd').v_line(x + 13, y + 6, y + 14, 'd').rect(x + 6, y + 1, x + 9, y + 4, 'w').rect(x + 6, y + 7, x + 9, y + 9, label)
    return c


def crates():
    """three moving boxes, two wide and two high; palette oak"""
    c = Canvas(32, 32, OAK)
    crate(c, 0, 15, 'r')
    crate(c, 16, 15, 'o')
    return crate(c, 7, 1, 'w')


def desk():
    """a desk with a computer, two wide and two high; palette gear"""
    c = Canvas(32, 32, GEAR)
    c.box(1, 16, 30, 21, 'K', 'Y').h_line(2, 29, 17, 'y').box(2, 21, 11, 30, 'K', 'o').h_line(3, 10, 25, 'K').dot(6, 23, 'y').dot(6, 28, 'y').box(26, 21, 29, 30, 'K', 'o')
    c.box(8, 1, 24, 14, 'K', 'w').box(10, 3, 22, 11, 'G', 'B').h_line(12, 18, 5, 'c').h_line(12, 20, 7, 'n').h_line(12, 16, 9, 'c').rect(14, 15, 18, 15, 'K')
    return c.box(10, 17, 22, 19, 'G', 'w')


def healing_machine():
    """a healing machine on its trolley, two wide and three high; palette gear"""
    c = Canvas(32, 48, GEAR)
    c.box(3, 6, 28, 18, 'K', 'w').box(5, 8, 26, 16, 'G', 'B').art(7, 9, ['      c         ', '     cc         ', 'cccc c c ccccccc', '    c  cc       ', '       c        '])
    c.box(1, 18, 30, 30, 'K', 'g').rect(2, 19, 29, 20, '*')
    for k in range(3):
        for j in range(2):
            c.art(4 + k * 9, 20 + j * 5, [' KKKK ', 'K*rrRK', 'KKKKKK', 'K*wwgK', ' KKKK '])
    c.box(2, 30, 29, 42, 'K', 'w').h_line(3, 28, 31, '*').h_line(3, 28, 41, 'g').rect(12, 33, 19, 40, '*')
    return c.rect(15, 34, 16, 39, 'r').rect(13, 36, 18, 37, 'r').rect(4, 43, 6, 45, 'K').rect(25, 43, 27, 45, 'K')


def bottle_rack():
    """rows of coloured bottles, two wide and three high; palette gear"""
    c = Canvas(32, 48, GEAR)
    c.box(1, 2, 30, 43, 'K', 'o').h_line(2, 29, 3, 'Y').rect(3, 5, 28, 41, 'k')
    for j, y in enumerate((6, 18, 30)):
        for k in range(5):
            a, b = (('r', 'R'), ('n', 'B'), ('b', 'B'), ('y', 'Y'), ('c', 'b'))[(k + j * 2) % 5]
            c.art(4 + k * 5, y + 2, [' ** ', ' xx ', 'x*xX', 'xxxX', 'xxXX', 'xXXX'], {'x': a, 'X': b})
        c.rect(3, y + 8, 28, y + 9, 'Y').h_line(3, 28, y + 10, 'o')
    return c


def ball(c, x, y, top='r', low='R'):
    return c.art(x, y, ['  KKKK  ', ' K*xxXK ', 'K*xxxXXK', 'KxxKKXXK', 'KKK**KKK', 'K*wKKwgK', ' KwwwgK ', '  KKKK  '], {'x': top, 'X': low})


def ball_pyramid():
    """a pyramid of balls on a round stand, three wide and three high; palette gear"""
    c = Canvas(48, 48, GEAR)
    for y in range(30, 46):
        for x in range(48):
            if math.hypot((x - 23.5) / 22.5, (y - 34) / 5.5) <= 1 or (34 <= y and math.hypot((x - 23.5) / 22.5, (y - 40) / 5.5) <= 1) or (34 <= y <= 40 and abs(x - 23.5) <= 22.5):
                c.dot(x, y, 'w' if math.hypot((x - 23.5) / 22.5, (y - 34) / 5.5) <= 1 else 'b' if x % 8 < 4 else 'B')
    c.outline('K')
    for x, y, k in ((5, 28, 0), (14, 30, 1), (24, 30, 0), (33, 28, 2), (10, 22, 1), (19, 23, 0), (28, 22, 0), (14, 15, 0), (24, 15, 2), (19, 7, 0)):
        ball(c, x, y, *(('r', 'R'), ('b', 'B'), ('y', 'Y'))[k])
    return c


def rack_of_goods():
    """shelves of goods behind a shop's counter, two wide and two high, on the wall; palette gear"""
    c = Canvas(32, 32, GEAR)
    c.box(1, 4, 30, 29, 'K', 'g').rect(3, 6, 28, 28, 'k')
    for k, x in enumerate((4, 13, 21)):
        ball(c, x, 7, *(('r', 'R'), ('b', 'B'), ('r', 'R'))[k])
    c.rect(3, 15, 28, 16, 'w').h_line(3, 28, 17, 'G')
    for k in range(5):
        a, b = (('b', 'B'), ('y', 'Y'), ('r', 'R'), ('n', 'B'), ('c', 'b'))[k]
        c.art(4 + k * 5, 20, [' ** ', ' xx ', 'x*xX', 'xxxX', 'xxXX', 'xXXX'], {'x': a, 'X': b})
    return c.rect(3, 26, 28, 27, 'w').h_line(3, 28, 28, 'G')


def curtain():
    """a fitting room's curtain on its rail, one wide and three high; palette gear"""
    c = Canvas(16, 48, GEAR)
    c.rect(0, 5, 15, 6, 'Y').h_line(0, 15, 4, 'K').h_line(0, 15, 7, 'K')
    for y in range(8, 40):
        for x in range(1, 15):
            k = (x + (y > 30) * (x // 5)) % 5
            c.dot(x, y, 'K' if x in (1, 14) else 'R' if k in (0, 4) else 'r')
    c.h_line(1, 14, 38, 'y').h_line(1, 14, 39, 'K')
    return c


def painting():
    """a landscape in a gold frame, two wide and one high; palette gear"""
    c = Canvas(32, 16, GEAR)
    c.box(3, 1, 28, 14, 'K', 'Y').box(4, 2, 27, 13, 'y').rect(6, 4, 25, 8, 'c').rect(6, 9, 25, 11, 'n')
    return c.fill(lambda x, y: abs(x - 13) < (y - 3) * 1.2 and 4 <= y <= 9, 'b').fill(lambda x, y: abs(x - 21) < (y - 5) * 1.3 and 6 <= y <= 9, 'B').box(5, 3, 26, 12, 'o')
