"""AlolaCenter: the POKeMON CENTER of the islands. The nurse in the middle, two shops on the right, a cafe with stools on the left; a
border of shells on the wall and flowers in the floor."""
import inside as i
import town_rooms as t
from canvas import Canvas
from inside import AGAINST, COUNTER, FIT, FREE, GEAR, SEA, WALL, block, disc, ellipse

SHORE = '4a5078 ffffff fdf6ea f6d8c4 8fd8d4 5cb8ba 3f8f9e 326a80 fbf3e2 f6e6cc eed9bb d8cdca d3c2ba c8b0aa f2836e'
BANKS = {'shore': SHORE}


def wall_top(x, y):
    """cream with a border of shells"""
    if y == 8:
        return 'y'
    if y < 9:
        return 'w'
    u, v = abs((x % 16) - 7.5), y - 9
    if v < 6 and u <= (3, 5, 6, 6, 4, 2)[v]:
        return 'v' if int(u) % 3 == 1 and v < 5 else '*'
    return 'l' if v < 6 else 'm'


def wall_low(x, y):
    if y < 2:
        return 'y' if y == 0 else 'l'
    if y > 12:
        return {13: 'd', 14: 'D', 15: 'K'}[y]
    wave = 6 + (0, 1, 1, 2, 2, 1, 1, 0)[x % 8]
    return '*' if y == wave else 'l' if y < wave else 'm'


def floor(x, y):
    """a pale tile with a flower where four of them meet"""
    if x == 15 or y == 15:
        return 'f'
    return 'a'


def flower_tile(x, y):
    """the tile with a hibiscus in it"""
    if x == 15 or y == 15:
        return 'f'
    rows = ('    yy yy    ', '   yyyyyyy   ', '   yyyvyyy   ', '  vyyv*vyyv  ', ' yyyv***vyyy ', ' yyyyv*vyyyy ', '  yyyyvyyyy  ', '   yyyyyyy   ', '    yy yy    ')
    if 1 <= x <= 13 and 3 <= y <= 11:
        k = rows[y - 3][x - 1]
        return 'a' if k == ' ' else k
    return 'a'


def ball(c, x, y, r=5):
    """a POKe BALL as a sign; GEAR"""
    if r < 4:
        return c.art(int(x) - 3, y - 3, ['  KKK  ', ' KrrrK ', 'KrwrrrK', 'KKK*KKK', 'K*****K', ' K**gK ', '  KKK  '])
    disc(c, x, y, r, r, 'w', 'k').fill(lambda a, b: ellipse(x, y, r, r)(a, b) and b < y, 'r').fill(lambda a, b: ellipse(x, y, r, r)(a, b) and b == round(y), 'k')
    return disc(c, x, y, 1.4, 1.4, '*', 'k')


def counter(w, top, front, dark, letters, ends='', motif=None):
    """a counter one row deep with a clerk behind it; its first row is the clerk's: only the ends that go up to the wall fill it.
    ends: 'l', 'r' or both"""
    c, e = Canvas(w * 16, 32, letters), w * 16 - 1
    c.box(0, 15, e, 31, 'K', front).rect(1, 16, e - 1, 20, top).h_line(1, e - 1, 16, '*').h_line(1, e - 1, 21, 'K').h_line(1, e - 1, 30, dark).h_line(1, e - 1, 29, dark)
    for x in range(8, e, 16):
        if motif:
            motif(c, x, 25)
    if 'l' in ends:
        c.box(0, 0, 11, 21, 'K', top).v_line(1, 0, 20, '*').rect(1, 16, 12, 20, top)
    if 'r' in ends:
        c.box(e - 11, 0, e, 21, 'K', top).v_line(e - 10, 0, 20, '*').rect(e - 12, 16, e - 1, 20, top)
    return c


def shell(a, b):
    def draw(c, x, y):
        for v, half in enumerate((2, 4, 5, 4, 3, 1)):
            for u in range(-half, half + 1):
                c.dot(x + u, y - 2 + v, b if u in (-2, 2) and v < 4 or u == 0 and v < 3 else a)
    return draw


