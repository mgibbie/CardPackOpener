"""GalarStudy: rooms full of books. Bookcases that reach the ceiling, a ladder, a desk under its papers with room for a dog below, a tea
table, a stove with a kettle, picture books of a king: SONIA's laboratory, the professor's house by the lake, the mayor's in the snow."""
import math

import furniture as f
from galar_inside import WAY, books, cut, dark, doorway, ellipse, flight, hall, line, oval, paper, planks, polygon, rug

ROOM = 'K 4a3440 * fff8e8 a f6e6c4 b ead2a2 c d2b282 l dca66c m c48c54 n b07848 o 845038 p 5c3830 r c05850 R 8c3840 Y e8bc58 g 6c9460 G 48684c'
BOOKS = 'K 442c34 * fff4dc w e2ceaa l d8a05c m b07440 d 845034 D 4c2c30 y f8d468 Y c48c38 r cc5448 R 88303c b 5484b8 B 385484 g 609860 G 386048'
THINGS = 'K 4a3440 * ffffff w f2ead8 v cfc2b0 l e0a868 m b87c48 d 8c5434 D 5e3830 r d8645c R 983c48 y f6d068 c a4dcec C 4c80a8 g 7cb468 G 44784c'
BINDINGS = [('r', 'R'), ('b', 'B'), ('g', 'G'), ('m', 'd'), ('w', 'l'), ('R', 'D'), ('B', 'D')]


def wall_top(x, y):
    """a beam along the ceiling, then paper"""
    if y < 7:
        return 'K' if y in (0, 6) else 'm' if y == 1 else 'n' if y < 4 else 'o'
    return 'c' if y < 9 else stripes(x, y)


def stripes(x, y):
    u = x % 8
    return 'b' if u in (0, 1) else 'Y' if (x, y % 16) in ((4, 11), (5, 10), (12, 3), (13, 2)) else 'a'


def wall_low(x, y):
    """the wooden panels at the foot of the wall"""
    if y < 3:
        return ('K', 'l', 'n')[y]
    if y > 12:
        return 'opK'[y - 13]
    u = x % 8
    return 'p' if u == 7 else 'l' if u == 0 else 'n' if y in (4, 11) and 1 < u < 6 or u == 5 and 4 < y < 11 else 'm'


def case(s, seed, extra=None, w=2):
    """a bookcase from floor to ceiling: four high, four shelves and drawers"""
    c = s.paper(w, 4, 'books')
    e = w * 16 - 1
    c.box(0, 0, e, 63, 'K', 'm').rect(1, 1, e - 1, 3, 'l').h_line(1, e - 1, 5, 'd').h_line(1, e - 1, 6, 'K')
    for k in range(4):
        y = 7 + k * 12
        books(c, 3, e - 3, y + 9, 10, seed * 7 + k, BINDINGS, 'D')
        c.h_line(1, e - 1, y + 10, 'l').h_line(1, e - 1, y + 11, 'd')
        if extra:
            extra(c, k, y)
    c.v_line(1, 7, 54, 'l').v_line(2, 7, 54, 'd').v_line(e - 1, 7, 54, 'd').v_line(e - 2, 7, 54, 'm')
    for x in range(1, e, 15):
        c.box(x, 55, min(e - 1, x + 14), 60, 'd', 'm').h_line(x + 1, min(e - 2, x + 13), 56, 'l').dot(x + 7, 58, 'y').dot(x + 7, 59, 'Y')
    return c.rect(1, 61, e - 1, 62, 'D')


def low_case(s):
    """a bookcase in the middle of the room, 2 x 3"""
    c = s.paper(2, 3, 'books')
    c.box(0, 1, 31, 46, 'K', 'm').rect(1, 2, 30, 5, 'l').h_line(1, 30, 5, 'm').h_line(1, 30, 6, 'K')
    for k in range(3):
        y = 7 + k * 12
        books(c, 3, 28, y + 9, 10, 90 + k, BINDINGS, 'D')
        c.h_line(1, 30, y + 10, 'l').h_line(1, 30, y + 11, 'd')
    c.v_line(1, 7, 44, 'l').v_line(2, 7, 44, 'd').v_line(30, 7, 44, 'd').v_line(29, 7, 44, 'm')
    return c.rect(1, 43, 30, 45, 'd')


