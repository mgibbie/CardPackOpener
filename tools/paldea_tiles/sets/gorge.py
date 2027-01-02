import hisui_kit
import hisui_plants as plants
import paldea_kita as kita
import paldea_north as north
import paldea_plants
import paldea_ruins as ruins
from hisui import waterfall


def make(general):
    s = kita.field('Gorge', kita.GORGE, (plants.fir, 'deep cedars'), general, {'cane': paldea_plants.bank(kita.GORGE, 'c4dc80 8cb450 588044 34583c'), 'straw': kita.STRAW})
    plants.species(s, 'B', north.bamboo, 'cane')
    kita.court(s)
    hisui_kit.mouths(s)
    waterfall(s, 2, 4, 'high waterfall')
    s.squeeze(3)
    kita.houses_(s, 'farm')
    s.things['farm'].pop('door', None)                     # the hut of the fisher: nobody is at home
    ruins.put_bridge(s, 'broad stone bridge', 6, 'x', 3)
    s.squeeze(4)
    kita.put(s, 'FALLEN HORN')
    kita.gates(s, walk=False)
    s.squeeze(4)
    kita.put(s, 'sweet stall', 'sign', 'bush', 'radishes')
    plants.in_water(s, 'rock in the river', plants.boulder(1), 'rock', 'water')
    plants.boulders(s, (0, 1, 2))
    return s, 'FELLHORN GORGE and MOSSFELL CONFLUENCE: moss, a green river round tables of stone, the FALLEN HORN'
