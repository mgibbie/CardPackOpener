"""DRAGNOR and the roads to it: a hollow of grey spires, black stone and gold, purple roofs; blocks edged with gold in a storm; a river that falls upward; yellow rock with stone lords on it; a dark wood with blue fires"""
import hisui_plants as plants
import paldea_inside as inside
import paldea_kita as kita
import paldea_plants
import ransei
import ransei_caves as caves
import ransei_ghost as ghost
import ransei_gold as gold
import ransei_houses as homes
import ransei_innorth as north
import ransei_inside as rooms
import ransei_themes as themes
import ransei_towns as towns
import ransei_wind as wind
from sets.viperia import dim

T = dim(themes.T['Dragnor'], .82, .74, .7)
BANKS = {'gold': gold.GOLD_COLOURS}
GRADE = themes.theme('a8b85c 84943f 5c6c34 3c4c2c'.replace('84943f', '849440'), '8ca844 587c34 2c5030 1c3428', 'f4dc8c d4b060 a88444 785c38 543f30 382c28'.replace('543f30', '544030'), 'f0dcac d4b884 a48860 745f4c'.replace('745f4c', '74604c'), '948060 706048 4c4438 34302c', 'f0d470 ccac4c 988038 686034', 'e4dcd0 b4a8a0 78706c',
                     'f0fcf8 80ccd0 489cb4 2c6c8c a8e4e0 68b8c4', stone='ece4d4 c4b8a8 988c80 6c6460 484448', flowers='fff8e0 f8cc40 e05840', moss='98a050 6c7840', hole='1c1418', line='3c3028', bark='b89468 84644c 584438 382c2c')
FIRES = dim(themes.theme('6c7c58 505f48 384a3c 283430'.replace('505f48', '506048').replace('384a3c', '384c3c'), '4c6c50 30503f 1c3434 142428'.replace('30503f', '305040'), 'c8a868 a08450 745f44 50443c 383030 242028'.replace('745f44', '746044'), 'c0a888 988468 6c5f54 48403f'.replace('6c5f54', '6c6054').replace('48403f', '484040'), '605850 48443f 343234 242428'.replace('48443f', '484440'), 'b09c60 887848 645c3c 444030', 'd0ccd4 989098 605c68',
                       'd8f0fc 5c8cc4 345c98 203c6c 84b4e0 4c7cb4', stone='d8d0cc aca4a8 7c7480 544f60 383444'.replace('544f60', '545060'), flowers='e8f8ff 70c8f8 f0c860', moss='646c50 485040', hole='08080f'.replace('08080f', '080810'), line='1c1c28', bark='9c8470 6c5850 483c40 2c2830'), .74, .72, .78)
RAVINE = themes.theme('8cb064 688c4c 48683c 30483c', '60a054 387440 1c4c3c 143030', 'f0d484 cca85c 9c7c44 6c583c 4c3f34 342c2c'.replace('4c3f34', '4c4034'), 'e8d0a8 c4a880 94785c 685448', '807058 605444 443c38 2c2c2c', 'e4cc84 bca45c 8c7844 605838', 'dcdcdc a8a8b0 70707c',
                      'f0fcff 5cb4f0 2c70d0 1c4494 a0dcfc 4898e4', stone='e8e4dc bcb8b8 8c8890 605c6c 403c50', flowers='ffffff f8d850 f07890', moss='84984c 5c7440', hole='101018', line='2c2830', bark='b08c68 7c604c 50403c 30282c')
STORM = '1c1834 786cb0 504880 d8c8f8 b0a0dc 443c70 302858 28204c 241c40 6c5ca4 f8f0c8 c8b0f0 fcfcf0 f8d858 383060'.split()
SPRUCE, PINE, YEW = (plants.fir, 'black firs'), (paldea_plants.pine, 'bent pines'), (plants.oak, 'dark oaks')


def dark(s):
    s.shown = '.db'
    ransei.ground(s, 'b', 'sand')


def make_dragnor(general):
    def before(s):
        gold.put_road(s)

    def fit(s):
        gold.put(s, 'half of a gatehouse', 'gatehouse with a door')
        s.squeeze(3)
        gold.put(s, 'emblem in the pavement')
        s.squeeze(3)
        gold.put(s, 'ring of gold', 'dragon\'s mouth', 'tooth of rock')
    s = towns.town('Dragnor', general, SPRUCE, BANKS, small=('sign', 'bush'), stones=(1,), well=False, water=False, rocks=True, before=before, fit=fit, theme=T, homes=('small house', 'shop'))
    s.shown = '.dmb'
    return s, 'DRAGNOR: a black tower with rings of gold, a round place with an emblem, roads of gold stone, gatehouses with spikes, teeth of rock'


