"""GalarBridgefield: long grass under the giant legs of the road bridge, and a nursery's house between them."""
from build import Layer
from galar import country, Galar, hoenn, LEAF, WALL
from galar_camp import CAMP_COLOURS
from galar_houses import put
from galar_spans import road_bridge, shades
from galar_things import dens, DEN_COLOURS, gates, walls
from galar_wild import broad_tree, flowers
from nursery import house, MOSSY


def make(general):
    s = Galar('gTileset_GalarBridgefield', {'mossy': MOSSY, 'den': DEN_COLOURS}, general, shared=('leaf', 'rock', 'way', 'water', 'wall', 'town'))
    s.keys = {'leaf': LEAF, 'wall': WALL}
    country(s, conifers=False)
    shades(s)
    walls(s, stone=None, green=None)
    gates(s, grounds=('lawn',))
    put(s, 'NURSERY', house(), 'mossy', (3, 4))
    dens(s)
    road_bridge(s)
    flowers(s, 'V', 'purple flowers', 'wall', 'PpQ', kinds=3)
    flowers(s, 'Y', 'yellow flowers', 'leaf', 'yyY', kinds=3)
    s.thing('lone tree', [Layer(broad_tree(), 'leaf')], 3, on=True)
    hoenn(s, 'h', ('small rock', 'boulder', 'wooden sign'))
    return s, 'The field under the great bridge.'
