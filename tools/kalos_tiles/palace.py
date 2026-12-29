"""KalosPalace: Parfum Palace and its gardens, and the gardens of Route 4."""
from build import Layer, Set
from castle import grounds, PARK
from castles import gilded_fence, gilded_gate, palace, statue
from city_houses import gate_house
from grounds import fence, gravel_colours, rock_boulder
from street import FLOWER_COLOURS, fountain, GARDEN_COLOURS
from town import GLASS, props

GILT = ('4a4a62 9cbde6 7394c5 5a73a4 4a5a83 fff8e6 f6e9cd dec9a4 a48b6a %s f6cd5a c5903a ffffff ffec94' % GLASS).split()


def make(general):
    s = Set('gTileset_KalosPalace', {'gilt': GILT, 'ground': PARK, 'flower': FLOWER_COLOURS, 'garden': GARDEN_COLOURS, 'gravel': gravel_colours(general)}, general)
    walks = grounds(s, 'YRV')
    s.letters['='] = fence(s, 'g5', gilded_fence, 'gilded fence')
    s.thing('palace on paving', [Layer(palace(), 'gilt')], 1, door=(7, 7), grounds=('paving',))
    s.thing('kalos gate house', [Layer(gate_house(), 'gilt')], 1, door=(2, 3), grounds=walks)
    s.thing('gilded gate', [Layer(gilded_gate(), 'g5')], 2, open_=((2, 3), (3, 3)), grounds=walks + ('road',), road=(1, 4))
    s.thing('golden statue', [Layer(statue(), 'g5')], 1, grounds=walks)
    s.thing('fountain', [Layer(fountain(False), 'garden')], 1, grounds=walks)
    s.thing('fountain with roses', [Layer(fountain(), 'garden')], 1, grounds=walks)
    props(s, walks, ('round bush', 'cone bush', 'street lamp', 'town sign', 'planter pink', 'planter white', 'rose rock'))
    props(s, walks, ('bench',))
    rock_boulder(s)
    return s, ('Parfum and Route 4: the palace in cream and gold, gilded gate and fence (=), golden statue, two fountains, clipped bushes, planters; lozenge paving '
               '(#), pale gravel (r), moat or pool (c), hedge (h), a pale gravel road without a kerb (s), yellow, red and purple flowers as tall grass (Y R V). A thing by its plain name stands on '
               'the lawn; "x on paving", "x on gravel" on those; the gate "on road", "on gravel", "on paving" lets the road, four wide, through.')
