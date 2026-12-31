"""AlolaMall: Hau'oli's mall with its fountain between the shops and the stage of the riders behind it, OLIVIA's jewels (raw stones under
glass) and the machine shop of Konikoni with discs in every colour on a string."""
import math

import inside as i
import town_rooms as t
from canvas import Canvas
from inside import AGAINST, COUNTER, FIT, FREE, FREE3, GEAR, ROOM, SEA, WALL, block, disc, ellipse

MALL = '46587c ffffff fafcfa dcecee 9fdad6 6cc0c2 4696a4 35708a f4f4ee e6eae6 ccd6d6 ccd2dc bdc6d2 a6b0c2 f7b85a'
GEM = '3c3458 ffffff e9e2f2 cfc4e0 9a86c0 77629f 574680 403363 d9cfc4 cbbfb2 ab9d97 b0a5a8 a2969c 857a88 f2c75c'
# K line  * white  w v velvet cushion light, dark  l m wood  d dark wood  c b glass  p q pink  g h green  y Y yellow
STONE = {c: k for k, c in enumerate(' K*wvlmdcbpqghyY')}
BANKS = {'mall': MALL, 'gem': GEM, 'stones': '3c3458 ffffff f2ecfa d8cbe8 d69a62 a86e48 704438 cfeaf4 8cbfe0 ff9ec4 d04f8c 8ee07e 3c9a5c ffe57a e6a13a'}


def mall_top(x, y):
    return '*' if y in (9, 14) else 'l' if 9 < y < 14 and (x + y) % 16 in (0, 1, 2, 3, 8, 9, 10, 11) else 'v' if 9 < y < 14 else 'w'


def mall_low(x, y):
    if y > 12:
        return {13: 'd', 14: 'D', 15: 'K'}[y]
    return '*' if y == 1 else 'd' if x == 15 else 'l' if x == 0 or y == 2 else 'm'


def mall_floor(x, y):
    """polished tiles, a small dark square where four meet"""
    u, v = min(x, 15 - x), min(y, 15 - y)
    if u + v < 3:
        return 'f'
    if x == 15 or y == 15:
        return 'b'
    return 'b' if (x + y) % 16 in (6, 7, 9) and 3 < x < 12 else 'a'


def gem_top(x, y):
    """a dark hanging with diamonds of gold thread"""
    return 'y' if (x % 16, y) in ((7, 11), (8, 11), (7, 12), (8, 12)) else 'l' if abs(x % 16 - 7.5) + abs(y - 11.5) in (3, 4) else 'm'


def gem_low(x, y):
    if y > 12:
        return {13: 'd', 14: 'D', 15: 'K'}[y]
    return 'y' if y == 0 else 'K' if y == 1 else 'l' if x % 8 == 0 else 'd' if x % 8 == 7 else 'm'


def gem_floor(x, y):
    return i.stone_floor(x, y)


