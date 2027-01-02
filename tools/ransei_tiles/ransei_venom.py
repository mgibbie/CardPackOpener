"""VIPERIA's own things: vats that steam, the purple flower as large as a house, grey cones, a palisade and its gate, a drowned shrine gate, a merry-go-round, straw men, bells on posts in the
fog, a figurehead like a LAPRAS, candles on stones and a mound of them, a wall of ice. Two banks: `venom` and, for the candle road, `candle`"""
import math

from build import Layer
from canvas import Canvas
from hisui_inside import ellipse, polygon
from hisui_inside import line as through

# K outline, p P q Q flower light to deep, g G thicket teal, b B brass, w W e wood light to dark, s S stone grey light and dark, y bubbling green
VENOM = {k: i for i, k in enumerate(' KpPqQgGbBwWesSy')}
VENOM_COLOURS = '2c2038 f4c8fc c880e0 8c48b4 542878 7cb89c 3c7070 f0cc78 a87c44 b89478 80604c 503c3c c8c0c8 847c94 c8ec84'.split()
# K outline, * white, y Y O flame, c C wax, s S d stone, i I J ice light to deep, t T iron
CANDLE = {k: i for i, k in enumerate(' K*yYOcCsSdiIJtT')}
CANDLE_COLOURS = '1c1828 ffffff fff4a8 f8c048 e07038 f4ecdc c0b0ac 9c94ac 686080 443c5c d8f4fc 8cc8ec 4c80bc 706c80 403c50'.split()


def sheet(w, h, inks=VENOM):
    return Canvas(w * 16, h * 16, inks)


def line(c, x0, y0, x1, y1, ink):
    return through(c, x0, y0, x1, y1, .8, ink)


def vat():
    """a vat of brass with hoops, 3 x 3, green at the brim, steam over it"""
    c = sheet(3, 3)
    c.rect(4, 20, 43, 44, 'K').rect(5, 21, 42, 43, 'B').rect(5, 21, 12, 43, 'b').rect(36, 21, 42, 43, 'W')
    for y in (27, 37):
        c.rect(4, y, 43, y + 2, 'K').h_line(5, 42, y + 1, 'b')
    ellipse(c, 23.5, 19, 20, 7, 'K'), ellipse(c, 23.5, 19, 18.6, 5.8, 'b'), ellipse(c, 23.5, 19.6, 16.4, 4.6, 'G'), ellipse(c, 23.5, 20, 15, 3.6, 'y')
    for x, y, r in ((17, 19, 2.2), (28, 21, 2.6), (33, 18, 1.6)):
        ellipse(c, x, y, r, r * .8, 'G'), ellipse(c, x, y, r - .9, r * .5, 'y')
    for x, y, r in ((14, 9, 4), (20, 5, 4.4), (31, 8, 4), (36, 4, 3)):
        ellipse(c, x, y, r, r * .8, 's'), ellipse(c, x - 1, y - 1, r * .5, r * .4, 'p')
    for x in (9, 23, 37):
        c.rect(x - 2, 43, x + 2, 47, 'K').rect(x - 1, 44, x + 1, 46, 'e')
    return c


def flower():
    """the great purple flower, 5 x 4: six petals round a yellow throat, on a bed of teal leaves"""
    c = sheet(5, 4)
    mx, my = 39.5, 28
    for k in range(7):                                                    # leaves on the ground
        a = math.pi * k / 6
        x, y = mx + math.cos(a) * 30, 46 + math.sin(a) * 9
        ellipse(c, x, y, 10, 6, 'K'), ellipse(c, x, y, 8.8, 4.8, 'G'), ellipse(c, x, y - 1, 6, 2.4, 'g')
    for a in (-90, -30, 210, 30, 150, 90):                                  # the back petals first
        r = math.radians(a)
        x, y = mx + math.cos(r) * 19, my + math.sin(r) * 13
        ellipse(c, x, y, 14, 11, 'K'), ellipse(c, x, y, 12.8, 9.8, 'q'), ellipse(c, x, y - 1, 11, 7.6, 'P'), ellipse(c, x + math.cos(r) * 2, y - 2, 6.6, 4, 'p')
        for d in (-.22, .22):
            line(c, mx + math.cos(r + d) * 9, my + math.sin(r + d) * 6, mx + math.cos(r + d) * 22, my + math.sin(r + d) * 15, 'q')
    ellipse(c, mx, my, 10, 7.6, 'K'), ellipse(c, mx, my, 8.8, 6.4, 'Q'), ellipse(c, mx, my + .5, 6, 4, 'b'), ellipse(c, mx, my + 1, 3, 1.8, 'B')
    return c


