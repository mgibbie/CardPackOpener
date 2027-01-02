"""SPECTRA: magenta dusk, violet pines, a pale path between leaning houses, graves, a tree full of lights; slabs in a dusky sky; tombs by candlelight"""
import hisui_plants as plants
import paldea_inside as inside
import paldea_kita as kita
import paldea_plants
import ransei
import ransei_caves as caves
import ransei_ghost as ghost
import ransei_inside as rooms
import ransei_insteel as insteel
import ransei_themes as themes
import ransei_towns as towns
from sets.viperia import dim

T = dim(themes.T['Spectra'], .88, .76, .86)
BANKS = {'ghost': ghost.GHOST_COLOURS}
PINE = (paldea_plants.pine, 'violet pines')
SKY = '5c3468 e88cb8 f0a8b8 f8c8c0 fff0e4 fcd8cc c080b0 905c98 683c80 44285c fce0d8 f0b8c4 ffe8c8 f8c890 804890'.split()


def make_spectra(general):
    def fit(s):
        ghost.put(s, 'great tree of lights')
        s.squeeze(3)
        ghost.put(s, 'shrine gate with seals', 'bell tower in the sea')
        s.squeeze(3)
        ghost.put(s, 'bead that came down', 'tomb with a slab that slid', 'grave', 'round grave', 'floating flame')
    s = towns.town('Spectra', general, PINE, BANKS, small=('sign', 'bush'), stones=(1,), well=False, before=ghost.put_wall, fit=fit, theme=T, rocks=False)
    return s, 'SPECTRA: a keep hung with pink beads, a pale path, graves, a great tree full of lights, a bell tower in the sea'


def make_spectrafield(general):
    import ransei_houses as homes

    def fit(s):
        homes.put(s, 'Spectra', 'small house')
        s.squeeze(3)
        ghost.put(s, 'floating flame', 'pink floating flame', 'statue with beads')
    s = towns.field('Spectra', general, PINE, {**BANKS, 'house': themes.ROOF['Spectra']}, fit=fit, before=ghost.put_wall, small=('sign', 'bush'), stones=(1,), theme=T)
    return s, 'the court and the dead village of SPECTRA castle: flames that float, statues, six empty houses'


def make_spiritrock(general):
    s = caves.sky_rock('SpiritRock', T, SKY, caves.crystal_bank('fcd8f0', 'f088c8', 'a050a8', '582c70', '30184c'), general, banks=BANKS)
    s.squeeze(3)
    ghost.put(s, 'crystal with faces', 'grave', 'round grave', 'grave board', 'floating flame')
    return s, 'slabs in a dusky sky, graves on them, a crystal with faces in it'


def make_gravecave(general):
    s = caves.cave('GraveCave', 'b8a0b8 947c98 705c7c 504060 382c48', 'c8b0cc 9c84a8 745f84 54446c 3c3054 281e3c'.replace('745f84', '746084'), 'fcd890', banks=BANKS, general=general, line='1c1430', hole='0c0818', light=((5, 4), (3, 3)), moss='7c6c98 544870')
    s.squeeze(3)
    ghost.put(s, 'tomb of a lord', 'statue with beads', 'floating flame', 'pink floating flame', 'grave', 'round grave')
    return s, 'the caves of SPECTRA: violet stone, tombs of lords, candles and cold flames'


def make_inspirit(general):
    s = rooms.room('Spirit', 'K 241430 p dcc0dc P bc9cc0 q 8c7098 D 7c4c80 d 5c3464 e 3c2048 F a48498 f 8c6c84 l 6c5068 m a84484 M 803068 n 54204c h f4b0d8 y f8d878', 'boards')
    rooms.props(s, *insteel.SPIRIT, 'low table', 'red cushion', 'blue cushion', 'paper lamp', "healer's desk", 'blue futon', 'red futon', 'paper screen')
    inside.put_all(s, ['counter', 'bookcase with things', 'plant'])
    return inside.end(s), 'homes of SPECTRA: candles on strings, a veiled mirror, a table laid for seven, a bell in the water'