def petal(a, b):
    def draw(c, x, y):
        for u, v in ((-2, -2), (2, -2), (-3, 1), (3, 1), (0, 3)):
            c.rect(x + u - 1, y + v - 1, x + u + 1, y + v, a)
        c.rect(x - 1, y - 1, x + 1, y + 1, b)
    return draw


def nurse_counter():
    c = counter(5, 'w', 'r', 'R', FIT, 'lr')
    for x in (8, 71):
        shell('*', 'v')(c, x, 25)
    c.rect(1, 22, 78, 23, 'r')
    disc(c, 39.5, 25, 10, 4.4, '*').fill(lambda x, y: ellipse(39.5, 25, 10, 4.4)(x, y) and y < 25, 'R').h_line(30, 49, 25, 'K')
    disc(c, 39.5, 25, 2, 1.6, '*')
    c.box(17, 13, 32, 19, 'K', 'g').h_line(18, 31, 14, '*').rect(19, 16, 30, 17, 'G')
    return c.art(55, 6, ['  rr  ', ' ryyr ', ' rrrr ', '  dr  ', ' K*vK ', ' K*vK ', ' K*vK ', ' K*vK ', '  KK  '])


def cafe_counter():
    c = counter(4, 'l', 't', 'T', SEA, 'r', petal('*', 'y'))
    c.h_line(1, 62, 20, 'm')
    # a glass bell with cakes, cups, a tin of straws
    c.fill(ellipse(16, 13, 10, 9), 'K', (0, 0, 40, 16)).fill(ellipse(16, 13, 9, 8), 'c', (0, 0, 40, 16)).rect(5, 15, 27, 18, 'K').rect(6, 16, 26, 17, 'v')
    c.art(9, 10, [' yy  dd  yy', 'yYYydmmdyYY', 'mmmmddddmmm', 'mmmmddddmmm']).dot(10, 8, '*').dot(11, 7, '*').dot(12, 6, '*')
    for x in (31, 40):
        c.art(x, 12, [' KKKK  ', 'KDDDDKK', 'K***vKK', 'K***vK ', ' KKKK  '])
    return c


def shop_counter():
    """two tills"""
    c = counter(4, 'w', 'b', 'B', GEAR, 'l', None)
    for x in range(8, 63, 16):
        ball(c, x, 25, 3)
    for x in (15, 46):
        c.box(x, 6, x + 13, 17, 'K', 'g').h_line(x + 1, x + 12, 7, '*').box(x + 2, 8, x + 11, 12, 'K', 'n').rect(x + 2, 14, x + 11, 15, 'G').h_line(x + 3, x + 6, 10, 'w')
    return c


def sign():
    """over the nurse: a shell with the POKe BALL in it, three wide; GEAR"""
    c = Canvas(48, 32, GEAR)
    for k, (x, y, r) in enumerate(((8, 19, 6), (39, 19, 6), (13, 13, 7), (34, 13, 7), (23.5, 11, 8))):
        disc(c, x, y, r, r, 'r', 'K')
    c.fill(lambda x, y: ellipse(23.5, 20, 17, 9)(x, y), 'r').fill(lambda x, y: ellipse(23.5, 21, 17, 9)(x, y) and not ellipse(23.5, 20, 17, 9)(x, y) and y > 20, 'K')
    for a, b in ((10, 12), (17, 6), (30, 6), (37, 12)):
        for k in range(12):
            c.dot(round(a + (23.5 - a) * k / 12), round(b + (28 - b) * k / 12), 'R')
    return ball(c, 23.5, 19, 7)


def machine():
    """the machine that makes them well, on the end of the nurse's counter: a screen over six hollows, one wide and two high; GEAR"""
    c = Canvas(16, 32, GEAR)
    c.box(1, 7, 14, 18, 'K', 'g').h_line(2, 13, 8, '*').box(3, 10, 12, 16, 'K', 'c').art(4, 11, ['   B    ', '  B B   ', 'BB   BBB', '      B '])
    c.box(0, 18, 15, 31, 'K', 'w').h_line(1, 14, 19, '*')
    for x in (4, 11):
        for y in (22, 28):
            c.fill(ellipse(x, y, 2.6, 2.2), 'K').rect(x - 1, y - 1, x + 1, y, 'r').dot(x - 1, y - 1, 'w')
    return c


