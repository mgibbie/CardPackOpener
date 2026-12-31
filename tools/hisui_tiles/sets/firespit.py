from build import Layer
from hisui import Hisui, lean
import hisui_coast as coast
import hisui_fields as fields
import hisui_fire as fire
import hisui_kit as kit
import hisui_plants as plants
import hisui_strand as strand
import hisui_wrecks as wrecks


def make(general):
    s = Hisui('gTileset_HisuiFirespit', fire.black(), {'lava': fire.FIRE, 'scorched': fire.SCORCHED}, general)
    s.shown = 'bm.'
    strand.strand(s, tall=False, top='floor', more=lambda s: fire.lava(s, 'l', others='b.') and 'l')
    s.letters['b']['name'], s.letters['m']['name'] = 'black sand', 'black rock floor'
    s.letters[':'] = {'name': 'scorched tall grass on black sand', 'fill': [s.ground_tile([Layer(lean(k), 'scorched')], 2, 'sand') for k in (0, 1)]}
    s.letters['b']['joins'] += ':'
    s.letters['m']['joins'] += 'l:'
    plants.trees(s, plants.oak, 'leaf', ',fdb')
    s.squeeze(3)
    fire.put_volcano(s)
    s.squeeze(16)
    fire.put_fires(s, lumps=(0,))
    s.thing('tree with yellow berries', [Layer(plants.fruit_tree('y'), 'leaf')], 1)
    fields.ore(s, 'thunder ore', 'thunder')
    for k, name in ((2, 'burnt tree'),):
        s.thing(name, [Layer(wrecks.dead_tree(k), 'scorched')], 2, grounds=('sand', 'floor'))
    s.squeeze(10)
    s.thing('old verse stone', [Layer(coast.verse_stone(), 'rock')], 1)
    plants.boulders(s, (1, 2))
    kit.put(s, 'crate', kit.crate())
    s.thing('bush', [Layer(plants.bush(), 'leaf')], 0)
    return s, 'FIRESPIT ISLAND: the thin black volcano, lava round its foot, black sand, a green slope where one lands'
