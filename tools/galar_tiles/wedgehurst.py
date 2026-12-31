"""GalarWedgehurst: the market town. Pink-grey cobbles that climb between flower boxes to a small brick station; the CENTER, the boutique,
the professor's laboratory with its glass dome, brick houses, a stall of berries at the stream."""
from galar import climb, cobbled_stairs, cobbles, daisies, Galar, hills, hoenn, lake, MASONRY, ROSE_COLOURS, slabs, trees
from galar_farm import cross, slab_bridge
from galar_houses import brickwork, cottage, HOUSES, laboratory, put
from galar_shops import boutique, center, flower_box, stall, station
from galar_things import props


def make(general):
    s = Galar('gTileset_GalarWedgehurst', {'rose': ROSE_COLOURS, 'brick': HOUSES['brick'], 'purple': HOUSES['purple']}, general,
              theme=MASONRY, shared=('leaf', 'rock', 'way', 'water', 'town'))
    s.letters['.'] = {'name': 'lawn', 'fill': [s.metatile(s.grounds['lawn'], [0] * 4, 0)]}
    daisies(s, kinds=1)
    slabs(s)
    cobbles(s, bank='rose', name='cobbles, pink-grey')
    lake(s)
    trees(s, grounds='.f')
    hills(s, stairs=False)
    cobbled_stairs(s, bank='rose')
    put(s, 'CENTER', center(), 'town', (2, 4))
    put(s, 'boutique', boutique(), 'town', (3, 4))
    put(s, 'laboratory', laboratory(), 'purple', (4, 6))
    put(s, 'station', station(), 'brick', (3, 5))
    put(s, 'brick house', cottage(look=brickwork, pots=(25,)), 'brick', (2, 4))
    put(s, 'berry stall', stall(), 'town')
    cross(s, 'slab bridge', slab_bridge(), {(x, y) for x in (1, 2, 3) for y in range(3)})
    put(s, 'flower box', flower_box(), 'town', over=0, on=True, grounds=('lawn', 'cobbles'))
    props(s, ('street lamp', 'phone box', 'letter box'), grounds=('lawn', 'cobbles'))
    hoenn(s, 'h=', ('small rock', 'boulder', 'wooden sign'))
    return s, 'WEDGEHURST and small market towns. A stamp keeps its whole foot on one ground, a tile from its edge.'
