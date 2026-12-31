"""The dead town of ROUTE 8: orange brick sunk in its own pits under golden grass, and what its diggers have brought. Letters of galar_ruins.RUIN
in the palette CLAY, where s S r b g are cream, grey, red and two woods."""
from build import Layer
from canvas import Canvas
from galar_woods import soft
from galar_canyon import CANYON
from galar_ruins import pillar, rnd, RUIN, tufted
from galar_things import run
from grounds import E as EAST, fence, N, S, W as WEST

GOLD = 'f0dc90 e0c470 b8984c 806838'.split()
BRICK = 'f8c890 e8a468 d08850 b06c40 8c5034 683828'.split()
CLAY = ['4c2a24', *BRICK, 'd8bc64', 'b0944c', '786034', 'f4e8d0', 'a09490', 'c84c40', 'b88c5c', '7c583c']
DIGS = {**CANYON, 'lawn': GOLD, 'leaf': {1: 'f0d468', 2: 'd0a840', 3: '987834', 4: '5c482c', 5: 'c08c64', 6: '986444', 7: '704834', 8: '40302c'},
        'rock': {**CANYON['rock'], **{9 + i: v for i, v in enumerate(BRICK)}},
        'way': {1: 'f4cc98', 2: 'e8b884', 3: 'd49c68', 4: 'b07c54'}}


def brick(x, y, seed=0):
    """bricks of 8 x 4 with a dark joint, the wall repeats in 16; here and there one lighter, darker or gone"""
    row, ry = divmod(y, 4)
    i, bx = divmod(x + row % 2 * 4, 8)
    i %= 2
    if ry == 3 or bx == 7:
        return '5'
    k = {(0, 1): 2, (1, 2): 4, (1, 3): 2}.get((i, row % 4), 3) if seed == 0 else 3 + (rnd(i, row % 4, seed) > .7) - (rnd(i, row % 4, seed + 5) > .75)
    return str(max(1, k - 1) if ry == 0 else k)


def rim(low, rows=None):
    """One tile of the wall round a pit, seen from the ground above it. low: which of n s w e lie deeper; rows 'middle' and 'foot' for the lower
    rows of a tall one. A coping of pale headers all round, the face to the south in courses."""
    c = Canvas(16, 16, RUIN)
    if rows:
        for y in range(16):
            for x in range(16):
                c.dot(x, y, brick(x, y + 4))
    if 's' in low and not rows:
        for y in range(5, 16):
            for x in range(16):
                c.dot(x, y, brick(x, y - 5 + 4))
        for x in range(16):
            c.dot(x, 0, 'M' if x % 5 != 2 else ' ').dot(x, 1, '1').dot(x, 2, '2').dot(x, 3, '2').dot(x, 4, '6')
            if x % 8 == 7:
                c.dot(x, 1, '3').dot(x, 2, '4').dot(x, 3, '4')
    if 'n' in low:
        for x in range(16):
            c.dot(x, 0, 'K').dot(x, 1, '2').dot(x, 2, '2').dot(x, 3, '3').dot(x, 4, 'n' if x % 5 != 2 else 'M')
            if x % 8 == 7:
                c.dot(x, 1, '4').dot(x, 2, '4').dot(x, 3, '4')
    for side in 'we':
        if side in low:
            at = (lambda x: x) if side == 'w' else (lambda x: 15 - x)
            for y in range(16):
                if rows or 's' in low and y > 4:
                    c.dot(at(0), y, 'K')
                    continue
                if y == 0 and 'n' in low:
                    continue
                for x, k in enumerate('K512' if side == 'w' else 'K632'):
                    c.dot(at(x), y, k if x == 0 or y % 8 != 7 else '4')
                c.dot(at(4), y, 'M' if y % 5 != 2 else 'n')
    if 's' in low and rows != 'middle':
        c.h_line(0, 15, 15, '6')
    return c


