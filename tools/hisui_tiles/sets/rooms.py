"""HisuiRooms: the homes of JUBILIFE VILLAGE, the six quarters of the corps, the farm house and the hall where one trains. Its shops are a
set of their own (shops)."""
import math

import hisui_home as home
from hisui_home import MATS, room
from hisui_inside import ball, banked, ellipse, futon, line, polygon, sheet


def sashes(q):
    """three sashes on hooks, 2 x 2, in the colour of their corps"""
    c = sheet(2, 2, 'cloth')
    c.box(1, 9, 30, 12, 'K', 'S').h_line(2, 29, 10, 's')
    for k, x in enumerate((3, 12, 21)):
        h = (25, 24, 26)[k]
        c.rect(x, 12, x + 7, h, 'K').rect(x + 1, 12, x + 6, h - 1, q[0]).v_line(x + 3, 14, h - 1, q[1]).v_line(x + 6, 13, h - 1, q[1]).h_line(x + 1, x + 6, h - 2, 's').rect(x + 3, 9, x + 4, 12, 'K')
    return c


def pinned_map():
    """a map of the land on the wall, 3 x 2, full of pins and threads"""
    c = sheet(3, 2, 'wood')
    c.box(1, 6, 46, 28, 'K', 'w').h_line(2, 45, 7, '*').h_line(2, 45, 27, 'v')
    land = lambda x, y: ((x - 23) / 17) ** 2 + ((y - 17) / 8.4) ** 2 < 1 + .28 * math.sin(math.atan2(y - 17, x - 23) * 5)
    c.fill(lambda x, y: 3 <= x <= 44 and 8 <= y <= 26 and land(x, y), lambda x, y: 'V' if not land(x + 1, y) or not land(x, y + 1) else 'v')
    line(c, 14, 20, 21, 12, .5, 'c'), line(c, 21, 12, 32, 17, .5, 'c'), line(c, 32, 17, 26, 23, .5, 'c')
    for x, y in ((13, 19), (20, 11), (32, 16), (26, 22), (9, 14), (37, 21), (28, 11)):
        c.rect(x, y, x + 1, y + 1, 'r').dot(x + 1, y + 2, 'R')
    return c


def scratches():
    """three marks of small claws in the plaster, low down"""
    c = sheet(1, 1, 'wood')
    for x in (3, 7, 11):
        line(c, x + 2, 1, x - 1, 7, .5, 'V'), c.dot(x + 1, 3, 't').dot(x, 5, 't')
    return c


def radishes(w=3):
    """radishes hung to dry in a row from the beam, 3 x 2"""
    c = sheet(w, 2, 'glass')
    c.h_line(0, w * 16 - 1, 7, 'K').h_line(0, w * 16 - 1, 8, 'Y')
    for k in range(w * 2):
        x, y = 1 + k * 8, 9 + (k * 5 % 3)
        c.rect(x + 2, y, x + 3, y + 1, 'K').art(x, y + 1, [' G  G ', 'gGggGg', 'KgGGgK', ' KggK '])
        c.fill(lambda a, b: y + 4 <= b <= y + 16 and abs(a - x - 2.5) <= 3.4 - max(0, b - y - 9) * .42, 'K').fill(lambda a, b: y + 5 <= b <= y + 15 and abs(a - x - 2.5) <= 2.4 - max(0, b - y - 9) * .4, lambda a, b: 'v' if a > x + 3 else '*')
    return c


def folded():
    """a window whose sill is full of folded paper: cranes, a boat, a flower, 3 x 2"""
    c = home.window(3)
    for x, t in ((4, '*v'), (18, 'rR'), (32, 'cC')):
        polygon(c, ((x, 17), (x + 6, 24), (x - 1, 25)), 'K'), polygon(c, ((x + 1, 25), (x + 11, 16), (x + 9, 25)), 'K')
        c.dot(x + 1, 20, t[0]).rect(x + 1, 22, x + 4, 23, t[0]).dot(x + 9, 19, t[0]).rect(x + 7, 20, x + 9, 21, t[0]).rect(x + 5, 22, x + 9, 23, t[1])
    return c


def bell():
    """a small bell of glass on a thread, a strip of paper under it"""
    c = sheet(1, 2, 'glass')
    c.v_line(7, 6, 10, 'K')
    c.fill(lambda x, y: ((x - 7) / 5) ** 2 + ((y - 14) / 5) ** 2 <= 1 and y <= 16, 'K').fill(lambda x, y: ((x - 7) / 4) ** 2 + ((y - 14) / 4) ** 2 <= 1 and y <= 15, lambda x, y: '*' if x < 6 and y < 14 else 'A' if y < 15 else 'r')
    return c.v_line(7, 17, 19, 'K').box(5, 19, 9, 27, 'K', 'w').rect(7, 21, 7, 25, 'r')


