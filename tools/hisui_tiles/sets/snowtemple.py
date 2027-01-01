from build import Layer
from hisui import KIT_COLOURS
import hisui_frost as frost
import hisui_kit as kit
import hisui_temple as temple
import hisui_under as under

FLOOR = '94acd4 7c94c0 6078a8 4c6090 3c4c78'
ROCK = under.rock(FLOOR, 'b4c8e4 8ca4cc 647cac 4c6090 384a78 2a385e', moss='f4fcff c0d8f0', line_='141c38', hole='0a0e20')
R, S, I = 'rock', 'steel', 'ice'


def make(general):
    s = under.cave('HisuiSnowTemple', {'rock': ROCK, 'kit': KIT_COLOURS.split(), 'lit': under.lit(FLOOR, 'ffdc98', .56, .3), 'ice': frost.ICE_COLOURS},
                   {'stat': temple.STAT_COLOURS, 'giga': temple.GIGA_COLOURS}, general, temple.FLOOR)
    s.shown = '.'
    under.floors(s, 'floor of dark blue stone')
    under.roof(s)
    under.walls(s, high=None, faces=temple.BLOCKS)
    temple.frosted(s)
    frost.sheet(s, 'i', 'sheet of ice, one slides')
    temple.ice_stair(s)
    under.way_out(s)
    temple.statues(s)
    temple.sign_doors(s, ((R, S, I), (I, R, S, R, I), (S, I, R, I, S, R)))
    s.thing('stairs of ice, up', [Layer(temple.stairs(), 'ice')], 0, door=(1, 1), on=True)
    s.thing('stairs of ice, down', [Layer(temple.stairs(False), 'ice')], 0, door=(1, 1), on=True)
    under.on_wall(s, 'window to the next room', temple.window(), 'rock')
    s.fitted('hole through the frost', [Layer(temple.hole(), 'rock')], lambda x, y: 'floor', walk={(1, 0), (1, 1)}, note='its middle column is stepped on: a script drops the player')
    for name, state in (('wall with three hollows', 'empty'), ('wall with three hollows, a plate in each', 'full'), ('wall with three hollows, open', 'open')):
        a, b = temple.hollows(state)
        s.thing(name, [Layer(a, 'rock'), Layer(b, 'stat')], 0, door=(4, 4) if state == 'open' else None, on=True)
    s.thing('the great one, asleep', [Layer(temple.great(), 'giga')], 3, on=True)
    s.squeeze(2)
    frost.lights(s, 'burning torch in its light', sizes=((5, 4),), thing=kit.torch())
    return s, 'the temple at the end of the land: dark blue blocks and frost, statues of rock, steel and ice, doors with rows of signs, a wall with three hollows, the great one asleep'
