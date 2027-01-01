"""The white ruins of the red land: the walled inner room with its four doors, the arch, columns whole, slanted and in the air, cairns, the dark keystone."""
import math

from canvas import Canvas
from hisui import ROCK, WAY
from hisui_heights import column
from hisui_mire import LAND
from hisui_plants import stone
import hisui_vapour as vapour

WET = ['8c8078', '766a64', '625854', '4a4240', *LAND['way'][4:]]                    # the bank `wet`: trodden earth becomes the flat wet ground of the basin
MARBLE = [*LAND['rock'][:7], LAND['rock'][7], *'fbf7ee e4ded2 c8c0b4 a49c94 7a7472 565254'.split(), LAND['rock'][14]]          # cliff() in white stone: the platforms
NIGHT = [*'b0a8c0 847c98 645c78 484258 322e40'.split(), '9c84c8', '6c5498', '1a1622', *'847c98 645c78 544c68 484258 3a3448 2a2634'.split(), '120e18']   # the keystone


def wall(c, x0, x1, y0, y1, seam=15, dark=None):
    """a wall of cut white stone in courses of eight; `dark`: from this column on it lies in the shade"""
    for y in range(y0, y1 + 1):
        r, v = divmod(y - y0, 8)
        for x in range(x0, x1 + 1):
            shade = dark is not None and x >= dark
            joint = v == 7 or (x - x0 + r * 8) % seam == seam - 1
            c.dot(x, y, 'v' if joint else ('t' if shade else '*') if v == 0 else 'u' if shade else 't' if y < y0 + 3 else 's')
    return c


def doorway(c, mid, y0, y1, r=7, shut=False):
    """an arched door in a frame of its own; or a slab stands in it"""
    for y in range(y0, y1 + 1):
        for x in range(mid - r - 3, mid + r + 4):
            d = abs(x - mid + .5) / (r + .5) if y > y0 + r else math.hypot((x - mid + .5) / (r + .5), (y0 + r - y) / (r - 1))
            e = abs(x - mid + .5) - r if y > y0 + r else (d - 1) * r
            if d < 1:
                c.dot(x, y, ('K' if (x, y) == (mid, y0 + 12) else '*' if x < mid - r + 3 else 'u' if (y - y0) % 9 == 8 else 't' if x < mid + 3 else 'u') if shut else 'x')
            elif e < 3:
                c.dot(x, y, 'K' if e < 1 else '*' if x < mid else 's')
    if shut:                                                            # a ring cut in the slab
        for a in range(24):
            c.dot(round(mid - .5 + 3.4 * math.cos(a / 24 * math.tau)), round(y0 + 11 + 3.4 * math.sin(a / 24 * math.tau)), 'v')
    return c


