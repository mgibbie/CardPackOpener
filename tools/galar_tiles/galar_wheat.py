"""ROUTE 4's wheat, which stands to the waist of whoever walks in it, and what lies about in a harvest: sheaves, a wheelbarrow, crates, stubble."""
from build import FIRST, Layer
from canvas import Canvas
from galar_farm import HAY, HAY_COLOURS
from grounds import BLOB, INNER, THIN_H, THIN_V, cut_corner, depth

BANKS_ = {'hay': HAY_COLOURS}
EAR = [' s ', 'sSh', 'sSh', 'SSH', 'ShH', ' hH']
EARS = ((1, 0), (6, 1), (12, 0), (3, 5), (9, 6), (14, 5), (0, 10), (6, 11), (11, 10))


def _mass():
    """16 x 16 that runs on in all directions: ears before ears, their stalks between them"""
    c = Canvas(16, 16, HAY)
    for y in range(16):
        for x in range(16):
            c.dot(x, y, 'd' if (x * 5 + y // 5 * 3) % 16 == 0 else 'H' if (x * 5 + y // 5 * 3) % 7 < 4 else 'h')
    for ex, ey in EARS:
        for j, row in enumerate(EAR):
            for i, k in enumerate(row):
                if k != ' ':
                    c.dot((ex + i) % 16, (ey + j) % 16, k)
    return c


def _tops():
    """where the ears alone are: the ragged upper rim of the field"""
    return {((ex + i) % 16, ey + j) for ex, ey in EARS[:3] for j, row in enumerate(EAR) for i, k in enumerate(row) if k != ' '}


def wheat(s, c=';', bank='hay', behaviour=0x02, solid=False, name='ripe wheat, to the waist'):
    """A field one walks in: each tile's lower half is drawn once more over the player, so that it hides his legs."""
    mass, tops = _mass(), _tops()
    lawn = s.grounds['lawn']

    def colour(x, y, near):
        d, side = depth(x, y, near)
        up = not near & 1
        if up and y < 5 and (x, y) not in tops:
            return ' '
        k = mass.px[y, x]
        letter = next(a for a, b in HAY.items() if b == k)
        if not near & 8 and x < (1 if y // 3 % 2 else 2) or not near & 2 and x > (14 if y // 3 % 2 else 13):
            return ' '
        if not near & 8 and x < 3 or not near & 2 and x > 12:
            letter = 'd' if letter in 'Hd' else letter
        if not near & 4 and y > 9:
            letter = 'K' if y == 15 else 'T' if y == 14 else ('S' if y < 12 else 'h') if x % 3 == 0 else 'd' if x % 3 == 1 else 'H'
        return letter

    def one(near):
        p = Canvas(16, 16, HAY)
        for y in range(16):
            for x in range(16):
                k = colour(x, y, near)
                if k != ' ':
                    p.dot(x, y, k)
        lower, upper = [0] * 4, [0] * 4
        for q in range(4):
            a, b = q % 2 * 8, q // 2 * 8
            px = p.px[b:b + 8, a:a + 8]
            t = s.piece(px, bank) if px.any() else 0
            if px.all():
                lower[q] = t
                if q > 1:
                    front = px.copy()
                    for i in range(8):                                                             # its upper rim ragged, as ears are
                        front[:(1, 0, 1, 3, 2, 0, 1, 3)[i], i] = 0
                    upper[q] = s.piece(front, bank)
            else:
                lower[q], upper[q] = lawn[q], t
        return s.metatile(lower, upper, behaviour)
    s.letters[c] = {'name': name, 'blob': [one(n) for row in BLOB for n in row], 'inner': {k: one(v) for k, v in INNER.items()},
                    'thin': {'h': [one(v) for v in THIN_H], 'v': [one(v) for v in THIN_V], 'one': one(0)}}
    if solid:
        s.letters[c]['solid'] = True
    return s


def stubble(x, y, near):
    """a field after the harvest: rows of cut stalks in dry earth"""
    if cut_corner(x, y, near, 3):
        return None
    d, side = depth(x, y, near)
    if d == 0:
        return 'H'
    r, q = y % 4, (x + (y // 4) % 2 * 2) % 4
    return 's' if r == 1 and q == 1 else 'S' if r == 2 and q == 1 else 'H' if r == 3 and q in (1, 2) else 'h' if r == 3 else 'S' if (x * 7 + y * 3) % 23 == 0 else 'h'


def sheaves():
    """two bound sheaves with a third behind them, two wide and two high"""
    c = Canvas(32, 32, HAY)
    half = [4, 5, 6, 6, 7, 7, 7, 7, 6, 6, 5, 4, 4, 4, 4, 5, 5, 6, 6, 7, 7, 7, 7]
    def sheaf(left, top):
        for j, r in enumerate(half):
            for i in range(-r, r + 1):
                x, y = left + 7 + i, top + j
                edge = abs(i) == r or j == len(half) - 1
                if j < 11:                                                                       # the ears, bushy, light on the left
                    k = 'S' if (i + j) % 3 == 0 else 's' if i < 0 and (i - j) % 3 else 'h' if i < 4 else 'H'
                    if j == 0 and i % 2:
                        continue
                else:                                                                            # the stalks, spread below the band
                    k = 'd' if i % 3 == 2 else 'S' if i < -1 else 'h' if i < 3 else 'H'
                c.dot(x, y, 'K' if edge else k)
        c.box(left + 2, top + 11, left + 12, top + 13, 'K', 'r')
    sheaf(8, 1)
    sheaf(1, 9)
    sheaf(16, 9)
    return c


def wheelbarrow():
    """two wide, one high, with a few ears in it"""
    c = Canvas(32, 16, HAY)
    for i in range(5):
        c.art(8 + i * 3, i % 2, ['s', 'S', 'S'], {})
    c.box(6, 3, 22, 9, 'K', 't').h_line(7, 21, 4, 'S').h_line(7, 21, 5, 'h').h_line(7, 21, 8, 'T')
    for x in range(20, 31):
        c.dot(x, 9 - (x - 20) // 5, 'K').dot(x, 10 - (x - 20) // 5, 't')
    c.v_line(20, 10, 14, 'K').v_line(21, 10, 14, 'T')
    for y in range(-4, 5):
        for x in range(-4, 5):
            q = x * x + y * y
            if q <= 18:
                c.dot(6 + x, 11 + y, 'K' if q > 9 or q == 0 else 'i')
    return c


def crate():
    """one crate, one wide and one high; two or three of them side by side"""
    c = Canvas(16, 16, HAY)
    c.box(0, 1, 15, 15, 'K', 't').rect(1, 2, 14, 4, 'h').h_line(1, 14, 5, 'K').h_line(1, 14, 10, 'T').rect(1, 6, 2, 14, 'T').rect(13, 6, 14, 14, 'T').rect(6, 7, 9, 9, 'S')
    return c
