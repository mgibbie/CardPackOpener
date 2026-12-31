"""GalarRedtree: DYNA TREE HILL, the hill of the red tree in the middle of BALLIMERE LAKE. Lawn and water as in GalarBallimere, whose
second set this is."""
from build import Layer
from galar import dirt, Galar, grass, hills, lake
from galar_balmy import BALMY
from galar_redtree import fallen, RED_COLOURS, root, tree
from galar_things import den, DEN_COLOURS, in_water


def make(general):
    d = list(DEN_COLOURS)
    d[7:11] = d[11:15]
    s = Galar('gTileset_GalarRedtree', {'red': RED_COLOURS, 'den': DEN_COLOURS, 'den 2': d}, general, BALMY, shared=('leaf', 'rock', 'way', 'water'))
    s.letters['.'] = {'name': 'lawn', 'fill': [s.metatile(s.grounds['lawn'], [0] * 4, 0)]}
    grass(s)
    dirt(s)
    lake(s)
    hills(s)
    s.letters['l'] = {'name': 'fallen red leaves in the grass', 'fill': [s.ground_tile([Layer(fallen(k), 'red')]) for k in (0, 1)]}
    s.thing('the red tree', [Layer(tree(), 'red')], 7)
    s.thing('root', [Layer(root(), 'red')], 0, on=True)
    in_water(s, 'root in the lake', root(), 'red')
    for name, light, bank, over in (('den', '', 'den', 0), ('den red', 'red', 'den', 2), ('den purple', 'red', 'den 2', 2)):
        s.thing(name, [Layer(den(light), bank)], over, on=True)
    return s, 'DYNA TREE HILL.'
