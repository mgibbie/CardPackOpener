"""AlolaRooms: the houses of Melemele and Akala: canes over dark boards. Hala's ring, the boxes nobody has unpacked, the things of a garage (laid with in_rooms_sea),
hammock and rods, garlands, berry baskets, the cushions of the PIKACHU friends and of the fan club's chairman, a farmer's kitchen."""
import math

import inside as i
import town_rooms as t
from canvas import Canvas
from inside import AGAINST, FIT, FREE, FREE3, GEAR, SEA, WALL, disc, ellipse


def carton(c, x0, y0, x1, y1, split, tape='w'):
    i.block(c, x0, y0, x1, y1, split, 'l', 'm', 'd')
    m = (x0 + x1) // 2
    return c.rect(m - 1, y0 + 1, m + 1, split, tape).rect(m - 1, split + 1, m + 1, split + 4, 'v')


def meowth(c, x, y):
    """asleep, curled up, its chin on its paws; 30 by 19"""
    d = Canvas(32, 24, FIT)
    d.fill(ellipse(18, 13, 11, 6.5), 'w').fill(lambda a, b: ellipse(18, 13, 11, 6.5)(a, b) and not ellipse(17, 11, 11, 6.5)(a, b), 'v')
    d.fill(lambda a, b: 5 <= math.hypot(a - 23, (b - 12) * 1.2) <= 8 and b > 9, 'w')
    d.fill(lambda a, b: 5 <= math.hypot(a - 23, (b - 12) * 1.2) <= 8 and 14 < b and a < 21, 'm')
    d.fill(ellipse(9, 12, 7.6, 5.6), '*').fill(lambda a, b: ellipse(9, 12, 7.6, 5.6)(a, b) and b > 14, 'w')
    d.art(2, 2, ['             ', ' D         D ', 'DdD       DdD', 'DddD     DddD', ' DDD     DDD '])
    d.outline('K', inside=False)
    d.art(6, 4, [' yy ', 'yyYY', 'yyYY', 'yyYY', ' YY '])
    d.art(4, 12, ['K  K   K  K', ' KK     KK ', '    rr     ', '    KK     '])
    return c.paste(d, x, y)


def boxes():
    """three wide and three high; FIT"""
    c = Canvas(48, 48, FIT)
    carton(c, 26, 3, 46, 26, 9), carton(c, 24, 22, 47, 46, 29)
    carton(c, 0, 20, 27, 46, 28)
    c.art(4, 36, ['DDD DDDD', 'D D D   ', 'DDD DDD '])
    return meowth(c, 0, 5)


def carton_small():
    return carton(Canvas(32, 32, FIT), 3, 4, 28, 30, 13).art(6, 21, ['DDD DD', ' D  DD'])


def globe():
    """on its stand, a red pin in it; GEAR"""
    c = Canvas(32, 32, GEAR)
    c.fill(lambda x, y: 12.4 <= math.hypot(x - 16, y - 12.5) <= 14 and (x > 15 or y > 20), 'o')
    disc(c, 15, 12, 9.6, 9.6, 'b')
    ball = ellipse(15, 12, 9.6, 9.6)
    c.fill(lambda x, y: ball(x, y) and (ellipse(10, 9, 5, 4)(x, y) or ellipse(13, 16, 3, 5)(x, y) or ellipse(21, 14, 4, 5)(x, y) or ellipse(19, 5, 4, 2)(x, y)), 'n')
    c.fill(lambda x, y: ball(x, y) and not ellipse(13, 10, 9.6, 9.6)(x, y), 'B').rect(10, 4, 12, 5, 'c')
    c.art(17, 5, [' KKK ', 'KrrRK', 'KrrRK', ' KRK ', '  K  '])
    return c.rect(14, 26, 18, 27, 'o').box(9, 27, 23, 30, 'K', 'o').h_line(10, 22, 28, 'Y')


