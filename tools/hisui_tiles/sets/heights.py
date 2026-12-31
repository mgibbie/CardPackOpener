from build import Layer
from hisui import FIELD, Hisui, but, country
import hisui_fields as fields
import hisui_heights as heights
import hisui_kit as kit
import hisui_plants as plants


def make(general):
    s = Hisui('gTileset_HisuiHeights', but(FIELD, leaf={11: 'a8c8f0'}), {'black': heights.BLACK}, general, without=('sand',))
    s.shown = '.m'
    country(s, trees=False)
    plants.trees(s, plants.birch, name='birches')
    s.squeeze(2)
    fields.dye(s, 'C', 'K', {'rock': 'black'}, 'black rock, the cliff of the falls')
    heights.put_arches(s)
    heights.put_broad_fall(s)
    s.fitted('spire', [Layer(heights.spire(), 'rock')], walk=(), over={(x, y) for x in range(3) for y in range(5)})
    for name, c, over in (('old column', heights.column(3), 2), ('broken column', heights.column(2, 'broken'), 1), ('fallen column', heights.lying_column(), 0)):
        s.thing(name, [Layer(c, 'rock')], over)
    for name, k in (('black needles', 0), ('black needle', 1)):
        c, foam = heights.needles_(k)
        s.fitted(name, [Layer(foam, 'sea'), Layer(c, 'black')], lambda x, y: 'water', over={(x, y) for x in range(2 - k) for y in range(2 - k)})
    s.squeeze(4)
    s.thing('cave mouth', [Layer(kit.mouth(1), 'rock')], 0, door=(1, 1))
    heights.dye_stamp(s, 'cave mouth', 'cave mouth in black rock', {'rock': 'black'})
    fields.ore(s, 'thunder ore', 'thunder')
    plants.boulders(s, (0, 1, 2))
    fields.camp(s, 'white', ('open', 'tent', 'fire'))
    kit.put(s, 'sign', kit.sign(), 0)
    return s, 'the OBSIDIAN FIELDLANDS, their high ground: arches of rock, the carved spire, the black rock with the broad fall'
