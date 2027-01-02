import hisui_plants
import paldea_kit as kit
import paldea_zero as zero
from hisui import waterfall
from paldea import Paldea, land


def make(general):
    s = Paldea('gTileset_PaldeaZerorim', zero.RIM, {'zero': zero.ZERO_COLOURS}, general)
    land(s, (hisui_plants.birch, 'thin birches'))
    s.squeeze(3)
    zero.stuff(s, ['ZERO GATE', 'lift house', 'small crystals', 'crystals', 'dish aerial'])
    s.squeeze(3)
    kit.put(s, 'sign', kit.sign())
    s.thing('bush', [zero.Layer(hisui_plants.bush(), 'leaf')], 0, on=True)
    hisui_plants.boulders(s, (0, 1, 2))
    hisui_plants.in_water(s, 'rock in the water', hisui_plants.boulder(1), 'rock', 'water')
    return s, 'the crater rim at the ZERO GATE: pale grass, a wall of grey-violet rock, a hall of blue glass'
