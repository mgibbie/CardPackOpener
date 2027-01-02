"""The three lands of NORTH PROVINCE: a mint highland with birches and firs; a wood of golden bamboo between tan spires and violet pools; a bay in pastel where the cherries never stop."""
import math

from canvas import Canvas
from hisui import LEAF, ROCK, land as colours
from hisui_plants import shade
from paldea import KIT_COLOURS

GREY_SAND = 'fcfcf4 e4e4d4 b4b4a4 343840 b8a898 8c7c70 5c5050 d0d0c0 9c9c90 6c7070 ecece0 d8d8cc c0c0b0 9c9c90 7c7c78'
HIGHLAND = colours('b4e8cc 88d0ac 58a484 347058', '8cd498 489c6c 28684c 183c38', 'f4dcd8 dcb4b0 b88c90 906470 684858 483040',
                   'ecdcc8 d4c0ac b49c8c 80685c b47c68 8c5450 6c3c44 442434 f0c0a8 d89c88 b87468 885054 e8dcd8 c4b0b0 9c8488', 'd0f4fc 78c4e8 4c9cd8 3474b4 a0e0f0 7cc8e8',
                   stone='fcf8f4 ece4e0 d0c4c4 a89ca4 746878', flowers='ffffff f8dc60 b87ce0', moss='80b898 50846c', hole='201824', line='44303c',
                   sand=GREY_SAND, bark='ece4dc b4a49c 746468 3c3038', kit=KIT_COLOURS)
BAMBOO = colours('d0dc8c a8c464 7c984c 4c683c', 'd4cc5c 949c3c 5c702c 343f28', 'fce8c4 ecc890 cc9c68 a47450 785044 503438',
                 'f8ecd4 e8d4b4 c8ac88 94785c c89060 a06844 784838 50302c f8dca8 e4b87c c08c58 8c6040 ece0d0 ccb8a4 a08c7c', 'f0e0fc b48ce8 9068d0 6444a0 d0b0f4 b48ce8',
                 stone='fffcf0 f0e8d4 d8ccb4 b0a088 786c60', flowers='ffffff f87c64 b48ce8', moss='a8a858 707c40', hole='241824', line='483034',
                 sand='fcf4dc f0dcb4 c8a87c 382830 c49470 94684c 644438 e0c498 b08c68 7c6050 fcecc8 ecd8ac d4b888 b0946c 8c7050', bark='d4bc90 a0845c 6c5440 3c2c2c', kit=KIT_COLOURS)
PASTEL = colours('d0f4b8 a8e098 78bc80 4c8468', 'b0e888 68c07c 3c8864 285448', 'fcf0f0 f0d4dc d0a8bc a87c9c 7c5880 543c60',
                 'fcf0e0 f0dcd0 d0b4b0 98808c d0a0a0 a87484 805468 543850 fce8c8 f0cca8 d0a088 a07070 f4ecf0 d4c4d0 a898a8', 'e0fcfc 8cdcec 64bce4 4490c8 b0f0f4 90dcec',
                 stone='fffcfc f4ecf4 dcd0e0 b4a4c0 807090', flowers='ffffff fc9cc4 fce07c', moss='a0cc98 70a07c', hole='241c30', line='503c54',
                 sand='fffcf4 fcecdc dcc0b8 3c3040 d0a8a8 a47c8c 6c5068 f4dcd0 c8a0a4 906c80 fff8ec f4e4d8 e0c8c4 bca0a8 94788c', bark='d8b8b0 a88490 745868 3c2c44', kit=KIT_COLOURS)
GOLD = 'f8f4a0 dccc58 a09834 586028'
BLOOM = 'fce4f0 f8b4d4 d47cac 98507c'


def bamboo():
    """a stand of bamboo: five culms with their rings, leaves like blades at the top and here and there below; for a bank of gold"""
    c = shade(Canvas(32, 48, LEAF), 17, 44, 13, 3, False)
    for x0, top, foot, lean in ((20, 12, 42, .05), (4, 10, 43, -.03), (26, 8, 45, .03), (12, 4, 46, -.02), (18, 16, 46, .02)):
        for y in range(top, foot + 1):
            x = round(x0 + lean * (foot - y))
            ring = (y - foot) % 9 == 0
            for k, ink in enumerate('KlLdK' if not ring else 'KdDDK'):
                c.dot(x + k, y, ink)
            if (y - foot) % 9 == 1:
                c.h_line(x + 1, x + 2, y, 'l')
        c.h_line(x0, x0 + 4, foot, 'K')
    def blade(x, y, dx, dy, n):
        for i in range(n):
            a, b = round(x + dx * i), round(y + dy * i + .035 * i * i)
            w = 1 if i < 2 or i > n - 3 else 2
            for k in range(w + 1):
                c.dot(a, b + k, 'l' if k == 0 and i < n * .6 else 'L' if k < w else 'D')
    for cx, cy in ((15, 7), (29, 10), (6, 12), (22, 15), (3, 20), (28, 20)):
        for dx, dy in ((-1, .1), (-.9, .5), (1, .1), (.9, .5), (-.6, -.5), (.6, -.5), (0.2, .9)):
            blade(cx, cy, dx, dy, 9 if abs(dx) > .5 else 6)
    return c


def spire():
    """a needle of tan rock with level bands, 3 x 6"""
    c = Canvas(48, 96, ROCK)
    for x0, w, top, foot in ((30, 13, 44, 92), (7, 26, 3, 94)):
        for y in range(top, foot + 1):
            t = (y - top) / (foot - top)
            half = w / 2 * (.28 + .72 * t ** .7) + (1 if y % 13 < 4 else 0) + math.sin(y * .7 + x0) * .6
            mid = x0 + w / 2 + math.sin(y * .07 + x0) * 1.4
            for x in range(round(mid - half), round(mid + half) + 1):
                u = (x - mid) / half + (((x * 5 + y * 3) % 7) - 3) * .04
                band = y % 13 == 4
                k = 'abcde'[min(4, (0 if u < -.55 else 1 if u < -.1 else 2 if u < .35 else 3 if u < .7 else 4) + band)]
                c.dot(x, y, 'K' if abs(x - mid) > half - 1 or y == top else k)
    return c
