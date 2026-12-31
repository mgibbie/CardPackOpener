"""GalarCirchester: the old spa town. Terraces of pale stone under snow, tall windows, two hotels, the round bath that steams in the middle,
the white stadium above."""
from build import Layer
from canvas import HOUSE
from galar import Galar, letter, SNOW, trees
from galar_castle import set_in
from galar_houses import put
from galar_snow import SEE as COLD, snowman, snows, wood_fir
from galar_spa import bath_with_steam, curve, drift, free_arch, garland, hotel, ice_cream, SEE, snowed_center, stadium_front, terrace_stairs, terraces, town_house
from galar_things import props


def make(general):
    s = Galar('gTileset_GalarCirchester', {'sfir': COLD['sfir'], **SEE}, general, SNOW, shared=('leaf', 'rock', 'way', 'town'))
    s.letters['.'] = {'name': 'snow, untrodden', 'fill': [s.metatile(s.grounds['lawn'], [0] * 4, 0)]}
    snows(s, deep_='')
    trees(s, lambda: wood_fir(0), 'sfir', grounds='.', name='firs under snow')
    terraces(s)
    s.letters['S'] = letter(s, 'stairs in a terrace', 'spa', HOUSE, terrace_stairs, ground=None, joins='B')
    here = ('lawn', 'lane')
    a, b = bath_with_steam()
    s.thing('bath', [Layer(a, 'bath'), Layer(b, 'bath')], 0, grounds=('lane',))
    put(s, 'stadium', stadium_front(), 'white', (7, 9))
    put(s, 'hotel', hotel(), 'spa', (4, 7))
    put(s, 'house', town_house(), 'spa', (3, 5))
    put(s, 'steak house', town_house('steak', 'r'), 'spa', (3, 5))
    put(s, 'boutique', town_house('hanger', 'e'), 'spa', (3, 5))
    put(s, 'hair salon', town_house('comb', 'q'), 'spa', (3, 5))
    put(s, 'center', snowed_center(), 'town', (2, 4))
    walk = {(x, y) for x in (2, 3, 4, 5) for y in range(3, 7)}
    top = {(x, y) for x in range(8) for y in range(3)}
    set_in(s, 'arch', [Layer(free_arch(), 'spa')], lambda x, y: 'lane' if 2 <= x <= 5 else 'lawn', top, walk)
    s.thing('drift', [Layer(drift(), 'spa')], 0, grounds=here)
    s.thing('terrace end right', [Layer(curve(), 'spa')], 0)
    s.thing('terrace end left', [Layer(curve(True), 'spa')], 0)
    s.thing('garland', [Layer(garland(), 'town')], 2, open_={(x, 2) for x in range(1, 3)}, grounds=here)
    s.thing('ice-cream stall', [Layer(ice_cream(), 'town')], 1, grounds=('lane',))
    s.thing('snowman', [Layer(snowman(), 'town')], 1)
    props(s, ('street lamp',), ('lawn',))
    return s, 'CIRCHESTER. `B` is a terrace\'s wall (one row or two); `S` in it is the stair up. The bath stands on trodden snow.'
