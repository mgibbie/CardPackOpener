"""The far west: the ASADO DESERT (pale sand, red rock, tall cacti), the windy green cliffs over the sea, the hollow with pillars, and PORTO MARINADA, a port with an
auction hall, cranes and boats."""
import math

from canvas import Canvas
from hisui import land as colours
from hisui_plants import LEAF, shade
from paldea import KIT_COLOURS, SAND_COLOURS
from paldea_houses import HOUSE, house, roof
from paldea_kit import KIT

SAND = colours('f8e4b4 ecd094 d4ac70 ac8050', 'b8cc7c 7ca45c 4c7850 2c4c3c', 'fcd0a4 ec9c70 c86c50 9c4c44 703838 482428',
               'fcf4d8 f4e4bc dcc08c b89468 ac7454 88583c 643c30 482c28 f4e090 e0c468 bc9848 906c38 f0e4d4 ccb8a4 9c8878', 'd4f4fc 6cc8e0 3ca8d0 2c749c a0e4f0 74c8dc',
               stone='fcf0dc f0dcb8 d8b88c b08860 885c4c', flowers='ffffff f078a0 f8d458', moss='a8b064 74804c', hole='2c1818', line='482c2c',
               sand=SAND_COLOURS, bark='d0a478 a07450 704c3c 402c28', kit=KIT_COLOURS)
WIND = colours('c4e48c a0cc6c 70a458 487c4c', 'a4d468 64a850 347c50 1c5044', 'fcf4dc ecdcb4 ccb088 a08468 785c54 503c40',
               'f4e4c0 e0cc9c bca074 90744c a08058 7c6044 5c4434 40302c ecd888 d4b860 b08c44 84642c ece8dc c8c4b8 98948c', 'e0fcfc 70c8e8 44a0dc 2c70b0 a0e0f4 78c8e8',
               stone='fcf8ec e8e4d0 c8c4ac a09880 787060', flowers='ffffff f8d048 9c8ce8', moss='98b858 688440', hole='241c20', line='38302c',
               sand=SAND_COLOURS, bark='d8a080 a86c54 784840 3c2828', kit=KIT_COLOURS)
PORT = colours('ccdc94 acc46c 7ca058 50744c', 'a8d070 68a454 3c784c 204c40', 'f8ece0 dcd0c8 b4aca8 8c8488 68606c 4c4450',
               'f4e4c8 e0ccac bca484 907860 a07c5c 7c5c48 5c4438 403030 f4e090 e0c468 bc9848 906c38 e4e0dc c0bcbc 94909c', 'd8f8fc 58b0e0 3088cc 20589c 90d4f0 60b8e0',
               stone='f8f0e4 e4dcd0 c8bcb0 9c9090 746c74', flowers='ffffff f86c84 f8c858', moss='94bc78 608858', hole='1c2434', line='34303c',
               sand=SAND_COLOURS, bark='d4b080 a07c50 705438 3c3028', kit=KIT_COLOURS)
TILED = '3c2c34 fcb074 ec7c48 c4543c 883838 fffcf0 f4e4cc d4bca4 a08c8c a87c50 704c34 a8e0f4 3c70a0 4890c8 2c5888'.split()


def _limb(c, x0, x1, y0, y1, cap=True):
    """one ribbed arm of a cactus"""
    mid, half = (x0 + x1) / 2, (x1 - x0) / 2
    for y in range(y0, y1 + 1):
        h = half * (1 - ((y0 + half - y) / (half + .6)) ** 2) ** .5 if cap and y < y0 + half else half
        for x in range(round(mid - h), round(mid + h) + 1):
            u = (x - mid) / half
            edge = abs(x - mid) > h - .8
            c.dot(x, y, 'K' if edge else 'l' if u < -.45 else 'L' if u < .1 else 'd' if u < .6 else 'D')
            if not edge and (x - x0) % 3 == 2:
                c.dot(x, y, 'd' if u < .1 else 'D')
            if not edge and (x - x0) % 3 == 1 and y % 4 == 1:
                c.dot(x, y, 'l')


