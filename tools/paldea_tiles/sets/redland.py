from build import Layer
import hisui
from paldea import Paldea, land
import hisui_kit
import hisui_plants
import paldea_farm as farm
import paldea_houses as houses
import paldea_kit as kit
import paldea_plants as plants
import paldea_ruins as ruins
from paldea_west import DUSTY, SILVER, WEST


def make(general):
    s = Paldea('gTileset_PaldeaRedland', WEST, {'plane': plants.bank(WEST, DUSTY), 'olive': plants.bank(WEST, SILVER), 'house': houses.CREAM}, general)
    s.shown = '.d'
    land(s, (plants.plane, 'plane trees in autumn gold'), holds=True)
    s.letters['T'] = {**s.letters['T'], 'trees': hisui_plants._grove(s, plants.plane(), 'plane', ',fd', 'lawn')}
    hisui_plants.species(s, 'O', plants.olive, 'olive', ',fd')
    hisui_kit.mouths(s)
    hisui.waterfall(s, 2, 4, 'high waterfall')
    ruins.put_bridge(s, 'broad stone bridge', 6, 'x', 4)
    kit.put(s, 'CENTER', kit.centre(), 1)
    s.squeeze(2)
    s.thing('windmill', [Layer(farm.windmill(), 'house')], 4, door=(2, 5), on=False)
    s.squeeze(3)
    kit.put(s, 'watch tower', farm.tower(), 4)
    s.squeeze(3)
    s.thing('column', [Layer(ruins.column(), 'rock')], 2, on=True)
    s.thing('broken column', [Layer(ruins.column('broken'), 'rock')], 1, on=True)
    s.thing('fallen column', [Layer(ruins.column('fallen'), 'rock')], 0, on=True)
    for name, c, over in (('sign', kit.sign(), 0), ('bench', kit.bench(), 0)):
        kit.put(s, name, c, over)
    s.thing('bush', [Layer(hisui_plants.bush(), 'leaf')], 0, on=True)
    s.thing('agave', [Layer(plants.agave(), 'olive')], 0, on=True)
    hisui_plants.in_water(s, 'reeds', hisui_plants.reeds(), 'leaf', 'water')
    hisui_plants.boulders(s, (0, 1, 2))
    return s, 'WEST PROVINCE, AREA ONE: gold grass, red dust, ochre cliffs, windmills'
