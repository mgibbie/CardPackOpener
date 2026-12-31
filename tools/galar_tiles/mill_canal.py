"""GalarMillCanal: MOTOSTOKE's docks, freight containers along a black canal; third set of the wish motostoke."""
from build import Layer
from galar import cobbled_stairs, country, Galar, hoenn
from galar_city import wall_letters
from galar_fit import basin, fitted
from galar_mill import BLACK_WATER, bollard, chimney_stack, container, crane, DOCK_COLOURS, dock_crates, flagstones, iron_bridge, mill, MILL_COLOURS
from galar_farm import cross
from galar_rail import bench
from galar_things import props

BANKS_ = {'mill': MILL_COLOURS, 'dock': DOCK_COLOURS}
ON = ('brick',)


def make(general):
    s = Galar('gTileset_GalarMillCanal', BANKS_, general, theme={'water': BLACK_WATER}, shared=('leaf', 'rock', 'way', 'water', 'wall', 'town'))
    country(s, water=False, conifers=False, rocks=False)
    flagstones(s)
    basin(s)
    cobbled_stairs(s)
    wall_letters(s, 'mill')
    for name, c in (('blue container', container()), ('red container', container('rRq')), ('green container', container('lLd', 3)), ('blue container, short', container('aAb', 3))):
        s.thing(name, [Layer(c, 'dock')], over=1, grounds=ON)
    fitted(s, 'crane', [(crane(), 'dock')], lambda x, y: 'brick' if x < 4 else 'water' if x > 4 else 'water at its west quay', over={(x, y) for x in range(7) for y in range(6)}, note='its legs on the quay, its arm over the canal on the east: columns 4 to 6 lie on water')
    cross(s, 'iron bridge', iron_bridge(), {(x, 1) for x in range(5)}, 'dock')
    s.thing('bollard', [Layer(bollard(), 'dock')], over=0, grounds=ON)
    s.thing('crates', [Layer(dock_crates(), 'dock')], over=0, grounds=ON)
    s.thing('bench', [Layer(bench(), 'town')], over=0, grounds=ON)
    s.thing('mill', [Layer(mill(False), 'mill')], over=1, grounds=ON)
    s.thing('chimney', [Layer(chimney_stack(), 'mill')], over=4, grounds=ON)
    props(s, ('street lamp', 'letter box'), grounds=ON)
    hoenn(s)
    return s, 'MOTOSTOKE, the docks on the canal.'
