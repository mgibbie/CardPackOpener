"""What BALLONLEA is built of: half-timbered houses whose roofs lean and sag, an old theatre for a stadium, lanterns of paper."""
import math

from canvas import Canvas, HOUSE
from galar_houses import SASH
from galar_stadium import EMBLEMS

# K line, r R q Q the roof from light to deep, w W v V plaster, g G a lit window, t T timber, * white, e pink
BLUE = '1e1c3c 8cb4ec 5c84d0 4460ac 344480 f0e4ec ccbcd8 a498bc 7c7098 fce89c f0b45c 846080 543c5c fcf8fc f088c0'.split()
PURPLE = '1e1c3c d0a4f0 a874d4 7c50ac 583880 f0e4ec ccbcd8 a498bc 7c7098 fce89c f0b45c 846080 543c5c fcf8fc f088c0'.split()
BANKS_ = {'blue roof': BLUE, 'purple roof': PURPLE}


def shingles(c, inside, top, eaves, n, x0, x1, even=False):
    """a roof whose courses follow its own bent lines: `top(x)` and `eaves(x)` in pixels, n courses"""
    for x in range(x0, x1 + 1):
        a, b = top(x), eaves(x)
        for y in range(max(0, math.floor(a)), math.ceil(b) + 1):
            if not inside(x, y) or b <= a:
                continue
            f = (y - a) / (b - a) * n
            row, r = int(f), f % 1
            t = (x - x0) / (x1 - x0)
            k = 'r' if r < .3 else 'R' if r < .72 else 'q'
            if (x + row * 4) % 8 == 0 and r > .25 and not (even and x > (x0 + x1) / 2):
                k = 'q'
            if even and x > (x0 + x1) / 2 and (79 - x + row * 4) % 8 == 0 and r > .25:
                k = 'q'
            if t > .72 and not even:
                k = {'r': 'R', 'R': 'q', 'q': 'Q'}[k]
            c.dot(x, y, k)