def cactus():
    """a great cactus, 2 x 3: a ribbed column with an arm on either side, one higher than the other"""
    c = shade(Canvas(32, 48, LEAF), 18, 44, 11, 3)
    _limb(c, 2, 8, 17, 33); _limb(c, 23, 29, 11, 28)
    for x0, x1, y in ((4, 13, 29), (18, 27, 24)):
        for yy in range(y, y + 6):
            c.h_line(x0, x1, yy, 'K' if yy in (y, y + 5) else 'L' if yy < y + 2 else 'd' if yy < y + 4 else 'D')
    _limb(c, 2, 8, 17, 30); _limb(c, 23, 29, 11, 25)
    _limb(c, 11, 20, 3, 46)
    for x, y in ((13, 3), (17, 2), (5, 16), (26, 10)):
        c.rect(x, y, x + 1, y + 1, 'p').dot(x, y, '*')
    return c


def barrel_cactus():
    """a round cactus with a flower, 1 x 1"""
    c = shade(Canvas(16, 16, LEAF), 8.5, 13, 6.5, 2.3, False)
    for y in range(3, 15):
        h = 6.2 * (1 - ((y - 8.6) / 6.4) ** 2) ** .5
        for x in range(round(7.5 - h), round(7.5 + h) + 1):
            u = (x - 7.5) / h
            c.dot(x, y, 'K' if abs(x - 7.5) > h - .8 or y == 14 else 'd' if x % 3 == 0 else 'l' if u < -.3 else 'L' if u < .4 else 'D')
    return c.rect(6, 2, 9, 4, 'p').dot(7, 3, 'y').dot(8, 3, 'y')


def bones():
    """the ribs of something very large, half in the sand, 4 x 2"""
    c = Canvas(64, 32, KIT)
    for n, x in enumerate((6, 18, 30, 42, 54)):
        high = (13, 21, 25, 21, 12)[n]
        for k in range(high + 1):
            t = k / high
            a = x + round(5 * math.sin(t * 2.6)) - 2
            c.dot(a - 1, 29 - k, 'K').dot(a, 29 - k, '*').dot(a + 1, 29 - k, 'w' if t < .8 else '*').dot(a + 2, 29 - k, 'v').dot(a + 3, 29 - k, 'K')
        c.h_line(x - 1, x + 1, 28 - high, 'K')
    for x in range(1, 63):
        if x % 7 < 5:
            c.dot(x, 29, 'V').dot(x, 28, 'v').dot(x, 27, '*')
    return c


def boat(ink='c', dark='C'):
    """a fishing boat from the side, 4 x 3: a hull with a stripe, a wheelhouse, a mast"""
    c = Canvas(64, 48, KIT)
    c.v_line(40, 2, 24, 'K').v_line(41, 2, 24, 'T').rect(42, 3, 50, 7, 'r').h_line(42, 50, 8, 'q')
    for k in range(18):
        c.dot(40 - k, 5 + k, 'V')
    c.box(24, 14, 46, 32, 'K', '*').rect(25, 28, 45, 31, 'w').h_line(22, 48, 13, 'K').h_line(23, 47, 12, ink).h_line(23, 47, 11, 'K')
    for x in (27, 34, 41):
        c.box(x, 17, x + 4, 23, 'V', 'C').dot(x + 1, 18, 'c')
    for y in range(29, 46):
        t = (y - 29) / 16
        a, b = round(1 + 7 * t ** 1.6), round(62 - 9 * t ** 1.3)
        for x in range(a, b + 1):
            c.dot(x, y, 'K' if x in (a, b) or y in (29, 45) else '*' if y < 33 else ink if y < 37 else dark if y < 39 else 'w' if y < 42 else 'v')
    for x in (6, 14, 52):
        c.rect(x, 31, x + 3, 35, 'K').rect(x + 1, 32, x + 2, 34, 'y')
    for x in range(3, 60):
        if x % 5 < 3:
            c.dot(x, 46, '*')
    return c


