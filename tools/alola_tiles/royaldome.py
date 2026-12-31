"""AlolaRoyaldome: the Battle Royal Dome. The hall with its red carpet between four fighters of gold with their fists up, and the
ring with four corners in four colours under lamps the size of cars.
"""
import math

import greatkit as g
import gymkit as k

COLOURS = {
    'gold': 'K 281c34 a fff8d8 b f8dc80 c e4a840 d a87030 e 684028 f 3c3458 g 4c4470 h 645c90 i 8880b4 r e84c4c s b43040 t 78203c w ffffff p 90d8f8',
    'ring': 'K 281c34 a ffffff b e8e8f0 c c8ccdc d 9498b4 e 5c6084 r e84c4c R a02c40 u 4c94ec U 2c5cac g 54c468 G 2c804c y f8dc58 Y c48c30 f 3c3458',
}


def crowd(x, y, who=0):
    """people on their benches, seen from the front: hair, a face, shoulders; no two neighbours in the same colours"""
    people = ((('t', 'b', 'r'), ('K', 'c', 'i'), ('e', 'b', 'g'), ('d', 'b', 's')), (('K', 'b', 'p'), ('e', 'b', 'h'), ('t', 'c', 's'), ('e', 'b', 'r')),
              (('e', 'c', 'h'), ('d', 'b', 'r'), ('K', 'b', 'w'), ('t', 'b', 'i')))[who]
    for n, (cx, top) in enumerate(((3.5, 0), (11.5, 0), (4.5, 8), (12.5, 8))):  # whole people in every tile, so any two tiles fit
        hair, skin, coat = people[n]
        dx, dy = abs(x + .5 - cx), y - top
        if dy == 0 and dx < 2 or dy == 1 and dx < 3 or dy in (2, 3) and 2 < dx < 3:
            return hair
        if dy in (2, 3) and dx < 2 or dy == 4 and dx < 2:
            return 'e' if dy == 3 and 1 < dx and skin == 'c' else skin
        if dy in (5, 6) and dx < 3 or dy == 6 and dx < 4:
            return coat
    return 'K' if y % 8 == 7 else 'f'


def stand(x, y, d, side, near):
    """the crowd behind a golden rail; in the south the rail stands before them, one sees its bars"""
    if d < 5:
        return 'KbcdK'[d]
    if not near & 4 and y > 3:
        return 'K' if y == 4 else 'c' if y == 5 else 'd' if y == 6 else 'c' if x % 4 == 1 else 'K'
    return crowd(x, y)


def fighter(s):
    """three wide, five high: a fighter of gold on a block, one fist up"""
    l = s.layer(3, 5, 'gold')
    c = l.canvas
    g.block(c, 4, 58, 43, 78, 'ih', 'hgf', 14), c.rect(10, 68, 37, 74, 'K').rect(11, 69, 36, 73, 's').h_line(14, 33, 71, 'b')
    parts = (((14, 58), (17, 43), (24, 43), (22, 61)), ((33, 58), (30, 43), (23, 43), (25, 61)),      # legs
             ((12, 27), (35, 27), (31, 46), (16, 46)),                                               # chest
             ((11, 26), (6, 34), (10, 42), (16, 39), (15, 28)),                                      # left arm on the hip
             ((32, 26), (38, 24), (39, 11), (33, 11), (31, 22)))                                     # right arm up
    for grow, col in ((1, 'K'), (0, 'c')):
        for p in parts:
            cx, cy = sum(a for a, _ in p) / len(p), sum(b for _, b in p) / len(p)
            f = 1.16 if grow else 1
            k.polygon(c, [(cx + (a - cx) * f, cy + (b - cy) * f) for a, b in p], col)
        g.oval(c, 23.5, 18, 6.6 + grow, 7.4 + grow, col), g.oval(c, 36, 7, 5.6 + grow, 5.4 + grow, col), g.oval(c, 13, 41, 3.4 + grow, 3.4 + grow, col)
    g.oval(c, 22, 16, 4, 5, 'b'), g.oval(c, 34.6, 5.6, 3, 3, 'b'), c.rect(21, 13, 22, 14, 'a').dot(34, 4, 'a')
    c.h_line(33, 39, 8, 'd').v_line(36, 9, 11, 'd')
    k.polygon(c, [(14, 28), (22, 28), (21, 36), (15, 35)], 'b'), k.polygon(c, [(25, 28), (33, 28), (32, 35), (26, 36)], 'b'), c.v_line(23, 28, 42, 'd').h_line(18, 29, 38, 'd').h_line(18, 29, 41, 'd')
    c.rect(17, 43, 30, 46, 'K').rect(18, 44, 29, 45, 'r').rect(22, 43, 25, 46, 'a')                    # his belt
    c.h_line(19, 28, 17, 'K').h_line(20, 21, 18, 'a').h_line(26, 27, 18, 'a').h_line(21, 26, 22, 'd')    # the mask
    k.polygon(c, [(23.5, 9), (26, 14), (23.5, 16), (21, 14)], 'r')
    c.v_line(17, 48, 57, 'b').v_line(27, 48, 57, 'b').v_line(33, 13, 22, 'b')
    s.thing_on('fighter of gold', l, ['floor'] * 5, [''], solid=[[0] * 3, [0] * 3, [0] * 3, [1] * 3, [1] * 3], over=3)


