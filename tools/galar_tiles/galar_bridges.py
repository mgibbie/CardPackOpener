"""Bridges of planks and rope, and piers, after those of Alola: walked on in the middle, ropes at the sides; colours: canvas.HOUSE."""
from canvas import Canvas


def rope_side(c, y, back):
    """a rope from post to post, one tile long, sagging in the middle; a net of thin ropes below it"""
    for x in range(16):
        sag = (0, 1, 2, 2, 3, 3, 3, 3)[x if x < 8 else 15 - x]
        c.dot(x, y + sag - 1, 'K').dot(x, y + sag, 'w').dot(x, y + sag + 1, 'V')
        if x % 4 == 2:
            c.v_line(x, y + sag + 2, y + 9, 'V')


def rope_bridge():
    """from west to east: one tile long, three high; the middle row is walked on"""
    c = Canvas(16, 48)
    c.rect(0, 11, 15, 37, 't')
    for x in range(0, 16, 4):
        c.v_line(x, 11, 37, 'K').v_line(x + 1, 11, 36, 'W').v_line(x + 3, 12, 37, 'T')
    c.h_line(0, 15, 10, 'K').h_line(0, 15, 14, 'V').h_line(0, 15, 34, 'V').h_line(0, 15, 38, 'K').h_line(0, 15, 39, 'T').h_line(0, 15, 40, 'K')
    rope_side(c, 1, True)
    rope_side(c, 28, False)
    return c


def rope_end(flip=False):
    """the two posts at the end of the bridge, on firm ground"""
    c = Canvas(16, 48)
    c.rect(6, 11, 15, 37, 't')
    for x in range(8, 16, 4):
        c.v_line(x, 11, 37, 'K').v_line(x + 1, 11, 36, 'W').v_line(x + 3, 12, 37, 'T')
    c.v_line(6, 11, 38, 'K').v_line(7, 11, 37, 'W').h_line(6, 15, 10, 'K').h_line(8, 15, 14, 'V').h_line(8, 15, 34, 'V').h_line(6, 15, 38, 'K').h_line(8, 15, 39, 'T').h_line(8, 15, 40, 'K')
    for y in (0, 27):
        c.box(4, y, 10, y + 15, 'K', 't').v_line(5, y + 1, y + 14, 'W').v_line(9, y + 1, y + 14, 'T').h_line(5, 9, y + 1, 'W').rect(4, y + 4, 10, y + 6, 'w').h_line(4, 10, y + 7, 'K')
        for x in range(11, 16):
            c.dot(x, y + 3 - (x > 13), 'K').dot(x, y + 4 - (x > 13), 'w').dot(x, y + 5 - (x > 13), 'V')
    if flip:
        c.px = c.px[:, ::-1].copy()
    return c


def rope_bridge_down(part='deck'):
    """from north to south: three wide, one tile long; the middle column is walked on"""
    c = Canvas(48, 16 if part != 'head' else 32)
    y0 = 0 if part != 'head' else 14
    c.rect(11, y0, 36, c.h - 1, 't')
    for y in range(y0, c.h):
        k = y % 4
        c.h_line(11, 36, y, 'K' if k == 3 else 'W' if k == 0 else 't' if k == 1 else 'T')
    for x in (10, 37):
        c.v_line(x, y0, c.h - 1, 'K')
    for x in (13, 34):
        c.v_line(x, y0, c.h - 1, 'V')
    for a in (6, 39):
        c.v_line(a - 1, 0, c.h - 1, 'K').v_line(a, 0, c.h - 1, 'w').v_line(a + 1, 0, c.h - 1, 'V').v_line(a + 2, 0, c.h - 1, 'K')
        for y in range(3, c.h, 8):
            c.h_line(a + 3 if a < 20 else 38, 9 if a < 20 else a - 2, y, 'V')
    if part != 'deck':
        y = 0
        if part == 'head':
            c.rect(0, 0, 47, 13, 0)
            y = 8
        for x in (3, 37):
            c.box(x, y, x + 7, y + (15 if part == 'head' else 11), 'K', 't').v_line(x + 1, y + 1, y + 10, 'W').v_line(x + 6, y + 1, y + 10, 'T').h_line(x + 1, x + 6, y + 1, 'W').rect(x, y + 4, x + 7, y + 6, 'w').h_line(x, x + 7, y + 7, 'K')
        if part == 'foot':
            c.rect(0, 12, 47, 15, 0)
            c.h_line(10, 37, 12, 'K')
    return c


def boardwalk(near):
    """a letter's tile: planks laid across, a beam along every open side, posts in the water at the south"""
    c = Canvas(16, 16)
    n, e, s, w = near & 1, near & 2, near & 4, near & 8
    for y in range(16):
        k = y % 4
        c.h_line(0, 15, y, 'V' if k == 3 else 'w' if k == 0 else 'W')
    for x, y in ((5, 1), (12, 6), (3, 9), (10, 13)):
        c.h_line(x, x + 1, y, 'v')
    if not w:
        c.v_line(0, 0, 15, 'K').v_line(1, 0, 15, 'w').v_line(2, 0, 15, 'v').v_line(3, 0, 15, 'V')
    if not e:
        c.v_line(15, 0, 15, 'K').v_line(14, 0, 15, 'V').v_line(13, 0, 15, 'v').v_line(12, 0, 15, 'w')
    if not n:
        c.h_line(0, 15, 0, 'K').h_line(0, 15, 1, 'w').h_line(0, 15, 2, 'v')
    if not s:
        c.h_line(0, 15, 9, 'V').h_line(0, 15, 10, 'w').h_line(0, 15, 11, 'v').h_line(0, 15, 12, 'V').h_line(0, 15, 13, 'K').rect(0, 14, 15, 15, 0)
        for x in (2, 10):
            c.rect(x - 1, 13, x + 4, 15, 'K').rect(x, 13, x + 3, 14, 'v')
        for y in (14, 15):                                   # the bridge's shadow on the water
            for x in range(16):
                if not c.get(x, y) and (x + y) % 2:
                    c.dot(x, y, 'K')
    for a, b, open_ in ((0, 0, not n and not w), (12, 0, not n and not e), (0, 9, not s and not w), (12, 9, not s and not e)):
        if open_:                                            # a post at each corner
            c.box(a, b, a + 3, b + 4, 'K', 'w').dot(a + 2, b + 2, 'v').dot(a + 2, b + 3, 'v').dot(a + 1, b + 3, 'W')
    return c


def pier(s, bank, name='planks over the water', ground='sea', joins='bs', swap=None, **rule):
    """the letter p: a pier or a boardwalk, one tile wide or more"""
    from build import Layer
    from grounds import BLOB, INNER, THIN_H, THIN_V
    one = lambda near: s.ground_tile([Layer(boardwalk(near), bank)], 0, ground)
    return {'name': name, 'blob': [one(n) for row in BLOB for n in row], 'inner': {k: one(255) for k in INNER},
            'thin': {'h': [one(v) for v in THIN_H], 'v': [one(v) for v in THIN_V], 'one': one(0)}, 'joins': joins, **rule}


def pier_joins(s, letters='b~sv#q'):
    """the ground a pier leads over goes on under it"""
    for c in letters:
        if c in s.letters and 'p' not in s.letters[c].get('joins', ''):
            s.letters[c]['joins'] = s.letters[c].get('joins', '') + 'p'
