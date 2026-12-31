"""The top of the CROWN TUNDRA: old pale stone, steps with nothing but sky beside them, the roofless temple and the great white tree in it.
No set of its own."""
import math

from canvas import Canvas
from grounds import depth, letter

PALE = {' ': 0, 'K': 1, '*': 2, 'w': 3, 'W': 4, 'v': 5, 'V': 6, 'q': 7, 'e': 8, 'E': 9, 'M': 10, 'a': 11, 'b': 12, 'c': 13, 'y': 14, 'k': 15}
PALE_COLOURS = '5a5870 fcfcff f0ebe2 dcd5cc c4bcb8 a49ea6 807c90 e4ecf6 c4d2e6 98acca 84bce8 9ccaf0 c0e0fa ecc878 3a3850'.split()
TREE = {' ': 0, '*': 1, 'l': 2, 'L': 3, 'd': 4, 'D': 5, 'K': 6, 'w': 7, 'W': 8, 'v': 9, 'V': 10, 'k': 11, 'e': 12, 'E': 13, 'y': 14, 'g': 15}
TREE_COLOURS = 'ffffff e8f2fc c8def4 a0c0e4 7898c8 48588a fbf3ea e4d6cc c4b0a8 98828a 564860 c4bcb8 a49ea6 f4d88c 90e0ea'.split()
SEE = {'pale': PALE_COLOURS, 'tree': TREE_COLOURS}
LIP = (0, 1, 1, 2, 3, 2, 1, 1, 0, 0, 1, 2, 2, 1, 0, 0)
TEETH = (2, 3, 5, 4, 2, 1, 0, 2, 4, 6, 7, 5, 3, 1, 0, 1)


