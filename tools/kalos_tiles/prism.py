"""KalosPrism: PRISM TOWER from the inside. The hall with the lift, the quiz floors under their great screen, CLEMONT's workshop at the top."""
import math

import gymkit as k
from grounds import E, N, S, W, depth, letter
from gymrink import track

PALETTES = {
    'hall': 'K 202840 a f0f4ff b c8d0e8 c 98a4c8 d 6474a0 e 445078 E 343c60 y fff0a0 Y f0b838 o a87028 f c0c8dc F b4bcd4 g 98a2c0 G 7680a4 w 70d0f0',
    'screen': 'K 182038 a e8f0ff b b0bcd8 c 7484b0 d 485480 s 204880 S 3070b0 t 50a8e0 u 98e0f8 q 141c3c Q 24305c y f8e080 Y d8a030 r f07070 g 60d890',
    'city': 'K 202840 a f0f4ff b c0cce4 c 7c8cb4 d 505c88 p 6880c8 P 98a0dc r e0b0d0 R f8d0b8 n 44508c N 343c70 y fff0a0 Y f0b060 t 80b8e8 T 4878b8',
    'gear': 'K 282840 a f8f8f8 b c8d0e0 c 909cb8 d 5c6888 y f8e070 Y d8a030 r e87060 R a84050 t 80e0f0 T 3890b8 w d8a878 e a87848 o 704838 g 68b878',
}


def plates(x, y):
    """floor of steel plates, two tones, a rivet in the corner"""
    if x == 15 or y == 15:
        return 'g'
    if x == 0 or y == 0:
        return 'f'
    return 'g' if (x, y) in ((2, 2), (13, 2), (2, 13), (13, 13)) else 'F'


def lattice(x, y):
    """crossed girders with the dark behind them; repeats every 16"""
    a, b = (x + y) % 16, (x - y) % 16
    if a in (0, 1, 2, 3):
        return 'KbcK'[a] if a in (0, 3) else 'b' if a == 1 else 'c'
    if b in (0, 1, 2, 3):
        return 'K' if b in (0, 3) else 'c' if b == 1 else 'd'
    return 'E'


def lamp_row(x, y):
    """the top of the wall: a girder with yellow bulbs"""
    if y == 0 or y == 9:
        return 'K'
    if y < 9:
        r = math.hypot(x % 8 - 3.5, y - 5)
        return 'y' if r < 1.7 else 'Y' if r < 2.4 else 'o' if r < 3 else 'b' if y == 1 else 'd' if y > 7 else 'c'
    return lattice(x, y)


def foot(x, y):
    if y < 5:
        return lattice(x, y)
    return {5: 'K', 6: 'a', 7: 'b', 8: 'c', 9: 'c', 10: 'K', 11: 'Y', 12: 'Y', 13: 'o', 14: 'K', 15: 'K'}[y] if x % 8 != 7 or y != 8 else 'd'


def glow(x, y, near):
    """a line of light let into the floor"""
    on = 99
    for bit, u, v in ((N, x, y - 7.5), (S, x, 7.5 - y), (W, y, x - 7.5), (E, y, 7.5 - x)):
        if near & bit and v <= .5:
            on = min(on, abs(u - 7.5))
    if near in (0,) or math.hypot(x - 7.5, y - 7.5) < 3 and bin(near & 15).count('1') != 2:
        on = min(on, math.hypot(x - 7.5, y - 7.5) * .7)
    return 'y' if on < 1.2 else 'Y' if on < 2.2 else 'd' if on < 3.2 else plates(x, y)


