"""Houses of PALDEA: cream or white plaster, corners and sills of stone, shutters, a low roof of orange pantiles whose rolls run down to a row of round ends.
Every part keeps to a grid of 8 pixels, so houses of all widths share their pieces. The front is the south side."""
from build import Layer
from canvas import Canvas

# 1 outline; 2-5 the roof, light to deep; 6-9 plaster and stone, light to deep; 10-11 wood; 12-13 glass: light, dark; 14-15 shutters and doors: light, dark
HOUSE = {' ': 0, 'K': 1, 'r': 2, 'R': 3, 'q': 4, 'Q': 5, 'w': 6, 'W': 7, 'v': 8, 'V': 9, 't': 10, 'T': 11, 'g': 12, 'G': 13, 'c': 14, 'C': 15}
ORANGE = 'f8b07c e4804c c05c38 8c3c30'
CREAM = ('40302c ' + ORANGE + ' fff8e4 f0e0bc d0b88c a08864 b07c50 70482c a8dcf0 4c7ca4 5090a0 2c5c70').split()
WHITE = ('3c3034 ' + ORANGE + ' ffffff ece8e4 c4bcc0 8c8490 b07c50 70482c a8dcf0 4c7ca4 4c80cc 2c4c8c').split()


def tiles_at(x, y):
    """rolls four wide; every second one breaks its courses half a tile further down"""
    k, n = x % 4, x // 4 % 2
    c = (y + n * 4) % 8
    if k == 3:
        return 'Q' if c > 5 else 'q'
    if c == 7:
        return 'Q' if k == 1 else 'q'
    if c == 6:
        return 'q' if k != 0 else 'R'
    return 'r' if k == 0 and c < 5 or k == 1 and c == 0 else 'R'


def roof(c, x0, x1, y0, y1, inset=8):
    """a hipped roof between two columns and two rows, both within: its ridge is `inset` narrower at both ends"""
    high = y1 - y0
    for y in range(y0, y1 + 1):
        k = round(inset * (1 - (y - y0) / max(1, high - 6))) if y < y1 - 5 else 0
        k = max(0, k)
        a, b = x0 + k, x1 - k
        for x in range(a, b + 1):
            c.dot(x, y, tiles_at(x - x0, y - y0))
        c.dot(a, y, 'K').dot(b, y, 'K')
        if k and y > y0 + 3:                                           # the hips
            c.dot(a + 1, y, 'r').dot(a + 2, y, 'R').dot(a + 3, y, 'Q').dot(b - 1, y, 'q').dot(b - 2, y, 'R').dot(b - 3, y, 'Q')
    a, b = x0 + inset, x1 - inset
    c.rect(a, y0, b, y0 + 3, 'R').h_line(a, b, y0, 'K').h_line(a + 1, b - 1, y0 + 1, 'r').h_line(a + 1, b - 1, y0 + 3, 'Q')
    for x in range(a + 7, b - 3, 8):
        c.dot(x, y0 + 1, 'q').dot(x, y0 + 2, 'q')
    for x in range(x0, x1 + 1):                                        # the round ends, and the dark under them
        k = (x - x0) % 4
        c.dot(x, y1 - 3, 'q' if k == 3 else 'r').dot(x, y1 - 2, 'Q' if k == 3 else 'R').dot(x, y1 - 1, 'K' if k == 3 else 'q').dot(x, y1, 'K')
    return c.v_line(x0, y1 - 5, y1, 'K').v_line(x1, y1 - 5, y1, 'K')


