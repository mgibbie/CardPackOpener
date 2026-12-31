"""The viaduct with battlements that marches over ROUTES 5 and 7, in the letters of WALL, and the far country under it, in those of FAR."""
import math

from build import Layer
from canvas import Canvas
from galar import SLABS, WALL, way
from galar_camp import FAR
from galar_caves import far
from galar_fit import fitted
from galar_soft import grain, past
from grounds import depth, E, N, S, W
from gymkit import polygon

RAMP = '*abcd'                                                       # lit edge, stone, stone in shade, joint, deep


def blocks(x, y, shift=0):
    """dressed stone, blocks of 16 by 8; `shift` steps darker"""
    row, q = divmod(y, 8)
    k = (x + row % 2 * 8) % 16
    v = 3 if q == 7 or k == 15 else 0 if q == 0 and k < 14 else 2 if (x + row % 2 * 8) // 16 % 2 and row % 4 == 2 else 1
    return RAMP[min(4, v + shift)]


def merlons(c, x0, x1, y0):
    """battlements: a tooth ten wide, a gap of six, sixteen high; one sees through the gap"""
    for x in range(x0, x1 + 1):
        k = (x - x0) % 16
        tooth = k < 11
        for y in range(y0 + (0 if tooth else 8), y0 + 16):
            v = y - y0
            c.dot(x, y, 'K' if v in (0,) or k in (0, 10) and v < 9 or not tooth and v == 8 else '*' if v < 4 and tooth or not tooth and v < 11 else 'b' if v == 4 and tooth or k == 9 and v < 9 else 'c' if v == 15 else 'a')


def bay():
    """8 x 8, one after the other: battlements, a string course on small corbels, the wall, a round arch four tiles and more wide, at the
    left the pillar, two tiles thick"""
    c = Canvas(128, 128, WALL)
    merlons(c, 0, 127, 0)
    cx, half, spring = 79.5, 40, 76
    for y in range(16, 128):
        for x in range(128):
            u = x - cx
            d = math.hypot(u, y - spring) if y < spring else abs(u)
            if d < half:
                continue
            if d < half + 1:
                k = 'K'
            elif d < half + 9:                                        # the ring of the arch, pale wedges
                turn = int(math.degrees(math.atan2(spring - y, abs(u))) / 11.3) if y < spring else y // 8
                joint = math.degrees(math.atan2(spring - y, abs(u))) % 11.3 < 1.4 if y < spring else y % 8 == 7
                k = 'c' if joint or d > half + 8 else 'a' if turn % 2 else '*'
            else:
                k = blocks(x, y)
            c.dot(x, y, k)
    for y in range(16, 24):                                           # string course and corbels
        for x in range(128):
            c.dot(x, y, 'a' if y < 18 else 'b' if y == 18 else 'K' if y == 19 else ('d' if x % 8 in (0, 7) else 'b' if x % 8 < 6 else 'c') if y < 23 else 'd')
    for y in range(spring - 4, 128):                                  # the pillar: lit at the left, dark at the right
        for x in (*range(0, 40), *range(119, 128)):
            if c.get(x, y) and y > spring + 6:
                c.dot(x, y, 'K' if x in (39, 119) else c.px[y, x])
        for x in range(33, 39):
            c.dot(x, y, 'd' if y % 8 == 7 else 'c') if y > spring + 5 else None
    c.box(-1, spring - 4, 39, spring + 5, 'K', 'a').h_line(0, 38, spring - 3, '*').h_line(0, 38, spring + 4, 'c').rect(34, spring - 2, 38, spring + 4, 'c')
    c.box(119, spring - 4, 128, spring + 5, 'K', 'a').h_line(120, 127, spring - 3, '*').h_line(120, 127, spring + 4, 'c')
    c.box(-1, 116, 39, 127, 'K', 'a').h_line(0, 38, 117, '*').h_line(0, 38, 126, 'c').rect(34, 118, 38, 126, 'c')
    c.box(119, 116, 128, 127, 'K', 'a').h_line(120, 127, 117, '*').h_line(120, 127, 126, 'c')
    for x in (4, 5, 6):                        # moss on the foot
        for v in range((x * 7 % 5) + 2):
            c.dot(x, 117 + v, 'm' if v < 2 else 'M')
    return c


