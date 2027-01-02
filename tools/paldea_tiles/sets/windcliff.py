import hisui
from build import Layer
from hisui import ground, sea
from paldea import Paldea, land
import hisui_kit
import hisui_plants
import paldea_kit as kit
import paldea_plants as plants
import paldea_ruins as ruins
from paldea_sand import WIND


def make(general):
    s = Paldea('gTileset_PaldeaWindcliff', WIND, {'pine': plants.bank(WIND, '84c060 4c9454 2c6c50 1c4844')}, general)
    s.shown = '.b'
    land(s, (plants.plane, 'pines'), holds=True)
    hisui_plants.trees(s, plants.pine, 'pine', name='umbrella pines')
    ground(s, 'b', 'sand')
    sea(s)
    hisui_kit.mouths(s)
    hisui.waterfall(s, 2, 4, 'high waterfall')
    ruins.put_bridge(s, 'broad stone bridge', 6, 'x', 4)
    ruins.put_bridge(s, 'causeway', 6, 'y', 5)
    kit.put(s, 'CENTER', kit.centre(), 1)
    s.squeeze(3)
    for name, c, over in (('sign', kit.sign(), 0), ('bench', kit.bench(), 0)):
        kit.put(s, name, c, over)
    s.thing('bush', [Layer(hisui_plants.bush(), 'leaf')], 0, on=True)
    hisui_plants.in_water(s, 'reeds', hisui_plants.reeds(), 'leaf', 'water')
    hisui_plants.boulders(s, (0, 1, 2))
    hisui_plants.in_water(s, 'rock in the sea', hisui_plants.boulder(1), 'rock', 'sea')
    return s, 'WEST PROVINCE, AREA TWO: windy green over pale cliffs, umbrella pines, the sea'
