"""What the coast has: a pier of planks gone grey, a fishing boat, a hut of boards, nets, driftwood, dunes, the great smooth stones of the flats, a clear
pool with a rim of pebbles. Drawn with the letters of a house (hisui_houses.HOUSE), for a bank in the colours DRIFT, or in the banks all lands have."""
import math

from build import Layer
from canvas import Canvas
from grounds import E, N, S, W
import hisui_plants as plants
from hisui import LEAF, ROCK, SAND, around, cliff, country, dune, general_water, grass, ground, ledges, meet, plain_words, rim, sea, stairs, tile
from hisui_houses import HOUSE, flare, wall
from hisui_plants import boulder, shade, tufts

# the roof's four are planks that salt has bleached; plaster is sailcloth here, the paper window rope and new wood, the cloth a red paint
DRIFT = '34323a dcd8ce b8b4ac 94908c 6c6a6c f4ecdc d8ccb4 a89c88 a07850 74543a 4a362c f0d89c c49c5c b8483c 8c8a8c'.split()


# ---- the pier: a letter, as long and as broad as one likes ---------------------------------------------------------------------------------

def pier(x, y, near):
    """Planks across the way, a beam at the far side, at the near one a beam and the heads of the piles that go down into the water; over sand the same"""
    north, east, south, west = (bool(near & b) for b in (N, E, S, W))
    if not south and y > 9:
        if y == 10:
            return 'K'
        if y < 13:
            return 'q' if y == 11 else 'Q'
        if y == 13:
            return 'K'
        return {2: 'K', 3: 'q', 4: 'Q', 5: 'K'}.get(x % 8) if x % 16 < 8 else None
    if not north and y < 4:
        if x % 16 in (9, 10, 11, 12, 13, 14):                          # a pile's round head
            return ('.KKKK.', 'KrRRqK', 'KRRqqK', 'KKKKKK')[y][x % 16 - 9] if y or 9 < x % 16 < 14 else None
        return None if y < 1 else 'K' if y == 1 else 'R' if y == 2 else 'Q'
    if not west and x < 2 or not east and x > 13:
        return 'K' if x in (0, 15) else 'q'
    k, n = x % 8, x // 8
    if k == 7:
        return 'Q'
    if y == (12 if south else 8) and k in (1, 5) or y == (4 if north else 5) and k in (1, 5):
        return 'Q'                                                     # nails
    if k == 0:
        return 'r'
    return 'q' if (n, y, k) in GRAIN else 'R'


GRAIN = {(0, y, 3) for y in (1, 2, 3, 9, 10)} | {(0, y, 4) for y in (6, 7, 11, 12, 13)} | {(1, y, 2) for y in (4, 5, 6, 14, 15)} | {(1, y, 5) for y in (0, 1, 9, 10, 11)}


def put_pier(s, c='=', wet=('w', '~'), land=('b',), bank='house'):
    """`c` over the open sea; its own tiles over the other waters and where it lies on the land"""
    draw = lambda low, b=0: around(lambda near: s.cell([Layer(tile(near, pier, HOUSE), bank)], 0, 0, low, False, b))
    s.letters[c] = {'name': 'pier of grey planks', **draw(s.grounds['sea']), 'joins': ''}
    del s.letters[c]['inner']                                          # its corners are square: the plain planks do
    del s.letters[c]['thin']
    s.grounds['pier'] = s.meta[s.letters[c]['blob'][4] - 512][:4]
    for o in (*wet[1:], *land):
        s.letters[c].setdefault('against', {})[o] = {'blob': draw(plain_words(s, o))['blob']}
    for o in (*wet, *land):
        s.letters[o]['joins'] = s.letters[o].get('joins', '') + c
    return s


# ---- the boat ------------------------------------------------------------------------------------------------------------------------------