def make_dragnorfield(general):
    def before(s):
        gold.put_road(s)
        gold.put_teeth(s)

    def fit(s):
        gold.put(s, 'dragon\'s mouth', 'tooth of rock', *(k + e for k in gold.PLATE for e in (' plate', ' light on a pillar')))
    s = towns.field('Dragnor', general, SPRUCE, BANKS, fit=fit, before=before, small=('sign',), stones=(1,), theme=T)
    s.shown = '.dmb'
    return s, 'the court and the long hall of DRAGNOR castle: a gold road, dragons\' mouths with fire, plates and lights in five colours'


def make_dragnorgarden(general):
    s = caves.sky_rock('DragnorGarden', T, STORM, caves.crystal_bank('fcf0b0', 'f8d050', 'c08c2c', '78502c', '3c2830'), general, banks={**BANKS, 'air': wind.AIR_COLOURS})
    gold.put_road(s, 'g')
    s.letters['O']['joins'] += 'g'
    s.letters['m']['joins'] = s.letters['m'].get('joins', '') + 'g'       # the stone runs up to the gold without a rim, so that things stand on plain stone
    s.squeeze(3)
    gold.put(s, 'mast', 'clock that has stopped', 'ring of gold')
    s.squeeze(3)
    gold.put(s, 'dragon\'s mouth', 'tooth of rock')
    wind.put(s, 'springboard', 'springboard that leads away')
    s.shown = 'mg.'
    return s, 'the sky garden and the roof of DRAGNOR: blocks edged with gold in a violet storm, a clock that has stopped, a mast'


def make_dragnorravine(general):
    s = ransei.kingdom('DragnorRavine', RAVINE, PINE, general, BANKS, rocks=True)
    dark(s)
    gold.put(s, 'fall that blows up', 'great tooth of rock')
    s.squeeze(3)
    gold.put(s, 'tooth of rock', 'marks of claws')
    kita.put(s, 'sign', 'bush')
    plants.boulders(s, (0, 1, 2))
    return s, 'the ravine of DRAGNOR: yellow shelves over a deep blue river, a fall that the wind blows back up, marks of claws'


def make_gildedgrade(general):
    s = ransei.kingdom('GildedGrade', GRADE, YEW, general, {**BANKS, 'house': themes.ROOF['Dragnor']}, rocks=True, water=False)
    dark(s)
    gold.put_road(s)
    homes.put(s, 'Dragnor', 'small house')
    s.squeeze(3)
    gold.put(s, 'half of a gatehouse')
    s.squeeze(3)
    gold.put(s, 'stone lord', 'stone lord who looks away', 'empty base', 'great tooth of rock', 'tooth of rock')
    s.squeeze(3)
    kita.put(s, 'sign', 'bush', 'crate')
    plants.boulders(s, (0, 1, 2))
    s.shown = '.dmb'
    return s, 'the gilded grade: yellow rock in terraces, a road of gold stone, seventeen stone lords and an empty base'


def make_lanternfireroad(general):
    s = ransei.kingdom('LanternfireRoad', FIRES, SPRUCE, general, {**BANKS, 'house': themes.ROOF['Dragnor'], 'ghost': ghost.GHOST_COLOURS}, rocks=True, water=False)
    dark(s)
    homes.put(s, 'Dragnor', 'small house')
    s.squeeze(3)
    gold.put(s, 'half of a gatehouse', 'great tooth of rock')
    s.squeeze(3)
    gold.put(s, 'blue fire in a basket', 'old sword', 'leaning sword', 'old black sword', 'tooth of rock')
    ghost.put(s, 'grave', 'round grave')
    kita.put(s, 'sign', 'bush', 'crate')
    plants.boulders(s, (0, 1, 2))
    return s, 'the lanternfire road: a dark wood on shelves of yellow rock, baskets of blue fire, a field of old swords'


def make_indragon(general):
    s = rooms.room('Dragon', 'K 1c1420 p c4b4bc P a8949c q 786870 D 4c3c5c d 382c48 e 241c34 F 8c7c74 f 746460 l 544848 m 842c40 M 642034 n 401424 h f0c858 y f8dc78', 'boards', 'wood')
    rooms.props(s, *north.DRAGON, 'low table', 'red cushion', 'paper lamp', "healer's desk", 'fire bowl')
    inside.put_all(s, ['counter', 'bookcase with things', 'plant'])
    return inside.end(s), 'homes of DRAGNOR: beds of red silk, pillars with dragons, armour, a wall of names, faces of stone'
