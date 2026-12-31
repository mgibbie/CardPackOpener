"""AlolaBoats: inside the houseboats of the Seafolk. The trader's hold with a wing of stone hung from its
beams, the boat of noodles by the metre, and the boat where paint is on floor, walls and ceiling."""
import math

import inside as i
import town_rooms as t
from canvas import Canvas
from inside import AGAINST, COUNTER, FIT, FREE, FREE3, GEAR, SEA, WALL, WAY, block, disc, ellipse
from wanted import ship_door

BANKS = LOOKS = {
    # tarred planks between ribs, a deck scrubbed pale
    'hold': '2e2a40 d9c7a2 b3926a 8e6e50 7c5a44 634639 4d3733 3d2c30 c9aa7c bd9c6e 9d7d56 a4875f 987b55 7c6143 58b0b8',
    # red and cream, a floor of warm boards
    'galley': '46283a fff6da f8e6b8 e6c88e e0644c c04a42 95363c 642a34 dba468 d0975c b17a48 b98450 ac7747 8d5d39 ffd05a',
    # white boards with every colour on them
    'paint': '4a4460 ffffff f3eef0 dcd2dc f46a7c 4fb6e6 ffd348 6a5c86 ece4dc e2d8d0 c8bcb8 c4bbb8 bab0ae a0969a 68c884',
    # the paints themselves
    'pots': '453c58 ffffff f1ecee d2c8d4 e2b078 ba8250 86583c 8a6fd0 58c47c f06478 b83e62 ffdc56 f29a3c 5fc0ee 3a78bc',
    # a thing made of stone
    'stone': '35384a f0ede2 d9d5c9 bdb9b0 9c9a98 7f7e84 666674 50526a a88e6a 86694c 5e4a3c c0a27a e6dcc0 8fa3a8 6f8288'}
P = {' ': 0, **{c: k + 1 for k, c in enumerate('K*wvlmdVnrRyobB')}}
Q = {' ': 0, **{c: k + 1 for k, c in enumerate('K*wvgGdDlmoyYbB')}}


def ribs(main, light, dark, line):
    """planks, and a rib of the hull at the seam of every tile"""
    def top(x, y):
        if x < 3 or x == 15:
            return 'K' if x in (2,) else light if x == 0 else 'l' if x == 1 else 'K'
        return line if y in (7, 15) else 'v' if y in (8, 0) and x % 7 < 4 else main
    def low(x, y):
        if y > 12:
            return {13: 'l', 14: 'D', 15: 'K'}[y]
        if x < 3 or x == 15:
            return 'K' if x == 2 else light if x == 0 else 'l' if x == 1 else 'K'
        return line if y in (6,) else dark if y > 9 else 'l' if y == 7 and x % 7 < 4 else main
    return top, low


hold_top, hold_low = ribs('m', 'v', 'd', 'D')


def hold_floor(x, y):
    v = y % 8
    return 'f' if v == 7 or x == 9 and y > 8 else 'b' if v == 2 and x < 7 or v == 5 and y < 8 and x > 8 else 'a'


def galley_top(x, y):
    return 'd' if x == 15 or y == 15 else 'l' if x == 0 or y == 8 else 'K' if y == 7 else 'v' if y == 6 or y < 6 and x in (7,) else 'w' if y < 6 else 'm'


def galley_low(x, y):
    if y > 12:
        return {13: 'd', 14: 'D', 15: 'K'}[y]
    return 'y' if y in (4, 5) else 'd' if x == 15 or y in (3, 6) else 'l' if x == 0 or y == 7 else 'm'


def paint_top(x, y):
    return 'v' if y in (7, 15) or x == 15 else '*' if y in (0, 8) else 'w'


def paint_low(x, y):
    return {13: 'v', 14: 'D', 15: 'K'}[y] if y > 12 else 'v' if y == 7 or x == 15 else '*' if y in (0, 8) else 'w'


