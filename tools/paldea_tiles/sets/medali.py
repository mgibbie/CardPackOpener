from build import Layer
from hisui import ground
from paldea import Paldea, land
import hisui_plants
import paldea_city as city
import paldea_coast as coast
import paldea_farm as farm
import paldea_houses as houses
import paldea_kit as kit
import paldea_plants as plants
import paldea_water as west


def make(general):
    s = Paldea('gTileset_PaldeaMedali', west.PLATEAU, {'house': west.TIMBER, 'brick': west.BRICKS, 'plane': plants.bank(west.PLATEAU, 'e0b050 b88040 7c5838 443030')}, general)
    s.shown = '#.'
    land(s, water=False, rocks=False)
    hisui_plants.trees(s, plants.plane, name='planes in autumn gold')
    s.letters['T']['trees'] = hisui_plants._grove(s, plants.plane(), 'plane', ',f', 'lawn')
    ground(s, '#', 'paving')
    hisui_plants.fence(s, 'h', 'leaf', hisui_plants.hedge('p'), 'flowering hedge')
    s.thing('treasure eatery', [Layer(west.eatery(), 'house')], 3, door=(4, 5))
    s.squeeze(3)
    city.put_block(s, 'town house', '.wdoo.', ('.wbbw.', '.wwww.'), chimneys=(0,))
    city.put_block(s, 'brick town house', '.oodw.', ('.wbbw.', '.wwww.'), bank='brick', chimneys=(4,))
    houses.put(s, 'brick house', '.wdw.', '.bwb.', bank='brick')
    s.squeeze(4)
    kit.put(s, 'CENTER', kit.centre(), 1)
    farm.put_gym(s, '*', 'v')
    s.squeeze(4)
    s.fitted('battle court', [Layer(coast.court(), 'kit')], walk={(x, y) for x in range(10) for y in range(6)}, on=0)
    for name, c, over in (('lamp', kit.lamp(), 1), ('sign', kit.sign(), 0), ('flower pot', kit.pot(), 0), ('bench', kit.bench(), 0), ('parasol', kit.parasol(), 1), ('red banner', city.banner(), 2), ('fruit stall', city.stall(), 0), ('crate of fruit', kit.crate(), 0)):
        kit.put(s, name, c, over)
    city.put_steps_out(s)
    return s, 'MEDALI: brick and plaster, awnings, gold planes, the Treasure Eatery in the middle'
