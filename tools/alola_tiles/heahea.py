"""AlolaHeahea: the harbour front of Heahea City: ferry hall and ferry, shops under blinds, towers of glass; ILIMA's white house.

AlolaHeaheaEast (heahea_east.py) is the same streets with the offices, the laboratory and the hotel by its blue lagoon.
"""
from alola import coast, doors, SAND, SEA
from beach import ferry, ferry_hall, SHIPS
from build import Layer, Set
from canvas import Canvas
from coast import FLOOR
from grounds import letter
from hauoli import streets
from marina import QUAY
from modern import FLOOR16, hotel, LAGOON, LAGOONS, laboratory, lobby, office, planter, pool, shade, storeys
from pieces import shut
from plants import hibiscus, palm, trees
from shops import shop
from small_things import fishing_boat
from street import lamp
from white import BLUE, bungalow, CORAL, flat_roof, SUNNY

EAST = ('hotel', 'office block', 'games office', 'laboratory')
WEST = ('white house', 'ferry hall', 'ferry', 'tourist bureau', 'clothes shop', 'salon', 'cave mouth')
AS_HOUSE = dict(zip('KwvVQgGbBnyrR*t', 'KwvVQgGRrqteT*t'))       # the ship in the colours of the blue house


def blue_ferry():
    ship, c, of = ferry(), Canvas(160, 80), {v: k for k, v in SHIPS.items()}
    for y in range(80):
        for x in range(160):
            if ship.get(x, y):
                c.dot(x, y, AS_HOUSE[of.get(ship.get(x, y), ship.get(x, y))])
    return c


def cut(rows):
    """a house put together from the cells of others: rows of (picture, x, y)"""
    c = Canvas(16 * len(rows[0]), 16 * len(rows))
    for j, row in enumerate(rows):
        for i, (of, x, y) in enumerate(row):
            for b in range(16):
                for a in range(16):
                    if of.get(16 * x + a, 16 * y + b):
                        c.px[16 * j + b, 16 * i + a] = of.get(16 * x + a, 16 * y + b)
    return c


def glass_house(floors=2):
    """a narrower house of glass from behind: the roof lies a little lower than an office's"""
    c = Canvas(64, 64 + 16 * floors)
    y = flat_roof(c, 0, 6, 63, 30, 6)
    c.box(7, y, 56, c.h - 1, 'K', 'v')
    storeys(c, 8, y, 55, floors, FLOOR16)
    return lobby(c, 8, 55, c.h - 1, None)


def lodge():
    """the porter's lodge by the bridge, two wide"""
    s = shop('info')
    return cut([[(s, 0, y), (s, 4, y)] for y in range(5)])


def wing():
    """a wing of the hotel: a yellow roof, balconies, glass at its foot"""
    roof, tower, foot = bungalow(), hotel(), office(5, 3)
    rows = [[(roof, 0, 0), (roof, 3, 0), (roof, 3, 0), (roof, 5, 0)], [(roof, 0, 1), (roof, 3, 1), (roof, 4, 1), (roof, 5, 1)], [(roof, 0, 2), (roof, 1, 2), (roof, 1, 2), (roof, 5, 2)]]
    return cut(rows + [[(tower, x, 3) for x in (1, 2, 2, 5)]] * 2 + [[(foot, x, 6) for x in (0, 1, 1, 4)]])


