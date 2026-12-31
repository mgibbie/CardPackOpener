"""What the small shops of GALAR sell (goods.py): records, flowers, incense, herbs and the shirts of the gyms. Letters: OAK's for wood, CLOTH's for all else."""
import math

from galar_inside import ball, ellipse, line, polygon, slab

FLOWERS = ['rR', 'yo', 'pv', '*w', 'or', 'vk', 'bB', 'p*']


# ------------------------------------------------------------------------------------------------ counters

def counter(s):
    """a counter with a till; the seller stands behind it. Three wide, two high; the first row is his"""
    c = s.paper(3, 2, 'oak')
    slab(c, 0, 9, 47, 30, 'l', 'm', 'd', 'K')
    c.rect(1, 10, 46, 14, 'l').h_line(1, 46, 15, 'd').h_line(0, 47, 16, 'K')
    for x in (3, 18, 33):
        c.box(x, 19, x + 11, 27, 'd').h_line(x + 1, x + 10, 27, 'l')
    c.box(30, 1, 43, 13, 'K', 'g').rect(31, 2, 42, 5, 'v').box(33, 0, 40, 4, 'K', 'w').rect(34, 1, 39, 2, 'r')
    for k in range(6):
        c.dot(33 + k % 3 * 3, 8 + k // 3 * 2, 'K')
    return c.rect(31, 12, 42, 12, 'G').box(6, 8, 15, 13, 'K', 'w').h_line(8, 13, 10, 'g').h_line(8, 12, 12, 'g')


# ------------------------------------------------------------------------------------------------ records

def sleeve(c, x, y, k):
    """a record in its sleeve, 12 x 12, half out of it"""
    a, b = [('r', 'y'), ('B', 'b'), ('p', 'R'), ('y', 'o'), ('N', 'n'), ('v', '*'), ('o', 'k'), ('*', 'r'), ('k', 'p'), ('b', '*')][k % 10]
    ellipse(c, x + 8.5, y + 5.5, 5.4, 5.4, lambda u, v, d: 'g' if .5 < d < .7 else 'K')
    c.box(x, y, x + 10, y + 11, 'K', a)
    m = k % 5
    if m == 0:
        c.fill(lambda u, v: x < u < x + 10 and y < v < y + 11 and (u - x - 5) ** 2 + (v - y - 5.5) ** 2 < 9, b)
    elif m == 1:
        c.fill(lambda u, v: x < u < x + 10 and y < v < y + 11 and (u + v - x - y) % 6 < 3, b)
    elif m == 2:
        polygon(c, [(x + 5, y + 2), (x + 9, y + 9), (x + 1, y + 9)], b)
    elif m == 3:
        c.rect(x + 1, y + 4, x + 9, y + 7, b)
    else:
        c.rect(x + 2, y + 2, x + 4, y + 9, b).rect(x + 6, y + 4, x + 8, y + 9, b)
    return c


def wall_of_records(s):
    """six wide, three high: four long shelves of sleeves, a big golden disc in the middle"""
    c = s.paper(6, 3, 'cloth')
    c.box(0, 1, 95, 46, 'K', 'k').h_line(1, 94, 2, 'g')
    for j in range(3):
        for i in range(6):
            if not (i in (2, 3) and j < 2):
                sleeve(c, 1 + i * 16, 2 + j * 14, (i * 3 + j * 7) % 10)
        c.h_line(1, 94, 14 + j * 14, 't').h_line(1, 94, 15 + j * 14, 'K')
    c.box(31, 2, 64, 29, 'K', 'V')
    ellipse(c, 47.5, 15.5, 12.4, 12.4, lambda u, v, d: 'K' if d > .92 else 'r' if .16 < d < .36 else 'K' if d <= .16 else '*' if abs(u - v) < 3 and u + v < 0 else 'y' if u + v < 5 else 'o')
    return c.rect(1, 44, 94, 45, 't').h_line(1, 94, 43, 'K')


def bins(s):
    """records to leaf through, three wide"""
    c = s.paper(3, 2, 'cloth')
    c.box(0, 12, 47, 29, 'K', 't').h_line(1, 46, 13, 'o').rect(3, 29, 6, 31, 'K').rect(41, 29, 44, 31, 'K').h_line(1, 46, 24, 'k')
    for a in (1, 17, 33):
        c.box(a, 2, a + 13, 17, 'K', 'k')
        for k, col in enumerate('rybpn' if a < 9 else 'pvon*' if a < 20 else 'bo*rn'):
            c.rect(a + 1 + k, 3 + k * 2, a + 12 - (4 - k) // 2, 16, col).h_line(a + 1 + k, a + 12 - (4 - k) // 2, 3 + k * 2, '*').h_line(a + 1 + k, a + 12 - (4 - k) // 2, 5 + k * 2, 'K')
        c.rect(a + 5, 13, a + 12, 16, '*' if a != 17 else 'y')
    return c


def listening_post(s):
    """a record that turns under its arm, headphones on a hook beside it, two wide"""
    c = s.paper(2, 2, 'cloth')
    slab(c, 1, 8, 30, 30, 'o', 't', 'k', 'K')
    c.h_line(2, 29, 19, 'K')
    ellipse(c, 13, 13.4, 10.6, 5.4, lambda u, v, d: 'K' if d > .88 or .5 < d < .6 else 'r' if d < .3 else 'g' if u + v * 2 < -6 else 'k')
    c.rect(12, 13, 13, 13, '*')
    line(c, 26, 9, 20, 15, 1, '*')
    c.rect(25, 8, 27, 10, 'K').rect(26, 21, 27, 28, 'g')
    c.art(19, 20, [' KKKKK ', 'K     K', 'K     K', 'rr   rr', 'rR   rR', 'KK   KK'])
    return c.rect(4, 22, 14, 23, 'y').rect(4, 25, 10, 26, 'y')


def poster(s, k):
    """a band's poster, two by two"""
    c = s.paper(2, 2, 'cloth')
    c.box(3, 3, 28, 27, 'K', 'p' if k else 'y').box(5, 5, 26, 25, 'k' if k else 'r')
    if k:
        polygon(c, [(16, 5), (18, 12), (25, 12), (19.5, 16), (22, 24), (16, 19), (9, 24), (12, 16), (6, 12), (13, 12)], '*')
        ellipse(c, 15.7, 14.6, 2.6, 2.6, lambda u, v, d: 'v')
        return c
    c.rect(6, 6, 25, 24, 'R')
    line(c, 21, 8, 12, 19, 1.4, '*')
    ellipse(c, 11.5, 19, 4.6, 4.2, lambda u, v, d: 'o' if d > .7 else 'K' if d < .3 else 'y')
    return c


# ------------------------------------------------------------------------------------------------ flowers

def bloom(c, x, y, k):
    """one flower, 7 x 7"""
    a, b = FLOWERS[k % 8]
    if k % 3 == 0:
        return c.art(x, y, [' KKKKK ', 'KaaKaaK', 'KaabaaK', 'KKbybKK', 'KaabaaK', 'KaaKaaK', ' KKKKK '], {'a': a, 'b': b})
    if k % 3 == 1:
        return c.art(x, y, ['  KKK  ', ' KaaaK ', 'KaabaaK', 'KabbbaK', 'KaabaaK', ' KaaaK ', '  KKK  '], {'a': a, 'b': b})
    return c.art(x, y, [' K K K ', 'KaKaKaK', 'KaaaaaK', 'KabababK'[:7], 'KbaaabK', ' KbbbK ', '  KKK  '], {'a': a, 'b': b})


def leaves(c, x0, x1, y0, y1, seed=0):
    """a dark thicket of leaves the flowers stand in"""
    for y in range(int(y0), int(y1) + 1):
        for x in range(int(x0), int(x1) + 1):
            if y == y0 and (x + seed) % 4 in (0, 3):
                continue
            u, v = (x + y // 5 * 3 + seed) % 7, y % 5
            c.dot(x, y, 'n' if (u, v) in ((1, 1), (2, 1), (2, 2), (3, 2), (5, 3), (5, 4), (4, 4)) else 'K' if (u, v) in ((0, 3), (6, 0)) else 'N')
    return c


def flower_stand(s):
    """three steps of buckets full of flowers, three wide, two high and its blooms above"""
    c = s.paper(3, 3, 'cloth')
    c.box(0, 26, 47, 45, 'K', 't').h_line(1, 46, 27, 'o').h_line(1, 46, 36, 'K').h_line(1, 46, 37, 'o')
    for j, y in enumerate((16, 27)):
        for i in range(3):
            x = 1 + i * 16
            leaves(c, x, x + 13, y - 9 + j, y + 8, i + j)
            c.box(x + 1, y + 7, x + 12, y + 16, 'K', '*' if (i + j) % 2 else 'b').h_line(x + 2, x + 11, y + 14, 'w' if (i + j) % 2 else 'B').h_line(x, x + 13, y + 7, 'K')
            for dx, dy in ((0, -6), (7, -5), (0, 1), (7, 1)):
                bloom(c, x + dx, y + dy, (i * 3 + j * 5) % 8)
    return c


def bucket(s, k):
    """a tall bucket of one kind of flower, 1 x 2"""
    c = s.paper(1, 2, 'cloth')
    leaves(c, 1, 14, 5, 18, k)
    c.box(2, 16, 13, 30, 'K', 'w').v_line(4, 17, 28, '*').v_line(5, 17, 28, '*').rect(11, 17, 12, 29, 'g').h_line(1, 14, 16, 'K').h_line(3, 12, 21, 'B')
    for x, y in ((4, 0), (0, 5), (8, 5), (4, 9)):
        bloom(c, x, y, k)
    return c


def hanging_basket(s):
    """a basket of flowers that hangs from the ceiling before the wall, two by two"""
    c = s.paper(2, 2, 'cloth')
    line(c, 15, 0, 5, 14, .7, 'k'), line(c, 16, 0, 26, 14, .7, 'k')
    ellipse(c, 15.5, 17, 12, 9, lambda u, v, d: 0 if v < 0 else 'K' if d > .86 else 'o' if int(u + v) % 4 < 2 else 't')
    leaves(c, 2, 29, 11, 18)
    c.v_line(5, 19, 26, 'n').v_line(6, 20, 24, 'N').v_line(25, 19, 28, 'n').v_line(26, 20, 25, 'N')
    for i, x in enumerate((1, 8, 15, 22)):
        bloom(c, x, 8 + i % 2 * 4, (0, 4, 1, 4)[i])
    return c


def wall_of_flowers(s):
    """four wide, three high: shelves that nobody sees any more for flowers"""
    c = s.paper(4, 3, 'cloth')
    c.box(0, 2, 63, 46, 'K', 't')
    leaves(c, 1, 62, 3, 41)
    for j in range(4):
        for i in range(8):
            bloom(c, 1 + i * 8, 3 + j * 9 + (i % 2) * 3, (i // 2 * 3 + j * 2 + j // 2) % 8)
    return c.h_line(1, 62, 42, 'K').rect(1, 43, 62, 45, 'o').h_line(1, 62, 45, 't')


def hidden_counter(s):
    """the counter that is hard to find: flowers on it, before it, over its edge; a bell and a price list are all that peeps out. Four wide"""
    c = s.paper(4, 2, 'cloth')
    c.box(0, 8, 63, 30, 'K', 't').rect(1, 9, 62, 14, 'o').h_line(1, 62, 15, 'K')
    leaves(c, 1, 22, 5, 14, 2), leaves(c, 42, 62, 5, 14, 1), leaves(c, 1, 62, 18, 29, 3)
    for i in range(8):
        bloom(c, i * 8 + 1, 22 - i % 2 * 3, (0, 1, 4, 1, 3, 1, 6, 0)[i])
    for x, y, k in ((1, 1, 2), (8, 4, 5), (15, 2, 2), (42, 2, 4), (49, 4, 3), (56, 1, 4), (4, 10, 1), (52, 10, 0)):
        bloom(c, x, y, k)
    c.art(26, 6, ['  KK  ', ' KyyK ', 'KyyooK', 'KyyooK', 'KKKKKK'])
    return c.box(34, 5, 40, 13, 'K', '*').h_line(36, 38, 7, 'g').h_line(36, 38, 9, 'g').h_line(36, 38, 11, 'g')


# ------------------------------------------------------------------------------------------------ incense

JARS = [('r', 'R'), ('b', 'B'), ('y', 'o'), ('n', 'N'), ('v', 'V'), ('*', 'g'), ('o', 'R'), ('p', 'v'), ('B', 'k')]


def nine_jars(s, smoke=0):
    """nine jars on one long shelf, each with its own thread of smoke; nine wide, three high"""
    c = s.paper(9, 3, 'cloth')
    c.box(0, 32, 143, 46, 'K', 't').rect(1, 33, 142, 35, 'o').h_line(1, 142, 36, 'K')
    for k, (a, b) in enumerate(JARS):
        x = 2 + k * 16
        c.box(x, 38, x + 11, 44, 'k', 'k').rect(x + 1, 39, x + 10, 43, 't')
        cx = x + 5.5
        if k % 3 == 0:
            c.box(x - 1, 18, x + 12, 32, 'K', a).rect(x + 9, 19, x + 11, 31, b).box(x, 15, x + 11, 19, 'K', a).rect(x + 8, 16, x + 10, 18, b)
        elif k % 3 == 1:
            ellipse(c, cx, 25, 7.4, 7.4, lambda u, v, d: 'K' if d > .87 else b if u + v > 4 else a)
            c.box(x + 1, 15, x + 10, 19, 'K', a).rect(x + 7, 16, x + 9, 18, b)
        else:
            polygon(c, [(x + 2, 17), (x + 9, 17), (x + 9, 21), (x + 13, 30), (x + 11, 32), (x, 32), (x - 2, 30), (x + 2, 21)], 'K')
            polygon(c, [(x + 3, 18), (x + 8, 18), (x + 8, 21), (x + 11.6, 30), (x + 10, 31), (x + 1, 31), (x - .6, 30), (x + 3, 21)], lambda u, v: b if u - x + (v - 24) * .4 > 8 else a)
            c.box(x + 1, 15, x + 10, 18, 'K', b)
        c.rect(x + 1, 23, x + 2, 27, '*' if a != '*' else 'w').h_line(x + 4, x + 8, 28, 'y' if a not in 'yo*' else 'R').rect(x + 3, 15, x + 8, 16, 'k')
        for y in range(0, 16):
            u = x + 5 + math.sin((y + smoke * 4) * .55 + k * 1.7) * (3.6 - y * .2)
            c.rect(int(u), y, int(u) + (2 if y < 7 else 1), y, 'w'), c.dot(int(u), y, 'g' if y < 3 else '*')
    return c


# ------------------------------------------------------------------------------------------------ herbs

def bundle(c, x, y, k):
    """a bunch of herbs upside down on its string, 14 wide, 20 high"""
    a, b, tip = [('n', 'N', 'v'), ('n', 'N', 'y'), ('y', 't', 'o'), ('n', 'N', 'r'), ('t', 'k', '*'), ('n', 'N', 'p')][k % 6]
    c.v_line(x + 6, y - 3, y + 1, 'w').v_line(x + 7, y - 3, y + 1, 'g')
    polygon(c, [(x + 5, y), (x + 8, y), (x + 9, y + 5), (x + 14, y + 13), (x + 12, y + 18), (x + 7, y + 20), (x + 1, y + 18), (x - .5, y + 13), (x + 4, y + 5)], 'K')
    polygon(c, [(x + 6, y + 1), (x + 7.6, y + 1), (x + 8, y + 5.5), (x + 13, y + 13), (x + 11, y + 17), (x + 7, y + 19), (x + 2, y + 17), (x + .7, y + 13), (x + 5, y + 5.5)],
            lambda u, v: 'K' if (u + v // 3 * 2) % 5 == 0 and v > y + 9 else b if (u - x + v // 2) % 4 == 0 or u > x + 9 else a)
    for u, v in ((2, 15), (6, 17), (10, 15), (4, 12), (8, 13)):
        c.rect(x + u, y + v, x + u + 1, y + v + 1, tip)
    return c.rect(x + 4, y + 4, x + 9, y + 5, 'r' if tip != 'r' else 'y')


def beam_of_herbs(s, n=5):
    """a beam across the room with a bundle on every tile; two high, over the player; it is laid from wall to wall"""
    c = s.paper(n, 2, 'cloth')
    e = n * 16 - 1
    c.rect(0, 0, e, 7, 'K').rect(0, 1, e, 6, 't').h_line(0, e, 1, 'o').h_line(0, e, 6, 'k')
    for i in range(n):
        bundle(c, 1 + i * 16, 10, (0, 1, 2, 3, 4)[i % 5])
    return c


def herbs_on_the_wall(s):
    """bundles on a pole before the wall, four wide, two high"""
    c = s.paper(4, 2, 'cloth')
    c.box(0, 2, 63, 6, 'K', 'o').h_line(1, 62, 5, 't')
    for i in range(4):
        bundle(c, 1 + i * 16, 9, (3, 0, 1, 2)[i])
    return c


def drawers(s):
    """a chest of many small drawers with jars on it, three wide"""
    c = s.paper(3, 3, 'oak')
    slab(c, 0, 14, 47, 44, 'l', 'm', 'd', 'K')
    c.rect(1, 15, 46, 17, 'l').h_line(1, 46, 18, 'K')
    for j in range(3):
        for i in range(6):
            c.box(1 + i * 8, 20 + j * 8, 6 + i * 8, 25 + j * 8, 'd', 'l' if (i + j) % 5 == 0 else 'm').dot(3 + i * 8, 23 + j * 8, 'K').dot(4 + i * 8, 23 + j * 8, 'y')
    for i, a in enumerate(('g', 'r', 'y', 'o', 'v')):
        c.box(2 + i * 9, 3, 9 + i * 9, 14, 'K', 'w').rect(3 + i * 9, 7, 8 + i * 9, 13, a).rect(3 + i * 9, 1, 8 + i * 9, 3, 'd').h_line(3 + i * 9, 8 + i * 9, 1, 'K').v_line(4 + i * 9, 4, 11, '*')
    return c


def stool(s):
    """a round stool with a red seat, one wide"""
    c = s.paper(1, 1, 'cloth')
    for x in (3, 11):
        c.box(x, 8, x + 1, 14, 'K').v_line(x, 9, 13, 't')
    c.fill(lambda x, y: ((x - 7.5) / 6.4) ** 2 + ((y - 7) / 4.4) ** 2 <= 1, 'K').fill(lambda x, y: ((x - 7.5) / 5.3) ** 2 + ((y - 6) / 2.9) ** 2 <= 1, 'r')
    return c.h_line(5, 9, 4, 'p')


def sacks(s):
    """two open sacks, of dried leaves and of yellow resin: two wide"""
    c = s.paper(2, 1, 'cloth')
    for x, a, b in ((1, 'n', 'N'), (16, 'y', 'o')):
        c.box(x + 1, 5, x + 12, 15, 'K', 'o').v_line(x + 2, 7, 14, 'y').v_line(x + 11, 6, 14, 't').h_line(x + 2, x + 11, 14, 't').box(x, 3, x + 13, 7, 'K', 'y')
        c.fill(lambda u, v: x + 1 <= u <= x + 12 and 1 <= v <= 5 and abs(u - x - 6.5) < 2 + (v - 1) * 1.4, lambda u, v: a if (u + v) % 3 else b)
        c.h_line(x + 5, x + 8, 0, 'K')
    return c


def mortar_table(s):
    """a table with a mortar, bitter roots and a pair of scales, three wide"""
    c = s.paper(3, 2, 'cloth')
    for x in (3, 40):
        c.box(x, 22, x + 4, 31, 'K', 't')
    c.box(0, 9, 47, 24, 'K', 'o').h_line(1, 46, 20, 'K').rect(1, 21, 46, 23, 't')
    c.art(4, 4, ['       KK ', '      KwK ', ' KKKKKwKKK', 'KggggwgggK', 'K********K', ' K*ww*wwK ', ' K*wwwwgK ', '  KKKKKK  '])
    c.art(17, 10, [' K K  K', 'KNKnKKnK', ' KnNnNK ', 'KKtttKKK', 'KtoKoottK', ' KKKKKKK '])
    c.v_line(37, 1, 13, 'K').v_line(38, 1, 13, 'y').h_line(30, 45, 3, 'K').h_line(31, 44, 2, 'y').h_line(34, 41, 14, 'K').h_line(35, 40, 13, 'y')
    for x in (28, 41):
        c.dot(x + 2, 4, 'g').dot(x + 1, 6, 'g').dot(x + 3, 6, 'g').h_line(x, x + 4, 8, 'K').h_line(x, x + 4, 7, 'y')
    return c.rect(29, 5, 31, 6, 'n')


# ------------------------------------------------------------------------------------------------ shirts

SHIRTS = [('n', 'N', '*'), ('b', 'B', '*'), ('r', 'R', 'y'), ('o', 't', '*'), ('v', 'V', 'k'), ('p', 'v', '*'), ('t', 'k', 'y'), ('*', 'w', 'b'), ('k', 'K', 'r'), ('B', 'V', 'o')]


def shirt(c, x, y, k):
    """a shirt of one gym on its hanger, 15 wide, 24 high, with its shorts below"""
    a, b, m = SHIRTS[k]
    c.v_line(x + 7, y - 4, y - 1, 'g').h_line(x + 6, x + 8, y - 4, 'K')
    c.art(x, y, ['   KKKK KKKK   '[:15], '  KaaaK KaaaK  ', ' KaaaamKmaabbK ', 'KaaaaaamaaaabbK', 'KaaKaaaaaaaKbbK', 'KaaKaaaaaabKbbK', ' KKKaammmabKKK ', '   KaamaaabK   ', '   KaaamaabK   ', '   KaaaamabK   ', '   KaammmabK   ', '   KaaaaabbK   ',
                    '   KabbbbbbK   ', '   KKKKKKKKK   '], {'a': a, 'b': b, 'm': m})
    return c.art(x + 3, y + 13, ['KKKKKKKKK', 'KmmmKmmmK', 'KaaaKaabK', 'KaabKaabK', 'KKKK KKKK'], {'a': a, 'b': b, 'm': m})


def long_rail(s):
    """ten wide, three high: one long brass rail, a shirt of a gym on every tile, a lit board of crests over it"""
    c = s.paper(10, 3, 'cloth')
    c.box(0, 1, 159, 10, 'K', 'k').h_line(1, 158, 2, 'g')
    for k in range(10):
        a, b, m = SHIRTS[k]
        ball(c, 7.5 + k * 16, 6, 3.6, (a if a != 'k' else 'g', a if a != 'k' else 'g', b), 'K')
        c.dot(7 + k * 16, 6, m).dot(8 + k * 16, 6, m)
    c.h_line(0, 159, 14, 'K').h_line(0, 159, 15, 'y').h_line(0, 159, 16, 'K')
    for x in (0, 158):
        c.v_line(x, 14, 45, 'K').v_line(x + 1, 14, 45, 'K')
    for k in range(10):
        shirt(c, k * 16, 19, k)
    c.box(2, 43, 157, 46, 'K', 'g').h_line(3, 156, 44, 'w')
    return c


def dresser_doll(s, k):
    """a doll in a gym's shirt, 1 x 2"""
    c = s.paper(1, 2, 'cloth')
    ellipse(c, 7.5, 4, 3.6, 4.2, lambda u, v, d: 'K' if d > .8 else '*' if u < 1 else 'w')
    a, b, m = SHIRTS[k]
    c.art(0, 8, ['   KKKKKKKKK   ', '  KaamKKmabbK  ', ' KaaaammaaabbK ', 'KaaKaaaaaaKbbK '[:15], 'KKKKaaaaabKKKK ', '   KaammabK    ', '   KaaammbK    ', '   KaaaabbK    ', '   KKKKKKKK    ', '   KmmmmmmK    ', '   KaaKKabK    ', '   KKK  KKK    '], {'a': a, 'b': b, 'm': m})
    return c.v_line(7, 20, 28, 'K').v_line(8, 20, 28, 'g').box(3, 28, 12, 30, 'K', 'g')


def cabin(s):
    """a changing cabin with a curtain, two by three"""
    c = s.paper(2, 3, 'cloth')
    c.box(1, 1, 30, 45, 'K', 'w').rect(4, 5, 27, 44, 'k').box(2, 3, 29, 6, 'K', 'y')
    for x in range(4, 28):
        c.v_line(x, 7, 40 - (x % 6 in (0, 5)), 'R' if x % 6 in (0, 1) else 'r' if x % 6 != 5 else 'K')
    return c.rect(4, 42, 27, 44, 'g').h_line(4, 27, 41, 'K')


def mirror(s):
    c = s.paper(1, 3, 'cloth')
    c.box(1, 3, 14, 42, 'K', 'o').box(3, 5, 12, 40, 'K', 'b')
    c.fill(lambda x, y: 4 <= x <= 11 and 6 <= y <= 39 and (x + y) % 17 < 5, '*')
    return c.rect(2, 43, 4, 45, 'K').rect(11, 43, 13, 45, 'K')


def folded(s):
    """a low table of folded shirts and a football, three wide"""
    c = s.paper(3, 2, 'cloth')
    c.box(0, 12, 47, 28, 'K', '*').h_line(1, 46, 21, 'g').rect(1, 22, 46, 27, 'w').h_line(1, 46, 21, 'K').rect(3, 28, 5, 31, 'K').rect(42, 28, 44, 31, 'K')
    for i, (a, b, d) in enumerate((('n', 'b', 'r'), ('p', 'o', 'v'))):
        for j, k in enumerate((a, b, d)):
            c.box(3 + i * 15, 13 - j * 4, 15 + i * 15, 18 - j * 4, 'K', k).h_line(7 + i * 15, 11 + i * 15, 14 - j * 4, '*')
    ellipse(c, 39, 11, 6, 6, lambda u, v, d: 'K' if d > .85 or u * u + v * v < 4 or abs(v) > 3.6 and abs(u) < 1.5 else '*' if u + v < 3 else 'w')
    return c
