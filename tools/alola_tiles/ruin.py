"""AlolaRuin: the four ruins of the guardians, each with a line of its island's colour in the floor, and the two rooms of the temple in the lake."""
import math

from build import Layer
from canvas import Canvas
from grounds import depth, letter
from gymkit import ball, ellipse, even, Hall, line, polygon
from joins import far
from temples import A, course, disc, fire_bowl, offering, sky_block, sky_floor, SKY, STEPS_BAND, T, TAPU, tiki

COLOURS = {'yellow': ('W', 'y'), 'pink': ('A', 'k'), 'red': ('B', 'r'), 'purple': ('D', 'u')}
GUARDIAN = {'yellow': 'crest', 'pink': 'wings', 'red': 'horns', 'purple': 'fins'}
MORE = 'K 2c2c40 s fff0b8 S f0d890 t d8b468 T b08c48 * ffffff W a8e4f4 v 5cc0e4 V 3490cc u 205c9c l fffce8 L f0e8c8 m d8ccb0 M b4a894'
text = lambda letters, colours: ' '.join('%s %s' % (k, colours[n - 1]) for k, n in letters.items() if n)
STEPPED = [r[4:] + r[:4] for r in STEPS_BAND]


def slab_floor(x, y):
    """worn square slabs"""
    x, y = x % 16, y % 16
    if x == 15 or y == 15:
        return 'd'
    if x == 0 or y == 0:
        return 'b'
    return 'd' if (x, y) in ((4, 11), (5, 10), (6, 10), (11, 4)) else 'b' if (x, y) in ((10, 11), (11, 11), (3, 4)) else 'c'


def face(x, y, row):
    """the wall: a coping, the island's band, great blocks, a dark foot"""
    if row == 0:
        if y < 3:
            return 'a' if y < 2 else 'c'
        if y == 3:
            return 'K'
        if 4 <= y < 10:
            return STEPPED[y - 4][x % 8]
        y -= 2
    if row == 2 and y > 11:
        return 'K' if y == 12 else 'e'
    return course(x, y, 'c', 'd', 'e')


def white_face(x, y, row):
    if row == 0 and y < 6:
        return '*' if y < 2 else 'a' if y == 2 else 'b' if y == 3 else 'c' if y == 4 else 'd'
    if row == 2 and y > 9:
        return 'G' if y == 11 else 'g' if y == 12 else 'd'
    v = sky_block(x, y)
    return {'*': 'a', 'a': 'b', 'b': 'c'}[v]


def glow_line(near):
    """a line of light let into the floor; near: N 1, E 2, S 4, W 8"""
    c = Canvas(16, 16, T)
    arms = [(5, 5, 10, 10)] + [r for bit, r in ((1, (5, 0, 10, 10)), (2, (5, 5, 15, 10)), (4, (5, 5, 10, 15)), (8, (0, 5, 10, 10))) if near & bit]
    for grow, v in ((0, '3'), (-1, '2')):
        for x0, y0, x1, y1 in arms:
            c.rect(x0 - grow if x0 else 0, y0 - grow if y0 else 0, x1 + grow if x1 < 15 else 15, y1 + grow if y1 < 15 else 15, v)
    for x0, y0, x1, y1 in arms:
        c.rect(7 if x0 else 0, 7 if y0 else 0, 8 if x1 < 15 else 15, 8 if y1 < 15 else 15, '1')
    return c


