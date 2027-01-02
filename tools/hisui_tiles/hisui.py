"""HISUI's common ground: the palettes of its five lands, and everything one walks on or runs into: lawn, leaning tall grass, earth, mud,
sand, stone, moss; cliffs, stairs, ledges, the face with hand-holds; river, lake and sea.

    s = hisui.Hisui('gTileset_HisuiSomething', hisui.FIELD, {'house': [15 colours], ..}, general)      # the common palettes come first
    hisui.country(s)                                                  # . , f d T p C X m S v < >
    hisui.ground(s, 'b', 'sand'); hisui.meet(s, 'd', 'b')             # one more ground, and a worn edge between two of them

A theme only changes colours; the drawings and the order of the colours stay the same, so the lands come out of one hand.
Every ground's rim is clear outside, so it lies on any other ground without a new piece: thirteen metatiles for each pair.
"""
import math

import numpy as np

import gamedata
from build import COVERED, DOOR, Layer, Set, TooMuch
import hisui_rock as rockface
from canvas import Canvas
from grounds import BLOB, E, INNER, N, S, THIN_H, THIN_V, W

# ---- the palettes. The order never changes ------------------------------------------------------------------------------------------------

# 1-4 leaves, light to deep; 5-8 bark and the earth of a bank (light, grey, brown, outline); 9-11 flowers: white, yellow, pink; 12-15 the lawn
LEAF = {' ': 0, 'l': 1, 'L': 2, 'd': 3, 'D': 4, 'o': 5, 'e': 6, 'b': 7, 'K': 8, '*': 9, 'y': 10, 'p': 11, 'a': 12, 'g': 13, 'G': 14, 'E': 15}
# 1-5 a second stone, pale to deep (slabs, carving, boulders); 6-7 moss; 8 outline; 9-14 the land's own rock, light to deep; 15 the dark of a hole
ROCK = {' ': 0, '*': 1, 's': 2, 't': 3, 'u': 4, 'v': 5, 'm': 6, 'M': 7, 'K': 8, 'a': 9, 'b': 10, 'c': 11, 'd': 12, 'e': 13, 'f': 14, 'x': 15}
# 1-4 trodden earth, light to deep; 5-8 a wet or dark ground: mud, ploughed field, ash; 9-12 a dry one: gold grass, straw, clay; 13-15 stone lids
WAY = {' ': 0, 'a': 1, 'b': 2, 'c': 3, 'd': 4, 'm': 5, 'M': 6, 'n': 7, 'N': 8, 'y': 9, 'Y': 10, 'o': 11, 'O': 12, 's': 13, 'S': 14, 'T': 15}
# General's palette 4 in our colours (its own water tiles are shown in it, so they move by themselves): 13 and 14 open water, 12 its glint,
# 6 and 11 the shallows, 1 and 2 foam, 7 to 10 shade, 15 lawn
SEA = {' ': 0, '*': 1, 'w': 2, 'q': 3, 'r': 4, 'R': 5, 'S': 6, 'k': 7, 'h': 8, 'B': 9, 'C': 10, 's': 11, 'g': 12, 'a': 13, 'A': 14, 'L': 15}
# things people made, and fire: 1 outline; 2-4 wood; 5-8 canvas, white to grey; 9-10 the blue cloth; 11 red; 12 straw; 13-15 flame, and nothing else
KIT = {' ': 0, 'K': 1, 't': 2, 'T': 3, 'u': 4, '*': 5, 'w': 6, 'v': 7, 'V': 8, 'c': 9, 'C': 10, 'r': 11, 'y': 12, '1': 13, '2': 14, '3': 15}
# a beach: 1 foam, 2 thin water, 3 wet sand, 4 outline, 5-7 driftwood, 8-10 shells and weed, 11-14 sand light to deep, 15 pebble
SAND = {' ': 0, '*': 1, 'a': 2, 'q': 3, 'K': 4, 't': 5, 'T': 6, 'u': 7, 'p': 8, 'g': 9, 'G': 10, 'l': 11, 's': 12, 'S': 13, 'd': 14, 'k': 15}
LETTERS = {'leaf': LEAF, 'rock': ROCK, 'way': WAY, 'sea': SEA, 'kit': KIT, 'sand': SAND}
ORDER = 'leaf', 'rock', 'way', 'sea', 'kit', 'sand'

BARK = 'd8b890 948474 80583a 382c2c'
KIT_COLOURS = '34282a b88a5c 8a5f40 5a3c30 fffaf0 e4dccc bcb4a8 8c8684 4c78b4 2c4a80 c04c3c e0c078 fff8b8 fcc048 ee6c2c'
SAND_COLOURS = 'ffffff d4f4f0 d0b48c 4c3c38 c8a47c 98704c 684834 f4b8a8 88a070 54704c fcf4dc f0e2bc dcc798 bfa577 a49c94'


def land(lawn, leaves, rock, way, water, stone='f4f0e6 dcd6ca bcb6ac 94908a 6c6a6a', flowers='ffffff f8e070 f0a0c0', moss='a8b860 74883c', hole='1e1a24', line='3a3034',
         sand=SAND_COLOURS, bark=BARK, kit=KIT_COLOURS):
    """A land's colours in the banks' order. lawn: light, plain, dark, deep; leaves and rock: light to deep; way: earth 4, wet ground 4, dry
    ground 4, lids 3; water: glint, light, plain, deep, shallow, its shade"""
    split = str.split
    glint, light, plain, deep, low, lower = split(water)
    return {'leaf': split(leaves) + split(bark) + split(flowers) + split(lawn), 'rock': split(stone) + split(moss) + [line] + split(rock) + [hole], 'way': split(way),
            'sea': ['ffffff', 'e4f8f8', low, lower, deep, low, deep, plain, deep, deep, glint, glint, light, plain, split(lawn)[1]], 'kit': split(kit), 'sand': split(sand)}


def but(theme, **colours):
    """a land with some colours of its own: but(FIELD, rock={9: 'e4e4e2'}), by number"""
    return {b: [colours.get(b, {}).get(i, c) for i, c in enumerate(cs, 1)] for b, cs in theme.items()}


EARTH = 'ecd29c d8b67c b48e5c 88684a'
FIELD = land('c8e07c a8cc62 82b050 5c8c48', 'c4e070 88b84c 548840 305a38', 'f6eed4 e2d5ae c4b286 9c8864 766450 54463c',
             EARTH + ' a07c58 7e5e48 604638 463430 f0dc8c dcc068 b89448 8a6c3c dcd8cc b8b4a8 88847c', 'c0ecf4 6cb4dc 5ca4d4 4080b0 9cdcec 80c8e0')
MIRE = land('cc9c74 b07e5c 8a5c4a 64443c', 'dcb45c a47c3c 6c6034 40402c', 'ece4c8 d4c8a4 b4a47e 8e7e60 6a5e4c 4a4038',
            'b09c88 94806e 766454 564840 7c6c60 62544c 4a3e3a 342c2c d8b464 c0943c 987034 6c502c e0dcd4 bcb8b0 8c8882', 'b8c8cc 7c98a4 607c8c 485f70 90a8ac 7a949c',
            flowers='ffffff f0d060 e07858', moss='98a050 646c34')
