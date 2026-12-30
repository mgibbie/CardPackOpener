"""KalosGymstars: the gym of ANISTAR. A plain small room, a door full of night, and behind it paths of light round a planet."""
import math

import gymkit as k
from grounds import E, N, S, W, cut_corner, depth, letter

PALETTES = {
    'room': 'K 302848 a f8f0e0 b e8d8c0 c c8b098 d 987880 e 685068 f d8d0e0 F c0b8d0 g a098b8 G 807898 p a888d8 P 8060b8 q 584088 y f8d870 Y c89840',
    'night': 'K 101030 k 181840 s 282858 S 4858a8 l 284898 L 3878d0 m 60b8f8 w e0f8ff y f8e088 r d8a868 R 986048 o e89070 O b86060 q 703858 v 9870d8',
    'gear': 'K 282040 a f8f8ff b d0d0f0 c 9898c8 d 606098 p c0a0f0 P 8860c0 q 503880 y f8e070 Y d0a038 t 80e0f0 T 3890c0 r f08898 e b08860 o 704838',
}


def boards(x, y):
    return 'g' if x == 15 or y == 15 else 'f' if x == 0 or y == 0 else 'F'


def carpet(x, y, near):
    d, _ = depth(x, y, near)
    return 'K' if d == 0 else 'y' if d == 2 else 'P' if d < 4 else 'P' if (x % 8, y % 8) in ((3, 3), (4, 3), (3, 4), (4, 4)) else 'p'


def light(x, y, near):
    """a path of glass with light in its edges"""
    if cut_corner(x, y, near, 3):
        return 'k'
    d, _ = depth(x, y, near)
    if d < 4:
        return 'lmwm'[d]
    a, b = abs(x - 7.5), abs(y - 7.5)
    return 'm' if 2 < a + b <= 4 else 'L' if a + b <= 2 or a + b > 12 else 'l'


def star(c, x, y, size, a='w', b='S'):
    c.dot(x, y, a)
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        for i in range(1, size):
            c.dot(x + dx * i, y + dy * i, a if i < size - 1 else b)
    return c


def sky(s):
    out = []
    for some in ((), ((4, 5, 1, 'S'), (12, 11, 1, 's')), ((10, 4, 1, 'm'), (3, 12, 1, 's')), ((7, 8, 3, 'w'),), (), ((13, 3, 1, 'S'), (5, 10, 1, 'S')), (), ((4, 12, 1, 'y'), (11, 6, 1, 's')), (), ((8, 5, 2, 'm'),), ((2, 3, 1, 'S'),), ()):
        c = s.canvas(1, 1, 'night').fill(lambda x, y: True, 'k')
        for x, y, size, a in some:
            star(c, x, y, size, a)
        out.append(s.ground_tile([k.Layer(c, 'night')], 0, None))
    return out


def make(general):
    s = k.Hall('Gymstars', PALETTES)
    s.mass('room', 'KccbaaabdeK')
    s.wall('room', (lambda x, y: 'K' if y == 0 else 'q' if y < 3 else 'P' if y < 6 else 'q' if y == 6 else 'd' if y == 7 else 'b' if x % 8 == 7 else 'a',
                    lambda x, y: 'b' if x % 8 == 7 else 'a',
                    lambda x, y: ('b' if x % 8 == 7 else 'a') if y < 6 else 'K' if y in (6, 15) else 'c' if y == 7 else 'd' if x % 16 in (0, 15) else 'P' if y in (8, 13) else 'p' if y < 13 else 'q'))
    s.floor('room', boards, {'f': 'F', 'F': 'g', 'g': 'G'}, name='plain floor', joins='c', deep=(8, 6))
    s.letters['c'] = letter(s, 'violet carpet with a gold line, 2 wide or more', 'room', s.pal['room'][0], carpet, ground=None)
    s.grounds['carpet'] = s.words(s.letters['c']['blob'][4])
    s.letters['s'] = {'name': 'night full of stars, not walked', 'solid': True, 'fill': sky(s)}
    s.grounds['night'] = s.words(s.letters['s']['fill'][0])
    s.letters['l'] = letter(s, 'path of light over nothing, 1 wide or more', 'night', s.pal['night'][0], light, ground=None)
    s.grounds['light'] = s.words(s.letters['l']['blob'][4])
    doors(s)
    heaven(s)
    furniture(s)
    return s, ('The gym of ANISTAR. The room: M the wall from above, W its face (3 rows, the door of night fills them), . the floor, c the carpet. The hall of stars: s the night (solid), l a path of light, 1 wide or more. '
               'No walls there: the night itself is the edge, to the last row of the map.')


