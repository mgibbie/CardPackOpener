"""Small things of PALDEA in the bank `kit` (hisui.KIT, in our colours): white fences and rails, iron lamps, pots, benches, parasols, signs, and the open-air CENTER."""
import math

from build import Layer
from canvas import Canvas
from hisui import KIT, LEAF
from hisui_plants import fence, shade, tufts

KIT = {**KIT, 'r': 11, 'y': 12, '1': 13, 'q': 14, 'G': 15}


def put(s, name, canvas, over=0, bank='kit', **more):
    s.thing(name, [Layer(canvas, bank)], over, **more)
    return s


# ---- fences ------------------------------------------------------------------------------------------------------------------------------

def pickets(near):
    """a low white fence: round-headed pales on two rails"""
    c = Canvas(16, 16, KIT)
    east, west, north, south = (bool(near & b) for b in (2, 8, 1, 4))
    for on, a, b in ((west, 0, 7), (east, 8, 15)):
        if on:
            c.rect(a, 6, b, 7, 'w').h_line(a, b, 8, 'V').rect(a, 11, b, 11, 'w').h_line(a, b, 12, 'V')
            for x in range(a, b + 1):
                if x % 4 in (1, 2):
                    c.v_line(x, 4, 13, '*' if x % 4 == 1 else 'v').dot(x, 3, 'V').dot(x, 14, 'K')
    if north or south:
        for y in range(0 if north else 4, 16 if south else 12):
            c.h_line(6, 9, y, '*').dot(6, y, 'V').dot(9, y, 'V').dot(8, y, 'w')
            if y % 4 == 3:
                c.h_line(6, 9, y, 'v')
    c.rect(6, 3, 9, 13, '*').v_line(9, 3, 13, 'v').v_line(5, 3, 13, 'V').v_line(10, 3, 13, 'V').h_line(6, 9, 2, 'V').h_line(5, 10, 14, 'K').h_line(6, 9, 4, 'w')
    return c


def rail(near):
    """the white rail along a cliff road: posts, two thin bars, the land seen through it"""
    c = Canvas(16, 16, KIT)
    for bit, a, b in ((8, 0, 6), (2, 9, 15)):
        if near & bit:
            for y in (4, 9):
                c.h_line(a, b, y, '*').h_line(a, b, y + 1, 'v').h_line(a, b, y + 2, 'V')
    for bit, a, b in ((1, 0, 3), (4, 12, 15)):
        if near & bit:
            c.v_line(6, a, b, 'V').v_line(7, a, b, '*').v_line(8, a, b, 'v').v_line(9, a, b, 'V')
    return c.rect(6, 2, 9, 14, '*').v_line(5, 2, 14, 'V').v_line(10, 2, 14, 'V').v_line(9, 2, 14, 'v').h_line(6, 9, 1, 'V').h_line(5, 10, 15, 'K').h_line(6, 8, 3, 'w')


def fences(s, grounds='lawn'):
    fence(s, '=', 'kit', pickets, 'low white fence', grounds)
    fence(s, '|', 'kit', rail, 'white rail', grounds)


# ---- light, signs, seats -----------------------------------------------------------------------------------------------------------------

def lamp():
    """a street lamp of black iron, 1 x 2"""
    c = Canvas(16, 32, KIT)
    c.rect(7, 12, 8, 28, 'V').v_line(6, 12, 28, 'K').v_line(9, 12, 28, 'K').rect(5, 28, 10, 30, 'V').box(4, 28, 11, 30, 'K').h_line(5, 10, 29, 'V')
    c.box(4, 4, 11, 11, 'K', '1').rect(5, 9, 10, 10, 'y').v_line(7, 5, 10, '*').h_line(5, 10, 3, 'K').h_line(6, 9, 2, 'K').h_line(3, 12, 4, 'K').rect(7, 0, 8, 1, 'K').h_line(5, 10, 12, 'K')
    return c.h_line(4, 11, 18, 'K').dot(4, 17, 'K').dot(11, 17, 'K')