def ladder(s):
    c = s.paper(2, 4, 'things')
    for y in range(9, 57, 8):                                          # rungs first, the rails over them
        c.rect(8, y, 23, y + 1, 'l').h_line(8, 23, y + 2, 'K')
    for x in (5, 23):
        c.box(x, 3, x + 3, 62, 'K', 'l').v_line(x + 2, 4, 61, 'm')
    return c.rect(4, 5, 9, 6, 'K').rect(22, 5, 27, 6, 'K')


def big_window(s):
    """four wide: the lake and its hills between curtains; two pictures"""
    c = s.paper(4, 3, 'gear')
    c.box(8, 8, 55, 39, 'K', 'Y')

    def view(x, y):
        hill = 25 + 3 * math.sin(x / 7) + (abs(x - 40) * .18)
        return '*' if oval(22, 14, 6, 2.4)(x, y) or oval(27, 16, 7, 2)(x, y) or oval(45, 12, 5, 2)(x, y) else 'c' if y < hill else 'n' if y < 31 else 'b' if y % 3 else 'c'
    c.fill(lambda x, y: 11 <= x <= 52 and 11 <= y <= 36, view)
    for x in (24, 37):
        c.rect(x, 11, x + 2, 36, 'Y').v_line(x + 2, 11, 36, 'o')
    c.rect(11, 21, 52, 22, 'Y').h_line(11, 52, 23, 'o').box(11, 11, 52, 36, 'K')
    c.box(16, 39, 47, 43, 'K', 'Y').h_line(17, 46, 40, 'y').h_line(17, 46, 42, 'o')
    d = s.paper(4, 3, 'things')
    d.rect(1, 4, 62, 5, 'l').h_line(1, 62, 3, 'K').h_line(1, 62, 6, 'K').rect(0, 2, 1, 7, 'K').rect(62, 2, 63, 7, 'K')
    for y in range(7, 45):
        w = 15 if y < 24 else 15 - (y - 23) if y < 29 else 9 + (y - 29) // 5
        for x in range(2, 3 + w):
            t = 'K' if x in (2, 2 + w) or y == 44 else 'y' if y in (28, 29) else 'R' if x % 4 == 2 else 'r'
            d.dot(x, y, t).dot(63 - x, y, t)
    return cut(d, c)


def desk(s):
    """four wide, three high: a writing desk under papers; between its drawers two free squares with a cushion, for the dog"""
    c = s.paper(4, 3, 'things')
    c.box(1, 11, 62, 30, 'K', 'l').h_line(2, 61, 12, 'y').h_line(2, 61, 29, 'm').rect(2, 31, 61, 34, 'd').h_line(2, 61, 31, 'm').h_line(1, 62, 35, 'K')
    for x in (1, 48):                                                   # drawers left and right
        c.box(x, 30, x + 14, 45, 'K', 'm').h_line(x + 1, x + 13, 31, 'm')
        for y in (32, 39):
            c.box(x + 2, y, x + 12, y + 5, 'd', 'l').rect(x + 6, y + 2, x + 8, y + 3, 'K')
    c.fill(lambda x, y: 16 <= x <= 47 and 36 <= y <= 47, 'D')
    c.fill(oval(31.5, 43, 13.5, 4.8), 'K').fill(oval(31.5, 43, 12.4, 3.8), 'R').fill(oval(31.5, 43.4, 9.4, 2.6), 'r').h_line(16, 47, 47, 'K')
    c.box(23, 2, 41, 16, 'K', 'v').box(25, 4, 39, 14, 'K', 'C').h_line(27, 33, 6, 'c').h_line(27, 36, 8, 'g').h_line(27, 31, 10, 'c').h_line(27, 35, 12, 'y')      # a laptop
    c.fill(lambda x, y: 17 <= y <= 21 and 22 - (y - 17) * .5 <= x <= 42 + (y - 17) * .5, 'v').fill(lambda x, y: 18 <= y <= 19 and 24 <= x <= 40 and x % 2, 'K').h_line(20, 44, 22, 'K')
    paper(c, 5, 15, 9, 11), paper(c, 11, 18, 9, 9, seed=1), paper(c, 24, 24, 10, 5, seed=2)
    for k, (a, b) in enumerate((('r', 'R'), ('g', 'G'), ('C', 'K'), ('y', 'm'))):               # a pile of books on the right
        c.box(47 + k % 2, 20 - k * 4, 59 - k % 3, 24 - k * 4, 'K', a).h_line(48 + k % 2, 58 - k % 3, 23 - k * 4, b).rect(57 - k % 3, 21 - k * 4, 58 - k % 3, 22 - k * 4, '*')
    c.art(6, 2, [' KKKKK  ', 'KyyyyyK ', 'KylllyyK', ' KKKKKK ', '   KK   ', '   KK   ', '   KK   ', '   KK   ', '  KKKK  ', ' KmmmmK ', ' KKKKKK '])          # a lamp
    return c.art(37, 23, [' KKK ', 'K*wKK', 'K*w K', ' KKK '])


