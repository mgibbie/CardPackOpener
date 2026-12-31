"""Steam and fog, all from one hand: heaped puffs without an outline, bright where the light falls, the second ink in their hollows; where they thin out every
second point shows the ground, for the game has no half-clear inks"""
import math

from canvas import Canvas


def heap(c, puffs, inks, thin=lambda x, y: False):
    """lays `puffs` (x, y, wide, tall), the far ones first, each lit from the upper left; `thin(x, y)` says where only every second point is laid"""
    light, dark = inks[0], inks[1]
    for px, py, rx, ry in puffs:
        for y in range(int(py - ry), int(py + ry) + 2):
            for x in range(int(px - rx), int(px + rx) + 2):
                u, v = (x + .5 - px) / rx, (y + .5 - py) / ry
                if u * u + v * v < 1 and 0 <= x < c.w and 0 <= y < c.h and not (thin(x, y) and (x + y) % 2):
                    a, b = u + .3, v + .34
                    c.dot(x, y, light if a * a + b * b < .86 else dark)
    return c


STEAM = {0: ((.40, .93, .24, .07), (.62, .90, .20, .07), (.52, .79, .17, .12), (.40, .68, .19, .14), (.55, .55, .22, .16), (.42, .42, .17, .13), (.60, .30, .13, .10), (.70, .16, .08, .06), (.52, .07, .05, .04)),
         1: ((.36, .93, .22, .07), (.60, .92, .24, .07), (.46, .80, .18, .12), (.60, .67, .20, .15), (.44, .56, .19, .14), (.60, .43, .15, .12), (.46, .32, .10, .08), (.36, .20, .06, .05))}


def wisp(w, h, bank, inks, seed=0, columns=1):
    """steam that rises, w x h points: puffs that swell, lean with the air and part at the top; at its foot it spreads thin over the water"""
    c = Canvas(w, h, bank)
    for k in range(columns):
        wide, tall = w / columns, h if (k + seed) % 2 == 0 else h * .72
        puffs = [(wide * (k + x), h - tall * (1 - y), max(1.3, wide * rx), max(1.2, tall * ry)) for x, y, rx, ry in STEAM[(seed + k) % 2]]
        heap(c, puffs, inks, lambda x, y: y > h - tall * .12 or y < h - tall * .74)
    return c


def bank_of_fog(w, h, bank, inks, seed=0):
    """fog that lies on the ground, w x h points: a long low heap, level below, with loose streaks under it that fray out to both sides"""
    c = Canvas(w, h, bank)
    foot, n = round(h * .56), max(4, w // 8)
    puffs = []
    for i in range(n):
        q = (i + .5) / n
        ry = foot * (.34 + .5 * math.sin(math.pi * q) * (.78 + .22 * math.cos(i * 2.6 + seed)))
        puffs.append((w * (.06 + .88 * q), foot - ry * .35, w / n * .95, ry * .72))
    heap(c, puffs[::2] + puffs[1::2], inks, lambda x, y: min(x, w - 1 - x) < w * .1)
    for y in range(foot, h):
        for x in range(w):
            c.dot(x, y, 0)
    for y, x0, x1, ink in ((0, .02, .97, 1), (1, .0, .9, 1), (2, .1, .99, -1), (4, .04, .62, 1), (5, .12, .5, -1), (6, .46, .96, 1), (7, .5, .82, -1), (10, .16, .56, 1), (11, .2, .44, -1)):
        if foot + y < h:
            for x in range(round(w * x0), round(w * x1)):
                if min(x - w * x0, w * x1 - x) > w * .07 or (x + y) % 2:
                    c.dot(x if not seed else w - 1 - x, foot + y, inks[ink])
    return c