def cone(door=False):
    """a grey cone of old lava, 4 x 4, grooves down its side, a dark mouth at its foot with `door`"""
    c = sheet(4, 4)
    for y in range(3, 63):
        half = 5 + (y - 3) * .43 + (2 if y % 9 < 2 else 0)
        a, b = round(31.5 - half), round(31.5 + half)
        for x in range(a, b + 1):
            u = (x - a) / (b - a)
            groove = (x - 31.5) / half * 5 % 1 < .16 and y > 14
            c.dot(x, y, 'K' if x in (a, b) or y in (3, 62) else 'S' if groove or u > .66 else 's' if u < .36 or (x + y) % 2 and u < .44 else 'S' if (x + y) % 2 and u > .58 else 's')
    ellipse(c, 31.5, 6, 6.4, 2.8, 'K'), ellipse(c, 31.5, 6, 4.6, 1.5, 'Q')
    if door:
        ellipse(c, 31.5, 48, 9, 10, 'K'), c.rect(23, 48, 40, 62, 'K')
        for x in (21, 40):
            c.rect(x, 46, x + 3, 62, 'K').rect(x + 1, 47, x + 2, 61, 'W')
        c.rect(19, 41, 45, 46, 'K').rect(20, 42, 44, 45, 'w').h_line(20, 44, 45, 'W')
    return c


def pale(near):
    """a tile of the palisade: pointed logs side by side, a rail behind them"""
    c = Canvas(16, 16, VENOM)
    north, south = near & 1, near & 4
    top = 0 if north else 2
    for x0 in (0, 4, 8, 12):
        for y in range(top, 16):
            for x in range(4):
                tip = not north and y < top + 3 and abs(x - 1.5) > (y - top) + .5
                if not tip:
                    c.dot(x0 + x, y, 'K' if x == 3 or not north and y < top + 3 and abs(x - 1.5) > (y - top) - .5 else 'w' if x == 0 else 'W' if x == 1 else 'e')
    for y in (8,) if not north else (8,):
        c.h_line(0, 15, y, 'K').h_line(0, 15, y + 1, 'b').h_line(0, 15, y + 2, 'K')
    if not south:
        c.h_line(0, 15, 15, 'K')
    return c


def put_palisade(s, c='Z'):
    from hisui_plants import fence
    fence(s, c, 'venom', pale, 'palisade')


def gatehouse():
    """the gate in the palisade, 7 x 5: two posts with a walk and a roof of planks; one goes through its three middle columns"""
    c = sheet(7, 5)
    for x0 in (4, 84):
        c.rect(x0, 18, x0 + 23, 79, 'K').rect(x0 + 1, 19, x0 + 22, 78, 'W')
        for x in range(x0 + 1, x0 + 23):
            k = (x - x0 - 1) % 6
            c.v_line(x, 34, 78, 'w' if k == 0 else 'K' if k == 5 else 'e' if k == 4 else 'W')
        for y in (44, 66):
            c.rect(x0, y, x0 + 23, y + 3, 'K').rect(x0 + 1, y + 1, x0 + 22, y + 2, 'b')
        ellipse(c, x0 + 11.5, 56, 5.5, 5.5, 'K'), ellipse(c, x0 + 11.5, 56, 4.4, 4.4, 'P'), ellipse(c, x0 + 11.5, 56, 1.6, 1.6, 'p')
    c.rect(0, 24, 111, 35, 'K').rect(1, 25, 110, 34, 'W').rect(1, 25, 110, 27, 'w')
    for x in range(8, 110, 8):
        c.v_line(x, 25, 34, 'e')
    for y in range(2, 20):
        a = round(6 - (y - 2) * .3)
        for x in range(a, 112 - a):
            c.dot(x, y, 'K' if y in (2, 19) or x in (a, 111 - a) else 'q' if y > 15 else 'Q' if x % 8 == 7 else 'P' if y < 7 else 'q')
    for x in (10, 52, 56, 98):
        c.rect(x, 20, x + 3, 24, 'K')
    return c


