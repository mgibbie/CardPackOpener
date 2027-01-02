import hisui_plants as plants
import hisui_under as under
import paldea_terra as terra
import paldea_zero as zero
from paldea import KIT_COLOURS

FLOOR = '8ca4cc 6c84b4 50649c 3c4c80 2c3864'
ROCK = under.rock(FLOOR, 'a0b8e0 7c94c8 5c70a8 445488 303c68 20284c', line_='141c3c', hole='0a0e24')
SEA = 'ffffff dcf4ff 84c0f0 5094d8 3468ac 6cacec 284880 4884c8 3464a0 284c84 c0ecff c0ecff 5898dc 4884c8 6c84b4'.split()


def make(general):
    s = under.cave('PaldeaChargestone', {'rock': ROCK, 'sea': SEA, 'kit': KIT_COLOURS.split(), 'lit': under.lit(FLOOR, 'd0f0ff', .6, .3)}, {'zero': terra.BLUE}, general)
    s.shown = '.m'
    under.floors(s), under.roof(s), under.shelf(s), under.walls(s)
    under.hisui.stairs(s, 'S', 'steps in the rock')
    under.water(s)
    under.ovals(s, 'glow on the floor', ((5, 4), (7, 6), (3, 3)))
    under.way_out(s), under.mouths(s)
    plants.boulders(s, (0, 1, 2))
    s.squeeze(3)
    zero.stuff(s, ['small crystals', 'crystals', 'great crystals'])
    terra.put(s, 'drinks machine')
    return s, 'CHARGESTONE CAVERN: night-blue rock, stones that hum and glow'
