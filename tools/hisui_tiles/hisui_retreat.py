"""ANCIENT RETREAT: one round home of pale green felt with bands of violet and a porch of wood, four garden plots with different plants, boards over a
stream, a trader's goods on a cloth."""
import math

from build import Layer
from canvas import Canvas
from hisui import BELL, BLADE, BLOOM, COAST, GROUNDS, KIT, LEAF, LETTERS, ground, meet
from hisui_diamond import home
from hisui_houses import HOUSE

# in the order of HOUSE:  K dark, r R q Q violets, w W v felt in pale green, t T u timber, g G gold, c the dark inside, s the felt's deepest fold
VIOLET = '2a2634 ccb4f0 9878d0 7050a8 4c3480 e4f0cc c4daa4 98b878 ac7c4c 805838 503626 f4d480 cca064 1c1820 708e5c'.split()
GARDEN = {' ': 0, 'K': 1, 's': 2, 'S': 3, 'd': 4, 'D': 5, 'b': 6, 'B': 7, 'l': 8, 'g': 9, 'G': 10, 'k': 11, 'p': 12, 'P': 13, 'o': 14, 'y': 15}
# K line, s S d D soil from light to deep, b B the boards round it, l g G k leaves, p P violet, o orange, y yellow
BEDS = '2c2420 a47c58 88623f 6c4c34 4c3628 c49c68 7c5838 c0e070 84bc4c 508c3c 2c5834 c8a0f0 8458c0 f08838 fce070'.split()
LETTERS.setdefault('garden', GARDEN)
# turf that is watered: the leaf bank again, its lawn a fresher green, its third flower violet
LUSH = [*COAST['leaf'][:9], 'fce070', 'b488f0', 'c8e47c', 'a0d068', '7cb458', '549048']
LETTERS.setdefault('lush', LEAF)
GROUNDS.setdefault('lush', ('watered garden turf', 'lush', 'g', ((1, 1, BLADE[0]), (9, 3, BLADE[2]), (4, 8, BLADE[2]), (12, 9, BLADE[1]), (6, 13, BLADE[2]), (0, 11, BLADE[4])), 'Ga', 'G', 'GE', 0,
                            (((2, 4, BLADE[3]), (10, 1, BLADE[1]), (9, 9, BLADE[3]), (3, 11, BLADE[0]), (6, 7, ['pp', 'py'])),)))


def house():
    """7 x 7: the round home, and before its door a deck under an awning, a rail to both sides, two steps down. The door is cell (3, 5)"""
    c = Canvas(112, 112, HOUSE)
    for y in range(84, 104):                                               # the deck, planks from W to E
        inset = max(0, 88 - y)
        for x in range(15 + inset, 97 - inset):
            c.dot(x, y, 'K' if x in (15 + inset, 96 - inset) or y == 84 else 'u' if (y - 84) % 5 == 0 else 'G' if (y - 84) % 5 == 1 else 't')
    c.rect(15, 103, 96, 109, 'K').rect(16, 104, 95, 108, 'T').h_line(16, 95, 104, 'u')
    for x in range(20, 95, 8):
        c.v_line(x, 104, 108, 'u')
    round_ = home(7, 6)
    c.paste(round_, 0, 0)
    for x in range(32, 80):                                                # the steps
        c.rect(x, 101, x, 111, 'K')
        if 33 <= x <= 78:
            c.dot(x, 101, 'G').rect(x, 102, x, 103, 't').dot(x, 104, 'u').dot(x, 105, 'G').rect(x, 106, x, 107, 't').dot(x, 108, 'u').dot(x, 109, 'T').dot(x, 110, 'u')
    for x0 in (15, 81):                                                    # rails, a pot of flowers behind each
        for a in (x0, x0 + 12):
            c.rect(a, 87, a + 3, 106, 'K').rect(a + 1, 88, a + 2, 105, 't').v_line(a + 1, 88, 105, 'G')
        c.rect(x0 + 1, 90, x0 + 14, 93, 'K').h_line(x0 + 1, x0 + 14, 91, 'G').h_line(x0 + 1, x0 + 14, 92, 't')
        c.rect(x0 + 4, 94, x0 + 11, 102, 'K').rect(x0 + 5, 97, x0 + 10, 101, 'q').v_line(x0 + 5, 97, 101, 'R').h_line(x0 + 5, x0 + 10, 96, 'r')
        for dx, dy, k in ((4, 93, 'v'), (6, 92, 'r'), (8, 93, 'v'), (10, 92, 'r'), (7, 94, 'r'), (9, 94, 'W'), (5, 94, 'W'), (11, 94, 'v')):
            c.dot(x0 + dx, dy, k).dot(x0 + dx, dy + 1, 'R' if k == 'r' else 's')
    for y in range(54, 70):                                                # the awning
        r = 24 + (y - 54) * .45
        a, b = round(55.5 - r), round(55.5 + r)
        for x in range(a, b + 1):
            stripe = int((x - 55.5) / r * 4 + 40.5) % 2
            c.dot(x, y, 'K' if x in (a, b) or y == 54 else ('r' if stripe else 'w') if y == 55 else ('R' if stripe else 'W') if y < 65 else ('q' if stripe else 'v'))
    for x in range(25, 87):                                                # its scalloped hem
        n = (x - 25) % 8
        c.rect(x, 70, x, 71 + (1 < n < 6), 'g' if n not in (0, 7) else 'G').dot(x, 72 + (1 < n < 6), 'K')
        c.dot(x, 69, 'K')
    for x in (27, 81):                                                     # its posts
        c.rect(x, 73, x + 3, 100, 'K').rect(x + 1, 73, x + 2, 99, 't').v_line(x + 1, 73, 99, 'G')
    c.px[:, 56:] = c.px[:, 55::-1]
    return c


