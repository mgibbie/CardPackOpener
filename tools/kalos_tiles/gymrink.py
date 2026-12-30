"""KalosGymrink: the gym of SHALOUR. A dark roller rink with bright rails that carry whoever steps on them."""
import math

import gymkit as k
from grounds import E, N, S, W, depth, letter

PALETTES = {
    'hall': 'K 202848 a f0f0ff b c8d0f0 c a0a8d8 d 7078b0 D 505890 f 485090 F 404880 G 303868 H 586098 y f8e078 p f080b0 P b85088 t 70e0e0 T 3898b0',
    'rail': 'K 202848 a ffffff b d8e8f8 c a0b8e0 d 6880b8 f 485090 F 404880 G 303868 H 586098 y f8e078 Y d8a840 p f080b0 P b85088 t 70e0e0 T 3898b0',
    'gear': 'K 303048 a f8f8f8 b d0d8f0 c 98a0c8 d 606890 y f8e070 Y d8a030 r f06878 R b04060 t 70d8d8 T 3898a8 w e8b888 e b07858 o 784840 p f0a8c8',
}
DARK = {'f': 'G', 'F': 'G', 'H': 'F'}


def polish(x, y):
    """polished boards laid aslant, with one gleam to a tile"""
    if (x, y) in ((3, 5), (4, 4), (5, 3), (6, 2)):
        return 'H'
    return 'F' if (x + y) % 16 in (0, 1, 2, 3, 4, 5, 6, 7) else 'f'


def bank(x, y, near):
    """the curved bank of the rink: a padded kerb, light on top"""
    d, side = depth(x, y, near)
    if not near & S and y > 8:
        return 'K' if y == 15 or (not near & W and x == 0) or (not near & E and x == 15) else 'P' if y > 12 else 'p' if y > 9 else 'a'
    return 'K' if d == 0 else 'a' if d == 1 else 'b' if d < 5 else 'c' if d == 5 else 'b'


def rails(x, y, near):
    """two bright tubes with sleepers: a rail one rides"""
    def tube(d):
        return {0: 'K', 1: 'a', 2: 't', 3: 'T', 4: 'K'}.get(d)
    ns, ew = near & N or near & S, near & E or near & W
    v = None
    if ew and not ns or not ns and not ew:
        v = tube(y - 2) or tube(y - 10)
        lo, hi = 0, 15
        v = v if lo <= x <= hi else None
        if not v and 7 <= y <= 9 and x % 8 in (3, 4):
            v = 'd'
    elif ns and not ew:
        v = tube(x - 2) or tube(x - 10)
        lo, hi = 0, 15
        v = v if lo <= y <= hi else None
        if not v and 7 <= x <= 9 and y % 8 in (3, 4):
            v = 'd'
    elif bin(near & (N | E | S | W)).count('1') == 2:    # a bend: both tubes go round the inner corner
        cx, cy = 16 if near & E else -1, 16 if near & S else -1
        r = math.hypot(x - cx, y - cy)
        for m in (13.5, 5.5):
            q = r - m
            if -2.5 <= q < 2.5:
                i = int(q + 2.5)
                v = 'KTtaK'[i] if near & S else 'KtaTK'[i]
        if not v and 8 <= r < 11 and abs(abs(x - cx) - abs(y - cy)) < 1.5:
            v = 'd'
    else:                                                # rails that meet: a turntable
        r = math.hypot(x - 7.5, y - 7.5)
        v = 'K' if 6.5 < r < 7.6 else 'a' if 5.4 < r <= 6.5 and x + y < 15 else 'c' if 5.4 < r <= 6.5 else 'b' if r <= 5.4 else None
        if r < 2.6:
            v = 'K' if r > 1.6 else 'y'
        if v is None:
            for on, a, b, far in ((near & N, x, y, y < 8), (near & S, x, y, y > 7), (near & W, y, x, x < 8), (near & E, y, x, x > 7)):
                if on and far and v is None:
                    v = tube(a - 2) or tube(a - 10)
    return v or polish(x, y)


