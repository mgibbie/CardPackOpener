"""What the OBSIDIAN FIELDLANDS have of their own: a rope bridge, a tent with antlers, flower beds, a wall of lying logs, giant mushrooms, the dam and
its lodge, gnawed stumps, a reef; and `dye`, which gives a letter or a stamp the colours of another bank without one more piece."""
import copy
import math

from build import Layer
from canvas import Canvas
from grounds import SIDES
from gymkit import ellipse
from hisui import FIELD, KIT, LEAF, ROCK, SEA, WALL_A, WAY, around, rim, tile
from hisui_houses import HOUSE, TILED
from hisui_kit import bench, camp_fire, crate, order_box, put, table, tent
from hisui_plants import fence, stone, trunk, tufts
from hisui_timber import halves

WOOD = ('34282a f8e8bc e0bc80 b88c58 8c6440 ' + ' '.join(TILED[5:])).split()             # the bank `house` where there are no houses: 2-5 fresh cut wood

DARK = [*FIELD['rock'][:7], '26302e', *'a0b08c 7c9070 607860 4a6052 38483e 2a3630'.split(), '1a1e20']             # the bank `dark`: the rock of the lakes' rings, green-grey and steep


# ---- other colours, the same pieces ------------------------------------------------------------------------------------------------------

def dyed(s, i, swap):
    """the metatile i with its words of one bank in another"""
    n = {s.banks[a]: s.banks[b] for a, b in swap.items()}
    words = [w & 0xFFF | n.get(w >> 12, w >> 12) << 12 if w & 1023 > 512 else w for w in s.meta[i - 512]]
    return s.metatile(words[:4], words[4:], s.attr[i - 512])


def dye(s, c, new, swap, name, **more):
    """the letter `c` again as the letter `new`, its words of the banks `swap` in other banks"""
    def go(v):
        if isinstance(v, dict):
            return {k: go(w) for k, w in v.items()}
        if isinstance(v, (list, tuple)):
            return [go(w) for w in v]
        return dyed(s, v, swap) if isinstance(v, int) and not isinstance(v, bool) and v >= 512 else v
    s.letters[new] = {**go(copy.deepcopy(s.letters[c])), 'name': name, **more}
    return s


# ---- the rope bridge ---------------------------------------------------------------------------------------------------------------------

