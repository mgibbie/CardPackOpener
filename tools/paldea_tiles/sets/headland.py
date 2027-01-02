from build import Layer
from hisui import ground, sea
from paldea import HOME, Paldea, land
import hisui_kit
import hisui_plants
import paldea_coast as coast
import paldea_kit as kit
import paldea_plants as plants


def make(general):
    s = Paldea('gTileset_PaldeaHeadland', HOME, {'pine': plants.bank(HOME, plants.PINE, 'd0a078 a46c4c 74483c 3c2830'), 'olive': plants.bank(HOME, plants.OLIVE),
                                                 'gold': plants.bank(HOME, 'c4e46c 84bc48 4c8c3c 2c5c34', None, 'fffbd8 f8a830 f8e048')}, general)
    s.shown = '.db'
    land(s, (plants.plane, 'plane trees'), holds=True)
    s.letters['T'] = {**s.letters['T'], 'name': 'umbrella pines', 'trees': hisui_plants._grove(s, plants.pine(), 'pine', ',fd', 'lawn')}
    hisui_plants.species(s, 'O', plants.olive, 'olive', ',fd')
    from hisui import flowers
    flowers(s, 'y', 'p', 'y', 'yellow flowers')
    for k in ('y',):                                                   # the same flowers in the gold bank
        bank = s.banks['gold']
        s.letters[k]['fill'] = [s.metatile(s.meta[i - 512][:4], [t and t & 0xFFF | bank << 12 for t in s.meta[i - 512][4:]], s.attr[i - 512]) for i in s.letters[k]['fill']]
    ground(s, 'b', 'sand')
    sea(s)
    kit.fences(s)
    hisui_kit.mouths(s)
    s.thing('lighthouse', [Layer(coast.lighthouse(), 'kit')], 7, door=(2, 8), on=False)
    cells = {(x, y): 0 for x in range(3) for y in range(2)}
    s.fitted('planks over the gap', [Layer(coast.planks(), 'kit')], lambda x, y: 'earth', walk=cells, on=0)
    for name, c, over in (('sign', kit.sign(), 0), ('bench', kit.bench(), 0), ('lamp', kit.lamp(), 1)):
        kit.put(s, name, c, over)
    s.letters['b']['joins'] += 'T'
    s.thing('bush', [Layer(hisui_plants.bush(), 'leaf')], 0, on=True)
    s.thing('bush of broom', [Layer(hisui_plants.bush('p'), 'gold')], 0, on=True)
    s.thing('agave', [Layer(plants.agave(), 'olive')], 0, on=True)
    hisui_plants.boulders(s, (0, 1, 2))
    hisui_plants.in_water(s, 'rock in the sea', hisui_plants.boulder(1), 'rock', 'sea')
    return s, 'POCO PATH and the lighthouse hill'