def back_row(s):
    """houses of the second row, whose doors nobody sees: solid, put together of tiles the set has. Which set has which house: EAST, WEST"""
    g, p = 'glass house', 'pink tower'
    if 'white house' in s.things:
        w = 'white house'
        shut(s, 'wide glass house', [(g, y, (0, 1, 1, 3)) for y in range(6)])
        shut(s, 'glass house', [(g, y, (0, 1, 3)) for y in (0, 1, 2, 4, 5)])
        for tall, storeys_ in (('low ', 0), ('', 1), ('tall ', 2)):
            shut(s, tall + 'pink tower', [(p, y, (0, 1)) for y in (0, 1, 2) + (3,) * storeys_ + (5,)] + [(g, 5, (0, 3))])
        shut(s, 'white house', [(w, 0, (0, 3, 3, 3, 5)), (w, 1, (0, 3, 3, 4, 5)), (w, 2, (0, 1, 1, 1, 5)), (w, 3, (0, 1, 2, 4, 5)), (w, 4, (0, 1, 2, 4, 5))])
        return
    o, b, e, h, k = 'office block', 'laboratory', 'games office', 'hotel', 'hotel wing'
    foot = lambda y, n: [(o, y, (0,)), (b, y, (1,) * n), (o, y, (4,))]
    for name_, n, storeys_ in (('glass tower', 2, 2), ('glass house', 2, 1), ('narrow glass tower', 1, 2)):
        roof, middle = [(g, 0, (0, *(1,) * n, 3)), (b, 3, (0, *(1,) * n, 6)), (b, 4, (0, *(1,) * n, 6))], [(o, 3, (0, *(1,) * n, 4))] * storeys_
        shut(s, name_, roof + middle + [foot(5, n), foot(6, n) if storeys_ == 2 else (b, 6, (0, 1, 1, 6))])
    for name_, wide, n, storeys_ in (('broad glass house', (0, 1, 2, 3, 4), 3, 1), ('broad glass tower', (0, 1, 2, 2, 3, 4), 4, 2)):
        shut(s, name_, [(o, 0, wide), (o, 1, wide)] + [(o, y, (0, *(1,) * n, 4)) for y in (2,) + (3,) * storeys_] + [foot(5, n), foot(6, n)])
    shut(s, "porter's lodge", [('lodge', y, (0, 1)) for y in range(5)])
    for tall, storeys_ in (('low ', 0), ('', 1), ('tall ', 2)):
        shut(s, tall + 'pink tower', [(e, y, (0, 4)) for y in (0, 1, 2)] + [(o, y, (0, 4)) for y in (3,) * storeys_ + (5, 6)])
    for side, n, storeys_, second, third in (('west', 2, 2, (0, 1, 2, 3), (0, 1, 1, 3)), ('east', 3, 4, (0, 1, 1, 2, 3), (0, 1, 1, 1, 3))):
        shut(s, side + ' wing of the hotel', [(k, 0, third), (k, 1, second), (k, 2, third)] + [(h, 3, (1, *(2,) * n, 5))] * storeys_ + [(b, 6, (0, *(1,) * n, 6))])


def make(general, name='gTileset_AlolaHeahea', left_out=EAST):
    s = Set(name, {'sea': SEA, 'sand': SAND, 'sunny': SUNNY, 'blue': BLUE, 'coral': CORAL, 'lagoon': LAGOON, 'floor': QUAY}, general)
    coast(s, surf=False)
    s.skip = 'track', 'lip'
    streets(s)
    trees(s, grounds=('.', ',', 's'))
    if 'hotel' not in left_out:
        s.letters['W'] = letter(s, 'a bathing pool with a marble rim', 'lagoon', LAGOONS, pool, 0x10, level=1, solid=False)
    front = ('lawn', 'paving')

    def house(name, picture, look, over, door, grounds=('paving',)):
        if name not in left_out:
            s.thing(name, [Layer(picture(), look)], over, door=door, grounds=grounds)
    if 'hotel' not in left_out:
        doors(s, 'hotel', [Layer(hotel(), 'sunny')], [(3, 10)], over=3, grounds=front)
        s.thing('lodge', [Layer(lodge(), 'sunny')], 1, grounds=('paving',))
        s.thing('hotel wing', [Layer(wing(), 'sunny')], 2, grounds=front)
    house('office block', lambda: office(5, 3), 'blue', 2, (2, 6))
    house('games office', lambda: office(5, 2, 32, 'GAME'), 'coral', 2, (2, 5))
    house('laboratory', laboratory, 'blue', 2, (3, 6))
    s.thing('glass house', [Layer(glass_house(), 'blue')], 2, grounds=('paving',))
    s.thing('pink tower', [Layer(office(2, 3, None, None), 'coral')], 2, grounds=('paving',))
    house('white house', bungalow, 'sunny', 1, (3, 4), front)
    s.thing('planter', [Layer(planter(2), 'lagoon')], 0, grounds=front, on=True)
    s.thing('parasol', [Layer(shade(), 'lagoon')], 1, grounds=front, on=True)
    s.thing('street lamp', [Layer(lamp(), 'g5')], 1, grounds=front, on=True)
    s.thing('palm', [Layer(palm(), 'g2')], 2, grounds=front, on=True)
    s.thing('hibiscus', [Layer(hibiscus(), 'g2')], 0, on=True)
    if 'ferry hall' not in left_out:
        doors(s, 'ferry hall', [Layer(ferry_hall(), 'blue')], [(3, 5), (4, 5)], over=1, grounds=('paving',))
        s.thing('ferry', [Layer(blue_ferry(), 'blue')], 1, grounds=('sea',))
    house('tourist bureau', lambda: shop('info'), 'sunny', 1, (2, 4))
    house('clothes shop', lambda: shop('shirt'), 'coral', 1, (2, 4))
    house('salon', lambda: shop('comb'), 'coral', 1, (2, 4))
    s.thing('fishing boat', [Layer(fishing_boat(), 'blue')], 1, grounds=('sea',))
    back_row(s)
    return s, NOTE


NOTE = ('The streets of Heahea. Letters: r asphalt with its kerb, # pavement, = white rail (on the pavement), h clipped hedge, s b ~ w as everywhere, C rock (for the mouth of the tunnel). '
        'The houses that show no door ("glass house", "pink tower") stand edge to edge behind the others; roof, storeys and foot can be put together lower and higher.')
