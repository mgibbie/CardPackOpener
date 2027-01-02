import hisui_plants as plants
import paldea_kita as kita
import paldea_ruins as ruins
from hisui import ground, waterfall


def make(general):
    s = kita.field('Mossui', kita.RICE, (plants.fir, 'cedars'), general, {'straw': kita.STRAW, 'teal': kita.TEAL})
    s.shown = '.d'
    kita.houses_(s, 'farm', 'long farm', 'teal house', 'shop', 'COMMUNITY CENTER')
    s.squeeze(3)
    kita.put(s, 'CENTER')
    waterfall(s, 2, 4, 'high waterfall')
    ruins.put_bridge(s, 'broad stone bridge', 6, 'x', 3)
    s.squeeze(3)
    kita.put(s, 'stone lantern', 'paper lantern', 'scarecrow', 'crate', 'sign', 'bench', 'bush', 'radishes')
    plants.in_water(s, 'rice', kita.rice(), 'leaf', 'water')
    plants.boulders(s, (0, 1, 2))
    return s, 'MOSSUI TOWN: farms under straw, houses under teal tiles, radishes, a river'
