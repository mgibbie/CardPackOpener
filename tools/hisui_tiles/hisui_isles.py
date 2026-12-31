"""The open sea before the COASTLANDS: the dark deep, shallows green with weed, small isles with a pine the wind has bent, a hole in a cliff that the
sea goes into."""
import copy
import math

from build import Layer
from canvas import Canvas
from hisui import COAST, FOAM_WAVES, LEAF, LETTERS, ROCK, SEA, around, foam, sea, shelf, tile
from hisui import SAND, rim
from hisui_fields import dyed
from hisui_heights import wetted
import hisui_kit as kit

_AT = {a: i for i, a in enumerate(' *wqrRSkhBCsgaAL')}


def _sea(**new):
    """the sea's colours with some letters changed; the rest stays, so a rim drawn in it still fits the water beside it"""
    out = list(COAST['sea'])
    for a, v in new.items():
        out[_AT[a] - 1] = v
    return out


def _dark(v, by):
    return ''.join('%02x' % int(int(v[i:i + 2], 16) * k + c * (1 - k)) for i, (k, c) in zip((0, 2, 4), ((by, 16), (by, 40), (by, 84))))


DEEP = [_dark(v, .38) for v in COAST['sea']]
WEED = ('ffffff e4f8e8 84cc98 68b888 247894 84cc98 348c64 34a0bc 246c50 1c5444 b4e8b4 b4e8b4 4cb4c8 34a0bc a8dc88').split()
LETTERS.setdefault('deep', SEA)
LETTERS.setdefault('weed', SEA)


def _sinking(x, y, near):
    """where the sea's floor falls away: the common blue breaks up into the dark"""
    d, at = rim(x, y, near, 8, ((2, 4, 6, 7, 7, 6, 4, 2, 1, 0, 2, 4, 5, 5, 3, 1), (1, 3, 5, 6, 7, 6, 4, 2, 0, 1, 3, 5, 6, 4, 2, 0)), 4)
    return None if not at else 'A' if d < 1 else 'R' if d < 3 or d == 4 and (x + y) % 4 == 0 else None


def the_deep(s, c='O', name='the dark deep (~)'):
    """a patch of sea that is almost black; it lies in `w`"""
    words = [w & 0xFFF | s.banks['deep'] << 12 for w in s.grounds['sea']]
    s.grounds['deep'] = words
    flat = s.metatile(words, [0] * 4, 0x15)
    s.letters[c] = {'name': name, 'level': 1, **around(lambda near: s.cell([Layer(tile(near, _sinking, SEA), 'sea')], 0, 0, words, False, 0x15) or flat), 'joins': ''}
    return s


def fronds(kind=0):
    """sea grass under the surface: long blades that sway one way, each a soft S"""
    c = Canvas(16, 16, SEA)
    for x0, foot, n, ink in (((1, 9, 9, 'k'), (4, 11, 11, 'B'), (6, 8, 7, 'k'), (10, 14, 10, 'k'), (12, 16, 12, 'B'), (15, 13, 8, 'k')), ((2, 14, 10, 'k'), (5, 16, 12, 'B'), (8, 13, 7, 'k'), (11, 8, 8, 'k'), (13, 10, 10, 'B')),
                             ((3, 9, 8, 'k'), (5, 11, 9, 'B'), (11, 15, 8, 'k')))[kind]:
        for v in range(n):
            t = v / n
            x = x0 + round(1.6 * math.sin(t * 5.4 + x0))
            c.dot(x % 16, (foot - v - 1) % 16, 'L' if v == n - 1 else ink)
            if .15 < t < .6:
                c.dot((x + 1) % 16, (foot - v - 1) % 16, 'C' if ink == 'B' else 'B')
    return c


def green(s, c='u', thick='y', low='~', out='w', sand='b'):
    """`u`: shallows green with weed, the letter `~` again in another bank (it meets `w` and foams at the sand); `y`: the same thick with sea grass"""
    swap = {'sea': 'weed'}

    def go(v):
        if isinstance(v, dict):
            return {k: go(w) for k, w in v.items()}
        if isinstance(v, list):
            return [go(w) for w in v]
        return dyed_(s, v, swap) if isinstance(v, int) and not isinstance(v, bool) and v >= 512 else v
    s.letters[c] = {**go(copy.deepcopy({k: v for k, v in s.letters[low].items() if k != 'level'})), 'level': 1, 'name': 'shallows green with weed'}
    s.letters[c]['joins'] = s.letters[c].get('joins', '') + low + thick
    s.letters[low]['joins'] += c + thick
    words = [w & 0xFFF | s.banks['weed'] << 12 for w in s.grounds['shallow']]
    s.grounds['weed'] = words
    s.letters[thick] = {'name': 'sea grass, thick (~)', 'level': 1, 'fill': [s.cell([Layer(fronds(k), 'weed')], 0, 0, words, False, 0x10) for k in (0, 1, 2)]}
    s.letters[thick]['fill'].append(s.letters[c]['blob'][4])
    s.letters[c]['rare'] = [s.letters[thick]['fill'][2]] * 2
    a = around(lambda near: s.cell([Layer(tile(near, foam, SAND), 'sand')], 0, 0, words, False, 0x21))
    s.letters[sand].setdefault('against', {})[c + thick] = {'blob': a['blob'], 'inner': a['inner']}
    s.letters[c]['joins'] += sand
    for rock in s.letters.values():
        if low in rock.get('rock', {}).get('against', {}):
            rock['rock']['against'][c + thick] = go(rock['rock']['against'][low])
    return s


