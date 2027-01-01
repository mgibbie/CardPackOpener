"""HISUI's trees, bushes, boulders and reeds, all in letters of hisui.LEAF (stones: hisui.ROCK), so that a land's own palettes colour them.

A tree is one picture of 32 x 48 and stands two by two as the letter `T`; more kinds have letters of their own that a plan writes in place of
T (`species`). The small ones, 16 x 32, are the letter `n`. Crowns are clear round their leaves and lie over whatever is behind them.
"""
import math

from build import Layer
from canvas import Canvas
from grounds import SIDES
from hisui import LEAF, ROCK


def shade(c, cx, cy, rx, ry=3.2, deep=True):
    """the shade a thing throws on the lawn, falling a little to the right"""
    for y in range(c.h):
        for x in range(c.w):
            d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
            if d <= 1:
                c.dot(x, y, 'E' if deep and d < .62 else 'G')
    return c


LEAFY = (0, 1, 3, 4, 2, 1, 0), (1, 3, 4, 2, 0, 0, 2), (4, 4, 1, 0, 1, 3, 4), (2, 1, 0, 2, 4, 4, 1), (0, 0, 2, 4, 3, 1, 0), (3, 2, 4, 3, 0, 0, 2)          # leaves: small bows, light over dark


def tufts(c, blobs, ramp='lLdD', line='D', ball=None):
    """Leaves in clumps: every blob (x, y, r) is lit at its upper left and dark below, the later ones lie in front. `ball` = (x, y, r) of the
    whole crown shades it as one: the clumps at its lower right take the darker inks."""
    for bx, by, r in blobs:
        far = 0 if not ball else ((bx - ball[0]) * .45 + (by - ball[1]) * .9) / ball[2]
        for y in range(int(by - r - 1), int(by + r + 2)):
            for x in range(int(bx - r - 1), int(bx + r + 2)):
                a, b = (x - bx) / r, (y - by) / r
                n = LEAFY[y % 6][x % 7]
                d = math.hypot(a, b) + (.08 if n > 3 else 0)
                if d > 1:
                    continue
                f = a * .45 + b * .85 + far * .75 + (n - 2) * .075
                k = 0 if f < -.72 else 1 if f < -.12 else 2 if f < .52 else 3
                c.dot(x, y, line if d > 1 - 1.05 / r and (b > .15 or a > .55) else ramp[min(k, len(ramp) - 1)])
    return c


def trunk(c, x0, x1, top, foot, light='o', flare=2):
    """a trunk between two columns, with roots that spread at its foot"""
    for y in range(top, foot + 1):
        k = max(0, flare - (foot - y))
        a, b = x0 - k, x1 + k
        for x in range(a, b + 1):
            t = (x - a) / max(1, b - a)
            c.dot(x, y, 'K' if x in (a, b) else light if t < .4 else 'e' if t < .55 else 'b')
        if y % 5 == 2:
            c.dot(x0 + 2, y, 'b')
    return c.h_line(x0 - flare, x1 + flare, foot, 'K')


# ---- trees of 32 x 48 ---------------------------------------------------------------------------------------------------------------------

def oak():
    """the round oak of the fields: a wide low crown in three heaps, the light one to the left, on a short thick trunk"""
    c = trunk(shade(Canvas(32, 48, LEAF), 17, 43, 13.5, 4), 12, 19, 32, 46)
    crown = Canvas(32, 48, LEAF)
    tufts(crown, [(18, 8.5, 6.6), (10, 11, 6.2), (24.5, 13, 5.8), (5.6, 18, 5.4), (17, 16, 6.6), (27, 21, 4.8), (10.5, 22.5, 6), (21.5, 23, 6.2), (5.2, 26.5, 5), (26.5, 28.5, 5), (14, 29.5, 6), (21, 32, 5), (8, 32.5, 4.8)],
          'lLdD', 'D', (14, 19, 15))
    return c.paste(crown, 0, 0)


