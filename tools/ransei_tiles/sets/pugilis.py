"""PUGILIS and its country: a ring in a pool with stands round it, downs with worn rings, a park with a red beam, a farm for fists, twenty banners, the long black bridge"""
import hisui_plants as plants
import hisui_timber as timber
import paldea_kita as kita
import ransei
import ransei_castle as castles
import ransei_fist as fist
import ransei_keeps as keeps
import ransei_themes as themes
import ransei_towns as towns
import hisui_kit
from build import Layer
from hisui import ground

T, R = themes.T['Pugilis'], themes.ROOF['Pugilis']
PINE = (plants.fir, 'blue pines')
BANKS = {'fist': fist.FIST_COLOURS}
KEEP = {'castle': keeps.KEEPS['Pugilis'][1]}
STRAW = {'straw': castles.STRAW}


def make_pugilis(general):
    def fit(s):
        fist.put(s, 'ring in the pool')
        s.squeeze(3)
        hisui_kit.put(s, 'cave mouth', hisui_kit.mouth(1), 0, 'rock', door=(1, 1))
        fist.put(s, 'blue bell')
    s = towns.town('Pugilis', general, PINE, BANKS, before=lambda s: (ground(s, 'k', 'slabs', joins='d'), fist.put_seats(s)), fit=fit, well=False, small=('broad hero', 'long hero', 'sign', 'bush', 'crate'), stones=(1,))
    return s, 'PUGILIS: a white keep with dark red roofs, banks of seats round a ring in a pool, champions of stone, a blue bell'


def make_pugilisfield(general):
    def fit(s):
        fist.put(s, 'worn ring', 'blue bell')
        kita.put(s, 'broad hero')
    s = towns.field('Pugilis', general, PINE, BANKS, before=fist.put_seats, fit=fit)
    return s, 'the court and the battlefield of PUGILIS: rings of sand, banks of seats, bells'


def make_wrestlersmeadow(general):
    s = ransei.kingdom('WrestlersMeadow', T, PINE, general, BANKS, rocks=True)
    s.shown = '.d'
    fist.put(s, 'worn ring', 'refreshment tent', 'heap of straw', 'pile of logs')
    ransei.steps_over(s)
    plants.in_water(s, 'reeds', plants.reeds(), 'leaf', 'water')
    kita.put(s, 'sign', 'bush', 'crate', 'bench')
    plants.boulders(s, (0, 1, 2))
    return s, 'the wrestlers\' meadow: green downs, rings worn by feet, a striped tent with jugs, a brook'


def make_ashbridge(general):
    s = ransei.kingdom('AshBridge', T, PINE, general, {'ink': fist.INK_COLOURS}, rocks=True)
    s.shown = '.db'
    ransei.ground(s, 'b', 'sand')
    fist.put_black_bridge(s)
    s.squeeze(3)
    hisui_kit.put(s, 'cave mouth', hisui_kit.mouth(1), 0, 'rock', door=(1, 1))
    kita.put(s, 'sign', 'bush', 'crate', 'broad hero', 'low standing stone')
    plants.boulders(s, (0, 1, 2))
    return s, 'the ash bridge: thirty tiles of black stone over deep water'


def make_bannerroad(general):
    s = ransei.kingdom('BannerRoad', {**T, 'rock': themes.T['Ignis']['rock']}, PINE, general, {**BANKS, **KEEP}, water=False, rocks=True)
    s.shown = '.d'
    fist.put(s, 'red gate with two roofs')
    castles.put(s, 'banner')
    kita.put(s, 'sign', 'bush', 'crate', 'low standing stone')
    plants.boulders(s, (0, 1, 2))
    return s, 'the road of banners: red cliffs, rows of banners, a red gate with two roofs'


def make_pugilispark(general):
    s = ransei.kingdom('PugilisPark', T, PINE, general, BANKS, rocks=False)
    s.shown = '.db'
    ransei.ground(s, 'b', 'sand')
    fist.put(s, 'red beam', 'slide', 'coloured blocks', 'great ball', 'pile of logs', 'heap of straw')
    kita.put(s, 'sign', 'bush', 'bench')
    plants.boulders(s, (0, 1, 2))
    return s, 'the park of PUGILIS: a red beam, logs, a slide, coloured blocks, balls, a sandpit'


def make_pugilisfarm(general):
    s = ransei.kingdom('PugilisFarm', T, PINE, general, {**BANKS, **STRAW, 'barn': castles.BARN}, rocks=False)
    s.shown = '.d'
    ransei.crops(s, 'q', 1)
    castles.houses.put(s, 'barn', 'wwDww', 'thatch', high=3, bank='barn')
    s.squeeze(3)
    fist.put(s, 'heap of straw', 'pile of logs')
    s.thing('hay', [Layer(timber.haystack(), 'straw')], 1, on=True)
    s.thing('leppa tree', [Layer(plants.fruit_tree('p'), 'leaf')], 1, on=True)
    kita.put(s, 'sign', 'bush', 'crate', 'scarecrow')
    plants.boulders(s, (0, 1, 2))
    return s, 'the farm of PUGILIS: a field in rings, a long barn, heaps of straw with the print of a fist'
