"""The atlas of GALAR: which maps there are, how large, how they join, which door leads where, and where each choke point stands.

    python -B tools/regions/GALAR/ground/atlas_make.py     writes atlas.json, chokes.json and ATLAS.md, only when every check passes

The data lie in two parts with one writer each: part_main.py (the main land, held by atlas_holds.py) and part_wild.py (the Wild Area, the
Isle, the Tundra, held by atlas_holds_wild.py). A part that is not there yet leaves joins that wait; they are printed and written down.
atlas_kit.py has the tools of both. This file knows no place.

Places and how they join come from Plans/regions/GALAR.md, the order in which roads open from ../chokes.json. Every size, offset, street
plan and room is our own design, in tiles of 16 px (a screen is 15 x 10). Nothing here is measured off a game's map.
The general part began as a copy of ALOLA/ground/atlas_make.py."""
import ast, importlib, json, os, re, sys
from types import SimpleNamespace

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from atlas_kit import *
from atlas_kit import APART, CLOSED, LETS_OUT, ONEWAY, RIVERS, SEAMS, WIDENS
NOTES = os.path.join(HERE, '..', '..', '..', '..', 'Plans', 'regions', 'GALAR.md')
PATH = json.load(open(os.path.join(HERE, '..', 'chokes.json'), encoding='utf8'))
IDS = [s['id'] for s in PATH['steps']]
MOST, LONGEST = 4400, 120    # tiles of one map, and its longer side: under the largest maps we ship (85 x 80 and 120 x 40 among them)
PLACES_IN = ('# Part 1', '# Part 2', '# Part 3', '# Part 4')    # the parts of the notes whose headings are places
NO_PLACE = ('Unsure', 'Thin', 'Checked', 'Pages used')       # headings of the notes that are about the notes

PARTS = [importlib.import_module('part_main')]
if os.path.exists(os.path.join(HERE, 'part_wild.py')):
    PARTS.append(importlib.import_module('part_wild'))
HOLDERS = [importlib.import_module(n) for n in ('atlas_holds', 'atlas_holds_wild') if os.path.exists(os.path.join(HERE, n + '.py'))]


def gather(modules, name, empty):
    """one table out of the parts' tables; a key may stand in one part only"""
    all_ = empty
    for mod in modules:
        t = getattr(mod, name, type(empty)())
        if isinstance(empty, dict):
            twice = set(t) & set(all_)
            assert not twice, '%s stands in two parts: %s' % (name, sorted(map(str, twice)))
            all_ = {**all_, **t}
        else:
            all_ = [*all_, *t]
    return all_


LIST, ALIAS, LEFT_OUT, WITHIN, PLACE_OF, EXACT, STATES, OVER, LATE, GOALS = (
    gather(PARTS, n, {}) for n in ('LIST', 'ALIAS', 'LEFT_OUT', 'WITHIN', 'PLACE_OF', 'EXACT', 'STATES', 'OVER', 'LATE', 'GOALS'))
BATCHES, HEADINGS = gather(PARTS, 'BATCHES', []), gather(PARTS, 'HEADINGS', [])
START = PRE + PARTS[0].START
holds = SimpleNamespace(**{n: gather(HOLDERS, n, {}) for n in ('NAMED', 'OURS', 'COLOUR', 'SPOTS', 'SIDES', 'HOLDS')}, FLY=gather(HOLDERS, 'FLY', []))
short = lambda n: n[len(PRE):]
step_no = lambda s: IDS.index(s) + 1 if s else 0


# ---------------------------------------------------------------- build and check

def build():
    errors = []
    for name, m in MAPS.items():
        m['id'] = 'MAP_' + words(name)
        m['layout'] = 'LAYOUT_GALAR_ROOM_' + m['shared'] + ('_' + words(m['look']) if m.get('look') else '') if m['shared'] else 'LAYOUT_' + words(name)
        m['joins'], m['doors'] = [], []
    for a, side, b, lo, to, width, road in JOINS:
        A, B = MAPS[a], MAPS[b]
        A['joins'].append(dict(side=side, map=B['id'], offset=lo - to, **{'from': lo, 'to': lo + width - 1}, road=road))
        B['joins'].append(dict(side=BACK[side], map=A['id'], offset=to - lo, **{'from': to, 'to': to + width - 1}, road=road))
        k = 0 if side in ('up', 'down') else 1
        if AT[b][k] - AT[a][k] != lo - to:
            errors.append('%s and %s: the offset is not that of the planning grid' % (a, b))
        for m, first in ((A, lo), (B, to)):
            edge = m['size'][k]
            if first < 1 or first + width > edge - 1:
                errors.append('%s: the opening %d-%d to %s is not inside its edge of %d' % (m['name'], first, first + width - 1, (B if m is A else A)['name'], edge))
    seen = set()
    for a, da, b, db in DOORS:
        for x, dx, y, dy in ((a, da, b, db), (b, db, a, da)):
            if x not in MAPS:
                errors.append('door %s of %s, which is no map' % (dx, x))
            elif (x, dx) in seen:
                errors.append('two doors "%s" in %s' % (dx, x))
            elif y in MAPS:
                seen.add((x, dx))
                MAPS[x]['doors'].append(dict(door=dx, map=MAPS[y]['id'], to=dy))
    return errors


def groups():
    """The maps that lie side by side, each group on a grid of its own, found by walking the joins. No two may lie over each other, and two that touch
    without a join must have a word in SEAMS that says what stands between them"""
    by, at, bad, touch = {m['id']: m for m in MAPS.values()}, {}, [], set()
    for m in MAPS.values():
        if m['id'] in at or not m['joins']:
            continue
        at[m['id']], q, group = (0, 0), [m['id']], []
        while q:
            i = q.pop(); p = by[i]; (x, y), (w, h) = at[i], p['size']
            group.append(i)
            for j in p['joins']:
                o = by[j['map']]
                spot = {'up': (x + j['offset'], y - o['size'][1]), 'down': (x + j['offset'], y + h),
                        'left': (x - o['size'][0], y + j['offset']), 'right': (x + w, y + j['offset'])}[j['side']]
                if o['id'] not in at:
                    at[o['id']] = spot; q.append(o['id'])
                elif at[o['id']] != spot:
                    bad.append('the joins do not close between %s and %s' % (p['name'], o['name']))
        for k, a in enumerate(group):
            for b in group[k + 1:]:
                (ax, ay), (bx, by_), (aw, ah), (bw, bh) = at[a], at[b], by[a]['size'], by[b]['size']
                if ax < bx + bw and bx < ax + aw and ay < by_ + bh and by_ < ay + ah:
                    bad.append('%s and %s lie over each other' % (by[a]['name'], by[b]['name']))
                wide, high = min(ax + aw, bx + bw) - max(ax, bx), min(ay + ah, by_ + bh) - max(ay, by_)
                if (wide, high)[wide == 0] > 0 and 0 in (wide, high):
                    pair = tuple(sorted((by[a]['name'], by[b]['name'])))
                    touch.add(pair)
                    if pair not in SEAMS and not any(j['map'] == b for j in by[a]['joins']):
                        bad.append('%s and %s touch along %d tiles without a join, and nothing says what stands there' % (*pair, max(wide, high)))
    return bad + ['a word for the border of %s and %s, which do not touch' % k for k in SEAMS if k not in touch]