def boat():
    """A fishing boat seen from the side, its sail furled on the yard: 5 x 5, the hull in the two lowest rows"""
    c, top = Canvas(80, 80, HOUSE), lambda x: 50 + round(5 * (1 - ((x - 40) / 36) ** 2)) - (round((x - 60) ** 1.35 / 9) if x > 60 else 0)
    keel = lambda x: 71 if 14 <= x <= 62 else 71 - round((14 - x) * .9) if x < 14 else 71 - round((x - 62) ** 1.4 / 2.6)
    for x in range(4, 78):
        a, b = top(x), keel(x)
        if b <= a:
            continue
        for y in range(a - 5, a):                                      # inside: the far side and the dark
            if 8 < x < 71:
                c.dot(x, y, 'K' if y == a - 5 else 't' if y == a - 4 else 'T' if y == a - 3 else 'u')
        for y in range(a, b + 1):
            d = y - a
            i = 'K' if d == 0 or y == b else 'g' if d == 1 else 'c' if d in (2, 3) else 'K' if d == 4 else 'u' if (y - 57) % 5 == 4 else 't' if (y - 57) % 5 == 0 and x < 60 else 'T'
            c.dot(x, y, i)
        c.dot(x, b, 'K')
    c.v_line(4, top(4), keel(4), 'K').v_line(77, top(77), max(top(77), keel(77)), 'K')
    for x in (21, 56):                                                 # benches
        c.rect(x, 49, x + 6, 53, 'K').rect(x + 1, 50, x + 5, 51, 'G').rect(x + 1, 52, x + 5, 52, 'T')
    c.rect(38, 4, 42, 58, 'K').v_line(39, 5, 57, 'G').v_line(40, 5, 57, 'T').v_line(41, 5, 57, 'u').rect(37, 2, 43, 4, 'K').rect(38, 3, 42, 3, 'g')
    for k in range(34):                                                # ropes from the masthead
        y = 6 + round(k * 1.36)
        c.dot(37 - k, y, 'K' if k % 3 else 'G').dot(43 + k * 31 // 34, y, 'K' if k % 3 else 'G')
    for x in range(14, 67):                                            # the yard with its sail rolled up
        y = 20 - (x - 14) // 9
        b = 3 + (x % 9 in (2, 3, 4, 5, 6)) + (24 < x < 56)
        c.dot(x, y - 2, 'K').dot(x, y - 1, 'T')
        for j in range(b):
            c.dot(x, y + j, 'w' if j < 2 else 'W' if j < 4 else 'v')
        c.dot(x, y + b, 'K')
        if x % 9 == 0:
            c.rect(x, y - 1, x, y + b - 1, 'G')
    return c


def waterline():
    """foam and shade along the boat's foot, in the sea's bank"""
    c = Canvas(80, 80, {' ': 0, '*': 1, 'w': 2, 'A': 14, 's': 11})
    for x in range(5, 72):
        c.dot(x, 72, 'A').dot(x, 73, '*' if x % 7 in (0, 1, 2, 3) else 's').dot(x, 74, 's' if x % 11 in (3, 4, 5, 6) else 0)
    return c


def small_boat():
    """a rowing boat drawn up on the sand, 3 x 2, its oars inside; bow to the left"""
    c = Canvas(48, 32, HOUSE)
    for y in range(32):
        for x in range(48):
            a, b = (x - 25) / 22, (y - 13) / 8.6
            w = 1 if a > -.25 else 1 - ((-.25 - a) / .8) ** 1.7
            outer = abs(b) < w and a > -1.02 and a < .96
            hull = y > 13 and abs((y - 19) / 8.6) < w and -1.02 < a < .96
            if outer:
                e = w - abs(b)
                c.dot(x, y, 'K' if e < .14 or a > .91 else 'g' if e < .3 or a > .84 else 'u' if b < -.1 else 'T')
            elif hull:
                c.dot(x, y, 'c' if y - 13 < 8.6 * w + 2.4 else 'T')
    for x in range(48):                                                # an outline round the hull
        col = [y for y in range(32) if c.px[y, x]]
        if col:
            c.dot(x, col[-1], 'K')
            if x % 47 and not c.px[col[-1], x - 1]:
                c.v_line(x, 13, col[-1], 'K')
    for x in (19, 32):
        c.rect(x, 7, x + 4, 18, 'K').rect(x + 1, 7, x + 3, 18, 'G').v_line(x + 1, 7, 18, 'g')
    for k in range(22):                                                # oars
        c.dot(14 + k, 14 - k // 7, 'g').dot(14 + k, 15 - k // 7, 'K')
    return c.rect(35, 9, 40, 12, 'K').rect(36, 10, 39, 11, 'g')


# ---- the hut -------------------------------------------------------------------------------------------------------------------------------

def boards(c, x0, x1, y0, y1, inset=9):
    """a roof of short grey boards, stones on it against the wind"""
    high = y1 - y0 + 1
    before = inset
    for y in range(y0, y1 + 1):
        k = flare(y - y0, high, inset, .35, 1.5)
        a, b, course = x0 + k, x1 - k, (y - y0) // 6
        for x in range(a, b + 1):
            r, along = (y - y0) % 6, (x + course % 2 * 4) % 8
            c.dot(x, y, 'Q' if r == 5 or along == 7 else 'r' if r == 0 or along == 0 and r < 3 else 'q' if r == 4 or (x * 3 + course) % 11 == 4 else 'R')
        c.h_line(a, max(a, x0 + before - 1), y, 'K').h_line(min(b, x1 - before + 1), b, y, 'K')
        before = k
    c.rect(x0, y1 - 3, x1, y1, 'K').h_line(x0 + 1, x1 - 1, y1 - 2, 'G').h_line(x0 + 1, x1 - 1, y1 - 1, 'T')
    a, b = x0 + inset, x1 - inset
    c.box(a - 3, y0 - 1, b + 3, y0 + 4, 'K', 'T').h_line(a - 2, b + 2, y0, 'G').h_line(a - 2, b + 2, y0 + 3, 'u')
    return c


def hut():
    """4 x 5: walls of upright boards, a sliding door that stays shut, a window with a shutter, a net and floats under the eaves"""
    c = Canvas(64, 80, HOUSE)
    wall(c, 0, 44, 'hdwh', 36)
    c.rect(0, 44, 3, 79, 0).rect(60, 44, 63, 79, 0)
    for x, i, j in ((4, 't', 'u'), (59, 't', 'u')):
        c.v_line(x, 44, 79, 'K').v_line(x + (1 if x == 4 else -1), 44, 78, i).v_line(x + (2 if x == 4 else -2), 44, 78, j)
    boards(c, 0, 63, 8, 49)
    c.rect(4, 50, 59, 51, 'u')                                          # shade of the eaves
    for x, y in ((14, 18), (45, 24), (27, 31), (51, 38), (9, 37)):     # stones on the boards
        c.art(x, y, [' KKKK ', 'KssrsK', 'KsssQK', ' KKKK '])
    for x in range(49, 59):                                            # the net
        for y in range(52, 52 + 13 - abs(x - 53)):
            c.dot(x, y, 'W' if (x + y) % 4 == 0 or (x - y) % 4 == 0 else 'u')
    for x, y in ((49, 60), (53, 65), (57, 61)):
        c.art(x - 1, y, [' KK ', 'KcwK', 'KccK', ' KK '])
    return c


# ---- what lies on a beach ------------------------------------------------------------------------------------------------------------------

def net_rack():
    """nets hung up to dry on poles, 3 x 2"""
    c = Canvas(48, 32, HOUSE)
    for x in range(4, 44):
        low = 21 + round(3 * math.sin(x * .55)) + (x % 3 == 0)
        for y in range(5, low):
            if (x + y) % 4 == 0 or (x - y) % 4 == 0:
                c.dot(x, y, 'v' if y > 14 else 'W')
        if x % 7 == 4:
            c.art(x - 1, low - 1, [' KK ', 'KcwK', 'KccK', ' KK '])
    for x in (2, 22, 42):
        for k, i in enumerate('KtuK'):
            c.v_line(x + k, 1, 30, i)
        c.h_line(x, x + 3, 0, 'K').h_line(x, x + 3, 31, 'K')
    for y, i in enumerate('KGTK'):
        c.h_line(0, 47, 3 + y, i)
    return c


def driftwood():
    """a bleached trunk with the stumps of its boughs, 3 x 1"""
    c = Canvas(48, 16, HOUSE)
    for x in range(2, 45):
        a = 6 + round(math.sin(x * .16) * 1.3)
        b = a + 6 - (x > 30) - (x > 38)
        for y in range(a, b + 1):
            c.dot(x, y, 'K' if y in (a, b) or x in (2, 44) else 'r' if y == a + 1 else 'q' if y == b - 1 or (x * 5 + y * 3) % 17 == 0 else 'R')
    c.art(1, 4, [' KKKK ', 'KrRRqK', 'KRQQRK', 'KRQRQK', 'KqRRQK', ' KKKK '])
    c.art(15, 0, ['KK   ', 'KrK  ', 'KRqK ', ' KRqK', '  KRq', '   Rq']).art(33, 1, ['  KK', ' KrK', 'KRqK', 'KRK ', 'Rq  '])
    return c


def smooth(w, h, seed=0):
    """A stone the sea has ground smooth, as big as a hut, half sunk in the sand: broad quiet planes, a wet dark band, weed at its foot"""
    c = Canvas(w * 16, h * 16, ROCK)
    W_, H_ = w * 16, h * 16
    cx, cy, rx, ry = W_ / 2 + (3 if seed else -4.5), H_ * .56, W_ / 2 - 3.5, H_ * .55 - 1
    for y in range(H_):
        for x in range(W_):
            a, b = (x - cx) / rx, (y - cy) / ry
            b2 = b * 1.25 if b > 0 else b
            lean = a - (.12 if not seed else -.14) * (1 - b)
            d = (abs(lean) ** 2.5 + abs(b2) ** 2.3) ** (1 / 2.4)
            if d > 1 or y >= H_ - 3:
                continue
            f = lean * .62 + b * .78
            edges = -.62, -.2, .3, .72
            k = sum(f + .05 * math.sin((lean * 5 - b * 3)) > e for e in edges)
            c.dot(x, y, '*stuv'[k] if d < 1 - 1.5 / min(rx, ry) else 'K')
    for x in range(W_):                                                # the foot: a wet band, weed, a line
        col = [y for y in range(H_) if c.px[y, x]]
        if not col:
            continue
        y, n = col[-1], (1, 2, 2, 3, 4, 4, 3, 3, 2, 1, 1, 0, 0, 1, 2, 1)[x % 16]
        if len(col) > 8:
            for j in range(1, n + 1):
                c.dot(x, y - j, 'M' if j < n else 'm')
            for j in range(n + 1, n + 4):
                if y - j > col[0] + 2:
                    c.dot(x, y - j, 'v' if x > W_ * .7 else 'u')
        c.dot(x, y, 'K')
    for k in range(3):                                                 # a few long scratches where the ice went over it
        x0, y0, n = ((.3, .3, 13), (.52, .24, 17), (.38, .5, 11))[k]
        for i in range(int(n * w / 4)):
            x, y = int(W_ * x0) + i, int(H_ * y0) + i // 4 + 1
            if ROCK['s'] <= c.get(x, y) <= ROCK['u']:
                c.dot(x, y, c.get(x, y) + 1)
    return c


def knoll():
    """a small dune, 3 x 2: sand blown up into a back, light where the wind comes from, tall grass along its crest"""
    c = Canvas(48, 32, SAND)
    top = lambda x: 10 - round(3 * math.sin((x - 6) * .13)) + round(((x - 23) / 9.4) ** 4 * .33)
    for x in range(1, 47):
        a, foot = top(x), 29 - round(((x - 24) / 11) ** 4 * .22) + (x % 7 in (2, 3))
        for y in range(a, foot + 1):
            f = (x - 24) / 24 * .75 + (y - a) / 22 * .8 + .06 * math.sin(x * .5 + y * .35)
            c.dot(x, y, 'q' if y == foot else 'l' if f < .02 else 's' if f < .4 else 'S' if f < .78 else 'd')
        if x % 47 and a < foot:
            c.dot(x, a, 'S' if x < 30 else 'd')
    for x0, y0, n in ((9, 20, 9), (15, 25, 11), (25, 19, 8)):          # ripples
        for i in range(n):
            c.dot(x0 + i, y0 - (i > n // 2), 'S' if x0 < 20 else 'd')
    for cx, wide in ((9, 2), (16, 3), (24, 4), (32, 3), (38, 2)):
        for i in range(-wide, wide + 1):
            for v in range(9 - abs(i)):
                x, y = round(cx + i * .8 + (i + 1.2) * v * v / 26), top(cx) + 2 - v
                if y >= 0:
                    c.dot(x, y, 'G' if v < 3 and (i % 2 or v == 0) else 'g')
    return c


def ore():
    """a rock with a vein of red stones, 2 x 2: two pictures, stone and vein"""
    vein = Canvas(32, 32, HOUSE)
    for x, y, r in ((11, 11, 3), (17, 14, 4), (20, 20, 3), (11, 19, 2)):
        for j in range(-r, r + 1):
            for i in range(-r, r + 1):
                d = abs(i) + abs(j)
                if d <= r:
                    vein.dot(x + i, y + j, 'K' if d == r else 'g' if i + j < -1 else 'G' if i + j < 1 and r > 2 else 'c')
    return boulder(2), vein


def great_bush(berries=''):
    """2 x 2: a thicket something small can hide in; dark under the leaves"""
    c = shade(Canvas(32, 32, LEAF), 16.5, 27, 14, 3.6)
    tufts(c, [(16, 9, 6.6), (8, 13, 6), (24, 13, 6), (16, 15, 6.6), (6.5, 20, 5.4), (25.5, 20, 5.4), (16, 22, 6.4)], 'lLdD', 'D', (15, 15, 15))
    c.rect(13, 23, 18, 27, 'K').rect(12, 25, 19, 27, 'K').dot(14, 25, '*').dot(17, 25, '*')          # and there it is
    return c


# ---- the still pool ------------------------------------------------------------------------------------------------------------------------

PEBBLES = ' KKK  K ', 'K*ooKKoK', 'KoooKoeK', 'KoeeKeeK', ' KKKKKK ', '        '


def pebbled(x, y, near):
    """the rim of a still pool: round pebbles side by side on the turf, a dark line under them where the water begins"""
    from hisui import LAWN_ART
    d, at = rim(x, y, near, 7, ((1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1),) * 2, 2.2)
    if not at or d > 5:
        return None
    i = PEBBLES[d][(y if at == 'w' else x) % 8] if d >= 0 else ' '
    return i if i != ' ' else int(LAWN_ART.px[y, x]) if d < 2 else None


def pool(s, c='o', deep='O', name='still pool, clear, with a rim of pebbles'):
    """`o`: shallow clear water one sees the ground of, on the lawn; `O`: pebbles down there"""
    water, flat = general_water(s, 414, 0x10)
    s.grounds['pool'] = water
    s.letters[c] = {'name': name, 'level': 1, **around(lambda near: s.cell([Layer(tile(near, pebbled, LEAF), 'leaf')], 0, 0, water, False, 0x10) or flat), 'joins': deep}
    s.letters[deep] = {'name': 'pebbles on the ground of the pool, never at its rim', 'level': 1, 'fill': [s.cell([Layer(pool_stones(k), 'sea')], 0, 0, water, False, 0x10) for k in (0, 1)]}
    return s


def pool_stones(kind=0):
    """pebbles under the water, for the pool's plain tile; the sea's own shades, so that they lie below"""
    c = Canvas(16, 16, {' ': 0, 'g': 8, 'q': 4, 'w': 2})
    for x, y in (((3, 9), (9, 11)), ((8, 3), (2, 2), (6, 7)))[kind]:
        c.art(x, y, [' ggg ', 'gwqqg', 'gqqqg', ' ggg '])
    return c


# ---- the ground all the sheets of this coast have ------------------------------------------------------------------------------------------

def coast(s, wet=False, holds=False):
    """lawn, tall grass, flowers, earth, pale sand with dune grass, the sea, grey cliffs that stand on the sand, stairs, ledges, firs; `wet`: flats that
    the tide has left, a rock floor and fresh water too"""
    country(s, trees=False, rocks=False, water=wet)
    ground(s, 'b', 'sand')
    if wet:
        ground(s, 'e', 'wet')
    sea(s, flat_='e' if wet else '')
    meet(s, 'd', 'b')
    if wet:
        meet(s, 'b', 'e')
        ground(s, 'm', 'floor', joins='KX')
    cliff(s, against='bd~w' + ('mpe' if wet else ''), holds='X' if holds else '')
    stairs(s)
    ledges(s)
    grass(s, ';', 'dune grass, tall', 'sand', dune)
    for o in ('b', 'e') if wet else ('b',):                          # dune grass and the foot of a cliff do not end the sand
        s.letters[o]['joins'] += ';CKX'
    plants.trees(s, plants.fir, 'leaf', ',fdb', 'firs')
    plants.small(s, plants.slim_fir, 'leaf', ',fdb')
    return s


def put_boat(s, name='fishing boat'):
    """tied to a pier: it lies on the open sea, its lowest row on the row next to the planks"""
    s.fitted(name, [Layer(boat(), 'house'), Layer(waterline(), 'sea')], lambda x, y: 'sea', over={(x, y) for x in range(5) for y in range(3)}, on=0)
    s.things[name]['on'] = 1                                           # the plan's water stays under it, so that the pier keeps its edge
    return s
