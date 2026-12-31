"""GalarPillarhall: the two great halls of the Isle's caves: the pillar as thick as a house, the bridge, the hole full of sky."""
from build import Layer
from galar_bridges import pier, pier_joins
from galar_caves import cave, DAY, glow_water, GREEN, L, light, lit, moss, PLANK, rubble
from galar_caves import lay
from galar_grotto import day_mouth, pillar, RIVER, sky
from grotto import RAMP
from grounds import letter


def shingle(x, y, near):
    """what the river leaves on its banks: pale gravel, its rim as ragged as the moss"""
    k = moss(x, y, near)
    return k and {'b': 't', 'c': 't', 'd': 'T', 'e': 'T'}[k]


def make(general):
    s = cave('Pillarhall', general, RAMP, banks={'lit': lit(RAMP, 'fff0c0', .42, .2), 'green': GREEN, 'day': RIVER, 'wood': PLANK})
    light(s, name='daylight on the floor, walked on')
    glow_water(s)
    s.letters['p'] = pier(s, 'wood', 'a bridge of planks over the river, walked on', 'glow', '.')
    pier_joins(s, 'qu')
    s.letters['M'] = letter(s, 'moss on the floor, walked on', 'green', L, moss, 0, 'floor', thin=False)
    s.thing('pillar', [Layer(pillar(), 'rock')], 2, grounds=('floor',), on=True, note='one walks round it and behind it')
    lay(s, 'hole full of sky', [Layer(sky(), 'day')], ['flat', 'flat', 'flat', 'flat', 'face'], [[1] * 6] * 4 + [[1, 1, 0, 0, 1, 1]], warp=(2, 4), behaviour={(2, 4): 0x60, (3, 4): 0x60}, level=[[0] * 6] * 5, on='C', note='in a wall five rows high; both middle cells of its foot lead out')
    lay(s, 'mouth into daylight', [Layer(day_mouth(), 'day')], ['flat', 'flat', 'face'], [[1] * 3] * 2 + [[1, 0, 1]], warp=(1, 2), level=[[0] * 3] * 3, on='C')
    s.thing('rubble', [Layer(rubble(), 'rock')], 0, grounds=('floor',), on=True)
    s.letters['g'] = letter(s, 'shingle of the river, walked on', 'green', L, shingle, 0, 'floor', thin=False)
    return s, NOTE


NOTE = ('The brown caves of the Isle with the great pillar (grotto has the dens). The letters of the Hoenn cave (C rock, m its bare top, S stairs, v < > ledges); own: u river, p bridge of planks, l daylight on the floor, M moss, g shingle. '
        'A wall is three rows of C or more towards the room; the hole full of sky wants five.')
