import hisui_kit
import hisui_plants as plants
import paldea_kita as kita
from hisui import waterfall


def make(general):
    s = kita.field('Onimount', kita.MOUNT, (plants.fir, 'mountain cedars'), general)
    kita.court(s)
    hisui_kit.mouths(s)
    waterfall(s, 2, 4, 'high waterfall')
    s.squeeze(3)
    kita.gates(s)
    kita.put(s, 'bed of straw', 'cold hearth', 'stone lantern', 'sign', 'bench', 'bush')
    plants.boulders(s, (0, 1, 2))
    return s, 'ONI MOUNTAIN: cedars below, bare violet-grey rock above, steps with moss'
