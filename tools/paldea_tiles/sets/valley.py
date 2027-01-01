from build import Layer
import hisui
from hisui import ground
from paldea import HOME, Paldea, land
import hisui_plants
import paldea_kit as kit
import paldea_plants as plants
import paldea_ruins as ruins


def make(general):
    s = Paldea('gTileset_PaldeaValley', HOME, {'plane': plants.bank(HOME, 'd0e878 94c050 5c9440 34603a'), 'olive': plants.bank(HOME, plants.OLIVE), 'cypress': plants.bank(HOME, plants.CYPRESS)}, general)
    s.shown = '.d'
    land(s, (plants.plane, 'plane trees'))
    s.letters['T'] = {**s.letters['T'], 'trees': hisui_plants._grove(s, plants.plane(), 'plane', ',fd', 'lawn')}
    hisui_plants.species(s, 'O', plants.olive, 'olive', ',fd')
    hisui_plants.small(s, plants.cypress, 'cypress', ',f', name='cypresses')
    hisui.flowers(s, 'y', 'p', 'y', 'pink flowers')
    kit.fences(s)
    hisui.waterfall(s, 2, 3, 'waterfall')
    hisui.waterfall(s, 2, 4, 'high waterfall')
    ruins.put_bridge(s, 'stone bridge', 6, 'x', 3)
    ruins.put_bridge(s, 'causeway', 6, 'y', 5)
    kit.put(s, 'CENTER', kit.centre(), 1)
    for name, c, over in (('sign', kit.sign(), 0), ('bench', kit.bench(), 0), ('lamp', kit.lamp(), 1)):
        kit.put(s, name, c, over)
    s.thing('bush', [Layer(hisui_plants.bush(), 'leaf')], 0, on=True)
    hisui_plants.in_water(s, 'reeds', hisui_plants.reeds(), 'leaf', 'water')
    hisui_plants.in_water(s, 'lily pads', hisui_plants.pads(), 'leaf', 'water')
    hisui_plants.boulders(s, (0, 1, 2))
    return s, 'SOUTH PROVINCE, AREA ONE: the green valley, its lakes and the stair road'
