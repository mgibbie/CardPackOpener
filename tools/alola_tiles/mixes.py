"""Stamps over any ground: the tiles tools/mapkit/mix.py asks for.

    python -B tools/alola_tiles/mixes.py <folder of the data> [--forget AlolaRuin,AlolaIsle] <plan.json ..>

A palm's crown over the edge of a path is a tile of its own, made of pieces that are there already. Nobody can say beforehand which of them
the maps will want, so they are gathered from the plans: this lays the plans, writes what they wanted into mixes.json and says which sets to
build again. Lists only grow at their end, so maps that are laid already keep their numbers. mixes.json speaks of stamps and grounds by name,
because the numbers change with every build: "palm:1,0|s.blob.3" is the palm's tile at 1,0 over the letter s's fourth edge, "e.blob.0/s.blob.4,,," the corner of the earth over sand.
"""
import json
import os
import sys
from collections import Counter

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
FILE = os.path.join(HERE, 'mixes.json')
COVERED, FIRST = 1 << 29, 512


def load():
    if not os.path.exists(FILE):
        return {}
    with open(FILE, encoding='utf8') as f:
        return json.load(f)


def cells(things):
    for name, t in things.items():
        for y, row in enumerate(t['ids']):
            for x, i in enumerate(row):
                if i is not None and i >= 0:
                    yield '%s:%d,%d' % (name, x, y), i


def grounds(letters):
    """('s.blob.3', tile) of everything the letters are drawn with"""
    def walk(v, path):
        if isinstance(v, bool):
            return
        if isinstance(v, int):
            yield path, v
        elif isinstance(v, dict):
            for k, x in v.items():
                if k not in ('solid', 'level', 'on', 'strict', 'also', 'name'):
                    yield from walk(x, '%s.%s' % (path, k))
        elif isinstance(v, list):
            for k, x in enumerate(v):
                yield from walk(x, '%s.%d' % (path, k))
    for c, rule in letters.items():
        yield from walk(rule, c)