def arch(c, x0, y0, w, h, void, rim):
    """a round-headed opening; void(x, y) paints what is behind"""
    r = w / 2
    cx = x0 + r - .5

    def inside(x, y, m):
        return x0 + m <= x <= x0 + w - 1 - m and (y >= y0 + r or (x - cx) ** 2 + (y - y0 - r) ** 2 <= (r - m) ** 2) and y0 + m <= y <= y0 + h - 1
    for m, a in rim:
        c.fill(lambda x, y: inside(x, y, m), a)
    return c.fill(lambda x, y: inside(x, y, rim[-1][0] + 1), void)


def doors(s):
    for name, bank, rim, grounds in (('door full of night', 'night', ((0, 'K'), (1, 'y'), (2, 'y'), (3, 'r'), (4, 'R'), (5, 'K')), ('top', 'mid', 'low')),
                                     ('gate of light', 'night', ((0, 'l'), (1, 'L'), (2, 'm'), (3, 'w'), (4, 'm'), (5, 'L')), ('night', 'night', ('night', 'light', 'night')))):
        l = s.layer(3, 3, bank)
        c = l.canvas
        arch(c, 2, 1, 44, 47, 'k', rim)
        k.even(c)
        if name == 'door full of night':
            for x, y, size, a in ((15, 16, 3, 'w'), (31, 11, 2, 'y'), (22, 9, 1, 'm'), (35, 24, 1, 'w'), (12, 27, 1, 'S'), (27, 29, 2, 'm'), (18, 36, 1, 'y'), (34, 38, 1, 'S'), (24, 20, 1, 'S')):
                star(c, x, y, size, a)
            c.rect(8, 44, 39, 47, 'l').h_line(8, 39, 44, 'm').h_line(12, 35, 45, 'L')      # the light that comes out on the floor
        else:
            for i, a in enumerate('sSlL'):                                                    # the room shines behind it
                k.ellipse(c, 23.5, 32, 12 - i * 3, 14 - i * 3, a)
            c.fill(lambda x, y: y > 40 and 8 <= x <= 39, lambda x, y: 'L' if y < 43 else 'm' if y < 46 else 'w')
        s.put(name, l, grounds, [[1, 1, 1], [1, 1, 1], [1, 0, 1]], door=(1, 2), behaviour={(1, 2): 0x60},
              note='3 x 3, in a wall of 3 rows' if bank == 'night' and grounds[0] == 'top' else '3 x 3; the way back; a path of light 1 wide goes on below its middle')
    l = s.layer(3, 3, 'gear')                             # the sign in the carpet
    c = l.canvas
    k.ellipse(c, 23.5, 23.5, 22, 22, 'q'), k.ellipse(c, 23.5, 23.5, 20.6, 20.6, 'y'), k.ellipse(c, 23.5, 23.5, 18.4, 18.4, 'q')
    k.polygon(c, [(23.5 + (17.5 if i % 2 == 0 else 8) * math.sin(math.pi * i / 8), 23.5 - (17.5 if i % 2 == 0 else 8) * math.cos(math.pi * i / 8)) for i in range(16)], 'P')
    c.fill(lambda x, y: (x - 23.5) ** 2 / 169 + abs(y - 23.5) / 7.5 < 1, 'K')
    c.fill(lambda x, y: (x - 23.5) ** 2 / 140 + abs(y - 23.5) / 6 < 1, 'a')
    k.ellipse(c, 23.5, 23.5, 5, 5, 'P'), k.ellipse(c, 23.5, 23.5, 2.4, 2.4, 'K'), k.even(c), c.dot(22, 21, 'a').dot(21, 22, 'a')
    s.put('sign in the carpet', l, ('carpet',) * 3, [[0] * 3] * 3, note='an open eye in a star, walked on; the script may drop the player from its middle tile')
    for name, a, b in (('warp of light, gold', 'y', 'r'), ('warp of light, rose', 'o', 'O'), ('warp of light, violet', 'v', 'S')):
        l = s.layer(1, 1, 'night')
        c = l.canvas
        c.rect(0, 0, 15, 15, 'l'), k.ellipse(c, 7.5, 7.5, 7.9, 7.9, 'L'), k.ellipse(c, 7.5, 7.5, 6.6, 6.6, b), k.ellipse(c, 7.5, 7.5, 5.2, 5.2, a), k.ellipse(c, 7.5, 7.5, 3.6, 3.6, 'w'), k.ellipse(c, 7.5, 7.5, 1.6, 1.6, a)
        s.put(name, l, ('light',), [[0]], door=(0, 0), behaviour={(0, 0): 0x67}, note='a warp panel; name both of a pair as doors of the plan')