def pier():
    """the last pillar, three wide: a bay's own first columns and what closes it"""
    c = Canvas(48, 128, WALL)
    c.px[:, :40] = bay().px[:, :40]
    c.px[16:73, 32:40] = 0
    for y in range(24, 73):
        for x in range(32, 40):
            c.dot(x, y, 'K' if x == 39 else blocks(x, y, 1 if x > 33 else 0))
    for y in range(16, 24):
        c.px[y, 32:40] = c.px[y, 24:32]
    c.v_line(39, 8, 72, 'K')
    c.px[:, 40:] = 0
    return c


def parapet():
    """the far battlements of the road, two wide and one high, seen from the road's side"""
    c = Canvas(32, 16, WALL)
    merlons(c, 0, 31, 0)
    return c


def crossing():
    """8 x 11, a bay with its road: the far battlements, two rows of the deck, the bay. For a road that goes under"""
    c = Canvas(128, 176, WALL)
    merlons(c, 0, 127, 0)
    for y in range(16, 64):
        for x in range(128):
            c.dot(x, y, {'S': 'a', 's': '*', 't': 'b', 'T': 'c'}.get(SLABS[y % 16][x % 16], 'a') if y > 19 else 'c' if y < 18 else 'b')
    b = bay()
    for y in range(128):
        for x in range(128):
            if b.px[y, x]:
                c.px[y + 48, x] = b.px[y, x]
            elif y > 15:
                c.px[y + 48, x] = 0
    return c


def crossing_pier():
    c = Canvas(48, 176, WALL)
    c.px[:48] = crossing().px[:48, :48]
    p = pier()
    c.px[48:64] = crossing().px[48:64, :48]
    c.px[64:] = p.px[16:]
    c.px[:64, 40:] = 0
    c.v_line(39, 8, 63, 'K')
    return c


def gate():
    """6 x 7: two square towers with battlements, between them the wall with a round arch two tiles wide"""
    c = Canvas(96, 112, WALL)
    for x0, x1, y0 in ((0, 31, 0), (64, 95, 0), (32, 63, 16)):
        for y in range(y0 + 16, 112):
            for x in range(x0, x1 + 1):
                c.dot(x, y, blocks(x, y))
        merlons(c, x0, x1, y0)
        for x in range(x0, x1 + 1):
            for v, k in ((16, 'a'), (17, 'b'), (18, 'K'), (19, 'd')):
                c.dot(x, y0 + v, k)
    for x0 in (0, 64):
        c.v_line(x0, 16, 111, 'K').v_line(x0 + 31, 16, 111, 'K').v_line(x0 + 1, 20, 110, '*')
        for x in range(x0 + 26, x0 + 31):
            for y in range(20, 111):
                c.dot(x, y, 'd' if y % 8 == 7 else 'c')
        c.box(x0 + 11, 40, x0 + 18, 60, 'K', 'x').v_line(x0 + 10, 41, 60, 'd').h_line(x0 + 10, x0 + 19, 61, '*')
        c.box(x0, 100, x0 + 31, 111, 'K', 'a').h_line(x0 + 1, x0 + 30, 101, '*').h_line(x0 + 1, x0 + 30, 110, 'c')
    for y in range(48, 112):
        for x in range(32, 64):
            u = abs(x - 47.5)
            d = math.hypot(u, y - 76) if y < 76 else u
            if d < 14:
                c.px[y, x] = WALL['K'] if y < 66 else 0
            elif d < 21 and y > 52:
                c.dot(x, y, 'K' if d < 15 else 'c' if (y % 8 == 7 if y >= 76 else math.degrees(math.atan2(76 - y, u)) % 18 < 2.5) else '*')
    return c


# ---- the country far below -----------------------------------------------------------------------------------------------------------------

def _tuft(x, y):
    """the crowns of a wood from high above: like moss"""
    x, y = x % 16, y % 16
    for cx, cy, r in ((4, 4, 5), (12, 3, 4.4), (8, 11, 5.2), (0, 12, 4), (16, 12, 4), (12, 19, 4.4), (12, 3, 4), (4, 20, 5)):
        d = math.hypot(x - cx, y - cy)
        if d < r:
            return 'b' if (x - cx) + (y - cy) < -r * .35 else 'B' if d < r - .9 or (x - cx) + (y - cy) < 2 else 'C'
    return 'C'


