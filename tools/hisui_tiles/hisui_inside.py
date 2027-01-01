"""What Hisui's rooms share: the hall of the GALAXY TEAM, the houses and shops of the village, the tents.

A room is built with the kit of tools/kalos_tiles/halls.py (a wall of two or three rows, a floor whose first row lies in its shade, things
laid in one look or in several). The furniture below is drawn in four palettes that every set of rooms has: wood (and straw, paper,
brass), cloth (six colours, a light and a dark of each), glass (jars, windows, herbs) and glow (iron, stone, and whatever burns).
What will move one day (fire, lamps, steam) uses the letters 1 2 3 of glow, which nothing still has.
"""
import math
import random

import grounds
from canvas import Canvas
from gymkit import ball, ellipse, even, line, polygon, slab, tube      # noqa: F401  the drawing tools, for all who read this file
from halls import DOWN, LEFT, RIGHT, UP, WAY, Hall, cylinder, mix, palette      # noqa: F401

WOOD = 'K 3a2428 u 5c3a30 t 85553c T a9764e H cfa06e I e6c492 * fffaea w ebe0c2 v c4b490 V 8f7e6c r b8402e R 7e2c30 y ecc454 c 5474a0 C 34466c'
CLOTH = 'K 2e2838 * ffffff w dee2ea v b2b8c8 V 7c8298 r d8503e R 9c2c3c o f09c48 O b4602c g 62b068 G 34704e b 5084c4 B 2e4e88 s f0d8a8 S c09868'
GLASS = 'K 2c3040 * ffffff a d4f0f4 A 9cd0e0 b 64a4c4 B 3c6c94 g 9cc868 G 58904c D 30583c r d86450 y f0d070 Y c08c3c p d8a8c8 w e8e4d4 v a8a49c'
GLOW = 'K 2c2228 k 463a40 a 6a5e60 A 928480 b bcb0a4 B e0d8c8 1 fff0a0 2 fca83c 3 e05a28 4 98302c c 88503c C 5c3430 i 4a5468 I 7c88a0 j b0bccc'
PALS = {'wood': WOOD, 'cloth': CLOTH, 'glass': GLASS, 'glow': GLOW}


def swapped(text, **new):
    """a palette with some of its letters in other colours: the same picture, so the same pieces, in another colour"""
    w = text.split()
    return ' '.join('%s %s' % (k, new.get(k, v)) for k, v in zip(w[::2], w[1::2]))


# cloth again: red turns orange and blue turns green; red turns grey and blue turns white
CLOTH2 = swapped(CLOTH, r='f09c48', R='b4602c', b='62b068', B='34704e')
CLOTH3 = swapped(CLOTH, r='989eb0', R='686e84', b='f0f0f4', B='b0b4c4', s='e07860')
PALS.update(cloth2=CLOTH2, cloth3=CLOTH3)
SASH = {'SURVEY': ('b', 'cloth'), 'SECURITY': ('r', 'cloth'), 'AGRICULTURE': ('r', 'cloth2'), 'SUPPLY': ('b', 'cloth2'), 'CONSTRUCTION': ('r', 'cloth3'), 'MEDICAL': ('b', 'cloth3')}


class Inside(Hall):
    """an empty set of rooms: name without the prefix"""
    def __init__(self, name, palettes, high=2, without=()):
        super().__init__('gTileset_Hisui' + name, {**palettes, **{k: v for k, v in PALS.items() if k not in without}}, high)

    def rug(self, letter, name, bank, colour, joins=''):
        """as in halls.py, but its hem goes round the inner corners too; colour(x, y, d): d is how far the pixel lies from the edge"""
        self.letters[letter] = grounds.letter(self, name, bank, self.alphabet[bank][0], lambda x, y, near: colour(x, y, grounds.depth(x, y, near)[0]), ground=None, joins=joins)
        self.under[name, 'open'] = self.under[name, 'floor'] = self.words(self.letters[letter]['blob'][4])

    def fit(self):                             # hisui.finish asks every set to look at the grounds it stands on; ours are told in `put`
        return self


