from build import Layer
from hisui import Hisui, country
import hisui_coast as coast
import hisui_fields as fields
import hisui_heights as heights
import hisui_kit as kit
import hisui_plants as plants


def make(general):
    s = Hisui('gTileset_HisuiWindbreak', coast.HILLS, {'grey': [*'f4f4f0 e4e4e2 c6c8c6 9ea0a4 777a82 62646c 464852 2c2c36'.split(), *coast.GREY, '18161e']}, general, without=('sand',))
    s.shown = '.dm'
    country(s)
    fields.dye(s, 'C', 'G', {'rock': 'grey'}, 'the ring of old grey rock')
    plants.small(s, coast.poplar, name='slim trees like feathers', grounds=',fd')
    s.squeeze(4)
    s.fitted('one of the tallest trees', [Layer(coast.tallest(), 'leaf')], over={(0, y) for y in range(4)}, on=0)
    s.fitted('belt of the tallest trees', [Layer(coast.belt(), 'leaf')], over={(x, y) for x in range(4) for y in range(4)}, on=0)
    s.squeeze(8)
    for open_ in (False, True):
        rocks, brambles = coast.apart(coast.thicket_rocks(), coast.thicket(open_))
        s.fitted('thicket between two rocks, parted' if open_ else 'thicket between two rocks', [Layer(rocks, 'rock'), Layer(brambles, 'leaf')],
                 over={(x, 0) for x in range(6)}, walk={(x, y) for x in (2, 3) for y in range(3)} if open_ else (), on=0)
    s.squeeze(8)
    stones, water = coast.under_and_over(*coast.spring()[::-1], 'e')
    s.thing('spring in a ring of stones', [Layer(stones, 'rock'), Layer(water, 'sea')], 0)
    for name, how in (('old column', 'whole'), ('broken column', 'broken')):
        s.thing(name, [Layer(heights.column(3 if how == 'whole' else 2, how), 'grey')], 2 if how == 'whole' else 1)
    s.squeeze(8)
    s.thing('cave mouth in grey rock', [Layer(kit.mouth(1), 'grey')], 0, door=(1, 1))
    s.thing('cave mouth', [Layer(kit.mouth(1), 'rock')], 0, door=(1, 1))
    s.squeeze(8)
    plants.boulders(s, (0, 1, 2))
    s.thing('bush', [Layer(plants.bush(), 'leaf')], 0)
    s.squeeze(9)
    for k in (0, 1):
        plants.in_water(s, ('reeds', 'more reeds')[k], plants.reeds(k), wet='water')
    plants.in_water(s, 'lily pads', plants.pads(), wet='water')
    kit.put(s, "guards' rope", kit.guard_rope())
    kit.put(s, 'sign', kit.sign(), 0)
    return s, 'the inland edge of the COASTLANDS: the belt of trees against the wind, the thicket that hides a track, the hill like a cup with its spring and the ring of old rock'