def drawbridge(wide, long):
    """planks with a log on either side and a chain, N to S"""
    c = sheet(wide, long)
    w, h = wide * 16, long * 16
    for y in range(2, h - 2):
        k = y % 8
        c.h_line(6, w - 7, y, 'K' if k == 7 else 'w' if k == 0 else 'e' if k == 6 else 'W')
        if k not in (7,):
            c.dot(12, y, 'K' if k == 3 else 'e') if k == 3 else None
            c.dot(w - 13, y, 'K') if k == 3 else None
    for x in (2, w - 9):
        c.rect(x, 0, x + 6, h - 1, 'K').rect(x + 1, 1, x + 5, h - 2, 'W').v_line(x + 1, 1, h - 2, 'w').v_line(x + 5, 1, h - 2, 'e')
        for y in range(3, h - 2, 8):
            c.rect(x, y, x + 6, y + 2, 'K').h_line(x + 1, x + 5, y + 1, 'b')
    return c


def sunken():
    """the top of a shrine gate that stands in the water to its beam, 5 x 3"""
    c = sheet(5, 3)
    for x in range(1, 79):
        y = 6 + round(((x - 39.5) / 39) ** 2 * -5)
        c.v_line(x, y, y + 8, 'K')
        c.v_line(x, y + 1, y + 2, 'S'), c.v_line(x, y + 3, y + 7, 'W')
        c.dot(x, y + 3, 'w')
    c.rect(8, 21, 71, 27, 'K').rect(9, 22, 70, 26, 'W').h_line(9, 70, 22, 'w')
    c.rect(34, 13, 45, 22, 'K').rect(35, 14, 44, 21, 'b').rect(37, 16, 42, 19, 'B')
    for x in (14, 57):
        c.rect(x, 12, x + 8, 44, 'K').rect(x + 1, 13, x + 7, 43, 'W').v_line(x + 1, 14, 43, 'w').v_line(x + 7, 14, 43, 'e')
        for y in (33, 36, 40, 43):
            c.h_line(x + 1, x + 7, y, 'G' if y > 36 else 'g')
        ellipse(c, x + 4, 44, 7.5, 2.4, 'P')
        c.rect(x + 1, 40, x + 7, 43, 'e')
    return c


def carousel():
    """a merry-go-round, 5 x 5: a striped roof, a pole, four painted beasts; it is overgrown"""
    c = sheet(5, 5)
    ellipse(c, 39.5, 66, 37, 11, 'K'), ellipse(c, 39.5, 65, 35.6, 9.6, 'W'), ellipse(c, 39.5, 64, 33, 8, 'w')
    for x in (12, 26, 53, 67):
        c.rect(x - 1, 24, x + 1, 64, 'K').v_line(x, 24, 63, 'b')
    for x, k, l in ((12, 'P', 'p'), (67, 'P', 'p'), (28, 'g', 'y'), (52, 'g', 'y')):
        y = 47 if k == 'P' else 52
        ellipse(c, x, y, 8, 5.4, 'K'), ellipse(c, x, y, 6.8, 4.2, k), ellipse(c, x - 1, y - 2, 4, 1.6, l)
        ellipse(c, x - 6, y - 5, 3.8, 3.6, 'K'), ellipse(c, x - 6, y - 5, 2.6, 2.4, k), c.dot(x - 7, y - 5, 'K')
        c.v_line(x - 4, y + 4, y + 9, 'K').v_line(x + 4, y + 4, y + 9, 'K')
    for y in range(4, 27):
        half = 3 + (y - 4) * 1.62
        for x in range(round(39.5 - half), round(39.5 + half) + 1):
            u = (x - 39.5) / half
            edge = y == 26 or abs(u) > 1 - 1.3 / half
            c.dot(x, y, 'K' if edge else ('p' if y < 20 else 'P') if int((u + 1) * 4.99) % 2 else ('q' if y < 20 else 'Q'))
    for k in range(10):
        x = 4 + k * 7.9
        ellipse(c, x, 27, 4, 3.4, 'K'), ellipse(c, x, 26.4, 2.9, 2.4, 'b' if k % 2 else 'P')
    ellipse(c, 39.5, 4, 3.4, 3.4, 'K'), ellipse(c, 39.5, 4, 2.2, 2.2, 'b')
    for x, y in ((6, 68), (20, 73), (60, 73), (73, 67), (40, 75)):
        ellipse(c, x, y, 6, 3.6, 'G'), ellipse(c, x - 1, y - 1, 3.6, 1.6, 'g')
    return c


