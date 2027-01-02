import hisui_kit
import hisui_plants as plants
import paldea_kita as kita
import paldea_north as north
import paldea_plants


def make(general):
    s = kita.field('Revelers', kita.RICE, (plants.fir, 'cedars'), general, {'cane': paldea_plants.bank(kita.RICE, 'd4e088 a0b850 688840 3c5c3c')})
    plants.species(s, 'B', north.bamboo, 'cane')
    kita.court(s)
    hisui_kit.mouths(s)
    s.squeeze(3)
    kita.gates(s)
    kita.put(s, 'paper lantern', 'stone lantern', 'sign', 'bench', 'bush')
    plants.boulders(s, (0, 1, 2))
    return s, 'REVELER\'S ROAD: cedars and bamboo, one red gate after the other, lanterns'
