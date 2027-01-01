"""What the high ground has of its own: an arch of living rock over a river and its broken twin, a carved spire, old columns whole and broken, black
rock with needles in the water and a broad white fall."""
import math

from build import Layer
from canvas import Canvas
from hisui import FIELD, ROCK, SEA
from hisui_kit import rock_face

BLACK = [*FIELD['rock'][:7], '1c1c26', *'a8acb8 7c808e 5a5e6c 444856 343844 282a36'.split(), '14141c']             # the bank `black`: cliff(), needles and falls of black rock


def dye_stamp(s, name, new, swap, on=1):
    """a stamp again in the colours of other banks, without one more piece"""
    from hisui_fields import dyed
    t = s.things[name]
    s.things[new] = {**t, 'ids': [[i if i is None or i < 512 else dyed(s, i, swap) for i in r] for r in t['ids']], 'on': on}
    s.used[new] = '0'
    return s


def wetted(stone, wet):
    """where stone and foam (or shade) share a piece the water is painted in: a tile holds two layers and the water is one of them"""
    for b in range(0, wet.h, 8):
        for a in range(0, wet.w, 8):
            if wet.px[b:b + 8, a:a + 8].any() and stone.px[b:b + 8, a:a + 8].any():
                for y in range(b, b + 8):
                    for x in range(a, a + 8):
                        if not wet.px[y, x]:
                            wet.dot(x, y, 'A')
    return wet


# ---- the arch ----------------------------------------------------------------------------------------------------------------------------

SPAN, LIP = 48, 66                                                      # half the opening's width and the height of its crown


def under(x, mid=80):
    """the y of the arch's underside at x, None beside the opening"""
    d = abs(x - mid) / SPAN
    return 96 - (96 - LIP) * math.sqrt(1 - d ** 2.4) if d < 1 else None


def bow(x, mid=80):
    return round(5 * max(0, math.cos((x - mid) / 62 * math.pi / 2))) if abs(x - mid) < 62 else 0


