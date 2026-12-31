"""The atlas of HISUI: every map, where it lies, how it hangs together, and the proof that the story's shut roads hold.

    python -B tools/regions/HISUI/ground/atlas_make.py            checks, then writes atlas.json, ATLAS.md and chokes.json beside this file
                                                                  and section 1c of Plans/regions/HISUI.md between its two marks
    python -B tools/regions/HISUI/ground/atlas_make.py --check    only checks, and says which of these files are behind

The maps stand in part_west.py and part_east.py, what each must hold in
atlas_holds.py and atlas_holds_east.py, the common words in atlas_kit.py. The story's path is ../chokes.json: places, roads and the 41 steps.
Nothing is written while one check fails. ROCK CLIMB is unknown to tools/regions/flood.mjs, so a climb goes into chokes.json as a link between the
foot and the top of its face, open after SNEASLER."""
import importlib
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.dont_write_bytecode = True
import atlas_kit as kit                                                                    # noqa: E402
from atlas_kit import (AT, BACK, BATCHES, CLIMBS, COMMON, DOORS, JOINS, LINKS, MAPS, NECKS, OUTDOOR, RIDES, RIVERS, SEAMS, SETS, SHUT, WAIT, WATER,  # noqa: E402
                       full, short, words)

PARTS = [importlib.import_module(p) for p in ('part_west', 'part_east') if os.path.exists(os.path.join(HERE, p + '.py'))]
for _n in NECKS:                         # a neck or a shut way may be written before the map it leads to
    _n['to'] = full(_n['to']) if full(_n['to']) in MAPS else _n['to']
SHUT[:] = [(x[0], full(x[1]) if full(x[1]) in MAPS else x[1]) + x[2:] for x in SHUT]
HOLDERS = [importlib.import_module(p) for p in ('atlas_holds', 'atlas_holds_east') if os.path.exists(os.path.join(HERE, p + '.py'))]
START = 'HisuiPreludeBeach'
WAKE = 'wake'
PLAN = os.path.join(HERE, '..', '..', '..', '..', 'Plans', 'regions', 'HISUI.md')
MARKS = '<!-- 1c: written by tools/regions/HISUI/ground/atlas_make.py, do not edit -->', '<!-- 1c: end -->'
MOST, LONGEST = 4400, 120               # tiles of a map, and its longest side: what the engine already carries
NECK, OPEN = 3, 5                       # a neck is at most this wide, any other way between two fields at least this
CROWD = 5                               # so many maps of the open on one sheet: each needs a line in ONLY
SITTING, LOAD = 7, 6600                 # plans in one sitting at most, and the tiles they may have together

# every named place of Plans/regions/HISUI.md, by land. A land with one map must have them all. A name that is no place of chokes.json names its map
PLACES = {
    'JUBILIFE VILLAGE': {'Jubilife Village': None, 'Training Grounds': None, 'Prelude Beach': None, 'the practice field': 'PracticeField', 'GALAXY HALL': 'GalaxyHall_1F', 'the offices upstairs': 'GalaxyHall_2F',
                         'KAMADO\'s office': 'GalaxyHall_3F', 'the SUPPLY CORPS': 'GalaxyHall_B1', 'the hall\'s roof': 'GalaxyHall_Roof', 'your quarters': 'JubilifeVillage_YourQuarters',
                         'the training hall': 'JubilifeVillage_TrainingHall', 'craftworks': 'JubilifeVillage_Craftworks', 'general store': 'JubilifeVillage_GeneralStore', 'clothier': 'JubilifeVillage_Clothier',
                         'hairdresser': 'JubilifeVillage_Hairdresser', 'photo studio': 'JubilifeVillage_PhotoStudio', 'trading post': 'JubilifeVillage_TradingPost', 'the farmhouse': 'JubilifeVillage_Farmhouse'},
    'OBSIDIAN FIELDLANDS': dict.fromkeys(['Fieldlands west gate', 'Fieldlands Camp', 'Aspiration Hill', 'Floaro Gardens', 'Horseshoe Plains', 'Fieldlands north gate', 'Grueling Grove', 'Grueling Grove, the hive hollow',
                                          'Fieldlands east gate', 'Deertrack Path', 'Deertrack Heights', 'Heights Camp', 'Worn Bridge', 'Obsidian Falls', 'Oreburrow Tunnel', "Nature's Pantry", 'Windswept Run', 'Tidewater Dam',
                                          'The Heartwood', 'Grandtree Arena', 'Lake Verity', 'Verity Cavern', 'Sandgem Flats', 'Ramanas Island']),
    'CRIMSON MIRELANDS': dict.fromkeys(['Mirelands west gate', 'Mirelands Camp', 'Golden Lowlands', 'The abandoned camp', 'Mirelands north-west gate', 'Solaceon Ruins', 'Diamond Heath', 'Cloudpool Ridge', 'Brava Arena',
                                        'Shrouded Ruins', 'Shrouded Ruins, the inner room', 'Mirelands north gate', 'Diamond Settlement', 'Lake Valor', 'Valor Cavern', 'Bolderoll Slope', 'Scarlet Bog', 'Gapejaw Bog', 'Sludge Mound',
                                        'Bogbound Camp', "Ursa's Ring", 'Holm of Trials', 'Cottonsedge Prairie', 'Droning Meadow']),
    'COBALT COASTLANDS': dict.fromkeys(['Coastlands Camp', 'Beachside Camp', 'Crossing Slope', 'Ginkgo Landing', 'Aipom Hill', 'Hideaway Bay', "Bathers' Lagoon", 'Deadwood Haunt', "Sand's Reach", 'Tombolo Walk', 'Tranquility Cove',
                                        'Castaway Shore', 'Windbreak Stand', 'Veilstone Cape', 'Tidal Passage', 'Seaside Hollow', 'Islespy Shore', 'Spring Path', 'Turnback Cave', 'Seagrass Haven', "Lunker's Lair", 'Firespit Island',
                                        'Molten Arena', 'Lava Dome Sanctum']),
    'ANCIENT RETREAT': dict.fromkeys(['Ancient Retreat']),
    'CORONET HIGHLANDS': dict.fromkeys(['Highlands Camp', 'Mountain Camp', 'Summit Camp', 'Heavenward Lookout', 'Wayward Cave', 'Wayward Wood', 'Ancient Quarry', 'Sonorous Path', 'Lonely Spring', 'Clamberclaw Cliffs',
                                        'Celestica Ruins', 'Celestica Trail', 'Primeval Grotto', 'Sacred Plaza', 'Stonetooth Rows', 'Moonview Arena', 'Bolderoll Ravine', 'Fabled Spring', 'Cloudcap Pass', 'Stone Portal',
                                        'Temple of Sinnoh', 'Hall of Origin']),
    'ALABASTER ICELANDS': dict.fromkeys(['Snowfields Camp', 'Icepeak Camp', 'Whiteout Valley', 'Crevasse Passage', 'Bonechill Wastes', "Avalugg's Legacy", 'Hibernal Cave', 'Icebound Falls', "Arena's Approach", 'Avalanche Slopes',
                                         'Ice Column Chamber', 'Icepeak Cavern', 'Icepeak Arena', 'Snowfall Hot Spring', 'Glacier Terrace', 'Secret Hollow', 'Lake Acuity', 'Acuity Cavern', 'Snowpoint Temple', 'Pearl Settlement',
                                         "Heart's Crag"]),
}


