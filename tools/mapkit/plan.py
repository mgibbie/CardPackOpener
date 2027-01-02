"""Reads a plan (README.md, "The plan") and builds the map: letters, heights, stamps, then the game's own two JSON files."""
import json
import os
import random
import re

from PIL import Image, ImageDraw

import gamedata
import heights
import learn
import mix
import spots
import stamps
from lay import NONE, Board, lay
from sheets import Sheet, tables

GAMES = {'hoenn': 'emerald', 'kanto': 'firered', 'sinnoh': 'sinnoh', 'emerald': 'emerald', 'firered': 'firered'}
SIDES = {'left': 'left', 'right': 'right', 'up': 'up', 'down': 'down', 'top': 'up', 'bottom': 'down', 'north': 'up', 'south': 'down', 'west': 'left', 'east': 'right'}
MAP_TYPES = {'town': 'MAP_TYPE_TOWN', 'city': 'MAP_TYPE_CITY', 'route': 'MAP_TYPE_ROUTE', 'wild place': 'MAP_TYPE_ROUTE', 'cave': 'MAP_TYPE_UNDERGROUND'}
ROOMS = {'house': 'MUS_LITTLEROOT', 'center': 'MUS_POKE_CENTER', 'mart': 'MUS_POKE_MART', 'gym': 'MUS_GYM', 'gate': 'MUS_ROUTE101', 'hall': 'MUS_ROUTE101'}
MAP_TYPES.update({k: 'MAP_TYPE_INDOOR' for k in ROOMS})
NOWHERE = ('MAP_DYNAMIC', '0')        # a door that has a name and no target yet: whoever links the region says where it leads
GROUND = 3            # the elevation of the lowest ground; each level above it is two more (4 would be drawn over the treetops)
MOST_LEVELS = 6
BRIDGE = range(0x70, 0x7B)
KEYS = {'name', 'kind', 'sheet', 'colour', 'about', 'trees', 'plan', 'height', 'steps', 'walls', 'stamps', 'exits', 'warps', 'people', 'trainers', 'items', 'hidden',
        'signs', 'berries', 'blocks', 'triggers', 'rooms', 'moves', 'map', 'reasons', 'like', 'shelves', 'things', 'fray',
        'things_from', 'marks', 'areas', 'lowest', 'levels', 'lit', 'climbs'}
BLOCKS = {  # what a field move clears: graphics, movement, script
    'cut': ('CUTTABLE_TREE', 'LOOK_AROUND', 'EventScript_CutTree'), 'smash': ('BREAKABLE_ROCK', 'LOOK_AROUND', 'EventScript_RockSmash'),
    'strength': ('PUSHABLE_BOULDER', 'LOOK_AROUND', 'EventScript_StrengthBoulder'),
    # Alola's rides that break rocks: SHARPEDO those in the water, MUDSDALE rubble
    'sharpedo': ('BREAKABLE_ROCK', 'LOOK_AROUND', 'EventScript_RockSmash'), 'mudsdale': ('BREAKABLE_ROCK', 'LOOK_AROUND', 'EventScript_RockSmash')}
BLOCKS_KANTO = {'cut': 'CUT_TREE', 'smash': 'ROCK_SMASH_ROCK', 'strength': 'PUSHABLE_BOULDER'}


class PlanError(ValueError):
    pass


def constant(name):
    """KalosRoute3 -> KALOS_ROUTE3, GraniteCave_1F -> GRANITE_CAVE_1F"""
    return re.sub(r'[a-z](?=[A-Z])|[0-9]F(?=[A-Z])|[0-9](?=[A-Z][a-z])', r'\g<0>_', name).upper()


