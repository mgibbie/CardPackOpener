"""GalarCliffs: CHALLENGE ROAD. Dry yellow cliffs in five heights, a great arch over the way, tall grass on the slopes, and the long stair to
the red tower."""
from build import Layer
from galar import country, Galar, LEAF, LEAF_COLOURS
from galar_canyon import climbs
from galar_cliffs import arch, HEIGHTS, YELLOW_STONE
from galar_isle import mouths, SAND, SANDS, SUN_LAWN, tower, TOWER_RED, white_rope
from galar_rocks import dead_trees, rock_top, stones
from galar_things import dens, DEN_COLOURS
from galar_woods import ground, home_colours, moss


def make(general):
    home = home_colours(LEAF_COLOURS)
    s = Galar('gTileset_GalarCliffs', {'sand': SAND, 'ruin': YELLOW_STONE, 'tower': TOWER_RED, 'home': SUN_LAWN + home[4:], 'den': DEN_COLOURS}, general, theme=HEIGHTS, shared=('leaf', 'rock', 'way'))
    s.keys = {'leaf': LEAF, 'sand': SANDS}
    country(s, conifers=False, water=False, flowers=False)
    ground(s, 'g', 'home, the green lawn of the lowlands for the last rows before them', moss, 'home', joins='dT')
    white_rope(s)
    mouths(s)
    rock_top(s)
    arch(s)
    on = ('lawn', 'rock top')
    s.thing('red tower', [Layer(tower(), 'tower')], 2, grounds=on, on=True, door=(4, 12))
    stones(s, ('boulder', 'leaning stones'), 'ruin', on)
    dead_trees(s, 'ruin', on)
    climbs(s)
    dens(s, on, lights=('', 'red'))
    return s, 'CHALLENGE ROAD: `C` yellow rock and its flat `m`, `S` the stairs (one tile wide: a ladder), `,` dry tall grass, `g` the green lawn of the lowlands, `R` the white rope.'
