"""AlolaTunnel: two ways through earth: the road under Dividing Peak, and the burrow the DIGLETT dug, propped and lit."""
import math

from build import Layer
from canvas import Canvas
from caves import RAMP as R, cave, lay, light, lit, rocks
from grounds import cut_corner, depth, letter, N, E, S, W
from gymkit import ball, ellipse

RAMP = 'f4d8a4 dcb07c b8845c 94644a 724840 503438 34222c'
MADE = '34202c ecc088 cc9458 986844 6c4434 e8ecf4 a8b0c4 6c748c fff8c8 fcd048 e88c30 f4909c c04c64 74748c 5c5c74'.split()
M = {' ': 0, **dict(zip('KwWvViIjyYopPaA', range(1, 16)))}


def road(x, y, near):
    """tar with a pale line along each side"""
    d, side = depth(x, y, near)
    if cut_corner(x, y, near, 3):
        return None
    if d == 0:                                                  # the shoulder: gravel swept to the side
        return 'WvVvAVKv'[(x * 3 + y * 5) % 8]
    if d == 1:
        return 'I'
    if d == 2:
        return 'j'
    if d in (5, 6) and len(side) == 1:
        return 'i'
    return 'A' if (x * 7 + y * 11) % 37 == 0 or d == 3 else 'j' if (x * 5 + y * 3) % 61 == 0 else 'a'


def dash(across):
    c = Canvas(16, 16, M)
    return c.rect(2, 7, 11, 8, 'y') if across else c.rect(7, 2, 8, 11, 'y')


def lamp():
    """a lamp on a post, one wide and three high"""
    c = Canvas(16, 48, M)
    c.box(6, 14, 9, 44, 'K', 'I').v_line(7, 15, 43, 'i').box(3, 42, 12, 46, 'K', 'j').h_line(4, 11, 43, 'I')
    c.box(2, 3, 13, 14, 'K', 'Y').rect(4, 5, 9, 11, 'y').rect(5, 4, 8, 12, 'y').v_line(12, 5, 13, 'o').h_line(3, 12, 13, 'o')
    return c.box(1, 1, 14, 4, 'K', 'j').h_line(2, 13, 2, 'I').v_line(7, 5, 13, 'Y')


def wall_lamp():
    """a lamp in a wire cage on the wall"""
    c = Canvas(16, 16, M)
    c.box(5, 0, 10, 3, 'K', 'j').h_line(6, 9, 1, 'I')
    ellipse(c, 7.5, 8, 5.4, 5.6, lambda dx, dy, d: 'K' if d > .84 else 'y' if d < .5 else 'Y')
    return c.v_line(7, 3, 13, 'o').h_line(3, 12, 8, 'o')


def prop():
    """props of timber; three wide and three high, the middle is walked through"""
    c = Canvas(48, 48, M)
    for x in (2, 37):
        c.box(x, 11, x + 8, 47, 'K', 'W').v_line(x + 1, 12, 46, 'w').v_line(x + 2, 12, 46, 'w').v_line(x + 6, 12, 46, 'v').v_line(x + 7, 12, 46, 'V')
        for y in (20, 31, 42):
            c.h_line(x + 3, x + 5, y, 'v')
    for k in range(9):
        for i in range(4):
            c.dot(11 + k, 22 - k + i, 'K' if i in (0, 3) else 'W').dot(36 - k, 22 - k + i, 'K' if i in (0, 3) else 'v')
    c.box(0, 3, 47, 13, 'K', 'W').rect(1, 4, 46, 5, 'w').h_line(1, 46, 11, 'v').h_line(1, 46, 12, 'V')
    for x in (12, 28):
        c.h_line(x, x + 8, 8, 'v')
    for x in (5, 41):
        c.box(x, 6, x + 2, 8, 'K', 'i')
    return c


