"""GalarMarsh: the SOOTHING WETLANDS: a hundred shallow pools in yellow grass, orange flowers, mud and bulrushes, a willow on its island, a river
with a plank bridge and the white rope on floats, the cave in the low cliff."""
from build import Layer
from galar import LEAF_COLOURS
from galar_camp import berry_tree
from galar_isle import isle, logs, mouths, plank_way, SAND, SEA, soft_lawn, SUN, SUN_LAWN, white_rope
from galar_marsh import float_rope, POOL_COLOURS, rushes, wet, willow
from galar_things import dens, DEN_COLOURS
from galar_wild import flowers
from galar_woods import ground, home_colours, moss
from grounds import fence

LAWN = 'f4eca0 e0d074 bca850 8c8040'.split()
YELLOW = {**SUN, 'lawn': LAWN, 'leaf': {1: 'dce484', 2: 'a4b850', 3: '688838', 4: '3c5830'}}


def make(general):
    home = home_colours(LEAF_COLOURS)
    s = isle('Marsh', {'sea': SEA[:14] + [LAWN[1]], 'sand': SAND[:14] + [LAWN[1]], 'marsh': POOL_COLOURS, 'home': SUN_LAWN + home[4:], 'den': DEN_COLOURS}, general, theme=YELLOW)
    wet(s)
    flowers(s, 'V', 'orange flowers', 'marsh', 'ppr')
    ground(s, 'g', 'home, the green lawn of the fields for the last rows before them', moss, 'home', joins='dTkK')
    plank_way(s)
    white_rope(s)
    s.letters['Q'] = fence(s, 'sand', float_rope, 'the white rope on floats, over the river', ground='sea')
    s.letters['p']['joins'] = s.letters['p'].get('joins', '') + 'Q'
    dens(s, lights=('', 'red', 'purple'))
    mouths(s)
    s.thing('willow', [Layer(willow(), 'leaf')], 3, on=True)
    s.thing('bulrushes', [Layer(rushes(), 'marsh')], 1, grounds=('lawn', 'pool'), on=True)
    s.thing('logs', [Layer(logs(), 'sand')], 0, grounds=('lawn', 'mud'), on=True)
    s.thing('berry tree', [Layer(berry_tree(), 'leaf')], 2, on=True)
    soft_lawn(s)
    return s, 'Yellow grass full of pools. `o` a shallow pool (walked through), the bulrushes that stand on a pool want water on all four sides, `u` mud, `V` orange flowers, `Q` the rope on floats across the river `p`, `g` the green lawn of the neighbours.'
