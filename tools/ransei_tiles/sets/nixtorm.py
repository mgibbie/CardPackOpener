"""NIXTORM and the white roads: fresh snow, ice-blue rock, walls of snow, a frozen lake with a ship in it; green lights over floating ice; a peak with slides; a ridge over the open sea; a cave under white ribs; a moor full of ribbons"""
import hisui_plants as plants
import paldea_inside as inside
import paldea_kita as kita
import paldea_city as city
import paldea_plants
import ransei
import ransei_caves as caves
import ransei_fire as fire
import ransei_frost as frost
import ransei_gold as gold
import ransei_innorth as north
import ransei_inside as rooms
import ransei_themes as themes
import ransei_towns as towns
import ransei_wind as wind
from sets.viperia import dim

T = themes.T['Nixtorm']
BANKS = {'frost': frost.FROST_COLOURS}
PEAK = themes.theme('f0f4fc d4def4 a8b8e0 7c8cc4', 'd4dcf8 94a4dc 5868ac 303c78', 'd0d8f8 a0a8e0 7078bc 4c5094 34386c 242650', 'd0d4ec acb0d4 8084ac 5c6088', '8088ac 606890 444c70 303850', 'c8cce0 a0a4c0 787c9c 54587c', 'f8f8fc c4cce8 8c94c0',
                    'f0fcff 94d0f8 5490e0 3460b4 b8e0fc 7cb8f0', stone='fcfcff e0e4f8 b0b8e0 7c84b8 545c8c', flowers='ffffff f8e898 b0a8f8', moss='a8b0dc 7880b4', hole='141838', line='2c3060', bark='b0acc0 7c7898 54506c 343050')
SNOWLINE = themes.theme('f8f8f8 e4ecec b8ccd0 8ca4b0', 'e0f0ec 98bcb8 4c7c80 284c58', 'd4dce0 a8b4bc 7c8894 58646f 3c4654 2a323e'.replace('58646f', '586470'), 'd4c8bc b0a294 847868 5c5448'.replace('b0a294', 'b0a494'), '90887c 6c6660 4c4844 343234'.replace('6c6660', '6c6860'), 'ccd0a8 a4a880 787c60 545848', 'fcfcfc c8d8dc 88a0ac',
                        'f8ffff a0e0ec 58acd0 347cac c0f0f4 84cce0', stone='fcfcfc e0e8ec b4c4cc 7c909c 545f70'.replace('545f70', '546070'), flowers='ffffff f8dc68 e87868', moss='a8b8a4 74887c', hole='1c2430', line='303c4c', bark='c09c7c 8c6c54 5c4840 3c3030')
RIDGE = dim(themes.theme('e0ecf8 bcd0e8 88a0cc 5c74a8', 'bcd4ec 7498c4 3c5c94 1c3464', 'ccd4e8 98a4c8 68749f 484f7c 30365c 202444'.replace('68749f', '6874a0').replace('484f7c', '48507c').replace('30365c', '30385c'), 'bcc4dc 94a0c0 6c7898 4c5478', '707c9c 545f80 3c4464 282e48'.replace('545f80', '546080').replace('282e48', '283048'), 'b0b8c8 8890a8 646c88 444c68', 'f0f8ff b0c8e8 7088b8',
                      'e8f8ff 5cacd8 2c70b0 184880 94d4f0 4898cc', stone='f8f8fc ccd4ec 98a4cc 68749c 444c74', flowers='ffffff e8e080 90f0c0', moss='8ca0c0 64789c', hole='0c1430', line='1c2850', bark='a49cb0 706c88 4c485f 302e44'.replace('4c485f', '4c4860').replace('302e44', '303044')), .7, .76, .94)
