from build import Layer
from hisui import COAST, Hisui
import hisui_fields as fields
import hisui_heights as heights
import hisui_isles as isles
import hisui_kit as kit
import hisui_plants as plants
import hisui_shore as shore
import hisui_strand as strand


def make(general):
    s = Hisui('gTileset_HisuiCape', COAST, {'house': shore.DRIFT}, general)
    s.shown = 'bd'
    strand.strand(s)
    strand.sheer(s)
    wet = lambda x, y: 'sea'
    plants.trees(s, plants.oak, 'leaf', ',fdb')
    s.thing('pine bent by the wind', [Layer(isles.pine(), 'leaf')], 3)
    s.squeeze(4)
    s.thing('great tooth of rock', [Layer(heights.crag(), 'rock')], 5)
    s.squeeze(16)
    fields.ore(s, 'thunder ore', 'thunder')
    for ink, name in ('p', 'blue'), ('y', 'yellow'):
        s.thing('tree with %s berries' % name, [Layer(plants.fruit_tree(ink), 'leaf')], 1)
    s.squeeze(6)
    for k, name in enumerate(('reef in the surf', 'little reef in the surf')):
        rock, surf = fields.reef(k)
        s.fitted(name, [Layer(surf, 'sea'), Layer(rock, 'rock')], wet)
    for k, name in enumerate(('needle of rock in the sea', 'small needle of rock in the sea')):
        rock, surf = heights.needles_(k)
        s.fitted(name, [Layer(surf, 'sea'), Layer(rock, 'rock')], wet)
    s.squeeze(8)
    kit.mouths(s)
    s.squeeze(8)
    s.thing('driftwood', [Layer(shore.driftwood(), 'house')], 0, grounds=('sand',))
    strand.swash(s)
    plants.boulders(s, (0, 1, 2))
    s.thing('bush', [Layer(plants.bush(), 'leaf')], 0)
    kit.put(s, 'sign', kit.sign(), 0)
    return s, 'VEILSTONE CAPE: the long cream ridge between two seas, thin grass, berry trees, pines the wind has bent'
