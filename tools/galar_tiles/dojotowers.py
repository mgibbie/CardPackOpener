"""GalarDojotowers: a floor of the TOWER OF WATERS and of the TOWER OF DARKNESS: one plan, one drawing, two palettes. A bare court between rows
of candles, paper windows, a stair up and a stair down; for the top the great scroll between two lanterns."""
import math

from dojo import beam_top, court, court_floor, panel_low, post
from galar_inside import dark, doorway, ellipse, flight, hall, planks, oval, WAY

BLUE = 'K 243048 * ffffff a e8f0f4 b c4d4e4 w a0d8f8 m 4c90d0 d 305c9c D 203c70 l e4d0b0 f d0b48c n b49468 o 846848 C 88c4f0 B 5498d8 E 3468ac'
RED = 'K 3c1c28 * ffffff a f4e8dc b e0c8b8 w f8a488 m cc5044 d 903038 D 5c1c2c l cca078 f b88860 n 986848 o 6c4434 C e47c68 B c45048 E 8c3440'
THINGS = 'K 2c2434 * ffffff w f4ecd8 v d4c4a8 y f8e078 Y e0a83c m b87844 o 744430 b 7cc4f0 B 3c80c8 N 244c8c r e0584c R a03040 u 8c8494 g 504858'


def candle(c, x, base, h, seed=0):
    """one candle that stands on the line `base`; its flame leans a little"""
    lean = (0, 1, -1)[seed % 3]
    c.rect(x, base - h + 1, x + 3, base, 'w').v_line(x + 3, base - h + 1, base, 'v').v_line(x - 1, base - h + 1, base, 'K').v_line(x + 4, base - h + 1, base, 'K').h_line(x, x + 3, base - h, 'K')
    c.dot(x, base - h + 1, '*').dot(x + 2, base - h + 2 + seed % 2, 'v')
    top = base - h - 1
    for k, (a, b) in enumerate(((0, 3), (0, 3), (0, 3), (1, 2), (1, 2), (1, 1))):
        q = lean if k > 2 else 0
        c.h_line(x + a + q, x + b + q, top - k, 'Y')
    return c.rect(x + 1, top - 3, x + 2, top, 'y').rect(x + 1, top - 1, x + 2, top, '*')


def tall_candle(s):
    """an iron foot as high as a child with a thick candle on it: one wide, two high"""
    c = s.paper(1, 2, 'things')
    ellipse(c, 7.5, 28.5, 5.6, 2.6, 'K'), ellipse(c, 7.5, 28, 4.4, 1.6, 'u')
    c.rect(6, 17, 9, 27, 'K').v_line(7, 17, 27, 'u').v_line(8, 17, 27, 'g')
    c.box(2, 14, 13, 17, 'K', 'g').h_line(3, 11, 15, 'u')
    return candle(c, 6, 13, 6)


def low_candles(s, n):
    """a low bench with candles burnt to different heights; three wide, two high"""
    c = s.paper(3, 2, 'things')
    c.box(1, 21, 46, 28, 'K', 'm').h_line(2, 45, 22, 'Y').h_line(2, 45, 27, 'o').box(4, 28, 8, 31, 'K', 'o').box(39, 28, 43, 31, 'K', 'o')
    for k, h in enumerate(((7, 4, 9, 6, 3, 8), (4, 8, 6, 3, 9, 5))[n]):
        candle(c, 5 + k * 7, 21, h, k + n)
    return c


def paper_window(s, look):
    """three wide: a window of paper with the evening behind it"""
    c = s.paper(3, 3, look)
    c.box(2, 10, 45, 35, 'K', 'm').h_line(3, 44, 11, 'w').box(5, 13, 42, 32, 'D', '*')
    c.fill(lambda x, y: 6 <= x <= 41 and 14 <= y <= 31 and (x + y * 2) > 74, 'a')
    for v in (14, 23, 24, 33):
        c.v_line(v, 13, 32, 'd')
    for h in (19, 26):
        c.h_line(6, 41, h, 'd')
    return c


