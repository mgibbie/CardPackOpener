"""What Alola's great buildings share: gymkit's hall (a wall `M` seen from above that is black inside, a face `W`, floors in its shade)
with more than one look in one set. A look is a wall and a floor; a stamp is laid once for every look it stands in.
"""
import math
import numpy as np

import gymkit as k
from build import Layer
from grounds import E, N, S, SIDES, W, depth, letter

UP, DOWN, LEFT, RIGHT, WARP = 0x60, 0x65, 0x63, 0x62, 0x67
CARRY = {'right': 0x40, 'left': 0x41, 'up': 0x42, 'down': 0x43}     # see overworld/forced_moves.js


class Great(k.Hall):
    def __init__(self, name, palettes):
        super().__init__(name, palettes)
        self.name = 'gTileset_Alola' + name
        self.without = ()                                                      # stamps to leave out, to save pieces
        self.looks, self.only = {}, None                                      # only: the stamps to take, when a set shares its drawings with another

    def look(self, name, wall='W', floor='floor'):
        """`name` of a look: the wall's letter and the floor's key its stamps stand on; the first look has no name in a stamp"""
        self.looks[name] = ('' if wall == 'W' else wall, floor)

    def thing_on(self, name, layers, rows, looks=None, **more):
        """a stamp in each of these looks (all by default). rows: top, mid, low, floor, floor^, or a ground's own key"""
        if self.only is not None and name not in self.only or name in self.without:
            return
        for n, look in enumerate(looks if looks is not None else list(self.looks)):
            wall, floor = self.looks[look]

            def key(r):
                if isinstance(r, (list, tuple)):
                    return [key(x) for x in r]
                return wall + r if r in ('top', 'mid', 'low') else r.replace('floor', floor) if r in ('floor', 'floor^') else r
            self.put(name if n == 0 and not (look and name in self.things) else '%s on %s' % (name, look), layers, [key(r) for r in rows], **more)

    def art(self, name, canvas, bank, rows, looks=None, **more):
        """thing_on with one finished picture"""
        self.thing_on(name, [Layer(canvas, bank)], rows, looks, **more)

    def lines(self, c, name, bank, near, ground='floor', joins='', solid=True, behaviour=0):
        """a letter one tile wide that bends by itself: near('NES..') gives the picture for the neighbours it goes on to"""
        def word(bits):
            return ''.join(a for a, b in zip('NESW', (N, E, S, W)) if bits & b)
        ids = {i: self.cell([Layer(near(word(b)), bank)], 0, 0, self.grounds[ground], False, behaviour) for i, b in SIDES.items()}
        self.letters[c] = {'name': name, 'mask': ids, 'joins': joins, **({'solid': True} if solid else {})}

    def area(self, c, name, bank, colour, solid=False, behaviour=0, ground=None, joins='', key=None, **rule):
        """a blob letter from colour(x, y, d, side, near): d pixels from its own edge"""
        def one(x, y, near):
            d, side = depth(x, y, near)
            return colour(x, y, d, side, near)
        self.letters[c] = letter(self, name, bank, self.pal[bank][0], one, behaviour, ground, joins=joins, **({'solid': True} if solid else {}), **rule)
        self.grounds[key or name] = self.words(self.letters[c]['blob'][4])

    def strew(self, c, bank, colours, plain=4):
        """now and then another picture on the open middle of letter c: colours are colour(x, y); plain: how many ordinary tiles to each of them"""
        rule = self.letters[c]
        rule['loose'] = [rule['blob'][4]] * plain * len(colours)
        for i, colour in enumerate(colours):
            l = self.layer(1, 1, bank)
            l.canvas.fill(lambda x, y: True, colour)
            rule['loose'][i * plain] = self.cell([l], 0, 0, None, bool(rule.get('solid')), 0)

    def fill(self, c, name, bank, colour, solid=False, behaviour=0, key=None):
        """a letter that is one picture"""
        l = self.layer(1, 1, bank)
        l.canvas.fill(lambda x, y: True, colour)
        n = self.cell([l], 0, 0, None, False, behaviour)
        self.letters[c] = {'name': name, 'fill': [n], **({'solid': True} if solid else {})}
        self.grounds[key or name] = self.words(n)


# ---------------------------------------------------------------- walls and floors