def corner(k):
    """a tile that only touches a pit with one corner: the coping turns"""
    c, t = Canvas(16, 16, RUIN), k[1] == 'l'
    at = (lambda x: x) if t else (lambda x: 15 - x)
    for y in (range(16) if k[0] == 'b' else range(4)):
        for x, v in enumerate('K512' if t else 'K632'):
            c.dot(at(x), y, v)
    if k[0] == 'b':
        for y in range(16):
            c.dot(at(4), y, 'M' if y % 5 != 2 else 'n')
        for x in range(4):
            c.dot(at(x), 1, '1')
    else:
        for x in range(4):
            c.dot(at(x), 0, 'K' if x < 1 else '2')
    return c


def pits(s, c='C', bank='clay'):
    """`C`: the brick walls of the pits, a table of its own for mapkit's rock rule"""
    one = lambda canvas: s.ground_tile([Layer(canvas, bank)], 0, 'lawn')
    nine = [one(rim(v + h)) if v or h else s.metatile(s.grounds['lawn'], [0] * 4, 0) for v in ('n', '', 's') for h in ('w', '', 'e')]
    s.letters[c] = {'name': 'brick wall of a pit', 'solid': True, 'rock': {
        'flat': nine[4], 'outer': nine, 'inner': nine, 'joint': {k: one(corner(k)) for k in ('tl', 'tr', 'bl', 'br')},
        'tall': {'top': nine[7], 'middle': one(rim('', 'middle')), 'foot': one(rim('s', 'foot'))}}}


def paving(x, y, near):
    """the floors of the dead town: square tiles worn pale, a corner of one gone"""
    d = soft(x, y, near, (1, 0, 2, 3, 1, 2, 0, 1, 3, 2, 0, 1, 2, 3, 1, 0))
    if d < 0:
        return None
    if d < 1:
        return 'd'
    a, b = divmod(x, 8), divmod(y, 8)
    if a[1] == 7 or b[1] == 7:
        return 'c'
    if (a[0], b[0]) == (1, 0) and a[1] + b[1] > 10:                     # one corner gone
        return 'd' if a[1] + b[1] < 12 else 'c'
    return 'a' if (a[1] == 0 or b[1] == 0) and (a[0] + b[0]) % 2 else 'b'


def old_wall(near):
    """what is left of a house: a wall one stone thick, knee-high"""
    def top(x, y, along):
        k = x if along == 'h' else y
        return '4' if k % 8 == 7 else '1' if (y < 5 if along == 'h' else x < 7) else '2'
    return run(near, RUIN, top, lambda x, y: brick(x, y), 'K', 4, 2, 7, 15)


def tape(near):
    """red and white tape between stakes"""
    n, e, s, w = near & N, near & EAST, near & S, near & WEST
    c = Canvas(16, 16, RUIN)
    for x in range(16):
        if (w and x < 8) or (e and x > 7):
            y = 5 + (x if x < 8 else 15 - x < 8 and 15 - x) // 4 * 0 + (1 if 3 < x % 16 < 12 else 2)
            for v in range(3):
                c.dot(x, y + v, 'r' if (x + v) % 8 < 4 else 's')
            c.dot(x, y + 3, '6')
    for y in range(16):
        if (n and y < 6) or (s and y > 6):
            for v in range(3):
                c.dot(6 + v, y, 'r' if (y + v) % 8 < 4 else 's')
            c.dot(9, y, '6')
    if not (n and s and not e and not w):
        c.box(5, 1, 10, 14, 'K', 'b').v_line(9, 2, 13, 'g').h_line(6, 9, 2, 's')
    return c


