"""The title screens of the run games: Loaded, Inkwell, Marblefall, Shadow Circuit, Bubblebop. Drawn by us in the house style
(.claude/skills/pixel-art/SKILL.md and scenery.md).

  python tools/title_screens.py                 build every picture into <game>/title/
  python tools/title_screens.py loaded          one game's
  python tools/title_screens.py --look out.png loaded     its pictures on its own ground, three times as large, and in grey

A title screen is layers, so it fits any window without stretching (site/solorun.css, `.sr-titled`):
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
