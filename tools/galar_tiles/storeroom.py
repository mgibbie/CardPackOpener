"""GalarStoreroom: the store room behind SPIKEMUTH's shops: the arcade's concrete and plaster, a roller shutter, a neon tube and its light on
the floor, crates of posters, the band's loudspeakers."""
from build import Layer, Set
from canvas import Canvas
from galar_arcade import amplifier, bags, concrete, crates, drain_pipe, F, machine, mat, microphone, N, neon, pool, poster, roof, S as BOX, SEE, shutter, TUBE, wall
from galar_caves import lay
from galar_fit import fitted
from grounds import letter


def roller():
    """the shutter the crates came in by, from inside: four wide and four high, its chain, one low lamp over it"""
    c = Canvas(64, 64, N)
    c.box(3, 13, 60, 63, 'K', 'v').v_line(4, 14, 62, 'w').v_line(59, 14, 62, 'u').h_line(4, 59, 14, 'w')
    c.box(5, 16, 58, 24, 'K', 't').h_line(6, 57, 17, 's').h_line(6, 57, 18, 'S').h_line(6, 57, 23, 'u')
    shutter(c, 9, 27, 54, 62)
    for x in range(10, 54):
        for y in (59, 60, 61):
            c.dot(x, y, 'p' if (x + y) % 12 < 6 else 'K')
    for y in range(24, 50, 2):
        c.dot(57, y, 'S').dot(57, y + 1, 'K')
    return c


def tube(colour):
    """one long neon tube on two clips: three wide and one high, on the wall's second row"""
    c = Canvas(48, 16, N)
    neon(c, [[(6, 7), (41, 7)]], *TUBE[colour])
    for x in (10, 36):
        c.box(x, 3, x + 2, 11, 'K', 's')
    return c


def stack():
    """two loudspeakers on each other, two wide and three high"""
    return amplifier(Canvas(32, 48, BOX), 1, 0)


def low_stack():
    """one loudspeaker with its lead coiled before it: two wide, two high"""
    c = amplifier(Canvas(32, 32, BOX), 1, 2, 1)
    for x, y in ((6, 28), (7, 27), (8, 27), (9, 27), (10, 28), (9, 29), (8, 29), (7, 29), (11, 28), (12, 28), (13, 27), (14, 26)):
        c.dot(x, y, 'K').dot(x, y + 1, 'K')
    return c


def sheets_on_floor():
    """posters that slid off the pile: two wide and one high, walked over"""
    c = Canvas(32, 16, BOX)
    for x, y, k in ((2, 5, 'p'), (13, 2, '*'), (19, 7, 'g')):
        c.box(x, y, x + 9, y + 7, 'K', k).h_line(x + 2, x + 7, y + 2, 'c').h_line(x + 2, x + 5, y + 4, 'c')
    return c


def make(general):
    s = Set('gTileset_GalarStoreroom', {**SEE, 'green': SEE['street'][:6] + SEE['street'][9:12] + SEE['street'][9:]}, general)
    a = s.letters
    a['.'] = {'name': 'concrete', 'fill': [s.ground_tile([Layer(Canvas(16, 16, F).fill(lambda x, y: True, concrete(k)), 'street')], 0, None) for k in (0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 2, 0, 0, 0)]}
    s.grounds['street'] = s.grounds['lawn'] = s.meta[a['.']['fill'][0] - 512][:4]
    a['W'] = letter(s, 'the wall, four rows high', 'front', N, wall, 0, None, solid=True)
    a['M'] = letter(s, 'the dark round the room', 'front', N, roof, 0, None, solid=True)
    s.table = {'border': [[a['M']['blob'][4]] * 2] * 2}
    s.grounds.update({'top': s.meta[a['W']['blob'][1] - 512][:4], 'mid': s.meta[a['W']['blob'][4] - 512][:4], 'foot': s.meta[a['W']['blob'][7] - 512][:4]})
    rows = ['top', 'mid', 'mid', 'foot']
    for name, c, ground in (('roller shutter', roller(), rows), ('pipe', drain_pipe(), rows), ('pink tube', tube('p'), ['mid']), ('green tube', tube('g'), ['mid']),
                            ('poster, girl', poster(0), ['mid']), ('poster, bolt', poster(1), ['mid']), ('poster, mask', poster(2), ['mid'])):
        lay(s, name, Layer(c, 'front'), ground, 1, on='W', note='on the four rows of the wall' if ground is rows else 'on the second or third row of the wall')
    for name, k in (('pink light', 'street'), ('green light', 'green')):
        s.thing(name, [Layer(pool().mirror(), k)], 0, open_={(x, y) for x in range(5) for y in range(3)}, grounds=('street',), on=True, note='on the floor, right below its tube')
    for name, c, bank, over, walk in (('crates', crates(), 'stage', 1, ()), ('crate', crates(1), 'stage', 0, ()), ('bags', bags(), 'stage', 0, ()), ('loudspeakers', stack(), 'stage', 1, ()), ('low loudspeaker', low_stack(), 'stage', 1, ()),
                                      ('drinks machine', machine(), 'front', 1, ()), ('microphone', microphone(), 'stage', 1, ()), ('fallen posters', sheets_on_floor(), 'stage', 0, {(0, 0), (1, 0)})):
        s.thing(name, [Layer(c, bank)], over, open_=walk, on=True)
    fitted(s, 'mat', [(mat().mirror(), 'street')], lambda x, y: 'street', walk={(0, 0), (1, 0)}, behaviour={(0, 0): 0x65, (1, 0): 0x65}, note='the way out, in the last row')
    s.things['mat'].update({'doors': [[0, 0], [1, 0]], 'elevation': [[0, 0]]})
    s.things = {k: v for k, v in s.things.items() if ' on street' not in k}
    return s, 'The store room of SPIKEMUTH. M the dark round the room, W the wall (exactly four rows), . concrete. The roller shutter, tubes and posters go on the wall, a pool of light below each tube, crates and loudspeakers at the sides.'
