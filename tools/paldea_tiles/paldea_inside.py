"""PALDEA's rooms: walls of white plaster with a band of painted tiles, floors of fired clay (or boards, or the lab's grey), and the furniture that stands in
them. The machinery is tools/hisui_tiles/hisui_inside.py and tools/kalos_tiles/halls.py; four palettes are shared (wood, cloth, glass, glow), `home` is the room's."""
import math

from hisui_inside import (Inside, ball, boards, books, bricks, crate, dark, drawers, ellipse, flame, lamp, line, paper, plant, polygon, pot, sheet, stairs,
                          stool, top)

CLAY = 'K 38282c p fffaf0 P f4ead8 q dccdb8 D 5c94d4 d 345c9c e 283c64 F f0b888 f e09c68 l c07c4c m d8584c M b03c3c n 842c34 h f4d488 y f4c850'
STONE = 'K 302c38 p f8f4ec P e8e0d4 q ccc0b4 D a86c48 d 84503c e 5c3430 F f4f0ec f e4dedc l c8c0c4 m b43c4c M 8c2c40 n 64202f h f4d488 y f4c850'
STEEL = 'K 282c38 p dce4ec P c8d4e0 q a8b4c4 D 7c8ca4 d 5c6c88 e 404c68 F c4ccd4 f b4bcc8 l 98a0b0 m 5c94d4 M 3c6ca8 n 2c4878 h e8f0f8 y f4c850'


class Room(Inside):
    def __init__(self, name, palettes, high=2, without=()):
        super().__init__(name, palettes, high, without)
        self.name = 'gTileset_PaldeaIn' + name


def painted(x, y):
    """one painted tile, 8 x 8: a blue star in a white field with a yellow heart"""
    u, v = x % 8, y % 8
    a, b = abs(u - 3.5), abs(v - 3.5)
    return 'e' if 7 in (u, v) else 'y' if a + b < 1.5 else 'D' if a + b < 3.5 and min(a, b) < 1.5 else 'd' if a + b > 6 else 'p'


def room(name, colours=CLAY, floor='tiles', dado='painted', more=None, without=()):
    """an empty set: one wall `W`, one floor `.`, half a wall `i` over `j`, a rug `m`"""
    s = Room(name, {'home': colours, **(more or {})}, 2, without)
    plain = lambda x, y, near=False: 'q' if near else 'P' if (x * 5 + y * 3) % 23 == 0 else 'p'
    head = lambda x, y: 'K' if y == 0 else 'q' if y in (1, 5) else 'p' if y < 5 else 'K' if y == 6 else plain(x, y, y < 9)
    band = {'painted': lambda x, y: painted(x, y), 'wood': lambda x, y: 'e' if x % 8 == 7 else 'D' if x % 8 == 0 or y == 8 else 'd', 'steel': lambda x, y: 'e' if x == 15 else 'D' if y == 8 else 'd'}[dado]
    low = lambda x, y: 'K' if y in (7, 15) else 'q' if y == 6 else band(x, y) if y > 7 else plain(x, y)
    s.wall('room', 'W', 'white wall with a band of painted tiles' if dado == 'painted' else 'light wall', 'home', head, plain, low)
    ground = {'tiles': bricks('F', 'f', 'f', 'l', 16, 16), 'boards': boards('F', 'f', 'l'), 'slabs': lambda x, y: 'l' if x == 15 or y == 15 else 'F' if x == 0 or y == 0 else 'f'}[floor]
    s.floor('room', '.', {'tiles': 'fired clay', 'boards': 'boards', 'slabs': 'slabs'}[floor], 'home', ground, dark('Ff fl'), 'm')
    s.inner_wall('i', 'j', 'half a wall', 'home', lambda x, y: 'K' if x in (2, 13) else 'p' if x == 3 else 'P' if 3 < x < 12 else 'q' if x == 12 else ground(x, y),
                 lambda x, y: 'K' if x in (2, 13) or y == 0 else ground(x, y) if x < 2 or x > 13 else 'q' if y == 3 or x == 12 else 'p',
                 lambda x, y: 'l' if (x < 2 or x > 13) and y > 11 else ground(x, y) if x < 2 or x > 13 else 'K' if x in (2, 13) or y in (8, 13) else 'l' if y > 13 else 'd' if y > 8 else 'q' if x == 12 else 'p')

    def rug(x, y, d):
        return 'n' if d == 0 else 'h' if d in (1, 4) else 'M' if d in (2, 3) else 'h' if (x % 16, y % 16) in ((7, 6), (6, 7), (8, 7), (7, 8)) else 'M' if (x % 16, y % 16) == (7, 7) or (x + y) % 16 == 15 else 'm'
    s.rug('m', 'carpet', 'home', rug)
    return s


