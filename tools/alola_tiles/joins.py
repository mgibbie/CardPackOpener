"""How the grounds of Alola meet, put right in a set that is already drawn: every edge is worn and lies over whatever comes next to it.

`finish` goes through a set once its own pictures are made and does what there is room for: tracks and shallows with a worn, rounded rim
of their own, a lip of stone where a paving stands against the sea, a second shape of tree. It also says which ground runs on under
which edge (a letter's "joins"), so that tools/mapkit/mix.py can lay one over the other. A step that does not fit into the 512 pieces
is left out and the set stays as it was.
"""
import copy
import math

import numpy as np

from alola import _metas, FOAM
from build import FIRST, Layer, TooMuch
from canvas import Canvas
from grounds import ALL, BLOB, cut_corner, E, INNER, N, ROCK, S, THIN_H, THIN_V, tile, W
from room import compact, one_stamp

GENERAL_TRACK = [331, 332, 333, 267, 268, 269, 275, 276, 277]
SEAS = dict(zip('*flcCtdbDBLasS', range(1, 15)))              # the bank 'sea': c and C the shallows' darker tones, t their own, s and S the open sea
RIM = (0, 1, 2, 2, 1, 1, 0, 0, 1, 2, 3, 2, 1, 1, 0, 0)
LOW = 'bs1cdeqgkj'                                             # from the lowest ground to the highest: each runs on under those after it


def far(x, y, near, r=7):
    """how far a pixel lies inside its patch, with corners rounded to `r`, outer and inner ones: 0 at the rim, less outside; and the side"""
    out = []
    for bit, d, side in ((N, y, 'n'), (S, 15 - y, 's'), (W, x, 'w'), (E, 15 - x, 'e')):
        if not near & bit:
            out.append((d, side))
    for a, b, bits, corner, side in ((x, y, N | W, 128, 'nw'), (15 - x, y, N | E, 16, 'ne'), (x, 15 - y, S | W, 64, 'sw'), (15 - x, 15 - y, S | E, 32, 'se')):
        if not near & bits and a < r and b < r:
            out.append((r - math.hypot(r - a - .5, r - b - .5), side))
        elif near & bits == bits and not near & corner:
            out.append((math.hypot(a + .5, b + .5) - 1, side))
    return min(out) if out else (99, '')


def worn(texture, light, dark, r=7, lit=True):
    """a ground trodden into another: a ragged rim, lit on the side of the light, dark on the other"""
    def colour(x, y, near):
        d, side = far(x, y, near, r)
        k = RIM[(x if side in ('n', 's') else y if side in ('w', 'e') else x + y) % 16]
        if d < k:
            return None
        if d < k + 1:
            return dark if side[:1] == 's' or side[-1:] == 'e' or not lit else light
        return texture(x, y)
    return colour


