"""AlolaPaniolaInside: the tavern of Paniola Town with its swing doors and a bar as long as the street, and the nursery of the ranch, a barn
full of straw round a box of glass with one EGG in it."""
import math

import inside as i
import town_rooms as t
from canvas import Canvas
from inside import AGAINST, COUNTER, FIT, FREE, FREE3, GEAR, SEA, WALL, WAY, block, disc, ellipse

LOOKS = {
    # striped paper over dark boards, wide worn planks
    'saloon': '3f2a2e fff1cf f0d3a0 e2bb82 9c5f3c 7e4834 633630 472a2c c98f5c bf8452 ad754c a87550 9d6b4a 8b5c42 e8b84a',
    # red boards with white battens, straw
    'barn': '4a2a30 fff6e2 d4685a bd5049 a8413f 8d3438 702a33 4e2430 f0d482 e6c56c cba04c c9a95e bf9a50 a37e40 f6eedc'}


def saloon_top(x, y):
    return '*' if y == 12 else 'd' if y > 13 else 'K' if y == 13 else 'v' if x % 8 in (0, 1, 2) else 'w'


def saloon_low(x, y):
    if y > 12:
        return {13: 'd', 14: 'D', 15: 'K'}[y]
    return 'l' if y == 0 else 'K' if x % 16 == 15 else 'l' if x % 16 == 0 or y == 3 and 3 < x < 12 or x == 3 and 3 < y < 11 else 'D' if y == 11 and 3 < x < 12 or x == 12 and 3 < y < 11 else 'm'


def saloon_floor(x, y):
    v = y % 8
    return 'f' if v == 7 or x == 5 and y < 8 else 'b' if v == 3 and x > 7 or v == 5 and y > 8 and 1 < x < 8 else 'a'


def barn_top(x, y):
    return 'd' if x % 8 == 7 else 'v' if x % 8 == 0 else 'w' if y == 7 else 'm' if y == 15 else 'v' if x % 8 == 1 and y % 5 == 2 else 'l'


def barn_low(x, y):
    if y > 12:
        return {13: 'd', 14: 'D', 15: 'K'}[y]
    return 'y' if y in (0, 1) else 'd' if y == 2 or x % 8 == 7 else 'v' if x % 8 == 0 else 'l'


