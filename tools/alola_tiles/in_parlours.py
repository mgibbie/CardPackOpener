"""AlolaParlours: the salons, the shirt shops and the restaurant with an open kitchen. Dryers in a row, three chairs that face the sea, a chair for
somebody with three heads, fans on a wall; pans in flames under strings of garlic."""
import math

import inside as i
import in_shop as shop
import town_rooms as t
from pieces import cut
from canvas import Canvas
from inside import AGAINST, COUNTER, FIT, FREE, FREE3, GEAR, SEA, WALL, block, disc, ellipse

LOOKS = {
    'salon': '5a3a54 ffffff fff8f2 fbe3dc f6b8b0 e58c92 b8607a 84425e fdf3ec f7e2da ecccc4 ddcbd2 d2bcc4 bca4b0 4fb8b0',
    'grill': '40303c ffffff f8ecd4 e8d4ac d8895c b8653f 8c4834 5e3230 d8b890 cda87e b98f66 b09a8a a48c7e 8c7468 f4b848'}


def salon_top(x, y):
    """broad stripes, two whites"""
    return 'l' if y == 9 else 'v' if x // 4 % 2 and y > 9 else 'w'


def salon_low(x, y):
    if y > 12:
        return {13: 'l', 14: 'm', 15: 'K'}[y]
    return 'v' if x // 4 % 2 else 'w'


def salon_floor(x, y):
    """white tiles, a small rose square where four of them meet"""
    a, b = min(x, 15 - x), min(y, 15 - y)
    return 'f' if a + b < 3 else 'b' if x == 15 or y == 15 else 'a'


def grill_top(x, y):
    return 'l' if y == 10 else 'd' if y == 11 else 'v' if y == 9 else 'w'