def borders():
    """rivers beside an opening, and openings that grow wide after their step: inside both edges, and right beside or right round the join"""
    errors, by = [], {m['id']: m for m in MAPS.values()}
    for m in MAPS.values():
        m['rivers'], m['widens'] = [], []
    for rows, key in ((RIVERS, 'rivers'), (WIDENS, 'widens')):
        for r in rows:
            a, b = MAPS[r['a']], MAPS[r['b']]
            j = next((j for j in a['joins'] if by[j['map']] is b), None)
            if not j:
                errors.append('%s and %s have no join, and %s is told of them' % (r['a'], r['b'], key)); continue
            k = 0 if j['side'] in ('up', 'down') else 1
            lo, back = r['lo'] - AT[r['a']][k], next(x for x in b['joins'] if by[x['map']] is a)
            hi = lo + r['width'] - 1
            over = lo <= j['to'] and j['from'] <= hi
            if key == 'rivers' and over or key == 'widens' and not (lo <= j['from'] and j['to'] <= hi):
                errors.append('%s and %s: tiles %d-%d do not fit the opening %d-%d (%s)' % (r['a'], r['b'], lo, hi, j['from'], j['to'], key))
            if key == 'widens' and not any(n['id'] == r['step'] and {n['map'], n['to']} == {r['a'], r['b']} for n in NECKS):
                errors.append('%s and %s: no neck of %s there that could widen' % (r['a'], r['b'], r['step']))
            if r['step'] and r['step'] not in IDS:
                errors.append('no step ' + r['step'])
            for m, x, o in ((a, j, b), (b, back, a)):
                first = lo - (0 if m is a else j['offset'])
                if first < 1 or first + r['width'] > m['size'][k] - 1:
                    errors.append('%s: the %s %d-%d is not inside its edge of %d' % (m['name'], key, first, first + r['width'] - 1, m['size'][k]))
                m[key].append({'side': x['side'], 'map': o['id'], 'from': first, 'to': first + r['width'] - 1, 'what': r.get('bar') or r['what'], **({'step': r['step']} if r['step'] else {}),
                               **({'spot': spot_of(r, key)} if spot_of(r, key) and m is a else {})})
    return errors


def spot_of(r, key):
    """the name a bar over a river or a fence must have on map a: marks choke-<step>-... are what the flood takes as shut until the step"""
    if not r['step']:
        return None
    if key == 'rivers':
        return 'choke-%s-river' % r['step']
    n = next((n for n in NECKS if n['id'] == r['step'] and n['map'] == r['a'] and n['to'] == r['b']), None)
    return (n['spot'] if n else 'choke-' + r['step']) + '-fence'


def waits():
    """what is still open between the parts: each waiting way must fit its own map, and with all parts here none may wait"""
    errors = []
    for w in WAIT.values():
        m = MAPS[w['a']]
        if w['side']:
            k = 0 if w['side'] in ('up', 'down') else 1
            if w['lo'] < 1 or w['lo'] + w['width'] > m['size'][k] - 1:
                errors.append('%s: the waiting opening %s is not inside its edge' % (w['a'], w['key']))
            if not w['by'] and any(j['side'] == w['side'] for j in m['joins']):
                errors.append('%s: the side %s is kept for %s, and something is joined there' % (w['a'], w['side'], w['to']))
        elif w['spot'] and not w['kind'] and not w['by'] and any(d['door'] == w['spot'] for d in m['doors']):
            errors.append('%s: the door %s is kept for %s' % (w['a'], w['spot'], w['to']))
        if len(PARTS) > 1 and not w['by']:
            errors.append('both parts are here, and nobody has taken "%s": %s to %s' % (w['key'], w['a'], w['to']))
    return errors


def strip(h):
    return re.sub(r' \([^)]*\)', '', h.strip())


def notes():
    """the headings of the parts of the notes that HEADINGS names: every one is a place, or stands in LEFT_OUT"""
    heads, on = [], False
    with open(NOTES, encoding='utf8') as f:
        for line in f:
            if line.startswith('# '):
                on = any(line.startswith(h + ':') or line.startswith(h + '\n') for h in HEADINGS)
            elif on and line.startswith('## ') and not line[3:].startswith(NO_PLACE):
                heads.append(strip(line[3:]))
    return heads


def tally():
    """how much the notes find at each heading: {place: {items, trainers, with}}. Trainers are the lines "- Name:" under "Trainers", items the
    pieces between semicolons after "Items", gifts and hidden finds too. A heading of several places stands at its first, the others in `with`"""
    sums, on, place, part, text = {}, False, None, None, ''

    def close():
        if place and part == 'items':
            place['items'] += len([p for p in re.split(r'Berry trees?:', text)[0].split(';') if re.search('[A-Za-z]', p)]) if not re.match(r'\s*none', text) else 0
    with open(NOTES, encoding='utf8') as f:
        for line in f:
            if line.startswith(('# ', '## ', '**')) or not line.strip():
                close(); part, text = None, ''
            if line.startswith('# '):
                on, place = any(line.startswith(h + ':') for h in HEADINGS), None
            elif on and line.startswith('## '):
                ps = ALIAS.get(strip(line[3:]), [strip(line[3:])])
                place = sums.setdefault(ps[0], {'items': 0, 'trainers': 0, 'with': ps[1:]}) if ps[0] in {m['place'] for m in MAPS.values()} else None
            elif place is not None and line.startswith('**Trainers'):
                part = 'trainers'
            elif place is not None and line.startswith('**Items'):
                part, text = 'items', line.split('**', 2)[2]
            elif part == 'trainers':
                place['trainers'] += bool(re.match(r'\s*- [^:]{2,60}: \S', line))
            elif part == 'items':
                text += ' ' + line
    close()
    return sums


def open_maps(place=None):
    """the maps in the open and the caves, without the rooms that several places share"""
    return [m for m in MAPS.values() if m['kind'] in OUTDOOR and not m['shared'] and place in (None, m['place'])]


def tight():
    """places with less than 60 tiles, open or indoors, for each thing and person the notes count there"""
    rows = []
    for place, c in tally().items():
        area, n = sum(m['size'][0] * m['size'][1] for m in MAPS.values() if m['place'] in [place] + c['with'] and not m['shared']), c['items'] + c['trainers']
        if area and n and area / n < 60:
            rows.append('%s: %d tiles for %d things and trainers' % (place, area, n))
    return rows


def set_of(m):
    """the key of our set a map lies on, as in the name of its table; None on a set of Kalos"""
    return key(m['sheet'][1][len(PRE):]) if m['sheet'][1].startswith(PRE) else None


