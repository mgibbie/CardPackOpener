"""The castles of RANSEI and what stands round them: keeps of several storeys, gatehouses, walls with a cap of tiles, banners. Every keep is put together from
the same parts (storey, eaves, gable, stone foot), seen from the south, both halves alike; what makes each kingdom's own is its bank, its storeys and its dress.

All in one bank of fifteen colours, in the order of the houses (hisui_houses.HOUSE), so that a house may be drawn in it as well:
1 outline; 2-5 the roof, light to deep; 6-8 the wall, light to its shade; 9-11 gold or timber, light to dark; 12 lit window, 13 dark window; 14 the kingdom's cloth; 15 stone"""
import math

import hisui_houses as houses
from build import Layer
from canvas import Canvas
from grounds import SIDES
from hisui_houses import HOUSE
from hisui_inside import ellipse, line

WHITE = '241f30 94a4c8 5c6c98 3c4874 282f54 fffcf4 e4e4ec a4a8c0 f8dc70 d8a038 8c5c2c fce8a4 3c3c5c d03c38 c8c4c8'.split()      # AURORA: white walls, blue-black tiles, gold
SLATE = ('282430 a0b4d4 6c84b0 48608c 304468' + houses.WALLS + 'd03c38 a49c96').split()                                            # its houses
STRAW = ('302428 f8e8a8 dcc074 b09450 7c643c' + houses.WALLS + 'd03c38 a49c96').split()

BARN = ('302428 f8e8a8 dcc074 b09450 7c643c f0846c d05848 983848 d8a878 a87850 6c4838 fff4d0 503040 5484c4 a49c96').split()     # red boards under straw
BURNT = ('201c24 5c5458 443c44 342c34 28222c a89c98 847878 5c5458 786460 584850 3c3038 f0e0b8 342c34 d85028 8c8484').split()     # what the fire left

RED = ('302428 f0846c d84838 b03038 782438 f4e0c0 e0c8a0 b89c78 dca870 b07848 704830 fce8b0 c89c5c d84838 a49c96').split()     # red posts, pale planks


def eaves(c, cx, top, low, y0, y1, lift=5, ridge=False):
    """A roof from the half width `top` to the half width `low`, its sides hollow, its corners turned up; gold ends along its lower edge"""
    high = y1 - y0
    for y in range(y0 - lift - 1, y1 + 1):
        for x in range(cx - low - 1, cx + low + 1):
            u = abs(x + .5 - cx)
            up = lift * max(0, (u - low * .5) / (low * .5)) ** 2.2
            t = (y + up - y0) / high
            if not 0 <= t <= 1.001:
                continue
            half = top + (low - top) * t ** 1.7
            if u > half:
                continue
            e = (1 - t) * high                                            # how far above the lower edge
            k = int(x if x < cx else 2 * cx - 1 - x) % 8
            n = int(y + up - y0) % 6
            i = 'K' if u > half - 1.1 or e < .9 else 't' if e < 2 else 'T' if e < 3 and k in (1, 2, 5, 6) else 'Q' if e < 4 else 'r' if u > half - 2.4 else \
                'Q' if k in (0, 4) else 'q' if k in (3, 7) or n == 5 else 'r' if k in (1, 5) and n < 4 else 'R'
            c.dot(x, y, i)
    if ridge:
        c.box(cx - top - 2, y0 - 3, cx + top + 1, y0 + 2, 'K', 'R').h_line(cx - top - 1, cx + top, y0 - 2, 'r').h_line(cx - top - 1, cx + top, y0 + 1, 'T').h_line(cx - top - 1, cx + top, y0, 't')
    return c


def shade_under(c, cx, half, y):
    return c.h_line(cx - half, cx + half - 1, y, 'K').h_line(cx - half, cx + half - 1, y + 1, 'v').h_line(cx - half, cx + half - 1, y + 2, 'v')


