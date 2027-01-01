"""What the small houses of JUBILIFE VILLAGE share, homes and shops alike: a wall of plaster or of planks, two rows high, under a beam;
boards, straw mats with a green hem, and the furniture that stands in more than one of them."""
import math

from hisui_inside import (Inside, ball, boards, crate, cushion, dark, drawers, ellipse, flame, lamp, line, paper, plant, pot, sack, sheet, stool, top)

HOME = 'K 38282c p f4ecd8 P e4d8bc q c8b898 D 94694c d 70483a e 4c302e F ecc892 f dcb078 l c4925e s a4744c m dcd498 M c8bc7c n a8a064 h 4c7c60'
MATS = 'straw mats with a green hem'


def beam(under):
    return lambda x, y: 'K' if y in (0, 7) else 'D' if y == 1 else 'd' if y < 6 else 'e' if y == 6 else under(x, y, y < 10)


def foot(under):
    return lambda x, y: 'K' if y in (9, 15) else 'D' if y == 10 else 'd' if 10 < y < 14 else 'e' if y == 14 else under(x, y)


def plaster(x, y, near=False):
    return 'q' if near else 'P' if (x, y) in ((4, 12), (5, 12), (12, 3), (13, 3), (11, 14)) else 'p'


def planks(x, y, near=False):
    u = x % 8
    return 'e' if u == 7 or near else 'D' if u == 0 or u == 4 and y % 16 in (2, 3, 4, 12, 13) else 'd' if u == 6 else 'D' if u < 3 else 'd'


def straw(x, y, d):
    """mats of straw side by side, the whole field hemmed with green"""
    if d < 3:
        return 'K' if d == 0 else 'h'
    if x == 0:
        return 'n'
    return 'M' if y % 4 == 3 or x == 15 else 'm'


def room(name, more=None, without=()):
    """an empty set with its two walls and its floors"""
    s = Inside(name, {'home': HOME, **(more or {})}, 2, without)
    for look, letter, words, c in (('plaster', 'W', 'plaster under a beam', plaster), ('planks', 'V', 'dark planks under a beam', planks)):
        s.wall(look, letter, words, 'home', beam(c), c, foot(c))
    wood = boards('F', 'f', 'l')
    s.floor('plaster', '.', 'boards', 'home', wood, dark('Ff fl ls'), 'mr')
    s.under['planks', 'floor'], s.under['planks', 'open'] = s.under['plaster', 'floor'], s.under['plaster', 'open']
    s.inner_wall('i', 'j', 'half a wall', 'home', lambda x, y: 'K' if x in (2, 13) else 'D' if x == 3 else 'd' if 3 < x < 12 else 'e' if x == 12 else wood(x, y),
                 lambda x, y: 'K' if x in (2, 13) or y == 0 else wood(x, y) if x < 2 or x > 13 else 'D' if y in (1, 2) else 'q' if y == 3 or x == 12 else 'p',
                 lambda x, y: 'l' if (x < 2 or x > 13) and y > 11 else wood(x, y) if x < 2 or x > 13 else 'K' if x in (2, 13) or y in (8, 13) else 'l' if y > 13 else 'd' if y > 8 else 'q' if x == 12 else 'p')
    s.rug('m', MATS, 'home', straw)
    return s


# ---- fire and kitchen

def hearth():
    """a square pit in the floor, 3 x 3: ash and three logs. Its middle tile burns"""
    c = sheet(3, 3, 'glow')
    c.box(1, 3, 46, 45, 'K', 'c').h_line(2, 45, 4, 'b').h_line(2, 45, 5, 'c').box(6, 8, 41, 40, 'K', 'a').rect(7, 9, 40, 13, 'k')
    c.fill(lambda x, y: 7 <= x <= 40 and 14 <= y <= 39, lambda x, y: 'A' if ((x - 23.5) / 15) ** 2 + ((y - 28) / 9) ** 2 < 1 else 'a')
    c.h_line(2, 45, 41, 'c').h_line(2, 45, 44, 'C').v_line(2, 5, 44, 'b').v_line(45, 5, 44, 'C')
    for x, y, a, b in ((14, 33, 24, 28), (33, 33, 23, 28), (24, 36, 24, 28)):
        line(c, x, y, a, b, 1.6, 'K'), line(c, x, y, a, b, .7, 'C')
    return c


