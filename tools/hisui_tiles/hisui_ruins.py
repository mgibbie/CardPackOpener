"""The rooms under the old stones: blocks laid without mortar, flagstones, a wall of worn signs, a long stair, the great tablet, pillars in the fog"""
import math

from build import Layer
from canvas import Canvas
from gymkit import ellipse, line, polygon
from hisui import LETTERS, ROCK, N, S, W, E, around, tile
import hisui_under as under
import hisui_vapour as vapour

# flagstones: two rows of slabs, the joints one step darker, a lit edge here and there
FLAGS = {
    'plain': ((0, 7, ['t' * 16]), (0, 15, ['t' * 16]), (5, 0, ['t'] * 7), (13, 8, ['t'] * 7), (6, 0, ['*** ']), (14, 8, ['**']), (0, 8, ['** '])),
    'pebbles': ((0, 7, ['t' * 16]), (0, 15, ['t' * 16]), (5, 0, ['t'] * 7), (13, 8, ['t'] * 7), (8, 2, ['u   ', ' uu ', '   u']), (3, 10, ['uu  ', '  uu'])),
    'crack': ((0, 7, ['t' * 16]), (0, 15, ['t' * 16]), (5, 0, ['t'] * 7), (13, 8, ['t'] * 7), (7, 1, ['u    ', ' u   ', ' uu  ', '   u ', '   uu', '    u'])),
    'chips': ((0, 7, ['t' * 16]), (0, 15, ['t' * 16]), (5, 0, ['t'] * 7), (13, 8, ['t'] * 7), (11, 5, ['*uu', 'uu ']), (1, 13, ['uu*'])),
}

# the wall of great blocks; letters of the bank `rock`
BLOCKS = (['bbbbbbbbbbbbbbbK', 'bcccccccccccccdK', 'bcccccccccccccdK', 'bccccccccccdccdK', 'bcccdccccccccddK', 'bccccccccccccddK', 'cddddddddddddddK', 'KKKKKKKKKKKKKKKK'],
          ['bbbbbbKbbbbbbbbb', 'cccccdKbcccccccc', 'cccccdKbcccccccc', 'cccccdKbccccccdc', 'cccccdKbcccccccc', 'ccccddKbcccccccc', 'ddddddKcdddddddd', 'KKKKKKKKKKKKKKKK'],
          ['ccccccccccccccdK', 'cdddddddddddddeK', 'cdddddddddddddeK', 'cddddddddddddeeK', 'ceeeeeeeeeeeeeeK', 'eeeeeeeeeeeeeeeK', 'ffffffffffffffff', 'KKKKKKKKKKKKKKKK'])

# 1 outline; 2-7 the stone, light to deep; 8-10 gold; 11-13 sky blue; 14 a clean grey, 15 the dark of a hole
SIGNS = {' ': 0, 'K': 1, 'a': 2, 'b': 3, 'c': 4, 'd': 5, 'e': 6, 'f': 7, 'y': 8, 'Y': 9, 'O': 10, 's': 11, 'S': 12, 'B': 13, 'w': 14, 'x': 15}
LETTERS['signs'] = SIGNS
# fog and light on the floor: 1-4 pale to thin
FOG = {' ': 0, 'w': 1, 'a': 2, 'b': 3, 'c': 4, 'g': 5, 'G': 6, 'q': 7, 'Q': 8, 'r': 9}
LETTERS['fog'] = FOG


def sign_colours(rock):
    return [rock[7]] + rock[8:14] + 'f0d880 c8a048 8c6c38 a8d8e8 68a4c4 40708c d4dce4'.split() + [rock[14]]


GLYPHS = (                                                                       # signs of our own: lines, dots and hooks cut in the stone
    ['    ff    ', '   f  f   ', '  f    f  ', '  f ff f  ', '  f    f  ', '   f  f   ', '    ff    ', '    ff    ', '  ffffff  ', '    ff    '],
    ['ff      ff', ' ff    ff ', '  ff  ff  ', '   ffff   ', '    ff    ', '    ff    ', ' ffffffff ', '    ff    ', '    ff    ', '   ffff   '],
    [' ffffff   ', ' f    f   ', ' f ff f   ', ' f f  f   ', ' f ffff   ', ' f        ', ' ffffffff ', '        f ', '  ff    f ', '  ffffff  '],
    ['    ff    ', '   f  f   ', '  f    f  ', ' f  ff  f ', 'f  f  f  f', '  f    f  ', ' f      f ', '    ff    ', '    ff    ', '          '],
    [' f  f  f  ', ' f  f  f  ', ' f  f  f  ', ' fffffff  ', '    f     ', '    f  ff ', '    f  ff ', '    f     ', '  fffff   ', '          '],
    ['  ffffff  ', ' f      f ', 'f        f', '    ff    ', '   f  f   ', '   f  f   ', '    ff    ', 'f        f', ' f      f ', '  ffffff  '],
    ['f         ', 'ff        ', 'f ff      ', 'f   ff    ', 'f     ff  ', 'f   ff    ', 'f ff    ff', 'ff      ff', 'f         ', 'f         '],
)


