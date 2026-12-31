"""GalarDusty: DUSTY BOWL. Red-brown sand one step below the dry grass, an arch and two pillars of the same rock, dead trees, a pool."""
from build import Layer
from galar import country, DRY, Galar, LEAF_COLOURS, letter, WAY
from galar_rocks import archway, BARE, bowl_floor, dead_trees, stones, sunken
from galar_things import dens, DEN_COLOURS
from galar_wild import broad_tree
from galar_woods import ground, home_colours, moss

SAND = 'd08a5e c07850 9c583a 703c2e ecb48a a4563a 6a2a26 b0683f'.split()
RED = '3a2022 f6c89c e09c70 b86a4a 964e3a 743a32 522828 b8b060 8c8848 646438'.split() + [SAND[2], '824632', *BARE]


def make(general):
    s = Galar('gTileset_GalarDusty', {'red': RED, 'sand': SAND + ['ffffff'] * 7, 'home': home_colours(LEAF_COLOURS), 'den': DEN_COLOURS}, general, theme=DRY, shared=('leaf', 'rock', 'way', 'water'))
    country(s, conifers=False, flowers=False)
    ground(s, 'g', 'home, the green lawn of the north for the last three rows before it', moss, 'home', joins='dT')
    s.letters['j'] = letter(s, 'red sand, a bowl one step deep', 'sand', WAY, sunken, 0, 'lawn', joins='S')
    bowl_floor(s)
    s.know('red sand', s.letters['j']['blob'])
    archway(s, 'red', 'red sand')
    stones(s, ('pillar of red rock', 'boulder'), 'red', ('red sand',))
    dead_trees(s, 'red', ('red sand',))
    dens(s, ('lawn', 'red sand'))
    s.thing('lone tree', [Layer(broad_tree(), 'leaf')], 3, on=True)
    return s, 'DUSTY BOWL, red sand and a stone arch.'
