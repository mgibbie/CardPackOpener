"""GalarLakeside: ROUTE 2, its lake and the far shore. Terraces of grey rock, conifers in three colours, the professor's house."""
from galar import broken, country, DEEP, Galar, hoenn, slabs
from galar_farm import cross, side_bridge
from galar_houses import boathouse, HOUSES, magnolia, put
from galar_things import boat, in_water, jetty, pads, props, reeds, walls


def make(general):
    s = Galar('gTileset_GalarLakeside', {'purple': HOUSES['purple'], 'stone': HOUSES['stone']}, general, theme=DEEP)
    country(s)
    slabs(s)
    broken(s)
    walls(s, stone=None, green=None)
    put(s, 'the professor\'s house', magnolia(), 'purple', (1, 6))
    put(s, 'boathouse', boathouse(), 'stone')
    props(s, ('notice board', 'signpost', 'birch', 'round bush', 'green conifer', 'blue conifer', 'rust conifer'))
    for name, draw in (('reeds', reeds), ('lily pads', pads), ('rowing boat', boat)):
        in_water(s, name, draw())
    cross(s, 'jetty', jetty(), {(x, y) for x in (0, 1) for y in (0, 1)}, 'water')
    cross(s, 'side bridge', side_bridge(), {(x, y) for x in range(4) for y in (1, 2)})
    hoenn(s, 'h=', ('small rock', 'boulder', 'wooden sign'))
    return s, 'ROUTE 2, its lake and the far shore. % between d and #. The conifers stand as stamps of three colours; T and n fill the rows behind them.'
