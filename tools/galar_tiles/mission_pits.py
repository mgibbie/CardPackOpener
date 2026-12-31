"""GalarMissionPits: the hall of CIRCHESTER's gym mission, a field of blown snow under a roof. Two whites, pits that lie hidden until somebody
falls in, ice, rocks under caps of snow, lamps that turn red near a pit, and drifting snow for the storm."""
import math

from canvas import Canvas
from galar_inside import oval
from galar_mission import by_neighbours, ground, hanging_banner, mission
from galar_stadium import stand_things
from grounds import cut_corner, depth, letter

SNOW = 'K 344468 * ffffff a f0f8fe b dfecfa c c4d8f0 d 98b4dc e 7090c0 f 4c68a0 g 38508c k 202c5c i c4eefc j 94d4f0 y fce078 o f09848 r d85058'
ROCK = 'K 2c3454 * ffffff a ecf4fc b c4d8f0 r b0acc8 s 8884a8 t 646488 u 484870 y fce078 o f09848 R d85058 i c0ecfc j 80c8e8 J 5090c4 m 9cc494'
FOOTPRINTS = 0x25
SLIDE = 0x20


def fresh(variant):
    """the untrodden snow: nearly plain, here and there a soft fold"""
    marks = {0: '', 1: 'b', 2: 'c'}[variant]
    def colour(x, y):
        if marks and variant == 1:
            if y == 5 and 3 <= x <= 8 or y == 6 and x in (2, 9) or y == 12 and 10 <= x <= 13:
                return 'b'
            if y == 4 and 4 <= x <= 7:
                return '*'
        if variant == 2:
            if y == 10 and 5 <= x <= 11 or y == 11 and x in (4, 12):
                return 'c'
            if y == 9 and 6 <= x <= 10:
                return '*'
        return 'a'
    return colour


def packed(x, y, near):
    """the second white: bluer, blown hard, with a soft edge that casts a thin shadow"""
    if cut_corner(x, y, near, 5):
        return None
    d, side = depth(x, y, near)
    wave = (x if side in ('n', 's') else y) % 8 in (2, 3, 4)
    if d == 0 and wave:
        return None
    if d < 2:
        return '*' if side in ('n', 'w', 'nw') else 'd' if d == 0 or not wave else 'c'
    return 'b' if y % 8 == 3 and (x + y * 3) % 16 < 6 else 'a' if False else 'c' if y == 13 and 3 < x < 10 else 'b'


def ice(x, y, near):
    """a sheet of ice in the snow: a dark rim, a lit bank, long glints"""
    if cut_corner(x, y, near, 5):
        return None
    d, side = depth(x, y, near)
    if d == 0:
        return 'd'
    if d == 1:
        return 'e' if side in ('n', 'w', 'nw', 'ne') else '*'
    if d == 2 and side in ('n', 'w', 'nw', 'ne'):
        return 'j'
    u = (x + y) % 16
    if u in (3, 4) and 3 < y < 13 or u == 7 and 6 < y < 11:
        return '*'
    return 'i' if u in (10, 11, 12) and 2 < x < 9 else 'j' if u in (0, 1) and x > 9 else 'i'


def pit(s, w, h):
    """a hole somebody fell into: broken crust round it, blue walls, dark below"""
    c = s.paper(w, h, 'snow')
    W, H = w * 16, h * 16
    cx, cy = W / 2 - .5, H / 2 - .5
    n = 7 if w == 1 else 11
    def r(x, y):
        a = math.atan2((y - cy) * W / H, x - cx)
        return math.hypot((x - cx) / (W / 2), (y - cy) / (H / 2)) / (1 - (.07 if w == 1 else .055) * (1 + math.cos(a * n + 1)))
    edge = (1.1 if w == 1 else 1.7) / W * 2
    c.fill(lambda x, y: r(x, y) < 1, 'c').fill(lambda x, y: r(x, y) < 1 - edge * .6, '*').fill(lambda x, y: r(x, y) < 1 - edge * 1.6, 'e')
    inner = 1 - edge * 2.2
    c.fill(lambda x, y: r(x, y) < inner, 'k')
    drop = 5 if h == 1 else 9
    c.fill(lambda x, y: r(x, y) < inner and r(x, y - drop) >= inner, 'f').fill(lambda x, y: r(x, y) < inner and r(x, y - drop * .5) >= inner, 'd')
    c.fill(lambda x, y: r(x, y) < inner and r(x, y - drop) >= inner and x % 7 == 3 and c.get(x, y) == c.n('f'), 'g')
    return c


