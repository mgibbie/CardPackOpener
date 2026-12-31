from build import Layer
from hisui import COAST, Hisui
import hisui_cape as cape
import hisui_fields as fields
import hisui_heights as heights
import hisui_kit as kit
import hisui_plants as plants
import hisui_strand as strand


def make(general):
    s = Hisui('gTileset_HisuiArches', COAST, {}, general)
    s.shown = 'bd'
    strand.strand(s, steps=False, tall=False)
    strand.sheer(s)
    wet = lambda x, y: 'sea'
    for k, name, gate, foot in ((0, 'great arch of pale rock over the sea', range(3, 6), 7), (1, 'farther arch of pale rock over the sea', range(2, 4), 4)):
        rock, surf = cape.arch(k)
        w, h = rock.w // 16, rock.h // 16
        crown = {(x, y) for y in range(3) for x in gate}
        way = {(x, y): 0x15 for x in gate for y in range(h)}
        s.fitted(name, [Layer(surf, 'sea'), Layer(rock, 'rock')], wet, over=crown, behaviour=way, high=dict.fromkeys(crown, 1), on=0, note='one swims through under it: columns %d to %d' % (gate[0], gate[-1]))
        s.things[name]['on'] = 1
    s.squeeze(6)
    s.fitted('gravestone in a ring of flat stones', [Layer(cape.grave(), 'rock')], walk={(0, 1), (2, 1), (0, 2), (1, 2), (2, 2)})
    s.thing('tree with blue berries', [Layer(plants.fruit_tree('p'), 'leaf')], 1)
    s.squeeze(6)
    rock, surf = fields.reef(1)
    s.fitted('little reef in the surf', [Layer(surf, 'sea'), Layer(rock, 'rock')], wet)
    rock, surf = heights.needles_(1)
    s.fitted('small needle of rock in the sea', [Layer(surf, 'sea'), Layer(rock, 'rock')], wet)
    s.squeeze(8)
    strand.swash(s)
    plants.boulders(s, (1,))
    s.squeeze(8)
    s.thing('bush', [Layer(plants.bush(), 'leaf')], 0)
    kit.put(s, 'sign', kit.sign(), 0)
    return s, 'VEILSTONE CAPE: where the ridge ends: the two pale arches and the grave before them'
