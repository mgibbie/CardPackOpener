"""AlolaAether: inside AETHER PARADISE. White halls with a strip of blue light in the wall, an indoor dock with white ships, the round hall with
its lift like a glass flower. The rooms below, in steel, are aetherlab.py; they are drawn here too.
"""
import math

import furniture as f
import greatkit as g
import gymkit as k
from beach import ferry, launch
from build import Layer
from canvas import Canvas
from laboratory import big_screen, machine_tube

WHITE = 'K 34406a a ffffff b eaf0f8 c ccd8ea d a6b6d2 e 7e90b4 f 58688e g b8f0fc G 6cc4f0 H 3c82c8 y f8dc68 Y d49c38 r ec6a64 o 26304e n 84dc98'
COLOURS = {
    'white': WHITE,
    'steel': 'K 1c2234 a c4ccdc b 98a4ba c 7c88a2 d 626e8a e 4c566e f 383f56 g 9cecfc G 48b0e4 H 2c66a8 y f8d850 Y cc9030 r ec5c58 o 161a2a n 6cd48c',
    'gear': ' '.join('%s %s' % (c, v) for c, v in zip('K*wgGyYorRbBcnk', f.GEAR_COLOURS)),
    'ship': 'K 38446c w fcfcfc v dce4f0 V a8b4d0 Q 7484a8 g b8f0fc G 58a8dc b f0f4fa B ffffff n b4c0d8 y f8dc68 r ec6a64 R 58688e * ffffff t c8d4e8',
    'water': 'K 34406a a f4f8fc b d4deec c a6b6d2 d 7084ac w 58a8e0 W 70bcec v 4890cc V 3870b0 s b4e4f8',
    'works': 'K 2c2838 a f8e4b0 b e4bc78 c b88850 d 805838 y f8d040 Y c89028 k 34303c r e05850 R 983844 w f0f0f4 g b4bccc G 7c86a0 e 565e78 n 70cc88',
}
DOCK = 'dock water'


def slashes(x, y, wide=8):
    """yellow and black, for the edge of a thing that moves"""
    return 'y' if (x + y) % wide < wide // 2 else 'k'


def water(x, y, d, side, near):
    if d < 4:                                                  # the stone lip of the quay
        return 'Kabd'[d]
    if not near & k.N and y < 13:                              # its far wall goes down to the water
        return 'V' if y == 12 else 'd' if x % 8 == 7 else 'c'
    return 's' if y % 8 == 5 and (x + y) % 16 < 4 else 'W' if y % 8 == 6 and (x + y) % 16 in (3, 4, 5) else 'w'


def light_path(x, y, d, side, near):
    """the way through a hall: plates between two lines of light"""
    return 'dcGgc'[d] if d < 5 else 'c' if x == 15 or y == 15 else 'a' if x == 0 and y < 8 or y == 0 and x < 8 else 'b'


def striped(x, y, d, side, near):
    """a place one keeps clear: a line of yellow and black round it"""
    if d in (0, 7):
        return 'k'
    return slashes(x, y) if d < 7 else 'e' if x == 15 or y == 15 else 'g' if x == 0 and y < 8 or y == 0 and x < 8 else 'G'


def rail(near):
    """a rail of glass between white posts"""
    c = Canvas(16, 16, k.palette(WHITE)[0])
    n, e, s, w = (a in near for a in 'NESW')
    if e or w or not near:
        a, b = 0 if w else 5, 15 if e else 10
        c.rect(a, 2, b, 5, 'a').h_line(a, b, 2, 'K').h_line(a, b, 5, 'K').h_line(a, b, 4, 'c').rect(a, 6, b, 12, 'g').h_line(a, b, 13, 'K')
        for x in range(a, b + 1):
            for y in range(6, 13):
                if (x + y) % 16 in (3, 4, 7):
                    c.dot(x, y, 'a')
    if n or s:
        a, b = 0 if n else 2, 15 if s else 13
        c.rect(6, a, 9, b, 'a').v_line(5, a, b, 'K').v_line(10, a, b, 'K').v_line(9, a, b, 'c').v_line(8, a, b, 'g')
    if near not in ('EW', 'NS'):
        c.box(4, 1, 11, 14, 'K', 'b').rect(5, 2, 10, 4, 'a').v_line(10, 5, 13, 'd').h_line(5, 10, 5, 'd')
    return c


