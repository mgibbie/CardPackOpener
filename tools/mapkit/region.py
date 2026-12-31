"""A whole region: its atlas, all its plans, and whether the maps fit into one world (README.md, "A whole region").

tools/regions/<REGION>/ground/atlas.json   every map with its id, layout, size, joins and doors
tools/regions/<REGION>/ground/plans/       a plan for each layout, named after its map (or, for a room that several places
                                           share, after any of them or after the layout)
tools/regions/<REGION>/ground/layouts/     what comes out: <LAYOUT_ID>.json and <LAYOUT_ID>.spots.json
"""
import collections
import json
import os
import re

from PIL import Image, ImageDraw, ImageFont

import gamedata
import ground
import learn
from ground import Ground, edge

REGIONS = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'regions')
BACK = {'up': 'down', 'down': 'up', 'left': 'right', 'right': 'left'}
BESIDE = {'up': 'above', 'down': 'below', 'left': 'to the left of', 'right': 'to the right of'}
GREEN = {'lawn', 'flower', 'tallgrass'}
DEEP, ODD_SEAM = 8, 0.35       # how far a seam's picture reaches to either side; the share of odd neighbours that is worth a look
ROAD = ('path', 'snow')                    # a drawn road goes on in one, or in open snow, where the sheets know no road
MISSING, NIGHT = (120, 120, 126), (24, 24, 28)


class AtlasError(ValueError):
    pass


class Atlas:
    """atlas.json in one shape: .places {map id: {name, id, layout, kind, w, h, joins, doors}}"""

    def __init__(self, path):
        from plan import SIDES, constant
        self.path, self.folder = path, os.path.dirname(os.path.abspath(path))
        with open(path, encoding='utf8') as f:
            d = json.load(f)
        rows = d if isinstance(d, list) else d.get('maps') or d.get('places')
        if not rows:
            raise AtlasError('%s lists no maps' % os.path.basename(path))
        self.start, self.places, names = d.get('start') if isinstance(d, dict) else None, {}, {}
        for m in rows:
            const = constant(m['name'])
            p = {'name': m['name'], 'id': m.get('id') or 'MAP_' + const, 'layout': m.get('layout') or 'LAYOUT_' + const, 'kind': m.get('kind')}
            p['w'], p['h'] = m['size'] if 'size' in m else (m.get('w'), m.get('h'))
            if p['id'] in self.places or p['name'] in names:
                raise AtlasError('the atlas has %s twice' % p['name'])
            self.places[p['id']], names[p['name']] = p, p['id']
        full = lambda v: names.get(v, v)
        whole = lambda v: v if isinstance(v, int) else None
        for m, p in zip(rows, self.places.values()):
            p['joins'], p['doors'] = [], {}
            for j in m.get('joins') or []:
                if j['side'] not in SIDES:
                    raise AtlasError('%s: a join\'s side is one of %s' % (p['name'], ', '.join(SIDES)))
                p['joins'].append({'side': SIDES[j['side']], 'map': full(j.get('map') or j['to']), 'offset': j.get('offset', 0), 'from': whole(j.get('from')), 'to': whole(j.get('to')), 'road': j.get('road')})
            doors = m.get('doors') or []
            for k, o in enumerate([{'door': n, **(o if isinstance(o, dict) else {'map': o})} for n, o in doors.items()] if isinstance(doors, dict) else doors):
                name = o.get('door') or o.get('name') or 'door-%d' % (k + 1)
                if name in p['doors']:
                    raise AtlasError('%s has the door "%s" twice' % (p['name'], name))
                p['doors'][name] = {'map': full(o.get('map')), 'to': o.get('to'), 'one_way': bool(o.get('oneWay'))}
        if self.start:
            self.start = full(self.start['map'] if isinstance(self.start, dict) else self.start)
        # ferries, flights and the like: ways that are neither join nor door
        self.links = [(full(l['a']), full(l['b'])) for l in (d.get('links') if isinstance(d, dict) else None) or [] if l.get('a') and l.get('b')]

    def place_of(self, name):
        """what the atlas says of the map that a plan is called after, or {}"""
        for p in self.places.values():
            if p['name'] == name:
                return p
        plain = lambda s: re.sub('[^A-Z0-9]', '', s.upper())
        return next((p for p in self.places.values() if plain(p['layout'].replace('LAYOUT_', '', 1)) == plain(name)), {})


