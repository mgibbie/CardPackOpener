"""GalarTundra: SLIPPERY SLOPE and FROSTPOINT FIELD: blue spruces, teal grass, deep snow and frozen puddles under red-brown rock; the
wooden halt, the sledge, the steel door of the lair. SNOWSLIDE SLOPE: snowslide.py; the peak and the shrine: crownpeak.py."""
from build import Layer
from canvas import HOUSE
from galar import Galar, WAY
from galar_camp import berry_tree
from galar_crown import cable, halt, print_, RED_ROCK, SEE, sledge, snowfield, steel_crate, steel_door, theme
from galar_fit import fitted
from galar_houses import put
from galar_rail import track
from galar_snow import DUSTED_FIR, SEE as SNOWS, wood_fir
from galar_things import DEN_COLOURS, props, rail_fence
from galar_woods import neighbour
from grounds import fence, letter


def make(general):
    s = Galar('gTileset_GalarTundra', {'sfir': SNOWS['sfir'], **SEE, 'den': DEN_COLOURS, 'dusted': DUSTED_FIR}, general, theme(RED_ROCK), shared=('leaf', 'rock', 'way', 'wall'))
    snowfield(s, slim=False)
    neighbour(s, wood_fir(1), 'dusted', 'lawn')
    s.letters['x'] = letter(s, 'track', 'way', WAY, track, solid=True)
    s.letters['='] = fence(s, 'wall', rail_fence, 'rail fence')
    s.letters['k'] = letter(s, 'cables on the snow, walked on', 'camp', HOUSE, cable)
    put(s, 'halt', halt(), 'halt', (3, 5), 2)
    s.thing('sledge', [Layer(sledge(), 'halt')], 1)
    s.thing('sledge across the way', [Layer(sledge(), 'halt')], 1, grounds=('lane',), road=(1, 3), note='over a way three wide')
    s.thing('steel door', [Layer(steel_door(), 'camp')], 1, grounds=('lawn',), door=(2, 4))
    s.thing('crate', [Layer(steel_crate(), 'camp')], 1, on=True)
    s.thing('footprint', [Layer(print_(), 'ice')], 0, open_=[(x, y) for x in (0, 1) for y in (0, 1)], on=True, note='walked on')
    s.thing('berry tree', [Layer(berry_tree(), 'leaf')], 2, on=True)
    props(s, ('signpost',))
    return s, 'SLIPPERY SLOPE and FROSTPOINT FIELD.'
