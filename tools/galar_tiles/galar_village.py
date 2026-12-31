"""FREEZINGTON: chalets with steep snowed roofs, the mayor's house, the stone king on his horse, carrots, a barrier. No set of its own.
Letters of canvas.HOUSE throughout."""
import math

from canvas import Canvas
from galar_snow import DRIP, snow_on

# line, roof r R q Q (blue shingles), plaster w W v, beam V, lamplight g G, wood t T, white *, snow's shade e
HOME_COLOURS = '3a3248 a4bce4 7490c4 506a9c 384a74 f4ead8 dccbb0 b49c84 6e4a3c ffe4a4 e8ac5c b88c60 885c40 ffffff c4d2e6'.split()
RED_HOME = '3a3248 d8a498 b4746c 8c504e 643a40 f4ead8 dccbb0 b49c84 5c4a50 ffe4a4 e8ac5c b88c60 885c40 ffffff c4d2e6'.split()
# line, green r R, orange q Q, stone w W v V, yellow g, wood G t T, white *, snow's shade e
STATUE_COLOURS = '383a48 a8cc74 5c9450 f08c3c b85c28 dcdcd8 b8b8b8 90929a 6a6c78 f4c860 5c4438 c0946c 8c6448 ffffff c4d2e6'.split()
SEE = {'home': HOME_COLOURS, 'red home': RED_HOME, 'statue': STATUE_COLOURS}


