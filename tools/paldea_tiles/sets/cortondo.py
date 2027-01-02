from build import Layer
from hisui import ground
from paldea import HOME, Paldea, land
import hisui_plants
import paldea_city as city
import paldea_coast as coast
import paldea_farm as farm
import paldea_houses as houses
import paldea_kit as kit
import paldea_plants as plants

OCHRE = [*houses.CREAM[:5], 'fce4a8', 'ecc884', 'cc9c58', '9c7040', *houses.CREAM[9:13], '5c9c68', '2c5c40']


def make(general):
    s = Paldea('gTileset_PaldeaCortondo', HOME, {'house': houses.CREAM, 'ochre': OCHRE, 'plane': plants.bank(HOME, 'd0e878 94c050 5c9440 34603a'), 'olive': plants.bank(HOME, plants.OLIVE)}, general)
    s.shown = '.#'
    land(s, (plants.plane, 'plane trees'), water=False)
    s.letters['T'] = {**s.letters['T'], 'trees': hisui_plants._grove(s, plants.plane(), 'plane', ',fd', 'lawn')}
    hisui_plants.species(s, 'O', plants.olive, 'olive', ',fd')
    ground(s, '#', 'cobbles')
    farm.walls(s)
    farm.put_gym(s, 'G', 'u')
    kit.put(s, 'CENTER', kit.centre(), 1)
    s.squeeze(4)
    houses.put(s, 'house', '.wdw.', chimney=0)
    houses.put(s, 'ochre house with an upper floor', '.wd.', '.bw.', bank='ochre', chimney=0)
    houses.put(s, 'house with an upper floor', '.wd.', '.bw.', chimney=3)
    houses.put(s, 'ochre house', '.dww.', bank='ochre', chimney=4)
    s.thing('windmill', [Layer(farm.windmill(), 'house')], 4, door=(2, 5), on=False)
    s.squeeze(4)
    for name, c, over in (('lamp', kit.lamp(), 1), ('sign', kit.sign(), 0), ('bench', kit.bench(), 0), ('parasol', kit.parasol('y', 't'), 1), ('crate of fruit', kit.crate(), 0), ('barrel', farm.barrel(), 0), ('great olive', farm.big_olive(), 1), ('great basket', farm.goal(), 0), ('flower pot', kit.pot(), 0)):
        kit.put(s, name, c, over)
    s.fitted('battle court', [Layer(coast.court(), 'kit')], walk={(x, y) for x in range(10) for y in range(6)}, on=0)
    city.put_steps_out(s, ground='earth')
    hisui_plants.boulders(s, (0, 1))
    return s, 'CORTONDO: white and ochre houses on two terraces, a mill, barrels of olives'
