"""The common tools of the atlas of GALAR: the tables every part fills, and the words a part writes its maps with.

Nothing here knows a place. part_main.py (the main land) and part_wild.py (the Wild Area, the Isle, the Tundra) both begin with
`from atlas_kit import *` and call these functions; atlas_make.py reads the tables, checks them and writes the atlas.
The helpers began as a copy of ALOLA/ground/atlas_make.py. Sizes and places are in tiles of 16 px; a screen is 15 x 10."""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
KIT = os.path.join(HERE, '..', '..', '..', 'mapkit', 'sheets')
PRE = 'Galar'
MAPS, JOINS, DOORS, AT, NECKS, SHUT, LINKS, WAIT = {}, [], [], {}, [], [], [], {}
SEAMS, RIVERS, WIDENS, LETS_OUT = {}, [], [], []
BACK = {'up': 'down', 'down': 'up', 'left': 'right', 'right': 'left'}
# what a road is made of where it goes over a border: the same on both sides
DIRT, COBBLE, FLAGS, SETTS, PLANKS, SEA, SNOW, STONE, TURF, SANDY = ('brown dirt lane', 'cobbles, grey', 'flagstones', 'grey setts within a kerb', 'planks', 'water', 'trodden snow',
                                                                    'worn stone slabs', 'lawn', 'pale sand')
LETTER = {DIRT: 's', COBBLE: '#', PLANKS: 'p', SEA: 'w'}        # the letter a drawn sheet must have to make such a border
GALAR_LETTER = {DIRT: 'd', COBBLE: 'c', FLAGS: '#', SETTS: 'r', STONE: '#', SEA: 'p', TURF: '.'}        # the same for the sets of tools/galar_tiles, whose letters never change
CAVE_FLOOR = 'cave floor'
CAVE_LETTER = {CAVE_FLOOR: '.', SEA: 'u'}        # and for its caves, where p is a bridge
OUTDOOR = ('town', 'city', 'route', 'wild place', 'coast', 'cave')


def words(n):
    """GalarMineNo2_2FLoop -> GALAR_MINE_NO2_2F_LOOP, GalarRoute4 -> GALAR_ROUTE4"""
    n = re.sub(r'([a-z])([A-Z])', r'\1_\2', n)
    n = re.sub(r'([0-9])([A-Z])(?=[a-z])', r'\1_\2', n)
    return re.sub(r'([0-9]F)([A-Z])', r'\1_\2', n).upper()


def kebab(n):
    return words(n).replace('_', '-').lower()


def full(n):
    """a map's name with or without its beginning"""
    return n if n.startswith(PRE) else PRE + n


def out(name, place, kind, w, h, sheet, memo, at=None):
    """a map with a layout of its own; `at` where its upper left corner lies on the planning grid of its land"""
    name = full(name)
    assert name not in MAPS, name
    MAPS[name] = dict(name=name, place=place, kind=kind, size=[w, h], sheet=sheet, memorable=memo, shared=None)
    if at:
        AT[name] = at
    return name


def grid(a, side, b, lo, width, road=DIRT):
    """b lies on this side of a; the opening begins at the grid's own number lo (x for up and down, y for left and right)"""
    a, b = full(a), full(b)
    k = 0 if side in ('up', 'down') else 1
    x, y, p, q = AT[a], AT[b], MAPS[a]['size'], MAPS[b]['size']
    touch = {'up': y[1] + q[1] == x[1], 'down': x[1] + p[1] == y[1], 'left': y[0] + q[0] == x[0], 'right': x[0] + p[0] == y[0]}
    assert touch[side], '%s and %s do not touch' % (a, b)
    JOINS.append((a, side, b, lo - x[k], lo - y[k], width, road))


def door(a, da, b, db='mat'):
    DOORS.append((full(a), da, full(b), db))


def key(name):
    """MillTerrace -> mill_terrace: the name of its table in the kit, galar_mill_terrace.json"""
    return re.sub('(?<=[a-z0-9])(?=[A-Z])', '_', name).lower()


def drawn(name):
    """a set of ours: the sheet list a plan writes. The table in tools/mapkit/sheets says itself whether the set is for rooms"""
    with open(os.path.join(KIT, 'galar_%s.json' % key(name)), encoding='utf8') as f:
        table = json.load(f)
    assert table['set'] == 'gTileset_' + PRE + name, table['set']
    return ['hoenn', PRE + name] + (['Building'] if table.get('primary') == 'gTileset_Building' else [])


