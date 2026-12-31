"""What the old woods have of their own: mighty trunks with roots, the great tree with its rope of paper charms, grass out in the light, black pools, pools of
light on the moss, posts and columns, the MOSS ROCK."""
import math

from build import Layer
from canvas import Canvas
from hisui import BLADE, FIELD, GROUNDS, LEAF, LETTERS, ROCK, around, ground
from hisui_plants import boulder, fence, stone, tufts

DEEP = {1: '8cb454', 2: '5a8a40', 3: '386a3c', 4: '223f30', 5: 'b09478', 6: '78665a', 7: '5a4638', 8: '2a2226', 12: '6c9048', 13: '54763e', 14: '3e5c36', 15: '2e4a2e'}       # over FIELD's `leaf`: a wood where no sun comes in
OPEN = FIELD['leaf']                                                    # the bank `open`: the lawn of the fields again, out in the light
BARKS = {' ': 0, 'K': 1, 'a': 2, 'b': 3, 'c': 4, 'd': 5, 'e': 6, 'm': 7, 'M': 8, 'n': 9, 'r': 10, 'R': 11, 'w': 12, 'W': 13, 'h': 14, 'o': 15}
BARK_COLOURS = '2a2024 b09478 8c705a 6c5446 503c36 3c2c2c 98b850 6c9040 466436 e8cc84 b08c4c fffaf0 d0c8b8 18121a 3a5634'.split()
NIGHT = 'd8e8e0 a8c4c4 3c6468 2c4c54 1c2c38 3c6468 1c2c38 243c48 1c2c38 1c2c38 54808c 5c8890 34505c 2a4250'.split()             # the bank `night`: water no light gets down to
LETTERS.setdefault('open', LEAF)
GROUNDS.setdefault('open', ('open grass in the light', 'open', 'g', ((1, 1, BLADE[0]), (9, 3, BLADE[2]), (4, 8, BLADE[2]), (12, 9, BLADE[1]), (6, 13, BLADE[2])), 'aG', 'G', 'GG', 0, ()))


def black_water(s, c='O', name='black pool, black stream', bank='night'):
    """the letter `p` again, all its water in another bank (General's own tiles too, so it moves as `p` does)"""
    sea, new = s.banks['sea'], s.banks[bank]
    other = lambda w: w & 0xFFF | new << 12 if w >> 12 == sea and w & 1023 else w

    def go(v):
        if isinstance(v, dict):
            return {k: go(w) for k, w in v.items()}
        if isinstance(v, list):
            return [go(w) for w in v]
        if isinstance(v, int) and not isinstance(v, bool) and v >= 512:
            words = [other(w) for w in s.meta[v - 512]]
            return s.metatile(words[:4], words[4:], s.attr[v - 512])
        return v
    s.letters[c] = {**go({k: v for k, v in s.letters['p'].items() if k != 'level'}), 'level': 1, 'name': name}
    s.grounds['black water'] = [other(w) for w in s.grounds['water']]
    return s


# ---- the mighty trees --------------------------------------------------------------------------------------------------------------------

GRAIN = ['abccdbbcddbcacde', 'abccdbccddbcbcde', 'bbccdbccdebccdde', 'bccddbccdebccdde', 'bccdebcddebcddee', 'bccdebcddccdddee', 'accdebbddccddeed', 'accddabddbcddeed',
         'abcddabcdbcdceed', 'abccdabcdbcdbded', 'bbccdbbcdabdbcde', 'bbccdbccdabdbcde', 'bcccdbccdabcbcde', 'bccddbccdbbcaCde'.replace('C', 'c'), 'accddabcdbccacde', 'abccdabcddccacde']


def bark(x, y, part):
    """the ink of the bark at x, y; part -1 its lit side, 0 the middle, 1 its shady side"""
    k = 'abcde'.index(GRAIN[y % 16][x % 16]) + part
    return 'abcde'[max(0, min(4, k))]