def gather(name):
    d = {}
    for h in HOLDERS:
        for k, v in getattr(h, name, {}).items():
            assert k not in d, '%s: %s stands twice' % (name, k)
            d[k] = v
    return d


HOLDS, SPOTS, WISPS, WISPS_OF, UNOWN, UNOWN_OF, QUIET, OVER, LEFT_OUT, OWNER, FLY_LATER, FLY_IF, ONLY, HOMES = (gather(n) for n in (
    'HOLDS', 'SPOTS', 'WISPS', 'WISPS_OF', 'UNOWN', 'UNOWN_OF', 'QUIET', 'OVER', 'LEFT_OUT', 'OWNER', 'FLY_LATER', 'FLY_IF', 'ONLY', 'HOMES'))
STORY = json.load(open(os.path.join(HERE, '..', 'chokes.json'), encoding='utf8'))
STEPS = [s['id'] for s in STORY['steps']]
N = {s: i + 1 for i, s in enumerate(STEPS)}
N[None] = 0
ROADS = [(r[0], r[1], r[2] if len(r) > 2 else None, False) for r in STORY['roads']] + [(r[0], r[1], r[2] if len(r) > 2 else None, True) for r in STORY['oneway']]
MAPS_OF = {}                            # place -> its maps
for _m in MAPS.values():
    for _p in _m['places']:
        MAPS_OF.setdefault(_p, []).append(_m['name'])
LANDS = {m['place'] for m in MAPS.values()}
COMPLETE = set(PLACES) <= LANDS
# a part may have ONE_WAY = [(map, the map or the door it goes to)]: joins and doors one passes in this direction only (a door is written from this side)
ONE_WAY = {(full(a), full(d) if full(d) in MAPS else d) for p in PARTS for a, d in getattr(p, 'ONE_WAY', [])}


def ident(n):
    return 'MAP_' + words(n)


# ------------------------------------------------------------ the ground as a graph: (a, b, step, one way, what)

def step_of(a, b):
    """the step that opens the join between two maps, and None when it is open from the start"""
    s = [n['id'] for n in NECKS if {n['map'], n['to']} == {a, b}] + [x[2] for x in SHUT if {x[0], x[1]} == {a, b}]
    return max(s, key=N.get) if s else None


def edges():
    e = [(a, b, step_of(a, b), (a, b) in ONE_WAY or (b, a) in ONE_WAY, 'join') for a, side, b, *_ in JOINS]
    e = [(b, a, s, w, k) if (b, a) in ONE_WAY else (a, b, s, w, k) for a, b, s, w, k in e]
    for a, da, b, db in DOORS:
        s = [n['id'] for n in NECKS if (n['map'], n['to']) in ((a, da), (b, db))] + [x[2] for x in SHUT if (x[0], x[1]) in ((a, da), (b, db))]
        e.append((a, b, max(s, key=N.get) if s else None, (a, da) in ONE_WAY, 'door ' + da))
    e += [(x['a'], x['b'], x['opens'], False, x['kind']) for x in LINKS if x['b']]
    return e


def walk(roads, start, n):
    """what one reaches from start with the first n steps done"""
    seen, todo = {start}, [start]
    while todo:
        x = todo.pop()
        for a, b, s, way in roads:
            if N[s] <= n:
                for p, q in ((a, b),) if way else ((a, b), (b, a)):
                    if p == x and q not in seen:
                        seen.add(q)
                        todo.append(q)
    return seen


def first(roads, start):
    """thing -> the number of steps after which one first gets there"""
    got = {}
    for n in range(len(STEPS) + 1):
        for x in walk(roads, start, n):
            got.setdefault(x, n)
    return got


FIRST = first([e[:4] for e in edges()], START)
FIRST_PLACE = first(ROADS, STORY['start'])


# ------------------------------------------------------------ the checks; each returns what is wrong

def set_of(m):
    return m['sheet'][1][len(kit.PRE):]


# what a set may draw such a road with where it goes over a border; a face for climbing (ROCK) is X on the map that carries it
LETTERS = {kit.EARTH: 'd', kit.HEATH: 'd', kit.GRASS: '.,og', kit.SAND: 'bd', kit.WATER: 'pw', kit.PLANKS: '=', kit.MUD: 'dbo', kit.STONE: '#K', kit.STAIR: 'S', kit.WHITE: 'S', kit.ICE: 'S', kit.LEDGE: 'v<>;', kit.SNOW: 'd'}
CAVE_DOORS = 'cave mouth|old door|mouth of the|temple|steps down|cleft|on the water|isle, open|inner room'


