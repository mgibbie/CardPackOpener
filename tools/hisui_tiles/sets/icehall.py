from build import Layer
import hisui_frost as frost
import hisui_kit as kit
import hisui_plants as plants
import hisui_under as under
from sets.icecave import ROCK, base


def make(general):
    s = base('HisuiIceHall', {'old': frost.OLD_COLOURS, 'view': frost.VIEW_COLOURS}, general, False, ('ffd890', .5, .24))
    s.thing('huge column of ice', [Layer(frost.column(4, 7), 'ice')], 4, on=True)
    s.squeeze(4)
    s.thing('wall of old pictures', [Layer(frost.pictures(), 'old')], 0, on=True)
    s.thing('window of clear ice', [Layer(frost.window(), 'view')], 0, on=True)
    s.squeeze(4)
    s.thing('face under snow, to climb', [Layer(frost.holds(), 'ice')], 0, on=True)
    s.grounds['bare'] = s.meta[s.letters['d']['blob'][4] - 512][:4]
    s.fitted('warm breath out of the floor', [Layer(frost.breath(), 'ice')], lambda x, y: 'bare', over={0, 1}, on=0, note='in the middle of bare rock `d`, one tile of it round the stamp')
    s.squeeze(12)
    plants.boulders(s, (0, 1))
    s.squeeze(12)
    frost.lights(s, 'burning torch in its light', sizes=((5, 4),), thing=kit.torch())
    return s, 'rooms of ice with one great thing in each: two huge columns, a wall of old pictures, a window of clear ice'