def end(s):
    s.mat('cloth', 'K', 's', 'r', 's', 'room', wide=(2, 3))
    s.table['border'] = [[1, 1], [1, 1]]
    return s


# ---- walls -------------------------------------------------------------------------------------------------------------------------------

def window(w=2, sea=True):
    """a window with blue shutters laid back; outside the sea, or hills"""
    c = sheet(w, 2, 'glass')
    e = w * 16 - 1
    c.box(6, 8, e - 6, 23, 'K', 'w').rect(8, 10, e - 8, 21, 'a').rect(8, 16, e - 8, 21, 'b' if sea else 'g').h_line(8, e - 8, 16, 'A' if sea else 'G')
    c.rect(10, 11, 13, 12, '*').h_line(e - 14, e - 11, 18, '*' if sea else 'G')
    for x in range(w * 8 - 1, w * 8 + 1):
        c.v_line(x, 9, 22, 'w' if x < w * 8 else 'v')
    for x in (0, e - 5):
        c.box(x, 8, x + 5, 23, 'K', 'b')
        for y in range(10, 22, 2):
            c.h_line(x + 1, x + 4, y, 'B')
    return c.h_line(4, e - 4, 24, 'K').h_line(4, e - 4, 25, 'w').h_line(4, e - 4, 26, 'K')


def picture(kind='sea'):
    """a framed picture, 1 x 2"""
    c = sheet(1, 2, 'glass')
    c.box(1, 9, 14, 21, 'K', 'Y').rect(3, 11, 12, 19, 'a')
    if kind == 'sea':
        c.rect(3, 15, 12, 19, 'b').h_line(5, 8, 17, 'A').rect(8, 12, 9, 14, 'w').dot(10, 14, 'w')
    else:
        c.rect(3, 17, 12, 19, 'g').rect(5, 14, 7, 17, 'r').rect(9, 13, 10, 17, 'y')
    return c


def crater_map():
    """a map of the great crater, pins and threads, 3 x 2"""
    c = sheet(3, 2, 'wood')
    c.box(1, 7, 46, 28, 'K', 'w').h_line(2, 45, 8, '*')
    ellipse(c, 23.5, 17.5, 15, 8, 'I'), ellipse(c, 23.5, 17.5, 9, 5, 'K'), ellipse(c, 23.5, 17.5, 8, 4, 'T'), ellipse(c, 23.5, 18, 5, 2.4, 'u')
    for a, b, d, f in ((9, 11, 23, 17), (38, 24, 24, 18), (37, 11, 24, 17)):
        line(c, a, b, d, f, .4, 'r'), c.rect(a - 1, b - 1, a, b, 'r')
    return paper(c, 3, 21, 7, 6)


def board():
    """the meals of the day in chalk, 2 x 2"""
    c = sheet(2, 2, 'glow')
    c.box(2, 7, 29, 27, 'K', 'c').rect(4, 9, 27, 25, 'i').h_line(4, 27, 9, 'k')
    for y, n in ((12, 14), (15, 18), (18, 10), (21, 16)):
        c.h_line(6, 6 + n, y, 'B').h_line(24, 26, y, 'B')
    return c


def net():
    """a fishing net hung along the wall, glass floats in it, 4 x 2"""
    c = sheet(4, 2, 'wood')
    for x in range(64):
        low = 15 + round(9 * math.sin(x / 64 * math.pi)) + (x % 16 > 8)
        for y in range(7, low):
            if (x + y) % 6 == 0 or (x - y) % 6 == 0:
                c.dot(x, y, 'v')
        c.dot(x, 7, 'K').dot(x, 8, 'H').dot(x, low, 'T')
    for x, y, t in ((14, 16, 'cC'), (32, 21, 'rR'), (48, 16, 'cC')):
        ellipse(c, x, y, 3.4, 3.4, 'K'), ellipse(c, x, y, 2.4, 2.4, t[0]), c.dot(x - 1, y - 1, '*')
    return c


def screen():
    """the dead screen of the lighthouse: as wide as the wall, 8 x 2; a child's drawing stuck to its frame"""
    c = sheet(8, 2, 'glow')
    c.box(0, 2, 127, 29, 'K', 'i').rect(1, 3, 126, 4, 'I').box(4, 6, 123, 26, 'K', 'k')
    for x in range(5, 123):
        for y in range(7, 26):
            if (x + y * 2) % 34 in (0, 1, 2, 8):
                c.dot(x, y, 'i')
    for x in (43, 84):
        c.v_line(x, 6, 26, 'K')
    line(c, 90, 7, 98, 14, .3, 'j'), line(c, 98, 14, 94, 20, .3, 'j'), line(c, 98, 14, 108, 17, .3, 'j')      # a crack
    c.box(12, 14, 24, 27, 'K', 'B').rect(15, 20, 17, 24, '4').rect(19, 21, 21, 24, 'c').dot(16, 18, '2').dot(20, 19, '2').h_line(14, 22, 25, 'I')
    return c


