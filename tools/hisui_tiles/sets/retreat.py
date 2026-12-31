from build import Layer
from hisui import COAST, Hisui, country
import hisui_kit as kit
import hisui_plants as plants
import hisui_retreat as retreat


def make(general):
    s = Hisui('gTileset_HisuiRetreat', COAST, {'violet': retreat.VIOLET, 'garden': retreat.BEDS, 'lush': retreat.LUSH}, general, without=('sand',))
    s.shown = '.d:'
    country(s)
    retreat.turf(s)
    retreat.put(s)
    s.squeeze(4)
    retreat.put_plots(s)
    s.squeeze(4)
    retreat.put_boards(s)
    kit.put(s, "a trader's goods on a cloth", retreat.goods())
    kit.put(s, 'work bench', kit.bench())
    kit.put(s, 'storage box', kit.order_box())
    plants.boulders(s, (0, 1, 2))
    for k in (0, 1):
        plants.in_water(s, ('reeds', 'more reeds')[k], plants.reeds(k), wet='water')
    plants.in_water(s, 'lily pads', plants.pads(), wet='water')
    plants.small(s, plants.slim_birch, name='slim birches')
    s.thing('bush', [Layer(plants.bush(), 'leaf')], 0)
    s.thing('tree with yellow berries', [Layer(plants.fruit_tree('y'), 'leaf')], 1)
    kit.put(s, 'lamp', kit.lamp(), 1)
    return s, 'ANCIENT RETREAT: the round home in violet and green, four garden plots, boards over a stream, all between hills'
