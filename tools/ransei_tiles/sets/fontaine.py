"""FONTAINE and its country: a white keep with water down its front, causeways of slabs, falls across the road, reeds and boardwalks"""
import hisui_plants as plants
import hisui_shore as shore
import hisui_timber as timber
import paldea_bog as bog
import paldea_city as city
import paldea_kita as kita
import paldea_ruins as ruins
import ransei
import ransei_castle as castles
import ransei_houses as homes
import ransei_green as green
import ransei_themes as themes
import ransei_towns as towns
from build import Layer
from grounds import SIDES
from hisui import ground, waterfall

T = themes.T['Fontaine']
R = themes.ROOF['Fontaine']
OAK = (plants.oak, 'round trees')


def slabs(s):
    ground(s, 'k', 'slabs', joins='d')


def make_fontaine(general):
    def before(s):
        slabs(s)
        ransei.plank_bridge(s, 4, 5, 'red bridge', 'red')
    def fit(s):
        s.thing('otter of stone', [Layer(green.otter(), 'rock')], 1, on=True)
        kita.put(s, 'stone lantern') if False else None
        s.thing('fountain', [Layer(city.fountain(), 'kit')], 1, on=True)
    s = towns.town('Fontaine', general, OAK, {'red': castles.RED}, before=before, fit=fit, well=False, small=('sign', 'bush', 'crate'), stones=(1, 2))
    return s, 'FONTAINE: the white keep with two falls, slabs over shallow water, red bridges, the round fountain'


def make_fontainefield(general):
    def before(s):
        slabs(s)
        ransei.plank_bridge(s, 4, 6, 'red bridge', 'red')
    def fit(s):
        s.thing('beast that spouts', [Layer(green.spout(), 'castle')], 1, on=True)
    s = towns.field('Fontaine', general, OAK, {'red': castles.RED}, before=before, fit=fit, water=True)
    return s, 'the court with the long basin and the battlefield with the river of FONTAINE'


def make_fallsroad(general):
    s = ransei.Ransei('gTileset_RanseiFallsRoad', T, {'red': castles.RED}, general)
    shore.coast(s, wet=True)
    s.shown = '.d'
    slabs(s)
    waterfall(s, 2, 3, 'broad waterfall')
    ransei.steps_over(s)
    s.squeeze(3)
    kita.gates(s, ring=False)
    kita.put(s, 'sign', 'bush', 'bench', 'stone lantern')
    plants.boulders(s, (0, 1, 2))
    plants.in_water(s, 'rock in the sea', plants.boulder(1), 'rock', 'sea')
    return s, 'the road of falls N of FONTAINE: a green cliff, fords, the sea, a red gate on a rock'


def make_reedroad(general):
    s = ransei.kingdom('ReedRoad', T, OAK, general, {'house': R, 'straw': castles.STRAW}, rocks=False)
    s.shown = '.d'
    slabs(s)
    bog.put_boards(s, '=')
    s.letters['H'] = {'name': 'stakes through the water', 'solid': True, 'level': 1, 'mask': {k: s.ground_tile([Layer(timber.stockade(v), 'straw')], 0x10, 'water') for k, v in SIDES.items()}}
    s.letters['p']['joins'] += 'H='
    s.squeeze(3)
    castles.houses.put(s, 'hut', '.dw.', 'thatch', bank='straw')
    s.things['hut'].pop('door', None)
    s.squeeze(3)
    kita.put(s, 'broad hero', 'long hero', 'crested hero', 'sign', 'bush')
    for k in (0, 1):
        plants.in_water(s, ('reeds', 'more reeds')[k], plants.reeds(k), 'leaf', 'water')
    plants.in_water(s, 'rock in the water', plants.boulder(1), 'rock', 'water')
    castles.put(s, 'low banner', bank='house')
    plants.boulders(s, (0, 1, 2))
    return s, 'the road through the reeds: boardwalks over brackish water, a causeway with champions of stone'


def make_fontainefarm(general):
    s = ransei.kingdom('FontaineFarm', T, OAK, general, {'house': R}, rocks=False)
    s.shown = '.d'
    ransei.rice(s)
    homes.put(s, 'Fontaine', 'house')
    s.squeeze(3)
    plants.in_water(s, 'lotus', plants.pads(), 'leaf', 'water')
    for k in (0, 1):
        plants.in_water(s, ('reeds', 'more reeds')[k], plants.reeds(k), 'leaf', 'water')
    s.thing('otter of stone', [Layer(green.otter(), 'rock')], 1, on=True)
    ransei.steps_over(s)
    kita.put(s, 'sign', 'bush', 'crate', 'bench')
    plants.boulders(s, (0, 1, 2))
    return s, 'the farm of FONTAINE: a chequer of water, rice and lotus, dykes between'


def make_fontaineravine(general):
    import hisui_kit
    s = ransei.kingdom('FontaineRavine', T, OAK, general)
    s.shown = '.d'
    hisui_kit.put(s, 'cave mouth', hisui_kit.mouth(1), 0, 'rock', door=(1, 1))
    waterfall(s, 2, 3, 'broad waterfall')
    waterfall(s, 2, 4, 'high waterfall')
    ransei.steps_over(s)
    s.squeeze(3)
    plants.in_water(s, 'reeds', plants.reeds(), 'leaf', 'water')
    plants.in_water(s, 'rock in the water', plants.boulder(1), 'rock', 'water')
    kita.put(s, 'sign', 'bush', 'stone lantern')
    plants.boulders(s, (0, 1, 2))
    return s, 'the ravine of FONTAINE: five pools one under the other, a cave by the sea'