def glyph(c, x, y, n, worn=0):
    """one stone of the wall, 16 x 16, with its sign"""
    c.rect(x, y, x + 15, y + 15, 'c').h_line(x, x + 15, y, 'b').v_line(x, y, y + 15, 'b').h_line(x, x + 15, y + 15, 'e').v_line(x + 15, y, y + 15, 'e')
    for j, row in enumerate(GLYPHS[n % len(GLYPHS)]):
        for i, q in enumerate(row):
            if q == 'f' and not (worn and (i * 7 + j * 5 + n) % 6 == 0):
                c.dot(x + 3 + i, y + 3 + j, 'f')
                if j + 1 >= 10 or GLYPHS[n % len(GLYPHS)][j + 1][i] == ' ':
                    c.dot(x + 3 + i, y + 4 + j, 'a')                              # the cut's lower lip takes the light
    return c


def wall_of_signs(whole=False):
    """10 x 5, to stand with its foot on the wall's foot: three rows of eight signs between two ledges, one stone of them missing"""
    c = Canvas(160, 80, SIGNS)
    c.rect(0, 0, 159, 79, 'K').rect(1, 1, 158, 78, 'd')
    c.rect(1, 1, 158, 5, 'b').h_line(1, 158, 1, 'a').h_line(1, 158, 6, 'f').rect(1, 7, 158, 13, 'c').h_line(1, 158, 14, 'e').h_line(8, 151, 15, 'K')
    for x0 in (1, 152):                                                          # two posts
        c.rect(x0, 7, x0 + 6, 70, 'c').v_line(x0, 7, 70, 'b').v_line(x0 + 6, 7, 70, 'e')
        for y in (22, 38, 54):
            c.h_line(x0, x0 + 6, y, 'e').h_line(x0, x0 + 6, y + 1, 'b')
    c.v_line(8, 15, 64, 'K').v_line(151, 15, 64, 'K').rect(9, 16, 150, 63, 'e')
    for j in range(3):
        for i in range(9):
            glyph(c, 8 + i * 16, 16 + j * 16, (i * 3 + j * 5 + i * j) % 7, (i + 2 * j) % 4 == 0)
    if not whole:                                                                # the one that is gone
        x, y = 8 + 5 * 16, 32
        c.rect(x, y, x + 15, y + 15, 'x').h_line(x, x + 15, y + 15, 'd').h_line(x, x + 15, y + 14, 'f').v_line(x, y, y + 13, 'K').h_line(x, x + 15, y, 'K')
    c.rect(1, 64, 158, 70, 'c').h_line(1, 158, 64, 'a').h_line(1, 158, 71, 'f').rect(1, 72, 158, 78, 'e').h_line(1, 158, 79, 'K')
    for x in range(24, 150, 24):
        c.v_line(x, 65, 70, 'e').v_line(x + 12, 72, 78, 'f')
    return c


