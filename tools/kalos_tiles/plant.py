"""KalosWorks: the ball factory, the power plant, and the village of huts in the far wood."""
import gamedata
import sheets
from build import FIRST, Layer, SAND, Set
from city_houses import gate_house
from grounds import fence, gravel, gravel_colours, rock_boulder
from street import FLOWER_COLOURS
from town import flowers, GLASS, INK, props
from works import ball_tank, bent_tree, crates, factory, green_bin, hut, panel, pipe, pipe_bridge, tyre, works_fence, works_gate

GREEN = ('%s a4deb4 5abd83 398b62 29624a f6f6f2 e2e6e6 c5cdd2 8b9ca4 %s ffcd52 b43941 ffffff ee5a52' % (INK, GLASS)).split()
SUN = ('%s ffde9c eeb45a c5834a 8b5a41 fff6e6 f2e6d2 d5c5b4 9c8b83 %s ffe65a 9c4a39 ffffff e67b4a' % (INK, '94c5f6 3962b4')).split()
SCRAP = ('%s b4c5bd 8b9c9c 6a7b83 525a6a dec59c c5a47b 9c7b5a 6a524a %s cd8b52 8b5a41 fff6de 738bc5' % (INK, GLASS)).split()

RED_SAND = dict(zip((11, 12, 13, 14, 15), 'ecc098 d99f70 c28258 a5663f d99f70'.split()))      # for the four yellows of General's sand, and its lawn


def red_sand(s):
    """the colour "badland": General's sand in red, with the rock and the stairs in it, and every thing "on sand" once more "on red sand"""
    metas = gamedata.read('tilesets/emerald_primary_general_metatiles.json')
    old = sheets.tables()[('emerald', 'gTileset_General')]
    turn = lambda words: [w & 0xFFF | s.banks['red'] << 12 if w >> 12 == 5 and w & 0x3FF else w for w in words]

    def red(v):
        if isinstance(v, list):
            return [red(x) for x in v]
        if isinstance(v, dict):
            return {k: red(x) for k, x in v.items()}
        if v is None:
            return None
        words, attribute = (metas['metatiles'][v], metas['attributes'][v]) if v < FIRST else (s.meta[v - FIRST], s.attr[v - FIRST])
        new = turn(words)
        return v if new == list(words) else s.metatile(new[:4], new[4:], attribute)

    def stairs(i):
        words = [w & 0xFFF | s.banks['red'] << 12 if w >> 12 == 3 and w & 0x3FF else w for w in metas['metatiles'][i]]
        return s.metatile(words[:4], words[4:], metas['attributes'][i])

    def own(ids):
        """the same metatiles under numbers of this set: beside General's numbers the laying tool would look for a neighbour the real
        maps know, and take a red one in the middle of the rock"""
        if isinstance(ids, dict):
            return {k: own([v])[0] for k, v in ids.items()}
        return [s.metatile(metas['metatiles'][i][:4], metas['metatiles'][i][4:], metas['attributes'][i]) for i in ids]
    rock = old['letters']['C']['rock']
    s.table['colours'] = {'badland': {'1': {'blob': red(old['letters']['s']['blob']), 'joins': 'bCmsSI%'}, 's': {'joins': 'bCm1SI%'},
                                      'C': {'rock': red({**rock, 'inner': own(rock['inner']), 'joint': own(rock['joint']), 'tall': own(rock['tall']), 'outer': rock['against']['bs']})},
                                      'S': {'pair': [stairs(i) for i in old['letters']['S']['pair']]},
                                      'o': {'stands': {**old['letters']['o']['stands'], '1': red(old['letters']['o']['stands']['s'])}}}}
    for name, t in {**old['things'], **s.things}.items():
        if name.endswith(' on sand'):
            s.things[name[:-4] + 'red sand'] = {**t, 'ids': red(t['ids'])}
    s.grounds['red sand'] = turn(SAND)


def make(general):
    s = Set('gTileset_KalosWorks', {'green': GREEN, 'sun': SUN, 'scrap': SCRAP, 'flower': FLOWER_COLOURS, 'gravel': gravel_colours(general),
                                   'red': [RED_SAND.get(i, c[1:]) for i, c in enumerate(general[5])][1:]}, general)
    s.letters['='] = fence(s, 'green', works_fence, 'green iron fence')
    gravel(s)
    for c, name, light, dark in (('Y', 'yellow', 'y', 'Y'), ('V', 'lilac', 'u', 'U')):
        flowers(s, c, name, light, dark)
    s.thing('kalos gate house', [Layer(gate_house(), 'green')], 1, door=(2, 3), grounds=('lawn', 'sand'))
    s.thing('ball factory', [Layer(factory(), 'green')], 2, door=(4, 7))
    s.thing('power plant', [Layer(factory('bolt'), 'sun')], 2, door=(4, 7), grounds=('lawn', 'sand'))
    s.thing('ball tank', [Layer(ball_tank(), 'green')], 1)
    s.thing('factory gate', [Layer(works_gate(), 'green')], 2, open_=((2, 2), (3, 2), (2, 3), (3, 3)), grounds=('lawn', 'road'), road=(1, 4))
    s.thing('sun panel', [Layer(panel(), 'sun')], 1, grounds=('lawn', 'sand'))
    for k, name in enumerate(('hut with a blue cloth', 'hut with a stove pipe', 'low hut')):
        s.thing(name, [Layer(hut(k), 'scrap')], 1)
    s.thing('crates', [Layer(crates(), 'scrap')], 0, on=True)
    props(s, ('lawn', 'sand'), ('street lamp', 'bench', 'town sign'))
    rock_boulder(s)
    red_sand(s)
    s.letters['I'] = fence(s, 'scrap', works_fence, 'steel fence on red sand', 'red sand')
    s.letters['%'] = fence(s, 'scrap', pipe, 'thick pipe on red sand', 'red sand')
    s.thing('pipe over a road', [Layer(pipe_bridge(), 'scrap')], 2, grounds=('red sand', 'road'))
    sand, road = (s.things.pop(n)['ids'] for n in ('pipe over a road', 'pipe over a road on road'))
    s.things['pipe over a road'] = {'ids': [[b if 0 < x < 4 else a for x, (a, b) in enumerate(zip(*rows))] for rows in zip(sand, road)],
                                    'solid': [[0] * 5, [0] * 5, [1, 0, 0, 0, 1]], 'over': [[1] * 5, [1, 0, 0, 0, 1], [0] * 5]}
    s.thing('green bin', [Layer(green_bin(), 'green')], 1)
    s.thing('tyre on a tree', [Layer(bent_tree(), 'flower'), Layer(tyre(), 'scrap')], 2)
    return s, ('Laverre\'s ball factory: hall, round tanks painted as balls, green gate (walked through in its middle two tiles; "on road" lets the gravel road (s), four wide, through) and green iron fence (=). The power '
               'plant of Route 13: the same hall in the desert\'s colours and panels for the sun, "x on sand" too. The village in the far wood: three huts patched from '
               'scrap (no doors that open), crates, yellow (Y) and lilac (V) flowers as tall grass, a green bin, a tyre that hangs on a tree. '
               'Colour "badland": the sand in red; there every thing is "x on red sand", with a steel fence (I), thick pipes (%: straight, bent, forked, a ring where one ends at a wall) and a pipe over a road three wide.')
