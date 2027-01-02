import hisui_kit
import hisui_plants as plants
import hisui_timber as timber
import paldea_kita as kita
import ransei
import ransei_castle as castles
from build import Layer
from hisui import waterfall


def make(general):
    s = ransei.kingdom('AuroraRavine', ransei.AURORA_RAVINE, (plants.fir, 'pines'), general)
    s.shown = '.d'
    waterfall(s, 2, 4, 'high waterfall')
    waterfall(s, 3, 3, 'broad waterfall')
    hisui_kit.mouths(s)
    ransei.steps_over(s)
    s.squeeze(3)
    kita.put(s, 'sign', 'bush', 'bench', 'stone lantern')
    plants.in_water(s, 'reeds', plants.reeds(), 'leaf', 'water')
    plants.boulders(s, (0, 1, 2))
    return s, 'the ravine of AURORA: steps of warm rock, falls, red flowers, flat stones over the stream'
