"""AlolaHauoli: the streets of Hau'oli and of Heahea: asphalt with kerbs, white pavements, shops under blinds, mall, city hall, police."""
from alola import coast, doors, FOAM, SAND, SEA
from beach import drifts
from build import Layer, Set
from canvas import Canvas
from coast import flat_slabs, FLOOR, paint
from grounds import fence, letter, paved
from marina import QUAY
from pieces import cut, shut
from plants import hibiscus, palm, trees
from seaside import white_rail
from shops import cafe, car, city_hall, gabled, mall, police, shop, zebra
from street import hedge, lamp
from white import AQUA, BLUE, CORAL, SUNNY

SPECKS = {(2, 1): 'g', (3, 1): 'g', (9, 3): 'e', (13, 6): 'g', (5, 8): 'e', (6, 8): 'e', (1, 11): 'g', (11, 12): 'g', (12, 12): 'g', (7, 14): 'e'}


def asphalt(x, y):
    """a smooth dark road, a few grains in it"""
    return SPECKS.get((x % 16, y % 16), 'f')


def streets(s):
    """the pavement #, the road r, what is painted on it, rail and hedge"""
    a = s.letters
    a['#'] = letter(s, 'pavement of pale slabs', 'floor', FLOOR, paved(flat_slabs, 'ab', 'd'), joins='r=')
    a['r'] = letter(s, 'a road of asphalt with a pale kerb', 'floor', FLOOR, paved(asphalt, 'ab', 'h'))
    s.know('paving', a['#']['blob'])
    s.know('asphalt', a['r']['blob'])
    a['='] = fence(s, 'g5', white_rail, 'white rail', 'paving')
    a['h'] = fence(s, 'g2', hedge, 'clipped hedge')
    for name, picture in (('road dash across', paint(True)), ('road dash along', paint(False)), ('crossing north to south', zebra(False)), ('crossing east to west', zebra(True))):
        s.thing(name, [Layer(picture, 'floor')], 0, open_=((0, 0),), grounds=('asphalt',))


GLINTS = {(3, 5), (4, 4), (5, 4), (6, 5), (7, 6), (8, 6), (9, 5), (11, 12), (12, 11), (13, 11), (14, 12), (0, 13), (1, 13), (2, 12)}


def swimming_pool(w=48, h=48):
    """a pool behind a villa: a white rim, the tiles of the far wall seen through the water, a ladder in its corner (FOAM letters)"""
    def look(x, y):
        d = min(x, y, w - 1 - x, h - 1 - y)
        if min(x, w - 1 - x) + min(y, h - 1 - y) < 3:
            return ' '
        if d < 5:
            return 'pl**s'[d] if y < h - 5 else 'psl**'[d]
        if y < 12:
            return 'c' if y == 5 else 'K' if y < 11 and x % 4 else 'T'
        return 'S' if d == 5 else 'l' if (x % 16, y % 16) in GLINTS else 'd'
    c = Canvas(w, h, FOAM).fill(lambda x, y: look(x, y) != ' ', look)
    for x in (w - 15, w - 10):
        c.v_line(x, 1, 13, 'p').v_line(x + 1, 1, 13, '*')
    for y in (6, 10):
        c.h_line(w - 13, w - 11, y, '*')
    return c


def back_row(s):
    """houses of the second row, whose doors nobody sees: solid, put together of the tiles of the shops, the mall and the city hall"""
    for colour, of in (('pink', 'clothes shop'), ('teal', 'tourist bureau'), ('yellow', 'malasada shop')):
        shut(s, 'narrow %s shop' % colour, [(of, y, (0, 4)) for y in range(5)])
    m, c, v = 'mall', 'city hall', 'villa'
    ends = (0, 1, 7, 8)
    storey = [(m, 3, ends), [(m, 3, (0,)), (m, 4, (1, 7)), (m, 3, (8,))]]
    roof, foot = [(m, 0, (0, 1, 1, 8)), (m, 1, ends), (m, 2, ends)], [(m, 5, ends), (m, 6, ends)]
    shut(s, 'striped house', roof + storey + foot)
    shut(s, 'tall striped house', roof + storey * 2 + foot)
    ends = (0, 1, 5, 6)
    for tall, rows in (('', (2, 3, 4, 5, 6)), ('tall ', (2, 3, 4, 5, 4, 5, 6))):
        shut(s, tall + 'blue flats', [(c, 1, (0, 1, 1, 6))] + [(c, y, ends) for y in rows])
    for tall, rows in (('', (1, 2, 3, 4, 5, 6)), ('tall ', (1, 2, 3, 4, 5, 5, 5, 6))):
        shut(s, tall + 'narrow blue tower', [(c, y, (0, 6)) for y in rows])
    front = [(c, 4, range(7)), [(c, 5, range(4)), (c, 4, (4,)), (c, 5, (5, 6))], (c, 6, range(7))]
    cut(s, 'white villa', [(v, y, (0, 1, 1, 1, 1, 1, 3)) for y in range(3)] + front, [(3, 5)])


