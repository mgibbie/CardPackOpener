"""What stands in the open country of the four islands, drawn in the rock's own palette or in General's leaves, so that it costs no palette:
ruins of mud brick, stone guardians, cracks that glow, vents, giant leaves, mossy boulders, the hollow tree where people battle."""
import math

from canvas import Canvas
from country import stone
from gymkit import ellipse
from grounds import LEAF, ROCK, STONE
from plants import clump, FRONT, frond, MID, ring

N, E, S, W = 1, 2, 4, 8
WARM = {STONE[a]: ROCK[b] for a, b in (('*', 'p'), ('a', 'P'), ('b', 'q'), ('c', 'Q'), ('d', 'r'), ('K', 'K'))}


def standing(w, h, seed=0, lean=0):
    """one of the Kalos stones, in the rock's colours"""
    a = stone(w, h, seed, lean)
    c = Canvas(a.w, a.h, ROCK)
    for old, new in WARM.items():
        c.px[a.px == old] = new
    return c


def brick(x, y, light='P', mid='q', joint='Q'):
    row, ry = divmod(y, 5)
    rx = (x + row * 4) % 8
    return joint if ry == 4 or rx == 7 else light if ry == 0 or rx == 0 and ry < 3 else mid


def ruin_wall(near):
    """a low wall of mud brick, its top worn, its open ends broken off"""
    c = Canvas(16, 16, ROCK)
    n, e, s, w = near & N, near & E, near & S, near & W
    x0, x1 = 0 if w else 3, 15 if e else 12
    if n or s and not (e or w):
        c.rect(3, 0 if n else 2, 12, 15 if s else 8, 'P').v_line(3, 0 if n else 2, 15, 'K').v_line(12, 0 if n else 2, 15, 'K').v_line(4, 0 if n else 3, 15, 'p').v_line(11, 0 if n else 3, 15, 'Q')
        for y in range(1 if n else 5, 16, 5):
            c.h_line(5, 11, y, 'Q')
    if s and (e or w):
        c.rect(3, 6, 12, 15, 'P').v_line(3, 6, 15, 'K').v_line(12, 6, 15, 'K').v_line(4, 6, 15, 'p').v_line(11, 6, 15, 'Q')
    if e or w or not s:
        c.rect(x0, 1, x1, 6, 'P').h_line(x0, x1, 1, 'K').h_line(x0, x1, 2, 'p')
        for x in range(x0, x1 + 1):
            if x % 8 == 5:
                c.v_line(x, 3, 6, 'Q')
        if not s:
            c.fill(lambda x, y: x0 <= x <= x1 and 7 <= y <= 14, lambda x, y: brick(x, y - 7, 'q', 'Q', 'r')).h_line(x0, x1, 7, 'r').h_line(x0, x1, 15, 'K')
        else:
            for side, a, b in ((w, x0, 2), (e, 13, x1)):
                if side:
                    c.fill(lambda x, y: a <= x <= b and 7 <= y <= 14, lambda x, y: brick(x, y - 7, 'q', 'Q', 'r')).h_line(a, b, 7, 'r').h_line(a, b, 15, 'K')
        if n:
            c.rect(4, 0, 11, 3, 'P').v_line(3, 0, 1, 'K').v_line(12, 0, 1, 'K').v_line(4, 0, 2, 'p').v_line(11, 0, 2, 'Q')
        if not w:
            c.v_line(x0, 1, 15, 'K').dot(x0, 1, 0).dot(x0 + 1, 1, 0).dot(x0 + 1, 2, 'K').dot(x0, 2, 0)
        if not e:
            c.v_line(x1, 1, 15, 'K').dot(x1, 1, 0).dot(x1 - 1, 1, 0).dot(x1 - 1, 2, 'K').dot(x1, 2, 0)
    return c


def pillar(broken=False):
    """a round pillar of stacked drums, one wide; three high, or two when it is broken off"""
    h = 32 if broken else 48
    c = Canvas(16, h, ROCK)
    top = 8 if broken else 9
    for y in range(top, h - 5):
        for k, t in enumerate('KpPqqQQrK'):
            c.dot(3 + k, y, t)
        if (y - top) % 9 == 8:
            c.h_line(4, 10, y, 'r').h_line(4, 9, y + 1, 'p')
    c.box(1, h - 6, 13, h - 1, 'K', 'q').h_line(2, 12, h - 5, 'p').h_line(2, 12, h - 2, 'r').dot(1, h - 6, 0).dot(13, h - 6, 0)
    if broken:
        for x, d in enumerate((2, 0, 1, 3, 5, 4, 6)):
            c.rect(4 + x, top, 4 + x, top + d - 1, 0) if d else None
            c.dot(4 + x, top + d, 'K').dot(4 + x, top + d + 1, 'p')
        c.dot(3, top, 0).dot(3, top + 1, 0).rect(11, top, 11, top + 5, 0)
    else:
        c.box(1, 2, 13, 8, 'K', 'P').h_line(2, 12, 3, 'p').h_line(2, 12, 7, 'Q').h_line(4, 10, 9, 'r').dot(1, 8, 0).dot(13, 8, 0)
    return c