COAST = land('d0dca4 b4c884 90a868 6a8450', 'b0cc74 74a054 447448 284c3c', 'faf2dc e8dcbc ccba94 a4906e 7c6a54 584a40',
             'f0dcac dcc088 b89868 8c7050 a08868 7e6a54 605044 443834 f0e0a0 dcc47c b49858 8a7044 dcd8d0 b4b0aa 84807c', 'c4f4f0 44acc2 34a0bc 247894 8ce4dc 6cd0d0')
SHORE = but(COAST, leaf={12: 'd0e494', 13: 'b0cc74', 14: '8cac58', 15: '64884c'}, rock=dict(zip(range(9, 15), 'e4e4e2 cacac8 a8a8aa 828488 62646c 464852'.split())), way=dict(zip(range(1, 5), EARTH.split())))         # grey cliffs, the village's earth
HIGH = land('bccc98 9cb078 748c5c 506848', 'acc068 6c9050 44644a 2a4038', 'e0d8e4 c4bacc a198b0 7c748e 5c5670 403c50',
            'dcc4a4 c4a684 9c8068 74604f 8c7c80 706268 544a52 3c343c dcbc7c c09450 98703c 6c5030 e4e0e0 bcb8bc 8c888e', 'c8dcf0 80a8d4 6890c0 4c6c98 a0c4e0 88acd0',
            flowers='ffffff f0dc78 b48cd8', moss='9ca068 6c7048')
ICE = land('ffffff f0f5fd dae5f6 9cb2d8', 'ecf4fc 6c9c90 3c6c68 20443e', 'fcfeff dce6f4 b4c2da 8896b6 66728f 48526c',
           'dce2ee c4cee2 a0aeca 7888a8 a8bcd4 88a0c0 6880a4 4c6084 f4f8fe dce8f8 b4c8e4 88a0c8 e0e4ec b0b8c8 7c8498', 'dcf4f8 7cb8d0 5ca0c0 40789c a4dce4 88c8d8',
           flowers='ffffff f8e8a0 a0d0f0', moss='f8fcff c8d8ec', sand='ffffff d4ecf4 98a0b4 2c2a38 a8a0a0 7c7480 545060 c8d4e4 88a0a0 546c70 e4e8f0 ccd4e0 b0bacc 8c98b0 707c94', bark='c4bcb8 8c868c 605660 2c2a38')
LANDS = {'field': FIELD, 'mire': MIRE, 'coast': COAST, 'shore': SHORE, 'high': HIGH, 'ice': ICE}