class Mixer:
    def __init__(self, s):
        import gamedata
        self.s = s
        self.first = gamedata.tiles(gamedata.GENERAL, gamedata.GENERAL, 'emerald')
        old = gamedata.read('tilesets/emerald_primary_general_metatiles.json')
        self.old = old['metatiles'], old['attributes']
        self.lost = 0
        self.dims = {}                                          # the bank of a room -> {a colour: that colour in the shade}
        r = getattr(s, 'room', None)
        self.shades = {tuple(v): tuple(r.dark[k]) for k, v in r.ground.items()} if r else {}
        votes = {}
        for light, dark in self.shades.items():
            for a, b in zip(light, dark):
                (p, bank), (q, other) = self.pixels(a), self.pixels(b)
                if a != b and bank == other:
                    for u, v in zip(p.flat, q.flat):
                        votes.setdefault(bank, {}).setdefault(int(u), Counter())[int(v)] += 1
        for bank, of in votes.items():                          # the shade most of its pixels take: a rug's gold line may stand a pixel lower in the shade
            best = {u: Counter({v: n for v, n in c.items() if v and v != u}).most_common(1) for u, c in of.items()}
            self.dims[bank] = {u: b[0][0] for u, b in best.items() if b and 2 * b[0][1] > sum(of[u].values())}

    def shaded(self, word):
        """a piece of a room's floor in the shade of what stands on it"""
        px, bank = self.pixels(word)
        dims = self.dims.get(bank, {})
        if not dims or word & 0x3FF < FIRST:
            return word
        px = np.vectorize(lambda v: dims.get(v, v), otypes=[np.uint8])(px)
        same = any(p.tobytes() in self.s.seen for p in (px, px[:, ::-1], px[::-1], px[::-1, ::-1]))
        return self.s.piece(px, next(n for n, k in self.s.banks.items() if k == bank)) if len(self.s.pieces) < 512 or same else word

    def words(self, i):
        m, a = (self.s.meta, self.s.attr) if i >= FIRST else self.old
        i -= FIRST if i >= FIRST else 0
        return m[i][:4], m[i][4:], a[i]

    def pixels(self, word):
        """(8x8 numbers, bank)"""
        i, bank = word & 0x3FF, word >> 12
        if i >= FIRST:
            px = self.s.pieces[i - FIRST]
        else:
            if self.first._pixels is None:
                self.first._load()
            w, _, flat = self.first._pixels[0]
            ox, oy = i % (w // 8) * 8, i // (w // 8) * 8
            px = np.array([[flat[(oy + y) * w + ox + x] for x in range(8)] for y in range(8)], np.uint8)
        px = px[:, ::-1] if word & 0x400 else px
        return px[::-1] if word & 0x800 else px, bank

    def palette(self, bank):
        """its sixteen colours as numbers"""
        own = {k: n for n, k in self.s.banks.items()}
        c = [x.lstrip('#') for x in self.s.general[bank]] if bank < 6 else ['000000'] + list(self.s.colours[own[bank]])
        return np.array([[int(x[k:k + 2], 16) for k in (0, 2, 4)] for x in c], int)

    def one_piece(self, lower, upper, far_off=60):
        """the edge of a ground and the ground under it as one full piece, in the palette of the edge; colours that are not in it go to
        the nearest, and None when one is far off"""
        a, b = self.pixels(lower), self.pixels(upper)
        if b[0].all():                                          # nothing of what is under it shows
            return upper
        if b[1] < 6:
            return None
        base = a[0]
        if a[1] != b[1]:
            have, want = self.palette(b[1]), self.palette(a[1])
            base = np.zeros_like(a[0])
            for v in np.unique(a[0][b[0] == 0]):
                far = np.abs(have[1:] - want[v]).sum(1)
                if far.min() > far_off:
                    return None
                base[a[0] == v] = far.argmin() + 1
        name = next(n for n, k in self.s.banks.items() if k == b[1])
        px = np.where(b[0] > 0, b[0], base).astype(np.uint8)
        same = any(p.tobytes() in self.s.seen for p in (px, px[:, ::-1], px[::-1], px[::-1, ::-1]))
        return self.s.piece(px, name) if len(self.s.pieces) < 512 or same else None

    def laid_on(self, under, top):
        """two upper pieces of one palette as one, clear where both are clear; None when their palettes differ"""
        a, b = self.pixels(under), self.pixels(top)
        if a[1] != b[1] or b[1] < 6:
            return None
        px = np.where(b[0] > 0, b[0], a[0]).astype(np.uint8)
        same = any(p.tobytes() in self.s.seen for p in (px, px[:, ::-1], px[::-1], px[::-1, ::-1]))
        return self.s.piece(px, next(n for n, k in self.s.banks.items() if k == b[1])) if len(self.s.pieces) < 512 or same else None

    def mix(self, tile, bare, grounds, dim=0):
        """the tile over other grounds: one tile for each of its four corners, 0 where it stays as it is"""
        low, up, how = self.words(tile)
        lower, upper, step = list(low), list(up), 0
        for k, ground in enumerate(grounds):
            if not (ground and bare >> k & 1):
                continue
            glow, gup, ghow = self.words(ground)
            step = step or ghow & 0x1FF
            lower[k] = self.shaded(glow[k]) if dim >> k & 1 else glow[k]
            if not up[k]:
                upper[k] = gup[k]
            elif gup[k]:
                whole = self.one_piece(glow[k], gup[k]) if glow[k] else gup[k]
                both = None if whole else self.laid_on(gup[k], up[k])
                if both:                                    # a post on a fence, the lawn seen through both
                    upper[k] = both
                    continue
                if not whole:                               # a wrong ground is seen sooner than a wrong shade
                    whole = self.one_piece(glow[k], gup[k], 999)
                    self.lost += not whole
                lower[k] = whole or lower[k]
        over = not how & COVERED and any(up)
        act = how & 0x1FF or (step if bare == 15 and all(grounds) else 0)
        return self.s.metatile(lower, upper, how & ~(0x1FF | COVERED) | act | (0 if over else COVERED if any(upper) else 0))


def fill(s):
    """finds the bare corners of the set's stamps, and makes the tiles over other grounds: those the set has by another name, then
    those of mixes.json, as many as there is room for"""
    m = Mixer(s)
    named = dict(grounds(s.letters))
    plain = {}                                   # the four lower pieces -> the tiles that are nothing but that ground
    for i in list(dict.fromkeys(named.values())) + list(range(FIRST, FIRST + len(s.meta))) + [1]:
        low, up, _ = m.words(i)
        if not any(up) and all(low):
            plain.setdefault(tuple(low), []).append(i)
    bases = [tuple(g) for g in s.grounds.values()]
    bases += [b for b in m.shades if b not in bases]
    lit = tuple(s.grounds.get('light', ()))
    bare, mix, dims = {}, {}, {}
    edges = [] if m.shades else [i for path, i in grounds({c: r for c, r in s.letters.items() if any(k in r for k in ('blob', 'mask', 'rock'))})]
    tops = [i for t in (s.letters.get('T', {}).get('trees', {}),) for part in (t, t.get('other', {})) for i in part.get('crown', {}).get('.', [])]
    stamps = {i for _, i in cells(s.things)}
    mats = {i for n, i in cells(s.things) if m.shades and n.startswith('mat')}      # a mat's corner may be a rug's corner too: it hides all
    for i in [i for _, i in cells(s.things)] + edges + tops:
        low, up, _ = m.words(i)
        if i in bare or i in mats:
            continue
        most = lambda b: sum(low[k] in (b[k], m.shades.get(b, b)[k]) for k in range(4)) if m.shades else 0
        for base in sorted(bases, key=most, reverse=True):
            shade = m.shades.get(base, base)
            corners = sum(1 << k for k in range(4) if low[k] in (base[k], shade[k]) and low[k])
            if base == lit and not any(up):         # a piece of a beam is light itself, not a stamp that stands in light
                continue
            if corners and (any(up) or i in stamps and corners != 15):
                bare[i] = [corners] + sorted(set(plain.get(base, [])))
                dims[i] = sum(1 << k for k in range(4) if corners >> k & 1 and low[k] != base[k])
                break
    for name, t in s.things.items():             # "palm on sand" is the palm over sand
        head = name.rsplit(' on ', 1)[0]
        if head != name and head in s.things and np.shape(t['ids']) == np.shape(s.things[head]['ids']):
            for a, b in zip(sum(s.things[head]['ids'], []), sum(t['ids'], [])):
                if a != b and a in bare and b in bare:
                    for g in bare[b][1:]:
                        mix.setdefault(a, {})[g] = b
                    for g in bare[a][1:]:
                        mix.setdefault(b, {})[g] = a
    done = dropped = 0
    where = dict(cells(s.things))
    number = lambda g: int(g) if g.isdigit() else named.get(g, where.get(g))
    lines = sorted(load().get(s.name, []), key=lambda l: (l.count('|'), l[:2] != 'T.'))
    known = set(lines)
    more = ['%s|%d' % (cell, plain[tuple(s.grounds[g])][0]) for name, g in getattr(s, 'alias', {}).items() if tuple(s.grounds[g]) in plain
            for cell, _ in cells({name.rsplit(' on ', 1)[0]: s.things[name]})]
    for line in lines + more:                    # `more`: the stamps on their usual other ground, while there is room
        over = '|' in line                       # "stamp|ground", or "a letter's edge/a ground for each corner"
        tile, ground = line.split('|' if over else '/', 1)
        tile = where.get(tile, named.get(tile))
        four = [number(ground)] * 4 if over else [number(g) if g else 0 for g in ground.split(',')]
        key = four[0] if over else ','.join(map(str, four))
        if tile not in bare or None in four or key in bare[tile][1:]:
            continue
        if key not in mix.get(tile, {}):
            if len(s.meta) >= 512:
                dropped += line in known
                continue
            mix.setdefault(tile, {})[key] = m.mix(tile, bare[tile][0], four, dims[tile])
            done += 1
        named.setdefault(line, mix[tile][key])
    if bare:
        s.table['bare'] = {str(i): v for i, v in sorted(bare.items())}
        s.table['mix'] = {str(i): {str(g): t for g, t in v.items()} for i, v in sorted(mix.items())}
    return done, dropped, m.lost


def gather(data, plans):
    """lays the plans and adds what they want; returns {set: how many are new}"""
    import plan
    import sheets
    have, new = load(), {}
    for path in plans:
        with open(path, encoding='utf8') as f:
            if 'plan' not in json.load(f):
                continue
        try:
            p = plan.read(path)
            wanted = plan.Built(p).wanted
        except Exception as e:
            print('%s: %s' % (os.path.basename(path), str(e)[:200]))
            continue
        if not wanted:
            continue
        s, name = p.sheet, p.sheet.secondary
        table = sheets.tables()[(s.game, name) + ((s.primary,) if (s.game, name) not in sheets.tables() else ())]
        name = table.get('like', name)
        stamp, ground = {}, {}
        for where, i in cells(s.things):
            stamp.setdefault(i, where)
        for where, i in grounds(table['letters']):
            ground.setdefault(i, where)
        count = {}
        def name_of(g):
            if isinstance(g, str):
                return ','.join('' if k == '0' else name_of(int(k)) for k in g.split(','))
            if g in ground or g < FIRST:
                return ground.get(g) or str(g)
            if g in stamp:
                return stamp[g]
            for t, v in s.mix.items():
                for k, i in v.items():
                    if i == g:
                        return '%s%s%s' % (stamp.get(t) or name_of(t), '/' if isinstance(k, str) else '|', name_of(k))
            return 'None'
        for x, y, tile, below in wanted:
            line = '%s%s%s' % (stamp.get(tile) or name_of(tile), '/' if isinstance(below, str) else '|', name_of(below))
            count[line] = count.get(line, 0) + 1
        old = have.setdefault(name, [])
        fresh = [l for l in sorted(count, key=lambda l: (-count[l], l)) if l not in old and 'None' not in l]
        old += fresh
        if fresh:
            new[name] = new.get(name, 0) + len(fresh)
    with open(FILE, 'w', encoding='utf8', newline='\n') as f:
        json.dump(dict(sorted(have.items())), f, indent=0, ensure_ascii=False)
        f.write('\n')
    return new


if __name__ == '__main__':
    ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
    sys.path[:0] = [os.path.join(ROOT, 'tools', 'mapkit')]
    if sys.argv[2] == '--forget':                               # a set that is full: its list begins again with the plans given, which must be all it has
        have = load()
        for name in sys.argv.pop(3).split(','):
            have.pop('gTileset_' + name, None)
        with open(FILE, 'w', encoding='utf8', newline='\n') as f:
            json.dump(have, f, indent=0, ensure_ascii=False)
        del sys.argv[2]
    sets = gather(sys.argv[1], sys.argv[2:])
    print('build again: ' + ' '.join('%s (%d)' % kv for kv in sets.items()) if sets else 'nothing new')
