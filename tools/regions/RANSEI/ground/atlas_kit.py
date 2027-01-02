"""The common tools of the atlas of RANSEI: the tables every part fills, and the words a part writes its maps with.

Nothing here knows a place. Every part_<n>_*.py begins with `from atlas_kit import *` and calls these functions; atlas_make.py reads the tables, checks them and writes the atlas.
Grown from GALAR/ground/atlas_kit.py. Sizes and places are in tiles of 16 px; a screen is 15 x 10. All outdoor maps lie on ONE grid."""
import json
import os
import re

PRE = 'Ransei'
SHEETS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'mapkit', 'sheets')
LATER = []
MAPS, JOINS, DOORS, AT, NECKS, SHUT, LINKS, WAIT = {}, [], [], {}, [], [], [], {}
SEAMS, RIVERS, CLIMBS, COMMON, BATCHES, SETS = {}, [], [], {}, [], {}
BACK = {'up': 'down', 'down': 'up', 'left': 'right', 'right': 'left'}
# what a road is made of where it goes over a border: the same word on both sides
EARTH, GRASS, SAND, ROCK, PLANKS, MUD = 'trodden earth', 'grass', 'pale sand', 'cream rock', 'logs and planks', 'firm mud'
HEATH, STAIR, WATER, SNOW, STONE = 'red heath earth', 'wooden steps', 'water', 'trodden snow', 'worn stone slabs'
WHITE, ICE, LEDGE = 'white stone stairs', 'steps cut in ice', 'ledges one jumps down'
NARROW = (PLANKS, STAIR, WHITE, ICE, LEDGE)   # a road one may lay narrow though no choke stands there
OUTDOOR = ('village', 'field', 'roof')        # `roof`: under the sky, but joined to nothing
# the step after which a ride opens what it opens
RIDES = {'water': 'fontaine', 'dark': 'violight', 'rocks': 'terrera', 'boulder': 'pugilis', 'cliff': 'cragspur', 'sea': 'viperia', 'legend': 'tower'}
# the two halves of the roads a choke cuts through, as ../chokes.json calls them


def words(n):
    """RanseiGalaxyHall_1F -> RANSEI_GALAXY_HALL_1F"""
    n = re.sub(r'([a-z])([A-Z0-9])', r'\1_\2', n)
    return re.sub(r'_+', '_', n).upper()


def kebab(n):
    return words(n).replace('_', '-').lower()


def full(n):
    """a map's name with or without its beginning"""
    return n if n.startswith(PRE) else PRE + n


def short(n):
    return n[len(PRE):] if n.startswith(PRE) else n


def drawn(name):
    """A set of tools/ransei_tiles by its name (`Fieldlands`, `HallRoof`): the sheet list a plan writes. Its table in tools/mapkit/sheets, which the drawing
    of the set writes, says what is in it and whether it is for rooms"""
    f = os.path.join(SHEETS, words(PRE + name).lower() + '.json')
    if not os.path.exists(f):                     # a wish: the maps on it can be planned, not laid
        SETS.setdefault(name, dict(notes='NOT DRAWN YET', letters={}, things={}, wish=True))
        return ['hoenn', PRE + name] + (['Building'] if name.startswith('In') else [])
    if name not in SETS:
        with open(f, encoding='utf8') as h:
            SETS[name] = json.load(h)
        assert SETS[name]['set'] == 'gTileset_' + PRE + name, SETS[name]['set']
    return ['hoenn', PRE + name] + (['Building'] if SETS[name].get('primary') == 'gTileset_Building' else [])


def out(name, place, kind, w, h, sheet, memo, at=None, shape=None, places=()):
    """A map with a layout of its own. at: its upper left corner on the grid. shape: the outline of the ground one walks on, no two alike.
    sheet: the set it is drawn with, by the name tools/ransei_tiles gives it. places: the names in tools/regions/RANSEI/chokes.json that lie on this map (one or several)"""
    name = full(name)
    assert name not in MAPS, name
    MAPS[name] = dict(name=name, place=place, kind=kind, size=[w, h], sheet=drawn(sheet), memorable=memo, shape=shape, places=list(places), shared=None)
    if at:
        AT[name] = tuple(at)
    return name


