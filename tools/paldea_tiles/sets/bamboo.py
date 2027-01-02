from build import Layer
import hisui
from paldea import Paldea, land
import paldea_north as north
from paldea_north import BAMBOO, GOLD
import hisui_plants
import paldea_kit as kit
import paldea_plants as plants
import paldea_ruins as ruins


def make(general):
    s = Paldea('gTileset_PaldeaBamboo', BAMBOO, {'cane': plants.bank(BAMBOO, GOLD)}, general)
    s.shown = '.d'
    land(s, holds=True)
    hisui_plants.trees(s, hisui_plants.oak, name='oaks')
    s.letters['T'] = {**s.letters['T'], 'name': 'golden bamboo', 'trees': hisui_plants._grove(s, north.bamboo(), 'cane', ',fd', 'lawn')}
    s.table['border'] = s.letters['T']['trees']['body']
    s.squeeze(2)
    hisui.waterfall(s, 2, 4, 'high waterfall')
    ruins.put_bridge(s, 'broad stone bridge', 6, 'x', 4)
    s.squeeze(2)
    kit.put(s, 'CENTER', kit.centre(), 1)
    s.squeeze(3)
    s.thing('rock spire', [Layer(north.spire(), 'rock')], 4, on=True)
    s.thing('old door', [Layer(ruins.door(), 'rock')], 0, door=(1, 2), on=True)
    s.thing('column', [Layer(ruins.column(), 'rock')], 2, on=True)
    s.thing('broken column', [Layer(ruins.column('broken'), 'rock')], 1, on=True)
    for name, c, over in (('sign', kit.sign(), 0), ('bench', kit.bench(), 0)):
        kit.put(s, name, c, over)
    hisui_plants.boulders(s, (0, 1, 2))
    return s, 'NORTH PROVINCE, AREA TWO: golden bamboo, tan spires, violet pools, FURY FALLS'
