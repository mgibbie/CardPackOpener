"""GalarLakeland: the S half of the Wild Area: ROLLING FIELDS and the shores of the lakes. Open turf with drifts of purple and yellow
flowers, trees that stand alone, a sandy shore, wooden bridges, dens, and the chimneys of a town on the horizon."""
from build import Layer
from galar import country, daisies, Galar, LEAF, WALL
from galar_things import dens, DEN_COLOURS, in_water, pads, props, reeds
from galar_wild import bridges, broad_tree, driftwood, flowers, horizon_stamp, SAND_COLOURS, shore


def make(general):
    s = Galar('gTileset_GalarLakeland', {'sand': SAND_COLOURS, 'den': DEN_COLOURS}, general, shared=('leaf', 'rock', 'way', 'water', 'wall'))
    s.keys = {'leaf': LEAF, 'wall': WALL}
    country(s, conifers=False)
    flowers(s, 'V', 'purple flowers', 'wall', 'PpQ', kinds=3)
    flowers(s, 'Y', 'yellow flowers', 'leaf', 'yyY', kinds=3)
    shore(s)
    dens(s)
    s.thing('lone tree', [Layer(broad_tree(), 'leaf')], 3, on=True, note='four wide, five high; only its trunk and the row of its shade are solid')
    bridges(s)
    horizon_stamp(s)
    s.thing('driftwood', [Layer(driftwood(), 'sand')], 0, grounds=('sand',), on=True)
    props(s, ('round bush',))
    in_water(s, 'reeds', reeds())
    in_water(s, 'lily pads', pads())
    return s, 'The S half of the Wild Area.'
