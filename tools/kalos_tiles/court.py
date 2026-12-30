"""KalosCourt: Parfum Palace inside. Ivory panels in gilded frames, marble laid cornerwise, mirrors from floor to cornice, a wide stair, a bed
with a roof; and rose panels over parquet for the rooms where somebody lives. Drawn for the first set 'Building' (see halls.py)."""
import math

import furniture as f
import keep
from halls import WAY, Hall, bank, column, cylinder

MARBLE = 'K 624a62  * ffffff  a fff6e6  b f6e6cd  c e6d5bd  d cdb49c  e a48b7b  y ffe683  Y e6b44a  o b47b39  f eeeef6  g dedeee  h c5c5de  i a4a4c5  k 392941'
ROSE = 'K 624a62  * ffffff  a ffeee6  b f6cdc5  c eebdb4  d d59c9c  e a4737b  y ffe683  Y e6b44a  o b47b39  f eeeef6  g dedeee  h c5c5de  i a4a4c5  k 392941'
CLOTH = 'K 41395a  * ffffff  w f6eee6  W d5cdd5  y ffe683  Y dea441  o a46a39  b 7394de  B 4a62b4  D 39417b  r e66a73  R b4415a  p ffcdc5  P e69c9c  v a49cb4'
GLASS = 'K 5a4a62  * ffffff  s d5f6ff  S acdef6  t 83bde6  T 628bbd  y ffe683  Y e6b44a  o b47b39  l b4e683  g 73bd62  G 4a8b52  r f68b9c  c fff6d5  n 526a94'
GOLD = 'K 5a3942  * ffffee  a fff6ac  y ffe162  Y e6ac31  o b47329  O 834a31  w f6f6f6  g d5d5de  G a4a4b4  h 73738b  r ee738b  R b44162  l 7bbd6a  L 418352'
BOOKS = 'K 4a3139  * fff6de  l d59c5a  m ac7341  d 834a39  D 5a3139  y ffd562  Y cd9431  r cd4a4a  R 8b3141  b 527bbd  B 39528b  g 5a9462  G 396252  w e6d5b4'


def panel(x, y):
    """a panel in a thin frame of gold, one to a tile"""
    return 'c' if x in (0, 15) else 'a' if x == 1 else 'Y' if x in (2, 13) else 'c' if x == 3 else 'b' if x == 14 else 'a'


def wall_top(x, y):
    """the wall from above, a gilded cornice, the upper edge of a panel"""
    if y < 5:
        return '*' if y < 2 else 'a' if y < 4 else 'K'
    if y < 9:
        return {5: 'y', 6: 'Y', 7: 'o'}.get(y, 'd' if x % 4 == 3 else 'c')
    if y < 12:
        return panel(x, y) if x in (0, 15) else 'b' if y < 11 or not 2 <= x <= 13 else 'Y'
    return panel(x, y)


def wall_low(x, y):
    if y > 11:
        return 'K' if y == 15 else 'h' if y == 14 else 'f' if y == 12 else 'g'
    if y > 8:
        return 'o' if y == 11 else 'c' if y == 10 else 'b' if x not in (0, 15) else 'c'
    return 'Y' if y == 8 and 2 <= x <= 13 else panel(x, y)


def marble(x, y):
    """slabs on their points: white, and next to white"""
    d = abs(x - 7.5) + abs(y - 7.5)
    return 'h' if d == 8 else 'f' if d < 8 else 'g'


def boards(x, y):
    """long planks"""
    return 'd' if y % 8 == 7 else 'l' if y % 8 == 0 else 'm'


# ---- on the wall, three rows high


def frame(c, x0, x1, y0, y1, arch):
    """a gilded frame with a round head; returns what lies inside it"""
    mx, half = (x0 + x1) / 2, (x1 - x0) / 2
    def within(x, y, r):
        a = half - r
        return abs(x - mx) <= a and y0 + r <= y <= y1 - r and (y >= y0 + arch or ((x - mx) / a) ** 2 + ((y - y0 - arch) / (arch - r)) ** 2 <= 1.04)
    for r, t in ((0, 'K'), (1, None), (3, 'o'), (4, 'K')):
        c.fill(lambda x, y: within(x, y, r), t or (lambda x, y: 'y' if x < mx else 'Y'))
    return lambda x, y: within(x, y, 5)