def lantern():
    """a violet lantern on a bent pole, 1 x 2"""
    c = sheet(1, 2)
    c.rect(3, 3, 5, 31, 'K').v_line(4, 4, 30, 'w').rect(4, 3, 11, 5, 'K').h_line(5, 10, 4, 'w')
    ellipse(c, 10, 12, 5, 6, 'K'), ellipse(c, 10, 12, 3.8, 4.8, 'P'), ellipse(c, 10, 12, 2.2, 3, 'p')
    return c.rect(1, 29, 7, 31, 'K').h_line(2, 6, 30, 'S')


def post():
    """a bell on a post, 2 x 3, a rope to pull"""
    c = sheet(2, 3)
    c.rect(5, 6, 9, 46, 'K').rect(6, 7, 8, 45, 'W').v_line(6, 7, 45, 'w').rect(3, 43, 11, 47, 'K').rect(4, 44, 10, 46, 'S')
    c.rect(4, 5, 27, 9, 'K').rect(5, 6, 26, 8, 'W').h_line(5, 26, 6, 'w')
    line(c, 9, 17, 16, 9, 'K')
    for y in range(10, 25):
        half = 3 + (y - 10) * .22 + (2 if y > 21 else 0)
        for x in range(round(20 - half), round(20 + half) + 1):
            c.dot(x, y, 'K' if y in (10, 24) or x in (round(20 - half), round(20 + half)) else 'b' if x < 20 else 'B')
    c.rect(19, 25, 21, 27, 'K').v_line(20, 28, 36, 'w')
    return c


def figurehead():
    """the bow of a wreck in black sand with a figure of LAPRAS on it, 5 x 5"""
    c = sheet(5, 5)
    polygon(c, [(20, 38), (78, 30), (78, 76), (34, 76), (24, 60)], 'K'), polygon(c, [(22, 40), (77, 32), (77, 75), (35, 75), (26, 60)], 'W')
    for k in range(5):
        y = 44 + k * 7
        line(c, 24 + k * 2, y, 77, y - 6 + k, 'K'), line(c, 24 + k * 2, y + 1, 77, y - 5 + k, 'w')
    for x in (46, 62):
        line(c, x, 36, x + 3, 75, 'e')
    for x, y in ((52, 52), (68, 48)):
        ellipse(c, x, y, 5, 4, 'K')
    for y in range(36, 76):                                                # the broken end
        for x in range(74 - (y * 7 % 5) * 2, 80):
            c.px[y, x] = 0
    ellipse(c, 19, 44, 13, 9, 'K'), ellipse(c, 19, 44, 11.6, 7.6, 'S'), ellipse(c, 17, 42, 8, 4, 's')
    polygon(c, [(8, 42), (6, 20), (10, 10), (19, 10), (19, 20), (18, 42)], 'K'), polygon(c, [(10, 41), (8, 20), (11, 12), (17, 12), (17, 20), (16, 41)], 's'), c.rect(14, 20, 16, 40, 'S')
    ellipse(c, 10, 11, 8, 6, 'K'), ellipse(c, 10, 11, 6.6, 4.6, 's'), c.rect(6, 10, 7, 12, 'K').h_line(3, 8, 14, 'S')
    polygon(c, [(8, 5), (10, 0), (12, 5)], 'K'), c.v_line(10, 2, 5, 'b')
    ellipse(c, 19, 12, 3.6, 3.6, 'K'), ellipse(c, 19, 12, 2.2, 2.2, 'S')
    for x in range(14, 78, 3):                                             # black sand over its foot
        ellipse(c, x, 76 - (x * 5 % 3), 4, 2.4, 'e')
    return c


def straw():
    """a straw man on a post with darts in him, 2 x 3"""
    c = sheet(2, 3)
    c.rect(14, 2, 17, 46, 'K').rect(15, 3, 16, 45, 'W').rect(1, 15, 30, 21, 'K').rect(2, 16, 29, 20, 'b').h_line(2, 29, 20, 'B')
    ellipse(c, 15.5, 8, 6.4, 6.4, 'K'), ellipse(c, 15.5, 8, 5.2, 5.2, 'b'), ellipse(c, 17, 9.4, 3, 3, 'B')
    c.rect(8, 15, 23, 36, 'K').rect(9, 16, 22, 35, 'b').rect(19, 16, 22, 35, 'B').rect(8, 25, 23, 27, 'K').h_line(9, 22, 26, 'P')
    for x, y in ((11, 19), (18, 22), (14, 31), (20, 30), (13, 7)):
        c.h_line(x - 3, x, y, 'K').dot(x - 4, y, 'P').dot(x - 4, y - 1, 'P')
    return c.rect(10, 44, 21, 47, 'K').rect(11, 45, 20, 46, 'S')


