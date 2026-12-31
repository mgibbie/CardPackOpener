"""AlolaCrag: grey rock: Ten Carat Hill, Route 10, the peak of Hokulani with its observatory, the bus and its shelter."""
from build import Layer
from canvas import Canvas
from grounds import fence, ROCK
from alola import recolour
from land import GREY, land
from plants import leafy
from wanted import shaking_tree
from white import BLUE, RED
from works import bus, bus_stop, dish, observatory, wire_fence


def pedestal():
    """a block of the same rock, hewn square, with a slab on it: what lies there is seen from afar; one wide and two high"""
    c = Canvas(16, 32, ROCK)
    c.box(1, 25, 14, 31, 'K', 'p').h_line(2, 13, 26, 'a').h_line(2, 13, 30, 'q')
    c.box(3, 12, 12, 26, 'K', 'p').v_line(4, 13, 25, 'a').rect(10, 13, 11, 25, 'q')
    c.h_line(5, 10, 18, 'q').h_line(5, 10, 21, 'q').art(6, 19, ['K  K', ' KK '])
    return c.box(1, 7, 14, 13, 'K', 'a').h_line(2, 13, 8, '*').h_line(2, 13, 12, 'q').h_line(5, 10, 10, 'p')


def wire_board(turned='acdb'):
    """a board let into the lawn, four by four and flat: a steel frame, a red button in every corner, and four panes that turn, each with a
    piece of a wire: a b c d bend it out of the pane to the lower right, lower left, upper right and upper left, - and | run straight"""
    c = Canvas(64, 64)
    c.box(1, 1, 62, 62, 'K', 'v').h_line(2, 61, 2, 'w').v_line(2, 2, 61, 'w').h_line(3, 61, 61, 'V').v_line(61, 3, 61, 'V')
    c.box(5, 5, 58, 58, 'V').box(14, 14, 49, 49, 'K', 'V')
    for x, y in ((3, 3), (47, 3), (3, 47), (47, 47)):
        c.box(x, y, x + 13, y + 13, 'K', 'W').h_line(x + 1, x + 12, y + 1, '*').h_line(x + 1, x + 12, y + 12, 'V')
        c.art(x + 3, y + 3, ['  KKKK  ', ' KeeeeK ', 'Ke**eeeK', 'Ke*eeeeK', 'KeeeeeeK', 'KeeeeeeK', ' KeeeeK ', '  KKKK  '])
    for k, way in enumerate(turned):
        x, y = 16 + 16 * (k % 2), 16 + 16 * (k // 2)
        c.box(x, y, x + 15, y + 15, 'K', 'Q').h_line(x + 1, x + 14, y + 1, 'q').v_line(x + 1, y + 1, y + 14, 'q')
        for i in range(8):
            if way in 'abcd':                                   # half of it across to the side, half of it up or down
                u, v = (x + 15 - i if way in 'ac' else x + i), (y + 15 - i if way in 'ab' else y + i)
                c.dot(u, y + 7, 'g').dot(u, y + 8, 'G').dot(x + 7, v, 'g').dot(x + 8, v, 'G')
            else:
                for j in (i, 15 - i):
                    c.dot(x + j, y + 7, 'g').dot(x + j, y + 8, 'G') if way == '-' else c.dot(x + 7, y + j, 'g').dot(x + 8, y + j, 'G')
        c.box(x + 6, y + 6, x + 9, y + 9, 'g', '*')
    return c


def earth_heap():
    """earth thrown up by something that digs, two by two: a mound of clods, crumbs round its foot"""
    c = Canvas(32, 32)
    c.fill(lambda x, y: ((x - 15.5) / 13.5) ** 2 + ((y - 27) / (19 if y < 27 else 4)) ** 2 <= 1 and not (x < 9 and y < 15),
           lambda x, y: 'w' if (x - 12) * .7 + (y - 14) * 1.1 < -2 else 'W' if (x - 14) * .5 + (y - 18) < 4 else 'v')
    for x, y in ((8, 20), (13, 14), (19, 16), (15, 22), (23, 22), (9, 27), (20, 27), (26, 27)):
        c.h_line(x, x + 2, y + 2, 'V').dot(x + 3, y + 1, 'V').h_line(x, x + 2, y, 'w').dot(x - 1, y + 1, 'V')
    c.outline('K')
    for x, y in ((2, 25), (29, 21), (5, 16), (27, 14), (1, 29)):
        c.rect(x, y, x + 1, y + 1, 'v').dot(x, y, 'w')
    return c


def make(general):
    s = land('Crag', general, GREY, {'blue': BLUE, 'red': RED}, flowers='')
    recolour(s, 'v', {3: 'rock'})
    s.letters['X'] = fence(s, 'red', wire_fence, 'wire fence')
    s.thing('observatory', [Layer(observatory(), 'blue')], 3, door=(3, 6))
    s.thing('dish', [Layer(dish(), 'blue')], 2)
    s.thing('bus stop', [Layer(bus_stop(), 'red')], 1, grounds=('lawn', 'road'))
    s.thing('bus', [Layer(bus(), 'red')], 1, grounds=('lawn', 'road'))
    s.thing('banana plant', [Layer(leafy(), 'g2')], 1, on=True)
    s.thing('pedestal', [Layer(pedestal(), 'rock')], 1, on=True)
    for name, turned in (('wire board', 'acdb'), ('wire board, turned', '-b|c')):
        s.thing(name, [Layer(wire_board(turned), 'blue')], 0, open_=[(x, y) for x in range(4) for y in range(4)], note='walked on: the panes turn when a red button is stepped on')
    s.thing('shaking tree', [Layer(shaking_tree(), 'g2')], 1, on=True, note='something moves in its crown')
    s.thing('heap of earth', [Layer(earth_heap(), 'hut')], 0, on=True)
    for name in ('boulder on sand', 'waterfall'):      # no map here wants them, and the set is full
        s.things.pop(name)
    for c in '~b/':
        del s.letters[c]
    return s, NOTE


NOTE = ('Country of grey rock. Letters: C grey rock, S stairs in it, d grey gravel path, X wire fence, x wooden fence, p boardwalk, T island trees, s w as everywhere. '
        'The bus stands with its foot on the road, the bus stop on the row of lawn above the road. "pedestal" 1x2: a hewn block for one thing to lie on, on rock or lawn.')