def mirror(s):
    c = s.paper(2, 3, 'glass')
    inside = frame(c, 2, 29, 8, 43, 11)
    def glass(x, y):
        t = x + y
        return '*' if t in (28, 29, 30, 33) or t in (52, 53) and y > 26 else 's' if t < 38 else 'S' if t < 58 else 't'
    c.fill(inside, glass)
    return c.art(12, 5, [' KKKKKK ', 'KyyyyyYK', 'KyK**KYK', ' KyyYYK '])


def window(s):
    c = s.paper(2, 3, 'glass')
    inside = frame(c, 2, 29, 8, 41, 11)
    c.fill(inside, lambda x, y: '*' if x + y in (24, 25, 28) else 's' if y < 22 else 'S' if y < 31 else 'l' if y == 31 else 'g' if y < 35 else 'G')
    c.fill(lambda x, y: inside(x, y) and (x in (15, 16) or y == 25), lambda x, y: 'c' if x != 16 else 'Y')
    return c.box(0, 40, 31, 44, 'K', 'y').h_line(1, 30, 43, 'Y')


def curtained(s):
    """a tall window between blue curtains"""
    c = s.paper(3, 3, 'cloth')
    c.h_line(0, 47, 8, 'K').h_line(0, 47, 9, 'y').h_line(0, 47, 10, 'Y').h_line(0, 47, 11, 'K')
    for y in range(12, 45):
        wide = 16 if y < 27 else max(9, 16 - (y - 26)) if y < 34 else 10 + (y - 34) // 4
        for x in range(wide):
            t = 'K' if x == wide - 1 or y == 44 else 'D' if x % 5 == 4 else 'b' if x % 5 in (1, 2) else 'B'
            if x < wide - 1:
                t = 'y' if y in (32, 33) else 'Y' if y in (42, 43) else t
            c.dot(x, y, t).dot(47 - x, y, t)
    for x in range(10, 38):
        d = 15 + round(3 * math.sin((x - 10) / 27 * math.pi))
        for y in range(12, d + 1):
            c.dot(x, y, 'K' if y == d else 'Y' if y == d - 1 else 'B' if x % 5 != 4 else 'D')
    g = s.paper(3, 3, 'glass')
    g.fill(lambda x, y: 8 <= x <= 39 and 8 <= y <= 39, lambda x, y: 'c' if x in (23, 24) or y == 24 else '*' if x + y in (38, 39, 42) else 's' if y < 22 else 'S' if y < 29 else 'l' if y == 29 else 'g')
    g.box(8, 35, 39, 39, 'K', 'y').h_line(9, 38, 38, 'Y')
    for y in range(0, 48, 8):                    # the window is only kept where the curtain leaves some of it
        for x in range(0, 48, 8):
            if c.px[y:y + 8, x:x + 8].all():
                g.px[y:y + 8, x:x + 8] = 0
    return [g, c]


def garden_door(s):
    """two wings of glass with the garden behind them"""
    c = s.paper(3, 3, 'glass')
    inside = frame(c, 6, 41, 6, 52, 14)
    c.fill(inside, lambda x, y: 's' if y < 24 else 'l' if y == 24 else 'g' if y < 33 else 'l' if y == 33 else 'G' if y < 38 else 'c')
    c.fill(lambda x, y: inside(x, y) and y + x in (34, 35, 38), '*').art(13, 27, ['  r  ', ' r*r ', 'r*Y*r', ' r*r ', '  r  ']).art(30, 27, ['  r  ', ' r*r ', 'r*Y*r', ' r*r ', '  r  '])
    c.fill(lambda x, y: inside(x, y) and y == 21, 'c').fill(lambda x, y: inside(x, y) and x in (22, 25), 'Y').fill(lambda x, y: inside(x, y) and x == 23, 'K').fill(lambda x, y: inside(x, y) and x == 24, 'y')
    return c.rect(20, 29, 21, 32, 'o').rect(26, 29, 27, 32, 'o')