def tablet():
    """the great tablet, 4 x 5: cut by hands of long ago, a round of sky blue over a stair of gold, and rows of small signs"""
    c = Canvas(64, 80, SIGNS)
    polygon(c, [(4, 74), (4, 10), (12, 2), (51, 2), (59, 10), (59, 74)], 'K'), polygon(c, [(5, 73), (5, 10), (12, 3), (51, 3), (58, 10), (58, 73)], 'c')
    line(c, 5, 10, 12, 3, 0, 'a'), c.h_line(12, 51, 3, 'a'), c.v_line(5, 10, 70, 'a'), c.v_line(6, 10, 70, 'b'), c.v_line(58, 11, 70, 'e'), c.v_line(57, 11, 70, 'd')
    c.outline_box = None
    for x0, y0, x1, y1 in ((11, 9, 52, 9), (11, 65, 52, 65)):
        c.h_line(x0, x1, y0, 'e').h_line(x0, x1, y0 + 1, 'b')
    c.v_line(11, 9, 65, 'e').v_line(52, 9, 65, 'e')
    ellipse(c, 31.5, 25, 12.6, 12.6, 'B'), ellipse(c, 31.5, 25, 11.4, 11.4, 'S'), ellipse(c, 31.5, 25, 8, 8, 'c'), ellipse(c, 31.5, 25, 6.4, 6.4, 'S'), ellipse(c, 31.5, 25, 3, 3, 'Y'), ellipse(c, 31, 24.4, 1.5, 1.5, 'y')
    for a in range(8):
        x, y = 31.5 + 9.6 * math.cos(a * math.pi / 4), 25 + 9.6 * math.sin(a * math.pi / 4)
        c.dot(round(x), round(y), 's').dot(round(x) - 1, round(y), 's')
    for n in range(5):                                                           # the stair of gold that leads up to it
        r = 4 + n * 3
        c.rect(32 - r, 41 + n * 3, 31 + r, 42 + n * 3, 'Y').h_line(32 - r, 31 + r, 41 + n * 3, 'y').h_line(32 - r, 31 + r, 43 + n * 3, 'O')
    for y in (58, 62):
        for x in range(14, 50, 5):
            c.h_line(x, x + 1 + (x + y) % 3, y, 'f').h_line(x, x + 1 + (x + y) % 3, y + 1, 'b')
    for x, y, k in ((38, 20, 'c'), (26, 31, 'c'), (39, 47, 'c'), (22, 53, 'd'), (41, 54, 'c'), (28, 45, 'c')):           # where the paint has gone
        c.dot(x, y, k).dot(x + 1, y, k).dot(x, y + 1, k)
    for (x, y), (u, v) in (((52, 12), (47, 19)), ((47, 19), (49, 26)), ((14, 60), (19, 52))):
        line(c, x, y, u, v, 0, 'f')
    c.rect(1, 70, 62, 79, 'K').rect(2, 71, 61, 73, 'a').rect(2, 74, 61, 78, 'd').h_line(2, 61, 78, 'f').v_line(61, 74, 78, 'f')
    return c


def block(open_=False):
    """a low block, 2 x 2, with a hollow the size of a hand in its top; open_: light in the hollow"""
    c = Canvas(32, 32, SIGNS)
    c.rect(2, 8, 29, 30, 'K').rect(3, 9, 28, 20, 'b').h_line(3, 28, 9, 'a').v_line(3, 9, 20, 'a').h_line(3, 28, 21, 'f').rect(3, 22, 28, 29, 'd').v_line(3, 22, 29, 'c').v_line(28, 22, 29, 'e').h_line(3, 28, 29, 'f')
    ellipse(c, 15.5, 15, 7.4, 4, 'e'), ellipse(c, 15.5, 15.4, 6.2, 3, 'S' if open_ else 'f')
    if open_:
        ellipse(c, 15.5, 15.4, 4, 1.8, 's'), ellipse(c, 15.5, 15.2, 1.8, .8, 'w')
    for x in (8, 14, 20):
        c.h_line(x, x + 3, 25, 'f').h_line(x, x + 3, 26, 'b')
    return c


def column(state='whole'):
    """a pillar of dark rock with flutes: whole 2 x 4, broken 2 x 3; the drum that fell from it 2 x 2"""
    ink = 'abcdef'
    h = {'whole': 64, 'broken': 48}[state]
    c = Canvas(32, h, SIGNS)
    for x in range(32):
        f = (x - 15.5) / 10.6
        flute = 'bacbcddecdeef'
        if abs(f) <= 1:
            top = 8 if state == 'whole' else (9, 9, 10, 10, 9, 11, 14, 14, 13, 15, 18, 19, 19, 17, 17, 16, 14, 14, 15, 18, 21, 21)[x - 5]
            for y in range(top, h - 7):
                k = ink[min(5, int((f + 1) * 2.1) + ((x - 5) % 4 == 3))]
                c.dot(x, y, 'K' if abs(f) > .92 else k)
            if state == 'broken' and abs(f) < .92:
                for y in range(4):
                    c.dot(x, top + y, 'a' if y < 2 else 'b')
                c.dot(x, top - 1, 'K').dot(x, top + 4, 'f')
    c.rect(3, h - 9, 28, h - 1, 'K').rect(4, h - 8, 27, h - 6, 'b').h_line(4, 27, h - 8, 'a').rect(4, h - 5, 27, h - 2, 'd').v_line(27, h - 8, h - 2, 'e')
    if state == 'whole':
        c.rect(2, 0, 29, 10, 'K').rect(3, 1, 28, 5, 'b').h_line(3, 28, 1, 'a').v_line(3, 1, 5, 'a').h_line(3, 28, 6, 'f').rect(3, 7, 28, 9, 'd')
    return c