class Plan:
    """A plan made ready: the full-size letters with the trees put in, the stamps in their places, and the heights."""

    def __init__(self, d, folder='.', place=None):
        """`place` is what a region's atlas says of this map (region.py): its ids, its joins, its doors"""
        self.d, self.folder, self.place = d, folder, place or {}
        odd = set(d) - KEYS
        if odd:
            raise PlanError('unknown words in the plan: %s' % ', '.join(sorted(odd)))
        self.name, self.kind = d['name'], d.get('kind', 'route')
        if self.kind not in MAP_TYPES:
            raise PlanError('kind is one of: %s' % ', '.join(MAP_TYPES))
        if any('why' not in r for r in d.get('reasons', [])) or isinstance(d.get('reasons'), dict):
            raise PlanError('"reasons" is a list of {"what": words of the complaint, "x":, "y":, "near":, "why": ...}')
        if not isinstance(d['sheet'], list) or len(d['sheet']) not in (2, 3):
            raise PlanError('"sheet" is [land, secondary set], and a third word when the primary is not General: ["hoenn", "GenericBuilding", "Building"]')
        land, second = d['sheet'][:2]
        self.game = GAMES.get(land, land)
        if self.game not in gamedata.PRIMARY_TILES:
            raise PlanError('no sheet for "%s"' % land)
        self.secondary = 'gTileset_' + second
        self.sheet = Sheet(self.game, self.secondary, d.get('colour'), 'gTileset_' + d['sheet'][2] if len(d['sheet']) > 2 else None)
        self.primary, self.room = self.sheet.primary, self.kind in ROOMS
        const = constant(self.name)
        self.map_id = d.get('map', {}).get('id') or self.place.get('id') or 'MAP_' + const
        self.layout_id = d.get('map', {}).get('layout') or self.place.get('layout') or 'LAYOUT_' + const
        self.exits = self._exits()
        self.letters = self._letters()
        self.h, self.w = len(self.letters), len(self.letters[0])
        self.fixed, self.placed, self.warps = {}, [], []
        self.beneath = {}                     # (x, y): the tiles of stamps that lie under another one there
        self.stamp_words = {}                 # (x, y): (solid, elevation) of a stamp's tile
        self.under = {}                       # (x, y): the plan's letter there
        self.remarks = []                     # (x, y, what): for a person to look at
        self.doors = {}                       # name: {'at': [(x, y)], 'from': side or None}
        self.names = [(k, 'spot', tuple(v)) for k, v in d.get('marks', {}).items()] + [(s['name'], 'spot', (s['x'], s['y'])) for s in d.get('signs', []) if s.get('name')]
        self._stamps()
        self._boulders()
        self.shelf = self._shelves()
        if self.d.get('fray'):
            self._fray(self.d['fray'])
        self.high = self._heights()

    def _exits(self):
        """the plan's exits; what one leaves out, the map or the offset, it takes from the atlas's join on that side"""
        out = []
        for e in self.d.get('exits', []):
            side = SIDES.get(e['side'])
            if not side:
                raise PlanError('an exit\'s side is one of: %s' % ', '.join(SIDES))
            fits = [j for j in self.place.get('joins', []) if j['side'] == side and (j['from'] is None or j['from'] <= e['to'] and e['from'] <= j['to'])]
            if e.get('map'):
                fits = [j for j in fits if j['map'] == e['map']]
            if len(fits) == 1:
                e = {'offset': fits[0]['offset'], **e, 'map': fits[0]['map']}
            out.append({**e, 'side': side})
        return out

    def _things(self):
        """the plan's own stamps: those of the files it names, then its own"""
        out = {}
        for path in self.d.get('things_from', []):
            with open(os.path.join(self.folder, path), encoding='utf8') as f:
                out.update(json.load(f))
        out.update(self.d.get('things', {}))
        try:
            return stamps.own(out, len(gamedata.tiles(self.primary, self.secondary, self.game)))
        except ValueError as e:
            raise PlanError(str(e))

    def _boulders(self):
        """"o" on a ground for which the sheet has a boulder of its own ("stands") is that boulder; the ground goes on under it"""
        stands = self.sheet.letters.get('o', {}).get('stands')
        for y, r in enumerate(self.letters if stands else ()):
            for x in [x for x, c in enumerate(r) if c == 'o']:
                near = [self.letters[y + b][x + a] for a, b in heights.ROUND if 0 <= x + a < self.w and 0 <= y + b < self.h]
                near = ['m' if c in self.sheet.rocks and 'm' in stands else c for c in near if c not in 'oTn?']
                ground = max(near, key=lambda c: (near.count(c), c)) if near else ''
                if ground in stands:
                    r[x], self.fixed[x, y], self.stamp_words[x, y] = ground, stands[ground], (True, None)
                elif not set(near) & set('wp~') and 'sea' in self.sheet.letters['o'].get('name', ''):
                    have = sorted(n for n, s in self.sheet.things.items() if 'boulder' in n or 'rock' in n)
                    self.remarks.append((x, y, 'a rock of the sea on land: this sheet has no boulder for "%s"; as a stamp there is: %s' % (ground, ', '.join(have) or 'none')))

    def _rows(self, key, w=None, h=None):
        rows = self.d.get(key)
        if not rows:
            return None
        rows = [r if isinstance(r, str) else ''.join(r) for r in rows]
        w, h = w or len(rows[0]), h or len(rows)
        if len(rows) != h:
            raise PlanError('%s has %d rows, not %d' % (key, len(rows), h))
        for y, r in enumerate(rows):
            if len(r) != w:
                raise PlanError('%s: row %d is %d wide, not %d' % (key, y, len(r), w))
        return rows

    def _letters(self):
        plan = self._rows('plan')
        if not plan:
            raise PlanError('a plan needs "plan"')
        g = [list(r) for r in plan]
        w, h = len(g[0]), len(g)
        trees = self.d.get('trees')
        if trees:
            if w % 2 or h % 2:
                raise PlanError('with a half-size tree layer the map has even sides, not %dx%d' % (w, h))
            if len(trees) != h // 2:
                raise PlanError('trees has %d rows, not %d' % (len(trees), h // 2))
            for y, r in enumerate(trees):
                on = int(r.startswith('>'))        # "> TT.": this row stands one tile further to the right
                r = r[2 if r.startswith('> ') else on:]
                if len(r) != w // 2:
                    raise PlanError('trees: row %d is %d wide, not %d' % (y, len(r), w // 2))
                for x, c in enumerate(r):
                    if c == 'T':
                        for a in (0, 1) if x or not on else (-1, 0, 1):        # half a tree is left at the map's edge
                            if 2 * x + a + on < w:
                                g[2 * y][2 * x + a + on] = g[2 * y + 1][2 * x + a + on] = 'T'
                    elif c not in '. ':
                        raise PlanError('trees: only T and . , not "%s" (row %d)' % (c, y))
        mist = self.sheet.letters.get('T', {}).get('mist', {})      # a wood's trees in other pictures, each with a letter of its own
        self.mist = {(x, y): c for y, r in enumerate(g) for x, c in enumerate(r) if c in mist}
        for x, y in self.mist:
            g[y][x] = 'T'
        for y, r in enumerate(g):
            for x, c in enumerate(r):
                if c == ' ':
                    r[x] = c = '.'
                if c not in self.sheet.letters:
                    raise PlanError('"%s" at %d,%d: this sheet has %s%s' % (c, x, y, ' '.join(sorted(self.sheet.letters)), self._elsewhere(c)))
        return g

    def _elsewhere(self, c):
        """which secondary sets of the same land do have the letter"""
        have = sorted(k[1].replace('gTileset_', '') for k, t in tables().items() if k[0] == self.game and c in t['letters'])
        things = [n.replace('_', ' ') for n in self.sheet.things if 'bridge' in n or 'boardwalk' in n] if c == 'B' else []
        return ('; "%s" is in: %s' % (c, ', '.join(have)) if have else '') + ('; as a stamp there is: %s' % ', '.join(things) if things else '')

    def _stamps(self):
        known = stamps.of_sheet(self.sheet, self._things())
        boards = [{'what': s['board'], 'x': s['x'], 'y': s['y']} for s in self.d.get('signs', []) if s.get('board')]
        owner = {}                            # (x, y): the thing whose tile lies there
        for s in self.d.get('stamps', []) + boards:
            covers = {}
            one = stamps.find(known, s['what'])
            if not one:
                raise PlanError('no stamp "%s"; this sheet has: %s' % (s['what'], ', '.join(sorted(known))))
            doors = one.get('doors') or [d for d in (one.get('door'),) if d]
            door = doors[0] if doors else None
            x, y = s.get('x'), s.get('y')
            if 'door' in s and not door:
                raise PlanError('stamp "%s" has no door to be placed by' % s['what'])
            if 'door' in s:                   # placed by its door instead of its corner
                x, y = s['door'][0] - door[0], s['door'][1] - door[1]
            for b, row in enumerate(one['ids']):
                for a, i in enumerate(row):
                    if i in (None, stamps.HOLE):
                        continue
                    if not (0 <= x + a < self.w and 0 <= y + b < self.h):
                        raise PlanError('stamp "%s" at %d,%d hangs over the edge' % (s['what'], x, y))
                    if (x + a, y + b) in owner and self.fixed[x + a, y + b] != i:
                        covers.setdefault(owner[x + a, y + b], (x + a, y + b))
                    owner[x + a, y + b] = s['what']
                    if (x + a, y + b) in self.fixed:
                        self.beneath.setdefault((x + a, y + b), []).append(self.fixed[x + a, y + b])
                    self.fixed[x + a, y + b] = i
                    level = (one.get('elevation') or [[None] * len(row)] * (b + 1))[b][a]
                    if 'set' in one and level not in (0, 15):     # cut out of a real map: it stood on that map's ground, not on this one's
                        level = None
                    self.stamp_words[x + a, y + b] = bool(one['solid'][b][a]), level
                    if not one.get('on'):
                        self.under.setdefault((x + a, y + b), self.letters[y + b][x + a])
                        self.letters[y + b][x + a] = '?'
            self.remarks += [(*at, 'the "%s" covers a part of the "%s"' % (s['what'], other)) for other, at in covers.items()]
            self.placed.append({'what': s['what'], 'x': x, 'y': y, 'w': len(one['ids'][0]), 'h': len(one['ids']), 'door': door and (x + door[0], y + door[1])})
            if s.get('warp') and not door:
                raise PlanError('stamp "%s" has no door to put a warp on' % s['what'])
            if door and (s.get('warp') or s.get('name')):
                self._door([(x + a, y + b) for a, b in doors], s.get('name'), s.get('warp') and _target(s['warp']), s.get('from'))
            elif s.get('name'):
                self.names.append((s['name'], 'stamp', self.placed[-1]))
        for w in self.d.get('warps', []):
            if not w.get('map') and not w.get('name'):
                raise PlanError('a warp says where it leads ("map") or what it is called ("name")')
            self._door([(w['x'], w['y'])], w.get('name'), (w['map'], str(w.get('id', 0))) if w.get('map') else None, w.get('from'))
        self._own_doors()

    def _own_doors(self):
        """doors that the atlas leads to another door of this map: the number of the warp they come out of"""
        own = self.map_id
        for name, one in self.doors.items():
            listed = self.place.get('doors', {}).get(name) or {}
            to = self.doors.get(listed.get('to'))
            if listed.get('map') == own and to:
                n = next(i for i, w in enumerate(self.warps) if w[:2] == tuple(to['at'][0]))
                self.warps = [w[:2] + (own, str(n)) if w[:2] in {tuple(c) for c in one['at']} else w for w in self.warps]

    def _door(self, at, name, target, way):
        """tiles that lead away: a warp for each, and under one name when the door has one"""
        listed = self.place.get('doors', {}).get(name)
        for x, y in at:
            self.warps.append((x, y) + (target or listed and (listed['map'], '0') or NOWHERE))
        if name:
            one = self.doors.setdefault(name, {'at': [], 'from': None})
            one['at'] += at
            one['from'] = way or one['from']

    def names_door(self, at):
        """does the door at this tile lead anywhere"""
        return any(w[:2] == tuple(at) and w[2:] != NOWHERE for w in self.warps) or any(tuple(at) in map(tuple, d['at']) for d in self.doors.values())

    def _shelves(self):
        """Rock as a person draws it: outlines, each one level higher than what it lies on. A tile's number is how many of them
        hold it. The rim of a shelf becomes the face (C), so the letters inside only have to say what its top is."""
        outlines = self.d.get('shelves')
        if not outlines:
            return None
        high = [[0] * self.w for _ in range(self.h)]
        for k, s in enumerate(outlines):
            s = s if isinstance(s, dict) else {'points': s}
            tiles = _inside(s['points'], self.w, self.h)
            if not tiles:
                raise PlanError('shelf %d holds no tile' % (k + 1))
            for x, y in tiles:
                high[y][x] += 1
        level = lambda x, y: high[min(self.h - 1, max(0, y))][min(self.w - 1, max(0, x))]
        for y in range(self.h):
            for x in range(self.w):
                if self.letters[y][x] not in 'SBTn?=' and any(level(x + a, y + b) < high[y][x] for a, b in heights.ROUND):
                    if self.letters[y][x] not in self.sheet.rocks or self.letters[y][x] == 'm':
                        self.letters[y][x] = 'C'
        for k, s in enumerate(outlines):
            points, meant = (s['points'], s.get('narrow')) if isinstance(s, dict) else (s, False)
            if meant:
                continue
            tiles = _inside(points, self.w, self.h)
            low = min(high[y][x] for x, y in tiles)
            flat = {(x, y) for x, y in tiles if high[y][x] == low}
            wide = set()
            for x, y in flat:
                block = [(x + a, y + b) for a in range(3) for b in range(2)]
                if all(e in flat or not (0 <= e[0] < self.w and 0 <= e[1] < self.h) for e in block):
                    wide |= set(block)
            thin = sorted(flat - wide, key=lambda e: (e[1], e[0]))
            if len(thin) > 0.15 * len(flat):
                self.remarks.append(thin[len(thin) // 2] + ('shelf %d is less than 3 wide and 2 deep on %d of its %d tiles; widen it, or say "narrow" (a face two rows deep belongs round a cave mouth)'
                                                           % (k + 1, len(thin), len(flat)),))
        return high

    def _fray(self, share):
        """The open side of tall grass, less straight: some tiles of an edge go, some single tufts come. Always the same ones, so a
        plan gives the same map twice. Only where the grass touches lawn, never within one tile of a thing or a way out."""
        g, w, h = self.letters, self.w, self.h
        share = 0.2 if share is True else float(share)
        dice = random.Random(self.name)
        busy = {(o['x'] + a, o['y'] + b) for key in ('people', 'trainers', 'items', 'signs', 'berries', 'blocks', 'warps') for o in self.d.get(key, []) for a in (-1, 0, 1) for b in (-1, 0, 1)}
        busy |= {(x, y) for x in range(w) for y in range(h) if x in (0, w - 1) or y in (0, h - 1)}
        at = lambda x, y: g[y][x] if 0 <= x < w and 0 <= y < h else ' '
        N4 = list(heights.N4.values())
        before = [''.join(r) for r in g]
        was = lambda x, y: before[y][x] if 0 <= x < w and 0 <= y < h else ' '
        for y in range(h):
            for x in range(w):
                if (x, y) in busy:
                    continue
                here, near = was(x, y), [was(x + a, y + b) for a, b in N4]
                if here == ',' and near.count('.') == 1 and near.count(',') == 3 and dice.random() < share:
                    beside = [at(x + a, y + b) for a, b in N4]
                    if beside.count(',') == 3:                      # not two in a row: a tooth, not a trench
                        g[y][x] = '.'
                elif here == '.' and near.count('.') == 4 and dice.random() < share / 4:
                    two = [was(x + 2 * a, y + 2 * b) for a, b in N4]
                    if ',' in two and ',' not in [at(x + a, y + b) for a, b in heights.ROUND]:
                        g[y][x] = ','

    def _heights(self):
        """digits where the plan has them, then what the shelves say; "." and blank are for the kit to count"""
        rows = self._rows('height', self.w, self.h)
        given = [[None] * self.w for _ in range(self.h)]
        for y, r in enumerate(self.shelf or []):
            for x, v in enumerate(r):
                if v or self.letters[y][x] not in self.sheet.rocks:
                    given[y][x] = v
        for y, r in enumerate(rows or []):
            for x, c in enumerate(r):
                if c.isdigit():
                    given[y][x] = int(c)
                elif c not in '. ':
                    raise PlanError('height: digits or . , not "%s" at %d,%d' % (c, x, y))
        letters, vague = self.letters, heights.VAGUE
        if self.sheet.bare:                                    # its stamps and trees stand on ground of a known height: the rock beside them ends as beside any other
            flat = lambda c: c in self.sheet.letters and c not in self.sheet.rocks and c not in 'STn'
            letters = [[self.under[x, y] if c == '?' and flat(self.under.get((x, y))) else c for x, c in enumerate(row)] for y, row in enumerate(letters)]
            vague = 'n?S'
        return heights.fill(letters, given, self.sheet.rocks, self.d.get('steps', 2), vague, self.d.get('walls', self.sheet.walls or self.kind == 'cave'))


def _inside(points, w, h):
    """the tiles of an outline drawn from tile to tile, those it runs through too"""
    im = Image.new('1', (w, h))
    points = [tuple(p) for p in points]
    ImageDraw.Draw(im).polygon(points, fill=1, outline=1)
    return {(x, y) for y in range(h) for x in range(w) if im.getpixel((x, y))}


def _target(warp):
    if isinstance(warp, dict):
        return warp['map'], str(warp.get('id', 0))
    if isinstance(warp, (list, tuple)):
        return warp[0], str(warp[1])
    return warp, '0'


def state_of(d, folder):
    """a plan that is another state of a map ("of": the name of that map's plan) is that plan with this one's words over it: a word
    that is a list goes on where the first one ends, "without" takes stamps out of it again, "swap" lays one stamp for another"""
    if 'of' not in d:
        return d
    with open(os.path.join(folder, d['of'] + '.json'), encoding='utf8') as f:
        out = json.load(f)
    if not d.get('map', {}).get('layout'):
        raise PlanError('another state of a map needs a layout of its own: "map": {"layout": "LAYOUT_..."}')
    changed = {k for k in ('plan', 'exits', 'warps', 'name', 'kind') if k in d}
    if changed:
        raise PlanError('another state of a map keeps its %s' % ', '.join(sorted(changed)))
    swap, without, used = d.get('swap', []), d.get('without', []), set()
    stamps, same = [], lambda w, s: all(s.get(k) == v for k, v in w.items() if k != 'by')
    for s in out.get('stamps', []):
        k = next((k for k, w in enumerate(swap + without) if same(w, s)), None)
        if k is not None:
            used.add(k)
        if k is None or k < len(swap):
            stamps.append(s if k is None else {**s, 'what': swap[k]['by']})
    left = [w for k, w in enumerate(swap + without) if k not in used]
    if left:
        raise PlanError('no such stamp in %s: %s' % (d['of'], left[0]))
    out['stamps'] = stamps
    for k, v in d.items():
        if k not in ('of', 'swap', 'without'):
            out[k] = out[k] + v if isinstance(v, list) and k in out and k != 'sheet' else {**out.get(k, {}), **v} if isinstance(v, dict) else v
    return out


def read(path, atlas=None):
    """a plan's file; when it lies in a region's plans/ folder the atlas beside that folder says its ids, joins and doors"""
    import region
    folder = os.path.dirname(os.path.abspath(path))
    with open(path, encoding='utf8') as f:
        d = state_of(json.load(f), folder)
    atlas = atlas or region.beside(folder)
    return Plan(d, folder, atlas and atlas.place_of(d['name']))


def not_the_games_own(folder):
    where = os.path.realpath(folder)
    inside = lambda data: (os.path.normcase(where) + os.sep).startswith(os.path.normcase(os.path.realpath(data)) + os.sep)
    if inside(gamedata.DATA) or inside(gamedata.GAME_DATA):
        raise PlanError('the kit does not write into the game\'s own data; copy the files there by hand')


class Built:
    """the laid map: .map and .layout as the game stores them, .notes from the laying"""

    def __init__(self, plan, learned=True):
        self.plan = plan
        board = Board(plan.sheet, plan.letters, plan.high, plan.fixed, plan.under)
        board.mist, board.placed = plan.mist, plan.placed
        near = learn.load(plan.game, plan.primary)[0] if learned else None
        self.ids = lay(board, near)
        for x0, y0, x1, y1 in plan.d.get('lit', []):       # the edge of a dark wood towards a sunny map
            for y in range(y0, y1 + 1):
                for x in range(x0, x1 + 1):
                    self.ids[y][x] = plan.sheet.lit.get(self.ids[y][x], self.ids[y][x])
        self.notes = list(board.notes)
        for s in plan.placed:
            at = [(x, y) for x, y in board.square if s['x'] <= x < s['x'] + s['w'] and s['y'] <= y < s['y'] + s['h']]
            if at:
                plan.remarks.append((*at[0], 'the "%s" brings another ground than the one here, on %d of its tiles' % (s['what'], len(at))))
        self.wanted = mix.settle(plan, board, self.ids, near)         # stamps on a ground this sheet cannot show under them
        if self.wanted:
            plan.remarks.append((*self.wanted[0][:2], 'stamps on a ground this sheet cannot show under them yet: %d tiles, at %s; mixes.py of the drawings gathers them'
                                 % (len(self.wanted), ' '.join('%d,%d' % t[:2] for t in self.wanted[:8]))))
        self.notes += [(x, y, 'the sheet has no tile for "%s" here' % plan.letters[y][x]) for y, r in enumerate(self.ids) for x, i in enumerate(r) if i == NONE]
        self.elevations = self._elevations()
        self.layout, self.map = self._layout(), self._map()
        gamedata.hold(self.map, self.layout)
        self.game_map = gamedata.Map(plan.name)
        self.game_map.openings = {(SIDES[e['side']], e['map']): (e['from'], e['to']) for e in plan.exits if e.get('map')}     # for a neighbour that is not there yet

    def _elevations(self):
        p, t = self.plan, gamedata.tiles(self.plan.primary, self.plan.secondary, self.plan.game)
        self.solid = [[self._solid(x, y) for x in range(p.w)] for y in range(p.h)]
        fixed_level = lambda x, y: p.sheet.letters.get(p.letters[y][x], {}).get('level')
        doors = {(x, y) for x, y, _, _ in p.warps if 0 <= x < p.w and 0 <= y < p.h and t.behavior(self.ids[y][x]) in stamps.DOORS}
        ground = [(p.high[y][x], (x, y) in doors) for y in range(p.h) for x in range(p.w) if not self.solid[y][x] and fixed_level(x, y) is None]
        used = sorted({v for v, _ in ground})
        if len(used) > MOST_LEVELS:           # a door in a face stands at a height where nobody walks, and needs no level of its own
            used = sorted({v for v, door in ground if not door})
        if len(used) > MOST_LEVELS:
            raise PlanError('%d levels of ground; the game has room for %d' % (len(used), MOST_LEVELS))
        lowest = p.d.get('lowest', GROUND)          # a map that goes on from its neighbour's upper level starts higher
        most = GROUND + 2 * (MOST_LEVELS - 1)
        if lowest not in range(GROUND, most + 1, 2) or lowest + 2 * (len(used) - 1) > most:
            raise PlanError('lowest: the elevation of the lowest ground is 3, 5, 7 .., and the highest at most %d; not %s with %d levels' % (most, lowest, len(used)))
        number = {v: lowest + 2 * k for k, v in enumerate(used)}
        out = []
        for y in range(p.h):
            row = []
            for x in range(p.w):
                c, own = p.letters[y][x], p.stamp_words.get((x, y), (0, None))[1]
                if self.solid[y][x]:
                    e = 0
                elif own is not None:
                    e = own
                elif c != '?' and fixed_level(x, y) is not None:
                    e = fixed_level(x, y)
                elif c == 'B' or t.behavior(self.ids[y][x]) in BRIDGE:
                    e = 15
                else:
                    e = number.get(p.high[y][x], lowest)
                row.append(e)
            out.append(row)
        for x0, y0, x1, y1, e in p.d.get('levels', []):      # said outright: a deck whose planks are drawn over whoever has not the height for it
            for y in range(y0, y1 + 1):
                for x in range(x0, x1 + 1):
                    if not self.solid[y][x]:
                        out[y][x] = e
        for x, y in doors:                    # a door is stepped into from any level
            out[y][x] = 0
        return out

    def _solid(self, x, y):
        p = self.plan
        if (x, y) in p.stamp_words:
            return p.stamp_words[x, y][0]
        return bool(p.sheet.letters[p.letters[y][x]].get('solid'))

    def _layout(self):
        p = self.plan
        border = p.d.get('map', {}).get('border') or p.sheet.border or [[1, 1], [1, 1]]
        if isinstance(border, str):                                   # a letter: what lies past the edge is that ground (sky round a garden in the air, rock round a cave)
            r = p.sheet.letters[border]
            i = r['blob'][4] if 'blob' in r else r['fill'][0]
            border = [[i, i], [i, i]]
        return {'id': p.layout_id, 'name': p.name + '_Layout', 'width': p.w, 'height': p.h, 'border_width': len(border[0]), 'border_height': len(border),
                'primary_tileset': p.sheet.dress, 'secondary_tileset': p.secondary, 'border': border, 'game': p.game,
                'map': [[gamedata.word(max(0, self.ids[y][x]), self.solid[y][x], self.elevations[y][x]) for x in range(p.w)] for y in range(p.h)]}

    def _at(self, x, y):
        """the elevation of something that stands at x, y"""
        return self.elevations[y][x] if 0 <= x < self.plan.w and 0 <= y < self.plan.h and self.elevations[y][x] not in (0, 15) else GROUND

    def _map(self):
        p, d = self.plan, self.plan.d
        const = constant(p.name)
        out = {'id': p.map_id, 'name': p.name, 'layout': p.layout_id, 'music': ROOMS.get(p.kind, 'MUS_ROUTE101'), 'region_map_section': 'MAPSEC_' + const, 'requires_flash': False,
               'weather': 'WEATHER_NONE' if p.kind == 'cave' else 'WEATHER_SUNNY', 'map_type': MAP_TYPES[p.kind], 'allow_cycling': True,
               'allow_escaping': p.kind == 'cave', 'allow_running': True, 'show_map_name': True, 'battle_scene': 'MAP_BATTLE_SCENE_NORMAL'}
        if p.room:
            out.update({'weather': 'WEATHER_NONE', 'allow_cycling': False, 'show_map_name': False})
            out['battle_scene'] = 'MAP_BATTLE_SCENE_GYM' if p.kind == 'gym' else out['battle_scene']
        out.update({k: v for k, v in d.get('map', {}).items() if k != 'border'})
        exits = [{'map': e['map'], 'offset': e.get('offset', 0), 'direction': SIDES[e['side']]} for e in p.exits if e.get('map')]
        out['connections'] = exits or None
        out['object_events'] = self._objects(const)
        out['warp_events'] = [{'x': x, 'y': y, 'elevation': self.elevations[y][x], 'dest_map': m, 'dest_warp_id': i} for x, y, m, i in p.warps]
        out['coord_events'] = [{'type': 'trigger', 'elevation': self._at(t['x'], t['y']), **t} for t in d.get('triggers', [])]
        out['bg_events'] = [{'type': 'sign', 'x': s['x'], 'y': s['y'], 'elevation': 0, 'player_facing_dir': 'BG_EVENT_PLAYER_FACING_ANY',
                             'script': s.get('script', '%s_EventScript_Sign%d' % (p.name, k + 1))} for k, s in enumerate(d.get('signs', []))] \
            + [{'type': 'hidden_item', 'x': s['x'], 'y': s['y'], 'elevation': self._at(s['x'], s['y']), 'item': 'ITEM_' + s['item'].replace('ITEM_', ''),
                'flag': s.get('flag', 'FLAG_HIDDEN_ITEM_%s_%s' % (const, s['item'].replace('ITEM_', '')))} for s in d.get('hidden', [])]
        return out

    def _objects(self, const):
        d, name, out = self.plan.d, self.plan.name, []

        def add(o, gfx, moves, script, sight='0', trainer=False, flag='0', reach=0):
            out.append({'graphics_id': 'OBJ_EVENT_GFX_' + gfx.upper().replace('OBJ_EVENT_GFX_', ''), 'x': o['x'], 'y': o['y'], 'elevation': self._at(o['x'], o['y']),
                        'movement_type': 'MOVEMENT_TYPE_' + moves, 'movement_range_x': reach, 'movement_range_y': reach,
                        'trainer_type': 'TRAINER_TYPE_' + ('NORMAL' if trainer else 'NONE'), 'trainer_sight_or_berry_tree_id': str(sight),
                        'script': o.get('script', script), 'flag': o.get('flag', flag)})
            if self.plan.game == 'firered':
                out[-1]['type'] = 'object'

        def moves(o):
            return o['moves'].upper() if 'moves' in o else 'FACE_' + o['faces'].upper() if 'faces' in o else 'LOOK_AROUND'
        for k, o in enumerate(d.get('people', [])):
            add(o, o.get('who', 'MAN_3'), moves(o), '%s_EventScript_Person%d' % (name, k + 1), reach=int(o.get('moves', '').startswith('WANDER')))
        for k, o in enumerate(d.get('trainers', [])):
            add(o, o.get('who', 'YOUNGSTER'), moves(o), '%s_EventScript_Trainer%d' % (name, k + 1), o.get('sees', 3), True)
        for o in d.get('items', []):
            item = o['item'].replace('ITEM_', '')
            add(o, 'ITEM_BALL', 'LOOK_AROUND', '%s_EventScript_Item%s' % (name, item.title().replace('_', '')), flag='FLAG_ITEM_%s_%s' % (const, item))
        for k, o in enumerate(d.get('berries', [])):
            add(o, 'BERRY_TREE', 'BERRY_TREE_GROWTH', 'BerryTreeScript', o.get('tree', 'BERRY_TREE_%s_%d' % (const, k + 1)))
        for k, o in enumerate(d.get('blocks', [])):
            gfx, way, script = BLOCKS[o['what']]
            add(o, BLOCKS_KANTO[o['what']] if self.plan.game == 'firered' else gfx, way, script, flag='FLAG_TEMP_%X' % (0x11 + k))
        return out

    def things(self):
        """{kind: [(x, y, ..)]} for the picture and the checks"""
        d = self.plan.d
        at = lambda key, *more: [(o['x'], o['y']) + tuple(o.get(k) for k in more) for o in d.get(key, [])]
        return {'person': at('people'), 'trainer': at('trainers', 'sees', 'faces'), 'item': at('items'), 'hidden': at('hidden'), 'berry': at('berries'),
                'sign': at('signs'), 'block': at('blocks', 'what')}

    def spots(self):
        """the names of this place for whoever builds on it (spots.py), or {} when it has none"""
        from ground import Ground
        return spots.of(self.plan, Ground(self.game_map))[0]

    def write(self, folder):
        """layouts/ and maps/ under the folder, in the game's own form; never into the game's own data"""
        not_the_games_own(folder)
        out, named = [], self.spots()
        for part, name, thing in (('layouts', self.layout['id'], self.layout), ('maps', self.map['name'] + '_map', self.map)) + ((('layouts', self.layout['id'] + '.spots', named),) if named else ()):
            os.makedirs(os.path.join(folder, part), exist_ok=True)
            out.append(os.path.join(folder, part, name + '.json'))
            with open(out[-1], 'w', encoding='utf8', newline='\n') as f:
                json.dump(thing, f, separators=(',', ':'))
        return out
