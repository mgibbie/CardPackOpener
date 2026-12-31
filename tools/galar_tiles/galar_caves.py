"""What Galar's caves share: Hoenn's cave as the kit knows it, in the colours of each cave's own rock, and what stands, lies and hangs there.

The cave's plain rock, floor, ledges, stairs, sand and water keep their numbers, so every join of the kit holds. The set's other
colours of rock and its lava are taken out, which makes room for things of our own. The method is that of the drawer of Alola's caves.
"""
import math

import gamedata
import sheets
from build import extend, Layer, Set
from canvas import Canvas
from galar_soft import grain, past
from grounds import BLOB, E, INNER, letter, N, S, SIDES, THIN_H, THIN_V, tile, W
from gymkit import ball, ellipse, line, polygon

SKIP = ('level', 'solid', 'on', 'strict', 'stands', 'also')


def shown(s, i, swap):
    """General's metatile i with its palettes swapped: {General's number: the name of one of our banks}"""
    words = _metas()['metatiles'][i]
    new = [t & 0xFFF | s.banks[swap[t >> 12]] << 12 if t & 0x3FF and t >> 12 in swap else t for t in words]
    return i if new == words else s.metatile(new[:4], new[4:], _metas()['attributes'][i])


def _metas():
    return gamedata.read('tilesets/emerald_primary_general_metatiles.json')


def general():
    return sheets.tables()[('emerald', gamedata.GENERAL)]


def recolour(s, letters, swap, without=()):
    """the rules of General's letters as they are, their tiles shown in our banks. `without`: letters a rule need not end against"""
    def walk(v, key=None):
        if key in SKIP or isinstance(v, (bool, str)):
            return v
        if isinstance(v, int):
            return shown(s, v, swap)
        if isinstance(v, list):
            return [walk(x) for x in v]
        return {k: walk(x, k) for k, x in v.items() if k != 'also' and not (key == 'against' and k in without)}
    for c in letters:
        s.letters[c] = walk(general()['letters'][c])


RIM = (0, 1, 2, 2, 1, 1, 0, 0, 1, 2, 3, 2, 1, 1, 0, 0)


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


RAMP = {' ': 0, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '*': 8, 'g': 9, 'G': 10, 'B': 11}
KEPT = ('.', 'C', 'm', 'w', 'q', '~', 's', 'S', 'v', '<', '>', 'o')
THINGS = ('tall rock', 'ladder down', 'ladder up', 'way out', 'cave mouth', 'ladder out of a hole')
WATER = {'clear': 'ffffff d4f4f4 9ce0e0 5cc4cc 38a0b0 7cd4dc 20708c 2478a0 205c84 1c4468 c0f0f0 94d8e8 60b8d4 409cc0 73c5a4',
         'deep': 'ffffff b0dcf8 6cacec 3c78c8 2c58a4 4c8ce0 203c80 1c3878 182c64 14224c a0d8fc 5c9ce8 3468c0 2448a0 73c5a4',
         'dim': 'ffffff b8dcd4 80b8b0 508c8c 386c74 64a49c 28505c 2c5464 24424e 1c323c a0d0c4 74aca4 4c8488 386874 73c5a4'}


def numbers(v):
    """every tile number inside a rule"""
    if isinstance(v, bool) or v is None or isinstance(v, str):
        return set()
    if isinstance(v, int):
        return {v} if v >= 512 else set()
    return set().union(*(numbers(x) for x in (v.values() if isinstance(v, dict) else v))) if v else set()


# stones (x, y, half width) and a crack for each litter of the floor
LITTER = ((((4, 5, 2), (11, 10, 1.5), (13, 4, 1)), ()), ((), ((2, 4), (6, 7), (7, 11), (13, 13))), (((9, 7, 2.5), (4, 11, 1.5), (13, 12, 1)), ()))


