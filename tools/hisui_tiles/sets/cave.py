from build import Layer
from hisui import KIT_COLOURS
import hisui_under as under
import hisui_bones as bones
import hisui_plants as plants

FLOOR = 'd2b28a c0a07c ae8e6c 947658 74583e'
ROCK = under.rock(FLOOR, 'e2c698 c69e74 a27e5a 7e5e46 604836 4a382e')
SEA = 'ffffff e4f8f8 68a8b4 5890a0 2c5c74 68a8b4 2c5c74 40788c 2c5c74 2c5c74 a8dce0 a8dce0 50889c 40788c c0a07c'.split()


def make(general):
    s = under.cave('HisuiCave', {'rock': ROCK, 'sea': SEA, 'kit': KIT_COLOURS.split(), 'lit': under.lit(FLOOR)}, {'gem': under.gems(ROCK)}, general)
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
    under.lumps(s)
    under.glitter(s)
    s.thing('giant boulder', [Layer(bones.giant(), 'rock')], 2, on=True)
    s.thing('giant boulder, broken', [Layer(bones.giant(True), 'rock')], 1, [(1, 2), (2, 2), (1, 3), (2, 3), (1, 1), (2, 1)], on=True)
    plants.boulders(s, (0, 1, 2))
    under.needles(s)
    s.thing('column of the cave', [Layer(under.grown(2, 4), 'rock')], 2, on=True)
    under.rubble(s)
    under.torches(s)
    return s, 'brown caves: walls with ore, a high shelf, still water; the giant boulder, torches lit and cold'
