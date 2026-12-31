"""GalarGiantseast: GIANT'S BED, its eastern meadow: marked boulders heaped in a gap and in a river's mouth, the ROCK PEAK RUINS, the plank
bridge, a grave on the way south. Second set of the wish `giantsbed`."""
from build import Layer
from galar import Galar
from galar_camp import berry_tree
from galar_crown import in_rock
from galar_fit import fitted, rows
from galar_stones import broken_wall
from galar_temple import temple, TEMPLE_COLOURS
from galar_titan import banks, flat_slab, grave, marked, marked_small, meadow, MEADOW, plank_bridge, standing_in_water


def make(general):
    s = Galar('gTileset_GalarGiantseast', {**banks(), 'temple': TEMPLE_COLOURS}, general, MEADOW, shared=('leaf', 'rock', 'way', 'water'))
    meadow(s)
    for k, face in enumerate('ab'):
        c, n = marked(face), 'marked boulder' + ('', ' 2')[k]
        s.thing(n, [Layer(c, 'bed')], 1, on=True)
        standing_in_water(s, n + ' in water', c)
    s.thing('small marked boulder', [Layer(marked_small(), 'bed')], 0, on=True)
    standing_in_water(s, 'small marked boulder in water', marked_small())
    s.thing('flat slab', [Layer(flat_slab(), 'bed')], 1, on=True)
    fitted(s, 'ROCK PEAK RUINS', [(temple(), 'temple')], in_rock(s, 6), door=(3, 5), note='set in a rock face six rows deep')
    fitted(s, 'ROCK PEAK RUINS with dots', [(temple('rock'), 'temple')], in_rock(s, 6), door=(3, 5))
    cells = {(x, y) for x in (1, 2, 3) for y in range(5)}
    fitted(s, 'plank bridge', [(plank_bridge(), 'bed')], rows('lawn', 'water', 'water', 'water', 'lawn'), walk=cells, high={k: 3 for k in cells}, on='p', note='over a river three deep from bank to bank; its first and last row lie on the banks')
    s.thing('grave', [Layer(grave(0), 'bed')], 1, on=True)
    s.thing('broken wall', [Layer(broken_wall(5, 3), 'bed')], 1, on=True)
    s.thing('berry tree', [Layer(berry_tree(), 'leaf')], 2, on=True)
    return s, "GIANT'S BED, east."
