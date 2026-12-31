"""GalarSnowhalt: CROWN TUNDRA STATION, a halt built of logs: an iron stove with a kettle, a counter with warm buns, a map of the snow lands, coats
and skis; one platform. The train and the platform are those of GalarHalts."""
import math

from galar_inside import ball, dark, hall, oval, planks, polygon, rug, tube
from halts import SHIRTS, THINGS, TRAIN, coping, platform, poster

LOGS = 'K 40302c * f6fafc l e2b47c m c48c54 n a46c3e o 7e4e32 p 5a3628 e b8885c f 9c6e48 r c25a50 R 86363e y f4cc6c s c2e0f0 S 84acd0 t 4c7c6c'
IRON = 'K 2c2a38 a 7c8094 b 5c6076 c 444660 d 383a50 y ffe88c o f8a848 r dc5c3c R 943438 w e4e6ee l d49c60 m a87044 n 7c4c34 s b0a498 S 887c74'


def logs(x, y):
    """round logs, eight high"""
    v = y % 8
    return 'n' if v == 4 and (x + y * 3) % 16 in (3, 4, 5, 6, 7) else 'pnmlmmno'[v]


def logs_top(x, y):
    return 'Knmmno'[y] if y < 6 else 'p' if y < 8 else logs(x, y)


def logs_low(x, y):
    return logs(x, y) if y < 8 else 'KmnnnooK'[y - 8]