def check_maps():
    bad, shapes = [], {}
    for n, m in MAPS.items():
        w, h = m['size']
        if w * h > MOST or max(w, h) > LONGEST:
            bad.append('%s is too big: %d x %d' % (n, w, h))
        if not m['memorable'] or len(m['memorable']) < 12:
            bad.append('%s has no memorable thing' % n)
        if m['kind'] in OUTDOOR:
            if not m['shape']:
                bad.append('%s has no shape' % n)
            elif m['shape'] in shapes:
                bad.append('%s and %s have one shape' % (n, shapes[m['shape']]))
            shapes[m['shape']] = n
            if m['kind'] != 'roof' and n not in AT:
                bad.append('%s has no place on the grid' % n)
            if m['kind'] == 'field' and min(w, h) < 20:
                bad.append('%s is a corridor: %d x %d' % (n, w, h))
        elif not any(n in (d[0], d[2]) for d in DOORS):
            bad.append('%s has no door' % n)
        if m['kind'] != 'roof' and n in AT and not any(n in (j[0], j[2]) for j in JOINS):
            bad.append('%s joins nothing' % n)
        s = m['sheet']
        if (len(s) == 3) != (m['kind'] in ('house', 'shop', 'hall', 'tent') and s[1] != 'HisuiSnowTemple' or s[1] == 'HisuiHallRoof'):
            bad.append('%s is a %s, and its set %s is not one for that' % (n, m['kind'], s[1]))
        if m['place'] not in PLACES:
            bad.append('%s lies in no land: %s' % (n, m['place']))
    memo = {}
    for n, m in MAPS.items():
        if m['memorable'] in memo and not m['shared']:
            bad.append('%s and %s are remembered for the same thing' % (n, memo[m['memorable']]))
        memo[m['memorable']] = n
    drawn = {f[6:-5] for f in os.listdir(kit.SHEETS) if f.startswith('hisui_')}
    bad += ['the set %s is drawn and no map uses it' % s for s in sorted(drawn - {words(s).lower() for s in SETS})]
    # what the marks and doors of a map ask of its set: tents and a fire for a camp, a way into the rock for a cave, a letter for each road over the border
    for n, m in MAPS.items():
        name = set_of(m)
        things, letters = ' ; '.join(SETS[name]['things']), SETS[name]['letters']
        if m['kind'] in OUTDOOR:
            caves = any(n in (d[0], d[2]) and 'cave' in (MAPS[d[0]]['kind'], MAPS[d[2]]['kind']) for d in DOORS)
            for what, need, have in (('a camp fire', any(x.startswith('camp-fire') for x in SPOTS.get(short(n), [])), 'fire' in things), ('a way into a cave', caves, re.search(CAVE_DOORS, things))):
                if need and not have:
                    bad.append('%s needs %s, its set %s has none' % (n, what, name))
        for a, side, b, *_, road in JOINS:
            if n in (a, b) and road in LETTERS and not set(LETTERS[road]) & set(letters):
                bad.append('%s to %s is %s, and the set %s has no letter for it (%s)' % (a, b, road, name, LETTERS[road]))
    bad += ['no map uses the shared room ' + c for c in COMMON if not any(m['shared'] == c for m in MAPS.values())]
    return bad


def check_grid():
    """no map over another; two that touch are joined or have a word for what stands between them"""
    bad, names, joined = [], sorted(AT), {frozenset((j[0], j[2])) for j in JOINS}
    for i, a in enumerate(names):
        for b in names[i + 1:]:
            (ax, ay), (bx, by), (aw, ah), (bw, bh) = AT[a], AT[b], MAPS[a]['size'], MAPS[b]['size']
            dx, dy = min(ax + aw, bx + bw) - max(ax, bx), min(ay + ah, by + bh) - max(ay, by)
            if dx > 0 and dy > 0:
                bad.append('%s lies over %s by %d x %d' % (a, b, dx, dy))
            touch = max(dx, dy) > 0 and min(dx, dy) == 0
            if touch and frozenset((a, b)) not in joined and tuple(sorted((a, b))) not in SEAMS:
                bad.append('%s and %s touch for %d tiles: no join and no word for the seam' % (a, b, max(dx, dy)))
            if not touch and tuple(sorted((a, b))) in SEAMS:
                bad.append('%s and %s have a seam but do not touch' % (a, b))
            if touch and frozenset((a, b)) in joined and tuple(sorted((a, b))) in SEAMS:
                bad.append('%s and %s have a join and a seam' % (a, b))
    return bad + ['a seam of a map that is not there: %s - %s' % s for s in SEAMS if not set(s) <= set(MAPS)]


def openings():
    """every opening from both sides: map, side, from, width, other map, offset, road"""
    out = []
    for a, side, b, la, lb, w, road in JOINS:
        out += [(a, side, la, w, b, la - lb, road), (b, BACK[side], lb, w, a, lb - la, road)]
    return out


def river_sides(r):
    """a river from both sides: map, side, from"""
    (ax, ay), (bx, by), (aw, ah), (bw, bh) = AT[r['a']], AT[r['b']], MAPS[r['a']]['size'], MAPS[r['b']]['size']
    side = 'up' if by + bh == ay else 'down' if ay + ah == by else 'left' if bx + bw == ax else 'right' if ax + aw == bx else None
    assert side, 'the river %s - %s runs between maps that do not touch' % (r['a'], r['b'])
    k = 0 if side in ('up', 'down') else 1
    return [(r['a'], side, r['lo'] - AT[r['a']][k], r['b']), (r['b'], BACK[side], r['lo'] - AT[r['b']][k], r['a'])]


def check_joins():
    bad, taken, all_open = [], {}, openings()
    for m, side, lo, w, o, off, road in all_open:
        if (o, BACK[side], lo - off, w, m, -off, road) not in all_open:
            bad.append('%s %s to %s has no opposite of the same size' % (m, side, o))
        taken.setdefault((m, side), []).append((lo, lo + w - 1, o))
    for x in WAIT.values():
        if not x['by']:
            taken.setdefault((x['a'], x['side']), []).append((x['lo'], x['lo'] + x['width'] - 1, x['key']))
            if x['water']:
                taken[x['a'], x['side']].append((x['water'][0], x['water'][0] + x['water'][1] - 1, x['key'] + ' river'))
    for r in RIVERS:
        for m, side, lo, o in river_sides(r):
            taken.setdefault((m, side), []).append((lo, lo + r['width'] - 1, 'river to ' + o))
    for (m, side), l in taken.items():
        edge = MAPS[m]['size'][0 if side in ('up', 'down') else 1]
        for lo, hi, o in l:
            if lo < 1 or hi > edge - 2:
                bad.append('%s %s: the opening to %s (%d to %d) leaves no room at the corner of an edge of %d' % (m, side, o, lo, hi, edge))
        for i, x in enumerate(sorted(l)[1:]):
            if x[0] <= sorted(l)[i][1]:
                bad.append('%s %s: the openings to %s and %s overlap' % (m, side, sorted(l)[i][2], x[2]))
    pairs = [frozenset((j[0], j[2])) for j in JOINS]
    bad += ['%s are joined twice' % ' and '.join(sorted(p)) for p in set(pairs) if pairs.count(p) > 1]
    necked = {frozenset((n['map'], n['to'])) for n in NECKS}
    for a, side, b, la, lb, w, road in JOINS:
        p = frozenset((a, b))
        if p in necked:
            if w > NECK:
                bad.append('the neck between %s and %s is %d wide' % (a, b, w))
        elif w < OPEN and road not in kit.NARROW and 'village' not in (MAPS[a]['kind'], MAPS[b]['kind']):
            bad.append('%s and %s are open only %d wide, and no choke stands there' % (a, b, w))
        if road == WATER and N[step_of(a, b)] < N[RIDES['water']]:
            bad.append('%s and %s: water that opens before BASCULEGION' % (a, b))
    for r in RIVERS:
        name, s = '%s - %s' % (short(r['a']), short(r['b'])), step_of(r['a'], r['b'])
        if not r['bar'] and (frozenset((r['a'], r['b'])) not in pairs or N[s] >= N[RIDES['water']]):
            bad.append('the river %s is a way round: nothing bars it' % name)
        if r['step'] and s != r['step']:
            bad.append('the river %s opens after %s, the road beside it after %s' % (name, r['step'], s))
        if r['step'] and not any(n['id'] == r['step'] and n['map'] == r['a'] for n in NECKS):
            bad.append('the bar over the river %s belongs to no neck' % name)
    return bad


