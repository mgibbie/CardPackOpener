"""AlolaHomes: the outskirts and the open road: low white houses, the beach laboratory, the motel, the berry fields. Routes 1 and 2, Route 13, Route 16."""
from alola import coast, recolour_things, doors, SAND, SEA
from build import Layer, Set
from canvas import Canvas, HOUSE
from grounds import letter, steps
from huts import boards, hut, laboratory, PLANK, sign
from isle import plants, village
from plants import hibiscus
from small_things import ploughed
from white import AQUA, bungalow, CORAL, motel, van

SOIL = {'r': HOUSE['v'], 'R': HOUSE['K'], 'q': HOUSE['t'], 'Q': HOUSE['T'], 'P': HOUSE['v']}
BERRIES = ((4, 4), (10, 3), (7, 9), (12, 9), (2, 10))


def bush(two):
    """a low bush with ripe berries"""
    c = hibiscus(places=())
    for x, y in BERRIES:
        c.art(x - 1, y - 1, [' KK ', 'KaaK', 'KabK', ' KK '], {'a': two[0], 'b': two[1]})
    return c


def pots():
    """two flower pots of clay by a door, one large; plank"""
    c = Canvas(16, 16)
    c.fill(lambda x, y: 5 <= y <= 14 and abs(x - 5.5) <= 5 - (y - 5) * .2, lambda x, y: 't' if x < 7 else 'T').box(0, 3, 11, 5, 'K', 't')
    c.fill(lambda x, y: 9 <= y <= 14 and abs(x - 12) <= 2.6 - (y - 9) * .15, lambda x, y: 'W' if x < 13 else 'v').box(9, 8, 15, 10, 'K', 'W')
    return c.outline('K')


def bucket():
    """a tin bucket with water in it; plank"""
    c = Canvas(16, 16)
    c.fill(lambda x, y: 6 <= y <= 14 and abs(x - 7.5) <= 5.5 - (y - 6) * .2, lambda x, y: 'r' if x < 6 else 'R' if x < 10 else 'q')
    c.fill(lambda x, y: ((x - 7.5) / 5.5) ** 2 + ((y - 6) / 2.2) ** 2 < 1, 'G').h_line(5, 8, 5, 'g').h_line(3, 12, 11, 'Q')
    return c.outline('K')


def make(general):
    s = Set('gTileset_AlolaHomes', {'sea': SEA, 'sand': SAND, 'plank': PLANK, 'coral': CORAL, 'aqua': AQUA}, general)
    coast(s)
    recolour_things(s, ['boulder on sand'], {5: 'sand'})
    village(s, 'plank')
    a = s.letters
    a['q'] = letter(s, 'soil of a berry field, in furrows', 'plank', SOIL, ploughed)
    s.know('soil', a['q']['blob'])
    a['k'] = steps(s, 'plank', HOUSE, 'wWvVK', 'wooden steps')
    a['S'] = dict(a['k'], name='steps of logs in a rock face, one row a level', level=0)
    s.thing('bungalow', [Layer(bungalow(), 'coral')], 1, door=(3, 4))
    s.thing('small bungalow', [Layer(bungalow(5, 80, 32, (8, 56), 'cooler'), 'aqua')], 1, door=(2, 4))
    doors(s, 'motel', [Layer(motel(), 'aqua')], [(1, 4), (3, 4), (5, 4), (7, 4)], over=1)
    s.thing('farmhouse', [Layer(hut(5, 32, (8, 56), look=boards), 'plank')], 1, door=(2, 4))
    doors(s, 'laboratory', [Layer(laboratory(), 'plank')], [(3, 5), (4, 5)], over=1, grounds=('lawn', 'sand'))
    s.thing('van', [Layer(van(), 'aqua')], 0, grounds=('lawn', 'road'))
    plants(s, ('lawn', 'sand'), False)
    s.thing('berry bush red', [Layer(bush('rR'), 'g2')], 0, grounds=('lawn', 'soil'), on=True)
    s.thing('berry bush orange', [Layer(bush('po'), 'g2')], 0, grounds=('lawn', 'soil'), on=True)
    s.thing('clay pots', [Layer(pots(), 'plank')], 0)
    s.thing('bucket', [Layer(bucket(), 'plank')], 0)
    s.thing('wooden board', [Layer(sign(), 'plank')], 0, on=True)
    return s, NOTE


NOTE = ('Outskirts and open road. Letters as in AlolaIsle, and q the furrowed soil of a berry field. The motel has four doors and the laboratory a double door ("doors" of the stamp): each needs its own warp.')