def shelf(w=2, seed=1, things=False):
    """a tall case full of books, w x 3"""
    c = sheet(w, 3, 'cloth')
    e = w * 16 - 1
    c.box(0, 1, e, 46, 'K', 'O').h_line(1, e - 1, 2, 'o')
    for k, y in enumerate((15, 29, 43)):
        c.rect(2, y - 11, e - 2, y, 'K')
        books(c, 3, e - 3, y - 1, 9, seed + k * 7, ('rR', 'bB', 'gG', 'sS', 'wv'), 'K', gold='s')
        c.h_line(1, e - 1, y + 1, 'o')
    if things:
        c.rect(4, 20, 12, 28, 'K').rect(5, 24, 10, 28, 'b').rect(6, 21, 9, 23, 'w')
    return c


# ---- furniture ---------------------------------------------------------------------------------------------------------------------------

def table(w=3, laid='meal'):
    """a table on legs, w x 2, with a blue cloth down its middle"""
    c = top(sheet(w, 2, 'wood'), 0, 2, w * 16 - 1, 29, 5, 5)
    e = w * 16 - 1
    c.rect(4, 3, e - 4, 17, 'w').h_line(4, e - 4, 17, 'v').h_line(4, e - 4, 5, 'c').h_line(4, e - 4, 15, 'c')
    if laid == 'meal':
        for x in (7, e - 15):
            ellipse(c, x + 4, 10, 5, 3.6, 'K'), ellipse(c, x + 4, 10, 4, 2.7, '*'), ellipse(c, x + 4, 10, 2.5, 1.6, 'r' if x < 10 else 'y')
        c.box(w * 8 - 3, 5, w * 8 + 2, 12, 'K', 'y').h_line(w * 8 - 2, w * 8 + 1, 6, 'I')
    elif laid == 'books':
        paper(c, 6, 6, 11, 8), c.box(22, 6, 32, 12, 'K', 'r').h_line(23, 31, 7, 'I').box(35, 8, 41, 13, 'K', 'c')
    return c


def chair(back=True):
    """a chair seen from behind or from the front, 1 x 1"""
    c = sheet(1, 1, 'wood')
    c.box(3, 6, 12, 11, 'K', 'y' if not back else 'H').h_line(4, 11, 7, 'I').rect(3, 12, 4, 15, 'K').rect(11, 12, 12, 15, 'K')
    return c.box(3, 0, 12, 6, 'K', 'T').h_line(4, 11, 1, 'H').v_line(6, 1, 5, 't').v_line(9, 1, 5, 't')


def round_table():
    c = sheet(2, 2, 'wood')
    ellipse(c, 15.5, 12, 14.5, 9, 'K'), ellipse(c, 15.5, 12, 13.5, 8, '*'), ellipse(c, 15.5, 11.4, 12, 6.8, 'w')
    c.rect(14, 21, 17, 27, 'K').rect(15, 21, 16, 27, 't').h_line(9, 22, 28, 'K').h_line(10, 21, 29, 'K')
    for x, y in ((8, 9), (19, 12)):
        ellipse(c, x + 2, y + 2, 3.6, 2.8, 'K'), ellipse(c, x + 2, y + 2, 2.6, 1.9, '*'), c.rect(x + 1, y + 1, x + 3, y + 2, 'u')
    return c


def kitchen():
    """a run of kitchen, 4 x 3: shelf with plates above, a sink, a stove of painted tiles"""
    c = sheet(4, 3, 'glass')
    c.box(0, 22, 63, 46, 'K', 'w').rect(1, 23, 62, 29, '*').h_line(1, 62, 30, 'v').h_line(1, 62, 45, 'v')
    for x in range(2, 62, 8):                                            # the front of painted tiles
        for y in (32, 39):
            c.rect(x, y, x + 6, y + 5, '*').dot(x + 3, y + 2, 'b').h_line(x + 2, x + 4, y + 3, 'b').dot(x + 3, y + 4, 'b').dot(x, y, 'B').dot(x + 6, y, 'B').dot(x, y + 5, 'B').dot(x + 6, y + 5, 'B')
    c.box(6, 24, 20, 28, 'K', 'A').h_line(7, 19, 25, 'b').rect(12, 19, 13, 24, 'K').h_line(12, 15, 19, 'K')
    c.box(36, 24, 60, 28, 'K', 'K')
    for x in (42, 54):
        ellipse(c, x, 26, 4, 1.6, 'r'), ellipse(c, x, 20, 5.5, 4.5, 'K'), ellipse(c, x, 20, 4.5, 3.5, 'Y' if x < 50 else 'b'), c.h_line(x - 4, x + 4, 17, 'K')
    c.box(2, 9, 30, 11, 'K', 'Y')
    for x, t in ((4, '*'), (11, 'r'), (18, '*'), (25, 'b')):
        ellipse(c, x + 1, 6, 2.8, 3, 'K'), ellipse(c, x + 1, 6, 1.8, 2, t)
    return c


