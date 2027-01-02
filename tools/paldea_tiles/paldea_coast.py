"""The south coast's own things: the lighthouse, NEMONA's court, her gate, planks over the broken lane, a parasol on the sand."""
import math

from canvas import Canvas
from paldea_kit import KIT


def lighthouse():
    """A white tower with a low round house at its foot, 5 x 9; the door in the middle, a gallery, the lamp, and the Professor's two dishes"""
    c = Canvas(80, 144, KIT)

    def drum(y0, y1, half0, half1, mid=39.5, ramp='*wvV'):
        for y in range(y0, y1 + 1):
            h = half0 + (half1 - half0) * (y - y0) / max(1, y1 - y0)
            for x in range(80):
                d = (x - mid) / h
                if abs(d) <= 1:
                    c.dot(x, y, 'K' if abs(d) > 1 - 1.1 / h else ramp[1] if d < -.72 else ramp[0] if d < .12 else ramp[1] if d < .5 else ramp[2] if d < .8 else ramp[3])
    drum(28, 128, 13, 21)
    for y in (52, 53, 54, 55, 56, 57, 58, 59, 92, 93, 94, 95, 96, 97, 98, 99):                      # two blue bands
        h = 13 + 8 * (y - 28) / 100
        for x in range(80):
            d = (x - 39.5) / h
            if abs(d) < 1 - 1.1 / h:
                c.dot(x, y, 'V' if y in (52, 92) else 'c' if d < .35 else 'C')
    for y, h in ((66, 4), (80, 4), (40, 3)):                           # small windows up the stair
        c.box(36 + h % 2, y, 42, y + 7, 'V', 'C').h_line(37, 41, y + 1, 'c').dot(38, y + 2, '*')
    for x in range(80):                                                # the round house: wall and low roof
        d = (x - 39.5) / 36
        if abs(d) < 1:
            low = round(7 * (1 - d * d) ** .5)
            for y in range(112, 134 + low):
                c.dot(x, y, 'K' if abs(d) > .965 or y == 133 + low else 'v' if y > 129 + low or d > .7 else 'w' if d > .35 or d < -.8 else '*')
            for y in range(104, 116 + low // 2):
                if abs(d) < .78 + (y - 104) * .02:
                    c.dot(x, y, 'K' if y in (104, 115 + low // 2) or abs(d) > .75 + (y - 104) * .02 else 'c' if d < .2 else 'C')
    drum(28, 103, 13, 19)
    for y in range(52, 60):
        h = 13 + 6 * (y - 28) / 75
        for x in range(80):
            d = (x - 39.5) / h
            if abs(d) < 1 - 1.1 / h:
                c.dot(x, y, 'V' if y == 52 else 'c' if d < .35 else 'C')
    for y in (67, 85):
        c.box(36, y, 42, y + 8, 'V', 'C').h_line(37, 41, y + 1, 'c').dot(38, y + 2, '*')
    c.box(33, 117, 46, 140, 'K', 'T').rect(35, 119, 38, 137, 't').rect(41, 119, 44, 137, 't').v_line(39, 118, 139, 'u').v_line(40, 118, 139, 'u').rect(42, 128, 43, 129, 'y').h_line(32, 47, 116, 'V')
    for x in (12, 58):
        c.box(x, 120, x + 9, 129, 'V', 'C').h_line(x + 1, x + 8, 121, 'c').v_line(x + 4, 121, 128, '*').v_line(x + 5, 121, 128, 'w')
    c.box(21, 24, 58, 29, 'K', 'v').h_line(22, 57, 25, '*')            # the gallery
    for x in range(22, 58, 5):
        c.v_line(x, 17, 23, 'V')
    c.h_line(21, 58, 17, 'K').h_line(21, 58, 20, 'V')
    c.box(30, 8, 49, 23, 'K', '1')                                     # the lamp
    for x in (34, 39, 40, 45):
        c.v_line(x, 9, 22, 'V')
    c.rect(37, 13, 42, 18, 'y').rect(38, 14, 41, 16, '*')
    for k in range(7):
        c.h_line(29 + k * 2 - (k == 0), 50 - k * 2 + (k == 0), 8 - k, 'r' if k else 'K').dot(29 + k * 2, 8 - k, 'K').dot(50 - k * 2, 8 - k, 'K')
    for cx, flip in ((16, 1), (64, -1)):                               # the dishes, on arms off the gallery
        for y in range(6, 24):
            for x in range(cx - 9, cx + 10):
                d = math.hypot((x - cx) / 7.5, (y - 14) / 8)
                if d <= 1:
                    c.dot(x, y, 'K' if d > .87 else '*' if d > .7 else 'v' if (x - cx) * flip < 0 else 'w')
        c.h_line(cx, cx + 4 * flip, 14, 'K').dot(cx + 4 * flip, 13, 'r').v_line(cx + 6 * flip, 21, 27, 'K')
        for k in range(8):
            c.dot(cx + (6 + k) * flip, 26, 'K')
    return c


def court():
    """a court for battles, 10 x 6, flat: clay with white lines and a BALL in the middle"""
    c = Canvas(160, 96, KIT)
    c.rect(0, 0, 159, 95, 't')
    for y in range(96):
        for x in range(160):
            if (x * 7 + y * 13) % 41 == 0:
                c.dot(x, y, 'T')
    c.box(0, 0, 159, 95, 'T').box(5, 5, 154, 90, '*').box(6, 6, 153, 89, '*').rect(79, 7, 80, 88, '*')
    for y in range(20, 76):
        for x in range(50, 110):
            d = math.hypot(x - 79.5, y - 47.5)
            if 21 <= d <= 23.4 or 6 <= d <= 8:
                c.dot(x, y, '*')
            elif d < 6:
                c.dot(x, y, 't')
            elif d < 21 and x in (79, 80):
                c.dot(x, y, 't')
            if 8 < d < 21 and y in (47, 48):
                c.dot(x, y, '*')
    c.px[:, 80:] = c.px[:, :80][:, ::-1]
    c.px[48:] = c.px[:48][::-1]
    return c


def gate(open_=False):
    """an iron gate between two pillars of white stone with a ball on each, 5 x 2; its three middle tiles are the way"""
    c = Canvas(80, 32, KIT)
    for x in (2, 66):
        c.box(x, 7, x + 11, 30, 'K', 'w').rect(x + 1, 8, x + 3, 29, '*').rect(x + 9, 8, x + 10, 29, 'v').box(x - 1, 7, x + 12, 10, 'K', '*')
        for y in range(0, 8):
            for i in range(12):
                d = math.hypot(i - 5.5, y - 3.5)
                if d < 4:
                    c.dot(x + i, y, 'K' if d > 3 else '*' if i < 6 else 'v')
        for y in (15, 21):
            c.h_line(x + 1, x + 10, y, 'v')
    spans = ((14, 39), (40, 65)) if not open_ else ((14, 17), (62, 65))
    for a, b in spans:
        for y in (12, 24, 28):
            c.h_line(a, b, y, 'K')
        for x in range(a + 1, b, 4 if not open_ else 2):
            c.v_line(x, 9 + abs(x - 40) // 6 % 3, 29, 'K').v_line(x + 1, 11, 29, 'V')
    if not open_:
        c.rect(38, 14, 41, 19, 'y').box(38, 14, 41, 19, 'K')
    return c


def planks():
    """boards laid over a gap in the lane, 3 x 2, flat"""
    c = Canvas(48, 32, KIT)
    for k in range(6):
        x, off = k * 8, (1, 0, 2, 0, 1, 2)[k]
        c.rect(x, off, x + 6, 31 - (k * 5 % 3), 't').v_line(x, off, 31 - (k * 5 % 3), 'K').v_line(x + 7, off, 31 - (k * 5 % 3), 'K').v_line(x + 6, off + 1, 30 - (k * 5 % 3), 'T').h_line(x, x + 7, off, 'K').h_line(x, x + 7, 31 - (k * 5 % 3), 'K')
        for y in (5, 25):
            c.dot(x + 3, y, 'u')
    return c