def arch():
    """a gate of mud brick, four wide and four high; the way goes under it, two wide"""
    c = Canvas(64, 64, ROCK)
    c.fill(lambda x, y: 2 <= x <= 61 and 8 <= y <= 63, lambda x, y: brick(x, y - 8))
    c.fill(lambda x, y: x > 55 and y > 8 and x <= 61, lambda x, y: brick(x, y - 8, 'q', 'Q', 'r'))
    c.box(2, 8, 61, 63, 'K').box(0, 2, 63, 9, 'K', 'P').h_line(1, 62, 3, 'p').h_line(1, 62, 8, 'Q').h_line(3, 60, 10, 'r').h_line(3, 60, 11, 'Q')
    for x in range(6, 60, 12):                              # a band of suns and steps
        c.box(x, 14, x + 7, 20, 'r', 'P').art(x + 2, 15, [' KK ', 'KppK', 'KppK', ' KK '])
    for y in range(24, 64):
        for x in range(12, 52):
            d = math.hypot(x - 31.5, (y - 42) * 1.1) if y < 42 else abs(x - 31.5)
            if d < 16:
                c.dot(x, y, 0 if y >= 48 else 'K' if y < 30 else 'R')
            elif d < 17.2:
                c.dot(x, y, 'K')
            elif d < 20:
                c.dot(x, y, 'p' if (x + y) % 6 else 'Q')
    for y in range(28, 48):                                 # shade under the vault
        for x in range(17, 47):
            if math.hypot(x - 31.5, (y - 42) * 1.1) < 15.5 or y >= 42 and 17 <= x <= 46:
                c.dot(x, y, 0 if y > 40 else 'K' if y < 36 else 'R')
    return c


GUARD = [                      # the left half of a stone beast that sits and watches
    '....KKK.........', '...KpPQK..KKKKKK', '...KpqqQKKppPPPP', '...KPqqKpPPPqqqq', '....KQKpPPqqqqqq', '....KKpPPqqqqqqq', '....KpPPqKKKqqqq', '....KpPqKewqKqqq', '....KpPqKwwKKqqq',
    '....KPPqqKKqqqqq', '....KPPqqqqqqKKK', '....KqPqqqqqKrrr', '.....KqPqqqqqKKK', '.....KqPPqKKqqqq', '......KqPPqqKKKK', '.....KKKqqqqqqqq', '....KpPKKKQQQQQQ', '...KpPPPqKKKKKKK', '...KpPPqqqKpPPPP', '..KpPPqqqqKpPqqq',
    '..KpPPqqqQKPqqqq', '..KpPqqqqQKPqqqq', '..KPPqqqQQKqqqqq', '..KPPqqqQrKqqqqQ', '..KPKPqKQrKqqqQQ', '..KKPKPKKKKKKKKK', '.KpPPPPPPPPPPPPP', '.KpPqqqqqqqqqqqq', '.KQQQQQQQQQQQQQQ', '.KrrrrrrrrrrrrrQ', '.KKKKKKKKKKKKKKK', '................']


def guardian():
    """a stone beast on its block, two wide and two high"""
    c = Canvas(32, 32, {**ROCK, 'w': ROCK['a']})
    c.art(0, 0, [r.replace('.', ' ') for r in GUARD]).mirror()
    for y in range(32):                                     # light from the left only
        for x in range(20, 32):
            v = c.px[y, x]
            if v in (9, 10, 11, 12):
                c.px[y, x] = v + 1
    return c


def cairn():
    """flat stones laid one on another, one wide and two high"""
    c = Canvas(16, 32, ROCK)
    for y, x0, x1, h in ((25, 1, 14, 6), (20, 3, 13, 5), (15, 2, 11, 5), (11, 4, 12, 4), (7, 5, 10, 4), (4, 6, 9, 3)):
        c.box(x0, y, x1, y + h - 1, 'K', 'q').h_line(x0 + 1, x1 - 1, y + 1, 'p').v_line(x1 - 1, y + 1, y + h - 2, 'r')
        c.dot(x0, y, 0).dot(x1, y, 0).dot(x0, y + h - 1, 0 if y == 25 else 'K').dot(x1, y + h - 1, 0 if y == 25 else 'K')
        if h > 4:
            c.h_line(x0 + 2, x1 - 1, y + h - 2, 'Q')
    return c


