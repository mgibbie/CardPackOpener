"""GalarWhitehill: the station at WHITE HILL, deep in snow, with its platform and train. Same snow as GalarSnow."""
from build import Layer
from galar import Galar, grass, hills, SNOW
from galar_castle import set_in, train
from galar_city import BRICK
from galar_houses import put
from galar_rail import luggage_cart, rail_things, rails
from galar_snow import big_snow_fir, camp_tent, hill_station, SEE, snowman, snows, snowy_boulder, snowy_stall, snowy_woods
from galar_things import props


def make(general):
    s = Galar('gTileset_GalarWhitehill', {'sfir': SEE['sfir'], 'brick': BRICK, 'camp': SEE['camp']}, general, SNOW, shared=('leaf', 'rock', 'way', 'town'))
    s.letters['.'] = {'name': 'snow, untrodden', 'fill': [s.metatile(s.grounds['lawn'], [0] * 4, 0)]}
    grass(s)
    snows(s)
    snowy_woods(s)
    hills(s)
    rails(s)
    s.know('track', s.letters['x']['blob'])
    put(s, 'hill station', hill_station(), 'brick', (4, 5))
    set_in(s, 'train', [Layer(train(), 'town')], lambda x, y: 'track' if y else 'platform')
    rail_things(s, ('platform',))
    s.thing('big fir', [Layer(big_snow_fir(1), 'sfir')], 3)
    s.thing('snowman', [Layer(snowman(), 'town')], 1)
    s.thing('big rock', [Layer(snowy_boulder(3, 3), 'rock')], 1)
    s.thing('tent', [Layer(camp_tent(), 'camp')], 1)
    s.thing('stall', [Layer(snowy_stall(), 'town')], 1)
    props(s, ('notice board', 'street lamp'))
    s.thing('luggage cart', [Layer(luggage_cart(), 'town')], 1)
    return s, 'WHITE HILL STATION. The platform `P` lies right below the station, the track `x` (one row) right below the platform.'