def frost(colours):
    """grass or earth of another colour: like Kalos's, but its corners are round, the inner ones too"""
    light, main, mid, dark = colours

    def grain(x, y):
        g = (x + y // 4 * 5) % 8, y % 4
        return light if g in ((1, 1), (3, 1), (2, 2)) else mid if g in ((6, 3), (5, 2), (7, 2)) else main
    return worn(grain, mid, dark)


def blob(s, bank, letters, colour, ground, behaviour=0, thin=True):
    """the tiles of a letter: {'blob', 'inner', 'thin'}"""
    one = lambda near: s.ground_tile([Layer(tile(near, colour, letters), bank)], behaviour, ground)
    out = {'blob': [one(n) for row in BLOB for n in row], 'inner': {k: one(v) for k, v in INNER.items()}}
    if thin:
        out['thin'] = {'h': [one(v) for v in THIN_H], 'v': [one(v) for v in THIN_V], 'one': one(0)}
    return out


def earth_grain(light, main, mid):
    dots = {(3, 2): light, (4, 2): light, (11, 5): mid, (12, 5): mid, (6, 10): light, (13, 12): light, (2, 13): mid, (8, 14): mid, (9, 8): light, (14, 1): mid, (1, 7): mid}
    return lambda x, y: dots.get((x % 16, y % 16), main)


def track(s):
    """General's brown dirt as a ground of our own, in the colour of the rock"""
    a = s.letters.get('d')
    if not a or 'rock' not in s.banks or 'path' in a.get('name', '') or getattr(s, 'tracked', False):
        return False
    a.update(blob(s, 'rock', ROCK, worn(earth_grain('P', 'q', 'Q'), 'Q', 'r'), 'lawn'))
    s.know('dirt', a['blob'])


def pixels(s, words):
    """the 16x16 of colour numbers four words of a metatile show, General's pieces or our own"""
    import gamedata
    first = gamedata.tiles(gamedata.GENERAL, gamedata.GENERAL, 'emerald')
    first._load()
    w, _, px = first._pixels[0]
    out = np.zeros((16, 16), np.uint8)
    for k, t in enumerate(words):
        i = t & 0x3FF
        p = s.pieces[i - FIRST] if i >= FIRST else np.array([[px[(i // (w // 8) * 8 + b) * w + i % (w // 8) * 8 + a] for a in range(8)] for b in range(8)], np.uint8)
        p = p[:, ::-1] if t & 0x400 else p
        out[k // 2 * 8:k // 2 * 8 + 8, k % 2 * 8:k % 2 * 8 + 8] = p[::-1] if t & 0x800 else p
    return out


def calm(s, letter='C', bank='rock'):
    """the top of a rock is quiet in places: some of its scales left out, a few dents instead. For General's own rock the bank is 'g3'"""
    a = s.letters.get(letter, {})
    flat = a.get('rock', {}).get('flat')
    if not flat or (flat < FIRST) != (bank == 'g3') or bank == 'rock' and bank not in s.banks or 'loose' in a:
        return False
    if flat < FIRST:
        words, kind = _metas()['metatiles'][flat][:4], _metas()['attributes'][flat] & 0x1FF
    else:
        words, kind = s.meta[flat - FIRST][:4], s.attr[flat - FIRST] & 0x1FF
        if any(t >> 12 != s.banks[bank] for t in words):
            return False
    px = pixels(s, words)
    plain = int(np.bincount(px.ravel(), minlength=16)[1:].argmax()) + 1
    dent = int(np.bincount(px[px != plain].ravel(), minlength=16)[1:].argmax()) + 1

    def one(keep, dents=()):
        c = Canvas(16, 16, ROCK)
        c.px[:] = plain
        for q in keep:
            y, x = q // 2 * 8, q % 2 * 8
            c.px[y:y + 8, x:x + 8] = px[y:y + 8, x:x + 8]
        for x, y in dents:
            c.px[y, x] = c.px[y, x + 1] = dent
            c.px[y - 1, x] = c.px[y - 1, x + 1] = plain
        return s.ground_tile([Layer(c, bank)], kind, None)
    a['loose'] = [one((0,), ((12, 13),)), flat, one((3,)), one((), ((4, 5), (11, 12))), one((1,), ((3, 13),))]


def shallows(s, thin=True):
    """the shallows end in the deep sea in a soft bent line, with a step of colour between"""
    a = s.letters.get('~')
    if not a or 'sea' not in s.banks or 'blob' not in a or 'sea' not in s.grounds:
        return False
    names = {v: k for k, v in SEAS.items()}
    middle = a['blob'][4]
    words = s.meta[middle - FIRST][:4]
    if any(t & 0x3FF >= FIRST for t in words):
        return False
    px = pixels(s, words)

    def colour(x, y, near):
        d, side = far(x, y, near, 8)
        k = RIM[(x if side in ('n', 's') else y if side in ('w', 'e') else x + y) % 16] * .7
        if d < k:
            return None
        if d < k + 1.2:
            return 'a' if side[:1] == 'n' or side[-1:] == 'w' else 'c'
        if d < k + 3:
            return 'c'
        if d < k + 4.2 and (x + y) % 2:
            return 'c'
        return names[int(px[y, x])]
    behaviour = s.attr[middle - FIRST] & 0x1FF
    new = blob(s, 'sea', SEAS, colour, 'sea', behaviour, thin)
    new['blob'][4] = middle
    a.update(new)


def lip(s):
    """where paving stands against the sea: its wall, and foam at the foot; drawn in the tile of the water"""
    a = s.letters
    paved = ''.join(c for c in '#rkeqWM' if c in a and any(k in a[c] for k in ('blob',)) and not a[c].get('level') and s.attr[a[c]['blob'][4] - FIRST] & 0x1FF not in (0x10, 0x15))
    if 'w' not in a or not paved or 'sea' not in s.grounds:
        return False

    def colour(x, y, near):
        """near: the sides that are water"""
        rows = []
        if not near & N:
            wave = RIM[(x + 3) % 16] // 2
            rows.append(('L' if y == 0 else 'd' if y < 5 and x % 8 != 7 else 'B' if y < 6 else '*' if y < 7 + wave else 'l' if y < 8 + wave else None))
        if not near & S:
            d = 15 - y
            rows.append('d' if d == 0 else '*' if d < 2 + (x // 3) % 2 else None)
        for bit, d in ((W, x), (E, 15 - x)):
            if not near & bit:
                wave = RIM[(y + 5) % 16] // 2
                rows.append('B' if d < 1 else 'D' if d < 2 else '*' if d < 3 + wave and (y // 5) % 3 else 'l' if d < 3 + wave else None)
        got = [r for r in rows if r]
        return got[0] if got else None
    behaviour = s.attr[a['w']['fill'][0] - FIRST] & 0x1FF
    new = blob(s, 'sea', SEAS, colour, 'sea', behaviour, thin=False)
    new['blob'][4] = a['w']['fill'][0]
    a['w']['against'] = {paved: {'blob': new['blob']}, **a['w'].get('against', {})}


TUFT = ['  l  L ', ' lL lLD', ' LL LLD', 'lLDLLDL', 'LLDLDDL', 'DLLDLLD', ' DD DD ']
HEADS = (((0, 1), (6, 0), (11, 3), (2, 7), (8, 6), (5, 11), (11, 10)), ((2, 0), (9, 1), (0, 6), (6, 5), (11, 7), (2, 11), (8, 11)), ((4, 2), (11, 0), (0, 4), (8, 7), (1, 10), (11, 11)))


def flower_bed(kind, near=ALL, which=0):
    """a tile deep in flowers: a close bed of leaves, heads all over it; it ends in single tufts"""
    from land import BLOOM, HEAD, KINDS, SIDE
    c = Canvas(16, 16, BLOOM).rect(0, 0, 15, 15, 'D')
    for dx, dy in ((0, 14), (8, 14), (4, 2), (12, 2), (1, 6), (9, 6), (5, 10), (13, 10)):
        for j, row in enumerate(TUFT):
            for i, k in enumerate(row):
                if k != ' ':
                    c.dot((dx + i) % 16, (dy + j) % 16, k)
    if near != ALL:
        for y in range(16):
            for x in range(16):
                d, side = far(x, y, near, 7)
                k = RIM[(x if side in ('n', 's') else y if side in ('w', 'e') else x + y) % 16] * 1.4
                if d < k:
                    c.dot(x, y, 0)
                elif d < k + 1:
                    c.dot(x, y, 'D' if side[:1] == 's' or side[-1:] == 'e' else 'L')
    first = KINDS[kind][1]
    for n, (hx, hy) in enumerate(HEADS[which]):
        if far(hx + 2, hy + 2, near, 7)[0] < 3:
            continue
        for j, row in enumerate(SIDE if n % 2 else HEAD):
            for i, k in enumerate(row):
                if k != ' ':
                    c.px[hy + j, hx + i] = first + 'abc'.index(k) if k != 'K' else (6 if kind == 'y' else 4 if kind != 'a' else 5)
    return c


def flowers(c):
    def step(s):
        a = s.letters.get(c)
        if not a or 'flowers, walked' not in a.get('name', '') or 'bloom' not in s.banks:
            return False
        else:
            one = lambda near, which=0: s.ground_tile([Layer(flower_bed(c, near, which), 'bloom')], 2)
            a.pop('fill', None)
            a.update({'blob': [one(n, k % 3) for k, n in enumerate(n for row in BLOB for n in row)], 'inner': {k: one(v, 1) for k, v in INNER.items()},
                      'thin': {'h': [one(v) for v in THIN_H], 'v': [one(v, 1) for v in THIN_V], 'one': one(0)}, 'loose': [one(ALL, 1), one(ALL, 2)]})
            a['blob'][4] = one(ALL, 0)
    step.__name__ = 'flowers ' + c
    return step


def woods(s):
    from plants import two_trees
    return two_trees(s) if 'T' in s.letters else False


def runs(s):
    """which ground goes on under which edge"""
    a = {c: r for c, r in s.letters.items() if 'stairs' not in r.get('name', '') and 'inside #' not in r.get('name', '')}
    grounds = [c for c in LOW if c in a and 'blob' in a[c] and not a[c].get('solid') and not a[c].get('level')]
    grounds += [c for c in 'yiza#r' if c in a and 'blob' in a[c] and not a[c].get('level') and not a[c].get('solid')]
    for n, c in enumerate(grounds):
        have = a[c].get('joins', '')
        drop = '' if c in 'sb' else ''.join(d for d in grounds[:n] if d in have)
        more = ''.join(d for d in grounds[n + 1:] if d not in have) + ''.join(d for d in 'CS/km' if d in a and d not in grounds and d not in have)
        a[c]['joins'] = ''.join(d for d in have if d not in drop) + more


def shallows_wide(s):
    return shallows(s, False)


STEPS = (track, (shallows, shallows_wide), flowers('y'), flowers('i'), flowers('z'), flowers('a'), woods, lip, calm)     # of a pair the second, when there is no room for the first


FREES = {'track': 'd', 'shallows': '~', 'shallows_wide': '~', 'woods': 'T'}         # the letter whose old tiles a step draws anew
STATE = ('worst', 'pieces', 'seen', 'free', 'meta', 'attr', 'known', 'letters', 'things', 'table', 'grounds', 'kerbs')


def tried(s, step):
    """one step, or none of it when the set has no room for it; what it draws anew is taken away first, to make the room"""
    kept = copy.deepcopy({k: getattr(s, k) for k in STATE})
    c = FREES.get(step.__name__, step.__name__[-1] if step.__name__.startswith('flowers') else None)
    if c in s.letters:
        rule = s.letters[c]
        s.letters = {**s.letters, c: {k: [v[4]] * 9 if k == 'blob' else v for k, v in rule.items() if k not in ('inner', 'thin', 'trees', 'loose')}}
        compact(s)
    try:
        drawn = step(s)
        full = False
    except TooMuch:
        drawn, full = True, True
    if drawn is not False and not full:
        compact(s)
        if len(s.meta) <= 512:
            return True
    for k, v in kept.items():
        setattr(s, k, v)
    return drawn is False


def finish(s):
    """returns the names of the steps there was no room for; a set with little room says in `skip` which it can do without,
    and one under the sky that has neither sea nor rock says so in `outside`"""
    left = []
    if s.table.get('primary') or 'same' in s.table or 'w' not in s.letters and 'C' not in s.letters and not getattr(s, 'outside', False):
        compact(s)
        return left
    for step in STEPS:
        pair = step if isinstance(step, tuple) else (step,)
        if pair[0].__name__ in getattr(s, 'skip', ()):
            continue
        if not any(tried(s, one) for one in pair):
            left.append(pair[-1].__name__)
    runs(s)
    if len(s.meta) > 400:
        s.alias = one_stamp(s)
    compact(s)
    return left