def inner_room(shut=False):
    """The walled inner room, 7 x 6: a flat roof of white slabs, an arched door on each of its four sides. The one in the south stands open to
    the eye; those in the west and east are porches with a dark side, the northern one is a gap in the rim of the roof"""
    c = Canvas(112, 96, ROCK)
    x0, x1, top, eave = 14, 97, 8, 50
    c.box(x0, top, x1, eave, 'K', 's')
    c.h_line(x0 + 1, x1 - 1, top + 1, '*').h_line(x0 + 1, x1 - 1, top + 2, '*').rect(x0 + 1, top + 1, x0 + 3, eave - 1, '*').rect(x1 - 3, top + 3, x1 - 1, eave - 1, 't')
    c.box(x0 + 8, top + 8, x1 - 8, eave - 8, 'v', 's').h_line(x0 + 9, x1 - 9, top + 9, 'u').h_line(x0 + 9, x1 - 9, top + 10, 't').v_line(x0 + 9, top + 9, eave - 9, 'u')
    for y in range(top + 17, eave - 8, 8):                              # the slabs of the sunken middle
        c.h_line(x0 + 10, x1 - 9, y, 't')
    for x in range(x0 + 22, x1 - 8, 14):
        c.v_line(x, top + 11, eave - 9, 't')
    m, n = 55.5, (top + eave) / 2
    for r in (6, 11):                                                   # a ring in the middle
        for a in range(120):
            c.dot(round(m + r * 1.25 * math.cos(a / 120 * math.tau)), round(n + r * .8 * math.sin(a / 120 * math.tau)), 'u')
    c.rect(54, round(n) - 1, 57, round(n) + 1, 'v')
    c.rect(x0, eave - 5, x1, eave, 't').h_line(x0, x1, eave - 6, 'v').h_line(x0, x1, eave - 5, '*').h_line(x0, x1, eave, 'K').v_line(x0, eave - 6, eave, 'K').v_line(x1, eave - 6, eave, 'K')
    wall(c, x0 + 2, x1 - 2, eave + 1, 91, 15, 78).h_line(x0 + 2, x1 - 2, eave + 1, 'v').h_line(x0 + 2, x1 - 2, eave + 2, 'u')
    for x in (x0 + 1, x0 + 2, x1 - 1, x1 - 2):
        c.v_line(x, eave + 1, 92, 'K' if x in (x0 + 1, x1 - 1) else 's' if x < 50 else 'v')
    for x in (x0 + 3, 37, 70, x1 - 11):                                 # flat pillars
        c.box(x, eave + 1, x + 8, 91, 'v', 's' if x < 78 else 't').v_line(x + 1, eave + 2, 90, '*' if x < 78 else 's').v_line(x + 7, eave + 2, 90, 'u').h_line(x, x + 8, eave + 1, 'v')
        c.box(x - 1, 86, x + 9, 92, 'K', 't').h_line(x, x + 8, 87, '*')
    c.h_line(x0 + 1, x1 - 1, 92, 'K').h_line(x0 + 2, x1 - 2, 91, 'v')
    doorway(c, 56, 64, 92, 7, shut)
    c.box(44, 91, 67, 95, 'K', 't').h_line(45, 66, 92, '*').h_line(45, 66, 93, 's')
    if not shut:
        c.rect(49, 88, 62, 90, 'x')
    for side in (0, 1):                                                 # the porches west and east, two rows of tiles down
        f = (lambda x: x) if not side else (lambda x: 111 - x)
        for y in range(34, 80):
            for x in range(1, 17):
                if y < 48:
                    k = 'K' if y in (34, 47) or x == 1 else '*' if y < 37 or x < 3 and not side else 's' if y < 43 else 't'
                    if y == 43:
                        k = 'v'
                elif x < 3:
                    continue
                else:
                    arch = 10 * min(1, max(0, (y - 50) / 5)) ** .5
                    dark = y > 50 and x < 3 + arch
                    k = 'K' if x == 3 and not dark or y == 79 else ('t' if (y - 50) % 9 else 'v') if dark and shut else 'x' if dark else 'K' if x < 4.4 + arch and y > 49 else ('u' if side or y < 51 else 't')
                    if dark and shut and x == 3:
                        k = 'K'
                c.dot(f(x), y, k)
    c.box(44, 1, 67, 9, 'K', 's').h_line(45, 66, 2, '*').rect(49, 0, 62, 5, 'x' if not shut else 't').v_line(48, 0, 6, 'K').v_line(63, 0, 6, 'K').h_line(48, 63, 6, 'K')
    if shut:
        c.h_line(49, 62, 1, '*').h_line(49, 62, 0, 'K').h_line(49, 62, 5, 'u')
    c.px[:, 56:] = c.px[:, 55::-1]                                      # both halves alike; the east end of the wall lies in the shade
    for y in range(52, 92):
        for x in range(82, 97):
            k = c.px[y, x]
            c.px[y, x] = {1: 2, 2: 3, 3: 4, 4: 5}.get(int(k), k) if not 34 <= y < 80 or x < 95 else k
    return c


def arch():
    """one white arch by itself, 4 x 4; one walks through between its feet"""
    c = Canvas(64, 64, ROCK)
    for y in range(2, 63):
        for x in range(1, 63):
            q = abs(x - 31.5)
            hole = q < 15 and (y > 24 or (q / 15) ** 2 + ((24 - y) / 13) ** 2 < 1)
            if hole:
                continue
            ring = (q < 20 and y <= 24) and (q / 20) ** 2 + ((24 - y) / 18) ** 2 < 1
            edge = q > 30 or y in (2, 62) or (q < 16 and y > 24) or (y <= 24 and (q / 16) ** 2 + ((24 - y) / 14) ** 2 < 1)
            if edge:
                k = 'K'
            elif ring:                                                  # wedges round the opening
                a = math.atan2(24 - y, x - 31.5)
                k = 'v' if (abs(a - math.pi / 2) * 8 / math.pi) % 1 < .12 else 's'
            elif y < 7:
                k = '*' if y < 4 else 's' if y < 6 else 'v'
            else:
                k = 'v' if (y - 7) % 9 == 8 else '*' if q > 28 else 's' if q > 19 else 't'
            c.dot(x, y, k)
    for x0 in (0, 45):                                                  # the feet
        c.box(x0, 56, x0 + 18, 63, 'K', 't').h_line(x0 + 1, x0 + 17, 57, '*').h_line(x0 + 1, x0 + 17, 58, 's').h_line(x0 + 1, x0 + 17, 62, 'u')
    c.box(26, 1, 37, 13, 'K', 's').h_line(27, 36, 2, '*').rect(30, 5, 33, 8, 'u')
    return c


