"""What stands, lies and hangs in Alola's caves. Three palettes serve them all: the rock's own (caves.RAMP), GREEN and temples.TAPU."""
import math

from canvas import Canvas
from caves import RAMP
from gymkit import ball, ellipse, line, polygon
from temples import T

GREEN = '1c2c30 ccdc94 90b868 5c9050 3c6c4c 284c40 d0a474 98704c 60443c c8f0ff 74c4f0 ff94b4 ffec90 ffffff b8dc7c'.split()
L = {' ': 0, **dict(zip('KabcdetTusSpyo', range(1, 15))), 'o': 14, 'm': 15}


def drum(c, cx, cy, rx, ry, h, top, side, ink='K', rim=None):
    """a round block: its top at cx, cy; side: letters from the lit left to the dark right"""
    n = len(side)
    c.fill(lambda x, y: ((x - cx) / rx) ** 2 + ((max(cy, min(y, cy + h)) - y) / ry) ** 2 <= 1,
           lambda x, y: side[max(0, min(n - 1, int(((x - cx) / rx + 1) / 2 * n)))], (int(cx - rx), int(cy - ry), int(cx + rx) + 1, int(cy + h + ry) + 1))
    ellipse(c, cx, cy, rx, ry, lambda dx, dy, d: (rim or top[0]) if d > 1 - 2.2 / rx else top[0] if dx + 2 * dy < -rx * .3 else top[1])
    return c


def stand():
    """the stand a trial ends at: two round steps, a carved block with the island's gold, a crystal floating over it; three wide, three high"""
    c = Canvas(48, 48, T)
    drum(c, 23.5, 36, 22, 7, 5, 'bc', 'bbccddde')
    drum(c, 23.5, 30, 15, 5, 5, 'ab', 'abbccdd')
    c.outline('K')
    c.box(16, 17, 31, 31, 'K', 'b').rect(17, 18, 30, 19, 'a').rect(28, 20, 30, 30, 'd').rect(25, 20, 27, 30, 'c')
    c.box(16, 22, 31, 26, 'K', '2').h_line(17, 28, 23, '1').h_line(17, 30, 25, '3')
    for x in (19, 23, 27):
        c.rect(x, 23, x + 1, 24, 'K')
    c.box(14, 14, 33, 18, 'K', 'a').h_line(15, 32, 17, 'c').rect(30, 15, 32, 16, 'b')
    for x, y in ((12, 5), (35, 5), (9, 10), (38, 10), (23, 0), (24, 0)):
        c.dot(x, y, 'y')
    c.art(18, 1, ['     KK     ', '    K*1K    ', '   K**11K   ', '  K**1122K  ', ' K**11y223K ', ' K*111y223K ', '  K111y23K  ', '   K11y3K   ', '    K1yK    ', '     KK     '])
    for a, b in ((14, 6), (33, 6)):
        c.dot(a, b, '*').dot(a - 1, b, 'y').dot(a + 1, b, 'y').dot(a, b - 1, 'y').dot(a, b + 1, 'y')
    return c


def pedestal():
    """the same stand in small, one wide and two high"""
    c = Canvas(16, 32, T)
    drum(c, 7.5, 26, 7, 2.6, 2, 'bc', 'bccde')
    c.outline('K')
    c.box(3, 14, 12, 26, 'K', 'b').v_line(4, 15, 25, 'a').rect(10, 15, 11, 25, 'd').box(3, 18, 12, 21, 'K', '2').h_line(4, 9, 19, '1')
    c.box(1, 11, 14, 14, 'K', 'a').h_line(2, 13, 13, 'c')
    return c.art(3, 0, ['    KK    ', '   K*1K   ', '  K**12K  ', ' K**1y22K ', ' K*11y23K ', '  K11y3K  ', '   K1yK   ', '    KK    '])


