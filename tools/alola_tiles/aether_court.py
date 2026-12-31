"""AlolaAetherCourt: the court of AETHER PARADISE under the open sky: white paving, a pool of light, the president's house at its end; the lawns at the back,
cut in curves, a rail of glass and the sea. `court` lays all of it in the palettes it is given: castle_court is the same place in red light.
"""
import math

from alola import recolour, SEA
from build import FIRST, Layer, Set
from canvas import Canvas
from grounds import depth, fence, letter, paved
from gymkit import ellipse, even
from plants import hibiscus, palm
from street import hedge
from temples import A, SKY
from worlds import RIFT

GRASS = '182952 b4ff83 83c562 398b31 395200 de9473 6a5a5a a4625a 413931 ffc594 de6a62 cd4152 a4d5c5 73c5a4 41b483 18a46a'.split()[1:]
PALACE = '3c4668 e4f2fc b4d4f0 84a8d4 54749c ffffff f0f2f6 d0d6e4 a0acc4 b8f0fc 58b0e8 fce498 d0a040 ffffff 3c7cc0'.split()


def slab(x, y):
    """great white plates, a soft shine across each"""
    if x == 15 or y == 15:
        return 'b' if (x + y) % 15 else 'c'
    return '*' if x == 0 or y == 0 or (x + y) in (8, 9, 12) else 'a'


def shine(x, y):
    return 'c' if x == 15 or y == 15 else '*' if x == 0 or y == 0 or (x + y) in (12, 13, 16) else 'a'


