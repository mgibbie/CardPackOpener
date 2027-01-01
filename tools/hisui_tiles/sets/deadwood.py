from build import Layer
from hisui import COAST, LETTERS, WAY, Hisui
import hisui_fields as fields
import hisui_kit as kit
import hisui_plants as plants
import hisui_ruin as ruin
import hisui_shore as shore
import hisui_strand as strand
import hisui_wrecks as wrecks

LETTERS.setdefault('mist', WAY)
MIST = ['d4cec2'] * 12 + 'faf8f4 eeebe4 e2ded5'.split()          # the fog has a bank of its own, so that it can drift


def make(general):
    s = Hisui('gTileset_HisuiDeadwood', COAST, {'ash': strand.ASH, 'dead': strand.GLOOM, 'house': shore.DRIFT, 'mist': MIST}, general)
    s.shown = 'g.'
    strand.strand(s, ash='g', tall=False, steps=False)
    kit.put(s, 'sign', kit.sign(), 0)
    plants.trees(s, plants.bare, 'dead', 'g:b', 'dead trees, close together', 'ash')
    s.squeeze(6)
    for k, name in enumerate(('forked dead tree', 'broad dead tree', 'snapped dead tree', 'fallen dead tree')):
        s.thing(name, [Layer(wrecks.dead_tree(k), 'dead')], 1 if k == 3 else 2, grounds=('ash', 'lawn') if k < 2 else ('ash',))
    s.squeeze(6)
    under = {(3, 1), (3, 2)}
    s.fitted('wreck on her back', [Layer(wrecks.capsized(), 'house')], lambda x, y: 'ash', walk=under | {(3, 3)}, over=under | {(x, 0) for x in range(7)}, note='one creeps under her: column 3 is open from N to S')
    s.squeeze(6)
    s.fitted('wreck with a leaning mast', [Layer(wrecks.upright(), 'house')], lambda x, y: 'ash', over={(x, y) for x in range(7) for y in range(4)})
    s.squeeze(6)
    rock, surf = fields.reef(0)
    s.fitted('reef in the surf', [Layer(surf, 'sea'), Layer(rock, 'rock')], lambda x, y: 'sea')
    s.squeeze(12)
    s.thing('driftwood', [Layer(shore.driftwood(), 'house')], 0, grounds=('ash', 'sand'))
    s.thing('ribs of a boat', [Layer(strand.ribs(), 'house')], 0, grounds=('ash', 'sand'))
    for k, name in enumerate(('fog (~)', 'thin fog (~)')):
        four = {(x, y) for x in range(3) for y in range(2)}
        s.fitted(name, [Layer(ruin.fog(k), 'mist')], lambda x, y: 'ash', walk=four, over=four)
    s.squeeze(32)
    plants.boulders(s, (0, 1, 2))
    kit.put(s, 'crate', kit.crate())
    kit.put(s, 'barrel', kit.barrel())
    return s, 'DEADWOOD HAUNT: dead grey trees on grey sand, withered grass, fog, two wrecks'
