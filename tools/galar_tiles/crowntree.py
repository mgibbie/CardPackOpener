"""GalarCrowntree: inside the roofless temple of CROWN SHRINE: a giant white tree through a pale floor, a small altar at its foot. Fourth set
of the wish `tundra`."""
from build import Layer
from canvas import Canvas
from galar import Galar
from galar_crown import theme
from galar_peak import altar, column, PALE, SEE, stone_letters, white_tree
from galar_soft import past


def shade():
    """the wall's blue shade on what lies before it, gone after one tile"""
    c = Canvas(16, 16, PALE)
    return c.fill(lambda x, y: y < 5 or not past(y, 9.5, 9, x, y), lambda x, y: 'V' if y < 2 else 'M')


def make(general):
    s = Galar('gTileset_GalarCrowntree', {**SEE}, general, theme(), shared=('leaf',))
    s.letters['.'] = {'name': 'snow, untrodden', 'fill': [s.metatile(s.grounds['lawn'], [0] * 4, 0)]}
    stone_letters(s, None, None)
    s.thing('the white tree', [Layer(white_tree(), 'tree')], 7, grounds=('floor',), on=True)
    s.thing('altar', [Layer(altar(), 'pale')], 1, grounds=('floor',))
    s.thing('broken column', [Layer(column(3, False), 'pale')], 1, grounds=('floor',))
    s.thing('shade of the wall', [Layer(shade(), 'pale')], 0, open_={(0, 0)}, grounds=('floor',), on=True, note='a row of them right under the wall `B`, side by side')
    return s, 'The temple of CROWN SHRINE. The white tree stands with its crown over the snow as well as over the floor, never over the foot of the wall.'
