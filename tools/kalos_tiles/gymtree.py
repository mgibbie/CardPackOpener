"""KalosGymtree: the gym of COUMARINE. Platforms round the trunk of a hollow tree, and ropes to swing on from branch to branch."""
import math

import gymkit as k
from gymrink import track
from grounds import E, N, S, W, depth, letter

PALETTES = {
    'bark': 'K 302018 a e0b878 b c09058 c a07040 d 805430 e 603c24 f 482c1c g 284830 G 203c28 h 386040 p 88c858 P 509840 q 386830 y f0e088',
    'deck': 'K 382818 a f8e0a0 b e8c080 c d0a060 d b08048 e 886030 f 603c20 g 284830 G 203c28 h 386040 p a0d868 P 60a848 q 386830 r e87058',
    'gear': 'K 303030 a f8f8f0 b d8dcc8 c a8b098 d 687868 y f8e070 Y d0a038 r e87860 R a84840 p a0d868 P 60a848 q 386830 w e0b878 e b08048 o 704828',
}


def dusk(x, y):
    """the hollow under the boughs: green dark, with a few dim leaves"""
    spots = ((3, 3), (4, 2), (4, 3), (5, 2), (11, 10), (12, 10), (12, 11), (13, 11))
    return 'h' if (x, y) in spots else 'G' if (x, y - 1) in spots else 'g'


def bark(x, y):
    """bark that runs up and down, with long cracks"""
    a = (x + (1 if (y % 16) in (5, 6, 7, 8, 9) else 0)) % 8
    side = x // 8 % 2
    if a == 7 and (y + side * 7) % 16 < 12:
        return 'f'
    if a == 0:
        return 'b' if (y + side * 5) % 16 < 10 else 'c'
    if a in (3, 4) and (y + side * 8) % 16 in (3, 4, 5):
        return 'e'
    return 'c' if a < 3 else 'd' if a < 6 else 'e'


