"""Woods of GALAR: trees of any look on any ground, the same tree in fog or in another colour, ferns, roots, logs and mushrooms.
SLUMBERING WEALD, the glade behind it, GLIMWOOD TANGLE and BALLONLEA draw from here."""
import math

from build import Layer
from canvas import Canvas
from galar import _over, tufts, turf
from galar_soft import grain
from grounds import letter

# a wood's own palette: 1-4 its ground (moss, needles), light to deep; 5-7 bark, 8 outline; 9-12 leaves, light to deep; 13 fern tips,
# 14 cut wood, 15 a pale spark (fog, a spider's thread, foam)
WOOD = {' ': 0, 'a': 1, 'g': 2, 'G': 3, 'E': 4, 'o': 5, 'e': 6, 'b': 7, 'K': 8, 'l': 9, 'L': 10, 'd': 11, 'D': 12, 'y': 13, 'c': 14, '*': 15}


def mixed(colours, into, share):
    """a palette seen through fog: every colour a share of the way to the fog's own"""
    f = [int(into[k:k + 2], 16) for k in (0, 2, 4)]
    return [''.join('%02x' % round(int(c[k * 2:k * 2 + 2], 16) * (1 - share) + f[k] * share) for k in range(3)) for c in colours]


MOSS_DOTS = {(2, 3): 'a', (3, 3): 'a', (3, 4): 'G', (10, 1): 'G', (11, 1): 'a', (6, 8): 'a', (7, 9): 'G', (13, 7): 'a', (14, 7): 'G', (12, 12): 'a', (13, 13): 'a',
             (13, 12): 'G', (4, 13): 'G', (5, 13): 'a', (9, 5): 'G', (1, 10): 'G', (9, 15): 'a'}


def soft(x, y, near, wave=(0, 1, 1, 2, 3, 2, 1, 1, 2, 3, 3, 2, 1, 0, 0, 0)):
    """how far a pixel lies inside a ground with a wandering rim, 99 in the middle"""
    from galar import edge
    return edge(x, y, near, 7, wave)[0]


def moss(x, y, near):
    """a wood's floor: a dark edge of tufts over the ground it lies on"""
    d = soft(x, y, near)
    if d < 0:
        return None
    if d == 0:
        return 'G'
    return MOSS_DOTS.get((x, y), 'g') if d > 1 else 'a' if (x + y) % 5 == 0 else 'g'


STREAKS = {2: (3, 11), 3: (1, 14), 4: (0, 12), 5: (4, 9), 9: (12, 19), 10: (9, 22), 11: (8, 24), 12: (11, 20)}          # row: a drawn-out wisp from x to x


def streak(x, y):
    """inside a long flat wisp: 1 at its ends and rims, 2 in the middle, 0 between the wisps"""
    a, b = STREAKS.get(y % 16, (99, 0))
    q = x % 16 if x % 16 >= a else x % 16 + 16
    return 0 if not a <= q <= b else 1 if q in (a, a + 1, b) or y % 16 in (2, 5, 9, 12) else 2


def wisps(x, y, near):
    """fog that lies on the floor: long flat wisps, thinner and thinner towards the rim until the floor shows, no line anywhere"""
    d = edge_of(x, y, near)
    k = streak(x, y)
    if d < 13 and grain(x, y) * 7 > d - 6 + k * 2.5:
        return None
    return 'a' if k == 2 or k and grain(x, y) > -.1 or MOSS_DOTS.get((x, y)) == 'a' else 'g'


def edge_of(x, y, near):
    """pixels from the rim, round at the corners, 99 in the middle"""
    from galar_caves import far
    d, side = far(x, y, near, 12)
    return d


def ground(s, c, name, draw, bank, over='lawn', letters=None, **rule):
    """a floor letter and its name as a ground"""
    s.letters[c] = letter(s, name, bank, letters or WOOD, draw, 0, over, **rule)
    s.know(name.split(',')[0], s.letters[c]['blob'])


# galar's common leaf palette, unchanged, under a wood's letters: so one palette serves the neighbour's lawn and the neighbour's trees
LEAF_AS_WOOD = {' ': 0, 'a': 12, 'g': 13, 'G': 14, 'E': 15, 'o': 5, 'e': 6, 'b': 7, 'K': 8, 'l': 1, 'L': 2, 'd': 3, 'D': 4, 'y': 10, 'c': 11, '*': 9}


