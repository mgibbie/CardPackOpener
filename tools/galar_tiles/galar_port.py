"""The things of a fishing port: tall boarded houses, a lighthouse, ships and boats, nets, wooden docks, tram rails."""
import math

from build import Layer
from canvas import Canvas
from galar import TOWN, WALL, way
from galar_houses import DOOR, SASH, slates
from grounds import E, N, S, W

# HOUSE letters: slate roofs, painted boards in w W v V, white trims t T
PORT = {'white': '34384e a4bcd0 8098b4 647a98 4a5c78 f4f4ec dfe3e4 bcc6cc 90a0ac c4e8f0 80b4d0 fcfcf8 c4ccd4 ffffff 3f78b4'.split(),
        'rose': '44344a a4bcd0 8098b4 647a98 4a5c78 f8ccc4 ecb0a8 cc8c8c a06c74 c4e8f0 80b4d0 fcfcf8 d8c8c8 ffffff 4c8c84'.split(),
        'mint': '2f4448 a4bcd0 8098b4 647a98 4a5c78 cdecd8 a8d8c0 80b49f 5f8c80 c4e8f0 80b4d0 fcfcf8 c0d4c8 ffffff c4594e'.split()}


def weather(x, y):
    """boards laid flat, one over the other"""
    return 'W' if y % 4 == 3 else 'w'


def hull(c, x0, y0, x1, y1):
    """a boarded house wall with white corner posts"""
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            c.dot(x, y, weather(x, y))
    c.v_line(x0, y0, y1, 'K').rect(x0 + 1, y0, x0 + 4, y1, 't').v_line(x0 + 5, y0, y1, 'v')
    c.v_line(x1, y0, y1, 'K').rect(x1 - 4, y0, x1 - 1, y1, 'T').v_line(x1 - 5, y0, y1, 'v')
    return c.h_line(x0, x1, y1, 'K').h_line(x0 + 1, x1 - 1, y1 - 1, 'V')


def port_house(wide=4, high=5, door=16, lower=(40,), upper=(8, 40), pot=52):
    """tall and narrow: slates, a white eave, two floors of painted boards"""
    c = Canvas(wide * 16, high * 16)
    m = c.w - 1
    for y in range(8, 30):
        for x in range(c.w):
            c.dot(x, y, 'K' if x in (0, m) or y == 8 else slates(x, y))
    c.h_line(1, m - 1, 9, 'w').h_line(0, m, 30, 'K').h_line(0, m, 27, 'K').h_line(1, m - 1, 28, 't').h_line(1, m - 1, 29, 'T')
    hull(c, 2, 31, m - 2, c.h - 1)
    c.h_line(3, m - 3, 31, 'v').h_line(3, m - 3, 32, 'v')
    if pot is not None:                                                                   # a white chimney
        c.box(pot, 2, pot + 10, 13, 'K', 'w').rect(pot + 7, 3, pot + 9, 12, 'v').box(pot - 1, 1, pot + 11, 4, 'K', 't').h_line(pot, pot + 10, 14, 'Q')
    for x in upper:
        c.art(x, 32, SASH)
    for x in lower:
        c.art(x, c.h - 24, SASH)
    if door is not None:
        c.art(door, c.h - 24, DOOR)
    return c


