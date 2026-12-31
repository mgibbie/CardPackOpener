"""AlolaAetherHome: the small rooms of the foundation. The children's home on Ula'ula, cream and wood with chalk colours: low tables, crayons, a
big pot with nine bowls, the family tree with gold at its top; and the white trailers on the road: instruments, jars, a cage with its door open.
"""
import greatkit as g
import greatthings as t
import gymkit as k
from aether import WHITE

COLOURS = {
    'white': WHITE,
    'home': 'K 4c3038 a fff8e4 b f4e4c0 c e4c890 d c89c60 e 98683c f 6c4430 r ec7060 R b44450 g 94cc68 G 589450 B 84b8ec H 4874b8 y f8d860 w ffffff',
}


def wallpaper(x, y):
    """cream paper with a row of small flowers, boards below"""
    return 'w' if (x % 8, y % 8) in ((3, 2), (2, 3), (4, 3), (3, 4)) else 'y' if (x % 8, y % 8) == (3, 3) else 'b'


def home_wall():
    def top(x, y):
        return 'Kacd'[y] if y < 4 else wallpaper(x, y)

    def low(x, y):
        return 'K' if y in (4, 15) else 'a' if y == 5 else 'f' if y == 14 else 'e' if x % 8 == 7 else 'c' if x % 8 == 0 and y < 14 else 'd'
    return top, top, low


def play_mat(x, y, d, side, near):
    return 'K' if d == 0 else 'H' if d < 3 else 'w' if d == 3 else 'a' if (x % 16, y % 16) in ((7, 7), (8, 7), (7, 8), (8, 8)) else 'B'


def crayon(c, x, y, col, dark):
    c.rect(x, y, x + 5, y + 1, col).dot(x + 6, y, dark).dot(x + 6, y + 1, dark).h_line(x, x + 5, y + 2, dark)


def girl(c, x, y):
    """a child's drawing of a girl with a crown, 20 by 24"""
    c.art(x + 4, y, ['y  yy  y', 'yy yy yy', 'yyyyyyyy'])                        # the crown
    g.oval(c, x + 7.5, y + 9, 8, 7, 'H'), g.oval(c, x + 7.5, y + 9.5, 5, 4.6, 'c')
    c.dot(x + 5, y + 9, 'K').dot(x + 10, y + 9, 'K').h_line(x + 6, x + 9, y + 12, 'r')
    k.polygon(c, [(x + 7, y + 13), (x + 1, y + 23), (x + 15, y + 23)], 'H')
    k.line(c, x + 4, y + 17, x - 1, y + 14, .7, 'K'), k.line(c, x + 11, y + 17, x + 17, y + 14, .7, 'K')


