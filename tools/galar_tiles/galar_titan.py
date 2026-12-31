"""GIANT'S BED and what lies about in it: four rocks round one great den, boulders marked with dots, slabs as big as barns, graves. All in
the letters of galar_ruins.RUIN. No set of its own."""
import math

from canvas import Canvas
from galar_ruins import RUIN
from galar_stones import stone, stone_colours
from gymkit import polygon

# yellow-green grass, brown lanes, olive firs
MEADOW = {'lawn': 'd4e494 b8d07c 90b45c 688c44'.split(), 'leaf': {1: 'c4d868', 2: '8cac48', 3: '5c7c38', 4: '3a4c2c'}, 'wall': {7: '9cbc64', 8: '789850'},
          'fir': {1: '9cc074', 2: '6c9450', 3: '487040', 4: '2f5038'}}
# line; stone light to dark; moss; shade on the lawn; rust, blue, straw
BED_COLOURS = '3a3038 f6ead0 dccdae bea98c 9c8670 786658 544848'.split() + 'c4d868 8cac48 5c7c38'.split() + MEADOW['lawn'][2:] + 'c47c54 9ca4b8 e8c878'.split()
SEE = {'bed': BED_COLOURS}


def flipped(c):
    c = c.copy()
    c.px[:] = c.px[:, ::-1].copy()
    return c


def great_rock():
    """4 x 6: one of the four, bowed towards the middle"""
    return stone(64, 96, [([(6, 84), (4, 52), (14, 24), (34, 6), (50, 5), (60, 16), (58, 30), (50, 50), (50, 86), (30, 92), (12, 90)], 3),
                          ([(60, 16), (58, 30), (50, 50), (50, 86), (32, 92), (32, 56), (42, 28)], 5),
                          ([(14, 24), (34, 6), (50, 5), (60, 16), (42, 28), (24, 34)], 1)],
                 cracks=[[(18, 40), (22, 56), (16, 70), (20, 82)], [(46, 34), (40, 52), (43, 70)]], moss=[(16, 36, 20)])


def low_rock():
    """3 x 4: one of the two before the pit"""
    return stone(48, 64, [([(3, 54), (4, 30), (12, 12), (28, 5), (42, 12), (44, 30), (42, 54), (28, 61), (10, 60)], 3),
                          ([(42, 12), (44, 30), (42, 54), (28, 61), (24, 34), (30, 20)], 5),
                          ([(12, 12), (28, 5), (42, 12), (30, 20), (16, 22)], 1)],
                 cracks=[[(12, 32), (16, 44), (12, 54)]], moss=[(6, 20, 14)])