DRAWN_IN = {'plant': 'energyplant', 'league': 'wyndonleague', 'tables': 'suppers'}       # the sets whose drawing in tools/galar_tiles has another name


def what_it_is(s):
    """what tools/galar_tiles says of a set, the first words of its drawing"""
    with open(os.path.join(HERE, '..', '..', '..', 'galar_tiles', DRAWN_IN.get(s, s) + '.py'), encoding='utf8') as f:
        said = ' '.join((ast.get_docstring(ast.parse(f.read())) or '').split('\n\n')[0].split())
    said = re.sub(r'^Galar\w+[,:]? *', '', said)
    return re.sub(r'[;,.]? *\(?\b\w+ set of (?:the wish )?`?\w+`?\)?:?', '', said).strip(' .')


def entries(letters):
    """{place: the words of its own entry in parts 1 to 4 of the notes, with the section of its gym in part 7}"""
    text, part, heads = {}, '', []
    with open(NOTES, encoding='utf8') as f:
        for line in f:
            if line.startswith('# '):
                part, heads = line, []
            elif line.startswith('## '):
                h = strip(line[3:])
                if part.startswith(PLACES_IN):
                    heads = [*ALIAS.get(h, [h])]
                    heads += [p + ' STADIUM' for p in heads]
                elif part.startswith('# Part 7'):
                    gym = re.match(r'\d\. ([A-Z -]+):', h)
                    heads = [gym[1], gym[1] + ' STADIUM'] if gym else ['WYNDON STADIUM'] if h == 'The Champion Cup' else []
                else:
                    heads = []
            for p in heads or (['EVERY GYM'] if part.startswith('# Part 7') and not line.startswith('#') else []):
                text[p] = text.get(p, '') + line
    return {p: letters(t) for p, t in text.items()}


def marks():
    """[ours] or named: every map stands on words of the notes, or on a reason in atlas_holds.OURS. And what each map must hold"""
    letters = lambda s: re.sub(r'\s+', ' ', re.sub(r'[^a-z0-9|]', ' ', re.sub('[.,;:()]', '|', s.lower().replace('é', 'e').replace("'", '').replace('*', '')))).strip()
    camel = lambda s: re.sub(r'(?<=[a-z0-9])(?=[A-Z])|(?<=[a-z])(?=[0-9])', ' ', s)
    text = entries(letters)
    errors, have = [], {short(n) for n in MAPS}
    for name in ('NAMED', 'OURS', 'COLOUR', 'SPOTS', 'HOLDS'):
        errors += ['atlas_holds.%s has %s, which is no map' % (name, n) for n in getattr(holds, name) if n not in have]
    errors += ['FLY lands on %s, which is no map' % n for n in holds.FLY if n not in have]
    errors += ['a reason for the side of %s and %s, which do not touch' % k for k in holds.SIDES if not any((short(a), short(b)) == k for a, _, b, *_ in JOINS)]
    for name, m in MAPS.items():
        n = short(name)
        m['ours'], m['holds'], m['colour'], m['fly'] = holds.OURS.get(n), holds.HOLDS.get(n, []), holds.COLOUR.get(n), n in holds.FLY
        words_ = holds.NAMED.get(n) or camel(n.split('_')[-1])
        where, words_ = words_ if isinstance(words_, tuple) else (m['place'], words_)
        part_of_it = words_ in ('North', 'South', 'East', 'West') and m['kind'] in OUTDOOR    # our own cut of one great place in two or three maps
        if not m['ours'] and not part_of_it and n not in EXACT and not re.search(r'\b%s\b' % re.escape(letters(words_).strip('| ')), letters(where) + ' | ' + text.get(where, '')):
            errors.append('%s: the entry of %s in the notes has no "%s"; give it words of theirs in NAMED, or a reason in OURS' % (n, where, words_))
        if m in open_maps() and not m['holds']:
            errors.append('%s lies in the open, and HOLDS does not say what it must hold' % n)
        spots = [k['spot'] for k in NECKS if k['map'] == name] + [x[s] for x in LINKS for e, s in (('a', 'spotA'), ('b', 'spotB')) if x[e] == name]
        spots += [w['spot'] for w in WAIT.values() if w['a'] == name and w['spot'] and not w['by']]
        spots += holds.SPOTS.get(n, []) + (['fly-landing'] if m['fly'] else []) + [r['spot'] for r in m['rivers'] + m['widens'] if 'spot' in r]
        m['spots'] = sorted(set(spots))
    for a, side, b, lo, to, width, road in JOINS:
        for n in (a, b):
            s = MAPS[n]['sheet']
            letter = LETTER if not s[1].startswith(PRE) else CAVE_LETTER if MAPS[n]['kind'] == 'cave' else GALAR_LETTER
            if road in letter and isinstance(s, list):
                with open(os.path.join(KIT, words(s[1]).lower() + '.json'), encoding='utf8') as f:
                    if letter[road] not in json.load(f)['letters']:
                        errors.append('%s to %s is %s, and %s has no letter %s' % (a, b, road, s[1], letter[road]))
    return errors


