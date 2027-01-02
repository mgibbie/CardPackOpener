import hisui_kit
import hisui_plants as plants
import paldea_terra as terra
from hisui import ground, waterfall


def make(general):
    s = terra.dome('Terracanyon', terra.CANYON, general)
    terra.glass(s)
    plants.species(s, 'A', plants.fir)
    ground(s, '#', 'paving')
    hisui_kit.mouths(s)
    waterfall(s, 2, 4, 'high waterfall')
    s.squeeze(3)
    terra.stops(s)
    plants.boulders(s, (0, 1, 2, 3))
    return s, 'the CANYON BIOME: red rock in steps, turquoise water, behind glass'
