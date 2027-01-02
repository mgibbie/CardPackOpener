from build import Layer
from hisui import fresh, ground, quay
from paldea import Paldea, land
from paldea_east import EAST
import hisui_plants
import paldea_city as city
import paldea_coast as coast
import paldea_farm as farm
import paldea_kit as kit
import paldea_neon as neon
import paldea_plants as plants
import paldea_ruins as ruins


def make(general):
    s = Paldea('gTileset_PaldeaLevincia', EAST, {'neon': neon.NEON_COLOURS, 'plane': plants.bank(EAST, 'a8dc88 64b46c 3c8060 285444')}, general)
    s.shown = '.#'
    land(s, water=False, rocks=False)
    hisui_plants.trees(s, plants.plane, name='plane trees')
    s.letters['T']['trees'] = hisui_plants._grove(s, plants.plane(), 'plane', ',f', 'lawn')
    fresh(s, edge=quay, bank_='rock')
    ground(s, '#', 'paving')
    city.put_rails(s)
    neon.put(s, 'glass tower', neon.tower(), 5, door=(1, 7))
    neon.put(s, 'glass tower, pink waves', neon.tower(7, 'wave', 'c'), 4, door=(1, 6))
    s.squeeze(2)
    neon.put(s, 'neon shop', neon.shop('p'), 2, door=(1, 3))
    neon.put(s, 'neon shop, blue', neon.shop('c'), 2, door=(1, 3))
    neon.put(s, 'pier hall', neon.hall(), 2)
    s.squeeze(3)
    farm.put_gym(s, 'y', 'u')
    kit.put(s, 'CENTER', kit.centre(), 1)
    s.squeeze(4)
    s.fitted('battle court', [Layer(coast.court(), 'kit')], walk={(x, y) for x in range(10) for y in range(6)}, on=0)
    ruins.put_bridge(s, 'causeway', 6, 'y', 5)
    s.squeeze(4)
    for name, c in (('drinks machine', neon.machine()), ('pink drinks machine', neon.machine('p', 'P')), ('neon sign', neon.sign()), ('blue neon sign', neon.sign('c'))):
        neon.put(s, name, c, 1)
    for name, c, over in (('lamp', kit.lamp(), 1), ('sign', kit.sign(), 0), ('bench', kit.bench(), 0), ('parasol', kit.parasol('c', 'C'), 1), ('flower pot', kit.pot(), 0)):
        kit.put(s, name, c, over)
    city.put_steps_out(s)
    return s, 'LEVINCIA: glass towers with screens, neon shops, blue halls on a pier, water between stone quays'
