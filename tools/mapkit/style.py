"""The 22 style lines: a map's numbers against those of the real maps of its kind.

Each line lies where nine in ten of Hoenn's and Kanto's maps are inside. `calibrate` measures the real maps again and writes
learned/style.json. No more than two lines broken is good, three needs a reason, four or more is sent back.
"""
import collections
import json
import os
import re

import numpy as np

import gamedata
from ground import D4, Ground, biggest_rectangle, edge_runs, pieces, runs
from learn import HERE

PATH = os.path.join(HERE, 'style.json')
SCREEN, PLAYER = (15, 10), (7, 5)          # what the screen shows, and where on it the player stands
KINDS = ('town', 'city', 'route', 'wild place', 'cave')
GRASS_LINES = ('longest grass edge', 'biggest grass patch')
LINES = (  # name, which side of the line is wrong ("max": above it), the percentile it is drawn at
    ('open share, 90th screen', 'max', 90), ('open share, median screen', 'max', 90), ('open share, median screen, least', 'min', 5),
    ('empty rectangle, tiles', 'max', 90), ('empty rectangle, short side', 'max', 90), ('one tile, rectangle', 'max', 90),
    ('different tiles, 10th screen', 'min', 10), ('different tiles, median screen', 'min', 10), ('commonest tile, 90th screen', 'max', 90),
    ('kinds of thing, median screen', 'min', 10), ('screens with nobody, door, sign or item', 'max', 90), ('dull screens', 'max', 90),
    ('longest straight edge', 'max', 90), ('straight edges, 90th', 'max', 90), ('longest tree edge', 'max', 90), ('longest grass edge', 'max', 90),
    ('longest straight on the way', 'max', 90), ('turns per 20 steps', 'min', 10), ('walk with nothing new', 'max', 90), ('way, width', 'max', 90),
    ('ground 1-2 wide, share', 'max', 95), ('biggest grass patch', 'max', 90))
SOLID_KINDS = ('tree', 'cliff', 'water', 'built', 'tallgrass', 'path', 'fence', 'ledge', 'flower', 'door', 'sign')
SMALL_KINDS = ('door', 'sign', 'ledge', 'flower')
DULL = ('commonest tile, 90th screen', 'dull screens', 'kinds of thing, median screen', 'screens with nobody, door, sign or item', 'empty rectangle, tiles', 'one tile, rectangle')
VARIED = ('different tiles, 10th screen', 'different tiles, median screen')          # alone, with nothing of DULL broken, they mean a quiet place
WAY = ('longest straight on the way', 'turns per 20 steps', 'walk with nothing new', 'way, width')
OUTSIDE = re.compile('CAVE|TUNNEL|FOREST|WOODS|ROUTE|MT_|CORONET|VICTORY|MINE|SAFARI|MEADOW|PATH$')


