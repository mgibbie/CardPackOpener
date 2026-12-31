"""The CORONET HIGHLANDS' own things: two old statues, a bridge of planks high over a river, ropes and iron
hooks in the rock, rocks that a fall comes down on."""
import math

from build import Layer
from canvas import Canvas
from hisui import KIT, ROCK, SEA
from hisui_heights import wetted
from hisui_mass import Egg, grain, mass, moss


# ---- the two statues ---------------------------------------------------------------------------------------------------------------------

def plinth(c, x0, x1, y0, y1):
    c.box(x0, y0, x1, y1, 'K', 't').h_line(x0 + 1, x1 - 1, y0 + 1, 's').h_line(x0 + 1, x1 - 1, y0 + 4, 'v').h_line(x0 + 1, x1 - 1, y0 + 3, 's' )
    c.rect(x1 - 5, y0 + 1, x1 - 1, y1 - 1, 'u').v_line(x1 - 1, y0 + 1, y1 - 1, 'v').h_line(x0 + 1, x1 - 1, y1 - 1, 'v').h_line(x0 + 1, x1 - 1, y0 + 4, 'v')
    return c


def standing_statue():
    """a stout figure with a great nose, a comb of iron under it and a flat hat, on a block; 4 x 4 [the pose is ours]"""
    c = Canvas(64, 64, ROCK)
    plinth(c, 8, 55, 50, 62)
    mass(64, 64, [Egg(31.5, 34, 23, 18, 0, 0, 2.7), Egg(9, 39, 6, 9, -2), Egg(54, 39, 6, 9, -2), Egg(31.5, 14, 21, 6, 24, 0, 2.6), Egg(31.5, 9, 11, 7, 24, 0, 2.6),
                  Egg(31.5, 31, 6, 9, 22, 0, 2.2)], c=c, seam='v')
    for side in (-1, 1):                                                # deep, tired eyes
        for k, (dx, dy, n) in enumerate(((9, 25, 6), (9, 26, 7), (10, 27, 5))):
            a = 31.5 + side * dx
            c.h_line(round(min(a, a + side * n)), round(max(a, a + side * n)), dy, 'x' if k else 'K')
        c.dot(round(31.5 + side * 12), 26, 's')
    for x in range(12, 52):                                             # the comb of filings under the nose
        n = 41 + round(abs(x - 31.5) * .12) + (0, 3, 1, 4, 2)[x % 5]
        if abs(x - 31.5) > 2:
            for y in range(39 + round(abs(x - 31.5) * .1), n + 2):
                c.dot(x, y, 'x' if y > n else 'v' if x % 5 in (1, 3) else 'u')
    grain(c, [(14, 31, 5, 2), (17, 34, 4, 1), (45, 20, 6, 2), (43, 47, 6, 0), (24, 12, 4, 2), (12, 57, 6, 0), (30, 58, 9, 0), (34, 55, 3, 1)], 'v', 'stu')
    return moss(c, [(15, 50, 5), (44, 12, 5), (50, 58, 4), (13, 41, 3), (38, 50, 3)])


def fallen_statue():
    """the other one: a round figure with long ears and a curl on its brow, on its back in the grass, broken off its block; 5 x 3"""
    c = Canvas(80, 48, ROCK)
    mass(80, 48, [Egg(70, 36, 8, 8, 0, 16, 5.)], c=c, seam='v')
    # drawn upright round (0, 0) and laid down to the left: head at the left, feet at the right
    e = [Egg(38, 30, 14, 15, 0, 0, 2.2), Egg(38, 15, 12, 10, 5), Egg(29, 3, 3.6, 9, 3, -22), Egg(47, 3, 3.6, 9, 3, 22), Egg(38, 8, 4, 4.5, 14, 20), Egg(26, 27, 4, 7, 8, 38), Egg(50, 27, 4, 7, 8, -38),
         Egg(31, 45, 5, 4.5, 7), Egg(45, 45, 5, 4.5, 7)]
    body = mass(80, 80, e, turn=-82, mid=(38, 26), seam='v')
    for y in range(48):
        for x in range(80):
            if y + 0 < 80 and body.px[min(79, y), x] and y < 46:
                c.px[y, x] = body.px[y, x]
    return body, c


