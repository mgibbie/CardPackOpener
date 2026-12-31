"""What spans a valley: a railway viaduct of brown stone to walk under, the legs of the great road bridge and its deck, the shade it throws,
rapids, and the iron pipes on a town wall."""
from build import Layer
from canvas import Canvas
from galar import LEAF, letter, ROCK, WATER, turf
from galar_brick import BRICK, face as wall_face
from galar_fit import fitted
from grounds import N, S

BROWN, GREY = 'abcdef', 'wstuvv'


def ashlar(x, y, ramp, wide=16, high=8):
    """dressed blocks, two courses in all"""
    row, q = divmod(y, high)
    k = (x + row % 2 * (wide // 2)) % wide
    if q == high - 1 or k == wide - 1:
        return ramp[4]
    if q == 0 or k == 0:
        return ramp[1]
    return ramp[2] if (row * 5 + (x + row % 2 * (wide // 2)) // wide * 3) % 4 != 1 else ramp[3]


def pillar(c, x0, x1, y0, y1, ramp, wide=16):
    """a square pillar, its left edge in the light, its right in the shade"""
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            t = (x - x0) / (x1 - x0)
            k = ashlar(x, y, ramp, wide)
            if t < .1:
                k = ramp[0] if k != ramp[4] else ramp[2]
            elif t > .74:
                k = ramp[5] if k == ramp[4] or t > .93 else ramp[4]
            c.dot(x, y, 'K' if x in (x0, x1) else k)


def band(c, x0, x1, y0, y1, ramp):
    c.box(x0, y0, x1, y1, 'K', ramp[1]).h_line(x0 + 1, x1 - 1, y0 + 1, ramp[0]).h_line(x0 + 1, x1 - 1, y1 - 1, ramp[3]).v_line(x1 - 1, y0 + 2, y1 - 1, ramp[3])


def viaduct():
    """Eight wide and eight high, one bay after the other: rails behind a parapet, a wide arch, a pillar two tiles thick at the left."""
    c, m = Canvas(128, 128, ROCK), 127
    for y in range(26, 74):                                                  # the wall over the arch
        for x in range(128):
            ax, bx = (x - 79.5) / 48.2, (y - 74) / 36
            q = (ax * ax + bx * bx) ** .5
            if q < 1:
                continue
            ring = (ax * 48.2 / 55) ** 2 + (bx * 36 / 43) ** 2 < 1
            if q < 1.03:
                c.dot(x, y, 'K')
            elif ring:
                turn = int(ax * 11 + 20) if abs(ax) < .8 else y // 5
                c.dot(x, y, 'a' if turn % 2 else 'b')
            else:
                c.dot(x, y, ashlar(x, y, BROWN))
    pillar(c, 0, 31, 74, m, BROWN)
    band(c, 0, 31, 70, 77, BROWN), band(c, 0, 31, m - 10, m, BROWN)
    for y in range(26):                                                      # the line and the parapet
        for x in range(128):
            rail = {4: 's', 5: 'v', 12: 's', 13: 'v'}.get(y)
            c.dot(x, y, 'K' if y in (0, 16, 25) else 'c' if y == 1 else rail or ('e' if x % 8 < 5 else 'f') if y < 16 else 'a' if y < 19 else 'b' if y < 22 else 'd')
            if 16 < y < 25 and x % 16 == 15:
                c.dot(x, y, 'd')
    c.h_line(0, m, 26, 'f').h_line(0, m, 27, 'e')
    return c


def viaducts(s, water=True):
    under = {(x, y) for x in range(8) for y in range(8) if x > 1 or y < 3}
    layers = [(viaduct(), 'rock')]
    fitted(s, 'viaduct', layers, lambda x, y: 'lawn', over=under, note='bays side by side; one walks under them')
    end = Canvas(32, 128, ROCK)
    end.px[:] = viaduct().px[:, :32]
    fitted(s, 'viaduct end', [(end, 'rock')], lambda x, y: 'lawn', over={(x, y) for x in (0, 1) for y in range(3)}, note='the last pillar, after the last bay')
    if water:
        fitted(s, 'viaduct over water', layers, lambda x, y: 'water', over=under, behaviour={q: 0x10 for q in under}, note='the river is ten wide here: from this pillar to the next one')


def leg():
    """a leg of the road bridge, four wide and ten high: a tower of grey stone in three steps, an arch through its middle, its foot in the grass"""
    c, m = Canvas(64, 160, ROCK), 159
    for x in range(64):                                                      # its shade, to the right
        for y in range(m - 9, m + 1):
            if ((x - 34) / 30) ** 2 + ((y - m + 5) / 5) ** 2 <= 1:
                c.px[y, x] = 6
    pillar(c, 8, 55, 0, 60, GREY), pillar(c, 6, 57, 60, 112, GREY), pillar(c, 3, 60, 112, m - 3, GREY)
    for y in range(20, 104):                                                 # a tall blind arch
        for x in range(20, 44):
            d = ((x - 31.5) ** 2 + (y - 32) ** 2) ** .5 if y < 32 else abs(x - 31.5)
            if d < 12:
                c.dot(x, y, 'K' if d > 11 else 'w' if d > 9 and x < 32 else 's' if d > 9 else 'K' if y < 40 or x < 25 else 'v' if (y % 8 != 7) else 'K')
    band(c, 5, 58, 56, 64, GREY), band(c, 2, 61, 106, 115, GREY), band(c, 1, 62, m - 14, m - 2, GREY)
    band(c, 5, 58, 0, 8, GREY)
    return c


def deck():
    """the road high above, four wide and three high, piece after piece: the far parapet, a strip of road, the near parapet and its shade"""
    c = Canvas(64, 48, ROCK)
    for y in range(48):
        for x in range(64):
            k = x % 32
            c.dot(x, y, 'K' if y in (0, 7, 23, 34, 47) else 's' if y < 3 else 't' if y < 7 else ('u' if (x * 3 + y * 5) % 17 == 0 else 't') if y < 23 else 'w' if y < 26 else 's' if y < 31 else 'u' if y < 34
                  else ('u' if y < 37 else 'v') if k > 7 or y > 42 else 's' if k < 6 else 'v')
            if 23 < y < 34 and k == 31:
                c.dot(x, y, 'u')
    for x in (0, 32):                                                        # a block that carries the road
        c.box(x, 35, x + 7, 42, 'K', 's').h_line(x + 1, x + 6, 36, 'w').v_line(x + 6, 36, 41, 'u')
    return c


def road_bridge(s):
    s.thing('leg of the bridge', [Layer(leg(), 'rock')], 6, on=True, note='every eight or ten tiles; the deck lies on its top')
    s.thing('deck of the bridge', [Layer(deck(), 'rock')], 3, on=True, note='piece after piece, four wide, its last row right above a leg; one walks under it')


def dusk(x, y, near):
    """lawn in the shade of something high"""
    wave = (0, 1, 1, 2, 2, 3, 2, 1, 0, 0, 1, 2, 3, 2, 1, 1)
    if not near & N and y < 1 + wave[x] or not near & S and y > 14 - wave[x]:
        return None
    v = int(turf().px[y, x])
    return 'E' if v == LEAF['G'] else 'G'


def shades(s, c='z'):
    s.letters[c] = letter(s, 'lawn in the shade of a bridge', 'leaf', LEAF, dusk, ground='lawn')


def rapids():
    """white water over stones, four wide and two high, one after the other in both ways"""
    c = Canvas(64, 32, WATER)
    for x, y, r in ((9, 8, 5), (27, 18, 6), (45, 6, 4), (53, 22, 6)):
        for yy in range(-r, r + 1):
            for xx in range(-r, r + 1):
                d = (xx * xx + (yy * 1.25) ** 2) ** .5
                if d <= r:
                    c.dot(x + xx, y + yy, 'K' if d > r - 1 else 'e' if xx + yy < -r * .4 else 'f' if xx + yy < r * .5 else 'F')
        for xx in range(-r - 2, r + 3):
            top = y + int(r * .5) + (xx * 3 % 2)
            c.dot(x + xx, top, 'w').dot(x + xx, top + 1, 'w').dot(x + xx, top + 2, '*' if xx % 3 else 'w')
        for k in range(3):
            c.v_line(x - r + k * r, y + r - 1, y + r + 5 - k % 2 * 2, 'w' if k % 2 else '*')
    for x, y, n in ((2, 24, 7), (17, 4, 6), (36, 10, 6), (36, 28, 8), (16, 29, 7), (55, 11, 6), (2, 17, 4)):
        c.h_line(x, x + n, y, 'w').h_line(x + 1, x + n + 1, y + 1, '*')
    return c


def pipe_colour(t):
    return 'K' if t < .04 or t > .96 else 'q' if t < .16 else 'p' if t < .32 else 'q' if t < .56 else 'r' if t < .82 else 's'


def bricked(w, h, foot=True):
    """a piece of the town wall to hang things on"""
    c = Canvas(w, h, BRICK)
    for y in range(h):
        for x in range(w):
            c.dot(x, y, wall_face(x % 16, y % 16, 255 if y < h - 16 or not foot else 255 & ~S))
    return c


def pipework(high=8):
    """Eight wide: a pipe as thick as a man comes along the wall, bends and goes down into the ground; a thinner one leaves it, with a red wheel"""
    c, h = bricked(128, 16 * high), 16 * high
    def across(x0, x1, y, r):
        for x in range(x0, x1 + 1):
            for k in range(2 * r):
                c.dot(x, y - r + k, pipe_colour(k / (2 * r - 1)))
    def down(x, y0, y1, r):
        for y in range(y0, y1 + 1):
            for k in range(2 * r):
                c.dot(x - r + k, y, pipe_colour(k / (2 * r - 1)))
    def bend(cx, cy, r, R):
        """from the left to down: centre of the turn at (cx, cy)"""
        for y in range(cy - R - r, cy + 1):
            for x in range(cx, cx + R + r + 1):
                d = ((x - cx) ** 2 + (y - cy) ** 2) ** .5
                t = (R + r - d) / (2 * r)
                if 0 <= t <= 1:
                    a = (x - cx) / max(d, 1)                                 # how far round: light from above becomes light from the left
                    c.dot(x, y, pipe_colour(t if a < .7 else 1 - t))
    def collar_v(x, y, r):
        c.box(x, y - r - 2, x + 6, y + r + 1, 'K', 'q').h_line(x + 1, x + 5, y - r - 1, 'p').rect(x + 1, y + r - 4, x + 5, y + r, 's').v_line(x + 5, y - r, y + r, 'r')
        for k in range(-r + 2, r, 7):
            c.dot(x + 3, y + k, 's')
    def collar_h(x, y, r):
        c.box(x - r - 2, y, x + r + 1, y + 6, 'K', 'q').v_line(x - r - 1, y + 1, y + 5, 'p').rect(x + r - 4, y + 1, x + r, y + 5, 's').h_line(x - r, x + r, y + 5, 'r')
        for k in range(-r + 2, r, 7):
            c.dot(x + k, y + 3, 's')
    down(38, 40, h - 3, 7), collar_h(38, 62, 7), collar_h(38, h - 8, 7)
    across(0, 71, 32, 13), bend(72, 52, 13, 20), down(92, 52, h - 3, 13)
    collar_v(9, 32, 13), collar_v(65, 32, 13), collar_h(92, 53, 13), collar_h(92, 86, 13), collar_h(92, h - 8, 13)
    c.box(30, 42, 46, 48, 'K', 'q').h_line(31, 45, 43, 'p')
    for y in range(-8, 9):                                                   # the wheel
        for x in range(-8, 9):
            d = (x * x + y * y) ** .5
            if 5 <= d <= 8.2 or d < 2.4 or d < 6 and (x in (0, -1) or y in (0, -1)):
                c.dot(38 + x, 80 + y, 'K' if d > 7.3 or 5 <= d < 5.6 else '1' if x + y < 0 else '2')
    for x, y in ((22, 24), (23, 24), (52, 40), (85, 70), (86, 71), (99, 100)):
        c.dot(x, y, 's')
    return c


def pipe_run():
    """the thick pipe along a wall, two wide and two high, one after the other"""
    c = bricked(32, 32, False)
    for x in range(32):
        for k in range(26):
            c.dot(x, 3 + k, pipe_colour(k / 25))
    c.h_line(0, 31, 30, '5').h_line(0, 31, 29, 'K')
    c.box(12, 1, 18, 30, 'K', 'q').h_line(13, 17, 2, 'p').rect(13, 24, 17, 29, 's').v_line(17, 3, 28, 'r')
    for y in (7, 14, 21):
        c.dot(15, y, 's')
    return c


def pipes(s, high=8):
    for name, c, n in (('pipework', pipework(high), high), ('pipe along the wall', pipe_run(), 2)):
        s.thing(name, [Layer(c, 'brick')], 1 if n > 2 else 0, on='M')
