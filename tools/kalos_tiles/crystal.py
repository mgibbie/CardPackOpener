"""KalosCrystal: Hoenn's cave set as it is, with large crystals and a mine added (Glittering Cave, Reflection Cave, Terminus Cave).

The cave's own pieces, metatiles and palettes keep their numbers, so everything the kit knows of the cave holds here too; the new
ones take the numbers and the three palettes that the cave leaves free.
"""
import math

import sheets
from build import extend, Layer
from canvas import Canvas
from grounds import SIDES
from small_things import bats

SHARD = {' ': 0, 'K': 1, 'a': 2, 'b': 3, 'c': 4, 'd': 5, 'e': 6, '*': 7, 'o': 8, 'w': 9, 'W': 10, 'v': 11, 'V': 12, 'i': 13, 'I': 14, 'j': 15}
MINE = '412931 cda473 a47b52 7b5a41 5a4139 dee6ee 9ca4b4 6a7383'.split()
BLUE = '29417b eef6ff b4e6ff 73bdf6 4a8bde 3962b4 ffffff'.split() + MINE
VIOLET = '5a2962 fff6ff f6cdff e694ee b462cd 8b419c ffffff'.split() + MINE
AMBER = '6a3131 fff6d5 ffe694 ffb452 e67b39 ac4a31 ffffff'.split() + MINE


