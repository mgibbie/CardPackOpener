from build import Layer
from hisui import ground, sea
from paldea import Paldea, land
from paldea_east import EAST
import hisui_plants
import paldea_farm as farm
import paldea_kit as kit
import paldea_plants as plants
import paldea_ruins as ruins


def make(general):
    s = Paldea('gTileset_PaldeaEastland', EAST, {'plane': plants.bank(EAST, 'a8dc88 64b46c 3c8060 285444'), 'cypress': plants.bank(EAST, plants.CYPRESS)}, general)
    s.shown = '.b'
    land(s, (plants.plane, 'plane trees'), holds=True)
    s.letters['T'] = {**s.letters['T'], 'trees': hisui_plants._grove(s, plants.plane(), 'plane', ',fd', 'lawn')}
    ground(s, 'b', 'sand')
    sea(s)
    hisui_plants.small(s, plants.cypress, 'cypress', ',f', name='cypresses')
    kit.fences(s)
    ruins.put_bridge(s, 'broad stone bridge', 6, 'x', 4)
    s.squeeze(2)
    ruins.put_bridge(s, 'causeway', 6, 'y', 5)
    kit.put(s, 'CENTER', kit.centre(), 1)
    s.squeeze(3)
    kit.put(s, 'watch tower', farm.tower(), 4)
    s.squeeze(3)
    s.thing('column', [Layer(ruins.column(), 'rock')], 2, on=True)
    s.thing('broken column', [Layer(ruins.column('broken'), 'rock')], 1, on=True)
    s.thing('fallen column', [Layer(ruins.column('fallen'), 'rock')], 0, on=True)
    for name, c, over in (('sign', kit.sign(), 0), ('bench', kit.bench(), 0)):
        kit.put(s, name, c, over)
    s.thing('bush', [Layer(hisui_plants.bush(), 'leaf')], 0, on=True)
    hisui_plants.in_water(s, 'reeds', hisui_plants.reeds(), 'leaf', 'water')
    hisui_plants.boulders(s, (0, 1, 2))
    hisui_plants.in_water(s, 'rock in the sea', hisui_plants.boulder(1), 'rock', 'sea')
    return s, 'EAST PROVINCE, AREAS ONE and TWO: cool green slopes, grey cliffs, a long beach'
