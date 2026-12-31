"""AlolaMotel: the motel rooms of the routes and the lobbies of the two hotels. A lilac bed under a cooler that rattles, a map with a string across
it, a wall of cases, a lobby without a front wall and the round desk of cream marble."""
import math

import inside as i
import town_rooms as t
from canvas import Canvas
from inside import AGAINST, COUNTER, FIT, FREE, FREE3, GEAR, ROOM, SEA, WALL, block, disc, ellipse

ROOMS = {
    'lilac': '4c3c64 ffffff f3ebf6 e2d3ec d6b6de b48fc4 8e6ba6 6a4c86 f4e4cc e8d3b4 d4ba98 d0c0c0 c4afae b09a9c f6cf70',
    'marble': '5c4a56 ffffff fcf6ea f0e3cd ead3ab d3af7e ac8558 81603f fcf5e8 f7ecda efe0c8 dccfcc d4c6c1 cabab3 54bab4'}
BANKS = {'violet': '4a3a5c ffffff f6eed8 dccfae e8bf7c c8935a 98643f 65403a d8b2ea b088d0 7c5a9e ffe67b e0a63e d0d2d8 8a90a2'}


def lilac_top(x, y):
    """plain plaster, a thin border high up"""
    return 'l' if y == 10 else 'v' if y in (9, 11) else 'w'


def lilac_low(x, y):
    """plaster over a skirting of lilac boards"""
    if y < 5:
        return 'w'
    if y > 13:
        return 'D' if y == 14 else 'K'
    return '*' if y == 5 else 'K' if y == 6 else 'l' if y == 7 or x % 8 == 1 else 'd' if x % 8 == 0 or y == 13 else 'm'


