"""What stands on Alola's beaches: parasols, boards, loungers, tents, a guard's tower, a thatched counter; the ferry and its hall."""
import math

from build import Layer
from canvas import Canvas
from grounds import SIDES
from huts import straw, planks
from white import awning, cooler, flat_roof, GLASS_DOOR, white_wall, WINDOW, BIG_PANE, write

TOY = '4a3a58 e8505c b03850 f8a4b0 f8d858 f09448 5cd0c8 2f8c9c 4c8ce0 ffffff e6e6ec b4b8cc d8a468 9c6844 6c4838'.split()
TOYS = dict(zip('KrRpyotTb*wvsSD', range(1, 16)))
STRIPES = {'red': 'r*', 'yellow': 'yo', 'blue': 'b*', 'pink': 'p*', 'green': 't*'}


def parasol(pair='r*', shade=True):
    """a parasol seen from in front and above, its pole in the sand; two wide, two high"""
    c = Canvas(32, 32, TOYS)
    a, b = pair
    if shade:                                              # its shadow on the sand
        for y, h in ((24, 6), (25, 9), (26, 11), (27, 12), (28, 12), (29, 11), (30, 8)):
            c.h_line(16 - h, 15 + h, y, 's')
    half = [2, 6, 8, 10, 11, 12, 13, 14, 14, 15, 15, 15]
    for k, h in enumerate(half):
        y = 2 + k
        for x in range(16 - h, 16 + h):
            t = (x + .5 - 16) / (h + .5)
            band = 0 if abs(t) < .22 else 1 if abs(t) < .62 else 0
            c.dot(x, y, a if band == 0 else b)
        if h > 9 and k > 5:                                # its right side lies in shade
            for x in range(16 + int(h * .66), 16 + h):
                c.dot(x, y, {'*': 'w', 'r': 'R', 'y': 'o', 'o': 'S', 'b': 'b', 'p': 'r', 't': 'T'}[c_letter(c, x, y)])
    for x in range(1, 31):                                 # a scalloped hem
        if x % 5 != 0 and 1 < x < 30:
            c.dot(x, 14, a if 12 < x < 19 or x < 7 or x > 24 else b)
    c.outline('K', inside=False, box=(0, 0, 31, 17))
    c.rect(15, 16, 16, 29, 's').v_line(17, 16, 29, 'K').v_line(14, 16, 29, 'K').h_line(12, 19, 30, 'S').rect(15, 0, 16, 1, 'K')
    return c


def c_letter(c, x, y):
    v = c.get(x, y)
    return next(k for k, n in TOYS.items() if n == v)


