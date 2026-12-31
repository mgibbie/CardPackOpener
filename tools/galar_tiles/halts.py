"""GalarHalts: ARMOR STATION, the small station of the Isle: a round white hall with a window on the sea, a palm in a ring of coral stone, a
long rack of island clothes, and one platform with a train that ends at a buffer stop. GalarSnowhalt takes the train and the platform."""
import math

from galar_inside import WAY, dark, ellipse, hall, line, oval, polygon

WHITE = 'K 4a5a78 * ffffff a eef3f6 b d6e2ea c b2c4d4 d 8a9eb8 e efe4d0 f dccdb4 g c4b092 r f29a84 R cc6460 s a6dcf4 S 58acdc t 5cb498 k 000000'
THINGS = 'K 3c3450 * ffffff w e2e6ec v a8b0c2 r e8605c R a43a4c y f8d45c Y d89a3c b 5ca4e4 B 3a68ac g 6cc070 G 3e7e54 l dcaa74 m b07a4a d 744a34'
TRAIN = 'K 303850 * ffffff w e6eaec v bcc6d0 u 8a94a8 g 3e9684 G 2a645e h 72c4a8 y f2cc64 Y c49044 s bce6f4 S 78b4d6 i a4a6ac j 80828e k 5a5c6e'


# ---- the white hall

def dome(x, y):
    """smooth plaster under a moulding"""
    return 'Kcb**'[y] if y < 5 else 'a'


def white_low(x, y):
    """the foot of the wall: a band of coral tiles over a ledge"""
    if y < 5:
        return 'a'
    if y < 10:
        return 'd' if y in (5, 9) else 'R' if x % 8 == 7 else 'r'
    return '*bbcdK'[y - 10]


def flags(x, y):
    """large light flags: a joint each tile, no more"""
    return 'f' if x == 15 or y == 15 else 'e'