def paint_floor(x, y):
    v = y % 8
    return 'f' if v == 7 or x == 10 and y > 8 else 'b' if v == 3 and x < 6 or v == 5 and y < 8 and x > 8 else 'a'


def splash(kind):
    """paint thrown at the wall: it runs down in drops; or the hands somebody printed there. Three wide and two high; P"""
    c = Canvas(48, 32, P)
    if kind:
        for x, y, n in ((3, 10, 'b'), (18, 4, 'r'), (33, 11, 'n')):
            c.fill(ellipse(x + 5, y + 10, 4.6, 4.4), n)
            for u, v, h in ((1, 3, 5), (4, 0, 7), (7, 1, 6)):
                c.rect(x + u, y + v, x + u + 1, y + v + h, n)
            c.rect(x + 10, y + 7, x + 12, y + 8, n)
        return c
    for x, y, a, b, n in ((15, 9, 11, 6, 'r'), (32, 13, 11, 6, 'y'), (4, 4, 2, 2, 'r'), (43, 5, 2.4, 2, 'y'), (27, 3, 2, 1.6, 'r'), (42, 23, 1.6, 1.6, 'y')):
        c.fill(ellipse(x, y, a, b), n)
    for x, y, n in ((7, 21, 'r'), (12, 27, 'r'), (18, 18, 'r'), (27, 24, 'y'), (34, 28, 'y'), (39, 20, 'y')):
        c.rect(x, 9, x + 1, y, n).fill(ellipse(x + .5, y, 1.6, 2), n)
    return c.fill(lambda x, y: ellipse(15, 9, 11, 6)(x, y) and ellipse(32, 13, 11, 6)(x, y), 'o').h_line(9, 15, 5, 'w').h_line(31, 37, 9, '*')


def drops():
    """a trail of drops, and steps of somebody who walked through them; three wide and two high; P"""
    c = Canvas(48, 32, P)
    for x, y, n in ((3, 20, 'b'), (14, 8, 'b'), (25, 20, 'b'), (36, 8, 'b')):
        c.fill(ellipse(x + 3, y + 5, 3.4, 2.6), n).fill(ellipse(x + 8, y + 5, 1.8, 1.8), n)
    for x, y, r, n in ((8, 5, 2, 'r'), (30, 15, 1.4, 'y'), (43, 26, 2, 'r'), (18, 28, 1.6, 'n')):
        c.fill(ellipse(x, y, r, r), n)
    return c


def porthole(steam=False):
    """a round window with a rim of brass, two wide and two high; steam: nothing to be seen but a wiped streak; SEA"""
    c, m = Canvas(32, 32, SEA), 15.5
    c.fill(ellipse(m, 15, 14.6, 14.6), 'K').fill(ellipse(m, 15, 13.6, 13.6), 'Y').fill(ellipse(m - 1, 14, 12.4, 12.4), 'y').fill(ellipse(m, 15, 10.8, 10.8), 'K')
    glass = ellipse(m, 15, 9.8, 9.8)
    if steam:
        c.fill(glass, 'v').fill(lambda x, y: glass(x, y) and (x * 3 + y * 5) % 11 < 4 and y > 12, 'w')
        c.fill(lambda x, y: glass(x, y) and 0 <= x + y - 24 <= 5 and 8 < y < 22, 'c').v_line(11, 17, 22, 'c').v_line(20, 16, 20, 'c')
    else:
        c.fill(glass, 'c').fill(lambda x, y: glass(x, y) and y > 14, 'b').fill(lambda x, y: glass(x, y) and (y == 14 or y == 18 and x % 6 < 3), '*').h_line(10, 14, 9, '*').h_line(16, 20, 11, '*')
    for x, y in ((4, 4), (26, 4), (4, 25), (26, 25)):
        c.dot(x, y, 'K')
    return c


