"""GalarGrotto: the brown caves of the Isle: roots in the roof, a river out of the daylight, dens, mushrooms with a spiral."""
from build import Layer
from galar_caves import boulder, cave, fern, glow_water, GREEN, L, light, lit, moss, roots, rubble, shine_water, spikes
from galar_caves import lay
from galar_grotto import day_mouth, mushrooms, RIVER, SUNLIT
from galar_things import dens, DEN_COLOURS
from grounds import letter

RAMP = 'f4d8b0 dcb488 bc8c64 946848 6c4a38 4c3430 2c2024'


def make(general):
    s = cave('Grotto', general, RAMP, banks={'lit': lit(RAMP, 'fff0c0', .42, .2), 'green': GREEN, 'day': RIVER, 'sun': SUNLIT, 'den': DEN_COLOURS})
    light(s, name='daylight on the floor, walked on')
    glow_water(s)
    shine_water(s, 'sun')
    s.letters['M'] = letter(s, 'moss on the floor, walked on', 'green', L, moss, 0, 'floor', thin=False)
    s.thing('great mushrooms', [Layer(mushrooms(), 'den')], 1, grounds=('floor',), on=True)
    s.thing('small mushrooms', [Layer(mushrooms('small'), 'den')], 0, grounds=('floor',), on=True)
    s.thing('fern', [Layer(fern(), 'green')], 0, grounds=('floor',), on=True)
    dens(s, ('floor',), ('', 'red'))
    lay(s, 'roots over the wall', [Layer(roots(), 'green')], ['flat', 'flat', 'face', 'floor'], [[1] * 3] * 3 + [[0] * 3], free=1, on='C', note='two rows on the flat, the wall\'s foot row, and tips over the floor')
    lay(s, 'mouth into daylight', [Layer(day_mouth(), 'day')], ['flat', 'flat', 'face'], [[1] * 3] * 2 + [[1, 0, 1]], warp=(1, 2), level=[[0] * 3] * 3, on='C')
    for name, c, over in (('boulder', boulder(), 1), ('rubble', rubble(), 0), ('stalagmites', spikes(), 1)):
        s.thing(name, [Layer(c, 'rock')], over, grounds=('floor',), on=True)
    return s, NOTE


NOTE = ('A brown cave of the Isle. The letters of the Hoenn cave (C rock, m its bare top, S stairs, v < > ledges, ...); own: u river, U daylight on the river (before its mouth), l daylight on the floor, M moss. '
        'A wall is three rows of C or more towards the room; the great pillar, the bridge and the hole full of sky are in pillarhall.')
