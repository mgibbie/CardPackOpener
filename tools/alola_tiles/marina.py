"""AlolaMarina: harbour fronts: the marina of Hau'oli, Heahea's pier, the ferry's halls of Malie and Poni, Konikoni's lighthouse."""
from alola import coast, doors, SAND, SEA
from beach import bollard, canoe, crates, ferry, ferry_hall, machine, parasol, plank_bench, SHIP, TOY
from bridges import pier, pier_joins
from build import Layer, Set
from coast import flat_slabs, FLOOR, FLOOR_COLOURS
from grounds import fence, letter, paved
from huts import HUT
from landmarks_a import lighthouse
from pieces import cut
from plants import hibiscus, palm, trees
from seaside import white_rail
from small_things import fishing_boat
from white import BLUE

QUAY = [c if c != '000000' else '7a6a58' for c in FLOOR_COLOURS]


def make(general):
    s = Set('gTileset_AlolaMarina', {'sea': SEA, 'sand': SAND, 'hut': HUT, 'toy': TOY, 'ship': SHIP, 'blue': BLUE, 'floor': QUAY}, general)
    coast(s)
    a = s.letters
    a['#'] = letter(s, 'pale slabs of a quay or a sea front', 'floor', FLOOR, paved(flat_slabs, 'ab', 'd'), joins='p=')
    s.know('paving', a['#']['blob'])
    a['q'] = letter(s, 'a quay of slabs above the sea, its wall towards the water', 'floor', FLOOR, quay, ground='sea', joins='#ps=')
    a['p'] = pier(s, 'hut', joins='bs#q')
    pier_joins(s)
    a['='] = fence(s, 'g5', white_rail, 'white rail', 'paving')
    trees(s)
    front = ('lawn', 'paving')
    s.thing('parasol red', [Layer(parasol(shade=False), 'toy')], 1, grounds=front, on=True)
    doors(s, 'ferry hall', [Layer(ferry_hall(), 'blue')], [(3, 5), (4, 5)], over=1, grounds=front)
    s.thing('ferry', [Layer(ferry(), 'ship')], 1, grounds=('sea',))
    f, twice, bare = 'ferry', (0, 1, 2, 3, 2, 3, 2, 3, 4, 5, 6, 7), [None] * 2          # the liner: the ferry's own tiles, three decks of them
    decks = [[None, (f, 0, (1, 2, 3, 4, 4, 2, 3, 4, 5, 6)), None, *bare]] + [[(f, y, twice), *bare] for y in (1, 2, 2)]
    cut(s, 'S.S. ANNE, a liner of three decks', decks + [(f, y, twice + (8, 9)) for y in (2, 3, 4)], top=1)
    s.thing('fishing boat', [Layer(fishing_boat(), 'blue')], 1, grounds=('sea',))
    s.thing('canoe', [Layer(canoe(), 'toy')], 1, grounds=('sea',))
    s.thing('vending machine', [Layer(machine(), 'toy')], 1, grounds=front, on=True)
    s.thing('crates', [Layer(crates(), 'toy')], 1, grounds=front, on=True)
    s.thing('bollard', [Layer(bollard(), 'toy')], 0, grounds=('paving',), on=True)
    s.thing('bench', [Layer(plank_bench(), 'blue')], 0, open_=((0, 0), (1, 0), (2, 0)), grounds=front, on=True, note='sat on')
    s.thing('lighthouse', [Layer(lighthouse(), 'blue')], 3, door=(1, 7), grounds=front)
    s.thing('palm', [Layer(palm(), 'g2')], 2, grounds=('lawn', 'paving', 'sand'), on=True)
    s.thing('hibiscus', [Layer(hibiscus(), 'g2')], 0, on=True)
    return s, NOTE


def quay(x, y, near):
    """slabs with a pale kerb; towards the south the wall of the quay stands in the water"""
    if not near & 4 and y > 6:
        return 'a' if y == 7 else 'b' if y == 8 else 'h' if y in (9, 15) else 'e' if y == 10 or (x + 4 * (y // 3 % 2)) % 8 == 7 or y % 3 == 0 else 'd'
    if not near & 8 and x < 3 or not near & 2 and x > 12:
        k = x if x < 8 else 15 - x
        return 'hab'[k]
    if not near & 1 and y < 3:
        return 'hab'[y]
    return flat_slabs(x, y)


NOTE = ('Harbour fronts. Letters: # pale slabs on the lawn, q slabs above the sea with the quay wall towards the south (one row of q along the water is enough, # behind it), p planks over the water, s b ~ w C as everywhere, = white rail, '
        'T island trees. The ferry lies in w, its bow to the east; the lighthouse has a door.')
