"""Learns from the real maps what the rules of a sheet's table do not say, and writes it to learned/<game>.json.gz.

neighbours  Every real map is turned into letters and laid by the rules alone. Where the real tile is another one, the rule's
            tiles round it are kept as the reason: "this tile, with these beside it, is that one". Only what two maps or more
            agree on is kept, and the most exact reason speaks first: all four sides, then two, then one.
pairs       which tiles real maps have side by side, for the checks
"""
import collections
import gzip
import json
import os

from functools import lru_cache

import gamedata
from lay import NONE, lay
from sheets import Sheet

HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'learned')
N, S, W, E = (0, -1), (0, 1), (-1, 0), (1, 0)
REASONS = ((N, E, S, W, (-1, -1), (1, -1), (-1, 1), (1, 1)), (N, E, S, W), (N, S), (W, E), (N, W), (N, E), (S, W), (S, E), (N,), (S,), (W,), (E,))
MOST = 5          # one map's vote for one reason counts at most this many tiles
SHARE = 0.6       # and this share of the votes has to agree
MEND = 1          # a tile is mended when so many more of its four neighbours fit than before


def reasons(grid, x, y):
    """the reasons a tile's surroundings give, from the most exact to the least"""
    h, w = len(grid), len(grid[0])
    at = lambda s: grid[min(h - 1, max(0, y + s[1]))][min(w - 1, max(0, x + s[0]))]
    return [(k, grid[y][x]) + tuple(at(s) for s in sides) for k, sides in enumerate(REASONS)]


class Votes:
    """What every map says: {reason: {map: {tile: count}}}"""

    def __init__(self, secondary_split):
        self.split, self.say = secondary_split, collections.defaultdict(dict)

    def add(self, name, secondary, laid, real, sheet, skip):
        """`laid` is what the rules drew, `real` what stands there"""
        for y, row in enumerate(laid):
            for x, tile in enumerate(row):
                if (x, y) in skip:
                    continue
                r = tile if sheet.same(tile, real[y][x]) else real[y][x]
                for reason in reasons(laid, x, y):
                    own = secondary if max(reason[1:] + (r,)) >= self.split else ''
                    votes = self.say[reason, own].setdefault(name, collections.Counter())
                    votes[r] += 1

    def table(self, without=None):
        """{(reason, set): tile}, leaving one map's own word out when it is the one being tested"""
        out = {}
        for (reason, own), maps in self.say.items():
            total, n = collections.Counter(), 0
            for name, votes in maps.items():
                if name != without:
                    n += 1
                    for r, k in votes.items():
                        total[r] += min(k, MOST)
            if n >= 2:
                r, k = total.most_common(1)[0]
                if k >= SHARE * sum(total.values()):
                    out[reason, own] = r
        return out


def stray(board, x, y, tile):
    """the strip of bank that belongs right below water ("below" in a letter's rule), with no water above it"""
    below = board.sheet.letters.get(board.g[y][x], {}).get('below', {})
    return bool(y) and tile in below.values() and below.get(board.at(x, y - 1)) != tile


def bare(board, x, y, tile, ruled):
    """open water where the letter's own rule draws the bank: a shore must not lose a piece of its rim to fit its neighbours"""
    rule = board.sheet.letters.get(board.g[y][x], {})
    if 'coast' not in rule or 'blob' not in rule or tile != rule['blob'][4]:
        return False
    return ruled != tile and ruled in rule['blob'] + list(rule.get('inner', {}).values())


def strange(board, x, y, tile):
    """a set's own piece of rock on the ground of a letter that is not beside it (the "against" of a letter's rule).
    Only the sets of ALOLA ask for it: the older maps are committed as they were drawn."""
    against = board.sheet.letters.get(board.g[y][x], {}).get('rock', {}).get('against', {})
    beside = {board.at(x + i, y + j) for i in (-1, 0, 1) for j in (-1, 0, 1)}
    own = [k for k, tiles in against.items() if tile in tiles]
    return bool(own) and str(board.sheet.secondary).startswith('gTileset_Alola') and not any(beside & set(k) for k in own)


