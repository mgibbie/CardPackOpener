"""The cold sea: black rocks and spires in it, arches of rock under snow, a tunnel's mouth with its shutter, towels on a beach where nobody
should lie. Used by icebay.py and frigid.py. No set of its own."""
import math

from build import Layer
from canvas import Canvas, HOUSE
from galar import ROCK
from galar_snow import crag, DRIP, ICE

# the letters of galar.ROCK in darker, wetter stone; w s t u v for foam and snow
BLACK_COLOURS = 'ffffff d2ecf4 b4d4e4 80b4d4 4c88b4 c4d2e6 e4ecf6 23283c ecf4fa 8c98b4 666f8c 4c5470 3a405a 2c3048 f8fcff'.split()


def stamp_on(s, name, layers, ground, solid=1, over=(), behaviour=0, on=None, note=None, elevation=None):
    """a thing that stands on the ground named by ground(x, y), or on none for an opaque one; water keeps its behaviour 0x10"""
    w, h = layers[0].canvas.w // 16, layers[0].canvas.h // 16
    ids = [[s.cell(layers, x, y, s.grounds[ground(x, y)], (x, y) in over, 0x10 if ground(x, y).split(',')[0] == 'water' else behaviour) for x in range(w)] for y in range(h)]
    s.things[name] = {'ids': ids, 'solid': [[0 if ids[y][x] is None or (x, y) in over else solid(x, y) if callable(solid) else solid for x in range(w)] for y in range(h)],
                      'over': [[1 if (x, y) in over and ids[y][x] is not None else 0 for x in range(w)] for y in range(h)]}
    if on:
        s.things[name]['on'] = on
    if note:
        s.things[name]['note'] = note
    return s


def flat_rim(s, tile, bank='water'):
    """a straight shore for a thing that hangs over it: the ground's four pieces, the snow in them painted with the water's own white, so that
    the picture above has the upper layer to itself"""
    import numpy as np
    low, up, out = s.meta[tile - 512][:4], s.meta[tile - 512][4:], []
    white = 1 + max(range(15), key=lambda i: sum(int(s.colours[bank][i][k:k + 2], 16) for k in (0, 2, 4)))
    for a, b in zip(low, up):
        p = s.pieces[(b & 1023) - 512] if (b & 1023) >= 512 else None
        if p is None or not p.any():
            out.append(a)
        elif p.all():
            out.append(b)
        else:
            out.append(s.piece(np.where(p == 0, white, p).astype(np.uint8), bank) ^ b & 0xC00)
    return out


def foam_foot(c, broken=3):
    """white water round the foot of whatever stands in the sea"""
    n = c.h
    for x in range(c.w):
        col = [y for y in range(n) if c.get(x, y)]
        if not col:
            continue
        y = max(col)
        if y < n * .55:
            continue
        for k in range(2):
            if y + 1 + k < n and (x + k * 3) % (broken + 5):
                c.dot(x, y + 1 + k, 'w' if k == 0 else 's')
    for y in range(int(n * .6), n - 2):                                                   # and at its sides
        row = [x for x in range(c.w) if c.get(x, y)]
        if row and y % 6:
            for x, d in ((min(row), -1), (max(row), 1)):
                if 0 <= x + d < c.w and c.get(x, y) != ROCK['w']:
                    c.dot(x + d, y, 'w')
    return c


def sea_rock(w=2, h=2, snow=True, lean=0):
    """a black rock in the sea, white water at its foot"""
    a = crag(w, h, snow, 'abcdef', 'K', lean)
    c = Canvas(w * 16, h * 16, ROCK).paste(a, 0, -4 if h > 1 else -2)
    return foam_foot(c)


def faces(c, shapes):
    """flat faces, each a polygon in pixels and its letter"""
    for y in range(c.h):
        for x in range(c.w):
            for poly, k in shapes:
                hit = False
                for i, (ax, ay) in enumerate(poly):
                    bx, by = poly[i - 1]
                    if (ay > y + .3) != (by > y + .3) and x + .3 < (bx - ax) * (y + .3 - ay) / (by - ay) + ax:
                        hit = not hit
                if hit:
                    c.dot(x, y, k)
    return c


