"""GalarMissionFarm: the field under a roof where TURFFIELD's gym lets its guests herd WOOLOO: four stretches of turf one above the other,
walls of dry stone, gates of hay, a pen with white rails at the end. The stands are those of the stadium."""
import math

from build import Layer
from galar_farm import HAY_COLOURS, bales, cart, churns, haystack, round_bale, straw, trough
from galar_inside import oval
from galar_mission import by_neighbours, ground, hanging_banner, mission, recoloured
from galar_stadium import stand_things
from galar_things import WALL, dry_wall, rail_fence
from grounds import letter

TURF = 'l a4dc7c t 8ccc68 d 70b054 D 4c8844 K 2c4434 E d0a470 e b4845c g 8c6448 a e0dcc8 b c0baa8 c 969084 f 645e60 w ffffff W d4e4d0 s f0dc98'
WALLS = '46444e ece8dc d0cbbe b2aca2 908a86 6c6868 a6c274 6e9250 d2a676 a67a4e 6c4a38 ffffff dce4ec a4b0c4 26222f'.split()      # the lilac of galar_things is white paint here
HAY = 'K 4c3a30 s fbecb0 S f0d27c h d8ae56 H b4843c d 8a6030 t b88c5c T 8c6440 u 624430 * ffffff b 8cc4e0 B 5488b4 i c4ccd4 I 8c96a4 r cc5448'


def turf(variant):
    """short grass, mown in broad bands; now and then a tuft or two daisies"""
    marks = {0: (), 1: ((4, 5), (11, 11)), 2: ((9, 4),), 3: ((3, 10),)}[variant]
    def colour(x, y):
        for a, b in marks:
            if (x - a, y - b) in ((0, 0), (0, 1), (2, 0), (2, 1), (1, 1), (1, 2)):
                return 'd' if (x - a, y - b) != (1, 2) else 'D'
        if variant == 3 and (x, y) in ((11, 4), (12, 5), (10, 5), (11, 6)):
            return 'w'
        if variant == 3 and (x, y) == (11, 5):
            return 's'
        return 'l' if variant == 2 and (x, y) in ((3, 12), (4, 12), (4, 13)) else 't'
    return colour


COURSES = ((0, 5, (0, 9)), (5, 11, (4, 13)), (11, 16, (1, 7)))       # rows of dry stones and where one ends: a pattern of sixteen by sixteen


def stones(x, y):
    for n, (a, b, joints) in enumerate(COURSES):
        if a <= y < b:
            if y == b - 1:
                return 'f' if (x + n) % 7 else 'c'
            if x in joints:
                return 'f'
            left = min((x - j) % 16 for j in joints)
            shade = 'c' if (n * 2 + sum(x > j for j in joints)) % 5 == 1 else 'b'
            return 'a' if y == a and left > 1 or left == 1 and shade == 'b' and y < b - 2 else 'c' if y == b - 2 and shade == 'b' and left > 4 else shade


def terrace_top(x, y):
    lip = 4 + (1, 1, 2, 1, 0, 0, 1, 2, 2, 1, 0, 1, 1, 0, 0, 1)[x]
    return 't' if y < 2 else 'l' if y == 2 else 'd' if y < lip else 'D' if y == lip else 'f' if y == lip + 1 else stones(x, y)


def terrace_low(x, y):
    if y > 12:
        return 'K' if y == 13 else 'D' if y == 14 or x % 5 in (0, 3) else 'd'
    return stones(x, y)


def ramp(s):
    """a slope of trodden earth in the gap of a terrace, four wide and two high, with laths across for the feet; walls at both sides"""
    c = s.paper(4, 2, 'turf')
    c.fill(lambda x, y: 6 <= x <= 57, lambda x, y: 'E' if y < 3 else 'g' if y % 8 == 6 else 'e' if y % 8 == 7 or (x * 5 + y * 3) % 23 == 0 else 'E')
    c.fill(lambda x, y: 6 <= x <= 57 and y >= 30, lambda x, y: 't' if (x * 3 + y) % 7 < 3 else 'd')
    for x0 in (0, 58):
        c.fill(lambda x, y: x0 <= x <= x0 + 5 and y <= 29, lambda x, y: 'K' if x in (x0, x0 + 5) or y in (0, 29) else 'a' if y < 14 and x < x0 + 3 else 'b' if y < 14 else 'f' if y == 14 else 'c' if (x + y) % 6 else 'f')
        c.fill(lambda x, y: x0 <= x <= x0 + 5 and y > 29, 'D')
    return c.v_line(6, 0, 29, 'g').v_line(57, 0, 29, 'e')


