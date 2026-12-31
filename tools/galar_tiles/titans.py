"""GalarTitans: inside the four temples of the CROWN TUNDRA: ROCK PEAK, IRON, ICEBERG and SPLIT-DECISION RUINS. The GREAT DEN: giantpit.py."""
from build import Layer, Set
from canvas import Canvas
from galar_fit import fitted
from galar_idol import BANKS, breath, COLOUR, crack, CREST, doormat, fallen_bricks, flags, FROST, idol, pillar, plate, Q, rime, STONE, S, shine, top, wall
from grounds import letter


def make(general):
    s = Set('gTileset_GalarTitans', {'stone': STONE, 'frost': FROST, **BANKS}, general)
    a = s.letters
    ids = [s.ground_tile([Layer(flags(k), 'stone')], 0, None) for k in (0, 1, 4, 5)]
    a['.'] = {'name': 'worn slabs', 'fill': [ids[k] for k in (0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0)]}
    s.grounds['slabs'] = s.grounds['lawn'] = s.meta[ids[0] - 512][:4]
    a['W'] = letter(s, 'the brick wall, four rows high', 'stone', S, wall, 0, None, solid=True)
    a['M'] = letter(s, 'the mass of the wall from above, round the room', 'stone', S, top, 0, None, solid=True)
    a['i'] = letter(s, 'a skin of ice on the floor, walked on', 'frost', Q, rime, 0, 'slabs')
    s.grounds['ice'] = s.meta[a['i']['blob'][4] - 512][:4]
    s.table = {'border': [[a['M']['blob'][4]] * 2] * 2}
    blob = lambda c, k: s.meta[a[c]['blob'][k] - 512][:4]
    s.grounds.update({'crown': blob('W', 1), 'mid': blob('W', 4), 'foot': blob('W', 7), 'roof': blob('M', 7)})
    rows = ('roof', 'crown', 'mid', 'mid', 'foot', 'slabs')
    for kind, bank in COLOUR.items():
        for lit in (False, True):
            fitted(s, 'idol, %s%s' % (bank, ', awake' if lit else ''), [(idol(kind, CREST[kind], lit), bank)], lambda x, y: rows[y], note='first row on the roof M, four rows on the wall W, its step on the floor')
    fitted(s, 'pillar', [(pillar(), 'stone')], lambda x, y: rows[y + 2], note='three rows on the wall, its foot on the floor')
    fitted(s, 'cracked wall', [(crack(), 'stone')], lambda x, y: 'mid', note='on the two middle rows of the wall')
    s.thing('fallen bricks', [Layer(fallen_bricks(), 'stone')], 0, grounds=('slabs',), on=True)
    for n, tag in ((1, 'plate'), (2, 'great plate')):
        cells = {(x, y) for x in range(n) for y in range(n)}
        s.thing(tag, [Layer(plate(n), 'stone')], 0, open_=cells, grounds=('slabs',), on=True, note='stepped on; dark')
        for bank in BANKS:
            s.thing('%s, %s' % (tag, bank), [Layer(plate(n, True), bank)], 0, open_=cells, grounds=('slabs',), on=True, note='the same alight')
    for bank in BANKS:
        s.thing('shine, ' + bank, [Layer(shine(), bank)], 0, open_={(x, y) for x in range(6) for y in range(2)}, grounds=('slabs',), on=True, note='on the floor right before an idol that is awake')
    s.thing('breath', [Layer(breath(), 'frost')], 2, grounds=('slabs', 'ice'), on=True, note='hangs over the player')
    for name, k in (('cracked slab', 2), ('mossy slab', 3)):
        s.things[name] = {'ids': [[ids[k]]], 'solid': [[0]], 'over': [[0]], 'on': 1}
    fitted(s, 'mat', [(doormat(), 'stone')], lambda x, y: 'slabs', walk={(0, 0), (1, 0)}, behaviour={(0, 0): 0x65, (1, 0): 0x65}, note='the way out, in the last row')
    s.things['mat'].update({'doors': [[0, 0], [1, 0]], 'elevation': [[0, 0]]})
    s.things = {k: v for k, v in s.things.items() if ' on slabs' not in k}
    return s, 'The temples of the titans. From N to S: M, W (exactly four rows), . the floor, M. The idol in the middle of the N wall; the plates lie in the pattern of its eyes.'
