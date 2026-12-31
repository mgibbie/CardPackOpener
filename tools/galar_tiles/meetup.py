"""GalarMeetup: the MEETUP SPOT, flags and packed earth before the station of the Wild Area; third set of the wish downs."""
from build import Layer
from canvas import Canvas
from galar import country, Galar, hoenn, slabs
from galar_camp import camp, CAMP_COLOURS, flag
from galar_houses import chimney, gable, HOUSES, pantiles, plaster, put, roof, SASH, timber, wall, flowers
from galar_rail import bench, rails, buffer_stop, signal
from galar_shops import clock
from galar_things import notice_board, props

TIMBER = '3c3040 e8a884 cc7454 a45044 743c3c fcf4e0 ecdcc0 ccb698 a08a74 c4e8f0 80b4d0 8c6448 5c4038 ffffff 3c6ca4'.split()
BANKS_ = {'house': TIMBER, 'camp': CAMP_COLOURS}


def timbered_station():
    """seven wide and six high: plaster and dark beams under red tiles, a clock in the broad gable, blue doors under a porch on posts"""
    c = Canvas(112, 96)
    y = roof(c, 0, 13, 111, 46, pantiles)
    wall(c, 2, y, 109, 95, plaster, quoins=False)
    timber(c, 3, y + 1, 108, 95, [3, 21, 37, 72, 88, 106])
    for x in (9, 89):
        chimney(c, x, 4, 24, plaster)
    c.box(2, 88, 109, 95, 'K', 'W').h_line(3, 108, 89, 'w').h_line(3, 108, 94, 'V')
    for x in range(10, 108, 8):
        c.v_line(x, 89, 94, 'v')
    gable(c, 55.5, 0, 27, 62, plaster, 1, 'rRq')
    c.v_line(28, 28, 62, 'K').v_line(83, 28, 62, 'K')
    c.h_line(34, 77, 38, 'T').h_line(34, 77, 39, 't').h_line(34, 77, 40, 'T')
    for x in (35, 45, 64, 74):
        c.v_line(x, 41, 58, 'T').v_line(x + 1, 41, 58, 't').v_line(x + 2, 41, 58, 'T')
    clock(c, 55.5, 25.5, 9.6)
    c.art(48, 42, SASH)
    c.box(27, 60, 84, 67, 'K', 'R').h_line(28, 83, 61, 'r').h_line(28, 83, 65, 'q').h_line(28, 83, 66, 'Q')       # the porch
    for x in range(34, 84, 8):
        c.v_line(x, 62, 65, 'q')
    c.rect(32, 68, 79, 87, 'v').h_line(32, 79, 68, 'V').h_line(32, 79, 69, 'V')
    c.box(40, 70, 71, 95, 'K', 't')
    for x in (43, 56):
        c.box(x, 72, x + 12, 95, 'K', 'e').box(x + 2, 75, x + 10, 84, 'K', 'g').v_line(x + 6, 76, 83, '*').h_line(x + 3, x + 9, 79, '*').rect(x + 7, 80, x + 9, 83, 'G').box(x + 2, 87, x + 10, 92, 'K', 'e')
    c.dot(53, 88, '*').dot(58, 88, '*')
    for x in (29, 79):
        c.box(x, 67, x + 3, 95, 'K', 't')
    c.art(8, 64, SASH).art(88, 64, SASH)
    return c, flowers(112, 96, [(8, 80), (88, 80)])


def make(general):
    s = Galar('gTileset_GalarMeetup', BANKS_, general, shared=('leaf', 'rock', 'way', 'wall', 'town'))
    country(s, water=False, rocks=False, conifers=False)
    slabs(s)
    rails(s)
    put(s, 'station house', timbered_station(), 'house', (3, 5))
    camp(s, ('tent', 'camp fire'))
    ground = ('lawn', 'lane')
    for name, cloth in (('red flag', 'rRq'), ('yellow flag', 'yYi')):
        s.thing(name, [Layer(flag(cloth), 'town')], over=3, grounds=ground, on=True)
    s.thing('bench', [Layer(bench(), 'town')], over=0, grounds=ground, on=True)
    s.thing('buffer stop', [Layer(buffer_stop(), 'town')], over=0, on=True)
    s.thing('signal', [Layer(signal(), 'town')], over=2, on=True)
    props(s, ('phone box', 'notice board', 'signpost', 'round bush'), grounds=ground)
    hoenn(s, 'h=<>v', ('small rock', 'boulder', 'wooden sign'))
    return s, 'The MEETUP SPOT with the station of the Wild Area.'