def shard(c, x, y, lean, long, wide, tip):
    """one crystal: its foot at x, y, leaning by `lean` degrees; three faces, lit from the left, and a cut point"""
    a = math.radians(lean)
    ux, uy, box = math.sin(a), -math.cos(a), int(long + wide + 2)
    inside = {}
    for j in range(y - box, y + 3):
        for i in range(x - box, x + box):
            dx, dy = i + .5 - x, j + .5 - y
            u, v = dx * ux + dy * uy, dx * -uy + dy * ux
            half = wide if u < long - tip else wide * (long - u) / tip
            if u >= -1.5 and u <= long and abs(v) <= half:
                r, top = v / wide, u > long - tip - (abs(v + wide * .15) * .5)
                inside[i, j] = ('*' if r < -.1 else 'a' if r < .45 else 'c') if top else 'a' if r < -.55 else 'b' if r < -.1 else 'c' if r < .5 else 'd'
                if not top and u < long * .28 and inside[i, j] in 'bcd':
                    inside[i, j] = {'b': 'c', 'c': 'd', 'd': 'e'}[inside[i, j]]
                if not top and -.4 < r < -.25 and u > long * .4:
                    inside[i, j] = '*'
    for (i, j), k in inside.items():
        edge = any((i + p, j + q) not in inside for p, q in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        c.dot(i, j, 'K' if edge else k)


def cluster(w, h, shards):
    c = Canvas(w, h, SHARD)
    for s in shards:
        shard(c, *s)
    return c


def big():
    return cluster(48, 64, [(16, 56, -24, 38, 6, 10), (33, 56, 22, 34, 6, 10), (25, 58, 2, 56, 9, 15), (12, 60, -36, 20, 5, 8), (37, 60, 34, 21, 5, 8), (20, 62, -10, 24, 5, 8), (31, 62, 14, 17, 5, 7)])


def middle():
    return cluster(32, 48, [(10, 43, -20, 27, 5, 8), (22, 43, 22, 22, 5, 8), (16, 45, 3, 39, 7, 12), (12, 46, -14, 13, 4, 6), (23, 46, 24, 11, 4, 6)])


def small():
    return cluster(16, 16, [(4, 14, -26, 9, 3, 4), (12, 14, 26, 8, 3, 4), (8, 14, 0, 13, 3.4, 5)])


def track(near):
    """a mine's rails; which of N 1, E 2, S 4, W 8 go on"""
    c = Canvas(16, 16, SHARD)
    n, e, s, w = near & 1, near & 2, near & 4, near & 8
    turn = bool(n) != bool(s) and bool(e) != bool(w)
    if turn:
        cx, cy = 16 if e else 0, 16 if s else 0
        ring = lambda x, y: math.hypot(x + .5 - cx, y + .5 - cy)
        for y in range(16):
            for x in range(16):
                d, a = ring(x, y), math.degrees(math.atan2(abs(y + .5 - cy), abs(x + .5 - cx)))
                if 1.5 < d < 14.5 and any(abs(a - m) * d < 80 for m in (15, 45, 75)):
                    c.dot(x, y, 'V' if any(abs(a - m) * d < 48 for m in (15, 45, 75)) else 'K')
        for y in range(16):
            for x in range(16):
                for r in (4.5, 11.5):
                    if abs(ring(x, y) - r) < 1.1:
                        c.dot(x, y, 'i' if ring(x, y) < r else 'j')
        return c
    across, along = (e or w) or not near, n or s
    if across:
        for x in (2, 10):
            c.rect(x, 1, x + 3, 14, 'V').v_line(x, 1, 14, 'v').h_line(x, x + 3, 14, 'K')
    if along:
        for y in (2, 10):
            c.rect(1, y, 14, y + 3, 'V').h_line(1, 14, y, 'v').h_line(1, 14, y + 3, 'K')
    if across:
        for y in (3, 11):
            c.h_line(0, 15, y, 'i').h_line(0, 15, y + 1, 'j')
    if along:
        for x in (3, 11):
            c.v_line(x, 0, 15, 'i').v_line(x + 1, 0, 15, 'j')
    return c


def cart():
    """a mine cart with a load of ore, two wide and two high"""
    c = Canvas(32, 32, SHARD)
    for s in ((9, 13, -20, 11, 3.5, 5), (22, 13, 18, 11, 3.5, 5), (15, 13, 0, 13, 4, 6)):
        shard(c, *s)
    for y in range(11, 26):
        a = 3 + (y - 11) // 5
        c.h_line(a, 31 - a, y, 'I').dot(a, y, 'K')
        c.dot(31 - a, y, 'K')
    c.box(2, 10, 29, 13, 'K', 'i').h_line(3, 28, 12, 'I').h_line(6, 25, 25, 'K').h_line(6, 25, 24, 'j')
    for x in (9, 21):
        c.v_line(x, 14, 23, 'i').v_line(x + 1, 14, 23, 'j')
    for x in (7, 19):
        c.art(x, 24, [' KKK ', 'KijjK', 'Kj*jK', 'KjjjK', ' KKK '])
    return c


def timber():
    """a mine's timber frame, three wide and three high; its middle is walked through"""
    c = Canvas(48, 48, SHARD)
    for x in (3, 37):
        c.box(x, 10, x + 7, 47, 'K', 'W').v_line(x + 1, 11, 46, 'w').v_line(x + 5, 11, 46, 'v').v_line(x + 6, 11, 46, 'V')
        for y in (22, 35):
            c.h_line(x + 3, x + 4, y, 'v').h_line(x + 2, x + 3, y + 1, 'v')
    for k in range(7):
        c.h_line(11 + k, 13 + k, 21 - k, 'W').dot(10 + k, 21 - k, 'K')
        c.dot(14 + k, 21 - k, 'K')
        c.h_line(34 - k, 36 - k, 21 - k, 'v').dot(33 - k, 21 - k, 'K')
        c.dot(37 - k, 21 - k, 'K')
    c.box(0, 4, 47, 13, 'K', 'W').h_line(1, 46, 5, 'w').h_line(1, 46, 11, 'v').h_line(1, 46, 12, 'V')
    for x in (6, 41):
        c.rect(x, 7, x + 1, 8, 'j')
    return c.h_line(14, 22, 8, 'v').h_line(27, 35, 9, 'v')


def make(general):
    s = extend('gTileset_KalosCrystal', 'cave', {12: ('blue', BLUE), 13: ('violet', VIOLET), 14: ('amber', AMBER)}, general)
    cave = sheets.tables()[('emerald', 'gTileset_Cave')]
    s.letters, s.things = dict(cave['letters']), dict(cave['things'])
    s.old = set(s.letters) | set(s.things)
    s.table = {'colours': cave['colours'], 'same': cave['same'], 'with': cave['with'], 'walls': cave['walls'], 'border': cave['border']}
    s.grounds = {'plain': s.meta[1][:4], 'pale': s.meta[795 - 512][:4]}
    for name, bank, grounds in (('blue', 'blue', ('pale', 'plain')), ('violet', 'violet', ('pale',)), ('amber', 'amber', ('plain',))):
        s.thing('large %s crystal' % name, [Layer(big(), bank)], 2, grounds=grounds, on=True)
        s.thing('%s crystal' % name, [Layer(middle(), bank)], 1, grounds=grounds, on=True)
        s.thing('small %s crystal' % name, [Layer(small(), bank)], 0, grounds=grounds, on=True)
    s.letters['t'] = {'name': 'mine track', 'mask': {k: s.ground_tile([Layer(track(v), 'amber')], 0, 'plain') for k, v in SIDES.items()}}
    s.thing('mine cart', [Layer(cart(), 'amber')], 0, grounds=('plain',), on=True)
    s.thing('mine timber', [Layer(timber(), 'amber')], 2, open_=[(1, 2)], grounds=('plain',), on=True)
    s.grounds['face'] = s.meta[537 - 512][:4]                  # the straight foot of a wall
    for k in range(3):
        s.thing('bats asleep %d' % (k + 1), [Layer(bats(k), 'violet')], 0, grounds=('face',))
    s.things = {k: v for k, v in s.things.items() if not k.endswith(' on pale') and (not k.endswith(' on plain') or 'blue' in k)}
    return s, ('Hoenn\'s Cave set whole (its letters, things and colours; the same tile numbers) with large crystals, a mine\'s track, cart and timber added. '
               'Blue and violet crystals stand on the colour "pale", amber ones, the track (t), the cart and the timber on the plain brown floor; a blue one on brown is "blue crystal on plain". "bats asleep 1" to 3 hang on the straight foot of a wall.')