def deck(x, y, near):
    """boards laid across, a bark edge round them, a thick lip in front"""
    d, side = depth(x, y, near)
    if not near & S and y > 7:
        if not near & W and x == 0 or not near & E and x == 15:
            return 'K'
        return 'a' if y == 8 else 'd' if y < 11 else 'K' if y in (11, 15) else 'e' if (x // 4) % 2 else 'f'
    if d == 0:
        return 'K'
    if d < 3:
        return ('a', 'c')[d - 1] if side in ('n', 'w', 'nw') else ('e', 'd')[d - 1]
    return plank(x, y)


def plank(x, y):
    if y % 8 == 7:
        return 'd'
    if y > 8 and x == 11 or (x, y) in ((9, 9), (13, 9)):
        return 'd'
    return 'c' if (x, y) in ((7, 3), (8, 3), (9, 3), (1, 11), (2, 11), (3, 11)) else 'b'


def make(general):
    s = k.Hall('Gymtree', PALETTES)
    s.mass('bark', 'KfedcbccdeK')
    s.wall('bark', (lambda x, y: 'K' if y == 0 else 'f' if y < 3 else 'e' if y == 3 else bark(x, y),
                    bark,
                    lambda x, y: bark(x, y) if y < 10 else 'K' if y == 15 else 'q' if y == 14 or (x * 3 + y * 5) % 7 < 3 else 'P'))
    s.grounds['dusk'] = s.words(s.paint('deck', dusk))
    s.grounds['deck'] = s.words(s.paint('deck', plank))
    s.floors['deck'] = 'deck', plank, {'a': 'b', 'b': 'c', 'c': 'd', 'd': 'e'}, (6, 4)
    s.letters['g'] = {'name': 'the green hollow below, not walked', 'fill': [s.paint('deck', dusk)], 'solid': True}
    s.letters['.'] = letter(s, 'platform of boards, any shape from 2 wide', 'deck', s.pal['deck'][0], deck, ground=None, joins='')

    def moss(x, y, near):
        d, side = depth(x, y, near)
        r = (x * 5 + y * 3) % 7
        return 'q' if d == 0 and not near & S and y > 8 else 'P' if d < 2 or r == 0 else 'p' if (x + y * 2) % 9 == 0 else 'P' if (x // 2 + y // 2) % 5 == 0 else 'p'
    s.floor('deck', lambda x, y: 'q' if (x, y) in ((4, 5), (5, 6), (6, 5), (12, 12), (13, 13), (11, 13)) else 'p' if (x, y) in ((4, 4), (6, 4), (12, 11), (2, 13), (10, 3)) else 'P', {'P': 'q', 'p': 'P', 'q': 'h'}, c='m', name='moss at the foot of the tree', key='moss', joins='', deep=(8, 6))
    s.grounds['floor'], s.floors['floor'] = s.grounds['moss'], s.floors['moss']
    s.letters['r'] = track(s, 'branch one walks along, 1 wide', 'deck', branch)

    for name, w, h, b in (('rope that swings right', 5, 2, 0x44), ('rope that swings left', 5, 2, 0x45), ('long rope that swings right', 7, 2, 0x44), ('long rope that swings left', 7, 2, 0x45),
                          ('rope that swings up', 1, 5, 0x46), ('rope that swings down', 1, 5, 0x47)):
        rope(s, name, w, h, b)
    mark(s)
    trunk(s)
    furniture(s)
    return s, ('The gym of COUMARINE. M the bark from above, W its inner face (2 or 3 rows), g the green hollow (solid), . a platform of boards over it (2 wide or more; its lip hangs in its own last row), '
               'r a branch 1 wide to walk on (one step of it between two platforms runs up and down; across needs 2), m moss on the ground floor. "print to swing from" stands at the edge of a platform, and the end of "rope that swings .." meets it over g: the rope carries the player. "slide down" does the same, 3 wide.')


def branch(x, y, near):
    v, u = (near & N or near & S), (near & W or near & E)
    best = None
    if u:
        if 3 <= y <= 12 and (u and not v or x < 8 and near & W or x > 7 and near & E):
            best = 'KabccdeeKK'[y - 3]
            if y == 12:
                best = None
            if best == 'c' and (x * 3) % 16 < 5:
                best = 'd'
    if v or not u:
        if 3 <= x <= 12 and (not u or y < 8 and near & N or y > 7 and near & S):
            w = 'KabccddeeK'[x - 3]
            best = w if not (w == 'K' and best and best != 'K') else best
    return best or dusk(x, y)


def rope(s, name, w, h, b):
    """a rope from branch to branch. The row (or column) it hangs in is open and carries the player: 0x44..0x47"""
    l = s.layer(w, h, 'gear')
    c = l.canvas
    twist = lambda v, a: 'o' if v == 'w' and a % 4 == 3 or v == 'e' and a % 4 == 1 else v
    if h == 2:
        n = w * 16
        for x in range(n):
            y = 9 + int(13 * (1 - ((x - (n - 1) / 2) / (n / 2)) ** 2))
            for i, v in enumerate('KweoK'):
                c.dot(x, y + i, twist(v, x))
        for x in (0, n - 6):
            k.slab(c, x, 6, x + 5, 16, 'r', 'r', 'R', 'K')
        open_ = [[1] * w, [0] * w]
        way = {(x, 1): b for x in range(w)}
    else:
        for y in range(h * 16):
            x = 5 + int(round(1.4 * math.sin(y * math.pi * 2 / 32)))
            for i, v in enumerate('KweoK'):
                c.dot(x + i, y, twist(v, y))
        for y in (0, h * 16 - 6):
            k.slab(c, 2, y, 13, y + 5, 'r', 'r', 'R', 'K')
        open_ = [[0]] * h
        way = {(0, y): b for y in range(h)}
    s.put(name, l, ('dusk',) * h, open_, behaviour=way, note='over g, between two platforms: %s is open and carries the player across' % ('its lower row' if h == 2 else 'it'))


def mark(s):
    for name, turn in (('print to swing from, right', 0), ('print to swing from, left', 1), ('print to swing from, up', 2)):
        l = s.layer(1, 1, 'gear')
        c = l.canvas
        c.box(1, 1, 14, 14, 'R', 'r')
        c.rect(3, 3, 12, 12, 'y')
        for sx, sy in ((5, 0), (9, 0)):                  # two soles, then turned
            for y in range(4, 12):
                for x in range(2):
                    if y == 8:
                        continue
                    a, b = sx + x + (y < 8 and sx == 9), y
                    a, b = {0: (15 - b, a), 1: (b, a), 2: (a, b)}[turn]
                    c.dot(a, b, 'K')
        s.put(name, l, ('deck',), [[0]], note='a print of two soles on a red board: a script starts the swing')


def trunk(s):
    """the great trunk in the middle: a column 6 wide, seen where it passes a platform, with roots, and a repeat between"""
    def body(x, w):
        u = (x + .5) / w * 2 - 1
        return u

    def column(c, y0, y1, w=96):
        for y in range(y0, y1):
            for x in range(4, w - 4):
                t = (x - 4) / (w - 9)
                v = bark(x % 16, y % 16)
                i = 'abcdef'.index(v)
                i += -1 if t < .3 else 0 if t < .62 else 1
                if t < .06 or t > .88:
                    i += 1
                c.dot(x, y, 'K' if x in (4, w - 5) else 'abcdef'[max(0, min(5, i))])
    l = s.layer(6, 2, 'bark')
    column(l.canvas, 0, 32)
    one = s.put('trunk', l, ('dusk', 'dusk'), note='6 wide, 2 rows that repeat: lay as many as the tree is high')
    for n in (6, 10, 16):
        s.things['trunk, %d high' % n] = {'ids': one['ids'] * (n // 2), 'solid': one['solid'] * (n // 2)}
        s.used['trunk, %d high' % n] = '6x%d' % n
    l = s.layer(8, 4, 'bark')
    c = l.canvas
    big = s.canvas(6, 4, 'bark')
    column(big, 0, 40)
    c.paste(big, 16, 0)
    for y in range(24, 62):                               # roots spread out over the ground
        q = (y - 24) / 38
        r = 44 + 18 * q ** 1.6
        for x in range(128):
            u = abs(x - 63.5)
            top = 24 + (u / 62) ** 2 * 26
            low = 40 + 14 * abs(math.sin(x * math.pi / 21.3)) + (u / 64) * 7
            if u < r and top < y < low:
                i = 'abcdef'.index(bark(x % 16, y % 16)) + (0 if x < 60 else 1)
                c.dot(x, y, 'abcdef'[min(5, i)])
    c.outline('K')
    k.ellipse(c, 63.5, 34, 13, 17, 'K'), k.ellipse(c, 63.5, 35, 11.5, 15.5, 'f')
    k.ellipse(c, 63.5, 38, 8, 11, 'K')
    s.put('foot of the trunk', l, ('dusk', 'dusk', 'moss', 'moss'), note='8 wide, roots and a hole, on m; stands under "trunk", one tile further left')
    l = s.layer(6, 3, 'bark')
    c = l.canvas
    column(c, 20, 48)
    for y in range(4, 38):                                # the broken top: rings
        for x in range(4, 92):
            d = ((x - 47.5) / 43.5) ** 2 + ((y - 20) / 16) ** 2
            if d < 1:
                r = math.sqrt(d)
                c.dot(x, y, 'K' if r > .97 else 'd' if r > .88 else 'b' if int(r * 9) % 2 else 'a')
    s.put('top of the trunk', l, ('dusk',) * 3, note='6 wide: the trunk ends here, cut, with its rings')


def furniture(s):
    k.statue(s, 'gear', 'abcd', 'bcd', 'K')
    k.dais(s, 'gear', 'wwe', 'ww', 'pPq', 'K', ground='deck')
    l = s.layer(3, 4, 'gear')                             # a slide of polished wood
    c = l.canvas
    for y in range(0, 60):
        for x in range(4, 44):
            c.dot(x, y, 'K' if x in (4, 9, 38, 43) else 'w' if x < 9 else 'e' if x > 38 else 'a' if x in (12, 13) and y % 16 < 11 else 'y' if x < 30 else 'Y')
    k.slab(c, 2, 52, 45, 62, 'w', 'e', 'o', 'K')
    s.put('slide down', l, ('dusk',) * 4, [[1, 0, 1]] * 4, behaviour={(1, y): 0x47 for y in range(4)}, note='3 wide, 4 high: its middle lane slides the player down; a platform above and below')
    l = s.layer(2, 2, 'gear')                             # a planter
    c = l.canvas
    k.slab(c, 2, 16, 29, 30, 'w', 'e', 'o', 'K')
    for x, y, r in ((8, 12, 7), (22, 12, 7), (15, 8, 8)):
        k.ball(c, x, y, r, 'pppPPq', 'K')
    for x, y in ((7, 9), (20, 8), (14, 4), (25, 13), (12, 14)):
        c.rect(x, y, x + 1, y + 1, 'r')
    s.put('planter with red berries', l, ('deck', 'deck'), [[0, 0], [1, 1]], over=1, shadow=[(5, 29, 31, 31)])
    l = s.layer(1, 2, 'gear')                             # a lantern on a post
    c = l.canvas
    c.box(6, 12, 9, 29, 'K', 'e').rect(4, 28, 11, 30, 'K')
    k.slab(c, 2, 1, 13, 13, 'a', 'y', 'Y', 'K')
    c.v_line(7, 2, 12, 'Y').v_line(8, 2, 12, 'Y').h_line(4, 11, 0, 'K')
    s.put('lantern', l, ('deck', 'deck'), [[0], [1]], over=1)
    for name, ink in (('leaves', 'pPq'),):                # a bough that hangs in, over the hollow
        l = s.layer(3, 2, 'gear')
        c = l.canvas
        for x, y, r in ((8, 20, 8), (24, 12, 11), (39, 19, 8), (16, 24, 7), (32, 23, 7)):
            k.ball(c, x, y, r, 'ppPPPq', 'q')
        for x, y in ((8, 17), (20, 8), (28, 13), (38, 16), (15, 22), (32, 22), (24, 18)):
            c.h_line(x, x + 2, y, 'q').dot(x + 3, y - 1, 'q')
        s.put('bough of leaves', l, ('dusk', 'dusk'), note='over g only')
