from build import Layer
from hisui import COAST, Hisui
import hisui_fields as fields
import hisui_kit as kit
import hisui_plants as plants
import hisui_shore as shore
import hisui_strand as strand
import hisui_wrecks as wrecks


def make(general):
    s = Hisui('gTileset_HisuiBeach', COAST, {'house': shore.DRIFT, 'dead': strand.DEAD}, general)
    s.shown = 'b.'
    strand.strand(s)
    shore.put_pier(s)
    s.squeeze(6)
    wood, foam = strand.ship()
    s.fitted('small ship to KANTO', [Layer(wood, 'house'), Layer(foam, 'sea')], lambda x, y: 'sea', over={(x, y) for x in range(7) for y in range(4)}, on=0)
    s.things['small ship to KANTO']['on'] = 1
    s.squeeze(6)
    for name, c in ('goods under a cloth', strand.goods()), ('goods under a cloth, small', strand.goods(2)), ('beached pods', strand.pods()), ('beached pod', strand.pods(1)), \
            ('rusted anchor', strand.anchor()), ('old iron', strand.iron()), ('driftwood', shore.driftwood()):
        fields.alone(s, name, [Layer(c, 'house')], 0, grounds=('sand',))
    s.squeeze(8)
    for k in (0, 1):
        s.fitted(('shells', 'starfish and shell')[k], [Layer(strand.shells(k), 'sand')], lambda x, y: 'sand', walk={(0, 0)})
    fields.alone(s, 'bleached dead tree', [Layer(wrecks.dead_tree(0), 'dead')], 2, grounds=('sand',))
    s.squeeze(8)
    for k, name in enumerate(('reef in the surf', 'little reef in the surf')):
        rock, surf = fields.reef(k)
        s.fitted(name, [Layer(surf, 'sea'), Layer(rock, 'rock')], lambda x, y: 'sea')
    s.squeeze(8)
    s.thing('dune', [Layer(shore.knoll(), 'sand')], 0, grounds=('sand',))
    plants.boulders(s, (0, 1, 2))
    s.thing('bush', [Layer(plants.bush(), 'leaf')], 0)
    kit.put(s, 'crate', kit.crate())
    kit.put(s, 'barrel', kit.barrel())
    kit.put(s, 'sign', kit.sign(), 0)
    return s, 'the COBALT COASTLANDS, their open beach: pale sand, the landing with goods under cloth and the small ship, pods, old iron, driftwood, dead trees'
