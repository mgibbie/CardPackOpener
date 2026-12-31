"""GalarFocuswood: the FOREST OF FOCUS in the rain: trunks like walls with vines on them, leaves as big as a door, ferns, puddles with rings, a
stream with small plank bridges, the apple tree that stands apart."""
from build import Layer
from canvas import Canvas
from galar import LEAF, LEAF_COLOURS, turf
from galar_camp import berry_tree
from galar_isle import isle, logs, plank_way, red_flowers, SAND, SEA, soft_lawn, SUN, SUN_LAWN, white_rope
from galar_marsh import apple_tree, big_leaves, bough, FERN, giant, jungle, POOL_COLOURS, rained, wet
from galar_things import dens, DEN_COLOURS
from galar_woods import ground, home_colours, moss

LAWN = '98cc94 74b480 508c6c 346c58'.split()
WET = {**SUN, 'lawn': LAWN, 'leaf': {1: 'a4d878', 2: '5ca054', 3: '30704a', 4: '1c443c', 5: 'b49478', 6: '64585c', 7: '785440', 8: '342c34'},
       'way': {1: 'd0b88c', 2: 'bc9c70', 3: '987850', 4: '705840'},
       'rock': {**SUN['rock'], 9: 'dce0c0', 10: 'bcc09c', 11: '9ca07c', 12: '808868', 13: '647058', 14: '485448', 8: '303834'}}
PUDDLE = POOL_COLOURS[:4] + 'f0fcf4 c4ece0 94ccc0 74b0ac 548c90 7c8454 505c3c'.split() + POOL_COLOURS[11:]


def make(general):
    home = home_colours(LEAF_COLOURS)
    s = isle('Focuswood', {'sea': SEA[:14] + [LAWN[1]], 'sand': SAND[:14] + [LAWN[1]], 'marsh': PUDDLE, 'home': SUN_LAWN + home[4:], 'den': DEN_COLOURS}, general, theme=WET, wood=jungle)
    wet(s, dirt=None, draw=rained)
    red_flowers(s, kinds=2)
    s.letters['F'] = {'name': 'ferns', 'fill': [s.ground_tile([Layer(turf().art(0, 0, FERN), 'leaf')])]}
    ground(s, 'g', 'home, the lawn of the open country for the last rows before it', moss, 'home', joins='dTkK')
    plank_way(s)
    white_rope(s)
    dens(s, lights=('',))
    s.thing('giant', [Layer(giant(), 'leaf')], 4, on=True)
    s.thing('bough', [Layer(bough(), 'leaf')], 3, grounds=('lawn', 'lane'), on=True)
    s.thing('big leaves', [Layer(big_leaves(), 'leaf')], 1, on=True)
    s.thing('big leaves, open', [Layer(big_leaves(1), 'leaf')], 1, on=True)
    s.thing('apple tree', [Layer(apple_tree(), 'leaf')], 3, on=True)
    s.thing('berry tree', [Layer(berry_tree(), 'leaf')], 2, on=True)
    soft_lawn(s)
    return s, 'The wet wood. `T` jungle trees, `F` ferns, `V` red flowers, `o` a puddle with rings of rain (walked through), `p` the stream, `K` its small bridges, `g` the bright lawn of the neighbours.'