def check():
    errors = groups() + borders() + marks() + waits()
    by = {m['id']: m for m in MAPS.values()}
    if len(by) != len(MAPS):
        errors.append('two maps with one id')
    sizes, used = {}, set()
    for m in MAPS.values():
        w, h = m['size']
        if w * h > MOST or max(w, h) > LONGEST:
            errors.append('%s is %d x %d, larger than what we ship' % (m['name'], w, h))
        if m['kind'] in OUTDOOR and (w < 15 or h < 10):
            errors.append('%s is smaller than a screen' % m['name'])
        now = (tuple(m['size']), m['kind'], sorted(d['door'] for d in m['doors']))
        first = sizes.setdefault(m['layout'], (m['name'], now))
        if first[1] != now:
            errors.append('%s and %s share a layout, and differ in size, kind or doors: %s, %s' % (first[0], m['name'], first[1], now))
        s = m['sheet']
        used.add(set_of(m))
        if not os.path.exists(os.path.join(KIT, words(s[1]).lower() + '.json')):
            errors.append('%s: the sheet %s is not drawn' % (m['name'], s[1]))
        if len({(j['side'], j['map']) for j in m['joins']}) != len(m['joins']):       # an exit is found by its side and its neighbour
            errors.append('%s joins one neighbour twice on one side' % m['name'])
        for j in m['joins']:
            back = [k for k in by[j['map']]['joins'] if k['map'] == m['id'] and k['side'] == BACK[j['side']]]
            if len(back) != 1 or back[0]['offset'] != -j['offset'] or back[0]['to'] - back[0]['from'] != j['to'] - j['from'] or back[0]['from'] != j['from'] - j['offset'] or back[0]['road'] != j['road']:
                errors.append('%s %s %s: no matching way back' % (m['name'], j['side'], by[j['map']]['name']))
        for d in m['doors']:
            if not any(o['door'] == d['to'] and o['map'] == m['id'] and o['to'] == d['door'] for o in by[d['map']]['doors']):
                errors.append('%s: no way back from the door %s' % (m['name'], d['door']))
        if not m['joins'] and not m['doors'] and not any(m['name'] in (x['a'], x['b']) for x in LINKS):
            errors.append('%s hangs on nothing' % m['name'])
    errors += ['a shared room %s nobody uses' % c for c in COMMON if all(m['shared'] != c for m in MAPS.values())]
    errors += ['the set %s is used by no map' % s for s in sorted({f[6:-5] for f in os.listdir(KIT) if f.startswith('galar_')} - used)]
    have, listed, heads = {m['place'] for m in MAPS.values()}, [p for _, ps in BATCHES for p in ps], notes()
    asked = [p for places in LIST.values() for p in places]
    errors += ['"%s" stands twice in LIST' % p for p in sorted(set(asked)) if asked.count(p) > 1]
    errors += ['LIST has "%s", the atlas has no map of it' % p for p in asked if p not in have]
    errors += ['there are maps of "%s", and LIST does not have it' % p for p in sorted(have) if p not in asked]
    with open(NOTES, encoding='utf8') as f:
        text = f.read()
    errors += ['the notes know no "%s"' % p for p in asked if p not in text and p.replace(' STADIUM', '') not in text]
    errors += ['the notes have a heading "%s", the atlas no map of %s' % (h, p) for h in heads if h not in LEFT_OUT for p in ALIAS.get(h, [h]) if p not in have]
    errors += ['%s stands in no heading of the notes' % h for h in [*ALIAS, *LEFT_OUT] if h not in heads]
    errors += ['both parts are here, and HEADINGS does not name %s' % h for h in PLACES_IN if len(PARTS) > 1 and h not in HEADINGS]
    errors += ['"%s" is in no batch' % p for p in sorted(have) if p not in listed]
    errors += ['the batches have "%s", and no map has' % p for p in listed if p not in have]
    errors += ['"%s" is in two batches' % p for p in set(listed) if listed.count(p) > 1]
    for b, ps in BATCHES:
        ms = [m for m in MAPS.values() if m['place'] in ps]
        ground = sum(m['size'][0] * m['size'][1] for m in ms if not m['shared'])
        if len(ms) > 26 or ground > 17000:
            errors.append('batch %s is more than one sitting: %d maps, %d tiles to draw' % (b, len(ms), ground))
    return errors + necks() + prove()[0]


# ---------------------------------------------------------------- choke points

def node(name):
    """the place of ../chokes.json a map belongs to: EXACT for one map, the longest beginning in PLACE_OF, or else its own place"""
    n = short(name)
    fits = [k for k in PLACE_OF if n == k or n.startswith(k + '_')]
    return EXACT.get(n) or (PLACE_OF[max(fits, key=len)] if fits else MAPS[name]['place'])


ROADS = {frozenset(r[:2]): (r[2] if len(r) > 2 else None) for r in PATH['roads']}
for r in PATH.get('oneway', []):          # a ledge is a road too; the proofs walk it both ways, which can only make them stricter about what is still shut
    ROADS.setdefault(frozenset(r[:2]), r[2] if len(r) > 2 else None)


def nodes():
    return {node(n) for n in MAPS}


def there(place):
    """a place of ../chokes.json that this atlas has: the ground of it, whatever the hour"""
    return place in nodes() or place in STATES and PRE + STATES[place] in MAPS


def waiting_for(n):
    """the waiting way a neck stands in, if any"""
    return next((w for w in WAIT.values() if not w['by'] and w['a'] == n['map'] and (w['spot'] == n['to'] if n['to'] else w['kind'] and w['step'] == n['id'] or w['to'] == n['to'])), None)


def necks():
    """every choke of the story has its spot in a named map, one to three tiles wide; a join it stands in is no wider"""
    errors, spots = [], set()
    for n in NECKS:
        m, to, w = MAPS[n['map']], n['to'], waiting_for(n)
        if n['id'] not in IDS or n['again'] and n['again'] not in IDS:
            errors.append('%s: no such step' % n['spot'])
        if to in MAPS:
            j = [j for j in m['joins'] if j['map'] == MAPS[to]['id']]
            n['at'] = 'the way %s to %s' % (j[0]['side'], to) if len(j) == 1 else errors.append('%s: no single join between %s and %s' % (n['spot'], m['name'], to))
            n["width"] = n["width"] or (j[0]['to'] - j[0]['from'] + 1 if j else 0)
        elif to:
            n['at'] = 'the door ' + to + (', which waits for ' + w['to'] if w else '')
            if not w and not any(d['door'] == to for d in m['doors']):
                errors.append('%s: %s has no door %s' % (n['spot'], m['name'], to))
        else:
            kinds = sorted({x['kind'] for x in LINKS if n['map'] in (x['a'], x['b']) and x['opens'] == n['id']})
            n['at'] = 'the gate to the ' + (' and '.join(kinds) if kinds else w['kind'] + ', which waits for ' + w['to'] if w else '?')
            if not kinds and not w:
                errors.append('%s: no link of %s opens with it' % (n['spot'], m['name']))
        if not n['width'] or not 1 <= n['width'] <= 3:
            errors.append('%s in %s is %s tiles wide, not 1 to 3' % (n['spot'], n['map'], n['width']))
        if (n['map'], n['spot']) in spots:
            errors.append('two spots %s in %s' % (n['spot'], n['map']))
        spots.add((n['map'], n['spot']))
    return errors + chokes_missing()[0]


def meet(n):
    """the places on both sides of a neck, as pairs"""
    if n['to'] in MAPS:
        return [{node(n['map']), node(n['to'])}]
    if n['to']:
        return [{node(a), node(b)} for a, da, b, db in DOORS if (a, da) == (n['map'], n['to']) or (b, db) == (n['map'], n['to'])]
    return [{node(x['a']), node(x['b'])} for x in LINKS if x['b'] and x['opens'] == n['id'] and n['map'] in (x['a'], x['b'])]


def chokes_missing():
    """the chokes without a neck on their own road, and those whose road leads into land that is not here yet"""
    errors, later = [], []
    for s in PATH['steps']:
        if not s.get('choke'):
            continue
        a, b = s['choke']['road']
        mine = [n for n in NECKS if n['id'] == s['id']]
        if not (there(a) and there(b)):
            w = next((w for n in mine for w in [waiting_for(n)] if w), None)
            later.append((s['id'], a, b, w['key'] if w else None))
            continue
        want = {node(PRE + STATES[p]) if p in STATES else p for p in (a, b)}
        if b not in STATES and not any(want in meet(n) for n in mine):        # ground in a new hour: the second proof of prove() shows its choke holds
            errors.append('the choke %s has no neck on its road %s - %s' % (s['id'], a, b))
        if not mine:
            errors.append('the choke %s has no neck' % s['id'])
    chokes = {s['id'] for s in PATH['steps'] if s.get('choke')}
    return errors + ['%s is no choke of the story' % i for i in sorted({n['id'] for n in NECKS} - chokes)], later


