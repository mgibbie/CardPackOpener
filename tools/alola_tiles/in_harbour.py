"""AlolaHarbourHall: the hall of the ferries. A ticket desk under a painted map of the islands, glass over the water, benches, a vending machine."""
import math

import inside as i
import town_rooms as t
from canvas import Canvas
from inside import AGAINST, COUNTER, FIT, FREE, GEAR, ROOM, SEA, WALL, block, disc, ellipse

QUAY = '3e4a6e ffffff f7faf6 dbe8ec 7fb2d8 4c84ba 345f94 27426e efe9da e4dcc8 cbbfa8 c9c4c4 beb8b6 a59f9f f0b648'
# K line  s c b sea, light to deep  * foam  y sand  Y O melemele  p P akala  r R ula'ula  u U poni  n green
CHART = {c: i for i, c in enumerate(' K*scbyYOpPrRuUn')}
BANKS = {'quay': QUAY, 'chart': '3e3a54 ffffff bfeaf6 8fd2ee 5ab2e2 fae5a2 ffe067 d9a032 f79cbc c95c8a f0785a b03e44 b48ae0 7450a8 6cbf8c'}


def top(x, y):
    return 'l' if y in (10, 11) else 'v' if y == 12 else 'w'


def low(x, y):
    """boards of blue, side by side"""
    if y > 12:
        return {13: 'd', 14: 'D', 15: 'K'}[y]
    return '*' if y == 0 else 'l' if y == 1 or x % 8 == 0 else 'd' if x % 8 == 7 else 'm'


def floor(x, y):
    """pale slabs, a rope of blue along every second one"""
    return 'f' if y == 15 or x == 15 else 'b' if (x + y * 2) % 23 == 0 and 2 < x < 13 else 'a'