def pc():
    """one wide and three high; its foot row is the PC to the engine; GEAR"""
    c = Canvas(16, 48, GEAR)
    c.box(1, 9, 14, 26, 'K', 'g').h_line(2, 13, 10, '*').v_line(13, 11, 25, 'G').box(3, 12, 12, 21, 'K', 'b').h_line(4, 9, 14, 'c').h_line(4, 7, 16, 'c').h_line(4, 10, 18, 'c').dot(11, 24, 'n')
    c.box(0, 26, 15, 34, 'K', 'w').h_line(1, 14, 27, '*').box(2, 29, 11, 32, 'G', 'g')
    c.box(1, 34, 14, 46, 'K', 'r').h_line(2, 13, 35, 'R').h_line(2, 13, 45, 'R')
    return ball(c, 7.5, 40, 3)


def goods():
    """the shelves of the two shops, four wide; GEAR"""
    c = Canvas(64, 32, GEAR)
    c.box(1, 3, 62, 31, 'K', 'w').rect(2, 4, 61, 5, 'b')
    for row, y in enumerate((16, 28)):
        c.rect(3, y - 9, 60, y, 'c').h_line(2, 61, y + 1, 'K').h_line(2, 61, y + 2, 'g')
        for k, x in enumerate(range(5, 58, 7)):
            a, b = ('rR', 'bB', 'yY', 'nB')[(k + row) % 4]
            if (k + row) % 3 == 0:
                disc(c, x + 2, y - 3, 2.5, 2.5, 'w').rect(x, y - 5, x + 4, y - 4, a).h_line(x, x + 4, y - 3, 'K')
            elif (k + row) % 3 == 1:
                c.box(x, y - 6, x + 5, y, 'K', a).v_line(x + 4, y - 5, y - 1, b).rect(x + 2, y - 8, x + 3, y - 7, 'K').dot(x + 1, y - 4, '*')
            else:
                c.box(x, y - 7, x + 5, y, 'K', a).rect(x + 1, y - 5, x + 4, y - 3, 'w')
    return c.v_line(31, 4, 30, 'K').v_line(32, 4, 30, 'K')


def cafe_wall():
    """a chalk board, a machine that hisses and a shelf of cups, four wide; SEA"""
    c = Canvas(64, 32, SEA)
    c.box(1, 8, 22, 25, 'K', 'm').box(3, 10, 20, 23, 'K', 'U').art(6, 12, [' ***  ', '*   **', '*   * ', ' ***  '])
    for y in (18, 20):
        c.h_line(5, 13, y, 'v').h_line(16, 18, y, 'y')
    c.dot(15, 13, 'y').dot(17, 14, 'y').rect(26, 14, 61, 15, 'l').h_line(26, 61, 16, 'K')
    for k, x in enumerate(range(27, 58, 7)):
        c.box(x, 8, x + 5, 13, 'K', 'ty*cY'[k]).dot(x + 1, 9, '*')
    c.box(28, 18, 47, 31, 'K', 'v').h_line(29, 46, 19, '*').rect(31, 22, 44, 25, 'K').rect(33, 26, 34, 27, 'K').rect(41, 26, 42, 27, 'K').rect(30, 20, 32, 20, 'Y').box(36, 26, 39, 30, 'K', '*')
    return c.box(51, 20, 60, 31, 'K', 't').h_line(52, 59, 21, '*').box(53, 24, 58, 28, 'K', 'y')


def tall_stool():
    c = Canvas(16, 16, SEA)
    c.rect(7, 7, 8, 13, 'v').h_line(4, 11, 14, 'K').h_line(5, 10, 13, 'v')
    return disc(c, 7.5, 5, 6, 3.6, 'T').fill(ellipse(7.5, 4.2, 6, 2.8), 't').h_line(4, 8, 3, '*')