def loose_rubble(wide, high, seed=3):
    """broken stone that slid down over a road, great pieces and small ones, `wide` by `high` tiles"""
    c, n, placed = Canvas(wide * 16, high * 16, ROCK), seed, []
    for r, tries in ((7, wide * high), (5, wide * high * 6), (3, wide * high * 12), (1.6, wide * high * 9)):
        for _ in range(tries):
            n = (n * 1103515245 + 12345) % 2 ** 31
            x, y = int(r) + 2 + (n >> 9) % (wide * 16 - 2 * int(r) - 4), int(r) + 2 + (n >> 17) % (high * 16 - 2 * int(r) - 4)
            if all((x - a) ** 2 + (y - b) ** 2 >= (.92 * (r + q) + 1) ** 2 for a, b, q in placed):
                placed.append((x, y, r))
    for x, y, r in sorted(placed, key=lambda s: s[1]):
        turn = ((x * 7 + y * 3) % 5 - 2) * .35                        # each piece is broken a little otherwise
        def lies(a, b, grow=0):
            u, v = a - x + turn * (b - y), (b - y) * 1.2
            return max(abs(u) * .95, abs(v), (abs(u) + abs(v)) * .72) <= r + grow
        c.fill(lambda a, b: lies(a, b, 1), lambda a, b: 'K')
        c.fill(lambda a, b: lies(a, b), lambda a, b: 'p' if (b - y) + (a - x) * .5 < -r * .55 else 'P' if (b - y) + (a - x) * .3 < r * .15 else 'q' if (b - y) + (a - x) * .3 < r * .6 else 'r')
    return c


# fire: the black rock's cracks. rock tones, then red to white heat, then steam
FIRE = '242036 322e46 423e54 565266 6e6a7c 8e8a98 8c2430 d43c2c f87030 ffb040 fff0a0 ffffff e8e8f0 c8c8d8 a4a4bc'.split()
FIRES = dict(zip('KRrQqPoOfyY*wvV', range(1, 16)))
CRACK = {(0, 5), (1, 5), (2, 6), (3, 6), (4, 7), (5, 8), (6, 8), (7, 9), (8, 9), (9, 8), (10, 7), (11, 7), (12, 6), (13, 6), (14, 5), (15, 5), (10, 6), (10, 5), (9, 4), (9, 3), (8, 2), (8, 1), (8, 0), (7, 10), (6, 11), (6, 12), (7, 13), (7, 14), (8, 15)}
HEAT = {(5, 8), (6, 8), (7, 9), (8, 9), (9, 8), (7, 10), (10, 7), (10, 6)}


def hot_ground(x, y, near=255):
    """black slabs of cooled lava, the seams between them alight"""
    p = x % 16, y % 16
    if p in CRACK:
        return 'f' if p in HEAT else 'O' if (p[0] + p[1]) % 3 else 'o'
    if ((p[0] + 1) % 16, (p[1] + 1) % 16) in CRACK or (p[0], (p[1] + 1) % 16) in CRACK:
        return 'K'
    return 'q' if (p[0], (p[1] - 1) % 16) in CRACK else 'r' if p in ((3, 1), (4, 1), (13, 11), (12, 12), (2, 12)) else 'Q'


def vent():
    """a hole in the rock that breathes steam, two wide and three high"""
    c = Canvas(32, 48, FIRES)
    for part, k in ((1.6, 'v'), (0, 'w')):
        for x, y, r in ((13, 32, 3.5), (15, 26, 5), (19, 19, 6), (13, 16, 4.5), (22, 11, 5), (16, 8, 4)):
            for j in range(-8, 9):
                for i in range(-8, 9):
                    if math.hypot(i, j) <= r + part - .8:
                        c.dot(x + i, y + j, k)
    for x, y, r in ((13, 23, 3), (17, 15, 4), (20, 8, 3), (12, 13, 2)):
        c.h_line(x - r, x + r - 1, y, '*').h_line(x - r + 1, x + r - 2, y - 1, '*')
    for y in range(33, 47):
        for x in range(2, 30):
            d = math.hypot((x - 15.5) / 13.5, (y - 40) / 6.5)
            if d <= 1:
                c.dot(x, y, 'K' if d > .9 or d < .42 else 'P' if x + y * 1.5 < 71 else 'q' if x + y < 57 else 'r')
    for x in range(11, 21):
        c.dot(x, 41, 'o').dot(x, 42 if 12 < x < 19 else 41, 'O')
    for x, y, r in ((14, 35, 2.6), (13, 31, 3)):
        for j in range(-4, 5):
            for i in range(-4, 5):
                if math.hypot(i, j) <= r:
                    c.dot(x + i, y + j, 'w')
    return c