def tea_table(s):
    """a round table under a white cloth: a pot, cups, a stand of cakes; three wide, three high"""
    c = s.paper(3, 3, 'things')
    c.fill(lambda x, y: oval(23.5, 22, 22.5, 12)(x, y) or 22 <= y <= 40 and abs(x - 23.5) <= 22.5 and y < 34 + 6 * math.sqrt(max(0, 1 - ((x - 23.5) / 23) ** 2)), 'w')
    c.fill(lambda x, y: c.get(x, y) and not oval(23.5, 22, 21.6, 11.2)(x, y) and y > 22 and (x + 2) % 6 < 2, 'v')
    c.fill(oval(23.5, 22, 21.5, 11), '*')
    c.fill(lambda x, y: oval(23.5, 22, 21.5, 11)(x, y) and not oval(23.5, 22, 19.4, 9.4)(x, y), 'c')
    c.outline('K')
    c.art(17, 6, ['     K      ', '    KyK     ', '  KKKKKKK   ', ' K*wwwwwK K ', 'K*wwwwwwvKvK', 'K*rwrwrwvvK ', 'K*wwwwwwvK  ', ' KwwwwwvK   ', '  KKKKKK    '])
    c.art(13, 9, [' KK ', 'K K ', 'K  K', ' KKK'])
    for x, y in ((6, 18), (34, 19), (23, 25)):
        c.art(x, y, ['  KKKKK  ', ' K*mmwKK ', 'vK*wwvK K', 'v*KKKKvK ', ' vvvvvv  '])
    c.art(31, 4, ['    K    ', '  KKKKK  ', ' KryrgrK ', ' vvvvvvv ', '    v    ', 'KKKKKKKKK', 'KyrymyrmK', 'vvvvvvvvv', '    v    ', '  vvvvv  '])
    return c.art(9, 25, ['KKKKKKK', 'KrRlRrK', ' KKKKK '])


def chair(s, back):
    c = s.paper(1, 2, 'things')
    for x in (2, 11):
        c.box(x, 20, x + 2, 29, 'K', 'd')
    if back:
        c.box(1, 14, 14, 21, 'K', 'r').h_line(2, 13, 20, 'R').box(1, 4, 14, 23, 'K', 'l').box(4, 8, 11, 19, 'K', 'm').v_line(6, 9, 18, 'd').v_line(9, 9, 18, 'd').h_line(2, 13, 5, 'y').h_line(2, 13, 22, 'm')
    else:
        c.box(1, 2, 14, 17, 'K', 'l').box(4, 5, 11, 14, 'K', 'm').v_line(6, 6, 13, 'd').v_line(9, 6, 13, 'd').h_line(2, 13, 3, 'y').box(1, 14, 14, 21, 'K', 'r').h_line(2, 13, 15, 'y').h_line(2, 13, 20, 'R')
    return c


