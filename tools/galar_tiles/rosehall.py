"""GalarRosehall: the hall of the ROSE TOWER and its hall of lifts. By night black floors, lines of green light and one bed of flowers that
glows; by day, as the BATTLE TOWER, the same rooms in pale stone. Every drawing is made once and shown in two palettes of the same order."""
from build import Layer      # noqa: F401  (the kit's own pictures use it)
from galar_inside import WAY, ellipse, hall, oval
from galar_mission import by_neighbours
from rosetower import rose

ORDER = 'KnmljbBgG*sSrRy'
NIGHT = '14141f 1e2030 2a2c3c 383b50 4c5068 1a2632 26384a 2c6858 7ce0b0 f0fff8 565c78 8c94ac f48cb0 b84478 ffe890'
DAY = '3c3a4c b8b4c4 dedae4 eeeaf2 ffffff cddadc edf4f2 4c9c84 8cdcb8 ffffff 8c94ac ccd0dc f48cb0 c05080 f0c860'
BED = 'KuUetTpP*yoOhHi'
GLOW = '14141f 646c8c 3c4058 3c9078 64d8a8 286c5c ff9cc8 d84c90 fff4fa ffe890 f0b8f0 a05cc0 39324e 50405f 2a263c'
BLOOM = '3c3a4c f6f2f4 aaa4b4 5cac5c 80c868 3c8850 f890b8 c84c80 ffffff fcdc80 f4c8ec b87cc4 dedae4 dedae4 b8b4c4'
CLUB = 'K*wvVrRDbBNyYgk'
CLUB_DAY = '34283c ffffff e8ecf4 a8b0c8 687090 f07068 c0444c 7c2c44 78b8f0 4880d0 2c4c90 fce08c c8943c 74c880 343c5c'
CLUB_NIGHT = '14141f a0a8c0 747c98 505670 383c54 944860 643048 40223a 506a98 34486e 222e4c d8b878 806840 4c8070 1c2030'
lay = lambda order, colours: ' '.join('%s %s' % q for q in zip(order, colours.split()))


