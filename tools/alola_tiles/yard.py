"""AlolaYard: the edge of a town: the Trainers' School with its battle court, a building plot."""
from alola import coast, doors, SAND, SEA
from build import Layer, Set
from grounds import fence
from isle import plants, village
from school import barrier, bike_shed, cone, court, digger, heap, incinerator, pipes, red_gate, scaffold, school, SLATE, WORKS
from street import hedge


def make(general):
    s = Set('gTileset_AlolaYard', {'sea': SEA, 'sand': SAND, 'slate': SLATE, 'works': WORKS}, general)
    coast(s, surf=False)
    village(s, 'works')
    a = s.letters
    a['H'] = fence(s, 'g2', hedge, 'clipped hedge')
    a['X'] = fence(s, 'works', barrier, 'striped barrier')
    doors(s, 'school', [Layer(school(), 'slate')], [(4, 6), (5, 6)], over=2)
    s.thing('battle court', [Layer(court(), 'works')], 0, open_=[(x, y) for x in range(8) for y in range(6)])
    s.thing('red gate', [Layer(red_gate(), 'slate')], 2, open_=((1, 2), (2, 2)), grounds=('lawn', 'road'))
    s.thing('incinerator', [Layer(incinerator(), 'slate')], 1)
    s.thing('bicycle rack', [Layer(bike_shed(), 'slate')], 1)
    s.thing('scaffold', [Layer(scaffold(), 'works')], 1, grounds=('earth',))
    s.thing('digger', [Layer(digger(), 'works')], 1, grounds=('earth',))
    s.thing('traffic cone', [Layer(cone(), 'works')], 0, grounds=('lawn', 'earth', 'road'), on=True)
    s.thing('stack of pipes', [Layer(pipes(), 'works')], 1, grounds=('earth',))
    s.thing('heap of sand', [Layer(heap(), 'works')], 0, grounds=('earth',))
    plants(s, ('lawn',), False)
    return s, NOTE


NOTE = ("The edge of a town. Letters: s sandy road, e earth of a building plot (joins s), H clipped hedge, h hibiscus hedge, X striped barrier, x fence, = white rail, T island trees, b ~ w C. "
        "The school has a double door (4,6) and (5,6): each needs a warp. The battle court is a painted floor, all of it walked on. The red gate is walked through in its two middle cells.")
