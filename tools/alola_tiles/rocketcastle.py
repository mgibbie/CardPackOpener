"""AlolaRocketcastle: the wings of TEAM ROCKET'S CASTLE and the hall behind its mirror; AlolaRockethalls (rockethalls.py) are its two halls. Black floors with thin green lines, a red R as high as the wall,
walls that are only light, flowers in the floor that light up, red cats with eyes, arrows that carry one off, panels of light to jump by.
"""
import math

import greatkit as g
import gymkit as k

DARK = 'K 100c1c a e0dcf4 b 9890bc c 645c8c d 443c68 e 2c2648 f 1c1830 g 64f0c0 h 247c70 r f85058 s b42840 t 641c34 y fce488 Y d89c38 G 8c5c24'
COLOURS = {
    'dark': DARK,
    'light': 'K 100c1c w ffffff p b8ecff q 5cb8f8 u 2c68d0 U 1c3484 r f86878 y fce060 g 6cdc78 v b884f8 o f8a048 n 5c5480 m 342c54 f 1c1830 x 8880b0',
}


def castle_wall():
    """great dark blocks, a red line under the battlement"""
    def block(x, y):
        x, y = (x + 8 * (y // 8 % 2)) % 16, y % 8
        return 'e' if y == 7 or x == 15 else 'c' if y == 0 and x < 14 else 'd'

    def top(x, y):
        return 'KbccK'[y] if y < 5 else 'r' if y == 5 else 's' if y == 6 else 'K' if y == 7 else block(x, y)

    def low(x, y):
        return block(x, y) if y < 10 else 'KcddeK'[y - 10]
    return top, block, low


def black_floor(x, y):
    """black plates in thin lines of blue-green light, brightest where they cross"""
    if x == 15 or y == 15:
        return 'g' if x == y else 'h'
    return 'e' if x + y in (9, 10) and 2 < x < 7 else 'f'


def big_r(c, x0, y0, w, h, lit, body, dark, ink='K'):
    """the letter as an own block letter: a stem, a bow, a leg"""
    def inside(x, y, m=0.0):
        u, v = (x - x0) / w, (y - y0) / h
        a, b = m / w, m / h
        stem = -a <= u <= .27 + a and -b <= v <= 1 + b
        bow = -a <= u <= .62 + a and (-b <= v <= .2 + b or .42 - b <= v <= .62 + b)
        ring = u > .59 and math.hypot((u - .6) / .4, (v - .31) / .31) <= 1 + 1.6 * b and math.hypot((u - .6) / .13, (v - .31) / .11) >= 1 - 5 * b
        leg = .5 - b <= v <= 1 + b and .3 + (v - .5) * .72 - a <= u <= .62 + (v - .5) * .76 + a
        return stem or bow or ring or leg
    c.fill(lambda x, y: inside(x, y, 1.3), ink)
    hole = lambda x, y: .2 < (x - x0) / w < .92 and .12 < (y - y0) / h < .98        # the light falls on its outline, not into its bow
    c.fill(lambda x, y: inside(x, y), lambda x, y: lit if not inside(x - 1, y - 1) and not hole(x, y) else dark if not inside(x + 1.4, y + 1.4) else body)
    return c


def flower(lit, col):
    """three by three: a flower inlaid in the floor; unlit it is dark and only its heart has its colour"""
    def draw(c):
        c.box(0, 0, 47, 47, 'K', 'm').box(1, 1, 46, 46, col if lit else 'n', 'f')
        for ink, grow in (('K', 1.2), (col if lit else 'n', 0)):
            for i in range(8):
                a = math.radians(i * 45 + 22.5)
                g.oval(c, 23.5 + math.cos(a) * 12, 23.5 + math.sin(a) * 12, 5.4 + grow, 5.4 + grow, ink)
        for i in range(8):
            a = math.radians(i * 45 + 22.5)
            g.oval(c, 23.5 + math.cos(a) * 13, 23.5 + math.sin(a) * 13, 2.6, 2.6, 'w' if lit else 'm')
        g.oval(c, 23.5, 23.5, 7.4, 7.4, 'K'), g.oval(c, 23.5, 23.5, 6.4, 6.4, 'w' if lit else col), g.oval(c, 23.5, 23.5, 3, 3, col if lit else 'm')
        for x, y in ((5, 5), (42, 5), (5, 42), (42, 42)):
            c.fill(lambda a, b, x=x, y=y: abs(a - x) + abs(b - y) <= 2, col if lit else 'n')
        k.even(c)
        for y in range(24):
            c.px[47 - y] = c.px[y]
    return draw


def cat(s, name, eyes):
    """a red cat that sits and looks: an own drawing"""
    l = s.layer(3, 4, 'dark')
    c = l.canvas
    g.block(c, 4, 44, 43, 62, 'cb', 'cde', 12), c.h_line(10, 37, 57, 'r')
    for grow, body in ((1.2, 'K'), (0, 's')):
        g.oval(c, 23.5, 37, 11 + grow, 12 + grow, body), g.oval(c, 16, 46, 5 + grow, 3.4 + grow, body), g.oval(c, 31, 46, 5 + grow, 3.4 + grow, body)
        k.polygon(c, [(17 - grow, 28), (30 + grow, 28), (30 + grow, 47 + grow), (17 - grow, 47 + grow)], body)
        for i in range(26):                                                    # the tail stands up and rolls in
            u = i / 25
            g.oval(c, 34 + 8 * math.sin(u * 2.6), 44 - 26 * u, 2.4 + grow, 2.4 + grow, body)
        g.oval(c, 23.5, 19, 13 + grow, 10 + grow, body)
        for q in (-1, 1):
            k.polygon(c, [(23.5 + q * (4 - grow), 12), (23.5 + q * (12 + grow * 1.4), 2 - grow * 1.8), (23.5 + q * (13 + grow), 18)], body)
    g.oval(c, 19, 15, 6, 4, 'r'), g.oval(c, 19, 34, 3.4, 8, 'r')
    k.polygon(c, [(13, 6), (13, 12), (17, 11)], 'r')
    c.v_line(23, 38, 47, 't').v_line(24, 38, 47, 't')
    g.oval(c, 23.5, 10.5, 3, 3.4, 'K'), g.oval(c, 23.5, 10.5, 2, 2.4, 'y')
    for q in (-1, 1):
        x = 23.5 + q * 6
        k.polygon(c, [(x - 5.4, 18.5), (x, 14), (x + 5.4, 18.5), (x, 23)], 'K')
        if eyes:
            k.polygon(c, [(x - 4.4, 18.5), (x, 14.8), (x + 4.4, 18.5), (x, 22)], 'y'), c.rect(int(x), 16, int(x) + 1, 21, 'K')
        else:
            c.h_line(int(x - 3), int(x + 3), 19, 't')
    c.rect(22, 23, 25, 24, 'K').h_line(20, 27, 26, 't')
    for y in (23, 26):
        c.h_line(7, 14, y, 'b').h_line(33, 40, y, 'b')
    s.thing_on(name, l, ['floor'] * 4, [''], solid=[[0] * 3, [0] * 3, [1] * 3, [1] * 3], over=2)


def cat_behind(s):
    """the same cat from behind: it looks away from us, and in its back is the button that makes it sleep"""
    l = s.layer(3, 4, 'dark')
    c = l.canvas
    g.block(c, 4, 44, 43, 62, 'cb', 'cde', 12), c.h_line(10, 37, 57, 'r')
    for grow, body in ((1.2, 'K'), (0, 's')):
        for i in range(26):                                                    # the tail, on the other hand than in front
            u = i / 25
            g.oval(c, 13 - 8 * math.sin(u * 2.6), 44 - 26 * u, 2.4 + grow, 2.4 + grow, body)
        g.oval(c, 23.5, 38, 12 + grow, 12 + grow, body), k.polygon(c, [(16 - grow, 26), (31 + grow, 26), (33 + grow, 48 + grow), (14 - grow, 48 + grow)], body)
        g.oval(c, 23.5, 18, 13 + grow, 10 + grow, body)
        for q in (-1, 1):
            k.polygon(c, [(23.5 + q * (4 - grow), 11), (23.5 + q * (12 + grow * 1.4), 2 - grow * 1.8), (23.5 + q * (13 + grow), 18)], body)
    g.oval(c, 18, 13, 6, 3.4, 'r'), g.oval(c, 15.5, 36, 2.6, 8, 'r')
    for q in (-1, 1):
        k.polygon(c, [(23.5 + q * 7, 12), (23.5 + q * 11.4, 5), (23.5 + q * 12, 14)], 'r' if q < 0 else 't')
    c.h_line(16, 31, 26, 't').h_line(18, 29, 27, 't')
    for x in (9, 39):                                                          # whiskers past its cheeks
        c.h_line(x - 3, x + 3, 21, 'b').h_line(x - 3, x + 3, 24, 'b')
    g.oval(c, 23.5, 34, 6.6, 6.6, 'K'), g.oval(c, 23.5, 34, 5.4, 5.4, 'c'), g.oval(c, 23.5, 34, 4, 4, 'K'), g.oval(c, 23.5, 34, 3, 3, 'y'), c.h_line(22, 23, 33, 'a')
    s.thing_on('red cat, from behind', l, ['floor'] * 4, [''], solid=[[0] * 3, [0] * 3, [1] * 3, [1] * 3], over=2, note='it looks up the map; the button is in its back')


def arrow(way):
    """a red arrow on black, two chevrons"""
    def colour(x, y):
        x, y = {'right': (x, y), 'left': (15 - x, y), 'down': (y, x), 'up': (15 - y, x)}[way]
        if x in (0, 15) or y in (0, 15):
            return 'K' if y in (0, 15) else 'f'
        v = x + abs(y - 7.5)
        return 'r' if 6 <= v < 9 or 13 <= v < 16 else 's' if 9 <= v < 10 or 16 <= v < 17 else 'e' if y in (1, 14) else 'f'
    return colour


def behind_the_mirror(s):
    """the dark hall one falls into: a red wall that is one R, tanks, the desk that rules it all"""
    l = s.layer(12, 3, 'dark')
    c = l.canvas
    c.box(0, 0, 191, 47, 'K', 's').rect(1, 1, 190, 3, 'r').rect(1, 44, 190, 46, 't')
    c.fill(lambda x, y: 4 <= y <= 43 and (x + y) % 16 < 8 and 1 <= x <= 190, 't')
    for x in (3, 180):
        c.box(x, 2, x + 8, 45, 'K', 'e').v_line(x + 1, 3, 44, 'c').rect(x + 3, 6, x + 5, 41, 'y')
    c.box(62, 1, 129, 46, 'K', 'K')
    big_r(c, 70, 3, 52, 41, 'y', 'r', 's')
    s.thing_on('wall that is one red R', l, ['top', 'mid', 'low'], [''], note='12 x 3, on the wall')
    for n, col in (('tank of red light', 'yrst'),):
        l = s.layer(2, 4, 'dark')
        c = l.canvas
        g.box(c, 2, 50, 29, 62, 'bcd'), c.box(4, 10, 27, 52, 'K', 't'), g.box(c, 2, 2, 29, 12, 'bcd')
        c.rect(7, 13, 24, 49, 's').rect(10, 13, 21, 49, 'r')                   # glass, brighter to its middle
        for grow, ink in ((0, 't'), (-2, 'K')):                                # what sleeps in it, rolled up
            g.oval(c, 15.5, 33, 5.6 + grow, 7 + grow, ink), g.oval(c, 14.5, 25, 4.2 + grow, 4 + grow, ink)
        c.v_line(6, 15, 47, 'a').v_line(7, 15, 26, 'a').v_line(25, 38, 47, 's').rect(6, 56, 9, 58, 'r').rect(12, 56, 25, 57, 'e')
        for x, y in ((21, 18), (11, 43), (20, 45), (19, 22)):
            c.rect(x, y, x + 1, y + 1, 'y')
        s.thing_on(n, l, ['floor'] * 4, [''], solid=[[0, 0], [0, 0], [1, 1], [1, 1]], over=2)
    l = s.layer(4, 3, 'dark')                                                  # the desk that rules the hall
    c = l.canvas
    g.block(c, 2, 18, 61, 46, 'bc', 'cde', 18), c.h_line(3, 60, 44, 'r')
    k.polygon(c, [(8, 18), (12, 3), (51, 3), (55, 18)], 'K'), k.polygon(c, [(10, 17), (13.4, 5), (49.6, 5), (53, 17)], 't')
    for y in (8, 11, 14):
        c.h_line(16, 46 - (y * 7) % 12, y, 'r')
    for i in range(7):
        c.box(8 + i * 7, 21, 12 + i * 7, 25, 'K', 'rYgcrYc'[i])
    s.thing_on('desk of switches', l, ['floor'] * 3, [''], solid=[[0] * 4, [1] * 4, [1] * 4], over=1)


def pads_and_posts(s):
    """what the wings are walked by: panels of light, posts that come out of the floor, a gate with a card lock, a button"""
    l = s.layer(1, 1, 'light')
    c = l.canvas
    for r, ink in ((7.9, 'K'), (7, 'U'), (6, 'q'), (4.7, 'u'), (3.4, 'p'), (1.8, 'w')):
        g.oval(c, 7.5, 7.5, r, r, ink)
    s.thing_on('panel of light', l, ['floor'], [''], solid=[[0]], door=(0, 0), behaviour={(0, 0): g.WARP}, note='1 x 1, a warp: name it pad-...')
    l = s.layer(1, 2, 'dark')
    c = l.canvas
    g.oval(c, 7.5, 27, 7, 4.4, 'K'), g.oval(c, 7.5, 27, 6, 3.4, 'e'), k.tube(c, 3, 12, 4, 28, 'bccde', 'K')
    g.oval(c, 7.5, 4.5, 4.8, 2.6, 'K'), g.oval(c, 7.5, 4.5, 3.8, 1.8, 'y')
    for y in (9, 15, 21):
        c.rect(4, y, 11, y + 2, 's').h_line(4, 9, y, 'r')
    s.thing_on('post out of the floor', l, ['floor'] * 2, [''], solid=[[0], [1]], over=1)
    l = s.layer(1, 1, 'dark')
    c = l.canvas
    g.oval(c, 7.5, 10, 7, 4.8, 'K'), g.oval(c, 7.5, 10, 6, 3.8, 's'), g.oval(c, 7.5, 10, 4.6, 2.7, 'K'), g.oval(c, 7.5, 9.6, 3.6, 1.9, 'd')
    s.thing_on('post, sunk', l, ['floor'], [''], solid=[[0]], note='1 x 1, walked on: where a post stands when the way is shut')
    for name, shut in (('card gate', False), ('card gate, shut', True)):       # two tiles of way between two pillars, a beam over them
        l = s.layer(4, 3, 'dark')
        c = l.canvas
        if shut:                                                               # a grille comes down out of the beam, its lamp turns red
            for x in range(16, 48, 5):
                c.rect(x, 13, x + 2, 45, 'K').v_line(x + 1, 13, 44, 'b' if x < 32 else 'c')
            for y in (19, 33):
                c.rect(15, y, 48, y + 3, 'K').h_line(15, 48, y + 1, 'b').h_line(15, 48, y + 2, 'd')
            g.box(c, 27, 21, 36, 32, 'yYG'), c.rect(31, 25, 32, 29, 'K')
            c.rect(15, 44, 48, 46, 'K').h_line(15, 48, 45, 'd')
        for x in (1, 49):
            g.box(c, x, 8, x + 13, 46, 'bcd'), c.rect(x + 5, 16, x + 8, 40, 'K').rect(x + 6, 17, x + 7, 39, 'r')
        g.box(c, 0, 1, 63, 13, 'bcd'), c.rect(3, 9, 60, 10, 's').box(28, 3, 35, 11, 'K', 'r' if shut else 'g'), c.box(51, 25, 60, 33, 'K', 'e').h_line(53, 58, 28, 'y').h_line(53, 58, 30, 'c')
        s.thing_on(name, l, ['floor'] * 3, [''], solid=[[0] * 4, [0] * 4, [1] * 4 if shut else [1, 0, 0, 1]], over=2)
    l = s.layer(1, 1, 'light')
    c = l.canvas
    for r, ink in ((7.9, 'K'), (7, 'n'), (5.6, 'K'), (4.8, 'r'), (2, 'o')):
        g.oval(c, 7.5, 7.5, r, r, ink)
    s.thing_on('button in the floor', l, ['floor'], [''], solid=[[0]])


def furniture(s):
    """what tells one room of the wings from the next"""
    l = s.layer(2, 3, 'dark')                                                  # a banner
    c = l.canvas
    c.box(3, 4, 28, 7, 'K', 'Y').h_line(4, 27, 5, 'y')
    k.polygon(c, [(5, 7), (26, 7), (26, 44), (15.5, 37), (5, 44)], 'K'), k.polygon(c, [(6, 8), (25, 8), (25, 42), (15.5, 35.6), (6, 42)], 's')
    c.v_line(7, 8, 38, 'r').v_line(24, 8, 39, 't')
    big_r(c, 9, 13, 14, 16, 'K', 'K', 'K', 's')
    s.thing_on('banner with an R', l, ['top', 'mid', 'low'], [''], note='2 x 3, on the wall')
    l = s.layer(2, 3, 'dark')                                                  # a pointed window with a red night in it
    c = l.canvas

    def arch(m):
        return lambda x, y: 4 + m <= x <= 27 - m and 14 <= y <= 40 - m or y < 14 and math.hypot(x - 4 - m, (y - 14) * 1.5) <= 23 - 2 * m and math.hypot(x - 27 + m, (y - 14) * 1.5) <= 23 - 2 * m
    c.fill(arch(0), 'K').fill(arch(1), 'c').fill(arch(3), 'K').fill(arch(4), lambda x, y: 'r' if y > 30 else 's' if y > 20 or (y > 17 and (x + y) % 2) else 't')
    c.v_line(15, 5, 37, 'K').v_line(16, 5, 37, 'K').h_line(8, 23, 21, 'K').h_line(8, 23, 29, 'K'), g.box(c, 2, 39, 29, 44, 'bcd')
    s.thing_on('window of a red night', l, ['top', 'mid', 'low'], [''], note='2 x 3, on the wall')
    l = s.layer(2, 2, 'dark')                                                  # a black crate
    c = l.canvas
    g.block(c, 2, 2, 29, 30, 'bc', 'cde', 19)
    c.rect(4, 13, 27, 14, 'd').rect(4, 27, 27, 28, 'e').box(9, 14, 22, 27, 'K', 'e')
    big_r(c, 11, 16, 10, 10, 'r', 'r', 's')
    s.thing_on('crate with an R', l, ['floor'] * 2, [''], solid=[[0, 0], [1, 1]], over=1)
    l = s.layer(3, 2, 'dark')                                                  # a sofa of red leather on golden feet
    c = l.canvas
    for x in (6, 38):
        c.box(x, 27, x + 3, 30, 'K', 'Y')
    c.box(3, 3, 44, 27, 'K', 's').h_line(5, 42, 4, 'r').h_line(5, 42, 5, 'r').rect(5, 13, 42, 14, 't').rect(10, 15, 37, 21, 'r').rect(10, 22, 37, 26, 't')
    for x, u in ((2, 3), (38, 44)):
        c.box(x, 10, x + 7, 27, 'K', 's').h_line(x + 1, x + 6, 11, 'r').v_line(u, 12, 26, 'r')
    s.thing_on('red sofa', l, ['floor'] * 2, [''], solid=[[0] * 3, [1] * 3], over=1)
    l = s.layer(3, 3, 'dark')                                                  # a cage one can look into
    c = l.canvas
    c.box(3, 4, 44, 45, 'K', 'K').rect(5, 13, 42, 30, 'f').rect(5, 31, 42, 39, 'e').h_line(5, 42, 31, 'd')
    for x in range(9, 40, 6):                                                  # the bars at its back
        c.v_line(x, 13, 30, 'e')
    c.box(3, 2, 44, 12, 'K', 'c').rect(4, 3, 43, 4, 'b').rect(4, 10, 43, 11, 'd'), c.box(3, 39, 44, 46, 'K', 'd').h_line(4, 43, 40, 'c').h_line(4, 43, 45, 'e')
    for x in (3, 10, 17, 24, 30, 37, 44):                                      # and in front
        a = min(x, 43)
        c.rect(a - 1, 12, a + 1, 39, 'K').v_line(a, 12, 39, 'b' if x < 24 else 'c')
    c.box(19, 24, 28, 33, 'K', 'Y').h_line(20, 27, 25, 'y').rect(23, 28, 24, 31, 'K')
    s.thing_on('empty cage', l, ['floor'] * 3, [''], solid=[[0] * 3, [1] * 3, [1] * 3], over=1)


def black_door(s, name='black door', frame='bcd', leaf='def', far='Kfed'):
    """a tall door of two leaves with a letter over both, open and shut"""
    for shut in (False, True):
        l = s.layer(3, 3, 'dark')
        c = l.canvas
        g.door(c, frame, leaf, open_=None if shut else far)
        if shut:
            gold = frame[0] == 'y'
            big_r(c, 16, 18, 16, 19, *('KKK' if gold else 'rrs'), ink='y' if gold else 'K')
            for x in (20, 26):
                c.box(x, 39, x + 2, 43, 'K', 'K' if gold else 'Y')
        s.thing_on(name + ', shut' * shut, l, ['top', 'mid', 'low'], [''], solid=[[1] * 3] * 3 if shut else [[1] * 3] * 2 + [[1, 0, 1]], **({} if shut else {'door': (1, 2), 'behaviour': {(1, 2): g.UP}}))


HALLS = ('card gate', 'card gate, shut', 'gold door', 'gold door, shut', 'stairs up', 'stairs down', 'post out of the floor')
SHARED = ('black door', 'black door, shut', 'great red R', 'banner with an R', 'window of a red night', 'column with red bands', 'crate with an R', 'desk of switches', 'empty cage',
          'post, sunk', 'red cat that sees', 'red cat, asleep', 'red sofa', 'torch')


def make(general, name='Rocketcastle', halls=False):
    s = g.Great(name, COLOURS)
    if halls:
        s.only = HALLS + SHARED
    else:
        s.without = HALLS
    s.mass('dark', 'KsrdceefK')
    s.wall('dark', castle_wall(), name='dark blocks with a red line, 3 rows')
    s.floor('dark', black_floor, {'f': 'K', 'e': 'f', 'd': 'e', 'h': 'h', 'g': 'h'}, name='black plates with thin green lines', joins='r=' if halls else 'r=12345')
    s.look('')
    s.area('r', 'red carpet, 2 wide or more', 'dark', g.carpet('K', 'Y', 't', 's', 't'), key='carpet')
    for c, way in () if halls else (('1', 'right'), ('2', 'left'), ('3', 'up'), ('4', 'down')):
        s.fill(c, 'arrow that carries you ' + way, 'dark', arrow(way), behaviour=g.CARRY[way])
    if not halls:
        s.fill('5', 'tile where the arrows end', 'dark', lambda x, y: 'K' if x in (0, 15) or y in (0, 15) else 'r' if 4 <= x <= 11 and 4 <= y <= 11 and (x in (4, 11) or y in (4, 11)) else 's' if 6 <= x <= 9 and 6 <= y <= 9 else 'f')

    def panel(near):
        c = s.layer(1, 1, 'light').canvas
        up, down, left, right = ('N' in near), ('S' in near), ('W' in near), ('E' in near)
        if up or down or not near:                                             # it runs away from us: a thin bright line with a glow
            c.rect(3, 0 if up else 2, 12, 15 if down else 11, 'U').rect(5, 0 if up else 3, 10, 15 if down else 10, 'q').rect(7, 0 if up else 3, 8, 15 if down else 10, 'w')
        if left or right:                                                      # across: one sees its face
            a, b = 0 if left else 3, 15 if right else 12
            c.rect(a, 0, b, 15, 'U').h_line(a, b, 1, 'w').h_line(a, b, 2, 'p').rect(a, 3, b, 13, 'u').h_line(a, b, 14, 'q')
            c.fill(lambda x, y: a <= x <= b and 3 <= y <= 13 and (x + y) % 8 < 3, 'q').fill(lambda x, y: a <= x <= b and 3 <= y <= 13 and (x + y) % 8 == 1, 'p')
        if len(near) != 2 or near not in ('NS', 'EW', 'WE', 'SN'):             # its lamp
            c.box(3, 0, 12, 15, 'K', 'n').rect(4, 1, 5, 14, 'x').rect(6, 3, 9, 12, 'p').rect(7, 4, 8, 11, 'w')
        return c
    s.lines('=', 'wall of blue light', 'light', panel)

    l = s.layer(5, 3, 'dark')
    c = l.canvas
    big_r(c, 14, 3, 52, 41, 'y', 'r', 's')
    s.thing_on('great red R', l, ['top', 'mid', 'low'], [''], note='5 x 3, as high as the wall')
    for n, col in (('red', 'r'), ('orange', 'o'), ('yellow', 'y'), ('green', 'g'), ('blue', 'q'), ('violet', 'v')):
        for lit in (False, True):
            l = s.layer(3, 3, 'light')
            flower(lit, col)(l.canvas)
            s.thing_on('%s flower%s' % (n, ', lit' if lit else ''), l, ['floor'] * 3, [''], solid=[[0] * 3] * 3, note='3 x 3, walked on')
    cat(s, 'red cat that sees', True), cat(s, 'red cat, asleep', False), cat_behind(s)

    black_door(s), black_door(s, 'gold door', 'yYG', 'yYG', 'KGYy')
    g.fittings(s, 'dark', 'bcd', 'def', 'abcdK', 'f', looks=[''], which=('stairs up', 'stairs down'))
    l = s.layer(2, 4, 'dark')                                                  # a column with a red band
    c = l.canvas
    k.tube(c, 6, 25, 8, 54, 'bccdde', 'K'), g.box(c, 2, 0, 29, 9, 'bcd'), g.box(c, 2, 51, 29, 62, 'bcd')
    for y in (18, 40):
        c.rect(7, y, 24, y + 3, 's').h_line(7, 24, y, 'r')
    s.thing_on('column with red bands', l, ['floor'] * 4, [''], solid=[[0, 0], [0, 0], [0, 0], [1, 1]], over=3)
    l = s.layer(1, 3, 'dark')                                                  # a torch of the castle
    c = l.canvas
    c.box(6, 18, 9, 44, 'K', 'c').v_line(7, 19, 43, 'b'), g.box(c, 2, 41, 13, 47, 'bcd'), g.box(c, 2, 15, 13, 20, 'yYG')
    for grow, col in ((1, 'K'), (0, 'r'), (-2, 'Y'), (-3.4, 'y')):
        c.fill(lambda x, y, grow=grow: math.hypot((x - 7.5) / (5 + grow), (y - 10) / (5 + grow)) <= 1 or y < 10 and abs(x - 7.5) < (y - 1 + grow) * .55, col)
    s.thing_on('torch', l, ['floor'] * 3, [''], solid=[[0], [0], [1]], over=2)
    behind_the_mirror(s)
    pads_and_posts(s), furniture(s)
    if halls:
        return s, ('TEAM ROCKET\'S CASTLE, its two halls: what the wings (AlolaRocketcastle) have, less their flowers, arrows and panels, and the ways that are shut at first: a card gate, a door of gold, black doors. '
                   'M the wall from above, W its face (3 rows), . black plates with green lines, r red carpet, = a wall of blue light. The way out is `mat`.')
    return s, ('TEAM ROCKET\'S CASTLE, its wings and the hall behind the mirror. M the wall from above, W its face (3 rows), . black plates with green lines, r red carpet, = a wall of blue light (one tile, solid, bends by itself; '
               'its lamps come at ends and corners), 1 2 3 4 red arrows right left up down, 5 where they end. The way out is `mat`.')
