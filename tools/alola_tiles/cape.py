"""AlolaCape: Route 13: the motel, the trailers, the pool with its reeds and the gate to the desert. (Routes 15 and 16: headland.py)"""
from alola import doors, general as general_letters
from build import Layer
from canvas import Canvas
from coastroad import machine
from grounds import HOUSE, letter
from joins import calm
from land import GREY, land
from white import AQUA, motel, RED
from wreck import green_pool, reeds, tipper, trailer, WRECK, WRECKS


def desert_gate():
    """the way into the desert: two heavy posts bound with rope, a bar of old wood between their heads and a board bleached by the sun; four wide and two high (WRECKS)"""
    c = Canvas(64, 32, WRECKS)
    for x in (4, 50):
        c.box(x, 4, x + 9, 31, 'K', 'R').v_line(x + 1, 5, 30, 't').v_line(x + 2, 5, 30, 't').v_line(x + 8, 5, 30, 'T')
        for y in (12, 14, 24, 26):
            c.h_line(x + 1, x + 8, y, 'a').h_line(x + 1, x + 8, y + 1, 'T')
        c.box(x - 2, 2, x + 11, 5, 'K', 't').h_line(x - 3, x + 12, 31, 'K')
    c.box(0, 5, 63, 10, 'K', 't').h_line(1, 62, 6, 'y').h_line(1, 62, 9, 'R')
    for x in (12, 27, 41):
        c.dot(x, 7, 'T').dot(x + 1, 8, 'T')
    c.box(20, 8, 43, 15, 'K', 'a').h_line(21, 42, 9, '*').h_line(21, 42, 14, 'b')
    for x, y in ((24, 13), (25, 12), (26, 11), (27, 11), (28, 12), (29, 13), (32, 13), (33, 12), (34, 11), (35, 11), (36, 12), (37, 13), (38, 13)):     # two dunes burned into it
        c.dot(x, y, 'R')
    return c.dot(40, 11, 'R').dot(23, 11, 'R')


def make(general):
    s = land('Cape', general, GREY, {'red': RED, 'aqua': AQUA, 'wreck': WRECK}, flowers='')
    a = s.letters
    a['P'] = letter(s, 'a green pool', 'wreck', WRECKS, green_pool, 0x10, level=1, solid=False)
    both = ('lawn', 'dirt')
    a['8'] = {**general_letters()['letters']['C'], 'name': "the island's own rust-red rock"}
    calm(s, '8', 'g3')
    s.know('dirt', a['d']['blob'])
    s.thing('yellow truck', [Layer(tipper(), 'wreck')], 1, grounds=both)
    s.thing('trailer', [Layer(trailer(), 'red')], 1, door=(2, 2), grounds=('lawn', 'dirt', 'sand'))
    s.thing('white caravan', [Layer(trailer('v'), 'aqua')], 1, door=(2, 2))
    s.thing('reeds', [Layer(reeds(), 'g2')], 1, on=True)
    s.thing('vending machine', [Layer(machine(), 'aqua')], 1, on=True)
    s.thing('desert gate', [Layer(desert_gate(), 'wreck')], 1, open_=((1, 1), (2, 1)), on=True)
    doors(s, 'motel', [Layer(motel(), 'red')], [(1, 4), (3, 4), (5, 4), (7, 4)], over=1)
    return s, NOTE


NOTE = ('The road before the desert. Letters: C grey rock, d bare earth, P a pond of still water with reeds on its bank, S / x p T s b ~ w as in all sets of the open land. '
        'What stands on d is named plainly. The desert gate is four wide: its two middle columns are walked through, a road two wide goes between the posts.')
