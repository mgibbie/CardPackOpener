import hisui_plants as plants
import hisui_under as under
from build import Layer
from paldea import KIT_COLOURS
import paldea_mine as mine

FLOOR = 'd8c4a0 b89c78 94785c 745c4c 54443c'
ROCK = under.rock(FLOOR, 'f0d09c c89c68 987048 704c38 503430 342428', line_='241c20', hole='14101a')
SEA = 'ffffff e4fcfc 94c8d0 6498a8 44708c 7cb0bc 34546c 4c8498 38607c 30506c c4e8f0 c4e8f0 5c90a4 4c8498 b89c78'.split()


def make(general):
    s = under.cave('PaldeaMine', {'rock': ROCK, 'sea': SEA, 'kit': KIT_COLOURS.split(), 'mine': mine.MINE_COLOURS, 'lit': under.lit(FLOOR, 'fcd868', .6, .3)}, {'gem': under.gems(ROCK)}, general)
    s.shown = '.m'
    under.floors(s)
    under.roof(s)
    under.shelf(s)
    under.walls(s)
    under.hisui.stairs(s, 'S', 'steps in the rock')
    under.water(s)
    under.ovals(s, 'lamp light', ((5, 4), (3, 3)))
    under.way_out(s)
    under.mouths(s)
    plants.boulders(s, (0, 1, 2))
    s.squeeze(3)
    mine.put(s, 'pit props', mine.prop(), 2, open_=((1, 2),), on=True)
    for name, c, over in (('truck of ore', mine.truck(), 1), ('truck of coal', mine.truck('c'), 1), ('spoil heap', mine.heap(), 1), ('coal heap', mine.heap('c', 5), 1), ('lantern', mine.lantern(), 1)):
        mine.put(s, name, c, over)
    under.lumps(s, ('red',))
    under.glitter(s, ('red', 'gold'))
    return s, 'the mines of EAST PROVINCE, AREA THREE: yellow rock, props, trucks, lanterns'