def ring(s):
    """twelve wide, ten high"""
    l = s.layer(12, 10, 'ring')
    c = l.canvas
    c.box(5, 27, 186, 148, 'K', 'e').rect(6, 28, 185, 127, 'c').rect(10, 32, 181, 123, 'b').h_line(6, 185, 28, 'a').h_line(6, 185, 128, 'K')
    c.rect(6, 129, 185, 147, 'U').h_line(6, 185, 129, 'u').h_line(6, 185, 147, 'f')
    for x in range(14, 184, 12):
        c.v_line(x, 131, 146, 'f')
    for rx, ry, col in ((41, 33, 'd'), (39.6, 31.6, 'b'), (36, 28, 'd'), (35, 27, 'b')):               # what one fights on
        g.oval(c, 95.5, 77.5, rx, ry, col)
    k.line(c, 13, 35, 64, 60, .8, 'd'), k.line(c, 13, 121, 64, 95, .8, 'd')
    k.even(c)
    c.fill(lambda x, y: math.hypot(x - 95.5, (y - 77.5) * 1.25) < 24, lambda x, y: 'a' if abs(x - 95.5) < 1.4 or abs(y - 77.5) < 1.4 else ('u' if x > 95 else 'r') if y < 77 else ('y' if x > 95 else 'g'))
    for n, (y0, col, dark) in enumerate(((6, 'r', 'R'), (13, 'a', 'd'), (20, 'u', 'U'))):              # the ropes
        for y in (y0 + 6, y0 + 104):
            c.rect(14, y - 1, 177, y + 2, 'K').h_line(14, 177, y, col).h_line(14, 177, y + 1, dark)
        for x in (3 + n * 3, 188 - n * 3):
            c.rect(x - 1, 20 + n * 2, x + 1, 122 - 0, 'K').v_line(x, 20 + n * 2, 122, col)
    c.fill(lambda x, y: 80 <= x <= 111 and 108 <= y <= 127, lambda x, y: 'b' if y < 124 else 'c')       # one gets in here
    for x in (78, 112):
        c.box(x - 1, 106, x + 2, 128, 'K', 'd').v_line(x, 107, 127, 'a')
    c.box(80, 128, 111, 159, 'K', 'd')
    for y in (129, 139, 149):
        c.rect(81, y, 110, y + 5, 'b').h_line(81, 110, y, 'a').rect(81, y + 6, 110, y + 8, 'e').h_line(81, 110, y + 9, 'K')
    for x, y, lit, dark in ((2, 2, 'r', 'R'), (174, 2, 'u', 'U'), (2, 98, 'g', 'G'), (174, 98, 'y', 'Y')):     # its four corners
        k.tube(c, x + 3, x + 12, y + 8, y + 36, 'abcde', 'K')
        c.box(x, y + 5, x + 15, y + 26, 'K', lit).rect(x + 11, y + 6, x + 14, y + 25, dark).v_line(x + 2, y + 7, y + 24, 'a').h_line(x + 1, x + 14, y + 12, dark).h_line(x + 1, x + 14, y + 19, dark)
        g.oval(c, x + 7.5, y + 4, 6, 4, 'K'), g.oval(c, x + 7.5, y + 3.6, 5, 3, 'a')
    solid = [[1] * 12, [1] * 12] + [[1] + [0] * 10 + [1]] * 5 + [[1] * 5 + [0, 0] + [1] * 5] * 2 + [[0] * 5 + [0, 0] + [0] * 5]
    solid[7] = [1] * 5 + [0, 0] + [1] * 5
    s.thing_on('ring with four corners', l, ['floor'] * 10, [''], solid=solid, over=1, note='12 x 10; one climbs in at the south, tiles 5 and 6')


def lamp(s):
    """five wide, four high: a lamp as big as a car"""
    l = s.layer(5, 4, 'gold')
    c = l.canvas
    for x in (16, 60):
        c.box(x, 0, x + 3, 12, 'K', 'i')
    g.box(c, 2, 8, 77, 58, 'ihf')
    for y in (15, 23, 31, 39, 47):
        c.h_line(4, 9, y, 'K').h_line(70, 75, y, 'K')
    for r, col in ((25, 'K'), (24, 'c'), (22.6, 'd'), (21, 'K'), (20, 'b'), (16, 'a'), (11, 'w')):
        g.oval(c, 39.5, 33, r, r, col)
    for a in range(0, 180, 30):                                                # the glass is ribbed
        u = math.radians(a)
        k.line(c, 39.5 - math.cos(u) * 19, 33 - math.sin(u) * 19, 39.5 + math.cos(u) * 19, 33 + math.sin(u) * 19, .3, 'c')
    g.oval(c, 39.5, 33, 9, 9, 'w')
    g.box(c, 24, 55, 55, 62, 'bcd')
    k.even(c)
    s.thing_on('lamp as big as a car', l, ['top', 'mid', 'low', 'floor^'], [''], solid=[[1] * 5] * 3 + [[0] * 5], over=4, note='5 x 4, hangs before the wall; its lowest row is walked under')


