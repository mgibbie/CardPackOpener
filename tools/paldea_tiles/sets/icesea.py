from build import Layer
from hisui import ground, sea
from paldea import Paldea, land
import hisui_plants
import paldea_kit as kit
import paldea_plants as plants
from paldea_snow import SNOW
import hisui_frost as frost
import hisui_snow


def make(general):
    s = Paldea('gTileset_PaldeaIcesea', SNOW, {'ice': frost.ICE_COLOURS}, general)
    s.shown = '.b'
    land(s, water=False, holds=True)
    ground(s, 'b', 'sand')
    sea(s)
    hisui_plants.trees(s, hisui_plants.snow_fir, name='firs under snow')
    s.letters['.']['name'] = 'snow'
    s.squeeze(3)
    s.thing('block of ice', [Layer(hisui_snow.slab(3, 3), 'ice')], 1, on=True)
    s.thing('great block of ice', [Layer(hisui_snow.slab(5, 4), 'ice')], 2, on=True)
    kit.put(s, 'sign', kit.sign(), 0)
    hisui_plants.boulders(s, (0, 1, 2))
    hisui_plants.in_water(s, 'rock in the sea', hisui_plants.boulder(1), 'rock', 'sea')
    return s, 'the N sea: bare islands under snow, blocks of ice that ran aground'
