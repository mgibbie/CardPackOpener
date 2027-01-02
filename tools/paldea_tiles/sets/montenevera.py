from build import Layer
from hisui import ground
from paldea import Paldea, land
import hisui_plants
import paldea_city as city
import paldea_coast as coast
import paldea_farm as farm
import paldea_houses as houses
import paldea_kit as kit
import paldea_snow as snow
import paldea_star as star
from paldea_snow import LODGE, SNOW


def make(general):
    s = Paldea('gTileset_PaldeaMontenevera', SNOW, {'house': LODGE, 'star': star.bank('navi')}, general)
    s.shown = '.#'
    land(s, water=False, holds=True)
    s.letters['.']['name'] = 'snow'
    hisui_plants.trees(s, hisui_plants.snow_fir, name='firs under snow')
    ground(s, '#', 'paving')
    s.thing('stage', [Layer(star.stage(), 'star')], 0)
    s.thing('loudspeakers', [Layer(star.speakers(), 'star')], 1)
    s.squeeze(3)
    houses.put(s, 'timber house', '.wdw.')
    houses.put(s, 'timber house with an upper floor', '.wdw.', '.wbw.', chimney=0)
    houses.put(s, 'timber shop', '.odoo.')
    s.squeeze(3)
    kit.put(s, 'CENTER', kit.centre(), 1)
    farm.put_gym(s, 'C', 'V')
    s.squeeze(4)
    for name, c, over in (('red lantern', snow.lantern(), 1), ('blue lantern', snow.lantern('c', 'C'), 1), ('yellow lantern', snow.lantern('y', 't'), 1), ('sign', kit.sign(), 0), ('bench', kit.bench(), 0)):
        kit.put(s, name, c, over)
    s.thing('gravestone', [Layer(snow.grave(), 'rock')], 0, on=True)
    s.thing('square gravestone', [Layer(snow.grave(1), 'rock')], 0, on=True)
    hisui_plants.boulders(s, (0, 1))
    city.put_steps_out(s)
    return s, 'MONTENEVERA: dark timber under snow, paper lanterns, a stage, old graves'
