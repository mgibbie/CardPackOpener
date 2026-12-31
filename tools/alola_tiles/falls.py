"""AlolaFalls: Brooklet Hill: teal ponds in three steps with falls between them, a wooden bridge, reeds that stand in the water, rings of rain, mossy rock."""
import math

import cave_things as t
from build import Layer
from canvas import Canvas
from gymkit import ellipse
from land import land, rock
from plants import leafy
from temples import TAPU
from wilds import giant_plant, mossy, SHADE
from wreck import reeds

MOSS = rock('e0ecc4 b8cc98 8cac7c 688c6c 4c6c58 384c48 283a3c', 'f0f4e4 d4dcc0 b4c4a0 8ca088 6c8474')
TEAL = 'ffffff e0fbf4 b4f0e0 68d4c4 38aca8 88e0d4 24788c 2c9098 207080 1c5468 d0f8ec a4ecdc 6cd4c8 40b4b4 73c5a4'.split()
POND = 'ffffff e0fbf4 a8eee0 6cd8cc 3cb4b4 2890a0 1f7088 1c5068 163848 c0f080 68c050 2e7c48 ffc8dc f07ca8 ffe070'.split()
P = {' ': 0, **{c: i + 1 for i, c in enumerate('*abcdefgKlLDpPy')}}


