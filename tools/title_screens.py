"""The title screens of the run games: Loaded, Inkwell, Marblefall, Shadow Circuit, Bubblebop. Drawn by us in the house style
(.claude/skills/pixel-art/SKILL.md and scenery.md).

  python tools/title_screens.py                 build every picture into <game>/title/
  python tools/title_screens.py loaded          one game's
  python tools/title_screens.py --look out.png loaded     its pictures on its own ground, three times as large, and in grey

A title screen is layers, so it fits any window without stretching (site/titleart.js and .css):
  ground.png   a tile, laid over the whole page
  top.png      a strip along the top edge, laid sideways (not every game has one)
  wide.png     the name and the scene for a computer: about 300 art pixels across, on a clear ground
  tall.png     the same for a phone held upright: 120 across (three screen pixels each on a phone 360 wide)
Under the picture stands the menu. Every picture is flat colours with hard edges, shown at whole multiples.
"""
import math
import os
import sys
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from home_tiles import Pic, ROOT, rgb   # noqa: E402

GAMES = {}


def game(f):
    GAMES[f.__name__] = f
    return f


# ---------------------------------------------------------------- shared tools

def paste(p, q, x, y, flat=None):
    """Picture q onto p. `flat`: its whole shape in one colour (a shadow)."""
    for j in range(q.h):
        for i in range(q.w):
            if q.p[j][i]:
                p.put(x + i, y + j, flat or q.p[j][i])


def edged(q, c):
    """The same picture with a one-pixel rim of c round its shape (one pixel larger on every side)."""
    o = Pic(None, q.w + 2, q.h + 2)
    for j in range(q.h):
        for i in range(q.w):
            if q.p[j][i]:
                for a, b in ((0, 1), (2, 1), (1, 0), (1, 2)):
                    o.put(i + a, j + b, c)
    paste(o, q, 1, 1)
    return o


def ellipse(p, cx, cy, rx, ry, c, only=None):
    for y in range(p.h):
        for x in range(p.w):
            if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 and (only is None or p.p[y][x] in only):
                p.put(x, y, c)


def wander(k, seed):
    """A slow, smooth wobble for an edge (-1 to 1)."""
    return (math.sin(k * 3 + seed) + math.sin(k * 7 + seed * 2.3) * .6 + math.sin(k * 13 + seed * .7) * .35) / 1.95


def pool(p, cx, cy, rx, ry, c, seed=1.0, rough=.03):
    """A pool of light on the ground: one flat shade with an edge that wanders."""
    for y in range(p.h):
        for x in range(p.w):
            a = math.atan2((y - cy) / ry, (x - cx) / rx)
            if math.hypot((x - cx) / rx, (y - cy) / ry) <= 1 + rough * wander(a, seed):
                p.put(x, y, c)


# ---------------------------------------------------------------- a die, thrown: a rounded cube looked at from above

PIP_AT = {1: [(0, 0)], 2: [(-1, -1), (1, 1)], 3: [(-1, -1), (0, 0), (1, 1)], 4: [(-1, -1), (1, -1), (-1, 1), (1, 1)],
          5: [(-1, -1), (1, -1), (0, 0), (-1, 1), (1, 1)], 6: [(-1, -1), (-1, 0), (-1, 1), (1, -1), (1, 0), (1, 1)]}


def turn(yaw, pitch, roll):
    cy, sy, cp, sp, cr, sr = math.cos(yaw), math.sin(yaw), math.cos(pitch), math.sin(pitch), math.cos(roll), math.sin(roll)
    z = [[cy, -sy, 0], [sy, cy, 0], [0, 0, 1]]
    x = [[1, 0, 0], [0, cp, -sp], [0, sp, cp]]
    y = [[cr, 0, sr], [0, 1, 0], [-sr, 0, cr]]
    mul = lambda a, b: [[sum(a[i][k] * b[k][j] for k in range(3)) for j in range(3)] for i in range(3)]
    return mul(z, mul(x, y))


