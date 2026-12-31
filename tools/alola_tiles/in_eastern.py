"""AlolaEasternRooms: the houses of Malie. The library with shelves so tall that each has its ladder, the one old
book in its case, the hall with the drum and the room behind it with a stall behind a curtain."""
import math

import inside as i
import town_rooms as t
from canvas import Canvas
from inside import AGAINST, COUNTER, FIT, FREE, FREE3, GEAR, SEA, WALL, WAY, block, disc, ellipse

BANKS = LOOKS = {
    # white plaster between posts of red lacquer over dark boards; polished planks
    'hall': '40283a fffaf0 f3e9d6 dccdb6 d8604a b8403f 8f2f3a 5e2432 cf9a66 c38d5a a9744a ac7c52 a06f48 85593a f0c050',
    # FIT with a blue and a green for the backs of the books
    'books': '4a3344 ffffff f6eed8 dccfae e8bf7c c8935a 98643f 65403a 7aa6d6 cc5248 5a9668 ffe67b e0a63e d0d2d8 56719c'}


def hall_top(x, y):
    """a red beam under the ceiling, plaster under it, a thin batten where two sheets of it meet"""
    return {7: 'K', 8: 'l', 9: 'm', 10: 'd', 11: 'K', 12: 'v'}.get(y, 'v' if x == 15 else 'w')


def hall_low(x, y):
    if y > 12:
        return {13: 'd', 14: 'D', 15: 'K'}[y]
    return {4: 'v', 5: 'K', 6: 'l'}.get(y, 'v' if x == 15 else 'w') if y < 7 else 'd' if x == 15 else 'l' if x == 0 else 'm'


def hall_floor(x, y):
    """long planks: the line of each runs from left to right, one end in the tile"""
    v = y % 8
    return 'f' if v == 7 or x == 11 and y > 8 else 'b' if v == 3 and 2 < x < 9 or v == 5 and y < 8 and x > 9 else 'a'