def lounger(pair='b*'):
    """a long chair, one wide and two high, its back to the north"""
    c = Canvas(16, 32, TOYS)
    a, b = pair
    c.box(3, 5, 12, 28, 'K', 'w')
    for y in range(6, 28):
        c.h_line(4, 11, y, a if (y - 6) // 3 % 2 else b)
    c.box(3, 5, 12, 11, 'K', '*').h_line(4, 11, 10, 'v').h_line(3, 12, 14, 'K')
    for x in (2, 13):
        c.v_line(x, 7, 27, 's' if x < 8 else 'S')
    c.v_line(1, 7, 27, 'K').v_line(14, 7, 27, 'K')
    for x in (2, 12):
        c.rect(x, 28, x + 1, 30, 'K')
    return c


def boards():
    """three boards stood upright in the sand, 2 x 2"""
    c = Canvas(32, 32, TOYS)
    for x, y, a, b in ((1, 4, 'y', 'o'), (11, 1, '*', 'r'), (21, 5, 't', 'T')):
        for k in range(26 if y < 5 else 24):
            h = min(4, 1 + k // 2, 1 + (25 - k) // 2)
            for dx in range(-h, h + 1):
                c.dot(x + 5 + dx, y + k, a if abs(dx) > 1 or 7 < k < 11 else b)
            c.dot(x + 5 + h, y + k, {'y': 'o', '*': 'v', 't': 'T'}[a])
    c.outline('K', inside=False)
    return c.h_line(3, 9, 30, 'S').h_line(13, 19, 28, 'S').h_line(23, 29, 30, 'S')


def tent(pair='o*'):
    """a small tent, three wide and two high"""
    c = Canvas(48, 32, TOYS)
    a, b = pair
    for y in range(3, 30):
        h = int((y - 2) * .82)
        for x in range(24 - h, 24 + h):
            t = abs(x + .5 - 24) / max(h, 1)
            c.dot(x, y, b if .42 < t < .68 else a)
        for x in range(24 + int(h * .8), 24 + h):
            if c.get(x, y) == TOYS[a]:
                c.dot(x, y, {'o': 'S', 'b': 'T', 't': 'T', 'r': 'R'}[a])
    for y in range(12, 30):
        h = (y - 11) // 3
        c.h_line(24 - h - 1, 24 + h, y, 'D').dot(24 - h - 2, y, 'K').dot(24 + h + 1, y, 'K')
    c.outline('K')
    return c.rect(23, 0, 24, 3, 'K').rect(25, 1, 29, 2, 'r').h_line(1, 46, 30, 'K')


def guard_tower():
    """the lifeguard's seat on its high legs, 2 x 4"""
    c = Canvas(32, 64, TOYS)
    c.box(2, 3, 29, 14, 'K', 'r').h_line(3, 28, 4, 'p').h_line(3, 28, 12, 'R').h_line(3, 28, 13, 'R').h_line(1, 30, 15, 'K')
    c.box(4, 15, 27, 34, 'K', '*').rect(5, 16, 26, 18, 'v').box(8, 20, 23, 28, 'K', 'D').rect(9, 21, 22, 22, 'S')
    c.rect(14, 23, 17, 28, 'r').rect(12, 25, 19, 26, 'r')
    c.box(1, 34, 30, 39, 'K', 's').h_line(2, 29, 38, 'S')
    for a, b in ((3, 1), (26, 28)):
        for y in range(40, 62):
            x = round(a + (b - a) * (y - 40) / 21)
            c.h_line(x - 1, x + 3, y, 's').dot(x - 1, y, 'K').dot(x + 3, y, 'K').dot(x + 2, y, 'S')
    for y in range(43, 62, 5):
        c.box(9, y, 22, y + 2, 'K', 's')
    c.v_line(9, 40, 62, 'K').v_line(22, 40, 62, 'K').v_line(10, 40, 62, 's').v_line(21, 40, 62, 'S')
    return c.rect(0, 62, 31, 63, 0)


def counter(sign='cup'):
    """a thatched stand on the beach where drinks and boards are let; four wide, four high (HUT colours)"""
    c = Canvas(64, 64)
    c.fill(lambda x, y: True, planks, (4, 28, 59, 60))
    c.rect(6, 26, 57, 40, 'K').rect(8, 28, 55, 39, 'V')
    for x in range(10, 54, 7):                             # bottles on the shelf at the back
        c.rect(x, 33, x + 2, 38, ('e', 'g', 'R', 'G')[x // 7 % 4]).rect(x + 1, 31, x + 1, 32, '*')
    c.h_line(8, 55, 39, 'T')
    c.box(2, 41, 61, 46, 'K', 'w').h_line(3, 60, 45, 'v').h_line(3, 60, 42, '*')
    c.box(4, 46, 59, 61, 'K').rect(18, 49, 45, 57, 'w').box(17, 48, 46, 58, 'K')
    if sign == 'cup':
        c.art(27, 49, ['   * *    ', 'KKKKKKKK  ', 'KeeeeeeKKK', 'KRRRRRRK K', 'KRRRRRRKKK', ' KRRRRK   ', '  KKKK    '])
    else:
        c.art(22, 50, ['    KKKKKKKKKKKK    ', ' KKKeeeegggeeeeKKK  ', 'KeeeeeeegggeeeeeeeKK', ' KKKeeeegggeeeeKKK  ', '    KKKKKKKKKKKK    '])
    for x in (4, 57):
        c.rect(x, 22, x + 2, 61, 't').v_line(x - 1, 22, 61, 'K').v_line(x + 3, 22, 61, 'K')
    from huts import roof
    roof(c, 0, 4, 63, 27, 9, straw)
    return c.rect(0, 62, 63, 63, 0)


SHIP = '34406c f4f6fc d8dcec a8b0d0 7080b0 a4e4f4 58a8dc 3068b8 4c90dc 244c90 f8d060 e07048 b04c40 ffffff c8a070'.split()
SHIPS = dict(zip('KwvVQgGbBnyrR*t', range(1, 16)))


def plank_bench():
    """a plain bench of planks, three wide: one sits on it and looks out"""
    c = Canvas(48, 16)
    for y in (1, 6):
        c.box(1, y, 46, y + 4, 'K', 't').h_line(2, 45, y + 1, 'W').h_line(2, 45, y + 3, 'T')
    for x in (4, 23, 41):
        c.rect(x, 11, x + 1, 14, 'K')
    return c


def ferry():
    """the ferry between the islands: a blue hull, white decks, a funnel; ten wide and five high, its bow to the east"""
    c = Canvas(160, 80, SHIPS)
    for y in range(46, 74):                                # the hull
        k = y - 46
        a, b = 3 + k // 4, 157 - k * 2 // 3 if k > 6 else 157 - k // 2
        c.h_line(a, b, y, '*' if k < 3 else 'w' if k < 8 else 'B' if k < 11 else 'b' if k < 22 else 'n')
        c.dot(a, y, 'K').dot(b, y, 'K').dot(b - 1, y, 'B' if k >= 8 else 'v')
    c.h_line(1, 156, 45, 'K').h_line(2, 157, 46, '*').h_line(10, 139, 74, 'K')
    for x in range(14, 132, 14):
        c.art(x, 56, [' KKK ', 'KgGGK', 'KGGGK', ' KKK '])
    c.box(10, 26, 124, 45, 'K', 'w').h_line(11, 123, 27, '*').rect(11, 42, 123, 44, 'v').v_line(123, 27, 44, 'V')
    for x in range(16, 116, 11):
        c.box(x, 31, x + 8, 39, 'K', 'G').rect(x + 1, 32, x + 3, 34, 'g').dot(x + 4, 32, 'g').h_line(x, x + 8, 40, 'v')
    c.box(20, 12, 108, 26, 'K', 'w').h_line(21, 107, 13, '*').v_line(107, 13, 25, 'V').h_line(21, 107, 25, 'v')
    for x in range(26, 78, 11):
        c.box(x, 16, x + 8, 22, 'K', 'G').h_line(x + 1, x + 4, 17, 'g')
    c.rect(82, 14, 107, 21, 'K').rect(83, 15, 106, 20, 'G').rect(84, 15, 90, 16, 'g').v_line(91, 15, 20, 'K').v_line(99, 15, 20, 'K').rect(93, 15, 96, 16, 'g')
    c.box(40, 1, 57, 12, 'K', 'b').rect(41, 5, 56, 8, 'y').h_line(41, 56, 2, 'B').v_line(56, 2, 11, 'n').v_line(55, 2, 11, 'n')
    c.v_line(92, 2, 11, 'K').v_line(93, 4, 11, 'v').h_line(87, 98, 5, 'K').box(68, 8, 78, 12, 'K', 'r')
    for x in range(126, 156, 6):                           # the rail round the bow
        c.v_line(x, 39, 44, 'K')
    c.h_line(125, 155, 38, 'K').h_line(125, 155, 41, 'V')
    for x in range(12, 22, 4):
        c.v_line(x, 20, 25, 'K')
    c.h_line(11, 19, 20, 'K')
    for x in range(6, 140, 9):                             # water along the side
        c.h_line(x, x + 5, 75 + x % 2, '*').h_line(x + 3, x + 8, 77, 'g')
    return c


def launch():
    """a small white boat with a cabin, six wide and three high, its bow to the west"""
    c = Canvas(96, 48, SHIPS)
    for y in range(28, 44):
        k = y - 28
        a, b = 2 + (k * 2 // 3 if k > 3 else k // 2), 92 - k // 4
        c.h_line(a, b, y, '*' if k < 2 else 'w' if k < 6 else 'y' if k < 8 else 'w' if k < 13 else 'v')
        c.dot(a, y, 'K').dot(b, y, 'K')
    c.h_line(1, 92, 27, 'K').h_line(13, 88, 44, 'K')
    c.box(34, 9, 80, 27, 'K', 'w').h_line(35, 79, 10, '*').rect(35, 24, 79, 26, 'v').v_line(79, 10, 26, 'V')
    c.box(36, 13, 48, 21, 'K', 'G').rect(37, 14, 40, 17, 'g').box(51, 13, 61, 21, 'K', 'G').h_line(52, 55, 14, 'g').box(65, 12, 74, 27, 'K', 'V').rect(66, 13, 73, 26, 'v').dot(67, 20, 'K')
    c.box(30, 6, 83, 9, 'K', 'y').h_line(31, 82, 7, '*').v_line(58, 0, 5, 'K').h_line(54, 62, 2, 'K')
    for x in range(8, 32, 6):
        c.v_line(x, 20, 26, 'K')
    c.h_line(7, 33, 19, 'K').h_line(7, 33, 23, 'V')
    for x in (22, 44, 66):
        c.box(x, 32, x + 6, 38, 'K', 'V').dot(x + 3, 35, 'K')
    for x in range(8, 86, 9):
        c.h_line(x, x + 5, 45 + x % 2, '*').h_line(x + 3, x + 8, 47, 'g')
    return c


def ferry_hall():
    """the ferry's hall at the marina: white with a blue roof, a wave on its board; nine wide, six high, a double door"""
    c = Canvas(144, 96)
    y = flat_roof(c, 0, 6, 143, 44)
    white_wall(c, 3, y, 140, 95)
    for x in (8, 24, 40, 88, 104, 120):
        c.art(x, 66, BIG_PANE)
        c.v_line(x, 66, 78, 'K')
    for x in (55, 103, 135):
        c.v_line(x + (1 if x != 55 else 1), 66, 78, 'K')
    c.art(56, 80, GLASS_DOOR).art(72, 80, GLASS_DOOR)
    c.rect(52, 74, 91, 79, 'e').h_line(52, 91, 73, 'K').h_line(52, 91, 79, 'K').h_line(53, 90, 74, '*').v_line(52, 73, 79, 'K').v_line(91, 73, 79, 'K')
    c.box(44, 47, 99, 63, 'K', '*').rect(46, 58, 97, 61, 'q')
    for x in range(46, 98):
        c.dot(x, 57 - (0, 1, 2, 2, 1, 0, 0, 0)[x % 8], 'q')
        if x % 8 in (1, 2, 3, 4):
            c.dot(x, 57, 'q')
    write(c, 63, 50, 'FERRY', 'K')
    cooler(c, 14, 18)
    cooler(c, 116, 18)
    c.box(58, 14, 85, 34, 'K', 'e').box(60, 16, 83, 32, '*').art(65, 19, ['      K      ', '      KK     ', '   K  KKK    ', '      KKKK   ', '      K      ', 'KKKKKKKKKKKKK', ' KKKKKKKKKKK ', '  KKKKKKKKK  '])
    return c


def machine():
    """a vending machine, one wide and two high"""
    c = Canvas(16, 32, TOYS)
    c.box(1, 3, 14, 30, 'K', 'r').rect(2, 4, 13, 5, 'p').v_line(13, 5, 29, 'R').box(3, 7, 10, 20, 'K', '*')
    for y, row in ((9, 'yto'), (13, 'obp'), (17, 'trb')):
        for k, a in enumerate(row):
            c.rect(4 + k * 2, y, 4 + k * 2, y + 1, a)
        c.h_line(4, 9, y + 2, 'v')
    c.rect(12, 9, 12, 11, '*').rect(12, 14, 12, 15, 'K').box(4, 23, 10, 27, 'K', 'D').h_line(2, 13, 31, 'K')
    return c


def crates():
    """boxes and a coil of rope for the harbour, 2 x 2"""
    c = Canvas(32, 32, TOYS)
    for x, y, w in ((3, 14, 14), (17, 16, 13), (8, 3, 13)):
        c.box(x, y, x + w, y + 13, 'K', 's').box(x + 1, y + 1, x + w - 1, y + 12, 's').h_line(x + 1, x + w - 1, y + 3, 'S').h_line(x + 1, x + w - 1, y + 9, 'S').v_line(x + 3, y + 1, y + 12, 'S').v_line(x + w - 3, y + 1, y + 12, 'S')
    return c


def bollard():
    c = Canvas(16, 16, TOYS)
    return c.box(4, 3, 11, 14, 'K', 'v').rect(3, 3, 12, 6, 'w').box(3, 2, 12, 6, 'K').rect(5, 8, 10, 9, 's').v_line(5, 7, 13, 'w').h_line(4, 11, 10, 'S')


def breaker(near=10, crest=0):
    """a wave that rolls in, one tile of it, of two kinds in turn; its ends curl back and thin out where no other follows"""
    c = Canvas(16, 16, {'*': 1, 'a': 2, 'l': 11, 'b': 12, 'd': 9, 'D': 8})
    rise = ((3, 3, 4, 4, 4, 3, 3, 2, 2, 2, 3, 3, 3, 4, 4, 3), (3, 2, 1, 1, 1, 2, 2, 3, 4, 5, 5, 5, 4, 4, 3, 3))[crest]
    thick = ((4, 4, 3, 3, 4, 5, 5, 5, 4, 3, 2, 3, 4, 4, 4, 4), (4, 4, 5, 6, 5, 4, 3, 2, 2, 3, 3, 4, 5, 5, 4, 4))[crest]
    for x in range(16):
        end = min(x if not near & 8 else 99, 15 - x if not near & 2 else 99)
        curl, less = (0, 0) if end > 9 else ((10 - end) ** 2 // 22, (11 - end) // 3)
        top, h = rise[x] + curl, max(thick[x] - less, 0)
        if end < 1:
            continue
        c.rect(x, top, x, top + h + 1, 'a')                 # the water it lifts, the foam, its shade
        if h:
            c.rect(x, top + 1, x, top + h, '*')
        c.dot(x, top + h + 2, 'b')
        if (x * 7 + crest * 5) % 16 in (1, 2, 3, 9, 10) and end > 5:
            c.dot(x, top + h + 4, 'b')
        if (x + crest * 7) % 11 in (4, 5) and h > 2:
            c.dot(x, top + h, 'a')
    return c


def breakers(s):
    """the letter v: rows of waves, shallow water on the land side of them and the deep on the other"""
    a = s.letters
    ground = s.grounds['shallow'][:2] + s.grounds['sea'][2:]
    one = lambda near, crest=0: s.cell([Layer(breaker(near, crest), 'sea')], 0, 0, ground, False, 0x15)
    a['v'] = {'name': 'a breaker rolling in (surfed over, like the sea)', 'level': 1, 'mask': {k: one(v) for k, v in SIDES.items()}, 'joins': 'p', 'loose': [one(10, 1)]}
    a['~']['joins'] = a['~'].get('joins', '') + 'v'


def canoe(ashore=False):
    """an island canoe from above: a slim hull pointed at both ends, two thin bent arms, a slender float lying beside it; three wide and
    two high, on the water"""
    c = Canvas(48, 32, TOYS)
    water = 's' if ashore else 'T'
    lens = lambda x, half, wide: wide * (1 - abs((x - 23.5) / half) ** 2.2) if abs(x - 23.5) < half else -1
    for x in range(48):                                    # the water darker beside hull and float, a little foam behind them
        if lens(x, 23, 5) >= 0 and x % 9 != 4:
            c.dot(x, 10 + round(lens(x, 23, 5)) + 1, water).dot(x, 10 + round(lens(x, 23, 5)) + 2, water if x % 5 and not ashore else 0)
        if lens(x, 15, 1.6) >= 0 and x % 7 != 2:
            c.dot(x, 26 + round(lens(x, 15, 1.6)), water)
    for x0, way in ((14, -1), (32, 1)):                    # the arms
        for k in range(18):
            x = x0 + round(way * 2.6 * math.sin(k / 17 * math.pi))
            c.dot(x, 8 + k, 's').dot(x + 1, 8 + k, 'D')
    for x in range(48):                                    # the hull: a red rim lit from above, dark inside
        h = lens(x, 23, 5)
        if h < 0:
            continue
        for y in range(round(9 - h), round(9 + h) + 1):
            d = min(y - round(9 - h), round(9 + h) - y)
            c.dot(x, y, 'K' if d == 0 else ('p' if y < 9 else 'R') if d == 1 else 'r' if d == 2 and y > 9 else 'S' if d == 2 else 'D')
    for x in (2, 3, 43, 44, 45):
        c.dot(x, 9, 'y')
    for x in (12, 20, 28, 35):                             # the thwarts, a paddle over them
        c.rect(x, 6, x + 1, 11, 's')
    c.h_line(17, 29, 9, 'y').rect(30, 8, 33, 10, 'o')
    for x in range(48):                                    # the float
        h = lens(x, 15, 1.8)
        if h >= 0:
            c.dot(x, 24, 'y').dot(x, 25, 's')
            if h > .8:
                c.dot(x, 23, 'K').dot(x, 26, 'K')
    return c.dot(8, 24, 'K').dot(39, 24, 'K').dot(8, 25, 'K').dot(39, 25, 'K')


def drift(which=0, letters=None):
    """sand blown over the end of a road or of a pavement: it lies thick along the south side and runs out to the north, one tile"""
    c = Canvas(16, 16, letters or {'a': 11, 'b': 12, 'c': 13, 'd': 14})
    for x in range(16):
        u = x + 16 * which
        top = 4.6 - 2 * math.sin(u * math.pi / 16) - 1.2 * math.sin(u * math.pi * 3 / 16 + .7) + (u * 5 % 3) * .5
        for y in range(16):
            if y >= top + 1 or y > 7:
                c.dot(x, y, 'c' if y < top + 2 and (u + y) % 3 else 'a' if (x * 5 + y * 11) % 37 == 0 else 'b')
            elif (u * 7 + y * 13) % 11 == 0 and y > top - 5:
                c.dot(x, y, 'c')
    return c


def drifts(s, grounds, bank='sand', letters=None):
    s.thing('sand drift', [Layer(paste2(drift(0, letters), drift(1, letters)), bank)], 0, open_=((0, 0), (1, 0)), grounds=grounds, on=True,
            note='blown sand, walked on: a row of them on the last row of a road or pavement that ends on the beach, so that it runs out into the sand')


def paste2(a, b):
    c = Canvas(32, 16, a.letters)
    return c.paste(a, 0, 0).paste(b, 16, 0)