def make(general):
    s = k.Hall('Prism', PALETTES)
    s.mass('hall', 'KccbabcdeEK')
    s.wall('hall', (lamp_row, lattice, foot))
    s.floor('hall', plates, {'f': 'g', 'F': 'g', 'g': 'G'}, name='floor of steel plates', joins='lg', deep=(8, 6))
    s.letters['l'] = track(s, 'line of yellow light in the floor, walked on', 'hall', glow)

    def pane(x, y, near):
        d, _ = depth(x, y, near)
        if d < 5:
            return 'KabcK'[d]
        if y == 15 or x == 15:
            return 'c'
        if (x, y) in ((6, 3), (7, 3), (3, 6), (3, 7), (11, 10), (12, 10)):
            return 'y'
        if (x, y) in ((8, 7), (4, 12)):
            return 'Y'
        return 'T' if 6 <= (x + y) % 32 <= 8 else 'n' if (x // 4 + y // 3) % 3 == 0 else 'N'
    s.letters['g'] = letter(s, 'glass in the floor, the city far below; walked on, 2 wide or more', 'city', s.pal['city'][0], pane, ground=None)
    quiz(s)
    lifts(s)
    top(s)
    return s, ('PRISM TOWER. M the wall from above, W its face of crossed girders (2 rows or more: the row of bulbs on top, the yellow skirting at the foot), . the floor of plates, l a line of light in it (walked on), '
               'g glass in the floor. The quiz floors want a wall of 6 rows: the great screen in rows 1 to 3 and the doors in rows 4 to 6.')


SHAPES = ('eared', 'winged', 'finned', 'leafy')


def shape(c, which):
    """the dark shape one has to name; the left half only"""
    m = 55.5

    def body(a):
        g = 0 if a == 'q' else -1.4
        if which == 'eared':                              # long ears, round cheeks, a crouching body
            k.polygon(c, [(52, 14), (45 - g, 13), (38 - g, 10), (32 - g * 2, 7), (42, 7 - g), (51, 9)], a)
            k.ellipse(c, m, 17, 10 + g, 7 + g, a), k.ellipse(c, m, 31, 13 + g, 9.6 + g, a), k.ellipse(c, m, 24, 7, 6, a), k.ellipse(c, 44, 38, 5 + g, 2.6 + g, a)
        elif which == 'winged':                           # spread wings, a crest, a forked tail
            k.ellipse(c, m, 22, 6 + g, 11 + g, a), k.ellipse(c, m, 12, 5 + g, 5 + g, a), k.polygon(c, [(50, 5 - g), (56, 8), (52, 12)], a)
            k.polygon(c, [(54, 16), (40, 10 - g), (24 - g * 2, 8 - g), (28, 16), (27, 21), (34, 22), (34, 27), (41, 26), (43, 31 + g), (54, 27)], a)
            k.polygon(c, [(56, 28), (46 - g, 40 + g), (52, 39 + g), (56, 36)], a)
        elif which == 'finned':                           # broad head fins, a finned tail
            k.ellipse(c, m, 16, 9 + g, 8 + g, a), k.ellipse(c, m, 29, 7 + g, 9 + g, a), k.polygon(c, [(50, 11), (36 - g * 2, 6 - g), (41, 14), (34 - g * 2, 17), (41, 20), (38 - g * 2, 26 + g), (50, 21)], a)
            k.polygon(c, [(56, 33), (42 - g * 2, 36), (39 - g * 2, 41 + g), (50, 40), (56, 38)], a), k.polygon(c, [(56, 4 - g), (53, 10), (56, 10)], a)
        else:                                             # a bulb with a leaf crown and stub feet
            k.ellipse(c, m, 29, 14 + g, 11 + g, a), k.ellipse(c, 47, 39, 5 + g, 2.8 + g, a)
            k.polygon(c, [(56, 21), (43, 19), (33 - g * 2, 11), (34 - g, 6 - g), (46, 9), (56, 18)], a), k.ellipse(c, m, 11, 4 + g, 8 + g, a)
    body('q')


def quiz(s):
    def screen(which):
        l = s.layer(7, 3, 'screen')
        c = l.canvas
        c.box(1, 0, 110, 46, 'K', 'b').h_line(2, 109, 1, 'a').v_line(2, 1, 45, 'a').h_line(2, 109, 45, 'd').box(6, 3, 105, 42, 'K', 'q')
        if which:
            c.rect(7, 4, 104, 41, 's')
            c.fill(lambda x, y: 7 <= x <= 104 and 4 <= y <= 41, lambda x, y: 'sStu'[sum(math.hypot(x - 55.5, (y - 24) / .72) < r for r in (46, 34, 23))])
            shape(c, which)
        k.even(c)
        s.put('great screen, ' + ('%s shape' % which if which else 'dark'), l, ('top', 'mid', 'mid'), note='7 x 3, in the first three rows of the wall' + ('' if which else '; before the question'))
    for which in SHAPES:
        screen(which)
    screen(None)
    for i, (name, a) in enumerate((('one', 'r'), ('two', 'y'), ('three', 'g'))):
        for opened in (0, 1):
            l = s.layer(3, 3, 'screen')
            c = l.canvas
            c.box(1, 2, 46, 47, 'K', 'c').h_line(2, 45, 3, 'a').v_line(2, 3, 46, 'a').v_line(45, 4, 46, 'd')
            c.box(11, 3, 36, 14, 'K', 'Q')                # the sign: one, two or three lamps
            for x in ((23.5,), (18.5, 28.5), (16.5, 23.5, 30.5))[i]:
                k.ellipse(c, x, 8.5, 2.8, 2.8, a), c.dot(int(x), 7, 'a')
            c.box(6, 16, 41, 47, 'K', 'q')
            if not opened:
                for x0, x1 in ((7, 23), (24, 40)):
                    c.rect(x0, 17, x1, 47, 'b').v_line(x0, 17, 47, 'a').v_line(x1, 17, 47, 'c')
                c.v_line(23, 17, 47, 'K').v_line(24, 17, 47, 'K')
                k.ellipse(c, 23.5, 30, 9, 9, 'K'), k.ellipse(c, 23.5, 30, 7.8, 7.8, a), k.ellipse(c, 23.5, 30, 4.6, 4.6, 'K'), k.ellipse(c, 23.5, 30, 3.4, 3.4, 'a')
                c.rect(7, 43, 40, 47, 'd').h_line(7, 40, 43, 'K')
            else:
                c.rect(9, 38, 38, 47, 'Q').rect(12, 42, 35, 47, 'd')
                c.rect(7, 17, 9, 47, 'b').rect(38, 17, 40, 47, 'c')
            s.put('quiz door %s%s' % (name, ', open' if opened else ''), l, ('mid', 'mid', 'low'), [[1] * 3, [1] * 3, [1, 0, 1]] if opened else None,
                  note='3 x 3, its foot on the wall\'s last row' + ('; one can stand in it' if opened else ''))


def lifts(s):
    l = s.layer(3, 3, 'hall')                             # the lift in the hall
    c = l.canvas
    c.box(0, 0, 47, 47, 'K', 'c').h_line(1, 46, 1, 'a').v_line(1, 1, 46, 'a').v_line(46, 2, 46, 'e')
    c.box(5, 3, 42, 11, 'K', 'E')
    k.polygon(c, [(24, 4), (31, 10), (17, 10)], 'y')
    c.box(5, 14, 42, 47, 'K', 'b')
    for x in range(6, 24, 6):
        c.v_line(x, 15, 47, 'a').v_line(x + 4, 15, 47, 'c')
    c.rect(6, 34, 41, 36, 'Y').h_line(6, 41, 37, 'o').rect(9, 18, 19, 30, 'K').rect(10, 19, 18, 29, 'w').h_line(10, 18, 19, 'a')
    k.even(c)
    c.v_line(23, 14, 47, 'K').v_line(24, 14, 47, 'K')
    s.put('lift door', l, ('top', 'mid', 'low'), [[1] * 3, [1] * 3, [1, 0, 1]], door=(1, 2), behaviour={(1, 2): 0x60}, note='3 x 3, in a wall of 3 rows; the player walks in below its middle')
    for name, up in (('lift that goes up', 1), ('lift that goes down', 0)):
        l = s.layer(3, 3, 'hall')
        c = l.canvas
        for r, a in ((23.6, 'K'), (22.4, 'a'), (20.4, 'c'), (18.6, 'K'), (17.6, 'Y'), (15.6, 'o'), (14.6, 'E')):
            k.ellipse(c, 23.5, 23, r, r * .92, a)
        for i in (0, 7):
            y = 21 + i if up else 25 - i
            k.polygon(c, [(23.5, y - 8), (32, y), (32, y + 4), (23.5, y - 4), (15, y + 4), (15, y)] if up else [(23.5, y + 8), (32, y), (32, y - 4), (23.5, y + 4), (15, y - 4), (15, y)], 'y')
        k.even(c)
        s.put(name, l, ('floor',) * 3, [[0] * 3] * 3, door=(1, 1), behaviour={(1, 1): 0x67}, shadow=[(8, 43, 41, 46)], note='a round platform; one leaves from its middle')
    l = s.layer(2, 2, 'gear')                             # the tower on a plan
    c = l.canvas
    c.box(1, 1, 30, 29, 'K', 'T').h_line(2, 29, 2, 't').rect(2, 28, 29, 28, 'd')
    k.polygon(c, [(15, 3), (17, 3), (19, 16), (25, 27), (21, 27), (16, 19), (11, 27), (7, 27), (13, 16)], 'a')
    for y in (8, 13, 18, 22):
        c.h_line(14 - y // 6, 17 + y // 6, y, 'y')
    s.put('plan of the tower', l, ('mid', 'low'))
    l = s.layer(1, 2, 'gear')                             # a post with a cord
    c = l.canvas
    k.ellipse(c, 7.5, 28, 5.4, 2.6, 'K'), k.ellipse(c, 7.5, 27.4, 4.2, 1.6, 'Y'), c.box(6, 12, 9, 27, 'K', 'y'), k.ball(c, 7.5, 10, 4, 'ayYY', 'K')
    s.put('brass post', l, ('floor', 'floor'), [[0], [1]], over=1, shadow=[(4, 28, 14, 31)])
    l = s.layer(3, 1, 'gear')
    k.slab(l.canvas, 1, 2, 46, 10, 'a', 'r', 'R', 'K')
    for x in (4, 40):
        l.canvas.box(x, 10, x + 3, 14, 'K', 'd')
    s.put('bench', l, ('floor',), shadow=[(3, 11, 47, 14)])
    l = s.layer(2, 3, 'gear')                             # a spot-light on a stand, for BONNIE's show
    c = l.canvas
    for x in (6, 15, 24):
        k.line(c, 15, 34, x, 45, 1, 'K')
    c.rect(14, 18, 17, 40, 'K').rect(15, 18, 15, 40, 'c')
    k.slab(c, 4, 4, 27, 20, 'b', 'c', 'd', 'K')
    k.ellipse(c, 15.5, 12, 8.4, 7.4, 'K'), k.ellipse(c, 15.5, 12, 7.2, 6.2, 'y'), k.ellipse(c, 14, 10.4, 4, 3.2, 'a')
    s.put('spot-light', l, ('floor',) * 3, [[0, 0], [1, 1], [1, 1]], over=1, shadow=[(6, 44, 27, 46)])


def tower_city(x, y):
    """rooftops and lit windows under an evening sky, seen from high above; 80 wide, 54 high"""
    far = (22, 20, 24, 19, 21, 25, 18, 23, 20, 24)[x // 8]
    mid, u = (31, 34, 29, 33, 30)[((x + 8) % 80) // 16], (x + 8) % 16
    low, v = (43, 40, 44, 41, 45)[x // 16], x % 16
    if y >= low:                                          # roofs one looks down on
        if v in (0, 15):
            return 'N'
        return 'K' if y == low + 4 else ('T' if v < 8 else 'n') if y < low + 4 else 'y' if v % 5 in (2, 3) and (y - low) % 5 in (2, 3) and (x // 5 + y // 5) % 3 else 'N'
    if y >= mid:
        return 'N' if u in (0, 15) or y == mid else 'Y' if u % 4 == 2 and (y - mid) % 4 == 3 and (x // 4 + y // 4) % 3 else 'n'
    if y >= far:
        return 'Y' if x % 8 == 3 and (y - far) % 4 == 2 else 'd'
    return 'p' if y < 8 else 'P' if y < 14 else 'r' if y < 18 else 'R'


def top(s):
    k.statue(s, 'gear', 'abcd', 'bcd', 'K')
    k.dais(s, 'gear', 'abc', 'bc', 'yYo', 'K')
    l = s.layer(5, 4, 'city')
    c = l.canvas.fill(lambda x, y: True, tower_city)
    c.rect(0, 0, 79, 3, 'c').h_line(0, 79, 0, 'K').h_line(0, 79, 1, 'a').h_line(0, 79, 4, 'K')
    c.rect(0, 54, 79, 59, 'b').h_line(0, 79, 53, 'K').h_line(0, 79, 54, 'a').h_line(0, 79, 59, 'c').rect(0, 60, 79, 63, 'd').h_line(0, 79, 60, 'K').h_line(0, 79, 63, 'K')
    for x in (0, 40):
        c.rect(x, 4, x, 53, 'b').v_line(x + 1, 4, 53, 'K')
    c.v_line(79, 4, 53, 'K').v_line(39, 4, 53, 'K')
    for x in (8, 48):                                     # a gleam on the panes
        k.polygon(c, [(x + 6, 5), (x + 10, 5), (x + 1, 23), (x - 3, 23)], 't')
    s.put('glass wall, the city below', l, ('top', 'mid', 'mid', 'low'), note='5 x 4, in a wall of 4 rows; set as many side by side as fit')
    l = s.layer(4, 2, 'gear')                             # the bench where he works
    c = l.canvas
    k.slab(c, 0, 6, 63, 29, 'a', 'w', 'e', 'K')
    c.rect(1, 7, 62, 17, 'w').h_line(1, 62, 7, 'a').h_line(1, 62, 18, 'K').h_line(1, 62, 17, 'e')
    c.rect(1, 19, 62, 28, 'o')
    for x in (4, 34):
        c.box(x, 20, x + 25, 27, 'K', 'e').h_line(x + 10, x + 15, 23, 'y')
    k.line(c, 7, 14, 17, 9, 1.8, 'K'), k.line(c, 7, 14, 17, 9, .8, 'b'), k.ellipse(c, 18, 9, 2.6, 2.4, 'K'), k.ellipse(c, 18, 9, 1.2, 1, 'w')
    k.ball(c, 30, 8, 6, 'abcd', 'K'), c.rect(27, 7, 28, 8, 'r').rect(31, 7, 32, 8, 'r')
    c.box(42, 1, 57, 13, 'K', 'd').rect(44, 3, 55, 10, 't').h_line(45, 50, 5, 'a').h_line(45, 53, 7, 'T')
    s.put('workbench', l, ('floor', 'floor'), shadow=[(3, 29, 63, 31)])
    l = s.layer(3, 3, 'gear')                             # a machine in the making
    c = l.canvas
    k.slab(c, 9, 18, 38, 41, 'a', 'b', 'c', 'K')
    c.box(14, 23, 33, 35, 'K', 'd')
    k.ellipse(c, 23.5, 29, 5, 5, 'y'), k.ellipse(c, 23.5, 29, 2, 2, 'K')
    k.ball(c, 23.5, 11, 9, 'abcc', 'K'), c.box(17, 8, 30, 13, 'K', 'T').rect(19, 10, 20, 11, 't').rect(27, 10, 28, 11, 't')
    c.v_line(23, 0, 3, 'K').v_line(24, 0, 3, 'K').rect(22, 0, 25, 1, 'r')
    for x in (3, 39):
        c.box(x, 21, x + 5, 34, 'K', 'c'), k.ball(c, x + 2.5, 37, 4, 'yYYo', 'K')
    c.box(12, 41, 19, 46, 'K', 'd').box(28, 41, 35, 46, 'K', 'd')
    k.even(c)
    s.put('machine in the making', l, ('floor',) * 3, [[0] * 3, [1] * 3, [1] * 3], over=1, shadow=[(6, 44, 45, 47)])
    l = s.layer(2, 3, 'gear')                             # a coil that crackles
    c = l.canvas
    k.slab(c, 4, 36, 27, 45, 'b', 'c', 'd', 'K')
    for y in range(15, 36, 4):
        k.ellipse(c, 15.5, y + 1, 7.6, 2.8, 'K'), k.ellipse(c, 15.5, y + .6, 6.4, 1.7, 'w'), c.h_line(11, 15, y, 'y')
    k.ball(c, 15.5, 8.5, 8, 'aytT', 'K', .84)
    k.even(c)
    for a in ([(24, 6), (27, 9), (26, 11), (30, 15)], [(7, 5), (4, 8), (5, 10), (1, 14)]):
        for (p, q), (u, v) in zip(a, a[1:]):
            k.line(c, p, q, u, v, .6, 'y')
    s.put('coil that crackles', l, ('floor',) * 3, [[0, 0], [1, 1], [1, 1]], over=1, shadow=[(6, 44, 31, 47)])
    l = s.layer(2, 1, 'gear')
    c = l.canvas
    cog(c, 9, 8, 7, 'Y'), cog(c, 22, 10, 5.4, 'b')
    s.put('cogs on the floor', l, ('floor',), shadow=[(5, 13, 28, 15)])


def cog(c, cx, cy, r, a):
    for i in range(8):
        t = math.pi * i / 4 + .2
        k.ellipse(c, cx + r * .86 * math.cos(t), cy + r * .86 * math.sin(t), r * .3 + .6, r * .3 + .6, 'K')
    k.ellipse(c, cx, cy, r * .86, r * .86, 'K')
    for i in range(8):
        t = math.pi * i / 4 + .2
        k.ellipse(c, cx + r * .82 * math.cos(t), cy + r * .82 * math.sin(t), r * .16, r * .16, a)
    k.ellipse(c, cx, cy, r * .7, r * .7, a), k.ellipse(c, cx, cy, r * .28, r * .28, 'K')
