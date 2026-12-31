"""AlolaRanch: Paniola Town, its street of false fronts, the ranch and its paddocks, Route 6's end."""
from alola import coast, SAND, SEA
from build import Layer, Set
from canvas import HOUSE
from cattle import bale, BARN, barn, false_front, hay_cart, hitching_rail, OCHRE, ranch_gate, water_tower, water_trough, windpump
from grounds import letter, steps
from huts import sign
from isle import plants, village
from joins import far, frost
from works import truck


PRINTS = ((3, 4), (3, 5), (4, 3), (6, 4), (6, 5), (11, 11), (11, 12), (12, 10), (14, 11), (14, 12))
GRIT = ((10, 3), (1, 10), (7, 13))


def packed(x, y, near):
    """brown earth trodden hard, a hoof print here and there"""
    v = frost('wWvv')(x, y, near)
    if near == 255 or v is None or far(x, y, near)[0] > 5:
        return 'v' if (x % 16, y % 16) in PRINTS else 'w' if (x % 16, y % 16) in GRIT else 'W'
    return v


def make(general):
    s = Set('gTileset_AlolaRanch', {'sea': SEA, 'sand': SAND, 'barn': BARN, 'ochre': OCHRE}, general)
    coast(s, surf=False)
    village(s, 'barn')
    a = s.letters
    a['e'] = letter(s, 'packed brown earth', 'barn', HOUSE, packed, joins='s')
    s.know('earth', a['e']['blob'])
    a['k'] = steps(s, 'barn', HOUSE, 'wWvVK', 'wooden steps')
    a['S'] = dict(a['k'], name='steps of logs in a rock face, one row a level', level=0)
    both = ('lawn', 'earth')
    s.thing('saloon', [Layer(false_front('SALOON', 6, 48), 'barn')], 1, door=(3, 5), grounds=both)
    s.thing('town house', [Layer(false_front('', 4, 16, None, False), 'ochre')], 1, door=(1, 5), grounds=both)
    s.thing('red town house', [Layer(false_front('', 4, 32, None, True), 'barn')], 1, door=(2, 5), grounds=both)
    s.thing('nursery', [Layer(false_front('NURSERY', 6, 48), 'ochre')], 1, door=(3, 5), grounds=both)
    s.thing('barn', [Layer(barn(), 'barn')], 2, door=(3, 6), grounds=both)
    s.thing('ranch gate', [Layer(ranch_gate(), 'barn')], 2, open_=[(x, y) for x in (1, 2, 3) for y in (2, 3)], grounds=both)
    s.thing('water tower', [Layer(water_tower(), 'barn')], 3, grounds=both)
    s.thing('wind pump', [Layer(windpump(), 'barn')], 3, grounds=both)
    s.thing('hay cart', [Layer(hay_cart(), 'barn')], 1, grounds=both)
    s.thing('red truck', [Layer(truck(), 'barn')], 1, grounds=both)
    s.thing('hay bale', [Layer(bale(), 'barn')], 0, grounds=both, on=True)
    s.thing('hitching rail', [Layer(hitching_rail(), 'ochre')], 0, grounds=both, on=True)
    s.thing('water trough', [Layer(water_trough(), 'ochre')], 0, grounds=both, on=True)
    s.thing('wooden board', [Layer(sign(), 'barn')], 0, grounds=both, on=True)
    plants(s, both, False)
    return s, NOTE


NOTE = ('A western street and a ranch. Letters: e packed brown earth (the street; it joins s), x wooden rail fence for paddocks (leave a gap to walk in), k wooden steps, h hibiscus hedge, = white rail, T island trees, s b ~ w C as everywhere. '
        'The ranch gate is walked through at its three middle cells; put the fence against its posts.')
