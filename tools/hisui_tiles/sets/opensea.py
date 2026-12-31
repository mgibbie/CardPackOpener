from build import Layer
from hisui import COAST, Hisui, cliff, meet
import hisui_coast as coast
import hisui_fields as fields
import hisui_heights as heights
import hisui_isles as isles
import hisui_kit as kit
import hisui_plants as plants
import hisui_shore as shore
import hisui_strand as strand


def make(general):
    s = Hisui('gTileset_HisuiOpensea', COAST, {'deep': isles.DEEP, 'weed': isles.WEED, 'kit': COAST['kit'], 'house': shore.DRIFT}, general, without=('kit',))   # the waters first: the engine colours General's own pieces in palettes up to 12
    s.shown = 'bm.'
    strand.strand(s)
    cliff(s, 'D', top='floor', holds='', out='floor', name='rock, its top bare stone', against='w~b')
    s.letters['m']['joins'] += 'D~wuy'
    meet(s, 'm', 'b')
    isles.the_deep(s)
    isles.green(s)
    plants.trees(s, plants.oak, 'leaf', ',fdb')
    s.squeeze(6)
    s.thing('pine bent by the wind', [Layer(isles.pine(), 'leaf')], 3)
    for k, name in enumerate(('reef in the surf', 'little reef in the surf')):
        rock, surf = fields.reef(k)
        s.fitted(name, [Layer(surf, 'sea'), Layer(rock, 'rock')], lambda x, y: 'sea')
    s.squeeze(6)
    for k, name in enumerate(('needle of rock in the sea', 'small needle of rock in the sea')):
        rock, surf = heights.needles_(k)
        s.fitted(name, [Layer(surf, 'sea'), Layer(rock, 'rock')], lambda x, y: 'sea')
    rock, surf = isles.sea_hole()
    s.fitted('cave mouth on the water', [Layer(surf, 'sea'), Layer(rock, 'rock')], lambda x, y: 'sea', walk={(1, 2)}, door=(1, 1),
             note='rows 1 and 2 over the lowest two rows of a cliff that stands in `w`, row 3 is the flat stone one steps out on')
    s.squeeze(6)
    s.thing('cave mouth', [Layer(kit.mouth(1), 'rock')], 0, door=(1, 1))
    s.thing('old verse stone', [Layer(coast.verse_stone(), 'rock')], 1)
    s.thing('driftwood', [Layer(shore.driftwood(), 'house')], 0, grounds=('sand',))
    s.thing('tree with yellow berries', [Layer(plants.fruit_tree('y'), 'leaf')], 1)
    s.fitted('shells', [Layer(strand.shells(0), 'sand')], lambda x, y: 'sand', walk={(0, 0)})
    s.squeeze(8)
    plants.boulders(s, (0, 1, 2))
    s.thing('bush', [Layer(plants.bush(), 'leaf')], 0)
    kit.put(s, 'crate', kit.crate())
    kit.put(s, 'sign', kit.sign(), 0)
    return s, 'the open sea of the COASTLANDS: the dark deep, shallows green with weed, small isles, a hole in the cliff at the water'
