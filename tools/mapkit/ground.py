"""A laid map as the player meets it: what each tile is, where one can walk, swim and jump, and the ways between places."""
import collections
import heapq
from functools import lru_cache

import numpy as np

import gamedata
from sheets import Sheet

WATER = set(range(0x10, 0x16)) | {0x19, 0x50, 0x51, 0x52, 0x53}
WATER_KANTO = {0x1A, 0x1B}
SHALLOW = {0x16, 0x17}                    # water only where the layout says elevation 1
BELT = {0x40: (1, 0), 0x41: (-1, 0), 0x42: (0, -1), 0x43: (0, 1)}     # whoever stands on one is carried that way
JUMP = {0x38: (1, 0), 0x39: (-1, 0), 0x3A: (0, -1), 0x3B: (0, 1)}
GRASS = {2, 3, 0x24}
DOOR = {0x69, 0x60, 0x6C}
COUNTER = 0x80                            # one speaks across it
D4 = ((0, 1), (0, -1), (1, 0), (-1, 0))
SIDE = {'up': (0, -1), 'down': (0, 1), 'left': (-1, 0), 'right': (1, 0)}


@lru_cache(None)
def _kinds(secondary, game, primary=gamedata.GENERAL):
    """{tile: (what it is when open, what it is when it blocks)}: by the sheet's tables, else by the 8x8 pieces it shares with
    tiles the tables know, else by its colour"""
    sheet, t, room = Sheet(game, secondary, primary=primary), gamedata.tiles(primary, secondary, game), primary != gamedata.GENERAL
    signs = {i for name, thing in sheet.things.items() if 'sign' in name for row in thing['ids'] for i in row if i and i > 0}

    def by_letter(c):
        if c in 'Tn' and c in sheet.letters:
            return 'tree'
        if c in sheet.rocks or c in 'o0' or 'rock' in str(sheet.letters.get(c, {}).get('name', '')):
            return 'cliff'
        if 'mask' in sheet.letters.get(c, {}) or c in '=h':
            return 'fence'
    votes = collections.defaultdict(collections.Counter)
    for i in range(t.split):
        k = by_letter(sheet.read(i, True)) if sheet.read(i, True) != '?' else None
        for piece in t.parts(i) if k else ():
            if piece & 0x3FF:
                votes[piece & 0x3FF][k] += 1

    def kind(i):
        b = t.behavior(i)
        for group, name in ((GRASS, 'tallgrass'), (WATER, 'water'), (SHALLOW, 'shallow'), (JUMP, 'ledge'), (DOOR, 'door')):
            if b in group:
                return name, 'water' if name == 'shallow' else 'tree' if name == 'tallgrass' else name
        if room:                       # a floor and what stands on it; nothing in a room grows
            return 'path', 'built'
        r, g, bl = np.asarray(t.picture(i), dtype=float).reshape(-1, 3).mean(0)
        green = g > r + 12 and g > bl + 8
        floor = 'snow' if min(r, g, bl) > 200 and 'Snow' in secondary else 'lawn' if green and min(r, g, bl) <= 200 else 'path'
        c = sheet.read(i)
        if c == 'f':
            floor = 'flower'
        if i in signs:
            return floor, 'sign'
        shut = by_letter(sheet.read(i, True)) if sheet.read(i, True) != '?' else None
        if shut:
            return floor, shut
        if i < t.split:
            return floor, 'built'
        count = collections.Counter()
        for piece in t.parts(i):
            count.update(votes.get(piece & 0x3FF, {}))
        if count and count.most_common(1)[0][1] >= 2:
            return floor, count.most_common(1)[0][0]
        return floor, 'tree' if green else 'built'
    return {i: kind(i) for i in range(len(t))}


