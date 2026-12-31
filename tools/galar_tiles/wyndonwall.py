"""GalarWyndonwall: ROUTE 10, the long climb through the snow to the brick wall and the gate of WYNDON. Same snow as GalarSnow."""
from build import Layer
from galar import Galar, grass, hills, slabs, SNOW
from galar_city import BRICK, put_gate, wall_letters
from galar_snow import big_snow_fir, camp_tent, SEE, snowman, snows, snowy_boulder, snowy_woods
from galar_things import props


def make(general):
    s = Galar('gTileset_GalarWyndonwall', {'sfir': SEE['sfir'], 'brick': BRICK, 'camp': SEE['camp']}, general, SNOW, shared=('leaf', 'rock', 'way', 'town'))
    s.letters['.'] = {'name': 'snow, untrodden', 'fill': [s.metatile(s.grounds['lawn'], [0] * 4, 0)]}
    grass(s)
    snows(s)
    slabs(s)
    snowy_woods(s)
    hills(s)
    wall_letters(s)
    put_gate(s, 'gate of WYNDON', True)
    s.thing('big fir', [Layer(big_snow_fir(1), 'sfir')], 3)
    s.thing('snowman', [Layer(snowman(), 'town')], 1)
    s.thing('big rock', [Layer(snowy_boulder(3, 3), 'rock')], 1)
    s.thing('rock', [Layer(snowy_boulder(2, 2), 'rock')], 1)
    s.thing('tent', [Layer(camp_tent(), 'camp')], 1)
    props(s, ('notice board', 'street lamp'))
    return s, 'ROUTE 10: snow, a camp, a notice board, and at the N edge the wall of WYNDON with its gate.'