def bed(quilt='bB'):
    """a wooden bed, 2 x 3"""
    c = sheet(2, 3, 'cloth')
    c.box(1, 2, 30, 46, 'K', 'O').rect(2, 3, 29, 6, 'o').rect(3, 8, 28, 42, '*').box(6, 9, 25, 17, 'v', '*').h_line(7, 24, 16, 'w')
    c.rect(3, 20, 28, 42, quilt[0]).h_line(3, 28, 20, '*').h_line(3, 28, 21, 'w').h_line(3, 28, 42, quilt[1]).v_line(28, 22, 42, quilt[1])
    for y in range(25, 42, 6):
        for x in range(6, 28, 6):
            c.dot(x, y, '*').dot(x + 1, y, quilt[1])
    return c


def sofa(w=3, tone='rR'):
    c = sheet(w, 2, 'cloth')
    e = w * 16 - 1
    c.box(0, 4, e, 29, 'K', tone[0]).rect(1, 5, e - 1, 6, 'o' if tone == 'rR' else '*').rect(1, 24, e - 1, 28, tone[1]).h_line(5, e - 5, 15, 'K').rect(5, 16, e - 5, 22, tone[0]).h_line(5, e - 5, 16, '*')
    for x in (0, e - 5):
        c.box(x, 9, x + 5, 28, 'K', tone[0]).h_line(x + 1, x + 4, 10, '*').v_line(x + 4, 11, 27, tone[1])
    for x in range(16, e - 8, 16):
        c.v_line(x, 6, 23, tone[1])
    return c


def desk(kind='phone'):
    """a desk at the wall, 3 x 2"""
    c = top(sheet(3, 2, 'wood'), 0, 6, 47, 30, 13)
    drawers(c, 30, 19, 46, 28), drawers(c, 1, 19, 17, 28)
    if kind == 'phone':
        c.box(8, 8, 14, 15, 'K', 'r').rect(10, 9, 12, 12, '*').h_line(15, 20, 14, 'K').box(27, 2, 40, 12, 'K', 'C').rect(29, 4, 38, 10, 'c').rect(31, 13, 36, 14, 'K')
    else:
        paper(c, 5, 8, 11, 8), paper(c, 14, 9, 9, 7, seed=3), c.box(29, 7, 41, 11, 'K', 'w').box(30, 3, 40, 7, 'K', 'r').h_line(31, 39, 9, 'v')
    return c


def console():
    """a dusty desk of switches, 3 x 2"""
    c = sheet(3, 2, 'glow')
    polygon(c, ((3, 4), (44, 4), (47, 16), (0, 16)), 'K'), polygon(c, ((4, 5), (43, 5), (46, 15), (1, 15)), 'I')
    c.box(0, 16, 47, 30, 'K', 'i').h_line(1, 46, 17, 'I').h_line(1, 46, 29, 'k')
    for x in range(6, 42, 5):
        c.rect(x, 8, x + 2, 9, 'jkbk4'[x % 5]).rect(x, 12, x + 2, 12, 'j')
    for x in (4, 18, 32):
        c.box(x, 20, x + 11, 27, 'K', 'i').h_line(x + 2, x + 9, 22, 'k').h_line(x + 2, x + 9, 24, 'k')
    return c


def telescope():
    """a brass telescope on three legs, 2 x 2"""
    c = sheet(2, 2, 'wood')
    for x in (8, 16, 24):
        line(c, 16, 15, x, 29, 1.2, 'K'), line(c, 16, 15, x, 28, .4, 'T')
    line(c, 6, 15, 27, 5, 3.4, 'K'), line(c, 7, 14.6, 26, 5.4, 2.3, 'y'), line(c, 7, 13.6, 25, 5, .6, 'I')
    return c


def coffee():
    """the engine that makes the coffee, on its counter, 4 x 3"""
    c = sheet(4, 3, 'glow')
    c.box(0, 24, 63, 46, 'K', 'c').rect(1, 25, 62, 29, 'B').h_line(1, 62, 30, 'K')
    for x in range(3, 62, 12):
        c.box(x, 33, x + 9, 43, 'C', 'c')
    c.box(14, 5, 49, 25, 'K', 'j').rect(15, 6, 48, 8, 'B').rect(15, 20, 48, 24, 'I').h_line(15, 48, 13, 'I')
    for x in (20, 30, 40):
        c.rect(x, 14, x + 4, 16, 'K').rect(x + 1, 17, x + 2, 19, 'K').rect(x, 22, x + 3, 24, 'B')
    ellipse(c, 31.5, 4, 6, 3.6, 'K'), ellipse(c, 31.5, 4, 5, 2.6, '2'), c.rect(17, 10, 19, 11, '4').rect(44, 10, 46, 11, '2')
    for x in (4, 54):
        c.box(x, 18, x + 6, 25, 'K', 'B').h_line(x + 1, x + 5, 19, 'b')
    return c