def die(size, yaw, pitch, roll, shades, pip, tilt=52, r=.2):
    """shades: (rim of light, top, left side, right side, edge). Top is a six; the sides are a 2, a 3, a 4 and a 5."""
    hi, top, left, right, edge = shades
    R = turn(math.radians(yaw), math.radians(pitch), math.radians(roll))
    t = math.radians(tilt)
    fwd = (0, math.cos(t), -math.sin(t))
    up = (0, math.sin(t), math.cos(t))
    n = int(size * 1.9) | 1
    p = Pic(None, n, n)
    inv = lambda v: [sum(R[k][i] * v[k] for k in range(3)) for i in range(3)]
    d = inv(fwd)
    h = 1 - r

    def sdf(q):
        a = [abs(c) - h for c in q]
        return math.sqrt(sum(max(c, 0) ** 2 for c in a)) + min(max(a), 0) - r

    for j in range(n):
        for i in range(n):
            x, y = (i - n // 2) * 2 / size, (n // 2 - j) * 2 / size
            o = inv([x - 4 * fwd[0], y * up[1] - 4 * fwd[1], y * up[2] - 4 * fwd[2]])
            s = 0.0
            for _ in range(60):
                q = [o[k] + d[k] * s for k in range(3)]
                e = sdf(q)
                if e < .004 or s > 8:
                    break
                s += e
            if s > 8 or e > .02:
                continue
            g = [max(abs(c) - h, 0) * (1 if c > 0 else -1) for c in q]
            m = math.sqrt(sum(c * c for c in g)) or 1
            g = [c / m for c in g]
            w = [sum(R[k][a] * g[a] for a in range(3)) for k in range(3)]   # the way it faces, in the room
            ax = max(range(3), key=lambda a: abs(q[a]))
            flat = max(abs(g[a]) for a in range(3)) > .93
            if w[2] > .8:
                c = top
            elif w[2] > .42 and not flat:
                c = hi
            elif w[0] < .12:
                c = left
            else:
                c = right
            # pips lie on the faces, not round the corners
            val = {2: (6, 1), 0: (3, 4), 1: (5, 2)}[ax][0 if q[ax] > 0 else 1]
            u, v = [q[a] for a in range(3) if a != ax]
            for a, b in PIP_AT[val]:
                if math.hypot(u - a * .5, v - b * .5) < .2:
                    c = pip
            p.put(i, j, c)
    return trim(edged(p, edge))


def trim(p):
    ys = [y for y in range(p.h) if any(p.p[y])]
    xs = [x for x in range(p.w) if any(p.p[y][x] for y in range(p.h))]
    o = Pic(None, xs[-1] - xs[0] + 1, ys[-1] - ys[0] + 1)
    for y in range(o.h):
        o.p[y] = p.p[ys[0] + y][xs[0]:xs[-1] + 1]
    return o


# the kinds of die the shop sells, in the colours they have on the table (loaded/css/loaded.css)
DICE = {
    'plain': (('#ffffff', '#f4f1ea', '#d3cdbd', '#aaa390', '#5f5a4c'), '#26323a'),
    'high': (('#ffd9d5', '#ffb3ad', '#e5766d', '#c0453d', '#70211f'), '#5a1a1c'),
    'low': (('#dff3ff', '#a9dcff', '#55aee6', '#0076c2', '#0b3e69'), '#0b3458'),
    'even': (('#e6dbf2', '#c9b8dc', '#9673b3', '#6b4585', '#3a2350'), '#331c49'),
    'odd': (('#dcf7ea', '#b6e6d2', '#62bd97', '#33906b', '#174a37'), '#123c2d'),
    'gold': (('#fff3bd', '#f3d77a', '#d5ae48', '#b48f34', '#5f4510'), '#4c360b'),
    'hot': (('#ffe0b0', '#ffbf66', '#eb9a2c', '#c27c00', '#6a3a00'), '#a32f28'),
    'sixer': (('#5b6d70', '#3a4a4d', '#2a3739', '#1b2527', '#0a1012'), '#f4f1ea'),
}


def coin_stack(n, tone):
    """A stack of table chips seen from above, n high."""
    w = 23
    hi, c, d, e, mark = tone
    p = Pic(None, w, 11 + n * 4)
    for k in range(n):
        y = (n - 1 - k) * 4
        for j, col in ((4, e), (3, d), (2, d), (1, d)):
            ellipse(p, 11, y + 5 + j, 11, 5, col)
        for x in (3, 16) if k % 2 else (9,):
            dx = x
            edge_y = y + 5 + round(5 * math.sqrt(max(0, 1 - ((dx + 1 - 11) / 11) ** 2)))
            p.rect(dx, edge_y + 1, 4, 2, mark)
        ellipse(p, 11, y + 5, 11, 5, e)
        ellipse(p, 11, y + 5, 10.2, 4.3, c)
    ellipse(p, 11, 5, 7, 2.9, mark)
    ellipse(p, 11, 5, 6, 2.1, d)
    ellipse(p, 11, 5, 4, 1.2, c)
    return p


CHIPS = {'blue': ('#9fd8ff', '#009dff', '#0076c2', '#0b3e69', '#f4f1ea'), 'red': ('#ffc2bb', '#fe5f55', '#c0453d', '#70211f', '#f4f1ea'),
         'gold': ('#fff3bd', '#f3b958', '#c98a1e', '#6a4408', '#fff0b8')}


# ---------------------------------------------------------------- Loaded

FELT = {'base': '#3b6a57', 'dark': '#34604f', 'light': '#457a64', 'lit': '#4f8a71', 'shade': '#274a3e', 'line': '#7fb89e'}


def block(ch, w, h, s):
    """A capital letter as a solid shape: strokes s thick in a w x h box, its outer corners cut."""
    p = Pic(None, w, h)
    X = 'x'
    v = (h - s) // 2
    if ch == 'L':
        p.rect(0, 0, s, h, X); p.rect(0, h - s, w, s, X)
    elif ch == 'E':
        p.rect(0, 0, s, h, X); p.rect(0, 0, w, s, X); p.rect(0, v, w - 2, s, X); p.rect(0, h - s, w, s, X)
    elif ch == 'D':
        p.rect(0, 0, w, h, X)
        k = s // 2 + 1
        for j in range(k):
            for i in range(k - j):
                p.p[j][w - 1 - i] = p.p[h - 1 - j][w - 1 - i] = None
        for y in range(s, h - s):
            for x in range(s, w - s):
                p.p[y][x] = None
    elif ch == 'A':
        p.rect(0, 0, w, h, X)
        k = s // 2 + 1
        for j in range(k):
            for i in range(k - j):
                p.p[j][i] = p.p[j][w - 1 - i] = None
        for y in range(s, v + 1):
            for x in range(s, w - s):
                p.p[y][x] = None
        for y in range(v + 1 + s, h):
            for x in range(s, w - s):
                p.p[y][x] = None
    for x, y in ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)):
        p.p[y][x] = None
    return p


def solid(shape, face, hi, lip, edge, deep):
    """A flat shape made a thing with thickness: light along its top edges, a lip under it, rimmed in its own dark shade."""
    o = Pic(None, shape.w, shape.h + deep)
    for k in range(deep, 0, -1):
        paste(o, shape, 0, k, lip)
    paste(o, shape, 0, 0, face)
    for y in range(shape.h):
        for x in range(shape.w):
            if shape.p[y][x] and (y == 0 or not shape.p[y - 1][x]):
                o.put(x, y, hi)
    return edged(o, edge)