class Ground:
    """kind[y, x], walk, wet, jump {(x, y): (dx, dy)}, exits, warps, things; `blocked` are tiles nobody can stand on now"""

    def __init__(self, m):
        self.m, self.w, self.h = m, m.w, m.h
        kinds = _kinds(m.secondary, m.game, m.primary)
        water = WATER | WATER_KANTO if m.game == 'firered' else WATER
        self.ids = np.array(m.v) & 0x3FF
        self.elevation = np.array(m.v) >> 12
        self.kind = np.empty((m.h, m.w), dtype=object)
        self.walk, self.wet, self.jump = np.zeros((m.h, m.w), bool), np.zeros((m.h, m.w), bool), {}
        self.warps = [(e['x'], e['y'], e.get('dest_map')) for e in m.map.get('warp_events') or [] if self.inside(e['x'], e['y'])]
        doors = {(x, y) for x, y, _ in self.warps}
        self.hop = self._hops()
        for y in range(m.h):
            for x in range(m.w):
                b, solid = m.behavior(x, y), m.solid(x, y)
                open_, shut = kinds.get(m.id(x, y), ('path', 'built'))
                if b in water or b in SHALLOW and m.elevation(x, y) == 1:
                    self.wet[y, x], self.kind[y, x] = not solid, 'water'
                elif b in JUMP:
                    self.jump[x, y], self.kind[y, x] = JUMP[b], 'ledge'
                elif (x, y) in doors:
                    self.walk[y, x], self.kind[y, x] = True, 'door'
                elif solid:
                    self.kind[y, x] = shut
                else:
                    self.walk[y, x], self.kind[y, x] = True, open_ if open_ not in ('water', 'ledge', 'shallow') else 'path'
        self.exits = self._exits()
        self.things = things(m)
        self.reach = self._flood()

    def _hops(self):
        """{tile: the tile a warp carries one to} for the warps that stay in this map, such as the panels of a gym"""
        all_, own, hop = self.m.map.get('warp_events') or [], self.m.map.get('id'), {}
        for e in all_ if own else ():
            i = str(e.get('dest_warp_id', ''))
            if e.get('dest_map') == own and i.isdigit() and int(i) < len(all_):
                to = all_[int(i)]
                if (to['x'], to['y']) != (e['x'], e['y']) and self.inside(e['x'], e['y']) and self.inside(to['x'], to['y']):
                    hop[e['x'], e['y']] = to['x'], to['y']
        return hop

    def inside(self, x, y):
        return 0 <= x < self.w and 0 <= y < self.h

    def beside(self, c):
        """the four neighbours of c that are on the map"""
        return [(c[0] + a, c[1] + b) for a, b in D4 if self.inside(c[0] + a, c[1] + b)]

    def facing(self, c):
        """where one can stand to face c: beside it, or on the far side of a counter"""
        over = [(c[0] + 2 * a, c[1] + 2 * b) for a, b in D4 if self.inside(c[0] + 2 * a, c[1] + 2 * b) and self.m.behavior(c[0] + a, c[1] + b) == COUNTER]
        return self.beside(c) + over

    def _exits(self):
        """[(side, open tiles on that side where the neighbour lies, connection)]"""
        out = []
        for c in self.m.map.get('connections') or []:
            if c['direction'] not in SIDE:
                continue
            along = self.w if c['direction'] in ('up', 'down') else self.h
            other = neighbour(c['map'])
            if other:
                first, last = c['offset'], c['offset'] + (other.w if c['direction'] in ('up', 'down') else other.h) - 1
            else:                          # a neighbour that is not there yet: the plan knows how wide its exit is
                first, last = getattr(self.m, 'openings', {}).get((c['direction'], c['map']), (c['offset'], along - 1))
            cells = [edge(self, c['direction'], i) for i in range(max(0, first), min(along, last + 1))]
            cells = [(x, y) for x, y in cells if self.walk[y, x] or self.wet[y, x]]
            if cells:
                out.append((c['direction'], cells, c))
        return out

    def steps(self, x, y, swim=True, blocked=()):
        """(x, y, direction, tiles crossed) of every move from x, y. A ledge is jumped in its own direction only.
        A warp that stays in the map is one step in no direction. A belt carries one on its own way and no other, until
        something stands in it."""
        moves = list(self._moves(x, y, swim, blocked))
        belt = BELT.get(self.m.behavior(x, y))
        return [m for m in moves if m[2] == belt] or moves if belt else moves

    def _moves(self, x, y, swim, blocked):
        """the same as if nothing carried one"""
        if (x, y) in self.hop and self.hop[x, y] not in blocked:
            yield (*self.hop[x, y], (0, 0), 1)
        for a, b in D4:
            nx, ny = x + a, y + b
            if not self.inside(nx, ny) or (nx, ny) in blocked:
                continue
            j = self.jump.get((nx, ny))
            if j:
                lx, ly = nx + a, ny + b
                if j == (a, b) and self.inside(lx, ly) and self.walk[ly, lx] and (lx, ly) not in blocked:
                    yield lx, ly, (a, b), 2
                continue
            if self.walk[ny, nx] or swim and self.wet[ny, nx]:
                one, two = self.elevation[y, x], self.elevation[ny, nx]
                if self.walk[y, x] and self.walk[ny, nx] and one != two and one not in (0, 15) and two not in (0, 15):
                    continue
                yield nx, ny, (a, b), 1

    def _flood(self):
        start = [c for _, cells, _ in self.exits for c in cells] + [(x, y) for x, y, _ in self.warps]
        start += [(p[0], p[1]) for kind in ('person', 'trainer', 'item', 'berry', 'story', 'cut', 'smash', 'boulder', 'prop') for p in self.things[kind] if self.walk[p[1], p[0]]]
        seen = np.zeros((self.h, self.w), bool)
        for x, y in self.far(start):
            seen[y, x] = True
        return seen

    def enter(self, cells):
        """these tiles are a way in as well: an exit of a plan whose neighbour is not there yet"""
        for x, y in self.far([c for c in cells if not self.reach[c[1], c[0]]]):
            self.reach[y, x] = True

    def far(self, start, swim=True, blocked=()):
        """{tile: steps to it}"""
        dist, q = {c: 0 for c in start}, collections.deque(start)
        while q:
            c = q.popleft()
            for x, y, _, n in self.steps(*c, swim, blocked):
                if (x, y) not in dist:
                    dist[x, y] = dist[c] + n
                    q.append((x, y))
        return dist

    def can_return(self, home, swim=True, blocked=()):
        """every tile from which one of `home` can be reached"""
        back = collections.defaultdict(list)
        for y in range(self.h):
            for x in range(self.w):
                if self.walk[y, x] or self.wet[y, x]:
                    for a, b, _, _ in self.steps(x, y, swim, blocked):
                        back[a, b].append((x, y))
        seen, q = set(home), list(home)
        while q:
            for c in back[q.pop()]:
                if c not in seen:
                    seen.add(c)
                    q.append(c)
        return seen

    def way(self, start, goal, grass=0.0, swim=False):
        """the shortest way with the fewest turns, as a list of tiles"""
        goal = set(goal)
        heap = [(0, c, None) for c in start]
        came, best = {(c, None): None for c in start}, {(c, None): 0 for c in start}
        heapq.heapify(heap)
        while heap:
            cost, c, d = heapq.heappop(heap)
            if cost > best.get((c, d), 1e9):
                continue
            if c in goal:
                out, s = [], (c, d)
                while s:
                    out.append(s[0])
                    s = came[s]
                return out[::-1]
            for x, y, turn, n in self.steps(*c, swim):
                e = cost + n + (0.02 if d and turn != d else 0) + (grass if self.kind[y, x] == 'tallgrass' else 0)
                s = ((x, y), turn)
                if e < best.get(s, 1e9) - 1e-9:
                    best[s], came[s] = e, (c, d)
                    heapq.heappush(heap, (e, (x, y), turn))
        return None

    def wall(self, x, y):
        """what a patch, a pond or a ledge can lean on: the map's edge or anything that blocks"""
        return not self.inside(x, y) or not self.walk[y, x] and (x, y) not in self.jump