def curtain(w, h):
    """a fall: water that bends over an edge, threads that go down, foam on the pond. Its middle repeats, so that a tall one costs little"""
    c = Canvas(w * 16, h * 16, P)
    H, W = h * 16, w * 16
    for y in range(H):
        for x in range(W):
            side, u, v_ = min(x, W - 1 - x), x % 16, y % 16
            edge = side - 1 - round(1.4 * math.sin(v_ * math.pi / 8 + (0 if x < W // 2 else 2)))
            if y < H - 12 and edge >= 0:
                q, run = (u * 5 + (u // 5) * 3) % 13, (v_ + (u // 3) * 5) % 16
                if y < 9:                                   # it comes over the edge
                    v = 'c' if y < 2 else 'b' if y < 4 else 'a' if y < 7 else '*'
                    v = {'c': 'b'}.get(v, v) if (x + y * 3) % 11 < 4 else v
                else:
                    v = '*' if q in (0, 1) and run < 13 else 'a' if q in (2, 3, 7) and run < 14 else 'b' if q in (4, 8, 0, 1) else 'c' if q < 10 or run < 4 else 'd'
                c.dot(x, y, 'e' if edge == 0 else v)
            k, a = (y - H + 13) / 8, abs(((x + 4) % 16) - 8) / 8
            if y >= H - 21 and abs(k) <= 1 - a * .5:
                c.dot(x, y, '*' if k < .05 else 'a' if k < .5 else 'b')
    for x in range(6, W - 4, 13):                           # drops that jump
        c.dot(x, H - 24 + x % 5, '*').dot(x + 1, H - 23 + x % 5, 'a')
    return c


def rings(n=0):
    """rain on the water"""
    c = Canvas(16, 16, P)
    for cx, cy, r in (((6, 7, 5.4),), ((11, 4, 2.6), (5, 12, 1.6)))[n]:
        for a in range(0, 360, 6):
            x, y = cx + r * math.cos(math.radians(a)), cy + r * .62 * math.sin(math.radians(a))
            c.dot(round(x), round(y), 'a' if 150 < a < 320 else 'c')
        c.dot(cx, cy, 'a')
    return c


def lily(big=True):
    """leaves on the water; the big one flowers"""
    c = Canvas(32 if big else 16, 16, P)
    for cx, cy, rx, ry in (((9, 8, 8, 5.6), (23, 10, 7, 4.6)) if big else ((7.5, 8, 6.6, 4.6),)):
        ellipse(c, cx, cy + 1, rx, ry, 'f')
        ellipse(c, cx, cy, rx, ry, lambda dx, dy, d: 'D' if d > .84 else None if dx > 0 and abs(dy) < dx * .3 else 'l' if dx + dy < -rx * .5 and d < .7 else 'L')
        c.dot(int(cx), int(cy), 'D')
    if big:
        c.art(19, 0, ['   p   ', ' p p p ', 'ppPpPpp', 'pPPyPPp', ' PpypP ', '  PPP  '])
    return c


def bridge(part):
    """a wooden bridge from west to east, two tiles long and four high; its two middle rows are walked on. part: west, middle, east"""
    c = Canvas(32, 64)
    x0, x1 = (9, 31) if part == 'west' else (0, 22) if part == 'east' else (0, 31)
    c.rect(x0, 12, x1, 47, 't')
    for x in range(x0, x1 + 1):
        k = x % 8
        if k in (0, 1, 7):
            c.v_line(x, 12, 47, 'KWT'[(0, 1, 2)[(0, 1, 7).index(k)]])
        for y in ((17, 31, 42) if (x // 8) % 2 else (22, 36)):
            c.dot(x, y, 'T') if k in (3, 4) else None
    c.h_line(x0, x1, 11, 'K').h_line(x0, x1, 12, 'T').h_line(x0, x1, 13, 'T')
    c.rect(x0, 48, x1, 53, 'V').h_line(x0, x1, 48, 'K').h_line(x0, x1, 49, 't').h_line(x0, x1, 54, 'K')
    for x in range(x0 + 5 if part == 'west' else 5, x1 - 1, 16):                       # piles in the water
        c.rect(x, 54, x + 5, 61, 'V').v_line(x, 54, 61, 'K').v_line(x + 5, 54, 61, 'K').v_line(x + 1, 54, 60, 't').h_line(x, x + 5, 61, 'K')
    for y in (2, 42):                                       # rails
        c.rect(x0, y, x1, y + 4, 'w').h_line(x0, x1, y, 'K').h_line(x0, x1, y + 1, 'W').h_line(x0, x1, y + 4, 'K')
        for x in range(4, 32, 16):
            if x0 <= x <= x1 - 4:
                c.box(x, y - 2, x + 5, y + 11, 'K', 't').v_line(x + 1, y - 1, y + 10, 'W').v_line(x + 4, y - 1, y + 10, 'T').h_line(x + 1, x + 4, y - 1, 'W')
    if part != 'middle':
        x = 4 if part == 'west' else 20
        for y in (0, 38):
            c.box(x, y, x + 7, y + 19, 'K', 't').rect(x + 1, y + 1, x + 2, y + 18, 'W').v_line(x + 6, y + 1, y + 18, 'T').rect(x - 1, y, x + 8, y + 3, 'K').rect(x, y + 1, x + 7, y + 2, 'w').h_line(x, x + 7, y + 1, 'W')
    return c


def make(general):
    s = land('Falls', general, MOSS, {'shade': SHADE, 'pond': POND, 'stand': TAPU['pink']}, flowers='', leaves='shade')
    s.colours['sea'] = TEAL
    a = s.letters
    wet = s.attr[a['w']['fill'][0] - 512] & 0xFF
    a['o'] = {'name': 'the pond with rings of rain on it, inside w', 'level': 1, 'fill': [s.ground_tile([Layer(rings(n), 'pond')], wet, 'sea') for n in (0, 1)]}
    plain = a['w']['fill'][0]
    a['o']['fill'] = [a['o']['fill'][0], plain, plain, a['o']['fill'][1], plain, plain, plain]
    _rows(s, 'low fall', curtain(4, 3), ['rock', 'rock', 'sea'], 'its two upper rows take the place of C, its lowest lies on w')
    _rows(s, 'tall fall', curtain(5, 7), ['rock'] * 6 + ['sea'], 'its six upper rows take the place of C, its lowest lies on w')
    walk = [(x, y) for x in (0, 1) for y in (1, 2)]
    for part in ('west', 'middle', 'east'):
        s.thing('bridge, ' + part, [Layer(bridge(part), 'hut')], 0, open_=walk, grounds=('sea',) if part == 'middle' else ('lawn', 'sand'))
    s.thing('reeds', [Layer(reeds(), 'shade')], 1, grounds=('lawn', 'sea'), on=True)
    s.thing('water lilies', [Layer(lily(), 'pond')], 0, grounds=('sea',), on=True)
    s.thing('water lily', [Layer(lily(False), 'pond')], 0, grounds=('sea',), on=True)
    s.thing('jungle plant', [Layer(leafy(), 'shade')], 1, on=True)
    s.thing('giant leaves', [Layer(giant_plant(), 'shade')], 1, on=True)
    s.thing('mossy boulder', [Layer(mossy(), 'shade')], 1, grounds=('lawn', 'sea'), on=True)
    s.thing('mossy rock', [Layer(mossy(3, 2), 'shade')], 1, grounds=('lawn', 'sea'), on=True)
    s.thing('trial stand', [Layer(t.stand(), 'stand')], 1, grounds=('lawn', 'sand'), on=True)
    return s, NOTE


def _rows(s, name, c, rows, note):
    ids = [[s.cell([Layer(c, 'pond')], x, y, s.grounds[rows[y]]) for x in range(c.w // 16)] for y in range(c.h // 16)]
    s.things[name] = {'ids': ids, 'solid': [[1] * (c.w // 16) for _ in rows], 'note': note}
    s.used[name] = '%dx%d' % (c.w // 16, c.h // 16)


NOTE = 'Hills of ponds in the rain. o is water with rings of rain, laid inside w. C is mossy rock. "low fall" 4x3: two rows on C, the lowest on w; "tall fall" 5x7: six on C, the lowest on w. Both are solid. A bridge is west, any number of middle, east: its two middle rows are walked. What stands "on sea" needs open water all round, not a bank. p is the pier.'