def car():
    """the front half of a car, its bonnet up, one wheel on a box; three wide and three high; GEAR"""
    c = Canvas(48, 48, GEAR)
    c.box(7, 1, 40, 13, 'K', 'r').h_line(8, 39, 2, '*').rect(8, 10, 39, 12, 'R').rect(12, 5, 35, 8, 'R').box(5, 12, 42, 23, 'K', 'k')
    c.box(15, 14, 31, 22, 'K', 'g').h_line(16, 30, 15, '*').rect(18, 17, 21, 20, 'G').rect(24, 17, 27, 20, 'G').v_line(10, 14, 20, 'o').rect(33, 16, 38, 20, 'Y').h_line(34, 37, 18, 'o')
    c.box(2, 19, 45, 38, 'K', 'r').h_line(3, 44, 20, 'w').rect(3, 33, 44, 37, 'R').box(14, 23, 33, 32, 'K', 'G')
    for y in (25, 28, 31):
        c.h_line(15, 32, y, 'k')
    for x in (8, 39):
        disc(c, x, 27, 4, 4, 'y'), c.rect(x - 2, 24, x - 1, 25, '*')
    c.box(1, 34, 46, 38, 'K', 'g').h_line(2, 45, 35, '*').box(19, 33, 28, 38, 'K', 'w').h_line(21, 26, 35, 'b')
    c.box(3, 39, 12, 47, 'K', 'k').v_line(5, 40, 46, 'G').v_line(8, 40, 46, 'G').h_line(3, 12, 47, 'K')
    return c.box(33, 39, 46, 47, 'K', 'o').h_line(34, 45, 40, 'Y').h_line(34, 45, 43, 'R')


def board_on_beams():
    """a surfboard laid over two beams under the roof, five wide and two high; SEA"""
    c = Canvas(80, 32, SEA)
    for x in (14, 58):
        c.box(x, 0, x + 7, 31, 'K', 'm').v_line(x + 1, 0, 31, 'l').v_line(x + 6, 0, 31, 'd')
    flat = Canvas(16, 80, SEA)
    i.surfboard(flat, 2, 2, 74, 't', 'T', '*', 12)
    c.fill(lambda x, y: 8 <= y < 24 and flat.px[x, 23 - y], lambda x, y: int(flat.px[x, 23 - y]))
    for x in (14, 58):
        c.rect(x + 2, 7, x + 4, 23, 'y').v_line(x + 1, 7, 23, 'K').v_line(x + 5, 7, 23, 'K')
    return c


def tools_board():
    """tools on a board over a bench, two wide and three high; GEAR"""
    c = Canvas(32, 48, GEAR)
    c.box(1, 4, 30, 22, 'K', 'o').h_line(2, 29, 5, 'Y')
    c.art(4, 8, ['ggg ', 'g g ', 'ggg ', ' g  ', ' g  ', ' g  ', ' g  ', 'gg  ']).art(11, 8, ['wggw', 'wggw', ' yy ', ' yy ', ' yy ', ' yy ']).art(18, 8, ['rr', 'rr', 'rr', 'gg', 'gg', ' g', ' g']).art(23, 8, ['wwww', 'wGwG', 'wGwG', 'w   ', 'bb  ', 'bb  '])
    i.block(c, 0, 25, 31, 46, 31, 'Y', 'o', 'R')
    c.box(4, 35, 27, 43, 'K', 'R').rect(13, 38, 18, 39, 'y')
    return c.box(18, 21, 28, 29, 'K', 'r').h_line(19, 27, 24, 'R').h_line(20, 26, 20, 'K').art(4, 26, [' KKKK ', 'KkkkkK', ' KKKK '])


def ring():
    """HALA's ring: a rope as thick as an arm on a square of clay, six by six; one walks on it. FIT"""
    c = Canvas(96, 96, FIT)
    c.box(0, 0, 95, 95, 'K', 'l').box(2, 2, 93, 93, 'm').rect(1, 1, 94, 1, 'w').rect(1, 1, 1, 94, 'w')
    m = 47.5
    for y in range(96):
        for x in range(96):
            d, a = math.hypot(x - m, y - m), math.degrees(math.atan2(y - m, x - m)) % 360
            if 33 <= d <= 41:
                if d < 34 or d > 40:
                    c.dot(x, y, 'K')
                else:
                    k = (a + (d - 37) * 2.2) % 11.25
                    c.dot(x, y, 'd' if k < 1.7 else 'v' if d > 38.6 or k > 9 else '*' if d < 36.4 else 'w')
            elif d < 33 and (d > 31.6 and x < m + 24):
                c.dot(x, y, 'm')
    for x in (36, 56):
        c.rect(x, 40, x + 3, 55, '*').v_line(x + 3, 40, 55, 'v')
    return c