def measure(m, ends=()):
    """{line: number} for a map, with the place it was found where there is one: {line: (number, (x, y))}. `ends`: the open
    tiles of exits that a plan has and the map does not yet know, a list for each"""
    g, out, where = Ground(m), {}, {}
    g.enter([c for cells in ends for c in cells])
    out['water, share'] = float((g.kind == 'water').mean())
    sea = out['water, share'] > 0.6
    ground = (g.walk | g.wet if sea else g.walk) & g.reach
    if ground.sum() < 20:
        return None
    across, down = runs(ground, 1), runs(ground, 0)
    out['ground 1-2 wide, share'] = float((np.minimum(across, down)[ground] <= 2).mean())

    seen = [(p[0], p[1]) for k, v in g.things.items() if k not in ('hidden', 'base') for p in v] + [(x, y) for x, y, _ in g.warps]
    taken = np.zeros(ground.shape, bool)
    for x, y in seen:
        taken[y, x] = True
    bare = ground & (g.kind != 'tallgrass') & (g.kind != 'flower') & ~taken
    n, w, h, x, y = biggest_rectangle(bare)
    out['empty rectangle, tiles'], out['empty rectangle, short side'] = n, min(w, h)
    where['empty rectangle, tiles'] = where['empty rectangle, short side'] = (x, y)
    best = (0,)
    for i, _ in collections.Counter(g.ids[ground].tolist()).most_common(4):
        best = max(best, biggest_rectangle((g.ids == i) & ground & ~taken))
    out['one tile, rectangle'], where['one tile, rectangle'] = best[0], best[3:]

    edges = edge_runs(ground, ~ground)
    out['longest straight edge'], where['longest straight edge'] = _longest(edges)
    out['straight edges, 90th'] = float(np.percentile([e[0] for e in edges] or [0], 90))
    for line, a, b in (('longest tree edge', ground, g.kind == 'tree'), ('longest grass edge', *(lambda t: (t, ~t))((g.kind == 'tallgrass') & ground))):
        found = edge_runs(a, b)
        if found and a.any():
            out[line], where[line] = _longest(found)
    patches = pieces((g.kind == 'tallgrass') & ground)
    if patches:
        big = max(patches, key=len)
        out['biggest grass patch'], where['biggest grass patch'] = len(big), big[0]

    out.update(_screens(g, ground, bare, seen))
    out.update(_way(g, across, down, seen, ends))
    return out, where


def _longest(edges):
    n, x, y = max(edges, default=(0, 0, 0))
    return n, (x, y)


