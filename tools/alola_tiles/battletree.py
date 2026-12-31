"""AlolaBattletree: the Battle Tree from inside. A trunk so old that a hall fits in it, with counters round its rings, and the
deck of planks among the leaves where one fights.
"""
import math

import greatkit as g
import gymkit as k

COLOURS = {'tree': 'K 3c2418 a f8e4b8 b e8c890 c d0a468 d b48048 e 8c5c34 f 644024 g b4e868 h 64b84c i 348444 j 1c5838 y fcf4b0 Y f4bc4c r e87460 w ffffff'}


def bark():
    """the tree's own wood, standing grain with here and there a knot"""
    def grain(x, y, shift=0):
        u = (x + round(1.4 * math.sin((y + shift) * math.pi / 8))) % 16
        return {0: 'f', 1: 'b', 5: 'e', 8: 'e', 9: 'b', 13: 'e'}.get(u, 'c' if u < 8 else 'd')

    def knot(x, y):
        d = math.hypot((x - 4) * 1.3, y - 8)
        return 'f' if d < 1.6 else 'b' if d < 2.8 else 'e' if d < 3.8 else None

    def top(x, y):
        return 'KabdK'[y] if y < 5 else 'f' if y == 5 else grain(x, y)

    def low(x, y):
        return grain(x, y) if y < 9 else 'KhgihiK'[y - 9] if y == 9 or y == 15 else ('g' if (x * 5 + y * 3) % 7 < 2 else 'i' if (x + y * 2) % 5 == 0 else 'h')
    return top, (lambda x, y: knot(x, y) or grain(x, y)), low


def rings_floor(x, y):
    """wood cut across: soft arcs"""
    d = (y + round(2.2 * math.sin(x * math.pi / 8))) % 8
    return 'c' if d == 0 else 'a' if d == 1 and x % 16 < 9 else 'b'


def knotted(x, y):
    """the same wood with a knot in it, the rings run round it"""
    d = math.hypot((x - 7.5) * .8, y - 7.5)
    return 'e' if d < 1.3 else 'd' if d < 2.4 else 'b' if d < 3.6 else 'c' if d < 4.6 else 'a' if d < 5.4 and y < 7 else rings_floor(x, y)


def strewn(*fallen):
    """the same wood with fallen leaves on it: (x, y, which way they point)"""
    def colour(x, y):
        for u, v, way in fallen:
            a, b = x - u, (y - v) * way
            if abs(a + b) <= 2 and abs(a - b) <= 4:
                return 'j' if a + b == 2 or a - b == 4 else 'i' if a == -b or abs(a - b) == 4 else 'g' if a + b < 0 else 'h'
        return rings_floor(x, y)
    return colour


def leaves(x, y):
    """a roof of leaves from above: bunches of unlike size, lit from the left"""
    best = None
    for n, (cx, cy, r) in enumerate(((3, 2, 5), (11, 5, 7), (5, 10, 6), (14, 12, 5), (9, 14, 4))):
        for a in (-16, 0, 16):
            for b in (-16, 0, 16):
                dx, dy = x + .5 - cx - a, y + .5 - cy - b
                d = math.hypot(dx, dy) + .7 * math.sin(math.atan2(dy, dx) * 6 + n)
                if d < r and (best is None or cy + b >= best[0]):
                    best = cy + b, 'g' if dx + dy < -r * .55 and d < r - .8 else 'i' if dx + dy > r * .5 else 'h'
    return best[1] if best else 'j'


def planks(x, y):
    """boards eight high; a joint only in every second one"""
    return 'd' if y % 8 == 7 else 'c' if x == 11 and y < 8 else 'a' if y % 8 == 0 else 'c' if (x, y) in {(3, 4), (4, 4), (5, 4), (8, 12), (9, 12), (10, 12), (11, 12)} else 'b'