def loaded_name(w, h, s, gap, deep):
    """LOADED, cut out of the stuff the dice are made of; the O is a die with its one pip up."""
    face, hi, lip, edge, pip = '#f4f1ea', '#ffffff', '#b9b3a4', '#4a463b', '#26323a'
    out = Pic(None, (w + gap) * 6 + 6, h + deep + 8)
    x = 1
    r = max(1, s // 2 - 2)
    for k, ch in enumerate('LOADED'):
        if ch == 'O':
            q = Pic(None, w, h)
            q.rect(0, 0, w, h, 'x')
            for i, j in ((0, 0), (1, 0), (0, 1), (2, 0), (0, 2)):
                for a, b in ((i, j), (w - 1 - i, j), (i, h - 1 - j), (w - 1 - i, h - 1 - j)):
                    q.p[b][a] = None
            t = solid(q, '#f3b32e', '#ffe08a', '#b0740c', '#5a3a06', deep)
            cx, cy, pr = (w + 1) / 2, (h + 1) / 2, w * .25
            for yy in range(t.h):
                for xx in range(t.w):
                    if math.hypot(xx - cx, yy - cy) <= pr + .2:
                        t.put(xx, yy, '#5a3a06' if yy < cy - pr * .45 else '#3b2604')
        else:
            t = solid(block(ch, w, h, s), face, hi, lip, edge, deep)
            c, v, a, b, m = 1 + s / 2 - .5, 1 + (h - 1) / 2, 1 + h - s / 2 - .5, 1 + w - s / 2 - .5, 1 + (w - 1) / 2
            spots = {'L': ((c, c), (c, v), (c, a), (b, a)), 'A': ((c, a), (b, a), (m, c)), 'D': ((c, c), (c, v), (c, a), (b, v)),
                     'E': ((c, c), (b - 1, c), (c, a), (b - 1, a), (c, v))}[ch]
            for px, py in spots:
                for yy in range(t.h):
                    for xx in range(t.w):
                        if math.hypot(xx - px, yy - py) <= r + .3:
                            t.put(xx, yy, pip)
        dy = 1 + (0, 1, 0, 1, 0, 1)[k]
        paste(out, t, x + 1, dy + 3, FELT['shade'])
        paste(out, t, x, dy)
        x += w + gap
    return trim(out)


def throw(p, x, y, size, yaw, pitch, roll, kind, lift=0):
    """A die on the felt at (x, y), the middle of its foot; `lift` off the table, its shadow left below."""
    shades, pip = DICE[kind]
    d = die(size, yaw, pitch, roll, shades, pip)
    if lift:
        ellipse(p, x + 2, y - 3, size * .5, size * .2, FELT['shade'])
    else:
        paste(p, d, x - d.w // 2 + 3, y - d.h + 3, FELT['shade'])
    paste(p, d, x - d.w // 2, y - d.h - lift)


@game
def loaded():
    """Five loaded dice, all of them sixes, thrown across the felt; the chips (blue) and the mult (red) stacked beside them."""
    g = Pic(FELT['base'], 64, 64)
    # the cloth: a few short threads, far apart
    for x, y, w in ((6, 7, 6), (41, 15, 5), (17, 29, 5), (52, 38, 6), (30, 47, 5), (9, 57, 5)):
        g.rect(x, y, w, 1, FELT['dark'])
    for x, y in ((27, 4), (57, 24), (4, 42), (38, 59)):
        g.rect(x, y, 3, 1, FELT['light'])
    top = Pic('#7a4a2c', 48, 16)
    for y, c in ((0, '#4a2a1c'), (1, '#5f3823'), (2, '#8e5a36'), (3, '#a87046'), (9, '#6a3f27'), (10, '#55311f'), (11, '#e0b04a'), (12, '#9a6a1e'), (13, '#35221a'), (14, FELT['shade']), (15, FELT['shade'])):
        top.rect(0, y, 48, 1, c)
    for x, y, w in ((5, 5, 14), (24, 7, 11), (38, 5, 7), (1, 8, 6)):
        top.rect(x, y, w, 1, '#6a3f27')

    def scene(w, h, cx, name, ny, dice, stacks, light, line):
        p = Pic(None, w, h)
        pool(p, *light[0], FELT['light'], 1.0)
        pool(p, *light[1], FELT['lit'], 2.0)
        paste(p, name, cx - name.w // 2, ny)
        for kind, n, x, y in stacks:
            s = coin_stack(n, CHIPS[kind])
            paste(p, s, x - 11 + 2, y - s.h + 2, FELT['shade'])
            paste(p, s, x - 11, y - s.h)
        for d in dice:
            throw(p, *d)
        return p
    wide = scene(300, 118, 150, loaded_name(27, 32, 9, 2, 5), 2, [
        (108, 91, 30, 24, 0, 0, 'low'), (192, 91, 30, -28, 0, 0, 'odd'), (150, 88, 30, 52, 0, 0, 'plain'),
        (80, 114, 30, -18, 0, 0, 'high'), (220, 114, 30, 14, 0, 0, 'gold')],
        [('blue', 5, 22, 90), ('blue', 3, 43, 100), ('red', 6, 276, 92), ('red', 3, 256, 101)],
        ((150, 76, 148, 41), (150, 80, 112, 32)), None)
    tall = scene(120, 112, 60, loaded_name(18, 24, 6, 1, 4), 1, [
        (38, 69, 24, 24, 0, 0, 'low'), (82, 68, 24, -28, 0, 0, 'odd'),
        (22, 101, 24, -18, 0, 0, 'high'), (60, 99, 24, 52, 0, 0, 'plain'), (98, 102, 24, 14, 0, 0, 'gold')],
        [], ((60, 72, 59, 39), (60, 76, 48, 31)), None)
    return {'ground': g, 'top': top, 'wide': wide, 'tall': tall}


# ---------------------------------------------------------------- every capital the other four names need

def glyph(ch, w, h, s):
    """A capital as a solid shape, strokes s thick in a w x h box (block() has Loaded's own four)."""
    if ch in 'LEDA':
        return block(ch, w, h, s)
    p = Pic(None, w, h)
    X = 'x'
    v = (h - s) // 2
    k = s // 2 + 1

    def cut(*corners):
        for c in corners:
            for j in range(k):
                for i in range(k - j):
                    p.p[h - 1 - j if c[0] == 'b' else j][w - 1 - i if c[1] == 'r' else i] = None

    def slope(x0, y0, x1, y1, wide=s):
        """A slanting stroke from (x0, y0) down to (x1, y1), `wide` across."""
        for y in range(y0, y1 + 1):
            p.rect(round(x0 + (x1 - x0) * (y - y0) / max(1, y1 - y0)), y, wide, 1, X)
    if ch == 'I':
        m = max(1, (w - s) // 4)
        p.rect(m, 0, w - 2 * m, s, X); p.rect(m, h - s, w - 2 * m, s, X); p.rect((w - s) // 2, 0, s + (w - s) % 2, h, X)
        return p
    if ch in 'NKBFPRHMWU':
        p.rect(0, 0, s, h, X)
    if ch in 'NHMWU':
        p.rect(w - s, 0, s, h, X)
    if ch == 'N':
        slope(0, 0, w - s, h - 1)
    elif ch == 'K':
        slope(w - s - 1, 0, s - 1, v, s + 1); slope(s - 1, v, w - s - 1, h - 1, s + 1)
    elif ch == 'H':
        p.rect(0, v, w, s, X)
    elif ch == 'M':
        c = (w - s) / 2
        slope(0, 0, c, h * 3 // 5); slope(w - s, 0, c, h * 3 // 5)
    elif ch == 'W':
        c = (w - s) / 2
        slope(c, h * 2 // 5, 0, h - 1); slope(c, h * 2 // 5, w - s, h - 1)
    elif ch == 'U':
        p.rect(0, h - s, w, s, X); cut('bl', 'br')
    elif ch == 'F':
        p.rect(0, 0, w, s, X); p.rect(0, v, w - 2, s, X)
    elif ch == 'T':
        p.rect(0, 0, w, s, X); p.rect((w - s) // 2, 0, s + (w - s) % 2, h, X)
    elif ch == 'O':
        p.rect(0, 0, w, s, X); p.rect(0, h - s, w, s, X); p.rect(0, 0, s, h, X); p.rect(w - s, 0, s, h, X); cut('tl', 'tr', 'bl', 'br')
    elif ch == 'C':
        p.rect(0, 0, w, s, X); p.rect(0, h - s, w, s, X); p.rect(0, 0, s, h, X)
        p.rect(w - s, 0, s, h // 3, X); p.rect(w - s, h - h // 3, s, h // 3, X); cut('tl', 'tr', 'bl', 'br')
    elif ch == 'S':
        p.rect(0, 0, w, s, X); p.rect(0, v, w, s, X); p.rect(0, h - s, w, s, X)
        p.rect(0, 0, s, v + s, X); p.rect(w - s, v, s, h - v, X); p.rect(w - s, 0, s, h // 3 - 1, X); p.rect(0, h - h // 3 + 1, s, h // 3 - 1, X)
        cut('tl', 'tr', 'bl', 'br')
        for j in range(k):
            for i in range(k - j):
                p.p[v + s - 1 - j][i] = p.p[v + j][w - 1 - i] = None
    elif ch in 'BPR':
        p.rect(0, 0, w, s, X); p.rect(0, v, w, s, X); p.rect(w - s, 0, s, v + s, X)
        if ch == 'B':
            p.rect(0, h - s, w, s, X); p.rect(w - s, v, s, h - v, X); cut('br')
            p.p[v + s // 2][w - 1] = None
        cut('tr')
        if ch in 'PR':
            for j in range(k):
                for i in range(k - j):
                    p.p[v + s - 1 - j][w - 1 - i] = None
        if ch == 'R':
            slope(w - 2 * s + (s > 3), v + s - 1, w - s, h - 1)
    return p


def small(text, c, font={}):
    """Small print, three pixels by five, for values and ranks."""
    if not font:
        font.update({a: b.split('/') for a, b in (q.split(':') for q in
                    ('0:xxx/x.x/x.x/x.x/xxx 1:.x./xx./.x./.x./xxx 2:xxx/..x/xxx/x../xxx 3:xxx/..x/.xx/..x/xxx 4:x.x/x.x/xxx/..x/..x 5:xxx/x../xxx/..x/xxx '
                     '6:xxx/x../xxx/x.x/xxx 7:xxx/..x/.x./.x./.x. 8:xxx/x.x/xxx/x.x/xxx 9:xxx/x.x/xxx/..x/xxx +:.../.x./xxx/.x./... x:.../x.x/.x./x.x/... '
                     'A:.x./x.x/xxx/x.x/x.x K:x.x/x.x/xx./x.x/x.x Q:.x./x.x/x.x/xxx/.xx J:..x/..x/..x/x.x/.x.').split())})
    p = Pic(None, len(text) * 4 - 1, 5)
    for k, ch in enumerate(text):
        p.stamp(k * 4, 0, {'x': c}, '\n'.join(font[ch]))
    return p


def grown(q, n):
    """Each pixel n by n (only for small print that stands on something larger)."""
    o = Pic(None, q.w * n, q.h * n)
    for y in range(q.h):
        for x in range(q.w):
            if q.p[y][x]:
                o.rect(x * n, y * n, n, n, q.p[y][x])
    return o


# ---------------------------------------------------------------- Inkwell

DESK = {'base': '#5a3b2c', 'dark': '#4c3024', 'light': '#674636', 'lit': '#755141', 'shade': '#38231a'}
INK = {'base': '#16264a', 'hi': '#3c62ad', 'glint': '#a9c8ff', 'edge': '#0c1630'}
TILE = {'plain': ('#f2ead8', '#fffaf0', '#b9ad92', '#4a3f2c'), 'gold': ('#f3d77a', '#fff2b8', '#b48f34', '#5a430f'), 'heavy': ('#c9d3e6', '#eef3fc', '#7f8aa3', '#3a4358')}
WORTH = {'I': '10', 'N': '10', 'K': '30', 'W': '25', 'E': '10', 'L': '10', 'R': '10', 'S': '10', 'D': '15', 'O': '10'}   # as inkwell/js/engine.js scores them


def letter_tile(ch, w, kind='plain', s=None, num=1):
    """A letter tile as it lies in the hand in play: cream, a tan foot, the letter in ink, its worth in blue."""
    face, hi, foot, edge = TILE[kind]
    h, deep = round(w * 1.18), max(2, w // 10)
    q = Pic(None, w, h)
    q.rect(0, 0, w, h, 'x')
    for i, j in ((0, 0), (1, 0), (0, 1)) if w > 20 else ((0, 0),):
        for a, b in ((i, j), (w - 1 - i, j), (i, h - 1 - j), (w - 1 - i, h - 1 - j)):
            q.p[b][a] = None
    t = solid(q, face, hi, foot, edge, deep)
    s = s or max(2, round(w * .15))
    lw, lh = round(w * (.72 if ch in 'WM' else .56)), round(h * (.56 if num else .68))
    lw += (w - lw) % 2
    paste(t, glyph(ch, lw, lh, s), 1 + (w - lw) // 2 - (w > 20), 1 + (round(h * .13) if num else (h - lh) // 2), '#22304e')
    if not num:
        return t
    n = grown(small(WORTH[ch], '#0076c2'), num)
    paste(t, n, 1 + w - n.w - max(1, w // 14), 1 + h - n.h - max(1, w // 14))
    return t


def name_tiles(w, gap, s, num):
    out = Pic(None, (w + gap) * 7 + 6, round(w * 1.5) + 4)
    for k, ch in enumerate('INKWELL'):
        t = letter_tile(ch, w, 'gold' if k == 3 else 'plain', s, num)
        y = (0, 2, 1, 0, 2, 0, 1)[k] if w > 20 else k % 2
        paste(out, t, k * (w + gap) + 2, y + 2, DESK['shade'])
        paste(out, t, k * (w + gap), y)
    return trim(out)


def bottle(big):
    """The ink bottle, upright: a low square glass with ink in it, its neck open."""
    w, h = (46, 40) if big else (40, 37)
    g = {'rim': '#dfe9f2', 'glass': '#8fa9bf', 'dark': '#4f6780', 'edge': '#1b2736'}
    p = Pic(None, w, h)
    n = w * 5 // 9
    nx, sh = (w - n) // 2, h * 2 // 5
    p.rect(nx + 2, 5, n - 4, sh, g['glass'])
    p.rect(nx + n - 6, 5, 4, sh, g['dark'])
    for j in range(5):                                        # the shoulders
        p.rect(5 - j, sh - 4 + j, w - 10 + 2 * j, 1, g['rim'] if j == 0 else g['glass'])
    p.rect(0, sh + 1, w, h - sh - 2, g['glass'])
    p.rect(1, h - 1, w - 2, 1, g['dark'])
    p.rect(w - 4, sh + 1, 4, h - sh - 2, g['dark'])
    a = sh + 4
    p.rect(3, a, w - 7, h - a - 4, INK['base'])               # the ink behind the glass
    p.rect(3, a, w - 7, 2, INK['hi'])
    p.rect(5, a + 4, 2, h - a - 11, INK['glint'])             # the window's light on it
    ellipse(p, w / 2 - .5, 4, n / 2, 3.4, g['rim'])           # the open neck
    ellipse(p, w / 2 - .5, 4, n / 2 - 2, 2.0, INK['edge'])
    lw, lh = w * 4 // 9, h * 2 // 9                           # its label
    lx, ly = (w - lw) // 2 + 1, a + (h - a - 4 - lh) // 2 + 1
    p.rect(lx, ly, lw, lh, '#f2ead8')
    p.rect(lx, ly + lh - 1, lw, 1, '#b9ad92')
    p.rect(lx + 3, ly + lh // 2 - 1, lw - 6, 2, '#22304e')
    return edged(p, g['edge'])


def quill(n):
    """A quill standing in the bottle, leaning right: n tall."""
    p = Pic(None, n, n + 2)
    for y in range(n):
        t = y / n
        x = round(n * .62 * (1 - t) ** 1.35)
        wide = 0 if t > .74 else round(n * .17 * math.sin(min(1, (t + .05) / .74) * math.pi) ** .7)
        p.rect(x - wide // 2, y, wide // 2, 1, '#e8f0fa')
        p.rect(x + 1, y, wide, 1, '#a9bfd8')
        p.put(x, y, '#6f87a5')
    for y, side in ((n * 5 // 20, 1), (n * 9 // 20, -1), (n * 11 // 20, 1)):   # where the vane has split
        x = round(n * .62 * (1 - y / n) ** 1.35)
        for k in range(1, n // 8):
            p.p[y + k // 2][x + side * (k + 1)] = None
    return edged(trim(p), '#34445c')


def spill(p, blobs):
    """Ink run over the desk: pools joined up, a thin light along the far side of each."""
    blobs = [(cx + .5, cy + .5, rx, ry) for cx, cy, rx, ry in blobs]   # (between two pixels: no nub at the ends)
    for cx, cy, rx, ry in blobs:
        ellipse(p, cx, cy + 1, rx + 1, ry + 1, DESK['shade'])
    for cx, cy, rx, ry in blobs:
        ellipse(p, cx, cy, rx, ry, INK['base'])
    for cx, cy, rx, ry in blobs:
        if ry > 3:
            for x in range(round(cx - rx * .55), round(cx + rx * .3)):
                y = round(cy - ry * .72 * math.sqrt(1 - ((x - cx) / rx) ** 2))
                p.put(x, y, INK['hi'])


@game
def inkwell():
    """The name in the letter tiles you play with, on a writing desk; the bottle has run over, and the word being spelled stands by it."""
    g = Pic(DESK['base'], 64, 64)
    for y in (0, 32):                                         # long planks, a little grain
        g.rect(0, y, 64, 1, DESK['dark'])
        g.rect(0, y + 1, 64, 1, DESK['light'])
    for x, y, w in ((22, 10, 26), (48, 19, 16), (0, 19, 8), (14, 25, 14), (2, 43, 30), (40, 50, 20), (10, 58, 18)):
        g.rect(x, y, w, 1, DESK['dark'])

    def scene(w, h, name, ny, big, bx, by, blobs, tiles, light):
        p = Pic(None, w, h)
        pool(p, *light, DESK['light'], 1.0)
        spill(p, blobs)
        paste(p, name, (w - name.w) // 2, ny)
        b, q = bottle(big), quill(33)
        paste(p, b, bx + 3, by - b.h + 3, DESK['shade'])
        paste(p, q, bx + b.w // 2 - 2, by - b.h - q.h + (9 if big else 8))
        paste(p, b, bx, by - b.h)
        r = Pic(None, b.w, 12)                                # the near side of the neck stands before the quill
        for y in range(5, 9):
            for x in range(b.w):
                r.p[y][x] = b.p[y][x] if b.p[y][x] not in (INK['edge'],) else None
        paste(p, r, bx, by - b.h)
        for ch, x, y, kind in tiles:
            t = letter_tile(ch, 24 if big else 19, kind, 4 if big else 3, 1)
            paste(p, t, x + 2, y + 2, DESK['shade'])
            paste(p, t, x, y)
        return p
    wide = scene(300, 118, name_tiles(37, 4, 6, 2), 0, True, 46, 113, [(112, 106, 36, 9), (76, 109, 36, 8), (172, 109, 46, 8), (232, 108, 32, 6), (272, 109, 5, 2), (30, 112, 6, 2.5)],
                 [('W', 126, 73, 'plain'), ('O', 154, 75, 'plain'), ('R', 182, 73, 'heavy'), ('D', 210, 74, 'plain'), ('S', 238, 72, 'gold')], (150, 84, 146, 33))
    tall = scene(120, 112, name_tiles(15, 1, 3, 0), 0, False, 3, 91, [(54, 86, 30, 9), (24, 90, 23, 8), (78, 93, 32, 9), (114, 86, 3, 1.5)],
                 [('W', 30, 83, 'plain'), ('O', 52, 85, 'heavy'), ('R', 74, 83, 'plain'), ('D', 96, 84, 'gold')], (60, 72, 59, 39))
    return {'ground': g, 'wide': wide, 'tall': tall}


# ---------------------------------------------------------------- Marblefall

SLATE = {'base': '#2d3d40', 'dark': '#273639', 'light': '#34474b', 'board': '#1f2a2c', 'shade': '#141c1e', 'frame': '#5b6f73', 'rim': '#93a7aa'}
GLASS = {'e': '#0a3f78', 'd': '#1668b4', 'b': '#2f95ea', 'l': '#8fd0ff', 'w': '#ffffff'}
PEGS = {'p': ('#bfc7d5', '#eef2f8', '#6f7a8c'), 'c': ('#1f9bf0', '#9fd8ff', '#0b4f86'), 'm': ('#fe5f55', '#ffc2bb', '#8a2b27'),
        'g': ('#f3b958', '#fff0b8', '#8a5c10'), 'u': ('#4bc292', '#b6f0d6', '#1f6b4c')}
BINS = {'x2': ('#c0453d', '#e8776e', '#7a2522'), '+50': ('#0076c2', '#3fa8ec', '#0b3e69'), '+2': ('#b48f34', '#e5c268', '#6a4f12')}


def marble(d, g=GLASS):
    """A glass marble, d across: its light up on the left, its own colour deep on the right."""
    p = Pic(None, d, d)
    c, r = (d - 1) / 2, d / 2
    for y in range(d):
        for x in range(d):
            a = math.hypot(x - c, y - c)
            if a > r - .1:
                continue
            k = 'b'
            if math.hypot(x - c + r * .28, y - c + r * .3) > r * .93:
                k = 'd'
            if math.hypot(x - c + r * .36, y - c + r * .4) < r * .36:
                k = 'l'
            if math.hypot(x - c + r * .42, y - c + r * .46) < r * .19:
                k = 'w'
            if a > r - 1.15:
                k = 'e'
            p.p[y][x] = g[k]
    return p


def peg(kind, d):
    c, l, e = PEGS[kind]
    return marble(d, {'e': e, 'd': c, 'b': c, 'l': l, 'w': l})


def fall_name(rows, w, h, s, gap, deep, tilt):
    """The name in blue glass, its last four letters on their way down."""
    out = Pic(None, max(len(r) for r in rows) * (w + gap) + 8, len(rows) * (h + deep + 4) + 12)
    k = 0
    for j, row in enumerate(rows):
        x0 = (out.w - 6 - len(row) * (w + gap)) // 2
        for i, ch in enumerate(row):
            t = solid(glyph(ch, w, h, s), '#3fa4f2', '#c4e8ff', '#1668b4', '#0a2f59', deep)
            y = j * (h + deep + 3) + (tilt[k - 6] if k >= 6 else 0)
            paste(out, t, x0 + i * (w + gap) + 2, y + 2, SLATE['shade'])
            paste(out, t, x0 + i * (w + gap), y)
            k += 1
    return trim(out)


def board(w, h, pegs, d, bins, bh, print_n, drops, md):
    """The board in play: pegs on dark slate, the slots along the foot, and where its marbles have been."""
    p = Pic(None, w, h)
    p.rect(0, 0, w, h, SLATE['shade'])
    p.rect(1, 0, w - 2, h - 1, SLATE['frame'])
    p.rect(1, 0, w - 2, 1, SLATE['rim'])
    p.rect(3, 2, w - 6, h - 5, SLATE['board'])
    iw = w - 6
    for k, b in enumerate(bins):
        x0, x1 = 3 + iw * k // len(bins), 3 + iw * (k + 1) // len(bins)
        c, l, e = BINS[b]
        y = h - 3 - bh
        p.rect(x0, y, x1 - x0, bh, c)
        p.rect(x0, y, x1 - x0, 1, l)
        p.rect(x0, h - 5, x1 - x0, 2, e)
        t = grown(small(b, '#ffffff'), print_n)
        paste(p, t, (x0 + x1 - t.w) // 2, y + (bh - 1 - t.h) // 2)
        if k:
            p.rect(x0 - 1, y - 5, 2, bh + 5, SLATE['rim'])
            p.rect(x0, y - 4, 1, bh + 4, SLATE['frame'])
    for path in drops:
        drop(p, path, md)
    for x, y, kind in pegs:
        q = peg(kind, d)
        paste(p, q, x - d // 2 + 1, y - d // 2 + 2, SLATE['shade'])
        paste(p, q, x - d // 2, y - d // 2)
    for path in drops:
        m = marble(md)
        paste(p, m, path[-1][0] - md // 2, path[-1][1] - md // 2)
    return p


def drop(p, path, d, tones=('#1c3a50', '#215272', '#266c9b')):
    """Where a marble has come from: smaller, darker marks along its way."""
    n = len(path) - 1
    for k, (x, y) in enumerate(path[:-1]):
        r = d * (.16 + .26 * k / max(1, n))
        ellipse(p, x, y, r, r, tones[min(len(tones) - 1, k * len(tones) // n)])


@game
def marblefall():
    """Marbles falling through the pegs into the slots, the name in the same blue glass."""
    g = Pic(SLATE['base'], 64, 64)
    for y in (0, 32):                                         # the holes of a peg board, far apart
        for x in (0, 32):
            o = 16 if y else 0
            g.rect(x + o + 6, y + 8, 3, 1, SLATE['dark']); g.rect(x + o + 6, y + 9, 3, 1, SLATE['dark']); g.rect(x + o + 6, y + 10, 3, 1, SLATE['light'])
    wide = Pic(None, 300, 118)
    kinds = 'ppcppmppgppupppcppmpppgppuppcpppmpp'
    pegs, k = [], 0
    for j, y in enumerate((10, 24, 38)):
        for x in range(26 if j % 2 == 0 else 44, 290 if j % 2 == 0 else 262, 36):
            pegs.append((x, y, kinds[k % len(kinds)])); k += 1
    b = board(294, 75, pegs, 8, ['x2', '+50', '+2', '+50', 'x2'], 17, 2,
              [[(x - 3, y - 43) for x, y in q] for q in (((79, 48), (78, 55), (72, 61), (70, 69), (75, 77), (83, 85)), ((197, 50), (201, 58), (205, 66), (203, 74), (197, 80), (191, 86)), ((256, 46), (257, 53), (252, 60), (243, 67)))], 15)
    paste(wide, b, 3, 43)
    name = fall_name(['MARBLEFALL'], 25, 30, 7, 4, 4, (0, 2, 5, 9))
    paste(wide, name, 150 - name.w // 2, 0)

    tall = Pic(None, 120, 112)
    pegs = [(x, y, c) for y, r in ((20, ((14, 'p'), (38, 'c'), (62, 'p'), (86, 'm'), (104, 'p'))), (32, ((26, 'g'), (50, 'p'), (74, 'p'), (98, 'u'))), (44, ((14, 'p'), (38, 'm'), (62, 'p'), (86, 'p'), (106, 'c')))) for x, c in r]
    b = board(118, 73, pegs, 7, ['x2', '+50', '+2'], 15, 2,
              [[(x - 1, y - 39) for x, y in q] for q in (((27, 57), (32, 63), (37, 70), (43, 77), (51, 84)), ((97, 56), (94, 62), (87, 70)))], 13)
    paste(tall, b, 1, 39)
    name = fall_name(['MARBLE', 'FALL'], 16, 20, 4, 3, 3, (0, 1, 3, 5))
    paste(tall, name, 60 - name.w // 2, 0)
    return {'ground': g, 'wide': wide, 'tall': tall}


# ---------------------------------------------------------------- Shadow Circuit

NIGHT = {'base': '#171326', 'dark': '#120f1e', 'light': '#1e1932', 'beam': '#241d3e', 'bright': '#332a56', 'shade': '#0c0a16'}
FOLLOW = 'overworld/data/pokemon_follow/'


def fighter(name, right, shadow=False):
    """A monster of the game's own sheets, looking across the arena; or the shadow of one, its eyes lit."""
    q = Pic(None, 32, 32)
    q.cut(0, 0, FOLLOW + name + '.png', (0, 64, 32, 96) if right else (0, 32, 32, 64), colours=10)
    q = trim(q)
    if not shadow:
        return q
    o = Pic(None, q.w, q.h)
    for y in range(q.h):
        for x in range(q.w):
            if q.p[y][x]:
                o.p[y][x] = '#3d2770' if y == 0 or not q.p[y - 1][x] or (y > 1 and not q.p[y - 2][x]) else '#22123f'
    o = edged(o, '#b083ff')
    return o


EYES = {'gengar': (8, 11), 'garchomp': (5, 8), 'houndoom': (4, 10), 'tyranitar': (4, 7), 'haunter': (8, 10)}


def arena(p, cx, cy, cols, rows, tw, th, deep):
    """A Poketactica arena: square tiles seen from a corner, a thickness of stone under the near edges."""
    a, b = ('#6b52b8', '#8a70dc'), ('#54409a', '#6b52b8')
    def dia(x, y, c, hi):
        for j in range(th):
            half = (j + 1 if j < th // 2 else th - j) * tw // th
            p.rect(x - half, y + j, half * 2, 1, c)
        for j in range(th // 2):
            half = (j + 1) * tw // th
            p.rect(x - half, y + j, 2, 1, hi); p.rect(x + half - 2, y + j, 2, 1, hi)
    at = lambda i, j: (cx + (i - j) * tw // 2, cy + (i + j) * th // 2)
    for i in range(cols):
        for j in range(rows):
            x, y = at(i, j)
            if j == rows - 1 or i == cols - 1:
                for k in range(deep, 0, -1):
                    for jj in range(th // 2, th):
                        half = (th - jj) * tw // th
                        if j == rows - 1:
                            p.rect(x - half, y + jj + k, half, 1, '#3a2a6e' if k < deep else '#1d1438')
                        if i == cols - 1:
                            p.rect(x, y + jj + k, half, 1, '#2b1f54' if k < deep else '#1d1438')
    for i in range(cols):
        for j in range(rows):
            dia(*at(i, j), *(a if (i + j) % 2 else b))
    return at


def beam(p, x0, y0, x1, y1, w0, w1, c):
    for y in range(y0, y1):
        t = (y - y0) / (y1 - y0)
        w = w0 + (w1 - w0) * t
        p.rect(round(x0 + (x1 - x0) * t - w / 2), y, round(w), 1, c)


def circuit_name(rows, w, h, s, gap, deep, space=0):
    """SHADOW dark, with a violet rim; CIRCUIT lit."""
    dark, lit = ('#7a4fd0', '#dcc8ff', '#3f2590', '#0c0a16'), ('#ffd24a', '#fffbe0', '#c07a14', '#4a2606')
    out = Pic(None, 310, len(rows) * (h + deep + 5) + 4)
    for j, row in enumerate(rows):
        x = (out.w - sum(space if c == ' ' else w + gap for c in row)) // 2
        for k, ch in enumerate(row):
            if ch == ' ':
                x += space
                continue
            f = dark if (' ' in row and k < 6) or (len(rows) > 1 and j == 0) else lit
            t = solid(glyph(ch, w, h, s), f[0], f[1], f[2], f[3], deep)
            paste(out, t, x, j * (h + deep + 4))
            x += w + gap
    return trim(out)


@game
def shadowcircuit():
    """Your team against another team's shadows, on a small arena under the lamps."""
    g = Pic(NIGHT['base'], 64, 64)
    for x, y, w in ((4, 12, 10), (36, 28, 12), (14, 44, 9), (48, 58, 10)):
        g.rect(x, y, w, 1, NIGHT['light'])
    top = Pic(NIGHT['shade'], 48, 16)
    for y, c in ((0, '#3a4152'), (1, '#5b6478'), (2, '#5b6478'), (3, '#262b38'), (10, '#262b38'), (11, '#5b6478'), (12, '#3a4152'), (13, '#0c0a16'), (14, NIGHT['dark']), (15, NIGHT['dark'])):
        top.rect(0, y, 48, 1, c)
    for k in range(6):                                        # the truss the lamps hang from
        for x in (k, 23 - k, 24 + k, 47 - k):
            top.rect(x, 4 + k, 2, 1, '#4a5164')
    top.stamp(17, 5, {'e': '#0c0a16', 'g': '#5b6478', 'h': '#8b96ac', 'y': '#ffd24a', 'w': '#fffbe0'}, '''
....eeeee....
...eghggge...
..eghgggge...
..egggggge...
.eegggggggee.
.egggggggggge
.eyywwwwwyye.
..eyywwwyye..
...eeeeeee...
''')

    def scene(w, h, name, ny, beams, ar, team, foes):
        p = Pic(None, w, h)
        for b in beams:
            beam(p, *b, NIGHT['beam'])
        for x0, y0, x1, y1, w0, w1 in beams:
            beam(p, x0, y0, x1, y1, w0 // 2, w1 // 2, NIGHT['bright'])
        at = arena(p, *ar)
        paste(p, name, (w - name.w) // 2, ny)
        tw, th = ar[4], ar[5]
        put = [(at(i, j), n, True) for n, i, j in team] + [(at(i, j), n, False) for n, i, j in foes]
        for (x, y), n, mine in sorted(put, key=lambda q: q[0][1]):
            q = fighter(n, mine, not mine)
            fy = y + th // 2 + 2
            ellipse(p, x - .5, fy, 9, 2.6, '#33246a')
            paste(p, q, x - q.w // 2, fy - q.h + 2)
            if not mine:
                ex, ey = EYES[n]
                p.rect(x - q.w // 2 + ex, fy - q.h + 2 + ey, 2, 2, '#ff5a7a')
        return p
    wide = scene(300, 118, circuit_name(['SHADOW CIRCUIT'], 18, 27, 5, 3, 4, 8), 2,
                 [(49, 5, 105, 92, 6, 70), (251, 5, 195, 92, 6, 70)], (150, 44, 6, 6, 38, 11, 7),
                 [('blaziken', 0, 4), ('lucario', 1, 3), ('charizard', 2, 5), ('pikachu', 4, 5)],
                 [('tyranitar', 4, 0), ('houndoom', 3, 1), ('garchomp', 5, 2), ('gengar', 5, 4)])
    tall = scene(120, 112, circuit_name(['SHADOW', 'CIRCUIT'], 14, 18, 4, 2, 3), 0,
                 [(22, 20, 42, 92, 10, 50), (98, 20, 78, 92, 10, 50)], (60, 62, 4, 4, 28, 10, 6),
                 [('charizard', 0, 3), ('pikachu', 2, 3)], [('garchomp', 3, 0), ('gengar', 3, 2)])
    return {'ground': g, 'top': top, 'wide': wide, 'tall': tall}


# ---------------------------------------------------------------- Bubblebop

GREEN = {'base': '#3b8265', 'dark': '#36795d', 'light': '#40896c', 'shade': '#235440'}
ORBS = {'h': ('#ec3d58', '#ffb8c2', '#a81f3c', '#5c0a1c'), 'd': ('#f5841f', '#ffd9a3', '#b9560c', '#6a2a02'),
        's': ('#4a5be0', '#bcc6ff', '#2f3aa6', '#14175a'), 'c': ('#19b06c', '#a6f2c9', '#0e7a49', '#043a24')}
SUIT = {'h': '.ww.ww.\nwwwwwww\nwwwwwww\n.wwwww.\n..www..\n...w...', 'd': '...w...\n..www..\n.wwwww.\nwwwwwww\n.wwwww.\n..www..\n...w...',
        's': '...w...\n..www..\n.wwwww.\nwwwwwww\nww.w.ww\n...w...\n..www..', 'c': '..www..\n..www..\nww.w.ww\nwwwwwww\nww.w.ww\n...w...\n..www..'}
SUIT_S = {'h': 'w.w.w\nwwwww\nwwwww\n.www.\n..w..'.replace('w.w.w', 'ww.ww'), 'd': '..w..\n.www.\nwwwww\n.www.\n..w..', 's': '..w..\n.www.\nwwwww\nw.w.w\n.www.', 'c': '.www.\n.www.\nwwwww\nw.w.w\n.www.'}


def orb(d, suit, lit=False):
    """A bubble, as round and glossy as in play: its suit's colour, light along the top left, a soft one low on the right."""
    b, l, k, e = ORBS[suit]
    p = Pic(None, d, d)
    c, r = (d - 1) / 2, d / 2
    for y in range(d):
        for x in range(d):
            a = math.hypot(x - c, y - c)
            if a > r - .05:
                continue
            t = b
            if math.hypot(x - c + r * .22, y - c + r * .26) > r * .94:
                t = k
            if ((x - c + r * .3) / (r * .46)) ** 2 + ((y - c + r * .62) / (r * .2)) ** 2 < 1:
                t = l
            if ((x - c + r * .36) / (r * .22)) ** 2 + ((y - c + r * .66) / (r * .1)) ** 2 < 1:
                t = '#ffffff'
            if a > r - 1.15:
                t = '#ffffff' if lit else e
            p.p[y][x] = t
    return p


def bubble_name(rows, d, gap, lw, lh, s, lift):
    out = Pic(None, max(len(q) for q in rows) * (d + gap) + 8, len(rows) * (d + gap) + 14)
    k = 0
    for j, row in enumerate(rows):
        x = (out.w - 4 - len(row) * (d + gap)) // 2
        for ch in row:
            suit = 'hdcshdcsh'[k]
            q = orb(d, suit)
            a = (d - lw) // 2
            t = glyph(ch, lw, lh, s)
            paste(q, t, a + 1, (d - lh) // 2 + 2, ORBS[suit][3])
            paste(q, t, a, (d - lh) // 2 + 1, '#ffffff')
            y = j * (d + gap) + lift[k % len(lift)]
            paste(out, q, x + 2, y + 3, GREEN['shade'])
            paste(out, q, x, y)
            x += d + gap
            k += 1
    return trim(out)


def card_orb(d, rank, suit, lit):
    q = orb(d, suit, lit)
    dark = ORBS[suit][3]
    big = d >= 24
    r = Pic(None, 7, 5)
    if rank == '10':
        r = small('10', '#ffffff')
    else:
        r = small(rank, '#ffffff')
    s = Pic(None, 7, 7) if big else Pic(None, 5, 5)
    s.stamp(0, 0, {'w': '#ffffff'}, (SUIT if big else SUIT_S)[suit])
    if big and rank != '10':
        r = grown(r, 2)
    w = r.w + 2 + s.w if big else max(r.w, s.w)
    if big:
        x, y = (d - w) // 2, d // 2
        for dx, dy, c in ((1, 1, dark), (0, 0, None)):
            paste(q, r, x + dx, y - r.h // 2 + 2 + dy, c)
            paste(q, s, x + r.w + 2 + dx, y - s.h // 2 + 2 + dy, c)
    else:
        for dx, dy, c in ((1, 1, dark), (0, 0, None)):
            paste(q, r, (d - r.w) // 2 + dx, d // 2 - 4 + dy, c)
            paste(q, s, (d - s.w) // 2 + dx, d // 2 + 2 + dy, c)
    return q


def field(p, x0, y0, cell, d, rows, path):
    """Rows of bubbles, 'rank suit' each ('.' a gap), and the path drawn through some of them."""
    mid = lambda c: (x0 + c[0] * cell + d // 2, y0 + c[1] * cell + d // 2)
    for j, row in enumerate(rows):
        for i, t in enumerate(row.split()):
            if t != '.':
                q = card_orb(d, t[:-1], t[-1], (i, j) in path)
                paste(p, q, x0 + i * cell + 1, y0 + j * cell + 3, GREEN['shade'])
    ways = list(zip(path, path[1:]))
    for c, w in ((ORBS['h'][3], 3), ('#ffffff', 2)):
        for a, b in ways:
            (ax, ay), (bx, by) = mid(a), mid(b)
            n = max(abs(bx - ax), abs(by - ay))
            for k in range(n + 1):
                x, y = round(ax + (bx - ax) * k / n), round(ay + (by - ay) * k / n)
                p.rect(x - w + 1, y - w + 1, 2 * w - 1, 2 * w - 1, c)
    for j, row in enumerate(rows):
        for i, t in enumerate(row.split()):
            if t != '.':
                paste(p, card_orb(d, t[:-1], t[-1], (i, j) in path), x0 + i * cell, y0 + j * cell)


@game
def bubblebop():
    """The name in bubbles; under it a board of them, a straight joined by its path."""
    g = Pic(GREEN['base'], 128, 128)
    for y in range(128):                                      # the slow paint of the table, very quiet; it meets itself at the edges
        for x in range(128):
            u, v = x * math.tau / 128, y * math.tau / 128
            t = math.sin(u + 1.5 * math.sin(v + .6)) + math.sin(v + 1.5 * math.sin(u + 1.9))
            if t > .95:
                g.p[y][x] = GREEN['light']
            elif t < -.95:
                g.p[y][x] = GREEN['dark']

    wide = Pic(None, 300, 118)
    n = bubble_name(['BUBBLEBOP'], 32, 1, 14, 17, 4, (0, 2, 1, 3))
    field(wide, 38, 41, 25, 24, ['Ah 3s 4d Kc 2s 6h Qd 7c Js', '3c 5d 6s 7h Jc Ah 4c Kh 2d', 'Qs Kh 2c 8s 9d 3h 5s Ac 6d'], ((1, 1), (2, 1), (3, 1), (3, 2), (4, 2)))
    paste(wide, n, 150 - n.w // 2, 0)
    tall = Pic(None, 120, 112)
    n = bubble_name(['BUBBLE', 'BOP'], 19, 0, 9, 11, 3, (0, 1))
    field(tall, 8, 47, 21, 20, ['5d 6s 7h Kc 2s', '3c Jd 8s 9d Ah', 'Qh 4s 2c Kd 6c'], ((0, 0), (1, 0), (2, 0), (2, 1), (3, 1)))
    paste(tall, n, 60 - n.w // 2, 0)
    return {'ground': g, 'wide': wide, 'tall': tall}


# ---------------------------------------------------------------- building and looking

def look(path, names):
    shots = []
    for n in names:
        L = GAMES[n]()
        for k in ('wide', 'tall'):
            q = L[k]
            p = Pic(None, q.w + 20, q.h + 34)
            for y in range(p.h):
                for x in range(p.w):
                    p.p[y][x] = L['ground'].p[y % L['ground'].h][x % L['ground'].w]
            if 'top' in L:
                for x in range(0, p.w, L['top'].w):
                    paste(p, L['top'], x, 0)
            paste(p, q, 10, 24 if 'top' in L else 10)
            im = p.image().convert('RGB')
            shots.append(im.resize((im.width * 3, im.height * 3), Image.NEAREST))
            shots.append(im.convert('L').convert('RGB'))
    W = max(s.width for s in shots)
    o = Image.new('RGB', (W, sum(s.height + 8 for s in shots)), 'white')
    y = 0
    for s in shots:
        o.paste(s, (0, y))
        y += s.height + 8
    o.save(path)


if __name__ == '__main__':
    args = sys.argv[1:]
    out = None
    if '--look' in args:
        i = args.index('--look')
        out = args[i + 1]
        del args[i:i + 2]
    names = args or list(GAMES)
    for n in names:
        d = os.path.join(ROOT, n, 'title')
        os.makedirs(d, exist_ok=True)
        for k, q in GAMES[n]().items():
            im = q.image()
            im.save(os.path.join(d, k + '.png'), optimize=True)
            print('%-14s %-7s %3d x %-3d %d colours' % (n, k, im.width, im.height, len(im.getcolors(9999))))
    if out:
        look(out, names)
