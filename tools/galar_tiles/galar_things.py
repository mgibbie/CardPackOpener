"""What stands in GALAR's open country and streets. Every drawing gives a canvas in one of galar.py's palettes; `props` puts the common
ones on the grounds a set has. Walls, hedges and fences are letters that go by their four neighbours."""
import math

from build import Layer
from canvas import Canvas
from galar import big_conifer, birch, FIR, LEAF, tufts, WALL, WATER
from galar import TOWN
from grounds import fence

# ---- walls, hedges, fences ----------------------------------------------------------------------------------------------------------------


def run(near, letters, top, face, line, half=4, high=3, brow=7, foot=14):
    """A low thing that runs on to N 1, E 2, S 4, W 8. Along a row one sees its top (from `high`) and below `brow` its face; along a column
    only the top, 2 x `half` wide. top(x, y, along) and face(x, y) give the colours, along: 'h' or 'v'."""
    n, e, s, w = near & 1, near & 2, near & 4, near & 8
    c, a, b = Canvas(16, 16, letters), 8 - half, 7 + half
    if n:
        for y in range(0, brow):
            for x in range(a, b + 1):
                c.dot(x, y, top(x, y, 'v'))
    if e or w or not s:
        x0, x1 = 0 if w else a - (1 if e else 0), 15 if e else b + (1 if w else 0)
        for x in range(x0, x1 + 1):
            for y in range(high, foot + 1):
                if y < brow:
                    if not (n and a < x < b):
                        c.dot(x, y, top(x, y, 'h'))
                else:
                    c.dot(x, y, line if y == brow else face(x, y))
    if s:
        for y in range(high, 16):
            for x in range(a, b + 1):
                c.dot(x, y, top(x, y, 'v'))
    c.outline(line)
    if s and (e or w):                                 # where a column leaves a row there is a line down both its sides
        for y in range(brow, 16):
            c.dot(a, y, line).dot(b, y, line)
    return c


FACE = ['bbbdaaabdbbb', 'baabbbbcdbaa', 'ddddcddddddc', 'abbbbdaabbbd', 'bbbccdabbbcd', 'dcddddddcddd', 'bbdaabbbdabb', 'bcdbbbbcdbbc']


def dry_wall(near):
    """a dry-stone wall: upright stones along the top, uneven courses below, moss in the joints"""
    def top(x, y, along):
        k = x if along == 'h' else y
        j = k % 16
        if j in (0, 5, 9, 13):
            return 'd' if along == 'h' or 3 < x < 12 else 'c'
        if (x, y) in ((6, 4), (7, 4), (6, 5), (9, 10), (9, 11), (8, 11)):
            return 'm'
        if (x, y) in ((7, 5), (8, 10), (8, 12)):
            return 'M'
        lit = y == 4 if along == 'h' else x < 7
        return '*' if lit else 'a' if along == 'h' and y < 6 or along == 'v' and x < 9 else 'b'

    def face(x, y):
        if (x, y) in ((2, 12), (3, 13), (2, 13), (3, 12), (12, 13)):
            return 'M' if y == 13 else 'm'
        return FACE[(y - 8) % 8][(x + 1) % 12 if x < 12 else (x * 3) % 12]
    return run(near, WALL, top, face, 'K', 5)


def hedge(near):
    """a low clipped hedge"""
    def leaf(x, y, light):
        row, rx = divmod(y, 2)[0], x
        k = (rx + row * 2) % 5
        return light[0] if k == 0 else light[2] if k == 3 else light[1]
    return run(near, LEAF, lambda x, y, along: leaf(x, y, 'lLL' if along == 'h' and y < 6 or along == 'v' and x < 9 else 'LLd'), lambda x, y: leaf(x, y, 'Ldd' if y < 11 else 'dDd'), 'D', 5, 2, 6)


