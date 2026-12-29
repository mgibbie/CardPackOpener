"""KalosIsland: Shalour, and the tower on its tidal island."""
from build import Layer, Set
from city_houses import gate_house
from city import gym
from coast import CREST, FLOOR_COLOURS, SEA, shore
from grounds import gravel, gravel_colours
from houses import BALL, cottage, shop
from seaside import bluff_house, sea_tower
from street import FLOWER_COLOURS
from town import pictures, props


def make(general):
    s = Set('gTileset_KalosIsland', {'crest': CREST, 'sea': SEA, 'floor': FLOOR_COLOURS, 'flower': FLOWER_COLOURS, 'gravel': gravel_colours(general)}, general)
    shore(s, 'paving', 'earth')
    gravel(s, '#q', 'g')
    streets = ('lawn', 'paving')
    s.thing('sea tower', [Layer(sea_tower(), 'crest')], 8, door=(4, 14), open_=((4, 15),), grounds=('lawn', 'sand'))
    s.thing('gym', pictures(s, 'crest', gym()), 1, door=(3, 5), grounds=streets)
    s.thing('cottage', pictures(s, 'crest', cottage()), 1, door=(2, 4), grounds=streets)
    s.thing('kalos gate house', [Layer(gate_house(), 'crest')], 1, door=(2, 3), grounds=streets)
    s.thing('bluff house', [Layer(bluff_house(), 'sea')], 1, door=(2, 3), grounds=streets)
    props(s, streets, ('street lamp', 'bench', 'parasol table', 'flower tub', 'town sign'))
    return s, ('Shalour: the white tower for the tidal island (nine wide, sixteen high; its last row is the rock with the steps, "sea tower on sand" for the beach), gym, '
               'cream cottages, soft grey slabs (#) for the town and the causeway, tan earth (q), white rail (=), a pale gravel road (g). "x on paving" stands on the slabs.')
