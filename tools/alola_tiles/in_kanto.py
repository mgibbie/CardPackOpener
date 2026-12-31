"""AlolaKantoGym: the old gym of Malie that stands as it stood in KANTO: rows of waste bins and a door with two locks."""
import inside as i
import town_rooms as t
from canvas import Canvas
from inside import AGAINST, FREE, FREE3, GEAR, WOOD, disc, ellipse

BANKS = LOOKS = {
    # painted plates of iron with a yellow line, bolts; a floor of worn grey-green squares
    'gym': '34384e f6f1dc e6dcba cdbf98 8f9aa8 717c90 565f78 404660 c9cdb6 bfc3ac a3a892 a9ad9a 9fa38f 86897a f4c33c'}


def gym_top(x, y):
    return 'v' if x == 15 or y == 7 else '*' if x == 0 else 'g' if False else 'l' if y > 13 else 'K' if y == 13 else 'w'


def gym_low(x, y):
    if y > 12:
        return {13: 'd', 14: 'D', 15: 'K'}[y]
    return 'y' if y in (2, 3) else 'D' if y in (1, 4) else 'l' if y == 0 or x == 0 else 'd' if x == 15 else 'K' if (x, y) in ((3, 7), (12, 7), (3, 11), (12, 11)) else 'm'


def gym_floor(x, y):
    return 'f' if x == 15 or y == 15 else 'b' if (x + y) % 16 in (6, 7) and 2 < x < 13 else 'a'


def bin_(open_=False):
    """a waste bin, one wide and two high, the upper half drawn over; GEAR"""
    c = Canvas(16, 32, GEAR)
    if open_:
        c.fill(lambda x, y: abs(x - 13.5) + abs(y - 12) * .4 < 3, 'K').rect(12, 9, 14, 15, 'g')
    for x in range(1, 15):
        c.v_line(x, 15, 29 if 2 < x < 13 else 28, 'K' if x in (1, 14) else '*' if x == 4 else 'g' if x < 8 else 'G' if x % 3 else 'k')
    c.h_line(3, 12, 30, 'K').h_line(1, 14, 20, 'K').h_line(1, 14, 26, 'K')
    c.fill(ellipse(7.5, 14, 7.4, 3.6), 'K').fill(ellipse(7.5, 13.8, 6.2, 2.4), 'k' if open_ else 'g')
    if not open_:
        c.h_line(4, 9, 12, '*').rect(6, 9, 9, 10, 'K')
    else:
        c.box(4, 13, 9, 15, 'K', 'r').dot(5, 14, 'y')
    return c


