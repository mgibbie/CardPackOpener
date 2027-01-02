from build import Layer
from hisui import ground
from paldea import Paldea, land
import hisui_kit
import hisui_plants
import paldea_dark as dark
import paldea_kit as kit
import paldea_plants as plants
import paldea_ruins as ruins


def make(general):
    s = Paldea('gTileset_PaldeaHighpass', dark.PASS, {'plane': plants.bank(dark.PASS, dark.FIRS)}, general)
    s.shown = '.s'
    land(s)
    hisui_plants.trees(s, hisui_plants.fir, name='firs')
    s.letters['T'] = {**s.letters['T'], 'trees': hisui_plants._grove(s, hisui_plants.fir(), 'plane', ',fd', 'lawn')}
    ground(s, 's', 'snow')
    hisui_kit.mouths(s)
    kit.put(s, 'CENTER', kit.centre(), 1)
    s.squeeze(3)
    ruins.put_bridge(s, 'causeway', 6, 'y', 5)
    s.thing('column', [Layer(ruins.column(), 'rock')], 2, on=True)
    s.thing('broken column', [Layer(ruins.column('broken'), 'rock')], 1, on=True)
    s.thing('fallen column', [Layer(ruins.column('fallen'), 'rock')], 0, on=True)
    for name, c, over in (('sign', kit.sign(), 0), ('bench', kit.bench(), 0), ('lamp', kit.lamp(), 1)):
        kit.put(s, name, c, over)
    s.thing('bush', [Layer(hisui_plants.bush(), 'leaf')], 0, on=True)
    hisui_plants.boulders(s, (0, 1, 2))
    hisui_plants.in_water(s, 'steam', dark.steam(), 'rock', 'water')
    return s, 'DALIZAPA PASSAGE: pale rock, patches of snow, hot springs under steam'