# ---------------------------------------------------------------- the great things

def flower(c, petals, tones='KHGga'):
    """petals of glass: each (x0, y0) its foot, (x1, y1) its tip, its breadth"""
    n = 60
    for x0, y0, x1, y1, wide in petals:
        side = -1 if x1 <= x0 else 1
        beads = []
        for i in range(n + 1):
            t = i / n
            beads.append((x0 + (x1 - x0) * t ** 1.7, y0 + (y1 - y0) * t, max(.6, wide * math.sin(math.pi * (t * .86 + .1)) ** .8)))
        for grow, tone, dx in ((1, tones[0], 0), (0, tones[1], 0), (-1.4, tones[2], 0), (-3, tones[3], -side * .6)):
            for x, y, r in beads:
                if r + grow > .4:
                    g.oval(c, x + dx, y, r + grow, 2.2, tone)
        for x, y, r in beads[12:46]:
            if r > 3:
                c.dot(int(x - r * .45), int(y), tones[4])
    return c


def flower_lift(s):
    """the lift of the round hall: a glass stem that goes up through the roof, seven wide and seven high, petals of glass about its foot"""
    l = s.layer(7, 7, 'white')
    c = l.canvas
    for ry, y, tone in ((22, 88, 'K'), (21, 87.6, 'd'), (22, 84, 'K'), (21, 83.6, 'a'), (18, 83.6, 'c'), (17, 83.6, 'b'), (13, 83.6, 'G'), (12, 83.6, 'g')):
        g.oval(c, 55.5, y, {22: 55, 21: 54, 18: 48, 17: 46, 13: 37, 12: 35}[ry], ry, tone)
    flower(c, [(50, 78, 26, 8, 11), (42, 80, 4, 30, 11)])                      # behind the stem
    c.box(36, 0, 75, 92, 'K', 'g').v_line(37, 0, 91, 'e').v_line(38, 0, 91, 'a').rect(39, 0, 41, 91, 'c')
    for y in range(20):                                                        # closed above like a bud
        for x in range(36, 56):
            e = 55.5 - 19.5 * min(1, (y + .5) / 20) ** .55
            c.dot(x, y, ' ' if x < e - 1.5 else 'K' if x < e else c.get(x, y))
    c.rect(44, 6, 46, 60, 'a').rect(48, 4, 48, 60, 'a').rect(50, 2, 61, 91, 'G').rect(54, 2, 57, 91, 'g')
    for y in (22, 46):                                                         # rings about the stem
        c.box(34, y, 77, y + 6, 'K', 'b').h_line(35, 76, y + 1, 'a').h_line(35, 76, y + 5, 'd')
    c.box(38, 54, 73, 92, 'K', 'b').h_line(39, 72, 55, 'a').h_line(39, 72, 56, 'a').rect(51, 57, 60, 59, 'o').rect(53, 58, 58, 58, 'n')
    c.box(43, 61, 68, 95, 'K', 'y').rect(46, 62, 65, 95, 'a').h_line(46, 65, 62, 'c').h_line(46, 65, 63, 'c').v_line(46, 62, 95, 'd')
    for y in range(80, 96, 4):
        c.rect(47, y, 64, y + 2, 'c').h_line(47, 64, y + 3, 'e')
    flower(c, [(33, 90, 2, 52, 9), (35, 97, 14, 70, 8)])                       # in front of it
    k.even(c)
    solid = [[1] * 7 for _ in range(7)]
    solid[5][3] = solid[6][3] = 0
    s.thing_on('lift like a glass flower', l, ['floor'] * 7, [''], solid=solid, over=2, door=(3, 5), behaviour={(3, 5): g.UP},
               note='7 x 7, clear of the wall; one walks into its middle from below (column 3, rows 5 and 6)')


