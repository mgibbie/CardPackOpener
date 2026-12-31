"""AlolaLaboratory: KUKUI's laboratory on the beach. Upstairs of beach timber, with the hole in its roof mended with a net and a ladder up
through it; the loft with a sofa made into a bed between towers of books; the cellar that the fish tanks light."""
import math

import inside as i
import town_rooms as t
from canvas import Canvas
from inside import AGAINST, FIT, FREE, FREE3, GEAR, SEA, WALL, block, disc, ellipse

# the cellar: deep blue walls and slabs in the light of the water
CELLAR = '232a50 eefafa b4d6e6 98c0da 7da6ca 668db8 4a6a98 32487a 6d9fc0 6293b6 4f7ca0 547aa6 4b6e9a 3b5a86 5fd0d8'


def cellar_top(x, y):
    return 'l' if y in (9, 10) else 'v'


def cellar_low(x, y):
    if y > 12:
        return {13: 'd', 14: 'D', 15: 'K'}[y]
    row, u = y // 6, (x + (y // 6) * 8) % 16
    return 'l' if y % 6 == 0 else 'd' if y % 6 == 5 or u == 15 else 'm'


def cellar_floor(x, y):
    """slabs with the light of the water wandering over them"""
    if x == 15 or y == 15:
        return 'f'
    d = (y - 7 - 2.4 * math.sin(x / 16 * 2 * math.pi)) % 16
    return 'b' if d < 1 and x % 9 > 2 else 'a'