def edge(g, side, i):
    return {'up': (i, 0), 'down': (i, g.h - 1), 'left': (0, i), 'right': (g.w - 1, i)}[side]


@lru_cache(64)
def neighbour(map_id):
    name = gamedata.map_name(map_id)
    try:
        return gamedata.Map(name) if name else None
    except (OSError, KeyError):
        return None


def things(m):
    """{person, trainer (with its sight), item, berry, cut, smash, boulder, prop, story, sign, hidden, base: [(x, y, ..)]}"""
    out = collections.defaultdict(list)
    for o in m.map.get('object_events') or []:
        g, p = o.get('graphics_id', ''), (o['x'], o['y'])
        if not (0 <= p[0] < m.w and 0 <= p[1] < m.h):
            continue
        sight = str(o.get('trainer_sight_or_berry_tree_id', '0'))
        kind = 'item' if 'ITEM_BALL' in g or 'POKE_BALL' in g else 'berry' if 'BERRY' in g else 'cut' if 'CUT' in g else 'smash' if 'BREAKABLE' in g or 'ROCK_SMASH' in g \
            else 'boulder' if 'BOULDER' in g else 'prop' if 'TRUCK' in g or 'CAR' in g.split('_') or 'BOAT' in g or 'STATUE' in g \
            else 'trainer' if o.get('trainer_type') not in (None, 'TRAINER_TYPE_NONE', '0', 0) else 'story' if str(o.get('flag', '0')) not in ('0', '') else 'person'
        out[kind].append(p + ((int(sight) if sight.isdigit() else 0, o.get('movement_type', '')) if kind == 'trainer' else ()))
    for b in m.map.get('bg_events') or []:
        if 0 <= b['x'] < m.w and 0 <= b['y'] < m.h:
            out['hidden' if b.get('type') == 'hidden_item' else 'base' if b.get('type') == 'secret_base' else 'sign'].append((b['x'], b['y']))
    return out


