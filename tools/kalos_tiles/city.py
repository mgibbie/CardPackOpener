"""KalosCity: Santalune and Routes 2, 3 and 22; its houses, school and gym serve other small cities as well."""
from build import Layer, Set
from grounds import fence, gravel, gravel_colours, steps, terrace, rock_boulder
from houses import BALL, big_house, cottage, CUP, gym, HAT, school, shop, timber_house
from parts import ashlar
from street import FLOWER_COLOURS, fountain, GARDEN_COLOURS, hedge, lattice
from town import BLUE, BROWN, flowers, GREEN, GROUND, GROUND_COLOURS, ON, pavings, pictures, PROPS, props


def make(general):
    s = Set('gTileset_KalosCity', {'blue': BLUE, 'green': GREEN, 'brown': BROWN, 'ground': GROUND_COLOURS, 'flower': FLOWER_COLOURS, 'garden': GARDEN_COLOURS, 'gravel': gravel_colours(general)}, general)
    a = s.letters
    pavings(s, 'paving', 'brick')
    gravel(s, '#q')
    a['k'] = steps(s, 'ground', GROUND, 'pPQRK', 'broad peach steps')
    a['W'] = terrace(s, 'blue', ashlar)
    a['h'] = fence(s, 'g2', hedge, 'clipped hedge')
    a['='] = fence(s, 'g2', lattice, 'green lattice fence')
    flowers(s, 'Y', 'yellow', 'y', 'Y')
    streets = ('lawn', 'paving', 'brick')
    houses = streets[:2]
    s.thing('cottage', pictures(s, 'green', cottage()), 1, door=(2, 4), grounds=houses)
    s.thing('small cottage', pictures(s, 'green', cottage(4, (8,), 32, (24,), 44)), 1, door=(2, 4), grounds=houses)
    s.thing('timber house', pictures(s, 'green', timber_house()), 1, door=(2, 5), grounds=houses)
    s.thing('big house', pictures(s, 'green', big_house()), 1, door=(2, 5), grounds=houses)
    for sign, name, bank in ((HAT, 'boutique', 'green'), (CUP, 'cafe', 'green')):
        s.thing(name, pictures(s, bank, shop(sign)), 1, door=(3, 4), grounds=houses)
    s.thing('school', pictures(s, 'green', school()), 1, door=(3, 5), grounds=houses)
    s.thing('gym', pictures(s, 'green', gym()), 1, door=(3, 5), grounds=houses)
    s.behind('roof behind a hedge', 'cottage').behind('small roof behind a hedge', 'small cottage')
    s.thing('fountain with roses', [Layer(fountain(), 'garden')], 1, grounds=streets)
    props(s, streets, PROPS)
    rock_boulder(s)
    return s, ('Santalune, Routes 2, 3 and 22: cream walls under green slate, half timber, boutique, cafe, school, gym, a fountain with roses, rose rocks, '
               'peach slabs (#), brick (q), green lattice (=), hedge (h), yellow flowers as tall grass (Y), a pale gravel road (s), broad steps (k) in the wall of a terrace (W).' + ON)
