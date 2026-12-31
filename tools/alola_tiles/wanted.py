"""Things the maps asked for when their sets had long been drawn: the restaurant's open front, a trial barrier, the captain's gate, a tree in which
something moves, a wrecked trailer, the score board, the front of a hall in the rock, a door in a ship's wall, a tail of steel."""
import math

from canvas import Canvas
from grounds import LEAF, ROCK
from inside import SEA
from market import BOWL, tall_house


def restaurant():
    """Konikoni's restaurant, seven wide and seven high: a shop below, above it a dining room open to the street, two tables taken (market.ROSE)"""
    c = tall_house(7, 2, 48, BOWL)
    c.box(9, 46, 102, 70, 'K', 'T').rect(10, 47, 101, 50, 'K').rect(10, 51, 101, 61, 'e').rect(10, 51, 101, 52, 'V').rect(10, 60, 101, 69, 'W')
    for x in (12, 84):                                       # a paper screen at each end of the room
        c.box(x, 52, x + 15, 62, 'K', 'w').v_line(x + 5, 53, 61, 't').v_line(x + 10, 53, 61, 't').h_line(x + 1, x + 14, 57, 't')
    for x in (31, 67):                                       # a table with its bowls, a guest at each side
        for g, coat in ((x, 'q'), (x + 11, 'V')):
            c.art(g, 53, [' KKK ', 'KtttK', 'KwwwK', ' KKK ']).box(g - 1, 57, g + 5, 63, 'K', coat)
        c.box(x - 2, 61, x + 17, 63, 'K', 't').h_line(x - 1, x + 16, 61, '*')
        c.dot(x + 5, 60, 'R').dot(x + 6, 60, 'R').dot(x + 9, 60, 'R').dot(x + 10, 60, 'R')
        c.h_line(x + 5, x + 6, 59, '*').h_line(x + 9, x + 10, 59, '*')
    for x in (28, 55, 82):                                   # posts of the front
        c.box(x, 46, x + 2, 70, 'K', 't')
    c.box(3, 71, 108, 78, 'K', 'T')                          # the rail before them
    for x in range(6, 108, 4):
        c.v_line(x, 72, 77, 't')
    c.box(2, 69, 109, 72, 'K', 't').h_line(3, 108, 70, 'W')
    for x in (18, 41, 68, 91):                               # lanterns under the eaves
        c.v_line(x + 1, 45, 47, 'K').art(x - 3, 47, ['  KKKKK  ', ' K*eeeqK ', 'K*eeeeeqK', 'KeeeeeeqK', ' KeeeeqK ', '  KKKKK  ', '    e    '])
    w = len(BOWL[0])
    return c.box(47, 64, 64, 79, 'K', '*').h_line(48, 63, 65, 'e').h_line(48, 63, 78, 'e').art(56 - w // 2, 69, BOWL)


def trial_barrier():
    """a yellow beam with dark bars on two trestles, a lamp at each end; two wide and one high, it shuts the way to a place of trial (white.RED)"""
    c = Canvas(32, 16)
    c.rect(1, 4, 30, 10, 'e')
    for x in range(1, 31):
        for y in range(5, 10):
            if (x + y) % 8 < 4:
                c.dot(x, y, 'Q')
    c.h_line(1, 30, 4, 'K').h_line(1, 30, 10, 'K').v_line(1, 4, 10, 'K').v_line(30, 4, 10, 'K')
    for x in (2, 27):
        c.box(x, 0, x + 2, 4, 'K', 'R').dot(x + 1, 1, 'r')
    for x in (5, 25):
        c.rect(x, 11, x, 14, 'K').v_line(x + 1, 11, 14, 'v').h_line(x - 1, x + 2, 15, 'V')
    return c


def captains_gate():
    """a gate over a road that runs from west to east, seen from its side: the long tiled roof over the beam, the near post with its lamp;
    two wide and seven high, the way goes under it in the fourth to the sixth row (tiled.MALIE)"""
    c = Canvas(32, 112)
    for x, y0, y1 in ((11, 86, 110),):                       # the near post, red, on a foot of stone
        c.box(x, y0, x + 9, y1, 'K', 'e').v_line(x + 1, y0, y1 - 1, '*').v_line(x + 2, y0, y1 - 1, 'e').rect(x + 7, y0, x + 8, y1 - 1, 'T')
        c.box(x - 3, y1 - 8, x + 12, y1, 'K', 'v').h_line(x - 2, x + 11, y1 - 7, 'w').h_line(x - 2, x + 11, y1 - 1, 'V')
    top, foot = 10, 80
    edge = lambda x: foot + round(abs(x - 15.5) * .5)
    for y in range(top, foot + 8):                           # two slopes, the light from the left; every tile four high
        half = 14 if y > top + 3 else 11 + y - top
        for x in (x for x in range(16 - half, 16 + half) if y <= edge(x)):
            k, left = (y + (abs(x - 15.5) > 7) * 2) % 4, x < 16
            c.dot(x, y, 'K' if x in (16 - half, 15 + half) else ('Q' if left else 'K') if k == 3 else ('r' if left and k == 0 else 'R' if left else 'q' if k < 2 else 'Q'))
    for x in (8, 23):
        for y in range(top + 6, foot, 8):
            c.dot(x, y + 1, 'q' if x < 16 else 'Q')
    c.box(13, top - 4, 18, foot + 1, 'K', 'R').v_line(14, top - 3, foot, 'r').v_line(17, top - 3, foot, 'Q')      # the ridge
    c.box(11, top - 7, 20, top - 1, 'K', 'q').h_line(12, 19, top - 6, 'r').rect(14, top - 5, 17, top - 3, 'G')
    for x in range(2, 30):                                   # the gable: a turned-up edge, boards in its shade
        y, left = edge(x), x < 16
        c.rect(x, y + 1, x, y + 1, 'r' if left else 'q').dot(x, y + 2, 'R' if left else 'Q').dot(x, y + 3, 'K')
        if 5 < x < 26:
            c.rect(x, y + 4, x, foot + 8, 'V')
    c.box(9, foot + 6, 22, foot + 10, 'K', 'e').h_line(10, 21, foot + 7, '*').h_line(10, 21, foot + 9, 'T')       # the end of the beam
    c.box(13, foot, 18, foot + 6, 'K', 'G').rect(14, foot + 1, 16, foot + 4, 'e')
    c.v_line(6, foot + 9, foot + 12, 'K').h_line(6, 11, foot + 9, 'K')                                          # a lamp on an arm
    return c.box(2, foot + 12, 9, foot + 21, 'K', 'e').rect(4, foot + 13, 7, foot + 20, 'G').rect(5, foot + 14, 5, foot + 18, '*').h_line(3, 8, foot + 16, 'e').h_line(4, 7, foot + 22, 'K')


def shaking_tree():
    """a small round tree, two by two, its crown thrown to one side, strokes of motion beside it and leaves coming down"""
    from plants import clump, ring
    c = Canvas(32, 32, LEAF)
    for y in range(17, 30):
        x = 14 + round((29 - y) * .22)
        c.h_line(x - 1, x + 4, y, 'K').h_line(x, x + 3, y, 'b').dot(x, y, 'o').dot(x + 3, y, 'e')
    c.h_line(11, 20, 30, 'K')
    for y, xs, tones in ((6, (15, 22), 'lLdd'), (9, (11, 18.5, 25.5), 'lLdD'), (13, (8.5, 16, 24), 'lLdD'), (17, (11.5, 20), 'LddD')):
        for x in xs:
            d = Canvas(32, 32, LEAF)
            clump(d, x, y, 4.8, 4.3, tones)
            ring(d, 'D')
            c.paste(d, 0, 0)
    for x, y in ((2, 5), (1, 11)):                           # it swings
        c.art(x, y, ['  K', ' K ', ' K ', 'K  '])
    c.art(28, 19, ['  K', '  K', ' K ', 'K  '])
    for x, y in ((5, 21), (24, 24), (8, 27), (27, 29)):
        c.art(x, y, [' Ll', 'dL '] if x % 2 else ['lL ', ' Ld'])
    return c


def wrecked_trailer():
    """a trailer that will go nowhere again: down on one end, its side stove in, a wheel gone, the door off; four wide and three high (white.RED)"""
    c = Canvas(64, 48)
    lean = lambda x: round(x * .11)
    for x in range(3, 60):
        a, b = 8 + lean(x), 35 + lean(x)
        if 38 < x < 53:                                      # the dent in its roof
            a += round(4 * math.sin((x - 38) / 15 * math.pi))
        for y in range(a, b + 1):
            d = y - a
            c.dot(x, y, 'K' if y in (a, b) or x in (3, 59) else '*' if d < 3 else 'v' if d == 3 or b - y < 5 else 'R' if 7 < b - y < 12 else 'W')
    for x, broken in ((7, True), (42, False)):               # one window broken, one boarded up
        for i in range(12):
            for j in range(9):
                y = 15 + lean(x + i) + j + (1 if x > 38 else 0)
                c.dot(x + i, y, 'K' if i in (0, 11) or j in (0, 8) else 'K' if broken and (i + j) % 7 < 4 and 2 < i < 9 else 'g' if i + j < 8 else 'G')
        if not broken:
            for i in range(-1, 13):
                for k, r in ((2, 'K'), (3, 't'), (4, 'T'), (5, 'K')):
                    c.dot(x + i, 16 + lean(x + i) + k + (i // 5), r)
    c.box(24, 15, 34, 42, 'K', 'Q').rect(25, 16, 33, 24, 'K').v_line(33, 16, 41, 'q')                               # the hole of the door, dark
    for x, y in ((5, 25), (12, 28), (19, 24), (37, 29), (48, 33), (54, 28), (56, 34)):
        c.rect(x, y, x + 2, y + 1, 't').dot(x + 1, y + 2, 'T')                                                   # rust
    for x, y in ((50, 27), (51, 28), (52, 28), (53, 29), (51, 29), (52, 30), (50, 31)):
        c.dot(x, y, 'V')
    for x, y, whole in ((13, 40, True), (52, 42, False)):
        c.fill(lambda a, b: (a - x) ** 2 + (b - y) ** 2 < 25, lambda a, b: 'K' if (a - x) ** 2 + (b - y) ** 2 > (8 if whole else 12) else 'V' if whole else 'Q', (x - 5, y - 5, x + 5, y + 4))
    c.rect(46, 45, 60, 46, 'K').h_line(47, 59, 45, 'V')
    for k in range(20):                                      # the door, lying before it
        c.dot(24 + k, 46 - k // 5, 'K').dot(24 + k, 45 - k // 5, 'w').dot(24 + k, 44 - k // 5, 'K')
    return c.h_line(5, 22, 45, 'Q')


def score_board():
    """the board of Poni Beach, three wide and three high: a wave over it and the best times in rows below (huts.HUT)"""
    c = Canvas(48, 48)
    for x in (6, 38):
        c.box(x, 12, x + 4, 46, 'K', 'w').v_line(x + 1, 13, 45, 'r').v_line(x + 3, 13, 45, 'V').h_line(x - 1, x + 5, 46, 'V')
    c.box(1, 11, 46, 38, 'K', 'W').h_line(2, 45, 12, 'w').h_line(2, 45, 37, 'V').box(3, 14, 44, 35, 'V', 'r')
    for y in range(14, 36):
        c.dot(24, y, 'R') if y % 2 else None
    for n, y in enumerate((18, 23, 28)):                     # a name and a time in every row; nobody can read them from here
        c.rect(6, y, 7, y + 2, 'e' if not n else 'v')
        c.h_line(10, 20 - n * 2, y, 'T').h_line(10, 17 - n, y + 1, 'T')
        for x in (28, 32, 37, 41):
            c.rect(x - 1, y, x, y + 1, 'K')
        c.h_line(5, 43, y + 3, 'q')
    c.h_line(7, 14, 33, 'V').h_line(28, 38, 33, 'V')
    c.fill(lambda x, y: 6 <= x <= 41 and y < 11 and y > 9 - 7 * math.sin((x - 6) / 35 * math.pi) ** .7, lambda x, y: 'G', (4, 0, 44, 11))   # the wave
    for x in range(8, 40):
        y = round(10 - 7 * math.sin((x - 6) / 35 * math.pi) ** .7)
        c.dot(x, y, '*').dot(x, y + 1, 'g')
    for x, y in ((14, 8), (20, 6), (27, 7), (33, 8)):
        c.h_line(x, x + 4, y, 'g')
    c.outline('K', box=(0, 0, 47, 11))
    return c


def rock_hall():
    """the front of a guardian's hall let into a cliff, five wide and four high, in the tones of its own rock: a slab cut in steps on four posts,
    the guardian's face in the middle and the way in under it. Everything comes again from tile to tile, so it costs few pieces"""
    c = Canvas(80, 64, ROCK)
    c.rect(0, 0, 79, 3, 'K').rect(0, 1, 79, 2, 'a').h_line(0, 79, 3, 'P').rect(0, 4, 79, 14, 'P').h_line(0, 79, 13, 'q').h_line(0, 79, 14, 'r').h_line(0, 79, 15, 'K')
    for x in range(0, 80, 8):                                # steps cut into the slab
        c.art(x, 5, ['   KK   ', '  KqqK  ', ' KqQQqK ', 'KqQQQQqK', 'K      K']).h_line(x, x + 7, 10, 'a')
    c.rect(0, 16, 79, 31, 'q').h_line(0, 79, 16, 'P').h_line(0, 79, 23, 'Q').h_line(0, 79, 24, 'P').h_line(0, 79, 31, 'Q')     # two courses under it
    for x in range(0, 80, 8):
        c.v_line(x + 3, 17, 22, 'Q').v_line(x + 4, 17, 22, 'P').v_line(x + 7, 25, 30, 'Q').v_line(x, 25, 30, 'P')
    for x in (0, 16, 48, 64):                                # the posts, a ring round every tile of them
        c.rect(x, 32, x + 15, 63, 'R').rect(x, 32, x, 63, 'K').rect(x + 15, 32, x + 15, 63, 'K')
        c.rect(x + 2, 32, x + 13, 63, 'K').rect(x + 3, 32, x + 12, 63, 'P').rect(x + 3, 32, x + 5, 63, 'p').v_line(x + 4, 32, 63, 'a').rect(x + 10, 32, x + 11, 63, 'q').v_line(x + 12, 32, 63, 'Q')
        for y in (34, 50):
            c.box(x + 1, y, x + 14, y + 4, 'K', 'a').h_line(x + 2, x + 13, y + 3, 'c').rect(x + 11, y + 1, x + 13, y + 3, 'P')
    c.box(24, 3, 55, 31, 'K', 'P').h_line(25, 54, 4, 'a').h_line(25, 54, 5, 'a').v_line(25, 5, 30, 'p').h_line(25, 54, 30, 'q')      # the face
    c.rect(27, 8, 37, 9, 'K').rect(28, 11, 36, 14, 'K').rect(29, 12, 35, 13, 'a').rect(32, 12, 34, 13, 'K').h_line(28, 36, 15, 'q')
    c.v_line(38, 11, 19, 'q').rect(37, 18, 39, 19, 'q').h_line(37, 39, 20, 'K')
    c.rect(29, 23, 39, 28, 'K').rect(30, 24, 39, 27, 'a').v_line(33, 24, 27, 'K').v_line(36, 24, 27, 'K').v_line(39, 24, 27, 'K')
    c.mirror()
    c.rect(32, 32, 47, 63, 'K').v_line(33, 32, 63, 'r').v_line(46, 32, 63, 'r')
    return c.rect(35, 60, 44, 61, 'R').rect(34, 62, 45, 63, 'r')


def ship_door():
    """a door in the ship's wall, one wide and two high: it stands open, over a high sill, and past it are sky, sea and a rail (inside.SEA)"""
    c = Canvas(16, 32, SEA)
    c.rect(0, 2, 15, 31, 'K').rect(1, 3, 14, 31, 'd').v_line(1, 4, 31, 'l').h_line(1, 14, 3, 'l').v_line(14, 4, 31, 'D')
    c.rect(3, 6, 12, 29, 'K').rect(4, 7, 11, 17, 'c').rect(4, 18, 11, 23, 'b').h_line(4, 11, 18, '*').h_line(5, 7, 21, 'c').h_line(8, 11, 10, '*').h_line(9, 11, 9, '*')
    c.rect(4, 24, 11, 28, 'm').h_line(4, 11, 26, 'd').h_line(4, 11, 24, 'l')
    c.h_line(4, 11, 15, 'D').v_line(6, 15, 23, 'D').v_line(10, 15, 23, 'D')
    for y in (8, 20):
        c.rect(1, y, 2, y + 2, 'y')
    return c.rect(1, 29, 14, 30, 'y').h_line(1, 14, 29, 'Y').h_line(0, 15, 31, 'K')


def steel_tail():
    """the end of the steel ship: great links that rise out of the water, bend over and end in a blunt spike; three wide and three high (ships.STEEL)"""
    c = Canvas(48, 48)
    for x, y, r in ((9, 37, 10), (13, 27, 9), (20, 18, 8), (29, 13, 7)):
        def face(i, j, x=x, y=y, r=r):
            v = ((i - x) + 1.3 * (j - y)) / r
            return 'K' if (i - x) ** 2 + (j - y) ** 2 > (r - 1) ** 2 else 'r' if v < -.8 else 'R' if v < .15 else 'q' if v < .95 else 'Q'
        c.fill(lambda i, j, x=x, y=y, r=r: (i - x) ** 2 + (j - y) ** 2 <= r * r, face, (x - r, y - r, x + r, min(43, y + r)))
        c.h_line(x - 3, x + 2, y - r + 3, 'r').dot(x - 1, y - r + 2, '*')
        c.box(x - 1, y - 1, x + 2, y + 2, 'Q', 'q').dot(x, y, 'r')                                              # a bolt in every link
    for k in range(13):                                      # the spike
        half = 6 - k // 2
        for j in range(-half, half + 1):
            c.dot(34 + k, 14 + k // 2 + j, 'K' if abs(j) == half or k in (0, 12) else 'r' if j < -half / 3 else 'R' if j < half / 3 else 'q')
    for i in range(0, 24):                                   # foam where it leaves the water
        if i < 21:
            c.dot(i, 42, '*' if i % 5 else 'g').dot(i, 43, 'g' if i % 4 else '*')
        if 1 <= i < 19 and i % 3:
            c.dot(i, 44, '*' if i % 2 else 'g')
    return c
