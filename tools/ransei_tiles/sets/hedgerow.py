"""The roads W and S of AURORA: hedges by a yellow plain, a stone weir"""
import hisui_plants as plants
import hisui_timber as timber
import paldea_kita as kita
import paldea_ruins as ruins
import ransei
import ransei_castle as castles
import ransei_green as green
from build import Layer
from hisui import ground


def make_hedgerowroad(general):
    s = ransei.kingdom('HedgerowRoad', ransei.AURORA, (plants.oak, 'broad trees'), general, {'straw': castles.STRAW}, rocks=False)
    s.shown = '.d'
    ransei.ground(s, 'g', 'gold')
    s.letters['g'].pop('behaviour', None)
    green.put_hedge(s)
    ruins.put_bridge(s, 'stone bridge', 6, 'x', 3)
    s.squeeze(3)
    for k, n in enumerate(('hedge cut like a beast', 'hedge cut like a round beast')):
        s.thing(n, [Layer(green.topiary(k), 'leaf')], 1)
    s.thing('cart of the pedlar', [Layer(timber.cart(), 'straw')], 1, on=True)
    kita.put(s, 'sign', 'bush', 'bench', 'crate')
    s.thing('cherry tree', [Layer(plants.fruit_tree('r' if False else 'p'), 'leaf')], 1)
    plants.boulders(s, (0, 1, 2))
    return s, 'the road between AURORA and GREENLEAF: gold grass, clipped hedges, figures cut from them, a brook'


def make_weirroad(general):
    s = ransei.kingdom('WeirRoad', ransei.AURORA, (plants.fir, 'pines'), general, rocks=True)
    s.shown = '.d'
    ground(s, 'k', 'slabs', joins='d')
    s.squeeze(3)
    s.thing('otter of stone', [Layer(green.otter(), 'rock')], 1, grounds=('water', 'lawn', 'slabs'), on=True)
    plants.in_water(s, 'reeds', plants.reeds(), 'leaf', 'water')
    plants.in_water(s, 'rock in the water', plants.boulder(1), 'rock', 'water')
    kita.put(s, 'sign', 'bush', 'stone lantern')
    plants.boulders(s, (0, 1, 2))
    return s, 'the weir between AURORA and FONTAINE: slabs in shallow water, seven stone beasts'