def panels(lit, body, joint, foot, dark, ink, band=None, wide=16, cap=None):
    """A wall of plates: (top, mid, low) for Hall.wall. band: letters of a strip of light half way up; cap: letters of the cornice"""
    cap = cap or (ink, lit, lit, joint, dark)

    def plate(x, y):
        a = x % wide
        return joint if a == wide - 1 else lit if a == 0 else body

    def top(x, y):
        return cap[y] if y < len(cap) else plate(x, y)

    def mid(x, y):
        return band[y - 5] if band and 5 <= y < 5 + len(band) else plate(x, y)

    def low(x, y):
        return plate(x, y) if y < 7 else ink if y in (7, 15) else lit if y == 8 else dark if y == 14 else foot
    return top, mid, low


def plates(lit, body, joint):
    """a floor of polished square plates, lit at their upper left edge"""
    def colour(x, y):
        return joint if x == 15 or y == 15 else lit if x == 0 and y < 8 or y == 0 and x < 8 else body
    return colour


def boards(body, joint, lit=None):
    """a floor of long boards"""
    def colour(x, y):
        row = y // 4
        return joint if y % 4 == 3 or x == (3, 11, 7, 15)[row] else lit if lit and y % 4 == 0 else body
    return colour


def corner(x, y, near):
    """how far in from the two open sides of an outer corner: (across, down), or None where the tile is no outer corner"""
    n, e, s, w = (not near & b for b in (1, 2, 4, 8))
    return None if n == s or e == w else (x if w else 15 - x, y if n else 15 - y)


def puff(c, balls, lit='a', body='b', low='c'):
    """steam or snow as one soft body without an ink line: lit above, shaded only along its under side. balls: (x, y, radius)"""
    def over(x, y):
        return [(u, v, r) for u, v, r in balls if math.hypot(x + .5 - u, y + .5 - v) < r]
    c.fill(lambda x, y: over(x, y), lambda x, y: low if not over(x, y + 1) or not over(x + 1, y + 1) and any(y > v for u, v, r in over(x, y)) else
           body if not over(x, y + 3) or all((x - u) + (y - v) * 1.4 > r * .55 for u, v, r in over(x, y)) else lit)
    return c


def carpet(ink, rim, line, body, dot):
    """a carpet with a rim, for Great.area"""
    def colour(x, y, d, side, near):
        return ink if d == 0 else rim if d < 3 else line if d == 3 else dot if (x % 8, y % 8) in ((3, 3), (3, 4), (4, 3), (4, 4)) else body
    return colour


# ---------------------------------------------------------------- pictures

def box(c, x0, y0, x1, y1, tones, ink='K'):
    """a face with a lit upper left and a dark lower right edge; tones: lit, body, dark"""
    return k.slab(c, x0, y0, x1, y1, tones[0], tones[1], tones[2], ink)


def block(c, x0, y0, x1, y1, top, tones, face, ink='K'):
    """a thing with a top one sees and a front below it, `face` pixels high; top: lit, body"""
    c.box(x0, y0, x1, y1 - face, ink, top[1]).h_line(x0 + 1, x1 - 1, y0 + 1, top[0]).v_line(x0 + 1, y0 + 1, y1 - face - 1, top[0])
    return box(c, x0, y1 - face, x1, y1, tones, ink)


def poly(c, points, colour, ink='K'):
    """a filled outline: polygon, then its edge as a thin line"""
    k.polygon(c, points, colour)
    if ink:
        for a, b in zip(points, points[1:] + points[:1]):
            k.line(c, *a, *b, .5, ink)
    return c


def oval(c, cx, cy, rx, ry, colour):
    """an ellipse of its own two radii; colour: a letter or f(x, y)"""
    return c.fill(lambda x, y: ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, colour, (max(0, int(cx - rx - 1)), max(0, int(cy - ry - 1)), min(c.w, int(cx + rx + 2)), min(c.h, int(cy + ry + 2))))


def clear(c, inside):
    """rubs out what is inside"""
    for y in range(c.h):
        for x in range(c.w):
            if inside(x, y):
                c.px[y, x] = 0
    return c


