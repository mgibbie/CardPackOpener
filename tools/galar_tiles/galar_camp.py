"""What stands along GALAR's roads: a timbered mine mouth, tents and camp fires, berry trees, flags, rope and iron fences, and the far land
one sees over a drop. Letters of canvas.HOUSE in the palette 'camp', of LEAF, WALL or TOWN where a drawing says so."""
import math

from canvas import Canvas, HOUSE
from galar import LEAF, TOWN, tufts, WALL
from galar_things import run  # noqa: F401  (for the sets)
from galar_soft import grain
from grounds import fence

# K outline; r R q Q canvas of the tents; w W v V stone; g lantern light, G its shade; t T timber; * white; e blue cloth
CAMP_COLOURS = '3a323a f0a868 e08048 b85a3c 84403c e8dcc4 cab898 a08c74 706054 ffe898 e0a848 b88c5c 7c583c ffffff 5c84b4'.split()


def mine_mouth(rails=True):
    """The mouth of a mine, 4 wide and 4 high: heavy timber props and lintel over the dark, planks above, a lantern on the left prop. It
    fills its box, so it goes into any rock face. One walks in at the two middle columns of the lowest row."""
    c = Canvas(64, 64, HOUSE)
    c.rect(0, 0, 63, 63, 'V')
    for y in range(64):                                     # the dark, a little light on the floor
        for x in range(12, 52):
            c.dot(x, y, 'K')
    for y in range(44, 64):
        for x in range(13, 51):
            half = 10 + (y - 44) * .48
            if abs(x - 31.5) < half:
                c.dot(x, y, 'V' if y < 52 and (x + y) % 2 or y >= 52 else 'K')
    if rails:
        for y in range(46, 64, 4):
            c.h_line(int(31.5 - 6 - (y - 46) * .2), int(32.5 + 6 + (y - 46) * .2), y, 'T')
        for y in range(44, 64):
            k = 4 + (y - 44) * .2
            c.dot(int(31.5 - k), y, 'v').dot(int(32.5 + k), y, 'v')
    for x0 in (0, 52):                                      # props
        c.rect(x0, 14, x0 + 11, 63, 'T')
        c.v_line(x0, 14, 63, 'K').v_line(x0 + 11, 14, 63, 'K')
        c.v_line(x0 + 1, 14, 63, 't').v_line(x0 + 2, 14, 63, 't').v_line(x0 + 3, 20, 60, 't')
        for y in (22, 35, 49):
            c.dot(x0 + 6, y, 'K').v_line(x0 + 7, y - 3, y + 2, 'K').dot(x0 + 5, y + 4, 't')
        c.rect(x0, 60, x0 + 11, 63, 'v').h_line(x0, x0 + 11, 59, 'K').h_line(x0, x0 + 11, 63, 'K').h_line(x0 + 1, x0 + 10, 60, 'W')
    for i in range(11):                                     # braces under the lintel
        for x0, s in ((12, 1), (51, -1)):
            x = x0 + s * i
            c.v_line(x, 27, 27 + 10 - i, 'T')
            c.dot(x, 27 + 11 - i, 'K').dot(x, 27 + 9 - i, 'T')
    for y0, n in ((0, 0), (7, 1)):                          # planks above the lintel
        c.rect(0, y0, 63, y0 + 6, 'v').h_line(0, 63, y0, 'W').h_line(0, 63, y0 + 6, 'K')
        for x in range(7 + n * 8, 64, 16):
            c.v_line(x, y0, y0 + 6, 'K')
            c.dot(min(63, x + 2), y0 + 3, 'V')
    c.rect(0, 14, 63, 26, 'T').h_line(0, 63, 14, 'K').h_line(0, 63, 15, 't').h_line(0, 63, 16, 't').h_line(0, 63, 26, 'K').h_line(0, 63, 25, 'V')
    for x in range(4, 62, 16):
        c.h_line(x, x + 7, 20, 'K').h_line(x + 2, x + 9, 21, 't')
    for x in (3, 58):
        c.dot(x, 20, '*').dot(x + 1, 20, 'v').dot(x, 21, 'v').dot(x + 1, 21, 'K')
    c.box(3, 32, 9, 42, 'K', 'g').h_line(4, 8, 31, 'K').v_line(6, 28, 31, 'K').h_line(4, 8, 40, 'G').v_line(8, 34, 40, 'G').dot(5, 35, '*').dot(5, 36, '*')
    c.v_line(0, 0, 13, 'K').v_line(63, 0, 13, 'K').h_line(0, 63, 0, 'K')
    return c


