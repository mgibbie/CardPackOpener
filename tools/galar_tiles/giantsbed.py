"""GalarGiantsbed: GIANT'S BED, its western meadow: four rocks round the great den, the blank door of the IRON RUINS, broken walls, a poor
plot, snow running out in the north. The east of it: giantseast.py; the river under the slabs and GIANT'S FOOT: giantsfoot.py."""
from build import Layer
from galar import field, Galar
from galar_camp import berry_tree
from galar_crown import in_rock
from galar_fit import fitted
from galar_stones import broken_wall
from galar_temple import temple, TEMPLE_COLOURS
from galar_titan import banks, flipped, marked_small, meadow, MEADOW, ring


def make(general):
    s = Galar('gTileset_GalarGiantsbed', {**banks(), 'temple': TEMPLE_COLOURS}, general, MEADOW, shared=('leaf', 'rock', 'way', 'water'))
    meadow(s)
    field(s)
    over = {(x, y) for x in range(12) for y in (0, 1, 2)}
    fitted(s, 'ring of rocks', [(ring(), 'bed')], lambda x, y: 'lawn', over=over, on=None, note='the great den shut: its rim cannot be stepped over; between the rocks one walks')
    fitted(s, 'ring of rocks open', [(ring(True), 'bed')], lambda x, y: 'lawn', over=over, walk=[(5, 7), (6, 7)], behaviour={(5, 7): 0x61, (6, 7): 0x61}, on=None,
           note='the same with a rope ladder down: cells 5,7 and 6,7 lead into the pit')
    s.things['ring of rocks open']['warp'] = [5, 7]
    fitted(s, 'IRON RUINS', [(temple(), 'temple')], in_rock(s, 6), door=(3, 5), note='set in a rock face six rows deep')
    fitted(s, 'IRON RUINS with dots', [(temple('iron'), 'temple')], in_rock(s, 6), door=(3, 5))
    wall = broken_wall(5, 3)
    s.thing('broken wall', [Layer(wall, 'bed')], 1, on=True)
    s.thing('broken wall 2', [Layer(flipped(wall), 'bed')], 1, on=True)
    s.thing('marked boulder', [Layer(marked_small(), 'bed')], 0, on=True)
    s.thing('berry tree', [Layer(berry_tree(), 'leaf')], 2, on=True)
    return s, "GIANT'S BED, west."
