from build import Layer
from hisui import ground, sea
import hisui
from paldea import Paldea, land
from paldea_north import BLOOM, PASTEL
import hisui_plants
import paldea_coast as coast
import paldea_kit as kit
import paldea_plants as plants
import paldea_ruins as ruins


def make(general):
    s = Paldea('gTileset_PaldeaBloombay', PASTEL, {'bloom': plants.bank(PASTEL, BLOOM)}, general)
    s.shown = '.b'
    land(s, holds=True)
    hisui_plants.trees(s, hisui_plants.oak, name='cherries in flower')
    hisui_plants.species(s, 'P', hisui_plants.oak)
    s.letters['T'] = {**s.letters['T'], 'trees': hisui_plants._grove(s, hisui_plants.cherry(), 'bloom', ',fd', 'lawn')}
    s.table['border'] = s.letters['T']['trees']['body']
    ground(s, 'b', 'sand')
    sea(s)
    hisui.waterfall(s, 2, 4, 'high waterfall')
    ruins.put_bridge(s, 'causeway', 6, 'y', 5)
    s.squeeze(2)
    kit.put(s, 'CENTER', kit.centre(), 1)
    s.squeeze(3)
    kit.put(s, 'lighthouse', coast.lighthouse(), 7)
    s.squeeze(3)
    for name, c, over in (('sign', kit.sign(), 0), ('bench', kit.bench(), 0)):
        kit.put(s, name, c, over)
    s.thing('bush', [Layer(hisui_plants.bush(), 'leaf')], 0, on=True)
    hisui_plants.boulders(s, (0, 1, 2))
    hisui_plants.in_water(s, 'rock in the sea', hisui_plants.boulder(1), 'rock', 'sea')
    return s, 'NORTH PROVINCE, AREA THREE: a green bay between the snows, cherries in flower, a lighthouse'
