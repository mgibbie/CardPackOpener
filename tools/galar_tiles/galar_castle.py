"""The castle town HAMMERLOCKE: curtain walls of grey-gold stone that one can also see from above, round towers under slate cones, the
gatehouse with its two dragons' heads, the castle that is a stadium, the dry moat. The letters are those of canvas.HOUSE."""
import math

from build import Layer
from canvas import Canvas, HOUSE
from galar import TOWN, way, WAY
from galar_houses import chimney, DOOR, gable, pantiles, roof, rubble, SASH, wall
from grounds import cut_corner, depth, E, letter, N, S, W as WEST

# slate, grey-gold stone, lamplight in the windows, wood and iron, red banners
CASTLE_COLOURS = '34303e 93a3bc 6d7d9c 505d7e 3a4463 eee4c8 d2c6a4 ae a288 847a70 ffe9a0 e8a84c a87c50 664834 ffffff c43c4a'.replace('ae a288', 'aea288').split()
# the town below it: dark stone, roofs of brown-red tiles, white frames, blue doors
QUARTER_COLOURS = '34303c d08a6c ac6450 84483e 5e3234 c6c2c2 a6a2a6 88848c 68646e fff0b8 e8bc64 a87c54 6c4c3a ffffff 3e6496'.split()
SEE = {'castle': CASTLE_COLOURS, 'quarter': QUARTER_COLOURS}
DARKER = {'*': 'w', 'w': 'W', 'W': 'v', 'v': 'V', 'V': 'K', 'K': 'K', 'r': 'R', 'R': 'q', 'q': 'Q', 'Q': 'K'}


def ashlar(x, y):
    """large dressed blocks, two pieces in all"""
    row, ry = divmod(y, 8)
    rx = (x + row % 2 * 8) % 16
    return 'v' if ry == 7 or rx == 15 else 'w' if ry == 0 and rx < 9 or rx == 0 and ry < 4 else 'W'


def merlons(c, x0, x1, y, high=8, look=ashlar):
    """battlements along x0..x1, their tops at y; ten pixels of stone, six of air. Below them runs a string course: next free line"""
    for x in range(x0, x1 + 1):
        k = (x - x0) % 16
        solid = 2 <= k < 14 if (x1 - x0 + 1) % 16 == 0 else k < 10
        for j in range(high):
            if solid:
                e = k in (2, 13)
                c.dot(x, y + j, 'K' if e or j == 0 else '*' if j == 1 else 'w' if j < 4 or k == 3 else 'W')
            elif j >= high - 3:
                c.dot(x, y + j, 'KwW'[j - high + 3])
    y += high
    c.h_line(x0, x1, y, 'K').h_line(x0, x1, y + 1, 'w').h_line(x0, x1, y + 2, 'v').h_line(x0, x1, y + 3, 'K')
    return y + 4


def face(x, y, near):
    """`B` the front of a curtain wall: battlements in its first row, a dark foot in its last"""
    if not near & N:
        k = x % 16
        solid = 2 <= k < 14
        if y < 8:
            return ('K' if k in (2, 13) or y == 0 else '*' if y == 1 else 'w' if y < 4 or k == 3 else 'W') if solid else 'V' if y < 5 else 'K' if y == 5 else 'w' if y == 6 else 'W'
        if y < 12:
            return 'Kwv K'.replace(' ', '')[y - 8]
    for open_, k, a in ((not near & WEST, x, 'w'), (not near & E, 15 - x, 'V')):
        if open_ and k < 2:
            return 'K' if k == 0 else a
    if not near & S and y > 12:
        return 'K' if y == 15 else 'V' if y == 14 else 'v'
    return 'V' if not near & N and y == 12 else ashlar(x, y)