def among(x, y, d, side, near):
    """the leaves round the deck; in the north the deck's edge and its posts are seen"""
    if side == 'n' and d < 9 and not near & 1:
        return 'KabdK'[d] if d < 5 else ('e' if x % 16 in (4, 5, 6) else 'j')
    if d < 5:                                                                  # a rope from post to post
        return 'KabeK'[d] if side in 'we' else 'KabeK'[d]
    return {'g': 'h', 'h': 'i', 'i': 'j'}.get(leaves(x, y), 'j')


def oval_ring(c, cx, cy, rx, ry, col):
    g.oval(c, cx, cy, rx, ry, col)


def make(general):
    s = g.Great('Battletree', COLOURS)
    s.mass('tree', 'KdbcdeffK')
    s.wall('tree', bark(), name='the trunk from inside, moss at its foot, 3 rows')
    s.floor('tree', rings_floor, {'a': 'c', 'b': 'c', 'c': 'd'}, name='wood cut across', joins='~')
    s.floor('tree', planks, {'a': 'c', 'b': 'c', 'c': 'd', 'd': 'e'}, 'k', 'planks of the deck', key='deck', joins='~')
    s.strew('.', 'tree', [knotted, strewn((4, 4, 1), (11, 11, -1)), strewn((10, 5, -1))], 5)
    s.strew('k', 'tree', [lambda x, y: 'e' if math.hypot(x - 6, (y - 11.5) * 1.5) < 1.6 else 'd' if math.hypot(x - 6, (y - 11.5) * 1.5) < 3 else planks(x, y)], 7)
    s.look('')
    s.looks['deck'] = ('', 'deck')
    s.area('~', 'leaves round the deck', 'tree', among, solid=True, ground='deck', joins='X', key='leaves')

    l = s.layer(9, 7, 'tree')                                                  # the heart of the tree: its rings, a thousand of them
    c = l.canvas
    for n, r in enumerate((70, 68, 61, 59.6, 51, 49.6, 41, 39.6, 31, 29.6, 21, 19.6, 11, 9.6, 3)):
        wob = lambda a: 1 + .02 * math.sin(a * 5) + .016 * math.sin(a * 3 + 1)
        col = ('K' if n == 0 else 'e' if n == 1 else 'd') if n % 2 == 0 or n < 2 else ('c' if n == 3 else 'b' if n % 4 else 'a')
        c.fill(lambda x, y, r=r: math.hypot(x - 71.5, (y - 55.5) * 1.28) <= r * wob(math.atan2(y - 55.5, x - 71.5)), col)
    k.even(c)
    for a in (200, 318):                                                   # two old splits
        u = math.radians(a)
        k.line(c, 71.5 + math.cos(u) * 34, 55.5 + math.sin(u) * 27, 71.5 + math.cos(u + .05) * 60, 55.5 + math.sin(u + .05) * 47, .7, 'e')
    s.thing_on('rings of the tree', l, ['floor'] * 7, [''], solid=[[0] * 9] * 7, note='9 x 7, walked on')

    l = s.layer(6, 5, 'tree')                                                  # a counter under a roof of leaves
    c = l.canvas
    for x in (6, 84):
        c.box(x, 14, x + 5, 66, 'K', 'd').v_line(x + 1, 15, 65, 'b')
    c.box(2, 46, 93, 77, 'K', 'd').rect(3, 47, 92, 55, 'a').h_line(3, 92, 55, 'c').h_line(3, 92, 56, 'K')
    for x in range(10, 90, 12):
        c.v_line(x, 57, 76, 'e').v_line(x + 1, 57, 76, 'c')
    c.h_line(3, 92, 76, 'f')
    c.fill(lambda x, y: 57 <= y <= 72 and abs(x - 47.5) < 9 and math.hypot((x - 47.5) / 9, (y - 64.5) / 8) < 1, 'K').fill(lambda x, y: math.hypot((x - 47.5) / 8, (y - 64.5) / 7) < 1, 'h')
    k.line(c, 43, 69, 53, 59, .6, 'g')
    g.box(c, 12, 38, 26, 50, 'wbd'), c.rect(14, 40, 24, 46, 'i').rect(15, 41, 20, 42, 'g')
    c.box(70, 44, 82, 51, 'K', 'w').h_line(72, 80, 47, 'd').h_line(72, 78, 49, 'd')

    def roof(x, y):
        foot = 25 + 4 * abs(math.sin((x + 2) * math.pi / 13))
        return 1 <= x <= 94 and 5 + 5 * abs(math.sin(x * math.pi / 19)) * -1 + 3 < y < foot
    edge = {(x, y) for x in range(96) for y in range(32) if roof(x, y)}
    c.fill(lambda x, y: (x, y) in edge, lambda x, y: 'K' if any((x + a, y + b) not in edge for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))) else leaves(x % 16, y % 16))
    for x in (30, 64):
        c.v_line(x, 27, 32, 'K'), k.ball(c, x + .5, 37, 4.6, 'wyYr', 'K')
    s.thing_on('counter under leaves', l, ['floor'] * 5, [''], solid=[[0] * 6, [0] * 6, [1] * 6, [1] * 6, [1] * 6], over=2, behaviour={(x, 4): 0x80 for x in range(6)}, note='6 x 5; the one who serves stands in its second row')

    l = s.layer(3, 3, 'tree')                                                  # a hole in the trunk, and the day behind it
    c = l.canvas
    for r, col in ((22, 'K'), (21, 'b'), (18, 'e'), (16.4, 'K')):
        c.fill(lambda x, y, r=r: math.hypot((x - 23.5) * (.98 + .05 * math.sin(y / 5)), (y - 21) * 1.12) <= r, col)
    inside = lambda x, y: math.hypot((x - 23.5) * (.98 + .05 * math.sin(y / 5)), (y - 21) * 1.12) <= 15.4
    c.fill(inside, lambda x, y: 'y' if y < 20 else 'w' if y < 24 else leaves(x % 16, y % 16))
    c.fill(lambda x, y: inside(x, y) and math.hypot(x - 11, y - 8) < 10, lambda x, y: leaves((x + 5) % 16, y % 16))
    s.thing_on('knothole', l, ['top', 'mid', 'low'], [''], note='3 x 3, on the wall')

    l = s.layer(1, 4, 'tree')                                                  # fruit that gives light
    c = l.canvas
    for x, long in ((4, 20), (10, 38)):
        c.fill(lambda a, b, x=x, long=long: b < long and a == x + round(math.sin(b / 4)), 'i')
        c.rect(x + 1, 8, x + 3, 9, 'h').rect(x - 3, 15, x - 1, 16, 'h')
        k.ball(c, x + .5, long + 4, 5, 'wyYr', 'K')
    s.thing_on('lights on a vine', l, ['top', 'mid', 'low', 'floor^'], [''], note='1 x 4, hangs down the wall; its last row is walked under', over=4, solid=[[1], [1], [1], [0]])

    l = s.layer(4, 3, 'tree')                                                  # a root that has come up through the floor
    c = l.canvas
    for grow, col in ((1.2, 'K'), (0, 'd')):
        for i in range(60):
            t = i / 59
            g.oval(c, 6 + 52 * t, 40 - 26 * math.sin(math.pi * t) ** .8, 5.6 - 2 * t + grow, 4.8 - 1.4 * t + grow, col)
    for i in range(50):
        t = i / 49
        c.dot(int(6 + 50 * t), int(37 - 26 * math.sin(math.pi * t) ** .8), 'b')
    for x, y in ((18, 16), (34, 12), (48, 22)):
        g.oval(c, x, y, 4, 2.6, 'j'), g.oval(c, x - .5, y - .6, 3, 1.8, 'h')
    s.thing_on('root in the floor', l, ['floor'] * 3, [''], solid=[[0] * 4, [1] * 4, [1, 0, 0, 1]], over=1)

    l = s.layer(2, 2, 'tree')                                                  # a stump to sit on
    c = l.canvas
    c.fill(lambda x, y: 4 <= x <= 27 and 12 <= y <= 25 or math.hypot((x - 15.5) / 12, (y - 25) / 5.4) <= 1, 'K').fill(lambda x, y: 5 <= x <= 26 and 12 <= y <= 25 or math.hypot((x - 15.5) / 11, (y - 25) / 4.4) <= 1, lambda x, y: 'e' if x % 5 == 0 else 'c' if x < 14 else 'd')
    for r, col in ((12, 'K'), (11, 'a'), (7.6, 'c'), (6.6, 'a'), (3, 'c')):
        g.oval(c, 15.5, 11, r, r * .6, col)
    s.thing_on('stump to sit on', l, ['floor'] * 2, ['', 'deck'], solid=[[0, 0], [1, 1]], over=1)

    l = s.layer(3, 3, 'tree')                                                  # steps cut into the wood
    c = l.canvas
    c.fill(lambda x, y: 4 <= x <= 43 and (y > 18 or math.hypot((x - 23.5) / 20, (y - 18) / 17) <= 1), 'K').fill(lambda x, y: 5 <= x <= 42 and (y > 18 or math.hypot((x - 23.5) / 19, (y - 18) / 16) <= 1), lambda x, y: 'b' if x < 9 or y < 5 else 'd')
    c.fill(lambda x, y: 11 <= x <= 36 and (y > 18 or math.hypot((x - 23.5) / 13, (y - 18) / 11) <= 1), 'K')
    c.fill(lambda x, y: 12 <= x <= 35 and y > 12, lambda x, y: ('f' if y % 5 == 4 else 'e' if y < 20 else 'd' if y < 30 else 'c' if y < 40 else 'b'))
    s.thing_on('stairs up', l, ['top', 'mid', 'low'], [''], solid=[[1] * 3] * 2 + [[1, 0, 1]], door=(1, 2), behaviour={(1, 2): g.UP}, note='3 x 3')

    l = s.layer(4, 4, 'tree')                                                  # the board of the wins
    c = l.canvas
    for x in (8, 50):
        c.box(x, 20, x + 5, 60, 'K', 'd').v_line(x + 1, 21, 59, 'b')
    g.box(c, 2, 4, 61, 44, 'bcd'), c.box(6, 8, 57, 40, 'K', 'a')
    for n in range(4):
        y = 12 + n * 7
        c.rect(10, y, 13, y + 3, 'Yhri'[n]).h_line(17, 44 - n * 5, y + 1, 'e').h_line(17, 40 - n * 6, y + 3, 'c').rect(50, y, 53, y + 3, 'd')
    s.thing_on('board of the wins', l, ['floor'] * 4, [''], solid=[[0] * 4, [0] * 4, [1] * 4, [1, 0, 0, 1]], over=2)

    # the deck
    l = s.layer(7, 5, 'tree')
    c = l.canvas
    for r, col in ((54, 'K'), (53, 'h'), (50, 'K'), (49, 'c')):
        g.oval(c, 55.5, 39.5, r, r * .7, col)
    c.fill(lambda x, y: c.get(x, y) == 'c' and y % 8 == 7, 'e')
    c.fill(lambda x, y: math.hypot(x - 55.5, (y - 39.5) / .7) < 49 and abs(y - 39.5) < 2, 'h')
    for grow, col in ((1.2, 'K'), (0, 'h')):                                   # a leaf in the middle, its vein the line
        c.fill(lambda x, y: abs(x - 55.5) <= 25 + grow and abs(y - 39.5) <= 13 * math.cos((x - 55.5) / 25 * 1.5) ** .8 + grow if abs(x - 55.5) < 25.9 else False, col)
    c.fill(lambda x, y: c.get(x, y) == 'h' and abs(x - 55.5) < 24 and y < 38 and y > 26 and (x + y) % 9 != 0, 'g')
    c.h_line(30, 81, 39, 'j').h_line(30, 81, 40, 'j')
    s.thing_on('leaf one fights on', l, ['deck'] * 5, ['deck'], solid=[[0] * 7] * 5, note='7 x 5, walked on')
    l = s.layer(3, 5, 'tree')                                                  # a branch with a lamp
    c = l.canvas
    for grow, col in ((1.2, 'K'), (0, 'd')):
        for i in range(70):
            t = i / 69
            g.oval(c, 8 + 6 * math.sin(t * 5), 72 - 56 * t, 5 - 1.6 * t + grow, 4 + grow, col)
        for i in range(30):
            t = i / 29
            g.oval(c, 12 + 24 * t, 30 - 12 * t, 3 - t + grow, 2.6 - t + grow, col)
    for i in range(60):
        t = i / 59
        c.dot(int(6 + 6 * math.sin(t * 5)), int(70 - 52 * t), 'b')
    blob = {(x, y) for x in range(48) for y in range(30) if any(math.hypot(x - a, y - b) < r for a, b, r in ((14, 14, 12), (30, 12, 11), (38, 18, 8)))}
    c.fill(lambda x, y: (x, y) in blob, lambda x, y: 'K' if any((x + a, y + b) not in blob for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))) else leaves(x % 16, y % 16))
    c.v_line(36, 25, 32, 'K'), k.ball(c, 36.5, 38, 5.6, 'wyYr', 'K')
    s.thing_on('branch with a light', l, ['deck'] * 5, ['deck'], solid=[[0] * 3] * 4 + [[1, 0, 0]], over=4)
    l = s.layer(5, 3, 'tree')                                                  # boughs that hang into the picture
    c = l.canvas
    blob2 = {(x, y) for x in range(80) for y in range(48) if any(math.hypot(x - a, y - b) < r for a, b, r in ((10, 10, 14), (28, 8, 13), (46, 7, 11), (62, 5, 9), (8, 26, 11), (14, 38, 7)))}
    c.fill(lambda x, y: (x, y) in blob2, lambda x, y: 'K' if any((x + a, y + b) not in blob2 and x + a >= 0 and y + b >= 0 for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))) else leaves(x % 16, y % 16))
    s.thing_on('boughs over the deck', l, ['deck'] * 3, ['deck'], solid=[[0] * 5] * 3, over=3, note='5 x 3, in the left upper corner; walked under')
    l = s.layer(1, 2, 'tree')
    c = l.canvas
    k.tube(c, 5, 10, 6, 28, 'bccde', 'K'), g.oval(c, 7.5, 6, 4, 3, 'K'), g.oval(c, 7.5, 6, 3, 2, 'a'), c.rect(4, 14, 11, 17, 'K').rect(5, 15, 10, 16, 'y')
    s.thing_on('post with a rope', l, ['deck'] * 2, ['deck'], solid=[[0], [1]], over=1)
    l = s.layer(3, 2, 'tree')                                                  # the ladder one came by
    c = l.canvas
    c.box(6, 2, 41, 29, 'K', 'f').rect(8, 4, 39, 27, 'j').box(12, 2, 16, 29, 'K', 'c').box(31, 2, 35, 29, 'K', 'c')
    for y in (6, 13, 20):
        c.box(13, y, 34, y + 3, 'K', 'a')
    s.thing_on('ladder down', l, ['deck'] * 2, ['deck'], solid=[[1, 0, 1], [1, 1, 1]], door=(1, 0), behaviour={(1, 0): g.DOWN}, note='3 x 2; one steps on it from the north')
    return s, ('The Battle Tree. M the trunk from above, W its wood from inside (3 rows, moss at the foot), . wood cut across; for the deck: k planks, ~ the leaves round it (solid, 2 deep or more; '
               'the deck needs neither M nor W). The way out of the hall is `mat`, of the deck `ladder down`.')