class Cave(Set):
    """a set that goes on from Hoenn's cave and writes over the tiles of it that nothing uses any more"""
    def metatile(self, lower, upper, attribute):
        key = tuple(lower) + tuple(upper) + (attribute,)
        if key in self.known or not self.spare:
            return super().metatile(lower, upper, attribute)
        i = self.spare.pop(0)
        self.meta[i], self.attr[i], self.known[key] = list(lower) + list(upper), attribute, i
        return 512 + i

    noting = ()

    def thing(self, name, layers, over=1, open_=(), door=None, grounds=('floor',), on=False, **more):
        self.noting = grounds if on else ()
        out = super().thing(name, layers, over, open_, door, grounds[:1] if on else grounds, on, **more)
        self.noting = ()
        return out

    def cell(self, layers, x, y, ground=None, over=False, behaviour=0):
        i = super().cell(layers, x, y, ground, over, behaviour)
        if self.noting and i is not None and ground:
            self.noted.setdefault((id(layers[0].canvas), x, y, over, behaviour), (layers, i, tuple(ground), ('floor',) if self.noting is True else self.noting))
        return i

    def littered(self):
        """what lies on a wide floor, here and there: pebbles, a crack, chips of the rock; as many of them as there is room for"""
        out = []
        for stones, crack in LITTER:
            c = Canvas(16, 16, RAMP)
            for (x, y), (a, b) in zip(crack, crack[1:]):
                line(c, x, y, a, b, .6, '7')
                line(c, x, y + 1, a, b + 1, .5, '4')
            for x, y, r in stones:
                c.fill(lambda i, j: math.hypot(i - x, (j - y) * 1.3) <= r, lambda i, j: '3' if i + j < x + y else '4')
                c.h_line(round(x - r), round(x + r), round(y + r * .8) + 1, '7')
            if len({c.px[j:j + 8, i:i + 8].tobytes() for j in (0, 8) for i in (0, 8)}) + len(self.pieces) - len(self.free) > 512:
                break
            out.append(self.ground_tile([Layer(c, 'rock')], 0, 'floor'))
        if out and 'loose' not in self.letters['.']:
            self.letters['.']['loose'] = out

    def fit(self):
        """The same picture on light and water and their rims, tile by tile, for the kit to choose from (`fits`), so that a crystal never
        brings a square of light onto the bare floor. Which grounds a thing may meet its `grounds` say. Metatiles only, no pieces: first the
        plain middles, then the rims under what is drawn over the player, then the rest, as long as there is room."""
        look = lambda i: (tuple(self.meta[i - 512][:4]), tuple(self.meta[i - 512][4:]))
        groups, on = {k: [n[1]] for k, n in self.noted.items()}, {k: {} for k in self.noted}
        blob = {g: self.letters[c]['blob'] + [i for i in self.letters[c].get('inner', {}).values() if i] for g, c in (('light', 'l'), ('shine', 'U'), ('glow', 'u'), ('floor', '.')) if 'blob' in self.letters.get(c, {})}
        blob['floor'] = [0] * 4 + [513]
        todo = [(k, g, blob[g][4]) for k, n in self.noted.items() for g in n[3] if g in blob]
        for part in ((0, 1, 2), (3, 5), (6, 7, 8), (9, 10, 11, 12)):
            todo += [(k, g, blob[g][r]) for high in (True, False) for k, n in self.noted.items() if k[3] == high for g in n[3] if g in blob and g != 'floor' for r in part if r < len(blob[g])]
        for k, g, i in todo:
            layers, first, had, _ = self.noted[k]
            (lower, upper), (low, up), inside = look(i), look(first), look(blob[g][4])[0]
            bare = [a == b for a, b in zip(low, had)]
            words = [(w if see else a) if not (see and b) else (inside[q] if u else w) for q, (w, u, see, a, b) in enumerate(zip(lower, upper, bare, low, up))], [b or (u if see else 0) for u, see, b in zip(upper, bare, up)]
            if tuple(words[0]) == low and tuple(words[1]) == up:
                continue
            if not self.spare and len(self.meta) >= 512 and tuple(words[0]) + tuple(words[1]) + (self.attr[first - 512],) not in self.known:
                continue
            n = self.metatile(*words, self.attr[first - 512])
            if n not in groups[k]:
                groups[k].append(n)
            on[k][i] = n
        self.table['fits'] = [{'tiles': g, 'on': on[k]} for k, g in groups.items() if len(g) > 1]


def rim(brown, ramp):
    """General's brown rock, that rims its waters, in the colours of our rock: the same step of light for each"""
    light_ = lambda c: sum(int(c[-6:][k:k + 2], 16) * v for k, v in ((0, 3), (2, 6), (4, 1)))
    return [min(ramp, key=lambda r: abs(light_(r) - light_(c))) for c in brown[1:]]


def cave(name, general, ramp, glow='ffffff c8f4ff 6cc8f0 3880d0', water='clear', banks=None):
    """`ramp`: the rock's seven colours, light to dark; `banks`: up to eight palettes of 15 colours for what is drawn on top"""
    banks = {'water': WATER[water].split(), 'rim': rim(general[3], ramp.split()), **(banks or {})}
    free = [7, 8, 9, 10, 11, 12, 13, 14, 15]
    s = extend('gTileset_Galar' + name, 'cave', {6: ('rock', ramp.split() + glow.split()), **{free[i]: kv for i, kv in enumerate(banks.items())}}, general)
    s.__class__ = Cave
    old = sheets.tables()[('emerald', 'gTileset_Cave')]
    s.table = {k: old[k] for k in ('same', 'with', 'walls', 'border')}
    s.letters = {k: {a: b for a, b in old['letters'][k].items() if a != 'also'} for k in KEPT}
    s.things = {k: {a: b for a, b in old['things'][k].items() if a not in ('about', 'seen', 'at')} for k in THINGS}
    keep = numbers(list(s.letters.values())) | numbers([t['ids'] for t in s.things.values()]) | numbers(s.table['border'])
    s.table['same'] = [g for g in s.table['same'] if all(i in keep or i < 512 for i in g)]
    s.spare, s.noted = [i for i in range(1, len(s.meta)) if i + 512 not in keep], {}
    water_ = s.banks['water'] << 12
    for i in keep:                                      # the cave's own water edges in our water
        s.meta[i - 512] = [t & 0xFFF | water_ if t >> 12 == 4 and t & 0x3FF else t for t in s.meta[i - 512]]
    for i in s.spare:
        s.meta[i] = [0] * 8
    used = {(t & 0x3FF) - 512 for m in s.meta for t in m}
    s.free = [i for i in range(1, len(s.pieces)) if i not in used]
    recolour(s, 'w~', {4: 'water', 3: 'rim'})
    corner = s.letters['~']['inner']                   # General's sheet has them the wrong way round
    s.letters['~']['inner'] = {'tl': corner['br'], 'tr': corner['bl'], 'bl': corner['tr'], 'br': corner['tl']}
    s.letters['.'] = {'name': 'cave floor', 'fill': [513]}
    s.grounds = {'floor': s.meta[1][:4], 'face': s.meta[537 - 512][:4], 'flat': s.meta[529 - 512][:4], 'sand': s.meta[s.letters['s']['blob'][4] - 512][4:]}
    s.grounds['deep'] = s.meta[s.letters['q']['blob'][4] - 512][:4]
    deeper(s)
    s.old = set(s.letters) | set(s.things)
    return s


