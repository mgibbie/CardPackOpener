"""The low white houses of Alola's towns: flat roofs with a rim, wide glass, striped blinds, a board that tells what is sold.

The letters are canvas.HOUSE's; the roof's four colours and the accent change from palette to palette, the pieces do not."""
from canvas import Canvas
from parts import awning, GLASS_DOOR

LINE, WALL, GLASS, WOOD = '3c4668', 'fcf9f0 ece9e0 cbccd6 9aa2ba', 'b0ecf8 58b0e0', 'd0a070 80543f'
CORAL = ('%s fcc8ac f09c80 cc6c64 944a58 %s %s %s ffffff 34b0b4' % (LINE, WALL, GLASS, WOOD)).split()
AQUA = ('%s b8f0e4 78d0cc 48a0ac 306c88 %s %s %s ffffff f0745c' % (LINE, WALL, GLASS, WOOD)).split()
SUNNY = ('%s fff0b0 f4cc6c d09844 946838 %s %s %s ffffff e45c6c' % (LINE, WALL, GLASS, WOOD)).split()
STONE = ('%s f0ecdc d4d0c8 aeb0ba 7c84a0 %s %s %s ffffff 3c74cc' % (LINE, WALL, GLASS, WOOD)).split()

WINDOW = [                     # a wide pane under a thin hood
    'KKKKKKKKKKKKKKKK',
    'K**************K',
    'KKKKKKKKKKKKKKKK',
    ' KgggggGKgggGGK ',
    ' KggggGGKggGGGK ',
    ' KgggGGgKgGGGgK ',
    ' KggGGggKGGGggK ',
    ' KgGGggGKGGggGK ',
    ' KGGggGGKGggGGK ',
    ' KKKKKKKKKKKKKK ',
    'KwwwwwwwwwwwwwwK',
    'KVVVVVVVVVVVVVVK',
    'KKKKKKKKKKKKKKKK']
BIG_PANE = [                   # a shop's glass, sixteen wide, set side by side
    'KKKKKKKKKKKKKKKK',
    'tttttttttttttttt',
    'KKKKKKKKKKKKKKKK',
    'gggggGGGgggggGGK',
    'ggggGGGgggggGGgK',
    'gggGGGgggggGGggK',
    'ggGGGgggggGGgggK',
    'gGGGgggggGGggggK',
    'GGGgggggGGgggggK',
    'GGgggggGGgggggGK',
    'KKKKKKKKKKKKKKKK',
    'VVVVVVVVVVVVVVVV',
    'KKKKKKKKKKKKKKKK']


def flat_roof(c, x0, y0, x1, y1, face=5):
    """a flat roof seen from above: a pale rim all round, the floor inside a little lower, the front edge's face below"""
    c.box(x0, y0, x1, y1, 'K', 'R')
    c.box(x0 + 1, y0 + 1, x1 - 1, y1 - 1, 'r').box(x0 + 2, y0 + 2, x1 - 2, y1 - 2, 'r').box(x0 + 3, y0 + 3, x1 - 3, y1 - 3, 'q')
    c.rect(x0 + 4, y0 + 4, x1 - 4, y0 + 6, 'q').rect(x0 + 4, y0 + 4, x0 + 5, y1 - 4, 'q')
    c.h_line(x0 + 3, x1 - 3, y0 + 3, 'Q')
    for x in range(x0 + 20 - (x0 + 20) % 16, x1 - 6, 16):
        c.v_line(x, y0 + 7, y1 - 4, 'q')
    c.rect(x0, y1, x1, y1 + face, 'w').h_line(x0, x1, y1, 'K').h_line(x0 + 1, x1 - 1, y1 + 1, '*').h_line(x0 + 1, x1 - 1, y1 + face - 1, 'v').h_line(x0, x1, y1 + face, 'K')
    c.v_line(x0, y1, y1 + face, 'K').v_line(x1, y1, y1 + face, 'K')
    return y1 + face + 1


def white_wall(c, x0, y0, x1, y1, stripe=True):
    c.rect(x0, y0, x1, y1, 'W').h_line(x0, x1, y0, 'V').h_line(x0, x1, y0 + 1, 'v').h_line(x0, x1, y0 + 2, 'v')
    c.v_line(x0 + 1, y0, y1, 'w').v_line(x0 + 2, y0, y1, 'w').v_line(x1 - 1, y0, y1, 'v').v_line(x1 - 2, y0, y1, 'v')
    if stripe:
        c.h_line(x0, x1, y1 - 4, 'K').rect(x0, y1 - 3, x1, y1 - 1, 'R').h_line(x0, x1, y1 - 3, 'r')
    return c.v_line(x0, y0, y1, 'K').v_line(x1, y0, y1, 'K').h_line(x0, x1, y1, 'K')


def cooler(c, x, y):
    """an air cooler on the roof"""
    c.box(x, y, x + 13, y + 9, 'K', 'w').h_line(x + 1, x + 12, y + 1, '*').box(x + 2, y + 3, x + 7, y + 7, 'V', 'v').v_line(x + 10, y + 3, y + 7, 'V').h_line(x + 1, x + 13, y + 10, 'Q')


def panels(c, x, y, n=2):
    """panels that take the sun's light"""
    for k in range(n):
        a = x + k * 13
        c.box(a, y, a + 12, y + 10, 'K', 'G').h_line(a + 1, a + 11, y + 5, 'K').v_line(a + 6, y + 1, y + 9, 'K').h_line(a + 1, a + 4, y + 1, 'g').h_line(a + 1, a + 3, y + 2, 'g')
        c.h_line(a + 1, a + 13, y + 11, 'Q')


