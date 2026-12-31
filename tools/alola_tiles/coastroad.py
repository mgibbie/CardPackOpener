"""AlolaCoastRoad: Route 8: a road for cars on a dark coast, a white rail, the lilac motel, the caravan and the Foundation's trailer."""
from alola import doors
from build import Layer
from canvas import Canvas
from coast import FLOOR, paint
from grounds import fence, letter, paved
from hauoli import asphalt
from homes import pots
from land import land, rock
from marina import QUAY
from plants import plumeria
from school import cone
from seaside import white_rail
from white import AQUA, GLASS, LINE, motel, WALL, WOOD
from wreck import trailer

LILAC = ('%s ece0fc c8b0ec 9c80c8 68508c %s %s %s ffffff 34b0b4' % (LINE, WALL, GLASS, WOOD)).split()
DARK = rock('ccd4d4 a2b0b4 7e8c94 616d79 494f61 353a4d 25293c', 'ecf0f0 b4bcc0 98a2a8 7c868e 60687a')


def machine():
    """a machine that sells drinks, one wide and two high"""
    c = Canvas(16, 32)
    c.box(1, 3, 14, 30, 'K', 'e').rect(2, 4, 13, 5, '*').box(3, 7, 10, 20, 'K', '*')
    for y, row in ((9, 'RGt'), (13, 'eRq'), (17, 'GtR')):
        for k, a in enumerate(row):
            c.rect(4 + k * 2, y, 4 + k * 2, y + 1, a)
        c.h_line(4, 9, y + 2, 'v')
    return c.rect(12, 9, 12, 11, '*').rect(12, 14, 12, 15, 'K').box(4, 23, 10, 27, 'K', 'Q').v_line(13, 6, 29, 'T').h_line(2, 13, 31, 'K')


def make(general):
    s = land('CoastRoad', general, DARK, {'floor': QUAY, 'lilac': LILAC, 'aqua': AQUA}, flowers='')
    a = s.letters
    a['r'] = letter(s, 'a road of asphalt with a pale kerb', 'floor', FLOOR, paved(asphalt, 'ab', 'h'))
    s.know('asphalt', a['r']['blob'])
    s.know('dirt', a['d']['blob'])
    a['='] = fence(s, 'g5', white_rail, 'white rail')
    for name, across in (('road dash across', True), ('road dash along', False)):
        s.thing(name, [Layer(paint(across), 'floor')], 0, open_=((0, 0),), grounds=('asphalt',))
    both = ('lawn', 'dirt')
    doors(s, 'motel', [Layer(motel(), 'lilac')], [(1, 4), (3, 4), (5, 4), (7, 4)], over=1)
    s.thing('white caravan', [Layer(trailer('v'), 'aqua')], 1, door=(2, 2), grounds=both)
    s.thing('trailer of the Foundation', [Layer(trailer('R', True), 'aqua')], 1, door=(2, 2), grounds=both)
    s.thing('road cone', [Layer(cone(), 'aqua')], 0, grounds=('lawn', 'asphalt', 'dirt'), on=True)
    s.thing('vending machine', [Layer(machine(), 'aqua')], 1, on=True)
    s.thing('clay pots', [Layer(pots(), 'hut')], 0)
    s.thing('plumeria', [Layer(plumeria(), 'g2')], 1, on=True)
    return s, NOTE


NOTE = ('The coast road of Route 8. Letters: r asphalt with a pale kerb, = white rail at the edge of the cliff, C dark rock, d grey gravel, S / x p T s b ~ w as in all sets of the open land. '
        '"road dash across" lies along a road from west to east, "road dash along" along one from north to south. The motel has four doors ("doors" of the stamp): each needs its own warp.')