def river_window():
    """a window that stands open: the river goes by, 3 x 2"""
    c = sheet(3, 2, 'glass')
    c.box(1, 7, 46, 25, 'K', 'Y').h_line(2, 45, 8, 'y').box(4, 10, 43, 23, 'K', 'a')
    c.rect(5, 13, 42, 14, 'G').h_line(5, 42, 12, 'g').rect(5, 15, 42, 22, 'b').h_line(5, 42, 15, 'B')
    for x, y, n in ((7, 17, 6), (20, 18, 8), (33, 17, 6), (12, 20, 7), (28, 21, 7)):
        c.h_line(x, x + n, y, 'A')
    return c.rect(23, 11, 24, 22, 'Y').v_line(22, 11, 22, 'K').v_line(25, 11, 22, 'K').h_line(0, 47, 26, 'K').h_line(1, 46, 27, 'y').h_line(0, 47, 28, 'K')


def bed(quilt):
    return futon(sheet(1, 2, 'cloth'), 0, 1, quilt, w=16, h=30)


def folded_bed():
    """bedding put away: a pile of quilts, the pillow on top"""
    c = sheet(1, 1, 'cloth')
    for y, q in ((9, 'bB'), (5, 'rR')):
        c.box(0, y, 15, y + 5, 'K', q[0]).h_line(1, 14, y + 4, q[1]).h_line(1, 14, y + 1, 's')
    return c.box(2, 1, 13, 6, 'K', '*').h_line(3, 12, 5, 'v')


def poles():
    """long poles leaning in the corner, 1 x 3"""
    c = sheet(1, 3, 'wood')
    for x, y, a in ((3, 6, 5), (7, 3, 8), (12, 8, 10)):
        line(c, x, y, a, 44, 1.5, 'K'), line(c, x, y, a, 43, .6, 'H')
        c.fill(lambda p, q: y - 3 <= q <= y + 4 and abs(p - x) <= 2.4 - abs(q - y) * .5, 'K').dot(x, y - 1, 'w').dot(x, y, 'v').dot(x, y + 1, 'v')
    return c


def boxes():
    """two flat boxes with labels, 1 x 1"""
    c = sheet(1, 1, 'wood')
    for y in (1, 8):
        c.box(0, y, 15, y + 6, 'K', 'T').h_line(1, 14, y + 1, 'H').rect(5, y + 2, 10, y + 4, 'w').h_line(6, 9, y + 3, 'V')
    return c


def dummy(kind):
    """a POKéMON of wood to train against, on a post, rope round its body, 1 x 2 (the big one 2 x 2)"""
    big = kind == 'big'
    c = sheet(2 if big else 1, 2, 'wood')
    m = 15.5 if big else 7.5
    c.rect(int(m - 1), 22, int(m + 2), 28, 'K').box(int(m - (8 if big else 5)), 27, int(m + (9 if big else 6)), 30, 'K', 't')
    if big:
        for d in (-1, 1):
            polygon(c, ((m + 11 * d, 0), (m + 13 * d, 9), (m + 6 * d, 9)), 'K'), polygon(c, ((m + 10.7 * d, 3), (m + 11.5 * d, 9), (m + 7 * d, 9)), 'I')
            ball(c, m + 12 * d, 18, 3.6, 'HHTt', 'K')
        ellipse(c, m, 16, 12.5, 10, 'K'), ellipse(c, m, 16, 11.5, 9, lambda x, y, d: 'I' if x + y < -9 else 'H' if x + y < 6 else 'T')
        c.rect(10, 12, 12, 14, 'K').rect(19, 12, 21, 14, 'K').dot(11, 12, 'w').dot(20, 12, 'w').h_line(11, 20, 18, 'K').rect(12, 19, 13, 20, 'w').rect(18, 19, 19, 20, 'w')
        for y in (21, 23):
            c.fill(lambda x, y_: y_ == y and c.get(x, y_) not in (0, 1), 'v')
    elif kind == 'ears':
        for d in (-1, 1):
            polygon(c, ((m + 5.5 * d, 0), (m + 6.5 * d, 5), (m + 2 * d, 11), (m + d, 7)), 'K'), line(c, m + 5 * d, 2.4, m + 3 * d, 8, .8, 'H')
        ball(c, m, 14, 7.2, 'IHTt', 'K')
        c.rect(4, 12, 5, 13, 'K').rect(10, 12, 11, 13, 'K').rect(7, 15, 8, 15, 'K').dot(3, 15, 'r').dot(12, 15, 'r')
        c.h_line(2, 13, 18, 'v').h_line(3, 12, 20, 'v')
    else:
        polygon(c, ((m, -1), (m + 3, 7), (m - 3, 7)), 'K'), c.v_line(7, 3, 7, 'w').v_line(8, 3, 7, 'v')
        for d in (-1, 1):
            ball(c, m + 6 * d, 15, 2.2, 'HTtt', 'K')
        ball(c, m, 14, 7, 'HTTt', 'K')
        c.rect(4, 11, 6, 12, 'K').rect(9, 11, 11, 12, 'K').dot(5, 11, 'y').dot(10, 11, 'y').h_line(5, 10, 15, 'K').dot(6, 16, 'w').dot(9, 16, 'w').h_line(3, 12, 19, 'v').h_line(4, 11, 21, 'v')
    return c


