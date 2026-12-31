"""GalarIsle: the beach where the train ends and the sunny lowlands: a round white station house, palms, planks, red flowers, the white
rope, the plateau's wall with a cave in it."""
from build import Layer
from galar_isle import bush, crates, fins, isle, lantern_post, mouths, palm, plank_way, red_flowers, reefs, soft_lawn, standing, STATION, station, white_rope
from galar_things import dens, DEN_COLOURS
from galar_wild import broad_tree


def make(general):
    s = isle('Isle', {'station': STATION, 'den': DEN_COLOURS}, general)
    red_flowers(s, kinds=2)
    plank_way(s)
    white_rope(s)
    dens(s, ('lawn', 'sand'))
    mouths(s)
    standing(s, 'station house', station(), 'station', (3, 5), ('lawn', 'sand'))
    on = ('lawn', 'sand')
    s.thing('palm', [Layer(palm(), 'leaf')], 2, grounds=on, on=True)
    s.thing('palm, leaning', [Layer(palm(-5), 'leaf')], 2, grounds=on, on=True)
    s.thing('wide tree', [Layer(broad_tree(), 'leaf')], 3, on=True)
    s.thing('red bush', bush(), 0, on=True)
    s.thing('lantern post', [Layer(lantern_post(), 'sand')], 1, grounds=on, on=True)
    s.thing('crates', [Layer(crates(), 'sand')], 1, grounds=on, on=True)
    reefs(s)
    fins(s)
    soft_lawn(s)
    return s, 'The beach and the lowlands of the ISLE OF ARMOR. `p` is sea and river, `~` shallows between it and the beach `b`; planks `k` on sand, `K` over water; `R` the white rope.'
