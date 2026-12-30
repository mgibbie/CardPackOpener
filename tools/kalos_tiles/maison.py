"""KalosMaison: the BATTLE MAISON, a theatre in purple and gold. The hall with five counters, and the stage with the curtain up."""
import math

import gymkit as k
from grounds import N, W, depth, letter

PALETTES = {
    'gold': 'K 382048 y fff0a8 Y f0c850 O b87830 o 7c4830 v a088d8 u 7850b0 U 583888 a f8f4e8 b d0c0d8 r e05868 g 50b078 t 50a0d8 p f090c8 d 403048',
    'floor': 'K 382048 f f8ecd4 F ecdabc g d4bca4 G b09890 c 8058b0 C 6c4498 d 503078 l f0c850 L b88038 h dca870 H c89058 i 986038 I 683c30 j 805090',
    'scene': 'K 301c38 q e07098 w c04070 e 902c58 E 601c40 y fff0a8 Y f0c850 O b07830 s 283860 S 3c5088 z 6884b8 m f8f0d0 x 58907c n 386458 N 284850',
}


def marble(x, y):
    """cream slabs set on the corner, a small dark stone where they meet"""
    a, b = abs((x + 8) % 16 - 7.5), abs((y + 8) % 16 - 7.5)
    if a + b < 3.2:
        return 'g'
    a, b = abs(x - 7.5), abs(y - 7.5)
    return 'F' if a + b < 7.2 else 'f'


def coffer(x, y):
    """the gold ceiling where it meets the wall"""
    if y == 0:
        return 'y'
    if y < 10:
        u, v = x % 8, y - 1
        return 'O' if u == 7 or v == 8 else 'o' if 2 <= u <= 5 and v == 2 or u == 2 and 2 <= v <= 6 else 'O' if 3 <= u <= 5 and 3 <= v <= 6 else 'y' if v == 0 else 'Y'
    if y < 13:
        return {10: 'K', 11: 'Y', 12: 'O'}[y]
    return 'K' if y == 13 else damask(x, y)


def damask(x, y):
    u, v = x % 16, y % 16
    a, b = abs(u - 7.5), abs(v - 7.5)
    return 'u' if a + b < 4 and a + b > 1.5 or a < 1 and b < 6 or (a > 6 and b > 6) else 'U'


def skirt(x, y):
    if y < 6:
        return damask(x, y)
    return {6: 'K', 7: 'y', 8: 'Y', 9: 'O', 10: 'K', 11: 'o', 12: 'o', 13: 'o', 14: 'd', 15: 'K'}[y] if not (10 < y < 14 and x % 8 == 7) else 'd'


def boards(x, y):
    if y % 8 == 7:
        return 'i'
    return 'H' if y % 8 == 6 or y == 3 and 2 < x < 8 or y == 11 and 5 < x < 13 else 'h'