def crane():
    """a harbour crane, 4 x 6: four red legs, a cabin, a jib that reaches out to the left, a hook"""
    c = Canvas(64, 96, KIT)
    for a, b in ((34, 30), (54, 58)):
        for y in range(44, 94):
            x = round(a + (b - a) * (y - 44) / 50)
            c.h_line(x - 2, x + 2, y, 'r').dot(x - 2, y, 'K').dot(x + 2, y, 'K').dot(x + 1, y, 'q')
        c.box(b - 4, 91, b + 4, 95, 'K', 'V')
    for y0 in (52, 66, 80):
        c.box(33, y0, 55, y0 + 3, 'K', 'r')
        for k in range(10):
            c.dot(34 + 2 * k, y0 + 3 + k, 'q').dot(35 + 2 * k, y0 + 3 + k, 'q')
    c.box(30, 30, 58, 45, 'K', 'y').rect(31, 42, 57, 44, 't').box(33, 33, 42, 40, 'V', 'C').rect(34, 34, 37, 35, 'c').rect(46, 33, 55, 40, '*').h_line(46, 55, 41, 'v')
    for x in range(2, 50):                                                 # the jib, a lattice
        y = 9 + round((x - 2) * .46)
        c.dot(x, y - 1, 'K').dot(x, y, 'r').dot(x, y + 1, 'q' if x % 4 else 'r').dot(x, y + 2, 'K' if x % 4 == 0 else 'r' if x % 4 == 2 else 0).dot(x, y + 4, 'q').dot(x, y + 5, 'K')
    c.v_line(46, 4, 30, 'K').v_line(47, 4, 30, 'r').v_line(48, 4, 30, 'K')
    for x in range(8, 47):
        c.dot(x, 11 - round((x - 8) * .18), 'V')
    c.v_line(5, 14, 46, 'K').box(2, 46, 8, 50, 'K', 'y').v_line(5, 51, 54, 'V').h_line(3, 5, 55, 'V').dot(3, 54, 'V')
    return c


def auction():
    """the auction hall, 10 x 7: an open front under striped cloth, a raised roof with a row of windows, a great board with a fish"""
    c = house('oooodooooo', rows=4, inset=22)
    hall = Canvas(160, c.h + 16, HOUSE)
    hall.px[16:, :] = c.px
    hall.rect(40, 22, 119, 38, 'w').box(40, 22, 119, 39, 'K').h_line(41, 118, 37, 'v').h_line(41, 118, 38, 'V')
    for x in range(44, 116, 12):
        hall.box(x, 26, x + 8, 34, 'V', 'G').h_line(x + 1, x + 7, 27, 'g').dot(x + 1, 28, 'g')
    roof(hall, 34, 125, 4, 25, 12)
    hall.box(57, 46, 102, 66, 'K', 'T').box(59, 48, 100, 64, 't', 'w')
    for x in range(66, 90):                                                # the fish
        h = 5.4 * max(0, 1 - ((x - 77) / 11.5) ** 2) ** .5
        hall.v_line(x, round(56 - h), round(56 + h), 'c').dot(x, round(56 + h), 'C')
    for k in range(6):
        hall.v_line(88 + k, 56 - k, 56 + k, 'c')
    return hall.rect(69, 54, 70, 55, 'K').v_line(74, 53, 58, 'C')


def nets():
    """a fishing net hung to dry between two posts, with floats, 3 x 2"""
    c = Canvas(48, 32, KIT)
    for x in (2, 43):
        c.box(x, 3, x + 2, 30, 'K', 't')
    for x in range(5, 43):
        sag = round(5 * math.sin((x - 5) / 37 * math.pi))
        for y in range(6 + sag, 24 + sag // 2):
            if (x + y) % 4 == 0 or (x - y) % 4 == 0:
                c.dot(x, y, 'C')
        c.dot(x, 5 + sag, 'K')
        if x % 7 == 3:
            c.rect(x - 1, 5 + sag, x + 1, 7 + sag, 'r').dot(x - 1, 5 + sag, '*')
    return c


def crates():
    """boxes of fish on ice, two and one on top, 2 x 2"""
    c = Canvas(32, 32, KIT)
    for x, y in ((1, 17), (16, 17), (8, 5)):
        c.box(x, y, x + 14, y + 13, 'K', 'c').rect(x + 1, y + 1, x + 13, y + 5, '*').h_line(x + 1, x + 13, y + 9, 'C').h_line(x + 1, x + 13, y + 12, 'C')
        for k in (2, 6, 10):
            c.h_line(x + k, x + k + 2, y + 3, 'V').dot(x + k + 3, y + 2, 'V').dot(x + k + 3, y + 4, 'V')
    return c