def round_desk(s):
    l = s.layer(5, 3, 'white')
    c = l.canvas

    def out(x, y, m=0):
        return ((x - 39.5) / (39 - m)) ** 2 + ((y - 18) / (17 - m)) ** 2 <= 1

    def hole(x, y, m=0):
        return ((x - 39.5) / (23 + m)) ** 2 + ((y - 16) / (8 + m)) ** 2 <= 1
    for d in range(12, -1, -1):                                                # the front, going down
        c.fill(lambda x, y: out(x, y - d) and y >= 17, 'K' if d == 12 else 'd' if d > 9 else 'G' if d in (7, 6) else 'g' if d == 8 else 'c' if d == 1 else 'b')
    for d in range(1, 12):
        c.dot(0, 18 + d, 'K').dot(1, 18 + d, 'c').dot(79, 18 + d, 'K').dot(78, 18 + d, 'd')
    c.fill(lambda x, y: out(x, y), 'K').fill(lambda x, y: out(x, y, 1), 'a').fill(lambda x, y: out(x, y, 3), 'b')
    c.fill(lambda x, y: hole(x, y, 1.4), 'K')
    c.fill(lambda x, y: hole(x, y) and y < 15, lambda x, y: 'd' if hole(x, y - 1) else 'e')
    g.clear(c, lambda x, y: hole(x, y) and hole(x, y - 7))
    for x in (6, 65):
        c.box(x, 12, x + 7, 20, 'K', 'o').rect(x + 1, 13, x + 6, 18, 'G').h_line(x + 1, x + 4, 14, 'g')
    return s.thing_on('round desk', l, ['floor'] * 3, [''], solid=[[1, 1, 1, 1, 1], [1, 1, 0, 1, 1], [1, 1, 1, 1, 1]],
                      note='5 x 3; the clerk stands on its cell 2,1 and is spoken to from below, over the counter')


def mark(c, cx, cy, r, a='G', b='a', back=None):
    """our own sign of the foundation: a ring that is open above, a drop in it"""
    if back:
        g.oval(c, cx, cy, r, r, back)
    c.fill(lambda x, y: r * .62 < math.hypot(x - cx, y - cy) <= r * .86 and not (abs(x - cx) < r * .26 and y < cy), a)
    c.fill(lambda x, y: math.hypot(x - cx, y - cy - r * .1) <= r * .34 or cy - r * .8 < y <= cy and abs(x - cx) < (y - cy + r * .8) * .36, b)
    return c


def goods_lift(s):
    """a steel plate six wide and five high that goes down with the crates on it: yellow and black round it, a post at each corner"""
    l = s.layer(6, 5, 'works')
    c = l.canvas
    c.rect(0, 14, 95, 79, 'k')
    c.fill(lambda x, y: 1 <= x <= 94 and 15 <= y <= 78, lambda x, y: slashes(x if x < 48 else 95 - x, y, 12))
    c.box(9, 23, 86, 70, 'k', 'g')
    c.fill(lambda x, y: 10 <= x <= 85 and 24 <= y <= 69, lambda x, y: 'w' if x == 10 or y == 24 else 'G' if x % 16 in (15, 0) or y % 16 == 7 else 'g')
    for grow, tone in ((1, 'Y'), (0, 'y')):                                    # it goes down: two broad arrows
        for y0 in (34, 46):
            c.fill(lambda x, y: abs(x - 47.5) <= 16 + grow and -grow <= y - y0 - (16 - abs(x - 47.5)) * .7 < 7 + grow, tone)
    for y0, y1 in ((0, 26), (52, 79)):
        c.box(2, y0 + 5, 11, y1, 'K', 'y').v_line(3, y0 + 6, y1 - 1, 'a').rect(9, y0 + 6, 10, y1 - 1, 'Y').box(1, y0, 12, y0 + 6, 'K', 'r').h_line(2, 11, y0 + 1, 'w').rect(3, y1 - 8, 10, y1 - 5, 'k')
    k.even(c)
    s.thing_on('goods lift', l, ['floor'] * 5, [''], solid=[[1, 0, 0, 0, 0, 1]] * 5, doors=[(2, 2), (3, 2)], behaviour={(2, 2): g.WARP, (3, 2): g.WARP},
               note='6 x 5, walked on from above and below; its warp is the middle, columns 2 and 3 of row 2')


def crate(c, x, y, w, h, top=7, sign=False):
    """a wooden crate: a lid, boards, two irons"""
    c.box(x, y, x + w - 1, y + top, 'K', 'a').h_line(x + 1, x + w - 2, y + top - 1, 'b')
    c.box(x, y + top, x + w - 1, y + h - 1, 'K', 'b')
    for j in range(y + top + 4, y + h - 1, 5):
        c.h_line(x + 1, x + w - 2, j, 'c')
    c.v_line(x + w - 2, y + top + 1, y + h - 2, 'c').rect(x + 3, y + 1, x + 4, y + h - 2, 'c').rect(x + w - 5, y + 1, x + w - 4, y + h - 2, 'c').h_line(x + 1, x + w - 2, y + h - 2, 'd').h_line(x, x + w - 1, y + top, 'K')
    if sign:
        a, b = x + w // 2 - 5, y + top + (h - top) // 2 - 4
        c.box(a, b, a + 9, b + 8, 'd', 'w').art(a + 2, b + 2, ['  RR  ', ' RrrR ', ' RrrR ', '  RR  ', 'RRRRRR'])
    return c


