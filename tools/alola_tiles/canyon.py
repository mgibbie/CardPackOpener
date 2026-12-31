"""AlolaCanyon: orange rock: Vast Poni Canyon, the Ruins of Hope's old city, the outside of the great altar's hill."""
from build import Layer
from cattle import bale, BARN, barn, water_trough
from huts import boards, hut, PLANK
from land import bridges, land, ORANGE, ruins
from plants import leafy
from wilds import cairn, giant_tree, old_lantern, standing


def make(general):
    s = land('Canyon', general, ORANGE, {'plank': PLANK, 'barn': BARN}, flowers='', boards=False, surf=False)
    ruins(s, gate=False)                                            # the old gate stands in AlolaShrine
    s.thing('giant tree', [Layer(giant_tree(), 'g2')], 0, on=True, note='the one tree of the canyon, on a hump nobody climbs: solid from root to crown')
    s.thing('stone lantern', [Layer(old_lantern(), 'rock')], 1, grounds=('lawn', 'stones'), on=True)
    s.thing('cairn', [Layer(cairn(), 'rock')], 1, grounds=('lawn', 'stones', 'sand'))
    s.thing('standing stone', [Layer(standing(14, 28, 3), 'rock')], 1, grounds=('lawn', 'stones'))
    s.thing('banana plant', [Layer(leafy(), 'g2')], 1, on=True)
    bridges(s)
    s.thing('farmhouse', [Layer(hut(5, 32, (8, 56), look=boards), 'plank')], 1, door=(2, 4))
    s.thing('stable', [Layer(barn(), 'barn')], 2)
    s.thing('hay bale', [Layer(bale(), 'barn')], 0, on=True)
    s.thing('water trough', [Layer(water_trough(), 'barn')], 0, on=True)
    return s, NOTE


NOTE = ('Country of orange rock and its mud-brick ruins. Letters: C orange rock, S / d as everywhere (d is the golden earth), k old paving of great stones, M low ruined wall of brick, x wooden fence, T island trees, s b ~ w. '
        'Rope bridges hang over water only.')