class Hisui(Set):
    """A set of HISUI: the common palettes first, always in the same places (`without` leaves out some of the last), then its own, ten in all"""

    wet_things = False              # whether things that stand `on` the plan's ground may stand in water too
    feet = 'd'                      # the grounds whose rims a roof or a crown may hang over
    shown = None                    # the letters of the grounds things are shown on first, in this order; the others follow while there are metatiles

    def __init__(self, name, theme, own, general, without=()):
        super().__init__(name, {**{b: theme[b] for b in ORDER if b not in without}, **own}, general)
        self.theme, self.noted, self.noting, self.edges = theme, {}, False, {}
        self.feet_on = ()                    # [(a thing's tile, a rim of a ground)]: small things that plans put on a rim, which else would bring a square of lawn
        self.grounds = {'lawn': [self.piece(LAWN_ART.px[y:y + 8, x:x + 8], 'leaf') for y in (0, 8) for x in (0, 8)]}

    def thing(self, name, layers, over=1, open_=(), door=None, grounds=('lawn',), on=True, **more):
        """as the builder's; it stands `on` the plan's own ground, and `fit` shows it on the sheet's other grounds"""
        self.room(layers)
        self.noting = bool(on)
        out = super().thing(name, layers, over, open_, door, grounds, on, **more)
        self.noting = False
        return out

    def room(self, layers):
        """before a thing is drawn: where the sheet has no room for its pieces, the most alike of the others become one, as few as will do"""
        new = {min(q.tobytes() for q in (p, p[:, ::-1], p[::-1], p[::-1, ::-1])) for l in layers for y in range(0, l.canvas.h, 8) for x in range(0, l.canvas.w, 8)
               for p in [l.canvas.px[y:y + 8, x:x + 8]] if not any(q.tobytes() in self.seen for q in (p, p[:, ::-1], p[::-1], p[::-1, ::-1]))}
        for most in (3, 4, 5, 6, 7, 8, 10, 12, 15, 20, 26, 32):
            if 512 - len(self.pieces) + len(self.free) >= len(new):
                break
            self.squeeze(most)

    def ground_at(self, name, x, road):
        return self.grounds[name]

    def cell(self, layers, x, y, ground=None, over=False, behaviour=0):
        i = super().cell(layers, x, y, ground, over, behaviour)
        if self.noting and i is not None and ground and any(a == b for a, b in zip(self.meta[i - 512][:4], ground)):
            self.noted.setdefault((id(layers[0].canvas), x, y, over, behaviour), (layers, i, tuple(ground)))
        return i

    def fitted(self, name, layers, grounds=None, walk=(), over=(), door=None, behaviour=None, high=None, on=1, note=None):
        """A stamp whose cells stand on different grounds, or are walked on in part. `grounds(x, y)`: a ground's name (None: the lawn); `walk`:
        open cells; `over`: drawn over the player; `high`: {(x, y): elevation}, 15 on a bridge"""
        self.room(layers)
        w, h = layers[0].canvas.w // 16, layers[0].canvas.h // 16
        before, m, behaviour = len(self.pieces), len(self.meta), behaviour or {}
        at = grounds or (lambda x, y: 'lawn')
        self.noting = bool(on)
        drawn = lambda x, y: any(q.canvas.px[y * 16:y * 16 + 16, x * 16:x * 16 + 16].any() for q in layers)
        ids = [[self.cell(layers, x, y, self.grounds[at(x, y) or 'lawn'], (x, y) in over, DOOR if door == (x, y) else behaviour.get((x, y), 0)) if drawn(x, y) else None
                for x in range(w)] for y in range(h)]
        self.noting = False
        t = {'ids': ids, 'solid': [[0 if i is None or (x, y) in walk or (x, y) in over else 1 for x, i in enumerate(r)] for y, r in enumerate(ids)],
             'over': [[1 if (x, y) in over and i is not None else 0 for x, i in enumerate(r)] for y, r in enumerate(ids)]}
        if high:
            t['elevation'] = [[high.get((x, y)) for x in range(w)] for y in range(h)]
        for key, v in (('door', list(door) if door else None), ('on', on), ('note', note)):
            if v:
                t[key] = v
        self.things[name] = t
        self.used[name] = '%d/%d' % (len(self.pieces) - before, len(self.meta) - m)
        return self

    def squeeze(self, most=1):
        """pieces that differ by about `most` pixels, or by more of them the nearer the colours are, become one, and their numbers are free again; only a
        sheet that is nearly full asks for it. Of two alike the one that is used more often stays"""
        shown, look, uses = {}, {}, [0] * len(self.pieces)
        for m in self.meta:
            for w in m:
                if w & 1023 > 512:
                    uses[(w & 1023) - 512] += 1
                if w & 1023 > 512:
                    shown.setdefault((w & 1023) - 512, set()).add(w >> 12)
        for b, k in self.banks.items():
            look[k] = np.array([[0, 0, 0]] + [[int(q[i:i + 2], 16) for i in (0, 2, 4)] for q in self.colours[b]] + [[0] * 3] * (15 - len(self.colours[b])), int)

        def near(a, b, j):
            for k in shown.get(j, ()):
                if k in look:
                    far = abs(look[k][a] - look[k][b]).sum(-1)
                    if far.max() >= 150 or far.sum() > most * 105:
                        return False
            return True
        px = np.array(self.pieces)
        views, new = [(0, px), (0x400, px[:, :, ::-1]), (0x800, px[:, ::-1]), (0xC00, px[:, ::-1, ::-1])], {}
        free, stay = set(self.free), set()
        for i in sorted(range(1, len(px)), key=lambda i: -uses[i]):
            if i in new or i in free:
                continue
            stay.add(i)
            for flip, v in views:
                for j in np.where(((v != px[i]).sum((1, 2)) <= most * 4) & ((v == 0) == (px[i] == 0)).all((1, 2)))[0]:
                    j = int(j)
                    if j and j not in free and j not in stay and near(v[j], px[i], j):
                        new.setdefault(j, (i, flip))

        def word(t):
            i = (t & 1023) - 512
            return t & 0xF000 | (t & 0xC00) ^ new[i][1] | 512 + new[i][0] if i in new else t
        for m in [*self.meta, *(g for g in self.grounds.values() if isinstance(g, list))]:
            m[:] = [word(t) for t in m]
        self.noted = {k: (v[0], v[1], tuple(word(t) for t in v[2])) for k, v in self.noted.items()}
        self.known = {tuple(m) + (a,): i for i, (m, a) in reversed(list(enumerate(zip(self.meta, self.attr))))}
        self.seen = {k: i for k, i in self.seen.items() if i not in new}
        self.free = sorted(set(self.free) | set(new))

    def piece(self, px, bank):
        word = super().piece(px, bank)
        if len(self.pieces) > 512:                                   # a higher number would show another piece, flipped
            raise TooMuch('%s: more than 512 pieces; s.squeeze(2) after the big things frees some' % self.name)
        return word

    def pack(self):
        """the last pieces take the numbers that are free"""
        moved, free = {}, sorted(self.free)
        while free:
            last = len(self.pieces) - 1
            if last in free:
                free.remove(last)
            else:
                moved[last] = free.pop(0)
                self.pieces[moved[last]] = self.pieces[last]
            self.pieces.pop()
        self.free = []
        word = lambda t: t & 0xFC00 | 512 + moved[(t & 1023) - 512] if (t & 1023) - 512 in moved else t
        for m in [*self.meta, *(g for g in self.grounds.values() if isinstance(g, list))]:
            m[:] = [word(t) for t in m]
        self.noted = {k: (v[0], v[1], tuple(word(t) for t in v[2])) for k, v in self.noted.items()}
        self.known = {tuple(m) + (a,): i for i, (m, a) in reversed(list(enumerate(zip(self.meta, self.attr))))}
        self.seen = {p.tobytes(): i for i, p in enumerate(self.pieces) if i}

    def fit(self):
        """The same picture on every ground of the sheet, tile by tile, for the kit to choose from (`fits`): a prop never brings a square of lawn
        onto sand. It costs metatiles, no pieces, and stops when they run out. A ground's rarer tiles all give its plain one, which costs nothing."""
        middles, rims, inside, same = [], [], {}, {}
        order = [*(self.shown or ''), *(c for c in self.letters if c not in (self.shown or ''))]
        for c in order:
            r = self.letters[c]
            if 'blob' in r:
                for i in (*r['blob'], *(j for a in r.get('against', {}).values() for j in a['blob'])):
                    inside[i] = self.meta[r['blob'][4] - 512][:4]
            if r.get('solid') or r.get('level') == 1 and not self.wet_things:
                continue
            plain, *more = [r['blob'][4], *r.get('rare', ())] if 'blob' in r else [*r.get('fill', ()), *r.get('loose', ())] or [0]
            same[plain] = [*same.get(plain, ()), *more]
            middles.append(plain)
            if 'blob' in r and c in self.feet:
                rims += [i for k, i in enumerate(r['blob']) if k != 4]
        middles = [i for i in dict.fromkeys(middles) if i >= 512 and all(self.meta[i - 512][:4])]
        rims = [i for i in dict.fromkeys(rims) if i >= 512]
        groups, on = {k: [v[1]] for k, v in self.noted.items()}, {k: {} for k in self.noted}
        rest = 512 - len(self.feet_on)                            # room for the things whose feet stand on a rim in a plan: see `feet_on`
        small = sorted(self.noted, key=lambda k: self.noted[k][0][0].canvas.px.size)
        firsts = {v[1]: k for k, v in self.noted.items()}
        asked = [(i, True, [firsts[t]], 512) for t, i in self.feet_on if t in firsts]
        for tiles in ([(i, False, small, rest) for i in middles], [(i, True, small, rest) for i in rims], asked):
            for i, rim_, things, most in tiles:
                lower, upper = tuple(self.meta[i - 512][:4]), self.meta[i - 512][4:]
                for k in things:
                    _, first, had = self.noted[k]
                    if lower == had:                                  # flowers and rarer lawns: the thing stands on the plain lawn there
                        on[k][str(i)] = first
                        continue
                    if rim_ and not k[3] and tiles is not asked:                                # only a crown or a beam stands over a rim; feet stand on plain ground
                        continue
                    low, up = self.meta[first - 512][:4], self.meta[first - 512][4:]
                    bare = [a == b for a, b in zip(low, had)]
                    a = [(w if b and u else g) if see else o for g, w, u, see, o, b in zip(lower, inside.get(i, lower), upper, bare, low, up)]
                    b = [q or (g if see else 0) for g, see, q in zip(upper, bare, up)]
                    attr = self.attr[first - 512] | (COVERED if any(b) and not k[3] else 0)
                    if len(self.meta) >= most and (*a, *b, attr) not in self.known:       # full: only what the sheet has already
                        continue
                    n = self.metatile(a, b, attr)
                    if n not in groups[k]:
                        groups[k].append(n)
                    on[k][str(i)] = n
        for i, more in same.items():
            for k in small:
                for j in more if str(i) in on[k] else ():
                    on[k].setdefault(str(j), on[k][str(i)])
        self.table['fits'] = [{'tiles': g, 'on': on[k]} for k, g in groups.items() if len(g) > 1]


# ---- a rim that is worn: every tile is put together from quarters, and left and right share theirs ---------------------------------------

WAVES = (1, 1, 2, 3, 3, 2, 1, 1, 1, 2, 2, 1, 0, 0, 0, 1), (1, 0, 0, 1, 2, 2, 1, 1, 1, 2, 3, 3, 2, 1, 1, 1)          # along a rim from left to right; from top to bottom


