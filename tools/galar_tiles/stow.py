"""GalarStow: STOW-ON-SIDE. Houses of orange clay with roofs to walk on, cloth in the wind, a wide stair to the stadium, the MURAL on its hill."""
from build import Layer
from galar import dirt, Galar, hills, ROCK, slabs, way
from galar_canyon import CANYON, climbs, scatter
from galar_clay import broken_mural, CLAY, clay_bridge, cloth_line, gully, halves, house, mural, PAINT_COLOURS, parasol, pots, RED_PAINT, seller, tall_house
from galar_fit import fitted
from galar_gyms import gym_colours, stadium
from galar_houses import put
from galar_shops import center

BANKS_ = {'clay': CLAY, 'orange': gym_colours('orange'), 'mural': PAINT_COLOURS, 'mural red': RED_PAINT}
HOUSE_WALK = {(1, 3), (1, 4), (1, 5)} | {(x, y) for x in (1, 2, 3, 4) for y in (1, 2)}
TALL_WALK = {(1, 5), (1, 6), (1, 7), (1, 3), (2, 3), (3, 3), (6, 2), (6, 3), (5, 1), (6, 1)} | {(x, 4) for x in range(1, 7)}


def make(general):
    s = Galar('gTileset_GalarStow', BANKS_, general, theme=CANYON, shared=('leaf', 'rock', 'way', 'town'))
    s.letters['.'] = {'name': 'dry earth', 'fill': [s.metatile(s.grounds['lawn'], [0] * 4, 0)]}
    scatter(s, kinds=2)
    dirt(s)
    slabs(s)
    hills(s, stairs=False)
    climbs(s)
    s.grounds['slabs middle'] = s.meta[s.letters['#']['blob'][4] - 512][:4]
    way(s, 'u', 'dry gully, nobody walks there', gully, 'rock', ROCK, solid=True, joins='#')
    s.know('gully', s.letters['u']['blob'])
    put(s, 'CENTER', center(), 'town', (2, 4))
    put(s, 'stadium', stadium('fist', 7), 'orange', (3, 7))
    lawn = lambda x, y: 'lawn'
    fitted(s, 'clay house', [(house(), 'clay')], lawn, HOUSE_WALK, door=(3, 5), note='the ladder at its left goes up to the roof; four tiles of roof by two to walk on')
    fitted(s, 'tall clay house', [(tall_house(), 'clay')], lawn, TALL_WALK, door=(3, 7), note='two ladders, two roofs')
    s.thing('parasol stall', [Layer(parasol(), 'clay')], 1, grounds=('lawn', 'slabs'))
    s.thing('old pots on a rug', [Layer(seller(), 'clay')], 0, grounds=('lawn', 'slabs'))
    s.thing('jars', [Layer(pots(), 'clay')], 1)
    for name, kind, wide in (('bunting', 'bunting', 6), ('washing line', 'washing', 4)):
        s.thing(name, [Layer(cloth_line(kind), 'clay')], 2, open_={(x, 2) for x in range(1, wide - 1)}, grounds=('lawn', 'slabs') if wide == 6 else ('lawn',))
    s.thing('MURAL', [Layer(*q) for q in halves(mural())], 1)
    s.thing('MURAL fallen', [Layer(*q) for q in halves(broken_mural())], 1)
    for name, post in (('bridge', False), ('bridge posts', True)):
        fitted(s, name, [(clay_bridge(post), 'clay')], lambda x, y: 'lawn' if post else 'gully', on=1, note='one row of a bridge five wide; the road three wide goes through between its walls')
    return s, 'STOW-ON-SIDE.'