def _meadow(x, y):
    """far grass: hardly more than one tone, a hint of folds in it"""
    v = math.sin((x + 2 * y) * math.pi / 16) + math.sin((x - y) * math.pi / 8 + 1)
    return 'A' if v + grain(x, y) * 1.2 > 1.35 else 'a'


def crag(x, y):
    """a wall of rock seen from above its rim: broken pillars, lit at the left, a dark crack between; the same every sixteen pixels"""
    x %= 16
    row = (y + 2) // 8 % 2
    x0, w = next((a, b) for a, b in (((0, 5), (5, 6), (11, 5)) if row else ((-3, 6), (3, 5), (8, 5), (13, 6))) if a <= x < a + b)
    q, v = x - x0, (y + 2 + x0 % 3) % 8
    return 'K' if q == w - 1 and v != 6 or v == 7 and q > 1 else 'd' if q < 2 or v == 0 else 'D' if q > 2 or v > 4 else 'd'


def drop(x, y, near):
    """the lawn breaks off as rock, haze lies under it, then the far meadows"""
    d, side = far(x, y, near, 9)
    wave = (0, 0, 1, 1, 1, 0, 0, 0, 1, 1, 2, 2, 1, 1, 0, 0)
    inner = {'nw': N | W, 'ne': N | E, 'sw': S | W, 'se': S | E}.get(side, 99)
    inner = near & inner == inner
    if side == 'n' or side in ('nw', 'ne') and not inner:
        v = d - wave[x] if side == 'n' else d
        return None if v < 0 else 'K' if v < 1 else 'd' if v < 3 else ('H' if y > 13 and grain(x, y) > .3 - (y - 14) * .3 else crag(x, y))
    if d < 20 and side:
        v = d - (wave[y] if side in 'we' else 0)
        if v < 0:
            return None
        if side in ('s', 'sw', 'se'):
            return 'K' if v < 1 else 'a'
        if v < 1:
            return 'K'
        if v < 2:
            return 'd'
        if not past(v, 10, 4, x, y):
            return crag(x, y)
        return 'H' if not past(v, 13, 4, x, y) else 'a'
    return _meadow(x, y)


def far_wood(x, y, near):
    d, side = far(x, y, near, 14)
    lump = (3, 1, 0, 0, 0, 1, 3, 4)[(x if side in ('n', 's') else y) % 8] if d < 90 else 0
    if d < lump:
        return 'a'
    if side in ('s', 'sw', 'se') and d < lump + 2:
        return 'C'
    return _tuft(x, y)


def far_water(x, y, near):
    d, side = far(x, y, near, 15)
    v = d - (2, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 1, 1, 2)[x if side in ('n', 's') else y] if d < 90 else 99
    return 'a' if v < 0 else ('C' if side in ('n', 'nw', 'ne') else 'h') if v < 1 else 'W' if v < 3 and side in ('n', 'nw', 'ne') else 'h' if 5 < x < 10 and y == 4 and v > 20 else 'w'