def sign():
    """a board on two legs, 1 x 1"""
    c = Canvas(16, 16, KIT)
    c.v_line(4, 11, 14, 'K').v_line(5, 11, 14, 'T').v_line(10, 11, 14, 'T').v_line(11, 11, 14, 'K')
    c.box(1, 1, 14, 11, 'K', 't').h_line(2, 13, 2, 'y').h_line(2, 13, 10, 'T')
    for y, a, b in ((4, 4, 11), (6, 3, 9), (8, 5, 12)):
        c.h_line(a, b, y, 'u')
    return c


def pot(ink='r', dark='q'):
    """a clay pot of flowers, 1 x 1. In the leaf bank the green, in kit the pot: one bank only, so the green is the kit's"""
    c = Canvas(16, 16, KIT)
    c.rect(4, 9, 11, 14, 't').h_line(3, 12, 8, 'K').h_line(3, 12, 9, 't').h_line(4, 11, 10, 'T').v_line(3, 9, 10, 'K').v_line(12, 9, 10, 'K').v_line(4, 11, 13, 'K').v_line(11, 11, 13, 'K').h_line(5, 10, 14, 'K').v_line(10, 11, 13, 'T')
    for y in range(1, 9):
        for x in range(2, 14):
            if math.hypot((x - 7.5) / 6, (y - 5) / 4.2) <= 1:
                c.dot(x, y, 'G')
    for x, y in ((3, 4), (6, 1), (9, 3), (12, 5), (5, 6), (8, 6)):
        c.rect(x - 1, y, x + 1, y + 1, ink).dot(x - 1, y + 1, dark).dot(x, y, '1')
    return c


def bench():
    """2 x 1"""
    c = Canvas(32, 16, KIT)
    for x in (4, 26):
        c.rect(x, 3, x + 1, 14, 'K').rect(x - 1, 9, x + 2, 10, 'K')
    for y in (2, 5):
        c.box(1, y, 30, y + 2, 'K', 't')
    c.box(1, 8, 30, 12, 'K', 't').h_line(2, 29, 10, 'T').h_line(2, 29, 11, 'T')
    return c


def parasol(ink='r', dark='q'):
    """a cafe table under a striped parasol, 2 x 2"""
    c = Canvas(32, 32, KIT)
    c.rect(15, 14, 16, 28, 'v').v_line(14, 14, 28, 'K').v_line(17, 14, 28, 'K')
    for x0 in (2, 24):
        c.box(x0, 20, x0 + 5, 28, 'K', 't').h_line(x0 + 1, x0 + 4, 24, 'T')
    for y in range(18, 26):
        for x in range(8, 24):
            d = math.hypot((x - 15.5) / 7.6, (y - 21) / 3.4)
            if d <= 1:
                c.dot(x, y, 'K' if d > .84 else '*' if y < 22 else 'w')
    c.rect(11, 29, 20, 30, 'V').h_line(11, 20, 31, 'K')
    for y in range(0, 17):
        half = 15.5 * math.sin(min(1, (y + 1) / 15) * math.pi / 2)
        for x in range(32):
            d = x - 15.5
            if abs(d) <= half:
                n = int((math.asin(max(-1, min(1, d / max(half, 1)))) / math.pi + .5) * 7.99)
                edge = abs(d) > half - 1 or y > 13 + (n % 2)
                c.dot(x, y, 'K' if edge else (ink if n % 2 else '*') if d < half * .3 else (dark if n % 2 else 'v'))
    return c