def storey(c, cx, half, y0, y1, windows=(), band=True):
    """a storey of plaster with a beam of gold at its foot; windows: [(distance from the middle, half width, lit)], put on both sides"""
    c.rect(cx - half, y0, cx + half - 1, y1, 'w')
    shade_under(c, cx, half, y0)
    c.v_line(cx - half, y0, y1, 'K').v_line(cx + half - 1, y0, y1, 'K').rect(cx - half + 1, y0 + 1, cx - half + 2, y1, 'W').rect(cx + half - 3, y0 + 1, cx + half - 2, y1, 'W')
    if band:
        c.h_line(cx - half + 1, cx + half - 2, y1 - 3, 'K').h_line(cx - half + 1, cx + half - 2, y1 - 2, 't').h_line(cx - half + 1, cx + half - 2, y1 - 1, 'T').h_line(cx - half, cx + half - 1, y1, 'K')
    low = y1 - (5 if band else 2)
    for d, h, lit in windows:
        for m in {cx + d, cx - d}:
            c.box(m - h - 1, y0 + 4, m + h, low, 'K', 'g' if lit else 'G')
            for x in range(m - h + 1, m + h - 1, 3):
                c.v_line(x, y0 + 5, low - 1, 'u' if lit else 'W')
            c.h_line(m - h - 1, m + h, low + 1, 'W')
    return c


def gable(c, cx, half, y0, y1, face='w', crest=True):
    """the pointed gable on the front of a roof: two bent boards with gold, plaster between them, a crest"""
    high = y1 - y0
    for y in range(y0, y1 + 1):
        t = (y - y0) / high
        w = half * (t * .55 + t ** 2.2 * .45) + 1
        for x in range(math.floor(cx - w), math.ceil(cx + w)):
            d = w - abs(x + .5 - cx)
            i = 'K' if d < 1.1 else 'r' if d < 2.2 else 'R' if d < 4 else 'K' if d < 5 else 't' if d < 6.2 else 'T' if d < 7 else 'K' if d < 7.8 else face
            c.dot(x, y, i)
    if crest and half > 13:
        m = y1 - high // 3
        ellipse(c, cx - .5, m, 4, 4, 'K'), ellipse(c, cx - .5, m, 3, 3, 't'), ellipse(c, cx - .5, m, 1.4, 1.4, 'c')
    return c.rect(cx - 2, y0 - 4, cx + 1, y0 + 2, 'K').rect(cx - 1, y0 - 3, cx, y0 + 1, 't')


FISH = ['   KK ', '  KttK', ' KttK ', 'KttTK ', 'KtTTK ', 'KtTTTK', ' KTTTK', ' KKKKK']