def armchair(s):
    """green, with buttons and a small blanket; two wide and two high"""
    c = s.paper(2, 2, 'things')
    c.box(5, 1, 26, 20, 'K', 'g').h_line(6, 25, 2, 'y').h_line(6, 25, 3, 'g')
    for x, y in ((11, 7), (16, 7), (21, 7), (13, 11), (19, 11)):
        c.dot(x, y, 'G')
    c.box(8, 14, 23, 23, 'K', 'g').h_line(9, 22, 15, 'y').h_line(9, 22, 22, 'G').box(5, 23, 26, 28, 'K', 'G')
    for x in (1, 24):
        c.box(x, 9, x + 6, 28, 'K', 'g').h_line(x + 1, x + 5, 10, 'y').v_line(x + 5, 12, 27, 'G').rect(x + 2, 29, x + 4, 30, 'D')
    return c.rect(17, 1, 23, 9, 'r').v_line(17, 1, 9, 'K').v_line(23, 1, 9, 'K').h_line(18, 22, 4, 'w').h_line(18, 22, 7, 'w').h_line(17, 23, 10, 'K')


LEAVES = ((4, 14), (9, 4), (16, 1), (23, 5), (28, 14), (6, 22), (26, 23))


def big_plant(s):
    """two wide, three high: long leaves in a glazed pot"""
    c = s.paper(2, 3, 'things')
    for x, y in LEAVES:
        line(c, 15.5, 30, x, y + 1, 3.1, 'K')
    for x, y in LEAVES:
        line(c, 15.5, 30, x, y + 1, 1.8, 'g' if x < 17 else 'G'), line(c, 15.5, 30, x, y + 1, .5, 'G' if x < 17 else 'K')
    return c.box(7, 30, 24, 34, 'K', 'C').h_line(8, 23, 31, 'c').fill(lambda x, y: 34 < y < 46 and 8 + (y - 34) * .2 <= x <= 23 - (y - 34) * .2, lambda x, y: 'c' if x < 12 else 'C').outline('K', box=(6, 35, 25, 46))


def globe(s):
    c = s.paper(1, 2, 'things')
    ellipse(c, 7.5, 9, 7, 7, 'K'), ellipse(c, 7.5, 9, 6, 6, lambda dx, dy, d: 'c' if dx + dy < -2 else 'C')
    c.art(4, 4, [' gg   ', 'gggg g', ' ggg  ', '  g  g', '  g ggg', '   ggg', '    g '])
    return c.art(2, 14, ['K          K', ' KK      KK ', '   KKllKK   ', '     KK     ', '    KmdK    ', '    KmdK    ', '    KmdK    ', '   KlmmdK   ', '  KlmmmmdK  ', '  KKKKKKKK  '])


def pile(s, k):
    """books on the floor, one tile"""
    c = s.paper(1, 1, 'books')
    for j, (x, w, p) in enumerate(((1, 13, 'rR'), (3, 11, 'bB'), (2, 11, 'gG')) if k == 0 else ((2, 12, 'bB'), (1, 11, 'md'))):
        y = 14 - j * 4
        c.box(x, y - 4, x + w, y, 'K', p[0]).h_line(x + 1, x + w - 1, y - 1, p[1]).rect(x + w - 3, y - 3, x + w - 1, y - 2, '*').v_line(x + 3, y - 3, y - 1, 'y')
    return c if k == 0 else c.art(3, 0, ['  KKKKKKK  ', ' K*wK*wK  ', 'K*wwK*wwK ', 'KwwwKwwwK ', ' KKKKKKK  '])


def hanging(s, kind):
    """on the wall, two wide and two high"""
    c = s.paper(2, 2, 'things')
    if kind == 'map':                                                    # the region on yellowed paper, with pins
        c.box(1, 2, 30, 29, 'K', 'm').box(3, 4, 28, 27, 'd', 'w')
        c.fill(lambda x, y: 4 < y < 27 and abs(x - 15 - 3 * math.sin(y / 3)) < 4 + 2.4 * math.sin(y / 2 + 1), lambda x, y: 'g' if y > 11 else 'v')
        for x, y in ((15, 22), (13, 15), (18, 9)):
            c.rect(x, y, x + 1, y + 1, 'r').dot(x, y + 2, 'K')
        return c.h_line(5, 9, 24, 'C').h_line(22, 26, 8, 'C').h_line(22, 25, 20, 'C')
    c.box(1, 2, 30, 29, 'K', 'l').rect(3, 4, 28, 27, 'm')                # a board with photographs and red thread
    for x, y, a in ((5, 6, 'c'), (18, 5, 'g'), (10, 16, 'y'), (20, 17, 'C')):
        c.box(x, y, x + 7, y + 7, '*', a).rect(x + 2, y + 3, x + 4, y + 5, 'K' if a != 'C' else 'r').h_line(x, x + 7, y + 8, 'D')
    line(c, 8, 6, 22, 5, .6, 'R'), line(c, 22, 5, 13, 16, .6, 'R'), line(c, 22, 5, 24, 17, .6, 'R')
    return c