def spire(w=2, h=4, lean=0):
    """a needle of rock out of the sea, broken in flat faces, snow on its tip and shoulder"""
    c = Canvas(w * 16, h * 16, ROCK)
    m, n = c.w - 1, c.h - 6
    at = lambda *pts: [(p[0] * m, p[1] * n) for p in pts]
    faces(c, [(at((.44, .03), (.56, .3), (.5, .62), (.44, 1), (.1, 1), (.14, .72), (.26, .5), (.3, .22)), 'c'),
              (at((.44, .03), (.62, .1), (.72, .4), (.86, .62), (.94, 1), (.44, 1), (.5, .62), (.56, .3)), 'e'),
              (at((.56, .3), (.68, .36), (.74, .7), (.7, 1), (.44, 1), (.5, .62)), 'd'),
              (at((.3, .22), (.38, .4), (.24, .7), (.1, 1), (.14, .72), (.26, .5)), 'b')])
    for x in range(c.w):
        col = [y for y in range(c.h) if c.get(x, y)]
        if col:
            deep = 9 - abs(x / m - .45) * 9 + DRIP[(x * 3) % 16] if col[0] < n * .3 else 3 + DRIP[x % 16] * .5
            for y in range(col[0], min(int(col[0] + deep), n)):
                c.dot(x, y, 'w' if y < col[0] + deep - 1.5 else 's')
    if lean:
        c.px = c.px[:, ::-1].copy()
        c.px[c.px == ROCK['b']] = 99
        c.px[c.px == ROCK['e']] = ROCK['b']
        c.px[c.px == 99] = ROCK['e']
    c.outline('K')
    return foam_foot(c)