def check_doors():
    bad, seen = [], set()
    for a, da, b, db in DOORS:
        for m, d in ((a, da), (b, db)):
            if m not in MAPS:
                bad.append('a door of a map that is not there: %s %s' % (m, d))
            if (m, d) in seen:
                bad.append('two doors %s in %s' % (d, m))
            seen.add((m, d))
        if a == b:
            bad.append('%s has a door to itself' % a)
    return bad


def check_places():
    """every named place has its map, and nothing on a map is unknown to the notes"""
    bad, known = [], {p for l in PLACES.values() for p in l} | {r[i] for r in ROADS for i in (0, 1)} | set(STORY['extra'])
    for land, l in PLACES.items():
        if land in LANDS:
            for p, m in l.items():
                if m and full(m) not in MAPS or not m and p not in MAPS_OF:
                    bad.append('%s (%s) has no map' % (p, land))
    bad += ['%s stands on a map but is no place of the story' % p for p in MAPS_OF if p not in known]
    if COMPLETE:
        bad += ['%s, a place of the story, has no map' % p for r in ROADS for p in r[:2] if p not in MAPS_OF and not p.startswith('KANTO')]
        bad += ['nobody answers ' + k for k, x in WAIT.items() if not x['by']]
    return bad


def check_necks():
    """every choke of the story whose road touches our land has its tiles; every ride has its wall"""
    bad, spots = [], set()
    for n in NECKS:
        to = n['to']
        kinds = [('border', w) for a, _, b, _, _, w, _ in JOINS if {a, b} == {n['map'], to}] + [('door', 1) for d in DOORS if (n['map'], to) in (d[:2], d[2:])]
        kinds += [('border', x['width']) for x in WAIT.values() if to == x['key'] and x['a'] == n['map'] and not x['by']]
        if n['id'] not in N:
            bad.append('the neck %s belongs to no step' % n['id'])
        elif not STORY['steps'][N[n['id']] - 1].get('choke'):
            bad.append('the step %s shuts no road in the story, but %s has a neck of it' % (n['id'], n['map']))
        if len(kinds) != 1:
            bad.append('the neck %s of %s stands at nothing (or at two ways): %s' % (n['spot'], n['map'], to))
        elif kinds[0][0] == 'border' and n['width'] != kinds[0][1]:
            bad.append('the neck %s is %s wide, its opening %d' % (n['spot'], n['width'], kinds[0][1]))
        if not n['width'] or not 1 <= n['width'] <= NECK:
            bad.append('the neck %s of %s is not 1 to %d wide' % (n['spot'], n['map'], NECK))
        n['at'] = kinds[0][0] if kinds else '?'
        if (n['map'], n['spot']) in spots:
            bad.append('two spots %s in %s' % (n['spot'], n['map']))
        spots.add((n['map'], n['spot']))
    for s in STORY['steps']:
        if s.get('choke'):
            a, b = s['choke']['road'][:2]
            here = [n for n in NECKS if n['id'] == s['id']]
            at = [n for n in here if {n['map'], n['to']} & set(MAPS_OF.get(a, []) + MAPS_OF.get(b, []))]
            if s['id'] in RIDES.values() and not here:
                # the ride itself is the key: no one stands in the road, every way between the two places is shut until the ride is there
                ma, mb = set(MAPS_OF.get(a, [])), set(MAPS_OF.get(b, []))
                ways = [frozenset((j[0], j[2])) for j in JOINS if j[0] in ma and j[2] in mb or j[0] in mb and j[2] in ma]
                held = {frozenset(x[:2]) for x in SHUT if x[2] == s['id']}
                if not ways or not set(ways) <= held:
                    bad.append('the choke of %s (%s - %s) has no neck, and its ride does not shut every way there' % (s['id'], a, b))
            elif (a in MAPS_OF or b in MAPS_OF) and not at:
                bad.append('the choke of %s (%s - %s) has no neck' % (s['id'], a, b))
    for x in SHUT:
        if not any({x[0], x[1]} == {j[0], j[2]} for j in JOINS) and not any((x[0], x[1]) in (d[:2], d[2:]) for d in DOORS) and x[1] not in WAIT:
            bad.append('%s - %s is shut, but there is no way there' % x[:2])
    for x in WAIT.values():
        if x['step'] and not x['by'] and not any(n['to'] == x['key'] and n['id'] == x['step'] for n in NECKS) and not any(s[1] == x['key'] and s[2] == x['step'] for s in SHUT):
            bad.append('the way %s waits for %s, but nothing stands there' % (x['key'], x['step']))
    return bad


