"""SPIKEMUTH: a shopping street under a roof by night, shut-up shops, neon and its light on the wet floor, a stage in a cage. The drawings;
the set is spikemuth.py."""
import math

from canvas import Canvas
from galar_shops import center, stall      # noqa: F401  shown in the night's colours

# K line; a b c d concrete light to dark, e joint; P p q pink light on it, G g h green; w s sheen of water; m grime; y lamp light
STREET = '1e1c2e 74748c 646479 565669 48485c 38384c d078a8 98608c 745670 70c0a0 548e88 4c6e74 8890b0 aab4d0 5c5468'.split()
F = {' ': 0, **dict(zip('KabcdePpqGghwsm', range(1, 16)))}
# W w v u wall light to dark; S s t shutter; P p q pink tube, G g h green tube; * white; y Y lamp
FRONT = '1e1c2e 7c7294 685f80 544c6a 403a54 a4a4ba 86869e 6a6a84 ffc4e4 ff5ca8 a83878 c8ffdc 58e0a0 2c8c70 ffffff'.split()
N = {' ': 0, **dict(zip('KWwvuSstPpqGgh*', range(1, 16)))}
# t u v boards; a b c amplifier; m n metal; L l lamp light; p q pink; g green; r red; * white
STAGE = '1e1c2e b08468 8a6450 644840 58587a 42405c 2e2c42 c4c8dc 8c90a8 fff6cc ecd890 ff5ca8 a83878 58e0a0 ffffff'.split()
S = {' ': 0, **dict(zip('KtuvabcmnLlpqg*', range(1, 16)))}


def night(colours, keep=()):
    """a palette by night: darker and more violet; `keep`: numbers of what shines by itself"""
    out = []
    for i, c in enumerate(colours, 1):
        r, g, b = (int(c[k:k + 2], 16) for k in (0, 2, 4))
        out.append(c if i in keep else '%02x%02x%02x' % (int(r * .62 + 10), int(g * .58 + 8), int(b * .70 + 22)))
    return out


# ---- the ground, the walls, the roof ------------------------------------------------------------------------------------------------------

def concrete(which=0):
    """one plate of concrete to a tile, damp; four that differ: plain, a crack, a wet patch, a drain"""
    def draw(x, y):
        if which == 1 and (x, y) in ((4, 5), (5, 5), (6, 6), (7, 7), (7, 8), (8, 9), (9, 9), (6, 9), (5, 10)):
            return 'e'
        if which == 2 and ((x - 7.5) / 5.6) ** 2 + ((y - 9) / 2.6) ** 2 < 1:
            return 's' if (y, x) in ((8, 5), (8, 6), (8, 7), (9, 10)) else 'w' if y < 9 else 'a'
        if which == 3 and 3 <= x <= 12 and 4 <= y <= 11:
            return 'K' if y in (4, 11) or x in (3, 12) else 'e' if x % 2 else 'a'
        if x == 15 or y == 15:
            return 'c' if (x + y) % 5 else 'd'
        return 'c' if (x * 5 + y * 3) % 23 == 4 else 'b'
    return draw


def roof(x, y, near):
    """the roof from above: rows of dark glass between iron ribs, a gutter where it ends over the street"""
    if not near & 1 and y < 4:
        return 'WvuK'[y]
    if not near & 4 and y > 10:
        return 'KWwvu'[y - 11]
    if not near & 8 and x < 2 or not near & 2 and x > 13:
        return 'v' if x in (1, 14) else 'K'
    if x in (7, 8):
        return 'v' if x == 7 else 'K'
    return 'K' if y == 15 else 'v' if (x + y) % 16 == 13 and 4 < y < 11 else 'u'


