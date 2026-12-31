"""GalarLeague: the lobby of the stadium of WYNDON, where the last eight of the season come together: six great screens under the roof,
balconies full of people, a round desk with the crown of the League on it, a counter that heals and a counter that sells, red carpets and
blue ones."""
from build import Layer
from galar_inside import WAY, cut, dark, ellipse, hall, oval, rug
from galar_stadium import (CROWD, DIGITS, EMBLEMS, FRONT, TOWNS, banner, changing_door, crowd, emblem, pitch_door, plant)
from galar_stadium import bench as sofa

HALL = 'K 34283c * ffffff a fcf4f2 b f2e6e6 c e4d2d8 d b49caa e 7c6480 f 4c3c58 y ffdc78 Y c48c3c r ec6464 R a43c58 s a4dcf4 S 5090d4 g 6cb47c'
FLAG = 'K 34283c * ffffff w f0e8f0 v b4a4c0 V 6c5c7c {} y ffe890 Y c89040 k 403450'
CLUB = 'K 34283c * ffffff w e8ecf4 v a8b0c8 V 687090 k 343c5c r f07068 R c0444c D 7c2c44 b 78b8f0 B 4880d0 N 2c4c90 y fce08c Y c8943c g 74c880'

FIGHTS = (('crown', 'a', 'd'), ('flame', 'r', 'R'), ('wave', 'b', 'B'), ('leaf', 'g', 'B'), ('dragon', 'B', 'N'), ('fairy', 'a', 'd'))


def gantry(x, y):
    """the dark steel under the roof the screens hang from"""
    return 'K' if y in (0, 15) else 'f' if y in (1, 2) else 'e' if y == 3 else 'K' if x in (7, 8) and y > 3 else 'f'


