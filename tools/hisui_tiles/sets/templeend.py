"""TEMPLE OF SINNOH, the far half: the round end of the floor with the golden wheel, the red rift right over it, the stair of light; and the bare SPEAR PILLAR."""
import hisui_sky as sky
import hisui_summit as summit
from hisui import HIGH, ICE, Hisui, but

ROCKS = {**{k: HIGH['rock'][k - 1] for k in range(8, 15)}, 6: 'f0f5fd', 7: 'dae5f6'}


def make(general):
    s = Hisui('gTileset_HisuiTempleend', but(ICE, rock=ROCKS), {'view': sky.VIEW_COLOURS, 'marble': summit.MARBLE_COLOURS, 'glare': summit.GLARE_COLOURS}, general, without=('sand', 'sea', 'kit'))
    s.shown = '.'
    summit.bare(s)
    sky.put_sky(s)
    summit.put_floor(s, stairs='S')
    summit.put_columns(s)
    summit.put_span(s, 'two columns and their beam', summit.portico(9), 1)
    summit.put_wheel(s)
    summit.put_apse(s)
    summit.put_rift(s)
    summit.put_light_stair(s)
    s.squeeze(2)
    summit.put_ruin(s)
    sky.put_clouds(s, (0,))
    return s, 'the round end of the white floor over the sky, the golden wheel in it, the red rift, the stair of light; and the same floor bare and broken'