def container(c, x, y, w, h):
    """a white steel box as long as a lorry"""
    c.box(x, y, x + w - 1, y + 13, 'K', 'w').h_line(x + 1, x + w - 2, y + 12, 'g')
    c.box(x, y + 13, x + w - 1, y + h - 1, 'K', 'w')
    for a in range(x + 4, x + w - 3, 6):
        c.v_line(a, y + 15, y + h - 10, 'g').v_line(a + 1, y + 15, y + h - 10, 'G')
    return c.rect(x + 1, y + h - 5, x + w - 2, y + h - 2, 'G').rect(x + 1, y + h - 9, x + w - 2, y + h - 6, 'y')


def works(s, both, all_=True):
    l = s.layer(1, 2, 'works')
    c = l.canvas
    c.box(3, 6, 12, 29, 'K', 'y').v_line(4, 7, 28, 'a').v_line(11, 7, 28, 'Y').rect(4, 11, 11, 14, 'k').rect(4, 20, 11, 23, 'k').box(4, 2, 11, 7, 'K', 'r').rect(5, 3, 7, 4, 'w')
    s.thing_on('yellow post', l, ['floor'] * 2, both, solid=[[0], [1]], over=1)
    for name, w, h, boxes in (('crate', 1, 2, ((0, 7, 16, 24, 7, False),)), ('large crate', 2, 2, ((0, 3, 32, 28, 9, True),)),
                              ('stack of crates', 3, 3, ((0, 23, 24, 24, 7, False), (24, 23, 24, 24, 7, False), (9, 2, 28, 25, 7, True)))):
        l = s.layer(w, h, 'works')
        for b in boxes:
            crate(l.canvas, *b)
        s.thing_on(name, l, ['floor'] * h, both, over=1, solid=[[0] * w] + [[1] * w] * (h - 1), shadow=[(2, h * 16 - 1, w * 16 - 1, h * 16 - 1)])
    if not all_:
        return
    l = s.layer(5, 3, 'works')
    container(l.canvas, 0, 3, 80, 44), mark(l.canvas, 39.5, 27, 11, 'e', 'G', 'w')
    s.thing_on('container', l, ['floor'] * 3, both, over=1)
    for name, up in (('shutter, down', False), ('shutter, up', True)):         # five wide, in the wall
        l = s.layer(5, 3, 'works')
        c = l.canvas
        c.box(0, 2, 79, 47, 'K', 'G').h_line(1, 78, 3, 'w').v_line(1, 3, 46, 'g')
        c.fill(lambda x, y: 1 <= x <= 78 and 5 <= y <= 11, slashes).h_line(0, 79, 4, 'K').h_line(0, 79, 12, 'K')
        c.box(5, 12, 74, 47, 'K', 'k')
        low = 18 if up else 45
        for y in range(13, low + 1):
            c.h_line(6, 73, y, 'wggGe'[(y - 13) % 5])
        c.h_line(6, 73, low + 1, 'K')
        if up:
            c.fill(lambda x, y: 6 <= x <= 73 and y >= 42, 'e')
        s.thing_on(name, l, ['top', 'mid', 'low'], both, solid=[[1] * 5, [1] * 5, [1] + [0 if up else 1] * 3 + [1]],
                   **({'doors': [(1, 2), (2, 2), (3, 2)], 'behaviour': {(x, 2): g.UP for x in (1, 2, 3)}} if up else {}))
    l = s.layer(2, 3, 'works')                                                 # a lifting cart
    c = l.canvas
    c.box(5, 2, 8, 34, 'K', 'e').box(20, 2, 23, 34, 'K', 'e').box(4, 0, 24, 3, 'K', 'G')
    c.box(3, 14, 25, 34, 'K', 'y').h_line(4, 24, 15, 'a').rect(4, 28, 24, 33, 'Y').box(7, 17, 21, 25, 'K', 'k').rect(8, 18, 13, 20, 'g').v_line(24, 16, 33, 'Y')
    c.box(1, 34, 8, 43, 'K', 'k').box(20, 34, 27, 43, 'K', 'k').rect(3, 37, 5, 40, 'g').rect(22, 37, 24, 40, 'g').box(9, 35, 11, 46, 'K', 'g').box(17, 35, 19, 46, 'K', 'g')
    s.thing_on('lifting cart', l, ['floor'] * 3, both, over=1)


