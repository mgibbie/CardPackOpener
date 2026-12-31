"""GalarLakeruins: WATCHTOWER RUINS: the stump of a round tower on a hill in thin mist, and broken walls."""
from build import Layer
from galar import country, Galar, LEAF, LEAF_COLOURS, letter, oak
from galar_fit import fitted
from galar_ruins import fallen
from galar_stones import boulders, broken_wall, shaded, stone_colours, tower_stump
from galar_things import dens, DEN_COLOURS
from galar_woods import grove, mixed, wisps


def make(general):
    s = Galar('gTileset_GalarLakeruins', {'ruin': stone_colours('58a578', '3a865e'), 'mist': mixed(LEAF_COLOURS, 'e6eeee', .55), 'den': DEN_COLOURS}, general, shared=('leaf', 'rock', 'way'))
    country(s, conifers=False, water=False)
    s.letters['i'] = letter(s, 'mist, thin, on the lawn', 'mist', LEAF, wisps, 0, joins='IC')
    s.know('mist', s.letters['i']['blob'])
    s.letters['T']['mist'] = {'I': grove(s, oak(), 'mist', 'mist', 'i.')}
    dens(s)
    dens(s, ('mist',), lights=('purple',))
    tower = shaded(tower_stump(), 9, 8, 74, 117, 66, 10)
    for name, ground in (('round tower', 'lawn'), ('round tower in mist', 'mist')):
        fitted(s, name, [(tower, 'ruin')], lambda x, y: ground, over={(x, y) for x in range(9) for y in range(4)}, on='i' if ground == 'mist' else None)
    s.thing('broken wall', [Layer(broken_wall(5, 3), 'ruin')], 1, grounds=('lawn', 'mist'), on=True)
    s.thing('broken wall low', [Layer(broken_wall(4, 2, 1), 'ruin')], 0, grounds=('lawn', 'mist'), on=True)
    s.thing('fallen stones', [Layer(fallen(), 'ruin')], 0, grounds=('lawn', 'mist'), on=True)
    s.thing('boulder', [Layer(boulders(), 'ruin')], 0, grounds=('lawn', 'mist'), on=True)
    return s, 'WATCHTOWER RUINS and GIANT\'S SEAT.'
