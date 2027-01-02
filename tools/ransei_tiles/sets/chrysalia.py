"""CHRYSALIA and its country: white raked gravel, silk on poles, webs and cocoons, a palisade of two lords, walls of bramble"""
import hisui_kit
import hisui_plants as plants
import hisui_under as under
import paldea_kita as kita
import ransei
import ransei_castle as castles
import ransei_caves as caves
import ransei_green as green
import ransei_houses as homes
import ransei_silk as silk
import ransei_themes as themes
import ransei_towns as towns
from build import Layer
from hisui import ground, waterfall

T, R = themes.T['Chrysalia'], themes.ROOF['Chrysalia']
OAK = (plants.oak, 'mulberry wood')
BANKS = {'silk': silk.SILK_COLOURS}


def make_chrysalia(general):
    def before(s):
        ransei.plank_bridge(s, 4, 6, 'red bridge', 'red')
    def fit(s):
        silk.put(s, 'round tent', 'beanstalk')
        s.squeeze(3)
        hisui_kit.put(s, 'cave mouth', hisui_kit.mouth(1), 0, 'rock', door=(1, 1))
        silk.put(s, 'hanging cocoon', 'raked rings')
    s = towns.town('Chrysalia', general, OAK, {'red': castles.RED, **BANKS}, before=before, fit=fit, well=False, small=('stone lantern', 'sign', 'bush', 'crate'), stones=(1,))
    return s, 'CHRYSALIA: the violet keep, white gravel raked in rings, a pond under a red bridge, the alchemist\'s tent, the beanstalk'


def make_chrysaliafield(general):
    def fit(s):
        silk.put(s, 'paper screen', 'giant ball', 'ball', 'bamboo pipe', 'raked rings')
        kita.put(s, 'stone lantern')
    s = towns.field('Chrysalia', general, OAK, BANKS, fit=fit, water=True)
    return s, 'the court of raked gravel and the ball court of CHRYSALIA: lanes, paper screens, a bamboo pipe'


def make_mulberryroad(general):
    s = ransei.kingdom('MulberryRoad', T, OAK, general, {'house': R, **BANKS}, rocks=False)
    s.shown = '.d'
    homes.put(s, 'Chrysalia', 'house')
    s.squeeze(3)
    silk.put(s, 'curtain of silk', 'curtain of white silk', 'giant ball', 'rack of skeins', 'hanging cocoon')
    s.thing('mulberry tree', [Layer(plants.fruit_tree('p'), 'leaf')], 1, on=True)
    kita.put(s, 'sign', 'bush', 'crate', 'bench', 'stone lantern')
    plants.boulders(s, (0, 1, 2))
    return s, 'the road S of CHRYSALIA: mulberries in rows, curtains of silk, the dryers\' house, the giant ball'


def make_thornwall(general):
    s = ransei.kingdom('Thornwall', T, OAK, general, {**BANKS, 'house': themes.ROOF['Chrysalia']}, rocks=True)
    s.shown = '.d'
    plants.fence(s, '#', 'leaf', plants.hedge('p', True), 'wall of bramble')
    silk.put_palisade(s)
    silk.put(s, 'web', 'hanging cocoon', 'ball')
    kita.put(s, 'sign', 'bush', 'crate', 'bench')
    s.squeeze(3)
    homes.put(s, 'Chrysalia', 'small house')
    plants.boulders(s, (0, 1, 2))
    return s, 'the thorn wall: walls of bramble, a palisade half red and half white'


def make_cocoonpass(general):
    s = ransei.kingdom('CocoonPass', T, OAK, general, BANKS, rocks=True)
    s.shown = '.d'
    silk.put(s, 'web', 'great cocoon', 'hanging cocoon')
    kita.put(s, 'sign', 'bush', 'old cedar')
    plants.boulders(s, (0, 1, 2))
    return s, 'the cocoon pass: a green notch, webs across it, a cocoon as big as a man'


def make_chrysaliaravine(general):
    s = ransei.kingdom('ChrysaliaRavine', T, OAK, general, BANKS, rocks=True)
    s.shown = '.d'
    waterfall(s, 2, 3, 'broad waterfall')
    hisui_kit.put(s, 'cave mouth', hisui_kit.mouth(1), 0, 'rock', door=(1, 1))
    ransei.steps_over(s)
    s.squeeze(3)
    silk.put(s, 'web', 'hanging cocoon', 'great cocoon')
    plants.in_water(s, 'reeds', plants.reeds(), 'leaf', 'water')
    kita.put(s, 'sign', 'bush', 'stone lantern')
    plants.boulders(s, (0, 1, 2))
    return s, 'the ravine of CHRYSALIA: a stream with fords in a wood of webs and cocoons'


def make_glowcave(general):
    import paldea_zero as zero
    s = caves.cave('GlowCave', '90a8b0 708890 54687c 404c64 303850', 'a8c0c0 7c98a4 5c7488 445468 303c50 1c2438', 'a0fcd8', general=general, banks={'zero': caves.crystal_bank('d8fff0', '70f0c0', '30b098', '1c6c70', '142838')}, line='141c2c', hole='0c1420', light=((5, 4), (3, 3)))
    s.squeeze(3)
    import ransei_silk
    from ransei_silk import mushrooms
    s.thing('glowing mushrooms', [Layer(mushrooms(2), 'zero')], 0, on=True)
    s.thing('small glowing mushrooms', [Layer(mushrooms(1), 'zero')], 0, on=True)
    s.thing('tall glowing mushroom', [Layer(mushrooms(3), 'zero')], 1, on=True)
    return s, 'hollows where mushrooms light the rock green and blue'