def snow_window(s):
    """three wide: firs under snow behind a frame of wood"""
    c = s.paper(3, 3, 'logs')
    c.box(4, 8, 43, 38, 'K', 'l').box(7, 11, 40, 35, 'K', 's')
    c.fill(lambda x, y: 8 <= x <= 39 and 12 <= y <= 34 and y > 25 - 3 * math.sin((x - 4) / 6), '*')
    for x, y in ((14, 17), (31, 14)):
        for k in range(4):
            c.fill(lambda i, j: 0 <= j - (y + k * 4) <= 4 and abs(i - x) <= 1 + (j - y - k * 4) + k * .7, 't')
            c.h_line(x - 1 - k // 2, x + k // 2, y + k * 4, '*')
    for a, b in ((11, 30), (20, 14), (25, 22), (36, 28), (22, 32), (10, 15)):
        c.dot(a, b, '*')
    c.rect(23, 12, 24, 34, 'l').v_line(25, 12, 34, 'n').h_line(8, 39, 23, 'l').h_line(8, 39, 24, 'n')
    c.box(2, 38, 45, 42, 'K', 'm').h_line(3, 44, 39, 'l')
    return c.fill(lambda x, y: 6 <= x <= 41 and 36 <= y <= 38 and y > 37 - (x % 9 in (2, 3, 4, 5)), '*')


def stove(s):
    """three wide, five high: a round iron stove on a slab, its pipe up the wall, a kettle on the plate"""
    c = s.paper(3, 5, 'iron')
    c.fill(oval(23.5, 70, 23.5, 9), 'K').fill(oval(23.5, 69, 22.5, 8), 'S').fill(oval(23.5, 67.5, 22.5, 7.5), 's')
    tube(c, 13, 22, 0, 34, 'abbcd', 'K')
    for y in (6, 20):
        c.box(11, y, 24, y + 4, 'K', 'b').h_line(12, 19, y + 1, 'a')
    for x in (12, 30):                                                  # feet
        polygon(c, [(x, 62), (x + 5, 62), (x + 6, 72), (x - 1, 72)], 'K')
    ball(c, 23.5, 52, 16, 'abbccd', 'K', squash=1.06)
    c.box(7, 33, 40, 38, 'K', 'b').h_line(8, 38, 34, 'a').h_line(8, 39, 37, 'd')
    c.box(15, 44, 32, 60, 'K', 'c').box(17, 46, 30, 58, 'K', 'r')       # the door and the fire
    glass = lambda x, y: 18 <= x <= 29 and 47 <= y <= 57
    c.fill(lambda x, y: glass(x, y) and y > 51 - 3 * math.sin(x * 1.1), 'o').fill(lambda x, y: glass(x, y) and y > 54 - 2 * math.sin(x * 1.1 + .4), 'y')
    c.v_line(21, 46, 58, 'K').v_line(26, 46, 58, 'K').rect(33, 50, 35, 53, 'w')
    pot = oval(33, 27, 5.4, 5)
    c.fill(oval(33, 27, 6.4, 6), 'K').fill(pot, 'r').fill(lambda x, y: pot(x, y) and x + y > 63, 'R').rect(30, 24, 31, 26, 'w').rect(32, 20, 34, 21, 'K')
    return c.art(39, 22, [' KK', 'KrK', 'KRK', 'KK '])


def firewood(s):
    c = s.paper(2, 2, 'iron')
    for y, n in ((22, 4), (15, 3), (8, 2)):
        for k in range(n):
            x = 5 + k * 7 + (4 - n) * 3.5
            c.fill(oval(x, y + 3, 4.4, 4.4), 'K').fill(oval(x, y + 3, 3.4, 3.4), 'l').fill(oval(x, y + 3, 1.6, 1.6), 'm').dot(int(x), y + 3, 'n')
    return c


def counter(s):
    """four wide, two high: a counter with a till and warm buns under glass"""
    c = s.paper(4, 2, 'things')
    c.box(0, 8, 63, 30, 'K', 'm').rect(1, 9, 62, 14, 'l').h_line(1, 62, 9, 'y').h_line(1, 62, 15, 'K')
    for x in range(2, 62, 15):
        c.box(x, 18, x + 13, 27, 'd', 'm').h_line(x + 1, x + 12, 19, 'l')
    c.box(5, 1, 18, 11, 'K', 'v').rect(7, 3, 16, 5, 'g').h_line(6, 17, 2, '*').rect(7, 7, 16, 9, 'w').v_line(10, 7, 9, 'v').v_line(13, 7, 9, 'v')
    bell = lambda x, y, r: abs(x - 42.5) <= 13 - r and r <= y <= 11 - r and (oval(42.5, 9, 13 - r, 9 - r)(x, y) or y > 9)
    c.fill(lambda x, y: bell(x, y, 0), 'K').fill(lambda x, y: bell(x, y, 1), 'w')
    for x in (35, 42, 49):
        c.fill(oval(x, 8, 3.3, 2.6), 'Y').rect(x - 1, 6, x, 6, 'y')
    return c.h_line(35, 40, 3, '*')


def shelf(s):
    """goods on the wall behind the counter: 3 x 3"""
    c = s.paper(3, 3, 'things')
    c.box(1, 6, 46, 45, 'K', 'd').box(1, 3, 46, 7, 'K', 'l')
    for k, y in enumerate((18, 31, 44)):
        for j in range(5):
            x, (a, b, _) = 4 + j * 8 + (k % 2), SHIRTS[(j + k * 2) % 6]
            if (j + k) % 3 == 0:
                c.box(x, y - 7, x + 6, y - 1, 'K', a).h_line(x + 1, x + 5, y - 6, '*').h_line(x + 1, x + 5, y - 3, b)
            elif (j + k) % 3 == 1:
                c.box(x + 1, y - 6, x + 5, y - 1, 'K', a).box(x + 2, y - 9, x + 4, y - 6, 'K', 'w')
            else:
                c.fill(oval(x + 3, y - 4, 3.5, 3.5), 'K').fill(oval(x + 3, y - 4, 2.5, 2.5), a).dot(x + 2, y - 5, '*')
        c.box(1, y, 46, y + 2, 'K', 'l')
    return c


def wall_map(s):
    """the snow lands on a sheet: hills, a road, a big tree, no words; 3 x 2"""
    c = s.paper(3, 2, 'things')
    land = lambda x, y: oval(24, 15, 19 + 2 * math.sin(y), 10)(x, y)
    c.box(1, 1, 46, 29, 'K', 'm').box(3, 3, 44, 27, 'd', 'w').fill(lambda x, y: 4 <= x <= 43 and 4 <= y <= 26, lambda x, y: '*' if land(x, y) else 'b')
    for x, y in ((14, 8), (20, 6), (34, 9)):
        polygon(c, [(x - 4, y + 6), (x, y), (x + 5, y + 6)], 'v').dot(x, y, 'K').dot(x - 1, y + 1, 'K').dot(x + 1, y + 1, 'K')
    for x in range(10, 38):
        if x % 3:
            c.dot(x, int(19 + 2 * math.sin(x / 4)), 'r')
    return c.fill(oval(27, 14, 4, 3), 'G').rect(27, 16, 27, 18, 'd').rect(35, 19, 37, 21, 'R').rect(9, 18, 11, 20, 'R')


def coats(s):
    """coats on their hooks, 3 x 2"""
    c = s.paper(3, 2, 'things')
    for x, a, b in ((3, 'b', 'B'), (18, 'r', 'R'), (33, 'g', 'G')):
        polygon(c, [(x + 3, 7), (x + 8, 7), (x + 12, 12), (x + 11, 29), (x, 29), (x - 1, 12)], a).v_line(x + 5, 10, 28, b).rect(x + 2, 7, x + 9, 9, 'w').rect(x + 9, 14, x + 10, 28, b)
    c.outline('K')
    return c.box(0, 2, 47, 6, 'K', 'l').h_line(1, 46, 5, 'm')


def skis(s):
    c = s.paper(2, 3, 'things')
    for x, a, b in ((4, 'r', 'R'), (11, 'r', 'R'), (20, 'b', 'B'), (27, 'b', 'B')):
        c.box(x - 2, 3, x + 2, 46, 'K', a).v_line(x + 1, 5, 45, b).box(x - 1, 1, x + 1, 4, 'K', a).rect(x - 1, 24, x + 1, 28, 'w')
    return c


def make(general):
    del general
    s = hall('Snowhalt', {'logs': LOGS, 'things': THINGS, 'train': TRAIN, 'iron': IRON})
    boards = planks('e', 'f', 'o')
    s.wall('wood', 'L', 'logs', 'logs', logs_top, logs, logs_low)
    s.floor('wood', 'b', 'boards', 'logs', boards, dark('ef fn op'), 'er')
    platform(s, 'wood', 'e', 'b', s.square('logs', coping('l', 'o', 'y', boards)))
    s.rug('r', 'red rug', 'logs', rug('R', 'y', 'r', 'R', lambda x, y: abs(x % 16 - 7.5) + abs(y % 16 - 7.5) in (4, 5, 15)))
    s.mat('things', 'K', 'l', 'G', 'G', 'wood', wide=(2,))
    s.put('poster of the mountains', poster(s, False), ['wood'], rows=['mid', 'low'])
    s.put('snow window', snow_window(s), ['wood'], wall=3)
    s.put('iron stove', stove(s), ['wood'], wall=3)
    s.put('firewood', firewood(s), ['wood'], rows=['low', 'floor'])
    s.put('counter', counter(s), ['wood'])
    s.put('shelf of goods', shelf(s), ['wood'], rows=['mid', 'low', 'floor'])
    s.put('map of the snow lands', wall_map(s), ['wood'], rows=['mid', 'low'])
    s.put('coats', coats(s), ['wood'], rows=['mid', 'low'])
    s.put('skis', skis(s), ['wood'], rows=['mid', 'low', 'floor'])
    return s, NOTE


NOTE = ('A room with one platform, as GalarHalts: three rows of wall L; the railway x two rows high from the left edge, one row of platform edge e under it, '
        'floor b; the right part of the room has no railway and keeps the wall for the stove.')
