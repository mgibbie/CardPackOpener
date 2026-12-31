"""What the halls of the gym missions share: the stands and the leader's colours of galar_stadium.py round a floor of their own, and the
pieces of a course: a terrace with a ramp, a table of points, a gate of light. mission(name, town, palettes) begins a set."""
from build import Layer
from galar_inside import hall, oval
from galar_stadium import CROWD, FLAG, HALL, TOWNS, banner, emblem, stand_letters, stand_things
from grounds import fence


def mission(name, town, palettes):
    """the empty set with the stands in the town's colours: (set, the town's sign). `palettes`: at most seven more"""
    kind, _, lead, second, _, _ = TOWNS[town]
    lead, second = lead.split(), second.split()
    own = 'a %s m %s d %s D %s o %s p %s P %s' % (*lead, *second)
    s = hall('Mission' + name, {'hall': HALL, 'flag': FLAG.format(own), 'crowd': CROWD.format(lead[1], lead[2], second[1], second[2]), **palettes})
    stand_letters(s)
    return s, kind


def ground(s, look, i, shaded=None):
    """names a tile that other things stand on"""
    s.under[look, 'open'] = s.words(i)
    s.under[look, 'floor'] = s.words(shaded or i)
    s.grounds[look] = s.words(i)
    return i


def by_neighbours(s, bank, draw, name, look, **rule):
    """walls and fences on a floor of this set, see grounds.fence"""
    return fence(s, bank, draw, name, look, **rule)


def recoloured(c, letters, swap):
    """a drawing of galar_things in other letters of the same palette order: swap 'tT' means t becomes T"""
    from canvas import Canvas
    d = Canvas(c.w, c.h, letters)
    turn = {letters[p[0]]: letters[p[1]] for p in swap.split()}
    for y in range(c.h):
        for x in range(c.w):
            d.px[y, x] = turn.get(int(c.px[y, x]), int(c.px[y, x]))
    return d


def hanging_banner(s, kind):
    """the town's cloth from the edge of the stand, over the crowd: two wide and three high"""
    s.under['A', 'foot'] = s.words(s.letters['W']['blob'][0])        # its fringe hangs over the wall under the stand
    s.put('hanging banner', banner(s, kind), ['A'], rows=['open', 'open', 'foot'], shadow=False)
    s.put('hanging banner in the second colour', banner(s, kind, True), ['A'], rows=['open', 'open', 'foot'], shadow=False)