def hanging():
    """a column broken in three, 1 x 4: the head and a piece of the shaft hang in the air over the stump, their shadow on it"""
    whole, c = column(4), Canvas(16, 64, ROCK)
    for y in range(0, 64):
        for x in range(16):
            j = (0, 1, 1, 2, 1, 0, 1, 2, 2, 1, 0, 0, 1, 2, 1, 0)[x]
            if y < 22 + j:
                c.px[y, x] = whole.px[y, x]
            if y == 21 + j and c.px[y, x]:
                c.dot(x, y, 'K')
            if 27 + j <= y < 39 - j and 3 <= x <= 12:
                c.px[y, x] = whole.px[y, x]
                if y in (27 + j, 38 - j):
                    c.dot(x, y, 'K')
            if y >= 47 + j:
                c.px[y, x] = whole.px[y, x]
                if 3 <= x <= 12 and y < 50 + j:
                    c.dot(x, y, 'K' if y == 47 + j else 'v')
    return c


def broken():
    """the stump of a column, 1 x 2, the break slanting"""
    whole, c = column(4), Canvas(16, 32, ROCK)
    for y in range(32):
        for x in range(16):
            j = 7 + x // 2 + (0, 1, 0, 2)[x // 2 % 4]
            if y >= j:
                c.px[y, x] = whole.px[y + 32, x]
                if 3 <= x <= 12 and y < j + 3:
                    c.dot(x, y, 'K' if y == j else 'v')
    return c


