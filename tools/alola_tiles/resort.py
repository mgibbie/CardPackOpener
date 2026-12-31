"""AlolaResort: Hano Grand Resort: cream marble, pools and channels, white villas on stilts."""
from alola import coast, doors, SAND, SEA
from beach import lounger
from bridges import pier, pier_joins
from build import Layer, Set
from grounds import fence, letter, paved
from joins import far
from huts import HUT
from modern import bunker, golf_flag, grand_hotel, LAGOON, LAGOONS, marble, planter, pool, shade, villa
from plants import fern, hibiscus, palm, trees
from seaside import white_rail
from street import hedge


GREEN = '3c7a34 5ea844 b4e878 a4dc6c 94cf60 84bf54 f8ecc0 f0dca4 e0c484 c4a468 9c8050 ffffff d8f4a4 74b04c 4c9038'.split()
GREENS = {' ': 0, **{ch: n + 1 for n, ch in enumerate('KDabcdSsqQo*lmM')}}


def green(x, y, near):
    """mown grass in broad stripes, one light and one dark, its rim a finger longer and round at the corners"""
    d, side = far(x, y, near, 9)
    if d < 1:
        return None
    if d < 2:
        return 'M' if side[:1] == 's' or side[-1:] == 'e' else 'm'
    if d < 4:
        return 'm' if (x + y) % 3 and d < 3 else 'd'
    lit = (x // 8) % 2
    return 'l' if (x * 7 + y * 5) % 53 == 0 else ('a' if (x + y * 3) % 7 == 0 else 'b') if lit else ('d' if (x * 3 + y) % 9 == 0 else 'c')


def make(general):
    s = Set('gTileset_AlolaResort', {'sea': SEA, 'sand': SAND, 'hut': HUT, 'lagoon': LAGOON, 'green': GREEN}, general)
    coast(s)
    a = s.letters
    a['#'] = letter(s, 'cream marble', 'lagoon', LAGOONS, paved(marble, 'ac', 'd'), joins='s')
    s.know('paving', a['#']['blob'])
    a['W'] = letter(s, 'pools and channels with a marble rim', 'lagoon', LAGOONS, pool, 0x10, level=1, solid=False)
    trees(s)
    a['g'] = letter(s, 'the short mown green of the golf course', 'green', GREENS, green, joins='s')
    s.know('green', a['g']['blob'])
    a['h'] = fence(s, 'g2', hedge, 'clipped hedge')
    a['p'] = pier(s, 'hut', 'wooden deck over the sea', joins='#s')
    pier_joins(s)
    both = ('lawn', 'paving')
    doors(s, 'grand hotel', [Layer(grand_hotel(), 'lagoon')], [(4, 7), (5, 7), (6, 7)][1:2], over=2, grounds=both)
    s.thing('villa', [Layer(villa(), 'lagoon')], 1, door=(2, 4), grounds=('lawn', 'sea', 'sand', 'shallow'))
    s.thing('parasol', [Layer(shade(), 'lagoon')], 1, grounds=both, on=True)
    s.thing('planter', [Layer(planter(2), 'lagoon')], 0, grounds=both, on=True)
    s.thing('golf flag', [Layer(golf_flag(), 'lagoon')], 1, grounds=('green', 'lawn'), on=True, note='its foot is the hole; on the green g')
    s.thing('bunker', [Layer(bunker(), 'green')], 0, open_=[(x, y) for x in range(3) for y in range(2)], grounds=('green', 'lawn'), note='a hollow of sand, walked on')
    s.thing('palm', [Layer(palm(), 'g2')], 2, grounds=both + ('sand',), on=True)
    s.thing('hibiscus', [Layer(hibiscus(), 'g2')], 0, grounds=both, on=True)
    s.thing('fern', [Layer(fern(), 'g2')], 0, on=True)
    a['='] = fence(s, 'g5', white_rail, 'white rail', 'paving')
    return s, NOTE


NOTE = ('A resort over the water. Letters: # cream marble, W pools and channels (surfing water), p wooden deck over the sea (joins # and s), h clipped hedge, = white rail (on the marble), g the mown green of the golf course (three wide or more, with flag and bunkers on it), T island trees, s b C ~ w as everywhere. Villas stand on the lawn, the sand or "villa on sea" / "villa on shallow" over the water with a deck before the stair. The lawn never ends in the water: one row of b lies between them.')
