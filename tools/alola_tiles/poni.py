"""AlolaPoni: purple rock: the coast (the Breaker Coast and the Wilds have a set of their own), the grove, the plains, the Gauntlet and the tree at its end, the Lakes of Ula'ula."""
from alola import general as hoenn, sea_rock, shown
from build import Layer
from canvas import Canvas
from grounds import HOUSE
from land import bridges, land, PURPLE, ruins
from wilds import banner, battle_tree, dust, leaning_tree, standing, trunk_bridge

# General's leaves with the grass ripe: four golds for its greens, the lawn round it as it is
GOLD = 'fce890 e0b84c a87830 6c4818'.split()


def golden(s):
    """the letter g: Hoenn's long grass, its own pieces, ripe"""
    s.letters['g'] = {**hoenn()['letters'][';'], 'name': 'long golden grass, higher than the knee', 'fill': [shown(s, i, {2: 'gold'}) for i in hoenn()['letters'][';']['fill']]}



def planks():
    """wooden steps two wide and one high, a beam on each side"""
    c = Canvas(32, 16, HOUSE)
    for y in range(0, 16, 4):
        c.h_line(0, 31, y, 'w').h_line(0, 31, y + 1, 'W').h_line(0, 31, y + 2, 'v').h_line(0, 31, y + 3, 'K')
    for x in (0, 29):
        c.rect(x, 0, x + 2, 15, 'K').v_line(x + 1, 0, 15, 'W')
    return c


def make(general):
    s = land('Poni', general, PURPLE, {'gold': GOLD + [c.lstrip('#') for c in general[2]][5:]}, flowers='z', boards=False)
    s.things.pop('palm')                                            # no map here wants them, and the set is full
    del s.letters['/']
    golden(s)
    ruins(s, gate=False, wall=False)                                # the old gate and the low walls stand in AlolaShrine
    s.thing('battle tree', [Layer(battle_tree(), 'g2')], 7, door=(4, 10))
    s.thing('banner', [Layer(banner(), 'g2')], 2, on=True)
    s.thing('standing stone', [Layer(standing(14, 28, 1), 'rock')], 1, grounds=('lawn', 'stones'))
    walk = ((0, 0), (0, 1))
    s.thing('trunk bridge', [Layer(trunk_bridge(), 'g2')], 0, open_=walk, grounds=('sea',))
    s.thing('trunk bridge west end', [Layer(trunk_bridge('root'), 'g2')], 0, open_=walk)
    s.thing('trunk bridge east end', [Layer(trunk_bridge('broken'), 'g2')], 0, open_=walk)
    s.thing('leaning tree', [Layer(leaning_tree(), 'g2')], 0, open_=tuple((x, y) for x in (0, 1) for y in (0, 1, 2)), on=True,
            note='climbed: its middle row on two tiles S of a face one row high, its top on the ledge, its roots below')
    s.thing('steps of planks', [Layer(planks(), 'hut')], 0, open_=((0, 0), (1, 0)), on=True)
    s.things['steps of planks']['on'] = 'S'
    s.thing('dust cloud', [Layer(dust(), 'sand')], 0, open_=((0, 0), (1, 0)), on=True, note='driven by the wind over bare sand or earth, walked through')
    bridges(s)
    s.skip = ('woods', 'lip')                                       # the set is full: quiet tops of the rock rather than these
    sea_rock(s)
    return s, NOTE


NOTE = ('Country of purple rock. Letters: C purple rock, S d as everywhere, k old paving of great stones, g long golden grass, z purple flowers (tall grass), x wooden fence, T island trees, s b ~ w. '
        'Trunk bridge: a west end with its roots on the lawn, the deck over water as often as wanted, a broken east end; it leads over a brook that runs north to south. The battle tree has its door in the fifth column. '
        'A leaning tree 2x3 is the way up a ledge: S under its middle row.')