THINGS = {'vat of brass': (vat, 1, None), 'great purple flower': (flower, 1, None), 'grey cone': (cone, 2, None), 'grey cone with a mouth': (lambda: cone(True), 2, {'door': (1, 3)}),
          'gate in the palisade': (gatehouse, 3, {'open_': tuple((x, y) for x in (2, 3, 4) for y in (3, 4))}), 'merry-go-round': (carousel, 2, None), 'violet lantern': (lantern, 1, None), 'bell on a post': (post, 1, None),
          'figurehead of a wreck': (figurehead, 1, None), 'straw man': (straw, 1, None)}


def put(s, *names):
    for n in names:
        draw, over, more = THINGS[n]
        s.thing(n, [Layer(draw(), 'venom')], over, on=True, **(more or {}))


def put_sunken(s):
    s.fitted('sunken shrine gate', [Layer(sunken(), 'venom')], lambda x, y: 'water', walk=(), on=0)


# ------------------------------------------------------------ the candle road

def flame(c, x, y, big=False):
    ellipse(c, x, y, 2.4 if big else 1.6, 3.6 if big else 2.4, 'O'), ellipse(c, x, y + .6, 1.4 if big else .8, 2.2 if big else 1.2, 'Y')
    c.dot(round(x), round(y + 1), 'y')


def stick(c, x, y, h):
    """a candle whose foot is at y"""
    c.rect(x - 2, y - h, x + 2, y, 'K').rect(x - 1, y - h + 1, x + 1, y - 1, 'c').v_line(x + 1, y - h + 1, y - 1, 'C')
    flame(c, x, y - h - 3)


def lump(c, x, y, rx, ry):
    ellipse(c, x, y, rx, ry, 'K'), ellipse(c, x, y, rx - 1.2, ry - 1.2, 'S'), ellipse(c, x - rx * .2, y - ry * .3, rx * .6, ry * .45, 's')


def candles(kind=0):
    """0: one on a stone, 1 x 2; 1: three on a flat stone, 2 x 2"""
    c = sheet(2 if kind else 1, 2, CANDLE)
    if kind:
        lump(c, 15.5, 25, 14.5, 6)
        stick(c, 7, 24, 8), stick(c, 16, 23, 13), stick(c, 24, 25, 6)
    else:
        lump(c, 7.5, 26, 7.4, 5)
        stick(c, 7, 24, 11)
    return c


def mound():
    """a mound of stones with a great many candles on it, 6 x 5"""
    c = sheet(6, 5, CANDLE)
    rows = ((20, 1, 47.5), (34, 2, 0), (48, 3, 0), (62, 4, 0), (74, 5, 0))
    for y, n, _ in rows:
        for k in range(n):
            lump(c, 47.5 + (k - (n - 1) / 2) * 18, y, 11.5, 6.4)
        for k in range(n):
            x = round(47.5 + (k - (n - 1) / 2) * 18)
            stick(c, x - 4, y, 7 + (k * 5 + n) % 4), stick(c, x + 4, y + 1, 5 + (k * 3 + n) % 5)
    return c


def ice():
    """a wall of ice across a road, 5 x 3; its middle repeats"""
    c = sheet(5, 3, CANDLE)
    for x in range(80):
        k = x % 16
        top = (8, 6, 4, 3, 1, 2, 5, 8, 10, 7, 5, 3, 4, 6, 9, 11)[k] + (4 if x // 16 in (0, 4) else 0)
        for y in range(top, 48):
            u = (x * 2 + y) % 23
            c.dot(x, y, 'K' if y in (top, 47) or x in (0, 79) else '*' if y < top + 3 else 'J' if k in (8, 15) or u in (0, 1) and y > 26 else 'i' if k < 4 or u in (8, 9, 10) else 'I')
    return c


CANDLES = {'candle on a stone': (candles, 1), 'three candles on a stone': (lambda: candles(1), 1), 'mound of candles': (mound, 3), 'wall of ice': (ice, 1)}


def put_candles(s, *names):
    for n in names or CANDLES:
        draw, over = CANDLES[n]
        s.thing(n, [Layer(draw(), 'candle')], over, on=True)