def kalos(name):
    """a set for rooms that Kalos has drawn already"""
    return ['hoenn', 'Kalos' + name, 'Building']


def seam(a, b, word):
    """What stands on the border of two maps that touch, beside their opening or where they have none. Both maps draw it, two tiles deep at least,
    so that the country reads as one. atlas_make.py asks a word for every two maps that touch and are not joined"""
    k = tuple(sorted((full(a), full(b))))
    assert k not in SEAMS, k
    SEAMS[k] = word


def river(a, b, lo, width, bar, step=None):
    """Water that runs over the border of two joined maps beside their opening: `lo` on the grid like grid(). bar: what stops a rider there. With a
    step the bar goes when it is done, and its spot on map a is choke-<step>-river; without one it stays, or none is needed and `bar` says why"""
    RIVERS.append(dict(a=full(a), b=full(b), lo=lo, width=width, bar=bar, step=step))


def widens(step, a, b, lo, width, what):
    """The opening of a - b is a neck until `step`; afterwards it is `width` wide from `lo` on (grid numbers), because fence and rope are taken in. Both
    maps draw the ground of the whole width; what stands on it until then has the area choke-<step>-...-fence on map a"""
    WIDENS.append(dict(a=full(a), b=full(b), lo=lo, width=width, what=what, step=step))


def lets_out(name, after, to, why):
    """the way back from a map is shut behind the player when the step `after` is done there: the script brings him to `to`"""
    LETS_OUT.append(dict(map=full(name), after=after, to=full(to), why=why))


def neck(step, a, b, what, more=None, width=None, again=None, leave=False):
    """A choke point. b is a map (the join between the two is the neck), a door of a, or None for a train or a lift (LINKS). `more` parts
    several necks of one step. With `again` the ground was open before: it is shut once more after the step `again` until `step` is done;
    such a spot is called again-<step>, and what it guards must have been open already. With `leave` it is shut from the side of a only: who
    stands beyond may always walk out"""
    a = full(a)
    b = full(b) if b and full(b) in MAPS else b
    NECKS.append(dict(id=step, map=a, to=b, what=what, spot='%s-%s%s' % ('again' if again else 'choke', step, '-' + more if more else ''), width=width, again=again, leave=leave))


def shut(a, b, step, by):
    """a join or door that opens with a step for another reason than a choke point: the bike on water, or the story"""
    SHUT.append((full(a), full(b) if full(b) in MAPS else b, step, by))


def link(kind, a, spot_a, b, spot_b, step, note, visit=None):
    """a train, a lift, a boat: the script's work, not a warp of the ground. b None: KANTO. visit: the map one must have walked into before the link
    goes at all, so it never opens new ground"""
    LINKS.append(dict(kind=kind, a=full(a), spotA=spot_a, b=full(b) if b else None, spotB=spot_b, opens=step, note=note, visit=full(visit) if visit else None))


# ---- what one part leaves open for the other

def wait(key, a, to, step, note, side=None, lo=None, width=None, road=None, spot=None, kind=None, far=None):
    """A way of map a into land of another part. Three forms: a join (side, lo in a's OWN numbers, width, road), a door (spot, and far, the
    name the door must have on the other side), or a link (kind, spot). The other part answers it with take(key, ...)"""
    a = full(a)
    assert key not in WAIT and a in MAPS, key
    WAIT[key] = dict(key=key, a=a, to=to, step=step, note=note, side=side, lo=lo, width=width, road=road, spot=spot, kind=kind, far=far, by=None)


def take(key, b, at=None, spot=None):
    """Answer a waiting way with your map b. For a join, b needs its square on the grid (or `at`), and must touch the waiting map there"""
    w = WAIT[key]
    b = full(b)
    assert w['by'] is None and b in MAPS, '%s: %s' % (key, 'answered twice' if w['by'] else 'no map ' + b)
    w['by'] = b
    if w['side']:
        if at:
            AT[b] = at
        grid(w['a'], w['side'], b, AT[w['a']][0 if w['side'] in ('up', 'down') else 1] + w['lo'], w['width'], w['road'])
        if w['step'] and not any(n['map'] == w['a'] and n['to'] == w['to'] for n in NECKS):
            shut(w['a'], b, w['step'], w['note'])
        for n in NECKS:
            if n['map'] == w['a'] and n['to'] == w['to']:
                n['to'] = b
    elif w['kind']:
        link(w['kind'], w['a'], w['spot'], b, spot or w['far'] or 'platform', w['step'], w['note'])
    else:
        door(w['a'], w['spot'], b, w['far'])