def locks(open_=False):
    """the door with two locks: two posts with lamps and beams of light between them, five wide and three high; GEAR"""
    c = Canvas(80, 48, GEAR)
    for x in (0, 60):
        c.box(x, 6, x + 19, 47, 'K', 'G').rect(x + 1, 7, x + 4, 46, 'g').v_line(x + 18, 7, 46, 'B').box(x + 3, 0, x + 16, 6, 'K', 'y').h_line(x + 4, x + 15, 1, '*')
        c.box(x + 4, 11, x + 15, 24, 'K', 'k').fill(ellipse(x + 9.5, 17.5, 4.6, 4.6), 'K').fill(ellipse(x + 9.5, 17.5, 3.8, 3.8), 'n' if open_ else 'r').dot(x + 8, 16, '*').dot(x + 9, 16, '*')
        for k in range(16):
            c.dot(x + 2 + k, 40 + (k // 4) % 2, 'K')
        c.rect(x + 5, 29, x + 14, 30, 'Y').rect(x + 5, 33, x + 14, 34, 'Y')
    if not open_:
        for y in (14, 24, 34, 43):
            for x in range(20, 60):
                v = y + (0, 1, 2, 1, 0, -1, -2, -1)[(x + y) % 8]
                c.v_line(x, v - 1, v + 1, 'b').dot(x, v, '*')
    return c


def motor():
    """an old machine that gives the gym its current, three wide and three high; GEAR"""
    c = Canvas(48, 48, GEAR)
    c.box(1, 12, 46, 46, 'K', 'G').rect(2, 13, 45, 17, 'g').h_line(2, 45, 13, '*').box(5, 21, 26, 41, 'K', 'k')
    for x in range(8, 25, 4):
        c.v_line(x, 23, 39, 'Y').v_line(x + 1, 23, 39, 'o')
    for x in (12, 35):
        c.rect(x - 3, 3, x + 3, 12, 'K').rect(x - 2, 4, x + 2, 11, 'w')
        for y in (5, 8):
            c.h_line(x - 4, x + 4, y, 'K')
        disc(c, x, 2, 3, 2, 'y')
    c.box(31, 21, 42, 30, 'K', '*').v_line(36, 23, 28, 'r').dot(37, 23, 'r').h_line(33, 40, 28, 'G')
    return c.box(31, 34, 35, 39, 'K', 'r').box(38, 34, 42, 39, 'K', 'n')


def bolt_floor():
    """the badge of the gym painted on its floor, seven wide and five high; GEAR"""
    c, m = Canvas(112, 80, GEAR), 55.5
    ring = lambda a, b: (lambda x, y: ellipse(m, 39.5, 54 - a, 38 - a * .7)(x, y) and not ellipse(m, 39.5, 54 - b, 38 - b * .7)(x, y))
    c.fill(ring(0, 4), '*').fill(ring(6, 8), 'g')
    out = [(62, 8), (34, 43), (52, 43), (44, 72), (78, 32), (58, 32)]
    def within(x, y):
        s = False
        for (a, b), (d, e) in zip(out, out[1:] + out[:1]):
            if (b > y) != (e > y) and x < (d - a) * (y - b) / (e - b) + a:
                s = not s
        return s
    c.fill(lambda x, y: any(within(x + a, y + b) for a in (-1, 0, 1) for b in (-1, 0, 1)), 'Y').fill(within, 'y')
    return c


def make(general):
    del general
    r = i.Rooms('gTileset_AlolaKantoGym', {**LOOKS, 'fit': WOOD['fit']})
    r.look('gym', 'gym', 'W', '.', gym_top, gym_low, gym_floor, names=('plates of iron, a yellow line', 'worn squares'))
    r.drawn('waste bin', bin_(), 'gear', FREE, ['gym'], over=(0,), solid=[[0], [1]]), r.drawn('waste bin, open', bin_(True), 'gear', FREE, ['gym'], over=(0,), solid=[[0], [1]])
    r.drawn('door with two locks', locks(), 'gear', FREE3, ['gym'], solid=[[0] * 5, [1] * 5, [1] * 5], over=(0,))
    r.drawn('door with two locks, open', locks(True), 'gear', FREE3, ['gym'], solid=[[0] * 5, [1, 1, 0, 1, 1], [1, 1, 0, 1, 1]], over=(0,))
    r.drawn('machine of the gym', motor(), 'gear', AGAINST, ['gym']), r.drawn('bolt on the floor', bolt_floor(), 'gear', ('open',) * 5, ['gym'], solid=[[0] * 7] * 5, shade=False)
    r.partition('I', 'gym')
    r.mat('fit', 'gym'), r.plants(['gym'])
    return r.s, ('One look: W . plates of iron with a yellow line, worn squares; I partition. "waste bin" and "waste bin, open" 1x2 (upper half walked behind). "door with two locks" 5x3 stands in a wall that crosses the room '
                 '(leave five open tiles in the W row and put it so that its last two rows lie in that wall); "door with two locks, open" has its way in the middle column, the upper row is over the player. '
                 '"machine of the gym" 3x3 only at the back wall, "bolt on the floor" 7x5 is walked on. "mat" needs a name.')
