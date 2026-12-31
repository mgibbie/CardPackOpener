"""Grounds that end in an edge: paving, canals, flower grass. Each tile is drawn from which of its eight neighbours go on with it."""
import gamedata
from build import Layer
from canvas import Canvas, HOUSE

# the letters of General's palettes 0 (stone and water), 5 (stone and gold), 2 (leaves) and 3 (brown rock)
STONE = {' ': 0, '*': 1, 'a': 2, 'b': 3, 'c': 4, 'd': 5, 'e': 6, 'K': 7, 'A': 9, 'B': 13, 'C': 14}
GOLD = {' ': 0, '*': 1, 'a': 2, 'b': 3, 'c': 4, 'd': 5, 'e': 6, 'K': 7, 'N': 8, 'A': 9, 'y': 11, 'Y': 12, 'o': 13, 'O': 14}
LEAF = {' ': 0, 'l': 1, 'L': 2, 'd': 3, 'D': 4, 'o': 5, 'e': 6, 'b': 7, 'K': 8, 'p': 9, 'r': 10, 'R': 11, 'g': 14, 'G': 15}
ROCK = {' ': 0, '*': 1, 'a': 2, 'b': 3, 'c': 4, 'e': 5, 'K': 8, 'p': 9, 'P': 10, 'q': 11, 'Q': 12, 'r': 13, 'R': 14}

N, E, S, W, NE, SE, SW, NW = 1, 2, 4, 8, 16, 32, 64, 128
ALL = 255
BLOB = [[ALL & ~(N | W | NW | NE | SW), ALL & ~(N | NW | NE), ALL & ~(N | E | NE | NW | SE)],
        [ALL & ~(W | NW | SW), ALL, ALL & ~(E | NE | SE)],
        [ALL & ~(S | W | SW | NW | SE), ALL & ~(S | SW | SE), ALL & ~(S | E | SE | NE | SW)]]
INNER = {'tl': ALL & ~NW, 'tr': ALL & ~NE, 'bl': ALL & ~SW, 'br': ALL & ~SE}
THIN_H, THIN_V = [E, E | W, W], [S, N | S, N]


def depth(x, y, near):
    """how far the pixel lies from the ground's own edge, and on which side: (pixels, side), or (99, '')"""
    d = []
    for bit, far, side in ((N, y, 'n'), (S, 15 - y, 's'), (W, x, 'w'), (E, 15 - x, 'e')):
        if not near & bit:
            d.append((far, side))
    for bit, a, b, need, side in ((NW, x, y, N | W, 'nw'), (NE, 15 - x, y, N | E, 'ne'), (SW, x, 15 - y, S | W, 'sw'), (SE, 15 - x, 15 - y, S | E, 'se')):
        if near & need == need and not near & bit:
            d.append((max(a, b), side))
    return min(d) if d else (99, '')


def cut_corner(x, y, near, r=3):
    """an outer corner is rounded off"""
    for a, b, bits in ((x, y, N | W), (15 - x, y, N | E), (x, 15 - y, S | W), (15 - x, 15 - y, S | E)):
        if not near & bits and a + b < r:
            return True
    return False


def tile(near, colour, letters):
    c = Canvas(16, 16, letters)
    for y in range(16):
        for x in range(16):
            v = colour(x, y, near)
            if v is not None:
                c.dot(x, y, v)
    return c


def letter(set_, name, bank, letters, colour, behaviour=0, ground='lawn', thin=True, **rule):
    """a blob letter: `colour(x, y, near)` gives each pixel"""
    def one(near):
        return set_.ground_tile([Layer(tile(near, colour, letters), bank)], behaviour, ground)
    out = {'name': name, 'blob': [one(n) for row in BLOB for n in row], 'inner': {k: one(v) for k, v in INNER.items()}}
    if thin:
        out['thin'] = {'h': [one(v) for v in THIN_H], 'v': [one(v) for v in THIN_V], 'one': one(0)}
    out.update(rule)
    return out


def paved(texture, rim, line):
    """paving with a kerb: a pale stone rim, dark towards the lawn"""
    def colour(x, y, near):
        if cut_corner(x, y, near, 2):
            return None
        d, side = depth(x, y, near)
        if d == 0:
            return line
        if d == 1:
            return rim[0]
        if d == 2:
            return line if (x if side in 'ns' else y) % 8 == 7 else rim[1]
        if d == 3:
            return line if side in ('n', 'w', 'nw') else rim[1]
        return texture(x, y)
    return colour


def canal(x, y, near):
    """water between stone banks; the far bank shows its face"""
    d, side = depth(x, y, near)
    west, east = not near & W, not near & E
    if side == 'n' or side in ('nw', 'ne') or not near & N and y < 11 and not (west and x < 5) and not (east and x > 10):
        if side in ('nw', 'ne') and (x if side == 'nw' else 15 - x) > 4:
            side, d = '', 99
        elif y == 0:
            return 'd'
        elif y < 5:
            return '*' if y < 3 else 'b'
        elif y == 5:
            return 'K'
        elif y < 11:
            row, ry = divmod(y - 6, 3)
            return 'd' if ry == 2 or (x + row * 4) % 8 == 7 else 'c'
        elif y < 14:
            return 'C' if y < 13 else 'B'
    if d < 5:
        if d == 4:
            return 'K'
        return 'd' if d == 0 else '*' if d == 1 else 'a' if d == 2 else 'b'
    if d < 7 and side in ('w', 'e'):
        return 'B'
    if y % 8 == 3 and (x + y * 3) % 16 in (0, 1, 2) and y > 8 or y == 3 and x in (9, 10, 11):
        return 'a'
    return 'A'