def rope_bridge(wide=3, long=6):
    """Planks hung in ropes, N to S: the first and the last row lie on the banks. Between the planks one sees the water; a thick hand rope at both sides
    with thin ones down to the planks"""
    w, h = wide * 16, long * 16
    c = Canvas(w, h, HOUSE)
    for y in range(3, h - 3):
        k = y % 8
        if k == 7:
            c.h_line(5, w - 6, y, 'K')
            continue
        if k == 6:
            c.h_line(5, w - 6, y, 'u')
            continue
        for x in range(4, w - 4):
            c.dot(x, y, 'g' if k == 0 else 't' if k == 1 and (x * 5 + y) % 7 < 3 else 'T' if k == 5 else 'G')
        c.dot(9 if y // 8 % 2 else 12, y, 'u')
    for y in range(1, h - 1):                                           # the ropes hang in bows from post to post
        k = y % 16
        x = 1 + (0, 0, 1, 1, 1, 2, 2, 2, 2, 2, 2, 1, 1, 1, 0, 0)[k]
        c.rect(0, y, 6, y, 0)
        c.dot(x - 1, y, 'K').dot(x, y, 'g').dot(x + 1, y, 'G' if k % 4 < 2 else 'u').dot(x + 2, y, 'K')
        if k in (4, 11):
            c.h_line(x + 3, 6, y, 'G').h_line(x + 3, 6, y + 1, 'K')
        elif k not in (5, 12):
            c.rect(5, y, 5, y, 'K') if k % 8 not in (6, 7) else None
            c.rect(6, y, 6, y, 'K') if k % 8 not in (6, 7) else None
    for y0 in (0, h - 16):                                              # a landing of boards on each bank, a stout post at every corner
        for y in range(16):
            i = 'K' if y in (0, 15) else ('g', 'G', 'G', 'G', 'T', 'u', 'K')[(y - 1) % 7]
            c.h_line(0, w - 1, y0 + y, i)
        c.rect(0, y0 + 1, 6, y0 + 14, 'T').v_line(0, y0, y0 + 15, 'K').v_line(7, y0, y0 + 15, 'K').v_line(1, y0 + 1, y0 + 14, 't').rect(1, y0 + 1, 6, y0 + 4, 'g').h_line(1, 6, y0 + 5, 'K')
        c.v_line(6, y0 + 6, y0 + 14, 'u').h_line(1, 6, y0 + 9, 'G').h_line(1, 6, y0 + 11, 'G').h_line(1, 6, y0 + 10, 'u')
    return halves(c)


# ---- the tent with two carved antlers ----------------------------------------------------------------------------------------------------

def antler(c, x, y, way=1):
    """one antler from its root at (x, y) up and outward: a thick curved beam, four tines"""
    beam = [(0, 0), (2, -4), (5, -8), (9, -11), (13, -14), (16, -18), (17, -23)]
    tines = [((3, -5), (8, -6), (11, -9)), ((8, -10), (7, -16), (8, -20)), ((13, -14), (18, -15), (21, -18)), ((15, -17), (12, -21), (12, -25))]

    def line(points, r0, r1):
        n = 24
        for k in range(n + 1):
            t = k / n * (len(points) - 1)
            i = min(int(t), len(points) - 2)
            f = t - i
            yield (points[i][0] * (1 - f) + points[i + 1][0] * f, points[i][1] * (1 - f) + points[i + 1][1] * f, r0 + (r1 - r0) * k / n)
    spots = [*line(beam, 2, 1.1)] + [p for t in tines for p in line(t, 1.2, .6)]
    for grow, ink in ((1.1, 'K'), (0, None)):
        for px, py, r in spots:
            for j in range(-4, 5):
                for i in range(-4, 5):
                    d = math.hypot(i, j)
                    if d <= r + grow:
                        c.dot(round(x + way * px) + i, round(y + py) + j, ink or ('*' if i * 1 + j <= 0 else 'v'))
    return c


def antler_tent():
    """MAI's tent [the antlers are ours]: 3 x 4, blue hem and band, antlers over the door"""
    t = tent(True, '*wvV')
    c = Canvas(48, 64, KIT).paste(t, 0, 16)
    for y in range(64):                                                 # a red band low on the cloth, with a light zigzag
        for x in range(48):
            if 49 <= y <= 55 and c.get(x, y) in (5, 6, 7, 8):
                c.dot(x, y, 'K' if y in (49, 55) else 'y' if (x + (y - 50)) % 6 == 0 or (x - (y - 50)) % 6 == 0 else 'r')
    antler(antler(c, 25, 29, 1), 22, 29, -1)
    c.box(19, 27, 28, 32, 'K', 'T').h_line(20, 27, 28, 't').rect(22, 29, 25, 31, 'y')
    return c


# ---- flower beds -------------------------------------------------------------------------------------------------------------------------

HEAD = [' ppp ', 'pp*pp', 'p*y*p', 'pp*pp', ' ppp ']
DRY = [' beb ', 'eoeb ', 'beebK', ' bKb ', '  b  ']


def bed(near, bloom, k=0):
    """a row of a flower bed, W to E; dry: brown heads that hang; in bloom: big heads close together in the third flower ink"""
    c = Canvas(16, 16, LEAF)
    a, b = 0 if near & 8 else 2, 15 if near & 2 else 13
    for x in range(a, b + 1):                                           # the leaves
        for y in range(5, 15):
            end = (x == a and not near & 8) or (x == b and not near & 2)
            if y > 13 + (x % 4 == 1) or end and (y < 7 or y > 12):
                continue
            c.dot(x, y, 'D' if y >= 13 or end else 'E' if not bloom and (x * 3 + y * 5) % 7 < 3 else 'G' if not bloom else 'd' if (x * 3 + y * 5) % 8 < 4 else 'L' if (x + y) % 5 else 'D')
    for i, (x, y) in enumerate(((1, 1), (6, 3), (11, 1), (3, 7), (9, 8))):
        if bloom:
            c.art(x, y, HEAD).h_line(x + 1, x + 3, y + 5, 'D').dot(x, y + 4, 'D').dot(x + 4, y + 4, 'D')
        else:
            c.rect(x + 2, y + 4, x + 2, y + 6, 'e').art(x, y, DRY, flip=i % 2)
    return c


def flower_bed(s, c, name, bloom, bank='leaf', ground='lawn'):
    """walked on; the letter goes by W and E alone"""
    look = {v & 10: s.ground_tile([Layer(bed(v & 10, bloom), bank)], 0, ground) for v in SIDES.values()}
    s.letters[c] = {'name': name, 'mask': {k: look[v & 10] for k, v in SIDES.items()}}


# ---- a wall of lying logs, for a road cut into a slope ------------------------------------------------------------------------------------

def log_wall(near):
    """`near`: which of N 1, E 2, S 4, W 8 go on. W to E three logs on one another behind an upright; N to S one sees two logs from above"""
    c = Canvas(16, 16, HOUSE)
    along = near & 10 or not near & 5
    if near & 5:
        y0, y1 = 0 if near & 1 else 2, 15 if near & 4 else 13
        for y in range(y0, y1 + 1):
            for x, i in enumerate('KggGTKGTTuK'):
                c.dot(3 + x, y, 'K' if y in (y0, y1) and not near & (1 if y == y0 else 4) else 'u' if y % 8 == 5 and i in 'GT' and x % 3 else i)
    if along:
        a, b = 0 if near & 8 else 3 if near & 5 else 1, 15 if near & 2 else 13 if near & 5 else 14
        for y in range(1, 16):
            row = ('K', 'g', 'G', 'T', 'u')[(y - 1) % 5]
            for x in range(a, b + 1):
                c.dot(x, y, 'K' if x in (a, b) and (x not in (0, 15)) or y == 15 else 'u' if row in 'GT' and (x + y * 3) % 11 == 2 else row)
    c.rect(5, 0, 10, 15, 'K').rect(6, 1, 9, 14, 'T').v_line(6, 1, 14, 't').rect(6, 1, 9, 2, 'g').h_line(6, 9, 3, 'K').v_line(9, 4, 14, 'u')
    if near & 4 and not along:
        c.rect(6, 15, 9, 15, 'T')
    return c


def put_log_wall(s, c='L'):
    fence(s, c, 'house', log_wall, 'log wall of a cutting')


# ---- mushrooms ---------------------------------------------------------------------------------------------------------------------------

def mushroom(w, h, cx, top, rx, ry, stem, foot, spots, c=None):
    """a cap like a parasol on a thick pale stem. In the bank `cap`: l L d D the cap, light to deep; o e b the stem; * the spots; K"""
    c = c or Canvas(w, h, LEAF)
    cy = top + ry
    for x in range(int(cx - rx * .8), int(cx + rx * .8) + 1):          # its shade on the ground
        for y in range(foot - 2, foot + 3):
            if ((x - cx) / (rx * .8)) ** 2 + ((y - foot) / 2.6) ** 2 <= 1:
                c.dot(x, y, 'E')
    for y in range(int(cy), foot + 1):
        k = stem + (1 if y > foot - 4 else 0) + (1 if y > foot - 2 else 0)
        for x in range(round(cx - k), round(cx + k) + 1):
            t = (x - cx + k) / (2 * k)
            c.dot(x, y, 'K' if x in (round(cx - k), round(cx + k)) or y == foot else 'b' if y < cy + ry * .5 + 3 else 'o' if t < .45 else 'e' if t < .75 else 'b')
    if h > 40:                                                          # a ring of skin round the stem
        c.h_line(round(cx - stem - 2), round(cx + stem + 2), int(cy + ry * .5) + 7, 'o').h_line(round(cx - stem - 2), round(cx + stem + 2), int(cy + ry * .5) + 8, 'b')
    for y in range(top, int(cy + ry * .5) + 1):
        for x in range(int(cx - rx), int(cx + rx) + 1):
            u, v = (x + .5 - cx) / rx, (y + .5 - cy) / (ry if y < cy else ry * .5)
            d = u * u + v * v
            if d > 1:
                continue
            f = u * .55 + (y - cy) / ry * .8
            c.dot(x, y, 'K' if d > 1 - 2.2 / rx else 'l' if f < -.62 else 'L' if f < -.1 else 'd' if f < .3 else 'D')
    for x, y, r in spots:
        for j in range(-r, r + 1):
            for i in range(-r - 1, r + 2):
                if (i / (r + .8)) ** 2 + (j / (r + .2)) ** 2 <= 1 and c.get(x + i, y + j) in (1, 2, 3, 4):
                    c.dot(x + i, y + j, '*' if i + j < r else 'o')
    return c


def great_mushroom():
    return mushroom(48, 64, 23.5, 2, 22.5, 17, 6, 60, ((14, 10, 3), (28, 8, 3), (37, 17, 2), (22, 20, 3), (8, 20, 2), (33, 25, 1)))


def tall_mushroom():
    return mushroom(32, 48, 15.5, 2, 14.5, 12, 4, 45, ((9, 8, 2), (19, 7, 2), (24, 14, 1), (13, 16, 2), (5, 15, 1)))


def small_mushrooms(kind=0):
    c = Canvas(16, 16, LEAF)
    for cx, top, r, foot in ((5, 2, 4.6, 12), (11, 6, 3.8, 14)) if not kind else ((8, 1, 6.2, 13),):
        mushroom(16, 16, cx, top, r, r * .8, 1.2 if not kind else 2, foot, ((int(cx) - 1, top + 2, 0), (int(cx) + 2, top + 3, 0)) if not kind else ((6, 3, 1), (10, 5, 0)), c)
    return c


# ---- the dam -----------------------------------------------------------------------------------------------------------------------------

TANGLE = [((0, 3), (15, 7), 2), ((2, 14), (9, 0), 1), ((0, 11), (15, 13), 2), ((8, 8), (15, 1), 1), ((3, 8), (12, 10), 1)]


def stacked(joints=(4, None), sticks=()):
    """logs that lie W to E in two courses of unlike thickness, none quite straight; `joints`: where in each course two ends meet; `sticks`: (x, y, way)
    of a stick thrown across. Meets itself on all sides"""
    c = Canvas(16, 16, HOUSE)
    c.rect(0, 0, 15, 15, 'K')
    for top, joint, inks, bend in ((0, joints[0], 'gGGGTTu', (0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0)), (9, joints[1], 'GGTTu', (1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1))):
        for x in range(16):
            for j, ink in enumerate(inks):
                c.dot(x, top + bend[x] + j, ink)
        c.h_line(9, 11, top + bend[10] + 2, 'T').dot(8, top + bend[8] + 3, 'u')
        if joint is not None:                                            # where two logs meet: the pale gnawed end of one, the dark behind it
            for j in range(len(inks)):
                y = top + bend[joint] + j
                c.dot(joint, y, 'K').dot(joint + 1, y, 'r' if 0 < j < len(inks) - 2 else 'u').dot(joint + 2, y, 'r' if 1 < j < len(inks) - 3 else inks[j])
    for x, y, way in sticks:
        for i in range(12):
            for j, ink in enumerate('KgTK'):
                c.dot((x + way * round(i * .7) + j) % 16, (y + i) % 16, 'K' if i in (0, 11) else 'r' if i < 3 and j in (1, 2) else ink)
    return c


def dam(s, c='%', wet='p', name='dam of logs and sticks, one walks on it', behaviour=0):
    """a ground heaped up out of the water: sticks jut from its rim, below it a dark foot"""
    def colour_of(art):
        def colour(x, y, near):
            d, at = rim(x, y, near, 8, ((0, 2, 3, 1, 0, 0, 2, 3, 1, 1, 3, 2, 0, 1, 2, 1), (1, 3, 2, 0, 0, 2, 3, 1, 0, 2, 3, 3, 1, 0, 0, 2)), 1.5)
            if d < 0:
                return None
            v = int(art.px[y, x])
            if at and d == 0 and at[:1] != 's':
                return 'K'
            if at[:1] == 's' and y > 5:                               # its front: the round gnawed ends of the logs side by side over the dark
                for cx, cy, q in ((4, 11.4, 4.1), (12, 11.8, 3.7), (8, 13, 3), (0, 13, 3), (16, 13, 3)):
                    e = math.hypot(x - cx + .3, y - cy)
                    if e < q:
                        return 'K' if e > q - .9 else 'g' if e > q - 1.7 and y < cy else 'T' if e > q - 1.7 else 'r' if e > .9 else 'R'
                return 'K' if y < 13 else None
            return v or None
        return colour
    low = s.meta[s.letters[wet]['blob'][4] - 512][:4]
    ring = lambda ground: around(lambda near: s.cell([Layer(tile(near, colour_of(stacked()), HOUSE), 'house')], 0, 0, ground, False, behaviour))
    s.letters[c] = {'name': name, **ring(low), 'joins': 'S'}
    s.letters[c]['rare'] = [s.ground_tile([Layer(stacked(*k), 'house')], behaviour) for k in (((None, None), ((12, 1, -1), (2, 5, 1))), ((10, None), ()))]
    bank = ring(s.grounds['lawn'])                                       # its ends lie on the bank
    for o in '.d':
        s.letters[c].setdefault('against', {})[o] = {'blob': bank['blob'], 'inner': bank['inner']}
    s.letters[wet]['joins'] = s.letters[wet].get('joins', '') + c
    s.grounds['dam'] = s.meta[s.letters[c]['blob'][4] - 512][:4]


def thrown(kind=0):
    """logs that lie across the others, as the water and the BIBAREL left them: 0 three of them, 3 x 2; 1 one alone, 2 x 2"""
    c = Canvas(48 if not kind else 32, 32, HOUSE)
    for x0, y0, x1, y1, r in ((5, 25, 43, 17, 4), (11, 5, 25, 28, 4.4), (42, 6, 22, 11, 3.2)) if not kind else ((5, 7, 26, 24, 4.4), (24, 6, 13, 13, 2.6)):
        n = math.hypot(x1 - x0, y1 - y0)
        ux, uy = (x1 - x0) / n, (y1 - y0) / n
        nx, ny = (uy, -ux) if ux > 0 else (-uy, ux)                    # towards the light
        for y in range(32):
            for x in range(c.w):
                t, v = (x - x0) * ux + (y - y0) * uy, (x - x0) * nx + (y - y0) * ny
                if -1 <= t <= n + 1 and abs(v) <= r + 1.8:
                    d = v / r
                    if abs(v) > r or t < 0 or t > n:
                        if v < 0 or abs(v) <= r + .9:
                            c.dot(x, y, 'K')
                    else:
                        c.dot(x, y, 'g' if d > .5 else 'G' if d > -.1 else 'T' if d > -.6 or int(t) % 9 < 3 else 'u')
        ellipse(c, x0, y0, r * .8 + 1, r + 1, 'K'), ellipse(c, x0, y0, r * .8, r, 'r'), ellipse(c, x0, y0, r * .4, r * .5, 'R')
    return c


def lying(c, x0, x1, y, r=4, cut='r'):
    """a peeled log that lies W to E, both ends gnawed to a point"""
    for x in range(x0, x1 + 1):
        n = min(x - x0, x1 - x, r)
        for j in range(-n, n + 1):
            v = j / r
            c.dot(x, y + j, 'K' if abs(j) == n else (cut if v < 0 else 'R') if min(x - x0, x1 - x) < r + 2 else 'g' if v < -.3 else 'G' if v < .25 else 'T' if v < .6 else 'u')
    for x in range(x0 + 9, x1 - 7, 9):
        c.h_line(x, x + 3, y, 'T').dot(x + 5, y - 1, 'u')
    return c


def lodge():
    """the hill of logs the BIBAREL live in: 5 x 4, a dome of sticks with gnawed ends all round, a dark way in"""
    w, h = 80, 64
    c = Canvas(w, h, HOUSE)
    cx, foot = 39.5, 60
    rows = [(39, 8, 14), (39, 14, 34), (37, 21, 48), (41, 28, 58), (38, 35, 66), (41, 42, 72), (38, 49, 76), (40, 56, 76)]
    for y in range(2, 63):                                              # its dark outline, so that it stands off the logs it is built on
        r = 40 * math.sin(min(1, (y - 2) / 58 * 1.25) * math.pi / 2) ** .7
        c.h_line(round(cx - r), round(cx + r), y, 'K')
    for y in range(4, 61):                                              # the dark between the logs
        t = (y - 4) / 56
        r = 38 * math.sin(min(1, t * 1.25) * math.pi / 2) ** .8
        c.h_line(round(cx - r), round(cx + r), y, 'u')
    for n, (m, y, long) in enumerate(rows):
        a = m - long // 2
        parts = 1 if long < 40 else 2 if long < 70 else 3
        step = long / parts
        for k in range(parts):
            lying(c, round(a + k * step - (k > 0) * 3), round(a + (k + 1) * step), y + (k + n) % 2 * 2 - 1, 4)
    for k, (x, y, d) in enumerate(((12, 30, 1), (22, 14, 1), (58, 13, -1), (68, 31, -1), (31, 24, 1), (50, 38, -1), (24, 44, 1), (8, 48, 1), (72, 50, -1))):       # sticks leaned on it
        for i in range(17):
            for j, ink in enumerate('KgTK'):
                c.dot(x + round(i * .45) * d + j, y - 8 + i, 'K' if i in (0, 16) else 'r' if i < 4 and ink != 'K' else ink)
    for y in range(47, 61):                                             # the way in
        r = 8 * math.sqrt(max(0, 1 - ((60 - y) / 14) ** 2))
        c.h_line(round(cx - r), round(cx + r), y, 'K')
    return c


def gnawed_stump():
    """a stump bitten to a point"""
    c = Canvas(16, 16, HOUSE)
    for y in range(1, 15):
        k = (y - 1) * .75 if y < 8 else 5 + (y > 12)
        for x in range(round(7.5 - k), round(7.5 + k) + 1):
            t = (x - 7.5 + k) / max(1, 2 * k)
            edge = x in (round(7.5 - k), round(7.5 + k)) or y in (1, 14)
            c.dot(x, y, 'K' if edge else ('r' if t < .5 else 'R' if (x + y) % 3 else 'T') if y < 8 else 'u' if y == 8 else 'G' if t < .35 else 'T' if t < .7 else 'u')
    return c.dot(1, 13, 'r').dot(14, 14, 'r').dot(13, 13, 'G')


def fallen_trunk():
    """a mossy trunk across the wood's floor, 4 x 2, its roots torn up at the left, shelf fungus on it; bank `leaf`"""
    c = Canvas(64, 32, LEAF)
    for x in range(8, 61):
        for y in range(28, 31):
            c.dot(x, y, 'E' if y < 30 or x % 3 else 0)
    for x in range(10, 60):
        r = 8 - (x - 10) * .035
        for j in range(-9, 10):
            v = j / r
            if abs(v) <= 1:
                c.dot(x, round(21 + j), 'K' if abs(j) > r - 1.1 else 'o' if v < -.35 else 'e' if v < .3 else 'b')
        if x % 6 == 0:
            c.h_line(x, x + 3, 21 + (x // 6 % 3 - 1) * 3, 'b')
    for x in range(16, 56):                                             # moss on its back
        n = (3, 4, 4, 5, 3, 2, 2, 3, 5, 6, 5, 3)[x % 12]
        if x % 25 > 3:
            for y in range(12, 12 + n + 2):
                if c.get(x, y):
                    c.dot(x, y, 'D' if y == 13 + n else 'l' if y < 14 else 'L' if y < 16 else 'd')
    for a, b in ((-1, -1), (-1, .1), (-.8, .9), (0, -1.1), (-.2, 1)):    # roots
        for k in range(10):
            x, y = 11 + a * k * 1.05, 20 + b * k
            c.rect(round(x) - 1, round(y) - 1, round(x) + 1, round(y) + 1, 'K')
        for k in range(9):
            c.dot(round(11 + a * k * 1.05), round(20 + b * k), 'o' if b < .5 else 'e')
    for y in range(-6, 7):                                              # the broken end
        for x in range(-3, 4):
            d = (x / 3.4) ** 2 + (y / 6.4) ** 2
            if d <= 1:
                c.dot(58 + x, 21 + y, 'K' if d > .72 else 'e' if .25 < d < .5 else 'o')
    for x, y in ((30, 22), (37, 24), (45, 21)):
        c.h_line(x, x + 5, y, '*').h_line(x, x + 5, y + 1, 'o').h_line(x + 1, x + 4, y + 2, 'K').dot(x - 1, y, 'K').dot(x + 6, y, 'K').h_line(x, x + 5, y - 1, 'K')
    return c


# ---- rocks in water ----------------------------------------------------------------------------------------------------------------------

def reef(kind=0):
    """rocks that stand out of the water, 3 x 2 or 2 x 2: (the stone, the foam round it)"""
    w = 48 if not kind else 32
    c, f = Canvas(w, 32, ROCK), Canvas(w, 32, SEA)
    spots = ((14, 13, 10, 11), (32, 17, 11, 9), (22, 23, 6, 4.4)) if not kind else ((15, 14, 10, 11.4), (25, 22, 5, 4.4))
    for x, y, rx, ry in spots:
        stone(c, x, y, rx, ry, seed=int(x) % 2)
    for x, y, rx, ry in spots:
        for i in range(w):
            for j in range(32):
                d = math.hypot((i - x) / (rx + 2.6), (j - y - ry * .62) / (ry * .55 + 2))
                if d <= 1 and (j > y + ry * .45):
                    c.dot(i, j, 0) if j > y + ry * .72 + (i % 4 == 0) else None
                    if not c.get(i, j):
                        f.dot(i, j, '*' if d > .62 and (i + j) % 7 else 'w')
    for b in range(0, 32, 8):                                          # where stone and foam share a piece the water is painted in: a tile holds two layers
        for a in range(0, w, 8):
            if f.px[b:b + 8, a:a + 8].any() and c.px[b:b + 8, a:a + 8].any():
                for j in range(b, b + 8):
                    for i in range(a, a + 8):
                        if not f.px[j, i]:
                            f.dot(i, j, 'A')
    return c, f


# ---- ores --------------------------------------------------------------------------------------------------------------------------------

def ore(s, name, veins, on=True):
    """hisui_shore.ore in the kit's inks; `veins`: fire, water or thunder"""
    import hisui_shore
    rock, vein = hisui_shore.ore()
    v = Canvas(vein.w, vein.h, KIT)
    v.px[:] = vein.px
    for a, b in {'fire': ((12, 12), (13, 11), (14, 11)), 'water': ((12, 5), (13, 9), (14, 10)), 'thunder': ((12, 5), (13, 12), (14, 2))}[veins]:
        v.px[vein.px == a] = b
    s.thing(name, [Layer(rock, 'rock'), Layer(v, 'kit')], 0, on=on)


def camp(s, look='white', most=('open', 'tent', 'fire', 'cold', 'bench', 'table', 'box', 'crate'), door='open'):
    """hisui_kit.camp without what this sheet has no room for; `door`: the tent one walks into ('tent' where there is no room for the open one)"""
    cloth, furs = 'wvVV' if look == 'grey' else '*wvV', look == 'furs'
    for k, name, draw, over in (('open', 'tent with open flap', lambda: tent(True, cloth, furs), 1), ('tent', 'tent', lambda: tent(False, cloth, furs), 1), ('fire', 'camp fire', camp_fire, 0),
                                ('cold', 'ring of stones', lambda: camp_fire(False), 0), ('bench', 'work bench', bench, 0), ('table', 'supply table', table, 0), ('box', 'order box', order_box, 0),
                                ('crate', 'crate', crate, 0)):
        if k in most:
            put(s, name, draw(), over, door=(1, 2) if k == door else None)


def alone(s, *args, **more):
    """s.thing for a prop that stands on the grounds it is given and on no other: fit() spends no metatiles on it"""
    had = set(s.noted)
    out = s.thing(*args, **more)
    for k in set(s.noted) - had:
        del s.noted[k]
    return out
