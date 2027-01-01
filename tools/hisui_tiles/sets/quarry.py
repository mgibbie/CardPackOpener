"""The ANCIENT QUARRY: ledges of orange clay cut square, the last block half in the wall, the tall pillar, the square arch, the roofs over both ends."""
import hisui_fields as fields
import hisui_kit as kit
import hisui_plants as plants
import hisui_quarry as quarry
from build import Layer
from hisui import HIGH, Hisui, but, cliff, country, ground


def make(general):
    s = Hisui('gTileset_HisuiQuarry', but(HIGH, rock=quarry.CLAY, way=quarry.MUD), {}, general, without=('sand', 'sea'))
    s.shown = 'm.d'
    s.feet = 'dm'
    country(s, trees=False, water=False)
    ground(s, 'u', 'mud', on='floor')
    ground(s, '#', 'slabs', on='floor', more=False)
    cliff(s, 'K', 'floor', 'x', 'floor', 'ledge of clay, bare', against='.du')
    s.letters['m']['joins'] += 'Kxu#'
    plants.trees(s, plants.fir, name='firs')
    plants.small(s)
    s.squeeze(3)
    s.thing('half-cut block', [Layer(quarry.half_cut(), 'rock')], 0, grounds=('floor',))
    s.squeeze(3)
    s.thing('cut block', [Layer(quarry.cut_block(), 'rock')], 1, grounds=('floor',))
    s.thing('small cut block', [Layer(quarry.cut_block(2, 2), 'rock')], 0, grounds=('floor',))
    s.thing('square pillar', [Layer(quarry.pillar(), 'rock')], 4, grounds=('floor',))
    way = {(x, y) for x in (2, 3) for y in range(5)}
    s.fitted('square arch', [Layer(quarry.square_arch(), 'rock')], lambda x, y: 'floor', walk=way, over={(x, y) for x in range(6) for y in range(2)})
    w = 8
    s.fitted('roof of rock', [Layer(quarry.roof(w), 'rock')], lambda x, y: 'floor', walk={(x, 3) for x in range(2, w - 2)}, over={(x, y) for x in range(w) for y in range(3)})
    s.thing('sawn wall', [Layer(quarry.sawn(), 'rock')], 0)
    s.thing('niche', [Layer(quarry.niche(), 'rock')], 0)
    s.thing('cave mouth', [Layer(kit.mouth(1), 'rock')], 0, door=(1, 1))
    plants.boulders(s, (0, 1, 2, 3))
    fields.ore(s, 'dusk and dawn ore', 'water')
    fields.ore(s, 'iron ore', 'fire')
    kit.put(s, 'crate', kit.crate(), 0)
    kit.put(s, 'sign', kit.sign(), 0)
    return s, 'the ANCIENT QUARRY: orange clay cut square, the half-cut block, the pillar, the arch, two roofs of rock'
