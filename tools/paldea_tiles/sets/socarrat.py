import hisui
from build import Layer
from hisui import ground
from paldea import Paldea, land
import hisui_kit
import hisui_plants
import paldea_kit as kit
import paldea_lake as lake
import paldea_plants as plants
import paldea_ruins as ruins
from paldea_lake import NEEDLES


def make(general):
    s = Paldea('gTileset_PaldeaSocarrat', NEEDLES, {}, general)
    s.shown = '.d'
    land(s, holds=True)
    hisui_plants.trees(s, hisui_plants.fir, name='dark pines')
    ground(s, 's', 'snow')
    hisui.waterfall(s, 2, 4, 'high waterfall')
    s.thing('old door', [Layer(ruins.door(), 'rock')], 0, door=(1, 2), on=True)
    s.squeeze(3)
    s.thing('shell rock', [Layer(lake.shell(), 'rock')], 1, on=True)
    s.squeeze(3)
    ruins.put_bridge(s, 'broad stone bridge', 6, 'x', 4)
    s.thing('column', [Layer(ruins.column(), 'rock')], 2, on=True)
    s.thing('broken column', [Layer(ruins.column('broken'), 'rock')], 1, on=True)
    s.thing('fallen column', [Layer(ruins.column('fallen'), 'rock')], 0, on=True)
    for name, c, over in (('sign', kit.sign(), 0), ('bench', kit.bench(), 0)):
        kit.put(s, name, c, over)
    s.thing('bush', [Layer(hisui_plants.bush(), 'leaf')], 0, on=True)
    s.thing('stump', [Layer(hisui_plants.stump(), 'leaf')], 0, on=True)
    hisui_plants.boulders(s, (0, 1, 2))
    hisui_plants.in_water(s, 'reeds', hisui_plants.reeds(), 'leaf', 'water')
    return s, 'the SOCARRAT TRAIL: dark pines, a floor of needles, rocks wound like shells, snow from the E'
