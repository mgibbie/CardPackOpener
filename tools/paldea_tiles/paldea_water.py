"""The towns of the west: CASCARRAFA in white and blue tiles under date palms, MEDALI in brick and plaster round its eatery; the grey-green moor between them."""
import math

from build import Layer
from canvas import Canvas
from hisui import land as colours
from paldea import KIT_COLOURS, SAND_COLOURS
from paldea_houses import HOUSE, house

OASIS = colours('dce4a0 bccc80 90a45c 647848', 'b8d070 7ca850 4c7c4c 2c5040', 'fcfcfc e8f0f4 c4d4e0 90a8c0 6080a0 405878',
                'f8ecc8 ecd8a8 ccac7c a08058 a87c54 84603f 644830 483430 f4e090 e0c468 bc9848 906c38 f0f0e8 ccccc4 9c9c9c', 'f0fcfc 7cdcf0 48b8e4 2c80bc a8f0f8 78d4ec',
                stone='ffffff f0f4f4 d4e0e8 a4bccc 7490a8', flowers='ffffff f86c84 f8c858', moss='94bc78 608858', hole='1c2434', line='34405c',
                sand=SAND_COLOURS, bark='d4b080 a07c50 705438 3c3028', kit=KIT_COLOURS)
WHITE = '30344c a4e0f8 5cb0e4 3c80c0 285890 ffffff f0f4f8 ccd8e4 90a4bc c09060 80583c b8ecfc 3c6c98 f0a848 b86c34'.split()
PLATEAU = colours('ccdc98 b0c478 84a05c 5c7448', 'b4c868 7ca050 50784c 305040', 'f4e8d8 dcc8b0 bca488 947c68 6c5850 4c3c3c',
                  'f0e0c0 dcc8a0 b89c74 8c7054 a08870 7c6858 5c4c44 403434 f4e090 e0c468 bc9848 906c38 ece4d8 c8bcac 988c80', 'd0f4fc 74c0e4 50a4d8 347cb4 a0e0f0 7cc8e0',
                  stone='fcf4e8 f0e0c8 d8c4a4 b09878 806c58', flowers='ffffff fcd050 e87058', moss='a8b860 747c48', hole='241c20', line='403434',
                  sand=SAND_COLOURS, bark='ccac84 947454 684c3c 382828', kit=KIT_COLOURS)
# brown tiles and cream walls with timber; brick
TIMBER = '342828 b88c6c 90644c 6c4840 4c3434 fcf0d8 ecdcb8 ccb48c 9c7c60 a87048 6c4430 fce8a8 7c6448 d85c48 943838'.split()
BRICKS = '342428 8cb494 64907c 44685c 304848 f4c49c d48c68 b0644c 84443c e8d4b0 9c7c60 b8e4f0 446c84 e8b04c a8702c'.split()
MOOR = colours('b8cca8 9cb48c 708c70 506858', '98ac78 6c8860 4c6854 304844', 'f0e8e4 d4c8c8 aca0a8 807884 5c5868 403c4c',
               'e4d8c4 ccbca4 a08c7c 746460 948478 746660 544c4c 3c3438 d8d098 bcb078 94885c 6c6044 e8e4e0 c0bcbc 908c94', 'd8f0f4 74acc4 5490b0 38688c 94ccd8 74b4c8',
               stone='f8f8f4 dcdcdc b4b8c0 84889c 5c6078', flowers='ffffff c89cdc f4d468', moss='98a878 687c5c', hole='1c1a24', line='38343c',
               sand=SAND_COLOURS, bark='c0a894 88746c 5c4c4c 302830', kit=KIT_COLOURS)
OAKS = '90a870 64845c 445c50 2c403c'

LIFT = {' ': 0, 'K': 1, '1': 2, '2': 3, '3': 4, '4': 5, 'g': 6, 'G': 7, 'h': 8, '*': 9, 'r': 10, 'R': 11, 'y': 12}
LIFT_COLOURS = '24283c f0f4f8 ccd4e0 98a4b8 687490 8cf0f0 3c9cc0 2c4468 ffffff f0785c a84448 fcd864 000000 000000 000000'.split()


