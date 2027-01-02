"""IGNIS: brown rock and ash under a cone that runs over, a keep of wood and gold at the head of a red carpet"""
import hisui_fire as fire
import hisui_plants as plants
import hisui_sky as sky
import paldea_kita as kita
import paldea_plants
import ransei
import ransei_castle as castles
import ransei_caves as caves
import ransei_fire as own
import ransei_themes as themes
import ransei_towns as towns
import paldea_zero as zero
from build import Layer
from hisui import meet

T = themes.T['Ignis']
OLIVE = (paldea_plants.olive, 'olives')


def hot(s, cone=True, others='db.'):
    ransei.ground(s, 'm', 'floor')
    fire.lava(s, 'l', others=others)
    s.letters['m']['joins'] += 'l'


def make_ignis(general):
    def fit(s):
        own.put_bowl(s)
        s.squeeze(6)
        own.put_cone(s, 6, 5)
        own.put_fall(s)
        own.put_mouth(s)
        own.put_lift(s)
        s.squeeze(6)
    s = towns.town('Ignis', general, OLIVE, {'lava': fire.FIRE}, before=lambda s: (hot(s), own.put_stair(s), own.put_bridge(s)), fit=fit, water=False, well=False, small=('sign', 'bush', 'crate'), stones=(1,))
    return s, 'IGNIS: the keep of black wood and gold, the stair with the red carpet, a cone that runs over, the black bridge, olives'


def make_ignisfield(general):
    def fit(s):
        own.put_bowl(s)
        s.fitted('pillar of fire (~)', [Layer(own.pillar(), 'lava')], lambda x, y: 'lava', on=0)
        s.things['pillar of fire (~)']['on'] = 1
        s.thing('jar of cold water', [Layer(own.jar(), 'castle')], 1, on=True)
        own.put_carpet(s)
    s = towns.field('Ignis', general, OLIVE, {'lava': fire.FIRE}, before=hot, fit=fit)
    return s, 'the battlefield of IGNIS: a cross of black rock in a lake of lava'


def make_cindercauseway(general):
    s = ransei.kingdom('CinderCauseway', T, OLIVE, general, {'lava': fire.FIRE, 'burnt': own.charred(T['leaf'])})
    s.shown = '.dm'
    hot(s, others='d.')
    plants.species(s, 'u', plants.bare, 'burnt', grounds=',fdm')
    s.squeeze(3)
    own.put_half_tree(s)
    fire.put_fires(s, fall=False)
    kita.put(s, 'sign', 'bush', 'low standing stone')
    plants.boulders(s, (0, 1, 2))
    return s, 'the causeway of cooled lava between IGNIS and GREENLEAF: black pillows, cracks with fire in them, the Half Tree'


def make_igniscave(general):
    s = caves.cave('IgnisCave', 'd8b8a8 b89888 9c7c70 7c6058 5c4444', 'f4e0cc d8b49c b48470 8c5c50 643c38 402428', 'ff9c4c', banks={'lava': fire.FIRE}, general=general, line='301820', hole='140a0c',
                   before=lambda s: fire.lava(s, 'l', on='floor'), light_name='glow of the fire on the floor')
    s.letters['l']['joins'] = 'CKWX'
    s.squeeze(3)
    fire.put_fires(s, fall=False)
    import hisui_high
    s.thing('door of bronze', [Layer(hisui_high.stone_door('slab'), 'rock')], 0, on=True)
    c = hisui_high.stone_door('slab')
    s.thing('door of bronze that opens', [Layer(c, 'rock')], 0, door=(c.w // 32, c.h // 16 - 1), on=True)
    return s, 'the caves under IGNIS: pale rock, a lake of lava, hot springs'
