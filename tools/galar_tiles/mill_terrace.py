"""GalarMillTerrace: MOTOSTOKE's upper terrace, the red stadium between two fountains with the mills behind it; second set of the wish motostoke."""
from build import Layer
from galar import cobbled_stairs, Galar, hoenn
from galar_city import wall_letters
from galar_fit import fitted
from galar_gyms import gym_colours, stadium
from galar_houses import put
from galar_mill import chimney_stack, fire_station, flagstones, fountain, inn, lift_head, mill, MILL_COLOURS
from galar_shops import center
from galar_things import props

BANKS_ = {'mill': MILL_COLOURS, 'red': gym_colours('red')}
ON = ('brick',)


def make(general):
    s = Galar('gTileset_GalarMillTerrace', BANKS_, general, shared=('leaf', 'rock', 'way', 'wall', 'town'))
    s.letters['.'] = {'name': 'lawn', 'fill': [s.metatile(s.grounds['lawn'], [0] * 4, 0)]}
    flagstones(s)
    cobbled_stairs(s)
    wall_letters(s, 'mill')
    put(s, 'red stadium', stadium('flame'), 'red', (4, 7), grounds=ON)
    s.thing('fountain', [Layer(fountain(), 'town')], over=1, grounds=ON, on=True)
    put(s, 'CENTER', center(), 'town', (2, 4), grounds=ON)
    a, b = inn()
    s.thing('BUDEW DROP INN', [Layer(a, 'mill'), Layer(b, 'town')], over=0, open_=((3, 6),), door=(3, 6), grounds=ON)
    put(s, 'fire station', fire_station(), 'mill', (3, 5), grounds=ON)
    put(s, 'mill', mill(), 'mill', None, grounds=ON)
    s.thing('chimney', [Layer(chimney_stack(), 'mill')], over=4, grounds=('lawn', 'brick'), on=True)
    back = lambda x, y: 'wall' if y < 3 else 'brick'
    fitted(s, 'mill, against the wall', [(mill(), 'mill')], back, note='its three upper rows on the three lower rows of the wall B, the rest on brick')
    fitted(s, 'chimney, against the wall', [(chimney_stack(), 'mill')], back, note='as the mill')
    fitted(s, 'gear lift, its head', [(lift_head(), 'mill')], lambda x, y: 'brick', door=(3, 4), note='where the gear lift arrives')
    props(s, ('street lamp', 'flower tub'), grounds=ON)
    hoenn(s, 'Tfh')                                                   # no pieces left for GALAR's own oak: Hoenn's round trees, on GALAR's lawn
    return s, 'MOTOSTOKE, the terrace of the stadium.'
