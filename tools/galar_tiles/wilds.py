"""GalarWilds: the dry north of the Wild Area. Yellow-brown grass, cracked earth, standing stones of every size, and the hill with the rock like
a mushroom."""
from build import Layer
from galar import country, DRY, Galar, LEAF_COLOURS, letter, oak, WAY, WAY_COLOURS
from galar_camp import berry_tree
from galar_rocks import BARE, cracked, dead_trees, rock_top, stones
from galar_stones import stone_colours
from galar_things import dens, DEN_COLOURS
from galar_woods import ground, LEAF_AS_WOOD, moss, neighbour


def make(general):
    s = Galar('gTileset_GalarWilds', {'ruin': stone_colours(DRY['lawn'][2], DRY['lawn'][3], BARE), 'home': LEAF_COLOURS, 'home way': WAY_COLOURS, 'den': DEN_COLOURS}, general,
              theme=DRY, shared=('leaf', 'rock', 'way', 'water'))
    country(s, conifers=False)
    s.letters['e'] = letter(s, 'cracked earth', 'way', WAY, cracked, 0, 'lawn')
    s.know('cracked', s.letters['e']['blob'])
    ground(s, 'g', 'home, the green lawn of the south for the last three rows before it', moss, 'home', letters=LEAF_AS_WOOD, joins='djT')
    neighbour(s, oak(), 'home', lane='home way')
    rock_top(s)
    dens(s, ('lawn', 'cracked', 'rock top'))
    stones(s, ('boulder', 'standing stone', 'tall stone'), grounds=('lawn', 'cracked', 'rock top'))
    stones(s, ('leaning stones', 'flat rock'), grounds=('lawn', 'cracked'))
    stones(s, ('mushroom rock',), grounds=('lawn', 'rock top'))
    dead_trees(s, grounds=('lawn', 'cracked'))
    s.thing('berry tree', [Layer(berry_tree(), 'leaf')], 2, grounds=('lawn', 'rock top'), on=True)
    return s, 'The dry north of the Wild Area.'