def portal():
    """where the road goes on into the dark: a mouth of cut stone, seven wide and four high, its road five wide"""
    c = Canvas(112, 64, M)

    def arch(m, foot=64):
        return lambda x, y: ((x - 55.5) / (55 - m)) ** 2 + ((max(0, 40 - y)) / (39 - m)) ** 2 <= 1 and y < foot
    c.fill(arch(0), 'K').fill(arch(1), 'I')
    for k in range(17):                                         # the stones of the arch
        a = math.pi * k / 16
        for r in range(0, 16):
            x, y = 55.5 - math.cos(a) * (54 - r), 40 - math.sin(a) * (38 - r)
            c.dot(round(x), round(y), 'j')
    c.fill(lambda x, y: arch(1)(x, y) and y >= 40 and y % 12 == 3, 'j')
    c.fill(lambda x, y: arch(1)(x, y) and not arch(3)(x, y) and x < 70, 'i')
    c.fill(arch(13), 'K').fill(arch(15), lambda x, y: 'K')
    c.fill(lambda x, y: arch(15)(x, y) and y > 44, lambda x, y: ('a' if y > 58 else 'A' if (x + y) % 2 or y > 52 else 'K') if 18 < x < 93 else 'V' if y > 54 else 'K')
    for x in (19, 92):
        c.v_line(x, 50, 63, 'I')
    c.box(48, 2, 63, 17, 'K', 'I').rect(49, 3, 62, 4, 'i').rect(60, 5, 62, 16, 'j')
    for x in (28, 83):                                          # two lamps inside
        c.rect(x - 1, 28, x + 1, 29, 'y').h_line(x - 2, x + 2, 30, 'o')
    return c


def digger(c, x, y):
    """the round head of one who lives here"""
    c.fill(lambda a, b: math.hypot((a - x) / 5.6, (b - y) / 6) <= 1 or abs(a - x) <= 5.6 and y <= b <= y + 5, lambda a, b: 'w' if a - x + (b - y) < -5 else 'W' if a - x < 2 else 'v', (int(x - 6), int(y - 7), int(x + 7), int(y + 6)))
    return c.rect(int(x - 3), int(y - 2), int(x - 2), int(y), 'K').rect(int(x + 2), int(y - 2), int(x + 3), int(y), 'K').rect(int(x - 2), int(y + 1), int(x + 2), int(y + 3), 'p').h_line(int(x - 1), int(x + 2), int(y + 3), 'P').dot(int(x - 1), int(y + 1), 'i')


