"""GalarWyndonpark: the green side of Wyndon. The park (hedge maze, great wheel, court) and the N bank (canal, two bridges, the
hotel like a palace); second set of the wish `wyndon`."""
from build import Layer
from galar import cobbled_stairs, Galar
from galar_farm import court, slab_bridge
from galar_fit import basin, fitted
from galar_houses import put
from galar_rail import bench
from galar_things import props, walls
from galar_wyndon import bin_, palace, roses, SEE, wheel
from wyndon import street


def make(general):
    s = Galar('gTileset_GalarWyndonpark', {k: SEE[k] for k in ('rail', 'palace', 'wheel')}, general, shared=('leaf', 'rock', 'way', 'water', 'town'))
    street(s)
    cobbled_stairs(s)
    basin(s)
    walls(s, None, 'H', None)
    put(s, 'hotel', palace(), 'palace', (4, 9), 3, ('slabs', 'cobbles'))
    s.thing('great wheel', [Layer(wheel(), 'wheel')], 9, grounds=('lawn',))
    court(s)
    b = slab_bridge(5, 6)
    w = b.px.shape[1] - 1                      # its parapets reach the edge of the square, so the quays end at stone and not at a slit of water
    for x, c in ((0, 'T'), (1, 'S'), (2, 't'), (3, 't'), (4, 'T'), (15, 'T')):
        for y in range(b.px.shape[0]):
            for q in (x, w - x):
                if not b.px[y][q]:
                    b.dot(q, y, c)
    fitted(s, 'canal bridge', [(b, 'way')], lambda x, y: 'water' if 0 < y < 4 else 'cobbles', walk=[(x, y) for x in range(1, 5) for y in range(5)],
           high={(x, y): 3 for x in range(1, 5) for y in range(1, 4)}, on='pc', note='from bank to bank over a canal three rows deep')
    s.thing('bench', [Layer(bench(), 'town')], 0, grounds=('slabs', 'lawn', 'cobbles'))
    s.thing('roses', [Layer(roses(), 'town')], 0, grounds=('lawn', 'slabs', 'cobbles'), on=True)
    s.thing('bin', [Layer(bin_(), 'town')], 0, grounds=('cobbles', 'slabs'), on=True)
    props(s, ('street lamp', 'phone box'), grounds=('cobbles', 'slabs', 'lawn'))
    return s, 'WYNDON, the park and the N bank.'
