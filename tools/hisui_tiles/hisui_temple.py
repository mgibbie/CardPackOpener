"""The temple at the end of the land: dark blue blocks with frost at their foot, statues of rock, steel and ice, doors with rows of signs, the
great one with seven stones, the wall with three hollows"""
import math

from canvas import Canvas
from gymkit import ellipse, line, polygon
from hisui import LETTERS, ROCK, N, S, W, E, around, rim, tile
from build import Layer
import hisui_frost as frost
import hisui_under as under

ICE = frost.ICE
SLAB = ((0, 0, ['*' * 15]), (0, 1, ['*'] * 14), (0, 15, ['t' * 16]), (15, 0, ['t'] * 15))
FLOOR = {
    'plain': SLAB,
    'pebbles': SLAB + ((8, 9, ['uu   ', '  uu ', '    u']), (4, 4, ['u'])),
    'crack': SLAB + ((4, 1, ['u    ', ' u   ', ' uu  ', '   u ', '   uu', '    u', '    u']),),
    'chips': SLAB + ((11, 12, [' MmM', 'MmmM', 'mmmm']), (2, 13, ['MM ', 'mmM'])),
}
BLOCKS = (['bbbbbbbbbbbbbbbK', 'bcccccccccccccdK', 'bcccccccccccccdK', 'bccccccccccdccdK', 'bcccdccccccccddK', 'bccccccccccccddK', 'cddddddddddddddK', 'KKKKKKKKKKKKKKKK'],
          ['bbbbbbKbbbbbbbbb', 'cccccdKbcccccccc', 'cccccdKbcccccccc', 'cccccdKbccccccdc', 'cccccdKbcccccccc', 'ccccddKbcccccccc', 'ddddddKcdddddddd', 'KKKKKKKKKKKKKKKK'],
          ['ccccccccccccccdK', 'cdddddddddddddeK', 'cdddddddddddddeK', 'cdddMdddddddddeK', 'ceeMmMeeeeMMeeeK', 'MMMmmmMMeMmmMeMM', 'mmmmmmmmMmmmmMmm', 'MmmmmmmmmmmmmmmM'])

# 1 line; rock, steel and ice, four steps each, light to deep; white; the dark
STAT = {' ': 0, 'K': 1, 'a': 2, 'b': 3, 'c': 4, 'd': 5, 'e': 6, 'f': 7, 'g': 8, 'h': 9, 'i': 10, 'j': 11, 'k': 12, 'l': 13, 'w': 14, 'x': 15}
STAT_COLOURS = '141c38 d0c0bc a08c94 746478 4c4260 c4d4ec 8ea4cc 6078a4 40527e d4f4fc 98d0ec 60a4d0 3c749c fcfeff 0a0e20'.split()
# 1 line; the pale body, four; gold, three; black bands; moss, three; stones that do not shine, two; the dark
GIGA = {' ': 0, 'K': 1, 'a': 2, 'b': 3, 'c': 4, 'd': 5, 'y': 6, 'Y': 7, 'O': 8, 's': 9, 'm': 10, 'M': 11, 'N': 12, 'r': 13, 'R': 14, 'x': 15}
GIGA_COLOURS = '1c2038 f8f8f0 dce0e4 b0b8c8 7c849c f0cc68 c09040 80582c 343850 a4bc6c 6c8c50 44604c 707888 484e60 0a0e20'.split()
LETTERS.update(stat=STAT, giga=GIGA)
MAKES = {'rock': ('abcd', 4), 'steel': ('efgh', 2), 'ice': ('ijkl', 1.35)}