def lilac_floor(x, y):
    """a carpet the colour of sand, a small stitch in every quarter"""
    u, v = x % 8, y % 8
    return 'f' if (u, v) in ((3, 3), (4, 4)) and (x // 8 + y // 8) % 2 else 'b' if (u, v) in ((3, 4), (4, 3)) and (x // 8 + y // 8) % 2 else 'a'


def marble_top(x, y):
    return 'l' if y == 9 else 'm' if y == 11 else 'y' if y == 10 else 'w'


def marble_low(x, y):
    """slabs of marble, a vein in each"""
    if y > 12:
        return {13: 'l', 14: 'd', 15: 'K'}[y]
    return 'v' if x == 15 or y == 0 or (x + y * 2) in (17, 18) and 3 < y < 9 else 'w'


def marble_floor(x, y):
    """great slabs, polished: a light corner and a vein"""
    if x == 15 or y == 15:
        return 'f'
    return '*' if x + y == 4 else 'b' if 9 < x + y < 12 and 3 < x < 8 else 'a'


def cooler():
    """the cooler in the wall: a white box that hangs a little askew, its ribbons in the wind, the tray under its drip; three wide, two high; GEAR"""
    c = Canvas(48, 32, GEAR)
    c.box(3, 4, 44, 20, 'K', 'w').rect(4, 5, 43, 6, '*').h_line(4, 43, 19, 'g').v_line(43, 7, 18, 'g').box(6, 8, 32, 17, 'K', 'G')
    for y in (10, 12, 14, 16):
        c.h_line(7, 31, y, 'g')
    c.box(35, 9, 41, 16, 'K', 'g').rect(37, 11, 39, 13, 'k').dot(38, 11, 'Y').dot(36, 15, 'r')
    for x, a, b in ((9, 'b', 'c'), (17, 'r', 'o'), (25, 'b', 'c')):          # three ribbons blown out into the room
        for k in range(12):
            u = x + k // 2 + round(1.5 * math.sin(k / 1.8))
            c.dot(u, 17 + k, a).dot(u + 1, 17 + k, b if k % 4 < 2 else a).dot(u + 2, 17 + k, 'K')
    for x, y in ((1, 7), (1, 12), (46, 7), (46, 12)):                        # it rattles
        c.v_line(x, y, y + 2, 'K')
    return c.art(38, 22, [' c ', 'cbc', ' b ']).dot(39, 27, 'c')


def lamp_table():
    """a lamp that burns on a small table, one wide and two high; the violet bank in FIT"""
    c = Canvas(16, 32, FIT)
    block(c, 2, 17, 13, 29, 21, 'l', 'm', 'd')
    c.h_line(4, 11, 25, 'D').rect(7, 27, 8, 27, 'Y').rect(7, 12, 8, 18, 'd').h_line(5, 10, 18, 'K')
    c.fill(lambda x, y: 2 <= y <= 12 and abs(x - 7.5) <= 2.6 + (y - 2) * .42, 'K').fill(lambda x, y: 3 <= y <= 11 and abs(x - 7.5) <= 1.8 + (y - 2) * .42, 'y')
    return c.fill(lambda x, y: 3 <= y <= 11 and abs(x - 5.6) <= .9 + (y - 2) * .16, '*').h_line(4, 11, 11, 'Y')


def string_map():
    """a map of four islands on cork, a red string from pin to pin, slips of paper and photographs round it; five wide; GEAR"""
    c = Canvas(80, 32, GEAR)
    c.box(0, 2, 79, 30, 'K', 'o').h_line(1, 78, 3, 'Y').h_line(1, 78, 29, 'R').box(15, 5, 64, 27, 'K', 'b').rect(16, 6, 63, 7, 'c')
    isles = ((24, 20, 6, 4), (36, 12, 5, 3.4), (46, 20, 6, 3.8), (57, 12, 5.4, 4))
    for x, y, a, b in isles:
        c.fill(ellipse(x, y, a + 1, b + 1), 'y').fill(ellipse(x, y, a, b), 'n').h_line(x - 2, x, y - 2, 'y')
    for a, b in ((19, 11), (28, 25), (50, 9), (38, 23)):
        c.h_line(a, a + 3, b, 'c')
    pins = [(7, 9), (24, 19), (36, 11), (72, 10), (46, 19), (57, 12), (71, 23), (24, 19), (8, 23)]
    c.box(3, 6, 11, 14, 'K', '*').rect(5, 9, 9, 12, 'g').box(4, 19, 12, 27, 'K', 'y').h_line(6, 10, 23, 'o').h_line(6, 9, 25, 'o')
    c.box(67, 6, 76, 15, 'K', '*').rect(69, 9, 74, 13, 'G').art(70, 10, [' kk ', 'kkkk', ' kk ']).box(67, 19, 75, 27, 'K', '*').h_line(69, 73, 24, 'g').h_line(69, 72, 26, 'g')
    for (a, b), (d, e) in zip(pins, pins[1:]):
        n = max(abs(a - d), abs(b - e))
        for k in range(n + 1):
            c.dot(round(a + (d - a) * k / n), round(b + (e - b) * k / n), 'R')
    for x, y in pins:
        c.rect(x - 1, y - 1, x + 1, y + 1, 'K').rect(x - 1, y - 1, x, y, 'r').dot(x - 1, y - 1, '*')
    return c


def desk_of_looker():
    """a table with a lamp bent over a file and a cup of cold tea, three wide and two high; FIT"""
    c = Canvas(48, 32, FIT)
    block(c, 1, 8, 46, 27, 20, 'l', 'm', 'd')
    c.rect(2, 26, 45, 29, 'd').rect(6, 24, 41, 30, 'D').rect(6, 24, 41, 24, 'K').fill(ellipse(18, 14.5, 10, 4.6), 'y')
    c.art(12, 9, ['KKKKKKK KKKKKKK', 'K*****vK*****wK', 'K*GGG*vK*rrr*wK', 'K*****vK*rrr*wK', 'K*GGG*vK*****wK', 'K*****vK*GGG*wK', 'KKKKKKKKKKKKKKK'])
    c.box(4, 16, 11, 18, 'K', 'G').v_line(7, 5, 15, 'K').v_line(8, 5, 15, 'G').rect(8, 3, 14, 4, 'K').art(12, 2, ['  KKKK ', ' KuuuuK', 'KRRRRRK', 'KKyyyKK'])
    t.cup(c, 36, 11)
    return c


def two_cups():
    """a small table with two cups and a map lying open, three wide and two high; FIT"""
    c = Canvas(48, 32, FIT)
    block(c, 1, 8, 46, 27, 21, 'l', 'm', 'd')
    c.rect(6, 25, 41, 30, 'D').rect(6, 25, 41, 25, 'K').box(14, 9, 33, 19, 'K', '*').rect(15, 10, 32, 18, 'G').v_line(23, 10, 18, 'g')
    for x, y in ((17, 15), (21, 11), (27, 15), (30, 11)):
        c.rect(x - 1, y, x + 1, y + 1, 'Y').dot(x, y, 'y')
    return t.cup(t.cup(c, 5, 12), 36, 12)


def case_of_balls():
    """a suitcase that stands open, green balls in rows, two wide and two high; GEAR"""
    c = Canvas(32, 32, GEAR)
    c.box(2, 4, 29, 16, 'K', 'o').h_line(3, 28, 5, 'Y').box(5, 7, 26, 14, 'K', 'R').box(9, 9, 22, 12, 'K', 'y').h_line(11, 20, 11, 'o')
    c.box(1, 16, 30, 29, 'K', 'o').rect(2, 26, 29, 28, 'R').box(3, 17, 28, 25, 'K', 'k').rect(13, 27, 18, 28, 'y')
    for y in (18, 22):
        for x in (4, 9, 14, 19, 24):
            c.art(x, y, [' nn ', 'n*nn', 'wwww'] if y == 18 else [' nn ', 'n*nn', 'KKKK', ' ww '])
    return c


def boots():
    """a pair of boots, sand run out of them, two wide; GEAR"""
    c = Canvas(32, 16, GEAR)
    c.fill(ellipse(16, 12, 15, 3.4), 'Y').fill(ellipse(15, 11.4, 13, 2.6), 'y')
    for x in (4, 16):
        c.art(x, 1, ['KKKKKKK    ', 'KyyyyyK    ', 'KoYooRK    ', 'KoYooRK    ', 'KoYooRKKK  ', 'KoooooooRK ', 'KooooooooRK', 'KRRRRRRRRRK', 'KKKKKKKKKKK'])
    return c.dot(2, 13, 'y').dot(29, 10, 'y').dot(30, 13, 'Y')


def wardrobe():
    """two wide, three high, against the wall; FIT"""
    c = Canvas(32, 48, FIT)
    c.box(1, 6, 30, 44, 'K', 'm').rect(2, 7, 29, 9, 'l').h_line(2, 29, 10, 'K').h_line(2, 29, 43, 'd').v_line(15, 11, 43, 'K')
    for x in (4, 18):
        c.box(x, 13, x + 9, 25, 'd', 'l').box(x, 28, x + 9, 40, 'd', 'l').h_line(x + 1, x + 8, 14, 'v').h_line(x + 1, x + 8, 29, 'v')
    return c.rect(13, 26, 13, 28, 'Y').rect(17, 26, 17, 28, 'Y').rect(3, 45, 6, 46, 'K').rect(25, 45, 28, 46, 'K')


def television():
    """an old television on a chest, two wide and three high; GEAR"""
    c = Canvas(32, 48, GEAR)
    c.box(2, 28, 29, 45, 'K', 'o').h_line(3, 28, 29, 'Y').h_line(3, 28, 37, 'K').h_line(3, 28, 44, 'R').rect(14, 33, 17, 33, 'y').rect(14, 41, 17, 41, 'y')
    c.box(4, 11, 27, 29, 'K', 'G').h_line(5, 26, 12, 'g').box(6, 14, 20, 26, 'K', 'b').rect(7, 15, 19, 17, 'c').art(8, 16, ['*    *  ', '**      ']).h_line(7, 19, 25, 'B')
    c.rect(22, 15, 25, 16, 'y').rect(22, 19, 25, 19, 'k').rect(22, 21, 25, 21, 'k').rect(22, 23, 25, 23, 'k')
    for k in range(7):
        c.dot(14 - k // 2 - 1, 10 - k, 'K').dot(16 + k // 2 + 1, 10 - k, 'K')
    return c


def cases():
    """the wall of cases a bellhop vanishes behind, four wide and three high; GEAR"""
    c = Canvas(64, 48, GEAR)
    def case(x, y, w, h, a, b, light, straps=False):
        c.box(x, y, x + w, y + h, 'K', a).h_line(x + 1, x + w - 1, y + 1, light).v_line(x + w - 1, y + 2, y + h - 1, b).h_line(x + 1, x + w - 1, y + h - 1, b)
        m = x + w // 2
        c.h_line(m - 3, m + 3, y + 2, 'K').h_line(m - 2, m + 2, y + 3, light)
        for u in (x + 3, x + w - 4):
            c.rect(u, y + 1, u + 1, y + h - 1, b if not straps else 'Y') if h > 8 else c.rect(u, y + h // 2, u + 1, y + h // 2, 'y')
    case(2, 33, 25, 13, 'r', 'R', 'Y', True), case(28, 31, 17, 15, 'g', 'G', '*'), case(46, 34, 16, 12, 'b', 'B', 'c', True)
    case(4, 19, 20, 14, 'b', 'B', 'c'), case(24, 20, 21, 11, 'o', 'R', 'Y', True), case(45, 19, 15, 15, 'r', 'R', '*')
    case(8, 9, 15, 10, 'n', 'G', '*'), case(23, 6, 18, 14, 'w', 'g', '*', True), case(43, 9, 14, 10, 'o', 'R', 'y')
    return c.rect(8, 27, 12, 30, 'y').rect(50, 27, 54, 30, 'c').rect(33, 38, 38, 42, 'r').rect(35, 40, 36, 40, '*')


def open_wall():
    """no wall at all: two pillars, curtains tied back, the lagoon and its palms behind a low rail; six wide; SEA"""
    c, e = Canvas(96, 32, SEA), 95
    c.rect(0, 0, e, 21, 'c').rect(0, 13, e, 27, 'b').h_line(0, e, 13, 'T')
    for x, y, n in ((20, 16, 7), (52, 15, 6), (72, 18, 5), (34, 20, 8), (60, 22, 6), (14, 23, 5)):
        c.h_line(x, x + n, y, 'c')
    for x, y in ((24, 6), (62, 4)):
        c.h_line(x, x + 13, y + 1, '*').h_line(x + 3, x + 9, y, '*').h_line(x - 3, x + 10, y + 2, '*')
    c.fill(lambda x, y: 34 <= x <= 62 and 12 - 5 * math.sin((x - 34) / 28 * math.pi) <= y <= 12, 'T').fill(lambda x, y: 38 <= x <= 52 and 12 - 4 * math.sin((x - 34) / 28 * math.pi) <= y <= 10, 't')
    for x in range(0, e + 1):
        c.v_line(x, 25 + round(math.sin(x / 7)), 28, 'y').dot(x, 24 + round(math.sin(x / 7)), '*')
    for x, y in ((27, 9), (74, 7)):
        for k in range(26 - y):
            u = x + round(k * k / 60)
            c.dot(u, y + k, 'K').dot(u + 1, y + k, 'm').dot(u + 2, y + k, 'd').dot(u + 3, y + k, 'K')
        c.art(x - 7, y - 6, ['   KKKK KKKKK   ', '  KTttTKTttTTK  ', ' KTTTTTTTTTTTTK ', 'KTTKKTTUTTKKTUK ', 'KUK KTUKUTK KUUK', ' K  KUK KUK  KK ', '     K   K      '])
    for x in (0, 84):
        c.box(x, 0, x + 11, 30, 'K', 'w').v_line(x + 1, 0, 29, '*').v_line(x + 2, 0, 29, '*').rect(x + 9, 0, x + 10, 29, 'l').rect(x, 27, x + 11, 30, 'K').rect(x + 1, 28, x + 10, 29, 'l')
    for x, flip in ((12, False), (74, True)):    # the curtains, tied back at the pillars
        for y in range(0, 26):
            w = round(9 - y * .45) if y < 15 else round(2 + (y - 15) * .3)
            for k in range(w + 1):
                c.dot(x + k if not flip else x + 9 - k, y, 'K' if k == w else 'Y' if y in (14, 15) else 'v' if k % 3 == 2 else '*')
    c.h_line(12, 83, 28, 'K').h_line(12, 83, 29, 'l').h_line(12, 83, 30, 'm')
    return c.h_line(0, e, 31, 'K')


def round_desk():
    """a ring of cream marble with somebody in its middle, seven wide and four high; ROOM letters of the marble"""
    c = Canvas(112, 64, ROOM)
    m = 55.5
    out, hole = (lambda x, y: ellipse(m, 27, 55, 25)(x, y)), (lambda x, y: ellipse(m, 28, 36, 15.5)(x, y))
    c.fill(lambda x, y: any(out(x, y - k) for k in range(0, 13)), 'K')
    c.fill(lambda x, y: y > 27 and any(ellipse(m, 27, 54, 24)(x, y - k) for k in range(1, 12)), lambda x, y: 'l' if x < 24 else 'm' if x < 84 else 'd')
    for x in range(5, 108):                      # the panels of its front, a band of teal under the edge
        top = max([y for y in range(27, 53) if out(x, y)] or [0])
        if top:
            c.dot(x, top, 'K').dot(x, top + 1, '*').dot(x, top + 2, 'y').dot(x, top + 3, 'y')
            if x % 12 in (3,):
                c.v_line(x, top + 5, min(top + 10, 62), 'd')
            if x % 12 in (4,):
                c.v_line(x, top + 5, min(top + 10, 62), 'v')
    c.fill(ellipse(m, 27, 54, 24), 'w').fill(lambda x, y: ellipse(m, 27, 54, 24)(x, y) and not ellipse(m, 28, 53, 23.4)(x, y), '*')
    for a, b in ((8, 24), (17, 37), (30, 46), (78, 47), (95, 36), (101, 20), (30, 8), (70, 6)):
        c.h_line(a, a + 3, b, 'v').h_line(a + 2, a + 5, b + 1, 'v')
    c.fill(ellipse(m, 28, 37.4, 16.6), 'v').fill(hole, 'K')
    for x in range(19, 93):                      # inside: the far side of the ring, then the floor
        ys = [y for y in range(10, 46) if ellipse(m, 28, 35.4, 14.8)(x, y)]
        if ys:
            for y in ys:
                k = y - ys[0]
                c.dot(x, y, 'l' if k == 0 else 'm' if k < 7 else 'd' if k < 8 else 'K' if k == 8 else 'c' if k < 12 else 'a')
        if ys:
            c.dot(x, ys[-1] + 1, 'K').dot(x, ys[0] - 1, 'K')
    c.box(5, 14, 17, 26, 'K', 'd').h_line(6, 16, 15, 'l').box(7, 17, 15, 21, 'K', 'y').rect(8, 18, 10, 18, '*').h_line(7, 15, 24, 'v')     # a till, flowers in a glass, a bell
    c.art(92, 7, ['   KK KK   ', '  K**K**KK ', ' K**lK*l**K', ' Kl*KKKl*lK', 'KyKK**lKKyK', 'KyyKl*KyyyK', ' KKyyyyyKK ', '   KyyyK   ', '   KwwvK   ', '   KwwvK   ', '    KKK    '])
    return c.art(52, 44, ['   K   ', '  KlK  ', ' KlmmK ', 'KlmmmdK', 'KKKKKKK'])


def pillar():
    """a pillar of marble, one wide and three high; ROOM"""
    c = Canvas(16, 48, ROOM)
    c.box(3, 6, 12, 42, 'K', 'w').v_line(4, 7, 41, '*').v_line(5, 7, 41, '*').v_line(10, 7, 41, 'v').v_line(11, 7, 41, 'l')
    for y0, y1 in ((1, 6), (40, 46)):
        c.box(1, y0, 14, y1, 'K', 'w').h_line(2, 13, y0 + 1, '*').h_line(2, 13, y1 - 1, 'l').h_line(2, 13, y1 - 2, 'y')
    return c


def wave_desk():
    """the desk of the Tide Song: a pale top, a wave of three blues rolling along its front, a shell and a bell on it; six wide, two high; SEA"""
    c = Canvas(96, 32, SEA)
    c.box(1, 5, 94, 30, 'K', 'U').rect(2, 6, 93, 15, 'w').h_line(2, 93, 6, '*').h_line(2, 93, 15, 'v').h_line(2, 93, 16, 'K')
    for x in range(2, 94):
        crest = 20 + round(2.4 * math.sin(x / 4.8))
        c.v_line(x, 17, crest - 1, 'c').dot(x, crest, '*').v_line(x, crest + 1, 24 + round(1.6 * math.sin(x / 4.8 + 1)), 'b').v_line(x, 25 + round(1.6 * math.sin(x / 4.8 + 1)), 27, 'T')
    c.h_line(2, 93, 28, 'U').h_line(2, 93, 29, 'U')
    c.box(8, 3, 20, 12, 'K', 'm').rect(9, 4, 19, 4, 'l').box(10, 5, 18, 10, 'K', 'b').h_line(11, 15, 6, 'c')                                      # a screen
    c.art(44, 6, ['   K   ', '  KyK  ', ' KyYyK ', 'KyyyyyK', 'KKKKKKK'])
    c.art(68, 3, ['   KKKKK   ', '  KyKyKyK  ', ' KyKlyKylK ', 'KyyKyylKyyK', 'KyKyyKyyKyK', ' KKyKyKyKK ', '   KlylK   ', '    KKK    '])                    # a shell
    return c.rect(28, 9, 37, 12, '*').h_line(28, 37, 12, 'v').h_line(29, 35, 10, 'K')


def fish_tank():
    """a wall of water in a frame of wood: weed, coral, five fish; five wide and three high; SEA"""
    c = Canvas(80, 48, SEA)
    c.box(1, 2, 78, 45, 'K', 'm').rect(2, 3, 77, 5, 'l').h_line(2, 77, 6, 'd').rect(2, 38, 77, 43, 'm').h_line(2, 77, 38, 'l').h_line(2, 77, 44, 'D')
    c.box(4, 7, 75, 36, 'K', 'b').rect(5, 8, 74, 10, 'c').h_line(5, 74, 8, '*')
    for x in range(5, 75):
        c.dot(x, 11 + round(math.sin(x / 3)), 'c').v_line(x, 32 + round(math.sin(x / 9)), 35, 'y').dot(x, 32 + round(math.sin(x / 9)), '*')
    for x, y0 in ((9, 20), (13, 24), (40, 22), (66, 18), (70, 23)):             # weed
        for y in range(y0, 34):
            u = x + round(1.4 * math.sin(y / 2.2))
            c.dot(u, y, 'T').dot(u + 1, y, 't').dot(u + 2, y, 'U')
    c.fill(ellipse(24, 31, 6, 4), 'K').fill(ellipse(24, 31, 5, 3), 'v').h_line(21, 25, 29, '*').fill(ellipse(55, 32, 5, 3.4), 'K').fill(ellipse(55, 32, 4, 2.4), 'l')
    fish, back = [' KKKK  K', 'KYYyYKYK', 'KY*yYYYK', 'KYYyYKYK', ' KKKK  K'], ['K  KKKK ', 'K*KvU*vK', 'K***U*KK', 'K*KvU**K', 'K  KKKK ']
    c.art(17, 15, fish).art(46, 24, fish).art(57, 13, back).art(30, 20, back)
    for x, y in ((28, 14), (29, 11), (52, 19), (51, 15), (71, 14)):
        c.dot(x, y, '*').dot(x + 1, y, 'c')
    for k in range(9):                                                         # light on the glass
        c.dot(12 - k // 2, 9 + k, '*').dot(68 - k // 2, 22 + k, 'c')
    return c


def make(general):
    del general
    r = i.Rooms('gTileset_AlolaMotel', {**ROOMS, **BANKS, 'sea': i.WOOD['sea']})
    r.look('room', 'lilac', 'W', '.', lilac_top, lilac_low, lilac_floor, names=('lilac plaster over boards', 'carpet the colour of sand'))
    r.look('lobby', 'marble', 'B', '_', marble_top, marble_low, marble_floor, names=('cream marble', 'polished marble'))
    a, b, both = ['room'], ['lobby'], ['room', 'lobby']
    r.rug('r', 'lilac rug with a gold line', 'rug', 'violet', FIT, i.woven('r', 'R', 'y', 'u'), {'r': 'R'})
    r.mat('violet', 'room'), r.mat('violet', 'lobby', 'mat on lobby'), r.lift('violet', b), r.stairs('violet', b)
    r.drawn('cooler that rattles', cooler(), 'gear', WALL, a)
    r.drawn('lilac bed', i.bed(wide=3), 'violet', FREE3, a, near=True, solid=[[1] * 3] * 3)
    r.drawn('narrow lilac bed', i.bed(), 'violet', FREE3, a, near=True, solid=[[1] * 2] * 3)
    r.drawn('lamp on a table', lamp_table(), 'violet', FREE, a, near=True, solid=[[1], [1]])
    r.drawn('map with a string', string_map(), 'gear', WALL, a)
    r.drawn('table with a lamp and a file', desk_of_looker(), 'violet', FREE, a, solid=[[1] * 3] * 2)
    r.drawn('table with two cups', two_cups(), 'violet', FREE, a, solid=[[1] * 3] * 2)
    r.drawn('case of green balls', case_of_balls(), 'gear', FREE, a, solid=[[1] * 2] * 2)
    r.drawn('boots full of sand', boots(), 'gear', ('open',), a, solid=[[1, 1]])
    r.drawn('wardrobe', wardrobe(), 'violet', AGAINST, a), r.drawn('television', television(), 'gear', AGAINST, a)
    r.drawn('window', i.window(), 'sea', WALL, a), r.drawn('stool', t.stool(), 'violet', ('open',), a, solid=[[0]])
    r.drawn('wall open on the lagoon', open_wall(), 'sea', WALL, b)
    r.drawn('wall of cases', cases(), 'gear', FREE3, b, solid=[[0] * 4, [1] * 4, [1] * 4], over=(0,))
    r.drawn('round desk of marble', round_desk(), 'marble', ('open',) * 4, b, solid=[[1] * 7, [1] * 7, [1, 1, 0, 0, 0, 1, 1], [1] * 7], behaviour={(x, 3): COUNTER for x in range(7)}, shade=False)
    r.drawn('pillar', pillar(), 'marble', FREE3, b, solid=[[0], [0], [1]], over=(0, 1))
    r.drawn('sofa', t.sofa(3), 'violet', FREE, b)
    r.plants(both)
    r.rug('q', 'blue mat of the Tide Song', 'blue', 'sea', SEA, i.woven('b', 'c', '*', 'T'), {'b': 'T'})
    r.s.letters['_']['joins'] += 'q'
    r.drawn('desk like a wave', wave_desk(), 'sea', FREE, b, solid=[[1] * 6] * 2, behaviour={(x, 1): COUNTER for x in range(6)})
    r.drawn('wall of water with fish', fish_tank(), 'sea', FREE3, b, solid=[[0] * 5, [1] * 5, [1] * 5], over=(0,))
    return r.s, ('Two looks. W . a motel room (bare names): "lilac bed" 3x3 and "narrow lilac bed" 2x3, "lamp on a table" 1x2 (each also "... next to the wall" with its first row right under the wall, y 2), '
                 '"cooler that rattles" 3x2 and "map with a string" 5x2 on the wall, "table with a lamp and a file" 3x2, "table with two cups" 3x2, "case of green balls" 2x2, "boots full of sand" 2x1, wardrobe 2x3, television 2x3. '
                 'B _ the lobby of a great hotel in cream marble: "wall open on the lagoon" 6x2 side by side along the back wall, "round desk of marble" 7x4 (its clerk stands in the ring at x+2..4, y+2; talked across from the south, 0x80), '
                 '"wall of cases" 4x3 (somebody can stand behind its first row), "pillar" 1x3, lift, stairs, sofa. r a lilac rug of any size: one under every group of sofas and pillars, else the marble is empty. The ring is closed: nobody walks into it. The Tide Song Hotel has things of its own: "desk like a wave" 6x2 (talked across), "wall of water with fish" 5x3, the blue mat q.')
