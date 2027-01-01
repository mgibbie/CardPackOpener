from build import Layer
import hisui_plants as plants
import hisui_under as under
from paldea import KIT_COLOURS

FLOOR = 'd4dce4 b4c0cc 98a4b4 788498 5c687c'
ROCK = under.rock(FLOOR, 'c8d8e8 9cb0c8 74889c 58687c 445064 343c50', line_='222838', hole='141824')
SEA = 'ffffff e4fcfc 8cd8e8 58b0d4 3478ac 6cb8d8 2c5c94 3c88bc 2c6498 285484 b4ecf4 b4ecf4 50a0cc 3c88bc b4c0cc'.split()


def make(general):
    s = under.cave('PaldeaInlet', {'rock': ROCK, 'sea': SEA, 'kit': KIT_COLOURS.split(), 'lit': under.lit(FLOOR, 'fff4c8', .6, .3)}, {'gem': under.gems(ROCK)}, general)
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
    s.thing('column of the cave', [Layer(under.grown(2, 4), 'rock')], 2, on=True)
    s.thing('broad column of the cave', [Layer(under.grown(3, 5, seed=2), 'rock')], 3, on=True)
    under.rubble(s)
    under.glitter(s, ('blue',))
    return s, 'INLET GROTTO: blue-grey rock, pools, light through holes in the roof'