def lump(c, x, y, rx, ry, inks, power=2.):
    """a rounded, blocky or pointed mass with its outline, lit from the upper left"""
    inside = lambda i, j: (abs(i - x) / rx) ** power + (abs(j - y) / ry) ** power <= 1
    for j in range(math.floor(y - ry), math.ceil(y + ry) + 1):
        for i in range(math.floor(x - rx), math.ceil(x + rx) + 1):
            if inside(i, j):
                if not (inside(i - 1, j) and inside(i + 1, j) and inside(i, j - 1) and inside(i, j + 1)):
                    c.dot(i, j, 'K')
                    continue
                f = (i - x) / rx * .8 + (j - y) / ry
                if power < 1.6:                                                   # a crystal: flat faces that meet in the middle
                    f = -.9 if i < x and j < y else .0 if j < y or i < x - rx * .3 else .95 if i > x + rx * .2 else .5
                c.dot(i, j, inks[0 if f < -.62 else 1 if f < .25 else 2 if f < .85 else 3])
    return c


FACE = {'rock': ((-4, -3), (-4, 0), (-4, 3), (0, 0), (4, -3), (4, 0), (4, 3)), 'steel': ((-2, -4), (2, -4), (-5, 0), (0, 0), (5, 0), (-2, 4), (2, 4)),
        'ice': ((0, -5), (0, 5), (0, 0), (-4, 0), (4, 0))}


def figure(make, looks):
    """a heavy figure as wide as it is high, 2 x 2; its foot stone is the row under it. looks: S, W, E or N"""
    if looks == 'E':
        c = figure(make, 'W')
        c.px[:] = c.px[:, ::-1].copy()
        return c
    c, (inks, p) = Canvas(32, 32, STAT), MAKES[make]
    q = max(p, 2)
    if looks == 'W':
        lump(c, 14, 26.5, 5, 5.4, inks, q), lump(c, 22, 26.5, 5, 5.4, inks, q)
        lump(c, 19, 13, 9.6, 12.6, inks, p if p > 1.5 else 1.7)
        if make == 'ice':
            polygon(c, [(15, 6), (18, 0), (22, 6)], 'K'), polygon(c, [(16, 6), (18, 2), (20, 6)], 'i')
        lump(c, 10.5, 18, 10.5, 4, inks, q)                                       # an arm held out to where it looks, its hand
        lump(c, 4, 18, 4, 5.2, inks, q), lump(c, 20.5, 17.4, 5, 5.4, inks, q)
        at, squash = 13, .5
    else:
        lump(c, 10.5, 26.5, 5, 5.4, inks, q), lump(c, 20.5, 26.5, 5, 5.4, inks, q)
        lump(c, 4.6, 16.5, 4.6, 8.4, inks, p if p > 1.5 else 1.5), lump(c, 26.4, 16.5, 4.6, 8.4, inks, p if p > 1.5 else 1.5)
        lump(c, 15.5, 13, 10.4, 12.6, inks, p if p > 1.5 else 1.7)
        if make == 'ice':
            polygon(c, [(11, 6), (15, -1), (20, 6)], 'K'), polygon(c, [(12, 6), (15, 1), (18, 6)], 'i')
        at, squash = 15.5, 1
    p = c.copy()
    for x in range(32):                                                           # frost lies on whatever looks up, some of it has slid off
        for y in range(26):
            if p.get(x, y) == 1 and p.get(x, y + 1) > 1 and (y == 0 or not p.get(x, y - 1)):
                n = (2, 3, 2, 1, 0, 1, 2, 2, 3, 1, 0)[(x + 3 * len(looks) + ord(make[0])) % 11]
                for v in range(1, n + 1):
                    if p.get(x, y + v) > 1:
                        c.dot(x, y + v, 'w')
                break
    for x, y in ((21, 9), (20, 10), (21, 11), (20, 12), (21, 13)) if make != 'ice' else ((20, 13), (21, 14)):          # a crack, a chip
        if p.get(x, y) > 1:
            c.dot(x, y, inks[3])
    if looks == 'N':
        c.v_line(15, 5, 20, inks[3]).v_line(16, 5, 20, inks[0])
        for y in (8, 13, 18):
            c.h_line(11, 20, y, inks[3]).h_line(11, 20, y + 1, inks[1])
        return c
    for x, y in FACE[make]:
        x, y = round(at + x * squash - .1), 12 + y if squash == 1 else 8 + round(y * .8)
        c.rect(x, y, x + (1 if squash == 1 else 0), y + 1, 'K')
    return c


