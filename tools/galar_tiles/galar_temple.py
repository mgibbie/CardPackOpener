"""The old temples of the CROWN TUNDRA from outside: squat houses of huge brown blocks with one door, dots over it. HOUSE letters, colours
TEMPLE. No set of its own."""
from canvas import Canvas
from galar_snow import snow_on

# line; dark stone r R q Q; block w W v V; dots lit g G; moss t T; white; accent
TEMPLE_COLOURS = '3a302c 8c7868 74604f 5c4a40 463832 d8c8a8 bca888 9c8468 7c6650 f8e4a0 d8b45c 88a068 5c7848 ffffff c8e0f0'.split()

DOTS = {'rock': ['x x x', '     ', '  x  ', '     ', 'x x x'], 'iron': ['  x  ', 'x   x', '  x  ', 'x   x', '  x  '], 'iceberg': ['  x  ', '     ', 'x x x', '     ', '  x  '],
        'split': ['x   x', '  x  ', 'x x x', '  x  ', 'x   x'], '': []}


def blocks(x, y):
    """courses of big blocks, 16 wide and 8 high, every second course shifted"""
    row, ry = divmod(y, 8)
    rx = (x + row % 2 * 8) % 16
    return 'V' if ry == 7 or rx == 15 else 'w' if ry == 0 and rx < 11 or rx == 0 else 'v' if ry == 6 or rx == 14 else 'W'


def temple(dots='', snow=False, wide=7, high=6):
    """a temple seven wide and six high: two steps of blocks, a door in the middle (3, 5), a slab with dots over it"""
    c = Canvas(wide * 16, high * 16)
    m, n, k = c.w - 1, c.h - 1, c.w // 2
    for x0, y0, x1, y1 in ((20, 6, m - 20, 40), (3, 28, m - 3, n)):
        for y in range(y0, y1 + 1):
            lean = max(0, (y0 + 30 - y)) // 6
            for x in range(x0 + lean, x1 - lean + 1):
                c.dot(x, y, 'K' if x in (x0 + lean, x1 - lean) or y in (y0, n) else blocks(x, y))
        c.box(x0 + 2, y0, x1 - 2, y0 + 7, 'K', 'w').h_line(x0 + 3, x1 - 3, y0 + 5, 'v').h_line(x0 + 3, x1 - 3, y0 + 6, 'V')
    c.box(k - 18, 48, k + 17, n, 'K', 'W').v_line(k - 17, 49, n, 'w').v_line(k + 16, 49, n, 'V').rect(k + 13, 60, k + 15, n, 'v')
    c.box(k - 12, 66, k + 11, n, 'K', 'q').rect(k - 9, 70, k + 8, n, 'Q').rect(k - 6, 74, k + 5, n, 'K')
    if dots:
        for j, row in enumerate(DOTS[dots]):
            for i, a in enumerate(row):
                if a == 'x':
                    c.rect(k - 8 + i * 3 + (i > 2), 50 + j * 3, k - 7 + i * 3 + (i > 2), 51 + j * 3, 'K')
    else:
        c.box(k - 9, 53, k + 8, 61, 'v', 'w')
    if snow:
        snow_on(c, 6, '*', 'e', box=(0, 0, m, 40))
    return c


def door_in_rock(dots='split'):
    """a temple's door set into a wall of rock, three wide and four high"""
    c = Canvas(48, 64)
    c.fill(lambda x, y: True, blocks, (0, 6, 47, 63)).box(0, 2, 47, 11, 'K', 'w').h_line(1, 46, 9, 'v').h_line(1, 46, 10, 'V').v_line(0, 11, 63, 'K').v_line(47, 11, 63, 'K')
    c.box(12, 34, 35, 63, 'K', 'q').rect(15, 38, 32, 63, 'Q').rect(18, 42, 29, 63, 'K')
    c.box(13, 13, 34, 32, 'V', 'W')
    for j, row in enumerate(DOTS[dots]):
        for i, a in enumerate(row):
            if a == 'x':
                c.rect(16 + i * 3 + (i > 2), 15 + j * 3 + (j > 2), 17 + i * 3 + (i > 2), 16 + j * 3 + (j > 2), 'K')
    return c


SEE = {'temple': TEMPLE_COLOURS}
