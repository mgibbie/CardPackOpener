"""KalosTower: the Tower of Mastery inside. Pale round stone, a ramp from floor to floor, a statue of grey stone that goes up through the
storeys; and the roof, a round of slabs with nothing about it but sky. Drawn for the first set 'Building' (see halls.py)."""
import math

from PIL import Image, ImageDraw

import keep
from halls import WAY, Hall, column, cylinder

PALE = 'K 5a526a  * ffffff  a f6eee6  b e6ded5  c d5cdbd  d bdb49c  e 947b73  k 312941  f e6e6e6  g d5d5de  h bdbdcd  i 9c9cb4  s 9cd5ff  y f6d573  Y cd943a'
GREY = 'K 313149  * f6f6ff  a dedee6  b c5c5cd  c a4a4b4  d 83839c  e 626283  f 4a4a6a  y f6d573  Y cd943a  o 8b5a31  w f6eee6  W d5cdbd  r cd625a  q 947b73'
SKY = 'K 41527b  * ffffff  w e6f6ff  s 9cd5ff  S 7bbdf6  t c5e6ff  b 5aa4de  B 4183bd  y f6e6a4  Y dec583  g 8bc573  G 5a9c5a  a f6eee6  c d5cdbd  o ffa462'
CLOTH = 'K 52314a  * fff6de  l f6decd  r de5a52  R b43952  D 83294a  y ffde73  Y cd9441  b 6283cd  B 415a9c  g 7bbd83  p dec5a4  P bd9c7b  v 9c73bd  f ffb45a'