def stairwell(c, frame, treads, hole, ink='K', up=True, x0=5, x1=42, y0=2, bottom=47):
    """a stair in a wall between two posts, three wide; its middle column is the way. frame: lit, body, dark; treads: light to dark"""
    c.box(x0, y0, x1, bottom, ink, frame[1]).h_line(x0 + 1, x1 - 1, y0 + 1, frame[0]).v_line(x0 + 1, y0 + 1, bottom, frame[0]).v_line(x1 - 1, y0 + 1, bottom, frame[2])
    a, b, t = x0 + 5, x1 - 5, y0 + 6
    c.rect(a - 1, t - 1, b + 1, bottom, ink).rect(a, t, b, bottom, hole)
    n = (bottom - t + 1) // 5
    for i in range(n):                                                         # i: 0 is next to the floor
        y, tone = bottom - 4 - i * 5, treads[min(len(treads) - 2, i * (len(treads) - 1) // n)]
        c.rect(a, y, b, y + 2, tone).h_line(a, b, y + 3, treads[-1]).h_line(a, b, y + 4, ink)
        if not up:
            c.h_line(a, b, y + 2, treads[-1])
    if up:                                                                     # the rails go up with it
        k.line(c, a + 1, bottom - 6, a + 4, t + 2, .8, frame[2]), k.line(c, b - 1, bottom - 6, b - 4, t + 2, .8, frame[2])
    return c


def door(c, frame, leaf, ink='K', open_=None, x0=5, x1=42, y0=3, bottom=47, lamp=None):
    """a sliding door in a wall, three wide. open_: the letters of what is behind it from far to near; lamp: a letter over it"""
    c.box(x0, y0, x1, bottom, ink, frame[1]).h_line(x0 + 1, x1 - 1, y0 + 1, frame[0]).v_line(x0 + 1, y0 + 1, bottom, frame[0]).v_line(x1 - 1, y0 + 1, bottom, frame[2])
    a, b, t = x0 + 5, x1 - 5, y0 + 9
    c.rect(a - 1, t - 1, b + 1, bottom, ink)
    if lamp:
        m = (x0 + x1) // 2
        c.rect(m - 5, y0 + 3, m + 6, y0 + 6, ink).rect(m - 4, y0 + 4, m + 5, y0 + 5, lamp)
    if open_:
        h = bottom - t + 1
        c.fill(lambda x, y: a <= x <= b and t <= y <= bottom, lambda x, y: open_[min(len(open_) - 1, (y - t) * len(open_) // h)])
        return c.rect(a, t, a + 2, bottom, leaf[1]).rect(b - 2, t, b, bottom, leaf[1]).v_line(a + 3, t, bottom, ink).v_line(b - 3, t, bottom, ink)
    m = (a + b) // 2
    c.rect(a, t, b, bottom, leaf[1]).h_line(a, b, t, leaf[2]).v_line(m, t, bottom, ink).v_line(m + 1, t, bottom, leaf[0]).v_line(a, t, bottom, leaf[0]).v_line(m - 1, t, bottom, leaf[2]).v_line(b, t, bottom, leaf[2])
    return c.h_line(a, b, bottom, ink)


def fittings(s, bank, frame, leaf, treads, hole, ink='K', looks=None, lamps='', far=None, high=3, which=('door', 'door, shut', 'stairs up', 'stairs down')):
    """what every hall has in its wall: an open door, a shut one, a stair up and a stair down, each three wide in the wall's three (or two) rows"""
    rows, size = (['top', 'mid', 'low'], {}) if high == 3 else (['top', 'low'], {'y0': 1, 'bottom': 31})
    for name in which:
        l = s.layer(3, high, bank)
        way = name != 'door, shut'
        if name.startswith('door'):
            door(l.canvas, frame, leaf, ink, (far or hole) if way else None, lamp=(lamps[0] if way else lamps[1]) if lamps else None, **size)
        else:
            stairwell(l.canvas, frame, treads if name == 'stairs up' else treads[1:], hole, ink, name == 'stairs up', **size)
        s.thing_on(name, l, rows, looks, solid=[[1] * 3] * (high - 1) + [[1, 0 if way else 1, 1]], **({'door': (1, high - 1), 'behaviour': {(1, high - 1): UP}} if way else {}))


def side_mats(s, bank, tones, ink='K', looks=None):
    """a mat two high before a gap in the left or right wall"""
    for name, way in (('mat left', LEFT), ('mat right', RIGHT)):
        l = s.layer(1, 2, bank)
        l.canvas.box(1, 1, 14, 30, ink, tones[0]).box(3, 3, 12, 28, tones[1])
        s.thing_on(name, l, ['floor'] * 2, looks, solid=[[0], [0]], doors=[(0, 0), (0, 1)], behaviour={(0, 0): way, (0, 1): way})
