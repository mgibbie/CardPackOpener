"""What the big halls of Kalos have in common: laboratory.py, powerhouse.py, station.py, aquarium.py.

A hall has rooms inside a room. Its walls are the wall of a house (two rows seen from the front) and the top of a wall (a cap, one
tile wide, seen from above) that runs between the rooms and round the whole; outside it is black. A few of Hoenn's own pieces of
furniture come from its sets Facility and Lab, their colours with them, as rooms.py has them from GenericBuilding.
"""
import base64

import numpy as np

import gamedata
from build import COVERED, FIRST, Layer, Set
from canvas import Canvas
from furniture import GEAR

STAIR, MAT, DISC = 0x60, 0x65, 0x67
WALK = {'right': 0x40, 'left': 0x41, 'up': 0x42, 'down': 0x43}      # ground that carries you one step its own way (overworld/forced_moves.js)
AGAINST = ('top', 'low', 'floor')            # the three rows of what stands against the wall


def tile(letters, colour):
    return Canvas(16, 16, letters).fill(lambda x, y: True, colour)


def cap(near, letters, tones):
    """the top of a wall from above, one wide; near: which of N E S W it goes on to; tones: line, light, body, shade"""
    line, light, body, shade = tones
    n, e, s, w = (k in near for k in 'NESW')
    c = Canvas(16, 16, letters).rect(0, 0, 15, 15, body)
    if not s:
        c.h_line(0, 15, 15, shade).h_line(0, 15, 14, shade)
    if not e:
        c.v_line(14, 0, 15, shade).v_line(15, 0, 15, line)
    if not w:
        c.v_line(1, 0, 15, light).v_line(0, 0, 15, line)
    if not n:
        c.h_line(1 - w, 14 + e, 1, light).h_line(0, 15, 0, line)
    if e and s:
        c.dot(15, 15, line).dot(14, 15, shade).dot(15, 14, shade)
    if w and s:
        c.dot(0, 15, line).dot(0, 14, shade).dot(1, 15, light)
    if n and e:
        c.dot(15, 0, line).dot(15, 1, light).dot(14, 0, shade)
    if n and w:
        c.dot(0, 0, line).dot(0, 1, light).dot(1, 0, light)
    return c


MASKS = [''.join(k for i, k in enumerate('NESW') if m >> i & 1) for m in range(16)]


