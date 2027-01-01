from build import Layer
from hisui import KIT_COLOURS
import hisui_under as under
import hisui_drawn as drawn
import hisui_plants as plants

FLOOR = 'd0c4ac bcae96 a89a84 8c7e6c 6e6256'
ROCK = under.rock(FLOOR, 'ded4c0 c2b6a2 a69a88 847a6e 625a54 4a4442')
SEA = 'ffffff e4f8f8 68a8b4 5890a0 2c5c74 68a8b4 2c5c74 40788c 2c5c74 2c5c74 a8dce0 a8dce0 50889c 40788c bcae96'.split()
PAINT = '322a2a e8dfcc d2c8b4 bcb09c a09484 7e7468 5c544e d8805c b85840 8c3c32 f8ecc8 dcc894 3a2a2a'.split()


def make(general):
    s = under.cave('HisuiPortal', {'rock': ROCK, 'sea': SEA, 'kit': KIT_COLOURS.split(), 'lit': under.lit(FLOOR)}, {'drawn': PAINT}, general)
    s.shown = '.m'
    under.floors(s)
    under.roof(s)
    under.shelf(s)
    under.walls(s, faces=drawn.CUT)
    under.hisui.stairs(s, 'S', 'steps in the rock')
    under.ovals(s, 'round light from above')
    under.way_out(s)
    under.mouths(s)
    drawn.slabs(s)
    under.on_wall(s, 'row of figures that look up to a sun', drawn.frieze(), 'drawn')
    plants.boulders(s, (0, 1))
    under.rubble(s)
    under.torches(s)
    return s, 'the passage of cut stone: slabs with great POKéMON that look up, a hall half-way, steps from floor to floor'