def fire():
    """only the fire of the hearth, in its middle tile"""
    c = sheet(3, 3, 'glow')
    ellipse(c, 23.5, 27.5, 7.4, 3.4, '3')
    return flame(c, 24, 29, True)


def stove():
    """a stove of clay with two pots, 2 x 2; fire behind its little doors"""
    c = sheet(2, 2, 'glow')
    c.box(0, 9, 31, 30, 'K', 'b').rect(1, 10, 30, 14, 'B').h_line(1, 30, 15, 'A').h_line(1, 30, 29, 'A').v_line(30, 11, 29, 'A')
    c.box(3, 18, 12, 28, 'K', 'k').box(19, 18, 28, 28, 'K', 'k')
    for x in (5, 21):
        c.art(x, 22, ['  2  ', ' 212 ', '32123', '32223', '33333'])
    for x in (2, 18):
        c.fill(lambda a, b: ((a - x - 5.5) / 6.2) ** 2 + ((b - 8) / 5) ** 2 <= 1 and b >= 5, 'K').fill(lambda a, b: ((a - x - 5.5) / 5.2) ** 2 + ((b - 8) / 4) ** 2 <= 1 and b >= 6, lambda a, b: 'I' if a < x + 4 else 'i')
        ellipse(c, x + 5.5, 5, 5.5, 2.2, 'K'), ellipse(c, x + 5.5, 4.6, 4.5, 1.3, 'c'), c.rect(x + 5, 1, x + 6, 3, 'K')
    return c


# ---- walls

def window(w=2):
    """a window of paper behind bars, one row and a half high"""
    c = sheet(w, 2, 'wood')
    e = w * 16 - 3
    c.box(2, 8, e, 23, 'K', 'T').h_line(3, e - 1, 9, 'H').rect(4, 11, e - 2, 21, '*')
    for x in range(8, e - 3, 5):
        c.v_line(x, 11, 21, 'T')
    c.h_line(4, e - 2, 16, 'T')
    return c.h_line(1, e + 1, 24, 'K').h_line(1, e + 1, 25, 'H').h_line(1, e + 1, 26, 'K')


def post():
    """a timber in the wall"""
    c = sheet(1, 2, 'wood')
    return c.box(4, 7, 11, 31, 'K', 't').v_line(5, 8, 30, 'T').v_line(10, 8, 30, 'u')


def kitchen_shelf():
    """bowls, a kettle, jars on two boards at the wall, 2 x 2"""
    c = sheet(2, 2, 'wood')
    for y in (15, 26):
        c.box(1, y, 30, y + 3, 'K', 'H').h_line(2, 29, y + 2, 't')
    for x, t in ((3, 'wvV'), (11, 'cCC'), (22, 'wvV')):
        c.fill(lambda a, b: abs(a - x - 3) <= 3.6 - (b - 11) * .5 and 11 <= b <= 14, 'K').h_line(x + 1, x + 5, 12, t[0]).h_line(x + 2, x + 4, 13, t[1])
    pot(c, 3, 25, 3, 'HTtu'), pot(c, 12, 25, 3, 'wvvV'), c.box(21, 19, 27, 25, 'K', 'r').h_line(22, 26, 20, 'H')
    return c


# ---- things that stand in the room

def chest():
    """a chest of drawers with iron corners, 2 x 2"""
    c = top(sheet(2, 2, 'wood'), 1, 3, 30, 30, 19)
    for y in (13, 19, 25):
        drawers(c, 2, y, 29, y + 4, 2 if y == 13 else 1)
    for x in (2, 28):
        c.rect(x, 12, x + 1, 14, 'C').rect(x, 27, x + 1, 29, 'C')
    return c