def barrow():
    """a wheelbarrow with a DIGLETT asleep in the earth; two wide and two high"""
    c = Canvas(32, 32, M)
    digger(c, 14, 9)
    ellipse(c, 8, 14, 5, 3, 'v')
    ellipse(c, 21, 14, 5, 3, 'V')
    c.outline('K')
    for y in range(14, 24):
        a, b = 3 + (y - 14) // 2, 26 - (y - 14) // 3
        c.h_line(a, b, y, 'I' if y < 17 else 'j').dot(a, y, 'K').dot(b, y, 'K').dot(a + 1, y, 'i')
    c.h_line(2, 27, 14, 'K').h_line(3, 26, 15, 'i').h_line(7, 23, 24, 'K')
    for k in range(9):
        c.dot(22 + k, 21 - k // 3, 'K').dot(22 + k, 20 - k // 3, 'W').dot(22 + k, 19 - k // 3, 'K')
    ball(c, 7, 26, 4.4, 'IIjj', 'K')
    return c.dot(7, 26, 'i').v_line(21, 24, 29, 'K').v_line(22, 24, 29, 'W').v_line(23, 24, 29, 'K')


def crate():
    c = Canvas(16, 16, M)
    c.box(0, 0, 15, 15, 'K', 'W').h_line(1, 14, 1, 'w').h_line(1, 14, 5, 'V').h_line(1, 14, 10, 'V').rect(1, 13, 14, 14, 'v')
    for x in (2, 12):
        c.rect(x, 1, x + 1, 14, 'v').dot(x, 3, 'K').dot(x, 12, 'K')
    return c


def burrow_hole(someone=False):
    """one of the thirty holes in the floor; the earth thrown up round it"""
    c = Canvas(16, 16, M if someone else R)
    if someone:
        ellipse(c, 7.5, 11, 7.4, 4.4, lambda dx, dy, d: 'K' if d > .9 else 'V')
        ellipse(c, 7.5, 10.6, 5.8, 3, 'K')
        digger(c, 7, 6)
        return c.h_line(2, 12, 11, 'K').rect(3, 12, 11, 13, 'V').h_line(1, 13, 14, 'K')
    ellipse(c, 7.5, 8.5, 7.5, 6.4, lambda dx, dy, d: '7' if d > .93 else '1' if dx + dy < -5 else '2' if dx + dy < 1 else '5')
    ellipse(c, 7.5, 8.2, 5, 3.9, '7')
    return ellipse(c, 7.5, 9.4, 3.8, 2.4, '6')


def make(general):
    s = cave('Tunnel', general, RAMP, banks={'made': MADE, 'lit': lit(RAMP, 'fff0a8', .5, .24)})
    s.letters['r'] = letter(s, 'the road, walked on: a pale line at each side', 'made', M, road, ground='floor', joins='C')
    s.know('road', s.letters['r']['blob'])
    light(s, name='lamplight on the floor, walked on')
    s.thing('line along the road', [Layer(dash(False), 'made')], 0, open_=((0, 0),), grounds=('road',), on=True, note='the dashes in the middle of a road from north to south')
    s.thing('line across', [Layer(dash(True), 'made')], 0, open_=((0, 0),), grounds=('road',), on=True, note='the same for a road from west to east')
    s.thing('lamp', [Layer(lamp(), 'made')], 2, grounds=('floor', 'light', 'road'), on=True)
    lay(s, 'lamp on the wall', Layer(wall_lamp(), 'made'), ['face'], on='C')
    lay(s, 'mouth of the road', Layer(portal(), 'made'), ['flat', 'flat', 'flat', 'face'], [[1] * 7] * 3 + [[1, 0, 0, 0, 0, 0, 1]], on='C', behaviour={(x, 3): 0x60 for x in range(1, 6)}, warp=(3, 3),
        note='seven wide and four high, its lowest row the foot of the wall; the road r, five wide, ends in it; all five of its lowest tiles are warps')
    lay(s, 'props at the wall', Layer(prop(), 'made'), ['flat', 'face', 'floor'], 1, on='C', note='timber set against a wall, its feet on the floor before it')
    s.thing('props', [Layer(prop(), 'made')], 2, open_=((1, 2),), grounds=('floor',), on=True, note='walked through from north to south')
    s.thing('barrow with a DIGLETT', [Layer(barrow(), 'made')], 0, grounds=('floor', 'light'), on=True)
    s.thing('crate', [Layer(crate(), 'made')], 0, grounds=('floor',), on=True)
    s.thing('hole of a DIGLETT', [Layer(burrow_hole(), 'rock')], 0, grounds=('floor',), on=True)
    s.thing('DIGLETT in its hole', [Layer(burrow_hole(True), 'made')], 0, grounds=('floor',), on=True)
    rocks(s, 'boulder', 'rubble', 'block', 'burrow')
    return s, NOTE


NOTE = 'Earth, a road, props and lamps. The kinds of the cave are the letters of the Hoenn cave (rock C with its mouths and ladders, m w q ~ s S v < > o). A wall is three rows of C or more towards the room; lay beams, holes and vines on the wall whole. Rooms may be small: leave two free tiles round what the room is about. r is the road; it leaves the room through "mouth of the road" in the wall to the north or runs off the map to the south; "line along the road" and "line across" lie on it one tile at a time. "props" 3x3 stand across the way and are walked through between the posts. l is lamplight on the floor: put it round a lamp.'