def idol(kind):
    """the guardian's likeness in stone: a mask on a drum, its crest in the island's colour; three wide and four high"""
    c = Canvas(48, 64, T)
    mid = 23.5
    if kind == 'crest':                                      # a crest of standing feathers
        for tx, ty, w in ((1, 15, 3.4), (5, 5, 3.6), (13, 0, 3.8), (22, 0, 3.4)):
            polygon(c, [(tx, ty), (tx + w * 1.6, ty + 5), (24, 22), (18, 32), (tx + 1, ty + 9)], lambda x, y: '1' if (x - tx) < (y - ty) * .55 else '2')
            c.outline('K')
            line(c, tx + 1, ty + 3, 19, 24, .6, '3')
    elif kind == 'wings':                                    # two round wings behind the head
        ellipse(c, 11, 15, 11, 12, lambda dx, dy, d: 'K' if d > .91 else '3' if d > .72 else '1' if dx + dy < -4 else '2')
        ellipse(c, 10, 31, 8, 8, lambda dx, dy, d: 'K' if d > .88 else '3' if d > .66 else '2')
        ellipse(c, 9, 13, 3.4, 4, '1')
        for x, y in ((17, 1), (18, 2), (19, 4), (20, 6), (20, 8)):
            c.dot(x, y, 'K').dot(x + 1, y, '2')
    elif kind == 'horns':                                    # a bull's horns
        for k in range(28):
            t = k / 27
            x, y = 20 - 17 * math.sin(t * 1.9), 22 - 5 * t - 14 * t * t
            ellipse(c, x, y, 5.4 - 4 * t, 5.4 - 4 * t, 'K')
        for k in range(28):
            t = k / 27
            x, y = 20 - 17 * math.sin(t * 1.9), 22 - 5 * t - 14 * t * t
            ellipse(c, x, y, max(.8, 4.2 - 4 * t), max(.8, 4.2 - 4 * t), lambda dx, dy, d: '1' if dy < -1 else '2' if dy < 1.4 else '3')
    else:                                                    # a fan of fins, a wave
        polygon(c, [(2, 6), (9, 4), (14, 1), (23, 0), (23, 24), (12, 34), (5, 26), (7, 18), (1, 15)], lambda x, y: '1' if x + y < 22 else '2')
        c.outline('K')
        for x0, y0 in ((5, 8), (12, 4), (4, 17)):
            line(c, x0, y0, 21, 25, .7, '3')
    polygon(c, [(11, 17), (15, 11), (23.6, 9), (23.6, 47), (16, 44), (11, 36)], lambda x, y: 'a' if x < 15 else 'b')      # the mask
    for y in range(9, 48):
        xs = [x for x in range(24) if c.get(x, y) in (T['a'], T['b'])]
        if xs:
            c.dot(min(xs), y, 'K')
    polygon(c, [(13, 21), (21, 25), (21, 30), (15, 29)], 'K')  # a slanting eye, lit
    c.rect(16, 26, 19, 27, 'y').dot(17, 26, '*')
    c.rect(22, 18, 23, 33, 'c').v_line(21, 18, 33, 'd').h_line(21, 23, 34, 'K')
    c.rect(16, 37, 23, 41, 'K')
    for x in (17, 20, 23):
        c.rect(x, 38, x + 1, 40, '*')
    c.h_line(15, 23, 13, '2').h_line(14, 23, 14, '3').rect(22, 11, 23, 15, '1')
    for y in range(32, 36):
        c.h_line(13, 16, y, '2' if y % 2 else '3')
    even(c)
    for y in range(9, 48):                                   # the right half lies in the shade
        for x in range(25, 38):
            v = c.get(x, y)
            if v == T['a'] or v == T['b'] and x > 30:
                c.dot(x, y, 'c')
    c.box(6, 47, 41, 63, 'K', 'c').rect(7, 48, 40, 49, 'a').rect(37, 50, 40, 62, 'd').h_line(7, 40, 62, 'e')
    for x in range(8, 40, 8):
        c.art(x, 52, STEPS_BAND)
    return c.h_line(7, 40, 51, 'K').h_line(7, 40, 58, 'e')


