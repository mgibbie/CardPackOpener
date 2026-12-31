"""GalarSnow: STEAMDRIFT WAY and ROUTE 9, where the grass turns white: trodden and deep snow, firs bowed under it, steam from the ground,
a bridge of planks and one of slabs, the cold beach. The hill's station and ROUTE 10: whitehill.py."""
from build import Layer
from galar import Galar, grass, hills, lake, letter, slabs, SNOW, WAY
from galar_farm import side_bridge
from galar_snow import big_snow_fir, bridge, camp_tent, GREEN_FIR, plank_bridge, shingle, snowman, snows, snowy_boulder, snowy_woods, steam, SEE, wood_fir
from galar_things import props
from galar_woods import neighbour


def make(general):
    s = Galar('gTileset_GalarSnow', {k: SEE[k] for k in ('sfir', 'melt', 'ice', 'camp')} | {'green fir': GREEN_FIR}, general, SNOW, shared=('leaf', 'rock', 'way', 'water', 'town'))
    s.letters['.'] = {'name': 'snow, untrodden', 'fill': [s.metatile(s.grounds['lawn'], [0] * 4, 0)]}
    grass(s)
    snows(s, thawed=True, frozen=True)
    slabs(s)
    lake(s)
    snowy_woods(s)
    hills(s)
    neighbour(s, wood_fir(0), 'green fir', 'green')
    s.letters['s'] = letter(s, 'cold beach', 'way', WAY, shingle)
    s.thing('steam', [Layer(steam(), 'ice')], 2)
    s.thing('big fir', [Layer(big_snow_fir(1), 'sfir')], 3)
    s.thing('snowman', [Layer(snowman(), 'town')], 1)
    s.thing('tent', [Layer(camp_tent(), 'camp')], 1)
    bridge(s, 'plank bridge', plank_bridge(6), 'camp')
    bridge(s, 'slab bridge', side_bridge(6))
    s.thing('big rock', [Layer(snowy_boulder(3, 3), 'rock')], 1)
    s.thing('rock', [Layer(snowy_boulder(2, 2), 'rock')], 1)
    props(s, ('street lamp',))
    return s, 'STEAMDRIFT WAY and ROUTE 9. `.` is snow; `g` the green grass it begins in, in one patch along the map\'s edge.'