def hole(full=False):
    """the round place a block of stone fits; full: the block has sunk into it, and one walks over it"""
    c = Canvas(16, 16, T)
    ellipse(c, 7.5, 7.5, 7.6, 7.4, 'K')
    ellipse(c, 7.5, 7.5, 6.6, 6.4, lambda dx, dy, d: 'b' if dx + dy < 0 else 'c')
    if full:
        ellipse(c, 7.5, 7.5, 5.2, 5, 'e')
        ellipse(c, 7.5, 7.5, 4.4, 4.2, lambda dx, dy, d: 'b' if dx + dy < -2 else 'c' if dx + dy < 3 else 'd')
        return c.art(5, 6, ['2222', '2  2', '2222'])
    ellipse(c, 7.5, 8, 5.4, 5, 'K')
    return ellipse(c, 7.5, 9.5, 4.4, 3.2, 'e')


def roof_hole(w=80, h=64):
    """a hole in the cave's roof: the sky, leaves hanging into it, roots over its rim; five wide and four high, lies on the rock"""
    c = Canvas(w, h, L)
    cx, cy = (w - 1) / 2, 28

    def edge(x, y):
        t = math.atan2(y - cy, x - cx)
        return math.hypot((x - cx) / 36, (y - cy) / 23) / (1 + .07 * math.sin(3 * t + 1) + .05 * math.sin(7 * t))
    c.fill(lambda x, y: edge(x, y) < 1, lambda x, y: 'K' if edge(x, y) > .95 else 'u' if edge(x, y) > .86 else 'e' if edge(x, y) > .8 else 's' if y < 24 + 5 * math.sin(x / 9) else 'S')
    for x, y, r in ((34, 17, 5), (41, 15, 6), (48, 18, 4), (56, 34, 4), (62, 33, 3)):          # clouds
        ellipse(c, x, y, r, r * .6, 'o')
    leaf_rim = [(a * 11.25) for a in range(32)]
    for n, a in enumerate(leaf_rim):                                                             # leaves all round, more at the top
        t = math.radians(a + 180)
        r = .9 - (.12 if math.sin(t) < -.2 else 0)
        x, y = cx + math.cos(t) * 36 * r, cy + math.sin(t) * 23 * r
        if n % 5 == 3:
            continue
        ball(c, x, y, 5.4, 'abcd', 'e')
    for x, y0, n in ((14, 40, 18), (27, 46, 14), (52, 47, 15), (66, 38, 20)):                     # what hangs down over the rim
        for k in range(n):
            a = x + round(1.4 * math.sin(k / 3))
            c.dot(a - 1, y0 + k, 'K').dot(a, y0 + k, 'b' if k % 4 < 2 else 'c').dot(a + 1, y0 + k, 'e')
            if k % 4 == 1:
                c.dot(a - 2, y0 + k, 'c').dot(a + 2, y0 + k + 1, 'd').dot(a - 2, y0 + k - 1, 'b')
        c.dot(x + round(1.4 * math.sin(n / 3)), y0 + n, 'K')
    return c


def roots(w=48, h=64):
    """thick roots that have broken through the roof and hang down over the wall; three wide and four high, the last row over the player"""
    c = Canvas(w, h, L)
    for x0, y0, x1, y1, r in ((8, 2, 5, 50, 3.4), (22, 0, 25, 60, 4.4), (38, 3, 41, 46, 3.2), (22, 14, 13, 36, 2.4), (25, 20, 34, 52, 2.4), (8, 24, 2, 40, 1.8), (41, 20, 46, 38, 1.8)):
        steps = int(y1 - y0)
        for k in range(steps + 1):
            t = k / steps
            x = x0 + (x1 - x0) * t + 2.2 * math.sin(t * 7 + x0)
            q = max(1.2, r * (1 - t * .75))
            for i in range(-int(q) - 1, int(q) + 2):
                if abs(i) <= q:
                    c.dot(round(x) + i, y0 + k, 'K' if abs(i) > q - 1 else 't' if i < -q * .2 else 'T' if i < q * .5 else 'u')
    for x, y, r in ((6, 11, 5), (14, 7, 6), (24, 6, 6), (34, 7, 6), (42, 11, 5), (10, 13, 5), (20, 13, 6), (30, 14, 6), (38, 14, 5)):
        ball(c, x, y, r, 'abcd', 'K')
    return c


