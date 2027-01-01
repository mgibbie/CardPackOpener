import math

import hisui_plants as plants
import hisui_under as under
from build import Layer
from canvas import Canvas
from hisui import ROCK
from paldea import KIT_COLOURS

FLOOR = 'd8b898 bc9878 a07c60 80604c 604838'
STONE = under.rock(FLOOR, 'd89878 b87058 905040 703c34 542c2c 3c2024', line_='2c1820', hole='1c1018')


def stake():
    """a stake of dark iron driven into the floor, a ring through its head, 1 x 2"""
    c = Canvas(16, 32, ROCK)
    for y in range(9, 28):
        half = 2 if y < 24 else 1
        c.h_line(7 - half, 8 + half, y, 'K').h_line(8 - half, 7 + half, y, 't')
        c.dot(8 - half, y, '*')
    c.box(2, 5, 13, 9, 'K', 's').h_line(3, 12, 6, '*').h_line(3, 12, 8, 'u').box(5, 1, 10, 5, 'K', 't').rect(7, 3, 8, 4, 'K')
    for x in range(1, 15):                                               # the floor is cracked round it
        y = 27 + round(2.2 * math.sin(math.pi * (x - 1) / 13))
        c.dot(x, y, 'K').dot(x, y + 1, 'd')
    return c


def pedestal():
    """a round stone of three steps with a hollow in its top, 3 x 3"""
    c = Canvas(48, 48, ROCK)
    for cy, rx, ry, high in ((33, 23, 9, 5), (26, 18, 7, 5), (18, 12, 5, 8)):
        for y in range(48):
            for x in range(48):
                d = ((x - 23.5) / rx) ** 2 + ((y - cy) / ry) ** 2
                side = abs(x - 23.5) <= rx and cy <= y and ((x - 23.5) / rx) ** 2 + ((y - cy - high) / ry) ** 2 <= 1
                if d <= 1:
                    c.dot(x, y, '*' if d > .8 and y < cy else 's' if (x + 2 * y) % 13 else 't')
                elif side:
                    c.dot(x, y, 't' if x < 14 else 'u' if x < 34 else 'v')
        for x in range(48):                                              # its outline, above and below
            u = 1 - ((x - 23.5) / rx) ** 2
            if u >= 0:
                h = ry * math.sqrt(u)
                c.dot(x, round(cy - h), 'K').dot(x, round(cy + high + h), 'K').dot(x, round(cy + h), 'v')
        for x in (round(23.5 - rx), round(23.5 + rx)):
            c.v_line(x, cy, cy + high, 'K')
    for y in range(14, 22):
        for x in range(15, 33):
            d = ((x - 23.5) / 7) ** 2 + ((y - 17.5) / 2.8) ** 2
            if d <= 1:
                c.dot(x, y, 'x' if d < .7 else 'K')
    return c


def make(general):
    s = under.cave('PaldeaShrine', {'rock': STONE, 'kit': KIT_COLOURS.split(), 'lit': under.lit(FLOOR, 'ffd8a0', .5, .25)}, {}, general)
    under.floors(s)
    under.roof(s)
    under.shelf(s)
    under.walls(s)
    under.ovals(s, 'round light on the pedestal', ((7, 6), (3, 3)))
    under.way_out(s)
    under.mouths(s)
    plants.boulders(s, (0, 1))
    under.needles(s)
    under.rubble(s)
    s.thing('stake in the floor', [Layer(stake(), 'rock')], 1, on=True)
    s.thing('pedestal', [Layer(pedestal(), 'rock')], 1, on=True)
    return s, 'the four shrines of the treasures: a round hollow in red rock, a ring of stakes, an empty pedestal'
