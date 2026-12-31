"""GALAR's common ground: its palettes, its lawn and tall grass, the brown lane, slabs, cobbles, brick, still water, rock, ledges, trees.

    s = galar.Galar('gTileset_GalarSomething', {'house': [15 colours], ..}, general)      # a set with the common palettes in front
    galar.country(s)                      # the ground letters every open map has: . , ; f d T n C m v < > S p
    galar.slabs(s); galar.cobbles(s); galar.brick(s); galar.hills(s) ..                   # and those a set wants besides

Whoever wants snow, dusk or dry country gives another theme: galar.Galar(name, banks, general, theme=galar.DUSK).
A theme only changes colours; the drawings and the order of the colours stay the same.
"""
import base64
import math

import numpy as np

import gamedata
import sheets
from build import COVERED, Layer, Set
from canvas import Canvas
from grounds import cut_corner, depth, E, letter, N, S, W

# ---- the palettes. The order never changes; a theme swaps colours by name ----------------------------------------------------------------

# 1-4 leaves, light to deep; 5-8 trunk (light, grey, brown, dark); 9-11 daisies: white, yellow, gold; 12-15 the lawn: light, lawn, dark, deep
LEAF_COLOURS = 'b6dc7e 7cb35c 477f47 28523c c09a72 8a8078 80583e 3a3436 ffffff f6de78 d29a3e a8d8a8 86c494 58a578 3a865e'.split()
LEAF = {' ': 0, 'l': 1, 'L': 2, 'd': 3, 'D': 4, 'o': 5, 'e': 6, 'b': 7, 'K': 8, '*': 9, 'y': 10, 'Y': 11, 'a': 12, 'g': 13, 'G': 14, 'E': 15}
# General's palette 3 in GALAR's stone: 1-5 greys, 6 lawn dark, 7 lawn light, 8 outline, 9-14 rock light to deep, 15 lawn
ROCK_COLOURS = 'ffffff d8d6d0 bcb8b0 a09c96 7e7a78 58a578 a8d8a8 3e3a42 e4dcc8 c8bca6 aa9c88 8c7e70 6e6258 504848 86c494'.split()
# what one walks on: 1-4 the lane, 5-8 worn slabs, 9-12 cobbles, 13-15 brick
WAY_COLOURS = 'dcc294 ccac7c b08c60 8a6a4a d8d4c6 c4bfb0 b0aa9c 8c867e c2c4ca acaeb8 9496a2 72748a bc8874 a87464 8a5a50'.split()
WAY = {' ': 0, 'a': 1, 'b': 2, 'c': 3, 'd': 4, 's': 5, 'S': 6, 't': 7, 'T': 8, 'g': 9, 'G': 10, 'h': 11, 'H': 12, 'r': 13, 'R': 14, 'q': 15}
# still water and what stands in it: 1 glint, 2 light, 3 water, 4 shade, 5 deep, 6 line, 7-10 earth of the bank, 11-14 reeds, 15 foam
WATER_COLOURS = 'd2ecf4 86c0dc 5c9cc4 427ea8 2f608a 234668 c2a678 97764e 6e543c 463a34 a8c468 6c9448 446a3c a26a3c ffffff'.split()
WATER = {' ': 0, '*': 1, 'a': 2, 'A': 3, 'B': 4, 'C': 5, 'K': 6, 'e': 7, 'f': 8, 'F': 9, 'k': 10, 'l': 11, 'L': 12, 'D': 13, 'b': 14, 'w': 15}
# dry-stone walls, gates, dens: 1 outline, 2-6 stone, 7-8 moss, 9-11 wood, 12-14 lilac paint, 15 the dark of a hole
WALL_COLOURS = '46444e ece8dc d0cbbe b2aca2 908a86 6c6868 a6c274 6e9250 d2a676 a67a4e 6c4a38 dcc8f0 b492d8 7c5caa 26222f'.split()
WALL = {' ': 0, 'K': 1, '*': 2, 'a': 3, 'b': 4, 'c': 5, 'd': 6, 'm': 7, 'M': 8, 't': 9, 'T': 10, 'u': 11, 'p': 12, 'P': 13, 'Q': 14, 'x': 15}
# street things: 1 outline, 2-4 red, 5-8 white to grey, 9-10 glass, 11-12 yellow, 13 iron, 14-15 leaves
TOWN_COLOURS = '3a3a4c f09080 d6444c 98303e ffffff e2e4ea b6bcca 848ca0 cceaf4 8cc0de ffe88c e2ae42 5e6478 8cc06c 4c8652'.split()
TOWN = {' ': 0, 'K': 1, 'r': 2, 'R': 3, 'q': 4, '*': 5, 'w': 6, 'v': 7, 'V': 8, 'g': 9, 'G': 10, 'y': 11, 'Y': 12, 'i': 13, 'l': 14, 'L': 15}
# conifers in three colours: 1-4 green, 5-8 blue, 9-12 rust, 13 trunk, 14 the lawn's shade, 15 outline
FIR_COLOURS = '8cc07c 569868 367254 24504a a6d0d8 72a6bc 4a7c9c 325878 f2ba7a d4864e a65a3c 744034 96704e 58a578 243238'.split()
FIR = {' ': 0, 't': 13, 'G': 14, 'K': 15}

BANKS = {'leaf': LEAF_COLOURS, 'rock': ROCK_COLOURS, 'way': WAY_COLOURS, 'water': WATER_COLOURS, 'wall': WALL_COLOURS, 'town': TOWN_COLOURS, 'fir': FIR_COLOURS}

# themes: {bank: {number from 1: colour}}. The lawn is named once: `lawn` = its light, middle, dark and deep
GREEN = {}
DEEP = {'water': {1: 'c0dce8', 2: '6898bc', 3: '44749c', 4: '345c84', 5: '26466a', 6: '1c3450'}}                      # a dark lake
MASONRY = {'rock': {9: 'f0e8d8', 10: 'd8ccb8', 11: 'beb2a2', 12: 'a4988c', 13: '867c76', 14: '665e60'}}                   # terraces of a town: paler, dressed stone
DRY = {'lawn': 'ece4a8 d8ca86 b4a45e 887c46'.split(), 'leaf': {1: 'e0d078', 2: 'aea248', 3: '747438', 4: '47482c'},
       'way': {1: 'c89c74', 2: 'b48460', 3: '946a4c', 4: '70503c'}, 'wall': {7: 'c8b47c', 8: '9c8654'},
       'fir': {1: 'b0b878', 2: '848c50', 3: '5c683c', 4: '3c4830'}}
SNOW = {'lawn': 'f8fcff e4ecf6 c4d2e6 98acca'.split(), 'leaf': {1: 'f4fafe', 2: '8cb8c0', 3: '4c8490', 4: '2c505e'},                 # snow for grass, trodden snow for the lane
        'way': {1: 'd0ccd4', 2: 'bebac6', 3: '9c98ac', 4: '7c788e'}, 'fir': {1: 'f4fafe', 5: 'f4fafe', 9: 'f4fafe'},
        'rock': {1: 'ffffff', 2: 'ced4e0', 3: 'b0b6c8', 4: '9298ae', 5: '747a92', 8: '363848', 9: 'ffffff', 10: 'e2e9f4', 11: 'b4bcd2', 12: '8c92ac', 13: '6a6e8a', 14: '4c4f68'},
        'water': {1: 'd2ecf4', 2: '80b4d4', 3: '4c88b4', 4: '3a6e9a', 5: '2a527c', 6: '1e3c60', 7: 'eef4fa', 8: 'b8c8de', 9: '8094b4', 10: '506484'},
        'wall': {7: 'f4fafe', 8: 'c0d4e4'}}