def deeper(s):
    """the floor lies one step deeper in the dark than the top of the rock; so does what shows of it round the corners of a rock"""
    step = lambda px: px + ((px >= 3) & (px <= 5)).astype(px.dtype)
    for p in {(w & 0x3FF) - 512 for w in s.grounds['floor']}:
        s.pieces[p] = step(s.pieces[p])
    s.seen = {q.tobytes(): n for n, q in enumerate(s.pieces) if n and n not in s.free}
    outer = s.letters['C']['rock']['outer']
    for i, corner in [(outer[0], (0, 0)), (outer[2], (0, 15)), (outer[6], (15, 0)), (outer[8], (15, 15))] + [(row[x], (min(y, 1) * 15, min(x, 1) * 15)) for t in ('tall rock', 'cave mouth') for y, row in enumerate(s.things[t]['ids'])
                                                                                                          for x in {0, len(row) - 1}]:
        px = pixels(s, s.meta[i - 512])
        todo, seen, (cy, cx) = [], set(), corner
        for line in ([(cy, abs(cx - k)) for k in range(16)], [(abs(cy - k), cx) for k in range(16)]):
            for y, x in line:                                   # along both borders to the outline
                if px[y, x] > 5:
                    break
                todo.append((y, x))
        while todo:                                             # from the corner to the rock's outline
            y, x = todo.pop()
            if (y, x) in seen or not (0 <= y < 16 and 0 <= x < 16) or px[y, x] not in (3, 4):
                continue
            seen.add((y, x))
            todo += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
        if not seen:
            continue
        for y, x in seen:
            px[y, x] += 1
        s.meta[i - 512][:4] = [s.piece(px[y:y + 8, x:x + 8], 'rock') for y in (0, 8) for x in (0, 8)]


def mix(a, b, t):
    pa, pb = ([int(v[k:k + 2], 16) for k in (0, 2, 4)] for v in (a, b))
    return ''.join('%02x' % round(p + (q - p) * t) for p, q in zip(pa, pb))


def lit(ramp, light='fff4c8', near=.5, half=.24):
    """the bank 'lit': the rock's seven colours in full light, then the same at the light's rim"""
    r = ramp.split()
    return [mix(c, light, near) for c in r] + [mix(c, light, half) for c in r]


