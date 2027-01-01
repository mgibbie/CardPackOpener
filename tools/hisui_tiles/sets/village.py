from build import Layer
from hisui import FIELD, Hisui, country, ground, quay
import hisui_houses as houses
import hisui_kit as kit
import hisui_plants as plants
import hisui_timber as timber
import hisui_village as village


def make(general):
    s = Hisui('gTileset_HisuiVillage', FIELD, {'bloom': ['fff0f4', 'fcc8d8', 'f098b8', 'c06890', *FIELD['leaf'][4:]], 'house': houses.TILED, 'thatch': houses.THATCH, 'hall': village.HALL_COLOURS}, general, without=('sand',))
    s.shown = '.d'
    country(s, trees=False, rocks=False, stream=quay)
    del s.letters[',']
    plants.trees(s, plants.cherry, 'bloom', 'fd', 'cherry trees')
    plants.small(s, grounds='fd')
    ground(s, 'q', 'field')
    ground(s, '#', 'slabs')
    timber.put_stockade(s, wet='water')
    timber.gutter(s, ground='earth')
    for c, name, k in (('1', 'seedlings', 0), ('2', 'half grown roots', 1), ('3', 'ripe roots', 2)):
        s.letters[c] = {'name': name + ' on the ploughed field', 'fill': [s.ground_tile([Layer(timber.crop(k), 'leaf')], 0, 'field')], 'solid': k == 2}
    s.letters['q']['joins'] += '123'
    kit.pasture(s)
    houses.put(s, 'small thatched house', '.dw.', 'thatch', bank='thatch')
    houses.put(s, 'thatched house', '.wdw.', 'thatch', bank='thatch')
    houses.put(s, 'long thatched house', 'w.wdw.', 'thatch', bank='thatch')
    houses.put(s, 'tiled house', '.wdw.', on=True)
    houses.put(s, 'shop', 'ooDw.', on=True)
    houses.put(s, 'great shop', 'ooDoo.', on=True)
    houses.put(s, 'storehouse', 'hhdhh', on=True)
    village.put_hall(s)
    s.squeeze(5)                                        # one sheet must hold the whole town
    way = {(x, y) for x in range(1, 5) for y in range(4)}
    street = lambda x, y: 'earth' if (x, y) in way else 'lawn'             # a gate stands across a street of earth, its posts on the lawn
    s.thing('watch tower', [Layer(timber.tower(), 'house')], 4, on=False)
    pass_ = {(x, y) for x in range(3) for y in (3, 4, 5)}
    under = {(1, y) for y in range(6)}
    for state in ('shut', 'open'):
        s.fitted('front gate, ' + state, [Layer(timber.side_gate(state == 'open'), 'house')], lambda x, y: 'earth' if (x, y) in pass_ else 'lawn', on=0,
                 over=under if state == 'open' else {(1, y) for y in range(3)}, walk=pass_ if state == 'open' else (), note='for a stockade that runs from N to S; the road goes through its rows 3 to 5')
    s.fitted('low gate, shut', [Layer(timber.low_gate(), 'house')], street, on=0)
    s.fitted('low gate, open', [Layer(timber.low_gate(True), 'house')], street, on=0, walk=way)
    for wide in (4, 3):
        cells = {(x, y): 3 for x in range(wide) for y in range(7)}
        s.fitted('wooden bridge %d wide' % wide, [Layer(timber.bridge(wide), 'house')], lambda x, y: 'lawn' if y in (0, 6) else 'water', walk=cells, high=cells)
    s.fitted('water wheel', [Layer(timber.wheel(), 'house')], lambda x, y: 'water', on=0)
    s.squeeze(5)
    s.thing('haystack', [Layer(timber.haystack(), 'thatch')], 1, on=False)
    for name, c, over in (('red awning with tables', timber.stall('r'), 1), ('hand cart', timber.cart(), 1), ('candy stand', timber.candy_stand(), 1), ('bench', timber.bench(), 0),
                          ('lamp', kit.lamp(), 1), ('barrel', kit.barrel(), 0), ('crate', kit.crate(), 0), ('sacks', kit.sacks(), 0),
                          ('sign', kit.sign(), 0)):
        kit.put(s, name, c, over)
    for name, c, over in (('clothesline', timber.clothesline(), 1), ('scaffold', timber.scaffold(), 2)):
        s.thing(name, [Layer(c, 'kit')], over, on=False)          # these stand on the lawn only: no tiles are spent on showing them elsewhere
    s.squeeze(5)
    s.thing('charm stone', [Layer(timber.charm_stone(), 'rock')], 1, on=False)
    s.fitted('ring marked in the earth', [Layer(timber.ring(), 'kit')], lambda x, y: 'earth', walk={(x, y) for x in range(4) for y in range(4)}, on=0)
    s.squeeze(5)
    return s, 'JUBILIFE VILLAGE'
