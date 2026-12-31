"""GalarSeas: the WORKOUT SEA: the open warm sea in three blues, a WAILORD as big as a house, fins, reefs, sandy islets, a large green island
and a grassy one with a wide tree, the cliffs of the Isle from the sea side."""
from build import Layer
from galar_isle import isle, palm, red_flowers, soft_lawn
from galar_seas import DEEP, deep, on_sea, stacks, swimmers, wailord, WHALE_COLOURS
from galar_things import dens, DEN_COLOURS
from galar_wild import broad_tree


def make(general):
    s = isle('Seas', {'deep': DEEP, 'whale': WHALE_COLOURS + ['000000'] * 2, 'den': DEN_COLOURS}, general)
    red_flowers(s, kinds=1)
    deep(s)
    dens(s, ('lawn', 'sand'), lights=('',))
    on_sea(s, 'WAILORD', [Layer(wailord(), 'whale')], note='lies in the open sea, a row of water round it')
    s.thing('palm', [Layer(palm(), 'leaf')], 2, grounds=('lawn', 'sand'), on=True)
    s.thing('wide tree', [Layer(broad_tree(), 'leaf')], 3, on=True)
    stacks(s, ('broad rock', 'needle'))
    swimmers(s)
    soft_lawn(s)
    return s, 'The WORKOUT SEA. `p` sea, `j` the deep inside it, `~` shallows between sea and beach `b`, C the cliffs of the Isle.'