def check_proof():
    """the ground opens as the story says: road by road, then step by step"""
    bad, e = [], [x for x in edges()]
    place = {n: set(m['places']) for n, m in MAPS.items()}
    on_story = {p for r in ROADS for p in r[:2]}
    # 1. every way between two maps with places is a road of the story, open after the same step
    for a, b, s, way, what in e:
        pa, pb = place[a] & on_story, place[b] & on_story
        if pa and pb and not pa & pb:
            steps = [(r[2], r[3]) for r in ROADS if r[0] in pa and r[1] in pb or r[1] in pa and r[0] in pb]
            if not steps:
                bad.append('%s and %s are joined, but the story has no road there' % (a, b))
            elif s not in [x[0] for x in steps]:
                bad.append('%s - %s opens after %s, in the story after %s' % (a, b, s, ' or '.join(str(x[0]) for x in steps)))
            elif way != [x for x in steps if x[0] == s][0][1] or way and not any(r[3] and r[0] in pa and r[1] in pb for r in ROADS):
                bad.append('%s - %s: one way here and not in the story, or the other way about' % (a, b))
    # 2. every road of the story is on the ground, or waits
    for a, b, s, way in ROADS:
        ma, mb = set(MAPS_OF.get(a, [])), set(MAPS_OF.get(b, []))
        if ma and mb:
            if not ma & mb and (a, b) not in OVER and (b, a) not in OVER and not any(x[2] == s and (x[0] in ma and x[1] in mb or x[1] in ma and x[0] in mb) for x in e):
                bad.append('the road %s - %s (%s) is nowhere on the ground' % (a, b, s))
        elif (ma or mb) and not (a.startswith('KANTO') and any(x['b'] is None and x['opens'] == s and x['a'] in mb for x in LINKS)):
            here, there = (ma, b) if ma else (mb, a)
            if not any(x['a'] in here and x['to'] == there and x['step'] == s for x in WAIT.values()):
                bad.append('the road %s - %s (%s) leaves our land, and no way waits for it' % (a, b, s))
    bad += ['OVER names a road the story does not have: %s - %s' % k for k in OVER if not any({r[0], r[1]} == set(k) for r in ROADS)]
    # 3. step by step: the maps one reaches are the maps of the places one reaches
    for n, m in MAPS.items():
        want = [FIRST_PLACE[p] for p in m['places'] if p in FIRST_PLACE]
        if want and FIRST.get(n) != min(want):
            bad.append('%s opens after step %s, in the story after %d' % (n, FIRST.get(n), min(want)))
        if n not in FIRST:
            bad.append('%s is never reached' % n)
    late = [n for n in MAPS if 'fly-landing' in SPOTS.get(short(n), []) and FIRST.get(n, 99) > N[RIDES['flight']]]
    bad += ['BRAVIARY would land on %s, which is still shut' % n for n in late if short(n) not in FLY_LATER]
    bad += ['FLY_LATER names %s, which needs no such word' % n for n in FLY_LATER if full(n) not in late]
    bad += ['FLY_IF names %s, where BRAVIARY does not land' % n for n in FLY_IF if 'fly-landing' not in SPOTS.get(n, [])]
    bad += ['FLY_IF of %s names no step: %s' % (n, s) for n, c in FLY_IF.items() for k, s in c.items() if k in ('from', 'shutFrom', 'shutUntil') and s not in N]
    # 4. a step is played where one can already be, and what its choke shuts is out of reach until it is done
    for i, s in enumerate(STORY['steps']):
        at = MAPS_OF.get(s['at'], [])
        if at and min(FIRST.get(m, 99) for m in at) > i:
            bad.append('step %d, %s, is played at %s, which opens later' % (i + 1, s['id'], s['at']))
    # 5. every choke holds something: at least one of its necks has ground beyond it that opens with this very step (or land that waits). A second
    #    neck may shut a mere short cut between two maps that are both open already, as the thorns of BRAVA ARENA do
    for s in sorted({n['id'] for n in NECKS if n['id'] in N}, key=N.get):
        held = False
        for n in NECKS:
            if n['id'] == s:
                far = [y for a, b, t, _, what in e for x, y in ((a, b), (b, a)) if t == s and x == n['map'] and (y == n['to'] or what == 'door ' + n['to'])]
                held |= n['to'] in WAIT or any(FIRST.get(f) == N[s] for f in far)
        if not held:
            bad.append('the choke of %s holds nothing: all beyond it is reached another way' % s)
    bad += ['the ride %s opens no land' % s for s in RIDES.values() if N[s] not in FIRST.values()]
    return bad


def order():
    """the batches of all parts in story order: a sitting stands where its first map opens"""
    return sorted(BATCHES, key=lambda b: min(FIRST.get(m, 99) for m in b['maps']))


def check_batches():
    bad, seen = [], []
    for b in BATCHES:
        plans = {MAPS[m]['shared'] or m: MAPS[m]['size'][0] * MAPS[m]['size'][1] for m in b['maps'] if m in MAPS}
        load = sum(plans.values())
        if not 1 <= len(plans) <= SITTING:
            bad.append('batch %s has %d plans' % (b['id'], len(plans)))
        if load > LOAD and not all(set_of(MAPS[m]) == 'Opensea' for m in b['maps'] if m in MAPS):       # open water is quickly laid
            bad.append('batch %s has %d tiles' % (b['id'], load))
        seen += b['maps']
    bad += ['%s stands in %d batches' % (m, seen.count(m)) for m in MAPS if seen.count(m) != 1]
    bad += ['a batch has a map that is not there: ' + m for m in seen if m not in MAPS]
    ids = [b['id'] for b in BATCHES]
    return bad + ['two batches ' + i for i in set(ids) if ids.count(i) > 1]


def check_holds():
    bad = ['%s has nothing in HOLDS' % n for n in MAPS if not HOLDS.get(short(n))]
    for t, d in (('HOLDS', HOLDS), ('SPOTS', SPOTS), ('WISPS', WISPS), ('UNOWN', UNOWN), ('QUIET', QUIET), ('ONLY', ONLY), ('HOMES', HOMES)):
        bad += ['%s names %s, which is no map' % (t, n) for n in d if full(n) not in MAPS]
    for n, m in MAPS.items():
        wild = any(h.startswith('wild:') for h in HOLDS.get(short(n), []))
        if (m['kind'] in OUTDOOR or m['kind'] == 'cave') and wild == (short(n) in QUIET):
            bad.append('%s %s' % (n, 'has wild ones and stands in QUIET' if wild else 'has no wild ones and no reason in QUIET'))
    # many maps on one sheet look alike unless each has something of its own
    for s in SETS:
        l = [n for n, m in MAPS.items() if set_of(m) == s and n in AT]
        bad += ['%s shares the set %s with %d others and has nothing in ONLY' % (n, s, len(l) - 1) for n in l if len(l) >= CROWD and short(n) not in ONLY]
    for land, k in WISPS_OF.items():
        got = sum(c for n, c in WISPS.items() if full(n) in MAPS and MAPS[full(n)]['place'] == land)
        if got != k:
            bad.append('%s has %d wisps, not %d' % (land, got, k))
    for land, k in UNOWN_OF.items():
        got = ''.join(sorted(''.join(c for n, l in UNOWN.items() if full(n) in MAPS and MAPS[full(n)]['place'] == land for c in l)))
        if got != ''.join(sorted(k)):
            bad.append('%s has the UNOWN %s, not %s' % (land, got, k))
    for n, l in SPOTS.items():
        bad += ['%s: a spot is written in small letters with hyphens: %s' % (n, s) for s in l if not re.fullmatch(r'[a-z0-9]+(-[a-z0-9]+)*', s)]
        bad += ['%s: %s is made by the script' % (n, s) for s in l if s.startswith(('choke-', 'climb-'))]
    return bad


