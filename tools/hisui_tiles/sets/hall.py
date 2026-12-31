"""HisuiHall: the four floors of the GALAXY TEAM's hall. Brick above dark panels on the ground floor, plaster above the same panels upstairs,
bare brick and slate in the store below; red carpet with a golden hem. Its roof is a set of its own (hallroof)."""
from hisui_inside import (SASH, WAY, Inside, ball, banked, basket, boards, books, bricks, crate, cushion, dark, drawers, ellipse, even, flipped, futon, jar, lamp, line,
                          paper, plant, polygon, pot, sack, screen, sheet, shelf, stairs, stool, swapped, top, GLASS)

WALL = 'K 38262c p f4ead2 P e2d2b0 q c4b08c b c47a5e B d49478 n b0664e m 94503f d 5c3a34 D 7a5044 e 442a2a f d8a06c F e8b984 l b87c54 s 906044'
STONE = 'K 2a2a38 a c4c4c8 b a8a8b0 c 8c8c98 d 70707e e 565664 f 40404e g d8d8d8 r a86a58 R bc7e68 q 96584a m 78443e w e8e8e4 t 6a5048 T 8a6a58'

brick = bricks('B', 'b', 'b', 'n')
bare = bricks('R', 'r', 'r', 'q')


def beam(under):
    """the wall's top: a pale edge, a beam of dark wood, its shadow"""
    def colour(x, y):
        return 'K' if y in (0, 7) else 'D' if y == 1 else 'd' if y < 6 else 'e' if y == 6 else under(x, y, y < 10)
    return colour


def panel(wall):
    """a rail, then panels of dark wood down to the floor"""
    def colour(x, y):
        if y < 2:
            return wall(x, y)
        if y in (2, 15):
            return 'K'
        if y in (3, 4):
            return 'D' if y == 3 else 'd'
        if y == 5 or y == 14:
            return 'e'
        u = x % 8
        return 'e' if u == 7 or u == 6 and y > 6 or y == 13 and u else 'D' if u == 0 or y == 6 else 'd'
    return colour


def slate(x, y):
    """square slabs"""
    if x == 15 or y == 15:
        return 'd'
    return 'a' if (x == 0 or y == 0) and 1 < x + y < 13 else 'c' if (x, y) in ((4, 10), (5, 10), (10, 5)) else 'b'


def flag(corps):
    """the flag of one corps, two wide: its colour, and a sign under a ring"""
    q, bank = SASH[corps]
    d = q.upper()
    c = sheet(2, 2, bank)
    c.rect(1, 6, 30, 8, 'K').h_line(2, 29, 7, 'S')
    c.fill(lambda x, y: 4 <= x <= 27 and 9 <= y <= 28 - abs(x - 15.5) * .32 and not (y > 25 and abs(x - 15.5) < (y - 25) * 1.2), 'K')
    c.fill(lambda x, y: 5 <= x <= 26 and 9 <= y <= 27 - abs(x - 15.5) * .32 and not (y > 23 and abs(x - 15.5) < (y - 23) * 1.2), lambda x, y: d if y == 9 or x > 24 or x == 5 or y > 24 - abs(x - 15.5) * .3 else q)
    c.fill(lambda x, y: 17 < ((x - 15.5) ** 2 + (y - 16.5) ** 2) <= 33, 's')
    return even(c).fill(lambda x, y: abs(x - 15.5) + abs(y - 16.5) <= 3, 's')


def window():
    """a tall window of many panes, two wide and nearly two high: the pale sky, and the ridge of the great mountain"""
    c = sheet(2, 2, 'glass')
    c.box(3, 2, 28, 31, 'K', 'v').box(5, 4, 26, 29, 'K')
    c.rect(6, 5, 25, 28, 'A').fill(lambda x, y: 6 <= x <= 25 and 5 <= y <= 28 and y > 19 + abs(x - 15.5) * .5, 'b')
    c.fill(lambda x, y: 6 <= x <= 25 and 5 <= y <= 28 and y < 15 - (x if x < 16 else 31 - x) * .3, 'a')
    for y in (12, 20):
        c.h_line(6, 25, y, 'w')
    c.v_line(4, 3, 30, 'w').h_line(4, 27, 3, '*').rect(4, 30, 27, 30, 'w').rect(15, 5, 16, 28, 'w')
    return c


