"""GalarFarmland: POSTWICK. Its cottage, HOP's farmhouse, the mill, barn and silo between dry-stone walls. The lanes out of it: lanes.py,
ROUTE 2 and its lake: lakeside.py. One set could not hold them all."""
from galar import country, field, Galar
from galar_farm import court, farm, HAY_COLOURS
from galar_houses import barn, cottage, farmhouse, HOUSES, put, silo, windmill
from galar_things import gates, props, walls


def make(general):
    s = Galar('gTileset_GalarFarmland', {'stone': HOUSES['stone'], 'red': HOUSES['red'], 'hay': HAY_COLOURS}, general,
              shared=('leaf', 'rock', 'way', 'wall', 'town'))
    country(s, conifers=False, water=False)
    field(s)
    walls(s, green=None, rail=None)
    gates(s, sides=(2,), opened='side')
    put(s, 'cottage', cottage(), 'stone', (2, 4))
    put(s, 'farmhouse', farmhouse(), 'red', (4, 5))
    put(s, 'windmill', windmill(), 'stone', (3, 8))
    put(s, 'barn', barn(), 'red')
    put(s, 'silo', silo(), 'red')
    court(s)
    farm(s, ('haystack',))
    props(s, ('letter box', 'signpost'))
    return s, 'POSTWICK. A stamp keeps its whole foot on one ground, a tile from its edge.'