def vines(w=32, h=32):
    """leaves that hang down a wall"""
    c = Canvas(w, h, L)
    for n, (x, long) in enumerate(((3, 22), (9, 29), (15, 19), (21, 27), (27, 23))):
        for k in range((3, 0, 4, 1, 3)[n], long):                # they come over the lip one by one, not along a line
            a = x + round(math.sin(k / 3 + n))
            c.dot(a, k, 'd')
            if k % 5 == n % 3:
                c.art(a - 3, k - 1, [' bb Kc ', 'bacKbcd', ' dK dd '])
    return c.outline('K', inside=False)


def fern():
    c = Canvas(16, 16, L)
    for x, y, s in ((2, 5, -1), (13, 5, 1), (4, 2, -1), (11, 2, 1), (1, 9, -1), (14, 9, 1)):
        line(c, 7.5, 13, x, y, 1.5, lambda d: 'c' if d < .8 else 'd')
        line(c, 7.5, 12, (x + 7) / 2, y + 1, .7, 'b')
    line(c, 7.5, 14, 7.5, 3, 1.3, 'b')
    return c.outline('K', inside=False)


def moss(x, y, near):
    """a cushion of moss: a ragged round rim that thins out into single tufts"""
    from joins import far, RIM
    d, side = far(x, y, near, 9)
    k = RIM[(x if side in ('n', 's') else y if side in ('w', 'e') else x + y) % 16] * 1.3
    if d < k:
        return 'd' if d >= 0 and (x * 5 + y * 3) % 11 == 0 else None
    if d < k + 1:
        return 'e' if side[:1] == 's' or side[-1:] == 'e' else 'c'
    if d < k + 2.5 and (x + y) % 2:
        return 'e'
    if d < k + 3:
        return 'd'
    return 'b' if (x, y) in MOSS_LIGHT else 'd' if (x, y) in MOSS_DARK else 'c'


MOSS_LIGHT = {(3, 3), (4, 3), (5, 3), (4, 2), (11, 6), (12, 6), (12, 5), (6, 11), (7, 11), (14, 13), (15, 13), (1, 12)}
MOSS_DARK = {(3, 5), (4, 5), (11, 8), (12, 8), (13, 8), (6, 13), (7, 13), (1, 14), (9, 1), (8, 1)}
BLADES = ['    a       a   ', '   abK  a  abK  ', 'a  abc abK abcK ', 'bK abcKabcKabcKa', 'bcKabcKbcdKbcdKb', 'bcdbcdKbcdKbcdKb', 'dKeKdeKKdeKKdeeK', ' K  KK  KK  KK  ',
          '    a       a   ', 'a  abK  a  abK a', 'bK abc abK abcKb', 'bcKabcKabcKabcKb', 'bcKbcdKbcdKbcdKb', 'cdKbcdKbcdKbcdKc', 'eKKdeeKKdeKKdeKe', '    KK  KK  KK  ']


def turf(near=255):
    """tall grass under a hole in the roof; it ends in single blades"""
    from joins import far, RIM
    c = Canvas(16, 16, L).art(0, 0, BLADES)
    for y in range(16):
        for x in range(16):
            d, side = far(x, y, near, 8)
            if d < RIM[(x + 2 if side in ('n', 's') else y + 2 if side in ('w', 'e') else x + y) % 16] * 1.5 + (0 if side == 's' else 1):
                c.px[y, x] = 0
    return c


def burrow():
    """a den dug into a heap of earth, two wide and two high; in the rock's colours"""
    c = Canvas(32, 32, RAMP)
    ellipse(c, 15.5, 20, 15.4, 11.4, lambda dx, dy, d: '7' if d > .94 else '2' if dx + 2 * dy < -17 else '3' if dx + 2 * dy < -5 else '4' if dx + dy < 10 else '5')
    c.fill(lambda x, y: y > 27 and c.get(x, y), lambda x, y: '6' if y > 28 else '5')
    ellipse(c, 15.5, 20, 9, 7, lambda dx, dy, d: '2' if dy < -3 and d > .8 else '6' if d > .84 else '7')
    c.rect(8, 21, 23, 27, '7').h_line(9, 22, 27, '6')
    for x, y in ((4, 22), (6, 26), (26, 24), (25, 14), (10, 11)):
        c.rect(x, y, x + 2, y + 1, '1').h_line(x, x + 2, y + 2, '6')
    return c