def steps(set_, bank, letters, colours, name, lip=True):
    """Broad steps that climb north, four to a tile: a lit tread, then a dark riser. Any size; a cheek of stone closes the left and the
    right side, a lit lip the top, a shadow the foot. Without the `lip`, for a set that is nearly full, three pieces fewer."""
    light, mid, dark, line, ink = colours

    def colour(x, y, near):
        for open_, k in ((not near & W, x), (not near & E, 15 - x)):
            if open_ and k < 4:
                return ink if k in (0, 3) or not near & S and y == 15 or not near & N and y == 0 else light if k == 1 else mid
        if lip and not near & N and y < 3:
            return light if y < 2 else mid
        return ink if lip and not near & S and y == 15 else (light, mid, dark, line)[y % 4]
    return letter(set_, name, bank, letters, colour, ground=None)


def terrace(set_, bank, ashlar):
    """The wall of a terrace, one row high or more: a pale coping along the top, stone, a dark foot. Steps stand in a gap of it."""
    def colour(x, y, near):
        if not near & W and x == 0 or not near & E and x == 15:
            return 'K'
        if not near & N and y < 6:
            return 'K' if y in (0, 5) else 'w' if y < 3 else 'W' if y == 3 else 'v'
        if not near & S and y > 13:
            return 'K' if y == 15 else 'V'
        return ashlar(x, y)
    return letter(set_, 'the wall of a terrace, solid', bank, HOUSE, colour, ground=None, solid=True, joins='k')


PALE_GRAVEL = {11: 'ede9dc', 12: 'dcd6c6', 13: 'c4bcaa', 14: 'a59c88'}


def gravel(set_, joins='', c='s'):
    """Every road of Kalos: Hoenn's sandy path in pale grey, its own pieces shown in one more palette. `joins`: the pavings it runs
    up to. Hoenn's yellow one stays as the
    digit 1; by the sea `s` stays the beach and the road has the letter g."""
    bank = set_.banks['gravel'] << 12
    old = gamedata.read('tilesets/emerald_primary_general_metatiles.json')
    ids = [280, 281, 282, 288, 289, 290, 296, 297, 298]
    blob = [set_.metatile([w & 0xFFF | bank for w in old['metatiles'][i][:4]], [0] * 4, 0) for i in ids]
    set_.letters[c] = {'name': 'pale gravel road', 'blob': blob, 'joins': joins + 'bC'}
    set_.know('road', blob)


SNOW = {11: 'ffffff', 12: 'e8e8f0', 13: 'c8d8f0', 14: 'b4c8e4'}          # the snow Route 17 lies in (Sinnoh's), as colours of Hoenn's sandy path


def snow(set_, c='*'):
    """snow on the lawn where a snowfield begins: again the sandy path's own pieces, in the palette `snow`"""
    bank = set_.banks['snow'] << 12
    old = gamedata.read('tilesets/emerald_primary_general_metatiles.json')
    ids = [280, 281, 282, 288, 289, 290, 296, 297, 298]
    set_.letters[c] = {'name': 'snow on the lawn', 'joins': 's', 'blob': [set_.metatile([w & 0xFFF | bank for w in old['metatiles'][i][:4]], [0] * 4, 0) for i in ids]}


def snow_colours(general):
    return [SNOW.get(i, c[1:]) for i, c in enumerate(general[5])][1:]


def gravel_colours(general):
    return [PALE_GRAVEL.get(i, c[1:]) for i, c in enumerate(general[5])][1:]


SIDES = {''.join(c for c, b in zip('NESW', (1, 2, 4, 8)) if n & b): n for n in range(16)}


def fence(set_, bank, draw, name, ground='lawn', behaviour=0, **rule):
    """a letter whose tile goes by its four neighbours: draw(which of N 1, E 2, S 4, W 8 go on) gives the picture"""
    return {'name': name, 'solid': True, 'mask': {k: set_.ground_tile([Layer(draw(v), bank)], behaviour, ground) for k, v in SIDES.items()}, **rule}


def rock_boulder(s):
    """General's big boulder has the grey rim of one that stands on a lawn. The same on rock: its own pieces, the rim in the rock's shade."""
    import base64
    import numpy as np
    pal = gamedata.read('tilesets/emerald_general_pal.json')
    metas = gamedata.read('tilesets/emerald_primary_general_metatiles.json')['metatiles']
    raw = np.frombuffer(base64.b64decode(pal['idx']), np.uint8)
    flat = np.stack([raw >> 4, raw & 15], 1).reshape(pal['h'], pal['w'])
    foot = []
    for i in (155, 156):
        upper = []
        for t in metas[i][4:]:
            n = t & 0x3FF
            px = flat[n // 16 * 8:n // 16 * 8 + 8, n % 16 * 8:n % 16 * 8 + 8].copy()
            px = px[:, ::-1] if t & 0x400 else px
            px = px[::-1] if t & 0x800 else px
            upper.append(s.piece(np.where(px == 5, 12, px).astype(np.uint8), 'g3'))
        foot.append(s.metatile(metas[i][:4], upper, 1 << 29))
    s.things['boulder on rock'] = {'ids': [[147, 148], foot], 'solid': [[1, 1], [1, 1]], 'on': 'm'}