def window(c, x, y, h=12, shutters=True, sill=True):
    """in a bay that begins at column x"""
    c.box(x + 4, y, x + 11, y + h - 1, 'V', 'G')
    c.rect(x + 5, y + 1, x + 10, y + h - 2, 'G').v_line(x + 7, y + 1, y + h - 2, 'w').v_line(x + 8, y + 1, y + h - 2, 'w').h_line(x + 5, x + 10, y + h // 2, 'w')
    c.dot(x + 5, y + 1, 'g').dot(x + 6, y + 1, 'g').dot(x + 5, y + 2, 'g').dot(x + 9, y + 1, 'g').dot(x + 10, y + 1, 'g').dot(x + 9, y + 2, 'g')
    if shutters:
        for a in (x + 1, x + 12):
            c.rect(a, y, a + 2, y + h - 1, 'c')
            for k in range(y + 1, y + h - 1, 2):
                c.h_line(a, a + 2, k, 'C')
            c.h_line(a, a + 2, y + h - 1, 'K')
    if sill:
        c.h_line(x + 3, x + 12, y + h, 'w').h_line(x + 3, x + 12, y + h + 1, 'V')
    return c


def storey(c, y0, bays, high, ground=True):
    """one storey: `.` plaster, `w` a window with shutters, `f` the same with a box of flowers, `b` a tall window with an iron balcony, `d` an arched door, `o` an
    open shop front under a striped awning, `a` an arch one looks into"""
    foot = y0 + high - 1
    for n, bay in enumerate(bays):
        x = n * 16
        c.rect(x, y0, x + 15, foot, 'w')
        if ground:
            c.rect(x, foot - 4, x + 15, foot, 'v').h_line(x, x + 15, foot - 4, 'W').h_line(x, x + 15, foot, 'K')
            for k in (5, 13):
                c.v_line(x + k, foot - 3, foot - 1, 'V')
        else:
            c.h_line(x, x + 15, foot, 'v').h_line(x, x + 15, foot - 1, 'W')
        if bay in 'wf':
            window(c, x, y0 + (high - 18 if ground else max(4, high - 17)))
            if bay == 'f':
                y = y0 + (high - 18 if ground else max(4, high - 17)) + 12
                c.rect(x + 3, y, x + 12, y + 2, 'T').h_line(x + 3, x + 12, y, 't')
                c.art(x + 3, y - 2, ['r cr  rc r', 'crCrccrCrc'])
        if bay == 'b':
            c.rect(x + 4, y0 + 4, x + 11, foot - 2, 'G').box(x + 3, y0 + 3, x + 12, foot - 2, 'V').v_line(x + 7, y0 + 4, foot - 3, 'w').v_line(x + 8, y0 + 4, foot - 3, 'w')
            c.rect(x + 5, y0 + 4, x + 6, y0 + 6, 'g').rect(x + 9, y0 + 4, x + 10, y0 + 6, 'g')
            c.h_line(x + 1, x + 14, foot - 8, 'K').h_line(x + 1, x + 14, foot - 2, 'K').h_line(x, x + 15, foot - 1, 'v')
            for k in range(1, 15, 2):
                c.v_line(x + k, foot - 8, foot - 2, 'K')
        if bay == 'd':
            top = foot - 23
            c.rect(x + 1, top + 3, x + 14, foot, 'v').h_line(x + 3, x + 12, top, 'V').h_line(x + 2, x + 13, top + 1, 'v').h_line(x + 1, x + 14, top + 2, 'v').v_line(x + 1, top + 3, foot, 'V').v_line(x + 14, top + 3, foot, 'V')
            c.rect(x + 3, top + 5, x + 12, foot - 1, 'c').h_line(x + 4, x + 11, top + 4, 'c').h_line(x + 5, x + 10, top + 3, 'c')
            c.h_line(x + 5, x + 10, top + 2, 'K').dot(x + 4, top + 3, 'K').dot(x + 11, top + 3, 'K').v_line(x + 3, top + 4, foot, 'K').v_line(x + 12, top + 4, foot, 'K')
            c.v_line(x + 7, top + 4, foot - 1, 'C').v_line(x + 8, top + 4, foot - 1, 'C').rect(x + 5, top + 6, x + 6, top + 10, 'C').rect(x + 9, top + 6, x + 10, top + 10, 'C')
            c.rect(x + 5, top + 13, x + 6, top + 18, 'C').rect(x + 9, top + 13, x + 10, top + 18, 'C').dot(x + 9, top + 12, 't').h_line(x + 1, x + 14, foot, 'K')
        if bay == 'o':
            c.rect(x, y0 + 4, x + 15, foot - 10, 'K').rect(x, foot - 13, x + 15, foot - 11, 'G').rect(x, foot - 10, x + 15, foot, 't').h_line(x, x + 15, foot - 10, 'w').h_line(x, x + 15, foot, 'K')
            for k in range(3, 16, 4):
                c.v_line(x + k, foot - 8, foot - 1, 'T')
            for k in range(16):
                c.v_line(x + k, y0 + 1, y0 + (9 if k % 8 in (0, 7) else 10), 'c' if k // 4 % 2 == 0 else 'w').dot(x + k, y0 + (10 if k % 8 in (0, 7) else 11), 'K')
            c.h_line(x, x + 15, y0 + 1, 'K')
        if bay == 'a':
            c.rect(x + 2, y0 + 8, x + 13, foot, 'V').h_line(x + 4, x + 11, y0 + 5, 'V').h_line(x + 3, x + 12, y0 + 6, 'V').h_line(x + 2, x + 13, y0 + 7, 'V').rect(x + 4, y0 + 8, x + 11, foot - 1, 'K').h_line(x + 5, x + 10, y0 + 7, 'K')
        if bay not in 'dao':                                           # both halves alike: a bay costs half the pieces
            c.px[y0:foot + 1, x + 8:x + 16] = c.px[y0:foot + 1, x:x + 8][:, ::-1]
    return c


def house(ground, upper='', rows=2, inset=8, chimney=None):
    """As many tiles wide as its bays. One storey is two tiles of wall, two are three. `rows`: rows of roof"""
    w = len(ground) * 16
    wall = 48 if upper else 32
    c = Canvas(w, rows * 16 + wall, HOUSE)
    top = rows * 16 - 4
    if upper:
        storey(c, top, upper, 24, False)
        storey(c, top + 24, ground, 28)
    else:
        storey(c, top, ground, 36)
    for x in (2, w - 3):                                               # the walls stand in under the eaves; corner stones
        c.v_line(x, top, c.h - 1, 'K')
    c.rect(0, top, 1, c.h - 1, 0).rect(w - 2, top, w - 1, c.h - 1, 0)
    for y in range(top + 2, c.h - 6, 8):
        for a, b in ((3, 6), (w - 7, w - 4)):
            c.rect(a, y, b, y + 3, 'v').h_line(a, b, y, 'W').h_line(a, b, y + 3, 'V')
        for a, b in ((3, 5), (w - 6, w - 4)):
            c.rect(a, y + 4, b, y + 6, 'W')
    roof(c, 0, w - 1, 4, top + 3, inset)
    c.h_line(3, w - 4, top + 4, 'v').h_line(3, w - 4, top + 5, 'W')
    if chimney is not None:
        x = chimney * 16 + 3
        c.box(x, 3, x + 8, 15, 'K', 'W').v_line(x + 1, 4, 14, 'w').v_line(x + 7, 4, 14, 'v').v_line(x + 6, 4, 14, 'v')
        c.box(x - 1, 0, x + 9, 4, 'K', 'R').h_line(x, x + 8, 1, 'r').h_line(x, x + 8, 3, 'q')
    return c


def put(s, name, ground, upper='', rows=2, bank='house', on=False, note=None, **more):
    """a house as a stamp, its door where the bays say; one walks behind its upper rows"""
    c = house(ground, upper, rows, **more)
    door = ground.index('d') if 'd' in ground else None
    s.thing(name, [Layer(c, bank)], rows - 1, door=None if door is None else (door, c.h // 16 - 1), note=note, on=on)


def villa(bays=10):
    """NEMONA's house: two wings of two storeys, and before their middle a taller block with an arcade, a balcony and the door, 10 x 7"""
    w = bays * 16
    c = Canvas(w, 112, HOUSE)
    side = house('.w' + '.' * (bays - 4) + 'w.', '.w' + '.' * (bays - 4) + 'w.', 2, 10, None)
    for y in range(side.h):
        for x in range(w):
            if side.px[y, x]:
                c.px[y + 24, x] = side.px[y, x]
    c.rect(0, 104, w - 1, 111, 0)
    mid = house('.ada.', '.wbw.', 3, 14, None)
    x0 = (w - 80) // 2
    for y in range(mid.h):
        for x in range(80):
            if mid.px[y, x]:
                c.px[y + 16, x0 + x] = mid.px[y, x]
    return c
