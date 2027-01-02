from build import Layer
from hisui import ground
from paldea import Paldea, land
import hisui_plants
import paldea_city as city
import paldea_coast as coast
import paldea_farm as farm
import paldea_garden as garden
import paldea_heath as heath
import paldea_houses as houses
import paldea_kit as kit
import paldea_plants as plants


def make(general):
    s = Paldea('gTileset_PaldeaAlfornada', heath.HEATH, {'house': heath.CORAL, 'pine': plants.bank(heath.HEATH, 'a4b85c 6c8c48 44643c 2c4434', 'c8a078 9c6c50 6c4840 382828'), 'heather': plants.bank(heath.HEATH, *heath.HEATHER)}, general)
    s.shown = '.#'
    land(s, (plants.pine, 'umbrella pines'))
    s.letters['T'] = {**s.letters['T'], 'trees': hisui_plants._grove(s, plants.pine(), 'pine', ',fd', 'lawn')}
    garden.beds(s, 'e', '*', 'p', 'heather', 'heather')
    ground(s, '#', 'cobbles')
    kit.fences(s)
    farm.put_gym(s, 'r', 'q')
    kit.put(s, 'CENTER', kit.centre(), 1)
    s.squeeze(3)
    houses.put(s, 'house', '.wdw.', chimney=0)
    houses.put(s, 'house with an upper floor', '.wd.', '.bw.', chimney=3)
    houses.put(s, 'small house', '.dw.')
    city.put_block(s, 'town house', '.wdoow.', ('.wbbw' + 'w.', '.wwwww.'), chimneys=(0, 5))
    s.squeeze(4)
    kit.put(s, 'kiln', heath.kiln(), 1)
    kit.put(s, 'pillar', heath.pillar(), 4)
    s.fitted('battle court', [Layer(coast.court(), 'kit')], walk={(x, y) for x in range(10) for y in range(6)}, on=0)
    for name, c, over in (('lamp', kit.lamp(), 1), ('sign', kit.sign(), 0), ('bench', kit.bench(), 0), ('blue jars', heath.jars(), 0), ('red jars', heath.jars('r', 'q'), 0), ('flower pot', kit.pot('c', 'C'), 0)):
        kit.put(s, name, c, over)
    city.put_steps_out(s, ground='cobbles')
    s.squeeze(4)
    s.thing('bush', [Layer(hisui_plants.bush(), 'leaf')], 0, on=True)
    hisui_plants.boulders(s, (0, 1))
    return s, 'ALFORNADA: coral roofs and blue doors on a steep white hill, a kiln, jars'
