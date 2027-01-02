import hisui_inside as old
import paldea_inside as inside

BLUE = 'K 242c48 p f0f8fc P e0ecf8 q b0c4dc D 4c90dc d 2c60b0 e 1c3c78 F dce8f4 f c8d8ec l a0b4d0 m 3c78d0 M 285498 n 18346c h a8d4f8 y f4c850'


def window():
    """a round window on the deep sea: fish, a ray of light, 2 x 2, on the wall"""
    c = old.sheet(2, 2, 'cloth')
    old.ellipse(c, 15.5, 14, 14, 13, 'K'), old.ellipse(c, 15.5, 14, 13, 12, 'V'), old.ellipse(c, 15.5, 14, 11, 10, 'B'), old.ellipse(c, 13, 11, 7, 5, 'b')
    for x, y, k in ((9, 17, 's'), (19, 10, '*'), (20, 19, 'r')):
        old.ellipse(c, x, y, 3, 1.8, k), c.rect(x + 3, y - 1, x + 4, y + 1, k), c.dot(x - 2, y, 'K')
    return c


def make(general):
    s = inside.room('Blueberry', BLUE, 'slabs', 'steel')
    R = inside.R
    s.put('round window to the sea', window(), R, 2)
    s.put('gold BALL in the floor', inside.emblem(), R + [inside.CARPET], 0, solid=[[0] * 4] * 4)
    inside.put_all(s, ['bookcase with things', 'counter', 'sofa', 'plant', 'desk with papers', 'console', 'bed', 'kitchen', 'round table', 'chair', 'dead screen', 'shelves of boxes'] if False else ['bookcase with things', 'counter', 'sofa', 'plant', 'desk with papers', 'console', 'bed', 'kitchen', 'round table', 'chair', 'dead screen'])
    inside.more(s, ['door', 'computer', 'green board', 'school desk', 'long desk', 'shelves of boxes'])
    return inside.end(s), 'the school under the sea: white walls with a blue band, round windows, fish going by'