def folder_of(region):
    """the ground/ folder of a region given by its name or by a path"""
    for path in (os.path.join(REGIONS, region, 'ground'), os.path.join(region, 'ground'), region):
        if os.path.exists(os.path.join(path, 'atlas.json')):
            return path
    raise AtlasError('there is no atlas.json for %s' % region)


def beside(folder):
    """the atlas a plan's folder belongs to: ../atlas.json, or None"""
    path = os.path.join(folder, '..', 'atlas.json')
    return Atlas(path) if os.path.exists(path) else None


class World:
    def __init__(self, atlas):
        self.atlas, self.places = atlas, atlas.places
        self.maps, self.grounds, self.spots, self.verdicts = {}, {}, {}, {}    # by map id
        self.plans = {}                            # by layout
        self.fails, self.looks, self.missing, self.rings = [], [], [], collections.defaultdict(list)
        self.wanted = set(self.places)

    def fail(self, place, what):
        self.fails.append((place if isinstance(place, str) else place['name'], what))

    def look(self, place, what):
        self.looks.append((place['name'], what))

    def lay(self, only=(), so_far=False, write=True):
        """every plan laid; the maps are held in memory, so each finds its neighbours"""
        import checks
        import plan
        folder = os.path.join(self.atlas.folder, 'plans')
        plans, shared, states = {}, collections.defaultdict(list), []
        for p in self.places.values():
            shared[p['layout']].append(p)
        for f in sorted(os.listdir(folder)) if os.path.isdir(folder) else []:
            if not f.endswith('.json'):
                continue
            with open(os.path.join(folder, f), encoding='utf8') as g:
                d = json.load(g)
            name = d.get('of') or d.get('name') or f[:-5]
            p = self.atlas.place_of(name)
            if not p:
                if not only:
                    self.fail(name, 'the plan %s stands for no map of the atlas' % f)
            elif 'of' in d:
                states.append((p, os.path.join(folder, f)))
            elif p['layout'] in plans:
                self.fail(p, 'two plans for one layout: %s and %s' % (os.path.basename(plans[p['layout']]), f))
            else:
                plans[p['layout']] = os.path.join(folder, f)
        if only:
            odd = set(only) - {p['name'] for p in self.places.values()}
            if odd:
                raise AtlasError('not in the atlas: %s' % ', '.join(sorted(odd)))
            self.wanted = {i for i, p in self.places.items() if p['name'] in only}
        near = self.wanted | {o['map'] for i in self.wanted for o in self.places[i]['joins'] + list(self.places[i]['doors'].values())}
        built = {}
        for layout, path in plans.items():
            here = [p for p in shared[layout] if p['id'] in near]
            if not here:
                continue
            try:
                one = plan.Built(plan.read(path, self.atlas))
            except (ValueError, KeyError, IndexError, TypeError, OSError) as e:
                self.fail(here[0], 'the plan cannot be laid: %s%s' % ('' if isinstance(e, ValueError) else type(e).__name__ + ' ', e))
                continue
            built[layout], self.plans[layout] = one, one.plan
            for p in here:
                m = {**one.map, 'id': p['id'], 'name': p['name'], 'layout': layout}
                if p['name'] != one.map['name']:            # a room of several places: its doors lead where this place's do
                    m['warp_events'] = [dict(w) for w in one.map['warp_events']]
                gamedata.hold(m, one.layout)
                self.maps[p['id']] = gamedata.Map(p['name'])
                self.maps[p['id']].openings = one.game_map.openings
        ground.neighbour.cache_clear()
        for i, m in self.maps.items():
            self.grounds[i] = Ground(m)
        for layout, one in built.items():
            here = [p for p in shared[layout] if p['id'] in self.maps]
            r = checks.check(one.game_map, one.plan.kind, one.plan, one.notes)
            spots = one.spots()
            for p in here:
                self.spots[p['id']] = spots
            if any(p['id'] in self.wanted for p in here):
                self.verdicts[one.plan.name] = r
                own = [e for e in r.fails if not e[2].startswith('the exit')]
                if own:
                    self.fail(here[0], 'its own checks: %s%s' % (own[0][2], ' (and %d more; lay it alone to see them)' % (len(own) - 1) if len(own) > 1 else ''))
                if write:
                    self._write(layout, one, spots)
        for p, path in states:
            if p['id'] in self.wanted and p['layout'] in built:
                self._state(p, path, built[p['layout']], write)
        for i, p in self.places.items():
            if i in self.wanted and p['layout'] not in plans:
                self.missing.append(p)
                if not so_far:
                    self.fail(p, 'has no plan')
        self._warps()
        return self

    def _state(self, p, path, base, write):
        """another state of a map, which a script puts in its place while someone is there: the same doors, exits, names and people"""
        import checks
        import plan
        what = 'its state %s' % os.path.basename(path)[:-5]
        try:
            one = plan.Built(plan.read(path, self.atlas))
        except (ValueError, KeyError, IndexError, TypeError, OSError) as e:
            return self.fail(p, '%s cannot be laid: %s%s' % (what, '' if isinstance(e, ValueError) else type(e).__name__ + ' ', e))
        if one.plan.layout_id == base.plan.layout_id:
            return self.fail(p, '%s has the layout of the map itself' % what)
        r = checks.check(one.game_map, one.plan.kind, one.plan, one.notes)
        self.verdicts[one.plan.layout_id] = r
        own = [e for e in r.fails if not e[2].startswith('the exit')]
        if own:
            self.fail(p, '%s, its own checks: %s at %s' % (what, own[0][2], own[0][:2]))
        spots, old = one.spots(), base.spots()
        for k in (set(spots) | set(old)) - {'layout'}:
            if spots.get(k) != old.get(k):
                self.fail(p, '%s has other %s than the map' % (what, k))
        if [w for w in one.map['warp_events']] != [{**w} for w in base.map['warp_events']]:
            self.fail(p, '%s has other doors than the map' % what)
        if write:
            self._write(one.plan.layout_id, one, None)

    def _write(self, layout, one, spots):
        where = os.path.join(self.atlas.folder, 'layouts')
        os.makedirs(where, exist_ok=True)
        for name, thing in ((layout, one.layout), (layout + '.spots', spots)):
            if thing:
                with open(os.path.join(where, name + '.json'), 'w', encoding='utf8', newline='\n') as f:
                    json.dump(thing, f, separators=(',', ':'))

    def write_maps(self, folder):
        """what was laid as the game reads it, every join and door linked: maps/, layouts/ and map_index.json, to walk it before its
        people exist. The index keeps the names that earlier runs put there."""
        from plan import not_the_games_own
        not_the_games_own(folder)
        for part in ('maps', 'layouts'):
            os.makedirs(os.path.join(folder, part), exist_ok=True)
        index, names = os.path.join(folder, 'map_index.json'), {}
        if os.path.exists(index):
            with open(index, encoding='utf8') as f:
                names = json.load(f)
        out = [(index, names)]
        for i, m in self.maps.items():
            names[i] = self.places[i]['name']
            out += [(os.path.join(folder, 'maps', names[i] + '_map.json'), m.map), (os.path.join(folder, 'layouts', m.map['layout'] + '.json'), m.layout)]
        for path, thing in out:
            with open(path, 'w', encoding='utf8', newline='\n') as f:
                json.dump(thing, f, separators=(',', ':'))
        return len(self.maps)

    def _warps(self):
        """the doors that the atlas links get their map and the number of the warp they come out of"""
        number = lambda i, name: next((k for k, w in enumerate(self.maps[i].map['warp_events']) if [w['x'], w['y']] in self.spots[i]['doors'][name]['at']), 0)
        for i, m in self.maps.items():
            for name, o in self.places[i]['doors'].items():
                for w in m.map['warp_events']:
                    if [w['x'], w['y']] in self.spots[i].get('doors', {}).get(name, {}).get('at', []):
                        there = o['map'] in self.maps and o['to'] in self.spots[o['map']].get('doors', {})
                        w['dest_map'], w['dest_warp_id'] = o['map'], str(number(o['map'], o['to'])) if there else '0'

    def check(self):
        done = set()
        for i, p in self.places.items():
            m = self.maps.get(i)
            if m and i in self.wanted and p['w'] and (m.w, m.h) != (p['w'], p['h']):
                self.fail(p, 'the plan is %dx%d, the atlas says %dx%d' % (m.w, m.h, p['w'], p['h']))
            if m and i in self.wanted:
                self._exits(p, m)
            self._beside_each_other(p)
            for j in p['joins']:
                k = frozenset([(i, j['side'], j['offset']), (j['map'], BACK[j['side']], -j['offset'])])
                if k not in done and (i in self.wanted or j['map'] in self.wanted):
                    done.add(k)
                    self._join(p, j)
            if i in self.wanted:
                self._doors(p)
        if self.wanted == set(self.places):
            self._whole()
        return self

    def _exits(self, p, m):
        """the borders one really walks over are the plan's exits: they must be the atlas's joins, no more, no fewer, at its offsets"""
        have = {(c['direction'], c['map']): c['offset'] for c in m.map.get('connections') or []}
        want = {(j['side'], j['map']): j['offset'] for j in p['joins']}
        name = lambda k: '%s -> %s' % (k[0], self.places[k[1]]['name'] if k[1] in self.places else k[1])
        for k in sorted(set(have) | set(want)):
            if k not in have:
                self.fail(p, 'the join %s: the plan has no exit there, so nobody gets over that border' % name(k))
            elif k not in want:
                self.fail(p, 'the plan has an exit %s that the atlas does not have' % name(k))
            elif have[k] != want[k]:
                self.fail(p, 'the join %s has the offset %d, the exit in the plan %d; leave "map" and "offset" out of it' % (name(k), want[k], have[k]))

    def _beside_each_other(self, p):
        """two joins on one side whose maps would lie over each other"""
        for k, a in enumerate(p['joins']):
            for b in p['joins'][k + 1:]:
                one, two = self.places.get(a['map']), self.places.get(b['map'])
                if p['id'] in self.wanted and a['side'] == b['side'] and one and two and one['w'] and two['w']:
                    n = 'w' if a['side'] in ('up', 'down') else 'h'
                    if a['offset'] < b['offset'] + two[n] and b['offset'] < a['offset'] + one[n]:
                        self.fail(p, 'on the side %s %s and %s lie over each other' % (a['side'], one['name'], two['name']))

    def _join(self, p, j):
        o = self.places.get(j['map'])
        if not o:
            self.fail(p, 'the join %s leads to %s, which is not in the atlas' % (j['side'], j['map']))
            return
        back = [k for k in o['joins'] if k['map'] == p['id'] and k['side'] == BACK[j['side']]]
        name = '%s -> %s' % (j['side'], o['name'])
        if not back:
            self.fail(p, 'the join %s has no way back on the side %s' % (name, BACK[j['side']]))
        elif not any(k['offset'] == -j['offset'] for k in back):
            self.fail(p, 'the join %s has the offset %d, the way back %d; it should be %d' % (name, j['offset'], back[0]['offset'], -j['offset']))
        else:
            k = next(k for k in back if k['offset'] == -j['offset'])
            if j['from'] is not None and k['from'] is not None and (k['from'], k['to']) != (j['from'] - j['offset'], j['to'] - j['offset']):
                self.fail(p, 'the opening %s is %d-%d, which is %d-%d on the other side, and the atlas has %d-%d there' % (
                    name, j['from'], j['to'], j['from'] - j['offset'], j['to'] - j['offset'], k['from'], k['to']))
        a, b = self.grounds.get(p['id']), self.grounds.get(o['id'])
        if a and b:
            self._seam(p, o, j, a, b, name)

    def _seam(self, p, o, j, a, b, name):
        """the two edges held against each other, tile by tile"""
        flat = j['side'] in ('up', 'down')
        span = range(max(0, j['offset']), min(a.w if flat else a.h, j['offset'] + (b.w if flat else b.h)))
        opening = set(range(j['from'], j['to'] + 1)) if j['from'] is not None else {i for i in span if _way(a, edge(a, j['side'], i))}
        if not set(opening) <= set(span):
            self.fail(p, 'the opening %s %s does not lie where the two maps touch (%d-%d)' % (name, _runs(opening), span.start, span.stop - 1))
        found = collections.defaultdict(list)
        for i in span:
            c, d = edge(a, j['side'], i), edge(b, BACK[j['side']], i - j['offset'])
            mine, theirs, x, y = _way(a, c), _way(b, d), a.kind[c[1], c[0]], b.kind[d[1], d[0]]
            up, down = int(a.elevation[c[1], c[0]]), int(b.elevation[d[1], d[0]])
            if i in opening:
                if not mine or not theirs:
                    found['shut'].append(i)
                elif mine != theirs:
                    found['water'].append(i)
                elif 'path' in (x, y) and not (x in ROAD and y in ROAD):
                    found['road'].append(i)
            elif mine and theirs:
                found['swim' if 'water' in (mine, theirs) else 'beyond'].append(i)
            elif mine and a.reach[c[1], c[0]] or theirs and b.reach[d[1], d[0]]:
                found['half'].append(i)
            elif not mine and not theirs and _group(x) != _group(y):
                found['other'].append((i, x, y))
            if mine == theirs == 'land' and up != down and not {up, down} & {0, 15}:
                found['level'].append(i)
        say = lambda what, how, words: found[what] and how(p, 'the join %s: %s at %s' % (name, words, _runs(found[what])))
        say('shut', self.fail, 'the opening is shut on one side')
        say('water', self.fail, 'land meets water in the opening')
        say('level', self.fail, 'the two sides have different heights')
        road = found['road']
        if road:
            whole = not any(a.kind[c[1], c[0]] in ROAD and b.kind[d[1], d[0]] in ROAD for c, d in ((edge(a, j['side'], i), edge(b, BACK[j['side']], i - j['offset'])) for i in opening if i in span))
            (self.fail if whole or len(road) > 1 else self.look)(p, 'the join %s: %s at %s' % (name, 'the road stops at the border' if whole else 'the road is shifted or of another width', _runs(road)))
        wide = {i for w in p.get('widens') or [] if w['side'] == j['side'] and w['map'] == j['map'] for i in range(w['from'], w['to'] + 1)}
        found['beyond'] = [i for i in found['beyond'] if i not in wide]         # the atlas widens this opening later: a rope lies there till then
        say('beyond', self.look if len(found['beyond']) < 3 else self.fail, 'both sides are open beyond the opening of the atlas')
        say('swim', self.look, 'a second way over the border, by water,')
        say('half', self.look, 'one side is open, the other shut')
        for pair, n in collections.Counter(e[1:] for e in found['other']).items():
            self.look(p, 'the join %s: %s beside %s at %s' % (name, *pair, _runs([e[0] for e in found['other'] if e[1:] == pair])))
        plan = self.plans.get(p['layout'])
        if j['road'] and plan:                     # the atlas says what the road is made of at the border
            here = {(plan.sheet.letters.get(plan.letters[y][x]) or {}).get('name', '') for x, y in (edge(a, j['side'], i) for i in opening if i in span)}
            if not any(j['road'] in n for n in here):
                self.look(p, 'the join %s: the atlas has %s here, the plan %s' % (name, j['road'], ', '.join(sorted(filter(None, here))) or 'nothing with a name'))
        odd = self._odd(p, o, j, a, b, span)
        if odd and len(odd) > ODD_SEAM * len(span):
            self.look(p, 'the join %s: %d of its %d pairs of tiles are on no real map' % (name, len(odd), len(span)))
        ring = [i for k in ('shut', 'water', 'level', 'road', 'beyond', 'half') for i in found[k]]
        self.rings[p['id'], o['id'], j['side'], j['offset']] = sorted(set(ring))

    def _odd(self, p, o, j, a, b, span):
        """the places where the two edges' tiles are beside each other on no real map; None where the real maps cannot say"""
        if a.m.game != b.m.game:
            return None
        pairs = learn.load(a.m.game, a.m.primary)[1]
        if not pairs or a.m.primary != b.m.primary:
            return None
        out, like, way = [], a.m.tiles.alike, 's' if j['side'] in ('up', 'down') else 'e'
        for i in span:
            c, d = edge(a, j['side'], i), edge(b, BACK[j['side']], i - j['offset'])
            one, two = a.m.id(*c), b.m.id(*d)
            own = {m.secondary for m, t in ((a.m, one), (b.m, two)) if t >= m.split}
            if len(own) > 1:
                continue
            one, two = like.get(one, one), like.get(two, two)
            pair = (one, two) if j['side'] in ('down', 'right') else (two, one)
            if not pairs.known(''.join(own), way, *pair, {}):
                out.append(i)
        return out

    def _doors(self, p):
        spots = self.spots.get(p['id'])
        for name, o in p['doors'].items():
            other = self.places.get(o['map'])
            if not other:
                self.fail(p, 'the door "%s" leads to %s, which is not in the atlas' % (name, o['map']))
                continue
            back = other['doors'].get(o['to'])
            if not o['one_way'] and (not back or back['map'] != p['id'] or back['to'] not in (name, None)):
                self.fail(p, 'the door "%s" comes out at "%s" of %s, and that %s' % (name, o['to'], other['name'], 'is no door there' if not back else 'does not lead back'))
            if spots is not None and name not in spots.get('doors', {}):
                self.fail(p, 'the atlas has a door "%s", the plan has none of that name (it has: %s)' % (name, ', '.join(spots.get('doors', {})) or 'none'))
        for name in (spots or {}).get('doors', {}):
            if name not in p['doors']:
                self.fail(p, 'the door "%s" of the plan is not in the atlas: it would lead nowhere' % name)
        named = [tuple(c) for d in (spots or {}).get('doors', {}).values() for c in d['at']]
        for w in self.maps[p['id']].map['warp_events'] if p['id'] in self.maps else ():
            if (w['x'], w['y']) not in named:
                self.fail(p, 'the warp at %d,%d has no name, so nobody can say where it comes out' % (w['x'], w['y']))

    def _whole(self):
        """from the start everything is reached, and the joins close: going round a loop one comes back to where one was"""
        at, rest = {}, dict(self.places)
        for first in ([self.start_id()] if self.start_id() else []) + list(self.places):
            if first in at:
                continue
            at[first], q = (0, 0), [first]
            while q:
                p = self.places[q.pop()]
                for j in p['joins']:
                    o = self.places.get(j['map'])
                    if not o or not p['w'] or not o['w']:
                        continue
                    x, y = at[p['id']]
                    spot = {'up': (x + j['offset'], y - o['h']), 'down': (x + j['offset'], y + p['h']), 'left': (x - o['w'], y + j['offset']), 'right': (x + p['w'], y + j['offset'])}[j['side']]
                    if o['id'] not in at:
                        at[o['id']] = spot
                        q.append(o['id'])
                    elif at[o['id']] != spot and p['id'] < o['id']:
                        self.look(p, 'the joins do not close: by this way %s lies %d,%d tiles from where another way puts it' % (o['name'], spot[0] - at[o['id']][0], spot[1] - at[o['id']][1]))
        if self.start_id():
            seen, q, over = {self.start_id()}, [self.start_id()], collections.defaultdict(list)
            for a, b in self.atlas.links:
                over[a].append(b), over[b].append(a)
            while q:
                p = self.places[q.pop()]
                for i in [j['map'] for j in p['joins']] + [d['map'] for d in p['doors'].values()] + over[p['id']]:
                    if i in rest and i not in seen:
                        seen.add(i)
                        q.append(i)
            for i in self.places:
                if i not in seen:
                    self.fail(self.places[i], 'no way leads here from the start, %s' % self.places[self.start_id()]['name'])

    def start_id(self):
        return self.atlas.start if self.atlas.start in self.places else None

    def text(self):
        laid, joins = len(self.maps), sum(len(p['joins']) for p in self.places.values()) // 2
        out = ['%s: %d maps in the atlas, %d laid, %d without a plan; %d joins, %d doors' % (
            os.path.basename(os.path.dirname(self.atlas.folder)) or 'region', len(self.places), laid, len(self.missing), joins, sum(len(p['doors']) for p in self.places.values()))]
        for name, r in self.verdicts.items():
            out.append('  %-34s %s, %d fails, %d looks, %d style lines broken' % (name, r.verdict, len(r.fails), len(r.looks), len(r.style)))
        for title, rows in (('FAIL', self.fails), ('LOOK', self.looks)):
            out.append('%s: %d' % (title, len(rows)))
            out += ['  %s: %s' % e for e in rows if e[1] != 'has no plan']
        if self.missing:
            out.append('NO PLAN YET: %s' % ', '.join(p['name'] for p in self.missing))
        return '\n'.join(out)

    def pictures(self, scale=4):
        """(name, picture): the region as one, then the two sides of every join together"""
        yield 'region', self.stitched(scale)
        for (one, two, side, offset), ring in self.rings.items():
            yield 'seams/%s_%s_%s' % (self.places[one]['name'], side, self.places[two]['name']), self.seam(one, two, side, offset, ring)

    def _small(self, i, scale):
        p, m = self.places[i], self.maps.get(i)
        if m:
            return m.draw().resize((m.w * scale, m.h * scale), Image.BOX)
        return Image.new('RGB', ((p['w'] or 10) * scale, (p['h'] or 10) * scale), MISSING)

    def groups(self):
        """[{map id: (x, y)}]: the maps that hang together by joins, each group from its own corner"""
        out, seen = [], set()
        for first in ([self.start_id()] if self.start_id() else []) + list(self.places):
            if first in seen or first not in self.wanted:
                continue
            at, q = {first: (0, 0)}, collections.deque([first])
            seen.add(first)
            while q:
                p = self.places[q.popleft()]
                x, y = at[p['id']]
                for j in p['joins']:
                    o = self.places.get(j['map'])
                    if o and o['id'] not in seen and p['w'] and o['w']:
                        at[o['id']] = {'up': (x + j['offset'], y - o['h']), 'down': (x + j['offset'], y + p['h']), 'left': (x - o['w'], y + j['offset']), 'right': (x + p['w'], y + j['offset'])}[j['side']]
                        seen.add(o['id'])
                        q.append(o['id'])
            left, top = min(x for x, _ in at.values()), min(y for _, y in at.values())
            out.append({i: (x - left, y - top) for i, (x, y) in at.items()})
        return out

    def stitched(self, scale=4):
        """every map where its joins put it; what hangs on doors only is packed beneath, a shared room once"""
        size = lambda i: ((self.places[i]['w'] or 10) * scale, (self.places[i]['h'] or 10) * scale)
        big, small, had = [], [], set()
        for g in self.groups():
            if len(g) == 1:
                layout = self.places[next(iter(g))]['layout']
                if layout in had:
                    continue
                had.add(layout)
            (big if len(g) > 1 else small).append(g)
        if not big and small:
            big, small = small[:1], small[1:]
        font, cells, y, wide = ImageFont.load_default(max(9, scale * 3)), [], 6, 0
        for g in big:
            w, h = (max(v[k] * scale + size(i)[k] for i, v in g.items()) for k in (0, 1))
            cells += [(i, 6 + a * scale, y + b * scale) for i, (a, b) in g.items()]
            y, wide = y + h + 24, max(wide, w)
        wide, x, tall = max(wide + 12, 700), 6, 0
        for g in sorted(small, key=lambda g: -size(next(iter(g)))[1]):
            i = next(iter(g))
            w, h = max(size(i)[0], int(font.getlength(self.places[i]['name'])) + 4), size(i)[1] + 16
            if x + w > wide:
                x, y, tall = 6, y + tall + 8, 0
            cells.append((i, x, y))
            x, tall = x + w + 10, max(tall, h)
        im = Image.new('RGB', (wide, y + tall + 8), NIGHT)
        d = ImageDraw.Draw(im)
        for i, a, b in cells:
            im.paste(self._small(i, scale), (a, b))
        alone = {next(iter(g)) for g in small}
        for i, a, b in cells:
            w, h = size(i)
            if i not in self.maps:
                d.rectangle((a, b, a + w - 1, b + h - 1), outline=(70, 70, 76))
            d.text((a + 2, b + h + 1 if i in alone else b + 2), self.places[i]['name'], font=font, fill='white', stroke_width=1, stroke_fill='black')
        return im

    def seam(self, one, two, side, offset, ring=()):
        """both sides of a join as the player sees them, eight tiles deep; the border is marked outside the picture, with the numbers of the
        first map's tiles, and red where the two do not agree"""
        a, b, flat = self.maps[one], self.maps[two], side in ('up', 'down')
        span = range(max(0, offset), min(a.w if flat else a.h, offset + (b.w if flat else b.h)))
        lo, hi, deep, there = span.start, span.stop, min(DEEP, a.h if flat else a.w), min(DEEP, b.h if flat else b.w)
        mine = {'up': (lo, 0, hi, deep), 'down': (lo, a.h - deep, hi, a.h), 'left': (0, lo, deep, hi), 'right': (a.w - deep, lo, a.w, hi)}[side]
        lo, hi = lo - offset, hi - offset
        theirs = {'up': (lo, b.h - there, hi, b.h), 'down': (lo, 0, hi, there), 'left': (b.w - there, lo, b.w, hi), 'right': (0, lo, there, hi)}[side]
        first, second = a.draw(*mine), b.draw(*theirs)
        if side in ('up', 'left'):
            first, second = second, first
        pad, w, h = 26, first.width + (0 if flat else second.width), first.height + (second.height if flat else 0)
        im = Image.new('RGB', (max(w + 2 * pad, 330), h + 2 * pad), NIGHT)
        im.paste(first, (pad, pad))
        im.paste(second, (pad, pad + first.height) if flat else (pad + first.width, pad))
        d, font = ImageDraw.Draw(im), ImageFont.load_default(10)
        line = pad + (first.height if flat else first.width)
        for ends in ((0, pad - 2), (pad + (w if flat else h) + 1, 2 * pad + (w if flat else h))):
            d.line([(ends[0], line), (ends[1], line)] if flat else [(line, ends[0]), (line, ends[1])], fill=(255, 0, 255), width=3)
        for k, i in enumerate(span):
            at = pad + k * 16
            if i in ring:
                d.rectangle((at + 1, pad - 7, at + 14, pad - 3) if flat else (pad - 7, at + 1, pad - 3, at + 14), fill=(255, 40, 40))
            if i % 5 == 0:
                d.text((at + 2, pad + h + 2) if flat else (pad + w + 3, at + 2), str(i), font=font, fill='white')
        names = (self.places[one]['name'], self.places[two]['name'])
        d.text((pad + 8, 4), '%s %s %s' % (names[1], BESIDE[side], names[0]), font=font, fill='white')
        return im


def _way(g, c):
    return 'land' if g.walk[c[1], c[0]] else 'water' if g.wet[c[1], c[0]] else 'land' if c in g.jump else None


def _group(kind):
    """what blocks, in the groups that may stand side by side over a border: a tree beside a tree, rock beside rock"""
    return 'green' if kind in GREEN else kind


def _runs(numbers):
    """1 2 3 7 -> 1-3, 7"""
    out = []
    for i in sorted(numbers):
        if out and out[-1][1] == i - 1:
            out[-1][1] = i
        else:
            out.append([i, i])
    return ', '.join('%d-%d' % (a, b) if a != b else str(a) for a, b in out) or 'nowhere'


def run(region, only=(), so_far=False, write=True):
    return World(Atlas(os.path.join(folder_of(region), 'atlas.json'))).lay(only, so_far, write).check()
