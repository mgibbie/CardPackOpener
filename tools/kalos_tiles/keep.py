"""KalosKeep: the two castles inside. Shabboneau, bare grey stone with next to nothing left in it; and the Battle Chateau, panels, green
paper, a carpet in the colours of the six ranks. Drawn for the first set 'Building' (see halls.py)."""
import math

import furniture as f
from halls import WAY, Hall, bank, blocks, column, cylinder, doorway, flight, mix

STONE = ('K 4a4a62  * ffffff  a eeeee6  b d5d5cd  c c5c5c5  d acacb4  e 8b8b9c  h 6a6a83  k 292941  m c5bdac  n aca494  s 9cd5f6  S 6aa4d5  F e6e6de  p dedede')
IRON = ('K 414162  * ffffff  w dee6ee  g acb4cd  G 737b9c  r de5a4a  R a43952  y ffde6a  Y cd9439  f ffa439  o bd834a  O 83524a  q 5a628b  l f6eed5  n b4eef6')
RANK = ('K 41395a  * fff6e6  y ffe683  Y cd9c41  r e66252  R b4414a  o f6a452  g 7bbd73  G 4a8b5a  b 6aa4e6  B 4162ac  v b48bde  V 7b52a4  w cdcdd5  W 8b8ba4')
CLOTH = ('K 52314a  * fff6de  l f6decd  r de5a52  R b43952  D 83294a  y ffde73  Y cd9441  n 9c628b  o c58b5a  O 8b5241  g 83a462  b 6a83bd  p dec5b4  s bda49c')
RIVER = ('K 4a3952  * ffffff  s bde6f6  S 9ccdee  c e6f6ff  r 5aa4d5  R 417bbd  l 9cd573  g 6aac5a  G 4a8352  o c58b5a  O 7b4a41  y ffe683  Y d5a441  t cdac83')


def cap_strip(x, y):
    """the top of the wall, seen from above"""
    return 'K' if y == 4 else '*' if y < 2 else 'a'


def stone_wall(x, y):
    return blocks(x, y, 'b', 'm', 'm', 'n')


def stone_foot(x, y):
    return 'K' if y == 15 else 'e' if y > 12 else 'a' if y == 12 else 'd' if y == 11 else stone_wall(x, y)


def flags(x, y):
    """square slabs, worn: a lighter edge above and to the left"""
    return 'n' if x == 15 or y == 15 else 'b' if (x == 0 or y == 0) and 1 < x + y < 12 or (x, y) in ((4, 9), (5, 9), (10, 5)) else 'm'


def panel(x, y):
    """dark wood with a gilded line above, under green paper"""
    if y < 4:
        return f_paper(x, y)
    if y in (4, 15):
        return 'K'
    if y == 5:
        return 'Y'
    u = x % 8
    return 'd' if y in (6, 14) or u == 7 else 'l' if u == 0 and 7 < y < 13 else 'd' if u == 6 and y > 7 else 'm'


