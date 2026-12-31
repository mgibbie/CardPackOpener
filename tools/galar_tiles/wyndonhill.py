"""GalarWyndonhill: the hill of the great stadium, rose and gold over its own stairs; third set of the wish `wyndon`."""
from build import Layer
from galar import cobbled_stairs, Galar
from galar_houses import put
from galar_shops import center, flower_box, stall
from galar_things import props
from galar_wyndon import advert, bin_, broad_steps, great_stadium, roses, SEE, terrace_wall
from wyndon import street


def make(general):
    s = Galar('gTileset_GalarWyndonhill', {k: SEE[k] for k in ('rail', 'rose')}, general, shared=('leaf', 'rock', 'way', 'town'))
    street(s)
    broad_steps(s)
    terrace_wall(s)
    for k in '#c':
        s.letters[k]['joins'] += 'BS'
    put(s, 'stadium', great_stadium(), 'rose', (10, 12), 3, ('slabs',))
    put(s, 'CENTER', center().mirror(), 'town', (2, 4), grounds=('cobbles', 'slabs'))
    s.thing('food stall', [Layer(stall(), 'town')], 1, grounds=('cobbles', 'slabs'))
    s.thing('roses', [Layer(roses(), 'town')], 0, grounds=('lawn', 'slabs', 'cobbles'), on=True)
    s.thing('bin', [Layer(bin_(), 'town')], 0, grounds=('cobbles', 'slabs'), on=True)
    props(s, ('street lamp', 'phone box'), grounds=('cobbles', 'slabs', 'lawn'))
    s.thing('advert screen', [Layer(advert(), 'rail')], 1, grounds=('slabs', 'cobbles', 'lawn'), on=True)
    return s, 'WYNDON, the hill of the stadium.'