def fish(c, x, y):
    """the two golden fish on a ridge, their tails up"""
    return c.art(x, y, FISH).art(2 * (c.w // 2) - x - 6, y, FISH, flip=True)


def stones(x, y):
    """a wall of fitted stones, 16 x 16"""
    rows = ('vWWWWWWvWWWWWWWW', 'vWsssssvWsssssss', 'vWsssssvWsssssss', 'vsssssvvssssssvv', 'vvvvvvvvvvvvvvvv', 'WWWvWWWWWWWWvWWW', 'sssvWsssssssvWss', 'sssvWsssssssvWss', 'ssvvsssssssvvsss', 'vvvvvvvvvvvvvvvv',
            'WWWWWWvWWWWWvWWW', 'sssssWvWssssvWss', 'sssssvvWsssvvWss', 'sssssvvsssssvsss', 'vvvvvvvvvvvvvvvv', 'sssvssssssssvsss')
    return rows[y % 16][x % 16]


def foot(c, cx, half, spread, y0, y1):
    """the stone foot of a castle: it widens towards the ground in a bow"""
    for y in range(y0, y1 + 1):
        w = half + round(spread * ((y - y0) / (y1 - y0)) ** 1.6)
        for x in range(cx - w, cx + w):
            q = x if x < cx else 2 * cx - 1 - x
            c.dot(x, y, 'K' if x in (cx - w, cx + w - 1) or y == y1 else stones(q, y - y0))
    return c.h_line(cx - half, cx + half - 1, y0, 'K')


def portal(c, cx, y0, y1, half=12):
    """the great door: red leaves with gold nails between two posts"""
    c.rect(cx - half - 3, y0, cx + half + 2, y1, 'K').rect(cx - half - 2, y0 + 1, cx + half + 1, y0 + 3, 't').h_line(cx - half - 2, cx + half + 1, y0 + 3, 'T')
    for x in (cx - half - 2, cx + half):
        c.rect(x, y0 + 4, x + 1, y1, 'u').v_line(x, y0 + 4, y1, 'T')
    c.rect(cx - half, y0 + 5, cx + half - 1, y1, 'c').v_line(cx - 1, y0 + 5, y1, 'K').v_line(cx, y0 + 5, y1, 'K')
    for y in range(y0 + 8, y1 - 1, 6):
        for x in range(3, half - 1, 4):
            c.rect(cx - x - 1, y, cx - x, y + 1, 't').rect(cx + x - 1, y, cx + x, y + 1, 't')
    return c.rect(cx - 4, y1 - 11, cx - 3, y1 - 8, 't').rect(cx + 2, y1 - 11, cx + 3, y1 - 8, 't')


def both(c):
    c.px[:, c.w // 2:] = c.px[:, :c.w // 2][:, ::-1]
    return c


def aurora():
    """AURORA's castle: three white storeys under blue-black roofs with gold, 11 x 11, the door in the middle"""
    c = Canvas(176, 176, HOUSE)
    m = 88
    foot(c, m, 72, 13, 140, 175)
    storey(c, m, 70, 120, 141, ((30, 6, 0), (54, 6, 0)))
    eaves(c, m, 50, 86, 94, 121)
    storey(c, m, 50, 80, 97, ((38, 5, 1),))
    gable(c, m, 34, 84, 114)
    eaves(c, m, 32, 66, 56, 81)
    storey(c, m, 32, 42, 59, ((8, 5, 1), (23, 4, 1)))
    for s_ in (-1, 1):
        gable(c, m + s_ * 37, 15, 60, 76, crest=False)
    eaves(c, m, 20, 48, 12, 43, ridge=True)
    gable(c, m, 20, 18, 38)
    fish(c, m - 24, 3)
    portal(c, m, 136, 175, 13)
    return both(c)


def wing():
    """the inner hall, 7 x 6: one broad roof with a gable over the door"""
    c = Canvas(112, 96, HOUSE)
    foot(c, 56, 46, 5, 78, 95)
    storey(c, 56, 46, 44, 79, ((26, 6, 1), (40, 4, 1)))
    eaves(c, 56, 34, 56, 8, 45, 5, ridge=True)
    gable(c, 56, 24, 10, 38)
    portal(c, 56, 60, 95, 12)
    return both(c)


def turret():
    """a corner tower of the wall, 3 x 5"""
    c = Canvas(48, 80, HOUSE)
    foot(c, 24, 18, 4, 58, 79)
    storey(c, 24, 17, 40, 59, ((0, 6, 1),))
    eaves(c, 24, 10, 24, 10, 41, 4, ridge=True)
    return both(c)


def gatehouse():
    """a gate with a storey over it, 7 x 5: three tiles of way between two stone feet"""
    c = Canvas(112, 80, HOUSE)
    for x in (16, 96):
        foot(c, x, 13, 2, 46, 79)
    c.rect(31, 42, 80, 51, 'K').rect(32, 43, 79, 45, 't').rect(32, 46, 79, 49, 'T')
    storey(c, 56, 50, 28, 46, ((12, 6, 1), (36, 6, 0)))
    eaves(c, 56, 38, 56, 6, 29, 4, ridge=True)
    gable(c, 56, 15, 5, 22)
    return both(c)


def leaves(w=3):
    """the leaves of a gate that is shut, w x 2"""
    c = Canvas(w * 16, 32, HOUSE)
    e = w * 16
    c.rect(0, 0, e - 1, 31, 'K').rect(0, 1, e - 1, 30, 'c').rect(0, 6, e - 1, 10, 'K').rect(0, 7, e - 1, 8, 't').h_line(0, e - 1, 9, 'T').rect(0, 20, e - 1, 24, 'K').rect(0, 21, e - 1, 22, 't').h_line(0, e - 1, 23, 'T')
    for x in range(7, e, 8):
        c.v_line(x, 1, 30, 'K')
    return c


def rampart(near):
    """`H`, a white wall with a cap of tiles. A run from W to E is two rows thick in the plan (cap above, foot below), one from N to S one column"""
    n, e, s, w = (bool(near & b) for b in (1, 2, 4, 8))
    c = Canvas(16, 16, HOUSE)
    if not (e or w):                                                       # seen along its length: the ridge and both slopes
        for y in range(16):
            for x, i in enumerate('KrRqKtTKRqQK'):
                c.dot(2 + x, y, 'Q' if y % 4 == 3 and i in 'rRq' else i)
        if not s:
            c.rect(3, 9, 12, 14, 'w').h_line(2, 13, 8, 'K').rect(3, 12, 12, 14, 's').v_line(2, 9, 15, 'K').v_line(13, 9, 15, 'K').h_line(2, 13, 15, 'K')
        if not n:
            c.h_line(2, 13, 0, 'K')
        return c
    a, b = 0 if w else 2, 15 if e else 13
    if not n:
        for y in range(1, 11):
            for x in range(a, b + 1):
                k = x % 4
                c.dot(x, y, 'K' if y in (1, 4, 10) else 'r' if y == 2 else 't' if y == 3 else 'T' if y == 9 and k in (1, 2) else 'q' if k == 3 else 'Q' if k == 0 else 'r' if y < 7 and k == 1 else 'R')
        if s:
            c.rect(a, 11, b, 15, 'w').h_line(a, b, 11, 'v')
        else:
            c.rect(a, 11, b, 14, 'w').h_line(a, b, 11, 'v').h_line(a, b, 15, 'K')
    else:
        c.rect(a, 0, b, 15, 'w')
        if not s:
            c.h_line(a, b, 7, 'v').rect(a, 8, b, 15, 's').h_line(a, b, 8, 'K').h_line(a, b, 11, 'v').h_line(a, b, 15, 'K')
            for x in range(a, b + 1):
                if x % 8 == 3:
                    c.v_line(x, 9, 10, 'v')
                if x % 8 == 7:
                    c.v_line(x, 12, 14, 'v')
            c.box(6, 2, 9, 5, 'v', 'G')
    for on, x in ((w, a), (e, b)):
        if not on:
            c.v_line(x, 1 if not n else 0, 15, 'K')
    return c


def put_rampart(s, c='H', ground='lawn', name='white wall under tiles', bank='castle', draw=rampart):
    s.letters[c] = {'name': name, 'solid': True, 'mask': {k: s.ground_tile([Layer(draw(v), bank)], 0, ground) for k, v in SIDES.items()}}


def standard(cloth='c', long=3):
    """the kingdom's banner on a tall pole, 1 x long"""
    h = long * 16
    c = Canvas(16, h, HOUSE)
    c.rect(2, 1, 4, h - 2, 'K').v_line(3, 2, h - 3, 't').rect(2, 0, 4, 2, 't').h_line(1, 5, h - 1, 'K').h_line(4, 14, 3, 'K').h_line(5, 14, 4, 't')
    for y in range(5, h - 14):
        b = 14 - (y % 12 > 7)
        c.rect(5, y, b, y, cloth).dot(b + 1, y, 'K').dot(5, y, 'u')
    c.h_line(5, 14, h - 14, 'K').h_line(5, 13, 7, 'w').h_line(5, 13, h - 17, 'w')
    m = (h - 8) // 2
    ellipse(c, 9.5, m, 3.4, 3.4, 'w'), ellipse(c, 9.5, m, 2, 2, 't')
    return c


def well():
    """a well of stone under a little roof, 2 x 3"""
    c = Canvas(32, 48, HOUSE)
    for x in (5, 24):
        c.rect(x, 14, x + 2, 36, 'K').v_line(x + 1, 15, 35, 't')
    ellipse(c, 15.5, 37, 14, 9.5, 'K'), ellipse(c, 15.5, 36.5, 13, 8.5, 's'), ellipse(c, 15.5, 34, 11, 5.5, 'W'), ellipse(c, 15.5, 34, 9.5, 4.5, 'K'), ellipse(c, 15.5, 35, 8, 3, 'G')
    for x in (6, 12, 19, 25):
        c.v_line(x, 41 if 8 < x < 23 else 39, 44 if 8 < x < 23 else 42, 'v')
    for x in (5, 24):
        c.rect(x, 14, x + 2, 32, 'K').v_line(x + 1, 15, 31, 't')
    c.v_line(15, 16, 27, 'K').box(12, 25, 18, 30, 'K', 'T').h_line(13, 17, 26, 't')
    eaves(c, 16, 9, 16, 3, 14, 2, ridge=True)
    return both(c) if False else c


def upturned():
    """a rowing boat on its face, keel up, on two logs, 3 x 2"""
    c = Canvas(48, 32, HOUSE)
    for x in range(1, 47):
        u = abs(x - 23.5) / 23.5
        top, low = round(6 + 14 * u ** 2.6), round(25 - 3 * u ** 2)
        for y in range(top, low + 1):
            k = (y - top) * 5 // max(1, low - top + 1)
            edge = y in (top, low) or x in (1, 46)
            c.dot(x, y, 'K' if edge else 'K' if k and (y - top - 1) * 5 // max(1, low - top + 1) < k and k % 2 == 0 else 't' if k < 1 else 'T' if k < 3 else 'u')
    c.h_line(9, 38, 5, 'K').h_line(10, 37, 6, 't').h_line(9, 38, 7, 'K')
    for x in (10, 34):
        c.rect(x, 25, x + 4, 29, 'K').rect(x + 1, 26, x + 3, 28, 'u')
    return c


def armour():
    """a scarecrow in a lord's armour, 2 x 3: a helmet with gold horns on a head of straw, plates laced in blue, arms out on a pole"""
    c = Canvas(32, 48, HOUSE)
    c.rect(14, 30, 17, 46, 'K').rect(15, 30, 16, 45, 't').box(1, 20, 30, 23, 'K', 't').h_line(2, 29, 22, 'T')
    for x in (1, 26):
        c.box(x, 18, x + 4, 26, 'K', 'r').v_line(x + 2, 19, 25, 'Q')
    for y in range(17, 36):
        h = 7 + (y > 28) * 2 - (y < 20)
        c.h_line(16 - h, 15 + h, y, 'K').h_line(17 - h, 14 + h, y, 'K' if (y - 17) % 4 == 3 else 'c' if (y - 17) % 4 == 2 else 'v' if (y - 17) % 4 == 1 else 'W')
    for x in (5, 22):
        c.box(x, 16, x + 4, 25, 'K', 'W').h_line(x + 1, x + 3, 19, 'c').h_line(x + 1, x + 3, 22, 'c')
    ellipse(c, 15.5, 11, 6, 6, 'K'), ellipse(c, 15.5, 11, 5, 5, 'r')
    c.rect(13, 11, 14, 12, 'K').rect(17, 11, 18, 12, 'K').rect(9, 4, 22, 8, 'K').rect(10, 5, 21, 7, 'c').h_line(8, 23, 9, 'K')
    for k in range(5):
        c.rect(12 - k, 3 - min(k, 3), 13 - k, 4 - min(k, 3), 'g').rect(18 + k, 3 - min(k, 3), 19 + k, 4 - min(k, 3), 'g')
    return c


SMALL = {'upturned boat': (upturned, 0), 'banner': (standard, 2), 'low banner': (lambda: standard(long=2), 1), 'gate leaves': (leaves, 1), 'well': (well, 1)}


def put(s, *names, bank='castle'):
    for n in names:
        f, over = SMALL[n]
        s.thing(n, [Layer(f(), bank)], over, on=True)


def put_castle(s, draw=aurora, name='castle', bank='castle', over=8, on='sand'):
    c = draw()
    s.thing(name, [Layer(c, bank)], over, door=(c.w // 32, c.h // 16 - 1), grounds=(on,), on=False)


def put_gatehouse(s, draw=gatehouse, name='gatehouse', bank='castle', on='sand'):
    """one walks through its three middle columns, under the storey"""
    s.thing(name, [Layer(draw(), bank)], 3, open_=[(x, y) for x in (2, 3, 4) for y in (3, 4)], grounds=(on,), on=False)


def put_hall(s, draw=wing, name='inner hall', bank='castle', on='sand'):
    c = draw()
    s.thing(name, [Layer(c, bank)], 3, door=(c.w // 32, c.h // 16 - 1), grounds=(on,), on=False)
