"""AlolaKonikoni: the market street of Konikoni City, Route 9's end."""
from alola import coast, recolour_things, SAND, SEA
from bridges import pier, pier_joins
from build import Layer, Set
from grounds import letter, paved
from huts import sign
from isle import plants, village
from market import BOTTLE, CHARM, jars, JEWEL, lantern_string, MARKET, ROSE, stall, tall_house
from tiled import GARDEN, GARDENS, slabs
from wanted import restaurant


def make(general):
    s = Set('gTileset_AlolaKonikoni', {'sea': SEA, 'sand': SAND, 'market': MARKET, 'rose': ROSE, 'garden': GARDEN}, general)
    coast(s, rock=False)
    recolour_things(s, ['boulder on sand'], {5: 'sand'})
    village(s, 'market', earth=False)
    a = s.letters
    a['#'] = letter(s, 'stone paving of the market', 'garden', GARDENS, paved(slabs, 'bc', 'e'), joins='sp')
    s.know('paving', a['#']['blob'])
    a['p'] = pier(s, 'market', joins='bs#')
    pier_joins(s)
    both = ('lawn', 'paving')
    s.thing('jewel shop', [Layer(tall_house(5, 3, 32, JEWEL), 'market')], 3, door=(2, 8), grounds=both)
    s.thing('herb shop', [Layer(tall_house(5, 2, 32, BOTTLE), 'rose')], 2, door=(2, 6), grounds=both)
    s.thing('charm shop', [Layer(tall_house(5, 2, 32, CHARM), 'market')], 2, door=(2, 6), grounds=both)
    s.thing('restaurant', [Layer(restaurant(), 'rose')], 2, door=(3, 6), grounds=both)
    s.thing('ochre house', [Layer(tall_house(5, 2, 32, None, False, True), 'market')], 2, door=(2, 6), grounds=both)
    s.thing('pink house', [Layer(tall_house(5, 3, 32, None, False, True), 'rose')], 3, door=(2, 8), grounds=both)
    s.thing('fruit stall', [Layer(stall(), 'market')], 1, grounds=both)
    s.thing('green stall', [Layer(stall('GRe', 'R*'), 'rose')], 1, grounds=both)
    s.thing('string of lanterns', [Layer(lantern_string(), 'market')], 2, open_=((1, 2), (2, 2), (3, 2)), grounds=('paving',), on=True)
    s.thing('jars', [Layer(jars(), 'market')], 0, grounds=both, on=True)
    s.thing('wooden board', [Layer(sign(), 'market')], 0, grounds=both, on=True)
    plants(s, both, False)
    s.things.pop('fern')                                            # no map here wants it, and the set is full
    del a['x']
    return s, NOTE


NOTE = ('A market street by the sea. Letters: # stone paving (joins s), s sandy road, x wooden fence, h hibiscus hedge, = white rail, p a pier of planks (joins b s #), T island trees, b ~ w. The string of lanterns hangs over a street: five wide, its poles at both ends, '
        'one walks under it between them. The upper floor of the restaurant is open to the street.')