def dark_plate(x, y, near):
    """a field of blue-grey plates in the white ones, two to a tile, a thin line of light round it"""
    d, side = depth(x, y, near)
    if d < 3:
        return 'dGc'[d]
    line = y % 8 == 7 or (x + 4 * (y // 8 % 2)) % 8 == 7
    return 'd' if line else 'a' if (x + y) % 16 == 5 and y % 8 < 5 else 'b' if y % 8 == 0 else 'c'


def floor_light():
    """a round glass set into the floor, lit from below"""
    c = Canvas(16, 16, A)
    ellipse(c, 7.5, 7.5, 5.6, 5.6, lambda dx, dy, d: 'd' if d > .86 else 'g' if d < .5 else 'G')
    return c.dot(6, 6, '*').dot(7, 6, '*').dot(6, 7, '*')


def avenue(x, y, near):
    """the way from the gate to the house: brighter plates between two lines of blue light"""
    d, side = depth(x, y, near)
    return 'cdgGc'[d] if d < 5 else shine(x, y)


def bed(x, y, near):
    """a lawn cut in curves: where two sides are open its corner is a quarter of a circle, sixteen across"""
    n, e, s, w = (not near & b for b in (1, 2, 4, 8))
    if n and w or n and e or s and w or s and e:
        d = 15.5 - math.hypot(x - (15.5 if w else -.5), y - (15.5 if n else -.5))
        if (n and s) or (e and w):
            return None
    else:
        d = min([y] * n + [15 - y] * s + [x] * w + [15 - x] * e + [99])
        for bit, a, b in ((16, 15, 0), (32, 15, 15), (64, 0, 15), (128, 0, 0)):
            if near & 15 == 15 and not near & bit:          # an inner corner
                d = min(d, max(abs(x - a), abs(y - b)))
    d = math.floor(d)
    lower = s and y > 7
    if d < 0:
        return slab(x, y)
    return 'd' if d == 0 else ('a' if not lower else 'b') if d == 1 else '*' if d == 2 else ('d' if not lower else 'c') if d == 3 else 'K' if d == 4 and not lower else None


def terrace(x, y, near):
    """the wall of a white terrace: a coping, pale blocks, a line of blue light"""
    if not near & 8 and x == 0 or not near & 2 and x == 15:
        return 'K'
    if not near & 1 and y < 7:
        return 'K' if y in (0, 5) else '*' if y < 3 else 'a' if y == 3 else 'b' if y == 4 else 'd'
    if not near & 4 and y > 10:
        return 'K' if y in (11, 15) else 'g' if y == 12 else 'G' if y == 13 else 'e'
    return 'c' if y % 8 == 7 or (x + 8 * (y // 8 % 2)) % 16 == 15 else 'a' if y % 8 == 0 else 'b'


def outer_wall(x, y, near):
    """the side of the great white raft, down to the sea"""
    if not near & 8 and x == 0 or not near & 2 and x == 15:
        return 'K'
    if not near & 1 and y < 5:
        return 'K*ac'[y] if y < 4 else 'e'
    if not near & 1 and y < 12:                             # the beam all round, a slit of light in it
        return 'e' if y == 11 else 'c' if y == 5 else 'g' if y in (7, 8) and x not in (0, 1, 14, 15) else 'd'
    pillar = 3 < x < 12
    if not near & 4 and y > 8:                              # down to the water: foam round the pillars, the raft's shadow between them
        wave = (0, 1, 1, 2, 2, 1, 1, 0)[x % 8]
        if y > 11 + wave:
            return '*' if (pillar or x in (3, 12)) and y < 14 + wave else 'G' if (x + y * 3) % 7 < 2 else 'B'
    if pillar:
        return 'K' if x in (4, 11) else 'a' if x == 5 else 'c' if x < 8 else 'd' if x < 10 else 'e'
    return 'e' if y < 1 or (x + y) % 5 == 0 else 'K'


def glass_rail(near):
    c = Canvas(16, 16, A)
    n, e, s, w = (near & b for b in (1, 2, 4, 8))
    if e or w or not near:
        a, b = 0 if w else 5, 15 if e else 10
        c.rect(a, 3, b, 5, '*').h_line(a, b, 2, 'K').h_line(a, b, 5, 'c').h_line(a, b, 6, 'K').rect(a, 7, b, 13, 'g').h_line(a, b, 14, 'K')
        for x in range(a, b + 1):
            for y in range(7, 14):
                if (x + y) % 16 in (3, 4, 7):
                    c.dot(x, y, '*')
    if n or s:
        a, b = 0 if n else 3, 15 if s else 13
        c.rect(6, a, 9, b, '*').v_line(5, a, b, 'K').v_line(10, a, b, 'K').v_line(9, a, b, 'c').v_line(8, a, b, 'g')
    if near not in (5, 10):
        c.box(4, 1, 11, 15, 'K', 'a').rect(5, 2, 10, 4, '*').v_line(10, 5, 14, 'd').h_line(5, 10, 5, 'd')
    return c


def pool(shine='*'):
    """the pool of light: nine wide and seven high; a white rim round water that shines from below, brightest in the middle"""
    c = Canvas(144, 112, A)
    for d in range(9, -1, -1):
        ellipse(c, 71.5, 50 + d, 71, 49, 'K' if d == 9 else 'e' if d > 6 else 'G' if d in (4, 5) else 'g' if d == 6 else 'd' if d else 'K')
    ellipse(c, 71.5, 50, 70, 48, '*')
    ellipse(c, 71.5, 50, 66, 45, 'a')
    ellipse(c, 71.5, 50, 63, 42.6, 'c')
    ellipse(c, 71.5, 50, 61.5, 41.4, 'K')
    ellipse(c, 71.5, 51.5, 60.5, 39.4, 'e')

    def light(dx, dy, d):
        a = math.atan2(dy, dx)
        d += .018 * math.sin(a * 12)
        for r, v in ((.2, shine), (.3, 'g'), (.34, shine), (.5, 'g'), (.55, shine), (.72, 'G'), (.76, 'g'), (.92, 'G')):
            if d < r:
                return v
        return 'B'
    ellipse(c, 71.5, 53, 59.5, 37.4, light)
    for x, y, r in ((28, 40, 2), (40, 70, 3), (52, 34, 2), (20, 56, 2), (60, 78, 2), (44, 50, 2)):          # sparks
        for k in range(-r, r + 1):
            c.dot(x + k, y, shine).dot(x, y + k, shine)
    even(c)
    return c.outline('K')


def mark(c, cx, cy, r, a, b):
    """our own sign of the foundation: a ring that is open above, a drop in it"""
    c.fill(lambda x, y: r * .62 < math.hypot(x - cx, y - cy) <= r * .9 and not (abs(x - cx) < r * .26 and y < cy), a)
    c.fill(lambda x, y: math.hypot(x - cx, y - cy - r * .1) <= r * .36 or cy - r * .8 < y <= cy and abs(x - cx) < (y - cy + r * .8) * .38, b)


def tall_window(c, x, y, h, w=10):
    """a window with a round head, in a gold frame"""
    def inside(m):
        r = w / 2 - m
        cx = x + w / 2 - .5
        return lambda u, v: abs(u - cx) <= r and (v >= y + w / 2 or math.hypot(u - cx, v - y - w / 2) <= r + .3) and v <= y + h - m
    c.fill(inside(-1), 'K').fill(inside(0), 't').fill(inside(1), 'K').fill(inside(2), lambda u, v: 'g' if (u - x) + (v - y) % 14 < 9 else 'G')
    c.rect(x - 2, y + h + 1, x + w + 1, y + h + 2, 'w').h_line(x - 2, x + w + 1, y + h + 3, 'V')


def mansion():
    """the president's house, seventeen wide and eleven high: two wings, a middle under a dome of glass, a porch, broad steps"""
    c = Canvas(272, 176)
    # a wing
    c.box(0, 46, 100, 84, 'K', 'R').box(1, 47, 99, 83, 'r').box(3, 49, 97, 81, 'q').rect(4, 50, 96, 53, 'q')
    for x in range(20, 90, 16):
        c.v_line(x, 54, 80, 'q')
    c.rect(0, 84, 100, 91, 'w').h_line(0, 100, 84, 'K').h_line(0, 100, 88, 't').h_line(0, 100, 89, 'T').h_line(0, 100, 91, 'K')
    c.rect(3, 92, 100, 175, 'W').rect(4, 92, 6, 175, 'w').h_line(3, 100, 92, 'V').h_line(3, 100, 93, 'v').h_line(3, 100, 94, 'v')
    for x in range(11, 90, 16):
        tall_window(c, x, 98, 19)
        tall_window(c, x, 129, 21)
    c.rect(3, 123, 100, 125, '*').h_line(3, 100, 126, 'V')
    c.rect(1, 160, 100, 175, 'v').h_line(1, 100, 159, 'K').h_line(1, 100, 160, '*').h_line(1, 100, 161, 'w').h_line(1, 100, 175, 'K').h_line(1, 100, 174, 'V')
    c.v_line(3, 92, 158, 'K').v_line(1, 160, 175, 'K').v_line(0, 84, 91, 'K')
    # the middle: a dome of glass over a drum
    for y in range(4, 42):
        k = math.sqrt(max(.002, 1 - ((41 - y) / 36) ** 2)) * 46
        for x in range(80, 136):
            u = (x - 135.5) / k
            if u > -1:
                a = math.asin(max(-1, u)) / math.pi * 8
                line = abs(a - round(a)) * k * .36 < .9
                c.dot(x, y, 'K' if u < -1 + 1.3 / k else 't' if line or y in (17, 29) else 'g' if (a < -1.2 and a > -3.2) and y < 33 else 'G' if a > -3.4 else 'e')
    c.box(130, 0, 141, 7, 'K', 't').h_line(131, 140, 1, 'r')
    c.rect(80, 41, 135, 52, 'w').h_line(80, 135, 41, 'K').h_line(80, 135, 42, '*').h_line(80, 135, 47, 't').h_line(80, 135, 48, 'T').h_line(80, 135, 52, 'K').v_line(80, 41, 52, 'K')
    c.rect(84, 53, 135, 175, 'W').rect(85, 53, 87, 175, 'w').v_line(84, 53, 175, 'K').h_line(85, 135, 53, 'V').h_line(85, 135, 54, 'v').h_line(85, 135, 55, 'v')
    for x in (90, 107):
        tall_window(c, x, 60, 26)
    ellipse(c, 135.5, 72, 13.5, 13.5, 'K')
    ellipse(c, 135.5, 72, 12.5, 12.5, 't')
    ellipse(c, 135.5, 72, 10.5, 10.5, 'e')
    mark(c, 135.5, 72.5, 10, '*', 'g')
    # the porch
    c.rect(88, 95, 135, 107, 'w').box(88, 95, 184, 107, 'K').h_line(89, 135, 96, '*').h_line(89, 135, 97, '*').h_line(89, 135, 102, 't').h_line(89, 135, 103, 'T').h_line(89, 135, 106, 'v')
    c.rect(93, 108, 135, 143, 'V').rect(93, 108, 135, 110, 'Q')
    for x in (91, 109):
        c.box(x, 108, x + 9, 143, 'K', 'w').rect(x + 1, 108, x + 3, 143, '*').rect(x + 7, 108, x + 8, 143, 'v').box(x - 1, 108, x + 10, 111, 'K', 't').box(x - 1, 140, x + 10, 143, 'K', 'w')
    c.box(121, 113, 150, 143, 'K', 't').rect(122, 114, 135, 114, 'r').box(124, 116, 135, 143, 'K', 'G').rect(125, 117, 129, 143, 'g').v_line(134, 117, 143, 'K').v_line(135, 117, 143, 'K').v_line(132, 128, 133, '*')
    for k in range(8):                                      # eight steps
        y = 144 + 4 * k
        c.rect(94, y, 135, y + 3, 'w').h_line(94, 135, y, '*').h_line(94, 135, y + 2, 'v').h_line(94, 135, y + 3, 'V')
    c.box(85, 141, 95, 175, 'K', 'w').rect(86, 142, 94, 145, '*').h_line(86, 94, 146, 'V').v_line(93, 147, 174, 'v').v_line(94, 147, 174, 'v')
    c.px[:, 136:] = c.px[:, 135::-1]
    return c


def lamp(shine='*'):
    """a white post, a ring of light at its head"""
    c = Canvas(16, 48, A)
    ellipse(c, 7.5, 9, 7.6, 8, 'K')
    ellipse(c, 7.5, 9, 6.6, 7, lambda dx, dy, d: '*' if dx + dy < 2 else 'c')
    ellipse(c, 7.5, 9, 4.8, 5.2, lambda dx, dy, d: 'K' if d > .88 else 'g' if d > .5 else shine)
    c.box(6, 17, 9, 43, 'K', 'a').v_line(8, 18, 42, 'd').box(3, 42, 12, 47, 'K', 'b').h_line(4, 11, 43, '*').h_line(4, 11, 46, 'd')
    return c


def door():
    """a door in the wall W, three wide and three high"""
    c = Canvas(48, 48, A)
    c.box(2, 2, 45, 47, 'K', 'a').h_line(3, 44, 3, '*').v_line(3, 3, 46, '*').v_line(44, 4, 46, 'd').rect(9, 5, 38, 11, 'e').box(9, 5, 38, 11, 'K').rect(12, 7, 35, 9, 'G').h_line(12, 35, 7, 'g')
    c.box(8, 14, 39, 47, 'K', 'G').box(10, 16, 37, 47, 'K', 'G')
    c.fill(lambda x, y: 11 <= x <= 36 and 17 <= y <= 46, lambda x, y: '*' if (x + y) % 24 < 2 else 'g' if (x + y) % 24 < 10 else 'G').v_line(23, 16, 47, 'K').v_line(24, 16, 47, 'K')
    return c.v_line(21, 30, 36, '*').v_line(26, 30, 36, '*')


def window():
    """panes in the wall W, two wide and three high, side by side"""
    c = Canvas(32, 48, A)
    c.box(1, 8, 30, 38, 'K', 'a').box(3, 10, 28, 36, 'K')
    c.fill(lambda x, y: 4 <= x <= 27 and 11 <= y <= 35, lambda x, y: '*' if (x + y) % 32 < 2 else 'g' if (x + y) % 32 < 13 else 'G').v_line(15, 11, 35, 'K').v_line(16, 11, 35, 'K')
    return c.rect(0, 39, 31, 41, '*').h_line(0, 31, 42, 'K')


def gate():
    """the gate in the south rail, five wide and three high: two posts, arrows of light on the floor between them"""
    c = Canvas(80, 48, A)
    for x in (0, 64):
        c.box(x, 5, x + 15, 47, 'K', 'b').rect(x + 1, 6, x + 4, 46, '*').rect(x + 12, 6, x + 14, 46, 'd').box(x, 0, x + 15, 7, 'K', 'a').h_line(x + 1, x + 14, 1, '*').box(x + 4, 14, x + 11, 34, 'K', 'G').rect(x + 5, 15, x + 7, 33, 'g')
    for y in (18, 28, 38):
        for d in range(9):
            for q in (0, 1, 2):
                c.dot(39 - d, y + 8 - d + q - 4, 'G' if q == 2 else 'g').dot(40 + d, y + 8 - d + q - 4, 'G' if q == 2 else 'g')
    return c


def court(name, general, sea, grass, white, house, front, shine='*', brick=None):
    banks = {'sea': sea, **({'grass': grass} if grass else {}), 'white': white, 'house': house, 'rift': RIFT}
    s = Set('gTileset_Alola' + name, banks, general)
    a, green = s.letters, 'grass' if grass else 'g2'
    if grass:
        recolour(s, '.', {2: 'grass'})
        s.grounds['lawn'] = s.meta[a['.']['fill'][0] - 512][:4]
    recolour(s, 'w', {4: 'sea', 5: 'sea'})
    a['w'].pop('against', None)
    s.grounds['sea'] = s.meta[a['w']['fill'][0] - 512][:4]
    a['#'] = letter(s, 'white paving', 'white', A, paved(slab, '*b', 'd'), joins='krWg=t')
    s.know('white', a['#']['blob'])
    a['r'] = letter(s, 'the avenue: bright plates between two lines of light', 'white', A, avenue, ground=None, joins='k')
    s.know('avenue', a['r']['blob'])
    a['t'] = letter(s, 'a field of blue-grey plates in the white paving, inside #', 'white', A, dark_plate, ground=None, joins='=')
    a['g'] = letter(s, 'a lawn cut in curves, inside #', 'white', A, bed, joins='h')
    a['g']['blob'][4] = s.metatile(s.grounds['lawn'], [0] * 4, 0)
    a['k'] = letter(s, 'broad white stairs', 'white', A, lambda x, y, near: 'K' if not near & 8 and x in (0, 3) or not near & 2 and x in (12, 15) else '*a'[x % 2] if not near & 8 and x < 3 or not near & 2 and x > 12 else '*acd'[y % 4], ground=None)
    a['W'] = letter(s, 'the front of a terrace, or a wall of the great house, any height', *(('white', A, terrace) if not brick else ('house', brick[0], brick[1])), ground=None, solid=True, joins='k')
    s.know('wall', a['W']['blob'])
    a['V'] = letter(s, 'the side of the raft, down to the sea, one or two rows', 'white', A, outer_wall, ground=None, solid=True)
    a['='] = fence(s, 'white', glass_rail, 'a rail of glass, on the paving', 'white')
    a['h'] = fence(s, green, hedge, 'a clipped hedge, on lawn')
    s.thing('pool of light', [Layer(pool(shine), 'white')], 0, grounds=('white',), note='solid; walk round it')
    walk = [(x, y) for x in range(6, 11) for y in (9, 10)]
    s.thing(*front, 2, open_=walk, door=(8, 8), grounds=('white',), note='its steps, five wide, are walked on; the lowest row of it is the foot of the steps')
    s.thing('light in the floor', [Layer(floor_light(), 'white')], 0, open_=((0, 0),), grounds=('white',), on=True, note='walked on; set in rows along the ways')
    s.thing('ring lamp', [Layer(lamp(shine), 'white')], 2, grounds=('white', 'lawn'), on=True)
    s.thing('door in the wall', [Layer(door(), 'white')], 0, door=(1, 2), grounds=('wall',), note='in W, three rows high, its lowest row the foot of W')
    s.thing('window in the wall', [Layer(window(), 'white')], 0, grounds=('wall',), note='in W, set side by side')
    s.thing('south gate', [Layer(gate(), 'white')], 1, open_=[(x, y) for x in (1, 2, 3) for y in (0, 1, 2)], grounds=('white', 'avenue'), note='its three warps are the middle cells of its lowest row, walked out of to the south')
    for t in ('south gate', 'south gate on white', 'south gate on avenue'):
        t = s.things[t]
        t['over'][0] = [1, 0, 0, 0, 1]
        for x in (1, 2, 3):
            m = t['ids'][2][x] - FIRST
            t['ids'][2][x] = s.metatile(s.meta[m][:4], s.meta[m][4:], s.attr[m] & ~0xFF | 0x65)
    s.thing('palm', [Layer(palm(), green)], 2, on=True)
    s.thing('hibiscus', [Layer(hibiscus(), green)], 0, on=True)
    return s


def make(general):
    s = court('AetherCourt', general, SEA, None, SKY, PALACE, ('mansion', [Layer(mansion(), 'house')]))
    return s, NOTE


NOTE = 'The white court on the raft. # white paving, t a field of blue-grey plates inside # (three wide or more; it keeps the great court from being one white sheet), g lawn cut in curves inside #, r the avenue (five or six wide), k stairs, W the wall of a terrace, V the side of the raft down to the sea, one or two rows, = glass rail, h clipped hedge on g. "mansion" 17x11: door [8, 8], its steps are columns 6 to 10. "pool of light" 9x7 is the middle of the court. "door in the wall" and "window in the wall" lie in three rows of W. "south gate" 5x3: the arrows out to the south are its lowest row, columns 1 to 3. Keep a palm one tile off the kerb of g.'