def rail_fence(near):
    """a fence of split rails between posts"""
    n, e, s, w = near & 1, near & 2, near & 4, near & 8
    c = Canvas(16, 16, WALL)
    if e or w or not (n or s):
        for y in (4, 9):
            c.rect(0 if w else 6, y, 15 if e else 9, y + 3, 'T').h_line(0 if w else 6, 15 if e else 9, y, 'K').h_line(0 if w else 6, 15 if e else 9, y + 1, 't').h_line(0 if w else 6, 15 if e else 9, y + 3, 'K')
    for on, y0, y1 in ((n, 0, 4), (s, 4, 15)):
        if on:
            c.rect(6, y0, 9, y1, 'T').v_line(5, y0, y1, 'K').v_line(10, y0, y1, 'K').v_line(6, y0, y1, 't').v_line(9, y0, y1, 'u')
    c.box(4, 1, 11, 14, 'K', 'T').rect(5, 2, 10, 3, 't').h_line(5, 10, 4, 'u').v_line(5, 5, 13, 't').v_line(10, 5, 13, 'u')
    return c


def gate(wide=2, paint='tTu', shut=True):
    """A field gate, `wide` tiles between its own two posts: five bars and a slanting one. paint: light, middle, dark of its wood; 'pPQ' is
    the lilac one. Open, only the posts are left and one walks through."""
    c, m = Canvas(16 * wide, 32, WALL), 16 * wide - 1
    l, t, u = paint
    if shut:
        for k, y in enumerate((17, 21, 25)):
            c.rect(3, y, m - 3, y + 2, t).h_line(3, m - 3, y, l).h_line(3, m - 3, y + 3, 'K')
        c.h_line(3, m - 3, 16, 'K')
        for x in range(5, m - 4):                      # the brace, from the hinge up to the latch
            y = 28 - round((x - 5) / (m - 10) * 11)
            c.dot(x, y, l).dot(x, y + 1, u)
        for x in (4, m // 2, m - 5):
            c.v_line(x, 17, 28, t).v_line(x + 1, 17, 28, u)
        c.h_line(3, m - 3, 29, 'K')
    for x in (0, m - 4):
        c.box(x, 11, x + 4, 30, 'K', t).v_line(x + 1, 13, 29, l).v_line(x + 3, 13, 29, u).h_line(x + 1, x + 3, 12, l)
    return c


def side_gate(high=2, paint='tTu', shut=True):
    """the same in a wall that runs north to south: one sees it from its end, its planks foreshortened; `high` tiles with its two posts"""
    l, t, u = paint
    c, m = Canvas(16, 16 * high, WALL), 16 * high - 1
    if shut:
        c.rect(5, 6, 10, m - 9, t).v_line(4, 6, m - 9, 'K').v_line(11, 6, m - 9, 'K').rect(5, 6, 6, m - 9, l).v_line(10, 6, m - 9, u)
        for y in range(9, m - 9, 4):
            c.h_line(5, 10, y, u)
    for y in (0, m - 12):                                  # the posts, taller than the planks
        c.box(3, y, 12, y + (9 if y == 0 else 12), 'K', t).rect(4, y + 1, 11, y + 3, l).h_line(4, 11, y + 4, 'K').v_line(11, y + 5, y + 8, u)
    return c


# ---- the den ------------------------------------------------------------------------------------------------------------------------------

# 1 outline, 2-6 stone, 7 the dark of the hole, 8-11 red light, 12-15 purple light; both from pale to deep
DEN_COLOURS = '3e3c4a e0dcd2 c0baae 9e978e 7c7676 5a5660 1c1826 fff0e4 ff9c94 e8445c 8c1c44 fcecff dca0fc a04ce0 501c84'.split()
DEN = {' ': 0, 'K': 1, '*': 2, 'a': 3, 'b': 4, 'c': 5, 'd': 6, 'x': 7, '1': 8, '2': 9, '3': 10, '4': 11, '5': 12, '6': 13, '7': 14, '8': 15}


def boulder(c, cx, cy, rx, ry, ramp='*abcd', line='K', glow=None):
    """a rounded stone, lit from the upper left; `glow` colours the side that looks at (x, y)"""
    for y in range(int(cy - ry - 1), int(cy + ry + 2)):
        for x in range(int(cx - rx - 1), int(cx + rx + 2)):
            a, b = (x - cx) / rx, (y - cy) / ry
            d = (abs(a) ** 2.5 + abs(b) ** 2.5) ** .4
            if d <= 1:
                f = a * .5 + b * .9
                k = ramp[0] if f < -.62 else ramp[1] if f < -.2 else ramp[2] if f < .3 else ramp[3] if f < .75 else ramp[4]
                if glow and d > .5 and a * (glow[0] - cx) + b * (glow[1] - cy) > .62 * math.hypot(glow[0] - cx, glow[1] - cy) * math.hypot(a, b):
                    k = glow[2]
                c.dot(x, y, line if d > 1 - 1 / min(rx, ry) * .95 else k)
    return c


def den(light=''):
    """A den: a ring of stones, three by three, round a hole. light: '' it sleeps, 'red', 'purple' (a rare one). With a light a shaft of it
    stands two tiles high over the hole, over the player too; so the lit one is three wide and five high."""
    up = 32 if light else 0
    c = Canvas(48, 48 + up, DEN)
    mx, my = 23.5, 25 + up
    shades = {'red': '1234', 'purple': '5678'}.get(light)
    stones = [(mx + 18.2 * math.cos(a), my + 14 * math.sin(a), k) for k, a in enumerate([-math.pi / 2 + (i + .5) * 2 * math.pi / 11 for i in range(11)])]
    size = lambda k: (5.6 + (k * 3 % 4) * .5, 5.4 + (k * 5 % 3) * .7)
    for y in range(48):                                # trodden earth round it is left to the lawn; the hole itself
        for x in range(48):
            d = math.hypot((x - mx) / 16, (y - (my - up)) / 12)
            if d <= 1.05:
                far = (y - (my - up)) / 12
                k = 'd' if far < -.55 and d > .72 else 'x'
                if shades:
                    e = math.hypot((x - mx) / 16, (y - (my - up) - 1) / 12)
                    k = shades[0] if e < .34 else shades[1] if e < .6 else shades[2] if e < .84 else shades[3]
                c.dot(x, y + up, k)
    glow = (mx, my, shades[1]) if shades else None
    order = sorted(stones, key=lambda s: s[1])
    for x, y, k in [s for s in order if s[1] < my]:
        boulder(c, x, y, *size(k), glow=glow)
    if shades:
        for y in range(0, up + 25):                    # the shaft: a bright core, broken streaks beside it, all thinning out upward
            t = 1 - y / (up + 25)
            half = 11 - 6 * t
            for x in range(48):
                d = abs(x - mx)
                if d > half:
                    continue
                streak = (x * 7) % 5
                top = {0: 0, 1: 14, 2: 5, 3: 20, 4: 9}[streak] + d * 1.2
                if y >= top:
                    c.dot(x, y, shades[0] if d < half * .3 and y > top + 8 else shades[1] if d < half * .62 else shades[2])
    for x, y, k in [s for s in order if s[1] >= my]:
        boulder(c, x, y, *size(k), glow=glow)
    return c


# ---- street things: red boxes, lamps, boards ----------------------------------------------------------------------------------------------

PHONE = ['    KKKKKKKK    ',
         '   KrrRRRRqqK   ',
         '  KrrRRRRRRqqK  ',
         ' KKKKKKKKKKKKKK ',
         ' KrRRRRRRRRRRqK ',
         ' KrK********KqK ',
         ' KrK*KKvKKv*KqK ',
         ' KrK********KqK ',
         ' KKKKKKKKKKKKKK ',
         ' KrRRRRRRRRRRqK ']
PANES = [' KrKggKggKGGKqK ', ' KrKgGKggKgGKqK ', ' KrKGGKGgKGGKqK ', ' KrRRRRRRRRRRqK ']


def phone_box():
    """the red phone box, one wide and three high"""
    c = Canvas(16, 48, TOWN).art(0, 4, PHONE)
    for k in range(6):
        c.art(0, 14 + k * 4, PANES)
    c.art(0, 38, [' KrRRRRRRRRRRqK '] * 4 + [' KrrrrrrrrrrrqK ', ' KqqqqqqqqqqqqK ', 'KKKKKKKKKKKKKKKK', 'KiVVVVVVVVVViiiK', 'KKKKKKKKKKKKKKKK'])
    return c.v_line(11, 18, 37, 'q')


LETTER_BOX = ['    KKKKKKK     ',
              '   KrrRRRqqK    ',
              '  KrrRRRRRqqK   ',
              '  KKKKKKKKKKK   ',
              '  KqqqqqqqqqK   ',
              '   KrRRRRRqK    ',
              '   KKKKKKKKK    ',
              '   KKKKKKKKK    ',
              '   KrRRRRRqK    ',
              '   Kr*****qK    ',
              '   Kr*vVv*qK    ',
              '   Kr*****qK    ',
              '   KrRRRRRqK    ',
              '   KrRRRRRqK    ',
              '   KrRRYRRqK    ',
              '   KrRRRRRqK    ',
              '   KrRRRRRqK    ',
              '   KrRRRRRqK    ',
              '  KqqqqqqqqqK   ',
              '  KiiiiiiiiiK   ',
              '  KKKKKKKKKKK   ']


def letter_box():
    """the red pillar of the post, one wide and two high"""
    return Canvas(16, 32, TOWN).art(1, 10, LETTER_BOX)


LANTERN = ['       KK       ',
           '      KiiK      ',
           '    KKKKKKKK    ',
           '   KiVVViiiiK   ',
           '   KKKKKKKKKK   ',
           '   Ky*yKyyYYK   ',
           '   K**yKyyYYK   ',
           '   K*yyKyyYYK   ',
           '    KyyKyYYK    ',
           '    KyyKyYYK    ',
           '    KyyKYYYK    ',
           '     KKKKKK     ',
           '     KiiiiK     ',
           '      KVKK      ',
           '      KVKK      ',
           '  KKKKKVKKKKKK  ',
           '  KViiiViiiiiK  ',
           '  KKKKKVKKKKKK  ']


def street_lamp():
    """an iron lamp post with a lantern, one wide and three high"""
    c = Canvas(16, 48, TOWN).art(0, 3, LANTERN)
    c.v_line(6, 21, 41, 'K').v_line(7, 21, 41, 'V').rect(8, 21, 9, 41, 'K')
    return c.box(5, 32, 10, 34, 'K', 'i').box(4, 40, 11, 44, 'K', 'i').v_line(5, 41, 43, 'V').box(3, 44, 12, 46, 'K', 'i')


def notice_board():
    """the red-framed notice board, two wide and two high: a map and two slips of paper under a small roof"""
    c = Canvas(32, 32, TOWN)
    for x in (4, 25):
        c.box(x, 22, x + 2, 30, 'K', 'q')
    c.box(1, 6, 30, 25, 'K', 'R').h_line(2, 29, 7, 'r').v_line(2, 7, 24, 'r').h_line(2, 29, 24, 'q').v_line(29, 8, 24, 'q')
    c.box(4, 9, 27, 22, 'q', 'w')
    c.rect(6, 11, 16, 20, 'l').rect(6, 11, 9, 13, 'G').rect(13, 16, 16, 20, 'G').h_line(6, 16, 21, 'v')
    for x, y in ((8, 19), (9, 18), (10, 17), (10, 16), (11, 15), (12, 14), (13, 13), (14, 12)):
        c.dot(x, y, '*')
    c.rect(19, 11, 25, 14, '*').h_line(20, 24, 12, 'V').h_line(20, 22, 14, 'v').rect(19, 17, 25, 20, 'y').h_line(20, 24, 18, 'Y')
    c.box(0, 2, 31, 6, 'K', 'i').h_line(1, 30, 3, 'V')
    return c


def signpost():
    """a finger post, one wide and two high"""
    c = Canvas(16, 32, WALL)
    c.box(6, 9, 9, 30, 'K', 'T').v_line(7, 10, 29, 't')
    c.box(1, 12, 13, 17, 'K', 't').h_line(2, 12, 16, 'T').h_line(3, 10, 14, 'u').dot(14, 13, 'K').dot(14, 16, 'K').dot(15, 14, 'K').dot(15, 15, 'K').rect(13, 13, 13, 16, 't').rect(14, 14, 14, 15, 't')
    c.box(3, 19, 14, 24, 'K', 't').h_line(4, 13, 23, 'T').h_line(6, 12, 21, 'u')
    return c.h_line(5, 10, 8, 'K').h_line(6, 9, 7, 'K')


def flower_tub():
    """a stone tub with yellow and white flowers"""
    c = Canvas(16, 16, TOWN)
    tufts(c, [(5, 5, 3.6), (10.5, 5, 3.6), (8, 6, 4)], 'lLLL', 'L')
    c.box(2, 8, 13, 14, 'K', 'v').h_line(3, 12, 9, '*').h_line(3, 12, 10, 'K').rect(10, 11, 12, 13, 'V')
    for x, y, k in ((3, 4, '*'), (7, 3, 'y'), (11, 4, '*'), (5, 6, 'y'), (9, 6, '*'), (13, 6, 'y')):
        c.rect(x, y, x + 1, y + 1, k)
    return c


def box_bush():
    """a round bush"""
    return tufts(Canvas(16, 16, LEAF), [(7.5, 5.5, 4.6), (4.5, 9.5, 4), (11, 9.5, 4), (7.8, 11, 4)], 'lLdD', 'D', (8, 8, 7))


# ---- by the water -------------------------------------------------------------------------------------------------------------------------

def reeds():
    """reeds with brown heads in the shallows"""
    c = Canvas(16, 16, WATER)
    for x, top, lean in ((1, 7, -1), (3, 3, 0), (5, 6, 0), (7, 1, 0), (9, 5, 1), (11, 2, 0), (13, 6, 1)):
        for y in range(top, 15):
            c.dot(x + (lean if y < top + 3 else 0), y, 'l' if y < top + 4 else 'L').dot(x + 1, y, 'D')
    for x, y in ((3, 3), (7, 1), (11, 2)):
        c.box(x - 1, y, x + 1, y + 4, 'k', 'b')
    for x in range(1, 15, 3):
        c.dot(x, 15, '*').dot(x + 1, 15, 'a')
    return c


def pads():
    """leaves of water lilies, one in flower"""
    c = Canvas(16, 16, WATER)
    for x, y in ((1, 2), (8, 7), (2, 11)):
        c.art(x, y, [' LlllL ', 'LllllKl', 'DLlllLD', ' DDDDD '])
    return c.art(9, 5, [' ww ', 'w*yw', ' ww '.replace('y', 'w')], {'y': 'e'})


def jetty(high=3):
    """a wooden jetty that runs out from the south or the north bank, two wide"""
    c, m = Canvas(32, 16 * high, WATER), 16 * high - 1
    c.rect(2, 0, 29, m - 6, 'e')
    for y in range(3, m - 5, 4):
        c.h_line(2, 29, y, 'F').h_line(2, 29, y - 3, 'e')
        c.dot(5, y - 2, 'k').dot(26, y - 2, 'k')
    for y in range(1, m - 6, 8):
        c.h_line(12, 18, y, 'f')
    c.v_line(2, 0, m - 6, 'k').v_line(29, 0, m - 6, 'k').rect(2, m - 6, 29, m - 4, 'F').h_line(2, 29, m - 6, 'k').h_line(2, 29, m - 3, 'k')
    for x in (1, 26):
        for y in range(4, m - 4, 16):
            c.box(x, y, x + 4, y + 5, 'k', 'f').h_line(x + 1, x + 3, y + 1, 'e')
        c.box(x, m - 11, x + 4, m, 'k', 'F').h_line(x + 1, x + 3, m - 10, 'e').h_line(x - 1, x + 5, m, 'B')
    return c


def boat():
    """a rowing boat, two wide"""
    c = Canvas(32, 16, WATER)
    for y in range(3, 15):
        t = (y - 3) / 11
        a, b = 1 + t * t * 5, 30 - t * t * 4
        for x in range(32):
            if a <= x <= b:
                c.dot(x, y, 'k' if x < a + 1 or x > b - 1 or y in (3, 14) else 'e' if y == 4 else 'F' if y < 8 else 'k' if y == 8 else 'f' if y < 11 else 'F')
    for x in (9, 19):
        c.rect(x, 5, x + 3, 7, 'e').v_line(x + 4, 5, 7, 'k')
    for k in range(17):                                    # an oar laid across it
        c.dot(12 + k, 10 - k // 2, 'e').dot(12 + k, 11 - k // 2, 'k')
    c.rect(8, 10, 12, 12, 'e').h_line(8, 12, 13, 'k')
    return c.h_line(3, 7, 15, 'a').h_line(12, 24, 15, '*')


# ---- putting them on a set ----------------------------------------------------------------------------------------------------------------

def walls(s, stone='W', green='H', rail='='):
    """the three that run on by themselves: W dry-stone wall, H hedge, = rail fence"""
    if stone:
        s.letters[stone] = fence(s, 'wall', dry_wall, 'dry-stone wall')
    if green:
        s.letters[green] = fence(s, 'leaf', hedge, 'low hedge')
    if rail:
        s.letters[rail] = fence(s, 'wall', rail_fence, 'rail fence')


def gates(s, name='gate', paint='tTu', grounds=('lawn', 'lane'), wides=(2,), sides=(), opened=True):
    """`<name>`, `<name> open`: a gate two tiles wide in a wall that runs east to west (3 wide: `<name> 3`); `sides`: also in one that runs
    north to south, `<name> side`. `opened`: False none, 'side' only those"""
    for w in wides:
        n = name if w == 2 else '%s %d' % (name, w)
        s.thing(n, [Layer(gate(w, paint), 'wall')], 1, grounds=grounds, on=True, note='stands in a gap of W; its row of posts is over the player')
        if opened and opened != 'side':
            s.thing(n + ' open', [Layer(gate(w, paint, False), 'wall')], 1, open_=[(x, 1) for x in range(w)], grounds=grounds, on=True)
    for h in sides:
        for shut in (True, False) if opened else (True,):
            s.thing('%s side%s' % (name, '' if shut else ' open'), [Layer(side_gate(h, paint, shut), 'wall')], 0, grounds=grounds, on=True,
                    open_=[] if shut else [(0, y) for y in range(h)], note='in a wall W that runs north to south')


def dens(s, grounds=('lawn',), lights=('', 'red', 'purple')):
    """`den`, `den red`, `den purple`; wants the bank 'den': DEN_COLOURS. One steps up to it from any side"""
    for light in lights:
        s.thing(('den ' + light).strip(), [Layer(den(light), 'den')], 2 if light else 0, grounds=grounds, on=True,
                note='its lower three rows lie where the dark one lies; the shaft of light is over the player' if light else 'a ring of stones; solid')


PROPS = {'phone box': (phone_box, 'town', 2), 'letter box': (letter_box, 'town', 1), 'street lamp': (street_lamp, 'town', 2), 'notice board': (notice_board, 'town', 1),
         'signpost': (signpost, 'wall', 1), 'flower tub': (flower_tub, 'town', 0), 'round bush': (box_bush, 'leaf', 0), 'birch': (birch, 'leaf', 2),
         'green conifer': (lambda: big_conifer(0), 'fir', 3), 'blue conifer': (lambda: big_conifer(1), 'fir', 3), 'rust conifer': (lambda: big_conifer(2), 'fir', 3)}


def props(s, names, grounds=('lawn',), **how):
    for n in names:
        draw, bank, over = PROPS[n]
        s.thing(n, [Layer(draw(), bank)], over, grounds=grounds, on=True, **how)


def fall(high=2):
    """a beck that falls over a rock, two wide and `high` + 2 high: its lip, the fall, foam where it meets the pool"""
    c = Canvas(32, 16 * (high + 2), WATER)
    foot = 16 * (high + 1)
    for y in range(c.h):
        for x in range(32):
            u = min(x, 31 - x)                                         # both halves alike
            n, wave = (u * 7 + u // 3) % 5, (0, 1, 1, 2, 2, 1, 0, 0)[u % 8]
            if y < 9 - wave:
                k = 'k' if u < 1 else 'f' if u < 2 else 'k' if u < 3 else 'C' if u < 4 else 'a' if (u + y * 5) % 13 < 2 else 'A'
            elif y < 13 - wave:
                k = 'k' if u < 1 else 'w' if y > 10 - wave else '*'
            elif y < foot + 2 + wave:
                v = (y + (u * 5 % 7)) % 8
                k = 'k' if u < 1 else 'B' if u < 2 else 'w' if n == 0 and v < 4 else '*' if n in (0, 3) and v < 6 else 'a' if n in (1, 3) else 'B' if n == 2 and v > 5 else 'A'
            elif y < foot + 8 + wave and ((u + y) % 4 or y < foot + 5):
                k = 'w' if (u * 3 + y) % 7 or y < foot + 4 else '*'
            else:
                k = 'a' if y < foot + 11 + wave and (u + y) % 3 else 'A'
            c.dot(x, y, k)
    return c


def in_water(s, name, canvas, bank='water', behaviour=0x10):
    """a solid thing that stands in the lake"""
    ids = [[s.cell([Layer(canvas, bank)], x, y, s.grounds['water'], False, behaviour) for x in range(canvas.w // 16)] for y in range(canvas.h // 16)]
    s.things[name] = {'ids': ids, 'solid': [[1] * len(ids[0]) for _ in ids], 'on': 'p'}
