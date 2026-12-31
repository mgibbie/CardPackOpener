from build import Layer
from hisui import FIELD, Hisui, but, country
import hisui_fields as fields
import hisui_heights as heights
import hisui_kit as kit
import hisui_lake as lake
import hisui_plants as plants


def make(general):
    s = Hisui('gTileset_HisuiLake', FIELD, {}, general, without=('sand',))
    s = Hisui('gTileset_HisuiLake', FIELD, {'deep': lake.deeper(s.colours['sea']), 'dark': fields.DARK, 'rust': lake.RUST}, general, without=('sand',))
    s.shown = '.m'
    country(s, trees=False)
    plants.trees(s, plants.fir, name='dark firs')
    lake.lake(s)
    s.squeeze(3)
    fields.dye(s, 'C', 'K', {'rock': 'dark'}, 'the ring of steep green-grey hills')
    fields.dye(s, 'C', 'R', {'rock': 'rust'}, 'the ring in the red land')
    for name, open_ in (('rock of the isle, its wall smooth and shut', False), ('rock of the isle, open', True)):
        s.fitted(name, [Layer(lake.dome(open_), 'dark')], over={(x, 0) for x in range(7)}, door=(3, 4) if open_ else None)
    s.squeeze(3)
    rock, trees = lake.three_pines()
    s.fitted('three old pines', [Layer(rock, 'rock'), Layer(trees, 'leaf')], over={(x, y) for x in range(6) for y in range(3)})
    heights.put_broad_fall(s, 4, 4, 'rock', 'broad waterfall')
    heights.dye_stamp(s, 'broad waterfall', 'broad waterfall in red rock', {'rock': 'rust'})
    heights.dye_stamp(s, 'broad waterfall', 'broad waterfall in dark rock', {'rock': 'dark'})
    s.thing('cave mouth', [Layer(kit.mouth(1), 'rock')], 0, door=(1, 1))
    heights.dye_stamp(s, 'cave mouth', 'cave mouth in dark rock', {'rock': 'dark'})
    fields.ore(s, 'water ore', 'water')
    s.thing('tree with yellow berries', [Layer(plants.fruit_tree('y'), 'leaf')], 1)
    s.squeeze(4)
    plants.boulders(s, (0, 1, 2))
    for k in (0, 1):
        plants.in_water(s, ('reeds', 'more reeds')[k], plants.reeds(k), wet='water')
    plants.in_water(s, 'lily pads', plants.pads(), wet='water')
    kit.put(s, 'sign', kit.sign(), 0)
    return s, 'the two lakes in their rings: still water deep in the middle, flat stones on the shore, the rock of the isle, three pines at the fall'
