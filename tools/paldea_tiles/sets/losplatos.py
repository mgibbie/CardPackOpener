from build import Layer
from hisui import fresh, ground, quay
from paldea import HOME, Paldea, land
import hisui_plants
import paldea_houses as houses
import paldea_kit as kit
import paldea_plants as plants


def make(general):
    s = Paldea('gTileset_PaldeaLosPlatos', HOME, {'house': houses.CREAM, 'plane': plants.bank(HOME, 'd0e878 94c050 5c9440 34603a'), 'orange': plants.bank(HOME, 'c4e46c 84bc48 4c8c3c 2c5c34', None, 'fff4d0 f8a030 d86820')}, general)
    s.shown = '.#'
    land(s, (plants.plane, 'plane trees'))
    s.letters['T'] = {**s.letters['T'], 'trees': hisui_plants._grove(s, plants.plane(), 'plane', ',fd', 'lawn')}
    ground(s, '#', 'cobbles')
    kit.fences(s)
    hisui_plants.fence(s, 'h', 'leaf', hisui_plants.hedge('p'), 'flowering hedge')
    houses.put(s, 'small house', '.dw.', chimney=3)
    houses.put(s, 'house', '.wdw.', chimney=0)
    houses.put(s, 'house with an upper floor', '.wd.', '.bw.', chimney=0)
    houses.put(s, 'long house', '.wdww.', '.wbbw.', chimney=4)
    kit.put(s, 'CENTER', kit.centre(), 1)
    s.squeeze(3)
    s.thing('orange tree', [Layer(plants.orange(), 'orange')], 1, on=False)
    for name, c, over in (('lamp', kit.lamp(), 1), ('sign', kit.sign(), 0), ('flower pot', kit.pot(), 0), ('bench', kit.bench(), 0), ('parasol', kit.parasol(), 1), ('crate of fruit', kit.crate(), 0)):
        kit.put(s, name, c, over)
    s.thing('bush', [Layer(hisui_plants.bush(), 'leaf')], 0, on=True)
    hisui_plants.in_water(s, 'lily pads', hisui_plants.pads(), 'leaf', 'water')
    hisui_plants.boulders(s, (0, 1))
    return s, 'LOS PLATOS: a bow of cobbles between cream houses, plane trees, a duck pond'
