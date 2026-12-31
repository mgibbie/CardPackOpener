"""AlolaPo: Po Town behind its white wall, and the Shady House."""
from alola import coast, recolour, SAND, SEA
from build import Layer, Set
from canvas import Canvas, HOUSE
from estate import barricade, center, dead_lamp, dry_pool, ESTATE, mansion, puddle, RAIN_SEA, tag, town_wall, trash, villa, wall_gate
from grounds import depth, fence, letter
from land import rock
from plants import trees
from street import hedge
from wreck import cobbles, tipper, WRECK, WRECKS


MUD = rock('d0c09c b49c74 947a56 785e44 5e4838 48382e 302822')        # a track after weeks of rain


def stones(x, y, near):
    d, side = depth(x, y, near)
    return 'K' if d == 0 else 'b' if d < 3 and side in ('n', 'w', 'nw') else 'c' if d < 3 else 'K' if d == 3 else cobbles(x, y)


def wet_street(s):
    """what Route 17 and the town share: the cobbles, the wall with its door, paint, junk and rain on the ground"""
    a = s.letters
    a['#'] = letter(s, 'dark wet cobbles with a kerb', 'wreck', WRECKS, stones, joins='s')
    s.know('cobbles', a['#']['blob'])
    a['W'] = letter(s, 'the high white wall, two deep or more', 'estate', HOUSE, town_wall, solid=True, thin=False)
    s.know('wall', a['W']['blob'])
    s.grounds['wall'] = s.meta[a['W']['blob'][7] - 512][:4]           # paint goes on its face
    a['h'] = fence(s, 'g2', hedge, 'clipped hedge')
    on = ('lawn', 'cobbles')
    s.thing('door in the wall', [Layer(wall_gate(), 'estate')], 2, door=(2, 3))
    gate = s.things['door in the wall']['ids']
    s.things['door in the wall, open'] = {'ids': [[r[0], *(r[1:3] if y == 0 else (None, None)), r[3]] for y, r in enumerate(gate)], 'solid': [[1, 0, 0, 1]] * 4}
    for k, name in enumerate(('paint: skull', 'paint: wave', 'paint: words')):
        s.thing(name, [Layer(tag(k), 'estate')], 0, grounds=('wall',))
    s.thing('broken lamp', [Layer(dead_lamp(), 'wreck')], 2, grounds=on)
    s.thing('barricade', [Layer(barricade(), 'wreck')], 0, grounds=('cobbles', 'lawn'))
    s.thing('rubbish', [Layer(trash(), 'wreck')], 0, grounds=on)
    s.thing('fallen bin', [Layer(trash(1), 'wreck')], 0, grounds=on)
    s.thing('puddle', [Layer(puddle(), 'wreck')], 0, grounds=('cobbles', 'lawn'), open_=((0, 0), (1, 0)), behaviour={(0, 0): 0x16, (1, 0): 0x16})


def below():
    """the broad white rail of the balcony and the storey under it, the lintels of its windows at the edge; four wide and two high, laid side by side"""
    c = Canvas(64, 32).rect(0, 0, 63, 31, 'W')
    c.h_line(0, 63, 0, 'K').rect(0, 1, 63, 2, '*').rect(0, 3, 63, 9, 'w').h_line(0, 63, 10, 'v').h_line(0, 63, 11, 'K').rect(0, 12, 63, 13, 'V').rect(0, 14, 63, 15, 'v')
    for x in (0, 32):                                         # posts of the rail
        c.box(x + 11, 1, x + 20, 13, 'K', 'w').h_line(x + 12, x + 19, 2, '*').v_line(x + 19, 3, 12, 'v')
    return c.rect(18, 21, 45, 23, 'q').h_line(18, 45, 20, 'K').h_line(18, 45, 24, 'K').box(21, 24, 42, 31, 'K', 'G').rect(23, 25, 26, 31, 'g').v_line(31, 24, 31, 'K').v_line(32, 24, 31, 'K')


def pieced(s, name, rows, door=None, solid=1):
    """a stamp put together of tiles other stamps have: each a (stamp, row, column)"""
    ids = [[s.things[n]['ids'][y][x] for n, y, x in r] for r in rows]
    s.things[name] = {'ids': ids, 'solid': [[0 if door == [x, y] else solid for x in range(len(r))] for y, r in enumerate(rows)], **({'door': door} if door else {})}


def balcony(s):
    """the upper floor of the Shady House as it is seen from its balcony, and the villas with their doors nailed shut"""
    m, k, w = 'Shady House', 'villa with a skull', 'wrecked villa'
    wall = [(k, 2, 1), (k, 3, 3), (k, 3, 3), (m, 8, 9)]
    window = [(k, 2, 1), (m, 6, 1), (m, 7, 10), (m, 8, 10)]
    west = [window, wall, *([(k, 2, 1), (k, 3, x), (k, 4, x), (k, 5, x)] for x in (2, 3)), [(k, 2, 1), (w, 3, 2), (k, 4, 4), (k, 5, 4)], [(k, 2, 1), (k, 3, 3), (w, 4, 3), (w, 5, 3)], wall, window, wall, window]
    pieced(s, 'front of the upper floor, west', list(zip(*west)), [4, 3])
    pieced(s, 'front of the upper floor, east', [[(k, 2, 1)] * 10] + [[(m, y, x) for x in range(1, 10)] + [(m, max(y, 7), 10) if y > 6 else (m, 6, 1)] for y in (6, 7, 8)], [4, 3])
    for n in (k, w):
        s.things[n + ', shut'] = {**s.things[n], 'solid': [[0] * 6] * 2 + [[1] * 6] * 4}
        s.things[n + ', shut'].pop('door', None)
    tile, last = s.letters['Q']['blob'][4], s.letters['Q']['blob'][7]
    s.things['tiled deck'] = {'ids': [[tile], [last]], 'solid': [[0], [0]]}
    s.things['edge of the deck'] = {'ids': [[last]], 'solid': [[0]]}
    s.thing('rail and the storey below', [Layer(below(), 'estate')], 0)


def make(general):
    s = Set('gTileset_AlolaPo', {'sea': SEA, 'sand': SAND, 'estate': ESTATE, 'wreck': WRECK, 'mud': MUD}, general)
    coast(s, rock=False, surf=False)
    s.colours['sea'] = RAIN_SEA
    recolour(s, 'd', {3: 'mud'})
    wet_street(s)
    trees(s)
    s.letters['Q'] = letter(s, 'a drained swimming pool', 'wreck', WRECKS, dry_pool, solid=True, thin=False)
    s.thing('Shady House', [Layer(mansion(), 'estate')], 3, door=(5, 8))
    s.thing('wrecked villa', [Layer(villa(), 'estate')], 2, door=(2, 5))
    s.thing('villa with a skull', [Layer(villa(1), 'estate')], 2, door=(4, 5))
    s.thing('wrecked Center', [Layer(center(), 'estate')], 2, door=(2, 4))
    s.thing('yellow truck', [Layer(tipper(), 'wreck')], 1, grounds=('cobbles', 'lawn'))
    balcony(s)
    return s, NOTE


NOTE = ('Po Town, always rain. Letters: # dark wet cobbles, W the high white wall (two deep or more; three where it runs along the top), h clipped hedge (leave one tile out for a hole), Q drained pool (solid), s b ~ w; T island trees; , belongs to Hoenn. '
        'Paint is laid over the lowest row of W. The door in the wall is four wide: end the W at both its sides.')