def wing():
    """a wing of stone on chains from the beams, seven wide and five high, all of it over the player's head; 'stone'"""
    c = Canvas(112, 80, Q)
    c.box(0, 0, 111, 6, 'K', 'm').h_line(1, 110, 1, 'l').h_line(1, 110, 5, 'o')
    for x in (20, 86):
        c.box(x - 6, 0, x + 6, 7, 'K', 'B').h_line(x - 5, x + 5, 1, 'v').v_line(x, 1, 6, 'K')        # an iron band round the beam
    # its bones: the arm, then fingers with skin of stone between them
    root, wrist = (10, 52), (78, 16)
    tips = ((107, 30), (96, 62), (72, 74), (42, 72), (17, 66))
    def poly(pts):
        def within(x, y):
            s = False
            for (a, b), (d, e) in zip(pts, pts[1:] + pts[:1]):
                if (b > y) != (e > y) and x < (d - a) * (y - b) / (e - b) + a:
                    s = not s
            return s
        return within
    skin = [root, (40, 27), wrist]
    for k, (a, b) in enumerate(tips):
        skin.append((a, b))
        if k < 4:
            u, v = tips[k + 1]
            skin.append(((a + u) / 2 + (wrist[0] - (a + u) / 2) * .16, (b + v) / 2 + (wrist[1] - (b + v) / 2) * .16))
    within = poly(skin)
    c.fill(lambda x, y: any(within(x + a, y + b) for a in (-1, 0, 1) for b in (-1, 0, 1)), 'K').fill(within, 'g')
    c.fill(lambda x, y: within(x, y) and not within(x + 3, y + 4), 'G').fill(lambda x, y: within(x, y) and not within(x - 3, y - 4), 'v')
    def bone(p, q, r0, r1):
        n = int(max(abs(p[0] - q[0]), abs(p[1] - q[1]))) + 1
        dots = [(p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n, r0 + (r1 - r0) * k / n) for k in range(n + 1)]
        c.fill(lambda x, y: any((x - a) ** 2 + (y - b) ** 2 <= (r + 1) ** 2 for a, b, r in dots), 'd').fill(lambda x, y: any((x - a) ** 2 + (y - b) ** 2 <= r * r for a, b, r in dots), 'w')
        c.fill(lambda x, y: any((x - a + .8) ** 2 + (y - b + .8) ** 2 <= (r * .55) ** 2 for a, b, r in dots), '*')
    for p in tips[:-1]:
        bone(wrist, p, 2.2, .9)
    bone(root, (40, 27), 4, 3.4), bone((40, 27), wrist, 3.4, 3.2)
    for x, y1 in ((20, 46), (86, 22)):         # the chains, and the sling each of them holds the arm in
        for y in range(8, y1 - 5, 5):
            c.box(x - 2, y, x + 2, y + 5, 'K', 'v').rect(x, y + 2, x, y + 3, 'K')
        c.fill(lambda u, v: abs(math.hypot((u - x) / 1.0, v - y1) - 7) < 2.2, 'K').fill(lambda u, v: abs(math.hypot(u - x, v - y1) - 7) < 1.1, 'v')
    for x, y in ((60, 44), (61, 45), (62, 45), (63, 46), (63, 47), (64, 48), (36, 50), (37, 51), (37, 52), (38, 53), (88, 40), (89, 41), (89, 42)):
        c.dot(x, y, 'd')
    return c.box(18, 32, 23, 36, 'K', 'B').box(84, 18, 88, 22, 'K', 'B')


def chest():
    """the trader's chest, open: cloth, a shell, a coin or two; two wide and two high; FIT"""
    c = Canvas(32, 32, FIT)
    c.box(1, 2, 30, 13, 'K', 'd').rect(3, 4, 28, 11, 'D').h_line(2, 29, 3, 'm').box(1, 13, 30, 30, 'K', 'm').h_line(2, 29, 14, 'l').h_line(2, 29, 22, 'd')
    c.art(4, 7, [' KKKK   KK    KKKK  ', 'KrrrRKKyYYK KwwwvK  ', 'KrrRRRKKYKKKwwvwvK  ', 'KrRRRRRKyYYKwvwvwK  ', 'KRRRRRRKYYYKKvwvKK  ', 'KKKKKKKKKKKKKKKKKK  '])
    for x in (4, 25):
        c.v_line(x, 14, 29, 'Y').v_line(x + 1, 14, 29, 'Y')
    return c.box(13, 13, 18, 19, 'K', 'y').dot(15, 16, 'K').dot(16, 16, 'K')


