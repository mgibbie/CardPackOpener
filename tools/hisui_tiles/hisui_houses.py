"""Houses of HISUI: dark timber, plaster and paper windows under a steep roof of blue-grey tiles or of thatch whose foot swings outward.
Every part keeps to a grid of 8 pixels, so houses of all widths and both roofs share their pieces. The front is the south side."""
from build import Layer
from canvas import Canvas

# 1 outline; 2-5 the roof, light to deep; 6-8 plaster, light to its shade; 9-11 timber, light to dark; 12-13 paper window: light, its bars; 14 the cloth; 15 stone
HOUSE = {' ': 0, 'K': 1, 'r': 2, 'R': 3, 'q': 4, 'Q': 5, 'w': 6, 'W': 7, 'v': 8, 't': 9, 'T': 10, 'u': 11, 'g': 12, 'G': 13, 'c': 14, 's': 15}
WALLS = ' f0e8d4 d4c6aa a8987e 966c4a 6a4832 442e26 fce8b0 c89c5c '
TILED = ('2a2830 a0b0c0 768ca4 566c86 3c4e68' + WALLS + '4468ac a49c96').split()
THATCH = ('2e2624 ecd494 ccac64 a08044 745830' + WALLS + 'c4503c a49c96').split()


def flare(y, high, inset, start=.4, bend=1.7):
    """how far a roof's edge is drawn in at the height y: straight above, swinging out below"""
    t = y / (high - 1)
    return round(inset * (1 - max(0, (t - start) / (1 - start)) ** bend))


def tiles_at(x, y):
    """pantiles: a light round back, a dark seam, a course every eight rows"""
    k = x % 8
    if y % 8 == 7:
        return 'q'
    if k in (0, 4):
        return 'q' if y % 8 != 6 else 'Q'
    return 'r' if k in (1, 5) and y % 8 < 5 or y % 8 == 0 and k in (2, 6) else 'R'


STRAW = 'RRqRRrRR', 'RRqRRrRR', 'RrqRRrRq', 'RrRRRRRq', 'RrRRqRRq', 'RrRRqRrR', 'RRRRqRrR', 'RRqRRRrR'


