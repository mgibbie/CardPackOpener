"""The PEARL SETTLEMENT: round white homes with rose bands and snow on their crowns on four terraces, pink and white cloths, stairs of planks, a stone bridge over the
ice river, a fenced hot spring at the top."""
import hisui_fields as fields
import hisui_glacier as glacier
import hisui_heath as heath
import hisui_kit as kit
import hisui_pearl as pearl
import hisui_plants as plants
from build import Layer
from hisui import ICE, Hisui, but, country, ground


def make(general):
    wet = dict(zip((9, 10, 11, 12), ('88a868', '6c9058', '54784c', '3c5c40')))
    s = Hisui('gTileset_HisuiPearl', but(ICE, way=wet), {'felt': pearl.ROSE, 'spring': glacier.SPRING_COLOURS}, general, without=('sand',))
    s.shown = '.d#=g'
    country(s, trees=False)
    ground(s, '#', 'slabs', more=False)
    ground(s, 'g', 'gold', 'wet green grass')
    glacier.warm_pool(s)
    plants.trees(s, plants.snow_fir, name='firs under snow')
    s.squeeze(3)
    heath.put_deck(s, bank='felt')
    s.fitted('round home', [Layer(pearl.home(), 'felt')], over={(x, 0) for x in range(5)}, door=(2, 4))
    s.fitted('round home, shut', [Layer(pearl.home(door=False), 'felt')], over={(x, 0) for x in range(5)})
    s.fitted('great round home', [Layer(pearl.home(7, 6), 'felt')], over={(x, 0) for x in range(7)}, door=(3, 5))
    s.squeeze(3)
    pearl.put_low_bridge(s)
    s.fitted('stair of planks', [Layer(heath.flight(3, 4), 'felt')], walk={(x, y) for x in range(1, 3) for y in range(3)})
    kit.put(s, 'rose banner (~)', pearl.banner(), 2, 'felt')
    kit.put(s, 'white banner (~)', pearl.banner(False), 2, 'felt')
    kit.put(s, 'lamp (~)', kit.lamp(), 1)
    s.squeeze(3)
    kit.pasture(s, 'h', 'fence round the spring')
    s.thing('tree with blue berries', [Layer(plants.fruit_tree('p'), 'leaf')], 1)
    s.squeeze(4)
    plants.boulders(s, (0, 1))
    kit.put(s, 'crate', kit.crate(), 0)
    kit.put(s, 'sign', kit.sign(), 0)
    return s, 'the PEARL SETTLEMENT: round white homes with rose bands under snow, pink and white cloths, stairs of planks, a stone bridge, a fenced hot spring'
