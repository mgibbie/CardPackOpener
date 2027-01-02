"""AVIA and the roads of the sky: pale yellow-green turf that breaks off over a sea of cloud, white pillars, wind socks, kites, mills, a sky garden on top of it all"""
import hisui_plants as plants
import paldea_inside as inside
import paldea_kita as kita
import paldea_plants
import ransei
import ransei_inside as rooms
import ransei_insky as insky
import ransei_themes as themes
import ransei_towns as towns
import ransei_wind as wind
from build import Layer

T = wind.with_moss(themes.T['Avia'])
WATER = 'f8fcff a0d8f8 60a8e8 3c78c0 c0e8fc 84c4f4'
BANKS = {'air': wind.AIR_COLOURS}


CLOUDFOOT = wind.with_moss(themes.theme('b8dc98 88b874 5c9460 3c6c50', '90cc84 5ca068 347050 1c4c44', 'e8ecd8 bcc8ac 8ca088 64786c 44544c 2c3838', 'e8dcc0 c8b494 9c8868 6c5c4c', '94907c 707060 545850 383c40', 'e4dca8 c4b478 94844c 645838', 'f4fcf4 c0d8cc 88a8a0',
                   WATER, stone='f4f8f0 d0dcd0 a0b4a8 748c84 50645f'.lower(), flowers='ffffff f8dc68 88a8e8', moss='88b874 5c9460', hole='182428', line='283438', bark='b09878 846c58 5c4840 3c3034'))
FEATHER = wind.with_moss(themes.theme('ece8a4 ccc87c a09c5c 70704c', 'd8e088 a0b060 688450 3c5c48', 'ecf0f4 c4ccd8 949cb0 6c7488 4c5068 343850', 'f0e4d0 d4c4ac a8947c 7c6c60', 'a09c98 7c7878 5c585c 403c48', 'f0e498 d4bc68 a48c48 705c38', 'fcfcfc ccd8e8 90a0bc',
                 WATER, stone='f8fcfc d8e0ec a8b4cc 7c8aa8 586480', flowers='ffffff f07868 7c98e0', moss='ccc87c a09c5c', hole='202840', line='343850', bark='c0a488 907460 645048 40343c'))
DOWN = wind.with_moss(themes.theme('c0e878 90cc58 5ca048 3c7844', 'a4dc70 68b058 388050 1c5444', 'f4ecd4 d4c8a8 a89c84 7c7468 585050 3c3840', 'f8ecc8 e0cca0 b49c70 84704c', '9c9074 787058 585444 3c3c38', 'f8f0a8 e4cc68 b0984c 786838', 'fcfcfc d4dcf0 98a8c8',
              WATER, stone='fcf8f0 dcdcd4 b0b4b0 848c90 5c6470', flowers='ffffff fce068 f0a0b8', moss='90cc58 5ca048', hole='202430', line='3c3840', bark='b89468 886848 5c4438 3c2c30'))
GARDEN = wind.with_moss(themes.theme('c8f0b0 98d494 64a884 447870', 'a8e49c 6cbc88 3c8878 285c60', 'f4f4fc d0d4ec a0a8cc 7880ac 545c88 3c4068', 'f4ecdc d8ccc0 acA098 7c7078'.lower(), 'a0a0b0 7c7c90 5c5c74 404058', 'f8f0c8 dcd098 a89c70 706850', 'fcfcfc d0dcf4 98a8d0',
                'f8fcff a0d8f8 60a8e8 3c78c0 c0e8fc 84c4f4', stone='fcfcff d8e0f8 a8b4dc 7c88b8 586090', flowers='ffffff fcd4f0 fce878', moss='98d494 64a884', hole='282c50', line='3c4068', bark='c0a8a0 907880 645868 403c54'))
FIR, PINE, OAK, OLIVE = (plants.fir, 'firs of the wall'), (paldea_plants.pine, 'bent pines of the ridge'), (plants.oak, 'round trees of the down'), (paldea_plants.olive, 'silver trees')


def dark(s, sand=True):
    s.shown = '.db' if sand else '.d'
    if sand:
        ransei.ground(s, 'b', 'sand')


def sky(s, ropes=True):
    wind.put_cloud(s)
    if ropes:
        wind.put_ropes(s)