def rock_arch(w=10, h=7):
    """a great arch of rock that the sea has cut, snow along its back; ten wide and seven high, six columns of water under it"""
    c, m = Canvas(w * 16, h * 16, ROCK), w * 16 - 1
    n, cx = c.h - 6, c.w / 2 - 6
    def back(x):
        u = x / m
        return 12 + 52 * abs(u - .44) ** 2.4 * 3.4 + 3 * math.sin(x * .16) + 2 * math.sin(x * .37 + 1)
    def hole(x, y):
        rx, top, foot = 45, 44, n
        if y > 82:
            return abs(x - cx) < rx + (3 if (y // 12) % 2 else 0)
        return ((x - cx) / rx) ** 2 + ((y - 86) / (86 - top)) ** 2 < 1
    for x in range(c.w):
        b = back(x)
        for y in range(int(b), n + 1):
            lo, hi = 6 - (y - 40) * .06 + 2 * math.sin(y * .2), m - 5 + (y - 40) * .04 - 2 * math.sin(y * .17)
            if not lo <= x <= hi or hole(x, y):
                continue
            face = (x + y * .3 + (6 if (y // 24) % 2 else 0)) % 34                              # broad facets, lit from the left
            k = 'b' if face < 7 else 'c' if face < 18 else 'd' if face < 28 else 'e'
            if hole(x, y - 6) and y < 86:
                k = 'f'
            if y > b + 26 and not hole(x, y + 7) and hole(x, y + 12) and y < 80:
                k = 'e'
            if y % 24 == 0 and face > 6:
                k = 'f'
            if y - b < 9 + DRIP[x % 16]:
                k = 's' if y - b > 6 + DRIP[x % 16] else 'w'
            c.dot(x, y, k)
    for y in range(c.h):                                                                  # the dark under the vault and inside its right leg
        for x in range(c.w):
            if c.get(x, y) and not (c.get(x, y) in (ROCK['w'], ROCK['s'])):
                if any(hole(x, y + k) for k in range(1, 6)) and y < 84:
                    c.dot(x, y, 'f')
                elif x > cx and any(hole(x - k, y) for k in range(1, 7)):
                    c.dot(x, y, 'e')
    c.outline('K')
    return foam_foot(c)


def shutter_mouth(state='shut'):
    """the round mouth of a road tunnel in a wall of rock, five wide and four high: a ring of dressed stone and a steel shutter. HOUSE
    letters, colours STEEL"""
    c = Canvas(80, 64)
    for y in range(64):
        for x in range(80):
            d = math.hypot(x - 39.5, y - 36) if y < 36 else abs(x - 39.5)
            if d < 36:
                a = int((math.degrees(math.atan2(36 - y, x - 39.5)) if y < 36 else 180 + y) // 15) if y < 36 else y // 9
                if d > 34.8:
                    k = 'K'
                elif d > 26:
                    joint = (math.degrees(math.atan2(36 - y, abs(x - 39.5))) % 18 < 2) if y < 36 else y % 10 == 0
                    k = 'V' if joint else '*' if d > 33.4 and y < 30 else 'w' if d > 28 else 'W'
                elif d > 24.6:
                    k = 'K'
                elif state == 'shut' or y < 20:
                    k = 'K' if y > 60 else ('q' if y % 6 == 5 else 'r' if y % 6 == 0 else 'R')
                else:
                    k = 'Q' if d > 21 else 'K'
                c.dot(x, y, k)
    if state == 'shut':
        for i in range(48):                                                               # a stripe of warning paint, and its handle
            for y in range(49, 55):
                c.dot(16 + i, y, 'e' if (i + y) % 12 < 6 else 'K')
        c.box(34, 56, 45, 59, 'K', 'w')
    else:
        c.h_line(17, 62, 20, 'K').h_line(17, 62, 19, 'e')
        for y in range(44, 64):
            for x in range(16, 64):
                if abs(x - 39.5) < 22 and y > 44 + abs(x - 39.5) * .3:
                    c.dot(x, y, 'V' if y < 54 else 'v')
    return c


STEEL = '30364a c4ccda 98a4b8 6c788e 3c4458 e2e4ea c4c6d2 9ca0b2 70748a ffe8a0 e4b45c b48a68 80604e ffffff f0c43c'.split()


def cave_mouth():
    """a cave's mouth in a wall of rock, three wide and three high, icicles over it. Letters of ROCK"""
    c = Canvas(48, 48, ROCK)
    for y in range(48):
        for x in range(48):
            d = math.hypot((x - 23.5) / 1.0, (y - 26) * 1.05) if y < 26 else abs(x - 23.5) + .8 * math.sin(y * .5)
            if d < 21:
                c.dot(x, y, 'K' if d < 15 else 'f' if d < 17 else 'c' if x < 24 else 'd')
    for x, long in ((14, 5), (18, 9), (23, 6), (28, 10), (33, 4)):
        for k in range(long):
            for i in range(-1, 2):
                if abs(i) <= (1 if k < long * .5 else 0):
                    c.dot(x + i, 13 + abs(x - 23) // 3 + k, 'w' if i < 1 else 't')
    for y in range(40, 48):
        for x in range(9, 39):
            if y > 41 + abs(x - 23.5) * .25:
                c.dot(x, y, 'u' if y < 44 else 'v')
    return c


def parasol(cloth='rRqQ'):
    """a parasol over two towels, three wide and three high. HOUSE letters, the bank of the tents"""
    c = Canvas(48, 48)
    for x0, a, b in ((3, 'r', 'q'), (29, 'e', '*')):                                       # towels
        for y in range(26, 46):
            for x in range(x0, x0 + 15):
                edge = x in (x0, x0 + 14) or y in (26, 45)
                c.dot(x, y, 'K' if edge else '*' if (y - 26) % 6 < 2 else a)
        c.box(x0 + 2, 27, x0 + 12, 31, 'v', '*')
    c.v_line(23, 10, 43, 'T').v_line(24, 10, 43, 't').v_line(25, 10, 43, 'K').v_line(22, 24, 43, 'K')
    for y in range(3, 25):
        for x in range(48):
            u = (x - 23.5) / 21
            top = 3 + 17 * (1 - math.sqrt(max(0, 1 - u * u)))
            low = 21 + 2 * math.cos(u * 14)
            if abs(u) < 1 and top <= y <= low:
                rib = math.asin(u) / math.pi * 6 + 3
                k = '*' if int(rib) % 2 else cloth[1]
                if y > low - 4:
                    k = 'W' if int(rib) % 2 else cloth[2]
                c.dot(x, y, 'K' if y < top + 1 or y > low - 1 or abs(u) > .97 else k)
    return c
