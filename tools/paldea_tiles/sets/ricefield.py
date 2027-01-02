import hisui_kit
import hisui_plants as plants
import paldea_kita as kita
from hisui import ground, waterfall


def make(general):
    s = kita.field('Ricefield', kita.RICE, (plants.fir, 'cedars'), general, {'shrine': kita.SHRINE})
    s.shown = '.d'
    ground(s, '#', 'paving')
    kita.houses_(s, 'small shrine')
    s.squeeze(3)
    kita.gates(s, ring=False)
    hisui_kit.mouths(s)
    waterfall(s, 2, 4, 'high waterfall')
    s.squeeze(3)
    kita.put(s, 'coach stop', 'apple tree', 'broad hero', 'long hero', 'crested hero', 'stone lantern', 'scarecrow', 'crate', 'sign', 'bench', 'bush')
    plants.in_water(s, 'rice', kita.rice(), 'leaf', 'water')
    plants.boulders(s, (0, 1, 2))
    return s, 'KITAKAMI, the S: rice and apples in the evening light, dark cedars, red gates, a shrine'
