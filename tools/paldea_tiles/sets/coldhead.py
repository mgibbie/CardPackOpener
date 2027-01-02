import hisui_plants as plants
import hisui_under as under
import paldea_kita as kita
import paldea_zero as zero

FLOOR = 'b4d4d0 90b4b8 7094a0 547484 3c586c'
ROCK = under.rock(FLOOR, 'c4e0e0 98bcc4 7094a4 4c6c84 345068 243a50', line_='182838', hole='0c1420')
SEA = 'ffffff e8fffc 9cf0e0 60d0cc 38a0b0 80e0d8 305878 50b8c0 388ca0 28708c e8ffff e8ffff 58c4c4 50b8c0 90b4b8'.split()


def make(general):
    s = under.cave('PaldeaColdhead', {'rock': ROCK, 'sea': SEA, 'kit': kita.RED.split(), 'lit': under.lit(FLOOR, 'e8fff8', .6, .3)}, {'zero': zero.ZERO_COLOURS}, general)
    s.shown = '.m'
    under.floors(s), under.roof(s), under.shelf(s), under.walls(s)
    under.hisui.stairs(s, 'S', 'steps in the rock')
    under.water(s)
    under.hisui.waterfall(s, 2, 2, 'low waterfall')
    under.ovals(s, 'round light from above', ((5, 4), (3, 3)))
    under.way_out(s), under.mouths(s)
    plants.boulders(s, (0, 1, 2))
    under.needles(s)
    s.squeeze(3)
    zero.stuff(s, ['small crystals', 'crystals'])
    kita.put(s, 'stone lantern')
    return s, 'CHILLING WATERHEAD: cold blue-green rock, a stream under the mountain'