def hollow(x, y):
    """snow that sags a little over a hidden pit: only who looks for it sees it"""
    r = math.hypot(x - 7.5, (y - 7.5) * 1.15)
    if 5.2 < r < 6.4:
        return 'b' if y < 6 else '*' if y > 10 else 'a'
    return 'b' if r < 4.4 and (x + y) % 2 == 0 or r < 3 else 'a'


def boulder(s):
    """a grey rock under a cap of snow, two wide and two high"""
    c = s.paper(2, 2, 'rock')
    body = lambda k: lambda x, y: oval(15.5, 17, 14.6 - k, 13 - k)(x, y) and y < 29 - k
    c.fill(oval(16.5, 28, 15, 3.4), 'b')
    c.fill(body(0), 'K').fill(body(1), lambda x, y: 'r' if x + y * .6 < 20 else 's' if x + y * .5 < 33 else 't')
    stroke(c, 9, 18, 13, 29, 't'), stroke(c, 20, 16, 23, 22, 'u'), stroke(c, 23, 22, 20, 28, 'u')
    cap = lambda k: lambda x, y: oval(15, 11, 13.6 - k, 9 - k)(x, y) and y < 13 - k + 2.4 * math.sin(x * .7)
    return c.fill(cap(0), 'K').fill(cap(1), lambda x, y: 'b' if x + y > 30 or y > 12 else '*' if x + y < 22 else 'a')


def stone(s):
    c = s.paper(1, 1, 'rock')
    c.fill(oval(7.5, 9, 7, 6), 'K').fill(oval(7.5, 9, 6, 5), lambda x, y: 'r' if x < 6 else 's' if x < 11 else 't')
    return c.fill(oval(7, 6, 6, 3.6), 'K').fill(oval(7, 5.8, 5, 2.6), '*').h_line(5, 10, 8, 'b')


def spikes(s):
    """three spikes of ice, two wide and two high"""
    c = s.paper(2, 2, 'rock').fill(oval(16, 28.5, 15, 3), 'b')
    for x, top, w, foot in ((22, 9, 5, 27), (8, 12, 5, 28), (15, 1, 6, 30)):
        for y in range(top, foot + 1):
            k = (y - top) / (foot - top) * w
            c.h_line(round(x - k), round(x + k), y, 'K')
            if k >= 1.4:
                c.h_line(round(x - k) + 1, x - 1, y, 'i').h_line(x, round(x + k) - 1, y, 'J' if k > 3 else 'j')
                c.dot(round(x - k) + 1, y, '*')
        c.h_line(round(x - w), round(x + w), foot, 'K').v_line(x, top + 6, foot - 1, 'j')
    return c


def drift(s):
    """a heap of blown snow, two wide and one high"""
    c = s.paper(2, 1, 'rock')
    f = lambda k: lambda x, y: y > 4 + k + 5 * abs(math.sin(x / 31 * math.pi) - 1) + 1.6 * math.sin(x * .45) and y < 15 - k and k - 1 < x < 32 - k
    return c.fill(f(0), 's').fill(f(1), lambda x, y: '*' if y < 9 else 'a' if y < 12 else 'b')


def lamp(s, lit):
    """a pole in the snow with a lamp on it: dark far from a pit, amber near one, red beside it; one wide and two high"""
    c = s.paper(1, 2, 'rock')
    c.box(6, 14, 9, 29, 'K', 's').v_line(7, 15, 28, 'r')
    for y in (18, 24):
        c.rect(6, y, 9, y + 2, 'R').v_line(6, y, y + 2, 'K').v_line(9, y, y + 2, 'K')
    c.fill(oval(7.5, 29, 6, 2.6), 's').fill(oval(7.5, 28.6, 5, 2), 'a')
    tone = {'dark': 'tu', 'amber': 'yo', 'red': 'oR'}[lit]
    if lit != 'dark':
        for a in range(0, 360, 45):
            x, y = 7.5 + 7.6 * math.cos(math.radians(a)), 7.5 + 7.6 * math.sin(math.radians(a))
            c.dot(round(x), round(y), tone[0]).dot(round(7.5 + 6.6 * math.cos(math.radians(a))), round(7.5 + 6.6 * math.sin(math.radians(a))), tone[0])
    c.fill(oval(7.5, 7.5, 5.6, 5.6), 'K').fill(oval(7.5, 7.5, 4.6, 4.6), tone[1]).fill(oval(7, 7, 3.2, 3.2), tone[0]).rect(5, 5, 6, 6, 's' if lit == 'dark' else '*')
    return c.box(4, 12, 11, 15, 'K', 't').h_line(5, 10, 13, 's')