def lift():
    """the lift tower over the crater's gate: a smooth drum with a ring of light and one steel door, 5 x 8"""
    c = Canvas(80, 128, LIFT)
    for y in range(10, 126):
        half = 33 if y > 104 else 27 if y > 30 else 33 if y > 18 else 33 - (18 - y) * 1.6
        for x in range(round(39.5 - half), round(39.5 + half) + 1):
            u = (x - 39.5) / half
            c.dot(x, y, 'K' if abs(u) > 1 - 1.1 / half else '1' if u < -.45 else '2' if u < .2 else '3' if u < .68 else '4')
    for y in (18, 30, 104):
        c.h_line(8, 71, y, 'K')
    for y0, y1 in ((20, 27), (96, 101)):
        c.rect(14 if y0 > 30 else 8, y0, 65 if y0 > 30 else 71, y1, 'G').h_line(15 if y0 > 30 else 9, 64 if y0 > 30 else 70, y0 + 2, 'g').h_line(15 if y0 > 30 else 9, 64 if y0 > 30 else 70, y0 + 3, '*').h_line(14, 65, y1, 'h')
    for y in range(44, 94, 16):                                            # plates, and a tall window
        c.h_line(14, 65, y, '4')
    c.box(34, 36, 45, 90, 'K', 'h')
    for y in range(38, 90, 6):
        c.rect(36, y, 43, y + 3, 'G').h_line(36, 43, y, 'g')
    c.box(28, 102, 51, 126, 'K', '4').rect(30, 105, 38, 125, '3').rect(41, 105, 49, 125, '3').v_line(39, 104, 125, 'K').v_line(40, 104, 125, 'K').h_line(30, 49, 104, '1')
    for x in range(30, 50, 5):
        c.rect(x, 113, x + 2, 115, 'y').rect(x + 3, 113, x + 4, 115, 'K')
    c.v_line(39, 0, 10, 'K').v_line(40, 0, 10, '2').rect(38, 0, 41, 2, 'r')
    return c


def eatery():
    """the Treasure Eatery: a broad low house of timber, a hipped brown roof, a red cloth over the door, paper lanterns; 9 x 6"""
    c = house('wwoodooww', 'bwbwbwbwb', 3, inset=18)
    for x in range(64, 80):                                                # the cloth over the door, cut in three
        for y in range(67, 79 - (x % 5 == 4) * 9):
            c.dot(x, y, 'c' if y > 68 else 'C')
    for x in (40, 96):
        for y in range(58, 74):
            h = 5 * (1 - ((y - 65.5) / 8.5) ** 2) ** .5
            for k in range(round(-h), round(h) + 1):
                c.dot(x + 4 + k, y, 'K' if abs(k) > h - 1 else 'C' if y % 4 == 0 else 'c')
        c.h_line(x + 2, x + 6, 57, 'K').h_line(x + 2, x + 6, 74, 'K').v_line(x + 4, 54, 57, 'K')
    c.box(52, 34, 91, 48, 'K', 'T').box(54, 36, 89, 46, 't', 'w')            # a board with a bowl and steam: no letters
    for k in range(-8, 9):
        c.v_line(72 + k, 40, 44 - abs(k) // 3, 'c')
    return c.h_line(63, 81, 39, 'K').v_line(68, 36, 37, 'V').v_line(72, 35, 37, 'V').v_line(76, 36, 37, 'V')


def basin():
    """a round basin of white and blue tiles with one jet, 5 x 4"""
    from paldea_city import fountain
    return fountain()


def tiles_():
    """a picture in the paving: blue and white tiles, 3 x 3, in the letters of the houses' bank"""
    c = Canvas(48, 48, HOUSE)
    for y in range(48):
        for x in range(48):
            u, v = abs(x - 23.5), abs(y - 23.5)
            d, m = math.hypot(u, v), (int(u) * 3 + int(v) * 5) % 8
            k = 'Q' if 21.5 < d < 23.5 or 8 < d < 9.5 else 'w' if d < 2.5 else 'R' if (u * v) ** .5 < 3.4 and d < 20 else 'r' if abs(u - v) < 2.5 and d < 18 else 'w' if d < 21.5 else ' '
            c.dot(x, y, k if m or k != 'w' else 'W')
    return c