def stairs(s, look, up):
    """up: broad steps into the light. down: a hole in the boards, its steps sink into the dark between two rails"""
    if up:
        return doorway(s.paper(3, 3, look), ('w', 'm', 'd'), hole='D', x0=5, x1=42, inside=flight(True, 'laffnn', hole='D', y0=20, bottom=47))
    c = doorway(s.paper(3, 3, look), ('w', 'm', 'd'), hole='K', x0=5, x1=42)
    y = 47
    for high, a, edge in ((3, 'f', 'l'), (6, 'f', 'l'), (5, 'n', 'f'), (4, 'o', 'n'), (3, 'D', 'o')):
        c.rect(12, y - high + 1, 35, y, a).h_line(12, 35, y - high + 1, edge).h_line(12, 35, y, 'K' if y < 47 else a)
        y -= high
    for x, d in ((11, 1), (33, -1)):                                       # the rails sink with the steps
        for k in range(18):
            c.dot(x + 1 + d * (k // 4), 33 - k // 2 + 4 - 4, 'w').dot(x + 1 + d * (k // 4), 34 - k // 2, 'm').dot(x + 1 + d * (k // 4), 35 - k // 2, 'K')
        c.box(x, 29, x + 3, 45, 'K', 'm').v_line(x + 1, 30, 44, 'w').h_line(x, x + 3, 28, 'K')
    return c


def ring(s, look):
    """the round mark in the middle of the court, four wide, three high: two tails that chase each other"""
    c = s.paper(4, 3, look)

    def colour(x, y):
        u, v = (x - 31.5) / 30, (y - 23.5) / 22.5
        d, a = math.hypot(u, v), math.atan2(v, u)
        if d > 1:
            return court_floor(x, y)
        if d > .88:
            return '*'
        t = (a / math.pi + d * 1.15) % 1
        return 'C' if .28 < d < .76 and t < .42 else '*' if d < .13 else 'E' if d < .2 else court_floor(x, y)
    return c.fill(lambda x, y: True, colour)


def lantern(s, k):
    """a great paper lantern that hangs from the beam; two wide, three high"""
    light, main, deep = (('b', 'B', 'N'), ('r', 'R', 'K'))[k]
    c = s.paper(2, 3, 'things')
    c.v_line(15, 0, 6, 'K').v_line(16, 0, 6, 'K').box(9, 6, 22, 9, 'K', 'o').h_line(10, 21, 7, 'Y')
    ellipse(c, 15.5, 22.5, 14, 14, 'K')
    ellipse(c, 15.5, 22.5, 13, 13, main), ellipse(c, 14, 21.5, 10.5, 11.5, light), ellipse(c, 13.5, 20.5, 7, 8.5, 'w' if k == 0 else 'Y'), ellipse(c, 13, 20, 4.4, 5.5, '*' if k == 0 else 'y')
    for y in (13, 18, 23, 28, 33):
        half = int(13 * math.sqrt(max(0, 1 - ((y - 22.5) / 13.5) ** 2)))
        for x in range(16 - half, 16 + half):
            y1 = y + round(2 * (1 - ((x - 15.5) / 14) ** 2))
            if c.get(x, y1) != c.letters['K'] and 9 < y1 < 36:
                c.dot(x, y1, main if x < 25 else deep if k == 0 else 'o')
    c.box(9, 36, 22, 39, 'K', 'o').h_line(10, 21, 37, 'Y')
    return c.rect(14, 40, 17, 45, main).v_line(13, 40, 45, 'K').v_line(18, 40, 45, 'K').h_line(14, 17, 46, 'K').v_line(15, 40, 45, light)


def sheet(s, light, main):
    """the scroll itself, three wide and four high: rollers, silk, paper"""
    c = s.paper(3, 4, 'things')
    c.v_line(23, 0, 3, 'K').v_line(24, 0, 3, 'K')
    c.box(3, 5, 44, 58, 'K', main).v_line(4, 6, 57, light).v_line(43, 6, 57, 'K').box(7, 10, 40, 53, 'Y', 'w').v_line(39, 11, 52, 'v')
    for y in (3, 56):
        c.box(0, y, 47, y + 5, 'K', 'm').h_line(1, 46, y + 1, 'Y').h_line(1, 46, y + 4, 'o').box(0, y, 4, y + 5, 'K', 'y').box(43, y, 47, y + 5, 'K', 'y')
    return c


def scroll_of_waters(s):
    """one great wave that curls over, drawn with a broad brush, and a white moon over it"""
    c = sheet(s, 'b', 'B')
    inside = lambda x, y: 8 <= x <= 38 and 11 <= y <= 52
    c.fill(lambda x, y: inside(x, y) and oval(31.5, 18, 4.6, 4.6)(x, y), 'v').fill(oval(31.5, 18, 3.4, 3.4), '*')

    def wave(x, y):
        """the back rises from the left, the crest hangs over to the right"""
        if not inside(x, y):
            return None
        d = math.hypot((x - 25) / 1.05, y - 35)
        a = math.atan2(y - 35, x - 25)
        if y > 45 + 1.6 * math.sin(x * .55):
            return 'N' if y > 49 else 'B'
        outer = 15 if a < -.1 or a > 1.6 else 0
        if x < 25 and y > 35:
            outer = 17
        if d < outer:
            if d > outer - 2.2 and y < 36:
                return '*' if (x + y) % 5 else 'b'
            if d > 12:
                return 'b'
            if d > 8.4:
                return 'B'
            if d > 6.6:
                return 'b' if a < 0 or x < 25 else None
            if x < 25 and y > 35:
                return 'N'
        return None
    for y in range(64):
        for x in range(48):
            a = wave(x, y)
            if a:
                c.dot(x, y, a)
    for x, y in ((35, 30), (37, 34), (34, 36), (31, 39), (36, 40), (11, 19), (14, 16), (18, 14)):       # drops
        c.dot(x, y, 'B').dot(x + 1, y, 'b')
    for x in range(10, 38, 7):
        c.h_line(x, x + 3, 48 + x % 3, 'b')
    return c


def scroll_of_darkness(s):
    """a black fire in the night, with a red moon caught in it"""
    c = sheet(s, 'r', 'R')
    c.fill(oval(23, 26, 8.6, 8.6), 'R').fill(oval(22, 25, 7.2, 7.2), 'r')
    tongues = ((13, 16, 6), (19, 29, 5), (24, 21, 5), (29, 32, 5), (34, 19, 5))
    for y in range(11, 53):
        for x in range(8, 39):
            deep = y > 47
            for cx, top, w in tongues:
                k = (y - top) / (50 - top)
                if 0 < k:
                    mid = cx + 3 * math.sin(k * 5 + cx)
                    if abs(x - mid) < w * min(1, k * 1.7) + .4:
                        deep = True
            if deep:
                c.dot(x, y, 'K')
    for cx, top, w in tongues:                                            # the light on the left side of each tongue
        for y in range(top + 5, 50):
            k = (y - top) / (50 - top)
            x = round(cx + 3 * math.sin(k * 5 + cx) - w * min(1, k * 1.7) * .4)
            if y % 7 != 3 and 8 <= x <= 38 and c.get(x, y) == c.letters['K']:
                c.dot(x, y, 'g' if y < 42 else 'R')
    for x, y in ((11, 13), (30, 14), (35, 15), (17, 18), (36, 27), (10, 27)):         # sparks
        c.dot(x, y, 'r').dot(x, y + 1, 'R')
    return c


NOTES = """GalarDojotowers: every floor of the TOWER OF WATERS (blue) and of the TOWER OF DARKNESS (red). Sheet ["hoenn","GalarDojotowers","Building"]. The wall is THREE rows high (y 0 to 2). Take one colour for a map.
Blue: W wall, b boards, c court. Red: R wall, e boards, k court. The court is a rug of any size, 8 x 5 or more, with 'court mark' 4x3 in its middle.
'stairs up' and 'stairs down' 3x3 (y 0, door 1,2), 'paper window' 3x3 (y 0), each with ', blue' or ', red'. Candles in rows on both sides of the court: 'tall candle' 1x2 every second row, 'bench of candles' and 'bench of candles, burnt down' 3x2, these against the wall (y 2).
Ground floor: 'mat' (blue) or 'red mat' on the last row. Top floor: 'scroll of waters' or 'scroll of darkness' 3x4 (y 0, its foot stands on the first row of boards) between two of 'great lantern, blue' or 'red' 2x3 (y 0)."""


def make(general):
    del general
    s = hall('Dojotowers', {'waters': BLUE, 'darkness': RED, 'things': THINGS})
    for k, (look, name, letters) in enumerate((('waters', 'blue', 'Wbc'), ('darkness', 'red', 'Rek'))):
        s.wall(look, letters[0], 'plaster between %s posts, panels below' % name, look, beam_top, post, panel_low)
        s.floor(look, letters[1], 'bare boards, %s tower' % name, look, planks('l', 'f', 'n', 'f'), dark('lf fn no'), letters[2])
        s.rug(letters[2], 'court ' + name, look, court)
        s.letters[letters[2]]['name'] = 'the %s court with its white line, walked on' % name
        s.put('court mark, ' + name, ring(s, look), ['court ' + name], free=4, shadow=False)
        for up in (True, False):
            s.put('stairs %s, %s' % ('up' if up else 'down', name), stairs(s, look, up), [look], wall=3, solid=[[1, 1, 1], [1, 1, 1], [1, 0, 1]], door=[1, 2], way={(1, 2): WAY})
        s.put('paper window, ' + name, paper_window(s, look), [look], wall=3)
        s.put('great lantern, ' + name, lantern(s, k), [look], wall=3)
        s.put('tall candle' + (', red floor' if k else ''), tall_candle(s), [look], over=1)
        for n in (0, 1):
            s.put('bench of candles' + (', burnt down' if n else '') + (', red floor' if k else ''), low_candles(s, n), [look], rows=['low', 'floor'])
        s.put('scroll of ' + look, (scroll_of_darkness if k else scroll_of_waters)(s), [look], rows=['top', 'mid', 'low', 'floor'])
    s.mat('things', 'K', 'y', 'B', 'b', 'waters')
    c = s.paper(2, 1, 'things')
    c.box(0, 0, 31, 15, 'K', 'y').rect(2, 2, 29, 13, 'R').fill(lambda x, y: 4 <= x <= 27 and y in (5, 10) and x % 4 in (0, 3), 'r')
    s.put('red mat', c, ['darkness'], solid=[[0, 0]], doors=[[0, 0], [1, 0]], way={(0, 0): 0x65, (1, 0): 0x65}, elevation=0)
    return s, NOTES