def great_screen(s, n):
    """five wide and three high, on two arms; a trainer's sign against another's, or what the League wants to be seen"""
    c = s.paper(5, 3, 'flag')
    c.rect(18, 0, 21, 5, 'K').rect(58, 0, 61, 5, 'K').box(1, 4, 78, 46, 'K', 'V').h_line(2, 77, 5, 'v').box(4, 7, 75, 42, 'K', 'k')
    inside = lambda x, y: 5 <= x <= 74 and 8 <= y <= 41
    if n == 0:                                                          # one against another
        c.fill(lambda x, y: inside(x, y), lambda x, y: '*' if abs(x - 39.5 - (24 - y) * .5) < 1.6 else 'm' if x < 39.5 + (24 - y) * .5 else 'p')
        c.fill(lambda x, y: inside(x, y) and x + y < 30, 'a').fill(lambda x, y: inside(x, y) and x + y > 92, 'P')
        for mx, look in ((21, 'left'), (58, 'right')):
            c.fill(oval(mx, 20.5, 10, 10), 'K').fill(oval(mx, 20.5, 9, 9), '*')
            c.art(mx - 6, 15, EMBLEMS['crown'] if look == 'left' else ['     KK     ', '    KyyK    ', 'KKKKKyyKKKKK', 'KyyyyyyyyyyK', ' KyyyyyyyyK ', '  KyyyyyyK  ', '  KyyyyyyK  ', ' KyyyKKyyyK ', ' KyKK  KKyK ', ' KK      KK '])
            c.box(mx - 12, 34, mx + 12, 38, 'K', '*').rect(mx - 11, 35, mx + (5 if look == 'left' else 9), 37, 'y')
    elif n == 1:                                                        # the tree of the matches: eight, four, two, one
        c.fill(inside, 'd')
        for i in range(4):
            for side in (0, 1):
                x, y = (8, 11 + i * 8) if not side else (65, 11 + i * 8)
                c.box(x, y, x + 6, y + 4, 'K', 'ay'[(i + side) % 2])
                m = lambda u: u if not side else 79 - u
                c.h_line(min(m(15), m(19)), max(m(15), m(19)), y + 2, '*')
        for a in (0, 1):
            for side in (0, 1):
                m = lambda u: u if not side else 79 - u
                c.v_line(m(19), 13 + a * 16, 21 + a * 16, '*').h_line(min(m(19), m(24)), max(m(19), m(24)), 17 + a * 16, '*').v_line(m(24), 17, 33, '*')
                c.h_line(min(m(24), m(29)), max(m(24), m(29)), 25, '*')
        c.fill(oval(39.5, 24.5, 11, 11), 'K').fill(oval(39.5, 24.5, 10, 10), '*')
        c.art(33, 19, EMBLEMS['crown'])
    else:                                                               # the pitch from the air, the light on it
        c.fill(inside, 'k').fill(lambda x, y: inside(x, y) and y < 20, lambda x, y: ('m', 'V', 'p', 'v')[(x // 2 * 3 + y // 2 * 5) % 4] if y % 4 < 3 else 'k')
        c.fill(lambda x, y: inside(x, y) and y >= 22 and abs(x - 39.5) < 18 + (y - 22) * .9, 'w').fill(lambda x, y: inside(x, y) and y >= 24 and abs(x - 39.5) < 16 + (y - 22) * .9, lambda x, y: 'v' if abs((x - 39.5) / (16 + (y - 22) * .9) * 4) % 2 < 1 else 'w')
        c.fill(lambda x, y: oval(39.5, 32, 10, 5)(x, y) and not oval(39.5, 32, 8.4, 3.8)(x, y), 'm').h_line(12, 67, 32, 'm')
        for x in (12, 60):
            c.fill(lambda u, y: inside(u, y) and 8 <= y < 34 and abs(u - x - 3.5 - (y - 8) * (.7 if x < 40 else -.7)) < 1 + (y - 8) * .14, 'y')
    return c


def balcony(x, y):
    """the front of a balcony: a golden rail, a pink cloth in swags, its shadow on the wall below"""
    if y < 2 or y == 4:
        return 'K' if y != 1 else 'y'
    if y < 4:
        return 'y' if y == 2 else 'Y'
    hem = 11 - abs((x % 16) - 7.5) ** 2 / 14
    if y < hem:
        return 'd' if y == 5 or x == 0 else 'a' if x in (4, 5) else 'm'
    if y < hem + 2:
        return 'y' if y < hem + 1 else 'Y'
    return 'K' if y < hem + 3 else 'V' if y < 14 else 'V'


def wall_top(x, y):
    return 'd' if y < 3 else 'c' if y < 5 or x == 15 else 'a'


def wall_mid(x, y):
    return 'b' if x == 15 else '*' if x == 0 else 'a'


def wall_low(x, y):
    """a golden line, a broad pink band, a golden line, the skirting"""
    if y < 11:
        return 'K' if y in (0, 10) else 'y' if y in (1, 9) else 'a' if y == 2 else 'd' if y == 8 else 'm'
    return 'K' if y == 15 else 'V' if y > 12 else 'v'


def marble(x, y):
    """slabs laid on the point, ivory and rose"""
    u, v = (x + y) % 32, (x - y) % 32
    if u == 0 or v == 0:
        return 'a'
    return 'c' if (u < 16) != (v < 16) else 'b'


def pillar(s):
    """a white pillar with a golden foot and head; one wide, from the balcony down to the floor"""
    c = s.paper(1, 4, 'hall')
    for x, p in ((2, 'K'), (3, '*'), (4, '*'), (5, 'a'), (6, 'a'), (7, 'b'), (8, 'b'), (9, 'c'), (10, 'c'), (11, 'd'), (12, 'd'), (13, 'K')):
        c.v_line(x, 6, 55, p)
    for y0, y1 in ((0, 6), (52, 62)):
        c.box(0, y0, 15, y1, 'K', 'y').rect(1, y1 - 2, 14, y1 - 1, 'Y').rect(1, y0 + 1, 6, y0 + 1, '*')
    return c.h_line(1, 14, 55, 'K')


def great_desk(s):
    """the round desk of the League, eight wide and five high: a white top, pink panels with golden ribs, four screens, the crown in front"""
    c = s.paper(8, 5, 'flag')
    mx = 63.5
    outer = oval(mx, 30, 62.5, 27)
    c.fill(lambda x, y: outer(x, y) or 30 <= y <= 62 and outer(x, y - 16) or 30 <= y < 47 and abs(x - mx) < 62.5, 'K')
    in_front = lambda x, y: oval(mx, 30, 61.5, 26)(x, y - 15) and y > 31 or 30 <= y < 46 and abs(x - mx) < 61.5
    rib = lambda x: any(abs(x - r) < 1.6 for r in (4, 14, 30, 97, 113, 123))
    c.fill(in_front, lambda x, y: 'k' if not oval(mx, 30, 61.5, 26)(x, y - 11) and y > 41 else ('y' if x % 2 == 0 else 'Y') if rib(x) else 'd' if x > 104 else 'a' if x < 12 else 'm')
    c.fill(oval(mx, 30, 61.5, 26), 'v').fill(oval(mx, 29, 60, 24), 'w').fill(oval(mx, 28.5, 57, 22), '*').fill(oval(mx, 27, 41, 14.5), 'y').fill(oval(mx, 27, 40, 13.5), 'K').fill(oval(mx, 27, 39, 12.5), 'k')
    c.fill(lambda x, y: oval(mx, 27, 39, 12.5)(x, y) and oval(mx, 32, 39, 12.5)(x, y), 'V')
    for x, y in ((9, 21), (103, 21), (33, 3), (79, 3)):                 # screens that face those behind the desk
        c.box(x, y, x + 15, y + 11, 'K', 'V').box(x + 1, y + 1, x + 14, y + 9, 'K', 'p').h_line(x + 3, x + 11, y + 3, '*').h_line(x + 3, x + 8, y + 5, 'o').h_line(x + 3, x + 10, y + 7, 'o').rect(x + 5, y + 12, x + 10, y + 13, 'K')
    c.box(33, 43, 44, 48, 'v', 'a').h_line(35, 41, 45, 'V').box(82, 41, 89, 47, 'K', 'y').rect(84, 39, 87, 41, 'a').h_line(83, 88, 46, 'Y')
    c.fill(oval(mx, 60.5, 15, 15), 'K').fill(oval(mx, 60.5, 14, 14), 'y').fill(oval(mx, 60.5, 13, 13), 'Y').fill(oval(mx, 60.5, 12, 12), '*')
    for y, row in enumerate(EMBLEMS['crown']):                          # the crown, half as large again
        for x, p in enumerate(row):
            if p != ' ':
                c.rect(53 + x * 3 // 2, 52 + y * 3 // 2, 53 + (x * 3 + 2) // 2, 52 + (y * 3 + 2) // 2, p)
    return c


def counter(s, sells):
    """six wide and two high: somebody stands behind it in its first row"""
    a, b, d, l = 'bBNw' if sells else 'rRDw'
    c = s.paper(6, 2, 'club')
    for x in (0, 80):
        c.box(x, 0, x + 15, 31, 'K', '*').v_line(x + 13, 1, 20, 'w').v_line(x + 14, 1, 20, 'v')
    c.box(0, 12, 95, 31, 'K', '*').rect(1, 1, 14, 20, '*').rect(81, 1, 94, 20, '*').v_line(94, 1, 20, 'v').rect(13, 1, 14, 11, 'v').h_line(1, 94, 20, 'v').h_line(0, 95, 21, 'K')
    c.rect(1, 22, 94, 29, a).h_line(1, 94, 22, l).rect(1, 28, 94, 29, b).h_line(0, 95, 30, d)
    for x in range(15, 90, 16):
        c.v_line(x, 23, 29, b)
    c.fill(oval(47.5, 24, 8.4, 6.4), 'K').fill(oval(47.5, 24, 7.4, 5.4), '*')
    if sells:
        return c.art(43, 20, [' yy    yy ', 'yKKyyyyKKy', ' yyyyyyyy ', ' yKyKKyKy ', '  yyyyyy  ', '   y  y   ']).box(8, 4, 19, 11, 'K', 'v').rect(9, 5, 18, 7, 'g').box(74, 13, 84, 17, 'K', 'y')
    c.rect(46, 20, 49, 28, 'r').rect(43, 23, 52, 25, 'r')
    return c.box(66, 11, 77, 18, 'K', 'V').rect(67, 12, 76, 13, 'v').h_line(68, 75, 16, 'g').box(17, 13, 27, 17, 'v', 'w').h_line(19, 25, 15, 'v')


def heal_wall(s):
    """on the wall behind the healing counter, six by three: the sign, the machine with its six bowls, a screen"""
    c = s.paper(6, 3, 'club')
    c.box(18, 2, 77, 17, 'K', 'r').h_line(19, 76, 3, '*').rect(19, 15, 76, 16, 'R')
    c.fill(oval(47.5, 9.5, 6.4, 6.4), 'K').fill(oval(47.5, 9.5, 5.4, 5.4), lambda x, y: '*' if y > 9 else 'D').h_line(42, 53, 9, 'K').rect(46, 8, 49, 11, 'K').rect(47, 9, 48, 10, '*')
    for x in (25, 63):
        c.rect(x + 2, 6, x + 5, 13, '*').rect(x, 8, x + 7, 11, '*')
    c.box(7, 22, 50, 46, 'K', 'w').h_line(8, 49, 23, '*').rect(8, 42, 49, 45, 'v').box(10, 26, 33, 40, 'K', 'k')
    for i in range(6):
        x, y = 15 + i % 3 * 7, 29 + i // 3 * 7
        ellipse(c, x, y, 2.6, 2.6, 'r'), c.h_line(x - 2, x + 2, y + 1, '*'), c.dot(x - 1, y - 1, '*')
    c.box(36, 26, 47, 34, 'K', 'g').h_line(37, 46, 31, '*').rect(37, 37, 39, 39, 'r').rect(42, 37, 44, 39, 'y')
    c.box(57, 23, 89, 44, 'K', 'V').box(59, 25, 87, 41, 'K', 'N')
    for i, (x, p) in enumerate(((61, 'g'), (68, 'y'), (75, 'g'))):
        c.rect(x, 28 + i % 2 * 3, x + 4, 38, p)
    return c.rect(82, 28, 85, 38, 'r')


def shop_wall(s):
    """on the wall behind the counter that sells, six by three: the sign with a bag, three shelves"""
    c = s.paper(6, 3, 'club')
    c.box(18, 2, 77, 17, 'K', 'B').h_line(19, 76, 3, '*').rect(19, 15, 76, 16, 'N')
    c.box(41, 7, 54, 16, 'K', '*').box(44, 4, 51, 7, 'K', 'B').rect(45, 9, 50, 13, 'y')
    for x in (23, 61):
        ellipse(c, x + 5, 9.5, 4.4, 4.4, 'K'), ellipse(c, x + 5, 9.5, 3.4, 3.4, 'r'), c.rect(x + 2, 10, x + 8, 12, '*').h_line(x + 1, x + 9, 10, 'K')
    c.box(4, 21, 91, 46, 'K', 'w').rect(6, 23, 89, 44, 'V')
    for y in (32, 43):
        c.rect(6, y, 89, y + 1, '*').h_line(6, 89, y - 9, 'k')
        for i, x in enumerate(range(8, 86, 7)):
            p, q = (('r', '*'), ('b', 'B'), ('y', 'Y'), ('g', 'w'))[(i // 3 + (y > 40)) % 4]
            if (i // 3 + (y > 40)) % 2:                                # bottles
                c.box(x, y - 6, x + 4, y - 1, 'K', p).rect(x + 1, y - 8, x + 3, y - 6, 'K').dot(x + 2, y - 7, '*')
            else:                                                      # balls
                ellipse(c, x + 2, y - 3, 2.9, 2.9, 'K'), c.rect(x + 1, y - 5, x + 3, y - 3, p).rect(x + 1, y - 2, x + 3, y - 1, '*' if q != '*' else 'w')
    return c


def cup(s):
    """the cup of the League in a glass case, two wide and three high"""
    c = s.paper(2, 3, 'hall')
    c.box(3, 1, 28, 34, 'K', 's').v_line(4, 2, 33, '*').h_line(4, 27, 2, '*').fill(lambda x, y: 5 <= x <= 27 and 3 <= y <= 33 and x + y in (14, 15, 16, 19, 48, 49), '*')
    c.art(7, 5, ['  KKKKKKKKKKKKK  ', '  KyyyyyyyyyYYK  ', 'KKKyy*yyyyyyYYKKK', 'KyKyy*yyyyyyYYKyK', 'KyKyy*yyyyyyYYKYK', 'KyKyyyyyyyyyYYKYK', ' KKyyyyyyyyyYYKK ', '  KKyyyyyyyYYKK  ', '   KyyyyyyyYYK   ', '    KyyyyyYYK    ', '     KyyyYYK     ', '      KyYYK      ', '       KYK       ', '       KYK       ', '      KyYYK      ', '    KKKKKKKKK    ', '    KyyyyyYYK    ', '    KKKKKKKKK    '])
    c.box(9, 26, 22, 33, 'K', 'e').h_line(10, 21, 27, 'd').box(1, 34, 30, 46, 'K', 'a').h_line(2, 29, 35, '*').rect(27, 36, 29, 45, 'c').box(10, 38, 21, 42, 'K', 'y')
    return c


def make(general):
    del general
    lead, second = TOWNS['Wyndon'][2].split(), TOWNS['Wyndon'][3].split()
    own = 'a %s m %s d %s D %s o %s p %s P %s' % (*lead, *second)
    s = hall('League', {'hall': HALL, 'flag': FLAG.format(own), 'crowd': CROWD.format(lead[1], lead[2], second[1], second[2]), 'club': CLUB})
    top, mid = s.square('hall', wall_top), s.square('hall', wall_mid)
    low = s.square('flag', wall_low)
    for row, i in (('top', top), ('mid', mid), ('low', low)):
        s.under['hall', row] = s.words(i)
    s.letters['L'] = {'name': 'the wall, 3 rows', 'solid': True, 'edges': True, 'blob': [top] * 3 + [mid] * 3 + [low] * 3, 'thin': {'v': [top, mid, low], 'h': [low] * 3, 'one': low}}
    four = [crowd(s, FRONT, t, ()) for t in range(4)]
    waves = [crowd(s, FRONT, t, (0, 1, 2)) for t in range(4)]
    for letter_, name, pics in (('A', 'people on the balcony', four), ('a', 'people with their arms up', waves)):
        s.letters[letter_] = {'name': name, 'solid': True, 'fill': [s.ground_tile([Layer(q, 'crowd')], 0, None) for q in pics]}
    s.letters['H'] = {'name': 'the dark under the roof, 3 rows: the screens hang there', 'solid': True, 'edges': True, 'blob': [s.square('hall', gantry)] * 3 + [s.square('hall', lambda x, y: 'f')] * 3 + [s.square('hall', lambda x, y: 'K' if y > 13 else 'f')] * 3}
    for row, k in (('top', 1), ('mid', 4), ('low', 7)):
        s.under['roof', row] = s.words(s.letters['H']['blob'][k])
    s.letters['B'] = {'name': 'the front of a balcony, 1 row, right on the wall', 'solid': True, 'fill': [s.square('flag', balcony)]}
    size = [[s.square('hall', lambda x, y, i=i, j=j: marble(x + i * 16, y + j * 16)) for i in (0, 1)] for j in (0, 1)]
    s.letters['.'] = {'name': 'the marble floor', 'carpet': size}
    s.under['hall', 'floor'] = s.under['hall', 'open'] = s.words(size[0][0])
    s.rug('r', 'red carpet', 'hall', rug('K', 'y', 'r', 'R', lambda x, y: abs(x % 16 - 7.5) + abs(y % 16 - 7.5) in (3, 4)))
    s.rug('b', 'blue carpet', 'hall', rug('K', 'y', 'S', 's', lambda x, y: abs(x % 16 - 7.5) + abs(y % 16 - 7.5) in (3, 4)))
    s.mat('flag', 'K', 'y', 'd', 'a', 'hall')
    r = ['hall']
    for n, name in enumerate(('great screen, a match', 'great screen, the cup', 'great screen, the pitch')):
        s.put(name, great_screen(s, n), ['roof'], rows=['top', 'mid', 'low'], solid=[[1] * 5] * 3, shadow=False)
    s.put('pillar', pillar(s), r, wall=3, shadow=False)
    s.put('door to the changing rooms', changing_door(s), r, wall=3, solid=[[1] * 3, [1] * 3, [1, 0, 1]], door=[1, 2], way={(1, 2): WAY})
    s.put('door to the pitch', pitch_door(s), r, wall=3, solid=[[1] * 3, [1] * 3, [1, 0, 1]], door=[1, 2], way={(1, 2): WAY})
    s.put('healing wall', heal_wall(s), r, wall=3)
    s.put('shop wall', shop_wall(s), r, wall=3)
    talk = {(x, 1): 0x80 for x in range(1, 5)}
    for name, sells in (('healing counter', False), ('shop counter', True)):
        s.put(name, counter(s, sells), r, solid=[[1, 0, 0, 0, 0, 1], [1] * 6], way=talk)
    s.put('great round desk', great_desk(s), r, over=0, solid=[[1] * 8, [1, 1, 0, 0, 0, 0, 1, 1], [1] * 8, [1] * 8, [1] * 8])
    s.put('banner', banner(s, 'crown'), r, wall=3)
    s.put('golden banner', banner(s, 'crown', True), r, wall=3)
    s.put('sofa', sofa(s), r + ['red carpet', 'blue carpet'], shadow=False)
    s.put('plant', plant(s), r, over=1, shadow=False)
    s.put('the cup in its case', cup(s), r, over=2, shadow=False)
    return s, NOTES


NOTES = """GalarLeague: the lobby of the stadium in WYNDON. Primary Building: sheet ["hoenn","GalarLeague","Building"].
From N to S: H three rows, 'great screen, ..' 5x3 on it from its first row; A (a: arms up) two rows of people; B one row; L the wall, three rows; . marble. r red carpet, b blue carpet, 2x2 or more.
On the wall's first row: pillar 1x4, the doors 3x3 (way through (1,2)), banners 2x3, 'healing wall' and 'shop wall' 6x3. Lay 'healing counter' / 'shop counter' 6x2 with ONE row of floor between it and the wall: the keeper stands in the counter's first row, one talks across.
'great round desk' 8x5: free inside at (2..5, 1). 'the cup in its case' 2x3."""