def world(c, cx, cy, r, bands, ink):
    """a round planet with bands, lit from the upper left: bands = [(up to this y from -1 to 1, light, dark)]"""
    def colour(dx, dy, d):
        if d > 1 - 1.2 / r:
            return ink
        v = dy / r + .12 * (dx / r) ** 2 + .03 * math.sin(dx / 4)
        lit, dark = next((a, b) for y, a, b in bands if v <= y)
        shade = math.hypot(dx + r * .42, dy + r * .42) / r
        return dark if shade > 1.02 else lit
    return k.ellipse(c, cx, cy, r, r, colour)


def heaven(s):
    l = s.layer(11, 8, 'night')                           # the planet and its ring
    c = l.canvas
    cx, cy, r, slope = 87.5, 63.5, 46, -.2

    def ring(front):
        def inside(x, y):
            d = math.hypot(x - cx, (y - cy - slope * (x - cx)) * 3.9)
            return 60 < d < 86 and (y - cy - slope * (x - cx) > 0) == front

        def colour(x, y):
            d = math.hypot(x - cx, (y - cy - slope * (x - cx)) * 3.9)
            return 'R' if d > 84 or d < 62 else 'R' if 71 < d < 73.5 else 'y' if 73.5 <= d < 80 else 'r'
        c.fill(inside, colour)
    ring(False)
    world(c, cx, cy, r, ((-.72, 'r', 'R'), (-.45, 'o', 'O'), (-.3, 'y', 'r'), (.02, 'o', 'O'), (.14, 'r', 'R'), (.5, 'o', 'O'), (.66, 'y', 'r'), (9, 'O', 'q')), 'K')
    k.ellipse(c, 104, 47, 8, 4, 'O'), k.ellipse(c, 103, 46.4, 6, 2.6, 'r')
    c.fill(lambda x, y: abs((y - cy - slope * (x - cx)) * 3.9) < 70 and (x - cx) ** 2 + (y - cy) ** 2 < (r - 1.5) ** 2 and 86 <= math.hypot(x - cx, (y - 3 - cy - slope * (x - cx)) * 3.9) + 3 < 0, 'q')
    ring(True)
    s.put('great planet with its ring', l, ('night',) * 8, note='11 x 8, in the night; the middle of the hall')
    l = s.layer(4, 4, 'night')
    c = l.canvas
    world(c, 31.5, 31.5, 27, ((-.5, 'm', 'L'), (-.2, 'w', 'm'), (.1, 'L', 'l'), (.3, 'm', 'L'), (.6, 'L', 'l'), (9, 'l', 's')), 'K')
    s.put('blue planet', l, ('night',) * 4)
    l = s.layer(2, 2, 'night')
    c = l.canvas
    k.ellipse(c, 15.5, 15.5, 14, 14, lambda dx, dy, d: 'K' if d > .92 else 'w' if math.hypot(dx + 5, dy + 4) < 12 else 'm')
    for x, y, r in ((11, 11, 3), (19, 17, 2.4), (11, 20, 2)):
        k.ellipse(c, x, y, r, r, 'm'), k.ellipse(c, x + .6, y + .6, r - 1, r - 1, 'L')
    s.put('moon', l, ('night',) * 2)
    l = s.layer(3, 3, 'night')                            # a crescent
    c = l.canvas
    c.fill(lambda x, y: math.hypot(x - 23, y - 24) < 20 and math.hypot(x - 31, y - 20) > 17, lambda x, y: 'y' if math.hypot(x - 23, y - 24) < 17 and math.hypot(x - 31, y - 20) > 18.4 else 'r')
    star(c, 34, 17, 4, 'w', 'm')
    s.put('crescent and star', l, ('night',) * 3)
    l = s.layer(5, 4, 'night')                            # a whirl of stars
    c = l.canvas
    for arm in (0, math.pi):
        for i in range(150):
            t = i / 150 * 5.2
            r = 3 + t * 6.6
            x, y = 39.5 + r * math.cos(t + arm), 31.5 + r * .62 * math.sin(t + arm)
            k.ellipse(c, x, y, 4.6 - t * .55, 3.2 - t * .4, 'S' if t > 3.4 else 'v')
    for arm in (0, math.pi):
        for i in range(110):
            t = i / 110 * 4.2
            r = 3 + t * 6.6
            k.ellipse(c, 39.5 + r * math.cos(t + arm), 31.5 + r * .62 * math.sin(t + arm), 1.9 - t * .3, 1.3 - t * .2, 'w' if t < 1.6 else 'm')
    k.ellipse(c, 39.5, 31.5, 7, 5, 'y'), k.ellipse(c, 39.5, 31.5, 4.4, 3, 'w')
    s.put('whirl of stars', l, ('night',) * 4)
    for name, w, h, points in (('stars in the shape of a cup', 4, 3, ((6, 8), (18, 38), (44, 40), (57, 10), (33, 24))), ('stars in the shape of a wing', 4, 3, ((5, 38), (20, 20), (36, 28), (46, 10), (59, 6)))):
        l = s.layer(w, h, 'night')
        c = l.canvas
        joined = points[:4] + (points[4],) if 'wing' in name else points
        for (a, b), (p, q) in zip(joined, joined[1:]):
            k.line(c, a, b, p, q, .6, 'S')
        for i, (x, y) in enumerate(points):
            star(c, x, y, 3 + i % 2, 'w', 'm')
        s.put(name, l, ('night',) * h)
    l = s.layer(3, 2, 'night')
    c = l.canvas
    k.polygon(c, [(10, 20), (46, 2), (14, 26)], 'S'), k.polygon(c, [(10, 21), (36, 8), (13, 25)], 'm')
    k.ball(c, 10, 22, 5.4, 'wwmm', 'L')
    s.put('falling star', l, ('night',) * 2)