def _screens(g, ground, bare, seen):
    """what the screen shows from every place one can stand on"""
    at, share, tiles, top, kinds, count = np.array(seen).reshape(-1, 2), [], [], [], [], []
    points = np.argwhere(ground)
    if len(points) > 1500:
        points = points[::len(points) // 1500 + 1]
    for y, x in points:
        y0, x0 = max(0, y - PLAYER[1]), max(0, x - PLAYER[0])
        y1, x1 = min(g.h, y - PLAYER[1] + SCREEN[1]), min(g.w, x - PLAYER[0] + SCREEN[0])
        n = (y1 - y0) * (x1 - x0)
        share.append(ground[y0:y1, x0:x1].mean())
        ids, c = np.unique(g.ids[y0:y1, x0:x1], return_counts=True)
        tiles.append(len(ids) * 150 / n if n < 150 else len(ids))
        top.append(c.max() / n)
        here = collections.Counter(g.kind[y0:y1, x0:x1].ravel().tolist())
        kinds.append(sum(here.get(k, 0) >= (1 if k in SMALL_KINDS else 3) for k in SOLID_KINDS))
        count.append(int(((at[:, 0] >= x0) & (at[:, 0] < x1) & (at[:, 1] >= y0) & (at[:, 1] < y1)).sum()))
    empty, kinds = np.array(count) == 0, np.array(kinds)
    p = lambda v, q: float(np.percentile(v, q))
    return {'open share, 90th screen': p(share, 90), 'open share, median screen': p(share, 50), 'open share, median screen, least': p(share, 50),
            'different tiles, 10th screen': p(tiles, 10), 'different tiles, median screen': p(tiles, 50), 'commonest tile, 90th screen': p(top, 90),
            'kinds of thing, median screen': p(kinds, 50), 'screens with nobody, door, sign or item': float(empty.mean()),
            'dull screens': float((empty & (kinds <= 2)).mean())}


def main_way(g, more=()):
    """the longest of the shortest ways between two exits (or doors that lead out of doors), or None"""
    ends = [cells for _, cells, _ in g.exits] + [list(c) for c in more if c] + [[(x, y)] for x, y, to in g.warps if to and OUTSIDE.search(to)]
    best = None
    for i, a in enumerate(ends):
        for b in ends[i + 1:]:
            p = g.way(a, b) or g.way(b, a)
            if p and (best is None or len(p) > len(best)):
                best = p
    return best if best and len(best) >= 12 else None


def _way(g, across, down, seen, ends):
    way = main_way(g, ends)
    if not way:
        return {}
    turn = [(int(np.sign(b[0] - a[0])), int(np.sign(b[1] - a[1]))) for a, b in zip(way, way[1:])]
    straight, n = [], 1
    for a, b in zip(turn, turn[1:]):
        if a == b:
            n += 1
        else:
            straight.append(n)
            n = 1
    straight.append(n)
    known, last, gaps = set(), 0, []
    for i, (x, y) in enumerate(way):           # how long one walks before something new comes on the screen
        new = {j for j, (a, b) in enumerate(seen) if x - PLAYER[0] <= a < x - PLAYER[0] + SCREEN[0] and y - PLAYER[1] <= b < y - PLAYER[1] + SCREEN[1]} - known
        if new:
            gaps.append(i - last)
            last = i
            known |= new
    gaps.append(len(way) - last)
    return {'longest straight on the way': max(straight), 'turns per 20 steps': 20 * (len(straight) - 1) / len(way), 'walk with nothing new': max(gaps),
            'way, width': float(np.percentile([min(across[y, x], down[y, x]) for x, y in way], 50))}


# --- the lines themselves

SKIP = re.compile(r'^(FollowTest|SaffronCity_Connection|Unova|JohKanto)|Prototype|Unused|SecretBase|DepartmentStore|BattleFrontier_Outside|Trainer(Tower|Hill)|Contest')
ISLANDS = {'OneIsland', 'TwoIsland', 'ThreeIsland', 'FourIsland', 'FiveIsland', 'SixIsland', 'SevenIsland', 'CinnabarIsland'}


def kind_of(m, water):
    if m.map.get('map_type') == 'MAP_TYPE_UNDERGROUND':
        return 'cave'
    if re.search(r'Route\d+', m.name):
        return 'sea route' if water > 0.6 else 'route'
    if m.name.endswith('City'):
        return 'city'
    return 'town' if m.name in ISLANDS or re.search(r'Town$|Area$', m.name) else 'wild place'


def calibrate():
    """measures the real maps and draws the lines; {kind: {line: number}, 'broken': how many lines the real maps break}"""
    from learn import real_maps
    found = []
    for game in gamedata.REGION:
        for name in real_maps(game):
            m = gamedata.Map(name)
            if SKIP.search(name) or m.map.get('map_type') in (None, 'MAP_TYPE_INDOOR', 'MAP_TYPE_SECRET_BASE', 'MAP_TYPE_UNDERWATER'):
                continue
            r = measure(m)
            if r:
                found.append((game, name, kind_of(m, r[0]['water, share']), r[0]))
    lines = {}
    for kind in KINDS:
        rows = [r for game, _, k, r in found if k == kind and game != 'sinnoh']
        lines[kind] = {}
        for line, _, at in LINES:
            v = [r[line] for r in rows if line in r]
            if len(v) >= 5:
                lines[kind][line] = round(float(np.percentile(v, at)), 4)
    broken = {}
    for kind in KINDS:
        for game in gamedata.REGION:
            n = sorted(len(against(r, kind, lines)) for g, _, k, r in found if k == kind and g == game)
            if n:
                broken['%s %s' % (kind, gamedata.REGION[game])] = {'maps': len(n), 'median': n[len(n) // 2], '0-2': round(sum(v <= 2 for v in n) / len(n), 2)}
    with open(PATH, 'w', encoding='utf8', newline='\n') as f:
        json.dump({'lines': lines, 'broken': broken}, f, indent=1)
    return lines, broken


def against(r, kind, lines=None):
    """[(line, the map's number, 'max' or 'min', the limit)] of the lines a map breaks"""
    if lines is None:
        with open(PATH, encoding='utf8') as f:
            lines = json.load(f)['lines']
    out = []
    for line, side, _ in LINES:
        limit = lines[kind].get(line)
        if line not in r or limit is None or kind in ('town', 'city') and line in GRASS_LINES:
            continue
        if r[line] > limit + 1e-3 if side == 'max' else r[line] < limit - 1e-3:
            out.append((line, r[line], side, limit))
    return out