def gate_of_bales(s, whole=True):
    """across the head of a ramp, four wide and two high: three rolled bales with a small one on top; or only straw that one walks through"""
    c = s.paper(4, 2, 'hay')
    if whole:
        one = round_bale()
        for x in (0, 32):
            c.paste(one, x, 0)
        return c
    for x in range(64):
        for y in range(32):
            a, b = (x - 31.5) / 31, (y - 19) / 11.5
            d = math.hypot(a, b) + .13 * math.sin(x * 1.3 + y) + .1 * math.sin(y * 2.1 - x * .7)
            if d < .62:
                c.dot(x, y, 'h' if (x * 3 + y * 5) % 11 == 0 else straw(x, y))
            elif d < .98 and (x * 5 + y * 7 + x // 3) % 5 < 2:
                c.dot(x, y, 'S' if (x + y) % 3 else 'h')
    for x, y in ((5, 6), (52, 4), (44, 25), (12, 25)):               # a tuft that flew off
        c.h_line(x, x + 5, y, 'S').h_line(x + 1, x + 3, y - 1, 's').h_line(x + 1, x + 5, y + 1, 'H')
    return c


def lying(s, wide, high):
    """straw on the floor of the pen, thin at its edge"""
    def colour(x, y, near):
        d = min([far for bit, far in ((1, y), (4, 15 - y), (8, x), (2, 15 - x)) if not near & bit] or [99])
        k = (x * 5 + y * 3 + (x // 4) * (y // 3)) % 11
        if d < 3 + (x * 3 + y * 5) % 4 - 1 and (d == 0 or (x * 7 + y * 5) % 3):
            return 't' if d else None
        return 's' if k in (0, 5) else 'h' if k == 8 and y % 4 == 1 else 'S'
    return colour


def count_board(s):
    """over the stand, six wide and four high: how many sheep are in. A ball of wool with a face, and lamps in a row, some lit"""
    c = s.paper(6, 4, 'flag')
    c.box(2, 3, 93, 60, 'K', 'V').h_line(3, 92, 4, 'v').h_line(3, 92, 5, 'v').rect(3, 57, 92, 59, 'k').box(6, 8, 89, 54, 'K', 'd')
    c.fill(lambda x, y: 7 <= x <= 88 and 9 <= y <= 53 and (x + y) % 16 < 7, 'm')
    lobes = [(31 + 11 * math.cos(t * math.tau / 9), 30 + 10.5 * math.sin(t * math.tau / 9), 6.6) for t in range(9)] + [(31, 30, 12)]
    wool = lambda grow: lambda x, y: any(math.hypot(x - a, y - b) <= r + grow for a, b, r in lobes)
    c.fill(wool(1), 'K').fill(wool(0), lambda x, y: 'w' if x + y > 72 else '*')
    for a, b, r in lobes[:9]:
        c.fill(lambda x, y: r - 2.2 < math.hypot(x - a, y - b) < r - 1.2 and math.hypot(x - 31, y - 30) < 13 and x + y > a + b, 'v')
    c.fill(oval(31, 33, 7.4, 7.8), 'K').fill(oval(31, 33, 6.4, 6.8), 'V').fill(oval(30, 30, 3.5, 2.4), 'v').rect(27, 31, 28, 34, '*').rect(34, 31, 35, 34, '*').dot(28, 33, 'K').dot(34, 33, 'K').h_line(29, 33, 37, 'K')
    for sx in (1, -1):                                                # its curled plaits
        c.fill(oval(31 + sx * 14, 38, 4.2, 5), 'K').fill(oval(31 + sx * 14, 38, 3.2, 4), 'k')
    for j in range(4):
        for i in range(5):
            x, y, lit = 57 + i * 6, 14 + j * 9, j * 5 + i < 13
            c.rect(x, y, x + 4, y + 6, 'K').rect(x + 1, y + 1, x + 3, y + 5, 'y' if lit else 'k')
            if lit:
                c.dot(x + 1, y + 1, '*')
    return c


def make(general):
    del general
    s, kind = mission('Farm', '', {'turf': TURF, 'hay': HAY, 'wall': (WALL, WALLS)})
    plain = s.square('turf', turf(0))
    s.letters['.'] = {'name': 'turf', 'fill': [plain, plain, plain, plain, s.square('turf', turf(1)), plain, plain, s.square('turf', turf(2)), plain, plain, s.square('turf', turf(3))]}
    mown = s.square('turf', lambda x, y: 'l' if (x, y) not in ((3, 6), (4, 6), (11, 12), (12, 12)) else 't')
    s.letters[':'] = {'name': 'turf, a lighter band where the mower went the other way', 'fill': [mown]}
    ground(s, 'turf', plain, s.square('turf', lambda x, y: 'd' if turf(0)(x, y) == 't' else 't'))
    ground(s, 'light turf', mown)
    a, b, c = s.square('turf', terrace_top), s.square('turf', stones), s.square('turf', terrace_low)
    s.letters['T'] = {'name': 'terrace: turf that ends in a dry-stone wall, 2 rows or more', 'solid': True, 'edges': True, 'joins': '?', 'blob': [a] * 3 + [b] * 3 + [c] * 3, 'thin': {'v': [a, b, c], 'h': [a] * 3, 'one': a}}
    s.under['terrace', 'open'] = s.under['terrace', 'floor'] = s.words(b)
    s.letters['w'] = by_neighbours(s, 'wall', dry_wall, 'dry-stone wall on the turf', 'turf', joins='T')
    s.letters['x'] = by_neighbours(s, 'wall', lambda near: recoloured(rail_fence(near), WALL, 'tp TP uQ'), 'white rails of the pen', 'turf')
    s.letters['x']['joins'] = 'wT'
    s.letters['*'] = letter(s, 'straw on the ground', 'hay', s.alphabet['hay'][0], lying(s, 1, 1), ground='turf')
    s.under['straw', 'open'] = s.under['straw', 'floor'] = s.words(s.letters['*']['blob'][4])
    s.put('ramp', ramp(s), ['turf'], free=2, shadow=False)
    s.put('gate of bales', gate_of_bales(s), ['turf', 'light turf'], shadow=False)
    s.put('gate of bales, broken', gate_of_bales(s, False), ['turf', 'light turf'], free=2, shadow=False)
    for name, c in (('round bale', round_bale()), ('square bales', bales()), ('cart', cart()), ('trough', trough()), ('churns', churns()), ('haystack', haystack())):
        c.bank = 'hay'
        s.put(name, c, ['turf', 'light turf', 'straw'] if c.w < 48 else ['turf', 'light turf'], over=1 if c.h > 32 else 0, shadow=False)
    stand_things(s, kind, 'turf', False)
    s.put('board of sheep', count_board(s), ['roof'], rows=['top', 'mid', 'low', 'open'])
    hanging_banner(s, kind)
    return s, NOTES


NOTES = """GalarMissionFarm: the field of TURFFIELD's gym mission, indoors. Primary Building: sheet ["hoenn","GalarMissionFarm","Building"]. The stands (H A a E e V | _ W i u j) and their stamps are those of GalarPitch.
. turf (: a lighter band); T the terrace between two stretches: rows of T from the edge of one stand to that of the other (the w at the side stops for it), 2 high, with a gap of 4 for 'ramp' 4x2; right N of the ramp stands 'gate of bales' 4x2, or 'gate of bales, broken' 4x2, which is walked on. w dry-stone wall and x white rails go by their neighbours; * straw lying in the pen. Walls and rails stand on plain turf only; what lies about has its look 'on light turf' and 'on straw'.
'board of sheep' 6x4: two rows of roof, two of crowd. Start: 'south tunnel'; finish: 'tunnel' in the N wall."""