def children(s):
    both = ['']
    l = s.layer(3, 2, 'home')                                                  # a low table, crayons and paper on it
    c = l.canvas
    t.table(c, 0, 6, 47, 29, 'bcd', leg=4)
    c.box(17, 9, 31, 19, 'd', 'w'), c.art(20, 11, ['  r r  ', ' rrrrr ', '  rrr  ', '   r   ']), k.line(c, 27, 17, 30, 16, .5, 'G')
    for x, y, a, b in ((4, 9, 'r', 'R'), (7, 14, 'B', 'H'), (35, 10, 'g', 'G'), (38, 15, 'y', 'd')):
        crayon(c, x, y, a, b)
    s.thing_on('low table with crayons', l, ['floor'] * 2, ['', 'mat'], solid=[[1] * 3] * 2, shadow=[(3, 30, 47, 31)])
    l = s.layer(4, 2, 'home')                                                  # the drawing on the wall
    c = l.canvas
    c.box(2, 1, 61, 30, 'K', 'w').rect(3, 26, 60, 29, 'g').h_line(3, 60, 25, 'G')
    girl(c, 24, 3)
    k.ellipse(c, 11, 9, 5, 5, 'y')
    for x, col in ((8, 'r'), (14, 'B'), (47, 'r'), (55, 'B')):                 # flowers and a house
        c.v_line(x, 20, 26, 'G').rect(x - 1, 18, x + 1, 20, col)
    k.polygon(c, [(44, 9), (52, 3), (60, 9)], 'r'), c.rect(46, 9, 58, 16, 'y').rect(50, 11, 53, 16, 'H')
    for x in (4, 58):
        c.rect(x, 2, x + 1, 3, 'R')
    s.thing_on('drawing of a girl with a crown', l, ['top', 'low'], both, note='4 x 2, on the wall')
    l = s.layer(2, 1, 'home')
    c = l.canvas
    c.box(1, 2, 13, 14, 'K', 'w').box(16, 4, 30, 14, 'K', 'a'), k.ellipse(c, 7, 8, 4, 4, 'B'), c.art(18, 6, ['g   r   B', 'g  rrr  B', 'g rrrrr B', 'g  rrr  B']), c.dot(7, 2, 'r').dot(23, 4, 'r')
    s.thing_on('two small drawings', l, ['top'], both, note='on the top row of the wall')
    l = s.layer(2, 2, 'home')                                                  # a chest of toys
    c = l.canvas
    t.ball_of(c, 9, 9, 6, 'arrR'), k.polygon(c, [(16, 14), (21, 2), (28, 14)], 'y'), k.line(c, 21, 2, 16, 14, .6, 'K'), k.line(c, 21, 2, 28, 14, .6, 'K')
    g.box(c, 1, 12, 30, 29, 'BBH'), c.h_line(2, 29, 16, 'H').rect(12, 19, 19, 24, 'y').rect(14, 20, 17, 23, 'r')
    s.thing_on('chest of toys', l, ['floor'] * 2, both, solid=[[0, 0], [1, 1]], over=1, shadow=[(3, 30, 31, 31)])
    l = s.layer(1, 1, 'home')
    c = l.canvas
    g.box(c, 1, 7, 8, 14, 'awr'[0:1] + 'rR'), c.art(3, 9, ['w w', 'www', 'w w']), g.box(c, 8, 4, 14, 11, 'wBH'), g.box(c, 9, 9, 15, 15, 'wgG')
    s.thing_on('bricks', l, ['floor'], ['', 'mat'])
    for name, col in (('red', 'arR'), ('blue', 'wBH')):                        # a small bed
        l = s.layer(2, 3, 'home')
        c = t.bed(l.canvas, 3, 8, 28, 45, 'cde', 'wbc', col)
        for x, y in ((9, 33), (21, 33), (15, 37)):
            c.rect(x, y, x + 1, y + 1, 'y')
        s.thing_on('small %s bed' % name, l, ['low', 'floor^', 'floor'], [''], note='2 x 3, against the wall: its first row on the wall below the paper')
    l = s.layer(2, 2, 'home')                                                  # the basket
    c = l.canvas
    for ry, y, tone in ((11, 18, 'K'), (10, 17.6, 'd')):
        g.oval(c, 15.5, y, 15 if tone == 'K' else 14, ry, tone)
    c.fill(lambda x, y: c.get(x, y) == c.n('d') and (x // 2 + y // 2) % 2 == 0, 'e')
    g.oval(c, 15.5, 13, 14, 8, 'K'), g.oval(c, 15.5, 13, 13, 7, 'c'), g.oval(c, 15.5, 14, 11, 5.4, 'R'), g.oval(c, 15.5, 13.6, 10, 4.6, 'r'), g.oval(c, 13, 12, 4, 1.5, 'a')
    s.thing_on('basket with a cushion', l, ['floor'] * 2, both, solid=[[0, 0], [0, 0]], note='walked on: something may lie in it')
    l = s.layer(6, 2, 'home')                                                  # the family tree
    c = l.canvas
    t.frame(c, 1, 0, 94, 31, 'cde', 'a', wide=1)
    g.box(c, 39, 3, 56, 12, 'wyd'), c.art(44, 4, ['y  yy  y', 'yKyKKyKy', 'KKKKKKKK', ' KaKKaK ', ' KaaaaK ', '  KKKK  '])
    c.v_line(47, 13, 15, 'e').v_line(48, 13, 15, 'e').h_line(15, 81, 15, 'e').h_line(15, 81, 16, 'e')
    for i, x in enumerate((11, 33, 55, 77)):
        c.v_line(x + 4, 16, 18, 'e').box(x, 18, x + 9, 27, 'K', 'BgrB'[i]).rect(x + 3, 20, x + 6, 23, 'c').h_line(x + 3, x + 6, 20, 'f').rect(x + 2, 24, x + 7, 26, 'w')
    c.rect(4, 8, 5, 24, 'G').rect(90, 8, 91, 24, 'G')
    for y in (9, 14, 19):
        c.rect(3, y, 6, y + 1, 'g').rect(89, y + 2, 92, y + 3, 'g')
    s.thing_on('family tree, gold at its top', l, ['top', 'low'], both, note='6 x 2, on the wall')
    l = s.layer(2, 2, 'home')
    c = l.canvas
    c.box(2, 4, 29, 25, 'K', 'e').rect(4, 6, 27, 23, 'B').rect(4, 6, 27, 10, 'w').rect(4, 17, 27, 23, 'g').v_line(15, 5, 24, 'K').v_line(16, 5, 24, 'd').h_line(3, 28, 14, 'd').box(0, 25, 31, 28, 'K', 'c')
    s.thing_on('window', l, ['top', 'low'], both, note='2 x 2, on the wall')


def kitchen(s):
    l = s.layer(3, 3, 'home')                                                  # the stove with the big pot
    c = l.canvas
    g.block(c, 1, 22, 46, 46, 'wb', 'wbc', 17), c.box(6, 34, 26, 43, 'K', 'f').h_line(8, 24, 36, 'K').rect(8, 40, 24, 42, 'r').rect(10, 41, 21, 42, 'y').rect(31, 34, 33, 36, 'r').rect(37, 34, 39, 36, 'r').rect(31, 40, 41, 41, 'c')
    k.tube(c, 5, 42, 10, 27, 'wBBHH', 'K'), g.oval(c, 23.5, 27, 18.5, 3, 'K'), g.oval(c, 23.5, 26, 17.5, 3, 'H')
    c.rect(6, 12, 9, 26, 'w').rect(12, 12, 28, 26, 'B')
    g.oval(c, 23.5, 10, 19, 5.5, 'K'), g.oval(c, 23.5, 10, 18, 4.6, 'w'), g.oval(c, 23.5, 10.4, 16, 3.6, 'K'), g.oval(c, 23.5, 11, 15, 3, 'r')
    for x, y, a in ((15, 11, 'y'), (24, 10, 'g'), (31, 12, 'y'), (20, 12, 'c')):
        c.rect(x, y, x + 2, y + 1, a)
    for x in (0, 43):
        c.box(x, 15, x + 4, 20, 'K', 'H')
    k.line(c, 32, 9, 39, 1, 1.4, 'K'), k.line(c, 32, 9, 39, 1, .6, 'c')
    s.thing_on('stove with a big pot', l, ['low', 'floor^', 'floor'], [''], over=0, note="3 x 3, against the wall: its first row on the wall's lower one")
    l = s.layer(4, 3, 'home')                                                  # nine bowls on a table
    c = l.canvas
    t.table(c, 0, 6, 63, 45, 'bcd', leg=7)
    for j in range(3):
        for i in range(3):
            x, y = 11 + i * 21, 11 + j * 9
            g.oval(c, x, y + 1.5, 6.4, 4, 'K'), g.oval(c, x, y + 1.5, 5.4, 3, 'BrgyBrgyB'[i + j * 3]), g.oval(c, x, y, 5.4, 2.4, 'w'), g.oval(c, x, y + .4, 3.6, 1.4, 'c')
    s.thing_on('table with nine small bowls', l, ['floor'] * 3, [''], solid=[[1] * 4] * 3, shadow=[(3, 46, 63, 47)])
    l = s.layer(3, 2, 'home')                                                  # a sink
    c = l.canvas
    g.block(c, 0, 2, 47, 30, 'wb', 'bcd', 16), c.box(6, 5, 24, 11, 'K', 'B').h_line(7, 23, 6, 'H').box(14, 1, 16, 7, 'K', 'w')
    for x in (15, 31):
        c.v_line(x, 16, 28, 'e')
    c.rect(9, 20, 12, 21, 'e').rect(19, 20, 22, 21, 'e').rect(37, 20, 40, 21, 'e').box(30, 5, 42, 10, 'K', 'r').rect(31, 6, 36, 6, 'a')
    s.thing_on('sink', l, ['low', 'floor^'], [''], note='3 x 2, against the wall')
    l = s.layer(1, 3, 'home')
    c = l.canvas
    g.box(c, 1, 2, 14, 45, 'wab'), c.h_line(2, 13, 18, 'K').h_line(2, 13, 19, 'w').rect(4, 10, 4, 15, 'd').rect(4, 22, 4, 30, 'd').rect(8, 6, 11, 9, 'r').rect(7, 25, 11, 29, 'y')
    s.thing_on('refrigerator', l, ['low', 'floor^', 'floor'], [''], note='1 x 3, against the wall')
    l = s.layer(2, 3, 'home')
    t.shelf(l.canvas, 0, 1, 31, 45, 'cde', 'f', [t.books(('rR', 'BH', 'gG', 'yd')), t.jars('rgy', 'w', wide=6, high=8), t.books(('gG', 'yd', 'rR', 'BH'), 9)])
    s.thing_on('bookcase', l, ['low', 'floor^', 'floor'], [''], note='2 x 3, against the wall')
    l = s.layer(1, 1, 'home')
    c = l.canvas
    g.oval(c, 7.5, 10, 7, 5, 'K'), g.oval(c, 7.5, 9.6, 6, 4.2, 'R'), g.oval(c, 7.5, 8, 6, 4, 'r'), g.oval(c, 6, 7, 2.4, 1.2, 'a')
    s.thing_on('cushion', l, ['floor'], ['', 'mat'], solid=[[0]], note='sat on')
    l = s.layer(2, 2, 'home')
    t.pot_plant(l.canvas, 15, 29, 'gGG', 'rrR')
    s.thing_on('plant', l, ['floor'] * 2, [''], solid=[[0, 0], [1, 1]], over=1)


def trailer(s):
    look = ['trailer']
    l = s.layer(5, 2, 'white')                                                 # the bench of instruments
    c = l.canvas
    g.block(c, 0, 10, 79, 31, 'ab', 'bcd', 9)
    for x in (20, 40, 60):
        c.v_line(x, 23, 30, 'e')
    c.box(3, 0, 25, 14, 'K', 'd').rect(5, 2, 23, 11, 'o')
    pts = [(6, 8), (9, 7), (11, 3), (13, 10), (16, 5), (19, 8), (22, 7)]
    for a, b in zip(pts, pts[1:]):
        k.line(c, *a, *b, .5, 'n')
    k.ellipse(c, 34, 8, 7, 7, 'K'), k.ellipse(c, 34, 8, 6, 6, 'a'), k.line(c, 34, 8, 38, 4, .5, 'r'), c.dot(30, 8, 'K').dot(34, 4, 'K')
    for i, col in enumerate('rnGy'):
        c.box(45 + i * 5, 5, 48 + i * 5, 15, 'K', 'b').rect(46 + i * 5, 10 - i % 2, 47 + i * 5, 14, col)
    c.box(66, 5, 77, 15, 'K', 'y').rect(68, 7, 72, 10, 'o').dot(75, 8, 'r').dot(75, 11, 'n').v_line(70, 0, 5, 'K').dot(70, 0, 'r')
    s.thing_on('bench of instruments', l, ['floor^', 'floor'], look, note='5 x 2, right below the wall')
    for name, open_ in (('cage, open', True),):
        l = s.layer(3, 3, 'white')
        c = l.canvas
        c.box(1, 4, 38 if open_ else 46, 9, 'K', 'c').h_line(2, 37 if open_ else 45, 5, 'a')
        R = 38 if open_ else 46
        c.box(1, 9, R, 40, 'K', 'e').rect(2, 10, R - 1, 14, 'f').box(1, 39, R, 46, 'K', 'c').h_line(2, R - 1, 40, 'a').h_line(2, R - 1, 45, 'e')
        g.oval(c, R / 2, 36, R / 2 - 4, 3, 'y'), c.rect(6, 33, 9, 37, 'r')
        for x in range(5, R - 1, 5):
            if not open_ or not 18 <= x <= 34:
                c.v_line(x, 10, 38, 'a').v_line(x + 1, 10, 38, 'd')
        if open_:                                                              # its door stands open to the right
            c.rect(18, 12, 35, 38, 'f').rect(19, 30, 34, 38, 'e'), g.oval(c, 26, 36, 8, 2, 'y')
            k.polygon(c, [(36, 11), (47, 15), (47, 46), (36, 39)], 'K')
            for x in (38, 41, 44):
                c.v_line(x, 14 + (x - 36) // 3, 39 + (x - 36) // 2, 'a')
        s.thing_on(name, l, ['floor'] * 3, look, solid=[[0, 0, 0 if open_ else 0], [1] * 3, [1] * 3], over=1, shadow=[(3, 47, R, 47)])
    l = s.layer(3, 3, 'white')                                                 # jars and lamps
    c = t.shelf(l.canvas, 0, 0, 47, 45, 'abd', 'f', [t.jars('ngyrG', 'g', wide=7, high=9)] * 3)
    for x in (12, 36):                                                         # lamps under the upper board
        c.rect(x, 7, x + 5, 8, 'y')
    s.thing_on('shelf of jars', l, ['low', 'floor^', 'floor'], look, note='3 x 3, against the wall')
    l = s.layer(1, 2, 'white')
    c = l.canvas
    c.box(6, 12, 9, 28, 'K', 'd').box(3, 27, 12, 30, 'K', 'e'), k.polygon(c, [(4, 2), (11, 2), (15, 12), (0, 12)], 'y'), k.line(c, 4, 2, 11, 2, .6, 'K'), k.line(c, 4, 2, 0, 12, .6, 'K'), k.line(c, 11, 2, 15, 12, .6, 'K'), k.line(c, 0, 12, 15, 12, .6, 'K'), c.rect(5, 4, 7, 10, 'a')
    s.thing_on('lamp', l, ['floor'] * 2, look, solid=[[0], [1]], over=1)
    l = s.layer(1, 2, 'white')
    t.chair(l.canvas, 2, 9, 'gGH', 'cde')
    s.thing_on("visitor's chair", l, ['floor'] * 2, look, solid=[[0], [0]], note='sat on')
    l = s.layer(3, 2, 'white')                                                 # a bunk under a window
    c = l.canvas
    c.box(1, 3, 46, 21, 'K', 'd').rect(3, 5, 44, 19, 'G').rect(3, 5, 44, 9, 'g').rect(3, 15, 44, 19, 'n').v_line(23, 4, 20, 'K').v_line(24, 4, 20, 'b')
    k.line(c, 8, 13, 14, 6, 1, 'a'), k.line(c, 30, 13, 36, 6, 1, 'a')
    s.thing_on("trailer's window", l, ['top', 'low'], look, note='3 x 2, on the wall')
    l = s.layer(2, 2, 'white')
    c = l.canvas
    g.block(c, 1, 8, 30, 30, 'ab', 'bcd', 13), c.rect(3, 10, 12, 13, 'y').rect(16, 10, 26, 14, 'a').h_line(17, 24, 12, 'e').box(5, 21, 26, 24, 'K', 'c')
    s.thing_on('chest of papers', l, ['floor'] * 2, look, solid=[[1, 1], [1, 1]])


def wide_boards(x, y):
    """boards eight high, a joint only in every second one"""
    return 'd' if y % 8 == 7 or x == 11 and y < 8 else 'b' if y % 8 == 0 and (x + y) % 16 < 9 else 'c'


def make(general):
    s = g.Great('AetherHome', COLOURS)
    s.mass('home', 'KebacdeK')
    s.mass('white', 'KcbaaabdeK', 'N', 'the white wall from above, black inside')
    s.wall('home', home_wall(), name='flowered wall over boards, 2 rows')
    s.wall('white', g.panels('a', 'b', 'c', 'c', 'e', 'K', cap='KaacdGgGd'), 'H', 'white wall with a strip of light, 2 rows')
    s.floor('home', wide_boards, {'c': 'd', 'd': 'e', 'b': 'c'}, name='boards', joins='p')
    s.floor('white', g.plates('a', 'b', 'c'), {'b': 'c', 'c': 'd', 'a': 'b'}, 'w', 'white plates', key='white')
    s.look(''), s.look('trailer', 'H', 'white'), s.look('mat', 'W', 'play mat, 2 wide or more')
    s.area('p', 'play mat, 2 wide or more', 'home', play_mat)
    g.fittings(s, 'home', 'cde', 'cde', 'bcdef', 'f', looks=[''], high=2, far='KfK', which=('door',))
    children(s), kitchen(s), trailer(s)
    for name, looks in (('box of supplies', ['trailer']),):
        l = s.layer(2, 2, 'white')
        c = l.canvas
        g.block(c, 1, 7, 30, 30, 'ab', 'bcd', 15), c.rect(2, 21, 29, 23, 'G')
        s.thing_on(name, l, ['floor'] * 2, looks, solid=[[1, 1]] * 2)
    return s, ("The foundation's small rooms. The children's home: M the wall from above, W the flowered wall (2 rows) over . boards, p a play mat. The trailers: N the white wall from above, H the white "
               'wall (2 rows) over w plates. Name every thing plainly, whichever of the two rooms it stands in.')
