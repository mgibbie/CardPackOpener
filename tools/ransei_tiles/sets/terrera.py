"""TERRERA and its country: a red tower and flat white houses, a pipe on legs, pillars and funnels in the sand, jars that mark a way, a buried tower, an oasis with three tents"""
import hisui_plants as plants
import paldea_inside as inside
import paldea_kita as kita
import paldea_plants
import ransei
import ransei_castle as castles
import ransei_caves as caves
import ransei_dune as dune
import ransei_fist as fist
import ransei_houses as homes
import ransei_inside as rooms
import ransei_inmiddle as middle
import ransei_keeps as keeps
import ransei_themes as themes
import ransei_towns as towns
import hisui_kit
from build import Layer

T, R = themes.T['Terrera'], themes.ROOF['Terrera']
PALM = (paldea_plants.palm, 'date palms')
OLIVE = (paldea_plants.olive, 'grey olives')
BANKS = {'dune': dune.DUNE_COLOURS}


def sandy(s):
    s.shown = '.db'
    ransei.ground(s, 'b', 'sand')


def make_terrera(general):
    def fit(s):
        dune.put(s, 'pipe on legs', 'pipe over a way', 'sundial')
        s.squeeze(3)
        hisui_kit.put(s, 'cave mouth', hisui_kit.mouth(1), 0, 'rock', door=(1, 1))
        dune.put(s, 'clay jar', 'great jar', 'trays of ore')
    s = towns.town('Terrera', general, PALM, BANKS, fit=fit, well=True, water=False, small=('sign', 'bush', 'crate'), stones=(1,))
    return s, 'TERRERA: the red tower, white houses with flat roofs, the great pipe on its legs, a sundial, a pit with trays of ore'


def make_terrerafield(general):
    def fit(s):
        dune.put(s, 'tower with a banner', 'lift', 'great jar', 'clay jar')
    s = towns.field('Terrera', general, PALM, BANKS, before=lambda s: plants.fence(s, '#', 'leaf', plants.hedge(), 'clipped hedge'), fit=fit, water=True)
    return s, 'the court with clipped hedges and the battlefield with three banner towers of TERRERA'


def make_terrerapark(general):
    s = ransei.kingdom('TerreraPark', T, OLIVE, general, {'fist': fist.FIST_COLOURS, **BANKS}, water=False, rocks=True)
    sandy(s)
    fist.put(s, 'red beam', 'slide', 'coloured blocks', 'great ball')
    dune.put(s, 'clay jar', 'stump of a pillar')
    kita.put(s, 'sign', 'bush', 'bench')
    plants.boulders(s, (0, 1, 2))
    return s, 'the park of TERRERA half under the dunes: a red beam, a slide, blocks'


def make_terrerafarm(general):
    s = ransei.kingdom('TerreraFarm', T, PALM, general, {'house': R, **BANKS}, rocks=False)
    sandy(s)
    ransei.crops(s, 'q', 1)
    homes.put(s, 'Terrera', 'house')
    s.squeeze(3)
    dune.put(s, 'melons under a net', 'great jar', 'clay jar')
    plants.in_water(s, 'reeds', plants.reeds(), 'leaf', 'water')
    kita.put(s, 'sign', 'bush', 'crate', 'scarecrow')
    plants.boulders(s, (0, 1, 2))
    return s, 'the farm of TERRERA: an oasis, channels, melons under nets, date palms'


def make_caravanroad(general):
    s = ransei.kingdom('CaravanRoad', T, OLIVE, general, {**BANKS, 'straw': castles.STRAW}, water=False, rocks=True)
    sandy(s)
    dune.put(s, 'whole pillar', 'broken pillar', 'stump of a pillar', 'fallen pillar', 'funnel', 'still funnel', 'blue tent', 'yellow tent', 'great jar', 'clay jar')
    castles.put(s, 'well', bank='straw')
    kita.put(s, 'sign', 'bush', 'crate')
    plants.boulders(s, (0, 1, 2))
    return s, 'the caravan road: a pass of red rock, a street of broken pillars, funnels of quicksand, wells'


