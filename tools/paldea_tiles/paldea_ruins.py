"""The old stones of PALDEA: fluted columns, arches, the shut door with its stake, and bridges of dressed stone. All in the bank `rock`: * s t u v the pale stone,
a to e the cliff, m M moss, K line, x dark."""
import math

from build import Layer
from canvas import Canvas
from hisui import ROCK


def shaft(c, x, top, foot, half=5, broken=False, lean=0):
    """a column seen from the front: flutes, light from the left"""
    for y in range(top, foot + 1):
        for i in range(-half - 1, half + 2):
            t = i / half
            k = 'K' if abs(i) > half else '*' if t < -.55 else 's' if t < .05 else 't' if t < .55 else 'u'
            if abs(i) <= half and (i + half) % 3 == 2 and not (broken and y < top + 3):
                k = {'*': 't', 's': 'u', 't': 'v', 'u': 'v'}[k]
            if broken and y < top + 2 + round(2 * math.sin(i * 1.7)) + (i > 1) * 2:
                continue
            c.dot(x + i, y, k)
    return c


def column(state='whole'):
    """1 x 3 whole, 1 x 2 broken, 2 x 1 fallen"""
    if state == 'whole':
        c = Canvas(16, 48, ROCK)
        shaft(c, 7, 10, 42)
        c.box(0, 2, 15, 6, 'K', 's').h_line(1, 14, 3, '*').h_line(1, 14, 5, 'u').box(1, 6, 14, 10, 'K', 't').h_line(2, 9, 7, '*').dot(3, 8, 'u').dot(7, 8, 'u').dot(11, 8, 'v')
        c.box(1, 40, 14, 43, 'K', 's').h_line(2, 10, 41, '*').box(0, 43, 15, 47, 'K', 't').h_line(1, 14, 44, 's').h_line(1, 14, 46, 'u')
        return c.dot(3, 30, 'm').dot(4, 31, 'm').dot(3, 31, 'M').dot(2, 45, 'm').dot(3, 45, 'm').dot(10, 21, 'v').dot(11, 22, 'v')
    if state == 'broken':
        c = Canvas(16, 32, ROCK)
        shaft(c, 7, 8, 26, broken=True)
        c.box(1, 24, 14, 27, 'K', 's').h_line(2, 10, 25, '*').box(0, 27, 15, 31, 'K', 't').h_line(1, 14, 28, 's').h_line(1, 14, 30, 'u')
        return c.dot(4, 17, 'm').dot(5, 18, 'm').dot(4, 18, 'M').dot(12, 29, 'm').dot(13, 29, 'm')
    c = Canvas(32, 16, ROCK)
    for a, b in ((1, 14), (17, 29)):                                    # two drums that lie in the grass
        for x in range(a, b + 1):
            for y in range(3, 15):
                k = '*' if y < 6 else 's' if y < 9 else 't' if y < 12 else 'u'
                c.dot(x, y, 'K' if x in (a, b) or y in (3, 14) else 'v' if y in (7, 11) else k)
        c.rect(b - 3, 4, b - 1, 13, 's').v_line(b - 4, 4, 13, 'K')
    return c.dot(5, 13, 'm').dot(6, 13, 'm').dot(7, 13, 'M').dot(20, 4, 'm').dot(21, 4, 'm')


def arch():
    """a gate that has lost its wall, 4 x 4; one walks through the two tiles in the middle"""
    c = Canvas(64, 64, ROCK)
    for x in (7, 56):
        shaft(c, x, 22, 58, 6)
        c.box(x - 7, 56, x + 7, 63, 'K', 't').h_line(x - 6, x + 6, 57, '*').h_line(x - 6, x + 6, 61, 'u')
        c.box(x - 7, 20, x + 7, 24, 'K', 's').h_line(x - 6, x + 6, 21, '*')
    for y in range(0, 26):
        for x in range(0, 64):
            d = math.hypot((x - 31.5) / 1.06, (y - 26) / 1.0)
            if 17.5 <= d <= 25.5 and y < 21:
                a = int((math.atan2(26 - y, x - 31.5)) * 4.5)
                edge = d > 24.6 or d < 18.3
                joint = abs(math.atan2(26 - y, x - 31.5) * 4.5 - a) < .12
                c.dot(x, y, 'K' if edge else 'u' if joint else '*' if d > 23 and x < 40 else 's' if x < 44 else 't')
    c.box(27, 0, 36, 9, 'K', 's').h_line(28, 35, 1, '*').v_line(35, 1, 8, 'u')
    return c.dot(13, 8, 'm').dot(14, 7, 'm').dot(15, 7, 'm').dot(14, 8, 'M').dot(50, 9, 'm').dot(51, 10, 'm').dot(3, 60, 'm').dot(4, 60, 'm')


