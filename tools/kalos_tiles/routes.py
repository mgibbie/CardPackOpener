"""KalosRoutes: Route 5 with its skate park and Route 22 with its track, its high waterfall and the hall before Victory Road."""
from build import Layer, Set
from city_houses import gate_house
from grounds import fence, gravel, gravel_colours, letter, paved, rock_boulder, steps, terrace
from parts import ashlar
from route_things import (CLAY, cone, fall, grind_box, grind_rail, half_pipe, hurdle, LEAGUE, league_hall, ORANGE, PAINT, paint, quarter_pipe, reeds, running_rail, SKATE_COLOURS, SKY, slide_rail, start_line)
from street import FLOWER_COLOURS
from town import BLUE, flowers, GROUND, GROUND_COLOURS, ON, pavings, props


def make(general):
    s = Set('gTileset_KalosRoutes', {'blue': BLUE, 'league': LEAGUE, 'ground': GROUND_COLOURS, 'flower': FLOWER_COLOURS, 'gravel': gravel_colours(general), 'skate': SKATE_COLOURS,
                                     'orange': ORANGE, 'sky': SKY, 'clay': CLAY}, general)
    a = s.letters
    pavings(s, 'paving')
    for c, name, bank in (('q', 'orange skating ground', 'orange'), ('r', 'blue skating ground', 'sky'), ('t', 'running track of red clay between white lines', 'clay')):
        a[c] = letter(s, name, bank, PAINT, paved(paint, '**', 'K'))
        s.know(bank, a[c]['blob'])
    gravel(s, '#')
    a['k'] = steps(s, 'ground', GROUND, 'pPQRK', 'broad peach steps')
    a['W'] = terrace(s, 'blue', ashlar)
    a['='] = fence(s, 'g0', running_rail, 'white rail')
    flowers(s, 'V', 'purple', 'U', 'V')
    flowers(s, 'Y', 'yellow', 'y', 'Y')
    streets = ('lawn', 'paving')
    s.thing('kalos gate house', [Layer(gate_house(), 'blue')], 1, door=(2, 3), grounds=streets)
    s.thing('league hall', [Layer(league_hall(), 'league')], 2, door=(3, 5), open_=[(x, 6) for x in range(1, 6)], grounds=streets)
    s.thing('half-pipe', [Layer(half_pipe(), 'skate')], 0, grounds=('sky', 'orange'))
    skate = ('paving', 'orange', 'sky')
    for name, draw in (('quarter pipe', quarter_pipe), ('grind rail', grind_rail), ('grind box', grind_box), ('cone', cone)):
        s.thing(name, [Layer(draw(), 'skate')], 0, grounds=skate, on=True)
    wall = a['W']['blob']
    ground = [s.grounds['paving'], s.meta[wall[1] - 512][:4], s.meta[wall[7] - 512][:4], s.grounds['lawn']]
    s.things['slide rail down a wall'] = {'ids': [[s.cell([Layer(slide_rail(p), 'skate')], 0, 0, g)] for p, g in zip(('top', 'wall', 'wall', 'foot'), ground)], 'solid': [[1]] * 4,
                                          'note': 'stands on # above a wall W two rows high; its foot is on the lawn'}
    s.thing('hurdle', [Layer(hurdle(), 'skate')], 0, grounds=('clay',))
    s.thing('start line', [Layer(start_line(), 'skate')], 0, open_=[(0, 0), (0, 1)], grounds=('clay',))
    sea = [0x41c6, 0x41c7, 0x41c7, 0x41c6]
    rows = [s.cell([Layer(fall(p), 'g4')], 0, 0, sea, False, b) for p, b in (('crest', 0x13), ('body', 0x13), ('foot', 0x13), ('foam', 0x15))]
    s.things['high waterfall'] = {'ids': [[rows[k]] * 4 for k in (0, 1, 1, 2, 3)], 'solid': [[0] * 4] * 5,
                                  'note': 'its crest is the last row of the upper water, three rows of wall, then foam on the pool'}
    s.thing('reeds', [Layer(reeds(), 'g2')], 0, grounds=('lawn',))
    s.things['reeds in a pond'] = {'ids': [[s.cell([Layer(reeds(), 'g2')], 0, 0, [0x111e] * 4, False, 0x10)]], 'solid': [[1]]}
    rock_boulder(s)
    props(s, streets, ('round bush', 'cone bush', 'street lamp', 'bench', 'planter pink', 'planter white', 'town sign'))
    return s, ('Routes 5 and 22: a skate park (orange q and blue r ground, half-pipe, quarter pipe, rails, box, cones), a running track of red clay (t) with a white rail (=), hurdles and a '
               'start line, a waterfall three rows high, the hall before Victory Road, the gate house of Lumiose, reeds; peach slabs (#), a pale gravel road (s), broad steps (k) in the wall '
               'of a terrace (W), purple and yellow flowers as tall grass (V Y).' + ON)