def drum():
    """a piece of a pillar on its side, 2 x 1.5 in 2 x 2"""
    c = Canvas(32, 32, SIGNS)
    for y in range(11, 30):                                                      # the length of it, its fluted side in long lines
        k = 'K' if y in (11, 29) else 'abbcbccdcddeedeff'[y - 12]
        c.h_line(6, 24, y, 'f' if (y - 12) % 4 == 3 and y < 27 else k)
    for y in range(12, 29):                                                      # where it broke: a jagged end
        n = (6, 5, 5, 4, 3, 3, 4, 4, 2, 2, 3, 5, 5, 4, 4, 5, 6)[y - 12]
        c.h_line(n, 6, y, 'c' if y < 19 else 'd').dot(n - 1, y, 'K')
    ellipse(c, 25, 20, 5.4, 9.8, 'K'), ellipse(c, 25, 20, 4.4, 8.8, 'c'), ellipse(c, 24.6, 19, 2.8, 6.2, 'b')
    return c


def arch(shut=False):
    """an arch of three great stones in the wall, 3 x 2 over `W`; shut, a slab stands in it"""
    c = Canvas(48, 32, ROCK)
    c.rect(0, 0, 47, 31, 'K').rect(1, 1, 46, 30, 'c')
    c.rect(1, 1, 46, 8, 'b').h_line(1, 46, 1, 'a').h_line(1, 46, 9, 'f').v_line(17, 2, 8, 'e').v_line(30, 2, 8, 'e')
    c.v_line(1, 1, 30, 'a').v_line(12, 10, 30, 'e').v_line(35, 10, 30, 'b').v_line(46, 2, 30, 'e').h_line(1, 12, 20, 'e').h_line(1, 12, 21, 'b').h_line(35, 46, 20, 'e').h_line(35, 46, 21, 'b')
    c.rect(13, 10, 34, 31, 'K').rect(14, 11, 33, 31, 'x').rect(14, 29, 33, 31, 'f')
    if shut:
        c.rect(14, 12, 33, 31, 'd').h_line(14, 33, 12, 'b').v_line(14, 12, 30, 'c').v_line(33, 12, 30, 'f').h_line(14, 33, 31, 'K')
        for y in range(16, 28):
            for x in range(17, 31):
                d = math.hypot(x - 23.5, y - 21.5)
                if 4.4 < d < 5.6 or d < 1.6:
                    c.dot(x, y, 'f')
    return c


def gate_beside():
    """the same arch as one sees it from its side, 1 x 4, for a way out to the W or E: two posts, the stone over them hides who walks under"""
    c = Canvas(16, 64, ROCK)
    c.rect(1, 0, 14, 44, 'K').rect(2, 1, 13, 43, 'b').v_line(2, 1, 43, 'a').v_line(13, 1, 43, 'd').h_line(2, 13, 14, 'e').h_line(2, 13, 29, 'e').h_line(2, 13, 15, 'a').h_line(2, 13, 30, 'a')
    c.rect(1, 45, 14, 63, 'K').rect(2, 45, 13, 62, 'd').h_line(2, 13, 45, 'f').v_line(2, 46, 62, 'c').v_line(13, 46, 62, 'e').h_line(2, 13, 54, 'f').h_line(2, 13, 62, 'f')
    return c


def fog(w, h, seed=0):
    """fog that lies on the floor. One walks through it"""
    return vapour.bank_of_fog(w * 16, h * 16, FOG, 'abc', seed)