def foot(turns):
    """the stone under a figure, 2 x 1, in the colours of the walls: square and fast, or a round one in a ring that lets it turn"""
    c = Canvas(32, 16, ROCK)
    if not turns:
        c.rect(1, 0, 30, 14, 'K').rect(2, 1, 29, 7, 'b').v_line(2, 1, 7, 'a').h_line(2, 29, 8, 'a').rect(2, 9, 29, 13, 'd').h_line(2, 29, 13, 'e')
        return c
    ellipse(c, 15.5, 7.5, 15.6, 7.8, 'K'), ellipse(c, 15.5, 7.2, 14.6, 6.6, 'e'), ellipse(c, 15.5, 7.2, 13.4, 5.6, 'M'), ellipse(c, 15.5, 7.2, 12, 4.6, 'K')
    ellipse(c, 15.5, 5.8, 11, 4.8, 'b'), ellipse(c, 15.5, 5, 8, 3, 'a')
    c.h_line(9, 22, 0, 'd')
    for x, y, s in ((5, 10, 1), (26, 10, -1)):                                    # two arrow heads in the ring
        c.dot(x, y, 'K').dot(x + s, y - 1, 'K').dot(x + s, y + 1, 'K').dot(x + s, y, 'K')
    return c


def statues(s):
    for make in MAKES:
        for looks, said in (('S', 'down'), ('W', 'left'), ('E', 'right'), ('N', 'up')):
            for turns in (False, True):
                a, b = Canvas(32, 48, STAT), Canvas(32, 48, ROCK)
                a.px[:32], b.px[32:] = figure(make, looks).px, foot(turns).px
                s.thing('statue of %s, looks %s' % (make, said) + (', turning foot' if turns else ''), [Layer(b, 'rock'), Layer(a, 'stat')], 1, on=True)


# ---- doors with signs ----------------------------------------------------------------------------------------------------------------------

def sign(c, x, y, make, dim=False):
    """one sign, 16 x 16: a boulder, a ring, a star of ice"""
    inks = MAKES[make][0]
    if dim:
        inks = {'rock': 'cddd', 'steel': 'ghhh', 'ice': 'klll'}[make]
    else:
        c.rect(x, y, x + 15, y + 15, 'K').rect(x + 1, y + 1, x + 14, y + 14, 'x').h_line(x + 1, x + 14, y + 14, 'h')
    m, n = x + 7.5, y + 7.5
    if make == 'rock':
        polygon(c, [(m - 5, n + 4), (m - 5, n - 1), (m - 1, n - 5), (m + 3, n - 4), (m + 5, n), (m + 5, n + 4)], inks[1])
        polygon(c, [(m - 5, n), (m - 1, n - 5), (m + 2, n - 4), (m - 2, n)], inks[0]), polygon(c, [(m + 1, n + 4), (m + 2, n), (m + 5, n), (m + 5, n + 4)], inks[2])
    elif make == 'steel':
        ellipse(c, m, n, 5.6, 5.6, inks[1]), ellipse(c, m - .6, n - .6, 4.6, 4.6, inks[0]), ellipse(c, m, n, 3.2, 3.2, inks[2]), ellipse(c, m, n, 1.6, 1.6, 'K' if not dim else 'h')
    else:
        for a in range(6):
            t = a * math.pi / 3 + math.pi / 6
            line(c, m, n, m + 5.8 * math.cos(t), n + 5.8 * math.sin(t), .5, inks[1])
        ellipse(c, m, n, 2.6, 2.6, inks[0]), ellipse(c, m, n, 1.1, 1.1, inks[2] if dim else 'w')
    return c


def pier(c, x0, x1, y0, y1):
    """a square post of blocks, frost at its foot"""
    c.rect(x0, y0, x1, y1, 'K').rect(x0 + 1, y0, x1 - 1, y1, 'c').v_line(x0 + 1, y0, y1, 'a').v_line(x0 + 2, y0, y1, 'b').rect(x1 - 3, y0, x1 - 1, y1, 'd')
    for y in range(y0 + 7, y1, 8):
        c.h_line(x0 + 1, x1 - 1, y, 'f').h_line(x0 + 1, x1 - 1, y + 1, 'b')
    for x in range(x0, x1 + 1):
        n = (3, 4, 3, 2, 2, 3, 2, 1)[x % 8]
        c.v_line(x, y1 - n, y1, 'm').dot(x, y1 - n, 'M')
    return c