def neighbour(s, picture, trees, floor='home', c='H', lane=None, draw=None):
    """What grows on the other side of a border, for the last four to six rows before it, mixed with the map's own: `H`, a tree in the
    neighbour's colours (palette `trees`, on the ground `floor`), and `j`, the lane in the neighbour's earth (palette `lane`). The pictures
    are the set's own, so it costs a palette and no pieces."""
    import galar
    grounds = [k for k, r in s.letters['T']['trees']['crown'].items() if k in s.letters]
    grounds += [k for k, r in s.letters.items() if k not in grounds and r.get('blob') and s.grounds.get(floor) == s.meta[r['blob'][4] - 512][:4]]
    s.letters['T'].setdefault('mist', {})[c] = grove(s, picture, trees, floor, ''.join(grounds))
    for k, r in s.letters.items():  # the neighbour's lawn runs under the neighbour's trees
        if r.get('blob') and s.grounds.get(floor) == s.meta[r['blob'][4] - 512][:4] and k != s.letters['T'].get('on'):
            r['joins'] = r.get('joins', '') + c
    if lane:
        galar.way(s, 'j', "the lane in the earth of the neighbour", draw or galar.lane, lane, joins='d%#')
        s.letters['d']['joins'] = s.letters['d'].get('joins', '') + 'j'


def under(s, c):
    r = s.letters[c]
    return s.meta[(r['blob'][4] if 'blob' in r else r['fill'][0]) - 512][:4]


def grove(s, picture, bank, home, grounds, body=None):
    """The rule of a big tree, 32 x 48, on ground `home`: as galar.trees, but on any floor. grounds: the letters its crown may stand over.
    `body`: the ground under it is that of a letter; None is the lawn."""
    cut = lambda canvas, x, row, g, over=False: s.cell([Layer(canvas, bank)], x, row, g, over)
    floor = s.grounds[home]
    mid, slid = _over(picture, 0), _over(picture, 16)
    crown = {g: [cut(picture, x, 0, under(s, g), True) for x in (0, 1)] for g in grounds}
    crown['shore'] = crown.get('.') or crown[grounds[0]]
    spec = {'body': [[cut(picture, 0, 1, floor), cut(picture, 1, 1, floor)], [cut(mid, 0, 2, floor), cut(mid, 1, 2, floor)]],
            'foot': [cut(picture, 0, 2, floor), cut(picture, 1, 2, floor)], 'shift': [cut(slid, 0, 2, floor), cut(slid, 1, 2, floor)], 'crown': crown}
    s.woods.append((spec, picture, bank, floor))
    return spec


def bare_tree():
    """32 x 48: a tall trunk with a stub of a bough and spreading roots; its thin crown hangs high up"""
    c = Canvas(32, 48, WOOD)
    for y in range(40, 48):
        for x in range(32):
            if math.hypot((x - 17) / 14, (y - 43.5) / 4.2) < 1:
                c.dot(x, y, 'E' if math.hypot((x - 16) / 11, (y - 43) / 3) < 1 else 'G')
    for y in range(14, 46):
        w = 4 + (y < 17) * 0 + max(0, y - 38) * .55
        a, b = round(15.5 - w), round(15.5 + w)
        for x in range(a, b + 1):
            t = (x - a) / (b - a)
            k = 'K' if x in (a, b) else 'o' if t < .3 else 'e' if t < .66 else 'b'
            if (x * 3 + y * 7) % 23 == 0 or x % 4 == 2 and y % 11 in (3, 4, 5):
                k = 'b' if k != 'K' else k
            c.dot(x, y, k)
    for pts in (((9, 44), (8, 45), (7, 45), (6, 46), (5, 46)), ((22, 44), (23, 45), (24, 45), (25, 46), (26, 46))):
        for x, y in pts:
            c.dot(x, y, 'e' if x < 16 else 'b').dot(x, y + 1, 'K').dot(x, y - 1, 'K')
    c.dot(11, 46, 'K').dot(12, 46, 'o').dot(13, 46, 'K').dot(14, 45, 'K').dot(17, 46, 'K').dot(18, 46, 'e').dot(19, 46, 'K')
    for k, y in enumerate((29, 28, 27, 26, 25)):       # a dead bough to the right
        c.dot(20 + k, y, 'e').dot(20 + k, y + 1, 'b').dot(20 + k, y - 1, 'K').dot(20 + k, y + 2, 'K')
    c.dot(25, 24, 'K').dot(25, 25, 'c').dot(25, 26, 'K')
    for k, y in enumerate((23, 22, 21, 20)):
        c.dot(11 - k, y, 'o').dot(11 - k, y + 1, 'e').dot(11 - k, y + 2, 'K').dot(11 - k, y - 1, 'K')
    crown = tufts(Canvas(32, 48, WOOD), [(16, 6.5, 6.2), (9, 9, 5.6), (23, 9, 5.6), (4.8, 14, 4.4), (27, 14, 4.4), (16, 12.5, 6), (10.5, 17, 4.2), (21.5, 17.5, 4.4)], 'lLdD', 'K', (15, 11, 13))
    return c.paste(crown, 0, 0)