CHECKS = (check_maps, check_grid, check_joins, check_doors, check_places, check_necks, check_batches, check_holds, check_proof)


# ------------------------------------------------------------ what is written

def spots(n):
    s = {k['spot'] for k in NECKS if k['map'] == n} | set(SPOTS.get(short(n), []))
    s |= {x[p] for x in LINKS for e, p in (('a', 'spotA'), ('b', 'spotB')) if x[e] == n and x[p]}
    s |= {c[k] for c in CLIMBS if c['map'] == n for k in ('foot', 'top')}
    s |= {'choke-%s-river' % r['step'] for r in RIVERS if r['a'] == n and r['step']}
    s |= {'choke-%s-river' % x['step'] for x in WAIT.values() if x['a'] == n and x['water'] and not x['by']}
    return sorted(s)


def finish():
    """the maps as they go into atlas.json"""
    out = []
    for n, m in MAPS.items():
        holds = list(HOLDS[short(n)])
        if short(n) in ONLY:
            holds.insert(0, 'only here on this sheet: ' + ONLY[short(n)])
        if WISPS.get(short(n)):
            holds.append('%d wisp%s [where they stand is ours]' % (WISPS[short(n)], 's' * (WISPS[short(n)] > 1)))
        if short(n) in HOMES:
            holds.append('a lasting home [section 13b, suggest]: ' + HOMES[short(n)])
        if UNOWN.get(short(n)):
            holds.append('UNOWN ' + ', '.join(UNOWN[short(n)]))
        d = dict(name=n, place=m['place'], kind=m['kind'], size=m['size'], sheet=m['sheet'], memorable=m['memorable'], id=ident(n), layout='LAYOUT_HISUI_' + (m['shared'] or words(short(n))))
        if m['shape']:
            d['shape'] = m['shape']
        d['places'], d['opens'] = m['places'], FIRST[n]
        if n in AT:
            d['at'] = list(AT[n])
        d['joins'] = [dict(side=s, map=ident(o), offset=off, **{'from': lo, 'to': lo + w - 1}, road=road) for a, s, lo, w, o, off, road in openings() if a == n]
        d['doors'] = [dict(door=x[1], map=ident(x[2]), to=x[3]) for x in DOORS if x[0] == n] + [dict(door=x[3], map=ident(x[0]), to=x[1]) for x in DOORS if x[2] == n]
        d['holds'], d['spots'] = holds, spots(n)
        if 'fly-landing' in d['spots']:
            d['fly'] = True
            if short(n) in FLY_LATER:
                d['flyAfterVisit'] = FLY_LATER[short(n)]
            if short(n) in FLY_IF:
                d['flyIf'] = FLY_IF[short(n)]
        seams = [dict(map=ident(b if a == n else a), what=w) for (a, b), w in SEAMS.items() if n in (a, b)]
        if seams:
            d['seams'] = seams
        rivers = []
        for r in RIVERS:
            for a, side, lo, o in river_sides(r):
                if a == n:
                    e = dict(side=side, map=ident(o), **{'from': lo, 'to': lo + r['width'] - 1}, what=r['bar'] or 'water that runs on, beside an open road')
                    if r['step']:
                        e['step'] = r['step']
                    elif r['bar']:
                        e['never'] = True
                    rivers.append(e)
        if rivers:
            d['rivers'] = rivers
        out.append(d)
    return out


def waiting():
    return [dict(key=x['key'], map=x['a'], side=x['side'], **{'from': x['lo'], 'to': x['lo'] + x['width'] - 1}, road=x['road'], step=x['step'], beyond=x['to'], note=x['note'],
                 **({'water': dict(zip(('from', 'to', 'what'), (x['water'][0], x['water'][0] + x['water'][1] - 1, x['water'][2])))} if x['water'] else {})) for x in WAIT.values() if not x['by']]


def map_of(place):
    """the map a place is known by: the one with its name, else the first"""
    l, plain = MAPS_OF.get(place, []), re.sub(r'[^a-z]', '', place.lower())
    return next((short(m) for m in l if short(m).lower() == plain), short(l[0]) if l else None)


def chokes_file():
    steps, later = [], []
    for i, s in enumerate(STORY['steps']):
        k = i + 1
        necks = [dict(map=short(n['map']), spot=n['spot'], width=n['width'], at=n['at'], who=n['what'],
                      to=short(n['to']) if n['to'] in MAPS else n['to']) for n in NECKS if n['id'] == s['id']]
        for r in RIVERS:
            if r['step'] == s['id']:
                necks.append(dict(map=short(r['a']), spot='choke-%s-river' % r['step'], width=r['width'], at='river', who=r['bar'], to=short(r['b'])))
        for x in WAIT.values():
            if x['step'] == s['id'] and x['water'] and not x['by']:
                necks.append(dict(map=short(x['a']), spot='choke-%s-river' % x['step'], width=x['water'][1], at='river', who=x['water'][2], to=x['key']))
        goal, beyond = map_of(s['at']), sorted(short(m) for m, n in FIRST.items() if n == k)
        d = dict(id=s['id'], goal=[goal] if goal else [], beyond=beyond, necks=necks)
        if not necks:
            d['open'] = True
            if s.get('choke'):
                d['ride'] = 'no one stands in the road: the ways under `shut` wait for this ride'
        if not goal:
            later.append(s['id'])
        steps.append(d)
    links = [dict(kind=x['kind'], **{'from': '%s %s' % (short(x['a']), x['spotA']), 'to': '%s %s' % (short(x['b']), x['spotB']) if x['b'] else 'KANTO'}, open=N[x['opens']], note=x['note']) for x in LINKS]
    links += [dict(kind='climb', **{'from': '%s %s' % (short(c['map']), c['foot']), 'to': '%s %s' % (short(c['map']), c['top'])}, open=N[RIDES['cliff']],
                   note=('%s: ROCK CLIMB, on SNEASLER' % c['by'] if c['to'] == c['map'] else 'the face towards %s: ROCK CLIMB, on SNEASLER' % short(c['to']))) for c in CLIMBS]
    rivers = [dict(map=short(r['a']), side=river_sides(r)[0][1], **{'from': river_sides(r)[0][2], 'to': river_sides(r)[0][2] + r['width'] - 1}, what=r['bar'], to_map=short(r['b']),
                   **({'step': r['step'], 'spot': 'choke-%s-river' % r['step']} if r['step'] else {'never': True})) for r in RIVERS if r['bar']]
    return dict(about='The story of Hisui as roads that are shut, in the form tools/regions/flood.mjs reads. The tiles are the marks and areas choke-<id> or choke-<id>-<more> on the maps. Written by atlas_make.py. '
                      '`shut` are ways that a ride opens; `waiting` are ways into land that has no maps yet; `stepsLater` are steps played there; a link of kind climb is a face for ROCK CLIMB.',
                prefix=kit.PRE, start='%s %s' % (short(START), WAKE), moves={'SURF': N[RIDES['water']], 'WATERFALL': N[RIDES['water']]}, steps=steps,
                opens={short(m): n for m, n in sorted(FIRST.items(), key=lambda x: (x[1], x[0])) if n}, links=links,
                shut=[dict(between=[short(a), short(b) if b in MAPS else b], open=N[s], kind=k, by=by) for a, b, s, k, by in SHUT],
                oneway=[dict(map=short(a), to=short(d)) for a, d in sorted(ONE_WAY)], waiting=[dict(w, map=short(w['map'])) for w in waiting()], stepsLater=later, rivers=rivers, letsOut={})