def make(general, name='gTileset_AlolaHauoli', left_out=()):
    s = Set(name, {'sea': SEA, 'sand': SAND, 'coral': CORAL, 'aqua': AQUA, 'sunny': SUNNY, 'blue': BLUE, 'floor': QUAY}, general)
    coast(s)
    streets(s)
    trees(s)
    front = ('lawn', 'paving')
    s.thing('malasada shop', [Layer(shop('doughnut'), 'sunny')], 1, door=(2, 4), grounds=front)
    s.thing('clothes shop', [Layer(shop('shirt'), 'coral')], 1, door=(2, 4), grounds=front)
    if 'salon' not in left_out:
        s.thing('salon', [Layer(gabled('comb'), 'coral')], 2, door=(1, 5), grounds=front)
    s.thing('tourist bureau', [Layer(shop('info'), 'aqua')], 1, door=(2, 4), grounds=front)
    if 'photo club' not in left_out:
        s.thing('photo club', [Layer(gabled('camera'), 'aqua')], 2, door=(1, 5), grounds=front)
    doors(s, 'mall', [Layer(mall(), 'coral')], [(3, 6), (4, 6), (5, 6)][0:2], over=1, grounds=front)
    s.thing('city hall', [Layer(city_hall(), 'blue')], 2, door=(3, 6), grounds=front)
    if 'police station' not in left_out:
        s.thing('police station', [Layer(police(), 'blue')], 1, door=(2, 4), grounds=front)
    s.thing('cafe', [Layer(cafe(), 'coral')], 1, grounds=front)
    if 'patrol car' not in left_out:
        s.thing('patrol car', [Layer(car(), 'blue')], 1, grounds=('asphalt', 'paving'))
    s.thing('street lamp', [Layer(lamp(), 'g5')], 1, grounds=front, on=True)
    s.thing('palm', [Layer(palm(), 'g2')], 2, grounds=('lawn', 'paving'), on=True)
    s.thing('hibiscus', [Layer(hibiscus(), 'g2')], 0, on=True)
    if 'swimming pool' not in left_out:
        s.thing('swimming pool', [Layer(swimming_pool(), 'sea')], 0, grounds=('paving',), note='solid; it stands on the pavement behind a villa')
    s.thing('villa', [Layer(shop('', 'e*', 4, 32, ''), 'sunny')], 1, door=(2, 4), grounds=('lawn',))
    drifts(s, ('asphalt', 'paving'))
    back_row(s)
    if name == 'gTileset_AlolaHauoli':                              # the set is full: what its own map has goes before what only others have
        s.skip = ('shallows', 'woods', 'lip')
        for one in ('villa', 'striped house, shut behind', 'blue flats, shut behind', 'tall blue flats, shut behind', 'patrol car on paving',
                    'sand drift', 'sand drift on asphalt', 'sand drift on paving'):
            del s.things[one]
    return s, NOTE


NOTE = ('The streets of Hau\'oli and Heahea. Letters: r asphalt with its kerb, # pavement of pale slabs, = white rail (on the pavement), h clipped hedge, T island trees, s b ~ w C as everywhere. '
        'The cafe (3x4) goes directly to the east of the Pokémon Centre, their feet on one line. Where a road or pavement ends on the beach, a row of "sand drift" (2x1) goes on its last row; it never ends on a lawn. '
        'Two kinds of front: the flat shop (malasada shop, clothes shop, tourist bureau), the gable (salon and photo club, 4x6, the door in the second column), and the big ones; mix them, never three of a kind in a row.')
