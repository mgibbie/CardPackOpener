"""MOTOSTOKE from outside: the brick town wall with piers and thick iron pipes, the great steps through it, the railway viaduct over the
valley, and timber work: a barred gate, a weir."""
import math

from build import Layer
from canvas import Canvas
from galar import WALL, WATER
from galar_fit import fitted
from grounds import E, letter, N, S, W as WEST

# K outline; 1-5 brick, light to deep; a b c d pale stone; p q r s iron and copper pipe, light to deep; x the dark; y lamplight
BRICK = {' ': 0, 'K': 1, '1': 2, '2': 3, '3': 4, '4': 5, '5': 6, 'a': 7, 'b': 8, 'c': 9, 'd': 10, 'p': 11, 'q': 12, 'r': 13, 's': 14, 'y': 15, 'x': 1}
BRICK_COLOURS = '3a2c34 dca084 c47c62 a86050 864a42 643a38 ece4d4 ccc2b0 a69a8c 7c726c c4dcd4 88aca4 5a807c 3c5856 fcdc84'.split()


def bond(x, y):
    """small bricks, two pieces in all, a few of them darker"""
    row, q = divmod(y, 4)
    k = (x + row % 2 * 4) % 8
    if q == 3 or k == 7:
        return '4'
    n = (x + row % 2 * 4) // 8 + row * 2
    return '2' if q == 0 and k < 6 else '3' if n % 7 not in (2, 5) else ('2' if n % 7 == 2 else '4' if q else '3')


def face(x, y, near):
    """the front of the wall: a pale coping, bricks, a pale plinth that stands in the grass"""
    for open_, k in ((not near & WEST, x), (not near & E, 15 - x)):
        if open_ and k == 0:
            return 'K'
    if not near & N:
        if y < 9:
            return 'KabbcKabd'[y] if y not in (1, 2, 3) or x % 8 != 7 else 'c'
        if y < 11:
            return '5'
    if not near & S:
        if y > 6:
            return 'dabbbbcdK'[y - 7] if y in (7, 14, 15) or x % 16 != 15 else 'd'
        if y == 6:
            return '5'
    return bond(x, y)


def sooted(x, y, near):
    """bricks black with the smoke of the chimneys"""
    k = face(x, y, near)
    return {'1': '3', '2': '4', '3': '4', '4': '5'}.get(k, k)


