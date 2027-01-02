from build import Layer
from paldea import Paldea, land
from paldea_east import EAST
import hisui_plants
import paldea_farm as farm
import paldea_kit as kit
import paldea_plants as plants
import paldea_star as star


def make(general):
    s = Paldea('gTileset_PaldeaSchedar', EAST, {'plane': plants.bank(EAST, 'a8dc88 64b46c 3c8060 285444'), 'cypress': plants.bank(EAST, plants.CYPRESS), 'star': star.bank('schedar')}, general)
    s.shown = '.d'
    land(s, (plants.plane, 'plane trees'), holds=True)
    s.letters['T'] = {**s.letters['T'], 'trees': hisui_plants._grove(s, plants.plane(), 'plane', ',fd', 'lawn')}
    hisui_plants.small(s, plants.cypress, 'cypress', ',f', name='cypresses')
    star.put(s)
    s.thing('fire barrel', [Layer(star.fire(), 'star')], 1, on=True)
    for name, c, over in (('sign', kit.sign(), 0), ('bench', kit.bench(), 0)):
        kit.put(s, name, c, over)
    s.thing('bush', [Layer(hisui_plants.bush(), 'leaf')], 0, on=True)
    hisui_plants.boulders(s, (0, 1, 2))
    return s, 'the camp of SCHEDAR SQUAD: red tents, fire barrels, a gully'