def tent(cloth='rRqQ'):
    """a ridge tent, 4 wide and 3 high, its flap open, ropes and pegs at both sides"""
    c = Canvas(64, 48, HOUSE)
    a, b, m, d = cloth
    for y in range(5, 44):
        half = 2 + (y - 5) * .66
        for x in range(64):
            u = x - 31.5
            if abs(u) <= half + (1.5 if y > 40 else 0):
                k = a if u < -half * .45 else b if u < half * .3 else m
                fold = (abs(u) - half * .52)
                if abs(fold) < .7 and y > 12:
                    k = m if u < 0 else d
                c.dot(x, y, k)
    c.h_line(27, 36, 5, d)
    for y in range(18, 44):                                 # the opening and its folded flaps
        w = (y - 17) * .34
        for x in range(64):
            u = x - 31.5
            if abs(u) <= w:
                c.dot(x, y, 'K' if y < 38 else 'V')
            elif abs(u) <= w + 2.4:
                c.dot(x, y, 'w' if u < 0 else 'v')
    c.h_line(9, 54, 42, d)
    c.outline('K')
    for i in range(9):
        c.dot(8 - i, 36 + i, 'w' if i % 2 else 'v').dot(55 + i, 36 + i, 'w' if i % 2 else 'v')
    c.rect(0, 44, 1, 46, 'K').rect(62, 44, 63, 46, 'K')
    c.rect(29, 2, 34, 5, 'T').h_line(29, 34, 1, 'K').v_line(28, 2, 4, 'K').v_line(35, 2, 4, 'K').h_line(29, 34, 2, 't')
    return c


FIRE = ['      KKKK      ',
        '     KVVVVK     ',
        '    KVvvvvVK    ',
        '   KKKKKKKKKK   ',
        '   KvVVVVVVVK   ',
        '   KvVVVVVVVK   ',
        '    KVVVVVVK    ',
        '     KKKKKK     ',
        '      gRg       ',
        '   K gRggR  K   ',
        '  KWKRgggRRKvK  ',
        ' KWvKRg*gRKvvK  ',
        ' KvVKTR*RTtKVK  ',
        '  KKtTTtTTTtKK  ',
        '   KvKvKvKvK    ',
        '    K K K K     ']


def camp_fire():
    """1 x 1: a pot over a small fire in a ring of stones"""
    return Canvas(16, 16, HOUSE).art(0, 0, FIRE)


def berry_tree():
    """2 x 3: a low round tree full of red and yellow berries, letters of LEAF"""
    c = Canvas(32, 48, LEAF)
    for y in range(42, 47):
        for x in range(4, 28):
            if math.hypot((x - 16) / 11, (y - 43.5) / 3) < 1:
                c.dot(x, y, 'G')
    c.rect(13, 32, 18, 44, 'e').v_line(13, 32, 44, 'o').v_line(14, 34, 43, 'o').v_line(18, 32, 44, 'b').v_line(12, 33, 44, 'K').v_line(19, 33, 44, 'K')
    for x, y in ((11, 44), (10, 45), (20, 44), (21, 45), (14, 45), (15, 45), (16, 45), (17, 45)):
        c.dot(x, y, 'K')
    crown = tufts(Canvas(32, 48, LEAF), [(16, 12, 8), (8.5, 19, 7), (23.5, 19, 7), (16, 21, 8), (10, 27.5, 5.6), (22, 27.5, 5.6), (16, 29, 5)], 'lLdD', 'K', (13, 15, 17))
    c.paste(crown, 0, 0)
    for i, (x, y) in enumerate(((9, 15), (17, 9), (23, 16), (15, 19), (6, 23), (25, 24), (11, 28), (19, 27), (20, 21))):
        a, b = ('Y', 'Y') if i % 3 else ('y', 'y')
        c.rect(x - 1, y, x + 2, y + 2, a).rect(x, y - 1, x + 1, y + 3, a).dot(x, y, '*')
        c.dot(x + 2, y + 3, 'K').dot(x - 1, y + 3, 'K').h_line(x, x + 1, y + 4, 'K').dot(x + 3, y + 1, 'K').dot(x + 3, y + 2, 'K')
    return c