def wall(x, y, near):
    """the shops' wall: a girder above, dark plaster, tiles at the foot"""
    if not near & 1:
        if y < 3:
            return 'KWv'[y]
        if y < 10:
            k = (x + y - 3) % 16 if x < 8 else (x - (y - 3)) % 16
            return 'w' if abs((x % 16) - 7.5) > 6.6 - (y - 3) and abs((x % 16) - 7.5) < 8.2 - (y - 3) else 'u'
        return 'WvK'[y - 10] if y < 13 else 'u' if y < 15 else 'v'
    if not near & 4 and y > 5:
        return 'W' if y == 6 else 'K' if y == 15 else 'u' if (y - 7) % 4 == 3 or (x + (y - 7) // 4 * 4) % 8 == 7 else 'v'
    return 'u' if (x, y) in ((3, 4), (4, 4), (4, 5), (12, 11), (13, 11)) else 'w'


# ---- neon ---------------------------------------------------------------------------------------------------------------------------------

def neon(c, shapes, light='P', tube='p', halo='q'):
    """bent glass tubes: `shapes` are lists of points; a bright heart, the colour round it, its glow on the board behind"""
    core = set()
    for pts in shapes:
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            n = int(max(abs(x1 - x0), abs(y1 - y0)) * 2) + 1
            for i in range(n + 1):
                core.add((int(round(x0 + (x1 - x0) * i / n)), int(round(y0 + (y1 - y0) * i / n))))
    for r, k in ((2.3, halo), (1.1, tube)):
        for x, y in core:
            for j in range(-3, 4):
                for i in range(-3, 4):
                    if math.hypot(i, j) <= r:
                        c.dot(x + i, y + j, k)
    for x, y in core:
        c.dot(x, y, light)
    return c


def ring(cx, cy, rx, ry, a=0, b=360, step=20):
    return [(cx + rx * math.cos(math.radians(t)), cy + ry * math.sin(math.radians(t))) for t in range(a, b + 1, step)]


SIGNS = {'guitar': (('p', [[(35, 12), (30, 9), (26, 12), (27, 17), (25, 21), (30, 24), (36, 21), (40, 22), (42, 18), (38, 15), (54, 6), (57, 3)], [(52, 4), (56, 8)], [(32, 17), (35, 16)]]),),
         'star': (('g', [[(40, 4), (43, 11), (51, 11), (45, 15), (47, 22), (40, 18), (33, 22), (35, 15), (29, 11), (37, 11), (40, 4)]]),),
         'cup': (('p', [[(31, 11), (33, 22), (43, 22), (45, 11), (31, 11)], ring(47, 15, 4, 3, -80, 80)]), ('g', [[(35, 7), (37, 4)], [(40, 7), (42, 4)]])),
         'moon': (('g', [ring(40, 13, 9, 9, 60, 300, 15), ring(45, 13, 7, 7, 90, 270, 15)]),)}
TUBE = {'p': 'Ppq', 'g': 'Ggh'}


def shutter(c, x0, y0, x1, y1, tag=None):
    c.rect(x0, y0, x1, y1, 't')
    for y in range(y0, y1 + 1):
        c.h_line(x0, x1, y, 'SstK'[(y - y0) % 4] if (y - y0) % 4 < 3 else 't')
    c.box(x0 - 1, y0 - 1, x1 + 1, y1 + 1, 'K').rect(x0, y0, x1, y0 + 1, 'u').box((x0 + x1) // 2 - 4, y1 - 3, (x0 + x1) // 2 + 4, y1 - 1, 'K', 'S')
    if tag:                                                                                # sprayed on: a crooked crown, a bolt
        pts, k = tag
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            n = int(max(abs(bx - ax), abs(by - ay))) + 1
            for i in range(n + 1):
                x, y = int(ax + (bx - ax) * i / n), int(ay + (by - ay) * i / n)
                c.rect(x, y, x + 1, y + 1, k)
    return c


TAGS = {'crown': ([(24, 54), (22, 40), (30, 47), (39, 37), (47, 47), (55, 39), (54, 54), (24, 54)], 'p'),
        'bolt': ([(46, 35), (32, 47), (45, 46), (32, 57)], 'g'), None: None}


def shop(sign, tag=None, dead=False):
    """a shut-up shop, five wide and four high, for the arcade's wall: its neon sign on a black board over the shutter"""
    c = Canvas(80, 64, N)
    c.box(5, 27, 74, 63, 'K', 'v').v_line(6, 28, 62, 'w').v_line(73, 28, 62, 'u')
    shutter(c, 11, 33, 68, 62, TAGS[tag])
    c.box(12, 0, 67, 27, 'K', 'u').h_line(13, 66, 1, 'v').h_line(13, 66, 26, 'K')
    for tube, shapes in SIGNS[sign]:
        neon(c, shapes, *('vvK' if dead else TUBE[tube]))
    return c


def half_open(sign='cup'):
    """the one shop that is still open: shelves and light under a shutter halfway up"""
    c = shop(sign)
    c.box(10, 43, 69, 63, 'K', 'q').rect(11, 44, 68, 54, 'p').h_line(11, 68, 44, 'q').h_line(11, 68, 54, 'K').rect(11, 55, 68, 62, 'v').h_line(11, 68, 55, 'W')
    for x in range(14, 66, 8):
        k = 'G' if x % 3 == 0 else '*' if x % 3 == 1 else 'g'
        c.box(x, 47, x + 4, 53, 'K', k)
    return c


def big_shutter(open_=False):
    """the great shutter across the way to the tunnel: five wide and four high, its way three wide"""
    c = Canvas(80, 64, N)
    c.box(3, 5, 76, 63, 'K', 'w').v_line(4, 6, 62, 'W').v_line(75, 6, 62, 'u').h_line(4, 75, 6, 'W')
    c.box(12, 14, 67, 63, 'K', 'K')
    if open_:
        for y in range(20, 63):
            half = 27 if y > 50 else 24
            for x in range(40 - half, 40 + half):
                c.dot(x, y, 'u' if y > 46 + abs(x - 39.5) * .2 else 'K')
        shutter(c, 13, 15, 66, 20)
    else:
        shutter(c, 13, 15, 66, 62)
        for x in range(14, 66):
            for y in range(50, 57):
                c.dot(x, y, 'p' if (x + y) % 12 < 6 else 'K')
    for x in (7, 71):                                                                       # two lamps
        c.box(x - 1, 20, x + 2, 27, 'K', 'P' if not open_ else 'G')
    neon(c, [[(30, 9), (34, 9)], [(38, 9), (42, 9)], [(46, 9), (50, 9)]], *('Ppq' if not open_ else 'Ggh'))
    return c


def home_door(light='g'):
    """a door in the arcade's wall, three wide and four high, a small neon arrow over it; door (1, 3)"""
    c = Canvas(48, 64, N)
    c.box(11, 24, 36, 63, 'K', 'v').box(15, 29, 32, 63, 'K', 's').rect(16, 30, 31, 31, 'S').v_line(16, 30, 62, 'S').rect(19, 34, 28, 44, 'K').rect(20, 35, 27, 43, 'P' if light == 'p' else 'G').h_line(20, 27, 39, 'K')
    c.rect(19, 49, 28, 58, 't').box(28, 47, 30, 49, 'K', '*')
    neon(c, [[(24, 8), (24, 18)], [(20, 14), (24, 18), (28, 14)]], *TUBE[light])
    return c


def loose_sheet():
    """the hidden way: boards and one sheet of iron that hangs askew, two wide and four high; way (0..1, 3)"""
    c = Canvas(32, 64, N)
    c.box(1, 14, 30, 63, 'K', 'K')
    for x in range(3, 29, 4):
        lean = 0 if x < 14 else 2
        for y in range(16 + lean * 2, 48 + (x - 3) // 3):
            c.dot(x, y, 's').dot(x + 1, y, 's').dot(x + 2, y, 't').dot(x + 3, y, 'u')
    c.h_line(3, 28, 24, 'u').h_line(3, 28, 40, 'u').box(4, 18, 6, 20, 'K', 'S').box(25, 22, 27, 24, 'K', 'S')
    return c


def poster(kind=0):
    """MARNIE's face on a poster, or only a bolt and stripes: one wide and one high, for the wall"""
    c = Canvas(16, 16, N)
    c.box(2, 0, 13, 15, 'K', 'P' if kind == 0 else 'K' if kind == 1 else 'g')
    if kind == 0:                                                                          # a girl's head: black hair with two buns, a bow
        c.rect(5, 4, 10, 11, 'K').rect(3, 5, 4, 10, 'K').rect(11, 5, 12, 10, 'K').rect(6, 7, 9, 10, '*').dot(6, 8, 'K').dot(9, 8, 'K').rect(6, 2, 9, 3, 'p').rect(4, 12, 11, 13, 'q')
    elif kind == 1:
        for x, y in ((9, 2), (8, 3), (7, 4), (6, 5), (5, 6), (6, 6), (7, 6), (8, 6), (9, 6), (8, 7), (7, 8), (6, 9), (5, 10)):
            c.rect(x, y, x + 1, y, 'p')
        c.h_line(4, 11, 13, 'W')
    else:
        c.rect(3, 3, 12, 8, 'K').rect(5, 5, 6, 6, '*').rect(9, 5, 10, 6, '*').h_line(3, 12, 11, 'h').h_line(3, 12, 13, 'h')
    return c


def pool(colour='p'):
    """neon on the wet floor, five wide and three high, walked on: an oval in two steps, drawn out into streaks"""
    deep, mid, light = 'qpP' if colour == 'p' else 'hgG'
    c = Canvas(80, 48, F)
    for y in range(48):
        for x in range(80):
            r = ((x - 39.5) / 37) ** 2 + ((y - 18) / 25) ** 2
            streak = (x * 7 + x // 3 * 5) % 11
            if r < 1 - (streak % 3) * .07:
                c.dot(x, y, 'e' if (x % 16 == 15 or y % 16 == 15) and (x + y) % 5 == 0 else mid if r < .42 - streak * .015 else deep)
            if r < .3 and streak in (2, 7) and y % 7 < 5:
                c.dot(x, y, light)
    return c


# ---- the stage ----------------------------------------------------------------------------------------------------------------------------

def amplifier(c, x, y, tall=2):
    """a stack of loudspeakers, two tiles wide"""
    for j in range(tall):
        y0 = y + j * 24
        c.box(x, y0, x + 29, y0 + 23, 'K', 'b').h_line(x + 1, x + 28, y0 + 1, 'a').v_line(x + 1, y0 + 1, y0 + 22, 'a')
        for cx in (8, 21):
            for yy in range(24):
                for xx in range(30):
                    d = math.hypot(xx - cx, yy - 13)
                    if d < 6.2:
                        c.dot(x + xx, y0 + yy, 'K' if d > 5.2 else 'c' if d > 3.4 else 'n' if d < 1.4 else 'K')
        c.rect(x + 3, y0 + 3, x + 26, y0 + 4, 'c').dot(x + 25, y0 + 3, 'p' if j else 'g')
    return c


def stage():
    """The stage, eleven wide and seven high: a black cloth with a crooked pink crown of neon, stacks of loudspeakers, two beams of light
    that meet on the boards, a step up in front. Its first four rows on the wall. Walked on: the boards between the loudspeakers and the steps"""
    c = Canvas(176, 112, S)
    c.rect(0, 0, 175, 70, 'K')
    for x in range(0, 176):                                                                 # the cloth in folds
        k = 'c' if x % 16 in (3, 4, 5, 6) else 'K'
        c.v_line(x, 6, 63, k)
    c.rect(0, 0, 175, 5, 'n').h_line(0, 175, 0, 'K').h_line(0, 175, 1, 'm').h_line(0, 175, 5, 'K')
    for x in range(4, 176, 8):
        c.dot(x, 3, 'K').dot(x + 1, 3, 'K')
    c.rect(0, 64, 175, 95, 'u')                                                             # boards
    for y in range(64, 96):
        for x in range(176):
            if y % 8 == 7:
                c.dot(x, y, 'v')
            elif y % 8 == 0:
                c.dot(x, y, 't')
            if (x + y // 8 * 24) % 64 == 0:
                c.dot(x, y, 'v')
    c.rect(0, 96, 175, 111, 'c').h_line(0, 175, 95, 'K').rect(0, 96, 175, 98, 't').h_line(0, 175, 99, 'K').h_line(0, 175, 111, 'K')
    for x in range(0, 176, 16):
        c.v_line(x, 100, 110, 'K').v_line(x + 1, 100, 110, 'b')
    for y, k in ((96, 't'), (100, 'K'), (101, 'm'), (102, 'n'), (105, 'K'), (106, 'm'), (107, 'n'), (110, 'K'), (111, 'K')):
        c.h_line(64, 111, y, k)
    for y in (103, 104, 108, 109):
        c.h_line(64, 111, y, 'b')
    c.v_line(63, 95, 111, 'K').v_line(112, 95, 111, 'K')
    for lamp, way in ((50, 1), (125, -1)):                                                  # two beams in two steps
        for y in range(12, 84):
            mid, half = lamp + way * (y - 12) * .52, 3 + (y - 12) * .2
            for x in range(int(mid - half), int(mid + half) + 1):
                if y < 64:
                    c.dot(x, y, 'a' if abs(x - mid) < half * .55 else 'b')
        c.box(lamp - 5, 5, lamp + 5, 12, 'K', 'n').rect(lamp - 3, 11, lamp + 3, 13, 'L')
    for y in range(66, 95):                                                                  # where they meet
        for x in range(50, 126):
            r = ((x - 87.5) / 34) ** 2 + ((y - 80) / 13.5) ** 2
            if r < 1:
                c.dot(x, y, 'l' if y % 8 == 7 else 'L' if r < .55 else 'l' if y % 8 != 0 or r < .8 else 't')
    crown = Canvas(176, 112, S)
    neon(crown, [[(68, 48), (64, 22), (76, 34), (87, 16), (99, 34), (112, 21), (107, 48), (68, 48)], [(74, 41), (80, 45)], [(101, 41), (95, 45)]], '*', 'p', 'q')
    c.paste(crown, 0, 0)
    for x in (1, 145):
        amplifier(c, x, 22)
    for x in (33, 128):                                                                      # small ones before them
        c.box(x, 56, x + 14, 71, 'K', 'b').h_line(x + 1, x + 13, 57, 'a').box(x + 3, 60, x + 11, 68, 'K', 'c').rect(x + 6, 63, x + 8, 65, 'n')
    return c


def microphone():
    """a microphone on its stand: one wide and two high"""
    c = Canvas(16, 32, S)
    c.v_line(7, 9, 28, 'K').v_line(8, 9, 28, 'n').h_line(4, 11, 29, 'K').h_line(3, 12, 30, 'K').box(6, 3, 10, 8, 'K', 'm').dot(7, 4, '*').h_line(7, 9, 7, 'n')
    return c


def cage(v):
    """`F`: wire mesh between iron posts, one tile high, as wide as you like; v: which neighbours go on"""
    c = Canvas(16, 16, S)
    n, e, s, w = (v >> k & 1 for k in range(4))
    if e or w or not (n or s):
        for x in range(0 if w else 7, 16 if e else 9):
            for y in range(1, 14):
                if (x + y) % 4 == 0 or (x - y) % 4 == 0:
                    c.dot(x, y, 'm' if (x + y) % 4 == 0 and y % 2 else 'n')
        c.h_line(0 if w else 7, 15 if e else 8, 0, 'm').h_line(0 if w else 7, 15 if e else 8, 1, 'K').h_line(0 if w else 7, 15 if e else 8, 14, 'K')
    if n or s:
        c.rect(6, 0 if n else 1, 9, 15 if s else 14, 'K').rect(7, 0 if n else 1, 7, 15 if s else 13, 'm').rect(8, 0 if n else 1, 8, 15 if s else 13, 'n')
        for y in range(3 if n else 5, 16, 4):
            c.h_line(7, 8, y, 'K')
    if not (n or s) and not (e and w) or (n or s) and (e or w):
        c.box(5, 0, 10, 15, 'K', 'n').v_line(6, 1, 14, 'm').h_line(5, 10, 0, 'K')
    return c


# ---- what lies about ----------------------------------------------------------------------------------------------------------------------

def crates(kind=0):
    """crates of posters, two wide and two high: one on the other, rolls sticking out; kind 1: one crate, one wide and one high"""
    def box(c, x, y, w, h):
        c.box(x, y, x + w, y + h, 'K', 'u').h_line(x + 1, x + w - 1, y + 1, 't').h_line(x + 1, x + w - 1, y + h // 2, 'v').v_line(x + 4, y + 2, y + h - 1, 'v').v_line(x + w - 4, y + 2, y + h - 1, 'v').v_line(x + 5, y + 1, y + h - 1, 't').h_line(x + 1, x + w - 1, y + h - 1, 'v')
    if kind == 1:
        c = Canvas(16, 16, S)
        box(c, 0, 1, 15, 14)
        return c
    c = Canvas(32, 32, S)
    for x, y, k in ((9, 2, '*'), (13, 0, 'p'), (17, 3, '*'), (20, 1, 'g')):                  # rolls of paper
        c.box(x, y, x + 3, 10, 'K', k).dot(x + 1, y + 1, 'K')
    box(c, 6, 8, 19, 11)
    box(c, 0, 19, 15, 12)
    box(c, 16, 19, 15, 12)
    return c


def bags():
    """two bags of rubbish, two wide and one high"""
    c = Canvas(32, 16, S)
    for cx, cy, r in ((21, 9, 6.4), (9, 10, 5.6)):
        for y in range(16):
            for x in range(32):
                d = math.hypot(x - cx, (y - cy) * 1.1)
                if d < r:
                    c.dot(x, y, 'K' if d > r - 1.1 else 'a' if x < cx - 1 and y < cy - 1 else 'b' if y < cy + 2 else 'c')
        c.rect(cx - 1, cy - int(r) - 1, cx + 1, cy - int(r) + 1, 'K').dot(cx, cy - int(r), 'n')
    return c


def machine(light='g'):
    """a drinks machine still alight: one wide and two high"""
    c = Canvas(16, 32, N)
    a, b, d = TUBE[light]
    c.box(1, 2, 14, 31, 'K', d).v_line(2, 3, 30, b).h_line(2, 13, 3, b).box(3, 6, 10, 18, 'K', a)
    for y in (7, 11, 15):
        for x in (4, 6, 8):
            c.rect(x, y, x, y + 2, b if (x + y) % 4 else 'K').dot(x + 1, y + 1, '*')
    return c.rect(12, 8, 12, 11, '*').box(4, 22, 11, 26, 'K', 'K').h_line(4, 11, 22, b)


def wires():
    """cables with small coloured lamps across the street, seven wide and two high; one walks under them"""
    c = Canvas(112, 32, N)
    for x in range(112):
        u = (x - 55.5) / 55.5
        y = int(3 + 17 * (1 - u * u))
        c.dot(x, y, 'K').dot(x, y + 1, 'K')
        if x % 12 == 3:
            a, b, _ = TUBE['p' if x // 12 % 2 else 'g']
            c.box(x - 2, y + 2, x + 2, y + 7, 'K', b).rect(x - 1, y + 3, x, y + 4, a)
    return c


def mat():
    """the way out of a room: a rubber mat before a dark gap, two wide"""
    c = Canvas(32, 16, F).fill(lambda x, y: True, lambda x, y: 'b')
    c.box(2, 2, 29, 13, 'K', 'e')
    for y in (4, 6, 9, 11):
        c.h_line(4, 27, y, 'm')
    return c


def drain_pipe():
    """a pipe and a meter on the wall: one wide and four high"""
    c = Canvas(16, 64, N)
    c.rect(4, 13, 7, 63, 'K').v_line(5, 13, 62, 'W').v_line(6, 13, 62, 'v')
    for y in (20, 44):
        c.box(3, y, 8, y + 2, 'K', 'w')
    return c.box(8, 28, 15, 38, 'K', 's').rect(10, 30, 13, 33, 'K').dot(11, 31, 'G').dot(12, 32, 'g')


# ---- outside: the arcade's back, patched with whatever was at hand -------------------------------------------------------------------------

# K line; a b c d grey iron; r s t rust; g h i old green paint; u v w roof; * white
SCRAP = '26263a b8bcc8 9094a8 6c7088 50546c c88c64 a06448 744838 88a898 648478 48645c 7c8098 64687f 4c5068 ecf0f0'.split()
X = {' ': 0, **dict(zip('Kabcdrstghiuvw*', range(1, 16)))}
SHEETS = ('abcd', 'rstK', 'abcd', 'ghiK', 'bbcd', 'rstK', 'bbcd', 'ghiK')
HIGH = (3, 0, 5, 2, 6, 1, 4, 0)


def scrap(row):
    """a tile of the fence of scrap metal: sheets of iron, eight wide, no two alike side by side; row 0 the ragged top, 1 the middle, 2 the
    foot. A tile is two sheets, and four tiles differ: draw(which)"""
    def tile(which):
        c = Canvas(16, 16, X)
        for k in (0, 1):
            n = (which * 2 + k) % 8
            light, mid, deep, line = SHEETS[n]
            x0, top = k * 8, HIGH[n] if row == 0 else 0
            for y in range(top, 16):
                for i in range(8):
                    c.dot(x0 + i, y, 'K' if i == 7 or y == top and row == 0 else light if i in (0, 3) else deep if i in (2, 6) else mid)
            if row == 0:
                c.dot(x0 + 2, top + 2, 'K').dot(x0 + 5, top + 2, 'K')
            if row == 1 and n == 3:                                                        # a patch riveted on
                c.box(x0, 4, x0 + 6, 11, 'K', 'r' if light != 'r' else 'b').dot(x0 + 1, 5, '*').dot(x0 + 5, 10, 't')
            if row == 1 and n % 3 == 1:
                c.h_line(x0, x0 + 6, 12, deep)
            if row == 2:
                c.h_line(x0, x0 + 6, 9, deep).h_line(x0, x0 + 6, 14, 't' if light != 'g' else 'i').h_line(x0, x0 + 7, 15, 'K')
                if n % 2:
                    c.dot(x0 + 2, 12, 't').dot(x0 + 3, 13, 't')
        if row == 0:
            for x in range(16):                                                                   # what stands behind the ragged top: the roof's edge
                for y in range(16):
                    if not c.get(x, y):
                        c.dot(x, y, 'w')
        return c
    return tile


def outer_roof(x, y, near):
    """the arcade's roof by daylight, from above"""
    if not near & 8 and x < 2 or not near & 2 and x > 13:
        return 'K' if x in (0, 15) else 'u'
    if not near & 1 and y < 3:
        return 'KuK'[y]
    return 'u' if x % 8 == 0 else 'w' if x % 8 == 1 or y == 15 else 'v'


def hidden_sheet():
    """the one sheet that hangs loose: two wide and three high, the dark behind it; way (0..1, 2)"""
    c = Canvas(32, 48, X)
    for k, f in ((0, scrap(0)), (1, scrap(1)), (2, scrap(2))):
        c.paste(f(0), 0, k * 16).paste(f(1), 16, k * 16)
    c.box(3, 12, 28, 47, 'K', 'K')
    for i in range(17):
        for y in range(9 + i // 3, 40 + i // 3):
            c.dot(9 + i - (y - 9) // 7, y, 'K' if i in (0, 16) or y in (9 + i // 3, 39 + i // 3) else 'a' if i % 4 == 1 else 'c' if i % 4 == 3 else 'b')
    return c.dot(12, 12, 'K').dot(22, 15, 'K')


def crooked_sign():
    """a signpost that leans, an arrow with a crown on it: two wide and two high"""
    c = Canvas(32, 32, X)
    for y in range(8, 31):
        x = 13 + (30 - y) // 6
        c.h_line(x, x + 3, y, 'K').dot(x + 1, y, 'r').dot(x + 2, y, 's')
    for x in range(3, 30):
        lift = (x - 3) // 6
        tip = max(0, x - 24)
        for y in range(5 + tip, 17 - tip):
            c.dot(x, y + 4 - lift, 'K' if y in (5 + tip, 16 - tip) or x == 3 else 'r' if y < 8 else 's')
    for x, y in ((9, 12), (9, 11), (10, 13), (11, 12), (12, 11), (13, 12), (14, 11), (15, 10), (15, 11), (9, 13), (10, 14), (11, 14), (12, 13), (13, 13), (14, 13), (15, 12)):
        c.dot(x, y, '*')
    return c.h_line(9, 20, 30, 'K')


SEE = {'scrap': SCRAP, 'street': STREET, 'front': FRONT, 'stage': STAGE}
