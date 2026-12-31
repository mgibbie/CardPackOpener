"""Mount Lanakila: snowed-up trees, ice, the lift, the flags and the white hall of the League."""
import math

from canvas import Canvas
from temples import A, disc

# General's palette 2 and palette 3 with snow where the lawn was: 12 to 14 the ground, 11 a trodden path, the rest needles and bark
PINE = 'ffffff dce8f4 8cb4b4 487c84 b8d0dc 7c98b8 2c5060 1c3044 a47c64 70503c d2d2e2 c0d4e8 eaf2fa ffffff 5c8c94'.split()
PINES = dict(zip('*wgGspDKtTqcnlm', range(1, 16)))
FROZEN = 'ffffff e8f0f8 ccdcec a8c0d8 8098b8 c0d4e8 ffffff 2c3048 f8fcff dce6f2 b4c0d4 8c7c80 685450 48383c eaf2fa'.split()
ICE = '243c70 ffffff dcf8ff a8e4f8 6cc0ec 3c90d0 2c64a8 e8c050 d43c4c 942c40 c4ccd8 8c98ac 5c6880 3c4458 f08030'.split()
I = dict(zip('K*abcdeyrRsSqQo', range(1, 16)))


def pine(small=False):
    """a tall dark tree under snow; two wide and three high, or a young one, one wide and two high"""
    if small:
        c = Canvas(16, 32, PINES)
        tiers, foot, x0 = ((3, 12, 1, 5), (9, 20, 1, 6), (15, 27, 2, 7)), 30, 7.5
    else:
        c = Canvas(32, 48, PINES)
        tiers, foot, x0 = ((1, 16, 1, 8), (9, 27, 3, 11), (18, 40, 4, 14)), 46, 15.5
    c.rect(int(x0) - 1, tiers[-1][1], int(x0) + 2, foot, 'T').v_line(int(x0) - 1, tiers[-1][1], foot, 't').v_line(int(x0) + 2, tiers[-1][1], foot, 'K')
    for y0, y1, a, b in reversed(tiers):
        for y in range(y0, y1 + 1):
            k = (y - y0) / (y1 - y0)
            half = a + (b - a) * k
            for x in range(c.w):
                u = (x - x0) / half
                rag = (0, 1, 2, 1)[x % 4]                    # needles hang in points
                if abs(u) > 1 or y > y1 - rag - (abs(u) > .8) * 2:
                    continue
                snow = y - y0 < 3 + (y1 - y0) * (.55 - .28 * u) + (0, 2, 3, 1, 1)[x % 5]
                c.dot(x, y, ('*' if u < .25 else 'w' if u < .7 else 's') if snow else 'g' if u < -.4 else 'G' if u < .35 else 'D')
    return c.outline('K')


def ice_pillar(tall=True):
    """a pillar of blue ice; two wide and three high, or a stump, one wide and two high"""
    c = Canvas(32 if tall else 16, 48 if tall else 32, I)
    for x0, x1, top, foot, tip in (((3, 12, 14, 43, 7), (19, 29, 20, 45, 25), (9, 22, 1, 46, 14)) if tall else ((8, 14, 13, 28, 11), (1, 9, 4, 30, 4))):
        for y in range(top, foot + 1):
            k = min(1, (y - top) / 9)
            a, b = round(tip + (x0 - tip) * k), round(tip + (x1 - tip) * k)
            m = a + (b - a) * .38
            for x in range(a, b + 1):
                v = 'K' if x in (a, b) or y in (top, foot) else 'a' if x < m - 1 else '*' if x < m else 'b' if x < m + (b - m) * .5 else 'c'
                if v in 'bc' and (x + y) % 17 in (0, 1):
                    v = 'a' if v == 'b' else 'b'
                if v == 'a' and y > foot - 6:
                    v = 'b'
                c.dot(x, y, v)
    return c


