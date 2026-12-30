"""KalosHaunt: the Scary House, dark boards, dark panels and one chair that faces the wrong way. Drawn for the first set 'Building' (see halls.py)."""
import ruin_things as t
from halls import Hall

BOARDS = 'K 292941  a 948bac  b 7b7394  c 625a7b  d 4a4162  f b49483  g 94736a  h 735262  i 523d52  w e6cdb4  v cdac94  * f6f6ff  y ffe67b  s bdbdcd'
OLD = 'K 413141  * ffffff  w e6d5bd  l c58b5a  m 945a41  d 62394a  y ffe683  Y d5a441  o 9c6a31  r cd5a5a  R 8b3952  b 6a94c5  B 415a8b  n 73a47b  s bdb4c5'


def panelling(x, y):
    u = x % 8
    return 'd' if u == 7 else 'a' if u == 0 else 'c' if u == 6 or (x, y % 16) in ((3, 9), (3, 10), (11, 3), (12, 4)) else 'b'


def panelling_top(x, y):
    return 'a' if y < 2 else 'c' if y == 2 else 'K' if y == 3 else 'd' if y < 6 else panelling(x, y)


def panelling_low(x, y):
    return 'K' if y == 15 else panelling(x, y) if y < 8 else 'a' if y == 8 else 'c' if y < 13 else 'd'


def boards(x, y, light='f', main='g', line='h'):
    """long floorboards, a nail in every second one"""
    row, v = y // 8, y % 8
    return line if v == 7 or row and x == 12 and v == 3 else light if v == 0 and 2 < x < 13 - row * 4 else main


NOTES = """Walls are TWO rows high. W dark panels, . dark boards. The door is the mat 2x1 in the last row.
y 0: boarded window 3x2, cold hearth 3x3, stopped clock 1x3, portrait turned round 2x2, bookcase 2x3, cobweb left / right 2x2 (in the corners of the room). y 1: dead plant 1x2.
chair that looks at the wall 5x5: it brings its own pool of light; only the chair in the middle (3x3) is solid, one walks round it on the light. Keep it whole and in the middle.
thing under a sheet 2x2, fallen bookcase 4x3: never in the first row of the floor, which is the dark one."""


def make(general):
    del general
    s = Hall('gTileset_KalosHaunt', {'boards': BOARDS, 'old': OLD})
    s.wall('house', 'W', 'dark panels', 'boards', panelling_top, panelling, panelling_low)
    s.floor('house', '.', 'dark boards', 'boards', boards, {'f': 'g', 'g': 'h', 'h': 'i'})
    house = ['house']
    s.mat('old', 'K', 'o', 'r', 'y', 'house')
    s.put('chair that looks at the wall', t.lone_chair(s, boards), house, over=1, solid=[[0] * 5, [0, 1, 1, 1, 0], [0, 1, 1, 1, 0], [0, 1, 1, 1, 0], [0] * 5])
    s.put('boarded window', t.boarded_window(s), house, wall=2)
    s.put('cold hearth', t.cold_hearth(s), house, wall=2)
    s.put('stopped clock', t.stopped_clock(s), house, wall=2)
    s.put('portrait turned round', t.turned_portrait(s), house, wall=2)
    for right in (False, True):
        s.put('cobweb, ' + ('right' if right else 'left'), t.cobweb(s, right), house, wall=2)
    s.put('bookcase', t.bookcase(s), house, wall=2)
    s.put('fallen bookcase', t.fallen_bookcase(s), house)
    s.put('thing under a sheet', t.dust_sheet(s), house)
    s.put('dead plant', t.dead_plant(s), house, wall=1)
    return s, NOTES