def fountain():
    """the fountain: a round basin with a bowl and four jets, five wide and five high; SEA"""
    c = Canvas(80, 80, SEA)
    m = 39.5
    # the basin's wall
    c.fill(lambda x, y: ellipse(m, 52, 39, 20)(x, y) or abs(x - m) <= 39 and 52 <= y <= 57 or ellipse(m, 57, 39, 20)(x, y), 'K')
    c.fill(lambda x, y: ellipse(m, 57, 38, 19)(x, y) or ellipse(m, 52, 38, 19)(x, y) or abs(x - m) <= 38 and 52 <= y <= 57, 'v')
    c.fill(ellipse(m, 52, 38, 19), 'w').fill(ellipse(m, 51, 36, 17), '*').fill(ellipse(m, 52, 33.5, 15.4), 'K').fill(ellipse(m, 52.4, 32.5, 14.4), 'b')
    c.fill(lambda x, y: ellipse(m, 52.4, 32.5, 14.4)(x, y) and not ellipse(m, 55, 32.5, 14.4)(x, y), 'U')
    for rx, ry in ((27, 11), (19, 7.5)):
        c.fill(lambda x, y: ellipse(m, 53, rx, ry)(x, y) and not ellipse(m, 53, rx - 1, ry - .8)(x, y) and (x // 5 + y) % 3, 'c')
    for x in range(8, 74, 8):                   # shells in the wall of the basin
        y = 53 + 19 * math.sqrt(max(0, 1 - ((x + .5 - m) / 38) ** 2)) + 1
        if y > 60:
            c.rect(x - 1, round(y) - 1, x + 1, round(y), 't')
    # the foot and the bowl
    c.box(34, 32, 45, 54, 'K', 'w').v_line(35, 33, 53, '*').rect(42, 33, 44, 53, 'v')
    c.fill(lambda x, y: ellipse(m, 27, 19, 9)(x, y) and y > 26, 'K').fill(lambda x, y: ellipse(m, 27, 18, 8)(x, y) and y > 26, 'w').fill(lambda x, y: ellipse(m, 27, 18, 8)(x, y) and y > 26 and x > 46, 'v')
    c.fill(ellipse(m, 26, 19, 5), 'K').fill(ellipse(m, 26, 18, 4), 'c').fill(ellipse(m, 26, 11, 2.4), '*')
    # the water: one jet up, two falls from the bowl
    for k in range(-9, 10):
        top = 6 + (k / 9) ** 2 * 17
        for w in (0, 1):
            y = round(top) + w
            c.dot(round(m + k * .9), y, '*' if w == 0 else 'c')
    c.fill(lambda x, y: abs(x - m) <= 1.6 and 4 <= y <= 25, 'c').v_line(39, 3, 24, '*').v_line(40, 5, 24, '*')
    for a in (-1, 1):
        for y in range(27, 53):
            x = m + a * (18 + math.sqrt(y - 26) * .8)
            c.dot(round(x), y, '*').dot(round(x - a), y, 'c').dot(round(x - 2 * a), y, 'c' if y % 3 else '*')
        c.fill(ellipse(m + a * 21.5, 53, 5, 2), '*')
    c.fill(ellipse(m, 56, 8, 1.8), '*')
    for x, y in ((29, 12), (50, 11), (26, 17), (53, 18)):
        c.dot(x, y, '*').dot(x, y + 1, 'c')
    return c


def stage():
    """the riders' stage: a painted wave with a sun, a rail of lamps, boards and steps, eight wide and five high; SEA"""
    c, e = Canvas(128, 80, SEA), 127
    c.box(2, 6, e - 2, 50, 'K', 'U').rect(6, 10, e - 6, 48, 'c')
    disc(c, 63.5, 34, 19, 19, 'Y', 'K').fill(ellipse(63.5, 34, 16, 16), 'y')
    for k in range(-5, 6):
        a = math.radians(90 + k * 17)
        for r in range(22, 60):
            x, y = round(63.5 + r * math.cos(a)), round(34 - r * math.sin(a))
            if 6 <= x <= e - 6 and 10 <= y <= 40 and r % 60 > 21:
                c.dot(x, y, 'y').dot(x + 1, y, 'y')
    for base, a, b in ((34, 't', 'T'), (41, 'b', 'b')):
        c.fill(lambda x, y: 6 <= x <= e - 6 and base + math.sin(x / 7 + base) * 3 <= y <= 48, b)
        c.fill(lambda x, y: 6 <= x <= e - 6 and base - 2 + math.sin(x / 7 + base) * 3 <= y < base + math.sin(x / 7 + base) * 3, '*' if a == 'b' else a)
    # a rider: a board shaped like a long fish with a flag
    c.art(45, 25, ['             KK        ', '            KDDK       ', '            KlllK      ', '           KYYYK       ', '   K      KYYYYYK      ', '  KTK    KlKYYKlK      ', '  KTTKKKKKKTKKTKKKK    ',
                   '  KTTTttttttttttttTKK  ', '   KTTttttttttttt*KtTK ', '  KTTKTTTTTTTTTTTTTTK  ', '  KTK KKKKvvvvvvKKKK   ', '   K      KKKKKK       '])
    c.box(0, 1, e, 9, 'K', 'm').h_line(1, e - 1, 2, 'l').h_line(1, e - 1, 8, 'd')
    for x in range(8, e, 12):
        disc(c, x, 5, 2.4, 2.4, 'y').dot(x - 1, 4, '*')
    c.box(0, 50, e, 66, 'K', 'l')
    for y in (54, 58, 62):
        c.h_line(1, e - 1, y, 'm')
    for x in range(1, e):
        if x % 32 in (7, 23):
            c.v_line(x, 51, 53, 'm').v_line(x + 5, 59, 61, 'm') if x + 5 < e else None
    c.box(0, 66, e, 79, 'K', 'm').h_line(1, e - 1, 67, 'l').h_line(1, e - 1, 78, 'd')
    for x in range(6, e - 4, 12):
        c.box(x, 70, x + 7, 75, 'd', 'T')
    c.box(48, 62, 79, 79, 'K', 'l')
    for y in (63, 69, 75):
        c.rect(49, y, 78, y + 2, 'w').h_line(49, 78, y + 3, 'd').h_line(49, 78, y, '*')
    return c


def front(kind):
    """a shop's front in the mall's wall: an awning, a window, four wide; FIT"""
    c = Canvas(64, 32, FIT)
    a = 'rYgR'[kind]
    c.box(1, 12, 62, 31, 'K', 'l').box(4, 14, 59, 28, 'K', 'v').rect(5, 24, 58, 27, 'm').h_line(5, 58, 23, 'd')
    if kind == 0:
        for k, x in enumerate((8, 21, 34, 47)):
            c.art(x, 15, [r.replace('a', 'rYyu'[k]) for r in ('KK  KK', 'KaKKaK', 'KaaaaK', ' KaaK ', ' KaaK ', ' KaaK ', 'KaaaaK', 'KKKKKK')])
    elif kind == 2:                                             # books, some stand, some lie
        x = 8
        for k, (w, h, b) in enumerate(((3, 8, 'r'), (2, 7, 'y'), (3, 9, 'G'), (2, 8, 'u'), (3, 7, 'Y'), (0, 0, 'r'), (3, 9, 'y'), (3, 8, 'R'), (2, 7, 'G'), (3, 8, 'r'))):
            if not w:                                           # one open on a stand
                c.art(x, 15, ['KKKKK KKKKK', 'K*w*wK*w*wK', 'K**w*K*w**K', 'K*w*wK*w*wK', 'KKKKKKKKKKK', '   KdddK   ', '  KdddddK  ', '  KKKKKKK  '])
                x += 13
                continue
            c.box(x, 22 - h, x + w, 22, 'K', b).h_line(x + 1, x + w - 1, 24 - h, '*')
            x += w + 1
    elif kind == 3:                                             # shut: its shutter is down
        c.box(4, 14, 59, 30, 'K', 'g')
        for y in range(15, 30, 3):
            c.h_line(5, 58, y, '*').h_line(5, 58, y + 2, 'G')
        c.box(26, 19, 37, 25, 'K', 'y').h_line(28, 35, 21, 'd').h_line(28, 33, 23, 'd')
    else:
        for k, x in enumerate((9, 20, 31, 42, 51)):
            c.rect(x + 1, 21, x + 3, 22, 'D')
            disc(c, x + 2, 18, 3, 3, 'rygRG'[k]).dot(x + 1, 17, '*')
    for k in range(8):
        x = 8 * k
        c.fill(lambda u, v: x <= u <= x + 7 and 5 <= v <= 11 + (1 if x + 1 < u < x + 6 else 0), a if k % 2 == 0 else 'w')
        c.h_line(x + 2, x + 5, 13, 'K').h_line(x, x + 1, 12, 'K').h_line(x + 6, x + 7, 12, 'K')
    return c.h_line(0, 63, 4, 'K').h_line(0, 63, 5, '*').v_line(0, 4, 12, 'K').v_line(63, 4, 12, 'K')


def palm_tub():
    """a small palm in a round tub, two wide and three high; GEAR has the green, so the leaves are n and B"""
    c = Canvas(32, 48, GEAR)
    for k in range(15):
        c.h_line(14 + k // 6, 16 + k // 6, 34 - k, 'o' if k % 3 else 'R')
    for a, sx in ((200, 14), (160, 14), (20, 14), (-20, 14), (235, 11), (-55, 11), (120, 12), (60, 12)):
        for r in range(1, sx + 1):
            x, y = 16.5 + r * math.cos(math.radians(a)) * 1.02, 16 - r * math.sin(math.radians(a)) * .8 + (r / sx) ** 2 * 6
            c.rect(round(x) - 1, round(y) - 1, round(x) + 1, round(y) + 1, 'n').dot(round(x), round(y) + 1, 'B').dot(round(x) + 1, round(y) + 2, 'B')
    c.outline('k')
    c.fill(lambda x, y: 34 <= y <= 45 and abs(x - 15.5) <= 9 - (y - 34) * .2, 'K').fill(lambda x, y: 35 <= y <= 44 and abs(x - 15.5) <= 8 - (y - 34) * .2, 'w')
    return c.fill(lambda x, y: 35 <= y <= 44 and 2 < x - 15.5 <= 8 - (y - 34) * .2, 'g').box(5, 32, 26, 35, 'K', '*')


def bench():
    c = Canvas(48, 16, SEA)
    c.box(1, 1, 46, 9, 'K', 'l').h_line(2, 45, 4, 'm').h_line(2, 45, 7, 'm').box(5, 9, 9, 14, 'K', 'v').box(38, 9, 42, 14, 'K', 'v')
    return c


def raw(c, x, y, a, b, k=0):
    """a rough stone with a cut side, 15 by 12"""
    rows = ('      KKKK     ', '    KKa*aaK    ', '   K**aaabbK   ', '  K*aaaaabbbK  ', ' KKa*aaaabbbKK ', 'KvvKa*aabbbKvvK', 'KvwvKaabbbKvwlK', ' KvvvKabbKvvlK ', '  KKlvvKKvllK  ', '    KKKKKKKK   ')
    if k % 2:
        rows = tuple(r[::-1].replace('*a', 'aa') for r in rows)
    for v, row in enumerate(rows):
        for u, q in enumerate(row):
            if q != ' ':
                c.dot(x + u, y + v, {'a': a, 'b': b}.get(q, q))
    return c


def stones():
    """raw stones on velvet under glass, four wide and two high; STONE"""
    c, e = Canvas(64, 32, STONE), 63
    c.box(0, 2, e, 31, 'K', 'l').box(2, 4, e - 2, 19, 'K', 'v').rect(3, 5, e - 3, 7, 'w')
    for k, (x, a, b) in enumerate(((4, 'p', 'q'), (24, 'g', 'h'), (44, 'y', 'Y'))):
        c.fill(ellipse(x + 7, 15, 9, 3.4), 'w')
        raw(c, x, 8, a, b, k)
    for x in (19, 40):
        for k in range(8):
            c.dot(x + 6 - k, 5 + k, '*')
            if k < 5:
                c.dot(x + 9 - k, 5 + k, '*')
    c.h_line(1, e - 1, 20, 'K').rect(1, 21, e - 1, 30, 'm').h_line(1, e - 1, 21, 'l').h_line(1, e - 1, 30, 'd')
    for x in range(8, e, 16):
        c.box(x - 4, 23, x + 4, 28, 'd', 'l')
    return c


def jewel_wall():
    """necklaces on dark velvet, four wide; STONE"""
    c = Canvas(64, 32, STONE)
    c.box(1, 6, 62, 30, 'K', 'l').box(3, 8, 60, 28, 'K', 'w')
    for k, (x, a, b) in enumerate(((12, 'p', 'q'), (25, 'b', 'v'), (38, 'g', 'h'), (51, 'y', 'Y'))):
        for u in range(-5, 6):
            c.dot(x + u, 10 + round((25 - u * u) ** .5 * 1.5), 'Y' if u % 2 else 'm')
        c.art(x - 2, 18, [r.replace('a', a).replace('b', b) for r in (' KKK ', 'K*abK', 'KaabK', ' KbK ', '  K  ')])
    return c


def discs():
    """discs in every colour on a string, five wide; GEAR"""
    c = Canvas(80, 32, GEAR)
    sag = lambda x: 9 + 7 * math.sin(math.pi * x / 79)
    for x in range(80):
        c.dot(x, round(sag(x)), 'K')
    c.rect(0, 7, 2, 11, 'K').rect(77, 7, 79, 11, 'K')
    for k, x in enumerate((8, 21, 34, 46, 59, 71)):
        y = sag(x) + 8
        a, b = ('rR', 'yY', 'nB', 'bB', 'co', 'Yo')[k]
        disc(c, x, y, 5.6, 5.6, a).fill(lambda u, v: ellipse(x, y, 5.6, 5.6)(u, v) and (u - x) + (v - y) > 4, b)
        c.fill(lambda u, v: ellipse(x, y, 5, 5)(u, v) and abs((u - x) + (v - y) + 5) < 1.5, '*')
        disc(c, x, y, 1.5, 1.5, '*')
    return c


def press():
    """the machine that writes discs: a lid, a wheel and one disc half out, three wide and three high; GEAR"""
    c = Canvas(48, 48, GEAR)
    c.box(4, 4, 43, 27, 'K', 'g').h_line(5, 42, 5, '*').box(8, 9, 24, 21, 'K', 'k').art(10, 11, ['n nn n nnn n', '            ', 'nnn n nn  nn', '            ', 'n nnn n nn n', '            ', 'nn n  nnn  n'])
    disc(c, 34, 15, 6, 6, 'c').fill(ellipse(34, 15, 2, 2), 'K').dot(31, 12, '*').dot(32, 11, '*')
    block(c, 1, 26, 46, 46, 34, 'w', 'g', 'G', edge='*')
    c.box(12, 29, 35, 33, 'K', 'k')
    c.fill(lambda x, y: ellipse(23.5, 32, 9, 8)(x, y) and y >= 32, 'K').fill(lambda x, y: ellipse(23.5, 32, 8, 7)(x, y) and y >= 32, 'y').fill(lambda x, y: ellipse(23.5, 32, 2.4, 2.4)(x, y) and y >= 32, 'K')
    for k, x in enumerate((4, 9)):
        c.box(x, 38, x + 3, 41, 'K', 'rn'[k])
    return c.h_line(36, 43, 38, 'G').h_line(36, 43, 40, 'G').h_line(36, 43, 42, 'G')


def bins():
    """trays of discs sorted by colour, three wide and two high; GEAR"""
    c, e = Canvas(48, 32, GEAR), 47
    block(c, 0, 4, e, 30, 18, 'k', 'o', 'R')
    for k, x in enumerate((2, 13, 24, 35)):
        a = 'rbny'[k]
        for y in (6, 10, 14):
            c.fill(lambda u, v: ellipse(x + 4.5, y + 2, 5, 3.6)(u, v) and v < 18, 'K').fill(lambda u, v: ellipse(x + 4.5, y + 2, 4, 2.8)(u, v) and v < 18, a).h_line(x + 3, x + 5, y + 1, '*')
        c.v_line(x + 10, 5, 18, 'K') if x + 10 < e else None
        c.rect(x + 2, 22, x + 7, 25, 'w')
    return c.h_line(1, e - 1, 19, 'K').h_line(1, e - 1, 20, 'Y')


def counter(top='l', a='t', b='T'):
    c, e = Canvas(48, 32, SEA), 47
    c.box(0, 13, e, 31, 'K', top).h_line(1, e - 1, 14, 'w').h_line(1, e - 1, 19, 'm').h_line(1, e - 1, 20, 'K').rect(1, 21, e - 1, 30, a).h_line(1, e - 1, 30, b).h_line(1, e - 1, 22, '*')
    for x in range(8, e, 16):
        c.box(x - 4, 24, x + 4, 28, b, a)
    return c.box(28, 5, 42, 17, 'K', 'v').h_line(29, 41, 6, '*').box(30, 8, 40, 11, 'K', 'y').art(30, 13, ['KvKvKvKvKvK', 'vKvKvKvKvKv'])


def make(general):
    del general
    r = i.room('gTileset_AlolaMall', {}, ('fit', 'sea'), BANKS)
    r.look('mall', 'mall', 'W', '.', mall_top, mall_low, mall_floor, names=('white with an aqua band', 'polished tiles'))
    r.look('gem', 'gem', 'J', '_', gem_top, gem_low, gem_floor, names=('dark hangings with gold thread', 'slabs of stone'))
    looks = ['mall', 'gem']
    r.rug('r', 'red carpet', 'mat', 'fit', FIT, t.rim('R', 'Y', 'r', 'R'), {'r': 'R'})
    r.partition('I', 'mall')
    r.mat('fit', 'mall'), r.mat('fit', 'gem', 'mat on gem')
    r.stairs('fit', looks)
    talk = {(x, 1): COUNTER for x in range(4)}
    r.drawn('fountain', fountain(), 'sea', ('open',) * 5, ['mall'], over=(0,), solid=[[0] * 5, [0, 1, 1, 1, 0]] + [[1] * 5] * 3)
    r.drawn('stage of the riders', stage(), 'sea', ('low', 'floor', 'open', 'open', 'open'), ['mall'], solid=[[1] * 8, [1] * 8, [1] * 8, [0] * 8, [1, 1, 1, 0, 0, 1, 1, 1]], shade=False)
    r.drawn('front of a shop', front(0), 'fit', WALL, ['mall']), r.drawn('front of a berry shop', front(1), 'fit', WALL, ['mall'])
    r.drawn('front of a book shop', front(2), 'fit', WALL, ['mall']), r.drawn('front of a shop that is shut', front(3), 'fit', WALL, ['mall'])
    r.drawn('palm in a tub', palm_tub(), 'gear', FREE3, looks, over=(0, 1), solid=[[0, 0], [0, 0], [1, 1]])
    r.drawn('bench', bench(), 'sea', ('open',), ['mall'], solid=[[0] * 3])
    r.drawn('counter with a till', counter(), 'sea', FREE, looks, over=(0,), behaviour={k: v for k, v in talk.items() if k[0] < 3}, solid=[[0] * 3, [1] * 3])
    r.drawn('stones under glass', stones(), 'stones', FREE, ['gem'], behaviour=talk, solid=[[1] * 4] * 2)
    r.drawn('necklaces', jewel_wall(), 'stones', WALL, ['gem'])
    r.drawn('discs on a string', discs(), 'gear', WALL, looks)
    r.drawn('disc machine', press(), 'gear', AGAINST, looks)
    r.drawn('trays of discs', bins(), 'gear', FREE, looks)
    r.drawn('window', i.window(), 'sea', WALL, looks)
    return r.s, ('Two looks: W . the mall and the machine shop, J _ the jeweller\'s ("... on gem"). "stage of the riders" 8x5 begins on the wall\'s lower row (y 1): one walks on its boards '
                 '(row 4 of 5) by the steps in the middle; "fountain" 5x5; "front of a shop" and "front of a berry shop" 4x2 in the wall, set a "counter with a till" 3x2 before them. '
                 '"stones under glass" 4x2 is talked across (0x80). Upstairs of OLIVIA\'s shop is in AlolaRoomsWhite. r red carpet, 2 wide or more; I partition seen from above.')
