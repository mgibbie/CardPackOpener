"""GalarSpikemuth: the street under a roof, by night: SPIKEMUTH and its store room. OUTER SPIKEMUTH, in the open: outerspike.py."""
from build import Layer, Set
from canvas import Canvas
from galar import colours
from galar_arcade import (bags, big_shutter, cage, center, concrete, crates, drain_pipe, F, half_open, home_door, loose_sheet, machine, mat, microphone, N, night, pool, poster, roof, SEE,
                          shop, stage, stall, STREET, wall, wires)
from galar_caves import lay
from galar_fit import fitted
from grounds import fence, letter

TOWN = night(colours('town'), keep=(6, 9, 10, 11))

GREENER = STREET[:6] + STREET[9:12] + STREET[9:]        # the street again, its pink turned to green: one drawing for both lights


def make(general):
    s = Set('gTileset_GalarSpikemuth', {**SEE, 'town': TOWN, 'green': GREENER}, general)
    a = s.letters
    a['.'] = {'name': 'damp concrete', 'fill': [s.ground_tile([Layer(Canvas(16, 16, F).fill(lambda x, y: True, concrete(k)), 'street')], 0, None) for k in (0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 2, 0, 0, 0)]}
    s.grounds['street'] = s.grounds['lawn'] = s.meta[a['.']['fill'][0] - 512][:4]
    a['W'] = letter(s, "the shops' wall, four rows high", 'front', N, wall, 0, None, solid=True)
    a['M'] = letter(s, 'the roof from above, north and south of the street', 'front', N, roof, 0, None, solid=True)
    a['F'] = fence(s, 'stage', cage, 'wire mesh between iron posts', 'street')
    s.table = {'border': [[a['M']['blob'][4]] * 2] * 2}
    s.grounds.update({'top': s.meta[a['W']['blob'][1] - 512][:4], 'mid': s.meta[a['W']['blob'][4] - 512][:4], 'foot': s.meta[a['W']['blob'][7] - 512][:4], 'roof': s.meta[a['M']['blob'][7] - 512][:4]})
    rows, at = ['top', 'mid', 'mid', 'foot'], 'its four rows on the four of the wall `W`'

    def front(name, c, solid=1, warp=None, doors=None, note=at, ground=rows, bank='front'):
        t = lay(s, name, Layer(c, bank), ground, solid, on='W', warp=warp, note=note)
        if doors:
            t['door'] = list(doors)
            i = t['ids'][doors[1]][doors[0]]
            s.attr[i - 512] = s.attr[i - 512] & ~0xFF | 0x69
        return t
    for name, sign, tag in (('shop, guitar', 'guitar', 'crown'), ('shop, star', 'star', 'bolt')):
        front(name, shop(sign, tag))
    front('shop, dead', shop('moon', None, True))
    front('shop, half open', half_open())
    front('great shutter, shut', big_shutter().mirror())
    front('great shutter, open', big_shutter(True).mirror(), [[1] * 5] * 3 + [[1, 0, 0, 0, 1]], [2, 3])
    front('home', home_door(), doors=(1, 3))
    front('store room door', home_door('p'), doors=(1, 3))
    front('loose sheet', loose_sheet(), [[1, 1]] * 3 + [[0, 0]], [0, 3], note=at + '; the hidden way, both columns of its foot')
    for k, name in enumerate(('poster, girl', 'poster, bolt', 'poster, mask')):
        front(name, poster(k), note='on the second or third row of the wall', ground=['mid'])
    front('pipe', drain_pipe())
    front('CENTER', center(), doors=(2, 4), ground=['roof'] + rows, bank='town', note='its first row on the roof, the other four on the wall')
    boards = [[1] * 11] * 4 + [[1, 1, 1] + [0] * 5 + [1, 1, 1]] + [[0] * 11] + [[1] * 4 + [0] * 3 + [1] * 4]
    front('stage', stage().mirror(), boards, ground=rows + ['street'] * 3, bank='stage', note='its first four rows on the wall; walked on: its boards and the three steps in the middle')
    for name, k in (('pink light', 'street'), ('green light', 'green')):
        s.thing(name, [Layer(pool().mirror(), k)], 0, open_={(x, y) for x in range(5) for y in range(3)}, grounds=('street',), on=True, note='neon on the wet floor, right below its sign')
    s.things = {k: v for k, v in s.things.items() if ' on street' not in k}
    for name, c, bank, over in (('stall', stall(), 'town', 1), ('crates', crates(), 'stage', 1), ('crate', crates(1), 'stage', 0), ('bags', bags(), 'stage', 0), ('drinks machine', machine(), 'front', 1), ('microphone', microphone(), 'stage', 1)):
        s.thing(name, [Layer(c, bank)], over, on=True)
    s.thing('drain', [Layer(Canvas(16, 16, F).fill(lambda x, y: True, concrete(3)), 'street')], 0, open_={(0, 0)}, on=True)
    fitted(s, 'mat', [(mat().mirror(), 'street')], lambda x, y: 'street', walk={(0, 0), (1, 0)}, behaviour={(0, 0): 0x65, (1, 0): 0x65}, note='the way out of a room, in its last row')
    s.things['mat'].update({'doors': [[0, 0], [1, 0]], 'elevation': [[0, 0]]})
    s.thing('lamps on a wire', [Layer(wires().mirror(), 'front')], 2)
    return s, 'SPIKEMUTH. From N to S: M the roof, W the wall (exactly four rows), . the street, M. Shops, doors and posters go on the wall, a pool of light right below every sign that is lit.'
