from build import Layer
import hisui
from hisui import ground
from paldea import Paldea, land
import hisui_plants
import paldea_bog as bog
import paldea_kit as kit
import paldea_plants as plants
import paldea_ruins as ruins


def make(general):
    s = Paldea('gTileset_PaldeaSwamp', bog.SWAMP, {'plane': plants.bank(bog.SWAMP, 'b8c464 809448 4c6840 2c443c'), 'cypress': plants.bank(bog.SWAMP, '7c9c5c 54744c 34503c 20302c')}, general)
    s.shown = '.m'
    land(s, (plants.plane, 'dark planes'))
    s.letters['T'] = {**s.letters['T'], 'trees': hisui_plants._grove(s, plants.plane(), 'plane', ',fm', 'lawn')}
    ground(s, 'm', 'mud', joins='p')
    bog.put_boards(s)
    hisui_plants.species(s, 'B', hisui_plants.bare, 'leaf', ',fm')
    hisui_plants.small(s, plants.cypress, 'cypress', ',f', name='cypresses')
    kit.put(s, 'CENTER', kit.centre(), 1)
    s.squeeze(3)
    s.thing('broken column', [Layer(ruins.column('broken'), 'rock')], 1, on=True)
    s.thing('fallen column', [Layer(ruins.column('fallen'), 'rock')], 0, on=True)
    s.thing('stump', [Layer(hisui_plants.stump(), 'leaf')], 0, on=True)
    for name, c, over in (('sign', kit.sign(), 0), ('bench', kit.bench(), 0), ('lamp', kit.lamp(), 1)):
        kit.put(s, name, c, over)
    s.thing('bush', [Layer(hisui_plants.bush(), 'leaf')], 0, on=True)
    hisui_plants.in_water(s, 'reeds', hisui_plants.reeds(), 'leaf', 'water')
    hisui_plants.in_water(s, 'lily pads', hisui_plants.pads(), 'leaf', 'water')
    hisui_plants.boulders(s, (0, 1, 2))
    return s, 'SOUTH PROVINCE, AREA FIVE, the swamp: water like cold tea, mud, plank walks, bare trees'
