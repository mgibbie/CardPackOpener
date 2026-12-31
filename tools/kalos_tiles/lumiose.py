"""KalosLumiose: the big city. Terraces that stand wall to wall, five obelisks, the hotel, the red cafe. Its landmarks are in landmarks.py."""
import math

from build import Layer, Set
from canvas import Canvas, HOUSE
from city_houses import (corner_house, gate_house, hotel, obelisk, OBELISK_COLOURS, red_cafe, terrace)
from grounds import fence, GOLD, LEAF
from houses import CUP, HAT
from small_things import cab, canal_mouth
from street import FLOWER_COLOURS
from town import BLUE, GLASS, GROUND_COLOURS, INK, ON, pavings, props, water, WOOD

RED = ('%s ffb494 e67362 bd4152 833141 ffd5b4 ee9c83 d5736a 9c414a %s %s ffffff cd3139' % (INK, GLASS, WOOD)).split()
CREAM_GROUND = [{'f6dcb4': 'f2e6c6', 'e6c59c': 'dccda4', 'c59c7b': 'ae9c7b', 'ffeed5': 'fff8e4'}.get(c, c) for c in GROUND_COLOURS]     # paler slabs than Aquacorde's
NIGHT = '312941 a4a4cd 73739c 52527b 393962 8b839c 625a7b 4a4162 393152 ffeea4 e6b44a cd9c4a 8b5a39 fff6cd bd8b39'.split()


