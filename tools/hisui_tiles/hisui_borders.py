"""Where two lands meet: the road changes its colour inside a map and not on the line between two. The neighbour's earth as a ground of its own,
in the pieces the set has already (only the colours differ), with a worn edge towards the set's own earth."""
from hisui import FIELD, GROUNDS, LAWNS, LEAF, LETTERS, MIRE, WAY, ground, meet

GROUNDS.setdefault('red earth', ('trodden earth of the red land', 'mire') + GROUNDS['earth'][2:])
LETTERS.setdefault('mire', WAY)
LETTERS.setdefault('next', LEAF)
GROUNDS.setdefault('next lawn', ('the lawn of the land next door', 'next', 'g', LAWNS[0], 'aG', 'G', 'GG', 0, ()))


def mire(way=FIELD['way']):
    """the bank `mire`: a land's own ways with the earth of the MIRELANDS in the place of its own"""
    return MIRE['way'][:4] + list(way[4:])


def red_earth(s, c='e'):
    """the letter `c`: the last rows or columns of a road that goes over into the MIRELANDS"""
    ground(s, c, 'red earth')
    return meet(s, c, 'd')


def next_lawn(s, c='z', others='', call=None):
    """the letter `c`: the last rows or columns before a border, grown with the lawn of the land next door (the bank `next`: that land's `leaf`)"""
    ground(s, c, 'next lawn', call)
    return meet(s, c, others) if others else s
