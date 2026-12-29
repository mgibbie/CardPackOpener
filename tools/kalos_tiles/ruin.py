"""KalosRuin: the Lost Hotel's upper half, a ballroom of black and white tiles that punks have painted, a hall and bedrooms that people have
left. Its kitchen and cellar are kitchen.py. Drawn for the first set 'Building' (see halls.py)."""
import ruin_things as t
from halls import WAY, Hall, column, doorway, flight
from league import rug

PAPER = 'K 41314a  a e6cdbd  b d5b4ac  c b4949c  q 9c8b83  l b48362  m 8b5a4a  d 5a394a  f ded5cd  g b4acb4  h 8b839c  i 625a7b  r bd4a5a  R 8b3152  Y d5a462'
CELLAR = 'K 393941  a c5bdac  b aca494  c 8b8373  d 6a625a  f b4b4ac  g 94948b  h 7b7b7b  i 5a5a62  r cd835a  R 945241  n 9cb4bd  N 628394  y ffde73  * f6f6e6'
SPRAY = 'K 31294a  * e7e4e6  p e791b6  P c86892  c 88d2d9  C 5897bc  y e7da7a  o e79d5d  n 93cd7a  N 5e9d6f  v b191d4  V 8268aa  g b1a9b6  G 82798c  k 18182a'
OLD = 'K 413141  * ffffff  w e6d5bd  l c58b5a  m 945a41  d 62394a  y ffe683  Y d5a441  o 9c6a31  r cd5a5a  R 8b3952  b 6a94c5  B 415a8b  n 73a47b  s bdb4c5'
TRASH = 'K 292941  k 41415a  u 5a5a7b  t 7b7b9c  s bdbdd5  * ffffff  n 6abd6a  N 418b52  D 295a4a  r d55a52  y ffe16a  l d59c62  m 9c624a  c 8bc5de  g 948b9c'


def paper(x, y):
    """old rose paper: broad stripes, a small sprig in every second one"""
    if x in (3, 4) and y % 8 in (2, 3) or x in (2, 5) and y % 8 == 2:
        return 'c'
    return 'a' if x < 8 else 'b'


def paper_top(x, y):
    return 'l' if y < 2 else 'm' if y == 2 else 'K' if y == 3 else 'c' if y < 6 else paper(x, y)


def paper_low(x, y):
    """a wooden dado of one panel to a tile"""
    if y < 4:
        return paper(x, y)
    if y in (4, 14, 15):
        return {4: 'l', 14: 'd', 15: 'K'}[y]
    if x in (0, 15) or y == 6 and 2 < x < 13 or x == 3 and 6 < y < 13:
        return 'd'
    return 'l' if y == 12 and 3 < x < 13 or x == 12 and 6 < y < 13 else 'm'