def cargo():
    """crates and sacks lashed down with a rope, four wide and three high; FIT"""
    c = Canvas(64, 48, FIT)
    for x, y, w in ((1, 24, 26), (6, 4, 22)):
        c.box(x, y, x + w, y + 22, 'K', 'm').h_line(x + 1, x + w - 1, y + 1, 'l').rect(x + 1, y + 8, x + w - 1, y + 9, 'd').rect(x + 1, y + 15, x + w - 1, y + 16, 'd')
        for k in (x + 2, x + w - 4):
            c.rect(k, y + 1, k + 2, y + 21, 'l').v_line(k + 3, y + 1, y + 21, 'd')
    for x, y in ((29, 24), (45, 26), (36, 8)):
        c.fill(lambda u, v: ellipse(x + 8, y + 11, 9.6, 10.6)(u, v) and v < y + 21, 'K').fill(lambda u, v: ellipse(x + 8, y + 11, 8.6, 9.6)(u, v) and v < y + 20, 'v').fill(lambda u, v: ellipse(x + 6.4, y + 9, 5.6, 6.4)(u, v), 'w')
        c.box(x + 5, y - 2, x + 11, y + 2, 'K', 'w').h_line(x + 4, x + 12, y + 3, 'R').h_line(x + 4, x + 12, y + 4, 'K')
    for x in range(1, 63):
        y = 36 + round(2 * math.sin(x / 9))
        c.dot(x, y - 1, 'K').dot(x, y, 'Y' if x % 3 else 'm').dot(x, y + 1, 'K')
    return c


def rack():
    """noodles by the metre: hung in long loops over a pole, four wide and four high; FIT"""
    c = Canvas(64, 64, FIT)
    for x in (1, 58):
        c.box(x, 1, x + 4, 62, 'K', 'm').v_line(x + 1, 2, 61, 'l')
    for x in range(7, 57):
        k = (x - 7) // 10
        end = 52 - (k % 3) * 4 + (1 if x % 2 else 0)
        u = (x - 7) % 10
        if u > 8:
            continue
        c.v_line(x, 5, end, 'K' if u in (0, 8) else '*' if u in (2, 5) else 'y' if u in (1, 4, 7) else 'Y').dot(x, end + 1, 'K')
        if u in (2, 5):
            for y in range(12, end - 2, 9):
                c.dot(x, y + u % 3, 'Y')
    c.box(0, 2, 63, 7, 'K', 'l').h_line(1, 62, 3, 'w').h_line(1, 62, 6, 'm')
    return c.box(3, 57, 60, 61, 'K', 'm')


