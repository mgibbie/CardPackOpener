"""DRAGNOR's own things, and those of the roads to it: slabs of gold stone with a black edge and a row of gold teeth as letters; gatehouses, dragons' mouths with fire in them, the emblem in the
pavement, stone lords, a ring of gold, teeth of rock, plates and pillars in the colours of the types, blue fire in baskets, old swords, a clock that has stopped. One bank, `gold`"""
import math

from build import Layer
from canvas import Canvas
from grounds import SIDES
from hisui_inside import ellipse, polygon
from hisui_inside import line as through

# K outline, * pale gold, y Y o gold to bronze, s S D grey stone, p P purple roofs, r R red, f orange fire, b B blue fire
GOLD = {k: i for i, k in enumerate(' K*yYosSDpPrRfbB')}
GOLD_COLOURS = '181020 fcf8d4 f8d858 d0a030 8c6428 c8bcc4 908494 544860 a070cc 643c90 dc4c48 882c40 fc9c40 84d8fc 3470dc'.split()


def sheet(w, h):
    return Canvas(w * 16, h * 16, GOLD)


def line(c, x0, y0, x1, y1, ink, r=.8):
    return through(c, x0, y0, x1, y1, r, ink)


def mirror(c):
    w = c.px.shape[1]
    c.px[:, w - w // 2:] = c.px[:, :w // 2][:, ::-1]
    return c


# ------------------------------------------------------------ letters

def slab(near):
    """a tile of a road of gold stone"""
    c = Canvas(16, 16, GOLD).rect(0, 0, 15, 15, 'y')
    c.h_line(0, 15, 7, 'Y').h_line(0, 15, 15, 'Y').v_line(11, 0, 7, 'Y').v_line(3, 8, 15, 'Y').h_line(0, 10, 0, '*').h_line(12, 15, 0, '*').h_line(0, 2, 8, '*').h_line(4, 15, 8, '*')
    c.dot(6, 4, 'Y').dot(13, 11, 'Y').dot(8, 12, '*').dot(2, 3, '*')
    for bit, a, b in ((1, (0, 0, 15, 1), (0, 2, 15, 2)), (8, (0, 0, 1, 15), (2, 0, 2, 15)), (2, (14, 0, 15, 15), (13, 0, 13, 15)), (4, (0, 13, 15, 15), (0, 12, 15, 12))):
        if not near & bit:
            c.rect(*b, 'o').rect(*a, 'K')
            if bit == 4:
                c.h_line(0, 15, 14, 'o')
    return c


def put_road(s, c='m'):
    s.letters[c] = {'name': 'slabs of gold stone', 'mask': {k: s.cell([Layer(slab(v), 'gold')], 0, 0, None, False, 0) for k, v in SIDES.items()}, 'joins': '', 'runs on': True}
    s.letters[c]['fill'] = [s.cell([Layer(slab(15), 'gold')], 0, 0, None, False, 0)]


def teeth(near):
    """a tile of a low wall of black stone with gold teeth on it"""
    c = Canvas(16, 16, GOLD)
    n, e, s, w = (near & b for b in (1, 2, 4, 8))
    x0, x1 = 0 if w else 2, 15 if e else 13
    c.rect(x0, 0 if n else 6, x1, 15, 'D').h_line(x0, x1, 15, 'K')
    if not s:
        c.rect(x0, 9, x1, 14, 'D').h_line(x0, x1, 9, 'S')
    if not n:
        c.h_line(x0, x1, 6, 'K')
        for x in (3, 11):
            for k in range(7):
                c.h_line(x - k // 2, x + 1 + k // 2, k, 'K')
                if k > 1:
                    c.h_line(x + 1 - k // 2, x + k // 2, k, 'y' if k < 5 else 'Y')
    if not w:
        c.v_line(x0, 6, 15, 'K')
    if not e:
        c.v_line(x1, 6, 15, 'K')
    return c


def put_teeth(s, c='h'):
    from hisui_plants import fence
    fence(s, c, 'gold', teeth, 'low wall with gold teeth')


# ------------------------------------------------------------ things

def gate_tower():
    """half of a gatehouse, 4 x 6: a purple roof with horns, black stone, red doors with spikes that stand open"""
    c = sheet(4, 6)
    c.rect(6, 34, 57, 95, 'K').rect(7, 35, 56, 94, 'D')
    for y in range(40, 94, 8):
        c.h_line(7, 56, y, 'K')
        for x in range(7 + (y // 8 % 2) * 8, 57, 16):
            c.v_line(x, y, y + 7, 'K')
        c.h_line(8, 55, y + 1, 'S')
    polygon(c, [(31.5, 4), (48, 10), (55, 28), (63, 37), (0, 37), (8, 28), (15, 10)], 'K'), polygon(c, [(31.5, 7), (46, 12), (53, 29), (59, 35), (4, 35), (10, 29), (17, 12)], 'p')
    for x in range(12, 53, 8):
        line(c, 31.5 + (x - 31.5) * .5, 12, x, 34, 'P', .7)
    c.rect(2, 35, 61, 38, 'K').h_line(3, 60, 36, 'y').h_line(3, 60, 37, 'Y')
    for d in (-1, 1):
        for k in range(12):
            x = 31.5 + d * (17 + k * .8 - max(0, k - 6) * 1.4)
            c.rect(round(x) - 2, 12 - k, round(x) + 1, 13 - k, 'K').rect(round(x) - 1, 12 - k, round(x), 12 - k, 'y')
    c.rect(16, 52, 47, 95, 'K').rect(18, 54, 45, 94, 'r').rect(31, 54, 32, 94, 'K').rect(18, 90, 45, 94, 'R')
    for y in (59, 69, 79):
        for x in (22, 27, 36, 41):
            c.rect(x, y, x + 1, y + 1, 'y').dot(x + 1, y + 2, 'R')
    c.rect(14, 49, 49, 52, 'K').h_line(15, 48, 50, 'y').h_line(15, 48, 51, 'Y')
    return mirror(c)


def flame(c, x, y, r, a='*', b='y', d='f'):
    for ink, k in ((d, 1), (b, .66), (a, .34)):
        for j in range(round(r * 2.6 * k)):
            t = j / (r * 2.6 * k)
            half = r * k * math.sin(math.pi * min(1, .28 + (1 - t) * .72)) * (1 - t * .5)
            mid = x + math.sin(t * 5) * r * .25
            for i in range(round(mid - half), round(mid + half) + 1):
                c.dot(i, round(y - j), ink)
    return c


def dragon_mouth():
    """a dragon's head of black stone that holds a fire in its mouth, 2 x 3"""
    c = sheet(2, 3)
    c.rect(6, 30, 25, 47, 'K').rect(7, 31, 24, 46, 'D').rect(4, 42, 27, 47, 'K').rect(5, 43, 26, 46, 'S').h_line(5, 26, 43, 's')
    polygon(c, [(4, 20), (9, 10), (22, 10), (27, 20), (25, 34), (6, 34)], 'K'), polygon(c, [(6, 20), (10, 12), (21, 12), (25, 20), (23, 32), (8, 32)], 'S')
    for d in (-1, 1):
        line(c, 15.5 + d * 7, 12, 15.5 + d * 13, 2, 'K', 2), line(c, 15.5 + d * 7, 12, 15.5 + d * 12.6, 3, 'y', .9)
        c.rect(round(15.5 + d * 5) - 1, 15, round(15.5 + d * 5) + 1, 16, 'K').dot(round(15.5 + d * 5), 15, 'r')
    ellipse(c, 15.5, 26, 7.6, 6.4, 'K'), flame(c, 15.5, 31, 4.6)
    for x in (10, 20):
        c.v_line(x, 20, 23, '*').v_line(x + 1, 20, 22, '*')
    return c


def emblem():
    """the emblem in the pavement, 5 x 5, walked on: a ball in the middle, a ring of sixteen fields round it. Each quarter is the first one turned over, so it costs a quarter"""
    c = sheet(5, 5)
    inks = ('y', 'r', 'b', 'p')
    for y in range(80):
        for x in range(80):
            dx, dy = abs(x - 39.5), abs(y - 39.5)
            d = math.hypot(dx, dy)
            if d > 39.4:
                continue
            a = math.atan2(dx, dy) / (math.pi / 2) * 4
            edge = min(a % 1, 1 - a % 1) * math.pi / 8 * d
            if d > 37.8 or 34.6 < d <= 35.6 or 21.6 < d <= 22.6:
                ink = 'K'
            elif d > 35:
                ink = 'y'
            elif d > 22:
                ink = 'K' if edge < .9 else inks[min(3, int(a))] if 24.5 < d < 33 and edge > 1.8 else 'D'
            elif d > 19.8:
                ink = 'Y'
            elif d > 18.8 or dy < 2 and d > 6 or 5.4 < d <= 7:
                ink = 'K'
            elif d <= 5.4:
                ink = '*' if d < 3.6 else 's'
            else:
                ink = 'r' if y < 40 else 's'
            c.dot(x, y, ink)
    return c


def lord(back=True):
    """a stone lord on a base, 2 x 4, his face turned away or towards us"""
    c = sheet(2, 4)
    c.rect(2, 48, 29, 63, 'K').rect(3, 49, 28, 62, 'S').rect(3, 49, 28, 52, 's').rect(8, 55, 23, 59, 'K').rect(9, 56, 22, 58, 'Y')
    polygon(c, [(7, 22), (24, 22), (28, 49), (3, 49)], 'K'), polygon(c, [(8, 24), (23, 24), (26, 48), (5, 48)], 's')
    c.rect(20, 24, 23, 48, 'S')
    for x in (10, 15):
        line(c, x, 28, x - 1.5, 47, 'S', .5)
    ellipse(c, 15.5, 15, 7.4, 8, 'K'), ellipse(c, 15.5, 15, 6.2, 6.8, 's')
    polygon(c, [(5, 13), (9, 5), (22, 5), (26, 13)], 'K'), polygon(c, [(7, 12), (10, 6), (21, 6), (24, 12)], 'S'), c.h_line(8, 23, 11, 's')
    for d in (-1, 1):
        line(c, 15.5 + d * 4, 6, 15.5 + d * 10, 0, 'K', 1.7), line(c, 15.5 + d * 4, 6, 15.5 + d * 9.6, 1, 's', .7)
    if back:
        c.rect(10, 13, 21, 21, 'S').rect(11, 14, 20, 20, 's')
        for x in (12, 15, 18):
            c.v_line(x, 13, 21, 'S')
        ellipse(c, 15, 34, 5, 5, 'K'), ellipse(c, 15, 34, 3.8, 3.8, 'S'), ellipse(c, 15, 34, 1.6, 1.6, 's')
    else:
        c.rect(12, 15, 13, 16, 'K').rect(18, 15, 19, 16, 'K').h_line(13, 18, 20, 'K').rect(12, 30, 19, 33, 'Y').h_line(12, 19, 30, 'y')
    return c


def base():
    """a base with nobody on it, 2 x 2"""
    c = sheet(2, 2)
    return c.rect(2, 10, 29, 31, 'K').rect(3, 11, 28, 30, 'S').rect(3, 11, 28, 19, 's').h_line(3, 28, 11, '*').rect(8, 23, 23, 27, 'K').rect(9, 24, 22, 26, 'o')


def ring():
    """a ring of gold that has come down on the stones, 3 x 3, walked on; its middle leads away"""
    c = sheet(3, 3)
    for y in range(48):
        for x in range(48):
            dx, dy = abs(x - 23.5), abs(y - 23.5)
            d = math.hypot(dx, dy)
            if d <= 23.4:
                k = 'K' if d > 22.2 else '*' if d > 20.4 else 'y' if d > 17.6 else 'Y' if d > 16 else 'K' if d > 14.8 else '*' if d < 3 else 'b' if (dx + dy) % 6 == 3 and d > 6 else None
                if 17 < d < 20 and (dx < 1.6 or dy < 1.6 or abs(dx - dy) < 1.6):
                    k = 'r' if abs(dx - dy) < 1.6 else 'b'
                if k:
                    c.dot(x, y, k)
    return c


def tooth(w=2, h=3):
    """a tooth of golden rock, w x h"""
    c = sheet(w, h)
    W, H = w * 16, h * 16
    m = W * .46
    polygon(c, [(1, H - 2), (W * .16, H * .48), (m, 1), (W * .74, H * .42), (W - 2, H - 2)], 'K')
    polygon(c, [(3, H - 4), (W * .2, H * .5), (m, 4), (W * .7, H * .44), (W - 4, H - 4)], 'Y')
    polygon(c, [(3, H - 4), (W * .2, H * .5), (m, 4), (m + 1, H * .5), (W * .4, H - 4)], 'y')
    polygon(c, [(W * .7, H * .44), (W - 4, H - 4), (W * .66, H - 4), (W * .6, H * .6)], 'o')
    line(c, m, 6, W * .26, H * .52, '*', .7), line(c, W * .3, H * .66, W * .5, H * .74, 'Y', .7), line(c, W * .56, H * .5, W * .68, H * .72, 'o', .7)
    return c.h_line(1, W - 2, H - 1, 'K')


PLATE = {'gold': 'yY', 'red': 'rR', 'blue': 'bB', 'violet': 'pP', 'white': '*s'}


def plate(a='y', b='Y'):
    """a round plate in the floor, 2 x 2, walked on"""
    c = sheet(2, 2)
    for r, k in ((15.4, 'K'), (14, 'S'), (11.6, 'K'), (10.4, b), (7.4, a), (3, '*')):
        ellipse(c, 15.5, 15.5, r, r, k)
    return c


def node(a='y', b='Y'):
    """a pillar with a light in its head, 1 x 3"""
    c = sheet(1, 3)
    c.rect(3, 16, 12, 44, 'K').rect(4, 17, 11, 43, 'D').v_line(4, 17, 43, 'S').v_line(7, 17, 43, b).v_line(8, 17, 43, a)
    ellipse(c, 7.5, 9, 7.4, 8.4, 'K'), ellipse(c, 7.5, 9, 6.2, 7.2, b), ellipse(c, 7, 8, 4.2, 5, a), ellipse(c, 6, 6.4, 1.6, 2, '*')
    return c.rect(1, 42, 14, 47, 'K').rect(2, 43, 13, 46, 'S').h_line(2, 13, 43, 's')


def basket():
    """an iron basket of blue fire on a pole, 1 x 3"""
    c = sheet(1, 3)
    c.rect(6, 24, 9, 46, 'K').rect(7, 24, 8, 45, 'S').rect(3, 44, 12, 47, 'K').h_line(4, 11, 45, 'S')
    flame(c, 7.5, 16, 5.4, '*', 'b', 'B'), c.rect(6, 13, 9, 15, 'b')
    polygon(c, [(1, 15), (14, 15), (11, 25), (4, 25)], 'K')
    for x in (4, 7, 10):
        c.v_line(x, 17, 23, 'b')
    return c.h_line(1, 14, 15, 'S')


def sword(kind=0):
    """an old sword in the ground, point down, 1 x 2"""
    c = sheet(1, 2)
    lean = (0, 2, -2)[kind]
    at = lambda y: 7.5 + lean * (28 - y) / 20
    for y in range(12, 29):
        x = round(at(y))
        c.rect(x - 2, y, x + 2, y, 'K').rect(x - 1, y, x + 1, y, 's').dot(x + 1, y, 'S' if y % 5 else 'o')
    x = round(at(11))
    c.rect(x - 5, 9, x + 5, 12, 'K').rect(x - 4, 10, x + 4, 11, 'Y' if kind != 1 else 'S')
    x = round(at(5))
    c.rect(x - 1, 1, x + 2, 9, 'K').rect(x, 2, x + 1, 8, ('R', 'P', 'o')[kind]).rect(x - 1, 0, x + 2, 2, 'K').h_line(x, x + 1, 1, 'y')
    ellipse(c, 7.5, 29, 6, 2, 'K'), c.h_line(3, 11, 29, 'o')
    return c


def clock():
    """a clock that has stopped, 3 x 4"""
    c = sheet(3, 4)
    c.rect(10, 40, 37, 63, 'K').rect(11, 41, 36, 62, 'D').rect(6, 56, 41, 63, 'K').rect(7, 57, 40, 62, 'S').h_line(7, 40, 57, 's')
    ellipse(c, 23.5, 23, 23, 22.6, 'K'), ellipse(c, 23.5, 23, 21.6, 21.2, 'y'), ellipse(c, 23.5, 23, 18.6, 18.2, 'K'), ellipse(c, 23.5, 23, 17.4, 17, '*')
    for k in range(12):
        a = k * math.tau / 12
        x, y = 23.5 + math.cos(a) * 14, 23 + math.sin(a) * 13.6
        c.rect(round(x), round(y), round(x) + 1, round(y) + (1 if k % 3 == 0 else 0), 'K')
    line(c, 23.5, 23, 23.5, 12, 'K', 1), line(c, 23.5, 23, 31, 27, 'K', 1), ellipse(c, 23.5, 23, 2.4, 2.4, 'r')
    return line(c, 30, 8, 35, 20, 'S', .5)


def mast():
    """the mast on the roof of the tower, 3 x 6"""
    c = sheet(3, 6)
    c.rect(21, 4, 26, 84, 'K').rect(22, 5, 25, 84, 'Y').v_line(22, 5, 84, 'y')
    for y, r in ((20, 11), (38, 15), (56, 19)):
        ellipse(c, 23.5, y, r + 1.4, 5, 'K'), ellipse(c, 23.5, y, r, 3.8, 'y'), ellipse(c, 23.5, y - .6, r - 3, 1.8, 'K'), c.rect(22, y - 3, 25, y, 'Y')
    ellipse(c, 23.5, 5, 5, 5, 'K'), ellipse(c, 23.5, 5, 3.8, 3.8, 'b'), ellipse(c, 22, 4, 1.4, 1.4, '*')
    ellipse(c, 23.5, 86, 20, 9, 'K'), ellipse(c, 23.5, 85.4, 18.8, 7.8, 'D'), ellipse(c, 23.5, 83.6, 15, 5, 'S')
    return c.rect(21, 74, 26, 84, 'K').rect(22, 74, 25, 83, 'Y')


def chamber():
    """the mouth of the dragon chamber, 6 x 5: a dragon's head of grey rock with its jaws open; the way in is its throat"""
    c = sheet(6, 5)
    polygon(c, [(2, 78), (4, 40), (16, 20), (34, 12), (48, 10), (48, 78)], 'K'), polygon(c, [(4, 77), (6, 41), (17, 22), (35, 14), (48, 12), (48, 77)], 'S'), polygon(c, [(8, 60), (9, 42), (19, 24), (36, 16), (48, 14), (48, 26), (30, 32), (18, 46)], 's')
    line(c, 20, 22, 6, 2, 'K', 3), line(c, 20, 22, 7, 3, 'y', 1.7), line(c, 14, 14, 8, 5, '*', .6)
    polygon(c, [(20, 36), (32, 33), (30, 41), (23, 42)], 'K'), ellipse(c, 27, 38, 2.6, 2.4, 'r'), c.dot(27, 38, 'K')
    c.rect(42, 24, 45, 26, 'K')
    polygon(c, [(22, 79), (24, 54), (34, 48), (48, 47), (48, 79)], 'K')
    for x in (27, 34, 41):
        polygon(c, [(x - 3, 50), (x + 3, 48), (x, 58)], '*')
    polygon(c, [(23, 79), (27, 68), (30, 79)], '*')
    for y in (52, 62, 70):
        line(c, 7, y, 16, y - 4, 'D', .7)
    return mirror(c)


def claws():
    """the marks of claws in the ground, 2 x 1, walked on"""
    c = sheet(2, 1)
    for k in range(4):
        line(c, 4 + k * 7, 2 + k % 2, 1 + k * 7 + 2, 13, 'o', 1.1), line(c, 5 + k * 7, 2 + k % 2, 3 + k * 7 + 1, 12, 'K', .4)
    return c


def fall_up(w=5, h=6):
    """a fall that the wind blows back up, w x h; the dark way in behind its edge is the door"""
    c = sheet(w, h)
    W, H = w * 16, h * 16
    c.rect(0, 0, W - 1, H - 1, 'B')
    for x in range(W):
        for y in range(0, H):
            k, v = x % 16, (y + (x // 2 * 7) % 16) % 16
            c.dot(x, y, '*' if k in (3, 11) and v < 9 else 'b' if k in (2, 4, 10, 12) and v < 12 or k in (7, 14) and v > 5 else 'B')
    for k in range(9):                                                                                     # spray blown up over the lip
        x = 5 + k * (W - 10) / 8
        for v in range(12):
            c.dot(round(x + math.sin(v * .6 + k) * 2.4), 12 - v, '*' if v % 3 else 'b').dot(round(x + 1 + math.sin(v * .6 + k) * 2.4), 13 - v, 'b')
    for x in range(0, W):
        d = (x // 3) % 4
        c.rect(x, H - 8 - d, x, H - 1, '*' if (x // 2) % 3 else 'b')
    c.rect(W // 2 - 8, H - 34, W // 2 + 7, H - 1, 'K').rect(W // 2 - 6, H - 31, W // 2 + 5, H - 1, 'D')
    ellipse(c, W / 2 - .5, H - 32, 7.6, 6, 'K')
    for x in range(W // 2 - 8, W // 2 + 8, 5):
        c.v_line(x, H - 38, H - 20 - (x * 3) % 9, 'b')
    return c


ALL = lambda w, h: tuple((x, y) for x in range(w) for y in range(h))
THINGS = {'half of a gatehouse': (gate_tower, 0, {}), 'dragon\'s mouth': (dragon_mouth, 1, {}), 'emblem in the pavement': (emblem, 0, {'open_': ALL(5, 5)}), 'gatehouse with a door': (gate_tower, 0, {'door': (2, 5)}), 'stone lord who looks away': (lord, 2, {}), 'stone lord': (lambda: lord(False), 2, {}), 'empty base': (base, 0, {}),
          'ring of gold': (ring, 0, {'open_': ((1, 2),), 'door': (1, 1)}), 'tooth of rock': (tooth, 1, {}), 'great tooth of rock': (lambda: tooth(3, 5), 3, {}),
          **{'%s plate' % k: ((lambda v=v: plate(*v)), 0, {'open_': ALL(2, 2)}) for k, v in PLATE.items()}, **{'%s light on a pillar' % k: ((lambda v=v: node(*v)), 2, {}) for k, v in PLATE.items()},
          'blue fire in a basket': (basket, 2, {}), 'old sword': (sword, 1, {}), 'leaning sword': (lambda: sword(1), 1, {}), 'old black sword': (lambda: sword(2), 1, {}), 'clock that has stopped': (clock, 2, {}), 'mast': (mast, 4, {}),
          'dragon\'s jaws': (chamber, 2, {'door': (2, 4), 'open_': ()}), 'marks of claws': (claws, 0, {'open_': ((0, 0), (1, 0))}), 'fall that blows up': (fall_up, 0, {'door': (2, 5)})}


def put(s, *names):
    for n in names:
        draw, over, more = THINGS[n]
        s.thing(n, [Layer(draw(), 'gold')], over, on=True, **{k: v for k, v in more.items() if v != ()})


def dragon_wall(w=6, h=3):
    """a gate of black stone with a dragon drawn on it in one gold line, w x h"""
    c = sheet(w, h)
    W, H = w * 16, h * 16
    c.rect(0, 0, W - 1, H - 1, 'K').rect(1, 1, W - 2, 5, 'S').h_line(1, W - 2, 1, 's').rect(1, 7, W - 2, H - 2, 'D').rect(W // 2 - 1, 7, W // 2, H - 2, 'K')
    for x in (1, W - 7):
        c.rect(x, 7, x + 5, H - 2, 'S').v_line(x, 7, H - 2, 's')
    last = None
    for k in range(120):
        t = k / 119
        x, y = 12 + t * (W - 30), 28 + math.sin(t * 10) * (13 - t * 4)
        if last:
            line(c, *last, x, y, 'y', .9)
        last = (x, y)
    x, y = last
    line(c, x, y, x + 6, y - 3, 'y', .9), line(c, x + 2, y - 2, x + 5, y - 9, 'y', .7), line(c, x - 2, y - 2, x - 1, y - 9, 'y', .7), c.rect(round(x) + 1, round(y) - 2, round(x) + 2, round(y) - 1, 'r')
    return c


THINGS['wall with a dragon'] = (dragon_wall, 0, {})


def tower_top():
    """the top of a black tower that stands below the edge of the map, 6 x 4: roof, horns, gold, two lit windows"""
    c = sheet(6, 4)
    c.rect(22, 40, 73, 63, 'K').rect(23, 41, 72, 63, 'D')
    for y in (46, 54, 62):
        c.h_line(23, 72, y, 'K')
    for x in (30, 40):
        c.rect(x, 48, x + 5, 59, 'K').rect(x + 1, 49, x + 4, 58, 'f').v_line(x + 2, 49, 58, 'y')
    polygon(c, [(47.5, 8), (58, 14), (70, 32), (94, 42), (1, 42), (25, 32), (37, 14)], 'K'), polygon(c, [(47.5, 11), (56, 16), (68, 33), (88, 40), (7, 40), (27, 33), (39, 16)], 'p')
    for x in range(14, 48, 8):
        line(c, 47.5 - (47.5 - x) * .3, 15, x, 39, 'P', .7)
    c.rect(1, 40, 94, 43, 'K').h_line(2, 93, 41, 'y').h_line(2, 93, 42, 'Y')
    c.rect(46, 0, 49, 10, 'K').rect(47, 1, 48, 10, 'y')
    for k in range(12):
        x = 12 - k * .7 + max(0, k - 5) * 1.5
        c.rect(round(x) - 1, 39 - k, round(x) + 1, 40 - k, 'K').dot(round(x), 39 - k, 'y')
    return mirror(c)


THINGS['top of a black tower'] = (tower_top, 4, {})
