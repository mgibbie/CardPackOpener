"""CASSEROYA LAKE and the SOCARRAT TRAIL: blue-green shores and grey-blue rock round a great lake; dark pines on a floor of needles, rocks wound like shells."""
import math

from canvas import Canvas
from hisui import ROCK, land as colours
from paldea import KIT_COLOURS, SAND_COLOURS

LAKE = colours('b4e0a8 8cc490 5c9c7c 3c6c64', 'a0d480 5ca868 347c60 20504c', 'ecf0f0 c8d4dc 9cacbc 708098 50587c 383c58',
               'f0e4cc d8c8a8 b0a080 887864 987c60 786050 5a4840 3c3038 e8d898 d0b870 a88c50 806438 e4e4e4 b8bcc4 888c9c', 'e0fcfc 70c8e8 44a0dc 2c70b0 a0e0f4 78c8e8',
               stone='f8fcfc dce4e8 b4c0cc 848ea4 5c6480', flowers='ffffff 8cb4f8 f8e068', moss='88b894 587c68', hole='181c2c', line='2c3048',
               sand=SAND_COLOURS, bark='c8a888 90705c 604c48 302838', kit=KIT_COLOURS)
WILLOW = 'b8e4a8 74b88c 448070 285454'
NEEDLES = colours('b0c484 88a468 5c7c54 3c5448', '84b074 4c8060 2c5c50 18383c', 'f0e8e0 d0c4c0 a49898 786e78 544c5c 383444',
                  'dcb890 c09870 987054 70503f a07c5c 7c5c48 584038 382c30 e4d898 c4a868 988048 705c34 e4e0dc b8b4b4 88868c', 'd8f4f8 68b4cc 4890b4 306490 94d0dc 70b4cc',
                  stone='fcfcf8 e4e0dc c0b8b8 8c8490 645c6c', flowers='ffffff e8a0d0 f4d060', moss='80a068 506c48', hole='181420', line='302c38',
                  sand=SAND_COLOURS, bark='c49878 8c6450 5c4440 2c2430', kit=KIT_COLOURS)


def hourglass():
    """the titan's landmark: a rock shaped like an egg-timer, 4 x 6"""
    c = Canvas(64, 96, ROCK)
    for y in range(2, 94):
        t = (y - 2) / 91
        half = 8 + 21 * abs(2 * t - .96) ** 1.5 if 0 < t else 8
        half += math.sin(y * .9) * .8 + (1.6 if y % 11 < 2 else 0)
        if y < 7:
            half -= (7 - y) * 2.6
        if y > 88:
            half += 1.5
        mid = 31.5 + math.sin(y * .07) * 1.6
        for x in range(round(mid - half), round(mid + half) + 1):
            u = (x - mid) / half + (((x * 3 + y * 7) % 5) - 2) * .05
            edge = abs(x - mid) > half - 1 or y in (2, 93)
            layer = y % 11 == 1
            c.dot(x, y, 'K' if edge else 'e' if layer and u > -.2 else 'd' if layer else 'a' if u < -.55 else 'b' if u < 0 else 'c' if u < .5 else 'd')
    for x, y, n in ((24, 22, 6), (38, 34, 5), (20, 76, 7), (40, 82, 6)):
        for k in range(n):
            c.dot(x + k // 2, y + k, 'e')
    return c


def shell():
    """a rock wound like a shell, 3 x 3"""
    c = Canvas(48, 48, ROCK)
    for y in range(48):
        for x in range(48):
            u, v = x - 23.5, (y - 25) * 1.08
            r = math.hypot(u, v)
            edge = 21 + math.sin(math.atan2(v, u) * 5) * .9
            if r > edge:
                continue
            a = math.atan2(v, u)
            s = (r - a * 6.4 / (2 * math.pi)) % 6.4
            lit = (-u - v) / 30
            c.dot(x, y, 'K' if r > edge - 1.1 else 'e' if s < 1.2 else 'a' if s < 2.6 and lit > -.3 else 'b' if s < 4.4 and lit > -.5 else 'c' if lit > -.6 else 'd')
    for x in range(4, 44):
        if c.px[43, x] == 0:
            c.dot(x, 44, 'd' if x % 3 else 'K')
    return c


def rope_bridge(length=6):
    """a bridge of planks on ropes, W to E, `length` x 3: one walks the middle row"""
    from paldea_kit import KIT
    c = Canvas(length * 16, 48, KIT)
    for x in range(length * 16):
        sag = round(2 * math.sin(math.pi * (x + .5) / (length * 16)))
        for y in range(15 + sag, 31 + sag):
            c.dot(x, y, 'K' if y in (15 + sag, 30 + sag) or x % 8 == 7 else 't' if y < 18 + sag or x % 8 == 0 else 'T')
        for y0 in (7, 33):
            c.dot(x, y0 + sag, 'K').dot(x, y0 + 1 + sag, 't')
        if x % 16 == 8:
            c.v_line(x, 8 + sag, 15 + sag, 'V').v_line(x, 30 + sag, 34 + sag, 'V')
    for x in (0, length * 16 - 5):
        for y in (2, 28):
            c.box(x, y, x + 4, y + 14, 'K', 't')
    return c