def spike(w=16, h=32, wide=6.4, tall=27):
    """a stalagmite, wet and lit from the left"""
    c = Canvas(w, h, RAMP)
    cx, foot = (w - 1) / 2, h - 3
    for y in range(foot - tall, foot + 1):
        t = (y - (foot - tall)) / tall
        r = wide * t ** .75 + (.6 if (y // 5) % 2 else 0)
        for x in range(w):
            u = (x - cx) / max(r, .8)
            if abs(u) <= 1:
                k = '1' if u < -.45 and t < .75 else '2' if u < -.1 else '3' if u < .25 else '4' if u < .6 else '5'
                c.dot(x, y, k if y % 6 != 5 else str(min(6, int(k) + 1)))
    ellipse(c, cx, foot, wide + 1, 2.4, '5')
    return c.outline('7')


def spikes():
    """a group of them, two wide and three high"""
    c = Canvas(32, 48, RAMP)
    c.paste(spike(16, 40, 6, 35), 9, 4).paste(spike(16, 28, 5.4, 20), 0, 18).paste(spike(14, 24, 5, 17), 18, 22)
    return c



# ---------------------------------------------------------------- the sea's things and water with a light in it

DAY = '24304c ffffff d8f4ff a4e0fc 70c4f4 409cdc 2c74bc 1c5490 ffeec0 ecd090 c8a468 946c48 f49484 d85c64 8c3c50'.split()
D = {' ': 0, **dict(zip('K*abcdefsStTrRQ', range(1, 16)))}


def opening(x, y, cx, foot, w, h):
    """how deep a pixel lies in a ragged arch"""
    if y > foot:
        return -1
    t = (foot - y) / h
    half = w * (1 - max(0, t) ** 2.6) + 1.6 * math.sin(y / 3.1) + 1.2 * math.sin(y / 1.7 + (x > cx) * 2)
    return min(half - abs(x - cx), (h - (foot - y)) + 2 * math.sin(x / 4))


def sea_hole(w=80, h=64):
    """a hole in the wall and the bright sea behind it; five wide and four high, stands on the wall's foot"""
    c = Canvas(w, h, D)
    cx, foot = (w - 1) / 2, h - 1
    d = lambda x, y: opening(x, y, cx, foot, 36, 60)

    def colour(x, y):
        if d(x, y) < 2:
            return 'K'
        if d(x, y) < 5:
            return 'f' if x > cx else 'e'
        if y < 32:
            return '*' if ((x - 50) / 9) ** 2 + ((y - 24) / 4) ** 2 < 1 or ((x - 42) / 6) ** 2 + ((y - 26) / 3) ** 2 < 1 or ((x - 27) / 6) ** 2 + ((y - 17) / 2.4) ** 2 < 1 else 'c' if y < 13 else 'b' if y < 23 else 'a'
        if y == 32:
            return 'e'
        glitter = abs(x - 34) < 3 + (y - 32) * .32 and (x * 3 + y * 5) % 11 < 4
        if y < 54:
            return '*' if glitter and y % 3 == 0 else 'e' if y < 38 else 'd' if (y + (x // 6) % 2) % 5 else 'c'
        wave = 55 + 1.6 * math.sin(x / 4)
        return '*' if abs(y - wave) < 1.2 else 'c' if y < wave else 's' if y > 60 else 'b'
    c.fill(lambda x, y: d(x, y) >= 0, colour)
    for x, y in ((22, 23), (56, 14)):                        # gulls
        c.art(x, y, ['ee  ee', '  ee  '])
    return c


def mouth(w=48, h=48):
    """a low way out into daylight: three wide and three high, its middle is walked through"""
    c = Canvas(w, h, D)
    cx, foot = 23.5, h - 1
    d = lambda x, y: opening(x, y, cx, foot, 17, 38)
    return c.fill(lambda x, y: d(x, y) >= 0, lambda x, y: 'K' if d(x, y) < 2 else 'e' if d(x, y) < 3.4 else 'c' if d(x, y) < 6 else 'a' if d(x, y) < 9 else '*')


def glowing(x, y, near, which=0):
    """water with a blue light far down; which: how thick the glints swarm"""
    from joins import far
    d, side = far(x, y, near, 8)
    if d < 0:
        return None
    if d < 1:
        return 'K'
    if d < 3 and side[:1] == 'n' or d < 2:
        return 'f'
    if d < 4:
        return 'e'
    k = (x + 2 * y) % 16 in (0, 1) and x % 8 < 5
    if d < 9:
        return 'c' if k else 'd'
    for px, py, big in GLINTS[which]:
        if (x, y) == (px, py):
            return '*'
        if abs(x - px) + abs(y - py) == 1:
            return 'a' if big else 'b' if y == py else 'c'
        if big and abs(x - px) + abs(y - py) == 2:
            return 'b'
    return 'd' if k and which != 1 else 'c'


GLINTS = ((), ((3, 4, 1), (9, 3, 0), (6, 9, 0), (12, 7, 1), (10, 12, 0), (3, 13, 0)), ((11, 5, 0), (5, 11, 1)), ((4, 3, 0),))


def wet(x, y, near):
    """sand the last tide has left wet, a line of foam at its edge"""
    from grounds import depth, cut_corner
    if cut_corner(x, y, near, 5):
        return None
    d, _ = depth(x, y, near)
    w = (0, 1, 1, 2, 2, 1, 1, 0)[(x + y) % 8]
    if d < w:
        return None
    return '*' if d - w < 1 else 's' if d - w < 2 else 'S' if (x * 5 + y * 3) % 23 == 0 else 't' if (x + 7 * y) % 29 != 3 else 'T'


def shells():
    return Canvas(16, 16, D).art(1, 4, ['  KKK     ', ' K*rrK    ', 'K*r*rRK   ', 'Kr*r*RK K ', ' KrRrK K*K', '  KKK K**sK', '      KsStK', '       KKK '])


def star():
    return Canvas(16, 16, D).art(2, 2, ['     KK     ', '    KrrK    ', '    K*rK    ', 'KKKKrrrRKKKK', 'K*rrrsrrrRRK', ' KKrrrrrRKK ', '  KrsrrsRK  ', '  KrrrrRRK  ', ' KrrRKKrRRK ', ' KrRK  KRRK ', '  KK    KK  '])


def driftwood():
    c = Canvas(32, 16, D)
    line(c, 3, 11, 28, 7, 2.6, lambda d: 's' if d < .8 else 'S')
    line(c, 4, 12.5, 28, 8.5, 1.2, 't')
    line(c, 12, 9, 8, 3, 1.3, 'S')
    line(c, 20, 8, 24, 2, 1.3, 'S')
    return c.outline('K', inside=False).h_line(9, 14, 11, 'T').h_line(18, 22, 9, 'T')


def curtain(w=80, h=80):
    """threads of rain under a hole in the roof (fringe), down to a ring of splashes; five wide and five high, the upper two rows empty"""
    c = Canvas(w, h, D)
    for n in range(17):
        x = 10 + n * 3.7
        for y in range(32 + (n * 7) % 5, 72 + (n * 5) % 7):
            k = (y + n * 11) % 13
            if k < 9:
                c.dot(round(x - (y - 20) / 16), y, '*' if k < 3 else 'a' if k < 6 else 'b')
    for x, y in ((8, 72), (20, 76), (33, 73), (46, 77), (60, 73), (70, 76)):
        c.art(x - 3, y - 2, ['*  *  ', ' a  a ', 'bbbbbb'])
    return c


def fringe(w=80, h=32):
    """the hole the rain falls through: a pale sky, leaves round it"""
    c = Canvas(w, h, L)
    ellipse(c, 39.5, 15.5, 35, 12.5, lambda dx, dy, d: 'e' if d > .8 else 'S' if dy > 5 else 's' if dy > -2 else 'o')
    for n in range(30):
        t = math.radians(n * 12)
        if n % 6 != 4:
            ball(c, 39.5 + math.cos(t) * 34, 15.5 + math.sin(t) * 11.5, 4.4, 'abcd', 'K')
    return c


def puddle(x, y, near, which=0):
    """rain water a finger deep; which: 0 still, 1 two rings, 2 one wide ring, 3 a drop that has just fallen"""
    from joins import far, RIM
    d, side = far(x, y, near, 9)
    w = RIM[(x if side in ('n', 's') else y if side in ('w', 'e') else x + y) % 16] * .8
    if d < w:
        return None
    if d < w + 1:
        return 'f' if side[:1] == 'n' or side[-1:] == 'w' else 'e'
    if d < w + 2 and side[:1] == 'n':
        return 'e'
    for cx, cy, r in {1: ((5, 6, 3.6), (11.5, 12, 2)), 2: ((8, 8, 6),), 3: ((10, 5, 2.4),)}.get(which, ()):
        q = math.hypot(x - cx, (y - cy) * 1.7)
        if r - .9 < q < r + .1:
            return 'a' if y < cy else 'b'
        if which != 1 and q < .8:
            return '*'
    return 'c' if y in (4, 11) and (x + y) % 16 < 5 or y == 9 and 9 < x < 13 else 'd'


# ---------------------------------------------------------------- the great things of single caves, in the rock's colours

def boulder(w=48, h=48, bites=(), cracks=True, seed=0):
    """a great rock; bites: (x, y, r) taken out of it by teeth"""
    c = Canvas(w, h, RAMP)
    cx, cy, rx, ry = (w - 1) / 2, h * .54, w / 2 - 1.5, h * .43

    def edge(x, y):
        t = math.atan2(y - cy, x - cx)
        return math.hypot((x - cx) / rx, (y - cy) / ry) * (1 + .05 * math.sin(3 * t + seed) + .04 * math.sin(5 * t + 1 + seed))

    def gone(x, y):
        """inside a bite: how far from its rim, in pixels, or None"""
        best = None
        for bx, by, r in bites:
            t = math.atan2(y - by, x - bx)
            q = r + 1.8 * abs(math.sin(t * 4)) - math.hypot(x - bx, y - by)
            if q > 0 and (best is None or q > best):
                best = q
        return best

    def colour(x, y):
        u, v = (x - cx) / rx, (y - cy) / ry
        g = gone(x, y)
        if g is not None:
            return '7' if g < 1.4 else '5' if g < 4 else '6'
        k = u * .8 + v * 1.1
        return '7' if edge(x, y) > .955 else '1' if k < -1.05 else '2' if k < -.45 else '3' if k < .2 else '4' if k < .8 else '5' if k < 1.25 else '6'
    c.fill(lambda x, y: edge(x, y) <= 1 and y < h - 2, colour)
    if cracks:
        for pts in (((w * .34, h * .2), (w * .42, h * .36), (w * .36, h * .5), (w * .46, h * .66)), ((w * .42, h * .36), (w * .56, h * .42)), ((w * .7, h * .5), (w * .62, h * .66), (w * .68, h * .8))):
            for a, b in zip(pts, pts[1:]):
                line(c, *a, *b, .7, '6')
                line(c, a[0] + 1, a[1] + 1, b[0] + 1, b[1] + 1, .5, '2')
    return c.outline('7')


def bite(w=48, h=32):
    """a bite out of the wall itself; three wide, two high"""
    c = Canvas(w, h, RAMP)

    def q(x, y):
        best = -9
        for bx, by, r in ((14, 17, 11), (31, 15, 13), (23, 22, 9)):
            t = math.atan2(y - by, x - bx)
            best = max(best, r + 1.6 * abs(math.sin(t * 5)) - math.hypot(x - bx, y - by))
        return best
    return c.fill(lambda x, y: q(x, y) > 0, lambda x, y: ('1' if y > 17 else '7') if q(x, y) < 1.3 else '7' if q(x, y) < 5 and y < 20 else '5' if q(x, y) < 7 else '6')


def slot():
    """a crack one squeezes through sideways: one wide, three high, its foot is the way in"""
    c = Canvas(16, 48, RAMP)
    for y in range(3, 48):
        half = min(4.6, 1 + (y - 3) / 7) + .8 * math.sin(y / 3)
        x0 = 7.5 + 1.6 * math.sin(y / 9)
        for x in range(16):
            d = half - abs(x - x0)
            if d > -2:
                c.dot(x, y, '7' if d > 0 else '2' if x < x0 else '5')
    return c


def rib_arch(w=80, h=64):
    """two ribs of stone that meet over the way; five wide and four high, one walks under it"""
    c = Canvas(w, h, RAMP)
    cx = (w - 1) / 2
    for off, r0 in ((6, 0), (0, 0)):
        for side in (-1, 1):
            for k in range(120):
                t = k / 119
                a = math.radians(4 + 86 * t)
                x, y = cx + side * math.cos(a) * 32, 60 - math.sin(a) * 50 + (0 if off else 0)
                r = 6.6 - 2.6 * t
                if off:
                    continue
                for i in range(-8, 9):
                    for j in range(-8, 9):
                        d = math.hypot(i, j)
                        if d <= r:
                            q = (i * .8 + j) / r
                            px, py = round(x + i), round(y + j)
                            c.dot(px, py, '1' if q < -.75 else '2' if q < -.1 else '3' if q < .4 else '5' if q < .95 else '6')
    for side in (-1, 1):
        for k in range(1, 7):                                # joints, like a spine
            a = math.radians(4 + 13.5 * k)
            for r in range(-5, 6):
                x, y = cx + side * math.cos(a) * (32 + r), 60 - math.sin(a) * (50 + r)
                if c.get(round(x), round(y)):
                    c.dot(round(x), round(y), '6')
    ball(c, cx, 9, 6, '1234', '7')
    return c.outline('7')


def rubble():
    """what fell from the roof: two wide and two high"""
    c = Canvas(32, 32, RAMP)
    for x, y, r in ((16, 11, 7), (9, 19, 7), (23, 19, 7.4), (15, 24, 6), (5, 27, 3.6), (27, 27, 3.4)):
        c.fill(lambda a, b: abs(a - x) * .9 + abs(b - y) <= r * 1.35 and math.hypot(a - x, b - y) <= r, lambda a, b: '1' if (a - x) + (b - y) * 1.4 < -r * .6 else '3' if (a - x) + (b - y) < r * .35 else '5')
        c.outline('7')
    return c


def block():
    """a cut block of stone, to be pushed"""
    c = Canvas(16, 16, RAMP)
    c.box(0, 1, 15, 15, '7', '2').rect(1, 2, 14, 3, '1').v_line(1, 2, 13, '1').rect(12, 4, 14, 14, '4').rect(1, 12, 14, 14, '4').box(4, 5, 11, 11, '5', '3').h_line(5, 11, 11, '1')
    return c.v_line(11, 6, 11, '1')


PLANK = '34202c 74c4f0 4898d8 3070b0 28508c e8bc80 c89458 986844 6c4434 ffe894 ecb84c b08058 805438 ffffff 24384c'.split()   # canvas.HOUSE


def leaf_mat():
    """two great leaves laid down to sit on"""
    c = Canvas(32, 16, L)
    for x0, x1, y in ((1, 24, 6), (8, 30, 10)):
        for x in range(x0, x1 + 1):
            u = (x - x0) / (x1 - x0)
            half = 4.6 * math.sin(math.pi * u ** .8) + .4
            for k in range(-5, 6):
                if abs(k) <= half:
                    c.dot(x, y + k, 'K' if abs(k) > half - 1 else 'a' if k == 0 else 'd' if (x + abs(k)) % 5 == 0 else 'b' if k < 0 else 'c')
    return c


def sparks():
    """crystals set into the rock of a wall: two wide and two high; crystal.SHARD"""
    import crystal
    c = Canvas(32, 32, crystal.SHARD)
    for x, y, big in ((6, 7, 1), (20, 4, 0), (26, 13, 1), (12, 20, 0), (23, 26, 0), (4, 25, 1)):
        c.art(x - 3, y - 3, ['  KK  ', ' K*aK ', 'K*abcK', 'Kabcd K'[:6], ' KcdK ', '  KK  '] if big else [' KK ', 'K*bK', 'KbdK', ' KK '])
    for x, y in ((14, 9), (30, 5), (2, 15), (17, 29)):
        c.dot(x, y, '*').dot(x - 1, y, 'b').dot(x + 1, y, 'b').dot(x, y - 1, 'b').dot(x, y + 1, 'b')
    return c