def books(c, x0, x1, y, seed, h=9):
    """a row of books standing on a board at y; the letters of FIT, r a blue, u a green"""
    x, k = x0, seed
    tones = (('R', 'd'), ('u', 'D'), ('l', 'm'), ('r', 'G'), ('w', 'v'), ('R', 'd'), ('Y', 'm'), ('r', 'G'))
    while x <= x1:
        w = (2, 3, 2, 2, 3, 2)[k % 6]
        a, b = tones[(k * 3 + k // 5) % 8]
        top = y - h + (0, 1, 0, 2, 1, 0, 1)[k % 7]
        for u in range(x, min(x + w, x1 + 1)):
            c.v_line(u, top, y - 1, b if u == x + w - 1 else a)
        if w > 2 and x + 1 <= x1:
            c.dot(x, top + 2, 'y').dot(x + 1, top + 2, 'y')
        x, k = x + w, k + 1


def tall_shelf(w=4, ladder=True, h=5):
    """a wall of books that stands in the room, w wide and h tiles high, a ladder on it; the upper rows are drawn over"""
    c, e, f = Canvas(w * 16, h * 16, FIT), w * 16 - 1, h * 16 - 1
    c.box(0, 2, e, f, 'K', 'D')
    n = h                                      # as many boards as rows
    for k in range(n):
        y = 15 + k * 16 - 1
        if y > f - 3:
            y = f - 3
        for a in range(0, w * 16, 32):
            books(c, a + 4, min(a + 31 if a + 32 < w * 16 else a + 28, e - 4), y, k * 4 + 1, 9)
        c.h_line(1, e - 1, y, 'l').h_line(1, e - 1, y + 1, 'd').h_line(1, e - 1, y + 2, 'K')
    c.box(0, 0, e, 4, 'K', 'l').h_line(1, e - 1, 1, 'w').h_line(1, e - 1, 3, 'm')
    for x in (0, e - 3):
        c.box(x, 4, x + 3, f, 'K', 'm').v_line(x + 1, 5, f - 1, 'l')
    c.rect(1, f - 1, e - 1, f - 1, 'd')
    if ladder:
        lad(c, 25, 5, f)
    return c


def lad(c, x, y0, y1, hook=True):
    """a ladder on wheels, 14 wide"""
    for u in (x, x + 11):
        c.box(u, y0 - 1, u + 2, y1, 'K', 'y').v_line(u + 1, y0, y1 - 1, 'y')
    for y in range(y0 + 4, y1 - 2, 8):
        c.rect(x + 3, y, x + 10, y + 2, 'K').h_line(x + 2, x + 11, y + 1, 'Y')
    return c


def wall_shelf(w=4):
    """books against the wall, w wide and three high; FIT"""
    return tall_shelf(w, True, 3)


def old_book():
    """one old book, open, under glass on a stand of its own, five wide and four high; FIT"""
    c, m = Canvas(80, 64, FIT), 39.5
    block(c, 8, 38, 71, 62, 45, 'l', 'm', 'd', edge='w')
    c.box(14, 49, 65, 58, 'D', 'd').box(31, 50, 48, 57, 'K', 'Y').h_line(32, 47, 51, 'y').h_line(34, 45, 54, 'd')
    c.box(12, 3, 67, 42, 'K', 'g').rect(13, 4, 66, 41, 'w').h_line(13, 66, 4, 'Y').h_line(13, 66, 5, 'Y')
    # the cushion and the book on it
    c.fill(ellipse(m, 36, 25, 6), 'K').fill(ellipse(m, 35.6, 24, 5), 'R').fill(ellipse(m, 33.6, 21, 3), 'r')
    for a in (-1, 1):
        page = lambda x, y, k=0: 1 + k <= a * (x - m) <= 21 - k and 12 + k - 2.4 * math.sin((a * (x - m)) / 21 * math.pi) <= y <= 32 - k - 2.4 * math.sin((a * (x - m)) / 21 * math.pi)
        c.fill(lambda x, y: page(x, y - 2, -1), 'K').fill(lambda x, y: page(x, y - 2), 'd').fill(lambda x, y: page(x, y, -1), 'K').fill(page, '*')
        c.fill(lambda x, y: page(x, y) and a * (x - m) < 4, 'v')
    for k, y in enumerate((14, 17, 20, 23, 26)):
        c.h_line(44, 57 - k % 2 * 3, y - 1, 'G')
        if k > 2:
            c.h_line(22, 34, y - 1, 'G')
    disc(c, 28, 16, 5, 4, 'Y', 'd').rect(27, 14, 29, 18, 'y')
    c.v_line(39, 11, 32, 'm').v_line(40, 11, 32, 'K').rect(38, 32, 40, 39, 'K').rect(39, 32, 39, 38, 'y')
    for k in range(10):
        c.dot(20 - k // 2, 8 + k, '*').dot(21 - k // 2, 8 + k, '*').dot(64 - k // 2, 24 + k, '*')
    return c.box(10, 1, 69, 5, 'K', 'Y').h_line(11, 68, 2, 'y')


def drum():
    """the great drum on its stand, five wide and five high; FIT"""
    c, m = Canvas(80, 80, FIT), 39.5
    # the stand
    for a in (-1, 1):
        c.fill(lambda x, y: 34 <= y <= 78 and abs(x - (m + a * (20 + (y - 34) * .30))) <= 3.6, 'K').fill(lambda x, y: 35 <= y <= 77 and abs(x - (m + a * (20 + (y - 34) * .30))) <= 2.6, 'R')
        c.fill(lambda x, y: 35 <= y <= 77 and abs(x - (m + a * (20 + (y - 34) * .30) - 1.6)) <= .8, 'r')
    c.box(8, 72, 71, 78, 'K', 'R').h_line(9, 70, 73, 'r').box(17, 60, 62, 65, 'K', 'R').h_line(18, 61, 61, 'r')
    # the drum
    c.fill(ellipse(m, 33, 32.5, 32), 'K').fill(ellipse(m, 33, 31.5, 31), 'd').fill(ellipse(m - 1, 32, 30, 29.5), 'm')
    c.fill(ellipse(m, 33, 28, 27.5), 'K').fill(ellipse(m, 33, 27, 26.5), 'v').fill(ellipse(m - 1, 32, 25.4, 25), 'w').fill(ellipse(m - 2, 31, 22, 21), '*')
    for k in range(24):
        a = k * math.pi / 12
        x, y = round(m + 29.6 * math.cos(a)), round(33 + 29 * math.sin(a))
        c.dot(x, y, 'y').dot(x + 1, y, 'Y')
    # three commas in a ring
    for k in range(3):
        a = k * 2 * math.pi / 3 - .5
        for u in range(16):
            b, r = a + u * .1, 4.6 - u * .25
            c.fill(ellipse(m + (10 + u * .25) * math.cos(b), 32.5 + (10 + u * .25) * math.sin(b), r, r), 'R')
    for x, y, d in ((2, 55, 1), (66, 55, -1)):  # the sticks
        for k in range(13):
            c.rect(x + k, y + (k if d > 0 else 12 - k) // 1 + 4, x + k, y + (k if d > 0 else 12 - k) + 6, 'l').dot(x + k, y + (k if d > 0 else 12 - k) + 7, 'K').dot(x + k, y + (k if d > 0 else 12 - k) + 3, 'K')
    return c


def stall():
    """a stall behind a curtain drawn half aside, six wide and three high; FIT"""
    c, e = Canvas(96, 48, FIT), 95
    c.rect(4, 6, 91, 34, 'D')
    for k, x in enumerate((8, 21, 34, 47, 60)):   # what hangs in the dark behind it
        c.v_line(x + 4, 8, 12, 'K')
        (c.box(x, 12, x + 8, 22, 'K', 'Y').rect(x + 2, 14, x + 6, 16, 'y'), c.box(x + 1, 13, x + 7, 21, 'K', 'G').rect(x + 2, 14, x + 4, 17, 'g'), disc(c, x + 4, 17, 4, 5, 'r').dot(x + 2, 15, '*'))[0 if k % 3 == 0 else 1]
    block(c, 2, 28, 93, 46, 35, 'l', 'm', 'd', edge='w')
    c.rect(2, 36, 93, 38, 'R')
    for x in range(4, 92, 8):
        c.rect(x, 39, x + 4, 41, 'R').h_line(x + 1, x + 3, 42, 'R')
    for x, a, b in ((8, 'g', 'G'), (24, 'Y', 'd'), (41, 'r', 'u'), (56, '*', 'v')):
        c.box(x, 23, x + 9, 32, 'K', a).v_line(x + 8, 24, 31, b).rect(x + 2, 21, x + 7, 23, 'K').h_line(x + 3, x + 6, 22, a)
    # the curtain and its rail
    def cloth(x, y):
        u = x % 8
        return 'u' if u in (0, 7) else 'r' if u in (2, 3) else 'R'
    c.fill(lambda x, y: 5 <= y <= 42 and (66 + max(0, 24 - y) * -.0 <= x <= 94) and y < 40 + (x % 8 in (2, 3, 4, 5)) * 2, 'K')
    c.fill(lambda x, y: 5 <= y <= 40 and 67 <= x <= 93, cloth).fill(lambda x, y: 5 <= y <= 36 and 0 <= x <= 8 - abs(y - 24) // 6, 'K').fill(lambda x, y: 5 <= y <= 35 and 1 <= x <= 7 - abs(y - 24) // 6, cloth)
    c.rect(66, 22, 94, 24, 'Y').h_line(66, 94, 25, 'K').h_line(66, 94, 21, 'K')
    return c.box(0, 1, e, 5, 'K', 'Y').h_line(1, e - 1, 2, 'y')


def desk():
    """the desk where books are lent, five wide and two high: books, a bell, a stamp; FIT"""
    c = Canvas(80, 32, FIT)
    c.box(0, 9, 79, 31, 'K', 'm').rect(1, 10, 78, 16, 'l').h_line(1, 78, 10, 'w').h_line(1, 78, 17, 'K')
    for x in range(3, 76, 15):
        c.box(x, 20, x + 12, 28, 'D', 'd')
    for y, a, b in ((9, 'R', 'u'), (6, 'G', 'K'), (3, 'Y', 'm')):
        c.box(6 + y % 2, y, 23 + y % 2, y + 4, 'K', a).h_line(8, 21, y + 3, '*')
    c.fill(lambda x, y: ellipse(40, 13, 5, 6)(x, y) and y < 13, 'K').fill(lambda x, y: ellipse(40, 13, 4, 5)(x, y) and y < 12, 'y').h_line(34, 46, 13, 'K').dot(40, 6, 'K')
    return c.box(54, 10, 71, 15, 'K', '*').v_line(62, 11, 14, 'v').h_line(56, 60, 12, 'G').h_line(64, 69, 12, 'G').h_line(64, 68, 14, 'G')


def reading_table():
    """a long table with a green lamp and open books, four wide and three high, two stools before it; FIT"""
    c = Canvas(64, 48, FIT)
    block(c, 0, 8, 63, 34, 27, 'l', 'm', 'd', edge='w')
    for x in (3, 56):
        c.box(x, 34, x + 4, 40, 'K', 'd')
    for x, y in ((5, 13), (42, 15)):
        c.box(x, y, x + 16, y + 9, 'K', '*').v_line(x + 8, y + 1, y + 8, 'v')
        for k in (3, 5, 7):
            c.h_line(x + 2, x + 6, y + k - 1, 'G').h_line(x + 10, x + 14, y + k - 1, 'G')
    c.box(26, 18, 37, 21, 'K', 'Y').rect(30, 9, 33, 18, 'K').rect(31, 9, 32, 18, 'y').fill(lambda x, y: 0 <= y <= 9 and abs(x - 31.5) <= 6 + y * .5, 'K').fill(lambda x, y: 1 <= y <= 8 and abs(x - 31.5) <= 5 + y * .5, 'R').fill(lambda x, y: 1 <= y <= 8 and abs(x - 29.5) <= 1.5 + y * .2, 'r')
    for x in (13, 47):
        c.fill(ellipse(x, 38, 7, 4), 'K').fill(ellipse(x, 37.4, 6, 3), 'R').h_line(x - 3, x + 1, 36, 'r').rect(x - 5, 41, x - 4, 46, 'K').rect(x + 4, 41, x + 5, 46, 'K')
    return c


def lantern():
    """a paper lantern with two red bands, one wide and two high; FIT"""
    c = Canvas(16, 32, FIT)
    c.v_line(7, 0, 5, 'K').v_line(8, 0, 5, 'K').box(4, 5, 11, 8, 'K', 'D').fill(ellipse(7.5, 16, 7, 9), 'K').fill(ellipse(7.5, 16, 6, 8), 'w').fill(ellipse(6, 15, 3, 6), '*')
    for y in (11, 21):
        c.fill(lambda x, v: ellipse(7.5, 16, 6, 8)(x, v) and v in (y, y + 1), 'R')
    return c.box(4, 24, 11, 27, 'K', 'D').v_line(7, 28, 31, 'R').v_line(8, 28, 31, 'r')


def make(general):
    del general
    from in_rooms_sea import scroll
    r = i.Rooms('gTileset_AlolaEasternRooms', {**LOOKS, 'fit': i.WOOD['fit'], 'sea': i.WOOD['sea']})
    r.look('hall', 'hall', 'W', '.', hall_top, hall_low, hall_floor, names=('plaster and red posts', 'polished planks'))
    r.rug('r', 'red carpet', 'mat', 'fit', FIT, t.rim('R', 'Y', 'r', 'R'), {'r': 'R'})
    r.mat('fit', 'hall'), r.stairs('fit', ['hall']), r.stairs('fit', ['hall'], 'stairs down', False)
    r.drawn('tall shelf with its ladder', tall_shelf(), 'books', ('open',) * 5, ['hall'], solid=[[0] * 4] * 3 + [[1] * 4] * 2, over=(0, 1, 2))
    r.drawn('shelf on the wall with its ladder', wall_shelf(), 'books', AGAINST, ['hall'])
    r.drawn('old book under glass', old_book(), 'fit', ('open',) * 4, ['hall', 'mat'], solid=[[0] * 5] * 2 + [[1] * 5] * 2, over=(0, 1))
    r.drawn('desk with books', desk(), 'fit', ('floor', 'open'), ['hall'], behaviour={(x, 1): COUNTER for x in range(5)}, over=(0,), solid=[[0] * 5, [1] * 5])
    r.drawn('table for reading', reading_table(), 'fit', FREE3, ['hall'], solid=[[1] * 4, [1] * 4, [0] * 4])
    r.drawn('drum', drum(), 'fit', ('open',) * 5, ['hall', 'mat'], solid=[[0] * 5] * 3 + [[1] * 5] * 2, over=(0, 1, 2))
    r.drawn('stall behind a curtain', stall(), 'fit', AGAINST, ['hall'], behaviour={(x, 2): COUNTER for x in range(6)})
    r.drawn('cushion', i.floor_cushion(), 'fit', ('open',), ['hall'], solid=[[0]], shade=False)
    r.drawn('scroll', scroll(), 'sea', WALL, ['hall']), r.drawn('paper lantern', lantern(), 'fit', WALL, ['hall'])
    r.plants(['hall'])
    return r.s, ('One look: W . the hall (red beams, plaster, polished planks); r red carpet ("... on mat" where a thing stands on it: the old book, the drum). "tall shelf with its ladder" 4x5 stands free: '
                 'its upper three rows are walked behind, so leave the row over it open. "shelf on the wall with its ladder" 4x3 hangs from row 0. "old book under glass" 5x4: on the carpet use "old book under glass on mat". '
                 '"drum" 5x5, upper three rows over; put it at row 2 or lower. "desk with books" 5x2 and "stall behind a curtain" 6x3 (from row 0): the desk is a counter, the clerk stands behind it. '
                 '"table for reading" 4x3: the stools in its last row are walked on. "stairs up", "stairs down" 3x2 and "mat" 2x1 need a name. "scroll", "paper lantern" 1x2 on the wall, "cushion" is walked on.')