def straw(x, y):
    """trodden straw: a few stalks, always the same ones"""
    for a, b, n, d in ((2, 3, 5, 1), (9, 6, 5, -1), (4, 11, 4, -1), (11, 13, 4, 1), (12, 1, 3, 1)):
        if 0 <= x - a < n and y == b + d * ((x - a) // 2):
            return 'f'
        if 0 <= x - a < n and y == b + d * ((x - a) // 2) + 1:
            return 'b'
    return 'a'


def bar(n=12):
    """the bar: a long top of polished wood, a brass rail and mugs on it, n wide and two high; FIT"""
    c, e = Canvas(n * 16, 32, FIT), n * 16 - 1
    c.box(0, 9, e, 31, 'K', 'm').rect(1, 10, e - 1, 15, 'l').h_line(1, e - 1, 10, 'w').h_line(1, e - 1, 16, 'K').h_line(1, e - 1, 17, 'd')
    for x in range(0, n * 16, 16):
        c.box(x + 2, 19, x + 13, 25, 'D', 'd').h_line(x + 3, x + 12, 19, 'D').v_line(x + 3, 20, 24, 'm')
    c.h_line(1, e - 1, 27, 'K').h_line(1, e - 1, 28, 'y').h_line(1, e - 1, 29, 'Y').h_line(1, e - 1, 30, 'K')
    for k in range(1, n, 2):                   # mugs of milk
        x = k * 16 + (2 if k % 4 == 1 else 6)
        if x < e - 10:
            c.art(x, 4, ['KKKKKK  ', 'K****KKK', 'K*wwwK K', 'K*wwvK K', 'K*wwvKK ', 'K*wvvK  ', 'KKKKKK  '])
    return c


def bottles(n=8):
    """the shelves behind the bar with a mirror in the middle, n wide; FIT"""
    c, e = Canvas(n * 16, 32, FIT), n * 16 - 1
    c.box(0, 5, e, 30, 'K', 'd').h_line(1, e - 1, 6, 'l').rect(2, 8, e - 2, 17, 'D').rect(2, 20, e - 2, 28, 'D').h_line(1, e - 1, 18, 'K').h_line(1, e - 1, 19, 'l')
    kinds = (('*', 'v'), ('r', 'u'), ('y', 'Y'), ('g', 'G'), ('*', 'v'), ('l', 'm'))
    for row, y in enumerate((17, 28)):
        for k in range((n * 16 - 6) // 6):
            x = 4 + k * 6
            if abs(x + 2 - e / 2) < 19:
                continue
            a, b = kinds[(k * 5 + row * 3) % 6]
            h = 7 if (k + row) % 3 else 6
            c.box(x, y - h + 2, x + 4, y, 'K', a).v_line(x + 3, y - h + 3, y - 1, b).rect(x + 1, y - h, x + 3, y - h + 2, 'K').dot(x + 2, y - h + 1, a)
    m = n * 8 - .5
    c.box(round(m - 17), 7, round(m + 17), 28, 'K', 'Y').box(round(m - 15), 9, round(m + 15), 26, 'K', 'g').h_line(round(m - 16), round(m + 16), 8, 'y')
    for k in range(12):
        c.dot(round(m) - 2 - k // 2, 12 + k, '*').dot(round(m) - 1 - k // 2, 12 + k, '*').dot(round(m) + 7 - k // 2, 12 + k, '*')
    return c


def swing_doors():
    """the swing doors over the way out, four wide and two high; the player walks under their upper row; SEA wood"""
    c = Canvas(64, 32, FIT)
    for x, w in ((0, 6), (56, 7)):             # the wall beside them runs up to their posts
        for y, a in ((5, 'K'), (6, 'w'), (7, 'l'), (8, 'l'), (9, 'K'), (10, 'D'), (26, 'K'), (27, 'd'), (28, 'd'), (29, 'K')):
            c.h_line(x, x + w, y, a)
        c.rect(x, 11, x + w, 25, 'm')
    for x in (6, 52):
        c.box(x, 0, x + 5, 31, 'K', 'm').v_line(x + 1, 1, 30, 'l').v_line(x + 4, 1, 30, 'd').box(x - 2, 0, x + 7, 3, 'K', 'l')
    for x, turn in ((12, 0), (33, 1)):
        top = lambda u: 5 + (u if turn else 18 - u) * .28
        for u in range(19):
            y0 = round(5 - 3 * math.sin((u if not turn else 18 - u) / 18 * math.pi / 2)) + 3
            for y in range(y0, 23):
                a = 'K' if y in (y0, 22) or u in (0, 18) else 'l' if y == y0 + 1 or u == 1 else 'm' if u in (2, 3, 15, 16) or y > 19 or y < y0 + 4 else 'lmdD'[(y - y0) % 4]
                c.dot(x + u, y, a)
    return c.dot(29, 14, 'y').dot(34, 14, 'y')


def half_wall():
    """a wall of boards to the hip, the swing doors' neighbour on both sides, two wide and two high; FIT"""
    c = Canvas(32, 32, FIT)
    c.box(-1, 8, 32, 29, 'K', 'm').rect(0, 5, 31, 9, 'K').rect(0, 6, 31, 8, 'l').h_line(0, 31, 6, 'w').h_line(0, 31, 10, 'D').rect(0, 26, 31, 28, 'd').h_line(0, 31, 26, 'K')
    for x in range(0, 32, 8):
        c.v_line(x, 11, 25, 'K').v_line(x + 1, 11, 25, 'l').v_line(x + 7, 11, 25, 'd')
    return c


def barrel_table():
    """a barrel for a table with two stools, three wide and two high; FIT"""
    c = Canvas(48, 32, FIT)
    c.fill(lambda x, y: 9 <= y <= 28 and abs(x - 23.5) <= 9.5 + 1.6 * math.sin((y - 9) / 19 * math.pi), 'K').fill(lambda x, y: 9 <= y <= 27 and abs(x - 23.5) <= 8.5 + 1.6 * math.sin((y - 9) / 19 * math.pi), 'm')
    for x in (18, 23, 28):
        c.v_line(x, 13, 27, 'd')
    c.rect(15, 13, 17, 27, 'l').h_line(13, 34, 17, 'G').h_line(13, 34, 18, 'K').h_line(13, 34, 24, 'G').h_line(13, 34, 25, 'K')
    c.fill(ellipse(23.5, 8.5, 13, 6), 'K').fill(ellipse(23.5, 7.8, 12, 5), 'l').fill(ellipse(22, 6.6, 7, 2), 'w')
    c.art(17, 3, ['KKKKK ', 'K**vKK', 'K*wvKK', 'KKKKK ']).art(26, 5, [' KKKK ', 'KyyyYK', 'KYYYYK', ' KKKK '])
    for x in (1, 36):
        c.fill(ellipse(x + 5, 17, 5.6, 3.6), 'K').fill(ellipse(x + 5, 16.6, 4.6, 2.6), 'r').h_line(x + 2, x + 6, 15, 'w').box(x + 2, 20, x + 3, 27, 'K', 'd').box(x + 7, 20, x + 8, 27, 'K', 'd')
    return c


def piano():
    """an upright piano with candles, three wide and three high; FIT"""
    c = Canvas(48, 48, FIT)
    c.box(1, 6, 46, 45, 'K', 'd').rect(2, 7, 45, 9, 'l').h_line(2, 45, 7, 'w').box(5, 12, 21, 22, 'D', 'm').box(26, 12, 42, 22, 'D', 'm').h_line(2, 45, 10, 'K')
    c.box(0, 25, 47, 33, 'K', 'l').rect(3, 27, 44, 31, '*').h_line(3, 44, 31, 'v')
    for x in range(5, 44, 3):
        c.v_line(x, 27, 31, 'v')
        if x % 7 not in (0, 4):
            c.rect(x, 27, x + 1, 29, 'K')
    c.box(5, 36, 42, 43, 'D', 'm').box(16, 13, 31, 24, 'K', '*')
    for y in (16, 19, 22):
        c.h_line(18, 29, y, 'v')
    for x, y in ((19, 15), (23, 17), (27, 15), (21, 20)):
        c.dot(x, y, 'K').dot(x + 1, y, 'K')
    for x in (6, 38):
        c.box(x, 1, x + 3, 7, 'K', '*').dot(x + 1, 0, 'y').dot(x + 2, 0, 'Y')
    return c


def horns():
    """the horns of a TAUROS over a brand burnt in a board, three wide; FIT"""
    c = Canvas(48, 32, FIT)
    c.box(14, 11, 33, 29, 'K', 'm').h_line(15, 32, 12, 'l').h_line(15, 32, 28, 'd')
    for a in (-1, 1):
        for k in range(18):
            x = 23.5 + a * (4 + k * .95)
            y = 15 - (3 * math.sin(k / 17 * math.pi) * -.9) - (k / 17) ** 3 * 9
            r = 2.6 - k * .11
            c.fill(ellipse(x, y, r + 1, r + 1), 'K')
        for k in range(18):
            x = 23.5 + a * (4 + k * .95)
            y = 15 - (3 * math.sin(k / 17 * math.pi) * -.9) - (k / 17) ** 3 * 9
            r = 2.6 - k * .11
            c.fill(ellipse(x, y, r, r), 'w' if k < 12 else 'g').dot(round(x), round(y - 1), '*')
    return c.box(19, 12, 28, 19, 'K', 'D').art(20, 21, ['Y  Y  Y', 'Y YYY Y', ' Y Y Y ', '  YYY  '])


def barrels():
    c = Canvas(32, 48, FIT)
    for x, y in ((8, 2), (1, 20), (16, 20)):
        c.fill(lambda u, v: y + 4 <= v <= y + 24 and abs(u - x - 7) <= 7 + math.sin((v - y - 4) / 20 * math.pi), 'K').fill(lambda u, v: y + 4 <= v <= y + 23 and abs(u - x - 7) <= 6 + math.sin((v - y - 4) / 20 * math.pi), 'm')
        c.v_line(x + 2, y + 7, y + 21, 'l').v_line(x + 3, y + 7, y + 22, 'l').v_line(x + 7, y + 7, y + 23, 'd').v_line(x + 11, y + 7, y + 22, 'd')
        for v in (10, 19):
            c.h_line(x, x + 14, y + v, 'G').h_line(x, x + 14, y + v + 1, 'K')
        c.fill(ellipse(x + 7, y + 4, 7.4, 3.6), 'K').fill(ellipse(x + 7, y + 3.8, 6.2, 2.6), 'l').h_line(x + 4, x + 9, y + 4, 'd')
    return c


def egg_box():
    """a box of glass on a table of brass, and in it, on a cushion under a lamp, one EGG; five wide and five high; GEAR"""
    c, m = Canvas(80, 80, GEAR), 39.5
    # the foot
    block(c, 4, 52, 75, 76, 60, 'Y', 'o', 'R', edge='y')
    for x in (9, 32, 55):
        c.box(x, 64, x + 15, 73, 'R', 'o').h_line(x + 1, x + 14, 65, 'Y')
    c.rect(37, 67, 42, 70, 'n').rect(37, 67, 39, 68, '*').rect(14, 68, 19, 69, 'y').rect(60, 68, 65, 69, 'y')
    # the glass
    c.box(8, 6, 71, 56, 'K', 'c').rect(9, 7, 70, 10, 'Y').h_line(9, 70, 7, 'y').h_line(9, 70, 11, 'K')
    c.fill(lambda x, y: 12 <= y <= 50 and abs(x - m) <= 7 + (y - 12) * .62, 'y').fill(lambda x, y: 12 <= y <= 50 and abs(x - m) <= 3 + (y - 12) * .5, '*')
    c.box(33, 11, 46, 14, 'K', 'g').rect(35, 14, 44, 14, 'y')
    # the cushion with its tassels
    c.fill(ellipse(m, 49, 24, 7), 'K').fill(ellipse(m, 48.6, 23, 6), 'r').fill(lambda x, y: ellipse(m, 48.6, 23, 6)(x, y) and y > 50, 'R').fill(ellipse(m, 46.4, 14, 3), 'R')
    for x in (16, 62):
        c.box(x - 1, 49, x + 2, 53, 'K', 'y')
    # the EGG
    shell = lambda x, y, k=0: ((x - m) / (12.5 - k - (2.6 * (34 - y) / 15 if y < 34 else 0))) ** 2 + ((y - 33) / (15.5 - k)) ** 2 <= 1
    c.fill(lambda x, y: shell(x, y, -1), 'K').fill(shell, 'w').fill(lambda x, y: shell(x, y) and shell(x + 3, y + 3), '*')
    c.fill(lambda x, y: shell(x, y) and not shell(x + 2, y + 2, 1) and x > m, 'g')
    for x, y, r in ((35, 26, 3.4), (45, 31, 3), (36, 38, 4), (46, 41, 2.6), (42, 22, 1.8)):
        c.fill(lambda u, v: ellipse(x, y, r, r * .85)(u, v) and shell(u, v, 1), 'n').fill(lambda u, v: ellipse(x + 1, y + 1, r * .6, r * .45)(u, v) and shell(u, v, 1), 'B' if False else 'n')
    # the shine of the glass and its frame
    for k in range(16):
        c.dot(22 - k // 2, 15 + k, '*').dot(23 - k // 2, 15 + k, '*').dot(27 - k // 2, 15 + k, '*')
        c.dot(66 - k // 2, 30 + k, '*').dot(67 - k // 2, 30 + k, '*')
    return c.v_line(9, 12, 51, 'b').v_line(70, 12, 51, 'b').box(6, 3, 73, 7, 'K', 'Y').h_line(7, 72, 4, 'y')


def bales(n=2):
    """bales piled up, four wide and three high; FIT"""
    c = Canvas(64, 48, FIT)
    for x, y in ((0, 24), (32, 24), (16, 6)):
        block(c, x, y, x + 31, y + 22, y + 8, 'y', 'Y', 'm')
        for k in range(x + 2, x + 30, 4):
            c.h_line(k, k + 1, y + 3 + k % 3, 'Y').v_line(k, y + 11 + k % 4, y + 14 + k % 4, 'l').v_line(k + 2, y + 16, y + 19, 'm')
        for k in (x + 8, x + 22):
            c.v_line(k, y + 1, y + 21, 'R').v_line(k + 1, y + 1, y + 21, 'r')
    return c


def nest():
    """a nest of straw in a low wooden ring, two wide and two high; FIT"""
    c = Canvas(32, 32, FIT)
    c.fill(ellipse(15.5, 17, 15, 12), 'K').fill(ellipse(15.5, 16.6, 14, 11), 'm').fill(ellipse(15.5, 14.6, 13, 8.8), 'l').fill(ellipse(15.5, 15, 11.5, 7.6), 'K').fill(ellipse(15.5, 15.4, 10.6, 6.8), 'Y').fill(ellipse(15, 14.4, 8, 4.4), 'y')
    for x, y in ((8, 13), (13, 16), (18, 12), (21, 17), (11, 19)):
        c.h_line(x, x + 3, y, 'm').h_line(x + 1, x + 4, y + 1, 'Y')
    for x, y in ((2, 11), (28, 13), (7, 25), (24, 25)):
        c.h_line(x - 1, x + 2, y, 'y').dot(x + 3, y - 1, 'y')
    return c


def hay():
    """loose hay with a fork in it, four wide and three high; FIT"""
    c = Canvas(64, 48, FIT)
    heap = lambda x, y, k=0: y >= 46 + k - 32 * math.exp(-((x - 30) / 19) ** 2) - 3 * math.sin(x * .7) and 1 + k <= x <= 62 - k and y <= 45 - k
    for k in range(30):
        c.dot(46 + k // 5, 30 - k, 'K').dot(47 + k // 5, 30 - k, 'l').dot(48 + k // 5, 30 - k, 'm').dot(49 + k // 5, 30 - k, 'K')
    c.fill(heap, 'K').fill(lambda x, y: heap(x, y, 1), 'Y')
    for x in range(3, 60, 3):
        for y in range(8, 44, 4):
            u, v = x + (y // 4) % 3, y + (x * 5) % 4
            if heap(u, v, 3) and heap(u + 3, v, 3):
                a = 'y' if u < 34 or v < 22 else 'l'
                c.dot(u, v, a).dot(u + 1, v, a).dot(u + 2, v - 1, a).dot(u + 1, v + 1, 'm')
    return c


def rail(n=3):
    """a rail of the pen, three wide; FIT"""
    c, e = Canvas(n * 16, 16, FIT), n * 16 - 1
    for y in (3, 9):
        c.box(0, y, e, y + 3, 'K', '*').h_line(1, e - 1, y + 2, 'v')
    for x in (4, e - 9):
        c.box(x, 0, x + 5, 15, 'K', '*').v_line(x + 4, 1, 14, 'v')
    return c


def tools():
    """a saddle, a rope and a horseshoe-like TAUROS shoe on pegs, four wide; FIT"""
    c = Canvas(64, 32, FIT)
    c.box(0, 8, 63, 12, 'K', 'l').h_line(1, 62, 11, 'm')
    for r in (9, 7, 5):
        c.fill(lambda x, y: ellipse(12, 19, r, r)(x, y) and not ellipse(12, 19, r - 1.2, r - 1.2)(x, y), 'l' if r % 4 == 1 else 'm')
    c.fill(lambda x, y: ellipse(12, 19, 10, 10)(x, y) and not ellipse(12, 19, 9, 9)(x, y), 'K')
    c.art(24, 9, ['     KKKK       KK  ', '    KrrrRK     KRRK ', '    KrrRRKK   KKRRK ', '    KrrrRRRKKKRRRRK ', '   KrrrrrRRRRRRRRRK ', '  KrrwrrrrRRRRRRRRRK', '  KrwrrrrrrRRRRRRRRK', '  KrrrrrRRRRRRRRRRRK', '  KRRRRRRRRRRRRRRRK ', '   KKKKRRRRRRRKKKK  ',
                  '       KRRRRRK      ', '       KRRRRRK      ', '        KKKKK       ', '         KKK        ', '        K   K       ', '        K   K       ', '       KgGGGGK      ', '       KKKKKKK      '])
    c.art(50, 13, ['  K   K  ', ' KgK KgK ', 'KgGK KgGK', 'Kg K  KGK', 'Kg K  KGK', 'KgGK KgGK', ' KgGKgGK ', '  KgGGK  ', '   KKK   '])
    return c


def lantern():
    c = Canvas(16, 32, GEAR)
    c.v_line(7, 4, 9, 'K').box(3, 9, 12, 12, 'K', 'G').box(4, 12, 11, 23, 'K', 'y').rect(6, 14, 9, 21, '*').rect(7, 16, 8, 20, 'Y').box(3, 23, 12, 26, 'K', 'G')
    return c


def make(general):
    del general
    r = i.Rooms('gTileset_AlolaPaniolaInside', {**LOOKS, 'fit': i.WOOD['fit'], 'sea': i.WOOD['sea']})
    r.look('saloon', 'saloon', 'W', '.', saloon_top, saloon_low, saloon_floor, names=('striped paper over dark boards', 'worn planks'))
    r.look('barn', 'barn', 'B', '_', barn_top, barn_low, straw, names=('red boards of the barn', 'straw'))
    looks = ['saloon', 'barn']
    r.rug('r', 'red carpet', 'mat', 'fit', FIT, t.rim('R', 'Y', 'r', 'R'), {'r': 'R'})
    r.partition('I', 'saloon')
    r.mat('fit', 'saloon'), r.mat('fit', 'barn', 'mat on barn'), r.stairs('fit', looks)
    r.drawn('bar', bar(), 'fit', ('floor', 'open'), ['saloon'], behaviour={(x, 1): COUNTER for x in range(12)}, over=(0,), solid=[[0] * 12, [1] * 12])
    r.drawn('bottles and a mirror', bottles(), 'fit', WALL, ['saloon'])
    r.drawn('wall beside the swing doors', half_wall(), 'fit', FREE, ['saloon'], solid=[[0] * 2, [1] * 2], over=(0,), shade=False)
    r.drawn('swing doors', swing_doors(), 'fit', FREE, ['saloon'], over=(0, 1), solid=[[1, 0, 0, 1]] * 2, shade=False)
    r.drawn('barrel for a table', barrel_table(), 'fit', FREE, ['saloon'], solid=[[0, 0, 0], [0, 1, 0]])
    r.drawn('old piano', piano(), 'fit', AGAINST, ['saloon'])
    r.drawn('horns on a board', horns(), 'fit', WALL, looks)
    r.drawn('barrels', barrels(), 'fit', AGAINST, looks)
    r.drawn('barrels in the room', barrels(), 'fit', FREE3, looks, solid=[[0, 0], [1, 1], [1, 1]], over=(0,))
    r.drawn('the EGG in its box of glass', egg_box(), 'gear', ('open',) * 5, ['barn'], solid=[[0] * 5, [0] * 5] + [[1] * 5] * 3, over=(0, 1))
    r.drawn('bales of straw', bales(), 'fit', FREE3, ['barn'], solid=[[0] * 4, [1] * 4, [1] * 4], over=(0,))
    r.drawn('bales against the wall', bales(), 'fit', AGAINST, ['barn'])
    r.drawn('nest', nest(), 'fit', FREE, ['barn']), r.drawn('hay with a fork', hay(), 'fit', AGAINST, ['barn'])
    r.drawn('rail', rail(), 'fit', ('open',), ['barn'], shade=False, solid=[[1] * 3])
    r.drawn('saddle, rope and shoe', tools(), 'fit', WALL, looks), r.drawn('lantern', lantern(), 'gear', WALL, looks)
    r.drawn('stool', t.stool(), 'fit', ('open',), ['saloon'], solid=[[0]])
    r.drawn('window', i.window(), 'sea', WALL, looks)
    return r.s, ('Two looks: W . the saloon (bare names), B _ the barn ("... on barn" where a thing is in both: mat, stairs up, horns on a board, barrels, saddle, lantern, window). '
                 '"bar" 12x2: the clerk stands in its first row, walk in round either end; "bottles and a mirror" 8x2 on the wall behind it. "swing doors" 4x2 right above the mat, with "wall beside the swing doors" 2x2 (as often as you like) to the left and right on the same rows: the player walks '
                 'between the posts and under them. "barrel for a table" 3x2: the stools are walked on. "old piano" 3x3 against the wall. '
                 '"the EGG in its box of glass" 5x5 stands free, its upper two rows are walked behind. "bales of straw" 4x3 and "barrels in the room" 2x3 stand anywhere, "bales against the wall" and '
                 '"barrels" only at the back wall. "nest" 2x2, "hay with a fork" 4x3 at the wall, "rail" 3x1 (put them end to end). r red carpet, I partition.')