def house_front():
    """6 x 4: the front of a house without a roof: a doorway one walks through, two windows with the sky behind them, its top broken in steps"""
    c = Canvas(96, 64, RUIN)
    tops = [14, 10, 10, 6, 2, 2, 6, 10, 18, 18, 26, 34]
    for i, t in enumerate(tops):
        for x in range(i * 8, i * 8 + 8):
            if not 2 <= x <= 93:
                continue
            for y in range(t, 63):
                c.dot(x, y, brick(x, y + 2))
            c.dot(x, t, '1').dot(x, t + 1, '1').dot(x, t + 2, '2').dot(x, t + 3, '5')
    for x0 in (2, 90):                                                  # quoins
        for y in range(38 if x0 > 50 else 18, 62):
            for x in range(x0, x0 + 4):
                c.dot(x, y, '5' if y % 8 == 7 else '2' if x0 < 50 else '4')
    import math
    for y in range(24, 64):                                             # the doorway, a ring of long stones over it
        for x in range(26, 70):
            dx, dy = x - 47.5, y - 44
            r = math.hypot(dx, dy) if dy < 0 else abs(dx)
            if r <= 16:
                c.dot(x, y, ' ')
            elif r <= 21.5:
                joint = int(math.degrees(math.atan2(-dy, dx))) % 24 < 3 if dy < 0 else y % 8 == 7
                c.dot(x, y, '6' if r < 17.4 else '5' if joint or r > 20.6 else '1' if dx < 0 else '3')
    for x0, y0 in ((9, 26), (73, 40)):                                  # windows: the left whole, of the right only the sill
        if x0 < 50:
            c.rect(x0, y0, x0 + 12, y0 + 16, ' ')
            c.rect(x0, y0, x0 + 12, y0 + 3, '6').rect(x0 - 1, y0 - 4, x0 + 13, y0 - 1, '1').h_line(x0 - 1, x0 + 13, y0 - 1, '5').v_line(x0, y0, y0 + 16, '6').v_line(x0 + 1, y0, y0 + 16, '5')
            c.rect(x0 - 2, y0 + 17, x0 + 14, y0 + 20, '1').h_line(x0 - 2, x0 + 14, y0 + 20, '5')
    tufted(c, 2, 16, 13), tufted(c, 66, 86, 17)
    c.h_line(2, 26, 62, '6').h_line(69, 93, 62, '6')
    return c.outline('K')


def helmets(wide=5):
    """5 x 3: an old carved wall that still stands: soldiers in round helmets, each behind a round shield"""
    from gymkit import ellipse
    w = wide * 16
    c = Canvas(w, 48, RUIN)
    for y in range(6, 47):
        for x in range(2, w - 2):
            c.dot(x, y, '3')
    c.rect(0 + 1, 2, w - 2, 7, '2').h_line(1, w - 2, 2, '1').h_line(1, w - 2, 7, '5').h_line(2, w - 3, 8, '4')
    c.rect(1, 41, w - 2, 46, '2').h_line(1, w - 2, 41, '1').h_line(1, w - 2, 46, '5').h_line(2, w - 3, 40, '4')
    for x in range(8, w, 8):
        c.v_line(x - 1, 3, 6, '4').v_line(x - 1, 42, 45, '4')
    for i in range(wide):
        x = i * 16 + 7.5
        c.rect(int(x) - 1, 10, int(x) + 2, 13, '5').rect(int(x) - 1, 10, int(x) + 1, 12, '1')      # crest
        ellipse(c, x + 1, 20, 6.4, 7, '5'), ellipse(c, x, 19, 6.4, 7, '2'), ellipse(c, x - 1.5, 17, 3.2, 3.4, '1')
        c.h_line(int(x) - 4, int(x) + 5, 21, '6').h_line(int(x) - 4, int(x) + 5, 22, 'K').dot(int(x) - 2, 22, '1').dot(int(x) + 3, 22, '1')
        ellipse(c, x + 1, 33, 6.4, 6.4, '6'), ellipse(c, x, 32, 6.4, 6.4, '1'), ellipse(c, x + .4, 32.4, 5, 5, '3'), ellipse(c, x, 32, 2, 2, '1')
    c.rect(w - 12, 2, w - 1, 6, ' ').rect(w - 6, 7, w - 1, 12, ' ')
    c.h_line(w - 12, w - 6, 7, '1')
    return tufted(c, 1, 15, 2).outline('K')


def column(broken=False):
    """2 wide; whole it is 4 high, broken 2"""
    h = 40 if broken else 64
    c = Canvas(32, 48 if broken else 64, RUIN)
    h = c.h
    pillar(c, 9, 22, 12 if not broken else 16, h - 8, cap=not broken)
    if broken:
        for x, cut in zip(range(9, 23), (0, 0, 1, 1, 3, 4, 4, 6, 7, 7, 9, 9, 11, 12)):
            for y in range(16, 16 + cut):
                c.dot(x, y, ' ')
            c.dot(x, 16 + cut, '1').dot(x, 17 + cut, '1')
        tufted(c, 9, 15, 17)
    c.rect(6, h - 7, 25, h - 3, '2').h_line(6, 25, h - 7, '1').h_line(6, 25, h - 3, '5')
    return c.outline('K')


