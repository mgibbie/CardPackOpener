import hisui_kit
import hisui_plants
import paldea_kit as kit
import paldea_zero as zero
from hisui import waterfall
from paldea import Paldea, land


def make(general):
    s = Paldea('gTileset_PaldeaZerolow', zero.LOW, {'zero': zero.ZERO_COLOURS}, general)
    land(s, (hisui_plants.fir, 'dark firs'))
    s.squeeze(3)
    zero.stuff(s, ['research station', 'small crystals', 'crystals', 'great crystals', 'crystal tree'])
    s.squeeze(3)
    hisui_kit.mouths(s)
    waterfall(s, 2, 4, 'high waterfall')
    s.thing('bush', [zero.Layer(hisui_plants.bush(), 'leaf')], 0, on=True)
    hisui_plants.boulders(s, (0, 1, 2))
    hisui_plants.in_water(s, 'rock in the water', hisui_plants.boulder(1), 'rock', 'water')
    return s, 'AREA ZERO, the low meadow: dark green in the shade of the wall, crystals as high as trees'
