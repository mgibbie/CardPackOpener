"""AlolaAetherLab: AETHER PARADISE below the white halls. Dark steel for the works quay and the corridor, white for the two laboratories: the tank
that keeps an outline, the map of the sky with holes, the goods lift. The drawings are those of aether.py.
"""
import greatkit as g
from aether import COLOURS, goods_lift, machines, rooms, striped, works


def marks(s):
    """a blue line on the floor that shows the way"""
    def line(near):
        c = s.layer(1, 1, 'steel').canvas
        near = near or 'EW'
        for way, box in (('N', (6, 0, 9, 9)), ('S', (6, 6, 9, 15)), ('W', (0, 6, 9, 9)), ('E', (6, 6, 15, 9))):
            if way in near:
                c.rect(*box, 'g')
        c.fill(lambda x, y: c.get(x, y) == 'g' and not (c.get(x, y - 1) == 'g' or y == 0) or c.get(x, y) and x < 15 and x > 0 and not c.get(x - 1, y), 'G')
        return c
    s.lines('b', 'blue line on the steel floor, walked on', 'steel', line, solid=False)


def make(general):
    s = g.Great('AetherLab', {b: COLOURS[b] for b in ('white', 'steel', 'gear', 'works')})
    s.mass('steel', 'KdcbbbcefK')
    s.wall('steel', g.panels('b', 'c', 'd', 'e', 'f', 'K', band='eGgGf', cap='Kaacf'), name='wall of dark steel with a strip of light, 3 rows')
    s.wall('white', g.panels('a', 'b', 'c', 'c', 'e', 'K', band='dGgGd', cap='Kaacd'), 'H', 'white wall with a strip of light, 3 rows')
    s.floor('steel', g.plates('b', 'c', 'd'), {'c': 'd', 'd': 'e', 'b': 'c'}, name='steel plates', joins='y')
    s.floor('white', g.plates('a', 'b', 'c'), {'b': 'c', 'c': 'd', 'a': 'b'}, 'w', 'white plates', key='white')
    s.without = 'crate', 'stairs down'
    s.look(''), s.look('white', 'H', 'white')
    s.area('y', 'steel floor with a yellow and black edge, 2 wide or more', 'works', striped)
    goods_lift(s), works(s, ['']), machines(s, ['']), rooms(s, [''], False), marks(s)
    return s, ('Below AETHER PARADISE. M the wall from above, W the dark steel wall over . steel plates, H the white wall over w white plates (3 rows each), y a marked steel floor. '
               'b a blue line on the steel floor that leads from the way in to a door (one wide, bends by itself, walked on). '
               'Every stamp goes into the dark rooms and the white ones. The way out is `mat`.')