def make(general):
    s = k.Hall('Gymrink', PALETTES)
    s.mass('hall', 'KKDcbbaacdK')
    s.wall('hall', (lambda x, y: 'K' if y == 0 else 'G' if y < 3 else 'T' if y == 3 or y == 6 else 't' if y < 6 else 'G' if y == 7 else 'D',
                    lambda x, y: 'f' if x == 15 else 'd' if x == 0 else 'D',
                    lambda x, y: ('f' if x == 15 else 'd' if x == 0 else 'D') if y < 8 else 'P' if y in (8, 11) else 'p' if y < 11 else 'K' if y in (12, 15) else 'G'))
    s.floor('hall', polish, DARK, name='polished rink', joins='lr', deep=(8, 6))
    s.floor('hall', lambda x, y: ('d' if x % 8 == 7 or y % 8 == 7 else 'b' if (x // 8 + y // 8) % 2 else 'c'), {'b': 'c', 'c': 'd', 'd': 'D'}, c='s', name='the side of the rink, where shoes are allowed', key='side', deep=(8, 6))
    s.letters['b'] = letter(s, 'padded bank round the rink, 1 wide', 'hall', s.pal['hall'][0], bank, ground=None, solid=True, joins='')
    s.letters['r'] = track(s, 'rail to ride, 1 wide; bends and turntables come of themselves', 'rail', rails)
    # a painted line in the floor
    s.letters['l'] = track(s, 'line painted on the rink, walked on', 'hall', painted)
    for name, b, way in (('rail that carries right', 0x44, 'EW'), ('rail that carries left', 0x45, 'EW'), ('rail that carries up', 0x46, 'NS'), ('rail that carries down', 0x47, 'NS')):
        l = s.layer(1, 1, 'rail')
        near = {'EW': E | W, 'NS': N | S}[way]
        l.canvas.fill(lambda x, y: True, lambda x, y: rails(x, y, near))
        a = {0x44: lambda x, y: (x, y), 0x45: lambda x, y: (15 - x, y), 0x46: lambda x, y: (15 - y, x), 0x47: lambda x, y: (y, x)}[b]
        for y in range(16):
            for x in range(16):
                u, w = a(x, y)
                q = abs(w - 7.5)
                if 4 <= u <= 12 and q < 12.7 - u:
                    l.canvas.dot(x, y, 'y' if 5 <= u and q < 11.2 - u else 'K')
        s.put(name, l, ('floor',), [[0]], behaviour={(0, 0): b}, note='moves the player on by itself, in the way it faces')
    emblem(s)
    furniture(s)
    return s, ('The gym of SHALOUR. M the wall from above, W its face (2 or 3 rows, the glowing strip on top), . the polished rink, s the pale side floor with the counter, b a padded bank (solid) round the '
               'rink, r a rail (plain walking), l a painted line. The four "rail that carries" pieces go IN a run of r (the letter r under them) and slide the player that way.')


def track(s, name, bank_, draw):
    """a letter that knows only its four neighbours: 16 forms"""
    ids = {}
    for m in range(16):
        key = ''.join(c for c, b in zip('NESW', (N, E, S, W)) if m & {'N': 1, 'E': 2, 'S': 4, 'W': 8}[c])
        near = sum(b for c, b in zip('NESW', (N, E, S, W)) if c in key)
        ids[key] = s.paint(bank_, lambda x, y, near=near: draw(x, y, near), ground=None)
    return {'name': name, 'mask': ids}


def painted(x, y, near):
    on = (near & N and y < 8 or near & S and y > 7) and 6 <= x <= 9 or (near & W and x < 8 or near & E and x > 7) and 6 <= y <= 9 or 6 <= x <= 9 and 6 <= y <= 9
    return 'y' if on else polish(x, y)


def emblem(s):
    """a fist in a ring of light: the badge of the hall, painted in the middle of the rink"""
    l = s.layer(7, 7, 'rail')
    c = l.canvas.fill(lambda x, y: True, lambda x, y: polish(x % 16, y % 16))
    m = 55.5
    for r, a in ((55, 'K'), (54, 'y'), (51, 'Y'), (50, 'K'), (49, 'F')):
        k.ellipse(c, m, m, r, r, a)
    for i in range(12):                                  # rays
        t = math.pi * i / 6
        k.polygon(c, [(m + 47 * math.cos(t - .1), m + 47 * math.sin(t - .1)), (m + 47 * math.cos(t + .1), m + 47 * math.sin(t + .1)), (m + 36 * math.cos(t), m + 36 * math.sin(t))], 'T' if i % 2 else 'P')
    k.ellipse(c, m, m, 34, 34, 'K'), k.ellipse(c, m, m, 33, 33, 'p'), k.ellipse(c, m, m, 30, 30, 'P')
    for i in range(4):                                   # four fingers and a thumb
        x = 35 + i * 10
        top = 34 + (i in (0, 3)) * 2
        k.slab(c, x, top, x + 9, 60, 'a', 'b', 'c', 'K')
        c.dot(x, top, 'P').dot(x + 9, top, 'P').dot(x + 1, top + 1, 'K').dot(x + 8, top + 1, 'K')
        c.h_line(x + 2, x + 7, 47, 'c')
    k.slab(c, 35, 58, 74, 76, 'a', 'b', 'c', 'K')
    c.rect(36, 56, 73, 60, 'b').h_line(37, 73, 61, 'c')
    k.slab(c, 33, 55, 57, 65, 'a', 'b', 'c', 'K')
    c.rect(66, 63, 73, 74, 'c')
    s.put('emblem of the hall', l, ('floor',) * 7, [[0] * 7] * 7, note='7 x 7, painted on the floor, walked on')


def furniture(s):
    k.statue(s, 'gear', 'abcd', 'bcd', 'K')
    k.dais(s, 'gear', 'abc', 'bb', 'yrR', 'K')
    l = s.layer(5, 2, 'gear')                            # the skate counter
    c = l.canvas
    k.slab(c, 0, 6, 79, 30, 'a', 'w', 'e', 'K')
    c.rect(1, 7, 78, 16, 'p').h_line(1, 78, 7, 'a').h_line(1, 78, 17, 'o').h_line(1, 78, 16, 'R')
    for x in range(8, 72, 16):
        c.box(x, 20, x + 11, 27, 'e', 'w')
    for x in (8, 26):
        skate(c, x, 2)
    c.box(58, 3, 70, 13, 'K', 'c').rect(60, 5, 68, 8, 't').rect(60, 10, 68, 11, 'a')
    s.put('counter where skates are lent', l, ('side', 'side'), [[1] * 5, [1] * 5], shadow=[(3, 29, 79, 31)], behaviour={(x, 1): 0x80 for x in range(5)}, note='talked across')
    l = s.layer(3, 3, 'gear')
    c = l.canvas
    k.slab(c, 0, 2, 47, 44, 'b', 'c', 'd', 'K')
    for y in (4, 17, 30):
        c.rect(3, y, 44, y + 11, 'K').rect(3, y + 11, 44, y + 12, 'a')
        for x in (5, 18, 31):
            skate(c, x, y + 1)
    s.put('shelf of skates', l, ('mid', 'low', 'side^'), shadow=[(4, 44, 47, 46)])
    l = s.layer(3, 1, 'gear')
    k.slab(l.canvas, 1, 2, 46, 10, 'a', 't', 'T', 'K')
    for x in (4, 40):
        l.canvas.box(x, 10, x + 3, 14, 'K', 'd')
    s.put('bench', l, ('side',), shadow=[(3, 11, 47, 14)])
    for name, ground in (('cone', 'floor'),):
        l = s.layer(1, 1, 'gear')
        c = l.canvas
        k.ellipse(c, 7.5, 12.5, 6, 2.6, 'K'), k.ellipse(c, 7.5, 12, 5, 1.8, 'r')
        k.polygon(c, [(7, 0), (8, 0), (13, 12), (2, 12)], 'K'), k.polygon(c, [(7, 2), (8, 2), (11, 12), (4, 12)], 'r')
        k.polygon(c, [(9, 2), (11, 12), (9, 12)], 'R')
        c.rect(5, 6, 10, 8, 'a').rect(9, 6, 10, 8, 'c')
        s.put(name, l, (ground,), shadow=[(4, 12, 15, 14)])
    l = s.layer(3, 2, 'gear')                            # a glass ball that throws light, on the wall
    c = l.canvas
    c.box(22, 0, 25, 5, 'K', 'c')
    k.ball(c, 23.5, 17, 12, 'aabccd', 'K')
    for y in range(7, 28):
        for x in range(12, 36):
            if (x % 5 == 0 or y % 5 == 1) and (x - 23.5) ** 2 + (y - 17) ** 2 < 120:
                c.dot(x, y, 'd')
    for x, y in ((3, 8), (6, 22), (42, 6), (44, 20), (38, 28), (1, 15)):
        c.dot(x, y, 'a').dot(x - 1, y, 'y').dot(x + 1, y, 'y').dot(x, y - 1, 'y').dot(x, y + 1, 'y')
    s.put('ball of mirrors', l, ('top', 'mid'))
    l = s.layer(2, 2, 'gear')
    c = l.canvas
    k.slab(c, 2, 3, 29, 28, 'c', 'd', 'd', 'K')
    k.ellipse(c, 15.5, 19, 8, 7.6, 'K'), k.ellipse(c, 15.5, 19, 6, 5.6, 'c'), k.ellipse(c, 15.5, 19, 2.6, 2.4, 'K')
    k.ellipse(c, 15.5, 8, 3.6, 2.8, 'K'), k.ellipse(c, 15.5, 8, 1.8, 1.4, 't')
    s.put('loudspeaker', l, ('floor', 'floor'), shadow=[(5, 28, 31, 30)])


def skate(c, x, y):
    c.rect(x, y - 1, x + 6, y + 8, 'K').rect(x, y + 3, x + 11, y + 8, 'K').rect(x + 1, y + 8, x + 4, y + 10, 'K').rect(x + 7, y + 8, x + 10, y + 10, 'K')
    c.rect(x + 1, y, x + 5, y + 4, 'a').rect(x + 1, y + 4, x + 10, y + 7, 'a').rect(x + 1, y, x + 5, y, 'r').h_line(x + 6, x + 10, y + 4, 'r').h_line(x + 1, x + 10, y + 7, 'c')
    for a in (2, 8):
        c.rect(x + a, y + 8, x + a + 1, y + 9, 'y')