DUSK = {'lawn': '7a86b4 5e689c 485084 363c6a'.split(), 'leaf': {1: '9c94cc', 2: '6a68a8', 3: '464880', 4: '2c2e58', 5: '8c7494', 6: '6c6484', 7: '5a4468', 8: '26223c'},
        'way': {1: 'a494a8', 2: '8c7a94', 3: '70607e', 4: '524668'}, 'rock': {1: 'c8c4e4', 2: 'a4a0c8', 3: '8884b0', 4: '706c98', 5: '5a5680', 8: '26223c', 9: 'a49cc0', 10: '8a82aa', 11: '726a92', 12: '5c547c', 13: '484066', 14: '363050'},
        'water': {1: 'b4c4f4', 2: '6c7cc4', 3: '505ca4', 4: '3e4688', 5: '30346c', 6: '222450'},
        'wall': {1: '2a2a48', 2: 'bcbcdc', 3: 'a0a0c4', 4: '8484ac', 5: '686892', 6: '4c4c74', 7: '7c98a8', 8: '54708c', 9: 'a08898', 10: '7c6478', 11: '54445c'},
        'fir': {1: '7ca4b4', 2: '54789c', 3: '3c5880', 4: '2c3c60', 5: '9ca0dc', 6: '747cc0', 7: '565c9c', 8: '3e4278', 9: 'cc94b4', 10: 'a06c98', 11: '785080', 12: '543a60', 13: '7c6478', 15: '1e2040'}}


def colours(bank, theme=GREEN):
    """a common palette as the theme has it"""
    c = list(BANKS[bank])
    light, lawn, dark, deep = theme.get('lawn', LEAF_COLOURS[11:15])
    if bank == 'leaf':
        c[11:15] = [light, lawn, dark, deep]
    if bank == 'rock':
        c[5], c[6], c[14] = dark, light, lawn
    if bank == 'fir':
        c[13] = dark
    for i, v in theme.get(bank, {}).items():
        c[i - 1] = v
    return c


class Galar(Set):
    """A set of GALAR: the common palettes first (`shared` leaves out what the set never shows), then its own, ten in all."""

    def __init__(self, name, own, general, theme=GREEN, shared=('leaf', 'rock', 'way', 'water', 'wall', 'town', 'fir')):
        super().__init__(name, {**{b: colours(b, theme) for b in shared}, **own}, general)
        self.theme, self.noted, self.noting = theme, {}, False
        self.casts = []              # the houses: they throw a shade on the ground at their right and before their foot
        self.woods = []              # what finish() still draws when there is room: a second picture for each kind of tree
        lawn = self.banks['leaf'] << 12
        self.grounds = {'lawn': [t | lawn for t in (2, 3, 3, 2)]}

    def thing(self, name, layers, over=1, open_=(), door=None, grounds=('lawn',), on=False, **more):
        """as the builder's; what stands `on` the plan's own ground is noted, so that `fit` can show it on the sheet's other grounds"""
        self.noting = on
        out = super().thing(name, layers, over, open_, door, grounds, on, **more)
        self.noting = False
        return out

    def squeeze(self):
        """pieces that differ by one pixel become one, and their numbers are free again; only a sheet that is nearly full asks for it"""
        import numpy as np
        px = np.array(self.pieces)
        views, new = [(0, px), (0x400, px[:, :, ::-1]), (0x800, px[:, ::-1]), (0xC00, px[:, ::-1, ::-1])], {}
        for i in range(1, len(px)):
            if i in new:
                continue
            for flip, v in views:
                for j in np.where(((v[i + 1:] != px[i]).sum((1, 2)) <= 1) & ((v[i + 1:] == 0) == (px[i] == 0)).all((1, 2)))[0]:
                    new.setdefault(int(i + 1 + j), (i, flip))
        word = lambda t: t & 0xF000 | (t & 0xC00) ^ new[(t & 1023) - 512][1] | 512 + new[(t & 1023) - 512][0] if (t & 1023) - 512 in new else t
        for m in [*self.meta, *(g for g in self.grounds.values() if isinstance(g, list))]:
            m[:] = [word(t) for t in m]
        self.noted = {k: (v[0], v[1], tuple(word(t) for t in v[2]), *v[3:]) for k, v in self.noted.items()}
        self.known = {tuple(m) + (a,): i for i, (m, a) in reversed(list(enumerate(zip(self.meta, self.attr))))}
        self.seen = {k: i for k, i in self.seen.items() if i not in new}
        self.free = sorted(new)

    def cell(self, layers, x, y, ground=None, over=False, behaviour=0):
        if len(self.pieces) > 507 and not self.free and not hasattr(self, 'littered'):
            self.squeeze()
            ground = ground if ground is None or not isinstance(ground, tuple) else list(ground)
        i = super().cell(layers, x, y, ground, over, behaviour)
        if self.noting and i is not None and ground and any(a == b for a, b in zip(self.meta[i - 512][:4], ground)):
            self.noted.setdefault((id(layers[0].canvas), x, y, over, behaviour), (layers, i, tuple(ground)))
        return i

    def fit(self):
        """The same picture on every ground of the sheet, tile by tile, for the kit to choose from (`fits`): a prop never brings a square of
        lawn onto sand. It costs metatiles, no pieces, and stops when they run out."""
        rules = {c: r for c, r in self.letters.items() if 'like' not in r}
        middle = lambda c: [r['blob'][4] if 'blob' in r else r['fill'][0] if 'fill' in r else r['rock']['flat'] if 'rock' in r else 0 for r in [rules[c]] if c in rules]
        rim = lambda cs, at: [rules[c]['blob'][k] for c in cs if 'blob' in rules.get(c, {}) for k in at]
        rest = [c for c in sorted(rules, key=lambda c: bool(rules[c].get('solid'))) if c not in 'd#pzow']
        first = [i for c in 'd#p' if c in rules for i in middle(c)] + rim('d', (3, 5))
        tiles = first + rim('dp', (7, 1)) + [i for c in 'zow' if c in rules for i in middle(c)] + rim('p#o', (3, 5)) + rim('#o', (1, 7)) + rim('dp', (0, 2, 6, 8))             + [i for c in rest for i in middle(c)]
        plain = (tuple(self.grounds['lawn']), (0,) * 4)
        grounds = [plain] + [(tuple(self.meta[i - 512][:4]), tuple(self.meta[i - 512][4:])) for i in tiles if i and i >= 512 and all(self.meta[i - 512][:4])]
        groups = {k: [i] for k, (_, i, _) in self.noted.items()}
        grounds, laid, on = list(dict.fromkeys(grounds)), {}, {k: {} for k in self.noted}
        for i in dict.fromkeys(tiles):
            if i and i >= 512:
                laid.setdefault((tuple(self.meta[i - 512][:4]), tuple(self.meta[i - 512][4:])), []).append(i)
        laid.setdefault(plain, [])
        rims = {(tuple(self.meta[i - 512][:4]), tuple(self.meta[i - 512][4:])) for i in rim('dp#o', (0, 1, 2, 3, 5, 6, 7, 8))}
        inner = {(tuple(self.meta[i - 512][:4]), tuple(self.meta[i - 512][4:])): tuple(self.meta[middle(c)[0] - 512][:4])
                 for c in 'dp#o' if c in rules and all(self.meta[middle(c)[0] - 512][:4]) for i in rim(c, (0, 1, 2, 3, 5, 6, 7, 8))}
        lane_sides = {(tuple(self.meta[i - 512][:4]), tuple(self.meta[i - 512][4:])) for i in rim('d', (3, 5))}
        by_size = sorted(self.noted, key=lambda k: self.noted[k][0][0].canvas.px.size)      # small props first: they stand anywhere
        small = [k for k in by_size if self.noted[k][0][0].canvas.px.size <= 256 * 12]
        across = [(k, g) for k in by_size for g in lane_sides if 48 < self.noted[k][0][0].canvas.w and self.noted[k][0][0].canvas.h <= 64]
        for props, part in ((small, grounds[:len(first) + 1]), (small, grounds), (by_size, grounds)):
            for k, (lower, upper) in across + ([(k, g) for k in props for g in part] if part is not grounds else [(k, g) for g in part for k in props]):
                layers, i, had = self.noted[k]
                wide = layers[0].canvas.w > 48 and (lower, upper) in lane_sides                # a gate stands across the lane
                if lower == had or not k[3] and not wide and (lower, upper) in rims:     # what stands over a rim is a crown, a beam; feet stand on plain ground
                    continue
                low, up = self.meta[i - 512][:4], self.meta[i - 512][4:]
                bare = [a == b for a, b in zip(low, had)]         # the quarters where the picture lets the ground be seen; a rim lies there too
                whole = inner.get((lower, upper), lower)          # a quarter with a picture has no layer left for the rim: the inside of the lane, the lake
                n = [(w if b and u else g) if see else a for g, w, u, see, a, b in zip(lower, whole, upper, bare, low, up)], [b or (g if see else 0) for g, see, b in zip(upper, bare, up)]
                n = self.metatile(*n, self.attr[i - 512] | (COVERED if any(n[1]) and not k[3] else 0))
                if len(self.meta) > 512:
                    del self.meta[512:], self.attr[512:]
                    self.known = {w: j for w, j in self.known.items() if j < 512}
                    continue
                if n not in groups[k]:
                    groups[k].append(n)
                on[k].update({j: n for j in laid[lower, upper]})
        self.table['fits'] = [{'tiles': g, 'on': on[k]} for k, g in groups.items() if len(g) > 1]

    def ground_at(self, name, x, road):
        """as the builder's, but beside a road lies GALAR's lawn"""
        if not road or name == 'lawn':
            return self.grounds[name]
        left, middle, right = self.kerbs[name]
        return self.grounds['lawn'] if not road[0] <= x <= road[1] else left if x == road[0] else right if x == road[1] else middle


