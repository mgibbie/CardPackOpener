"""GalarGrottored: the reddish caves above the roaring sea: a river down the middle that breaks on its rocks, a dry path beside it, daylight at the mouths."""
from build import Layer
from galar_bridges import pier, pier_joins
from galar_caves import boulder, cave, glow_water, GREEN, L, light, lit, moss, PLANK, rubble, shine_water, spikes
from galar_caves import lay
from galar_grotto import day_mouth, rapid, RIVER, river_mouth, river_rock, SUNLIT
from grounds import letter

RAMP = 'fcd4bc e8a88c c87c64 a05848 74403c 502c34 2c1a24'


def make(general):
    s = cave('Grottored', general, RAMP, banks={'lit': lit(RAMP, 'fff0c0', .42, .2), 'green': GREEN, 'day': RIVER, 'sun': SUNLIT, 'wood': PLANK})
    light(s, name='daylight on the floor, walked on')
    glow_water(s)
    shine_water(s, 'sun')
    s.letters['p'] = pier(s, 'wood', 'a bridge of planks over the river, walked on', 'glow', '.')
    pier_joins(s, 'qu')
    s.letters['M'] = letter(s, 'moss on the floor, walked on', 'green', L, moss, 0, 'floor', thin=False)
    rapid(s)
    s.thing('rocks in the river', [Layer(river_rock(), 'rock')], 0, grounds=('glow',), on=True)
    lay(s, 'mouth into daylight', [Layer(day_mouth(), 'day')], ['flat', 'flat', 'face'], [[1] * 3] * 2 + [[1, 0, 1]], warp=(1, 2), level=[[0] * 3] * 3, on='C')
    lay(s, 'river mouth', [Layer(river_mouth(), 'day')], ['flat', 'flat', 'face'], [[1] * 6] * 3, on='C', note='the river comes in by it: U right under its four middle tiles, u to both sides')
    for name, c, over in (('boulder', boulder(), 1), ('rubble', rubble(), 0), ('stalagmites', spikes(), 1)):
        s.thing(name, [Layer(c, 'rock')], over, grounds=('floor',), on=True)
    return s, NOTE


NOTE = ('The reddish caves over the ROARING SEA. The letters of the Hoenn cave (C rock, m its bare top, S stairs, v < > ledges); own: u river, f rapids in it (two rows or more, from bank to bank less one), U daylight on it (before its mouth), p bridge of planks, l daylight on the floor, M moss. '
        'A wall is three rows of C or more towards the room.')
