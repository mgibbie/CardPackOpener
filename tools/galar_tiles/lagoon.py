"""GalarLagoon: CHALLENGE BEACH and the LOOP LAGOON: a yellow beach, planks with lanterns over the shallows to a tall blue tower on its
sandbank, a ring of cliffs round water with a light in its depth."""
from build import Layer
from galar_camp import berry_tree
from galar_isle import crates, fins, GLOW, glow_water, isle, lantern_post, logs, mouths, palm, plank_way, red_flowers, reefs, soft_lawn, standing, tower, TOWER_BLUE, white_rope, YELLOW_SAND
from galar_sea import sea_rock
from galar_wild import broad_tree
from galar_things import dens, DEN_COLOURS


def make(general):
    s = isle('Lagoon', {'glow': GLOW, 'tower': TOWER_BLUE, 'den': DEN_COLOURS}, general, beach=YELLOW_SAND, shared=('leaf', 'rock', 'way', 'wall'))
    red_flowers(s, kinds=2)
    plank_way(s)
    white_rope(s)
    glow_water(s)
    dens(s, ('lawn', 'sand'))
    mouths(s)
    on = ('lawn', 'sand')
    standing(s, 'tower', tower(), 'tower', (4, 12), ('sand',), over=10)
    s.thing('palm', [Layer(palm(), 'leaf')], 2, grounds=on, on=True)
    s.thing('berry tree', [Layer(berry_tree(), 'leaf')], 2, grounds=on, on=True)
    s.thing('lantern post', [Layer(lantern_post(), 'sand')], 1, grounds=('lawn', 'sand', 'sea', 'shallow'), on=True)
    s.thing('crates', [Layer(crates(), 'sand')], 1, grounds=('sand',), on=True)
    s.thing('logs', [Layer(logs(), 'sand')], 0, grounds=('sand',), on=True)
    s.thing('big rock', [Layer(sea_rock(2, 2, False), 'rock')], 1, grounds=('sand', 'sea'), on=True)
    s.thing('wide tree', [Layer(broad_tree(), 'leaf')], 3, on=True)
    reefs(s)
    fins(s)
    soft_lawn(s)
    return s, 'The yellow beach with the blue tower, and the lagoon. `j` water that glows, laid inside `p`; `p` sea and river, `~` shallows, `b` yellow sand (also the ford through the river); planks `k`, `K`; `R` the white rope.'
