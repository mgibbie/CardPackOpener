"""AlolaTurbines: the power station of Blush Mountain (three great wheels that turn by the breath of the
mountain). Coil, switchboard, lamp and desk are KalosPowerhouse's own drawings.
"""
import math

import greatkit as g
import gymkit as k
import powerhouse as p
from build import Layer

COLOURS = {
    'steam': 'K 2a2c3c a ffffff b dce8f0 c a8bccc d 7890a8 e 506480 f 384660 y ffe078 o f09838 r c85030 m 7c3034 t 58b0a8 u 347c84 s 24505c',
    'core': ' '.join('%s %s' % x for x in zip([a for a in p.CORE if a != ' '], p.CORE_COLOURS)),
}
WALL = ['top', 'mid', 'low']


def turbine(c):
    """seven wide and seven high: a wheel of eight blades in a ring of steel, over a grate that glows; steam at both sides"""
    cx, cy = 55.5, 47.5
    g.block(c, 14, 78, 97, 110, 'bc', 'cde', 22)                               # its foot
    c.box(30, 91, 81, 106, 'K', 'm')
    for x in range(32, 80, 6):
        c.rect(x, 92, x + 3, 105, 'r').rect(x + 1, 95, x + 2, 105, 'o').rect(x + 1, 101, x + 2, 105, 'y')
    for x in (18, 89):
        c.box(x, 92, x + 4, 96, 'K', 'y').box(x, 100, x + 4, 104, 'K', 'd')
    for r, tone in ((46.5, 'K'), (45.4, 'c'), (39.6, 'K'), (38.6, 'f')):
        k.ball(c, cx, cy, r, tone * 4, tone)
    c.fill(lambda x, y: 41 < math.hypot(x - cx, y - cy) < 45.4 and (x - cx) + (y - cy) < -26, 'a').fill(lambda x, y: 40.4 < math.hypot(x - cx, y - cy) < 45.4 and (x - cx) + (y - cy) > 26, 'd')

    def blade(x, y):
        d = math.hypot(x - cx, y - cy)
        if d > 37 or d < 8:
            return None
        a = (math.degrees(math.atan2(y - cy, x - cx)) - d * .9) % 45
        w = 10 + d * .5                                                        # broader outwards
        return 'K' if a < 90 / d * 1.1 or w < a < w + 110 / d else 'a' if a < w * .3 else 'b' if a < w * .62 else 't' if a < w else None
    for y in range(c.h):
        for x in range(c.w):
            t = blade(x, y)
            if t:
                c.dot(x, y, t)
    for i in range(12):
        a = math.radians(i * 30 + 15)
        k.ball(c, cx + 42.6 * math.cos(a), cy + 42.6 * math.sin(a), 1.4, 'eeee', 'e')
    k.ball(c, cx, cy, 10, 'abcd', 'K'), k.ball(c, cx, cy, 4.6, 'yyoo', 'K')
    for side in (-1, 1):                                                       # the breath of the mountain: a body at the grate, scraps above it
        for balls in (((44, 104, 5.6), (50, 101, 5), (47, 96, 4.6)), ((51, 89, 3.4), (48, 87, 2.6)), ((45, 81, 2.4), (48, 80, 1.7)), ((51, 74, 1.4),)):
            g.puff(c, [(cx + side * dx, y, r) for dx, y, r in balls])


def vent(c):
    """a crack of the mountain under a grate, two wide and two high, with a breath over it"""
    c.box(1, 12, 30, 30, 'K', 'd').h_line(2, 29, 13, 'b').box(4, 15, 27, 28, 'K', 'm')
    for x in range(6, 27, 4):
        c.rect(x, 16, x + 1, 27, 'o').v_line(x, 22, 27, 'y')
    for balls in (((11, 14, 4.6), (18, 13, 5), (15, 9.6, 4)), ((21, 5.4, 2.6), (18, 4.6, 2)), ((13, 2.4, 1.5),)):
        g.puff(c, balls)


def make(general):
    s = g.Great('Turbines', COLOURS)
    s.mass('steam', 'KcfdeeffK')
    s.wall('steam', g.panels('c', 'd', 'f', 'u', 's', 'K', band='KyyK', cap='KbbcK'), name='steel wall with a yellow line, 3 rows')
    s.floor('steam', g.plates('b', 'c', 'd'), {'c': 'd', 'b': 'd', 'd': 'e'}, name='steel plates', joins='~')
    s.look('')
    s.lines('~', 'thick black cable, stepped over', 'steam', lambda near: cable(near), solid=False)
    l = s.layer(7, 7, 'steam')
    turbine(l.canvas)
    s.thing_on('great wheel over the breath of the mountain', l, WALL + ['floor'] * 4, [''], solid=[[1] * 7] * 7, note='7 x 7, its three upper rows on the wall')
    l = s.layer(2, 2, 'steam')
    vent(l.canvas)
    s.thing_on('vent with steam', l, ['floor'] * 2, [''], solid=[[1, 1]] * 2)
    s.thing_on('coil', Layer(p.coil(), 'core'), ['floor'] * 4, [''], solid=[[0, 0], [0, 0], [1, 1], [1, 1]], over=2)
    s.thing_on('switchboard', Layer(p.switchboard(), 'core'), ['mid', 'low'], [''], solid=[[1] * 4] * 2)
    s.thing_on('desk left in a hurry', Layer(p.busy_desk(), 'core'), ['floor'] * 2, [''], solid=[[0, 0], [1, 1]], over=1)

    g.fittings(s, 'steam', 'bcd', 'cde', 'abcde', 'Kfe', looks=[''], which=('door', 'door, shut'))
    return s, 'The power station of Blush Mountain. M the wall from above, W its face (3 rows), . steel plates; ~ a black cable one steps over.'


def cable(near):
    """a thick black cable that lies on the floor"""
    from canvas import Canvas
    letters = {' ': 0, **{a: i + 1 for i, a in enumerate(COLOURS['steam'].split()[::2])}}
    c = Canvas(16, 16, letters)
    near = near or 'EW'
    arms = {'N': (7.5, -4), 'S': (7.5, 20), 'W': (-4, 7.5), 'E': (20, 7.5)}
    for r, tone in ((3.6, 'K'), (2.4, 'f'), (.6, 'e')):
        for a in near:
            k.line(c, 7.5, 7.5, *arms[a], r, tone)
    if len(near) == 1:                                                         # a plug where it ends
        c.box(2, 2, 13, 13, 'K', 'd').h_line(3, 12, 3, 'b').box(5, 5, 10, 10, 'K', 'y')
    return c
