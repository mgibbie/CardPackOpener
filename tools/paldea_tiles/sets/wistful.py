import hisui_kit
import hisui_plants as plants
import paldea_kita as kita
import paldea_plants


def make(general):
    s = kita.field('Wistful', kita.GRASS, (plants.birch, 'birches'), general, {'violet': paldea_plants.bank(kita.GRASS, kita.VIOLET, '948474 6c5c58 4c4048 302830')})
    plants.species(s, 'P', plants.cherry, 'violet')
    s.squeeze(3)
    kita.gates(s, ring=False)
    hisui_kit.mouths(s)
    kita.put(s, 'stone lantern', 'sign', 'bench', 'bush')
    plants.in_water(s, 'reeds', plants.reeds(), 'leaf', 'water')
    plants.boulders(s, (0, 1, 2))
    return s, 'WISTFUL FIELDS: pale grass that runs like water, birches, violet wisteria over a pond'