def courses(x, y):
    """rounded blocks of pale stone, two rows to a tile"""
    v, u = y % 8, (x + (y // 8) % 2 * 8) % 16
    return 'd' if v == 7 or u == 15 else 'a' if v == 0 or u == 0 else 'c' if v == 6 else 'b'


def wall_top(x, y):
    if y < 5:
        return '*' if y < 2 else 'a' if y < 4 else 'K'
    return 'c' if y == 5 else 'e' if y == 6 else courses(x, y)


def wall_low(x, y):
    return 'K' if y == 15 else 'i' if y == 14 else 'h' if y == 13 else 'f' if y == 12 else 'e' if y == 11 else courses(x, y)


def slabs(x, y):
    """wide slabs: one to a tile, a light upper edge"""
    return 'h' if x == 15 or y == 15 else 'f' if y == 0 or x == 0 else 'g'


def level(y):
    """the wall as a stripe pattern without upright joints, for the rounded corners; y from 0 to 47"""
    return wall_top(3, y) if y < 16 else courses(3, y) if y < 32 else wall_low(3, y - 32)


# ---- shapes with corners


def shape(c, points, tone, line='K', mirror=False):
    """a polygon with an outline; tone is a letter or a function of (x, y)"""
    for flip in (False, True) if mirror else (False,):
        pts = [((c.w - 1 - x) if flip else x, y) for x, y in points]
        im = Image.new('L', (c.w, c.h))
        ImageDraw.Draw(im).polygon(pts, fill=1, outline=2 if line else 1)
        px = im.load()
        c.fill(lambda x, y: px[x, y] == 1, (lambda x, y: tone(c.w - 1 - x if flip else x, y)) if callable(tone) else tone)
        if line:
            c.fill(lambda x, y: px[x, y] == 2, line)
    return c


def statue(s):
    """seven wide, nine high. Half of it is drawn; the other half is its reflection"""
    c = s.paper(7, 9, 'grey')
    for y0, ry, half, tones in ((133, 9.5, 54.5, 'bcd'), (124, 9, 47.5, 'abc')):      # two round steps
        for k in range(int(y0), int(y0) + (9 if y0 == 133 else 8)):
            c.fill(lambda x, y: y == k + int(ry * math.sqrt(max(0, 1 - ((x - 55.5) / half) ** 2))) and abs(x - 55.5) <= half,
                   lambda x, y: tones[0] if abs(x - 55.5) < half * .45 else tones[1] if abs(x - 55.5) < half * .8 else tones[2])
        end = 9 if y0 == 133 else 8
        for far, t in ((half, 'K'), (half - 1, '*'), (half - 3, 'a')):
            c.fill(lambda x, y: ((x - 55.5) / far) ** 2 + ((y - y0) / (ry * far / half)) ** 2 <= 1, t)
        for x in range(112):
            if abs(x - 55.5) <= half:
                d = int(ry * math.sqrt(max(0, 1 - ((x - 55.5) / half) ** 2)))
                c.dot(x, min(143, y0 + d + end), 'K').dot(x, y0 + d, 'e')
        for x in (0, 1):
            c.v_line(int(55.5 - half) + x, y0, y0 + end - 1, 'K' if x == 0 else tones[2]).v_line(int(55.5 + half) - x, y0, y0 + end - 1, 'K' if x == 0 else tones[2])
    H = lambda pts: [(55 - x, y) for x, y in pts]          # x counts outwards from the middle
    out = lambda light, mid, dark, a, b: lambda x, y: light if 55 - x < a else mid if 55 - x < b else dark
    # what flies out behind the head
    shape(c, H([(6, 33), (18, 27), (31, 28), (43, 36), (52, 51), (51, 57), (42, 49), (30, 41), (18, 41), (8, 44)]), lambda x, y: 'f' if 55 - x > 41 else 'c' if y < 34 + (55 - x) * .12 else 'd', mirror=True)
    shape(c, H([(6, 42), (17, 40), (28, 47), (36, 59), (39, 74), (35, 77), (28, 64), (19, 54), (8, 50)]), lambda x, y: 'f' if y > 62 else 'c' if y < 50 else 'd', mirror=True)
    # legs
    shape(c, H([(9, 100), (17, 99), (18, 117), (9, 118)]), out('b', 'c', 'd', 13, 16), mirror=True)
    shape(c, H([(3, 119), (6, 115), (18, 114), (24, 121), (22, 126), (4, 127)]), lambda x, y: 'a' if y < 118 else 'b' if y < 123 else 'd', mirror=True)
    shape(c, H([(1, 82), (15, 80), (22, 90), (21, 101), (15, 107), (6, 104), (1, 92)]), out('b', 'c', 'd', 11, 18), mirror=True)
    # body, chest
    shape(c, H([(0, 52), (13, 52), (19, 60), (14, 72), (10, 80), (13, 87), (0, 92)]) + [(56, 92), (56, 52)], 'c', line=None, mirror=True)
    shape(c, H([(-1, 52), (12, 51), (20, 58), (18, 66), (15, 72), (17, 74), (11, 80), (8, 86), (4, 84), (-1, 90)]), out('a', 'b', 'c', 8, 15), mirror=True)
    # arms
    shape(c, H([(15, 52), (23, 55), (31, 69), (29, 77), (23, 75), (16, 64)]), out('c', 'c', 'd', 20, 24), mirror=True)
    shape(c, H([(24, 72), (32, 70), (40, 84), (40, 94), (30, 95), (26, 85)]), out('b', 'c', 'd', 32, 36), mirror=True)
    shape(c, H([(38, 86), (51, 79), (42, 94)]), lambda x, y: '*' if y < 88 else 'b', mirror=True)
    shape(c, H([(29, 92), (39, 91), (44, 99), (41, 108), (34, 110), (28, 102)]), out('c', 'd', 'e', 34, 40), mirror=True)
    c.rect(55, 53, 56, 84, 'a')
    # the spike of the chest
    shape(c, H([(-1, 60), (5, 66), (-1, 80)]), lambda x, y: '*' if y < 68 else 'b', mirror=True)
    # ears, head
    shape(c, H([(2, 29), (4, 10), (8, 1), (14, 14), (14, 32)]), lambda x, y: 'b' if 55 - x < 7 else 'c', mirror=True)
    shape(c, H([(6, 26), (7, 12), (8, 8), (11, 16), (11, 28)]), 'e', line=None, mirror=True)
    shape(c, H([(-1, 23), (7, 25), (15, 31), (15, 39), (9, 47), (5, 53), (-1, 54)]), lambda x, y: 'a' if y < 29 else 'b' if y < 42 else 'c', mirror=True)
    shape(c, H([(3, 38), (15, 32), (14, 39), (9, 43), (5, 43)]), 'f', line=None, mirror=True)
    shape(c, H([(5, 40), (12, 36), (11, 39), (7, 41)]), '*', line=None, mirror=True)
    shape(c, H([(-1, 37), (4, 41), (6, 48), (4, 52), (-1, 53)]), lambda x, y: 'a' if y < 47 else 'c', line=None, mirror=True)
    c.rect(53, 45, 58, 47, 'K').h_line(54, 57, 48, 'K').v_line(55, 24, 36, 'b').v_line(56, 24, 36, 'b').h_line(51, 60, 51, 'e')
    c.box(40, 133, 71, 139, 'K', 'y').h_line(41, 70, 138, 'Y')
    for x in range(44, 68, 4):
        c.rect(x, 135, x + 1, 136, 'o')
    return c


def bend(s, right):
    """the back wall comes round to the side of the room: three wide, six high"""
    c = s.paper(3, 6, 'pale')
    for x in range(48):
        shift = round(48 - math.sqrt(max(0, 48 ** 2 - (48 - x - .5) ** 2)))
        for y in range(96):
            t = 'k' if y < shift else level(y - shift) if y < shift + 48 else 'h' if y < 64 and y >= 48 and shift > 1 else None
            if t:
                c.dot(47 - x if right else x, y, t)
    return c


def front(s, right):
    """the front of the room comes round too: three wide, three high, a low lip of stone and the dark behind it"""
    c = s.paper(3, 3, 'pale')
    d = lambda x, y: math.hypot(48 - x - .5, y + .5)
    c.fill(lambda x, y: d(47 - x if right else x, y) > 47.5, 'k')
    c.fill(lambda x, y: 43.5 < d(47 - x if right else x, y) <= 47.5, lambda x, y: 'K' if d(47 - x if right else x, y) > 46.5 else 'a' if d(47 - x if right else x, y) > 44.5 else 'e')
    return c


# ---- in the wall


def spiral(s):
    """twenty wide, four high: one turn of the ramp that climbs along the wall. It begins on the floor at the left, where one walks onto it,
    and leaves the picture at the right, on its way to the storey above. One pixel up for every four: its pieces come again every two tiles"""
    c = s.paper(20, 4, 'pale')
    foot = 40                                  # so far it lies level
    edge = lambda x: 56 - max(0, x - foot) // 4
    def tone(x, y):
        v = y - edge(x)
        if x < foot - 8:                       # the slab before it
            return None if x < 8 or y < 46 else 'd' if y == 46 else 'K' if y == 63 else 'c' if y > 60 else '*' if y == 47 else 'a'
        if v < -11:
            return None
        if v < -10:
            return 'd'
        if v < 0:                              # what one walks on, with a rib across it at every step
            return 'd' if (x + 8) % 16 == 0 else '*' if (x + 7) % 16 == 0 else 'g' if v < -8 else 'f'
        if v < 10:                             # the low wall at its outer side
            return 'K' if v == 0 else '*' if v < 3 else 'd' if v == 3 else 'K' if v == 9 else 'd' if x % 16 == 15 else 'b' if v < 7 else 'c'
        return 'e' if v < 13 and x >= foot + 24 else None
    c.fill(lambda x, y: tone(x, y) is not None, tone)
    c.box(foot - 8, 48, foot - 1, 63, 'K', 'b').rect(foot - 7, 49, foot - 2, 51, '*').h_line(foot - 7, foot - 2, 52, 'd')      # the post at its foot
    return c



def arch(c, x0, x1, y0, tones='*abd', hole='k'):
    """an arch of big stones; returns what lies within"""
    mx, half = (x0 + x1) / 2, (x1 - x0) / 2
    def within(x, y, r):
        a = half - r
        return abs(x - mx) <= a and y < 48 and (y >= y0 + half or (x - mx) ** 2 + (y - y0 - half) ** 2 <= a * a + 1)
    c.fill(lambda x, y: within(x, y, 0), 'K')
    def stone(x, y):
        turn = math.atan2(y - y0 - half, x - mx) if y < y0 + half else None
        joint = turn is not None and abs(turn / .45 - round(turn / .45)) < .1 or turn is None and (y - y0) % 8 == 0
        return tones[3] if joint else tones[1] if y < y0 + half else tones[2]      # the same on both sides: half the pieces
    c.fill(lambda x, y: within(x, y, 1), stone).fill(lambda x, y: within(x, y, 5), 'K').fill(lambda x, y: within(x, y, 6), hole)
    return lambda x, y: within(x, y, 6)


def ramp_up(s):
    """three wide, four high: a slope between two low walls that goes up through the arch"""
    c = s.paper(3, 4, 'pale')
    inside = arch(c, 4, 43, 6)
    def slope(x, y):
        v = (63 - y) % 8
        if y < 21:
            return 'k'
        far = y < 32
        return ('i' if v == 7 else 'h') if far else 'd' if v == 7 else '*' if v == 6 else 'a'
    c.fill(lambda x, y: inside(x, y) or 10 <= x <= 37 and 47 <= y <= 62, slope)
    for x in (4, 37):
        c.box(x, 40, x + 6, 62, 'K', 'b').h_line(x + 1, x + 5, 41, '*').h_line(x + 1, x + 5, 46, 'd').h_line(x + 1, x + 5, 54, 'd')
    return c.h_line(10, 37, 63, 'i')


def ramp_down(s):
    c = s.paper(3, 3, 'pale')
    inside = arch(c, 4, 43, 6)
    c.fill(inside, lambda x, y: 'k' if y < 24 else ('i' if y % 6 else 'e') if y < 30 else ('h' if y % 6 else 'i') if y < 40 else ('a' if y % 6 != 5 else 'd'))
    return c


def names(s):
    """four wide, three high: a smooth field in the wall, and names cut in it, line under line"""
    c = s.paper(4, 3, 'pale')
    c.box(2, 8, 61, 42, 'e', 'c').rect(3, 9, 60, 41, 'a').h_line(3, 60, 9, 'd').v_line(3, 9, 41, 'd').h_line(3, 60, 41, '*')
    marks = [('xxx x x', 'x   xxx', 'xx  x x'), ('x xxx x', 'xx x x ', 'x  xxx '), ('xx x xx', ' xx x  ', 'x  xxx '), None]
    for row, line in enumerate(((0, 1, 3, 2, 0, 1), (2, 0, 1, 3, 1, 2), (1, 2, 0, 1, 3, 0), (0, 3, 2, 1, 2, 3))):
        for k, m in enumerate(line):
            for i, bits in enumerate(marks[m] or ()):
                for j, ch in enumerate(bits):
                    if ch == 'x':
                        c.dot(8 + k * 8 + j, 11 + row * 8 + i + (i > 0), 'e').dot(8 + k * 8 + j, 12 + row * 8 + i + (i > 0), 'e' if i == 0 else '*')
    return c


def sandbank(s):
    """four wide, three high: three tall lights, and through them the sea, the strip of sand, the village at its end"""
    c = s.paper(4, 3, 'sky')
    c.box(2, 6, 61, 43, 'K', 'a').h_line(3, 60, 42, 'c').h_line(3, 60, 41, 'c')
    def view(x, y):
        if y < 19:
            return '*' if ((x - 19) / 7) ** 2 + ((y - 14) / 2.2) ** 2 < 1 or ((x - 47) / 6) ** 2 + ((y - 12) / 1.8) ** 2 < 1 else 't' if y > 16 else 's'
        if y < 22 and ((x - 32) / 13) ** 2 + ((y - 22) / 4) ** 2 < 1:
            return 'g' if y < 21 else 'G'
        mid, wide = 32 + 7 * math.sin((y - 22) / 5.5), 1.5 + (y - 21) * .36
        if y > 20 and abs(x - mid) < wide:
            return 'Y' if x > mid + wide - 1.6 else 'y'
        return 'w' if y > 20 and abs(x - mid) < wide + 1.2 else 'w' if (x * 5 + y * 3) % 31 < 2 and y % 3 == 0 else 'S' if y < 27 else 'b'
    c.fill(lambda x, y: 5 <= x <= 58 and 9 <= y <= 38, view)
    c.box(29, 17, 31, 19, 'K', 'a').box(34, 18, 36, 20, 'K', 'o')
    for x in (4, 22, 39, 57):
        c.rect(x, 9, x + 2, 38, 'a').v_line(x + 2, 9, 38, 'c').v_line(x + 3, 9, 38, 'K') if x < 57 else c.v_line(57, 9, 38, 'K').rect(58, 9, 60, 38, 'a')
    for a, b in ((8, 21), (26, 38), (43, 56)):         # round heads
        for x in range(a - 1, b + 2):
            d = round((1 - math.sqrt(max(0, 1 - ((x - (a + b) / 2) / ((b - a) / 2 + .8)) ** 2))) * 6)
            c.v_line(x, 8, 8 + d, 'a').dot(x, 9 + d, 'K')
    return c.box(0, 39, 63, 43, 'K', 'a').h_line(1, 62, 42, 'd' if False else 'c')


def torch(s):
    c = s.paper(1, 2, 'grey')
    return c.art(3, 3, ['    r     ', '   ry r   ', '  ry*yr   ', '  y***y   ', '  ry*yr   ', '  KKKKK   ', '  KyYoK   ', '   KYK    ', '   KYK    ', '   KoK    ', '  KKYKK   ', '  KyYoK   ', '   KKK    '])


def banner(s):
    """blue, with the sign of the masters: a sphere and the wave through it"""
    c = s.paper(2, 2, 'cloth')
    c.h_line(3, 28, 0, 'K').h_line(3, 28, 1, 'y').h_line(3, 28, 2, 'K').fill(lambda x, y: 6 <= x <= 25 and 3 <= y <= 27 - abs(x - 15.5) * .5, 'K')
    c.fill(lambda x, y: 7 <= x <= 24 and 3 <= y <= 26 - abs(x - 15.5) * .5, lambda x, y: 'y' if x in (7, 24) or y > 24 - abs(x - 15.5) * .5 else 'B' if y == 3 or x > 21 else 'b')
    return sign(c, 15.5, 12.5, 6)


def sign(c, mx, my, r):
    c.fill(lambda x, y: math.hypot(x - mx, y - my) <= r, 'K').fill(lambda x, y: math.hypot(x - mx, y - my) <= r - 1, '*')
    wave = lambda x, k: my + k + math.sin((x - mx) / r * 2.6) * r * .33
    for k, t in ((-r * .32, 'r'), (0, 'y'), (r * .32, 'b')):
        c.fill(lambda x, y: math.hypot(x - mx, y - my) <= r - 1.2 and abs(y - wave(x, k)) <= max(.6, r * .15), t)
    return c


# ---- in the room


def masters_mat(s):
    """five wide, four high: woven rushes in a red border, the sign in the middle"""
    c = s.paper(5, 4, 'cloth')
    c.box(1, 2, 78, 61, 'K', 'r').box(3, 4, 76, 59, 'y').box(5, 6, 74, 57, 'R', 'l')
    c.fill(lambda x, y: 6 <= x <= 73 and 7 <= y <= 56 and y % 8 in (3, 4), 'p')
    c.fill(lambda x, y: math.hypot(x - 39.5, y - 31.5) <= 21, 'Y').fill(lambda x, y: math.hypot(x - 39.5, y - 31.5) <= 19.6, 'l')
    return sign(c, 39.5, 31.5, 15)


def cushion(s):
    c = s.paper(1, 1, 'cloth')
    c.fill(lambda x, y: ((x - 7.5) / 7.5) ** 2 + ((y - 8) / 6.6) ** 2 <= 1.02, 'K').fill(lambda x, y: ((x - 7.5) / 6.5) ** 2 + ((y - 7.6) / 5.4) ** 2 <= 1.02, lambda x, y: 'b' if y < 10 else 'B')
    return c.rect(7, 7, 8, 7, 'y').h_line(4, 7, 4, '*')


def lantern(s):
    """a stone lantern, one wide, two high"""
    c = s.paper(1, 2, 'grey')
    return c.art(0, 2, ['      KKKK      ', '     KabcdK     ', '   KKKKKKKKKK   ', '  K*aabbbccddK  ', ' K*aabbbbccdddK ', ' KKKKKKKKKKKKKK ', '   KayyKyyYdK   ', '   Ka*yK*yYdK   ', '   Ka*yK*yYdK   ', '   KayyKyyYdK   ', '  KKKKKKKKKKKK  ', '  KaabbbccddeK  ',
                        '   KKKKKKKKKK   ', '     KabcdK     ', '     KabcdK     ', '     KabcdK     ', '     KabcdK     ', '     KabcdK     ', '     KabcdK     ', '    KKKKKKKK    ', '   KaabbccddK   ', '  KaabbbccddeK  ', '  KaabbbccddeK  ', '  KKKKKKKKKKKK  '])


def bench(s):
    c = s.paper(3, 1, 'grey')
    for x in (5, 36):
        c.box(x, 8, x + 6, 14, 'K', 'c').v_line(x + 1, 9, 13, 'b')
    return c.box(1, 1, 46, 9, 'K', 'a').h_line(2, 45, 2, '*').rect(2, 6, 45, 8, 'c').h_line(2, 45, 5, 'd')


def floor_ring(s):
    """nine wide, seven high: a ring let into the floor; it goes round the foot of the statue or lies alone"""
    c = s.paper(9, 7, 'pale')
    d = lambda x, y: math.hypot((x - 71.5) / 71, (y - 55.5) / 55)
    c.fill(lambda x, y: d(x, y) <= 1 and d(x, y) > .85, lambda x, y: 'e' if d(x, y) > .985 or d(x, y) < .868 else 'c' if d(x, y) > .96 or d(x, y) < .885 else 'b')
    for k in range(24):                          # joints
        a = (k + .5) * math.pi / 12
        for t in range(0, 60):
            r = .87 + .115 * t / 60
            c.dot(round(71.5 + 71 * r * math.cos(a)), round(55.5 + 55 * r * math.sin(a)), 'd')
    return c


# ---- the roof


def round_roof(s):
    """fifteen wide, thirteen high: the parapet all round, and the wall that falls away under it. Inside it the plan's own floor shows"""
    c = s.paper(15, 13, 'pale')
    mx, my, rx, ry = 119.5, 92, 112, 84
    d = lambda x, y, r: ((x - mx) / (rx - r)) ** 2 + ((y - my) / (ry - r)) ** 2
    south = lambda x: my + ry * math.sqrt(max(0, 1 - ((x - mx) / rx) ** 2))
    c.fill(lambda x, y: abs(x - mx) <= rx and y > my and south(x) < y <= south(x) + 26, lambda x, y: 'K' if y > south(x) + 25 or abs(x - mx) > rx - 1 else 'e' if y <= south(x) + 1 else 'd' if y > south(x) + 23 or abs(x - mx) > rx - 14 else 'c')
    c.fill(lambda x, y: d(x, y, 0) <= 1, 'K').fill(lambda x, y: d(x, y, 1) <= 1, 'a').fill(lambda x, y: d(x, y, 1) <= 1 and d(x, y, 4) > 1 and y < my + 40, '*').fill(lambda x, y: d(x, y, 9) <= 1, 'K')
    north = lambda x: my - (ry - 10) * math.sqrt(max(0, 1 - ((x - mx) / (rx - 10)) ** 2))
    c.fill(lambda x, y: d(x, y, 10) <= 1, lambda x, y: 0)
    c.fill(lambda x, y: d(x, y, 10) <= 1 and y < my and y - north(x) < 9, lambda x, y: 'c' if y - north(x) < 6 else 'd' if y - north(x) < 7 else 'K' if y - north(x) < 8 else 'h')
    c.fill(lambda x, y: d(x, y, 10) <= 1 and y < my and 8 <= y - north(x) < 15, 'h')
    # the sky outside is part of the picture: a tile of the parapet can have the floor on one side and the sky on the other
    c.fill(lambda x, y: d(x, y, 0) > 1 and not (abs(x - mx) <= rx and my < y <= south(x) + 26), 's')
    return c


def hatch(s):
    """the way down in the floor of the roof: a kerb of stone on three sides, and steps that go down from the near edge into the dark"""
    c = s.paper(3, 3, 'pale')
    c.box(1, 1, 46, 47, 'K', 'a').h_line(2, 45, 2, '*').v_line(2, 2, 46, '*').v_line(45, 2, 46, '*').box(6, 6, 41, 47, 'K', 'k')
    
    for k, (tread, rise) in enumerate((('f', 'd'), ('g', 'e'), ('i', 'e'), ('e', 'K'))):
        y, inset = 47 - 7 * (k + 1), k * 2
        c.rect(7 + inset, y + 1, 40 - inset, y + 7, tread).h_line(7 + inset, 40 - inset, y + 1, rise).h_line(7 + inset, 40 - inset, y + 2, rise)
        c.rect(7, y + 1, 6 + inset, y + 7, 'd' if k < 3 else 'e').rect(41 - inset, y + 1, 40, y + 7, 'd' if k < 3 else 'e') if inset else None
        if inset:
            c.v_line(6 + inset, y + 1, y + 7, 'K').v_line(41 - inset, y + 1, y + 7, 'K')
    return c.rect(7, 47, 40, 47, 'f').h_line(1, 5, 47, 'K').h_line(42, 46, 47, 'K')


def cloud(s):
    """two wide, one high, the same on both sides: the corners of the roof's map hold no more"""
    c = s.paper(2, 1, 'sky')
    puffs = [(6, 11, 4), (25, 11, 4), (12, 8, 6), (19, 8, 6)]
    for low, up, t in ((14, 0, 't'), (12, 1, 'w'), (10, 2, '*')):
        c.fill(lambda x, y: y <= low and any(math.hypot(x - a, y - b + up) <= r - up / 2 for a, b, r in puffs), t)
    return c


NOTES = """One look inside: wall W of pale round stone, THREE rows high, floor . of slabs. The roof: s is the sky, solid; the floor is the same.
'wall comes round, left' and '.., right' (3x6) are laid at y 0 in the two upper corners of a room, over the wall: they make the room round. What lies outside them is dark.
r red carpet, any size. Doors at y 0: 'ramp up' 3x4 (door in its third row, its fourth row is walked on), 'ramp down' 3x3.
statue 7x9: the five upper rows lie over the player, the four lower ones are solid; 'ring in the floor' 9x7 (walked on) may lie before it: lay the ring FIRST, one to the left of the statue and eight rows below its top.
'front comes round, left' and '.., right' (3x3) do the same in the two lower corners. X is the dark outside a room that is less wide than its map.
'spiral ramp' 20x4 is the way up along the wall of a great room (door at 1,3: one walks onto its foot; free of anything else above it), in place of 'ramp up'.
A floor's way up lies where the next floor's way down is, so that the ramp seems to go on: up at the right, then down at the right and up at the left.
'wide mat' 3x1 belongs under a carpet three wide and in a room of an odd width.
names cut in the wall 4x3 and window on the sandbank 4x3 hang at y 0. torch 1x2 and banner 2x2 hang at y 1. column 1x4: two upper rows over the player.
round roof 15x13 is a whole map: fill a plan of 15x13 with s and, inside, with . (x 1 to 13, y 1 to 10), lay the stamp over it (it brings its own sky and its own solids),
then 'way down in the floor' 3x3 (door in its last row) and 'cloud' 2x1 in the corners only."""


def make(general):
    del general
    s = Hall('gTileset_KalosTower', {'pale': PALE, 'grey': GREY, 'sky': SKY, 'cloth': CLOTH, 'iron': keep.IRON}, high=3)
    s.wall('tower', 'W', 'pale stone', 'pale', wall_top, courses, wall_low)
    s.floor('tower', '.', 'pale slabs', 'pale', slabs, {'g': 'h', 'f': 'h', 'h': 'i'}, 'r')
    s.rug('r', 'red carpet', 'cloth', keep.fringe('y', 'D', 'r', 'R', 'K'))
    s.letters['s'] = {'name': 'the sky about the roof', 'solid': True, 'fill': [s.square('sky', lambda x, y: 's')]}
    s.under['sky', 'open'] = s.words(s.letters['s']['fill'][0])
    look = ['tower']
    s.mat('cloth', 'K', 'Y', 'r', 'y', 'tower')
    gate = [[1, 1, 1], [1, 1, 1], [1, 0, 1]]
    s.put('ramp up', ramp_up(s), look, wall=3, solid=gate + [[1, 0, 1]], door=[1, 2], way={(1, 2): WAY})
    s.put('ramp down', ramp_down(s), look, wall=3, solid=gate, door=[1, 2], way={(1, 2): WAY})
    for right in (False, True):
        solid = [[1] * 3] * 4 + ([[0, 1, 1], [0, 0, 1]] if right else [[1, 1, 0], [1, 0, 0]])
        s.put('wall comes round, ' + ('right' if right else 'left'), bend(s, right), look, wall=3, solid=solid)
    for right in (False, True):
        c = front(s, right)
        dark = [[int((c.px[y * 16:y * 16 + 16, x * 16:x * 16 + 16] == PALE.split()[::2].index('k') + 1).mean() > .35) for x in range(3)] for y in range(3)]
        s.put('front comes round, ' + ('right' if right else 'left'), c, look, rows=['open'] * 3, solid=dark)
    s.letters['X'] = {'name': 'the dark outside the room', 'solid': True, 'fill': [s.square('pale', lambda x, y: 'k')]}
    s.put('spiral ramp', spiral(s), look, wall=3, solid=[[1] * 20] * 3 + [[1, 0, 1] + [0] * 17], door=[1, 3], way={(1, 3): WAY})
    s.put('ring in the floor', floor_ring(s), look, solid=[[0] * 9] * 7)
    s.put('statue', statue(s), look, over=5)
    s.put('names cut in the wall', names(s), look, wall=3)
    s.put('window on the sandbank', sandbank(s), look, wall=3)
    s.put('torch', torch(s), look, rows=['mid', 'low'])
    s.put('banner', banner(s), look, rows=['mid', 'low'])
    s.put('column', column(s.paper(1, 4, 'pale'), '*aabbcd', cap='*aabccd'), look, over=2)
    s.put('mat of the masters', masters_mat(s), look, solid=[[0] * 5] * 4)
    s.put('cushion', cushion(s), look, solid=[[0]])
    s.put('stone lantern', lantern(s), look, over=1)
    s.put('stone bench', bench(s), look)
    roof = round_roof(s)
    shown = (roof.px == 0) | (roof.px == PALE.split()[::2].index('h') + 1)
    s.put('round roof', roof, look, rows=['open'] * 13, solid=[[0 if shown[y * 16:y * 16 + 16, x * 16:x * 16 + 16].mean() > .62 else 1 for x in range(15)] for y in range(13)])
    s.put('way down in the floor', hatch(s), look, rows=['open'] * 3, solid=[[1, 1, 1], [1, 1, 1], [1, 0, 1]], door=[1, 2], way={(1, 2): WAY})
    s.put('cloud', cloud(s), ['sky'], rows=['open'], solid=[[1, 1]])
    return s, NOTES
