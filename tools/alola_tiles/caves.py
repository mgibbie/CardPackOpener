"""What the caves of Alola share: Hoenn's cave as the kit knows it, in the colours of each island's rock, with the room of its other
colours given to things of our own.

The cave's plain rock, floor, ledges, stairs, sand and water keep their numbers, so every join of the kit holds. The four other
colours of that set (dark, pale, orange, ice) and its lava are taken out: a set of ours has one colour of rock and four times the things.
"""
import math

import sheets
from alola import recolour
from build import extend, Layer, Set
from canvas import Canvas
from grounds import BLOB, INNER, letter, tile
from joins import far

# the rock's seven steps, light to dark, then four of a light that may shine in it
RAMP = {' ': 0, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '*': 8, 'g': 9, 'G': 10, 'B': 11}
KEPT = ('.', 'C', 'm', 'w', 'q', '~', 's', 'S', 'v', '<', '>', 'o')
THINGS = ('tall rock', 'ladder down', 'ladder up', 'way out', 'cave mouth', 'ladder out of a hole')
# in the order of General's palette 4; see alola.SEA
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


class Cave(Set):
    """a set that goes on from Hoenn's cave and writes over the tiles of it that nothing uses any more"""
    def metatile(self, lower, upper, attribute):
        key = tuple(lower) + tuple(upper) + (attribute,)
        if key in self.known or not self.spare:
            return super().metatile(lower, upper, attribute)
        i = self.spare.pop(0)
        self.meta[i], self.attr[i], self.known[key] = list(lower) + list(upper), attribute, i
        return 512 + i


def rim(brown, ramp):
    """General's brown rock, that rims its waters, in the colours of our rock: the same step of light for each"""
    light_ = lambda c: sum(int(c[-6:][k:k + 2], 16) * v for k, v in ((0, 3), (2, 6), (4, 1)))
    return [min(ramp, key=lambda r: abs(light_(r) - light_(c))) for c in brown[1:]]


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
            if (y, x) in seen or not (0 <= y < 16 and 0 <= x < 16) or px[y, x] not in (3, 4, 5):
                continue
            seen.add((y, x))
            todo += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
        if not seen:
            continue
        for y, x in seen:
            px[y, x] += 1
        s.meta[i - 512][:4] = [s.piece(px[y:y + 8, x:x + 8], 'rock') for y in (0, 8) for x in (0, 8)]


def cave(name, general, ramp, glow='ffffff c8f4ff 6cc8f0 3880d0', water='clear', banks=None):
    """`ramp`: the rock's seven colours, light to dark; `banks`: up to eight palettes of 15 colours for what is drawn on top"""
    banks = {'water': WATER[water].split(), 'rim': rim(general[3], ramp.split()), **(banks or {})}
    free = [7, 8, 9, 10, 11, 12, 13, 14, 15]
    s = extend('gTileset_Alola' + name, 'cave', {6: ('rock', ramp.split() + glow.split()), **{free[i]: kv for i, kv in enumerate(banks.items())}}, general)
    s.__class__ = Cave
    old = sheets.tables()[('emerald', 'gTileset_Cave')]
    s.table = {k: old[k] for k in ('same', 'with', 'walls', 'border')}
    s.letters = {k: {a: b for a, b in old['letters'][k].items() if a != 'also'} for k in KEPT}
    s.things = {k: {a: b for a, b in old['things'][k].items() if a not in ('about', 'seen', 'at')} for k in THINGS}
    keep = numbers(list(s.letters.values())) | numbers([t['ids'] for t in s.things.values()]) | numbers(s.table['border'])
    s.table['same'] = [g for g in s.table['same'] if all(i in keep or i < 512 for i in g)]
    s.spare = [i for i in range(1, len(s.meta)) if i + 512 not in keep]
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


# ---------------------------------------------------------------- light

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
    """a round pool of light: bright inside, a softer rim of one even width"""
    floor = s.grounds['floor']

    def one(near):
        d = lambda x, y: far(x, y, near, 15 if near & 5 and near & 10 else 8)[0]
        return s.ground_tile([Layer(shone(s, [[floor]], lambda x, y: d(x, y) >= 4.5, lambda x, y: d(x, y) >= .4), 'lit')], 0, 'floor')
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
    c = shone(s, rows, lambda x, y: inside(x, y, 5), lambda x, y: inside(x, y, 0))
    lay(s, name, [Layer(c, 'lit')], ['flat'] * (high - 1) + ['face'] + ['floor'] * pool, [[1] * wide] * high + [[0] * wide] * pool, on='C',
        note='its upper %d rows lie on the wall, the %d below them on the floor: the pool of light, walked on' % (high, pool))