def f_paper(x, y):
    """green damask: a leaf in every half tile"""
    u, v = (x + y // 8 * 4) % 8, y % 8
    return 'p' if abs(u - 3.5) + abs(v - 3.5) in (3, 2) and v < 6 or (u in (3, 4) and v == 6) else 'P'


def chateau_top(x, y):
    return '*' if y < 2 else 'w' if y < 4 else 'K' if y == 4 else 'Y' if y == 5 else 'y' if y == 6 else 'q' if y == 7 else f_paper(x, y)


def parquet(x, y):
    """brown boards with a green square on its point where four of them meet"""
    d = min(x, 15 - x) + min(y, 15 - y)
    return 'q' if d < 2 else 'd' if d == 2 else 'm'      # small: a floor is the quietest thing in a room


# ---- what hangs on the walls


def pale_square(s, w):
    """where a picture hung: the stone is lighter there, and the nail is still in the wall"""
    c = s.paper(w, 2, 'stone')
    a, b = 2, w * 16 - 3
    c.rect(a, 8, b, 24, 'F').fill(lambda x, y: a <= x <= b and 8 <= y <= 24 and (y == 15 or y == 23 or (x + (y > 15) * 8) % 16 == 15), 'b')
    m = (a + b) // 2
    return c.dot(m, 6, 'K').dot(m + 1, 6, 'h').dot(m, 7, 'e')


def tapestry(s, body, dark, sign):
    c = s.paper(2, 2, 'cloth')
    c.h_line(1, 30, 5, 'K').h_line(1, 30, 6, 'Y').h_line(1, 30, 7, 'K').dot(0, 6, 'K').dot(31, 6, 'K')
    c.box(4, 8, 27, 27, 'K', body).v_line(5, 8, 26, 'Y').v_line(26, 8, 26, 'Y').h_line(5, 26, 25, 'Y').h_line(5, 26, 26, dark)
    c.fill(lambda x, y: 5 < x < 26 and 8 <= y < 25 and x in (12, 19) and y % 2 == 0, dark)
    c.art(9, 10, sign)
    for x in range(5, 27, 3):
        c.dot(x, 28, 'Y').dot(x, 27, 'Y')
    return c


CREST = ['   y      y   ', '  yyy    yyy  ', '   yy    yy   ', '    yyyyyy    ', '   yy*yy*yy   ', '   yyyyyyyy   ', '    yyYYyy    ', '     yyyy     ',
         '  YyyyyyyyyY  ', ' Yy YyyyyY yY ', '    y yy y    ', '   yy yy yy   ', '      yy      ']


def arrow_slit(s):
    c = s.paper(1, 2, 'stone')
    c.fill(lambda x, y: 3 <= x <= 12 and 8 <= y <= 25 and not (y == 8 and x in (3, 12)), 'e').fill(lambda x, y: 5 <= x <= 10 and 10 <= y <= 24, 'K')
    return c.fill(lambda x, y: 6 <= x <= 9 and 11 <= y <= 23, lambda x, y: 's' if x + y < 26 else 'S').h_line(3, 12, 25, 'a').h_line(3, 12, 26, 'h').v_line(7, 11, 23, '*')


def river_window(s):
    """three wide: the far bank, the river, a sail"""
    c = s.paper(3, 2, 'river')
    c.box(1, 6, 46, 27, 'K', 'o').h_line(2, 45, 7, 'y').v_line(2, 7, 26, 'y')
    c.box(4, 9, 43, 24, 'K')
    def view(x, y):
        hill = 14 + 1.6 * math.sin(x / 5) + 1.1 * math.sin(x / 2.3 + 1)
        if y < hill:
            return '*' if (x - 13) ** 2 / 20 + (y - 11.5) ** 2 / 2 < 1 or (x - 34) ** 2 / 14 + (y - 12) ** 2 / 2 < 1 else 's' if y > 11 else 'S'
        return 'l' if y < hill + 1 else 'g' if y < 17 else 'G' if y == 17 else '*' if (x * 3 + y * 7) % 19 < 2 and y % 2 else 'r' if y < 21 else 'R'
    c.fill(lambda x, y: 5 <= x <= 42 and 10 <= y <= 23, view)
    for x in (16, 31):
        c.v_line(x, 10, 23, 'K').v_line(x + 1, 10, 23, 'y')
    return c.h_line(1, 46, 27, 'K').rect(0, 25, 47, 26, 'Y').h_line(0, 47, 25, 'y').h_line(0, 47, 27, 'K')


def bearing(s, k):
    """the banner of a rank, one wide and two high: baron, viscount, earl, marquis, duke, grand duke"""
    body, dark = [('w', 'W'), ('g', 'G'), ('b', 'B'), ('v', 'V'), ('r', 'R'), ('y', 'Y')][k]
    c = s.paper(1, 2, 'rank')
    c.h_line(1, 14, 6, 'K').h_line(1, 14, 7, 'Y').h_line(1, 14, 8, 'K')
    c.fill(lambda x, y: 2 <= x <= 13 and 9 <= y <= 27 - abs(x - 7.5) * .7, 'K')
    c.fill(lambda x, y: 3 <= x <= 12 and 9 <= y <= 25 - abs(x - 7.5) * .7, lambda x, y: dark if x > 10 or y == 9 else body)
    star = 'Y' if k != 5 else 'R'
    for i in range(k + 1):                     # one stud for each step of the ladder
        n = k + 1
        x, y = (7, 14 + i * 4) if n < 3 else (5 + i % 2 * 5, 12 + i // 2 * 4)
        if n in (3, 5) and i == n - 1:
            x = 7
        c.rect(x, y, x + 1, y + 1, '*').dot(x + 1, y + 1, star)
    return c


# ---- what stands in the rooms


def bare_table(s):
    c = s.paper(3, 2, 'iron')
    for x in (4, 40):
        c.box(x, 18, x + 3, 28, 'K', 'O')
    c.box(1, 5, 46, 21, 'K', 'o').h_line(2, 45, 6, 'l').h_line(2, 45, 11, 'O').h_line(2, 45, 16, 'O').rect(2, 18, 45, 20, 'O').h_line(1, 46, 17, 'K')
    return c


def glass_case(s):
    """a case of glass on a stone foot, with one old thing in it"""
    c = s.paper(2, 2, 'iron')
    c.box(2, 18, 29, 29, 'K', 'g').h_line(3, 28, 19, 'w').rect(3, 26, 28, 28, 'G').box(8, 21, 23, 25, 'K', 'l').h_line(10, 21, 23, 'G')
    c.box(2, 1, 29, 18, 'K', 'n').h_line(3, 28, 2, '*').h_line(3, 28, 17, 'q').rect(3, 14, 28, 16, 'R').h_line(3, 28, 14, 'r')
    c.art(10, 5, ['  KKKKKKKK  ', ' KyyyyyyyYK ', 'KyKKyYyKKyYK', ' KyyyyYyyYK ', '  KyyyyYYK  ', '   KyyYYK   ', '    KKKK    '])
    for i in range(9):
        c.dot(5 + i, 12 - i, '*').dot(6 + i, 12 - i, '*') if i < 4 or i > 6 else None
    return c.v_line(26, 4, 12, '*')


def candles(s):
    """a stand with three candles, one wide and two high"""
    c = s.paper(1, 2, 'iron')
    c.art(1, 1, ['      f       ', '     fyf      ', '     y*y      ', ' f   KlK   f  ', 'fyf  KlK  fyf ', 'y*y  KlK  y*y ', 'KlK KKKKK KlK ', 'KlK KYyYK KlK ', 'KKKK KYK KKKK ',
                 'KYYYKKYKKYYYK ', ' KKYYYyYYYKK  ', '   KKKYKKK    ', '     KyK      ', '     KYK      ', '     KyK      ', '     KYK      ', '    KyYYK     ', '     KYK      ',
                 '     KyK      ', '     KYK      ', '     KyK      ', '    KKYKK     ', '   KyyYYYK    ', '  KyYYYYYYK   ', '  KKKKKKKKK   '])
    return c


ARMOUR = ['      KrRK      ', '     KrrRRK     ', '     KKKKKKK    ', '    K**wwggK    ', '    K*wwggGK    ', '    KKKKKKGK    ', '    KwKwKgGK    ', '    KwwwggGK    ', '     KwggGK     ',
          '   KKKKKKKKKK   ', '  K**KwwwgKwgK  ', ' K*wgK*wwgKggGK ', ' KwggK*wwgKgGGK ', '  KKKKwwggGKKK  ', '  K*gK*wggGKwK  ', '  KwgKKYyKKKgK  ', '  KgGKwwggGKGK  ', '  KKKKwggGGKKK  ',
          '  KoK KKKKK     ', '   K K*gKwgK    ', '     KwgKwgK    ', '     KwgKwgK    ', '    KKwgKwgKK   ', '    K*wGKwgGK   ', '    KKKKKKKKK   ']


def armour(s):
    c = s.paper(1, 2, 'iron')
    c.box(1, 26, 14, 30, 'K', 'o').h_line(2, 13, 27, 'l').h_line(2, 13, 29, 'O')
    c.v_line(2, 4, 25, 'K').v_line(1, 3, 6, 'K').dot(2, 2, 'K').v_line(2, 4, 6, 'w')
    return c.art(0, 2, ARMOUR)


def lords_table(s):
    """seven wide, three high: a chair with a high back in the middle, one plate, one cup, two candles, and the rest of the board empty"""
    c = s.paper(7, 3, 'cloth')
    c.box(46, 1, 65, 22, 'K', 'O').rect(48, 4, 63, 18, 'R').v_line(48, 4, 18, 'r').box(47, 3, 64, 19, 'Y').h_line(47, 64, 1, 'o')
    for x in (45, 63):
        c.box(x, 0, x + 3, 4, 'K', 'y')
    c.art(52, 7, ['Y  YY  Y', 'yY yy Yy', 'yyyyyyyy', ' YYYYYY '])
    for x in (5, 52, 101):
        c.box(x, 36, x + 5, 45, 'K', 'O').v_line(x + 1, 37, 44, 'o')
    c.box(1, 17, 110, 38, 'K', 'o').h_line(2, 109, 18, 'p')
    for y in (23, 28):
        c.h_line(2, 109, y, 'O')
    c.h_line(1, 110, 33, 'K').rect(2, 34, 109, 37, 'O').h_line(2, 109, 34, 'o')
    c.rect(40, 18, 71, 32, '*').v_line(40, 18, 36, 'p').v_line(71, 18, 36, 'p').h_line(40, 71, 17, 'K').h_line(40, 71, 33, 'p').rect(41, 34, 70, 36, 'l').h_line(40, 71, 37, 'Y')
    c.art(48, 20, ['   KKKKKK   ', ' KK*****lKK ', 'K**llllll*pK', 'K*l*****l*pK', 'K**llllll*pK', ' KK*****pKK ', '   KKKKKK   '])
    c.v_line(45, 20, 27, 's').dot(44, 20, 's').dot(46, 20, 's').v_line(44, 20, 22, 's').v_line(46, 20, 22, 's')
    c.v_line(62, 20, 27, 's').v_line(63, 20, 24, 's')
    c.art(65, 17, ['KKKKK', 'KyyYK', 'KyYYK', ' KYK ', ' KYK ', 'KyYYK', 'KKKKK'])
    for x in (22, 84):
        c.art(x, 9, ['  y  ', ' y*y ', ' KlK ', ' KlK ', ' KlK ', ' KlK ', ' KlK ', ' KlK ', ' KYK ', ' KYK ', 'KyYYK', 'KYYYYK', ' KKKK'])
    return c


def giant_bed(s):
    """five wide and five high, with one small pillow"""
    c = s.paper(5, 5, 'cloth')
    c.box(3, 6, 76, 26, 'K', 'o').box(5, 8, 74, 24, 'O').h_line(4, 75, 7, 'p')
    c.fill(lambda x, y: 7 <= x <= 72 and 10 <= y <= 23 and x % 11 == 6, 'O')
    c.art(33, 9, CREST[:9])
    for x in (0, 72):
        c.box(x, 1, x + 7, 28, 'K', 'o').v_line(x + 1, 2, 27, 'p').v_line(x + 6, 2, 27, 'O').box(x, 0, x + 7, 5, 'K', 'y').h_line(x + 1, x + 6, 4, 'Y')
    c.box(3, 23, 76, 78, 'K', '*').rect(4, 24, 75, 32, '*').h_line(4, 75, 32, 'l')
    c.box(30, 22, 49, 31, 'K', '*').rect(31, 28, 48, 30, 'l').dot(30, 22, 0).dot(49, 22, 0).h_line(33, 46, 29, 'p')
    c.box(3, 34, 76, 72, 'K', 'r').rect(4, 35, 75, 38, 'l').h_line(4, 75, 35, '*').h_line(4, 75, 39, 'D')
    c.v_line(4, 40, 71, 'R').v_line(75, 40, 71, 'R').rect(8, 43, 71, 43, 'y').rect(8, 66, 71, 66, 'Y').v_line(8, 43, 66, 'y').v_line(71, 43, 66, 'Y')
    c.fill(lambda x, y: 11 <= x <= 68 and 46 <= y <= 63 and (abs((x + (y // 8) * 8) % 16 - 7.5) + abs(y % 8 - 3.5)) < 1.6, 'R')
    c.art(33, 47, [r.replace('Y', 'Y') for r in CREST])
    return c.rect(4, 69, 75, 71, 'R').h_line(4, 75, 71, 'D').box(3, 72, 76, 78, 'K', 'O').h_line(4, 75, 73, 'o')


def chest(s):
    c = s.paper(2, 2, 'iron')
    c.box(2, 6, 29, 27, 'K', 'o').h_line(3, 28, 7, 'l').rect(3, 15, 28, 26, 'O').h_line(2, 29, 14, 'K').rect(3, 16, 28, 21, 'o')
    for x in (6, 23):
        c.box(x, 6, x + 3, 27, 'K', 'g').v_line(x + 1, 7, 26, 'w')
    return c.box(13, 12, 18, 18, 'K', 'y').dot(15, 15, 'K').dot(16, 15, 'K').dot(15, 16, 'K')


def stone_column(s):
    return column(s.paper(1, 3, 'stone'), '*aabcde', cap='*aabccd')


def green_column(s):
    """a column of green marble with gilded ends"""
    c = column(s.paper(1, 3, 'salon'), 'ppPPPqq', cap='wyyyYYY')
    return c.dot(6, 14, 'w').dot(6, 15, 'w').dot(8, 22, 'q').dot(7, 23, 'q').dot(9, 21, 'q').dot(6, 31, 'q').dot(7, 30, 'q')


def lounge(s):
    """the round carpet, seven wide and seven high: a ring in six pieces, one for each rank"""
    c, m = s.paper(7, 7, 'rank'), 55.5
    pairs = [('r', 'R'), ('y', 'Y'), ('w', 'W'), ('g', 'G'), ('b', 'B'), ('v', 'V')]
    def colour(x, y):
        d = math.hypot(x - m, y - m)
        if d > 55.4:
            return None
        if d > 54:
            return 'K'
        if d > 52 or 34 < d <= 36 or 22 < d <= 23.4:
            return 'Y'
        if d > 36:
            turn = (math.degrees(math.atan2(y - m, x - m)) + 90) % 360 / 60
            k = int(turn)
            gap = abs(turn - round(turn)) * math.radians(60) * d
            light, dark = pairs[k]
            if gap < 1.2:
                return '*'
            return dark if d > 50 or d < 38 else light
        return 'R' if d > 33 else 'r'
    c.fill(lambda x, y: True, colour)
    for k in range(6):                         # a crown's point towards each piece
        a = math.radians(k * 60 - 60)
        x, y = m + 28.5 * math.cos(a), m + 28.5 * math.sin(a)
        c.fill(lambda p, q: abs(p - x) + abs(q - y) < 2.6, 'y')
    crown = ['y     yy     y', 'yy    yy    yy', 'yyy  yyyy  yyy', 'yyyyyyyyyyyyyy', 'yyyyyyyyyyyyyy', ' yyy*yyyy*yyyY', ' YYYYYYYYYYYY ', '              ', ' yyyyyyyyyyyy ', ' YYYYYYYYYYYY ']
    return c.art(49, 50, crown)


def noble_carpet(s, wide, marks):
    """a long carpet with places to stand: wide tiles by three; marks: the tiles with a round field"""
    c = s.paper(wide, 3, 'rank')
    w = wide * 16
    c.box(0, 1, w - 1, 46, 'K', 'V').box(1, 2, w - 2, 45, 'Y').box(2, 3, w - 3, 44, 'y').box(5, 6, w - 6, 41, 'v')
    c.fill(lambda x, y: 8 <= x < w - 8 and 9 <= y <= 38 and (abs(x % 16 - 7.5) + abs(y % 16 - 7.5)) < 2, 'v')
    for m in marks:
        x0, y0 = m * 16 + 7.5, 23.5
        for y in range(8, 40):
            for x in range(w):
                d = math.hypot(x - x0, y - y0)
                if d < 15:
                    c.dot(x, y, 'K' if d > 14 else 'y' if d > 12.6 else 'Y' if d > 11.6 else '*' if d > 7.6 else 'w' if d > 6.6 else 'v' if d < 3 else '*')
    return c


def fringe(rim, line, body, dots, edge):
    def colour(x, y, d, near):
        return edge if d == 0 else rim if d < 3 else line if d == 3 else dots if d > 5 and (abs(x % 8 - 3.5) + abs(y % 8 - 3.5)) < 1.5 else body
    return colour


NOTES = """Two looks. The Battle Chateau: wall W (green paper over wood), floor . (parquet), inner wall J from above and j its end; bare stamp names.
Shabboneau: wall B (bare stone), floor b (grey slabs), inner wall I and i; the stamps 'on stone'. Walls are TWO rows high.
r red carpet and p worn grey carpet, any size from 2x2. Doorways, stairs, windows, tapestries, banners and pale squares hang at y 0 over both wall rows; painting at y 0.
armour and 'candles by the wall' stand at y 1, their feet on the first floor row. That row is the darker one: nothing free-standing begins in it.
column and stone column: the two upper rows lie over the player. The carpets of the ranks and of the nobles are walked on.
round carpet of the ranks: from the top, clockwise: red, gold, white, green, blue, violet. The banners carry one to six studs."""


def make(general):
    del general
    s = Hall('gTileset_KalosKeep', {'stone': STONE, 'salon': (f.SALON, f.SALON_COLOURS), 'iron': IRON, 'rank': RANK, 'cloth': CLOTH, 'river': RIVER, 'gear': (f.GEAR, f.GEAR_COLOURS), 'oak': (f.OAK, f.OAK_COLOURS)})
    s.wall('stone', 'B', 'bare stone wall', 'stone', lambda x, y: cap_strip(x, y) if y < 5 else stone_wall(x, y), stone_wall, stone_foot)
    s.floor('stone', 'b', 'warm grey slabs', 'stone', flags, {'b': 'n', 'm': 'n', 'n': 'e'}, 'rpt')
    s.wall('chateau', 'W', 'green paper over wood', 'salon', chateau_top, f_paper, panel)
    s.floor('chateau', '.', 'brown parquet with green squares', 'salon', parquet, {'l': 'd', 'm': 'd', 'd': 'D', 'q': 'D'}, 'rpt')
    cap = lambda light, body, dark: lambda x, y: 'K' if x in (0, 15) else light if x < 3 else dark if x > 12 else body
    sides = lambda colour: lambda x, y: 'K' if x in (0, 15) else colour(x, y)
    s.inner_wall('I', 'i', 'stone inner wall', 'stone', cap('*', 'a', 'b'), sides(lambda x, y: 'K' if y == 0 else stone_wall(x, y)), sides(stone_foot))
    s.inner_wall('J', 'j', 'panelled inner wall', 'salon', cap('*', 'w', 'y'), sides(lambda x, y: 'K' if y == 0 else 'Y' if y == 1 else f_paper(x, y)), sides(panel))
    s.rug('r', 'red carpet', 'cloth', fringe('R', 'y', 'r', 'R', 'K'))
    s.rug('p', 'worn grey carpet', 'cloth', fringe('p', 's', 'l', 'p', 's'))

    both, stone, rich = ['chateau', 'stone'], ['stone'], ['chateau']
    s.mat('cloth', 'K', 'Y', 'r', 'y', 'chateau')
    gate = [[1, 1, 1], [1, 0, 1]]
    c = doorway(s.paper(3, 2, 'stone'), 'acd', arch=True)
    s.put('doorway', c, both, wall=2, solid=gate, door=[1, 1], way={(1, 1): WAY})
    for up, word in ((True, 'up'), (False, 'down')):
        c = doorway(s.paper(3, 2, 'stone'), 'acd', inside=flight(up, '*bcdeh' if up else 'cdeh'))
        s.put('stairs ' + word, c, both, wall=2, solid=gate, door=[1, 1], way={(1, 1): WAY})
    s.put('pale square', pale_square(s, 2), stone, wall=2)
    s.put('wide pale square', pale_square(s, 3), stone, wall=2)
    s.put('arrow slit', arrow_slit(s), stone, wall=2)
    s.put('tapestry red', tapestry(s, 'r', 'R', CREST), both, wall=2)
    s.put('tapestry blue', tapestry(s, 'b', 'n', CREST), both, wall=2)
    s.put('faded tapestry', tapestry(s, 'p', 's', [r.replace('y', 's').replace('*', 'p') for r in CREST]), stone, wall=2)
    s.put('river window', river_window(s), rich, wall=2)
    for k, name in enumerate(('baron', 'viscount', 'earl', 'marquis', 'duke', 'grand duke')):
        s.put('banner ' + name, bearing(s, k), rich, wall=2)
    s.put('painting', bank(f.painting(), 'gear'), rich, rows=['top'])
    s.put('armour', armour(s), both, wall=1)
    s.put('candles', candles(s), both, over=1)
    s.put('candles by the wall', candles(s), both, wall=1)
    s.put('stone column', stone_column(s), stone, over=2)
    s.put('column', green_column(s), rich, over=2)
    s.put('bare table', bare_table(s), stone)
    s.put('glass case', glass_case(s), both)
    s.put('chest', chest(s), both)
    s.put("lord's table", lords_table(s), stone)
    s.put('giant bed', giant_bed(s), stone)
    s.put('round carpet of the ranks', lounge(s), rich, solid=[[0] * 7 for _ in range(7)])
    s.put('carpet for one noble', noble_carpet(s, 5, [2]), rich, solid=[[0] * 5 for _ in range(3)])
    s.put('carpet for two nobles', noble_carpet(s, 7, [1, 5]), rich, solid=[[0] * 7 for _ in range(3)])
    s.put('sofa', bank(f.sofa(), 'salon'), rich)
    s.put('armchair', bank(f.armchair(), 'salon'), rich)
    s.put('low table', bank(f.low_table(), 'oak'), rich)
    s.put('long table', bank(f.long_table(), 'oak'), both)
    return s, NOTES
