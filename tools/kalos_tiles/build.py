"""Turns pictures into a tileset of the engine's own form, and into a sheet table for tools/mapkit.

A set is a second set for Hoenn's gTileset_General: 512 pieces of 8x8, 512 metatiles, ten palettes at most (6 to 15). Pieces that are
the same but for a flip are kept once, and one piece may be shown in several palettes. A metatile has a lower and an upper layer;
what stands on the ground keeps the ground in the lower one. `over` rows (a roof's top, a tree's crown) are drawn over the player.
"""
import base64
import json
import os

import numpy as np

FIRST = 512
LAWN = [0x2002, 0x2003, 0x2003, 0x2002]                 # General's plain lawn
SAND = [0x5108, 0x5118, 0x5118, 0x5108]                 # and its beach
ROCKFACE = [0x3062, 0x3063, 0x3072, 0x3073]             # and its rock
GENERAL = {'g%d' % i: i for i in range(6)}              # General's own palettes, by number
COVERED = 1 << 29
DOOR, GRASS = 0x69, 0x02


class Layer:
    def __init__(self, canvas, bank):
        self.canvas, self.bank = canvas, bank


class TooMuch(Exception):
    pass


class Set:
    def __init__(self, name, banks, general):
        """banks: {name: 15 colours as 'rrggbb'}; general: palettes 0 to 5 of gTileset_General, '#rrggbb'"""
        self.name = name
        self.banks = {b: 6 + i for i, b in enumerate(banks)}
        if len(banks) > 10:
            raise TooMuch('%s has %d palettes' % (name, len(banks)))
        self.colours = {b: list(c) for b, c in banks.items()}
        self.general = general
        self.pieces, self.seen = [np.zeros((8, 8), np.uint8)], {}
        self.free = []                       # numbers of pieces that may be written over
        self.meta, self.attr, self.known = [], [], {}
        self.letters, self.things, self.table = {}, {}, {}
        self.grounds = {'lawn': LAWN, 'sand': SAND, 'rock': ROCKFACE}
        self.kerbs = {}                      # of a paved ground its straight edges, {name: (left, middle, right)}
        self.old = set()                     # letters and things of a set this one goes on from
        self.used = {}                       # what each thing cost, 'pieces/metatiles'

    def bank(self, b):
        return GENERAL[b] if b in GENERAL else self.banks[b]

    def piece(self, px, bank):
        if not px.any():
            return 0
        for flip, p in ((0, px), (0x400, px[:, ::-1]), (0x800, px[::-1]), (0xC00, px[::-1, ::-1])):
            i = self.seen.get(p.tobytes())
            if i is not None:
                return (FIRST + i) | flip | self.bank(bank) << 12
        if self.free:
            i = self.free.pop(0)
            self.pieces[i] = px.copy()
        else:
            i = len(self.pieces)
            self.pieces.append(px.copy())
        self.seen[px.tobytes()] = i
        return (FIRST + i) | self.bank(bank) << 12

    def metatile(self, lower, upper, attribute):
        if any(0 < t & 0x3FF < FIRST and t >> 12 > 12 for t in (*lower, *upper)):
            raise TooMuch('%s: a piece of General in palette 13 or more; the engine colours those only up to 12' % self.name)
        key = tuple(lower) + tuple(upper) + (attribute,)
        if key not in self.known:
            self.known[key] = len(self.meta)
            self.meta.append(list(lower) + list(upper))
            self.attr.append(attribute)
        return FIRST + self.known[key]

    def cell(self, layers, x, y, ground=None, over=False, behaviour=0):
        """the metatile for the 16x16 at x, y of the layers' pictures, or None when nothing is drawn there"""
        lower, upper, any_ = [0] * 4, [0] * 4, False
        for k in range(4):
            a, b = x * 16 + k % 2 * 8, y * 16 + k // 2 * 8
            stack = []
            for l in layers:
                px = l.canvas.px[b:b + 8, a:a + 8]
                if px.any():
                    any_ = True
                    if px.all():
                        stack = []
                    stack.append((self.piece(px, l.bank), px.all()))
            base = ground[k] if ground else 0
            if over:
                if len(stack) > 1:
                    raise TooMuch('%s: two layers in a row that is over the player, at %d,%d' % (self.name, x, y))
                lower[k], upper[k] = base, stack[0][0] if stack else 0
            elif stack and stack[0][1]:
                lower[k] = stack[0][0]
                upper[k] = stack[1][0] if len(stack) > 1 else 0
            else:
                if len(stack) > 1:
                    raise TooMuch('%s: three layers at %d,%d' % (self.name, x, y))
                lower[k], upper[k] = base, stack[0][0] if stack else 0
            if len(stack) > 2:
                raise TooMuch('%s: three pictures at %d,%d' % (self.name, x, y))
        if not any_:
            return None
        return self.metatile(lower, upper, behaviour | (0 if over else COVERED if any(upper) else 0))

    def know(self, name, blob):
        """the ground of a blob letter, for things to stand on: its middle, and its left and right edge for a gate over a road"""
        left, middle, right = (self.meta[i - FIRST][:4] for i in blob[3:6])
        self.grounds[name], self.kerbs[name] = middle, (left, middle, right)

    def ground_at(self, name, x, road):
        """a gate `road` = (first, last) stands over a road: that ground between those columns, its edges at both, lawn beside it"""
        if not road or name == 'lawn':
            return self.grounds[name]
        left, middle, right = self.kerbs[name]
        return LAWN if not road[0] <= x <= road[1] else left if x == road[0] else right if x == road[1] else middle

    def thing(self, name, layers, over=1, open_=(), door=None, grounds=('lawn',), on=False, behaviour=None, note=None, road=None):
        """A building or a prop. `over`: how many of its top rows are drawn over the player and may be walked behind; `open_`: cells
        [x, y] that are walked on (an arch); `door`: the cell with the door; `road`: see ground_at. One stamp for every ground it may
        stand on."""
        w, h = layers[0].canvas.w // 16, layers[0].canvas.h // 16
        before, m = len(self.pieces), len(self.meta)
        for g in grounds:
            ids, solid, above = [], [], []
            for y in range(h):
                ids.append([]), solid.append([]), above.append([])
                for x in range(w):
                    top = y < over or (x, y) in (behaviour or {}) and behaviour[x, y] == 'over'
                    b = DOOR if door and (x, y) == tuple(door) else 0
                    i = self.cell(layers, x, y, self.ground_at(g, x, road), top, b)
                    ids[-1].append(i)
                    solid[-1].append(0 if i is None or top or (x, y) in open_ or b else 1)
                    above[-1].append(1 if top and i is not None else 0)
            t = {'ids': ids, 'solid': solid, 'over': above}
            if door:
                t['door'] = list(door)
                solid[door[1]][door[0]] = 1            # as in the real maps: a door is solid, and opens when walked into
            if on:
                t['on'] = 1
            if note:
                t['note'] = note
            if g == grounds[0]:
                self.things[name] = t
            if g != 'lawn' and ' on ' not in name:
                self.things['%s on %s' % (name, g)] = t
        self.used[name] = '%d/%d' % (len(self.pieces) - before, len(self.meta) - m)
        return self

    def behind(self, name, house, rows=3):
        """the top of a house whose front nobody sees: it stands behind a hedge or a wall right below it. No new pieces."""
        t = self.things[house]
        self.things[name] = dict({k: t[k][:rows] for k in ('ids', 'solid', 'over')}, note='a hedge or a wall goes right below it, all along')
        return self

    def stand(self, name, canvas, bank, ground, floor=0):
        """furniture of a room: `ground` holds for each of its rows the tile it stands before; the last `floor` rows are not solid"""
        ids, h = [], canvas.h // 16
        for y in range(h):
            ids.append([self.cell([Layer(canvas, bank)], x, y, self.meta[ground[y] - FIRST][:4]) for x in range(canvas.w // 16)])
        self.things[name] = {'ids': ids, 'solid': [[0 if i is None or y >= h - floor else 1 for i in row] for y, row in enumerate(ids)]}

    def ground_tile(self, layers, behaviour=0, ground='lawn'):
        return self.cell(layers, 0, 0, self.grounds[ground] if ground else None, False, behaviour)

    def save(self, data, sheets, notes):
        n = len(self.pieces)
        if n > 512 or len(self.meta) > 512:
            raise TooMuch('%s: %d pieces, %d metatiles' % (self.name, n, len(self.meta)))
        from PIL import Image
        short = file_name(self.name)
        rows = (n + 15) // 16
        flat = np.zeros((rows * 8, 128), np.uint8)
        for i, px in enumerate(self.pieces):
            flat[i // 16 * 8:i // 16 * 8 + 8, i % 16 * 8:i % 16 * 8 + 8] = px
        pals = [list(p) for p in self.general]
        for b in self.colours:
            c = self.colours[b]
            pals.append(['#000000'] + ['#' + x for x in c] + ['#000000'] * (15 - len(c)))
        pals += [['#000000'] * 16 for _ in range(16 - len(pals))]
        table = np.array([[[int(c[k:k + 2], 16) for k in (1, 3, 5)] + [255] for c in p] for p in pals], np.uint8)
        table[:, 0] = 0
        folder = os.path.join(data, 'tilesets')
        os.makedirs(folder, exist_ok=True)
        stem = os.path.join(folder, 'emerald_%s' % short)
        Image.fromarray(np.concatenate([table[b][flat] for b in range(16)])).save(stem + '_tiles.png', optimize=True)
        two = flat.reshape(-1, 2)
        packed = (two[:, 0] << 4 | two[:, 1]).astype(np.uint8).tobytes()
        put(stem + '_pal.json', {'w': 128, 'h': rows * 8, 'idx': base64.b64encode(packed).decode(), 'pals': pals})
        put(os.path.join(folder, 'emerald_secondary_%s_metatiles.json' % short), {'tileset': self.name, 'metatiles': self.meta, 'attributes': self.attr})
        lines = ['"set": %s' % json.dumps(self.name), '"game": "emerald"', '"notes": %s' % json.dumps(notes)]
        lines += ['%s: %s' % (json.dumps(k), json.dumps(v)) for k, v in self.table.items()]
        for part, what in (('letters', self.letters), ('things', self.things)):
            lines.append('"%s": {\n%s\n}' % (part, ',\n'.join('  %s: %s' % (json.dumps(k), json.dumps(v)) for k, v in what.items())))
        with open(os.path.join(sheets, 'kalos_%s.json' % short.replace('kalos_', '')), 'w', encoding='utf8', newline='\n') as f:
            f.write('{\n' + ',\n'.join(lines) + '\n}\n')
        return 'emerald_' + short, n, len(self.meta)


def extend(name, old, banks, primary=None, of=None, keep=None):
    """a real game's second set `old` as it is, its numbers kept, with palettes added in those it leaves free: banks
    {number: (name, colours)}. `of`: the first set it belongs to, when that is not General; `keep`: whose letters and things it goes on from"""
    import gamedata
    import sheets
    if of:
        primary = gamedata.read('tilesets/emerald_%s_pal.json' % file_name(of))['pals'][:6]
    pal = gamedata.read('tilesets/emerald_%s_pal.json' % old)
    metas = gamedata.read('tilesets/emerald_secondary_%s_metatiles.json' % old)
    s = Set(name, dict(banks.get(p, ('%s%d' % (old, p), [c[1:] for c in pal['pals'][p]][1:])) for p in range(6, 16)), primary)
    raw = np.frombuffer(base64.b64decode(pal['idx']), np.uint8)
    flat = np.stack([raw >> 4, raw & 15], 1).reshape(pal['h'], pal['w'])
    s.pieces = [flat[y:y + 8, x:x + 8].copy() for y in range(0, pal['h'], 8) for x in range(0, 128, 8)]
    s.meta, s.attr = [list(m) for m in metas['metatiles']], list(metas['attributes'])
    used = {(t & 0x3FF) - FIRST for m in s.meta for t in m}
    s.free = [i for i in range(1, len(s.pieces)) if i not in used]
    if keep:
        t = sheets.tables()[('emerald', keep) + ((of,) if of else ())]
        s.letters, s.things, s.table = dict(t['letters']), dict(t['things']), {'primary': of}
        s.old = set(s.letters) | set(s.things)
    return s


def put(path, what):
    with open(path, 'w', encoding='utf8', newline='\n') as f:
        json.dump(what, f, separators=(',', ':'))


def file_name(tileset):
    import re
    n = re.sub(r'([a-z0-9])([A-Z])', r'\1_\2', tileset.replace('gTileset_', ''))
    return re.sub(r'([A-Za-z])(\d+)', r'\1_\2', n).lower()