def lava_pool(x, y, near, which=0):
    """molten rock: the crust breaks off at its shore in black plates that glow at the seams, solid"""
    from joins import far, RIM
    d, side = far(x, y, near, 8)
    u = (x if side in ('n', 's') else y if side in ('w', 'e') else x + y) % 16
    k = RIM[u] * .9
    top = side[:1] == 'n'
    if d < k:
        return None
    if d < k + 1:
        return 'K'
    if top and d < k + 4:                                  # the shore's face, lit from below
        return 'r' if d < k + 2 else 'P' if d < k + 3 and u % 5 else 'o'
    if d < k + (5 if top else 2):
        return 'O' if u % 6 else 'f'
    if d < k + (6 if top else 3):
        return 'f'
    if which < 2:                                          # plates of cooled crust drift on it
        for cx, cy, rx, ry in (((5, 5, 4.6, 3.2), (12, 12, 3, 1.8)), ((8, 7, 6, 4),))[which] if near == 255 else ():
            e = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
            if e < 1:
                return 'q' if y < cy - .8 else 'Q' if e < .6 else 'K'
            if e < 1.6:
                return 'f'
    w = (y + round(1.6 * math.sin(x / 16 * 2 * math.pi))) % 8
    return 'y' if w == 2 and 2 < x < 8 and y < 8 else 'y' if w == 6 and 9 < x < 14 and y > 8 else 'f' if w in (1, 2, 3) and (y < 8 or x > 9) or w == 6 and x > 7 else 'O'


def dance_floor(x, y):
    """great flat stones, laid by hand"""
    return 'P' if y % 16 in (0, 8) or x % 16 == (0 if y % 16 < 8 else 8) else 'R' if y % 8 == 7 or x % 16 == (15 if y % 16 < 8 else 7) else 'Q' if (x * 3 + y * 7) % 31 == 0 else 'q'


# the jungle: General's leaves in the shade of great trees. Same order, so that everything drawn in leaves can stand in it
SHADE = '9cdc6c 4aa050 246c40 143c30 de9473 5c5254 80505a 2c2830 ffc594 e8586c b4304c a4d5c5 73c5a4 389c68 1c7c54'.split()


