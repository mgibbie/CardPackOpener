"""The great houses against the crater: the ACADEMY with the glass BALL on its tower, and the LEAGUE's hall of white stone and glass. And the crater's own red rock."""
import math

from build import Layer
from canvas import Canvas
from hisui import but
from paldea_city import block
from paldea_houses import HOUSE, roof, storey
from paldea_kit import KIT

# the wall round the middle of the world is the same red-brown rock wherever one meets it: letters a to f of the bank `rock`
RED = {9: 'dc9c74', 10: 'bc7454', 11: '985440', 12: '743c34', 13: '54282c', 14: '381c24'}


def crater(theme):
    return but(theme, rock=RED)


def academy():
    """16 x 13: two wings of three floors, a tower between them with a gate and a clock, and on the tower a BALL of red and white glass. Two banks: the house, the glass"""
    c, g = Canvas(256, 208, HOUSE), Canvas(256, 208, KIT)
    wing = block('.aaa.', ('.www.', '.bwb.'), 2, 8)
    for y in range(wing.h):
        for x in range(80):
            if wing.px[y, x]:
                c.px[y + 96, x] = wing.px[y, x]
                c.px[y + 96, 255 - x] = wing.px[y, x]
    x0, x1 = 78, 177                                                   # the tower
    c.rect(x0, 92, x1, 207, 'w').v_line(x0, 92, 207, 'K').v_line(x1, 92, 207, 'K')
    for y in range(96, 204, 8):
        k = (y // 8) % 2 * 3
        for a, b in ((x0 + 1, x0 + 7 + k), (x1 - 7 - k, x1 - 1)):
            c.rect(a, y, b, y + 6, 'v').h_line(a, b, y, 'W').h_line(a, b, y + 7, 'V')
    for y0, y1, out in ((80, 91, 4), (120, 125, 1), (152, 157, 1)):     # cornices
        c.rect(x0 - out, y0, x1 + out, y1, 'W').h_line(x0 - out, x1 + out, y0, 'K').h_line(x0 - out, x1 + out, y0 + 1, 'w').h_line(x0 - out, x1 + out, y1 - 1, 'v').h_line(x0 - out, x1 + out, y1, 'K')
    for m in (100, 155):                                               # tall windows in pairs
        for y0, high in ((128, 20), (160, 26), (98, 17)):
            c.rect(m - 6, y0 + 3, m + 6, y0 + high, 'V').h_line(m - 4, m + 4, y0 + 1, 'V').h_line(m - 5, m + 5, y0 + 2, 'V')
            c.rect(m - 5, y0 + 3, m + 5, y0 + high - 1, 'G').h_line(m - 4, m + 4, y0 + 2, 'G').v_line(m, y0 + 2, y0 + high - 1, 'w').h_line(m - 5, m + 5, y0 + 9, 'w')
            c.rect(m - 4, y0 + 4, m - 2, y0 + 5, 'g').rect(m + 2, y0 + 4, m + 4, y0 + 5, 'g').h_line(m - 7, m + 7, y0 + high + 1, 'V').h_line(m - 7, m + 7, y0 + high, 'w')
    for y in range(160, 208):                                          # the gate, two tiles wide under a round arch
        for x in range(106, 150):
            d = math.hypot(x - 127.5, (y - 180) * (1 if y < 180 else 0))
            if d <= 21.5:
                c.dot(x, y, 'K' if d > 20.5 else 'v' if d > 17 else 'V' if d > 16 else 'C' if abs(x - 127.5) < 1 else 'c')
                if d <= 16 and y > 181 and (y - 182) % 12 in (0, 11):
                    c.dot(x, y, 'C')
                if d <= 16 and y == 180:
                    c.dot(x, y, 'K')
                if d <= 15 and y < 180:
                    c.dot(x, y, 'w' if int(math.atan2(180 - y, x - 127.5) * 4 + .5) % 2 and abs(x - 127.5) % 5 < 1 else 'G' if d > 5 else 'g')
    c.rect(124, 192, 125, 195, 't').rect(130, 192, 131, 195, 't')
    for y in range(126, 152):                                          # the clock
        for x in range(114, 142):
            d = math.hypot(x - 127.5, y - 138.5)
            if d <= 12.5:
                c.dot(x, y, 'K' if d > 11.5 else 'Q' if d > 10 else 'R' if d > 9 else 'w')
    for a in range(12):
        c.dot(round(127.5 + 7.6 * math.sin(a * math.pi / 6)), round(138.5 - 7.6 * math.cos(a * math.pi / 6)), 'K')
    c.v_line(127, 132, 138, 'K').h_line(127, 132, 138, 'K').v_line(128, 132, 138, 'K')
    for y in range(0, 92):                                             # the BALL
        for x in range(80, 176):
            u, v = x - 127.5, y - 46.5
            d = math.hypot(u, v)
            if d > 45.5 or y > 79:
                continue
            lon = math.asin(max(-1, min(1, u / max(1, math.sqrt(max(1, 45.5 ** 2 - v * v)))))) / math.pi * 10
            rib = abs(lon - round(lon)) < .07 or y % 13 == 7
            band = abs(v) < 5
            k = 'K' if d > 44.3 or 4 <= abs(v) < 5 else 'V' if band else ('q' if rib else 'r') if v < 0 else ('v' if rib else 'w')
            if not band and d <= 44.3 and not rib:
                light = (u + 16) ** 2 / 380 + (v + 22) ** 2 / 130
                if v < 0 and light < 1:
                    k = 'y' if light > .55 else '1'
                elif u - v * .6 > 34:
                    k = 'q' if v < 0 else 'v'
                elif v >= 0 and u < -8:
                    k = '*'
            e = math.hypot(u, v)
            if e < 13:
                k = 'K' if e > 11.8 or 6.4 < e < 7.6 else '*' if e > 7 else '1' if e < 4 else 'w'
            g.dot(x, y, k)
    g.v_line(127, 0, 2, 'K').v_line(128, 0, 2, 'K')
    return c, g


def league():
    """14 x 9: a hall of white stone, its whole middle one window under a vault, a BALL over the door"""
    c = Canvas(224, 144, KIT)
    c.box(0, 56, 223, 143, 'K', 'w').rect(1, 57, 222, 60, '*').h_line(1, 222, 61, 'v').rect(1, 138, 222, 142, 'v').h_line(1, 222, 138, 'V')
    for m in range(8, 64, 18):                                         # fins of stone with glass between, both wings
        for a in (m, 223 - m - 11):
            c.box(a, 66, a + 11, 134, 'V', 'C').rect(a + 1, 67, a + 10, 133, 'c')
            for y in range(67, 134):
                for x in range(a + 1, a + 11):
                    if (x - a + y) % 34 in (0, 1, 2, 5):
                        c.dot(x, y, '*' if (x - a + y) % 34 != 5 else 'w')
            for y in (83, 100, 117):
                c.h_line(a + 1, a + 10, y, 'C')
    for y in range(0, 144):                                            # the vault
        for x in range(56, 168):
            u = (x - 111.5) / 55
            top = 54 - 52 * math.sqrt(max(0, 1 - u * u))
            if y < top:
                continue
            edge = y < top + 1.6 or x in (56, 167)
            rim = y < top + 8 or x < 63 or x > 160
            k = 'K' if edge else ('*' if y < top + 4 or x < 60 else 'v') if rim else 'K' if y < top + 9.4 or x in (63, 160) else None
            if k is None:
                rib = (x - 112) % 16 in (0, 15) or y % 22 == 10
                k = 'C' if rib else '*' if (x + y) % 62 in (0, 1, 2, 3, 7) else 'c'
            c.dot(x, y, k)
    for y in range(32, 80):                                            # the BALL
        for x in range(86, 138):
            u, v = x - 111.5, y - 54.5
            d = math.hypot(u, v)
            if d <= 22:
                k = 'K' if d > 20.5 or abs(v) < 2.5 and d > 6 or 6 < d <= 8 else ('r' if v < 0 else '*') if d > 8 else 'w' if d > 3 else '*'
                c.dot(x, y, 'q' if k == 'r' and u - v * .4 > 17 else 'v' if k == '*' and u - v * .4 > 9 and d > 8 else k)
    c.box(88, 96, 135, 143, 'K', '*').rect(91, 99, 132, 143, 'K')      # the door, two tiles wide
    for a in (92, 112):
        c.rect(a, 100, a + 19, 143, 'C')
        for y in range(100, 143):
            for x in range(a + 1, a + 19):
                c.dot(x, y, '*' if (x + y) % 27 < 3 else 'c')
    c.v_line(111, 100, 143, 'K').v_line(112, 100, 143, 'K').rect(108, 120, 109, 126, 'y').rect(114, 120, 115, 126, 'y')
    c.px[:, 112:] = c.px[:, :112][:, ::-1]                             # both halves alike: half the pieces
    return c


def grand(s, name, layers, over, door):
    """a great house as a stamp; its door is two tiles wide and `door` its left half"""
    x, y = door
    s.thing(name, layers, over, door=door, on=False)
    t = s.things[name]
    i, left = t['ids'][y][x + 1], t['ids'][y][x]
    t['ids'][y][x + 1] = s.metatile(s.meta[i - 512][:4], s.meta[i - 512][4:], s.attr[left - 512])
    t['doors'] = [[x, y], [x + 1, y]]
    return s
