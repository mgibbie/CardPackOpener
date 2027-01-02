from build import Layer
from paldea import Paldea, land
import hisui_plants
import paldea_farm as farm
import paldea_kit as kit
import paldea_plants as plants
import paldea_star as star
from paldea_west import DUSTY, SILVER, WEST


def make(general):
    s = Paldea('gTileset_PaldeaSegin', WEST, {'plane': plants.bank(WEST, DUSTY), 'olive': plants.bank(WEST, SILVER), 'star': star.bank('segin')}, general)
    s.shown = '.d'
    land(s, (plants.plane, 'plane trees in autumn gold'))
    s.letters['T'] = {**s.letters['T'], 'trees': hisui_plants._grove(s, plants.plane(), 'plane', ',fd', 'lawn')}
    hisui_plants.species(s, 'O', plants.olive, 'olive', ',fd')
    star.put(s)
    farm.walls(s)
    kit.put(s, 'CENTER', kit.centre(), 1)
    for name, c, over in (('sign', kit.sign(), 0), ('bench', kit.bench(), 0)):
        kit.put(s, name, c, over)
    s.thing('bush', [Layer(hisui_plants.bush(), 'leaf')], 0, on=True)
    s.thing('agave', [Layer(plants.agave(), 'olive')], 0, on=True)
    hisui_plants.boulders(s, (0, 1, 2))
    return s, 'the camp of SEGIN SQUAD: dark tents, violet light, loudspeakers'
