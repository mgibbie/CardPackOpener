import hisui_plants as plants
import hisui_under as under
from build import Layer
from paldea import KIT_COLOURS

FLOOR = 'dce0e4 b8bcc8 949aac 747a90 585c74'
ROCK = under.rock(FLOOR, 'dce4ec b0b8cc 888ea8 646884 4c4c68 343448', line_='24243a', hole='141420')
SEA = 'ffffff e4fcfc a4ecec 74c8d0 4890a8 8cdce0 3c6c90 58a8bc 40789c 386890 d8ffff d8ffff 68b8c8 58a8bc b8bcc8'.split()


def make(general):
    s = under.cave('PaldeaColdcave', {'rock': ROCK, 'sea': SEA, 'kit': KIT_COLOURS.split(), 'lit': under.lit(FLOOR, 'f4fcff', .6, .3)}, {'gem': under.gems(ROCK)}, general)
    s.shown = '.m'
    under.floors(s)
    under.roof(s)
    under.shelf(s)
    under.walls(s)
    under.hisui.stairs(s, 'S', 'steps in the rock')
    under.water(s)
    under.ovals(s, 'round light from above', ((5, 4), (7, 6), (3, 3)))
    under.way_out(s)
    under.mouths(s)
    plants.boulders(s, (0, 1, 2))
    under.needles(s)
    s.squeeze(3)
    s.thing('broad column of the cave', [Layer(under.grown(3, 5, seed=4), 'rock')], 3, on=True)
    under.lumps(s, ('blue',))
    under.glitter(s, ('blue', 'gold'))
    return s, 'the caves under the high pass: grey rock, warm pale water, blue crystals'