def cherry():
    """a cherry in flower: a forked dark trunk that shows under a wide, flat, cloudy crown, petals on the ground. For the bank `bloom`"""
    c = shade(Canvas(32, 48, LEAF), 17, 43, 14, 4, False)
    trunk(c, 13, 18, 33, 46)
    for k in range(8):                                                 # the fork
        c.rect(12 - k, 34 - k, 14 - k, 35 - k, 'b').dot(11 - k, 34 - k, 'K').dot(12 - k, 36 - k, 'K')
        c.rect(17 + k, 34 - k, 19 + k, 35 - k, 'b').dot(20 + k, 34 - k, 'K').dot(19 + k, 36 - k, 'K')
    crown = Canvas(32, 48, LEAF)
    tufts(crown, [(16, 7, 6), (8.5, 10, 5.8), (23.5, 10, 5.8), (4.8, 16, 4.6), (27, 16, 4.8), (16, 14.5, 6.2), (10, 20, 5.4), (22, 20.5, 5.4), (4.6, 23.5, 4.4), (27.2, 24, 4.6), (15.8, 25, 5), (9.4, 28.5, 3.6), (23, 28.5, 3.8)],
          'lLdD', 'D', (13, 15, 17))
    for x, y in ((6, 9), (13, 6), (21, 8), (18, 13), (9, 18), (26, 14), (24, 21), (13, 23), (4, 22)):
        crown.dot(x, y, '*').dot(x + 1, y, '*')
    c.paste(crown, 0, 0)
    for x, y in ((3, 41), (7, 45), (24, 42), (28, 45), (10, 40), (22, 46), (27, 40)):
        c.dot(x, y, 'L').dot(x + 1, y, 'l')
    return c


def birch():
    """two white birches that grew side by side: slim stems with dark marks, thin hanging leaves, light between them"""
    c = shade(Canvas(32, 48, LEAF), 17, 44, 12.5, 3, False)
    for x0, top, foot in ((8, 16, 45), (20, 12, 46)):
        for y in range(top, foot + 1):
            c.dot(x0, y, 'K').rect(x0 + 1, y, x0 + 3, y, '*').dot(x0 + 3, y, 'e').dot(x0 + 4, y, 'K')
        for k, y in enumerate(range(top + 6, foot - 1, 5)):
            c.h_line(x0 + 1 + k % 2, x0 + 2 + k % 2, y, 'K')
        c.h_line(x0 - 1, x0 + 5, foot, 'K').dot(x0 - 1, foot - 1, 'K').dot(x0, foot - 1, 'e').dot(x0 + 5, foot - 1, 'K')
    crown = Canvas(32, 48, LEAF)
    tufts(crown, [(22, 5.5, 4.6), (10, 9, 4.6), (26.5, 12, 4.4), (17.5, 12.5, 4.4), (5.4, 15.5, 4.2), (13.5, 18, 4), (22.5, 19, 4.6), (28, 21, 3.4), (4.6, 23, 3.8), (11, 25, 4.4), (18, 26, 3.4), (26, 28, 4.2)], 'llLd', 'd')
    return c.paste(crown, 0, 0)


def needles(c, mid, skirts, snow=False, ramp='lLdD'):
    """the skirts (top, foot, half) of a conifer; `snow`: its boughs carry snow in the lawn's inks (the lawn of ICE)"""
    for top, foot, half in skirts:
        for y in range(top, foot + 1):
            t = (y - top + .6) / (foot - top + .6)
            r = .6 + (half - .6) * t
            for x in range(c.w):
                d = x - mid
                if abs(d) > r or y > foot - (int(abs(d) * 1.7) % 3 == 1) - max(0, abs(d) - half * .75) * .8:
                    continue
                f = d / r * .7 + (t - .5) * .5
                k = 0 if f < -.5 else 1 if f < -.05 else 2 if f < .5 else 3
                if y >= foot - 1:
                    k = max(k, 2)
                ink = ramp[k]
                if snow and y < foot - 2 - (x * 5 % 4) * half / 9 and f < .62:
                    ink = 'E' if abs(d) > r - 1 else 'a' if f < .1 else 'G' if f < .32 else 'E'
                c.dot(x, y, 'K' if abs(d) > r - 1 and k == 3 else ink)
            if top and y == top + 1:
                for x in range(int(mid - r), int(mid + r) + 1):
                    c.dot(x, y - 1, 'D') if c.get(x, y - 1) else None
    return c