def torn_roof():
    """the hole in the roof, a net over it, a ladder up through it and the sun on the floor: six wide, two rows of wall and two of floor; SEA"""
    c = Canvas(96, 64, SEA)
    m = 47.5
    edge = lambda x: 5 + 1.6 * math.sin(x * .9) + 1.4 * math.sin(x * .37)      # how far the broken boards reach in
    def hole(x, y, k=0.):
        left, right = 3 + edge(y * 1.7) + k, 92 - edge(y * 2.3 + 9) - k
        low = 27 - 3 * abs(math.sin(x * .33)) - (6 if x < 14 or x > 80 else 0) - k
        return left <= x <= right and 0 <= y <= low
    c.fill(lambda x, y: hole(x, y, -2.4), 'K').fill(lambda x, y: hole(x, y, -1.4), 'l').fill(lambda x, y: hole(x, y, -.6), 'd').fill(lambda x, y: hole(x, y), 'c')
    sky = lambda x, y: hole(x, y, .4)
    for x, y, w in ((20, 9, 13), (62, 6, 15), (76, 16, 8), (30, 20, 8)):       # clouds
        c.fill(lambda u, v: sky(u, v) and (ellipse(x, y, w / 2, 2.6)(u, v) or ellipse(x + 2, y - 2, w / 4, 2.6)(u, v)), '*')
    c.fill(lambda x, y: sky(x, y) and y < 3, 'b')
    for x in range(6, 90):                                                     # the net: knots of rope
        for y in range(0, 29):
            if hole(x, y, -1.4) and ((x + y) % 8 == 0 or (x - y) % 8 == 0):
                c.dot(x, y, 'm' if (x + y) % 8 or (x - y) % 8 else 'd')
    for x, y in ((8, 4), (86, 5), (10, 20), (84, 19), (26, 27), (68, 27)):     # the nails
        c.rect(x - 1, y - 1, x + 1, y + 1, 'K').dot(x, y, 'Y')
    # the sun on the boards, with the shadow of the net in it
    for y in range(34, 62):
        for x in range(96):
            u = x + (y - 34) * .35 - 6
            if 14 < u < 76 and 34 < y < 61 - (3 if (x // 6) % 2 else 0) and not ((x + 2 * y) % 16 in (0, 1) or (x - 2 * y) % 16 in (0, 1)):
                c.dot(x, y, 'y')
    # the ladder, out of the floor row up through the hole
    c.rect(40, 0, 55, 42, 'K').rect(43, 0, 52, 40, 'c')
    c.fill(lambda x, y: 43 <= x <= 52 and 26 <= y <= 40, 'D')
    for x in (41, 53):
        c.v_line(x, 0, 41, 'l').v_line(x + 1, 0, 41, 'm')
    for y in range(3, 41, 6):
        c.rect(43, y, 52, y + 2, 'l').h_line(43, 52, y + 2, 'm').h_line(43, 52, y + 3, 'K')
    return c.rect(43, 41, 52, 43, ' ')


def desk():
    """the professor's desk: a screen, heaps of notes, a cap; four wide and three high; GEAR"""
    c = Canvas(64, 48, GEAR)
    block(c, 1, 18, 62, 46, 31, 'Y', 'o', 'R', edge='y')
    c.box(5, 35, 20, 43, 'R', 'o').box(43, 35, 58, 43, 'R', 'o').rect(11, 38, 14, 39, 'y').rect(49, 38, 52, 39, 'y').rect(23, 34, 40, 45, 'K')
    c.box(20, 2, 45, 21, 'K', 'g').h_line(21, 44, 3, '*').box(23, 5, 42, 18, 'K', 'b').rect(24, 6, 41, 8, 'c').rect(29, 21, 36, 23, 'G')
    c.art(28, 8, ['   KK   ', '  KyyK  ', ' KyKyyK ', ' KyyyyyK', '  KyyK  ', ' KK  KK ']).box(24, 24, 41, 28, 'K', 'w')
    for x in range(26, 41, 3):
        c.rect(x, 25, x + 1, 25, 'g').rect(x, 27, x + 1, 27, 'g')
    for k in range(5):
        x = 4 + (k * 5 % 3)
        c.box(x, 21 - k * 3, x + 11, 25 - k * 3, 'K', '*w'[k % 2]).h_line(x + 1, x + 10, 24 - k * 3, 'g')
    c.h_line(7, 13, 10, 'b').h_line(7, 11, 11, 'b')
    for k in range(3):
        c.box(48 + k % 2, 24 - k * 4, 59 - k % 2, 28 - k * 4, 'K', 'rbn'[k]).h_line(50, 57, 25 - k * 4, '*')
    return c


def ring_mat():
    """the mat he tries moves on: a blue square, a white ring and the scars of claws, six wide and five high, walked on; SEA"""
    c, m, n = Canvas(96, 80, SEA), 47.5, 39.5
    c.box(0, 0, 95, 79, 'K', 'U').rect(2, 2, 93, 77, 'T').rect(6, 6, 89, 73, 't').box(6, 6, 89, 73, 'T')
    c.fill(lambda x, y: ellipse(m, n, 33, 27)(x, y) and not ellipse(m, n, 30.4, 24.6)(x, y), '*')
    for a in (-1, 1):
        c.rect(round(m + a * 9 - 1), 30, round(m + a * 9 + 1), 49, '*')
    for k in range(3):
        for u in range(13):
            c.dot(66 + k * 5 - u // 3, 50 + u, 'U').dot(67 + k * 5 - u // 3, 50 + u, 'T')
            c.dot(18 + k * 5 + u // 2, 14 + u, 'U') if u < 9 else None
    return c


def dummy():
    """a dummy of sacks on a post, patched, one arm lost, two wide and three high; FIT"""
    c = Canvas(32, 48, FIT)
    c.box(14, 34, 17, 43, 'K', 'm').fill(ellipse(15.5, 43, 9, 3.4), 'K').fill(ellipse(15.5, 42.6, 8, 2.4), 'd')
    c.box(1, 20, 12, 25, 'K', 'm').h_line(2, 11, 21, 'l').box(19, 20, 23, 25, 'K', 'm').dot(24, 21, 'K').dot(25, 23, 'K')
    disc(c, 15.5, 26, 8, 9, 'l').fill(lambda x, y: ellipse(15.5, 26, 8, 9)(x, y) and x > 18, 'm').h_line(9, 22, 28, 'R').h_line(9, 22, 29, 'u')
    disc(c, 15.5, 10, 7, 7, 'l').fill(lambda x, y: ellipse(15.5, 10, 7, 7)(x, y) and x > 18, 'm')
    c.art(11, 7, ['K K  K K', ' K    K ', 'K K  K K']).h_line(12, 19, 13, 'K').rect(11, 20, 15, 24, 'r').box(10, 19, 16, 25, 'd')
    for x, y in ((13, 2), (17, 1), (20, 3)):
        c.v_line(x, y, y + 2, 'Y')
    return c


def sofa_bed():
    """a sofa made into a bed: a blanket thrown over it and a pillow, four wide and three high; SEA"""
    c, e = Canvas(64, 48, SEA), 63
    c.box(4, 2, e - 4, 18, 'K', 'T').h_line(5, e - 5, 3, 't').h_line(5, e - 5, 4, 't').v_line(31, 5, 16, 'U')
    c.box(2, 16, e - 2, 42, 'K', '*').rect(3, 38, e - 3, 41, 'v')
    c.box(6, 14, 21, 26, 'K', 'w').rect(7, 15, 19, 17, '*').h_line(7, 20, 25, 'v')
    for y in range(18, 44):                    # the blanket, stripes, hanging over the edge
        a, b = 25 + round(1.4 * math.sin(y * .5)), e - 3
        c.h_line(a, b, y, 'y' if (y // 4) % 3 == 0 else 'b' if (y // 4) % 3 == 1 else 'c').dot(a - 1, y, 'K')
    c.h_line(25, e - 3, 17, 'K').h_line(24, e - 3, 44, 'K').v_line(e - 2, 17, 44, 'K').h_line(27, e - 5, 19, '*')
    for x in (0, e - 7):
        c.box(x, 9, x + 7, 40, 'K', 'T').rect(x + 1, 10, x + 6, 12, 't').v_line(x + 6, 13, 39, 'U')
    return c.rect(4, 43, 8, 45, 'K').rect(e - 7, 45, e - 4, 46, 'K')


def tower(k):
    """a tower of books that leans, two wide and three high; GEAR"""
    c = Canvas(32, 48, GEAR)
    y = 45
    n = 0
    while y > 5 + 6 * k:
        h = 4 + (n * 7 + k) % 3
        w = 20 - n // 2 + (n * 5 + k * 3) % 5
        x = 15 - w // 2 + round(2.4 * math.sin(n * 1.3 + k * 2))
        a, b = ('rR', 'bB', 'Yo', 'nk', 'wg', 'yY')[(n * 5 + k * 2) % 6]
        c.box(x, y - h, x + w, y, 'K', a).h_line(x + 1, x + w - 1, y - 1, b).v_line(x + w - 1, y - h + 1, y - 1, '*').rect(x + 3, y - h + 1, x + 4, y - 1, 'y' if a != 'y' else 'r')
        y, n = y - h, n + 1
    if k:
        c.art(11, y - 5, [' KKKK  ', 'K*oo*KK', 'K****KK', 'K***wK ', ' KKKK  '])
    return c


def books_open():
    """open books and a slipper on the floor, two wide and one high; GEAR"""
    c = Canvas(32, 16, GEAR)
    return c.art(2, 3, [' KKKKKKKKKKKKK ', 'KwwwwwwKwwwwwwK', 'Kwggggw*wggggwK', 'Kwwwwww*wwwwwwK', 'Kwgggww*wgggwwK', 'KwwwwwwKwwwwwwK', 'KKKKKKKKKKKKKKK']).art(20, 6, ['  KKK   ', ' KrrrK  ', 'KrRRrrK ', 'KrrrrrrK', ' KKKKKKK'])


def hatch():
    """the ladder's head in the floor, two wide and two high: its lower half is the way down; SEA"""
    c = Canvas(32, 32, SEA)
    c.box(2, 6, 29, 30, 'K', 'm').box(5, 9, 26, 28, 'K', 'D')
    for x in (9, 21):
        c.v_line(x, 0, 25, 'l').v_line(x + 1, 0, 25, 'm').v_line(x - 1, 0, 25, 'K').v_line(x + 2, 0, 25, 'K').h_line(x, x + 1, 0, 'K')
    for y in (4, 11, 18, 24):
        c.rect(11, y, 20, y + 1, 'l' if y < 18 else 'm').h_line(11, 20, y + 2, 'K')
    return c.h_line(3, 28, 7, 'l')


def tank():
    """a great tank with weeds and fish and the light of it on the floor: five wide, three high; SEA"""
    c, e = Canvas(80, 48, SEA), 79
    c.box(0, 2, e, 40, 'K', 'U').h_line(1, e - 1, 3, 'T').box(2, 6, e - 2, 35, 'K', 'b').rect(3, 7, e - 3, 11, 'c').h_line(3, e - 3, 7, '*').rect(3, 31, e - 3, 34, 'y').h_line(3, e - 3, 31, 'Y')
    for x, y in ((14, 13), (15, 18), (44, 14), (66, 13), (65, 20)):
        c.rect(x, y, x + 1, y + 1, 'c')
    for x, n in ((7, 15), (11, 10), (35, 12), (69, 16), (73, 9)):              # weeds
        for k in range(n):
            u = x + round(1.3 * math.sin(k * .8 + x))
            c.rect(u, 31 - k, u + 1, 31 - k, 't' if k % 4 else 'T').dot(u + 2, 31 - k, 'U')
    c.art(46, 26, ['   KKK   ', '  KmlmK  ', ' KmmlmdK ', 'KmmmmmddK', 'KKKKKKKKK'])
    fish = ['  KKK   K', ' KaaaKKaK', 'K*KaaaaaK', 'KaaabaabK', ' KbbbKKbK', '  KKK   K']
    for x, y, a, b, turn in ((17, 13, 'Y', 'm', 0), (50, 15, '*', 'v', 1), (29, 20, 't', 'T', 1), (59, 23, 'y', 'Y', 0)):
        c.art(x, y, [(r[::-1] if turn else r).replace('a', a).replace('b', b) for r in fish])
    for x in (12, 56):                         # the glass
        for k in range(11):
            c.dot(x - k // 2, 9 + k, '*').dot(x - k // 2 + 1, 9 + k, 'c')
    c.rect(1, 36, e - 1, 39, 'T').h_line(1, e - 1, 36, 't').rect(6, 38, 9, 38, 'Y').rect(12, 38, 15, 38, 'c')
    # the light on the floor below it, in bands that break
    for y in range(41, 48):
        for x in range(2 * (y - 41), 80 - 2 * (y - 41)):
            wave = math.sin(x * .35 + y * 1.1) + math.sin(x * .13 - y)
            if wave > -.5 - (44 - y) * .5:
                c.dot(x, y, 'c' if wave > .8 else 'b')
    return c


def machine(k):
    """five machines of a household, each two wide and three high; GEAR"""
    c = Canvas(32, 48, GEAR)
    if k == 0:                                 # a washing machine
        block(c, 2, 12, 29, 46, 18, 'w', 'w', 'g', edge='*').rect(5, 20, 14, 23, 'g').rect(18, 20, 20, 22, 'r').rect(23, 20, 25, 22, 'n')
        disc(c, 15.5, 34, 9, 9, 'g').fill(ellipse(15.5, 34, 6.6, 6.6), 'K').fill(ellipse(15.5, 34, 5.6, 5.6), 'b').fill(lambda x, y: ellipse(15.5, 34, 5.6, 5.6)(x, y) and y < 32, 'c').dot(13, 31, '*')
    elif k == 1:                               # a refrigerator
        c.box(3, 2, 28, 46, 'K', 'w').rect(4, 3, 27, 4, '*').v_line(27, 5, 45, 'g').h_line(4, 27, 18, 'K').h_line(4, 27, 19, '*').box(6, 9, 8, 15, 'K', 'G').box(6, 23, 8, 33, 'K', 'G')
        c.rect(16, 7, 19, 10, 'r').rect(21, 9, 23, 12, 'y').rect(14, 24, 21, 30, 'c')
    elif k == 2:                               # an oven
        block(c, 2, 14, 29, 46, 21, 'G', 'r', 'R', edge='g').box(6, 27, 25, 41, 'K', 'k').rect(8, 33, 23, 39, 'R').rect(9, 36, 22, 39, 'Y').h_line(11, 20, 38, 'y').h_line(7, 24, 25, '*')
        for x in (5, 11, 19, 25):
            c.rect(x, 23, x + 1, 24, 'y')
        c.fill(ellipse(9, 18, 4, 2), 'k').fill(ellipse(22, 18, 4, 2), 'k')
    elif k == 3:                               # a fan
        c.box(13, 26, 18, 42, 'K', 'g').v_line(14, 27, 41, '*').fill(ellipse(15.5, 43, 9.5, 3.5), 'K').fill(ellipse(15.5, 42.4, 8.5, 2.5), 'n')
        disc(c, 15.5, 15, 13, 13, 'c')
        for x, y in ((15.5, 8.5), (9.6, 18.5), (21.4, 18.5)):
            c.fill(ellipse(x, y, 4.4, 4.4), 'n').fill(ellipse(x + 1, y + 1.4, 2.6, 2.4), 'B')
        for r in (13,):
            c.fill(lambda x, y: ellipse(15.5, 15, r, r)(x, y) and not ellipse(15.5, 15, r - 1, r - 1)(x, y), 'g')
        disc(c, 15.5, 15, 2.4, 2.4, 'y')
    else:                                      # a mower
        for u in range(17):
            c.rect(21 + u // 3, 28 - u, 22 + u // 3, 28 - u, 'G').dot(20 + u // 3, 28 - u, 'K').dot(23 + u // 3, 28 - u, 'K')
        c.box(20, 8, 30, 11, 'K', 'k')
        block(c, 2, 26, 27, 41, 32, 'Y', 'o', 'R', edge='y').box(8, 20, 19, 29, 'K', 'g').h_line(9, 18, 21, '*').rect(11, 24, 16, 26, 'G')
        for x in (7, 23):
            disc(c, x, 41, 4, 4, 'k').rect(x - 1, 40, x + 1, 42, 'g')
    return c


def balls():
    """a rack of balls, two wide; GEAR"""
    c = Canvas(32, 48, GEAR)
    c.box(1, 3, 30, 46, 'K', 'o').h_line(2, 29, 4, 'Y')
    for row, y in enumerate((17, 30, 43)):
        c.rect(3, y - 11, 28, y - 1, 'k').h_line(2, 29, y, 'K').h_line(2, 29, y + 1, 'Y')
        for k, x in enumerate((8, 16, 24)):
            a = ['rrr', 'bbY', 'rnr'][row][k]
            disc(c, x - .5, y - 5, 3.2, 3.2, 'w').fill(lambda u, v: ellipse(x - .5, y - 5, 3.2, 3.2)(u, v) and v < y - 5, a).h_line(x - 4, x + 3, y - 5, 'K').rect(x - 1, y - 6, x, y - 5, '*')
    return c


def make(general):
    del general
    r = i.room('gTileset_AlolaLaboratory', {'boards': ('W', '.')}, ('fit', 'sea'), {'cellar': CELLAR})
    r.look('cellar', 'cellar', 'B', '_', cellar_top, cellar_low, cellar_floor, names=('dark blue wall of the cellar', 'slabs in the light of water'))
    looks = ['boards', 'cellar']
    r.rug('r', 'teal mat', 'mat', 'sea', SEA, i.woven('t', 'T', '*', 'T'), {'t': 'T', '*': 'v'})
    r.partition('I', 'boards')
    r.mat('fit', 'boards'), r.stairs('fit', looks), r.stairs('fit', looks, 'stairs down', False)
    r.drawn('roof mended with a net', torn_roof(), 'sea', ('top', 'low', 'floor', 'open'), ['boards'], solid=[[1] * 6, [1, 1, 0, 0, 1, 1], [0] * 6, [0] * 6], doors=[(2, 1), (3, 1)],
            behaviour={(2, 1): i.WAY, (3, 1): i.WAY}, shade=False)
    r.drawn('desk with a screen', desk(), 'gear', AGAINST, looks, near=False)
    r.drawn('mat for trying moves', ring_mat(), 'sea', ('open',) * 5, ['boards'], solid=[[0] * 6] * 5, shade=False)
    r.drawn('dummy of sacks', dummy(), 'fit', FREE3, ['boards'], over=(0,), solid=[[0, 0], [1, 1], [1, 1]])
    r.drawn('rack of balls', balls(), 'gear', AGAINST, looks)
    r.drawn('sofa made into a bed', sofa_bed(), 'sea', ('low', 'floor', 'open'), ['boards'], solid=[[1] * 4] * 3)
    for k, name in enumerate(('tower of books', 'tower of books with a cup')):
        r.drawn(name, tower(k), 'gear', AGAINST, ['boards'])
    r.drawn('books on the floor', books_open(), 'gear', ('open',), ['boards'], solid=[[0, 0]], shade=False)
    r.drawn('ladder down', hatch(), 'sea', FREE, ['boards'], solid=[[1, 1], [0, 0]], doors=[(0, 1), (1, 1)], behaviour={(0, 1): i.WAY, (1, 1): i.WAY}, shade=False)
    r.drawn('fish tank', tank(), 'sea', AGAINST, ['cellar'], solid=[[1] * 5, [1] * 5, [1] * 5])
    for k, name in enumerate(('washing machine', 'refrigerator', 'oven', 'fan', 'mower')):
        r.drawn(name, machine(k), 'gear', AGAINST, ['cellar'])
    i.common(r, ['boards'], 'fit', only=('sea window', 'window', 'shelf', 'flowers', 'stool'))
    return r.s, ('Two looks: W . beach timber (the laboratory and its loft), B _ the blue cellar ("... on cellar"; the tanks and the machines stand only there). "roof mended with a net" 6x4 at '
                 'y 0: its ladder is the way up (tiles 2 and 3 of its second row; give it a name), the sun below it is walked on. "mat for trying moves" 6x5 is walked on. '
                 '"ladder down" 2x2 lies in the floor of the loft, its lower half is the way. "fish tank" 5x3 against the wall, several in a row; the five machines 2x3 each. '
                 '"sofa made into a bed" 4x3 begins at y 1. r teal mat; I partition.')