def make(general):
    s = k.Hall('Maison', PALETTES)
    s.mass('gold', 'KOYyYOoK')
    s.wall('gold', (coffer, damask, skirt))
    s.floor('floor', marble, {'f': 'g', 'F': 'g', 'g': 'G'}, name='floor of cream marble', joins='cb', deep=(8, 6))
    s.floor('floor', boards, {'h': 'H', 'H': 'i', 'i': 'I'}, c='b', name='boards of the stage', key='boards', joins='.e', deep=(8, 6))

    def carpet(x, y, near):
        d, _ = depth(x, y, near)
        if d < 4:
            return 'dClL'[d]
        a, b = abs(x - 7.5), abs(y - 7.5)
        return 'C' if a + b < 4 or a + b > 13 else 'c'
    s.letters['c'] = letter(s, 'purple carpet with a gold line, 2 wide or more', 'floor', s.pal['floor'][0], carpet, ground=None)

    def front(x, y):
        r = math.hypot(x % 8 - 3.5, y - 6)
        if y < 2:
            return 'yO'[y]
        if y < 7 and r < 4:
            return 'a' if r < 1.6 else 'y' if r < 2.7 else 'K'
        return {2: 'K', 3: 'o', 4: 'o', 5: 'o', 6: 'o', 7: 'K', 8: 'Y', 9: 'O', 10: 'K', 14: 'd', 15: 'K'}.get(y, 'd' if x % 8 == 7 else 'o')
    i = s.paint('gold', front)
    s.letters['e'] = {'name': 'front of the stage with its foot-lights, one row under the boards', 'solid': True, 'fill': [i]}

    def seat(x, y):
        u = min(x, 15 - x)
        top = (4, 2, 1, 1, 0, 0, 0, 0)[u]
        if y < top:
            return None
        if y == top or u == 0 and y < 14 or y == 13 or y == 15:
            return 'K'
        if y == 14:
            return 'K' if u in (0, 1, 2) else 'd'
        return 'Y' if y < top + 3 else 'O' if y == top + 3 else 'v' if x == 2 and y < 12 else 'U' if x > 12 or y > 11 else 'u'
    i = s.ground_tile([k.Layer(s.canvas(1, 1, 'gold').fill(lambda x, y: True, seat), 'gold')], 0, 'floor')
    s.letters['a'] = {'name': 'seats seen from behind, solid', 'solid': True, 'fill': [i]}
    hall(s)
    stage(s)
    return s, ('The BATTLE MAISON. M the wall from above (gold), W its face of purple cloth under the gold ceiling, 3 rows or 4, . cream marble, c purple carpet; '
               'for the stage: b the boards, e the front of the stage (one row, straight under the boards), a seats.')


def balls(c, spots, r=4.6, a='r'):
    for x, y in spots:
        k.ellipse(c, x, y, r, r, 'K'), k.ellipse(c, x, y, r - 1, r - 1, lambda dx, dy, d: a if dy < -.12 else 'K' if dy < .14 else 'a')


SIGNS = {'singles': ('r', lambda c, x, y: balls(c, [(x, y)], 6.4)),
         'doubles': ('t', lambda c, x, y: balls(c, [(x - 5, y), (x + 5, y)])),
         'triples': ('g', lambda c, x, y: balls(c, [(x, y - 5), (x - 5, y + 4), (x + 5, y + 4)])),
         'rotation': ('v', None), 'pairs of friends': ('p', None)}


def wheel(c, x, y):
    k.ellipse(c, x, y, 9.4, 9.4, 'K'), k.ellipse(c, x, y, 8.4, 8.4, 'Y'), k.ellipse(c, x, y, 6.4, 6.4, 'K'), k.ellipse(c, x, y, 5.6, 5.6, 'b')
    for u in (-1, 1):                                     # two arrow heads, it turns
        k.polygon(c, [(x + u * 12, y - u * 1), (x + u * 3, y - u * 1), (x + u * 7.5, y + u * 6)], 'K'), k.polygon(c, [(x + u * 10, y), (x + u * 5, y), (x + u * 7.5, y + u * 4)], 'y')
    balls(c, [(x, y)], 4)


def heart(c, x, y, r, a):
    for g, f in ((1, 'K'), (0, a)):
        for u in (-1, 1):
            k.ellipse(c, x + u * r * .5, y - r * .3, r * .62 + g, r * .6 + g, f)
        k.polygon(c, [(x - r - g, y - r * .1), (x + r + g, y - r * .1), (x, y + r + g * 1.6)], f)