def fir(snow=False):
    """a broad dark fir"""
    c = trunk(shade(Canvas(32, 48, LEAF), 17, 43.5, 12.5, 3.4), 13, 18, 36, 46, 'e', 1)
    crown = needles(Canvas(32, 48, LEAF), 15.5, ((1, 14, 7.5), (8, 26, 11.5), (18, 39, 15)), snow)
    return c.paste(crown, 0, 0)


def snow_fir():
    return fir(True)


def bare(line='b'):
    """a dead tree: a split trunk and crooked boughs, nothing on them"""
    c = trunk(shade(Canvas(32, 48, LEAF), 17, 43.5, 11, 3, False), 12, 18, 22, 46, 'e', 3)
    for pts in (((15, 24), (12, 18), (8, 14), (7, 8), (4, 5)), ((8, 14), (4, 13), (1, 10)), ((15, 24), (17, 16), (15, 9), (17, 3)), ((17, 16), (22, 13), (24, 7), (28, 4)), ((22, 13), (28, 14), (30, 11))):
        for n, ((x0, y0), (x1, y1)) in enumerate(zip(pts, pts[1:])):
            for i in range(17):
                x, y = x0 + (x1 - x0) * i / 16, y0 + (y1 - y0) * i / 16
                w = 1 if n > 1 or pts[0] != (15, 24) else 2
                c.rect(round(x), round(y), round(x) + w, round(y) + 1, line).dot(round(x), round(y), 'e').dot(round(x) + w + 1, round(y), 'K').dot(round(x) + w, round(y) + 2, 'K')
    return c


# ---- trees of 16 x 32 ---------------------------------------------------------------------------------------------------------------------

def slim_fir(snow=False):
    c = trunk(shade(Canvas(16, 32, LEAF), 8.5, 28.5, 6.5, 2.6, False), 6, 9, 25, 30, 'e', 0)
    return needles(c, 7.5, ((1, 10, 4.4), (6, 18, 6), (13, 26, 7.6)), snow)


def slim_snow_fir():
    return slim_fir(True)


def slim_birch():
    c = shade(Canvas(16, 32, LEAF), 8.5, 28.5, 6.5, 2.6, False)
    for y in range(12, 31):
        c.dot(5, y, 'K').rect(6, y, 8, y, '*').dot(8, y, 'e').dot(9, y, 'K')
    for y, x in ((17, 6), (21, 7), (25, 6), (28, 7)):
        c.h_line(x, x + 1, y, 'K')
    c.h_line(4, 10, 30, 'K')
    return tufts(c, [(8, 4.5, 4.2), (4.6, 9, 3.8), (11, 9.5, 3.8), (7.6, 13, 4), (3.8, 16.5, 3), (12, 17, 3)], 'llLd', 'd')


# ---- as letters ---------------------------------------------------------------------------------------------------------------------------

def _over(t, slide):
    """a tree's last row with the tops of the next row of trees before it, those standing `slide` pixels further"""
    c = t.copy()
    for x in (slide - 32, slide):
        for j in range(16):
            for i in range(32):
                if t.px[j, i]:
                    c.dot(x + i, 32 + j, int(t.px[j, i]))
    return c


def _under(t, below=48):
    """the dark under a wood: between crowns that nearly touch no lawn is seen; three pixels round the leaves, more to the right"""
    c, full = t.copy(), t.px != 0
    for y in range(16, below):
        for x in range(t.w):
            if not full[y, x] and full[max(0, y - 2):y + 2, max(0, x - 3):x + 3].any():
                c.dot(x, y, 'E')
    return c


