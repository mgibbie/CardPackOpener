"""HALL OF ORIGIN: a round plate of light in black and gold, a stair of light, and nothing else."""
import hisui_origin as origin
from hisui import COAST, Hisui


def make(general):
    s = Hisui('gTileset_HisuiOrigin', COAST, {'origin': origin.ORIGIN_COLOURS}, general, without=('sand', 'sea', 'kit', 'rock', 'way'))
    s.shown = 'O'
    origin.put_hall(s)
    return s, 'one round plate of bluish glassy light in black and gold with signs in its rim, a stair of light, black all round'