def daylight(s, name, wide=7, high=4, mouth=60):
    """the light of an opening in the wall above it: it widens over the floor and dies away; walked on"""
    w, h = wide * 16, high * 16

    def inside(x, y, m):
        return abs(x - w / 2 + .5) <= mouth / 2 + (w - mouth) / 2 * y / h - m and y < h - 1 - m * 3 - (abs(x - w / 2 + .5) / w * 2) ** 2 * 14
    c = shone(s, [[s.grounds['floor']] * wide] * high, lambda x, y: inside(x, y, 5), lambda x, y: inside(x, y, 0))
    lay(s, name, [Layer(c, 'lit')], ['floor'] * high, 0)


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


def trial(s):
    """what every trial site has: the stand and its small brother, blocks' places"""
    import cave_things as t
    s.thing('trial stand', [Layer(t.stand(), 'stone')], 1, grounds=('floor', 'light') if 'light' in s.grounds else ('floor',), on=True)
    s.thing('pedestal', [Layer(t.pedestal(), 'stone')], 1, grounds=('floor',), on=True)
    s.thing('hole for a block', [Layer(t.hole(), 'stone')], 0, grounds=('floor',), on=True)
    s.thing('filled hole', [Layer(t.hole(True), 'stone')], 0, open_=((0, 0),), grounds=('floor',), on=True)


def green(s, grass=True, joins=''):
    import cave_things as t
    s.letters['j'] = letter(s, 'moss, walked on', 'green', t.L, t.moss, ground='floor', joins='g')
    s.know('moss', s.letters['j']['blob'])
    if grass:
        one = lambda near: s.ground_tile([Layer(t.turf(near), 'green')], 0x02, 'moss')
        s.letters['g'] = {'name': 'tall grass on moss, inside a patch of j', 'blob': [one(n) for row in BLOB for n in row]}
    s.thing('fern', [Layer(t.fern(), 'green')], 0, grounds=('floor', 'moss'), on=True)


def rocks(s, *names):
    """the great things of a cave in its own rock, by name"""
    import cave_things as t
    for n in names:
        if n == 'boulder':
            s.thing('boulder', [Layer(t.boulder(), 'rock')], 1, grounds=('floor',), on=True)
        elif n == 'bitten rock':
            s.thing(n, [Layer(t.boulder(64, 64, ((52, 16, 14), (12, 46, 11))), 'rock')], 1, grounds=('floor',), on=True)
            s.thing('small bitten rock', [Layer(t.boulder(32, 32, ((25, 9, 9),), False, 2), 'rock')], 1, grounds=('floor',), on=True)
        elif n == 'bite in the wall':
            lay(s, n, Layer(t.bite(), 'rock'), ['flat', 'face'], on='C')
        elif n == 'crack in the wall':
            lay(s, n, Layer(t.slot(), 'rock'), ['flat', 'flat', 'face'], [[1], [1], [0]], warp=(0, 2), on='C', note='its foot is the way through')
        elif n == 'arch of ribs':
            s.thing(n, [Layer(t.rib_arch(), 'rock')], 3, open_=((1, 3), (2, 3), (3, 3)), grounds=('floor',), on=True, note='walked under, only from north to south')
        elif n == 'stalagmites':
            s.thing(n, [Layer(t.spikes(), 'rock')], 1, grounds=('floor',), on=True)
            s.thing('stalagmite', [Layer(t.spike(), 'rock')], 1, grounds=('floor',), on=True)
        elif n == 'burrow':
            s.thing(n, [Layer(t.burrow(), 'rock')], 0, grounds=('floor',), on=True)
        elif n == 'rubble':
            s.thing(n, [Layer(t.rubble(), 'rock')], 0, grounds=('floor',), on=True)
        elif n == 'block':
            s.thing(n, [Layer(t.block(), 'rock')], 0, grounds=('floor',), on=True)


def crystals(s, bank='gem', grounds=('floor',)):
    import crystal
    for n, c, over in (('large crystal', crystal.big(), 2), ('crystal', crystal.middle(), 1), ('small crystal', crystal.small(), 0)):
        s.thing(n, [Layer(c, bank)], over, grounds=grounds, on=True)


def glow_water(s, bank='day', behaviour=0x10):
    """the letter u: water with a light in its depth"""
    import cave_things as t
    s.letters['u'] = letter(s, 'water with a light far down, surfed on', bank, t.D, t.glowing, behaviour, 'floor', level=1)
    s.letters['u']['loose'] = [s.ground_tile([Layer(tile(255, lambda x, y, near: t.glowing(x, y, near, k), t.D), bank)], behaviour, 'floor') for k in (0, 1, 2, 0, 3, 0)]
    s.know('glow', s.letters['u']['blob'])


def planks(s, bank, over='deep'):
    """the letter p: planks over the dark water"""
    from bridges import pier, pier_joins
    s.letters['p'] = pier(s, bank, 'planks over dark water, walked on', over, '.')
    pier_joins(s, 'q')


def glints(s, bank='gem'):
    """crystals that sit in the wall"""
    import cave_things as t
    lay(s, 'glints in the wall', Layer(t.sparks(), bank), ['flat', 'face'], on='C')


def paste_on(c, h):
    """the same picture with room under it"""
    return Canvas(c.w, h, c.letters).paste(c, 0, 0)
