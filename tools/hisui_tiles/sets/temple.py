"""TEMPLE OF SINNOH, the near half: the white stairs, the gate with the golden wheel, huge columns, the ten statues; and what its fall leaves."""
import hisui_coast as coast
import hisui_plaza as plaza
import hisui_sky as sky
import hisui_summit as summit
from build import Layer
from hisui import HIGH, ICE, Hisui, but
from hisui_summit import bare

ROCKS = {**{k: HIGH['rock'][k - 1] for k in range(8, 15)}, 6: 'f0f5fd', 7: 'dae5f6'}


def make(general):
    s = Hisui('gTileset_HisuiTemple', but(ICE, rock=ROCKS), {'view': sky.VIEW_COLOURS, 'marble': summit.MARBLE_COLOURS}, general, without=('sand', 'sea', 'kit'))
    s.shown = '.d'
    bare(s)
    plaza.white_stairs(s)
    sky.put_sky(s)
    summit.put_floor(s)
    summit.put_columns(s)
    summit.put_span(s, 'gate with the golden wheel', summit.gate(), 3)
    summit.put_statues(s, summit.STATUES)
    s.squeeze(3)
    summit.put_ruin(s)
    summit.on_floor(s, 'half of the golden wheel', summit.half_wheel(), 1)
    summit.on_floor(s, 'block of a statue, two feet left', summit.fallen_statue(0), 1)
    summit.on_floor(s, 'block of a statue, split', summit.fallen_statue(1), 1)
    s.thing('old verse stone', [Layer(coast.verse_stone(), 'rock')], 1, grounds=('lawn', 'marble'))
    return s, 'white slabs on a wall of white blocks over the sky, a gate with the golden wheel, huge columns, ten statues; and the ruin of all that'