def rim(x, y, near, r=8, waves=WAVES, hook=2.3):
    """How far the pixel is from its ground's own ragged edge, less than 0 outside, and the side: n s w (east is west in a mirror), nw sw the outer
    corners, in is the inner ones; (99, '') in a quarter without an edge"""
    qx, qy = x > 7, y > 7
    a, b = 15 - x if qx else x, 15 - y if qy else y
    across, down = not near & (E if qx else W), not near & (S if qy else N)
    up = 's' if qy else 'n'
    if across and down:
        d = r - math.hypot(r - a - .5, r - b - .5) if a < r and b < r else 99
        return math.floor(min(d, a + .5, b + .5) - 1), up + 'w'
    if down:
        return b - waves[0][x], up
    if across:
        return a - waves[1][y], 'w'
    if not near & ((32 if qy else 16) if qx else 64 if qy else 128):
        return math.floor(math.hypot(a + .5, b + .5) - hook), 'i' + up
    return 99, ''


def tile(near, colour, letters):
    c = Canvas(16, 16, letters)
    for y in range(16):
        for x in range(16):
            v = colour(x, y, near)
            if v is not None:
                c.dot(x, y, v)
    return c


def worn_edge(plain, flat, far='', side='', near_='', r=8, waves=WAVES):
    """A ground's colour(x, y, near): `plain(x, y)` its plain tile, `flat` the ink of the quarters at a rim; `far`, `side`, `near_`: inks of the first
    pixels in from the north rim, the left and right, the south"""
    def colour(x, y, near):
        d, at = rim(x, y, near, r, waves)
        if d < 0:
            return None
        if not at:
            return plain(x, y)
        inks = far if at in ('n', 'nw') else near_ if at in ('s', 'sw') else side
        return inks[d] if d < len(inks) else flat
    return colour


def dots(flat, marks):
    """a plain tile from its ink and small drawings on it: (x, y, rows)"""
    at = {((x + i) % 16, (y + j) % 16): c for x, y, rows in marks for j, row in enumerate(rows) for i, c in enumerate(row) if c != ' '}
    return lambda x, y: at.get((x, y), flat)


# ---- the lawn and what grows as one with it ----------------------------------------------------------------------------------------------

BLADE = [['a  G', 'ga G', ' GaG'], ['G a', 'Ga ', 'G  '], ['a G', ' aG'], [' a G ', 'G aG ', ' G G '], ['GG']]
LAWNS = (((1, 1, BLADE[0]), (9, 3, BLADE[2]), (4, 8, BLADE[2]), (12, 9, BLADE[1]), (6, 13, BLADE[2]), (0, 11, BLADE[4])),
         ((2, 4, BLADE[3]), (10, 1, BLADE[1]), (9, 9, BLADE[3]), (3, 11, BLADE[0]), (13, 6, BLADE[4]), (7, 6, BLADE[4])),
         ((3, 2, BLADE[2]), (11, 5, BLADE[0]), (2, 9, BLADE[1]), (8, 12, BLADE[3]), (13, 13, BLADE[4]), (7, 7, ['** ', '*y*', ' * ']), (4, 6, ['G '])))


def lawn_tile(kind=0):
    plain = dots('g', LAWNS[kind])
    return tile(255, lambda x, y, n: plain(x, y), LEAF)


LAWN_ART = lawn_tile(0)


TUFT = (['     l  ', ' l  Ll l', ' Ll Ll L', ' dL LdLL', '  LdLdLd', ' DdLdLdD', '  DdDdD ', '   DDD  '],
        ['   l    ', '   Ll  l', 'l  LL Ll', 'Ll dL Ld', ' LdLdLd ', ' dLdLdDD', '  DdDdD ', '   DDD  '])


def lean(kind=0):
    """HISUI's tall grass: clumps of broad blades that all lean with the wind, to the right, dark at the foot; one in eight bears a pale plume. The clumps stand
    like bricks and run on from tile to tile, so a field is one body and shows no rows; only its rim is ragged. Two tiles"""
    c = Canvas(16, 16, LEAF)
    for y in range(16):
        for x in range(16):
            if not (y == 0 and x % 3 != 1 or y == 15 and x % 4 == 2 or x in (0, 15) and y % 5 in (1, 2)):
                c.dot(x, y, 'd')
    for n, (x, y) in enumerate(((0, 0), (8, -4), (0, 8), (8, 4), (8, 12)) if not kind else ((1, 0), (9, 4), (1, 8), (9, -4), (9, 12))):
        c.art(x, y, TUFT[(n + kind) % 2])
    return c.art(3, 0, ['   yy', '  yy*', ' yy  ']) if kind else c


def dune(kind=0):
    """tufts of dune grass by themselves, for sand, stone and snow: fewer blades, the ground between them"""
    c = Canvas(16, 16, LEAF)
    for cx, foot, wide in (((4, 7, 3), (12, 10, 3), (6, 15, 3)), ((11, 6, 3), (3, 10, 3), (10, 15, 3)))[kind]:
        for i in range(-wide, wide + 1):
            for v in range(7 - abs(i)):
                c.dot(round(cx + i * .6 + (i + 1.6) * v * v / 20), foot - v, 'D' if v == 0 else 'd' if v < 3 and i % 2 else 'L' if v < 4 else 'l')
    return c


def grass(s, c=',', name='tall grass', ground='lawn', look=lean, behaviour=2):
    """tall grass on any ground: two pictures by turns"""
    s.letters[c] = {'name': name, 'fill': [s.ground_tile([Layer(look(k), 'leaf')], behaviour, ground) for k in (0, 1)]}


BLOOM = [' ** ', '*yy*', '*yy*', ' ** ']
BELL = [' * ', '*y*', ' * ']


def flowers(s, c='f', ink='*', heart='y', name='flowers', ground='lawn'):
    """three tiles of small flowers in one colour of the leaf bank"""
    out = []
    for places in ((1, 2), (10, 4), (5, 10)), ((3, 4), (11, 10), (1, 11)), ((6, 3), (12, 6), (3, 10), (10, 11)):
        p = Canvas(16, 16, LEAF)
        for n, (x, y) in enumerate(places):
            p.dot(x - 1, y + 4, 'G').dot(x, y + 3, 'd').dot(x + 1, y + 4, 'd').dot(x + 2, y + 4, 'G').dot(x + 3, y + 3, 'd').dot(x + 4, y + 3, 'G')
            p.art(x, y, BLOOM if n % 2 == 0 else BELL, {'*': ink, 'y': heart})
        out.append(s.ground_tile([Layer(p, 'leaf')], 0, ground))
    s.letters[c] = {'name': name, 'fill': out}


# ---- the grounds one walks on ------------------------------------------------------------------------------------------------------------

