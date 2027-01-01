"""The old town on the mountain: worn white slabs with olive grass, broken columns, the legs of a statue, two stone beasts, soldiers' tents."""
import hisui_borders as borders
import hisui_coast as coast
import hisui_fields as fields
import hisui_heath as heath
import hisui_heights as heights
import hisui_kit as kit
import hisui_plants as plants
import hisui_plaza as plaza
from build import Layer
from hisui import HIGH, ICE, Hisui, cliff, country, flip, ground


def make(general):
    s = Hisui('gTileset_HisuiCelestica', HIGH, {'next': ICE['leaf']}, general, without=('sand', 'sea'))
    s.shown = '.#m'
    country(s, trees=False, water=False)
    ground(s, '#', 'slabs')
    borders.next_lawn(s, 'N', '#', 'the last snow')
    cliff(s, 'K', 'slabs', 'x', 'slabs', 'terrace of slabs, its wall bare', against='.dm')
    s.letters['#']['joins'] += 'Kx'
    plaza.white_stairs(s)
    plants.trees(s, plants.fir, name='firs')
    s.squeeze(3)
    s.thing('legs of a statue', [Layer(plaza.legs(), 'rock')], 3)
    s.squeeze(3)
    s.thing('stone beast, looks right', [Layer(plaza.beast(), 'rock')], 2)
    s.thing('stone beast, looks left', [Layer(flip(plaza.beast()), 'rock')], 2)
    s.fitted('round floor', [Layer(heath.round_floor(8), 'rock')], lambda x, y: 'slabs', walk={(x, y) for x in range(8) for y in range(8)}, on=0)
    s.things['round floor']['on'] = 1
    for k, name in enumerate(('slabs that are gone', 'few slabs that are gone')):
        fields.alone(s, name, [Layer(plaza.lost_slabs(k), 'leaf')], 0, grounds=('slabs',))
    s.thing('column', [Layer(heights.column(3), 'rock')], 2)
    s.thing('broken column', [Layer(heights.column(2, 'broken'), 'rock')], 1)
    s.thing('fallen column', [Layer(heights.lying_column(), 'rock')], 0)
    s.thing('old verse stone', [Layer(coast.verse_stone(), 'rock')], 1)
    fields.camp(s, 'grey', ('tent', 'fire', 'box', 'crate'), door='tent')
    s.squeeze(3)
    plants.boulders(s, (0, 1, 2))
    fields.ore(s, 'dusk and dawn ore', 'water')
    s.thing('tree with berries', [Layer(plants.fruit_tree('y'), 'leaf')], 1)
    kit.put(s, 'sign', kit.sign(), 0)
    return s, 'the old town on the mountain: worn white slabs, broken columns, the legs of a statue, two stone beasts, a camp of soldiers'
