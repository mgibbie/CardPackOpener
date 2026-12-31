"""GalarViaduct: the stone bridge of ROUTE 5 high over the WILD AREA, and ROUTE 7 under the same arches."""
from galar import cobbles, country, Galar, hoenn, lake, slabs
from galar_camp import camp, CAMP_COLOURS, FAR_COLOURS, way_in
from galar_farm import cross, slab_bridge
from galar_fit import fitted
from galar_sea import shutter_mouth, STEEL
from galar_things import props, walls
from galar_viaduct import far_country, gate, threshold, viaducts

BANKS_ = {'far': FAR_COLOURS, 'camp': CAMP_COLOURS, 'steel': STEEL}


def make(general):
    s = Galar('gTileset_GalarViaduct', BANKS_, general, shared=('leaf', 'rock', 'way', 'water', 'wall'))
    country(s, water=False, conifers=False)
    slabs(s)
    cobbles(s)
    lake(s)
    walls(s, green=None, stone=None)
    s.grounds['slabs middle'] = s.meta[s.letters['#']['blob'][4] - 512][:4]
    far_country(s)
    viaducts(s)
    gone = {(x, y) for x in range(6) for y in range(2)} | {(x, y) for x in (2, 3) for y in range(2, 6)}
    fitted(s, 'gatehouse', [(gate(), 'wall')], lambda x, y: 'cobbles' if x in (2, 3) and y > 3 else 'lawn', over=gone, walk={(2, 6), (3, 6)}, note='a road of cobbles, two wide, goes through it from S to N')
    way_in(s, 'tunnel mouth', [(shutter_mouth('open'), 'steel')], [(1, 3), (2, 3), (3, 3)], 'in a rock face three rows deep, its top row on the ground above; the three middle cells of its last row are the way in')
    fitted(s, 'sill between slabs and cobbles', [(threshold(), 'way')], lambda x, y: 'slabs middle', walk={(0, 0)}, note='one in each row of a road that runs W to E, on the first cobbles')
    camp(s)
    cross(s, 'stone bridge', slab_bridge(), {(x, y) for x in (1, 2, 3) for y in range(3)})
    props(s, ('signpost', 'round bush'))
    hoenn(s, 'h', ('small rock', 'boulder', 'wooden sign'))
    return s, 'ROUTE 5 on the viaduct, ROUTE 7 under it.'