def fallen_column():
    """3 x 2: drums of a column that fell"""
    from gymkit import ellipse
    c = Canvas(48, 32, RUIN)
    for x in range(8, 40):
        for y in range(8, 26):
            t = (y - 8) / 17
            c.dot(x, y, '5' if x in (18, 30) else '6' if x in (19, 31) and False else '2' if t < .2 else '3' if t < .6 else '4' if t < .85 else '5')
    ellipse(c, 39, 16.5, 4.6, 9, '4'), ellipse(c, 39, 16.5, 3.4, 7.4, '1'), ellipse(c, 39.6, 17, 2, 4.8, '2')
    ellipse(c, 8, 16.5, 4, 9, '3')
    tufted(c, 5, 17, 25)
    return c.outline('K')


def timber(c, x0, y0, x1, y1):
    c.rect(x0, y0, x1, y1, 'b')
    return c.h_line(x0, x1, y1, 'g') if x1 - x0 > y1 - y0 else c.v_line(x1, y0, y1, 'g')


def scaffold():
    """4 x 4: two decks of planks on poles, a brace, a ladder, a bucket on a rope"""
    c = Canvas(64, 64, RUIN)
    for k in range(20):
        for v in range(2):
            c.dot(35 + k + v, 56 - k, 'g')
    for x in (5, 32, 57):
        timber(c, x, 1, x + 2, 61)
    for y in (10, 34):
        c.rect(1, y, 62, y + 5, 'b').h_line(1, 62, y, 's').h_line(1, 62, y + 4, 'g').h_line(1, 62, y + 5, 'K')
        for x in range(9, 62, 16):
            c.v_line(x, y + 1, y + 4, 'g')
    for x in (14, 23):                                                  # ladder
        timber(c, x, 5, x + 1, 61)
    for y in range(18, 60, 4):
        if not 32 < y < 40:
            c.h_line(16, 22, y, 'b').h_line(16, 22, y + 1, 'K')
    c.v_line(46, 16, 20, 'S').rect(42, 21, 50, 28, 'S').h_line(42, 50, 21, 's').v_line(43, 22, 27, 's').rect(48, 22, 50, 28, '6').h_line(43, 49, 29, '6')
    return c.outline('K')