def sky(x, y, near):
    """the air beside the ridge: a face of old rock under the snow's lip, then haze and blue"""
    d, side = depth(x, y, near)
    if side == 'n':
        if d < 2 + LIP[x] // 2:
            return '*'
        if d < 3 + LIP[x] // 2:
            return 'E'
        end = 9 + TEETH[x] // 1.6
        return 'K' if d == 3 + LIP[x] // 2 else ('q' if (x + d // 3) % 5 < 2 else 'V' if (x + d) % 7 else 'v') if d < end else 'M' if d < end + 1 else 'c' if d < 15 else 'b'
    if side in ('w', 'e'):
        a = 1 + LIP[y]
        b = a + 4 + TEETH[(y + 6) % 16] // 2
        return '*' if d < a else 'E' if d == a else ('q' if (y + d // 2) % 5 < 2 else 'V' if (y + d) % 7 else 'v') if d < b else 'K' if d == b else 'c' if d < b + 3 else 'b'
    if side == 's':
        return '*' if d < 1 else 'M' if d < 2 else 'c' if d < 4 else 'b'
    if side:
        return '*' if d < 3 else 'q' if d < 5 else 'K' if d < 6 else 'c' if d < 8 else 'b'
    return 'b'


def cloud(w=4, h=2, seed=0):
    """a cloud below the ridge, w x h tiles"""
    W, H = w * 16, h * 16
    c = Canvas(W, H, PALE)
    n = w + 1
    balls = [(W * (i + .8) / (n + .6), H * (.6 - .16 * math.sin(math.pi * (i + .5) / n) - (.08 if (i + seed) % 2 else 0)), H * (.2 + .13 * math.sin(math.pi * (i + .5) / n))) for i in range(n)]
    foot = H * .74
    for y in range(H):
        for x in range(W):
            hit = [(math.hypot(x - a, y - b) / r, (y - b) / r) for a, b, r in balls if y < foot + 1]
            low = y >= foot - 4 and y < foot + 1 and balls[0][0] - 4 < x < balls[-1][0] + 4
            m = min((q for q in hit), default=(9, 0))
            if m[0] < 1 or low:
                c.dot(x, y, 'E' if y > foot - 2 else 'e' if y > foot - 5 or m[1] > .35 and m[0] < 1 else '*')
    return c


def joint(x, y, a=0):
    """slabs of pale stone, two rows a tile, worn joints"""
    up = y % 16 < 8
    edge = x % 16 == (3 if up else 11)
    if y % 8 == 7 or edge:
        return 'V' if (x * 5 + y) % 11 < 8 or edge else 'v'
    return 'w' if y % 8 == 0 or x % 16 == (4 if up else 12) else 'v' if (x % 16, y % 16) in ((7, 12), (8, 12), (13, 3)) else 'W'


def flag(x, y):
    """the floor's great square flags, one a tile, two of them cracked"""
    if x == 15 or y == 15:
        return 'V' if (x + y) % 5 else 'v'
    return 'w' if x == 0 or y == 0 else 'v' if (x, y) in ((4, 10), (5, 9), (6, 9), (7, 8), (11, 4), (12, 4)) else 'W'


def floor(x, y, near):
    """the temple's floor, snow blown over its rim"""
    d, side = depth(x, y, near)
    rough = LIP[(y if side in ('w', 'e') else x) % 16]
    return None if d < rough + 1 else 'E' if d < rough + 2 else flag(x, y)


def old_steps(x, y, near):
    """the stairs up the ridge, as wide as one likes: treads of worn stone, snow in their corners, no rail"""
    if not near & 8 and x < 3 or not near & 2 and x > 12:
        a = x if x < 3 else 15 - x
        return '*' if a < 1 + (y % 8 > 4) else 'E'
    k = y % 8
    snow = (not near & 8 and x < 6 + k // 3) or (not near & 2 and x > 9 - k // 3)
    if k == 0:
        return '*'
    if k < 5:
        return 'e' if snow else 'w' if k < 3 else 'v' if (x + (y // 8) * 7) % 16 == 5 else 'W'
    return 'V' if k == 5 else 'q' if k == 6 else 'K' if (x + y // 8 * 5) % 16 != 9 else 'q'


def wall_front(x, y, near):
    """the temple's wall, two rows or more: snow on a coping, ashlar, a foot course"""
    if not near & 1:
        if y < 3 + LIP[x] // 2:
            return '*'
        if y < 8:
            return 'E' if y == 3 + LIP[x] // 2 else 'w' if y < 6 else 'V' if y == 6 else 'K'
    if not near & 4 and y > 9:
        return 'K' if y == 15 else 'V' if y > 13 else 'w' if y == 10 else 'W'
    if x == 0 and not near & 8 or x == 15 and not near & 2:
        return 'K'
    if x in (1, 2) and not near & 8:
        return 'w'
    k = joint(x, y)                                                          # a step darker than the floor, which lies in the light
    return 'V' if x == 14 and not near & 2 else {'w': 'W', 'W': 'v'}.get(k, k)


def wall_top(x, y, near):
    """the same from above: snow between two edges of stone"""
    d, side = depth(x, y, near)
    return 'K' if d == 0 else 'w' if d < 3 else 'V' if d == 3 else 'E' if d == 4 + LIP[x] // 3 else 'e' if y % 8 == 7 and (x + y) % 16 < 7 or (x, y) in ((4, 4), (4, 5), (12, 11), (12, 12)) else '*'


def stone_letters(s, stairs='S', air='o', wall=True):
    s.letters['#'] = letter(s, 'pale old floor under a dust of snow', 'pale', PALE, floor, joins=(stairs or '') + 'B')
    s.know('floor', s.letters['#']['blob'])
    if stairs:
        s.letters[stairs] = letter(s, 'old stone stairs, as wide as one likes', 'pale', PALE, old_steps, level=0)
    if air:
        s.letters[air] = letter(s, 'the sky beside the ridge', 'pale', PALE, sky, ground=None, solid=True)
        s.grounds['sky'] = s.meta[s.letters[air]['blob'][4] - 512][:4]
    if wall:
        s.letters['B'] = letter(s, "the temple's wall, two rows or more", 'pale', PALE, wall_front, ground=None, solid=True, joins='b')
        s.letters['b'] = letter(s, 'its top from above', 'pale', PALE, wall_top, ground=None, solid=True)
        s.know('wall', s.letters['B']['blob'])
        s.know('wall top', s.letters['b']['blob'])
    return s


def column(high=4, whole=True):
    """a fluted column two wide, or its broken stump"""
    c = Canvas(32, high * 16, PALE)
    n = c.h - 1
    top = 14 if whole else 6
    for y in range(top, n - 7):
        for x in range(7, 25):
            if not whole and y < top + (0, 1, 3, 5, 6, 5, 7, 9, 8, 6, 5, 3, 4, 6, 5, 3, 1, 2)[x - 7]:
                continue
            k = (x - 7) % 4
            c.dot(x, y, 'K' if x in (7, 24) else '*' if x == 9 else 'v' if k == 3 and x < 18 else 'V' if k == 3 or x > 21 else 'w' if x < 14 else 'W' if x < 19 else 'v')
    for y0 in range(top + 18, n - 8, 22):
        c.h_line(8, 23, y0, 'V')
    c.box(4, n - 8, 27, n - 4, 'K', 'W').h_line(5, 26, n - 7, 'w').box(2, n - 4, 29, n, 'K', 'W').h_line(3, 28, n - 3, 'w').rect(24, n - 3, 28, n - 1, 'V')
    if whole:
        c.box(5, 9, 26, 14, 'K', 'W').h_line(6, 25, 10, 'w').rect(20, 11, 25, 13, 'V').box(2, 4, 29, 9, 'K', 'W').h_line(3, 28, 5, 'w').rect(24, 6, 28, 8, 'V')
        for x in range(2, 30):
            c.v_line(x, 1, 3 + LIP[x % 16], '*').dot(x, 4 + LIP[x % 16], 'E')
        c.h_line(3, 28, 0, 'K').dot(2, 1, 'K').dot(29, 1, 'K')
    else:
        for x in range(8, 24):
            y = next(v for v in range(n) if c.get(x, v))
            c.dot(x, y, '*').dot(x, y + 1, '*').dot(x, y + 2, 'E')
            c.dot(x, y - 1, 'K')
    return c


def lying():
    """a column that has fallen: a long drum on its side and two broken off, five wide and two high"""
    c = Canvas(80, 32, PALE)
    for x0, x1, dy in ((2, 41, 0), (47, 61, 3), (66, 77, 1)):
        for y in range(8 + dy, 28 + dy):
            for x in range(x0, x1 + 1):
                k = y - 8 - dy
                bow = round(3 * math.sqrt(max(0, 1 - ((k - 9.5) / 10) ** 2)))
                if x < x0 + 3 - bow or x > x1 - 3 + bow:
                    continue
                c.dot(x, y, 'K' if k in (0, 19) or x in (x0 + 3 - bow, x1 - 3 + bow) else '*' if k < 4 + LIP[x % 16] // 2 else 'E' if k == 4 + LIP[x % 16] // 2 else 'V' if k % 4 == 3 else 'w' if k < 9 else 'W' if k < 13 else 'v' if k < 17 else 'V')
        for y in range(11 + dy, 25 + dy):                                       # the drum's end
            for x in range(x1 - 7, x1 + 1):
                d = math.hypot((x - x1 + 3.5) / 3.6, (y - 17.5 - dy) / 7.4)
                if d < 1 and x1 - x0 > 15:
                    c.dot(x, y, 'q' if d > .8 else 'v' if d > .35 else 'q')
    for x in range(1, 79):
        if x not in range(43, 46) and x not in range(63, 65):
            c.dot(x, 31 - (LIP[x % 16] > 1), 'E')
    return c


def great_door(wide=7, high=7):
    """the temple's front: four columns under a broken gable, the door in the middle (3, 6)"""
    c = Canvas(wide * 16, high * 16, PALE)
    m, n, k = c.w - 1, c.h - 1, c.w // 2
    c.fill(lambda x, y: True, lambda x, y: joint(x, y), (4, 40, m - 4, n)).v_line(4, 40, n, 'K').v_line(m - 4, 40, n, 'K')
    c.box(1, 30, m - 1, 41, 'K', 'W').h_line(2, m - 2, 31, '*').h_line(2, m - 2, 32, 'w').h_line(2, m - 2, 39, 'v').h_line(2, m - 2, 40, 'V')
    for x in range(6, m - 6, 8):
        c.rect(x, 35, x + 3, 36, 'V').h_line(x, x + 3, 37, '*')
    for y in range(6, 30):                                                       # the gable, its point broken off
        a = round((29 - y) * 1.75) + 1
        for x in range(a, m - a + 1):
            edge = min(x - a, m - a - x)
            c.dot(x, y, 'K' if edge < 2 else '*' if edge < 7 else 'E' if edge < 9 else 'V' if edge < 11 else 'W')
    gap = {x: 8 + LIP[x % 16] * 2 for x in range(k - 14, k + 14)}
    for x, y0 in gap.items():
        for y in range(0, y0):
            c.dot(x, y, ' ')
        c.dot(x, y0, 'K').dot(x, y0 + 1, '*').dot(x, y0 + 2, 'E')
    c.art(k - 8, 17, ['V    VV    V', 'VV  VVVV  VV', 'VyV VyyV VyV', 'VVVVVVVVVVVV', 'VyyVyyyyVyyV', ' VVVVVVVVVV '])                       # a crown cut in it
    for x0 in (7, 25, m - 40, m - 22):
        for y in range(42, n + 1):
            for x in range(x0, x0 + 16):
                u = x - x0
                c.dot(x, y, 'K' if u in (0, 15) else '*' if u == 2 else 'V' if u in (5, 9) or u > 12 else 'w' if u < 8 else 'W')
        c.box(x0 - 2, 42, x0 + 17, 47, 'K', 'w').h_line(x0 - 1, x0 + 16, 46, 'v').box(x0 - 2, n - 6, x0 + 17, n, 'K', 'W').h_line(x0 - 1, x0 + 16, n - 5, '*').h_line(x0 - 1, x0 + 16, n - 1, 'V')
    c.box(k - 13, 56, k + 12, n, 'K', 'W').v_line(k - 12, 57, n, '*').h_line(k - 12, k + 11, 57, '*').v_line(k + 11, 58, n, 'V')
    for y in range(61, n + 1):
        half = 9.5 if y > 71 else math.sqrt(max(0, 9.5 ** 2 - (71 - y) ** 2))
        for x in range(k - 10, k + 10):
            if abs(x + .5 - k) <= half:
                c.dot(x, y, 'k' if y > 74 or abs(x + .5 - k) < half - 3 else 'K')
    for y in range(n - 5, n + 1, 3):
        c.h_line(k - 8, k + 7, y, 'q')
    return c


# ---- the tree -----------------------------------------------------------------------------------------------------------------------------

BALLS = [(80, 20, 17), (56, 24, 14), (106, 25, 14), (36, 36, 14), (126, 38, 14), (68, 40, 15), (96, 42, 15), (20, 52, 13), (142, 54, 13), (44, 56, 15), (118, 58, 15), (80, 62, 16),
         (14, 70, 10), (148, 72, 9), (28, 74, 12), (132, 76, 12), (56, 76, 12), (104, 78, 12), (80, 82, 11), (40, 88, 9), (120, 90, 9)]


def foliage(c):
    """a heap of big soft clusters, white where the light falls, blue where it does not; drops of light among them"""
    for cx, cy, r in BALLS:
        for y in range(int(cy - r) - 1, int(cy + r) + 3):
            for x in range(int(cx - r) - 1, int(cx + r) + 2):
                a = math.atan2(y - cy, x - cx)
                edge = r + 1.1 * math.cos(a * 9 + cx)
                d = math.hypot(x - cx, y - cy)
                if d <= edge:
                    f = ((x - cx) * .45 + (y - cy)) / r * .62 + ((x - 80) * .35 + (y - 52)) / 58 * .42
                    if (x + 2 * (y // 4 % 2)) % 8 in (1, 2, 3) and y % 4 == 1:
                        f -= .17
                    if (x + 2 * (y // 4 % 2)) % 8 in (5, 6) and y % 4 == 3:
                        f += .17
                    c.dot(x, y, 'd' if d > edge - 1.3 and a > -.6 and a < 2.6 else '*' if f < -.2 else 'l' if f < .16 else 'L' if f < .5 else 'd' if f < .78 else 'D')
    for x, y in ((50, 34), (90, 26), (112, 44), (30, 58), (74, 54), (100, 68), (60, 70), (128, 64), (44, 78), (18, 64), (84, 76), (140, 48)):
        c.art(x, y, [' y ', 'y*y', ' y '])
    return c.outline('K', inside=False)


def white_tree():
    """the giant white tree, ten wide and twelve high; its roots have lifted the floor"""
    c = Canvas(160, 192, TREE)
    k = 80
    for y in range(152, 192):                                                    # the shade on the floor
        for x in range(160):
            if math.hypot((x - 82) / 72, (y - 173) / 17) < 1:
                c.dot(x, y, 'e')
    roots = [(-62, 178, 5), (-44, 187, 5), (-20, 190, 6), (24, 190, 6), (50, 186, 5), (66, 176, 5), (-36, 170, 5), (38, 169, 5)]
    body = {}
    for y in range(80, 166):                                                     # the trunk, two stems grown into one
        half = 15 + max(0, 104 - y) * .28 + max(0, y - 128) * .3
        for x in range(int(k - half), int(k + half) + 1):
            body[x, y] = (x - k) / half
    trunk = set(body)
    for dx, ey, w in roots:
        for t in range(0, 101):
            t /= 100
            x = k + dx * (.12 + .88 * t ** 1.25) * (1 if t else 1)
            y = 146 + (ey - 146) * t ** .85
            r = (13 * (1 - t) ** 1.3 + w * .55)
            for j in range(int(y - r), int(y + r) + 1):
                for i in range(int(x - r), int(x + r) + 1):
                    q = math.hypot(i - x, j - y) / r
                    if q <= 1 and (t > .3 or (i, j) not in trunk) and 0 <= i < 160 and 0 <= j < 192:
                        body[i, j] = ((i - x) * .6 + (j - y) * .8) / r
    for (x, y), f in body.items():
        c.dot(x, y, 'w' if f < -.45 else 'W' if f < .15 else 'v' if f < .7 else 'V')
    for x0, amp, ph in ((-9, 3, 0), (-2, 4, 2), (7, 3, 4)):                      # the grain
        for y in range(92, 160):
            if (y // 9 + ph) % 4:
                x = round(k + x0 * (1 + max(0, y - 130) * .02) + amp * math.sin(y / 13 + ph))
                c.dot(x, y, 'V' if x0 > 0 else 'v').dot(x + 1, y, 'V' if x0 > 0 else 'v')
    for y in range(80, 108):                                                     # the shade of the leaves on it
        for x in range(50, 112):
            if c.get(x, y) and y < 100 + LIP[x % 16] * 2:
                c.dot(x, y, 'V')
    for (x, y) in body:
        if any((x + i, y + j) not in body for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))) and 0 < x < 159:
            c.dot(x, y, 'k')
    leaves = foliage(Canvas(160, 192, TREE))
    c.paste(leaves, 0, 0)
    return c


def crown_of_leaves():
    """what is seen of the tree above the temple's wall: ten wide, five high"""
    t = foliage(Canvas(160, 192, TREE))
    c = Canvas(160, 80, TREE)
    c.px[:] = t.px[:80]
    return c


def altar():
    """a small altar on two steps, a shallow place for a basket on it, three wide and three high; letters of PALE"""
    c = Canvas(48, 48, PALE)
    for y0, a in ((34, 1), (28, 5)):
        c.box(a, y0, 47 - a, y0 + 13, 'K', 'W').h_line(a + 1, 46 - a, y0 + 1, '*').h_line(a + 1, 46 - a, y0 + 2, 'w').rect(a + 1, y0 + 8, 46 - a, y0 + 12, 'V').h_line(a + 1, 46 - a, y0 + 7, 'q')
    c.box(13, 14, 34, 35, 'K', 'W').v_line(14, 15, 34, '*').rect(31, 15, 33, 34, 'V').h_line(14, 33, 35, 'q')
    c.box(9, 4, 38, 15, 'K', 'w').h_line(10, 37, 5, '*').h_line(10, 37, 12, 'V').rect(10, 13, 37, 14, 'v')
    for y in range(6, 12):
        for x in range(14, 34):
            if math.hypot((x - 23.5) / 9, (y - 8.5) / 2.8) < 1:
                c.dot(x, y, 'q' if y < 8 else 'V')
    return c.art(18, 20, ['y    yy    y', 'yy  yyyy  yy', 'yyy yyyy yyy', 'yyyyyyyyyyyy', 'y yy yy yy y', ' yyyyyyyyyy '])