def bungalow(wide=6, tall=80, door=48, windows=(8, 24, 72), top='panels'):
    """one floor under a flat roof, a wooden deck in front"""
    c = Canvas(wide * 16, tall)
    m = c.w - 1
    y = flat_roof(c, 0, 4, m, tall - 40)
    white_wall(c, 3, y, m - 3, tall - 5, False)
    for x in windows:
        c.art(x, tall - 25, WINDOW)
    c.art(door, tall - 21, GLASS_DOOR[:15])
    c.rect(1, tall - 6, m - 1, tall - 2, 't').h_line(1, m - 1, tall - 6, 'K').h_line(1, m - 1, tall - 3, 'T').h_line(1, m - 1, tall - 2, 'K').v_line(1, tall - 6, tall - 2, 'K').v_line(m - 1, tall - 6, tall - 2, 'K')
    c.rect(door, tall - 4, door + 15, tall - 1, 't').h_line(door, door + 15, tall - 4, 'K').h_line(door, door + 15, tall - 1, 'K').v_line(door, tall - 4, tall - 1, 'K').v_line(door + 15, tall - 4, tall - 1, 'K').h_line(door + 1, door + 14, tall - 2, 'T')
    if top == 'panels':
        panels(c, 12, 14)
        cooler(c, m - 26, 16)
    elif top == 'cooler':
        cooler(c, 14, 15)
    return c


def motel(rooms=4):
    """a row of rooms, each two wide with its own door and window, under one long roof"""
    c = Canvas(rooms * 32 + 32, 80)
    m = c.w - 1
    y = flat_roof(c, 0, 8, m, 42)
    white_wall(c, 3, y, m - 3, 79)
    for k in range(rooms):
        x = 16 + k * 32
        c.art(x, 64, GLASS_DOOR).art(x + 16, 58, WINDOW)
        c.box(x + 4, 55, x + 11, 61, 'K', '*').v_line(x + 7, 57, 59, 'K')
    c.box(m // 2 - 34, 12, m // 2 + 35, 29, 'K', 'e').box(m // 2 - 32, 14, m // 2 + 33, 27, '*')
    write(c, m // 2 - 21, 17, 'MOTEL', '*', 2)
    cooler(c, 12, 18)
    cooler(c, m - 28, 18)
    return c


FONT = {'A': ['***', '* *', '***', '* *'], 'C': ['***', '*  ', '*  ', '***'], 'E': ['***', '** ', '*  ', '***'], 'F': ['***', '*  ', '** ', '*  '], 'H': ['* *', '***', '* *', '* *'], 'L': ['*  ', '*  ', '*  ', '***'],
        'M': ['*   *', '** **', '* * *', '*   *'], 'O': ['***', '* *', '* *', '***'], 'T': ['***', ' * ', ' * ', ' * '], 'R': ['** ', '* *', '** ', '* *'], 'Y': ['* *', '* *', ' * ', ' * '], 'P': ['***', '* *', '***', '*  '],
        'I': ['*', '*', '*', '*'], 'S': ['***', '** ', ' **', '***'], 'G': ['***', '*  ', '* *', '***'], 'D': ['** ', '* *', '* *', '** '], 'B': ['** ', '***', '* *', '***'], 'K': ['* *', '** ', '** ', '* *'], 'U': ['* *', '* *', '* *', '***'], 'W': ['*   *', '* * *', '* * *', ' * * '], 'N': ['*  *', '** *', '* **', '*  *']}


def write(c, x, y, word, colour, scale=1):
    for ch in word:
        rows = FONT[ch]
        for j, row in enumerate(rows):
            for i, k in enumerate(row):
                if k != ' ':
                    c.rect(x + i * scale, y + j * scale, x + i * scale + scale - 1, y + j * scale + scale - 1, colour)
        x += (len(rows[0]) + 1) * scale
    return x


def van():
    """a white moving van from the side, three wide and two high"""
    c = Canvas(48, 32)
    c.box(1, 3, 33, 25, 'K', 'w').h_line(2, 32, 4, '*').h_line(2, 32, 5, '*').rect(2, 21, 32, 24, 'v').rect(2, 13, 32, 17, 'e').h_line(2, 32, 13, '*').h_line(2, 32, 17, 'V').v_line(32, 6, 24, 'v')
    c.box(33, 9, 46, 25, 'K', 'w').box(36, 11, 45, 17, 'K', 'g').rect(41, 12, 44, 16, 'G').h_line(34, 45, 20, 'v').rect(34, 21, 45, 24, 'v').rect(44, 20, 45, 21, 'r')
    c.h_line(1, 46, 26, 'K').h_line(3, 45, 27, 'V')
    for x in (9, 37):
        c.art(x - 4, 21, ['  KKKKK  ', ' KQQQQQK ', 'KQQVVVQQK', 'KQVwwvVQK', 'KQVwvvVQK', 'KQVvvvVQK', 'KQQVVVQQK', ' KQQQQQK ', '  KKKKK  '], {'Q': 'K'})
    return c
BLUE = ('%s 9cd0f4 5ca0e0 3c74bc 284c88 %s %s %s ffffff e45c4c' % (LINE, WALL, GLASS, WOOD)).split()
RED = ('%s fcb0a0 ec6458 bc3c48 782c44 %s %s %s ffffff f4c050' % (LINE, WALL, GLASS, WOOD)).split()
