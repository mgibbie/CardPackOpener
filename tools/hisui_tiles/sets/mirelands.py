from build import Layer
from hisui import Hisui, country, flowers, grass, ground, meet
import hisui_fields as fields
import hisui_heights as heights
import hisui_kit as kit
import hisui_lake as lake
import hisui_mire as mire
import hisui_plants as plants


def make(general):
    s = Hisui('gTileset_HisuiMirelands', mire.LAND, {'rust': lake.RUST, 'dark': heights.BLACK, 'blue': mire.BLUE}, general, without=('sand',))
    s.shown = '.d'
    country(s)
    ground(s, 'q', 'gold', joins='gO=i')
    grass(s, 'g', 'golden grain', 'gold', mire.grain)
    grass(s, 'c', 'white cotton grass', 'lawn', mire.cotton)
    ground(s, 'o', 'slop', more=False)
    mire.round_pool(s)
    s.squeeze(8)
    mire.crossings(s)
    fields.dye(s, 'C', 'R', {'rock': 'rust'}, 'cliff of red earth')
    fields.dye(s, 'C', 'K', {'rock': 'dark'}, 'dark cliff, the outside of the lake\'s ring')
    plants.boulders(s, (1, 2, 3))
    s.thing('one great tree', [Layer(mire.lone_tree(), 'leaf')], 3)
    s.thing('torn old tent', [Layer(mire.torn_tent(), 'kit')], 1)
    s.squeeze(12)
    for k, name in enumerate(('damp hollow', 'small damp hollow')):
        c = mire.damp(k)
        s.fitted(name, [Layer(c, 'leaf')], walk={(x, y) for x in range(3) for y in range(2)})
    fields.camp(s, 'grey', ('open', 'tent', 'fire', 'cold', 'crate', 'box'))
    kit.gates(s, 'p')
    s.thing('honey tree', [Layer(mire.honey_tree(), 'leaf')], 2)
    s.squeeze(6)
    fields.ore(s, 'thunder ore', 'thunder')
    s.thing('tree with pink berries', [Layer(plants.fruit_tree('p'), 'leaf')], 1)
    heights.dye_stamp(s, 'tree with pink berries', 'tree with blue berries', {'leaf': 'blue'})
    plants.in_water(s, 'lotus', mire.lotus(), wet='water')
    plants.in_water(s, 'lily pads', plants.pads(), wet='water')
    plants.in_water(s, 'reeds', plants.reeds(0), wet='water')
    kit.put(s, 'sign', kit.sign(), 0)
    return s, 'the CRIMSON MIRELANDS, their open land: gold grain, cotton grass, round pools, crossings of logs, boulders, the torn tent'