def summary(maps):
    outdoor = [m for m in maps if m['kind'] in OUTDOOR]
    return dict(maps=len(maps), outdoor=len(outdoor), indoor=len(maps) - len(outdoor), layouts=len({m['layout'] for m in maps}), joins=len(JOINS), doors=len(DOORS), spots=sum(len(m['spots']) for m in maps),
                necks=len(NECKS), chokes=len({n['id'] for n in NECKS}), tiles=sum(m['size'][0] * m['size'][1] for m in {m['layout']: m for m in maps}.values()),
                fly=sum(bool(m.get('fly')) for m in maps), sheets=len(SETS), batches=len(BATCHES))


def atlas_md(maps, counts):
    by, t = {m['name']: m for m in maps}, []
    t += ['# The atlas of Hisui', '', 'Written by `tools/regions/HISUI/ground/atlas_make.py`; do not edit. Sizes and places in tiles (a screen is 15 x 10).', '',
          '%(maps)d maps, %(outdoor)d under the sky and %(indoor)d inside, on %(layouts)d plans; %(joins)d joins, %(doors)d doors, %(necks)d necks for %(chokes)d chokes, %(sheets)d sets.' % counts, '']
    if waiting():
        t += ['## Ways that wait for land without maps', ''] + ['- `%s`: %s, %s %d to %d, %s; after `%s` to %s. %s' % (w['key'], w['map'], w['side'], w['from'], w['to'], w['road'], w['step'], w['beyond'], w['note']) for w in waiting()] + ['']
    t += ['## Chokes', '']
    for s in STORY['steps']:
        l = [n for n in NECKS if n['id'] == s['id']]
        if l:
            t += ['- %d `%s`: ' % (N[s['id']], s['id']) + '; '.join('%s `%s` (%d wide, %s): %s' % (short(n['map']), n['spot'], n['width'], n['at'], n['what']) for n in l)]
    t += ['', '## The sets', '', 'All drawn by tools/hisui_tiles, which also writes their tables, tools/mapkit/sheets/hisui_*.json. `python -B tools/mapkit letters` and `stamps` show what each has.', '']
    t += ['- `%s`: %s. On it: %s.' % (kit.PRE + k, v['notes'], ', '.join(short(n) for n, m in MAPS.items() if set_of(m) == k)) for k, v in SETS.items()] + ['']
    if OWNER:
        t += ['## Choices that are the owner\'s, and what stands here (agreed 2026-12-31)', ''] + ['- %s: %s.' % kv for kv in OWNER.items()] + ['']
    if LEFT_OUT:
        t += ['## Left out', ''] + ['- %s: %s.' % kv for kv in LEFT_OUT.items()] + ['']
    t += ['## The maps, one sitting after the other', '',
          'A line that begins with "wild:" says where grass, sand, trees, ore and water must lie; who lives in them is in the tables of `Plans/regions/HISUI.md`, sections 3 to 7, 13b and 13c.', '']
    for b in order():
        t += ['### %s. %s' % (b['id'], b['title']), '']
        for n in b['maps']:
            m = by[n]
            t.append('- **%s** (%s, %d x %d, `%s`%s). Remember: %s.%s' % (n, m['kind'], *m['size'], m['sheet'][1], ', opens after step %d' % m['opens'] if m['opens'] else '', m['memorable'], ' Shape: %s.' % m['shape'] if m.get('shape') else ''))
            t += ['  - joins: ' + '; '.join('%s to %s, %d to %d, offset %d, %s' % (j['side'], j['map'][10:], j['from'], j['to'], j['offset'], j['road']) for j in m['joins'])] if m['joins'] else []
            t += ['  - doors: ' + '; '.join('`%s` to %s `%s`' % (d['door'], d['map'][10:], d['to']) for d in m['doors'])] if m['doors'] else []
            t += ['  - holds: ' + '; '.join(m['holds'])]
            t += ['  - spots: ' + ', '.join('`%s`' % s for s in m['spots'])] if m['spots'] else []
            t += ['  - seams: ' + '; '.join('%s: %s' % (s['map'][10:], s['what']) for s in m['seams'])] if m.get('seams') else []
            t += ['  - water over the border: ' + '; '.join('%s %d to %d, %s' % (r['side'], r['from'], r['to'], r['what']) for r in m['rivers'])] if m.get('rivers') else []
            t += ['  - BRAVIARY lands here only so: ' + m['flyIf']['what']] if m.get('flyIf') else []
        t.append('')
    return '\n'.join(t).rstrip() + '\n'