def ring(w=8, h=6):
    """a white ring painted on the boards"""
    c = sheet(w, h, 'cloth')
    cx, cy = w * 8 - .5, h * 8 - .5
    q = lambda x, y, r: ((x - cx) / (cx - r)) ** 2 + ((y - cy) / (cy - r)) ** 2 <= 1
    return c.fill(lambda x, y: q(x, y, 1) and not q(x, y, 5), lambda x, y: 'w' if not q(x, y, 2) and min(x, 127 - x) % 5 == 0 else '*')


def rack():
    """wooden swords and staffs on the wall, 3 x 2"""
    c = sheet(3, 2, 'wood')
    for x in (5, 41):
        c.box(x, 9, x + 3, 27, 'K', 't')
    for y, t in ((11, 'H'), (17, 'T'), (23, 'H')):
        c.rect(1, y, 46, y + 2, 'K').h_line(2, 45, y + 1, t).rect(10, y - 1, 11, y + 3, 'K').h_line(3, 9, y + 1, 'r')
    return c


def make(general):
    s = room('Rooms')
    A, P = ['plaster', 'planks'], ['plaster']
    home.common(s)
    s.put('sunken hearth', [home.hearth(), home.fire()], ['plaster', MATS], 0, note='its middle tile burns: it will move')
    s.put('stove', home.stove(), A, 1, note='fire behind its doors: it will move')
    s.put('shelf with bowls', home.kitchen_shelf(), A, 2)
    s.put('chest of drawers', home.chest(), A, 1)
    s.put('chest', home.trunk(), P, 0)
    s.put('mirror', home.mirror(), P, 0, over=1, rows=['floor', 'open'], note='it stands right under the wall')
    for kind, name in (('tea', 'low table with tea'), ('bowls', 'low table with bowls'), ('seeds', 'low table with trays of seeds'), ('model', 'low table with the village in wood'), ('papers', 'low table with papers')):
        s.put(name, home.low_table(kind), ['plaster', MATS] if kind in ('tea', 'papers') else P, 0)
    colours = {'SURVEY': ('bB', 'cloth'), 'SECURITY': ('rR', 'cloth'), 'AGRICULTURE': ('rR', 'cloth2'), 'SUPPLY': ('bB', 'cloth2'), 'CONSTRUCTION': ('rR', 'cloth3'), 'MEDICAL': ('bB', 'cloth3')}
    for corps, (q, bank) in colours.items():
        s.put('futon of the %s CORPS' % corps, banked(bed(q), bank), P if corps not in ('SURVEY', 'SECURITY') else ['plaster', MATS], 0)
    for corps, (q, bank) in colours.items():
        s.put('sashes of the %s CORPS' % corps, banked(sashes(q), bank), ['planks'], 2)
    s.put('bedding put away', folded_bed(), P, 0)
    s.put('two boxes', boxes(), P, 0)
    s.put('poles in the corner', poles(), ['planks'], 2)
    s.put('herbs hung to dry', home.herbs(), A, 2)
    s.put('radishes hung to dry', radishes(), ['planks'], 2)
    s.put('map full of pins', pinned_map(), P, 2)
    s.put('scratches low on the wall', scratches(), P, 1)
    s.put('window with folded paper', folded(), P, 2)
    s.put('glass bell', bell(), P, 2)
    s.put('open window to the river', river_window(), P, 2)
    s.put('wooden POKéMON with ears', dummy('ears'), P, 0, over=1, rows=['floor', 'open'], note='it stands right under the wall')
    s.put('wooden POKéMON with a horn', dummy('horn'), P, 0, over=1, rows=['floor', 'open'], note='it stands right under the wall')
    s.put('big wooden POKéMON', dummy('big'), P, 0, over=1, rows=['floor', 'open'], note='it stands right under the wall')
    s.put('staffs on the wall', rack(), ['planks'], 2)
    s.put('white ring', ring(), P, 0, solid=[[0] * 8] * 6, shadow=False, note='painted on the floor, one walks on it')
    return s, 'the homes and quarters of JUBILIFE VILLAGE'