def pane(c, x, y, w=14, h=14, shutters=True):
    """a small window with lamplight, snow on its sill"""
    c.box(x, y, x + w - 1, y + h - 1, 'K', 'g').rect(x + 1, y + h // 2 + 1, x + w - 2, y + h - 2, 'G')
    c.v_line(x + w // 2 - 1, y + 1, y + h - 2, 'V').v_line(x + w // 2, y + 1, y + h - 2, 'V').h_line(x + 1, x + w - 2, y + h // 2, 'V')
    c.rect(x - 1, y + h, x + w, y + h + 1, '*').h_line(x - 1, x + w, y + h + 2, 'K')
    if shutters:
        for a in (x - 5, x + w):
            c.box(a, y, a + 4, y + h - 1, 'K', 'R').v_line(a + 1, y + 1, y + h - 2, 'r').h_line(a + 1, a + 3, y + h // 2, 'q')
    return c


def beam(c, x0, y0, x1, y1, wide=4):
    """a dark beam from one point to another, a lighter upper edge"""
    n = max(abs(x1 - x0), abs(y1 - y0), 1)
    for i in range(n + 1):
        x, y = x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n
        for k in range(wide):
            a, b = (x + k, y) if abs(y1 - y0) >= abs(x1 - x0) else (x, y + k)
            c.dot(round(a), round(b), 'T' if k == 0 else 'V')
    return c


def steep(c, cx, y0, y1, half, thick=9):
    """a steep gable: plaster and beams within, shingles' edge and thick snow upon its slopes"""
    for y in range(y0, y1 + 1):
        a = half * (y - y0 + 3) / (y1 - y0 + 3)
        for x in range(int(cx - a), int(cx + a) + 1):
            edge = a - abs(x + .5 - cx)
            snow = thick + DRIP[(y // 2) % 16] * .5
            left = x < cx
            c.dot(x, y, 'K' if edge < 1.2 else '*' if edge < snow - (0 if left else 5) else 'e' if edge < snow + 1 else 'q' if edge < snow + 3 else 'K' if edge < snow + 4 else 'v' if edge < snow + 6 else 'w' if x < cx + a * .25 else 'W')
    return c


def chalet():
    """five wide and six high; door 2,5"""
    c = Canvas(80, 96)
    c.box(9, 58, 70, 95, 'K', 'w').rect(56, 59, 69, 94, 'W')
    beam(c, 10, 60, 10, 94), beam(c, 66, 60, 66, 94), beam(c, 28, 60, 28, 94), beam(c, 48, 60, 48, 94)
    c.rect(10, 88, 69, 94, 'v').h_line(10, 69, 87, 'K')
    for x in range(12, 69, 9):
        c.v_line(x, 88, 94, 'V')
    c.h_line(10, 69, 91, 'V')
    steep(c, 40, 3, 63, 39.5)
    beam(c, 22, 45, 57, 45), beam(c, 14, 61, 65, 61)
    c.h_line(13, 66, 65, 'K')
    beam(c, 25, 60, 31, 49, 3), beam(c, 53, 60, 47, 49, 3)
    beam(c, 38, 27, 38, 44)
    pane(c, 33, 47, 14, 11, False)
    pane(c, 14, 69, 13, 13, False), pane(c, 53, 69, 13, 13, False)
    c.box(32, 69, 47, 95, 'K', 'T').rect(34, 71, 45, 94, 't').v_line(37, 71, 94, 'T').v_line(42, 71, 94, 'T').box(36, 73, 43, 79, 'K', 'g').h_line(37, 42, 77, 'G').rect(43, 84, 44, 85, 'g')
    c.rect(31, 66, 48, 68, '*').h_line(31, 48, 69, 'K').rect(30, 94, 49, 95, 'W').h_line(30, 49, 93, '*')
    for x, long in ((3, 5), (6, 3), (9, 4), (70, 4), (73, 6), (76, 3)):
        c.v_line(x, 64, 63 + long, 'e').dot(x, 64, '*')
    c.box(55, 6, 64, 32, 'K', 'v').v_line(56, 10, 26, 'W').v_line(63, 10, 32, 'V').h_line(56, 63, 16, 'V').h_line(56, 63, 22, 'V').rect(54, 4, 65, 8, '*').h_line(54, 65, 9, 'e').h_line(55, 64, 3, 'K')
    a = steep(Canvas(80, 96), 40, 3, 63, 39.5)
    for y in range(20, 36):                                                                         # the roof stands before the chimney's foot
        for x in range(52, 68):
            if a.px[y, x]:
                c.px[y, x] = a.px[y, x]
    return c


def mayors():
    """the bigger house on the cliff, nine wide and seven high; door 4,6"""
    c = Canvas(144, 112)
    m, n, k = 143, 111, 72
    c.box(9, 66, m - 9, n, 'K', 'w').rect(m - 26, 67, m - 10, n - 1, 'W')
    c.rect(10, n - 11, m - 10, n - 1, 'v').h_line(10, m - 10, n - 12, 'K').h_line(10, m - 10, n - 6, 'V')
    for x in range(14, m - 10, 9):
        c.v_line(x, n - 11, n - 7, 'V').v_line(x + 4, n - 5, n - 1, 'V')
    for x in (10, 34, m - 37, m - 13):
        beam(c, x, 68, x, n - 13)
    beam(c, 14, n - 16, 33, n - 16), beam(c, m - 33, n - 16, m - 14, n - 16)
    for y in range(20, 70):                                                                         # the great roof
        a = max(0, 52 - y) // 3
        for x in range(a, m - a + 1):
            low = 46 + DRIP[x % 16] * 2
            c.dot(x, y, 'K' if x in (a, m - a) or y in (20, 69) else '*' if y < low - 2 else 'e' if y <= low else 'q' if (y - 20) % 6 == 5 or (x + (y // 6) * 4) % 8 == 0 else 'r' if (y - 20) % 6 == 0 else 'R')
    c.h_line(1, m - 1, 67, '*').h_line(1, m - 1, 68, 'e')
    c.box(k - 28, 60, k + 27, n, 'K', 'w')
    beam(c, k - 27, 66, k - 27, n - 1), beam(c, k + 23, 66, k + 23, n - 1)
    steep(c, k, 2, 66, 38, 10)
    beam(c, k - 22, 44, k + 21, 44), beam(c, k - 26, 64, k + 25, 64), beam(c, k - 2, 27, k - 2, 43)
    beam(c, k - 24, 63, k - 16, 48, 3), beam(c, k + 22, 63, k + 14, 48, 3)
    c.h_line(k - 27, k + 26, 68, 'K')
    pane(c, k - 7, 48, 14, 13, False)
    for x in (18, m - 31):
        pane(c, x, 76, 14, 15)
    for x in (k - 22, k + 11):
        pane(c, x, 76, 11, 15, False)
    c.box(k - 9, 78, k + 8, n, 'K', 'R').box(k - 7, 80, k + 6, n, 'K', 'q').rect(k - 5, 82, k + 4, n - 1, 'R').v_line(k - 5, 82, n - 1, 'r').box(k - 4, 84, k + 3, 91, 'K', 'g').h_line(k - 3, k + 2, 88, 'G').rect(k + 3, 99, k + 4, 100, 'g')
    c.rect(k - 12, 74, k + 11, 77, '*').h_line(k - 12, k + 11, 78, 'K').h_line(k - 12, k + 11, 73, 'K')
    for x in (20, m - 31):                                                                          # chimneys
        c.box(x, 8, x + 11, 34, 'K', 'v').v_line(x + 1, 12, 33, 'W').v_line(x + 10, 12, 33, 'V').h_line(x + 1, x + 10, 18, 'V').h_line(x + 1, x + 10, 25, 'V').rect(x - 1, 5, x + 12, 9, '*').h_line(x - 1, x + 12, 10, 'e').h_line(x, x + 11, 4, 'K')
        for i in range(x - 2, x + 14):
            c.v_line(i, 30 + DRIP[i % 16] // 2, 36, '*')
    c.px[:, 112:] = c.px[:, 31::-1]                                                                 # the wings are one drawing
    return c


def king(crowned=False):
    """The stone king on his horse on a plinth, four wide and six high: his head bare and a stump of iron on it, or with the great leafy
    crown put back"""
    c = Canvas(64, 96)
    c.box(8, 74, 55, 91, 'K', 'W').h_line(9, 54, 75, 'w').h_line(9, 54, 76, 'w').rect(9, 86, 54, 90, 'v').v_line(9, 77, 85, 'w').rect(50, 77, 54, 90, 'V').box(4, 90, 59, 95, 'K', 'W').h_line(5, 58, 91, 'w').h_line(5, 58, 94, 'V')
    c.box(22, 79, 41, 87, 'V', 'v').h_line(24, 37, 82, 'V').h_line(24, 33, 84, 'V')
    s = Canvas(64, 96)

    def ball(cx, cy, rx, ry, lean=0):
        for y in range(int(cy - ry - 2), int(cy + ry + 3)):
            for x in range(int(cx - rx - 2), int(cx + rx + 3)):
                u, v = (x - cx) + lean * (y - cy), y - cy
                if (u / rx) ** 2 + (v / ry) ** 2 <= 1:
                    f = (u / rx) * .5 + (v / ry) * .8
                    s.dot(x, y, 'w' if f < -.4 else 'W' if f < .25 else 'v' if f < .75 else 'V')

    def limb(points, r0, r1):
        n = 40
        for (x0, y0), (x1, y1) in zip(points, points[1:]):
            for i in range(n + 1):
                t = i / n
                r = r0 + (r1 - r0) * t
                cx, cy = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
                for y in range(int(cy - r), int(cy + r) + 1):
                    for x in range(int(cx - r), int(cx + r) + 1):
                        if (x - cx) ** 2 + (y - cy) ** 2 <= r * r:
                            f = ((x - cx) * .7 + (y - cy) * .4) / r
                            s.dot(x, y, 'w' if f < -.45 else 'W' if f < .3 else 'v')
            r0 = r1
    # far legs, darker
    limb([(43, 58), (45, 66), (43, 73)], 3, 2)
    limb([(20, 58), (17, 64), (20, 70)], 3, 2)
    for y in range(56, 76):
        for x in range(64):
            if s.px[y, x]:
                s.dot(x, y, 'V')
    limb([(49, 47), (55, 52), (55, 63)], 2, 3)                                                       # tail
    ball(33, 51, 17, 9)                                                                             # body
    ball(45, 50, 8, 9)
    limb([(47, 55), (50, 64), (47, 73)], 4.4, 2.2)                                                  # hind leg
    limb([(23, 55), (20, 62), (12, 62), (11, 67)], 4, 1.8)                                          # one foot raised
    limb([(22, 49), (15, 36)], 7, 4.6)                                                              # neck, mane, head
    limb([(15, 34), (7, 40)], 4.6, 3)
    limb([(17, 29), (22, 36), (26, 44)], 2, 3)
    s.v_line(15, 26, 30, 'w').v_line(16, 25, 30, 'W').v_line(17, 27, 30, 'v')
    s.dot(12, 34, 'K').dot(13, 34, 'K').dot(5, 41, 'K')
    # the king: a cloak that falls over the horse's back, a small face
    for y in range(26, 56):
        a = 4 + (y - 26) * .42
        for x in range(int(33 - a * .8), int(33 + a) + 1):
            f = (x - 33) / a
            s.dot(x, y, 'w' if f < -.35 else 'W' if f < .3 else 'v' if f < .75 else 'V')
        if y % 5 < 4:
            s.dot(int(33 + a * .4), y, 'V')
    limb([(29, 34), (22, 40)], 2.4, 2)                                                              # his hand on the reins
    ball(32, 20, 6, 6.4)
    s.dot(28, 20, 'K').dot(28, 21, 'K').dot(32, 20, 'K').dot(32, 21, 'K').h_line(29, 31, 24, 'V')
    s.rect(27, 27, 37, 28, 'v')
    s.outline('K', inside=False)
    c.paste(s, 0, 0)
    if crowned:                                                                                     # a bud as big as he is, leaves round its foot
        t = Canvas(64, 96)
        for y in range(0, 17):
            for x in range(18, 47):
                if ((x - 32) / (10.5 - (0 if y > 7 else (7 - y) * .5))) ** 2 + ((y - 9) / 8.6) ** 2 <= 1:
                    f = (x - 32) / 11 * .6 + (y - 9) / 9 * .7
                    t.dot(x, y, 'V' if abs(x - 32) in (3, 7) and y > 3 and (x + y) % 5 else 'w' if f < -.25 else 'W' if f < .3 else 'v')
        for x, d in ((23, -1), (27, 0), (32, 0), (37, 0), (41, 1)):
            for y in range(12, 18):
                t.h_line(x - (17 - y) // 2 + d * (y - 12) // 2 * -1, x + (17 - y) // 2, y - 1, 'W' if x < 36 else 'v')
        t.outline('K', inside=False)
        c.paste(t, 0, 0)
    else:                                                                                           # an iron pin, snow in the dent
        c.h_line(29, 35, 13, '*').h_line(28, 36, 14, '*').v_line(32, 9, 13, 'K')
    for x in range(26, 44):                                                                         # snow that lies on the stone
        y = next((v for v in range(24, 60) if c.get(x, v) and not c.get(x, v - 1)), None)
        if y and 38 <= x:
            c.v_line(x, y + 1, y + 2 + DRIP[x % 16] // 2, '*')
    for x in range(9, 55):
        if c.get(x, 75) and c.get(x, 74):
            c.v_line(x, 75, 76 + DRIP[x % 16] // 2, '*')
    for x in range(5, 59):
        if x < 8 or x > 55:
            c.v_line(x, 91, 92, '*')
    return c


def barrier(up=False):
    """a pole across a way three wide, five wide and three high; its weight and hinge stand at the left"""
    c = Canvas(80, 48)
    c.box(4, 22, 13, 46, 'K', 't').v_line(5, 23, 45, 'g').v_line(12, 23, 45, 'T').rect(4, 19, 13, 23, '*').h_line(5, 12, 18, 'K').h_line(4, 13, 23, 'e').h_line(5, 12, 46, 'K')
    c.box(66, 26, 73, 46, 'K', 't').v_line(67, 27, 45, 'g').v_line(72, 27, 45, 'T').rect(66, 23, 73, 26, '*').h_line(67, 72, 22, 'K').h_line(66, 73, 26, 'e')
    if up:
        for y in range(0, 32):
            for x in range(14, 22):
                a = x - 14 - (31 - y) // 8
                if 0 <= a < 5:
                    c.dot(x, y, 'K' if a in (0, 4) or y == 0 else ('*' if a == 1 else 'w') if (y // 6) % 2 else 'q' if a < 3 else 'Q')
        c.box(12, 28, 18, 34, 'K', 'V')
    else:
        for y in range(29, 36):
            for x in range(2, 74):
                c.dot(x, y, 'K' if y in (29, 35) or x in (2, 73) else ('*' if y < 32 else 'w' if y < 34 else 'W') if (x + y) // 7 % 2 else 'q' if y < 33 else 'Q')
        c.rect(14, 28, 65, 29, '*')
        for x in range(14, 66):
            c.dot(x, 30, 'e' if DRIP[x % 16] > 1 else c.get(x, 30) and '*')
        c.box(7, 30, 10, 33, 'K', 'V')
    return c


def side_barrier():
    """the same pole across a way that runs east to west, one wide and five high"""
    c = Canvas(16, 80)
    c.box(4, 1, 11, 20, 'K', 't').v_line(5, 4, 19, 'g').v_line(10, 4, 19, 'T').rect(4, 0, 11, 3, '*').h_line(4, 11, 4, 'e')
    for y in range(14, 68):
        for x in range(5, 11):
            c.dot(x, y, 'K' if x in (5, 10) or y == 14 else ('*' if x < 8 else 'w') if y // 8 % 2 else 'q' if x < 8 else 'Q')
    c.box(3, 60, 12, 78, 'K', 't').v_line(4, 64, 77, 'g').v_line(11, 64, 77, 'T').rect(3, 58, 12, 62, '*').h_line(3, 12, 63, 'e').h_line(4, 11, 57, 'K').box(5, 66, 10, 70, 'K', 'V')
    return c


def wares():
    """a peddler's blanket on the snow with what he has to sell, three wide and two high"""
    c = Canvas(48, 32)
    c.box(1, 9, 46, 30, 'K', 'q').rect(2, 10, 45, 11, 'g').rect(2, 28, 45, 29, 'Q')
    for x in range(4, 45, 6):
        c.rect(x, 12, x + 1, 27, 'Q')
    c.box(5, 13, 12, 24, 'K', 't').rect(6, 14, 7, 23, 'g').rect(6, 17, 11, 18, 'R').h_line(6, 11, 12, 'K')                      # a jar
    c.box(17, 7, 30, 24, 'K', 'R').rect(18, 8, 29, 11, 'r').h_line(18, 29, 14, 'K').box(21, 13, 26, 18, 'K', 'g').rect(18, 19, 19, 23, 'r').box(20, 3, 27, 7, 'K', 'W').rect(21, 4, 26, 5, 'w')  # his pack
    c.box(34, 17, 43, 25, 'K', 'w').rect(35, 18, 38, 19, '*').rect(35, 22, 42, 24, 'v').v_line(38, 18, 24, 'Q').h_line(35, 42, 21, 'Q')                                          # a parcel
    return c


def carrot_box():
    """a crate of carrots, two wide and two high"""
    c = Canvas(32, 32)
    c.box(2, 14, 29, 31, 'K', 't')
    for y in (15, 21, 27):
        c.h_line(3, 28, y, 'g').h_line(3, 28, y + 4, 'T').h_line(3, 28, y + 5, 'K') if y < 27 else c.h_line(3, 28, y, 'g').h_line(3, 28, 30, 'T')
    for x in (5, 26):
        c.v_line(x, 15, 30, 'T')
    for i, x in enumerate((4, 9, 14, 19, 24)):
        y = 9 + i % 2 * 2
        c.box(x, y, x + 5, 15, 'K', 'q').v_line(x + 1, y + 1, 14, 'g').v_line(x + 4, y + 1, 14, 'Q')
        c.art(x - 1, y - 6, [' r  R r ', ' rR R R ', '  R RR  ', '  RRRR  ', '   RR   ', '   RR   '])
    return c


def spade():
    """a spade stuck in the snow, one wide and two high"""
    c = Canvas(16, 32)
    c.box(4, 3, 11, 7, 'K', 't').rect(6, 5, 9, 6, ' ').v_line(7, 7, 22, 't').v_line(8, 7, 22, 'T').v_line(6, 7, 20, 'K').v_line(9, 7, 20, 'K')
    c.box(3, 19, 12, 29, 'K', 'W').v_line(4, 20, 28, 'w').v_line(11, 20, 28, 'V').v_line(7, 20, 24, 'v')
    return c.rect(2, 27, 13, 28, '*').h_line(1, 14, 29, 'e').h_line(3, 12, 26, '*')


def logs():
    """split wood under snow, two wide and two high"""
    c = Canvas(32, 32)
    for row, (y, n, x0) in enumerate(((24, 4, 0), (16, 4, 0), (9, 3, 4))):
        for i in range(n):
            x = x0 + i * 8
            for b in range(8):
                for a in range(8):
                    d = math.hypot(a - 3.5, b - 3.5)
                    if d < 4.4:
                        c.dot(x + a, y + b, 'K' if d > 3.5 else 't' if d > 2.2 or a + b < 6 else 'T' if d > 1 else 'G')
    return snow_on(c, 4, '*', 'e', drip=.6)


SPROUT = ['.r...r..', 'rR.rR...', '.RrR..r.', '..RR.rR.', '.qRRqR..', '.QqQQq..']


def carrots(x, y, near):
    """green tops and an orange shoulder in every furrow, over the field"""
    k = SPROUT[(y - 1) % 8][(x + (4 if y > 7 else 0)) % 8] if (y - 1) % 8 < 6 else '.'
    if (not near & 8 and x < 1) or (not near & 2 and x > 14):
        return None
    return None if k == '.' else k
