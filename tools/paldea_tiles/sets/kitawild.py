import hisui_plants as plants
import paldea_kita as kita
from hisui import waterfall


def make(general):
    s = kita.field('Kitawild', kita.WILD, (plants.oak, 'wind oaks'), general)
    waterfall(s, 2, 4, 'high waterfall')
    s.squeeze(3)
    kita.put(s, 'standing stone', 'low standing stone', 'stone lantern', 'sign', 'bench', 'bush')
    plants.in_water(s, 'reeds', plants.reeds(), 'leaf', 'water')
    plants.boulders(s, (0, 1, 2))
    return s, 'KITAKAMI WILDS: wide windy grass, a lake with islets, the GRACIOUS STONES'