def grid(a, side, b, lo, width, road=GRASS):
    """b lies on this side of a; the opening begins at the grid's own number lo (x for up and down, y for left and right)"""
    a, b = full(a), full(b)
    k = 0 if side in ('up', 'down') else 1
    x, y, p, q = AT[a], AT[b], MAPS[a]['size'], MAPS[b]['size']
    touch = {'up': y[1] + q[1] == x[1], 'down': x[1] + p[1] == y[1], 'left': y[0] + q[0] == x[0], 'right': x[0] + p[0] == y[0]}
    assert touch[side], '%s and %s do not touch' % (a, b)
    JOINS.append((a, side, b, lo - x[k], lo - y[k], width, road))


SPREAD = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'spread.json'), encoding='utf8'))


def sp(place, dx=0, dy=0):
    """where a place lies, from spread.py (roads twice as long as elsewhere); dx, dy: a later map of the same road"""
    return SPREAD[place][0] + dx, SPREAD[place][1] + dy


def meet(a, side, b, lo, width, road=GRASS):
    """grid() with the opening counted from a's own corner"""
    grid(a, side, b, AT[full(a)][0 if side in ('up', 'down') else 1] + lo, width, road)


def door(a, da, b, db='mat'):
    DOORS.append((full(a), da, full(b), db))


def seam(a, b, word):
    """What stands on the border of two maps that touch without a join. Both maps draw it, two tiles deep at least, so that the land reads as one"""
    k = tuple(sorted((full(a), full(b))))
    assert k not in SEAMS, k
    SEAMS[k] = word


def river(a, b, lo, width, bar=None, step=None):
    """Water that runs over the border of two maps that touch, beside their opening or without one: `lo` on the grid as in grid(). bar: what stops a
    rider there; None only where the two are open to each other before anybody rides. With a step the bar goes when it is done: spot
    choke-<step>-river on map a. With a bar and no step nobody ever swims there (`never` in the files): no tile one can swim on may touch that border"""
    RIVERS.append(dict(a=full(a), b=full(b), lo=lo, width=width, bar=bar, step=step))


def neck(step, a, b, what, more=None, width=None):
    """A choke point: tiles named choke-<step>[-more] on map a. b is a map (their join is the neck), a door of a, or a key of WAIT.
    more: parts several necks of one step"""
    b = full(b) if full(b) in MAPS else b
    NECKS.append(dict(id=step, map=full(a), to=b, what=what, spot='choke-%s%s' % (step, '-' + more if more else ''), width=width))


def shut(a, b, kind, by):
    """A join, door or waiting way that a RIDE opens: kind water, cliff or flight. What the story shuts is always a neck(), never this"""
    SHUT.append((full(a), full(b) if full(b) in MAPS else b, RIDES[kind], kind, by))


def climb(a, b, name, by):
    """A join that is a rough cliff until ROCK CLIMB. The face with its hand-holds stands wholly on map a (the engine sets you down on the same map);
    the border behind it is plain ground. Spots climb-<name>-foot (on the side of a's own ground) and climb-<name>-top (on the side of the border),
    whichever of the two is higher"""
    CLIMBS.append(dict(map=full(a), to=full(b), foot='climb-%s-foot' % name, top='climb-%s-top' % name))
    shut(a, b, 'cliff', by)


def face(a, name, by):
    """a rough face inside one map, between its ground and a shelf of it that one reaches in no other way: climb-<name>-foot and climb-<name>-top"""
    CLIMBS.append(dict(map=full(a), to=full(a), foot='climb-%s-foot' % name, top='climb-%s-top' % name, by=by))


def link(kind, a, spot_a, b, spot_b, step, note):
    """a boat or a stair of light: the script's work, not a warp of the ground. b None: KANTO"""
    LINKS.append(dict(kind=kind, a=full(a), spotA=spot_a, b=full(b) if b else None, spotB=spot_b, opens=step, note=note))