def runs(mask, axis):
    """for each true tile, how long the run through it is (axis 1: along the row)"""
    a = mask if axis == 1 else mask.T
    out = np.zeros(a.shape, int)
    for y, row in enumerate(a):
        x = 0
        while x < len(row):
            end = x
            while end < len(row) and row[end]:
                end += 1
            out[y, x:end] = end - x
            x = max(end, x + 1)
    return out if axis == 1 else out.T


def biggest_rectangle(mask):
    """(tiles, width, height, x, y) of the biggest all-true rectangle"""
    h, w = mask.shape
    up, best = [0] * w, (0, 0, 0, 0, 0)
    for y in range(h):
        stack = []
        for x in range(w + 1):
            if x < w:
                up[x] = up[x] + 1 if mask[y, x] else 0
            c, start = up[x] if x < w else 0, x
            while stack and stack[-1][1] >= c:
                start, tall = stack.pop()
                if tall * (x - start) > best[0]:
                    best = (tall * (x - start), x - start, tall, start, y - tall + 1)
            stack.append((start, c))
    return best


def edge_runs(a, b):
    """[(length, x, y)] of the straight edges between the tiles of a and those of b"""
    out = []
    for turned in (False, True):
        p, q = (a.T, b.T) if turned else (a, b)
        for mine, row_of in ((p[1:] & q[:-1], 1), (p[:-1] & q[1:], 0)):
            for y, row in enumerate(mine):
                n = 0
                for x, v in enumerate(list(row) + [False]):
                    if v:
                        n += 1
                    elif n:
                        at = (x - n, y + row_of)
                        out.append((n,) + (at[::-1] if turned else at))
                        n = 0
    return out


def pieces(mask):
    """the connected pieces of a mask, each a list of (x, y)"""
    left, out = {(int(x), int(y)) for y, x in zip(*np.nonzero(mask))}, []
    while left:
        first = min(left)
        left.discard(first)
        piece, q = [], [first]
        while q:
            p = q.pop()
            piece.append(p)
            for a, b in D4:
                e = (p[0] + a, p[1] + b)
                if e in left:
                    left.discard(e)
                    q.append(e)
        out.append(piece)
    return out
