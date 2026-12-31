"""GalarCrownpeak: PATH TO THE PEAK and CROWN SHRINE from outside: old stairs on a ridge with sky on both sides, fallen columns, the pale
walls without a roof and the white crown of the tree above them. Third set of the wish `tundra`."""
from build import Layer
from galar import Galar, hills
from galar_crown import theme
from galar_peak import cloud, column, crown_of_leaves, great_door, lying, SEE, stone_letters
from galar_snow import SEE as SNOWS, snows
from galar_things import DEN_COLOURS, dens


def make(general):
    s = Galar('gTileset_GalarCrownpeak', {'ice': SNOWS['ice'], 'den': DEN_COLOURS, **SEE}, general, theme(), shared=('leaf', 'rock', 'way'))
    s.letters['.'] = {'name': 'snow, untrodden', 'fill': [s.metatile(s.grounds['lawn'], [0] * 4, 0)]}
    snows(s)
    hills(s, stairs=False)
    stone_letters(s)
    dens(s)
    s.thing('temple front', [Layer(great_door(), 'pale')], 1, door=(3, 6), grounds=('lawn', 'floor'))
    s.thing('crown of leaves', [Layer(crown_of_leaves(), 'tree')], 0, grounds=('wall top',))
    s.thing('column', [Layer(column(), 'pale')], 2, grounds=('lawn', 'floor'))
    s.thing('broken column', [Layer(column(3, False), 'pale')], 1, grounds=('lawn', 'floor'))
    s.thing('fallen column', [Layer(lying(), 'pale')], 0, grounds=('lawn', 'floor'))
    s.thing('cloud', [Layer(cloud(5, 2), 'pale')], 0, grounds=('sky',))
    s.thing('small cloud', [Layer(cloud(3, 1, 1), 'pale')], 0, grounds=('sky',))
    return s, 'PATH TO THE PEAK, CROWN SHRINE.'