def edges():
    """[dict(a, b, what, first: step that opens it or None, again: [(from, until)], ends: step after which it is gone or None)] over all joins, doors, links"""
    rows = [dict(a=a, b=b, keys=[(a, b), (b, a)], what='join') for a, _, b, *_ in JOINS]
    rows += [dict(a=a, b=b, keys=[(a, da), (b, db)], what='door ' + da) for a, da, b, db in DOORS if a != b]
    used = set()
    for r in rows:
        first = {n['id'] for n in NECKS if (n['map'], n['to']) in r['keys'] and not n['again']}
        story = {s for a, b, s, _ in SHUT if (a, b) in r['keys']}
        used |= {k for k in r['keys']}
        r['opens'] = sorted(first | story)
        r['first'] = r['opens'][0] if r['opens'] else None
        r['again'] = [(n['again'], n['id']) for n in NECKS if (n['map'], n['to']) in r['keys'] and n['again']]
        r['ends'] = next((c['after'] for c in CLOSED if (c['map'], c['to']) in r['keys']), None)
        r['visit'] = False
    r_ = [dict(a=x['a'], b=x['b'], keys=[], what=x['kind'], opens=[x['opens']] if x['opens'] else [], first=x['opens'], again=[], ends=None, visit=bool(x['visit'])) for x in LINKS if x['b']]
    return rows + r_, used


def flow(ways, n):
    """[(from, to)] after n steps, with the direction: a ledge is walked one way, and a neck with `leave` lets out whoever stands beyond it"""
    rows, down = [], {(a, d): b for a, d, b, _ in ONEWAY}
    for w in ways:
        shut_ = [None] * (w['visit'] or w['ends'] is not None and step_no(w['ends']) <= n)
        shut_ += [None for a, b, s, _ in SHUT if (a, b) in w['keys'] and step_no(s) > n]
        shut_ += [k for k in NECKS if (k['map'], k['to']) in w['keys'] and (step_no(k['again']) <= n < step_no(k['id']) if k['again'] else step_no(k['id']) > n)]
        shut_ += [None] * (not w['keys'] and step_no(w['first']) > n)
        both = [(w['a'], w['b']), (w['b'], w['a'])]
        if shut_:
            both = [p for p in both if all(k and k['leave'] and k['map'] == p[1] for k in shut_)]
        rows += [p for p in both if not any(k in down and p[0] != k[0] for k in w['keys'])]
    return rows


def walk(ways, start):
    near = {}
    for a, b in ways:
        near.setdefault(a, []).append(b)
    seen, q = {start}, [start]
    while q:
        for o in near.get(q.pop(), ()):
            if o not in seen:
                seen.add(o); q.append(o)
    return seen


def reach(ways, start):
    near = {}
    for a, b in ways:
        near.setdefault(a, []).append(b); near.setdefault(b, []).append(a)
    seen, q = {start}, [start]
    while q:
        for o in near.get(q.pop(), ()):
            if o not in seen:
                seen.add(o); q.append(o)
    return seen


def prove():
    """Two proofs, step by step. First: ways only open. The maps one can reach are exactly those of the places the machine's list (../chokes.json,
    proved by ../../chokes.mjs) opens, and what a choke shuts is not among them. Second: ways also close again, as the story has it; then the
    goal of each step can be reached in its turn, and ground that comes back in a new hour is out of reach until its step. Third, with the direction
    of every way: from the ground of each step one can walk home the moment it is done, or LETS_OUT says where the script brings him. Links that go
    only after a visit open no ground in any proof."""
    errors, place = [], {n: node(n) for n in MAPS}
    ways, used = edges()
    known = {p for r in PATH['roads'] for p in r[:2]}
    errors += ['%s belongs to no place of ../chokes.json: %s' % (n, p) for n, p in place.items() if p not in known]
    errors += ['nothing to shut between %s and %s' % (a, b) for a, b, s, _ in SHUT if (a, b) not in used and not any(w['a'] == a and w['spot'] == b for w in WAIT.values())]
    errors += ['nothing to close at %s, %s' % (c['map'], c['to']) for c in CLOSED if (c['map'], c['to']) not in used]
    errors += ['%s and %s open with more than one step: %s' % (w['a'], w['b'], w['opens']) for w in ways if len(w['opens']) > 1]
    late = {PRE + k: v for k, v in LATE.items()}
    made = {}
    for w in ways:
        p, q = place[w['a']], place[w['b']]
        if p == q:
            continue
        key = frozenset((p, q))
        when = max(step_no(w['first']), step_no(late.get(w['a'])), step_no(late.get(w['b'])))
        if key not in ROADS:
            errors.append('%s and %s meet (%s), ../chokes.json has no such road' % (w['a'], w['b'], w['what']))
        elif when < step_no(ROADS[key]):
            errors.append('%s and %s meet (%s) after step %d; ../chokes.json says %s' % (w['a'], w['b'], w['what'], when, ROADS[key]))
        made.setdefault(key, set()).add(when)
    here = set(place.values())
    over = {frozenset(k) for k in OVER}
    for k, step in ROADS.items():
        if k <= here and k not in over and k not in made:
            errors.append('no way for the road ' + ' - '.join(sorted(k)))
        elif k in made and step_no(step) not in made[k]:
            errors.append('no way of the road %s opens with %s' % (' - '.join(sorted(k)), step))
    # first proof
    table, before, first, late_now = [], set(), {}, {}
    roads = [r for r in PATH['roads'] if r[0] in here and r[1] in here]
    for n in range(len(IDS) + 1):
        maps = reach([(w['a'], w['b']) for w in ways if step_no(w['first']) <= n and not w['visit']], START)
        places = reach([r[:2] for r in roads if step_no(r[2] if len(r) > 2 else None) <= n], PATH['start'])
        for m in sorted(maps - before):                        # a map that opens later than the rest of its place must be one of LATE
            if first.setdefault(place[m], n) != n:
                late_now[m] = IDS[n - 1]
        errors += ['before step %d: nothing of %s can be reached' % (n + 1, p) for p in sorted(places - {place[m] for m in maps})]
        errors += ['before step %d: %s can be reached, its place is still shut' % (n + 1, m) for m in sorted(maps) if place[m] not in places]
        table.append([m for m in MAPS if m in maps - before])
        before = maps
    errors += ['never reached: ' + m for m in sorted(set(MAPS) - before)]
    if late_now != late:
        errors.append('late inside their own place: %s, expected %s' % (late_now, late))
    # second proof
    hours = []
    for n in range(len(IDS) + 1):
        hours.append(reach([(w['a'], w['b']) for w in ways if step_no(w['first']) <= n and not w['visit'] and not (w['ends'] and step_no(w['ends']) <= n)
                            and not any(step_no(x) <= n < step_no(y) for x, y in w['again'])], START))
    for s, goals in GOALS.items():
        errors += ['step %d %s: %s cannot be reached in its turn' % (step_no(s), s, g) for g in goals if PRE + g not in hours[step_no(s) - 1]]
    for n, s in enumerate(PATH['steps']):
        if there(s['at']) and s['id'] not in GOALS:
            errors.append('GOALS does not say where step %s is done' % s['id'])
        if s.get('choke') and s['choke']['road'][1] in here:
            b = s['choke']['road'][1]
            for hour, what in ((hours[n], 'before it is done'),):
                errors += ['step %d %s: %s of %s can be reached %s' % (n + 1, s['id'], m, b, what) for m in sorted(hour) if place[m] == b and not late.get(m)
                           and step_no(ROADS[frozenset(s['choke']['road'])]) == min(made.get(frozenset(s['choke']['road']), {0})) and first[b] > n]
    for p, base in STATES.items():
        if PRE + base not in MAPS:
            errors.append('STATES: no map ' + base); continue
        step = next((v for k, v in ROADS.items() if p in k), None)
        if step is None:
            errors.append('STATES: "%s" opens with no step' % p)
        else:
            if PRE + base in hours[step_no(step) - 1]:
                errors.append('step %d %s: %s can still be reached, and it is to come back as "%s"' % (step_no(step), step, base, p))
            if PRE + base not in hours[step_no(step)]:
                errors.append('after step %d %s: %s cannot be reached as "%s"' % (step_no(step), step, base, p))
    # third proof
    told, need = {(r['map'], r['after']): r for r in LETS_OUT}, set()
    for x in LINKS:
        if x['visit'] and x['opens'] and x['visit'] not in before:
            errors.append('%s is never walked into, and a %s waits for it' % (x['visit'], x['kind']))
    for s, goals in GOALS.items():
        n = step_no(s)
        then, now = flow(ways, n - 1), flow(ways, n)
        ahead = GOALS.get(IDS[n], []) if n < len(IDS) else []
        for g in goals:
            g = PRE + g
            if g not in walk(then, START):
                errors.append('step %d %s: no way leads to %s with the direction of the doors' % (n, s, short(g)))
            home, out_ = walk(now, g), told.get((g, s))
            if START not in home:
                need.add((g, s))
                if not out_:
                    errors.append('step %d %s is done on %s, and from there no way leads home: one can reach %s' % (n, s, short(g), ', '.join(sorted(map(short, home)))))
                elif START not in walk(now, out_['to']):
                    errors.append('step %d %s: the script brings him to %s, and from there no way leads home' % (n, s, out_['to']))
            errors += ['step %d %s: from %s, where the step before was done, %s is out of reach' % (n + 1, IDS[n], short(g), a) for a in ahead if PRE + a not in walk(now, out_['to'] if out_ else g)]
    errors += ['LETS_OUT has %s after %s, and one can walk out of it' % k for k in told if k not in need]
    return errors, table, hours