def tank(c):
    """The great tank, four wide and five high. Nothing is in it; the light keeps the outline of what was"""
    c.box(3, 2, 60, 15, 'K', 'b').h_line(4, 59, 3, 'a').h_line(4, 59, 13, 'd').h_line(4, 59, 14, 'e').rect(14, 6, 49, 9, 'd').h_line(14, 49, 7, 'e')
    c.box(7, 15, 56, 62, 'K', 'G').rect(8, 16, 9, 61, 'H').rect(54, 16, 55, 61, 'H').rect(11, 16, 13, 61, 'g').v_line(15, 16, 61, 'g')

    def gone(x, y):
        body = ((x - 33) / 15) ** 2 + ((y - 32) / 11) ** 2 < 1 and y < 36
        arms = 35 <= y < 57 - abs(x - 33) * .3 and any(abs(x - a - 1.6 * math.sin(y / 3 + a)) < 1.8 for a in (21, 28, 38, 45))
        return body or arms or 35 <= y <= 37 and abs(x - 33) < 14
    c.fill(gone, 'H')
    c.fill(lambda x, y: gone(x, y) and not (gone(x - 1, y) and gone(x + 1, y) and gone(x, y - 1) and gone(x, y + 1)), 'a')
    for x, y in ((18, 57), (44, 19), (50, 48), (21, 20), (41, 58)):
        c.dot(x, y, 'a').dot(x + 1, y, 'a').dot(x, y + 1, 'g')
    c.box(1, 62, 62, 77, 'K', 'b').h_line(2, 61, 63, 'a').h_line(2, 61, 64, 'a').h_line(2, 61, 76, 'e').rect(8, 67, 28, 73, 'o').h_line(10, 20, 69, 'r').h_line(10, 26, 71, 'r')
    for i, a in enumerate('rydd'):
        c.rect(34 + i * 6, 68, 37 + i * 6, 70, a).h_line(34 + i * 6, 37 + i * 6, 71, 'e')
    return c


def sky_map(c):
    """a map of the sky, seven wide; there are holes in it"""
    c.box(1, 3, 110, 44, 'K', 'd').h_line(2, 109, 4, 'a').v_line(2, 4, 43, 'a').h_line(2, 109, 43, 'e').box(4, 6, 107, 41, 'K', 'o')
    stars = ((11, 13), (22, 21), (33, 12), (30, 33), (12, 36), (52, 11), (57, 24), (54, 36), (81, 12), (88, 20), (98, 11), (92, 35), (76, 36), (103, 30))
    for i, j in ((0, 1), (1, 2), (1, 3), (3, 4), (5, 6), (6, 7), (8, 9), (9, 10), (9, 11), (11, 12), (11, 13)):
        k.line(c, *stars[i], *stars[j], .5, 'H')
    for x, y in ((8, 24), (26, 10), (45, 33), (66, 9), (65, 37), (83, 27), (105, 9), (38, 38), (99, 39)):
        c.dot(x, y, 'G')
    for x, y in stars:
        c.dot(x, y, 'a').dot(x - 1, y, 'g').dot(x + 1, y, 'g').dot(x, y - 1, 'g').dot(x, y + 1, 'g')
    for cx, cy, r, turn in ((42, 22, 9, 0), (70, 21, 10, 2), (19, 28, 5, 4), (100, 21, 5, 1)):      # burnt through: one sees the wall behind
        def edge(x, y, grow):
            a = math.atan2(y - cy, x - cx)
            return math.hypot(x - cx, (y - cy) * 1.1) < r + grow + 1.7 * math.sin(a * 3 + turn) + 1.1 * math.sin(a * 7 + turn * 2)
        c.fill(lambda x, y: edge(x, y, 2.4), 'Y').fill(lambda x, y: edge(x, y, 1.2), 'K')
        c.fill(lambda x, y: edge(x, y, 0), lambda x, y: 'd' if not edge(x, y - 2, 0) or not edge(x - 1, y, 0) else 'b')
    return c


