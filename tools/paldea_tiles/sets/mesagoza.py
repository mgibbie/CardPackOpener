from build import Layer
from hisui import cliff, fresh, ground, meet, quay, stairs
from paldea import HOME, Paldea, land
import hisui_kit
import hisui_plants
import paldea_city as city
import paldea_coast as coast
import paldea_houses as houses
import paldea_kit as kit
import paldea_plants as plants
import paldea_ruins as ruins


def make(general):
    s = Paldea('gTileset_PaldeaMesagoza', HOME, {'house': city.HONEY, 'slate': city.SLATE, 'plane': plants.bank(HOME, 'd0e878 94c050 5c9440 34603a')}, general)
    s.shown = '.#q'
    land(s, water=False, rocks=False)
    hisui_plants.trees(s, plants.plane, name='plane trees')
    s.letters['T']['trees'] = hisui_plants._grove(s, plants.plane(), 'plane', ',f', 'lawn')
    fresh(s, edge=quay, bank_='rock')
    ground(s, '#', 'paving')
    ground(s, 'q', 'cobbles')
    meet(s, 'q', '#')
    cliff(s, 'C', top='paving', out='paving', holds='', name='wall of dressed stone', faces=city.DRESSED)
    stairs(s)
    city.put_rails(s)
    hisui_plants.fence(s, 'h', 'leaf', hisui_plants.hedge('p'), 'flowering hedge')
    houses.put(s, 'house with an upper floor', '.wd.', '.bw.', chimney=0)
    city.put_block(s, 'town house', '.wdoow.', ('.wbbw' + 'w.', '.wwwww.'), chimneys=(0, 5))
    city.put_block(s, 'blue town house', '.oodoo.', ('.wbwbw.', '.wwwww.'), bank='slate', chimneys=(1,))
    city.put_block(s, 'long blue house', '.wowdwow.', ('.wbwbwbw.',), bank='slate')
    city.put_block(s, 'arcade', '.aaadaaa.', ('.wbwbwbw.',))
    s.squeeze(3)
    kit.put(s, 'CENTER', kit.centre(), 1)
    s.fitted('battle court', [Layer(coast.court(), 'kit')], walk={(x, y) for x in range(10) for y in range(6)}, on=0)
    s.fitted('star in the paving', [Layer(city.manhole(), 'kit')], lambda x, y: 'paving', walk={(x, y) for x in range(3) for y in range(3)}, on=0)
    kit.put(s, 'fountain', city.fountain(), 1)
    s.squeeze(4)
    city.put_steps_out(s)
    ruins.put_bridge(s, 'causeway', 6, 'y', 5)
    ruins.put_bridge(s, 'city bridge', 6, 'x', 4)
    for name, c, over in (('lamp', kit.lamp(), 1), ('sign', kit.sign(), 0), ('flower pot', kit.pot(), 0), ('bench', kit.bench(), 0), ('parasol', kit.parasol(), 1), ('orange tree in a tub', city.tub(), 1), ('red banner', city.banner(), 2), ('blue banner', city.banner('c', 'C'), 2),
                          ('fruit stall', city.stall(), 0), ('fish stall', city.stall('c', 'vc'), 0), ('crate of fruit', kit.crate(), 0)):
        kit.put(s, name, c, over)
    s.squeeze(3)
    s.thing('cave mouth', [Layer(hisui_kit.mouth(1), 'rock')], 0, door=(1, 1))
    hisui_plants.in_water(s, 'lily pads', hisui_plants.pads(), 'leaf', 'water')
    return s, 'MESAGOZA: honey stone, orange and blue roofs, paving, a moat'