def _crowns(s, one, grounds):
    out = {'.': one(None)}
    for g in grounds:
        if g in s.letters and g != '.':
            r = s.letters[g]
            i = r['blob'][4] if 'blob' in r else r['fill'][0]
            low, up = s.meta[i - 512][:4], s.meta[i - 512][4:]
            out[g] = one(low if not any(up) else [u or l for l, u in zip(low, up)] if g not in ',;f' else low)
    return out


def _grove(s, t, bank, grounds, floor):
    cut = lambda c, x, row, g=None, over=False: s.cell([Layer(c, bank)], x, row, g or s.grounds[floor], over)
    mid, slid = _under(_over(t, 0)), _under(_over(t, 16))
    row = _under(t, 32)
    crown = _crowns(s, lambda g: [cut(t, x, 0, g, True) for x in (0, 1)], grounds)
    return {'body': [[cut(row, 0, 1), cut(row, 1, 1)], [cut(mid, 0, 2), cut(mid, 1, 2)]], 'foot': [cut(t, 0, 2), cut(t, 1, 2)],
            'shift': [cut(slid, 0, 2), cut(slid, 1, 2)], 'crown': {**crown, 'shore': crown['.']}}


def trees(s, draw=oak, bank='leaf', grounds=',fd', name='round oaks', floor='lawn'):
    """`T`, the big trees two by two; `grounds`: letters their crowns may hang over (others get a square of lawn: name them)"""
    s.letters['T'] = {'name': name, 'solid': True, 'level': 0, 'trees': _grove(s, draw(), bank, grounds, floor)}
    s.table['border'] = s.letters['T']['trees']['body']


def species(s, c, draw, bank='leaf', grounds=',fd', floor='lawn'):
    """another kind of big tree, under a letter that a plan writes where it would write T; a stand holds one kind"""
    s.letters['T'].setdefault('mist', {})[c] = _grove(s, draw(), bank, grounds, floor)


def small(s, draw=slim_fir, bank='leaf', grounds=',fd', c='n', name='slim firs', floor='lawn'):
    """`n`, trees one wide; one stands before the other in every row, every second one seen from its other side"""
    t = draw()
    turned = t.copy()
    turned.px[16:] = t.px[16:, ::-1]
    fronts = []
    for o in (t, turned):
        b = o.copy()
        for y in range(16):
            for x in range(16):
                if t.px[y, x]:
                    b.dot(x, 16 + y, int(t.px[y, x]))
        fronts.append(b)
    cut = lambda canvas, row, g=None, over=False: s.cell([Layer(canvas, bank)], 0, row, g or s.grounds[floor], over)
    s.letters[c] = {'name': name, 'solid': True, 'level': 0, 'narrow': {
        'body': [cut(f, 1) for f in fronts], 'foot': [cut(t, 1), cut(turned, 1)], 'crown': _crowns(s, lambda g: [cut(t, 0, g, True)] * 2, grounds)}}


# ---- boulders, bushes, reeds --------------------------------------------------------------------------------------------------------------

def stone(c, cx, cy, rx, ry, ramp='abcde', line='K', moss=False, seed=0):
    """one stone, lit from the upper left, with a few flat faces"""
    for y in range(int(cy - ry - 1), int(cy + ry + 2)):
        for x in range(int(cx - rx - 1), int(cx + rx + 2)):
            a, b = (x - cx) / rx, (y - cy) / ry
            d = (abs(a) ** 2.6 + abs(b) ** 2.6) ** (1 / 2.6)
            if d > 1:
                continue
            f = a * .55 + b * .85 + (.16 if a * .8 - b > .15 + seed * .1 else -.1 if a + b * .4 < -.35 else 0)
            k = 0 if f < -.55 else 1 if f < -.15 else 2 if f < .3 else 3 if f < .7 else 4
            c.dot(x, y, line if d > 1 - .95 / min(rx, ry) else ramp[k])
            if moss and b < -.25 + ((x * 5) % 4) * .09 and d < 1 - .95 / min(rx, ry):
                c.dot(x, y, 'm' if b < -.5 else 'M')
    return c