def laid():
    """the fallen one with its weeds"""
    _, c = fallen_statue()
    for x, y, i in ((23, 19, 'K'), (24, 19, 'x'), (25, 19, 'K'), (23, 32, 'K'), (24, 32, 'x'), (25, 32, 'K'), (28, 25, 'v'), (29, 26, 'v'), (28, 27, 'v')):        # its face looks up at us
        c.dot(x, y, i)
    grain(c, [(40, 16, 6, 2), (44, 20, 5, 1), (52, 33, 6, 2), (18, 25, 4, 1), (68, 32, 5, 2)], 'v', 'stu')
    return moss(c, [(40, 34, 5), (56, 22, 4), (30, 14, 3), (70, 30, 4)])


# ---- the bridge of planks ----------------------------------------------------------------------------------------------------------------

def high_bridge(long=6):
    """(its shade, the bridge): planks on two poles, 3 wide, from N to S; first and last row lie on the rims. Its shade is small and far to the side, for the water is
    deep below. The rows between are alike"""
    h = long * 16
    c, shade = Canvas(48, h, KIT), Canvas(48, h, SEA)
    for y in range(2, h - 2):
        k = y % 8
        for x in range(6, 42):
            end = (0, 1, 0, 2, 1, 0, 1, 0)[(y // 8) % 2 * 2]
            if x < 8 + end or x > 39 - end:
                continue
            c.dot(x, y, 'K' if k == 7 else 'u' if k == 6 or (x * 3 + y // 8 * 7) % 19 == 4 and k > 2 else 't' if k < 2 else 'T')
    for y in range(h):                                                  # two poles under the planks' ends, a rope over them
        for x in (4, 41):
            c.rect(x - 1, y, x + 4, y, 0) if 0 else None
            c.dot(x, y, 'K').dot(x + 1, y, 't').dot(x + 2, y, 'u').dot(x + 3, y, 'K')
    for y0 in (2, h - 14):                                              # stout posts at the four corners
        for x in (2, 40):
            c.box(x, y0, x + 6, y0 + 11, 'K', 'T').rect(x + 1, y0 + 1, x + 5, y0 + 3, 't').h_line(x + 1, x + 5, y0 + 4, 'K').v_line(x + 5, y0 + 5, y0 + 10, 'u').h_line(x + 1, x + 5, y0 + 7, 'y')
    return shade, c


# ---- ropes and hooks ---------------------------------------------------------------------------------------------------------------------

def rope(c, x0, y0, x1, y1, sag=3):
    n = max(abs(x1 - x0), abs(y1 - y0)) * 2
    for k in range(n + 1):
        t = k / n
        x, y = round(x0 + (x1 - x0) * t), round(y0 + (y1 - y0) * t + math.sin(t * math.pi) * sag)
        c.dot(x, y + 1, 'K')
    for k in range(n + 1):
        t = k / n
        x, y = round(x0 + (x1 - x0) * t), round(y0 + (y1 - y0) * t + math.sin(t * math.pi) * sag)
        c.dot(x, y, 'y' if (x + y) % 3 else 'T')
    return c


def hook(c, x, y):
    """an iron eye driven into the rock"""
    return c.art(x - 3, y - 3, ['  KKK  ', ' KvvVK ', 'KvK KVK', 'KvK KVK', ' KVVVK ', '  KKK  '])


def tent_ropes(way=1):
    """from a hook high in the wall down to a peg in the ground, 2 x 3, laid beside a tent"""
    c = Canvas(32, 48, KIT)
    x0, x1 = (6, 27) if way > 0 else (25, 4)
    rope(c, x0, 8, x1, 42, 2)
    hook(c, x0, 6)
    return c.rect(x1 - 1, 38, x1 + 1, 46, 'K').v_line(x1, 39, 45, 't')


def wall_ropes(wide=4):
    """a hand rope along a face of rock, on iron hooks, wide x 1"""
    c = Canvas(wide * 16, 16, KIT)
    for k in range(wide // 2):
        rope(c, 5 + k * 32, 6, 5 + k * 32 + 22 if k == wide // 2 - 1 else 37 + k * 32, 6, 5)
    for k in range(wide // 2):
        hook(c, 5 + k * 32, 5)
    hook(c, wide * 16 - 6, 5)
    return c


def on_lawn(stone, wet, ink='L'):
    """foam and stone in one piece leave no room for the lawn below: the foam's bank holds the lawn's plain colour, painted in"""
    for b in range(0, wet.h, 8):
        for a in range(0, wet.w, 8):
            if wet.px[b:b + 8, a:a + 8].any() and stone.px[b:b + 8, a:a + 8].any():
                for y in range(b, b + 8):
                    for x in range(a, a + 8):
                        if not wet.px[y, x]:
                            wet.dot(x, y, ink)
    return wet


# ---- where a fall comes down on rock -----------------------------------------------------------------------------------------------------

def fall_rocks():
    """(rocks, foam): 4 x 2, boulders in the water under a fall: it breaks on them and runs off white between them"""
    c = mass(64, 32, [Egg(11, 19, 9, 8, 0, 0, 2.4), Egg(52, 18, 10, 9, 0, 0, 2.4), Egg(31, 20, 11, 8, 3, 0, 2.4), Egg(22, 26, 5, 4, 8), Egg(42, 26, 6, 4.5, 8)], ramp='abcde', seam='f')
    wet = Canvas(64, 32, SEA)
    for x in range(8, 56):
        n = 6 + (0, 2, 4, 3, 1, 0, 3, 5, 4, 2)[x % 10] + (6 if 17 < x < 46 else 0) - (4 if x < 14 or x > 50 else 0)
        for y in range(0, n):
            wet.dot(x, y, '*' if y > n - 4 or (x + y) % 5 < 2 else 's' if y > n - 7 else 'w')
    ink = c.px.copy()
    for y in range(1, 32):                                                  # a white line of foam round their feet
        for x in range(64):
            if not ink[y, x] and y > 14 and (ink[y - 1, x] or ink[y - 2, x] and x % 5 or x and ink[y, x - 1] and y > 19 or x < 63 and ink[y, x + 1] and y > 19):
                c.dot(x, y, '*')
    for y in range(0, 32, 8):                                               # the water, foam and a rock are one picture too many
        for x in range(0, 64, 8):
            if c.px[y:y + 8, x:x + 8].any():
                here = wet.px[y:y + 8, x:x + 8]
                rock = c.px[y:y + 8, x:x + 8]
                rock[(rock == 0) & (here > 0)] = ROCK['*']
                here[:] = 0
    return c, wet


# ---- the rock that hums ------------------------------------------------------------------------------------------------------------------

PIPES = (12, 26, 5, 0), (21, 13, 5, 2), (32, 3, 6, 1), (43, 9, 5, 0), (52, 21, 5, 2)          # middle, top, half width, which of its holes is large


def humming_rock():
    """4 x 5: five upright shafts of rock grown together like the pipes of an organ; the wind has worn holes through them, and they hum"""
    c = Canvas(64, 80, ROCK)
    for n in (4, 0, 3, 1, 2):
        mid, top, r, big = PIPES[n]
        foot = 70 + (4 if n in (1, 2, 3) else 0)
        for y in range(top, foot + 1):
            for x in range(-r - 1, r + 2):
                cut = round(abs(x + 2) * .5)                               # the head is cut aslant, its face lit
                if y < top + cut:
                    continue
                if abs(x) == r + 1 or y == top + cut or y == foot:
                    k = 'K'
                elif y < top + cut + 3:
                    k = 'a'
                else:
                    k = 'a' if x == -r + 1 else 'b' if x < -r // 2 + 1 else 'c' if x < 1 else 'd' if x < r - 1 else 'e'
                    if (y + n * 5) % 17 == 0 and x > -r + 1:
                        k = 'e'
                    if (y + n * 5) % 17 == 1 and x < 1:
                        k = 'a'
                c.dot(mid + x, y, k)
        for k, y in enumerate((top + 13, top + 27, top + 42)):
            if y > 58:
                continue
            rx, ry = (3.2, 5) if k == big else (2.2, 3)
            for q in range(-7, 8):
                for p in range(-5, 6):
                    d = (p / rx) ** 2 + (q / ry) ** 2
                    if d <= 1:
                        c.dot(mid + p, y + q, 'x')
                    elif d <= (1.5 if k == big else 1.8) and abs(p) < r:
                        c.dot(mid + p, y + q, 'f' if p + q < 0 else 'a')
    foot = mass(64, 80, [Egg(8, 70, 7, 6, 3), Egg(56, 71, 7, 6, 3), Egg(20, 74, 6, 4, 5), Egg(45, 75, 7, 4, 5), Egg(32, 75, 6, 4, 6)], ramp='abcde', seam='f')
    return moss(c.paste(foot, 0, 0), [(9, 66, 4), (46, 73, 4), (28, 73, 3), (19, 66, 3)], 'abcd')


# ---- doors in the cliff, framed in cut stone ---------------------------------------------------------------------------------------------

def stone_door(shut=''):
    """An old door in the wall of the rock, 5 x 3, foot on foot: two square posts and a lintel of the pale stone, worn; `shut`: '' the dark, 'fallen' rock
    has come down in it, 'slab' one great slab without a handle, a ring cut in it"""
    from hisui_kit import rock_face
    c = rock_face(5, 3)
    c.rect(8, 6, 71, 47, 'K')
    for x0 in (9, 57):                                                  # the posts: three stones each
        for y0, y1 in ((15, 24), (26, 35), (37, 46)):
            c.rect(x0, y0, x0 + 13, y1, 's').h_line(x0, x0 + 12, y0, '*').v_line(x0, y0, y1, '*').v_line(x0 + 12, y0 + 1, y1, 't').v_line(x0 + 13, y0, y1, 'u').h_line(x0, x0 + 13, y1, 'u')
    c.rect(9, 7, 70, 13, 's').h_line(9, 69, 7, '*').h_line(9, 70, 12, 't').h_line(9, 70, 13, 'u')
    for x in (30, 50):
        c.v_line(x, 7, 13, 'v').v_line(x + 1, 8, 12, '*')
    c.rect(9, 11, 12, 13, 'K').dot(12, 11, 'u').rect(66, 7, 70, 8, 'K').dot(66, 9, 'K')         # corners that broke off
    c.rect(23, 14, 56, 47, 'x').h_line(23, 56, 14, 'f').h_line(23, 56, 15, 'f')
    if shut == 'slab':
        c.rect(24, 16, 55, 46, 't').h_line(24, 54, 16, 's').v_line(24, 16, 46, 's').v_line(25, 17, 46, 's').v_line(55, 16, 46, 'v').v_line(54, 17, 46, 'u').h_line(24, 55, 46, 'v')
        for y in range(16, 47):
            for x in range(24, 56):
                d = math.hypot(x - 39.5, (y - 30) * 1.0)
                if 7.4 < d < 10.2:
                    c.dot(x, y, 'v' if x + y < 69 else '*')
                elif d < 2.6:
                    c.dot(x, y, 'v')
        for x, y in ((44, 17), (45, 18), (45, 19), (46, 20), (34, 45), (34, 44), (33, 43)):
            c.dot(x, y, 'u')
    elif shut:
        from hisui_plants import stone
        for n, (x, y, r) in enumerate(((29, 22, 6), (42, 20, 7), (51, 24, 5), (35, 31, 7), (49, 34, 7), (28, 41, 6), (40, 42, 7), (52, 43, 5))):
            stone(c, x, y, r, r - 1.2, seed=n % 2)
    else:
        c.rect(26, 45, 53, 47, 'f').h_line(28, 51, 47, 'e').h_line(28, 51, 45, 'e')
    return moss(c, [(14, 8, 4), (61, 26, 4), (12, 37, 3), (46, 8, 3)], 'stu*')


# ---- the still pool ----------------------------------------------------------------------------------------------------------------------

def moon_in_water():
    """the full moon, seen in still water, 4 x 3: a pale disc cut by ripples, its light running out to both sides"""
    c = Canvas(64, 48, SEA)
    for y in range(48):
        for x in range(64):
            d = math.hypot(x - 31.5, y - 23.5)
            slip = (0, 1, 2, 1, 0, -1, -2, -1)[y // 3 % 8]
            if math.hypot(x - 31.5 - slip, y - 23.5) < 17 and y % 9 != 4:
                c.dot(x, y, '*' if d < 14.5 else 'w')
            elif 19.5 < d < 21 and (x + y) % 4 and abs(y - 23.5) < 17:
                c.dot(x, y, 'q')
    for x, y, r in ((25, 17, 3), (36, 21, 2.4), (29, 29, 3), (38, 31, 1.8), (22, 25, 1.6)):
        for j in range(-3, 4):
            for i in range(-3, 4):
                if math.hypot(i, j) <= r and c.get(x + i, y + j):
                    c.dot(x + i, y + j, 'w')
    for x, y, n in ((3, 20, 7), (6, 26, 5), (54, 22, 7), (53, 28, 5)):
        c.h_line(x, x + n, y, 'w')
    return c


def dancing_ring(w=7, h=5):
    """a ring of pale little toadstools and star flowers in the grass, trodden in the middle; one walks all over it"""
    from hisui import LEAF
    c = Canvas(w * 16, h * 16, LEAF)
    mx, my, rx, ry = w * 8 - .5, h * 8 - .5, w * 8 - 9, h * 8 - 8
    for n in range(18):
        a = n / 18 * math.tau
        x, y = round(mx + math.cos(a) * rx), round(my + math.sin(a) * ry)
        if n % 3 == 1:
            c.art(x - 2, y - 2, ['  *  ', ' *y* ', '*yyy*', ' *y* ', '  *  ']).h_line(x - 1, x + 2, y + 3, 'G')
        else:
            c.art(x - 4, y - 6, ['  KKKK  ', ' K**ppK ', 'K*ppp*pK', 'Kpp*pppK', 'KpppppaK', ' KKooKK ', '  KooK  ', '  KooK  ']).h_line(x - 2, x + 5, y + 2, 'E')
    return c


def bells(kind=0):
    """tall purple bells in a clump, dark leaves at their feet; three pictures, their feet at unlike heights"""
    from hisui import LEAF
    c = Canvas(16, 16, LEAF)
    for x, y, h in (((3, 14, 10), (8, 12, 9), (12, 15, 11)), ((2, 11, 8), (7, 15, 11), (13, 13, 9)), ((4, 15, 9), (9, 13, 11), (14, 15, 8)))[kind]:
        c.art(x - 3, y - 2, ['d  d  d', 'Dd d dD', ' DdDdD '])
        for k in range(h):
            wide = 1 if k < 3 else 2 if k > h - 5 or k % 2 else 1
            if k < 3:
                c.dot(x, y - k, 'd')
                continue
            for i in range(-1, wide):
                c.dot(x + i, y - k, 'K' if (k + i) % 3 == 0 and i == 1 else 'p' if (k + i) % 3 else '*')
        c.dot(x, y - h, 'p')
    return c