FERN = ['        y       ',
        '   y    l   yy  ',
        '  yll  yl  yl   ',
        '    lL lL lL    ',
        ' yy  lLlLlL  yy ',
        'yllLL lLLLLLLlly',
        '  dlLLLLLLLLld  ',
        '    dDLLLLDd    ',
        ' yllLLLLLLLLLly ',
        'yl ddLLDDLLdd ly',
        '   lLLdDDdLLl   ',
        '  lLd DGGD dLl  ',
        ' yl  GGEEGG  ly ',
        ' y   GGGGGG   y ',
        '                ',
        '                ']


def on_floor(s, c, name, rows, bank, home, behaviour=0, **rule):
    """a letter with one picture that stands on a wood's floor"""
    s.letters[c] = {'name': name, 'fill': [s.ground_tile([Layer(Canvas(16, 16, WOOD).art(0, 0, r), bank)], behaviour, home) for r in rows], **rule}


def log(wide=4, moss=True):
    """a fallen trunk lying east to west, `wide` x 2 tiles: cut end on the left, root plate on the right; one may walk behind its top row"""
    c = Canvas(16 * wide, 32, WOOD)
    m = 16 * wide - 1
    for x in range(4, m - 2):                               # its shade on the floor
        c.rect(x, 25, x, 28, 'G')
    ramp = 'coooeeeebbbbbK'
    for x in range(6, m - 9):
        for y in range(10, 27):
            k = ramp[min(13, (y - 10) * 14 // 17)]
            if (x + (y * 5) % 13) % 16 < 5 and y % 4 == 1 and k not in 'K':
                k = 'b' if k != 'b' else 'K'
            c.dot(x, y, 'K' if y in (10, 26) else k)
    for y in range(9, 28):                                   # the cut
        for x in range(1, 13):
            d = math.hypot((x - 6.5) / 5.5, (y - 18) / 9)
            if d <= 1:
                c.dot(x, y, 'K' if d > .88 else 'e' if d > .74 else 'c' if int(d * 9) % 2 else 'o')
    for i, (y0, y1) in enumerate(((4, 30), (2, 29), (5, 31), (1, 28), (6, 30), (3, 27), (8, 30), (6, 26), (11, 24))):
        x = m - 11 + i
        for y in range(y0 + 2, y1 - 1):
            c.dot(x, y, 'K' if y in (y0 + 2, y1 - 2) or i == 8 else 'e' if y < 14 else 'b')
    if moss:
        for x in range(16, m - 14):
            h = (2, 3, 4, 5, 5, 4, 6, 4, 3, 2, 2, 0, 0, 1, 2, 2)[x % 16]
            for y in range(9, 9 + h):
                c.dot(x, y, 'l' if y == 9 else 'L' if y < 12 else 'd')
    return c


def leaning_log(wide=7):
    """a trunk that came down over the way and hangs between two humps: one walks under its middle"""
    c = log(wide)
    for x in range(48, 48 + 32):                             # its shade lies further off where it hangs free
        for y in range(27, 32):
            c.dot(x, y, 'G' if y > 28 else ' ')
    return c


def log_bridge(high=5):
    """a fallen trunk one walks along, north to south, two wide: bark at both sides, its top trodden flat, the near end sawn"""
    c = Canvas(32, 16 * high, WOOD)
    m = 16 * high - 1
    for y in range(1, m - 7):
        for x in range(3, 29):
            t = x - 3
            k = 'K' if t in (0, 25) else 'b' if t in (1, 22, 23, 24) else 'e' if t in (2, 3, 20, 21) else 'c' if t in (4, 5) else 'o'
            if k == 'o' and (t in (9, 16) and y % 16 in (3, 4, 5, 6, 7) or t in (10, 17) and y % 16 in (7, 8, 9) or t == 13 and y % 16 > 11):
                k = 'e'
            if t in (1, 2, 23) and y % 8 == 5:
                k = 'K'
            c.dot(x, y, k)
    c.h_line(4, 27, 0, 'K').h_line(4, 27, 1, 'b')
    for y in range(m - 13, m + 1):                          # the sawn end with its rings
        for x in range(3, 29):
            d = math.hypot((x - 15.5) / 13, (y - m + 6.5) / 6.6)
            if d <= 1:
                c.dot(x, y, 'K' if d > .92 else 'b' if d > .82 else 'o' if .5 < d < .62 or d < .16 else 'c')
    return c


def in_wood(canvas):
    """a drawing in the letters of galar's LEAF, turned into a wood's own"""
    from galar import LEAF
    c, back = Canvas(canvas.w, canvas.h, WOOD), {v: k for k, v in LEAF.items()}
    for y in range(c.h):
        for x in range(c.w):
            v = int(canvas.px[y, x])
            if v:
                c.dot(x, y, back[v] if back[v] in WOOD else 'y')
    return c


def tall_grass(s, c, name, bank, rows=None):
    """tall grass of a wood, its floor in the picture"""
    from galar import both_ways, TALL
    s.letters[c] = {'name': name, 'fill': both_ways(s, in_wood(turf().art(0, 0, rows or TALL)), bank)}


def roots():
    """2 x 1: a hump of roots as thick as an arm that breaks through the floor"""
    c = Canvas(32, 16, WOOD)
    for x0, x1, y, h in ((0, 13, 8, 5), (18, 31, 8, 4), (5, 26, 5, 6)):
        for x in range(x0, x1 + 1):
            t = (x - x0) / (x1 - x0)
            top = y + 4 - round(math.sin(math.pi * t) * h)
            if h == 6 and .22 < t < .78:
                for v in range(top + 5, 13):
                    c.dot(x, v, 'E')
            for k, v in enumerate('Kooeb'):
                c.dot(x, top + k, v)
            c.dot(x, top + 5, 'K')
            if t > .1 and h != 6:
                c.dot(x, top + 6, 'G')
    return c


SHROOMS = ['                ',
           '    KKKK        ',
           '   Kcc**K       ',
           '  Kcccc**K      ',
           '  KoccccoK      ',
           '   KKooKK KKK   ',
           '     cc  Kc**K  ',
           '     coGKoccccK ',
           '  KKKcoGEKKcKK  ',
           ' Kc**KEEE  cG   ',
           ' KocccK    cGE  ',
           '  KcKK    GEEE  ',
           '   cG           ',
           '   cGE          ',
           '  GEE           ',
           '                ']


def mushrooms():
    """1 x 1: three small pale mushrooms"""
    return Canvas(16, 16, WOOD).art(0, 0, SHROOMS)


def home_colours(colours):
    """galar's common leaf palette in a wood's order: the lawn and the trees outside a wood"""
    c = colours
    return [*c[11:15], c[4], c[5], c[6], c[7], *c[:4], c[9], c[10], c[8]]


def stone(w=2, h=2):
    """a boulder with a cap of moss, w x h tiles"""
    c = Canvas(16 * w, 16 * h, WOOD)
    cx, cy, rx, ry = 8 * w - .5, 9 * h + .5, 8 * w - 2, 6 * h + .5
    for y in range(c.h):
        for x in range(c.w):
            u, v = (x - cx) / rx, (y - cy) / ry
            d = abs(u) ** 2.4 + abs(v) ** 2.4
            if d <= 1:
                t = v * .8 + u * .5
                k = 'c' if t < -.75 else 'o' if t < -.12 else 'e' if t < .5 else 'b'
                m = -.35 + .16 * ((0, 1, 2, 2, 1, 0, 1, 3)[x // 2 % 8] - 1)
                if v < m and u < .8:
                    k = 'l' if v < -.72 and u < .3 else 'L' if v < m - .2 else 'd'
                c.dot(x, y, k)
            elif v > .3 and ((x - cx - 1) / (rx + 1)) ** 2 + ((y - cy - 3) / (ry - .5)) ** 2 <= 1:
                c.dot(x, y, 'G')
    return c.outline('K')


def dead_tree():
    """32 x 48: the same trunk with no leaves left, its boughs like fingers"""
    c = bare_tree()
    c.px[:26] = 0
    old = bare_tree()
    c.px[24:, :] = old.px[24:, :]
    def limb(pts, thick):
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            n = max(abs(x1 - x0), abs(y1 - y0), 1)
            for i in range(n + 1):
                x, y = round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n)
                for j in range(thick):
                    if abs(x1 - x0) >= abs(y1 - y0):
                        c.dot(x, y + j, 'oeb'[min(2, j * 3 // thick)] if thick > 1 else 'e')
                    else:
                        c.dot(x + j, y, 'oeb'[min(2, j * 3 // thick)] if thick > 1 else 'e')
    limb(((12, 27), (11, 20), (8, 15)), 4), limb(((16, 26), (18, 18), (21, 13)), 4), limb(((13, 24), (15, 14), (14, 7)), 3)
    limb(((8, 16), (3, 13), (2, 9)), 2), limb(((9, 15), (8, 9), (6, 6)), 2), limb(((22, 14), (28, 12), (29, 8)), 2), limb(((21, 14), (22, 8), (25, 4)), 2)
    limb(((15, 10), (18, 5), (17, 3)), 2), limb(((14, 8), (12, 3)), 1), limb(((4, 13), (1, 15)), 1), limb(((27, 12), (30, 15)), 1)
    top = Canvas(32, 48, WOOD)
    top.px[:28] = c.px[:28]
    top.outline('K', inside=False)
    top.px[26:] = 0
    return c.paste(top, 0, 0)
