"""What every set of Alola shares: its sea, its sand, its rock, and the way Hoenn's own ground is shown in those colours.

Hoenn's pieces are kept and only shown in another palette, so the joins of road, beach, sea and rock are the kit's own. A palette
that stands in for one of General's keeps its order; the numbers General leaves free hold colours of our own.
"""
import gamedata
import sheets
from build import Layer
from canvas import Canvas
from grounds import ALL, BLOB, INNER, cut_corner, depth, tile

LAWN_COLOUR = '73c5a4'
# in place of General's palette 4: 14 and 13 the open sea, 6 and 11 the shallows, 8 to 10 the shade of a bank
SEA = ['ffffff', 'dcf8f4', 'a6ece2', '5accc6', '39aeb4', '7adfd6', '247a9c', '2f86c8', '2a6aa8', '255688', 'c9f8ee', 'a2dcf2', '6cc0ee', '459fe0', LAWN_COLOUR]
# in place of General's palette 5: 11 to 14 the sand; 1 to 3 the surf and wet sand, 4 to 10 for things on the beach
SAND = ['ffffff', 'dcf8f4', 'cfa878', '6b4a3a', 'a3734a', 'd8a468', 'f08c84', 'd04c58', '5accc6', '459fe0', 'fff4d6', 'f8e2b4', 'e9c98e', 'c79a62', LAWN_COLOUR]
FOAM = {' ': 0, '*': 1, 'a': 2, 'q': 3, 'K': 4, 'T': 5, 't': 6, 'p': 7, 'r': 8, 'c': 9, 'B': 10, 'l': 11, 's': 12, 'S': 13, 'd': 14}
SKIP = ('level', 'solid', 'on', 'strict', 'stands', 'also')


def shown(s, i, swap):
    """General's metatile i with its palettes swapped: {General's number: the name of one of our banks}"""
    words = _metas()['metatiles'][i]
    new = [t & 0xFFF | s.banks[swap[t >> 12]] << 12 if t & 0x3FF and t >> 12 in swap else t for t in words]
    return i if new == words else s.metatile(new[:4], new[4:], _metas()['attributes'][i])


def _metas():
    return gamedata.read('tilesets/emerald_primary_general_metatiles.json')


def general():
    return sheets.tables()[('emerald', gamedata.GENERAL)]


def recolour(s, letters, swap, without=()):
    """the rules of General's letters as they are, their tiles shown in our banks. `without`: letters a rule need not end against"""
    def walk(v, key=None):
        if key in SKIP or isinstance(v, (bool, str)):
            return v
        if isinstance(v, int):
            return shown(s, v, swap)
        if isinstance(v, list):
            return [walk(x) for x in v]
        return {k: walk(x, k) for k, x in v.items() if k != 'also' and not (key == 'against' and k in without)}
    for c in letters:
        s.letters[c] = walk(general()['letters'][c])


def recolour_things(s, names, swap):
    """General's small things in our banks, under their own names"""
    for name in names:
        t = {k: v for k, v in general()['things'][name].items() if k not in ('about', 'seen')}
        t['ids'] = [[None if i is None else shown(s, i, swap) for i in row] for row in t['ids']]
        s.things[name] = t


def sea_rock(s):
    """the letter o: General's rock out in the sea, whose square is of Hoenn's blue; ours stands in our own open water"""
    words = _metas()['metatiles'][404]
    s.letters['o'] = {k: v for k, v in general()['letters']['o'].items() if k not in ('also', 'stands')}
    s.letters['o'].update(name='rock in the open sea', fill=[s.metatile(s.grounds['sea'], words[4:], _metas()['attributes'][404])], stands={})


def surf_edge(x, y, near):
    """the rim of the beach towards the water: sand, a dark wet line, foam"""
    if cut_corner(x, y, near, 4):
        return None
    d, side = depth(x, y, near)
    wave = (0, 0, 1, 1, 2, 2, 1, 1)[((x if side in 'ns' else y) + (3 if side in 'se' else 0)) % 8] if len(side) == 1 else 1
    d -= wave
    if d < 0:
        return None
    return '*' if d < 2 else 'a' if d == 2 else 'q' if d < 5 else 'S' if d == 5 else None if near == ALL else 's'


def coast(s, rock=True, surf=True, beach='sand'):
    """sea `w`, shallows `~`, beach `b`, sandy road `s` in Alola's colours; rock against the sea too; `beach`: the bank its sand is in"""
    swap = {4: 'sea', 5: 'sand'}
    recolour(s, 's', swap)
    recolour(s, 'w', swap)
    recolour(s, '~', swap)
    corner = s.letters['~']['inner']                   # General's sheet has them the wrong way round
    s.letters['~']['inner'] = {'tl': corner['br'], 'tr': corner['bl'], 'bl': corner['tr'], 'br': corner['tl']}
    recolour(s, 'b', {4: 'sea', 5: beach})
    if surf:
        rule = s.letters['b']
        for c, water in (('w', s.letters['w']['fill'][0]), ('~', s.letters['~']['blob'][4])):
            ground = s.meta[water - 512][:4]
            one = lambda near: s.cell([Layer(whole(near), beach)], 0, 0, ground, False, 0x21)
            blob = [one(n) for row in BLOB for n in row]
            blob[4] = rule['against'][c]['blob'][4]
            rule['against'][c] = {'blob': blob, 'inner': {k: one(v) for k, v in INNER.items()}}
    if rock:
        recolour(s, 'C', swap)
    s.know('sand', s.letters['b']['blob'])
    s.know('road', s.letters['s']['blob'])
    s.grounds['sea'] = s.meta[s.letters['w']['fill'][0] - 512][:4]
    s.grounds['shallow'] = s.meta[s.letters['~']['blob'][4] - 512][:4]


SPECKS = {(3, 2): 'l', (4, 2): 'l', (11, 5): 'S', (12, 5): 'S', (6, 10): 'l', (13, 12): 'l', (14, 12): 'l', (2, 13): 'S'}


def whole(near):
    c = tile(near, surf_edge, FOAM)
    for (x, y), v in SPECKS.items():
        if c.get(x, y) == 12:
            c.dot(x, y, v)
    return c


def doors(s, name, layers, cells, **how):
    """a thing with several doors: the first is the one a plan sees, all of them open"""
    s.thing(name, layers, door=cells[0], **how)
    for key in [k for k in s.things if k == name or k.startswith(name + ' on ')]:
        t, ground = s.things[key], key[len(name) + 4:] or how.get('grounds', ('lawn',))[0]
        for x, y in cells[1:]:
            t['ids'][y][x] = s.cell(layers, x, y, s.ground_at(ground, x, None), False, 0x69)
        t['doors'] = [list(d) for d in cells]
        t.pop('door', None)
    return s