MOOR = dim(themes.theme('b4bc88 8c9868 647450 445444', 'c89cb8 90688c 5c4468 382c4c', 'f0ece8 ccc8cc 9c98a4 706c80 504c60 383448', 'e8d8c0 c8b49c 988470 6c5c54', '8c8478 686458 484844 302f34'.replace('302f34', '303034'), 'd8c890 b0a070 807454 58503f'.replace('58503f', '585040'), 'f4f0f4 c8c0d0 908ca4',
                      'f0fcfc 84c8dc 4890b8 2c6490 b0e0ec 6cb4d0', stone='f8f4f0 d8d4d4 a8a4b0 78748c 504c64', flowers='f8e8f8 d088c8 f0d468', moss='a0a474 74805c', hole='181828', line='302c44', bark='b8a08c 846c64 584850 383040'), .92, .9, .84)
SKY = '102848 48d8a8 2c8c98 5cf0b0 a8fcd0 f0f8ff 1c4870 184060 143458 30b0a0 c0e0fc 78b0e0 e0f4ff b0fce0 205078'.split()
SNOWFIR, SLIM = (plants.snow_fir, 'firs under snow'), (paldea_plants.pine, 'bent pines')


def dark(s, sand=True):
    s.shown = '.db' if sand else '.d'
    if sand:
        ransei.ground(s, 'b', 'sand')


def make_nixtorm(general):
    def before(s):
        frost.put_ice(s)
        frost.put_walls(s)

    def fit(s):
        frost.put(s, 'frozen ship')
        s.squeeze(3)
        fire.put_mouth(s)
        frost.put(s, 'frozen fountain', 'figure of snow', 'needle of ice')
    s = towns.town('Nixtorm', general, SNOWFIR, BANKS, small=('sign',), stones=(1,), well=False, water=False, rocks=True, before=before, fit=fit, homes=('small house', 'shop'))
    s.shown = '.idb'
    return s, 'NIXTORM: a white keep full of icicles on a shelf of ice, a ship frozen into a lake, walls and figures of snow, a fountain that is ice'


def make_nixtormfield(general):
    def before(s):
        frost.put_ice(s)
        frost.put_walls(s)

    def fit(s):
        frost.put(s, 'great needle of ice', 'needle of ice', 'figure of snow', 'lord of snow')
    s = towns.field('Nixtorm', general, SNOWFIR, BANKS, fit=fit, before=before, small=('sign', 'bush'), stones=(1,))
    s.shown = '.idb'
    return s, 'the court and the lake of NIXTORM castle: needles of ice that ring, a floor one slides on, banks of snow'


def make_nixtormgarden(general):
    t = {**T, 'rock': [*T['rock']]}
    s = caves.sky_rock('NixtormGarden', t, SKY, caves.crystal_bank('e8fcff', 'a0e4fc', '58a8e4', '3468a8', '1c3868'), general, banks={**BANKS, 'air': wind.AIR_COLOURS})
    frost.put_ice(s, ground='floor')
    s.squeeze(3)
    frost.put(s, 'needle of ice', 'great needle of ice')
    wind.put(s, 'springboard', 'springboard that leads away')
    return s, 'the sky garden of NIXTORM: blocks with ice on top under green lights'


def make_frostpeak(general):
    s = ransei.kingdom('FrostPeak', PEAK, SNOWFIR, general, BANKS, rocks=True, water=False)
    dark(s, False)
    frost.put_ice(s)
    city.put_steps_out(s, 4, 'earth')
    fire.put_mouth(s)
    frost.put(s, 'sledge', 'fall that froze', 'needle of ice', 'great needle of ice')
    s.squeeze(3)
    kita.put(s, 'sign', 'bush', 'bench')
    plants.boulders(s, (0, 1, 2))
    s.shown = '.id'
    return s, 'the snowy mountain of NIXTORM: violet shadows, long slides of ice, sledges that wait'


def make_icecave(general):
    s = caves.cave('IceCave', 'e0f0fc b0d4f0 80a8d8 5878b0 3c5488', 'f0fcff b8e0f8 78b4e8 4c80c4 345894 1c3464', 'f0ffff', banks=BANKS, general=general, line='142448', hole='081028', light=((5, 4), (3, 3)), moss='a0d0f0 6c9ccc', water=False,
                   before=lambda s: frost.put_ice(s, ground='floor'))
    s.squeeze(3)
    frost.put(s, 'needle of ice', 'great needle of ice', 'fall that froze')
    return s, 'the ice cave: a floor like a mirror, needles, a light in the ice'


