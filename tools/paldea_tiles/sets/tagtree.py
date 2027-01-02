from build import Layer
from paldea import Paldea, land
import hisui_plants
import paldea_dark as dark
import paldea_kit as kit
import paldea_plants as plants
import paldea_ruins as ruins
import paldea_star as star


def make(general):
    s = Paldea('gTileset_PaldeaTagtree', dark.DARK, {'plane': plants.bank(dark.DARK, dark.THICKET), 'cypress': plants.bank(dark.DARK, '48806c 2c5858 1c3c44 101f2c'), 'star': star.bank('navi')}, general)
    s.shown = '.d'
    land(s, (plants.plane, 'dark planes'))
    s.letters['T'] = {**s.letters['T'], 'trees': hisui_plants._grove(s, plants.plane(), 'plane', ',fd', 'lawn')}
    hisui_plants.small(s, plants.cypress, 'cypress', ',f', name='cypresses')
    for ink, name in (('y', 'tree with blue paws'), ('p', 'tree with pink paws')):
        s.thing(name, [Layer(dark.painted(ink), 'plane')], 2, on=True)
    for ink, name in (('y', 'blue paw'), ('p', 'pink paw')):
        s.fitted(name, [Layer(dark.paws(ink), 'plane')], lambda x, y: 'lawn', walk={(0, 0)}, on=0)
    kit.put(s, 'CENTER', kit.centre(), 1)
    s.squeeze(3)
    ruins.put_bridge(s, 'causeway', 6, 'y', 5)
    star.put(s)
    for name, c, over in (('sign', kit.sign(), 0), ('bench', kit.bench(), 0), ('lamp', kit.lamp(), 1)):
        kit.put(s, name, c, over)
    s.thing('stump', [Layer(hisui_plants.stump(), 'leaf')], 0, on=True)
    s.thing('bush', [Layer(hisui_plants.bush(), 'leaf')], 0, on=True)
    hisui_plants.in_water(s, 'reeds', hisui_plants.reeds(), 'leaf', 'water')
    hisui_plants.in_water(s, 'lily pads', hisui_plants.pads(), 'leaf', 'water')
    hisui_plants.boulders(s, (0, 1, 2))
    return s, 'TAGTREE THICKET and the camp of NAVI SQUAD: a dark wood, trunks daubed with bright paws'
