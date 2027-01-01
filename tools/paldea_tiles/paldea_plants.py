"""PALDEA's trees, in the letters of hisui.LEAF: round plane trees, silver olives, umbrella pines, palms, orange trees; cypresses one tile wide; agaves and pots."""
import math

from canvas import Canvas
from hisui import LEAF
from hisui_plants import shade, trunk, tufts

# the leaf bank in other leaves: the first four, then bark; the lawn's four stay the land's own


def bank(theme, leaves, bark=None, flowers=None):
    old = theme['leaf']
    return [*leaves.split(), *(bark.split() if bark else old[4:8]), *(flowers.split() if flowers else old[8:11]), *old[11:]]


OLIVE = 'dce4bc a4b488 6c8464 405444'
PINE = 'a8c864 68984c 3c6c44 244838'
CYPRESS = '74a45c 4c7c4c 2c5840 1c3c34'


def plane():
    """a plane tree: a high crown in big light heaps, a pale trunk with flakes of bark"""
    c = trunk(shade(Canvas(32, 48, LEAF), 17, 43, 13, 4), 13, 18, 30, 46, 'o', 2)
    c.rect(15, 34, 16, 36, 'e').rect(14, 40, 15, 42, 'e').dot(16, 39, 'o')
    crown = Canvas(32, 48, LEAF)
    tufts(crown, [(16, 6.5, 6), (8.5, 10.5, 6), (24, 10.5, 6), (16, 14, 6.5), (5.5, 18, 5), (26.8, 18, 4.8), (11, 20, 6), (21.5, 20.5, 6), (6, 26, 4.8), (26, 26, 5), (16, 27.5, 6.2), (10.5, 31, 4.2), (21.5, 31, 4.4)],
          'lLdD', 'D', (14, 17, 16))
    return c.paste(crown, 0, 0)


def olive():
    """an old olive: a thick twisted trunk that parts low down, a wide loose crown of small grey leaves. For a bank with OLIVE"""
    c = shade(Canvas(32, 48, LEAF), 17, 43.5, 13, 3.6)
    for y in range(24, 47):                                            # two stems that wind about each other
        t = (46 - y) / 22
        for side in (-1, 1):
            mid = 15.5 + side * (1.6 + t * t * 6.5) + math.sin(y * .55 + side) * .9
            half = 2.6 - t * .9 + (y > 43) * (y - 43)
            for x in range(int(mid - half), int(mid + half) + 1):
                k = (x - mid + half) / (2 * half)
                c.dot(x, y, 'K' if k < .13 or k > .87 else 'o' if k < .36 else 'e' if k < .6 else 'b')
    for x, y in ((14, 40), (17, 36), (15, 44), (18, 42)):
        c.dot(x, y, 'K').dot(x, y + 1, 'K')
    c.h_line(9, 22, 46, 'K')
    crown = Canvas(32, 48, LEAF)
    tufts(crown, [(12, 9, 5), (21, 8.5, 5), (5.8, 14, 4.6), (16.5, 14, 5.2), (27, 14, 4.2), (10.5, 19, 4.8), (22, 19.5, 5), (4.6, 21.5, 3.9), (28, 21, 3.4), (16.5, 23.5, 4.4), (9.4, 26, 3.6), (24.5, 26, 3.8)],
          'lLdD', 'D', (14, 15, 15))
    for x, y in ((8, 11), (19, 6), (14, 17), (24, 17), (7, 23), (20, 22), (26, 12)):              # light between the leaves
        crown.dot(x, y, 'l').dot(x + 1, y, 'l').dot(x + 2, y + 1, 'L')
    return c.paste(crown, 0, 0)