# ---- Hoenn's own pieces in GALAR's colours: they cost metatiles but no pieces -------------------------------------------------------------

SKIP = ('level', 'solid', 'on', 'strict', 'stands', 'also')


def _metas():
    return gamedata.read('tilesets/emerald_primary_general_metatiles.json')


def shown(s, i, swap):
    """General's metatile i with its palettes swapped: {General's number: the name of one of our banks}"""
    words = _metas()['metatiles'][i]
    new = [t & 0xFFF | s.banks[swap[t >> 12]] << 12 if t & 0x3FF and t >> 12 in swap else t for t in words]
    return i if new == words else s.metatile(new[:4], new[4:], _metas()['attributes'][i])


def recolour(s, c, swap, without=(), **rule):
    """the rule of General's letter c as it is, shown in our banks. `without`: what it need not end against"""
    def walk(v, key=None):
        if key in SKIP or isinstance(v, (bool, str)):
            return v
        if isinstance(v, int):
            return shown(s, v, swap)
        if isinstance(v, list):
            return [walk(x) for x in v]
        return {k: walk(x, k) for k, x in v.items() if k != 'also' and k not in without}
    s.letters[c] = {**walk(sheets.tables()[('emerald', gamedata.GENERAL)]['letters'][c]), **rule}


def hoenn(s, letters='h', things=()):
    """General's flower boxes, posts, stones and signs on GALAR's lawn instead of Hoenn's; what the set draws itself stays. Metatiles only, so
    call it last in make(): the numbers before it stay as they were"""
    swap = {2: 'leaf', 3: 'rock', 5: 'way'}
    swap = {k: b for k, b in swap.items() if b in s.banks}
    for c in letters:
        if c not in s.letters:
            recolour(s, c, swap)
    for name in things:
        t = sheets.tables()[('emerald', gamedata.GENERAL)]['things'][name]
        if name not in s.things:
            s.things[name] = {**t, 'ids': [[i if i is None else shown(s, i, swap) for i in row] for row in t['ids']]}


# ---- grounds that end in an edge ----------------------------------------------------------------------------------------------------------

WAVE = (0, 0, 1, 1, 1, 2, 2, 1, 1, 0, 0, 1, 2, 2, 1, 0)          # how the grass hangs over an edge, the same along every side


def edge(x, y, near, r=6, wave=WAVE):
    """as grounds.depth, with a soft uneven rim: (pixels from the rim or less than 0, side)"""
    if cut_corner(x, y, near, r):
        return -1, ''
    d, side = depth(x, y, near)
    if d == 99:
        return d, side
    k = x if side in 'ns' else y
    return d - (wave[k % 16] if len(side) == 1 else 1), side


SPECKS = {(3, 4): 'c', (4, 4): 'c', (4, 3): 'a', (11, 9): 'c', (12, 9): 'c', (12, 8): 'a', (6, 13): 'c', (13, 2): 'c'}


def lane(x, y, near):
    """the brown dirt lane: trodden pale in the middle, darker at the sides, the lawn hanging over its rim"""
    d, side = edge(x, y, near)
    if d < 0:
        return None
    if d == 0:
        return 'd' if side in ('n', 'w', 'nw', 'ne', 'sw') else 'c'
    if d == 1 and side in ('n', 'w', 'nw'):
        return 'c'
    if d < 5:
        return 'b'
    return SPECKS.get((x, y), 'a' if d > 6 or (x + y * 2) % 5 else 'b')


SLABS = ['SSSSSSSSStSSSSSS',         # flagstones, no two alike; the joints run on from tile to tile
         'SsssSSSSStSssSSS',
         'SsSSSSSSStSSSSSS',
         'SSSSSSSStTSSSSSS',
         'SSSSSSSSStSSSSSt',
         'SSSSSSSSStSSSStt',
         'tttSSSSSSttttttS',
         'SSSttttttTSSSSSS',
         'SSSSStSSSStSSSSS',
         'SssSStSssSSStSSS',
         'SSSSStSSSSSStSss',
         'SSSSStSSSSSStSSS',
         'SSSSSttttttTtSSS',
         'SSSSStSSSSSStSSS',
         'tSSSSTSsssSStttt',
         'TttttTSSSSSStSSS']