# ---------------------------------------------------------------- write

def waiting_rows():
    return [{'key': w['key'], 'map': short(w['a']), 'to': w['to'], 'step': step_no(w['step']), 'opens': w['step'], 'note': w['note'],
             **({'form': 'join', 'side': w['side'], 'from': w['lo'], 'to_': w['lo'] + w['width'] - 1, 'road': w['road']} if w['side'] else
                {'form': w['kind'], 'spot': w['spot'], 'far': w['far']} if w['kind'] else {'form': 'door', 'door': w['spot'], 'far': w['far']})} for w in WAIT.values() if not w['by']]


def tell(r):
    """a waiting way in words"""
    if r['form'] == 'join':
        how = 'side %s, tiles %d-%d of its own edge, %s' % (r['side'], r['from'], r['to_'], r['road'])
    else:
        how = ('door `%s`, to a door `%s`' % (r['door'], r['far'])) if r['form'] == 'door' else '%s, `%s` to `%s`' % (r['form'], r['spot'], r['far'])
    return '%s: %s to %s, %s, %s. %s' % (r['key'], r['map'], r['to'], how, 'after step %d %s' % (r['step'], r['opens']) if r['opens'] else 'open from the first', r['note'])


def chokes_file(table, hours, later):
    steps = []
    for n, s in enumerate(PATH['steps']):
        if s['id'] not in GOALS:
            continue
        row = {'id': s['id'], 'goal': GOALS[s['id']], 'beyond': [short(m) for m in table[n + 1]],
               'necks': [{'map': short(k['map']), 'spot': k['spot'], 'width': k['width'], 'at': k['at'], 'who': k['what'], **({'again': k['again']} if k['again'] else {}), **({'leave': True} if k['leave'] else {})} for k in NECKS if k['id'] == s['id']]}
        if not s.get('choke'):
            row['open'] = True
        steps.append(row)
    head = {
        'about': 'The story of Galar as roads that are shut, in the form tools/regions/flood.mjs reads. The tiles are the marks and areas choke-<id> or choke-<id>-<more> on the maps. Written by atlas_make.py: '
                 'goal and beyond name whole maps, the plans may add a mark or a tile. Beside the words flood.mjs knows: `necks` says where each choke stands and how wide it is; a neck with `again` (its spot is called '
                 'again-<id>) was open before, is shut once the step `again` is done and opens with its own; `closes` are doors that shut for good; `links` are trains, the monorail and the ship with the number of the '
                 'step after which they go, and `afterVisit` the map one must have walked into first; a neck with `leave` is shut from its own map only, from beyond one may walk out; `rivers` are waters that cross a '
                 'border beside the opening, with what stops a rider; `widens` are openings that grow after their step, when the fence choke-...-fence goes; `letsOutAfter` are the hours when the way back is shut behind the player and the script brings him `to` a place (`letsOut` is for ground without any way back when all is done, and there is none); `shut` says which way stays closed for another reason; `oneway` are doors walked one way; `apart` are doors on a bit of their map that touches the rest of it nowhere; `waiting` are the ways into land that is not drawn up yet, `stepsLater` their steps.',
        'prefix': PRE, 'start': short(START) + ' ship',
        'moves': {'SURF': step_no('circhester')},
        'steps': steps,
        'opens': {short(m): n for n, ms in enumerate(table) for m in ms if n},
        'links': [{'kind': x['kind'], 'from': '%s %s' % (short(x['a']), x['spotA']), 'to': '%s %s' % (short(x['b']), x['spotB']) if x['b'] else 'KANTO',
                   'open': step_no(x['opens']), **({'afterVisit': short(x['visit'])} if x['visit'] else {}), 'note': x['note']} for x in LINKS],
        'shut': [{'between': [short(a), short(b) if b in MAPS else b], 'open': step_no(s), 'by': by} for a, b, s, by in SHUT],
        'closes': [{'map': short(c['map']), 'door': short(c['to']) if c['to'] in MAPS else c['to'], 'after': step_no(c['after']), 'why': c['what']} for c in CLOSED],
        'oneway': [{'map': short(a), 'door': d, 'to': short(b), 'why': why_} for a, d, b, why_ in ONEWAY],
        'apart': [{'map': short(a), 'door': d, 'to': short(b), 'why': why_} for a, d, b, why_ in APART],
        'waiting': waiting_rows(),
        'stepsLater': [{'id': i, 'road': [a, b]} for i, a, b, _ in later],
        'rivers': [{'map': short(m['name']), **{k: v for k, v in r.items() if k != 'map'}, 'to_map': short(next(o['name'] for o in MAPS.values() if o['id'] == r['map']))}
                   for m in MAPS.values() for r in m['rivers'] if any(x['a'] == m['name'] for x in RIVERS) and r['side'] in ('up', 'right', 'left', 'down') and any(x['a'] == m['name'] and MAPS[x['b']]['id'] == r['map'] for x in RIVERS)],
        'widens': [{'map': short(m['name']), **{k: v for k, v in r.items() if k != 'map'}, 'to_map': short(next(o['name'] for o in MAPS.values() if o['id'] == r['map']))}
                   for m in MAPS.values() for r in m['widens'] if any(x['a'] == m['name'] and MAPS[x['b']]['id'] == r['map'] for x in WIDENS)],
        'letsOut': {},
        'letsOutAfter': [{'map': short(r['map']), 'after': r['after'], 'to': short(r['to']), 'why': r['why']} for r in LETS_OUT],
    }
    out_ = []
    for k, v in head.items():
        if isinstance(v, list) and v:
            out_.append(' %s: [\n%s\n ]' % (json.dumps(k), ',\n'.join('  ' + json.dumps(r, ensure_ascii=False) for r in v)))
        else:
            out_.append(' %s: %s' % (json.dumps(k), json.dumps(v, ensure_ascii=False)))
    with open(os.path.join(HERE, 'chokes.json'), 'w', encoding='utf8', newline='\n') as f:
        f.write('{\n' + ',\n'.join(out_) + '\n}\n')


