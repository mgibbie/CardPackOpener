"""TAGTREE THICKET and DALIZAPA PASSAGE: a dark forest whose trunks are daubed with bright paws; a high pale pass with snow and hot springs."""
from canvas import Canvas
from hisui import LEAF, land as colours
from paldea import KIT_COLOURS, SAND_COLOURS
import paldea_plants as plants

DARK = colours('88b488 689870 48785c 305448', '58947c 3c7064 28504c 18343c', 'd8dce0 b0b8c0 88909c 646c7c 485060 343848',
               'd0c8a8 b0a488 88806c 645c54 847058 685448 504038 382c30 dcd090 b8a868 908050 685838 d8dcd8 b0b8b4 808c88', 'c8f0f4 60acc0 4490a8 2c6c88 80ccd0 64b0bc',
               stone='f0f4f4 d0d8dc a8b4bc 7c8894 585f70', flowers='f8fcfc 50e0d8 f078c0', moss='78a080 4c7460', hole='14141c', line='282c38',
               sand=SAND_COLOURS, bark='b0a090 786c68 544850 241f2c', kit=KIT_COLOURS)
THICKET = '4c8c7c 306460 20464c 142c38'
PASS = colours('d0d8b0 b4bf94 8c9c7c 647460', 'a8c088 789870 4c7060 344c4c', 'fcfcf8 e8e8e8 ccccd4 a0a4b4 74788c 505468',
               'ece4d4 d0c8b8 a8a098 7c7878 988c84 746c6c 585458 403c48 e0dcb0 c0b890 948c70 68644c f0f0f0 ccd0d8 989ca8', 'f0fffc 9ce4dc 78ccc8 4c9ca4 c8f4ec a4e0d8',
               stone='ffffff f0f4fc d8e0f0 b0bcd8 8490b0', flowers='ffffff b8c8fc f8d060', moss='a8b888 748868', hole='24202c', line='40404c',
               sand=SAND_COLOURS, bark='c8b4a0 8c7c74 645458 342c38', kit=KIT_COLOURS)
FIRS = '98b890 648c78 406460 283f48'


def painted(ink='y'):
    """a dark plane tree, a bright paw daubed on its trunk and two on its crown; 2 x 3"""
    c = plants.plane()
    for x, y in ((14, 36), (7, 18), (20, 24)):
        c.rect(x, y + 2, x + 4, y + 5, ink).dot(x, y + 5, ' ' if False else ink)
        for k in (0, 2, 4):
            c.dot(x + k, y, ink).dot(x + k, y + 1, ink) if k == 2 else c.dot(x + k, y + 1, ink)
        c.h_line(x + 1, x + 3, y + 6, ink)
    return c


def paws(ink='y'):
    """a paw daubed on the ground, 1 x 1"""
    c = Canvas(16, 16, LEAF)
    c.rect(5, 7, 10, 11, ink).h_line(6, 9, 12, ink)
    for x, y in ((3, 5), (6, 3), (9, 3), (12, 5)):
        c.rect(x, y, x + 1, y + 1, ink)
    return c


def steam():
    """a cloud of steam over a hot spring, 2 x 2, in the letters of the rock bank"""
    import math

    from hisui import ROCK
    c = Canvas(32, 32, ROCK)
    puffs = (9, 22, 7, 5), (20, 23, 8, 5), (14, 15, 6, 5), (22, 12, 5, 4), (15, 6, 3, 3)
    for y in range(32):
        for x in range(32):
            d = min(math.hypot((x - cx) / rx, (y - cy) / ry) for cx, cy, rx, ry in puffs)
            low = min(((y - cy) / ry for cx, cy, rx, ry in puffs if math.hypot((x - cx) / rx, (y - cy) / ry) <= 1), default=0)
            if d <= 1:
                c.dot(x, y, 't' if low > .62 else 's' if low > .2 else '*')
    return c