def counter(w=3):
    c = sheet(w, 2, 'wood')
    e = w * 16 - 1
    top(c, 0, 4, e, 30, 14, tones='*wvTt')
    for x in range(3, e - 9, 15):
        c.box(x, 19, x + 12, 28, 't', 'H').h_line(x + 1, x + 11, 20, 'I')
    return c


def balls():
    """forty empty BALLs under glass, 4 x 2"""
    c = sheet(4, 2, 'cloth')
    c.box(0, 3, 63, 30, 'K', 'S').rect(1, 4, 62, 20, 'B').h_line(1, 62, 4, 'b').h_line(1, 62, 21, 'K').h_line(1, 62, 22, 's')
    for r, y in enumerate((8, 14)):
        for x in range(4, 60, 6):
            c.rect(x, y - 1, x + 3, y, 'r').rect(x, y + 1, x + 3, y + 2, '*').dot(x + 1, y, 'K')
    for x in (9, 40):
        line(c, x, 19, x + 12, 5, .3, 'w')
    return c


def basket_bed():
    """a big dog's basket with a blanket, 2 x 2"""
    c = sheet(2, 2, 'wood')
    ellipse(c, 15.5, 17, 15, 11, 'K'), ellipse(c, 15.5, 17, 14, 10, 'T'), ellipse(c, 15.5, 15, 11, 7, 'K'), ellipse(c, 15.5, 15, 10, 6, 'r'), ellipse(c, 14, 14, 6, 3, 'w')
    for x in range(3, 30, 4):
        c.v_line(x, 23 - abs(x - 15) // 4, 26 - abs(x - 15) // 3, 't')
    return c


def toys():
    c = sheet(1, 1, 'cloth')
    c.box(2, 8, 7, 13, 'K', 'b').h_line(3, 6, 9, '*').box(6, 3, 11, 8, 'K', 'r')
    return ball(c, 11, 12, 3, '*osS', 'K') or c


def curtain():
    """a curtain on a rail that hides a corner, 2 x 3"""
    c = sheet(2, 3, 'cloth')
    c.h_line(0, 31, 6, 'K').h_line(0, 31, 7, 'S')
    for x in range(32):
        k = '*wv'[(x % 8 > 2) + (x % 8 > 5)]
        c.v_line(x, 9, 43, k).dot(x, 8, 'K').dot(x, 44, 'K')
    return c.v_line(0, 8, 44, 'K').v_line(31, 8, 44, 'K')


def rope():
    """a red rope between two brass posts, 2 x 1"""
    c = sheet(2, 1, 'cloth')
    for x in (1, 28):
        c.box(x, 2, x + 2, 14, 'K', 's').dot(x + 1, 1, 'K')
    for x in range(4, 28):
        y = 5 + round(4 * math.sin((x - 4) / 23 * math.pi))
        c.rect(x, y - 1, x, y + 2, 'K').rect(x, y, x, y + 1, 'r')
    return c


def grand_stairs():
    """a stair for a queen, 6 x 3: a red runner between white steps"""
    c = sheet(6, 3, 'cloth')
    c.rect(0, 2, 95, 47, 'K')
    for k in range(9):
        y, a = 43 - k * 5, 2 + k * 2
        c.rect(a, y, 95 - a, y + 3, '*').h_line(a, 95 - a, y + 3, 'v').rect(28 + k, y, 67 - k, y + 2, 'r').h_line(28 + k, 67 - k, y + 3, 'R')
    return c


def lamp_():
    """a standing lamp with a white shade, 1 x 2"""
    c = sheet(1, 2, 'glow')
    c.rect(7, 12, 8, 28, 'K').box(3, 28, 12, 30, 'K', 'c')
    polygon(c, ((4, 2), (11, 2), (14, 12), (1, 12)), 'K'), polygon(c, ((5, 3), (10, 3), (12, 11), (3, 11)), 'B')
    return c.rect(5, 6, 9, 10, '1')


R = ['room']
CARPET = 'carpet'


def put_all(s, names):
    """the furniture by name: (picture, rows on the wall, rows over the player, looks, more)"""
    T = {
        'window to the sea': (window, 2, 0), 'window to the hills': (lambda: window(2, False), 2, 0), 'picture of the sea': (picture, 2, 0), 'picture of flowers': (lambda: picture('flowers'), 2, 0),
        'map of the crater': (crater_map, 2, 0), 'board with the meals': (board, 2, 0), 'fishing net': (net, 2, 0), 'dead screen': (screen, 2, 0),
        'bookcase': (shelf, 2, 0), 'bookcase with things': (lambda: shelf(2, 5, True), 2, 0), 'kitchen': (kitchen, 2, 0), 'coffee engine': (coffee, 2, 0), 'curtain': (curtain, 2, 0),
        'table laid for two': (table, 0, 0), 'table with books': (lambda: table(3, 'books'), 0, 0), 'round table': (round_table, 0, 0), 'chair': (chair, 0, 0), 'bed': (bed, 0, 0), 'red bed': (lambda: bed('rR'), 0, 0),
        'sofa': (sofa, 0, 0), 'desk with a telephone': (desk, 1, 0), 'desk with papers': (lambda: desk('papers'), 1, 0), 'console': (console, 0, 0), 'telescope': (telescope, 0, 1), 'counter': (counter, 0, 0),
        'case of BALLs': (balls, 0, 0), 'basket with a blanket': (basket_bed, 0, 0), 'toys': (toys, 0, 0), 'red rope': (rope, 0, 0), 'standing lamp': (lamp_, 0, 1), 'plant': (plant, 0, 1), 'stool': (stool, 0, 0),
        'grand stairs': (grand_stairs, 2, 0),
    }
    for n in names:
        f, wall, over = T[n]
        s.put(n, f(), R + ([CARPET] if n in ('chair', 'table laid for two', 'table with books', 'round table', 'sofa', 'case of BALLs') else []), wall, over=over)
    return s


def stair(s, name, up):
    tones = ('wv', 'wv', 'vV', 'vV', 'V' + 'u', 'uu') if up else ('Tt', 'tu', 'tu', 'uK', 'uK', 'KK')
    s.put(name, stairs(up, tones), R, 2, solid=[[1, 1], [1, 1], [0, 0]], door=(0, 2), doors=[[0, 2], [1, 2]], way={(0, 2): UP_, (1, 2): UP_})


from halls import UP as UP_      # noqa: E402  a way one walks into northward

# ---- school, shop, LEAGUE --------------------------------------------------------------------------------------------------------------------

SCHOOL = 'K 38282c p fff6e0 P f4e4c0 q dcc498 D c0744c d 94543c e 603430 F ecc488 f dcac70 l b88450 m 4c8c8c M 34686c n 20444c h f4d488 y f4c850'
PALACE = 'K 282440 p ece8f8 P d8d4ec q b4b0d0 D 6c60a8 d 4c4484 e 302c5c F b8b4cc f a4a0bc l 84809c m 503c8c M 3c2c70 n 281c4c h e8c060 y f4c850'


def leaf_door():
    """a door in the wall with a mat before it, 2 x 3; one walks into it from the mat"""
    c = sheet(2, 3, 'wood')
    c.rect(2, 5, 29, 31, 'K').rect(3, 6, 28, 8, 'H').v_line(3, 6, 31, 'H').v_line(28, 6, 31, 't').rect(5, 9, 26, 31, 'T').v_line(4, 9, 31, 'K').v_line(27, 9, 31, 'K').h_line(5, 26, 9, 'K')
    c.box(8, 12, 23, 19, 'K', 'c')
    for x in range(9, 23):
        for y in range(13, 19):
            if (x + y) % 9 < 2:
                c.dot(x, y, '*')
    c.box(8, 23, 23, 29, 't', 'H').rect(23, 21, 24, 22, 'y').h_line(5, 26, 31, 'K')
    return c.box(4, 33, 27, 42, 'K', 'r').h_line(6, 25, 35, 'I').h_line(6, 25, 40, 'I')


def chalk():
    """a long green board with sums and a BALL in chalk, 5 x 2"""
    c = sheet(5, 2, 'glass')
    c.box(1, 7, 78, 27, 'K', 'Y').rect(3, 9, 76, 25, 'D').h_line(3, 76, 9, 'K')
    for x, y, n in ((6, 12, 14), (6, 15, 9), (6, 18, 12), (6, 21, 7), (56, 12, 12), (56, 16, 16), (56, 20, 8)):
        c.h_line(x, x + n, y, 'v')
    for y in range(10, 25):
        for x in range(30, 48):
            d = math.hypot(x - 38.5, y - 17)
            if 5.6 < d <= 6.8 or 1.6 < d < 2.8 or y == 17 and 2 < d < 6:
                c.dot(x, y, 'w')
    return c.rect(8, 26, 12, 26, 'w').rect(66, 26, 69, 26, 'r')


def school_desk():
    """a desk for two with a bench, 2 x 2"""
    c = top(sheet(2, 2, 'wood'), 0, 2, 31, 18, 5, 3)
    paper(c, 4, 4, 8, 6), c.box(19, 4, 26, 9, 'K', 'r').h_line(20, 25, 5, 'I')
    return c.box(3, 23, 28, 28, 'K', 'H').h_line(4, 27, 24, 'I').rect(5, 29, 6, 31, 'K').rect(25, 29, 26, 31, 'K')


def easel(kind=0):
    """a picture on three legs, 1 x 2"""
    c = sheet(1, 2, 'wood')
    for a, b in ((8, 2), (8, 13), (8, 8)):
        line(c, a, 4, b, 30, .7, 'K')
    c.box(1, 6, 14, 20, 'K', '*').rect(3, 8, 12, 18, 'c' if kind else 'I')
    return c.rect(3, 14, 12, 18, 'T' if kind else 'r').rect(6, 10, 9, 13, 'y' if kind else 'C')


def computer():
    """a computer on a small table, 2 x 2"""
    c = top(sheet(2, 2, 'wood'), 0, 10, 31, 30, 10)
    c.box(6, 0, 25, 14, 'K', 'v').rect(8, 2, 23, 11, 'C').h_line(9, 18, 4, 'c').h_line(9, 21, 6, 'c').h_line(9, 15, 8, 'c').rect(13, 14, 18, 16, 'K')
    return c.box(7, 17, 24, 19, 'K', 'w')


def nurse_bed():
    """a bed of the nurse's room behind half a white screen, 2 x 3"""
    c = bed('wv')
    return c.rect(13, 30, 18, 31, 'r').rect(15, 28, 16, 33, 'r')


def tank():
    """a tank with water plants on a cupboard, 2 x 2"""
    c = sheet(2, 2, 'glass')
    c.box(0, 2, 31, 19, 'K', 'a').rect(1, 3, 30, 4, '*').rect(1, 14, 30, 18, 'b').box(0, 19, 31, 30, 'K', 'Y').v_line(16, 20, 29, 'K')
    for x, t in ((5, 'g'), (11, 'G'), (23, 'g')):
        for y in range(7, 18):
            c.dot(x + (y % 4 > 1), y, t).dot(x + 1 + (y % 4 > 1), y, t)
    return c.rect(16, 9, 19, 10, 'r').dot(20, 8, 'r').dot(20, 11, 'r')


def book_case():
    """the SCARLET and the VIOLET book under glass, 2 x 2"""
    c = sheet(2, 2, 'cloth')
    c.box(0, 3, 31, 30, 'K', 'O').h_line(1, 30, 18, 'K').rect(1, 4, 30, 17, 'w').rect(1, 19, 30, 20, 'o')
    c.box(4, 6, 13, 15, 'K', 'r').rect(7, 9, 10, 12, 's').box(18, 6, 27, 15, 'K', 'B').rect(21, 9, 24, 12, 's')
    line(c, 3, 16, 12, 5, .3, '*')
    return c


def coats():
    """a rail with coats, 3 x 2"""
    c = sheet(3, 2, 'cloth')
    c.h_line(1, 46, 3, 'K').h_line(1, 46, 4, 's').h_line(1, 46, 5, 'K').rect(1, 4, 2, 30, 'K').rect(45, 4, 46, 30, 'K')
    for k, x in enumerate(range(4, 42, 7)):
        t = ('rR', 'bB', 'wv', 'gG', 'oO', 'sS')[k % 6]
        c.box(x, 7, x + 6, 26 - k % 2 * 3, 'K', t[0]).v_line(x + 5, 8, 25 - k % 2 * 3, t[1]).dot(x + 3, 6, 'K').h_line(x + 1, x + 5, 8, '*')
    return c


def tall_mirror():
    """a mirror as tall as the wall, 2 x 2"""
    c = sheet(2, 2, 'glass')
    c.box(3, 3, 28, 30, 'K', 'Y').rect(6, 6, 25, 29, 'a')
    for x in range(6, 26):
        for y in range(6, 30):
            if (x + y) % 23 in (0, 1, 2, 5):
                c.dot(x, y, '*')
    return c


def boxes(seed=0):
    """shelves of boxes with ribbons up to the ceiling, 2 x 3"""
    c = sheet(2, 3, 'cloth')
    c.box(0, 1, 31, 46, 'K', 'O').h_line(1, 30, 2, 'o')
    for k, y in enumerate((15, 29, 43)):
        c.rect(2, y - 11, 29, y, 'K').h_line(1, 30, y + 1, 'o')
        x = 3
        for n, w in enumerate(((8, 10, 6), (11, 6, 7), (6, 9, 9))[(k + seed) % 3]):
            t = ('rR', 'bB', 'gG', 'sS', 'wv')[(n * 2 + k + seed) % 5]
            h = 7 + (n + k) % 3
            c.rect(x, y - h, x + w - 1, y - 1, t[0]).v_line(x + w - 1, y - h, y - 1, t[1]).v_line(x + w // 2, y - h, y - 1, '*')
            x += w + 1
    return c


def larder():
    """hams and onions hung over shelves of bread, 3 x 3"""
    c = sheet(3, 3, 'wood')
    c.h_line(0, 47, 5, 'K').h_line(0, 47, 6, 'H')
    for x, t in ((5, 'rT'), (17, 'rT'), (29, 'yT'), (40, 'rT')):
        c.v_line(x, 6, 9, 'K'), ellipse(c, x, 14, 4.6, 6, 'K'), ellipse(c, x, 14, 3.6, 5, t[0]), c.rect(x - 2, 17, x, 18, t[1]).dot(x - 1, 11, '*')
    c.box(0, 24, 47, 46, 'K', 'u')
    for y in (34, 44):
        c.rect(1, y, 46, y + 1, 'H')
        for x in range(3, 44, 8):
            ellipse(c, x + 3, y - 3, 3.8, 3, 'K'), ellipse(c, x + 3, y - 3, 2.8, 2, 'I' if (x + y) % 3 else 'y')
    return c


def sandwich():
    """a sandwich as long as the counter, 4 x 2"""
    c = counter(4)
    c.rect(4, 2, 59, 12, 'K').rect(5, 3, 58, 5, 'H').h_line(7, 56, 3, 'I').rect(5, 6, 58, 7, 'r').h_line(5, 58, 8, 'y').rect(5, 9, 58, 11, 'H')
    for x in range(8, 58, 6):
        c.dot(x, 4, '*').dot(x + 2, 6, '*')
    return c


def long_desk():
    """the desk of the interview, 5 x 2, a name plate and papers on it"""
    c = top(sheet(5, 2, 'wood'), 0, 4, 79, 30, 14)
    for x in range(3, 74, 15):
        c.box(x, 19, x + 12, 28, 'u', 't')
    paper(c, 20, 7, 11, 7)
    return c.box(44, 9, 58, 14, 'K', 'y').h_line(46, 56, 11, 'u')


def emblem():
    """a BALL of gold laid into the floor, 4 x 4, walked on"""
    c = sheet(4, 4, 'cloth')
    for y in range(64):
        for x in range(64):
            d = math.hypot(x - 31.5, y - 31.5)
            if 27 < d <= 30 or 8 < d <= 10.5 or abs(y - 31.5) < 1.6 and 10 < d < 28 or d < 4:
                c.dot(x, y, 's' if (x + y) % 11 else '*')
    return c


def pillar():
    """a pillar of white stone with a gold ring, 1 x 3"""
    c = sheet(1, 3, 'cloth')
    c.box(2, 4, 13, 44, 'K', 'w').rect(3, 5, 5, 43, '*').rect(11, 5, 12, 43, 'v').box(0, 0, 15, 5, 'K', '*').box(0, 42, 15, 47, 'K', 'w').rect(3, 12, 12, 13, 's').h_line(3, 12, 14, 'S')
    return c


TABLE = {'door': (leaf_door, 2, 0), 'green board': (chalk, 2, 0), 'school desk': (school_desk, 0, 0), 'easel': (easel, 0, 1), 'easel with a view': (lambda: easel(1), 0, 1), 'computer': (computer, 0, 0), 'bed of the nurse': (nurse_bed, 0, 0), 'tank': (tank, 0, 0),
         'case with the book': (book_case, 0, 0), 'rail with coats': (coats, 0, 0), 'tall mirror': (tall_mirror, 2, 0), 'shelves of boxes': (boxes, 2, 0), 'more boxes': (lambda: boxes(1), 2, 0), 'larder': (larder, 2, 0), 'long sandwich': (sandwich, 0, 0), 'long desk': (long_desk, 0, 0),
         'gold BALL in the floor': (emblem, 0, 0), 'pillar': (pillar, 0, 2)}


def more(s, names):
    for n in names:
        f, wall, over = TABLE[n]
        c = f()
        w, h = c.w // 16, c.h // 16
        if n == 'door':
            s.put(n, c, R, 2, solid=[[1, 1], [1, 1], [0, 0]], door=(0, 2), doors=[[0, 2], [1, 2]], way={(0, 2): UP_, (1, 2): UP_})
        elif n.startswith('gold'):
            s.put(n, c, R + [CARPET], 0, solid=[[0] * w for _ in range(h)])
        else:
            s.put(n, c, R + ([CARPET] if n in ('school desk', 'long desk', 'case with the book') else []), wall, over=over)
    return s
