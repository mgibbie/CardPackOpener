from build import Layer
from hisui import Hisui, country, ground
import hisui_fields as fields
import hisui_heath as heath
import hisui_heights as heights
import hisui_houses as houses
import hisui_kit as kit
import hisui_plants as plants
import hisui_ruin as ruin


def make(general):
    s = Hisui('gTileset_HisuiHighheath', heath.HEATH, {'ember': heath.EMBER, 'bright': heath.BRIGHT, 'house': houses.TILED}, general, without=('sand',))
    s.shown = '.=#m'
    country(s)
    s.squeeze(8)
    ground(s, '#', 'slabs', more=False)
    plants.species(s, 'R', plants.oak, 'ember')
    plants.small(s)
    heath.put_heath(s)
    heath.put_deck(s)
    s.squeeze(4)
    s.fitted('wooden stair', [Layer(heath.flight(), 'house')], walk={(x, y) for x in range(1, 5) for y in range(6)})
    s.fitted('short wooden stair', [Layer(heath.flight(3), 'house')], walk={(x, y) for x in range(1, 5) for y in range(3)})
    s.fitted('round floor', [Layer(heath.round_floor(), 'rock')], walk={(x, y) for x in range(14) for y in range(14)})
    s.squeeze(5)
    s.thing('altar with two bowls', [Layer(heath.altar(), 'rock')], 1)
    kit.put(s, 'torch', kit.torch(), 1)
    s.thing('marble column', [Layer(heights.column(4), 'rock')], 3)
    s.thing('broken column', [Layer(ruin.broken(), 'rock')], 1)
    for k, name in ((0, 'mist'), (1, 'thin mist')):
        s.fitted(name, [Layer(ruin.fog(k), 'way')], walk={(x, y) for x in range(3) for y in range(2)}, over={(x, y) for x in range(3) for y in range(2)})
    kit.gates(s, 'hr')
    fields.ore(s, 'thunder ore', 'thunder')
    fields.ore(s, 'fire ore', 'fire')
    plants.boulders(s, (0, 1, 2, 3))
    kit.put(s, 'sign', kit.sign(), 0)
    return s, 'the CRIMSON MIRELANDS, their high heath: dark-green trees and red and green heath on red earth, the long wooden stair, the altar, the round floor'