def shadow():
    """a shadow on the floor and nobody who throws it, 9 x 6: a long body, a crown, six legs, two ragged wings. Two floor inks, nothing else"""
    c = Canvas(144, 96, ROCK)
    mx = 71.5
    body = [(72, 10, 8), (71, 24, 6), (73, 38, 9), (72, 52, 10), (70, 66, 8), (73, 78, 6), (80, 88, 4), (92, 92, 2)]
    for (x0, y0, r0), (x1, y1, r1) in zip(body, body[1:]):
        for i in range(21):
            t = i / 20
            ellipse(c, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r0 + (r1 - r0) * t, r0 + (r1 - r0) * t, 'v')
    for s in (-1, 1):
        q = lambda x: mx + s * x
        polygon(c, [(q(5), 6), (q(14), 0), (q(9), 12)], 'v'), polygon(c, [(q(6), 14), (q(17), 13), (q(7), 19)], 'v')
        for n, (y, far, foot) in enumerate(((36, 30, 48), (52, 34, 64), (66, 28, 80))):
            for k in range(41):
                t = k / 40
                x, v = q(6 + (far - 6) * t), y - 9 * math.sin(t * math.pi) + (foot - y) * t * t
                ellipse(c, x, v, 3.2 - 1.6 * t, 3.2 - 1.6 * t, 'v')
            for d in (-4, 0, 4):
                line(c, q(far), foot, q(far + 2) + d * .5, foot + 5, 0, 'v')
        polygon(c, [(q(7), 30), (q(30), 8), (q(66), 2), (q(56), 12), (q(68), 18), (q(54), 22), (q(62), 32), (q(46), 30), (q(48), 40), (q(34), 33), (q(22), 38), (q(8), 40)], 'v')
    p = c.copy()
    for y in range(96):
        for x in range(144):
            if p.get(x, y) and not (p.get(x - 1, y) and p.get(x + 1, y) and p.get(x, y - 1) and p.get(x, y + 1)):
                c.dot(x, y, 'u')
    return c


def star(w=5, h=4):
    """the light at the top of the stair, 5 x 4: a round opening with a rim of stone, white inside, and rays that break up over the rock"""
    c = Canvas(w * 16, h * 16, FOG)
    mx, my = c.w / 2 - .5, 38
    for y in range(c.h):
        for x in range(c.w):
            u, v = abs(x - mx), abs(y - my)
            d = math.hypot(u, v)
            turn = math.atan2(y - my, x - mx)
            ray = max(0, math.cos(turn * 8)) ** 6                                   # eight rays, the four upright ones long
            far = 17 + ray * (22 if max(u, v) > 3 * min(u, v) else 13)
            rim_ = 14.5 + .7 * math.sin(turn * 5) + .5 * math.sin(turn * 11)
            if d < 9:
                k = 'w'
            elif d < 11.5:
                k = 'g'
            elif d < rim_:
                k = 'G' if y < my or d < 13 else 'c'
            elif d < rim_ + 1.4:
                k = None
            else:
                k = 'g' if d < far * .72 and ray > .5 else 'G' if d < far and ((x + y) % 2 or ray > .7) and ray > .2 else None
            if k and not (d > rim_ and y >= c.h - 2):
                c.dot(x, y, k)
    return c


def rise(s, c='t', name='long stair', behaviour=0):
    """steps as wide as one likes, a kerb at both sides: every step a light edge, a tread, a dark riser"""
    def one(x, y, near):
        west, east = not near & W, not near & E
        if west and x < 5:
            return 'Kabce'[x] if y % 8 else 'Kbcde'[x]
        if east and x > 10:
            return 'edcbK'[x - 11] if y % 8 else 'fedcK'[x - 11]
        shade = west and x < 8
        return 'abbccdeK'[y % 8] if not shade else 'bccddefK'[y % 8]
    s.letters[c] = {'name': name, 'level': 0, **around(lambda near: s.ground_tile([Layer(tile(near, one, ROCK), 'rock')], behaviour, None))}
    del s.letters[c]['inner']


def depth(s, c='o', name='the dark one sees nothing in'):
    """nothing under it: the floor's edge shows its broken side, then the dark"""
    def one(x, y, near):
        if not near & N:                                       # two rows of the floor's own blocks that sink into the black
            return 'KabccdKcdeefKffx'[y] if (x + (y > 6) * 8) % 16 or y > 12 else 'K'
        if not near & W and x < 3:
            return 'Kfx'[x]
        if not near & E and x > 12:
            return 'xfK'[x - 13]
        if not near & S and y > 12:
            return 'xfK'[y - 13]
        return 'x'
    s.letters[c] = {'name': name, 'solid': True, **around(lambda near: s.ground_tile([Layer(tile(near, one, ROCK), 'rock')], 0, None)), 'joins': 'CK'}
