"""GalarLanes: ROUTE 1, and any quiet farm road after it: a lane between dry-stone walls and hedges, fields, hay, daisies, a stream."""
from galar import broken, country, field, Galar, slabs
from galar_farm import cross, farm, HAY_COLOURS, slab_bridge
from galar_things import gates, props, walls


def make(general):
    s = Galar('gTileset_GalarLanes', {'hay': HAY_COLOURS}, general, shared=('leaf', 'rock', 'way', 'water', 'wall', 'town', 'fir'))
    country(s)
    slabs(s)
    broken(s)
    field(s)
    walls(s)
    gates(s)
    gates(s, 'lilac gate', 'pPQ', sides=(2,))
    farm(s)
    props(s, ('signpost', 'birch', 'round bush', 'letter box', 'flower tub'))
    cross(s, 'slab bridge', slab_bridge(), {(x, y) for x in (1, 2, 3) for y in range(3)})
    return s, 'ROUTE 1 and quiet farm roads. % goes between d and #. A stamp keeps its whole foot on one ground, a tile from its edge.'