def empty_frame():
    """a frame with nothing in it but the wall; FIT"""
    c = Canvas(32, 32, FIT)
    c.v_line(15, 2, 4, 'K').v_line(16, 2, 4, 'K')
    for k in range(9):
        c.dot(14 - k, 5 + k // 3, 'K').dot(17 + k, 5 + k // 3, 'K')
    c.box(2, 8, 29, 29, 'K', 'Y').h_line(3, 28, 9, 'y').v_line(3, 9, 28, 'y').box(4, 10, 27, 27, 'm').box(6, 12, 25, 25, 'K')
    c.px[13:25, 7:25] = 0
    return c.h_line(7, 24, 13, 'v')


def hammock():
    """between two posts, four wide and two high; SEA"""
    c = Canvas(64, 32, SEA)
    def sag(x):
        return 6 + 13 * math.sin(math.pi * (x - 6) / 51)
    for x in range(6, 58):
        a, b = round(sag(x)), round(min(11, 2 + 11 * math.sin(math.pi * (x - 6) / 51)))
        c.v_line(x, a, a + b, 'T' if (x // 5) % 3 == 0 else 't' if (x // 5) % 3 == 1 else 'y')
        c.dot(x, a + b, 'U').dot(x, a - 1, 'K').dot(x, a + b + 1, 'K').dot(x, a, '*')
    c.box(17, 11, 29, 20, 'K', '*').h_line(18, 28, 19, 'v').v_line(28, 12, 19, 'v')
    for x in (0, 57):
        c.box(x, 1, x + 6, 30, 'K', 'm').v_line(x + 1, 2, 29, 'l').v_line(x + 5, 2, 29, 'd').box(x, 4, x + 6, 7, 'K', 'y')
    return c


def rods():
    """fishing rods on the wall and a creel under them, two wide and three high; SEA"""
    c = Canvas(32, 48, SEA)
    for k, a in enumerate('dmd'):
        x = 4 + k * 8
        for y in range(2, 40):
            b = x + (39 - y) // 9
            c.dot(b, y, a).dot(b + 1, y, 'K')
        c.rect(x, 30, x + 1, 39, 'D').box(x - 2, 25, x + 2, 29, 'K', 'cYt'[k]).dot(x, 27, 'K')
        c.v_line(x + 6, 5, 14, '*').art(x + 5, 14, ['TTT', 'TTT', '***', ' K '])
    c.box(0, 18, 31, 21, 'K', 'l').h_line(1, 30, 20, 'd')
    return i.block(c, 6, 36, 27, 46, 39, 'l', 'm', 'd').h_line(8, 25, 42, 'd').h_line(8, 25, 44, 'd').h_line(11, 22, 38, 'd')


def garlands(n=3):
    """garlands of flowers dry on a string, n wide and two high; GEAR"""
    c = Canvas(n * 16, 32, GEAR)
    for x in range(n * 16):
        c.dot(x, 5 + (x * 3 // (n * 8) if x < n * 8 else (n * 16 - 1 - x) * 3 // (n * 8)), 'K')
    for k in range(n):
        cx, col = 7.5 + k * 16, ('r', 'y', '*')[k % 3]
        for j in range(12):
            a = j * math.pi / 6
            x, y = round(cx - .5 + 5 * math.sin(a)), round(17 - 9 * math.cos(a))
            c.art(x - 1, y - 1, [' o ', 'oxo', ' o '] if j % 2 else ['nnn', 'nBn', 'nnn'], {'o': col, 'x': 'o' if col == 'y' else 'Y'})
        c.rect(round(cx) - 1, 5, round(cx), 8, 'o')
    return c.outline('K', inside=False)


def basket(c, x, y, a, b, w=16):
    """a basket heaped with berries, 16 by 16; GEAR"""
    for j, (u, v) in enumerate(((2, 3), (6, 1), (10, 3), (4, 5), (8, 4), (11, 6), (1, 6))):
        c.fill(ellipse(x + u + 1.5, y + v + 1.5, 2.9, 2.9), 'K').fill(ellipse(x + u + 1.5, y + v + 1.5, 2, 2), a if j % 3 else b).dot(x + u + 1, y + v, '*')
    c.box(x, y + 7, x + w - 1, y + 9, 'K', 'Y').box(x + 1, y + 9, x + w - 2, y + 15, 'K', 'o')
    for u in range(x + 2, x + w - 2):
        for v in range(y + 10, y + 15):
            if (u // 2 + v) % 2 == 0:
                c.dot(u, v, 'Y')
    return c


def baskets():
    """baskets of berries up to the ceiling, three wide and three high; GEAR"""
    c = Canvas(48, 48, GEAR)
    for row, y in enumerate((0, 15, 31)):
        for k in range(3):
            if (row, k) != (0, 2):
                basket(c, k * 16, y, *(('b', 'B'), ('r', 'R'), ('Y', 'y'))[(row + k) % 3])
    return c


def pile(c, x, y, ink):
    a, b, d = ink
    return i.cushion(c, x, y, a, b, d, 16, 12)


def yellow_cushions():
    """yellow cushions, and a tail behind one; three wide and two high; GEAR"""
    c = Canvas(48, 32, GEAR)
    d = Canvas(48, 32, GEAR)
    d.art(20, 1, ['       yyyyyyyyy', '      yyyyyyyyyY', '     yyyyyyyyyY ', '    yyyyyyyyYY  ', '   yyyyyyyYY    ', '  yyyyyyYY      ', '  yyyyyyyyyy    ', '    YYyyyyY     ', '     yyyyY      ', '    yyyyyyy     ',
                  '     YYyyyY     ', '      oooo      ', '     oooo       ', '    oooo        ', '   ooo          '])
    d.outline('K', inside=False)
    c.paste(d, 0, 0)
    ink = 'y', 'Y', 'o'
    pile(c, 1, 7, ink), pile(c, 32, 12, ink), pile(c, 14, 12, ink), pile(c, 4, 19, ink), pile(c, 22, 20, ink)
    return c


def chairman():
    """the chair of the fan club's chairman under all its cushions, three wide and three high; GEAR"""
    c = Canvas(48, 48, GEAR)
    c.box(7, 6, 40, 40, 'K', 'o').h_line(8, 39, 7, 'Y').v_line(8, 8, 39, 'Y')
    red, blue, gold, leaf = 'rrR', 'bbB', 'yYo', ('n', 'n', 'B')
    for x, y, ink in ((6, 0, blue), (26, 1, gold), (16, 0, red), (3, 9, leaf), (29, 10, red), (16, 9, gold), (9, 17, red), (24, 18, blue)):
        pile(c, x, y, ink)
    c.box(0, 24, 9, 43, 'K', 'o').h_line(1, 8, 25, 'Y').box(38, 24, 47, 43, 'K', 'o').h_line(39, 46, 25, 'Y')
    c.box(8, 38, 39, 45, 'K', 'o').h_line(9, 38, 39, 'Y')
    for x, y, ink in ((9, 27, gold), (22, 28, leaf), (1, 34, red), (31, 34, gold), (14, 35, blue)):
        pile(c, x, y, ink)
    return c


def milk_cans():
    """two cans, two wide and two high; GEAR"""
    c = Canvas(32, 32, GEAR)
    for x, y in ((16, 1), (2, 4)):
        c.box(x + 2, y + 2, x + 10, y + 7, 'K', 'g').box(x + 1, y, x + 11, y + 3, 'K', 'w').box(x, y + 7, x + 12, y + 25, 'K', 'g').rect(x + 1, y + 7, x + 11, y + 7, 'g')
        c.v_line(x + 3, y + 9, y + 23, '*').v_line(x + 4, y + 9, y + 23, 'w').rect(x + 9, y + 8, x + 11, y + 24, 'G').h_line(x + 1, x + 11, y + 19, 'G').h_line(x + 4, x + 8, y + 1, '*').v_line(x + 4, y + 4, y + 6, '*')
    return c


def family_table():
    """for everybody: five wide and two high; FIT"""
    c = Canvas(80, 32, FIT)
    for x in (4, 70):
        c.box(x, 20, x + 5, 30, 'K', 'd').v_line(x + 1, 20, 29, 'm')
    c.box(1, 2, 78, 23, 'K', 'l').h_line(2, 77, 3, 'w').rect(2, 19, 77, 22, 'm').h_line(2, 77, 19, 'd').h_line(2, 77, 22, 'd').h_line(2, 77, 10, 'm').h_line(2, 77, 15, 'm')
    for x, food in ((4, 'fish'), (17, 'steak'), (55, 'steak'), (68, 'fish')):
        t.plate(c, x, 7, food)
    i.fruit(c, 26, 5)
    return c.art(44, 3, ['  KKK   ', ' K***KK ', ' K**vK K', ' K**vK K', ' K***vK ', ' KrrrRK ', ' K***vK ', '  KKKK  '])


def kitchen_beam():
    """onions, corn and a ham on a pole, three wide, drawn over; GEAR"""
    c = Canvas(48, 16, GEAR)
    c.box(0, 0, 47, 3, 'K', 'o').h_line(1, 46, 1, 'Y')
    d = Canvas(48, 16, GEAR)
    d.art(4, 4, ['  n  ', ' Yyy ', ' yyYy', ' yYyy', ' yyYy', '  yy ']).art(13, 4, ['  g  ', ' rrR ', 'rrrrR', 'r*rrR', 'rrrRR', ' RRR ', '  w  ', '  w  ']).art(23, 4, [' n ', '*wg', ' wg', '**g', ' wg', ' w ']).art(32, 4, ['  n  ', ' yYy ', ' Yyy ', ' yYy ', '  y  ']).art(40, 4, ['r', 'r', 'R', 'r', 'R'])
    return c.paste(d.outline('K', inside=False), 0, 0)


def make(general):
    del general
    r = i.room('gTileset_AlolaRooms', {'boards': ('W', '.')}, ('fit', 'sea'))
    looks = ['boards']
    r.rug('r', 'plaited mat', 'mat', 'fit', FIT, i.woven('w', 'v', 'r', 'l'), {'w': 'v'})
    r.rug('o', 'teal mat', 'teal', 'sea', SEA, i.woven('t', 'T', '*', 'U'), {'t': 'T'})
    r.mat('fit', 'boards')
    r.stairs('fit', looks), r.stairs('fit', looks, 'stairs down', up=False)
    mats = looks + ['mat']
    i.common(r, looks, only=('window', 'sea window', 'bed with a net', 'bed', 'stove', 'sink', 'shelf'))
    r.drawn('rattan chair', i.rattan_chair(), 'fit', FREE, mats, solid=[[0], [0]], over=(0,))
    r.drawn('stool', t.stool(), 'fit', ('open',), mats, solid=[[0]])
    r.drawn('flowers', i.flowers(), 'gear', FREE, looks, over=(0,))
    r.drawn('low table', i.low_table(), 'fit', FREE, mats)
    r.drawn('boxes and MEOWTH', boxes(), 'fit', FREE3, looks)
    r.drawn('box', carton_small(), 'fit', FREE, looks)
    r.drawn('globe', globe(), 'gear', FREE, looks)
    r.drawn('ring', ring(), 'fit', ('open',) * 6, looks, solid=[[0] * 6] * 6, shade=False)
    r.drawn('empty frame', empty_frame(), 'fit', WALL, looks)
    r.drawn('hammock', hammock(), 'sea', FREE, looks)
    r.drawn('fishing rods', rods(), 'sea', AGAINST, looks)
    r.drawn('garlands', garlands(), 'gear', WALL, looks)
    r.drawn('berry baskets', baskets(), 'gear', AGAINST, looks)
    r.drawn('yellow cushions', yellow_cushions(), 'gear', FREE, mats)
    r.drawn('the chairman\'s chair', chairman(), 'gear', FREE3, looks)
    r.drawn('milk cans', milk_cans(), 'gear', FREE, looks)
    r.drawn('family table', family_table(), 'fit', FREE, mats)
    return r.s, ('Houses of Alola: canes over dark boards, honey boards on the floor. W . the room (walls two rows). '
                 'r a plaited mat, o a teal one, both of any size. "ring" is HALA\'s ring, six by six, and is walked on. '
                 'The garage is laid with AlolaRoomsSea. '
                 'White rooms are AlolaRoomsWhite, the houses of Konikoni, Ula\'ula and Poni AlolaRoomsSea.')
