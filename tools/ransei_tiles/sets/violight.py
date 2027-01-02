"""VIOLIGHT and its roads: night over grey paving with yellow lights in it, a shore that glows, lamp towers, pylons, a grade of a hundred lanterns"""
import hisui_plants as plants
import paldea_kita as kita
import paldea_zero as zero
import ransei
import ransei_caves as caves
import ransei_castle as castles
import ransei_houses as homes
import ransei_themes as themes
import ransei_towns as towns
import ransei_volt as volt
from build import Layer

T, R = themes.T['Violight'], themes.ROOF['Violight']
FIR = (plants.fir, 'night pines')
PALE = caves.crystal_bank('ffffff', 'd0e8f8', '90a8e0', '6470b8', '2c2450')
BANKS = {'volt': volt.VOLT_COLOURS}


def crystals(s, *names):
    """white crystals on the shore and in its water"""
    zero.stuff(s, names)


def make_violight(general):
    def fit(s):
        volt.put(s, 'power plant', 'glass lift', 'cable car')
        s.squeeze(3)
        volt.put(s, 'lamp tower', 'round lamp', 'blue lamp', 'pink lamp', 'violet lamp', 'yellow light in the road')
        crystals(s, 'small crystals', 'crystals')
    s = towns.town('Violight', general, FIR, {**BANKS, 'zero': PALE}, fit=fit, well=False, small=('sign', 'bush', 'crate'), stones=(1,), rocks=False)
    return s, 'VIOLIGHT: the keep with its globes, houses under lightning signs, lamp towers, the power plant, the glass lift, white crystals on a shore that glows'


def make_violightfield(general):
    def fit(s):
        volt.put(s, 'pillar of lightning', 'great globe', 'round lamp', 'blue lamp', 'button, yellow', 'button, blue', 'button, pink', 'button, violet', 'yellow light in the road')
    s = towns.field('Violight', general, FIR, BANKS, fit=fit, water=True, small=('sign', 'crate'))
    return s, 'the court with two rows of lamps and the battlefield with the pillar of lightning of VIOLIGHT'


def make_pylongap(general):
    s = ransei.kingdom('PylonGap', T, FIR, general, {**BANKS, 'zero': PALE}, rocks=True)
    s.shown = '.d'
    volt.put(s, 'pylon')
    s.squeeze(3)
    volt.put(s, 'wires', 'nest', 'round lamp', 'yellow light in the road')
    crystals(s, 'small crystals', 'crystals')
    kita.put(s, 'sign', 'bush', 'crate', 'bench')
    plants.boulders(s, (0, 1, 2))
    return s, 'the cut E of VIOLIGHT: violet rock, three iron pylons and the wires between, a nest'


def make_lanterngrade(general):
    s = ransei.kingdom('LanternGrade', T, FIR, general, {'house': R, **BANKS}, rocks=True)
    s.shown = '.d'
    homes.put(s, 'Violight', 'small house')
    s.squeeze(3)
    volt.put(s, 'round lamp', 'pink lamp', 'blue lamp', 'violet lamp', 'lamp tower')
    castles.put(s, 'low banner', bank='house')
    kita.put(s, 'sign', 'bush', 'bench', 'crate', 'stone lantern')
    plants.boulders(s, (0, 1, 2))
    return s, 'the slope N of VIOLIGHT: hairpins in violet rock, lanterns in four colours, a candle maker\'s house'