def counter():
    """the counter with bowls, chopsticks and two pots that boil over it, eight wide and three high; the first row is the cook's; GEAR"""
    c, e = Canvas(128, 48, GEAR), 127
    c.box(0, 22, e, 47, 'K', 'R').rect(1, 23, e - 1, 30, 'Y').h_line(1, e - 1, 23, 'y').h_line(1, e - 1, 31, 'K').rect(1, 44, e - 1, 46, 'o')
    for x in range(4, 124, 15):
        c.box(x, 34, x + 11, 41, 'K', 'r').rect(x + 5, 36, x + 6, 39, 'y')
    for x in (12, 92):                         # the pots and their steam
        c.box(x, 10, x + 23, 27, 'K', 'g').rect(x + 1, 11, x + 6, 26, 'w').rect(x + 18, 11, x + 22, 26, 'G').h_line(x - 2, x + 25, 14, 'K').h_line(x - 1, x + 24, 13, 'g')
        c.fill(ellipse(x + 11.5, 10, 12.4, 3.6), 'K').fill(ellipse(x + 11.5, 9.6, 11, 2.6), 'y').h_line(x + 5, x + 9, 9, '*').h_line(x + 13, x + 18, 10, 'Y')
        for k, u in enumerate((3, 11, 18)):
            for y in range(0, 7):
                s = round(1.4 * math.sin(y * .9 + k * 2))
                c.dot(x + u + s, y, 'w').dot(x + u + s + 1, y, '*')
    for x, a in ((42, 'r'), (60, 'b'), (77, 'r')):
        c.fill(lambda u, v: ellipse(x + 6, 19, 7.4, 8)(u, v) and v > 18, 'K').fill(lambda u, v: ellipse(x + 6, 19, 6.4, 7)(u, v) and v > 18, a).h_line(x + 1, x + 4, 21, '*')
        c.fill(ellipse(x + 6, 18.6, 7.4, 2.8), 'K').fill(ellipse(x + 6, 18.4, 6.2, 1.8), 'y').h_line(x + 3, x + 5, 18, 'Y').dot(x + 8, 18, 'n').dot(x + 9, 18, 'n')
        for k in range(8):
            c.dot(x + 7 + k, 17 - k, 'o').dot(x + 9 + k, 17 - k, 'o')
    return c


def steam_pots():
    """baskets for steaming, piled up, with a cloud over them, two wide and three high; FIT"""
    c = Canvas(32, 48, FIT)
    for y in (34, 25, 16):
        c.fill(lambda u, v: ellipse(15.5, y + 9, 13, 3.4)(u, v) or 2.5 <= u <= 28.5 and y <= v <= y + 9, 'K').fill(lambda u, v: ellipse(15.5, y + 8, 12, 3)(u, v) or 3.5 <= u <= 27.5 and y <= v <= y + 8, 'l').h_line(4, 27, y + 5, 'm').h_line(4, 27, y + 8, 'm')
    c.fill(ellipse(15.5, 16, 13, 4), 'K').fill(ellipse(15.5, 15.6, 12, 3), 'w').h_line(8, 14, 15, '*').rect(14, 11, 17, 13, 'K')
    for x, y, r in ((9, 6, 4), (17, 4, 4), (23, 7, 3)):
        c.fill(ellipse(x, y, r, r * .8), 'v')
    for x, y, r in ((9, 5.4, 3.4), (17, 3.4, 3.2), (23, 6.4, 2.4)):
        c.fill(ellipse(x, y, r, r * .8), '*')
    return c


def big_picture():
    """a picture as wide as the wall: sea, a red sun, a round fish that leaps; seven wide and two high; P"""
    c = Canvas(112, 32, P)
    c.box(0, 1, 111, 30, 'K', 'm').rect(2, 3, 109, 28, 'o').fill(lambda x, y: 2 <= x <= 109 and 3 <= y <= 9, 'y').fill(lambda x, y: 2 <= x <= 109 and 3 <= y <= 5 and x % 13 < 8, 'o')
    disc(c, 82, 13, 10, 9, 'r').fill(ellipse(80, 11, 5, 4), 'o')
    c.fill(lambda x, y: 2 <= x <= 109 and 16 + 2.4 * math.sin(x / 7) <= y <= 28, 'b').fill(lambda x, y: 2 <= x <= 109 and 21 + 2 * math.sin(x / 5 + 1) <= y <= 28, 'B').fill(lambda x, y: 2 <= x <= 109 and 0 <= y - 16 - 2.4 * math.sin(x / 7) < 1.2, '*')
    c.fill(ellipse(36, 13, 13, 8), 'K').fill(ellipse(36, 13, 12, 7), 'V').fill(ellipse(35, 16, 9, 3.4), 'w').rect(27, 9, 29, 11, '*').dot(28, 10, 'K').h_line(24, 30, 14, 'K')
    c.fill(lambda x, y: 47 <= x <= 56 and abs(y - 11) <= (x - 46) * .8, 'K').fill(lambda x, y: 48 <= x <= 55 and abs(y - 11) <= (x - 47) * .7, 'V').v_line(52, 8, 14, 'R')
    for x, y in ((18, 12), (20, 9), (56, 21), (60, 18), (24, 22)):
        c.rect(x, y, x + 1, y + 1, '*')
    return c