class Learned:
    def __init__(self, table, pairs=None):
        self.table, self.pairs = table, pairs
        self.sets = {own for _, own in table if own}

    def pick(self, reason_list, secondary, tile):
        for reason in reason_list:
            for own in (secondary, ''):
                r = self.table.get((reason, own))
                if r is not None:
                    return r
        return tile

    def apply(self, grid, board):
        out, swapped = [list(r) for r in grid], []
        for y, row in enumerate(grid):
            if None in row:             # a masked letter that has no piece for its place
                x = row.index(None)
                raise ValueError('the letter "%s" has no tile for its place at %d,%d (often a rim it was not drawn for): move it or its neighbour' % (board.g[y][x], x, y))
        for y in range(board.h):
            for x in range(board.w):
                if (x, y) not in board.fixed and (x, y) not in board.settled and grid[y][x] != NONE:
                    tile = self.pick(reasons(grid, x, y), board.sheet.secondary, grid[y][x])
                    out[y][x] = grid[y][x] if stray(board, x, y, tile) else tile
                    if out[y][x] != grid[y][x]:
                        swapped.append((x, y))
        if self.pairs:
            self._mend(out, grid, board, swapped)
        return out

    def _mend(self, out, grid, board, swapped):
        """The reasons speak for one tile at a time, so in a new place two swaps may not fit each other. A swap that only makes
        neighbours no real map has is taken back; then a tile that still has such neighbours tries the others of its letter."""
        sheet, odd = board.sheet, self.pairs.odd
        cost = lambda x, y, tile: odd(out, x, y, tile, sheet)
        worse = lambda x, y: out[y][x] != grid[y][x] and 0 < cost(x, y, out[y][x]) >= cost(x, y, grid[y][x])
        for _ in range(3):
            todo = [(x, y) for x, y in swapped if worse(x, y)]
            for x, y in todo:
                if worse(x, y):
                    out[y][x] = grid[y][x]
            if not todo:
                break
        for y in range(board.h):
            for x in range(board.w):
                if (x, y) in board.fixed or (x, y) in board.settled or out[y][x] == NONE or board.g[y][x] in 'Tn':
                    continue
                now = cost(x, y, out[y][x])
                if now < MEND:
                    continue
                rule = sheet.letters.get(board.g[y][x], {})
                calm = rule.get('loose', ()) if rule.get('rock', {}).get('flat', sheet.split) < sheet.split else ()      # lay() puts these in later
                best = min(((cost(x, y, i), k, i) for k, i in enumerate(sheet.tiles_of(board.g[y][x])) if i < sheet.split or i not in calm
                            if not stray(board, x, y, i) and not bare(board, x, y, i, grid[y][x])
                            and (i == grid[y][x] or not strange(board, x, y, i))), default=None)
                if best and best[0] <= now - MEND:
                    out[y][x] = best[2]

    def slim(self):
        """the same answers from fewer reasons: one that says what the lesser ones would say without it is dropped"""
        changing = {}          # tile: the least exact reasons that change it
        for (reason, own), r in self.table.items():
            if r != reason[1]:
                changing[reason[1]] = max(changing.get(reason[1], 0), reason[0])
        keep = Learned({k: r for k, r in self.table.items() if k[0][0] < changing.get(k[0][1], 0) or r != k[0][1]})
        for (reason, own), r in list(keep.table.items()):
            k, tile, around = reason[0], reason[1], reason[2:]
            if k > 1:
                continue
            at = dict(zip(REASONS[k], around))
            lesser = [(j, tile) + tuple(at[s] for s in REASONS[j]) for j in range(k + 1, len(REASONS))]
            if keep.pick(lesser, own, tile) == r and (own or not any((q, o) in keep.table for q in lesser for o in self.sets)):
                del keep.table[reason, own]
        return keep


def real_maps(game, secondary=None, least=200, primary=gamedata.GENERAL):
    """names of the original games' maps that are drawn with the General sheet (or another primary), every layout once"""
    out, seen = [], set()
    for f in sorted(os.listdir(os.path.join(gamedata.DATA, 'maps'))):
        if not f.endswith('_map.json') or f.startswith(gamedata.MADE):
            continue
        try:
            m = gamedata.Map(f[:-9])
        except (OSError, KeyError, ValueError):
            continue
        if m.game == game and m.primary == primary and m.w * m.h >= least and secondary in (None, m.secondary) \
                and m.layout['id'] not in seen:
            seen.add(m.layout['id'])
            out.append(m.name)
    return out


def gather(game, names=None):
    from relay import board_of
    votes = Votes(gamedata.PRIMARY_TILES[game])
    for name in names or real_maps(game):
        m = gamedata.Map(name)
        sheet = Sheet(game, m.secondary)
        for how in ('given', 'auto'):
            board = board_of(m, sheet, how)
            real = [[m.id(x, y) for x in range(m.w)] for y in range(m.h)]
            votes.add(name, m.secondary, lay(board), real, sheet, board.fixed)
            if not sheet.rocks:
                break
    return votes