def limb(c, x0, y0, x1, y1, r0, r1, bend=0):
    """a root: thick at the trunk, thin at its end, lit on top, its bark in long strips"""
    n = 90
    for i in range(n + 1):
        t = i / n
        x = x0 + (x1 - x0) * t
        y = y0 + (y1 - y0) * (t ** 1.5) + math.sin(t * math.pi) * bend
        r = r0 + (r1 - r0) * t
        for b in range(int(y - r - 1), int(y + r + 2)):
            for a in range(int(x - r - 1), int(x + r + 2)):
                d = math.hypot(a - x, b - y) / r
                if d <= 1:
                    v = (b - y) / r
                    ink = 'a' if v < -.7 and t < .7 else 'b' if v < -.42 else 'c' if v < .2 else 'd' if v < .6 else 'e'
                    if r > 3 and (-.12 < v < .06 or .5 < v < .66) and i // 11 % 3:
                        ink = 'd' if v < .1 else 'e'
                    if c.get(a, b) in (0, c.n('K'), c.n('o')) or v < .3:
                        c.dot(a, b, ink)
    return c


def shaded(c, y0):
    """the shade under roots, on the moss"""
    for y in range(c.h - 1, y0, -1):
        for x in range(c.w):
            if not c.get(x, y) and (c.get(x, y - 1) == 1 or c.get(x, y - 2) == 1):
                c.dot(x, y, 'o')
    return c


def root():
    """the left foot of a mighty tree, 3 x 2 (its mirror is the right one): three roots over their shade"""
    c = Canvas(48, 40, BARKS)
    limb(c, 40, 8, 5, 24, 10, 2.2, -2), limb(c, 44, 12, 17, 33, 9, 2.4, 0), limb(c, 47, 14, 36, 35, 7, 3, 0)
    c.outline('K', True)
    out = Canvas(48, 32, BARKS)
    for y in range(32):
        for x in range(48):
            v = c.get(x, y + 6)
            if v:
                out.dot(x, y, v)
    shaded(out, 6)
    for x, y, r in ((12, 17, 5), (24, 22, 4), (28, 9, 4)):               # moss on top of them
        for b in range(-2, 3):
            for a in range(-r, r + 1):
                if out.get(x + a, y + b) in (2, 3, 4, 5) and (a / r) ** 2 + (b / 2.4) ** 2 < 1:
                    out.dot(x + a, y + b, 'm' if b < 0 else 'M')
    return out


def crown(w, rows=3):
    """a dark roof of leaves, w x rows, that one walks under; its middle repeats every two tiles, its ends are alike. With a fourth row it is a dome: its
    parts stand higher towards the middle, by half tiles, so that the pieces stay the same"""
    one, end = Canvas(96, 48, LEAF), Canvas(32, 48, LEAF)
    heaps = [(8, 13, 9.4), (24, 10, 9.6), (0, 23, 10), (17, 22, 10.5), (9, 32, 8.4), (26, 35, 10.4)]
    for y0 in range(12, 34):
        one.h_line(0, 95, y0, 'd')
    tufts(one, [(x + k * 32, y, r) for x, y, r in heaps for k in range(-1, 4)], 'lLdD', 'D')
    tufts(end, [(24, 9, 8.5), (13, 14, 8), (31, 17, 9), (7, 23, 6.6), (20, 25, 9), (12, 33, 7.4), (29, 35, 9.4)], 'lLdD', 'D')
    c = Canvas(w * 16, rows * 16, LEAF)
    def row(x0, x1, y0):
        for x in range(x0 + 32, x1 - 32):
            for y in range(48):
                v = one.get(32 + x % 32, y)
                if v:
                    c.dot(x, y + y0, v)
        c.paste(end, x0, y0).paste(end, x1 - 32, y0, flip=True)
    if rows == 3:
        row(0, c.w, 0)
        return c
    row(0, c.w, 16), row(16, c.w - 16, 8), row(48, c.w - 32, 0)
    for x in range(32, c.w - 32):                                       # its foot stays the lowest row's
        for y in range(48, 64):
            c.dot(x, y, one.get(32 + x % 32, y - 16))
    return c


FOOT = (6, 7, 8, 8, 7, 5, 3, 2, 3, 5, 6, 6, 5, 3, 3, 4)
RIBS = {2: (-1, 1), 7: (-1, 0, -1, 0, 1, 0, 1)}                           # which side of a rib every tile of the trunk shows: broad ribs, not one round pillar


