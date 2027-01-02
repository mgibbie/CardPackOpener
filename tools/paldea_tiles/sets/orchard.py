from build import Layer
import hisui
from hisui import ground
from paldea import HOME, Paldea, land
import hisui_plants
import paldea_farm as farm
import paldea_houses as houses
import paldea_kit as kit
import paldea_plants as plants
import paldea_ruins as ruins


def make(general):
    s = Paldea('gTileset_PaldeaOrchard', HOME, {'house': houses.CREAM, 'plane': plants.bank(HOME, 'd0e878 94c050 5c9440 34603a'), 'olive': plants.bank(HOME, plants.OLIVE), 'cypress': plants.bank(HOME, plants.CYPRESS)}, general)
    s.shown = '.d'
    land(s, (plants.plane, 'plane trees'), holds=True)
    s.letters['T'] = {**s.letters['T'], 'trees': hisui_plants._grove(s, plants.plane(), 'plane', ',fdg', 'lawn')}
    ground(s, 'g', 'stubble', joins='d')
    hisui_plants.species(s, 'O', plants.olive, 'olive', ',fdg')
    hisui_plants.small(s, plants.cypress, 'cypress', ',f', name='cypresses')
    farm.walls(s)
    hisui.waterfall(s, 2, 4, 'high waterfall')
    ruins.put_bridge(s, 'stone bridge', 6, 'x', 3)
    ruins.put_bridge(s, 'broad stone bridge', 6, 'x', 4)
    ruins.put_bridge(s, 'causeway', 6, 'y', 5)
    kit.put(s, 'CENTER', kit.centre(), 1)
    s.squeeze(2)
    houses.put(s, 'press house', '.dw.', chimney=3)
    kit.put(s, 'watch tower', farm.tower(), 4)
    for name, c, over in (('sign', kit.sign(), 0), ('bench', kit.bench(), 0), ('barrel', farm.barrel(), 0), ('crate of fruit', kit.crate(), 0)):
        kit.put(s, name, c, over)
    s.thing('bush', [Layer(hisui_plants.bush(), 'leaf')], 0, on=True)
    hisui_plants.in_water(s, 'reeds', hisui_plants.reeds(), 'leaf', 'water')
    hisui_plants.in_water(s, 'lily pads', hisui_plants.pads(), 'leaf', 'water')
    hisui_plants.boulders(s, (0, 1, 2))
    return s, 'SOUTH PROVINCE, AREAS TWO and FOUR: olives in rows, stubble fields, dry walls, rivers under stone bridges'