def island_map():
    """the painted map: the four islands, each in its own colour and with its own shape, white Aether between them, the lines of the ferries
    and a compass, seven wide; CHART"""
    c = Canvas(112, 32, CHART)
    c.box(0, 4, 111, 31, 'K', 'O').h_line(1, 110, 5, 'Y').box(2, 6, 109, 29, 'K', 'b')
    for x, y in ((31, 9), (54, 26), (74, 8), (103, 25), (4, 26)):
        c.h_line(x, x + 4, y, 'c').h_line(x + 2, x + 6, y + 1, 'c')
    spots = ((13, 17), (39, 20), (68, 17), (93, 18))
    for (a, b), (d, e) in zip(spots, spots[1:]):
        for k in range(40):
            if k % 4 < 2:
                c.dot(round(a + (d - a) * k / 40), round(b + (e - b) * k / 40 + 4 * math.sin(math.pi * k / 40)), '*')
    # each island by its coast, corner after corner
    coasts = (((13, 8), (19, 9), (22, 13), (20, 17), (23, 21), (20, 26), (14, 27), (9, 24), (7, 20), (11, 18), (10, 14), (8, 11)),      # Melemele, a bay in the west
              ((31, 11), (36, 9), (40, 12), (46, 10), (49, 14), (46, 18), (50, 22), (47, 26), (43, 23), (38, 26), (32, 24), (34, 19), (30, 16)),
              ((58, 12), (64, 8), (69, 10), (75, 9), (80, 14), (78, 18), (82, 22), (78, 26), (71, 25), (66, 27), (60, 23), (62, 18), (57, 16)),
              ((87, 9), (92, 8), (94, 12), (92, 14), (97, 16), (101, 14), (102, 18), (98, 21), (101, 25), (96, 27), (91, 23), (89, 18), (86, 14)))
    def land(at, x, y):
        inside = False
        for (x0, y0), (x1, y1) in zip(at, at[1:] + at[:1]):
            if (y0 > y) != (y1 > y) and x < x0 + (y - y0) * (x1 - x0) / (y1 - y0):
                inside = not inside
        return inside
    for at, (light, deep) in zip(coasts, ('YO', 'pP', 'rR', 'uU')):
        on = {(x, y) for x in range(4, 108) for y in range(7, 29) if land(at, x + .01, y + .01)}
        near = lambda x, y, r: any((x + u, y + v) in on for u in range(-r, r + 1) for v in range(-r, r + 1) if abs(u) + abs(v) <= r)
        c.fill(lambda x, y: 7 <= y <= 28 and near(x, y, 1), 'y').fill(lambda x, y: (x, y) in on, light)
        c.fill(lambda x, y: (x, y) in on and ((x + 1, y) not in on or (x, y + 1) not in on), deep)
    for x, y, tall, a in ((15, 13, 3, 'O'), (39, 16, 4, 'P'), (66, 15, 4, 'R'), (74, 16, 5, 'R'), (94, 20, 3, 'U')):       # its mountains
        for k in range(tall):
            c.h_line(x - k, x + k, y - tall // 2 + k, a).dot(x - k, y - tall // 2 + k, '*' if k < 2 and tall > 4 else 'K' if k == tall else a)
    for x, y in ((12, 22), (17, 22), (43, 20), (35, 22), (64, 22), (70, 21), (90, 12), (97, 24)):                          # its woods
        c.rect(x, y, x + 1, y, 'n').h_line(x - 1, x + 2, y + 1, 'n')
    c.box(51, 22, 55, 25, 'K', '*')                                              # Aether, white and square
    return c.art(103, 8, ['  Y  ', '  Y  ', 'YY*YY', '  Y  ', '  Y  '])


def desk():
    """the ticket desk, seven wide, a window of glass at each clerk; SEA"""
    c, e = Canvas(112, 32, SEA), 111
    c.box(0, 13, e, 31, 'K', 'l').h_line(1, e - 1, 14, 'w').h_line(1, e - 1, 19, 'm').h_line(1, e - 1, 20, 'K').rect(1, 21, e - 1, 30, 'T').h_line(1, e - 1, 21, 't').h_line(1, e - 1, 30, 'U')
    for x in range(0, 112, 16):                # a wave along its front
        for k in range(16):
            y = 26 + round(1.6 * math.sin((x + k) / 16 * 2 * math.pi))
            if 0 < x + k < e:
                c.dot(x + k, y, '*').dot(x + k, y + 1, 't')
    for x in (15, 64):
        c.box(x, 0, x + 32, 16, 'K', 'c').rect(x + 1, 1, x + 31, 2, 'v')
        for k in range(10):
            c.dot(x + 12 - k, 3 + k, '*').dot(x + 13 - k, 3 + k, '*').dot(x + 26 - k, 3 + k, '*')
        c.box(x + 11, 11, x + 21, 17, 'K', '*').rect(x + 12, 12, x + 20, 15, 'Y').h_line(x + 14, x + 18, 13, '*')
    c.box(50, 8, 60, 17, 'K', 'v').box(52, 10, 58, 13, 'K', 'U').h_line(51, 59, 9, '*')
    c.art(100, 8, [' KKKKKK', ' K*yy*K', ' KyyyyK', ' K*yy*K', ' KyyyyK', ' KKKKKK'])
    return c


def ferry(c, x, y):
    return c.art(x, y, ['              KKKK            ', '              KYYK            ', '      KKKKKKKKKYYKKKKK        ', '      K*c*c*c*c*c*c*K         ', '   KKKKKKKKKKKKKKKKKKKKKK     ',
                        '   K*c*c*c*c*c*c*c*c*c**K     ', 'KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK', 'K****************************K', ' KTTTTTTTTTTTTTTTTTTTTTTTTTTK ', '  KUUUUUUUUUUUUUUUUUUUUUUUUK  '])


def glass(boat):
    """a wall of glass over the water, five wide; SEA"""
    c, e = Canvas(80, 32, SEA), 79
    c.box(0, 5, e, 31, 'K', '*').rect(2, 7, e - 2, 29, 'K').rect(3, 8, e - 3, 17, 'c').rect(3, 18, e - 3, 28, 'b').h_line(3, e - 3, 18, 'T')
    for x, y in ((8, 21), (30, 26), (55, 22), (66, 25), (18, 25)):
        c.h_line(x, x + 5, y, 'c')
    for x, y in ((12, 10), (52, 9)):
        c.h_line(x, x + 9, y + 1, '*').h_line(x + 2, x + 7, y, '*').h_line(x - 2, x + 5, y + 2, '*')
    if boat:
        ferry(c, 33, 12), c.h_line(31, 64, 22, '*').h_line(36, 58, 23, 'c')
    else:
        c.fill(lambda x, y: 45 <= x <= 72 and 18 - 6 * math.sin((x - 45) / 27 * math.pi) <= y <= 17, 'T')
    for x in (20, 39, 59):
        c.rect(x, 6, x + 1, 30, '*').v_line(x + 2, 8, 28, 'K')
    for x in (9, 48):
        for k in range(8):
            c.dot(x - k // 2, 9 + k, '*')
    return c.h_line(1, e - 1, 30, 'v')


def vending():
    """a vending machine of drinks, two wide and three high; GEAR"""
    c = Canvas(32, 48, GEAR)
    c.box(2, 3, 29, 46, 'K', 'b').h_line(3, 28, 4, 'c').v_line(3, 4, 45, 'c').v_line(28, 5, 45, 'B').box(5, 7, 21, 32, 'K', 'c')
    for row, y in enumerate((9, 17, 25)):
        for k, x in enumerate((7, 11, 15)):
            a = 'rynwbYcrG'[(row * 3 + k) % 9] if (row * 3 + k) % 9 != 6 else 'r'
            c.box(x, y, x + 3, y + 5, 'K', a).h_line(x + 1, x + 2, y + 1, '*')
        c.h_line(6, 20, y + 6, 'w')
    c.box(23, 9, 27, 17, 'K', 'g').rect(24, 11, 26, 12, 'n').rect(24, 14, 26, 15, 'k').box(6, 36, 20, 42, 'K', 'k').h_line(8, 18, 40, 'G').box(23, 21, 27, 25, 'K', 'y')
    return c


def seats():
    """a row of three seats with a back, three wide and two high; SEA"""
    c = Canvas(48, 32, SEA)
    c.box(4, 22, 43, 25, 'K', 'v')
    for x in (1, 17, 33):
        c.box(x, 5, x + 13, 18, 'K', 't').rect(x + 1, 6, x + 12, 7, '*').v_line(x + 12, 8, 17, 'T').box(x, 16, x + 13, 22, 'K', 't').h_line(x + 1, x + 12, 21, 'T').h_line(x + 1, x + 12, 17, '*')
    for x in (6, 38):
        c.box(x, 25, x + 3, 30, 'K', 'v')
    return c


def times():
    """the board of the boats' hours, three wide; GEAR"""
    c = Canvas(48, 32, GEAR)
    c.box(1, 6, 46, 29, 'K', 'G').box(3, 8, 44, 27, 'K', 'k')
    for k, y in enumerate((10, 14, 18, 22)):
        c.rect(5, y, 7, y + 1, 'ynbr'[k]).h_line(10, 22 - k % 3 * 3, y, 'c').h_line(10, 20 - k % 2 * 4, y + 1, 'c')
        for x in (28, 32, 37, 41):
            c.rect(x - 1, y, x, y + 1, 'Y')
    return c


def buoy():
    """a ring buoy on the wall with a coil of rope under it, two wide; FIT"""
    c = Canvas(32, 32, FIT)
    disc(c, 15.5, 17, 11, 11, '*').fill(lambda x, y: ellipse(15.5, 17, 11, 11)(x, y) and (abs(x - 15.5) < 3.4 or abs(y - 17) < 3.4), 'r')
    c.fill(lambda x, y: ellipse(15.5, 17, 11, 11)(x, y) and not ellipse(14.6, 16, 11, 11)(x, y), 'v').fill(ellipse(15.5, 17, 6, 6), 'K')
    return c


def model():
    """a sailing ship under glass, two wide and three high; SEA"""
    c = Canvas(32, 48, SEA)
    c.box(2, 4, 29, 30, 'K', 'c').h_line(3, 28, 5, '*').v_line(15, 7, 25, 'm')
    for y, w in ((8, 5), (14, 7), (20, 0)):
        if w:
            c.fill(lambda a, b: y <= b <= y + 5 and 16 <= a <= 16 + w + (b - y) // 2, '*').fill(lambda a, b: y + 1 <= b <= y + 5 and 14 - w + 2 <= a <= 14, 'w')
    c.art(5, 23, ['K                KK', 'KKKKKKKKKKKKKKKKKK ', ' KmmmmmmmmmmmmmmK  ', '  KddddddddddddK   ', '   KKKKKKKKKKKK    ']).h_line(3, 28, 28, 'b').h_line(3, 28, 29, 'b')
    return c.box(1, 30, 30, 46, 'K', 'm').h_line(2, 29, 31, 'l').h_line(2, 29, 45, 'd').box(9, 36, 22, 41, 'K', 'Y')


def anchor_floor():
    """an anchor in the floor in blue stone, five wide and four high, walked on; ROOM letters of the quay"""
    c = Canvas(80, 64, ROOM)
    m, n = 39.5, 31.5
    c.fill(ellipse(m, n, 38, 30.5), 'd').fill(ellipse(m, n, 36, 28.6), 'a').fill(ellipse(m, n, 33.5, 26.4), 'l')
    c.fill(lambda x, y: abs(x - m) <= 2.6 and 14 <= y <= 50, '*').fill(lambda x, y: ellipse(m, 12, 5.5, 5)(x, y) and not ellipse(m, 12, 2.6, 2.2)(x, y), '*').rect(28, 20, 51, 23, '*')
    c.fill(lambda x, y: ellipse(m, 34, 22, 17)(x, y) and not ellipse(m, 30, 20, 15)(x, y) and y > 36, '*')
    for a in (-1, 1):
        for k in range(8):
            c.h_line(round(m + a * 21 - (7 - k) * .7), round(m + a * 21 + (7 - k) * .7), 37 - k, '*')
    return c


def make(general):
    del general
    r = i.Rooms('gTileset_AlolaHarbourHall', {**BANKS, 'fit': i.WOOD['fit'], 'sea': i.WOOD['sea']})
    look = ['quay']
    r.look('quay', 'quay', 'W', '.', top, low, floor, names=('white over blue boards', 'pale slabs'))
    r.partition('I', 'quay')
    r.mat('fit', 'quay'), r.stairs('fit', look)
    r.drawn('map of the islands', island_map(), 'chart', WALL, look)
    r.drawn('ticket desk', desk(), 'sea', ('floor', 'open'), look, over=(0,), behaviour={(x, 1): COUNTER for x in range(7)}, solid=[[0] * 7, [1] * 7])
    r.drawn('glass over the water', glass(False), 'sea', WALL, look), r.drawn('glass with the ferry', glass(True), 'sea', WALL, look)
    r.drawn('vending machine', vending(), 'gear', AGAINST, look)
    r.drawn('seats', seats(), 'sea', FREE, look, solid=[[0] * 3, [0] * 3], over=())
    r.drawn('board of the hours', times(), 'gear', WALL, look), r.drawn('ring buoy', buoy(), 'fit', WALL, look)
    r.drawn('ship under glass', model(), 'sea', AGAINST, look)
    r.drawn('anchor in the floor', anchor_floor(), 'quay', ('open',) * 4, look, solid=[[0] * 5] * 4, shade=False)
    r.drawn('window', i.window(), 'sea', WALL, look), r.drawn('flowers', i.flowers(), 'gear', FREE, look, over=(0,), by_wall=True)
    r.plants(look)
    return r.s, ('The ferry halls (15x10, "like" a harbour). "map of the islands" 7x2 on the wall and "ticket desk" 7x2 three rows below its top (y 3: the clerks stand in rows 2 and 3, the '
                 'desk is talked across, 0x80); "glass over the water" / "glass with the ferry" 5x2, "vending machine" 2x3, "ship under glass" 2x3, "seats" 3x2 (sat on: free to walk), '
                 '"anchor in the floor" 5x4 walked on. W . the room, I partition.')
