"""KalosKitchen: the lower half of the Lost Hotel, a kitchen full of rubbish that moves and the cellar of bare concrete behind it.
The upper half is ruin.py. Drawn for the first set 'Building' (see halls.py)."""
import ruin_things as t
from halls import WAY, Hall, doorway, flight

KITCHEN = 'K 394152  * ffffff  a dee6d5  b c5d5c5  c 94ac9c  d 6a8b83  f c5bda4  g a49c83  h 7b7b6a  s d5dee6  t a4b4bd  u 738394  y ffd55a  r d56252  k 29293a'
CELLAR = 'K 393941  a c5bdac  b aca494  c 8b8373  d 6a625a  f b4b4ac  g 94948b  h 7b7b7b  i 5a5a62  r cd835a  R 945241  n 9cb4bd  N 628394  y ffde73  * f6f6e6'
SPRAY = 'K 31294a  * e7e4e6  p e791b6  P c86892  c 88d2d9  C 5897bc  y e7da7a  o e79d5d  n 93cd7a  N 5e9d6f  v b191d4  V 8268aa  g b1a9b6  G 82798c  k 18182a'
OLD = 'K 413141  * ffffff  w e6d5bd  l c58b5a  m 945a41  d 62394a  y ffe683  Y d5a441  o 9c6a31  r cd5a5a  R 8b3952  b 6a94c5  B 415a8b  n 73a47b  s bdb4c5'
TRASH = 'K 292941  k 41415a  u 5a5a7b  t 7b7b9c  s bdbdd5  * ffffff  n 6abd6a  N 418b52  D 295a4a  r d55a52  y ffe16a  l d59c62  m 9c624a  c 8bc5de  g 948b9c'


