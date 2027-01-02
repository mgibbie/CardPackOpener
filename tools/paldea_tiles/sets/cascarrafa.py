import hisui
from build import Layer
from hisui import cliff, fresh, ground, quay, stairs
from paldea import Paldea, land
import hisui_kit
import hisui_plants
import paldea_city as city
import paldea_coast as coast
import paldea_farm as farm
import paldea_houses as houses
import paldea_kit as kit
import paldea_plants as plants
import paldea_water as west


def make(general):
    s = Paldea('gTileset_PaldeaCascarrafa', west.OASIS, {'house': west.WHITE, 'palm': plants.bank(west.OASIS, 'c8dc78 88b054 4c8454 28504c')}, general)
    s.shown = '.#'
    land(s, water=False, rocks=False)
    hisui_plants.trees(s, plants.palm, name='date palms')
    s.letters['T']['trees'] = hisui_plants._grove(s, plants.palm(), 'palm', ',f', 'lawn')
    fresh(s, edge=quay, bank_='rock')
    ground(s, '#', 'paving')
    cliff(s, 'C', top='paving', out='paving', holds='', name='wall of white and blue blocks', faces=city.DRESSED)
    stairs(s)
    hisui.waterfall(s, 2, 3, 'waterfall')
    city.put_rails(s)
    houses.put(s, 'white house', '.wdw.', chimney=None)
    houses.put(s, 'white house with an upper floor', '.wd.', '.bw.')
    houses.put(s, 'white shop', '.odoo.')
    s.squeeze(3)
    kit.put(s, 'CENTER', kit.centre(), 1)
    farm.put_gym(s, 'c', 'C')
    s.squeeze(3)
    kit.put(s, 'fountain', city.fountain(), 1)
    s.fitted('battle court', [Layer(coast.court(), 'kit')], walk={(x, y) for x in range(10) for y in range(6)}, on=0)
    s.fitted('picture of blue tiles', [Layer(west.tiles_(), 'house')], lambda x, y: 'paving', walk={(x, y) for x in range(3) for y in range(3)}, on=0)
    s.squeeze(4)
    for name, c, over in (('lamp', kit.lamp(), 1), ('sign', kit.sign(), 0), ('flower pot', kit.pot(), 0), ('bench', kit.bench(), 0), ('parasol', kit.parasol('c', 'C'), 1), ('blue banner', city.banner('c', 'C'), 2), ('fish stall', city.stall('c', 'vc'), 0)):
        kit.put(s, name, c, over)
    city.put_steps_out(s)
    hisui_plants.in_water(s, 'lily pads', hisui_plants.pads(), 'leaf', 'water')
    return s, 'CASCARRAFA: white houses under blue roofs, water down three terraces, date palms'
