"""Heavy rounded things from a few masses: each mass is an egg (or, with a higher power, a block with worn edges), turned as one likes; the light
comes from the upper left, whatever lies behind another mass gets a dark seam, all of it one outline."""
import math

from canvas import Canvas
from hisui import ROCK

LIGHT = (-.52, -.66, .54)
STEPS = (.80, .52, .22, -.08)                                           # how much light a step of the ramp wants; one step darker below each


class Egg:
    def __init__(self, x, y, rx, ry, z=0, turn=0, power=2., ramp=None, line=None, deep=1.):
        self.x, self.y, self.rx, self.ry, self.z, self.turn, self.power, self.ramp, self.line, self.deep = x, y, rx, ry, z, math.radians(turn), power, ramp, line, deep


def mass(w, h, eggs, ramp='stuvv', letters=ROCK, line='K', turn=0, mid=None, seam=None, steps=STEPS, c=None):
    """`ramp` from light to dark, one letter more than `steps`; `turn`: the whole thing turned (degrees, clockwise) round `mid`; `seam`: the ink where one
    mass lies before another, else the line's"""
    c = c or Canvas(w, h, letters)
    a, (mx, my) = math.radians(turn), mid or (w / 2, h / 2)
    ca, sa = math.cos(a), math.sin(a)
    who = [[None] * w for _ in range(h)]
    for y in range(h):
        for x in range(w):
            dx, dy = x + .5 - mx, y + .5 - my                          # back into the upright drawing
            px, py = mx + dx * ca + dy * sa, my - dx * sa + dy * ca
            best = None
            for i, e in enumerate(eggs):
                cb, sb = math.cos(e.turn), math.sin(e.turn)
                qx, qy = px - e.x, py - e.y
                u, v = (qx * cb + qy * sb) / e.rx, (-qx * sb + qy * cb) / e.ry
                d = abs(u) ** e.power + abs(v) ** e.power
                if d > 1:
                    continue
                top = math.sqrt(max(0, 1 - d))
                z = e.z + top * min(e.rx, e.ry) * e.deep
                if best is None or z > best[0]:
                    nu = math.copysign(abs(u) ** (e.power - 1), u) * min(e.rx, e.ry) / e.rx
                    nv = math.copysign(abs(v) ** (e.power - 1), v) * min(e.rx, e.ry) / e.ry
                    nx, ny = nu * cb - nv * sb, nu * sb + nv * cb
                    nx, ny = nx * ca - ny * sa, nx * sa + ny * ca       # and forward into the picture, where the light is
                    n = math.sqrt(nx * nx + ny * ny + top * top + .02)
                    best = z, i, (nx * LIGHT[0] + ny * LIGHT[1] + (top + .14) * LIGHT[2]) / n
            who[y][x] = best
    for y in range(h):
        for x in range(w):
            b = who[y][x]
            if not b:
                continue
            e = eggs[b[1]]
            r = e.ramp or ramp
            k = sum(b[2] < s for s in steps)
            ink = r[min(k, len(r) - 1)]
            for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                o = who[y + j][x + i] if 0 <= x + i < w and 0 <= y + j < h else None
                if o is None:
                    ink = e.line or line
                    break
                if o[1] != b[1] and o[0] > b[0] + .6:
                    ink = seam or e.line or line
            c.dot(x, y, ink)
    return c


def grain(c, spots, ink, on):
    """small marks, each (x, y, long, way): way 0 along, 1 down, 2 slanting; only where one of the inks `on` is"""
    good = {c.n(i) for i in on}
    for x, y, long, way in spots:
        for k in range(long):
            p, q = x + (k if way != 1 else 0), y + (k if way == 1 else k // 2 if way == 2 else 0)
            if 0 <= p < c.w and 0 <= q < c.h and int(c.px[q, p]) in good:
                c.dot(p, q, ink)
    return c


def moss(c, spots, on='stuv', inks='mM'):
    """cushions of moss, (x, y, half their width)"""
    good = {c.n(i) for i in on}
    for x, y, r in spots:
        for q in range(-2, 3):
            for p in range(-r, r + 1):
                if (p / r) ** 2 + (q / 2.2) ** 2 <= 1 and 0 <= x + p < c.w and 0 <= y + q < c.h and int(c.px[y + q, x + p]) in good:
                    c.dot(x + p, y + q, inks[0] if q < 1 and p < r * .6 else inks[1])
    return c