def fields():
    """3 x 2: a farm far below: fields of odd shapes between hedges, a roof. Letters of FAR; clear all round"""
    c = Canvas(48, 32, FAR)
    for points, k in (([(5, 3), (20, 1), (24, 13), (3, 16)], 's'), ([(23, 2), (42, 5), (44, 17), (27, 13)], 'A'), ([(3, 18), (25, 15), (44, 19), (38, 29), (8, 28)], 's')):
        polygon(c, points, k)
        for (x0, y0), (x1, y1) in zip(points, points[1:] + points[:1]):
            n = max(abs(x1 - x0), abs(y1 - y0))
            for i in range(n):
                if i % 7 != 5:
                    x, y = round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n)
                    c.dot(x, y, 'B').dot(x, y + 1, 'C' if i % 3 else 'B')
    for y in range(32):                                               # furrows
        for x in range(48):
            if c.get(x, y) == FAR['s'] and (x // 3 + y) % 4 == 0:
                c.dot(x, y, 'S')
    return c.rect(33, 9, 38, 11, 'D').h_line(33, 38, 8, 'd').rect(34, 12, 37, 13, 'h')


def den_light():
    """1 x 2: the red light of a den in the WILD AREA, seen from the bridge: a thin beam that fades as it goes up"""
    c = Canvas(16, 32, FAR)
    for y in range(0, 28):
        for x in (7, 8):
            if y > 20 or (y + x) % 2 and (y > 9 or y % 4 < 2):
                c.dot(x, y, 'c')
    c.h_line(6, 9, 28, 'B').h_line(7, 8, 27, 'C')
    return c


def misty(c):
    """a pillar's foot goes down into the haze: the last rows of the picture thin out"""
    c = c.copy()
    for y in range(100, 128):                                         # no plinth: the pillar goes on
        if y > 115:
            c.px[y, :] = c.px[y - 16, :]
        for x in range(c.w):
            if c.px[y, x] and grain(x, y) * 22 > 116 - y:
                c.px[y, x] = 0
    return c


def far_country(s, bank='far'):
    way(s, 'u', 'the drop: far meadows in haze, a rim of rock to the lawn; nobody walks there', drop, bank, FAR, thin=False, joins='UYBb', solid=True)
    s.know('far', s.letters['u']['blob'])
    way(s, 'U', 'far woods, inside `u`', far_wood, bank, FAR, thin=False, solid=True)
    way(s, 'Y', 'far river, inside `u`', far_water, bank, FAR, thin=False, solid=True)
    s.thing('far fields', [Layer(fields(), bank)], over=0, grounds=('far',))
    s.thing("a den's light, far", [Layer(den_light(), bank)], over=0, grounds=('far',))
    return s


def threshold():
    """1 x 1: a course of long pale stones across the road, where slabs (left) and cobbles (right) meet"""
    from galar import COBBLES, WAY
    c = Canvas(16, 16, WAY)
    for y in range(16):
        for x in range(16):
            stone = 4 + (y // 4 % 2) <= x <= 11 - (y // 8 % 2)
            c.dot(x, y, ('t' if x > 9 or y % 8 == 7 else 's' if x < 6 or y % 8 == 0 else 'S') if stone else SLABS[y][x] if x < 8 else COBBLES[y][x])
    return c


def viaducts(s):
    top = {(x, 0) for x in range(8)}
    arch = {(x, y) for x in range(3, 7) for y in range(1, 8)}
    fitted(s, 'viaduct bay', [(bay(), 'wall')], lambda x, y: 'slabs middle' if y == 0 else 'lawn', over=top | arch | {(7, y) for y in range(1, 5)} | {(2, y) for y in range(1, 5)},
           note='on the lawn, bays side by side; its first row closes a road `#`; one walks through the arch, its columns 3 to 6')
    fitted(s, 'viaduct pier', [(pier(), 'wall')], lambda x, y: 'slabs middle' if y == 0 else 'lawn', note='after the last bay')
    under = {(x, y) for x in range(3, 7) for y in range(11)}
    fitted(s, 'viaduct over a road', [(crossing(), 'wall')], lambda x, y: 'lane' if x in (4, 5) else 'lawn', walk={(x, y) for x in (4, 5) for y in range(11)}, over=under | {(x, y) for x in (2, 7) for y in range(4, 8)},
           note='bays side by side; the road, two wide, a lane `d` drawn through in the plan, goes under it from S to N at its columns 4 and 5')
    fitted(s, 'viaduct over the lawn', [(crossing(), 'wall')], lambda x, y: 'lawn', walk={(x, y) for x in (4, 5) for y in range(11)}, over=under | {(x, y) for x in (2, 7) for y in range(4, 8)},
           note='the same bay with lawn under it')
    fitted(s, 'pier of the viaduct over a road', [(crossing_pier(), 'wall')], lambda x, y: 'lawn', note='after its last bay')
    fitted(s, 'viaduct bay over the drop', [(misty(bay()), 'wall')], lambda x, y: 'slabs middle' if y == 0 else 'far', note='the same, its feet in `u`')
    fitted(s, 'viaduct pier over the drop', [(misty(pier()), 'wall')], lambda x, y: 'slabs middle' if y == 0 else 'far', note='after the last bay')
    fitted(s, 'battlements', [(parapet(), 'wall')], lambda x, y: 'far', note='the far side of the road, in the row above it, before `u`')
    fitted(s, 'battlements on lawn', [(parapet(), 'wall')], lambda x, y: 'lawn', note='the same before lawn')
    return s
