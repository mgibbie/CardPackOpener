import hisui_kit
import hisui_plants as plants
import paldea_kita as kita


def make(general):
    s = kita.field('Kitahall', kita.RICE, (plants.fir, 'cedars'), general, {'shrine': kita.SHRINE, 'teal': kita.TEAL}, water=False)
    s.shown = '.#'
    kita.court(s)
    kita.houses_(s, 'SHRINE', 'teal house')
    s.squeeze(3)
    kita.gates(s)
    hisui_kit.mouths(s)
    s.squeeze(3)
    kita.put(s, 'drum tower', 'mask stall', 'sweet stall', 'paper lantern', 'stone lantern', 'sign', 'bench', 'bush')
    plants.boulders(s, (1, 2))
    return s, 'KITAKAMI HALL: a paved yard, stalls with masks, lanterns, a tower with a drum, the shrine'
