"""GalarLakeseat: GIANT'S SEAT: the stone as high as a house that leans like a chair, on a hill in two heights over the lake."""
from build import Layer
from galar import country, Galar, LEAF, WALL
from galar_fit import fitted
from galar_stones import boulders, chair_stone, shaded, slab, stone_colours
from galar_things import dens, DEN_COLOURS
from galar_wild import broad_tree, flowers


def make(general):
    s = Galar('gTileset_GalarLakeseat', {'ruin': stone_colours('58a578', '3a865e'), 'den': DEN_COLOURS}, general, shared=('leaf', 'rock', 'way', 'water', 'wall'))
    s.keys = {'leaf': LEAF, 'wall': WALL}
    country(s, conifers=False)
    flowers(s, 'V', 'purple flowers', 'wall', 'PpQ', kinds=3)
    dens(s)
    fitted(s, 'leaning stone', [(shaded(chair_stone(), 9, 9, 72, 134, 68, 9), 'ruin')], lambda x, y: 'lawn', over={(x, y) for x in range(9) for y in range(5)},
           note='nine wide with its shade')
    s.thing('boulder', [Layer(shaded(boulders(), 2, 2, 16, 27, 15, 4), 'ruin')], over=0, on=True)
    s.thing('standing stone', [Layer(shaded(slab(), 2, 3, 17, 42, 14, 4), 'ruin')], over=1, on=True)
    s.thing('lone tree', [Layer(broad_tree(), 'leaf')], 3, on=True)
    return s, 'The leaning stone and the hill it stands on.'
