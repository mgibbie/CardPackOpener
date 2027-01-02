from build import Layer
import hisui_glacier
from paldea import Paldea, land
import hisui_kit
import hisui_plants
import hisui_frost as frost
import paldea_coast as coast
import paldea_farm as farm
import paldea_kit as kit
import paldea_ruins as ruins
import paldea_snow as snow
from paldea_snow import SNOW


def make(general):
    s = Paldea('gTileset_PaldeaGlaseado', SNOW, {'ice': frost.ICE_COLOURS}, general)
    s.shown = '.d'
    land(s, holds=True)
    s.letters['.']['name'] = 'snow'
    hisui_plants.trees(s, hisui_plants.snow_fir, name='firs under snow')
    hisui_glacier.snow_sheet(s)
    hisui_kit.mouths(s)
    s.squeeze(3)
    kit.put(s, 'CENTER', kit.centre(), 1)
    farm.put_gym(s, 'c', 'C')
    s.squeeze(3)
    s.thing('rock finger', [Layer(snow.finger(), 'rock')], 6, on=True)
    s.squeeze(3)
    s.thing('column', [Layer(ruins.column(), 'rock')], 2, on=True)
    s.thing('broken column', [Layer(ruins.column('broken'), 'rock')], 1, on=True)
    s.squeeze(4)
    for name, c, over in (('sign', kit.sign(), 0), ('bench', kit.bench(), 0), ('red gate', snow.gate(), 1), ('blue gate', snow.gate('c', 'C'), 1)):
        kit.put(s, name, c, over)
    hisui_plants.boulders(s, (0, 1, 2))
    return s, 'GLASEADO MOUNTAIN: snow with lilac shade, plum rock, ice one slides on, the hall of the GYM'