def curtain():
    """a red cloth beside a window, over the wall's two upper rows"""
    c = sheet(1, 2, 'cloth')
    c.fill(lambda x, y: 2 <= x <= 13 - max(0, 6 - abs(y - 20)) * .4 and 7 <= y <= 31, 'K')
    c.fill(lambda x, y: 3 <= x <= 12 - max(0, 6 - abs(y - 20)) * .4 and 8 <= y <= 30, lambda x, y: 'R' if x in (5, 8, 11) else 'o' if x == 6 and y < 18 else 'r')
    c.h_line(3, 10, 20, 's').h_line(3, 10, 21, 'S')
    return c.h_line(0, 15, 6, 'K').h_line(0, 15, 5, 's').h_line(0, 15, 4, 'K')


def great_desk():
    """a broad desk with papers, books, ink and a quill"""
    c = sheet(5, 3, 'wood')
    top(c, 1, 14, 78, 44, 14)
    drawers(c, 4, 33, 27, 42, 2), drawers(c, 52, 33, 75, 42, 2)
    c.box(30, 32, 49, 43, 'K', 'u').rect(31, 33, 48, 34, 'K')
    paper(c, 6, 18, 12, 9), paper(c, 14, 21, 11, 8, seed=2)
    c.box(60, 17, 72, 24, 'K', 'r').h_line(61, 71, 18, 'y').h_line(61, 71, 23, 'w').rect(62, 25, 73, 27, 'C').h_line(62, 73, 28, 'K')      # books
    c.box(53, 20, 57, 25, 'K', 'c').rect(54, 19, 56, 20, 'K').v_line(56, 11, 19, 'w').v_line(57, 10, 14, '*')                      # ink and quill
    return c


def sleeper():
    """on a cushion a small sleeper, curled up: yellow, with a brown breast"""
    c = sheet(5, 3, 'wood')
    c.fill(lambda x, y: ((x - 39) / 13.5) ** 2 + ((y - 23.5) / 5.6) ** 2 <= 1, 'K').fill(lambda x, y: ((x - 39) / 12.5) ** 2 + ((y - 23) / 4.6) ** 2 <= 1, lambda x, y: 'r' if y < 24 else 'R')
    c.art(27, 10, ['     KK                 ', '     KyK    KKKK        ', '      KyKKKKyyyyKKK     ', '      KyyyyyyyyyyyyKK   ', '     KyyyyyyyYYYYyyyyK  ', '     KyyyyyyKTTTTYyyyYK ',
                  '    KyyyyyyyKTtTTTyyyYK ', '   KyKKyyKKyKTTtTYyyyYK ', '   KyyyyyyyyYKTTTyyyYYK ', '    KYyyyyYYKyyyyyYYKYK ', '     KKYYYKKyyyyYYKKYYKK', '       KKKKKKKKKKKyYYKyyK', '            KTTYYYYKKTTK ', '             KKKKKK  KK '], {'Y': 'H'})
    return c