class Hall(Set):
    def __init__(self, name, banks, old=()):
        """old: {short name: (Hoenn's set, the palettes of it that are used)}"""
        self.olds, all_ = {}, {}
        for short, (which, pals) in dict(old).items():
            p = gamedata.read('tilesets/emerald_%s_pal.json' % which)
            raw = np.frombuffer(base64.b64decode(p['idx']), np.uint8)
            flat = np.stack([raw >> 4, raw & 15], 1).reshape(p['h'], p['w'])
            self.olds[short] = flat, gamedata.read('tilesets/emerald_secondary_%s_metatiles.json' % which)['metatiles']
            all_.update({'%s%d' % (short, k): [c[1:] for c in p['pals'][k]][1:] for k in pals})
        all_.update(banks)
        super().__init__(name, all_, gamedata.read('tilesets/emerald_building_pal.json')['pals'][:6])
        self.table = {'primary': 'gTileset_Building'}
        self.rows = {}                                  # (look, row): the four words of the ground there

    # ---- the ground ----
    def plain(self, letters, bank, colour, behaviour=0):
        return self.ground_tile([Layer(tile(letters, colour), bank)], behaviour, None)

    def learn(self, look, row, i):
        self.rows[look, row] = self.meta[i - FIRST][:4]
        return i

    def wall(self, look, letter, bank, letters, top, low, what):
        t, l = (self.learn(look, r, self.plain(letters, bank, c)) for r, c in (('top', top), ('low', low)))
        self.letters[letter] = {'name': what + ', 2 rows', 'solid': True, 'edges': True, 'blob': [t] * 3 + [l] * 6, 'thin': {'h': [l] * 3}}

    def floor(self, look, letter, bank, letters, colour, shade, what, joins=''):
        """shade: {colour: the colour it has in the shadow under the wall}"""
        dim = lambda x, y: shade.get(colour(x, y), colour(x, y)) if y < 6 else colour(x, y)
        u, b = self.learn(look, 'floor', self.plain(letters, bank, dim)), self.learn(look, 'open', self.plain(letters, bank, colour))
        self.letters[letter] = {'name': what, 'edges': True, 'joins': joins, 'blob': [u] * 3 + [b] * 6, 'thin': {'v': [u, b, b], 'h': [u] * 3, 'one': u}}

    def lines(self, letter, what, bank, draw, ground=None, solid=True, behaviour=0, **rule):
        """a letter that is drawn by which of its four neighbours are the same: draw(near) -> Canvas; ground: (look, row) under it"""
        words = self.rows[ground] if ground else None
        self.letters[letter] = {'name': what, 'mask': {m: self.cell([Layer(draw(m), bank)], 0, 0, words, False, behaviour) for m in MASKS}, **rule}
        if solid:
            self.letters[letter]['solid'] = True

    def edged(self, letter, what, base, edge, bank, joins='', solid=False, behaviour=0, look=None):
        """ground with an edge where it ends: base, one tile (a Canvas with its palette) or base(sides); edge(sides) -> a clear Canvas to lie
        over it, sides: which of N E S W are open, or 'nw' 'ne' 'sw' 'se' for a corner that only the slanting neighbour opens"""
        def cell(sides):
            under, over = base(sides) if callable(base) else base, edge(sides) if sides else None
            return self.cell([Layer(*under)] + ([Layer(over, bank)] if over is not None and over.px.any() else []), 0, 0, None, False, behaviour)
        rule = {'name': what, 'edges': True, 'joins': joins, 'blob': [cell(a + b) for a in ('N', '', 'S') for b in ('W', '', 'E')],
                'thin': {'v': [cell(a + 'WE') for a in ('N', '', 'S')], 'h': [cell('NS' + a) for a in ('W', '', 'E')], 'one': cell('NSWE')}}
        rule['inner'] = {k: cell(c) for k, c in (('tl', 'nw'), ('tr', 'ne'), ('bl', 'sw'), ('br', 'se'))}
        if solid:
            rule['solid'] = True
        if look:
            self.learn(look, 'open', rule['blob'][4])
            self.learn(look, 'floor', rule['blob'][1])
        self.letters[letter] = rule

    def cap(self, letter, bank, letters, tones, what):
        self.lines(letter, what, bank, lambda m: cap(m, letters, tones))

    # ---- what stands on it ----
    def put(self, name, layers, rows, looks, solid=None, over=(), door=None, doors=None, behaviour=None, note=None, on=False):
        """layers: a Canvas with its palette, or several; rows: on which ground each row stands; looks: one stamp for each, the first
        under the bare name; over: rows drawn over the player, walked behind"""
        layers = [Layer(*l) for l in layers]
        w, h = layers[0].canvas.w // 16, layers[0].canvas.h // 16
        before, m = len(self.pieces), len(self.meta)
        for look in looks:
            ids = [[self.cell(layers, x, y, self.rows[look, rows[y]] if (look, rows[y]) in self.rows else None, y in over, (behaviour or {}).get((x, y), 0)) for x in range(w)]
                   for y in range(h)]
            hard = [[0 if ids[y][x] is None or y in over else solid[y][x] if solid else 1 for x in range(w)] for y in range(h)]
            t = {'ids': ids, 'solid': hard}
            if over:
                t['over'] = [[1 if y in over and i is not None else 0 for i in row] for y, row in enumerate(ids)]
            if door:
                t['door'] = list(door)
            if doors:
                t['doors'] = [list(d) for d in doors]
            if note:
                t['note'] = note
            if on:
                t['on'] = 1
            self.things[name if look == looks[0] else '%s on %s' % (name, look)] = t
        self.used[name] = '%d/%d' % (len(self.pieces) - before, len(self.meta) - m)

    def word(self, short, t):
        """a word of one of Hoenn's sets in this one"""
        i, flip = (t & 0x3FF) - 512, t & 0xC00
        if i < 0:
            return t
        flat, _ = self.olds[short]
        n = self.piece(flat[i // 16 * 8:i // 16 * 8 + 8, i % 16 * 8:i % 16 * 8 + 8], '%s%d' % (short, t >> 12))
        return n ^ flip if n else 0

    def hoenn(self, name, short, ids, rows, looks, solid=None, over=(), door=None, behaviour=None, lower=False):
        """furniture of one of Hoenn's sets: the upper layer of its metatiles, on this set's own ground"""
        before, m = len(self.pieces), len(self.meta)
        for look in looks:
            out = []
            for y, row in enumerate(ids):
                out.append([])
                for x, i in enumerate(row):
                    if i is None:
                        out[-1].append(None)
                        continue
                    old = self.olds[short][1][i - FIRST]
                    words, ground = [self.word(short, t) for t in old[4:]], self.rows[look, rows[y]]
                    if lower:                                   # its picture lies in the lower layer
                        ground, words = [self.word(short, t) for t in old[:4]], words
                    out[-1].append(self.metatile(ground, words, (behaviour or {}).get((x, y), 0) | (0 if y in over else COVERED if any(words) else 0)))
            t = {'ids': out, 'solid': [[0 if i is None or y in over else solid[y][x] if solid else 1 for x, i in enumerate(row)] for y, row in enumerate(out)]}
            if door:
                t['door'] = list(door)
            self.things[name if look == looks[0] else '%s on %s' % (name, look)] = t
        self.used[name] = '%d/%d' % (len(self.pieces) - before, len(self.meta) - m)

    def mat(self, bank, letters, colours, name='mat'):
        """the mat before the way out, two wide: its lower edge is the map's last row. colours: line, rim, body, dots"""
        line, rim, body, dots = colours
        c = Canvas(32, 16, letters).box(0, 0, 31, 15, line, body).box(1, 1, 30, 14, rim)
        for y in range(4, 12, 2):
            for x in range(4 + y // 2 % 2 * 2, 28, 4):
                c.dot(x, y, dots).dot(x + 1, y, dots)
        ids = [[self.cell([Layer(c, bank)], x, 0, None, False, MAT) for x in (0, 1)]]
        self.things[name] = {'ids': ids, 'solid': [[0, 0]], 'elevation': [[0, 0]], 'doors': [[0, 0], [1, 0]]}

    def stairs(self, looks, up='stairs up', down='stairs down'):
        way = {(1, 1): STAIR}
        for name, rises in ((up, True), (down, False)):
            if name:
                self.put(name, [(stairwell(rises), 'gear')], ('top', 'low'), looks, [[1, 1, 1], [1, 0, 1]], door=(1, 1), behaviour=way)

    def lift(self, looks, light='n'):
        """a lift: open, and with its doors shut; the car's floor is the way"""
        self.put('lift', [(lift(True), 'gear')], ('top', 'low'), looks, [[1, 1, 1], [1, 0, 1]], door=(1, 1), behaviour={(1, 1): STAIR})
        self.put('lift, shut', [(lift(False), 'gear')], ('top', 'low'), looks, note='the same lift with its doors shut and a red lamp: solid, no way')


# ---- drawings in furniture.GEAR that more than one hall uses ----
def stairwell(up):
    """a stair in the wall between two posts, three wide and two high; its middle is the way; palette gear"""
    c = Canvas(48, 32, GEAR)
    c.box(8, 3, 39, 31, 'K', 'w').h_line(9, 38, 4, '*').v_line(9, 5, 31, '*').v_line(38, 5, 31, 'g').v_line(37, 5, 31, 'g').v_line(11, 7, 31, 'g').h_line(11, 36, 7, 'g')
    c.rect(12, 8, 35, 31, 'k')
    for k in range(5):
        y = 28 - k * 4 if up else 14 + k * 4
        a = k if up else 0
        tone = '*wwgg'[k] if up else 'GGgww'[k]
        c.rect(13 + a, y, 34 - a, y + 1, tone).h_line(13 + a, 34 - a, y + 2, 'G').h_line(13 + a, 34 - a, y + 3, 'K')
    if not up:
        c.h_line(12, 35, 8, 'K').h_line(12, 35, 13, 'K')
    return c


def lift(open_):
    """a lift in the wall, three wide and two high; palette gear"""
    c = Canvas(48, 32, GEAR)
    c.box(8, 3, 39, 31, 'K', 'g').h_line(9, 38, 4, 'w').v_line(9, 5, 31, 'w').v_line(38, 5, 31, 'G').rect(12, 9, 35, 31, 'w')
    c.box(11, 9, 36, 31, 'K')
    c.rect(20, 5, 27, 7, 'k').rect(21, 5, 22, 7, 'n' if open_ else 'k').rect(25, 5, 26, 7, 'k' if open_ else 'r')
    if open_:
        c.rect(12, 10, 35, 31, 'y').rect(14, 10, 33, 24, 'w').h_line(14, 33, 10, '*').h_line(14, 33, 11, '*').v_line(14, 10, 24, 'g').v_line(33, 10, 24, 'g')
        c.rect(12, 10, 13, 31, 'Y').rect(34, 10, 35, 31, 'Y').h_line(15, 32, 18, 'G').h_line(15, 32, 19, 'g').rect(14, 25, 33, 31, 'g').h_line(14, 33, 25, 'G').h_line(14, 33, 28, 'w')
    else:
        c.rect(12, 10, 35, 31, 'w').h_line(12, 35, 10, 'G').h_line(12, 35, 11, 'g').v_line(23, 10, 31, 'K').v_line(24, 11, 31, '*').v_line(22, 11, 31, 'g').v_line(12, 11, 31, '*').v_line(35, 11, 31, 'g')
        c.h_line(12, 35, 30, 'g')
    return c.h_line(8, 39, 31, 'K') if not open_ else c


def ring(c, cx, cy, rx, ry, light, body, shade, line):
    """a ball or a disc lit from the upper left"""
    def tone(x, y):
        a, b = (x - cx) / rx, (y - cy) / ry
        d = a * .7 + b * .72
        return light if d < -.42 else shade if d > .38 else body
    inside = lambda x, y: ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1
    c.fill(inside, tone)
    edge = [(x, y) for y in range(c.h) for x in range(c.w) if inside(x, y) and not (inside(x - 1, y) and inside(x + 1, y) and inside(x, y - 1) and inside(x, y + 1))]
    for x, y in edge:
        c.dot(x, y, line)
    return c