GROUNDS = {
    # name: (what a plan reads, bank, plain ink, marks of the plain tile, inks in from the rim: north, sides, south, behaviour, more plain tiles)
    'earth': ('trodden earth', 'way', 'a', ((3, 3, ['bb  ', ' bbb']), (11, 8, ['bbb', '  b']), (6, 12, ['bb']), (13, 1, ['b'])), 'dcbb', 'cbb', 'cb', 0,
              (((3, 4, ['ab ', 'bcc']), (10, 9, ['bb', 'cd']), (12, 3, ['b'])), ((1, 5, ['bbbb  bbb  ', '    bb   bbb']), (2, 10, ['bbb  bbbb ', '   bb    bb'])))),
    'mud': ('mud', 'way', 'M', ((2, 3, ['nnn  ', '  nn ']), (10, 6, ['mm  ', ' mmm']), (5, 11, [' nnnn', 'nn   ']), (13, 13, ['m'])), 'Nnn', 'Nn', 'nm', 0,
            (((3, 4, [' nnnn ', 'nmmmmn', 'nMmmMn', ' nnnn ']), (11, 11, ['nn', 'mm'])),)),
    'field': ('ploughed field', 'way', 'M', (), 'Nn', 'n', 'nm', 0, ()),
    'gold': ('gold grass', 'way', 'Y', ((1, 2, ['y  o', 'Yy o', ' oyo']), (9, 4, ['y o', ' yo']), (4, 9, ['o y', 'oy ', 'o  ']), (11, 11, [' y o ', 'o yo ', ' o o ']), (7, 14, ['oo'])), 'Ooo', 'oo', 'oy', 0,
             (((2, 3, ['y  o', 'Yy o', ' oyo']), (10, 2, ['o y', 'oy ', 'o  ']), (5, 10, [' y o ', 'o yo ', ' o o '])),)),
    'sand': ('sand', 'sand', 's', ((3, 2, ['ll  ', ' lll']), (11, 6, ['SS']), (5, 10, [' SSS', 'S   ']), (12, 13, ['ll'])), 'dS', 'S', 'Sl', 0x21,
             (((4, 5, ['pp', 'SS']), (10, 11, ['ll'])), ((1, 4, ['  SSSS   SSS ', 'SS    SSS   S']), (2, 10, [' SSS   SSSS ', 'S   SSS     '])))),
    'wet': ('wet sand', 'sand', 'S', ((1, 2, ['  ddddd   ', 'dd     ddd']), (8, 6, [' lll  ', 'l   ll']), (0, 10, ['   dddddd   ', 'ddd      ddd']), (10, 14, [' ll'])), 'qdd', 'dd', 'dd', 0x21,
            (((3, 3, [' aaaa  ', 'aa*aaaa', ' aaaaa ']), (9, 11, ['aaa ', ' aaa'])), ((4, 4, ['gg  ', ' Gg ', 'g Gg']), (10, 10, ['ll'])))),
    'floor': ('rock floor', 'rock', 'b', ((2, 3, ['cccc ', '    c']), (10, 2, ['aa']), (9, 9, ['c   ', ' ccc']), (3, 12, ['aaa']), (13, 13, ['cc'])), 'ed', 'd', 'da', 0,
              (((2, 5, ['c    ', ' cc  ', '   dd', '  c  ']), (11, 11, ['ac', 'cd'])), ((4, 4, ['ab ', 'cdd']), (9, 9, ['aab', 'cbd', ' dd'])))),
    'moss': ('moss', 'rock', 'm', ((2, 2, ['MM ', ' M']), (9, 5, ['M', 'MM']), (4, 10, [' MM', 'M  ']), (12, 12, ['MM'])), 'MM', 'M', 'M', 0, ()),
    'snow': ('snow', 'rock', '*', ((2, 4, ['sss  ', '  sss']), (11, 9, ['ss']), (5, 13, ['sss']), (12, 2, ['ss'])), 'uts', 'ts', 'us', 0x25, (((4, 5, ['sst ', ' s  ']), (10, 12, ['ss'])),)),
    'slabs': ('stone slabs', 'rock', 's', (), 'vu', 'u', 'u', 0, ()),
}
FLAGS = ['sssssssstsssssss', 's*****ssts****ss', 's*ssssssts*sssss', 'sssssssstsssssst', 'ssssssssttttttts', 'tssssssttssssssu', 'uttttttss****sss', '*****sts*sssssss',
         '*ssssstsssssssss', 'sssssstsssssssst', 'sssssstsssssssst', 'sssssstttttttttu', 'tttttts*****stss', 'ss***ts*sssssts*', '*ssssstsssssst*s', 'ssssssttttttttss']
FURROW = 'nMmN'


def body(name):
    _, _, flat, marks, *_ = GROUNDS[name]
    if name == 'field':
        return lambda x, y: 'M' if (x * 5 + y * 3) % 17 == 0 else FURROW[y % 4]
    if name == 'slabs':
        return lambda x, y: FLAGS[y][x]
    return dots(flat, marks)


def around(one):
    """a blob letter's tiles from one(near)"""
    return {'blob': [one(n) for row in BLOB for n in row], 'inner': {k: one(v) for k, v in INNER.items()}, 'thin': {'h': [one(v) for v in THIN_H], 'v': [one(v) for v in THIN_V], 'one': one(0)}}


def ground(s, c, name, call=None, on='lawn', joins='', behaviour=None, more=True, r=8):
    """One of GROUNDS as the letter `c`, lying `on` another; its name for things is `name`. `more` adds one or two worn tiles for one place in
    eleven. meet() draws its edge towards the other grounds."""
    said, bank, flat, _, far, side, near_, b, others = GROUNDS[name]
    behaviour = b if behaviour is None else behaviour
    draw = worn_edge(body(name), flat, far, side, near_, r)
    s.edges[c] = lambda near, low: s.cell([Layer(tile(near, draw, LETTERS[bank]), bank)], 0, 0, low, False, behaviour)
    s.letters[c] = {'name': call or said, **around(lambda near: s.edges[c](near, s.grounds[on])), 'joins': joins + 'S'}
    if more and others:
        plain = lambda marks: tile(255, lambda x, y, n: dots(flat, marks)(x, y), LETTERS[bank])
        s.letters[c]['rare'] = [s.ground_tile([Layer(plain(m), bank)], behaviour, on) for m in others]
    s.grounds[name] = s.meta[s.letters[c]['blob'][4] - 512][:4]
    return s


def plain_words(s, c):
    r = s.letters[c]
    return s.meta[(r['blob'][4] if 'blob' in r else r['fill'][0]) - 512][:4]


def meet(s, c, others):
    """The ground `c` ends in its own worn edge where it meets each letter of `others`, too: its rim lies on that ground. The other ground then
    runs up to it without an edge. Thirteen metatiles each, no pieces."""
    for o in others:
        a = around(lambda near: s.edges[c](near, plain_words(s, o)))
        s.letters[c].setdefault('against', {})[o] = {'blob': a['blob'], 'inner': a['inner']}
        if 'blob' in s.letters[o]:
            s.letters[o]['joins'] = s.letters[o].get('joins', '') + c
    return s


# ---- cliffs ------------------------------------------------------------------------------------------------------------------------------

WALL_A, WALL_B, FOOT = rockface.WALL_A, rockface.WALL_B, rockface.FOOT


def wall_half(rows, over=False, turf=True):
    """16 x 8 of a wall; `over`: its upper end, where the ground on top hangs over it"""
    return rockface.half(rows, over, turf)


