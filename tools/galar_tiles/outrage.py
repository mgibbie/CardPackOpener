"""GalarOutrage: HAMMERLOCKE HILLS and the LAKE OF OUTRAGE. Green hills in three heights, a ring of stones, a cold lake with an islet, and the
wall of the castle with its dragon gate at the top of the last steps."""
from build import Layer
from galar import country, Galar, hoenn
from galar_camp import berry_tree
from galar_castle import castle_letters, CASTLE_COLOURS, drawbridge, gatehouse, set_in
from galar_rocks import stones
from galar_stones import stone_colours
from galar_things import dens, DEN_COLOURS
from galar_wild import broad_tree


def make(general):
    s = Galar('gTileset_GalarOutrage', {'ruin': stone_colours('58a578', '3a865e'), 'castle': CASTLE_COLOURS, 'den': DEN_COLOURS}, general, shared=('leaf', 'rock', 'way', 'water'))
    country(s, conifers=False)
    castle_letters(s)
    way_in = {(x, y) for x in range(3, 7) for y in range(8)}
    set_in(s, 'dragon gate', [Layer(gatehouse(), 'castle')], lambda x, y: 'lane' if (x, y) in way_in else 'wall top' if y < 5 else 'wall', {(x, y) for x in range(3, 7) for y in (2, 3, 4, 5)}, way_in,
           note='five rows of `b` and three of `B` go on from it at both sides; walk its middle four columns, the lane is in the stamp')
    gate = s.things['dragon gate']['ids']                                                    # the lane where the gate itself is not drawn: behind its battlements and at its foot
    for x, y in way_in:
        gate[y][x] = gate[y][x] or s.letters['d']['blob'][4]
    s.thing('drawbridge', [Layer(drawbridge(), 'castle')], 0, open_={(x, y) for x in range(4) for y in range(3)}, grounds=('moat',))
    dens(s)
    stones(s, ('boulder', 'standing stone'))
    s.thing('lone tree', [Layer(broad_tree(), 'leaf')], 3, on=True)
    s.thing('berry tree', [Layer(berry_tree(), 'leaf')], 2, on=True)
    hoenn(s, 'h', ('small rock', 'wooden sign'))
    return s, 'The hills below the castle and the cold lake W of them.'