def arch(broken=False):
    """(shade on the water, the rock): 10 x 6, or 6 x 6 where the crown has fallen. Rows 1 and 2 are its back, bare rock like the letter `m`"""
    w = 6 if broken else 10
    c, shade = Canvas(w * 16, 96, ROCK), Canvas(w * 16, 96, SEA)
    wall = rock_face(w, 3)
    end = lambda y: 73 + (0, 2, 3, 1, -1, -3, -2, 1, 2, 4, 3, 0, -2, -1)[y // 3 % 14]
    for x in range(w * 16):
        top, u = 48 - bow(x), under(x)
        back = 12 - bow(x) - (x % 7 == 3)
        for y in range(back, 96):
            if broken and x > end(y):
                continue
            if y < back + 4:                                             # the lip on the far side
                c.dot(x, y, 'K' if y == back else 'dbb'[y - back - 1])
            elif y < top - 2:                                            # its back: painted where the ground below is water, one dot elsewhere so that the bare rock comes along
                if y < 16 or broken and x > 63 or x % 16 == 5 and y % 16 == 6:
                    c.dot(x, y, 'b')
            elif y < top + 2:                                            # the lip on the near side
                c.dot(x, y, 'aaab'[y - top + 2])
            elif u is None or y < u:
                c.dot(x, y, 'f' if y == top + 2 else wall.get(x, y - 48 if y > 47 else y - 32))
            elif y < u + 5:                                              # the underside, in shade
                c.dot(x, y, 'e' if y < u + 1.5 else 'f' if y < u + 4 else 'K')
        if u is not None and not (broken and x > 74):
            for y in range(int(u) + 4, min(96, int(u) + 15 + (x // 3 % 3))):
                shade.dot(x, y, 'C')
    if broken:
        for y in range(12 - bow(74), 96):                                # the break: fresh, lit rock and a dark edge
            x = end(y)
            u = under(x)
            if y < u + 4:
                c.dot(x + 1, y, 'K').dot(x, y, 'e').dot(x - 1, y, 'b' if y % 5 else 'd')
                if y % 3:
                    c.dot(x - 2, y, 'a')
        for x, y, way in ((62, 17, 1), (55, 31, 1), (66, 38, -1)):       # cracks running back from it
            for k in range(9):
                c.dot(x + k, y + way * (k // 3) + k % 2, 'e')
    return wetted(c, shade), c


def put_arches(s, both=True):
    """`arch of rock`, 10 x 6: the river below it is six wide and the walls of `C` stand on at both sides; `broken arch of rock`, 6 x 6: from the end of it one
    jumps down over the lip to a shelf of `m`"""
    shade, rock = arch()
    at = lambda x, y: 'floor' if y in (1, 2) else 'water' if 2 <= x <= 7 else 'lawn'
    walk = {(x, y) for x in range(10) for y in (1, 2)}
    s.fitted('arch of rock', [Layer(shade, 'sea'), Layer(rock, 'rock')], at, walk=walk, on=0, note='walk its rows 1 and 2; the river under it is 6 wide, walls of `C` go on at both sides')
    s.things['arch of rock']['on'] = 1
    if both:
        shade, rock = arch(True)
        at = lambda x, y: 'floor' if y in (1, 2) and x < 4 or y > 3 and 2 <= x <= 4 else 'water' if x > 1 else 'lawn'
        free = {(x, y) for x in range(4) for y in (1, 2)} | {(3, 3), (3, 4), (3, 5), (4, 5)}
        s.fitted('broken arch of rock', [Layer(rock, 'rock')], at, walk=free, on=0, behaviour={(3, 3): 0x3B},
                 note='its tile (3, 3) is jumped over to the south, on a shelf of `m` that must lie under its columns 2-4')
        s.things['broken arch of rock']['on'] = 1


# ---- carved stone ------------------------------------------------------------------------------------------------------------------------

ROUND = 'stttuuv'


def lit(d, ramp=ROUND):
    """the shade of a round shaft at d, -1 its left side to 1 its right"""
    return ramp[min(len(ramp) - 1, max(0, int((d + 1) / 2 * len(ramp))))]


def shaft(c, mid, hw, y0, y1, carved=None, line='K'):
    """a round shaft between two rows; `carved(t, y)`: -1 a groove, 1 a ridge, seen round the shaft"""
    for y in range(y0, y1 + 1):
        w = hw(y) if callable(hw) else hw
        for x in range(math.ceil(mid - w), math.floor(mid + w) + 1):
            d = (x - mid) / w
            k = lit(d)
            g = carved(math.asin(max(-1, min(1, d))) * 2, y - y0) if carved else 0
            i = 'stuv'.index(k)
            c.dot(x, y, line if abs(x - mid) > w - 1 else 'v' if g < 0 and i < 3 else 'K' if g < 0 else 'stuv'[max(0, i - 1)] if g > 0 else k)
    return c


BANDS = [lambda t, y: -1 if (y + abs((t * 4) % 8 - 4)) % 8 < 1.4 else 0,                                       # chevrons
         lambda t, y: -1 if math.hypot((t * 5 + 40) % 10 - 5, y - 7) // 1.5 in (1, 3) else 0,                   # rings in rings
         lambda t, y: -1 if (t * 5 + y + 40) % 7 < 1.5 else 0,                                                  # a winding groove
         lambda t, y: -1 if y % 5 == 2 and int(t * 5 + 20 + y // 5 * 3) % 6 < 4 else 0]                         # rows of cuts


def spire():
    """a carved spire on a round foot of two steps, 3 x 7: four drums, each with another cut, and a stone like an open claw on top"""
    c = Canvas(48, 112, ROCK)
    for y, w in ((104, 23), (99, 20)):
        for k in range(8):
            r = w - (1 if k in (0, 7) else 0)
            for x in range(24 - r, 24 + r):
                c.dot(x, y + k, 'K' if x in (24 - r, 23 + r) or k == 7 else 's' if k < 2 else 't' if k < 4 and x < 34 else 'u' if x < 38 else 'v')
    y = 20
    for n, band in enumerate(BANDS):
        h = (17, 18, 20, 21)[n]
        w0 = 8 + n * 1.9
        shaft(c, 24, lambda q, y0=y, w0=w0, h=h: w0 + (q - y0) / h * 1.3, y, y + h - 1, lambda t, q, band=band: 0 if q < 3 or q > 16 else band(t, q - 1))
        w = round(w0 + 2)
        for k in range(3):                                              # the ring between two drums
            c.h_line(24 - w + (k != 1), 24 + w - (k != 1), y - 1 + k, 'K' if k == 2 else 's' if k == 0 else 't')
            c.rect(24 + w - 5, y - 1 + k, 24 + w - 1, y - 1 + k, 'v' if k < 2 else 'K')
            c.dot(24 - w + (k != 1), y - 1 + k, 'K').dot(24 + w - (k != 1), y - 1 + k, 'K')
        y += h
    for y in range(1, 20):                                              # the claw
        for side in (-1, 1):
            out = 9 - abs(y - 11) * .55 if y < 19 else 7
            inn = out - 1.8 - max(0, y - 2) * .32
            for x in range(48):
                d = (x - 24) * side
                if inn <= d <= out or y > 15 and 0 <= d <= 7:
                    edge = d > out - 1 or d < inn + 1 and y <= 15
                    c.dot(x, y, 'K' if edge or y == 1 else ('s' if side < 0 else 'u') if d < out - 2 else 't' if side < 0 else 'v')
    for x, y, r in ((13, 101, 4), (31, 104, 5), (20, 81, 3), (30, 62, 2), (6, 106, 3)):              # moss
        for q in range(-1, 2):
            for p in range(-r, r + 1):
                if c.get(x + p, y + q) and c.get(x + p, y + q) != c.n('K') and (p * p) / (r * r) + q * q * .6 < 1:
                    c.dot(x + p, y + q, 'm' if q < 1 else 'M')
    return c


def column(h=3, how='whole'):
    """an old column, 1 x h: whole with its head, or broken off"""
    c = Canvas(16, h * 16, ROCK)
    foot, top = h * 16 - 2, 2 if how == 'whole' else 5
    c.box(1, foot - 4, 14, foot, 'K', 't').h_line(2, 13, foot - 3, 's').h_line(9, 13, foot - 1, 'u').h_line(2, 8, foot - 1, 't')
    for y in range(top, foot - 4):
        for x in range(3, 13):
            ragged = top + (0, 1, 3, 2, 4, 6, 5, 7, 9, 8)[x - 3]
            if how != 'whole' and y < ragged:
                continue
            k = 'KssuttuvvK'[x - 3]
            c.dot(x, y, 'K' if how != 'whole' and y == ragged else 's' if how != 'whole' and y < ragged + 3 and x < 11 else k)
    if how == 'whole':
        c.box(1, 1, 14, 6, 'K', 't').h_line(2, 13, 2, 's').h_line(9, 13, 4, 'u').h_line(2, 13, 5, 'v').box(3, 6, 12, 8, 'K', 'u').h_line(4, 8, 7, 't')
    return c


def lying_column():
    """a column in three pieces on the ground, 3 x 1"""
    c = Canvas(48, 16, ROCK)
    for x0, x1, y in ((1, 17, 3), (20, 31, 5), (35, 45, 2)):
        for q, k in enumerate('KsstuttuvvK'):
            c.h_line(x0 + (q in (0, 10)), x1 - (q in (0, 10)), y + q, k)
        c.box(x1 - 3, y + 1, x1, y + 9, 'K', 't').rect(x1 - 2, y + 3, x1 - 1, y + 6, 's').v_line(x0, y + 1, y + 9, 'K')
    return c


# ---- black rock --------------------------------------------------------------------------------------------------------------------------

def needle(c, x, top, foot, r):
    """one needle: two faces, the left one lit, a ledge or two"""
    for y in range(top, foot + 1):
        t = (y - top) / (foot - top)
        hw = r * (.12 + .88 * t ** .75) + (1 if (y - top) % 9 > 6 else 0)
        ridge = x + math.sin((y - top) / 7) * r * .22 - r * .1
        for q in range(round(x - hw), round(x + hw) + 1):
            edge = q <= round(x - hw) or q >= round(x + hw) or y == top
            near = q - ridge
            c.dot(q, y, 'K' if edge else 'a' if -1.2 < near <= 0 and (y - top) % 9 < 6 else 'c' if near <= 0 and (q + y) % 11 else 'b' if near <= 0 else 'e' if near < hw * .5 else 'f')
    return c


def needles_(kind=0):
    """needles of black rock in the water: 0 three together, 2 x 4; 1 one, 1 x 2"""
    c = Canvas(32, 64, ROCK) if kind == 0 else Canvas(16, 32, ROCK)
    if kind == 0:
        needle(c, 17, 3, 56, 8), needle(c, 7, 27, 59, 5.5), needle(c, 26, 36, 60, 4.5)
        return c, wetted(c, surf(32, 64, [(17, 57, 11), (7, 59, 8), (26, 60, 6)]))
    needle(c, 8, 4, 27, 5.5)
    return c, wetted(c, surf(16, 32, [(8, 27, 7.5)]))


def crag():
    """the great tooth of rock at the end of a ridge, 4 x 6: tilted beds of stone, broken off at the top, that lean out over the sea; lesser teeth and fallen
    blocks at its foot"""
    c = Canvas(64, 96, ROCK)
    left = [(92, 5), (80, 8), (70, 7), (58, 13), (46, 17), (34, 24), (22, 29), (12, 35), (3, 41)]
    right = [(92, 51), (82, 48), (72, 50), (60, 47), (50, 50), (38, 47), (26, 50), (16, 48), (9, 51), (3, 47)]

    def side(way, y):
        for (y0, a), (y1, b) in zip(way, way[1:]):
            if y1 <= y <= y0:
                return a + (b - a) * (y0 - y) / (y0 - y1)
        return way[-1][1]
    for y in range(3, 93):
        a, b = side(left, y), side(right, y)
        a += ((y * 5) % 11 < 3) * 1.2
        for x in range(round(a), round(b) + 1):
            bed = y + (x - 32) * .62 + 2.4 * math.sin(x / 9)                  # the beds rise to the left
            n, r = int(bed // 13), bed % 13
            f = (x - a) / max(1, b - a)
            crest = .5 + .1 * math.sin(n * 2.3)                              # the edge between the lit and the shaded side, jogging from bed to bed
            crack = r > 11.6
            if f < crest:
                k = 'a' if r < 2 else 'd' if crack else 'b' if f > .12 or r < 6 else 'a'
                if not crack and abs(f - crest) < 1.6 / max(1, b - a):
                    k = 'a'
                elif (n * 7 + x) % 23 == 5 and 2 < r < 10:
                    k = 'd'
            else:
                k = 'c' if r < 1.6 else 'f' if crack else 'd' if f < crest + .22 else 'e'
                if (n * 11 + x) % 19 == 3 and 3 < r < 11:
                    k = 'f'
            c.dot(x, y, 'K' if x in (round(a), round(b)) or y == 3 else k)
    for x in range(64):                                                      # the broken top and the edge all round
        for y in range(1, 96):
            if c.get(x, y) and not c.get(x, y - 1):
                c.dot(x, y, 'K')
                break
    needle(c, 6, 68, 92, 5.4), needle(c, 57, 72, 93, 6)
    for x, y, r in ((18, 89, 5.6), (30, 91, 4), (45, 89, 5.8), (37, 92, 2.6)):
        from hisui_kit import stone
        stone(c, x, y, r, r * .85, 'abcde', seed=int(x) % 2)
    for x, y, r in ((42, 5, 4), (47, 8, 4), (16, 56, 3), (24, 37, 3), (49, 60, 3)):      # what little grows there
        for p in range(-r, r + 1):
            for q in range(2):
                if c.get(x + p, y + q) and c.get(x + p, y + q) != c.n('K') and (abs(p) + q * 2 < r):
                    c.dot(x + p, y + q, 'M' if q else 'm')
    return c


def surf(w, h, feet):
    """the foam round the feet of rocks"""
    c = Canvas(w, h, SEA)
    for x, y, r in feet:
        for q in range(-3, 4):
            for p in range(-round(r) - 1, round(r) + 2):
                d = (p / r) ** 2 + (q / 3.2) ** 2
                if d < 1.05 and 0 <= x + p < w and y + q < h:
                    c.dot(x + p, y + q, '*' if d < .8 or p % 4 else 's')
    return c


TEETH = (0, 0, 0, 1, 2, 4, 6, 7, 6, 5, 3, 2, 1, 0, 0, 0, 0, 0, 0, 0, 1, 2, 3, 3, 2, 1, 0, 0, 0, 0, 0, 0)
FALL = 'sagg*swgaaAag*swgaA*gswwagsAa*sg'                               # the falling water, column by column


def broad_fall(wide=8, high=4, rock='black'):
    """(water, stone): a broad white fall, wide x high tiles; its middle columns repeat every two tiles; teeth of rock part it at the lip"""
    w, h = wide * 16, high * 16
    water, stone = Canvas(w, h, SEA), Canvas(w, h, ROCK)
    for x in range(w):
        q = x % 32
        k = FALL[q]
        for y in range(h):
            t = (y + (q * 11) % 16) % 16                                 # each thread of water has its own gleam and gap
            water.dot(x, y, '*' if k in 's*' and t < 9 else 's' if k == '*' else 'w' if k == 'w' and t < 11 else 'g' if t < 3 else k)
        lip = (2, 2, 3, 4, 4, 5, 4, 3, 3, 2, 2, 3, 4, 3, 3, 2)[x % 16]
        water.rect(x, 0, x, lip, 'a').dot(x, 1, 'g').dot(x, lip, '*').dot(x, lip + 1, 'w')
        spray = (8, 10, 11, 12, 12, 11, 9, 7, 6, 8, 10, 13, 14, 14, 13, 11, 9, 7, 7, 9, 10, 10, 9, 7, 5, 6, 8, 10, 11, 11, 10, 8)[q]
        water.rect(x, h - 1 - spray, x, h - 2, '*').dot(x, h - 1 - spray, 'w').dot(x, h - 2, 's' if q % 9 in (2, 3, 4) else '*').dot(x, h - 1, 's' if x % 5 else 'a')
        if q % 11 in (3, 4, 5, 6):                                       # soft hollows in the spray
            water.dot(x, h - 4 - q % 3, 's').dot(x, h - 7 - q % 3, 'w')
    for y in range(h):
        n = (4, 4, 5, 6, 6, 5, 4, 3, 3, 4, 5, 5, 6, 5, 4, 4)[y % 16]
        for x in range(n):
            stone.dot(x, y, 'bccdee'[x]).dot(w - 1 - x, y, 'cddeef'[x])
        stone.dot(n, y, 'K').dot(w - 1 - n, y, 'K')
    return water, stone


def tooth():
    """a black rock in the fall, 2 x 2: the water parts over it"""
    c = Canvas(32, 32, ROCK)
    needle(c, 11, 4, 27, 7), needle(c, 21, 12, 29, 6)
    return c


def put_broad_fall(s, wide=8, high=4, bank='black', name='broad waterfall'):
    water, stone = broad_fall(wide, high)
    cells = {(x, y): 0 for x in range(wide) for y in range(high)}
    s.fitted(name, [Layer(water, 'sea'), Layer(stone, bank)], lambda x, y: 'water', walk=cells, high=cells, on=0, behaviour={k: 0x13 for k in cells},
             note='lay it over the rows of the black rock face; `p` above and below it; its columns 2-5 may be laid again to make it broader')
    s.things[name]['on'] = 1
    return s