def pixels(s, words):
    """a metatile's lower layer as palette numbers"""
    import numpy as np
    out = np.zeros((16, 16), np.uint8)
    for k, t in enumerate(words[:4]):
        if t & 0x3FF >= 512:
            px = s.pieces[(t & 0x3FF) - 512]
            px = px[:, ::-1] if t & 0x400 else px
            px = px[::-1] if t & 0x800 else px
            out[k // 2 * 8:k // 2 * 8 + 8, k % 2 * 8:k % 2 * 8 + 8] = px
    return out


def shone(s, rows, full, half=None):
    """rows of metatiles of the rock as they look where light falls on them: full(x, y) and half(x, y) say where"""
    c = Canvas(len(rows[0]) * 16, len(rows) * 16, RAMP)
    for j, row in enumerate(rows):
        for i, w in enumerate(row):
            px = pixels(s, w)
            for y in range(16):
                for x in range(16):
                    v, a, b = int(px[y, x]), i * 16 + x, j * 16 + y
                    if 1 <= v <= 7:
                        c.px[b, a] = v if full(a, b) else v + 7 if half and half(a, b) else 0
    return c


def light(s, c='l', name='light on the floor, walked on'):
    """a round pool of light: bright inside, a softer rim, both without a hard edge"""
    floor = s.grounds['floor']

    def one(near):
        d = lambda x, y: far(x, y, near, 11 if near & 5 and near & 10 else 9)[0]
        return s.ground_tile([Layer(shone(s, [[floor]], lambda x, y: past(d(x, y), 5.4, 4, x, y), lambda x, y: past(d(x, y), 2, 3.4, x, y)), 'lit')], 0, 'floor')
    s.letters[c] = {'name': name, 'blob': [one(n) for row in BLOB for n in row], 'inner': {k: one(v) for k, v in INNER.items()}, 'joins': 'jgup'}
    s.grounds['light'] = s.meta[s.letters[c]['blob'][4] - 512][:4]


def beam(s, wide=5, high=3, name='beam of light', pool=3):
    """light that falls down a wall and lies on the floor before it in a round pool of `pool` rows, walked on"""
    g = s.grounds
    rows = [[g['flat']] * wide] * (high - 2) + [[g['face']] * wide] * 2 + [[g['floor']] * wide] * pool
    w, h, p = wide * 16, high * 16, pool * 16

    def inside(x, y, m):
        u = abs(x - w / 2 + .5)
        if y < h:
            return u <= w / 2 - 20 - m + 12 * y / h
        v = (y - h) / (p - 1)                                      # widest a third of the way down, closed in a bow
        half = 28 + 11 * math.sin(math.pi * v * 1.5) if v < 1 / 3 else 39 * math.sqrt(max(0, 1 - ((v - 1 / 3) * 1.5) ** 2))
        return u <= half * w / 80 - m and (y - h) < p - 1 - m
    c = shone(s, rows, lambda x, y: inside(x, y, 6.5 - grain(x, y) * 5), lambda x, y: inside(x, y, 1.5 - grain(x, y) * 4))
    lay(s, name, [Layer(c, 'lit')], ['flat'] * (high - 1) + ['face'] + ['floor'] * pool, [[1] * wide] * high + [[0] * wide] * pool, on='C',
        note='its upper %d rows lie on the wall, the %d below them on the floor: the pool of light, walked on' % (high, pool))


def lay(s, name, layers, rows, solid=1, over=0, free=0, warp=None, on=None, behaviour=None, level=None, note=None):
    """a thing with a ground of its own for each of its rows. solid: 1, 0, or rows of 0 and 1; over, free: how many
    rows at the top and at the foot are drawn over the player"""
    layers = [layers] if isinstance(layers, Layer) else layers
    w, h = layers[0].canvas.w // 16, layers[0].canvas.h // 16
    rows = ['face' if r == 'flat' and rows[y + 1:y + 2] == ['face'] else r for y, r in enumerate(rows)]       # a wall's face is two rows high
    if warp and not behaviour:
        behaviour = {tuple(warp): 0x60}         # a doorway: stepped into from any level, and one comes out of it to the south
    ids, shut, above = [], [], []
    for y in range(h):
        high = y < over or y >= h - free
        line = [s.cell(layers, x, y, s.grounds[rows[y] if isinstance(rows[y], str) else rows[y][x]], high, (behaviour or {}).get((x, y), 0)) for x in range(w)]
        ids.append(line)
        shut.append([0 if i is None or high else solid if isinstance(solid, int) else solid[y][x] for x, i in enumerate(line)])
        above.append([int(i is not None and high) for i in line])
    t = {'ids': ids, 'solid': shut}
    if over or free:
        t['over'] = above
    if warp:
        t['warp'] = list(warp)
    if on:
        t['on'] = on
    if level is not None:
        t['elevation'] = level
    if note:
        t['note'] = note
    s.things[name] = t
    s.used[name] = '%dx%d' % (w, h)
    return t


PLANK = '34202c 74c4f0 4898d8 3070b0 28508c e8bc80 c89458 986844 6c4434 ffe894 ecb84c b08058 805438 ffffff 24384c'.split()   # canvas.HOUSE


def glow_water(s, bank='day', behaviour=0x10):
    """the letter u: water with a light in its depth"""
    s.letters['u'] = letter(s, 'water with a light far down, surfed on', bank, D, glowing, behaviour, 'floor', thin=False, level=1)
    s.letters['u']['loose'] = [s.ground_tile([Layer(tile(255, lambda x, y, near: glowing(x, y, near, k), D), bank)], behaviour, 'floor') for k in (0, 1, 2, 0, 3, 0)]
    s.know('glow', s.letters['u']['blob'])
    s.letters['u'].pop('loose')


def shine_water(s, bank='day', behaviour=0x10):
    """the letter U, a round patch of three by three or more inside u: the light of what shines under the water. Bank: its numbers 9 to 11 are three steps of that light"""
    def colour(x, y, near):
        d, _ = far(x, y, near, 16 if near & 5 and near & 10 else 10)
        x, y = fold(x, y)
        ripple = y in (3, 7) and x in ((5, 6, 7), (1, 2))[y == 7]
        return None if not past(d, 2.5, 5, x, y) else 's' if not past(d, 7, 5, x, y) else 'S' if ripple or not past(d, 12, 6, x, y) else 't'
    s.letters['U'] = letter(s, 'the light under the water, inside a patch of u; surfed on', bank, D, colour, behaviour, 'glow', thin=False, level=1)
    s.letters['u']['joins'] = s.letters['u'].get('joins', '') + 'U'
    s.grounds['shine'] = s.meta[s.letters['U']['blob'][4] - 512][:4]


GREEN = '1c2c30 ccdc94 90b868 5c9050 3c6c4c 284c40 d0a474 98704c 60443c c8f0ff 74c4f0 ff94b4 ffec90 ffffff b8dc7c'.split()
L = {' ': 0, **dict(zip('KabcdetTusSpyo', range(1, 15))), 'o': 14, 'm': 15}
RAGGED = (3, 1, 0, 1, 4, 6, 5, 2, 1, 2, 5, 3, 1, 0, 2, 4)
MOSS_LIGHT = {(3, 3), (4, 3), (5, 3), (4, 2), (11, 6), (12, 6), (12, 5), (6, 11), (7, 11), (14, 13), (15, 13), (1, 12)}
MOSS_DARK = {(3, 5), (4, 5), (11, 8), (12, 8), (13, 8), (6, 13), (7, 13), (1, 14), (9, 1), (8, 1)}
DAY = '24304c ffffff d8f4ff a4e0fc 70c4f4 409cdc 2c74bc 1c5490 ffeec0 ecd090 c8a468 946c48 f49484 d85c64 8c3c50'.split()
D = {' ': 0, **dict(zip('K*abcdefsStTrRQ', range(1, 16)))}
GLINTS = ((), ((3, 4, 1), (9, 3, 0), (6, 9, 0), (12, 7, 1), (10, 12, 0), (3, 13, 0)), ((11, 5, 0), (5, 11, 1)), ((4, 3, 0),))


def roots(w=48, h=64):
    """thick roots that have broken through the roof and hang down over the wall; three wide and four high, the last row over the player"""
    c = Canvas(w, h, L)
    for x0, y0, x1, y1, r in ((8, 2, 5, 50, 3.4), (22, 0, 25, 60, 4.4), (38, 3, 41, 46, 3.2), (22, 14, 13, 36, 2.4), (25, 20, 34, 52, 2.4), (8, 24, 2, 40, 1.8), (41, 20, 46, 38, 1.8)):
        steps = int(y1 - y0)
        for k in range(steps + 1):
            t = k / steps
            x = x0 + (x1 - x0) * t + 2.2 * math.sin(t * 7 + x0)
            q = max(1.2, r * (1 - t * .75))
            for i in range(-int(q) - 1, int(q) + 2):
                if abs(i) <= q:
                    c.dot(round(x) + i, y0 + k, 'K' if abs(i) > q - 1 else 't' if i < -q * .2 else 'T' if i < q * .5 else 'u')
    for x, y, r in ((6, 11, 5), (14, 7, 6), (24, 6, 6), (34, 7, 6), (42, 11, 5), (10, 13, 5), (20, 13, 6), (30, 14, 6), (38, 14, 5)):
        ball(c, x, y, r, 'abcd', 'K')
    return c


def vines(w=32, h=32):
    """leaves that hang down a wall"""
    c = Canvas(w, h, L)
    for n, (x, long) in enumerate(((3, 22), (9, 29), (15, 19), (21, 27), (27, 23))):
        for k in range(long):
            a = x + round(math.sin(k / 3 + n))
            c.dot(a, k, 'd')
            if k % 5 == n % 3:
                c.art(a - 3, k - 1, [' bb Kc ', 'bacKbcd', ' dK dd '])
    return c.outline('K', inside=False)


def fern():
    c = Canvas(16, 16, L)
    for x, y, s in ((2, 5, -1), (13, 5, 1), (4, 2, -1), (11, 2, 1), (1, 9, -1), (14, 9, 1)):
        line(c, 7.5, 13, x, y, 1.5, lambda d: 'c' if d < .8 else 'd')
        line(c, 7.5, 12, (x + 7) / 2, y + 1, .7, 'b')
    line(c, 7.5, 14, 7.5, 3, 1.3, 'b')
    return c.outline('K', inside=False)


def turned(near):
    """the neighbours as a mirror shows them"""
    swap = ((1, 1), (2, 8), (4, 4), (8, 2), (16, 128), (32, 64), (64, 32), (128, 16))
    return sum(b for a, b in swap if near & a)


def fold(x, y):
    """the same pixel for all four corners of a tile: what is drawn with it is alike in every mirror and costs a quarter of the pieces"""
    return min(x, 15 - x), min(y, 15 - y)


def moss(x, y, near):
    """a cushion of moss: a ragged round rim that thins out into single tufts"""
    d, side = far(x, y, near, 14 if near & 5 and near & 10 else 9)
    y = 15 - y if y > 7 and near != 255 else y
    x = 15 - x if x > 7 and near != 255 else x             # left and right alike: half the pieces
    k = RAGGED[(x if side in ('n', 's') else y if side in ('w', 'e') else x + 3 * y) % 16]
    if d < k:
        return 'd' if d >= 0 and (x * 5 + y * 3) % 7 == 0 else 'e' if d >= 1 and (x * 5 + y * 3) % 7 == 3 else None
    if d < k + 1:
        return 'e' if side[:1] == 's' else 'd'
    if d < k + 4 and not past(d - k, 2.5, 3, x, y):
        return 'e' if (x + y) % 2 else 'd'
    return 'b' if (x, y) in MOSS_LIGHT else 'd' if (x, y) in MOSS_DARK else 'c'


def spike(w=16, h=32, wide=6.4, tall=27):
    """a stalagmite, wet and lit from the left"""
    c = Canvas(w, h, RAMP)
    cx, foot = (w - 1) / 2, h - 3
    for y in range(foot - tall, foot + 1):
        t = (y - (foot - tall)) / tall
        r = wide * t ** .75 + (.6 if (y // 5) % 2 else 0)
        for x in range(w):
            u = (x - cx) / max(r, .8)
            if abs(u) <= 1:
                k = '1' if u < -.45 and t < .75 else '2' if u < -.1 else '3' if u < .25 else '4' if u < .6 else '5'
                c.dot(x, y, k if y % 6 != 5 else str(min(6, int(k) + 1)))
    ellipse(c, cx, foot, wide + 1, 2.4, '5')
    return c.outline('7')


def spikes():
    """a group of them, two wide and three high"""
    c = Canvas(32, 48, RAMP)
    c.paste(spike(16, 40, 6, 35), 9, 4).paste(spike(16, 28, 5.4, 20), 0, 18).paste(spike(14, 24, 5, 17), 18, 22)
    return c


def opening(x, y, cx, foot, w, h):
    """how deep a pixel lies in a ragged arch"""
    if y > foot:
        return -1
    t = (foot - y) / h
    half = w * (1 - max(0, t) ** 2.6) + 1.6 * math.sin(y / 3.1) + 1.2 * math.sin(y / 1.7 + (x > cx) * 2)
    return min(half - abs(x - cx), (h - (foot - y)) + 2 * math.sin(x / 4))


def mouth(w=48, h=48):
    """a low way out into daylight: three wide and three high, its middle is walked through"""
    c = Canvas(w, h, D)
    cx, foot = 23.5, h - 1
    d = lambda x, y: opening(x, y, cx, foot, 17, 38)
    return c.fill(lambda x, y: d(x, y) >= 0, lambda x, y: 'K' if d(x, y) < 2 else 'e' if d(x, y) < 3.4 else 'c' if d(x, y) < 6 else 'a' if d(x, y) < 9 else '*')


def glowing(x, y, near, which=0):
    """water with a blue light far down; which: how thick the glints swarm"""
    if near != 255:
        x, near = (15 - x, turned(near)) if x > 7 else (x, near)
    d, side = far(x, y, near, 8)
    if d < 0:
        return None
    if d < 1:
        return 'K'
    if d < 3 and side[:1] == 'n' or d < 2:
        return 'f'
    if d < 4:
        return 'e'
    k = (x + 2 * y) % 16 in (0, 1) and x % 8 < 5
    if d < 9:
        return 'c' if k else 'd'
    for px, py, big in GLINTS[which]:
        if (x, y) == (px, py):
            return '*'
        if abs(x - px) + abs(y - py) == 1:
            return 'a' if big else 'b' if y == py else 'c'
        if big and abs(x - px) + abs(y - py) == 2:
            return 'b'
    return 'd' if k and which != 1 else 'c'


def puddle(x, y, near, which=0):
    """rain water a finger deep; which: 0 still, 1 two rings, 2 one wide ring, 3 a drop that has just fallen"""
    if near != 255:
        x, near = (15 - x, turned(near)) if x > 7 else (x, near)
    d, side = far(x, y, near, 11 if near & 5 and near & 10 else 9)
    w = RIM[(x if side in ('n', 's') else y if side in ('w', 'e') else x + y) % 16] * .8
    if d < w:
        return None
    if d < w + 1:
        return 'f' if side[:1] == 'n' else 'b' if side[:1] == 's' and x % 5 else 'e'
    if d < w + 2 and side[:1] == 'n':
        return 'e'
    for cx, cy, r in {1: ((5, 6, 3.6), (11.5, 12, 2)), 2: ((8, 8, 6),), 3: ((10, 5, 2.4),)}.get(which, ()):
        q = math.hypot(x - cx, (y - cy) * 1.7)
        if r - .9 < q < r + .1:
            return 'a' if y < cy else 'b'
        if which != 1 and q < .8:
            return '*'
    return 'c' if y in (4, 11) and (x + y) % 16 < 5 or y == 9 and 9 < x < 13 else 'd'


def boulder(w=48, h=48, bites=(), cracks=True, seed=0):
    """a great rock; bites: (x, y, r) taken out of it by teeth"""
    c = Canvas(w, h, RAMP)
    cx, cy, rx, ry = (w - 1) / 2, h * .54, w / 2 - 1.5, h * .43

    def edge(x, y):
        t = math.atan2(y - cy, x - cx)
        return math.hypot((x - cx) / rx, (y - cy) / ry) * (1 + .05 * math.sin(3 * t + seed) + .04 * math.sin(5 * t + 1 + seed))

    def gone(x, y):
        """inside a bite: how far from its rim, in pixels, or None"""
        best = None
        for bx, by, r in bites:
            t = math.atan2(y - by, x - bx)
            q = r + 1.8 * abs(math.sin(t * 4)) - math.hypot(x - bx, y - by)
            if q > 0 and (best is None or q > best):
                best = q
        return best

    def colour(x, y):
        u, v = (x - cx) / rx, (y - cy) / ry
        g = gone(x, y)
        if g is not None:
            return '7' if g < 1.4 else '5' if g < 4 else '6'
        k = u * .8 + v * 1.1
        return '7' if edge(x, y) > .955 else '1' if k < -1.05 else '2' if k < -.45 else '3' if k < .2 else '4' if k < .8 else '5' if k < 1.25 else '6'
    c.fill(lambda x, y: edge(x, y) <= 1 and y < h - 2, colour)
    if cracks:
        for pts in (((w * .34, h * .2), (w * .42, h * .36), (w * .36, h * .5), (w * .46, h * .66)), ((w * .42, h * .36), (w * .56, h * .42)), ((w * .7, h * .5), (w * .62, h * .66), (w * .68, h * .8))):
            for a, b in zip(pts, pts[1:]):
                line(c, *a, *b, .7, '6')
                line(c, a[0] + 1, a[1] + 1, b[0] + 1, b[1] + 1, .5, '2')
    return c.outline('7')


def rib_arch(w=80, h=64):
    """two ribs of stone that meet over the way; five wide and four high, one walks under it"""
    c = Canvas(w, h, RAMP)
    cx = (w - 1) / 2
    for off, r0 in ((6, 0), (0, 0)):
        for side in (-1, 1):
            for k in range(120):
                t = k / 119
                a = math.radians(4 + 86 * t)
                x, y = cx + side * math.cos(a) * 32, 60 - math.sin(a) * 50 + (0 if off else 0)
                r = 6.6 - 2.6 * t
                if off:
                    continue
                for i in range(-8, 9):
                    for j in range(-8, 9):
                        d = math.hypot(i, j)
                        if d <= r:
                            q = (i * .8 + j) / r
                            px, py = round(x + i), round(y + j)
                            c.dot(px, py, '1' if q < -.75 else '2' if q < -.1 else '3' if q < .4 else '5' if q < .95 else '6')
    for side in (-1, 1):
        for k in range(1, 7):                                # joints, like a spine
            a = math.radians(4 + 13.5 * k)
            for r in range(-5, 6):
                x, y = cx + side * math.cos(a) * (32 + r), 60 - math.sin(a) * (50 + r)
                if c.get(round(x), round(y)):
                    c.dot(round(x), round(y), '6')
    ball(c, cx, 9, 6, '1234', '7')
    return c.outline('7')


def rubble():
    """what fell from the roof: two wide and two high"""
    c = Canvas(32, 32, RAMP)
    for x, y, r in ((16, 11, 7), (9, 19, 7), (23, 19, 7.4), (15, 24, 6), (5, 27, 3.6), (27, 27, 3.4)):
        c.fill(lambda a, b: abs(a - x) * .9 + abs(b - y) <= r * 1.35 and math.hypot(a - x, b - y) <= r, lambda a, b: '1' if (a - x) + (b - y) * 1.4 < -r * .6 else '3' if (a - x) + (b - y) < r * .35 else '5')
        c.outline('7')
    return c


def sparks():
    """crystals set into the rock of a wall: two wide and two high; crystal.SHARD"""
    import crystal
    c = Canvas(32, 32, crystal.SHARD)
    for x, y, big in ((6, 7, 1), (20, 4, 0), (26, 13, 1), (12, 20, 0), (23, 26, 0), (4, 25, 1)):
        c.art(x - 3, y - 3, ['  KK  ', ' K*aK ', 'K*abcK', 'Kabcd K'[:6], ' KcdK ', '  KK  '] if big else [' KK ', 'K*bK', 'KbdK', ' KK '])
    for x, y in ((14, 9), (30, 5), (2, 15), (17, 29)):
        c.dot(x, y, '*').dot(x - 1, y, 'b').dot(x + 1, y, 'b').dot(x, y - 1, 'b').dot(x, y + 1, 'b')
    return c




# ---------------------------------------------------------------- the mines

# five colours of ore and what glows in them; k and K the dark round them, t T u a lantern's brass and wood
GEMS = '1c1c3c ffffff ffb4d8 e0589c ffe08c f09c34 a8f0a0 3cac6c a4e8ff 3c94e0 dcb8ff 8c5cd0 3c3868 c8a064 6c4c38'.split()
G = {' ': 0, **dict(zip('K*rRoOgGbBvVkt' + 'T', range(1, 16)))}
HUES = ('rR', 'oO', 'gG', 'bB', 'vV')


def gem(c, x, y, lean, long, wide, tip, hue=0, bend=0):
    """one crystal, foot at x, y: its lit face, its shaded face and a white edge between; `bend`: pixels until it turns into the next colour, 0 for one colour only"""
    a = math.radians(lean)
    ux, uy, box, inside = math.sin(a), -math.cos(a), int(long + wide + 2), {}
    for j in range(y - box, y + 3):
        for i in range(x - box, x + box):
            dx, dy = i + .5 - x, j + .5 - y
            u, v = dx * ux + dy * uy, dx * -uy + dy * ux
            half = wide if u < long - tip else wide * (long - u) / tip
            if -1.5 <= u <= long and abs(v) <= half:
                r = v / wide
                k = (hue + int(max(0, u + 2.4 * abs(r)) / bend) if bend else hue) % 5
                top = u > long - tip - abs(v + wide * .15) * .5
                inside[i, j] = '*' if -.42 < r < -.2 and u > long * .2 or top and r < -.2 else HUES[k][1] if r > .3 or u < long * .16 else HUES[k][0]
    for (i, j), k in inside.items():
        edge = any((i + p, j + q) not in inside for p, q in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        c.dot(i, j, 'K' if edge else k)
    return c


def gems(w, h, shards, bend=0):
    c = Canvas(w, h, G)
    for one in shards:
        gem(c, *one, bend=bend)
    return c


def ore(which=0):
    """crystals that sit in the wall, each of another colour: two wide and two high"""
    c = Canvas(32, 32, G)
    seats = (((8, 14, -24, 9, 3, 4, 0), (14, 15, 12, 11, 3.4, 5, 1), (25, 9, 30, 7, 2.6, 3, 2), (22, 27, -10, 10, 3.2, 5, 3), (28, 28, 26, 7, 2.6, 3, 4), (6, 28, 4, 7, 2.6, 3, 2)),
             ((9, 10, 10, 8, 2.8, 4, 3), (22, 14, -16, 10, 3.2, 5, 4), (27, 15, 20, 8, 2.6, 4, 0), (10, 28, -20, 9, 3, 4, 1), (16, 28, 14, 11, 3.2, 5, 2), (27, 28, 0, 6, 2.4, 3, 3)))[which]
    for x, y in {(s[0] // 1, s[1]) for s in seats}:
        ellipse(c, x, y, 4.6, 2.2, 'k')
    for one in seats:
        gem(c, *one)
    return c


def rainbow(size='large'):
    """crystals whose colour runs through the rainbow from foot to tip"""
    if size == 'great':                                 # five wide and five high, the picture of a hall
        return gems(80, 80, [(18, 72, -34, 36, 7, 11, 3), (62, 72, 32, 38, 7, 11, 1), (28, 72, -14, 56, 9, 14, 4), (53, 72, 13, 50, 8, 13, 2), (40, 76, 1, 72, 12, 19, 0), (10, 76, -44, 18, 5, 7, 1), (70, 76, 42, 20, 5, 7, 4), (31, 78, -20, 22, 5, 8, 2), (50, 78, 20, 20, 5, 8, 3)], 15)
    if size == 'large':
        return gems(48, 64, [(16, 56, -24, 38, 6, 10, 1), (33, 56, 22, 34, 6, 10, 3), (25, 58, 2, 54, 8, 14, 0), (12, 60, -36, 18, 5, 8, 4), (37, 60, 34, 19, 5, 8, 2), (21, 62, -10, 20, 5, 8, 2)], 12)
    if size == 'middle':
        return gems(32, 48, [(10, 43, -20, 27, 5, 8, 2), (22, 43, 22, 22, 5, 8, 4), (16, 45, 3, 39, 7, 12, 0)], 9)
    return gems(16, 16, [(4, 14, -26, 9, 3, 4, 3), (12, 14, 26, 8, 3, 4, 1), (8, 14, 0, 13, 3.4, 5, 0)], 5)


def lantern(high=48):
    """a post with an arm, a mine lantern on it: two wide and three high; the light on the floor is the letter l"""
    c = Canvas(32, high, G)
    c.rect(20, 6, 24, high - 3, 'T').v_line(21, 6, high - 3, 't').v_line(19, 6, high - 3, 'K').v_line(25, 6, high - 3, 'K')
    c.box(17, high - 5, 27, high - 2, 'K', 'T').h_line(18, 26, high - 4, 't')
    c.box(6, 4, 27, 8, 'K', 'T').h_line(7, 26, 5, 't')
    for k in range(6):
        c.dot(13 + k, 9 + k, 'K').dot(14 + k, 9 + k, 't').dot(15 + k, 9 + k, 'K')
    return c.paste(lamp(), 2, 9)


def lamp():
    """the lantern itself, twelve wide"""
    c = Canvas(14, 19, G).art(0, 0, ['      KK      ', '     K  K     ', '      KK      ', '    KKKKKK    ', '   KttttTTK   ', '  KKKKKKKKKK  '])
    c.box(2, 5, 11, 15, 'K', 'O').rect(4, 7, 9, 14, 'o').rect(5, 8, 8, 13, '*').v_line(3, 6, 14, 'o')
    return c.box(1, 15, 12, 18, 'K', 'T').h_line(2, 9, 16, 't')


def wall_lamp():
    """the same lantern on a hook in the rock: one wide, two high"""
    c = Canvas(16, 32, G)
    c.rect(6, 2, 10, 4, 'T').h_line(6, 10, 1, 'K').h_line(6, 10, 5, 'K')
    return c.paste(lamp(), 1, 5)


def crates():
    """boxes for ore and a barrel, two wide and two high; canvas.HOUSE's order"""
    import crystal
    c = Canvas(32, 32, crystal.SHARD)
    for x, y, w, h in ((1, 14, 17, 17), (5, 2, 14, 14)):
        c.box(x, y, x + w, y + h, 'K', 'W').h_line(x + 1, x + w - 1, y + 1, 'w').box(x + 3, y + 4, x + w - 3, y + h - 3, 'v', 'W')
        for k in range(h - 8):
            c.dot(x + 4 + k, y + 5 + k, 'v').dot(x + 5 + k, y + 5 + k, 'V')
        c.v_line(x + w - 1, y + 2, y + h - 1, 'V')
    for y in range(13, 31):                             # the barrel
        half = 4 + (1 if 15 < y < 29 else 0)
        for x in range(25 - half, 26 + half):
            hoop = y in (17, 26)
            k = (x - 25 + half) / (2 * half)
            c.dot(x, y, 'K' if k in (0, 1) or y == 30 else ('v' if k < .4 else 'V') if hoop else 'w' if k < .25 else 'W' if k < .6 else 'v' if k < .8 else 'V')
    ellipse(c, 25, 13, 4.6, 2, 'K')
    return ellipse(c, 25, 13, 3.6, 1.2, 'V')


def track(near):
    """crystal.track with sleepers light enough to be seen on a dark floor"""
    import crystal
    if near in (2, 4):                                   # an end is the mirror of the other
        c, other = Canvas(16, 16, crystal.SHARD), track({2: 8, 4: 1}[near])
        c.px[:] = other.px[:, ::-1] if near == 2 else other.px[::-1]
        return c
    c = crystal.track(near)
    if near in (7, 11, 13, 14):                          # a fork: the rail that is not crossed runs on in front of the branch
        k = {11: ('h', 11), 14: ('h', 3), 13: ('v', 3), 7: ('v', 3)}[near]
        for a in range(16):
            for w, t in ((0, 'i'), (1, 'j')):
                c.dot(*((a, k[1] + w) if k[0] == 'h' else (k[1] + w, a)), t)
    if near in (1, 8):                                   # where the rails end: a beam with two buffers across them
        for y in range(16):
            for x in range(16):
                if {1: y > 9, 8: x > 9}[near]:
                    c.dot(x, y, 0)
        if near == 1:
            y = 7
            c.box(0, y, 15, y + 5, 'K', 'W').h_line(1, 14, y + 1, 'w').h_line(1, 14, y + 4, 'V')
            for x in (3, 11):
                c.rect(x, y + 2, x + 1, y + 3, 'i')
        else:
            x = 7
            c.box(x, 0, x + 5, 15, 'K', 'W').v_line(x + 1, 1, 14, 'w').v_line(x + 4, 1, 14, 'V')
            for y in (3, 11):
                c.rect(x + 2, y, x + 3, y + 1, 'i')
    old = c.px.copy()
    for a, b in (('V', 'v'), ('v', 'W'), ('K', 'V')):
        c.px[old == c.n(a)] = c.n(b)
    return c


def cart_on_rails():
    import crystal
    c = Canvas(32, 32, crystal.SHARD)
    return c.paste(track(10), 0, 16).paste(track(10), 16, 16).paste(crystal.cart(), 0, -1)


def trestle():
    """rails that lead over a gap on timber props: four wide and four high; it goes on to both sides, wall to wall"""
    import crystal
    c = Canvas(64, 64, crystal.SHARD)
    for x0 in (4, 36):                                  # two bents, each of two legs and a cross
        for a, b, lit_ in ((x0 + 4, x0 + 20, 'v'), (x0 + 20, x0 + 4, 'W')):
            for k in range(40):
                x = round(a + (b - a) * k / 39)
                c.rect(x - 1, 20 + k, x + 2, 20 + k, lit_).dot(x - 2, 20 + k, 'K').dot(x + 3, 20 + k, 'K')
        for x in (x0, x0 + 20):
            c.box(x, 16, x + 6, 62, 'K', 'W').v_line(x + 1, 17, 61, 'w').v_line(x + 4, 17, 61, 'v').v_line(x + 5, 17, 61, 'V').h_line(x + 1, x + 5, 61, 'V')
        c.box(x0 - 2, 38, x0 + 28, 43, 'K', 'W').h_line(x0 - 1, x0 + 27, 39, 'w').h_line(x0 - 1, x0 + 27, 42, 'V')
    c.rect(0, 14, 63, 19, 'W').h_line(0, 63, 13, 'K').h_line(0, 63, 14, 'w').h_line(0, 63, 18, 'v').h_line(0, 63, 19, 'V').h_line(0, 63, 20, 'K')
    for x in range(0, 64, 8):                           # sleepers' heads, two rails
        c.rect(x + 1, 3, x + 5, 13, 'v').h_line(x + 1, x + 5, 3, 'W').v_line(x + 1, 3, 13, 'W').v_line(x + 6, 3, 13, 'K').h_line(x + 1, x + 5, 13, 'V')
    for y in (4, 10):
        c.h_line(0, 63, y, 'i').h_line(0, 63, y + 1, 'j').h_line(0, 63, y + 2, 'K')
    return c


def mine(s, bank='mine', high=True, boxes=True):
    """rails t, carts, timber, crates, lanterns; `bank` in the order of crystal.SHARD"""
    import crystal
    s.letters['t'] = {'name': 'mine track, walked on', 'mask': {k: s.ground_tile([Layer(track(v), bank)], 0, 'floor') for k, v in SIDES.items()}}
    s.thing('mine cart', [Layer(crystal.cart(), bank)], 1, grounds=('floor',), on=True)
    s.thing('mine timber', [Layer(crystal.timber(), bank)], 2, open_=[(1, 2)], grounds=('floor',), on=True, note='its middle is walked through; the rails do not lead under it')
    if high:
        s.thing('mine cart on rails', [Layer(cart_on_rails(), bank)], 0, grounds=('floor',), on=True, note='its lower row stands on a level run of t; the rails go on from both sides')
        s.thing('rail trestle', [Layer(trestle(), bank)], 0, grounds=('floor',), on=True, note='set side by side from wall to wall; nobody walks on it or under it')
    if boxes:
        s.thing('crates', [Layer(crates(), bank)], 1, grounds=('floor',), on=True)
    s.thing('mine lantern', [Layer(lantern(), 'gem')], 2, grounds=('floor', 'light'), on=True)
    lay(s, 'lantern on the wall', Layer(wall_lamp(), 'gem'), ['flat', 'face'], on='C')


def ores(s):
    for k in (0, 1):
        lay(s, 'ore in the wall %d' % (k + 1), Layer(ore(k), 'gem'), ['flat', 'face'], on='C', note='its lower row lies on the wall\'s foot')