def sea_window(s):
    """nine wide: one curved pane over the beach"""
    c = s.paper(9, 3, 'white')

    def inside(x, y, r):
        return abs(x - 71.5) <= 67 - r and 7 + r + 5 * (abs(x - 71.5) / 67) ** 2 <= y <= 37 - r
    c.fill(lambda x, y: inside(x, y, 0), 'K').fill(lambda x, y: inside(x, y, 1), 'c').fill(lambda x, y: inside(x, y, 3), 'K')

    def view(x, y):
        if any(oval(a, b, p, q)(x, y) for a, b, p, q in ((26, 14, 8, 2.4), (33, 16, 9, 2.2), (92, 13, 9, 2.2), (99, 15, 8, 2))):
            return '*'
        if y < 21:
            return 's'
        if y < 29:
            return '*' if (x * 3 + y * 7) % 23 < 3 and y % 2 else 'S'
        return '*' if y == 29 + (x // 6) % 2 else 'e' if y < 33 else 'f'
    c.fill(lambda x, y: inside(x, y, 4), view)
    c.fill(lambda x, y: y < 21 and oval(116, 21, 11, 4.5)(x, y), 't')      # an islet
    for x, y, d in ((50, 32, 1), (126, 33, -1)):                         # two palms on the beach
        line(c, x, y, x + 4 * d, 17, 1, 'g')
        for a, b in ((-9, 2), (-7, -3), (0, -4), (7, -3), (9, 2)):
            line(c, x + 4 * d, 17, x + 4 * d + a, 17 + b, 1, 't')
    c.fill(lambda x, y: inside(x, y, 4) and (x - 71) % 27 == 14, 'd').fill(lambda x, y: inside(x, y, 4) and (x - 71) % 27 in (12, 13), '*')
    return c.box(4, 37, 139, 41, 'K', '*').h_line(5, 138, 40, 'c')


def dome_end(s):
    """the wall bends away at the left: black above its round shoulder"""
    c = s.paper(4, 3, 'white')

    def colour(x, y):
        d = y - 40 + 40 * math.sqrt(max(0, 1 - ((63.5 - x) / 63.5) ** 2))
        if d < 0:
            return 'k'
        if d < 4:
            return 'K' if d < 1.5 else 'c'
        return white_low(x, y - 32) if y >= 32 else 'b' if d < 8 else 'a'
    return c.fill(lambda x, y: True, colour)


def round_corner(s):
    """the lower left corner of the room: black outside a round white wall seen from above"""
    c = s.paper(4, 4, 'white')

    def colour(x, y):
        d = 63 - math.hypot(63.5 - x, y)
        return 'k' if d < 0 else 'K' if d < 1.6 else '*' if d < 4 else 'b' if d < 6.5 else 'd' if d < 8 else 'f' if d < 11 else flags(x % 16, y % 16)
    return c.fill(lambda x, y: True, colour)


def ring(s):
    """eight wide, six high: rings of coral stone in the floor"""
    c = s.paper(8, 6, 'white')

    def colour(x, y):
        d = math.hypot((x - 63.5) / 63, (y - 47.5) / 47)
        for r, k in ((1, None), (.965, 'g'), (.86, 'r'), (.835, 'R'), (.80, 'g'), (.60, 'a'), (.57, 'g'), (.46, 'r'), (.43, 'R')):
            if d > r:
                return k
        return 'e'
    return c.fill(lambda x, y: colour(x, y), colour)


def palm(s):
    """a palm in a round tub with a seat about it, four wide and five high; on the ring"""
    c = s.paper(4, 5, 'things')
    ellipse(c, 31.5, 66, 23, 11, 'K')
    seat = oval(31.5, 61, 22, 10)
    c.fill(oval(31.5, 65, 22, 10), 'm').fill(seat, 'l').fill(lambda x, y: seat(x, y) and x % 8 == 3, 'm')
    c.fill(oval(31.5, 60, 13, 6), 'K').fill(oval(31.5, 57, 12, 6), 'w').fill(oval(31.5, 56, 11, 5), 'K').fill(oval(31.5, 56, 10, 4), 'd')
    for y in range(24, 58):
        x = 31 + int(2.5 * math.sin((y - 24) / 12))
        c.h_line(x - 2, x + 3, y, 'K').h_line(x - 1, x + 2, y, 'm' if y % 4 else 'd').dot(x - 1, y, 'l' if y % 4 else 'm')
    for a, b, drop in ((-10, -19, 0), (11, -19, 0), (-23, -9, 5), (23, -9, 5), (-27, 5, 10), (27, 5, 10), (-13, 11, 9), (14, 11, 9)):
        for k in range(25):
            t = k / 24
            x, y = 31 + a * t, 23 + b * t - 6 * math.sin(t * math.pi) + drop * t * t
            w = 4.2 * math.sin(min(1, .16 + t * .9) * math.pi) + 1
            for q in range(-int(w), int(w) + 1):
                f = 'G' if (k + abs(q)) % 4 == 3 or q > w * .4 else 'g'
                if abs(a) > abs(b):
                    c.dot(round(x), round(y) + q, f)
                else:
                    c.dot(round(x) + q, round(y), f)
    c.fill(lambda x, y: oval(31, 18, 12, 7)(x, y) and not c.px[y, x], 'G')
    for x, y in ((28, 25), (34, 26), (31, 28)):
        c.fill(oval(x, y, 2.6, 2.6), 'd').dot(x - 1, y - 1, 'm')
    return c.outline('K')


SHIRTS = (('r', 'R', 'y'), ('b', 'B', '*'), ('y', 'Y', 'r'), ('g', 'G', 'y'), ('w', 'v', 'b'), ('r', 'R', '*'))


def shirt(c, x, y, colours, k):
    """thirteen wide, twenty high: a loose shirt with flowers, leaves or stripes, on its hanger"""
    a, b, p = colours
    polygon(c, [(x + 3, y), (x + 10, y), (x + 14, y + 5), (x + 12, y + 9), (x + 11, y + 8), (x + 11, y + 20), (x + 2, y + 20), (x + 2, y + 8), (x + 1, y + 9), (x - 1, y + 5)], a)
    for j in range(20):
        for i in range(-1, 14):
            if c.get(x + i, y + j) == a:
                if k % 3 == 0 and (i % 5, j % 6) in ((1, 3), (2, 2), (2, 4), (3, 3), (4, 0)) or k % 3 == 1 and j % 5 == 3 or k % 3 == 2 and (i + j) % 6 == 0:
                    c.dot(x + i, y + j, p)
                if i in (10, 11) or j == 19:
                    c.dot(x + i, y + j, b)
    return c.dot(x + 5, y, 'K').dot(x + 6, y + 1, 'K').dot(x + 7, y, 'K').v_line(x + 6, y - 4, y, 'K')


def rack(s):
    """six wide, three high: a long rail of shirts, hats above, sandals below"""
    c = s.paper(6, 3, 'things')
    c.box(3, 41, 92, 44, 'K', 'm').h_line(4, 91, 42, 'l')
    for k in range(5):                                                   # sandals on the board
        for x in (10, 15):
            c.box(x + k * 16, 37, x + 4 + k * 16, 41, 'K', 'rbygR'[k])
    for x in (2, 91):
        c.box(x, 6, x + 2, 46, 'K', 'v')
    c.box(1, 7, 94, 10, 'K', 'w')
    for k in range(6):
        shirt(c, 7 + k * 14, 14, SHIRTS[k], k)
    c.outline('K')
    for x, a, b in ((14, 'y', 'r'), (44, 'l', 'b'), (74, 'y', 'g')):     # straw hats on top
        c.fill(oval(x, 6, 9, 2.6), 'K').fill(oval(x, 6, 8, 1.6), a).fill(oval(x, 3, 5, 3.4), 'K').fill(oval(x, 3, 4, 2.6), a).h_line(x - 4, x + 4, 5, b)
    return c


def mirror(s):
    c = s.paper(2, 3, 'things')
    c.fill(oval(15.5, 43, 10, 3), 'K').fill(oval(15.5, 42, 9, 2), 'm')
    c.fill(oval(15.5, 20, 12, 19.5), 'K').fill(oval(15.5, 20, 11, 18.5), 'l').fill(oval(15.5, 20, 9, 16.5), 'K').fill(oval(15.5, 20, 8, 15.5), 'w')
    return c.fill(lambda x, y: oval(15.5, 20, 8, 15.5)(x, y) and (x + y) % 40 in (24, 25, 26, 29), '*')


def surfboards(s):
    """three boards leaning on the wall, 3 x 3"""
    c = s.paper(3, 3, 'things')
    for x, a, b, p in ((8, 'y', 'Y', 'r'), (23, 'b', 'B', '*'), (38, 'r', 'R', 'y')):
        c.fill(oval(x, 24, 7, 22.5), 'K').fill(oval(x, 24, 6, 21.5), b).fill(lambda i, j: oval(x, 24, 6, 21.5)(i, j) and oval(x - 1, 23.5, 5, 21)(i, j), a)
        c.v_line(x, 5, 42, p).fill(lambda i, j: oval(x, 24, 6, 21)(i, j) and 15 <= j - (i - x) * .6 <= 19, p)
    return c


# ---- what both have

def train(s):
    """eleven wide, three high: a coach and the round nose of the engine; two open doors side by side"""
    c = s.paper(11, 3, 'train')
    end = 173

    def nose(y):                                                        # how far the engine reaches at this height
        return end if y > 28 else end - (28 - y) ** 2 * .045
    c.fill(lambda x, y: 3 <= y <= 41 and x <= nose(y), 'K')

    def colour(x, y):
        if y < 27:
            return 'wvuK'[(y - 4) // 2 if y < 8 else 3] if y < 9 else '*' if y < 10 else 'w' if y < 25 else 'v'
        return 'yYh'[y - 27] if y < 30 else 'g' if y < 37 else 'G'
    c.fill(lambda x, y: 4 <= y <= 40 and x <= nose(y) - 1, colour)
    for x in (6, 22, 38, 102, 118):                                       # windows with a light in them
        c.box(x, 11, x + 11, 23, 'K', 's').rect(x + 1, 12, x + 10, 14, 'S').v_line(x + 4, 13, 21, '*').v_line(x + 3, 15, 22, '*').h_line(x + 1, x + 10, 22, 'S')
    c.box(62, 10, 97, 45, 'K', 'y').rect(63, 11, 96, 13, 'Y').rect(63, 41, 96, 44, 'v').h_line(63, 96, 41, '*')     # the doors stand open: warm light, a step
    c.rect(63, 11, 65, 40, 'g').v_line(65, 11, 40, 'G').rect(94, 11, 96, 40, 'g').v_line(94, 11, 40, 'G').v_line(79, 14, 40, '*')
    glass = lambda x, y, r: 11 - r <= y <= 23 + r and 143 - r <= x <= nose(y) - 4 + r
    c.fill(lambda x, y: glass(x, y, 1), 'K').fill(lambda x, y: glass(x, y, 0), lambda x, y: '*' if (x + y) % 22 in (9, 10) else 'S' if y < 14 or x > nose(y) - 8 else 's').rect(150, 11, 151, 23, 'K')
    c.fill(oval(166, 31, 3.4, 3.4), 'K').fill(oval(166, 31, 2.4, 2.4), 'y').v_line(136, 9, 40, 'K')
    for x in (6, 22, 40, 104, 120, 142, 157):                            # wheels in the shade under the skirt
        c.fill(lambda i, j: j > 41 and oval(x + 5, 41, 6, 5)(i, j), 'K').fill(lambda i, j: j > 41 and oval(x + 5, 41, 4, 3)(i, j), 'u')
    return c.fill(lambda x, y: 41 < y < 46 and x < end - 6 and not c.px[y, x], 'k')


def buffer(s):
    """two wide, two high: the end of the line"""
    c = s.paper(2, 2, 'train')
    for x in (10, 24):
        c.box(x, 6, x + 4, 30, 'K', 'u').v_line(x + 1, 7, 29, 'v')
    c.box(5, 8, 31, 18, 'K', 'y').fill(lambda x, y: 6 <= x <= 30 and 9 <= y <= 17 and (x + y) % 10 < 5, 'g')
    return c.box(1, 10, 6, 16, 'K', 'v')


def track(x, y):
    """two rows as one: rails at 9 and 24, sleepers between"""
    for r in (9, 24):
        if y in (r, r + 1, r + 2):
            return '*uK'[y - r]
    return 'Y' if x % 16 in (4, 5, 6, 7) and 5 <= y <= 29 else 'K' if x % 16 == 8 and 6 <= y <= 30 else 'jijkjijj'[(x * 3 + y * 5 + x * y % 3) % 8]


def bench(s):
    c = s.paper(3, 2, 'things')
    for x in (3, 41):
        c.box(x, 20, x + 3, 30, 'K', 'd')
    c.box(1, 3, 46, 13, 'K', 'l').h_line(2, 45, 8, 'm').h_line(2, 45, 4, 'y').h_line(2, 45, 12, 'm')
    return c.box(0, 14, 47, 22, 'K', 'l').h_line(1, 46, 15, 'y').h_line(1, 46, 18, 'm').h_line(1, 46, 21, 'd')


def bags(s):
    c = s.paper(2, 2, 'things')
    c.box(2, 12, 19, 29, 'K', 'r').h_line(3, 18, 13, 'R').rect(3, 26, 18, 28, 'R').v_line(6, 13, 28, 'y').v_line(15, 13, 28, 'y').box(8, 8, 13, 12, 'K')
    return c.box(16, 18, 30, 30, 'K', 'b').h_line(17, 29, 19, '*').rect(17, 28, 29, 29, 'B').box(20, 15, 26, 18, 'K')


def poster(s, sea):
    """an island under the sun, or a mountain: 2 x 2 on the wall"""
    c = s.paper(2, 2, 'things')
    c.box(2, 1, 29, 29, 'K', 'l').box(4, 3, 27, 27, 'K', 'b' if sea else 'w')
    if sea:
        return c.rect(5, 18, 26, 26, 'B').fill(oval(20, 9, 3.4, 3.4), 'y').fill(oval(12, 20, 7, 4), 'g').rect(10, 9, 12, 18, 'w').rect(9, 8, 13, 9, 'r').h_line(6, 25, 25, 'y')
    polygon(c, [(5, 27), (12, 8), (18, 18), (21, 13), (27, 27)], 'v').fill(lambda x, y: c.get(x, y) == 'v' and y < 14, '*')
    return c.rect(5, 4, 26, 6, 'b').rect(14, 22, 18, 25, 'r')


def coping(top, mid, low, back):
    """the edge of a platform: a stone, a line of colour, then the floor"""
    return lambda x, y: 'K' if y == 0 else top if y < 3 else mid if y < 6 else low if y in (8, 9) else back(x, y)


def platform(s, look, letter, floor, edge):
    """what both halts have: the railway, the platform's edge, the train, the buffer stop, a bench, bags. Call it after wall and floor"""
    far, near = s.square('train', track), s.square('train', lambda x, y: track(x, y + 16))
    s.letters['x'] = {'name': 'the railway, exactly 2 rows', 'solid': True, 'edges': True, 'blob': [far] * 3 + [near] * 6, 'thin': {'h': [near] * 3, 'v': [far, near, near], 'one': near}}
    s.letters[letter] = {'name': "the platform's edge, 1 row, right under the railway", 'fill': [edge], 'joins': floor}
    s.under[look, 'far rail'], s.under[look, 'near rail'] = s.words(far), s.words(near)
    s.put('train', train(s), [look], rows=['low', 'far rail', 'near rail'], shadow=False, way={(4, 2): WAY, (5, 2): WAY}, doors=[[4, 2], [5, 2]],
          note='its first row on the last of the wall, its last on the second row of the railway; the two doors are walked into from the platform')
    s.put('end of the line', buffer(s), [look], rows=['far rail', 'near rail'], shadow=False)
    s.put('bench', bench(s), [look])
    s.put('bags', bags(s), [look])


def make(general):
    del general
    s = hall('Halts', {'white': WHITE, 'things': THINGS, 'train': TRAIN})
    s.wall('white', 'W', 'white plaster over coral tiles', 'white', dome, lambda x, y: 'a', white_low)
    s.floor('white', 'w', 'light flags', 'white', flags, dark('ef fg'), 'e')
    platform(s, 'white', 'e', 'w', s.square('white', coping('*', 'c', 'R', flags)))
    s.mat('things', 'K', 'l', 'R', 'r', 'white', wide=(2,))
    stair = [[1, 0, 0, 0], [1, 0, 0, 0], [1, 1, 0, 0], [1, 1, 1, 1]]
    for side in ('left', 'right'):
        a, b = dome_end(s), round_corner(s)
        if side == 'right':
            a.px, b.px = a.px[:, ::-1].copy(), b.px[:, ::-1].copy()
        s.put('round end of the wall, ' + side, a, ['white'], wall=3)
        s.put('round corner, ' + side, b, ['white'], solid=stair if side == 'left' else [q[::-1] for q in stair])
    p = s.paper(8, 6, 'things')
    p.paste(palm(s), 32, 4)
    s.put('poster of an island', poster(s, True), ['white'], rows=['mid', 'low'])
    s.put('wide window', sea_window(s), ['white'], wall=3)
    s.put('ring with a palm', [ring(s), p], ['white'], solid=[[0] * 8] * 2 + [[0, 0, 1, 1, 1, 1, 0, 0]] * 3 + [[0] * 8], note='the ring is walked on; the tub stands in its middle')
    s.put('rack of island clothes', rack(s), ['white'], over=1)
    s.put('mirror', mirror(s), ['white'], over=1)
    s.put('surfboards', surfboards(s), ['white'], rows=['mid', 'low', 'floor'])
    return s, NOTE


NOTE = ('A room with one platform. The first three rows are wall W; a part of the room has the railway x under it, two rows from the left edge, then one row '
        'of platform edge e, then the floor w. train 11x3 from the last wall row; "end of the line" at the end of x. The corners make the hall round.')
