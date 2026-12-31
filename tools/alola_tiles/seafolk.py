"""AlolaSeafolk: a village of ships and piers on the open water."""
from alola import coast, doors, SAND, SEA, sea_rock
from beach import SHIP
from bridges import pier, pier_joins
from build import Layer, Set
from huts import HUT, hut
from plants import palm
from ships import CARP, catch, EEL, net_rack, pennants, fishing_hole, rope_coil, SHELL, ship, shuttle, STEEL
from small_things import fishing_boat, rowing_boat
from wanted import steel_tail


def make(general):
    s = Set('gTileset_AlolaSeafolk', {'sea': SEA, 'sand': SAND, 'hut': HUT, 'eel': EEL, 'steel': STEEL, 'carp': CARP, 'shell': SHELL, 'ship': SHIP}, general)
    coast(s)
    s.letters['p'] = pier(s, 'hut')
    pier_joins(s)
    s.know('pier', s.letters['p']['blob'])
    for name, kind in (('eel', 'eel'), ('steel snake', 'steel'), ('whiskered fish', 'carp'), ('red, with the ball', 'shell')):
        doors(s, 'ship: ' + name, [Layer(ship(kind), kind)], [(4, 5)], over=1, grounds=('sea',))
    s.thing('fishing boat', [Layer(fishing_boat(), 'eel')], 1, grounds=('sea',))
    s.thing('rowing boat', [Layer(rowing_boat(), 'hut')], 0, grounds=('sea',))
    s.thing('nets', [Layer(net_rack(), 'eel')], 1, grounds=('pier', 'sand'))
    s.thing('rope', [Layer(rope_coil(), 'eel')], 0, grounds=('pier', 'sand'))
    s.thing('barrel and fish', [Layer(catch(), 'eel')], 0, grounds=('pier', 'sand'))
    s.thing('pennants', [Layer(pennants(), 'eel')], 1, grounds=('pier',), open_=((1, 1),))
    s.thing('palm', [Layer(palm(), 'g2')], 2, grounds=('lawn', 'sand'), on=True)
    s.thing('workshop', [Layer(hut(), 'hut')], 1, door=(2, 4), grounds=('pier', 'sand'))
    s.thing('ferry', [Layer(shuttle(), 'ship')], 1, grounds=('sea',))
    s.thing('fishing hole', [Layer(fishing_hole(), 'ship')], 0, grounds=('pier',))
    s.thing('steel tail', [Layer(steel_tail(), 'steel')], 1, grounds=('sea',))
    sea_rock(s)
    return s, NOTE


NOTE = ('A village on the water. Letters: w open sea, p piers of planks (joins the beach s and the shallows ~), b wet sand, C rock, T island trees. Every ship is nine wide and six high and lies in w with its door in the hull: '
        'a pier p runs along its foot, one row below the door. Ships: eel (a trader), steel snake (the restaurant), whiskered fish (the painter), red with the ball (the PC). Nets, rope, barrels and pennants stand on the pier; pennants are walked under in the middle. The ferry is ten wide and four high and lies in w with one end at a pier. Fishing hole 2x2: in the planks of a deck or a pier.')
