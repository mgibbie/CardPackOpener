"""The open sea round the Isle of Armor: deep water, tall rocks, the back of a WAILORD, the honey tree and its still green water. No set of
its own; used by seas.py, seastones.py and honeycalm.py."""
import math

import numpy as np

from build import Layer
from canvas import Canvas
from galar import LEAF, ROCK, turf
from galar_isle import SEA
from galar_sea import foam_foot
from grounds import BLOB
from gymkit import ellipse, line, polygon

# in place of General's palette 4, for `j` (see galar_isle.glow_water): the deep, two steps darker; and water like green glass
DEEP = SEA[:9] + '3f96d6 5cace4 80c4ee 549fde 3a88cc'.split() + SEA[14:]
CALM = SEA[:9] + '46b6d8 b0f0e0 98e8dc 70d8d0 50c8cc'.split() + SEA[14:]

WHALE_COLOURS = '1c2c50 a8ccf0 78a8e0 5488cc 3c6cb4 2c5094 f8f0dc e0cca8 b89c80 ffffff dcf4f4 88d0ec 243c70'.split()
WHALE = {' ': 0, **dict(zip('KabcdewvuFfsD', range(1, 14)))}


def wailord():
    """The back of a WAILORD that sleeps on the water, seen from above: ten wide, six high, the head on the left, the tail on the right."""
    w, h, mid = 160, 96, 45
    c = Canvas(w, h, WHALE)

    def half(x):
        """how far the body reaches up and down from its middle line"""
        t = (x - 5) / 128
        if t < 0 or x > 146:
            return 0
        if t < .42:
            f = max(0, 1 - (1 - t / .42) ** 2.5) ** .48
        else:
            f = max(0, 1 - ((t - .42) / .62) ** 1.9)
        return max(37 * f, 4.5 if t > .5 else 0)

    def fin(sign):
        """a flipper that lies out on the water"""
        base = mid + sign * 27
        polygon(c, [(58, base), (76, base), (92, base + sign * 17), (88, base + sign * 21), (74, base + sign * 18)], 'K')
        polygon(c, [(60, base), (75, base), (89, base + sign * 17), (87, base + sign * 19), (75, base + sign * 16)], 'd' if sign > 0 else 'c')
        line(c, 62, base + sign * 3, 80, base + sign * 14, 1.4, 'e' if sign > 0 else 'b')
    fin(1), fin(-1)
    for sign in (1, -1):                                                    # the flukes
        polygon(c, [(136, mid - 5), (136, mid + 5), (146, mid + sign * 9), (152, mid + sign * 27), (159, mid + sign * 25), (157, mid + sign * 8), (150, mid)], 'K')
        polygon(c, [(138, mid - 3), (138, mid + 3), (147, mid + sign * 8), (153, mid + sign * 25), (157, mid + sign * 23), (155, mid + sign * 8), (149, mid)], 'c' if sign < 0 else 'd')
    for x in range(w):
        r = half(x)
        if r <= 0:
            continue
        for y in range(round(mid - r), round(mid + r) + 1):
            v = (y - mid) / r
            u = (x - 56) / 60
            edge = min(y - round(mid - r), round(mid + r) - y)
            if edge < 1 or half(x - 1) <= abs(y - mid) or half(x + 1) <= abs(y - mid):
                c.dot(x, y, 'K')
                continue
            z = math.sqrt(max(0, 1 - v * v * .92 - min(1, u * u) * .3))
            t = -.36 * u - .62 * v + .6 * z
            k = 'a' if t > .86 else 'b' if t > .6 else 'c' if t > .16 else 'd' if t > -.22 else 'e'
            mouth = 15 + max(0, (x - 20)) * .16 - max(0, 20 - x) * .9         # below this line: the pale throat with its folds
            if y - mid > mouth and x < 84 and y - mid > mouth + max(0, x - 64) * .8:
                g = y - mid - mouth
                k = 'K' if g < 1.3 else 'u' if int(g - x * .04) % 5 == 4 else 'v' if v > .84 or x > 60 else 'w'
            c.dot(x, y, k)
    for x, y in ((47, 24), (47, 47), (73, 27), (73, 48)):                    # the four pale rounds on its back
        ellipse(c, x, y, 5.6, 4.6, 'd'), ellipse(c, x, y, 4.6, 3.6, 'w'), ellipse(c, x + 1, y + 1, 3, 2, 'v')
    c.box(27, 34, 30, 35, 'e', 'K').box(27, 38, 30, 39, 'e', 'K')             # the two holes it breathes by
    ellipse(c, 26, 53, 3.6, 3, 'K'), c.rect(24, 51, 25, 52, 'F')              # a small sleepy eye
    c.h_line(21, 31, 49, 'e')
    ring = [(x, y) for y in range(1, h - 1) for x in range(1, w - 1) if not c.get(x, y) and any(c.get(x + a, y + b) for a, b in ((0, -1), (0, 1), (1, 0), (-1, 0)))]
    for x, y in ring:                                                       # the sea breaks on it, most of all on the near side
        if y > mid - 6 and (x + y * 3) % 11 or (x * 2 + y) % 5 < 2:
            c.dot(x, y, 'F' if y > mid - 10 else 'f')
    for x, y in ring:
        if y > mid and c.get(x, y + 1) == 0 and (x // 5) % 3:
            c.dot(x, y + 1, 'f')
            if (x // 5) % 3 == 1 and y + 3 < h:
                c.dot(x, y + 3, 's')
    return c


def on_sea(s, name, layers, solid=1, note=None):
    """a thing in the water; a second one, `.. in the deep`, for the letter j when the set has it"""
    c = layers[0].canvas
    filled = [[any(l.canvas.px[y * 16:y * 16 + 16, x * 16:x * 16 + 16].any() for l in layers) for x in range(c.w // 16)] for y in range(c.h // 16)]
    for ground, more in (('sea', ''), ('glow', ' in the deep')):
        if ground in s.grounds:
            ids = [[s.cell(layers, x, y, s.grounds[ground], False, 0x10) if f else None for x, f in enumerate(row)] for y, row in enumerate(filled)]
            s.things[name + more] = {'ids': ids, 'solid': [[solid if f else 0 for f in row] for row in filled], 'on': 'p', **({'note': note} if note else {})}


def swimmers(s, all_=True):
    """reefs and fins, on the sea and in the deep"""
    from galar_isle import fin, reef
    if all_:
        on_sea(s, 'reef', [Layer(reef(), 'rock')])
        c = reef()
        c.px = c.px[:, ::-1].copy()
        on_sea(s, 'reef, turned', [Layer(c, 'rock')])
    on_sea(s, 'fin', [Layer(fin(), 'sea')], 0)


# pillars of stone, back to front: left and right side, top and foot, all in parts of the whole; and how far the foot spreads
STACKS = {'tall': ((.40, .82, .0, .86, .02), (.12, .54, .2, .93, .04), (.56, .96, .42, .97, .02), (.30, .66, .56, 1, .05)),
          'broad': ((.30, .66, .0, .84, .03), (.08, .42, .26, .92, .04), (.60, .94, .34, .94, .03), (.34, .72, .5, 1, .05)),
          'needle': ((.30, .82, .0, .92, .05), (.08, .52, .48, 1, .04))}
DARKER = {'a': 'b', 'b': 'c', 'c': 'd', 'd': 'e', 'e': 'f', 'f': 'f'}


def stack(w=3, h=5, kind='tall', turned=False):
    """tall rocks no one can climb, sheer out of the sea: pillars that lean on each other, their heads worn slantwise, wet and dark at the foot"""
    c = Canvas(w * 16, h * 16, ROCK)
    m, n = c.w - 1, c.h - 6
    named = {v: k for k, v in ROCK.items() if k in 'abcdef'}
    for k, (l, r, top, foot, spread) in enumerate(STACKS[kind]):
        if turned:
            l, r = 1 - r, 1 - l
        l, r, top, foot, spread = l * m, r * m, top * n + 1, foot * n, spread * m
        wide, slant = r - l, (4 if k % 2 else 6)
        for y in range(int(top), int(foot) + 1):
            t = (y - top) / (foot - top)
            wob = (0, 1, 1, 0, -1, 0, 1, 2, 1, 0, 0, -1)[(y // 3 + k * 5) % 12]
            x0, x1 = l - spread * t * t * 3 + (wob * .6), r + spread * t * t * 3 + (wob - 1) * .7
            for x in range(round(x0), round(x1) + 1):
                u = (x - x0) / (x1 - x0)
                head = top + slant * abs(u - .34) * 1.7                     # the head is worn off to both sides
                if y < head:
                    continue
                split = .36 + .04 * math.sin(y * .5 + k), .70 + .04 * math.sin(y * .37 + k * 2)
                tone = 'b' if u < split[0] else 'c' if u < split[1] else 'e'
                if y < head + (6 if u < split[1] else 4):
                    tone = 'a' if u < split[1] else 'c'                     # the light lies on it
                elif abs(u - split[0]) * wide < .8 and (y + k) % 9 < 6:
                    tone = 'a'                                              # a worn edge
                elif (y + int(u * 5) + k * 4) % 12 == 0 and (x + y // 12 * 5) % 11 < 7:
                    tone = DARKER[tone]                                     # the beds, broken short
                if x in (round(x0), round(x1)) or y == int(foot) or y < head + 1:
                    tone = 'K'
                c.dot(x, y, tone)
    for x in range(c.w):
        col = [y for y in range(c.h) if c.get(x, y)]
        for y in range(max(col) - 5 - (x // 3) % 3, max(col) + 1) if col else ():
            t = named.get(int(c.get(x, y)))
            if t:
                c.dot(x, y, DARKER[DARKER[t]])
    return foam_foot(c)


def stacks(s, kinds=('tall rock', 'tall rock, turned', 'broad rock', 'needle')):
    """rocks no one can climb: with foam at their feet they shut a stretch of sea"""
    how = {'tall rock': (3, 5, 'tall'), 'tall rock, turned': (3, 5, 'tall', True), 'broad rock': (4, 4, 'broad'), 'needle': (2, 4, 'needle')}
    for k in kinds:
        on_sea(s, k, [Layer(stack(*how[k]), 'rock')], note='shuts the way')


def deep(s, c='j', bank='deep', name='the deep, darker by two steps'):
    from galar_isle import glow_water
    glow_water(s, c, bank, 'BeSS', 'S')
    s.letters[c]['name'] = name


def flat_stone(w=3, h=2):
    """a stone worn flat, like the ones laid across a brook, but as large as a hut"""
    c = Canvas(w * 16, h * 16, ROCK)
    cx, r, top, tall = c.w / 2 - .5, c.w / 2 - 2, h * 6 + 1, 5 + h * 2
    ry = r * .36 + h
    for x in range(c.w):
        u = (x - cx) / r
        if abs(u) > 1:
            continue
        bow = ry * (1 - u * u) ** .5
        wob = (0, 1, 1, 0, 0, -1, 0, 1)[x // 3 % 8]
        a, b = round(top - bow + wob * .5), round(top + bow * .8 + wob)
        for y in range(a, b + tall + 1):
            if y <= b:
                k = 'K' if y == a else 'a' if (y - a < 4 and u < .5) or (x - y) % 23 < 7 and u < .3 else 'b'
                if (x * 3 + y * 7) % 41 == 0:
                    k = 'c'
            else:
                k = 'a' if y == b + 1 and u < .4 else 'c' if u < -.2 else 'd' if u < .45 else 'e'
                if (x + y // 4) % 11 == 0:
                    k = {'c': 'd', 'd': 'e', 'e': 'f', 'a': 'b'}[k]
                if y > b + tall - 3:
                    k = 'f'
                if y == b + tall:
                    k = 'K'
            c.dot(x, y, k)
        if abs(u) > .985:
            c.rect(x, a, x, b + tall, 'K')
    return foam_foot(c)


# violet, pink, yellow and red blossoms, three steps each, and white
BLOOM_COLOURS = 'd0b0fc b088f4 8058c8 fcd0dc fca0c0 dc6c98 fcec88 fcc838 d89020 fc9c8c f86058 cc3848 ffffff f0f0fc b4b8d8'.split()
BLOOMS = {' ': 0, **dict(zip('uvUpPQ123rRSwWX', range(1, 16)))}
BEDS = {'V': ('red', 'rRS2'), 'Y': ('yellow', '1232'), 'n': ('violet', 'uvU1'), 'e': ('pink', 'pPQ1'), 'h': ('white', 'wWX2')}
BLOSSOM = [' 122 ', '12422', '22223', ' 233 ']
PLACES = (((0, 0), (6, 1), (11, 0), (3, 4), (8, 5), (13, 4), (0, 8), (5, 9), (11, 8), (3, 12), (8, 13), (13, 12)),
          ((1, 1), (6, 0), (12, 1), (3, 5), (9, 4), (14, 5), (0, 9), (6, 8), (11, 9), (3, 13), (9, 12), (14, 13)))


def blooms(s, letters='VYne'):
    """Beds of flowers, blossom beside blossom: V red, Y yellow, n violet, e pink, h white; wants the bank 'bloom'. One walks through them"""
    s.keys['bloom'] = BLOOMS
    for c in letters:
        name, petals = BEDS[c]
        out = []
        for places in PLACES:
            under, top = turf(), Canvas(16, 16, BLOOMS)
            for x, y in places:                                             # leaves in the dark between them
                for a, b, k in ((-1, 2, 'd'), (5, 2, 'd'), (0, 3, 'd'), (4, 3, 'd'), (1, 4, 'd'), (2, 4, 'd'), (3, 4, 'd'), (2, 5, 'L')):
                    under.dot((x + a) % 16, (y + b) % 16, k)
            for x, y in places:
                for b, row in enumerate(BLOSSOM):
                    for a, k in enumerate(row):
                        if k != ' ':
                            top.dot((x + a) % 16, (y + b) % 16, petals[int(k) - 1])
            out.append(s.ground_tile([Layer(under, 'leaf'), Layer(top, 'bloom')]))
        s.letters[c] = {'name': name + ' flowers, blossom beside blossom', 'fill': out}


# the rim of a bed, a quarter of a tile each: at a side that runs across, at one that goes down, in a corner; the rest are their mirrors
RIMS = {'n': ((5, 1), (1, 4), (6, 5)), 'w': ((2, 0), (5, 3), (1, 5)), 'nw': ((5, 2), (2, 5), (6, 6))}


def ragged(s, letters='VYne'):
    """Beds that end in single blossoms and round corners. Three pieces of leaves and three for each colour; call it last in make()"""
    if len(s.pieces) > 495:
        s.squeeze()
    for c in letters:
        petals = BEDS[c][1]
        quarter = {}
        for side, places in RIMS.items():
            under, top = turf(), Canvas(16, 16, BLOOMS)
            for x, y in places:
                for a, b, k in ((-1, 2, 'd'), (5, 2, 'd'), (0, 3, 'd'), (4, 3, 'd'), (1, 4, 'd'), (2, 4, 'd'), (3, 4, 'd'), (2, 5, 'L')):
                    under.dot(x + a, y + b, k)
            for x, y in places:
                for b, row in enumerate(BLOSSOM):
                    for a, k in enumerate(row):
                        if k != ' ':
                            top.dot(x + a, y + b, petals[int(k) - 1])
            quarter[side] = under.px[:8, :8].copy(), top.px[:8, :8].copy()
        full = s.meta[s.letters[c]['fill'][0] - 512]
        def one(near):
            words = [list(full[:4]), list(full[4:])]
            for k in range(4):
                y, x = not near & (4 if k > 1 else 1), not near & (2 if k % 2 else 8)
                if x or y:
                    for l, (px, bank) in enumerate(zip(quarter['nw' if x and y else 'n' if y else 'w'], ('leaf', 'bloom'))):
                        px = px[::-1] if k > 1 else px
                        words[l][k] = s.piece(px[:, ::-1] if k % 2 else px, bank)
            return s.metatile(*words, s.attr[s.letters[c]['fill'][0] - 512])
        rule = s.letters[c]
        rule['blob'] = [one(n) for row in BLOB for n in row]
        rule['thin'] = {'h': [one(2), one(10), one(8)], 'v': [one(4), one(5), one(1)], 'one': one(0)}
        rule['joins'] = ''.join(k for k in BEDS if k in s.letters)
        rule['loose'] = rule.pop('fill')


def drip(c, x, y, long, wide=3):
    """honey that runs down and hangs in a drop"""
    for k in range(long + 1):
        r = wide / 2 + (1.2 if k > long - 5 else .6 if k < 3 else 0) - (1 if k == long else 0)
        for a in range(round(x - r), round(x + r) + 1):
            c.dot(a, y + k, 'K' if a in (round(x - r), round(x + r)) and False else '*' if a == round(x - r) + 1 and k % 7 < 4 else 'Y' if a >= round(x + r) or k == long else 'y')


def comb(c, x, y, w, h):
    """a honeycomb that hangs: a tongue of six-sided cells"""
    from gymkit import ball
    for b in range(h):
        half = w / 2 * (1 - max(0, (b - h * .45) / (h * .55)) ** 2) ** .5 if b < h else 0
        for a in range(round(-half), round(half) + 1):
            i, j = (a + 40 + b // 4 % 2 * 2) % 5, b % 4
            cell = 1 <= i <= 3 and 1 <= j <= 2 or i == 2 and j == 3
            rim = a >= round(half) - 1 or b >= h - 2
            c.dot(x + a, y + b, 'Y' if rim else ('b' if a > half * .3 or j == 1 else 'Y') if cell else 'y' if a < half * .4 else 'Y')


def honey_tree(w=128, h=144):
    """The honey tree of HONEYCALM ISLAND: round as a ball, combs under its crown, honey running down it into a pool at its foot."""
    from galar import tufts
    c = Canvas(w, h, LEAF)
    cx, foot = w / 2 - .5, h - 9
    ellipse(c, cx + 2, foot - 3, w * .42, 11, 'G'), ellipse(c, cx + 1, foot - 3, w * .34, 8, 'E')
    for y in range(int(h * .5), foot + 1):                                    # the trunk
        k = max(0, y - foot + 16)
        a, b = cx - 14 - k * k * .06, cx + 14 + k * k * .06
        for x in range(round(a), round(b) + 1):
            u = (x - a) / (b - a)
            v = 'K' if x in (round(a), round(b)) or y == foot and (x * 5) % 9 > 2 else 'o' if u < .3 else 'b' if u < .74 else 'e'
            if v in 'ob' and (x * 5 + y // 6 * 3) % 11 == 0:
                v = 'e'
            if y < h * .69 and v != 'K':
                v = 'K' if v == 'e' else 'e'
            c.dot(x, y, v)
    ellipse(c, cx - 1, foot + 1, 27, 6.5, 'K'), ellipse(c, cx - 1, foot + 1, 26, 5.5, 'Y'), ellipse(c, cx - 2, foot, 24, 4, 'y')     # the pool
    c.h_line(int(cx) - 18, int(cx) - 8, foot - 1, '*').h_line(int(cx) + 4, int(cx) + 8, foot + 1, '*')
    for x, y, long, wide in ((cx - 7, h * .6, foot - h * .6, 4), (cx + 1, h * .62, foot - h * .62 + 1, 5), (cx + 8, h * .58, foot - h * .58 - 1, 3)):
        drip(c, round(x), int(y), int(long), wide)
    crown = Canvas(w, h, LEAF)
    cy, r, ry = h * .37, w / 2 - 2, h * .355
    blobs = []
    for ring, n in ((0, 1), (.18, 4), (.40, 7), (.70, 12), (.84, 16)):
        for k in range(n):
            a = 2 * math.pi * (k + (ring > .5) * .5) / n
            size = 12.5 * (1 + .1 * math.sin(k * 2.6)) - (ring > .8) * 3
            blobs.append((cx + math.cos(a) * ring * r, cy + math.sin(a) * ring * ry, size))
    blobs.sort(key=lambda b: b[1] + (abs(b[0] - cx) < w * .2) * 3)
    tufts(crown, blobs, 'lLdD', 'D', (cx, cy + 4, r))
    hang = Canvas(w, h, LEAF)
    for x, y, a, b in ((33, 82, 19, 31), (94, 84, 21, 33)):   # combs, their heads hidden in the leaves
        comb(hang, x, y, a, b)
    hang.outline('K')
    c.paste(hang, 0, 0)
    c.paste(crown, 0, 0)
    # honey poured over the crown: the leaves under it keep their form and turn gold; it ends in tongues, each with a heavy round tip
    tongues = ((17, 66, 5), (30, 46, 5), (42, 84, 6), (57, 54, 5), (73, 94, 7), (88, 50, 5), (101, 76, 6), (113, 52, 4))
    gold = {LEAF['l']: 'y', LEAF['L']: 'y', LEAF['d']: 'Y', LEAF['D']: 'b'}
    poured = np.zeros((h, w), bool)
    for y in range(h):
        for x in range(w):
            rim = 30 + 5 * math.sin(x * .21) + 3 * math.sin(x * .13 + 1)
            tongue = any(abs(x - a) <= r * (.62 if y < b - r else 1) * (1 if y < b else max(0, 1 - ((y - b) / r) ** 2) ** .5) and y < b + r for a, b, r in tongues)
            flare = any(abs(x - a) <= r * .62 + max(0, 6 - (y - rim)) ** 2 * .16 for a, b, r in tongues)
            poured[y, x] = y < rim or tongue or (y < rim + 6 and flare)
    old = c.px.copy()
    for y in range(h):
        for x in range(w):
            if poured[y, x] and crown.px[y, x]:
                k = gold.get(int(old[y, x]))
                low = y + 1 < h and not poured[min(h - 1, y + 2), x] or x + 1 < w and not poured[y, min(w - 1, x + 1)]
                side = x > 0 and not poured[y, x - 2 if x > 1 else 0]
                if k == 'b' and 2 < y and y > 34:
                    k = 'Y'
                if int(old[y, x]) == LEAF['l'] and (x + y // 7 * 5) % 14 < 6 and y % 7 == 1:
                    k = '*'
                if y > 34 and k in '*yY':
                    k = '*' if side and y % 9 < 6 else 'Y' if low else 'y'
                c.dot(x, y, k)
            elif crown.px[y, x] and y > 40 and (poured[y - 1, x] or poured[y, max(0, x - 1)]):
                c.dot(x, y, 'b')                                             # its shade on the leaves
    return c