def walk(x, y, near):
    """`b` the way along the top of a wall, seen from above: flags between two parapets"""
    d, side = depth(x, y, near)
    k = x if side in ('n', 's') else y
    if d < 5:
        tooth = 2 <= k % 16 < 14 if len(side) == 1 else True
        if d == 0:
            return 'K'
        if d < 4:
            return ('*' if d == 1 else 'w' if d == 2 else 'W') if tooth else ('V' if k % 16 in (1, 14) else 'v')
        return 'K'
    if d == 5 and side in ('n', 'w', 'nw'):
        return 'V'
    return 'V' if y % 8 == 7 or (x + y // 8 * 8) % 16 == 15 else 'v'


def trench(x, y, near):
    """`o` the dry moat below a castle wall: it lies in the wall's shade, weeds and earth at the bottom, a rim of stone on the far side"""
    if cut_corner(x, y, near, 3):
        return None
    d, side = depth(x, y, near)
    if d < 3 and 'n' not in side:
        return 'S' if d == 0 and side in ('w', 'sw') else 's' if d < 2 else 'H'
    if not near & N and y < 5 or d == 3 and side in ('w', 'e'):
        return 'd'
    k = (x * 7 + y * 13 + x * y) % 41
    return 'd' if k < 3 else 'b' if k in (9, 10) else 'c'


def castle_letters(s, bank='castle', moat='o'):
    s.letters['B'] = letter(s, 'the front of a castle wall, two rows or more', bank, HOUSE, face, ground=None, solid=True, thin=True, joins='b')
    s.letters['b'] = letter(s, 'the top of a castle wall, from above', bank, HOUSE, walk, ground=None, solid=True, joins='B')
    s.know('wall', s.letters['B']['blob'])
    s.know('wall top', s.letters['b']['blob'])
    if moat:
        way(s, moat, 'dry moat', trench, solid=True)
        s.know('moat', s.letters[moat]['blob'])


# ---- round towers -------------------------------------------------------------------------------------------------------------------------

def drum(c, cx, r, y0, y1, look=ashlar):
    """the round body of a tower, light from the left"""
    for y in range(y0, y1 + 1):
        for x in range(math.ceil(cx - r), math.floor(cx + r) + 1):
            f = (x - cx) / r
            k = look(x, y)
            if f > .42:
                k = DARKER[k]
            if f > .8:
                k = DARKER[k]
            c.dot(x, y, 'K' if abs(x - cx) > r - 1 else 'w' if -.9 < f < -.6 and k == 'W' else k)
    return c


def cone(c, cx, r, y0, y1):
    """a slate cone, its courses bent"""
    for y in range(y0, y1 + 1):
        half = r * ((y - y0) / (y1 - y0)) ** .92 + .4
        for x in range(math.ceil(cx - half), math.floor(cx + half) + 1):
            f = (x - cx) / half
            course = (y - round((1 - f * f) * 3)) % 5 == 0
            k = 0 if f < -.45 else 1 if f < .2 else 2 if f < .7 else 3
            c.dot(x, y, 'K' if abs(x - cx) > half - 1 or y == y1 else 'rRqQ'[min(3, k + course)])
    return c


def pennant(c, x, y, flip=False):
    """a flag on the tip of a roof"""
    rows = ['K         ', 'KKKKKK    ', 'KeeeeeKKK ', 'Kee*eeeeeK', 'KeeeeeKKK ', 'KKKKKK    ', 'K         ', 'K         ']
    return c.art(x - (9 if flip else 0), y, rows, flip=flip)


def slit(c, x, y, lit=True):
    """a narrow window with a round head"""
    return c.art(x, y, ['  KKKK  ', ' KwwwwK ', 'KwKKKKvK', 'KwKgGKvK', 'KwKgGKvK', 'KwKgGKvK', 'KwKKKKvK', 'KwKgGKvK', 'KwKgGKvK', 'KwKGGKvK', 'KwKKKKvK', 'KvvvvvvK', 'KKKKKKKK'],
                 None if lit else {'g': 'Q', 'G': 'Q'})


def banner(c, x, y, high=30, wide=12):
    """a long banner, red with a white tower's mark, two points below"""
    m = wide - 1
    c.h_line(x - 1, x + wide, y, 'K').h_line(x - 1, x + wide, y + 1, 't')
    for j in range(2, high):
        for i in range(wide):
            cut = high - 5 + abs(i - m / 2) * .8
            if j <= cut:
                c.dot(x + i, y + j, 'K' if i in (0, m) or j + 1 > cut else '*' if i in (1, m - 1) else 'e')
    mid, w = y + high // 2 - 6, wide // 2
    return c.art(x + w - 4, mid, ['** ** **', '********', ' ****** ', '  ****  ', '  ****  ', ' ****** ', '********'])


def round_tower(high=6, flag=True, lit=True, foot=True):
    """three wide: a drum with battlements that lean out, a cone of slate above"""
    c = Canvas(48, high * 16)
    m, cx = c.h - 1, 23.5
    cone(c, cx, 19, 8 if flag else 3, 40)
    drum(c, cx, 18.6, 41, m)
    drum(c, cx, 22.5, 42, 54, lambda x, y: 'w' if y < 45 else 'W' if (x // 5) % 2 or y < 48 else 'V')
    c.h_line(2, 45, 41, 'K').h_line(2, 45, 54, 'K')
    if flag:
        c.v_line(23, 0, 9, 'K')
        pennant(c, 23, 0)
    slit(c, 20, 62, lit)
    if foot:
        c.h_line(6, 41, m, 'K').h_line(7, 40, m - 1, 'V')
    return c


# ---- the dragons, the gate ----------------------------------------------------------------------------------------------------------------

DRAGON = ['        KK                      ',
          '       KwWK    KK               ',
          '      KwWVK   KwWK              ',
          '      KwWK   KwWVK              ',
          '     KwWVK  KwWVK               ',
          '     KwWK  KwWVKKKK             ',
          '    KwWVK KwWVKwwwwKKK          ',
          '    KwWVKKwWWKwwWWWWwwKKK       ',
          '   KwwWWwwwWWwWWWWWWWWWwwKKK    ',
          '  KwwwwWWWWWWKKKKWWWWWWWWWwwKK  ',
          '  KwwWWWWWWWKeegKKWWWWWWWWKKWwK ',
          ' KwwWWWvWWWWWKKKWWWWWWWWWWKKWWVK',
          ' KwWWWvVvWWWWWWWWvvWWWWWWWWWWWVK',
          ' KwWWvVKVvWWWWWvvVVVvvvvWWWWWVK ',
          'KwwWWVKKKVvWWWVKK*KVK*KVKVVVVK  ',
          'KwWWWVK  KVvWVK KKK KKK KK*KK   ',
          'KwWWvVK   KVvK            K     ',
          'KwWWvVK  KVvVKK  K   K          ',
          'KwWWWvVKKVvWvVVKK*KKK*KK        ',
          'KwwWWWvvvvWWWvvVVVVVVVVVK       ',
          ' KwwWWWWWWWWWWWWWWWWvvVK        ',
          ' KwwWWWWWWWvvvvvvvvVVKK         ',
          '  KwwWWWWvVVVVKKKKKKK           ',
          '  KvvWWWWvVKKK                  ',
          '   KVvvvVVK                     ',
          '    KKKKKK                      ']


def dragon(flip=False):
    c = Canvas(32, 32)
    return c.art(0, 3, DRAGON, flip=flip)


def arch(c, x0, x1, top, y1, stone='wWv', dark='K'):
    """a round-headed opening between x0 and x1, ringed with long stones; clear inside"""
    cx, r = (x0 + x1) / 2, (x1 - x0 + 1) / 2
    for y in range(int(top - 7), y1 + 1):
        for x in range(int(x0 - 7), int(x1 + 8)):
            d = math.hypot(x - cx, y - (top + r)) if y < top + r else abs(x - cx)
            if d < r:
                c.dot(x, y, 0)
            elif d <= r + 6.6:
                a = int(math.degrees(math.atan2(top + r - y, x - cx)) // 15) if y < top + r else y // 6 + 40
                joint = (math.degrees(math.atan2(top + r - y, x - cx)) % 15 < 2.4) if y < top + r else y % 6 == 0
                c.dot(x, y, 'K' if d < r + 1 or d > r + 5.6 else stone[2] if joint else stone[0] if x < cx else stone[1])
    return c


def portcullis(c, x0, x1, top, y1):
    """the drawn-up grating that hangs in the head of an arch: only over what is still clear"""
    for y in range(top, y1 + 1):
        for x in range(x0, x1 + 1):
            if not c.get(x, y):
                k = (x - x0) % 8
                spike = y > y1 - 5
                if y > y1 - 5 and k in (3, 4) and (y < y1 - 1 or k == 3):
                    c.dot(x, y, 'V' if k == 3 else 'K')
                elif not spike:
                    c.dot(x, y, 'v' if k == 3 else 'V' if k == 4 or (y - top) % 8 == 4 else 'K')
    return c


def gatehouse():
    """The S gate, ten wide and eight high: two drums under cones, between them the wall with its arch, four tiles wide, and on each
    side of it a dragon's head of stone that looks outward over the bridge."""
    c = Canvas(160, 128)
    y = merlons(c, 40, 119, 34)
    c.fill(lambda a, b: True, ashlar, (40, y, 119, 127))
    c.h_line(40, 119, y, 'V')
    for a, b in ((0, False), (112, True)):
        c.paste(round_tower(8), a, 0, False)
    arch(c, 48, 111, 72, 127, 'wWV')
    portcullis(c, 48, 111, 72, 96)
    c.art(71, 52, SHIELD)
    left = dragon(True)
    c.paste(left, 32, 46).paste(left, 96, 46, True)
    return c


SHIELD = ['KKKKKKKKKKKKKKKKKK', 'K****************K', 'K*eeeeeeeeeeeeee*K', 'K*ee*e**e**e*eee*K', 'K*ee*********eee*K', 'K*eee*******eeee*K', 'K*eeee*****eeeee*K', 'K*eeee**K**eeeee*K', 'K*eeee**K**eeeee*K',
          ' K*ee*******eee*K ', ' K*ee*******eee*K ', '  K*eeeeeeeeee*K  ', '   K*eeeeeeee*K   ', '    KK*eeee*KK    ', '      KK**KK      ', '        KK        ']


def drawbridge(high=3):
    """the bridge of planks over the moat, four wide, on two chains"""
    c = Canvas(64, 16 * high)
    m = c.h - 1
    for y in range(0, m + 1):
        for x in range(4, 60):
            c.dot(x, y, 'T' if y % 8 == 7 else 'K' if x in (4, 59) else 't' if (x + y // 8 % 2 * 12) % 24 else 'T')
    for x in (9, 53):
        c.v_line(x, 0, m, 'V').v_line(x + 1, 0, m, 'K')
        for y in range(3, m, 8):
            c.dot(x, y, 'w')
    for x in (0, 61):
        for y in range(0, m + 1):
            c.dot(x + (y // 4) % 2, y, 'K' if y % 4 < 1 else 'v')
    return c


def tall_window(c, x, y, high=30, lit=True):
    """a pointed window of two lights, one tile wide"""
    head = ['      KKKK      ', '    KKwwWWKK    ', '   KwwKKKKWVK   ', '  KwwKgggGKWVK  ', '  KwKgggggGKVK  ', '  KwKggKKgGKVK  ']
    swap = None if lit else {'g': 'Q', 'G': 'Q'}
    c.art(x, y, head, swap)
    for j in range(6, high):
        c.art(x, y + j, ['  KwKKKKKKKKVK  ' if j % 9 == 8 else '  KwKggKKgGKVK  '], swap)
    return c.art(x, y + high, ['  KwKKKKKKKKVK  ', ' KKKKKKKKKKKKKK ', ' KwwwwwwwwwWWVK ', ' KKKKKKKKKKKKKK '])


def great_door(c, x0, x1, top, y1):
    """two leaves of oak with iron bands and rings, under what an arch leaves clear"""
    mid = (x0 + x1 + 1) // 2
    for y in range(top, y1 + 1):
        for x in range(x0, x1 + 1):
            if not c.get(x, y):
                k = min(x - x0, x1 - x) % 8
                iron = (y1 - y) % 20 in (5, 6, 7)
                c.dot(x, y, 'K' if x in (mid - 1, mid) or y == y1 else ('Q' if (y1 - y) % 20 == 6 and k % 4 != 1 else 'r' if (y1 - y) % 20 == 6 else 'K') if iron else 'K' if k == 7 else 'T' if k in (0, 6) else 't')
    for x in (mid - 7, mid + 4):
        c.art(x, y1 - 17, ['KKKK', 'KggK', 'KGGK', 'KKKK'])
    return c


def castle_front():
    """The castle that is a stadium, twenty wide and twelve high: the tower in its middle goes up out of the picture, so it belongs at the
    very top of a map. Round towers at both ends, a wall with banners, a gate of oak three tiles wide between two dragons' heads."""
    c = Canvas(320, 192)
    y = merlons(c, 32, 287, 50)
    c.fill(lambda a, b: True, ashlar, (32, y, 287, 191))
    drum(c, 159.5, 46, 0, 118)                                                             # the tower whose top nobody sees
    for y in (22, 86):
        for x in range(114, 206):
            c.dot(x, y, 'K').dot(x, y + 1, 'w' if x < 180 else 'W').dot(x, y + 2, 'v' if x < 180 else 'V').dot(x, y + 3, 'K')
    for x in (128, 152, 176):
        tall_window(c, x, 34)
    banner(c, 154, -8, 26)
    y = merlons(c, 104, 215, 98)                                                           # the gate stands forward
    c.fill(lambda a, b: True, lambda a, b: ashlar(a + 8, b), (104, y, 215, 191)).v_line(104, y - 4, 191, 'K').v_line(215, y - 4, 191, 'K').v_line(105, y, 190, 'w').v_line(214, y, 190, 'V')
    for y in range(102, 192):
        c.dot(216, y, 'V').dot(217, y, 'V')
    arch(c, 136, 183, 128, 191, 'wWV')
    great_door(c, 136, 183, 128, 191)
    d = dragon(True)
    c.paste(d, 104, 110).paste(d, 184, 110, True)
    for x in (48, 80, 224, 256):
        tall_window(c, x, 82)
    for x in (66, 242):
        banner(c, x, 78, 46)
    for x in (116, 196):
        slit(c, x, 158)
    c.h_line(32, 287, 191, 'K')
    for x in range(33, 287):
        if c.get(x, 190) in [HOUSE[k] for k in 'wWv']:
            c.dot(x, 190, 'V')
    t = round_tower(10)
    c.paste(t, 0, 32).paste(t, 272, 32)
    return c


def set_in(s, name, layers, ground, over=(), open_=(), door=None, note=None, behaviour=None):
    """a stamp that stands on more than one ground: `ground(x, y)` names it for every cell, `over(x, y)` says what is drawn over the player"""
    w, h = layers[0].canvas.w // 16, layers[0].canvas.h // 16
    ids = [[s.cell(layers, x, y, s.grounds[ground(x, y)], (x, y) in over, 0x69 if (x, y) == door else (behaviour or {}).get((x, y), 0)) for x in range(w)] for y in range(h)]
    s.things[name] = {'ids': ids, 'solid': [[0 if i is None or (x, y) in open_ or (x, y) in over else 1 for x, i in enumerate(r)] for y, r in enumerate(ids)],
                      'over': [[1 if (x, y) in over and i is not None else 0 for x, i in enumerate(r)] for y, r in enumerate(ids)]}
    if door:
        s.things[name]['door'] = list(door)
    if note:
        s.things[name]['note'] = note
    s.used[name] = '-'
    return s


# ---- the quarters W and E of the castle -----------------------------------------------------------------------------------------------------

def steep_house(door=16):
    """a house four wide and six high that turns its gable to the street: dark stone, a tall roof, two floors"""
    c = Canvas(64, 96)
    gable(c, 31.5, 4, 31.5, 95, rubble, 1.35)
    c.v_line(0, 46, 95, 'K').v_line(63, 46, 95, 'K').h_line(0, 63, 95, 'K').h_line(1, 62, 94, 'V')
    c.art(24, 24, SASH)
    for x in (8, 40):
        c.art(x, 48, SASH)
    c.art(door, 72, DOOR).art(40, 72, SASH)
    c.h_line(1, 62, 66, 'V').h_line(1, 62, 67, 'w').h_line(1, 62, 68, 'V')
    return c


def shop_house(sign):
    """a shop five wide and five high under tiles, a wide window with an awning, a sign that hangs out: 'cup', 'hanger', 'scissors'"""
    c = Canvas(80, 80)
    y = roof(c, 0, 9, 79, 34, pantiles)
    chimney(c, 58, 0, 18, rubble)
    wall(c, 2, y, 77, 79)
    c.art(56, 56, DOOR)
    c.box(8, 48, 47, 75, 'K', '*').box(11, 51, 44, 72, 'K', 'g').v_line(27, 52, 71, '*').v_line(28, 52, 71, '*').rect(12, 62, 26, 71, 'G').rect(29, 62, 43, 71, 'G')
    for x in range(6, 50):
        for j in range(9):
            c.dot(x, 45 + j, 'K' if j == 0 or j == 8 or x in (6, 49) else ('*' if (x - 6) // 4 % 2 else 'e') if j < 7 or (x - 6) % 4 in (1, 2) else 'K')
    c.art(14, 63, SHOWN[sign], {'x': 'T'}).art(31, 63, SHOWN[sign], {'x': 'T'})
    c.box(57, 37, 70, 51, 'K', '*').art(59, 39, SIGNS[sign])
    return c


SIGNS = {'clock': ['   KKKK   ', '  K*K**K  ', ' K**K***K ', 'K***K****K', 'K***K****K', 'K***KKK**K', 'K********K', ' K******K ', '  K****K  ', '   KKKK   ', '          '],
         'cup': ['          ', ' K  K  K  ', '  K  K    ', ' KKKKKKK  ', ' KeeeeeKKK', ' KeeeeeK K', ' KeeeeeKKK', ' KKeeeKK  ', '  KKKKK   ', 'KKKKKKKKK ', '          '],
         'hanger': ['    KKK   ', '   K   K  ', '       K  ', '     KK   ', '     K    ', '   KKeKK  ', '  KeeeeeK ', ' KeKeeeKeK', ' KKKeeeKKK', '   KeeeK  ', '   KKKKK  '],
         'scissors': [' K      K ', ' KK    KK ', '  KK  KK  ', '   KKKK   ', '    KK    ', '   KKKK   ', '  KK  KK  ', ' eee  eee ', 'e   ee   e', 'e   ee   e', ' eee  eee ']}
SHOWN = {'clock': ['  KKKKKKKK  ', '  KeeeeeeK  ', '  Ke*ee*eK  ', '  KeeeeeeK  ', '  K*eeee*K  ', '  KKKKKKKK  ', '   KK  KK   ', '  KKKKKKKK  '],
         'cup': ['            ', '   KKKKK    ', '  K***eeK   ', ' K*eeeeeeK  ', ' KKKKKKKKKK ', '  tttttttt  ', '     xx     ', '     xx     '],
         'hanger': ['    KKKK    ', '   KeeeeK   ', '  KeeeeeeK  ', '  KKeeeeKK  ', '   KeeeeK   ', '  KeeeeeeK  ', '  KeeeeeeK  ', '  KKKKKKKK  '],
         'scissors': ['   KKKKKK   ', '  KttttttK  ', '  KtttttTK  ', '  KTwwwwTK  ', '  KTwwwwTK  ', '   KwwwwK   ', '    KwwK    ', '   KKKKKK   ']}


def hopscotch():
    """chalk on the cobbles: eight squares and a round home, three wide and seven high, walked on; letters of WAY"""
    c = Canvas(48, 112, WAY)
    for (x, y), n in zip(((16, 96), (16, 80), (8, 64), (24, 64), (16, 48), (8, 32), (24, 32), (16, 16)), '12345678'):
        c.box(x, y, x + 15, y + 15, 's').art(x + 6, y + 5, DIGITS[n])
        for a, b in ((3, 0), (9, 15), (0, 10), (15, 4)):
            c.dot(x + a, y + b, 0)
    for y in range(16):
        for x in range(48):
            if 6.6 < math.hypot((x - 23.5) * .8, y - 7.6) < 7.9 and (x, y) not in ((20, 1), (31, 6)):
                c.dot(x, y, 's')
    return c


DIGITS = {'1': [' s ', 'ss ', ' s ', ' s ', 'sss'], '2': ['ss ', '  s', ' s ', 's  ', 'sss'], '3': ['ss ', '  s', ' s ', '  s', 'ss '], '4': ['s s', 's s', 'sss', '  s', '  s'],
          '5': ['sss', 's  ', 'ss ', '  s', 'ss '], '6': [' ss', 's  ', 'sss', 's s', 'sss'], '7': ['sss', '  s', ' s ', ' s ', ' s '], '8': ['sss', 's s', 'sss', 's s', 'sss']}


def stone_ball():
    """a POKé BALL carved from one block, on a round foot, three wide and three high; letters of canvas.HOUSE in stone"""
    c = Canvas(48, 48)
    for y in range(36, 48):
        for x in range(48):
            d = math.hypot((x - 23.5) / 21, (y - 41.5) / 5.6)
            if d <= 1:
                c.dot(x, y, 'K' if d > .93 else 'V' if y > 43 else 'w' if x < 20 else 'W')
    for y in range(44):
        for x in range(48):
            dx, dy = x - 23.5, y - 21.5
            d = math.hypot(dx, dy)
            if d <= 20.6:
                f = (dx * .6 + dy * .8) / 20 + d / 60
                k = '*' if f < -.5 else 'w' if f < -.12 else 'W' if f < .3 else 'v' if f < .7 else 'V'
                band = abs(dy - 3 + dx * dx / 130)
                b = math.hypot(dx, dy - 3)
                if band < 2.6:
                    k = 'K' if band > 1.5 else 'V'
                if b < 7.6:
                    k = 'K' if b > 6.5 or 3 < b < 4.1 else 'w' if dx + dy < 3 else 'W'
                c.dot(x, y, 'K' if d > 19.6 else k)
    return c


def vault_door():
    """the door of the vault in a castle wall, five wide and four high: an arch of long stones, a round window, steps on both sides"""
    c = Canvas(80, 64)
    c.fill(lambda a, b: True, ashlar, (0, 0, 79, 63))
    arch(c, 24, 55, 22, 63, 'wWV')
    great_door(c, 24, 55, 22, 63)
    for x in range(80):
        if c.get(x, 63) not in (HOUSE['K'],) and not 24 <= x <= 55:
            c.dot(x, 63, 'K').dot(x, 62, 'V')
    return c


def arches():
    """a railway on arches, four wide and four high, one after the other: rails behind a parapet, two arches of brick, dark below"""
    c = Canvas(64, 64)
    for y in range(9):
        for x in range(64):
            c.dot(x, y, 'K' if y in (1, 4) else 'w' if y in (0, 3) else 'V' if x % 8 < 5 else 'K')
    c.h_line(0, 63, 8, 'K').rect(0, 9, 63, 11, 'w').h_line(0, 63, 12, 'v').h_line(0, 63, 13, 'V').h_line(0, 63, 14, 'K')
    for x in range(7, 64, 8):
        c.dot(x, 10, 'v').dot(x, 11, 'v')
    c.fill(lambda a, b: True, rubble, (0, 15, 63, 63)).h_line(0, 63, 15, 'V')
    for x0 in (0, 32):
        for y in range(18, 64):
            for x in range(x0, x0 + 32):
                d = math.hypot(x - x0 - 15.5, y - 31) if y < 31 else abs(x - x0 - 15.5)
                if d < 10:
                    c.dot(x, y, 'K' if d > 9 or x > x0 + 10 or y < 31 else 'V')
                elif d < 13:
                    c.dot(x, y, 'V' if (y if y >= 31 else x + y) % 4 == 3 or d > 12 else 'w' if x < x0 + 16 else 'W')
    return c.h_line(0, 63, 63, 'K')


def train(long=6):
    """an engine and its coach at the parapet, `long` wide and two high: red and cream, its wheels behind the wall; letters of TOWN"""
    c = Canvas(long * 16, 32, TOWN)
    m, e = c.w - 1, 40
    c.box(e + 4, 2, m, 24, 'K', 'R').h_line(e + 5, m - 1, 3, 'V').h_line(e + 4, m, 5, 'K').rect(e + 5, 4, m - 1, 4, 'v')                 # the coach
    c.h_line(e + 5, m - 1, 6, 'r').rect(e + 5, 17, m - 1, 18, '*').h_line(e + 5, m - 1, 23, 'q')
    for x in range(e + 8, m - 8, 8):
        c.box(x, 8, x + 6, 15, 'K', 'g').h_line(x + 1, x + 5, 13, 'G').h_line(x + 1, x + 5, 14, 'G').dot(x + 1, 9, '*')
    c.box(24, 1, e, 24, 'K', 'R').h_line(23, e + 1, 1, 'K').h_line(25, e - 1, 2, 'V').h_line(25, e - 1, 3, 'K').box(28, 6, 36, 14, 'K', 'g').rect(29, 11, 35, 13, 'G')   # the cab
    c.box(4, 9, 24, 21, 'K', 'R').h_line(5, 23, 10, 'r').h_line(5, 23, 11, 'r').h_line(5, 23, 19, 'q').h_line(5, 23, 20, 'q').v_line(12, 10, 20, 'Y').v_line(18, 10, 20, 'Y')
    c.box(1, 7, 5, 22, 'K', 'i').box(6, 2, 10, 9, 'K', 'i').h_line(5, 11, 2, 'K').h_line(5, 11, 1, 'K').box(14, 5, 18, 9, 'K', 'Y')
    c.box(0, 21, m, 25, 'K', 'i').h_line(1, m - 1, 22, 'V')
    for x in list(range(4, 40, 8)) + [e + 8, e + 16, m - 23, m - 15]:
        c.box(x, 23, x + 6, 28, 'K', 'i').h_line(x + 1, x + 5, 22, 'K').rect(x + 2, 24, x + 4, 26, 'v')
    return c


def train_on_arches():
    """[(canvas, bank)]: the same railway eight wide and five high with a train on it that looks over the parapet"""
    rail, cars = Canvas(128, 80), Canvas(128, 80, TOWN)
    rail.paste(arches(), 0, 16).paste(arches(), 64, 16)
    rail.px[16:24, 16:112] = 0
    cars.paste(train(), 16, 0)
    cars.px[24:] = 0
    return [(cars, 'town'), (rail, 'quarter')]