def flag(cloth='rRq', sign=True):
    """1 x 4: a long flag on a white pole, letters of TOWN; a round white mark on it"""
    c = Canvas(16, 64, TOWN)
    a, b, d = cloth
    c.rect(1, 3, 2, 61, '*').v_line(2, 3, 61, 'v').v_line(0, 3, 61, 'K').v_line(3, 3, 61, 'K').rect(0, 1, 3, 3, 'K').rect(1, 1, 2, 2, 'y')
    c.rect(0, 60, 4, 62, 'V').h_line(0, 4, 63, 'K').v_line(5, 60, 63, 'K').h_line(1, 4, 60, 'v')
    for x in range(3, 16):
        dy = (0, 0, 1, 1, 2, 2, 1, 1, 0, 0, 0, 1, 1)[x - 3]
        for y in range(5 + dy, 34 + dy):
            k = a if x < 6 else b if x < 12 else d
            c.dot(x, y, 'K' if y in (5 + dy, 33 + dy) or x in (3, 15) else k)
    if sign:
        for y in range(12, 24):
            for x in range(5, 15):
                q = math.hypot(x - 9.5, y - 17.5)
                if q < 4.4:
                    c.dot(x, y, '*' if q > 2.6 or q < 1.2 else b)
    return c


def rope_fence(near):
    """a thick rope between low posts, letters of WALL"""
    n, e, s, w = near & 1, near & 2, near & 4, near & 8
    c = Canvas(16, 16, WALL)
    sag = (5, 5, 6, 7, 7, 8, 8, 8)
    for x in range(16):
        if (w and x < 8) or (e and x > 7):
            y = sag[x if x < 8 else 15 - x] - 5
            y = {0: 9, 1: 8, 2: 7, 3: 6}[min(3, y)] if False else 5 + (3 - y if y < 3 else 0) * 0 + (8 - abs(7.5 - x)) // 3 * -1 + 3
            y = int(y)
            c.dot(x, y, 'K').dot(x, y + 1, 't' if x % 3 else 'T').dot(x, y + 2, 'T' if x % 3 else 'u').dot(x, y + 3, 'K')
    for on, y0, y1 in ((n, 0, 4), (s, 6, 15)):
        if on:
            c.v_line(6, y0, y1, 'K').v_line(9, y0, y1, 'K')
            for y in range(y0, y1 + 1):
                c.dot(7, y, 't' if y % 3 else 'T').dot(8, y, 'T' if y % 3 else 'u')
    c.box(5, 2, 10, 14, 'K', 'T').v_line(6, 3, 13, 't').v_line(9, 3, 13, 'u').rect(6, 3, 9, 4, 't').h_line(5, 10, 6, 'u')
    return c


def iron_fence(near):
    """a park fence of dark iron: spears between two rails, letters of TOWN"""
    n, e, s, w = near & 1, near & 2, near & 4, near & 8
    c = Canvas(16, 16, TOWN)
    if e or w or not (n or s):
        x0, x1 = 0 if w else 6, 15 if e else 9
        for x in range(x0, x1 + 1):
            if x % 4 == 1:
                c.v_line(x, 3, 13, 'i').dot(x, 2, 'V').dot(x + 1, 3, 'K') if x + 1 <= x1 else c.v_line(x, 3, 13, 'i')
                c.v_line(min(x1, x + 1), 4, 14, 'K')
        c.h_line(x0, x1, 5, 'V').h_line(x0, x1, 6, 'K').h_line(x0, x1, 11, 'V').h_line(x0, x1, 12, 'K')
    for on, y0, y1 in ((n, 0, 5), (s, 5, 15)):
        if on:
            c.rect(6, y0, 8, y1, 'i').v_line(6, y0, y1, 'V').v_line(9, y0, y1, 'K').v_line(5, y0, y1, 'K')
            for y in range(y0, y1 + 1):
                if y % 4 == 1:
                    c.dot(7, y, 'v')
    if not (e and w) or n or s:
        c.box(5, 1, 10, 14, 'K', 'i').v_line(6, 2, 13, 'V').h_line(6, 9, 2, 'v').rect(7, 0, 8, 1, 'V')
    return c