def slab(x, y, near):
    """worn stone slabs; at the rim every stone ends for itself and grass grows between them"""
    if cut_corner(x, y, near, 3):
        return None
    d, side = depth(x, y, near)
    k = SLABS[y][x]
    if d == 0:
        return None if k == 't' or (x if side in 'ns' else y) % 8 in (0, 7) else 'T'
    if d == 1:
        return 'T' if k == 't' else 'S' if side in ('s', 'e', 'se') else 's'
    return k


def loose(x, y, near):
    """where slabs break up into the lane: one row (or two) between the two; the earth shows in the joints and a stone is missing here and
    there, the lane's own edge runs on at the sides"""
    under = lane(x, y, near)
    d, side = depth(x, y, near)
    if under is None or under == 'd' or d < 2:
        return under
    k = SLABS[y][x]
    stone = (0 if y < 6 or y > 14 else 1, (0 if x < 9 else 1) if y < 7 or y > 13 else 0 if x < 5 else 1 if x < 11 else 2)
    if k in 'tT' or stone in ((0, 1), (1, 2)):
        return under if k not in 'tT' or stone in ((0, 1), (1, 2)) else 'c' if k == 'T' else 'b'
    up, left = SLABS[y - 1][x], SLABS[y][x - 1]
    return 's' if up in 'tT' or left in 'tT' else k


COBBLES = ['hGGGhhGGGGhhGGGh', 'GggGGhggGGGhGgGG', 'GgGGGhgGGGGhGGGG', 'GGGGhhGGGGhhhGGG',
           'hhhhhGGGhhhGGhhh', 'GGGhGggGGhGggGhG', 'gGGhGgGGGhGgGGhg', 'GGhhGGGGGhGGGGhG',
           'hhhGhhGGhhhhGhhh', 'GGGGGhhhGGGGhGGG', 'ggGGGhGGggGGhGgG', 'gGGGGhGgGGGGhGGG',
           'GGGhhhGGGGGhhhGG', 'hhhGGGhGGhhGGhhh', 'GGhGgGGhhGGgGGhG', 'gGhGGGGhGgGGGGhg']


def cobble(x, y, near):
    """small round cobbles between a kerb of longer stones"""
    d, side = depth(x, y, near)
    if d == 0:
        return 'H'
    if d < 4:
        k = (x if len(side) == 1 and side in 'ns' or len(side) > 1 and d == (y if 'n' in side else 15 - y) else y) % 8
        return 'H' if d == 3 and side in ('n', 'w', 'nw') else 'h' if k == 7 or d == 3 else 'g' if d == 1 else 'G'
    return COBBLES[y][x]


def setts(x, y, near):
    """small grey setts within a pale kerb whose corners are round: a street of the mill towns, so that brick is left to what stands"""
    from galar_caves import far
    d, side = far(x, y, near, 6)
    if d < 0:
        return None
    if d < 4.5:
        k = (y if side in ('w', 'e') else x) % 8
        return 'H' if d < 1 or d >= 3.5 else 'S' if k == 7 and len(side) == 1 else 's'
    row, ry = divmod(y, 4)
    rx = (x + row % 2 * 2) % 4
    n = (x + row % 2 * 2) // 4 % 2 + row % 2 * 2
    return 'h' if ry == 3 or rx == 3 else 'g' if ry == 0 and rx < 2 and n != 2 else 'G'


def bricks(x, y, near):
    """red-brown brick in a running bond, a soldier course at the rim, round corners"""
    from galar_caves import far
    d, side = far(x, y, near, 6)
    if d < 0:
        return None
    if d < 1:
        return 'q'
    if d < 5:
        k = (y if side in ('w', 'e') else x) % 4
        return 'q' if d >= 4 else 'R' if k == 3 and len(side) == 1 else 'r'
    row, ry = divmod(y, 4)
    rx = (x + row % 2 * 4) % 8
    return 'q' if ry == 3 and rx % 4 != 1 else 'q' if rx == 7 and ry < 3 else 'r' if ry == 0 and 0 < rx < 5 else 'R'


def still(x, y, near):
    """a lake or a stream: the far bank shows its earth, the near one a line of light"""
    from galar_caves import far
    d, side = far(x, y, near, 11)
    if side:
        k = x if side in 'ns' else y if side in 'we' else min(x, 15 - x) + min(y, 15 - y)
        d = int(d) - (0, 0, 1, 1, 1, 1, 0, 0)[k % 8]
        if side not in 'ns':                                           # left and right alike: one drawing serves both banks
            x = min(x, 15 - x)
    if d < 0:
        return None
    if side[:1] == 'n':
        return 'kfFkCCB'[d] if d < 7 else 'B' if d == 7 and x % 2 else ripple(x, y)
    if side in ('w', 'e'):
        return 'kfkCB'[d] if d < 5 else ripple(x, y) if y < 8 else 'A'
    if side:                                                          # shallow at the near bank: a line of light, then a paler band that breaks up
        return 'kea'[d] if d < 3 else 'a' if d < 5 and (x + d * 3) % 5 < 5 - d or d == 5 and x % 7 < 2 else ripple(x, y)
    return ripple(x, y)


def ripple(x, y):
    return 'a' if y == 5 and 3 <= x <= 8 or y == 6 and 8 <= x <= 11 else 'B' if y == 12 and 9 <= x <= 13 else 'A'


FURROWS = {0: 'c', 1: 'b', 2: 'c', 3: 'd'}


def ploughed(x, y, near):
    """a ploughed field: furrows that run across, crumbled at both ends"""
    if near & 8 and not near & 2:                                      # the right end is the left one in a mirror
        from galar_caves import turned
        x, near = 15 - x, turned(near)
    d, side = edge(x, y, near, 4, (0, 1, 1, 0, 0, 1, 2, 1, 0, 0, 1, 1, 0, 1, 1, 0))
    if d < 0:
        return None
    if d == 0:
        return 'd'
    k = FURROWS[y % 4]
    return 'a' if k == 'b' and (x * 3 + y * 5) % 13 < 3 else 'c' if k == 'd' and (x * 5 + y) % 11 == 0 else k


def way(s, c, name, draw, bank='way', letters=WAY, behaviour=0, **rule):
    """any of the grounds above as a letter; the things that stand on it name it by its letter's ground, see `s.know`"""
    s.letters[c] = letter(s, name, bank, letters, draw, behaviour, **rule)
    return s


def dirt(s, c='d'):
    way(s, c, 'brown dirt lane', lane, joins='#crkS%')
    s.know('lane', s.letters[c]['blob'])


def slabs(s, c='#'):
    way(s, c, 'worn stone slabs', slab, joins='dcrkS%')
    s.know('slabs', s.letters[c]['blob'])


def broken(s, c='%'):
    """`%` goes between the lane and the slabs, as wide as both, one row deep: without it they meet in a ruled line"""
    way(s, c, 'slabs breaking up into the lane', loose, joins='d#crkS')


