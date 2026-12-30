"""Buildings and other whole things, by name.

A building is read out of the real maps round its door: the unbroken row of building tiles the door stands in gives its
width, and it goes up as long as its rows are building tiles. `save` writes them to learned/stamps.json; the things of the
sheet tables ("things") can be placed by their names too.
"""
import collections
import json
import os
import re

import gamedata
from learn import HERE, real_maps
from sheets import Sheet

PATH = os.path.join(HERE, 'stamps.json')
DOORS = (0x69, 0x6C, 0x60)
ROOMS = ('InsideShip', 'SSAnne', 'BattlePalace')         # doors in these are inside something
HOLE = -1             # a corner of the rectangle that is not the building's: the ground stays as it is
KINDS = (('POKEMON_CENTER', 'center'), ('MART', 'mart'), ('GYM', 'gym'), ('LAB', 'lab'))
MOST_WIDE, MOST_HIGH = 12, 12


def _building(m, sheet, door):
    """(x0, y0, x1, y1) of the building the door stands in"""
    x, y = door
    small = {i for t in sheet.things.values() for row in t['ids'] for i in row
             if not (t.get('warp') or t.get('door')) and len(t['ids']) * len(row) <= 6}          # signs, bushes, boulders beside the wall
    built = lambda a, b: 0 <= a < m.w and 0 <= b < m.h and sheet.read(m.id(a, b), m.solid(a, b)) == '?' and m.id(a, b) not in small
    x0 = x1 = x
    for row in (y, y - 1, y - 2):          # a gym is wider above its doorstep than beside it
        while built(x0 - 1, row) and m.solid(x0 - 1, row):
            x0 -= 1
        while built(x1 + 1, row) and m.solid(x1 + 1, row):
            x1 += 1
    y0 = y
    while y0:
        row = [m.id(a, y0 - 1) for a in range(x0, x1 + 1)]
        beside = {m.id(a, y0 - 1) for a in (x0 - 1, x1 + 1) if 0 <= a < m.w}
        if beside & set(row) or sum(built(a, y0 - 1) for a in range(x0, x1 + 1)) * 2 <= len(row) \
                or any(m.behavior(a, y0 - 1) in DOORS for a in range(x0, x1 + 1)):
            break                          # the ground behind the house, or the next house
        y0 -= 1
    return x0, y0, x1, y, built


def harvest(game):
    found = {}
    for name in real_maps(game, least=100):
        m = gamedata.Map(name)
        if any(part in m.secondary for part in ROOMS):
            continue
        sheet = Sheet(game, m.secondary)
        for w in m.map.get('warp_events', []):
            x, y = w['x'], w['y']
            if not (0 <= x < m.w and 0 <= y < m.h) or m.behavior(x, y) != 0x69:
                continue
            x0, y0, x1, y1, built = _building(m, sheet, (x, y))
            if not (3 <= x1 - x0 + 1 <= MOST_WIDE and 3 <= y1 - y0 + 1 <= MOST_HIGH) or x1 - x0 > 5 and y1 - y0 < 3:
                continue
            box = lambda of, hole: [[of(a, b) if built(a, b) else hole for a in range(x0, x1 + 1)] for b in range(y0, y1 + 1)]
            ids = box(m.id, HOLE)
            home = '' if max(map(max, ids)) < m.split else m.secondary
            key = home, json.dumps(ids)
            kind = next((k for part, k in KINDS if part in str(w.get('dest_map'))), 'house')
            one = found.setdefault(key, {'set': home or m.primary, 'game': game, 'kind': kind, 'ids': ids, 'solid': box(lambda a, b: int(m.solid(a, b)), 0),
                                         'elevation': box(m.elevation, 0), 'door': [x - x0, y - y0], 'seen': 0, 'at': [name, x0, y0]})
            one['seen'] += 1
    return _named([one for one in found.values() if not any(_holds(one, other) for other in found.values() if other is not one)])


def _holds(big, small):
    """two houses wall to wall, or a house with a row of something else: when the plain one is there, that is not a stamp"""
    a, b = big['ids'], small['ids'][1:]
    if len(b[0]) == len(a[0]) and big['set'] == small['set'] or len(small['ids']) > len(a) or len(b[0]) > len(a[0]) or len(a) * len(a[0]) <= len(small['ids']) * len(b[0]):
        return False
    return any(all(a[y + j][x:x + len(row)] == row for j, row in enumerate(b))
               for y in range(len(a) - len(b) + 1) for x in range(len(a[0]) - len(b[0]) + 1))


def _named(found):
    out, count = {}, collections.Counter()
    for one in sorted(found, key=lambda s: (s['set'], s['kind'], -s['seen'], s['at'])):
        kind = one.pop('kind')
        town = '' if one['set'] == 'gTileset_General' else re.sub('^gTileset_', '', one['set']) + ' '
        name = '%s%s %dx%d' % (town, kind, len(one['ids'][0]), len(one['ids']))
        count[name] += 1
        out[name + (' ' + 'abcdefghijklmnopqrstuvwxyz'[count[name] - 1] if count[name] > 1 else '')] = one
    return out