FAR = {' ': 0, **{k: i + 1 for i, k in enumerate('KaAbBcCdDwWhHsS')}}
# the far land in haze: K rock edge line; a A meadow, b B wood, c C the nearer slope, d D rock falling away, w W water, h H haze, s S fields and roofs
FAR_COLOURS = '4c5058 b0d0b8 a4c6b0 90b8a8 7aa698 e08c98 66948c bcaa94 8c7e74 c8e4f4 acd0e8 e0eef0 c0d8dc d8d8b4 b8c0a0'.split()


WOODS = ((10, 45, 21, 8), (38, 74, 26, 9), (104, 42, 17, 6), (122, 70, 14, 8), (74, 36, 12, 4))


def far_land(wide=8, high=5, lake=True, woods=WOODS, farm=True):
    """The long view over a drop, `wide` x `high` tiles, one after the other from west to east, at the foot of a map: the lawn's edge breaks off
    as a wall of rock that melts into haze, below lie woods, a lake, a farm, a river. Nobody walks there."""
    from galar_viaduct import crag, fields, _meadow, _tuft
    m = 16 * wide
    c = Canvas(m, 16 * high, FAR)
    turn = lambda x, k, at=0: math.sin(2 * math.pi * k * x / m + at)

    def blob(x, y, cx, cy, rx, ry):                                   # below one: inside a ragged oval
        dx = (x - cx + m // 2) % m - m // 2
        return math.hypot(dx / rx, (y - cy) / ry) + .09 * math.sin(x * .9 + cy) + .07 * math.sin(y * 1.3 + x * .4)
    for y in range(c.h):
        for x in range(m):
            lip = 4 + round(1.3 * turn(x, 4) + turn(x, 9, 1))
            foot = lip + 21 + 2.4 * turn(x, 3, 2) + 1.6 * turn(x, 7)
            if y < lip:
                continue
            if y < foot:
                v = foot - y
                c.dot(x, y, 'K' if y == lip else 'd' if y < lip + 3 else 'H' if grain(x, y) * 8 > v - 5 else crag(x, y))
                continue
            k = _meadow(x, y)
            river = abs(x - 66 - 9 * math.sin(y * .11)) < 1.6 + (y - 20) * .035
            if farm and river and y > 52 or lake and blob(x, y, 62, 53, 22, 7) < 1:
                k = 'h' if lake and blob(x, y, 62, 55, 22, 8) > 1.04 and y < 52 else 'W' if (x * 3 + y * 7) % 41 == 0 else 'w'
            for w in woods:
                if blob(x, y, *w) < 1:
                    k = 'C' if blob(x, y - 2, *w) < 1 <= blob(x, y + 2, *w) else _tuft(x, y)
            v = y - foot
            c.dot(x, y, 'H' if grain(x, y) * 9 > v - 4 else k)
    below = fields()
    for x0, y0 in ((82, 50),) if farm else ():
        for y in range(below.h):
            for x in range(below.w):
                if below.px[y, x] and y0 + y < c.h:
                    c.px[y0 + y, (x0 + x) % m] = below.px[y, x]
    return c


def fences(s, rope='R', iron='F'):
    if rope:
        s.letters[rope] = fence(s, 'wall', rope_fence, 'a rope between posts')
    if iron:
        s.letters[iron] = fence(s, 'town', iron_fence, 'dark iron fence')


def way_in(s, name, layers, open_, note, grounds=lambda x, y: 'lawn'):
    """a hole in a rock face or wall: its open cells are ways in (behaviour 60, one walks in upwards) and take the level of whatever lies before them"""
    from galar_fit import fitted
    fitted(s, name, layers, grounds, walk=set(open_), behaviour={q: 0x60 for q in open_}, high={q: 0 for q in open_}, note=note)
    s.things[name]['warp'] = list(open_[0])
    return s


def mine(s, bank='camp'):
    return way_in(s, 'mine mouth', [(mine_mouth(), bank)], [(1, 3), (2, 3)],
                  'its three lower rows in a rock face three rows deep (three shelves one inside the other), its planks on the top above it; both middle columns of its lowest row are the way in')


def camp(s, names=('tent', 'camp fire', 'berry tree'), grounds=('lawn',)):
    from build import Layer
    for name, c, bank, over in (('tent', tent, 'camp', 1), ('camp fire', camp_fire, 'camp', 0), ('berry tree', berry_tree, 'leaf', 2)):
        if name in names:
            s.thing(name, [Layer(c(), bank)], over=over, grounds=grounds)
    return s
