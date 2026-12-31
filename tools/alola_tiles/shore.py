"""AlolaShore: beaches, bays and piers of Melemele and Akala: Big Wave Beach, Kala'e Bay, Hano and Heahea Beach, Route 9, the southern sea.
The beaches of Ula'ula and Poni and the rest of the sea have a set of their own, strand.py."""
from alola import coast, recolour_things, SAND, SEA, sea_rock
from beach import boards, breakers, canoe, counter, guard_tower, lounger, parasol, STRIPES, tent, TOY
from bridges import pier, pier_joins
from build import Layer, Set
from grounds import fence
from huts import HUT, hut
from isle import rail_fence
from plants import hibiscus, palm, trees
from white import BLUE
from wreck import police_box


def make(general):
    s = Set('gTileset_AlolaShore', {'sea': SEA, 'sand': SAND, 'hut': HUT, 'toy': TOY, 'blue': BLUE}, general)
    coast(s)
    recolour_things(s, ['boulder on sand'], {5: 'sand'})
    a = s.letters
    a['p'] = pier(s, 'hut', joins='bs')
    breakers(s)
    pier_joins(s)
    a['x'] = fence(s, 'hut', rail_fence, 'wooden fence')
    trees(s)
    beach, front = ('sand',), ('lawn', 'sand')
    for name, pair in STRIPES.items():
        s.thing('parasol ' + name, [Layer(parasol(pair), 'toy')], 1, grounds=beach, on=True)
    s.thing('lounger blue', [Layer(lounger(), 'toy')], 1, grounds=beach, on=True)
    s.thing('lounger pink', [Layer(lounger('p*'), 'toy')], 1, grounds=beach, on=True)
    s.thing('surfboards', [Layer(boards(), 'toy')], 1, grounds=beach, on=True)
    s.thing('tent orange', [Layer(tent(), 'toy')], 1, grounds=beach, on=True)
    s.thing('tent green', [Layer(tent('t*'), 'toy')], 1, grounds=beach, on=True)
    s.thing('guard tower', [Layer(guard_tower(), 'toy')], 2, grounds=beach, on=True)
    s.thing('drinks stand', [Layer(counter(), 'hut')], 1, grounds=beach)
    s.thing('board stand', [Layer(counter('board'), 'hut')], 1, grounds=front)
    s.thing('beach hut', [Layer(hut(), 'hut')], 1, door=(2, 4), grounds=('lawn', 'sand'))
    s.thing('canoe', [Layer(canoe(), 'toy')], 1, grounds=('sea',))
    s.thing('canoe ashore', [Layer(canoe(True), 'toy')], 1, grounds=beach)
    s.thing('palm', [Layer(palm(), 'g2')], 2, grounds=('lawn', 'sand'), on=True)
    s.thing('palm leaning', [Layer(palm(-5), 'g2')], 2, grounds=('sand',), on=True)
    s.thing('hibiscus', [Layer(hibiscus(), 'g2')], 0, grounds=('lawn', 'sand'), on=True)
    recolour_things(s, ('sea rocks',), {4: 'sea', 5: 'sand'})
    s.thing('police box', [Layer(police_box(), 'blue')], 1, door=(1, 3), grounds=front)
    sea_rock(s)
    return s, NOTE


NOTE = ('Beaches. Letters: s sandy road, b beach, ~ shallows, v a breaker (a row of it one or two tiles off the beach), w sea, C rock, p planks over the water (a pier, one wide or more; it joins beach and road), '
        'x wooden fence, T island trees.')