def cornice(c, x0, x1, y):
    """the ledge over a door, 12 high, snow on it"""
    c.rect(x0, y, x1, y + 11, 'K').rect(x0 + 1, y + 1, x1 - 1, y + 6, 'b').rect(x0 + 1, y + 7, x1 - 1, y + 10, 'd').h_line(x0 + 1, x1 - 1, y + 7, 'f').h_line(x0 + 1, x1 - 1, y + 10, 'e')
    for x in range(x0 + 1, x1):
        n = (2, 3, 3, 2, 2, 1, 2, 3)[x % 8]
        c.v_line(x, y, y + n - 1, 'm').dot(x, y + n, 'M')
    return c


def sign_door(makes, open_=False):
    """7 x 4: the ledge, the row of signs, two posts and a slab between them. Two rows on `C`, two on `W`; open, one walks through"""
    a, b = Canvas(112, 64, ROCK), Canvas(112, 64, STAT)
    cornice(a, 0, 111, 4)
    a.rect(0, 16, 111, 31, 'K').rect(1, 16, 110, 30, 'd').v_line(1, 16, 30, 'b').h_line(1, 110, 16, 'c').h_line(1, 110, 30, 'e')
    pier(a, 0, 31, 32, 63), pier(a, 80, 111, 32, 63)
    x = 56 - 8 * len(makes)
    a.rect(x, 16, x + 16 * len(makes) - 1, 31, 0)
    for n, k in enumerate(makes):
        sign(b, x + 16 * n, 16, k)
    if open_:
        a.rect(32, 32, 79, 39, 'x').rect(32, 38, 79, 39, 'f')
        return a, b
    a.rect(32, 32, 79, 63, 'K')
    for x0, x1 in ((33, 55), (56, 78)):
        a.rect(x0, 34, x1, 62, 'c').h_line(x0, x1, 34, 'a').v_line(x0, 34, 62, 'b').v_line(x1, 34, 62, 'e').h_line(x0, x1, 62, 'f')
    a.v_line(55, 34, 62, 'K').v_line(56, 34, 62, 'K')
    ellipse(a, 55.5, 48, 10.4, 10.4, 'f'), ellipse(a, 55.5, 48, 9, 9, 'd'), ellipse(a, 55.5, 48, 6, 6, 'f'), ellipse(a, 55.5, 48, 4.6, 4.6, 'b'), ellipse(a, 55.5, 48, 1.6, 1.6, 'K')
    a.v_line(55, 34, 41, 'K').v_line(56, 34, 41, 'K')
    return a, b


SAID = {3: 'three', 5: 'five', 6: 'six'}


def sign_doors(s, rows):
    for makes in rows:
        for open_ in (False, True):
            a, b = sign_door(makes, open_)
            way = {(x, y) for x in (2, 3, 4) for y in range(4)} if open_ else set()
            s.fitted('door with %s signs' % SAID[len(makes)] + (', open' if open_ else ''), [Layer(a, 'rock'), Layer(b, 'stat')],
                     lambda x, y: 'floor' if open_ and (x, y) in way or y > 1 else 'roof', walk={c for c in way if c[1] > 1}, over={c for c in way if c[1] < 2}, on=0,
                     note='two rows on `C`, two on `W`; behind it a gap of three columns' + (', one walks through N and S' if open_ else ''))


def window():
    """an opening in the wall, 3 x 2 on `W`, with two bars of ice: one sees the dark of the next room"""
    c = Canvas(48, 32, ROCK)
    c.rect(3, 9, 44, 26, 'K').rect(4, 10, 43, 25, 'b').h_line(4, 43, 10, 'a').h_line(4, 43, 25, 'e').rect(8, 13, 39, 22, 'K').rect(9, 14, 38, 22, 'x').h_line(9, 38, 22, 'f')
    for x in (15, 23, 31):
        c.v_line(x, 13, 22, 'm').v_line(x + 1, 13, 22, 'M').v_line(x + 2, 14, 22, 'K')
    return c