# ---- rooms that several buildings share: one layout, one plan, several maps

COMMON = {}                  # LAYOUT: (w, h, kind, sheet, what it is remembered for); a part adds its own


def room(name, place, layout, memo=None, look=None):
    """a map that uses one of the shared rooms. look: the same plan on a set of its own, e.g. the leader's colours; it is a layout of its own then"""
    name = full(name)
    assert name not in MAPS, name
    w, h, kind, sheet, m = COMMON[layout]
    MAPS[name] = dict(name=name, place=place, kind=kind, size=[w, h], sheet=look or sheet, memorable=memo or m, shared=layout, look=(look[1] if isinstance(look, list) else look.split(':')[1]) if look else '')
    return name


def shared(town, place, rname, layout, memo=None):
    n = room('%s_%s' % (full(town), rname), place, layout, memo)
    door(town, kebab(rname) + '-door', n)
    return n


def own(town, place, rname, kind, w, h, sheet, memo):
    """a room of its own behind a door of a map"""
    n = '%s_%s' % (full(town), rname)
    out(n, place, kind, w, h, sheet, memo)
    door(town, kebab(rname) + '-door', n)
    return n


def center(town, place, rname='PokemonCenter', memo=None):
    return shared(town, place, rname, 'CENTER', memo)


def up(house, place, rname, layout, memo, look=None):
    """the room upstairs of a house that has a stair"""
    n = room('%s_%s' % (full(house), rname), place, layout, memo, look)
    door(house, 'stairs', n, 'stairs')
    return n


CLOSED = []                  # a door that shuts for good: dict(map, to, after, what)


def closing(after, a, b, what):
    """the way a - b (b a map or a door of a) is shut for good once the step `after` is done"""
    CLOSED.append(dict(map=full(a), to=full(b) if full(b) in MAPS else b, after=after, what=what))


def move(name, at):
    """Lay a map elsewhere on the grid. Only for a map that no join holds yet: MEETUP SPOT and the lower town of MOTOSTOKE wait like that"""
    name = full(name)
    assert not any(name in (j[0], j[2]) for j in JOINS), name + ' is joined already'
    AT[name] = at


def stadium(front, town, place, colour, badge, giant, first, last, goodbye):
    """The three rooms that every gym has alike, round a mission of its own (maps first ... last, drawn by the part). The challenger goes lobby,
    changing room, mission, pitch, and leaves the pitch by the side tunnel into the lobby, whatever the hour; once the badge is won the mission is
    taken down for good, and when the giants come that side door lets people in as well. `front` is the map with the stadium's great door.
    first None: a gym whose lobby or mission is elsewhere"""
    n = town + 'Stadium'
    own_ = '' if town == 'Turffield' else 'Stow' if town == 'StowOnSide' else town        # TURFFIELD's green is the common set
    if full(n) not in MAPS:
        room(n, place, 'STADIUM_LOBBY', look=drawn('Stadium' + own_))
    door(front, 'stadium-door', n)
    door(n, 'changing-door', room(n + '_ChangingRoom', place, 'CHANGING_ROOM', look=drawn('Stadium' + own_)))
    room(n + '_Pitch', place, 'PITCH', 'the pitch in ' + colour, look=drawn('Pitch' + own_))
    if first:
        door(n + '_ChangingRoom', 'field-door', first, 'start')
        door(last, 'finish', n + '_Pitch', 'tunnel')
        closing(badge, last, 'finish', goodbye)
    else:
        door(n + '_ChangingRoom', 'field-door', n + '_Pitch', 'tunnel')
    door(n, 'pitch-door', n + '_Pitch', 'side-tunnel')
    closing(badge, n + '_ChangingRoom', 'field-door', goodbye)
    neck(giant, n, 'pitch-door', 'stewards hold the door to the stands and the pitch until the giant of this town has its turn; from the pitch one may always walk out by it', width=1, leave=True)


ONEWAY = []                  # (map, door, map it lets you out to, why): a door that is walked one way only


def oneway(a, d, b, note):
    """the door d of a leads out to b and nobody can come in by it: a ledge above b's ground"""
    ONEWAY.append((full(a), d, full(b), note))


APART = []                   # the same four: the bit of a that the door d opens on touches the rest of a nowhere


def apart(a, d, b, note):
    APART.append((full(a), d, full(b), note))