def grill_low(x, y):
    """bricks"""
    if y > 13:
        return 'D' if y == 14 else 'K'
    v, u = y % 5, (x + y // 5 % 2 * 4) % 8
    return 'd' if v == 4 or u == 7 else 'l' if v == 0 else 'm'


def grill_floor(x, y):
    """dark boards laid across"""
    if y % 8 == 7:
        return 'b'
    return 'b' if y < 7 and x == 5 else 'a'


def dryers():
    """three dryers over three chairs against the wall, six wide and three high; GEAR"""
    c = Canvas(96, 48, GEAR)
    for n in range(3):
        x = n * 32
        c.box(x + 9, 24, x + 22, 38, 'K', 'r').rect(x + 10, 25, x + 21, 26, 'w').box(x + 6, 34, x + 25, 41, 'K', 'r').h_line(x + 7, x + 24, 40, 'R').rect(x + 7, 35, x + 24, 35, 'w')
        for u in (4, 24):
            c.box(x + u, 29, x + u + 3, 40, 'K', 'g').v_line(x + u + 1, 30, 39, 'w')
        c.box(x + 14, 41, x + 17, 45, 'K', 'G').box(x + 9, 45, x + 22, 47, 'K', 'g')
        c.box(x + 26, 4, x + 29, 45, 'K', 'g').v_line(x + 27, 5, 44, '*').box(x + 17, 3, x + 29, 6, 'K', 'g')
        c.fill(lambda p, q: ellipse(x + 15.5, 16, 12, 12.5)(p, q) and q <= 21, 'K').fill(lambda p, q: ellipse(x + 15.5, 16, 11, 11.5)(p, q) and q <= 20, 'c')
        c.fill(lambda p, q: ellipse(x + 15.5, 16, 11, 11.5)(p, q) and q <= 20 and not ellipse(x + 13.5, 14.5, 11, 11.5)(p, q), 'b').fill(ellipse(x + 11, 10, 3, 2.4), '*')
        c.box(x + 3, 18, x + 28, 22, 'K', 'w').h_line(x + 4, x + 27, 21, 'g').dot(x + 24, 20, 'r').dot(x + 26, 20, 'n')
    return c


def sea_chair(back='r', dark='R'):
    """a chair of the salon from behind, it looks at the window; two wide and two high; GEAR"""
    c = Canvas(32, 32, GEAR)
    c.box(14, 22, 17, 28, 'K', 'g').fill(ellipse(15.5, 28, 9, 2.6), 'K').fill(ellipse(15.5, 27.6, 8, 1.8), 'g')
    c.box(11, 1, 20, 8, 'K', back).h_line(12, 19, 2, '*')
    c.box(7, 6, 24, 23, 'K', back).rect(8, 7, 23, 8, 'w').v_line(23, 9, 22, dark).h_line(8, 23, 22, dark).h_line(8, 23, 21, dark).rect(12, 12, 19, 13, dark).rect(12, 16, 19, 17, dark)
    for u in (3, 24):
        c.box(u, 13, u + 4, 23, 'K', 'g').h_line(u + 1, u + 3, 14, '*')
    return c


def sea_front(n=7):
    """a window as wide as the wall with a shelf of bottles under it; SEA"""
    c, e = Canvas(n * 16, 32, SEA), n * 16 - 1
    c.box(0, 3, e, 25, 'K', '*').box(2, 5, e - 2, 23, 'K')
    i.sea_view(c, 3, 6, e - 3, 22)
    for x, y, w in ((40, 12, 8), (70, 9, 10), (84, 10, 9)):
        c.h_line(x, x + w, y - 3, '*')
    c.fill(lambda x, y: 38 <= x <= 66 and 14 - 6 * math.sin((x - 38) / 28 * math.pi) <= y <= 14, 'T').fill(lambda x, y: 42 <= x <= 56 and 14 - 5 * math.sin((x - 38) / 28 * math.pi) <= y <= 12, 't')
    c.box(0, 25, e, 31, 'K', 'l').h_line(1, e - 1, 26, 'y').h_line(1, e - 1, 30, 'd')
    for k, x in enumerate(range(8, e - 4, 13)):
        a, b = (('t', 'T'), ('Y', 'm'), ('c', 'b'))[k % 3]
        c.box(x, 20, x + 4, 27, 'K', a).v_line(x + 3, 21, 26, b).rect(x + 1, 18, x + 3, 19, 'K') if k % 3 else c.box(x, 22, x + 6, 27, 'K', a).h_line(x + 1, x + 5, 22, '*').v_line(x + 5, 23, 26, b)
    return c


def three_headed():
    """one chair with three headrests, for a DUGTRIO: a wide bucket of a seat, four wide and three high; GEAR"""
    c = Canvas(64, 48, GEAR)
    for x, y in ((6, 8), (42, 8), (24, 1)):
        c.box(x, y, x + 15, y + 17, 'K', 'r').rect(x + 1, y + 1, x + 14, y + 2, 'w').v_line(x + 14, y + 3, y + 16, 'R').box(x + 3, y + 5, x + 11, y + 11, 'R', '*')
    c.box(3, 20, 60, 36, 'K', 'r').rect(4, 21, 59, 22, 'w').h_line(4, 59, 35, 'R').h_line(4, 59, 34, 'R')
    c.fill(ellipse(31.5, 27, 25, 5.4), 'K').fill(ellipse(31.5, 27, 24, 4.4), 'R').fill(ellipse(31.5, 28.4, 22, 3), 'k')
    for u in (0, 58):
        c.box(u, 17, u + 5, 36, 'K', 'g').v_line(u + 1, 18, 35, '*')
    return c.box(27, 36, 36, 42, 'K', 'G').fill(ellipse(31.5, 43, 17, 3.6), 'K').fill(ellipse(31.5, 42.4, 16, 2.6), 'g').h_line(20, 40, 41, 'w')


def fans():
    """three open fans on the wall, six wide; GEAR"""
    c = Canvas(96, 32, GEAR)
    for n, (a, b, d) in enumerate((('r', '*', 'R'), ('y', 'r', 'o'), ('c', '*', 'b'))):
        cx, cy = 15.5 + 32 * n, 26
        def fan(x, y, u=0):
            r, g = math.hypot(x - cx, y - cy), math.degrees(math.atan2(cy - y, x - cx))
            return r <= 21 - u and r >= 6 + u and 22 + u * 2 <= g <= 158 - u * 2
        c.fill(lambda x, y: fan(x, y) or ellipse(cx, cy - 1, 2.6, 2.6)(x, y), 'K')
        def paint(x, y):
            r, g = math.hypot(x - cx, y - cy), math.degrees(math.atan2(cy - y, x - cx))
            return 'Y' if r < 10 else d if r > 18.4 else b if int((g - 22) // 17) % 2 else a
        c.fill(lambda x, y: fan(x, y, 1), paint)
        c.rect(round(cx), 24, round(cx) + 1, 25, 'Y').v_line(round(cx), 28, 31, d)
    return c


def comb_table():
    """a small table with a bowl of combs and a stick of incense that smokes, two wide and three high; GEAR"""
    c = Canvas(32, 48, GEAR)
    c.box(3, 27, 28, 44, 'K', 'o').h_line(4, 27, 28, 'Y').h_line(4, 27, 32, 'K').rect(6, 34, 25, 44, 'k').rect(6, 34, 25, 34, 'K').h_line(4, 27, 31, 'R')
    for x, y, a in ((6, 13, 'r'), (10, 11, 'n'), (14, 14, 'b')):
        c.box(x, y, x + 3, 22, 'K', a)
    c.fill(lambda x, y: ellipse(12, 20, 9, 7.5)(x, y) and y >= 20, 'K').fill(lambda x, y: ellipse(12, 20, 8, 6.5)(x, y) and y >= 21, 'c').h_line(5, 19, 21, '*')
    c.box(21, 24, 27, 27, 'K', 'y').v_line(24, 14, 23, 'R').dot(24, 13, 'r')
    for k in range(12):
        u = 24 + round(2.2 * math.sin(k / 2))
        c.dot(u, 12 - k, 'g').dot(u + 1, 12 - k, '*')
    return c


def mirror_place():
    """a round mirror over a shelf with a brush and a pot, two wide and three high, against the wall; GEAR"""
    c = Canvas(32, 48, GEAR)
    disc(c, 15.5, 14, 13, 13, 'Y').fill(ellipse(15.5, 14, 11, 11), 'K').fill(ellipse(15.5, 14, 10, 10), 'c').fill(ellipse(15.5, 14, 10, 10), lambda x, y: '*' if 24 < x + y < 28 or x + y == 30 else 'c')
    c.box(2, 28, 29, 44, 'K', 'w').rect(3, 29, 28, 30, '*').h_line(3, 28, 33, 'K').h_line(3, 28, 43, 'g').rect(14, 37, 17, 38, 'Y')
    return c.box(5, 23, 10, 29, 'K', 'r').h_line(6, 9, 24, 'w').box(22, 20, 25, 29, 'K', 'n').box(14, 26, 19, 29, 'K', 'y')


def flowered_shirts():
    """a rail of flowered shirts, each as large as a chest, four wide and three high; GEAR"""
    c = Canvas(64, 48, GEAR)
    for x in (0, 61):
        c.box(x, 5, x + 2, 45, 'K', 'g')
    c.box(0, 3, 63, 6, 'K', 'w').box(0, 43, 6, 47, 'K', 'g').box(57, 43, 63, 47, 'K', 'g')
    for n, (a, b, f1, f2) in enumerate((('r', 'R', '*', 'y'), ('b', 'B', 'y', '*'), ('y', 'Y', 'r', '*'))):
        x = 3 + n * 19
        c.v_line(x + 9, 6, 9, 'K').dot(x + 10, 6, 'K')
        c.fill(lambda p, q: 10 <= q <= 19 and abs(p - x - 9) <= 5 + (q - 10) * .55 or 10 <= q <= 38 and abs(p - x - 9) <= 7, 'K')
        c.fill(lambda p, q: 11 <= q <= 18 and abs(p - x - 9) <= 4 + (q - 10) * .5 or 11 <= q <= 37 and abs(p - x - 9) <= 6, a)
        c.v_line(x + 15, 19, 37, b).h_line(x + 3, x + 15, 37, b).v_line(x + 2, 17, 19, 'K').v_line(x + 16, 17, 19, 'K')
        c.art(x + 6, 10, ['KkkkkkK', ' KkkkK ', '  KkK  ']).v_line(x + 9, 13, 37, b)
        for u, v, k in ((4, 14, f1), (11, 15, f2), (5, 21, f2), (11, 23, f1), (4, 28, f1), (10, 30, f2), (5, 34, f2)):
            c.art(x + u, v, [' o ', 'oko', ' o '], {'o': k, 'k': 'Y' if k == '*' or k == 'r' else 'o'})
    return c


def open_kitchen():
    """the open kitchen: a hood, three fires, a pan in flames, garlic and peppers on strings, pots; eight wide and three high; GEAR"""
    c, e = Canvas(128, 48, GEAR), 127
    c.box(0, 24, e, 46, 'K', 'g').rect(1, 25, e - 1, 26, '*').h_line(1, e - 1, 27, 'w').h_line(1, e - 1, 45, 'G').h_line(1, e - 1, 30, 'K')
    for x in (3, 45, 87):
        c.box(x, 32, x + 36, 43, 'K', 'k').h_line(x + 4, x + 32, 34, 'g').box(x + 5, 36, x + 31, 41, 'K', 'R').rect(x + 6, 39, x + 30, 40, 'o').h_line(x + 9, x + 26, 40, 'y')
    c.fill(lambda x, y: 0 <= y <= 9 and 28 - y * .9 <= x <= 99 + y * .9, 'K').fill(lambda x, y: 0 <= y <= 8 and 29.4 - y * .9 <= x <= 97.6 + y * .9, 'G').fill(lambda x, y: 1 <= y <= 7 and 32 - y * .9 <= x <= 50 - y * .5, 'g')
    c.box(18, 9, 109, 12, 'K', 'w')
    c.art(52, 10, ['          yy          ', '    y    yYYy   y     ', '   yYy  yYooYy yYy    ', '   yYYy yYorroYYYy  y ', ' y yYoYyYorrroYoYy yy ', 'yYyYorooorrrrrooYYyYy ', ' yYorr*rrr**rrrroYyy  ', '  YorrRR****RRrroY    '])
    c.box(48, 18, 78, 24, 'K', 'k').h_line(49, 77, 19, 'G').h_line(52, 74, 18, 'r').box(79, 19, 91, 21, 'K', 'o')
    for x, a, b in ((20, 'r', 'R'), (98, 'b', 'B')):    # two pots that steam
        c.box(x, 15, x + 18, 25, 'K', a).v_line(x + 2, 16, 24, '*').v_line(x + 17, 16, 24, b).box(x - 1, 13, x + 19, 16, 'K', 'w').rect(x + 8, 12, x + 10, 12, 'K')
        c.box(x - 3, 18, x, 20, 'K', b).box(x + 18, 18, x + 21, 20, 'K', b)
    for x in (2, 119):                           # strings of garlic, a string of peppers
        for k in range(3):
            c.art(x, 1 + k * 7, ['  KK  ', ' K**K ', 'K*w*wK', 'K*w*gK', ' KKKK '])
    for k in range(5):
        c.art(11, 1 + k * 4, ['KrrK ', ' KrrK', '  KRK']) if k % 2 else c.art(10, 1 + k * 4, [' KrrK', 'KrrK ', 'KRK  '])
    return c


def pass_():
    """the counter in front of the kitchen: plates ready to go, a bell; eight wide and two high; FIT"""
    c, e = Canvas(128, 32, FIT), 127
    c.box(0, 8, e, 31, 'K', 'l').h_line(1, e - 1, 9, 'y').h_line(1, e - 1, 18, 'm').h_line(1, e - 1, 19, 'K').rect(1, 20, e - 1, 30, 'm').h_line(1, e - 1, 30, 'D')
    for x in range(0, e, 8):
        c.v_line(x, 20, 30, 'd').v_line(x + 1, 20, 29, 'l')
    for x, f in ((10, 'fish'), (28, 'steak'), (76, 'fish'), (96, 'steak')):
        t.plate(c, x, 10, f)
    return c.art(52, 8, ['   K   ', '  KYK  ', ' KyYYK ', 'KyYYYdK', 'KKKKKKK']).art(112, 4, ['  KK   ', ' KggK  ', ' KggK  ', ' KggK  ', 'KgggGK ', 'KrrrRK ', 'KrrrRK ', 'KgggGK ', ' KKKK  '])


def make(general):
    del general
    r = i.Rooms('gTileset_AlolaParlours', {**LOOKS, 'fit': i.WOOD['fit'], 'sea': i.WOOD['sea']})
    r.look('salon', 'salon', 'W', '.', salon_top, salon_low, salon_floor, names=('striped paper', 'white tiles with rose corners'))
    r.look('grill', 'grill', 'B', '_', grill_top, grill_low, grill_floor, names=('plaster over bricks', 'dark boards'))
    a, b = ['salon'], ['grill']
    r.partition('I', 'salon')
    r.mat('fit', 'salon'), r.mat('fit', 'grill', 'mat on grill'), r.stairs('fit', b)
    r.drawn('row of dryers', dryers(), 'gear', AGAINST, a), r.drawn('window on the sea', sea_front(), 'sea', WALL, a)
    r.drawn('chair that faces the sea', sea_chair(), 'gear', FREE, a, solid=[[0] * 2, [1] * 2], over=(0,))
    r.drawn('chair with three heads', three_headed(), 'gear', FREE3, a, solid=[[0] * 4, [1] * 4, [1] * 4], over=(0,))
    r.drawn('fans on the wall', fans(), 'gear', WALL, a)
    r.drawn('bowl of combs and incense', comb_table(), 'gear', FREE3, a, solid=[[0] * 2, [1] * 2, [1] * 2], over=(0,))
    r.drawn('mirror with a shelf', mirror_place(), 'gear', AGAINST, a)
    r.drawn('rail of flowered shirts', flowered_shirts(), 'gear', FREE3, a, solid=[[0] * 4, [1] * 4, [1] * 4], over=(0,))
    r.drawn('open kitchen', open_kitchen(), 'gear', AGAINST, b)
    r.drawn('counter with plates', pass_(), 'fit', FREE, b, over=(0,), solid=[[0] * 8, [1] * 8], behaviour={(x, 1): COUNTER for x in range(8)})
    cut(r.s, 'counter with a bell', [('counter with plates', y, (3, 7)) for y in (0, 1)])
    r.drawn('table for two', shop.table_for_two(), 'fit', FREE, b)
    r.drawn('window', i.window(), 'sea', WALL, b), r.drawn('stool', t.stool(), 'fit', ('open',), a + b, solid=[[0]])
    r.plants(a + b)
    return r.s, ('W . a salon or a shirt shop: "row of dryers" 6x3 against the back wall, "window on the sea" 7x2 with "chair that faces the sea" 2x2 below it (y 3; its first row is over the player), "chair with three heads" 4x3, '
                 '"fans on the wall" 6x2, "bowl of combs and incense" 2x3, "mirror with a shelf" 2x3, "rail of flowered shirts" 4x3 (from y 3). B _ the restaurant: "open kitchen" 8x3 against the back wall and "counter with plates" 8x2 before it '
                 '(y 4 or 5, not exactly under it; the cook stands between them, talked across), "table for two" 4x2, "stool on grill", "mat on grill", stairs up.')