def straw_at(x, y):
    return STRAW[(y + x // 8 % 2 * 3) % 8][x % 8]


def roof(c, x0, x1, y0, y1, inset=8, kind='tiles', ridge=True, start=.4, outline='K', bend_=1.7, phase=None):
    """a roof between two columns and two rows, both within; `inset`: how much narrower its upper part is; `phase`: the row its courses are counted
    from, so that several roofs of one house share their tiles"""
    high, at = y1 - y0 + 1, tiles_at if kind == 'tiles' else straw_at
    before = inset
    for y in range(y0, y1 + 1):
        k = flare(y - y0, high, inset, start, bend_)
        a, b = x0 + k, x1 - k
        for x in range(a, b + 1):
            c.dot(x, y, at(x, y - (y0 if phase is None else phase)))
        if kind == 'tiles':
            c.dot(a + 1, y, 'r').dot(a + 2, y, 'R').dot(a + 3, y, 'Q').dot(b - 1, y, 'r').dot(b - 2, y, 'R').dot(b - 3, y, 'Q')
        else:
            c.dot(a + 1, y, 'r').dot(b - 1, y, 'q').dot(b - 2, y, 'q')
        c.h_line(a, max(a, x0 + before - 1), y, outline).h_line(min(b, x1 - before + 1), b, y, outline)
        before = k
    if kind == 'tiles':                                                # the round ends of the lowest course
        for x in range(x0 + 1, x1):
            c.dot(x, y1 - 3, 'Q').dot(x, y1 - 2, 'r' if x % 4 in (1, 2) else 'q').dot(x, y1 - 1, 'R' if x % 4 in (1, 2) else 'Q').dot(x, y1, outline)
        for x in range(x0, x1 + 1):                                    # the tips that swing out
            if not c.px[y1 - 4, x]:
                c.dot(x, y1 - 4, outline)
        c.v_line(x0, y1 - 4, y1, outline).v_line(x1, y1 - 4, y1, outline)
    else:                                                              # a thick cut edge
        for x in range(x0 + 1, x1):
            c.dot(x, y1 - 5, 'r').dot(x, y1 - 4, 'q' if x % 4 == 2 else 'R').dot(x, y1 - 3, 'q').dot(x, y1 - 2, 'Q' if x % 3 else 'q').dot(x, y1 - 1, 'Q').dot(x, y1, outline)
        c.v_line(x0, y1 - 5, y1, outline).v_line(x1, y1 - 5, y1, outline)
    a, b = x0 + inset, x1 - inset
    if ridge and kind == 'tiles':
        c.box(a - 3, y0, b + 3, y0 + 5, outline, 'R').h_line(a - 2, b + 2, y0 + 1, 'r').h_line(a - 2, b + 2, y0 + 4, 'q')
        for x in (a - 4, b + 1):
            c.box(x, y0 - 2, x + 3, y0 + 6, outline, 'R').dot(x + 1, y0 - 1, 'r').dot(x + 2, y0 - 1, 'r').dot(x + 1, y0 + 5, 'q').dot(x + 2, y0 + 5, 'q')
    elif ridge:
        c.box(a - 2, y0, b + 2, y0 + 6, outline, 'q').h_line(a - 1, b + 1, y0 + 1, 'R').h_line(a - 1, b + 1, y0 + 5, 'Q')
        for x in range(a + 5, b - 3, 16):                                # poles laid across the ridge
            c.rect(x, y0 - 2, x + 3, y0 + 7, outline).rect(x + 1, y0 - 1, x + 2, y0 + 6, 'T').v_line(x + 1, y0 - 1, y0 + 5, 't')
    if (x0 + x1 + 1) % 16 == 0:                                       # both halves alike: it saves a third of the pieces
        n = (x1 - x0 + 1) // 2
        c.px[max(0, y0 - 2):y1 + 1, x1 - n + 1:x1 + 1] = c.px[max(0, y0 - 2):y1 + 1, x0:x0 + n][:, ::-1]
    return c


def wall(c, x0, y0, bays, high=32, cloth=True):
    """The front, a bay for each 16 pixels: `.` plaster over planks, `w` a paper window, `d` a sliding door, `D` a door under a short curtain,
    `h` planks up to the roof, `o` an open shop front with a counter; timbers between the bays"""
    foot = y0 + high - 1
    for n, bay in enumerate(bays):
        x = x0 + n * 16
        c.rect(x, y0, x + 15, foot, 'w').rect(x, y0, x + 15, y0 + 1, 'v').rect(x, y0 + 2, x + 15, y0 + 2, 'W')
        plank = y0 + (2 if bay == 'h' else high - 14)                    # the planks below
        for k in range(16):
            c.v_line(x + k, plank, foot, 'u' if k % 4 == 0 else 't' if k % 4 == 1 else 'T')
        if bay != 'h':
            c.h_line(x, x + 15, plank - 1, 'u').h_line(x, x + 15, plank, 't')
        if bay == 'w':
            c.box(x + 2, y0 + 5, x + 13, y0 + 17, 'u', 'g').h_line(x + 3, x + 12, y0 + 11, 'G').h_line(x + 3, x + 12, y0 + 6, 'G')
            for k in (5, 7):
                c.v_line(x + k, y0 + 6, y0 + 16, 'G')
        if bay in 'dD':
            c.rect(x, y0 + 3, x + 15, foot, 'u').rect(x + 2, y0 + 5, x + 13, foot, 'g')
            for k in (2, 5, 7, 8, 10, 13):
                c.v_line(x + k, y0 + 5, foot, 'T' if k in (7, 8) else 'G')
            for k in range(y0 + 9, foot - 6, 5):
                c.h_line(x + 2, x + 13, k, 'G')
            c.rect(x + 2, foot - 6, x + 13, foot, 'T').h_line(x + 2, x + 13, foot - 6, 't').v_line(x + 7, foot - 6, foot, 'u').v_line(x + 8, foot - 6, foot, 'u')
            if bay == 'D':
                c.rect(x + 1, y0 + 4, x + 14, y0 + 13, 'c').h_line(x + 1, x + 14, y0 + 4, 'u').v_line(x + 5, y0 + 9, y0 + 13, 'K').v_line(x + 10, y0 + 9, y0 + 13, 'K')
                c.art(x + 6, y0 + 6, [' ww ', 'w  w', ' ww '])
        if bay == 'o':
            c.rect(x, y0 + 3, x + 15, y0 + 17, 'K').rect(x, y0 + 14, x + 15, y0 + 17, 'u').rect(x, y0 + 18, x + 15, foot, 'T').h_line(x, x + 15, y0 + 18, 't').h_line(x, x + 15, y0 + 19, 't')
            for k in range(3, 16, 4):
                c.v_line(x + k, y0 + 21, foot, 'u')
            c.rect(x, y0 + 3, x + 15, y0 + 8, 'c')
            for k in (1, 9):
                c.rect(x + k, y0 + 3, x + k + 3, y0 + 8, 'w').h_line(x + k, x + k + 3, y0 + 8, 'W')
        if bay not in 'dD':
            c.h_line(x, x + 15, foot - 2, 's').h_line(x, x + 15, foot - 1, 's').h_line(x, x + 15, foot, 'K').dot(x + 6, foot - 1, 'v').dot(x + 13, foot - 2, 'v')
        c.v_line(x, y0, foot, 'u').v_line(x + 1, y0, foot, 't')               # half a post at both ends of a bay
        c.px[y0:foot + 1, x + 8:x + 16] = c.px[y0:foot + 1, x:x + 8][:, ::-1]           # both halves alike: a bay costs half the pieces
    end = x0 + 16 * len(bays) - 1
    return c.v_line(x0, y0, foot, 'K').v_line(end, y0, foot, 'K')


def house(bays, kind='tiles', high=3, inset=10, walls=36):
    """A house as many tiles wide as its bays (3 to 7): its wall stands in by four pixels at both ends, so a door is one whole tile. `high`: rows of
    roof; two of wall under them"""
    w = len(bays) * 16
    c = Canvas(w, 16 * high + 32, HOUSE)
    top = c.h - walls
    wall(c, 0, top, bays, walls)
    c.rect(0, top, 3, c.h - 1, 0).rect(w - 4, top, w - 1, c.h - 1, 0)
    for x in (4, w - 5):
        c.v_line(x, top, c.h - 1, 'K')
    c.v_line(5, top, c.h - 2, 't').v_line(6, top, c.h - 2, 'u').v_line(w - 6, top, c.h - 2, 't').v_line(w - 7, top, c.h - 2, 'u')
    return roof(c, 0, w - 1, 3, top + 3, inset, kind, phase=0)


def put(s, name, bays, kind='tiles', high=3, bank='house', note=None, dress=None, on=False, **more):
    """a house as a stamp, its door where the bays say; one walks behind its upper rows. `dress(canvas)` hangs a sign on it;
    `on=True` lets it stand on other grounds than the lawn, which takes twenty metatiles a ground"""
    c = house(bays, kind, high, **more)
    if dress:
        dress(c)
    door = next((i for i, b in enumerate(bays) if b in 'dD'), None)
    s.thing(name, [Layer(c, bank)], high - 1, door=None if door is None else (door, high + 1), note=note, on=on)