def machines(s, all_):
    l = s.layer(4, 5, 'white')
    tank(l.canvas)
    s.thing_on('great tank, empty', l, ['mid', 'low', 'floor^', 'floor', 'floor'], all_, note="4 x 5, against the wall: its first two rows on the wall's two lower ones. The light in it keeps the outline of something that is gone")
    l = s.layer(7, 3, 'white')
    sky_map(l.canvas)
    s.thing_on('map of the sky with holes', l, ['top', 'mid', 'low'], all_, note='7 x 3, on the wall')
    l = s.layer(1, 1, 'white')
    c = l.canvas
    c.rect(6, 0, 9, 3, 'e').v_line(6, 0, 3, 'K').v_line(9, 0, 3, 'K').box(0, 3, 12, 11, 'K', 'a').h_line(1, 11, 10, 'd').h_line(1, 11, 9, 'c').box(9, 4, 15, 13, 'K', 'o').rect(11, 6, 13, 11, 'H').rect(11, 6, 12, 7, 'g').rect(3, 6, 5, 7, 'r')
    s.thing_on('camera', l, ['mid'], all_, note="on the wall's middle row")
    l = s.layer(4, 2, 'white')                                                 # a bench for work
    c = l.canvas
    g.block(c, 0, 9, 63, 30, 'ab', 'bcd', 9)
    for x in (16, 32, 48):
        c.v_line(x, 23, 29, 'e').h_line(x - 10, x - 6, 25, 'e')
    c.box(5, 1, 20, 14, 'K', 'd').rect(7, 3, 18, 11, 'o').h_line(8, 14, 5, 'n').h_line(8, 16, 7, 'G').h_line(8, 11, 9, 'n')
    for x, a in ((25, 'r'), (31, 'n'), (37, 'G')):
        c.box(x, 6, x + 4, 15, 'K', 'b').rect(x + 1, 10, x + 3, 14, a)
    c.box(46, 13, 58, 16, 'K', 'e').box(49, 2, 53, 9, 'K', 'e').rect(53, 9, 55, 12, 'K').rect(47, 11, 52, 12, 'K').rect(50, 3, 51, 8, 'd')
    s.thing_on('work bench', l, ['floor'] * 2, all_, shadow=[(1, 31, 63, 31)])
    # machines of the Kalos laboratory, in its own palette
    s.art('screens over a desk', big_screen(), 'gear', ['mid', 'low', 'floor^'], all_, note='3 x 3, against the wall')
    s.art('tank of blue light', machine_tube('c', 'b', 'B'), 'gear', ['mid', 'low', 'floor^'], all_, note='2 x 3, against the wall')


def round_tree(c):
    """a tree cut round, in a white tub with a line of light"""
    g.box(c, 5, 34, 26, 46, 'abd'), c.rect(6, 41, 25, 42, 'G'), c.box(14, 24, 17, 34, 'K', 'e')
    crowns = ((9, 17, 8), (22, 17, 8), (15.5, 10, 9), (15.5, 21, 9))
    for less, tone in ((0, 'K'), (1, 'H')):
        for x, y, r in crowns:
            g.oval(c, x, y, r - less, r - 1 - less, tone)
    for x, y, r in ((9, 15, 5), (21, 15, 5), (15, 8, 6), (15, 19, 5)):
        g.oval(c, x, y, r, r - 2, 'n')
    return c


