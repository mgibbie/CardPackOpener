"""GalarGlimwood: GLIMWOOD TANGLE. A wood as black as a cellar; the mushrooms are its lamps. Each colour of light is one palette: the
mushrooms, asleep and alight, and the oval pool of light on the floor."""
from build import Layer
from galar import dirt, DUSK, Galar, hills, lane, TALL, way
from galar_canyon import EARTH
from galar_shrooms import black_tree, great_trunk, LAMPS, lamps, light, log_steps, NIGHT
from galar_woods import FERN, ground, grove, leaning_log, moss, on_floor, roots, tall_grass, WOOD
from grounds import letter

BLACK = NIGHT + '6c6478 4c4860 343450 101828 34707c 24545f 183c4c 102a3a 58a09c b09c94 dcf0e0'.split()
DARK = {**DUSK, 'lawn': NIGHT, 'way': {1: '7c6c78', 2: '685a6a', 3: '4c465c', 4: '363850'},
        'rock': {1: 'b8b4cc', 2: '9490ac', 3: '747090', 4: '5c5878', 5: '444460', 8: '141c30', 9: '7c7c94', 10: '666880', 11: '52546e', 12: '40425c', 13: '30334a', 14: '20243a'}}
VIOLET = '8a90c0 6a6ca0 50508a 383868 9484a0 6c5c80 4c3c60 241e3c 5c80b0 44609c 34467c 28305c 7ca8bc b8a4b8 f0e4f0'.split()              # BALLONLEA's wood
RED = 'c08864 ac7450 8e5c40 6c4438 9c7a70 886860 6c5650 503f48'.split()          # STOW-ON-SIDE's red earth in the shade of the first trees: near, then half gone
RED += EARTH + [RED[-1]] * 3
BANKS_ = {'red earth': RED, 'wood': BLACK, 'violet': VIOLET, **{c: light(c) for c in LAMPS}}


def make(general):
    s = Galar('gTileset_GalarGlimwood', BANKS_, general, theme=DARK, shared=('leaf', 'rock', 'way'))
    s.letters['.'] = {'name': 'the black floor of the wood', 'fill': [s.metatile(s.grounds['lawn'], [0] * 4, 0)]}
    dirt(s)
    hills(s, stairs=False)
    tall_grass(s, ',', 'tall grass', 'wood', [r.translate(str.maketrans('lLdD', 'yylL')) for r in TALL])
    on_floor(s, 't', 'ferns', [FERN], 'wood', 'lawn')
    s.letters['S'] = letter(s, 'steps of logs', 'wood', WOOD, log_steps, level=0, ground=None)
    ground(s, 'h', "dry earth of STOW-ON-SIDE, for the last rows before it", moss, 'red earth', letters={' ': 0, 'a': 9, 'g': 10, 'G': 11, 'E': 12}, joins='Te%d', thin=False)
    ground(s, 'g', 'violet floor, where BALLONLEA begins', moss, 'violet', joins='TVdc', thin=False)
    for c, name, first, joins in (('e', "red lane, the earth of STOW-ON-SIDE", 1, '%d'), ('%', 'the red lane going dark', 5, 'ed')):
        way(s, c, name, lane, 'red earth', {k: first + i for i, k in enumerate('abcd')} | {' ': 0}, joins=joins)
    s.letters['c'] = letter(s, 'the lane turning violet', 'violet', {' ': 0, 'a': 5, 'b': 5, 'c': 6, 'd': 7}, lane, 0, 'violet floor', joins='dS', thin=False)
    s.letters['d']['joins'] += 'e'
    s.letters['T'] = {'name': 'black trees', 'solid': True, 'level': 0, 'trees': grove(s, black_tree(), 'wood', 'lawn', '.,t'), 'mist': {
        'K': grove(s, black_tree(True), 'wood', 'lawn', '.,t'), 'V': grove(s, black_tree(), 'violet', 'violet floor', 'g.')}}
    s.table['border'] = s.letters['T']['trees']['body']
    s.thing('great trunk', [Layer(great_trunk(), 'wood')], over=2)
    s.thing('trunk to walk under', [Layer(leaning_log(), 'wood')], over=1, behaviour={(3, 1): 'over', (4, 1): 'over'})
    s.thing('roots', [Layer(roots(), 'wood')], over=0)
    lamps(s, LAMPS, ('small', 'man'))
    lamps(s, ('pink', 'green'), ('giant',))
    return s, 'GLIMWOOD TANGLE. `.` black floor, `d` the lane, `t` ferns, `,` tall grass, `T` black trees and `K` pairs of slim ones among them, `S` steps of logs; `g` the violet floor and `V` its trees for the last rows before BALLONLEA, with `c` for the lane in them; `e` two rows of the red lane at the S edge, then `%` two rows, then `d`. Every lit mushroom brings its own oval of light: its box lies on `.` alone.'