def door(colour='G', dark='g', open_=False):
    """the shrine's door, 4 x 3, in the wall of a sunken court: two leaves of dark stone with a ring of signs of our own"""
    c = Canvas(64, 48, ROCK)
    c.box(0, 2, 63, 47, 'K', 't')
    for y in range(3, 47, 8):
        c.h_line(1, 62, y + 7, 'u')
        for x in range((y // 8 % 2) * 7 + 5, 63, 14):
            c.v_line(x, y, y + 6, 'u')
    c.h_line(1, 62, 3, '*').box(0, 0, 63, 5, 'K', 's').h_line(1, 62, 1, '*')
    for y in range(8, 48):
        for x in range(12, 52):
            d = math.hypot((x - 31.5) / 18, max(0, 24 - y) / 15)
            if d <= 1.08:
                c.dot(x, y, 'K' if d > .98 else 'x' if open_ else 'e' if x < 31 else 'd' if x > 32 else 'K')
    if not open_:
        for k in range(10):                                            # the ring of signs
            a = k * math.pi / 5
            x, y = round(31.5 + 11 * math.cos(a)), round(29 + 11 * math.sin(a))
            c.rect(x - 1, y - 1, x + 1, y + 1, 'b').dot(x, y, '*' if k % 3 == 0 else 'e')
        c.box(26, 23, 37, 35, 'K', 'c').rect(28, 25, 35, 33, 'b').h_line(28, 35, 25, 'a').rect(31, 27, 32, 31, 'K')
    return c


def stakes(c, xs, y0, y1, bank=None):
    return c


def bridge(length, along='x', wide=3):
    """a stone bridge, flat: along 'x' it is `length` x (wide + 2) tiles, its walks are the rows between the parapets; along 'y' (wide) x length"""
    if along == 'y':
        w, h = wide * 16, length * 16
        c = Canvas(w, h, ROCK)
        for y in range(h):
            for x in range(w):
                row, u = y // 8, (x + (y // 8 % 2) * 6) % 12
                c.dot(x, y, 't' if y % 8 == 7 or u == 11 else '*' if y % 8 == 0 and u < 8 else 's')
        for x0, lit in ((0, '*'), (w - 6, 's')):
            c.rect(x0, 0, x0 + 5, h - 1, 'K').rect(x0 + 1, 0, x0 + 4, h - 1, lit).v_line(x0 + 4, 0, h - 1, 'u')
            for y in range(6, h, 12):
                c.h_line(x0 + 1, x0 + 4, y, 'u')
        return c
    w, h = length * 16, (wide + 1) * 16
    c = Canvas(w, h, ROCK)
    for y in range(6, wide * 16):
        for x in range(w):
            col, u = x // 8, (y + (x // 8 % 2) * 6) % 12
            c.dot(x, y, 't' if x % 8 == 7 or u == 11 else '*' if x % 8 == 0 and u < 8 else 's')
    for y0 in (0, wide * 16 - 2):                                       # the parapets
        c.rect(0, y0, w - 1, y0 + 8, 'K').rect(0, y0 + 1, w - 1, y0 + 3, '*').rect(0, y0 + 4, w - 1, y0 + 7, 't')
        for x in range(5, w, 12):
            c.v_line(x, y0 + 1, y0 + 7, 'u')
    y0 = wide * 16 + 7                                                  # and below the near one its side with arches
    c.rect(0, y0, w - 1, h - 1, 't').h_line(0, w - 1, y0, 'K')
    for m in range(16, w, 32):
        for x in range(m - 12, m + 13):
            for y in range(y0 + 2, h):
                if ((x - m) / 12) ** 2 + ((y - h) / 7) ** 2 <= 1:
                    c.dot(x, y, 0)
                    if ((x - m) / 10.5) ** 2 + ((y - h) / 5.5) ** 2 > 1:
                        c.dot(x, y, 'K')
    return c


def put_bridge(s, name, length, along='x', wide=3, wet='water'):
    c = bridge(length, along, wide)
    w, h = c.w // 16, c.h // 16
    if along == 'x':
        walk = {(x, y) for x in range(w) for y in range(1, wide)}
        s.fitted(name, [Layer(c, 'rock')], lambda x, y: wet, walk=walk, on=0, note='over water from bank to bank; its far parapet and near side are solid, one walks the %d rows between' % (wide - 1))
    else:
        s.fitted(name, [Layer(c, 'rock')], lambda x, y: wet, walk={(x, y) for x in range(w > 4, w - (w > 4)) for y in range(h)}, on=0, note='over water, wide as the road')


def put(s):
    s.thing('column', [Layer(column(), 'rock')], 2, on=True)
    s.thing('broken column', [Layer(column('broken'), 'rock')], 1, on=True)
    s.thing('fallen column', [Layer(column('fallen'), 'rock')], 0, on=True)
    return s
