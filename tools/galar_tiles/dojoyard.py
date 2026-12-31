"""GalarDojoyard: the green lawns before the MASTER DOJO and its court behind it: the long house with the yellow roof and red lanterns, cabbages,
a river out of a cave, planks over it, low cliffs with flowers."""
from build import Layer
from galar import field
from galar_camp import berry_tree
from galar_farm import battle_court
from galar_isle import bench, bush, crates, DOJO, dojo, hall_from_behind, isle, lantern_post, mouths, palm, plank_way, red_flowers, soft_lawn, vegetables, white_rope
from galar_things import dens, DEN_COLOURS


def make(general):
    s = isle('Dojoyard', {'dojo': DOJO, 'den': DEN_COLOURS}, general)
    red_flowers(s, kinds=2)
    field(s)
    vegetables(s)
    plank_way(s, 'k')
    white_rope(s)
    dens(s, lights=('', 'red'))
    mouths(s, land=False, river=True)
    s.thing('dojo', [Layer(dojo(), 'dojo')], 3, door=(7, 7))
    hall_from_behind(s)
    s.thing('battle court', [Layer(battle_court(), 'way')], 0, open_=[(x, y) for x in range(9) for y in range(6)], on=True, note='walked on')
    s.thing('bench', [Layer(bench(), 'sand')], 0, on=True)
    s.thing('palm', [Layer(palm(), 'leaf')], 2, grounds=('lawn', 'sand'), on=True)
    s.thing('red bush', bush(), 0, on=True)
    s.thing('berry tree', [Layer(berry_tree(), 'leaf')], 2, on=True)
    s.thing('lantern post', [Layer(lantern_post(), 'sand')], 1, on=True)
    s.thing('crates', [Layer(crates(), 'sand')], 1, on=True)
    soft_lawn(s)
    return s, 'The lawns before the dojo (FIELDS OF HONOR) and its back court. `p` the river, planks `K` over it, `e` cabbages in the field `q`, `R` the white rope; `Y` the roof from behind.'
