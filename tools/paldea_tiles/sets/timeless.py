import hisui_kit
import hisui_plants as plants
import paldea_kita as kita


def make(general):
    s = kita.field('Timeless', kita.WOODS, (plants.fir, 'black firs'), general)
    hisui_kit.mouths(s)
    s.squeeze(3)
    kita.put(s, 'old cedar', 'sign', 'bush', 'stone lantern')
    plants.in_water(s, 'reeds', plants.reeds(), 'leaf', 'water')
    plants.boulders(s, (0, 1, 2), moss=True)
    return s, 'TIMELESS WOODS: blue dusk under black firs, trunks as thick as a house, pale flowers'
