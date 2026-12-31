"""GalarGiantsfoot: the south of GIANT'S BED, where the river goes under slabs as big as barns, and GIANT'S FOOT: broken walls, a poor plot, a
cave's mouth. Third set of the wish `giantsbed`."""
from build import Layer
from galar import field, Galar
from galar_camp import berry_tree, way_in
from galar_fit import fitted, rows
from galar_isle import faces
from galar_stones import broken_wall
from galar_things import rail_fence
from galar_titan import across, banks, cave_mouth, flat_slab, flipped, grave, meadow, MEADOW, step_stones, tipped
from grounds import fence


def make(general):
    s = Galar('gTileset_GalarGiantsfoot', banks(False), general, MEADOW, shared=('leaf', 'rock', 'way', 'water', 'wall'))
    meadow(s, snow=False)
    field(s)
    s.letters['='] = fence(s, 'wall', rail_fence, 'rail fence')
    across(s, 'slab over the road', tipped(), 'lane')
    across(s, 'slab over the river', tipped(), 'water', 0x10)
    s.thing('flat slab', [Layer(flat_slab(), 'bed')], 1, on=True)
    wall = broken_wall(5, 3)
    s.thing('broken wall', [Layer(wall, 'bed')], 1, on=True)
    s.thing('broken wall 2', [Layer(flipped(wall), 'bed')], 1, on=True)
    s.thing('broken wall low', [Layer(broken_wall(4, 2, 1), 'bed')], 0, on=True)
    s.thing('grave', [Layer(grave(0), 'bed')], 1, on=True)
    s.thing('leaning grave', [Layer(grave(1), 'bed')], 1, on=True)
    faces(s)
    way_in(s, 'cave mouth', [(cave_mouth(), 'bed')], [(1, 2)], 'its top row on the flat over a face two rows high', rows('rock top', 'face', 'face foot'))
    cells = {(x, y) for x in range(3) for y in range(3)}
    fitted(s, 'ford', [(step_stones(), 'bed')], lambda x, y: 'water', walk=cells, high={k: 3 for k in cells}, on='p', note='stones just out of the water, three by three; one walks from bank to bank')
    s.thing('berry tree', [Layer(berry_tree(), 'leaf')], 2, on=True)
    return s, "GIANT'S BED, south, and GIANT'S FOOT."