# ---- the cellar and the chamber ------------------------------------------------------------------------------------------------------------

def hollows(state='empty'):
    """9 x 5, foot on the wall's foot: a slab under a ledge with three square hollows, a dim sign in each; full: a plate in each; open: the stone
    under them has sunk away"""
    a, b = Canvas(144, 80, ROCK), Canvas(144, 80, STAT)
    cornice(a, 0, 143, 0)
    a.rect(0, 12, 143, 79, 'K').rect(1, 12, 142, 78, 'c').v_line(1, 12, 78, 'a').v_line(142, 12, 78, 'e').h_line(1, 142, 46, 'f').h_line(1, 142, 47, 'b')
    pier(a, 0, 15, 48, 79), pier(a, 128, 143, 48, 79), pier(a, 32, 47, 48, 79), pier(a, 96, 111, 48, 79)
    for x0 in (16, 112):
        a.rect(x0, 48, x0 + 15, 79, 'd').h_line(x0, x0 + 15, 48, 'f').h_line(x0, x0 + 15, 63, 'f').h_line(x0, x0 + 15, 64, 'c').rect(x0, 77, x0 + 15, 79, 'm').h_line(x0, x0 + 15, 76, 'M')
    if state == 'open':
        a.rect(48, 48, 95, 79, 'x').rect(48, 76, 95, 79, 'f').h_line(48, 95, 76, 'e')
    else:
        a.rect(48, 48, 95, 79, 'K').rect(49, 49, 94, 78, 'c').h_line(49, 94, 49, 'a').v_line(49, 49, 78, 'b').v_line(94, 49, 78, 'e').h_line(49, 94, 78, 'f')
        a.rect(56, 56, 87, 71, 'f').rect(57, 57, 86, 70, 'd').h_line(57, 86, 70, 'b')
        for x in range(60, 84, 4):
            a.v_line(x, 60, 67, 'f').v_line(x + 1, 60, 67, 'b')
    for n, k in enumerate(MAKES):
        x, (i, j, q, r) = 8 + 48 * n, MAKES[k][0]
        a.rect(x, 14, x + 31, 45, 0)
        a.rect(x, 12, x + 31, 15, 'c')
        b.rect(x, 16, x + 31, 47, 'K')
        b.rect(x + 1, 17, x + 30, 46, 'h').h_line(x + 1, x + 30, 46, 'f').v_line(x + 30, 17, 46, 'g').rect(x + 4, 20, x + 27, 43, 'K').rect(x + 5, 21, x + 26, 42, 'x')
        a.rect(x, 16, x + 31, 47, 0)
        if state == 'empty':
            sign(b, x + 8, 24, k, True)
        else:
            b.rect(x + 5, 21, x + 26, 42, j).h_line(x + 5, x + 26, 21, i).v_line(x + 5, 21, 42, i).h_line(x + 5, x + 26, 42, r).v_line(x + 26, 21, 42, q).rect(x + 9, 25, x + 22, 38, q).rect(x + 10, 26, x + 22, 38, j)
            line(b, x + 11, 35, x + 20, 27, 0, 'w'), line(b, x + 13, 36, x + 21, 29, 0, i)
    return a, b