def plan_section(maps, counts):
    """section 1c of the plan: a table for each land, then the owner's choices"""
    by, t = {m['name']: m for m in maps}, ['## 1c. The maps', '']
    where = {'up': 'N', 'down': 'S', 'left': 'W', 'right': 'E'}
    cell = lambda x: x.replace('|', '/')
    t += ['%(maps)d maps, %(outdoor)d under the sky and %(indoor)d inside, on %(layouts)d plans; %(necks)d necks for %(chokes)d chokes. Sizes in tiles, a screen is 15 x 10.' % counts,
          'All maps under the sky lie on one grid, so what is seen over a border is what stands there. "Opens" is the step of the story after which one can first be there.',
          'What each map holds, its marks, doors and borders: `tools/regions/HISUI/ground/ATLAS.md`.', '']
    for land in PLACES:
        l = [m for m in maps if m['place'] == land]
        t += ['### %s' % land, '', '%d maps, %d under the sky.' % (len(l), sum(m['kind'] in OUTDOOR for m in l)), '', '| Map | Size | What it is | Joins | Opens | Choke |', '|---|---|---|---|---|---|']
        for m in l:
            n = m['name']
            ways = ['%s %s' % (where[j['side']], short(j['map_name'])) for j in ({**j, 'map_name': ID[j['map']]} for j in m['joins'])]
            doors = ['door ' + short(ID[i]) for i in dict.fromkeys(d['map'] for d in m['doors'])]
            faces = ['%s by cliff' % short(c['to']) for c in CLIMBS if c['map'] == n and c['to'] != n and not any(ID[j['map']] == c['to'] for j in m['joins'])]
            faces += ['a cliff inside'] * any(c['map'] == n == c['to'] for c in CLIMBS)
            boats = ['ship to KANTO' for x in LINKS if x['a'] == n and not x['b']]
            holds = ['%d `%s` to %s' % (N[k['id']], k['id'], short(k['to'])) for k in NECKS if k['map'] == n]
            holds += ['%d %s to %s' % (N[x[2]], x[2], short(x[1])) for x in SHUT if x[0] == n and not any(k['map'] == n and k['to'] == x[1] for k in NECKS)]
            t.append('| ' + ' | '.join(map(cell, (short(n), '%d x %d' % tuple(m['size']), m['memorable'] + ('; ' + m['shape'] if m.get('shape') else ''), ', '.join(ways + doors + faces + boats), str(m['opens'] or 'start'), '; '.join(dict.fromkeys(holds)) or '-'))) + ' |')
        t.append('')
    t += ["### Choices that are the owner's", '', 'The owner agreed to all of them on 2026-12-31, and to drawing all 148 maps. FLOARO GARDENS bare, then in bloom, and WAYWARD CAVE lit by torches were asked for by name.', '', '| What | What stands now |', '|---|---|'] + ['| %s | %s |' % (cell(k), cell(v)) for k, v in OWNER.items()]
    t += ['', '### Left out', '', '| What | Why |', '|---|---|'] + ['| %s | %s |' % (cell(k), cell(v)) for k, v in LEFT_OUT.items()]
    return '\n'.join(t)


ID = {ident(n): n for n in MAPS}


def plan_file(text):
    """the plan with section 1c put between its marks; None when the marks are not there once each, in this order"""
    s = open(PLAN, encoding='utf8').read()
    if [s.count(m) for m in MARKS] != [1, 1] or s.index(MARKS[0]) > s.index(MARKS[1]):
        return None
    return s[:s.index(MARKS[0]) + len(MARKS[0])] + '\n' + text + '\n' + s[s.index(MARKS[1]):]


def files(maps, counts):
    """what is written: path -> text"""
    d, ch, body = lambda x: json.dumps(x, ensure_ascii=False), chokes_file(), []
    head = dict(region='HISUI', start=ident(START), within={}, leftOut=LEFT_OUT, owner=OWNER, sheets={kit.PRE + k: v['notes'] for k, v in SETS.items()}, counts=counts, waiting=waiting(), links=ch['links'])
    batches = [dict(id=b['id'], title=b['title'], places=sorted({MAPS[m]['place'] for m in b['maps']}), maps=[ident(m) for m in b['maps']]) for b in order()]
    for k, v in ch.items():
        body.append(' %s: %s' % (d(k), '[\n  ' + ',\n  '.join(map(d, v)) + '\n ]' if isinstance(v, list) and v else d(v)))
    return {os.path.join(HERE, 'atlas.json'): '{\n' + ''.join(' %s: %s,\n' % (d(k), d(v)) for k, v in head.items()) + ' "batches": [\n  ' + ',\n  '.join(map(d, batches)) + '\n ],\n "maps": [\n  ' + ',\n  '.join(map(d, maps)) + '\n ]\n}\n',
            os.path.join(HERE, 'chokes.json'): '{\n' + ',\n'.join(body) + '\n}\n', os.path.join(HERE, 'ATLAS.md'): atlas_md(maps, counts), PLAN: plan_file(plan_section(maps, counts))}


def main():
    bad = []
    for c in CHECKS:
        bad += c()
    if not bad and plan_file('') is None:
        bad.append('Plans/regions/HISUI.md has not both marks of section 1c, once each: %s and %s' % MARKS)
    if bad:
        print('\n'.join('  ' + b for b in dict.fromkeys(bad)))
        print('%d wrong; nothing is written' % len(dict.fromkeys(bad)))
        return 1
    maps = finish()
    counts = summary(maps)
    for f, text in files(maps, counts).items():
        if '--check' not in sys.argv:
            old = open(f, 'rb').read(4000) if os.path.exists(f) else b''
            with open(f, 'w', encoding='utf8', newline='\r\n' if b'\r\n' in old else '\n') as o:          # a checkout on Windows keeps its line ends
                o.write(text)
        elif not os.path.exists(f) or open(f, encoding='utf8').read() != text:
            print('  behind, run without --check: ' + os.path.basename(f))
    print('all checks hold: ' + ', '.join('%s %s' % (v, k) for k, v in counts.items()))
    for land in PLACES:
        l = [m for m in maps if m['place'] == land]
        print('  %-20s %s' % (land, '%d maps, %d under the sky' % (len(l), sum(m['kind'] in OUTDOOR for m in l)) if l else 'no maps yet: %d places wait' % len(PLACES[land])))
    for w in waiting():
        print('  waits: %s, %s %s %d to %d, to %s after %s' % (w['key'], w['map'], w['side'], w['from'], w['to'], w['beyond'], w['step']))
    there = {n['id'] for n in NECKS}
    print('  chokes held by a ride and no neck: ' + (', '.join(s['id'] for s in STORY['steps'] if s.get('choke') and s['id'] not in there) or 'none'))
    return 0


if __name__ == '__main__':
    sys.exit(main())
