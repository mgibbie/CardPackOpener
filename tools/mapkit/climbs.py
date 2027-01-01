"""The optional word "climbs" of a plan: [[x, y, x, y], ..], the foot and the top of a face that a ride climbs, both ways.

The player stands at the foot and comes out at the top, so what lies up there counts as reached. Only the checks know of it: nothing of it
is laid into the map. A plan without the word is checked as ever.
"""


def tell(r, g, d):
    """tells the ground g of the climbs of the plan d; r is the Report that hears of wrong ones"""
    climbs = d.get('climbs') or ()
    good = 0
    for c in climbs:
        if not (isinstance(c, (list, tuple)) and len(c) == 4 and all(type(n) is int for n in c)):
            r.fail(None, None, 'a climb is written [x, y, x, y], its foot and its top, not %s' % (c,))
            continue
        ends = [tuple(c[:2]), tuple(c[2:])]
        bad = [e for e in ends if not g.inside(*e) or not g.walk[e[1], e[0]]]
        taken = [e for e in ends if e in g.hop]
        for e in bad:
            r.fail(*(e if g.inside(*e) else (None, None)), 'the climb %s ends at %d,%d, where nobody can stand' % (list(c), *e))
        for e in [] if bad else taken:
            r.fail(*e, 'two climbs or warps begin at %d,%d' % e)
        if bad or taken:
            continue
        g.hop[ends[0]], g.hop[ends[1]] = ends[1], ends[0]
        good += 1
    if good:
        g.reach = g._flood()