def altar(kind):
    """the altar: the idol on three broad steps, fire at both sides; seven wide and six high"""
    c = Canvas(112, 96, T)
    for k, (m, y) in enumerate(((0, 74), (6, 66), (12, 58))):
        x0, x1 = m, 111 - m
        c.box(x0, y, x1, 95 - k, 'K', 'b').rect(x0 + 1, y + 1, x1 - 1, y + 1, 'a').rect(x1 - 5, y + 2, x1 - 1, 94 - k, 'c')
    for y in (58, 66, 74):
        m = {58: 12, 66: 6, 74: 0}[y]
        c.rect(m + 1, y + 6, 110 - m, y + 7, 'c').h_line(m, 111 - m, y + 7, 'K')
    c.rect(1, 82, 110, 94, 'd')
    for x in range(8, 104, 8):
        c.art(x, 84, STEPS_BAND)
    c.h_line(1, 110, 82, 'c').h_line(1, 110, 91, 'e').h_line(1, 110, 83, 'K')
    c.paste(idol(kind), 32, 0)
    for x in (13, 83):
        c.paste(fire_bowl(), x, 26)
    c.box(44, 64, 67, 81, 'K', 'b')                          # the middle steps, wide enough to kneel on
    for y in (65, 70, 75):
        c.rect(45, y, 66, y + 1, 'a').h_line(45, 66, y + 4, 'd')
    return c


