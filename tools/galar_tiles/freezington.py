"""GalarFreezington: FREEZINGTON, timbered houses under steep snow round three carrot plots and a stone king with nothing on his head."""
from build import Layer
from canvas import HOUSE
from galar import Galar, field, hills, SNOW
from galar_fit import fitted, rows
from galar_houses import put
from galar_snow import SEE as SNOWS, snows, snowy_woods
from galar_things import props, rail_fence
from galar_village import barrier, carrot_box, carrots, chalet, king, logs, mayors, SEE, side_barrier, spade, wares
from grounds import fence, letter


def make(general):
    s = Galar('gTileset_GalarFreezington', {'sfir': SNOWS['sfir'], **SEE}, general, SNOW, shared=('leaf', 'rock', 'way', 'wall', 'town'))
    s.letters['.'] = {'name': 'snow, untrodden', 'fill': [s.metatile(s.grounds['lawn'], [0] * 4, 0)]}
    snows(s, deep_=None)
    snowy_woods(s, 0, grounds='.')
    hills(s, stairs=True)
    field(s)
    s.letters['a'] = letter(s, 'carrots growing in the field', 'statue', HOUSE, carrots, 0, 'field', solid=True)
    s.letters['='] = fence(s, 'wall', rail_fence, 'rail fence')
    other = chalet()
    other.px[:] = other.px[:, ::-1].copy()
    put(s, 'house', chalet(), 'home', (2, 5), 3)
    put(s, 'house 2', other, 'home', (2, 5), 3)
    put(s, "mayor's house", mayors(), 'home', (4, 6), 3)
    ways = dict(grounds=('lawn', 'lane'), on=True)
    s.thing('king', [Layer(king(), 'statue')], 3, **ways)
    s.thing('king crowned', [Layer(king(True), 'statue')], 3, **ways)
    s.thing('barrier', [Layer(barrier(), 'statue')], 1, **ways, road=(1, 3), note='across a way three wide that runs north to south')
    s.thing('barrier up', [Layer(barrier(True), 'statue')], 1, open_=[(x, 2) for x in (1, 2, 3)], **ways, road=(1, 3))
    fitted(s, 'side barrier', [(side_barrier(), 'statue')], rows('lawn', 'lane', 'lane', 'lane', 'lawn'), over=[(0, 0)], note='across a way three wide that runs east to west: its posts stand in the snow above and below')
    s.thing('wares', [Layer(wares(), 'statue')], 0, **ways)
    s.thing('crate of carrots', [Layer(carrot_box(), 'statue')], 1, on=True)
    s.thing('spade', [Layer(spade(), 'statue')], 1, on=True)
    s.thing('logs', [Layer(logs(), 'statue')], 1, on=True)
    props(s, ('signpost', 'letter box'))
    return s, 'FREEZINGTON.'