def giant_leaf(flip=False):
    """a leaf as big as a door, two wide and two high"""
    c = Canvas(32, 32, LEAF)
    for y in range(32):
        for x in range(32):
            u, v = (x - 15) * .8 + (y - 15) * .6, -(x - 15) * .6 + (y - 15) * .8
            wide = 9.5 * math.sqrt(max(0, 1 - ((u + 1) / 16.5) ** 2)) * (1 if u < 4 else 1 - (u - 4) * .03)
            if abs(v) <= wide and wide > .5:
                notch = abs(v) > wide - 3 and int(u + 40) % 5 == 0 and abs(u) < 12
                if notch:
                    continue
                k = 'l' if abs(v) < .7 else 'd' if (u + abs(v) * .7) % 5 < 1 else 'L' if v < 0 else 'd' if v > wide * .55 else 'G'
                c.dot(x, y, k)
    for k in range(5):
        c.dot(27 + k // 2, 25 + k, 'd').dot(28 + k // 2, 25 + k, 'D')
    ring(c, 'D')
    if flip:
        c.px = c.px[:, ::-1].copy()
    return c


def giant_plant():
    """two leaves as big as doors out of one root, three wide and two high"""
    c = Canvas(48, 32, LEAF)
    leaf, other = giant_leaf(), giant_leaf(True)
    return c.paste(other, 15, 0).paste(leaf, -3, 0).h_line(20, 27, 31, 'D')


def mossy(w=2, stones=1):
    """a boulder with a cap of moss; stones=2 is the great one a power sleeps in, three wide and three high"""
    big = stones > 1
    c = Canvas(48 if big else 32, 48 if big else 32, LEAF)
    cx, cy, rx, ry = (23.5, 27, 21, 19) if big else (15.5, 18, 14, 12.5)
    for y in range(c.h):
        for x in range(c.w):
            a, b = (x - cx) / rx, (y - cy) / ry
            r = a * a + b * b + .05 * math.sin(x * .7) + .04 * math.sin(y * .9 + 2)
            if r <= 1 and y < c.h - 2:
                f = a * .5 + b * .9
                edge = -.12 + .16 * math.sin(x * .55) + .1 * math.sin(x * 1.3 + 1)
                if b < edge:
                    k = 'l' if f < -.72 else 'L' if f < -.32 else 'd'
                    if (x + 2 * (y // 2)) % 5 == 0 and k != 'd':
                        k = 'L' if k == 'l' else 'd'
                elif b < edge + .12:
                    k = 'D'
                else:
                    k = 'b' if a < -.3 and b < .5 else 'e' if a < .45 else 'e'
                c.dot(x, y, k)
    for k in range(6 if not big else 10):                   # a crack
        c.dot(int(cx) + 3 + k // 2, int(cy) + 3 + k, 'K')
    if big:
        for x, y in ((14, 32), (31, 30)):
            c.art(x, y, [' DD ', 'DlLD', ' DD '])
    c.outline('K')
    c.outline('D', box=(0, 0, c.w - 1, int(cy - 4)))
    return c


def battle_tree():
    """The hollow tree of the strong, ten wide and eleven high: lit windows in the trunk, orange banners, a door between the roots."""
    c = Canvas(160, 176, LEAF)
    mid = 79.5

    def half(y):
        return 34 + max(0, 104 - y) * .15 + max(0, y - 128) ** 1.6 * .085
    for y in range(76, 175):
        for x in range(160):
            d, r = x - mid, half(y)
            if abs(d) <= r and y < 172 + 2.5 * math.sin(x * .3 + 1):
                f = d / r
                g = math.sin(d * .5 / (1 + max(0, y - 128) * .02) + math.sin(y * .07) * 1.2)
                k = 'b' if f < .25 else 'e'
                if g > .8:
                    k = 'e' if k == 'b' else 'K'
                elif g < -.88 and f < -.1:
                    k = 'o'
                c.dot(x, y, 'K' if f > .88 else k)
    c.outline('K')
    for j, (y, wide) in enumerate(((13, 2.4), (25, 3.8), (37, 4.6), (49, 4.6), (61, 4.6), (73, 4.6), (85, 3.8))):
        for k in range(-5, 6):
            x = k * 16 + (8 if j % 2 else 0)
            if abs(x) <= wide * 16 - 6:
                d = Canvas(160, 176, LEAF)
                clump(d, 80 + x, y + (2 if abs(x) > wide * 16 - 20 else 0), 12.5, 11, 'lLdD' if abs(x) < 50 else 'LLdD')
                ring(d, 'D')
                c.paste(d, 0, 0)
    for x in range(160):
        for y in [y for y in range(84, 118) if c.px[y, x] in (LEAF['b'], LEAF['o'])][:7]:
            c.dot(x, y, 'e')
    for y in range(134, 176):                               # the doorway in the roots
        for x in range(56, 104):
            d = math.hypot(x - mid, y - 156) if y < 156 else abs(x - mid)
            if d <= 19:
                c.dot(x, y, 'K' if d > 17.9 else 'o' if d > 15.5 else 'b' if d > 14.5 else 'K' if d > 13.5 else 'p')
    c.box(71, 156, 88, 175, 'K', 'b').v_line(79, 157, 175, 'K').v_line(80, 157, 175, 'K')
    for x in (73, 82):
        c.box(x, 160, x + 4, 167, 'K', 'p')
    for x, y in ((55, 108), (72, 100), (90, 104), (103, 112), (62, 124), (97, 128)):
        c.fill(lambda a, b: math.hypot(a - x, (b - y) * .85) <= 5.6, lambda a, b: 'K' if math.hypot(a - x, (b - y) * .85) > 4.4 or a == x or b == y else 'p' if a + b < x + y + 2 else 'o', (x - 7, y - 8, x + 7, y + 8))
    for x in (40, 109):                                     # banners
        c.box(x, 124, x + 10, 126, 'K', 'o').rect(x + 1, 127, x + 9, 148, 'r').v_line(x, 127, 148, 'K').v_line(x + 10, 127, 148, 'K').v_line(x + 9, 127, 147, 'R').v_line(x + 1, 127, 147, 'p')
        for k in range(6):
            c.dot(x + k, 148 + k, 'K').dot(x + 10 - k, 148 + k, 'K').h_line(x + k + 1, x + 9 - k, 148 + k, 'r') if k < 5 else c.dot(x + 5, 153, 'K')
        c.art(x + 3, 133, ['  p  ', ' ppp ', 'ppppp', ' ppp ', '  p  '])
    return c


def giant_tree():
    """The one great tree of a dry land, ten wide and ten high: a flat broad crown, vines that hang from it, a trunk on high roots; no door."""
    c = Canvas(160, 160, LEAF)
    for y in range(66, 159):
        r = 15 + max(0, 84 - y) * .5 + max(0, y - 108) ** 1.5 * .135
        for x in range(80):
            d = 79.5 - x
            split = y > 134 and any(abs(d - at - (y - 134) * lean) < 1.2 + (y - 134) * .14 for at, lean in ((11, .25), (27, .7), (45, 1.1)))
            if d <= r and not split and y < 157 + 1.8 * math.sin(x * .45):
                g = math.sin(d * .62 / (1 + max(0, y - 108) * .02) + math.sin(y * .08) * 1.1)
                c.dot(x, y, 'K' if d > r - 1.6 else 'e' if g > .6 or d > r - 4 else 'o' if g < -.86 else 'b')
    for x, y in ((67, 100), (72, 122), (60, 131)):
        c.art(x, y, [' Kee ', 'KeKKe', 'KKKKo', ' Koo '])
    c.px[:, 80:] = c.px[:, 79::-1]
    c.outline('K')
    for j, (y, wide) in enumerate(((13, 2.4), (25, 3.8), (37, 4.6), (49, 4.6), (61, 3.8))):
        for k in range(-5, 6):
            x = k * 16 + (8 if j % 2 else 0)
            if abs(x) <= wide * 16 - 6:
                d = Canvas(160, 160, LEAF)
                clump(d, 80 + x, y, 12.5, 11, 'lLdD')
                ring(d, 'D')
                c.paste(d, 0, 0)
    for x, y0, y1 in ((28, 66, 95), (44, 72, 111), (52, 72, 87)):    # vines
        for at in (x, 159 - x):
            for y in range(y0, y1):
                if c.px[y, at] == 0 or y > y0 + 4:
                    c.dot(at, y, 'd').dot(at + 1, y, 'D')
                    if y % 8 == 2:
                        c.dot(at - 1, y, 'L').dot(at + 2, y, 'L')
            c.dot(at, y1, 'L')
    return c


def old_lantern():
    """a lantern of stone with a small light in its house, one wide and two high; left and right the same"""
    c = Canvas(16, 32, ROCK)
    half = ['      KK', '     KpP', '   KKPPP', '  KpPPqq', ' KpPPqqq', 'KKKKKKKK', '  KqKKKK', '  KqKrrr', '  KqKrpp', '  KqKrrr', '  KqKKKK', ' KKKKKKK', ' KpPPPqq',
            '  KKKKKK', '    KPPq', '    KPPq', '    KPPq', '    KPPq', '    KPPq', '   KKKKK', '  KpPPPq', ' KpPPPqq', ' KrrrrRR', '  KKKKKK']
    c.art(0, 7, half)
    c.px[:, 8:] = c.px[:, 7::-1]
    return c


def banner():
    """a flag on a pole, one wide and three high"""
    c = Canvas(16, 48, LEAF)
    c.rect(2, 3, 4, 45, 'K').v_line(3, 4, 45, 'b').v_line(3, 4, 8, 'o').box(1, 1, 5, 4, 'K', 'p').h_line(1, 6, 46, 'K')
    for x in range(5, 16):
        y = 7 + round(1.4 * math.sin((x - 5) * .6))
        c.dot(x, y, 'K').rect(x, y + 1, x, y + 15, 'r').dot(x, y + 1, 'p').rect(x, y + 14, x, y + 15, 'R').dot(x, y + 16, 'K')
    c.v_line(15, 7, 22, 'K')
    return c.art(7, 12, ['  p  ', ' ppp ', 'ppppp', ' ppp ', '  p  '])


def trunk_bridge(part='deck'):
    """a fallen trunk to walk on over a brook, two deep: deck, the 'root' it was torn out with, its 'broken' end, or the dark 'mouth' of a hollow one"""
    c = Canvas(16, 32, LEAF)
    c.rect(0, 5, 15, 26, 'b').h_line(0, 15, 4, 'K').h_line(0, 15, 27, 'K').h_line(0, 15, 5, 'o').h_line(0, 15, 6, 'o').rect(0, 22, 15, 26, 'e')
    for y, a, b in ((9, 2, 9), (13, 7, 15), (13, 0, 2), (17, 1, 6), (18, 10, 14), (24, 3, 9)):
        c.h_line(a, b, y, 'e' if y < 22 else 'K')
    c.rect(3, 4, 6, 6, 'd').h_line(3, 6, 5, 'L').rect(10, 25, 13, 28, 'd').h_line(10, 12, 25, 'L')
    if part == 'root':                                              # it spreads towards the ground, five roots reach out of it
        reach = {0: 9, 1: 6, 2: 4, 3: 4, 4: 6, 5: 8, 6: 9, 7: 7, 8: 4, 9: 1, 10: 1, 11: 3, 12: 6, 13: 8, 14: 8, 15: 5, 16: 2, 17: 0, 18: 0, 19: 2, 20: 5, 21: 8, 22: 8,
                 23: 6, 24: 3, 25: 1, 26: 1, 27: 3, 28: 6, 29: 5, 30: 8}
        for y in range(32):
            low, high = 11 - max(0, 4 - y) * 2, 11 - max(0, y - 27) * 2
            c.rect(0, y, 15 if 4 < y < 27 else min(low, high), y, 0)
        inside = lambda x, y: y in reach and x >= reach[y] and (4 <= y <= 27 or x <= 15 - 2 * (4 - y if y < 4 else y - 27))
        for y in range(32):
            for x in range(16):
                if inside(x, y):
                    edge = not (inside(x - 1, y) and inside(x, y - 1) and inside(x, y + 1)) or x < 15 and not inside(x + 1, y)
                    c.dot(x, y, 'K' if edge else 'o' if y < 7 or (x + 2 * (y % 8)) % 9 == 0 else 'e' if y > 21 or y % 8 in (4, 5) and x < 10 else 'b')
        c.rect(12, 10, 13, 11, 'd').dot(12, 10, 'L')
    if part == 'broken':                                            # splinters, pale inside
        far = [11, 13, 14, 12, 10, 8, 7, 9, 12, 13, 11, 9, 6, 5, 7, 10, 12, 11, 9, 8, 10, 12, 11, 9]
        for y in range(4, 28):
            n = far[y - 4]
            c.rect(n + 1, y, 15, y, 0).dot(n, y, 'K')
            if 5 < y < 26:
                c.rect(n - 3, y, n - 1, y, 'p').dot(n - 4, y, 'o')
        c.rect(1, 3, 4, 5, 'd').h_line(1, 3, 4, 'L')
    if part == 'mouth':                                             # it opens to the left, big enough to walk into
        for y in range(32):
            for x in range(16):
                r = math.hypot((x - 9) / 8.6, (y - 16) / 13.4)
                if x < 9 and r > 1:
                    c.dot(x, y, 0)
                if r <= 1:
                    c.dot(x, y, 'K' if r > .9 else 'p' if r > .8 and (x + y) % 5 else 'o' if r > .68 else 'e' if r > .56 and y < 20 else 'K')
        c.art(1, 1, [' LLL  ', 'LddLd ', ' dDdd '])
    return c


def cooking_pot():
    """a great black pot that hangs over a fire of logs between stones, three wide and three high"""
    c = Canvas(48, 48, LEAF)
    for x in (3, 44):                                               # two forked posts and the pole across
        c.v_line(x - 1, 9, 43, 'K').v_line(x, 8, 43, 'o').v_line(x + 1, 9, 43, 'b').v_line(x + 2, 9, 43, 'K')
    c.box(0, 9, 47, 12, 'K', 'b').h_line(1, 46, 10, 'o')
    for x in (12, 35):
        for y in range(13, 19):
            c.dot(x, y, 'K' if y % 2 else 'e')
    for x, y, r in ((8, 41, 5), (40, 41, 5), (15, 44, 4), (33, 44, 4), (24, 45, 4)):
        c.fill(lambda a, b: math.hypot(a - x, (b - y) * 1.3) <= r, 'K').fill(lambda a, b: math.hypot(a - x, (b - y) * 1.3) <= r - 1, 'e')
        c.fill(lambda a, b: math.hypot(a - x + 1.4, (b - y + 1.3) * 1.3) <= r - 2.6, 'b')
    for x, h, w in ((12, 7, 3), (18, 9, 4), (24, 7, 4), (30, 10, 4), (36, 7, 3)):      # tongues of fire
        for y in range(h + 4):
            half = w * (1 - y / (h + 4)) ** .7
            c.h_line(round(x - half), round(x + half), 43 - y, 'R')
        for y in range(h):
            half = (w - 1.4) * (1 - y / h) ** .7
            c.h_line(round(x - half), round(x + half), 43 - y, 'r')
        for y in range(h // 2 + 1):
            half = (w - 2.4) * (1 - y / (h / 2 + 1))
            c.h_line(round(x - half), round(x + half), 43 - y, 'p')
    belly = lambda a, b: ((a - 23.5) / 17) ** 2 + ((b - 25) / 13) ** 2 <= 1 and b >= 20
    c.fill(belly, 'K').fill(lambda a, b: belly(a - 1, b) and belly(a + 1, b) and belly(a, b + 1), 'e')
    c.fill(lambda a, b: belly(a - 2, b) and belly(a + 4, b) and belly(a, b + 3) and a < 18, 'b').v_line(11, 24, 28, 'o').v_line(12, 23, 30, 'o')
    c.fill(lambda a, b: belly(a + 1, b) and a > 32 and belly(a, b + 1), 'K')
    rim = lambda k: (lambda a, b: ((a - 23.5) / (19 - k)) ** 2 + ((b - 20) / (6 - k * .8)) ** 2 <= 1)
    c.fill(rim(0), 'K').fill(rim(1), 'b').fill(rim(3), 'K').fill(rim(4), 'l').fill(lambda a, b: rim(4)(a, b) and b < 19, 'd')
    for x, y, a in ((14, 21, 'r'), (20, 22, 'p'), (28, 20, 'r'), (24, 19, 'L'), (32, 22, 'p')):
        c.rect(x, y, x + 2, y + 1, a)
    for k in range(13):                                             # the ladle leans out of it
        c.dot(29 + k // 2, 20 - k, 'K').dot(30 + k // 2, 20 - k, 'o').dot(31 + k // 2, 20 - k, 'K')
    return c


def leaning_tree():
    """a dead trunk that leans against a ledge and is climbed: two wide and three high, its roots below, its broken top on the ledge; both
    halves are one half and its mirror image but for the light, so it costs little"""
    c = Canvas(32, 48, LEAF)
    for y in range(2, 47):
        half = 9.5 + (3.4 * ((y - 34) / 12) ** 2 if y > 34 else 0)
        for x in range(16):
            d = 15.5 - x
            if d > half or y < 2 + (0, 3, 1, 4, 2, 5, 3, 0)[x % 8] and y < 8:
                continue
            grain = d + .8 * math.sin(y * .5)                       # long cracks that run up the bark
            v = 'K' if d > half - 1 else 'e' if d > half - 2.4 or 2.2 < grain < 3 and y % 13 > 3 or 6 < grain < 6.8 and y % 11 < 8 else 'o' if 4 < grain < 5 and y % 9 > 2 else 'b'
            c.dot(x, y, v)
    for x, y in ((3, 45), (4, 44), (2, 46), (6, 46), (9, 46)):
        c.rect(x, y, x + 1, y + 1, 'K').dot(x + 1, y, 'b')
    c.px[:, 16:] = c.px[:, 15::-1]
    for x, y, way in ((5, 12, -1), (26, 24, 1), (5, 30, -1)):       # stubs of branches to hold on to, moss
        c.rect(x - 2, y, x + 2, y + 3, 'K').rect(x - 1 + (way < 0), y + 1, x + 1 - (way > 0), y + 2, 'b').rect(x + way * 2, y + 1, x + way * 2, y + 2, 'p')
    for x, y in ((13, 8), (19, 20), (11, 37), (20, 41)):
        c.art(x, y, [' Ll ', 'dLLd', ' dd '])
    return c


def spout():
    """a blow-hole: the sea shoots up through a hole in the rock; one wide and two high. In the colours of the sea"""
    c = Canvas(16, 32, {'*': 1, 'a': 2, 'b': 3, 'c': 4, 'K': 10, 'B': 9, 'l': 11, 'm': 12})
    ellipse(c, 7.5, 26.5, 7, 4.2, lambda dx, dy, d: 'K' if d > .7 else 'B')
    for y in range(3, 28):
        t = (27 - y) / 24
        half = 1.6 + 3.8 * t ** 2 + (.8 if y % 5 < 2 else 0)
        for x in range(16):
            d = abs(x - 7.5)
            if d <= half:
                c.dot(x, y, 'm' if d > half - 1 and x > 7 else 'l' if d > half - 1 or (x * 3 + y * 2) % 7 == 0 else '*')
    for x, y in ((1, 9), (14, 7), (2, 3), (13, 2), (5, 1), (10, 0), (0, 14), (15, 13), (3, 18), (12, 19)):
        c.dot(x, y, '*').dot(x, y + 1, 'l')
    return c


def dust():
    """a cloud of dust that the wind drives over bare sand: two wide and one high, walked through; in the colours of the beach"""
    c = Canvas(32, 16, {'*': 11, 'a': 12, 'b': 13, 'c': 14})
    for x, y, rx, ry in ((7, 9, 6.5, 4.6), (15, 7, 7, 5.6), (23, 10, 5.5, 3.6)):
        ellipse(c, x, y, rx, ry, lambda dx, dy, d: 'b' if d > .84 and dy > 0 else '*' if dy < -.5 else 'a')
    for y, x0, x1 in ((3, 21, 29), (7, 27, 31), (13, 27, 31), (14, 12, 25)):
        c.h_line(x0, x1, y, 'c')
    for x0, y0, r in ((9, 9, 3), (17, 7, 3.6)):                     # it turns in itself
        for k in range(26):
            a = k * .3
            c.dot(int(x0 + r * (1 - k / 30) * math.cos(a)), int(y0 + r * .8 * (1 - k / 30) * math.sin(a)), 'c')
    return c