# ---- what one part leaves open for the other

def wait(key, a, to, step, side, lo, width, road, note, water=None):
    """An opening of map a into land of another part: side, and lo in a's OWN numbers. `to` is the place of chokes.json that lies beyond, step the
    one that opens it. water: (lo, width, bar) of a river beside it that opens with the same step. The other part answers with take()"""
    a = full(a)
    assert key not in WAIT and a in MAPS, key
    WAIT[key] = dict(key=key, a=a, to=to, step=step, side=side, lo=lo, width=width, road=road, note=note, water=water, by=None)


def take(key, b, at=None):
    """Answer a waiting way with your map b. b needs its place on the grid (its own `at`, or this one) and must touch the waiting map there"""
    w, b = WAIT[key], full(b)
    assert b in MAPS, 'no map ' + b
    assert w['by'] is None, key + ' is answered twice'
    w['by'] = b
    if at:
        AT[b] = tuple(at)
    base = AT[w['a']][0 if w['side'] in ('up', 'down') else 1]
    grid(w['a'], w['side'], b, base + w['lo'], w['width'], w['road'])
    for n in NECKS:
        if n['to'] == key:
            n['to'] = b
    SHUT[:] = [(x[0], b) + tuple(x[2:]) if x[1] == key else x for x in SHUT]
    for c in CLIMBS:
        if c['to'] in (key, full(key)):
            c['to'] = b
    if w['water']:
        river(w['a'], b, base + w['water'][0], w['water'][1], w['water'][2], w['step'])


def later(a, to, step, note):
    """A road of the story from map a to the place `to` that no border carries: a ship, whose captain says no until the step is done"""
    LATER.append(dict(a=full(a), to=to, step=step, note=note))


# ---- rooms

def common(layout, w, h, kind, sheet, memo):
    """a room several houses share: one layout, one plan, several maps"""
    COMMON[layout] = (w, h, kind, sheet, memo)


def shared(town, place, rname, layout, memo=None):
    """a map that uses one of the shared rooms, behind a door of `town`"""
    w, h, kind, sheet, m = COMMON[layout]
    name = out('%s_%s' % (full(town), rname), place, kind, w, h, sheet, memo or m)
    MAPS[name]['shared'] = layout
    door(town, kebab(rname) + '-door', name)
    return name


def own(town, place, rname, kind, w, h, sheet, memo, places=(), da=None, name=None):
    """a room with a plan of its own behind a door of a map. da: that door's name; name: when the room is not called <Town>_<Room>"""
    n = out(name or '%s_%s' % (full(town), rname), place, kind, w, h, sheet, memo, places=places)
    door(town, da or kebab(rname) + '-door', n)
    return n


def castle(town, place, court, field, lord, size=(24, 20), sheet=None, step=None, yard=None):
    """the four maps of a castle, one behind the other: gate hall, court, battlefield, the lord's room. court, field, lord: what one remembers of each.
    The court and the battlefield stand on one set, `<Town>Field`: the town's own has no room for the walls (`yard`: another set for the court)"""
    c = town + 'Castle'
    own(town, place, 'Hall', 'hall', 15, 14, 'In' + town, 'a gate hall with the colours of %s hung from its beams, a statue at either hand' % town.upper(), da='castle-door', name=c + '_Hall')
    out(c + '_Court', place, 'roof', 30, 24, yard or (sheet or town) + 'Field', court[0], shape=court[1])
    door(c + '_Hall', 'court-door', c + '_Court', 'hall-door')
    out(c + '_Field', place, 'roof', *size, (sheet or town) + 'Field', field[0], shape=field[1])
    door(c + '_Court', 'field-door', c + '_Field', 'way-in')
    out(c + '_Lord', place, 'hall', 15, 12, 'In' + town, lord)
    door(c + '_Field', 'lord-door', c + '_Lord')


def batch(key, title, *maps):
    """one sitting's work, in story order"""
    BATCHES.append(dict(id=key, title=title, maps=[full(m) for m in maps]))