def make(general):
    s = g.Great('Royaldome', COLOURS)
    s.mass('gold', 'KdbcdgffK')
    low = g.panels('i', 'h', 'f', 'g', 'f', 'K', band='KbcK', cap='KbcdK')

    def lower(x, y):
        return low[2](x, y) if y < 5 else 'KrssstttKcdK'[y - 4] if y < 16 else 'K'
    s.wall('gold', (low[0], low[1], lower), name='wall with a red foot, 3 rows')
    s.floor('gold', g.plates('h', 'g', 'f'), {'h': 'f', 'g': 'f', 'f': 'K'}, name='dark polished plates', joins='ru')
    s.look('')
    s.area('r', 'red carpet, 2 wide or more', 'gold', g.carpet('K', 'b', 's', 'r', 'c'), key='carpet')
    s.area('u', 'stands full of people, 2 wide or more', 'gold', stand, solid=True, joins='X', key='stand')
    s.strew('u', 'gold', [lambda x, y: crowd(x, y, 1), lambda x, y: crowd(x, y, 2)], 1)
    fighter(s), lamp(s), ring(s)

    l = s.layer(7, 4, 'gold')                                                  # the desk under four fists
    c = l.canvas
    g.block(c, 2, 26, 109, 62, 'bc', 'rst', 24), c.h_line(3, 108, 44, 'b')
    for n, x in enumerate((16, 41, 66, 91)):
        c.box(x - 2, 47, x + 7, 57, 'K', 'cpib'[n]).h_line(x - 1, x + 6, 50, 'K').h_line(x - 1, x + 6, 53, 'K').v_line(x + 2, 47, 50, 'K')
    g.box(c, 14, 16, 32, 32, 'ihf'), c.box(17, 19, 29, 28, 'K', 'p').h_line(18, 28, 20, 'w'), c.box(80, 26, 96, 33, 'K', 'w').h_line(83, 93, 29, 'i')
    s.thing_on('desk of the dome', l, ['floor'] * 4, [''], solid=[[0] * 7, [1] * 7, [1] * 7, [1] * 7], over=1, note='7 x 4; the one who serves stands in its first row')
    l = s.layer(5, 2, 'gold')                                                  # four faces on one board
    c = l.canvas
    g.box(c, 1, 2, 78, 30, 'bcd'), c.box(5, 6, 74, 26, 'K', 'f')
    for n, x in enumerate((13, 30, 47, 64)):
        col = 'rpbi'[n]
        g.oval(c, x + .5, 16, 6.4, 8, col), c.h_line(x - 4, x + 5, 14, 'K').rect(x - 3, 15, x - 2, 16, 'w').rect(x + 3, 15, x + 4, 16, 'w').h_line(x - 1, x + 2, 21, 'K')
    s.thing_on('board of the four', l, ['mid', 'low'], [''], note='5 x 2, on the wall\'s two lower rows')
    l = s.layer(3, 2, 'gold')
    c = l.canvas
    g.block(c, 2, 8, 45, 28, 'rs', 'sst', 8), c.h_line(3, 44, 14, 't').box(4, 27, 8, 31, 'K', 'd').box(39, 27, 43, 31, 'K', 'd')
    s.thing_on('bench', l, ['floor'] * 2, [''], solid=[[0] * 3, [1] * 3], over=1)
    l = s.layer(1, 3, 'gold')                                                  # a post with a red rope to the right
    c = l.canvas
    k.tube(c, 5, 10, 14, 42, 'abcd', 'K'), k.ball(c, 7.5, 11, 4.6, 'wabc', 'K'), g.oval(c, 7.5, 43, 6.6, 3.6, 'K'), g.oval(c, 7.5, 42.6, 5.6, 2.6, 'c')
    s.thing_on('gold post', l, ['floor'] * 3, [''], solid=[[0], [0], [1]], over=2)
    g.fittings(s, 'gold', 'bcd', 'rst', 'abcdK', 'f', looks=[''], far='fegh', which=('door', 'door, shut', 'stairs down'))
    return s, ('The Battle Royal Dome. M the wall from above, W its face (3 rows), . dark plates, r red carpet with a gold line (2 wide or more), u stands full of people (solid). The way out is `mat`.')