def slanted():
    """a pillar that leans, 2 x 3, its foot half out of the ground"""
    c = Canvas(32, 48, ROCK)
    for y in range(3, 45):
        mid = 10 + (44 - y) * .28
        for q in range(-5, 6):
            x = round(mid + q)
            k = 'KsstttuuvvK'[q + 5]
            c.dot(x, y + (q + 5) // 4, 'K' if y == 3 else '*' if y < 6 and q in range(-4, 4) else 'v' if y in (12, 34) and abs(q) < 5 else k)
    for x in range(2, 21):
        c.dot(x, 44 + (x % 5 > 2), 'K').dot(x, 45 + (x % 5 > 2), 'd' if x % 3 else 'c').dot(x, 46 + (x % 5 > 2), 'K')
    return c


def fallen_arch():
    """a piece of an arch on the ground, 3 x 2: three wedges, a round hollow under them"""
    c = Canvas(48, 32, ROCK)
    for y in range(32):
        for x in range(48):
            d, a = math.hypot((x - 25) / 1.15, y - 33), math.atan2(33 - y, x - 25)
            if 12 < d < 27 and .5 < a < 2.9 and y < 30:
                edge = d < 13.2 or d > 25.8 or a < .56 or a > 2.84 or y == 29
                c.dot(x, y, 'K' if edge or any(abs(a - v) < .035 for v in (1.15, 1.95)) else '*' if d > 23 and a > 1 else 's' if d > 18 and a > 1.2 else 't' if a > 1 else 'u')
    stone(c, 41, 26, 4.6, 4.2, '*stuv'), stone(c, 5, 28, 3, 2.6, '*stuv')
    return c


def cairn(kind=0):
    """rough dark stones, one on the other: 0 five high, 2 x 3; 1 three high, 1 x 2"""
    if kind:
        c = Canvas(16, 32, ROCK)
        for x, y, rx, ry in ((8, 25, 7, 5), (7.4, 17, 5.4, 4.4), (8.4, 10.4, 3.6, 3.2)):
            stone(c, x, y, rx, ry, 'bcdef')
        return c
    c = Canvas(32, 48, ROCK)
    for x, y, rx, ry in ((7, 40, 6, 5), (25, 41, 5.6, 4.6), (16, 38, 11, 7.6), (15, 27.6, 9, 6), (17, 18.4, 7, 5), (15.4, 10.6, 5.2, 4), (16.6, 4.6, 3.2, 2.8)):
        stone(c, x, y, rx, ry, 'bcdef')
    return c


def keystone():
    """The dark rock, 5 x 5: broad above and narrow below as the stone in the crown of an arch, split by cracks that run together in a ring.
    For the bank `night`"""
    c = Canvas(80, 80, ROCK)
    left = lambda y: 6 + (y - 8) * .30 + (0, 1, 1, 0, -1, 0, 1, 2)[y // 4 % 8] * .8
    right = lambda y: 74 - (y - 8) * .28 - (1, 0, 0, 1, 2, 1, 0, 0)[y // 5 % 8] * .8
    for y in range(3, 73):
        for x in range(80):
            brow = 8 - 4 * math.sin(max(0, min(1, (x - 6) / 68)) * math.pi) + (0, 1, 1, 0)[x // 6 % 4]
            a, b = left(max(8, y)), right(max(8, y))
            if y < brow or not a <= x <= b:
                continue
            t = (x - a) / (b - a)
            top = y < brow + 7 - 3 * t
            k = 'K' if x < a + 1 or x > b - 1 or y < brow + 1 else ('a' if t < .7 else 'b') if top else 'b' if t < .16 else 'c' if t < .55 + .06 * math.sin(y / 5) else 'd' if t < .86 else 'e'
            c.dot(x, y, k)
    mid, eye = 39.5, 32
    for a in range(200):                                                # the ring, broken in two places
        v = a / 200 * math.tau
        if .5 < v < .8 or 3.5 < v < 3.8:
            continue
        for r in (14, 15):
            c.dot(round(mid + r * math.cos(v) * 1.08), round(eye + r * math.sin(v)), 'x')
        c.dot(round(mid + 16 * math.cos(v) * 1.08), round(eye + 16 * math.sin(v)), 'a' if .6 < v < 2.6 else 'f')
    for pts in (((39, 6), (41, 12), (38, 17)), ((25, 27), (17, 24), (13, 27)), ((54, 36), (60, 40), (63, 38)), ((36, 46), (38, 54), (34, 61), (36, 70)), ((52, 25), (60, 17), (63, 9)), ((38, 54), (46, 60), (47, 66))):
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            n = max(abs(x1 - x0), abs(y1 - y0))
            for i in range(n + 1):
                x, y = round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n)
                c.dot(x, y, 'x').dot(x + 1, y, 'x').dot(x + 2, y, 'b' if x < 44 else 'c')
    for x, y, w in ((32, 27, 4), (43, 27, 4), (35, 37, 9)):                    # dents that look back
        c.rect(x, y, x + w, y + 2, 'x').h_line(x + 1, x + w - 1, y + 3, 'x').h_line(x + 1, x + w - 1, y + 1, 'm' if y < 30 else 'M')
    for x, y, r in ((22, 73, 7), (57, 73, 7.4), (39, 75, 5), (12, 75, 4), (68, 76, 3.6)):
        stone(c, x, y - 1, r, min(5, r * .7), 'bcdef')
    return c


def puddle(kind=0):
    """a shallow puddle on the wet ground, grey as the sky"""
    c = Canvas(16, 16, WAY)
    return c.art(1, 4, ['  dddddd   ', ' dTTTTTTddd', 'dTTSSSSTTTd', ' dTTTSSSTd ', '  ddddddd  ']) if not kind else c.art(5, 7, [' ddddd ', 'dTTSSTd', ' dTTTd '])


def fog(kind=0):
    """a bank of fog low over the ground, 3 x 2 or 2 x 1; one walks through it. In the inks of the lids: nothing still uses them"""
    return vapour.bank_of_fog(*((48, 32), (32, 16))[kind], WAY, 'sST', kind)


def shaft():
    """a square hole framed in white stone, steps go down into the dark; 3 x 3, the door in the middle of its foot"""
    c = Canvas(48, 48, ROCK)
    c.box(2, 6, 45, 45, 'K', 's').h_line(3, 44, 7, '*').h_line(3, 44, 8, '*').v_line(3, 7, 44, '*').v_line(44, 9, 44, 'u').h_line(4, 44, 44, 'u')
    for x in range(10, 40, 8):
        c.v_line(x, 9, 13, 'u')
    c.box(10, 14, 37, 41, 'K', 'x')
    for n in range(4):
        y = 40 - n * 5
        c.rect(12 + n, y - 4, 35 - n, y - 1, 'stuv'[n]).h_line(12 + n, 35 - n, y - 4, '*stu'[n]).h_line(12 + n, 35 - n, y, 'K')
    c.rect(10, 41, 37, 45, 's').h_line(10, 37, 45, 'K').h_line(10, 37, 44, 'u').h_line(10, 37, 41, '*').v_line(9, 14, 44, 'v').v_line(38, 14, 44, 'v')
    return c