def floor_at(x, y):
    """great slabs, two tiles wide, with one short slant of light in each"""
    if x % 32 == 31 or y % 32 == 31:
        return 'n'
    lit = (x // 32 + y // 32 * 2) % 4 in (0, 3) if y // 32 % 2 == 0 else False
    return 'l' if lit and (21 <= x % 32 + y % 32 <= 24 or 27 <= x % 32 + y % 32 <= 28) and 4 < x % 32 < 19 else 'm'


def wall_top(x, y):
    return 'K' if y in (0, 5) else 's' if y == 1 else 'n' if y < 5 else 'b'


def wall_mid(x, y):
    return 'b' if x == 15 or x == 0 or y == 15 else 'B'


def wall_low(x, y):
    """a line of green light along the foot of the wall"""
    return ('B', 'B', 'b', 'K', 'g', 'G', '*', 'G', 'g', 'K', 'b', 'b', 'n', 'n', 'n', 'K')[y]


def strip(s, bank):
    """a line of light let into the floor, by its neighbours"""
    def draw(near):
        c = s.paper(1, 1, bank)
        arms = [(near & 1, 0, 7, True), (near & 4, 8, 15, True), (near & 8, 0, 7, False), (near & 2, 8, 15, False)]
        for wide, p in ((3.6, 'g'), (2.6, 'G'), (1.1, '*')):
            c.fill(lambda x, y: abs(x - 7.5) < wide and abs(y - 7.5) < wide or any(on and a <= (y if up else x) <= b and abs((x if up else y) - 7.5) < wide for on, a, b, up in arms), p)
        return c
    return draw


def flower(c, x, y, a, b, light):
    """one open rose, eleven wide"""
    x, y = int(round(x)), int(round(y))
    ellipse(c, x, y, 7.6, 6.6, 'K'), ellipse(c, x, y, 6.6, 5.6, b), ellipse(c, x, y - 1, 6, 4.4, a)
    c.h_line(x - 3, x + 2, y - 5, light).h_line(x - 5, x - 4, y - 3, light)
    c.h_line(x - 3, x + 3, y + 2, b).dot(x - 4, y + 1, b).dot(x + 4, y + 1, b).dot(x + 4, y, b).h_line(x - 2, x + 2, y - 3, b).dot(x - 3, y - 2, b).dot(x - 3, y - 1, b).dot(x + 2, y - 2, b).dot(x + 2, y - 1, b).h_line(x - 1, x + 1, y, b)
    return c.rect(x - 1, y - 2, x, y - 1, light)


def leaf(x, y):
    """leaves between the flowers"""
    row = ('T.e.TTTT', 'Te.eTTTT', '.eteeT.T', '..e.T.e.', 'TT..e.te', 'TTTTTe.e', '.T.T..T.', 'e.TTTTTT')[y % 8]
    return row[(x + y // 8 * 3) % 8].replace('.', 'T')


def bed(s, bank):
    """the bed of flowers, ten wide and eight high with its light on the floor: rings of white, rose and deep rose, so that the whole is one rose"""
    c = s.paper(10, 8, bank)
    mx, my = 79.5, 61.5
    joint = lambda x, y: x % 32 == 31 or y % 32 == 31
    c.fill(oval(mx, my + 1, 79, 62), lambda x, y: 'i' if joint(x, y) else 'h')
    c.fill(oval(mx, my + 1, 69, 51), lambda x, y: 'i' if joint(x, y) else 'H')
    c.fill(lambda x, y: any(oval(mx, my + k, 59, 40)(x, y) for k in range(9)), 'K')
    c.fill(lambda x, y: any(oval(mx, my + k, 58, 39)(x, y) for k in range(1, 8)), 'U')
    c.fill(oval(mx, my, 58, 39), 'u').fill(oval(mx, my, 54, 35), 'K').fill(oval(mx, my, 53, 34), lambda x, y: leaf(x, y))
    from math import atan2, cos, pi, sin
    at = [(mx + rx * cos((k + .5) * 2 * pi / n), my - 1 + ry * sin((k + .5) * 2 * pi / n), 'pP*' if (k if k < n // 2 else n - 1 - k) % 2 == odd else 'oO*') for n, rx, ry, odd in ((16, 45, 26.5, 0), (10, 29, 15.5, 1)) for k in range(n)]
    for x, y, look in sorted(at, key=lambda q: q[1]):
        flower(c, x if x < mx else x + 1, y, *look)
    def petals(x, y):
        dx, dy = (x - mx) / 15, (y - my + 2) / 12
        far, turn = (dx * dx + dy * dy) ** .5, atan2(dy, dx)
        return 'O' if far > .93 or far > .18 and (far * 3.1 + turn / 2 / pi) % 1 < .2 else 'o' if dy > .3 and far > .5 or (far * 3.1 + turn / 2 / pi) % 1 < .42 and far > .3 else 'y' if far < .3 else '*'
    ellipse(c, mx, my - 2, 16, 13, 'K')
    return c.fill(oval(mx, my - 2, 15, 12), petals)


def big_rose(s, bank):
    """the house's sign in light on the wall, five wide and three high"""
    c = s.paper(5, 3, bank)
    return rose(c, 39.5, 22, 19)


def pillar(s, bank):
    """a black pillar with a line of light in it, one wide, four high"""
    c = s.paper(1, 4, bank)
    c.box(1, 0, 14, 62, 'K', 'm').v_line(2, 1, 61, 'j').v_line(3, 1, 61, 'l').v_line(12, 1, 61, 'n').v_line(13, 1, 61, 'n')
    c.rect(6, 6, 9, 52, 'g').rect(7, 6, 8, 52, 'G').rect(7, 10, 8, 48, '*')
    return c.box(0, 54, 15, 62, 'K', 's').h_line(1, 14, 55, 'S').h_line(1, 14, 61, 'n')


def lift(s, bank, open_=False, battle=False):
    """doors of a lift, three wide and three high; the way through is the middle of the last row"""
    c = s.paper(3, 3, bank)
    c.box(2, 5, 45, 47, 'K', 's').v_line(3, 6, 47, 'S').h_line(3, 44, 6, 'S').box(6, 14, 41, 47, 'K', 'n')
    c.box(12, 0, 35, 11, 'K', 'n')                                                    # above it: which floor, and up
    c.art(14, 3, ['  G  ', ' GGG ', 'GGGGG', '  G  ', '  G  '])
    for i in range(4):
        c.rect(22 + i * 3, 4, 23 + i * 3, 7, 'y' if i == 0 else 'g')
    if open_:
        c.rect(7, 15, 40, 47, 'S').rect(11, 15, 36, 40, 'j').h_line(12, 35, 17, '*').h_line(12, 35, 28, 's').h_line(12, 35, 29, 's').rect(14, 41, 33, 47, 'l')
        for k in range(7):
            c.v_line(11 - k // 2, 40 + k, 47, 's').v_line(36 + k // 2, 40 + k, 47, 's')
        return c.v_line(7, 15, 47, 'K').v_line(40, 15, 47, 'K')
    for a, b in ((7, 23), (24, 40)):
        c.box(a, 15, b, 47, 'K', 'S').v_line(a + 1, 16, 47, 'j').h_line(a + 1, b - 1, 16, 'j').v_line(b - 1, 17, 47, 's').h_line(a + 1, b - 1, 40, 's').h_line(a + 1, b - 1, 41, 'j')
    c.v_line(22, 17, 47, 'G').v_line(25, 17, 47, 'G').h_line(3, 44, 47, 'g')
    if battle:                                                                         # the BATTLE TOWER's own: a golden ball over both leaves
        c.fill(oval(23.5, 29.5, 9.6, 9.6), 'K').fill(oval(23.5, 29.5, 8.6, 8.6), lambda x, y: 'y' if y < 30 else 'j').rect(15, 29, 32, 30, 'K')
        c.fill(oval(23.5, 29.5, 3.6, 3.6), 'K').fill(oval(23.5, 29.5, 2.4, 2.4), '*')
    return c


def counter(s, bank, two):
    """six wide and two high, somebody stands behind it in its first row: red for a battle of one, blue for a battle of two"""
    a, b, d = 'bBN' if two else 'rRD'
    c = s.paper(6, 2, bank)
    for x in (0, 80):
        c.box(x, 0, x + 15, 31, 'K', '*').v_line(x + 13, 1, 20, 'w').v_line(x + 14, 1, 20, 'v')
    c.box(0, 12, 95, 31, 'K', '*').rect(1, 1, 14, 20, '*').rect(81, 1, 94, 20, '*').v_line(94, 1, 20, 'v').rect(13, 1, 14, 11, 'v').h_line(1, 94, 20, 'v').h_line(0, 95, 21, 'K')
    c.rect(1, 22, 94, 29, a).rect(1, 28, 94, 29, b).h_line(0, 95, 30, d)
    for x in (16, 32, 63, 79):
        c.v_line(x, 23, 29, b)
    c.box(33, 13, 62, 30, 'K', 'w').h_line(34, 61, 14, '*')
    for x in ((41, 54) if two else (47.5,)):
        ellipse(c, x, 21.5, 6.2, 6.2, 'K'), c.fill(oval(x, 21.5, 5.2, 5.2), lambda u, v: 'r' if v < 21 else 'K' if v < 23 else '*'), c.rect(int(x) - 1, 20, int(x) + 1, 23, 'K').rect(int(x), 21, int(x), 22, '*')
    return c.box(66, 10, 77, 17, 'K', 'V').rect(67, 11, 76, 12, 'v').h_line(68, 75, 15, 'g').box(17, 13, 27, 17, 'v', 'w').h_line(19, 25, 15, 'v')


def sofa(s, bank, colours):
    """three wide and two high: a low back, two arms, three cushions"""
    a, b, d = colours
    c = s.paper(3, 2, bank)
    c.box(3, 2, 44, 20, 'K', a).h_line(4, 43, 3, 'w').rect(4, 14, 43, 19, b)
    c.box(3, 14, 44, 28, 'K', b).rect(8, 15, 39, 21, a).h_line(8, 39, 15, 'w').h_line(4, 43, 22, d).rect(4, 26, 43, 27, d)
    for x in (18, 29):
        c.v_line(x, 4, 13, b).v_line(x, 15, 21, d)
    for x in (0, 40):
        c.box(x, 8, x + 7, 28, 'K', a).h_line(x + 1, x + 6, 9, 'w').v_line(x + 6, 10, 27, b).rect(x + 1, 20, x + 6, 27, b).h_line(x + 1, x + 6, 19, d)
    return c.box(2, 28, 5, 30, 'K', 'V').box(42, 28, 45, 30, 'K', 'V')


def tree(s, bank):
    """a clipped ball in a pot, one wide and two high"""
    c = s.paper(1, 2, bank)
    c.fill(oval(7.5, 8.5, 7.4, 8.4), 'K').fill(oval(7.5, 8.5, 6.4, 7.4), 'T').fill(oval(6.3, 7.2, 4.8, 5.4), lambda x, y: 't' if (x + 2 * y) % 5 else 'T')
    return c.rect(6, 16, 9, 17, 'K').box(2, 17, 13, 30, 'K', 'u').h_line(3, 12, 18, 'U').rect(10, 19, 12, 29, 'U')


def make(general):
    del general
    s = hall('Rosehall', {'night': lay(ORDER, NIGHT), 'glow': lay(BED, GLOW), 'club night': lay(CLUB, CLUB_NIGHT), 'day': lay(ORDER, DAY), 'bloom': lay(BED, BLOOM), 'club': lay(CLUB, CLUB_DAY)})
    for look, wall, flat, light, garden, club, end in (('night', 'L', '.', '_', 'glow', 'club night', ''), ('day', 'W', ',', '-', 'bloom', 'club', ' by day')):
        s.wall(look, wall, 'the wall' + end, look, wall_top, wall_mid, wall_low)
        size = [[s.square(look, lambda x, y, i=i, j=j: floor_at(x + i * 16, y + j * 16)) for i in range(4)] for j in range(4)]
        s.letters[flat] = {'name': 'the floor' + end, 'carpet': size}
        s.grounds[look] = s.under[look, 'floor'] = s.under[look, 'open'] = s.words(size[0][2])
        s.letters[light] = by_neighbours(s, look, strip(s, look), 'a line of light in the floor, walked on' + end, look, solid=False)
        r = [look]
        s.put('bed of flowers' + end, bed(s, garden), r, solid=[[int(((x * 16 + 7.5 - 79.5) / 60) ** 2 + ((y * 16 + 7.5 - 64) / 44) ** 2 < 1.02) for x in range(10)] for y in range(8)])
        s.put('rose on the wall' + end, big_rose(s, look), r, wall=3)
        s.put('pillar' + end, pillar(s, look), r, wall=3, shadow=False)
        for name, how in (('lift', {}), ('lift, open', {'open_': True}), ('battle lift', {'battle': True})):
            s.put(name + end, lift(s, look, **how), r, wall=3, solid=[[1] * 3, [1] * 3, [1, 0, 1]], door=[1, 2], way={(1, 2): WAY})
        for name, two in (('red counter', False), ('blue counter', True)):
            s.put(name + end, counter(s, club, two), r, solid=[[1, 0, 0, 0, 0, 1], [1] * 6], way={(x, 1): 0x80 for x in range(1, 5)})
        s.put('red sofa' + end, sofa(s, club, 'rRD'), r, shadow=False)
        s.put('blue sofa' + end, sofa(s, club, 'bBN'), r, shadow=False)
        s.put('clipped tree' + end, tree(s, garden), r, over=1, shadow=False)
        s.mat(look, 'K', 's', 'g', 'G', look)
        for m in ('mat', 'wide mat') if end else ():
            s.things[m + end] = s.things.pop(m)
        for m in ('mat', 'wide mat') if not end else ():
            s.things[m + ' by night'] = s.things.pop(m)
    for m in ('mat', 'wide mat'):
        s.things[m] = s.things.pop(m + ' by night')
    return s, NOTES


NOTES = """GalarRosehall: the hall and the lift hall of the ROSE TOWER. Primary Building: sheet ["hoenn","GalarRosehall","Building"].
Night: L wall, three rows; . black floor; _ a line of light in the floor, 1 wide, walked on. Day: W , - are the same. Every stamp is there twice: 'lift' and 'lift by day'.
'bed of flowers' 10x8 with its light on the floor: lay it on even x and even y. On the wall's first row: 'rose on the wall' 5x3, 'pillar' 1x4, 'lift', 'lift, open', 'battle lift' 3x3 (way through (1,2)).
'red counter', 'blue counter' 6x2: the clerk stands in the first row, one talks across. 'red sofa', 'blue sofa' 3x2, 'clipped tree' 1x2, 'mat', 'wide mat'."""