def mighty(tw, high=2, rope=False):
    """(leaves, wood): a tree whose trunk is `tw` tiles wide; tw + 4 wide, 3 + high + 2 rows less one. The great one swells toward its foot, and roots go
    out from it to the front as well"""
    w, rows = tw + 4, 2 + high + 2
    c, top = Canvas(w * 16, rows * 16, BARKS), crown(w, 4 if rope else 3)
    foot = rows * 16 - 32
    x0, x1 = 32, (w - 2) * 16 - 1
    dark = 48 if not rope else 64
    side = (0, 0, 1, 1, 2, 2, 2, 1, 1, 0, 0, 0, 1, 1, 1, 0)
    for y in range(16, rows * 16 - 6):
        wide = min(12, max(0, y - foot + 13) ** 2 // 26)                          # the foot swells out into the roots
        a, b = x0 + (side[y % 16] if dark <= y < foot - 12 else 0) - wide, x1 - (side[(y + 5) % 16] if dark <= y < foot - 12 else 0) + wide
        for x in range(max(0, a), min(c.w, b + 1)):
            i = max(0, min(tw - 1, (x - x0) // 16))
            if y > foot + 14 + FOOT[x % 16]:
                continue
            c.dot(x, y, 'K' if x in (a, b) and y < foot + 6 else 'e' if x - a < 2 and x > a and 0 else bark(x, y, RIBS[tw][i]))
        for i in range(1, tw):                                          # deep furrows between the ribs
            x = x0 + i * 16
            if RIBS[tw][i] <= RIBS[tw][i - 1] and y < foot + 12:
                c.dot(x - 1, y, 'e').dot(x, y, 'K' if y % 16 not in (3, 4, 5) else 'e')
    for x in range(x0, x1 + 1):                                         # the middle of its foot
        y = foot + 15 + FOOT[x % 16]
        c.dot(x, y, 'K').dot(x, y + 1, 'o').dot(x, y + 2, 'o')
    for x in range(x0 + 1, x1):                                         # the shade of the crown on the trunk
        for y in range(16, dark + 2 if x % 16 < 8 else dark):
            v = c.get(x, y)
            if v > 1:
                c.dot(x, y, min(6, v + 2))
    if rope:                                                            # roots towards the one who stands before it
        r = Canvas(w * 16, 40, BARKS)
        m = w * 8
        limb(r, m - 26, 4, m - 40, 34, 8, 2.6, 0), limb(r, m + 28, 4, m + 41, 33, 8, 2.6, 0), limb(r, m - 2, 6, m + 6, 36, 10, 3, 0)
        r.outline('K', True)
        for y in range(8, 40):
            for x in range(w * 16):
                v = r.get(x, y)
                if v and (y > 14 or v > 1):
                    c.dot(x, foot + y - 8, v)
        for x in range(x0 + 16, x1 - 16):
            for y in range(foot + 14, rows * 16):
                if not c.get(x, y) and (c.get(x, y - 1) == 1 or c.get(x, y - 2) == 1):
                    c.dot(x, y, 'o')
        for x, y in ((m - 32, 13), (m + 33, 12), (m + 3, 16)):
            for b, line in enumerate((' mmm ', 'mmmmm', ' MmM ')):
                for a, k in enumerate(line):
                    if k != ' ' and c.get(x + a - 2, foot + y + b) > 1:
                        c.dot(x + a - 2, foot + y + b, k)
    left = root()
    c.paste(left, 0, foot).paste(left, (w - 3) * 16, foot, flip=True)
    if rope:
        y0 = foot - 17
        for x in range(x0 - 1, x1 + 2):
            t = (x - x0) / (x1 - x0) * 2 - 1
            y = y0 + round(6 * (1 - t * t))
            for k, i in enumerate('KrrRRK'):
                c.dot(x, y + k, i if i == 'K' else 'R' if (x + k) % 5 == 0 else i)
            c.dot(x, y + 6, 'e')
        for x in range(x0 + 11, x1 - 8, 16):                             # paper charms, folded like lightning
            t = (x + 3 - x0) / (x1 - x0) * 2 - 1
            y = y0 + round(6 * (1 - t * t)) + 5
            c.art(x, y, ['KwwwK  ', 'KwwWK  ', ' KwwwK ', ' KwwWK ', '  KwwwK', '  KwwWK', '  KKKKK'])
    leaves = Canvas(w * 16, rows * 16, LEAF).paste(top, 0, 0)
    return leaves, c


def put_mighty(s, name, tw, high=2, rope=False, grounds=('lawn',)):
    leaves, wood = mighty(tw, high, rope)
    w, rows = tw + 4, 4 + high
    low = 3 if rope else 2                                               # the crown's last row
    behind = {(x, y) for x in range(w) for y in range(low + 1)} - {(x, low) for x in range(2, w - 2)}
    s.fitted(name, [Layer(wood, 'bark'), Layer(leaves, 'leaf')], over=behind | {(x, y) for x in range(2, w - 2) for y in range(low)})
    return s


# ---- light, rock, posts ------------------------------------------------------------------------------------------------------------------

def pool_of_light(w=3, h=2):
    """light that falls through the leaves on the moss, in two steps, its edge broken by their shadows; one walks through it"""
    c = Canvas(w * 16, h * 16, LEAF)
    lawn = [(x + a, y + b, k) for x, y, rows in ((1, 1, BLADE[0]), (9, 3, BLADE[2]), (4, 8, BLADE[2]), (12, 9, BLADE[1]), (6, 13, BLADE[2])) for b, r in enumerate(rows) for a, k in enumerate(r) if k != ' ']
    marks = {(x % 16, y % 16): k for x, y, k in lawn} if h > 2 else {}   # the small one has no blades: its left half is its right one
    for y in range(h * 16):
        for x in range(w * 16):
            u, v = abs(x - w * 8 + .5), y - h * 8 + .5
            d, a = math.hypot(u / (w * 8 - 1), v / (h * 8 - 1)), math.atan2(v, u)
            d += .05 * math.sin(a * 5 + 1) + .035 * math.sin(a * 11 + 2) + .03
            if d < .98:
                k = marks.get((x % 16, y % 16))
                c.dot(x, y, ('G' if not k else 'a' if k == 'a' else 'E') if d > .66 else ('g' if not k else k))
    for u, v in ((w * 7.4, -h * 5), (w * 7.2, h * 4.6), (w * 4.4, h * 7)):     # drops of light beside it
        for x in (round(w * 8 - 1 - u), round(w * 8 + u)):
            c.h_line(x - 1, x + 1, round(h * 8 + v), 'G').h_line(x - (x < w * 8), x + (x >= w * 8), round(h * 8 + v) + 1, 'G')
    return c


def moss_rock():
    """the MOSS ROCK, 3 x 3: a great round stone under a thick fur of moss that hangs down it in tongues, small ferns at its foot"""
    c = boulder(3)
    for x in range(48):
        for y in range(48):
            v = c.get(x, y)
            if not v or v == c.n('K') and y > 6:
                continue
            a = (x - 22) / 21
            hang = 22 + 7 * math.sin(x * .55) + 4 * math.sin(x * 1.3 + 1) - 7 * a * a
            if y < hang and x < 43:
                lit = (a * .5 + (y - 14) / 16)
                c.dot(x, y, 'K' if v == c.n('K') else 'M' if y > hang - 2.4 or lit > .55 or (x * 3 + y * 5) % 13 == 0 else 'm')
    return c


def post(near):
    """a fence of old posts with a rope between them"""
    c = Canvas(16, 16, BARKS)
    if near & 2:
        for x in range(10, 16):
            c.dot(x, 5 + (x - 9) // 3, 'r').dot(x, 6 + (x - 9) // 3, 'R')
    if near & 8:
        for x in range(0, 6):
            c.dot(x, 5 + (6 - x) // 3, 'r').dot(x, 6 + (6 - x) // 3, 'R')
    if near & 5:
        c.v_line(8, 0 if near & 1 else 6, 15 if near & 4 else 8, 'R')
    c.rect(5, 1, 10, 14, 'K').rect(6, 2, 9, 13, 'c').v_line(6, 2, 13, 'b').v_line(9, 2, 13, 'd').h_line(6, 9, 2, 'a').h_line(6, 9, 5, 'R').h_line(6, 8, 6, 'r').dot(6, 12, 'M').dot(7, 13, 'M')
    return c.h_line(4, 11, 15, 'o')


def put_posts(s, c='='):
    fence(s, c, 'bark', post, 'old posts with a rope')


def roots(kind=0):
    """a root that has come up out of the moss, 2 x 1"""
    c = Canvas(32, 16, BARKS)
    limb(c, 5, 10, 27, 10, 3.6, 2.2, -5) if kind == 0 else limb(c, 27, 9, 6, 11, 3.4, 2, -4)
    c.outline('K', True)
    for x in range(4, 29):
        if not c.get(x, 14):
            c.dot(x, 14, 'o')
    return c


def hive_mouth(open_=True):
    """the way into a hive between the trees, 3 x 3: a dark hole in a wall of wax cells, or the wall whole"""
    from hisui_kit import wax
    if open_:
        whole, c = wax(), wax(True)
        for y in range(48):
            for x in range(48):
                if whole.get(x, y) and not c.get(x, y):
                    c.dot(x, y, 'K')
        return c
    return wax()
