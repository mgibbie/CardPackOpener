"""The CORONET HIGHLANDS, their woods: dark trees, purple bells, long lakes under cliffs, the ring of broken pillars, two old doors, the pool of the moon."""
import hisui_borders as borders
import hisui_fields as fields
import hisui_heights as heights
import hisui_high as high
import hisui_kit as kit
import hisui_plants as plants
from build import Layer
from hisui import FIELD, HIGH, Hisui, but, country, ground, waterfall

DUSK = {1: '84a064', 2: '54784c', 3: '345440', 4: '203430'}

MOON = [(x, y) for y in range(3) for x in range(4)]


def make(general):
    s = Hisui('gTileset_HisuiHighwood', but(HIGH, rock={6: '8ca460', 7: '5c7844'}, sea=dict(enumerate(FIELD['sea'], 1))), {'dusk': but(HIGH, leaf=DUSK)['leaf'], 'next': FIELD['leaf']}, general, without=('sand',))
    s.shown = '.dm'
    country(s, trees=False)
    ground(s, '#', 'slabs', more=False)
    ground(s, 'M', 'moss', 'moss')
    borders.next_lawn(s)
    plants.trees(s, plants.oak, 'dusk', name='dark oaks')
    plants.species(s, 'R', plants.fir, 'dusk')
    s.letters['F'] = {'name': 'purple bells', 'fill': [s.ground_tile([Layer(high.bells(k), 'leaf')]) for k in (0, 1, 2)]}
    s.squeeze(3)
    waterfall(s, 2, 3)
    s.thing('old column', [Layer(heights.column(3), 'rock')], 2)
    s.thing('broken column', [Layer(heights.column(2, 'broken'), 'rock')], 1)
    s.thing('fallen column', [Layer(heights.lying_column(), 'rock')], 0)
    s.thing('old door', [Layer(high.stone_door(), 'rock')], 0, door=(2, 2))
    s.thing('old door closed by fallen rock', [Layer(high.stone_door('fallen'), 'rock')], 0)
    s.squeeze(3)
    s.fitted('moon in the pool', [Layer(high.moon_in_water(), 'sea')], lambda x, y: 'water', walk=MOON, behaviour=dict.fromkeys(MOON, 0x10), high=dict.fromkeys(MOON, 1), on=0)
    s.fitted('dancing ring', [Layer(high.dancing_ring(), 'leaf')], walk={(x, y) for x in range(7) for y in range(5)})
    plants.boulders(s, (0, 1, 2), moss=True)
    fields.ore(s, 'dusk and dawn ore', 'water')
    s.thing('tree with leaf stones', [Layer(plants.fruit_tree('y'), 'leaf')], 1)
    s.thing('tree with berries', [Layer(plants.fruit_tree('p'), 'leaf')], 1)
    s.squeeze(9)
    kit.put(s, 'crate', kit.crate(), 0)
    kit.put(s, 'sign', kit.sign(), 0)
    kit.gates(s, 'r')
    return s, 'the CORONET HIGHLANDS, their woods: dark trees, purple bells, broken pillars, two old doors, the pool of the moon'