def checks(x, y):
    """black and white tiles, four to a square of the map"""
    edge = x % 8 == 7 or y % 8 == 7
    return ('h' if edge else 'g') if (x // 8 + y // 8) % 2 else 'g' if edge else 'f'


def planks(x, y):
    """the floor of the bedrooms"""
    row, v = y // 8, y % 8
    return 'q' if v == 7 or row and x == 12 and v == 3 else 'b' if v == 0 and 3 < x < 13 - row * 4 else 'c'


def torn(x, y, d, near):
    """a red carpet whose rim has gone ragged; what is missing shows the floor"""
    if d > 8:
        return 'R' if x % 8 in (3, 4) and y % 8 in (3, 4) else 'r'
    across = d == (y if not near & 1 else 99) or d == (15 - y if not near & 4 else 99)
    bite = (0, 1, 1, 3, 2, 0, 1, 2, 4, 2, 1, 0, 0, 2, 1, 1)[x if across else y]
    return checks(x, y) if d < bite else 'i' if d == bite else 'Y' if d == bite + 1 else 'R' if d > 6 and x % 8 in (3, 4) and y % 8 in (3, 4) else 'r'


NOTES = """The ballroom, the hall and the bedrooms of the Lost Hotel; its kitchen and cellar are KalosKitchen. Walls are TWO rows high.
W old rose paper over wood, . pale and grey tiles, b worn boards (bedrooms, under the same W). r torn red carpet, on . only, from 2x2.
Rooms are parted by I (seen from above, 1 wide, from the first row of the back wall down) with i, two rows, as its end; a passage is a gap of three rows or more.
Bare name = on the tiles, 'on room' = on the boards of b (and on the W above them).
y 0: stairs up 3x2 (the way out), empty doorway 3x2, boarded window 3x2, torn paper 2x2, torn paper, wide 3x2, hole in the wall 2x2, painted wall, word 5x2, painted wall, bolt 2x2,
key rack 3x2, bookcase 2x3, portrait turned round 2x2. y 1: dead plant 1x2.
painted floor 9x7 is walked on: the picture of the ballroom, leave it free. fallen chandelier 5x4, broken piano 4x3, hotel desk 5x2, broken bed 2x4, torn sofa 3x2, fallen chair 2x1,
column 1x4 (two rows over the player), broken column 1x2 and bin 1x2 (one row), rubbish bags 2x2, hole in the floor 3x2 (solid). broken tiles 1x1 and litter 2x1 are walked on.
Nothing that stands free begins in the first row of the floor, which is the dark one."""


def make(general):
    del general
    s = Hall('gTileset_KalosRuin', {'paper': PAPER, 'cellar': CELLAR, 'spray': SPRAY, 'old': OLD, 'trash': TRASH})
    dark = {'f': 'g', 'g': 'h', 'h': 'i'}
    s.wall('hotel', 'W', 'old rose paper over wood', 'paper', paper_top, paper, paper_low)
    s.floor('hotel', '.', 'black and white tiles', 'paper', checks, dark, 'r')
    s.under.update({('room', k): v for (_, k), v in list(s.under.items())})
    s.floor('room', 'b', 'worn boards', 'paper', planks, {'b': 'c', 'c': 'h', 'q': 'i', 'm': 'i'})
    cap = lambda x, y: 'K' if x in (0, 15) else 'l' if x < 3 else 'd' if x > 12 else 'm'
    sides = lambda colour: lambda x, y: 'K' if x in (0, 15) else colour(x, y)
    s.inner_wall('I', 'i', 'papered inner wall', 'paper', cap, sides(lambda x, y: 'K' if y == 0 else 'l' if y == 1 else paper(x, y)), sides(paper_low))
    rug(s, 'r', 'torn red carpet', 'paper', torn, thin=False)

    hotel, rooms = ['hotel'], ['hotel', 'room']
    flat = lambda w, h: [[0] * w for _ in range(h)]
    gate = dict(wall=2, solid=[[1, 1, 1], [1, 0, 1]], door=[1, 1], way={(1, 1): WAY})
    s.put('stairs up', doorway(s.paper(3, 2, 'cellar'), 'abc', hole='K', inside=flight(True, '*abcdi', hole='K')), hotel, **gate)
    s.put('empty doorway', doorway(s.paper(3, 2, 'paper'), 'lmd', hole='K'), rooms, **gate)
    s.put('boarded window', t.boarded_window(s), rooms, wall=2)
    s.put('torn paper', t.torn_paper(s, 2), rooms, wall=2)
    s.put('torn paper, wide', t.torn_paper(s, 3), hotel, wall=2)
    s.put('hole in the wall', t.hole(s), rooms, wall=2)
    s.put('painted wall, word', t.spray_word(s), hotel, wall=2)
    s.put('painted wall, bolt', t.spray_bolt(s), rooms, wall=2)
    s.put('key rack', t.key_rack(s), hotel, wall=2)
    s.put('painted floor', t.floor_paint(s), hotel, solid=flat(9, 7))
    s.put('fallen chandelier', t.chandelier(s), hotel)
    s.put('bookcase', t.bookcase(s), rooms, wall=2)
    s.put('broken bed', t.bed(s), rooms)
    s.put('broken piano', t.piano(s), hotel)
    s.put('torn sofa', t.torn_sofa(s), rooms)
    s.put('fallen chair', t.fallen_chair(s), rooms)
    s.put('dead plant', t.dead_plant(s), rooms, wall=1)
    s.put('hotel desk', t.desk(s), hotel)
    s.put('column', column(s.paper(1, 4, 'paper'), 'fffgh'), hotel, over=2)
    s.put('broken column', t.broken_column(s), hotel, over=1)
    s.put('broken tiles', t.cracked(s, 0), hotel, solid=[[0]])
    s.put('bin', t.bin_(s), hotel, over=1)
    s.put('rubbish bags', t.bags(s), rooms)
    s.put('litter', t.litter(s), rooms, solid=flat(2, 1))
    s.put('hole in the floor', t.pit(s, 'paper', 'd', 'i'), rooms, shadow=False)
    s.put('portrait turned round', t.turned_portrait(s), rooms, wall=2)
    return s, NOTES