def great(w=6, h=7):
    """the great one, 6 x 7: a small brow sunk between shoulders like hills, arms down to the floor, gold rings, moss, seven stones that are dark.
    Its two halves are one drawing"""
    c = Canvas(w * 16, h * 16, GIGA)
    p = 'bccd'
    c.rect(2, 98, 47, 111, 'K').rect(3, 99, 47, 102, 'r').h_line(3, 47, 99, 'c').rect(3, 103, 47, 110, 'R').h_line(3, 47, 103, 's')     # the step it stands on
    for x in (18, 40):
        c.v_line(x, 104, 110, 's')
    lump(c, 36, 89, 11.6, 14.6, p, 3.4)                                           # leg
    c.rect(26, 92, 46, 96, 'Y').h_line(26, 46, 92, 'y').h_line(26, 46, 96, 'O').h_line(26, 46, 91, 'K').h_line(26, 46, 97, 'K')
    for x in (31, 36, 41):
        c.v_line(x, 100, 103, 'K')
    lump(c, 47.5, 54, 27, 33, 'abcd', 2.6)                                         # body
    for y in range(42, 92):                                                       # the dark between the arm and the trunk
        for x in range(22, 33):
            if c.px[y, x] or y > 84:
                c.dot(x, y, 'x' if x < 30 else 's' if (x + y) % 2 or x < 31 else 'd')
    lump(c, 14, 58, 13.4, 29, 'abcd', 2.8)                                        # arm
    lump(c, 13.5, 89, 13.4, 14.6, 'abcd', 3)                                      # hand
    for x in (8, 14, 20):
        c.v_line(x, 93, 102, 'K').v_line(x + 1, 93, 101, 'a')
    for y in (67, 75):
        c.rect(1, y, 26, y + 4, 'Y').h_line(1, 26, y, 'y').h_line(1, 26, y + 4, 'O').h_line(1, 26, y - 1, 'K').h_line(1, 26, y + 5, 'K').v_line(26, y, y + 4, 'O')
    lump(c, 21, 33, 20.4, 15, 'abcd', 2.3)                                        # shoulder
    for i in range(3, 39):                                                       # moss on it, and what hangs down from it
        t = 33 - 14 * (1 - abs((i - 21) / 20.4) ** 2.3) ** (1 / 2.3)
        n = 6 + round(2.4 * math.sin(i * .9)) + round(2.2 * math.sin(i * .37)) + (6 if i in (12, 13, 24, 31) else 0)
        for y in range(round(t), round(t) + n):
            c.dot(i, y, 'K' if y < t + .5 else 'm' if y < t + 2 else 'M' if y < t + n - 2 else 'N')
    for y in (71, 76, 81):                                                       # black bands round its middle
        c.rect(33, y, 47, y + 1, 's')
    for y in range(26, 44):                                                      # its brow is sunk on its breast: the shade under it
        for x in range(28, 48):
            if math.hypot((x - 47.5) / 18, (y - 28) / 14) < 1:
                c.dot(x, y, 'd' if (x + y) % 2 or y < 37 else 'c')
    lump(c, 47.5, 23, 14.5, 14, 'abcd', 2.6)                                      # brow
    c.rect(35, 28, 47, 32, 's').h_line(36, 47, 33, 'Y').h_line(37, 47, 34, 'O')
    for x in range(36, 48):                                                      # frost on it
        y = 23 - 14 * (1 - abs((x - 47.5) / 14.5) ** 2.6) ** (1 / 2.6)
        for v in range(1, (3, 4, 3, 2, 3, 5)[x % 6]):
            c.dot(x, round(y) + v, 'a')
    for x, y in ((47.5, 19), (39, 48), (36, 57.5), (39, 66)):                      # the seven
        ellipse(c, x, y, 4.6, 4.6, 'K'), ellipse(c, x, y, 3.6, 3.6, 's'), ellipse(c, x + .4, y + .4, 2.8, 2.8, 'R'), c.dot(round(x - 1.6), round(y - 1.6), 'r').dot(round(x - .6), round(y - 1.6), 'r')
    for x, y in ((6, 50), (7, 51), (7, 52), (8, 53), (7, 54), (36, 40), (17, 82), (18, 83), (18, 84)):                                    # cracks
        c.dot(x, y, 'd')
    c.px[:, c.w // 2:] = c.px[:, :c.w // 2][:, ::-1]
    return c


# ---- ice underfoot, ways up and down -------------------------------------------------------------------------------------------------------

def frosted(s, c='n', name='frost on the floor, walked on'):
    """where the cold has laid a white skin on the slabs; it does not make one slide"""
    def one(x, y, near):
        d, side = rim(x, y, near, 8)
        if side and d < 0:
            return None
        if side and d < 2:
            return 'M' if d < 1 or (x + y) % 2 else 'm'
        return 'M' if y % 16 == 15 and x % 5 < 3 or x % 16 == 15 and y % 5 < 2 or (x, y) in ((4, 6), (5, 6), (11, 10), (12, 10), (7, 3)) else 'm'
    s.letters[c] = {'name': name, **around(lambda near: s.ground_tile([Layer(tile(near, one, ROCK), 'rock')], 0, 'floor')), 'joins': 'CWK'}


def ice_stair(s, c='t', name='long stair of ice'):
    """as wide as one likes, a kerb of ice at both sides"""
    def one(x, y, near):
        if not near & W and x < 5:
            return 'K*abd'[x] if y % 8 else 'Kabce'[x]
        if not near & E and x > 10:
            return 'dcbaK'[x - 11] if y % 8 else 'edcbK'[x - 11]
        return ('*aabbcfg' if near & W or x > 7 else 'abbccdfg')[y % 8]
    s.letters[c] = {'name': name, 'level': 0, **around(lambda near: s.ground_tile([Layer(tile(near, one, ICE), 'ice')], 0, None))}
    del s.letters[c]['inner']


def stairs(up=True):
    """steps of ice between two kerbs: up, 3 x 2 in the wall; down, 3 x 2 in the floor"""
    c = Canvas(48, 32, ICE)
    c.rect(4, 0 if up else 1, 43, 31, 'K').rect(5, 1 if up else 2, 42, 31 if up else 30, 'x')
    if up:
        c.rect(0, 0, 47, 31, 'K').rect(1, 1, 46, 31, 'e').h_line(1, 46, 1, 'b').v_line(1, 1, 31, 'b').v_line(46, 2, 31, 'g').rect(9, 5, 38, 31, 'K').rect(10, 6, 37, 31, 'x')
        for n in range(5):
            y, i = 27 - n * 4, 10 + n
            c.h_line(i, 47 - i, y, ('*', '*', 'a', 'b', 'c')[n]).h_line(i, 47 - i, y + 1, 'abbcd'[n]).h_line(i, 47 - i, y + 2, 'bccde'[n]).h_line(i, 47 - i, y + 3, 'eeffg'[n])
        for x in range(1, 47):
            c.v_line(x, 1, 1 + (1, 2, 2, 1, 0, 1)[x % 6], '*')
        return c
    for n in range(6):                                                           # it goes down towards the north: the farther the darker
        y = 26 - n * 4
        a, b, d = (('*', 'a', 'd'), ('a', 'b', 'e'), ('b', 'c', 'f'), ('d', 'e', 'g'), ('f', 'g', 'x'), ('g', 'x', 'x'))[n]
        c.h_line(8, 39, y, a).h_line(8, 39, y + 1, b).h_line(8, 39, y + 2, b).h_line(8, 39, y + 3, d)
    for x0 in (4, 40):                                                           # kerbs
        c.rect(x0, 1, x0 + 3, 31, 'K').rect(x0 + 1, 2, x0 + 2, 30, 'b').v_line(x0 + 1, 2, 30, '*')
    return c.h_line(5, 42, 1, 'e').h_line(4, 43, 0, 'K')


def hole():
    """a hole broken through frost and floor, 3 x 2: ragged white rim, one lip of stone, the dark"""
    c = Canvas(48, 32, ROCK)
    for grow, ink in ((0, 'M'), (-1.6, 'm'), (-4, 'K'), (-5, 'e'), (-7, 'x')):
        for y in range(32):
            for x in range(48):
                u, v = x - 23.5, y - 15.5 - (1.5 if ink == 'x' else 0)
                t = math.atan2(v, u)
                r = 1 + .07 * math.sin(5 * t + .7) + .05 * math.sin(9 * t)
                if math.hypot(u / (23 + grow), v / (15.4 + grow * .85)) < r * .94:
                    c.dot(x, y, ink)
    return c
