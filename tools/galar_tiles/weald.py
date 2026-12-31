"""GalarWeald: SLUMBERING WEALD. A dark blue-green wood of tall bare trunks, and fog in three strengths: the same floor, trees and grass in
three palettes, so the wood grows white as one goes in."""
from build import Layer
from galar import broken, dirt, Galar, hills, lake, LEAF_COLOURS, oak, slabs
from galar_fit import fitted, rows
from galar_things import in_water, pads, reeds
from galar_woods import bare_tree, dead_tree, FERN, grove, ground, home_colours, in_wood, leaning_log, log, log_bridge, mixed, moss, mushrooms, on_floor, roots, stone, tall_grass, wisps

FLOOR = '7fb29a 639c86 47806f 2f6460'.split()
WOOD_COLOURS = FLOOR + 'b0a490 857866 5e5450 2a3440 7fb488 528e72 346a60 244c50 c0d894 dcc8a0 f0f6f4'.split()
MIST_COLOURS = mixed(WOOD_COLOURS, 'b8ccc4', .46)
WHITE_COLOURS = mixed(WOOD_COLOURS, 'dce8e4', .68)
WEALD = {'lawn': FLOOR, 'leaf': {1: '7fb488', 2: '528e72', 3: '346a60', 4: '244c50'},
         'rock': {1: 'd8dcd8', 2: 'b4bcba', 3: '96a09e', 4: '7c8686', 5: '5e686c', 8: '2a3440', 9: 'c0c4b8', 10: 'a2a89e', 11: '848c86', 12: '6a7272', 13: '525a5e', 14: '3a4248'},
         'water': {1: 'b4d8dc', 2: '5c94a8', 3: '3c7288', 4: '305c74', 5: '244860', 6: '1a3448', 7: '9c8c74', 8: '746654', 9: '544c44', 10: '363638'}}
BANKS_ = {'wood': WOOD_COLOURS, 'mist': MIST_COLOURS, 'white': WHITE_COLOURS}


def make(general):
    s = Galar('gTileset_GalarWeald', {**BANKS_, 'home': home_colours(LEAF_COLOURS)}, general, theme=WEALD, shared=('leaf', 'rock', 'way', 'water'))
    s.letters['.'] = {'name': 'the floor of the wood, clear', 'fill': [s.metatile(s.grounds['lawn'], [0] * 4, 0)]}
    dirt(s)
    slabs(s)
    broken(s)
    lake(s)
    hills(s)
    ground(s, 'i', 'mist, thin fog on the floor', wisps, 'mist', joins='jT')
    ground(s, 'j', 'white, thick fog on the floor', wisps, 'white', 'mist', joins='T')
    ground(s, 'g', 'home, POSTWICK\'s own lawn for the last rows before it', moss, 'home', joins='dT')
    tall_grass(s, ',', 'tall grass', 'wood')
    on_floor(s, 't', 'ferns', [FERN], 'wood', 'lawn')
    trunk = bare_tree()
    s.letters['T'] = {'name': 'bare trunks', 'solid': True, 'level': 0, 'trees': grove(s, trunk, 'wood', 'lawn', '.ijgt,'), 'mist': {
        'K': grove(s, dead_tree(), 'wood', 'lawn', '.,'), 'I': grove(s, trunk, 'mist', 'mist', '.ij'), 'J': grove(s, trunk, 'white', 'white', 'ij'), 'O': grove(s, in_wood(oak()), 'home', 'home', 'g.')}}
    s.table['border'] = s.letters['T']['trees']['body']
    s.thing('fallen trunk', [Layer(log(), 'wood')], over=1)
    path = {(x, y): 3 for x in (0, 1) for y in range(5)}
    fitted(s, 'trunk to walk on', [(log_bridge(), 'wood')], rows('lawn', 'water', 'water', 'water', 'lawn'), walk=path, high=path)
    s.thing('trunk to walk under', [Layer(leaning_log(), 'wood')], over=1, behaviour={(3, 1): 'over', (4, 1): 'over'})
    s.thing('roots', [Layer(roots(), 'wood')], over=0)
    s.thing('roots in fog', [Layer(roots(), 'mist')], over=0, grounds=('mist',))
    s.thing('roots in thick fog', [Layer(roots(), 'white')], over=0, grounds=('white',))
    s.thing('mossy stone in fog', [Layer(stone(), 'mist')], over=0, grounds=('mist',))
    s.thing('mossy stone', [Layer(stone(), 'wood')], over=0)
    s.thing('pale mushrooms', [Layer(mushrooms(), 'wood')], over=0)
    in_water(s, 'reeds', reeds())
    in_water(s, 'lily pads', pads())
    return s, 'SLUMBERING WEALD. `.` the dark floor, `i` thin fog, `j` thick fog (always with a belt of `i` round it), `g` the lawn of POSTWICK for the last three columns before the border. Trees: `T` clear, `I` on i, `J` on j, `O` an oak on g, `K` a dead tree here and there.'