def why(a, b):
    rows = [holds.SIDES.get((short(a), short(b))) or holds.SIDES.get((short(b), short(a))), SEAMS.get(tuple(sorted((a, b))))]
    return ' (%s)' % '; the rest of the border: '.join(filter(None, rows)) if any(rows) else ''


def main():
    errors = build()
    errors = errors or check()
    if errors:
        print('\n'.join(errors), '\n%d errors, nothing written' % len(errors))
        return 1
    _, table, hours = prove()
    later = chokes_missing()[1]
    batches = [dict(id=b, places=ps, maps=[m['name'] for p in ps for m in MAPS.values() if m['place'] == p]) for b, ps in BATCHES]
    if sorted(m for b in batches for m in b['maps']) != sorted(MAPS):
        print('the batches do not hold each map once, nothing written')
        return 1
    for m in MAPS.values():
        m['seams'] = [{'map': MAPS[b if m['name'] == a else a]['id'], 'what': w} for (a, b), w in SEAMS.items() if m['name'] in (a, b)]
    extra = ('ours', 'holds', 'spots', 'fly', 'colour', 'seams', 'rivers', 'widens')
    rows = [{k: m[k] for k in ('name', 'place', 'kind', 'size', 'sheet', 'memorable', 'id', 'layout', 'joins', 'doors', *extra) if m[k] or k not in extra} for m in MAPS.values()]
    counts, waiting = tally(), waiting_rows()
    by, layouts = {m['id']: m for m in MAPS.values()}, {m['layout']: m['size'][0] * m['size'][1] for m in MAPS.values()}
    users = {w: [m['name'] for m in MAPS.values() if set_of(m) == w] for w in sorted({set_of(m) for m in MAPS.values()} - {None})}
    with open(os.path.join(HERE, 'atlas.json'), 'w', encoding='utf8', newline='\n') as f:
        head = {'region': 'GALAR', 'start': 'MAP_' + words(START), 'within': WITHIN, 'leftOut': LEFT_OUT, 'counts': counts,
                'sides': [{'between': list(k), 'why': v} for k, v in holds.SIDES.items()], 'waiting': waiting,
                'links': [dict(x, a=MAPS[x['a']]['id'], b=MAPS[x['b']]['id'] if x['b'] else 'KANTO') for x in LINKS], 'batches': batches}
        f.write('{\n' + ''.join(' %s: %s,\n' % (json.dumps(k), json.dumps(v, ensure_ascii=False)) for k, v in head.items()))
        f.write(' "maps": [\n' + ',\n'.join('  ' + json.dumps(r, ensure_ascii=False) for r in rows) + '\n ]\n}\n')
    chokes_file(table, hours, later)
    text = ['# The atlas of Galar', '', 'Made by `atlas_make.py`; do not edit. %d maps on %d layouts for %d places, %d joins, %d doors, %d links, about %d screens of ground.' % (
        len(MAPS), len(layouts), len({m['place'] for m in MAPS.values()}), len(JOINS), len(DOORS), len(LINKS), sum(layouts.values()) // 150), '',
        'Sizes are in tiles. A join reads: side, neighbour, the opening on this map, what the road is made of at the border (the same on both sides, at least two',
        'tiles deep), and the offset of the neighbour. Places the notes name: Plans/regions/GALAR.md.', '',
        'The one thing of a map is what a player tells a friend about the place: it fills a third of a screen, leaning on water, a wall or trees. Up to 6 columns or',
        'rows along any side may be solid trees, rock or water: the size is the outside, not the amount to fill.', '',
        '**[ours]** marks a map the notes do not name, with the reason. "Holds" is what must have its place on the ground beside doors and exits, (L) over water, where only',
        'the bike that floats goes. The counts of items and trainers are read off the lists of the notes; items there include what is given and what is hidden, trainers',
        'those who fight only in the story. "Spots" are names the ground must set.', '',
        'A choke point is a wall with one hole in it: the spot covers the hole from side to side, solid things stand on both sides, and no ledge, water or meadow',
        'leads round it. A spot `again-...` lies on a way that was open before and is shut once more for a part of the story.', '',
        'Left out: ' + '; '.join('%s (%s)' % kv for kv in LEFT_OUT.items()) + '.']
    if waiting:
        text += ['', '## Ways that wait for the other part', ''] + ['- ' + tell(r) for r in waiting]
        text += ['', 'Steps whose choke stands on a road into that land: ' + ', '.join('%s (%s - %s%s)' % (i, a, b, ', its gate on this side is `%s`' % k if k else '') for i, a, b, k in later) + '.']
    text += ['', '## Choke points', '', '| Step | Where | At | Spot | Tiles | Who or what |', '|---|---|---|---|---|---|']
    for n in sorted(NECKS, key=lambda n: step_no(n['id'])):
        text.append('| %d %s | %s | %s | `%s` | %s | %s%s |' % (step_no(n['id']), n['id'], n['map'], n['at'], n['spot'], n['width'], n['what'], '; shut again after step %d %s' % (step_no(n['again']), n['again']) if n['again'] else ''))
    text += ['', '## Shut for another reason', ''] + ['- %s and %s, until step %d %s: %s' % (a, b, step_no(s), s, by_) for a, b, s, by_ in SHUT]
    text += ['', '## Shut for good', ''] + ['- %s, `%s`, after step %d %s: %s' % (c['map'], c['to'], step_no(c['after']), c['after'], c['what']) for c in CLOSED]
    text += ['', '## Where the script brings you out', ''] + ['- %s, after step %d %s, to %s: %s' % (r['map'], step_no(r['after']), r['after'], r['to'], r['why']) for r in LETS_OUT]
    text += ['', '## One way only', ''] + ['- %s, `%s`, out to %s: %s' % row for row in ONEWAY]
    text += ['', '## Links: the story\'s work, no warps of the ground', ''] + ['- %s: %s `%s` to %s, %s. %s' % (
        x['kind'], x['a'], x['spotA'], '%s `%s`' % (x['b'], x['spotB']) if x['b'] else 'KANTO', 'after step %d %s' % (step_no(x['opens']), x['opens']) if x['opens'] else 'from the start', x['note'] + ('; only once you have been in %s' % x['visit'] if x['visit'] else '')) for x in LINKS]
    text += ['', '## What each step opens', ''] + ['- %s: %s' % ('from the start' if n == 0 else 'after step %d %s' % (n, IDS[n - 1]), ', '.join(map(short, ms))) for n, ms in enumerate(table) if ms]
    text += ['', '## Ground that comes back in a new hour', ''] + ['- %s: %s, after step %d %s' % (p, b, step_no(s), s) for p, b in STATES.items() for s in [next(v for k, v in ROADS.items() if p in k)]]
    text += ['', '## The sets', '', 'All drawn by tools/galar_tiles, which also writes their tables, tools/mapkit/sheets/galar_*.json. `python -B tools/mapkit letters` and',
             '`stamps` show what it has. Rooms with a Kalos sheet use the set Kalos has already. What a border is made of stands at each join, and the sets on both sides hold it.', '']
    for w in users:
        text.append('- **%s** (%d maps): %s.' % (w, len(users[w]), what_it_is(w)))
        text += ['  - %s%s: %s' % (short(m), ' (%s)' % MAPS[m]['colour'] if MAPS[m]['colour'] else '', MAPS[m]['memorable']) for m in users[w]]
    for b in batches:
        text += ['', '## Batch %s (%d maps)' % (b['id'], len(b['maps']))]
        for p in b['places']:
            text += ['', '### ' + p]
            if p in counts:
                c = counts[p]
                text.append('The notes count%s: %d items, %d trainers.' % (' (with %s)' % ', '.join(c['with']) if c['with'] else '', c['items'], c['trainers']))
            for m in (m for m in MAPS.values() if m['place'] == p):
                sheet = m['sheet'] if isinstance(m['sheet'], str) else m['sheet'][1]
                text.append('- **%s**%s %s %dx%d, %s%s: %s' % (m['name'], ' [ours]' if m['ours'] else '', m['kind'], *m['size'], sheet, ', shares `%s`' % m['layout'] if m['shared'] else '', m['memorable']))
                text += ['  - ours: ' + m['ours']] if m['ours'] else []
                text += ['  - look: ' + m['colour']] if m['colour'] else []
                text += ['  - holds: ' + '; '.join(m['holds'])] if m['holds'] else []
                text += ['  - %s: %s, %d-%d on %s, offset %d%s' % (j['side'], by[j['map']]['name'], j['from'], j['to'], j['road'], j['offset'], why(m['name'], by[j['map']]['name'])) for j in m['joins']]
                text += ['  - no way to %s, the border is %s' % (by[s['map']]['name'], s['what']) for s in m['seams'] if not any(j['map'] == s['map'] for j in m['joins'])]
                text += ['  - river %s to %s, %d-%d: %s%s' % (r['side'], by[r['map']]['name'], r['from'], r['to'], r['what'], ', until step %d %s' % (step_no(r['step']), r['step']) if 'step' in r else '') for r in m['rivers']]
                text += ['  - after step %d %s the way to %s is wide, %d-%d: %s' % (step_no(r['step']), r['step'], by[r['map']]['name'], r['from'], r['to'], r['what']) for r in m['widens']]
                text += ['  - waits: ' + tell(r) for r in waiting if PRE + r['map'] == m['name']]
                if m['doors']:
                    text.append('  - doors: ' + '; '.join('`%s` to %s `%s`' % (d['door'], by[d['map']]['name'], d['to']) for d in m['doors']))
                text += ['  - choke %s: `%s`, %d wide, at %s' % (n['id'], n['spot'], n['width'], n['at']) for n in NECKS if n['map'] == m['name']]
                free = [s for s in m['spots'] if not s.startswith(('choke-', 'again-'))]
                text += ['  - spots: ' + ', '.join('`%s`' % s for s in free)] if free else []
    text += ['', '## Places inside another map', ''] + ['- %s: %s' % kv for kv in WITHIN.items()]
    with open(os.path.join(HERE, 'ATLAS.md'), 'w', encoding='utf8', newline='\n') as f:
        f.write('\n'.join(text) + '\n')
    print(text[2])
    kinds = {}
    for m in MAPS.values():
        kinds[m['kind']] = kinds.get(m['kind'], 0) + 1
    print('kinds: ' + ', '.join('%s %d' % kv for kv in kinds.items()) + '; largest ' + '%s %dx%d' % max(((m['name'], *m['size']) for m in MAPS.values()), key=lambda r: r[1] * r[2]))
    print('%d maps are ours; %d named spots; FLY lands on %d maps; %d necks for %d chokes' % (
        sum(bool(m['ours']) for m in MAPS.values()), sum(len(m['spots']) for m in MAPS.values()), sum(m['fly'] for m in MAPS.values()), len(NECKS), len({n['id'] for n in NECKS})))
    print('%d sets of ours, all drawn; %d maps on sets of Kalos' % (len(users), sum(set_of(m) is None for m in MAPS.values())))
    for row in tight():
        print('tight: ' + row)
    for b in batches:
        ms = [MAPS[m] for m in b['maps']]
        print('batch %s: %d maps, %d tiles to draw: %s' % (b['id'], len(ms), sum(m['size'][0] * m['size'][1] for m in ms if not m['shared']), ', '.join(b['places'])))
    print('proof: %d steps; opened by each: %s' % (len(IDS), ' '.join('%s+%d' % ('start' if n == 0 else IDS[n - 1], len(ms)) for n, ms in enumerate(table) if ms)))
    if waiting:
        print('part_wild.py is not here. Ways that wait for it:')
        for r in waiting:
            print('  ' + tell(r))
        print('  chokes on its roads: ' + ', '.join('%s (%s - %s)%s' % (i, a, b, ' with a gate here' if k else '') for i, a, b, k in later))
    return 0


if __name__ == '__main__':
    sys.exit(main())
