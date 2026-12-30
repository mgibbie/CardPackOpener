"""Small things that a place is known by: a painter's easel, a compost bin, ploughed soil, boats, pointed rock, bats, a cab, a canal's mouth."""
import math

from canvas import Canvas, HOUSE
from grounds import E, N, ROCK, S, STONE, W
from street import FLOWER

BAT_LETTERS = {' ': 0, 'K': 8, 'o': 11, 'd': 5, 'e': 6}            # of the palette 'violet' in crystal.py


def cab():
    """a small round-roofed city cab with a lamp on its roof, seen from the side; two wide and two high"""
    c = Canvas(32, 32, HOUSE)
    c.box(13, 7, 18, 10, 'K', 'e').h_line(14, 17, 8, '*')
    for y, a, b in ((10, 10, 22), (11, 8, 24), (12, 7, 25), (13, 7, 25), (14, 6, 26), (15, 6, 26), (16, 5, 26), (17, 5, 27), (18, 5, 27)):
        c.h_line(a, b, y, 'w' if y < 13 else 'W').dot(a, y, 'K')
        c.dot(b, y, 'K')
    c.h_line(10, 22, 10, 'K').dot(8, 11, 'K').dot(9, 11, 'K').dot(23, 11, 'K').dot(24, 11, 'K').h_line(11, 21, 11, '*')
    for a, b in ((8, 15), (17, 24)):
        c.rect(a, 14, b, 18, 'G').h_line(a, b, 13, 'K')
        c.dot(a + 1, 17, 'g').dot(a + 2, 16, 'g').dot(a + 3, 15, 'g').dot(a + 4, 14, 'g').dot(a + 2, 17, 'g').dot(a + 3, 16, 'g').dot(a + 4, 15, 'g')
    c.v_line(16, 13, 18, 'K')
    c.box(1, 19, 30, 27, 'K', 'q').h_line(2, 29, 20, 'r').h_line(2, 29, 21, 'R').h_line(2, 29, 26, 'Q').h_line(2, 29, 25, 'Q')
    c.h_line(2, 29, 23, 'w').dot(1, 19, 0).dot(30, 19, 0)
    c.v_line(16, 20, 26, 'K').h_line(18, 19, 22, '*').h_line(9, 10, 22, '*')
    c.rect(1, 21, 2, 22, 'w').rect(29, 21, 30, 22, 'e')
    for x in (7, 24):
        for y in range(23, 31):
            for a in range(x - 4, x + 5):
                d = math.hypot(a - x, y - 27)
                if d <= 3.6:
                    c.dot(a, y, 'v' if d < 1.2 else 'V' if d < 2 else 'K')
    return c


