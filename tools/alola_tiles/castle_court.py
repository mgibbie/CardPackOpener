"""AlolaCastleCourt: TEAM ROCKET'S CASTLE: the court of AETHER PARADISE stone for stone, under red light, and a brick castle where the mansion stood."""
from aether_court import court
from build import Layer
from canvas import Canvas, HOUSE as H
from gymkit import ellipse
from room import compact
from white import write

SEA = 'f8d0d0 d8a0a8 a86478 703858 502448 885068 38183c 5c2444 4a1c3c 34142e c08898 985068 6c2c4c 582444 5c4c50'.split()
GRASS = 'c8b46c 947c50 5c4438 342028 a06048 4c3440 743840 2c1828 e89c70 cc4c50 902c40 a08c70 786c58 5c5444 40343c'.split()
RED = '1c1226 9c94ac 7c7290 685e7c 524866 3e3452 2a2038 ff8c70 e03444 8c1c34 fff0c0 f8b448 c87030 f090a8 984068'.split()
BRICK = '2c1424 f0a884 cc6858 9c4048 682c40 f4c8a0 d08868 a8584c 74383e ffe888 f0a048 c4b4bc 74667c fff4e0 cc2c44'.split()


def bricks(x, y):
    """courses of long bricks"""
    y, x = y % 8, (x + 8 * (y // 8 % 2)) % 16
    return 'V' if y == 7 or x == 15 else 'W' if y == 0 or x == 0 else 'v'


def wall(c, x0, y0, x1, y1, round_=False):
    """round_: a tower, lit on its left"""
    n = x1 - x0
    c.fill(lambda x, y: True, lambda x, y: bricks(x, y) if not round_ or n * .22 < x - x0 < n * .7 else {'V': 'V', 'W': 'w', 'v': 'W'}[bricks(x, y)] if x - x0 <= n * .22 and x - x0 > 2 else 'V' if (x - x0) > n * .86 and bricks(x, y) == 'v' else bricks(x, y), (x0, y0, x1, y1))
    return c.v_line(x0, y0, y1, 'K').v_line(x1, y0, y1, 'K').h_line(x0, x1, y1, 'K')


def battlements(c, x0, x1, y):
    """merlons, eight wide, over a jutting course; 24 high from y"""
    c.rect(x0, y + 9, x1, y + 19, 'W').h_line(x0, x1, y + 10, 'w')
    for x in range(x0, x1 + 1):
        if (x - x0) % 16 < 10:
            c.v_line(x, y, y + 9, 'K' if (x - x0) % 16 in (0, 9) else 'W').dot(x, y, 'K')
            if 0 < (x - x0) % 16 < 9:
                c.dot(x, y + 1, 'w').dot(x, y + 2, 'w')
        else:
            c.dot(x, y + 9, 'K')
        c.dot(x, y + 14, 'v').dot(x, y + 15, 'V')
        c.dot(x, y + 20, 'K').dot(x, y + 21, 'Q').dot(x, y + 22, 'V' if x % 8 < 5 else 'Q')
    return c.v_line(x0, y, y + 20, 'K').v_line(x1, y if (x1 - x0) % 16 < 10 else y + 9, y + 20, 'K')


def slit(c, x, y, h=18, w=8):
    """a lit window with a pointed head"""
    c.fill(lambda u, v: abs(u - x - w / 2 + .5) <= min(w / 2, (v - y) * .9 + .6), 'K', (x, y, x + w - 1, y + h))
    c.fill(lambda u, v: abs(u - x - w / 2 + .5) <= min(w / 2, (v - y) * .9 + .6) - 1.2, lambda u, v: 'g' if v - y < h * .6 else 'G', (x, y + 1, x + w - 1, y + h - 1))
    c.h_line(x - 1, x + w, y + h, 'K').h_line(x - 1, x + w, y + h + 1, 'w').h_line(x - 1, x + w, y + h + 2, 'K')


def rampart(x, y, near):
    """the castle's own bricks for the terraces: a coping, courses, a dark foot"""
    if not near & 8 and x == 0 or not near & 2 and x == 15:
        return 'K'
    if not near & 1 and y < 7:
        return 'K' if y in (0, 6) else 'w' if y == 1 else 'W' if y < 4 else 'v'
    if not near & 4 and y > 11:
        return 'K' if y in (12, 15) else 'Q'
    return bricks(x, y)


def castle():
    """seventeen wide and eleven high, as the mansion it stands in place of: two round towers, a wall, a high keep with a banner, the same broad steps"""
    c = Canvas(272, 176)
    wall(c, 40, 78, 100, 175)
    battlements(c, 40, 100, 62)
    for x in (62, 78):
        slit(c, x, 92)
        slit(c, x, 124)
    # the tower at the corner, with a pointed roof
    wall(c, 4, 58, 52, 175, True)
    for y in range(4, 44):
        h = (y - 3) * .68
        for x in range(0, 57):
            u = x - 28
            if abs(u) <= h:
                c.dot(x, y, 'K' if abs(u) > h - 1.4 or y == 43 else 'Q' if y % 8 == 7 else 'r' if u < -h * .45 else 'R' if u < h * .25 else 'q')
    c.v_line(28, 0, 5, 'K')
    battlements(c, 1, 55, 42)
    for y in (76, 108):
        slit(c, 23, y, 20, 10)
    c.rect(2, 160, 100, 175, 'Q').h_line(2, 100, 159, 'K').h_line(2, 100, 160, 'V').h_line(2, 100, 167, 'K').h_line(2, 100, 175, 'K').v_line(2, 159, 175, 'K')
    for x in range(12, 100, 16):
        c.v_line(x, 161, 166, 'K').v_line(x + 8, 168, 174, 'K')
    # the keep
    wall(c, 84, 26, 140, 175)
    battlements(c, 80, 140, 12)
    for y in (46, 78):
        slit(c, 92, y, 20, 10)
    # the gate under its arch
    ellipse(c, 135.5, 126, 31, 26, 'K')
    ellipse(c, 135.5, 126, 30, 25, 't')
    ellipse(c, 135.5, 126, 25, 20, 'K')
    c.rect(105, 126, 135, 143, 'K').rect(106, 126, 110, 143, 't').rect(112, 126, 135, 143, 'Q')
    ellipse(c, 135.5, 126, 23, 18, 'Q')
    for k in range(5):
        c.dot(109 + k, 114 - 2 * k, 'K').dot(110 + k, 115 - 2 * k, 'K')
    c.box(120, 114, 151, 143, 'K', 'T').rect(122, 116, 134, 143, 'q').v_line(128, 116, 143, 'K').rect(122, 122, 135, 124, 'T').rect(122, 135, 135, 137, 'T').v_line(135, 114, 143, 'K').h_line(122, 134, 116, 'R')
    c.dot(133, 130, 'g').dot(133, 131, 'G')
    for k in range(8):
        y = 144 + 4 * k
        c.rect(94, y, 135, y + 3, 't').h_line(94, 135, y, '*').h_line(94, 135, y + 2, 'T').h_line(94, 135, y + 3, 'T')
    c.box(85, 141, 95, 175, 'K', 'v').rect(86, 142, 94, 145, 'w').h_line(86, 94, 146, 'K').v_line(94, 147, 174, 'V')
    c.px[:, 136:] = c.px[:, 135::-1]
    # the banner, and fires beside the gate
    c.box(116, 36, 155, 40, 'K', 'T').h_line(117, 154, 37, 't')
    c.box(120, 40, 151, 92, 'K', 'e').v_line(121, 41, 90, 'R').rect(149, 41, 150, 90, 'q')
    c.box(124, 45, 147, 82, '*')
    write(c, 130, 52, 'R', '*', 4)
    for x in (97, 168):
        c.box(x, 122, x + 6, 125, 'K', 't').box(x + 2, 126, x + 4, 132, 'K', 'T').art(x - 1, 111, ['   e    ', '  ee    ', '  eGe   ', ' eGGee  ', ' eGgGee ', 'eGggGGe ', 'eGg*gGe ', 'eGg**Ge ', ' eGgGe  '], {})
    return c


def make(general):
    s = court('CastleCourt', general, SEA, GRASS, RED, BRICK, ('brick castle', [Layer(castle(), 'house')]), 'y', (H, rampart))
    s.grounds.pop('wall')                                      # the castle is of the terrace's brick: that is its own wall, not a ground that shows under it
    for name in [n for n in s.things if ' in the wall' in n]:  # no wall of this court has a door or a window: their room goes to what stands on the kerbs
        s.things.pop(name)
    compact(s)
    return s, NOTE


NOTE = 'The same court in red light, the brick castle where the mansion stood. The letters and all other stamps are those of the white court: one ground plan serves both. "brick castle" 17x11: door [8, 8], its steps are columns 6 to 10. "south gate": arrows out on its lowest row, columns 1 to 3. Keep a palm one tile off the kerb of g.'