def trunk(lid='IHTt'):
    """a chest with a round lid, 2 x 2, bands of iron and a lock"""
    c = sheet(2, 2, 'wood')
    c.fill(lambda x, y: 2 <= x <= 29 and 6 <= y <= 30 and not (y < 9 and (x < 2 + 9 - y or x > 29 - 9 + y)), 'K')
    c.fill(lambda x, y: 3 <= x <= 28 and 7 <= y <= 29 and not (y < 10 and (x < 2 + 10 - y or x > 29 - 10 + y)), lambda x, y: 'I' if y == 8 else 'H' if y < 14 else 'T' if y < 17 else 'K' if y == 17 else 'T' if y < 24 else 't')
    for x in (6, 22):
        c.rect(x, 7, x + 3, 29, 'C').v_line(x, 7, 29, 'c').h_line(x, x + 3, 17, 'K')
    return c.box(13, 15, 18, 22, 'K', 'y').rect(15, 18, 16, 20, 'K')


def mirror():
    """a mirror in a frame that stands on its own foot, 1 x 2"""
    c = sheet(1, 2, 'glass')
    ellipse(c, 7.5, 12, 7, 10.5, 'K'), ellipse(c, 7.5, 12, 6, 9.5, 'Y'), ellipse(c, 7.5, 12, 4.8, 8.2, 'K'), ellipse(c, 7.5, 12, 3.9, 7.3, lambda x, y, d: '*' if (x + y) % 11 in (0, 1, 2) else 'a')
    return c.rect(6, 22, 9, 28, 'K').v_line(7, 22, 27, 'Y').v_line(8, 22, 27, 'Y').box(2, 27, 13, 30, 'K', 'Y').h_line(3, 12, 28, 'y')


def jars():
    """three big jars of clay with paper tied over them, 2 x 2"""
    c = sheet(2, 2, 'wood')
    for x, y, r, t in ((8, 14, 6, 'HTtu'), (1, 27, 7, 'IHTt'), (16, 28, 7, 'wvVV')):
        ball(c, x + r, y - r + 2, r + .7, t, 'K')
        c.fill(lambda a, b: abs(a - x - r) <= r - 2 and y - 2 * r + 1 <= b <= y - 2 * r + 4, 'K').fill(lambda a, b: abs(a - x - r) <= r - 3 and y - 2 * r + 2 <= b <= y - 2 * r + 3, 'w' if t[0] != 'w' else 'r')
    return c


def low_table(kind='tea'):
    """a table one kneels at, 3 x 2, with what lies on it"""
    c = top(sheet(3, 2, 'wood'), 1, 4, 46, 28, 4, 4)
    if kind == 'tea':
        ball(c, 15, 11, 5.5, 'cccC', 'K'), c.rect(14, 5, 16, 6, 'K').rect(20, 9, 22, 11, 'K').dot(21, 10, 'c').h_line(12, 14, 8, 'w')
        for x in (27, 35):
            c.box(x, 9, x + 5, 14, 'K', 'w').h_line(x + 1, x + 4, 10, 'T').h_line(x + 1, x + 4, 13, 'v')
    elif kind == 'bowls':
        for x, y, f in ((6, 7, 'I'), (18, 9, 'r'), (33, 8, 'I')):
            ellipse(c, x + 4, y + 4, 5, 4.2, 'K'), ellipse(c, x + 4, y + 4, 4, 3.2, 'w'), ellipse(c, x + 4, y + 3.6, 2.8, 2, f)
        line(c, 28, 7, 31, 16, .7, 'K')
    elif kind == 'seeds':
        for x in (4, 18, 32):
            c.box(x, 7, x + 11, 18, 'K', 'u')
            for a in range(x + 2, x + 10, 3):
                for b in (9, 12, 15):
                    c.dot(a, b, 'y').dot(a + 1, b, 'y').dot(a, b + 1, 'I')
    elif kind == 'model':                      # the village, carved in wood: a hall, houses, a wall round it
        c.box(4, 6, 43, 19, 'K', 'T').rect(6, 7, 41, 18, 'I')
        for x, y, w, t in ((17, 0, 13, 'rR'), (7, 6, 8, 'cC'), (33, 6, 8, 'cC'), (10, 12, 8, 'cC'), (29, 12, 8, 'cC')):
            h = 7 if w > 9 else 3
            c.rect(x + 1, y + 4, x + w - 2, y + 4 + h, 'K').rect(x + 2, y + 4, x + w - 3, y + 3 + h, 'w').h_line(x + 1, x + w - 2, y + 1, 'K')
            c.rect(x, y + 2, x + w - 1, y + 4, 'K').h_line(x + 1, x + w - 2, y + 2, t[0]).h_line(x + 1, x + w - 2, y + 3, t[1])
        c.rect(23, 9, 24, 11, 'u')
    elif kind == 'papers':
        paper(c, 5, 7, 12, 11), paper(c, 14, 9, 11, 9, seed=2), c.box(29, 8, 34, 14, 'K', 'K').rect(30, 9, 33, 12, 'C').box(38, 7, 43, 14, 'K', 'r').h_line(39, 42, 8, 'y')
    return c