def crack_light(w=80, h=48):
    """daylight through a crack in the roof: falls over the wall's face (three rows) in a slanting band"""
    c = Canvas(w, h, HALL_MORE)
    for y in range(h):
        x0 = 22 - y * .32
        x1 = 50 + y * .42
        for x in range(w):
            if x0 <= x <= x1:
                joint = y % 8 == 7 or (x + 8 * (y // 8 % 2)) % 16 == 15
                rim = x < x0 + 4 or x > x1 - 4
                c.dot(x, y, 'M' if joint else 'm' if rim else 'L' if y % 8 else 'l')
    for (x0, y0), (x1, y1) in (((24, 0), (31, 5)), ((31, 5), (38, 1)), ((38, 1), (49, 4))):
        line(c, x0, y0, x1, y1, 1.6, '*')
    return c


HALL_MORE = {' ': 0, **{k: i + 1 for i, k in enumerate(MORE.split()[::2])}}


def day(x, y, near):
    """daylight on the slabs: an oval, its rim half as bright"""
    d, _ = far(x, y, near, 15 if near & 5 and near & 10 else 8)
    v = slab_floor(x, y)
    return None if d < 1 else {'c': 'm', 'b': 'L', 'd': 'M'}[v] if d < 5 else {'c': 'L', 'b': 'l', 'd': 'm'}[v]


def sand(x, y, near):
    """drifted sand with ripples: it lies in a heap, its rim lit towards the light and dark at its foot, grains strewn before it"""
    d, side = far(x, y, near, 13)
    d -= (0, 1, 2, 2, 1, 1, 0, 0)[(x + 2 * y) % 8] * .7
    if d < 1:
        return 'T' if d > -1.2 and (x * 7 + y * 5) % 11 == 0 else None
    if d < 2:
        return 'T' if side[:1] == 's' or side in ('e', 'ne') else 'S'
    if d < 3.4:
        return 't' if side[:1] == 's' or side in ('e', 'ne') else 's'
    k = (y + (0, 0, 1, 1, 2, 2, 1, 1)[x // 2 % 8]) % 8
    return 's' if k == 2 and x % 16 < 12 else 't' if k == 3 and 2 < x % 16 < 13 else 'S'


def channel(x, y, near):
    """water in a channel cut into the floor"""
    d, side = depth(x, y, near)
    if d == 0:
        return 'K'
    if d < 5 and side in ('n', 'nw', 'ne'):
        return 'M' if d < 3 else 'K' if d == 3 else 'u'
    if d < 3:
        return 'm' if side in 's sw se' else 'M' if d == 1 else 'u'
    return '*' if y % 16 == 6 and 3 < x < 8 else 'W' if y % 16 in (6, 13) and (x + y) % 16 < 9 else 'v' if (y + x // 5) % 8 < 5 else 'V'


def falling(w=32, h=48):
    """water that runs down the wall"""
    c = Canvas(w, h, HALL_MORE)
    for x in range(2, w - 2):
        for y in range(5, h):
            if (x < 5 or x > w - 6) and (y * 3 + x * 5) % 11 < 3:
                continue
            k = (y * 2 + (x * 7) % 13) % 16
            c.dot(x, y, 'W' if x % 5 == 1 and k < 11 else '*' if k < 2 and x % 3 else 'V' if x % 5 == 4 else 'v')
    c.rect(1, 3, w - 2, 4, 'K').h_line(3, w - 4, 5, '*')
    for x in range(1, w - 1):
        c.dot(x, h - 1 - (x * 3) % 4, '*').dot(x, h - 1, 'W')
    return c


def pushing(kind):
    """a block as tall as a man, a stone face cut into its front; one wide and two high"""
    c = Canvas(16, 32, T)
    c.box(0, 5, 15, 31, 'K', 'b').rect(1, 6, 14, 11, 'a').h_line(1, 14, 12, 'd').rect(13, 13, 14, 30, 'c').h_line(1, 14, 30, 'd').v_line(1, 13, 29, 'a')
    c.rect(4, 8, 11, 9, 'b')
    c.art(3, 14, ['KKKKKKKKKK', 'K12222223K', 'KKKKKKKKKK', ' K*K  K*K ', ' KKK  KKK ', '    dd    ', '  KKKKKK  ', '  K*KK*K  ', '  KKKKKK  '])
    return c.h_line(3, 12, 26, '2').h_line(3, 12, 27, '3')


def carving():
    """an old picture cut into the floor: rings and a face; three wide and three high"""
    c = Canvas(48, 48, T)
    for r, v in ((23, 'e'), (22, 'b'), (18, 'e'), (17, 'b')):
        c.fill(lambda x, y: r - 1 < math.hypot(x - 23.5, y - 23.5) <= r, v)
    for k in range(12):
        a = k * math.pi / 6
        line(c, 23.5 + math.cos(a) * 18, 23.5 + math.sin(a) * 18, 23.5 + math.cos(a) * 21, 23.5 + math.sin(a) * 21, .8, '2')
    c.fill(lambda x, y: math.hypot(x - 23.5, y - 23.5) < 12, lambda x, y: 'e' if math.hypot(x - 23.5, y - 23.5) > 11 else 'd')
    for x in (17, 26):
        c.rect(x, 19, x + 4, 22, 'K').h_line(x + 1, x + 3, 21, '2')
    return c.rect(18, 27, 29, 29, 'K').h_line(20, 27, 28, 'b').rect(23, 21, 24, 25, 'b')


def well(full=False):
    """where a block belongs: a square pit with a rim in the island's colour; full: the block has sunk in"""
    c = Canvas(16, 16, T)
    c.box(0, 0, 15, 15, 'K', '2').box(2, 2, 13, 13, 'K', 'e').h_line(1, 14, 1, '1').h_line(1, 14, 14, '3')
    if full:
        return c.rect(3, 3, 12, 12, 'b').h_line(3, 12, 3, 'a').h_line(3, 12, 12, 'd').rect(6, 6, 9, 9, '2').h_line(6, 9, 6, '1')
    return c.rect(3, 3, 12, 12, 'K').rect(3, 9, 12, 12, 'e')


def carved_wall():
    """a wall full of carved people and beasts, seen from in front: five wide and three high"""
    c = Canvas(80, 48, T)
    c.box(0, 0, 79, 47, 'K', 'c').h_line(1, 78, 1, 'a').v_line(1, 1, 46, 'b').h_line(1, 78, 46, 'e')
    for y in (4, 38):
        for x in range(4, 76, 8):
            c.art(x, y, STEPS_BAND)
    man = [' KK ', 'KbbK', ' KK ', 'KbbK', 'KbbK', ' KK ', 'K  K', 'K  K']
    for x, y in ((6, 14), (13, 22), (6, 28), (66, 14), (71, 24), (62, 28)):
        c.art(x, y, man)
    for x in range(26, 54):                                  # a great face in the middle
        for y in range(11, 38):
            d = math.hypot((x - 39.5) / 13.5, (y - 24) / 13)
            if d < 1:
                c.dot(x, y, 'K' if d > .9 else 'a' if x + y < 56 else 'b' if x < 47 else 'd')
    c.rect(31, 19, 36, 22, 'K').rect(43, 19, 48, 22, 'K').rect(33, 20, 34, 21, 'y').rect(45, 20, 46, 21, 'y').rect(38, 20, 41, 27, 'd').rect(32, 30, 47, 34, 'K')
    for x in range(33, 47, 4):
        c.rect(x, 31, x + 2, 33, '*')
    for x, s in ((22, -1), (57, 1)):
        for k in range(5):
            c.rect(min(x, x + s * 4), 13 + k * 5, max(x, x + s * 4), 14 + k * 5, '2').h_line(min(x, x + s * 4), max(x, x + s * 4), 15 + k * 5, '3')
    return c


def tablet(kind):
    """a slab of pale stone, three wide and four high. night: a beast with open jaws over the sun; both: the sun and the moon in one ring"""
    c = Canvas(48, 64, A)
    c.fill(lambda x, y: 3 <= x <= 44 and y >= 3 + max(0, abs(x - 23.5) - 12) * .7 and y < 56, lambda x, y: 'a' if x < 38 else 'b').outline('K')
    c.box(0, 54, 47, 63, 'K', 'b').rect(1, 55, 46, 56, '*').h_line(1, 46, 62, 'd').h_line(4, 43, 59, 'g').v_line(5, 14, 52, '*')
    if kind == 'both':
        c.fill(lambda x, y: math.hypot(x - 23.5, y - 26) < 18, lambda x, y: 'K' if math.hypot(x - 23.5, y - 26) > 17 else '*' if math.hypot(x - 23.5, y - 26) > 15.4 else 'e')
        c.fill(lambda x, y: math.hypot(x - 23.5, y - 26) < 14 and x < 24, lambda x, y: 'O' if math.hypot(x - 23.5, y - 26) > 13 else 'y' if (math.atan2(y - 26, x - 23.5) * 5.1) % 2 < 1 or math.hypot(x - 23.5, y - 26) < 9 else 'o')
        c.fill(lambda x, y: math.hypot(x - 23.5, y - 26) < 14 and x >= 24 and math.hypot(x - 20, y - 23) > 9.5, lambda x, y: 'm' if math.hypot(x - 23.5, y - 26) < 12.5 else 'M')
        for x, y in ((27, 22), (26, 28)):
            c.dot(x, y, '*')
        return c.h_line(12, 35, 48, 'd').h_line(15, 32, 51, 'd')
    c.fill(lambda x, y: math.hypot((x - 23.5) / 16, (y - 25) / 17) < 1, lambda x, y: 'K' if math.hypot((x - 23.5) / 16, (y - 25) / 17) > .93 else 'e')
    for k in range(8):                                       # the light in the jaws, its rays
        t = k * math.pi / 4
        line(c, 23.5 + math.cos(t) * 5, 31 + math.sin(t) * 5, 23.5 + math.cos(t) * 8, 31 + math.sin(t) * 8, .7, 'o')
    ellipse(c, 23.5, 31, 5, 5, lambda dx, dy, d: 'y' if d < .7 else 'o')
    for k in range(6):                                       # teeth from above and below
        x = 12 + k * 4
        c.fill(lambda u, v: abs(u - x - 1.5) <= 2 - (v - 20) * .55, '*', (x - 1, 20, x + 5, 24))
        c.fill(lambda u, v: abs(u - x - 1.5) <= 2 - (39 - v) * .55, '*', (x - 1, 36, x + 5, 40)) if 0 < k < 5 else None
    for x in (13, 29):
        c.fill(lambda u, v: abs(u - x - 2.5) + abs(v - 15) * 1.6 < 4, 'M', (x - 3, 11, x + 9, 19)).rect(x + 2, 14, x + 3, 15, '*')
    return c.h_line(12, 35, 46, 'd').h_line(12, 28, 49, 'd').h_line(12, 33, 52, 'd')


def ring_of_two():
    """let into the white floor: a ring with the sun's rays on its left and the moon's sickle on its right; five wide and five high"""
    c, m = Canvas(80, 80, A), 39.5
    for y in range(80):
        for x in range(80):
            d, t = math.hypot(x - m, y - m), math.atan2(y - m, x - m)
            if d > 38.6:
                continue
            if d > 37 or 30.4 < d < 31.6:
                c.dot(x, y, 'd')
            elif d >= 31.6:
                k = (t * 24 / (2 * math.pi)) % 1
                c.dot(x, y, 'g' if abs(k - .5) < .16 else 'c' if abs(k - .5) < .3 else '*' if d > 36 else 'a')
            elif x < 39 and (d < 10 or d < 26 and abs((t * 12 / math.pi) % 1 - .5) < .42 - (d - 10) * .024):
                c.dot(x, y, 'O' if 9 < d < 10 or d > 24 else 'y' if d < 9 and x + y < 72 else 'o')
            elif x > 40 and d < 22 and math.hypot(x - 33, y - 34) > 21:
                c.dot(x, y, 'M' if d > 20.8 or math.hypot(x - 33, y - 34) < 22.2 else 'm')
            elif x in (39, 40):
                c.dot(x, y, 'd')
            elif x > 40 and (x, y) in ((50, 34), (51, 33), (51, 34), (51, 35), (52, 34), (46, 46), (56, 25), (47, 24)):
                c.dot(x, y, 'M')
    return c


def white_pillar():
    """a round white pillar with a band of the sun, one wide and four high"""
    c = Canvas(16, 64, A)
    shade = '*aaabbbccd'
    for x in range(3, 13):
        c.v_line(x, 6, 58, shade[x - 3])
    c.v_line(2, 6, 58, 'K').v_line(13, 6, 58, 'K')
    for x in (5, 8, 11):
        c.v_line(x, 14, 52, 'c' if x < 8 else 'd')
    for y0, y1 in ((0, 5), (56, 63)):
        c.box(0, y0, 15, y1, 'K', 'b').h_line(1, 14, y0 + 1, '*').h_line(1, 14, y1 - 1, 'd').rect(12, y0 + 2, 14, y1 - 1, 'c')
    c.rect(3, 8, 12, 11, 'o').h_line(3, 12, 8, 'y').h_line(3, 12, 11, 'O').h_line(3, 12, 12, 'g')
    return c


def make(general):
    s = Hall('Ruin', {**{k: text(T, TAPU[k]) for k in COLOURS}, 'more': MORE, 'sky': text(A, SKY)})
    s.name = 'gTileset_AlolaRuin'
    s.mass('yellow', 'Kabbde')
    s.letters['M']['blob'][4] = 1                            # Building's black, so that a thick wall is black inside
    for k, (wall, _) in COLOURS.items():
        s.wall(k, [lambda x, y, r=r: face(x, y, r) for r in range(3)], c=wall, name='the wall, 3 rows, a band of %s along its top' % k)
        s.letters[wall]['joins'] = ''.join(w for w, _ in COLOURS.values() if w != wall)
    s.wall('sky', [lambda x, y, r=r: white_face(x, y, r) for r in range(3)], c='E', name='the white wall of the temple in the lake, 3 rows')
    for c in 'WABDE':                                        # no wall here is one tile wide
        del s.letters[c]['thin']
    s.floor('yellow', slab_floor, {'a': 'c', 'b': 'c', 'c': 'd', 'd': 'e'}, joins='yrkulsw')
    s.floor('sky', sky_floor, {'*': 'b', 'a': 'b', 'b': 'c'}, c=',', name='the white floor of the temple in the lake', key='white')
    for k, (_, c) in COLOURS.items():
        s.letters[c] = {'name': 'a line of %s light in the floor, one tile wide' % k, 'mask': {''.join(a for b, a in enumerate('NESW') if n >> b & 1): s.ground_tile([Layer(glow_line(n), k)], 0, 'floor') for n in range(16)}}
    s.letters['l'] = letter(s, 'daylight on the floor', 'more', HALL_MORE, day, ground='floor', joins='yrkus', thin=False)
    s.know('day', s.letters['l']['blob'])
    s.letters['s'] = letter(s, 'drifted sand, walked on', 'more', HALL_MORE, sand, ground='floor', joins='WABDX', thin=False)
    s.know('sand', s.letters['s']['blob'])
    s.letters['w'] = letter(s, 'a channel of water', 'more', HALL_MORE, channel, 0x10, 'floor', solid=True)
    s.put('daylight on the wall', Layer(crack_light(), 'more'), ['top', 'mid', 'low'], note='takes the place of the wall; lay the letter l under it')
    s.put('carved wall', Layer(carved_wall(), 'yellow'), ['top', 'mid', 'low'], note='takes the place of the wall')
    s.put('water down the wall', Layer(falling(), 'more'), ['top', 'mid', 'low'], note='takes the place of the wall; lay w under it')
    for k, shape in GUARDIAN.items():
        s.put('altar, ' + k, Layer(altar(shape), k), ['floor'] * 6, [[0] * 7] + [[1] * 7] * 4 + [[1, 1, 1, 0, 1, 1, 1]], over=1, note='one kneels on the middle of its lowest row')
        s.put('hole for a block, ' + k, Layer(well(), k), ['floor'], [[1]])
        s.put('filled hole, ' + k, Layer(well(True), k), ['floor'], [[0]])
        s.put('block, ' + k, Layer(pushing(k), k), ['floor'] * 2, [[0], [1]], over=1)
    s.put('carving in the floor', Layer(carving(), 'yellow'), ['floor'] * 3, 3)
    s.put('tiki', Layer(tiki(), 'yellow'), ['floor'] * 2, [[0], [1]], over=1)
    s.put('fire bowl', Layer(fire_bowl(), 'yellow'), ['floor'] * 2, [[0], [1]], over=1)
    s.put('table of gifts', Layer(offering(), 'yellow'), ['floor'] * 2, over=0)
    s.put('tablet of the eaten light', Layer(tablet('night'), 'sky'), ['white'] * 4, over=1)
    s.put('stone of sun and moon', Layer(tablet('both'), 'sky'), ['white'] * 4, over=1)
    s.put('ring of the sun and the moon', Layer(ring_of_two(), 'sky'), ['white'] * 5, 5, note='let into the white floor, walked on')
    s.put('white pillar', Layer(white_pillar(), 'sky'), ['white'] * 4, 1, over=3, shadow=((3, 60, 18, 63),), note='pairs of them along the white room; three rows are over the player')
    return s, NOTE


NOTE = ("The ruins of the four guardians (rooms on Building, kind hall) and the temple in the lake. M is the wall from above. The wall's face is three rows: "
        "W yellow band (Melemele), A pink (Akala), B red (Ula'ula), D purple (Poni), E the white wall of the lake temple. . grey floor, , white floor (only with E). "
        "y k r u: a line of light let into the floor in those four colours, one tile wide, bends and forks alone; run it from the mat to the inner door. "
        "l daylight, s drifted sand, w a channel of water (solid). 'daylight on the wall', 'carved wall' and 'water down the wall' take the place of three rows of wall: "
        "lay l or w straight under them: l as an oval of stepped rows, as wide as the light at its foot. In the white room 'ring of the sun and the moon' 5x5 lies in the floor and 'white pillar' 1x4 stands in pairs. An altar is 7x6 and one kneels on the middle of its lowest row; keep two rows between it and the wall. "
        "Blocks are scenery here: a block that is pushed is an object of the map, its hole and the filled hole are these stamps. "
        "Draw sand as heaps with stepped edges in the corners of a room, never as a rectangle; holes, blocks and carvings may lie on it.")
