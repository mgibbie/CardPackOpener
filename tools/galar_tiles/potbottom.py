"""GalarPotbottom: POTBOTTOM DESERT. A long bowl of orange sand with cliffs all round and one great dune in four heights in the middle of it."""
from build import Layer
from galar import Galar, hills
from galar_canyon import climbs
from galar_cliffs import blown, cairn, DESERT, dry_bush, dune, DUNE, POT_ROCK
from galar_isle import mouths
from galar_rocks import dead_trees, rock_top, stones
from galar_things import dens, DEN_COLOURS

STONE = ['40241c', *POT_ROCK, 'b8a04c', '7c7434', '585030', 'dc9850', 'b47840', 'b08c64', '88684a', '5c4636']


def make(general):
    s = Galar('gTileset_GalarPotbottom', {'dune': DUNE, 'ruin': STONE, 'den': DEN_COLOURS}, general, theme=DESERT, shared=('leaf', 'rock'))
    plain = s.metatile(s.grounds['lawn'], [0] * 4, 0)
    s.letters['.'] = {'name': 'sand', 'fill': [plain] + [s.ground_tile([Layer(blown(n), 'dune')]) for n in (0, 1, 2)]}
    hills(s, stairs=False)
    climbs(s)
    dune(s)
    mouths(s)
    rock_top(s)
    on = ('lawn', 'dune')
    stones(s, ('boulder', 'leaning stones', 'tall stone', 'flat rock'), 'ruin', on)
    dead_trees(s, 'ruin', on)
    s.thing('dry bush', [Layer(dry_bush(), 'dune')], 0, grounds=on, on=True)
    s.thing('cairn', [Layer(cairn(), 'dune')], 1, grounds=on, on=True)
    dens(s, ('lawn',), lights=('', 'red', 'purple'))
    return s, 'POTBOTTOM DESERT: `C` the wall of cliffs with its flat `m`, `S` a ladder or steps in it, `1` to `4` the heights of the great dune one inside the other, `v` the slip face under a height (jumped down from N to S) and under it one row of its foot: `u` on the floor, `x` `y` `z` on the heights 1 to 3.'