def crooked_house():
    """5 x 6, door at (1, 5): the upper floor juts out over the lower one, the ridge sags and ends in a hook, the chimney has given up"""
    c = Canvas(80, 96, HOUSE)
    c.box(9, 64, 70, 94, 'K', 'W').rect(10, 65, 40, 93, 'w')                # the ground floor
    c.rect(10, 65, 69, 67, 'v').rect(10, 90, 69, 93, 'v').h_line(10, 69, 90, 'V')
    for x in (9, 38, 68):
        c.box(x, 66, x + 3, 94, 'K', 't')
    for k in range(18):                                                     # one brace
        c.dot(42 + k // 2, 87 - k, 'T').dot(43 + k // 2, 87 - k, 't').dot(44 + k // 2, 87 - k, 'T')
    c.box(4, 42, 75, 65, 'K', 'W').rect(5, 43, 44, 64, 'w')                 # the upper floor
    c.rect(5, 43, 74, 50, 'v')
    for y in (61,):
        c.box(3, y, 76, y + 4, 'K', 't').h_line(4, 75, y + 1, 'W')
    for x in (4, 28, 49, 72):
        c.box(x, 44, x + 3, 61, 'K', 't')
    for a, b in ((8, 1), (66, -1)):
        for k in range(14):
            c.dot(a + b * (k // 2) + (0 if b > 0 else 5), 60 - k, 'T').dot(a + b * (k // 2) + 1 + (0 if b > 0 else 5), 60 - k, 't')
    for x in (15, 53):                                                      # round-headed windows, lit
        for y in range(47, 60):
            for i in range(12):
                d = math.hypot(i - 5.5, min(0, y - 52.5))
                if d <= 6.2:
                    c.dot(x + i, y, 'K' if d > 5 or y == 59 or i in (0, 11) else 'T' if i in (5, 6) and i == 5 or y == 54 else 'g' if y < 55 else 'G')
    # the door: round, pink, with a step; a broad window beside it
    for y in range(70, 95):
        for i in range(16):
            d = math.hypot(i - 7.5, min(0, y - 77.5))
            if d <= 8:
                c.dot(16 + i, y, 'K' if d > 6.9 or i in (0, 15) else 't' if d > 5.4 or i in (1, 2, 13, 14) else 'T' if i in (5, 10) else 'e')
    c.rect(22, 76, 25, 79, 'g').box(21, 75, 26, 80, 'K').dot(27, 85, 'g').dot(27, 86, 'g').h_line(17, 30, 94, 'V').h_line(16, 31, 95, 'K')
    c.box(50, 71, 66, 85, 'K', 't').rect(52, 73, 64, 83, 'g').rect(52, 79, 64, 83, 'G').v_line(58, 73, 83, 'T').h_line(52, 64, 78, 'T')
    c.box(48, 85, 68, 89, 'K', 't')
    for x in range(50, 67, 4):                                              # flowers in the box
        c.dot(x, 84, 'e').dot(x + 1, 84, 'e').dot(x, 83, '*').dot(x + 1, 85, 'e')
    # the roof
    ridge = lambda x: 12 + 5 * math.sin((x - 18) / 43 * math.pi) if 18 <= x <= 61 else 12 + (18 - x) * 2.35 if x < 18 else 12 + (x - 61) * 2.35
    eaves = lambda x: 45 + 3.4 * math.cos((x - 39.5) / 40 * math.pi + math.pi)
    shingles(c, lambda x, y: ridge(x) <= y <= eaves(x), lambda x: 10, eaves, 5, 1, 78, True)
    chim = Canvas(80, 96, HOUSE)
    for k, y in enumerate(range(2, 22)):
        lean = round(math.sin(k / 6) * 1.6)
        for i in range(9):
            chim.dot(22 + i + lean, y, 'v' if i < 4 else 'V')
        if k % 5 == 4:
            for i in range(9):
                chim.dot(22 + i + lean, y, 'V')
    chim.rect(20, 1, 32, 4, 'W').outline('K')
    c.outline('K')
    old = c.px.copy()
    for y in range(24):
        for x in range(80):
            if chim.px[y, x] and not (0 <= y - ridge(x) and old[y, x]):
                c.px[y, x] = chim.px[y, x]
    hook = Canvas(80, 96, HOUSE)                                            # the ridge ends in a hook
    for x, y, r in ((61, 13, 2.6), (62, 11, 2.4), (63, 9, 2.2), (64, 7.5, 1.9), (66, 6, 1.7), (68, 5.4, 1.5), (70, 6, 1.2), (71, 7.5, 1.1)):
        for j in range(20):
            for i in range(56, 76):
                if math.hypot(i - x, j - y) <= r:
                    hook.dot(i, j, 'r' if i - x + j - y < -.5 else 'R')
    hook.outline('K')
    for y in range(24):
        for x in range(56, 76):
            if hook.px[y, x] and (y < 13 or hook.px[y, x] != HOUSE['K']):
                c.px[y, x] = hook.px[y, x]
    # the shade of the eaves on the wall
    for x in range(5, 75):
        y = int(eaves(x)) + 2
        for i in range(3):
            if c.px[y + i, x] in (HOUSE['w'], HOUSE['W']):
                c.dot(x, y + i, 'v')
    return c


def theatre():
    """9 x 8, doors at (4, 7): an old playhouse with a swept roof, a round window with the badge, a canopy with bulbs, two painted bills"""
    w, h = 144, 128
    c = Canvas(w, h, HOUSE)
    m = 71.5
    for y in range(58, 126):                                                # the wings
        for x in range(4, 72):
            c.dot(x, y, 'K' if x == 4 or y == 125 else 'w' if y < 104 else 'W')
    c.rect(5, 118, 71, 124, 'v').h_line(5, 71, 118, 'V')
    for x in (4, 24, 44):
        c.box(x, 58, x + 4, 125, 'K', 't')
    c.box(3, 88, 72, 92, 'K', 't').h_line(4, 72, 89, 'W')
    for x in (10, 30):                                                      # tall lit windows above, the bills below
        for y in range(68, 87):
            for i in range(13):
                d = math.hypot(i - 6, min(0, y - 74.5))
                if d <= 6.6:
                    c.dot(x + i, y, 'K' if d > 5.4 or y == 86 or i in (0, 12) else 'T' if i == 6 or y in (76, 81) else 'g' if y < 80 else 'G')
    c.box(9, 97, 23, 116, 'K', 't').rect(11, 99, 21, 114, '*').rect(12, 107, 20, 113, 'Q')
    c.rect(14, 101, 18, 105, 'e').rect(15, 106, 17, 111, 'r').rect(13, 112, 19, 112, 'g')
    c.box(29, 97, 43, 116, 'K', 't').rect(31, 99, 41, 114, 'Q').rect(33, 102, 36, 108, '*').rect(37, 104, 39, 110, 'e').dot(34, 104, 'K').dot(38, 107, 'K').rect(32, 112, 40, 113, 'g')
    # the roof of the wings
    ev = lambda x: 62 - 2.5 * math.cos(x / 72 * math.pi)
    tp = lambda x: 34 + max(0, 15 - x) * 1.7
    shingles(c, lambda x, y: tp(x) <= y <= ev(x), lambda x: 32, ev, 4, 0, 150)
    c.rect(0, 0, 71, 0, ' ')
    # the middle: a tall gable with swept sides
    gable = lambda y: 3 + (y - 6) * .36 + ((y - 6) / 52) ** 3 * 24            # half its width at a height
    for y in range(6, 126):
        half = gable(y) if y < 58 else 28
        for x in range(w // 2):
            d = m - x
            if d <= half:
                if y < 58:
                    e = half - d
                    k = 'K' if e < 1 else 'r' if e < 3 else 'R' if e < 6 else 'Q' if e < 7.5 else 'w' if y < 50 else 'W'
                else:
                    k = 'K' if half - d < 1 else 't' if half - d < 4 else 'T' if half - d < 5 else 'w'
                c.dot(x, y, k)
    for y in range(1, 10):                                                  # a gilt ball at the top
        for x in range(64, 72):
            if math.hypot(x - m, y - 5) < 4.6:
                c.dot(x, y, 'K' if math.hypot(x - m, y - 5) > 3.4 else 'g')
    for y in range(24, 62):                                                 # the round window with the badge
        for x in range(50, 72):
            d = math.hypot(x - m, y - 43)
            if d < 17.4:
                c.dot(x, y, 'K' if d > 16.2 else 'g' if d > 13.6 else 'K' if d > 12.6 else '*')
    mark = Canvas(w, h, HOUSE).art(65, 37, [r.translate(str.maketrans('DamyopP', 'Qr*geRq')) for r in EMBLEMS['fairy']])
    for y in range(h):
        for x in range(72):
            if mark.px[y, x]:
                c.px[y, x] = mark.px[y, x]
    # red-violet curtains behind the open porch, the doors between them
    c.rect(48, 84, 71, 125, 'K')
    for x in range(48, 60):
        for y in range(86, 125):
            if x < 59 - max(0, y - 100) * .12:
                c.dot(x, y, 'e' if x % 4 == 0 else 'R' if x % 4 < 3 else 'Q')
    c.box(60, 96, 71, 126, 'K', 't').box(62, 99, 71, 122, 'K', 'g').rect(63, 110, 71, 121, 'G').rect(60, 88, 71, 93, 'g')
    c.v_line(71, 96, 126, 'K').v_line(69, 108, 114, '*')
    c.box(43, 92, 47, 126, 'K', 'W').v_line(44, 93, 125, 'w').box(41, 122, 48, 127, 'K', 'v')
    # the canopy and its bulbs
    c.box(36, 74, 71, 86, 'K', 'e').h_line(37, 71, 75, '*').h_line(37, 71, 84, 'Q').h_line(37, 71, 85, 'Q')
    for x in (42, 50, 58, 66):
        c.rect(x, 78, x + 2, 80, 'g').dot(x, 78, '*').h_line(x, x + 2, 81, 'G')
    c.px[74:87, 71] = c.px[74:87, 70]
    c.rect(56, 126, 71, 127, 'v').h_line(56, 71, 127, 'K').v_line(56, 126, 127, 'K')
    c.px[:, 72:] = c.px[:, :72][:, ::-1]
    return c


def lantern():
    """1 x 2: a paper lantern on a bent stick"""
    c = Canvas(16, 32, HOUSE)
    c.v_line(3, 6, 29, 'K').v_line(4, 6, 29, 't').v_line(5, 6, 29, 'K').h_line(4, 11, 4, 'K').h_line(4, 11, 5, 't').h_line(5, 12, 6, 'K').dot(12, 5, 'K').dot(3, 5, 'K')
    c.dot(10, 7, 'K').box(2, 28, 6, 30, 'K', 'T')
    for y in range(8, 20):
        for x in range(5, 16):
            d = math.hypot((x - 10) / 5.2, (y - 13.5) / 5.8)
            if d <= 1.02:
                c.dot(x, y, 'K' if d > .84 or y in (8, 19) else '*' if d < .3 else 'g' if (y - 13) % 4 else 'G')
    return c.v_line(10, 20, 22, 'e')


def plank_bridge(high=5):
    """5 wide, walked north to south on its three middle tiles: boards across, a rail of rope and posts at both sides. Letters of WOOD"""
    from galar_woods import WOOD
    c, h = Canvas(80, 16 * high, WOOD), 16 * high
    for y in range(3, h - 3):
        for x in range(11, 40):
            row, r = y // 8 % 2, y % 8
            k = 'K' if x == 11 else 'b' if r == 7 else 'c' if r == 0 else 'o' if r < 5 else 'e'
            if x == 12 + row % 2 * 2 and r in (2, 3):
                k = 'K'
            c.dot(x, y, k)
    c.h_line(12, 39, 2, 'K').h_line(12, 39, h - 3, 'K').h_line(13, 39, h - 2, 'b')
    for y in range(8, h - 8):                                               # the rope, and a post at each end and in the middle
        sag = round(2 * math.sin((y - 8) % 32 / 32 * math.pi))
        c.dot(8 - sag, y, 'K').dot(9 - sag, y, 'c').dot(10 - sag, y, 'K')
    for y in (0, 32, 64):
        c.box(5, y, 11, y + 13, 'K', 'e').v_line(6, y + 1, y + 12, 'o').v_line(7, y + 1, y + 12, 'o').h_line(6, 10, y + 1, 'c').h_line(6, 10, y + 2, 'c')
    c.px[:, 40:] = c.px[:, :40][:, ::-1]
    return c