def wave_machine(s):
    """the instrument that hears power in the ground: a round screen, two aerials, a coil; three wide, three high"""
    c = s.paper(3, 3, 'gear')
    c.box(3, 17, 44, 42, 'K', 'w').h_line(4, 43, 18, '*').rect(4, 38, 43, 41, 'g').h_line(4, 43, 37, 'G').v_line(43, 19, 41, 'g')
    ellipse(c, 17, 25, 12, 11.5, 'K'), ellipse(c, 17, 25, 11, 10.5, 'g'), ellipse(c, 17, 25, 9, 8.6, 'K'), ellipse(c, 17, 25, 8, 7.6, 'B')
    c.fill(lambda x, y: oval(17, 25, 8, 7.6)(x, y) and abs(math.hypot(x - 17, (y - 25) * 1.05) - 5.4) < .7, 'b').art(10, 22, ['       c      ', '      c c     ', ' cc   c c  cc ', '   c c   cc   ', '    c         '])
    c.fill(lambda x, y: 31 <= x <= 41 and 21 <= y <= 24, lambda x, y: 'k' if y in (21, 24) or x in (31, 41) else ('n', 'y', 'r')[(x - 32) // 3])
    for x, a in ((32, 'r'), (36, 'y'), (40, 'b')):
        ellipse(c, x, 30, 2.2, 2.2, 'K'), c.dot(x, 30, a).dot(x - 1, 30, a).dot(x, 29, a).dot(x - 1, 29, '*')
    for x in (8, 37):
        c.rect(x, 5, x + 1, 17, 'G'), ellipse(c, x + .5, 4, 3, 3, 'K'), ellipse(c, x + .5, 4, 2, 2, 'r')
    c.fill(lambda x, y: 14 <= x <= 32 and 11 <= y <= 16, lambda x, y: 'K' if y in (11, 16) or x in (14, 32) else 'Y' if x % 3 else 'o')
    return c.rect(5, 43, 8, 45, 'K').rect(39, 43, 42, 45, 'K')


def glasses(s):
    """a table with flasks; two wide, two high"""
    c = s.paper(2, 2, 'gear')
    c.box(1, 15, 30, 21, 'K', 'Y').h_line(2, 29, 16, 'y').h_line(2, 29, 20, 'o').box(3, 21, 6, 30, 'K', 'o').box(25, 21, 28, 30, 'K', 'o').h_line(7, 24, 26, 'o').h_line(7, 24, 27, 'K')
    c.art(3, 3, ['  KKKK  ', '  KccK  ', '  KccK  ', '  KccK  ', ' KccccK ', ' K*ccwK ', 'K*bbbbbK', 'KbbbbbBK', 'KbbbbBBK', ' KKKKKK '])
    return c.art(12, 6, ['KKKK', 'KccK', 'KrrK', 'KrrK', 'KrRK', 'KKKK']).art(18, 4, ['   KKK   ', '   KcK   ', '   KcK   ', '  KcccK  ', ' K*ncnnK ', 'K*nnnnnnK', 'KnnnnnnnK', ' KKKKKKK '])


def stove(s):
    """an iron stove with its pipe in the wall and a kettle; two wide, four high"""
    c = s.paper(2, 4, 'gear')
    c.rect(12, 5, 19, 30, 'G').v_line(12, 5, 30, 'K').v_line(19, 5, 30, 'K').v_line(14, 5, 30, 'g').box(10, 3, 21, 7, 'K', 'G').h_line(11, 20, 4, 'g')
    c.box(2, 34, 29, 58, 'K', 'k').rect(3, 35, 28, 37, 'G').h_line(3, 28, 35, 'g').v_line(28, 38, 57, 'K').v_line(3, 38, 57, 'G')
    c.box(8, 41, 23, 53, 'K', 'R').rect(9, 45, 22, 52, 'r').art(9, 43, ['      Y       ', '  Y  YyY  Y   ', ' YyY YyyYYyY  ', 'YyyyYy*yyy*yY ', 'YyyYYyy*yyyyYY'])
    for y in range(41, 54):
        c.dot(12, y, 'K').dot(19, y, 'K')
    c.box(4, 58, 7, 62, 'K', 'G').box(24, 58, 27, 62, 'K', 'G').h_line(3, 28, 57, 'G')
    return c.art(4, 23, ['     KKKK     ', '    K    K    ', '   K KKK  K   ', '   KKoooKKK   ', ' KKoYYYoooK   ', 'KoKoYoooooRK  ', ' KKoooooooRK  ', '  KoooooooRK  ', '  KooooooRRK  ', '   KRRRRRRK   ', '    KKKKKK    '])


def picture_book(s, k):
    """a great old picture book open on its stand, three wide and three high: a king who wears a great white head"""
    c = s.paper(3, 3, 'books')
    polygon(c, [(12, 30), (36, 30), (42, 46), (6, 46)], 'K'), polygon(c, [(14, 31), (34, 31), (39, 45), (9, 45)], 'm'), polygon(c, [(20, 32), (28, 32), (31, 45), (17, 45)], 'd')
    c.box(0, 4, 47, 33, 'K', 'R').h_line(1, 46, 32, 'r').box(2, 2, 45, 30, 'K', '*').rect(3, 28, 44, 29, 'w').v_line(23, 3, 29, 'K').v_line(22, 3, 28, 'w').v_line(24, 3, 28, 'w')
    c.rect(4, 5, 20, 25, 'b').rect(4, 20, 20, 25, 'g').h_line(4, 20, 25, 'G')
    if k == 0:
        c.art(6, 5, ['     KKKK     ', '    K****K    ', '  KK******KK  ', ' K**********K ', ' K**K****K**K ', ' K***K**K***K ', '  K********K  ', '   KKwwwwKK   ', '    KggggK    ', '   KgGyyGgK   ', '  KgGgyygGgK  ', '  KgGgyygGgK  ', ' KgGGgyygGGgK ', ' KgGGgyygGGgK ', '  KKKKKKKKKK  '])
    else:                                                                # he sits on a horse of snow
        c.art(5, 6, ['    KKKK       ', '   K****K      ', '  K**K*K*K     ', '  K******K  KK ', '   KwwwwK  K*wK', '   KgyygK K***K', '  KgGyyGKK**KKK', '  KgGyyGK**K   ', ' K**GyyG**wK   ', 'K*********wK   ', 'K********wwK   ', 'K*wKKKK**wK    ', 'KwK    KKwK    ', 'KwK     KwK    ', 'KK       KK    '])
    for y, w in ((6, 14), (9, 16), (12, 13), (15, 16), (18, 12), (21, 15), (24, 9)):
        c.h_line(27, 26 + w, y, 'l' if y > 6 else 'R')
    return c.rect(27, 6, 30, 10, 'r').rect(28, 7, 29, 9, 'y')


def stairs(s, up):
    """a flight behind an opening in the panels"""
    c = doorway(s.paper(3, 3, 'room'), ('l', 'm', 'n'), hole='p', x0=6, x1=41, inside=flight(up, 'lmmnno' if up else 'lmno', hole='p', y0=22, bottom=46))
    return c


NOTES = """GalarStudy: warm rooms full of books (SONIA's laboratory, the professor's house, the mayor's). Primary Building: sheet ["hoenn","GalarStudy","Building"].
R wall, THREE rows (paper over wooden panels); b floor boards; r red rug, g green rug, 2 wide or more. No black frame: the room is the whole map, like Emerald's houses.
'bookcase', 'bookcase 2', 'bookcase 3', 'bookcase with a ladder': 2x4 at y 0, from the ceiling down to the first floor row; put them side by side, all by turns. 'low bookcase' 2x3 stands free, its top row over the player.
'desk with papers' 4x3 anywhere from y 3: the two squares between its drawers (1,2) and (2,2) can be walked on; the dog sleeps there on its cushion.
'big window' 4x3 at y 0, 'sunlight' 5x2 (walked on) under it. Stairs 3x3 at y 0, the way in is (1,2). stove 2x4 at y 0. 'picture book' and '.. on a snow horse' 3x3.
Nothing free-standing begins in row 3 (it is the darker one)."""


def make(general):
    del general
    s = hall('Study', {'room': ROOM, 'books': BOOKS, 'things': THINGS, 'gear': (f.GEAR, f.GEAR_COLOURS)})
    boards = planks('l', 'm', 'n')
    s.wall('study', 'R', 'striped paper over wooden panels', 'room', wall_top, stripes, wall_low)
    s.floor('study', 'b', 'floor boards', 'room', boards, dark('lm mn no'), 'rg')
    s.rug('r', 'red rug', 'room', rug('R', 'Y', 'r', 'R', lambda x, y: abs(x % 16 - 7.5) + abs(y % 16 - 7.5) in (4, 5, 15)))
    s.rug('g', 'green rug', 'room', rug('G', 'b', 'g', 'G', lambda x, y: (x + y) % 8 == 0 and y % 8 < 4 or (x - y) % 8 == 0 and y % 8 >= 4))
    r = ['study']
    on = ['study', 'red rug', 'green rug']
    s.mat('things', 'K', 'l', 'R', 'r', 'study')
    s.put('bookcase', case(s, 1), r, wall=3)
    s.put('bookcase 2', case(s, 2), r, wall=3)

    def odd(c, k, y):                                                    # a shelf with a ball and a picture
        if k == 1:
            c.rect(3, y, 28, y + 9, 'D').art(5, y + 2, ['  KKKK  ', ' KrrrRK ', 'KrrKKRRK', 'KKK**KKK', 'K**KKwwK', ' K*wwwK ', '  KKKK  ']).box(17, y + 1, 26, y + 9, 'K', 'y').rect(19, y + 3, 24, y + 7, 'b').rect(20, y + 5, 23, y + 7, 'g')
    s.put('bookcase 3', case(s, 3, odd), r, wall=3)
    s.put('bookcase with a ladder', [case(s, 2), ladder(s)], r, wall=3)
    s.put('low bookcase', low_case(s), r, over=1)
    s.put('big window', big_window(s), r, wall=3)
    s.put('map of the region', hanging(s, 'map'), r, rows=['mid', 'low'])
    s.put('board of notes', hanging(s, 'notes'), r, rows=['mid', 'low'])
    s.put('stairs up', stairs(s, True), r, wall=3, solid=[[1, 1, 1], [1, 1, 1], [1, 0, 1]], door=[1, 2], way={(1, 2): WAY})
    s.put('stairs down', stairs(s, False), r, wall=3, solid=[[1, 1, 1], [1, 1, 1], [1, 0, 1]], door=[1, 2], way={(1, 2): WAY})
    s.put('stove with a kettle', stove(s), r, wall=3)
    s.put('desk with papers', desk(s), r, solid=[[1] * 4, [1] * 4, [1, 0, 0, 1]])
    s.put('tea table', tea_table(s), on)
    s.put('chair', chair(s, False), on, over=1)
    s.put('chair from behind', chair(s, True), on, over=1)
    s.put('armchair', armchair(s), on)
    s.put('big plant', big_plant(s), r, over=2)
    s.put('globe', globe(s), r, over=1)
    s.put('pile of books', pile(s, 0), r)
    s.put('open book on a pile', pile(s, 1), r)
    s.put('wave machine', wave_machine(s), r, over=1)
    s.put('table with flasks', glasses(s), r)
    s.put('picture book', picture_book(s, 0), on)
    s.put('picture book, on a snow horse', picture_book(s, 1), on)
    c = s.paper(5, 2, 'room')

    def pool(e):
        return lambda x, y: 2 + e <= y <= 29 - e and 5 + e < x - y * .55 < 61 - e and not abs(x - y * .55 - 33) < 1.5
    c.fill(lambda x, y: True, boards).fill(pool(0), lambda x, y: {'n': 'm', 'm': 'l', 'l': 'b'}[boards(x % 16, y % 16)]).fill(pool(3), lambda x, y: {'n': 'l', 'm': 'b', 'l': 'a'}[boards(x % 16, y % 16)])
    s.put('sunlight', c, r, free=2, shadow=False)
    return s, NOTES
