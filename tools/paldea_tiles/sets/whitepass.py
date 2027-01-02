import hisui_kit
import hisui_plants as plants
import paldea_kita as kita
import paldea_zero as zero


def make(general):
    s = kita.field('Whitepass', kita.PASS, (plants.bare, 'dead trees'), general, {'zero': zero.ZERO_COLOURS})
    hisui_kit.mouths(s)
    s.squeeze(3)
    kita.gates(s, ring=False)
    zero.stuff(s, ['small crystals', 'crystals'])
    kita.put(s, 'steam vent', 'sign', 'stone lantern', 'bush')
    plants.boulders(s, (0, 1, 2))
    return s, 'INFERNAL PASS and CRYSTAL POOL: white rock that is warm, steam, red gates, water that shines from below'