PLANTS = {
    'lavender': (['  p   ', ' pP p ', ' P pPp', ' pPP P', '  PgP ', ' gGgG ', 'gkGkGg', ' kGkG '], 6),
    'gourds': ([' lg KK  ', 'lgGKyoK ', 'gGKyooBK', ' kKooooBK'[:8], 'lgKoooBK', 'gG KKKK '], 8),
    'sunflowers': ([' oyyo ', 'oyddyo', 'yyddyy', ' oyyo ', '  gG  ', ' lgG  ', '  gGl ', '  gGG ', ' lgG  ', '  kG  '], 6),
    'cabbages': (['  llg ', ' lglgG', 'lgllGk', 'glggGk', ' gGGk ', '  kk  '], 6),
}


def plot(kind):
    """a bed of good earth inside boards, 4 x 3, with three rows of one plant"""
    c = Canvas(64, 48, GARDEN)
    for y in range(6, 47):
        for x in range(1, 63):
            e = min(x - 1, 62 - x)
            if e + min(y - 6, 46 - y) < 2:
                continue
            k = 'K' if e == 0 or y in (6, 46) else 'b' if y == 7 or e == 1 and x < 30 else 'B' if e < 3 or y < 9 or y > 43 else None
            if y in (43, 44):
                k = 'K' if e == 0 or y == 43 and 2 < e else 'b' if y == 44 else k
            if k is None:
                z = (y - 9) % 12
                k = 'D' if e == 3 or y == 9 else 's' if z in (3, 4) and (x // 3 + y) % 4 else 'S' if z < 8 else 'd' if z < 10 else 'D'
            c.dot(x, y, k)
    rows, w = PLANTS[kind]
    for r in range(3):
        for i in range(7):
            x = 5 + i * 8 - (w > 6)
            if kind == 'gourds' and (i + r) % 2:
                c.art(x + 1, 15 + r * 12, [' lg lg', 'lgGgG ', ' gkGgk'])
                continue
            c.art(x, 20 + r * 12 - len(rows), rows)
    return c


def boards(long=5):
    """three old boards laid side by side over the stream, `long` x 2, from bank to bank"""
    w = long * 16
    c = Canvas(w, 32, HOUSE)
    for n, (a, b) in enumerate(((0, w - 4), (3, w - 1), (0, w - 6))):
        y0 = (0, 11, 22)[n]
        for y in range(y0, y0 + 10):
            for x in range(a, b + 1):
                v = y - y0
                k = 'K' if v in (0, 9) or x in (a, b) else 'G' if v == 1 else 'u' if v == 8 else 'T' if (x * 2 + n * 17) % 61 < 9 and v == 4 or (x + n * 23) % 47 < 7 and v == 6 else 't'
                c.dot(x, y, k)
        for x in (a + 3, b - 3):
            c.dot(x, y0 + 3, 'K').dot(x, y0 + 6, 'K')
    for y in (10, 21):
        c.h_line(4, w - 9, y, 'u')
    for y in range(32):                                                    # nothing of the water shows between them
        for x in range(16, w - 16):
            if not c.px[y, x]:
                c.dot(x, y, 'u')
    return c


def goods():
    """what a trader has spread out: a tall pack, a cloth with jars, a roll and a small chest on it, 3 x 2"""
    c = Canvas(48, 32, KIT)
    for y in range(15, 30):                                                # the cloth
        a, b = 2 + (29 - y) // 5, 45 - (29 - y) // 6
        for x in range(a, b + 1):
            e = min(x - a, b - x, y - 15, 29 - y)
            c.dot(x, y, 'K' if e == 0 else 'C' if e < 3 else 'c' if (x + y) % 9 == 0 else 'w')
    c.rect(4, 2, 17, 20, 'K').rect(5, 4, 16, 19, 'T').rect(5, 4, 8, 19, 't').rect(5, 12, 16, 13, 'u').rect(6, 1, 15, 5, 'K').rect(7, 2, 14, 4, 'w').h_line(7, 14, 4, 'v')      # the pack, a roll on it
    c.rect(9, 9, 12, 16, 'K').rect(10, 10, 11, 15, 'y')
    for x, k in ((21, 'C'), (28, 'v')):                                    # jars
        c.rect(x, 13, x + 5, 21, 'K').rect(x + 1, 15, x + 4, 20, k).h_line(x + 1, x + 4, 14, 'w').dot(x + 1, 16, '*')
    c.rect(35, 14, 43, 22, 'K').rect(36, 15, 42, 17, 't').rect(36, 19, 42, 21, 'T').rect(39, 17, 39, 19, 'y')                                                            # the chest
    c.rect(20, 23, 32, 26, 'K').rect(21, 24, 31, 25, 'C').dot(21, 24, 'c')                                                                                               # a roll of cloth
    return c


def turf(s, c=':', flowers='P'):
    ground(s, c, 'lush', joins=flowers)
    meet(s, 'd', c)
    out = []
    for places in ((1, 2), (10, 4), (5, 10)), ((3, 4), (11, 10), (1, 11)), ((6, 3), (12, 6), (3, 10), (10, 11)):
        p = Canvas(16, 16, LEAF)
        for n, (x, y) in enumerate(places):
            p.dot(x - 1, y + 4, 'G').dot(x, y + 3, 'E').dot(x + 1, y + 4, 'E').dot(x + 2, y + 4, 'G').dot(x + 3, y + 3, 'E').dot(x + 4, y + 3, 'G')
            p.art(x, y, BLOOM if n % 2 == 0 else BELL, {'*': 'p', 'y': 'y'})
        out.append(s.ground_tile([Layer(p, 'lush')], 0, 'lush'))
    s.letters[flowers] = {'name': 'violet flowers in the garden turf', 'fill': out}


def put(s):
    s.fitted('round home in violet and green with a porch', [Layer(house(), 'violet')], lambda x, y: 'lush', walk={(2, 6), (3, 6), (4, 6)}, over={(x, y) for x in range(7) for y in range(2)}, door=(3, 5),
             note='on garden turf; the door is cell (3, 5), one comes up over the steps (3, 6)')


def put_plots(s):
    for kind in PLANTS:
        s.thing('garden plot with ' + kind, [Layer(plot(kind), 'garden')], 0, grounds=('lush',))


def put_boards(s, long=5):
    """over a stream that runs N to S and is `long` - 2 wide"""
    at = lambda x, y: 'lawn' if x in (0, long - 1) else 'water'
    s.fitted('boards over the stream', [Layer(boards(long), 'violet')], at, walk={(x, y) for x in range(long) for y in (0, 1)}, on=0,
             note='W to E over a stream %d wide, its first and last column on the banks' % (long - 2))
    s.things['boards over the stream']['on'] = 1
