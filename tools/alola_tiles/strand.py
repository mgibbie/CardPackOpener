"""AlolaStrand: the beaches of Ula'ula and Poni: Secluded Shore, Ula'ula Beach and Poni Beach with its score board,
and two sheets of Melemele's sea, for which AlolaShore has no room."""
from alola import coast, recolour_things, SAND, SEA
from beach import boards, breakers, canoe, counter, guard_tower, lounger, parasol, STRIPES, tent, TOY
from bridges import pier, pier_joins
from build import Layer, Set
from huts import HUT, hut
from joins import calm
from plants import hibiscus, palm, trees
from wanted import score_board


def make(general):
    s = Set('gTileset_AlolaStrand', {'sea': SEA, 'sand': SAND, 'hut': HUT, 'toy': TOY}, general)
    coast(s)
    recolour_things(s, ['boulder on sand'], {5: 'sand'})
    s.letters['p'] = pier(s, 'hut', joins='bs')
    breakers(s)
    pier_joins(s)
    trees(s)
    beach, front = ('sand',), ('lawn', 'sand')
    for name in ('red', 'yellow', 'blue'):
        s.thing('parasol ' + name, [Layer(parasol(STRIPES[name]), 'toy')], 1, grounds=beach, on=True)
    s.thing('lounger blue', [Layer(lounger(), 'toy')], 1, grounds=beach, on=True)
    s.thing('lounger pink', [Layer(lounger('p*'), 'toy')], 1, grounds=beach, on=True)
    s.thing('surfboards', [Layer(boards(), 'toy')], 1, grounds=beach, on=True)
    s.thing('tent orange', [Layer(tent(), 'toy')], 1, grounds=beach, on=True)
    s.thing('guard tower', [Layer(guard_tower(), 'toy')], 2, grounds=beach, on=True)
    s.thing('score board', [Layer(score_board(), 'hut')], 1, grounds=beach)
    s.thing('board stand', [Layer(counter('board'), 'hut')], 1, grounds=front)
    s.thing('beach hut', [Layer(hut(), 'hut')], 1, door=(2, 4), grounds=front)
    s.thing('canoe', [Layer(canoe(), 'toy')], 1, grounds=('sea',))
    s.thing('canoe ashore', [Layer(canoe(True), 'toy')], 1, grounds=beach)
    s.thing('palm', [Layer(palm(), 'g2')], 2, grounds=front, on=True)
    s.thing('palm leaning', [Layer(palm(-5), 'g2')], 2, grounds=beach, on=True)
    s.thing('hibiscus', [Layer(hibiscus(), 'g2')], 0, grounds=front, on=True)
    recolour_things(s, ('sea rocks',), {4: 'sea', 5: 'sand'})
    calm(s, 'C', 'g3')
    return s, NOTE


NOTE = ('Beaches of Ula\'ula and Poni. Letters: s sandy road, b beach, ~ shallows, v a breaker (a row of it one or two tiles off the beach), w sea, C rock, p planks over the water (a pier, one wide or more; it joins beach and road), '
        'T island trees. The score board stands on sand.')