def rock_pieces(s, turf, faces, bank='rock'):
    """the pieces of a cliff, by name: lip a b foot back, two of each; at the west (0) and the east (1) side, four of each, the upper left first:
    'n' the corner to the far rim, 's' to the face, 't' 'j' the inner corners of rim and face, 'side'; 'end' and 'last' the end of a face, 8 x 8 above 8 x 8, and of its foot"""
    a, b, foot = faces
    put = lambda c: [s.piece(c.px[y:y + 8, x:x + 8], bank) for y in range(0, c.h, 8) for x in range(0, c.w, 8)]
    turned = lambda c, right: Canvas(c.w, c.h, ROCK).paste(c.mirror() if right else c, 0, 0)
    out = {'lip': put(rockface.half(a, True, turf)), 'a': put(rockface.half(a)), 'b': put(rockface.half(b)), 'foot': put(rockface.half(foot)), 'back': put(rockface.back())}
    out['side'] = [put(turned(rockface.side(r), r)) for r in (False, True)]
    for k in 'nstj':
        out[k] = [put(turned(rockface.corner(k, r, turf, (a, b, foot)), r)) for r in (False, True)]
    out['end'] = [[s.piece(rockface.end(rows, r).px, bank) for rows in (a, b)] for r in (False, True)]
    out['last'] = [s.piece(rockface.end(foot, r, True).px, bank) for r in (False, True)]
    return out


def cliff(s, c='C', top='lawn', holds='X', out='lawn', name='rock', against='', faces=None):
    """`c` a cliff whose top is the ground `top` right up to its edge, one row to four and more; `holds` the letter of the face with hand-holds,
    which goes into the same wall. `against`: letters of other grounds (water, sand ..) it stands on. `faces`: other stone for the wall, three
    times eight rows (upper, middle, foot). Some thirty-six pieces, seven more for the hand-holds"""
    turf = top in ('lawn', 'gold')
    up, floor = s.grounds[top], s.grounds[out]
    p = rock_pieces(s, turf, faces or (WALL_A, WALL_B, FOOT))
    lip, a, b, foot, back = (p[k] for k in ('lip', 'a', 'b', 'foot', 'back'))

    def cell(quarters, outside=None):
        """four of a piece, 0, or (a piece round which the outer ground shows,)"""
        cut = [isinstance(q, tuple) for q in quarters]
        words = [q[0] if o else q for q, o in zip(quarters, cut)]
        return s.metatile([(outside if o else up)[k] for k, o in enumerate(cut)], words, COVERED if any(words) else 0)

    def open_(q, *where):
        return [(w,) if k in where else w for k, w in enumerate(q)]

    def nine_of(o):
        (nw, ne), (w, e), (sw, se) = p['n'], p['side'], p['s']
        return [cell(open_(nw, 0, 2), o), cell([*back, 0, 0]), cell(open_(ne, 1, 3), o),
                cell(open_(w, 0, 2), o), cell([0] * 4), cell(open_(e, 1, 3), o),
                cell(open_(sw, 0, 2), o), cell([*lip, *foot]), cell(open_(se, 1, 3), o)]
    outer, inner = nine_of(floor), nine_of(up)
    tall = {'top': cell([*lip, *b]), 'middle': cell([*a, *b]), 'foot': cell([*a, *foot])}
    joint = {('b' if k == 'j' else k) + side: cell(p[k][n]) for k in 'tj' for n, side in enumerate('lr')}
    other = {o: nine_of(plain_words(s, o)) for o in against}
    s.letters[c] = {'name': name, 'solid': True, 'rock': {'flat': outer[4], 'outer': outer, 'inner': inner, 'joint': joint, 'tall': tall, 'against': other}}
    if holds:
        snow = float(sum(int(s.theme['leaf'][11][k:k + 2], 16) for k in (0, 2, 4))) > 600 if turf and getattr(s, 'theme', None) else False
        put = lambda half: [s.piece(half.px[:, x:x + 8], 'rock') for x in (0, 8)]
        h0, h1, h2, h3, head = (put(rockface.worn(*k, snow=snow)) for k in ((0,), (1,), (2,), (3,), (0, True, turf)))
        one, first = cell([*head, *h3]), cell([*head, *h1])
        sides = lambda nine: [*nine[:6], one, one, one]
        # the sides of a band of holds are the rock's own; where it is one step high, lip and foot meet
        s.letters[holds] = {'name': 'worn rock face with hand-holds', 'solid': True,
                            'rock': {'flat': outer[4], 'outer': sides(outer), 'inner': [*inner[:6], first, first, first], 'joint': joint,
                                     'tall': {'top': first, 'middle': cell([*h0, *h1]), 'foot': cell([*h0, *h2])}, 'against': {}}}
    return s


# ---- stairs and ledges -------------------------------------------------------------------------------------------------------------------