def pit(ladder=False):
    """6 x 5: the great den, a hole one could lose a house in, a rim of stones round it"""
    c = Canvas(96, 80, RUIN)
    cx, cy, rx, ry = 47.5, 42, 38, 27
    for y in range(80):
        for x in range(96):
            d = math.hypot((x - cx) / rx, (y - cy) / ry)
            if d <= 1:
                e = math.hypot((x - cx) / (rx * .93), (y - cy - 11) / (ry * .93))                       # the far wall goes down in steps
                f = math.hypot((x - cx) / (rx * .84), (y - cy - 20) / (ry * .84))
                g = math.hypot((x - cx) / (rx * .74), (y - cy - 27) / (ry * .74))
                k = 'K' if g <= 1 else '6' if f <= 1 else '5' if e <= 1 else '4'
                if k in '45' and (x // 6 + y // 5) % 5 == 0 and y % 5 == 1:
                    k = '3' if k == '4' else '4'
                c.dot(x, y, k)
    ring = [(cx + 41 * math.cos(a), cy + 29 * math.sin(a), n) for n, a in enumerate([-math.pi / 2 + (i + .5) * 2 * math.pi / 18 for i in range(18)])]
    for x, y, n in sorted(ring, key=lambda q: q[1]):
        if ladder and y > cy + 24 and abs(x - cx) < 14:
            continue
        r, q = 7 + (n * 3 % 4) * .7, 6 + (n * 5 % 3) * .8
        for b in range(int(y - q - 1), int(y + q + 2)):
            for a in range(int(x - r - 1), int(x + r + 2)):
                d = math.hypot((a - x) / r, (b - y) / q)
                if d <= 1:
                    f = (a - x) / r * .5 + (b - y) / q * .8
                    c.dot(a, b, 'K' if d > .84 else '1' if f < -.45 else '2' if f < 0 else '3' if f < .4 else '5')
    if ladder:                                                                                          # two ropes and rungs down into the dark
        for x in (41, 54):
            c.rect(x - 1, 52, x + 1, 74, 'K').v_line(x, 52, 73, 'g')
        for y in range(54, 74, 5):
            c.rect(42, y, 53, y + 2, 'K').h_line(42, 53, y + 1, 'g')
        c.box(38, 70, 43, 76, 'K', 'r').box(52, 70, 57, 76, 'K', 'r')
    return c


def ring(ladder=False):
    """12 x 10: the picture of GIANT'S BED"""
    c = Canvas(192, 160, RUIN)
    a, b = great_rock(), low_rock()
    c.paste(a, 16, 0).paste(flipped(a), 112, 0)
    c.paste(pit(ladder), 48, 48)
    c.paste(b, 0, 96).paste(flipped(b), 144, 96)
    return c


FACES = {'a': ['x.x.x', '..x..', 'x.x.x'], 'b': ['..x..', 'xx.xx', '..x..'], 'c': ['x...x', '.xxx.', 'x...x'], '': []}


def dots(c, face, x0, y0, step=4):
    for j, row in enumerate(FACES[face]):
        for i, k in enumerate(row):
            if k == 'x':
                x, y, r = x0 + i * step, y0 + j * (step + (step > 4)), 1 + (step > 4)
                c.rect(x, y, x + r, y + r, 'K').h_line(x + 1, x + r + 1, y + r + 1, '1').v_line(x + r + 1, y + 1, y + r, '1')
    return c


def marked(face='a'):
    """3 x 3: a boulder with a titan's dots cut into it"""
    c = stone(48, 48, [([(3, 38), (3, 22), (10, 8), (26, 3), (39, 8), (45, 22), (45, 37), (36, 44), (12, 45)], 3), ([(39, 8), (45, 22), (45, 37), (36, 44), (34, 22)], 5), ([(10, 8), (26, 3), (39, 8), (34, 13), (14, 14)], 1)],
              moss=[(8, 20, 10)] if face == 'b' else ())
    return dots(c, face, 6, 20, 6)


def marked_small(face='a'):
    """2 x 2"""
    c = stone(32, 32, [([(2, 25), (2, 14), (8, 5), (18, 2), (27, 6), (30, 15), (29, 25), (22, 30), (8, 30)], 3), ([(27, 6), (30, 15), (29, 25), (22, 30), (24, 13)], 5), ([(8, 5), (18, 2), (27, 6), (22, 9), (9, 10)], 1)])
    return dots(c, face, 6, 14, 3)


def wash(c):
    """the same stone standing in water: its foot gone, a ring of foam in the ground's light"""
    c = c.copy()
    for x in range(c.w):
        low = [y for y in range(c.h) if c.px[y, x]]
        if low:
            b = max(low) - 3 + round(math.sin(x / 5))
            for y in range(b + 1, c.h):
                c.dot(x, y, ' ')
            c.dot(x, b, '1').dot(x, b + 1, 'b')
            if x % 7 not in (3, 4):
                c.dot(x, b + 2, 'b')
    return c


def tipped():
    """8 x 7: a slab as big as a barn that has fallen against another; under it a way three tiles wide goes through, columns 3 to 5"""
    c = Canvas(128, 112, RUIN)
    under = polygon(Canvas(128, 112, RUIN), [(40, 96), (50, 74), (100, 36), (104, 96)], 'K')
    for y in range(112):
        for x in range(128):
            if under.get(x, y) and y < 93 + (x // 5 * 3 % 4):
                c.dot(x, y, 'K' if y < 86 + (x // 7 * 5 % 4) else '6')
    c.paste(stone(128, 112, [([(96, 60), (102, 34), (120, 40), (125, 70), (122, 102), (110, 108), (97, 102)], 4), ([(97, 102), (96, 60), (102, 46), (106, 62), (104, 106)], 5), ([(102, 34), (120, 40), (122, 54), (104, 50)], 2)],
                          cracks=[[(112, 56), (116, 70), (110, 84)]]), 0, 0)
    return c.paste(stone(128, 112, [([(4, 86), (3, 66), (76, 6), (106, 3), (116, 18), (112, 38), (46, 100), (16, 104)], 3),
                                    ([(46, 100), (44, 84), (116, 18), (112, 38)], 5),
                                    ([(3, 66), (76, 6), (106, 3), (116, 18), (44, 84), (14, 80)], 2),
                                    ([(3, 66), (76, 6), (106, 3), (102, 7), (76, 12), (9, 68)], 1)],
                         cracks=[[(44, 38), (52, 46), (50, 56), (62, 66)], [(82, 12), (86, 22), (82, 32)], [(20, 84), (24, 98)]], moss=[(20, 44, 50), (86, 102, 8)]), 0, 0)


def across(s, name, canvas, ground, behaviour=0):
    """a slab over a road or a river three wide: one goes through under it, hidden for six steps. Its last row lies before it"""
    from galar_fit import fitted
    way = {(x, y) for x in (3, 4, 5) for y in range(7)}
    over = {(x, y) for x, y in way if y < 6} | {(x, y) for x in range(8) for y in (0, 1)}
    return fitted(s, name, [(canvas, 'bed')], lambda x, y: ground if 3 <= x <= 5 else 'lawn', way, over, behaviour={k: behaviour for k in way},
                  high={k: 1 for k in way} if behaviour else None, on=ground == 'water' and 'p' or 'd', note='the way of three tiles goes through at its columns 3 to 5')


def flat_slab():
    """6 x 4: one that lies flat, thick as a man is tall"""
    return stone(96, 64, [([(4, 44), (4, 26), (22, 6), (72, 3), (92, 18), (92, 40), (66, 58), (20, 60)], 4), ([(4, 26), (22, 6), (72, 3), (92, 18), (66, 36), (18, 38)], 2), ([(4, 27), (18, 39), (20, 60), (4, 45)], 3)],
                 cracks=[[(34, 8), (40, 18), (36, 28), (44, 37), (42, 56)], [(70, 12), (66, 22)]], moss=[(24, 38, 10), (60, 74, 6)])


def grave(kind=0):
    """a gravestone, one wide and two high: 0 upright round, 1 leaning, 2 a broken one, 3 fresh flowers before it"""
    c = Canvas(16, 32, RUIN)
    lean = {1: .2}.get(kind, 0)
    top = 17 if kind == 2 else 8
    for y in range(top, 29):
        k = round((28 - y) * lean - 8 * lean)
        for x in range(2, 14):
            u = abs(x - 7.5)
            if y < top + 6 and kind != 2 and math.hypot(u, y - top - 6) > 6.2:
                continue
            if kind == 2 and y < 18 + (x * 5 % 4):
                continue
            c.dot(x + k, y, '2' if x < 4 else '5' if x > 11 else '3')
    c.outline('K', inside=False)
    if kind != 2:
        for y, a, b in ((15, 5, 10), (18, 5, 10), (21, 5, 8)):
            k = round((28 - y) * lean - 8 * lean)
            c.h_line(a + k, b + k, y, '5')
    c.rect(1, 28, 14, 30, '4').h_line(1, 14, 28, '2').h_line(1, 14, 31, 'K').v_line(0, 28, 30, 'K').v_line(15, 28, 30, 'K')
    for x, y in ((3, 27), (4, 26), (12, 27), (2, 28)):
        c.dot(x, y, 'M')
    if kind == 3:
        c.art(3, 23, ['  1 g  1 ', ' 1g1M1g1 ', '  1MnM1  ', '   MnM   ', '   rrr   '])
    return c


def spruce():
    """two wide and three high: a lone spruce of the Tundra, the sun on its tips; letters of galar_snow.SFIR, colours SPRUCE"""
    from galar_snow import snow_fir
    return snow_fir(0, 32, 47, ((0, 15, 8), (8, 27, 12), (18, 39, 15.4)), .3)


def spruce_colours(shade, tips='a4c868 84ac54 6c9448', greens='5c8c50 447444 335c3c 24443a'):
    return tips.split() + greens.split() + '78aec0 4c86a0 34667e 224a60 8c6448'.split() + [shade, '1e3034', shade]


def snow_run(x, y, near):
    """the snow of the higher lands runs out over the meadow in tongues; letters of galar_snow.MELT"""
    from galar import turf
    from grounds import cut_corner, depth
    if cut_corner(x, y, near, 7):
        return None
    d, side = depth(x, y, near)
    k = x if side in ('n', 's') else y
    d -= (0, 0, 1, 2, 2, 3, 2, 2, 1, 1, 0, 1, 2, 1, 1, 0)[k % 16] if len(side) == 1 else 2 if side else 0
    if d < 0:
        return None
    if d == 0 and side:
        return ('G' if (x * 3 + y * 5) % 7 < 2 else 'E') if side in ('s', 'se') else '4'
    if d == 1:
        return '3' if side in ('s', 'e', 'se') else '2'
    if d in (3, 4) and (x * 5 + y * 3) % 13 == 0:
        return 'g'                                                 # a blade that looks out where the snow is thin
    return {12: '1', 13: '2', 14: '3', 15: '4'}.get(int(turf().px[y, x]), '2')


def meadow(s, snow=True, water=True):
    """what every map of the meadow has: `. , ; d p T C m v < > S`, `w` the snow of the N edge, the dens. Banks: 'den', 'den 2', 'spruce', 'melt'"""
    from build import Layer
    from galar import dirt, grass, hills, lake, trees
    from galar_snow import MELT
    from galar_things import den
    from grounds import letter
    s.letters['.'] = {'name': 'meadow', 'fill': [s.metatile(s.grounds['lawn'], [0] * 4, 0)]}
    grass(s)
    if snow:
        s.letters['w'] = letter(s, 'snow running out over the meadow', 'melt', MELT, snow_run)
        s.letters['w']['fill'] = [s.letters['w']['blob'][4]]                                            # for the treetops only
    dirt(s)
    if water:
        lake(s)
    trees(s, spruce, 'spruce', '.,;w' if snow else '.,;', name='spruces')
    s.letters.get('w', {}).pop('fill', None)
    hills(s)
    for name, light, bank, over in (('den', '', 'den', 0), ('den red', 'red', 'den', 2), ('den purple', 'red', 'den 2', 2)):
        s.thing(name, [Layer(den(light), bank)], over, on=True, note='its lower three rows lie where the dark one lies; the shaft of light is over the player' if over else 'a ring of stones; solid')
    return s



def banks(snow=True):
    from galar_snow import MELT_COLOURS
    from galar_things import DEN_COLOURS
    d = list(DEN_COLOURS)
    d[7:11] = d[11:15]
    return {'den': DEN_COLOURS, 'den 2': d, 'spruce': spruce_colours(MEADOW['lawn'][2]), 'bed': BED_COLOURS, **({'melt': MELT_COLOURS[:11] + MEADOW['lawn']} if snow else {})}


def plank_bridge(high=5, wide=5):
    """old planks over a stream that runs east to west: three tiles to walk between two rails, so five wide; its first and last row lie on
    the banks; letters of RUIN"""
    c, m, n = Canvas(wide * 16, high * 16, RUIN), wide * 16 - 1, high * 16 - 1
    for y in range(4, n - 1):
        for x in range(14, m - 13):
            out = (y // 8 * 5 % 3) - 1 if y > 7 else 0                                                  # no plank as long as the next
            if 14 - out <= x + 1 and x <= m - 14:
                c.dot(x, y, 'K' if y % 8 == 3 else 'r' if y % 8 == 2 else '2' if y % 8 == 4 else 'g')
    c.h_line(14, m - 14, n - 2, 'K')
    for x, y in ((22, 14), (52, 30), (34, 46), (58, 62), (24, 62)):                                     # a split plank here and there
        if y < n:
            c.h_line(x, x + 6, y, 'r')
    for x in (6, m - 11):
        c.box(x, 2, x + 5, n - 4, 'K', 'g').v_line(x + 1, 3, n - 5, '1').v_line(x + 4, 3, n - 5, 'r')
        for y in range(0, n - 8, 16):
            c.box(x - 1, y, x + 6, y + 9, 'K', 'g').rect(x, y + 1, x + 5, y + 3, '1').v_line(x + 5, y + 4, y + 8, 'r').v_line(x + 4, y + 4, y + 8, 'r')
    return c


def step_stones(wide=3, high=3):
    """flat stones that lie just out of the water, one to a step; letters of RUIN"""
    c = Canvas(wide * 16, high * 16, RUIN)
    for j in range(high):
        for i in range(wide):
            cx, cy, rx, ry = i * 16 + 7.5, j * 16 + (7 if (i + j) % 2 else 8), 6.6, 5.4
            for y in range(j * 16, j * 16 + 16):
                for x in range(i * 16, i * 16 + 16):
                    d = math.hypot((x - cx) / rx, (y - cy) / ry)
                    e = math.hypot((x - cx) / (rx + 1), (y - cy - 2) / (ry + .6))
                    if d <= 1:
                        c.dot(x, y, 'K' if d > .84 else '1' if x - cx + 2 * (y - cy) < -7 else '3' if x - cx + 2 * (y - cy) > 8 else '2')
                    elif e <= 1.02 and y > cy:
                        c.dot(x, y, '5' if e < .9 else 'b')
    return c


def cave_mouth():
    """3 x 3: a hole in a rock face, a few stones at its foot; letters of RUIN"""
    c = Canvas(48, 48, RUIN)
    d = lambda x, y: math.hypot((x - 23.5) / 19, (min(y, 26) - 26) / 23)
    for y in range(48):
        for x in range(48):
            a = d(x, y) * 19
            if a < 20:
                c.dot(x, y, 'K' if a < 15 - (y > 40) else '6' if a < 16.5 else ('2' if y < 20 else '3') if a < 19 and (x // 5 + y // 6) % 4 else '4' if a < 19 else 'K')
    for x, y, r in ((6, 43, 5), (41, 42, 6), (13, 45, 3)):
        for b in range(y - r, min(48, y + r)):
            for a in range(max(0, x - r), min(48, x + r)):
                e = math.hypot((a - x) / r, (b - y) / r)
                if e < 1:
                    c.dot(a, b, 'K' if e > .82 else '1' if a - x + b - y < -r * .4 else '3' if a - x + b - y < r * .5 else '5')
    return c


def standing_in_water(s, name, canvas, bank='bed'):
    from galar_things import in_water
    in_water(s, name, wash(canvas), bank)


# ---- the graveyard ------------------------------------------------------------------------------------------------------------------------

GLOOM = {'lawn': 'a0ac8c 889878 6c7c64 505f50'.split(), 'leaf': {1: 'a4b07c', 2: '748460', 3: '4c5c48', 4: '2c3834'}, 'way': {1: 'c8b89c', 2: 'b0a088', 3: '948470', 4: '7c6c5c'},
         'wall': {7: '788868', 8: '5c6c54'}, 'fir': {1: '7c9080', 2: '586c60', 3: '3c5048', 4: '283834'}}
# as BED_COLOURS, the stone cold and grey, the flowers' three colours last
YARD_COLOURS = '2c2c38 dcdcd8 b8bcbc 989ca0 7c7e88 5c5e6c 42444f'.split() + '98a86c 6c7c50 4c5c40'.split() + GLOOM['lawn'][2:] + 'e06c88 9c9cd8 f4e084'.split()


def claw_tree(w=3, h=4):
    """a bare old tree, its boughs like fingers, three wide and four high; letters of RUIN"""
    W, H = w * 16, h * 16
    c = Canvas(W, H, RUIN)
    limbs = [((23, 58), (22, 44), 5.2), ((22, 44), (25, 32), 4.2), ((25, 32), (21, 20), 2.8), ((21, 20), (25, 10), 1.6), ((25, 10), (23, 4), .7),
             ((22, 42), (11, 34), 2.6), ((11, 34), (6, 24), 1.7), ((6, 24), (8, 15), .8), ((11, 34), (3, 34), 1), ((6, 25), (2, 19), .7),
             ((25, 34), (36, 27), 2.4), ((36, 27), (41, 17), 1.5), ((41, 17), (39, 8), .7), ((36, 27), (45, 27), .9), ((41, 18), (46, 13), .7),
             ((21, 21), (13, 14), 1.1), ((13, 14), (13, 7), .7), ((24, 14), (32, 8), .9), ((32, 8), (32, 3), .6)]
    for (x0, y0), (x1, y1), r in limbs:
        n = int(max(abs(x1 - x0), abs(y1 - y0)) * 2)
        for i in range(n + 1):
            x, y, q = x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r * (1 - .22 * i / n)
            for b in range(int(y - q), int(y + q) + 1):
                for a in range(int(x - q), int(x + q) + 1):
                    if math.hypot(a - x, b - y) <= q or (a, b) == (int(x), int(y)):
                        c.dot(a, b, '3' if a - x < -q * .35 else '4' if a - x < q * .35 else '5')
    for x0, x1, y in ((16, 20, 59), (25, 31, 59), (13, 16, 61), (30, 34, 61), (20, 26, 60)):
        c.h_line(x0, x1, y, '4').h_line(x0, x1, y + 1, '5')
    c.outline('K', inside=False)
    under = Canvas(W, H, RUIN)
    for y in range(54, 64):
        for x in range(W):
            if math.hypot((x - 26) / 17, (y - 59.5) / 4) < 1:
                under.dot(x, y, 's')
    return under.paste(c, 0, 0)


def lone_grave():
    """2 x 3: the one grave somebody still comes to: a tall stone with a round head, fresh flowers in front"""
    c = Canvas(32, 48, RUIN)
    for y in range(4, 40):
        for x in range(5, 27):
            if y < 15 and math.hypot(x - 15.5, y - 15) > 10.6:
                continue
            c.dot(x, y, '1' if x < 7 else '5' if x > 24 else '2')
    c.outline('K', inside=False)
    for y in range(9, 26):                                                                                # a round boss on it, a hoof print cut in
        for x in range(8, 24):
            d = math.hypot(x - 15.5, y - 16)
            if 5 < d < 6.6 and not (y > 19 and abs(x - 15.5) < 3):
                c.dot(x, y, '5')
    for y, a, b in ((27, 10, 21), (30, 10, 21), (33, 12, 19)):
        c.h_line(a, b, y, '4')
    c.box(2, 38, 29, 45, 'K', '3').h_line(3, 28, 39, '1').h_line(3, 28, 44, '5')
    for x, y in ((5, 41), (9, 42), (14, 41), (18, 42), (23, 41), (27, 42)):                              # flowers lie along the foot, leaves under them
        c.rect(x - 2, y + 1, x + 1, y + 3, 'M').h_line(x - 2, x + 1, y + 4, 'n')
    for x, y, k in ((5, 40, 'r'), (10, 41, 'g'), (15, 39, 'r'), (20, 41, 'b'), (25, 40, 'r'), (28, 42, 'g')):
        c.rect(x - 1, y - 2, x + 1, y + 2, k).rect(x - 2, y - 1, x + 2, y + 1, k).rect(x - 1, y - 1, x, y, '1' if k != 'g' else 'r')
    return c


def gate_posts():
    """5 x 3: two pillars of the graveyard's wall with a stone ball on each; the way of three tiles goes between"""
    c = Canvas(80, 48, RUIN)
    for x0 in (1, 65):
        c.box(x0, 16, x0 + 13, 46, 'K', '3').rect(x0 + 1, 17, x0 + 3, 45, '2').rect(x0 + 11, 17, x0 + 12, 45, '5')
        for y in (25, 34):
            c.h_line(x0 + 1, x0 + 12, y, '5')
        c.box(x0 - 1, 12, x0 + 14, 17, 'K', '2').h_line(x0, x0 + 13, 13, '1')
        for y in range(2, 12):
            for x in range(x0 + 1, x0 + 13):
                d = math.hypot(x - x0 - 6.5, y - 6.8)
                if d < 5.6:
                    c.dot(x, y, 'K' if d > 4.6 else '1' if x - x0 - 6.5 + y - 6.8 < -2.4 else '3' if x - x0 - 6.5 + y - 6.8 < 3 else '5')
    return c


def mist(x, y, near):
    """fog that lies on the grass, long pale streaks drifting in it"""
    from galar_woods import wisps
    k = wisps(x, y, near)
    if k != 'g' and k != 'G':
        return k
    if y in (3, 4) and (x + 3 * (y == 4)) % 16 < 9 or y in (11, 12) and (x + 8 - 3 * (y == 12)) % 16 < 7:
        return 'a'
    return 'g'