def rooms(s, all_, white=True):
    g.fittings(s, 'white', 'abd', 'abc', 'abcde', 'o', looks=all_, lamps='nr', far='oofe')
    l = s.layer(3, 3, 'white')                                                 # the sign on the wall
    c = l.canvas
    for r, tone in ((19, 'K'), (18, 'c'), (16, 'a')):
        g.oval(c, 23.5, 24, r, r, tone)
    k.even(mark(c, 23.5, 24, 16, 'G', 'H'))
    s.thing_on('sign of the foundation', l, ['top', 'mid', 'low'], all_)
    l = s.layer(1, 4, 'white')                                                 # a pillar
    c = l.canvas
    c.box(1, 0, 14, 7, 'K', 'b').h_line(2, 13, 1, 'a').h_line(2, 13, 6, 'd'), k.tube(c, 3, 12, 7, 54, 'abccd', 'K')
    c.rect(4, 24, 11, 25, 'G').rect(4, 27, 11, 28, 'G').rect(4, 26, 11, 26, 'g').box(1, 54, 14, 62, 'K', 'c').h_line(2, 13, 55, 'a').h_line(2, 13, 61, 'e')
    s.thing_on('pillar', l, ['floor'] * 4, all_, solid=[[0], [0], [0], [1]], over=3)
    s.thing_on('pillar at the wall', l, ['top', 'mid', 'low', 'floor^'], all_)
    l = s.layer(1, 2, 'white')
    c = l.canvas
    c.box(3, 14, 12, 30, 'K', 'b').v_line(4, 15, 29, 'a').v_line(11, 15, 29, 'd').box(1, 4, 14, 15, 'K', 'o').rect(3, 6, 12, 12, 'G').h_line(4, 9, 7, 'g').h_line(4, 7, 9, 'a')
    s.thing_on('panel on a stand', l, ['floor'] * 2, all_, solid=[[0], [1]], over=1)
    if not white:
        return
    l = s.layer(5, 5, 'white')                                                 # the same in the floor
    c = l.canvas
    for r, tone in ((39, 'd'), (37.5, 'a'), (34, 'c'), (32.5, 'b')):
        g.oval(c, 39.5, 39.5, r, r, tone)
    k.even(mark(c, 39.5, 39.5, 31, 'G', 'g'))
    s.thing_on('great sign in the floor', l, ['floor'] * 5, [''], solid=[[0] * 5] * 5, note='walked on')
    l = s.layer(2, 3, 'white')
    round_tree(l.canvas)
    s.thing_on('round tree in a tub', l, ['floor'] * 3, [''], solid=[[0, 0], [1, 1], [1, 1]], over=1, shadow=[(6, 47, 30, 47)])
    l = s.layer(3, 1, 'white')
    c = l.canvas
    g.block(c, 1, 2, 46, 14, 'gG', 'bcd', 5), c.v_line(16, 3, 8, 'H').v_line(31, 3, 8, 'H')
    s.thing_on('bench', l, ['floor'], [''], solid=[[0, 0, 0]], note='walked on: one sits on it')


def gangway(c):
    """a bridge of ribbed steel over the lip of the dock"""
    c.rect(0, 0, 31, 31, 'c').v_line(0, 0, 31, 'K').v_line(31, 0, 31, 'K').h_line(0, 31, 31, 'K')
    for x in (1, 27):
        c.rect(x, 0, x + 3, 30, 'b').v_line(x, 0, 30, 'a').v_line(x + 3, 0, 30, 'e')
    for y in range(2, 30, 5):
        c.h_line(5, 26, y, 'a').h_line(5, 26, y + 1, 'd')
    return c.h_line(1, 30, 30, 'e')


def make(general):
    s = g.Great('Aether', {b: COLOURS[b] for b in ('white', 'ship', 'water', 'works')})
    s.mass('white', 'KcbaaabdeK')
    s.wall('white', g.panels('a', 'b', 'c', 'c', 'e', 'K', band='dGgGd', cap='Kaacd'), name='white wall with a strip of light, 3 rows')
    s.floor('white', g.plates('a', 'b', 'c'), {'b': 'c', 'c': 'd', 'a': 'b'}, name='white plates', joins='c~=')
    s.look('')
    s.area('c', 'way of light, 2 wide or more', 'white', light_path)
    s.area('~', 'dock water in a stone lip', 'water', water, solid=True, behaviour=0x10, key=DOCK)
    s.lines('=', 'rail of glass', 'white', rail)
    flower_lift(s), round_desk(s)
    s.art('white ship', ferry(), 'ship', [DOCK] * 5, note='10 x 5, in the dock (~), its bow to the east; keep a row of water below it')
    s.art('white launch', launch(), 'ship', [DOCK] * 3, note='6 x 3, in the dock (~), its bow to the west; keep a row of water below it')
    s.art('gangway', gangway(s.canvas(2, 2, 'white')), 'white', ['floor'] * 2, solid=[[0, 0]] * 2, note='2 x 2: its first row on the lip of the dock below a ship, its second on the quay')
    works(s, [''], False), rooms(s, [''])
    return s, ('Inside AETHER PARADISE. M the wall from above, W the white wall (3 rows), . white plates, c a way of light, ~ the dock, = a rail of glass. The way out is `mat`.')