def brick_wall(s, c='M'):
    s.letters[c] = letter(s, 'a town wall of brick, three rows or more', 'brick', BRICK, face, ground=None, solid=True, thin=False)
    worn = Canvas(16, 16, BRICK)
    for y in range(16):
        for x in range(16):
            worn.dot(x, y, sooted(x, y, 15) if y // 4 in (1, 2) and (x + y // 4 % 2 * 4) % 16 > 7 else bond(x, y))
    s.letters[c]['loose'] = [s.metatile([s.piece(worn.px[y:y + 8, x:x + 8], 'brick') for y in (0, 8) for x in (0, 8)], [0] * 4, 0)]


def blind_arch(high=3):
    """two wide: a round arch let into the wall, the bricks in it black with smoke. It stands on the plinth's row or hangs free on the face"""
    c, h = Canvas(32, 16 * high, BRICK), 16 * high
    for y in range(h):
        for x in range(16):
            up = 14 - y
            d = math.hypot(15.5 - x, max(0, up))
            k = bond(x, y)
            if d < 9.5:
                k = sooted(x, y, 15) if d < 8 and not (y < 15 and d > 6.4) else '5'
            elif d < 13.5 and y < 15:
                k = '5' if int(math.atan2(up, 15.5 - x) * 6.4) % 2 and d > 10.5 else '1' if d > 10.5 else '2'
            if y > h - 10:
                k = 'dabbbbcdK'[y - h + 9] if y > h - 10 + 0 else k
            c.dot(x, y, k)
            c.dot(31 - x, y, k)
    return c


def ivy(high=2):
    """one wide: ivy that has come over the coping and hangs down the wall in three tongues"""
    from galar import LEAF
    c = Canvas(16, 16 * high, LEAF)
    low = (12, 14, 17, 19, 18, 14, 11, 16, 23, 28, 30, 29, 25, 19, 14, 11)
    for x in range(16):
        for y in range(low[x] - (y0 := x % 3)):
            row, k = y // 4, (x + y // 4 % 2 * 2) % 4
            q = ('ddLL', 'DdLl', 'DddL', ' DDd')[y % 4][k]
            c.dot(x, y, 'D' if q == ' ' or y >= low[x] - y0 - 2 else q if (x // 4 + row * 3) % 5 else {'l': 'L', 'L': 'd'}.get(q, 'D'))
    return c


def pier(high=5, lamp=False):
    """a buttress of the wall, one wide: it stands before the bricks and ends above the coping"""
    c, m = Canvas(16, 16 * high, BRICK), 16 * high - 1
    for y in range(m + 1):
        for x in range(16):
            c.dot(x, y, bond(x, y) if y < m - 8 else 'dabbbbcdK'[y - m + 8])
    c.v_line(3, 8, m, '1').v_line(11, 8, m, '4').v_line(12, 8, m, '5')
    c.box(1, 1, 14, 7, 'K', 'b').h_line(2, 13, 2, 'a').h_line(2, 13, 6, 'c').v_line(13, 2, 6, 'd').h_line(3, 12, 8, '5')
    c.box(1, m - 9, 14, m, 'K', 'b').h_line(2, 13, m - 8, 'a').h_line(2, 13, m - 1, 'd').v_line(13, m - 8, m - 1, 'd')
    c.v_line(2, 8, m - 10, 'K').v_line(13, 8, m - 10, 'K').v_line(14, 8, m - 9, '5').v_line(15, 8, m - 9, '4')
    if lamp:
        c.box(5, 18, 10, 27, 'K', 'y').v_line(10, 19, 26, 'K').h_line(4, 11, 17, 'K').h_line(4, 11, 28, 'K').rect(6, 19, 7, 21, 'a')
    return c


def great_steps(high=7, wide=8):
    """The way up into the town, `wide` tiles and the wall's height and two more: worn steps between two walls of brick that end in piers with lamps. The
    middle six columns are walked."""
    w, h = 16 * wide, 16 * high
    c = Canvas(w, h, BRICK)
    for y in range(h):
        q = y % 8
        for x in range(14, w - 14):
            wear = 40 + min(x % 16, 15 - x % 16) // 3 * (q % 2) < x < w - 41 - min(x % 16, 15 - x % 16) // 3 * (q % 2)
            k = 'a' if q == 0 else ('a' if wear else 'b') if q < 4 else 'b' if q == 4 else 'c' if q < 7 else 'd'
            if q in (1, 2, 3) and (x + y // 8 * 8) % 16 == 11:
                k = 'c'
            c.dot(x, y, k)
    c.v_line(14, 0, h - 1, 'd').v_line(15, 0, h - 1, 'c')
    for x0 in (0, w - 16):
        side = Canvas(16, h, BRICK)
        for y in range(h - 14):                                              # the cheek wall seen from above and before
            for x in range(1, 15):
                side.dot(x, y, 'KKabbbbbbbbcdKKK'[x] if 1 < x < 14 else 'K')
        for y in range(7, h - 20, 16):
            side.h_line(3, 11, y, 'd')
        side.rect(0, h - 48, 15, h - 1, ' ').paste(pier(3, True), 0, h - 48).rect(0, h - 40, 0, h - 1, ' ').rect(15, h - 40, 15, h - 1, 'K')
        c.paste(side, x0, 0)
    return c


def pipes(high=5):
    """three wide: a pipe as thick as a man that comes out of the wall, runs down and bends into the ground, and a thinner one beside it"""
    w, h = 48, 16 * high
    c = Canvas(w, h, BRICK)
    ramp = lambda t: 'K' if t < .06 or t > .94 else 'q' if t < .2 else 'p' if t < .36 else 'q' if t < .6 else 'r' if t < .84 else 's'
    def down(x0, x1, y0, y1):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                c.dot(x, y, ramp((x - x0) / (x1 - x0)))
    def collar(x0, x1, y):
        c.box(x0 - 2, y, x1 + 2, y + 5, 'K', 'q').h_line(x0 - 1, x1 + 1, y + 1, 'p').h_line(x0 - 1, x1 + 1, y + 4, 's').v_line(x1 + 1, y + 1, y + 4, 's')
        for x in range(x0, x1 + 1, 5):
            c.dot(x, y + 2, 's')
    down(4, 21, 14, h - 3)
    collar(4, 21, 12), collar(4, 21, h // 2 + 4), collar(4, 21, h - 7)
    down(30, 39, 26, h - 3)
    for x in range(22, 40):                                                  # a branch between the two
        for y in range(22, 32):
            c.dot(x, y, ramp((y - 22) / 9)) if x < 35 or y - 22 < 40 - x + 6 else None
    collar(30, 39, h - 7)
    c.box(24, 20, 28, 33, 'K', 'q').v_line(25, 21, 32, 'p').v_line(27, 21, 32, 's')
    for x, y in ((12, 40), (13, 40), (12, 41), (34, 50)):
        c.dot(x, y, 's')
    return c


def barred_gate(opened=False):
    """five wide and three high: two thick posts, a beam across, a timber gate with iron bands and a chain, its bars down"""
    c = Canvas(80, 48, WALL)
    if opened:
        for x0 in (2, 62):                                                   # the two leaves stand back against the posts
            c.box(x0 + (12 if x0 < 40 else -4), 16, x0 + (19 if x0 < 40 else 3), 45, 'K', 'T')
            for y in range(19, 45, 5):
                c.h_line(x0 + (13 if x0 < 40 else -3), x0 + (18 if x0 < 40 else 2), y, 'u')
    else:
        for x in range(16, 64, 8):
            c.box(x, 13, x + 8, 44, 'K', 'T').v_line(x + 1, 14, 43, 't').v_line(x + 7, 14, 43, 'u')
        for y in (18, 36):
            c.box(15, y, 64, y + 4, 'K', 'T').h_line(16, 63, y + 1, 't').h_line(16, 63, y + 3, 'u')
        c.box(14, 25, 65, 30, 'K', 'c').h_line(15, 64, 26, '*').h_line(15, 64, 29, 'd')                     # the bar
        c.box(36, 24, 43, 32, 'K', 'b').rect(38, 27, 41, 29, 'K').h_line(37, 42, 25, '*')
    for x0 in (2, 64):
        c.box(x0, 4, x0 + 13, 47, 'K', 'T').rect(x0 + 1, 5, x0 + 3, 46, 't').rect(x0 + 10, 5, x0 + 12, 46, 'u').v_line(x0 + 7, 9, 40, 'u')
        c.box(x0 - 1, 1, x0 + 14, 6, 'K', 't').h_line(x0, x0 + 13, 5, 'u')
        for y in (14, 34):
            c.box(x0 - 1, y, x0 + 14, y + 4, 'K', 'c').h_line(x0, x0 + 13, y + 1, 'a')
    return c


def weir(wide=4):
    """a sill of stone from bank to bank: smooth water above it, white threads on its face, foam below; `wide` x 2, repeats in one tile"""
    c, m = Canvas(16 * wide, 32, WATER), 16 * wide - 1
    for x in range(m + 1):
        k = x % 16
        for y, v in ((3, 'a'), (4, '*'), (5, 'w'), (6, 'w')):
            c.dot(x, y, v)
        for y in range(7, 21):
            thread = (0, 2, 1, 0, 1, 2, 2, 0, 1, 1, 0, 2, 1, 0, 2, 1)[k]
            c.dot(x, y, 'w' if thread == 0 else '*' if thread == 1 else 'a')
            if (k * 3 + y) % 13 == 0:
                c.dot(x, y, 'A')
        top = 19 + (1, 0, 0, 1, 2, 3, 2, 1, 0, 0, 1, 2, 2, 3, 2, 1)[k]
        for y in range(top, top + 6 - (k % 5 == 2)):
            c.dot(x, y, 'w')
        c.dot(x, top + 6, '*').dot(x, top + 7, 'a') if k % 3 else c.dot(x, top + 7, '*')
    for x in range(2, m, 8):
        c.box(x, 1, x + 3, 6, 'k', 'e').h_line(x + 1, x + 2, 2, 'e').v_line(x + 2, 3, 5, 'f')
    return c


def weir_end(left=True):
    """one wide: the wall of dressed stone in which the weir ends, laid upon the bank"""
    c = Canvas(16, 32, WATER)
    c.box(4, 0, 15, 32, 'k', 'f').rect(5, 1, 14, 6, 'e').h_line(5, 14, 7, 'k')
    for y in range(8, 32, 4):
        c.h_line(5, 14, y + 3, 'F').h_line(5, 14, y, 'e').v_line(7 + y // 4 % 2 * 5, y, y + 3, 'F')
    return c if left else c.mirror()


def steps_stamp(s, high=7, wide=8, name='great steps'):
    walk = {(x, y) for x in range(1, wide - 1) for y in range(high)}
    fitted(s, name, [(great_steps(high, wide), 'brick')], lambda x, y: 'lawn', walk=walk, note='from the map\'s N edge down: the six columns in the middle are the way into the town')