def hum(s, strong):
    """rings in the snow where the rod hums: a mark a script lays under the player's feet"""
    c = s.paper(1, 1, 'snow')
    tone = 'r' if strong else 'o'
    r = lambda x, y: math.hypot(x - 7.5, (y - 7.5) * 1.3)
    c.fill(lambda x, y: 5.9 < r(x, y) < 7.7 and (strong or abs(x - 7.5) > 4), tone)
    return c.fill(lambda x, y: 2.7 < r(x, y) < 4.3, tone if strong else 'y')


def cannon(s):
    """the machine that blows the snow, two wide and three high"""
    c = s.paper(2, 3, 'rock').fill(oval(15.5, 45, 14, 2.6), 'b')
    for a, b in ((7, 3), (24, 28)):
        stroke(c, 15, 30, a, 45, 'K', 3), stroke(c, 15, 30, a, 45, 's', 1)
    c.box(12, 26, 19, 45, 'K', 's').v_line(13, 27, 44, 'r')
    c.fill(oval(15.5, 16, 15, 14.6), 'K').fill(oval(15.5, 16, 14, 13.6), 'm').fill(lambda x, y: oval(15.5, 16, 14, 13.6)(x, y) and x + y > 38, 't')
    c.fill(oval(15.5, 16, 11, 10.6), 'K').fill(oval(15.5, 16, 10, 9.6), 'u')
    for a in range(0, 360, 60):                                           # the blades
        t = math.radians(a + 15)
        c.fill(lambda x, y: oval(15.5, 16, 9.4, 9)(x, y) and abs((x - 15.5) * math.sin(t) - (y - 16) * math.cos(t)) < 1.7 and (x - 15.5) * math.cos(t) + (y - 16) * math.sin(t) > 0, 'r')
    c.fill(oval(15.5, 16, 3.4, 3.4), 'K').fill(oval(15.5, 16, 2.4, 2.4), 'y')
    return c.fill(oval(15.5, 4, 9, 3), 'K').fill(oval(15.5, 3.8, 8, 2), '*')


def bank_of_snow(s):
    """a wall of cut snow blocks, by its neighbours: one tile, its face to the south"""
    def draw(near):
        n, e, south, w = near & 1, near & 2, near & 4, near & 8
        c = Canvas(16, 16, s.alphabet['rock'][0])
        x0, x1 = 0 if w else 1, 15 if e else 14
        c.rect(x0, 0, x1, 15, 'a')
        if not n:
            c.h_line(x0, x1, 0, 'K').h_line(x0, x1, 1, '*')
        if not south:
            c.rect(x0, 8, x1, 14, 'i').h_line(x0, x1, 8, 's').h_line(x0, x1, 11, 'j').h_line(x0, x1, 15, 'K').h_line(x0, x1, 14, 'j')
            c.v_line(7, 9, 10, 'j').v_line(3, 12, 14, 'j').v_line(12, 12, 14, 'j')
        else:
            c.h_line(x0 + 1, x1 - 1, 9, 'b')
        if not w:
            c.v_line(1, 0, 15, 'K').v_line(2, 1, 14 if south else 7, '*')
        if not e:
            c.v_line(14, 0, 15, 'K').v_line(13, 1, 14 if south else 7, 'b')
        return c
    return draw


def blown(variant):
    """snow over the ground in the storm: long streaks from W to E"""
    def colour(x, y):
        streaks = (((2, 1, 12, '*'), (3, 3, 15, 'c'), (7, 6, 15, 'd'), (6, 7, 15, '*'), (12, 0, 9, 'c'), (11, 0, 7, '*')),
                   ((1, 6, 15, 'c'), (5, 0, 8, 'd'), (4, 0, 9, '*'), (9, 4, 14, 'c'), (13, 7, 15, 'd'), (12, 6, 15, '*')),
                   ((3, 0, 5, 'c'), (8, 2, 13, 'c'), (7, 3, 12, '*')))[variant]
        for v, a, b, t in streaks:
            if y == v and a <= x <= b:
                return t
        return 'b'
    return colour


def whirl(s):
    """a gust that carries snow, three wide and two high: drawn over the player"""
    c = s.paper(3, 2, 'snow')
    for y0, x0, x1, amp, wide in ((5, 4, 40, 3, 2), (11, 10, 47, 2.6, 3), (18, 0, 36, 3, 3), (25, 12, 46, 2, 2)):
        for x in range(x0, x1):
            y = int(y0 + amp * math.sin(x * .17 + y0))
            thick = max(1, round(wide * math.sin((x - x0 + .5) / (x1 - x0) * math.pi) + .3))
            c.v_line(x, y, y + thick - 1, '*').dot(x, y + thick, 'd')
    for x, y in ((5, 10), (21, 2), (42, 4), (12, 16), (29, 15), (43, 20), (5, 26), (25, 29), (36, 30)):
        c.rect(x, y, x + 1, y + 1, '*')
    return c