def ice_block():
    """a slab of ice in the way, two wide and two high"""
    c = Canvas(32, 32, I)
    c.fill(lambda x, y: 3 <= x <= 28 and 4 <= y <= 29 and x + y > 9 and 31 - x + y > 7 and not (x < 5 and y > 27), lambda x, y: ('*' if x + y < 16 else 'a') if y < 11 - (x > 20) else 'b' if x < 18 + (y - 10) // 5 else 'c')
    for k in range(9):
        c.dot(7 + k, 24 - k, '*').dot(8 + k, 24 - k, 'a').dot(20 + k // 2, 27 - k, 'b')
    return c.outline('K')


def lattice(c, x0, y0, x1, y1):
    """a mast of steel bars"""
    w = x1 - x0
    c.rect(x0, y0, x0 + 1, y1, 's').rect(x1 - 1, y0, x1, y1, 'S').v_line(x0 - 1, y0, y1, 'K').v_line(x0 + 2, y0, y1, 'K').v_line(x1 - 2, y0, y1, 'K').v_line(x1 + 1, y0, y1, 'K')
    for y in range(y0, y1 + 1):
        k = (y - y0) % (2 * w - 6)
        q = k if k < w - 3 else 2 * w - 6 - k
        c.dot(x0 + 3 + min(q, w - 6), y, 'q').dot(x0 + 3 + min(q, w - 6), min(y1, y + 1), 'Q')
    return c


def lift():
    """the lift up the mountain: a crane of steel and the cage under its arm, on a snowed-up footing; six wide and eight high. The cage is walked into"""
    c = Canvas(96, 128, I)
    lattice(c, 66, 14, 81, 116)
    c.box(4, 10, 92, 18, 'K', 'y').h_line(5, 91, 11, '*').h_line(5, 91, 17, 'o')
    for x in range(8, 90, 8):
        c.fill(lambda u, y: 12 <= y <= 16 and 0 <= u - x - (16 - y) < 3, 'Q', (x, 12, x + 8, 17))
    c.box(62, 4, 85, 24, 'K', 'r').rect(63, 5, 84, 6, 'R').box(66, 9, 74, 17, 'K', 'b').rect(67, 10, 69, 13, '*').v_line(83, 7, 23, 'R').h_line(60, 87, 3, '*').h_line(60, 87, 2, 'a').h_line(60, 87, 1, 'K').h_line(60, 87, 4, 'K')
    for x in (18, 37):                                       # ropes
        for y in range(19, 72):
            c.dot(x, y, 'K' if y % 3 else 'S')
    c.box(12, 70, 44, 113, 'K', 'S').box(10, 66, 46, 72, 'K', 'r').h_line(11, 45, 67, '*').h_line(11, 45, 68, 'a')
    c.box(15, 76, 41, 92, 'K', 'c').rect(16, 77, 40, 79, 'b')
    for x in (15, 47 - 6):
        c.v_line(x, 72, 112, 'K')
    c.rect(16, 93, 40, 95, 's').box(16, 80, 31, 113, 'K', 'q').rect(18, 82, 29, 113, 'Q').v_line(17, 81, 112, 's')
    for x in (34, 38):
        c.v_line(x, 76, 92, 'K')
    for x in range(12, 45, 6):                               # stripes at the foot of the cage
        if not 14 < x < 30:
            c.rect(x + 1, 108, min(43, x + 3), 112, 'y')
    c.box(6, 113, 89, 127, 'K', 's').h_line(7, 88, 114, '*').h_line(7, 88, 115, '*').h_line(7, 88, 116, 'a').h_line(7, 88, 126, 'q')
    c.rect(16, 113, 31, 127, 'S')
    for y in (113, 117, 121, 125):
        c.h_line(16, 31, y, 's').h_line(16, 31, y + 2, 'q')
    c.v_line(15, 113, 127, 'K').v_line(32, 113, 127, 'K')
    c.box(60, 104, 87, 116, 'K', 'S').h_line(61, 86, 105, '*').h_line(61, 86, 106, 'a')
    return c


def flag(colour='c'):
    """a tall flag beside a stair, one wide and three high"""
    c = Canvas(16, 48, A)
    c.box(2, 2, 4, 45, 'K', 'b').rect(1, 0, 5, 2, 'O').box(0, 43, 6, 47, 'K', 'c')
    a, b = {'blue': 'Ge', 'gold': 'yO', 'violet': 'mM'}[colour]
    for y in range(4, 35):
        for x in range(5, 15):
            if y > 33 - (4.5 - abs(x - 9.5)) * 1.4:          # two points at the lower end
                continue
            c.dot(x, y, '*' if y in (8, 9) else a if x < 11 else b)
    for x in range(5, 15):
        ys = [y for y in range(4, 35) if c.px[y, x]]
        c.dot(x, 4, 'K').dot(x, max(ys), 'K')
    c.v_line(14, 4, 32, 'K')
    return c.fill(lambda x, y: math.hypot(x - 9.5, y - 17) < 3.6, lambda x, y: '*' if x + y < 27 else 'c', (5, 12, 14, 22))


def glass(x, y):
    """tall panes that mirror the sky"""
    if x % 8 == 7 or y % 16 == 15:
        return 'c'
    k = (x + y) % 32
    return 'g' if k < 5 else '*' if k == 5 else 'B' if 14 < k < 20 else 'G'


def league():
    """the hall of the League: two wings of glass, a high middle under a pointed roof of white steel, the ball in gold and blue over the doors; thirteen wide and ten high"""
    c = Canvas(208, 160, A)
    m = 103.5
    for x0, x1, y0 in ((2, 70, 70), (137, 205, 70)):         # the wings: roofs that rise to the middle
        for x in range(x0, x1 + 1):
            top = y0 - (x - x0) // 4 if x0 < 100 else y0 - (x1 - x) // 4
            for y in range(top, 144):
                d = y - top
                c.dot(x, y, 'K' if d == 0 or d == 9 or y == 143 or x in (x0, x1) else '*' if d < 4 else 'a' if d < 7 else 'c' if d < 9 else 'd' if d == 10 else 'b' if y > 132 else 'K' if y == 132 else glass(x, y))
        c.h_line(x0 + 1, x1 - 1, 133, '*').h_line(x0 + 1, x1 - 1, 141, 'd').h_line(x0 + 1, x1 - 1, 142, 'd')
    for x in range(54, 154):                                 # the middle
        k = abs(x - m)
        top = round(6 + k * .52 + max(0, k - 34) * .9)
        for y in range(top, 144):
            d = y - top
            c.dot(x, y, 'K' if d == 0 or d == 13 or y == 143 or x in (54, 153) else '*' if d < 6 else 'a' if d < 10 else 'c' if d < 13 else 'd' if d == 14 else glass(x, y) if k < 30 else '*' if x in (56, 57, 136, 137) else 'c' if x > 146 else 'a')
    for x in (72, 131):
        c.box(x, 56, x + 4, 143, 'K', 'a').v_line(x + 1, 57, 142, '*').v_line(x + 3, 57, 142, 'c')
    for x in (60, 140):                                      # lines of light on the piers
        c.rect(x, 62, x + 1, 130, 'g').rect(x + 5, 70, x + 6, 130, 'G')
    c.fill(lambda x, y: math.hypot(x - m, y - 58) < 23, lambda x, y: 'K' if math.hypot(x - m, y - 58) > 21.8 else 'y' if math.hypot(x - m, y - 58) > 19.5 and x + y < 160 else 'O' if math.hypot(x - m, y - 58) > 18 else 'K' if math.hypot(x - m, y - 58) > 17 or abs(y - 58) < 2 else ('G' if x + y < 156 else 'B') if y < 58 else '*' if x < 110 else 'c', (78, 34, 128, 82))
    c.fill(lambda x, y: math.hypot(x - m, y - 58) < 6.5, lambda x, y: 'K' if math.hypot(x - m, y - 58) > 5 else '*' if x + y < 163 else 'c', (94, 50, 112, 66))
    c.box(74, 92, 133, 103, 'K', '*').h_line(75, 132, 100, 'c').h_line(75, 132, 101, 'd').h_line(75, 132, 102, 'd')      # the canopy
    for k in range(5):
        c.rect(84 + k * 9, 95, 87 + k * 9, 98, 'y').h_line(84 + k * 9, 87 + k * 9, 98, 'O')
    c.rect(78, 104, 129, 143, 'e').h_line(78, 129, 104, 'K').h_line(78, 129, 105, 'B')
    c.v_line(77, 104, 143, 'K').v_line(130, 104, 143, 'K')
    for x in (80, 112):                                      # panes beside the doors
        c.box(x, 108, x + 15, 143, 'K', 'G').fill(lambda u, y: (u + y) % 22 < 6, 'g', (x + 1, 109, x + 14, 142))
    c.box(96, 108, 111, 143, 'K', 'b').rect(98, 111, 102, 141, 'g').rect(105, 111, 109, 141, 'g').v_line(103, 109, 142, 'K').v_line(104, 109, 142, 'K').rect(98, 130, 102, 141, 'G').rect(105, 130, 109, 141, 'G')
    for k, y in enumerate(range(144, 160, 4)):               # broad steps
        a = 70 - k * 2
        c.rect(a, y, 207 - a, y + 3, 'a').h_line(a, 207 - a, y, '*').h_line(a, 207 - a, y + 2, 'c').h_line(a, 207 - a, y + 3, 'd').rect(a - 1, y, a - 1, y + 3, 'K').rect(208 - a, y, 208 - a, y + 3, 'K')
    for x0, x1 in ((2, 62), (145, 205)):                     # snow heaped along the wings
        for x in range(x0, x1 + 1):
            h = 5 + round(2 * math.sin(x * .45) + math.sin(x * .9))
            for y in range(147 - h, 150):
                c.dot(x, y, '*' if y < 147 else 'b')
    return c


def snow_heap():
    """swept-up snow, two wide and one high"""
    c = Canvas(32, 16, I)
    c.fill(lambda x, y: ((x - 11) / 10.5) ** 2 + ((y - 14) / 11) ** 2 < 1 and y < 15 or ((x - 22) / 9) ** 2 + ((y - 14) / 7) ** 2 < 1 and y < 15, lambda x, y: '*' if x + y < 22 or 20 < x and x + y < 30 else 'a' if y < 12 else 's')
    return c.outline('S')


def melting():
    """what is left of the snow on the grass: two thin patches, two wide and one high, walked over"""
    c = Canvas(32, 16, PINES)
    for cx, cy, a, b in ((9, 7, 8, 4.4), (17, 9, 7, 3.4), (26, 5, 4, 2)):
        for y in range(16):
            for x in range(32):
                d = ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 + (0, .14, .22, .1, -.06, .05)[(x * 2 + y) % 6]
                if d < 1:
                    c.dot(x, y, 's' if d > .62 and y > cy else '*' if d > .5 else 'n')
    return c


def trodden(x, y, near):
    """a path of trodden snow"""
    from grounds import cut_corner, depth
    d, side = depth(x, y, near)
    rag = (0, 1, 1, 0, 2, 1, 0, 1)[(x if side in ('n', 's') else y) // 2 % 8]
    if cut_corner(x, y, near, 4) or d < rag:
        return None
    if d <= rag + 1:
        return 'p' if d == rag and side in ('n', 'w', 'nw') else 's' if side in ('n', 'w', 'nw') else '*'
    return 's' if (x + y // 4 * 5) % 16 < 2 and y % 4 == 1 else 'n' if (x % 16, y % 16) in ((4, 7), (5, 7), (12, 14)) else 'q'


def patch(x, y, near):
    """snow that lies on a meadow, thin at its rim"""
    from grounds import cut_corner, depth
    d, side = depth(x, y, near)
    rag = (0, 1, 3, 3, 2, 0, 1, 2)[(x if side in ('n', 's') else y) // 2 % 8]
    if cut_corner(x, y, near, 6) or d < rag:
        return None
    if d < rag + 2:
        return 's' if d == rag and side not in ('n', 'w', 'nw') else '*'
    return 'c' if (x % 8, y % 8) in ((1, 2), (5, 6)) else 'l' if (x % 8, y % 8) in ((5, 2), (1, 6)) else 'n'
