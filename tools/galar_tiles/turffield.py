"""GalarTurffield: the old farming town: the giant in the turf, standing stones, streams, grey-gold cottages, the green stadium."""
from build import Layer
from galar import daisies, dirt, Galar, grass, hills, hoenn, lake, slabs, trees
from galar_farm import cross, side_bridge
from galar_giant import florist, giant
from galar_gyms import gym_colours, stadium
from galar_houses import cottage, HOUSES, put
from galar_rocks import stones
from galar_shops import center, flower_box
from galar_stones import stone_colours
from galar_things import props, walls

BANKS_ = {'stone': HOUSES['stone'], 'red': HOUSES['red'], 'green': gym_colours('green'), 'ruin': stone_colours('58a578', '3a865e')}


def make(general):
    s = Galar('gTileset_GalarTurffield', BANKS_, general, shared=('leaf', 'rock', 'way', 'water', 'wall', 'town'))
    s.letters['.'] = {'name': 'lawn', 'fill': [s.metatile(s.grounds['lawn'], [0] * 4, 0)]}
    grass(s, long=False)
    daisies(s, kinds=1)
    dirt(s)
    trees(s, grounds='.f')
    hills(s)
    slabs(s)
    lake(s)
    walls(s, green=None, stone=None)
    s.thing('giant', [Layer(giant(), 'wall')], over=0, note='cut in the turf: lay it on the lawn of a hill, no road over it')
    put(s, 'CENTER', center(), 'town', (2, 4))
    put(s, 'stadium', stadium('leaf', 7), 'green', (3, 7))
    put(s, 'cottage', cottage(dormers=()), 'stone', (2, 4))
    put(s, 'flower shop', florist(), 'red', (2, 4))
    s.thing('flower box', [Layer(flower_box(), 'town')], over=0, grounds=('lawn', 'slabs'))
    stones(s, ('standing stone',))
    cross(s, 'stone bridge', side_bridge(), {(x, y) for x in range(4) for y in (1, 2)})
    props(s, ('letter box', 'signpost'))
    hoenn(s, 'h', ('small rock', 'boulder', 'wooden sign'))
    return s, 'TURFFIELD.'
