import hisui_plants as plants
import hisui_under as under
from build import Layer
from paldea import KIT_COLOURS

FLOOR = 'e4d4c0 c4ac94 a08874 80685c 604c48'
ROCK = under.rock(FLOOR, 'dcc0a0 b49074 8c6854 6c4c44 503838 382830', line_='2c2024', hole='181018')
SEA = 'ffffff e4fcfc 84d4d0 54b0b4 347c8c 64bcc0 2c5c74 3c8c9c 2c6878 28546c b4ecf0 b4ecf0 50a4ac 3c8c9c c4ac94'.split()


def make(general):
    s = under.cave('PaldeaCavern', {'rock': ROCK, 'sea': SEA, 'kit': KIT_COLOURS.split(), 'lit': under.lit(FLOOR, 'fff0c0', .6, .3)}, {'gem': under.gems(ROCK)}, general)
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
    under.lumps(s, ('blue', 'red'))
    under.glitter(s, ('blue', 'red', 'gold'))
    return s, 'ALFORNADA CAVERN: warm brown rock, green water, crystals blue and red'