def passage(s):
    c = s.paper(3, 3, 'marble')
    mx = 23.5
    def within(x, y, r):
        a = 15.5 - r
        return abs(x - mx) <= a and (y >= 22 or ((x - mx) / a) ** 2 + ((y - 22) / (14 - r)) ** 2 <= 1.02)
    for r, t in ((0, 'K'), (1, 'y'), (2, 'Y'), (3, 'o'), (4, 'a'), (6, 'd'), (7, 'K'), (8, 'k')):
        c.fill(lambda x, y: within(x, y, r), t)
    return c.art(18, 5, ['   KKKKKK   ', '  KyyyyyYK  ', ' KyY*yyYoYK ', '  KKYYYoKK  '])


def stair_down(s):
    c = s.paper(3, 3, 'marble')
    c.box(7, 14, 40, 48, 'K', 'a').box(9, 16, 38, 48, 'Y').h_line(8, 39, 15, '*').v_line(39, 16, 47, 'd')
    c.box(11, 18, 36, 48, 'K', 'k')
    for k, t in enumerate(('i', 'h', 'g', 'f')):
        c.rect(12, 28 + k * 5, 35, 31 + k * 5, t).h_line(12, 35, 32 + k * 5, 'K' if k < 3 else 'i')
        c.rect(18, 28 + k * 5, 29, 31 + k * 5, ('o', 'o', 'Y', 'y')[k])
    return c


def grand_stair(s):
    """five wide, five high: marble steps with a blue runner between two balustrades, up through the back wall"""
    c = s.paper(5, 5, 'cloth')
    c.rect(8, 7, 71, 79, 'K')
    for y in range(9, 80):
        k, v = (79 - y) // 6, (79 - y) % 6
        for x in range(10, 70):
            if 24 <= x <= 55:                    # the runner
                t = 'D' if v == 0 else 'Y' if x in (25, 54) else 'D' if y < 20 else 'B' if v < 4 else 'b'
            else:
                t = 'v' if v == 0 or y < 20 else 'W' if v < 4 else '*'
            c.dot(x, y, t)
    for x in (4, 65):                            # the balustrades: a rail, and little pillars under it
        c.box(x, 22, x + 10, 79, 'K', 'w').v_line(x + 1, 23, 78, '*').v_line(x + 9, 23, 78, 'W').v_line(x + 8, 23, 78, 'W')
        for y in range(32, 62, 8):
            c.box(x + 3, y, x + 7, y + 4, 'v', 'W')
        for y in (22, 64):
            c.box(x - 2, y, x + 12, y + 15, 'K', 'w').h_line(x - 1, x + 11, y + 1, '*').rect(x - 1, y + 10, x + 11, y + 14, 'W').h_line(x - 1, x + 11, y + 9, 'Y').h_line(x - 1, x + 11, y + 10, 'o')
            cylinder(c, x + 1, x + 9, y - 7, y - 1, 'yyyYYYo').h_line(x + 2, x + 8, y - 8, 'K').dot(x + 3, y - 6, '*')
    return c


# ---- in the room


