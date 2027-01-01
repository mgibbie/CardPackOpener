from build import Layer
from hisui import Hisui
import hisui_fields as fields
import hisui_fire as fire
import hisui_kit as kit
import hisui_plants as plants
import hisui_strand as strand
import hisui_wrecks as wrecks


def make(general):
    s = Hisui('gTileset_HisuiMolten', fire.black(), {'lava': fire.FIRE, 'scorched': fire.SCORCHED}, general)
    s.shown = 'mb'
    strand.strand(s, tall=False, top='floor', more=lambda s: fire.lava(s, 'l', others='b.') and 'l')
    s.letters['b']['name'], s.letters['m']['name'] = 'black sand', 'black rock floor'
    s.letters['m']['joins'] += 'l'
    fire.put_clover(s)
    s.squeeze(16)
    fire.put_mouth(s)
    fire.put_fires(s)
    s.squeeze(8)
    for k, name in ((0, 'forked burnt tree'), (2, 'burnt tree')):
        s.thing(name, [Layer(wrecks.dead_tree(k), 'scorched')], 2, grounds=('floor',))
    s.squeeze(6)
    fields.ore(s, 'fire ore', 'fire')
    for k, name in enumerate(('pebbles', 'small boulder', 'boulder')):           # at home on the rock floor: the sheet has no tiles left to show them twice
        s.thing(name, [Layer(plants.boulder(k), 'rock')], k > 1, grounds=('floor',))
    kit.put(s, 'sign', kit.sign(), 0)
    return s, 'MOLTEN ARENA: three black slabs afloat in lava round a small round floor, the mouth of the lava dome'
