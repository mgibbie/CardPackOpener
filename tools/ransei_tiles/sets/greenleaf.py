"""GREENLEAF and its country: a castle under a dome in a maze of hedges, tea down to the sea, a gorge of fern, pears in rows, the old coast"""
import hisui_crags as crags
import hisui_fields as fields
import hisui_kit
import hisui_plants as plants
import hisui_shore as shore
import hisui_strand as strand
import paldea_bog as bog
import paldea_city as city
import paldea_kita as kita
import paldea_lake as lake
import paldea_plants
import ransei
import ransei_castle as castles
import ransei_houses as homes
import ransei_green as green
import ransei_themes as themes
import ransei_towns as towns
from build import Layer
from hisui import meet, waterfall

T = themes.T['Greenleaf']
R = themes.ROOF['Greenleaf']
OAK = (plants.oak, 'broad trees')


def palms(s, c='P', grounds='b,.', floor='sand'):
    plants.species(s, c, paldea_plants.palm, 'leaf', grounds, floor)
    s.letters['T']['mist'][c]['stands'] = 'b'                     # the sand goes on under them


def make_greenleaf(general):
    def fit(s):
        s.thing('hollow stump', [Layer(green.stump(), 'leaf')], 2, door=(2, 4))
        s.squeeze(3)
        s.thing('way into the wood', [Layer(green.leafy_arch(), 'leaf')], 1, door=(1, 2))
        s.thing('figure of hedge', [Layer(green.topiary(), 'leaf')], 1)
        s.thing('flat stone', [Layer(green.glade_stone(), 'rock')], 0, on=True)
        hisui_kit.put(s, 'cave mouth', hisui_kit.mouth(1), 0, 'rock', door=(1, 1))
        plants.in_water(s, 'lotus', plants.pads(), 'leaf', 'water')
    s = towns.town('Greenleaf', general, OAK, before=lambda s: green.put_hedge(s), fit=fit, well=False, small=('sign', 'bush'), stones=(1,))
    return s, 'GREENLEAF: the keep under its green dome, clipped hedges, pale flags, the hollow stump, a pool with lotus'


def make_greenleaffield(general):
    def fit(s):
        s.thing('heap of grass', [Layer(plants.bush(), 'leaf')], 0, on=True)
        s.fitted('vine bridge', [Layer(lake.rope_bridge(), 'kit')], lambda x, y: 'water', walk={(x, 1) for x in range(6)}, on=0)
        kita.put(s, 'stone lantern')
    s = towns.field('Greenleaf', general, OAK, before=lambda s: (green.put_hedge(s), palms(s)), fit=fit, water=True, small=('sign', 'crate'))
    return s, 'the court under the dome and the battlefield of GREENLEAF: pale flags, palms, knolls, a bridge of vine'


def make_orchardroad(general):
    s = ransei.kingdom('OrchardRoad', T, OAK, general, {'house': R}, water=True, rocks=True)
    s.shown = '.d'
    plants.species(s, 'o', lambda: plants.fruit_tree('y', 'round') if False else plants.cherry(), 'leaf')
    homes.put(s, 'Greenleaf', 'house')
    homes.put(s, 'Greenleaf', 'small house')
    s.squeeze(3)
    s.thing('pear tree', [Layer(plants.fruit_tree('y'), 'leaf')], 1)
    s.thing('toll beam', [Layer(green.barrier(), 'house')], 0, on=True)
    castles.put(s, 'well', bank='house')
    kita.put(s, 'sign', 'bush', 'crate', 'bench', 'old cedar')
    plants.boulders(s, (0, 1, 2))
    return s, 'the road N from GREENLEAF: pears in rows, a keeper\'s house, a wood, the toll gate'


