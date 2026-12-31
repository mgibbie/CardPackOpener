"""The gorges of the CORONET HIGHLANDS: a needle of rock in a deep road, a stone bridge over a loud river, short stones in rows like teeth."""
import hisui_crags as crags
import hisui_fields as fields
import hisui_high as high
import hisui_kit as kit
import hisui_plants as plants
from build import Layer
from hisui import HIGH, Hisui, cliff, country, waterfall


def make(general):
    s = Hisui('gTileset_HisuiCrags', HIGH, {}, general, without=('sand',))
    s.shown = '.dm'
    country(s, trees=False)
    cliff(s, 'K', 'floor', 'x', 'floor', 'cliff, bare on top', against='.dp')
    s.letters['m']['joins'] += 'Kx'
    plants.trees(s, plants.fir, name='firs')
    plants.small(s)
    s.letters['Z'] = {'name': 'short stones in rows, like teeth', 'solid': True, 'fill': [s.ground_tile([Layer(crags.tooth(k), 'rock')]) for k in (0, 4, 2, 5, 1, 3)]}
    s.squeeze(3)
    s.thing('needle of rock', [Layer(crags.needle(), 'rock')], 6, grounds=('floor',))
    crags.put_stone_bridge(s)
    s.squeeze(3)
    waterfall(s, 4, 3)
    rocks, foam = high.fall_rocks()
    s.fitted('rocks under a fall', [Layer(foam, 'sea'), Layer(rocks, 'rock')], lambda x, y: 'water', walk=(), on=0, note='in water, under the foot of a fall')
    s.thing('cave mouth', [Layer(kit.mouth(1), 'rock')], 0, door=(1, 1))
    plants.boulders(s, (0, 1, 2, 3))
    fields.ore(s, 'dusk and dawn ore', 'water')
    kit.put(s, 'sign', kit.sign(), 0)
    return s, 'the gorges of the CORONET HIGHLANDS: the needle, the stone bridge, the stones in rows, boulders'