def barrel():
    c = sheet(1, 2, 'wood')
    c.fill(lambda x, y: 9 <= y <= 30 and abs(x - 7.5) <= 6 + 1.4 * math.sin((y - 9) / 21 * math.pi), 'K')
    c.fill(lambda x, y: 10 <= y <= 29 and abs(x - 7.5) <= 5 + 1.4 * math.sin((y - 9) / 21 * math.pi), lambda x, y: 'H' if x < 5 else 'T' if x < 10 else 't')
    for y in (15, 24):
        c.fill(lambda a, b: b in (y, y + 1) and 1.8 <= a <= 13.2, lambda a, b: 'C' if b == y else 'K')
    ellipse(c, 7.5, 10.5, 6.4, 3.4, 'K'), ellipse(c, 7.5, 10.3, 5.4, 2.4, 'H')
    return c.h_line(4, 10, 11, 'T')


def crates():
    c = sheet(2, 2, 'wood')
    crate(c, 0, 14, 16, 17), crate(c, 16, 14, 16, 17), crate(c, 7, 0)
    return c


def sacks():
    c = sheet(2, 2, 'wood')
    sack(c, 9, 17, 13, 13), sack(c, 1, 29, 14, 15), sack(c, 16, 29, 14, 14, 'HTt')
    return c


def counter(w=3):
    c = sheet(w, 2, 'wood')
    e = w * 16 - 1
    top(c, 0, 4, e, 29, 14)
    for x in range(3, e - 9, 15):
        c.box(x, 18, x + 12, 27, 'u', 'T').h_line(x + 1, x + 11, 19, 'H')
    return c


def herbs():
    """bundles of herbs hung to dry, 2 x 2"""
    c = sheet(2, 2, 'glass')
    c.h_line(1, 30, 8, 'K').h_line(1, 30, 9, 'Y')
    for x, l, d, f in ((1, 'g', 'G', 'y'), (11, 'G', 'D', 'p'), (21, 'g', 'G', 'r')):
        c.fill(lambda a, b: 10 <= b <= 24 and abs(a - x - 4) <= 1.2 + abs(b - 13) * .32, 'K').fill(lambda a, b: 11 <= b <= 23 and abs(a - x - 4) <= .3 + abs(b - 13) * .3, lambda a, b: l if (a + b) % 3 else d)
        c.h_line(x + 3, x + 5, 13, 'y').dot(x + 2, 22, f).dot(x + 5, 21, f).dot(x + 4, 23, f).dot(x + 6, 23, f)
    return c


def merged(*pictures):
    c = sheet(pictures[0].w // 16, pictures[0].h // 16, pictures[0].bank)
    for p in pictures:
        c.paste(p, 0, 0)
    return c


def common(s, looks=('plaster', 'planks'), homes=True):
    """what homes and shops both have (homes: what only homes want); new things of a set come after it"""
    A = list(looks)
    s.put('paper window', window(), A, 2)
    if homes:
        s.put('timber in the wall', post(), A[:1], 2)
    s.put('cushion', cushion(), ['plaster', MATS], 0, solid=[[0]])
    s.put('stool', stool(), A[:1], 0)
    s.put('paper lamp', lamp(), A[:1], 0, over=1, note='a lamp: its light will move')
    s.put('small old tree', plant(), A[:1], 0, over=1)
    s.put('barrel', barrel(), A[:1], 0, over=1)
    s.put('crates', crates(), A[:1], 0, over=1)
    s.put('sacks', sacks(), A[:1], 0, over=1)
    if homes:
        s.put('three jars', jars(), A[:1], 0, over=1)
    s.mat('cloth', 'K', 's', 'b', 's', 'plaster', wide=(2,))
    s.table['border'] = [[1, 1], [1, 1]]
    return s