class Pairs:
    """Which tiles stand side by side in the real maps. A pair is (set, "e" or "s", tile, the tile east or south of it); the set
    is '' when both tiles belong to the primary sheet. Tiles with the very same picture count as one, the lowest of them.
    `once` holds the pairs that a single map has, for the calibration."""

    def __init__(self, seen, once=(), sets=None):
        self.seen, self.once = seen, once
        self.sets = sets or {p[0] for p in seen}      # a set that no real map is drawn with (a new region's own) cannot be judged

    def but(self, m):
        """the same without the pairs that only this real map has, to test the kit on it"""
        return Pairs(self.seen - {p for p, _, _ in self.of(m) if p in self.once}, sets=self.sets)

    def known(self, own, way, a, b, plain):
        """a real map has this pair, or has it in the sheet's plain colour (`plain` is a sheet's table of those); a pair of a set
        that no real map uses counts as seen"""
        if (own, way, a, b) in self.seen or own not in self.sets:
            return True
        return a in plain and b in plain and (own, way, plain[a], plain[b]) in self.seen

    def odd(self, grid, x, y, tile, sheet):
        """how many of the four neighbours no real map has beside this tile"""
        n, like = 0, sheet.pictures
        tile = like.get(tile, tile)
        for way, (a, b), first in (('e', E, 1), ('s', S, 1), ('e', W, 0), ('s', N, 0)):
            if 0 <= y + b < len(grid) and 0 <= x + a < len(grid[0]):
                other = like.get(grid[y + b][x + a], grid[y + b][x + a])
                pair = (tile, other) if first else (other, tile)
                n += other != NONE and not self.known(sheet.secondary if max(pair) >= sheet.split else '', way, *pair, sheet.plain)
        return n

    @staticmethod
    def of(m):
        """every pair of a map: ((set, way, tile, other), x, y)"""
        like = m.tiles.alike
        ids = [[like.get(w & 0x3FF, w & 0x3FF) for w in row] for row in m.v]
        for y in range(m.h):
            for x in range(m.w):
                for way, (a, b) in (('e', E), ('s', S)):
                    if x + a < m.w and y + b < m.h:
                        i, j = ids[y][x], ids[y + b][x + a]
                        yield (m.secondary if max(i, j) >= m.split else '', way, i, j), x, y

    @classmethod
    def gather(cls, names):
        count = collections.Counter()
        for name in names:
            count.update({p for p, _, _ in cls.of(gamedata.Map(name))})
        return cls(set(count), {p for p, n in count.items() if n == 1})

    def unseen(self, m, one_of_them=False, plain={}):
        """[(x, y, way, tile, other)] of the map's pairs that no real map has; when the map is one of the real maps itself,
        its own word does not count"""
        return [(x, y, p[1], p[2], p[3]) for p, x, y in self.of(m) if not self.known(*p, plain) or one_of_them and p in self.once]


def _write(path, thing):
    """gzip without a date in it, so the same data gives the same file"""
    os.makedirs(HERE, exist_ok=True)
    with open(path, 'wb') as f, gzip.GzipFile(filename='', fileobj=f, mode='wb', mtime=0) as z:
        z.write(json.dumps(thing, separators=(',', ':'), sort_keys=True).encode())


def _file(game, primary):
    return os.path.join(HERE, game + ('' if primary == gamedata.GENERAL else '_' + gamedata.file_name(primary)) + '.json.gz')


def _rows(pairs):
    side = collections.defaultdict(list)
    for own, way, i, j in sorted(pairs.seen):
        rows = side['%s|%s' % (own, way)]
        if not rows or rows[-1][0] != i:
            rows.append([i])
        rows[-1].append(j)
    return side


def save_rooms(game, primary='gTileset_Building'):
    """the pairs of the games' rooms, for the sets that the kit has a table for (a room's rules need no learned neighbours)"""
    from sheets import tables
    sets = {k[1] for k in tables() if len(k) > 2 and k[0] == game and k[2] == primary}
    names = [n for n in real_maps(game, least=30, primary=primary) if gamedata.Map(n).secondary in sets]
    if not names:
        return None
    pairs = Pairs.gather(names)
    alike = {str(i): j for i, j in sorted(gamedata.doubles(primary, game).items())}
    _write(_file(game, primary), {'maps': len(names), 'neighbours': {}, 'pairs': _rows(pairs), 'alike': alike})
    return _file(game, primary), len(names), 0, len(pairs.seen)


def save(game):
    names = real_maps(game)
    learned = Learned(gather(game, names).table()).slim()
    near = collections.defaultdict(list)
    for (reason, own), r in sorted(learned.table.items()):
        near[own].append(list(reason) + [r])
    pairs = Pairs.gather(names)
    path = _file(game, gamedata.GENERAL)
    alike = {str(i): j for i, j in sorted(gamedata.doubles(gamedata.GENERAL, game).items())}      # for readers without pictures: the node test
    _write(path, {'maps': len(names), 'neighbours': near, 'pairs': _rows(pairs), 'alike': alike})
    return path, len(names), len(learned.table), len(pairs.seen)


@lru_cache(None)
def load(game, primary=gamedata.GENERAL):
    """(learned neighbours, pairs) of a game's outdoors or of its rooms, or (None, None) when nothing has been learned for it"""
    path = _file(game, primary)
    if not os.path.exists(path):
        return None, None
    with gzip.open(path) as f:
        d = json.load(f)
    table = {(tuple(row[:-1]), own): row[-1] for own, rows in d['neighbours'].items() for row in rows}
    seen = {(*key.split('|'), row[0], j) for key, rows in d['pairs'].items() for row in rows for j in row[1:]}
    pairs = Pairs(seen)
    return Learned(table, pairs) if table else None, pairs
