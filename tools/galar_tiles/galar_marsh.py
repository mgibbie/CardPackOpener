"""Wet country of the Isle: shallow pools one wades through, mud, bulrushes, orange flowers, the white rope on floats, a willow; and what a
wood of giants needs: trunks like walls, leaves as big as a door, ferns, hanging vines. No set of its own."""
import math

from build import Layer
from canvas import Canvas
from galar import edge, LEAF, tufts
from galar_caves import far
from galar_isle import SANDS
from grounds import letter
from gymkit import ellipse, line

# K outline; o p r orange flowers; a b c d water, light to deep; e h bank, light and dark; m n u v mud; g reeds
MARSH = {' ': 0, **dict(zip('Kopr*abcdehmnug', range(1, 16)))}
POOL_COLOURS = '3c4438 ffd078 f4923c b84c28 f0fcf4 bce8e4 90d0d4 6cb4c0 4c8ca0 a08850 6c5838 b4945c 947444 6c5434 7c9444'.split()


def glints(x, y):
    return '*' if y == 4 and 3 <= x <= 7 else 'a' if y == 5 and 6 <= x <= 10 or y == 11 and 9 <= x <= 13 or y == 12 and 1 <= x <= 3 else 'b'


def pool(x, y, near):
    """a shallow pool in the grass, its outline round: the far bank shows its earth and its shade on the water, the near one a line of light"""
    d, side = far(x, y, near, 11)
    d -= (x * 5 + y * 3) % 8 in (0, 1, 2)
    if d < 0:
        return None
    if side[:1] == 'n':
        return 'heddcc'[int(d)] if d < 6 else glints(x, y)
    if side in ('w', 'e'):
        return 'hdc'[int(d)] if d < 3 else glints(x, y)
    return 'gaab'[int(d)] if d < 3 else glints(x, y)


def mud(x, y, near):
    d, side = edge(x, y, near)
    if d < 0:
        return None
    if d == 0:
        return 'u' if side in ('n', 'w', 'nw', 'ne') else 'n'
    if d == 1 and side[:1] == 'n':
        return 'n'
    if y in (4, 5) and 8 <= x <= 11:                                  # a wet place that shines
        return 'u' if y == 5 else 'e'
    return 'n' if y in (9, 10) and 2 <= x <= 5 + (y == 9) or y == 14 and 9 <= x <= 12 else 'u' if (y, x) in ((8, 3), (8, 4), (13, 10), (13, 11)) else 'm'


RINGS = {**{(x, y): 'a' for x, y in ((4, 4), (5, 4), (6, 4), (7, 4), (2, 5), (3, 5), (8, 5), (9, 5), (1, 6), (10, 6), (2, 7), (9, 7), (3, 8), (4, 8), (7, 8))}, (5, 6): '*', (6, 6): '*',
         (12, 11): 'a', (13, 11): 'a', (11, 12): 'a', (14, 12): 'a', (12, 13): 'c', (13, 13): 'c', (5, 9): 'c', (6, 9): 'c'}


def rained(x, y, near):
    """a puddle in the rain: rings where the drops fall"""
    k = pool(x, y, near)
    return RINGS.get((x, y), 'b') if k in ('b', 'a', '*') and far(x, y, near, 11)[0] > 3 else k


def wet(s, bank='marsh', c='o', dirt='u', draw=pool):
    s.keys['marsh'] = MARSH
    if c:
        s.letters[c] = letter(s, 'a shallow pool, one wades through it', bank, MARSH, draw, 0x17, 'lawn', joins='')
        s.know('pool', s.letters[c]['blob'])
    if dirt:
        s.letters[dirt] = letter(s, 'mud', bank, MARSH, mud, 0, 'lawn', joins='d')
        s.know('mud', s.letters[dirt]['blob'])


RUSH = ['          K     ',
        '     K   KhK    ',
        '    KhK  KhK    ',
        '    KhK  KeK    ',
        '    KeK  KhK    ',
        '    KhK   g  K  ',
        '  K KhK g g KhK ',
        ' KhK g  g g KeK ',
        ' KhK g ggg  KhK ',
        ' KeK g  gg   g  ',
        ' KhK gg gg g g  ',
        '  g  gg gg gg   ',
        '  gg  g gg gg   ',
        '   g  gggggg    ',
        '   gggugguggg   ',
        '    ugguugguu   ',
        '     uuuuuu     ']


def rushes():
    """bulrushes, one wide and two high; one walks behind the tips"""
    return Canvas(16, 32, MARSH).art(0, 12, RUSH)


