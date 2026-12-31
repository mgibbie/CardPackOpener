from build import Layer
from hisui import KIT_COLOURS
import hisui_plants as plants
import hisui_tide as tide
import hisui_under as under

FLOOR = 'dccfae c4b492 ac9b7c 8c7f6c 6c6660'
ROCK = under.rock(FLOOR, 'c4dce4 90b0c4 6c8ca8 506c8c 3c5270 2c3c58', line_='1c2840', hole='101828')
SEA = 'ffffff e4fcfc 88d0e0 4ca4c8 3888b4 5ca8cc 285c8c 3888b4 30789c 286890 a8e4ec a8e4ec 4c9cc0 3888b4 c4b492'.split()


def make(general):
    s = under.cave('HisuiSeaCave', {'rock': ROCK, 'sea': SEA, 'kit': KIT_COLOURS.split(), 'lit': under.lit(FLOOR, 'f4fff0')},
                   {'tide': tide.tide_colours(ROCK), 'gem': under.gems(ROCK), 'glow': 'f8fff0 c4fcec 88e8e4 54bcd4 3888b4'.split()}, general, tide.SAND)
    s.shown = '.m'
    under.floors(s, 'floor of wet sand')
    under.roof(s)
    under.shelf(s)
    under.walls(s)
    under.hisui.stairs(s, 'S', 'steps in the rock')
    under.water(s, name='still water of the sea cave', edge=tide.lap)
    under.ovals(s, 'round light on the floor')
    under.way_out(s)
    under.mouths(s)
    tide.before_mouth(s)
    tide.ribs(s)
    under.on_wall(s, 'gap in the wall, the sea behind it', tide.gap(), 'tide')
    whole = lambda w, h: {'walk': {(x, y) for x in range(w) for y in range(h)}, 'behaviour': {(x, y): 0x10 for x in range(w) for y in range(h)}}
    s.fitted('light under the water', [Layer(tide.glow(), 'glow')], lambda x, y: 'water', on=0, note='wholly on `p`, one tile from its shore; one surfs over it', **whole(6, 5))
    s.fitted('glimmer on the water', [Layer(tide.glimmer(), 'glow')], lambda x, y: 'water', on=0, note='wholly on `p`; one surfs over it', **whole(2, 1))
    s.thing('tide pool with a star in it', [Layer(tide.tide_pool(), 'tide')], 0, on=True)
    tide.cast(s)
    under.lumps(s, ('blue', 'gold'))
    under.glitter(s, ('blue', 'gold'))
    plants.boulders(s, (0, 1, 2))
    under.needles(s)
    return s, 'caves of the sea: wet sand, blue stone, ribs of rock over a tunnel, a gap with the sea behind it, a light under the water'