def _ground_shade(c, cx, cy, rx, ry, ink):
    for y in range(c.h):
        for x in range(c.w):
            if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 and not c.px[y, x]:
                c.dot(x, y, ink)
    return c


def boulder(size=2, moss=False, ramp='abcde'):
    """size 0: pebbles, 1 x 1; 1: one stone, 1 x 1; 2: 2 x 2; 3: 3 x 3. In the land's own rock, or `ramp='*stuv'` in the pale one"""
    if size == 0:
        c = stone(stone(stone(Canvas(16, 16, ROCK), 5, 6, 3.4, 2.8, ramp), 11, 9.5, 2.8, 2.4, ramp), 5.5, 12, 2.2, 1.9, ramp)
        return c
    if size == 1:
        return stone(stone(Canvas(16, 16, ROCK), 7.5, 7.6, 6.6, 6.2, ramp, moss=moss), 12, 12, 2.9, 2.6, ramp)
    if size == 2:
        c = stone(Canvas(32, 32, ROCK), 15, 14, 13.4, 12.6, ramp, moss=moss)
        c.art(9, 9, ['   K   ', '  Kd   ', '  K    ', ' Kd    ', ' K     '], {'K': ramp[3], 'd': ramp[2]})
        return stone(stone(c, 26, 24, 5, 4.6, ramp, seed=1), 5, 25.5, 4, 3.6, ramp)
    c = stone(Canvas(48, 48, ROCK), 22, 19, 20.6, 18, ramp, moss=moss)
    for x, y, n in ((17, 9, 9), (28, 15, 11), (12, 20, 7)):
        for i in range(n):
            c.dot(x - i // 3, y + i, ramp[4]).dot(x - i // 3 + 1, y + i, ramp[1])
    return stone(stone(stone(c, 37, 34, 9, 8.6, ramp, seed=1), 9, 37, 7, 6.4, ramp), 23, 40, 5, 4, ramp)


def boulders(s, sizes=(0, 1, 2, 3), moss=False, ramp='abcde', name='boulder', on=True):
    for n in sizes:
        s.thing({0: 'pebbles', 1: 'small ' + name, 2: name, 3: 'great ' + name}[n], [Layer(boulder(n, moss, ramp), 'rock')], 1 if n > 1 else 0, on=on)


def bush(berries=''):
    """a round low bush; `berries`: an ink of the leaf bank"""
    c = shade(Canvas(16, 16, LEAF), 8.5, 13, 7, 2.4, False)
    tufts(c, [(8, 5.4, 4.6), (4.4, 9, 4), (11.4, 9.2, 4), (8, 10.6, 4)], 'lLdD', 'D', (7, 8, 7))
    if berries:
        for x, y in ((6, 5), (10, 7), (4, 10), (8, 11), (12, 11)):
            c.dot(x, y, berries).dot(x + 1, y, berries).dot(x, y + 1, 'D')
    return c


def fruit_tree(ink='p', shape='round'):
    """a berry or a nut tree, 2 x 2: low, full of fruit one can count; `ink` of the leaf bank"""
    c = trunk(shade(Canvas(32, 32, LEAF), 16.5, 28, 12, 3), 13, 18, 22, 30, 'o', 2)
    crown = Canvas(32, 32, LEAF)
    blobs = [(16, 6.5, 5.8), (9, 10, 5.4), (23, 10, 5.4), (16, 13, 6), (6.6, 16, 4.6), (25.4, 16, 4.6), (11.5, 19.5, 4.4), (20.5, 19.5, 4.4)]
    tufts(crown, blobs, 'lLdD', 'D', (14, 12, 12))
    c.paste(crown, 0, 0)
    for x, y in ((9, 7), (18, 6), (24, 11), (13, 13), (5, 15), (20, 16), (10, 20), (22, 21)):
        c.rect(x, y, x + 2, y + 2, ink).dot(x, y, '*').dot(x, y + 2, 'D').dot(x + 2, y + 2, 'D').h_line(x, x + 2, y + 3, 'D').dot(x + 1, y - 1, 'D')
    return c


def reeds(kind=0):
    """reeds with brown heads that stand in shallow water or bog, no ground of their own; two pictures"""
    c = Canvas(16, 16, LEAF)
    for x, top, bend in ((2, 6, -1), (5, 2, 0), (8, 5, 0), (11, 1, 1), (13, 7, 1)) if not kind else ((1, 3, 0), (4, 7, 0), (7, 1, 0), (10, 5, 1), (13, 3, 1)):
        for y in range(top, 15):
            c.dot(x + (bend if y < top + 4 else 0), y, 'l' if y < top + 5 else 'L').dot(x + 1, y, 'D' if y > top + 3 else 'd')
        if top < 5:
            c.rect(x + bend, top, x + bend + 1, top + 4, 'b').dot(x + bend, top + 1, 'e').dot(x + bend, top - 1, 'K').dot(x + bend, top + 5, 'K')
    return c


def pads():
    """leaves of water lilies, one of them in flower"""
    c = Canvas(16, 16, LEAF)
    for x, y in ((1, 2), (8, 7), (2, 11)):
        c.art(x, y, [' LlllL ', 'LllllDl', 'DLlllLD', ' DDDDD '])
    return c.art(9, 5, [' ** ', '*pp*', ' ** '])


def stump():
    c = trunk(shade(Canvas(16, 16, LEAF), 8.5, 13, 7, 2.4, False), 4, 11, 6, 14, 'o', 1)
    for y in range(3, 9):
        for x in range(3, 13):
            d = math.hypot((x - 7.5) / 4.6, (y - 5.5) / 2.6)
            if d <= 1:
                c.dot(x, y, 'K' if d > .8 else 'e' if .35 < d < .55 else 'o')
    return c


def in_water(s, name, canvas, bank='leaf', wet='shallow'):
    """a thing that stands in the water of that name; solid"""
    s.thing(name, [Layer(canvas, bank)], 0, grounds=(wet,), on=True)


def hedge(blossom='', thorns=False):
    """a clipped or a thorny hedge as a letter's picture for each of its sixteen joints"""
    def draw(near):
        c = Canvas(16, 16, LEAF)
        north, east, south, west = (bool(near & b) for b in (1, 2, 4, 8))
        blobs = [(8, 6, 4.8), (8, 10, 4.6)]
        blobs += [(8, 1, 4.6), (8, 3.5, 4.6)] if north else []
        blobs += [(3, 6.5, 4.6), (0, 8.5, 4.8)] if west else []
        blobs += [(13, 6.5, 4.6), (15.5, 8.5, 4.8)] if east else []
        blobs += [(8, 13, 4.6), (8, 15.8, 4.6)] if south else []
        tufts(c, sorted(blobs, key=lambda b: b[1]), 'lLdD', 'D')
        if thorns:
            for x, y in ((2, 4), (6, 9), (11, 5), (14, 10), (8, 13)):
                if c.get(x, y):
                    c.dot(x, y, 'o').dot(x + 1, y - 1, 'o')
        for x, y in ((4, 7), (10, 4), (12, 10)) if blossom else ():
            if c.get(x, y):
                c.dot(x, y, blossom).dot(x + 1, y, blossom).dot(x, y + 1, blossom)
        return c
    return draw


def fence(s, c, bank, draw, name, ground='lawn', **rule):
    """a letter whose tile goes by its four neighbours: draw(which of N 1, E 2, S 4, W 8 go on) gives the picture"""
    s.letters[c] = {'name': name, 'solid': True, 'mask': {k: s.ground_tile([Layer(draw(v), bank)], 0, ground) for k, v in SIDES.items()}, **rule}