def canal_mouth(east):
    """where a canal goes in under a street: a low stone arch over dark water, one wide and two high, at the canal's east or west end"""
    c = Canvas(16, 32, STONE)
    for y in range(32):
        for x in range(16):
            r = math.hypot((x - 4) / 11, (y - 15.5) / 14.5)            # the bank is at x 0 to 4, the water beyond it
            if x < 4:
                c.dot(x, y, 'd' if x == 0 else '*' if x == 1 else 'a' if x == 2 else 'b')
                if y % 8 == 7:
                    c.dot(x, y, 'd')
            elif r < .72:
                c.dot(x, y, 'K' if r < .5 else 'C')
            elif r < .78:
                c.dot(x, y, 'K')
            elif r < .98:
                c.dot(x, y, 'd' if int(math.degrees(math.atan2(y - 15.5, x - 3))) // 22 % 2 and r < .94 and r > .84 else 'b' if y > 15 else '*')
            elif r < 1.05:
                c.dot(x, y, 'K')
            else:
                c.dot(x, y, 'A')
    if east:
        c.px = c.px[:, ::-1].copy()
    return c


def easel():
    """a painter's easel with a half finished picture of a field; one wide and two high"""
    c = Canvas(16, 32, FLOWER)
    c.rect(7, 2, 8, 8, 't').v_line(6, 3, 8, 'K').v_line(9, 3, 8, 'K').h_line(7, 8, 1, 'K')
    for y in range(19, 31):
        k = (y - 19) // 4
        for a in (3 - k, 11 + k):
            c.rect(a, y, a + 1, y, 't').dot(a - 1, y, 'K').dot(a + 2, y, 'T' if y < 30 else 'K')
        c.rect(7, y, 8, y, 'T') if y < 27 else None
    c.h_line(0, 2, 31, 'K').h_line(13, 15, 31, 'K').h_line(7, 8, 27, 'K')
    c.box(1, 5, 14, 17, 'K', '*').rect(3, 7, 12, 10, 'u').rect(3, 11, 12, 15, 'L').h_line(5, 8, 10, 'l').h_line(9, 12, 11, 'l').h_line(3, 6, 12, 'l')
    c.rect(5, 7, 7, 7, '*').rect(9, 8, 10, 8, '*')
    for x, y, k in ((4, 14, 'p'), (6, 13, 'y'), (8, 15, 'p'), (10, 13, 'P'), (11, 15, 'y')):
        c.dot(x, y, k)
    return c.box(0, 18, 15, 20, 'K', 't').dot(3, 18, 'P').dot(5, 18, 'y').dot(11, 18, 'U')


def compost(w=3):
    """an open wooden bin of slats, full of cut leaves and peel; three wide and two high"""
    c = Canvas(16 * w, 32, FLOWER)
    m = c.w - 1
    for x in range(3, m - 2):
        top = 9 - round(5 * math.sin(math.pi * (x - 2) / (m - 4)) + math.sin(x * 1.7) * .8)
        for y in range(top, 16):
            s = (x * 5 + y * 11 + x * y) % 13
            c.dot(x, y, 'D' if y == top else 'L' if s in (0, 4, 7) else 'l' if s == 2 else 'T' if s in (1, 5, 9, 11) else 'K' if s == 6 else 'D')
    for x, y, k in ((9, 10, 'P'), (16, 7, 'Y'), (23, 9, 'y'), (30, 7, 'P'), (37, 10, 'Y')):
        c.rect(x, y, x + 1, y + 1, k).dot(x, y, '*' if k != 'P' else 'p')
    for k, y in enumerate((14, 19, 24)):
        c.box(1, y, m - 1, y + 4, 'K', 't').h_line(2, m - 2, y + 3, 'T')
        for x in range(8 + k * 5, m - 4, 17):
            c.h_line(x, x + 3, y + 2, 'T')
    for x in (0, m // 2 - 1, m - 3):
        c.box(x, 10 if x in (0, m - 3) else 13, x + 3, 30, 'K', 't').v_line(x + 2, 11 if x in (0, m - 3) else 14, 29, 'T')
    return c


def ploughed(x, y, near):
    """a strip of soft brown soil in furrows, its ends crumbled"""
    a = 1 if near & N else (y - 1 - ((x * 5) % 7 in (0, 3)))
    b = 1 if near & S else (14 - y - ((x * 3) % 8 in (1, 6)))
    d = 1 if near & W else x - 1 - (y % 5 == 2) - (2 if y in (1, 2, 13, 14) else 0)
    e = 1 if near & E else 14 - x - (y % 7 == 3) - (2 if y in (1, 2, 13, 14) else 0)
    k = min(a, b, d, e)
    if k < 0:
        return None
    if k == 0:
        return 'R'
    return {1: 'Q', 2: 'q', 3: 'Q', 0: 'r'}[(y + 2) % 4] if (x * 7 + y * 5) % 19 else 'P'


def fishing_boat():
    """a short white fishing boat with a blue band, a little wheelhouse and a pole for the nets; two wide and two high"""
    c = Canvas(32, 32, HOUSE)
    c.v_line(24, 1, 17, 'T').v_line(25, 1, 17, 'K').rect(26, 2, 29, 4, 'e').h_line(26, 29, 5, 'K').v_line(30, 2, 4, 'K').h_line(26, 29, 1, 'K')
    for k in range(9):
        c.dot(23 - k, 4 + k, 'V')
    c.box(8, 8, 18, 19, 'K', 'w').h_line(7, 19, 7, 'K').h_line(8, 18, 8, 'R').h_line(7, 19, 9, 'K').rect(10, 11, 13, 14, 'G').rect(15, 11, 16, 14, 'G').h_line(10, 13, 11, 'g').dot(15, 11, 'g').v_line(17, 10, 18, 'v')
    c.rect(20, 14, 23, 17, 't').h_line(20, 23, 13, 'K').v_line(19, 13, 17, 'K').v_line(24, 13, 17, 'K').h_line(20, 23, 15, 'T')
    for y in range(17, 28):
        k = y - 17
        a, b = 1 + k // 2 + (k > 7), 30 - k // 4 - (k > 7) * 2
        c.h_line(a, b, y, '*' if k == 1 else 'w' if k < 4 else 'R' if k < 6 else 'q' if k < 7 else 'W' if k < 9 else 'v').dot(a, y, 'K')
        c.dot(b, y, 'K')
    c.h_line(1, 30, 17, 'K').h_line(8, 27, 27, 'K').rect(0, 16, 2, 17, 'K')
    for x in (3, 9, 15, 21, 26):
        c.h_line(x, x + 3, 29 - (x % 2), 'r')
    return c.h_line(6, 28, 28, 'q')


def rowing_boat():
    """an open wooden boat with its oars in, seen from above and the side; two wide, one high"""
    c = Canvas(32, 16, HOUSE)
    for y in range(3, 14):
        k = y - 3
        a, b = 1 + abs(k - 3) * (1 if k < 3 else .6), 30 - abs(k - 3) * (1 if k < 3 else .6)
        a, b = round(a), round(b)
        c.h_line(a, b, y, 't' if k < 7 else 'T').dot(a, y, 'K')
        c.dot(b, y, 'K')
    c.h_line(4, 27, 3, 'K').h_line(6, 25, 13, 'K').h_line(5, 26, 4, 'w').rect(5, 5, 26, 8, 'T').h_line(5, 26, 5, 'K').h_line(4, 27, 9, 'w').h_line(3, 28, 10, 'K')
    for x in (9, 16, 22):
        c.rect(x, 5, x + 2, 8, 't').v_line(x + 3, 5, 8, 'K')
    return c.h_line(2, 14, 7, 'W').h_line(17, 29, 6, 'W')


def spikes(other):
    """low pointed stones out of the rock; two kinds, to be mixed"""
    c = Canvas(16, 16, ROCK)
    for x, y, tall, half in ((4, 9, 8, 3), (11, 8, 7, 3), (8, 15, 9, 3), (14, 15, 5, 2), (2, 15, 4, 2)) if not other else ((8, 9, 8, 3), (2, 10, 6, 2), (14, 9, 6, 2), (4, 15, 7, 3), (12, 15, 8, 3)):
        for k in range(tall):                    # from the tip down to the foot
            w = half * k / (tall - 1)
            for a in range(math.ceil(x - w), math.floor(x + w) + 1):
                f = (a - x) / (w + .01)
                c.dot(a, y - tall + 1 + k, '*' if k == 0 else 'p' if f < -.4 else 'P' if f < .1 else 'Q' if f < .7 else 'r')
            c.dot(math.ceil(x - w) - 1, y - tall + 1 + k, 'K')
            c.dot(math.floor(x + w) + 1, y - tall + 1 + k, 'K')
        c.dot(x, y - tall, 'K')
        c.h_line(x - half, x + half, y, 'R')
    return c


BAT = [' oo ',
       ' KK ',
       'KdeK',
       'KdeK',
       'KdeK',
       'dKKe',
       'd  e']
LITTLE_BAT = ['oo', 'KK', 'de', 'de', 'KK']


def bats(kind):
    """little bats asleep along a wall, head down with their wings folded: three kinds of tile"""
    c = Canvas(16, 16, BAT_LETTERS)
    for x, y, big in (((1, 3, 1), (6, 6, 0), (10, 2, 1)), ((3, 5, 1), (9, 3, 1), (14, 5, 0)), ((0, 6, 0), (6, 4, 1), (12, 6, 0)))[kind]:
        if big:
            c.art(x, y, BAT)
        else:
            c.art(x, y, LITTLE_BAT)
    return c