def easel():
    """an easel with a portrait not yet dry, two wide and three high; P"""
    c = Canvas(32, 48, P)
    for k in range(20):
        c.rect(6 - k // 5, 27 + k, 8 - k // 5, 27 + k, 'K').dot(7 - k // 5, 27 + k, 'l').rect(23 + k // 5, 27 + k, 25 + k // 5, 27 + k, 'K').dot(24 + k // 5, 27 + k, 'l')
    c.box(14, 0, 17, 40, 'K', 'l').box(3, 4, 28, 31, 'K', '*').h_line(4, 27, 30, 'v').box(1, 31, 30, 34, 'K', 'l')
    c.fill(ellipse(15.5, 18, 8, 8.6), 'V').fill(ellipse(15.5, 19, 6, 6.6), 'y').rect(12, 17, 13, 19, 'K').rect(18, 17, 19, 19, 'K').h_line(13, 18, 23, 'r')
    c.rect(5, 6, 8, 9, 'b').rect(22, 24, 26, 28, 'n').rect(6, 25, 9, 27, 'r')
    return c


def tins():
    """tins of paint, two of them open, one upset; three wide and one high; P"""
    c = Canvas(48, 16, P)
    for x, a in ((1, 'r'), (15, 'b')):
        c.box(x, 5, x + 11, 14, 'K', 'v').rect(x + 1, 8, x + 10, 11, a).v_line(x + 2, 6, 13, '*').fill(ellipse(x + 5.5, 4.5, 6, 2.6), 'K').fill(ellipse(x + 5.5, 4.3, 4.8, 1.6), a)
    c.fill(ellipse(40, 11.5, 7, 3.6), 'y').h_line(36, 40, 10, '*').box(29, 6, 38, 14, 'K', 'v').rect(31, 7, 34, 13, 'y').h_line(30, 37, 7, '*')
    return c.v_line(20, 0, 3, 'l').v_line(21, 0, 4, 'm')


def puddle():
    """paint thrown on the floor and walked through, four wide and three high; P"""
    c = Canvas(64, 48, P)
    for x, y, a, b, n in ((20, 18, 15, 10, 'r'), (42, 30, 17, 11, 'b'), (30, 36, 9, 5, 'r'), (52, 12, 6, 4, 'y'), (55, 16, 3, 2, 'y'), (6, 38, 4, 3, 'b'), (8, 6, 3, 2, 'r'), (36, 8, 2.4, 2, 'r'), (60, 41, 2, 2, 'b')):
        c.fill(ellipse(x, y, a, b), n)
    c.fill(lambda x, y: ellipse(20, 18, 15, 10)(x, y) and ellipse(42, 30, 17, 11)(x, y) or ellipse(30, 36, 9, 5)(x, y) and ellipse(42, 30, 17, 11)(x, y), 'V')
    return c.h_line(12, 19, 12, 'w').h_line(10, 13, 14, 'w').h_line(38, 47, 23, 'w').dot(50, 10, '*').dot(51, 10, '*')


def make(general):
    del general
    from in_paniola import barrels, lantern
    r = i.Rooms('gTileset_AlolaBoats', {**LOOKS, 'fit': i.WOOD['fit'], 'sea': i.WOOD['sea']})
    r.look('hold', 'hold', 'W', '.', hold_top, hold_low, hold_floor, names=('tarred planks and ribs', 'scrubbed deck'))
    r.look('galley', 'galley', 'B', '_', galley_top, galley_low, hold_floor, names=('cream over red boards', 'warm boards'))
    r.look('paint', 'paint', 'P', '-', paint_top, paint_low, paint_floor, names=('white boards full of paint', 'boards full of paint'))
    looks = ['hold', 'galley', 'paint']
    r.mat('fit', 'hold'), r.mat('fit', 'galley', 'mat on galley'), r.mat('fit', 'paint', 'mat on paint')
    r.drawn('round window', porthole(), 'sea', WALL, looks), r.drawn('round window, steamed over', porthole(True), 'sea', WALL, ['galley'])
    r.drawn('stone wing on chains', wing(), 'stone', ('top', 'low', 'floor', 'open', 'open'), ['hold'], solid=[[1] * 7] * 2 + [[0] * 7] * 3, over=(2, 3, 4), shade=False)
    r.drawn('open chest', chest(), 'fit', FREE, ['hold']), r.drawn('cargo', cargo(), 'fit', FREE3, ['hold'], solid=[[0] * 4, [1] * 4, [1] * 4], over=(0,))
    r.drawn('barrels', barrels(), 'fit', AGAINST, ['hold', 'galley'])
    r.drawn('noodles by the metre', rack(), 'fit', ('low', 'floor', 'open', 'open'), ['galley'], solid=[[1] * 4] * 4)
    r.drawn('counter with two pots', counter(), 'gear', FREE3, ['galley'], solid=[[0] * 8, [1] * 8, [1] * 8], over=(0,), behaviour={(x, y): COUNTER for x in range(8) for y in (1, 2)})
    r.drawn('baskets of steam', steam_pots(), 'fit', FREE3, ['galley'], over=(0,)), r.drawn('stool', t.stool(), 'fit', ('open',), ['galley', 'paint', 'hold'], solid=[[0]])
    r.drawn('lantern', lantern(), 'gear', WALL, looks)
    r.drawn('picture as wide as the wall', big_picture(), 'pots', WALL, ['paint']), r.drawn('easel', easel(), 'pots', FREE3, ['paint'], over=(0,), solid=[[0, 0], [1, 1], [1, 1]])
    r.drawn('tins of paint', tins(), 'pots', ('open',), ['paint'], solid=[[1, 1, 0]])
    r.drawn('puddle of paint', puddle(), 'pots', ('open',) * 3, ['paint'], solid=[[0] * 4] * 3, shade=False)
    r.drawn('paint thrown at the wall', splash(0), 'pots', WALL, ['paint']), r.drawn('printed hands', splash(1), 'pots', WALL, ['paint'])
    r.drawn('steps in paint', drops(), 'pots', ('open',) * 2, ['paint'], solid=[[0] * 3] * 2, shade=False)
    r.drawn('door in the stern', ship_door(), 'sea', WALL, ['galley'], solid=[[1], [0]], doors=[(0, 1)], behaviour={(0, 1): WAY})
    return r.s, ('Three looks: W . the hold, B _ the galley ("... on galley"), P - the painted boat ("... on paint"). Hold: "stone wing on chains" 7x5 from row 0, all of it over the player, its lower three rows are walked under; '
                 '"cargo" 4x3 (upper row over), an open chest 2x2, "barrels" 2x3 only at the back wall. Galley: "counter with two pots" 8x3: the cook stands in its first row, walk in round either end; "stool" (bare name) is walked on; '
                 '"noodles by the metre" 4x4 from row 1 at the back wall, "baskets of steam" 2x3, "round window, steamed over" 2x2. Paint: "picture as wide as the wall" 7x2, "paint thrown at the wall" 3x2 and "printed hands" 3x2 on the wall, '
                 '"easel" 2x3, "tins of paint" 3x1, "puddle of paint" 4x3 and "steps in paint" 3x2 on the floor, walked on; lay as many as you like. "round window" 2x2 and "lantern" 1x2 in all three.')