def hall(s):
    for name, (a, sign) in SIGNS.items():
        l = s.layer(4, 4, 'gold')                         # the arch behind a counter, with its cloth
        c = l.canvas
        for g, f in ((0, 'K'), (1, 'y'), (2, 'Y'), (4, 'O'), (6, 'K')):
            c.fill(lambda x, y: abs(x - 31.5) < 31.5 - g and y > 13 + g + max(0, abs(x - 31.5) - 22) ** 2 / 9, f)
        c.fill(lambda x, y: abs(x - 31.5) < 24.5 and y > 20 + max(0, abs(x - 31.5) - 17) ** 2 / 9, lambda x, y: 'U' if y < 24 + max(0, abs(x - 31.5) - 17) ** 2 / 9 else 'u')
        for x in (0, 57):                                 # feet of the two columns
            c.box(x, 55, x + 6, 63, 'K', 'Y').h_line(x + 1, x + 5, 56, 'y').h_line(x + 1, x + 5, 62, 'O')
        c.rect(7, 57, 56, 63, 'd').h_line(7, 56, 57, 'K').h_line(7, 56, 58, 'Y').h_line(7, 56, 63, 'K')
        k.polygon(c, [(24, 11), (39, 11), (36, 22), (27, 22)], 'K'), k.polygon(c, [(25, 12), (38, 12), (35, 21), (28, 21)], 'y'), c.rect(30, 13, 33, 20, 'Y')
        c.box(16, 25, 47, 51, 'K', a).rect(17, 26, 46, 27, 'Y').h_line(17, 46, 28, 'K')
        c.fill(lambda x, y: 16 <= x <= 47 and y > 47 + abs((x - 16) % 16 - 7.5) * .5 and y < 54, lambda x, y: 'K' if y < 48.6 + abs((x - 16) % 16 - 7.5) * .5 else 'u')
        k.even(c)
        if sign:
            sign(c, 31.5, 39)
        elif name == 'rotation':
            c.rect(17, 29, 46, 47, 'b'), wheel(c, 31.5, 38)
        else:
            heart(c, 26.5, 38, 6, 'a'), heart(c, 37.5, 38, 6, 'r')
        s.put('arch, ' + name, l, ('top', 'mid', 'mid', 'low'), note='in a wall of 4 rows')
        l = s.layer(4, 2, 'gold')                         # its counter
        c = l.canvas
        c.box(0, 4, 63, 29, 'K', 'a').h_line(1, 62, 5, 'a').rect(1, 13, 62, 14, 'b').h_line(1, 62, 15, 'K').rect(1, 16, 62, 17, 'Y').h_line(1, 62, 18, 'O').rect(1, 19, 62, 28, 'u').h_line(1, 62, 28, 'U')
        for x in (0, 26, 57):
            c.box(x, 15, x + 6, 29, 'K', 'Y').v_line(x + 1, 16, 28, 'y')
        for x in (9, 35):
            c.box(x, 20, x + 14, 27, 'K', a)
        c.box(28, 15, 35, 29, 'K', 'Y').v_line(29, 16, 28, 'y')
        k.even(c)
        c.box(6, 7, 17, 11, 'K', 'a').h_line(8, 15, 9, 'b')                          # the book of names
        s.put('counter, ' + name, l, ('floor', 'floor'), behaviour={(1, 1): 0x80, (2, 1): 0x80}, shadow=[(3, 30, 63, 31)], note='4 x 2, talked across at its two middle tiles; whoever serves stands on the row above')
    l = s.layer(1, 4, 'gold')                             # a gold column on the wall
    c = l.canvas
    k.tube(c, 3, 12, 13, 57, 'yyYO', 'K')
    c.box(1, 11, 14, 17, 'K', 'Y').h_line(2, 13, 12, 'y').box(1, 54, 14, 63, 'K', 'Y').h_line(2, 13, 55, 'y').h_line(2, 13, 62, 'O')
    s.put('gold column', l, ('top', 'mid', 'mid', 'low'))
    l = s.layer(3, 3, 'gold')                             # the way to the stage
    c = l.canvas
    c.box(0, 0, 47, 47, 'K', 'Y').h_line(1, 46, 1, 'y').v_line(1, 1, 46, 'y').box(3, 3, 44, 47, 'O', 'Y')
    c.box(6, 13, 41, 47, 'K', 'd')
    for i in range(6):
        c.rect(7 + i * 3, 14, 7 + i * 3, 47, 'v').rect(8 + i * 3, 14, 8 + i * 3, 47, 'u').rect(9 + i * 3, 14, 9 + i * 3, 47, 'U')
    c.fill(lambda x, y: y > 22 and abs(x - 23.5) < 2 + (y - 22) * .34, 'd').fill(lambda x, y: y > 22 and 2 + (y - 22) * .34 <= abs(x - 23.5) < 3.4 + (y - 22) * .34, 'Y')
    for g, a in ((1.6, 'K'), (0, 'a')):
        k.polygon(c, [(23.5 + (r + g * (1.3 if r > 4 else .8)) * math.sin(math.pi * i / 5), 7.8 - (r + g * (1.3 if r > 4 else .8)) * math.cos(math.pi * i / 5)) for i in range(10) for r in [5 if i % 2 == 0 else 2.2]], a)
    k.even(c)
    s.put('stage door', l, ('mid', 'mid', 'low'), [[1] * 3, [1] * 3, [1, 0, 1]], door=(1, 2), behaviour={(1, 2): 0x60}, note='3 x 3, in a wall of 3 rows or 4, its foot on the last')
    l = s.layer(3, 3, 'gold')                             # it hangs over the hall
    c = l.canvas
    c.rect(23, 0, 23, 10, 'K').rect(22, 0, 22, 10, 'Y')
    k.ellipse(c, 23.5, 12, 4, 4, 'K'), k.ellipse(c, 23.5, 12, 3, 3, 'y')
    k.ellipse(c, 23.5, 29, 23, 8, 'K'), k.ellipse(c, 23.5, 29, 22, 7, 'Y'), k.ellipse(c, 23.5, 28, 19, 4.6, 'O'), k.ellipse(c, 23.5, 28, 18, 3.6, 'd')
    for x in (4, 13):
        k.line(c, 23, 13, x, 27, .8, 'Y')
    for x, y in ((3, 27), (12, 31), (23.5, 33)):
        c.box(int(x) - 2, y - 7, int(x) + 2, y, 'K', 'a'), k.ellipse(c, x, y - 10, 2.6, 3.4, 'O'), k.ellipse(c, x, y - 10, 1.7, 2.6, 'y')
    for x, y in ((7, 36), (15, 39), (23.5, 42)):
        k.polygon(c, [(x - 3, y - 3), (x + 3, y - 3), (x, y + 4)], 'K'), k.polygon(c, [(x - 1.6, y - 2), (x + 1.6, y - 2), (x, y + 2)], 'a')
    k.even(c)
    s.put('chandelier', l, ('floor',) * 3, [[0] * 3] * 3, over=3, note='hangs over the player; on . only, away from the wall')
    l = s.layer(5, 2, 'gold')                             # where BP are changed for prizes
    c = l.canvas
    c.box(0, 8, 79, 29, 'K', 'a').rect(1, 13, 78, 14, 'b').h_line(1, 78, 15, 'K').rect(1, 16, 78, 28, 'Y').h_line(1, 78, 16, 'y').h_line(1, 78, 28, 'O')
    c.box(4, 18, 37, 26, 'K', 't')
    for x in (10, 20, 30):
        k.ellipse(c, x, 23, 2.6, 2.6, 'K'), k.ellipse(c, x, 23, 1.6, 1.6, 'y')
    k.polygon(c, [(8, 1), (20, 1), (17, 8), (11, 8)], 'K'), k.polygon(c, [(9, 2), (19, 2), (16, 7), (12, 7)], 'y'), c.rect(13, 8, 15, 10, 'O').rect(11, 11, 17, 12, 'K')
    k.even(c)
    c.box(32, 4, 45, 12, 'K', 'r').rect(38, 5, 39, 11, 'y').h_line(33, 44, 7, 'y')
    s.put('prize counter', l, ('floor', 'floor'), behaviour={(x, 1): 0x80 for x in (1, 2, 3)}, shadow=[(3, 30, 79, 31)], note='5 x 2, talked across')
    l = s.layer(3, 2, 'gold')                             # a purple sofa with gold feet
    c = l.canvas
    k.slab(c, 1, 2, 46, 16, 'v', 'u', 'U', 'K'), k.slab(c, 5, 14, 42, 24, 'v', 'v', 'u', 'K')
    c.v_line(23, 15, 23, 'U').v_line(24, 15, 23, 'U'), k.slab(c, 1, 9, 7, 26, 'y', 'Y', 'O', 'K'), c.rect(8, 25, 23, 26, 'K').box(2, 26, 5, 29, 'K', 'O')
    k.even(c)
    s.put('sofa', l, ('floor', 'floor'), shadow=[(4, 27, 47, 29)])
    l = s.layer(1, 2, 'gold')                             # a clipped tree in a gold tub
    c = l.canvas
    k.ball(c, 7.5, 9, 7, 'aggo', 'K'), k.ellipse(c, 6, 7, 3.4, 3, 'g'), c.box(6, 15, 9, 20, 'K', 'o'), k.slab(c, 2, 19, 13, 29, 'y', 'Y', 'O', 'K')
    s.put('clipped tree in a gold tub', l, ('floor', 'floor'), [[0], [1]], over=1, shadow=[(4, 28, 15, 31)])
    l = s.layer(3, 2, 'gold')                             # a cord between two posts
    c = l.canvas
    for i in range(37):
        x = 5 + i
        y = 10 + int(6 * math.sin(math.pi * i / 36))
        c.rect(x, y - 1, x, y + 3, 'K').rect(x, y, x, y + 2, 'r')
    for x in (2, 40):
        c.box(x, 8, x + 5, 26, 'K', 'Y').v_line(x + 1, 9, 25, 'y'), k.ellipse(c, x + 2.5, 6, 3.4, 3.4, 'K'), k.ellipse(c, x + 2.5, 6, 2.4, 2.4, 'y'), c.box(x - 1, 25, x + 6, 28, 'K', 'O')
    s.put('cord between posts', l, ('floor', 'floor'), [[0] * 3, [1] * 3], over=1, shadow=[(3, 28, 47, 30)])
    l = s.layer(3, 2, 'gold')                             # who won how often
    c = l.canvas
    c.box(0, 0, 47, 26, 'K', 'Y').h_line(1, 46, 1, 'y').box(3, 3, 44, 22, 'K', 'U').h_line(1, 46, 25, 'O')
    for y in (6, 10, 14, 18):
        c.rect(6, y, 7, y + 1, 'y').rect(10, y, 24 + y % 7, y + 1, 'a').rect(36, y, 41, y + 1, 'v')
    s.put('board of the longest rows', l, ('mid', 'mid'), note='on the wall')
    k.statue(s, 'gold', 'aYOo', 'yYO', 'K')