def plane_tree():
    """a town tree with a round crown on a bare trunk, two wide and three high"""
    c = Canvas(32, 48, LEAF)
    c.rect(13, 30, 18, 45, 'b').v_line(12, 28, 44, 'K').v_line(19, 28, 44, 'K').rect(13, 30, 14, 45, 'o').rect(17, 34, 18, 44, 'e')
    c.box(6, 43, 25, 47, 'K', 'e').h_line(7, 24, 44, 'b').rect(13, 42, 18, 45, 'b').v_line(12, 42, 45, 'K').v_line(19, 42, 45, 'K').rect(13, 42, 14, 45, 'o')
    lumps = [(15.5, 9, 9), (8, 15, 7.6), (23, 15, 7.6), (10, 24, 7.6), (21.5, 24, 7.6), (15.5, 18, 10)]
    for y in range(36):
        for x in range(32):
            best = None
            for a, b, r in lumps:
                d = math.hypot(x - a, y - b)
                if d <= r:
                    f = (x - a) / r * .4 + (y - b) / r * .9
                    best = f if best is None or f < best else best
            if best is not None:
                s = (x * 7 + y * 13 + x * y) % 11
                f = best + (y - 17) / 40 + (-.25 if s in (0, 4) else .25 if s in (2, 7) else 0)
                c.dot(x, y, 'l' if f < -.55 else 'L' if f < .1 else 'd')
    inside = c.px > 0
    crown = Canvas(32, 48, LEAF)
    crown.px[:36] = c.px[:36]
    for y in range(36):
        for x in range(32):
            if not inside[y, x]:
                continue
            if any(not (0 <= x + a < 32 and 0 <= y + b < 48) or not inside[y + b, x + a] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                c.dot(x, y, 'D')
    return c


def railing(near):
    """iron rails on short posts"""
    c = Canvas(16, 16, GOLD)
    n, e, s, w = near & 1, near & 2, near & 4, near & 8
    if e or w or not (n or s):
        a, b = 0 if w else 7, 15 if e else 8
        c.h_line(a, b, 4, 'N').h_line(a, b, 5, 'd').h_line(a, b, 6, 'N').h_line(a, b, 13, 'N')
        for x in range(a, b + 1):
            if x % 4 == 3:
                c.v_line(x, 6, 14, 'N')
    if n or s:
        a, b = 0 if n else 4, 15 if s else 13
        c.v_line(7, a, b, 'N').v_line(8, a, b, 'd').v_line(9, a, b, 'N')
    if not (n and s) and not (e and w) or (n or s) and (e or w):
        c.box(6, 1, 9, 15, 'N', 'd').rect(6, 1, 9, 3, 'y').h_line(6, 9, 1, 'N').h_line(6, 9, 4, 'N').v_line(6, 1, 4, 'N').v_line(9, 1, 4, 'N')
    return c


def shutter():
    """one breadth of a roller shutter let down over a street: the box it rolls into, slats of blue steel, a bar on the ground; repeats sideways"""
    c = Canvas(16, 32, HOUSE)
    c.rect(0, 0, 15, 8, 'v').h_line(0, 15, 0, 'K').rect(0, 1, 15, 2, 'w').h_line(0, 15, 7, 'V').h_line(0, 15, 8, 'K')
    for y in range(9, 28):
        c.h_line(0, 15, y, 'rRqQ'[(y - 9) % 4])
    c.h_line(0, 15, 9, 'Q').rect(0, 28, 15, 30, 'R').h_line(0, 15, 28, 'K').h_line(0, 15, 29, 'r').h_line(0, 15, 31, 'K')
    return c.v_line(0, 1, 7, 'V')


def streets(s, *which):
    """what both of the city's sets have: pavings, water, rails, terraces, trees; returns the function that sets a building"""
    pavings(s, *which)
    s.letters['#']['name'] = 'cream slabs'
    water(s)
    s.letters['='] = fence(s, 'g5', railing, 'iron railing', 'paving')

    def house(name, c, bank, door):
        s.thing(name, [Layer(c, bank)], 1, door=door, grounds=('paving',))
    house('terrace house', terrace(6, 'door'), 'cream', (3, 8))
    house('terrace shop', terrace(6, 'shop', sign=HAT, stripes='R*'), 'cream', (4, 8))
    house('terrace cafe', terrace(6, 'cafe', sign=CUP), 'cream', (3, 8))
    s.thing('plane tree', [Layer(plane_tree(), 'g2')], 2, grounds=which, on=True)
    props(s, which, ('street lamp', 'parasol table', 'bench', 'flower tub', 'planter pink'))
    return house


def make(general):
    s = Set('gTileset_KalosLumiose', {'cream': BLUE, 'red': RED, 'night': NIGHT, 'ground': CREAM_GROUND, 'flower': FLOWER_COLOURS, 'obelisk': OBELISK_COLOURS}, general)
    house = streets(s, 'paving', 'cobbles', 'brick')
    house('corner house', corner_house(), 'cream', (2, 8))
    house('gate house', gate_house(), 'cream', (2, 3))
    house('red cafe', red_cafe(), 'red', (2, 4))
    house('hotel', hotel(), 'night', (4, 11))
    for gem in ('green', 'blue', 'magenta', 'red', 'yellow'):
        s.thing('obelisk ' + gem, [Layer(obelisk(gem), 'obelisk')], 3, grounds=('brick',))
    s.thing('cab', [Layer(cab(), 'cream')], 1, grounds=('paving', 'cobbles'))
    s.grounds['water'] = s.meta[s.letters['c']['blob'][4] - 512][:4]
    for end, east in (('west', False), ('east', True)):
        s.thing('canal mouth ' + end, [Layer(canal_mouth(east), 'g0')], 0, grounds=('water',))
    s.thing('shutter', [Layer(shutter(), 'cream')], 0, grounds=('paving',))      # last, so that no other number moves
    return s, ('Lumiose, its streets: terraces of cream stone (they stand side by side, wall to wall), corner house, red cafe, hotel, gate house, five obelisks, '
               'plane trees; cream slabs (#), grey setts (r), brick (q), canal (c), iron railing (=). Houses stand on the slabs, the obelisks on brick; '
               'a cab ("cab" on the slabs, "cab on cobbles"); a canal ends under a street with "canal mouth east" or "canal mouth west" on its two middle rows; '
               'a street without light is shut by a row of "shutter"; the small things on the slabs by their plain name, or "x on cobbles", "x on brick". The tower, station and museum are in KalosLandmarks.')
