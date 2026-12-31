"""GalarBallonlea: BALLONLEA. A village of crooked timbered houses under mushrooms bigger than they are, in a violet dusk that never ends."""
from build import Layer
from galar import dirt, DUSK, Galar, hills, lake, TALL
from galar_dusk import BLUE, crooked_house, lantern, plank_bridge, PURPLE, theatre
from galar_fit import fitted, rows
from galar_houses import put
from galar_shops import center
from galar_shrooms import black_tree, DUSK_FLOOR, lamps, light, log_steps
from galar_woods import FERN, grove, on_floor, tall_grass, WOOD
from grounds import letter

WOODS = DUSK_FLOOR + '9484a0 6c5c80 4c3c60 241e3c 5c80b0 44609c 34467c 28305c 7ca8bc b8a4b8 f0e4f0'.split()
DIM = {**DUSK, 'lawn': DUSK_FLOOR, 'way': {1: 'a890a4', 2: '8c748c', 3: '6c5878', 4: '4c4064'}}
BANKS_ = {'blue roof': BLUE, 'purple roof': PURPLE, 'green': light('green', DUSK_FLOOR), 'yellow': light('yellow', DUSK_FLOOR), 'wood': WOODS}


def make(general):
    s = Galar('gTileset_GalarBallonlea', BANKS_, general, theme=DIM, shared=('leaf', 'rock', 'way', 'water', 'town'))
    s.letters['.'] = {'name': 'the floor of the wood at dusk', 'fill': [s.metatile(s.grounds['lawn'], [0] * 4, 0)]}
    dirt(s)
    hills(s, stairs=False)
    lake(s)
    on_floor(s, 't', 'ferns', [FERN], 'wood', 'lawn')
    s.letters['S'] = letter(s, 'steps of logs', 'wood', WOOD, log_steps, level=0, ground=None)
    s.letters['T'] = {'name': 'violet trees', 'solid': True, 'level': 0, 'trees': grove(s, black_tree(), 'wood', 'lawn', '.t'), 'mist': {
        'K': grove(s, black_tree(True), 'wood', 'lawn', '.t')}}
    s.table['border'] = s.letters['T']['trees']['body']
    put(s, 'CENTER', center(), 'town', (2, 4))
    for colour in ('blue', 'purple'):
        put(s, 'crooked house, ' + colour, crooked_house(), colour + ' roof', (1, 5), over=2)
    put(s, 'stadium', theatre(), 'purple roof', (4, 7), over=2)
    path = {(x, y): 3 for x in (1, 2, 3) for y in range(5)}
    fitted(s, 'plank bridge', [(plank_bridge(), 'wood')], rows('lawn', 'water', 'water', 'water', 'lawn'), walk=path, high=path)
    s.thing('lantern', [Layer(lantern(), 'blue roof')], over=1, grounds=('lawn', 'lane'))
    lamps(s, ('green', 'yellow'), ('small', 'house'), dark=False)
    return s, 'BALLONLEA. `.` the violet floor, `d` lane, `t` ferns, `T` trees with `K` pairs of slim ones among them, `S` steps of logs, `p` the stream, three high where the plank bridge crosses it. A lit mushroom brings its oval of light: its box lies on `.` alone.'
