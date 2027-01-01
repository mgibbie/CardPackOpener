import hisui_plants as plants
import hisui_under as under
from build import Layer
from paldea import KIT_COLOURS

FLOOR = 'f4ecc8 dccca0 bca47c 947c60 74604c'
ROCK = under.rock(FLOOR, 'fcf4d8 e4d0a8 c4a480 9c7c64 745850 50403c', line_='38282c', hole='201418')
SEA = 'ffffff e4fcfc a4ecec 74d0d8 4898b4 8ce4e8 3c7098 58b0c8 407ca0 386c94 d8ffff d8ffff 68c0cc 58b0c8 dccca0'.split()


def make(general):
    s = under.cave('PaldeaHollow', {'rock': ROCK, 'sea': SEA, 'kit': KIT_COLOURS.split(), 'lit': under.lit(FLOOR, 'fffff0', .7, .4)}, {'gem': under.gems(ROCK)}, general)
    s.shown = '.m'
    under.floors(s)
    under.roof(s)
    under.shelf(s)
    under.walls(s)
    under.hisui.stairs(s, 'S', 'steps in the rock')
    under.water(s)
    under.ovals(s, 'round light from above', ((7, 6), (5, 4), (3, 3)))
    under.way_out(s)
    under.mouths(s)
    plants.boulders(s, (0, 1, 2))
    s.squeeze(3)
    for w, h, seed, name in ((3, 5, 4, 'broad column of the cave'), (2, 6, 7, 'tall column of the cave')):
        s.thing(name, [Layer(under.grown(w, h, seed=seed), 'rock')], h - 2, on=True)
    s.squeeze(3)
    under.needles(s)
    under.lumps(s, ('gold',))
    under.glitter(s, ('gold',))
    return s, 'the COLONNADE HOLLOW: a cave whose roof fell in, pillars, sun on the floor'