def stroke(c, x0, y0, x1, y1, tone, wide=1):
    """a straight stroke, `wide` pixels thick"""
    n = max(abs(x1 - x0), abs(y1 - y0), 1)
    for i in range(n + 1):
        x, y = round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n)
        c.rect(x - wide // 2, y - wide // 2, x - wide // 2 + wide - 1, y - wide // 2 + wide - 1, tone)
    return c


def way_flag(s):
    """a small flag that marks a way already tried, one wide and one high"""
    c = s.paper(1, 1, 'rock')
    c.v_line(6, 1, 14, 'K').v_line(7, 1, 14, 'r')
    c.fill(lambda x, y: 8 <= x <= 14 and abs(y - 5) <= (14 - x) * .6 + 1, 'K').fill(lambda x, y: 8 <= x <= 12 and abs(y - 5) <= (13 - x) * .6, 'R')
    return c.h_line(4, 9, 15, 's')


def make(general):
    del general
    s, kind = mission('Pits', 'Circhester', {'snow': SNOW, 'rock': ROCK})
    a = [s.square('snow', fresh(i), FOOTPRINTS) for i in (0, 1, 2)]
    s.letters['.'] = {'name': 'snow', 'fill': [a[0], a[0], a[1], a[0], a[0], a[0], a[2], a[0]]}
    ground(s, 'snow', a[0], s.square('snow', lambda x, y: 'c'))
    s.letters[','] = letter(s, 'hard snow, the second white, 2 by 2 or more', 'snow', s.alphabet['snow'][0], packed, behaviour=FOOTPRINTS, ground='snow')
    s.letters['z'] = letter(s, 'ice that slides, 2 by 2 or more', 'snow', s.alphabet['snow'][0], ice, behaviour=SLIDE, ground='snow')
    s.letters['p'] = {'name': 'snow that sags over a hidden pit: a script fells who steps on it', 'fill': [s.square('snow', hollow, FOOTPRINTS)]}
    b = [s.square('snow', blown(i), FOOTPRINTS) for i in (0, 1, 2)]
    s.letters['~'] = {'name': 'snow in the storm', 'fill': [b[0], b[2], b[1], b[2], b[0], b[1], b[2]]}
    ground(s, 'storm', b[2], s.square('snow', lambda x, y: 'c'))
    s.letters['B'] = by_neighbours(s, 'rock', bank_of_snow(s), 'wall of snow blocks', 'snow')
    hard = s.letters[',']['blob'][4]
    ground(s, 'hard snow', hard, hard)
    both, all_ = ['snow', 'storm'], ['snow', 'storm', 'hard snow']
    s.put('open pit', pit(s, 1, 1), all_, solid=[[0]], free=1, shadow=False)
    s.put('great open pit', pit(s, 2, 2), all_, solid=[[0, 0]] * 2, free=2, shadow=False)
    s.put('rock', boulder(s), all_, shadow=False)
    s.put('stone', stone(s), all_, shadow=False)
    s.put('spikes of ice', spikes(s), both, shadow=False)
    s.put('drift', drift(s), both, shadow=False)
    for lit in ('dark', 'amber', 'red'):
        s.put('lamp, ' + lit, lamp(s, lit), both, over=1, shadow=False)
    s.put('hum, faint', hum(s, False), all_, free=1, shadow=False)
    s.put('hum, strong', hum(s, True), all_, free=1, shadow=False)
    s.put('snow cannon', cannon(s), both, over=1, shadow=False)
    s.put('gust', whirl(s), ['storm'], over=2, shadow=False)
    s.put('small flag', way_flag(s), all_, free=1, shadow=False)
    stand_things(s, kind, 'snow', False)
    hanging_banner(s, kind)
    return s, NOTES


NOTES = """GalarMissionPits: the hall of CIRCHESTER's gym mission, three fields. Primary Building: sheet ["hoenn","GalarMissionPits","Building"]. The stands (H A a E e V | _ W i u j) and their stamps are those of GalarPitch: tunnel, south tunnel and side tunnels are the doors.
. snow; , hard snow, the second white; p snow that sags a little over a hidden pit (plain to the engine: the script fells who steps on it and lays 'open pit'); z ice that slides (behaviour 20); ~ snow in the storm; B wall of snow blocks, 1 thick, by its neighbours.
Stamps, each also '.. on storm' (pits, rock, stone, hum and flag also '.. on hard snow'): open pit 1x1, great open pit 2x2, rock 2x2, stone 1x1, spikes of ice 2x2, drift 2x1, lamp dark / amber / red 1x2 (the script changes them as the rod hums), hum faint / strong 1x1 (laid under the feet), snow cannon 2x3, small flag 1x1; gust 3x2 only in the storm, drawn over the player."""
