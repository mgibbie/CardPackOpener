"""GalarMirror: GIANT'S MIRROR. A stone as high as a house bends over a still pond in golden grass to look at itself."""
from build import Layer
from galar import country, DRY, Galar, LEAF_COLOURS
from galar_camp import berry_tree
from galar_rocks import BARE, golden, looking_glass, stones
from galar_stones import stone_colours
from galar_things import dens, DEN_COLOURS, in_water, reeds
from galar_woods import ground, home_colours, moss, tall_grass

GOLD = DRY['lawn'] + 'c09a72 8a6e50 80583e 4c3c24 fae08c ecc454 cc9c34 94702c fff4c0 dcc8a0 ffffff'.split()


def make(general):
    s = Galar('gTileset_GalarMirror', {'ruin': stone_colours(DRY['lawn'][2], DRY['lawn'][3], BARE), 'home': home_colours(LEAF_COLOURS), 'gold': GOLD, 'den': DEN_COLOURS}, general,
              theme=DRY, shared=('leaf', 'rock', 'way', 'water'))
    country(s, conifers=False, flowers=False)
    ground(s, 'g', 'home, the green lawn of the north for the last three rows before it', moss, 'home', joins='dT')
    ground(s, 'y', 'golden meadow, ripe grass to walk in', golden, 'gold', joins='T')
    tall_grass(s, ',', 'tall grass, golden', 'gold')
    dens(s, ('lawn', 'golden meadow'))
    looking_glass(s, 5)
    stones(s, ('boulder',), grounds=('lawn', 'golden meadow'))
    s.thing('berry tree', [Layer(berry_tree(), 'leaf')], 2, on=True)
    in_water(s, 'reeds', reeds())
    return s, "GIANT'S MIRROR, golden grass round a still pond."