def crate(fruit='y'):
    """a box of fruit, 1 x 1"""
    c = Canvas(16, 16, KIT)
    c.box(1, 5, 14, 14, 'K', 't').h_line(2, 13, 8, 'T').h_line(2, 13, 11, 'T').h_line(2, 13, 9, 'u')
    for x, y in ((2, 4), (6, 3), (10, 4), (4, 1), (8, 1)):
        c.rect(x, y, x + 3, y + 3, fruit).dot(x, y, '1').dot(x + 3, y + 3, 'K').dot(x, y + 3, 'K').dot(x + 3, y, 'K')
    return c


# ---- the CENTER under the open sky ---------------------------------------------------------------------------------------------------------

def centre():
    """A round counter under a red roof, 5 x 4: nurse in the middle, a shelf of goods to the left, the TM Machine to the right; nothing to walk into"""
    c = Canvas(80, 64, KIT)
    for x in (6, 70):                                                  # the pillars
        c.box(x, 26, x + 4, 60, 'K', 'w').v_line(x + 1, 27, 59, '*').v_line(x + 3, 27, 59, 'v')
    c.rect(11, 28, 69, 44, 'V').rect(11, 28, 69, 32, 'K')              # the dark behind
    c.box(13, 32, 27, 44, 'K', 'u')
    for y in (35, 39):
        c.h_line(14, 26, y + 2, 't')
        for k, x in enumerate(range(15, 26, 4)):
            c.rect(x, y - 1, x + 2, y + 1, 'cry'[(k + y) % 3]).dot(x, y - 1, '*')
    c.box(53, 30, 66, 44, 'K', 'c').rect(55, 32, 64, 38, 'C').h_line(56, 62, 34, '1').h_line(56, 60, 36, '1').rect(56, 40, 58, 41, 'r').rect(61, 40, 63, 41, 'y')
    c.rect(31, 31, 49, 44, 'w').v_line(30, 31, 44, 'K').v_line(50, 31, 44, 'K').box(36, 33, 44, 40, 'V', '*').rect(39, 34, 41, 39, 'r').rect(37, 36, 43, 37, 'r')
    for x in range(5, 75):                                             # the counter, round to the front
        t = (x - 39.5) / 35
        y = 44 + round(7 * (1 - t * t) ** .5)
        c.rect(x, 43, x, y, '*').dot(x, 43, 'K').dot(x, y, 'V').rect(x, y + 1, x, y + 8, 'r' if abs(t) < .9 else 'q').dot(x, y + 2, 'q').dot(x, y + 4, '*').dot(x, y + 5, '*').dot(x, y + 9, 'K')
        if x in (5, 74):
            c.v_line(x, 43, y + 9, 'K')
    for y in range(44, 62):                                            # the ball on its front
        for x in range(32, 48):
            d = math.hypot(x - 39.5, y - 54.5)
            if d <= 6.6:
                c.dot(x, y, 'K' if d > 5.6 or y in (54, 55) and d > 2 or 1.9 < d < 2.9 else '*' if y > 54 or d < 2 else 'r')
    for y in range(0, 30):                                             # the roof
        half = 39.5 * (1 - ((29 - y) / 31) ** 2.6) ** .5 if y < 24 else 39.5
        for x in range(80):
            d = x - 39.5
            if abs(d) <= half:
                edge = abs(d) > half - 1.2 or y == 0
                f = d / 40 + (y - 12) / 26
                i = 'K' if edge or y == 29 or y == 22 else '*' if 23 <= y <= 27 and d < 20 else 'v' if y == 28 else 'w' if y > 22 else 'r' if f < .28 else 'q'
                if y < 21 and -.95 < f < -.62 and not edge:
                    i = 'y' if y % 3 and abs(f + .79) < .1 else 'r'
                c.dot(x, y, i)
    for y in range(3, 20):                                             # a white ball on the roof
        for x in range(30, 50):
            d = math.hypot((x - 39.5) / 1.1, y - 11)
            if d <= 7.6:
                c.dot(x, y, '*' if d > 5.9 or 1.2 < d < 2.8 and False or y in (10, 11) or d < 2.4 else 'q')
    return c
