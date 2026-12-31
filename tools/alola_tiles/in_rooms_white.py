"""AlolaRoomsWhite: ILIMA's white house with its piano and the door to the pool, the golfer's cups and the photograph turned to the wall,
OLIVIA's bed of pink crystal, all on white plaster."""
import math

import inside as i
import town_rooms as t
from canvas import Canvas
from inside import AGAINST, FIT, FREE, FREE3, GEAR, SEA, WALL, WAY, disc, ellipse

# K line  * p q r s t pink crystal, light to deep  w v white cloth  m d wood  y gold  b c n lilac shade
ROSE = {c: i for i, c in enumerate(' K*pqrstwvmdybcn')}
BANKS = {'rose': '5a3358 ffffff ffe3ef ffb9d6 f58fbd d45f9c 963d7c fbf4f6 e3d3de c8935a 8a5a44 ffe08a b08ad0 d9c4f0 6a4a94'}


def piano():
    """a white grand piano, its lid up, four wide and three high; FIT"""
    c = Canvas(64, 48, FIT)
    # the lid, held open
    c.fill(lambda x, y: 6 <= x <= 58 and y >= 2 + (58 - x) * .28 and y <= 22, 'K')
    c.fill(lambda x, y: 8 <= x <= 57 and y >= 4 + (58 - x) * .28 and y <= 21, 'w').fill(lambda x, y: 8 <= x <= 57 and 4 <= y - (58 - x) * .28 < 6, '*')
    c.fill(lambda x, y: 14 <= x <= 52 and y >= 9 + (58 - x) * .28 and y <= 20, 'v')
    # the case with its strings
    c.box(2, 19, 60, 36, 'K', '*').rect(5, 21, 57, 26, 'Y').box(5, 21, 57, 27, 'K')
    for x in range(8, 57, 3):
        c.v_line(x, 22, 26, 'y')
    # keys and front
    c.box(1, 28, 61, 34, 'K', '*')
    for x in range(4, 60, 3):
        c.v_line(x, 31, 33, 'v')
        if (x // 3) % 7 not in (2, 6):
            c.rect(x - 1, 29, x, 31, 'K')
    c.box(1, 34, 61, 40, 'K', 'w').h_line(2, 60, 35, '*').h_line(2, 60, 39, 'v')
    for x in (4, 54):
        c.box(x, 40, x + 4, 46, 'K', '*').v_line(x + 3, 41, 45, 'v')
    c.box(29, 40, 33, 46, 'K', 'Y')
    return c.box(24, 21, 39, 28, 'K', 'w').h_line(26, 37, 23, 'G').h_line(26, 37, 25, 'G').v_line(31, 22, 27, 'v')


def piano_bench():
    c = Canvas(32, 16, FIT)
    return c.box(4, 2, 27, 9, 'K', 'r').h_line(5, 26, 3, 'w').h_line(5, 26, 8, 'R').box(6, 9, 9, 14, 'K', '*').box(22, 9, 25, 14, 'K', '*')


def pool_door():
    """glass from the ceiling to the floor with the pool behind it, four wide; its two middle tiles are the way; SEA"""
    c = Canvas(64, 32, SEA)
    c.box(1, 6, 62, 31, 'K', '*').rect(4, 9, 59, 31, 'K').rect(5, 10, 58, 14, 'c').rect(5, 15, 58, 17, 'T').rect(5, 18, 58, 31, 'y')
    for x in range(5, 59):
        if (x * 7 // 5) % 4 < 2:
            c.dot(x, 14, 'T')
    c.fill(lambda x, y: ellipse(31.5, 25, 24, 6)(x, y), '*').fill(lambda x, y: ellipse(31.5, 25, 22, 4.6)(x, y), 'b')
    c.fill(lambda x, y: ellipse(31.5, 25, 22, 4.6)(x, y) and not ellipse(31.5, 26.4, 22, 4.6)(x, y), 'U')
    for x, y in ((18, 25), (30, 23), (38, 27), (24, 28)):
        c.h_line(x, x + 5, y, 'c').h_line(x + 1, x + 2, y - 1, '*')
    for x in (4, 18, 45, 59):
        c.rect(x - 1, 9, x + 1, 31, '*').v_line(x + 2, 10, 31, 'v')
    c.v_line(31, 9, 31, 'K').v_line(32, 9, 31, 'K').rect(29, 20, 29, 23, 'Y').rect(34, 20, 34, 23, 'Y')
    return c.h_line(2, 61, 7, 'w')


def cup(c, x, y, big):
    """a golf cup; GEAR"""
    if big:
        return c.art(x, y, [' KKKKKKKKK ', 'KKyy*yyYYKK', 'KyKyyyyYKYK', ' KKyyyyYKK ', '   KyyYK   ', '    KYK    ', '   KyyYK   ', '  KoooooK  ', '  KKKKKKK  '])
    return c.art(x, y, ['KKKKKKK', 'KgwggGK', ' KwggK ', '  KgK  ', ' KgwGK ', ' KoooK ', ' KKKKK '])


def golf_shelf():
    """cups on every shelf, three wide and three high; GEAR"""
    c = Canvas(48, 48, GEAR)
    c.box(1, 2, 46, 46, 'K', 'o').h_line(2, 45, 3, 'Y')
    for row, y in enumerate((16, 30, 44)):
        c.rect(3, y - 11, 44, y - 1, 'k').h_line(2, 45, y, 'Y').h_line(2, 45, y + 1, 'K')
        for k, x in enumerate((3, 14, 25, 36) if row % 2 == 0 else (3, 11, 22, 37)):
            big = (k + row) % 2 == 0
            cup(c, x if big or row else x + 1, y - (9 if big else 7), big) if x + (11 if big else 7) < 47 else cup(c, x, y - 7, False)
    return c


def clubs():
    """a bag of clubs, one wide and two high; GEAR"""
    c = Canvas(16, 32, GEAR)
    for x, a in ((4, 3), (8, 1), (11, 4)):
        c.v_line(x, a + 2, 12, 'G').art(x - 2, a, ['KKKK', 'KgwK', 'KKKK'])
    c.box(3, 11, 12, 30, 'K', 'b').h_line(4, 11, 12, 'k').h_line(4, 11, 13, 'w').v_line(11, 14, 29, 'B').box(5, 20, 9, 26, 'K', 'c')
    return c


def photo_backwards():
    """a photograph turned to the wall: brown card, a prop and a bit of tape; FIT"""
    c = Canvas(32, 32, FIT)
    c.v_line(15, 3, 6, 'K').box(4, 7, 27, 28, 'K', 'm').h_line(5, 26, 8, 'l').v_line(5, 8, 27, 'l').h_line(5, 26, 27, 'd').box(7, 10, 24, 25, 'd', 'l')
    for x, y in ((6, 9), (22, 9), (6, 23), (22, 23)):
        c.box(x, y, x + 3, y + 3, 'd', 'w')
    return c.box(14, 13, 17, 25, 'K', 'm').rect(13, 12, 18, 13, 'G').h_line(9, 11, 21, 'd').h_line(9, 12, 23, 'd')


def shard(c, x, y, w, h, k=0):
    """one crystal that stands: a lit side, a middle and a dark side under a slanted point; ROSE"""
    m = x + w * (2 + k) // 5
    for u in range(x, x + w):
        top = y + abs(u - m) * (3 if u < m else 2) // 2
        for v in range(top, y + h):
            edge = u in (x, x + w - 1) or v == top or v == y + h - 1
            c.dot(u, v, 'K' if edge else ('*' if u == x + 1 and (v - top) < h // 2 else 'p') if u < m else 'q' if u == m else 'r' if u < x + w * 3 // 4 else 's')
    return c


def crystal_bed():
    """a bed cut out of pink crystal, four wide and four high; its points rise over the wall's foot; ROSE"""
    c = Canvas(64, 64, ROSE)
    for x, y, w, h, k in ((22, 1, 11, 26, 0), (33, 3, 9, 24, 1), (12, 7, 11, 22, 0), (42, 8, 10, 22, 1), (4, 14, 9, 20, 0), (51, 15, 9, 20, 1)):
        shard(c, x, y, w, h, k)
    c.box(7, 26, 56, 60, 'K', 'q').rect(8, 53, 55, 59, 's').h_line(8, 55, 53, 'p')
    c.box(10, 24, 53, 53, 'K', 'w')
    for x in (13, 33):
        c.box(x, 26, x + 17, 34, 'v', '*').h_line(x + 1, x + 16, 33, 'v')
    c.rect(11, 38, 52, 52, 'c').h_line(11, 52, 37, 'v').rect(11, 38, 52, 40, '*').rect(11, 49, 52, 52, 'b')
    for x in range(16, 52, 9):
        for y in (43, 47):
            c.art(x + y % 2 * 2 - 2, y - 1, [' * ', '*q*', ' * '])
    for x, y, w, h, k in ((1, 40, 9, 21, 0), (54, 42, 9, 19, 1), (18, 52, 8, 11, 0), (37, 53, 8, 10, 1)):
        shard(c, x, y, w, h, k)
    return c


def crystal(n=1):
    """a crystal on its own, one wide and two high; ROSE"""
    c = Canvas(16, 32, ROSE)
    shard(c, 7, 2, 8, 27, 1), shard(c, 1, 11, 8, 19, 0)
    return shard(c, 6, 19, 7, 11, 0)


def dresser():
    """a mirror over a table with little boxes, two wide and three high; ROSE"""
    c = Canvas(32, 48, ROSE)
    disc(c, 15.5, 13, 10, 12, 'q').fill(ellipse(15.5, 13, 8, 10), 'c')
    for k in range(3):
        for j in range(7):
            c.dot(12 + j + k, 16 - j + k * (k > 0), '*')
    c.box(1, 25, 30, 46, 'K', 'w').rect(2, 26, 29, 30, '*').h_line(2, 29, 31, 'v').box(4, 33, 14, 38, 'v', '*').box(17, 33, 27, 38, 'v', '*').rect(8, 35, 10, 36, 'y').rect(21, 35, 23, 36, 'y')
    c.rect(6, 40, 25, 46, 'v').rect(8, 40, 23, 46, 'K')
    return c.box(5, 22, 11, 27, 'K', 'r').h_line(6, 10, 23, 'p').box(20, 20, 24, 27, 'K', 'b').rect(21, 18, 23, 20, 'y')


def white_sofa():
    """FIT with its cloth turned white"""
    c = t.sofa(4)
    n = c.letters
    table = {n['r']: n['*'], n['R']: n['w'], n['u']: n['v'], n['w']: n['*']}
    for a, b in table.items():
        c.px[c.px == a] = b + 64
    c.px[c.px >= 64] -= 64
    return i.cushion(i.cushion(c, 9, 11), 41, 11)


def glass_table():
    c = Canvas(32, 32, FIT)
    disc(c, 15.5, 14, 14, 8, 'v').fill(ellipse(15.5, 13, 13, 7), 'w').fill(lambda x, y: ellipse(15.5, 13, 13, 7)(x, y) and (x + y) % 11 < 2, '*')
    c.box(13, 23, 18, 28, 'K', 'g').h_line(9, 22, 29, 'K')
    return i.fruit(c, 8, 5)


def make(general):
    del general
    r = i.room('gTileset_AlolaRoomsWhite', {'white': ('W', '.')}, ('fit', 'sea'), BANKS)
    looks = ['white']
    r.rug('r', 'red mat', 'mat', 'fit', FIT, i.woven('r', 'R', 'y', 'u'), {'r': 'R'})
    r.rug('o', 'teal mat', 'teal', 'sea', SEA, i.woven('t', 'T', '*', 'U'), {'t': 'T'})
    r.rug('q', 'pink mat', 'pink', 'rose', ROSE, i.woven('p', 'q', '*', 'r'), {'p': 'q'})
    r.partition('I', 'white')
    r.mat('fit', 'white')
    r.stairs('fit', looks), r.stairs('fit', looks, 'stairs down', up=False)
    mats = looks + ['mat', 'teal', 'pink']
    i.common(r, looks, only=('window', 'sea window', 'bed', 'shelf', 'stove', 'sink'))
    r.drawn('rattan chair', i.rattan_chair(), 'fit', FREE, looks + ['mat'], solid=[[0], [0]], over=(0,))
    r.drawn('flowers', i.flowers(), 'gear', FREE, looks, over=(0,), by_wall=True)
    r.drawn('white piano', piano(), 'fit', FREE3, looks + ['teal'])
    r.drawn('piano bench', piano_bench(), 'fit', ('open',), looks + ['teal'], solid=[[0, 0]])
    r.drawn('door to the pool', pool_door(), 'sea', WALL, looks, solid=[[1] * 4, [1, 0, 0, 1]], doors=[(1, 1), (2, 1)], behaviour={(1, 1): WAY, (2, 1): WAY})
    r.drawn('white sofa', white_sofa(), 'fit', FREE, looks + ['mat'])
    r.drawn('glass table', glass_table(), 'fit', FREE, looks + ['mat'])
    r.drawn('golf cups', golf_shelf(), 'gear', AGAINST, looks)
    r.drawn('bag of clubs', clubs(), 'gear', FREE, looks, solid=[[0], [1]], over=(0,))
    r.drawn('photograph turned to the wall', photo_backwards(), 'fit', WALL, looks)
    r.drawn('crystal bed', crystal_bed(), 'rose', ('low', 'floor', 'open', 'open'), looks, solid=[[1] * 4] * 4)
    r.drawn('crystal', crystal(), 'rose', FREE, looks, over=(0,))
    r.drawn('dressing table', dresser(), 'rose', AGAINST, looks)
    return r.s, ('White houses: ILIMA\'s (white piano, "door to the pool": its two middle tiles are the way out, 0x60), the golfer\'s (cups, the photograph '
                 'turned to the wall, bag of clubs) and OLIVIA\'s bedroom ("crystal bed": its first row hangs on the wall\'s lower row, so set it at y 1). '
                 'W . the room, walls two rows; I a partition seen from above, its face is W below it. Mats of any size: r red, o teal, q pink.')