def dyed_(s, i, swap):
    """dyed() for water: General's own pieces too"""
    n = {s.banks[a]: s.banks[b] for a, b in swap.items()}
    words = [w & 0xFFF | n.get(w >> 12, w >> 12) << 12 if w & 1023 else w for w in s.meta[i - 512]]
    return s.metatile(words[:4], words[4:], s.attr[i - 512])


def pad(c, cx, cy, rx, ry):
    """one cushion of needles, flat below, lit from the upper left"""
    for y in range(round(cy - ry), round(cy + ry) + 1):
        for x in range(round(cx - rx), round(cx + rx) + 1):
            u, v = (x - cx) / rx, (y - cy) / ry
            edge = 1 - .12 * ((x * 5 + y * 3) % 3 == 0)
            if u * u + v * v > edge or v > .62 - .16 * (x % 4 in (1, 2)):
                continue
            t = u * .45 + v
            k = 'l' if t < -.72 else 'L' if t < -.28 else 'd' if t < .3 else 'D'
            if (x * 3 + y * 5) % 11 == 0 and k in 'Ld':
                k = {'L': 'l', 'd': 'L'}[k]
            c.dot(x, y, k)
    return c


def pine():
    """a pine the sea wind has bent, 4 x 4; it stands in the second column"""
    c = Canvas(64, 64, LEAF)
    for q in range(-11, 15):
        for v in range(-2, 3):
            if ((q - 2) / 13) ** 2 + (v / 2.6) ** 2 < 1:
                c.dot(22 + q, 60 + v, 'G')
    limbs = (((22, 61), (24, 44), (33, 30), (45, 21), 7, 3), ((25, 42), (18, 34), (13, 28), (9, 26), 4, 2), ((34, 30), (30, 22), (27, 16), (25, 13), 3.4, 2))
    for ink in 'KebO':
        for (p0, p1, p2, p3, a, b) in limbs:
            for i in range(91):
                t = i / 90
                q = [(1 - t) ** 3 * m + 3 * (1 - t) ** 2 * t * n + 3 * (1 - t) * t * t * o + t ** 3 * r for m, n, o, r in zip(p0, p1, p2, p3)]
                r = (a + (b - a) * t) / 2
                if ink == 'K':
                    c.rect(round(q[0] - r - 1), round(q[1] - r * .5), round(q[0] + r + 1), round(q[1] + r * .5) + 1, 'K')
                elif ink == 'e':
                    c.rect(round(q[0] - r), round(q[1] - r * .5), round(q[0] + r), round(q[1] + r * .5), 'b')
                elif ink == 'b':
                    c.rect(round(q[0] - r), round(q[1] - r * .5), round(q[0]), round(q[1]), 'e')
                elif i % 7 < 3:
                    c.dot(round(q[0] - r), round(q[1]), 'o')
    c.h_line(16, 28, 62, 0).h_line(14, 30, 63, 0)
    for x, y in ((16, 60), (17, 61), (28, 60), (29, 61)):
        c.dot(x, y, 'K').dot(x, y - 1, 'b')
    for cx, cy, rx, ry in ((10, 27, 9.6, 6.6), (26, 13, 12, 7.6), (47, 20, 14, 7.6), (38, 9, 11, 6.6), (56, 26, 7, 4.4)):
        pad(c, cx, cy + 2, rx, ry)
    return c


def sea_hole():
    """a hole in the cliff at the height of the water, 3 x 3, over the cliff's lowest two rows and the sea before it: a flat stone lies there, on which a
    swimmer steps out (its middle tile). (stone, foam)"""
    c, f = Canvas(48, 48, ROCK), Canvas(48, 48, SEA)
    c.paste(kit.mouth(1), 0, 0)
    for y in range(32, 45):
        half = 21 - round(((y - 32) / 12) ** 2.4 * 7)
        for x in range(24 - half, 24 + half):
            side = x in (24 - half, 23 + half) or y == 44
            c.dot(x, y, 'K' if side or y == 41 else 'e' if y > 41 and x % 7 == 3 else 'd' if y > 41 else 'a' if y == 32 or x - 24 + half < 4 else 'c' if (x * 3 + y * 5) % 17 == 0 or x > 19 + half else 'b')
    for y in range(36, 48):
        for x in range(48):
            if not c.px[y, x]:
                near = min((math.hypot(x - a, (y - b) * 1.3) for b in range(36, 46) for a in range(48) if c.px[b, a]), default=9)
                if near < 2.6 + (x // 3 % 2):
                    f.dot(x, y, '*' if near < 2.1 or x % 5 else 'w')
    return c, wetted(c, f)
