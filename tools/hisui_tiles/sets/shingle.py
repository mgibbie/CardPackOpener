from build import Layer
from hisui import COAST, Hisui, but
import hisui_fields as fields
import hisui_heights as heights
import hisui_kit as kit
import hisui_plants as plants
import hisui_shore as shore
import hisui_strand as strand
import hisui_wrecks as wrecks

# the high dark cliff of ISLESPY SHORE: the rock bank's letters in slate
SLATE = COAST['rock'][:1] + 'c8c4c0 9c9894 706c70 484850'.split() + '948e8c 58565e 9c9894 827e80 6a686e 54545c 40404a 2c2c38 54545c 0c0c14'.split()


def make(general):
    s = Hisui('gTileset_HisuiShingle', COAST, {'shingle': strand.SHINGLE, 'dark': SLATE, 'house': shore.DRIFT, 'dead': strand.DEAD}, general)
    s.shown = 'bh'
    strand.strand(s, dry=False)
    strand.shingle(s)
    fields.dye(s, 'C', 'D', {'rock': 'dark'}, 'high dark cliff')
    s.squeeze(6)
    for name, c in ('ribs of a boat', strand.ribs()), ('driftwood', shore.driftwood()):
        s.thing(name, [Layer(c, 'house')], 0, grounds=('sand', 'shingle'))
    for k in (0, 1):
        s.thing(('teeth of rock', 'tooth of rock')[k], [Layer(strand.tooth(k), 'rock')], 1, grounds=('sand', 'shingle'))
    s.squeeze(6)
    for k, name in enumerate(('reef in the surf', 'little reef in the surf')):
        rock, surf = fields.reef(k)
        s.fitted(name, [Layer(surf, 'sea'), Layer(rock, 'rock')], lambda x, y: 'sea')
    for k, name in enumerate(('needle of rock in the sea', 'small needle of rock in the sea')):
        rock, surf = heights.needles_(k)
        s.fitted(name, [Layer(surf, 'sea'), Layer(rock, 'rock')], lambda x, y: 'sea')
    s.squeeze(6)
    s.thing('cave mouth', [Layer(kit.mouth(1), 'rock')], 0, door=(1, 1))
    s.thing('cave mouth in dark rock', [Layer(kit.mouth(1), 'dark')], 0, door=(1, 1))
    s.thing('dead tree', [Layer(wrecks.dead_tree(0), 'dead')], 2, grounds=('sand', 'shingle'))
    fields.alone(s, 'dune', [Layer(shore.knoll(), 'sand')], 0, grounds=('sand',))
    s.thing('tree with blue berries', [Layer(plants.fruit_tree('p'), 'leaf')], 1)
    s.squeeze(8)
    s.fitted('shells', [Layer(strand.shells(0), 'sand')], lambda x, y: 'sand', walk={(0, 0)})
    plants.boulders(s, (0, 1, 2))
    kit.put(s, 'crate', kit.crate())
    kit.put(s, 'sign', kit.sign(), 0)
    return s, 'the COBALT COASTLANDS, their hard shores: grey shingle, teeth of rock in the surf, the ribs of boats, a high dark cliff with a cave mouth'
