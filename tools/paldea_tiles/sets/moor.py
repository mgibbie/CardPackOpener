import hisui
from build import Layer
from paldea import Paldea, land
import hisui_kit
import hisui_plants
import paldea_farm as farm
import paldea_kit as kit
import paldea_plants as plants
import paldea_ruins as ruins
import paldea_water as west


def make(general):
    s = Paldea('gTileset_PaldeaMoor', west.MOOR, {'plane': plants.bank(west.MOOR, west.OAKS), 'cypress': plants.bank(west.MOOR, '7c9870 546c5c 384c48 20302f'), 'lift': west.LIFT_COLOURS}, general)
    s.shown = '.d'
    land(s, (plants.plane, 'grey planes'), holds=True)
    s.letters['T'] = {**s.letters['T'], 'trees': hisui_plants._grove(s, plants.plane(), 'plane', ',fd', 'lawn')}
    hisui_plants.small(s, plants.cypress, 'cypress', ',f', name='cypresses')
    farm.walls(s)
    hisui_kit.mouths(s)
    hisui.waterfall(s, 2, 4, 'high waterfall')
    kit.put(s, 'CENTER', kit.centre(), 1)
    s.squeeze(3)
    s.thing('lift tower', [Layer(west.lift(), 'lift')], 5, door=(2, 7))
    s.squeeze(3)
    ruins.put_bridge(s, 'broad stone bridge', 6, 'x', 4)
    ruins.put_bridge(s, 'causeway', 6, 'y', 5)
    s.squeeze(4)
    s.thing('column', [Layer(ruins.column(), 'rock')], 2, on=True)
    s.thing('broken column', [Layer(ruins.column('broken'), 'rock')], 1, on=True)
    s.thing('fallen column', [Layer(ruins.column('fallen'), 'rock')], 0, on=True)
    for name, c, over in (('sign', kit.sign(), 0), ('bench', kit.bench(), 0)):
        kit.put(s, name, c, over)
    s.thing('bush', [Layer(hisui_plants.bush(), 'leaf')], 0, on=True)
    hisui_plants.in_water(s, 'reeds', hisui_plants.reeds(), 'leaf', 'water')
    hisui_plants.boulders(s, (0, 1, 2))
    return s, 'WEST PROVINCE, AREA THREE: a grey-green moor, mauve rock, dry walls, the lift tower'