def sheet(w, h, bank):
    """an empty picture, w by h tiles, in one of the shared palettes"""
    c = Canvas(w * 16, h * 16, palette(PALS[bank])[0])
    c.bank = bank
    return c


def dark(text):
    """'ab bc' -> {'a': 'b', 'b': 'c'}: what a floor's colours turn to in the shadow"""
    return {p[0]: p[1] for p in text.split()}


def oval(cx, cy, rx, ry):
    return lambda x, y: ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1


def cut(over, under):
    """two pictures, one on the other: what the upper one hides is taken out of the lower one"""
    for y in range(0, over.h, 8):
        for x in range(0, over.w, 8):
            if over.px[y:y + 8, x:x + 8].all():
                under.px[y:y + 8, x:x + 8] = 0
    return [under, over]


def boards(light, main, line_, joint=None, high=8):
    """boards from left to right, one tile that repeats; without joints, for with them they read as brick"""
    def colour(x, y):
        row, v = y // high % 2, y % high
        if v == high - 1:
            return line_
        if joint and row and x == 11:
            return joint
        return light if v == 0 and (x + row * 7) % 16 not in (4, 5) or v == 3 and 3 < (x + row * 9) % 16 < 8 else main
    return colour


def bricks(light, main, low, joint, high=8, long=16):
    """bricks, laid flat and quiet: the joints are only a step darker than the brick"""
    def colour(x, y):
        row, v = y // high, y % high
        u = (x + row % 2 * (long // 2)) % long
        if v == high - 1 or u == long - 1:
            return joint
        return light if v == 0 else low if v == high - 2 and u > 1 else main
    return colour


# ---- wood

def top(c, x0, y0, x1, y1, front=5, legs=0, tones='IHTtu'):
    """something with a flat top seen from above and a front below it. tones: lit edge, top, its grain, front, foot"""
    i, h, g, t, u = tones
    if legs:
        for x in (x0 + 1, x1 - 4):
            c.box(x, y1 - legs, x + 3, y1, 'K', t)
        y1 -= legs
    c.box(x0, y0, x1, y1, 'K', h).h_line(x0 + 1, x1 - 1, y0 + 1, i).v_line(x0 + 1, y0 + 1, y1 - front - 1, i)
    for y in range(y0 + 5, y1 - front - 1, 5):
        c.h_line(x0 + 3 + y % 3, x1 - 4 - y % 4, y, g)
    c.h_line(x0 + 1, x1 - 1, y1 - front, 'K').rect(x0 + 1, y1 - front + 1, x1 - 1, y1 - 1, t).h_line(x0 + 1, x1 - 1, y1 - 1, u)
    return c


def drawers(c, x0, y0, x1, y1, n=1, tones='HTtu', knob='y'):
    """n drawers side by side on a front"""
    h, m, t, u = tones
    w = (x1 - x0 + 1) / n
    for k in range(n):
        a, b = round(x0 + k * w), round(x0 + (k + 1) * w) - 1
        c.box(a, y0, b, y1, u, m).h_line(a + 1, b - 1, y0 + 1, h).rect((a + b) // 2, (y0 + y1) // 2 + 1, (a + b + 1) // 2, (y0 + y1) // 2 + 1, knob)
    return c


def paper(c, x, y, w, h, letters='*wv', seed=0):
    """a sheet with lines of writing nobody can read"""
    c.rect(x, y, x + w - 1, y + h - 1, letters[0]).h_line(x, x + w - 1, y + h - 1, letters[2]).v_line(x + w - 1, y, y + h - 1, letters[1])
    for j in range(2, h - 2, 2):
        c.h_line(x + 1, x + w - 3 - (j * 3 + seed) % 3, y + j, letters[2])
    return c


def books(c, x0, x1, base, high, seed, colours, back, gold='y'):
    """a row of books that stands on the line `base`. colours: pairs of a light and a dark letter"""
    r = random.Random(seed)
    x, last = x0, None
    c.rect(x0, base - high + 1, x1, base, back)
    while x <= x1 - 1:
        w = min(r.choice((2, 3, 3, 4)), x1 - x + 1)
        p = r.choice([k for k in colours if k != last])
        h = high - r.choice((1, 1, 2, 3))
        c.rect(x, base - h + 1, x + w - 1, base, p[0]).v_line(x + w - 1, base - h + 1, base, p[1])
        if w > 2 and r.random() < .5:
            c.h_line(x, x + w - 2, base - h + 3, gold)
        x, last = x + w, p
    return c


def jar(c, x, y, h=8, w=6, fill='gG', lid='Y'):
    """a jar of glass that stands on the line y; bank glass"""
    a, b = x + w - 1, y - h + 1
    c.box(x, b + 1, a, y, 'K', fill[0]).h_line(x + 1, a - 1, b, 'K').h_line(x + 1, a - 1, b + 1, lid)
    c.rect(x + 1, b + 2, a - 1, b + 2 + h // 4, 'A').v_line(x + 1, b + 2, y - 2, '*').h_line(x + 1, a - 1, y - 1, fill[1]).v_line(a - 1, b + 3, y - 1, fill[1])
    return c


def pot(c, x, y, r=4, tones='HTtu', lid=True, ink='K'):
    """a round pot of clay on the line y, 2r + 1 wide"""
    cx, cy = x + r, y - r + .5
    ball(c, cx, cy, r + .6, tones, ink)
    return c.h_line(int(cx - r / 2), int(cx + r / 2), int(cy - r), ink).h_line(int(cx - r / 2), int(cx + r / 2), int(cy - r) - 1, tones[0] if lid else ink)


def basket(c, x0, y0, x1, y1, tones='IHTt', ink='K'):
    """a basket of straw: its open mouth is drawn by whoever fills it"""
    i, h, m, d = tones
    c.fill(lambda x, y: x0 <= x <= x1 and y0 <= y <= y1 and not (y == y1 and x in (x0, x1)), ink)
    c.fill(lambda x, y: x0 < x < x1 and y0 < y < y1, lambda x, y: i if y < y0 + 3 else d if y == y1 - 1 or x == x1 - 1 else h if (x // 2 + (y // 2)) % 2 else m)
    return c.h_line(x0 + 1, x1 - 1, y0 + 3, d)


def crate(c, x, y, w=16, h=16, tones='IHTtu'):
    i, l, m, t, u = tones
    c.box(x, y, x + w - 1, y + h - 1, 'K', l).h_line(x + 1, x + w - 2, y + 1, i)
    m_ = y + h // 2 - 2
    c.h_line(x + 1, x + w - 2, m_, 'K').rect(x + 1, m_ + 1, x + w - 2, y + h - 2, m).h_line(x + 1, x + w - 2, m_ + 1, l)
    c.h_line(x + 1, x + w - 2, m_ + 5, t).h_line(x + 1, x + w - 2, y + h - 2, t)
    for a in (x + 1, x + w - 4):
        c.rect(a, m_ + 1, a + 2, y + h - 2, l).v_line(a + 2, m_ + 1, y + h - 2, t)
    return c


def sack(c, x, y, w=13, h=13, tones='wvV', ink='K'):
    """a full sack tied at its neck; its foot on the line y"""
    l, m, d = tones
    cx = x + (w - 1) / 2
    c.fill(lambda a, b: abs(a - cx) <= (w / 2 if b > y - h + 6 else w / 2 - 1.5) and y - h + 4 <= b <= y and not (b > y - 1 and abs(a - cx) > w / 2 - 2), ink)
    c.fill(lambda a, b: abs(a - cx) <= (w / 2 if b > y - h + 6 else w / 2 - 1.5) - 1 and y - h + 5 <= b <= y - 1, lambda a, b: d if a - cx > w / 2 - 3 or b == y - 1 else l if a < cx - 1 and b < y - 4 else m)
    c.rect(int(cx - 2), y - h + 1, int(cx + 2), y - h + 4, ink).rect(int(cx - 1), y - h + 2, int(cx + 1), y - h + 3, l).h_line(int(cx - 1), int(cx + 1), y - h + 4, 't' if 't' in c.letters else d)
    return c


# ---- things of a room; each returns its picture or its pictures

def shelf(w, h, rows, back='u', foot=6):
    """a rack of boards, h tiles high: the lines its boards lie on are `rows`; bank wood"""
    c = sheet(w, h, 'wood')
    e, b = w * 16 - 1, h * 16 - 2
    c.box(0, 2, e, b, 'K', back).rect(1, 3, e - 1, 5, 'H').h_line(1, e - 1, 3, 'I').h_line(1, e - 1, 6, 'K')
    for y in rows:
        c.h_line(2, e - 2, y, 'H').h_line(2, e - 2, y + 1, 't').h_line(2, e - 2, y + 2, 'K')
    for x in (1, e - 2):
        c.rect(x, 6, x + 1, b - 1, 'T')
    return c.v_line(1, 6, b - 1, 'H')


def futon(c, x, y, quilt='rR', w=15, h=29, hem='*'):
    """a bed laid on the floor: pillow, sheet turned down, quilt; bank cloth"""
    q, d = quilt
    c.fill(lambda a, b: x <= a <= x + w - 1 and y <= b <= y + h - 1 and not ((a in (x, x + w - 1)) and b in (y, y + h - 1)), 'K')
    c.rect(x + 1, y + 1, x + w - 2, y + h - 2, 'w').h_line(x + 2, x + w - 3, y + 1, '*')
    c.box(x + 2, y + 2, x + w - 3, y + 7, 'V', '*').h_line(x + 3, x + w - 4, y + 6, 'v')
    c.rect(x + 1, y + 10, x + w - 2, y + h - 2, q).h_line(x + 1, x + w - 2, y + 9, 'V').rect(x + 1, y + 10, x + w - 2, y + 11, hem).h_line(x + 1, x + w - 2, y + 12, d)
    c.v_line(x + w - 2, y + 12, y + h - 3, d).h_line(x + 1, x + w - 2, y + h - 2, d)
    for k, b in enumerate(range(y + 15, y + h - 3, 5)):
        for a in range(x + 3 + k % 2 * 3, x + w - 3, 6):
            c.dot(a, b, hem).dot(a + 1, b, d)
    return c


def screen(w=2, letters='*wv', bank='wood'):
    """a folding screen of paper in frames, two rows high"""
    c = sheet(w, 2, bank)
    for k in range(w * 2):
        x, up = k * 8, 1 if k % 2 else 0
        c.box(x, 3 + up, x + 7, 29 + up, 'K', 'T').rect(x + 2, 5 + up, x + 5, 25 + up, letters[k % 2]).h_line(x + 2, x + 5, 5 + up, letters[2])
        c.h_line(x + 2, x + 5, 15 + up, 'T').h_line(x + 1, x + 6, 4 + up, 'H')
    return c


def flame(c, x, y, big=False):
    """a flame that stands on the line y, x its middle; bank glow"""
    small = ['  2  ', ' 32  ', ' 2123', '32112', '32113', ' 323 ']
    great = ['     2      ', '    22   3  ', ' 3  212  2  ', ' 2 32112 22 ', '3223211223 3', '321221112322', '221111111123', '321111111123', ' 3221111223 ', '  33222233  ']
    rows = great if big else small
    return c.art(x - len(rows[0]) // 2, y - len(rows) + 1, rows)


def lamp():
    """a lamp of paper on a foot of iron, two rows high; the light is of glow's burning letters only"""
    c = sheet(1, 2, 'glow')
    c.rect(4, 29, 11, 30, 'K').h_line(5, 10, 29, 'I').box(6, 21, 9, 28, 'K', 'i')
    c.fill(lambda x, y: abs(x - 7.5) <= 5.5 - (y in (7, 20)) and 7 <= y <= 20, 'K')
    c.fill(lambda x, y: abs(x - 7.5) <= 4.5 and 8 <= y <= 19, lambda x, y: '3' if y in (8, 19) or x > 11 else '1' if 10 < y < 17 and x < 9 else '2')
    return c.h_line(4, 11, 7, 'c').h_line(4, 11, 20, 'c').rect(6, 4, 9, 6, 'K').h_line(7, 8, 5, 'j')


def cushion(tones='rR'):
    """a flat cushion to sit on; bank cloth"""
    c = sheet(1, 1, 'cloth')
    c.fill(lambda x, y: 2 <= x <= 13 and 4 <= y <= 13 and not (x in (2, 13) and y in (4, 13)), 'K')
    c.rect(3, 5, 12, 11, tones[0]).rect(3, 12, 12, 12, tones[1]).v_line(12, 6, 12, tones[1]).h_line(4, 11, 5, 's')
    return c.dot(7, 8, tones[1]).dot(8, 8, tones[1])


def stool(seat='rR'):
    """a round stool with a cushion of cloth"""
    c = sheet(1, 1, 'cloth')
    for x in (3, 11):
        c.rect(x, 9, x + 1, 14, 'K')
    ellipse(c, 7.5, 7.8, 6.5, 5.3, 'K')
    ellipse(c, 7.5, 8.8, 5.5, 3.8, 'O')
    ellipse(c, 7.5, 6.6, 5.5, 3.6, seat[1])
    ellipse(c, 7.2, 6.2, 4.6, 2.8, seat[0])
    return c.h_line(5, 8, 4, 's')


def plant(seed=0):
    """a small old tree in a flat pot, two rows high; bank glass"""
    c = sheet(1, 2, 'glass')
    line(c, 8, 24, 7, 18, 1.4, 'K')
    line(c, 7, 18, 10, 13, 1.1, 'K')
    line(c, 8, 24, 7, 18, .6, 'Y')
    for x, y, r in ((5, 13, 4.6), (10.5, 9, 4.9), (4.5, 7.5, 3.2)):
        ball(c, x, y, r, 'ggGD', 'K')
    c.box(2, 24, 13, 29, 'K', 'b').h_line(3, 12, 25, 'A').h_line(3, 12, 28, 'B').rect(4, 30, 5, 30, 'K').rect(10, 30, 11, 30, 'K')
    return c


# ---- ways out

def stairs(up, tones, frame='HTtu', hole='K', w=2, h=3, bank='wood'):
    """an opening in the wall, w wide, and the steps in it: up into the light or down into the dark. The last row is the one one walks on"""
    c = sheet(w, h, bank)
    e, b = w * 16 - 1, h * 16 - 1
    i, m, t, u = frame
    c.rect(0, 3, e, b, 'K').rect(1, 4, e - 1, 8, m).h_line(1, e - 1, 4, i).h_line(1, e - 1, 8, t).h_line(0, e, 9, 'K')
    c.rect(1, 9, 3, b, m).v_line(1, 9, b, i).rect(e - 3, 9, e - 1, b, m).v_line(e - 1, 9, b, t).rect(4, 9, e - 4, b, hole)
    c.h_line(1, e - 1, 9, 'K')
    n, y0 = len(tones), 12
    step = (b + 1 - y0) / n
    for k in range(n):
        if up:                                  # the nearest step lies lowest; each farther one is narrower and lighter
            y1 = round(b + 1 - k * step)
            y2 = round(b + 1 - (k + 1) * step)
            a = 4 + k * (w * 8 - 8) // (n * 3)
            l, d = tones[k]
            c.rect(a, y2, e - a, y1 - 1, d).rect(a, y2, e - a, y2 + max(0, int(step) - 3), l).h_line(a, e - a, y1 - 1, 'K')
        else:                                   # down: the nearest step is the lightest, the rest sinks away
            y1 = round(b + 1 - k * step)
            y2 = round(b + 1 - (k + 1) * step)
            l, d = tones[k]
            c.rect(4, y2, e - 4, y1 - 1, l).h_line(4, e - 4, y2, d)
    return c


def banked(c, bank):
    """the same picture in another palette"""
    n = c.copy() if hasattr(c, 'copy') else c
    n.bank = bank
    return n


def flipped(c):
    """the picture seen in a mirror: it costs no piece"""
    n = sheet(c.w // 16, c.h // 16, c.bank)
    n.px[:] = c.px[:, ::-1]
    return n
