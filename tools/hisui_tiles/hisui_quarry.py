"""The old quarry: everything here was sawn out of the hill in blocks as large as houses. One drawing, the block, makes all of it."""
from canvas import Canvas
from hisui import ROCK

CLAY = {9: 'f8d8ac', 10: 'e6b07c', 11: 'c4804e', 12: '98593a', 13: '703f30', 14: '4c2c28'}
MUD = {5: '9c7c64', 6: '80604c', 7: '604638', 8: '46322c'}


def block(c, x0, y0, x1, y1, top=12, right=6):
    """A cut block seen from the south and above: its top `top` rows, its front in the shade below, a line of the saw every sixteen rows. All blocks are cut
    from the same picture, laid by the place on the canvas, so that blocks with their edges at the same place of a tile share their pieces: left edge at
    2 of 8, right edge at 5 of 8, top at 4 of 16, foot at 11 of 16. `right`: columns of the front in the deeper shade of the east side"""
    c.rect(x0, y0, x1, y1, 'K')
    for y in range(y0 + 1, y1):
        for x in range(x0 + 1, x1):
            if y < y0 + top:
                k = 'a' if y == y0 + 1 or x == x0 + 1 or (x % 16, y % 16) in ((5, 10), (6, 10), (12, 13), (13, 13)) else 'b'
            elif y == y0 + top:
                k = 'a'
            else:
                q = y % 16
                k = 'e' if q == 4 else 'b' if q == 5 else 'c'
                if x == x0 + 1:
                    k = 'b'
                elif x > x1 - 1 - right:
                    k = 'e' if q == 4 else 'd'
                elif q > 5 and (x % 16, q) in ((3, 9), (4, 9), (11, 13), (12, 13), (13, 13), (7, 15)) or q in (0, 1) and x % 16 in (8, 9):
                    k = 'd'
                if y > y1 - 4:
                    k = 'e' if y > y1 - 2 else 'd'
            c.dot(x, y, k)
    return c


def shade(c, x0, y0, x1, y1):
    """the shade a block throws on the floor to its right, in the floor's darker inks"""
    for y in range(y0, y1 + 1):
        for x in range(x0, min(x1, x0 + 2 + (y - y0)) + 1):
            c.dot(x, y, 'c' if (x + y) % 4 else 'd')
    return c


def holes(c, x0, x1, y):
    """the row of holes where wedges were driven in"""
    for x in range(x0, x1, 8):
        c.rect(x, y, x + 2, y + 2, 'e').dot(x, y, 'f').h_line(x, x + 1, y, 'f').dot(x + 2, y + 2, 'a')
    return c


def half_cut():
    """The last block, half of it still in the wall: 8 x 6. The two upper rows are the wall it is cut from; deep slots at both its sides, the row of wedge
    holes along its back, and its front out in the light"""
    from hisui_kit import rock_face
    c = Canvas(128, 96, ROCK).paste(rock_face(8, 3), 0, 0)
    c.rect(8, 9, 119, 47, 'K').rect(10, 11, 117, 47, 'x').rect(10, 11, 117, 16, 'f')      # the hole in the wall, seen left and right of it and over it
    block(c, 18, 20, 109, 91, 20)
    holes(c, 26, 102, 25)
    for x, y in ((42, 57), (66, 73)):                                       # two long bites of the great tool
        for k in range(24):
            c.dot(x + k, y + k // 8, 'e').dot(x + k, y + 1 + k // 8, 'b')
    return shade(c, 110, 82, 117, 91)


def cut_block(w=3, h=3):
    c = Canvas(w * 16, h * 16, ROCK)
    block(c, 2, 4, w * 16 - 11, h * 16 - 5)
    return shade(c, w * 16 - 10, h * 16 - 14, w * 16 - 3, h * 16 - 5)


def pillar(h=6):
    """a tall square pillar left standing, 3 x h"""
    c = Canvas(48, h * 16, ROCK)
    block(c, 10, 4, 37, h * 16 - 9)
    block(c, 2, h * 16 - 28, 45, h * 16 - 5, 8)
    return c


def square_arch():
    """a gateway cut square, 6 x 5; one walks through its middle two columns"""
    c = Canvas(96, 80, ROCK)
    for x in (2, 66):
        block(c, x, 20, x + 27, 75, 2)
    block(c, 2, 4, 93, 27)
    for x in range(30, 66):
        c.dot(x, 28, 'f').dot(x, 29, 'f').dot(x, 30, 'f' if x % 2 else 0)
    return c


def roof(w=8):
    """a roof of uncut rock over the way, w x 4: a slab with a flat top, its lower edge in the dark; one walks under all of it but its two ends"""
    c = Canvas(w * 16, 64, ROCK)
    for x0 in (2, w * 16 - 30):
        block(c, x0, 36, x0 + 27, 59, 1)
    block(c, 2, 4, w * 16 - 3, 43, 24)
    for x in range(30, w * 16 - 30):
        c.dot(x, 44, 'f').dot(x, 45, 'f').dot(x, 46, 'f' if x % 2 else 0)
    for x in range(10, w * 16 - 20, 32):
        c.h_line(x, x + 17, 11, 'c').h_line(x + 8, x + 22, 22, 'c')
    return c


def niche():
    """a square niche in the wall, 3 x 2, a ledge in it to stand something on"""
    from hisui_kit import rock_face
    c = rock_face(3, 2).rect(7, 5, 40, 27, 'K').rect(9, 7, 38, 26, 'x').rect(9, 7, 13, 26, 'f').h_line(9, 38, 7, 'K')
    return c.rect(9, 21, 38, 26, 'c').h_line(9, 38, 21, 'a').h_line(9, 38, 26, 'e').h_line(7, 40, 28, 'a').h_line(7, 40, 29, 'd')


def sawn(w=4, h=2):
    """a length of the wall sawn smooth, w x h, to lie over the wall of a ledge: stones as long as a man, lines of the saw, no edge left or right"""
    c = Canvas(w * 16, h * 16, ROCK)
    for y in range(h * 16):
        for x in range(w * 16):
            q, r = y % 16, (x + (16 if y // 16 % 2 else 0)) % 32
            k = 'e' if q == 4 else 'b' if q == 5 else 'c'
            if q not in (4, 5):
                k = 'e' if r == 12 else 'b' if r == 13 else 'd' if (x % 16, q) in ((3, 9), (4, 9), (7, 15), (8, 15)) else k
            if y < 3:
                k = 'ab'[y > 0]
            if y > h * 16 - 4:
                k = 'd' if y == h * 16 - 3 else 'e' if y == h * 16 - 2 else 'K'
            c.dot(x, y, k)
    return c