def cobbles(s, c='c', bank='way', name='cobbles, grey'):
    way(s, c, name, cobble, bank, joins='drkS%')                      # not the slabs: the kerb runs between a pavement and the street
    s.know('cobbles', s.letters[c]['blob'])


def brick(s, c='r'):
    way(s, c, 'red-brown brick paving', bricks, joins='#cdkS%')
    s.know('brick', s.letters[c]['blob'])


ROSE_COLOURS = WAY_COLOURS[:8] + 'dccccc c6b2b4 a8949c 7c6c78'.split() + WAY_COLOURS[12:]       # WAY with pink-grey cobbles
RISE = ['gGGhGGGG', 'GGGhGGGg', 'hhhhhhhh', 'HHHHHHHH']


def climb(x, y, near):
    """a street of cobbles that climbs in low broad steps, a kerb of stone at either side: the letter `S` of a town"""
    for open_, k in ((not near & W, x), (not near & E, 15 - x)):
        if open_ and k < 4:
            return 'H' if k == 3 or y % 8 == 7 else 's' if k == 0 or y % 8 == 0 else 'S' if k == 1 else 't'
    return RISE[y % 4][(x + y // 4 * 5) % 8] if y % 4 else 's'


def cobbled_stairs(s, c='S', bank='way'):
    s.letters[c] = letter(s, 'cobbled steps', bank, WAY, climb, level=0, ground=None)


def field(s, c='q'):
    way(s, c, 'ploughed field', ploughed)
    s.know('field', s.letters[c]['blob'])


def lake(s, c='p'):
    way(s, c, 'still water: lake, pond, stream', still, 'water', WATER, 0x10, level=1, coast=True, joins='C')
    s.grounds['water'] = s.meta[s.letters[c]['blob'][4] - 512][:4]


# ---- plants -------------------------------------------------------------------------------------------------------------------------------

def _tall():
    """a tussock high up in the tile and one lower beside it, their blades bent out from the foot, two of them in seed; every other tile is
    the mirror of it, so that tall grass shows no rows"""
    at = [[' '] * 16 for _ in range(16)]
    for cx, foot, high in ((4, 9, 9), (11, 14, 11)):
        for x in range(-3, 5):                                        # the shade it stands in
            at[foot + 1][cx + x] = 'E' if -2 < x < 4 else 'G'
        for i in (-6, 6, -4, 4, -2, 2, 0, -5, 5, -3, 3, -1, 1):       # dark blades behind, light ones before them
            top = high - abs(i) * .7 - (i % 3 == 0)
            for v in range(int(top) + 1):
                t = v / top
                x, y = round(cx + i * .35 + i * .75 * t * t), foot - v
                if 0 <= x < 16 and y >= 0:
                    at[y][x] = ('D' if t < .55 else 'd' if t < .85 else 'L') if i % 2 == 0 else 'd' if t < .25 else 'L' if t < .7 else 'y' if i in (-1, 3) and t > .92 else 'l'
    return [''.join(r) for r in at]


TALL = _tall()


def _long():
    """long grass, closed up: four rows of blades one before the other, every blade of another height and lean, dark between them; the lawn
    shows only behind the tips of the first row, so that a stand has a ragged upper rim"""
    at = [[' '] * 16 for _ in range(16)]
    for row, foot in enumerate((4, 8, 12, 16)):
        for x in range(16):                                           # the dark the next row stands before
            n = (x * 7 + row * 5) % 11
            for y in range(foot - 4 + n % 3, foot):
                if y < 16 and (row or y > 1):
                    at[y][x] = 'D' if (x + y) % 3 else 'd'
        for i in range(6):
            n = (i * 5 + row * 7) % 13
            x0, high, lean = (i * 16 // 6 + row * 5 + n % 2) % 16, 4 + n % 4, (n % 5 - 2) * .22
            for v in range(high):
                y, x = foot - 1 - v, round(x0 + lean * v * v / 3) % 16
                if 0 <= y < 16:
                    at[y][x] = 'd' if v == 0 else 'L' if v < high - 2 else 'l' if n % 6 else 'y'
                    if v < high - 2 and v:
                        at[y][(x + 1) % 16] = 'd'
    return [''.join(r) for r in at]


LONG = _long()


def turf():
    """a tile of lawn as a picture: what grows on it is drawn into it, so that a treetop can stand before both"""
    pal = gamedata.read('tilesets/emerald_general_pal.json')
    raw = np.frombuffer(base64.b64decode(pal['idx']), np.uint8)
    flat = np.stack([raw >> 4, raw & 15], 1).reshape(pal['h'], pal['w'])
    c = Canvas(16, 16, LEAF)
    for k, n in enumerate((2, 3, 3, 2)):
        c.px[k // 2 * 8:k // 2 * 8 + 8, k % 2 * 8:k % 2 * 8 + 8] = flat[n // 16 * 8:n // 16 * 8 + 8, n % 16 * 8:n % 16 * 8 + 8]
    return c


def both_ways(s, c, bank, behaviour=0x02):
    """a ground tile and its mirror, which costs no piece: for grass that must not stand in columns"""
    other = Canvas(c.w, c.h, c.letters)
    other.px[:] = c.px[:, ::-1]
    return [s.ground_tile([Layer(k, bank)], behaviour) for k in (c, other)]


def grass(s, long=True):
    """`,` tall grass with pale seed heads, `;` the long grass that hides one's legs"""
    s.letters[','] = {'name': 'tall grass', 'fill': both_ways(s, turf().art(0, 0, TALL), 'leaf')}
    if long:
        s.letters[';'] = {'name': 'long grass', 'fill': both_ways(s, turf().art(0, 0, LONG), 'leaf', 0x03)}


DAISY = [' ** ', '*yy*', '*YY*', ' ** ']


def daisies(s, c='f', light='*', mid='y', dark='Y', kinds=3):
    out = []
    for places in (((1, 1), (10, 3), (5, 9)), ((3, 3), (11, 9), (1, 11)), ((6, 2), (12, 5), (3, 10), (10, 11)))[:kinds]:
        p = turf()
        for x, y in places:
            p.dot(x - 1, y + 4, 'G').dot(x, y + 4, 'd').dot(x + 1, y + 5, 'G').dot(x + 2, y + 4, 'd').dot(x + 4, y + 3, 'G')
            p.art(x, y, DAISY, {'*': light, 'y': mid, 'Y': dark})
        out.append(s.ground_tile([Layer(p, 'leaf')]))
    s.letters[c] = {'name': 'daisies', 'fill': out}


def tufts(c, blobs, ramp, line, ball=None):
    """Leaves as a heap of round tufts, those in front last; ramp: light to deep. `ball` (x, y, radius) is the whole crown: a tuft on its
    lit side is lighter. Small leaves lie over the shades in rows."""
    for cx, cy, r in blobs:
        whole = ((cx - ball[0]) * .5 + (cy - ball[1])) / ball[2] * .5 if ball else 0
        for y in range(int(cy - r - 1), int(cy + r + 2)):
            for x in range(int(cx - r - 1), int(cx + r + 2)):
                d = math.hypot(x - cx, (y - cy) * 1.08)
                if d <= r + .2:
                    f = ((x - cx) * .5 + (y - cy)) / r * .8 + whole
                    row, ry = divmod(y, 3)
                    rx = (x + row * 3) % 6
                    f += -.2 if ry == 0 and rx < 3 else .24 if ry == 2 and rx in (3, 4) or ry == 1 and rx == 5 else 0
                    c.dot(x, y, ramp[0] if f < -.5 else ramp[1] if f < .12 else ramp[2] if f < .72 else ramp[3])
                    if d > r - .9 and f > -.1:
                        c.dot(x, y, ramp[3])
    return c.outline(line, box=(0, 0, c.w - 1, c.h - 1))


def oak():
    """the round tree of GALAR's lanes, 32 x 48: a broad heap of leaves on a short trunk; its lower third stands before the next tree"""
    c = Canvas(32, 48, LEAF)
    for y in range(37, 48):                                  # the shade it throws on the lawn
        for x in range(32):
            d = math.hypot((x - 16.5) / 14.5, (y - 42) / 5.4)
            if d < 1:
                c.dot(x, y, 'E' if d < .8 else 'G')
    for y in range(36, 46):
        w = 3 if y < 42 else 4 if y < 44 else 5
        for x in range(16 - w, 16 + w):
            c.dot(x, y, 'K' if y < 40 or x in (16 - w, 15 + w) else 'o' if x < 15 else 'b' if x < 18 else 'e')
    c.h_line(12, 19, 46, 'K')
    crown = Canvas(32, 48, LEAF)
    tufts(crown, [(16, 9.5, 7.5), (9.5, 12.5, 6.5), (22.5, 12.5, 6.5), (6, 19, 5.8), (26, 19, 5.8), (16, 17, 7), (5.8, 26, 5.6), (26.2, 26, 5.6), (11, 24, 6), (21, 24, 6),
                  (8, 32, 6), (24, 32, 6), (16, 33, 6.6)], 'lLdD', 'D', (15, 21, 15))
    return c.paste(crown, 0, 0)


def birch():
    """a slim birch, one wide and three high: white bark with dark marks, light hanging leaves"""
    c = Canvas(16, 48, LEAF)
    shade(c, 8.5, 44.5, 6.5)
    for y in range(18, 47):
        c.dot(6, y, 'e').dot(7, y, '*').dot(8, y, '*').dot(9, y, 'e')
    for y, x in ((26, 7), (31, 8), (36, 7), (41, 8), (44, 7)):
        c.dot(x, y, 'K').dot(x + (1 if x == 7 else -1), y, 'e')
    c.h_line(5, 10, 46, 'K').dot(5, 45, 'e').dot(10, 45, 'e')
    crown = tufts(Canvas(16, 48, LEAF), [(8, 6, 5), (5, 13, 4.6), (11, 14, 4.6), (7.5, 19, 5), (4.5, 25, 4), (11.5, 26, 4)], 'llLd', 'd')
    return c.paste(crown, 0, 0)


def shade(c, cx, cy, rx, ry=3.2):
    """the shade a thing throws on the lawn, falling a little to the right"""
    for y in range(c.h):
        for x in range(c.w):
            if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1:
                c.dot(x, y, 'G')


SKIRTS = ((0, 13, 5), (8, 22, 6.6), (16, 31, 7.8))


def conifer(colour=0, w=16, h=40, skirts=SKIRTS):
    """a spruce of three skirts, one hanging over the other; colour 0 green, 1 blue, 2 rust"""
    c = Canvas(w, (h + 15) // 16 * 16, FIR)
    off, mid, ramp = c.h - h, w / 2 - .5, [1 + colour * 4 + k for k in range(4)]
    for y in range(c.h - 16, c.h - 1):
        c.dot(int(mid) - 1, y, 'K').dot(int(mid), y, 't').dot(int(mid) + 1, y, 't').dot(int(mid) + 2, y, 'K')
    c.h_line(int(mid) - 1, int(mid) + 2, c.h - 1, 'K')
    for top, foot, half in skirts:
        for y in range(top, foot + 1):
            t = (y - top + .6) / (foot - top + .6)
            r = .6 + (half - .6) * t
            for x in range(w):
                d = x - mid
                if abs(d) > r or y > foot - (int(abs(d) * 1.7) % 3 == 1) - max(0, abs(d) - half * .75) * .8:
                    continue
                f = d / r * .7 + (t - .5) * .5
                k = 0 if f < -.42 else 1 if f < .1 else 2 if f < .62 else 3
                c.dot(x, y + off, ramp[3] if y == top + 1 and top else ramp[max(k, 2)] if y >= foot - 1 else ramp[k])
    edge_ = c.copy()
    edge_.outline('K')
    c.px = np.where((edge_.px == FIR['K']) & (c.px > 0), FIR['K'], c.px).astype(np.uint8)
    under = Canvas(w, c.h, FIR)
    shade(under, mid + 1, c.h - 3.5, w * .4)
    return under.paste(c, 0, 0)


def big_conifer(colour=0):
    return conifer(colour, 32, 62, ((0, 20, 8), (12, 34, 11.6), (25, 49, 14.8)))


def trees(s, draw=oak, bank='leaf', grounds='.f,;', c='T', name='round trees'):
    """`T`, the big trees two by two, from one picture of 32 x 48: its first row stands over the tile behind it"""
    t = draw()
    stack = lambda top_shift: _over(t, top_shift)
    cut = lambda canvas, x, row, ground=None, over=False: s.cell([Layer(canvas, bank)], x, row, ground or s.grounds['lawn'], over)
    mid, slid = stack(0), stack(16)
    crown = {g: [cut(t, x, 0, s.meta[s.letters[g]['fill'][0] - 512][:4] if g != '.' else None, True) for x in (0, 1)] for g in grounds if g == '.' or g in s.letters}
    crown['shore'] = crown['.']
    s.letters[c] = {'name': name, 'solid': True, 'level': 0,
                    'trees': {'body': [[cut(t, 0, 1), cut(t, 1, 1)], [cut(mid, 0, 2), cut(mid, 1, 2)]], 'foot': [cut(t, 0, 2), cut(t, 1, 2)],
                              'shift': [cut(slid, 0, 2), cut(slid, 1, 2)], 'crown': crown}}
    s.table['border'] = s.letters[c]['trees']['body']
    s.woods.append((s.letters[c]['trees'], t, bank, s.grounds['lawn']))


def second_tree(t, bank):
    """The same tree grown another way, below the row its crown shares with the first: round trees have their leaves in other clumps, with
    a hollow and a light bough; any other tree is seen from its other side."""
    c = t.copy()
    if bank != 'leaf':
        c.px[16:] = t.px[16:, ::-1]
        return c
    crown = tufts(Canvas(32, 48, LEAF), [(23, 21, 6.2), (8, 21.5, 5.4), (15.5, 25.5, 5), (25.5, 28.5, 5.2), (6.5, 29.5, 5.4), (19.5, 32.5, 5.6), (11, 33.5, 5)], 'lLdD', 'D', (17, 25, 13))
    for x, y in ((13, 21), (14, 21), (15, 21), (14, 22), (15, 22), (16, 22), (15, 23), (12, 29), (13, 29), (13, 30), (14, 30), (22, 26), (21, 26), (21, 27)):
        crown.dot(x, y, 'D')
    for y in range(17, 39):
        for x in range(32):
            if crown.px[y, x] and t.px[y, x] in (1, 2, 3):
                c.px[y, x] = crown.px[y, x]
    return c


def second_trees(s):
    """`other` in a rule of trees: body, foot and shift of a second picture, which the kit takes for some of the trees of a stand"""
    for spec, t, bank, floor in s.woods:
        before = len(s.pieces), dict(s.seen), len(s.meta), dict(s.known)
        o = second_tree(t, bank)
        if len(s.pieces) > 508:
            continue
        cut = lambda canvas, x, row: s.cell([Layer(canvas, bank)], x, row, floor)
        mid, slid = _over(o, 0, t), _over(o, 16, t)
        spec['second'] = {'body': [[cut(o, 0, 1), cut(o, 1, 1)], [cut(mid, 0, 2), cut(mid, 1, 2)]], 'foot': [cut(o, 0, 2), cut(o, 1, 2)],
                         'shift': [cut(slid, 0, 2), cut(slid, 1, 2)]}
        if len(s.pieces) > 512 or len(s.meta) > 512:                  # no room: as if it had never been
            del spec['second']
            undo(s, before)


def undo(s, before):
    """back to `before` = (pieces, seen, tiles, known)"""
    del s.pieces[before[0]:], s.meta[before[2]:], s.attr[before[2]:]
    s.seen, s.known = before[1], before[3]


def _over(t, shift, behind=None):
    """the last row of a tree with the tops of the next row of trees before it, those standing `shift` pixels further"""
    c = t.copy()
    for x in (-32 + shift, shift):
        for j in range(16):
            for i in range(32):
                v = (t if behind is None else behind).px[j, i]
                if v:
                    c.dot(x + i, 32 + j, int(v))
    return c


def slim_conifer(colour=0):
    return conifer(colour, 16, 31, ((0, 9, 4.4), (6, 17, 6.2), (13, 24, 7.8)))


def small_trees(s, draw=slim_conifer, bank='fir', grounds='.f,;', c='n', name='slim conifers'):
    """`n`, trees one wide, from a picture of 16 x 32; one stands before the other in every row"""
    t = draw()
    cut = lambda canvas, row, ground=None, over=False: s.cell([Layer(canvas, bank)], 0, row, ground or s.grounds['lawn'], over)
    turned = t.copy()
    turned.px[16:] = t.px[16:, ::-1]                                  # every other one is seen from its other side
    body, other = t.copy(), turned.copy()
    for y in range(16):
        for x in range(16):
            if t.px[y, x]:
                body.dot(x, 16 + y, int(t.px[y, x])), other.dot(x, 16 + y, int(t.px[y, x]))
    crown = {g: [cut(t, 0, s.meta[s.letters[g]['fill'][0] - 512][:4] if g != '.' else None, True)] * 2 for g in grounds}
    s.letters[c] = {'name': name, 'solid': True, 'level': 0, 'narrow': {'body': [cut(body, 1), cut(other, 1)], 'foot': [cut(t, 1), cut(turned, 1)], 'crown': crown}}


# ---- rock and the whole of it -------------------------------------------------------------------------------------------------------------

ROCK = {' ': 0, 'w': 1, 's': 2, 't': 3, 'u': 4, 'v': 5, 'K': 8, 'a': 9, 'b': 10, 'c': 11, 'd': 12, 'e': 13, 'f': 14}


def tread(x, y, near):
    """broad steps cut in the rock, four to a tile, a cheek of rough stone at either side"""
    for open_, k, lit in ((not near & W, x, 1), (not near & E, 15 - x, 0)):
        if open_ and k < 4:
            joint = y % 8 == (3 if lit else 6)
            return 'K' if k == 3 else 'e' if joint else 'b' if k == 0 else 'a' if k == 1 and lit else 'b' if k == 1 else 'c'
    return ('s', 't', 'u', 'e')[y % 4] if (x * 5 + y // 4 * 7) % 23 else 'v'


WORN = ((('c', ((9, 2), (9, 3), (10, 4), (10, 5), (11, 6), (12, 6), (13, 7))), ('e', ((8, 2), (8, 3), (9, 4), (9, 5), (10, 6), (11, 7), (12, 7), (9, 6), (8, 7)))),   # a crack
        (('a', ((2, 10), (3, 10), (5, 12), (6, 12))), ('c', ((2, 11), (3, 11), (4, 11), (5, 13), (6, 13), (1, 13))), ('e', ((2, 12), (3, 12), (4, 12), (5, 14), (6, 14), (7, 14), (1, 14)))),  # rubble
        ((6, ((3, 7), (4, 7), (5, 7), (6, 7), (2, 6), (4, 6), (7, 5), (1, 4))), (15, ((2, 5), (3, 5), (3, 6), (5, 6), (5, 5), (6, 5), (6, 6), (4, 5), (3, 4), (6, 4))), (7, ((2, 3), (4, 4), (4, 3), (5, 3), (7, 3), (1, 3)))))      # a tuft


def worn(s, c='C', kinds=(0, 1, 2)):
    """a crack, rubble and a tuft for the wide tops of the rock: one piece each"""
    spec = s.letters[c]['rock']
    out = []
    for k in kinds:
        p = Canvas(16, 16, ROCK)
        for colour, dots in WORN[k]:
            for x, y in dots:
                p.dot(x, y, colour)
        out.append(s.cell([Layer(p, 'rock')], 0, 0, s.meta[spec['flat'] - 512][:4], False, 0))
    spec['loose'] = out


QUIET = {'d': ('way', WAY, (((3, 9, 'd'), (4, 9, 'c'), (3, 8, 'a'), (4, 8, 'a'), (10, 4, 'd'), (11, 4, 'c'), (11, 3, 'a'), (6, 13, 'c'), (7, 13, 'd'), (12, 11, 'c')),
                           tuple((x, y, 'c') for x, y in ((1, 3), (3, 3), (4, 3), (6, 4), (7, 4), (9, 4), (10, 5), (12, 5), (13, 5), (2, 10), (3, 10), (5, 11), (6, 11), (8, 11), (9, 12), (11, 12), (12, 12))))),
         'p': ('water', WATER, (((2, 3, 'a'), (3, 3, 'a'), (4, 3, 'a'), (4, 4, '*'), (5, 4, 'a'), (10, 9, 'a'), (11, 9, 'a'), (12, 9, 'a'), (12, 10, 'B'), (13, 10, 'B')), ()))}


def quiet(s, room):
    """the lane's stones and wheel marks, the water's calm: tiles for one place in eleven of a wide ground"""
    for c, name in (('d', 'brown dirt lane'), ('p', 'still water: lake, pond, stream')):
        r = s.letters.get(c, {})
        if r.get('name') != name or 'loose' in r or s.free or not room(1, 1):
            continue
        bank, letters, kinds = QUIET[c]
        draw, r['loose'] = {'d': lane, 'p': lambda x, y, near: 'A' if (x + y * 3) % 31 else 'B'}[c], []
        for dots in kinds:
            p = Canvas(16, 16, letters)
            for y in range(16):
                for x in range(16):
                    p.dot(x, y, draw(x, y, 255))
            for x, y, k in dots:
                p.dot(x, y, k)
            before = len(s.pieces), dict(s.seen), len(s.meta), dict(s.known)
            r['loose'].append(s.cell([Layer(p, bank)], 0, 0, None, False, s.attr[r['blob'][4] - 512] & 0xFF))
            if len(s.pieces) > 512 or len(s.meta) > 512:
                undo(s, before)
                r['loose'].pop()
        if not r['loose']:
            del r['loose']


def turf_on_rock(s, c=':'):
    """The lawn's last tiles before the plain top of a rock: its rim hangs over the stone, ragged, with round corners. For patches of turf on
    the rock (three tiles and more) and all along where lawn and top meet at one height; without it they meet in ruled lines"""
    tile = turf()

    def draw(x, y, near):
        d, side = edge(x, y, near, 9)
        if d < 1:
            return None if d < 0 or (x + y) % 3 else 'G'
        return 'E' if d == 1 and side[:1] != 'n' else 'G' if d == 1 or d == 2 and side[:1] == 's' else 'a' if d == 2 and side[:1] == 'n' and x % 3 else int(tile.px[y, x])
    s.grounds['rock top'] = s.meta[s.letters['C']['rock']['flat'] - 512][:4]
    s.letters[c] = letter(s, 'turf that ends on the rock', 'leaf', LEAF, draw, thin=True, joins='.,;fdTnv<>S#crk', ground='rock top')


def hills(s, stairs=True):
    """`C` rock and its top `m`, `S` stairs, the ledges `v < >`: Hoenn's shapes in GALAR's stone. The rock's sides towards water are left
    out: a row of lawn (or slabs) goes between a cliff and a lake."""
    swap = {2: 'leaf', 3: 'rock', 5: 'way'}
    recolour(s, 'C', swap, without=('against',))
    s.letters['m'] = {'name': 'rock to walk on', 'like': 'C'}
    s.tops = True
    recolour(s, 'v', swap, without=('over',), holds='TnCmWH=')
    recolour(s, '<', swap)
    recolour(s, '>', swap)
    if stairs:
        s.letters['S'] = letter(s, 'stairs', 'rock', ROCK, tread, level=0, ground=None)


def house_shade(s, left):
    """The shade of a house, for the kit to lay by itself (`shade` of the table) on lawn, lane, slabs and cobbles."""
    from build import Layer
    if not s.casts:
        return
    beside = lambda x, y: x < 4 or x == 4 and y % 2 == 0
    before = lambda x, y: y < 3 or y == 3 and x % 2 == 0
    shapes = {'side': beside, 'foot': before, 'top': lambda x, y: beside(x, y) and y >= 1 + x * 1.5, 'corner': lambda x, y: beside(x, y) and before(x, y) and x + y < 6, 'inner': lambda x, y: beside(x, y) or before(x, y)}
    room = lambda: 512 - len(s.pieces) + len(s.free)
    if room() < 6 and not s.free:
        s.squeeze()
    on, inks = {}, {}
    for c, bank, letters, ink in ('.', 'leaf', LEAF, 'G'), ('c', 'way', WAY, 'h'), ('#', 'way', WAY, 't'), ('d', 'way', WAY, 'c'), ('r', 'way', WAY, 'h'):
        r = s.letters.get(c, {})
        tiles = [i for i in ([r['blob'][4]] if r.get('blob') else r.get('fill') or []) + (r.get('loose') or []) if i and i >= 512] if bank in s.banks else []
        for i in tiles:
            low = s.meta[i - 512]
            if (bank, ink) not in inks:
                inks[bank, ink] = 5 if room() >= 5 else 3 if room() >= 3 else 0
            if any(low[4:]) or str(i) in on or len(s.meta) > 507 or not inks[bank, ink]:
                continue
            on[str(i)] = {}
            for name, inside in list(shapes.items())[:inks[bank, ink]]:
                k = Canvas(16, 16, letters)
                k.fill(inside, lambda x, y: ink)
                on[str(i)][name] = s.cell([Layer(k, bank)], 0, 0, low[:4])
    if on:
        s.table['shade'] = {'of': [n for n in s.things if any(n == k or n.startswith(k + ' on ') for k in s.casts)], 'on': on}


def dry(s):
    """what is only ever solid must not say "water": one who rides on the water glides over a solid tile that does (reefs, floes, boats, reeds)"""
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


def rare(s):
    """what lies loose in a wide ground of its own is `rare` to the kit: one tile in eleven"""
    s.letters = {c: {'rare' if k == 'loose' and 'blob' in r else k: v for k, v in r.items()} for c, r in s.letters.items()}


def finish(s):
    """what a set still gets at the end when it has room for it: worn spots on the rock's tops, and turf with a rim of its own upon them"""
    left = lambda pieces, tiles: len(s.pieces) + pieces <= 512 and len(s.meta) + tiles <= 512
    if getattr(s, 'tops', False) and left(3, 3):
        worn(s)
        for c in 'C', 'm':
            if s.letters[c].get('rock'):
                s.letters[c]['rock']['loose'] = s.letters['C']['rock']['loose']
    if getattr(s, 'tops', False) and ':' not in s.letters and left(22, 21):
        turf_on_rock(s)
    quiet(s, left)
    dry(s)
    if 'lawn' not in s.grounds:                                       # caves and rooms
        if hasattr(s, 'fit'):
            s.littered()
            s.fit()
        return s
    lawn = list(s.grounds['lawn'])
    turfs = ''.join(c for c, r in s.letters.items() if r.get('fill') and not r.get('solid') and r['fill'][0] >= 512 and list(s.meta[r['fill'][0] - 512][:4]) == lawn)
    for r in s.letters.values():                                      # a bank ends at whatever grows on the lawn
        for group in [k for k in r.get('against', {}) if '.' in k]:
            r['against'][group + ''.join(c for c in turfs if not any(c in k for k in r['against']))] = r['against'].pop(group)
    if 'quays' in s.letters.get('p', {}).get('name', ''):             # paving runs up to the coping, no turf between
        for c in '#cr%':
            if c in s.letters and 'joins' in s.letters[c]:
                s.letters[c]['joins'] += 'p'
    if hasattr(s, 'fit'):
        house_shade(s, left)
        if not s.free:
            second_trees(s)
        s.fit()
    return s


def country(s, wood=oak, bank='leaf', conifers=True, water=True, rocks=True, flowers=True):
    """The letters every open map of GALAR has, always the same ones: . lawn, tall grass `,`, long grass `;`, daisies `f`, the lane `d`,
    big trees `T`, slim conifers `n`, still water `p`, rock C m, stairs S, ledges v < >"""
    s.letters['.'] = {'name': 'lawn', 'fill': [s.metatile(s.grounds['lawn'], [0] * 4, 0)]}
    grass(s)
    if flowers:
        daisies(s)
    dirt(s)
    if water:
        lake(s)
    trees(s, wood, bank)
    if conifers:
        small_trees(s)
    if rocks:
        hills(s)
    return s