def make_bannersands(general):
    s = ransei.kingdom('BannerSands', T, OLIVE, general, {**BANKS, 'castle': keeps.KEEPS['Pugilis'][1], 'house': R}, water=False, rocks=True)
    sandy(s)
    homes.put(s, 'Terrera', 'small house')
    s.squeeze(3)
    castles.put(s, 'banner')
    dune.put(s, 'dinner stone', 'clay jar', 'great jar')
    kita.put(s, 'sign', 'bush', 'crate')
    plants.boulders(s, (0, 1, 2))
    return s, 'the road of banners where the meadow thins to sand: the dinner stone, the cook\'s hut'


def make_greatsand(general):
    import paldea_sand as sand
    s = ransei.kingdom('GreatSand', T, (sand.cactus, 'great cacti'), general, BANKS, water=False, rocks=True)
    sandy(s)
    dune.put(s, 'top of a tower', 'great jar', 'clay jar', 'stump of a pillar')
    s.squeeze(3)
    s.thing('bones', [Layer(sand.bones(), 'kit')], 0, on=True)
    s.thing('round cactus', [Layer(sand.barrel_cactus(), 'leaf')], 0, on=True)
    kita.put(s, 'sign', 'bush', 'low standing stone')
    plants.boulders(s, (0, 1, 2))
    return s, 'the great sand: clay jars along the way, a tower buried to its top floor, bones, cactus'


def make_strandroad(general):
    s = ransei.kingdom('StrandRoad', T, PALM, general, BANKS, rocks=True)
    sandy(s)
    dune.put(s, 'red tent', 'blue tent', 'yellow tent', 'great jar', 'clay jar')
    plants.in_water(s, 'reeds', plants.reeds(), 'leaf', 'water')
    kita.put(s, 'sign', 'bush', 'crate', 'bench', 'standing stone')
    plants.boulders(s, (0, 1, 2))
    return s, 'the strand: palms, an oasis with three tents, the sea with its stacks'


def make_sunkenhall(general):
    s = caves.cave('SunkenHall', 'f0dcac d4b884 a88c60 846c4c 645040', 'f8dca0 dcb074 b0804c 84583c 5c3c30 382428', 'fff0b8', banks=BANKS, general=general, water=False, line='2c1c20', hole='180e14', light=((5, 4), (3, 3)))
    s.squeeze(3)
    dune.put(s, 'whole pillar', 'broken pillar', 'stump of a pillar', 'fallen pillar', 'great jar', 'clay jar')
    return s, 'a hall under the sand: yellow stone, pillars, jars'


def make_intower(general):
    s = rooms.room('Tower', 'K 2c1c20 p f4d8a8 P e4c088 q bc8c5c D 9c6c48 d 744c38 e 4c3028 F d8bc8c f c4a474 l 987850 m a83c3c M 842c34 n 5c2028 h e0c890 y f0c858', 'slabs', 'wood')
    rooms.props(s, 'helmet on a stand', 'spears', 'low table', 'red cushion', 'heap of sand', 'map on the floor', 'paper lamp')
    middle.put_hatches(s)
    inside.put_all(s, ['bookcase with things'])
    return inside.end(s), 'the floors of the buried tower: helmets full of sand, a laid table, the map of RANSEI'


def make_insands(general):
    s = rooms.room('Sands', 'K 302424 p fcecc8 P f0d4a0 q c8a06c D b07048 d 84503c e 54342c F ecd4a4 f d8b87c l b0885c m c85038 M 9c3430 n 6c2428 h e8cc88 y f8d058', 'boards')
    rooms.props(s, *middle.SANDS, 'low table', 'blue futon', 'red futon', 'red cushion', 'blue cushion', 'paper lamp', "healer's desk")
    inside.put_all(s, ['counter', 'bookcase with things', 'plant'])
    return inside.end(s), 'homes of the sands: carpets, a potter\'s kiln, the end of the pipe, dates on strings'