def float_rope(near):
    """the white rope over a river: it lies on round floats, white and red"""
    c = Canvas(16, 16, SANDS)
    n, e, s_, w = near & 1, near & 2, near & 4, near & 8
    if e or w or not (n or s_):
        for x in range(0 if w else 8, 16 if e else 8):
            y = 8 + (x % 16 in (0, 1, 2, 13, 14, 15))
            c.dot(x, y, '*').dot(x, y + 1, 'q').dot(x, y + 2, 'K')
    if n or s_:
        for y in range(0 if n else 8, 16 if s_ else 8):
            c.dot(7, y, '*').dot(8, y, '*').dot(9, y, 'q')
    c.art(3, 3, ['  KKKKK  ', ' KlllSdK ', 'KllllSSdK', 'KrrrrrrcK', 'KrprrrrcK', 'KlllSSSdK', ' KlSSSdK ', '  KKKKK  '])
    return c.h_line(2, 12, 11, 'a').h_line(4, 10, 12, 'a')


def willow(w=80, h=80):
    """the one tree of an island: a wide low dome whose boughs hang to the ground like a curtain; five wide and five high"""
    c = Canvas(w, h, LEAF)
    cx = w / 2 - .5
    ellipse(c, cx + 2, h - 9, w * .44, 8, 'G'), ellipse(c, cx + 1, h - 9, w * .34, 5.6, 'E')
    for y in range(40, h - 5):                                                  # the trunk leans a little and parts below the crown
        k = max(0, y - h + 14)
        a, b = cx - 6 - k * k * .08, cx + 5 + k * k * .08
        for x in range(round(a), round(b) + 1):
            u = (x - a) / (b - a)
            c.dot(x, y, 'K' if x in (round(a), round(b)) or y == h - 6 else 'o' if u < .3 and y > 58 else 'e' if u > .7 or (x * 7 + y // 4 * 3) % 9 == 0 or y < 58 else 'b')
    crown = Canvas(w, h, LEAF)
    for low, r, tier in ((62, 1, 2), (47, .86, 1), (33, .62, 0)):              # three curtains, the longest first
        for x in range(w):
            u = (x - cx) / (w / 2 - 1.5) / r
            if abs(u) >= 1:
                continue
            strand, in_ = divmod(x + (tier * 3), 5)
            top = 24 - 22 * math.sqrt(1 - u * u) + (1 - r) * 4
            foot = low - (0, 4, 1, 6, 2, 5, 3)[strand % 7] * 1.4 + (4 if abs(u) > .72 and tier == 2 else 0) - abs(in_ - 2) * 1.5
            if tier == 2 and abs(u) < .34:                                      # it parts before the trunk
                foot -= 11 * (1 - abs(u) / .34) ** .5
            for y in range(int(top), int(foot) + 1):
                t = (y - top) / max(1, foot - top)
                v = t * 1.5 + u * .55 - .75 + (.35 if in_ in (4, 0) else -.2 if in_ == 1 else 0) + (.22 if (y + strand * 2) % 5 == 4 else 0)
                k = 'l' if v < -.45 else 'L' if v < .12 else 'd' if v < .72 else 'D'
                crown.dot(x, y, 'D' if y > foot - 1 or in_ == 4 and t > .72 else k)
    crown.outline('D')
    return c.paste(crown, 0, 0)


# ---- the wood of giants --------------------------------------------------------------------------------------------------------------------

def giant(w=80, h=112, seed=0):
    """A tree like a wall: a trunk three tiles thick with roots like buttresses, moss on its lit side, the foot of a crown that goes on
    out of sight. Five wide, seven high; the crown is walked behind."""
    c = Canvas(w, h, LEAF)
    cx = w / 2 - .5
    ellipse(c, cx + 2, h - 10, w * .49, 9, 'G'), ellipse(c, cx + 1, h - 10, w * .42, 7, 'E')
    fins = [(-34, .9), (-20, 1.0), (-4, 1.05), (12, 1.05), (27, .95), (36, .85)] if not seed else [(-36, .85), (-24, 1.0), (-9, 1.05), (7, 1.05), (21, 1.0), (34, .9)]
    half = lambda y: 26 + max(0, (y - h + 40) / 40) ** 2.2 * 12
    for y in range(30, h - 4):
        r = half(y)
        for x in range(w):
            u = (x - cx) / r
            if abs(u) > 1:
                continue
            q = max(0, (y - h + 52) / 52)                                      # folds run down into the roots
            fold = math.sin((u * 3.1 + seed * .7) * math.pi + math.sin(y * .07 + seed) * .7)
            v = u * .55 + fold * (.28 + .3 * q) + (.18 if (x * 5 + (y // 7) * 3) % 13 == 0 else 0)
            c.dot(x, y, 'o' if v < -.42 else 'b' if v < .28 else 'e' if v < .72 else 'K')
        c.dot(round(cx - r), y, 'K').dot(round(cx + r), y, 'K')
    for k in range(w):                                                          # the foot ends in toes
        u = (k - cx) / 38
        if abs(u) < 1:
            y = h - 9 + round(4 * math.sqrt(1 - u * u)) - (2 if math.sin((u * 3.1 + seed * .7) * math.pi) > .5 else 0)
            for v in range(y, h):
                if c.get(k, v) and c.get(k, v) not in (c.letters['G'], c.letters['E']):
                    c.dot(k, v, 'G' if v > y else 'K')
    for x0, y0, n in ((cx - 17, 52, 22), (cx - 10, 60, 13), (cx + 8, 56, 10), (cx - 19, 82, 12)):        # moss, in tongues
        for k in range(9):
            for y in range(int(y0) + abs(k - 4), int(y0 + n - abs(k - 4) * 1.6 + (k * 5 % 3))):
                x = int(x0) + k
                c.dot(x, y, 'L' if k < 4 and y < y0 + n * .5 else 'd')
    crown = Canvas(w, h, LEAF)
    blobs = [(cx + dx, dy, r) for dx, dy, r in ((-14, 10, 11), (14, 10, 11), (0, 9, 12), (-29, 18, 10), (29, 18, 10), (-14, 22, 11), (14, 22, 11), (0, 24, 12), (-31, 30, 8), (31, 30, 8), (-19, 35, 9.5),
                                                (19, 35, 9.5), (-6, 38, 9), (8, 38, 9))]
    tufts(crown, blobs, 'lLdD', 'D', (cx, 20, 40))
    for x, y, n in ((13, 40, 20), (24, 44, 13), (54, 43, 17), (64, 38, 24), (44, 46, 9)):                        # vines
        for k in range(n):
            a = x + round(math.sin(k * .5 + x) * .8)
            crown.dot(a, y + k, 'd' if k % 4 else 'L')
            if k % 4 == 1:
                crown.dot(a - 1, y + k, 'L').dot(a - 1, y + k + 1, 'd')
            elif k % 4 == 3:
                crown.dot(a + 1, y + k, 'L').dot(a + 1, y + k + 1, 'D')
    return c.paste(crown, 0, 0)


def blade(c, x0, y0, x1, y1, wide, tones, cuts=0):
    """one leaf as big as a door, from its stalk to its tip: a pale rib, a lit half and a dark half"""
    a, b, m, d = tones
    n = int(math.hypot(x1 - x0, y1 - y0) * 2)
    dx, dy = (x1 - x0) * 2 / n, (y1 - y0) * 2 / n
    size = math.hypot(dx, dy)
    nx, ny = -dy / size, dx / size
    if nx + ny > 0:                                                              # the lit half looks up and to the left
        nx, ny = -nx, -ny
    for k in range(n + 1):
        t = k / n
        x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
        r = wide * math.sin(math.pi * min(1, t ** .75)) ** .7 if 0 < t < 1 else 0
        if cuts and int(t * cuts * 2) % 2 and .2 < t < .92:
            r *= .72
        for j in range(int(r * 2) + 1):
            for side, tone in ((1, b), (-1, m)):
                px, py = x + nx * side * j / 2, y + ny * side * j / 2
                c.dot(round(px), round(py), d if j / 2 > r - 1 else a if side > 0 and j / 2 > r - 2.4 and t > .25 else tone)
    for k in range(n + 1):
        t = k / n
        if t < .93:
            c.dot(round(x0 + (x1 - x0) * t), round(y0 + (y1 - y0) * t), a)


def big_leaves(seed=0):
    """a plant whose leaves are as big as a door, three wide and two high; rain runs off them"""
    c = Canvas(48, 40, LEAF)
    ellipse(c, 25, 35, 15, 3.6, 'G')
    leaves = (((24, 33), (10, 5), 7), ((25, 33), (38, 4), 7), ((24, 34), (4, 18), 6.5), ((25, 34), (45, 19), 6.5), ((25, 34), (24, 10), 8)) if not seed else \
        (((24, 33), (24, 3), 7.5), ((24, 34), (5, 9), 7), ((25, 34), (43, 11), 7), ((24, 35), (11, 23), 6), ((25, 35), (38, 24), 6))
    for k, (a, b, r) in enumerate(leaves):
        blade(c, *a, *b, r, 'lLdD' if k > 1 else 'LLdD', 4)
    c.outline('D', box=(0, 0, 47, 34))
    for x, y in ((14, 14), (31, 13), (24, 20)):                                  # drops
        c.dot(x, y, '*').dot(x, y + 1, '*')
    return c


FERN = ['                ',
        '  l     l    l  ',
        ' lLl   lL   lL  ',
        '  dLl  lL  lLd  ',
        ' l dLl lL lLd l ',
        ' Ll dLllLlLd lL ',
        ' dLLldLLLLdlLLd ',
        '  ddLLdLLdLLdd  ',
        ' lllddLLLLddlll ',
        ' LLLLLdLLdLLLLL ',
        ' ddddLLDDLLdddd ',
        '  lLLLdDDdLLLl  ',
        ' LLddDDEEDDddLL ',
        ' d  EEEEEEEE  d ',
        '    G EEEE G    ',
        '                ']


APPLES = ((18, 14), (34, 9), (46, 20), (10, 28), (27, 27), (40, 36), (52, 34), (20, 42), (33, 47))


def apple_tree():
    """the tree that stands apart, red apples in it: four wide and five high"""
    from galar_wild import broad_tree
    c = broad_tree(64, 80, 2)
    for x, y in APPLES:
        c.art(x - 2, y - 2, [' DDD ', 'D*yyD', 'DyyYD', 'DyYYD', ' DDD '])
    return c


def jungle(seed=0):
    """a tree of the wet wood, 32 x 48: heaps of leaves of three sizes with dark hollows between them, a fan of broad leaves at the top and
    creepers that hang from its lower rim"""
    from galar import oak
    c, o = Canvas(32, 48, LEAF), oak()
    c.px[36:] = o.px[36:]
    c.px[36:][(c.px[36:] > 0) & (c.px[36:] < 5)] = 0
    crown = Canvas(32, 48, LEAF)
    tufts(crown, [(12, 9, 8), (23, 11, 6.6), (6, 17, 5.8), (26.5, 19, 5.2), (16, 19, 6.4), (8.5, 25, 6.6), (22.5, 26, 6.6), (4.8, 32, 4.6), (15.5, 32.5, 6.2), (26.6, 33, 5)], 'lLdD', 'D',
          (14, 19, 17))
    for cx, cy, r in ((19, 15, 2.2), (12, 20, 1.8), (28, 25, 1.6), (15, 27, 2), (9, 32, 1.6)):         # hollows
        for y in range(int(cy - r), int(cy + r) + 1):
            for x in range(int(cx - r * 1.5), int(cx + r * 1.5) + 1):
                if ((x - cx) / 1.5) ** 2 + (y - cy) ** 2 < r * r and crown.get(x, y):
                    crown.dot(x, y, 'D')
    for x1, y1 in ((3.5, 10), (7, 15), (13.5, 16.5), (19, 12), (18, 5)):                               # the fan
        blade(crown, 11, 6.5, x1, y1, 2.6, 'lLdD')
    for x, y, n in ((6, 35, 6), (12, 37, 5), (20, 36, 7), (26, 36, 4)):                                # creepers
        for k in range(n):
            crown.dot(x + (k % 4 == 2), y + k, 'd' if k % 3 else 'L')
    return c.paste(crown, 0, 0)


def bough():
    """a bough with vines and moss right over a way, five wide and three high; one walks beneath it"""
    c = Canvas(80, 48, LEAF)
    for x in range(80):
        y = 5 + math.sin(x * .075 + .4) * 4
        r = 3.4 - 1.2 * math.sin(math.pi * x / 79)
        for v in range(int(y - r), int(y + r) + 1):
            u = (v - y) / r
            c.dot(x, v, 'o' if u < -.5 else 'b' if u < .35 else 'e')
        c.dot(x, int(y - r) - 1, 'L' if x % 9 < 6 else 'K').dot(x, int(y + r) + 1, 'K')
        if x % 9 < 4:
            c.dot(x, int(y - r), 'd')
    for x, n in ((5, 30), (11, 18), (20, 27), (28, 12), (37, 21), (45, 33), (52, 15), (61, 24), (68, 36), (75, 17)):
        y = int(8 + math.sin(x * .075 + .4) * 4)
        for k in range(n):
            a = x + round(math.sin(k * .4 + x) * .8)
            c.dot(a, y + k, 'd')
            if k % 4 == 1:
                c.dot(a - 1, y + k, 'l').dot(a - 2, y + k + 1, 'L').dot(a - 1, y + k + 1, 'd')
            elif k % 4 == 3:
                c.dot(a + 1, y + k, 'L').dot(a + 2, y + k + 1, 'd').dot(a + 1, y + k + 1, 'D')
    return c