def merged(*pictures):
    """one picture laid on the other, in the same palette"""
    c = sheet(pictures[0].w // 16, pictures[0].h // 16, pictures[0].bank)
    for p in pictures:
        c.paste(p, 0, 0)
    return c


def desk(k=0):
    """an office desk, two wide: papers, a book, a map of the land"""
    c = sheet(3, 2, 'wood')
    top(c, 1, 3, 46, 29, 11)
    drawers(c, 4, 20, 19, 28, 1), drawers(c, 28, 20, 43, 28, 1)
    if k == 0:
        paper(c, 6, 6, 12, 9), c.box(24, 6, 34, 13, 'K', 'c').h_line(25, 33, 7, 'w').h_line(25, 33, 12, 'C')
        c.rect(38, 8, 41, 12, 'K').rect(39, 9, 40, 11, 'r').v_line(41, 3, 8, '*')
    elif k == 1:
        c.box(8, 5, 32, 15, 'K', 'w').fill(lambda x, y: 9 <= x <= 31 and 6 <= y <= 14 and ((x - 18) / 7) ** 2 + ((y - 10) / 3.4) ** 2 < 1, 'v').h_line(11, 25, 9, 'V').v_line(22, 7, 13, 'c').dot(17, 10, 'r').dot(14, 11, 'r')
        c.box(36, 6, 43, 13, 'K', 'r').h_line(37, 42, 7, 'y')
    else:
        c.box(6, 6, 16, 14, 'K', 'H').rect(7, 7, 15, 8, 'I').rect(8, 9, 14, 12, 'w')
        c.box(20, 5, 28, 14, 'K', 'R').h_line(21, 27, 6, 'y').box(22, 4, 30, 12, 'K', 'c').h_line(23, 29, 5, 'w')
        paper(c, 34, 6, 9, 9, seed=1)
    return c


def blackboard():
    """a board of slate on legs, three wide: a small foot, lines, a circle, and a formula nobody understands"""
    c = sheet(3, 3, 'glass')
    for x in (5, 40):
        c.rect(x, 26, x + 2, 45, 'K').v_line(x + 1, 27, 44, 'Y')
    c.box(1, 6, 46, 31, 'K', 'Y').h_line(2, 45, 7, 'y').box(3, 9, 44, 28, 'K', 'D')
    c.fill(lambda x, y: 4 <= x <= 43 and 10 <= y <= 27 and (x + y * 2) % 29 < 5, 'G').rect(3, 28, 44, 28, 'K')
    c.fill(lambda x, y: 4 <= x <= 43 and 10 <= y <= 27, lambda x, y: 'D')
    ellipse(c, 13, 18.5, 6, 6, 'w'), ellipse(c, 13, 18.5, 5, 5, 'D')
    c.h_line(7, 19, 18, 'w').rect(12, 17, 14, 20, 'D').box(12, 17, 14, 19, 'w')
    for y, (a, b) in ((12, (24, 40)), (15, (24, 35)), (18, (24, 38)), (24, (22, 30))):
        c.h_line(a, b, y, 'w').dot(a + 5, y, 'D').dot(a + 9, y, 'D')
    c.art(33, 21, ['  w  ', ' w w ', 'wwwww']).h_line(8, 14, 30, '*').h_line(20, 23, 30, 'r')
    return c


def board():
    """the board of requests, four wide: a small roof, and leaf upon leaf pinned under it"""
    c = sheet(4, 3, 'wood')
    for x in (6, 54):
        c.rect(x, 30, x + 3, 45, 'K').rect(x + 1, 30, x + 2, 44, 'T')
    c.box(3, 7, 60, 35, 'K', 'T').box(5, 9, 58, 33, 'K', 't')
    c.fill(lambda x, y: 0 <= x <= 63 and 2 <= y <= 8 and abs(x - 31.5) <= 28 + (y - 1) * .6, 'K').fill(lambda x, y: 3 <= y <= 7 and abs(x - 31.5) <= 27 + (y - 1) * .6, lambda x, y: 'I' if y == 3 else 'H' if y < 6 else 'T')
    for k, (x, y, w, h) in enumerate(((8, 11, 9, 11), (19, 10, 8, 9), (29, 12, 10, 12), (41, 10, 7, 9), (49, 12, 8, 11), (9, 24, 11, 8), (22, 21, 6, 10), (30, 25, 9, 7), (41, 21, 8, 10), (50, 25, 7, 7))):
        paper(c, x, y, w, h, '*wv' if k % 3 else 'wvV', k)
        c.dot(x + w // 2, y, 'r').dot(x + w // 2, y + 1, 'R')
    return c


def bed():
    """a bed of the ward, two wide"""
    c = sheet(2, 3, 'cloth')
    c.box(2, 4, 29, 44, 'K', 'S').h_line(3, 28, 5, 's').rect(3, 9, 28, 10, 'K')
    c.rect(4, 11, 27, 40, 'w').box(7, 12, 24, 19, 'V', '*').h_line(8, 23, 18, 'v').h_line(8, 23, 17, 'w')
    c.rect(4, 23, 27, 38, 'b').rect(4, 21, 27, 24, '*').h_line(4, 27, 25, 'B').h_line(4, 27, 38, 'B').v_line(3, 10, 40, 'K').v_line(28, 10, 40, 'K')
    for y in (29, 33):
        c.h_line(6, 25, y, 'B') if y == 33 else c.h_line(6, 25, y, 'v')
    return c.rect(3, 39, 28, 43, 'S').h_line(3, 28, 39, 's').h_line(2, 29, 38, 'K').h_line(3, 28, 43, 'O')


def jars(w, h, rows, seed, wood='gGD'):
    """a green shelf with everything the village owns in jars and boxes; bank glass"""
    import random
    r = random.Random(seed)
    c = sheet(w, h, 'glass')
    l, m, d = wood
    e, b = w * 16 - 1, h * 16 - 2
    c.box(0, 1, e, b, 'K', 'K').rect(1, 2, e - 1, 4, m).h_line(1, e - 1, 2, l)
    last = 6
    for y in rows:
        high = y - last - 1
        x = 4
        while x < e - 8:
            kind = r.choice('jjJbs')
            w_ = r.choice((6, 7)) if kind in 'jJ' else r.choice((8, 10))
            if x + w_ > e - 3:
                break
            if kind in 'jJ':
                jar(c, x, y - 1, min(high, 9 if kind == 'j' else 11), w_, r.choice(('rY', 'yY', 'bB', 'pr', 'gG')))
            elif kind == 'b':
                c.box(x, y - min(high, 8), x + w_ - 1, y - 1, 'K', 'Y').h_line(x + 1, x + w_ - 2, y - min(high, 8) + 1, 'y').rect(x + 3, y - 5, x + w_ - 4, y - 3, 'w')
            else:
                c.fill(lambda a, q: ((a - x - w_ / 2 + .5) / (w_ / 2)) ** 2 + ((q - y + 4) / 4.6) ** 2 <= 1 and q < y, 'K').fill(lambda a, q: ((a - x - w_ / 2 + .5) / (w_ / 2 - 1)) ** 2 + ((q - y + 4) / 3.6) ** 2 <= 1 and q < y - 1, lambda a, q: 'w' if a < x + w_ / 2 else 'v')
            x += w_ + r.choice((0, 1))
        c.h_line(1, e - 1, y, l).h_line(1, e - 1, y + 1, m).h_line(1, e - 1, y + 2, 'K')
        last = y + 2
    for x in (1, e - 2):
        c.rect(x, 5, x + 1, b - 1, m)
    return c.v_line(1, 5, b - 1, l).h_line(0, e, b, 'K')


def bookcase(seed=3):
    c = shelf(2, 3, (18, 30, 42))
    for k, y in enumerate((17, 29, 41)):
        books(c, 4, 27, y, 9, seed + k, ['rR', 'cC', 'wv', 'Tt', 'yT'], 'u')
    return c.h_line(2, 29, 6, 'K')


def armour():
    """a suit of old armour on its stand, three rows high; under the helmet two lights look at you"""
    c = sheet(2, 3, 'glow')
    c.box(5, 38, 26, 45, 'K', 'c').h_line(6, 25, 39, 'B').h_line(6, 25, 44, 'C')
    # the skirt of plates, the arms, the breast
    polygon(c, ((10, 26), (21, 26), (25, 38), (6, 38)), 'K')
    c.fill(lambda x, y: 28 <= y <= 36 and abs(x - 15.5) < 5 + (y - 26) * .33, lambda x, y: 'K' if y % 4 == 3 or x in (12, 19) else 'I' if y % 4 == 0 else 'i')
    for m in (0, 1):
        x = (lambda v: 31 - v) if m else (lambda v: v)
        a, b = sorted((x(3), x(9)))
        c.box(a, 15, b, 21, 'K', 'I' if not m else 'i').h_line(a + 1, b - 1, 16, 'j' if not m else 'I').h_line(a + 1, b - 1, 19, 'K')
        a, b = sorted((x(5), x(8)))
        c.box(a, 21, b, 30, 'K', 'i').rect(a + 1, 28, b - 1, 29, 'c')
    c.box(9, 15, 22, 27, 'K', 'i').rect(10, 16, 15, 25, 'I').h_line(10, 21, 16, 'j').h_line(10, 21, 20, 'K').h_line(10, 21, 24, 'K').rect(10, 25, 21, 26, 'c').h_line(10, 21, 25, 'B')
    # the helmet: a round cap, two horns like a new moon, a dark hollow for a face
    c.fill(lambda x, y: ((x - 15.5) / 7.5) ** 2 + ((y - 9) / 6.5) ** 2 <= 1 and y < 14, 'K').fill(lambda x, y: ((x - 15.5) / 6.5) ** 2 + ((y - 9) / 5.5) ** 2 <= 1 and y < 9, lambda x, y: 'j' if x < 13 and y < 7 else 'I' if x < 17 else 'i')
    c.rect(7, 9, 24, 10, 'K').rect(8, 9, 23, 9, 'c')
    for v, y in ((9, 4), (8, 3), (7, 2), (6, 1), (6, 0)):
        for x in (v, 31 - v):
            c.dot(x, y + 1, 'B').dot(x, y + 2, 'c')
    return c.rect(12, 11, 13, 11, '1').rect(18, 11, 19, 11, '1').dot(12, 12, '3').dot(19, 12, '3')


def counter(w=3):
    """a counter one stands before, w wide"""
    c = sheet(w, 2, 'wood')
    e = w * 16 - 1
    top(c, 0, 4, e, 29, 14)
    for x in range(3, e - 9, 15):
        c.box(x, 18, x + 12, 27, 'u', 'T').h_line(x + 1, x + 11, 19, 'H')
    return c


def table():
    c = top(sheet(3, 2, 'wood'), 1, 3, 46, 28, 5, 5)
    c.box(5, 6, 20, 13, 'K', 'w').h_line(7, 17, 8, 'V').h_line(7, 14, 10, 'V')
    c.fill(lambda x, y: ((x - 32) / 5) ** 2 + ((y - 9.5) / 3.4) ** 2 <= 1, 'K').fill(lambda x, y: ((x - 32) / 4) ** 2 + ((y - 9) / 2.4) ** 2 <= 1, 'c').h_line(30, 33, 8, 'w')
    return c.rect(39, 7, 42, 11, 'K').rect(40, 8, 41, 10, 'w')


def satchels():
    """two satchels and a rolled blanket, ready for the road"""
    c = sheet(2, 1, 'wood')
    for x, l, d in ((1, 'c', 'C'), (15, 'T', 't')):
        c.box(x, 5, x + 13, 14, 'K', l).rect(x + 1, 6, x + 12, 9, l).h_line(x + 1, x + 12, 10, 'K').h_line(x + 1, x + 12, 13, d).v_line(x + 12, 6, 13, d)
        c.h_line(x + 2, x + 10, 6, 'w' if l == 'c' else 'H').rect(x + 6, 9, x + 7, 11, 'y').h_line(x + 4, x + 9, 3, 'K').dot(x + 3, 4, 'K').dot(x + 10, 4, 'K')
    return c


def crates():
    c = sheet(2, 2, 'wood')
    crate(c, 0, 14, 16, 17), crate(c, 16, 14, 16, 17), crate(c, 7, 0, 16, 16)
    return c


def sacks():
    c = sheet(2, 2, 'wood')
    sack(c, 9, 17, 13, 13), sack(c, 1, 29, 14, 15), sack(c, 16, 29, 14, 14, 'HTt')
    return c


def pillar():
    """a post of dark wood on a stone foot, with a pale collar; the wall's height"""
    c = sheet(1, 3, 'wood')
    c.box(3, 6, 12, 40, 'K', 'T').v_line(4, 7, 39, 'H').v_line(5, 7, 39, 'H').rect(10, 7, 11, 39, 't')
    for y in (8, 33):
        c.box(2, y, 13, y + 3, 'K', 'y').h_line(3, 12, y + 2, 'T')
    c.box(1, 0, 14, 7, 'K', 'T').h_line(2, 13, 1, 'I').h_line(2, 13, 2, 'H').h_line(2, 13, 6, 't')
    return c.box(1, 38, 14, 45, 'K', 'v').h_line(2, 13, 39, '*').h_line(2, 13, 40, 'w').h_line(2, 13, 44, 'V')


def seat():
    """the commander's own chair, seen from the front"""
    c = sheet(2, 2, 'wood')
    c.box(6, 2, 25, 24, 'K', 'T').h_line(7, 24, 3, 'H').box(9, 5, 22, 18, 'K', 'r').rect(10, 6, 14, 16, 'r').h_line(10, 21, 17, 'R').v_line(21, 6, 17, 'R')
    c.box(4, 15, 8, 27, 'K', 'H').box(23, 15, 27, 27, 'K', 'T').box(8, 18, 23, 25, 'K', 'r').h_line(9, 22, 24, 'R')
    return even(c).rect(6, 27, 8, 30, 'K').rect(23, 27, 25, 30, 'K').dot(15, 9, 'y').dot(16, 9, 'y').rect(14, 10, 17, 11, 'y').rect(15, 12, 16, 13, 'y')


def balcony_door():
    """two leaves of glass, and the light of the day behind them; the wall's height"""
    c = sheet(2, 3, 'glass')
    c.box(1, 2, 30, 47, 'K', 'Y').h_line(2, 29, 3, 'y').box(3, 5, 28, 47, 'K', 'a')
    c.fill(lambda x, y: 4 <= x <= 27 and 6 <= y <= 46, lambda x, y: '*' if (x + y) % 22 < 6 else 'a' if y < 26 else 'A')
    for x in (4, 14, 16, 26):
        c.rect(x, 6, x + 1, 47, 'Y').v_line(x, 6, 47, 'y')
    c.v_line(15, 6, 47, 'K').rect(4, 40, 27, 47, 'Y').h_line(4, 27, 40, 'K').h_line(4, 27, 41, 'y').h_line(4, 27, 22, 'Y').v_line(15, 40, 47, 'K')
    return c.dot(13, 32, 'K').dot(18, 32, 'K').dot(13, 33, 'K').dot(18, 33, 'K')


def make(general):
    s = Inside('Hall', {'wall': WALL, 'stone': STONE, 'medic': swapped(GLASS, g='ffffff', G='c8ccd4', D='4a5468')}, 3)
    plaster = lambda x, y, near=False: 'q' if near else 'P' if (x * 5 + y * 3) % 31 == 0 else 'p'
    red = lambda x, y, near=False: 'm' if near else brick(x, y)
    raw = lambda x, y, near=False: 'm' if near else bare(x, y)
    stone_beam = lambda x, y: 'K' if y in (0, 7) else 'T' if y == 1 else 't' if y < 7 else raw(x, y, y < 10)
    s.wall('plaster', 'Y', 'plaster above dark panels', 'wall', beam(plaster), plaster, panel(plaster))
    s.wall('brick', 'W', 'red brick above dark panels', 'wall', beam(red), red, panel(red))
    s.wall('cellar', 'B', 'bare brick, for the store below', 'stone', stone_beam, raw, lambda x, y: 'K' if y == 15 else 'e' if y > 12 else 'c' if y == 12 else raw(x, y))
    wood = boards('F', 'f', 'l')
    s.floor('brick', '.', 'polished boards', 'wall', wood, dark('Ff fl ls'), 'r')
    s.floor('plaster', '.', 'polished boards', 'wall', wood, dark('Ff fl ls'), 'r')
    s.floor('cellar', ':', 'slabs of slate', 'stone', slate, dark('ab bc cd de'), 'r')
    s.inner_wall('i', 'j', 'a wall of panels', 'wall', lambda x, y: 'K' if x in (2, 13) else 'D' if x == 3 else 'd' if 3 < x < 12 else 'e' if x == 12 else wood(x, y),
                 lambda x, y: 'K' if x in (2, 13) or y == 0 else (wood(x, y) if x < 2 or x > 13 else 'D' if x == 3 or y == 1 else 'e' if x == 12 or y == 15 else 'd'),
                 lambda x, y: (wood(x, y) if x < 2 or x > 13 else 'K' if x in (2, 13) or y == 12 else (wood(x, y) if y > 13 else 'l') if y > 12 else 'D' if x == 3 else 'e' if x == 12 or y > 9 else 'd'))
    s.rug('r', 'red carpet with a golden hem', 'cloth', lambda x, y, d: 'K' if d == 0 else 'o' if d in (1, 3) else 'R' if d in (2, 4) or abs(x - 7.5) + abs(y - 7.5) in (1, 3) else 'r')
    A = ['brick', 'plaster']
    B = ['plaster', 'brick']
    ALL = ['brick', 'plaster', 'cellar']
    up = [('Iw', 'T'), 'IH', 'HT', 'HT', 'Tt', 'Tt']
    s.put('stairs up', stairs(True, ['IH', 'IH', 'IH', 'HT', 'HT', 'HT']), ALL, 3, way={(0, 2): WAY, (1, 2): WAY}, doors=[[0, 2], [1, 2]], note='walk N into it')
    s.put('stairs down', stairs(False, ['HT', 'Tt', 'tu', 'uK', 'KK', 'KK'], w=2), A, 3, way={(0, 2): WAY, (1, 2): WAY}, doors=[[0, 2], [1, 2]], note='walk N into it')
    s.put('balcony door', balcony_door(), B[:1], 3, way={(0, 2): WAY, (1, 2): WAY}, doors=[[0, 2], [1, 2]], note='out to the roof')
    s.put('tall window', window(), A, 3)
    s.put('red curtain', curtain(), B, 3)
    for name in SASH:
        s.put('flag of the %s CORPS' % name, flag(name), ['plaster'] if name in ('SECURITY', 'AGRICULTURE', 'CONSTRUCTION') else ['brick', 'plaster'] if name != 'SUPPLY' else ['cellar', 'plaster'], 3)
    carpet = 'red carpet with a golden hem'
    great = great_desk()
    s.put("the captain's desk, a sleeper on it", merged(great, sleeper()), ['brick', carpet], 0, over=1, note='its first row lies over who stands behind it')
    s.put("the commander's desk", great, ['plaster', carpet], 0, over=1, note='its first row is empty but for a quill')
    for k, n in enumerate(('desk with papers', 'desk with a map')):
        s.put(n, desk(k), A if k == 0 else B, 0)
    s.put('blackboard', blackboard(), ['brick'], 2)
    s.put('board of requests', board(), ['brick'], 2)
    s.put('ward bed', bed(), ['brick'], 0)
    s.put('ward bed at the wall', bed(), ['brick'], 1)
    s.put('screen', screen(2), A, 0, over=1)
    s.put('shelf with books', bookcase(), A, 2)
    s.put('shelf with scrolls', scrolls(), B, 2)
    green = jars(2, 4, (19, 33, 47, 59), 11)
    s.put('white shelf', banked(green, 'medic'), ['brick'], 3)
    s.put('green shelf', green, ['cellar'], 3)
    s.put('second green shelf', flipped(green), ['cellar'], 3)
    s.put('green shelf in the room', green, ['cellar'], 0, over=2)
    s.put('suit of armour', armour(), ['plaster'], 2)
    s.put("the commander's chair", seat(), ['plaster', carpet], 0, over=1, solid=[[0, 0], [1, 1]])
    s.put('counter', counter(3), ['brick', 'cellar'], 0)
    s.put('table with cups', table(), A[:1], 0)
    s.put('stool', stool(), A, 0)
    s.put('cushion', cushion(), A, 0, solid=[[0]])
    s.put('paper lamp', lamp(), A, 0, over=1, note='a lamp: its light will move')
    s.put('small old tree', plant(), A, 0, over=1)
    s.put('pillar', pillar(), ['brick'], 0, over=2)
    s.put('satchels', satchels(), ['brick', 'cellar'], 0)
    s.put('crates', crates(), ['cellar', 'brick'], 0, over=1)
    s.put('sacks', sacks(), ['cellar', 'brick'], 0, over=1)
    s.mat('cloth', 'K', 'o', 'r', 's', 'brick')
    s.table['border'] = [[1, 1], [1, 1]]
    return s, "the floors of the GALAXY TEAM's hall"


def scrolls():
    """rolled plans in a rack, a box of tools below"""
    c = shelf(2, 3, (28, 42))
    for j, y in enumerate((11, 16, 21, 26)):
        for i in range(4):
            x = 4 + i * 6 + j % 2 * 2
            if x < 26:
                ellipse(c, x + 2, y - 1, 2.6, 2.6, 'K'), ellipse(c, x + 2, y - 1, 1.6, 1.6, 'w'), c.dot(x + 2, y - 1, 'V' if (i + j) % 3 else 'r')
    c.box(5, 34, 16, 41, 'K', 'T').h_line(6, 15, 35, 'H').v_line(9, 31, 34, 'V').v_line(13, 32, 34, 'r').box(19, 35, 26, 41, 'K', 'c').h_line(20, 25, 36, 'w')
    return c