def make_avia(general):
    def fit(s):
        s.squeeze(3)
        wind.put_needle(s)
        s.squeeze(3)
        wind.put(s, 'windmill with a door')
        s.squeeze(3)
        wind.put(s, 'white pillar', 'wind sock', 'springboard that leads away')
        s.squeeze(3)
        wind.put(s, 'white stair')
    s = towns.town('Avia', general, OLIVE, BANKS, small=('sign', 'bush'), stones=(1,), well=False, water=False, rocks=False, before=sky, fit=fit, theme=T)
    return s, 'AVIA: islets on a sea of cloud, rope bridges, a white keep, a needle with a rainbow, a mill'


def make_aviafield(general):
    def fit(s):
        wind.put(s, 'white pillar', 'broken pillar', 'wind sock', 'springboard', 'lever on a block')
    s = towns.field('Avia', general, OLIVE, BANKS, fit=fit, before=sky, theme=T, small=('sign', 'bush'), stones=(1,))
    return s, 'the court and the nine islets of AVIA castle: white pillars, springboards, a lever'


def make_cloudfoot(general):
    s = ransei.kingdom('Cloudfoot', CLOUDFOOT, FIR, general, BANKS, water=False)
    dark(s)
    sky(s, ropes=False)
    ransei.plank_bridge(s, 5, 7, 'iron bridge', bank='air', wet='sky', draw=wind.iron)
    wind.put_fall(s)
    s.squeeze(3)
    wind.put(s, 'bird cut in the rock', 'basket on a rope', 'gate with wings', 'wind sock')
    kita.put(s, 'sign', 'bush', 'bench')
    plants.boulders(s, (0, 1, 2))
    return s, 'under the green wall: firs, cloud that pours down, a bird in the rock, an iron bridge, the gate with wings'


def make_featherroad(general):
    s = ransei.kingdom('FeatherRoad', FEATHER, PINE, general, BANKS, water=False)
    dark(s)
    sky(s)
    s.squeeze(3)
    wind.put(s, 'kite on a string', 'blue kite on a string', 'kite with a page', 'wind sock')
    wind.put(s, 'white stair')
    kita.put(s, 'sign', 'bush', 'bench')
    plants.boulders(s, (0, 1, 2))
    return s, 'the ridge over the clouds: pale turf, kites on strings, and one that carries a page'


def make_windmillroad(general):
    s = ransei.kingdom('WindmillRoad', DOWN, OAK, general, BANKS, water=False)
    dark(s)
    sky(s, ropes=False)
    s.squeeze(3)
    wind.put(s, 'windmill', 'windmill with a door', 'windmill that stands still', 'wind sock')
    kita.put(s, 'sign', 'bush', 'bench', 'crate')
    plants.boulders(s, (0, 1, 2))
    return s, 'the mills on the down: bright grass, white buckwheat, six mills, and one of them stands still'


def make_aviagarden(general):
    s = ransei.kingdom('AviaGarden', GARDEN, OLIVE, general, BANKS, rocks=False)
    dark(s)
    sky(s)
    s.squeeze(3)
    wind.put(s, 'springboard', 'springboard that leads away', 'white pillar', 'broken pillar')
    s.thing('fruit tree', [Layer(plants.fruit_tree(), 'leaf')], 1, on=True)
    kita.put(s, 'bush', 'bench')
    plants.boulders(s, (0, 1))
    return s, 'the sky garden: blocks of turf on cloud, a pond on top of it, springboards'


def make_inwind(general):
    s = rooms.room('Wind', 'K 302c48 p fcfcfc P dce4f4 q b0c0dc D b89068 d 8c6848 e 5c4438 F e8d8b8 f ccb890 l a08c68 m 5c80c8 M 3c5c9c n 283c70 h a8c4f0 y f8d868', 'boards')
    rooms.props(s, *insky.WIND, 'low table', 'red cushion', 'blue cushion', 'paper lamp', "healer's desk", 'blue futon', 'red futon', 'sacks', 'great sack', 'cogs')
    import ransei_inmiddle as middle
    middle.put_hatches(s)
    inside.put_all(s, ['counter', 'bookcase with things', 'plant'])
    return inside.end(s), 'homes in the sky: windows on the clouds, kites, millstones, the axle of the sails'

