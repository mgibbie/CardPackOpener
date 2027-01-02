from build import Layer
from hisui import fresh, ground, quay
from paldea import Paldea, land
import hisui_plants
import paldea_city as city
import paldea_coast as coast
import paldea_houses as houses
import paldea_kit as kit
import paldea_plants as plants
import paldea_sand as sand


def make(general):
    s = Paldea('gTileset_PaldeaMarinada', sand.PORT, {'house': sand.TILED}, general)
    s.shown = '.#'
    land(s, water=False, rocks=False)
    hisui_plants.trees(s, plants.palm, name='palms of the quay')
    fresh(s, edge=quay, bank_='rock')
    ground(s, '#', 'paving')
    city.put_rails(s)
    s.thing('auction hall', [Layer(sand.auction(), 'house')], 5, door=(4, 6))
    s.squeeze(3)
    city.put_block(s, 'tall house', '.wdw.', ('.wbw.', '.www.'), chimneys=(0,))
    houses.put(s, 'house', '.wdw.')
    houses.put(s, 'shop', '.odoo.')
    s.squeeze(4)
    kit.put(s, 'lighthouse', coast.lighthouse(), 7)
    s.squeeze(4)
    kit.put(s, 'crane', sand.crane(), 4)
    hisui_plants.in_water(s, 'fishing boat', sand.boat(), 'kit', 'water')
    hisui_plants.in_water(s, 'red fishing boat', sand.boat('r', 'q'), 'kit', 'water')
    s.squeeze(4)
    for name, c, over in (('lamp', kit.lamp(), 1), ('sign', kit.sign(), 0), ('bench', kit.bench(), 0), ('parasol', kit.parasol(), 1), ('fish stall', city.stall('c', 'vc'), 0), ('net', sand.nets(), 1), ('boxes of fish', sand.crates(), 0), ('flower pot', kit.pot(), 0)):
        kit.put(s, name, c, over)
    city.put_steps_out(s)
    return s, 'PORTO MARINADA: orange roofs, a stone quay, cranes, boats, the auction hall'