def stage(s):
    def sky(x, y):                                        # 9 tiles wide, the left half
        hill = 38 + 5 * math.cos(x / 13)
        near = 43 - 4 * math.cos(x / 9 + 1)
        if y > near:
            return 'N' if y > near + 1 and (x // 3 + y) % 7 else 'n'
        if y > hill:
            return 'n' if y > hill + 1 else 'x'
        return 'z' if y > 30 else 'S' if y > 21 else 's'
    l = s.layer(9, 3, 'scene')
    c = l.canvas.fill(lambda x, y: True, sky)
    for x, y in ((14, 19), (30, 25), (43, 19), (55, 23), (22, 29), (6, 27)):
        c.dot(x, y, 'm')
    k.ellipse(c, 71.5, 25, 10, 10, 'z'), k.ellipse(c, 71.5, 25, 8.4, 8.4, 'm')
    for x0, x1, y in ((60, 83, 34), (48, 55, 33), (63, 67, 27)):                      # a castle against the moon
        c.rect(x0, y, x1, 47, 'K')
    for x, y, r in ((51.5, 24, 5), (65, 18, 3.4)):
        k.polygon(c, [(x, y), (x + r, y + 10), (x - r, y + 10)], 'K')
    for x, y in ((51, 37), (57, 0), (65, 31), (64, 38), (69, 39)):
        if y:
            c.rect(x, y, x + 1, y + 1, 'Y')
    c.rect(0, 0, 143, 5, 'w').h_line(0, 143, 0, 'K').h_line(0, 143, 1, 'q')
    c.fill(lambda x, y: 5 < y < 9 + 6 * math.sin(math.pi * (x % 24 + .5) / 24), lambda x, y: 'w' if x % 6 in (0, 1, 2) else 'e' if x % 6 < 5 else 'q')
    for x in range(72):
        y = int(9 + 6 * math.sin(math.pi * (x % 24 + .5) / 24))
        c.dot(x, y, 'Y').dot(x, y + 1, 'O').dot(x, y + 2, 'K')
    c.h_line(0, 143, 47, 'K').h_line(0, 143, 46, 'O').h_line(0, 143, 45, 'Y')
    k.even(c)
    s.put('painted scene, a castle by moonlight', l, ('top', 'mid', 'low'), note='9 x 3, in a wall of 3 rows, a drawn curtain on each side of it')
    for side in ('left', 'right'):
        l = s.layer(3, 6, 'scene')
        c = l.canvas

        def edge(y):                                      # how far the cloth reaches in from the wall
            return 47 if y < 40 else 47 - (y - 40) * 1.0 if y < 62 else 25 + (y - 62) * .22

        def cloth(x, y):
            f = x * 40 / edge(y) % 8
            return 'K' if x > edge(y) - 1 else 'E' if f < 1 else 'e' if f < 3 else 'w' if f < 6 else 'q' if f < 7 else 'w'
        c.fill(lambda x, y: y < 91 and x <= edge(y), cloth)
        c.h_line(0, 47, 0, 'K').fill(lambda x, y: 1 <= y < 5 and x < 47, lambda x, y: 'qwwe'[y - 1])
        c.fill(lambda x, y: 59 <= y <= 65 and x <= edge(y) + 1, lambda x, y: 'K' if y in (59, 65) or x > edge(y) else 'y' if y == 60 else 'O' if y == 64 else 'Y')
        c.fill(lambda x, y: 84 <= y <= 90 and x <= edge(y), lambda x, y: 'K' if y in (84, 90) or x > edge(y) - 1 else 'Y' if (x // 2 + y) % 2 else 'O')
        k.ellipse(c, 25, 68, 3, 5, 'K'), k.ellipse(c, 25, 68, 2, 4, 'Y')
        if side == 'right':
            c.px[:] = c.px[:, ::-1]
        s.put('curtain drawn to the ' + side, l, ('top', 'mid', 'low', 'boards^', 'boards', 'boards'), note='3 x 6: three rows of the wall and three of the boards')
    l = s.layer(3, 1, 'floor')
    c = l.canvas
    c.box(0, 0, 47, 15, 'K', 'c')
    for y in (0, 5, 10):
        c.h_line(4, 43, y, 'l' if y == 0 else 'K').rect(4, y + 1, 43, y + 2, 'c').rect(4, y + 3, 43, y + 4, 'd')
    for x in (0, 43):
        c.box(x, 0, x + 4, 15, 'K', 'l').v_line(x + 3, 1, 14, 'L')
    s.put('steps to the stage', l, ('floor',), [[0] * 3], note='in the row of e, walked up and down')
    l = s.layer(7, 3, 'floor')                            # a star let into the boards
    c = l.canvas
    k.ellipse(c, 55.5, 23.5, 54, 22.5, 'I'), k.ellipse(c, 55.5, 23.5, 52.6, 21.4, 'l'), k.ellipse(c, 55.5, 23.5, 50, 19.4, 'L'), k.ellipse(c, 55.5, 23.5, 48.8, 18.6, 'c')
    for r0, a in ((1, 'L'), (.9, 'l')):
        pts = []
        for i in range(16):
            t = math.tau * i / 16
            r = (1 if i % 4 == 0 else .62 if i % 2 == 0 else .36) * r0
            pts.append((55.5 + 44 * r * math.sin(t), 23.5 - 16.6 * r * math.cos(t)))
        k.polygon(c, pts, a)
    k.ellipse(c, 55.5, 23.5, 7, 3.4, 'f')
    k.even(c)
    s.put('star on the boards', l, ('boards',) * 3, [[0] * 7] * 3, note='walked on; the battle is fought here')
