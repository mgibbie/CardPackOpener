"""GalarRiverbank: the green valley behind MOTOSTOKE: a railway viaduct to walk under, pipes as thick as a man on the brick wall, a quick river."""
from build import Layer
from galar import country, Galar, hoenn, LEAF, WALL
from galar_brick import brick_wall, BRICK_COLOURS
from galar_fit import fitted
from galar_spans import pipes, rapids, viaducts
from galar_things import dens, DEN_COLOURS, in_water, reeds
from galar_wild import bridges, broad_tree, flowers


def make(general):
    s = Galar('gTileset_GalarRiverbank', {'brick': BRICK_COLOURS, 'den': DEN_COLOURS}, general, shared=('leaf', 'rock', 'way', 'water', 'wall'))
    s.keys = {'leaf': LEAF, 'wall': WALL}
    country(s, conifers=False)
    brick_wall(s)
    pipes(s)
    dens(s)
    viaducts(s)
    bridges(s, wide=0, across=5)
    fitted(s, 'rapids', [(rapids(), 'water')], lambda x, y: 'water', on='p')
    in_water(s, 'reeds', reeds())
    flowers(s, 'V', 'purple flowers', 'wall', 'PpQ', kinds=3)
    flowers(s, 'Y', 'yellow flowers', 'leaf', 'yyY', kinds=3)
    s.thing('lone tree', [Layer(broad_tree(), 'leaf')], 3, on=True)
    hoenn(s, 'h', ('small rock', 'boulder', 'wooden sign'))
    return s, 'The valley behind MOTOSTOKE.'
