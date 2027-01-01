"""The high heath in the SW: white rock, brown turf, purple heather; the LEAKING TOWER; and the coral town with its kiln and its blue pots."""
import math

from canvas import Canvas
from hisui import ROCK, land as colours
from paldea import EARTH, KIT_COLOURS, SAND_COLOURS
from paldea_kit import KIT

HEATH = colours('dcd890 bcb870 94945c 6c7048', 'bcc864 84984c 54703c 344c34', 'fcfcf4 ececec d4d4d8 aab0bc 7c8494 545a6c',
                EARTH + ' a87c54 84603f 644830 483430 f4e090 e0c468 bc9848 906c38 e8e4e0 c8c4c4 94949c', 'd0f4fc 70bce8 58a4e0 3c7cbc a0e0f0 80ccec',
                stone='ffffff f0eeea d4d2d4 a8a8b4 74788c', flowers='ffffff f8dc58 c47cd0', moss='a8b46c 747c44', hole='20202c', line='3c3c4c',
                sand=SAND_COLOURS, bark='c8b494 907458 685044 3c2c30', kit=KIT_COLOURS)
HEATHER = 'bca4b8 9c6ca4 74507c 4c3c5c', None, 'ecc8f4 f4e0a0 d08cdc'          # a bank for garden.beds: its very leaves are purple
CORAL = '40302c ffb49c f48068 cc5844 8c3834 fffcf4 ece8e0 c8c4c0 8c8890 b07c50 70482c a8dcf0 4c7ca4 5c94dc 2c509c'.split()


def leaning():
    """the LEAKING TOWER: a round tower of white stone that leans E, half sunk, water out of its windows. 5 x 9, in the rock bank; it stands in water"""
    c = Canvas(80, 144, ROCK)
    for y in range(4, 138):
        t = (138 - y) / 134
        m = 31 + 17 * t                                                 # its middle line leans
        half = 19 - 4 * t + (2.4 if 30 <= y <= 36 or 74 <= y <= 79 or 112 <= y <= 117 else 0) + (3 if y < 16 else 0)
        for x in range(round(m - half), round(m + half) + 1):
            u = (x - m) / half
            k = 'K' if abs(x - m) > half - 1 else '*' if u < -.6 else 's' if u < .1 else 't' if u < .6 else 'u'
            row = y // 7
            if k not in 'K' and (y % 7 == 0 or (round(x - m) + row % 2 * 5) % 10 == 0):
                k = {'*': 's', 's': 't', 't': 'u', 'u': 'v'}[k]
            if y in (30, 36, 74, 79, 112, 117):
                k = 'K'
            c.dot(x, y, k)
    for y in range(4, 11):                                              # teeth round the top, two of them gone
        t = (138 - y) / 134
        for x in range(80):
            if (x // 5) % 2 == 0 and abs(x - 31 - 17 * t) < 19 and y < 9 or x in range(50, 62) and y < 8:
                c.dot(x, y, ' ')
    for y0, dx in ((44, -6), (44, 7), (88, -7), (88, 5)):               # windows
        m = 31 + 17 * (138 - y0) / 134 + dx
        for y in range(y0, y0 + 15):
            h = 3.5 if y > y0 + 3 else 3.5 * (1 - ((y0 + 3.5 - y) / 4) ** 2) ** .5
            for x in range(round(m - h), round(m + h) + 1):
                c.dot(x, y, 'x')
    for y in range(128, 144):                                           # the water closes round its foot
        for x in range(80):
            if c.px[y, x] and y > 134 + 2 * math.sin(x * .6):
                c.px[y, x] = 0
    return c


def drips():
    """what runs out of the windows, for the bank sea: same size as the tower"""
    from hisui import SEA
    c = Canvas(80, 144, SEA)
    light, dark = 'q', 's'
    for y0, dx in ((101, -7), (101, 5)):        # the lower pair only: a row over the player takes one layer
        m = 31 + 17 * (138 - y0) / 134 + dx
        for y in range(y0, 128):
            w = 2
            for x in range(round(m) - w, round(m) + w + 1):
                c.dot(x, y, light if (x + y // 3) % 3 else dark)
    return c


def kiln():
    """a potter's kiln: a dome of brick with a red mouth, 3 x 3"""
    c = Canvas(48, 48, KIT)
    for y in range(6, 46):
        h = 21 * (1 - ((46 - y) / 41) ** 2.4) ** .42 if y < 46 else 21
        for x in range(round(23.5 - h), round(23.5 + h) + 1):
            e = abs(x - 23.5) > h - 1.1 or y in (6, 45)
            brick = y % 6 == 0 or (x + (y // 6 % 2) * 5) % 10 == 0
            c.dot(x, y, 'K' if e else 'T' if brick else 't' if x < 32 else 'T' if (x + y) % 2 else 't')
    c.box(19, 0, 28, 8, 'K', 'T').h_line(20, 27, 1, 't')
    for y in range(27, 46):
        h = 8 if y > 33 else 8 * (1 - ((34 - y) / 8) ** 2) ** .5
        for x in range(round(23.5 - h), round(23.5 + h) + 1):
            d = math.hypot((x - 23.5) / 8, (y - 43) / 13)
            c.dot(x, y, 'K' if abs(x - 23.5) > h - 1.1 or y == 27 else 'y' if d < .45 else 'r' if d < .8 else 'q')
    return c


def jars(ink='c', dark='C'):
    """a big jar and a small one, glazed, 1 x 1"""
    c = Canvas(16, 16, KIT)
    for cx, top, r in ((6, 1, 4.6), (12, 7, 2.9)):
        for y in range(top, 16):
            t = (y - top) / (15 - top)
            h = r * (.55 if t < .18 else .45 + .6 * math.sin(math.pi * min(1, t * .9 + .05)))
            for x in range(round(cx - h), round(cx + h) + 1):
                e = abs(x - cx) > h - .9 or y in (top, 15)
                c.dot(x, y, 'K' if e else '*' if x < cx - h * .3 and .25 < t < .6 else ink if x <= cx + h * .3 else dark)
    return c


def pillar():
    """the one tall pillar by the court, 1 x 5, a BALL on its top"""
    c = Canvas(16, 80, KIT)
    c.box(1, 70, 14, 79, 'K', 'v').h_line(2, 13, 71, 'w')
    c.rect(4, 16, 11, 69, 'w').v_line(4, 16, 69, 'K').v_line(11, 16, 69, 'K').v_line(5, 16, 69, '*').rect(9, 16, 10, 69, 'v')
    for y in (28, 42, 56):
        c.h_line(5, 10, y, 'V')
    for y in range(1, 16):
        for x in range(0, 16):
            d = math.hypot(x - 7.5, y - 8)
            if d < 7.4:
                c.dot(x, y, 'K' if d > 6.2 or abs(y - 8) < .6 and d > 2 or 2 <= d < 3 else '*' if d < 2 or y > 8 else 'r')
    return c