def chandelier(s):
    """three wide, two high; it hangs over the player's head"""
    c = s.paper(3, 2, 'gold')
    def ring(rx, ry, cy, t):
        c.fill(lambda x, y: ((x - 23.5) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, t)
    c.v_line(23, 0, 8, 'K').v_line(24, 0, 8, 'Y')
    ring(22, 6.5, 17, 'K'), ring(21, 5.4, 16.6, lambda x, y: 'y' if y < 18 else 'Y'), ring(17, 3.4, 15.6, 'O')
    c.fill(lambda x, y: math.hypot(x - 23.5, (y - 16) * 1.1) <= 7, 'K').fill(lambda x, y: math.hypot(x - 23.5, (y - 16) * 1.1) <= 6, lambda x, y: 'a' if x + y < 36 else 'y' if x + y < 42 else 'Y')
    for x, y in ((3, 13), (10, 16), (18, 17), (27, 17), (35, 16), (42, 13)):
        c.art(x - 1, y - 9, [' a ', 'a*a', ' y ', 'KwK', 'KwK', 'KgK', 'KYK', 'KKK'])
    for x, y in ((5, 21), (11, 23), (17, 24), (23, 26), (29, 24), (35, 23), (41, 21)):
        c.art(x - 1, y - 1, ['K*K', 'KgK', 'KhK', ' K '])
    return c


def poodle(s):
    """a golden dog with a clipped mane, seated on a white plinth; two wide, three high"""
    c = s.paper(2, 3, 'gold')
    c.box(3, 33, 28, 46, 'K', 'w').h_line(4, 27, 34, '*').rect(4, 41, 27, 45, 'g').h_line(4, 27, 40, 'G').v_line(27, 34, 45, 'G').box(1, 31, 30, 34, 'K', 'w').h_line(2, 29, 33, 'g')
    def ball(cx, cy, r, ry=None):
        ry = ry or r
        def tone(x, y):
            t = (x - cx) / r + (y - cy) / ry
            return 'K' if ((x - cx) / (r - 1)) ** 2 + ((y - cy) / (ry - 1)) ** 2 > 1 else 'a' if t < -.7 else 'y' if t < .3 else 'Y' if t < .9 else 'o'
        c.fill(lambda x, y: ((x - cx) / r) ** 2 + ((y - cy) / ry) ** 2 <= 1, tone)
    c.v_line(25, 18, 26, 'K').v_line(26, 16, 26, 'Y').v_line(27, 16, 25, 'K')          # tail, haunch, chest, one leg, and a small proud head
    ball(26, 13, 4.6)
    ball(20.5, 25, 6.4, 6.6)
    c.box(8, 23, 12, 29, 'K', 'y').v_line(11, 24, 28, 'Y')
    ball(10, 29, 4, 3), ball(20.5, 29.4, 4.6, 2.6)
    ball(14.5, 20, 7.4, 6.8)
    for x, y in ((11, 21), (15, 23), (18, 20), (14, 18)):
        c.dot(x, y, 'o').dot(x + 1, y + 1, 'o').dot(x + 2, y, 'Y')
    c.box(3, 9, 11, 14, 'K', 'y').h_line(4, 10, 10, 'a').h_line(4, 10, 13, 'Y').rect(2, 8, 4, 10, 'K').dot(3, 14, 0).h_line(4, 8, 12, 'o')
    ball(12, 11, 5, 5), ball(14, 4.8, 5.6, 4.6), ball(17, 12, 3.8, 5.6)
    return c.rect(9, 9, 10, 10, 'K').dot(9, 9, '*').v_line(17, 10, 15, 'o').v_line(15, 11, 14, 'Y')


def rose_vase(s):
    c = s.paper(1, 2, 'gold')
    c.box(3, 17, 12, 30, 'K', 'w').v_line(4, 18, 29, '*').v_line(11, 18, 29, 'G').v_line(10, 18, 29, 'g').box(1, 26, 14, 30, 'K', 'w').h_line(2, 13, 29, 'G')
    return c.art(1, 0, ['   LLKKKL     ', '  LrRlLrRL    ', ' LrrRLrrRRL   ', ' LRRlrrRlRL   ', '  LlrrRRlrRL  ', ' LrRlRRlLrRL  ', '  LRLllLlLL   ', '   KKKKKKKK   ', '   Kw**wgGK   ', '    KwwgGK    ',
                        '   Kw*wwgGK   ', '  Ky*yyyYYoK  ', '  Kw*wwwgGGK  ', '   KwwwgGGK   ', '    KwggGK    ', '     KYoK     ', '  KKKKKKKKKK  ', ' Ky*yyyyYYYoK ', '  KKKKKKKKKK  '])


CROWN = ['y     yy     y', 'yy    yy    yy', 'yyy  yyyy  yyy', 'yyyyyyyyyyyyyy', ' yyyyyyyyyyyY ', ' YYYYYYYYYYYY ', '              ', ' yyyyyyyyyyyy ', ' YYYYYYYYYYYY ']


def roofed_bed(s):
    """five wide, six high: a gilded roof on four posts, blue curtains tied back, a bed for a king"""
    c = s.paper(5, 6, 'cloth')
    c.box(5, 22, 74, 55, 'K', 'D').box(14, 24, 65, 42, 'K', 'y').box(16, 26, 63, 42, 'Y', 'B')        # the back cloth, and the head of the bed
    c.art(33, 28, CROWN)
    c.box(12, 38, 67, 88, 'K', '*').rect(13, 48, 66, 51, 'w').h_line(13, 66, 51, 'W')
    for x in (15, 41):
        c.box(x, 38, x + 23, 48, 'K', '*').h_line(x + 1, x + 22, 47, 'W').h_line(x + 3, x + 20, 46, 'w').dot(x, 38, '*').dot(x + 23, 38, '*')
    c.box(12, 53, 67, 87, 'K', 'r').rect(13, 54, 66, 57, 'p').h_line(13, 66, 54, '*').h_line(13, 66, 58, 'R').v_line(66, 59, 86, 'R')
    c.box(18, 62, 61, 80, 'Y').h_line(18, 61, 62, 'y')
    c.fill(lambda x, y: 21 <= x <= 58 and 65 <= y <= 77 and (abs((x + y // 8 * 4) % 8 - 3.5) + abs(y % 8 - 3.5)) < 1.5, 'R').rect(31, 65, 48, 77, 'r').art(33, 67, CROWN)
    c.rect(13, 83, 66, 86, 'R').box(10, 86, 69, 93, 'K', 'y').h_line(11, 68, 90, 'Y').rect(11, 91, 68, 92, 'o')
    for y in range(12, 91):                      # curtains
        wide = 14 if y < 40 else max(8, 14 - (y - 40) // 2) if y < 56 else 8 + (y - 56) // 7
        for x in range(wide):
            t = 'K' if x == wide - 1 or y == 90 else 'D' if x % 4 == 3 else 'b' if x % 4 == 1 else 'B'
            if x < wide - 1:
                t = 'y' if y in (54, 55) else 'Y' if y in (56, 88, 89) else t
            c.dot(x + 5, y, t).dot(74 - x, y, t)
    for x in range(4, 76):                       # the roof and its valance
        d = 17 + round(2.5 * abs(math.sin((x - 4) / 71 * math.pi * 6)))
        c.v_line(x, 8, d, 'B').dot(x, d, 'y').dot(x, d + 1, 'Y').dot(x, d + 2, 'K').v_line(x, 10, d - 2, 'b' if x % 6 < 2 else 'D' if x % 6 == 5 else 'B')
    c.box(2, 3, 77, 9, 'K', 'y').h_line(3, 76, 4, '*').h_line(3, 76, 7, 'Y').h_line(3, 76, 8, 'o')
    for x in (2, 72):
        c.box(x, 9, x + 5, 94, 'K', 'y').v_line(x + 3, 10, 93, 'Y').v_line(x + 4, 10, 93, 'o').box(x, 88, x + 5, 94, 'K', 'Y')
    for x in (2, 37, 72):
        c.art(x, 0, [' KKKK ', 'K*yyYK', 'KyyYoK', 'KyYYoK', ' KKKK '])
    return c


def bookcase(s):
    """two wide, three high, books to the top; gilded edges"""
    c = s.paper(2, 3, 'books')
    c.box(0, 3, 31, 45, 'K', 'm').h_line(1, 30, 4, 'y').h_line(1, 30, 5, 'Y').h_line(1, 30, 6, 'd').rect(1, 41, 30, 44, 'd').h_line(1, 30, 41, 'l')
    for row, shelf in enumerate(('rrbgRybBgrb', 'gbYrrBgbrRg', 'BgrrbyRgGbr')):
        y, x = 8 + row * 11, 3
        c.box(2, y, 29, y + 9, 'K', 'D')
        for k, t in enumerate(shelf):
            w, h = (3, 2, 3, 2, 3, 3, 2, 3, 2, 3, 3)[(k + row * 3) % 11], (7, 6, 7, 8, 6)[(k + row) % 5]
            if x + w > 29:
                break
            c.rect(x, y + 9 - h, x + w - 1, y + 8, t).v_line(x + w - 1, y + 9 - h, y + 8, {'r': 'R', 'b': 'B', 'g': 'G', 'y': 'Y'}.get(t, 'K')).dot(x, y + 11 - h, 'y' if t != 'y' else 'r')
            x += w
        c.h_line(2, 29, y + 9, 'l')
    return c


def old_book(s):
    """a great open book on a gilded stand, two wide and two high"""
    c = s.paper(2, 2, 'books')
    c.box(12, 20, 19, 27, 'K', 'Y').v_line(13, 21, 26, 'y').box(7, 26, 24, 30, 'K', 'Y').h_line(8, 23, 27, 'y')
    c.box(0, 3, 31, 21, 'K', 'R').h_line(1, 30, 20, 'r').box(2, 2, 29, 18, 'K', '*').rect(3, 16, 28, 17, 'w').v_line(14, 3, 17, 'w').v_line(17, 3, 17, 'w').v_line(15, 3, 17, 'l').v_line(16, 3, 17, 'K')
    c.art(5, 4, ['Y  Y  Y', 'yY y Yy', 'yyyyyyy', ' YYYYY ', '  KKK  ', ' KwKwK ', '  www  ', ' rRRRr ', 'rrRRRrr'])
    for y, w in ((5, 9), (7, 10), (9, 8), (11, 10), (13, 6)):
        c.h_line(19, 18 + w, y, 'm' if y > 5 else 'r')
    return c.h_line(5, 12, 14, 'm').rect(23, 18, 24, 24, 'r').dot(23, 25, 'r')


def dining_table(s):
    """six wide, three high, a white cloth to the floor"""
    c = s.paper(6, 3, 'cloth')
    c.box(1, 14, 94, 45, 'K', '*').rect(2, 35, 93, 44, 'w').h_line(2, 93, 34, 'W')
    for x in range(2, 94):
        d = 39 + round(2 * abs(math.sin((x - 1.5) / 92 * math.pi * 6)))
        c.v_line(x, d, 44, 'b' if x % 8 else 'B').dot(x, d, 'Y')
        if x % 8 == 5:
            c.v_line(x, 35, d - 1, 'W')
    c.rect(2, 21, 93, 27, 'b').h_line(2, 93, 21, 'Y').h_line(2, 93, 27, 'Y')
    for x in (10, 28, 58, 76):
        for y in (15, 28):
            c.art(x, y, [' vvvvvv ', 'v**YY**v', 'v*Y**Y*v', 'v**YY**v', ' vvvvvv '])
    for x in (20, 68):
        c.art(x, 8, ['  *   *  ', '  y y y  ', ' KwKyKwK ', ' KwKwKwK ', ' KwKwKwK ', ' KwKwKwK ', ' KyKwKyK ', ' KYyyyoK ', '  KKYKK  ', '   KYK   ', '   KyK   ', '   KYK   ', '  KyYoK  ', ' KyYYYoK ', ' KKKKKKK '])
    return c.art(41, 9, ['     rr       ', '   rrRrpp     ', '  rRppRrPp    ', ' prrPPrrRrr   ', '  PRrrRPPr    ', '   KKKKKK     ', '  KyyyYYoK    ', ' KyyyyYYYoK   ', '  KyyYYYoK    ', '   KKYoKK     ', '   KyYYoK     ', '   KKKKKK     '])


def gilded_chair(s, back):
    c = s.paper(1, 2, 'cloth')
    for x in (2, 11):
        c.box(x, 22, x + 2, 29, 'K', 'Y')
    if back:                                     # seen from behind, it faces the wall
        c.box(1, 5, 14, 25, 'K', 'y').box(3, 8, 12, 21, 'o', 'B').h_line(4, 11, 9, 'b').v_line(13, 6, 24, 'Y').h_line(2, 13, 24, 'Y')
    else:
        c.box(1, 3, 14, 18, 'K', 'y').box(3, 6, 12, 16, 'o', 'b').rect(4, 14, 11, 15, 'B').v_line(13, 4, 17, 'Y').box(1, 16, 14, 24, 'K', 'b').h_line(2, 13, 21, 'B').h_line(2, 13, 22, 'y').h_line(2, 13, 23, 'Y')
    return c.art(5, 1, [' KKKK ', 'K*yyYK'])


def balustrade(x, y):
    """a rail of marble seen from the room, one row"""
    if y < 6:
        return 'K' if y in (0, 5) else '*' if y < 2 else 'a' if y < 4 else 'c'
    if y > 11:
        return 'K' if y in (12, 15) else 'a' if y == 13 else 'c'
    u = x % 8
    return 'K' if u in (1, 6) else '*' if u == 2 else 'b' if u in (3, 4) else 'd' if u == 5 else 'k'


def far_garden(x, y, d, near):
    """the garden from high above: a lawn inside a clipped hedge"""
    if d < 5:
        return 'n' if d == 0 and not near & 4 else 'G' if d in (0, 4) else 'g' if d > 1 else 'l'
    return 'l' if (x % 8, y % 8) in ((2, 3), (3, 3), (6, 7)) else 'g'


def far_fountain(s):
    c = s.paper(3, 3, 'glass')
    c.fill(lambda x, y: True, 'c')
    for r, t in ((22, 'Y'), (21, 'c'), (17, 'n'), (16, 'T'), (15, 't'), (11, 'S'), (6, 'n'), (5, 'c'), (3, 's'), (1.6, '*')):
        c.fill(lambda x, y: math.hypot(x - 23.5, y - 23.5) <= r, t)
    for k in range(8):
        a = k * math.pi / 4 + .4
        c.dot(round(23.5 + 8 * math.cos(a)), round(23.5 + 8 * math.sin(a)), '*').dot(round(23.5 + 10 * math.cos(a)), round(23.5 + 10 * math.sin(a)), 's')
    return c


def portrait(s):
    """a king in a gold frame, two wide and two high"""
    c = s.paper(2, 2, 'books')
    c.box(2, 0, 29, 28, 'K', 'y').box(4, 2, 27, 26, 'Y').box(5, 3, 26, 25, 'K', 'G').rect(6, 4, 25, 12, 'g')
    c.fill(lambda x, y: 6 <= x <= 25 and y <= 24 and y >= 18 + abs(x - 15.5) * .35, 'R').fill(lambda x, y: 6 <= x <= 25 and 20 <= y <= 24 and abs(x - 15.5) > (y - 17), 'r')
    c.art(9, 5, [' y   yy   y   ', ' yy yyyy yy   ', ' YYYYYYYYYY   ', ' KKKKKKKKKK   ', ' KwwwwwwwwK   ', ' KwKwwwwKwK   ', ' KwwwllwwwK   ', ' KddddddddK   ', '  KdwKKwdK    ', '  KddddddK    ', '   KddddK     ', ' *K*KddK*K*   ', '*K*K*KK*K*K*  '])
    return c


NOTES = """See halls.py for how the looks work: a bare stamp name is the look named first in this file, 'x on rose' or 'x on court' the other.
Walls are THREE rows high: W ivory (floor . marble), R rose (floor b parquet). I is an inner wall from above (1 wide, begin it in row 0), i its end (2 rows).
r blue carpet, p rose carpet. = balustrade, one row, solid; v the garden far below, solid: '=' then rows of v (sand) to the map's edge, with blocks of g (lawn in a hedge) and one 'fountain below' among them.
Doorways, garden door and both stairs stand at y 0 and cover the three wall rows; the door cell is the last row. 'grand stair' is 5x5 with three door cells side by side in its third row, reached over its own steps.
mirror, tall window, window with curtains: y 0. portrait and bookcase: y 1. chandelier lies over the player: it needs no floor of its own, never put it over furniture.
The first floor row is the darker one: nothing free-standing begins in it. What stands there is a stamp 'by the wall', laid at y 2 (its foot on row 3).
bed with a roof: always at y 1, its two top rows stand before the wall. 'bookcase' stands at y 1 against the wall, 'bookcase in the room' anywhere, its top row over the player."""


def make(general):
    del general
    s = Hall('gTileset_KalosCourt', {'marble': MARBLE, 'rose': ROSE, 'cloth': CLOTH, 'glass': GLASS, 'gold': GOLD, 'books': BOOKS, 'salon': (f.SALON, f.SALON_COLOURS), 'iron': keep.IRON}, high=3)
    shade = {'f': 'h', 'g': 'h', 'h': 'i'}
    s.wall('court', 'W', 'ivory panels framed in gold', 'marble', wall_top, panel, wall_low)
    s.floor('court', '.', 'white marble laid cornerwise', 'marble', marble, shade, 'rp=')
    s.wall('rose', 'R', 'rose panels framed in gold', 'rose', wall_top, panel, wall_low)
    s.floor('rose', 'b', 'parquet', 'salon', boards, {'l': 'd', 'm': 'd', 'd': 'D'}, 'rp=')
    cap = lambda x, y: 'K' if x in (0, 15) else 'Y' if x in (1, 14) else '*' if x < 8 else 'a'
    sides = lambda colour: lambda x, y: 'K' if x in (0, 15) else colour(x, y)
    s.inner_wall('I', 'i', 'inner wall', 'marble', cap, sides(lambda x, y: 'K' if y == 0 else 'Y' if y == 1 else 'o' if y == 2 else panel(x, y)), sides(wall_low))
    s.rug('r', 'blue carpet', 'cloth', keep.fringe('Y', 'D', 'B', 'b', 'K'))
    s.rug('p', 'rose carpet', 'cloth', keep.fringe('Y', '*', 'P', 'p', 'K'))
    s.letters['='] = {'name': 'balustrade of marble, one row, right above the garden', 'solid': True, 'fill': [s.square('marble', balustrade)]}
    s.letters['v'] = {'name': 'the sand paths of the garden far below, solid', 'solid': True, 'fill': [s.square('glass', lambda x, y: 'c')]}
    s.under['garden', 'open'] = s.words(s.letters['v']['fill'][0])
    s.rug('g', 'a lawn in its hedge, far below: solid, blocks of it with v between them', 'glass', far_garden)
    s.letters['g']['solid'] = True

    both, court, rose = ['court', 'rose'], ['court'], ['rose', 'court']
    s.mat('cloth', 'K', 'Y', 'B', 'y', 'court')
    gate = [[1, 1, 1], [1, 1, 1], [1, 0, 1]]
    s.put('doorway', passage(s), both, wall=3, solid=gate, door=[1, 2], way={(1, 2): WAY})
    s.put('garden door', garden_door(s), court, wall=3, solid=gate, door=[1, 2], way={(1, 2): WAY})
    s.put('stairs down', stair_down(s), both, wall=3, solid=gate, door=[1, 2], way={(1, 2): WAY})
    s.put('grand stair', grand_stair(s), court, wall=3, solid=[[1] * 5, [1] * 5] + [[1, 0, 0, 0, 1]] * 3, doors=[[1, 2], [2, 2], [3, 2]], way={(x, 2): WAY for x in (1, 2, 3)})
    s.put('mirror', mirror(s), both, wall=3)
    s.put('tall window', window(s), both, wall=3)
    s.put('window with curtains', curtained(s), both, wall=3)
    s.put('portrait', portrait(s), both, rows=['mid', 'low'])
    s.put('chandelier', chandelier(s), both, over=2)
    s.put('golden dog', poodle(s), court, over=1)
    s.put('vase of roses', rose_vase(s), both, over=1)
    s.put('candles', keep.candles(s), both, over=1)
    s.put('vase of roses by the wall', rose_vase(s), both, wall=1)
    s.put('candles by the wall', keep.candles(s), both, wall=1)
    s.put('column', column(s.paper(1, 4, 'marble'), '*aabbcd', cap='yyyYYYo'), court, over=2)
    s.put('bed with a roof', roofed_bed(s), rose, rows=['mid', 'low', 'floor', 'open', 'open', 'open'])
    s.put('bookcase', bookcase(s), rose, rows=['mid', 'low', 'floor'])
    s.put('bookcase in the room', bookcase(s), rose, over=1, rows=['open'] * 3)
    s.put('old book', old_book(s), rose + ['blue carpet'])
    s.put('laid table', dining_table(s), court)
    s.put('gilded chair', gilded_chair(s, False), both, over=1)
    s.put('gilded chair from behind', gilded_chair(s, True), both, over=1)
    s.put('sofa', bank(f.sofa(), 'salon'), both)
    s.put('armchair', bank(f.armchair(), 'salon'), both)
    s.put('fountain below', far_fountain(s), ['garden'], solid=[[1] * 3] * 3)
    return s, NOTES
