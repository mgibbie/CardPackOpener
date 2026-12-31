"""What stands in the two eating houses of GALAR (suppers.py): a ship's dining room and a steak house. Walls are three rows of 16 pixels."""
import math

from galar_inside import ellipse, line, oval, polygon, slab
from rosetower import rose

FISH = {'big': ['   KKKKK      ', ' KKoooooKK  KK', 'KoooyyoooKKKoK', 'K*KoooooooooK ', 'KoooyyooooKKoK', ' KKoooooKK  KK', '   KKKKK      '],
        'flat': ['  KKK   ', ' KyyyK K', 'K*yryyKK', 'KKyryyyK', 'KyyryyKK', ' KyyyK K', '  KKK   '],
        'small': [' KKK  K', 'K*ppKKp', 'KppppppK', ' KKKKKpK']}


def fish(c, x, y, kind, swap='', flip=False):
    turn = {p[0]: p[1] for p in swap.split()}
    rows = [''.join(turn.get(p, p) for p in r.ljust(max(map(len, FISH[kind])))) for r in FISH[kind]]
    return c.art(x, y, [r[::-1] for r in rows] if flip else rows)


def fish_tank(s):
    """a tank of fish from the wall's rail down to the floor, six wide and four high"""
    c = s.paper(6, 4, 'cloth')
    slab(c, 1, 46, 94, 61, 'o', 't', 'k', 'K')
    for x in (4, 34, 64):
        c.box(x, 49, x + 27, 58, 'K', 't').h_line(x + 1, x + 26, 50, 'o').rect(x + 12, 53, x + 15, 54, 'y')
    c.box(0, 5, 95, 46, 'K', 'g').h_line(1, 94, 6, '*').h_line(1, 94, 45, 'k')
    c.box(3, 9, 92, 43, 'K', 'B')
    c.fill(lambda x, y: 4 <= x <= 91 and 10 <= y <= 42, lambda x, y: '*' if y == 11 else 'b' if y < 14 + 2 * math.sin(x * .3) or (x - y // 2) % 40 in (0, 1, 2, 3, 4) and y < 34 else 'B')
    c.fill(lambda x, y: 4 <= x <= 91 and 38 + 1.6 * math.sin(x * .25) < y <= 42, lambda x, y: 'y' if (x * 3 + y * 5) % 11 else 'o')
    for x, h in ((9, 18), (13, 12), (84, 20), (88, 13), (52, 9)):                    # weeds
        for y in range(h):
            u = int(x + 1.7 * math.sin(y * .7))
            c.rect(u, 39 - y, u + 1, 39 - y, 'n').dot(u + 2, 39 - y, 'N')
    ellipse(c, 34, 39, 7, 5, lambda p, q, e: 'K' if e > .87 else 'g' if p + q < 1 else 'k')
    ellipse(c, 44, 41, 5, 3.4, lambda p, q, e: 'K' if e > .84 else 'g' if p + q < 0 else 'k')
    fish(c, 20, 15, 'big'), fish(c, 62, 24, 'big', 'or yp', True)
    fish(c, 42, 24, 'flat'), fish(c, 70, 14, 'flat', '', True), fish(c, 18, 28, 'small'), fish(c, 47, 14, 'small', 'pv', True)
    for x, y in ((57, 33), (59, 28), (57, 23), (60, 18), (38, 30), (39, 24)):
        c.dot(x, y, '*').dot(x + 1, y, 'b').dot(x, y + 1, 'b')
    return c


def porthole(s):
    """a round window with brass bolts, the sea behind it"""
    c = s.paper(2, 2, 'cloth')
    r = lambda x, y: math.hypot(x - 15.5, y - 15.5)
    c.fill(lambda x, y: r(x, y) < 14.6, 'K').fill(lambda x, y: r(x, y) < 13.6, lambda x, y: 'y' if x + y < 32 else 'o').fill(lambda x, y: r(x, y) < 10, 'K')
    c.fill(lambda x, y: r(x, y) < 9, lambda x, y: 'b' if y < 15 else '*' if y == 15 or (x + y * 5) % 13 < 2 else 'B')
    c.rect(18, 8, 21, 9, '*').rect(9, 10, 13, 10, '*')
    for k in range(8):
        a = k * math.pi / 4 + .39
        c.dot(int(15.5 + 11.9 * math.cos(a) + .5), int(15.5 + 11.9 * math.sin(a) + .5), 'K')
    return c


def sea_window(s):
    """the great window by which the chairman eats: the sea, a ship far out, curtains the colour of roses; five wide, three high"""
    c = s.paper(5, 3, 'cloth')
    c.box(3, 5, 76, 42, 'K', '*').box(6, 8, 73, 39, 'K', 'b')
    c.fill(lambda x, y: 7 <= x <= 72 and 9 <= y <= 38, lambda x, y: 'b' if y < 24 else '*' if y == 24 or y > 25 and (x * 2 + y * 9) % 27 < 4 else 'B')
    for x, y, w in ((14, 13, 11), (50, 16, 13)):
        c.h_line(x, x + w, y, '*').h_line(x + 2, x + w - 3, y - 1, '*').h_line(x + 4, x + w + 3, y + 1, '*')
    polygon(c, [(29, 21), (47, 21), (44, 27), (32, 27)], 'K')
    polygon(c, [(31, 22), (45, 22), (43, 26), (33, 26)], 'r')
    c.box(34, 17, 41, 21, 'K', '*').rect(37, 12, 39, 16, 'K').rect(38, 13, 38, 15, 'y')
    c.v_line(27, 8, 38, '*').v_line(28, 8, 38, 'g').v_line(51, 8, 38, '*').v_line(52, 8, 38, 'g')
    for k in range(12):
        for x in (4 + k, 75 - k):
            c.v_line(x, 7, 40 - k * k // 5, 'R' if k % 4 == 3 else 'p' if k % 4 == 1 else 'r')
    c.box(1, 40, 78, 44, 'K', '*').h_line(2, 77, 43, 'g')
    return c.box(0, 3, 79, 7, 'K', 'y').h_line(1, 78, 6, 'o')


def wheel(s):
    """a ship's wheel on the wall, two by two"""
    c = s.paper(2, 2, 'cloth')
    for k in range(4):
        a = k * math.pi / 4
        line(c, 15.5 + 14 * math.cos(a), 15.5 + 14 * math.sin(a), 15.5 - 14 * math.cos(a), 15.5 - 14 * math.sin(a), 1.9, 'K')
    r = lambda x, y: math.hypot(x - 15.5, y - 15.5)
    c.fill(lambda x, y: 6.6 < r(x, y) < 11.6, 'K').fill(lambda x, y: 7.6 < r(x, y) < 10.6, lambda x, y: 'o' if x + y < 31 else 't')
    for k in range(4):
        a = k * math.pi / 4
        line(c, 15.5 + 13 * math.cos(a), 15.5 + 13 * math.sin(a), 15.5 - 13 * math.cos(a), 15.5 - 13 * math.sin(a), .8, 'o')
    return c.fill(lambda x, y: r(x, y) < 4, 'K').fill(lambda x, y: r(x, y) < 3, 'y')


def anchor(s):
    c = s.paper(2, 2, 'cloth')
    for m, k in ((1.2, 'K'), (0, 'k')):
        c.rect(int(14.6 - m), int(7 - m), int(16.6 + m), int(27 + m), k).rect(int(9.4 - m), int(9.4 - m), int(21.6 + m), int(11 + m), k)
        c.fill(lambda x, y: 8.6 - m < math.hypot(x - 15.5, y - 17) < 11 + m and y > 20 - m, k)
    ellipse(c, 15.5, 5, 4, 4, lambda p, q, e: 'K' if e > .78 or e < .32 else 'k')
    for x in (5, 26):
        polygon(c, [(x - 3.4, 21), (x + 3.4, 21), (x, 15)], 'K')
    c.v_line(15, 8, 26, 'g').h_line(10, 20, 10, 'g')
    return c


def laid_table(s, what):
    """two wide, two high: 'sea' white cloth, a fish and a glass; 'crab' the same with a red crab; 'steak' bare wood, a steak that steams; 'rose' a golden cloth, one rose, a card"""
    c = s.paper(2, 2, 'cloth')
    if what == 'steak':
        for x in (3, 26):
            c.box(x, 21, x + 2, 30, 'K', 't')
        c.box(0, 4, 31, 23, 'K', 'o').h_line(1, 30, 18, 'K').rect(1, 19, 30, 22, 't')
        for x in (7, 24):
            ellipse(c, x, 11, 6.6, 4.8, lambda p, q, e: 'K' if e > .85 else '*' if e > .66 else 'R' if q > .5 else 'r')
            c.h_line(x - 2, x + 1, 10, 'p').rect(x + 2, 12, x + 3, 13, 'n')
        return c.box(14, 7, 17, 14, 'K', 'y').h_line(15, 16, 7, '*')
    cloth, shade = ('y', 'o') if what == 'rose' else ('*', 'g')
    c.box(0, 4, 31, 27, 'K', cloth).rect(1, 21, 30, 26, cloth).h_line(1, 30, 20, shade)
    for x in range(1, 31):
        if x % 8 < 2:
            c.v_line(x, 21, 26, shade)
        if x % 8 in (3, 4, 5):
            c.dot(x, 27, 'K' if x % 8 != 4 else 0)
    if what == 'rose':
        c.box(13, 11, 18, 18, 'K', '*').v_line(17, 12, 17, 'g')
        rose(c, 15.5, 7, 5, False)
        c.box(22, 11, 28, 16, 'K', '*').h_line(24, 26, 13, 'R')
        return c.art(4, 11, [' KKKKK ', 'K*****K', 'K*ggg*K', ' KKKKK '])
    ellipse(c, 11, 12, 9.4, 5.6, lambda p, q, e: 'K' if e > .9 else 'g' if e > .72 else '*')
    if what == 'crab':
        c.art(4, 7, [' KK       KK ', 'KrK K   K KrK', 'KrrK KKK KrrK', ' KrKrrprrKrK ', '  KKrrrrrKK  ', ' K KrRRRrK K ', '    KKKKK    '])
    else:
        c.art(5, 10, ['  KKKK  K', ' KoooyKKo', 'KKooooooK', ' KKKKKKKo'])
    return c.box(23, 7, 28, 14, 'K', 'b').h_line(24, 27, 8, '*').rect(25, 15, 26, 16, 'K').h_line(23, 28, 17, 'K')


def chair(s, side):
    c = s.paper(1, 1, 'cloth')
    c.box(2, 6, 13, 11, 'K', 'r').h_line(3, 12, 7, 'p').h_line(3, 12, 10, 'R').rect(3, 12, 4, 15, 'K').rect(11, 12, 12, 15, 'K').box(1, 0, 4, 12, 'K', 't').v_line(2, 1, 11, 'o')
    if side == 'left':
        c.px = c.px[:, ::-1].copy()
    return c


def counter(s, ship):
    """five wide and two high, the cook stands in its first row between the ends"""
    c = s.paper(5, 2, 'cloth')
    a, b = ('b', 'B') if ship else ('r', 'R')
    c.box(0, 11, 79, 31, 'K', 't').rect(1, 12, 78, 15, 'o' if not ship else '*').h_line(1, 78, 16, 'K')
    for i in range(5):
        c.box(2 + i * 16, 19, 13 + i * 16, 28, 'K', b).h_line(3 + i * 16, 12 + i * 16, 20, a)
    for x in (0, 65):
        c.box(x, 5, x + 14, 12, 'K', 'g').h_line(x + 1, x + 13, 6, '*')
    if ship:                                                            # the catch lies on ice
        c.box(19, 7, 60, 14, 'K', '*')
        for x in range(21, 59, 4):
            c.rect(x, 12, x + 1, 13, 'b')
        for x, k in ((21, 'o'), (34, 'B'), (47, 'r')):
            c.art(x, 7, ['  KKKKK  K', ' K%s%s%s%s%sKK%s' % ((k,) * 6), 'K*%s%s%s%s%s%s%sK' % ((k,) * 7), ' KKKKKKKK%s' % k])
    else:                                                               # the meat under a cover, knives, a loaf
        c.box(20, 9, 41, 14, 'K', '*')
        ellipse(c, 30.5, 9, 9, 7, lambda p, q, e: 0 if q > 3 else 'K' if e > .86 else '*' if p + q < -5 else 'g')
        c.rect(30, 0, 31, 2, 'K')
        ellipse(c, 53, 11, 8, 4.4, lambda p, q, e: 'K' if e > .84 else 'y' if q < 0 else 'o')
        c.v_line(50, 9, 11, 't').v_line(54, 9, 11, 't')
    return c


# ------------------------------------------------------------------------------------------------ the steak house

SAD = ['    KKKKKKK    ', '  KKhhhhhhhKK  ', ' KhhhhhhhhhhhK ', ' KhhhhhhhhhhhK ', 'KhhhhhhhhhhhhhK', 'KhhfffffffffhhK', 'KhffffffffffhhK', 'KhfKKfffKKffhhK', ' KfbKffffbKffK ', ' KfbffffbbffKK ', '  K*fffKKf*fK  ', '   KbfffffbK   ', '   KKKKKKKKK   ',
       '  KccccccccCK  ', ' KcccccccccCCK ', ' KcCcccccccKCK ', ' KcCcccccccKCK ', ' KfKccccccCKfK ', '  KKyyyyyyyKK  ', '   KccccccCK   ', '   KccKKcCCK   ', '   KkkK KkkK   ', '   KKKK KKKK   ']


def sad_heroes(s):
    """an old cloth as high as the wall, six wide: two young heroes who weep, their sword and shield laid down between them, a black cloud above"""
    c = s.paper(6, 3, 'weave')
    c.box(0, 1, 95, 5, 'K', 'y').h_line(1, 94, 4, 'o').box(3, 5, 92, 44, 'K', 'R')
    c.fill(lambda x, y: 4 <= x <= 91 and 6 <= y <= 43 and (x < 7 or x > 88 or y > 40), lambda x, y: 'y' if (x + y) % 6 == 0 or (x - y) % 6 == 0 else 'r')
    c.box(7, 5, 88, 40, 'K', 'g')
    c.fill(lambda x, y: 8 <= x <= 87 and 6 <= y <= 39, lambda x, y: 'k' if y < 11 + 2.6 * math.sin(x * .42) else 'v' if y < 14 + 2.6 * math.sin(x * .42) else 't' if y > 34 else 'g')
    c.fill(lambda x, y: 8 <= x <= 87 and 16 <= y <= 33 and (x * 2 + y) % 14 == 0 and y % 6 < 3, 'v')      # thin rain
    for x, swap, flip in ((19, 'cr CR ho', False), (61, 'cB Ck ht', True)):
        turn = {p[0]: p[1] for p in swap.split()}
        turn.update({'b': 'b', 'k': 'k'})
        rows = [''.join(turn.get(p, p) for p in r) for r in SAD]
        c.art(x, 14, [r[::-1] for r in rows] if flip else rows)
    c.art(38, 30, ['   K               ', '  KoK              ', 'KKKoKKKKKKKKKKKK   ', 'KtKo*************K ', 'KKKoKKKKKKKKKKKK   ', '  KoK              ', '   K               '])
    c.art(42, 19, [' KKKKKKKKK ', 'KyyyyyyyyyK', 'KyBByyyBByK', 'KyBByyyBByK', 'KyyyyyyyyyK', 'KoyBByBByoK', ' KoyByByoK ', '  KoyyyoK  ', '   KKKKK   '])
    for x in range(4, 92):
        c.dot(x, 45, 'y' if x % 4 < 2 else 'K').dot(x, 46, 'o' if x % 4 < 2 else 0)
    return c


def grill(s):
    """an open grill under its hood, steaks over the coals: four wide, four high"""
    c = s.paper(4, 4, 'cloth')
    polygon(c, [(20, 0), (43, 0), (62, 17), (1, 17)], 'K')
    polygon(c, [(21, 1), (42, 1), (59, 16), (4, 16)], lambda x, y: '*' if x < 25 - y * .7 else 'g' if x < 44 + y * .5 else 'k')
    c.box(0, 16, 63, 21, 'K', 'y').h_line(1, 62, 20, 'o')
    c.rect(4, 22, 59, 40, 'K').rect(5, 22, 58, 39, 'k')
    for x in range(8, 57):
        h = 8 + 5 * math.sin(x * .8) + 3 * math.sin(x * .37)
        for k in range(int(h)):
            c.dot(x, 40 - k, 'y' if k < h * .4 else 'o' if k < h * .72 else 'r')
    slab(c, 0, 40, 63, 62, 'r', 'R', 'k', 'K')
    c.box(3, 38, 60, 46, 'K', 'k')
    for x in range(5, 60, 4):
        c.v_line(x, 39, 45, 'g')
    for x in (8, 26, 44):
        c.art(x, 37, ['   KKKKKK  ', ' KKrrrrrrK ', 'KrrppRrrrrK', 'KrRrrrpRrtK', ' KKtttttKK ', '   KKKKK   '])
    c.box(6, 50, 57, 59, 'K', 'R')
    for x in range(9, 56, 6):
        c.box(x, 52, x + 3, 57, 'K', 'o')
    return c


def barrel(s):
    c = s.paper(1, 2, 'cloth')
    c.fill(lambda x, y: 5 <= y <= 30 and abs(x - 7.5) < 6.4 + 1.2 * math.sin((y - 5) * math.pi / 25), 'K')
    c.fill(lambda x, y: 6 <= y <= 29 and abs(x - 7.5) < 5.4 + 1.2 * math.sin((y - 5) * math.pi / 25), lambda x, y: 'k' if y in (11, 12, 23, 24) else 't' if x % 4 == 3 or x > 10 else 'o')
    ellipse(c, 7.5, 5.5, 6.4, 3.2, lambda p, q, e: 'K' if e > .8 else 't')
    return c


def wall_lamp(s):
    """a lamp of brass on the wall, one by two"""
    c = s.paper(1, 2, 'cloth')
    c.box(6, 12, 9, 25, 'K', 'o').box(4, 24, 11, 27, 'K', 'o')
    polygon(c, [(4, 2), (12, 2), (15, 14), (1, 14)], 'K')
    return polygon(c, [(5, 3), (11, 3), (13.6, 13), (2.4, 13)], lambda x, y: '*' if y > 9 else 'y')


def horns(s):
    """the horned head of a cattle POKéMON carved in wood, over the bar: three wide, two high"""
    c = s.paper(3, 2, 'cloth')
    for side in (-1, 1):
        for t in range(40):
            a = t / 39
            x, y = 23.5 + side * (8 + 13 * math.sin(a * 1.9)), 14 - 11 * a * a - 1 * math.sin(a * 3)
            c.fill(lambda u, v, x=x, y=y, a=a: math.hypot(u - x, v - y) < 3.6 - a * 2.2, 'K')
        for t in range(40):
            a = t / 39
            x, y = 23.5 + side * (8 + 13 * math.sin(a * 1.9)), 14 - 11 * a * a - 1 * math.sin(a * 3)
            c.fill(lambda u, v, x=x, y=y, a=a: math.hypot(u - x, v - y) < 2.5 - a * 2, '*' if side < 0 else 'g')
    polygon(c, [(13, 9), (34, 9), (33, 21), (28, 29), (19, 29), (14, 21)], 'K')
    polygon(c, [(14.5, 10), (32.5, 10), (31.5, 21), (27, 28), (20, 28), (15.5, 21)], lambda x, y: 'o' if x < 25 else 't')
    c.rect(17, 14, 19, 16, 'K').rect(28, 14, 30, 16, 'K').box(19, 22, 28, 27, 'K', 'y').rect(21, 24, 22, 25, 'K').rect(25, 24, 26, 25, 'K')
    return c