def save():
    all_ = {game: harvest(game) for game in gamedata.REGION}
    os.makedirs(HERE, exist_ok=True)
    with open(PATH, 'w', encoding='utf8', newline='\n') as f:
        lines = ['"%s": {\n%s\n}' % (g, ',\n'.join('%s: %s' % (json.dumps(n), json.dumps(s, separators=(',', ':'))) for n, s in t.items())) for g, t in all_.items()]
        f.write('{\n' + ',\n'.join(lines) + '\n}\n')
    return {g: len(t) for g, t in all_.items()}


def of_sheet(sheet, own=None):
    """{name: stamp} that this sheet can draw: a plan's own things, its tables' things, then the buildings of its two tilesets"""
    out = {}
    for name, t in {**sheet.things, **(own or {})}.items():
        ids, doors = t['ids'], t.get('doors') or [d for d in (t.get('warp') or t.get('door'),) if d]
        out[name.replace('_', ' ')] = {'ids': ids, 'solid': t.get('solid') or [[1] * len(r) for r in ids], 'elevation': t.get('elevation'),
                                       'door': doors[0] if doors else None, 'doors': doors, 'on': t.get('on'), 'seen': t.get('seen', 0)}
    if os.path.exists(PATH):
        with open(PATH, encoding='utf8') as f:
            for name, s in json.load(f).get(sheet.game, {}).items():
                if sheet.primary == gamedata.GENERAL and s['set'] in (gamedata.GENERAL, sheet.secondary):
                    out.setdefault(name, s)
    return out


def own(things, tiles):
    """a plan's own things looked over before they are used; raises ValueError with what is wrong"""
    for name, t in things.items():
        wrong = lambda what: ValueError('the thing "%s": %s' % (name, what))
        ids = t.get('ids') if isinstance(t, dict) else None
        if not ids or not all(isinstance(r, list) and r and len(r) == len(ids[0]) for r in ids):
            raise wrong('"ids" is a list of rows of tile numbers, all of one width')
        odd = set(t) - {'ids', 'solid', 'elevation', 'door', 'doors', 'warp', 'on', 'about'}
        if odd:
            raise wrong('unknown words: %s' % ', '.join(sorted(odd)))
        for i in (i for r in ids for i in r):
            if i is not None and not (isinstance(i, int) and HOLE <= i < tiles):
                raise wrong('there is no tile %s; this sheet has 0 to %d, and %d or null is a hole' % (i, tiles - 1, HOLE))
        for key in ('solid', 'elevation'):
            if t.get(key) and [len(r) for r in t[key]] != [len(r) for r in ids]:
                raise wrong('"%s" has other rows than "ids"' % key)
        for e in (e for r in t.get('elevation') or [] for e in r):
            if e is not None and e not in range(16):
                raise wrong('an elevation is 0 to 15 or null, not %s' % (e,))
        for d in t.get('doors') or [t[k] for k in ('door', 'warp') if t.get(k)]:
            if not (0 <= d[0] < len(ids[0]) and 0 <= d[1] < len(ids)):
                raise wrong('the door %s is not on it' % (d,))
    return things


def find(known, name):
    """a stamp by its name; the town may be left out, and so may the size ("center", "house 5x4"): the commonest one is taken"""
    name = name.replace('_', ' ')
    if name in known:
        return known[name]
    fits = [(-s.get('seen', 0), n) for n, s in known.items() if re.search(r'(^|\s)%s(\s|$)' % re.escape(name), n)]
    return known[min(fits)[1]] if fits else None


def contact_sheet(game, names=None, secondary='gTileset_Petalburg', width=1500, own=None, primary='gTileset_General'):
    """a picture of the harvested buildings, each with its name; of the things in "own" (a sheet's, by name) where they are given"""
    from PIL import Image, ImageDraw, ImageFont
    with open(PATH, encoding='utf8') as f:
        stamps = json.load(f)[game] if own is None else own
    font, x, y, tall, cells = ImageFont.load_default(12), 4, 4, 0, []
    for name, s in stamps.items():
        if names and not any(n in name for n in names):
            continue
        w, h = max(len(s['ids'][0]) * 16, 110), len(s['ids']) * 16 + 30
        if x + w > width:
            x, y, tall = 4, y + tall, 0
        cells.append((name, s, x, y))
        x, tall = x + w + 8, max(tall, h)
    im = Image.new('RGB', (width, y + tall), 'white')
    d = ImageDraw.Draw(im)
    for name, s, x, y in cells:
        t = gamedata.tiles('gTileset_General', secondary if s['set'] == 'gTileset_General' else s['set'], game) if own is None else gamedata.tiles(primary, secondary, game)
        d.text((x, y), name.replace(' ', '\n', 1) if len(name) > 18 else name, font=font, fill='black')
        for b, row in enumerate(s['ids']):
            for a, i in enumerate(row):
                if i not in (None, HOLE):
                    im.paste(t.picture(i), (x + a * 16, y + 28 + b * 16))
        if s.get('door'):
            dx, dy = s['door']
            d.rectangle((x + dx * 16, y + 28 + dy * 16, x + dx * 16 + 15, y + 43 + dy * 16), outline='red')
    return im