def pine():
    """an umbrella pine: a tall bare reddish trunk, boughs that spread like ribs, a flat broad crown. For a bank with PINE"""
    c = shade(Canvas(32, 48, LEAF), 17.5, 44, 12, 3)
    for y in range(18, 47):
        k = y > 43
        x0 = 14 + round(math.sin(y * .16) * 1.2) - k
        x1 = x0 + 4 + 2 * k
        c.h_line(x0, x1, y, 'e').dot(x0, y, 'K').dot(x1, y, 'K').dot(x0 + 1, y, 'o').dot(x1 - 1, y, 'b')
        if y % 4 == 1:
            c.dot(x0 + 2, y, 'b')
    for k in range(9):
        for s in (-1, 1):
            x = 16 + s * (1 + k)
            c.dot(x, 26 - k, 'e').dot(x, 27 - k, 'b').dot(x, 28 - k, 'K')
    crown = Canvas(32, 48, LEAF)
    for cx, cy, rx, ry in ((16, 14, 15.5, 6), (8, 12, 7.5, 5.4), (24, 12, 7.5, 5.4), (16, 8.5, 10.5, 6.8)):
        for y in range(48):
            for x in range(32):
                a, b = (x - cx) / rx, (y - cy) / ry
                n = ((x * 3 + y * 5) % 7 - 3) * .05 + (.09 if (x // 2 + y) % 3 == 0 else 0)
                if a * a + b * b <= 1 - abs(n) * .7:
                    f = a * .35 + b * .95 + n
                    crown.dot(x, y, 'l' if f < -.5 else 'L' if f < .02 else 'd' if f < .5 else 'D')
    return c.paste(crown, 0, 0)


def palm():
    """a date palm: a ringed trunk that leans a little, twelve fronds that arch over, fruit under the crown"""
    c = shade(Canvas(32, 48, LEAF), 18, 44, 10, 3)
    for y in range(14, 47):
        x0 = 13 + round(((46 - y) / 32) ** 2 * 1.6) - (y > 43)
        w = 4 + 2 * (y > 43)
        c.h_line(x0, x0 + w, y, 'e').dot(x0, y, 'K').dot(x0 + w, y, 'K').dot(x0 + 1, y, 'o').dot(x0 + w - 1, y, 'b')
        if y % 3 == 0:
            c.h_line(x0 + 1, x0 + w - 1, y, 'b')
    for ang, long in ((200, 15), (340, 15), (225, 15), (315, 15), (250, 13), (290, 13), (168, 14), (12, 14), (140, 13), (40, 13)):
        a = math.radians(ang)
        for k in range(long * 2):
            t = k / (long * 2 - 1)
            x = 16 + math.cos(a) * long * t
            y = 13 + math.sin(a) * long * t * .8 + 11 * t ** 2.4
            w = (1.1 + 2.4 * math.sin(min(1, t * 1.15) * math.pi)) if t < .97 else .6
            for j in range(int(-w), int(w) + 2):
                if (int(x) + j) % 3 or abs(j) < 2:
                    c.dot(int(x), int(y) + j, 'D' if j >= w - .6 else 'l' if j <= -w + 1 and ang > 180 else 'L' if j <= 0 else 'd')
    for x, y in ((13, 15), (18, 15), (15, 17), (12, 17), (19, 17)):
        c.rect(x, y, x + 1, y + 1, 'y').dot(x + 1, y + 1, 'K')
    return c.art(14, 11, [' lL ', 'lLLd', ' dd '])


def cypress():
    """a cypress, 16 x 32: a dark flame on a short foot, lit along its left side. For a bank with CYPRESS"""
    c = shade(Canvas(16, 32, LEAF), 9, 28.5, 6, 2.4)
    c.rect(6, 27, 9, 30, 'b').v_line(6, 27, 30, 'K').v_line(9, 27, 30, 'K').h_line(6, 9, 30, 'K')
    for y in range(0, 29):
        t = y / 28
        half = 5.6 * math.sin(min(1, t * 1.02 + .04) * math.pi * .62) ** .8 if y < 26 else 5.4 - (y - 25) * 1.1
        for x in range(16):
            d = x - 7.5
            e = half + ((y * 5 + (x > 7) * 3) % 4 == 0) * .7
            if abs(d) <= e:
                f = d / max(1, half) + ((x * 2 + y) % 5 - 2) * .13
                c.dot(x, y, 'D' if abs(d) > e - 1 and d > 0 else 'l' if f < -.62 else 'L' if f < -.1 else 'd' if f < .5 else 'D')
    return c


def agave():
    """an agave, 1 x 1: stiff grey blades in a rosette"""
    c = shade(Canvas(16, 16, LEAF), 8.5, 13, 7, 2.3, False)
    for dx, top in ((-7, 7), (7, 7), (-6, 3), (6, 3), (-3, 1), (3, 1), (0, 0)):
        for k in range(13):
            t = k / 12
            x, y = 7.5 + dx * (1 - t), top + (13 - top) * t
            c.dot(round(x), round(y), 'l' if dx < 0 else 'L').dot(round(x) + 1, round(y), 'd' if dx <= 0 else 'D')
    return c.h_line(5, 10, 14, 'D')


def orange():
    """an orange tree, 2 x 2"""
    from hisui_plants import fruit_tree
    return fruit_tree('p')
