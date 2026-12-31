"""Room in a set: 512 pieces and 512 metatiles are soon full, so what is not used goes, and pieces that can hardly be told apart are one.

`Set` is tools/kalos_tiles' Set, but when its pieces run out it draws with one what two show that differ in a few dots (`relieve`), keeping
all numbers. `compact` at the end drops metatiles and pieces nothing is drawn with, and numbers the rest anew.
"""
import numpy as np

import build
from build import FIRST

STEPS = (120, 240, 320, 400, 480, 560, 640, 760)               # how far apart two pieces may be: the summed difference of their colours; 640 is about two dots of 64 black for white
QUIET = ('level', 'solid', 'on', 'strict', 'name', 'doors', 'door', 'note')


class Set(build.Set):
    worst = 0

    def cell(self, *a, **k):
        if 512 - len(self.pieces) + len(self.free) < 9:
            self.relieve(12)
        return super().cell(*a, **k)

    def relieve(self, count):
        """frees `count` pieces, the most alike first; raises TooMuch when they differ too much"""
        used = {(w & 0x3FF) - FIRST for m in self.meta for w in m} | {(w & 0x3FF) - FIRST for g in self.grounds.values() for w in g}
        gone = {}
        idle = [p for p in range(1, len(self.pieces)) if p not in used and p not in self.free]
        self._free(idle)
        for limit in STEPS:
            while len(idle) + len(gone) < count:
                now, stands = {}, set()
                for d, p, q, flip in alike(self, limit):
                    if len(idle) + len(gone) + len(now) >= count:
                        break
                    if p not in now and q not in now and p not in stands:
                        now[p] = q, flip
                        stands.add(q)
                        self.worst = max(self.worst, d)
                if not now:
                    break
                self._merge(now)
                gone.update(now)
        if 512 - len(self.pieces) + len(self.free) < 9:
            raise build.TooMuch('%s is full: %d pieces' % (self.name, len(self.pieces)))

    def _free(self, ps):
        ps = set(ps)
        self.seen = {k: n for k, n in self.seen.items() if n not in ps}
        self.free += sorted(ps)

    def _merge(self, gone):
        def word(w):
            p = (w & 0x3FF) - FIRST
            return (w & ~0x3FF ^ gone[p][1]) | FIRST + gone[p][0] if p in gone else w
        self.meta = [[word(w) for w in m] for m in self.meta]
        self.grounds = {k: [word(w) for w in g] for k, g in self.grounds.items()}
        self.kerbs = {k: tuple([word(w) for w in g] for g in v) for k, v in self.kerbs.items()}
        self.known = {}
        for n, (m, a) in enumerate(zip(self.meta, self.attr)):
            self.known.setdefault(tuple(m) + (a,), n)
        self._free(gone)


def alike(s, limit):
    """[(how far apart, piece, the piece that can stand for it, flips)], the closest first, of pieces shown in the same palettes"""
    banks = {}
    for words in s.meta:
        for w in words:
            if w & 0x3FF > FIRST:
                banks.setdefault((w & 0x3FF) - FIRST, set()).add(w >> 12)
    names, by, out = {v: k for k, v in s.banks.items()}, {}, []
    for p, v in banks.items():
        by.setdefault(tuple(sorted(v)), []).append(p)
    for v, ps in by.items():
        ps.sort()
        table = []
        for b in v:
            c = [x.lstrip('#') for x in s.general[b]] if b < 6 else ['000000'] + list(s.colours[names[b]])
            c = np.array([[int(x[k:k + 2], 16) for k in (0, 2, 4)] for x in c] + [[0, 0, 0]] * (16 - len(c)), np.int32)
            c[0] = -400
            table.append(c)
        look = np.stack([np.stack([c[s.pieces[p]] for c in table]) for p in ps])           # piece, palette, y, x, rgb
        for flip, turned in ((0, look), (0x400, look[:, :, :, ::-1]), (0x800, look[:, :, ::-1]), (0xC00, look[:, :, ::-1, ::-1])):
            for j in range(1, len(ps)):
                d = np.abs(look[:j] - turned[j]).sum((1, 2, 3, 4)) / len(v)
                k = int(d.argmin())
                if d[k] <= limit:
                    out.append((float(d[k]), ps[j], ps[k], flip))
    return sorted(out)