def wall_tiles(x, y):
    u, v = x % 8, y % 8
    return 'c' if u == 7 or v == 7 else '*' if u == 0 and v < 3 or v == 0 and u < 3 else 'a' if (x // 8 + y // 8) % 2 else 'b'


def tiles_top(x, y):
    return 's' if y < 2 else 'u' if y == 2 else 'K' if y == 3 else 'c' if y < 6 else wall_tiles(x, y)


def tiles_low(x, y):
    return wall_tiles(x, y) if y < 8 else 'K' if y == 15 else 'd' if y in (8, 13, 14) or x == 15 else 'b' if y == 9 else 'c'


def lino(x, y):
    """big worn tiles"""
    return 'g' if x == 15 or y == 15 or (x, y) in ((3, 4), (4, 4), (11, 10), (10, 11), (6, 12), (12, 3)) else 'f'


def concrete(x, y):
    return 'c' if x == 15 or x in (4, 11) and y % 16 in (5, 12) else 'a' if x == 0 else 'b'


def concrete_top(x, y):
    return 'a' if y < 2 else 'b' if y == 2 else 'K' if y == 3 else 'd' if y < 6 else concrete(x, y)


def concrete_low(x, y):
    return 'K' if y == 15 else 'd' if y > 12 else concrete(x, y) if y < 8 else 'c' if y == 8 or x == 15 else 'a' if y == 9 else 'c'


def cement(x, y):
    """poured floor, a few pits, half a joint"""
    pit = (x, y) in ((4, 5), (5, 5), (11, 10))
    return 'g' if pit or x == 15 and (y > 13 or y < 1) or y == 15 and (x > 13 or x < 1) else 'f'


NOTES = """The kitchen and the cellar of the Lost Hotel; ballroom and bedrooms are KalosRuin. Walls are TWO rows high.
Q dirty white tiles, q worn kitchen floor; C concrete, c concrete floor. J a concrete wall seen from above, 1 wide, from the first row of the back wall down; j its end, two rows.
Bare name = kitchen, 'on cellar' = concrete; what only the cellar has (stairs up, pipes, wall lamp, drums, mattress, stones, grit, beam, puddle, hole) has the bare name there.
y 0: stairs up 3x2 (the way out), empty doorway 3x2, hole in the wall 2x2, painted wall, grin 4x2, painted wall, bolt 2x2, range 3x3, cupboards 3x2, fridge 2x3,
pipes 1x2 (straight, valve, end: from the left, 'end' last), wall lamp 1x2. y 1: sink 3x2.
heap of rubbish 6x5 is the picture of the kitchen: give it room, one row lies over the player. bin and bin that shakes 1x2 have the same shape: a script can change one for the other.
kitchen table 4x2, fallen chair 2x1, rubbish bags 2x2, drums 3x2, mattress 2x3, fallen stones 3x2, fallen beam 4x2, hole in the floor 3x2 (solid). litter 2x1, grit 1x1, puddle 2x2 are walked on.
Nothing that stands free begins in the first row of the floor, which is the dark one."""


def make(general):
    del general
    s = Hall('gTileset_KalosKitchen', {'kitchen': KITCHEN, 'cellar': CELLAR, 'spray': SPRAY, 'old': OLD, 'trash': TRASH})
    dark = {'f': 'g', 'g': 'h', 'h': 'i'}
    s.wall('kitchen', 'Q', 'dirty white tiles', 'kitchen', tiles_top, wall_tiles, tiles_low)
    s.floor('kitchen', 'q', 'worn kitchen floor', 'kitchen', lino, dark)
    s.wall('cellar', 'C', 'concrete', 'cellar', concrete_top, concrete, concrete_low)
    s.floor('cellar', 'c', 'concrete floor', 'cellar', cement, dark)
    cap = lambda x, y: 'K' if x in (0, 15) else '*' if x < 3 else 'b' if x > 12 else 'a'
    sides = lambda colour: lambda x, y: 'K' if x in (0, 15) else colour(x, y)
    s.inner_wall('J', 'j', 'concrete inner wall', 'cellar', cap, sides(lambda x, y: 'K' if y == 0 else concrete(x, y)), sides(concrete_low))

    kitchen, cellar = ['kitchen'], ['cellar']
    both = kitchen + cellar
    flat = lambda w, h: [[0] * w for _ in range(h)]
    gate = dict(wall=2, solid=[[1, 1, 1], [1, 0, 1]], door=[1, 1], way={(1, 1): WAY})
    s.put('stairs up', doorway(s.paper(3, 2, 'cellar'), 'abc', hole='K', inside=flight(True, '*abcdi', hole='K')), cellar, **gate)
    s.put('empty doorway', doorway(s.paper(3, 2, 'old'), 'lmd', hole='K'), both, **gate)
    s.put('hole in the wall', t.hole(s), both, wall=2)
    s.put('painted wall, grin', t.spray_grin(s), both, wall=2)
    s.put('painted wall, bolt', t.spray_bolt(s), both, wall=2)
    s.put('range', t.stove(s), kitchen, wall=2)
    s.put('sink', t.sink(s), kitchen, wall=1)
    s.put('cupboards', t.cupboards(s), kitchen, wall=2)
    s.put('fridge', t.fridge(s), kitchen, wall=2)
    s.put('kitchen table', t.kitchen_table(s), kitchen)
    s.put('fallen chair', t.fallen_chair(s), kitchen)
    s.put('bin', t.bin_(s), both, over=1)
    s.put('bin that shakes', t.bin_(s, True), both, over=1)
    s.put('rubbish bags', t.bags(s), both)
    s.put('heap of rubbish', t.heap(s), kitchen, over=1)
    s.put('litter', t.litter(s), both, solid=flat(2, 1))
    for part in ('straight', 'valve', 'end'):
        s.put('pipes, ' + part, t.pipes(s, part), cellar, wall=2)
    s.put('wall lamp', t.wall_lamp(s), cellar, wall=2)
    s.put('drums', t.drums(s), cellar)
    s.put('mattress', t.mattress(s), cellar)
    s.put('fallen stones', t.rubble(s), cellar)
    s.put('grit', t.grit(s), cellar, solid=[[0]])
    s.put('fallen beam', t.beam(s), cellar)
    s.put('puddle', t.puddle(s), cellar, solid=flat(2, 2))
    s.put('hole in the floor', t.pit(s, 'cellar', 'd', 'i'), cellar, shadow=False)
    return s, NOTES