def furniture(s):
    k.statue(s, 'gear', 'abcd', 'bcd', 'K')
    k.statue(s, 'gear', 'abcd', 'bcd', 'K', ('light', 'light'), 'ball statue on the light')
    k.dais(s, 'gear', 'pPq', 'cb', 'ptT', 'K', ground='light')
    l = s.layer(2, 2, 'gear')                             # a ball of glass on a table
    c = l.canvas
    k.ellipse(c, 15.5, 19, 15, 6, 'K'), k.ellipse(c, 15.5, 18.6, 13.8, 5, 'p')
    c.fill(lambda x, y: 19 <= y < 30 + (x % 8 in (2, 3, 4, 5)) and 1 <= x <= 30 and not ((x - 15.5) / 13.8) ** 2 + ((y - 18.6) / 5) ** 2 < 1, lambda x, y: 'K' if x in (1, 30) or y > 28 + (x % 8 in (2, 3, 4, 5)) else 'q' if x % 8 in (0, 7) else 'P')
    c.box(10, 15, 21, 19, 'K', 'y'), k.ball(c, 15.5, 8.5, 8.2, 'attT', 'K')
    s.put('ball of glass on a table', l, ('floor', 'floor'), shadow=[(3, 29, 31, 31)])
    l = s.layer(2, 2, 'gear')                             # a hanging with a moon
    c = l.canvas
    c.rect(1, 1, 30, 4, 'K').rect(2, 2, 29, 3, 'y')
    c.fill(lambda x, y: 3 <= x <= 28 and 5 <= y <= 27 - abs(x - 15.5) * .45 + 4, lambda x, y: 'K' if x in (3, 28) or y > 29.4 - abs(x - 15.5) * .45 else 'y' if x in (5, 26) else 'q')
    c.fill(lambda x, y: math.hypot(x - 14.5, y - 15) < 7 and math.hypot(x - 18, y - 13) > 6, 'y')
    star(c, 20, 13, 3, 'a', 'p')
    s.put('hanging with a moon', l, ('mid', 'low'))
    l = s.layer(1, 2, 'gear')                             # a stand with a candle
    c = l.canvas
    k.ellipse(c, 7.5, 27, 6, 3, 'K'), k.ellipse(c, 7.5, 26.4, 4.8, 2, 'Y')
    c.box(6, 12, 9, 26, 'K', 'y').box(3, 10, 12, 13, 'K', 'Y').box(5, 5, 10, 10, 'K', 'a')
    k.ellipse(c, 7.5, 2.6, 2, 2.8, 'y'), c.dot(7, 3, 'a').dot(8, 3, 'a')
    s.put('candle on a stand', l, ('floor', 'floor'), [[0], [1]], over=1, shadow=[(3, 27, 14, 30)])
    l = s.layer(2, 1, 'gear')
    c = l.canvas
    k.ellipse(c, 15.5, 9, 14, 6.4, 'K'), k.ellipse(c, 15.5, 8, 12.8, 5, 'p'), k.ellipse(c, 13, 6.6, 7, 2, 'a')
    c.dot(15, 9, 'q').dot(16, 9, 'q')
    s.put('cushion', l, ('floor',), [[0, 0]], note='walked on')