def tread(x, y, near):
    """broad steps between two cheeks of rough stone, four to a tile"""
    for open_, k, lit in ((not near & W, x, 1), (not near & E, 15 - x, 0)):
        if open_ and k < 4:
            return 'K' if k in (0, 3) else 'e' if y % 8 == (3 if lit else 6) else 'a' if k == 1 and lit else 'b' if lit or k == 2 else 'c'
    return ('a', 'b', 'd', 'f')[y % 4] if (x * 5 + y // 4 * 7) % 23 else 'c'


def stairs(s, c='S', name='stone stairs'):
    s.letters[c] = {'name': name, 'level': 0, **around(lambda near: s.cell([Layer(tile(near, tread, ROCK), 'rock')], 0, 0, None, False, 0))}
    del s.letters[c]['inner']


def flip(c):
    o = Canvas(c.w, c.h, c.letters)
    o.px[:] = c.px[:, ::-1]
    return o


def ledges(s, ground='lawn'):
    """`v < >`: the turf breaks off, a hand's breadth of earth and stone under it; one jumps down"""
    g = s.grounds[ground]
    down = Canvas(16, 16, LEAF)
    for x in range(16):
        n = (0, 0, 1, 1, 0, -1, -1, 0, 0, 1, 1, 1, 0, 0, -1, 0)[x]
        crack = x % 5 == 2
        down.dot(x, 5 + n, 'a').dot(x, 6 + n, 'G').rect(x, 7 + n, x, 12, 'K' if crack else 'b').dot(x, 7 + n, 'K').dot(x, 9 + n, 'e').dot(x, 13, 'K').dot(x, 14, 'E')
        if x % 5 == 3:
            down.dot(x, 9 + n, 'o').dot(x, 10 + n, 'e')
    end = down.copy()
    for y in range(16):
        end.rect(0, y, 2 + (y > 10) + (y > 12), y, 0)
    end.dot(3, 6, 'G').v_line(3, 7, 10, 'K').v_line(4, 11, 12, 'K')
    side = Canvas(16, 16, LEAF)                                        # the ground falls to the left
    for y in range(16):
        n = (0, 0, 1, 1, 0, 0, -1, 0, 0, 1, 1, 0, 0, -1, -1, 0)[y]
        side.dot(1 + n, y, 'E').dot(2 + n, y, 'K').rect(3 + n, y, 6 + n, y, 'b').dot(4 + n, y, 'e').dot(5 + n, y, 'o' if y % 5 == 3 else 'e').dot(7 + n, y, 'K').dot(8 + n, y, 'G').dot(9 + n, y, 'a')
        if y % 5 == 1:
            side.rect(3 + n, y, 6 + n, y, 'K')
    first = side.copy().rect(0, 0, 15, 4, 0).h_line(3, 7, 5, 'K').h_line(3, 8, 4, 'G')
    turn = down.copy()                                                 # `<` above, `v` to the right
    turn.rect(0, 0, 9, 15, 0)
    for y in range(14):
        for x in range(10):
            v = side.px[y, x] if y < 7 or x < 3 + (y > 10) else down.px[y, x]
            turn.dot(x, y, int(v)) if v else None
    turn.h_line(2, 9, 13, 'K').h_line(3, 9, 14, 'E').rect(0, 13, 1, 15, 0)
    put = lambda c, b: s.cell([Layer(c, 'leaf')], 0, 0, g, False, b)
    s.letters['v'] = {'name': 'ledge down', 'solid': True, 'ledge': 'down', 'fill': [put(down, 0x3B)], 'holds': 'TUnCKXmWH=', 'ends': [put(end, 0x3B), put(flip(end), 0x3B)],
                      'corners': [put(turn, 0x3B), put(flip(turn), 0x3B)]}
    s.letters['<'] = {'name': 'ledge left', 'solid': True, 'ledge': 'left', 'fill': [put(side, 0x39)], 'top': put(first, 0x39)}
    s.letters['>'] = {'name': 'ledge right', 'solid': True, 'ledge': 'right', 'fill': [put(flip(side), 0x38)], 'top': put(flip(first), 0x38)}


# ---- water -------------------------------------------------------------------------------------------------------------------------------

def general_water(s, i, behaviour):
    """General's own water tile i in our colours: the open water is one body all over HISUI, and moves with Hoenn's"""
    words = [t & 0xFFF | s.banks['sea'] << 12 for t in gamedata.read('tilesets/emerald_primary_general_metatiles.json')['metatiles'][i][:4]]
    return words, s.metatile(words, [0] * 4, behaviour)


def bank(x, y, near):
    """The rim of fresh water, drawn over it in the leaf bank: turf that hangs over, the earth under it (high at the far side), a dark line and
    a gleam; clear where the water is"""
    d, at = rim(x, y, near)
    if not at:
        return None
    if d < 0:
        return int(LAWN_ART.px[y, x])
    inks = {'n': 'EbeobK', 'nw': 'EbebK', 'in': 'EbK', 's': 'GoK', 'sw': 'EbK', 'is': 'EK', 'w': 'EbK'}[at]
    return inks[d] if d < len(inks) else None


def quay(x, y, near):
    """the same between stone banks: a coping of long blocks, and at the far side the wall under it"""
    d, at = rim(x, y, near, 5, ((0,) * 16,) * 2, 1)
    if not at:
        return None
    if len(at) == 2:                                                   # square corners: the coping turns
        a, b = min(x, 15 - x), min(y, 15 - y)
        d = min(a, b) if at[0] != 'i' else max(a, b)
        at = at if at[0] == 'i' else at[0] if b < a else 'w'
    along = x if at in ('n', 's') else y
    inks = {'n': '*ssvKtuutuuvK', 'nw': '*ssvKtuuvK', 'in': 'ssvK', 's': 'u*svK', 'sw': 'sstvK', 'is': 'sstK', 'w': 's*svK'}[at]
    k = inks[d] if d < len(inks) else None
    if k and k != 'K' and (along % 8 == 7 and d < 3 or d > 4 and (along + (4 if d > 8 else 0)) % 8 == 3):
        return 'v'
    return k


def fresh(s, c='p', edge=bank, name='river, lake, pond', bank_='leaf'):
    """`p`: water one surfs on, with banks of turf and earth (or `edge=quay`, `bank_='rock'`: between stone)"""
    water, fill = general_water(s, 368, 0x10)
    s.grounds['water'] = water
    s.letters[c] = {'name': name, 'level': 1, **around(lambda near: s.cell([Layer(tile(near, edge, LETTERS[bank_]), bank_)], 0, 0, water, False, 0x10) or fill), 'joins': 'CKX'}
    return s


FOAM_WAVES = (1, 1, 2, 2, 3, 3, 2, 1, 1, 0, 0, 1, 2, 2, 1, 1), (1, 2, 3, 2, 1, 0, 0, 1, 1, 2, 2, 1, 0, 1, 2, 1)


def foam(x, y, near):
    """the beach's last tiles before the water: dry sand, wet sand, thin water, foam; ragged, no steps"""
    d, at = rim(x, y, near, 8, FOAM_WAVES, 2)
    return None if d < 0 else body('sand')(x, y) if not at else '**aqqSS'[d] if d < 7 else 's'


def foam_flat(x, y, near):
    """the same for the wet sand of a flat"""
    d, at = rim(x, y, near, 8, FOAM_WAVES, 2)
    return None if d < 0 else body('wet')(x, y) if not at else '**aaqqd'[d] if d < 7 else 'S'


def shelf(x, y, near):
    """where the shallows fall off into deep water: the deep colour comes in from the rim and breaks up"""
    d, at = rim(x, y, near, 8, ((1, 2, 4, 5, 5, 4, 2, 1, 0, 0, 2, 3, 3, 2, 1, 0), (1, 1, 3, 4, 5, 4, 3, 1, 0, 1, 2, 3, 2, 1, 0, 0)), 3)
    return None if not at else 'A' if d < 0 else 'a' if d == 0 or d == 2 and (x + y) % 4 == 0 else None


def sea(s, sand='b', low='~', out='w', flat_=''):
    """`w` the open sea, `~` its shallows, and the sand's foaming edge against both. The sand comes first: ground(s, 'b', 'sand'). `flat_`: the letter of
    wet sand, that foams against the shallows alone"""
    deep, fill = general_water(s, 368, 0x15)
    shallow, flat = general_water(s, 414, 0x10)
    s.grounds['sea'], s.grounds['shallow'] = deep, shallow
    s.letters[out] = {'name': 'sea', 'level': 1, 'fill': [fill]}
    s.letters[low] = {'name': 'shallow sea', 'level': 1, **around(lambda near: s.cell([Layer(tile(near, shelf, SEA), 'sea')], 0, 0, shallow, False, 0x10) or flat), 'joins': sand + '.,CKXdmTU'}
    for c, water in ((out + 'p' if 'p' in s.letters else out, deep), (low, shallow)):
        a = around(lambda near: s.cell([Layer(tile(near, foam, SAND), 'sand')], 0, 0, water, False, 0x21))
        s.letters[sand].setdefault('against', {})[c] = {'blob': a['blob'], 'inner': a['inner']}
    if flat_:
        a = around(lambda near: s.cell([Layer(tile(near, foam_flat, SAND), 'sand')], 0, 0, shallow, False, 0x21))
        s.letters[flat_].setdefault('against', {})[low] = {'blob': a['blob'], 'inner': a['inner']}
        s.letters[low]['joins'] += flat_
    if 'p' in s.letters:
        s.letters['p']['joins'] += sand + out + low
    return s


STREAKS = 'saggsswgaaAagsws'                                             # the falling water, column by column, as it is seen most of the way


def falling(high):
    """16 x high of falling water: streaks that break off at different heights and come round again after sixteen rows"""
    c = Canvas(16, high, SEA)
    for x, i in enumerate(STREAKS):
        cut, long = (x * 7 + 3) % 16, 4 + x * 5 % 7
        for y in range(high):
            c.dot(x, y, {'s': 'w', 'w': 's', 'g': 's', 'a': 'g', 'A': 'a'}[i] if (y - cut) % 16 < long else i)
    return c


FALLEN = ['  KKK    ', ' KabcK   ', 'KabccdK  ', 'KbcccdK  ', 'KbccdeKKK', 'KccddKabcK', 'KcddKabccdK', 'KKddKbccddK', 'KbcKKbcddeK', 'KccdKccdeeK', 'KcdeKKKKKK ', ' KKK       ']
PARTING = ['   KKKKKK   ', '  KabbccdK  ', ' KabbbccddK ', ' KabbcccddK ', 'KabbccccddeK', 'KbbbcccdddeK', 'KbbccccdddeK', 'KbbccKcdddeK', 'KcbccKcddeeK', 'KccccdKddeeK', 'KccccddddeeK', ' KcdddddeeK ', ' KKcdddeeKK ', '   KKKKKK   ']


def waterfall(s, wide=2, high=3, name=None):
    """A stamp of falling water to lay into a wall of the rock, `high` as the wall is: a gleam where the river bends over, foam at the foot, stone at both
    sides. The river goes on above it and below it. Its first frame only; nine metatiles for the first, a taller or broader one costs next to none"""
    w, h = wide * 16, high * 16
    water, stone, body_ = Canvas(w, h, SEA), Canvas(w, h, ROCK), falling(h)
    for x in range(0, w, 16):
        water.paste(body_, x, 0)
    lip = (3, 2, 1, 1, 0, 0, 1, 3, 4, 4, 3, 1, 0, 0, 1, 2, 2, 3, 5, 5, 4, 2, 1, 1)
    for x in range(w):
        k = lip[(x + 5 * (x // 24)) % 24]                                     # the river bends over an uneven edge: hollows where it runs deep, a gleam all along
        water.rect(x, 0, x, 2 + k, 'a').dot(x, 1, 'g').dot(x, 3 + k, '*').dot(x, 4 + k, 'w' if k < 3 else '*').dot(x, 5 + k, 's')
    heaps = ((5, 7, 6), (15, 6, 8), (25, 8, 6), (33, 6, 7), (43, 7, 9), (54, 6, 6), (62, 8, 7))
    for x in range(w):                                                        # it breaks at the foot into heaps of foam, and spray stands before the wall
        top = max([round(r * max(0, 1 - ((x - m) / (wd + 1.5)) ** 2) ** .5) for m, wd, r in heaps] + [2])
        water.rect(x, h - 2 - top, x, h - 3, '*').dot(x, h - 2 - top, 'w').h_line(x, x, h - 2, 's' if x % 16 in (5, 6, 7, 14, 15) else '*').dot(x, h - 1, 's' if x % 5 else 'a')
        for y in range(h - 9 - top, h - 2 - top):
            if (x + y) % 2 == 0 and (x * 5 + y * 3) % 7 > (h - 2 - top - y) // 1:
                water.dot(x, y, '*')
        for m, wd, r in heaps:                                                # the hollow side of every heap
            if 2 < x - m < wd and top > 3:
                water.dot(x, h - 2 - top + 2, 'w').dot(x, h - 2 - top + 3, 's' if (x - m) % 3 else 'w')
    for y in range(h):
        n = (3, 3, 4, 5, 5, 4, 3, 2, 2, 3, 4, 4, 5, 4, 3, 3)[y % 16]
        for x in range(n):
            stone.dot(x, y, 'bccde'[x + (y % 8 == 6)] if x < 4 else 'd').dot(w - 1 - x, y, 'cddee'[x + (y % 8 == 6)] if x < 4 else 'e')
        stone.dot(n, y, 'K').dot(w - 1 - n, y, 'K')

    def rock(x0, y0, rows, flip=False):
        stone.art(x0, y0, rows, None, flip)
    rock(0, h - 12, FALLEN)                                                  # broken stones where it lands, one side higher than the other
    rock(w - 9, h - 7, FALLEN[4:], True)
    if wide > 2:                                                             # a rock on the lip that parts the water, and the veil it throws
        x0 = w // 2 - 10
        rock(x0, 0, PARTING)
        for x, y in ((1, 12), (2, 13), (4, 14), (6, 14), (8, 14), (10, 13), (11, 12), (3, 15), (7, 16), (9, 15)):
            water.dot(x0 + x, y, '*').dot(x0 + x, y + 1, 'w')
    cells = {(x, y): 0 for x in range(wide) for y in range(high)}
    s.fitted(name or 'waterfall, %d wide and %d high' % (wide, high), [Layer(water, 'sea'), Layer(stone, 'rock')], lambda x, y: 'water', walk=cells, high=cells, on=0,
             behaviour={k: 0x13 for k in cells}, note='lay it over the rows of the rock face; `p` above and below it')
    s.things[name or 'waterfall, %d wide and %d high' % (wide, high)]['on'] = 1      # the rock's letters stay under it, so the wall runs on to both sides
    return s


# ---- the whole of it ---------------------------------------------------------------------------------------------------------------------

def country(s, trees=True, rocks=True, water=True, holds=True, stream=bank):
    """The letters every open map has, always the same: `.` lawn, `,` tall grass, `f` flowers, `d` trodden earth, `m` rock floor, `p` fresh water, `C` a cliff
    with turf on top, `X` its climbable face, `S` stairs, ledges `v < >`, `T` round oaks"""
    s.letters['.'] = {'name': 'lawn', 'fill': [s.metatile(s.grounds['lawn'], [0] * 4, 0)], 'loose': [s.ground_tile([Layer(lawn_tile(k), 'leaf')]) for k in (1, 2)]}
    grass(s)
    flowers(s)
    ground(s, 'd', 'earth')
    if water:
        fresh(s, edge=stream, bank_='leaf' if stream is bank else 'rock')
    if rocks:
        ground(s, 'm', 'floor', joins='KX')
        cliff(s, 'C', against='dm' + ('p' if water else ''), holds='X' if holds else '')
        stairs(s)
        ledges(s)
    if trees:
        import hisui_plants
        hisui_plants.trees(s)
    return s


def dry(s):
    """what is only ever solid must not say "water": one who rides on the water glides over a solid tile that does"""
    def ids(v):
        if isinstance(v, dict):
            v = [x for k, x in v.items() if k not in ('level', 'elevation')]
        if isinstance(v, (list, tuple)):
            for x in v:
                yield from ids(x)
        elif isinstance(v, int) and not isinstance(v, bool):
            yield v
    shut, free = set(), set()
    for r in s.letters.values():
        (shut if r.get('solid') else free).update(ids({k: v for k, v in r.items() if k != 'solid'}))
    for t in s.things.values():
        for row, solid in zip(t['ids'], t.get('solid') or t['ids']):
            for i, z in zip(row, solid):
                if i is not None:
                    (shut if z else free).add(i)
    for i in shut - free:
        if 512 <= i < 512 + len(s.attr) and 0x10 <= s.attr[i - 512] & 255 <= 0x19:
            s.attr[i - 512] &= ~255


def finish(s):
    """after make(): water that is never ridden on says so, and every prop is shown on every ground while metatiles last"""
    if s.free:
        s.pack()
    dry(s)
    s.fit()
    return s