def make_backbonecave(general):
    s = caves.cave('BackboneCave', 'c8ccd4 a0a4b4 787c90 54586c 3c4054', 'f4f0e8 ccc8c8 9c98a4 6c6880 484860 2c2c44', 'd8f4fc', banks={**BANKS, 'gold': gold.GOLD_COLOURS}, general=general, line='1c1c30', hole='0c0c18', light=((5, 4),), moss='b0b4b4 7c8088',
                   before=lambda s: frost.put_ice(s, ground='floor'))
    s.squeeze(3)
    frost.put(s, 'white rib from the W', 'white rib from the E', 'low white rib', 'fall that froze')
    s.squeeze(3)
    frost.put(s, 'niche with a red sign', 'niche with a gold sign', 'niche with a blue sign', 'niche with a white sign', 'needle of ice')
    s.squeeze(3)
    gold.put(s, 'wall with a dragon')
    return s, 'the backbone cave: white ribs as thick as towers, sheets of ice, a fall that froze, niches with a sign in each'


def make_snowlineroad(general):
    s = ransei.kingdom('SnowlineRoad', SNOWLINE, SNOWFIR, general, BANKS, rocks=True, water=False)
    dark(s, False)
    frost.put_ice(s)
    frost.put_walls(s)
    frost.put(s, 'piece of a gallery', 'hot spring on the line')
    s.squeeze(3)
    frost.put(s, 'lost skate', 'figure of snow', 'sledge')
    kita.put(s, 'sign', 'bush', 'bench', 'crate')
    plants.boulders(s, (0, 1, 2))
    s.shown = '.id'
    return s, 'the road of the snowline: trodden snow, frozen ponds, a roofed gallery, a hot spring that is half ice'


def make_frostbacktrail(general):
    s = ransei.kingdom('FrostbackTrail', RIDGE, SNOWFIR, general, {**BANKS, 'gold': gold.GOLD_COLOURS}, rocks=True)
    dark(s, False)
    fire.put_mouth(s)
    frost.put(s, 'bridge of ice', 'berg', 'low berg')
    gold.put(s, 'top of a black tower')
    s.squeeze(3)
    frost.put(s, 'white tent', 'white rib from the W', 'white rib from the E', 'low white rib')
    s.squeeze(3)
    frost.put(s, 'needle of ice', 'sledge')
    kita.put(s, 'sign', 'bush', 'crate')
    plants.boulders(s, (0, 1, 2))
    return s, 'the frostback trail: a blue ridge at night over the open sea, bergs, bridges of ice, a white tent, ribs of rock'


def make_ribbonroad(general):
    s = ransei.kingdom('RibbonRoad', MOOR, SLIM, general, {**BANKS, 'house': themes.ROOF['Nixtorm']}, rocks=True)
    dark(s)
    import ransei_houses as homes
    homes.put(s, 'Nixtorm', 'small house')
    s.squeeze(3)
    fire.put_mouth(s)
    frost.put(s, 'arch in the sea', 'rope of ribbons', 'short rope of ribbons', 'pole with ribbons')
    s.squeeze(3)
    kita.put(s, 'sign', 'bush', 'bench')
    plants.boulders(s, (0, 1, 2))
    return s, 'the ribbon road: a brown and violet moor along a white cliff, ropes full of ribbons, an arch in the sea'


def make_infrost(general):
    s = rooms.room('Frost', 'K 283040 p f4f8fc P dce8f0 q a8bccc D a87c5c d 7c5840 e 54382c F d4b08c f bc9470 l 946c50 m 4c78b4 M 345890 n 203c68 h c8e4f8 y f4d870', 'boards', 'wood')
    rooms.props(s, *north.FROST, 'low table', 'red cushion', 'blue cushion', 'paper lamp', "healer's desk", 'blue futon', 'red futon')
    inside.put_all(s, ['counter', 'bookcase with things', 'plant'])
    return inside.end(s), 'homes of NIXTORM: a stove as large as a bed, wet boots, a diary under ice, a pot of soup, spools'