def crates():
    """2 x 2: boxes of finds, straw and the neck of a jar out of the open one"""
    c = Canvas(32, 32, RUIN)
    for x, y, w, h in ((13, 4, 15, 13), (2, 13, 19, 16)):
        c.box(x, y, x + w, y + h, 'K', 'b').h_line(x + 1, x + w - 1, y + 1, 's').v_line(x + w - 1, y + 2, y + h - 1, 'g').h_line(x + 1, x + w - 1, y + h // 2, 'g').h_line(x + 1, x + w - 1, y + h // 2 + 1, 's')
        c.v_line(x + 3, y + 1, y + h - 1, 'g')
    c.rect(4, 11, 19, 14, 'm').h_line(4, 19, 14, 'n')
    for x in range(4, 20, 3):
        c.dot(x, 10, 'm').dot(x + 1, 12, 'M').dot(x, 15, 'm')
    c.box(8, 6, 14, 12, 'K', '3').v_line(9, 7, 11, '1').box(7, 4, 15, 7, 'K', '2').h_line(8, 14, 5, '1')
    return c


def finds():
    """3 x 2: a trestle table: a brush, a jar mended in cream, a dish, shards in rows"""
    c = Canvas(48, 32, RUIN)
    for x in (4, 41):
        timber(c, x, 20, x + 2, 29)
    c.rect(1, 9, 46, 19, 's').h_line(1, 46, 19, 'S').h_line(1, 46, 20, 'b').h_line(1, 46, 21, 'g')
    c.box(5, 1, 14, 14, 'K', '3').v_line(6, 2, 13, '1').v_line(7, 2, 13, '2').v_line(13, 2, 13, '5').h_line(6, 13, 5, 's').h_line(6, 13, 9, '6').box(4, 1, 15, 4, 'K', '2')       # jar
    c.rect(19, 12, 26, 14, 'g').h_line(19, 26, 12, 'b').rect(27, 10, 31, 16, 'n').rect(28, 10, 30, 15, 'm')                                              # brush
    for x, y in ((36, 6), (41, 6), (36, 12), (41, 13)):
        c.rect(x, y, x + 3, y + 3, '3').h_line(x, x + 2, y, '1').dot(x + 3, y + 3, '6').dot(x, y + 3, 's')
    c.rect(34, 5, 46, 8, 's') if False else None
    return c.outline('K')


def heap():
    """2 x 2: dug earth, a spade stuck in it"""
    from gymkit import ellipse
    c = Canvas(32, 32, RUIN)
    for y in range(12, 30):
        half = 3 + (y - 12) * .74
        for x in range(int(14 - half), int(15 + half) + 1):
            if 0 < x < 31:
                t = (x - 14) / half
                c.dot(x, y, '2' if t < -.35 else '3' if t < .3 else '4' if t < .75 else '5')
    for x, y in ((8, 24), (13, 19), (19, 25), (14, 27), (5, 27), (17, 16)):
        c.rect(x, y, x + 1, y, '1').dot(x + 1, y + 1, '5')
    timber(c, 21, 4, 23, 18)
    c.rect(18, 2, 26, 4, 'b').h_line(18, 26, 4, 'g').rect(19, 17, 25, 21, 'S').v_line(19, 17, 21, 's')
    ellipse(c, 22, 23, 4, 1.8, '5')
    return c.outline('K')


def mouth():
    """3 x 3: the way into the short tunnel, the pit's own wall round it so that it goes into any face three rows deep"""
    from galar_canyon import hole
    from galar import ROCK
    c = Canvas(48, 48, RUIN)
    for i, r in enumerate((rim('s'), rim('', 'middle'), rim('s', 'foot'))):
        for x in range(3):
            c.paste(r, x * 16, i * 16)
    back = {v: k for k, v in ROCK.items()}
    ring = hole().px
    for y in range(48):
        for x in range(48):
            if ring[y, x]:
                c.dot(x, y, {'K': 'K', 'a': '1', 'b': '2', 'c': '3', 'f': '5'}[back[int(ring[y, x])]])
    return c


def town(s, bank='clay', grounds=('lawn', 'old floor')):
    """every stamp of the digs"""
    from galar_fit import fitted
    from galar_ruins import broken_arch
    s.letters['M'] = fence(s, bank, old_wall, 'knee-high brick wall of a house that is gone', 'old floor')
    s.letters['R'] = fence(s, bank, tape, 'tape of the diggers', 'old floor')
    for g in grounds:
        on = '' if g == 'lawn' else ' on ' + g
        fitted(s, 'house front' + on, [(house_front(), bank)], lambda x, y, g=g: None if x in (2, 3) and y == 3 else g, walk={(2, 3), (3, 3)},
               over={(x, y) for x in range(6) for y in (0, 1)} | {(2, 2), (3, 2)}, note='one walks through its doorway, columns 2 and 3, from S to N; a floor or a lawn behind it')
        fitted(s, 'broken arch' + on, [(broken_arch(), bank)], lambda x, y, g=g: g, walk={(2, 5), (3, 5), (2, 4), (3, 4)},
               over={(x, y) for x in range(6) for y in range(3)} | {(2, 3), (3, 3)}, note='one walks through it, columns 2 and 3')
    s.thing('carved wall', [Layer(helmets(), bank)], 1, grounds=grounds, on=True)
    s.thing('column', [Layer(column(), bank)], 2, grounds=grounds, on=True)
    s.thing('column, broken', [Layer(column(True), bank)], 1, grounds=grounds, on=True)
    s.thing('column, fallen', [Layer(fallen_column(), bank)], 0, grounds=grounds, on=True)
    s.thing('scaffold', [Layer(scaffold(), bank)], 1, grounds=grounds, on=True)
    s.thing('crates', [Layer(crates(), bank)], 0, grounds=grounds, on=True)
    s.thing('table of finds', [Layer(finds(), bank)], 0, grounds=grounds, on=True)
    s.thing('heap with a spade', [Layer(heap(), bank)], 0, grounds=grounds, on=True)
