from build import Layer
from hisui import KIT_COLOURS
import hisui_under as under
import hisui_bones as bones
import hisui_plants as plants

FLOOR = 'ceaa8a b89078 a07860 846050 644840'
ROCK = under.rock(FLOOR, 'dcb08c b8846a 946454 704a44 543638 3e2a2e')
SEA = 'ffffff e4f8f8 68a8b4 5890a0 2c5c74 68a8b4 2c5c74 40788c 2c5c74 2c5c74 a8dce0 a8dce0 50889c 40788c c0a07c'.split()


def make(general):
    s = under.cave('HisuiGrotto', {'rock': ROCK, 'sea': SEA, 'kit': KIT_COLOURS.split(), 'lit': under.lit(FLOOR)}, {'bone': bones.BONE}, general)
    s.shown = '.m'
    under.floors(s)
    under.roof(s)
    under.shelf(s)
    under.walls(s)
    under.hisui.stairs(s, 'S', 'steps in the rock')
    under.water(s)
    under.ovals(s, 'round light from above')
    under.way_out(s)
    under.mouths(s)
    bones.put(s)
    plants.boulders(s, (0, 1, 2))
    under.needles(s)
    s.thing('column of the cave', [Layer(under.grown(2, 4), 'rock')], 2, on=True)
    under.rubble(s)
    under.torches(s)
    return s, 'a hollow of red-brown rock: two great skulls, old ribs, cracks full of red ore, a high shelf, torches'
