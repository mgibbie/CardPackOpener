import hisui
from build import Layer
from hisui import ground, sea
import hisui_glacier
from paldea import Paldea, land
import hisui_kit
import hisui_plants
import hisui_frost as frost
import paldea_city as city
import paldea_kit as kit
import paldea_ruins as ruins
import paldea_snow as snow
from paldea_snow import SNOW


def make(general):
    s = Paldea('gTileset_PaldeaHighpeak', SNOW, {'ice': frost.ICE_COLOURS}, general)
    s.shown = '.d'
    land(s, holds=True)
    s.letters['.']['name'] = 'snow'
    hisui_plants.trees(s, hisui_plants.snow_fir, name='firs under snow')
    hisui_glacier.snow_sheet(s)
    ground(s, 'b', 'sand')
    ground(s, '#', 'paving')
    sea(s)
    hisui_kit.mouths(s)
    s.squeeze(3)
    hisui.waterfall(s, 2, 4, 'high waterfall')
    ruins.put_bridge(s, 'broad stone bridge', 6, 'x', 4)
    ruins.put_bridge(s, 'causeway', 6, 'y', 5)
    s.squeeze(3)
    for name, c, over in (('sign', kit.sign(), 0), ('bench', kit.bench(), 0), ('red gate', snow.gate(), 1), ('blue gate', snow.gate('c', 'C'), 1)):
        kit.put(s, name, c, over)
    hisui_plants.boulders(s, (0, 1, 2))
    city.put_steps_out(s)
    hisui_plants.in_water(s, 'rock in the sea', hisui_plants.boulder(1), 'rock', 'sea')
    return s, 'the top of PALDEA and its cold N shore: snow, a stream, grey sand, the sea'
