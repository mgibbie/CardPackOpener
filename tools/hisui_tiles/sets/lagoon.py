from build import Layer
from hisui import COAST, Hisui
import hisui_fields as fields
import hisui_kit as kit
import hisui_plants as plants
import hisui_shore as shore
import hisui_strand as strand
import hisui_wrecks as wrecks


def make(general):
    s = Hisui('gTileset_HisuiLagoon', COAST, {'spring': strand.SPRING_COLOURS, 'house': shore.DRIFT, 'dead': strand.DEAD}, general)
    s.shown = 'bd.~'
    strand.strand(s)
    strand.warm_pool(s)
    s.squeeze(6)
    s.thing('palm bent by the wind', [Layer(strand.palm(0), 'leaf')], 3, grounds=('sand',))
    s.thing('young palm', [Layer(strand.palm(1), 'leaf')], 2, grounds=('sand',))
    s.squeeze(6)
    fields.camp(s, 'white', most=('open', 'tent', 'fire', 'cold', 'bench', 'table', 'box', 'crate'))
    s.squeeze(8)
    kit.put(s, 'building place', kit.building_place())
    plants.trees(s, plants.oak, 'leaf', ',fd')
    fields.alone(s, 'bleached dead tree', [Layer(wrecks.dead_tree(1), 'dead')], 2, grounds=('sand',))
    s.squeeze(8)
    fields.ore(s, 'fire ore', 'fire')
    strand.put_steam(s)
    s.squeeze(8)
    s.thing('tree with yellow berries', [Layer(plants.fruit_tree('y'), 'leaf')], 1)
    fields.alone(s, 'driftwood', [Layer(shore.driftwood(), 'house')], 0, grounds=('sand',))
    s.fitted('shells', [Layer(strand.shells(0), 'sand')], lambda x, y: 'sand', walk={(0, 0)})
    plants.boulders(s, (0, 1, 2))
    s.thing('bush', [Layer(plants.bush(), 'leaf')], 0)
    kit.put(s, 'sign', kit.sign(), 0)
    return s, 'the COBALT COASTLANDS, their still bays: palms bent by the wind, warm round pools with a yellow rim, sand bars and islets, a camp'