def shell_rug():
    """a great shell in the floor before the nurse, five wide and three high, walked on; FIT"""
    import math
    c = Canvas(80, 48, FIT)
    far = lambda x, y: (math.hypot((x - 39.5) / 1.02, y - 44), math.degrees(math.atan2(44 - y, (x - 39.5) / 1.02)))
    def inside(x, y, less=0):
        r, a = far(x, y)
        return 6 <= a <= 174 and r <= 38 + 3.6 * abs(math.sin(math.radians(a * 180 / 168 * 7 - 45))) - less
    c.fill(inside, 'K').fill(lambda x, y: inside(x, y, 1.6), 'R').fill(lambda x, y: inside(x, y, 3.4), 'w')
    c.fill(lambda x, y: inside(x, y, 3.4) and int(far(x, y)[1] / 12) % 2 == 0, 'r').fill(lambda x, y: inside(x, y, 3.4) and int(far(x, y)[0]) in (22, 23), 'y')
    return c.fill(lambda x, y: ellipse(39.5, 43, 11, 4.4)(x, y), 'K').fill(lambda x, y: ellipse(39.5, 43, 10, 3.4)(x, y), 'y')


def make(general):
    del general
    r = i.Rooms('gTileset_AlolaCenter', {**BANKS, 'fit': i.WOOD['fit'], 'sea': i.WOOD['sea']})
    look = ['shore']
    r.look('shore', 'shore', 'W', '.', wall_top, wall_low, floor, names=('cream with a border of shells', 'pale tiles'), joins='ro*')
    r.tiled('*', 'tile with a flower', 'shore', i.ROOM, flower_tile)
    r.partition('I', 'shore')
    r.mat('fit', 'shore')
    r.stairs('fit', look)
    talk = lambda w: {(x, 1): COUNTER for x in range(w)}
    r.drawn('nurse counter', nurse_counter(), 'fit', ('floor', 'open'), look, behaviour=talk(5), solid=[[1, 0, 0, 0, 1], [1] * 5])
    r.drawn('shop counter', shop_counter(), 'gear', ('floor', 'open'), look, behaviour=talk(4), solid=[[1, 0, 0, 0], [1] * 4])
    r.drawn('cafe counter', cafe_counter(), 'sea', ('floor', 'open'), look, behaviour=talk(4), solid=[[0, 0, 0, 1], [1] * 4])
    r.drawn('shell sign', sign(), 'gear', WALL, look)
    r.drawn('healing machine', machine(), 'gear', WALL, look)
    r.drawn('pc', pc(), 'gear', AGAINST, look, behaviour={(0, 2): 0x83})
    r.drawn('shop shelves', goods(), 'gear', WALL, look)
    r.drawn('cafe shelf', cafe_wall(), 'sea', WALL, look)
    r.drawn('tall stool', tall_stool(), 'sea', ('open',), look, solid=[[0]])
    r.drawn('shell in the floor', shell_rug(), 'fit', ('open',) * 3, look, solid=[[0] * 5] * 3, shade=False)
    r.drawn('sofa', t.sofa(3), 'fit', FREE, look)
    r.drawn('low table', t.low_table(), 'fit', ('open',), look)
    r.drawn('sea window', i.sea_window(), 'sea', WALL, look)
    r.drawn('window', i.window(), 'sea', WALL, look)
    r.drawn('flowers', i.flowers(), 'gear', FREE, look, over=(0,), by_wall=True)
    r.plants(look)
    return r.s, ('A POKeMON CENTER of 15 by 10 as every island has it: "cafe counter" at 0,2, "nurse counter" at 5,2, "shop counter" at 11,2 (each one row deep, '
                 '0x80, the clerk in the row behind it), over them "cafe shelf" 0,0, "shell sign" 6,0, "healing machine" 9,0 and "shop shelves" 11,0; '
                 '"pc" at 10,0 (its foot is the PC, 0x83), "shell in the floor" at 5,4, the mat at 6,9 with the name "mat". * is a floor tile with a flower: '
                 'one here and there.')
