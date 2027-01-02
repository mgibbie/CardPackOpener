import hisui_kit
import hisui_plants as plants
import hisui_under as under
import paldea_kita as kita
from paldea import KIT_COLOURS

FLOOR = 'e0c8a4 c4a480 a08060 7c6050 5c4844'
ROCK = under.rock(FLOOR, 'e8ccac c4a088 9c7868 745454 543c48 3c2c3c', line_='2c202c', hole='180f18')
SEA = 'ffffff e8fcf8 a8e0dc 78bcc4 4c8498 90d0d0 406478 6ca8b4 4c7888 3c6078 dcfcf8 dcfcf8 70b4c0 6ca8b4 c4a480'.split()


def make(general):
    s = under.cave('PaldeaKitacave', {'rock': ROCK, 'sea': SEA, 'kit': kita.RED.split(), 'lit': under.lit(FLOOR)}, {}, general)
    s.shown = '.m'
    under.floors(s), under.roof(s), under.shelf(s), under.walls(s)
    under.hisui.stairs(s, 'S', 'steps in the rock')
    under.water(s)
    under.ovals(s, 'round light from above', ((5, 4), (3, 3)))
    under.way_out(s), under.mouths(s)
    plants.boulders(s, (0, 1, 2))
    under.needles(s)
    s.squeeze(3)
    kita.put(s, 'bed of straw', 'cold hearth', 'stone lantern', 'paper lantern', 'crate')
    return s, 'the caves of KITAKAMI: warm brown rock, teeth of stone'