def used(s):
    """the metatiles of the set that a letter or a thing is drawn with, in order"""
    out = set()

    def walk(v, key=None):
        if isinstance(v, bool) or key in QUIET:
            return
        if isinstance(v, int):
            if v >= FIRST:
                out.add(v)
        elif isinstance(v, dict):
            for k, x in v.items():
                walk(x, k)
        elif isinstance(v, list):
            for x in v:
                walk(x, key)
    walk(s.letters)
    for t in s.things.values():
        walk(t['ids'])
    walk(s.table)
    return sorted(i for i in out if i < FIRST + len(s.meta))


def compact(s):
    """drops the metatiles and the pieces nothing is drawn with any more"""
    keep = used(s)
    words = [w for i in keep for w in s.meta[i - FIRST]] + [w for g in s.grounds.values() for w in g] + [w for k in s.kerbs.values() for g in k for w in g]
    pieces = [0] + sorted({(w & 0x3FF) - FIRST for w in words if w & 0x3FF > FIRST})
    new, at = {FIRST + p: FIRST + n for n, p in enumerate(pieces)}, {i: FIRST + n for n, i in enumerate(keep)}
    word = lambda w: w & ~0x3FF | new[w & 0x3FF] if w & 0x3FF >= FIRST else w
    s.meta = [[word(w) for w in s.meta[i - FIRST]] for i in keep]
    s.attr = [s.attr[i - FIRST] for i in keep]
    s.known = {}
    for n, (m, a) in enumerate(zip(s.meta, s.attr)):
        s.known.setdefault(tuple(m) + (a,), n)
    s.pieces, s.free = [s.pieces[p] for p in pieces], []
    s.seen = {p.tobytes(): n for n, p in enumerate(s.pieces) if n}
    s.grounds = {k: [word(w) for w in g] for k, g in s.grounds.items()}
    s.kerbs = {k: tuple([word(w) for w in g] for g in v) for k, v in s.kerbs.items()}

    def walk(v, key=None):
        if isinstance(v, bool) or key in QUIET:
            return v
        if isinstance(v, int):
            return at[v] if v >= FIRST else v
        if isinstance(v, dict):
            return {k: walk(x, k) for k, x in v.items()}
        return [walk(x, key) for x in v] if isinstance(v, list) else v
    s.letters = walk(s.letters)
    for t in {id(t): t for t in s.things.values()}.values():    # one stamp may have two names
        t['ids'] = walk(t['ids'])
    s.table = walk(s.table)
    if getattr(s, 'spare', None):
        s.spare = []                                           # a cave's empty tiles are gone too


def one_stamp(s):
    """"palm on paving" is the palm again: mixes.py lays the ground under it where a map wants it. Returns {stamp: its ground's tile} """
    out = {}
    for name in list(s.things):
        head, ground = (name.rsplit(' on ', 1) + [None])[:2]
        a, b = s.things.get(head), s.things[name]
        if not ground or not a or head == name or np.shape(a['ids']) != np.shape(b['ids']) or ground not in s.grounds:
            continue
        cells = [(x, y) for p, q in zip(a['ids'], b['ids']) for x, y in zip(p, q)]
        if any((x is None) != (y is None) for x, y in cells):
            continue
        if all(x == y or s.meta[x - FIRST][4:] == s.meta[y - FIRST][4:] and s.attr[x - FIRST] == s.attr[y - FIRST] for x, y in cells if x is not None):
            b['ids'] = [list(r) for r in a['ids']]
            out[name] = ground
    return out