def make_orchardbridge(general):
    V = themes.T['Violight']
    t = {**T, 'way': V['way']}
    s = ransei.kingdom('OrchardBridge', t, OAK, general, {'house': R, 'lamp': themes.ROOF['Violight']}, rocks=False)
    s.shown = '.d'
    ransei.plank_bridge(s, 6, 15, 'long bridge', 'house')
    s.squeeze(3)
    s.thing('bridge lamp', [Layer(green.lantern_post(), 'lamp')], 1, grounds=('lawn', 'water'), on=True)
    kita.put(s, 'sign', 'bush', 'bench', 'low standing stone')
    plants.in_water(s, 'reeds', plants.reeds(), 'leaf', 'water')
    plants.boulders(s, (0, 1, 2))
    return s, 'the long bridge between GREENLEAF\'s wood and VIOLIGHT: lamps, grey road'


def make_greenleaffarm(general):
    def more(s):
        ransei.crops(s, 'q', 1)
    s = ransei.Ransei('gTileset_RanseiGreenleafFarm', T, {'glass': '2c4454 a8dcb0 60b078 348058 1c5048 f8fcfc c8ecf0 88c8d8 e8f0f0 b0c8cc 7894a0 f4ffff 3c7c90 f080b0 a8b8b8'.split()}, general)
    shore.coast(s)
    s.shown = '.b'
    plants.trees(s, plants.oak, 'leaf', ',fdb', 'broad trees')
    for k in 'n':
        s.letters.pop(k, None)
    more(s)
    palms(s)
    s.squeeze(3)
    s.thing('house of glass', [Layer(green.glass_house(), 'glass')], 2, door=(3, 4))
    s.squeeze(3)
    kita.put(s, 'sign', 'bush', 'crate', 'bench')
    plants.boulders(s, (0, 1, 2))
    return s, 'the farm of GREENLEAF: tea on three steps, a house of glass, white sand and palms'


def make_greenleafravine(general):
    s = ransei.kingdom('GreenleafRavine', T, OAK, general)
    s.shown = '.d'
    plants.species(s, 'o', plants.fir, 'leaf')
    waterfall(s, 2, 3, 'broad waterfall')
    s.fitted('rope bridge', [Layer(lake.rope_bridge(8), 'kit')], lambda x, y: 'water', walk={(x, 1) for x in range(8)}, on=0)
    s.things['rope bridge']['on'] = 1
    ransei.steps_over(s)
    s.squeeze(3)
    kita.put(s, 'sign', 'bush', 'old cedar')
    plants.in_water(s, 'reeds', plants.reeds(), 'leaf', 'water')
    plants.boulders(s, (0, 1, 2), moss=True)
    return s, 'the ravine of GREENLEAF: fern, moss, a stream, a rope bridge'


def make_oldcoast(general):
    s = ransei.Ransei('gTileset_RanseiOldCoast', T, {'house': themes.ROOF['Fontaine'], 'straw': castles.STRAW}, general)
    shore.coast(s)
    s.shown = '.b'
    s.squeeze(3)
    castles.houses.put(s, 'hut', '.dw.', 'thatch', bank='straw')
    s.fitted('square rock with a hole', [Layer(crags.gate_of_rock(), 'rock')], lambda x, y: 'sand', walk={(x, y) for x in (2, 3) for y in range(5)}, over={(x, y) for x in range(6) for y in (0, 1)}, on=0)
    s.fitted('ribs of a ship', [Layer(green.ribs(), 'straw')], lambda x, y: 'sand', on=0, door=(6, 3))
    for k in ('square rock with a hole', 'ribs of a ship'):
        s.things[k]['on'] = 1
    s.squeeze(4)
    fields.alone(s, 'rowing boat', [Layer(castles.upturned(), 'straw')], 0, grounds=('sand',))
    kita.put(s, 'sign', 'bush', 'crate')
    plants.boulders(s, (0, 1, 2))
    plants.in_water(s, 'rock in the sea', plants.boulder(1), 'rock', 'sea')
    return s, 'the old coast: a cliff with pines, sand, three huts, a ship\'s ribs, a square rock with a hole'
