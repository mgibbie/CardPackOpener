"""WYNDON's brick, spires, bridges and glass: what the great city and the wall that is seen from ROUTE 10 share. No set of its own."""
import math

import numpy as np

from build import Layer
from canvas import Canvas, HOUSE
from galar import TOWN, way
from galar_houses import brickwork, chimney, DOOR, flowers, gable, HOUSES, plaster, POTS, roof, SASH, slates, wall
from galar_shops import ARCH, clock
from grounds import depth, E, letter, N, S, W

BRICK = HOUSES['brick']
SEE = {'brick': BRICK}


# ---- the city wall ------------------------------------------------------------------------------------------------------------------------

def wall_front(x, y, near):
    """`B` the brick front of the city wall: a coping of pale stone with small teeth, piers every other tile, a stone foot"""
    if not near & N and y < 9:
        if y < 5:
            return 'V' if x % 8 in (0, 7) else 'K' if y == 0 or x % 8 in (1, 6) else 't' if y < 4 else 'T'
        return 'K' if y in (5, 8) else 't' if y == 6 else 'T'
    for open_, k in ((not near & W, x), (not near & E, 15 - x)):
        if open_ and k < 5:
            return 'K' if k in (0, 4) else 't' if (y // 4) % 2 and k < 3 or k < 2 else 'T' if y % 4 == 3 else 't'
    if not near & S and y > 11:
        return 'K' if y == 15 else 'T' if y == 14 or x % 8 == 7 else 't' if y > 12 else 'V'
    return brickwork(x, y)


def wall_top(x, y, near):
    """`b` the same wall from above: a path between two copings"""
    d, side = depth(x, y, near)
    if d < 5:
        k = (x if side in ('n', 's') else y) % 8
        return 'K' if d in (0, 4) else 'T' if len(side) == 1 and k == 7 or d == 3 else 't'
    row, ry = divmod(y, 8)
    rx = (x + row % 2 * 4) % 8
    if d == 5 and side in ('n', 'w', 'nw'):
        return 'R'
    return 'R' if ry == 7 or rx == 7 else 't' if ry == 0 and rx < 5 or rx == 0 and ry < 4 else 'T'      # worn slabs, paler than any brick


def wall_letters(s, bank='brick'):
    s.letters['B'] = letter(s, 'the front of the city wall, two rows or more', bank, HOUSE, wall_front, ground=None, solid=True)
    s.letters['b'] = letter(s, 'the top of the city wall, from above', bank, HOUSE, wall_top, ground=None, solid=True)
    s.know('wall', s.letters['B']['blob'])
    s.know('wall top', s.letters['b']['blob'])


def pointed(c, x0, x1, top, y1, trim='tT', dark='K', ring=5):
    """a pointed arch ringed with pale stones; `dark` fills it, 0 leaves it open"""
    half, cx = (x1 - x0 + 1) / 2, (x0 + x1) / 2
    for y in range(top - ring - 2, y1 + 1):
        for x in range(x0 - ring - 1, x1 + ring + 2):
            u = abs(x - cx)
            spring = top + int(half * 1.5)
            r = half * 1.62                                       # each side of the arch: a circle about a point beyond the middle
            d = math.hypot(u + r - half, y - spring) - r if y < spring else u - half
            if d < 0:
                c.dot(x, y, dark)
            elif d <= ring:
                c.dot(x, y, 'K' if d < 1 or d > ring - 1 else trim[1] if (y % 8 == 7 if y >= spring else (y + int(u)) % 6 == 0) or d > ring - 2 else trim[0])
    return c


def spire(c, cx, y0, half, y1, cover=slates):
    """a steep pointed roof on a square tower, lit from the left, a gilt knob on it"""
    for y in range(y0, y1 + 1):
        r = 1 + (half - 1) * ((y - y0) / (y1 - y0)) ** 1.15
        for x in range(int(cx - half - 1), int(cx + half + 2)):
            u = x - cx
            if abs(u) <= r:
                c.dot(x, y, 'K' if abs(u) > r - 1 else 'r' if u < -r * .45 and y % 5 else 'Q' if u > r * .55 else 'q' if y % 5 == 4 or u > r * .2 else 'R')
    c.h_line(int(cx - half - 1), int(cx + half + 1), y1, 'K')
    c.rect(int(cx - .5), y0 - 4, int(cx + .5), y0 + 1, 'K')
    return c.box(int(cx - 1.5), y0 - 6, int(cx + 1.5), y0 - 3, 'K', 'e')


def turret(c, x0, x1, y0, y1, tip, window=None):
    """a slim square tower of brick with stone edges and a spire"""
    wall(c, x0, y0, x1, y1, brickwork, 'tT')
    c.box(x0 - 2, y0 - 3, x1 + 2, y0, 'K', 't').h_line(x0 - 1, x1 + 1, y0 - 1, 'T')
    spire(c, (x0 + x1) / 2, tip, (x1 - x0) / 2 + 2.5, y0 - 3)
    if window:
        pointed(c, int((x0 + x1) / 2) - 2, int((x0 + x1) / 2) + 3, window, window + 15, ring=2)
        c.rect(int((x0 + x1) / 2) - 1, window + 4, int((x0 + x1) / 2) + 2, window + 13, 'g')
        c.v_line(int((x0 + x1) / 2), window + 2, window + 14, 'K').h_line(int((x0 + x1) / 2) - 1, int((x0 + x1) / 2) + 2, window + 9, 'K')
    return c


def city_gate(snow=False):
    """the gate of WYNDON, ten wide and nine high: two turrets, a wide pointed arch between them, a clock over it. Its middle four
    columns are walked through"""
    c, m = Canvas(160, 144), 159
    wall(c, 36, 46, 123, 143, brickwork)
    for x in range(36, 124):                                     # stepped gable over the arch
        top = 46 - 7 * max(0, 5 - int(abs(x - 79.5)) // 8)
        for y in range(top, 47):
            c.dot(x, y, 'K' if y == top else 't' if y < top + 3 else 'T' if y == top + 3 else brickwork(x, y))
    clock(c, 79.5, 33.5, 11.5)
    c.box(36, 56, 123, 61, 'K', 't').h_line(37, 122, 60, 'T')
    pointed(c, 48, 111, 66, 143, dark=0, ring=7)
    for x0 in (4, 124):
        turret(c, x0, x0 + 31, 60, 143, 8, 74)
        c.box(x0 - 2, 104, x0 + 33, 108, 'K', 't').h_line(x0 - 1, x0 + 32, 107, 'T')
        c.box(x0 - 2, 135, x0 + 33, 143, 'K', 't').h_line(x0 - 1, x0 + 32, 141, 'T').h_line(x0 - 1, x0 + 32, 142, 'T')
    if snow:
        from galar_snow import snow_on
        roofs = c.copy()
        snow_on(c, 4, '*', 'g', drip=1)
        c.px[60:] = roofs.px[60:]
        for x0 in (2, 122):
            c.rect(x0 + 1, 57, x0 + 34, 58, '*')
    return c


def put_gate(s, name='city gate', snow=False, road='slabs'):
    """the gate on its walls: rows 0 to 4 lie on the wall's top `b`, rows 5 to 8 on its front `B`; the road goes on under the arch and,
    below the gable, off the map"""
    from galar_castle import set_in
    way_ = {(x, y) for x in range(3, 7) for y in range(9)}
    return set_in(s, name, [Layer(city_gate(snow), 'brick')], lambda x, y: road if 2 < x < 7 else 'wall top' if y < 5 else 'wall',
                  over={k for k in way_ if k[1] < 4}, open_=way_, note='walk its middle four columns')
