import hisui_plants as plants
import hisui_under as under
import paldea_terra as terra
from paldea import KIT_COLOURS

FLOOR = 'e4c088 cc9c64 a47448 785038 543830'
ROCK = under.rock(FLOOR, 'f4d09c d09c68 a07048 704c3c 4c3434 30242c', line_='28181c', hole='140c14')
SEA = 'ffffff dcf8f4 84d0d4 50a0b4 34708c 6cbcc4 2c4864 4890a4 34687c 285068 c0f0f0 c0f0f0 58a8b8 4890a4 cc9c64'.split()


def make(general):
    s = under.cave('PaldeaTorchlit', {'rock': ROCK, 'sea': SEA, 'kit': KIT_COLOURS.split(), 'lit': under.lit(FLOOR, 'fcd060', .6, .3)}, {}, general)
    s.shown = '.m'
    under.floors(s), under.roof(s), under.shelf(s), under.walls(s)
    under.hisui.stairs(s, 'S', 'steps in the rock')
    under.water(s)
    under.ovals(s, 'light of a torch', ((5, 4), (3, 3)))
    under.way_out(s), under.mouths(s)
    plants.boulders(s, (0, 1, 2))
    s.squeeze(3)
    terra.put(s, 'torch', 'square stone')
    return s, 'the TORCHLIT LABYRINTH: yellow stone, torches nobody lit'