def awning(c, x0, x1, y, cloth='rR', drop=9):
    """a striped blind over a shop front, stripes of eight"""
    for x in range(x0, x1 + 1):
        k = (x // 8) % 2
        for v in range(drop + (0 if x % 8 in (0, 7) else 1)):
            c.dot(x, y + v, 'K' if v == 0 or x in (x0, x1) or v == drop - (1 if x % 8 in (0, 7) else 0) else (cloth[0] if v < 3 else cloth[1]) if k else '*' if v < 6 else 'v')
    return c


def board(c, x, y, what):
    """a round sign, sixteen across"""
    for yy in range(16):
        for xx in range(16):
            d = math.hypot(xx - 7.5, yy - 7.5)
            if d < 8:
                c.dot(x + xx, y + yy, 'K' if d > 6.9 else 'v' if d > 5.9 and xx + yy > 15 else '*')
    art = {'incense': ('   i i', '    i  i', '   i  i', '  YYYYYYY', '  YyyyyyY', '   YyyyY', '    YYY'),
           'herb': ('     lL', '  l lLL', ' lLllL', '  LLlLl', '   LlLL', '    L', '   RRR'),
           'fish': ('', '   GGG   G', ' GggggG GG', ' GKggggGGG', ' GgggggGGG', '  GGGGG GG', '         G')}[what]
    return c.art(x + 3 - (what == 'fish'), y + 4, art)


def shop_front(what, cloth='rR'):
    """what turns a port house into a shop: the blind and the sign, in the letters of TOWN"""
    c = Canvas(64, 80, TOWN)
    awning(c, 8, 55, 47, cloth)
    return board(c, 24, 14, what)


def restaurant():
    """THE CAPTAIN'S TABLE, seven wide and six high: the wide white house, a ship's wheel on its front, blue blinds"""
    c = port_house(7, 6, 48, (8, 24, 72, 88), (8, 88), None)
    t = Canvas(112, 96, TOWN)
    cx, cy = 55.5, 36
    for y in range(12, 62):
        for x in range(30, 82):
            u, v = x - cx, y - cy
            d, a = math.hypot(u, v), math.degrees(math.atan2(v, u)) % 45
            off = d * math.sin(math.radians(min(a, 45 - a)))
            k = None
            if 13 < d < 19.6:
                k = 'K' if d > 18.6 or d < 14 else 'y' if u + v < -6 else 'Y'
            elif d < 6:
                k = 'K' if d > 5 else 'y' if u + v < 0 else 'Y'
            elif off < 1.9 and d < 24.5:
                k = 'K' if off > 1 and d > 19 or d > 23.6 else 'Y'
            elif d <= 14:
                k = '*'
            if off < 2.6 and 5 < d < 14 and k == '*':
                k = 'K'
            if k:
                t.dot(x, y, k)
    return c, t


def port_station():
    """the station, seven wide and six high: the restaurant's boards, a clock over a glass roof, two doors' width of glass under it"""
    c = port_house(7, 6, 48, (8, 24, 72, 88), (8, 88), None)
    t = Canvas(112, 96, TOWN)
    for y in range(32, 56):                                                               # the clock
        for x in range(44, 68):
            d = math.hypot(x - 55.5, y - 43.5)
            if d < 12:
                t.dot(x, y, 'K' if d > 10.8 or x in (55, 56) and 36 < y < 45 or y in (43, 44) and 55 < x < 62 else 'R' if d > 8.6 else '*')
    for x in range(24, 88):                                                               # a roof of glass on iron
        for y in range(60, 68):
            t.dot(x, y, 'K' if y in (60, 67) or x in (24, 87) else 'i' if x % 8 == 0 else 'g' if y < 64 else 'G')
    return c, t


def lighthouse():
    """4 x 10, red and white, its lamp burning, a gallery round it, a white foot"""
    c = Canvas(64, 160, TOWN)
    for y in range(40, 144):
        l, r = (18, 45) if y < 88 else (16, 47)
        band = (y // 16) % 2
        for x in range(l, r + 1):
            k = ('rRq' if band else '*wv')[0 if x < 24 else 1 if x < 40 else 2]
            c.dot(x, y, 'K' if x in (l, r) else k)
    c.box(16, 88, 47, 91, 'K', 'w')
    c.box(8, 143, 55, 158, 'K', 'w').rect(48, 144, 54, 157, 'v').h_line(9, 54, 144, '*')
    for y in (66,):                                                                       # windows
        c.box(28, y, 35, y + 12, 'K', 'G').rect(30, y + 1, 31, y + 10, 'g')
    c.box(24, 127, 39, 158, 'K', 'i').rect(26, 129, 30, 157, 'V').dot(37, 144, 'y')
    for x in range(12, 52):                                                                  # gallery with rail
        for y in range(34, 45):
            if y in (34, 35) or y > 41 or (x - 12) % 8 in (0, 7):
                c.dot(x, y, 'K' if y in (34, 44) or x in (12, 51) else 'w' if y > 41 else '*')
    c.box(20, 16, 43, 42, 'K', 'y')                                                           # the lamp room
    for x in range(21, 43):
        for y in range(17, 34):
            d = math.hypot((x - 31.5) * .9, y - 25)
            c.dot(x, y, '*' if d < 5 else 'y' if d < 9 else 'g')
    for x in (25, 38):
        c.v_line(x, 16, 34, 'i')
    for y in range(3, 17):                                                                   # its roof
        half = 2 if y < 6 else 3 + (y - 5) * 1.1
        for x in range(int(32 - half), int(32 + half)):
            c.dot(x, y, 'K' if x in (int(32 - half), int(32 + half) - 1) or y in (3, 16) else 'r' if x < 30 else 'R' if x < 36 else 'q')
    return c


def ship():
    """the S.S. ANNE at the quay, 11 x 7, bow to the left: black hull with a red foot, two rows of portholes, white decks, a yellow funnel"""
    c = Canvas(176, 112, TOWN)
    for y in range(56, 110):
        l = int((y - 56) * .55) if y < 104 else 27
        for x in range(l, 176):
            v = y - 56
            k = 'K' if x == l or v == 0 else '*' if v < 4 else 'V' if v == 4 else 'q' if v > 50 else 'R' if v > 44 else 'r' if v == 44 else 'i' if x > l + 1 else 'V'
            c.dot(x, y, k)
    for x in range(44, 176, 16):
        for y in (68, 84):
            c.box(x, y, x + 6, y + 6, 'V', 'g').rect(x + 3, y + 3, x + 5, y + 5, 'G')
    c.rect(40, 48, 175, 55, 'w')
    for x in range(0, 176):                                                                  # rail of the deck
        if x % 8 == 0 or True:
            for y in (48, 49, 52):
                if x > 0:
                    c.dot(x, y, 'K' if y == 48 else 'v')
            if x % 8 == 1:
                c.v_line(x, 49, 55, 'v')
    for y0, l in ((16, 56), (32, 40)):                                                       # two white decks
        c.rect(l, y0, 175, y0 + 15, 'w').h_line(l - 2, 175, y0, 'K').h_line(l - 2, 175, y0 + 1, '*').h_line(l - 2, 175, y0 + 2, 'v').v_line(l, y0 + 2, y0 + 15, 'K').v_line(l + 1, y0 + 3, y0 + 15, '*')
        for x in range(l + 8, 170, 16):
            c.box(x, y0 + 6, x + 9, y0 + 13, 'V', 'G').h_line(x + 1, x + 8, y0 + 7, 'g')
    for x0 in (88, 128):                                                                     # funnels
        for x in range(x0, x0 + 24):
            for y in range(0, 17):
                k = 'K' if x in (x0, x0 + 23) or y == 0 else 'V' if y < 4 else 'R' if 6 < y < 11 else 'y' if x < x0 + 8 else 'Y'
                c.dot(x, y, k)
    for y in range(72, 112):                                                                 # the gangway, two wide, down to the quay before her
        for x in range(96, 128):
            v = y - 72
            c.dot(x, y, 'K' if x in (96, 127) or v == 0 else 'v' if v % 8 == 7 else 'V' if v % 8 == 0 else 'R' if x in (97, 98, 125, 126) and v % 8 < 6 else 'w')
    for x in range(26, 176):                                                                 # white water at her foot
        for y in range(108, 112):
            if not 96 <= x < 128 and (x + (3, 0, 5, 2)[y - 108]) % 16 < (12, 16, 9, 4)[y - 108]:
                c.dot(x, y, 'g' if y > 109 else '*')
    return c


def trawler():
    """a small fishing boat, four wide and four high: blue hull, white wheel house, mast"""
    c = Canvas(64, 64, TOWN)
    c.v_line(18, 8, 44, 'K').v_line(19, 8, 44, 'v').v_line(20, 8, 44, 'K')
    c.box(26, 24, 45, 44, 'K', '*').box(24, 18, 47, 23, 'K', 'R').h_line(25, 46, 19, 'r').box(28, 27, 34, 34, 'K', 'G').box(37, 27, 43, 34, 'K', 'G')
    for y in range(40, 60):
        v = y - 40
        l, r = 2 + int(v * v * .03) + (v > 15) * 2, 61 - int(v * .35)
        top = 40
        for x in range(l, r + 1):
            c.dot(x, y, 'K' if x in (l, r) or v == 0 or v == 19 else '*' if v < 4 else 'V' if v == 4 else 'G' if v < 14 else 'i')
    for x in range(4, 62):
        for y in range(59, 63):
            if (x + y * 5) % 8 < 6 - (y - 59) and 6 < x < 60:
                c.dot(x, y, '*' if y < 61 else 'g')
    return c


def nets():
    """nets hung to dry between two posts, floats along their hem; two wide and two high, both halves alike"""
    c = Canvas(32, 32, WALL)
    c.box(2, 4, 5, 30, 'u', 't').v_line(4, 5, 29, 'T')
    for x in range(4 + 2, 16):
        top, low = 8 + (x > 9), 24 + (x > 9)
        for y in range(top, low + 1):
            c.dot(x, y, 'u' if y == top else 'd' if (x + y) % 4 == 0 or (x - y) % 4 == 0 else 0)
        if x in (8, 9, 13, 14):
            c.rect(x, low, x, low + 2, 'P').dot(x, low, 'p')
    c.px[:, 16:] = c.px[:, :16][:, ::-1]
    return c


def quay_crane():
    """three wide and four high: an iron post, its arm and tie rod out to the left, a crate of fish on the rope; one walks under the arm"""
    c = Canvas(48, 64, TOWN)
    for i in range(34):
        c.rect(5 + i, 6 + i, 7 + i, 6 + i, 'i').dot(4 + i, 6 + i, 'K').dot(8 + i, 6 + i, 'K')
    c.rect(5, 3, 42, 5, 'K').h_line(5, 42, 4, 'v')
    c.box(37, 2, 42, 61, 'K', 'i').v_line(39, 3, 60, 'v').v_line(40, 3, 60, 'v')
    c.box(34, 46, 45, 55, 'K', 'Y').h_line(35, 44, 47, 'y')
    c.box(33, 58, 46, 63, 'K', 'i').h_line(34, 45, 59, 'v')
    c.box(3, 2, 8, 7, 'K', 'i')
    c.v_line(5, 8, 37, 'K').v_line(6, 8, 37, 'v')
    c.rect(4, 38, 7, 40, 'K').v_line(7, 41, 44, 'K').h_line(4, 6, 45, 'K').v_line(3, 43, 44, 'K')
    return c


def fish_crate():
    c = Canvas(16, 16, TOWN)
    c.box(1, 5, 14, 14, 'K', 'Y').h_line(2, 13, 10, 'i').h_line(2, 13, 6, 'y').rect(2, 3, 13, 6, 'K')
    for x in (2, 6, 10):
        c.rect(x, 3, x + 2, 5, 'g').dot(x, 4, 'G').dot(x + 2, 3, 'K')
    return c


def bollard():
    c = Canvas(16, 16, TOWN)
    return c.box(5, 5, 10, 14, 'K', 'i').box(3, 2, 12, 6, 'K', 'i').h_line(4, 11, 3, 'v')


def mine_door():
    """4 x 4, the timbered mouth of GALAR MINE NO. 2, both halves alike"""
    c = Canvas(64, 64, WALL)
    c.rect(0, 0, 63, 63, 'd')
    for y in range(64):
        for x in range(32):
            if y > 15 and x > 11:
                c.dot(x, y, 'x' if y < 52 or x < 20 - (y - 52) // 2 + 4 else 'd' if y > 57 else 'K')
            elif y > 7:
                c.dot(x, y, 'K' if x in (4, 11) else 'u' if x < 4 and (y // 4 + x // 3) % 3 == 0 else 'K' if x < 4 else 't' if x < 7 else 'T')
    c.box(0, 8, 63, 16, 'K', 'T').h_line(1, 62, 9, 't').h_line(1, 62, 15, 'u').box(1, 0, 62, 7, 'K', 'T').h_line(2, 61, 1, 't')
    for x in range(8, 64, 8):
        c.v_line(x, 1, 6, 'u')
    for y in range(8, 16):
        for x in (6, 9):
            c.dot(x, y, 'u') if y in (11, 12) else None
    c.px[:, 32:] = c.px[:, :32][:, ::-1]
    return c


def tram(x, y, near):
    """tram rails let into the cobbles: straight, or a bend"""
    side, down = near & (E | W), near & (N | S)
    if side and down and not (near & N and near & S) and not (near & E and near & W):
        cx, cy = (15.5 if near & E else -.5), (15.5 if near & S else -.5)
        d = math.hypot(x - cx, y - cy)
        for r in (4, 11.5):
            if abs(d - r) < .6:
                return 'K'
            if abs(d - r - 1) < .5:
                return '*'
        return None
    v = y if side else x
    return {3: 'K', 4: '*', 11: 'K', 12: '*'}.get(v)


def trams(s, c='x'):
    way(s, c, 'tram rails in the cobbles, one tile wide', tram, 'wall', WALL, ground='cobbles')
    for q in 'c':
        s.letters[q]['joins'] += c
    return s


def quay_things(s, grounds=('cobbles',)):
    for name, c, bank, over in (('nets', nets, 'wall', 1), ('crate of fish', fish_crate, 'town', 0), ('bollard', bollard, 'town', 0)):
        s.thing(name, [Layer(c(), bank)], over=over, grounds=grounds)
    return s


def dock(s, c='b', bank='wall'):
    """wooden planks on piles over the harbour's water"""
    from galar_bridges import boardwalk
    from grounds import BLOB, INNER
    swap = {'K': 'K', 'w': 't', 'W': 't', 'v': 'T', 'V': 'T'}

    def one(near):
        a = boardwalk(near)
        b = Canvas(16, 16, WALL)
        back = {1: 'K', 6: 't', 7: 't', 8: 'T', 9: 'u'}
        for y in range(16):
            for x in range(16):
                if a.px[y, x]:
                    b.dot(x, y, back[int(a.px[y, x])])
        return s.ground_tile([Layer(b, bank)], 0, 'water')
    blob = [one(n) for row in BLOB for n in row]
    s.letters[c] = {'name': 'planks on piles in the harbour', 'blob': blob, 'inner': {k: one(v) for k, v in INNER.items()}, 'joins': 'cS'}
    s.letters['p']['joins'] = s.letters['p'].get('joins', '') + c
    s.know('dock', blob)
    return s
